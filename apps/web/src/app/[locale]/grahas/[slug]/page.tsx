import { findGraha, getGraha, getNakshatra, getRasi, GRAHAS } from '@naazhi/content';
import { GRAHA_IDS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { buttonClasses, Card, Container, OrnamentRule } from '@naazhi/ui';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => GRAHA_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const graha = findGraha(slug);
  if (!graha) return {};
  const name = pick(graha.name, locale);
  const title =
    locale === 'en'
      ? `${name} (${graha.transliteration}): ${pick(graha.epithet, locale)}`
      : `${name}: ${pick(graha.epithet, locale)}`;
  return buildMetadata({
    locale,
    path: `/grahas/${slug}`,
    title,
    description: pick(graha.summary, locale),
    type: 'article',
  });
}

export default async function GrahaPage({ params }: Props) {
  const { locale, slug } = await params;
  const graha = findGraha(slug);
  if (!graha) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const index = GRAHAS.findIndex((g) => g.id === graha.id);
  const prev = GRAHAS[(index + GRAHAS.length - 1) % GRAHAS.length]!;
  const next = GRAHAS[(index + 1) % GRAHAS.length]!;
  const name = pick(graha.name, locale);
  const rasiNames = (ids: readonly string[]) =>
    ids.length
      ? ids.map((id) => pick(getRasi(id as Parameters<typeof getRasi>[0]).name, locale)).join(', ')
      : t('none');

  const facts: [string, string][] = [
    [t('number'), String(graha.number)],
    ...(graha.weekday ? [[t('weekday'), pick(graha.weekday, locale)] as [string, string]] : []),
    [t('colour'), pick(graha.colour, locale)],
    [t('gem'), pick(graha.gem, locale)],
    [t('metal'), pick(graha.metal, locale)],
    [t('grain'), pick(graha.grain, locale)],
    [t('direction'), pick(graha.direction, locale)],
    [t('deity'), pick(graha.deity, locale)],
    [t('nature'), pick(graha.nature, locale)],
    [t('owns'), rasiNames(graha.owns)],
    [t('exalted'), rasiNames(graha.exalted ? [graha.exalted] : [])],
    [t('debilitated'), rasiNames(graha.debilitated ? [graha.debilitated] : [])],
    [t('dasa'), t('years', { n: graha.dasaYears })],
  ];

  return (
    <>
      <CosmosShot shot="close" focus={graha.id} />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
          { name, path: `/grahas/${graha.id}` },
        ])}
      />
      <PageHeader
        eyebrow={`${t('eyebrow')} · ${graha.sanskrit}`}
        title={locale === 'en' ? `${name}, ${graha.transliteration}` : name}
        lead={pick(graha.summary, locale)}
        locale={locale}
      >
        <p className="font-display text-2xl text-gold">
          <span className="glyph mr-3" style={{ color: graha.visual.glow }}>
            {graha.glyph}
          </span>
          {pick(graha.epithet, locale)}
        </p>
      </PageHeader>

      <Container className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          <Reveal className="space-y-5">
            {pick(graha.story, locale).map((p, i) => (
              <p key={i} className="text-lg leading-relaxed text-pretty text-ink-soft">
                {p}
              </p>
            ))}
          </Reveal>
          <Reveal>
            <Card className="space-y-4">
              <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('signifies')}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {pick(graha.signifies, locale).map((s) => (
                  <li key={s} className="flex gap-3 text-ink-soft">
                    <span className="text-gold">✦</span>
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>
          <Reveal>
            <Card className="space-y-4">
              <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('nakshatras')}</h2>
              <ul className="flex flex-wrap gap-3">
                {graha.nakshatras.map((id) => (
                  <li
                    key={id}
                    className="rounded-full border border-line px-4 py-1.5 font-display text-lg text-ink"
                  >
                    {pick(getNakshatra(id).name, locale)}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>
          <Reveal>
            <Card className="space-y-3 border-gold/30">
              <h2 className="flex items-center gap-2 text-xs tracking-[0.2em] text-gold uppercase">
                <MapPin className="size-4" aria-hidden /> {t('temple')}
              </h2>
              <p className="font-display text-2xl text-ink">{pick(graha.temple.name, locale)}</p>
              <p className="text-sm text-muted">{pick(graha.temple.place, locale)}</p>
              <p className="leading-relaxed text-ink-soft">{pick(graha.temple.note, locale)}</p>
            </Card>
          </Reveal>
        </div>
        <aside>
          <Card className="sticky top-28 space-y-4">
            <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('facts')}</h2>
            <dl className="divide-y divide-line">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-2.5 text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={`/numbers/${graha.number}`}
              className={buttonClasses({ variant: 'outline', size: 'sm', className: 'w-full' })}
            >
              {getGraha(graha.id).number} · {nav('numbers')}
            </Link>
          </Card>
        </aside>
      </Container>

      <Container className="mt-20 space-y-10">
        <OrnamentRule />
        <nav className="flex items-center justify-between gap-4">
          <Link href={`/grahas/${prev.id}`} className={buttonClasses({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" aria-hidden /> {pick(prev.name, locale)}
          </Link>
          <Link href="/grahas" className="hidden text-sm text-muted hover:text-gold sm:block">
            {t('all')}
          </Link>
          <Link href={`/grahas/${next.id}`} className={buttonClasses({ variant: 'ghost' })}>
            {pick(next.name, locale)} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </nav>
      </Container>
    </>
  );
}
