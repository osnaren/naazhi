'use client';

import {
  OBSERVATORY_CITIES,
  VIMSHOTTARI_DASA,
  dasaBalanceAtBirth,
  datedVimshottari,
  datedVimshottariFromBalance,
  natalChartAtLocalTime,
  type FixedDasaYear,
  type GrahaId,
  type NakshatraId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Button, GRAHA_WORLDS, Segmented } from '@naazhi/ui';
import { Copy, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { useNow } from '@/features/paper/use-now';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useSettings } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';
import './dasa.css';

type Mode = 'birth' | 'balance' | 'explore';
type YearRuleId = 'solar' | 'gregorian' | 'savana';

const YEAR_RULES: Record<YearRuleId, FixedDasaYear> = {
  solar: { id: 'solar-365.25', days: 365.25 },
  gregorian: { id: 'gregorian-365.2425', days: 365.2425 },
  savana: { id: 'savana-360', days: 360 },
};

const FRIENDS: Record<GrahaId, { friends: readonly GrahaId[]; enemies: readonly GrahaId[] }> = {
  suriyan: { friends: ['chandran', 'sevvai', 'guru'], enemies: ['sukran', 'sani'] },
  chandran: { friends: ['suriyan', 'budhan'], enemies: [] },
  sevvai: { friends: ['suriyan', 'chandran', 'guru'], enemies: ['budhan'] },
  budhan: { friends: ['suriyan', 'sukran'], enemies: ['chandran'] },
  guru: { friends: ['suriyan', 'chandran', 'sevvai'], enemies: ['budhan', 'sukran'] },
  sukran: { friends: ['budhan', 'sani'], enemies: ['suriyan', 'chandran'] },
  sani: { friends: ['budhan', 'sukran'], enemies: ['suriyan', 'chandran', 'sevvai'] },
  rahu: { friends: ['sukran', 'sani', 'budhan'], enemies: ['suriyan', 'chandran'] },
  kethu: { friends: ['sevvai', 'guru', 'sukran'], enemies: ['suriyan', 'chandran'] },
};

function relationBetween(a: GrahaId, b: GrahaId): 'same' | 'friend' | 'enemy' | 'neutral' {
  if (a === b) return 'same';
  const row = FRIENDS[a];
  if (row.friends.includes(b)) return 'friend';
  if (row.enemies.includes(b)) return 'enemy';
  return 'neutral';
}

export interface StarOption {
  readonly id: NakshatraId;
  readonly name: string;
}

const fmtDate = (d: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);

function spanLabel(
  start: Date,
  end: Date,
  t: ReturnType<typeof useTranslations<'dasaPage'>>,
): string {
  const days = Math.max(1, Math.round((+end - +start) / 86_400_000));
  const y = Math.floor(days / 365);
  const m = Math.floor((days % 365) / 30);
  const d = days % 30;
  const parts: string[] = [];
  if (y > 0) parts.push(t('yearsShort', { n: y }));
  if (m > 0) parts.push(t('monthsShort', { n: m }));
  if (y === 0 && d > 0) parts.push(t('daysShort', { n: d }));
  return parts.join(' ') || t('daysShort', { n: 1 });
}

/**
 * Dedicated 120-Year Vimshottari Mahadasa · Bhukti · Antharam Workbench.
 * Serves both families exploring the 120-year cycle and practicing Tamil astrologers reading charts.
 */
