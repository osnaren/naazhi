'use client';

import { localDay } from '@naazhi/core';
import { PAPERS, tonesOf, type Paper } from '@naazhi/design';
import { pick, type Locale } from '@naazhi/i18n';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DateKolam, IconButton } from '@naazhi/ui';
import {
  cityById,
  dayNames,
  getDay,
  quickPaper,
  shiftDay,
  weekdayOf,
  type Day,
} from '@/features/paper/day';
import { usePinned } from '@/features/paper/pinned';
import { useNow } from '@/features/paper/use-now';
import { dateWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import './month.css';

const tones = (paper: Paper) => {
  const t = tonesOf(paper);
  return { '--sheet': t.ground, '--ink': t.ink, '--soft': t.soft } as CSSProperties;
};

const datesOf = (month: string): readonly string[] => {
  const dates: string[] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = shiftDay(d, 1)) dates.push(d);
  return dates;
};

const stepMonth = (month: string, by: 1 | -1) =>
  shiftDay(`${month}-01`, by === 1 ? 31 : -1).slice(0, 7);

/** Works the days out a few at a time, so turning the page never waits for them. */
function useMonth(month: string | null, cityId: string) {
  const [known, setKnown] = useState<{ key: string; days: readonly Day[] }>({ key: '', days: [] });
  const key = `${month}/${cityId}`;
  useEffect(() => {
    if (!month) return;
    const dates = datesOf(month);
    const days: Day[] = [];
    let timer = 0;
    const work = () => {
      const until = performance.now() + 14;
      while (days.length < dates.length && performance.now() < until)
        days.push(getDay(dates[days.length]!, cityId));
      setKnown({ key: `${month}/${cityId}`, days: [...days] });
      if (days.length < dates.length) timer = window.setTimeout(work, 0);
    };
    timer = window.setTimeout(work, 60);
    return () => window.clearTimeout(timer);
  }, [month, cityId]);
  return known.key === key ? known.days : [];
}

/** A month as the pad would look with every sheet laid out: seven papers, one for each weekday. */
export function Month({ locale }: { locale: Locale }) {
  const t = useTranslations('calendarPage');
  const now = useNow();
  const feedback = useFeedback();
  const pinned = usePinned();
  const [chosen, setChosen] = useState<string | null>(null);
  const [way, setWay] = useState<'next' | 'prev'>('next');
  const touch = useRef<number | null>(null);

  const city = now ? savedCity() : cityById('trichy');
  const today = now ? localDay(new Date(now), city.timeZone) : null;
  const month = chosen ?? today?.slice(0, 7) ?? null;
  const days = useMonth(month, city.id);

  if (!month || !today)
    return (
      <div className="cal-wait">
        <DateKolam date="calendar" motion="loop" className="w-36 text-ink-soft" />
        <span className="sr-only">{t('working')}</span>
      </div>
    );

  const dates = datesOf(month);
  const turn = (by: 1 | -1) => {
    const next = stepMonth(month, by);
    if (next < '1900-01' || next > '2100-12') return;
    setWay(by === 1 ? 'next' : 'prev');
    setChosen(next);
    feedback.play('reveal');
  };
  const byDate = new Map(days.map((d) => [d.date, d]));
  // What is still to come is read first.
  const special = days
    .filter((d) => dayNames(d).length)
    .sort((a, b) => Number(a.date < today) - Number(b.date < today) || (a.date < b.date ? -1 : 1));
  const first = days[0]?.reading.tamilMonth.name;
  const last = days.length === dates.length ? days.at(-1)?.reading.tamilMonth.name : undefined;

  return (
    <div className="cal">
      <div className="cal-head">
        <IconButton label={t('prev')} onClick={() => turn(-1)}>
          <ChevronLeft aria-hidden />
        </IconButton>
        <h2 aria-live="polite">
          <b>{dateWords(`${month}-01`, locale, { month: 'long', year: 'numeric' })}</b>
          <span>
            {first && pick(first, locale)}
            {last && last.en !== first?.en && ` – ${pick(last, locale)}`}
            {'\u00a0'}
          </span>
        </h2>
        <IconButton label={t('next')} onClick={() => turn(1)}>
          <ChevronRight aria-hidden />
        </IconButton>
      </div>

      <div
        className="cal-pad"
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0]!.clientX : null;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const by = e.changedTouches[0]!.clientX - touch.current;
          touch.current = null;
          if (Math.abs(by) > 56) turn(by < 0 ? 1 : -1);
        }}
      >
        <div className="cal-names" aria-hidden>
          {PAPERS.map((paper, i) => (
            <span key={paper.ground} style={tones(paper)}>
              {dateWords(`2026-11-0${i + 1}`, locale, { weekday: 'short' })}
            </span>
          ))}
        </div>
        <ol key={month} className="cal-days" data-way={way}>
          {dates.map((date, i) => {
            const day = byDate.get(date);
            const names = day ? dayNames(day) : [];
            const moon = day?.reading.observances.find(
              (o) => o.id === 'pournami' || o.id === 'amavasai',
            );
            return (
              <li
                key={date}
                style={
                  {
                    ...tones(day?.paper ?? quickPaper(date)),
                    gridColumn: i ? undefined : weekdayOf(date) + 1,
                    '--i': i,
                  } as CSSProperties
                }
              >
                <Link
                  href={`/?date=${date}`}
                  data-torn={date < today || undefined}
                  data-special={names.length > 0 || undefined}
                  data-kept={pinned.includes(date) || undefined}
                  aria-current={date === today ? 'date' : undefined}
                  aria-label={[
                    dateWords(date, locale, { weekday: 'long', day: 'numeric', month: 'long' }),
                    ...names.map((n) => pick(n, locale)),
                  ].join(', ')}
                  onClick={() => feedback.play('tap')}
                >
                  <b>{i + 1}</b>
                  {day && <small>{day.reading.tamilDay}</small>}
                  {moon && (
                    <i className="cal-moon" data-full={moon.id === 'pournami' || undefined} />
                  )}
                  {names[0] && <span>{pick(names[0], locale)}</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      {month !== today.slice(0, 7) && (
        <button
          type="button"
          className="cal-now nz-press nz-slot"
          onClick={() => {
            setWay(month > today ? 'prev' : 'next');
            setChosen(null);
            feedback.play('tick');
          }}
        >
          {t('now')}
        </button>
      )}

      <section className="cal-special">
        <h2>{t('special')}</h2>
        {days.length < dates.length ? (
          <p>{t('working')}</p>
        ) : special.length ? (
          <ul>
            {special.map((day) => (
              <li key={day.date}>
                <Link href={`/?date=${day.date}`} data-past={day.date < today || undefined}>
                  <time dateTime={day.date} style={tones(day.paper)}>
                    <b>{day.number}</b>
                    <small>{dateWords(day.date, locale, { weekday: 'short' })}</small>
                  </time>
                  <span>
                    <b>
                      {dayNames(day)
                        .map((n) => pick(n, locale))
                        .join(', ')}
                    </b>
                    <small>
                      {pick(day.reading.tamilMonth.name, locale)} {day.reading.tamilDay},{' '}
                      {pick(day.star, locale)}
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('none')}</p>
        )}
      </section>
    </div>
  );
}
