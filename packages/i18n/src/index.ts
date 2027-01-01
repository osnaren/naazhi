import type { Locale } from '@naazhi/core';

export * from './numerals';
export { LOCALES, DEFAULT_LOCALE, isLocale, pick, type Locale, type Localized } from '@naazhi/core';

/** Native names for the language switch. */
export const LOCALE_LABELS: Readonly<Record<Locale, { native: string; short: string }>> = {
  en: { native: 'English', short: 'EN' },
  ta: { native: 'தமிழ்', short: 'த' },
};
