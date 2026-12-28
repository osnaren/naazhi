import { Observer, SearchLocalSolarEclipse, SearchLunarEclipse } from 'astronomy-engine';
import { computeDailyGrahaPositions } from './ephemeris';
import type { GeoCoords } from './naazhigai';
import type { RasiId } from './ids';

export function nextEclipses(start: Date, place: GeoCoords) {
  if (!Number.isFinite(+start) || !(Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180))
    throw new RangeError('Invalid eclipse query');
  const solar = SearchLocalSolarEclipse(start, new Observer(place.lat, place.lon, 0));
  const lunar = SearchLunarEclipse(start);
  return {
    localSolar: {
      kind: solar.kind,
      peak: solar.peak.time.date,
      altitude: solar.peak.altitude,
      begin: solar.partial_begin.time.date,
      end: solar.partial_end.time.date,
    },
    globalLunar: { kind: lunar.kind, peak: lunar.peak.date },
  };
}

/** Sample every six hours. A grazing return wholly inside a step can be missed. */
export function signChanges(graha: 'guru' | 'sani', start: Date, end: Date) {
  if (!(end > start) || +end - +start > 366 * 86400000)
    throw new RangeError('Expected a positive interval of at most 366 days');
  const sign = (ms: number) =>
    computeDailyGrahaPositions(new Date(ms)).find((p) => p.graha === graha)!.rasi;
  const events: { from: RasiId; to: RasiId; instant: Date }[] = [];
  let lo = +start;
  let from = sign(lo);
  while (lo < +end) {
    const until = Math.min(+end, lo + 21600000);
    const to = sign(until);
    if (to !== from) {
      let hi = until;
      while (hi - lo > 1000) {
        const mid = Math.floor((hi + lo) / 2);
        if (sign(mid) === from) lo = mid;
        else hi = mid;
      }
      events.push({ from, to, instant: new Date(hi) });
    }
    lo = until;
    from = to;
  }
  return events;
}
