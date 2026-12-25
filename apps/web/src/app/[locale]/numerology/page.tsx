import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { NumerologyTool } from '@/features/numerology/numerology-tool';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata, localizedUrl } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'numerology' });
  return buildMetadata({ locale, path: '/numerology', title: t('title'), description: t('lead') });
}

export default async function NumerologyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numerology' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <CosmosShot shot="calm" />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: t('title'),
          description: t('lead'),
          url: localizedUrl(locale, '/numerology'),
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Any',
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        }}
      />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numerology'), path: '/numerology' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide">
        <NumerologyTool />
      </Container>
    </>
  );
}
