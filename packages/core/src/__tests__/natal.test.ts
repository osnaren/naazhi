// cspell:words pada
import { it, expect } from 'vitest';
import { division, natalChart, vimshottari } from '../natal';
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
