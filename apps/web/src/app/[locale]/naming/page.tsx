import { LessonDoor } from '@/features/learn/lesson-door';
import { NAKSHATRAS } from '@naazhi/content';
import type { NakshatraId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { NamingWorkbench } from '@/features/naming/naming-workbench';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'namingPage' });
  return buildMetadata({
    locale,
    path: '/naming',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function NamingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'namingPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('naming'), path: '/naming' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <NamingWorkbench
          starNames={
            Object.fromEntries(NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)])) as Record<
              NakshatraId,
              string
            >
          }
        />
      </Container>
      <LessonDoor slug="rasi-and-nakshatra" locale={locale} />
    </>
  );
}
