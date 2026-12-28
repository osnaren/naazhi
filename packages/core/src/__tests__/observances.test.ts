import { intersectTithi, pradoshamEvening } from '../observances';
import { expect, it } from 'vitest';
import { computeDailyPanchangam } from '../ephemeris';

it.each([
  ['2026-01-15', false],
  ['2026-01-16', true],
  ['2026-04-28', true],
  ['2026-04-29', false],
  ['2026-06-12', true],
  ['2026-06-13', false],
  ['2026-10-23', true],
  ['2026-10-24', false],
] as const)('selects Chennai evening on %s', (day, expected) => {
  expect(computeDailyPanchangam(day).observances.some((o) => o.id === 'pradosham')).toBe(expected);
});

it.each([
  ['2028-02-08', 40.7128, -74.006, 'America/New_York'],
  ['2026-08-10', 40.7128, -74.006, 'America/New_York'],
  ['2026-12-22', -33.8688, 151.2093, 'Australia/Sydney'],
] as const)('selects the later day when neither evening overlaps on %s', (day, lat, lon, zone) => {
  const p = computeDailyPanchangam(day, { lat, lon }, undefined, zone);
  expect(p.observances.find((o) => o.id === 'pradosham')).toMatchObject({
    reason: 'between-evenings',
    overlap: null,
  });
});

it.each([
  ['2026-01-15', 51.5074, -0.1278, 'Europe/London'],
  ['2026-04-29', -33.8688, 151.2093, 'Australia/Sydney'],
] as const)('distinguishes local evenings from Chennai on %s', (day, lat, lon, zone) => {
  const p = computeDailyPanchangam(day, { lat, lon }, undefined, zone);
  expect(p.observances.find((o) => o.id === 'pradosham')).toMatchObject({
    reason: 'evening-overlap',
    rule: 'pradosham-evening-1',
  });
});

it('excludes transitions at the closing instant', () => {
  expect(intersectTithi({ start: new Date(0), end: new Date(100) }, (ms) => ms >= 100)).toBeNull();
});
it('withholds a decision if a neighboring night is missing', () => {
  expect(
    pradoshamEvening(
      (i) => (i === 1 ? null : { start: new Date(0), end: new Date(100) }),
      () => 12,
    ),
  ).toBeUndefined();
});
it('selects only the later evening on equal overlap', () => {
  const decide = (day: number) =>
    pradoshamEvening(
      (i) => ({ start: new Date((day + i) * 100), end: new Date((day + i) * 100 + 50) }),
      (ms) => (ms < 5 ? 11 : ms < 105 ? 12 : 13),
    );
  expect(decide(0)).toBeNull();
  expect(decide(1)?.overlap).toEqual({ start: new Date(100), end: new Date(105) });
});
