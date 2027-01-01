import {
  addDays,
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

/** Tamil months in which many families don't hold a ceremony. A day in one always says so. */
export const AVOIDED: Readonly<Record<Ceremony, readonly string[]>> = {
  wedding: ['aadi', 'purattasi', 'margazhi'],
  'classical-house-opening': ['aadi', 'margazhi'],
  'new-house-entry': ['aadi', 'margazhi'],
};
/** Ceremonies whose avoided months stay out until asked for. It is a custom, so they can be asked for. */
export const LEAVES_OUT: readonly Ceremony[] = ['wedding'];
const SHORTEST = 30 * 60_000;

export interface CeremonyDay {
  readonly date: string;
  readonly windows: readonly InstantWindow[];
  readonly star: NakshatraId;
  readonly thithi: number;
  readonly tamilMonth: { readonly id: string; readonly name: { en: string; ta: string } };
  readonly tamilDay: number;
}

const isLeftOut = (ceremony: Ceremony, month: string) =>
  LEAVES_OUT.includes(ceremony) && AVOIDED[ceremony].includes(month);

/** The left-out month that a search starts inside, and its last day, so a gap is never a mystery. */
export function leftOutAt(ceremony: Ceremony, date: string, cityId: string) {
  const { coords, timeZone } = cityById(cityId);
  const monthOf = (on: string) => computeDailyPanchangam(on, coords, undefined, timeZone);
  const { tamilMonth, tamilDay } = monthOf(date);
  if (!isLeftOut(ceremony, tamilMonth.id)) return null;
  // No Tamil month is shorter than 29 days.
  let until = addDays(date, Math.max(0, 29 - tamilDay));
  for (;;) {
    const next = addDays(until, 1);
    if (monthOf(next).tamilMonth.id !== tamilMonth.id) return { name: tamilMonth.name, until };
    until = next;
  }
}

/** The moments of a day that suit a ceremony, without its Rahu Kalam, its Yamagandam or its night. */
export function lookForCeremony(
  ceremony: Ceremony,
  date: string,
  cityId: string,
  night: boolean,
  everyMonth: boolean,
): CeremonyDay | null {
  const { coords, timeZone } = cityById(cityId);
  const place = { coords, timeZone };
  if (ceremonyCandidates(ceremony, date, place).windows.length === 0) return null;
  const day = computeDailyPanchangam(date, coords, undefined, timeZone);
  if (!everyMonth && isLeftOut(ceremony, day.tamilMonth.id)) return null;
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
