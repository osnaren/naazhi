import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Badge, Card, Container, Eyebrow, Heading, cn } from '@naazhi/ui';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { ToolIcon } from '@/components/shared/tool-icon';
import { Link } from '@/i18n/navigation';
import { TOOLS } from '@/registry/tools';

/** Every tool from the registry: live ones open, planned ones show their phase. */
export async function ToolsGrid({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home.tools' });
  const r = await getTranslations({ locale, namespace: 'roadmap' });
  const tools = [...TOOLS].sort(
    (a, b) => Number(b.status === 'live') - Number(a.status === 'live') || a.phase - b.phase,
  );

  return (
    <section data-shot="calm" className="relative py-24">
      <Container size="wide" className="space-y-12">
        <div className="space-y-5">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <Heading size="xl">{t('title')}</Heading>
        </div>
        <Reveal stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const live = tool.status === 'live' && tool.href;
            const body = (
              <>
                <span className="flex items-start justify-between gap-4">
                  <ToolIcon
                    name={tool.icon}
                    className={cn('size-7', live ? 'text-gold' : 'text-muted')}
                  />
                  {live ? (
                    <Badge>{t('live')}</Badge>
                  ) : (
                    <Badge tone="muted">{r('phase', { n: tool.phase })}</Badge>
                  )}
                </span>
                <span className="mt-8 block space-y-2">
                  <span className="flex items-center gap-2 font-display text-2xl text-ink">
                    {pick(tool.title, locale)}
                    {live && (
                      <ArrowUpRight
                        className="size-5 text-gold opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span className="block text-sm leading-relaxed text-ink-soft">
                    {pick(tool.description, locale)}
                  </span>
                </span>
              </>
            );
            return live ? (
              <Link key={tool.id} href={tool.href!} className="group block rounded-3xl">
                <Card interactive className="h-full">
                  {body}
                </Card>
              </Link>
            ) : (
              <Card
                key={tool.id}
                className="opacity-75"
                aria-label={`${pick(tool.title, locale)}, ${t('soon')}`}
              >
                {body}
              </Card>
            );
          })}
        </Reveal>
      </Container>
    </section>
  );
}
