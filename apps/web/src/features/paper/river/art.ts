import art from './art.json' with { type: 'json' };

/**
 * Paintings that have arrived. `pnpm --filter @naazhi/web art` writes the list from the files in
 * `docs/prompts/finished`; anything missing is drawn in code instead.
 */
export type PictureShape = 'tall' | 'wide';
export type RiverHour = 'dawn' | 'day' | 'dusk' | 'night';

export interface Cutout {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Where the fingers are in the picture of the woman, 0..1 from the top left. */
  readonly hand?: readonly number[];
}

export interface Painting {
  readonly mask: string;
  readonly hours: Partial<Record<RiverHour, string>>;
  /** Share of the picture above the far bank, and above the stone landing. */
  readonly horizon: number;
  readonly landing: number;
}

export interface Art {
  readonly river: Partial<Record<PictureShape, Painting>>;
  readonly cutouts: Readonly<Record<string, Cutout | undefined>>;
  readonly wall: string | null;
}

export const ART: Art = art;
