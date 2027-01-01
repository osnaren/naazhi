'use client';

import { dayMoment, localDay } from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, type ReactNode, type Ref } from 'react';
import type { Letters } from '@/lib/letters';
import { dayNames, quickPaper, shiftDay, type Day } from './day';
import { DayArc } from './day-arc';
import { GRAIN } from '@/components/layout/textures';
import { tonesOf } from '@naazhi/design';
import { Plate, plateLayout, type PlateSize } from './plate';
import { awayWords, dateWords, durationWords, spanWords, timeWords, type SpanWords } from './words';

/** Height of the torn binding, the small controls and the weekday, above the number. */
export const HEAD = 112;

/** The thithi at this moment: the one at sunrise gives way to the next when it ends. */
const running = (limb: Day['reading']['thithi'], now: number) =>
  now && limb.endsAt && limb.nextName && now >= +limb.endsAt ? limb.nextName : limb.name;

/** "Morning", or "morning – noon" when a time runs from one into the other. */
/** The moon's half in one short line: the name has to stand beside the number on the smallest phone. */
const moonHalf = (paksham: string) => paksham.split(' · ')[0]!.replace(/^.*\((.+)\)$/, '$1');
const partsOf = (words: SpanWords) =>
  words.toPart ? `${words.fromPart} – ${words.toPart}` : words.fromPart;

