'use client';

import {
  CHENNAI_COORDS,
  RASI_IDS,
  natalChart,
  nextEclipses,
  signChanges,
  type GrahaId,
  type NakshatraId,
  type RasiId,
} from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  Button,
  GRAHA_WORLDS,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useNow } from '@/features/paper/use-now';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import './sky.css';

const toLocalDatetime = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const fmtDeg = (lon: number) => {
  const inSign = ((lon % 30) + 30) % 30;
  const d = Math.floor(inSign);
  const m = Math.floor((inSign - d) * 60);
  return `${d}° ${String(m).padStart(2, '0')}′`;
};

const fmtDate = (d: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);

/**
 * Interactive Sidereal Sky Orrery synced 1:1 with the 2D South Indian Rasi Kattam,
 * plus live Guru/Sani Peyarchi & next eclipses computed purely locally via @naazhi/core.
 */
export function LiveSky({
  locale,
  grahas,
  rasiNames,
  starNames,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
  rasiNames: Readonly<Record<RasiId, string>>;
  starNames: Readonly<Record<NakshatraId, string>>;
}) {
  const t = useTranslations('skyPage');
  const nav = useTranslations('nav');
  const feedback = useFeedback();

  const nowMs = useNow();
  const [customStamp, setCustomStamp] = useState<string | null>(null);
  const [selectedRasi, setSelectedRasi] = useState<RasiId | null>(null);
  const byGraha = useMemo(() => new Map(grahas.map((g) => [g.id, g])), [grahas]);

  const stamp = customStamp ?? (nowMs ? toLocalDatetime(new Date(nowMs)) : '2027-01-01T06:30');
  const instant = useMemo(() => {
    if (!customStamp && nowMs) return new Date(nowMs);
    const parsed = new Date(stamp);
    return Number.isFinite(+parsed) ? parsed : new Date('2027-01-01T01:00:00Z');
  }, [customStamp, nowMs, stamp]);

  const chart = useMemo(() => natalChart(instant, CHENNAI_COORDS), [instant]);

  const transits = useMemo(() => {
    const end = new Date(+instant + 365 * 86_400_000);
    return [
      ...signChanges('guru', instant, end).map((e) => ({ graha: 'guru' as GrahaId, ...e })),
      ...signChanges('sani', instant, end).map((e) => ({ graha: 'sani' as GrahaId, ...e })),
    ].sort((a, b) => +a.instant - +b.instant);
  }, [instant]);

  const eclipses = useMemo(() => nextEclipses(instant, CHENNAI_COORDS), [instant]);

  const houses = useMemo(() => {
    const map: Partial<Record<SouthIndianRasiId, ChartHouseData>> = {};
    for (const r of RASI_IDS) {
      const occupants = chart.planets
        .filter((p) => p.rasi === r)
        .map((p) => ({
          id: p.graha,
          label: byGraha.get(p.graha)?.name ?? p.graha,
          accent: GRAHA_WORLDS[p.graha].accent,
        }));
      map[r] = {
        id: r,
        name: rasiNames[r],
        isLagnam: chart.ascendant.rasi === r,
        occupants,
      };
    }
    return map;
  }, [byGraha, chart, rasiNames]);

  const activeRasi = selectedRasi ?? chart.ascendant.rasi;

  return (
    <div className="space-y-16">
      {/* Date/Time control bar */}
      <section className="sky-bar nz-panel">
        <label className="sky-picker">
          <span>{t('dateControl')}</span>
          <input
            type="datetime-local"
            value={stamp}
            onChange={(e) => setCustomStamp(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              feedback.play('tap');
              setCustomStamp(null);
            }}
          >
            <RotateCcw className="size-4" aria-hidden />
            {t('resetNow')}
          </Button>
          <Link
            href="/journey"
            className="nz-press nz-lamp inline-flex min-h-10 items-center px-4 text-sm font-semibold"
          >
            {t('openFlight')}
          </Link>
        </div>
      </section>

      {/* Live 2.5D Sidereal Ecliptic Wheel ↔ 2D South Indian Chart Sync */}
      <section className="sky-stage">
        <div className="sky-wheel-wrap">
          <svg viewBox="-210 -210 420 420" className="sky-wheel" role="img" aria-label={t('title')}>
            <defs>
              <radialGradient id="sky-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1e2b5e" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#070b20" stopOpacity="0.95" />
              </radialGradient>
            </defs>
            <circle
              r="196"
              fill="url(#sky-core)"
              stroke="rgba(255,206,115,0.28)"
              strokeWidth="1.5"
            />
            <circle r="142" fill="none" stroke="rgba(255,206,115,0.22)" strokeDasharray="3 4" />
            <circle r="86" fill="none" stroke="rgba(255,206,115,0.16)" />

            {/* 12 Sidereal Rasi sectors */}
            {RASI_IDS.map((r, i) => {
              const a0 = ((i * 30 - 90) * Math.PI) / 180;
              const aMid = (((i + 0.5) * 30 - 90) * Math.PI) / 180;
              const x2 = Math.cos(a0) * 196;
              const y2 = Math.sin(a0) * 196;
              const lx = Math.cos(aMid) * 170;
              const ly = Math.sin(aMid) * 170;
              const active = activeRasi === r;
              return (
                <g key={r} onClick={() => setSelectedRasi(r)} className="cursor-pointer">
                  <line x1="0" y1="0" x2={x2} y2={y2} stroke="rgba(255,206,115,0.2)" />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={active ? '#ffe1a3' : '#9ba7d8'}
                    fontSize={active ? '11.5' : '9.5'}
                    fontWeight={active ? '700' : '500'}
                  >
                    {rasiNames[r].slice(0, 7)}
                  </text>
                </g>
              );
            })}

            {/* Lagnam (Eastern Horizon) pointer */}
            {(() => {
              const a = ((chart.ascendant.longitude - 90) * Math.PI) / 180;
              return (
                <line
                  x1="0"
                  y1="0"
                  x2={Math.cos(a) * 144}
                  y2={Math.sin(a) * 144}
                  stroke="#ff9a82"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              );
            })()}

            {/* Live Graha placements around the sidereal belt */}
            {chart.planets.map((p, idx) => {
              const a = ((p.longitude - 90) * Math.PI) / 180;
              // Stagger radius gently when grahas share a narrow degree band
              const radius = 114 + (idx % 3) * 16 - 16;
              const x = Math.cos(a) * radius;
              const y = Math.sin(a) * radius;
              const world = GRAHA_WORLDS[p.graha];
              const focused = activeRasi === p.rasi;
              return (
                <g
                  key={p.graha}
                  transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
                  onClick={() => {
                    feedback.play('tick');
                    setSelectedRasi(p.rasi);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    r={focused ? 11 : 8}
                    fill={world.accent}
                    stroke="#070b20"
                    strokeWidth="2"
                  />
                  <title>{`${byGraha.get(p.graha)?.name}: ${rasiNames[p.rasi]} ${fmtDeg(p.longitude)}`}</title>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl text-ink">{t('chartHeading')}</h2>
          <p className="text-sm text-ink-soft">{t('chartHint')}</p>
          <SouthIndianChart
            houses={houses}
            activeId={activeRasi}
            onSelect={(id) => {
              feedback.play('tick');
              setSelectedRasi(id);
            }}
            center={
              <>
                <b>{rasiNames[activeRasi]}</b>
                <small>
                  {chart.planets
                    .filter((p) => p.rasi === activeRasi)
                    .map((p) => byGraha.get(p.graha)?.name)
                    .join(' · ') || '—'}
                </small>
              </>
            }
          />
        </div>
      </section>

      {/* Exact Sidereal Longitudes Table */}
      <section className="space-y-5">
        <AdhishthanaRule label={t('positionsHeading')} />
        <div className="sky-table-wrap nz-panel">
          <table className="sky-table">
            <thead>
              <tr>
                <th>{t('graha')}</th>
                <th>{t('rasi')}</th>
                <th>{t('degree')}</th>
                <th>{t('star')}</th>
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((p) => {
                const g = byGraha.get(p.graha)!;
                return (
                  <tr key={p.graha} data-active={activeRasi === p.rasi || undefined}>
                    <td>
                      <Link href={`/grahas/${p.graha}`} className="sky-graha-link">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/portraits/${p.graha}.webp`} alt="" width={28} height={28} />
                        <span>{g.name}</span>
                      </Link>
                    </td>
                    <td>
                      <Link href={`/rasis/${p.rasi}`} className="underline underline-offset-4">
                        {rasiNames[p.rasi]}
                      </Link>
                    </td>
                    <td className="font-mono">{fmtDeg(p.longitude)}</td>
                    <td>
                      <Link href={`/nakshatras/${p.star}`} className="underline underline-offset-4">
                        {starNames[p.star]} · {p.pada}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Peyarchi & Eclipses */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="nz-panel space-y-4 p-6">
          <h2 className="font-display text-2xl text-ink">{t('peyarchiHeading')}</h2>
          {transits.length === 0 ? (
            <p className="text-ink-soft">{t('noPeyarchi')}</p>
          ) : (
            <ul className="space-y-3">
              {transits.map((tr) => (
                <li key={`${tr.graha}-${+tr.instant}`} className="border-t border-line pt-3">
                  <strong className="text-ink">{byGraha.get(tr.graha)?.name}</strong>:{' '}
                  <span className="text-ink-soft">
                    {rasiNames[tr.from]} → {rasiNames[tr.to]}
                  </span>
                  <span className="block font-mono text-sm text-gold-bright">
                    {fmtDate(tr.instant, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="nz-panel space-y-4 p-6">
          <h2 className="font-display text-2xl text-ink">{t('eclipsesHeading')}</h2>
          <dl className="space-y-3">
            <div className="border-t border-line pt-3">
              <dt className="text-sm text-ink-soft">{t('solarEclipse')}</dt>
              <dd className="font-mono text-lg font-semibold text-ink">
                {fmtDate(eclipses.localSolar.peak, locale)} · {eclipses.localSolar.kind}
              </dd>
            </div>
            <div className="border-t border-line pt-3">
              <dt className="text-sm text-ink-soft">{t('lunarEclipse')}</dt>
              <dd className="font-mono text-lg font-semibold text-ink">
                {fmtDate(eclipses.globalLunar.peak, locale)} · {eclipses.globalLunar.kind}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Sky Atlas Doors (moved cleanly out of /learn into Sky!) */}
      <section className="space-y-6">
        <AdhishthanaRule label={t('atlasHeading')} />
        <ul className="sky-atlas-links">
          <li>
            <Link href="/journey" className="nz-panel">
              <b>{nav('journey')}</b>
              <small>{t('openFlight')}</small>
            </Link>
          </li>
          <li>
            <Link href="/grahas" className="nz-panel">
              <b>{nav('grahas')}</b>
              <small>9</small>
            </Link>
          </li>
          <li>
            <Link href="/rasis" className="nz-panel">
              <b>{nav('rasis')}</b>
              <small>12</small>
            </Link>
          </li>
          <li>
            <Link href="/nakshatras" className="nz-panel">
              <b>{nav('nakshatras')}</b>
              <small>27</small>
            </Link>
          </li>
          <li>
            <Link href="/numbers" className="nz-panel">
              <b>{nav('numbers')}</b>
              <small>1–9</small>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
