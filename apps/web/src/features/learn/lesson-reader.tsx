'use client';

import { buttonClasses } from '@naazhi/ui';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFeedback } from '@/lib/settings/use-feedback';
import { toggleLessonCompleted, useCompletedLessons } from './completed';

/** Marks a leaf as read. It is remembered on this phone only. */
export function MarkRead({ slug }: { slug: string }) {
  const t = useTranslations('learn');
  const feedback = useFeedback();
  const done = useCompletedLessons().includes(slug);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => feedback.play(toggleLessonCompleted(slug) ? 'success' : 'tap')}
      className={buttonClasses({ size: 'lg', variant: done ? 'outline' : 'primary' })}
    >
      {done && <Check className="size-5" aria-hidden />}
      {done ? t('marked') : t('mark')}
    </button>
  );
}
