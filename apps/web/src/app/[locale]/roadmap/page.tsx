import { PHASES } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { TOOLS } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  return buildMetadata({ locale, path: '/roadmap', title: t('title'), description: t('lead') });
}

export default async function RoadmapPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('roadmap'), path: '/roadmap' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <ol className="nz-path">
          {PHASES.map((phase) => (
            <li key={phase.n} data-status={phase.status}>
              <p>{t(`status.${phase.status}`)}</p>
              <h2 className="font-display">{pick(phase.title, locale)}</h2>
              <p>{pick(phase.summary, locale)}</p>
              <ul>
                {TOOLS.filter((tool) => tool.phase === phase.n).map((tool) => (
                  <li key={tool.id}>
                    {tool.href ? (
                      <Link href={tool.href}>{pick(tool.title, locale)}</Link>
                    ) : (
                      <strong>{pick(tool.title, locale)}</strong>
                    )}{' '}
                    {pick(tool.description, locale)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