export function DasaWorkbench({
  locale,
  grahas,
  stars,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
  stars: readonly StarOption[];
}) {
  const t = useTranslations('dasaPage');
  const toastT = useTranslations('toast');
  const feedback = useFeedback();
  const preferredYear = useSettings((s) => s.dasaYear);
  const byGraha = useMemo(() => new Map(grahas.map((g) => [g.id, g])), [grahas]);

  const [mode, setMode] = useState<Mode>('birth');
  const [yearRule, setYearRule] = useState<YearRuleId>(preferredYear);
  const [birthDate, setBirthDate] = useState('1996-05-14');
  const [birthTime, setBirthTime] = useState('07:30');
  const [cityId, setCityId] = useState('chennai');
  const [fold, setFold] = useState<'earlier' | 'later'>('earlier');

  // Direct Dasa Balance inputs (for written Tamil jathagams)
  const [balanceLord, setBalanceLord] = useState<GrahaId>('guru');
  const [balYears, setBalYears] = useState(8);
  const [balMonths, setBalMonths] = useState(4);
  const [balDays, setBalDays] = useState(15);

  // Explore-by-star inputs
  const [exploreStarIndex, setExploreStarIndex] = useState(3); // Rohini
  const [exploreTravel, setExploreTravel] = useState(0.35);

  const [selectedMaha, setSelectedMaha] = useState<number | null>(null);
  const [selectedBhukti, setSelectedBhukti] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const nowMs = useNow();
  const city = OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? OBSERVATORY_CITIES[0]!;
  const maxBalanceForLord = VIMSHOTTARI_DASA.find((x) => x.graha === balanceLord)?.years ?? 20;

  const computed = useMemo(() => {
    const rule = YEAR_RULES[yearRule];
    try {
      if (mode === 'birth') {
        const res = natalChartAtLocalTime(
          { day: birthDate, time: birthTime, timeZone: city.timeZone, coords: city.coords },
          fold,
        );
        if (res.kind !== 'chart') {
          return { error: res.kind as 'ambiguous' | 'nonexistent' };
        }
        const moon = res.chart.planets.find((p) => p.graha === 'chandran')!;
        const bal = dasaBalanceAtBirth(moon.longitude);
        const dated = datedVimshottari(res.instant, moon.longitude, rule);
        return {
          birth: res.instant,
          star: moon.star,
          pada: moon.pada,
          moonDeg: moon.longitude % 30,
          balance: bal,
          periods: dated.periods,
        };
      }
      if (mode === 'balance') {
        const birth = new Date(`${birthDate}T00:00:00Z`);
        const rem = Math.min(
          maxBalanceForLord,
          Math.max(0, balYears + balMonths / 12 + balDays / 360),
        );
        const dated = datedVimshottariFromBalance(birth, balanceLord, rem, rule);
        return {
          birth,
          star: null,
          pada: null,
          moonDeg: null,
          balance: {
            lord: balanceLord,
            years: balYears,
            months: balMonths,
            days: balDays,
            remainingYears: rem,
          },
          periods: dated.periods,
        };
      }
      // Explore mode
      const birth = new Date(`${birthDate}T00:00:00Z`);
      const moonLon = (exploreStarIndex + exploreTravel) * (40 / 3);
      const bal = dasaBalanceAtBirth(moonLon);
      const dated = datedVimshottari(birth, moonLon, rule);
      return {
        birth,
        star: stars[exploreStarIndex]!.id,
        pada: (Math.min(3, Math.floor(exploreTravel * 4)) + 1) as 1 | 2 | 3 | 4,
        moonDeg: moonLon % 30,
        balance: bal,
        periods: dated.periods,
      };
    } catch {
      return { error: 'invalid' as const };
    }
  }, [
    balDays,
    balMonths,
    balYears,
    balanceLord,
    birthDate,
    birthTime,
    city.coords,
    city.timeZone,
    exploreStarIndex,
    exploreTravel,
    fold,
    maxBalanceForLord,
    mode,
    stars,
    yearRule,
  ]);

  const running = useMemo(() => {
    if ('error' in computed) return null;
    const mIdx = computed.periods.findIndex((p) => +p.start <= nowMs && nowMs < +p.end);
    if (mIdx < 0) return null;
    const m = computed.periods[mIdx]!;
    const bIdx = m.bhukti.findIndex((b) => +b.start <= nowMs && nowMs < +b.end);
    const b = m.bhukti[Math.max(0, bIdx)]!;
    const aIdx = b.antharam.findIndex((a) => +a.start <= nowMs && nowMs < +a.end);
    const a = b.antharam[Math.max(0, aIdx)]!;
    return { mIdx, bIdx: Math.max(0, bIdx), aIdx: Math.max(0, aIdx), m, b, a };
  }, [computed, nowMs]);

  const activeMahaIndex = selectedMaha ?? running?.mIdx ?? 0;
  const activeMaha = !('error' in computed) ? computed.periods[activeMahaIndex] : null;
  const activeBhuktiIndex = Math.min(
    8,
    selectedBhukti ?? (running && running.mIdx === activeMahaIndex ? running.bIdx : 0),
  );
  const activeBhukti = activeMaha ? activeMaha.bhukti[activeBhuktiIndex] : null;

  const copySummary = async () => {
    if ('error' in computed) return;
    const lines = [
      `${t('title')} (${YEAR_RULES[yearRule].id})`,
      `${t('birthDate')}: ${birthDate}`,
      `${t('dasaBalance')}: ${byGraha.get(computed.balance.lord)?.name ?? computed.balance.lord} — ${computed.balance.years}y ${computed.balance.months}m ${computed.balance.days}d`,
      ...(running
        ? [
            `${t('runningNow')}: ${byGraha.get(running.m.lord)?.name} · ${byGraha.get(running.b.lord)?.name} · ${byGraha.get(running.a.lord)?.name} (${fmtDate(running.a.start, locale)} – ${fmtDate(running.a.end, locale)})`,
          ]
        : []),
      '',
      ...computed.periods.map(
        (p) =>
          `${byGraha.get(p.lord)?.name}: ${fmtDate(p.start, locale)} – ${fmtDate(p.end, locale)}`,
      ),
      '',
      'https://naazhi.now',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      feedback.play('tap');
      showToast(toastT('copied'));
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard may be blocked in insecure contexts.
    }
  };

  return (
    <div className="dasa-root space-y-12">
      {/* Mode switcher & inputs */}
      <section className="dasa-panel nz-panel">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented<Mode>
            label={t('title')}
            value={mode}
            onChange={(next) => {
              feedback.play('toggle');
              setMode(next);
              setSelectedMaha(null);
              setSelectedBhukti(0);
            }}
            options={[
              { value: 'birth', label: t('modes.birth') },
              { value: 'balance', label: t('modes.balance') },
              { value: 'explore', label: t('modes.explore') },
            ]}
          />
          <label className="dasa-inline-field">
            <span>{t('yearRule')}</span>
            <select
              value={yearRule}
              onChange={(e) => {
                feedback.play('tick');
                setYearRule(e.target.value as YearRuleId);
              }}
            >
              <option value="solar">{t('yearRules.solar')}</option>
              <option value="gregorian">{t('yearRules.gregorian')}</option>
              <option value="savana">{t('yearRules.savana')}</option>
            </select>
          </label>
        </div>

        {mode === 'birth' && (
          <div className="dasa-grid-inputs">
            <label className="dasa-field">
              <span>{t('birthDate')}</span>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  setSelectedMaha(null);
                }}
              />
            </label>
            <label className="dasa-field">
              <span>{t('birthTime')}</span>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => {
                  setBirthTime(e.target.value);
                  setSelectedMaha(null);
                }}
              />
            </label>
            <label className="dasa-field">
              <span>{t('birthCity')}</span>
              <select value={cityId} onChange={(e) => setCityId(e.target.value)}>
                {OBSERVATORY_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pick(c.name, locale)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {mode === 'balance' && (
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">{t('balanceHint')}</p>
            <div className="dasa-grid-inputs">
              <label className="dasa-field">
                <span>{t('birthDate')}</span>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </label>
              <label className="dasa-field">
                <span>{t('balanceLord')}</span>
                <select
                  value={balanceLord}
                  onChange={(e) => {
                    const next = e.target.value as GrahaId;
                    setBalanceLord(next);
                    const cap = VIMSHOTTARI_DASA.find((x) => x.graha === next)?.years ?? 10;
                    setBalYears((y) => Math.min(y, Math.max(0, cap - 1)));
                  }}
                >
                  {VIMSHOTTARI_DASA.map((d) => (
                    <option key={d.graha} value={d.graha}>
                      {byGraha.get(d.graha)?.name ?? d.graha} ({d.years})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="dasa-field">
                  <span>{t('balanceYears')}</span>
                  <input
                    type="number"
                    min={0}
                    max={maxBalanceForLord}
                    value={balYears}
                    onChange={(e) =>
                      setBalYears(Math.min(maxBalanceForLord, Math.max(0, Number(e.target.value))))
                    }
                  />
                </label>
                <label className="dasa-field">
                  <span>{t('balanceMonths')}</span>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={balMonths}
                    onChange={(e) =>
                      setBalMonths(Math.min(11, Math.max(0, Number(e.target.value))))
                    }
                  />
                </label>
                <label className="dasa-field">
                  <span>{t('balanceDays')}</span>
                  <input
                    type="number"
                    min={0}
                    max={29}
                    value={balDays}
                    onChange={(e) => setBalDays(Math.min(29, Math.max(0, Number(e.target.value))))}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {mode === 'explore' && (
          <div className="dasa-grid-inputs">
            <label className="dasa-field">
              <span>{t('exploreStar')}</span>
              <select
                value={exploreStarIndex}
                onChange={(e) => {
                  feedback.play('tick');
                  setExploreStarIndex(Number(e.target.value));
                  setSelectedMaha(null);
                }}
              >
                {stars.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {idx + 1}. {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="dasa-field sm:col-span-2">
              <span>
                {t('exploreDegree')} · {Math.round(exploreTravel * 100)}% (Padam{' '}
                {Math.min(4, Math.floor(exploreTravel * 4) + 1)})
              </span>
              <input
                type="range"
                min={0}
                max={99}
                value={Math.round(exploreTravel * 100)}
                onChange={(e) => setExploreTravel(Number(e.target.value) / 100)}
                className="accent-[var(--nz-gold)]"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-ink-soft">{t('privacyNote')}</p>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button type="button" variant="outline" size="sm" onClick={copySummary}>
              <Copy className="size-4" aria-hidden />
              {copied ? t('copied') : t('copy')}
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden />
              {t('print')}
            </Button>
          </div>
        </div>
      </section>

      {'error' in computed ? (
        <div role="alert" className="nz-panel space-y-3 p-6">
          <p className="font-semibold text-ink">
            {computed.error === 'ambiguous' ? t('ambiguousTime') : t('nonexistentTime')}
          </p>
          {computed.error === 'ambiguous' && (
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setFold('earlier')}>
                {t('earlier')}
              </Button>
              <Button type="button" variant="outline" onClick={() => setFold('later')}>
                {t('later')}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Summary strip: Birth Dasa Balance + Currently Running Mahadasa/Bhukti/Antharam */}
          <section className="dasa-summary">
            <div className="nz-panel p-5">
              <p className="text-sm text-ink-soft">{t('dasaBalance')}</p>
              <p className="mt-1 font-display text-2xl text-ink">
                {byGraha.get(computed.balance.lord)?.name ?? computed.balance.lord}
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-gold-bright">
                {t('yearsShort', { n: computed.balance.years })}{' '}
                {t('monthsShort', { n: computed.balance.months })}{' '}
                {t('daysShort', { n: computed.balance.days })}
              </p>
              {computed.star && (
                <p className="mt-1 text-sm text-ink-soft">
                  {t('moonReading')}:{' '}
                  {stars.find((s) => s.id === computed.star)?.name ?? computed.star} · Padam{' '}
                  {computed.pada}
                </p>
              )}
            </div>

            {running && (
              <div className="nz-panel dasa-running p-5">
                <p className="text-sm font-semibold text-gold-bright">{t('runningNow')}</p>
                <p className="mt-1 font-display text-2xl text-ink">
                  {byGraha.get(running.m.lord)?.name} · {byGraha.get(running.b.lord)?.name} ·{' '}
                  {byGraha.get(running.a.lord)?.name}
                </p>
                <p className="mt-1 font-mono text-sm text-ink-soft">
                  {t('antharam')}: {fmtDate(running.a.start, locale)} –{' '}
                  {fmtDate(running.a.end, locale)}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {t('relationship')}:{' '}
                  <strong className="text-ink">
                    {t(`relations.${relationBetween(running.m.lord, running.b.lord)}`)}
                  </strong>
                </p>
              </div>
            )}
          </section>

          {/* Proportional 120-Year Mahadasa Ribbon */}
          <section className="space-y-4">
            <AdhishthanaRule label={t('timelineTitle')} />
            <p className="max-w-2xl text-ink-soft">{t('timelineHint')}</p>

            <div className="dasa-ribbon" role="list">
              {computed.periods.map((period, idx) => {
                const g = byGraha.get(period.lord)!;
                const years = VIMSHOTTARI_DASA.find((x) => x.graha === period.lord)!.years;
                const isSelected = idx === activeMahaIndex;
                const isCurrent = running?.mIdx === idx;
                return (
                  <button
                    key={period.lord}
                    type="button"
                    className="dasa-ribbon-seg"
                    style={{
                      flexGrow: years,
                      ['--graha' as string]: GRAHA_WORLDS[period.lord].accent,
                    }}
                    aria-pressed={isSelected}
                    data-current={isCurrent || undefined}
                    onClick={() => {
                      feedback.play('veenaPluck', { pitch: idx * 2 });
                      setSelectedMaha(idx);
                      setSelectedBhukti(running?.mIdx === idx ? running.bIdx : 0);
                    }}
                  >
                    <span className="dasa-ribbon-bar" aria-hidden />
                    <b>{g.name}</b>
                    <small>{t('yearsShort', { n: years })}</small>
                    <span className="dasa-ribbon-year">{period.end.getUTCFullYear()}</span>
                    {isCurrent && <em className="dasa-now-tag">{t('todayMarker')}</em>}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Paired Graha Stage + Bhukti & Antharam Drill-Down */}
          {activeMaha && activeBhukti && (
            <section className="dasa-detail-grid">
              {/* Left: Paired Graha Lords & Bhukti Table */}
              <div className="space-y-6">
                <div className="dasa-pair nz-panel p-5">
                  {[
                    { role: t('mahadasa'), lord: activeMaha.lord },
                    { role: t('bhukti'), lord: activeBhukti.lord },
                  ].map(({ role, lord }) => {
                    const g = byGraha.get(lord)!;
                    return (
                      <Link key={role + lord} href={`/grahas/${lord}`} className="dasa-lord">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/portraits/${lord}.webp`} alt="" width={72} height={72} />
                        <div>
                          <small>{role}</small>
                          <b>{g.name}</b>
                          <span>{g.epithet}</span>
                        </div>
                      </Link>
                    );
                  })}
                  <p className="dasa-rel">
                    {t('relationship')}:{' '}
                    <strong>
                      {t(`relations.${relationBetween(activeMaha.lord, activeBhukti.lord)}`)}
                    </strong>
                  </p>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-2xl text-ink">
                    {t('bhuktiTitle', { lord: byGraha.get(activeMaha.lord)?.name ?? '' })}
                  </h2>
                  <div className="dasa-table-wrap">
                    <table className="dasa-table">
                      <thead>
                        <tr>
                          <th>{t('bhukti')}</th>
                          <th>{t('from')}</th>
                          <th>{t('to')}</th>
                          <th>{t('duration')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeMaha.bhukti.map((b, bIdx) => {
                          const selected = bIdx === activeBhuktiIndex;
                          const live = running?.mIdx === activeMahaIndex && running?.bIdx === bIdx;
                          return (
                            <tr
                              key={b.lord}
                              data-selected={selected || undefined}
                              data-live={live || undefined}
                            >
                              <td>
                                <button
                                  type="button"
                                  className="dasa-row-btn"
                                  aria-pressed={selected}
                                  onClick={() => {
                                    feedback.play('tick');
                                    setSelectedBhukti(bIdx);
                                  }}
                                >
                                  <i
                                    style={{ background: GRAHA_WORLDS[b.lord].accent }}
                                    aria-hidden
                                  />
                                  {byGraha.get(b.lord)?.name}
                                  {live && (
                                    <span className="dasa-live-dot">· {t('todayMarker')}</span>
                                  )}
                                </button>
                              </td>
                              <td>{fmtDate(b.start, locale)}</td>
                              <td>{fmtDate(b.end, locale)}</td>
                              <td>{spanLabel(b.start, b.end, t)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right: 3rd-level Antharam (Pratyantardasa) Table */}
              <div className="space-y-3">
                <h2 className="font-display text-2xl text-ink">
                  {t('antharamTitle', {
                    maha: byGraha.get(activeMaha.lord)?.name ?? '',
                    bhukti: byGraha.get(activeBhukti.lord)?.name ?? '',
                  })}
                </h2>
                <div className="dasa-table-wrap">
                  <table className="dasa-table">
                    <thead>
                      <tr>
                        <th>{t('antharam')}</th>
                        <th>{t('from')}</th>
                        <th>{t('to')}</th>
                        <th>{t('duration')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeBhukti.antharam.map((a, aIdx) => {
                        const live =
                          running?.mIdx === activeMahaIndex &&
                          running?.bIdx === activeBhuktiIndex &&
                          running?.aIdx === aIdx;
                        return (
                          <tr key={a.lord} data-live={live || undefined}>
                            <td>
                              <span className="dasa-row-label">
                                <i
                                  style={{ background: GRAHA_WORLDS[a.lord].accent }}
                                  aria-hidden
                                />
                                {byGraha.get(a.lord)?.name}
                                {live && (
                                  <span className="dasa-live-dot">· {t('todayMarker')}</span>
                                )}
                              </span>
                            </td>
                            <td>{fmtDate(a.start, locale)}</td>
                            <td>{fmtDate(a.end, locale)}</td>
                            <td>{spanLabel(a.start, a.end, t)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
