'use client';

import { classicalPorutham, type NakshatraId, type Pada } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Segmented } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

export interface PoruthamStar {
  readonly id: NakshatraId;
  readonly name: string;
}

const FACTOR_LABELS: Record<string, { en: string; ta: string; primary?: boolean }> = {
  dina: { en: 'Dhinam (Daily ease)', ta: 'தினம் பொருத்தம்' },
  gana: { en: 'Ganam (Temperament)', ta: 'கணம் பொருத்தம்' },
  mahendra: { en: 'Mahendram (Flourishing)', ta: 'மகேந்திரம் பொருத்தம்' },
  streeDeergha: { en: 'Stree Dheergam (Prosperity)', ta: 'ஸ்திரீ தீர்க்கம்' },
  yoni: { en: 'Yoni (Warmth & closeness)', ta: 'யோனி பொருத்தம்' },
  rasi: { en: 'Rasi (Emotional wavelength)', ta: 'ராசி பொருத்தம்', primary: true },
  rasiLord: { en: 'Rasiyathipathi (Lord harmony)', ta: 'ராசியதிபதி பொருத்தம்', primary: true },
  vasya: { en: 'Vasyam (Natural fondness)', ta: 'வசியம் பொருத்தம்' },
  rajju: { en: 'Rajju (Life-path balance)', ta: 'ரஜ்ஜு பொருத்தம்', primary: true },
  vedha: { en: 'Vedhai (Non-clash check)', ta: 'வேதை பொருத்தம்' },
};

/** Ten classical Tamil Thirumana Porutham factors powered by @naazhi/core classicalPorutham. */
export function PoruthamWorkbench({
  locale,
  stars,
}: {
  locale: Locale;
  stars: readonly PoruthamStar[];
}) {
  const t = useTranslations('poruthamPage');
  const feedback = useFeedback();

  const [brideStar, setBrideStar] = useState<NakshatraId>('rohini');
  const [bridePada, setBridePada] = useState<Pada>(2);
  const [groomStar, setGroomStar] = useState<NakshatraId>('hastham');
  const [groomPada, setGroomPada] = useState<Pada>(1);
  const [streeRule, setStreeRule] = useState<'beyond-thirteenth' | 'beyond-seventh'>(
    'beyond-thirteenth',
  );
  const [waiver, setWaiver] = useState<'review' | 'nava-any-condition'>('review');

  const reading = useMemo(
    () =>
      classicalPorutham(
        { star: brideStar, pada: bridePada },
        { star: groomStar, pada: groomPada },
        { streeDeergha: streeRule, waiver },
      ),
    [bridePada, brideStar, groomPada, groomStar, streeRule, waiver],
  );

  const meetsCount = reading.factors.filter((f) => f.outcome === 'meets').length;

  return (
    <div className="space-y-12">
      <section className="wb-panel nz-panel">
        <div className="wb-two">
          <div className="space-y-3">
            <h2 className="font-display text-xl text-gold-bright">{t('bride')}</h2>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <label className="wb-field">
                <span>{t('star')}</span>
                <select
                  value={brideStar}
                  onChange={(e) => {
                    feedback.play('tick');
                    setBrideStar(e.target.value as NakshatraId);
                  }}
                >
                  {stars.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      {idx + 1}. {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wb-field">
                <span>{t('pada')}</span>
                <select
                  value={bridePada}
                  onChange={(e) => setBridePada(Number(e.target.value) as Pada)}
                >
                  {[1, 2, 3, 4].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-xl text-gold-bright">{t('groom')}</h2>
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <label className="wb-field">
                <span>{t('star')}</span>
                <select
                  value={groomStar}
                  onChange={(e) => {
                    feedback.play('tick');
                    setGroomStar(e.target.value as NakshatraId);
                  }}
                >
                  {stars.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      {idx + 1}. {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wb-field">
                <span>{t('pada')}</span>
                <select
                  value={groomPada}
                  onChange={(e) => setGroomPada(Number(e.target.value) as Pada)}
                >
                  {[1, 2, 3, 4].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-line pt-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted">{t('streeRule')}</p>
            <Segmented
              label={t('streeRule')}
              size="sm"
              value={streeRule}
              onChange={(v) => {
                feedback.play('toggle');
                setStreeRule(v);
              }}
              options={[
                { value: 'beyond-thirteenth', label: t('beyond13') },
                { value: 'beyond-seventh', label: t('beyond7') },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted">{t('waiverRule')}</p>
            <Segmented
              label={t('waiverRule')}
              size="sm"
              value={waiver}
              onChange={(v) => {
                feedback.play('toggle');
                setWaiver(v);
              }}
              options={[
                { value: 'review', label: t('waiverReview') },
                { value: 'nava-any-condition', label: t('waiverApply') },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Summary & 10-factor classical table */}
      <section className="space-y-5">
        <AdhishthanaRule label={t('summary', { meets: meetsCount })} />
        <p className="max-w-3xl text-ink-soft">{t('note')}</p>

        <ul className="grid gap-4 sm:grid-cols-2">
          {reading.factors.map((f, idx) => {
            const meta = FACTOR_LABELS[f.id] ?? { en: f.id, ta: f.id };
            return (
              <li
                key={f.id}
                className="nz-panel flex flex-col justify-between gap-3 p-5"
                style={
                  meta.primary
                    ? { boxShadow: 'inset 4px 0 0 var(--nz-gold), inset 0 0 0 1px var(--nz-line)' }
                    : undefined
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs text-muted">
                      {String(idx + 1).padStart(2, '0')}
                      {meta.primary ? ` · ${t('primaryThree')}` : ''}
                    </span>
                    <h3 className="font-display text-xl text-ink">{pick(meta, locale)}</h3>
                  </div>
                  <span className="wb-badge" data-tone={f.outcome}>
                    {t(`outcomes.${f.outcome}`)}
                  </span>
                </div>
                <p className="text-sm text-ink-soft">
                  {t('sourceLabel')}: <code>{f.reason}</code>
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
