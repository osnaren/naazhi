import { NAKSHATRAS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { NamingWorkbench } from '@/features/naming/naming-workbench';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'namingPage' });
  return buildMetadata({ locale, path: '/naming', title: t('title'), description: t('lead') });
}

export default async function NamingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'namingPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
          { name: nav('naming'), path: '/naming' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-20">
        <NamingWorkbench
          locale={locale}
          stars={NAKSHATRAS.map((n) => ({ id: n.id, name: pick(n.name, locale) }))}
        />
      </Container>
    </>
  );
}
