'use client';

import { getAudioEngine, type SoundCue } from '@naazhi/audio';
import { haptic, type HapticPattern } from '@naazhi/motion';
import { useMemo } from 'react';

// A bell belongs to worship, so no control rings one. Good news is a high string, quiet a low one.
type Pair = readonly [cue: SoundCue, pattern: HapticPattern | null, pitch?: number];
const PAIRS = {
  tap: ['tap', 'tap'],
  hover: ['hover', null],
  toggle: ['toggle', 'toggle'],
  tick: ['tick', 'tick'],
  reveal: ['reveal', 'reveal'],
  success: ['veenaPluck', 'success', 12],
  whoosh: ['whoosh', null],
  error: ['error', 'error'],
  waterDrop: ['waterDrop', 'tick'],
  kolamDraw: ['kolamDraw', null],
  flameCatch: ['flameCatch', 'reveal'],
  veenaPluck: ['veenaPluck', 'tap'],
  paperTear: ['paperTear', 'tear'],
  paperFall: ['paperFall', 'free'],
  hush: ['veenaPluck', 'hush', -12],
} as const satisfies Record<string, Pair>;

export type Feedback = keyof typeof PAIRS;

/**
 * One call gives sound and touch together, so every interaction feels the same everywhere.
 * Both channels respect the user's settings (sound off by default, haptics only on Android).
 */
export function useFeedback() {
  return useMemo(
    () => ({
      play(kind: Feedback, opts?: { pitch?: number }) {
        const [cue, pattern, pitch] = PAIRS[kind] as Pair;
        getAudioEngine().play(cue, pitch === undefined ? opts : { pitch, ...opts });
        if (pattern) haptic(pattern);
      },
    }),
    [],
  );
}
