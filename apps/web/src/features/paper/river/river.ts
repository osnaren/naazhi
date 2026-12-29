import type { RiverDrift } from '@naazhi/content';
import { drawFarBank, drawLamp, drawLotus, drawPetals } from './drawings';
import { riverLight } from './light';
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

/** Side to side path of the lamps as they come down the river, near = 1. */
const COURSE = {
  tall: [
    [0, 0.6],
    [0.06, 0.52],
    [0.16, 0.4],
    [0.3, 0.47],
    [0.52, 0.33],
    [0.8, 0.24],
    [1, 0.3],
    [1.6, 0.1],
  ],
  wide: [
    [0, 0.66],
    [0.05, 0.62],
    [0.12, 0.53],
    [0.22, 0.46],
    [0.36, 0.42],
    [0.58, 0.36],
    [0.8, 0.4],
    [1, 0.46],
    [1.6, 0.5],
  ],
} as const;

/** The Kaveri behind the paper. One WebGL2 canvas, one full quad, a few sprites. */
export class River {
  private readonly gl: WebGL2RenderingContext;
  private readonly scene: Program;
  private readonly sprite: Program;
  private readonly tex: Record<'land' | 'lamp' | 'lotus' | 'petals' | 'blank', WebGLTexture>;
  private width = 1;
  private height = 1;
  private ratio = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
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
      land: this.texture(drawFarBank()),
      lamp: this.texture(drawLamp()),
      lotus: this.texture(drawLotus()),
      petals: this.texture(drawPetals()),
      blank: this.texture(null),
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

