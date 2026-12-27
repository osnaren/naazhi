import { describe, it, expect } from 'vitest';
import {
  computeDailyPanchangam as daily,
  computeSevenDayPanchangam as week,
  OBSERVATORY_CITIES,
  computeNaazhigai,
  computeHijriDate,
  divideDaylight,
  containsInstant,
  localDay,
  solarEvents,
  daylightKalams,
} from '../index';

const ny = OBSERVATORY_CITIES.find((c) => c.id === 'new-york')!;
describe('civil sheets', () => {
  it('Q02 keeps the sheet after midnight distinct from the clock', () => {
    for (const instant of ['2026-12-26T18:30:01Z', '2026-12-26T23:40Z']) {
      const now = new Date(instant);
      const p = daily(now);
      expect(p.civilDate).toBe('2026-12-27');
      expect(p.kalams.weekday).toBe(0);
      expect(computeNaazhigai(now).sunrise).toEqual(
        daily(new Date('2026-12-26T06:00Z')).kalams.sunrise,
      );
      expect(computeNaazhigai(p.kalams.sunrise).naazhigai).toBe(1);
    }
  });
  it('Q03 preserves the full New York reading', () => {
    const a = daily(new Date('2026-12-27T16:00Z'), ny.coords);
    expect(a.civilDate).toBe('2026-12-27');
    expect(a.kalams.weekday).toBe(0);
    expect(a).toEqual(daily(new Date('2026-12-28T02:30Z'), ny.coords));
  });
  it.each([
    ['2027-11-07T04:30Z', '2027-11-07'],
    ['2027-03-14T04:30Z', '2027-03-13'],
  ])('Q04 calendar iteration %s', (instant, day) => {
    const days = week(new Date(instant), ny.coords);
    expect(days).toHaveLength(7);
    days.forEach((p, i) => {
      const date = new Date(day + 'T16:00Z');
      date.setUTCDate(date.getUTCDate() + i);
      expect(p.civilDate).toBe(date.toISOString().slice(0, 10));
      expect(p.kalams.weekday).toBe(date.getUTCDay());
      expect(p).toEqual(daily(date, ny.coords));
      if (i) {
        expect(days[i - 1]!.horas[23]!.end).toEqual(p.kalams.sunrise);
        expect(days[i - 1]!.gowri.night[7]!.end).toEqual(p.kalams.sunrise);
      }
    });
  });
  it('matches local solar events including UTC crossovers', () => {
    for (const city of [
      ...OBSERVATORY_CITIES,
      { coords: { lat: -33.87, lon: 151.21 }, timeZone: 'Australia/Sydney' },
      { coords: { lat: 1.87, lon: -157.4 }, timeZone: 'Pacific/Kiritimati' },
    ]) {
      const d = '2027-06-21';
      const events = solarEvents(d, city.coords, city.timeZone)!;
      expect(localDay(events.sunrise, city.timeZone)).toBe(d);
      expect(localDay(events.sunset, city.timeZone)).toBe(d);
    }
    expect(solarEvents('2027-06-21', { lat: 89, lon: 0 }, 'UTC')).toBeNull();
  });
  it('Q05 uses half-open daylight eighths', () => {
    const rise = new Date('2026-12-27T06:00Z');
    const set = new Date('2026-12-27T18:00Z');
    const segments = divideDaylight(rise, new Date(+set + 12345));
    expect(segments).toHaveLength(8);
    expect(segments.reduce((sum, w) => sum + (+w.end - +w.start), 0)).toBe(+set + 12345 - +rise);
    segments.forEach((w, i) => {
      if (i) expect(w.start).toEqual(segments[i - 1]!.end);
      for (const delta of [-1, 0, 1]) {
        expect(containsInstant(w, +w.start + delta)).toBe(delta >= 0);
        expect(containsInstant(w, +w.end + delta)).toBe(delta < 0);
      }
    });
    expect(() => divideDaylight(set, rise)).toThrow();
    expect(() => divideDaylight(new Date(NaN), rise)).toThrow();
    [8, 2, 7, 5, 6, 4, 3].forEach((segment, i) =>
      expect(daylightKalams(rise, set, i).rahuKalam.segment).toBe(segment),
    );
    expect(daylightKalams(rise, set, 0).rahuKalam).toMatchObject({
      start: new Date('2026-12-27T16:30Z'),
      end: set,
    });
  });
});

// Timeanddate city centres, rounded minutes. Engineering tolerance only.
it.each([
  ['chennai', '2026-12-27T00:59Z', '2026-12-27T12:20Z'],
  ['new-york', '2026-12-27T12:18Z', '2026-12-27T21:35Z'],
])('checks %s against independent rise and set minutes', (id, rise, set) => {
  const city = OBSERVATORY_CITIES.find((c) => c.id === id)!;
  const { sunrise, sunset } = daily('2026-12-27', city.coords).kalams;
  expect(Math.abs(+sunrise - Date.parse(rise))).toBeLessThan(120000);
  expect(Math.abs(+sunset - Date.parse(set))).toBeLessThan(120000);
});

it('matches the civil tabular calendar through a leap cycle', () => {
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-civil', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  for (let i = 0; i < 1461; i++) {
    const day = new Date(Date.UTC(2024, 0, i + 1));
    const parts = Object.fromEntries(fmt.formatToParts(day).map((p) => [p.type, Number(p.value)]));
    const h = computeHijriDate(day);
    expect([h.year, h.day], day.toISOString()).toEqual([parts.year, parts.day]);
  }
});
