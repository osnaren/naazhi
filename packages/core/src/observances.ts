import { Body, Observer, SearchRiseSet } from 'astronomy-engine';
import type { GeoCoords } from './naazhigai';
import type { SpecialObservance } from './ephemeris';
// cspell:words Pradosham Trayodashi
/** Local interval rules. All boundaries are instants, including across clock changes. */
export interface ObservationWindow {
  readonly start: Date;
  readonly end: Date;
}

export const PRADOSHAM_RULE = {
  id: 'pradosham-evening-1',
  source: 'https://www.drikpanchang.com/vrats/pradoshdates.html',
} as const;

/** A short window (at most one tithi transition), with an exclusive end. */
export function intersectTithi(
  window: ObservationWindow,
  matches: (ms: number) => boolean,
): ObservationWindow | null {
  let left = +window.start,
    right = +window.end;
  if (!(right > left)) return null;
  const first = matches(left);
  if (first === matches(right)) return first ? window : null;
  while (right - left > 1) {
    const mid = Math.floor((left + right) / 2);
    if (matches(mid) === first) left = mid;
    else right = mid;
  }
  if (!first && right === +window.end) return null;
  const boundary = new Date(right);
  return first ? { start: window.start, end: boundary } : { start: boundary, end: window.end };
}

type Evening = (offset: -1 | 0 | 1) => ObservationWindow | null;

export function pradoshamEvening(night: Evening, tithiAt: (ms: number) => number) {
  function windowFor(offset: -1 | 0 | 1) {
    const span = night(offset);
    if (!span || !(span.end > span.start)) return undefined;
    const end = new Date(+span.start + (+span.end - +span.start) / 5);
    return { start: span.start, end };
  }
  const today = windowFor(0);
  if (!today) return undefined;
  const overlap = (w: ObservationWindow) => intersectTithi(w, (ms) => tithiAt(ms) % 15 === 12);
  const current = overlap(today);
  if (!current) {
    // Trayodashi can begin after yesterday's window and finish before sunset.
    const index = tithiAt(+today.start);
    if (index % 15 !== 13) return null;
    const prior = windowFor(-1);
    if (!prior) return undefined;
    return tithiAt(+prior.end - 1) === index - 2
      ? { reason: 'between-evenings' as const, overlap: null }
      : null;
  }
  const before = windowFor(-1),
    after = windowFor(1);
  // A missing adjacent night cannot be treated as zero overlap.
  if (!before || !after) return undefined;
  const previous = overlap(before),
    next = overlap(after);
  const length = (w: ObservationWindow | null) => (w ? +w.end - +w.start : 0);
  return length(current) >= length(previous) && length(current) > length(next)
    ? { reason: 'evening-overlap' as const, overlap: current }
    : null;
}

/**
 * Traditional Tamil Kari Naal days (monthIndex 0=Chithirai..11=Panguni → Tamil day numbers).
 * Kept as cultural calendar reference across Tamil Panchangams.
 */
const KARI_NAAL_BY_MONTH: readonly (readonly number[])[] = [
  [6, 15], // Chithirai
  [7, 16, 17], // Vaikasi
  [1, 6], // Aani
  [2, 10, 20], // Aadi
  [2, 9, 28], // Aavani
  [16, 29], // Purattasi
  [6, 20], // Aippasi
  [1, 10, 17], // Karthigai
  [6, 9, 11], // Margazhi
  [1, 2, 3, 11, 17], // Thai
  [15, 16, 17], // Maasi
  [6, 15, 19], // Panguni
];

/**
 * Whether a full or new moon thithi (0-based index of 30) belongs to this day.
 *
 * It is the first day that has the thithi at sunrise. A short thithi can begin after one sunrise
 * and end before the next, and then it belongs to the day it ran through, so no month loses one.
 */
export function isMoonDay(
  target: number,
  yesterday: number | null,
  today: number,
  tomorrow: number,
): boolean {
  if (today === target) return yesterday !== target;
  const before = (target + 29) % 30;
  return today === before && tomorrow !== before && tomorrow !== target;
}

