'use client';

import {
  addDays,
  computeDailyPanchangam,
  localDay,
  NAKSHATRA_IDS,
  siderealMoonLongitude,
  siderealSunLongitude,
  TAMIL_MONTHS,
  THITHI_NAMES,
  type NakshatraId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Button, Segmented } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Waiting } from '@/components/shared/waiting';
import { placeOf, useBirth, useNatal } from '@/features/birth/birth';
import { BirthLeaf } from '@/features/birth/birth-leaf';
import { cityById } from '@/features/paper/day';
import { DaySlip } from '@/features/paper/day-slip';
import { useNow } from '@/features/paper/use-now';
import { awayWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useDaySearch } from './use-day-search';
import '@/features/tools/workbenches.css';

type Kind = 'star' | 'thithi';
/** What comes round: a Tamil month, and the star and thithi that stood in it. */
interface Mark {
  readonly month: string;
  readonly star: number;
  readonly thithi: number;
}
interface Found {
  readonly date: string;
  readonly tamilDay: number;
  /** The star or thithi had not begun at sunrise, and is over by the next one. */
  readonly during: boolean;
}
const YEARS = 40;

const thithiAt = (at: Date) =>
  Math.floor(((((siderealMoonLongitude(at) - siderealSunLongitude(at)) % 360) + 360) % 360) / 12);

