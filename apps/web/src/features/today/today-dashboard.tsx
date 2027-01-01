'use client';

import {
  addDays,
  CALENDAR_METHODS,
  DAYLIGHT_RULE,
  localDay,
  OBSERVATORY_CITIES,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Segmented } from '@naazhi/ui';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { dayNames, getDay, quickPaper } from '@/features/paper/day';
import { dateWords, spanWords } from '@/features/paper/words';
import { Waiting } from '@/components/shared/waiting';
import { useFeedback } from '@/lib/settings/use-feedback';
import { Almanac } from './almanac';
import { CalendarShare } from './calendar-share';
import { DayPicture } from './day-picture';
import {
  parseSelection,
  publicQuery,
  rememberCity,
  VAKYA_REFERENCE,
  type MethodId,
  type Selection,
  type TodayTab,
} from './selection';
import { VakyaReference } from './vakya-reference';

function subscribeClock(callback: () => void) {
  const tick = () => {
    currentTickMs = Date.now();
    callback();
  };
  tick();
  const timer = window.setInterval(tick, 1000);
  window.addEventListener('pageshow', tick);
  document.addEventListener('visibilitychange', tick);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('pageshow', tick);
    document.removeEventListener('visibilitychange', tick);
  };
}
let currentTickMs = 0;
function subscribeRoute(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener('calendar-change', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('calendar-change', callback);
  };
}
const getSearch = () => window.location.search;
function navigate(s: Selection, replace = false) {
  const path = window.location.pathname + '?' + publicQuery(s);
  if (replace) window.history.replaceState(null, '', path);
  else window.history.pushState(null, '', path);
  window.dispatchEvent(new Event('calendar-change'));
}

