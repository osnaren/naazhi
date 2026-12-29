'use client';

import { pick, type Locale } from '@naazhi/i18n';
import { buttonClasses } from '@naazhi/ui';
import { Check, Download } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { dayNames, type Day } from '@/features/paper/day';
import { spanWords } from '@/features/paper/words';
import { saveBlob } from '@/lib/export/card';
import { dayFile, dayPicture } from '@/lib/export/day-picture';
import { useFeedback } from '@/lib/settings/use-feedback';

/** The day as a picture to keep or send, shown exactly as it will be saved. */
export function DayPicture({ day, locale }: { day: Day; locale: Locale }) {
  const t = useTranslations('todayPage');
  const p = useTranslations('paper');
  const feedback = useFeedback();
  const [shown, setShown] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'saved' | 'failed'>('idle');

  useEffect(() => {
    let url: string | null = null;
    let gone = false;
    dayPicture(day, locale, (id) => p(`names.${id as 'nalla'}`))
      .then((blob) => {
        if (gone) return;
        url = URL.createObjectURL(blob);
        setShown(url);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [day, locale, p]);

  const save = async () => {
    feedback.play('kolamDraw');
    try {
      saveBlob(await dayPicture(day, locale, (id) => p(`names.${id as 'nalla'}`)), dayFile(day));
      setState('saved');
      setTimeout(() => setState('idle'), 2400);
    } catch {
      setState('failed');
    }
  };
  const times = [day.good, day.rahu]
    .map(
      (x) =>
        `${p(`names.${x.id}`)}: ${x.windows
          .map((w) => spanWords(w.start, w.end, day.city.timeZone, locale).text)
          .join(', ')}`,
    )
    .join('. ');

  return (
    <article className="alm-picture">
      <div style={{ background: day.paper.ground }}>
        {/* A picture drawn on this phone, never fetched. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown} width={1080} height={1350} alt={times} />}
      </div>
      <div>
        <p>{[...dayNames(day).map((n) => pick(n, locale)), times].join('. ')}</p>
        <button type="button" onClick={save} className={buttonClasses({ size: 'lg' })}>
          {state === 'saved' ? (
            <Check className="size-5" aria-hidden />
          ) : (
            <Download className="size-5" aria-hidden />
          )}
          <span aria-live="polite">{state === 'saved' ? t('sheetSaved') : t('downloadSheet')}</span>
        </button>
        {state === 'failed' && <p role="alert">{t('exportFailed')}</p>}
      </div>
    </article>
  );
}
