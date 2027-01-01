import { NAKSHATRAS } from '@naazhi/content';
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
    title: t('title'),
    description: t('lead'),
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
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-20">
        <StarDatesFinder
          locale={locale}
          stars={NAKSHATRAS.map((n, index) => ({ id: n.id, index, name: pick(n.name, locale) }))}
        />
      </Container>
    </>
  );
}
