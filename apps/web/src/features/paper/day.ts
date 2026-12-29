import { dayLook, getNakshatra, getRasi, type DayLook } from '@naazhi/content';
import {
  addDays,
  computeDailyPanchangam,
  OBSERVATORY_CITIES,
  type DailyPanchangam,
  type DayWindow,
  type Localized,
  type ObservatoryCity,
} from '@naazhi/core';
import { paperFor, type Paper } from '@naazhi/design';

export type TimingId = 'nalla' | 'gowri' | 'abhijit' | 'rahu' | 'yama' | 'gulikai';

export interface Timing {
  readonly id: TimingId;
  readonly good: boolean;
  readonly windows: readonly { readonly start: Date; readonly end: Date }[];
}

/** Everything the sheet shows about one date in one city. */
export interface Day {
  readonly date: string;
  readonly city: ObservatoryCity;
  readonly number: number;
  readonly weekday: number;
  readonly paper: Paper;
  readonly look: DayLook;
  readonly reading: DailyPanchangam;
  readonly timings: readonly Timing[];
  /** The two answers on the first screen. */
  readonly good: Timing;
  readonly rahu: Timing;
  /** Windows that change the state of the sheet. */
  readonly windows: readonly DayWindow[];
  readonly star: Localized;
  readonly nextStar: Localized | null;
  readonly chandrashtamam: Localized;
}

const cache = new Map<string, Day>();

export const cityById = (id: string) =>
  OBSERVATORY_CITIES.find((c) => c.id === id) ?? OBSERVATORY_CITIES[0]!;

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00Z`).getUTCDay();
}

export function getDay(date: string, cityId: string): Day {
  const key = `${date}/${cityId}`;
  const known = cache.get(key);
  if (known) return known;

  const city = cityById(cityId);
  const reading = computeDailyPanchangam(date, city.coords, undefined, city.timeZone);
  const { kalams, household } = reading;
  // The household tables are printed in Indian time.
  const fromTable = (rows: readonly { startMin: number; endMin: number }[]) =>
    rows.map(({ startMin, endMin }) => {
      const midnight = Date.parse(`${date}T00:00+05:30`);
      return {
        start: new Date(midnight + startMin * 60_000),
        end: new Date(midnight + endMin * 60_000),
      };
    });
  const timings: Timing[] = [
    ...(household
      ? [
          { id: 'nalla' as const, good: true, windows: fromTable(household.nallaNeram) },
          { id: 'gowri' as const, good: true, windows: fromTable(household.gowriNallaNeram) },
        ]
      : []),
    { id: 'abhijit', good: true, windows: [reading.abhijitMuhurtham] },
    { id: 'rahu', good: false, windows: [kalams.rahuKalam] },
    { id: 'yama', good: false, windows: [kalams.yamagandam] },
    { id: 'gulikai', good: false, windows: [kalams.gulikai] },
  ];
  const find = (id: TimingId) => timings.find((t) => t.id === id);
  const good = find('nalla') ?? find('abhijit')!;
  const rahu = find('rahu')!;
  const look = dayLook({
    civilDate: date,
    weekday: kalams.weekday,
    tamilMonth: reading.tamilMonth.id,
    tamilDay: reading.tamilDay,
    observances: reading.observances.map((o) => o.id),
  });
  const day: Day = {
    date,
    city,
    number: Number(date.slice(8)),
    weekday: kalams.weekday,
    paper: look.paper ?? paperFor(kalams.weekday),
    look,
    reading,
    timings,
    good,
    rahu,
    windows: [
      ...rahu.windows.map((w) => ({
        id: 'rahu',
        tone: 'quiet' as const,
        start: w.start,
        end: w.end,
      })),
      ...timings
        .filter((t) => t.id === 'nalla' || t.id === 'gowri' || (!household && t.id === 'abhijit'))
        .flatMap((t) =>
          t.windows.map((w) => ({ id: t.id, tone: 'good' as const, start: w.start, end: w.end })),
        ),
    ],
    star: getNakshatra(reading.nakshatram.id).name,
    nextStar: reading.nakshatram.nextId ? getNakshatra(reading.nakshatram.nextId).name : null,
    chandrashtamam: getRasi(reading.chandrashtamaRasi).name,
  };
  if (cache.size > 80) cache.delete(cache.keys().next().value!);
  cache.set(key, day);
  return day;
}

/** The paper colour of a date without working out the whole day. */
export const quickPaper = (date: string) => cachedPaper(date) ?? paperFor(weekdayOf(date));

function cachedPaper(date: string): Paper | undefined {
  for (const [key, day] of cache) if (key.startsWith(date)) return day.paper;
  return undefined;
}

/** Special days win the title; after them come the fasts and moons of the calendar. */
export function dayNames(day: Day): readonly Localized[] {
  const taken = new Set(day.look.days.flatMap((d) => d.match.observance ?? []));
  return [
    ...day.look.titles,
    ...day.reading.observances.filter((o) => !taken.has(o.id)).map((o) => o.name),
  ];
}

export const shiftDay = (date: string, by: number) => addDays(date, by);
