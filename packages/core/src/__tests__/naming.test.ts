// cspell:words pada
import { expect, it } from 'vitest';
import { NAKSHATRA_IDS, PADAS } from '../ids';
import { tamilNamingLetters } from '../naming';
import { division } from '../natal';

it('keeps both readings when publishers differ', () => {
  const { star, pada } = division(10);
  expect(tamilNamingLetters(star, pada)).toMatchObject({
    sameSpelling: false,
    options: [{ letters: 'ல' }, { letters: 'லா' }],
  });
});

it('covers all 108 quarters and preserves 29 differences', () => {
  const readings = NAKSHATRA_IDS.flatMap((star) =>
    PADAS.map((pada) => tamilNamingLetters(star, pada)),
  );
  expect(readings).toHaveLength(108);
  expect(readings.filter((result) => result.sameSpelling)).toHaveLength(79);
  expect(
    readings.every((result) =>
      result.options.every((option) => /[\u0B80-\u0BFF]/u.test(option.letters)),
    ),
  ).toBe(true);
});
