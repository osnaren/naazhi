import type { Cutwork } from '@naazhi/content';
import { generateSikkuKolam, hashKolamSeed } from '@naazhi/ui';
import { DIGITS } from './digits';

export interface CutDigits {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly glyphs: readonly { readonly d: string; readonly x: number }[];
  readonly scale: number;
}

const GAP = 62;

/** Fits a date into a box, standing on its floor, against its left edge or centred. */
export function layDigits(
  value: number,
  box: { x: number; y: number; w: number; h: number },
  centred = false,
): CutDigits {
  const chosen = [...String(value)].map((c) => DIGITS[Number(c)]!);
  const wide = chosen.reduce((sum, g) => sum + g.w, 0) + GAP * (chosen.length - 1);
  const scale = Math.min(box.h / 1000, box.w / wide);
  const w = wide * scale;
  const h = 1000 * scale;
  const x = centred ? box.x + (box.w - w) / 2 : box.x;
  let at = 0;
  const glyphs = chosen.map((g) => {
    const glyph = { d: g.d, x: at };
    at += g.w + GAP;
    return glyph;
  });
  return { x, y: box.y + box.h - h, w, h, glyphs, scale };
}

export interface Cut {
  /** Closed shapes to cut away. */
  readonly shapes: readonly string[];
  /** Lines pricked with a needle. */
  readonly pricks: readonly string[];
  readonly prickTransform?: string;
  readonly dots: readonly { readonly x: number; readonly y: number; readonly r: number }[];
}

const n = (v: number) => Math.round(v * 10) / 10;

/** A pointed leaf from (x, y), hanging at an angle. */
function leaf(x: number, y: number, length: number, width: number, angle: number): string {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const at = (u: number, v: number) => `${n(x + v * c + u * s)} ${n(y - v * s + u * c)}`;
  return `M${at(0, 0)}C${at(length * 0.28, -width)} ${at(length * 0.7, -width * 0.7)} ${at(length, 0)}C${at(length * 0.7, width * 0.7)} ${at(length * 0.28, width)} ${at(0, 0)}Z`;
}

const ring = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;

/** Every date has its own kolam, pricked through the paper. The same date always gives the same one. */
function kolam(date: string, w: number, h: number): Cut {
  const seed = hashKolamSeed(date);
  const patterns = ['kambi', 'lotus', 'padi', 'star', 'kambi'] as const;
  const k = generateSikkuKolam({ pattern: patterns[seed % patterns.length], size: 5, seed });
  const size = Math.max(w * 0.96, h * 1.04);
  const s = size / k.width;
  const x = w / 2 - size / 2;
  const y = h / 2 - (k.height * s) / 2;
  return {
    shapes: [],
    pricks: k.paths,
    prickTransform: `translate(${n(x)} ${n(y)}) scale(${n(s * 100) / 100})`,
    dots: k.pullis.map((p) => ({ x: n(p.x * s + x), y: n(p.y * s + y), r: 2.1 })),
  };
}

/** A mango-leaf garland along the binding, as hung over a doorway for a wedding. */
function thoranam(w: number, h: number): Cut {
  const shapes: string[] = [];
  const dots: { x: number; y: number; r: number }[] = [];
  const swags = Math.max(2, Math.round(w / 190));
  const span = w / swags;
  const long = Math.min(h * 0.17, 46);
  for (let s = 0; s < swags; s++) {
    const count = 9;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = (s + t) * span;
      const sag = Math.sin(t * Math.PI) * h * 0.075;
      const end = i === 0 || i === count;
      if (end && s > 0 && i === 0) continue;
      const turn = (t - 0.5) * -0.5;
      shapes.push(leaf(x, sag + 7, end ? long * 1.5 : long, end ? 8 : 6.4, turn));
      if (!end) dots.push({ x: n(x + span / count / 2), y: n(sag + 5), r: 2 });
      else shapes.push(ring(x, 6, 4.6));
    }
  }
  return { shapes, pricks: [], dots };
}

/** Two sugarcane stalks leaning in from the edges, tied for Pongal. */
function sugarcane(w: number, h: number): Cut {
  const shapes: string[] = [];
  for (const side of [0, 1]) {
    const flip = (x: number) => (side ? w - x : x);
    const joints = 7;
    for (let i = 0; i < joints; i++) {
      const y0 = h - (i * h) / (joints + 1);
      const y1 = y0 - h / (joints + 1) + 4.5;
      const lean = (y: number) => 9 + ((h - y) / h) * 11;
      const half = 4.4 - i * 0.22;
      const x0 = lean(y0);
      const x1 = lean(y1);
      shapes.push(
        `M${n(flip(x0 - half))} ${n(y0)}L${n(flip(x1 - half))} ${n(y1)}L${n(flip(x1 + half))} ${n(y1)}L${n(flip(x0 + half))} ${n(y0)}Z`,
      );
    }
    const topX = flip(20);
    const topY = h * 0.14;
    for (const [angle, length] of [
      [2.75, 0.2],
      [2.2, 0.3],
      [1.75, 0.27],
      [-2.7, 0.18],
      [1.25, 0.2],
    ] as const)
      shapes.push(leaf(topX, topY, h * length, 4, side ? -angle : angle));
  }
  return { shapes, pricks: [], dots: [] };
}

/** A row of lotuses along the water line. */
function lotus(w: number, h: number): Cut {
  const shapes: string[] = [];
  const dots: { x: number; y: number; r: number }[] = [];
  const count = Math.max(3, Math.round(w / 92));
  const size = Math.min(h * 0.13, 30);
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * w) / count;
    const y = size * 1.2;
    for (const a of [-1.2, -0.6, 0, 0.6, 1.2])
      shapes.push(leaf(x, y, size * (1 - Math.abs(a) * 0.12), size * 0.2, Math.PI + a));
    dots.push({ x: n(x + w / count / 2), y: n(y - 4), r: 2.2 });
  }
  return { shapes, pricks: [], dots };
}

export function cutworkFor(kind: Cutwork, date: string, w: number, h: number): Cut {
  if (kind === 'thoranam') return thoranam(w, h);
  if (kind === 'sugarcane') return sugarcane(w, h);
  if (kind === 'lotus') return lotus(w, h);
  return kolam(date, w, h);
}

/** A torn edge: teeth of different sizes, the same for the same seed. */
export function tornEdge(seed: string, w: number, depth: number, step = 7): string {
  let s = (hashKolamSeed(seed) % 2147483646) + 1;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const points: string[] = [];
  let drift = 0.5;
  for (let x = 0; x <= w + step; x += step * (0.5 + r())) {
    drift = Math.min(1, Math.max(0.1, drift + (r() - 0.5) * 0.42));
    points.push(`${n(x)} ${n(depth * (drift * 0.72 + r() * 0.28))}`);
  }
  return points.join('L');
}
