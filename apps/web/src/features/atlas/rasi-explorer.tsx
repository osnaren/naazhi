'use client';

import type { GrahaId, RasiId } from '@naazhi/core';
import {
  AdhishthanaRule,
  buttonClasses,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Facts } from '@/components/shared/atlas-parts';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import './atlas.css';
import { SkyBelt } from './sky-belt';
import { useSkyNow } from './use-sky-now';

export interface RasiItem {
  readonly id: RasiId;
  readonly name: string;
  readonly symbol: string;
  readonly lordId: GrahaId;
  readonly lordName: string;
  readonly element: string;
  readonly modality: string;
  readonly summary: string;
  /** Which of the 27 stars fall in it. */
  readonly stars: readonly number[];
}

/** Turn the sky, or tap the chart: the two always show the same rasi. */
export function RasiExplorer({ rasis }: { rasis: readonly RasiItem[] }) {
  const t = useTranslations('rasis');
  const feedback = useFeedback();
  const sky = useSkyNow();
  const [chosen, setChosen] = useState<SouthIndianRasiId | null>(null);

  const moon = sky?.reading.moonRasi ?? null;
  const selected = chosen ?? moon ?? 'mesham';
  const index = rasis.findIndex((r) => r.id === selected);
  const active = rasis[index]!;
  const choose = (id: SouthIndianRasiId) => {
    setChosen(id);
    feedback.play('tick');
  };
  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    rasis.map((r) => [
      r.id,
      { id: r.id, name: r.name, occupants: [{ id: r.lordId, label: r.lordName }] },
    ]),
  );

  return (
    <div className="space-y-20">
      <section>
        <SkyBelt
          panels={rasis.map((r) => ({
            id: r.id,
            name: r.name,
            body: (
              <span className="belt-stars">
                {r.stars.map((s) => (
                  <NakshatraAsterism key={s} index={s} />
                ))}
                {r.id === moon && <i className="belt-moon" />}
              </span>
            ),
          }))}
          selected={index}
          onSelect={(i) => choose(rasis[i]!.id)}
          prevLabel={t('prev')}
          nextLabel={t('next')}
        />
        <div className="mx-auto max-w-2xl space-y-6 text-center" aria-live="polite">
          {active.id === moon && <p className="font-semibold text-gold-bright">{t('moonHere')}</p>}
          <h2 className="font-display text-5xl text-ink sm:text-6xl">{active.name}</h2>
          <p className="text-lg leading-relaxed text-ink-soft">{active.summary}</p>
          <div className="text-left">
            <Facts
              items={[
                { name: t('lord'), value: active.lordName },
                { name: t('symbol'), value: active.symbol },
                { name: t('element'), value: active.element },
                { name: t('modality'), value: active.modality },
              ]}
            />
          </div>
          <Link
            href={`/rasis/${active.id}`}
            className={buttonClasses({ variant: 'primary', size: 'md' })}
            onClick={() => feedback.play('tap')}
          >
            {t('open', { name: active.name })}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="space-y-8">
        <AdhishthanaRule label={t('chart')} />
        <p className="max-w-2xl text-lg text-ink-soft">{t('chartHint')}</p>
        <OlaiSurface bindingHoles={false} className="mx-auto max-w-2xl p-4 sm:p-7">
          <SouthIndianChart
            houses={houses}
            activeId={selected}
            onSelect={choose}
            center={
              <>
                <b>{active.name}</b>
                <small>{active.lordName}</small>
              </>
            }
          />
        </OlaiSurface>
        <ul className="nz-names" aria-label={t('all')}>
          {rasis.map((r) => (
            <li key={r.id}>
              <Link href={`/rasis/${r.id}`}>{r.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
