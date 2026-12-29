import { computeVakyaDate, householdTimes, VAKYA_SOLAR } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { quickPaper } from '@/features/paper/day';
import { dateWords, householdWords } from '@/features/paper/words';

/** The solar date by the Vakya almanacs, which cover Chennai and a few printed years. */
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
  if (city !== VAKYA_SOLAR.city)
    return (
      <p role="status" className="alm-text">
        {t('vakyaScope')}
      </p>
    );
  const reading = computeVakyaDate(day);
  const rows = householdTimes(day, 'Asia/Kolkata');
  const paper = quickPaper(day);
  return (
    <>
      {revised && <p role="alert">{t('referenceChanged')}</p>}
      <header className="alm-head" style={{ background: paper.ground, color: paper.ink }}>
        <b aria-hidden>{Number(day.slice(8))}</b>
        <div>
          <h2>
            {dateWords(day, locale, { weekday: 'long' })}
            <span>
              {dateWords(day, locale, { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </h2>
          {reading ? (
            <p>
              {pick(reading.tamilMonth.name, locale)} {reading.tamilDay},{' '}
              {pick(reading.tamilYear, locale)}
            </p>
          ) : (
            <p role="status">{t('archiveLimit')}</p>
          )}
        </div>
      </header>
      <div className="alm">
        <section className="alm-part">
          <h2>{t('vakyaTitle')}</h2>
          <dl className="alm-rows">
            {(['nallaNeram', 'gowriNallaNeram'] as const).map((field) => (
              <div key={field} data-good>
                <dt>{t(field)}</dt>
                <dd>
                  {rows ? (
                    rows[field].map((w) => (
                      <span key={w.start}>{householdWords(w.start, w.end, locale)}</span>
                    ))
                  ) : (
                    <span>{t('pending')}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="alm-note">
            {t('vakyaBasis')} {t('householdNote')}
          </p>
        </section>
      </div>
    </>
  );
}
