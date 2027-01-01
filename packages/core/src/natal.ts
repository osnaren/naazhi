// cspell:words pada
// cspell:words Vimshottari vimshottari bhukti navamsa
import { computeDailyGrahaPositions, siderealAscendantLongitude } from './ephemeris';
import { NAKSHATRA_IDS, PADAS, RASI_IDS, siderealQuarterIndex, type GrahaId } from './ids';
import type { GeoCoords } from './naazhigai';
import { resolveLocalTime } from './civil-time';
import { VIMSHOTTARI_DASA } from './panchangam';

export function division(longitude: number) {
  const quarter = siderealQuarterIndex(longitude);
  return {
    longitude,
    rasi: RASI_IDS[Math.floor(quarter / 9)]!,
    star: NAKSHATRA_IDS[Math.floor(quarter / 4)]!,
    pada: PADAS[quarter % 4]!,
    navamsa: RASI_IDS[quarter % 12]!,
  };
}

const cycle = VIMSHOTTARI_DASA;

/** Build the 9 Mahadasas, 81 Bhuktis, and 729 Antharams from a starting cycle index & cursor (in relative years). */
function buildVimshottari(startIndex: number, initialCursor: number) {
  let cursor = initialCursor;
  return cycle.map((_, i) => {
    const { graha: lord, years } = cycle[(startIndex + i) % 9]!;
    const start = cursor;
    const end = start + years;
    cursor = end;
    let sub = start;
    const bhukti = cycle.map((_, j) => {
      const { graha: ruler, years: weight } = cycle[(startIndex + i + j) % 9]!;
      const from = sub;
      const bSpan = (years * weight) / 120;
      sub = j === 8 ? end : sub + bSpan;
      let ant = from;
      const antharam = cycle.map((_, k) => {
        const { graha: subRuler, years: subWeight } = cycle[(startIndex + i + j + k) % 9]!;
        const aFrom = ant;
        ant = k === 8 ? sub : ant + (bSpan * subWeight) / 120;
        return { lord: subRuler, start: aFrom, end: ant };
      });
      return { lord: ruler, start: from, end: sub, antharam };
    });
    return { lord, start, end, bhukti };
  });
}

/** Relative years from birth (Mahadasa → Bhukti → Antharam). */
export function vimshottari(moon: number) {
  const index = NAKSHATRA_IDS.indexOf(division(moon).star);
  const travelled = ((moon - (index * 40) / 3) * 3) / 40;
  return buildVimshottari(index % 9, -travelled * cycle[index % 9]!.years);
}

/** Exact Dasa Balance at birth (தசா இருப்பு) in years, months (1/12 yr) and days (1/30 mo). */
export function dasaBalanceAtBirth(moon: number) {
  const star = division(moon).star;
  const index = NAKSHATRA_IDS.indexOf(star);
  const travelled = ((moon - (index * 40) / 3) * 3) / 40;
  const entry = cycle[index % 9]!;
  const remainingYears = Math.max(0, (1 - travelled) * entry.years);
  const totalDays = Math.round(remainingYears * 360);
  const years = Math.floor(totalDays / 360);
  const months = Math.floor((totalDays % 360) / 30);
  const days = totalDays % 30;
  return {
    star,
    lord: entry.graha,
    totalYears: entry.years,
    remainingYears,
    travelledFraction: travelled,
    years,
    months,
    days,
  };
}

export interface FixedDasaYear {
  readonly id: string;
  readonly days: number;
}

function datePeriods(birth: Date, raw: ReturnType<typeof buildVimshottari>, year: FixedDasaYear) {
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
    periods: raw.map(({ lord, start, end, bhukti }) => ({
      lord,
      start: asInstant(start),
      end: asInstant(end),
      bhukti: bhukti.map((part) => ({
        lord: part.lord,
        start: asInstant(part.start),
        end: asInstant(part.end),
        antharam: part.antharam.map((sub) => ({
          lord: sub.lord,
          start: asInstant(sub.start),
          end: asInstant(sub.end),
        })),
      })),
    })),
  };
}

/** Date the periods using a caller-selected fixed-length year convention. */
export function datedVimshottari(birth: Date, moon: number, year: FixedDasaYear) {
  return datePeriods(birth, vimshottari(moon), year);
}

/**
 * Direct Dasa Balance calculator for practicing astrologers working from a written jathagam
 * ("Starting Dasa Lord + remaining balance in years").
 */
export function datedVimshottariFromBalance(
  birth: Date,
  lord: GrahaId,
  remainingYears: number,
  year: FixedDasaYear,
) {
  const idx = cycle.findIndex((c) => c.graha === lord);
  if (idx < 0) throw new RangeError('Unknown Mahadasa lord');
  const full = cycle[idx]!.years;
  if (!Number.isFinite(remainingYears) || remainingYears < 0 || remainingYears > full) {
    throw new RangeError(`Remaining balance must be between 0 and ${full} years`);
  }
  const startCursor = remainingYears - full;
  return datePeriods(birth, buildVimshottari(idx, startCursor), year);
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
