import { LessonDoor } from '@/features/learn/lesson-door';
import { GRAHAS, NAKSHATRAS, RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { TodayDashboard } from '@/features/today/today-dashboard';
import '@/features/tools/workbenches.css';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'todayPage' });
  return buildMetadata({
    locale,
    path: '/today',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function TodayPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'todayPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const starNames = Object.fromEntries(NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)]));
  const rasiNames = Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)]));

  const faqs = [
    { q: t('faqs.q1'), a: t('faqs.a1') },
    { q: t('faqs.q2'), a: t('faqs.a2') },
    { q: t('faqs.q3'), a: t('faqs.a3') },
    { q: t('faqs.q4'), a: t('faqs.a4') },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('today'), path: '/today' },
        ])}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide" className="space-y-14">
        <TodayDashboard
          locale={locale}
          grahaNames={Object.fromEntries(GRAHAS.map((g) => [g.id, pick(g.name, locale)]))}
          starNames={starNames}
          rasiNames={rasiNames}
        />

        <section className="alm-ask">
          <h2 className="font-display">{t('faqTitle')}</h2>
          {faqs.map((f) => (
            <details key={f.q} className="tb-fold tb-faq">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </Container>
      <LessonDoor slug="five-limbs-of-panchangam" locale={locale} />
    </>
  );
}
