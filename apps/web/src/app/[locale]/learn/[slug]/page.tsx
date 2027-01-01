import { LessonPlate } from '@/components/illustrations/ink/lesson-plates';
import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { SITE } from '@/config/site';
import { HandsOn } from '@/features/learn/hands-on';
import { MarkRead } from '@/features/learn/lesson-reader';
import '@/features/learn/lesson.css';
import { Link } from '@/i18n/navigation';
import '@/features/tools/workbenches.css';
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
  const tocSections = lesson.sections.map((section, i) => ({
    id: slugify(pick(section.heading, 'en'), i),
    heading: pick(section.heading, locale),
  }));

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
      <PageHeader title={title} lead={pick(lesson.description, locale)} locale={locale}>
        <p className="text-ink-soft">
          {t('lesson', { n: lesson.order })}, {t('minutes', { n: lesson.minutes })}
        </p>
      </PageHeader>
      <Container size="wide" className="nz-lesson-plate">
        <LessonPlate slug={lesson.slug} />
      </Container>
      <Container size="wide" className="nz-lesson">
        <nav aria-label={t('contents')}>
          <p>{t('contents')}</p>
          <ol>
            {tocSections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.heading}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article>
          {lesson.sections.map((section, i) => (
            <section key={i} aria-labelledby={tocSections[i]!.id}>
              <h2 id={tocSections[i]!.id} className="font-display">
                {pick(section.heading, locale)}
              </h2>
              {pick(section.body, locale).map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              {/* Something to touch, once the idea has been met. */}
              {i === 0 && <HandsOn slug={lesson.slug} locale={locale} />}
            </section>
          ))}
          {lesson.faq.length > 0 && (
            <section>
              <h2 className="font-display">{t('faq')}</h2>
              {lesson.faq.map((f) => (
                <details key={f.q.en} className="tb-fold tb-faq">
                  <summary>{pick(f.q, locale)}</summary>
                  <p>{pick(f.a, locale)}</p>
                </details>
              ))}
            </section>
          )}
          <MarkRead slug={lesson.slug} />
          <Link href={`/learn/${next.slug}`} className="nz-lesson-next">
            <span>{t('next')}</span>
            <strong className="font-display">{pick(next.title, locale)}</strong>
          </Link>
        </article>
      </Container>
    </>
  );
}
