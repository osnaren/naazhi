import { localDay, OBSERVATORY_CITIES, computeDailyPanchangam } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { fmtTime } from '@/lib/calendar-time';
import { parseSelection } from './selection';

export function HomeReading({ locale }: { locale: Locale }) {
  const t = useTranslations('todayPage');
  const [summary, setSummary] = useState<string>();
  useEffect(() => {
    let key = '';
    function refresh() {
      const { selection } = parseSelection('');
      const city = OBSERVATORY_CITIES.find((c) => c.id === selection.city)!;
      const day = localDay(new Date(), city.timeZone);
      if (key === day + city.id) return;
      key = day + city.id;
      const { rahuKalam } = computeDailyPanchangam(
        day,
        city.coords,
        undefined,
        city.timeZone,
      ).kalams;
      setSummary(
        [
          pick(city.name, locale),
          day,
          t('rahuKalam'),
          fmtTime(rahuKalam.start, city.timeZone, locale) +
            ' – ' +
            fmtTime(rahuKalam.end, city.timeZone, locale),
          t('nallaNeram') + ' · ' + t('pending'),
        ].join('\n'),
      );
    }
    refresh();
    const timer = setInterval(refresh, 1000);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [locale, t]);
  return (
    <span data-testid="home-reading" className="block text-xs whitespace-pre-line text-ink-soft">
      {summary}
    </span>
  );
}
