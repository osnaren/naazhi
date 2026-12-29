import type { DayArt, RiverDrift } from '@naazhi/content';
import { riverLight } from '@naazhi/design';
import type { Kolam } from '@naazhi/kolam';
import { ART, type PictureShape, type RiverHour } from './art';
import { drawFarBank, drawLamp, drawLotus, drawPetals, drawPillar } from './drawings';
import { KolamTexture } from './kolam-texture';
import { QUAD_VERTEX, SCENE_FRAGMENT, SPRITE_FRAGMENT } from './shaders';

/** A box in CSS pixels, from the top left of the canvas. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface RiverLamp {
  /** Naazhigai ahead of now. 0 is passing the viewer. */
  readonly ahead: number;
  readonly tone: 'quiet' | 'good' | 'plain';
  readonly seed: number;
}

export interface RiverFrame {
  /** Width at the left of the view that a sheet of paper covers. Scenes stand clear of it. */
  readonly covered: number;
  /** Seconds, for movement only. */
  readonly time: number;
  /** Hours after sunrise on a twelve-hour day. */
  readonly hour: number;
  /** 0..1, 0.5 is full. */
  readonly moonPhase: number;
  readonly mist: number;
  readonly drift: RiverDrift;
  readonly lamps: readonly RiverLamp[];
  /** 0..1 as Rahu Kalam settles over the river. */
  readonly quiet: number;
  /** The kolam on the landing, and how much of it is drawn, 0..1. */
  readonly kolam: { readonly of: Kolam; readonly drawn: number } | null;
  /** Paintings of the day. */
  readonly art: readonly DayArt[];
  /** The tall picture on an upright phone, the wide one elsewhere. */
  readonly shape: PictureShape;
  /** Where the scene sits. The picture is drawn only inside `clip`. */
  readonly view: Box;
  readonly clip: Box;
  readonly tilt: readonly [number, number];
  /** Lamps the visitor set afloat: age in seconds and a side offset. */
  readonly floated: readonly { readonly age: number; readonly side: number }[];
  readonly ripples: readonly { readonly x: number; readonly y: number; readonly age: number }[];
}

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
  readonly program: WebGLProgram;
  readonly u: Uniforms;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const WHITE = [1, 1, 1] as const;

/**
 * The two pictures. Everything in the scene is placed by its spot in the picture, so the scene
 * drawn in code and the painted one line up. `aspect` is height over width.
 */
export const PICTURES = {
  tall: { aspect: 1.5, horizon: 0.56, landing: 0.7, focus: [0.54, 0.5], lamp: 0.11 },
  wide: { aspect: 2 / 3, horizon: 0.55, landing: 0.76, focus: [0.56, 0.5], lamp: 0.062 },
} as const;

/** Side to side path of the lamps as they come down the river, near = 1. */
const COURSE = {
  tall: [
    [0, 0.62],
    [0.08, 0.6],
    [0.18, 0.47],
    [0.3, 0.55],
    [0.52, 0.46],
    [0.8, 0.36],
    [1, 0.32],
    [1.6, 0.1],
  ],
  wide: [
    [0, 0.68],
    [0.06, 0.66],
    [0.14, 0.58],
    [0.24, 0.5],
    [0.38, 0.45],
    [0.58, 0.4],
    [0.8, 0.34],
    [1, 0.3],
    [1.6, 0.12],
  ],
} as const;

/**
 * Where the kolam lies on the stone: sideways, away from us, and half its size. On a phone it
 * makes room for the woman once she is painted.
 */
const KOLAM_SPOT = {
  tall: { x: ART.cutouts['kolam-woman'] ? -0.22 : 0.06, z: 2.9, half: 0.46 },
  wide: { x: 0.2, z: 4.6, half: 0.66 },
} as const;

/** Which two paintings the hour falls between, and how far. */
function hoursAround(hour: number): readonly [RiverHour, RiverHour, number] {
  const marks: readonly (readonly [number, RiverHour])[] = [
    [-6, 'night'],
    [-1.5, 'night'],
    [-0.2, 'dawn'],
    [0.5, 'dawn'],
    [2.2, 'day'],
    [10, 'day'],
    [11.8, 'dusk'],
    [12.4, 'dusk'],
    [13.7, 'night'],
    [18, 'night'],
  ];
  const h = clamp(hour, -6, 17.99);
  let i = 0;
  while (h >= marks[i + 1]![0]) i++;
  const [from, a] = marks[i]!;
  const [to, b] = marks[i + 1]!;
  const t = (h - from) / (to - from);
  return [a, b, t * t * (3 - 2 * t)];
}

