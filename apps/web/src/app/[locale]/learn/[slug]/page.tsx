import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Container } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { LessonDiagram } from '@/components/illustrations/lesson-diagrams';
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
      <Container size="wide" className="grid gap-12 pb-24 lg:grid-cols-12">
        <nav aria-label={t('contents')} className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-3 border-l border-line pl-5">
            {lesson.sections.map((section, i) => (
              <li key={i}>
                <a
                  href={`#${slugify(pick(section.heading, 'en'), i)}`}
                  className="flex gap-3 text-sm text-ink-soft transition-colors hover:text-ink"
                >
                  <span className="font-mono text-xs text-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {pick(section.heading, locale)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="space-y-16 lg:col-span-7">
          <LessonDiagram slug={lesson.slug} locale={locale} />
          {lesson.sections.map((section, i) => {
            const id = slugify(pick(section.heading, 'en'), i);
            return (
              <Reveal
                as="section"
                key={i}
                aria-labelledby={id}
                className="scroll-mt-28 space-y-6"
                id={`s-${id}`}
              >
                <p className="font-mono text-xs text-gold">{String(i + 1).padStart(2, '0')}</p>
                <h2
                  id={id}
                  className="scroll-mt-28 font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] text-ink lang-ta:text-[1.8rem] lang-ta:leading-snug"
                >
                  {pick(section.heading, locale)}
                </h2>
                {pick(section.body, locale).map((p, j) => (
                  <p key={j} className="text-[1.15rem] leading-[1.8] text-pretty text-ink-soft">
                    {p}
                  </p>
                ))}
              </Reveal>
            );
          })}

          {lesson.faq.length > 0 && (
            <section className="space-y-6 border-t border-line pt-12">
              <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-tight text-ink">
                {t('faq')}
              </h2>
              <div className="border-t border-line">
                {lesson.faq.map((f, i) => (
                  <details key={i} className="group border-b border-line py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl text-ink lang-ta:text-lg">
                      {pick(f.q, locale)}
                      <span className="text-2xl text-gold transition-transform duration-500 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-4 max-w-2xl leading-relaxed text-ink-soft">
                      {pick(f.a, locale)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </article>
      </Container>

      <nav className="border-t border-line" aria-label={t('next')}>
        <Container size="wide">
          <Link href={`/learn/${next.slug}`} className="group flex flex-col gap-3 py-14 sm:py-20">
            <span className="font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
              {t('next')} · {String(next.order).padStart(2, '0')}
            </span>
            <span className="flex items-center gap-5 font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1] text-ink lang-ta:text-[clamp(1.7rem,3.4vw,3rem)]">
              {pick(next.title, locale)}
              <ArrowRight
                className="size-8 shrink-0 text-gold transition-transform duration-500 group-hover:translate-x-2"
                aria-hidden
              />
            </span>
          </Link>
        </Container>
      </nav>
    </>
  );
}
