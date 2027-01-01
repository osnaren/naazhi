'use client';

import { JATHAGAM_BHAVAS, lagnamTimeline, RASI_IDS, type RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  Button,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useHere } from '@/features/birth/birth';
import { timeWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { useFeedback } from '@/lib/settings/use-feedback';
import './workbenches.css';

export interface SimpleRasi {
  readonly id: RasiId;
  readonly name: string;
}

/**
 * The rasi rising in the east this minute, on the chart that never turns. Turn the lagnam and the
 * twelve houses walk round it.
 */
export function LagnamBoard({
  locale,
  rasis,
  inLesson,
}: {
  locale: Locale;
  rasis: readonly SimpleRasi[];
  /** In a lesson it sits between paragraphs, with no title for the chart to rise beside. */
  inLesson?: boolean;
}) {
  const t = useTranslations('lagnamPage');
  const feedback = useFeedback();
  const here = useHere();
  const [turned, setTurned] = useState<RasiId | null>(null);
  const [chosen, setChosen] = useState<RasiId | null>(null);

  const live = useMemo(() => {
    if (!here) return null;
    const city = savedCity();
    const now = new Date();
    const rising = lagnamTimeline(now, new Date(+now + 4 * 3_600_000), city.coords)[0]!;
    return { city, rasi: rising.rasi, until: rising.end };
  }, [here]);

  const nameOf = (id: RasiId) => rasis.find((r) => r.id === id)!.name;
  const lagnam = turned ?? live?.rasi ?? 'mesham';
  const first = RASI_IDS.indexOf(lagnam);
  const houseOf = (id: RasiId) => ((RASI_IDS.indexOf(id) - first + 12) % 12) + 1;
  const house = chosen ?? lagnam;
  const bhava = JATHAGAM_BHAVAS[houseOf(house) - 1]!;
  const turn = (by: number) => {
    feedback.play('tick');
    setTurned(RASI_IDS[(first + by + 12) % 12]!);
    setChosen(null);
  };

  const houses = Object.fromEntries(
    rasis.map((r) => [
      r.id,
      {
        id: r.id,
        name: r.name,
        isLagnam: r.id === lagnam,
        occupants: [{ id: `h${houseOf(r.id)}`, label: String(houseOf(r.id)) }],
      } satisfies ChartHouseData,
    ]),
  ) as Partial<Record<SouthIndianRasiId, ChartHouseData>>;

  return (
    <div className="tb" data-lesson={inLesson || undefined}>
      <div className="tb-hero">
        <section className="space-y-4">
          <div aria-live="polite">
            <p className="tb-note !mt-0">{turned ? t('turn') : t('now')}</p>
            <p className="lg-rising">{live || turned ? nameOf(lagnam) : '\u00a0'}</p>
            {live && !turned && (
              <p className="tb-note !mt-0">
                {t('until', {
                  city: pick(live.city.name, locale).replace(/ \(.*\)/, ''),
                  time: timeWords(live.until, live.city.timeZone, locale),
                })}
              </p>
            )}
          </div>
          <div className="tb-acts">
            <Button variant="outline" aria-label={t('prev')} onClick={() => turn(-1)}>
              <ChevronLeft className="size-6" aria-hidden />
            </Button>
            <Button variant="outline" aria-label={t('next')} onClick={() => turn(1)}>
              <ChevronRight className="size-6" aria-hidden />
            </Button>
            {turned && (
              <Button
                onClick={() => {
                  feedback.play('tap');
                  setTurned(null);
                  setChosen(null);
                }}
              >
                {t('backNow')}
              </Button>
            )}
          </div>
        </section>

        <div className="tb-drawn lg-chart">
          <OlaiSurface bindingHoles={false} className="!p-2.5 sm:!p-5">
            <SouthIndianChart
              key={lagnam}
              houses={houses}
              activeId={house}
              onSelect={(id) => {
                feedback.play('tick');
                setChosen(id);
              }}
              center={
                <>
                  <b>{nameOf(lagnam)}</b>
                  <small>{t('title')}</small>
                </>
              }
            />
          </OlaiSurface>
        </div>

        <div className="tb-read" aria-live="polite">
          <h2>
            {nameOf(house)}
            <small>{t('houseOf', { n: houseOf(house) })}</small>
          </h2>
          <p className="!text-ink">{pick(bhava.domain, locale)}</p>
          <p>{pick(bhava.summary, locale)}</p>
          {chosen === null && <p>{t('tap')}</p>}
        </div>
      </div>
    </div>
  );
}
