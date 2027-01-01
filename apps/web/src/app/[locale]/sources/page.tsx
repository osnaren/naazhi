import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { SITE } from '@/config/site';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'sourcesPage' });
  return buildMetadata({ locale, path: '/sources', title: t('title'), description: t('lead') });
}

export default async function SourcesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'sourcesPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const blocks = [
    [t('astronomyTitle'), t('astronomyBody')],
    [t('traditionTitle'), t('traditionBody')],
    [t('dasaTitle'), t('dasaBody')],
    [t('correctionTitle'), t('correctionBody')],
  ] as const;

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('sources'), path: '/sources' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="prose" className="space-y-10 pb-20">
        {blocks.map(([title, body]) => (
          <section key={title} className="space-y-2 border-t border-line pt-6">
            <h2 className="font-display text-2xl text-ink">{title}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{body}</p>
          </section>
        ))}
        <p className="text-sm text-ink-soft">
          <a
            href={`${SITE.repo}/issues`}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-gold-bright underline underline-offset-4"
          >
            {SITE.repo}/issues
          </a>
        </p>
      </Container>
    </>
  );
}
