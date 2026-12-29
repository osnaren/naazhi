// cspell:words Vakya
import { expect, it } from 'vitest';
import {
  interpolateVakyaLunar,
  vakyaCorrectedMoon,
  vakyaReferenceMoon,
  vakyaSunriseOffset,
} from '../vakya-lunar';
import { addDays } from '../naazhigai';

const start = new Date('2026-12-28T00:00Z');
const end = new Date('2026-12-29T00:00Z');
const anchors = {
  edition: 'synthetic-fixture',
  source: 'synthetic-fixture',
  interpolation: 'linear-between-anchors',
  start: { instant: start, sun: 350 * 3600, moon: 349 * 3600 },
  end: { instant: end, sun: 351 * 3600, moon: 2 * 3600 },
} as const;

it('wraps at the new moon and exposes both karanam boundaries', () => {
  const lunar = interpolateVakyaLunar(anchors);
  expect(lunar.thithi.map((x) => x.index)).toEqual([29, 0]);
  expect(lunar.thithi[0]?.end).toEqual(new Date('2026-12-28T02:00Z'));
  expect(lunar.karanam.map((x) => x.index)).toEqual([59, 0, 1]);
  expect(lunar.nakshatram.map((x) => x.index)).toEqual([26, 0]);
  expect(lunar.yogam[0]?.start).toEqual(start);
  expect(lunar.yogam.at(-1)?.end).toEqual(end);
});

it('rejects a reversed motion or a partial table', () => {
  expect(() =>
    interpolateVakyaLunar({ ...anchors, end: { ...anchors.end, moon: 340 * 3600 } }),
  ).toThrow(RangeError);
  expect(() =>
    vakyaReferenceMoon('2007-05-01', {
      epoch: 'vakya-karana-1600984',
      source: 'fixture',
      arcMinutes: [723],
    }),
  ).toThrow(RangeError);
});

it('looks up elapsed days without substituting another table convention', () => {
  const table = {
    epoch: 'vakya-karana-1600984',
    source: 'synthetic fixture',
    arcMinutes: Array.from({ length: 248 }, (_, i) => ((i + 1) * 800) % 21_600),
  } as const;
  const result = vakyaReferenceMoon('2007-05-01', table);
  expect(result.remainder).toBe(193);
  expect(result.longitudeArcseconds).toBe(
    (result.dhruva + table.arcMinutes[192]! * 60) % (360 * 3600),
  );
});

it('reproduces the 1962 edition’s mean and local sunrise examples', () => {
  // Only rows 153 and 154 contribute. Surrounding values are synthetic.
  const values = Array.from({ length: 248 }, (_, i) => ((i + 1) * 792) % 21_600);
  values[152] = 13_056;
  values[153] = 13_908;
  const table = { epoch: 'vakya-karana-1600984', arcMinutes: values, source: 'example 3' } as const;
  const day = addDays('2007-05-01', 1_844_004 - 1_865_756);
  // 1962 example 4 reports the longitude term to one decimal place.
  const offset = vakyaSunriseOffset({
    daylightVinadis: 1774,
    eastYojanas: 24.4,
    equationVinadis: -21,
  });
  expect(offset).toBeCloseTo(-34.618181818, 7);
  const result = vakyaCorrectedMoon(day, table, Number(offset.toFixed(1)));
  expect(vakyaSunriseOffset({ daylightVinadis: 1826, eastYojanas: -55, equationVinadis: 0 })).toBe(
    47,
  );
  expect(() =>
    vakyaSunriseOffset({ daylightVinadis: 3600, eastYojanas: 0, equationVinadis: 0 }),
  ).toThrow();
  expect(result.quotients).toEqual([19, 2, 7]);
  expect(result.dhruva).toBe(259 * 3600 + 26 * 60 + 1);
  expect(result.dailyMotionArcseconds).toBe(14 * 3600 + 12 * 60);
  expect(result.meanSunriseArcseconds).toBe(131 * 3600 + 17 * 60 + 32);
  expect(result.localSunriseArcseconds).toBe(131 * 3600 + 9 * 60 + 21);
  expect(() => vakyaCorrectedMoon(addDays(day, -154), table)).toThrow(RangeError);
});
