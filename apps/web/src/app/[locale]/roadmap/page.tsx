import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Badge, Card, Container, cn } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { ToolIcon } from '@/components/shared/tool-icon';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { PHASES } from '@/registry/roadmap';
import { TOOLS } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  return buildMetadata({ locale, path: '/roadmap', title: t('title'), description: t('lead') });
}

const TONE = { live: 'gold', building: 'kungumam', planned: 'muted' } as const;

export default async function RoadmapPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <CosmosShot shot="zodiac" />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('roadmap'), path: '/roadmap' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container>
        <ol className="relative space-y-10 border-l border-line pl-8 sm:pl-12">
          {PHASES.map((phase) => (
            <Reveal as="li" key={phase.n} className="relative space-y-5">
              <span
                aria-hidden
                className={cn(
                  'absolute top-2 -left-[2.4rem] size-3 rounded-full ring-4 ring-bg sm:-left-[3.4rem]',
                  phase.status === 'live'
                    ? 'bg-gold shadow-[0_0_20px_var(--nz-glow)]'
                    : phase.status === 'building'
                      ? 'bg-kungumam'
                      : 'bg-muted',
                )}
              />
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs tracking-[0.2em] text-muted uppercase">
                  {t('phase', { n: phase.n })}
                </span>
                <Badge tone={TONE[phase.status]}>{t(`status.${phase.status}`)}</Badge>
              </div>
              <h2 className="font-display text-3xl text-ink sm:text-4xl">
                {pick(phase.title, locale)}
              </h2>
              <p className="max-w-2xl leading-relaxed text-ink-soft">
                {pick(phase.summary, locale)}
              </p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {TOOLS.filter((tool) => tool.phase === phase.n).map((tool) => {
                  const inner = (
                    <Card className="flex items-start gap-4 p-5 sm:p-5" interactive={!!tool.href}>
                      <ToolIcon name={tool.icon} className="mt-0.5 size-6 shrink-0 text-gold" />
                      <span className="space-y-1">
                        <span className="block text-ink">{pick(tool.title, locale)}</span>
                        <span className="block text-sm leading-relaxed text-muted">
                          {pick(tool.description, locale)}
                        </span>
                      </span>
                    </Card>
                  );
                  return (
                    <li key={tool.id}>
                      {tool.href ? (
                        <Link href={tool.href} className="block rounded-3xl">
                          {inner}
                        </Link>
                      ) : (
                        inner
                      )}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </ol>
      </Container>
    </>
  );
}
