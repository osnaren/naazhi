import { LessonDoor } from '@/features/learn/lesson-door';
import { NAKSHATRAS, RASIS } from '@naazhi/content';
import type { NakshatraId, RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { JathagamWorkbench } from '@/features/jathagam/jathagam-workbench';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'jathagamPage' });
  return buildMetadata({
    locale,
    path: '/jathagam',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function JathagamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'jathagamPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const rasiNames = Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)])) as Record<
    RasiId,
    string
  >;
  const starNames = Object.fromEntries(
    NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)]),
  ) as Record<NakshatraId, string>;

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('jathagam'), path: '/jathagam' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <JathagamWorkbench
          locale={locale}
          grahas={grahaCards(locale)}
          rasiNames={rasiNames}
          starNames={starNames}
        />
      </Container>
      <LessonDoor slug="varga-divisional-charts" locale={locale} />
    </>
  );
}
