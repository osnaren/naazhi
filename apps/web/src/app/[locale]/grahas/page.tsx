import { GRAHAS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Card, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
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

  return (
    <>
      <CosmosShot shot="grahas" />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide">
        <Reveal stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GRAHAS.map((g) => (
            <li key={g.id}>
              <Link href={`/grahas/${g.id}`} className="group block h-full rounded-3xl">
                <Card interactive className="relative h-full space-y-5 overflow-hidden">
                  <span
                    aria-hidden
                    className="absolute -top-16 -right-16 size-48 rounded-full opacity-40 blur-2xl transition-opacity duration-700 group-hover:opacity-70"
                    style={{ background: g.visual.glow }}
                  />
                  <span className="relative flex items-center justify-between">
                    <span className="glyph text-4xl" style={{ color: g.visual.glow }}>
                      {g.glyph}
                    </span>
                    <span className="font-display text-sm text-muted">{g.number}</span>
                  </span>
                  <span className="relative block space-y-1">
                    <span className="block font-display text-3xl text-ink">
                      {pick(g.name, locale)}
                    </span>
                    <span className="block text-sm text-gold">{pick(g.epithet, locale)}</span>
                  </span>
                  <span className="relative block text-sm leading-relaxed text-ink-soft">
                    {pick(g.summary, locale)}
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </Reveal>
      </Container>
    </>
  );
}
