// cspell:words pada
// cspell:words Vimshottari vimshottari bhukti navamsa
import { computeDailyGrahaPositions, siderealAscendantLongitude } from './ephemeris';
import { NAKSHATRA_IDS, RASI_IDS, type GrahaId } from './ids';
import type { GeoCoords } from './naazhigai';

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
    pada: 1 + (quarter % 4),
    navamsa: RASI_IDS[quarter % 12]!,
  };
}

const cycle = [
  ['kethu', 7],
  ['sukran', 20],
  ['suriyan', 6],
  ['chandran', 10],
  ['sevvai', 7],
  ['rahu', 18],
  ['guru', 16],
  ['sani', 19],
  ['budhan', 17],
] as const satisfies readonly (readonly [GrahaId, number])[];

/** Relative years from birth. No implicit choice of civil or traditional year length. */
export function vimshottari(moon: number) {
  const index = NAKSHATRA_IDS.indexOf(division(moon).star);
  const travelled = ((moon - (index * 40) / 3) * 3) / 40;
  let cursor = -travelled * cycle[index % 9]![1];
  return cycle.map((_, i) => {
    const [lord, years] = cycle[(index + i) % 9]!;
    const start = cursor;
    const end = start + years;
    cursor = end;
    let sub = start;
    const bhukti = cycle.map((_, j) => {
      const [ruler, weight] = cycle[(index + i + j) % 9]!;
      const from = sub;
      sub = j === 8 ? end : sub + (years * weight) / 120;
      return { lord: ruler, start: from, end: sub };
    });
    return { lord, start, end, bhukti };
  });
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
