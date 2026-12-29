// cspell:words porutham dina rajju vedha pada Deergha navapanchangam
import { expect, it } from 'vitest';
import { classicalPorutham, type PoruthamBirth } from '../classical-porutham';
import { NAKSHATRA_IDS, PADAS } from '../ids';

function factors(a: PoruthamBirth, b: PoruthamBirth) {
  return Object.fromEntries(classicalPorutham(a, b).factors.map((f) => [f.id, f.outcome]));
}

it('evaluates all ten factors for all 11,664 ordered quarter pairs', () => {
  const inputs = NAKSHATRA_IDS.flatMap((star) => PADAS.map((pada) => ({ star, pada })));
  for (const a of inputs) {
    for (const b of inputs) {
      const reading = classicalPorutham(a, b);
      expect(new Set(reading.factors.map((f) => f.id)).size).toBe(10);
      expect(reading.factors.every((f) => f.source.startsWith('https://'))).toBe(true);
    }
  }
});

it('uses source-specific Yoni, Rajju and Vedha groupings', () => {
  expect(factors({ star: 'aswini' }, { star: 'swathi' }).yoni).toBe('does-not-meet');
  expect(factors({ star: 'aswini' }, { star: 'kettai' })).toMatchObject({
    rajju: 'does-not-meet',
    vedha: 'does-not-meet',
  });
  expect(factors({ star: 'mirugasirisham' }, { star: 'avittam' }).vedha).toBe('does-not-meet');
  expect(factors({ star: 'rohini' }, { star: 'rohini' })).toMatchObject({
    dina: 'meets',
    vedha: 'review',
  });
});

it('handles named Dina exceptions, quarter rules and undefined cases', () => {
  expect(factors({ star: 'thiruvathirai' }, { star: 'uthiram' }).dina).toBe('meets');
  expect(factors({ star: 'aswini' }, { star: 'uthiram', pada: 1 }).dina).toBe('does-not-meet');
  expect(factors({ star: 'aswini' }, { star: 'uthiram', pada: 2 }).dina).toBe('meets');
  expect(factors({ star: 'aswini' }, { star: 'uthiram' }).dina).toBe('review');
  expect(factors({ star: 'visakam', pada: 1 }, { star: 'visakam', pada: 4 }).dina).toBe('review');
});

it('resolves signs only when justified and rejects inconsistent inputs', () => {
  expect(factors({ star: 'karthigai' }, { star: 'uthiram' }).rasi).toBe('review');
  expect(factors({ star: 'aswini' }, { star: 'uthiram', pada: 3 }).rasi).toBe('meets');
  expect(() =>
    classicalPorutham({ star: 'karthigai', pada: 1, rasi: 'rishabam' }, { star: 'rohini' }),
  ).toThrow(RangeError);
});

it('applies the common-star split when both signs contain two quarters', () => {
  expect(
    factors({ star: 'mirugasirisham', pada: 3 }, { star: 'mirugasirisham', pada: 2 }).dina,
  ).toBe('mixed');
  expect(
    factors({ star: 'mirugasirisham', pada: 2 }, { star: 'mirugasirisham', pada: 3 }).dina,
  ).toBe('does-not-meet');
});

it('exposes the alternate Deergha threshold and flags possible waivers for review', () => {
  const bride = { star: 'aswini' } as const;
  const groom = { star: 'poosam' } as const;
  const reading = classicalPorutham(bride, groom);
  const alternate = classicalPorutham(bride, groom, { streeDeergha: 'beyond-seventh' });
  expect(reading.factors.find((f) => f.id === 'streeDeergha')?.outcome).toBe('does-not-meet');
  expect(alternate.factors.find((f) => f.id === 'streeDeergha')?.outcome).toBe('meets');
  const sameLord = classicalPorutham(bride, { star: 'kettai' });
  expect(sameLord.waiverReview?.conditions).toContain('same-sign-lord');
  expect(sameLord.waiverReview?.affectedFactors).toContain('vedha');
  expect(sameLord.waiverReview?.outcome).toBe('review');
  expect(sameLord.factors.find((f) => f.id === 'vedha')?.outcome).toBe('does-not-meet');
  const nava = classicalPorutham(bride, { star: 'kettai' }, { waiver: 'nava-any-condition' });
  expect(nava.waiverReview?.outcome).toBe('applies');
  expect(nava.waiverReview?.source).toContain('navapanchangam.com');
  expect(nava.factors).toEqual(sameLord.factors);
});