  private texture(source: HTMLCanvasElement | null): WebGLTexture {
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

  /** How the scene is framed in a box: a phone sees a narrow slice, a desktop the whole bank. */
  static framing(view: Box) {
    const tall = view.h > view.w * 1.05;
    return {
      tall,
      width: tall ? Math.max(0.42, (0.9 * view.w) / view.h) : 1,
      centre: tall ? 0.09 : 0,
      horizon: tall ? 0.56 : 0.6,
      unit: tall ? view.w * 0.24 : Math.min(view.w * 0.088, view.h * 0.15),
    };
  }

  /** Where a lamp floats, in CSS pixels. */
  static lampAt(view: Box, ahead: number, side = 0) {
    const f = River.framing(view);
    const near = 1 / (1 + Math.max(ahead, -1.6) * (f.tall ? 0.27 : 0.215));
    const course = COURSE[f.tall ? 'tall' : 'wide'];
    let i = 0;
    while (i < course.length - 2 && near > course[i + 1]![0]) i++;
    const [x1, y1] = course[i]!;
    const [x2, y2] = course[i + 1]!;
    const t = clamp((near - x1) / (x2 - x1));
    const s = mix(y1, y2, t * t * (3 - 2 * t));
    const depth = view.h * (1 - f.horizon) * (f.tall ? 0.6 : 0.76);
    return {
      x: view.x + view.w * s + side * f.unit * near * 0.55,
      y: view.y + view.h * f.horizon + depth * Math.pow(near, 1.08) + 3,
      near,
      size: f.unit * near,
    };
  }

  draw(frame: RiverFrame) {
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
    const f = River.framing(view);
    const { u } = scene;
    gl.disable(gl.BLEND);
    gl.useProgram(scene.program);
    const vec = (name: string, c: readonly [number, number, number]) =>
      gl.uniform3f(u[name]!, c[0], c[1], c[2]);
    // Paint the opening only, while the scene keeps its own framing behind it.
    gl.uniform4f(u.uR!, clip.x, clip.y, clip.w, clip.h);
    gl.uniform4f(
      u.uV!,
      (clip.x - view.x) / view.w,
      (clip.y - view.y) / view.h,
      clip.w / view.w,
      clip.h / view.h,
    );
    gl.uniform2f(u.uSize!, W, H);
    gl.uniform1f(u.uT!, frame.time);
    gl.uniform1f(u.uAspect!, view.h / view.w);
    gl.uniform1f(u.uHorizon!, f.horizon);
    gl.uniform1f(u.uWidth!, f.width);
    gl.uniform1f(u.uCentre!, f.centre);
    gl.uniform2f(u.uTilt!, frame.tilt[0], frame.tilt[1]);
    vec('uS0', light.sky[0]);
    vec('uS1', light.sky[1]);
    vec('uS2', light.sky[2]);
    vec('uS3', light.sky[3]);
    vec('uWater', light.water);
    vec('uHaze', light.haze);
    vec('uLand', light.land);

    // The sun climbs from the left, crosses high and sets on the right.
    const day = frame.hour / 12;
    const up = Math.sin(clamp(day, -0.04, 1.04) * Math.PI);
    const reach = f.width * 0.42;
    const low = 1 - clamp(up * 1.6);
    vec('uSunC', [1, mix(0.93, 0.6, low), mix(0.78, 0.3, low)]);
    gl.uniform4f(
      u.uSun!,
      f.centre + (day - 0.5) * 2 * reach * 0.8,
      up * (f.tall ? 0.5 : 0.34) - 0.012,
      f.tall ? 0.024 : 0.021,
      clamp((up + 0.04) * 9) * (day > -0.03 && day < 1.03 ? 1 : 0) * (1 - frame.quiet * 0.55),
    );
    // The moon keeps its true distance from the sun, so a full moon rises as the sun sets.
    const moonDay = day - frame.moonPhase * 2;
    const m = ((((moonDay + 0.5) % 2) + 2) % 2) - 0.5;
    const moonUp = Math.sin(clamp(m, -0.1, 1.1) * Math.PI);
    gl.uniform4f(
      u.uMoon!,
      f.centre + (m - 0.5) * 2 * reach * 0.72,
      moonUp * (f.tall ? 0.46 : 0.3) + 0.01,
      f.tall ? 0.021 : 0.018,
      m > -0.05 && m < 1.05 ? clamp(moonUp * 5) * mix(0.12, 1, light.stars) : 0,
    );
    gl.uniform1f(u.uPhase!, frame.moonPhase);
    gl.uniform1f(u.uStars!, light.stars);
    gl.uniform1f(u.uMist!, frame.mist + frame.quiet * 0.35);
    gl.uniform1f(u.uWin!, light.windows);
    gl.uniform1f(u.uQuiet!, frame.quiet);
    const ripples = new Float32Array(24);
    frame.ripples.slice(-6).forEach((r, i) => {
      ripples[i * 4] = f.centre + ((r.x - view.x) / view.w - 0.5) * f.width;
      ripples[i * 4 + 1] = ((r.y - view.y) / view.h - f.horizon) * f.width * (view.h / view.w);
      ripples[i * 4 + 2] = r.age;
      ripples[i * 4 + 3] = clamp(1 - r.age / 3.2);
    });
    gl.uniform4fv(u.uRip!, ripples);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.land);
    gl.uniform1i(u.uLandTex!, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    this.drawLamps(frame, light.near, light.stars * 0.6 + light.windows * 0.4);
  }

  private quad(
    kind: 0 | 1 | 2 | 3 | 4,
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

  private drawLamps(frame: RiverFrame, near: readonly [number, number, number], dark: number) {
    const { gl, sprite } = this;
    const { view, time } = frame;
    gl.useProgram(sprite.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(sprite.u.uSize!, this.width, this.height);
    gl.uniform1f(sprite.u.uT!, time);
    gl.uniform1i(sprite.u.uTex!, 0);
    gl.uniform4f(sprite.u.uV!, 0, 0, 1, 1);

    if (frame.drift !== 'none') {
      const lotus = frame.drift === 'lotus';
      for (let i = 0; i < 14; i++) {
        const ahead = 0.4 + ((i * 1.7 + 22 - ((time * 0.05) % 23.8)) % 23.8);
        const at = River.lampAt(view, ahead, (i % 2 ? 1 : -1) * (1.6 + ((i * 7) % 5) * 0.55));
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
      const at = River.lampAt(view, lamp.ahead, lamp.side);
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
          this.tex.lamp,
        );
        this.quad(0, { x: at.x - w / 2, y: y - h * 0.5, w, h }, alpha, tint, 0, this.tex.lamp);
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
    const { gl } = this;
    Object.values(this.tex).forEach((t) => gl.deleteTexture(t));
    gl.deleteProgram(this.scene.program);
    gl.deleteProgram(this.sprite.program);
  }
}
