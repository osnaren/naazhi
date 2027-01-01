import { LOCALES } from '@naazhi/i18n';
import { defineRouting } from 'next-intl/routing';

/**
 * Every page lives under a locale prefix (/en, /ta) so both languages are indexed separately.
 * The first visit opens in Tamil, whatever the browser asks for. A choice of English is remembered.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: 'ta',
  localePrefix: 'always',
});
