'use client';

import {
  addDays,
  localDay,
  OBSERVATORY_CITIES,
  THITHI_NAMES,
  type NakshatraId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Button, Switch } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Waiting } from '@/components/shared/waiting';
import { useHere } from '@/features/birth/birth';
import { useDaySearch } from '@/features/calendar/use-day-search';
import { DaySlip } from '@/features/paper/day-slip';
import { cityById } from '@/features/paper/day';
import { useNow } from '@/features/paper/use-now';
import { dateWords, spanWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { useFeedback } from '@/lib/settings/use-feedback';
import { AVOIDED, CEREMONIES, LEAVES_OUT, leftOutAt, lookForCeremony, type Ceremony } from './look';
import '@/features/tools/workbenches.css';

/** How far ahead it will look: a year and a half. */
const FAR = 540;

export function MuhurthamWorkbench({
  locale,
  starNames,
}: {
  locale: Locale;
  starNames: Readonly<Record<NakshatraId, string>>;
}) {
  const t = useTranslations('muhurthamPage');
  const feedback = useFeedback();
  const here = useHere();
  const now = useNow();
  const [ceremony, setCeremony] = useState<Ceremony>('wedding');
  const [chosen, setChosen] = useState<string | null>(null);
  const [month, setMonth] = useState(0);
  const [night, setNight] = useState(false);
  const [everyMonth, setEveryMonth] = useState(false);

  const cityId = chosen ?? (here ? savedCity().id : 'chennai');
  const city = cityById(cityId);
  const today = here ? localDay(new Date(now), city.timeZone) : '';
  const monthAt = (by: number) => {
    const [y, m] = today.split('-').map(Number) as [number, number];
    return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10);
  };
  const from = month === 0 || !today ? today : monthAt(month);

  const { found, looking, over, more } = useDaySearch(
    from && `${ceremony}${cityId}${from}${night}${everyMonth}`,
    function* () {
      for (let i = 0; i < FAR; i++) yield addDays(from, i);
    },
    (date) => lookForCeremony(ceremony, date, cityId, night, everyMonth),
  );
  const leavesOut = LEAVES_OUT.includes(ceremony);
  const startsIn = from && !everyMonth ? leftOutAt(ceremony, from, cityId) : null;

  return (
    <div className="tb">
      <div className="tb-form" data-pairs>
        <label className="tb-field">
          <span>{t('ceremony')}</span>
          <select
            value={ceremony}
            onChange={(e) => {
              feedback.play('toggle');
              setCeremony(e.target.value as Ceremony);
            }}
          >
            {CEREMONIES.map((id) => (
              <option key={id} value={id}>
                {t(`ceremonies.${id}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="tb-field">
          <span>{t('city')}</span>
          <select value={cityId} onChange={(e) => setChosen(e.target.value)}>
            {OBSERVATORY_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(c.name, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className="tb-field">
          <span>{t('fromMonth')}</span>
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            <option value={0}>{t('today')}</option>
            {today &&
              Array.from({ length: 18 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {dateWords(monthAt(i + 1), locale, { month: 'long', year: 'numeric' })}
                </option>
              ))}
          </select>
        </label>
        {ceremony !== 'classical-house-opening' && (
          <div className="tb-switches">
            <Switch checked={night} onCheckedChange={setNight} label={t('night')} />
            {leavesOut && (
              <Switch
                checked={everyMonth}
                onCheckedChange={setEveryMonth}
                label={t('everyMonth')}
              />
            )}
          </div>
        )}
      </div>

      <section className="space-y-4" aria-live="polite" aria-busy={looking}>
        <p className="tb-note !mt-0">{t('clean')}</p>
        {leavesOut && !everyMonth && (
          <p className="tb-note !mt-0">
            {t('leftOut')}
            {startsIn && (
              <>
                {' '}
                <b>
                  {t('startsIn', {
                    month: pick(startsIn.name, locale),
                    date: dateWords(startsIn.until, locale, { day: 'numeric', month: 'long' }),
                  })}
                </b>
              </>
            )}
          </p>
        )}
        <ul className="ds-slips">
          {found.map((f) => (
            <li key={f.date}>
              <DaySlip
                date={f.date}
                city={cityId}
                locale={locale}
                note={`${pick(f.tamilMonth.name, locale)} ${f.tamilDay}`}
              >
                {f.windows.map((w) => (
                  <span key={+w.start} className="block">
                    {spanWords(w.start, w.end, city.timeZone, locale).text}
                  </span>
                ))}
                <small>
                  {t('why', {
                    star: starNames[f.star],
                    paksham: t(f.thithi < 15 ? 'waxing' : 'waning'),
                    thithi: pick(THITHI_NAMES[f.thithi]!, locale),
                  })}
                </small>
                {AVOIDED[ceremony].includes(f.tamilMonth.id) && (
                  <small className="tb-mind">
                    {t('avoided', { month: pick(f.tamilMonth.name, locale) })}
                  </small>
                )}
              </DaySlip>
            </li>
          ))}
        </ul>
        {looking && <Waiting label={t('looking')} />}
        {over && found.length === 0 && <p className="tb-strong">{t('none')}</p>}
        {!looking && !over && (
          <Button
            variant="outline"
            onClick={() => {
              feedback.play('paperTear');
              more();
            }}
          >
            {t('more')}
          </Button>
        )}
      </section>

      <p className="tb-note">{t('note')}</p>
    </div>
  );
}
