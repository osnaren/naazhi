import { riverLight } from '@naazhi/design';
import { ART } from './art';
import { drawFarBank, drawLamp, drawLotus, drawPetals, drawPillar } from './drawings';
import { KolamFloor } from './kolam-floor';
import {
  clamp,
  dampBox,
  flourIn,
  framing,
  hoursAround,
  lampAt,
  lampsOf,
  mix,
  peopleBox,
  skyBox,
  withRoom,
  womanBox,
  type Box,
  type Framing,
  type RiverFrame,
} from './scene';
import { QUAD_VERTEX, SCENE_FRAGMENT, SPRITE_FRAGMENT } from './shaders';

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
  readonly program: WebGLProgram;
  readonly u: Uniforms;
}

const WHITE = [1, 1, 1] as const;

type TextureName = 'tall' | 'wide' | 'pillar' | 'lamp' | 'lotus' | 'petals' | 'blank' | 'kolam';

/** The Kaveri behind the paper. One WebGL2 canvas, one full quad, a few sprites. */
export class River {
  private readonly gl: WebGL2RenderingContext;
  private readonly scene: Program;
  private readonly sprite: Program;
  private readonly tex: Record<TextureName, WebGLTexture>;
  private readonly art = new Map<string, WebGLTexture | 'coming'>();
  private readonly kolam = new KolamFloor();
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

  draw(given: RiverFrame, clearCanvas = true) {
    const f = framing(given.view, given.shape, given.art, given.below);
    const frame = withRoom(given, f);
    const { gl, scene, width: W, height: H, ratio } = this;
    const { view, clip } = frame;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (clearCanvas) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (clip.w <= 0 || clip.h <= 0 || view.w <= 0) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.floor(clip.x * ratio),
      Math.floor((H - clip.y - clip.h) * ratio),
      Math.ceil(clip.w * ratio),
      Math.ceil(clip.h * ratio),
    );

    const light = riverLight(frame.hour);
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
    const moon = [(0.5 - m) * (tall ? 0.56 : 0.8), moonUp * (tall ? 0.56 : 0.28) + 0.01] as const;
    const moonSize = tall ? 0.026 : 0.018;
    // Behind a god in the sky it would shine through the clouds as a smudge.
    let clear = 1;
    for (const { file, place } of frame.art) {
      const cut = place === 'sky' && ART.cutouts[file];
      if (!cut) continue;
      const box = skyBox(frame, f, cut);
      const at = f.at(0.5 + moon[0], f.horizon - moon[1] / f.aspect);
      const away = Math.max(box.x - at.x, at.x - box.x - box.w, box.y - at.y, at.y - box.y - box.h);
      clear *= clamp(away / (f.across * moonSize) - 0.5);
    }
    gl.uniform4f(
      u.uMoon!,
      ...moon,
      moonSize,
      m > -0.05 && m < 1.05 ? clear * clamp(moonUp * 5) * mix(0.12, 1, light.stars) : 0,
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

    const { blank } = this.tex;
    [this.tex[frame.shape], mask ?? blank, a ?? blank, b ?? blank].forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    ['uLandTex', 'uMask', 'uA', 'uB'].forEach((name, i) => gl.uniform1i(u[name]!, i));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE0);

