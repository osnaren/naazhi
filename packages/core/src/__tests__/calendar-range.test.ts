// cspell:words VEVENT DTEND
import { expect, it } from 'vitest';
import { calendarRange } from '../calendar-range';
import { exportObservanceCalendar } from '../observance-calendar';

const place = { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' };

it('indexes local dates and uses the verified daily observance decision', () => {
  const result = calendarRange({
    method: 'thirukanitham',
    place,
    start: '2026-10-23',
    end: '2026-10-24',
  });
  expect(result.days.map((d) => d.date)).toEqual(['2026-10-23', '2026-10-24']);
  expect(result.days[0]).toMatchObject({
    kind: 'day',
    observances: expect.arrayContaining([expect.objectContaining({ id: 'pradosham' })]),
  });
  expect(result.days[1]).not.toMatchObject({
    observances: expect.arrayContaining([expect.objectContaining({ id: 'pradosham' })]),
  });
  expect(JSON.parse(JSON.stringify(result)).days[0].sunrise).toMatch(/Z$/);
});

it('exports selected observances as a UTF-8 all-day calendar', () => {
  const range = calendarRange({
    method: 'thirukanitham',
    place,
    start: '2026-10-23',
    end: '2026-10-24',
  });
  if (range.method !== 'thirukanitham') throw new Error('Unexpected calendar method');
  const options = {
    locale: 'ta',
    generatedAt: new Date('2026-10-20T10:00Z'),
    observanceIds: ['pradosham'],
  } as const;
  const ics = exportObservanceCalendar(range, options);
  expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  expect(ics).toContain('DTSTART;VALUE=DATE:20261023\r\nDTEND;VALUE=DATE:20261024\r\n');
  expect(ics).toContain('SUMMARY:பிரதோஷம்');
  expect(ics).toContain('DTSTAMP:20261020T100000Z');
  expect(
    ics
      .split('\r\n')
      .every((line) => encodeURIComponent(line).replace(/%[0-9A-F]{2}/g, 'x').length <= 75),
  ).toBe(true);
});

it('keeps verified Vakya solar dates separate and marks unsupported scope', () => {
  const dates = { start: '2027-04-13', end: '2027-04-14' };
  expect(
    calendarRange({ method: 'vakya', city: 'chennai', ...dates }).days.map((d) => d.kind),
  ).toEqual(['solar-date', 'unavailable']);
  expect(calendarRange({ method: 'vakya', city: 'new-york', ...dates }).days[0]).toMatchObject({
    kind: 'unavailable',
    reason: 'edition-location',
  });
});

it('returns explicit unavailability at polar locations', () => {
  const query = {
    method: 'thirukanitham',
    place: { coords: { lat: 78.22, lon: 15.65 }, timeZone: 'Arctic/Longyearbyen' },
    start: '2026-12-22',
    end: '2026-12-22',
  } as const;
  expect(calendarRange(query).days[0]).toMatchObject({
    kind: 'unavailable',
    reason: 'solar-events',
  });
  expect(() => calendarRange({ ...query, end: '2028-01-01' })).toThrow(RangeError);
});
