'use client';

import { fmtTime } from '@/lib/calendar-time';
import {
  addDays,
  localDay,
  CALENDAR_METHODS,
  DAYLIGHT_RULE,
  daylightKalams,
  computeNaazhigai,
  OBSERVATORY_CITIES,
  VAARAM_INFO,
  WEEKDAY_SOOLAM,
} from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, cn, GRAHA_WORLDS, KuduFrame, OlaiSurface, Segmented } from '@naazhi/ui';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  ChandraPhaseIcon,
  NaazhiBowlIcon,
  OlaiStylusIcon,
  RasiKattamIcon,
  SoolamCompassIcon,
  StarMansionIcon,
  SuryaRadiantIcon,
  TimeWheelIcon,
} from '@/components/icons/tamil-icons';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import { VakyaReference } from './vakya-reference';
import { householdText } from '@/lib/household';
import { CalendarShare } from './calendar-share';
import {
  parseSelection,
  publicQuery,
  rememberCity,
  VAKYA_REFERENCE,
  type MethodId,
  type Selection,
  type TodayTab,
} from './selection';
import { TamilDailySheet } from './tamil-daily-sheet';
import { TimeWheel24h } from './time-wheel-24h';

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

function fmtShortDate(date: Date, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(date);
}

// Illustrative 12-hour chart. Derive it from the same weekday maps as the dial.
const STANDARD_WEEKDAY_TABLE = [1, 2, 3, 4, 5, 6, 0].map((day) => {
  const k = daylightKalams(new Date('2000-01-01T06:00Z'), new Date('2000-01-01T18:00Z'), day);
  const range = (w: typeof k.rahuKalam) =>
    w.start.toISOString().slice(11, 16) + ' – ' + w.end.toISOString().slice(11, 16);
  return { day, rahu: range(k.rahuKalam), yama: range(k.yamagandam), gulikai: range(k.gulikai) };
});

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
  grahas,
  starNames,
  rasiNames,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
  starNames: Readonly<Record<string, string>>;
  rasiNames: Readonly<Record<string, string>>;
}) {
  const t = useTranslations('todayPage');
  const nt = useTranslations('naazhigai');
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
  const cityName = pick(city.name, locale);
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
  if (search === null || !clockMs) return <p role="status">{t('loading')}</p>;
  if (invalid || (!reference && !readings))
    return (
      <button
        type="button"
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
  const controls = (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
          {t('cityLabel')} · {pick(city.region, locale)}
        </p>
        <div className="flex flex-wrap gap-2">
          {OBSERVATORY_CITIES.map((c) => {
            const on = c.id === city.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  rememberCity(c.id);
                  update({ city: c.id });
                  feedback.play('waterDrop');
                }}
                className={cn(
                  'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-[border-color,background-color,color,transform] duration-200 active:scale-[0.97]',
                  on
                    ? 'border-gold bg-gold/18 text-gold-bright'
                    : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                {pick(c.name, locale)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        {/* Yesterday / Today / Tomorrow Stepper + Direct Any-Date Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                update({ date: addDays(day, -1) });
                feedback.play('tick');
              }}
              className="chola-bevel-sm inline-flex cursor-pointer items-center gap-1 border border-line bg-surface px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-gold hover:text-ink"
            >
              <ChevronLeft className="size-3.5" aria-hidden />
              {t('prevDay')}
            </button>
            <button
              type="button"
              onClick={() => {
                update({ date: null });
                feedback.play('tap');
              }}
              className={cn(
                'chola-bevel-sm cursor-pointer border px-3.5 py-1.5 text-xs font-medium transition-colors',
                isToday
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-surface text-ink-soft hover:border-gold hover:text-ink',
              )}
            >
              {t('todayBtn')}
            </button>
            <button
              type="button"
              onClick={() => {
                update({ date: addDays(day, 1) });
                feedback.play('tick');
              }}
              className="chola-bevel-sm inline-flex cursor-pointer items-center gap-1 border border-line bg-surface px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-gold hover:text-ink"
            >
              {t('nextDay')}
              <ChevronRight className="size-3.5" aria-hidden />
            </button>
          </div>

          <input
            type="date"
            aria-label={t('dateLabel')}
            min="1900-01-01"
            max="2100-12-31"
            value={day}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid) update({ date: e.target.value });
            }}
            className="chola-bevel-sm cursor-pointer border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-soft transition-colors hover:border-gold focus:border-gold focus:outline-none"
          />
        </div>

        {/* 3 Switchable View Modes (Full Panchangam · Wall-Calendar Sheet · Next 7 Days) */}
        {!reference && (
          <Segmented<TodayTab>
            label={t('eyebrow')}
            size="sm"
            value={tab}
            onChange={(next) => {
              update({ view: next });
              feedback.play('toggle');
            }}
            options={[
              { value: 'panchangam', label: t('tabs.panchangam') },
              { value: 'sheet', label: t('tabs.sheet') },
              { value: 'week', label: t('tabs.week') },
            ]}
          />
        )}
      </div>
      <Segmented<MethodId>
        className="flex-wrap"
        size="sm"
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
      <div className="space-y-6">
        {controls}
        <VakyaReference day={day} locale={locale} city={city.id} revised={revised} />
      </div>
    );
  if (!readings) return null;
  const panchangam = readings[0]!;
  const sevenDays = readings;
  const targetDate = panchangam.date;
  const targetWeekday = panchangam.kalams.weekday;
  const naazhi = computeNaazhigai(liveNow, city.coords);

  const lord = grahas.find((g) => g.id === panchangam.kalams.rulingGraha) ?? grahas[0]!;
  const world = GRAHA_WORLDS[lord.id];
  const fillPct = Math.round(((naazhi.vinaadi + 1) / 60) * 100);
  const starName = starNames[panchangam.nakshatram.id] ?? panchangam.nakshatram.id;
  const nextStarName = panchangam.nakshatram.nextId
    ? (starNames[panchangam.nakshatram.nextId] ?? panchangam.nakshatram.nextId)
    : null;

  return (
    <div className="space-y-14">
      {revised && <p role="alert">{t('revised')}</p>}
      {controls}
      {/* =====================================================================
          MODE 2: HEIRLOOM TAMIL DAILY WALL-CALENDAR SHEET ("தினசரி நாள்காட்டி")
         ===================================================================== */}
      <CalendarShare
        key={day + city.id + tab}
        selection={selection}
        day={panchangam}
        city={city}
        locale={locale}
      />
      {tab === 'sheet' && (
        <TamilDailySheet
          panchangam={panchangam}
          cityName={cityName}
          timeZone={city.timeZone}
          locale={locale}
          starName={starName}
          nextStarName={nextStarName}
          rasiNames={rasiNames}
          cityId={city.id}
          liveNowMs={isToday ? clockMs : null}
          labels={{
            download: t('downloadSheet'),
            saved: t('sheetSaved'),
            nallaNeram: t('nallaNeram'),
            rahuKalam: t('rahuKalam'),
            yamagandam: t('yamagandam'),
            gulikai: t('gulikai'),
            soolam: t('soolam'),
            thithi: t('thithi'),
            nakshatram: t('nakshatram'),
            yogam: t('yogam'),
            karanam: t('karanam'),
            chandrashtamam: t('chandrashtamam'),
            chandraBalaTitle: t('chandraBalaTitle'),
          }}
        />
      )}

      {/* =====================================================================
          MODE 3: NEXT 7 DAYS PANCHANGAM STRIP
         ===================================================================== */}
      {tab === 'week' && (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line-strong bg-surface-strong font-mono text-[0.65rem] tracking-[0.16em] text-gold uppercase">
                <th className="p-4">{t('dateLabel')}</th>
                <th className="p-4">{t('tamilMonth')}</th>
                <th className="p-4">{t('thithi')}</th>
                <th className="p-4">{t('nakshatram')}</th>
                <th className="p-4">
                  {t('nallaNeram')} · {t('gowriNallaNeram')}
                  <br />
                  {panchangam.household && t('householdBasis')}
                </th>
                <th className="p-4">{t('rahuKalam')}</th>
              </tr>
            </thead>
            <tbody>
              {sevenDays.map((day) => (
                <tr
                  key={day.civilDate}
                  onClick={() => {
                    window.history.replaceState(
                      { calendarFocus: day.civilDate },
                      '',
                      window.location.href,
                    );
                    update({ date: day.civilDate, view: 'panchangam' });
                    feedback.play('tap');
                  }}
                  className="cursor-pointer border-b border-line transition-colors hover:bg-surface-strong"
                >
                  <td className="p-4">
                    <button
                      type="button"
                      id={'day-' + day.civilDate}
                      className="font-medium text-ink"
                    >
                      {fmtShortDate(day.date, city.timeZone, locale)}
                    </button>
                    <p className="text-xs text-muted">{pick(day.kalams.vaaram, locale)}</p>
                  </td>
                  <td className="p-4 font-tamil-serif text-gold-bright">
                    {pick(day.tamilMonth.name, locale)} {day.tamilDay} ·{' '}
                    <span className="text-xs text-ink-soft">{pick(day.tamilYear, locale)}</span>
                  </td>
                  <td className="p-4 text-ink">
                    {pick(day.thithi.name, locale)}
                    <span className="block text-xs text-muted">{pick(day.paksham, locale)}</span>
                  </td>
                  <td className="p-4 text-ink">
                    {starNames[day.nakshatram.id] ?? day.nakshatram.id}
                  </td>
                  <td className="p-4">
                    {householdText(day.household, 'nallaNeram', t('pending'))}
                    {day.household && (
                      <div>
                        {t('gowriNallaNeram')} ·{' '}
                        {householdText(day.household, 'gowriNallaNeram', t('pending'))}
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-mono text-xs text-kungumam">
                    {fmtTime(day.kalams.rahuKalam.start, city.timeZone, locale)} –{' '}
                    {fmtTime(day.kalams.rahuKalam.end, city.timeZone, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* =====================================================================
          MODE 1: FULL PANCHANGAM + 24H BRASS TIME WHEEL + GOWRI + CHANDRA BALA
         ===================================================================== */}
      {tab === 'panchangam' && (
        <div className="space-y-16">
          {/* Hero Row: Tamil Solar Date & Live Naazhigai + Today's Ruling Graha */}
          <div className="grid gap-6 lg:grid-cols-12">
            <KuduFrame crown className="flex flex-col justify-between gap-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2.5">
                  <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.18em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                    <ChandraPhaseIcon
                      phase={panchangam.lunarPhase}
                      className="size-4 text-gold-bright"
                    />
                    {fmtShortDate(targetDate, city.timeZone, locale)} · {cityName}
                  </p>
                  <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
                    {pick(panchangam.tamilMonth.name, locale)} {panchangam.tamilDay}
                    <span className="ml-3 font-tamil-serif text-2xl text-gold-bright">
                      {pick(panchangam.tamilYear, locale)}
                    </span>
                  </h2>
                  <p className="text-sm text-ink-soft">
                    {pick(panchangam.paksham, locale)} · {pick(panchangam.nokkuNaal, locale)} ·{' '}
                    {pick(panchangam.tamilMonth.season, locale)}
                  </p>
                  {isToday && (
                    <p className="font-mono text-xs text-gold-bright lang-ta:font-sans">
                      {t('since', { date: localDay(naazhi.sunrise, city.timeZone) })} ·{' '}
                      {toTamilNumerals(naazhi.naazhigai)} {nt('unit')}{' '}
                      {toTamilNumerals(naazhi.vinaadi)} {nt('vinaadi')} ({naazhi.naazhigai}/60) ·{' '}
                      {nt(`sirupozhudhu.${naazhi.sirupozhudhu}`)}
                    </p>
                  )}
                </div>

                {isToday && (
                  <div className="flex flex-col items-center gap-1">
                    <NaazhiBowlIcon fillPct={fillPct} className="h-14 w-18 text-gold-bright" />
                    <span className="font-mono text-[0.62rem] text-muted">{fillPct}%</span>
                  </div>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-muted uppercase">
                    <SuryaRadiantIcon className="size-3.5 text-gold" /> {t('sunrise')}
                  </dt>
                  <dd className="font-display text-xl text-ink">
                    {fmtTime(panchangam.kalams.sunrise, city.timeZone, locale)}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-muted uppercase">
                    <SuryaRadiantIcon className="size-3.5 text-kungumam" /> {t('sunset')}
                  </dt>
                  <dd className="font-display text-xl text-ink">
                    {fmtTime(panchangam.kalams.sunset, city.timeZone, locale)}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-muted uppercase">
                    <RasiKattamIcon className="size-3.5 text-gold" /> {t('liveLagnam')}
                  </dt>
                  <dd className="font-display text-xl text-gold-bright">
                    <Link href={`/rasis/${panchangam.sunriseLagnam}`} className="hover:underline">
                      {rasiNames[panchangam.sunriseLagnam] ?? panchangam.sunriseLagnam}
                    </Link>
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-muted uppercase">
                    <SoolamCompassIcon className="size-3.5 text-gold" /> {t('soolam')}
                  </dt>
                  <dd className="font-display text-lg text-ink">
                    {pick(panchangam.soolam.direction, locale)} ·{' '}
                    <span className="text-sm text-ink-soft">
                      {pick(panchangam.soolam.parigaram, locale)}
                    </span>
                  </dd>
                </div>
              </dl>
            </KuduFrame>

            {/* Today's Ruling Graha (Vaaram) */}
            <div
              className="relative flex flex-col justify-between gap-6 border border-line-strong p-6 sm:p-8 lg:col-span-5"
              style={{
                background: `radial-gradient(circle at 75% 40%, ${world.glow}, ${world.bg} 72%)`,
              }}
            >
              <div className="grid grid-cols-12 items-center gap-4">
                <div className="col-span-7 space-y-2">
                  <p className="font-mono text-[0.65rem] tracking-[0.18em] text-gold-bright uppercase lang-ta:font-sans lang-ta:normal-case">
                    {pick(panchangam.kalams.vaaram, locale)}
                  </p>
                  <h3 className="font-display text-4xl text-ink">{lord.name}</h3>
                  <p className="font-tamil-serif text-base text-gold-bright/90">{lord.alt}</p>
                  <p className="text-xs leading-relaxed text-ink-soft">{lord.epithet}</p>
                </div>
                <div className="col-span-5 aspect-square">
                  <Planet graha={lord.id} label={lord.name} fill={0.86} className="size-full" />
                </div>
              </div>
              <Link
                href={`/grahas/${lord.id}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-gold-bright hover:underline"
              >
                {lord.name} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Interactive 24-Hour Brass Time Wheel + Five Limbs (Pancha Angam) */}
          <section className="space-y-8">
            <AdhishthanaRule numeral="௨" label={t('daylightBar')} />

            <div className="grid items-start gap-8 lg:grid-cols-12">
              <KuduFrame className="lg:col-span-5">
                <p className="mb-4 flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.18em] text-gold uppercase">
                  <TimeWheelIcon className="size-4" /> 24H · {cityName}
                </p>
                <TimeWheel24h
                  panchangam={panchangam}
                  timeZone={city.timeZone}
                  locale={locale}
                  now={isToday ? liveNow : null}
                  labels={{
                    rahuKalam: t('rahuKalam'),
                    yamagandam: t('yamagandam'),
                    gulikai: t('gulikai'),
                    nallaNeram: t('nallaNeram'),
                    abhijit: t('abhijit'),
                    tapHint: t('tapWheelHint'),
                  }}
                />
              </KuduFrame>

              <div className="space-y-6 lg:col-span-7">
                {/* Five Limbs Cards */}
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 border border-line bg-surface p-5">
                    <dt className="flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                      <ChandraPhaseIcon phase={panchangam.lunarPhase} className="size-4" />
                      {t('thithi')}
                    </dt>
                    <dd className="font-display text-2xl text-ink">
                      {pick(panchangam.thithi.name, locale)}
                    </dd>
                    <p className="text-xs text-muted">
                      {pick(panchangam.paksham, locale)}
                      {panchangam.thithi.endsAt && panchangam.thithi.nextName && (
                        <>
                          {' · '}→ {pick(panchangam.thithi.nextName, locale)} (
                          {fmtTime(panchangam.thithi.endsAt, city.timeZone, locale)}
                          {localDay(panchangam.thithi.endsAt, city.timeZone) !== day && ' +1'})
                        </>
                      )}
                    </p>
                  </div>

                  <div className="space-y-1.5 border border-line bg-surface p-5">
                    <dt className="flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                      <StarMansionIcon className="size-4" />
                      {t('nakshatram')}
                    </dt>
                    <dd className="font-display text-2xl text-ink">
                      <Link
                        href={`/nakshatras/${panchangam.nakshatram.id}`}
                        className="hover:text-gold-bright hover:underline"
                      >
                        {starName}
                      </Link>
                    </dd>
                    <p className="text-xs text-muted">
                      {pick(panchangam.nokkuNaal, locale)}
                      {panchangam.nakshatram.endsAt && nextStarName && (
                        <>
                          {' · '}→ {nextStarName} (
                          {fmtTime(panchangam.nakshatram.endsAt, city.timeZone, locale)}
                          {localDay(panchangam.nakshatram.endsAt, city.timeZone) !== day && ' +1'})
                        </>
                      )}
                    </p>
                  </div>

                  <div className="space-y-1.5 border border-line bg-surface p-5">
                    <dt className="font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                      {t('yogam')} · {t('karanam')}
                    </dt>
                    <dd className="font-display text-xl text-ink">
                      {pick(panchangam.yogam.name, locale)} ·{' '}
                      {pick(panchangam.karanam.name, locale)}
                    </dd>
                    <p className="text-xs text-muted">
                      {t('chandrashtamam')}:{' '}
                      <Link
                        href={`/rasis/${panchangam.chandrashtamaRasi}`}
                        className="font-medium text-kungumam hover:underline"
                      >
                        {rasiNames[panchangam.chandrashtamaRasi] ?? panchangam.chandrashtamaRasi}
                      </Link>
                    </p>
                  </div>

                  <div className="space-y-1.5 border border-patina/60 bg-surface p-5">
                    <dt className="font-mono text-[0.65rem] tracking-[0.18em] text-patina uppercase">
                      {t('nallaNeram')}
                    </dt>
                    <dd className="font-display text-lg text-ink">
                      {householdText(panchangam.household, 'nallaNeram', t('pending'))}
                    </dd>
                    <dt className="text-sm text-patina">{t('gowriNallaNeram')}</dt>
                    <dd className="text-sm text-ink">
                      {householdText(panchangam.household, 'gowriNallaNeram', t('pending'))}
                      {panchangam.household && <div className="text-xs">{t('householdBasis')}</div>}
                    </dd>
                    <dt className="text-xs text-muted">{t('abhijit')}</dt>
                    <dd className="text-xs text-muted">
                      {fmtTime(panchangam.abhijitMuhurtham.start, city.timeZone, locale)} –{' '}
                      {fmtTime(panchangam.abhijitMuhurtham.end, city.timeZone, locale)}
                    </dd>
                  </div>
                </dl>

                {/* Open Arithmetic Explanation on Panai Olai */}
                <OlaiSurface sattam epigraph={t('howComputed')}>
                  <div className="flex items-start gap-3">
                    <OlaiStylusIcon className="mt-0.5 size-5 shrink-0 text-kungumam" />
                    <p className="text-sm leading-relaxed text-olai-soft">{t('howComputedBody')}</p>
                  </div>
                </OlaiSurface>
              </div>
            </div>
          </section>

          {/* Gowri Panchangam (Day 8 + Night 8) */}
          <section className="space-y-8">
            <AdhishthanaRule numeral="௩" label={t('gowriDay')} />
            <p className="text-sm leading-relaxed text-muted">{t('gowriMethod')}</p>
            <div className="grid gap-6 lg:grid-cols-2">
              {[
                { title: t('gowriDay'), slots: panchangam.gowri.day },
                { title: t('gowriNight'), slots: panchangam.gowri.night },
              ].map((block) => (
                <div key={block.title} className="space-y-3 border border-line bg-surface p-5">
                  <h3 className="font-mono text-xs tracking-[0.18em] text-gold uppercase lang-ta:font-sans lang-ta:normal-case">
                    {block.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {block.slots.map((slot) => (
                      <div
                        key={slot.index}
                        className={cn(
                          'border p-2.5 text-center',
                          slot.auspicious
                            ? 'border-patina/55 bg-patina/10 text-ink'
                            : 'border-kungumam/40 bg-kungumam/8 text-ink-soft',
                        )}
                      >
                        <p className="font-display text-base text-ink">{pick(slot.name, locale)}</p>
                        <p className="mt-0.5 font-mono text-[0.6rem] text-muted">
                          {fmtTime(slot.start, city.timeZone, locale)}{' '}
                          {localDay(slot.start, city.timeZone) !== day && ' +1'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Daily 12-Rasi Chandra Bala */}
          <section className="space-y-8">
            <AdhishthanaRule numeral="௪" label={t('chandraBalaTitle')} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {panchangam.chandraBala.map((cb) => (
                <Link
                  key={cb.rasi}
                  href={`/rasis/${cb.rasi}`}
                  className={cn(
                    'flex flex-col justify-between gap-2 border p-4 transition-colors hover:border-gold',
                    cb.isChandrashtamam
                      ? 'border-kungumam/65 bg-kungumam/10'
                      : 'border-line bg-surface',
                  )}
                >
                  <p className="font-display text-xl text-ink">{rasiNames[cb.rasi] ?? cb.rasi}</p>
                  <p
                    className={cn(
                      'text-xs font-medium',
                      cb.isChandrashtamam ? 'text-kungumam' : 'text-gold-bright',
                    )}
                  >
                    {pick(cb.theme, locale)}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* Standard Weekday Rahu Kalam, Yamagandam, Gulikai & Soolam Reference Table (SEO Gold) */}
          <section className="space-y-8">
            <AdhishthanaRule numeral="௫" label={t('weekdayTableTitle')} />
            <div className="overflow-x-auto border border-line bg-surface">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line-strong bg-surface-strong font-mono text-[0.65rem] tracking-[0.16em] text-gold uppercase">
                    <th className="p-3.5">{t('vaaram')}</th>
                    <th className="p-3.5">{t('rahuKalam')}</th>
                    <th className="p-3.5">{t('yamagandam')}</th>
                    <th className="p-3.5">{t('gulikai')}</th>
                    <th className="p-3.5">{t('soolam')}</th>
                  </tr>
                </thead>
                <tbody>
                  {STANDARD_WEEKDAY_TABLE.map((row) => {
                    const info = VAARAM_INFO[row.day]!;
                    const s = WEEKDAY_SOOLAM[row.day]!;
                    const isTodayRow = row.day === targetWeekday;
                    return (
                      <tr
                        key={row.day}
                        className={cn('border-b border-line', isTodayRow && 'bg-gold/10 text-ink')}
                      >
                        <td className="p-3.5 font-medium text-ink">{pick(info.name, locale)}</td>
                        <td className="p-3.5 font-mono text-xs text-kungumam">{row.rahu}</td>
                        <td className="p-3.5 font-mono text-xs text-ink-soft">{row.yama}</td>
                        <td className="p-3.5 font-mono text-xs text-ink-soft">{row.gulikai}</td>
                        <td className="p-3.5 text-xs text-ink-soft">
                          {pick(s.direction, locale)} · {pick(s.parigaram, locale)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
