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

it.each([
  ['2026-01-06', 'sankatahara-chaturthi', 'moonrise'],
  ['2026-09-14', 'chaturthi', 'midday'],
  ['2026-01-24', 'sashti', 'daylight'],
  ['2026-01-14', 'ekadasi', 'sunrise'],
] as const)('resolves %s using the %s rule', (day, id, anchor) => {
  expect(computeDailyPanchangam(day).observances.find((o) => o.id === id)).toMatchObject({
    anchor,
  });
});

it.each([
  ['2026-12-26', 'sankatahara-chaturthi', true],
  ['2026-12-27', 'sankatahara-chaturthi', false],
  ['2026-09-15', 'chaturthi', false],
  ['2027-12-01', 'chaturthi', false],
  ['2027-12-02', 'chaturthi', true],
  ['2026-05-26', 'ekadasi', false],
  ['2026-05-27', 'ekadasi', true],
  ['2026-11-20', 'ekadasi', true],
  ['2026-11-21', 'ekadasi', false],
  ['2026-01-25', 'sashti', false],
] as const)('checks %s for %s against Chennai household dates', (day, id, expected) => {
  expect(computeDailyPanchangam(day).observances.some((o) => o.id === id)).toBe(expected);
});

it('handles the New York gap between two midday windows', () => {
  const p = computeDailyPanchangam(
    '2026-03-21',
    { lat: 40.7128, lon: -74.006 },
    undefined,
    'America/New_York',
  );
  expect(p.observances.find((o) => o.id === 'chaturthi')).toMatchObject({
    anchor: 'midday',
    overlap: null,
  });
});
