/**
 * Algorithmic Sikku Kolam (Pulli / Kambi Kolam) generator.
 *
 * Pure TypeScript (no React, no DOM). Implements the mathematical dot-grid tile grammar
 * studied by Gift & Rani Siromoney and Shojiro Nagata:
 *  - Dots (pullis) sit on a diamond-rotated (idai pulli) or square (ner pulli) lattice.
 *  - Interior edges either link (the strand crosses smoothly into the neighbouring cell,
 *    inverting spin into a classic Sikku S-curve) or wall off (the strand loops gracefully
 *    around its own pulli dot).
 *  - Every generated path is mathematically guaranteed to close cleanly with 4-fold symmetry.
 */

export type KolamGridKind = 'diamond' | 'square';

export interface PulliPoint {
  readonly x: number;
  readonly y: number;
}

export interface KolamDiagram {
  readonly size: number;
  readonly kind: KolamGridKind;
  readonly viewBox: string;
  readonly width: number;
  readonly height: number;
  readonly pullis: readonly PulliPoint[];
  /** Closed SVG path strings (each rendered with pathLength=1 for smooth stroke drawing). */
  readonly paths: readonly string[];
  /** Total closed loop count (1 = classic single-stroke kambi kolam). */
  readonly loopCount: number;
}

export interface GenerateKolamOptions {
  /** Odd grid order (3, 5, or 7). Default 5. */
  size?: 3 | 5 | 7;
  /** Diamond idai-pulli (traditional Tamil threshold) or square ner-pulli. */
  kind?: KolamGridKind;
  /** Deterministic seed controlling symmetric internal loop openings. */
  seed?: number;
  /** Spacing between adjacent pullis in SVG units. Default 28. */
  step?: number;
}

type Dir = 0 | 1 | 2 | 3; // 0: N, 1: E, 2: S, 3: W
const DR: readonly number[] = [-1, 0, 1, 0];
const DC: readonly number[] = [0, 1, 0, -1];
const OPP: readonly Dir[] = [2, 3, 0, 1];

interface Point {
  x: number;
  y: number;
}

/** Deterministic PRNG (Mulberry32) so any seed/name always yields the exact same kolam. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a 32-bit string hash for deterministic name-to-kolam generation. */
export function hashKolamSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function activeGrid(size: number, kind: KolamGridKind): boolean[][] {
  const half = (size - 1) / 2;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) =>
      kind === 'diamond' ? Math.abs(r - half) + Math.abs(c - half) <= half : true,
    ),
  );
}

/**
 * Generates symmetric edge links preserving 4-fold rotational & mirror symmetry.
 */
function buildSymmetricLinks(active: boolean[][], size: number, seed: number): boolean[][][] {
  const links: boolean[][][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => [false, false, false, false]),
  );
  const rand = mulberry32(seed || 108);

  const setSym = (r: number, c: number, d: Dir, val: boolean) => {
    let cr = r;
    let cc = c;
    let cd = d;
    for (let rot = 0; rot < 4; rot++) {
      const nr = cr + DR[cd]!;
      const nc = cc + DC[cd]!;
      if (active[cr]?.[cc] && active[nr]?.[nc]) {
        links[cr]![cc]![cd] = val;
        links[nr]![nc]![OPP[cd]!] = val;
      }
      const mc = size - 1 - cc;
      const md: Dir = cd === 1 ? 3 : cd === 3 ? 1 : cd;
      const mnr = cr + DR[md]!;
      const mnc = mc + DC[md]!;
      if (active[cr]?.[mc] && active[mnr]?.[mnc]) {
        links[cr]![mc]![md] = val;
        links[mnr]![mnc]![OPP[md]!] = val;
      }
      const nextR = cc;
      const nextC = size - 1 - cr;
      cr = nextR;
      cc = nextC;
      cd = ((cd + 1) % 4) as Dir;
    }
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!active[r]![c]) continue;
      for (const d of [1, 2] as const) {
        const nr = r + DR[d]!;
        const nc = c + DC[d]!;
        if (active[nr]?.[nc]) {
          links[r]![c]![d] = true;
          links[nr]![nc]![OPP[d]!] = true;
        }
      }
    }
  }

  const half = Math.floor(size / 2);
  for (let r = 0; r <= half; r++) {
    for (let c = 0; c <= half; c++) {
      if (!active[r]![c]) continue;
      for (const d of [1, 2] as const) {
        if (rand() < 0.36) {
          setSym(r, c, d, false);
        }
      }
    }
  }

  if (size >= 3) {
    setSym(half, half, 0, true);
  }

  return links;
}

