import { findLesson } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { LessonPlate } from '@/components/illustrations/ink/lesson-plates';
import { Link } from '@/i18n/navigation';
import './lesson.css';

/** From a tool to the lesson that explains it: the lesson's own leaf, lying on whatever is below. */
export async function LessonDoor({ slug, locale }: { slug: string; locale: Locale }) {
  const lesson = findLesson(slug);
  if (!lesson) return null;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return (
    <Container size="wide" className="pb-16">
      <Link href={`/learn/${slug}`} className="ld nz-leaf olai-grain">
        <LessonPlate slug={slug} />
        <span>
          <em>{t('behind')}</em>
          <strong>{pick(lesson.title, locale)}</strong>
          <small>{t('minutes', { n: lesson.minutes })}</small>
        </span>
      </Link>
    </Container>
  );
}