    this.flour(frame, f, light.near);
    // Lamps stay on the water, behind whoever is on the landing.
    this.drawLamps(frame, f, light.near, light.stars * 0.6 + light.windows * 0.4, 'water');
    this.drawSprites(frame, f, light.near, painted);
    // Those set down in front of them stand in front.
    this.drawLamps(frame, f, light.near, light.stars * 0.6 + light.windows * 0.4, 'stone');
  }

  /** Rice flour on the washed stone: the stone stays dark and damp round it, as it does at a door. */
  private flour(frame: RiverFrame, f: Framing, near: readonly [number, number, number]) {
    if (!frame.kolam) return;
    const { gl, tex } = this;
    if (this.kolam.draw(frame.kolam.of, frame.kolam.drawn, f.floor, this.ratio)) {
      gl.bindTexture(gl.TEXTURE_2D, tex.kolam);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.kolam.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    this.startSprites(frame.time);
    this.quad(5, dampBox(f), 0.62, [0.05, 0.045, 0.07]);
    this.quad(0, this.kolam.box, 0.96, flourIn(near), 0, tex.kolam);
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
    gl.uniform1f(sprite.u.uShore!, -1e4);
  }

  /** The pillar that frames the view, and the pinch of flour falling where the kolam grows. */
  private drawSprites(
    frame: RiverFrame,
    f: Framing,
    near: readonly [number, number, number],
    painted: boolean,
  ) {
    this.startSprites(frame.time);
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
    const tint = (keep: number) =>
      [mix(near[0], 1, keep), mix(near[1], 1, keep), mix(near[2], 1, keep)] as const;
    for (const art of frame.art) {
      const cut = ART.cutouts[art.file];
      const texture = this.painting(cut?.src);
      if (!cut || !texture) continue;
      if (art.place === 'sky') {
        if (frame.sky <= 0) continue;
        const box = skyBox(frame, f, cut);
        const x = box.x - frame.tilt[0] * box.w * 0.006;
        const y = box.y + Math.sin(frame.time * 0.2) * box.h * 0.012;
        this.quad(0, { ...box, x, y }, frame.sky, tint(0.72), 0, texture);
        continue;
      }
      const box = peopleBox(frame, f, art, cut);
      const x = box.x - frame.tilt[0] * box.w * 0.012;
      this.stand({ ...box, x }, texture, tint(0.42), box.h * 0.07);
    }
    const woman = ART.cutouts['kolam-woman'];
    const sitting = this.painting(woman?.src);
    if (woman && sitting && frame.kolam) {
      const box = womanBox(f, frame.shape, woman);
      this.stand(box, sitting, tint(0.4), box.h * 0.05, 0.62);
    }
    if (frame.kolam && frame.kolam.drawn > 0 && frame.kolam.drawn < 1) {
      const hand = f.floor(this.kolam.hand.x, this.kolam.hand.y);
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

  private drawLamps(
    frame: RiverFrame,
    f: Framing,
    near: readonly [number, number, number],
    dark: number,
    on: 'water' | 'stone',
  ) {
    const { gl } = this;
    const { time, shape } = frame;
    const lampTexture = this.painting(ART.cutouts['leaf-lamp']?.src) ?? this.tex.lamp;
    this.startSprites(time);
    // Light lies on water in long streaks. On stone it is only a glow, so the streaks end at the edge.
    const shore = (this.height - f.at(0, f.landing).y) * this.ratio;
    const onWater = (yes: boolean) =>
      gl.uniform1f(this.sprite.u.uShore!, yes && on === 'water' ? shore : -1e4);

    if (on === 'water' && frame.drift !== 'none') {
      const lotus = frame.drift === 'lotus';
      for (let i = 0; i < 14; i++) {
        const ahead = 0.4 + ((i * 1.7 + 22 - ((time * 0.05) % 23.8)) % 23.8);
        const at = lampAt(f, shape, ahead, (i % 2 ? 1 : -1) * (1.6 + ((i * 7) % 5) * 0.55));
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

    for (const lamp of lampsOf(frame, f)) {
      if (!lamp.stone !== (on === 'water')) continue;
      const { at, alpha } = lamp;
      const good = lamp.tone === 'good';
      const lit = lamp.tone !== 'quiet';
      const w = at.size * (good ? 1.06 : 0.92);
      const h = w * 0.468;
      const y = at.y + Math.sin(time * 1.1 + lamp.seed * 2.1) * h * 0.05;
      const warm: readonly [number, number, number] = good ? [1, 0.7, 0.26] : [1, 0.56, 0.2];
      // Set down on stone, a lamp has warm stone round its foot instead.
      if (lit && on === 'stone') {
        gl.blendFunc(gl.ONE, gl.ONE);
        const glow = w * 1.7;
        this.quad(
          2,
          { x: at.x - glow / 2, y: y + h * 0.42 - glow * 0.16, w: glow, h: glow * 0.32 },
          alpha * mix(0.1, 0.34, dark),
          warm,
        );
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      onWater(true);
      if (lit && on === 'water')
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
        onWater(false);
        this.quad(0, { x: at.x - w / 2, y: y - h * 0.5, w, h }, alpha, tint, 0, lampTexture);
      }
      onWater(false);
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
