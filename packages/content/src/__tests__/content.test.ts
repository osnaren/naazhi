import { GRAHA_BY_NUMBER, GRAHA_IDS, LOCALES, NAKSHATRA_IDS, RASI_IDS } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import { GRAHAS, LESSONS, NAKSHATRAS, NUMBERS, RASIS } from '../index';

/** Walk any content object and assert every Localized value is filled in every locale. */
function assertLocalized(value: unknown, path: string): void {
  if (value === null || typeof value !== 'object') return;
  const keys = Object.keys(value);
  const isLocalized = keys.length === LOCALES.length && LOCALES.every((l) => keys.includes(l));
  if (isLocalized) {
    for (const l of LOCALES) {
      const v = (value as Record<string, unknown>)[l];
      const empty = Array.isArray(v)
        ? v.length === 0 || v.some((s) => !String(s).trim())
        : !String(v).trim();
      expect(empty, `${path}.${l} is empty`).toBe(false);
    }
    return;
  }
  for (const k of keys) assertLocalized((value as Record<string, unknown>)[k], `${path}.${k}`);
}

describe('content completeness', () => {
  it('covers every graha, rasi and nakshatra in order', () => {
    expect(GRAHAS.map((g) => g.id)).toEqual([...GRAHA_IDS]);
    expect(RASIS.map((r) => r.id)).toEqual([...RASI_IDS]);
    expect(NAKSHATRAS.map((n) => n.id)).toEqual([...NAKSHATRA_IDS]);
    expect(NUMBERS.map((n) => n.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('fills every localized field in every language', () => {
    for (const g of GRAHAS) assertLocalized(g, g.id);
    for (const r of RASIS) assertLocalized(r, r.id);
    for (const n of NAKSHATRAS) assertLocalized(n, n.id);
    for (const n of NUMBERS) assertLocalized(n, `number-${n.n}`);
    for (const l of LESSONS) assertLocalized(l, l.slug);
  });

  it('keeps numbers and grahas consistent', () => {
    for (const n of NUMBERS) expect(n.graha).toBe(GRAHA_BY_NUMBER[n.n]);
    for (const g of GRAHAS) expect(GRAHA_BY_NUMBER[g.number]).toBe(g.id);
  });

  it('matches the Vimshottari scheme', () => {
    const total = GRAHAS.reduce((s, g) => s + g.dasaYears, 0);
    expect(total).toBe(120);
    for (const g of GRAHAS) expect(g.nakshatras).toHaveLength(3);
    for (const n of NAKSHATRAS) {
      const lord = GRAHAS.find((g) => g.id === n.lord)!;
      expect(lord.nakshatras).toContain(n.id);
    }
  });

  it('gives each rasi a lord that owns it', () => {
    for (const r of RASIS) {
      const lord = GRAHAS.find((g) => g.id === r.lord)!;
      expect(lord.owns).toContain(r.id);
    }
  });

  it('has unique lesson slugs', () => {
    expect(new Set(LESSONS.map((l) => l.slug)).size).toBe(LESSONS.length);
  });
});
