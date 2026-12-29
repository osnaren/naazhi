import { computeDailyPanchangam, SolarEventsUnavailableError } from './ephemeris';
import { addDays, localDay, type GeoCoords } from './naazhigai';
import { DAYLIGHT_RULE } from './panchangam';
import { computeVakyaDate, VAKYA_SOLAR } from './vakya';

export interface CalendarPlace {
  readonly coords: GeoCoords;
  readonly timeZone: string;
}

interface RangeDates {
  /** Inclusive Gregorian civil dates. */
  readonly start: string;
  readonly end: string;
}

export type CalendarRangeQuery = RangeDates &
  (
    | { readonly method: 'thirukanitham'; readonly place: CalendarPlace }
    | { readonly method: 'vakya'; readonly city: string }
  );

const MAX_DAYS = 366;
const DAY_MS = 86_400_000;

function datesInRange({ start, end }: RangeDates) {
  const first = Date.parse(addDays(start, 0));
  const last = Date.parse(addDays(end, 0));
  const count = (last - first) / DAY_MS + 1;
  if (!(count > 0 && count <= MAX_DAYS)) throw new RangeError('Expected 1 to 366 civil days');
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}

function drikDay(date: string, place: CalendarPlace) {
  try {
    const daily = computeDailyPanchangam(date, place.coords, undefined, place.timeZone);
    return {
      kind: 'day' as const,
      date,
      tamilMonth: daily.tamilMonth,
      tamilYear: daily.tamilYear,
      tamilDay: daily.tamilDay,
      sunrise: daily.kalams.sunrise.toISOString(),
      sunset: daily.kalams.sunset.toISOString(),
      observances: daily.observances.map(
        ({ id, name, kind, rule, reason, anchor, moonrise, overlap }) => ({
          id,
          name,
          kind,
          rule,
          reason,
          anchor,
          moonrise: moonrise?.toISOString(),
          overlap: overlap
            ? { start: overlap.start.toISOString(), end: overlap.end.toISOString() }
            : overlap,
        }),
      ),
    };
  } catch (error) {
    if (!(error instanceof SolarEventsUnavailableError)) throw error;
    return {
      kind: 'unavailable' as const,
      date,
      reason: 'solar-events' as const,
      requiredSolarDate: error.civilDate,
    };
  }
}

function vakyaDay(date: string, city: string) {
  if (city !== VAKYA_SOLAR.city) {
    return { kind: 'unavailable' as const, date, reason: 'edition-location' as const };
  }
  const solarDate = computeVakyaDate(date);
  if (!solarDate) return { kind: 'unavailable' as const, date, reason: 'edition-date' as const };
  return { kind: 'solar-date' as const, date, ...solarDate };
}

/** Inclusive, bounded range for month, year, observance lists and offline caches. */
export function calendarRange(query: CalendarRangeQuery) {
  const dates = datesInRange(query);
  if (query.method === 'vakya') {
    return {
      method: query.method,
      revision: VAKYA_SOLAR.revision,
      city: query.city,
      days: dates.map((d) => vakyaDay(d, query.city)),
    };
  }
  if (query.method !== 'thirukanitham') throw new RangeError('Unknown calendar method');
  const { coords, timeZone } = query.place;
  if (!(Math.abs(coords.lat) <= 90 && Math.abs(coords.lon) <= 180)) {
    throw new RangeError('Invalid coordinates');
  }
  localDay(new Date(0), timeZone);
  return {
    method: query.method,
    revision: DAYLIGHT_RULE.revision,
    place: query.place,
    days: dates.map((d) => drikDay(d, query.place)),
  };
}
