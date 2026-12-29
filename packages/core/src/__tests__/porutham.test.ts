// cspell:words porutham Mahendra
import { expect, it } from 'vitest';
import { NAKSHATRA_IDS } from '../ids';
import { inclusiveStarCount, mahendraPorutham } from '../porutham';

it('reproduces the published worked examples and handles wraparound', () => {
  expect(mahendraPorutham('aswini', 'rohini')).toMatchObject({ count: 4, matches: true });
  expect(mahendraPorutham('rohini', 'aswini')).toMatchObject({ count: 25, matches: true });
  expect(mahendraPorutham('bharani', 'rohini')).toMatchObject({ count: 3, matches: false });
  expect(inclusiveStarCount('revathi', 'aswini')).toBe(2);
});

it.each(NAKSHATRA_IDS)('finds exactly eight eligible Mahendra counts from %s', (star) => {
  const matches = NAKSHATRA_IDS.map((other) => mahendraPorutham(star, other)).filter(
    (r) => r.matches,
  );
  expect(matches.map((r) => r.count).sort((a, b) => a - b)).toEqual([4, 7, 10, 13, 16, 19, 22, 25]);
  expect(mahendraPorutham(star, star).matches).toBe(false);
});
