import { GANA_LABEL, getGraha, getRasi, NAKSHATRAS } from '@naazhi/content';
import { NAKSHATRA_IDS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Container, GRAHA_WORLDS, cn, HEADING_SIZES } from '@naazhi/ui';
import type { Metadata } from 'next';
import { Fragment } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Crumb, Facts, Neighbours } from '@/components/shared/atlas-parts';
import '@/features/atlas/atlas.css';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => NAKSHATRA_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const star = NAKSHATRAS.find((n) => n.id === slug);
  if (!star) return {};
  const name = pick(star.name, locale);
  const title =
    locale === 'en' ? `${name} (${star.sanskrit}) · Tamil Nakshatra` : `${name} நட்சத்திரம்`;
  return buildMetadata({
    locale,
    path: `/nakshatras/${slug}`,
    title,
    description: pick(star.summary, locale),
    type: 'article',
  });
}

export default async function NakshatraDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const star = NAKSHATRAS.find((n) => n.id === slug);
  if (!star) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'nakshatras' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const lord = getGraha(star.lord);
  const world = GRAHA_WORLDS[lord.id];
  const name = pick(star.name, locale);
  const other = locale === 'ta' ? star.name.en : star.name.ta;
  const prev = NAKSHATRAS[(star.index + NAKSHATRAS.length - 1) % NAKSHATRAS.length]!;
  const next = NAKSHATRAS[(star.index + 1) % NAKSHATRAS.length]!;

  const startDeg = (star.index * (360 / 27)).toFixed(2);
  const endDeg = ((star.index + 1) * (360 / 27)).toFixed(2);

  return (
    <article
      style={{
        background: `radial-gradient(ellipse 68% 42% at 68% 12%, ${world.glow}, transparent 65%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('nakshatras'), path: '/nakshatras' },
          { name, path: `/nakshatras/${star.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-24 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <Crumb href="/nakshatras">{t('title')}</Crumb>
          <div className="space-y-2">
            <h1 lang={locale} className={cn('nz-title font-display text-ink', HEADING_SIZES.hero)}>
              {name}
            </h1>
            <p className="text-xl text-ink-soft">
              {other} · {star.sanskrit}
            </p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
            {pick(star.summary, locale)}
          </p>

          <Facts
            items={[
              {
                name: t('lord'),
                value: <Link href={`/grahas/${lord.id}`}>{pick(lord.name, locale)}</Link>,
              },
              { name: t('deity'), value: pick(star.deity, locale) },
              { name: t('symbol'), value: pick(star.symbol, locale) },
              { name: t('gana'), value: pick(GANA_LABEL[star.gana], locale) },
              { name: t('yoni'), value: pick(star.yoni, locale) },
              {
                name: t('rasis'),
                value: star.rasis.map((rid, i) => (
                  <Fragment key={rid}>
                    {i > 0 && ', '}
                    <Link href={`/rasis/${rid}`}>{pick(getRasi(rid).name, locale)}</Link>
                  </Fragment>
                )),
              },
              { name: t('place'), value: `${startDeg}° – ${endDeg}°` },
            ]}
          />
        </div>

        <div className="lg:col-span-5">
          <NakshatraAsterism index={star.index} className="star-big h-auto w-full" />
        </div>
      </Container>

      <Neighbours
        label={t('all')}
        prev={{ href: `/nakshatras/${prev.id}`, name: pick(prev.name, locale) }}
        next={{ href: `/nakshatras/${next.id}`, name: pick(next.name, locale) }}
      />
    </article>
  );
}
