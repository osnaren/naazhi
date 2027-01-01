/**
 * Everything that moves in Naazhi uses one of these verbs. Each comes from something a hand or
 * the river does. If a movement has no verb, it probably should not move.
 */
export interface Verb {
  readonly ms: number;
  /** Cubic bezier. */
  readonly ease: readonly [number, number, number, number];
  readonly means: string;
}

export const VERBS = {
  /** A sheet or a page leaves. */
  tear: { ms: 620, ease: [0.5, 0, 0.9, 0.45], means: 'Something is finished and comes away' },
  /** A line appears from its start: kolam, underline, chart. */
  draw: { ms: 1400, ease: [0.45, 0, 0.2, 1], means: 'Something is made in front of you' },
  /** Paper, leaf or stone comes to rest after being moved. */
  settle: { ms: 420, ease: [0.2, 0.9, 0.25, 1], means: 'Something arrives and stops' },
  /** A press goes into the material and comes back. */
  press: { ms: 130, ease: [0.3, 0, 0.4, 1], means: 'Your finger was felt' },
  /** Lamps and lit slots. Slow, small, endless. */
  breathe: { ms: 3600, ease: [0.4, 0, 0.6, 1], means: 'This is alive now' },
  /** Water, mist, clouds, lamps on the river. */
  drift: { ms: 24000, ease: [0.4, 0, 0.6, 1], means: 'Time is passing' },
  /** Passing through an opening: number to river, sheet to wall, paper to planets. */
  pass: { ms: 1150, ease: [0.65, 0, 0.2, 1], means: 'You went somewhere' },
  /** Tactile 2.5D corner curl and cylindrical paper peel under a pointer or finger. */
  peel: {
    ms: 540,
    ease: [0.22, 0.85, 0.28, 1],
    means: 'Paper lifts and reveals what lies beneath',
  },
  /** Damped horological scrubbing across daylight eighths, dasa years or sky degrees. */
  scrub: { ms: 220, ease: [0.2, 0, 0, 1], means: 'Time moves directly under your hand' },
  /** Shared-element expansion from a quiet answer into a working instrument. */
  unfold: { ms: 460, ease: [0.22, 1, 0.36, 1], means: 'An answer opens into how it works' },
  /** Inertial celestial glide for 3D planets, eclipse nodes and orbital cameras. */
  orbit: { ms: 900, ease: [0.32, 0.72, 0, 1], means: 'Bodies move along the sky' },
  /** Fine rice-flour grain scatter trailing the drawing hand of a kolam. */
  sprinkle: { ms: 680, ease: [0.16, 1, 0.3, 1], means: 'Flour settles onto damp stone' },
} as const satisfies Record<string, Verb>;

export type VerbName = keyof typeof VERBS;

export const cssEase = (name: VerbName) => `cubic-bezier(${VERBS[name].ease.join(', ')})`;

/** With reduced motion every verb becomes a short fade. */
export const REDUCED_MS = 160;
