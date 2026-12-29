import { findGraha, getNakshatra, getRasi, GRAHAS } from '@naazhi/content';
import { GRAHA_IDS, type RasiId } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { buttonClasses, Container, GRAHA_WORLDS, AdhishthanaRule } from '@naazhi/ui';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { KaveriDeltaMap } from '@/components/illustrations/kaveri-delta-map';
import { GrahaStage } from '@/features/grahas/graha-stage';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Crumb, Facts, Neighbours } from '@/components/shared/atlas-parts';
import '@/features/atlas/atlas.css';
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
  const other = locale === 'ta' ? graha.name.en : graha.name.ta;
  const rasi = (id: RasiId | null) => (id ? pick(getRasi(id).name, locale) : t('none'));

  const facts: [string, string][] = [
    [t('number'), String(graha.number)],
    ...(graha.weekday ? [[t('weekday'), pick(graha.weekday, locale)] as [string, string]] : []),
    [t('colour'), pick(graha.colour, locale)],
    [t('gem'), pick(graha.gem, locale)],
    [t('metal'), pick(graha.metal, locale)],
    [t('grain'), pick(graha.grain, locale)],
    [t('deity'), pick(graha.deity, locale)],
    [t('dasa'), t('years', { n: graha.dasaYears })],
  ];
  const placements: [string, string][] = [
    [t('owns'), graha.owns.length ? graha.owns.map((id) => rasi(id)).join(', ') : t('none')],
    [t('exalted'), rasi(graha.exalted)],
    [t('debilitated'), rasi(graha.debilitated)],
    [t('nature'), pick(graha.nature, locale)],
  ];

  const world = GRAHA_WORLDS[graha.id];
  const neighbour = (g: typeof graha) => ({
    href: `/grahas/${g.id}`,
    name: pick(g.name, locale),
    // eslint-disable-next-line @next/next/no-img-element -- static portrait
    mark: <img src={`/portraits/${g.id}.webp`} alt="" loading="lazy" />,
  });

  return (
    <article
      style={{
        ['--graha' as string]: world.accent,
        background: `radial-gradient(ellipse 72% 32% at 68% 8%, ${world.glow}, transparent 68%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
          { name, path: `/grahas/${graha.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-16 sm:pt-32 lg:min-h-[100svh] lg:grid-cols-12 lg:pb-10"
      >
        <div className="order-2 space-y-8 lg:order-1 lg:col-span-6">
          <Crumb href="/grahas">{t('title')}</Crumb>
          <div className="space-y-2">
            <h1
              lang={locale}
              className="nz-title font-display text-[clamp(3.6rem,15vw,9rem)] leading-[1.02] text-ink lang-ta:text-[clamp(3rem,12vw,7rem)] lang-ta:leading-[1.2]"
            >
              {name}
            </h1>
            <p className="text-2xl text-gold-bright">{pick(graha.epithet, locale)}</p>
            <p className="text-lg text-ink-soft">
              {other} · {graha.sanskrit}
            </p>
          </div>
          <p className="max-w-xl text-[1.15rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.25rem]">
            {pick(graha.summary, locale)}
          </p>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-6">
          <GrahaStage
            graha={graha.id}
            label={name}
            color={graha.visual.base}
            hint={t('dragHint')}
          />
        </div>
      </Container>

      <Container size="wide" className="space-y-20 pb-24">
        <Facts items={[...facts, ...placements].map(([k, v]) => ({ name: k, value: v }))} />

        <section className="grid gap-6 lg:grid-cols-12">
          <h2 className="font-display text-3xl lg:col-span-3">{t('story')}</h2>
          <div className="nz-story max-w-2xl lg:col-span-6">
            {pick(graha.story, locale).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <aside className="space-y-2 lg:col-span-3">
            <h2 className="text-lg font-semibold text-gold-bright">{t('signifies')}</h2>
            <ul>
              {pick(graha.signifies, locale).map((s) => (
                <li key={s} className="border-t border-line py-2.5 text-lg">
                  {s}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="space-y-8">
          <AdhishthanaRule label={t('nakshatras')} />
          <ul className="star-field">
            {graha.nakshatras.map((id) => {
              const star = getNakshatra(id);
              return (
                <li key={id}>
                  <Link href={`/nakshatras/${id}`}>
                    <NakshatraAsterism index={star.index} />
                    <b>{pick(star.name, locale)}</b>
                    <small>{pick(star.symbol, locale)}</small>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gold-bright">
              <MapPin className="size-5" aria-hidden /> {t('temple')}
            </h2>
            <p className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] text-ink lang-ta:text-[1.8rem]">
              {pick(graha.temple.name, locale)}
            </p>
            <p className="text-gold-bright/90">{pick(graha.temple.place, locale)}</p>
            <p className="text-base leading-relaxed text-ink-soft">
              {pick(graha.temple.note, locale)}
            </p>
            <Link
              href={`/numbers/${graha.number}`}
              className={buttonClasses({ variant: 'primary', size: 'sm', className: 'mt-2' })}
            >
              {t('numberLink', { n: graha.number })} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          <div className="lg:col-span-7">
            <KaveriDeltaMap locale={locale} activeGraha={graha.id} />
          </div>
        </section>
      </Container>

      <Neighbours label={t('all')} prev={neighbour(prev)} next={neighbour(next)} />
    </article>
  );
}
