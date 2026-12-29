'use client';

import type { Day } from './day';
import { dayGradient } from '@naazhi/design';

const DAYLIGHT = dayGradient();

/** Sunrise to sunset as one slot in the paper. Good times glow, Rahu Kalam is solid ink. */
export function DayStrip({ day, now }: { day: Day; now: number }) {
  const { sunrise, sunset } = day.reading.kalams;
  const length = +sunset - +sunrise;
  const at = (t: number) => Math.min(100, Math.max(0, ((t - +sunrise) / length) * 100));
  const block = (start: Date, end: Date) => ({
    left: `${at(+start)}%`,
    width: `${Math.max(0, at(+end) - at(+start))}%`,
  });
  const inDay = now >= +sunrise && now <= +sunset;
  return (
    <div className="pp-strip" aria-hidden>
      <div className="pp-strip-slot" style={{ backgroundImage: DAYLIGHT }}>
        {day.windows
          .filter((w) => w.tone === 'good' && +w.start < +sunset)
          .map((w, i) => (
            <span
              key={i}
              className="pp-strip-good"
              data-minor={w.id === 'gowri' || undefined}
              style={block(w.start, w.end)}
            />
          ))}
        {day.rahu.windows.map((w, i) => (
          <span key={i} className="pp-strip-rahu" style={block(w.start, w.end)} />
        ))}
      </div>
      {inDay && <span className="pp-needle" style={{ left: `${at(now)}%` }} />}
    </div>
  );
}
