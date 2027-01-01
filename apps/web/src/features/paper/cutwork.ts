import { hashText, kolamForContext, seeded, strandPath } from '@naazhi/kolam';
import { BROAD_DIGITS, DIGITS } from './digits';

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
  const figures = [...String(value)];
  const set = figures.length === 1 ? BROAD_DIGITS : DIGITS;
  const chosen = figures.map((c) => set[Number(c)]!);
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
  /** Lines pricked with a needle. */
  readonly pricks: readonly string[];
  readonly dots: readonly { readonly x: number; readonly y: number; readonly r: number }[];
}

const n = (v: number) => Math.round(v * 10) / 10;

/**
 * The date's own kolam, pricked through the paper round the number. The same one is drawn on the
 * landing outside. `round` is the box it stands about.
 */
export function prickedKolam(
  date: string,
  special: boolean,
  round: { readonly x: number; readonly y: number; readonly w: number; readonly h: number },
): Cut {
  const k = kolamForContext('daily', date, { special });
  const s = (Math.max(round.w, round.h) * 0.66) / k.reach;
  const x = round.x + round.w / 2;
  const y = round.y + round.h / 2;
  return {
    pricks: k.strands.map((t) => strandPath(t, s, x, y)),
    dots: k.dots.map((p) => ({ x: n(p.x * s + x), y: n(p.y * s + y), r: special ? 3 : 2.1 })),
  };
}

/** A torn edge: teeth of different sizes, the same for the same seed. */
export function tornEdge(seed: string, w: number, depth: number, step = 7): string {
  const r = seeded(hashText(seed));
  const points: string[] = [];
  let drift = 0.5;
  for (let x = 0; x <= w + step; x += step * (0.5 + r())) {
    drift = Math.min(1, Math.max(0.1, drift + (r() - 0.5) * 0.42));
    points.push(`${n(x)} ${n(depth * (drift * 0.72 + r() * 0.28))}`);
  }
  return points.join('L');
}
