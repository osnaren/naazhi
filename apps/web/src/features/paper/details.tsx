'use client';

import { pick, type Locale } from '@naazhi/i18n';
import type { Localized } from '@naazhi/core';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { dayNames, getDay, quickPaper, shiftDay, type Day } from './day';
import type { LeafId } from './leaf';
import { ART } from './river/art';
import { getRasi } from '@naazhi/content';
import { useSettings } from '@/lib/settings/store';
import { dateWords, spanWords, timeWords } from './words';

interface SectionProps {
  day: Day;
  now: number;
  live: boolean;
  locale: Locale;
  onExplain: (id: LeafId) => void;
  onDay: (date: string) => void;
  /** Opens the play with the length of the day. */
  onLab: () => void;
}

function Row({
  id,
  name,
  children,
  state,
  onExplain,
}: {
  id: LeafId;
  name: string;
  children: ReactNode;
  state?: 'open' | 'past';
  onExplain: (id: LeafId) => void;
}) {
  return (
    <li className="pp-row" data-state={state}>
      <button type="button" className="pp-term" onClick={() => onExplain(id)}>
        {name}
      </button>
      <div className="pp-value">{children}</div>
    </li>
  );
}

function Times({ day, now, live, locale, onExplain }: SectionProps) {
  const t = useTranslations('paper');
  const zone = day.city.timeZone;
  const list = (good: boolean) =>
    day.timings
      .filter((x) => x.good === good)
      .map((x) => {
        const open = live && x.windows.some((w) => +w.start <= now && now < +w.end);
        const past = live && x.windows.every((w) => now >= +w.end);
        return (
          <Row
            key={x.id}
            id={x.id}
            name={t(`names.${x.id}`)}
            state={open ? 'open' : past ? 'past' : undefined}
            onExplain={onExplain}
          >
            {x.windows.map((w, i) => {
              const spanOpen = live && +w.start <= now && now < +w.end;
              return (
                <span key={i} data-open={spanOpen || undefined}>
                  {spanWords(w.start, w.end, zone, locale).text}
                </span>
              );
            })}
          </Row>
        );
      });
  return (
    <div className="pp-pair">
      <section>
        <h2 className="pp-h2">{t('good')}</h2>
        <ul className="pp-list">{list(true)}</ul>
      </section>
      <section>
        <h2 className="pp-h2">{t('avoid')}</h2>
        <ul className="pp-list pp-list-avoid">{list(false)}</ul>
      </section>
      <p className="pp-fine">{t('differ', { city: pick(day.city.name, locale) })}</p>
    </div>
  );
}

function Limbs({ day, locale, onExplain }: SectionProps) {
  const t = useTranslations('paper');
  const { reading } = day;
  const zone = day.city.timeZone;
  const rows: [LeafId, Localized, Date | null, Localized | null][] = [
    ['thithi', reading.thithi.name, reading.thithi.endsAt, reading.thithi.nextName],
    ['star', day.star, reading.nakshatram.endsAt, day.nextStar],
    ['yogam', reading.yogam.name, reading.yogam.endsAt, reading.yogam.nextName],
    ['karanam', reading.karanam.name, reading.karanam.endsAt, reading.karanam.nextName],
  ];
  return (
    <section>
      <h2 className="pp-h2">{t('limbs')}</h2>
      <ul className="pp-list">
        {rows.map(([id, name, ends, next]) => (
          <Row key={id} id={id} name={t(`names.${id}`)} onExplain={onExplain}>
            <span>{pick(name, locale)}</span>
            <small>
              {ends
                ? `${t('until', { time: untilWords(ends, day, zone, locale) })}${next ? `, ${t('then', { name: pick(next, locale) })}` : ''}`
                : t('allDay')}
            </small>
          </Row>
        ))}
      </ul>
    </section>
  );
}

/** Names tomorrow when a limb ends after midnight, so 2:10 is never read as this morning. */
function untilWords(at: Date, day: Day, timeZone: string, locale: Locale) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone }).format(at);
  const clock = timeWords(at, timeZone, locale);
  return date === day.date ? clock : `${dateWords(date, locale, { weekday: 'long' })} ${clock}`;
}

const TURN: Record<string, number> = { East: 90, West: 270, North: 0, South: 180 };

