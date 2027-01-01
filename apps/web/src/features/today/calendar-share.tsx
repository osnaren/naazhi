import type { DailyPanchangam, ObservatoryCity } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { dateWords, householdWords, spanWords } from '@/features/paper/words';
import { publicQuery, type Selection } from './selection';

export function CalendarShare({
  selection,
  city,
  day,
  locale,
}: {
  selection: Selection;
  city: ObservatoryCity;
  day: DailyPanchangam;
  locale: Locale;
}) {
  const t = useTranslations('todayPage');
  const [message, setMessage] = useState('');
  const { rahuKalam } = day.kalams;
  const url =
    window.location.origin +
    '/' +
    locale +
    '/today?' +
    publicQuery({ ...selection, date: day.civilDate });
  const household = (field: 'nallaNeram' | 'gowriNallaNeram') =>
    day.household
      ? day.household[field].map((w) => householdWords(w.start, w.end, locale)).join(', ')
      : t('pending');
  const title = `${pick(city.name, locale)}, ${dateWords(day.civilDate, locale, { dateStyle: 'full' })}`;
  const text = [
    title,
    `${pick(day.tamilMonth.name, locale)} ${day.tamilDay}, ${pick(day.tamilYear, locale)}`,
    `${t('nallaNeram')}: ${household('nallaNeram')}`,
    `${t('gowriNallaNeram')}: ${household('gowriNallaNeram')}`,
    `${t('rahuKalam')}: ${spanWords(rahuKalam.start, rahuKalam.end, city.timeZone, locale).text}`,
    ...(day.household ? [t('householdBasis')] : []),
  ].join('\n');
  const preview = text + '\n' + url;
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(t('copied'));
    } catch {
      setMessage(t('manual'));
    }
  }
  async function share() {
    setMessage('');
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    await copy(preview);
  }
  return (
    <details id="calendar-share" className="alm-share tb-fold">
      <summary>{t('preview')}</summary>
      <textarea
        aria-label={t('preview')}
        readOnly
        rows={9}
        value={preview}
        onFocus={(e) => e.target.select()}
      />
      <div>
        <button type="button" onClick={share}>
          {t('send')}
        </button>
        <button type="button" onClick={() => copy(url)}>
          {t('copyLink')}
        </button>
        <button type="button" onClick={() => copy(preview)}>
          {t('copyText')}
        </button>
      </div>
      <p role="status">{message}</p>
    </details>
  );
}
