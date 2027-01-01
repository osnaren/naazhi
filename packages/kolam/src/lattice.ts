import { seeded, type Point, type Strand } from './kolam';

/** A line winding round the dots: which dot, which join it is heading for, and which way round. */
interface Join {
  readonly to: number;
  readonly angle: number;
}

const TURN = Math.PI * 2;
const STEPS = 10;
const ahead = (from: number, to: number) => (((to - from) % TURN) + TURN) % TURN || TURN;

/** Smooth, closed line through stops that each know which way the hand is moving. */
function curveThrough(stops: readonly (Point & { readonly h: Point })[]): Strand {
  const points: Point[] = [];
  let length = 0;
  for (let i = 0; i < stops.length; i++) {
    const a = stops[i]!;
    const b = stops[(i + 1) % stops.length]!;
    const pull = Math.hypot(b.x - a.x, b.y - a.y) * 1.12;
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS;
      const t2 = t * t;
      const t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1;
      const h2 = (t3 - 2 * t2 + t) * pull;
      const h3 = -2 * t3 + 3 * t2;
      const h4 = (t3 - t2) * pull;
      points.push({
        x: h1 * a.x + h2 * a.h.x + h3 * b.x + h4 * b.h.x,
        y: h1 * a.y + h2 * a.h.y + h3 * b.y + h4 * b.h.y,
      });
    }
  }
  points.push(points[0]!);
  for (let i = 1; i < points.length; i++)
    length += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
  return { points, length };
}

/** The lines that wind round every dot and cross in the middle of every open join. */
export function windRound(
  dots: readonly Point[],
  joins: readonly (readonly [number, number])[],
): Strand[] {
  const at: Join[][] = dots.map(() => []);
  for (const [a, b] of joins) {
    const angle = Math.atan2(dots[b]!.y - dots[a]!.y, dots[b]!.x - dots[a]!.x);
    at[a]!.push({ to: b, angle });
    at[b]!.push({ to: a, angle: angle + Math.PI });
  }
  for (const list of at) list.sort((p, q) => ahead(0, p.angle) - ahead(0, q.angle));
  const used = new Set<string>();
  const strands: Strand[] = [];
  for (let d = 0; d < dots.length; d++)
    for (let j = 0; j < at[d]!.length; j++) {
      const stops: (Point & { h: Point })[] = [];
      let dot = d;
      let join = j;
      let way: 1 | -1 = 1;
      for (;;) {
        const here = at[dot]!;
        const next = (join + way + here.length) % here.length;
        // An arc is the same line whichever way it is walked, so it is named by where it opens.
        const name = `${dot}/${way === 1 ? join : next}`;
        if (used.has(name)) break;
        used.add(name);
        const from = here[join]!.angle;
        const gap = way === 1 ? ahead(from, here[next]!.angle) : ahead(here[next]!.angle, from);
        const p = dots[dot]!;
        const mid = {
          x: (p.x + dots[here[join]!.to]!.x) / 2,
          y: (p.y + dots[here[join]!.to]!.y) / 2,
        };
        const heading = from + way * ((Math.PI * 2) / 3);
        stops.push({ ...mid, h: { x: Math.cos(heading), y: Math.sin(heading) } });
        // A wide gap is walked in a round, so the line keeps its distance from the dot.
        const rounds = gap > 1.8 ? Math.max(1, Math.round(gap / 1.25) - 1) : 0;
        for (let k = 1; k <= rounds; k++) {
          const a = from + way * (gap * k) * (1 / (rounds + 1));
          stops.push({
            x: p.x + Math.cos(a) * 0.5,
            y: p.y + Math.sin(a) * 0.5,
            h: { x: -Math.sin(a) * way, y: Math.cos(a) * way },
          });
        }
        const target = here[next]!.to;
        join = at[target]!.findIndex((q) => q.to === dot);
        dot = target;
        way = way === 1 ? -1 : 1;
      }
      if (stops.length > 2) strands.push(curveThrough(stops));
    }
  return strands.sort((a, b) => b.length - a.length);
}

/**
 * A pulli kolam on dots set between dots, six ways the same. Of many ways to open the joins it
 * keeps the one drawn with the fewest lines.
 */
export function hexKolam(seed: number, rings: number): { dots: Point[]; strands: Strand[] } {
  const dots: Point[] = [];
  const rise = Math.sqrt(3) / 2;
  for (let row = -rings; row <= rings; row++) {
    const count = 2 * rings + 1 - Math.abs(row);
    for (let i = 0; i < count; i++) dots.push({ x: i - (count - 1) / 2, y: row * rise });
  }
  // Joins that are turns or mirrors of each other share a name, and open or close together.
  const groups = new Map<string, [number, number][]>();
  dots.forEach((a, i) =>
    dots.forEach((b, j) => {
      if (j <= i || Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 1) > 0.01) return;
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const sixth = ahead(0, Math.atan2(y, x)) % (Math.PI / 3);
      const name = `${Math.hypot(x, y).toFixed(2)}/${Math.min(sixth, Math.PI / 3 - sixth).toFixed(2)}`;
      groups.set(name, [...(groups.get(name) ?? []), [i, j]]);
    }),
  );
  const all = [...groups.values()].flat().length;
  const random = seeded(seed);
  let best: Strand[] = [];
  let bestScore = Infinity;
  for (let attempt = 0; attempt < 60; attempt++) {
    const open = [...groups.values()].filter(() => random() < 0.62).flat();
    const touched = new Set(open.flat());
    if (touched.size < dots.length) continue;
    const strands = windRound(dots, open);
    // A net with every join open has no face of its own.
    const score = strands.length + (open.length > all * 0.72 ? 6 : 0);
    if (score < bestScore) {
      best = strands;
      bestScore = score;
    }
  }
  return { dots, strands: best.length ? best : windRound(dots, [...groups.values()].flat()) };
}
