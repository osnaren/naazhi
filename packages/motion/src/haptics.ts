import { HAPTIC_PATTERNS, type HapticPattern } from '@naazhi/design';

/**
 * Haptics through the Vibration API. It works in Android browsers; iPhone Safari has no
 * vibration API, so calls there are silent no-ops. Patterns stay short and soft.
 */
export { HAPTIC_PATTERNS, type HapticPattern };

let enabled = true;

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export function supportsHaptics(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function haptic(pattern: HapticPattern): void {
  if (!enabled || !supportsHaptics()) return;
  // A page may not buzz before the person has touched it.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    navigator.vibrate([...HAPTIC_PATTERNS[pattern]]);
  } catch {
    // Some browsers throw when called without a user gesture; haptics are optional.
  }
}