function readSelection(day: string, city: (typeof OBSERVATORY_CITIES)[number], tab: TodayTab) {
  if (!day) return null;
  try {
    const method = CALENDAR_METHODS[DAYLIGHT_RULE.id];
    return tab === 'week'
      ? method.week(day, city.coords, undefined, city.timeZone)
      : [method.day(day, city.coords, undefined, city.timeZone)];
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
}
function useReadings(day: string, city: (typeof OBSERVATORY_CITIES)[number], tab: TodayTab) {
  return useMemo(() => readSelection(day, city, tab), [day, city, tab]);
}
export function TodayDashboard({
  locale,
  grahaNames,
  starNames,
  rasiNames,
}: {
  locale: Locale;
  grahaNames: Readonly<Record<string, string>>;
  starNames: Readonly<Record<string, string>>;
  rasiNames: Readonly<Record<string, string>>;
}) {
  const t = useTranslations('todayPage');
  const p = useTranslations('paper');
  const feedback = useFeedback();

  const clockMs = useSyncExternalStore(
    subscribeClock,
    () => currentTickMs,
    () => 0,
  );
  const search = useSyncExternalStore(subscribeRoute, getSearch, () => null);
  const { selection, invalid, revised } = useMemo(() => parseSelection(search ?? ''), [search]);
  const tab = selection.view;
  const city = OBSERVATORY_CITIES.find((c) => c.id === selection.city)!;
  const liveNow = new Date(clockMs);
  const current = clockMs ? localDay(liveNow, city.timeZone) : '';
  const day = selection.date ?? current;
  const isToday = day === current;
  const reference = selection.method === VAKYA_REFERENCE.id;
  const readings = useReadings(invalid || reference || !current ? '' : day, city, tab);
  useEffect(() => {
    if (search === null || invalid || revised) return;
    if (!new URLSearchParams(search).has('city')) navigate(selection, true);
    if (selection.method === DAYLIGHT_RULE.id && selection.view === 'week') {
      const focus = window.history.state?.calendarFocus;
      if (typeof focus === 'string') document.getElementById('day-' + focus)?.focus();
    }
  }, [selection, search, invalid, revised]);
  if (search === null || !clockMs) return <Waiting label={t('loading')} />;
  if (invalid || (!reference && !readings))
    return (
      <button
        type="button"
        className="alm-lost"
        onClick={() =>
          navigate(
            { method: DAYLIGHT_RULE.id, city: 'chennai', view: 'panchangam', date: null },
            true,
          )
        }
      >
        {t('invalid')}
      </button>
    );
  const update = (patch: Partial<Selection>) => navigate({ ...selection, ...patch });
  const step = (by: number) => {
    feedback.play('paperTear');
    update({ date: addDays(day, by) });
  };
  const sheet = getDay(day, city.id);
  const { reading } = sheet;

  const controls = (
    <div className="alm-controls">
      <div className="alm-steps">
        <button type="button" aria-label={t('prevDay')} onClick={() => step(-1)}>
          <ChevronLeft className="size-7" aria-hidden />
        </button>
        <input
          type="date"
          aria-label={t('dateLabel')}
          min="1900-01-01"
          max="2100-12-31"
          value={day}
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid) update({ date: e.target.value });
          }}
        />
        <button type="button" aria-label={t('nextDay')} onClick={() => step(1)}>
          <ChevronRight className="size-7" aria-hidden />
        </button>
      </div>
      <label className="alm-city">
        <MapPin className="size-5" aria-hidden />
        <span className="sr-only">{t('cityLabel')}</span>
        <select
          value={city.id}
          onChange={(e) => {
            rememberCity(e.target.value);
            feedback.play('waterDrop');
            update({ city: e.target.value });
          }}
        >
          {OBSERVATORY_CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {pick(c.name, locale)}
            </option>
          ))}
        </select>
      </label>
      {!isToday && (
        <button
          type="button"
          className="alm-today"
          onClick={() => {
            feedback.play('tap');
            update({ date: null });
          }}
        >
          {t('todayBtn')}
        </button>
      )}
    </div>
  );
  const methods = (
    <div className="alm-method">
      <p>{t('calendarMethod')}</p>
      <Segmented<MethodId>
        label={t('calendarMethod')}
        value={selection.method}
        options={[
          { value: DAYLIGHT_RULE.id, label: t('drikMethod') },
          { value: VAKYA_REFERENCE.id, label: t('vakyaMethod') },
        ]}
        onChange={(method) => update({ method })}
      />
    </div>
  );
  if (reference)
    return (
      <div className="alm-page">
        {controls}
        <VakyaReference day={day} locale={locale} city={city.id} revised={revised} />
        {methods}
      </div>
    );
  if (!readings) return null;

  return (
    <div className="alm-page">
      {revised && <p role="alert">{t('revised')}</p>}
      {controls}
      <header
        className="alm-head"
        style={{ background: sheet.paper.ground, color: sheet.paper.ink }}
      >
        <b aria-hidden>{sheet.number}</b>
        <div>
          <h2>
            {dateWords(day, locale, { weekday: 'long' })}
            <span>
              {dateWords(day, locale, { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </h2>
          <p>
            {pick(reading.tamilMonth.name, locale)} {reading.tamilDay},{' '}
            {pick(reading.tamilYear, locale)}
          </p>
          {dayNames(sheet).length > 0 && (
            <p>
              {dayNames(sheet)
                .map((n) => pick(n, locale))
                .join(', ')}
            </p>
          )}
        </div>
      </header>
      <Segmented<TodayTab>
        label={t('views')}
        value={tab}
        onChange={(view) => {
          feedback.play('toggle');
          update({ view });
        }}
        options={[
          { value: 'panchangam', label: t('tabs.panchangam') },
          { value: 'week', label: t('tabs.week') },
          { value: 'sheet', label: t('tabs.sheet') },
        ]}
      />

      {tab === 'panchangam' && (
        <Almanac
          day={sheet}
          now={isToday ? clockMs : 0}
          locale={locale}
          rasiNames={rasiNames}
          grahaNames={grahaNames}
        />
      )}
      {tab === 'sheet' && <DayPicture key={day + city.id} day={sheet} locale={locale} />}
      {tab === 'week' && (
        <table className="alm-week">
          <thead className="sr-only">
            <tr>
              <th scope="col">{t('dateLabel')}</th>
              <th scope="col">{t('tamilMonth')}</th>
              <th scope="col">{t('nallaNeram')}</th>
              <th scope="col">{t('rahuKalam')}</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((r) => {
              const paper = quickPaper(r.civilDate);
              const on = getDay(r.civilDate, city.id);
              const words = (list: readonly { start: Date; end: Date }[]) =>
                list.map((w) => (
                  <span key={+w.start}>
                    {spanWords(w.start, w.end, city.timeZone, locale).text}
                  </span>
                ));
              return (
                <tr key={r.civilDate} style={{ background: paper.ground, color: paper.ink }}>
                  <th scope="row">
                    <button
                      type="button"
                      id={'day-' + r.civilDate}
                      aria-label={dateWords(r.civilDate, locale, { dateStyle: 'full' })}
                      onClick={() => {
                        window.history.replaceState(
                          { calendarFocus: r.civilDate },
                          '',
                          window.location.href,
                        );
                        feedback.play('tap');
                        update({ date: r.civilDate, view: 'panchangam' });
                      }}
                    >
                      <b>{on.number}</b>
                      {dateWords(r.civilDate, locale, { weekday: 'short' })}
                    </button>
                  </th>
                  <td>
                    {pick(r.tamilMonth.name, locale)} {r.tamilDay}, {pick(r.tamilYear, locale)}
                    <small>
                      {pick(r.thithi.name, locale)}, {starNames[r.nakshatram.id]}
                    </small>
                  </td>
                  <td>
                    <small>{p(`names.${on.good.id}`)}</small>
                    {words(on.good.windows)}
                  </td>
                  <td>
                    <small>{t('rahuKalam')}</small>
                    {words(on.rahu.windows)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <CalendarShare
        key={day + city.id + tab}
        selection={selection}
        day={readings[0]!}
        city={city}
        locale={locale}
      />
      {methods}
    </div>
  );
}
