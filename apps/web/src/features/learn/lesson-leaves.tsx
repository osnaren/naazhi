'use client';

import type { Lesson } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useCompletedLessons } from './completed';
import { HANDS_ON } from './hands-on-slugs';

export interface LeafOf extends Pick<
  Lesson,
  'slug' | 'order' | 'minutes' | 'title' | 'description'
> {
  /** The lesson's own palm-leaf drawing. */
  readonly plate: ReactNode;
}

/** The lessons as one manuscript: a leaf each, held together by the cord through their holes. */
export function LessonLeaves({ lessons, locale }: { lessons: readonly LeafOf[]; locale: Locale }) {
  const t = useTranslations('learn');
  const feedback = useFeedback();
  const read = useCompletedLessons();
  const ordered = [...lessons].sort((a, b) => a.order - b.order);
  const next = ordered.find((l) => !read.includes(l.slug)) ?? ordered[0]!;
  const count = ordered.filter((l) => read.includes(l.slug)).length;
  return (
    <div className="nz-chuvadi">
      <p className="nz-chuvadi-count">{t('done', { n: count, total: ordered.length })}</p>
      <ol>
        {ordered.map((lesson) => {
          const done = read.includes(lesson.slug);
          const chosen = lesson.slug === next.slug;
          return (
            <li key={lesson.slug} data-next={chosen || undefined}>
              <Link
                href={`/learn/${lesson.slug}`}
                data-done={done || undefined}
                onClick={() => feedback.play('reveal')}
              >
                <i aria-hidden className="nz-chuvadi-hole" />
                <b aria-hidden>{lesson.order}</b>
                <span className="min-w-0">
                  {chosen && <em>{count ? t('resume') : t('start')}</em>}
                  <strong>{pick(lesson.title, locale)}</strong>
                  {chosen && <span>{pick(lesson.description, locale)}</span>}
                  <small>
                    {t('minutes', { n: lesson.minutes })}
                    {HANDS_ON[lesson.slug] && `, ${t('tryIt')}`}
                  </small>
                </span>
                <span aria-hidden className="nz-chuvadi-plate">
                  {lesson.plate}
                </span>
                {done && <Check className="size-5 shrink-0" aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
