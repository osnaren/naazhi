import type { Locale } from '@naazhi/core';
import { en, type Messages } from './messages/en';
import { ta } from './messages/ta';

export type { Messages };
export * from './numerals';
export { LOCALES, DEFAULT_LOCALE, isLocale, pick, type Locale, type Localized } from '@naazhi/core';

export const MESSAGES: Readonly<Record<Locale, Messages>> = { en, ta };

/** Native names for the language switch. */
export const LOCALE_LABELS: Readonly<Record<Locale, { native: string; short: string }>> = {
  en: { native: 'English', short: 'EN' },
  ta: { native: 'தமிழ்', short: 'த' },
};
