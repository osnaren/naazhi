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

export function detectSpecialObservances(
  evening: ReturnType<typeof pradoshamEvening>,
  thithiIndex: number,
  starIndex: number,
  tamilMonthIndex: number,
  tamilDay: number,
): readonly SpecialObservance[] {
  const list: SpecialObservance[] = [];
  if (thithiIndex === 14) {
    list.push({
      id: 'pournami',
      name: { en: 'Pournami (Full Moon)', ta: 'பௌர்ணமி' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 29) {
    list.push({
      id: 'amavasai',
      name: { en: 'Amavasai (New Moon)', ta: 'அமாவாசை' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 10 || thithiIndex === 25) {
    list.push({
      id: 'ekadasi',
      name: { en: 'Ekadasi at sunrise', ta: 'உதயத்தில் ஏகாதசி' },
      kind: 'vratham',
    });
  }
  if (evening) {
    list.push({
      id: 'pradosham',
      name: { en: 'Pradosham', ta: 'பிரதோஷம்' },
      kind: 'vratham',
      rule: PRADOSHAM_RULE.id,
      ...evening,
    });
  }
  if (thithiIndex === 18) {
    list.push({
      id: 'sankatahara-chaturthi',
      name: { en: 'Waning Chaturthi at sunrise', ta: 'உதயத்தில் தேய்பிறை சதுர்த்தி' },
      kind: 'vratham',
    });
  } else if (thithiIndex === 3) {
    list.push({
      id: 'chaturthi',
      name: { en: 'Waxing Chaturthi at sunrise', ta: 'உதயத்தில் வளர்பிறை சதுர்த்தி' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 5 || thithiIndex === 20) {
    list.push({
      id: 'sashti',
      name: { en: 'Sashti at sunrise', ta: 'உதயத்தில் சஷ்டி' },
      kind: 'vratham',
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
