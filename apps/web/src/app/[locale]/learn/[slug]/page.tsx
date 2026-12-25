import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { buttonClasses, Card, Container, OrnamentRule } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { SITE } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd, organization } from '@/lib/seo/json-ld';
import { buildMetadata, localizedUrl } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LESSONS.map((l) => ({ locale, slug: l.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = findLesson(slug);
  if (!lesson) return {};
  return buildMetadata({
    locale,
    path: `/learn/${slug}`,
    title: pick(lesson.title, locale),
    description: pick(lesson.description, locale),
    type: 'article',
  });
}

const slugify = (s: string, i: number) =>
  `section-${i + 1}-${s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)}`;

export default async function LessonPage({ params }: Props) {
  const { locale, slug } = await params;
  const lesson = findLesson(slug);
  if (!lesson) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const next = LESSONS.find((l) => l.order === lesson.order + 1) ?? LESSONS[0]!;
  const title = pick(lesson.title, locale);
  const lang = locale === 'ta' ? 'ta-IN' : 'en-IN';

  return (
    <>
      <CosmosShot shot="calm" />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description: pick(lesson.description, locale),
          inLanguage: lang,
          url: localizedUrl(locale, `/learn/${slug}`),
          mainEntityOfPage: localizedUrl(locale, `/learn/${slug}`),
          author: organization,
          publisher: organization,
          image: `${SITE.url}/${locale}/learn/${slug}/opengraph-image`,
          timeRequired: `PT${lesson.minutes}M`,
        }}
      />
      {lesson.faq.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: lang,
            mainEntity: lesson.faq.map((f) => ({
              '@type': 'Question',
              name: pick(f.q, locale),
              acceptedAnswer: { '@type': 'Answer', text: pick(f.a, locale) },
            })),
          }}
        />
      )}
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
          { name: title, path: `/learn/${slug}` },
        ])}
      />
      <PageHeader
        eyebrow={`${t('lesson', { n: lesson.order })} · ${t('minutes', { n: lesson.minutes })}`}
        title={title}
        lead={pick(lesson.description, locale)}
        locale={locale}
      />
      <Container size="prose" as="article" className="space-y-14">
        {lesson.sections.map((section, i) => {
          const heading = pick(section.heading, locale);
          return (
            <Reveal
              as="section"
              key={i}
              aria-labelledby={slugify(pick(section.heading, 'en'), i)}
              className="space-y-5"
            >
              <h2
                id={slugify(pick(section.heading, 'en'), i)}
                className="font-display text-3xl leading-tight text-ink sm:text-4xl"
              >
                {heading}
              </h2>
              {pick(section.body, locale).map((p, j) => (
                <p key={j} className="text-lg leading-[1.8] text-pretty text-ink-soft">
                  {p}
                </p>
              ))}
            </Reveal>
          );
        })}

        {lesson.faq.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-display text-3xl text-ink">{t('faq')}</h2>
            <div className="space-y-3">
              {lesson.faq.map((f, i) => (
                <details key={i} className="group glass rounded-2xl p-5 open:border-line-strong">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg text-ink">
                    {pick(f.q, locale)}
                    <span className="text-gold transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink-soft">{pick(f.a, locale)}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <OrnamentRule />
        <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <span>
            <span className="block text-xs tracking-[0.2em] text-muted uppercase">{t('next')}</span>
            <span className="block font-display text-2xl text-ink">{pick(next.title, locale)}</span>
          </span>
          <Link href={`/learn/${next.slug}`} className={buttonClasses()}>
            {t('next')} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Card>
      </Container>
    </>
  );
}
