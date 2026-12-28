'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Locale } from '@naazhi/i18n';
import { OlaiSurface } from '@naazhi/ui';
import { VAKYA_REFERENCE } from './selection';

// The publisher's embed is always Chennai today. Never send a selected date
// or a URL from the browser to it, or render it on a different day's page.
export function VakyaReference({
  day,
  isToday,
  locale,
  city,
  revised,
}: {
  day: string;
  isToday: boolean;
  locale: Locale;
  city: string;
  revised: boolean;
}) {
  const t = useTranslations('todayPage');
  const [enabled, setEnabled] = useState(false);
  const covered = city === VAKYA_REFERENCE.city;
  const dated = day.startsWith('2026-') || day.startsWith('2027-');
  return (
    <OlaiSurface sattam epigraph={t('vakyaTitle')}>
      <div className="space-y-4 text-sm leading-relaxed text-olai-soft">
        {revised && <p role="alert">{t('referenceChanged')}</p>}
        {!covered ? (
          <p role="status">{t('vakyaScope')}</p>
        ) : (
          <>
            <p>
              {day} · Asia/Kolkata · {t('vakyaBasis')}
            </p>
            <dl className="space-y-3">
              <div>
                <dt className="font-bold">{t('nallaNeram')}</dt>
                <dd>{t('ordinaryNote')}</dd>
              </div>
              <div>
                <dt className="font-bold">{t('gowriNallaNeram')}</dt>
                <dd>{t('printedGowriNote')}</dd>
              </div>
            </dl>
            {isToday && (
              <>
                <p>{t('externalNotice')}</p>
                <button
                  className="chola-bevel-sm border border-current px-3 py-2"
                  type="button"
                  aria-expanded={enabled}
                  onClick={() => setEnabled(!enabled)}
                >
                  {t(enabled ? 'hideSource' : 'loadSource')}
                </button>
                {enabled && (
                  <iframe
                    title={t('vakyaTitle')}
                    referrerPolicy="no-referrer"
                    sandbox="allow-scripts allow-same-origin"
                    loading="lazy"
                    src={'https://nammacalendar.com/widget/panchangam/?city=chennai&lang=' + locale}
                    className="block h-[480px] w-full max-w-[400px] border-0"
                  />
                )}
              </>
            )}
            {dated ? (
              <a
                className="block underline"
                href={'https://nammacalendar.com/panchangam/chennai/' + day + '/'}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('datedSource', { day })}
              </a>
            ) : (
              <p>{t('archiveLimit')}</p>
            )}
          </>
        )}
      </div>
    </OlaiSurface>
  );
}