function Travel({ day, locale, onExplain, onLab }: SectionProps) {
  const t = useTranslations('paper');
  const { soolam, kalams } = day.reading;
  const turn = TURN[soolam.direction.en.split(/[^A-Za-z]/)[0]!] ?? 0;
  const zone = day.city.timeZone;
  return (
    <div className="pp-pair pp-pair-tight">
      <section className="pp-travel">
        <svg viewBox="0 0 100 100" className="pp-compass" aria-hidden>
          <circle cx="50" cy="50" r="46" className="pp-compass-ring" />
          {[0, 90, 180, 270].map((a) => (
            <path
              key={a}
              d="M50 9 58 40 50 47 42 40Z"
              transform={`rotate(${a} 50 50)`}
              className={a === turn ? 'pp-compass-avoid' : 'pp-compass-open'}
            />
          ))}
        </svg>
        <div>
          <button type="button" className="pp-term" onClick={() => onExplain('soolam')}>
            {t('names.soolam')}
          </button>
          <p>{t('avoidDirection', { direction: pick(soolam.direction, locale) })}</p>
          <small>{t('ifYouMust', { food: pick(soolam.parigaram, locale) })}</small>
        </div>
      </section>
      <section className="pp-facts">
        <div>
          <button type="button" className="pp-term" onClick={() => onExplain('chandrashtamam')}>
            {t('chandrashtamam')}
          </button>
          <p>{t('chandrashtamamBody', { rasi: pick(day.chandrashtamam, locale) })}</p>
          <MyRasi day={day} locale={locale} />
        </div>
        <div className="pp-sun">
          <span>
            <small>{t('sunrise')}</small>
            {timeWords(kalams.sunrise, zone, locale)}
          </span>
          <span>
            <small>{t('sunset')}</small>
            {timeWords(kalams.sunset, zone, locale)}
          </span>
        </div>
        <button type="button" className="pp-term justify-self-start" onClick={onLab}>
          {t('verandah.stretchDaylight')}
        </button>
      </section>
    </div>
  );
}

/** The day's own painting, whole, on a phone. A wide screen has it in the window beside the sheet. */
function DayPictures({ day, locale }: Pick<SectionProps, 'day' | 'locale'>) {
  return day.look.art.map((art) => {
    const cut = ART.cutouts[art.file];
    if (!cut) return null;
    return (
      <figure key={art.file} className="pp-picture">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small file, already the right size */}
        <img
          src={cut.src}
          width={cut.width}
          height={cut.height}
          alt={pick(art.alt, locale)}
          loading="lazy"
        />
      </figure>
    );
  });
}

/** The day for the rasi someone has chosen as their own, in the settings. */
function MyRasi({ day, locale }: Pick<SectionProps, 'day' | 'locale'>) {
  const t = useTranslations('paper');
  const mine = useSettings((s) => s.myRasi);
  const today = mine && day.reading.chandraBala.find((r) => r.rasi === mine);
  if (!today) return null;
  const rasi = pick(getRasi(mine).name, locale);
  return (
    <p className="pp-mine" data-quiet={today.isChandrashtamam || undefined}>
      {today.isChandrashtamam
        ? t('mineQuiet', { rasi })
        : t('mine', { rasi, theme: pick(today.theme, locale) })}
    </p>
  );
}

/** A small sheet of any date: its paper, its number, and what it is known for. */
export function MiniSheet({
  date,
  locale,
  label,
  current,
  onDay,
}: {
  date: string;
  locale: Locale;
  label?: string;
  current?: boolean;
  onDay: (date: string) => void;
}) {
  const paper = quickPaper(date);
  return (
    <button
      type="button"
      className="pp-mini"
      style={{ background: paper.ground, color: paper.ink }}
      aria-current={current ? 'date' : undefined}
      aria-label={`${dateWords(date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}${label ? `, ${label}` : ''}`}
      onClick={() => onDay(date)}
    >
      <small>{dateWords(date, locale, { weekday: 'short' })}</small>
      <b>{Number(date.slice(8))}</b>
      {label && <span>{label}</span>}
    </button>
  );
}

function Week({ day, locale, onDay }: SectionProps) {
  const t = useTranslations('paper');
  return (
    <section>
      <h2 className="pp-h2">{t('week')}</h2>
      <div className="pp-minis">
        {Array.from({ length: 7 }, (_, i) => shiftDay(day.date, i + 1)).map((d) => (
          <MiniSheet key={d} date={d} locale={locale} onDay={onDay} />
        ))}
      </div>
    </section>
  );
}

const LOUD = new Set(['ekadasi', 'pournami', 'amavasai', 'pradosham', 'krithigai', 'sashti']);

