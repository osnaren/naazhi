'use client';

import {
  OBSERVATORY_CITIES,
  RASI_IDS,
  dasaBalanceAtBirth,
  natalChartAtLocalTime,
  type NakshatraId,
  type RasiId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  Button,
  GRAHA_WORLDS,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { Lock, Printer, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { Link } from '@/i18n/navigation';
import { birthRecords } from '@/lib/birth-records';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

interface VaultEntry {
  readonly id: string;
  readonly label: string;
  readonly cityId: string;
}

const VAULT_INDEX_KEY = 'naazhi.vault.index.v1';

const fmtDeg = (lon: number) => {
  const s = ((lon % 30) + 30) % 30;
  const d = Math.floor(s);
  const m = Math.floor((s - d) * 60);
  return `${d}° ${String(m).padStart(2, '0')}′`;
};

/**
 * Full South Indian Jathagam Workbench: side-by-side Rasi (D1) & Navamsam (D9) charts,
 * exact planetary longitudes, encrypted local IndexedDB AES-256-GCM vault, and print sheet.
 */
export function JathagamWorkbench({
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
  const t = useTranslations('jathagamPage');
  const dasaT = useTranslations('dasaPage');
  const toastT = useTranslations('toast');
  const feedback = useFeedback();
  const byGraha = useMemo(() => new Map(grahas.map((g) => [g.id, g])), [grahas]);

  const [label, setLabel] = useState('');
  const [birthDate, setBirthDate] = useState('1996-05-14');
  const [birthTime, setBirthTime] = useState('07:30');
  const [cityId, setCityId] = useState('chennai');
  const [fold, setFold] = useState<'earlier' | 'later'>('earlier');
  const [vault, setVault] = useState<readonly VaultEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(VAULT_INDEX_KEY);
      return raw ? (JSON.parse(raw) as VaultEntry[]) : [];
    } catch {
      return [];
    }
  });

  const persistVaultIndex = (next: readonly VaultEntry[]) => {
    setVault(next);
    try {
      window.localStorage.setItem(VAULT_INDEX_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  };

  const city = OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? OBSERVATORY_CITIES[0]!;

  const result = useMemo(
    () =>
      natalChartAtLocalTime(
        { day: birthDate, time: birthTime, timeZone: city.timeZone, coords: city.coords },
        fold,
      ),
    [birthDate, birthTime, city.coords, city.timeZone, fold],
  );

  const rasiHouses = useMemo(() => {
    if (result.kind !== 'chart') return {};
    const map: Partial<Record<SouthIndianRasiId, ChartHouseData>> = {};
    for (const r of RASI_IDS) {
      map[r] = {
        id: r,
        name: rasiNames[r],
        isLagnam: result.chart.ascendant.rasi === r,
        occupants: result.chart.planets
          .filter((p) => p.rasi === r)
          .map((p) => ({
            id: p.graha,
            label: byGraha.get(p.graha)?.name ?? p.graha,
            accent: GRAHA_WORLDS[p.graha].accent,
          })),
      };
    }
    return map;
  }, [byGraha, rasiNames, result]);

  const navamsaHouses = useMemo(() => {
    if (result.kind !== 'chart') return {};
    const map: Partial<Record<SouthIndianRasiId, ChartHouseData>> = {};
    for (const r of RASI_IDS) {
      map[r] = {
        id: r,
        name: rasiNames[r],
        isLagnam: result.chart.ascendant.navamsa === r,
        occupants: result.chart.planets
          .filter((p) => p.navamsa === r)
          .map((p) => ({
            id: p.graha,
            label: byGraha.get(p.graha)?.name ?? p.graha,
            accent: GRAHA_WORLDS[p.graha].accent,
          })),
      };
    }
    return map;
  }, [byGraha, rasiNames, result]);

  const saveToVault = async () => {
    if (result.kind !== 'chart') return;
    try {
      const id = crypto.randomUUID().toLowerCase();
      await birthRecords.save(id, {
        day: birthDate,
        time: birthTime,
        timeZone: city.timeZone,
        coords: city.coords,
        fold,
      });
      const name = label.trim() || `${birthDate} · ${pick(city.name, locale)}`;
      persistVaultIndex([{ id, label: name, cityId: city.id }, ...vault.slice(0, 11)]);
      feedback.play('reveal');
      showToast(toastT('savedVault'), { detail: name });
    } catch {
      feedback.play('error');
    }
  };

  const loadFromVault = async (entry: VaultEntry) => {
    try {
      const rec = await birthRecords.load(entry.id);
      if (!rec) return;
      setLabel(entry.label);
      setBirthDate(rec.day);
      setBirthTime(rec.time);
      setCityId(entry.cityId);
      if (rec.fold) setFold(rec.fold);
      feedback.play('tap');
    } catch {
      feedback.play('error');
    }
  };

  const removeFromVault = async (entry: VaultEntry) => {
    try {
      await birthRecords.remove(entry.id);
      persistVaultIndex(vault.filter((x) => x.id !== entry.id));
      feedback.play('tap');
      showToast(toastT('removedVault'));
    } catch {
      feedback.play('error');
    }
  };

  const moon =
    result.kind === 'chart' ? result.chart.planets.find((p) => p.graha === 'chandran')! : null;
  const bal = moon ? dasaBalanceAtBirth(moon.longitude) : null;

  return (
    <div className="space-y-12">
      {/* Birth input panel */}
      <section className="wb-panel nz-panel">
        <div className="wb-grid">
          <label className="wb-field">
            <span>{t('nameLabel')}</span>
            <input
              type="text"
              value={label}
              placeholder={t('namePlaceholder')}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <label className="wb-field">
            <span>{dasaT('birthDate')}</span>
            <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </label>
          <label className="wb-field">
            <span>{dasaT('birthTime')}</span>
            <input type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} />
          </label>
          <label className="wb-field">
            <span>{dasaT('birthCity')}</span>
            <select value={cityId} onChange={(e) => setCityId(e.target.value)}>
              {OBSERVATORY_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {pick(c.name, locale)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <Lock className="size-4 shrink-0 text-gold-bright" aria-hidden />
            {t('vaultNote')}
          </p>
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button type="button" variant="outline" size="sm" onClick={saveToVault}>
              <Lock className="size-4" aria-hidden />
              {t('saveChart')}
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden />
              {t('print')}
            </Button>
          </div>
        </div>
      </section>

      {result.kind !== 'chart' ? (
        <div role="alert" className="nz-panel space-y-3 p-6">
          <p className="font-semibold text-ink">
            {result.kind === 'ambiguous' ? dasaT('ambiguousTime') : dasaT('nonexistentTime')}
          </p>
          {result.kind === 'ambiguous' && (
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setFold('earlier')}>
                {dasaT('earlier')}
              </Button>
              <Button type="button" variant="outline" onClick={() => setFold('later')}>
                {dasaT('later')}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Side-by-side Rasi (D1) + Navamsam (D9) */}
          <section className="wb-two">
            <div className="nz-panel space-y-4 p-5">
              <h2 className="font-display text-2xl text-ink">{t('rasiChart')}</h2>
              <SouthIndianChart
                houses={rasiHouses}
                activeId={result.chart.ascendant.rasi}
                center={
                  <>
                    <b>{rasiNames[result.chart.ascendant.rasi]}</b>
                    <small>{t('ascendant')}</small>
                  </>
                }
              />
            </div>

            <div className="nz-panel space-y-4 p-5">
              <h2 className="font-display text-2xl text-ink">{t('navamsaChart')}</h2>
              <SouthIndianChart
                houses={navamsaHouses}
                activeId={result.chart.ascendant.navamsa}
                center={
                  <>
                    <b>{rasiNames[result.chart.ascendant.navamsa]}</b>
                    <small>{t('navamsa')}</small>
                  </>
                }
              />
            </div>
          </section>

          {/* Birth Moon & Dasa handoff */}
          {bal && moon && (
            <section className="nz-panel flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="text-sm text-ink-soft">
                  {dasaT('moonReading')}:{' '}
                  <strong className="text-ink">
                    {rasiNames[moon.rasi]} · {starNames[moon.star]} · Padam {moon.pada}
                  </strong>
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-gold-bright">
                  {dasaT('dasaBalance')}: {byGraha.get(bal.lord)?.name} — {bal.years}y {bal.months}m{' '}
                  {bal.days}d
                </p>
              </div>
              <Link
                href="/dasa"
                className="nz-press nz-lamp inline-flex min-h-11 items-center px-5 text-sm font-bold"
              >
                {t('openInDasa')}
              </Link>
            </section>
          )}

          {/* Exact Sidereal Longitudes Table */}
          <section className="space-y-4">
            <AdhishthanaRule label={t('planetsTitle')} />
            <div className="wb-table-wrap">
              <table className="wb-table">
                <thead>
                  <tr>
                    <th>{t('ascendant')} / Graha</th>
                    <th>{t('rasiChart')}</th>
                    <th>° ′</th>
                    <th>Nakshatram</th>
                    <th>{t('navamsa')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong>{t('ascendant')}</strong>
                    </td>
                    <td>{rasiNames[result.chart.ascendant.rasi]}</td>
                    <td>{fmtDeg(result.chart.ascendant.longitude)}</td>
                    <td>
                      {starNames[result.chart.ascendant.star]} · {result.chart.ascendant.pada}
                    </td>
                    <td>{rasiNames[result.chart.ascendant.navamsa]}</td>
                  </tr>
                  {result.chart.planets.map((p) => (
                    <tr key={p.graha}>
                      <td>
                        <Link
                          href={`/grahas/${p.graha}`}
                          className="font-semibold underline underline-offset-4"
                        >
                          {byGraha.get(p.graha)?.name}
                        </Link>
                      </td>
                      <td>{rasiNames[p.rasi]}</td>
                      <td>{fmtDeg(p.longitude)}</td>
                      <td>
                        {starNames[p.star]} · {p.pada}
                      </td>
                      <td>{rasiNames[p.navamsa]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Encrypted local profiles vault */}
      {vault.length > 0 && (
        <section className="space-y-4 print:hidden">
          <AdhishthanaRule label={t('savedCharts')} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vault.map((entry) => (
              <li
                key={entry.id}
                className="nz-panel flex items-center justify-between gap-3 px-4 py-3"
              >
                <span className="truncate font-semibold text-ink">{entry.label}</span>
                <div className="flex shrink-0 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => loadFromVault(entry)}
                  >
                    {t('load')}
                  </Button>
                  <button
                    type="button"
                    aria-label={`${t('remove')} ${entry.label}`}
                    onClick={() => removeFromVault(entry)}
                    className="grid size-9 place-items-center rounded border border-line text-ink-soft hover:text-ink"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
