import { rgb, type Rgb } from './color';

/** The light over the river for any minute of the day. Pure numbers, no DOM. */

export interface RiverLight {
  /** Sky from high to horizon, then water, then haze. */
  readonly sky: readonly [Rgb, Rgb, Rgb, Rgb];
  readonly water: Rgb;
  readonly haze: Rgb;
  /** Tint of the far bank, and of things near the viewer. */
  readonly land: Rgb;
  readonly near: Rgb;
  readonly stars: number;
  /** Lit windows and temple lamps on the far bank, 0..1. */
  readonly windows: number;
}

type Key = readonly [
  hour: number,
  high: string,
  mid: string,
  low: string,
  horizon: string,
  water: string,
  haze: string,
  land: string,
  near: string,
  stars: number,
  windows: number,
];

// Hours after sunrise on a twelve-hour day. Real days are stretched onto this scale.
const KEYS: readonly Key[] = [
  [
    -6,
    '#070d20',
    '#0e1933',
    '#172742',
    '#22344e',
    '#0a1322',
    '#243750',
    '#0a1220',
    '#666f8c',
    1,
    1,
  ],
  [
    -1.6,
    '#0a1430',
    '#16244a',
    '#2c3458',
    '#4a4560',
    '#0d1829',
    '#33425c',
    '#0d1628',
    '#757c98',
    0.95,
    1,
  ],
  [
    -0.62,
    '#143a63',
    '#4d4f8c',
    '#a9678a',
    '#ec8b62',
    '#1d3450',
    '#8d86a2',
    '#1c2238',
    '#a99fb0',
    0.35,
    0.8,
  ],
  [
    0.05,
    '#3c6d9e',
    '#9a8fbb',
    '#efa58c',
    '#ffcb8d',
    '#3a5a72',
    '#d8b3a6',
    '#46435a',
    '#d9bfb0',
    0,
    0.25,
  ],
  [
    1.1,
    '#4d8fbd',
    '#98c1d2',
    '#e2dcc9',
    '#f6e7c4',
    '#4a7786',
    '#dcd8c6',
    '#4c6660',
    '#efe3cf',
    0,
    0,
  ],
  [3, '#3d8abc', '#7fb9d2', '#c3dfe0', '#e6efe2', '#3f7685', '#cfe0da', '#3f6656', '#fbf4e4', 0, 0],
  [6, '#2f80b5', '#74b3d0', '#b9dadd', '#dfebe2', '#377180', '#cbdfdb', '#3a6450', '#fff8ea', 0, 0],
  [9, '#3a82b0', '#86b6c9', '#d5dccb', '#f0e5c5', '#437380', '#d8d9c6', '#475f49', '#fbeed3', 0, 0],
  [
    10.9,
    '#5583a6',
    '#b5abb0',
    '#f0bb80',
    '#ffd58c',
    '#5a7078',
    '#e6c090',
    '#54503f',
    '#f0cfa2',
    0,
    0.1,
  ],
  [
    11.95,
    '#38508a',
    '#93659b',
    '#ea7657',
    '#ffad58',
    '#3d4f6b',
    '#c98a86',
    '#33293c',
    '#cf9c8e',
    0.05,
    0.55,
  ],
  [
    12.6,
    '#14234f',
    '#3f3c78',
    '#93507a',
    '#cf765f',
    '#1b2a47',
    '#6f6387',
    '#1a1a30',
    '#8d8099',
    0.5,
    1,
  ],
  [
    13.6,
    '#0a1430',
    '#141f44',
    '#26305a',
    '#3d4263',
    '#0d1829',
    '#2f3f5a',
    '#0c1426',
    '#6d7590',
    0.95,
    1,
  ],
  [
    18,
    '#070d20',
    '#0e1933',
    '#172742',
    '#22344e',
    '#0a1322',
    '#243750',
    '#0a1220',
    '#666f8c',
    1,
    1,
  ],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hours on the twelve-hour scale for an instant between or around sunrise and sunset. */
export function solarHour(now: number, sunrise: number, sunset: number): number {
  const day = sunset - sunrise;
  if (now < sunrise) return (now - sunrise) / 3_600_000;
  if (now > sunset) return 12 + (now - sunset) / 3_600_000;
  return ((now - sunrise) / day) * 12;
}

export function riverLight(hour: number): RiverLight {
  // Deep night looks the same on both sides of midnight.
  const h = Math.min(18, Math.max(-6, hour));
  let i = 0;
  while (i < KEYS.length - 2 && h > KEYS[i + 1]![0]) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const raw = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])));
  const t = raw * raw * (3 - 2 * raw);
  const colour = (n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8): Rgb => {
    const x = rgb(a[n]);
    const y = rgb(b[n]);
    return [mix(x[0], y[0], t), mix(x[1], y[1], t), mix(x[2], y[2], t)];
  };
  return {
    sky: [colour(1), colour(2), colour(3), colour(4)],
    water: colour(5),
    haze: colour(6),
    land: colour(7),
    near: colour(8),
    stars: mix(a[9], b[9], t),
    windows: mix(a[10], b[10], t),
  };
}

const css = (c: Rgb) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

/** The same sky without WebGL. */
export function skyGradient(hour: number): string {
  const { sky, water, haze } = riverLight(hour);
  return `linear-gradient(${css(sky[0])} 0%, ${css(sky[1])} 26%, ${css(sky[2])} 47%, ${css(sky[3])} 59%, ${css(haze)} 61%, ${css(water)} 78%, ${css(water)} 100%)`;
}

/** Colours of the daylight hours from sunrise to sunset, for the day strip. */
export function dayGradient(steps = 13): string {
  const stops = Array.from({ length: steps }, (_, i) => {
    const { sky } = riverLight((i / (steps - 1)) * 12);
    const c = sky[2].map((v, k) => mix(v, sky[3]![k]!, 0.4)) as unknown as Rgb;
    return css(c);
  });
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}
