import type { Locale } from '@naazhi/i18n';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Flight } from '@/features/journey/flight';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'journey' });
  return buildMetadata({
    locale,
    path: '/journey',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function JourneyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const nav = await getTranslations({ locale, namespace: 'nav' });
  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('journey'), path: '/journey' },
        ])}
      />
      <Flight grahas={grahaCards(locale)} />
    </>
  );
}
