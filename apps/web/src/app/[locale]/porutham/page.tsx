import { LessonDoor } from '@/features/learn/lesson-door';
import { GRAHAS, NAKSHATRAS, RASIS } from '@naazhi/content';
import type { GrahaId, RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { PoruthamWorkbench } from '@/features/porutham/porutham-workbench';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'poruthamPage' });
  return buildMetadata({
    locale,
    path: '/porutham',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function PoruthamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'poruthamPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('porutham'), path: '/porutham' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <PoruthamWorkbench
          locale={locale}
          rasiNames={
            Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)])) as Record<
              RasiId,
              string
            >
          }
          grahaNames={
            Object.fromEntries(GRAHAS.map((g) => [g.id, pick(g.name, locale)])) as Record<
              GrahaId,
              string
            >
          }
          stars={NAKSHATRAS.map((n) => ({ id: n.id, name: pick(n.name, locale) }))}
        />
      </Container>
      <LessonDoor slug="thirumana-porutham" locale={locale} />
    </>
  );
}
