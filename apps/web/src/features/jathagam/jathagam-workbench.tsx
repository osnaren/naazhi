'use client';

import {
  datedVimshottari,
  JATHAGAM_BHAVAS,
  RASI_IDS,
  type GrahaId,
  type NakshatraId,
  type RasiId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  Button,
  GRAHA_WORLDS,
  OlaiSurface,
  Segmented,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ArrowRight, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState } from 'react';
import { useBirth, useNatal } from '@/features/birth/birth';
import { BirthLeaf } from '@/features/birth/birth-leaf';
import { DASA_YEARS, runningAt } from '@/features/dasa/periods';
import { dateWords } from '@/features/paper/words';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { degreeWords } from '@/lib/degree-words';
import { useSettings } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

type Which = 'rasi' | 'navamsa';

/** A birth, read the way a family reads a jathagam: lagnam, rasi and star, then the chart. */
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
  const short = useTranslations('grahaShort');
  const padam = useTranslations('padam');
  const feedback = useFeedback();
  const byGraha = useMemo(() => new Map(grahas.map((g) => [g.id, g])), [grahas]);
  const dasaYear = useSettings((s) => s.dasaYear);

  const { birth, isNow } = useBirth();
  const natal = useNatal(birth);
  const [which, setWhich] = useState<Which>('rasi');
  const [chosen, setChosen] = useState<RasiId | null>(null);
  const answer = useRef<HTMLDListElement>(null);

  const running = useMemo(() => {
    if (!natal || isNow) return null;
    const moon = natal.chart.planets.find((p) => p.graha === 'chandran')!;
    return runningAt(
      datedVimshottari(natal.instant, moon.longitude, DASA_YEARS[dasaYear]).periods,
      +new Date(),
    );
  }, [dasaYear, isNow, natal]);

  const name = (id: GrahaId) => byGraha.get(id)?.name ?? id;
  const shown = () => {
    setChosen(null);
    requestAnimationFrame(() =>
      answer.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
    );
  };

  if (!birth || !natal)
    return (
      <div className="tb" aria-busy>
        <BirthLeaf />
        <div className="min-h-[70svh]" />
      </div>
    );

  const { ascendant, planets } = natal.chart;
  const moon = planets.find((p) => p.graha === 'chandran')!;
  const rising = birth.timeKnown ? ascendant : null;
  const signOf = (p: (typeof planets)[number]) => (which === 'rasi' ? p.rasi : p.navamsa);
  const firstHouse = rising && (which === 'rasi' ? rising.rasi : rising.navamsa);
  const houses = Object.fromEntries(
    RASI_IDS.map((r) => [
      r,
      {
        id: r,
        name: rasiNames[r],
        isLagnam: firstHouse === r,
        occupants: planets
          .filter((p) => signOf(p) === r)
          .map((p) => ({
            id: p.graha,
            label: short(p.graha),
            accent: GRAHA_WORLDS[p.graha].ink,
          })),
      } satisfies ChartHouseData,
    ]),
  ) as Partial<Record<SouthIndianRasiId, ChartHouseData>>;

  const house = chosen ?? firstHouse ?? moon.rasi;
  const number = firstHouse
    ? ((RASI_IDS.indexOf(house) - RASI_IDS.indexOf(firstHouse) + 12) % 12) + 1
    : null;
  const bhava = number ? JATHAGAM_BHAVAS[number - 1]! : null;
  const within = planets.filter((p) => signOf(p) === house);

  return (
    <div className="tb">
      <div className="tb-hero">
        <div className="tb-who">
          <BirthLeaf onWritten={shown} />
        </div>

        <dl ref={answer} key={`${birth.day}${birth.time}`} className="tb-says tb-in scroll-mt-20">
          <div>
            <dt>{t('ascendant')}</dt>
            <dd>
              {rising ? (
                <>
                  {rasiNames[rising.rasi]}
                  <small>{degreeWords(rising.longitude)}</small>
                </>
              ) : (
                <small>{t('noLagnam')}</small>
              )}
            </dd>
          </div>
          <div>
            <dt>{t('moonRasi')}</dt>
            <dd>
              <Link href={`/rasis/${moon.rasi}`}>{rasiNames[moon.rasi]}</Link>
            </dd>
          </div>
          <div>
            <dt>{t('star')}</dt>
            <dd>
              <Link href={`/nakshatras/${moon.star}`}>{starNames[moon.star]}</Link>
              <small>{padam('n', { n: moon.pada })}</small>
            </dd>
          </div>
        </dl>

        <div className="tb-drawn">
          <Segmented<Which>
            label={t('which')}
            value={which}
            options={[
              { value: 'rasi', label: t('rasiChart') },
              { value: 'navamsa', label: t('navamsaChart') },
            ]}
            onChange={(v) => {
              feedback.play('paperTear');
              setChosen(null);
              setWhich(v);
            }}
          />
          <OlaiSurface
            bindingHoles={false}
            className="tb-in !p-2.5 sm:!p-5"
            key={`${which}${birth.day}${birth.time}`}
          >
            <SouthIndianChart
              houses={houses}
              activeId={house}
              ariaLabel={t(which === 'rasi' ? 'rasiChart' : 'navamsaChart')}
              onSelect={(id) => {
                feedback.play('tick');
                setChosen(id);
              }}
              center={
                <>
                  {/* The mark every family almanac and horoscope opens with. */}
                  <i className="tb-suzhi" aria-hidden>
                    உ
                  </i>
                  <b>{t(which === 'rasi' ? 'rasiChart' : 'navamsaChart')}</b>
                  {birth.name && !isNow && <small>{birth.name}</small>}
                </>
              }
            />
          </OlaiSurface>
        </div>

        <div className="tb-read" aria-live="polite">
          <h2>
            {rasiNames[house]}
            {number && <small>{t('houseOf', { n: number })}</small>}
          </h2>
          {bhava && <p>{pick(bhava.domain, locale)}</p>}
          <ul>
            {within.map((p) => (
              <li key={p.graha}>
                <i style={{ background: GRAHA_WORLDS[p.graha].accent }} aria-hidden />
                {name(p.graha)}
                {which === 'rasi' && <small>{degreeWords(p.longitude)}</small>}
              </li>
            ))}
          </ul>
          {chosen === null ? <p>{t('tapHint')}</p> : within.length === 0 && <p>{t('empty')}</p>}
        </div>

        {running && (
          <section className="tb-run">
            <h2 className="tb-h">{t('running')}</h2>
            <p className="tb-strong">
              {t('runningWords', {
                maha: name(running.maha.lord),
                bhukti: name(running.bhukti.lord),
              })}
            </p>
            <p className="tb-note !mt-0">
              {t('until', {
                date: dateWords(running.bhukti.end.toISOString().slice(0, 10), locale, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }),
              })}
            </p>
            <Link href="/dasa" className="tb-more">
              {t('openInDasa')}
              <ArrowRight className="size-4.5" aria-hidden />
            </Link>
          </section>
        )}
      </div>

      <section>
        <h2 className="tb-h">{t('planetsTitle')}</h2>
        <ul className="tb-ledger lg:grid lg:grid-cols-2 lg:gap-x-16">
          {planets.map((p) => (
            <li key={p.graha}>
              {/* Decoration beside the written name; the file is already small. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/portraits/${p.graha}.webp`}
                alt=""
                width={46}
                height={46}
                loading="lazy"
              />
              <span>
                <Link href={`/grahas/${p.graha}`}>
                  <b>{name(p.graha)}</b>
                </Link>
                <small>{padam('starPada', { star: starNames[p.star], n: p.pada })}</small>
              </span>
              <span className="tb-end">
                <b>{rasiNames[p.rasi]}</b>
                <small>{degreeWords(p.longitude)}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {!isNow && (
        <div className="tb-acts">
          <Button
            variant="outline"
            icon={<Printer className="size-5" aria-hidden />}
            onClick={() => window.print()}
          >
            {t('print')}
          </Button>
        </div>
      )}
    </div>
  );
}
