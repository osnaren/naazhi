import { LessonDoor } from '@/features/learn/lesson-door';
import { TAMIL_MONTHS } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { Month } from '@/features/calendar/month';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'calendarPage' });
  return buildMetadata({ locale, path: '/calendar', title: t('title'), description: t('lead') });
}

export default async function CalendarPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'calendarPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('calendar'), path: '/calendar' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="space-y-20 pb-20">
        <Month locale={locale} />
        <section className="space-y-6">
          <AdhishthanaRule label={t('months')} />
          <p className="max-w-2xl text-lg text-ink-soft">{t('monthsBody')}</p>
          <ol className="cal-year">
            {TAMIL_MONTHS.map((m) => (
              <li key={m.id}>
                <Link href={`/rasis/${m.rasi}`}>
                  <i>{m.index}</i>
                  <b>{pick(m.name, locale)}</b>
                  <small>{pick(m.gregorianSpan, locale)}</small>
                  <span>{pick(m.highlight, locale)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </Container>
      <LessonDoor slug="sixty-tamil-years-and-seasons" locale={locale} />
    </>
  );
}
