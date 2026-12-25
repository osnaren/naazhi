import { getGraha, getNumber } from '@naazhi/content';
import { isRootNumber, ROOT_NUMBERS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Badge, buttonClasses, Card, Container, OrnamentRule } from '@naazhi/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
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
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const content = getNumber(value);
  const graha = getGraha(content.graha);
  const prev = value === 1 ? 9 : value - 1;
  const next = value === 9 ? 1 : value + 1;

  return (
    <>
      <CosmosShot shot="close" focus={graha.id} />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numbers'), path: '/numbers' },
          { name: String(value), path: `/numbers/${value}` },
        ])}
      />
      <PageHeader
        eyebrow={`${t('eyebrow')} · ${value}`}
        title={pick(content.title, locale)}
        lead={pick(content.summary, locale)}
        locale={locale}
      >
        <p className="flex items-center gap-3 text-ink-soft">
          {t('ruledBy')}
          <Link
            href={`/grahas/${graha.id}`}
            className="inline-flex items-center gap-2 text-gold hover:underline"
          >
            <span className="glyph">{graha.glyph}</span>
            {pick(graha.name, locale)}
          </Link>
        </p>
      </PageHeader>

      <Container className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="space-y-6">
          <span
            aria-hidden
            className="block font-display text-[10rem] leading-none font-light text-gold/80 tabular-nums"
          >
            {value}
          </span>
          {pick(content.reading, locale).map((p, i) => (
            <p key={i} className="text-lg leading-relaxed text-pretty text-ink-soft">
              {p}
            </p>
          ))}
        </Reveal>
        <Reveal stagger className="space-y-5">
          <Card className="space-y-3">
            <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('keywords')}</h2>
            <ul className="flex flex-wrap gap-2">
              {pick(content.keywords, locale).map((k) => (
                <li key={k}>
                  <Badge tone="muted" className="tracking-normal text-ink-soft normal-case">
                    {k}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="space-y-3">
            <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('strengths')}</h2>
            <ul className="space-y-1.5 text-ink-soft">
              {pick(content.strengths, locale).map((s) => (
                <li key={s}>· {s}</li>
              ))}
            </ul>
          </Card>
          <Card className="space-y-3">
            <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('challenges')}</h2>
            <ul className="space-y-1.5 text-ink-soft">
              {pick(content.challenges, locale).map((s) => (
                <li key={s}>· {s}</li>
              ))}
            </ul>
          </Card>
          <Card className="space-y-3">
            <h2 className="text-xs tracking-[0.2em] text-muted uppercase">{t('friendly')}</h2>
            <p className="flex gap-3 font-display text-3xl text-gold">
              {content.friendly.map((f) => (
                <Link key={f} href={`/numbers/${f}`} className="hover:text-gold-bright">
                  {f}
                </Link>
              ))}
            </p>
          </Card>
        </Reveal>
      </Container>

      <Container className="mt-20 space-y-10">
        <OrnamentRule />
        <nav className="flex flex-wrap items-center justify-between gap-4">
          <Link href={`/numbers/${prev}`} className={buttonClasses({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" aria-hidden /> {prev}
          </Link>
          <Link href="/numerology" className={buttonClasses()}>
            {t('calculate')}
          </Link>
          <Link href={`/numbers/${next}`} className={buttonClasses({ variant: 'ghost' })}>
            {next} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </nav>
      </Container>
    </>
  );
}
