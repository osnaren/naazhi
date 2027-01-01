'use client';

import {
  computeDailyGrahaPositions,
  natalChart,
  nextEclipses,
  RASI_IDS,
  signChanges,
  zonedCivilDate,
  type GrahaId,
  type NakshatraId,
  type RasiId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Button, Segmented } from '@naazhi/ui';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { cityById } from '@/features/paper/day';
import { useNow } from '@/features/paper/use-now';
import { dateWords, timeWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { degreeWords } from '@/lib/degree-words';
import { useFeedback } from '@/lib/settings/use-feedback';
import { SkyDial, type Chosen, type DialView } from './sky-dial';
import '@/features/tools/workbenches.css';
import './sky.css';

const DAY = 86_400_000;
const STEPS = ['day', 'month', 'year'] as const;
type Move = ReturnType<typeof signChanges>[number] & { readonly graha: 'guru' | 'sani' };

/** When Guru and Sani next change rasi. A month is read at a time so the page stays awake. */
function useMoves(from: number): readonly Move[] | null {
  const [moves, setMoves] = useState<{ from: number; list: readonly Move[] } | null>(null);
  useEffect(() => {
    if (!from) return;
    let list: Move[] = [];
    let month = 0;
    let timer = setTimeout(function read() {
      const start = new Date(from + month * 30 * DAY);
      const end = new Date(+start + 30 * DAY);
      for (const graha of ['guru', 'sani'] as const)
        list = [...list, ...signChanges(graha, start, end).map((e) => ({ graha, ...e }))];
      if (++month < 13) timer = setTimeout(read, 8);
      else setMoves({ from, list: list.sort((a, b) => +a.instant - +b.instant) });
    }, 300);
    return () => clearTimeout(timer);
  }, [from]);
  return moves?.from === from ? moves.list : null;
}

/** The nine where they stand now, and wherever they stand on the day you turn the sky to. */
export function LiveSky({
  locale,
  grahas,
  rasiNames,
  starNames,
  doors,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
  rasiNames: Readonly<Record<RasiId, string>>;
  starNames: Readonly<Record<NakshatraId, string>>;
  /** Ways on from here, made on the server. */
  doors: ReactNode;
}) {
  const t = useTranslations('skyPage');
  const padam = useTranslations('padam');
  const feedback = useFeedback();
  const names = useMemo(() => new Map(grahas.map((g) => [g.id, g.name])), [grahas]);
  const name = (id: GrahaId) => names.get(id) ?? id;

  // The planets need no more than a minute's notice.
  const minute = Math.floor(useNow() / 60_000) * 60_000;
  const [turned, setTurned] = useState<number | null>(null);
  const [view, setView] = useState<DialView>('round');
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const at = turned ?? minute;
  const city = minute ? savedCity() : cityById('chennai');

  const chart = useMemo(
    () => (at ? natalChart(new Date(at), city.coords) : null),
    [at, city.coords],
  );
  const today = minute ? Date.parse(zonedCivilDate(new Date(minute), city.timeZone)) : 0;
  const moves = useMoves(today);
  const eclipses = useMemo(
    () => (today ? nextEclipses(new Date(today), city.coords) : null),
    [city.coords, today],
  );

  if (!chart) return <div className="min-h-[150svh]" aria-busy />;

  const turnBy = (unit: (typeof STEPS)[number], by: number) => {
    feedback.play('tick');
    const d = new Date(at);
    if (unit === 'day') d.setUTCDate(d.getUTCDate() + by);
    if (unit === 'month') d.setUTCMonth(d.getUTCMonth() + by);
    if (unit === 'year') d.setUTCFullYear(d.getUTCFullYear() + by);
    const y = d.getUTCFullYear();
    if (y >= 1900 && y <= 2100) setTurned(+d);
  };
  const retrograde = (id: GrahaId) => {
    if (id === 'suriyan' || id === 'chandran') return false;
    if (id === 'rahu' || id === 'kethu') return true;
    const then = computeDailyGrahaPositions(new Date(at + DAY)).find((p) => p.graha === id)!;
    const now = chart.planets.find((p) => p.graha === id)!;
    return ((then.longitude - now.longitude + 540) % 360) - 180 < 0;
  };

  const focus: Chosen = chosen ?? { graha: 'chandran' };
  const planet = 'graha' in focus ? chart.planets.find((p) => p.graha === focus.graha)! : undefined;
  const inRasi = 'rasi' in focus ? chart.planets.filter((p) => p.rasi === focus.rasi) : undefined;
  const shownDay = zonedCivilDate(new Date(at), city.timeZone);

  return (
    <div className="tb sk">
      <div className="sk-stage">
        <SkyDial
          view={view}
          planets={chart.planets}
          ascendant={chart.ascendant.longitude}
          rasiNames={rasiNames}
          names={names}
          chosen={focus}
          onChoose={(c) => {
            feedback.play('tick');
            setChosen(c);
          }}
          onTurn={(days) => setTurned((was) => (was ?? minute) + days * DAY)}
        />

        <div className="sk-side">
          <div>
            <p className="sk-date">
              {dateWords(shownDay, locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="tb-note !mt-0">
              {timeWords(new Date(at), city.timeZone, locale)},{' '}
              {pick(city.name, locale).replace(/ \(.*\)/, '')}
            </p>
          </div>

          <div className="sk-steps">
            {STEPS.map((unit) => (
              <div key={unit}>
                <button
                  type="button"
                  aria-label={t('back', { what: t(`step.${unit}`) })}
                  onClick={() => turnBy(unit, -1)}
                >
                  <ChevronLeft className="size-6" aria-hidden />
                </button>
                <span aria-hidden>{t(`step.${unit}`)}</span>
                <button
                  type="button"
                  aria-label={t('on', { what: t(`step.${unit}`) })}
                  onClick={() => turnBy(unit, 1)}
                >
                  <ChevronRight className="size-6" aria-hidden />
                </button>
              </div>
            ))}
          </div>

          <div className="tb-acts items-center">
            <Segmented<DialView>
              label={t('view')}
              value={view}
              options={[
                { value: 'round', label: t('round') },
                { value: 'square', label: t('square') },
              ]}
              onChange={(v) => {
                feedback.play('whoosh');
                setView(v);
              }}
            />
            {turned !== null && (
              <Button size="sm" onClick={() => setTurned(null)}>
                {t('toNow')}
              </Button>
            )}
          </div>
          <p className="tb-note !mt-0">{t(view === 'round' ? 'dragMoon' : 'sameSky')}</p>

          <div className="tb-read !min-h-[7.5rem]" aria-live="polite">
            {planet ? (
              <>
                <h2>{t('stands', { graha: name(planet.graha), rasi: rasiNames[planet.rasi] })}</h2>
                <p>
                  {t('starLine', {
                    degree: degreeWords(planet.longitude),
                    star: starNames[planet.star],
                    n: planet.pada,
                  })}
                  {'. '}
                  {retrograde(planet.graha) && t('backwards')}
                </p>
                <Link href={`/grahas/${planet.graha}`} className="tb-more">
                  {t('read', { name: name(planet.graha) })}
                  <ArrowRight className="size-4.5" aria-hidden />
                </Link>
              </>
            ) : (
              'rasi' in focus && (
                <>
                  <h2>{t('rasiLine', { rasi: rasiNames[focus.rasi] })}</h2>
                  <p>{inRasi!.map((p) => name(p.graha)).join(', ') || t('nobody')}</p>
                  <Link href={`/rasis/${focus.rasi}`} className="tb-more">
                    {t('read', { name: rasiNames[focus.rasi] })}
                    <ArrowRight className="size-4.5" aria-hidden />
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      </div>

      <section>
        <h2 className="tb-h">{t('all')}</h2>
        <ul className="tb-ledger lg:grid lg:grid-cols-2 lg:gap-x-16">
          {chart.planets.map((p) => (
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

      <div className="tb-split space-y-9 lg:space-y-0">
        <section>
          <h2 className="tb-h">{t('moves')}</h2>
          <p className="tb-note">{t('movesHint')}</p>
          {moves?.length === 0 && <p className="tb-strong">{t('none')}</p>}
          <ul className="tb-ledger" aria-busy={!moves}>
            {(moves ?? []).map((m) => (
              <li key={+m.instant}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/portraits/${m.graha}.webp`} alt="" width={46} height={46} />
                <span>
                  <b>{name(m.graha)}</b>
                  <small>
                    {t('fromTo', { from: rasiNames[m.from], to: rasiNames[m.to] })}
                    {(RASI_IDS.indexOf(m.to) - RASI_IDS.indexOf(m.from) + 12) % 12 === 11 &&
                      `, ${t('returns')}`}
                  </small>
                </span>
                <span className="tb-end">
                  <b>
                    {dateWords(zonedCivilDate(m.instant, city.timeZone), locale, {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </b>
                  <small>{m.instant.getUTCFullYear()}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {eclipses && (
          <section>
            <h2 className="tb-h">{t('eclipses')}</h2>
            <ul className="tb-ledger">
              {(
                [
                  ['solar', eclipses.localSolar, true],
                  ['lunar', eclipses.globalLunar, false],
                ] as const
              ).map(([id, e, here]) => (
                <li key={id}>
                  <i className="sk-eclipse" data-id={id} data-kind={e.kind} aria-hidden />
                  <span>
                    <b>{t(id)}</b>
                    <small>
                      {t(`kinds.${e.kind}`)},{' '}
                      {here
                        ? t('seenFrom', { city: pick(city.name, locale).replace(/ \(.*\)/, '') })
                        : t('somewhere')}
                    </small>
                  </span>
                  <span className="tb-end">
                    <b>
                      {dateWords(zonedCivilDate(e.peak, city.timeZone), locale, {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </b>
                    <small>{e.peak.getUTCFullYear()}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section>
        <h2 className="tb-h">{t('more')}</h2>
        {doors}
      </section>
    </div>
  );
}
