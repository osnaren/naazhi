import { fmtTime } from '@/lib/calendar-time';
import { householdText } from '@/lib/household';
import type { DailyPanchangam, ObservatoryCity } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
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
  const { method, rahuKalam } = day.kalams;
  const url =
    window.location.origin +
    '/' +
    locale +
    '/today?' +
    publicQuery({ ...selection, date: day.civilDate });
  const fmt = (d: Date) => fmtTime(d, city.timeZone, locale);
  const title = pick(city.name, locale) + ' · ' + day.civilDate + ' · ' + city.timeZone;
  const text = [
    title,
    pick(day.tamilYear, locale) + ' · ' + pick(day.tamilMonth.name, locale) + ' ' + day.tamilDay,
    t('rahuKalam') + ' ' + fmt(rahuKalam.start) + ' – ' + fmt(rahuKalam.end),
    t('basis', { n: rahuKalam.segment }) + ' · ' + method.id + ' ' + method.revision,
    ...(day.household ? [t('householdBasis')] : []),
    t('nallaNeram') + ' · ' + householdText(day.household, 'nallaNeram', t('pending')),
    t('gowriNallaNeram') + ' · ' + householdText(day.household, 'gowriNallaNeram', t('pending')),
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
    <div className="space-y-2 text-sm text-ink-soft">
      <p>
        {title} · {method.id} {method.revision} {selection.date && ' · ' + t('pinned')}
      </p>
      <details>
        <summary className="cursor-pointer text-gold">{t('howComputed')}</summary>
        <p>{t('sourceNote')}</p>
        <p>
          {fmt(day.kalams.sunrise)} – {fmt(day.kalams.sunset)} ·{' '}
          {t('basis', { n: rahuKalam.segment })} ·{' '}
          <a className="underline" href={method.source}>
            Drik Panchang
          </a>{' '}
          · {method.reviewed}
        </p>
      </details>
      <details id="calendar-share">
        <summary className="cursor-pointer text-gold">{t('preview')}</summary>
        <textarea
          aria-label={t('preview')}
          readOnly
          className="w-full bg-surface p-2"
          rows={7}
          value={preview}
          onFocus={(e) => e.target.select()}
        />
        <div className="flex flex-wrap gap-4">
          <button type="button" onClick={() => copy(url)}>
            {t('copyLink')}
          </button>
          <button type="button" onClick={() => copy(preview)}>
            {t('copyText')}
          </button>
          <button type="button" onClick={share}>
            {t('send')}
          </button>
          <span role="status">{message}</span>
        </div>
      </details>
    </div>
  );
}
