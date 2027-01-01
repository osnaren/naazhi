import { getGraha, getNumber } from '@naazhi/content';
import { isRootNumber, ROOT_NUMBERS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { buttonClasses, Container } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { Fragment } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { GrahaStage } from '@/features/grahas/graha-stage';
import { Crumb, Facts, Neighbours } from '@/components/shared/atlas-parts';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; n: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ROOT_NUMBERS.map((n) => ({ locale, n: String(n) })));
}
export const dynamicParams = false;

function parse(n: string) {
  const value = Number(n);
  return isRootNumber(value) ? value : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, n } = await params;
  const value = parse(n);
  if (!value) return {};
  const content = getNumber(value);
  const graha = getGraha(content.graha);
  const title =
    locale === 'ta'
      ? `எண் ${value}: ${pick(content.title, locale)}`
      : `Number ${value}: ${pick(content.title, locale)}`;
  return buildMetadata({
    locale,
    path: `/numbers/${value}`,
    title: `${title} · ${pick(graha.name, locale)}`,
    description: pick(content.summary, locale),
    type: 'article',
  });
}

export default async function NumberPage({ params }: Props) {
  const { locale, n } = await params;
  const value = parse(n);
  if (!value) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numbers' });
  const g = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const content = getNumber(value);
  const graha = getGraha(content.graha);
  const prev = value === 1 ? 9 : value - 1;
  const next = value === 9 ? 1 : value + 1;

  const columns = [
    { k: t('keywords'), items: pick(content.keywords, locale) },
    { k: t('strengths'), items: pick(content.strengths, locale) },
    { k: t('challenges'), items: pick(content.challenges, locale) },
  ];

  return (
    <article style={{ ['--graha' as string]: graha.visual.base }}>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numbers'), path: '/numbers' },
          { name: String(value), path: `/numbers/${value}` },
        ])}
      />
      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-16 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-8 lg:col-span-7">
          <Crumb href="/numbers">{t('title')}</Crumb>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-5 sm:gap-x-10">
            <span
              aria-hidden
              className="font-display text-[clamp(9rem,22vw,18rem)] leading-[0.75] text-gold-bright tabular-nums"
            >
              {value}
            </span>
            <h1 className="nz-title pb-3 font-display text-4xl text-balance text-ink sm:text-6xl lang-ta:text-[1.9rem] lang-ta:sm:text-5xl">
              <span className="sr-only">{value} · </span>
              {pick(content.title, locale)}
            </h1>
          </div>
          <p className="max-w-xl text-[1.15rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.25rem]">
            {pick(content.summary, locale)}
          </p>
        </div>
        <div className="lg:col-span-5">
          <GrahaStage
            graha={graha.id}
            label={pick(graha.name, locale)}
            color={graha.visual.base}
            hint={g('dragHint')}
          />
        </div>
      </Container>

      <Container size="wide" className="space-y-20 pb-24">
        <Facts
          items={[
            {
              name: t('ruledBy'),
              value: <Link href={`/grahas/${graha.id}`}>{pick(graha.name, locale)}</Link>,
            },
            ...columns.map((col) => ({ name: col.k, value: col.items.join(', ') })),
            {
              name: t('friendly'),
              value: content.friendly.map((f, i) => (
                <Fragment key={f}>
                  {i > 0 && ', '}
                  <Link href={`/numbers/${f}`}>{f}</Link>
                </Fragment>
              )),
            },
          ]}
        />
        <section className="grid gap-6 lg:grid-cols-12">
          <h2 className="font-display text-3xl lg:col-span-3">{t('reading')}</h2>
          <div className="nz-story max-w-2xl lg:col-span-8">
            {pick(content.reading, locale).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
        <Link href="/numerology" className={buttonClasses()}>
          {t('calculate')} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Container>

      <Neighbours
        label={t('all')}
        prev={{ href: `/numbers/${prev}`, name: String(prev) }}
        next={{ href: `/numbers/${next}`, name: String(next) }}
      />
    </article>
  );
}
