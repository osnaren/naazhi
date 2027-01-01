/** Touch, as on and off times in milliseconds. Short and soft; a phone app maps them to its own. */
export const HAPTIC_PATTERNS = {
  tap: [8],
  tick: [4],
  toggle: [10, 30, 10],
  success: [12, 60, 18, 60, 30],
  reveal: [6, 40, 6, 40, 6, 40, 24],
  error: [30, 50, 30],
  /** One fibre giving way; repeated while a sheet tears. */
  tear: [3, 9, 5],
  /** The sheet coming free. */
  free: [22, 30, 10],
  /** Rahu Kalam begins: two slow, soft presses. */
  hush: [40, 160, 40],
} as const satisfies Record<string, readonly number[]>;

export type HapticPattern = keyof typeof HAPTIC_PATTERNS;
