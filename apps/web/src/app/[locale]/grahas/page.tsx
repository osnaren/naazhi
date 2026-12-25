import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { GrahaIndex } from '@/features/home/graha-index';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'grahas' });
  return buildMetadata({ locale, path: '/grahas', title: t('title'), description: t('lead') });
}

export default async function GrahasPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const home = await getTranslations({ locale, namespace: 'home' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <GrahaIndex
          grahas={grahaCards(locale)}
          shadowLabel={home('shadow')}
          readMore={t('readMore')}
        />
      </Container>
    </>
  );
}
