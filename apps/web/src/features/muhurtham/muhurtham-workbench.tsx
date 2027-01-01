'use client';

import { OBSERVATORY_CITIES, addDays, ceremonyCandidates, localDay } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Segmented } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { dateWords, spanWords } from '@/features/paper/words';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

type CeremonyId = 'wedding' | 'classical-house-opening' | 'new-house-entry';

/** Local Subha Muhurtham & ceremony candidate window scanner backed by @naazhi/core. */
export function MuhurthamWorkbench({ locale }: { locale: Locale }) {
  const t = useTranslations('muhurthamPage');
  const feedback = useFeedback();

  const [ceremony, setCeremony] = useState<CeremonyId>('wedding');
  const [cityId, setCityId] = useState('chennai');
  const [startDate, setStartDate] = useState(() => localDay(new Date(), 'Asia/Kolkata'));
  const [spanDays, setSpanDays] = useState<14 | 30 | 45>(30);

  const city = OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? OBSERVATORY_CITIES[0]!;

  const matches = useMemo(() => {
    const found: { date: string; windows: readonly { start: Date; end: Date }[] }[] = [];
    for (let i = 0; i < spanDays; i++) {
      const day = addDays(startDate, i);
      try {
        const res = ceremonyCandidates(ceremony, day, {
          coords: city.coords,
          timeZone: city.timeZone,
        });
        if (res.windows.length > 0) found.push({ date: day, windows: res.windows });
      } catch {
        // Skip unsupported dates gracefully.
      }
    }
    return found;
  }, [ceremony, city.coords, city.timeZone, spanDays, startDate]);

  return (
    <div className="space-y-12">
      <section className="wb-panel nz-panel">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted">{t('ceremony')}</p>
          <Segmented<CeremonyId>
            label={t('ceremony')}
            value={ceremony}
            onChange={(v) => {
              feedback.play('toggle');
              setCeremony(v);
            }}
            options={[
              { value: 'wedding', label: t('ceremonies.wedding') },
              { value: 'classical-house-opening', label: t('ceremonies.classical-house-opening') },
              { value: 'new-house-entry', label: t('ceremonies.new-house-entry') },
            ]}
          />
        </div>

        <div className="wb-grid">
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
          <label className="wb-field">
            <span>{t('startDate')}</span>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label className="wb-field">
            <span>{t('days')}</span>
            <select
              value={spanDays}
              onChange={(e) => setSpanDays(Number(e.target.value) as 14 | 30 | 45)}
            >
              {[14, 30, 45].map((n) => (
                <option key={n} value={n}>
                  {t('daysCount', { n })}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="text-sm text-ink-soft">{t('pendingNote')}</p>
      </section>

      <section className="space-y-5">
        <AdhishthanaRule label={t('found', { count: matches.length })} />
        {matches.length === 0 ? (
          <p className="nz-panel p-6 text-ink-soft">{t('none')}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {matches.map((m) => (
              <li key={m.date} className="nz-panel flex flex-col justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-2xl text-ink">
                    {dateWords(m.date, locale, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-muted">{t('windowsLabel')}</p>
                  <ul className="mt-2 space-y-1 font-mono text-base font-bold text-gold-bright">
                    {m.windows.map((w, idx) => (
                      <li key={idx}>{spanWords(w.start, w.end, city.timeZone, locale).text}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={{ pathname: '/', query: { date: m.date, city: city.id } }}
                  className="inline-flex min-h-10 items-center text-sm font-semibold text-ink underline underline-offset-4"
                >
                  {dateWords(m.date, locale, { dateStyle: 'medium' })} →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
