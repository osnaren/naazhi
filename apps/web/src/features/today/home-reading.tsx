import { householdText } from '@/lib/household';
import { localDay, computeDailyPanchangam } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { fmtTime } from '@/lib/calendar-time';
import { savedCity } from './selection';

export function HomeReading({ locale }: { locale: Locale }) {
  const t = useTranslations('todayPage');
  const [summary, setSummary] = useState<string>();
  useEffect(() => {
    let key = '';
    function refresh() {
      const city = savedCity();
      const day = localDay(new Date(), city.timeZone);
      if (key === day + city.id) return;
      key = day + city.id;
      const {
        kalams: { rahuKalam },
        household,
      } = computeDailyPanchangam(day, city.coords, undefined, city.timeZone);
      setSummary(
        [
          pick(city.name, locale),
          day,
          t('rahuKalam'),
          fmtTime(rahuKalam.start, city.timeZone, locale) +
            ' – ' +
            fmtTime(rahuKalam.end, city.timeZone, locale),
          ...(household ? [t('householdBasis')] : []),
          t('nallaNeram') + ' · ' + householdText(household, 'nallaNeram', t('pending')),
          t('gowriNallaNeram') + ' · ' + householdText(household, 'gowriNallaNeram', t('pending')),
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
