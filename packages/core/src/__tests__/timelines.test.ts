import { expect, it } from 'vitest';
import {
  panchangamTimeline,
  computeDailyPanchangam,
  lagnamTimeline,
  chandrashtamamWindows,
} from '../ephemeris';
import { eligibleWindows } from '../timing-windows';
import { muhurthamCandidates } from '../muhurtham';

it('keeps every karanam change and agrees with the daily first transition', () => {
  const date = '2026-12-27';
  const timeline = panchangamTimeline(date, {
    coords: { lat: 13.0827, lon: 80.2707 },
    timeZone: 'Asia/Kolkata',
  });
  const daily = computeDailyPanchangam(date);
  expect(timeline.karanam.length).toBeGreaterThan(2);
  expect(timeline.karanam[0]!.index).toBe(daily.karanam.index);
  expect(Math.abs(+timeline.karanam[0]!.end - +daily.karanam.endsAt!)).toBeLessThan(1000);
  expect(timeline.karanam.at(-1)?.end).toEqual(timeline.end);
  for (let i = 1; i < timeline.karanam.length; i++) {
    expect(timeline.karanam[i]!.start).toEqual(timeline.karanam[i - 1]!.end);
    expect(timeline.karanam[i]!.index).toBe((timeline.karanam[i - 1]!.index + 1) % 60);
  }
});

it('intersects requirements, removes exclusions and enforces elapsed length', () => {
  const span = (start: number, end: number) => ({ start: new Date(start), end: new Date(end) });
  expect(
    eligibleWindows({
      within: span(0, 1000),
      requireAny: [[span(100, 800)], [span(250, 900)]],
      exclude: [span(400, 500), span(450, 600)],
      minDurationMs: 175,
    }),
  ).toEqual([span(600, 800)]);
  expect(eligibleWindows({ within: span(0, 1000), requireAny: [[]] })).toEqual([]);
});

it('applies a supplied profile on the selected local weekday', () => {
  const date = '2026-12-27';
  const place = { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' };
  const daily = computeDailyPanchangam(date);
  const profile = {
    id: 'test-daylight',
    source: 'example',
    period: 'daylight',
    excludeKalams: ['rahuKalam'],
    weekdays: [0],
  } as const;
  const { windows } = muhurthamCandidates(date, place, profile);
  expect(windows).toEqual([{ start: daily.kalams.sunrise, end: daily.kalams.rahuKalam.start }]);
  expect(muhurthamCandidates(date, place, { ...profile, weekdays: [1] }).windows).toEqual([]);
});

it('brackets Chennai ascendant transitions against two publishers', () => {
  const start = new Date('2026-12-28T18:30Z');
  const end = new Date('2026-12-29T18:30Z');
  const intervals = lagnamTimeline(start, end, { lat: 13.0827, lon: 80.2707 });
  const sample = intervals.find((i) => i.rasi === 'dhanusu');
  expect(sample).toBeDefined();
  expect(Math.abs(+sample!.start - Date.parse('2026-12-29T00:06Z'))).toBeLessThan(120_000);
  expect(Math.abs(+sample!.end - Date.parse('2026-12-29T02:14Z'))).toBeLessThan(120_000);
  expect(intervals[0]?.start).toEqual(start);
  expect(intervals.at(-1)?.end).toEqual(end);
});

it('uses the eighth Moon sign and the same start as the daily indication', () => {
  const place = { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' };
  const daily = computeDailyPanchangam('2026-12-29');
  const intervals = chandrashtamamWindows(daily.civilDate, place, daily.chandrashtamaRasi);
  expect(intervals[0]).toMatchObject({ rasi: daily.moonRasi, start: daily.kalams.sunrise });
});
