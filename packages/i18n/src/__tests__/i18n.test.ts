import { describe, expect, it } from 'vitest';
import { MESSAGES, formatNumber, toTamilNumerals } from '../index';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('messages', () => {
  it('Tamil has exactly the English keys', () => {
    expect(keys(MESSAGES.ta).sort()).toEqual(keys(MESSAGES.en).sort());
  });
  it('has no empty strings', () => {
    for (const locale of ['en', 'ta'] as const) {
      const flat = keys(MESSAGES[locale]).map((k) =>
        k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], MESSAGES[locale]),
      );
      expect(flat.every((v) => typeof v === 'string' && v.trim().length > 0)).toBe(true);
    }
  });
  it('keeps the same placeholders in both languages', () => {
    for (const k of keys(MESSAGES.en)) {
      const get = (m: object) =>
        k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], m) as string;
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(get(MESSAGES.ta)), k).toEqual(ph(get(MESSAGES.en)));
    }
  });
});

describe('numerals', () => {
  it('writes Tamil digits', () => {
    expect(toTamilNumerals(27)).toBe('௨௭');
    expect(formatNumber(9, 'latin')).toBe('9');
  });
});
