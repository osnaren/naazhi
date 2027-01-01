import { ART } from '@/features/paper/river/art';
import { ELEMENT_LABEL, getGraha, MODALITY_LABEL, NAKSHATRAS, RASIS } from '@naazhi/content';
import { RASI_IDS, type RasiId } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  Container,
  GRAHA_WORLDS,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
  cn,
  HEADING_SIZES,
} from '@naazhi/ui';
import type { Metadata } from 'next';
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
  return LOCALES.flatMap((locale) => RASI_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const rasi = RASIS.find((r) => r.id === slug);
  if (!rasi) return {};
  const name = pick(rasi.name, locale);
  const title = locale === 'en' ? `${name} (${rasi.western}) · Tamil Rasi` : `${name} ராசி`;
  return buildMetadata({
    locale,
    path: `/rasis/${slug}`,
    title,
    description: pick(rasi.summary, locale),
    type: 'article',
  });
}

export default async function RasiDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const rasi = RASIS.find((r) => r.id === slug);
  if (!rasi) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'rasis' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const lord = getGraha(rasi.lord);
  const world = GRAHA_WORLDS[lord.id];
  const name = pick(rasi.name, locale);
  const other = locale === 'ta' ? rasi.name.en : rasi.name.ta;

  const stars = NAKSHATRAS.filter((n) => n.rasis.includes(rasi.id as RasiId));
  const prev = RASIS[(rasi.index + RASIS.length - 1) % RASIS.length]!;
  const next = RASIS[(rasi.index + 1) % RASIS.length]!;

  const drawing = ART.cutouts[`rasi-${rasi.id}`];
  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    RASIS.map((r) => [
      r.id,
      {
        id: r.id,
        name: pick(r.name, locale),
        occupants: r.id === rasi.id ? [{ id: lord.id, label: pick(lord.name, locale) }] : [],
      } satisfies ChartHouseData,
    ]),
  );

  return (
    <article
      style={{
        background: `radial-gradient(ellipse 68% 42% at 68% 12%, ${world.glow}, transparent 65%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('rasis'), path: '/rasis' },
          { name, path: `/rasis/${rasi.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-20 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-6">
          <Crumb href="/rasis">{t('title')}</Crumb>
          <div className="space-y-2">
            <h1 lang={locale} className={cn('nz-title font-display text-ink', HEADING_SIZES.hero)}>
              {name}
            </h1>
            <p className="text-xl text-ink-soft">
              {other} · {rasi.western}
            </p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
            {pick(rasi.summary, locale)}
          </p>

          <Facts
            items={[
              {
                name: t('lord'),
                value: <Link href={`/grahas/${lord.id}`}>{pick(lord.name, locale)}</Link>,
              },
              { name: t('symbol'), value: pick(rasi.symbol, locale) },
              { name: t('element'), value: pick(ELEMENT_LABEL[rasi.element], locale) },
              { name: t('modality'), value: pick(MODALITY_LABEL[rasi.modality], locale) },
              { name: t('western'), value: `${rasi.index * 30}° – ${(rasi.index + 1) * 30}°` },
            ]}
          />
        </div>

        <div className="lg:col-span-6">
          <OlaiSurface bindingHoles={false} className="p-4 sm:p-7">
            {drawing && (
              // eslint-disable-next-line @next/next/no-img-element -- already the right size
              <img
                src={drawing.src}
                width={drawing.width}
                height={drawing.height}
                alt={pick(rasi.symbol, locale)}
                className="mx-auto mb-5 h-auto max-h-64 w-auto"
              />
            )}
            <SouthIndianChart
              houses={houses}
              activeId={rasi.id}
              center={
                <>
                  <b>{name}</b>
                  <small>{pick(lord.name, locale)}</small>
                </>
              }
            />
          </OlaiSurface>
        </div>
      </Container>

      <Container size="wide" className="space-y-8 pb-24">
        <AdhishthanaRule label={t('nakshatrasIn')} />
        <ul className="star-field">
          {stars.map((s) => (
            <li key={s.id}>
              <Link href={`/nakshatras/${s.id}`}>
                <NakshatraAsterism index={s.index} />
                <b>{pick(s.name, locale)}</b>
                <small>{pick(s.symbol, locale)}</small>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Neighbours
        label={t('all')}
        prev={{ href: `/rasis/${prev.id}`, name: pick(prev.name, locale) }}
        next={{ href: `/rasis/${next.id}`, name: pick(next.name, locale) }}
      />
    </article>
  );
}
