import { describe, expect, it } from 'vitest';
import {
  computeDailyPanchangam,
  computeDailyGrahaPositions,
  lahiriAyanamsa,
  mod360,
  siderealSunLongitude,
} from '../ephemeris';
import { solarEvents } from '../naazhigai';
import { OBSERVATORY_CITIES, daylightKalams } from '../panchangam';

// Independent Lahiri/Moshier reference, see docs/research/solar-review.md.
describe('sidereal frame and published daylight rules', () => {
  it('keeps the mean J2000 offset separate from nutation', () => {
    expect(lahiriAyanamsa(2451545)).toBeCloseTo(23.85709235, 5);
  });
  it.each([
    ['2026-01-14T09:37:20Z', 270],
    ['2026-04-14T04:02:40Z', 0],
    ['2027-04-14T09:58:24Z', 0],
    ['2028-04-13T16:14:16Z', 0],
    ['2028-07-16T06:36:26Z', 90],
    ['2028-10-17T02:45:29Z', 180],
  ] as const)('brackets the crossing within 90 seconds of %s', (iso, target) => {
    const offset = (delta: number) =>
      mod360(siderealSunLongitude(new Date(Date.parse(iso) + delta)) - target + 180) - 180;
    expect(offset(-90000)).toBeLessThan(0);
    expect(offset(90000)).toBeGreaterThan(0);
  });
  it.each([
    [
      2026,
      [
        250.988631, 112.368751, 134.92755, 247.709625, 122.470221, 204.353302, 343.928026,
        298.871792,
      ],
    ],
    [
      2028,
      [
        251.491709, 15.484691, 158.077756, 270.395829, 180.084454, 230.554243, 10.233682,
        260.134652,
      ],
    ],
    [
      2035,
      [
        250.672404, 222.166932, 348.245448, 270.355715, 16.494898, 285.10672, 114.248924,
        124.687151,
      ],
    ],
  ] as const)('checks the daily chart on 27 December %i UTC', (year, reference) => {
    const positions = computeDailyGrahaPositions(new Date(Date.UTC(year, 11, 27)));
    expect(positions).toHaveLength(9);
    positions.forEach(({ graha, longitude }, i) =>
      expect(
        Math.abs(mod360(longitude - (reference[i] ?? reference[7] + 180) + 180) - 180),
        graha,
      ).toBeLessThan(0.02),
    );
  });
  it('assigns Jupiter and Saturn from the weekday lord and keeps the eighth unassigned to either', () => {
    for (let day = 0; day < 7; day++) {
      const k = daylightKalams(new Date(0), new Date(39001003), day);
      for (const [field, lord] of [
        [k.yamagandam, 4],
        [k.gulikai, 6],
      ] as const) {
        const index = (lord - day + 7) % 7;
        expect(+field.start).toBe(Math.floor((index * 39001003) / 8));
        expect(+field.end).toBe(Math.floor(((index + 1) * 39001003) / 8));
        expect(k.method.fields[field.id].review).toBe('engineering');
      }
      expect(k.nallaNeram).toEqual({ status: 'pending-source' });
    }
  });
});

it.each([
  ['chennai', '2026-12-27', '2026-12-27T00:59:00Z', '2026-12-27T12:20:42Z'],
  ['chennai', '2028-05-14', '2028-05-14T00:13:36Z', '2028-05-14T12:57:04Z'],
  ['new-york', '2027-06-21', '2027-06-21T09:24:59Z', '2027-06-22T00:30:41Z'],
] as const)('matches the fixed altitude reference in %s on %s', (id, day, rise, set) => {
  const city = OBSERVATORY_CITIES.find((c) => c.id === id)!;
  const e = solarEvents(day, city.coords, city.timeZone)!;
  expect(Math.abs(+e.sunrise - Date.parse(rise))).toBeLessThan(2000);
  expect(Math.abs(+e.sunset - Date.parse(set))).toBeLessThan(2000);
});
it('keeps Chennai in Chithirai until the first sunset after the May 2028 crossing', () => {
  expect(computeDailyPanchangam('2028-05-14').tamilDay).toBe(31);
  expect(computeDailyPanchangam('2028-05-15').tamilDay).toBe(1);
});
