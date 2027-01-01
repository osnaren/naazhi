import { LessonDoor } from '@/features/learn/lesson-door';
import { NAKSHATRAS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { DasaWorkbench } from '@/features/dasa/dasa-workbench';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dasaPage' });
  return buildMetadata({
    locale,
    path: '/dasa',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function DasaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'dasaPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('dasa'), path: '/dasa' },
        ])}
      />
      <PageHeader
        title={t('title')}
        lead={t('lead')}
        locale={locale}
        back={{ href: '/tools', label: nav('tools') }}
      />
      <Container size="wide">
        <DasaWorkbench
          locale={locale}
          grahas={grahaCards(locale)}
          stars={NAKSHATRAS.map((n) => ({ id: n.id, name: pick(n.name, locale) }))}
        />
      </Container>
      <LessonDoor slug="dasa-and-peyarchi" locale={locale} />
    </>
  );
}