/** When a birth star, or the thithi of a day, comes round again in its own Tamil month. */
export function StarDatesFinder({
  locale,
  starNames,
}: {
  locale: Locale;
  starNames: Readonly<Record<NakshatraId, string>>;
}) {
  const t = useTranslations('starDatesPage');
  const feedback = useFeedback();
  const now = useNow();
  const { birth } = useBirth();
  const natal = useNatal(birth);
  const [kind, setKind] = useState<Kind>('star');
  const [byHand, setByHand] = useState<Mark | null>(null);

  const fromLeaf = useMemo((): Mark | null => {
    if (!birth || !natal) return null;
    const place = placeOf(birth.placeId);
    return {
      month: computeDailyPanchangam(birth.day, place.coords, undefined, place.timeZone).tamilMonth
        .id,
      star: NAKSHATRA_IDS.indexOf(natal.chart.planets.find((p) => p.graha === 'chandran')!.star),
      thithi: thithiAt(natal.instant),
    };
  }, [birth, natal]);
  const mark = byHand ?? fromLeaf;
  const ready = mark !== null;
  // The day is kept where the family lives now, so the town is the one the calendar is set to.
  const city = ready ? savedCity() : cityById('chennai');
  const today = ready ? localDay(new Date(now), city.timeZone) : '';

  const born = byHand ? '' : birth?.day;
  const size = kind === 'star' ? 27 : 30;
  const target = mark ? (kind === 'star' ? mark.star : mark.thithi) : 0;

  const { found, looking, over, more } = useDaySearch<Found>(
    mark ? `${kind}${mark.month}${target}${today}${city.id}${born}` : '',
    function* () {
      // A Tamil month begins in the middle of an English one and can run into the next year.
      const at = TAMIL_MONTHS.findIndex((m) => m.id === mark!.month);
      const begins = ((at + 3) % 12) + 1;
      const first = Number(today.slice(0, 4)) - 1;
      for (let y = first; y < first + YEARS; y++) {
        const start = `${y}-${String(begins).padStart(2, '0')}-11`;
        for (let i = 0; i < 38; i++) {
          const date = addDays(start, i);
          // The day of the birth itself is not its anniversary.
          if (date >= today && date !== born) yield date;
        }
      }
    },
    (date) => {
      const read = (d: string) => {
        const r = computeDailyPanchangam(d, city.coords, undefined, city.timeZone);
        return { r, i: kind === 'star' ? r.nakshatram.index : r.thithi.index };
      };
      const { r, i } = read(date);
      if (r.tamilMonth.id !== mark!.month) return null;
      if (i === target) return { date, tamilDay: r.tamilDay, during: false };
      // A short one can begin and end between two sunrises: it belongs to the day it ran in.
      const skipped = (i + 1) % size === target && read(addDays(date, 1)).i === (i + 2) % size;
      return skipped ? { date, tamilDay: r.tamilDay, during: true } : null;
    },
  );

  if (!mark)
    return (
      <div className="tb" aria-busy>
        <BirthLeaf />
        <div className="min-h-[70svh]" />
      </div>
    );

  const monthName = pick(TAMIL_MONTHS.find((m) => m.id === mark.month)!.name, locale);
  const thithiWords = (i: number) =>
    t('thithiWords', {
      paksham: t(i < 15 ? 'waxing' : 'waning'),
      thithi: pick(THITHI_NAMES[i]!, locale),
    });
  const note = (f: Found) => (
    <>
      {t('tamilDate', { month: monthName, day: f.tamilDay })}
      {f.during && ` · ${t('during')}`}
    </>
  );
  const [next, ...later] = found;

  return (
    <div className="tb">
      <div className="tb-hero">
        <div className="tb-who space-y-5">
          <BirthLeaf onWritten={() => setByHand(null)} />
          <Segmented<Kind>
            label={t('kind')}
            value={kind}
            options={[
              { value: 'star', label: t('byStar') },
              { value: 'thithi', label: t('byThithi') },
            ]}
            onChange={(v) => {
              feedback.play('toggle');
              setKind(v);
            }}
          />
        </div>

        <section className="tb-drawn sd-next" aria-live="polite">
          <div>
            <h2 className="tb-h">{t(kind === 'star' ? 'nextStar' : 'nextThithi')}</h2>
            <p className="tb-note">
              {t('what', {
                month: monthName,
                what:
                  kind === 'star' ? starNames[NAKSHATRA_IDS[mark.star]!] : thithiWords(mark.thithi),
              })}
            </p>
          </div>
          {next ? (
            <ul className="ds-slips !grid-cols-1" key={next.date + kind}>
              <li>
                <DaySlip
                  big
                  date={next.date}
                  city={city.id}
                  locale={locale}
                  note={
                    <>
                      {note(next)}
                      <br />
                      {awayWords(next.date, today, locale)}
                    </>
                  }
                />
              </li>
            </ul>
          ) : (
            <Waiting label={t('looking')} />
          )}
        </section>

        <details className="tb-fold">
          <summary>{t(kind === 'star' ? 'byHand' : 'byHandThithi')}</summary>
          <div>
            <div className="tb-form">
              <label className="tb-field">
                <span>{t('month')}</span>
                <select
                  value={mark.month}
                  onChange={(e) => setByHand({ ...mark, month: e.target.value })}
                >
                  {TAMIL_MONTHS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {pick(m.name, locale)}
                    </option>
                  ))}
                </select>
              </label>
              {kind === 'star' ? (
                <label className="tb-field">
                  <span>{t('star')}</span>
                  <select
                    value={mark.star}
                    onChange={(e) => setByHand({ ...mark, star: Number(e.target.value) })}
                  >
                    {NAKSHATRA_IDS.map((id, i) => (
                      <option key={id} value={i}>
                        {starNames[id]}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="tb-field">
                  <span>{t('thithi')}</span>
                  <select
                    value={mark.thithi}
                    onChange={(e) => setByHand({ ...mark, thithi: Number(e.target.value) })}
                  >
                    {THITHI_NAMES.map((_, i) => (
                      <option key={i} value={i}>
                        {thithiWords(i)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {byHand && (
              <Button
                variant="outline"
                className="justify-self-start"
                onClick={() => setByHand(null)}
              >
                {t('fromLeaf')}
              </Button>
            )}
          </div>
        </details>
      </div>

      {later.length > 0 && (
        <section className="space-y-4">
          <h2 className="tb-h">{t('later')}</h2>
          <ul className="ds-slips">
            {later.map((f) => (
              <li key={f.date}>
                <DaySlip date={f.date} city={city.id} locale={locale} note={note(f)} />
              </li>
            ))}
          </ul>
          <p className="tb-note">{t('twice')}</p>
          {looking ? (
            <Waiting label={t('looking')} />
          ) : (
            !over && (
              <Button variant="outline" onClick={more}>
                {t('more')}
              </Button>
            )
          )}
        </section>
      )}
    </div>
  );
}
