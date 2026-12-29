import { expect, it } from 'vitest';
import { CEREMONY_SCREENS, ceremonyCandidates } from '../ceremony-timing';

const chennai = { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' };

it('includes an independently published Chennai house-entry sample in its star screen', () => {
  const result = ceremonyCandidates('new-house-entry', '2027-01-01', chennai);
  const sample = new Date('2027-01-01T08:30Z');
  expect(result.windows.some((w) => w.start <= sample && sample < w.end)).toBe(true);
  expect(result.pendingChecks).toContain('lunar-month-weekday-and-tithi');
});

it('uses the wedding edition’s preferred ascendants and excludes late dark-fortnight tithis', () => {
  const wedding = CEREMONY_SCREENS.wedding;
  expect(wedding.allowLagnam).toEqual(['mithunam', 'kanni', 'thulam']);
  expect(wedding.allow.thithi).toEqual([1, 2, 4, 6, 9, 10, 12, 16, 17, 19, 21]);
  const result = ceremonyCandidates('wedding', '2027-01-01', chennai);
  expect(result.windows).toEqual([]);
  expect(result.pendingChecks).toContain('birth-chart-and-birth-star');
});