function round(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/** Generates an authentic closed-loop Sikku Kolam diagram. */
export function generateSikkuKolam(options: GenerateKolamOptions = {}): KolamDiagram {
  const size = options.size ?? 5;
  const kind = options.kind ?? 'diamond';
  const step = options.step ?? 28;
  const seed = options.seed ?? 108;

  const pad = step * 1.05;
  const span = (size - 1) * step;
  const width = span + pad * 2;
  const height = span + pad * 2;

  const active = activeGrid(size, kind);
  const links = buildSymmetricLinks(active, size, seed);

  const cellCenter = (r: number, c: number): Point => ({
    x: pad + c * step,
    y: pad + r * step,
  });

  const edgeMid = (r: number, c: number, d: Dir): Point => {
    const p = cellCenter(r, c);
    return {
      x: p.x + (DC[d]! * step) / 2,
      y: p.y + (DR[d]! * step) / 2,
    };
  };

  const pullis: PulliPoint[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (active[r]![c]) pullis.push(cellCenter(r, c));
    }
  }

  const oKey = (r: number, c: number, d: Dir, dir: 1 | -1): string => `${r},${c},${d},${dir}`;
  const oVisited = new Set<string>();
  const paths: string[] = [];

  const traceLoop = (
    startR: number,
    startC: number,
    startD: Dir,
    startDir: 1 | -1,
  ): string | null => {
    const firstKey = oKey(startR, startC, startD, startDir);
    if (oVisited.has(firstKey)) return null;

    const segments: { from: Point; cp1: Point; cp2: Point; to: Point }[] = [];
    let r = startR;
    let c = startC;
    let d: Dir = startD;
    let spin: 1 | -1 = startDir;

    for (let guard = 0; guard < 512; guard++) {
      const k = oKey(r, c, d, spin);
      if (oVisited.has(k)) break;
      oVisited.add(k);

      const exit = ((d + spin + 4) % 4) as Dir;
      const p0 = edgeMid(r, c, d);
      const p1 = edgeMid(r, c, exit);
      const center = cellCenter(r, c);

      const bow = 0.62;
      const outX0 = (p0.x - center.x) * bow;
      const outY0 = (p0.y - center.y) * bow;
      const outX1 = (p1.x - center.x) * bow;
      const outY1 = (p1.y - center.y) * bow;

      const cp1: Point = {
        x: p0.x + (p1.x - center.x) * 0.56 + outX0 * 0.35,
        y: p0.y + (p1.y - center.y) * 0.56 + outY0 * 0.35,
      };
      const cp2: Point = {
        x: p1.x + (p0.x - center.x) * 0.56 + outX1 * 0.35,
        y: p1.y + (p0.y - center.y) * 0.56 + outY1 * 0.35,
      };

      segments.push({ from: p0, cp1, cp2, to: p1 });

      if (links[r]![c]![exit]) {
        r = r + DR[exit]!;
        c = c + DC[exit]!;
        d = OPP[exit]!;
        spin = (spin === 1 ? -1 : 1) as 1 | -1;
      } else {
        d = exit;
      }

      if (r === startR && c === startC && d === startD && spin === startDir) break;
    }

    if (segments.length === 0) return null;
    const first = segments[0]!;
    const cmds = [`M${round(first.from.x)} ${round(first.from.y)}`];
    for (const s of segments) {
      cmds.push(
        `C${round(s.cp1.x)} ${round(s.cp1.y)} ${round(s.cp2.x)} ${round(s.cp2.y)} ${round(s.to.x)} ${round(s.to.y)}`,
      );
    }
    cmds.push('Z');
    return cmds.join(' ');
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!active[r]![c]) continue;
      const parity: 1 | -1 = (r + c) % 2 === 0 ? 1 : -1;
      for (const d of [0, 1, 2, 3] as const) {
        const path = traceLoop(r, c, d, parity);
        if (path) paths.push(path);
      }
    }
  }

  return {
    size,
    kind,
    viewBox: `0 0 ${round(width)} ${round(height)}`,
    width,
    height,
    pullis,
    paths,
    loopCount: paths.length,
  };
}

/**
 * Deterministically maps any visitor's name (English or Tamil) into their own unique,
 * symmetric, mathematically closed Sikku Kolam signature.
 */
export function kolamFromName(name: string, rootNumber?: number | null): KolamDiagram {
  const clean = name.trim().toLowerCase() || 'naazhi';
  const seed = hashKolamSeed(`${clean}:${rootNumber ?? 0}`);
  const len = clean.replace(/\s+/g, '').length;
  const size: 3 | 5 | 7 = len <= 4 ? 3 : len <= 10 ? 5 : 7;
  const kind: KolamGridKind = (rootNumber ?? len) % 2 === 0 ? 'square' : 'diamond';
  return generateSikkuKolam({ size, kind, seed, step: size === 7 ? 24 : 28 });
}
