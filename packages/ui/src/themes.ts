/**
 * The light of the house. `system` follows the phone. Which colours a page has depends on the
 * ground it stands on; see `GROUND_TONES` in @naazhi/design.
 */
export const LIGHTS = ['system', 'light', 'dark'] as const;
export type LightChoice = (typeof LIGHTS)[number];
/** What next-themes writes to `data-theme`. */
export const LIGHT_VALUES = { light: 'day', dark: 'lamp' } as const;
