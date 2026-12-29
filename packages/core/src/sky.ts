import {
  Body,
  NextMoonQuarter,
  Observer,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
  SearchMoonQuarter,
  SearchRiseSet,
} from 'astronomy-engine';
import { computeDailyGrahaPositions } from './ephemeris';
import type { GeoCoords } from './naazhigai';
import type { RasiId } from './ids';

const DAY_MS = 86_400_000;
const QUARTERS = ['new-moon', 'first-quarter', 'full-moon', 'last-quarter'] as const;

/** Astronomical phases in [start, end), independent of local observance selection. */
export function lunarPhases(start: Date, end: Date) {
  if (!(end > start) || +end - +start > 366 * DAY_MS) {
    throw new RangeError('Expected a positive interval of at most 366 days');
  }
  const phases: { phase: (typeof QUARTERS)[number]; instant: Date }[] = [];
  // Search slightly before the start so a phase at the start is included.
  for (
    let next = SearchMoonQuarter(new Date(+start - 1));
    next.time.date < end;
    next = NextMoonQuarter(next)
  ) {
    if (next.time.date >= start)
      phases.push({ phase: QUARTERS[next.quarter]!, instant: next.time.date });
  }
  return phases;
}

/** Sea-level lunar horizon crossings in [start, end), in order. */
export function moonHorizonEvents(start: Date, end: Date, place: GeoCoords) {
  if (!(end > start) || +end - +start > 2 * DAY_MS) {
    throw new RangeError('Expected a positive interval of at most 48 hours');
  }
  if (!(Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180)) {
    throw new RangeError('Invalid coordinates');
  }
  const observer = new Observer(place.lat, place.lon, 0);
  const events: { kind: 'moonrise' | 'moonset'; instant: Date }[] = [];
  for (const direction of [1, -1] as const) {
    let cursor = start;
    while (cursor < end) {
      const event = SearchRiseSet(
        Body.Moon,
        observer,
        direction,
        cursor,
        (+end - +cursor) / DAY_MS,
      );
      if (!event || event.date >= end) break;
      events.push({ kind: direction === 1 ? 'moonrise' : 'moonset', instant: event.date });
      // Consecutive crossings in the same direction are separated by hours.
      cursor = new Date(+event.date + 1000);
    }
  }
  return events.sort((a, b) => +a.instant - +b.instant);
}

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
