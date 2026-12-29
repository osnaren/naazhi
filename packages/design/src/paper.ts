import { contrast, mixHex } from './color';

/** One sheet of coloured paper and what is printed on it. */
export interface Paper {
  readonly ground: string;
  readonly ink: string;
}

export interface NamedPaper extends Paper {
  /** What the pigment is taken from. */
  readonly name: { readonly en: string; readonly ta: string };
}

/** A pigment for each weekday, Sunday first. Never change one without running the contrast tests. */
export const PAPERS: readonly NamedPaper[] = [
  { name: { en: 'Hibiscus', ta: 'செம்பருத்தி' }, ground: '#EA5B33', ink: '#1F0400' },
  { name: { en: 'Pearl', ta: 'முத்து' }, ground: '#D5DEDF', ink: '#10233A' },
  { name: { en: 'Pomegranate', ta: 'மாதுளை' }, ground: '#A3203A', ink: '#FFEADF' },
  { name: { en: 'Banana leaf', ta: 'வாழை இலை' }, ground: '#4BAE78', ink: '#04231A' },
  { name: { en: 'Turmeric', ta: 'மஞ்சள்' }, ground: '#F0B323', ink: '#2C1700' },
  { name: { en: 'Lotus', ta: 'தாமரை' }, ground: '#F2AEBC', ink: '#47081F' },
  { name: { en: 'Jamun', ta: 'நாவல்' }, ground: '#3A3A84', ink: '#F1EAFF' },
];

export const paperFor = (weekday: number): NamedPaper => PAPERS[((weekday % 7) + 7) % 7]!;

/** Lamp light seen through a cut in the paper, and the ink that sits on it. */
export const LAMP = { light: '#FFD578', deep: '#FFB63D', core: '#FFF3C9', ink: '#331400' } as const;

/** Rice flour, red oxide floor, palm leaf: the other three materials of the house. */
export const HOUSE = {
  flour: '#F5EFE0',
  floor: '#8E2F21',
  floorDeep: '#6F2014',
  leaf: '#ECD9AD',
  leafInk: '#2A1808',
} as const;

/** The seven colours a surface needs, worked out from its paper. */
export interface PaperTones {
  readonly ground: string;
  readonly ink: string;
  /** Second voice. Still passes AA on the ground. */
  readonly soft: string;
  /** Rahu Kalam: always the darkest thing on the sheet, also when the words are pale. */
  readonly slab: string;
  readonly onSlab: string;
  /** The same paper with the colour gone out of it, while Rahu Kalam lasts. */
  readonly quiet: string;
  /** The pale line where a cut catches the light. */
  readonly edge: string;
}

export function tonesOf({ ground, ink }: Paper): PaperTones {
  const paleInk = contrast(ink, '#000000') > contrast(ink, '#ffffff');
  return {
    ground,
    ink,
    soft: mixHex(ink, ground, 0.12),
    slab: paleInk ? mixHex(ground, '#050106', 0.86) : ink,
    onSlab: mixHex(ground, '#ffffff', 0.66),
    quiet: paleInk ? mixHex(ground, '#5f5a63', 0.52) : mixHex(ground, '#a9a6a8', 0.56),
    edge: mixHex(ground, '#ffffff', 0.4),
  };
}
