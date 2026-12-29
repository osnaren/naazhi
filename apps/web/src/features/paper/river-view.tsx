'use client';

import { dayMoment } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Flame, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import type { Day } from './day';
import type { RiverState } from './use-river';
import { clockOf, durationWords, minutesIn, partOfDay } from './words';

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
    <div className="pp-river" role="dialog" aria-modal="true" aria-label={t('wallView.window')}>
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

      <div className="pp-river-top" data-tone={moment.tone}>
        <p className="pp-river-time">
          <small>{partOfDay(minutes, locale)}</small>
          <b>{clockOf(minutes)}</b>
        </p>
        <p className="pp-river-state">
          {moment.current
            ? `${name(moment.current.id)} · ${t('left', { time: durationWords(moment.remaining!, locale) })}`
            : moment.next && moment.remaining
              ? t('startsIn', {
                  name: name(moment.next.id),
                  time: durationWords(moment.remaining, locale),
                })
              : pick(day.reading.thithi.name, locale)}
        </p>
      </div>
      <button
        type="button"
        className="pp-river-close"
        onClick={onClose}
        aria-label={t('closeRiver')}
      >
        <X className="size-6" />
      </button>

      <div className="pp-river-foot">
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
          <i
            aria-hidden
            className="pp-river-day"
            style={{
              left: `${((+sunrise - first) / (last - first)) * 100}%`,
              width: `${((+sunset - +sunrise) / (last - first)) * 100}%`,
            }}
          />
          {day.windows.map((w, i) => (
            <i
              key={i}
              aria-hidden
              data-tone={w.tone}
              style={{
                left: `${((+w.start - first) / (last - first)) * 100}%`,
                width: `${((+w.end - +w.start) / (last - first)) * 100}%`,
              }}
            />
          ))}
        </label>
        <div className="pp-river-row">
          <p className="pp-river-hint" aria-live="polite">
            {floated ? t('river.floated', { count: floated }) : t('river.drag')}
          </p>
          <div className="pp-river-acts">
            <button
              type="button"
              onClick={() => {
                stateRef.current.floated.push({
                  side: Math.random() * 2.4 - 1.2,
                  at: performance.now(),
                });
                setFloated((n) => n + 1);
                feedback.play('flameCatch');
              }}
            >
              <Flame className="size-5" aria-hidden /> {t('river.float')}
            </button>
            {moved !== null && (
              <button
                type="button"
                data-quiet
                onClick={() => {
                  cancelAnimationFrame(glide.current);
                  setMoved(null);
                  feedback.play('tap');
                }}
              >
                {t('river.now')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
