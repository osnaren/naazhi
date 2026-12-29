import type { Locale } from '@naazhi/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SITE } from '@/config/site';
import { PaperHome } from '@/features/paper/paper-home';
import { JsonLd, organization } from '@/lib/seo/json-ld';
import { localizedUrl } from '@/lib/seo/metadata';

/** Home is today's sheet. The planets are one page further, at /journey. */
export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: brand('name'),
          alternateName: locale === 'ta' ? SITE.name : SITE.nameTa,
          url: localizedUrl(locale, '/'),
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          description: t('lead'),
          publisher: organization,
        }}
      />
      <PaperHome locale={locale} />
    </>
  );
}
