import type { Locale } from '@naazhi/core';
import en from '../messages/en.json';
import ta from '../messages/ta.json';

/**
 * The message shape every locale must provide, taken from `messages/en.json`. A key missing
 * from another language's file is a type error; the tests also catch extra keys.
 */
export type Messages = typeof en;

/**
 * Every word of the site in every language. Import it on the server only: it stands apart from the
 * rest of the package so that no phone downloads both languages to read one.
 */
export const MESSAGES: Readonly<Record<Locale, Messages>> = { en, ta };