type TextureName = 'tall' | 'wide' | 'pillar' | 'lamp' | 'lotus' | 'petals' | 'blank' | 'kolam';

/** The Kaveri behind the paper. One WebGL2 canvas, one full quad, a few sprites. */
export class River {
  private readonly gl: WebGL2RenderingContext;
  private readonly scene: Program;
  private readonly sprite: Program;
  private readonly tex: Record<TextureName, WebGLTexture>;
  private readonly art = new Map<string, WebGLTexture | 'coming'>();
  private readonly kolam = new KolamTexture();
  private width = 1;
  private height = 1;
  private ratio = 1;
  private gone = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    /** Called when a painting has arrived and the river should be drawn again. */
    private readonly onArt: () => void,
  ) {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.scene = this.build(SCENE_FRAGMENT);
    this.sprite = this.build(SPRITE_FRAGMENT);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.tex = {
      tall: this.texture(drawFarBank('tall')),
      wide: this.texture(drawFarBank('wide')),
      pillar: this.texture(drawPillar()),
      lamp: this.texture(drawLamp()),
      lotus: this.texture(drawLotus()),
      petals: this.texture(drawPetals()),
      blank: this.texture(null),
      kolam: this.texture(null),
    };
  }

  private build(fragment: string): Program {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, QUAD_VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    const u: Uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i)!.name.replace('[0]', '');
      u[name] = gl.getUniformLocation(program, name);
    }
    return { program, u };
  }

  private texture(source: HTMLCanvasElement | HTMLImageElement | null): WebGLTexture {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, source !== null);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(4),
      );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
  }

  /** Loads a painting the first time it is wanted. Until it arrives the drawn scene stands in. */
  private painting(src: string | null | undefined): WebGLTexture | null {
    if (!src) return null;
    const known = this.art.get(src);
    if (known) return known === 'coming' ? null : known;
    this.art.set(src, 'coming');
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    void img
      .decode()
      .then(() => {
        if (this.gone) return;
        this.art.set(src, this.texture(img));
        this.onArt();
      })
      .catch(() => undefined);
    return null;
  }

  /** The part of the picture a box shows: it always covers the box, cropping what is left over. */
  static framing(view: Box, shape: PictureShape) {
    const painted = ART.river[shape];
    const pic = {
      ...PICTURES[shape],
      ...(painted && { horizon: painted.horizon, landing: painted.landing }),
    };
    const across = Math.max(view.w, view.h / pic.aspect);
    const fx = view.w / across;
    const fy = view.h / (across * pic.aspect);
    const left = clamp(pic.focus[0] - fx / 2, 0, 1 - fx);
    const top = clamp(pic.focus[1] - fy / 2, 0, 1 - fy);
    return {
      ...pic,
      /** Width of the whole picture in CSS pixels. */
      across,
      left,
      top,
      fx,
      fy,
      edge: (pic.landing - pic.horizon) * pic.aspect,
      at: (x: number, y: number) => ({
        x: view.x + ((x - left) / fx) * view.w,
        y: view.y + ((y - top) / fy) * view.h,
      }),
    };
  }

  /** Where a lamp floats, in CSS pixels. Lamps keep to the water and slip away past the landing. */
  static lampAt(view: Box, shape: PictureShape, ahead: number, side = 0) {
    const f = River.framing(view, shape);
    const near = 1 / (1 + Math.max(ahead, -1.6) * (shape === 'tall' ? 0.27 : 0.215));
    const course = COURSE[shape];
    let i = 0;
    while (i < course.length - 2 && near > course[i + 1]![0]) i++;
    const [x1, y1] = course[i]!;
    const [x2, y2] = course[i + 1]!;
    const t = clamp((near - x1) / (x2 - x1));
    const s = mix(y1, y2, t * t * (3 - 2 * t));
    const depth = f.edge * Math.min(0.86, 0.66 * Math.pow(near, 0.92));
    const spot = f.at(s + side * f.lamp * near * 0.55, f.horizon + depth / f.aspect);
    return { ...spot, near, size: f.across * f.lamp * near };
  }

  /** Where the hand drawing the kolam is, in CSS pixels. */
  private handAt(frame: RiverFrame) {
    if (!frame.kolam) return null;
    const spot = KOLAM_SPOT[frame.shape];
    const { x, y } = this.kolam.hand;
    const z = spot.z - y * spot.half;
    const f = River.framing(frame.view, frame.shape);
    return f.at(0.5 + (spot.x + x * spot.half) / z, f.horizon + 1 / z / f.aspect);
  }

  draw(given: RiverFrame) {
    // On a day with people on the landing, they stand where the kolam would be.
    const people = given.art.some((a) => a.place === 'landing' && ART.cutouts[a.file]);
    const frame = people ? { ...given, kolam: null } : given;
    const { gl, scene, width: W, height: H, ratio } = this;
    const { view, clip } = frame;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (clip.w <= 0 || clip.h <= 0 || view.w <= 0) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.floor(clip.x * ratio),
      Math.floor((H - clip.y - clip.h) * ratio),
      Math.ceil(clip.w * ratio),
      Math.ceil(clip.h * ratio),
    );

    const light = riverLight(frame.hour);
    const f = River.framing(view, frame.shape);
    const { u } = scene;
    gl.disable(gl.BLEND);
    gl.useProgram(scene.program);
    const vec = (name: string, c: readonly [number, number, number]) =>
      gl.uniform3f(u[name]!, c[0], c[1], c[2]);
    // Paint the opening only, while the scene keeps its own framing behind it.
    gl.uniform4f(u.uR!, clip.x, clip.y, clip.w, clip.h);
    gl.uniform4f(
      u.uV!,
      f.left + ((clip.x - view.x) / view.w) * f.fx,
      f.top + ((clip.y - view.y) / view.h) * f.fy,
      (clip.w / view.w) * f.fx,
      (clip.h / view.h) * f.fy,
    );
    gl.uniform2f(u.uSize!, W, H);
    gl.uniform1f(u.uT!, frame.time);
    gl.uniform1f(u.uAspect!, f.aspect);
    gl.uniform1f(u.uHorizon!, f.horizon);
    gl.uniform1f(u.uLanding!, f.landing);
    gl.uniform2f(u.uTilt!, frame.tilt[0], frame.tilt[1]);
    vec('uS0', light.sky[0]);
    vec('uS1', light.sky[1]);
    vec('uS2', light.sky[2]);
    vec('uS3', light.sky[3]);
    vec('uWater', light.water);
    vec('uHaze', light.haze);
    vec('uLand', light.land);
    vec('uNear', light.near);

    // We look north from the south bank: the sun rises on the right and sets on the left.
    const day = frame.hour / 12;
    const up = Math.sin(clamp(day, -0.04, 1.04) * Math.PI);
    const tall = frame.shape === 'tall';
    const low = 1 - clamp(up * 1.6);
    vec('uSunC', [1, mix(0.93, 0.6, low), mix(0.78, 0.3, low)]);
    gl.uniform4f(
      u.uSun!,
      (0.5 - day) * (tall ? 0.6 : 0.84),
      up * (tall ? 0.6 : 0.3) - 0.012,
      tall ? 0.024 : 0.017,
      clamp((up + 0.04) * 9) * (day > -0.03 && day < 1.03 ? 1 : 0) * (1 - frame.quiet * 0.55),
    );
    // The moon keeps its true distance from the sun, so a full moon rises as the sun sets.
    const moonDay = day - frame.moonPhase * 2;
    const m = ((((moonDay + 0.5) % 2) + 2) % 2) - 0.5;
    const moonUp = Math.sin(clamp(m, -0.1, 1.1) * Math.PI);
    gl.uniform4f(
      u.uMoon!,
      (0.5 - m) * (tall ? 0.56 : 0.8),
      moonUp * (tall ? 0.56 : 0.28) + 0.01,
      tall ? 0.026 : 0.018,
      m > -0.05 && m < 1.05 ? clamp(moonUp * 5) * mix(0.12, 1, light.stars) : 0,
    );
    gl.uniform1f(u.uPhase!, frame.moonPhase);
    gl.uniform1f(u.uStars!, light.stars);
    gl.uniform1f(u.uMist!, frame.mist + frame.quiet * 0.35);
    gl.uniform1f(u.uWin!, light.windows);
    gl.uniform1f(u.uQuiet!, frame.quiet);
    const ripples = new Float32Array(24);
    frame.ripples.slice(-6).forEach((r, i) => {
      ripples[i * 4] = f.left + ((r.x - view.x) / view.w) * f.fx - 0.5;
      ripples[i * 4 + 1] = (f.top + ((r.y - view.y) / view.h) * f.fy - f.horizon) * f.aspect;
      ripples[i * 4 + 2] = r.age;
      ripples[i * 4 + 3] = clamp(1 - r.age / 3.2);
    });
    gl.uniform4fv(u.uRip!, ripples);

    const paintings = ART.river[frame.shape];
    const [from, to, share] = hoursAround(frame.hour);
    const mask = this.painting(paintings?.mask);
    const hours = paintings?.hours;
    const a = this.painting(hours?.[from] ?? hours?.dawn);
    const b = this.painting(hours?.[to] ?? hours?.dawn) ?? a;
    const painted = mask !== null && a !== null;
    gl.uniform1f(u.uPainted!, painted ? 1 : 0);
    gl.uniform1f(u.uBlend!, share);

    const spot = KOLAM_SPOT[frame.shape];
    gl.uniform1f(u.uKolamA!, frame.kolam ? 1 : 0);
    gl.uniform4f(u.uKolamR!, spot.x, spot.z, spot.half, 0);
    if (frame.kolam && this.kolam.draw(frame.kolam.of, frame.kolam.drawn)) {
      gl.bindTexture(gl.TEXTURE_2D, this.tex.kolam);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.kolam.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    const { blank } = this.tex;
    [this.tex[frame.shape], this.tex.kolam, mask ?? blank, a ?? blank, b ?? blank].forEach(
      (texture, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      },
    );
    ['uLandTex', 'uKolam', 'uMask', 'uA', 'uB'].forEach((name, i) => gl.uniform1i(u[name]!, i));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE0);

    // Lamps stay on the water, behind whoever is on the landing.
    this.drawLamps(frame, light.near, light.stars * 0.6 + light.windows * 0.4);
    this.drawSprites(frame, light.near, painted);
  }

  private quad(
    kind: 0 | 1 | 2 | 3 | 4 | 5 | 6,
    box: Box,
    alpha: number,
    colour: readonly [number, number, number] = WHITE,
    seed = 0,
    texture = this.tex.blank,
  ) {
    const { gl } = this;
    const { u } = this.sprite;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(u.uK!, kind);
    gl.uniform4f(u.uR!, box.x, box.y, box.w, box.h);
    gl.uniform1f(u.uA!, alpha);
    gl.uniform3f(u.uC!, colour[0], colour[1], colour[2]);
    gl.uniform1f(u.uSeed!, seed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** A painted figure on wet stone: its reflection, the shadow it stands in, then itself. */
  private stand(
    box: Box,
    texture: WebGLTexture,
    tint: readonly [number, number, number],
    depth: number,
    middle = 0.5,
  ) {
    const { x, y, w, h } = box;
    const foot = y + h;
    this.quad(6, { x, y: foot + h * 0.985, w, h: -h }, 0.24, tint, 0, texture);
    this.quad(
      5,
      { x: x + w * (middle - 0.44), y: foot - depth * 1.5, w: w * 0.88, h: depth * 2.4 },
      0.5,
      [0.05, 0.03, 0.05],
    );
    this.quad(0, box, 1, tint, 0, texture);
  }

  private startSprites(time: number) {
    const { gl, sprite } = this;
    gl.useProgram(sprite.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(sprite.u.uSize!, this.width, this.height);
    gl.uniform1f(sprite.u.uT!, time);
    gl.uniform1i(sprite.u.uTex!, 0);
    gl.uniform4f(sprite.u.uV!, 0, 0, 1, 1);
  }

  /** The pillar that frames the view, and the pinch of flour falling where the kolam grows. */
  private drawSprites(
    frame: RiverFrame,
    near: readonly [number, number, number],
    painted: boolean,
  ) {
    this.startSprites(frame.time);
    const f = River.framing(frame.view, frame.shape);
    if (!painted) {
      const w = f.across * (frame.shape === 'tall' ? 0.17 : 0.1);
      const top = f.at(0, 0);
      const x = top.x - w * 0.24 - frame.tilt[0] * f.across * 0.012;
      this.quad(
        0,
        { x, y: top.y, w, h: f.across * f.aspect * 0.93 },
        1,
        [near[0] * 0.8, near[1] * 0.8, near[2] * 0.86],
        0,
        this.tex.pillar,
      );
    }
    const { view } = frame;
    const open = { x: view.x + frame.covered, w: view.w - frame.covered };
    const tint = (keep: number) =>
      [mix(near[0], 1, keep), mix(near[1], 1, keep), mix(near[2], 1, keep)] as const;
    for (const art of frame.art) {
      const cut = ART.cutouts[art.file];
      const texture = this.painting(cut?.src);
      if (!cut || !texture) continue;
      const sky = art.place === 'sky';
      if (sky) {
        // Above the tower, never over it.
        const roof = f.at(0, frame.shape === 'tall' ? 0.262 : 0.215).y;
        const top = view.y + view.h * 0.02;
        const h = Math.min((roof - top) * 0.98, (open.w * 0.86 * cut.height) / cut.width);
        const w = (h * cut.width) / cut.height;
        const x = open.x + (open.w - w) / 2 - frame.tilt[0] * w * 0.006;
        const y = roof - h + Math.sin(frame.time * 0.2) * h * 0.012;
        this.quad(0, { x, y, w, h }, 1, tint(0.72), 0, texture);
        continue;
      }
      const h = Math.min(view.h * art.height, (open.w * 0.98 * cut.height) / cut.width);
      const w = (h * cut.width) / cut.height;
      const feet = f.at(0, f.landing + (1 - f.landing) * 0.42).y;
      const x = open.x + (open.w - w) / 2 - frame.tilt[0] * w * 0.012;
      this.stand({ x, y: feet - h, w, h }, texture, tint(0.42), h * 0.07);
    }
    // She sits beside the kolam, and every line starts and ends at her fingers.
    const woman = ART.cutouts['kolam-woman'];
    const sitting = this.painting(woman?.src);
    if (woman && sitting && frame.kolam && !frame.art.some((a) => a.place === 'landing')) {
      const spot = KOLAM_SPOT[frame.shape];
      const fingers = f.at(0.5 + (spot.x + spot.half) / spot.z, f.horizon + 1 / spot.z / f.aspect);
      const w = f.across * (frame.shape === 'tall' ? 0.27 : 0.15);
      const h = (w * woman.height) / woman.width;
      const [hx = 0.03, hy = 0.857] = woman.hand ?? [];
      const box = { x: fingers.x - w * hx, y: fingers.y - h * hy, w, h };
      this.stand(box, sitting, tint(0.4), h * 0.05, 0.62);
    }
    const hand = this.handAt(frame);
    if (hand && frame.kolam && frame.kolam.drawn > 0 && frame.kolam.drawn < 1) {
      const size = f.across * 0.05;
      const { gl } = this;
      gl.blendFunc(gl.ONE, gl.ONE);
      this.quad(
        2,
        { x: hand.x - size / 2, y: hand.y - size * 0.6, w: size, h: size },
        0.75,
        [1, 0.93, 0.78],
      );
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
  }

  private drawLamps(frame: RiverFrame, near: readonly [number, number, number], dark: number) {
    const { gl } = this;
    const { view, time, shape } = frame;
    const lampTexture = this.painting(ART.cutouts['leaf-lamp']?.src) ?? this.tex.lamp;
    this.startSprites(time);

    if (frame.drift !== 'none') {
      const lotus = frame.drift === 'lotus';
      for (let i = 0; i < 14; i++) {
        const ahead = 0.4 + ((i * 1.7 + 22 - ((time * 0.05) % 23.8)) % 23.8);
        const at = River.lampAt(
          view,
          shape,
          ahead,
          (i % 2 ? 1 : -1) * (1.6 + ((i * 7) % 5) * 0.55),
        );
        const w = at.size * (lotus ? 0.62 : 0.34);
        const h = w * (lotus ? 0.66 : 0.5);
        this.quad(
          0,
          { x: at.x - w / 2, y: at.y - h * 0.6 + Math.sin(time + i) * h * 0.04, w, h },
          clamp(at.near * 6) * 0.95,
          near,
          i,
          lotus ? this.tex.lotus : this.tex.petals,
        );
      }
    }

    const all = [
      ...frame.lamps.map((l) => ({ ...l, side: ((l.seed * 37) % 11) / 5.5 - 1, own: false })),
      ...frame.floated.map((l, i) => ({
        ahead: -0.4 + l.age * 0.55,
        tone: 'good' as const,
        seed: 900 + i,
        side: l.side,
        own: true,
      })),
    ].sort((a, b) => b.ahead - a.ahead);
    for (const lamp of all) {
      const at = River.lampAt(view, shape, lamp.ahead, lamp.side);
      const good = lamp.tone === 'good';
      const lit = lamp.tone !== 'quiet';
      const w = at.size * (good ? 1.06 : 0.92);
      const h = w * 0.468;
      const alpha = clamp((22 - lamp.ahead) / 4) * clamp((lamp.ahead + 1.5) / 0.6);
      if (alpha <= 0 || at.y > view.y + view.h + h) continue;
      const y = at.y + Math.sin(time * 1.1 + lamp.seed * 2.1) * h * 0.05;
      const warm: readonly [number, number, number] = good ? [1, 0.7, 0.26] : [1, 0.56, 0.2];
      if (lit)
        this.quad(
          3,
          { x: at.x - w * 0.42, y: y + h * 0.1, w: w * 0.84, h: w * (good ? 1.75 : 1.25) },
          alpha * mix(0.35, 0.95, dark),
          warm,
          lamp.seed,
        );
      if (at.near > 0.05) {
        const glow = lit ? mix(0.12, 0.85, dark) : 0;
        const dim = lit ? 1 : 0.55;
        const tint = [
          mix(near[0], 1.05, glow) * dim,
          mix(near[1], 0.95, glow) * dim,
          mix(near[2], 0.9, glow) * dim,
        ] as const;
        this.quad(
          0,
          { x: at.x - w * 0.47, y: y + h * 0.9, w: w * 0.94, h: -h * 0.6 },
          alpha * 0.3,
          [0.3, 0.3, 0.34],
          0,
          lampTexture,
        );
        this.quad(0, { x: at.x - w / 2, y: y - h * 0.5, w, h }, alpha, tint, 0, lampTexture);
      }
      const fx = at.x + w * 0.02;
      const fy = y - h * 0.22;
      if (lit) {
        const flame = Math.max(w * (good ? 0.42 : 0.32), 2.4);
        const flicker = 0.9 + 0.1 * Math.sin(time * 9 + lamp.seed * 5) * Math.sin(time * 5.3);
        const halo = w * (good ? 3.1 : 2.1) + 2;
        gl.blendFunc(gl.ONE, gl.ONE);
        this.quad(
          2,
          { x: fx - halo / 2, y: fy - flame * 0.45 - halo / 2, w: halo, h: halo },
          alpha *
            flicker *
            Math.min(1, 0.25 + at.near * 4) *
            mix(good ? 0.3 : 0.14, good ? 0.62 : 0.42, dark),
          warm,
        );
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.quad(
          1,
          { x: fx - flame * 0.3, y: fy - flame, w: flame * 0.6, h: flame },
          alpha,
          WHITE,
          lamp.seed,
        );
      } else if (at.near > 0.1) {
        const smoke = w * 1.9;
        this.quad(
          4,
          { x: fx - smoke * 0.24, y: fy - smoke, w: smoke * 0.48, h: smoke },
          alpha * 0.42,
          [0.62, 0.64, 0.7],
          lamp.seed,
        );
      }
    }
  }

  dispose() {
    // Free the memory but keep the context: React may run the same canvas again.
    this.gone = true;
    const { gl } = this;
    this.art.forEach((t) => {
      if (t !== 'coming') gl.deleteTexture(t);
    });
    Object.values(this.tex).forEach((t) => gl.deleteTexture(t));
    gl.deleteProgram(this.scene.program);
    gl.deleteProgram(this.sprite.program);
  }
}
