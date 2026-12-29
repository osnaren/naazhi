import { RASIS } from '@naazhi/content';
import { VIMSHOTTARI_DASA } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container, GRAHA_WORLDS } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/shared/page-header';
import { DasaRuler } from '@/features/tools/dasa-ruler';
import { LagnamBoard } from '@/features/tools/lagnam-board';
import { ChartBoard, CountingSlate, DasaRod, WaterClock } from '@/features/tools/objects';
import { Link } from '@/i18n/navigation';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { instrumentTools } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  return buildMetadata({ locale, path: '/tools', title: t('title'), description: t('lead') });
}

/** What each tool looks like on the floor. A tool with no drawing is not shown as ready. */
const objectFor = (id: string, locale: Locale): ReactNode => {
  if (id === 'today') return <WaterClock />;
  if (id === 'numerology') return <CountingSlate letter={locale === 'ta' ? 'மு' : 'M'} />;
  if (id === 'lagnam') return <ChartBoard />;
  if (id === 'dasa-cycle')
    return (
      <DasaRod
        parts={VIMSHOTTARI_DASA.map((d) => ({
          years: d.years,
          colour: GRAHA_WORLDS[d.graha].accent,
        }))}
      />
    );
  return null;
};

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const tools = instrumentTools();
  const live = tools.filter((tool) => tool.status === 'live' && tool.href);
  const planned = tools.filter((tool) => tool.status !== 'live');

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="space-y-20 pb-20">
        <ul className="nz-floor-tools">
          {live.map((tool) => (
            <li key={tool.id}>
              <Link href={tool.href!}>
                {objectFor(tool.id, locale)}
                <span>
                  <b>{pick(tool.title, locale)}</b>
                  <small>{pick(tool.description, locale)}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div id="lagnam" className="scroll-mt-6">
          <LagnamBoard
            locale={locale}
            rasis={RASIS.map((r) => ({
              id: r.id,
              name: pick(r.name, locale),
              alt: locale === 'ta' ? r.name.en : r.name.ta,
            }))}
          />
        </div>
        <div id="dasa" className="scroll-mt-6">
          <DasaRuler locale={locale} grahas={grahaCards(locale)} />
        </div>

        <section className="space-y-6">
          <AdhishthanaRule label={t('planned')} />
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {planned.map((tool) => (
              <li key={tool.id} className="border-t border-line py-4">
                <h3 className="text-lg font-semibold text-ink">{pick(tool.title, locale)}</h3>
                <p className="text-sm text-ink-soft">{pick(tool.description, locale)}</p>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
