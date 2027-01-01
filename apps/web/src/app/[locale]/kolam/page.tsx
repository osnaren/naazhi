import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { KolamStudio } from '@/features/kolam/kolam-studio';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'kolamPage' });
  return buildMetadata({
    locale,
    path: '/kolam',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function KolamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'kolamPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('kolam'), path: '/kolam' },
        ])}
      />
      <PageHeader
        plain
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <Suspense fallback={<div className="min-h-[150svh]" aria-busy />}>
          <KolamStudio locale={locale} />
        </Suspense>
      </Container>
    </>
  );
}
