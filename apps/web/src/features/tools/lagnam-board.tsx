'use client';

import { JATHAGAM_BHAVAS, RASI_IDS, type RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  cn,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

export interface SimpleRasi {
  readonly id: RasiId;
  readonly name: string;
}

/** Choose a rising sign and watch the twelve houses walk round the fixed chart. */
export function LagnamBoard({ locale, rasis }: { locale: Locale; rasis: readonly SimpleRasi[] }) {
  const t = useTranslations('calendarPage');
  const feedback = useFeedback();
  const [lagnam, setLagnam] = useState<RasiId>('mesham');
  const [selectedRasi, setSelectedRasi] = useState<RasiId>('mesham');

  const lagnamIdx = RASI_IDS.indexOf(lagnam);
  const bhavaNumberFor = (rasiId: RasiId) => {
    const idx = RASI_IDS.indexOf(rasiId);
    return ((idx - lagnamIdx + 12) % 12) + 1;
  };

  const activeBhavaNum = bhavaNumberFor(selectedRasi);
  const activeBhava = JATHAGAM_BHAVAS[activeBhavaNum - 1]!;
  // The shared table opens each name with its own numeral; here the house is counted in plain numbers.
  const houseName = `${activeBhavaNum}. ${pick(activeBhava.name, locale).replace(/^[^·]*·\s*/, '')}`;
  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    rasis.map((r) => {
      const bNum = bhavaNumberFor(r.id);
      return [
        r.id,
        {
          id: r.id,
          name: r.name,
          isLagnam: r.id === lagnam,
          occupants: [
            {
              id: `bhava-${bNum}`,
              label: String(bNum),
            },
          ],
        } satisfies ChartHouseData,
      ];
    }),
  );

  return (
    <section className="space-y-8">
      <AdhishthanaRule label={t('bhavasEyebrow')} />
      <p className="max-w-2xl text-lg text-ink-soft">{t('bhavasHint')}</p>
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <OlaiSurface bindingHoles={false} className="p-4 sm:p-6 lg:col-span-7">
          <SouthIndianChart
            houses={houses}
            activeId={selectedRasi}
            onSelect={(id) => {
              setSelectedRasi(id);
              feedback.play('tick');
            }}
            center={
              <>
                <b>{houseName}</b>
                <small>{pick(activeBhava.domain, locale)}</small>
              </>
            }
          />
        </OlaiSurface>
        <div className="space-y-8 lg:col-span-5">
          <div aria-live="polite" className="space-y-3">
            <h3 className="font-display text-2xl text-ink sm:text-[1.75rem]">{houseName}</h3>
            <p className="text-lg font-semibold text-gold-bright">
              {pick(activeBhava.domain, locale)}
            </p>
            <p className="text-lg leading-relaxed text-ink-soft">
              {pick(activeBhava.summary, locale)}
            </p>
          </div>
          <div className="space-y-3">
            <p className="text-ink-soft">{t('lagnamPicker')}</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(6.4rem,1fr))] gap-x-2 gap-y-3">
              {rasis.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={r.id === lagnam}
                  onClick={() => {
                    setLagnam(r.id);
                    setSelectedRasi(r.id);
                    feedback.play('tick');
                  }}
                  className={cn(
                    'nz-press min-h-12 cursor-pointer px-2 font-semibold',
                    r.id === lagnam ? 'nz-lamp' : 'nz-slot',
                  )}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
