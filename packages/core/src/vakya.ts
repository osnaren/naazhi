import { addDays } from './naazhigai';
import { meshaIngress } from './vakya-arithmetic';
import { TAMIL_MONTHS } from './panchangam';
import { TAMIL_60_YEARS } from './ephemeris';

// See docs/research/native-vakya.md. The month table uses whole vinadis
// from the almanac sunrise, never Unix time or modern solar longitude.
const DAY = 3600;
const lengths = [
  [30, 55, 32],
  [31, 9, 12],
  [31, 51, 38],
  [31, 28, 12],
  [31, 2, 10],
  [30, 27, 22],
  [29, 54, 7],
  [29, 30, 24],
  [29, 20, 53],
  [29, 27, 16],
  [29, 48, 24],
  [30, 20, 21],
] as const;
const durations = lengths.map(([days, ghatis, vinadis]) => days * DAY + ghatis * 60 + vinadis);
// Printed daylight lengths for crossings near sunset, in vinadis.
const daylight: Readonly<Record<string, number>> = {
  '2024-05-14': 31 * 60 + 17,
  '2024-07-16': 31 * 60 + 30,
  '2024-10-17': 29 * 60 + 26,
  '2025-03-14': 29 * 60 + 48,
  '2026-01-14': 28 * 60 + 29,
  '2026-08-17': 30 * 60 + 57,
};

export const VAKYA_SOLAR = {
  id: 'vakya',
  revision: 'sringeri-solar-1',
  city: 'chennai',
  first: '2024-04-14',
  until: '2027-04-14',
} as const;

function monthStarts(year: number) {
  const mesha = meshaIngress(year);
  let cursor = mesha.ticks / 4;
  return durations.map((duration, monthIndex) => {
    const offset = Math.floor(cursor / DAY);
    const ingressDay = addDays(mesha.day, offset);
    const elapsed = cursor - offset * DAY;
    cursor += duration;
    // The 28–32 ghati band encloses daylight in these editions.
    // Outside it the exact sunset cannot affect the assigned day.
    const sunset = daylight[ingressDay];
    if (sunset === undefined && elapsed >= 28 * 60 && elapsed <= 32 * 60)
      throw new RangeError('Unreviewed Vakya sunset');
    const after = elapsed > (sunset ?? 32 * 60);
    return {
      startYear: year,
      monthIndex,
      firstDay: addDays(ingressDay, after ? 1 : 0),
    };
  });
}

const starts = [2024, 2025, 2026].flatMap(monthStarts).reverse();

export function computeVakyaDate(day: string) {
  addDays(day, 0);
  if (day < VAKYA_SOLAR.first || day >= VAKYA_SOLAR.until) return null;
  const start = starts.find((s) => s.firstDay <= day)!;
  return {
    ...start,
    tamilMonth: TAMIL_MONTHS[start.monthIndex]!,
    tamilYear: TAMIL_60_YEARS[(start.startYear - 1987) % 60]!,
    tamilDay: 1 + (Date.parse(day + 'T00:00Z') - Date.parse(start.firstDay + 'T00:00Z')) / 86400000,
  };
}
