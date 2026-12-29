'use client';

import { dayMoment } from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useMemo, type ReactNode, type Ref } from 'react';
import { dayNames, quickPaper, shiftDay, type Day } from './day';
import { DayStrip } from './day-strip';
import { GRAIN } from './grain';
import { tonesOf } from '@naazhi/design';
import { Plate, plateLayout, type PlateSize } from './plate';
import { dateWords, durationWords, spanWords, timeWords } from './words';

/** Height of the torn binding, the small controls and the weekday, above the number. */
export const HEAD = 114;

/** The first screen of a day. The same component draws yesterday, today and tomorrow. */
export function DaySheet({
  day,
  now,
  locale,
  plate,
  top,
  children,
  onNumber,
  onExplain,
  innerRef,
  live,
}: {
  day: Day;
  now: number;
  locale: Locale;
  plate: PlateSize;
  /** The row of small controls; only the sheet on top has one. */
  top?: ReactNode;
  onNumber?: () => void;
  children?: ReactNode;
  onExplain?: (id: 'nalla' | 'rahu' | 'abhijit' | 'thithi' | 'star') => void;
  innerRef?: Ref<HTMLElement>;
  live: boolean;
}) {
  const t = useTranslations('paper');
  const zone = day.city.timeZone;
  const layout = useMemo(() => plateLayout(day.number, plate), [day.number, plate]);
  const isToday = live;
  const moment = useMemo(() => (isToday ? dayMoment(day.windows, now) : null), [day, now, isToday]);
  const tone = moment?.tone ?? 'plain';
  const names = dayNames(day);
  const { reading } = day;
  const nameOf = (id: string) => t(`names.${id as 'nalla'}`);
  const stubs = [3, 2, 1].map((back) => quickPaper(shiftDay(day.date, -back)).ground);

  const rahu = day.rahu.windows[0]!;
  const rahuWords = spanWords(rahu.start, rahu.end, zone, locale);
  const rahuOver = isToday && now >= +rahu.end;

  const tones = tonesOf(day.paper);
  let line: { lead: string; body?: string };
  if (!moment) {
    line = {
      lead: day.look.greeting ? pick(day.look.greeting, locale) : pick(reading.paksham, locale),
      body: day.look.notes[0] ? pick(day.look.notes[0], locale) : undefined,
    };
  } else if (moment.current) {
    const end = timeWords(moment.current.end, zone, locale);
    line =
      tone === 'quiet'
        ? { lead: t('rahuNow'), body: t('rahuAdvice', { time: end }) }
        : { lead: t('goodNow'), body: t('goodAdvice', { time: end }) };
  } else if (moment.next && moment.remaining !== null) {
    line = {
      lead: t('startsIn', {
        name: nameOf(moment.next.id),
        time: durationWords(moment.remaining, locale),
      }),
    };
  } else line = { lead: t('over'), body: t('overAdvice') };

  return (
    <article
      ref={innerRef}
      className="pp-sheet"
      data-tone={tone}
      data-day={day.date}
      lang={locale}
      style={
        {
          '--pp-ground': day.paper.ground,
          '--pp-ink': day.paper.ink,
          '--pp-slab': tones.slab,
          '--pp-grain': `url("${GRAIN}")`,
          '--pp-tomorrow': quickPaper(shiftDay(day.date, 1)).ground,
        } as React.CSSProperties
      }
    >
      <div className="pp-hero">
        <div className="pp-stubs" aria-hidden>
          {stubs.map((c, i) => (
            <i key={i} style={{ background: c }} />
          ))}
        </div>

        <div className="pp-face" style={{ height: plate.h + HEAD }}>
          <Plate day={day} size={plate} layout={layout} head={HEAD} />
          {top}
          <header className="pp-head">
            <h1 className="pp-weekday">
              <span className="sr-only">{dateWords(day.date, locale, { dateStyle: 'full' })}</span>
              <span aria-hidden>{dateWords(day.date, locale, { weekday: 'long' })}</span>
            </h1>
            <p className="pp-month" aria-hidden>
              {dateWords(day.date, locale, { month: 'long' })}
              <br />
              {day.date.slice(0, 4)}
            </p>
          </header>
          <div className="pp-window" style={{ height: plate.h }}>
            <div className="pp-rail" style={{ left: layout.rail }}>
              <button
                type="button"
                className="pp-rail-item"
                style={{ paddingTop: layout.moon.y + layout.moon.r + 5 }}
                onClick={() => onExplain?.('thithi')}
              >
                <strong>{pick(reading.thithi.name, locale)}</strong>
                <small>{pick(reading.paksham, locale).split(' · ')[0]}</small>
              </button>
              <button
                type="button"
                className="pp-rail-item pp-rail-star"
                style={{ top: layout.stars.y + layout.stars.s * 74 }}
                onClick={() => onExplain?.('star')}
              >
                <strong>{pick(day.star, locale)}</strong>
                <small>{t('names.star')}</small>
              </button>
            </div>
            {onNumber && (
              // The number is a window; a tap goes through it. The labelled button is below.
              <button
                type="button"
                className="pp-through"
                tabIndex={-1}
                aria-hidden
                style={{
                  left: layout.digits.x,
                  top: layout.digits.y,
                  width: layout.digits.w,
                  height: layout.digits.h,
                }}
                onClick={onNumber}
              />
            )}
          </div>
        </div>

        <div className="pp-body">
          <div className="pp-tamil">
            <p>
              <b>
                {pick(reading.tamilMonth.name, locale)} {reading.tamilDay}
              </b>
              <span className="pp-numeral" lang="ta" aria-hidden>
                {toTamilNumerals(reading.tamilDay)}
              </span>
            </p>
            {names.length > 0 && (
              <ul className="pp-names">
                {names.slice(0, 2).map((n) => (
                  <li key={n.en}>{pick(n, locale)}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="pp-now" role={live ? 'status' : undefined} aria-live="off">
            <p className="pp-now-lead">{line.lead}</p>
            {line.body && <p className="pp-now-body">{line.body}</p>}
          </div>

          <DayStrip day={day} now={isToday ? now : 0} />

          <div className="pp-answers">
            <button
              type="button"
              className="pp-good"
              onClick={() => onExplain?.(day.good.id as 'nalla' | 'abhijit')}
              data-testid="good-time"
            >
              <span className="pp-label">{nameOf(day.good.id)}</span>
              {day.good.windows.map((w, i) => {
                const words = spanWords(w.start, w.end, zone, locale);
                const open = isToday && +w.start <= now && now < +w.end;
                return (
                  <span
                    key={i}
                    className="pp-time"
                    data-state={isToday && now >= +w.end ? 'past' : open ? 'open' : undefined}
                  >
                    <small>{locale === 'ta' ? words.fromPart : ''}</small>
                    <b>
                      {words.from} – {words.to}
                    </b>
                    {locale === 'en' && <small>{words.toPart || words.fromPart}</small>}
                  </span>
                );
              })}
            </button>
            <button
              type="button"
              className="pp-rahu"
              onClick={() => onExplain?.('rahu')}
              data-testid="rahu-kalam"
              data-state={rahuOver ? 'past' : undefined}
            >
              <span className="pp-label">{nameOf('rahu')}</span>
              {tone === 'quiet' && moment?.remaining ? (
                <>
                  <span className="pp-count">
                    {t('left', { time: durationWords(moment.remaining, locale) })}
                  </span>
                  <span className="pp-time">
                    <small>{rahuWords.text}</small>
                  </span>
                  <span
                    className="pp-drain"
                    style={{ transform: `scaleX(${1 - moment.progress})` }}
                  />
                </>
              ) : (
                <>
                  <span className="pp-time">
                    <small>{locale === 'ta' ? rahuWords.fromPart : ''}</small>
                    <b>
                      {rahuWords.from} – {rahuWords.to}
                    </b>
                    {locale === 'en' && <small>{rahuWords.toPart || rahuWords.fromPart}</small>}
                  </span>
                  <span className="pp-hint">
                    {rahuOver
                      ? t('past')
                      : isToday && now < +rahu.start
                        ? t('startsSoon', { time: durationWords(+rahu.start - now, locale) })
                        : ' '}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      {children}
    </article>
  );
}
