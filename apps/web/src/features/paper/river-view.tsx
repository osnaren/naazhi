'use client';

import { dayMoment } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Flame, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import type { Day } from './day';
import type { RiverState } from './use-river';
import { clockOf, durationWords, minutesIn, partOfDay, timeWords } from './words';

/** Minutes the river moves for one pixel of drag. Slow enough to land on a chosen ten minutes. */
const PACE = 0.55;
const MINUTE = 60_000;
/** Mohanam, five notes, so any run of taps sounds well together. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

/** The river to itself: drag through the day, touch the water, float a lamp. */
export function RiverView({
  day,
  now,
  locale,
  stateRef,
  onClose,
  still,
}: {
  day: Day;
  now: number;
  locale: Locale;
  stateRef: RefObject<RiverState>;
  onClose: () => void;
  still: boolean;
}) {
  const t = useTranslations('paper');
  const feedback = useFeedback();
  const dialog = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState<number | null>(null);
  const [floated, setFloated] = useState(0);
  const drag = useRef<{ x: number; y: number; at: number; time: number; v: number; far: boolean }>(
    null,
  );
  const glide = useRef(0);
  const tone = useRef<string>('');
  const time = moved ?? now;
  const { sunrise, sunset } = day.reading.kalams;
  const first = +sunrise - 100 * MINUTE;
  const last = +sunrise + 23.9 * 60 * MINUTE;

  const moment = dayMoment(day.windows, time);
  const zone = day.city.timeZone;
  const minutes = minutesIn(new Date(time), zone);
  const name = (id: string) => t(`names.${id as 'nalla'}`);

  useEffect(() => {
    stateRef.current.time = time;
  }, [stateRef, time]);

  // Crossing into a window is something you feel, not only see.
  useEffect(() => {
    const key = moment.current ? moment.current.id + +moment.current.start : '';
    if (tone.current !== key && moved !== null && key)
      feedback.play(moment.tone === 'quiet' ? 'hush' : 'flameCatch');
    tone.current = key;
  }, [moment, moved, feedback]);

  useEffect(() => () => cancelAnimationFrame(glide.current), []);

  // The river covers everything, so the keyboard stays in it until it is closed.
  useEffect(() => {
    const box = dialog.current!;
    box.focus({ preventScroll: true });
    const keep = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const stops = [...box.querySelectorAll<HTMLElement>('button, input')];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const goal = e.shiftKey ? (at <= 0 ? stops.at(-1) : null) : at === stops.length - 1 || at < 0;
      if (!goal) return;
      e.preventDefault();
      (goal === true ? stops[0] : goal)?.focus();
    };
    document.addEventListener('keydown', keep);
    return () => document.removeEventListener('keydown', keep);
  }, []);

  // The scene keeps everyone's feet, and the lamps before them, above the controls.
  const foot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = stateRef.current;
    s.floated = [];
    const box = foot.current!;
    const fit = () => {
      const spans = box.offsetWidth > window.innerWidth * 0.7;
      s.below = spans ? Math.min(box.offsetHeight - 22, window.innerHeight * 0.4) : 0;
      s.aside = spans ? 0 : box.offsetLeft + box.offsetWidth;
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    window.addEventListener('resize', fit);
    return () => {
      watch.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [stateRef]);

  const share = (at: number) => `${(((at - first) / (last - first)) * 100).toFixed(3)}%`;
  const part = (from: number, to: number) => ({
    left: share(from),
    width: `calc(${share(to)} - ${share(from)})`,
  });
  // A stroke for every hour of the clock, a longer one at noon and at midnight.
  const strokes = useMemo(() => {
    const start = Math.ceil(minutesIn(new Date(first), zone) / 60);
    const lead = (start * 60 - minutesIn(new Date(first), zone)) * MINUTE;
    const count = Math.floor((last - first - lead) / (60 * MINUTE)) + 1;
    return Array.from({ length: count }, (_, i) => ({
      at: first + lead + i * 60 * MINUTE,
      long: (start + i) % 12 === 0,
    }));
  }, [first, last, zone]);
  const daylight = time >= +sunrise && time <= +sunset;

  const moveTo = (next: number) => {
    const clamped = Math.min(last, Math.max(first, next));
    setMoved((before) => {
      const from = before ?? now;
      if (
        Math.floor((clamped - first) / (24 * MINUTE)) !== Math.floor((from - first) / (24 * MINUTE))
      )
        feedback.play('tick');
      return clamped;
    });
  };

  const release = (v: number) => {
    let speed = v;
    let at = stateRef.current.time;
    let before = performance.now();
    const slide = (t: number) => {
      const dt = Math.min(40, t - before);
      before = t;
      speed *= Math.pow(0.994, dt);
      at -= speed * dt * PACE * MINUTE;
      moveTo(at);
      if (Math.abs(speed) > 0.02) glide.current = requestAnimationFrame(slide);
    };
    if (Math.abs(v) > 0.08 && !still) glide.current = requestAnimationFrame(slide);
  };

  return (
    <div
      ref={dialog}
      className="pp-river"
      role="dialog"
      aria-modal="true"
      aria-label={t('wallView.window')}
      tabIndex={-1}
    >
      <div
        className="pp-river-water"
        onPointerDown={(e) => {
          cancelAnimationFrame(glide.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            at: performance.now(),
            time,
            v: 0,
            far: false,
          };
        }}
        onPointerMove={(e) => {
          stateRef.current.tilt = [
            (e.clientX / window.innerWidth - 0.5) * 2,
            (e.clientY / window.innerHeight - 0.5) * 2,
          ];
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.far && Math.hypot(dx, e.clientY - d.y) < 7) return;
          d.far = true;
          const t = performance.now();
          d.v = d.v * 0.6 + ((e.movementX || 0) / Math.max(4, t - d.at)) * 0.4;
          d.at = t;
          moveTo(d.time - dx * PACE * MINUTE);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          if (d.far) return release(d.v);
          stateRef.current.ripples.push({ x: e.clientX, y: e.clientY, at: performance.now() });
          feedback.play('waterDrop', {
            pitch: SCALE[Math.floor((e.clientX / window.innerWidth) * SCALE.length)] ?? 0,
          });
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      />

      <button
        type="button"
        className="pp-river-close"
        onClick={onClose}
        aria-label={t('closeRiver')}
      >
        <X className="size-6" />
      </button>

      <div ref={foot} className="pp-river-foot">
        <div className="pp-river-row">
          <p className="pp-river-time">
            <small>{partOfDay(minutes, locale)}</small>
            <b>{clockOf(minutes)}</b>
          </p>
          <div className="pp-river-acts">
            <button
              type="button"
              onClick={() => {
                stateRef.current.floated.push({
                  side: Math.random() * 2.4 - 1.2,
                  at: performance.now(),
                  n: floated,
                });
                setFloated((n) => n + 1);
                feedback.play('flameCatch');
              }}
            >
              <Flame className="size-5" aria-hidden /> {t('river.float')}
            </button>
          </div>
        </div>
        <label className="pp-river-range">
          <span className="sr-only">{t('river.drag')}</span>
          <input
            type="range"
            min={0}
            max={Math.round((last - first) / MINUTE)}
            value={Math.round((time - first) / MINUTE)}
            aria-valuetext={`${partOfDay(minutes, locale)} ${clockOf(minutes)}`}
            onChange={(e) => moveTo(first + Number(e.target.value) * MINUTE)}
          />
          <span className="pp-river-line" aria-hidden>
            <i className="pp-river-day" style={part(+sunrise, +sunset)} />
            {strokes.map((h) => (
              <i
                key={h.at}
                className="pp-river-hour"
                data-long={h.long || undefined}
                style={{ left: share(h.at) }}
              />
            ))}
            {day.windows.map((w, i) => (
              <i key={i} data-tone={w.tone} style={part(+w.start, +w.end)} />
            ))}
            <svg
              className="pp-river-now"
              viewBox="-17 -17 34 34"
              style={{ left: share(time) }}
              data-tone={moment.tone}
            >
              <circle r="15.5" className="pp-river-now-clear" />
              {daylight ? (
                <>
                  <path
                    d={Array.from({ length: 12 }, (_, i) => {
                      const a = (i * Math.PI) / 6;
                      return `M${(Math.cos(a) * 9.4).toFixed(1)} ${(Math.sin(a) * 9.4).toFixed(1)}L${(Math.cos(a) * 13).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)}`;
                    }).join('')}
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle r="6.6" fill="#ffc452" stroke="currentColor" strokeWidth="2" />
                </>
              ) : (
                <>
                  <path d="M-10 3h20q-2.2 7.4-10 7.4T-10 3z" fill="currentColor" />
                  <path d="M0 2q-5.6-5.2 0-14 5.6 8.8 0 14z" fill="#ffc452" />
                </>
              )}
            </svg>
          </span>
        </label>
        <div className="pp-river-row">
          <p className="pp-river-state" data-tone={moment.tone}>
            {moment.current
              ? `${name(moment.current.id)}, ${t('left', { time: durationWords(moment.remaining!, locale) })}`
              : moment.next && moment.remaining
                ? t('river.at', {
                    name: name(moment.next.id),
                    time: timeWords(new Date(time + moment.remaining), day.city.timeZone, locale),
                  })
                : pick(day.reading.thithi.name, locale)}
          </p>
          <p className="pp-river-floated" aria-live="polite">
            {floated ? t('river.floated', { count: floated }) : null}
          </p>
          {moved !== null && (
            <button
              type="button"
              className="pp-river-back"
              onClick={() => {
                cancelAnimationFrame(glide.current);
                setMoved(null);
                // This button goes away, so the keyboard returns to the slider.
                dialog.current?.querySelector('input')?.focus({ preventScroll: true });
                feedback.play('tap');
              }}
            >
              {t('river.now')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
