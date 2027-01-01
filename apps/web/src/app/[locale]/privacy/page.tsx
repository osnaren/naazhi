import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacyPage' });
  return buildMetadata({ locale, path: '/privacy', title: t('title'), description: t('lead') });
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'privacyPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const blocks = [
    [t('noAccountsTitle'), t('noAccountsBody')],
    [t('keptTitle'), t('keptBody')],
    [t('countTitle'), t('countBody')],
    [t('faultTitle'), t('faultBody')],
    [t('shareTitle'), t('shareBody')],
  ] as const;

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('privacy'), path: '/privacy' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="prose" className="space-y-9">
        {blocks.map(([title, body]) => (
          <section key={title} className="space-y-2">
            <h2 className="font-display text-2xl text-ink">{title}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{body}</p>
          </section>
        ))}
      </Container>
    </>
  );
}
