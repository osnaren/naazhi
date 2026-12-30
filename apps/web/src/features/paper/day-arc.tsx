'use client';

import type { Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useId, type ReactNode } from 'react';
import type { Day } from './day';
import { clockOf, minutesIn } from './words';

/** The drawing's own measure: the sun walks half an ellipse from the left foot to the right. */
const W = 320;
const LAND = 100;
const PATH = { x: W / 2, y: LAND, rx: 137, ry: 87 } as const;

const spot = (share: number, away = 0) => {
  const a = Math.PI * (1 - share);
  return {
    x: PATH.x + (PATH.rx + away) * Math.cos(a),
    y: PATH.y - (PATH.ry + away) * Math.sin(a),
  };
};
const n = (v: number) => v.toFixed(1);

/** Part of the path as a closed band, square at both ends. */
function band(from: number, to: number, half: number): string {
  const steps = Math.max(2, Math.ceil((to - from) * 40));
  const edge = (away: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const p = spot(from + ((to - from) * i) / steps, away);
      return `${n(p.x)} ${n(p.y)}`;
    });
  return `M${edge(half).join('L')}L${edge(-half).reverse().join('L')}Z`;
}

/**
 * The day as the sun walks it, printed like an almanac drawing: a mark for every hour, gold cut
 * through where the time is good, and hatched ink for Rahu Kalam. It is a picture, not a control;
 * the exact times are always written beside it.
 */
export function DayArc({
  day,
  now,
  locale,
  children,
}: {
  day: Day;
  /** 0 for any day but today. */
  now: number;
  locale: Locale;
  children: ReactNode;
}) {
  const t = useTranslations('paper');
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { sunrise, sunset } = day.reading.kalams;
  const zone = day.city.timeZone;
  const start = +sunrise;
  const length = +sunset - start;
  const share = (at: Date | number) => Math.min(1, Math.max(0, (+at - start) / length));

  const firstHour = Math.ceil(minutesIn(sunrise, zone) / 60);
  const lead = (firstHour * 60 - minutesIn(sunrise, zone)) * 60_000;
  const hours = Array.from({ length: Math.ceil((length - lead) / 3_600_000) }, (_, i) => ({
    at: (lead + i * 3_600_000) / length,
    noon: firstHour + i === 12,
  }));

  const windows = day.windows.filter((w) => +w.start < +sunset && +w.end > start);
  const before = now > 0 && now < start;
  const after = now > +sunset;
  const sun = spot(share(now));

  return (
    <div className="pp-arc">
      <svg viewBox={`0 0 ${W} 120`} aria-hidden focusable="false">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb63d" />
            <stop offset="1" stopColor="#fff0bd" />
          </linearGradient>
          <pattern
            id={`${id}h`}
            width="4.4"
            height="4.4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <path d="M0 1.5h4.4" stroke="currentColor" strokeWidth="2.7" />
          </pattern>
          <clipPath id={`${id}s`}>
            <path d={`M-20-20H${W + 20}V${LAND + 0.6}H-20z`} />
          </clipPath>
          <filter id={`${id}c`} x="-20%" y="-20%" width="140%" height="140%">
            <feOffset dx=".8" dy="1.8" />
            <feGaussianBlur stdDeviation="1.1" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="out" result="s" />
            <feFlood floodColor="#3d1500" floodOpacity=".72" />
            <feComposite in2="s" operator="in" result="d" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="d" />
            </feMerge>
          </filter>
        </defs>

        <g stroke="currentColor" fill="none">
          <path d={`M4 ${LAND}H${W - 4}`} strokeWidth="1.3" />
          <path
            d={`M${PATH.x - PATH.rx} ${LAND}A${PATH.rx} ${PATH.ry} 0 0 1 ${PATH.x + PATH.rx} ${LAND}`}
            strokeWidth="1.3"
          />
          {hours.map((h) => {
            const a = spot(h.at, h.noon ? -4 : 0);
            const b = spot(h.at, h.noon ? 7.5 : 4.5);
            return (
              <path
                key={h.at}
                d={`M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`}
                strokeWidth={h.noon ? 2.2 : 1.2}
              />
            );
          })}
        </g>
        {windows
          .filter((w) => w.tone === 'good')
          .map((w, i) => {
            const minor = w.id === 'gowri';
            const d = band(share(w.start), share(w.end), minor ? 2.6 : 5);
            return (
              <path
                key={i}
                d={d}
                fill={`url(#${id}g)`}
                filter={minor ? undefined : `url(#${id}c)`}
                stroke={minor ? 'currentColor' : 'none'}
                strokeWidth=".9"
              />
            );
          })}
        {day.rahu.windows.map((w, i) => {
          const d = band(share(w.start), share(w.end), 6);
          return (
            <g key={i}>
              <path d={d} className="pp-arc-clear" />
              <path d={d} fill={`url(#${id}h)`} stroke="currentColor" strokeWidth="1.6" />
            </g>
          );
        })}

        {now > 0 &&
          (before || after ? (
            // The sun is down. A lamp waits at the edge it left by, or will come up from.
            <g transform={`translate(${before ? 11 : W - 11} ${LAND})`}>
              <path d="M-7.5 -5.6h15q-1.6 5.6-7.5 5.6t-7.5-5.6z" fill="currentColor" />
              <path d="M0 -7q-4.6-4.4 0-12 4.6 7.6 0 12z" fill="#ffc452" stroke="currentColor" />
            </g>
          ) : (
            // It rises out of the ground and sets into it, and never covers the time written below.
            <g clipPath={`url(#${id}s)`}>
              <g className="pp-arc-sun" transform={`translate(${n(sun.x)} ${n(sun.y)})`}>
                <circle r="11.4" className="pp-arc-clear" />
                <path
                  d={Array.from({ length: 12 }, (_, i) => {
                    const a = (i * Math.PI) / 6;
                    return `M${n(Math.cos(a) * 7.6)} ${n(Math.sin(a) * 7.6)}L${n(Math.cos(a) * 10.6)} ${n(Math.sin(a) * 10.6)}`;
                  }).join('')}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle r="5.6" fill="#ffc452" stroke="currentColor" strokeWidth="1.8" />
              </g>
            </g>
          ))}
      </svg>
      <div className="pp-now">{children}</div>
      <p className="pp-arc-ends">
        <span>
          <span className="sr-only">{t('sunrise')} </span>
          {clockOf(minutesIn(sunrise, zone))}
          <span className="sr-only">{locale === 'ta' ? ' காலை' : ' AM'}</span>
        </span>
        <span>
          <span className="sr-only">{t('sunset')} </span>
          {clockOf(minutesIn(sunset, zone))}
          <span className="sr-only">{locale === 'ta' ? ' மாலை' : ' PM'}</span>
        </span>
      </p>
    </div>
  );
}
