import { LessonDoor } from '@/features/learn/lesson-door';
import { NAKSHATRAS } from '@naazhi/content';
import type { NakshatraId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { StarDatesFinder } from '@/features/calendar/star-dates-finder';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'starDatesPage' });
  return buildMetadata({
    locale,
    path: '/calendar/star-dates',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function StarDatesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'starDatesPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('calendar'), path: '/calendar' },
          { name: nav('starDates'), path: '/calendar/star-dates' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/calendar', label: nav('calendar') }}
      />
      <Container size="wide">
        <StarDatesFinder
          locale={locale}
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
