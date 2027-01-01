import { LOCALES, type Locale } from '@naazhi/i18n';
import { PublicAnalytics } from '@/components/public-analytics';
import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Anek_Tamil, Tiro_Tamil } from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { GroundLayer } from '@/components/layout/ground';
import { PlacesBar } from '@/components/layout/places-bar';
import { HeaderSlot, OffPaper } from '@/components/layout/site-chrome';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { TEXTURES } from '@/components/layout/textures';
import { AppProviders } from '@/components/providers/app-providers';
import { LamplightLayer } from '@/components/shared/lamplight-layer';
import { StageHost } from '@/components/stage/stage-host';
import { SITE } from '@/config/site';
import { routing } from '@/i18n/routing';
import { LETTERS_SCRIPT } from '@/lib/letters';
import { buildMetadata } from '@/lib/seo/metadata';
import '../globals.css';

// Only for verses.
const tiroTamil = Tiro_Tamil({
  subsets: ['tamil'],
  weight: '400',
  variable: '--font-tiro-tamil',
  display: 'swap',
  preload: false,
});
// One family draws both scripts, so Tamil, English and numbers share a weight.
const anek = Anek_Tamil({
  subsets: ['tamil', 'latin'],
  axes: ['wdth'],
  variable: '--font-anek',
  display: 'swap',
});
export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'home' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${brand('name')} · ${brand('tagline')}`, template: `%s · ${brand('name')}` },
    applicationName: brand('name'),
    authors: [{ name: SITE.author }],
    creator: SITE.author,
    category: 'education',
    keywords:
      locale === 'ta'
        ? ['ஜோதிடம்', 'எண் கணிதம்', 'பெயர் எண்', 'நவகிரகம்', 'ராசி', 'நட்சத்திரம்', 'பஞ்சாங்கம்', 'நாழி']
        : [
            'Tamil astrology',
            'josiyam',
            'numerology',
            'name numerology',
            'Chaldean numerology',
            'navagraha',
            'rasi',
            'nakshatra',
            'panchangam',
          ],
    formatDetection: { telephone: false },
    appleWebApp: { capable: true, title: brand('name'), statusBarStyle: 'black-translucent' },
    ...buildMetadata({
      locale,
      path: '/',
      title: `${brand('name')} · ${brand('tagline')}`,
      description: t('lead'),
      absoluteTitle: true,
    }),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${anek.variable} ${tiroTamil.variable}`}
    >
      <head>
        <style>{TEXTURES}</style>
        <script dangerouslySetInnerHTML={{ __html: LETTERS_SCRIPT }} />
      </head>
      <body>
        <NextIntlClientProvider>
          <AppProviders>
            <a
              href="#main"
              className="sr-only z-50 bg-gold px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
              {t('skip')}
            </a>
            <GroundLayer>
              <OffPaper>
                <LamplightLayer />
                <StageHost />
              </OffPaper>
              <HeaderSlot>
                <SiteHeader locale={locale as Locale} />
              </HeaderSlot>
              <main id="main" className="relative z-[1]">
                {children}
              </main>
              <OffPaper>
                <SiteFooter locale={locale as Locale} />
              </OffPaper>
              <PlacesBar />
            </GroundLayer>
          </AppProviders>
        </NextIntlClientProvider>
        <PublicAnalytics />
      </body>
    </html>
  );
}
