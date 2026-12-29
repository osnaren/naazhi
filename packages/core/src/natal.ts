// cspell:words pada
// cspell:words Vimshottari vimshottari bhukti navamsa
import { computeDailyGrahaPositions, siderealAscendantLongitude } from './ephemeris';
import { NAKSHATRA_IDS, PADAS, RASI_IDS } from './ids';
import type { GeoCoords } from './naazhigai';
import { resolveLocalTime } from './civil-time';
import { VIMSHOTTARI_DASA } from './panchangam';

export function division(longitude: number) {
  if (!Number.isFinite(longitude) || longitude < 0 || longitude >= 360)
    throw new RangeError('Expected a sidereal longitude in [0,360)');
  // Compare against the exact boundary expression to avoid rounding a cusp down.
  let quarter = Math.min(107, Math.floor((longitude * 3) / 10));
  if (longitude < (quarter * 10) / 3) quarter--;
  else if (longitude >= ((quarter + 1) * 10) / 3) quarter++;
  return {
    longitude,
    rasi: RASI_IDS[Math.floor(quarter / 9)]!,
    star: NAKSHATRA_IDS[Math.floor(quarter / 4)]!,
    pada: PADAS[quarter % 4]!,
    navamsa: RASI_IDS[quarter % 12]!,
  };
}

const cycle = VIMSHOTTARI_DASA;

/** Relative years from birth. No implicit choice of civil or traditional year length. */
export function vimshottari(moon: number) {
  const index = NAKSHATRA_IDS.indexOf(division(moon).star);
  const travelled = ((moon - (index * 40) / 3) * 3) / 40;
  let cursor = -travelled * cycle[index % 9]!.years;
  return cycle.map((_, i) => {
    const { graha: lord, years } = cycle[(index + i) % 9]!;
    const start = cursor;
    const end = start + years;
    cursor = end;
    let sub = start;
    const bhukti = cycle.map((_, j) => {
      const { graha: ruler, years: weight } = cycle[(index + i + j) % 9]!;
      const from = sub;
      sub = j === 8 ? end : sub + (years * weight) / 120;
      return { lord: ruler, start: from, end: sub };
    });
    return { lord, start, end, bhukti };
  });
}

export interface FixedDasaYear {
  readonly id: string;
  readonly days: number;
}

/** Date the periods using a caller-selected fixed-length year convention. */
export function datedVimshottari(birth: Date, moon: number, year: FixedDasaYear) {
  const yearMs = year.days * 86_400_000;
  if (!Number.isFinite(+birth) || !Number.isFinite(yearMs) || yearMs <= 0 || !year.id.trim()) {
    throw new RangeError('Invalid birth instant or dasa year convention');
  }
  const asInstant = (relativeYears: number) => {
    const date = new Date(+birth + Math.round(relativeYears * yearMs));
    if (!Number.isFinite(+date))
      throw new RangeError('Dasa instant falls outside the supported date range');
    return date;
  };
  return {
    year: { ...year },
    periods: vimshottari(moon).map(({ lord, start, end, bhukti }) => ({
      lord,
      start: asInstant(start),
      end: asInstant(end),
      bhukti: bhukti.map((part) => ({
        lord: part.lord,
        start: asInstant(part.start),
        end: asInstant(part.end),
      })),
    })),
  };
}

export function natalChart(instant: Date, coords: GeoCoords) {
  if (!Number.isFinite(+instant) || !(Math.abs(coords.lat) < 90 && Math.abs(coords.lon) <= 180))
    throw new RangeError('Invalid birth instant or coordinates');
  const planets = computeDailyGrahaPositions(instant).map(({ graha, longitude }) => ({
    graha,
    ...division(longitude),
  }));
  return {
    ascendant: division(siderealAscendantLongitude(instant, coords)),
    planets,
    periods: vimshottari(planets.find((p) => p.graha === 'chandran')!.longitude),
  };
}

export interface LocalBirth {
  readonly day: string;
  readonly time: string;
  readonly timeZone: string;
  readonly coords: GeoCoords;
}

/** The caller can ask the user which offset applied when the recorded hour occurred twice. */
export function natalChartAtLocalTime(birth: LocalBirth, fold?: 'earlier' | 'later') {
  const resolution = resolveLocalTime(birth.day, birth.time, birth.timeZone);
  if (resolution.kind === 'nonexistent' || (resolution.kind === 'ambiguous' && !fold)) {
    return resolution;
  }
  const instant = (fold === 'later' ? resolution.instants.at(-1) : resolution.instants[0])!;
  return { kind: 'chart' as const, instant, chart: natalChart(instant, birth.coords) };
}
