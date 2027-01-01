import { LessonDoor } from '@/features/learn/lesson-door';
import { RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { LagnamBoard } from '@/features/tools/lagnam-board';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'lagnamPage' });
  return buildMetadata({
    locale,
    path: '/lagnam',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function LagnamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'lagnamPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('lagnam'), path: '/lagnam' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <LagnamBoard
          locale={locale}
          rasis={RASIS.map((r) => ({ id: r.id, name: pick(r.name, locale) }))}
        />
      </Container>
      <LessonDoor slug="the-twelve-bhavas" locale={locale} />
    </>
  );
}
