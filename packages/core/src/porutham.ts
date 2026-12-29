// cspell:words porutham Mahendra Kala Prakasika
import { NAKSHATRA_IDS, type NakshatraId } from './ids';

export const MAHENDRA_RULE = {
  id: 'mahendra-inclusive-1',
  sources: [
    'https://navapanchangam.com/ta/learn/matching/mahendram-porutham',
    'https://www.tamilporutham.in/porutham/mahendra-porutham',
  ],
} as const;

const MAHENDRA_COUNTS = new Set([4, 7, 10, 13, 16, 19, 22, 25]);

/** Count the starting star as one, following the 27-star cycle. */
export function inclusiveStarCount(from: NakshatraId, to: NakshatraId) {
  const start = NAKSHATRA_IDS.indexOf(from);
  const end = NAKSHATRA_IDS.indexOf(to);
  if (start < 0 || end < 0) throw new RangeError('Unknown nakshatra');
  const total = NAKSHATRA_IDS.length;
  return ((end - start + total) % total) + 1;
}

/** The Mahendra factor under the published Kala Prakasika count, from bride to groom. */
export function mahendraPorutham(bride: NakshatraId, groom: NakshatraId) {
  const count = inclusiveStarCount(bride, groom);
  return { rule: MAHENDRA_RULE.id, bride, groom, count, matches: MAHENDRA_COUNTS.has(count) };
}