/** What the day is known by, on one line. A second name that does not fit is counted instead. */
function DayNames({
  names,
  onKarinaal,
}: {
  names: readonly { text: string; karinaal?: boolean }[];
  onKarinaal?: () => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const fit = new ResizeObserver(() => {
      delete ul.dataset.short;
      const [first, second] = ul.children as unknown as HTMLElement[];
      if (first && second && second.offsetTop > first.offsetTop) ul.dataset.short = '';
    });
    fit.observe(ul);
    return () => fit.disconnect();
  }, []);
  return (
    <ul className="pp-names" ref={list}>
      {names.map((item) => (
        <li key={item.text}>
          {item.karinaal && onKarinaal ? (
            <button type="button" className="pp-name-btn" onClick={onKarinaal}>
              {item.text}
            </button>
          ) : (
            item.text
          )}
        </li>
      ))}
    </ul>
  );
}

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
  onPreviewTime,
  innerRef,
  live,
  letters,
  head = HEAD,
}: {
  day: Day;
  now: number;
  locale: Locale;
  plate: PlateSize;
  /** The row of small controls; only the sheet on top has one. */
  top?: ReactNode;
  onNumber?: () => void;
  children?: ReactNode;
  onExplain?: (id: 'nalla' | 'rahu' | 'abhijit' | 'thithi' | 'star' | 'karinaal') => void;
  onPreviewTime?: (ms: number | null) => void;
  innerRef?: Ref<HTMLElement>;
  live: boolean;
  /** Set when a person's letters are large for this sheet: words then leave the number's side. */
  letters?: Letters;
  /** Paper above the number. Larger letters need more of it. */
  head?: number;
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

  // Ekadasi can begin after sunrise, while the moon's day still reads Dasami. Say from when.
  const { thithi } = reading;
  const fastFrom =
    thithi.index % 15 === 9 && thithi.endsAt ? timeWords(thithi.endsAt, zone, locale) : null;

  const tones = tonesOf(day.paper);
  let line: { lead: string; body?: string };
  if (!moment) {
    line = {
      lead: day.look.greeting
        ? pick(day.look.greeting, locale)
        : (now > 0 && awayWords(day.date, localDay(new Date(now), zone), locale)) ||
          pick(reading.paksham, locale),
      body: day.look.notes[0] ? pick(day.look.notes[0], locale) : undefined,
    };
  } else if (moment.current) {
    const end = timeWords(moment.current.end, zone, locale);
    line =
      tone === 'quiet'
        ? { lead: t('rahuNow'), body: t('rahuAdvice', { time: end }) }
        : {
            lead: t('goodNow', { name: nameOf(moment.current.id) }),
            body: t('goodAdvice', { time: end }),
          };
  } else if (moment.next && moment.remaining !== null) {
    line = {
      lead: t('startsIn', {
        name: nameOf(moment.next.id),
        time: durationWords(moment.remaining, locale),
      }),
    };
  } else line = { lead: t('over'), body: t('overAdvice') };

  const thithiWords = (
    <>
      <strong>{pick(running(reading.thithi, isToday ? now : 0), locale)}</strong>
      <small>{moonHalf(pick(reading.paksham, locale))}</small>
    </>
  );
  const starWords = (
    <>
      <strong>
        {pick(
          isToday && day.nextStar && reading.nakshatram.endsAt && now >= +reading.nakshatram.endsAt
            ? day.nextStar
            : day.star,
          locale,
        )}
      </strong>
      <small>{t('names.star')}</small>
    </>
  );

  // One page heading: the sheets underneath are the same page tomorrow.
  const Weekday = onNumber ? 'h1' : 'p';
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
          '--pp-area': plate.area ? `${plate.area}px` : undefined,
        } as React.CSSProperties
      }
    >
      <div className="pp-hero">
        <div className="pp-stubs" aria-hidden>
          {stubs.map((c, i) => (
            <i key={i} style={{ background: c }} />
          ))}
        </div>

        <div className="pp-face" style={{ height: plate.h + head }}>
          <Plate day={day} size={plate} layout={layout} head={head} />
          <div className="pp-crown">
            {top}
            <header className="pp-head">
              <Weekday className="pp-weekday">
                <span className="sr-only">
                  {dateWords(day.date, locale, { dateStyle: 'full' })}
                </span>
                <span aria-hidden>{dateWords(day.date, locale, { weekday: 'long' })}</span>
              </Weekday>
              <p className="pp-month" aria-hidden>
                {dateWords(day.date, locale, { month: 'long' })} <br />
                {day.date.slice(0, 4)}
              </p>
            </header>
          </div>
          <div className="pp-window" style={{ height: plate.h }}>
            {!letters && (
              <div
                className="pp-rail"
                style={{ left: layout.rail, width: (plate.area ?? plate.w) - layout.rail - 10 }}
              >
                <button
                  type="button"
                  className="pp-rail-item"
                  style={{ paddingTop: layout.moon.y + layout.moon.r + 5 }}
                  onClick={() => onExplain?.('thithi')}
                >
                  {thithiWords}
                </button>
                <button
                  type="button"
                  className="pp-rail-item pp-rail-star"
                  style={{ top: layout.starWords }}
                  onClick={() => onExplain?.('star')}
                >
                  {starWords}
                </button>
              </div>
            )}
            {onNumber && (
              // Decorative pointer pass-through over the cut-out date; keyboard users use the labelled river button below.
              <span
                className="pp-through"
                aria-hidden="true"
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
          {letters && (
            <div className="pp-said">
              <button type="button" onClick={() => onExplain?.('thithi')}>
                {thithiWords}
              </button>
              <button type="button" onClick={() => onExplain?.('star')}>
                {starWords}
              </button>
            </div>
          )}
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
              <DayNames
                key={names.map((n) => n.en).join()}
                onKarinaal={onExplain ? () => onExplain('karinaal') : undefined}
                names={names.slice(0, 2).map((n) => ({
                  text:
                    /ekadasi/i.test(n.en) && fastFrom
                      ? t('nameFrom', { name: pick(n, locale), time: fastFrom })
                      : pick(n, locale),
                  karinaal: /kari\s*naal/i.test(n.en),
                }))}
              />
            )}
          </div>

          <DayArc day={day} now={isToday ? now : 0} locale={locale} onPreviewTime={onPreviewTime}>
            <p className="pp-now-lead" role={live ? 'status' : undefined} aria-live="off">
              {line.lead}
            </p>
            {line.body && <p className="pp-now-body">{line.body}</p>}
          </DayArc>

          <div className="pp-answers">
            <button
              type="button"
              className="pp-good"
              onClick={() => onExplain?.(day.good.id as 'nalla' | 'abhijit')}
              onPointerEnter={() => {
                const first = day.good.windows[0];
                if (first) onPreviewTime?.((+first.start + +first.end) / 2);
              }}
              onPointerLeave={() => onPreviewTime?.(null)}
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
                    <small>{partsOf(words)}</small>
                    <b>
                      {words.from} – {words.to}
                    </b>
                  </span>
                );
              })}
            </button>
            <button
              type="button"
              className="pp-rahu"
              onClick={() => onExplain?.('rahu')}
              onPointerEnter={() => onPreviewTime?.((+rahu.start + +rahu.end) / 2)}
              onPointerLeave={() => onPreviewTime?.(null)}
              data-testid="rahu-kalam"
              data-state={rahuOver ? 'past' : undefined}
            >
              <span className="pp-label">{nameOf('rahu')}</span>
              <span className="pp-time">
                <small>{partsOf(rahuWords)}</small>
                <b>
                  {rahuWords.from} – {rahuWords.to}
                </b>
              </span>
              {tone === 'quiet' && moment?.remaining ? (
                <>
                  <span className="pp-count">
                    {t('left', { time: durationWords(moment.remaining, locale) })}
                  </span>
                  <span
                    className="pp-drain"
                    style={{ transform: `scaleX(${1 - moment.progress})` }}
                  />
                </>
              ) : (
                isToday &&
                (rahuOver || now < +rahu.start) && (
                  <span className="pp-hint">
                    {rahuOver
                      ? t('past')
                      : t('startsSoon', { time: durationWords(+rahu.start - now, locale) })}
                  </span>
                )
              )}
            </button>
          </div>
        </div>
      </div>
      {children}
    </article>
  );
}
