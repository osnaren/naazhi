import { LOCALES, type Locale } from '@naazhi/i18n';
import type { Metadata } from 'next';
import { LESSONS } from '@naazhi/content';
import { OG_LOCALE, SITE } from '@/config/site';
import CARDS from './cards.json';

export interface PageSeo {
  locale: Locale;
  /** Path without locale, starting with "/" ("/" for home). */
  path: string;
  title: string;
  description: string;
  /** Use the title as-is, without the " · Naazhi" suffix. */
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
}

export function localizedUrl(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return `${SITE.url}/${locale}${clean}`;
}

/** Canonical URL plus hreflang alternates for every locale, with Tamil as x-default. */
export function alternates(path: string): NonNullable<Metadata['alternates']> {
  const languages: Record<string, string> = Object.fromEntries(
    LOCALES.map((l) => [l === 'ta' ? 'ta-IN' : 'en-IN', localizedUrl(l, path)]),
  );
  languages['x-default'] = localizedUrl('ta', path);
  return { languages };
}

const printed = new Set([...CARDS, ...LESSONS.map((l) => `/learn/${l.slug}`)]);

/** The card of a page, or of the nearest page above it that has one. */
export function cardOf(locale: Locale, path: string): string {
  let at = path;
  while (at && !printed.has(at)) at = at.slice(0, at.lastIndexOf('/'));
  return `/cards/${locale}/${at.slice(1).replaceAll('/', '-') || 'home'}.jpg`;
}

/**
 * One call per page builds title, description, canonical, hreflang, OpenGraph and Twitter tags.
 * The picture is the page's own card (`pnpm cards`), or that of the page above it. A planet or a
 * number draws its own in an opengraph-image file, which wins over the one set here.
 */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle,
  type = 'website',
}: PageSeo): Metadata {
  const url = localizedUrl(locale, path);
  const images = [{ url: cardOf(locale, path), width: 1200, height: 630, alt: title }];
  return {
    metadataBase: new URL(SITE.url),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, ...alternates(path) },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: locale === 'ta' ? SITE.nameTa : SITE.name,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
