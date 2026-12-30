'use client';

import {
  DAYLIGHT_RULE,
  daylightKalams,
  VAARAM_INFO,
  WEEKDAY_SOOLAM,
  type GrahaId,
  type RasiId,
} from '@naazhi/core';
import { pick, type Locale, type Localized } from '@naazhi/i18n';
import { SouthIndianChart, type ChartHouseData, type SouthIndianRasiId } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { Day } from '@/features/paper/day';
import { clockOf, dateWords, minutesIn, spanWords, timeWords } from '@/features/paper/words';
import { Link } from '@/i18n/navigation';
import './almanac.css';

/** Rahu Kalam and its two neighbours on a plain day of six to six, for the table everyone knows. */
const PLAIN_WEEK = [0, 1, 2, 3, 4, 5, 6].map((weekday) => {
  const k = daylightKalams(new Date('2000-01-01T06:00Z'), new Date('2000-01-01T18:00Z'), weekday);
  const span = (w: { start: Date; end: Date }) =>
    `${clockOf(minutesIn(w.start, 'UTC'))} – ${clockOf(minutesIn(w.end, 'UTC'))}`;
  return { weekday, times: [span(k.rahuKalam), span(k.yamagandam), span(k.gulikai)] };
});

const WEEK_COLUMNS = ['rahuKalam', 'yamagandam', 'gulikai'] as const;

function Part({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="alm-part">
      <h2>{title}</h2>
      {note && <p className="alm-note">{note}</p>}
      {children}
    </section>
  );
}

