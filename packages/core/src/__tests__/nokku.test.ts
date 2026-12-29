// cspell:words nokku
import { expect, it } from 'vitest';
import { computeDailyPanchangam, nokkuAtTime, nokkuDirectionForStar } from '../ephemeris';
import { NAKSHATRA_IDS } from '../ids';

it('reproduces all 27 Tamil star classifications', () => {
  const table = [
    'level',
    'downward',
    'downward',
    'upward',
    'level',
    'upward',
    'level',
    'upward',
    'downward',
    'downward',
    'downward',
    'upward',
    'level',
    'level',
    'level',
    'downward',
    'level',
    'level',
    'downward',
    'downward',
    'upward',
    'upward',
    'upward',
    'upward',
    'downward',
    'upward',
    'level',
  ];
  expect(NAKSHATRA_IDS.map((_, index) => nokkuDirectionForStar(index))).toEqual(table);
  expect(() => nokkuDirectionForStar(27)).toThrow(RangeError);
});

it('uses Pooram in the morning and Uthiram later while retaining the sunrise label', () => {
  const reading = computeDailyPanchangam('2026-12-29');
  expect(nokkuAtTime(reading.kalams.sunrise)).toMatchObject({
    star: 'pooram',
    direction: 'downward',
    label: reading.nokkuNaal,
  });
  expect(nokkuAtTime(new Date('2026-12-29T12:30:00Z'))).toMatchObject({
    star: 'uthiram',
    direction: 'upward',
  });
});