/** Looks ahead a day at a time while the page is idle, so the sheet itself never waits. */
function useComing(day: Day, wanted = 5) {
  const [found, setFound] = useState<{ from: string; days: { date: string; name: Localized }[] }>({
    from: day.date,
    days: [],
  });
  useEffect(() => {
    let stop = false;
    let ahead = 1;
    const days: { date: string; name: Localized }[] = [];
    const idle: (cb: () => void) => void =
      'requestIdleCallback' in window
        ? (cb) => window.requestIdleCallback(cb, { timeout: 900 })
        : (cb) => window.setTimeout(cb, 40);
    const step = () => {
      if (stop) return;
      const next = getDay(shiftDay(day.date, ahead), day.city.id);
      const loud =
        next.look.titles.length > 0 || next.reading.observances.some((o) => LOUD.has(o.id));
      if (loud) {
        days.push({ date: next.date, name: dayNames(next)[0]! });
        setFound({ from: day.date, days: [...days] });
      }
      if (days.length < wanted && ahead++ < 40) idle(step);
    };
    idle(step);
    return () => {
      stop = true;
    };
  }, [day.date, day.city.id, wanted]);
  return found.from === day.date ? found.days : [];
}

function Coming({ day, locale, onDay }: SectionProps) {
  const t = useTranslations('paper');
  const days = useComing(day);
  return (
    <section>
      <h2 className="pp-h2">{t('coming')}</h2>
      <div className="pp-minis pp-minis-wide" data-ready={days.length >= 3 || undefined}>
        {days.map(({ date, name }) => (
          <MiniSheet
            key={date}
            date={date}
            locale={locale}
            label={pick(name, locale)}
            onDay={onDay}
          />
        ))}
      </div>
    </section>
  );
}

function Kural({ day, locale }: SectionProps) {
  const t = useTranslations('paper');
  const { kural } = day.reading;
  return (
    <section className="pp-kural">
      <p lang="ta">
        <span>{kural.line1}</span>
        <span>{kural.line2}</span>
      </p>
      <small>
        {t('kural', { n: kural.number })} ·{' '}
        {locale === 'ta' ? pick(kural.chapter, locale) : kural.meaningEn}
      </small>
    </section>
  );
}

/** Add a section here and it appears on every sheet. Days can reorder or hide them by id. */
const SECTIONS: readonly { id: string; Section: (props: SectionProps) => ReactNode }[] = [
  { id: 'times', Section: Times },
  { id: 'limbs', Section: Limbs },
  { id: 'travel', Section: Travel },
  { id: 'coming', Section: Coming },
  { id: 'week', Section: Week },
  { id: 'kural', Section: Kural },
];

export function Details(props: SectionProps & { children?: ReactNode }) {
  const t = useTranslations('paper');
  const { day, live, locale, children } = props;
  const sections = useMemo(() => {
    const { first, hide } = day.look.sections;
    const rank = (id: string) => (first.includes(id) ? first.indexOf(id) : first.length);
    return SECTIONS.filter((s) => !hide.includes(s.id)).sort((a, b) => rank(a.id) - rank(b.id));
  }, [day]);
  return (
    <div className="pp-details" id="details">
      <h2 className="sr-only">{live ? t('more') : t('moreOther')}</h2>
      {day.look.notes.length > 0 && (
        <section className="pp-notes">
          {day.look.greeting && <p className="pp-greeting">{pick(day.look.greeting, locale)}</p>}
          {day.look.notes.map((n) => (
            <p key={n.en}>{pick(n, locale)}</p>
          ))}
        </section>
      )}
      <DayPictures day={day} locale={locale} />
      {sections.map(({ id, Section }) => (
        <Section key={id} {...props} />
      ))}
      {children}
      <nav className="pp-links" aria-label={t('full')}>
        <Link href={{ pathname: '/today', query: { city: day.city.id, date: day.date } }}>
          {t('full')}
        </Link>
        <Link
          href={{ pathname: '/today', query: { city: day.city.id, date: day.date, view: 'week' } }}
        >
          {t('weekLink')}
        </Link>
        <Link href={{ pathname: '/kolam', query: { date: day.date } }}>
          {t('verandah.todaysKolam')}
        </Link>
        <Link href="/dasa">{t('leafLinks.dasa')}</Link>
        <Link href="/sky">{t('journey')}</Link>
      </nav>
    </div>
  );
}
