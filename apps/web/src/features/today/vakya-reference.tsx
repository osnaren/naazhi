import { useTranslations } from 'next-intl';
import { computeVakyaDate, householdTimes, VAKYA_SOLAR } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { OlaiSurface } from '@naazhi/ui';
import { householdText } from '@/lib/household';

export function VakyaReference({
  day,
  locale,
  city,
  revised,
}: {
  day: string;
  locale: Locale;
  city: string;
  revised: boolean;
}) {
  const t = useTranslations('todayPage');
  const covered = city === VAKYA_SOLAR.city;
  const reading = covered ? computeVakyaDate(day) : null;
  const rows = covered ? householdTimes(day, 'Asia/Kolkata') : null;
  return (
    <OlaiSurface sattam epigraph={t('vakyaTitle')}>
      <div className="space-y-4 text-sm leading-relaxed text-olai-soft">
        {revised && <p role="alert">{t('referenceChanged')}</p>}
        {!covered ? (
          <p role="status">{t('vakyaScope')}</p>
        ) : (
          <>
            <p>{day} · Asia/Kolkata</p>
            {reading ? (
              <p className="font-display text-2xl">
                {pick(reading.tamilYear, locale)} · {pick(reading.tamilMonth.name, locale)}{' '}
                {reading.tamilDay}
              </p>
            ) : (
              <p role="status">{t('archiveLimit')}</p>
            )}
            <p>{t('vakyaBasis')}</p>
            <div className="border-t border-current pt-4">
              <p className="mb-2 font-bold">{t('householdBasis')}</p>
              <dl className="space-y-3">
                {(['nallaNeram', 'gowriNallaNeram'] as const).map((field) => (
                  <div key={field}>
                    <dt className="font-bold">{t(field)}</dt>
                    <dd className="tabular-nums">{householdText(rows, field, t('pending'))}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3">{t('householdNote')}</p>
            </div>
          </>
        )}
      </div>
    </OlaiSurface>
  );
}
