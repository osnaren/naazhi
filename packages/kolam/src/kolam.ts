/**
 * Sikku kolam: lines that wind around every dot (pulli) and close on themselves.
 *
 * Pure geometry with no drawing in it, so the web, a phone app and a shared picture can each draw
 * the same kolam their own way. Points are in dot spacings, with the middle of the kolam at 0, 0.
 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

export type KolamShape = 'diamond' | 'square' | 'flower';

export interface KolamOptions {
  readonly shape: KolamShape;
  /** Rings of dots around the middle one: 1 gives 1-3-1, 2 gives 1-3-5-3-1. */
  readonly rings: number;
  readonly seed: number;
  readonly symmetry?: KolamSymmetry;
}

export interface Strand {
  /** A closed line. The last point meets the first. */
  readonly points: readonly Point[];
  readonly length: number;
}

export interface Kolam extends KolamOptions {
  /** Dots in the order a hand sets them: row by row, from the top. */
  readonly dots: readonly Point[];
  readonly strands: readonly Strand[];
  /** Half the width of the whole drawing, line included. */
  readonly reach: number;
  readonly length: number;
}

/** Small, repeatable random numbers. */
export function seeded(seed: number): () => number {
  let s = (Math.abs(Math.trunc(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

export function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Sides of a dot's own square: top, right, bottom, left.
const SIDE = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
] as const;
const key = (x: number, y: number) => `${x},${y}`;

function dotsFor(shape: KolamShape, rings: number): Point[] {
  const dots: Point[] = [];
  for (let y = -rings; y <= rings; y++)
    for (let x = -rings; x <= rings; x++) {
      const inside =
        shape === 'square' ||
        (shape === 'diamond'
          ? Math.abs(x) + Math.abs(y) <= rings
          : // A flower keeps the diamond and adds the four corner petals.
            Math.abs(x) + Math.abs(y) <= rings ||
            (Math.abs(Math.abs(x) - Math.abs(y)) <= 1 &&
              Math.max(Math.abs(x), Math.abs(y)) < rings));
      if (inside) dots.push({ x, y });
    }
  return dots;
}

/** `mirror8` repeats in all eight directions, `mirror4` in four, `turn` wheels round the middle. */
export type KolamSymmetry = 'mirror8' | 'mirror4' | 'turn';

/** One name for all the joins that repeat each other, so opening one opens them all. */
function orbit(symmetry: KolamSymmetry, a: Point, b: Point): string {
  // The middle of the join, doubled to stay whole.
  const x = a.x + b.x;
  const y = a.y + b.y;
  if (symmetry === 'turn') {
    const turns = [
      [x, y],
      [-y, x],
      [-x, -y],
      [y, -x],
    ].map(([u, v]) => `${u! + 0}/${v! + 0}`);
    return turns.sort()[0]!;
  }
  const u = Math.abs(x);
  const v = Math.abs(y);
  return symmetry === 'mirror4' || u >= v ? `${u}/${v}` : `${v}/${u}`;
}

interface Traced {
  readonly path: readonly {
    readonly x: number;
    readonly y: number;
    readonly side: number;
    readonly open: boolean;
    readonly turn: number;
  }[];
}

function trace(dots: readonly Point[], isOpen: (d: Point, side: number) => boolean): Traced[] {
  const used = new Set<string>();
  const loops: Traced[] = [];
  for (const start of dots)
    for (let side = 0; side < 4; side++)
      for (const turn of [1, -1]) {
        const first = `${key(start.x, start.y)}/${side}/${turn}`;
        if (used.has(first)) continue;
        const path: Traced['path'][number][] = [];
        let { x, y } = start;
        let s = side;
        let t = turn;
        for (let guard = 0; guard < 4000; guard++) {
          const id = `${key(x, y)}/${s}/${t}`;
          if (used.has(id)) break;
          used.add(id);
          // Walk from side `s` to the next side round this dot.
          const next = (s + t + 4) % 4;
          // The same arc walked the other way is the same line.
          used.add(`${key(x, y)}/${next}/${-t}`);
          const open = isOpen({ x, y }, next);
          path.push({ x, y, side: next, open, turn: t });
          if (open) {
            // Cross over into the neighbour, and wind round it the other way.
            x += SIDE[next]!.x;
            y += SIDE[next]!.y;
            s = (next + 2) % 4;
            t = -t;
          } else s = next;
        }
        if (path.length > 1) loops.push({ path });
      }
  return loops;
}

const STEPS = 9;

/** Turns the stops around the dots into one smooth, closed line. */
function smooth(loop: Traced): Strand {
  const stops = loop.path.map((p) => {
    const n = SIDE[p.side]!;
    // Direction along the edge, in the sense the line is winding.
    const along = p.turn === 1 ? { x: -n.y, y: n.x } : { x: n.y, y: -n.x };
    const at = p.open ? 0.5 : 0.47;
    const heading = p.open
      ? { x: (along.x + n.x) * Math.SQRT1_2, y: (along.y + n.y) * Math.SQRT1_2 }
      : along;
    return { x: p.x + n.x * at, y: p.y + n.y * at, h: heading };
  });
  const points: Point[] = [];
  for (let i = 0; i < stops.length; i++) {
    const a = stops[i]!;
    const b = stops[(i + 1) % stops.length]!;
    const pull = Math.hypot(b.x - a.x, b.y - a.y) * 1.18;
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS;
      const t2 = t * t;
      const t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1;
      const h2 = t3 - 2 * t2 + t;
      const h3 = -2 * t3 + 3 * t2;
      const h4 = t3 - t2;
      points.push({
        x: h1 * a.x + h2 * a.h.x * pull + h3 * b.x + h4 * b.h.x * pull,
        y: h1 * a.y + h2 * a.h.y * pull + h3 * b.y + h4 * b.h.y * pull,
      });
    }
  }
  const first = points[0];
  if (first) points.push(first);
  let length = 0;
  for (let i = 1; i < points.length; i++)
    length += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
  return { points, length };
}

/**
 * Builds a kolam. Among many symmetric ways to join the dots it keeps the one drawn with the
 * fewest lines, because a kolam drawn without lifting the hand is the most prized.
 */
export function makeKolam({ shape, rings, seed, symmetry = 'mirror8' }: KolamOptions): Kolam {
  if (!Number.isInteger(rings) || rings < 1 || rings > 7)
    throw new RangeError('A kolam has 1 to 7 rings');
  const dots = dotsFor(shape, rings);
  const has = new Set(dots.map((d) => key(d.x, d.y)));
  const names = new Set<string>();
  for (const d of dots)
    for (const s of [1, 2]) {
      const n = SIDE[s]!;
      if (has.has(key(d.x + n.x, d.y + n.y)))
        names.add(orbit(symmetry, d, { x: d.x + n.x, y: d.y + n.y }));
    }
  const random = seeded(seed);
  let best: Traced[] | null = null;
  let bestScore = Infinity;
  for (let attempt = 0; attempt < 48 && bestScore > 1; attempt++) {
    const open = new Map([...names].map((name) => [name, random() < 0.66]));
    const loops = trace(dots, (d, side) => {
      const n = SIDE[side]!;
      return (
        has.has(key(d.x + n.x, d.y + n.y)) &&
        open.get(orbit(symmetry, d, { x: d.x + n.x, y: d.y + n.y })) === true
      );
    });
    // A lone ring round one dot is a dull kolam, so it counts against the pattern.
    const lonely = loops.filter((l) => l.path.length <= 4).length;
    // Every join open gives a plain net, the same for everyone. A few closed ones give it a face.
    const closed = [...open.values()].filter((v) => !v).length / open.size;
    const score = loops.length + lonely * 3 + (closed < 0.16 ? 4 : 0);
    if (score < bestScore) {
      best = loops;
      bestScore = score;
    }
  }
  const strands = best!.map(smooth).sort((a, b) => b.length - a.length);
  const reach = strands.reduce(
    (m, s) => s.points.reduce((q, p) => Math.max(q, Math.abs(p.x), Math.abs(p.y)), m),
    0,
  );
  return {
    shape,
    rings,
    seed,
    symmetry,
    dots,
    strands,
    reach,
    length: strands.reduce((sum, s) => sum + s.length, 0),
  };
}

/**
 * The kolam of a date: the same for everyone, new every morning. Special days get a larger one,
 * as they do at the door of a house.
 */
export function kolamForDate(date: string, special = false): Kolam {
  const h = hashText(`kolam ${date}`);
  const shapes: readonly KolamShape[] = ['diamond', 'square', 'diamond', 'flower'];
  const symmetries: readonly KolamSymmetry[] = ['mirror4', 'turn', 'mirror8', 'mirror4'];
  const shape = shapes[h % shapes.length]!;
  return makeKolam({
    shape,
    rings: (shape === 'square' ? 2 : 3) + (special ? 1 : 0),
    symmetry: symmetries[(h >>> 7) % symmetries.length],
    seed: h >>> 3,
  });
}

/** An SVG path for a strand, scaled about the middle of the kolam. */
export function strandPath(strand: Strand, scale = 1, cx = 0, cy = 0): string {
  const f = (v: number) => String(Math.round(v * 100) / 100);
  return `M${strand.points.map((p) => `${f(cx + p.x * scale)} ${f(cy + p.y * scale)}`).join('L')}Z`;
}

export interface Drawing {
  /** How many dots are down. */
  readonly dots: number;
  /** For each strand, how much of it is drawn, 0..1. */
  readonly strands: readonly number[];
  /** Where the hand is now. */
  readonly hand: Point;
  readonly done: boolean;
}

/** How a kolam looks part of the way through being drawn. Dots first, then line by line. */
export function drawingAt(kolam: Kolam, progress: number): Drawing {
  const p = Math.min(1, Math.max(0, progress));
  const dotShare = 0.2;
  if (p < dotShare) {
    const dots = Math.floor((p / dotShare) * kolam.dots.length);
    return {
      dots,
      strands: kolam.strands.map(() => 0),
      hand: kolam.dots[Math.min(dots, kolam.dots.length - 1)]!,
      done: false,
    };
  }
  let left = ((p - dotShare) / (1 - dotShare)) * kolam.length;
  let hand = kolam.dots[0]!;
  const strands = kolam.strands.map((s) => {
    // Adding up lengths leaves a hair missing at the end, so a finished kolam is told to be whole.
    const part = p >= 1 ? 1 : Math.min(1, Math.max(0, left / s.length));
    if (part > 0) hand = pointOn(s, part);
    left -= s.length;
    return part;
  });
  return { dots: kolam.dots.length, strands, hand, done: p >= 1 };
}

/** The place a given share of the way along a strand. */
export function pointOn(strand: Strand, share: number): Point {
  let left = Math.min(1, Math.max(0, share)) * strand.length;
  for (let i = 1; i < strand.points.length; i++) {
    const a = strand.points[i - 1]!;
    const b = strand.points[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= d) {
      const t = d ? left / d : 0;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    left -= d;
  }
  return strand.points[strand.points.length - 1] ?? { x: 0, y: 0 };
}
