/**
 * Themes are plain CSS variable sets keyed by `data-theme` on <html> (see styles/themes.css).
 * Adding a theme = one block of variables there plus one entry here.
 */
export const THEMES = [
  { id: 'night', scheme: 'dark', swatch: '#05060f', accent: '#e8c27a' },
  { id: 'dawn', scheme: 'light', swatch: '#f6efe2', accent: '#9a6a1a' },
  { id: 'temple', scheme: 'dark', swatch: '#0d0604', accent: '#ffcf5a' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export const DEFAULT_THEME: ThemeId = 'night';
export const THEME_IDS = THEMES.map((t) => t.id) as ThemeId[];