/** Everything the panchangam holds for one day, set like the pages of an almanac. */
export function Almanac({
  day,
  now,
  locale,
  rasiNames,
  grahaNames,
}: {
  day: Day;
  /** 0 on any day but today. */
  now: number;
  locale: Locale;
  rasiNames: Readonly<Record<string, string>>;
  grahaNames: Readonly<Record<string, string>>;
}) {
  const t = useTranslations('todayPage');
  const p = useTranslations('paper');
  const { reading } = day;
  const zone = day.city.timeZone;
  const nextDay = (at: Date) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(at) !== day.date;
  /** Names the weekday when a time falls after midnight, so 2:10 is never read as this morning. */
  const at = (time: Date) => {
    const clock = timeWords(time, zone, locale);
    if (!nextDay(time)) return clock;
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(time);
    return `${dateWords(date, locale, { weekday: 'long' })} ${clock}`;
  };
  const isOpen = (w: { start: Date; end: Date }) => now >= +w.start && now < +w.end;

  const limbs: [string, Localized, Date | null | undefined, Localized | null | undefined][] = [
    [p('names.thithi'), reading.thithi.name, reading.thithi.endsAt, reading.thithi.nextName],
    [p('names.star'), day.star, reading.nakshatram.endsAt, day.nextStar],
    [p('names.yogam'), reading.yogam.name, reading.yogam.endsAt, reading.yogam.nextName],
    [p('names.karanam'), reading.karanam.name, reading.karanam.endsAt, reading.karanam.nextName],
  ];

  const inRasi = new Map<RasiId, GrahaId[]>();
  for (const g of reading.grahaTransits)
    inRasi.set(g.rasi, [...(inRasi.get(g.rasi) ?? []), g.graha]);
  const houses = Object.fromEntries(
    reading.chandraBala.map(({ rasi }) => [
      rasi,
      {
        id: rasi as SouthIndianRasiId,
        name: rasiNames[rasi] ?? rasi,
        isLagnam: rasi === reading.sunriseLagnam,
        occupants: (inRasi.get(rasi) ?? []).map((g) => ({ id: g, label: grahaNames[g] ?? g })),
      } satisfies ChartHouseData,
    ]),
  );

  const facts: [string, ReactNode][] = [
    [t('sunrise'), timeWords(reading.kalams.sunrise, zone, locale)],
    [t('sunset'), timeWords(reading.kalams.sunset, zone, locale)],
    [
      t('soolam'),
      `${pick(reading.soolam.direction, locale)}, ${pick(reading.soolam.parigaram, locale)}`,
    ],
    [
      t('chandrashtamam'),
      <Link key="r" href={`/rasis/${reading.chandrashtamaRasi}`}>
        {pick(day.chandrashtamam, locale)}
      </Link>,
    ],
    [t('liveLagnam'), rasiNames[reading.sunriseLagnam]],
    [t('nokkuNaal'), pick(reading.nokkuNaal, locale)],
    [t('season'), pick(reading.tamilMonth.season, locale)],
    [t('ayanam'), pick(reading.ayanam, locale)],
    [t('saka'), `${pick(reading.saka.month, locale)} ${reading.saka.day}, ${reading.saka.year}`],
    [
      t('hijri'),
      `${pick(reading.hijri.month, locale)} ${reading.hijri.day}, ${reading.hijri.year}`,
    ],
  ];

  return (
    <div className="alm">
      <Part title={t('times')}>
        <dl className="alm-rows">
          {day.timings.map((x) => (
            <div key={x.id} data-open={x.windows.some(isOpen) || undefined} data-good={x.good}>
              <dt>{p(`names.${x.id}`)}</dt>
              <dd>
                {x.windows.map((w) => (
                  <span key={+w.start}>{spanWords(w.start, w.end, zone, locale).text}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <p className="alm-note">{reading.household ? t('householdNote') : t('pending')}</p>
      </Part>

      <Part title={p('limbs')}>
        <dl className="alm-rows">
          {limbs.map(([name, value, ends, next]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <span>{pick(value, locale)}</span>
                <small>
                  {ends
                    ? `${p('until', { time: at(ends) })}${next ? `, ${p('then', { name: pick(next, locale) })}` : ''}`
                    : p('allDay')}
                </small>
              </dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part title={t('dayFacts')}>
        <dl className="alm-rows">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <span>{value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part title={t('planets')} note={t('planetsNote')}>
        <SouthIndianChart
          houses={houses}
          ariaLabel={t('planets')}
          className="alm-chart"
          center={<b className="alm-chart-day">{day.number}</b>}
        />
      </Part>

      <Part title={t('gowriTitle')} note={t('gowriMethod')}>
        <div className="alm-gowri">
          {[
            { name: t('gowriDay'), slots: reading.gowri.day },
            { name: t('gowriNight'), slots: reading.gowri.night },
          ].map((half) => (
            <div key={half.name}>
              <h3>{half.name}</h3>
              <ol>
                {half.slots.map((slot) => (
                  <li
                    key={slot.index}
                    data-good={slot.auspicious || undefined}
                    data-open={isOpen(slot) || undefined}
                  >
                    <b>{pick(slot.name, locale)}</b>
                    <span>{spanWords(slot.start, slot.end, zone, locale).text}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Part>

      <Part title={t('chandraBalaTitle')}>
        <ul className="alm-rasis">
          {reading.chandraBala.map((r) => (
            <li key={r.rasi} data-quiet={r.isChandrashtamam || undefined}>
              <Link href={`/rasis/${r.rasi}`}>{rasiNames[r.rasi]}</Link>
              <span>{pick(r.theme, locale)}</span>
            </li>
          ))}
        </ul>
      </Part>

      <Part title={t('weekdayTableTitle')} note={t('weekdayNote')}>
        <table className="alm-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t('vaaram')}</span>
              </th>
              {WEEK_COLUMNS.map((name) => (
                <th key={name} scope="col">
                  {t(name)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLAIN_WEEK.map((row) => (
              <tr key={row.weekday} data-today={row.weekday === day.weekday || undefined}>
                <th scope="row">
                  {pick(VAARAM_INFO[row.weekday]!.name, locale)}
                  <small>{pick(WEEKDAY_SOOLAM[row.weekday]!.direction, locale)}</small>
                </th>
                {row.times.map((time, i) => (
                  <td key={time}>
                    <span className="alm-table-name">{t(WEEK_COLUMNS[i]!)}</span>
                    {time}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Part>

      <Part title={t('howComputed')}>
        <p className="alm-text">{t('howComputedBody')}</p>
        <p className="alm-text">{t('sourceNote')}</p>
        <p className="alm-note">
          {t('basis', { n: reading.kalams.rahuKalam.segment })}.{' '}
          <a href={DAYLIGHT_RULE.source}>Drik Panchang</a>, {DAYLIGHT_RULE.reviewed}
        </p>
      </Part>
    </div>
  );
}
