import {
  ceremonyCandidates,
  computeDailyPanchangam,
  division,
  siderealMoonLongitude,
  siderealSunLongitude,
  type InstantWindow,
  type NakshatraId,
} from '@naazhi/core';
import { cityById } from '@/features/paper/day';

export const CEREMONIES = ['wedding', 'classical-house-opening', 'new-house-entry'] as const;
export type Ceremony = (typeof CEREMONIES)[number];

/** Tamil months in which many families don't hold a ceremony. Shown, and said, never hidden. */
export const AVOIDED: Readonly<Record<Ceremony, readonly string[]>> = {
  wedding: ['aadi', 'margazhi'],
  'classical-house-opening': ['aadi', 'margazhi'],
  'new-house-entry': ['aadi', 'margazhi'],
};
const SHORTEST = 30 * 60_000;

export interface CeremonyDay {
  readonly date: string;
  readonly windows: readonly InstantWindow[];
  readonly star: NakshatraId;
  readonly thithi: number;
  readonly tamilMonth: { readonly id: string; readonly name: { en: string; ta: string } };
  readonly tamilDay: number;
}

/** The moments of a day that suit a ceremony, without its Rahu Kalam, its Yamagandam or its night. */
export function lookForCeremony(
  ceremony: Ceremony,
  date: string,
  cityId: string,
  night: boolean,
): CeremonyDay | null {
  const { coords, timeZone } = cityById(cityId);
  const place = { coords, timeZone };
  if (ceremonyCandidates(ceremony, date, place).windows.length === 0) return null;
  const day = computeDailyPanchangam(date, coords, undefined, timeZone);
  const windows = ceremonyCandidates(ceremony, date, place, [
    day.kalams.rahuKalam,
    day.kalams.yamagandam,
  ])
    .windows.map((w) => ({
      start: w.start,
      end: night || w.end < day.kalams.sunset ? w.end : day.kalams.sunset,
    }))
    .filter((w) => +w.end - +w.start >= SHORTEST);
  if (windows.length === 0) return null;
  const at = windows[0]!.start;
  const moon = siderealMoonLongitude(at);
  return {
    date,
    windows,
    star: division(moon).star,
    thithi: Math.floor(((((moon - siderealSunLongitude(at)) % 360) + 360) % 360) / 12),
    tamilMonth: day.tamilMonth,
    tamilDay: day.tamilDay,
  };
}
