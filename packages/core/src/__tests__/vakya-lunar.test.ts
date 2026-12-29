// cspell:words Vakya
import { expect, it } from 'vitest';
import { interpolateVakyaLunar, vakyaReferenceMoon } from '../vakya-lunar';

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