export function detectSpecialObservances(
  evening: ReturnType<typeof pradoshamEvening>,
  monthly: readonly SpecialObservance[],
  thithiAtSunrise: {
    readonly yesterday: () => number | null;
    readonly today: number;
    readonly tomorrow: number;
  },
  starIndex: number,
  tamilMonthIndex: number,
  tamilDay: number,
): readonly SpecialObservance[] {
  const list: SpecialObservance[] = [];
  const { today, tomorrow } = thithiAtSunrise;
  const onMoonDay = (target: number) =>
    isMoonDay(target, today === target ? thithiAtSunrise.yesterday() : null, today, tomorrow);
  if (onMoonDay(14)) {
    list.push({
      id: 'pournami',
      name: { en: 'Pournami (Full Moon)', ta: 'பௌர்ணமி' },
      kind: 'vratham',
    });
  }
  if (onMoonDay(29)) {
    list.push({
      id: 'amavasai',
      name: { en: 'Amavasai (New Moon)', ta: 'அமாவாசை' },
      kind: 'vratham',
    });
  }
  list.push(...monthly);
  if (evening) {
    list.push({
      id: 'pradosham',
      name: { en: 'Pradosham', ta: 'பிரதோஷம்' },
      kind: 'vratham',
      rule: PRADOSHAM_RULE.id,
      ...evening,
    });
  }
  if (starIndex === 2) {
    list.push({
      id: 'krithigai',
      name: { en: 'Krithigai Star', ta: 'கிருத்திகை நட்சத்திரம்' },
      kind: 'vratham',
    });
  }
  if (KARI_NAAL_BY_MONTH[tamilMonthIndex]?.includes(tamilDay)) {
    list.push({ id: 'kari-naal', name: { en: 'Kari Naal', ta: 'கரிநாள்' }, kind: 'caution' });
  }
  return list;
}

// cspell:words Vinayaka Skanda Dvadashi
type Daylight = { sunrise: Date; sunset: Date };
export function monthlyFasts(
  today: Daylight,
  tomorrow: Daylight,
  previous: () => Daylight | null,
  after: () => Daylight | null,
  coords: GeoCoords,
  at: (ms: number) => number,
): SpecialObservance[] {
  const dawn = at(+today.sunrise);
  if (![2, 3, 4, 5, 9, 10, 11, 17, 18, 24, 25, 26].includes(dawn)) return [];
  const prior = previous();
  if (!prior) return [];
  const result: SpecialObservance[] = [];
  if (dawn === 17 || dawn === 18) {
    const observer = new Observer(coords.lat, coords.lon, 0);
    function moon(day: Daylight, end: Date) {
      const rise = SearchRiseSet(
        Body.Moon,
        observer,
        1,
        day.sunrise,
        (+end - +day.sunrise) / 86400000,
      )?.date;
      return rise && rise < end ? rise : undefined;
    }
    const rise = moon(today, tomorrow.sunrise);
    const earlier = moon(prior, today.sunrise);
    if (rise && earlier) {
      const before = at(+earlier),
        now = at(+rise);
      if ((now === 18 && before !== 18) || (before === 17 && now === 19)) {
        result.push({
          id: 'sankatahara-chaturthi',
          kind: 'vratham',
          anchor: 'moonrise',
          moonrise: rise,
          name: { en: 'Sankatahara Chaturthi', ta: 'சங்கடஹர சதுர்த்தி' },
        });
      }
    }
  }
  if (dawn === 2 || dawn === 3) {
    const midday = (d: Daylight) => {
      const fifth = (+d.sunset - +d.sunrise) / 5;
      return intersectTithi(
        { start: new Date(+d.sunrise + 2 * fifth), end: new Date(+d.sunrise + 3 * fifth) },
        (ms) => at(ms) === 3,
      );
    };
    const overlap = midday(today);
    // Empirical preference for greater midday coverage. Keep the earlier day on ties.
    const length = (w: ObservationWindow | null) => (w ? +w.end - +w.start : 0);
    const between =
      !overlap && at(+today.sunset) === 3 && at(+tomorrow.sunrise) === 3 && !midday(tomorrow);
    if (
      between ||
      (overlap &&
        length(overlap) > length(midday(prior)) &&
        length(overlap) >= length(midday(tomorrow)))
    )
      result.push({
        id: 'chaturthi',
        kind: 'vratham',
        anchor: 'midday',
        overlap,
        name: { en: 'Vinayaka Chaturthi', ta: 'விநாயக சதுர்த்தி' },
      });
  }
  if (
    (dawn === 4 || dawn === 5) &&
    at(+prior.sunset) !== 5 &&
    (dawn === 5 || at(+today.sunset) === 5)
  )
    result.push({
      id: 'sashti',
      kind: 'vratham',
      anchor: 'daylight',
      name: { en: 'Skanda Sashti', ta: 'கந்த சஷ்டி' },
    });
  // First published household date. A skipped Dvadashi moves the candidate one day earlier.
  const tomorrowIndex = at(+tomorrow.sunrise) % 15;
  const following = tomorrowIndex === 10 ? after() : null;
  if (
    (dawn % 15 === 9 || dawn % 15 === 10) &&
    (tomorrowIndex === 11 || (following && at(+following.sunrise) % 15 === 12))
  )
    result.push({
      id: 'ekadasi',
      kind: 'vratham',
      anchor: 'sunrise',
      name: { en: 'Ekadasi (household)', ta: 'ஏகாதசி (இல்லறம்)' },
    });
  return result;
}
