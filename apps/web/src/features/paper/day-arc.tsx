'use client';

import { dayMoment } from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Day } from './day';
import { clockOf, minutesIn, timeWords } from './words';

/**
 * Die-cut Solar Yaamam Ribbon: replaces the wireframe semicircle with a tactile paper-channel
 * daylight instrument divided into eight equal solar parts (yaamams). Good times glow through a
 * crisp dark-beveled aperture (readable even on turmeric/Pongal paper); Rahu Kalam is inlaid
 * solid hatched ink. Hovering or scrubbing previews that moment and live-scrubs the desktop river.
 */
export function DayArc({
  day,
  now,
  locale,
  children,
  onPreviewTime,
  onStretch,
}: {
  day: Day;
  /** 0 for any day but today. */
  now: number;
  locale: Locale;
  children: ReactNode;
  onPreviewTime?: (ms: number | null) => void;
  onStretch?: () => void;
}) {
  const t = useTranslations('paper');
  const track = useRef<HTMLDivElement>(null);
  const [scrubMs, setScrubMs] = useState<number | null>(null);
  const { sunrise, sunset } = day.reading.kalams;
  const zone = day.city.timeZone;
  const start = +sunrise;
  const end = +sunset;
  const length = Math.max(1, end - start);
  const pct = (at: Date | number) => Math.min(100, Math.max(0, ((+at - start) / length) * 100));

  const windows = day.windows.filter((w) => +w.start < end && +w.end > start);
  const before = now > 0 && now < start;
  const after = now > end;
  const activeMs = scrubMs ?? (now > 0 && !before && !after ? now : null);
  const scrubMoment = scrubMs !== null ? dayMoment(day.windows, scrubMs) : null;

  const updateScrub = (e: PointerEvent<HTMLDivElement>) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width <= 0) return;
    const share = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    const ms = Math.round(start + share * length);
    setScrubMs(ms);
    onPreviewTime?.(ms);
  };

  const clearScrub = () => {
    setScrubMs(null);
    onPreviewTime?.(null);
  };

  return (
    <div className="pp-ribbon">
      <div className="pp-now">
        {scrubMs !== null && scrubMoment ? (
          <p className="pp-now-lead">
            {timeWords(new Date(scrubMs), zone, locale)}
            {scrubMoment.current ? ` · ${t(`names.${scrubMoment.current.id as 'nalla'}`)}` : ''}
          </p>
        ) : (
          children
        )}
      </div>

      <div
        ref={track}
        className="pp-ribbon-track"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' || e.buttons > 0) updateScrub(e);
        }}
        onPointerDown={(e) => {
          updateScrub(e);
        }}
        onPointerLeave={clearScrub}
        onPointerUp={() => {
          if (scrubMs !== null && onStretch) clearScrub();
        }}
        aria-hidden
      >
        {/* Eight subtle solar yaamam divisions */}
        <span className="pp-ribbon-eighths">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ left: `${((i + 1) / 8) * 100}%` }} />
          ))}
        </span>

        {/* Lit apertures for auspicious windows */}
        {windows
          .filter((w) => w.tone === 'good')
          .map((w, i) => {
            const left = pct(w.start);
            const width = Math.max(2, pct(w.end) - left);
            const minor = w.id === 'gowri';
            return (
              <span
                key={`g-${i}`}
                className="pp-ribbon-slot"
                data-kind={minor ? 'gowri' : 'good'}
                style={{ left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}%` }}
              />
            );
          })}

        {/* Solid hatched-ink inlay for Rahu Kalam */}
        {day.rahu.windows.map((w, i) => {
          const left = pct(w.start);
          const width = Math.max(3, pct(w.end) - left);
          return (
            <span
              key={`r-${i}`}
              className="pp-ribbon-slot"
              data-kind="rahu"
              style={{ left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}%` }}
            />
          );
        })}

        {/* Minimal horological solar / twilight bead */}
        {activeMs !== null ? (
          <span
            className="pp-ribbon-bead"
            data-scrub={scrubMs !== null || undefined}
            style={{ left: `${pct(activeMs).toFixed(2)}%` }}
          />
        ) : now > 0 && (before || after) ? (
          <span className="pp-ribbon-moon" data-side={before ? 'start' : 'end'} />
        ) : null}
      </div>

      <div className="pp-ribbon-ends">
        <span>
          <span className="sr-only">{t('sunrise')} </span>
          {clockOf(minutesIn(sunrise, zone))}
          <small aria-hidden>{locale === 'ta' ? ' கா' : ' AM'}</small>
          <span className="sr-only">{locale === 'ta' ? ' காலை' : ' AM'}</span>
        </span>
        {onStretch && (
          <button type="button" className="pp-ribbon-stretch" onClick={onStretch}>
            {t('verandah.stretchDaylight')}
          </button>
        )}
        <span>
          <span className="sr-only">{t('sunset')} </span>
          {clockOf(minutesIn(sunset, zone))}
          <small aria-hidden>{locale === 'ta' ? ' மா' : ' PM'}</small>
          <span className="sr-only">{locale === 'ta' ? ' மாலை' : ' PM'}</span>
        </span>
      </div>
    </div>
  );
}
