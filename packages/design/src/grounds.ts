/**
 * Every page stands on one of four grounds, taken from a Tamil home and what is above it.
 *
 * - `wall`: lime plaster. The calendar and anything that hangs.
 * - `floor`: polished red oxide with rice flour on it. Tools and numbers, things you work out.
 * - `leaf`: palm leaf. Lessons and words, things you read.
 * - `night`: the sky. Planets, stars and rasis.
 *
 * Each has a `day` and a `lamp` light. The sky is always night.
 */
export const GROUNDS = ['wall', 'floor', 'leaf', 'night'] as const;
export type Ground = (typeof GROUNDS)[number];
export type Light = 'day' | 'lamp';

export interface GroundTones {
  readonly scheme: 'light' | 'dark';
  readonly bg: string;
  readonly bgDeep: string;
  /** Something lying on the ground. */
  readonly surface: string;
  readonly surfaceStrong: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly muted: string;
  /** For links, marks and what is chosen. Readable on the ground and on a surface. */
  readonly accent: string;
  readonly accentBright: string;
  readonly good: string;
  readonly alert: string;
  /** Rice flour, or the ink a kolam is drawn in where flour would not show. */
  readonly kolam: string;
  readonly cool: string;
}

const NIGHT: GroundTones = {
  scheme: 'dark',
  bg: '#0c1330',
  bgDeep: '#070b20',
  surface: '#151f47',
  surfaceStrong: '#1e2b5e',
  ink: '#eef0ff',
  inkSoft: '#c6cdf0',
  muted: '#9ba7d8',
  accent: '#ffce73',
  accentBright: '#ffe1a3',
  good: '#8fd8c0',
  alert: '#ff9a82',
  kolam: '#e9edff',
  cool: '#a9b6ff',
};

export const GROUND_TONES: Readonly<Record<Ground, Readonly<Record<Light, GroundTones>>>> = {
  wall: {
    day: {
      scheme: 'light',
      bg: '#dde4d7',
      bgDeep: '#c8d2c1',
      surface: '#f3f5ea',
      surfaceStrong: '#ffffff',
      ink: '#1b2821',
      inkSoft: '#3a4a41',
      muted: '#4f5f55',
      accent: '#93301f',
      accentBright: '#7a2416',
      good: '#1c6247',
      alert: '#a8261a',
      kolam: '#93301f',
      cool: '#3a3a84',
    },
    lamp: {
      scheme: 'dark',
      bg: '#1d2823',
      bgDeep: '#131b18',
      surface: '#28362f',
      surfaceStrong: '#34453c',
      ink: '#f0f3e4',
      inkSoft: '#ccd6c5',
      muted: '#a8b6a9',
      accent: '#ffc766',
      accentBright: '#ffdb98',
      good: '#9bdcb8',
      alert: '#ff9d86',
      kolam: '#f5efe0',
      cool: '#b9bfff',
    },
  },
  floor: {
    day: {
      scheme: 'dark',
      bg: '#8a2c1c',
      bgDeep: '#691d11',
      surface: '#7a2416',
      surfaceStrong: '#691d11',
      ink: '#fff3dc',
      inkSoft: '#fbdfc6',
      muted: '#f0c8ab',
      accent: '#ffcf6b',
      accentBright: '#ffe09a',
      good: '#b9eec0',
      alert: '#ffc2ad',
      kolam: '#fff8ea',
      cool: '#ffd9c0',
    },
    lamp: {
      scheme: 'dark',
      bg: '#4e140d',
      bgDeep: '#310a06',
      surface: '#611b12',
      surfaceStrong: '#732116',
      ink: '#fff1db',
      inkSoft: '#f6d6bc',
      muted: '#ecc0a1',
      accent: '#ffcf6b',
      accentBright: '#ffe19e',
      good: '#b0e6ba',
      alert: '#ffbaa5',
      kolam: '#fff6e6',
      cool: '#ffd4b8',
    },
  },
  leaf: {
    day: {
      scheme: 'light',
      bg: '#e7d3a3',
      bgDeep: '#d6bc82',
      surface: '#f2e3bd',
      surfaceStrong: '#f9efd3',
      ink: '#26160a',
      inkSoft: '#4a3219',
      muted: '#614626',
      accent: '#8a2c1c',
      accentBright: '#74200f',
      good: '#1f553f',
      alert: '#9c2418',
      kolam: '#74200f',
      cool: '#2f3a8c',
    },
    lamp: {
      scheme: 'dark',
      bg: '#211c12',
      bgDeep: '#15110a',
      surface: '#2e2719',
      surfaceStrong: '#3c3321',
      ink: '#f5e7c4',
      inkSoft: '#dfd0a8',
      muted: '#c5b489',
      accent: '#ffc966',
      accentBright: '#ffdf9c',
      good: '#a6dab0',
      alert: '#ffac91',
      kolam: '#f5e7c4',
      cool: '#c6c9ff',
    },
  },
  night: { day: NIGHT, lamp: NIGHT },
};

const NAMES: readonly (readonly [string, (t: GroundTones) => string])[] = [
  ['bg', (t) => t.bg],
  ['bg-deep', (t) => t.bgDeep],
  ['surface', (t) => t.surface],
  ['surface-strong', (t) => t.surfaceStrong],
  ['ink', (t) => t.ink],
  ['ink-soft', (t) => t.inkSoft],
  ['muted', (t) => t.muted],
  ['line', (t) => `color-mix(in oklab, ${t.ink} 18%, transparent)`],
  ['line-strong', (t) => `color-mix(in oklab, ${t.ink} 42%, transparent)`],
  ['gold', (t) => t.accent],
  ['gold-bright', (t) => t.accentBright],
  ['patina', (t) => t.good],
  ['kungumam', (t) => t.alert],
  ['kolam', (t) => t.kolam],
  ['indigo', (t) => t.cool],
];

const block = (selector: string, t: GroundTones) =>
  `${selector} {\n  color-scheme: ${t.scheme};\n${NAMES.map(([n, f]) => `  --nz-${n}: ${f(t)};`).join('\n')}\n}\n`;

/** The grounds as CSS variables. A test keeps the file the web app reads equal to this. */
export function groundCss(): string {
  const parts = [
    '/* Written from packages/design/src/grounds.ts. Change it there, then run its tests with -u. */\n',
  ];
  for (const ground of GROUNDS) {
    const on = ground === 'wall' ? ':root' : `:root:has([data-ground='${ground}'])`;
    parts.push(block(on, GROUND_TONES[ground].day));
    if (ground !== 'night')
      parts.push(block(on.replace(':root', ":root[data-theme='lamp']"), GROUND_TONES[ground].lamp));
    else parts.push(block(on.replace(':root', ":root[data-theme='lamp']"), NIGHT));
  }
  // A leaf lying on another ground brings its own colours with it.
  parts.push(block('.nz-leaf', GROUND_TONES.leaf.day));
  return parts.join('\n');
}
