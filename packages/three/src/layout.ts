import type { GrahaId } from '@naazhi/core';

export type SurfaceKind = 'rocky' | 'gas' | 'moon' | 'veiled' | 'shadow';

export interface GrahaLayout {
  /** Orbit radius around the Sun, in scene units. */
  readonly orbit: number;
  readonly size: number;
  /** Radians per second at timeScale 1. */
  readonly speed: number;
  /** Starting angle in radians. */
  readonly phase: number;
  /** Orbit tilt in radians. */
  readonly tilt: number;
  readonly kind: SurfaceKind;
  readonly ring?: boolean;
}

/**
 * The navagraha mandala, drawn for beauty rather than scale: the Sun at the centre, the
 * seven visible grahas on their own orbits, and Rahu and Kethu as two shadow points always
 * opposite each other on the outer path, just as the lunar nodes are.
 */
export const LAYOUT: Readonly<Record<Exclude<GrahaId, 'suriyan'>, GrahaLayout>> = {
  budhan: { orbit: 3.4, size: 0.26, speed: 0.36, phase: 0.6, tilt: 0.06, kind: 'rocky' },
  sukran: { orbit: 4.7, size: 0.4, speed: 0.26, phase: 2.4, tilt: -0.04, kind: 'veiled' },
  chandran: { orbit: 6.0, size: 0.34, speed: 0.21, phase: 4.1, tilt: 0.09, kind: 'moon' },
  sevvai: { orbit: 7.4, size: 0.32, speed: 0.17, phase: 1.2, tilt: -0.05, kind: 'rocky' },
  guru: { orbit: 9.6, size: 0.92, speed: 0.1, phase: 3.3, tilt: 0.03, kind: 'gas' },
  sani: { orbit: 12.0, size: 0.78, speed: 0.072, phase: 5.2, tilt: -0.07, kind: 'gas', ring: true },
  rahu: { orbit: 14.2, size: 0.46, speed: -0.04, phase: 0.9, tilt: 0.12, kind: 'shadow' },
  kethu: {
    orbit: 14.2,
    size: 0.46,
    speed: -0.04,
    phase: 0.9 + Math.PI,
    tilt: 0.12,
    kind: 'shadow',
  },
};

export const SUN_SIZE = 1.5;
export const ZODIAC_RADIUS = 17.5;

export interface GrahaPalette {
  readonly base: string;
  readonly glow: string;
}
