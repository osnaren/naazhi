// cspell:words Jothida Ragasiyam Astrosimply pada
import type { NakshatraId, Pada } from './ids';

export const NAMING_SOURCES = {
  jothidaRagasiyam: 'https://www.jothidaragasiyam.com/ta/baby-names',
  astrosimply: 'https://astrosimply.com/ta/blog/baby-name-by-nakshatra-letters/',
} as const;

type SourceId = keyof typeof NAMING_SOURCES;
type Quarters = readonly [string, string, string, string];
const tamilLetters: Readonly<Record<NakshatraId, Readonly<Record<SourceId, Quarters>>>> = {
  aswini: { jothidaRagasiyam: ['சு', 'சே', 'சோ', 'ல'], astrosimply: ['சு', 'சே', 'சோ', 'லா'] },
  bharani: { jothidaRagasiyam: ['லி', 'லு', 'லெ', 'லோ'], astrosimply: ['லி', 'லு', 'லே', 'லோ'] },
  karthigai: { jothidaRagasiyam: ['அ', 'இ', 'உ', 'எ'], astrosimply: ['அ', 'இ', 'உ', 'ஏ'] },
  rohini: { jothidaRagasiyam: ['ஓ', 'வா', 'வி', 'வூ'], astrosimply: ['ஓ', 'வா', 'வி', 'வு'] },
  mirugasirisham: {
    jothidaRagasiyam: ['வெ', 'வோ', 'க', 'கி'],
    astrosimply: ['வே', 'வோ', 'கா', 'கி'],
  },
  thiruvathirai: { jothidaRagasiyam: ['கு', 'க', 'ங', 'ச'], astrosimply: ['கு', 'க', 'ங', 'ச'] },
  punarpoosam: {
    jothidaRagasiyam: ['கே', 'கோ', 'ஹா', 'ஹி'],
    astrosimply: ['கே', 'கோ', 'ஹா', 'ஹி'],
  },
  poosam: { jothidaRagasiyam: ['ஹு', 'ஹே', 'ஹோ', 'த'], astrosimply: ['ஹு', 'ஹே', 'ஹோ', 'டா'] },
  ayilyam: { jothidaRagasiyam: ['டி', 'டு', 'டே', 'டோ'], astrosimply: ['டி', 'டு', 'டே', 'டோ'] },
  magam: { jothidaRagasiyam: ['மா', 'மி', 'மு', 'மே'], astrosimply: ['மா', 'மி', 'மு', 'மே'] },
  pooram: { jothidaRagasiyam: ['மோ', 'தா', 'தி', 'து'], astrosimply: ['மோ', 'டா', 'டி', 'டு'] },
  uthiram: { jothidaRagasiyam: ['தே', 'தோ', 'பா', 'பி'], astrosimply: ['டே', 'டோ', 'பா', 'பி'] },
  hastham: { jothidaRagasiyam: ['பு', 'ஷ', 'ண', 'த'], astrosimply: ['பு', 'ஷ', 'ண', 'ட'] },
  chithirai: { jothidaRagasiyam: ['பே', 'போ', 'ரா', 'ரி'], astrosimply: ['பே', 'போ', 'ரா', 'ரி'] },
  swathi: { jothidaRagasiyam: ['ரு', 'ரெ', 'ரோ', 'த'], astrosimply: ['ரு', 'ரே', 'ரோ', 'தா'] },
  visakam: { jothidaRagasiyam: ['தி', 'து', 'தே', 'தோ'], astrosimply: ['தி', 'து', 'தே', 'தோ'] },
  anusham: { jothidaRagasiyam: ['நா', 'நி', 'நு', 'நே'], astrosimply: ['நா', 'நி', 'நு', 'நே'] },
  kettai: { jothidaRagasiyam: ['நோ', 'யா', 'யி', 'யு'], astrosimply: ['நோ', 'யா', 'யி', 'யு'] },
  moolam: { jothidaRagasiyam: ['யே', 'யோ', 'ப', 'பி'], astrosimply: ['யே', 'யோ', 'பா', 'பி'] },
  pooradam: { jothidaRagasiyam: ['பூ', 'தா', 'ஃபா', 'தா'], astrosimply: ['பு', 'தா', 'பா', 'டா'] },
  uthiradam: { jothidaRagasiyam: ['பே', 'போ', 'ஜா', 'ஜி'], astrosimply: ['பே', 'போ', 'ஜா', 'ஜி'] },
  thiruvonam: { jothidaRagasiyam: ['ஜு', 'ஜே', 'ஜோ', 'க'], astrosimply: ['கி', 'கு', 'கே', 'கோ'] },
  avittam: { jothidaRagasiyam: ['க', 'கி', 'கு', 'கே'], astrosimply: ['கா', 'கி', 'கு', 'கே'] },
  sadhayam: { jothidaRagasiyam: ['கோ', 'ஸ', 'ஸி', 'ஸு'], astrosimply: ['கோ', 'ஸா', 'ஸி', 'ஸு'] },
  poorattathi: { jothidaRagasiyam: ['ஸே', 'ஸோ', 'த', 'தி'], astrosimply: ['ஸே', 'ஸோ', 'தா', 'தி'] },
  uthirattathi: { jothidaRagasiyam: ['தூ', 'த', 'ஜ', 'த்ரா'], astrosimply: ['து', 'த', 'ஜ', 'ஞ'] },
  revathi: { jothidaRagasiyam: ['தே', 'தோ', 'ச', 'சி'], astrosimply: ['தே', 'தோ', 'சா', 'சி'] },
};

/** Return both published Tamil forms with attribution, preserving any spelling differences. */
export function tamilNamingLetters(star: NakshatraId, pada: Pada) {
  if (!Object.hasOwn(tamilLetters, star) || !Number.isInteger(pada) || pada < 1 || pada > 4) {
    throw new RangeError('Unknown nakshatra or pada');
  }
  const row = tamilLetters[star];
  const sources = Object.keys(NAMING_SOURCES) as SourceId[];
  const options = sources.map((id) => ({
    id,
    source: NAMING_SOURCES[id],
    letters: row[id][pada - 1]!,
  }));
  return { star, pada, sameSpelling: options[0]!.letters === options[1]!.letters, options };
}
