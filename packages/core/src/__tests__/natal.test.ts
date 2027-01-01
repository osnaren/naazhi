// cspell:words pada
import { it, expect } from 'vitest';
import {
  dasaBalanceAtBirth,
  datedVimshottari,
  datedVimshottariFromBalance,
  division,
  natalChart,
  vimshottari,
} from '../natal';
import { RASI_IDS } from '../ids';

it('assigns every quarter to the correct D9 sign', () => {
  for (let i = 0; i < 108; i++) {
    const position = division((i * 10) / 3);
    expect(position.navamsa).toBe(RASI_IDS[i % 12]);
    expect(position.pada).toBe((i % 4) + 1);
  }
  expect(division(359.999).navamsa).toBe('meenam');
  expect(() => division(NaN)).toThrow();
});

it('uses the caller-selected year length and preserves adjacent period boundaries', () => {
  const birth = new Date('2020-01-01T00:00Z');
  const timeline = datedVimshottari(birth, 20 / 3, { id: 'example-360-day', days: 360 });
  const first = timeline.periods[0]!;
  expect(+first.end - +birth).toBe(1260 * 86_400_000);
  expect(first.end).toEqual(timeline.periods[1]?.start);
  expect(first.bhukti.at(-1)?.end).toEqual(first.end);
});

it('starts the first subperiod before birth when the Moon has travelled half a star', () => {
  const periods = vimshottari(20 / 3);
  expect(periods[0]).toMatchObject({ lord: 'kethu', start: -3.5, end: 3.5 });
  expect(periods[0]!.bhukti[0]!.end).toBeCloseTo(-3.5 + 49 / 120);
  expect(periods[8]!.end).toBeCloseTo(116.5);
  for (const period of periods) expect(period.bhukti[8]!.end).toBe(period.end);
});

it('derives nine placements and a rising sign locally', () => {
  const chart = natalChart(new Date('2026-04-14T00:30Z'), { lat: 13.08, lon: 80.27 });
  expect(chart.planets).toHaveLength(9);
  expect(chart.planets.find((p) => p.graha === 'suriyan')?.rasi).toBe('meenam');
  expect(chart.ascendant.rasi).toBe('meenam');
});

it('computes 3rd-level antharam subperiods and direct dasa balance identically to moon longitude', () => {
  const birth = new Date('2020-01-01T00:00Z');
  const year = { id: 'solar-365.25', days: 365.25 };
  const bal = dasaBalanceAtBirth(20 / 3);
  expect(bal.lord).toBe('kethu');
  expect(bal.remainingYears).toBeCloseTo(3.5);
  expect(bal.years).toBe(3);
  expect(bal.months).toBe(6);

  const byMoon = datedVimshottari(birth, 20 / 3, year);
  const byBalance = datedVimshottariFromBalance(birth, bal.lord, bal.remainingYears, year);
  expect(byBalance.periods[0]!.end).toEqual(byMoon.periods[0]!.end);
  expect(byBalance.periods[8]!.end).toEqual(byMoon.periods[8]!.end);
  for (const period of byMoon.periods) {
    for (const b of period.bhukti) {
      expect(b.antharam).toHaveLength(9);
      expect(b.antharam[0]!.start).toEqual(b.start);
      expect(b.antharam[8]!.end).toEqual(b.end);
    }
  }
});
