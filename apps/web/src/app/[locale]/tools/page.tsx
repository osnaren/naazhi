import { NAKSHATRAS, RASIS } from '@naazhi/content';
import type { NakshatraId, RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { BirthLeaf } from '@/features/birth/birth-leaf';
import { ToolsOnTheFloor } from '@/features/tools/objects';
import { ToolsHashRedirect } from '@/features/tools/tools-hash-redirect';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { instrumentTools } from '@/registry/tools';
import '@/features/tools/workbenches.css';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  return buildMetadata({
    locale,
    path: '/tools',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** Which tools lie together. One that isn't named here joins the last group, so none goes missing. */
const FROM_A_BIRTH = ['jathagam', 'dasa-cycle', 'porutham', 'baby-names', 'star-dates'];
const FOR_A_DAY = ['today', 'muhurtham'];

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const all = instrumentTools();
  const live = all.flatMap((tool) =>
    tool.status === 'live' && tool.href
      ? {
          id: tool.id,
          href: tool.href,
          title: pick(tool.title, locale),
          line: pick(tool.description, locale),
        }
      : [],
  );
  const inOrder = (ids: readonly string[]) =>
    ids.flatMap((id) => live.find((tool) => tool.id === id) ?? []);
  const planned = all.filter((tool) => tool.status !== 'live');

  return (
    <>
      <ToolsHashRedirect />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="tb">
        <ToolsOnTheFloor
          locale={locale}
          names={{
            rasis: Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)])) as Record<
              RasiId,
              string
            >,
            stars: Object.fromEntries(
              NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)]),
            ) as Record<NakshatraId, string>,
          }}
          groups={[
            {
              title: t('birth'),
              before: (
                <div className="mt-4 mb-7">
                  <BirthLeaf note={t('leafNote')} />
                </div>
              ),
              tools: inOrder(FROM_A_BIRTH),
            },
            { title: t('day'), tools: inOrder(FOR_A_DAY) },
            {
              title: t('hand'),
              tools: live.filter((x) => ![...FROM_A_BIRTH, ...FOR_A_DAY].includes(x.id)),
            },
          ]}
        />

        <section>
          <h2 className="tb-h">{t('planned')}</h2>
          <ul>
            {planned.map((tool) => (
              <li key={tool.id} className="mt-2">
                <b className="text-[1.2rem]">{pick(tool.title, locale)}</b>
                <p className="tb-note !mt-0">{pick(tool.description, locale)}</p>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
