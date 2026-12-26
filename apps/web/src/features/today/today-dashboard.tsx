'use client';

import {
  approximateTamilMonth,
  computeNaazhigai,
  computeWeekdayKalams,
  OBSERVATORY_CITIES,
} from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, cn, GRAHA_WORLDS, KuduFrame, OlaiSurface } from '@naazhi/ui';
import { ArrowRight, Clock, Sunrise, Sunset } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

const SSR_SNAPSHOT = Date.parse('2026-03-21T06:00:00Z');
let currentMinuteMs = Math.floor(Date.now() / 6000) * 6000;
const clockListeners = new Set<() => void>();
let clockTimer: number | null = null;

function subscribeClock(listener: () => void) {
  clockListeners.add(listener);
  if (typeof window !== 'undefined' && clockTimer === null) {
    currentMinuteMs = Math.floor(Date.now() / 6000) * 6000;
    clockTimer = window.setInterval(() => {
      currentMinuteMs = Math.floor(Date.now() / 6000) * 6000;
      clockListeners.forEach((l) => l());
    }, 6000);
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockTimer !== null) {
      window.clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}
const getClientClock = () => currentMinuteMs;
const getServerClock = () => SSR_SNAPSHOT;

function fmtTime(date: Date, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

/**
 * Interactive "Today in Tamil Time" live observatory instrument:
 * - City selector (Tamil Nadu & global Tamil diaspora)
 * - Live ticking Naazhigai / Vinaadi copper water-clock gauge
 * - Today's ruling Graha (Vaaram) with live 3D planet
 * - Exact local Sunrise, Sunset, Rahu Kalam, Yamagandam, Gulikai & Nalla Neram
 * - Visual 8-segment daylight bar + "How this was calculated" open arithmetic
 */
export function TodayDashboard({
  locale,
  grahas,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
}) {
  const t = useTranslations('todayPage');
  const nt = useTranslations('naazhigai');
  const feedback = useFeedback();

  const [cityId, setCityId] = useState('chennai');
  const clockMs = useSyncExternalStore(subscribeClock, getClientClock, getServerClock);
  const clockDate = useMemo(() => new Date(clockMs), [clockMs]);

  const city = useMemo(
    () => OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? OBSERVATORY_CITIES[0]!,
    [cityId],
  );

  const cityWeekday = useMemo(() => {
    const weekdayName = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: city.timeZone,
    }).format(clockDate);
    const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return map[weekdayName] ?? clockDate.getDay();
  }, [clockDate, city.timeZone]);

  const naazhi = useMemo(() => computeNaazhigai(clockDate, city.coords), [clockDate, city.coords]);
  const kalams = useMemo(
    () => computeWeekdayKalams(clockDate, city.coords, cityWeekday),
    [clockDate, city.coords, cityWeekday],
  );
  const tamilMonth = useMemo(() => approximateTamilMonth(clockDate), [clockDate]);
  const lord = grahas.find((g) => g.id === kalams.rulingGraha) ?? grahas[0]!;
  const world = GRAHA_WORLDS[lord.id];

  const segments = Array.from({ length: 8 }, (_, idx) => {
    const seg = idx + 1;
    const isRahu = kalams.rahuKalam.segment === seg;
    const isYama = kalams.yamagandam.segment === seg;
    const isGulikai = kalams.gulikai.segment === seg;
    const isNalla = kalams.nallaNeram.some((w) => w.segment === seg);
    const segMs = (kalams.sunset.getTime() - kalams.sunrise.getTime()) / 8;
    const start = new Date(kalams.sunrise.getTime() + idx * segMs);
    const end = new Date(kalams.sunrise.getTime() + seg * segMs);
    return { seg, isRahu, isYama, isGulikai, isNalla, start, end };
  });

  const fillPct = Math.round(((naazhi.vinaadi + 1) / 60) * 100);

  return (
    <div className="space-y-14">
      {/* City Selector Strip */}
      <div className="space-y-3">
        <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
          {t('cityLabel')}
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
                  setCityId(c.id);
                  feedback.play('waterDrop');
                }}
                className={cn(
                  'chola-bevel-sm cursor-pointer border px-3.5 py-1.5 text-xs font-medium transition-[border-color,background-color,color,transform] duration-200 active:scale-[0.97]',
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

      {/* Top Row: Live Copper Naazhi Water Clock + Today's Ruling Graha */}
      <div className="grid gap-6 lg:grid-cols-12">
        <KuduFrame crown className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                {nt('live')} · {pick(city.name, locale)}
              </p>
              <div className="flex flex-wrap items-baseline gap-4">
                <p className="font-display text-6xl leading-none text-gold-bright tabular-nums sm:text-7xl">
                  {naazhi.naazhigai}
                  <span className="text-2xl text-muted"> / 60</span>
                </p>
                <span className="font-tamil-serif text-3xl text-ink">
                  {toTamilNumerals(naazhi.naazhigai)} {nt('unit')}{' '}
                  <span className="text-xl text-gold">
                    {toTamilNumerals(naazhi.vinaadi)} {nt('vinaadi')}
                  </span>
                </span>
              </div>
              <p className="text-sm text-ink-soft">
                {nt(`sirupozhudhu.${naazhi.sirupozhudhu}`)} · {t('tamilMonth')}:{' '}
                <strong className="text-ink">{pick(tamilMonth.name, locale)}</strong> (
                {pick(tamilMonth.season, locale)})
              </p>
            </div>

            {/* Animated Copper Naazhi Vattil Water Bowl Fill Gauge */}
            <div className="flex flex-col items-center gap-1.5">
              <svg viewBox="0 0 96 76" className="h-16 w-20" aria-hidden>
                <defs>
                  <clipPath id="bowlClip">
                    <path d="M12 16 Q16 62 48 64 Q80 62 84 16 Z" />
                  </clipPath>
                </defs>
                <rect
                  x="10"
                  y={64 - (fillPct / 100) * 46}
                  width="76"
                  height="52"
                  fill="var(--nz-patina)"
                  fillOpacity="0.65"
                  clipPath="url(#bowlClip)"
                />
                <path
                  d="M12 16 Q16 62 48 64 Q80 62 84 16 Z"
                  fill="none"
                  stroke="#edc46e"
                  strokeWidth="2"
                />
                <circle cx="48" cy="64" r="2.2" fill="var(--nz-kungumam)" />
              </svg>
              <span className="font-mono text-[0.62rem] text-muted">{fillPct}%</span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-3">
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                <Sunrise className="size-3.5 text-gold" aria-hidden /> {t('sunrise')}
              </dt>
              <dd className="font-display text-2xl text-ink">
                {fmtTime(kalams.sunrise, city.timeZone, locale)}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                <Sunset className="size-3.5 text-gold" aria-hidden /> {t('sunset')}
              </dt>
              <dd className="font-display text-2xl text-ink">
                {fmtTime(kalams.sunset, city.timeZone, locale)}
              </dd>
            </div>
            <div className="col-span-2 space-y-1 sm:col-span-1">
              <dt className="flex items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                <Clock className="size-3.5 text-gold" aria-hidden /> {t('vaaram')}
              </dt>
              <dd className="font-display text-2xl text-ink">{pick(kalams.vaaram, locale)}</dd>
            </div>
          </dl>
        </KuduFrame>

        {/* Today's Ruling Graha Card */}
        <div
          className="relative flex flex-col justify-between gap-6 border border-line-strong p-6 sm:p-8 lg:col-span-5"
          style={{
            background: `radial-gradient(circle at 75% 40%, ${world.glow}, ${world.bg} 72%)`,
          }}
        >
          <div className="grid grid-cols-12 items-center gap-4">
            <div className="col-span-7 space-y-2">
              <p className="font-mono text-[0.65rem] tracking-[0.18em] text-gold-bright uppercase lang-ta:font-sans lang-ta:normal-case">
                {t('vaaram')}
              </p>
              <h2 className="font-display text-4xl text-ink">{lord.name}</h2>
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

      {/* Rahu Kalam, Yamagandam, Gulikai & Nalla Neram Cards */}
      <section className="space-y-8">
        <AdhishthanaRule numeral="௨" label={t('daylightBar')} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 border border-kungumam/55 bg-surface p-5">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-kungumam uppercase">
              {t('rahuKalam')}
            </p>
            <p className="font-display text-2xl text-ink">
              {fmtTime(kalams.rahuKalam.start, city.timeZone, locale)} –{' '}
              {fmtTime(kalams.rahuKalam.end, city.timeZone, locale)}
            </p>
            <p className="text-xs text-muted">
              {t('segmentNote', { seg: kalams.rahuKalam.segment, mins: kalams.segmentMinutes })}
            </p>
          </div>

          <div className="space-y-2 border border-line-strong bg-surface p-5">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-gold uppercase">
              {t('yamagandam')}
            </p>
            <p className="font-display text-2xl text-ink">
              {fmtTime(kalams.yamagandam.start, city.timeZone, locale)} –{' '}
              {fmtTime(kalams.yamagandam.end, city.timeZone, locale)}
            </p>
            <p className="text-xs text-muted">
              {t('segmentNote', { seg: kalams.yamagandam.segment, mins: kalams.segmentMinutes })}
            </p>
          </div>

          <div className="space-y-2 border border-line bg-surface p-5">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-ink-soft uppercase">
              {t('gulikai')}
            </p>
            <p className="font-display text-2xl text-ink">
              {fmtTime(kalams.gulikai.start, city.timeZone, locale)} –{' '}
              {fmtTime(kalams.gulikai.end, city.timeZone, locale)}
            </p>
            <p className="text-xs text-muted">
              {t('segmentNote', { seg: kalams.gulikai.segment, mins: kalams.segmentMinutes })}
            </p>
          </div>

          <div className="space-y-2 border border-patina/70 bg-surface p-5">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-patina uppercase">
              {t('nallaNeram')}
            </p>
            <div className="space-y-1 font-display text-xl text-ink">
              {kalams.nallaNeram.map((w) => (
                <p key={w.segment}>
                  {fmtTime(w.start, city.timeZone, locale)} –{' '}
                  {fmtTime(w.end, city.timeZone, locale)}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Visual 8-Part Daylight Bar + Open Arithmetic on Panai Olai */}
        <OlaiSurface sattam epigraph={t('howComputed')}>
          <div className="space-y-5">
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {segments.map((s) => (
                <div
                  key={s.seg}
                  className={cn(
                    'flex flex-col justify-between border p-2.5 text-center',
                    s.isRahu
                      ? 'border-kungumam bg-kungumam/15 text-kungumam'
                      : s.isYama
                        ? 'border-gold bg-gold/18 text-olai-ink'
                        : s.isGulikai
                          ? 'border-olai-line bg-olai-ink/10 text-olai-ink'
                          : s.isNalla
                            ? 'border-patina bg-patina/18 text-olai-ink'
                            : 'border-olai-line bg-olai-surface text-olai-soft',
                  )}
                >
                  <span className="font-tamil-serif text-xs">{toTamilNumerals(s.seg)}</span>
                  <span className="my-1 text-[0.65rem] font-semibold">
                    {s.isRahu
                      ? t('rahuKalam')
                      : s.isYama
                        ? t('yamagandam')
                        : s.isGulikai
                          ? t('gulikai')
                          : s.isNalla
                            ? t('nallaNeram')
                            : '·'}
                  </span>
                  <span className="font-mono text-[0.58rem] opacity-80">
                    {fmtTime(s.start, city.timeZone, locale)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-olai-soft">{t('howComputedBody')}</p>
          </div>
        </OlaiSurface>
      </section>
    </div>
  );
}
