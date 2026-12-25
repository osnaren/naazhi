import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi lesson';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LESSONS.map((l) => ({ locale, slug: l.slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const lesson = findLesson(slug) ?? LESSONS[0]!;
  return ogCard({
    locale,
    eyebrow: locale === 'ta' ? `பாடம் ${lesson.order}` : `Lesson ${lesson.order}`,
    title: pick(lesson.title, locale),
    subtitle: pick(lesson.description, locale),
  });
}
