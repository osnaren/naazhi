import { LESSONS } from '@naazhi/content';
import type { Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { AtlasDoors } from '@/features/learn/atlas-doors';
import { LessonLeaves } from '@/features/learn/lesson-leaves';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return buildMetadata({ locale, path: '/learn', title: t('title'), description: t('lead') });
}

export default async function LearnPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="grid gap-14 pb-20 lg:grid-cols-12">
        <section className="lg:col-span-7" aria-label={t('lessons')}>
          <LessonLeaves lessons={LESSONS} locale={locale} />
        </section>
        <section className="space-y-6 lg:col-span-5">
          <AdhishthanaRule label={t('look')} />
          <AtlasDoors locale={locale} />
        </section>
      </Container>
    </>
  );
}
