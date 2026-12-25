import { getGraha, NUMBERS } from '@naazhi/content';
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
  const t = await getTranslations({ locale, namespace: 'numbers' });
  return buildMetadata({ locale, path: '/numbers', title: t('title'), description: t('lead') });
}

export default async function NumbersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numbers' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <CosmosShot shot="grahas" />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numbers'), path: '/numbers' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide">
        <Reveal stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NUMBERS.map((n) => {
            const graha = getGraha(n.graha);
            return (
              <li key={n.n}>
                <Link href={`/numbers/${n.n}`} className="group block h-full rounded-3xl">
                  <Card interactive className="flex h-full items-start gap-6">
                    <span className="font-display text-7xl leading-none font-light text-gold tabular-nums">
                      {n.n}
                    </span>
                    <span className="space-y-2">
                      <span className="block font-display text-2xl text-ink">
                        {pick(n.title, locale)}
                      </span>
                      <span className="flex items-center gap-2 text-sm text-muted">
                        <span className="glyph" style={{ color: graha.visual.glow }}>
                          {graha.glyph}
                        </span>
                        {pick(graha.name, locale)}
                      </span>
                      <span className="block text-sm leading-relaxed text-ink-soft">
                        {pick(n.summary, locale)}
                      </span>
                    </span>
                  </Card>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </Container>
    </>
  );
}
