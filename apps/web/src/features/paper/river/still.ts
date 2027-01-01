import { riverLight } from '@naazhi/design';
import { ART } from './art';
import { KolamFloor } from './kolam-floor';
import {
  clamp,
  dampBox,
  flourIn,
  framing,
  hoursAround,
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

type Colour = readonly [number, number, number];
const css = (c: Colour, a = 1) =>
  `rgb(${c.map((v) => Math.round(clamp(v) * 255)).join(' ')} / ${a})`;

/**
 * The same river where WebGL cannot run: the paintings themselves, in the light of the hour, with
 * the day's people, the finished kolam and every lamp in its place. Nothing drifts.
 */
export class StillRiver {
  private readonly g: CanvasRenderingContext2D;
  private readonly art = new Map<string, HTMLImageElement | 'coming'>();
  private readonly tinted = new Map<string, HTMLCanvasElement>();
  private readonly kolam = new KolamFloor();
  private readonly white = document.createElement('canvas');
  private width = 1;
  private height = 1;
  private ratio = 1;
  private gone = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onArt: () => void,
  ) {
    const g = canvas.getContext('2d');
    if (!g) throw new Error('No canvas');
    this.g = g;
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
  }

  private painting(src: string | null | undefined): HTMLImageElement | null {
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
        this.art.set(src, img);
        this.onArt();
      })
      .catch(() => undefined);
    return null;
  }

  /** A cut-out in the light of the hour. Kept, because the light changes slowly. */
  private inLight(src: string, light: Colour): HTMLCanvasElement | null {
    const img = this.painting(src);
    if (!img) return null;
    const key = `${src} ${css(light)}`;
    const known = this.tinted.get(key);
    if (known) return known;
    if (this.tinted.size > 12) this.tinted.clear();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = css(light);
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0);
    this.tinted.set(key, c);
    return c;
  }

  draw(given: RiverFrame, clear = true) {
    const { g, ratio } = this;
    const { view, clip } = given;
    const f = framing(view, given.shape, given.art, given.below);
    const frame = withRoom(given, f);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (clear) g.clearRect(0, 0, this.width, this.height);
    if (clip.w <= 0 || clip.h <= 0 || view.w <= 0) return;
    const light = riverLight(frame.hour);
    const near = light.near as Colour;
    const tint = (keep: number): Colour => [
      mix(near[0], 1, keep),
      mix(near[1], 1, keep),
      mix(near[2], 1, keep),
    ];
    g.save();
    g.beginPath();
    g.rect(clip.x, clip.y, clip.w, clip.h);
    g.clip();

    const hours = ART.river[frame.shape]?.hours;
    const [from, to, share] = hoursAround(frame.hour);
    const whole = f.at(0, 0);
    const picture = (img: HTMLImageElement, alpha: number) => {
      g.globalAlpha = alpha;
      g.drawImage(img, whole.x, whole.y, f.across, f.across * f.aspect);
      g.globalAlpha = 1;
    };
    const a = this.painting(hours?.[from] ?? hours?.dawn);
    const b = this.painting(hours?.[to] ?? hours?.dawn);
    if (a) picture(a, 1);
    if (b && b !== a && (share > 0.01 || !a)) picture(b, a ? share : 1);

    if (frame.kolam) this.flour(frame, f, near);
    const dark = light.stars * 0.6 + light.windows * 0.4;
    this.lamps(frame, f, near, dark, false);
    for (const art of frame.art) {
      const cut = ART.cutouts[art.file];
      if (!cut) continue;
      if (art.place === 'sky') {
        this.g.globalAlpha = frame.sky;
        this.stand(skyBox(frame, f, cut), cut.src, tint(0.72));
        this.g.globalAlpha = 1;
      } else this.stand(peopleBox(frame, f, art, cut), cut.src, tint(0.42), true);
    }
    const woman = ART.cutouts['kolam-woman'];
    if (woman && frame.kolam)
      this.stand(womanBox(f, frame.shape, woman), woman.src, tint(0.4), true);
    this.lamps(frame, f, near, dark, true);

    // Rahu Kalam: the colour goes out of the river, as it does out of the paper.
    if (frame.quiet > 0.01) {
      g.fillStyle = `rgb(92 96 112 / ${0.5 * frame.quiet})`;
      g.fillRect(clip.x, clip.y, clip.w, clip.h);
    }
    g.restore();
  }

  private stand(box: Box, src: string, light: Colour, shadow = false) {
    const img = this.inLight(src, light);
    if (!img) return;
    const { g } = this;
    if (shadow) {
      const y = box.y + box.h;
      g.save();
      g.translate(box.x + box.w / 2, y);
      g.scale(1, 0.13);
      const dark = g.createRadialGradient(0, 0, 0, 0, 0, box.w * 0.46);
      dark.addColorStop(0, 'rgb(12 8 14 / 0.55)');
      dark.addColorStop(1, 'rgb(12 8 14 / 0)');
      g.fillStyle = dark;
      g.fillRect(-box.w / 2, -box.w / 2, box.w, box.w);
      g.restore();
    }
    g.drawImage(img, box.x, box.y, box.w, box.h);
  }

  private flour(frame: RiverFrame, f: Framing, near: Colour) {
    const { g } = this;
    this.kolam.draw(frame.kolam!.of, 1, f.floor, this.ratio);
    const damp = dampBox(f);
    this.pool(damp, 'rgb(12 10 18 / 0.6)', 'rgb(12 10 18 / 0)');
    // Flour takes a little of the hour. The lines are the only thing on their canvas.
    const { canvas, box } = this.kolam;
    const c = this.white;
    c.width = canvas.width;
    c.height = canvas.height;
    const w = c.getContext('2d')!;
    w.drawImage(canvas, 0, 0);
    w.globalCompositeOperation = 'source-in';
    w.fillStyle = css(flourIn(near));
    w.fillRect(0, 0, c.width, c.height);
    g.globalAlpha = 0.96;
    g.drawImage(c, box.x, box.y, box.w, box.h);
    g.globalAlpha = 1;
  }

  /** A soft oval lying on the stone. */
  private pool(box: Box, middle: string, edge: string) {
    const { g } = this;
    g.save();
    g.translate(box.x + box.w / 2, box.y + box.h / 2);
    g.scale(1, box.h / box.w);
    const fill = g.createRadialGradient(0, 0, box.w * 0.05, 0, 0, box.w / 2);
    fill.addColorStop(0, middle);
    fill.addColorStop(1, edge);
    g.fillStyle = fill;
    g.fillRect(-box.w / 2, -box.w / 2, box.w, box.w);
    g.restore();
  }

  private lamps(frame: RiverFrame, f: Framing, near: Colour, dark: number, stone: boolean) {
    const { g } = this;
    const src = ART.cutouts['leaf-lamp']?.src;
    for (const lamp of lampsOf(frame, f)) {
      if (!lamp.stone === stone) continue;
      const { at, alpha } = lamp;
      const good = lamp.tone === 'good';
      const lit = lamp.tone !== 'quiet';
      const w = at.size * (good ? 1.06 : 0.92);
      const h = w * 0.468;
      g.globalAlpha = alpha;
      if (at.near > 0.05 && src) {
        const glow = lit ? mix(0.12, 0.85, dark) : 0;
        // Rounded, so a hundred lamps share a few pictures.
        const step = (v: number) => Math.round(clamp(v * (lit ? 1 : 0.55)) * 8) / 8;
        const img = this.inLight(src, [
          step(mix(near[0], 1.05, glow)),
          step(mix(near[1], 0.95, glow)),
          step(mix(near[2], 0.9, glow)),
        ]);
        if (img) g.drawImage(img, at.x - w / 2, at.y - h / 2, w, h);
      }
      if (!lit) continue;
      const fx = at.x + w * 0.02;
      const fy = at.y - h * 0.22;
      const halo = w * (good ? 1.55 : 1.05) + 1;
      const shine = g.createRadialGradient(fx, fy, 0, fx, fy, halo);
      shine.addColorStop(0, `rgb(255 190 90 / ${mix(0.2, 0.42, dark)})`);
      shine.addColorStop(1, 'rgb(255 160 60 / 0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = shine;
      g.fillRect(fx - halo, fy - halo, halo * 2, halo * 2);
      g.globalCompositeOperation = 'source-over';
      const flame = Math.max(w * (good ? 0.42 : 0.32), 2.4);
      for (const [size, colour] of [
        [1, '#ffb347'],
        [0.6, '#fff6d2'],
      ] as const) {
        const [wide, tall] = [flame * 0.24 * size, flame * size];
        g.fillStyle = colour;
        g.beginPath();
        g.moveTo(fx, fy - tall);
        g.bezierCurveTo(fx + wide * 1.7, fy - tall * 0.35, fx + wide, fy, fx, fy);
        g.bezierCurveTo(fx - wide, fy, fx - wide * 1.7, fy - tall * 0.35, fx, fy - tall);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  dispose() {
    this.gone = true;
    this.art.clear();
    this.tinted.clear();
  }
}
