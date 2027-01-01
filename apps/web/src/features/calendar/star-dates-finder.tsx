'use client';

import {
  OBSERVATORY_CITIES,
  TAMIL_MONTHS,
  addDays,
  computeDailyPanchangam,
  type NakshatraId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Segmented } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { dateWords } from '@/features/paper/words';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

export interface StarChoice {
  readonly id: NakshatraId;
  readonly index: number;
  readonly name: string;
}

const THITHIS = [
  { n: 0, en: 'Prathamai', ta: 'பிரதமை' },
  { n: 1, en: 'Dwithiyai', ta: 'துவிதியை' },
  { n: 2, en: 'Thrithiyai', ta: 'திருதியை' },
  { n: 3, en: 'Chaturthi', ta: 'சதுர்த்தி' },
  { n: 4, en: 'Panchami', ta: 'பஞ்சமி' },
  { n: 5, en: 'Sashti', ta: 'சஷ்டி' },
  { n: 6, en: 'Sapthami', ta: 'சப்தமி' },
  { n: 7, en: 'Ashtami', ta: 'அஷ்டமி' },
  { n: 8, en: 'Navami', ta: 'நவமி' },
  { n: 9, en: 'Dasami', ta: 'தசமி' },
  { n: 10, en: 'Ekadasi', ta: 'ஏகாதசி' },
  { n: 11, en: 'Dwadasi', ta: 'துவாதசி' },
  { n: 12, en: 'Trayodasi', ta: 'திரயோதசி' },
  { n: 13, en: 'Chaturdasi', ta: 'சதுர்தசி' },
  { n: 14, en: 'Pournami / Amavasai', ta: 'பௌர்ணமி / அமாவாசை' },
] as const;

/**
 * Household Star Birthday (Janma Nakshatram) & Annual Remembrance Thithi Finder.
 * Scans the target Tamil solar month (~35-day window) locally in milliseconds.
 */
export function StarDatesFinder({
  locale,
  stars,
}: {
  locale: Locale;
  stars: readonly StarChoice[];
}) {
  const t = useTranslations('starDatesPage');
  const feedback = useFeedback();

  const [kind, setKind] = useState<'star' | 'thithi'>('star');
  const [monthId, setMonthId] = useState<string>('aavani');
  const [starIndex, setStarIndex] = useState<number>(3); // Rohini
  const [paksham, setPaksham] = useState<'waxing' | 'waning'>('waxing');
  const [thithiOffset, setThithiOffset] = useState<number>(10); // Ekadasi
  const [year, setYear] = useState<number>(2027);
  const [cityId, setCityId] = useState<string>('chennai');

  const city = OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? OBSERVATORY_CITIES[0]!;

  const results = useMemo(() => {
    // Approximate start Gregorian month for each Tamil solar month (Chithirai≈Apr..Panguni≈Mar)
    const monthIdx = TAMIL_MONTHS.findIndex((m) => m.id === monthId);
    const approxGregMonth = ((monthIdx + 3) % 12) + 1;
    const scanStart = `${year}-${String(approxGregMonth).padStart(2, '0')}-01`;
    const targetThithi = paksham === 'waxing' ? thithiOffset : 15 + thithiOffset;
    const found: {
      date: string;
      tamilDay: number;
      tamilMonth: string;
      star: string;
      thithi: string;
    }[] = [];

    for (let i = -10; i <= 50; i++) {
      const civilDate = addDays(scanStart, i);
      if (!civilDate.startsWith(String(year))) continue;
      const r = computeDailyPanchangam(civilDate, city.coords, undefined, city.timeZone);
      if (r.tamilMonth.id !== monthId) continue;
      const matched =
        kind === 'star' ? r.nakshatram.index === starIndex : r.thithi.index === targetThithi;
      if (matched) {
        found.push({
          date: civilDate,
          tamilDay: r.tamilDay,
          tamilMonth: pick(r.tamilMonth.name, locale),
          star: pick(r.nakshatram.name, locale),
          thithi: pick(r.thithi.name, locale),
        });
      }
    }
    return found;
  }, [city.coords, city.timeZone, kind, locale, monthId, paksham, starIndex, thithiOffset, year]);

  return (
    <div className="space-y-12">
      <section className="wb-panel nz-panel">
        <Segmented<'star' | 'thithi'>
          label={t('kind')}
          value={kind}
          onChange={(v) => {
            feedback.play('toggle');
            setKind(v);
          }}
          options={[
            { value: 'star', label: t('byStar') },
            { value: 'thithi', label: t('byThithi') },
          ]}
        />

        <div className="wb-grid">
          <label className="wb-field">
            <span>{t('tamilMonth')}</span>
            <select value={monthId} onChange={(e) => setMonthId(e.target.value)}>
              {TAMIL_MONTHS.map((m) => (
                <option key={m.id} value={m.id}>
                  {pick(m.name, locale)}
                </option>
              ))}
            </select>
          </label>

          {kind === 'star' ? (
            <label className="wb-field">
              <span>{t('star')}</span>
              <select value={starIndex} onChange={(e) => setStarIndex(Number(e.target.value))}>
                {stars.map((s) => (
                  <option key={s.id} value={s.index}>
                    {s.index + 1}. {s.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label className="wb-field">
                <span>{t('paksham')}</span>
                <select
                  value={paksham}
                  onChange={(e) => setPaksham(e.target.value as 'waxing' | 'waning')}
                >
                  <option value="waxing">{t('waxing')}</option>
                  <option value="waning">{t('waning')}</option>
                </select>
              </label>
              <label className="wb-field">
                <span>{t('thithi')}</span>
                <select
                  value={thithiOffset}
                  onChange={(e) => setThithiOffset(Number(e.target.value))}
                >
                  {THITHIS.map((th) => (
                    <option key={th.n} value={th.n}>
                      {pick(th, locale)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <label className="wb-field">
            <span>{t('year')}</span>
            <input
              type="number"
              min={1950}
              max={2060}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2027)}
            />
          </label>

          <label className="wb-field">
            <span>{t('city')}</span>
            <select value={cityId} onChange={(e) => setCityId(e.target.value)}>
              {OBSERVATORY_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {pick(c.name, locale)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="space-y-5">
        <AdhishthanaRule label={t('matches', { count: results.length, year })} />
        {results.length === 0 ? (
          <p className="nz-panel p-6 text-ink-soft">{t('none', { year })}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {results.map((r) => (
              <li key={r.date} className="nz-panel flex flex-col justify-between gap-3 p-6">
                <div>
                  <h3 className="font-display text-2xl text-ink">
                    {dateWords(r.date, locale, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="mt-1 font-semibold text-gold-bright">
                    {r.tamilMonth} {r.tamilDay} · {r.star} · {r.thithi}
                  </p>
                </div>
                <Link
                  href={{ pathname: '/', query: { date: r.date, city: city.id } }}
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-ink underline underline-offset-4"
                >
                  {t('openSheet')} →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
