// cspell:words USNO
import { expect, it } from 'vitest';
import { lunarPhases, moonHorizonEvents, nextEclipses, signChanges } from '../sky';

it('distinguishes a global lunar peak from the Madrid solar eclipse', () => {
  const pair = nextEclipses(new Date('2026-01-01Z'), { lat: 40.4168, lon: -3.7038 });
  expect(pair.localSolar.kind).toBe('partial');
  expect(pair.localSolar.peak.toISOString().slice(0, 10)).toBe('2026-08-12');
  expect(pair.globalLunar.kind).toBe('total');
  expect(Math.abs(+pair.globalLunar.peak - Date.parse('2026-03-03T11:33:43Z'))).toBeLessThan(
    120000,
  );
});

it('matches the USNO primary phases for March 2026', () => {
  const expected = [
    ['full-moon', '2026-03-03T11:38Z'],
    ['last-quarter', '2026-03-11T09:38Z'],
    ['new-moon', '2026-03-19T01:23Z'],
    ['first-quarter', '2026-03-25T19:18Z'],
  ];
  const phases = lunarPhases(new Date('2026-03-01T00:00Z'), new Date('2026-04-01T00:00Z'));
  expect(phases.map((p) => p.phase)).toEqual(expected.map(([phase]) => phase));
  phases.forEach((p, i) =>
    expect(Math.abs(+p.instant - Date.parse(expected[i]![1]!))).toBeLessThan(120_000),
  );
});

it('matches Chennai Moon crossings on December 26, 2026', () => {
  const events = moonHorizonEvents(new Date('2026-12-25T18:30Z'), new Date('2026-12-26T18:30Z'), {
    lat: 13.0827,
    lon: 80.2707,
  });
  expect(events.map((e) => e.kind)).toEqual(['moonset', 'moonrise']);
  expect(Math.abs(+events[0]!.instant - Date.parse('2026-12-26T03:05Z'))).toBeLessThan(120_000);
  expect(Math.abs(+events[1]!.instant - Date.parse('2026-12-26T14:56Z'))).toBeLessThan(120_000);
});
it('brackets the Jupiter ingress in June', () => {
  const events = signChanges('guru', new Date('2026-05-30Z'), new Date('2026-06-05Z'));
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ from: 'mithunam', to: 'kadagam' });
});
