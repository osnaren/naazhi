import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, Container, KuduFrame } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BrassLamp } from '@/components/illustrations/brass-lamp';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { liveTools, TOOLS } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  return buildMetadata({
    locale,
    path: '/tools',
    title: t('title'),
    description: t('lead'),
  });
}

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const live = liveTools();
  const planned = TOOLS.filter((item) => item.status !== 'live');

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />

      <Container size="wide" className="space-y-16 pb-24">
        <section className="space-y-8">
          <AdhishthanaRule numeral="௧" label={t('liveCount', { n: live.length })} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((tool) => (
              <KuduFrame key={tool.id} interactive className="flex flex-col justify-between gap-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <p className="font-mono text-[0.65rem] tracking-[0.18em] text-gold-bright uppercase">
                      {t('phaseBadge', { n: tool.phase })} · {tool.pillar}
                    </p>
                    <h2 className="font-display text-3xl leading-tight text-ink">
                      {pick(tool.title, locale)}
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-soft">
                      {pick(tool.description, locale)}
                    </p>
                  </div>
                  <BrassLamp state="lit" className="h-16 w-12 shrink-0" />
                </div>
                <div>
                  <Link
                    href={tool.href!}
                    className={buttonClasses({ variant: 'primary', size: 'sm' })}
                  >
                    {t('openTool')}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </KuduFrame>
            ))}
          </div>
        </section>

        <section className="space-y-8">
          <AdhishthanaRule numeral="௨" label={t('plannedCount', { n: planned.length })} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {planned.map((tool) => (
              <div
                key={tool.id}
                className="flex items-start justify-between gap-4 border border-line bg-surface/55 p-6"
              >
                <div className="space-y-2">
                  <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted uppercase">
                    {t('phaseBadge', { n: tool.phase })} · {tool.pillar}
                  </p>
                  <h2 className="font-display text-2xl leading-tight text-ink">
                    {pick(tool.title, locale)}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {pick(tool.description, locale)}
                  </p>
                </div>
                <BrassLamp state="waiting" className="h-14 w-10 shrink-0 opacity-70" />
              </div>
            ))}
          </div>
        </section>
      </Container>
    </>
  );
}
