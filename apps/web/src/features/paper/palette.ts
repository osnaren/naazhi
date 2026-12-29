export interface Paper {
  readonly ground: string;
  readonly ink: string;
}

/** One pigment for each weekday, Sunday first. The ink is chosen to pass on its own paper. */
export const PAPERS: readonly Paper[] = [
  { ground: '#E8562F', ink: '#260500' }, // hibiscus
  { ground: '#D5DEDF', ink: '#10233A' }, // pearl
  { ground: '#A3203A', ink: '#FFEADF' }, // pomegranate
  { ground: '#4BAE78', ink: '#04231A' }, // banana leaf
  { ground: '#F0B323', ink: '#2C1700' }, // turmeric
  { ground: '#F2AEBC', ink: '#47081F' }, // lotus
  { ground: '#2B2B60', ink: '#F1EAFF' }, // jamun
];

const light = (hex: string) =>
  parseInt(hex.slice(1, 3), 16) * 0.3 +
    parseInt(hex.slice(3, 5), 16) * 0.59 +
    parseInt(hex.slice(5, 7), 16) * 0.11 >
  128;

/** Rahu Kalam is always the darkest thing on the sheet, also when the words are pale. */
export const slabOf = ({ ground, ink }: Paper): string =>
  light(ink) ? `color-mix(in oklab, ${ground} 26%, #070208)` : ink;

export const paperFor = (weekday: number): Paper => PAPERS[((weekday % 7) + 7) % 7]!;
