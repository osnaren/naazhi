'use client';

import { dayMoment } from '@naazhi/core';
import { solarHour } from '@naazhi/design';
import { kolamForContext, type Kolam } from '@naazhi/kolam';
import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Day } from './day';
import { River } from './river/river';
import { peopleOn, PLACES, type Box, type RiverLamp } from './river/scene';
import { StillRiver } from './river/still';

/** What the drawing loop reads. Plain refs, so moving the river never renders React. */
export interface RiverState {
  day: Day | null;
  /** The minute the river shows; the real one unless someone drags it. */
  time: number;
  /** Where the number is cut, in page pixels. */
  hole: Box;
  /** The window on the wall, in screen pixels. */
  pane: Box | null;
  /** The framed Kaveri verandah window on desktop, in screen pixels. */
  verandah: Box | null;
  /** 0 the sheet, 1 the full river. */
  open: number;
  /** 0 the sheet, 1 the wall. */
  wall: number;
  tilt: [number, number];
  /** When the kolam on the landing was begun, or 0 for a finished one. */
  kolamAt: number;
  /** On a wide screen the number stays in place while the page scrolls. */
  beside: boolean;
  /** How far the sheet reaches from the left then, in pixels. */
  covered: number;
  /** Width the controls take at the left of the open river, where they do not span it. */
  aside: number;
  /** Height the controls take at the bottom of the open river, where they span it. */
  below: number;
  ripples: { x: number; y: number; at: number }[];
  /** `n` counts them, so each keeps its own place on a still picture. */
  floated: { side: number; at: number; n: number }[];
}

/** Long enough to watch the hand, short enough to see it finish. */
const KOLAM_MS = 16_000;
const NAAZHIGAI = 24 * 60_000;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixBox = (a: Box, b: Box, t: number): Box => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  w: mix(a.w, b.w, t),
  h: mix(a.h, b.h, t),
});

function lampsFor(day: Day, time: number): RiverLamp[] {
  const step = (NAAZHIGAI * 60) / Math.max(1, day.look.river.lamps);
  const sunrise = +day.reading.kalams.sunrise;
  const first = Math.ceil((time - NAAZHIGAI * 1.4 - sunrise) / step);
  const lamps: RiverLamp[] = [];
  for (let k = first; ; k++) {
    const at = sunrise + k * step;
    const ahead = (at - time) / NAAZHIGAI;
    if (ahead > 21 || lamps.length > 80) break;
    lamps.push({
      ahead,
      seed: ((k % 1000) + 1000) % 1000,
      tone: dayMoment(day.windows, at).tone,
    });
  }
  return lamps;
}

/**
 * Runs the river behind the paper. Where WebGL2 is missing, or is taken away while it runs, `flat`
 * is true and the paintings stand still instead. The canvas must then be a new one: `key={flat}`.
 */
export function useRiver(
  canvas: RefObject<HTMLCanvasElement | null>,
  state: RefObject<RiverState>,
  still: boolean,
  active = true,
) {
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);

  useEffect(() => {
    if (!active) return;
    const el = canvas.current;
    if (!el) return;
    let last = 0;
    let dirty = true;
    /** What a still river last showed. It is painted again only when that changes. */
    let shown = '';
    /**
     * Share of full sharpness while something moves. Falls on a phone that cannot keep up, and
     * stays down. At rest the river is always sharp: it slows down instead, or holds quite still.
     */
    let sharpness = 1;
    let slow = 0;
    /** Frames to leave out of the measuring: shaders and paintings are slow once, not always. */
    let settling = 4;
    /** When something last moved by hand, and how long a sharp frame takes. */
    let busy = -Infinity;
    let sharpFrame = 0;
    let calm = false;
    let river: River | StillRiver;
    const arrived = () => {
      dirty = true;
      painted = false;
      settling = 3;
    };
    try {
      river = flat ? new StillRiver(el, arrived) : new River(el, arrived);
    } catch {
      // A canvas that was once asked for WebGL cannot draw anything else, so ask for a new one.
      if (!flat) queueMicrotask(() => setFlat(true));
      return;
    }
    const isStill = () => flat || stillRef.current;
    let frame = 0;
    let kolam: { date: string; of: Kolam } | null = null;
    let quiet: number | null = null;
    const started = performance.now();
    const size = () => {
      const screen = window.devicePixelRatio || 1;
      const full = Math.min(screen, window.innerWidth < 700 ? 2 : 1.5);
      const moving = flat ? full : Math.max(Math.min(full, 1.1), full * sharpness);
      river.resize(window.innerWidth, window.innerHeight, calm ? full : moving);
      dirty = true;
    };
    /** Water that moves smoothly matters more than water that is sharp. */
    const ease = (spent: number) => {
      if (settling > 0) return void settling--;
      if (calm) {
        sharpFrame = Math.max(spent, sharpFrame * 0.8);
        return;
      }
      // A very late frame counts for more, or the slowest phones would wait the longest.
      slow = spent > 50 ? slow + Math.min(4, spent / 50) : Math.max(0, slow - 0.25);
      if (slow < 8 || sharpness < 0.6) return;
      slow = 0;
      sharpness *= 0.8;
      size();
    };
    /** Whether anything is being moved, by a hand or by the page. */
    let seen = { time: 0, at: 0, open: -1, wall: -1, floated: 0 };
    const moves = (s: RiverState, t: number) => {
      const slides = s.time !== seen.time && t - seen.at < 500;
      const did =
        slides ||
        s.open !== seen.open ||
        s.wall !== seen.wall ||
        s.floated.length > seen.floated ||
        s.ripples.length > 0 ||
        (s.kolamAt > 0 && t - s.kolamAt < KOLAM_MS);
      seen = {
        time: s.time,
        at: s.time === seen.time ? seen.at : t,
        open: s.open,
        wall: s.wall,
        floated: s.floated.length,
      };
      return did;
    };
    let drawn = false;
    let painted = false;
    let before = 0;

    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      const s = state.current;
      if (drawn && !flat) ease(t - before);
      drawn = false;
      before = t;
      if (!s.day || (document.hidden && painted)) return;
      if (moves(s, t)) busy = t;
      const resting = !flat && (stillRef.current || (t - busy > 700 && sharpness < 1));
      if (resting !== calm) {
        calm = resting;
        settling = Math.max(settling, 1);
        size();
      }
      // Full speed only while the river fills the screen; a slow drift is enough in the cut-out.
      // Painting a still takes the browser long, so it follows a moving sheet only now and then.
      const usual = flat ? 160 : s.open > 0 || s.wall > 0 ? 15 : 40;
      // Never more than half the phone's time for a river nobody is touching.
      // Where a sharp frame takes very long, it holds still until something changes.
      const held = isStill() || (calm && sharpFrame > 140);
      const gap = calm && !held ? Math.max(usual, sharpFrame * 2) : usual;
      if ((flat || !dirty) && t - last < gap) return;
      last = t;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const scroll = window.scrollY;
      const hole: Box = { ...s.hole, y: s.hole.y - scroll };
      const full: Box = { x: 0, y: 0, w: W, h: H };
      const holeView: Box = {
        x: hole.x - hole.w * 0.05,
        y: hole.y - hole.h * 0.04 + scroll * 0.12,
        w: hole.w * 1.1,
        h: hole.h * 1.08,
      };
      const holeClip: Box = { x: hole.x - 14, y: hole.y - 40, w: hole.w + 28, h: hole.h + 80 };
      const desktopSpread = s.beside && s.verandah !== null && s.open === 0 && s.wall === 0;
      let view: Box = holeView;
      let clip: Box = holeClip;
      if (s.beside && !s.verandah) view = clip = full;
      if (s.wall > 0 && s.pane) {
        view = mixBox(s.verandah ?? view, s.pane, s.wall);
        clip = s.wall > 0.02 ? (s.wall > 0.98 ? s.pane : full) : clip;
      }
      if (s.open > 0) {
        view = mixBox(s.verandah ?? view, full, s.open);
        clip = full;
      }
      const verandahVisible =
        desktopSpread &&
        s.verandah !== null &&
        s.verandah.w > 0 &&
        s.verandah.h > 0 &&
        s.verandah.y + s.verandah.h > 0 &&
        s.verandah.y < H;
      const primaryVisible = clip.y + clip.h >= 0 && clip.y <= H;
      if (!primaryVisible && !verandahVisible) return;
      if (held) {
        const now = JSON.stringify([
          ...[view, clip, s.verandah, s.day.date, s.day.city.id, (s.time / 60_000) | 0],
          s.floated.length,
          Math.round(s.below),
          s.aside | 0,
        ]);
        if (!dirty && now === shown) return;
        shown = now;
      }
      dirty = false;
      drawn = true;
      painted = true;
      const target = dayMoment(s.day.windows, s.time).tone === 'quiet' ? 1 : 0;
      quiet = quiet === null || held ? target : mix(quiet, target, 0.035);
      const { sunrise, sunset } = s.day.reading.kalams;
      const seconds = isStill() ? 40 : (t - started) / 1000;
      s.ripples = s.ripples.filter((r) => t - r.at < 3200);
      // Where nothing drifts, a lamp stays where it was set down.
      const stays = isStill() || Boolean(peopleOn(s.day.look.art));
      s.floated = stays ? s.floated.slice(-PLACES) : s.floated.filter((l) => t - l.at < 44_000);
      if (kolam?.date !== s.day.date)
        kolam = {
          date: s.day.date,
          of: kolamForContext('daily', s.day.date, { special: s.day.look.days.length > 0 }),
        };
      const shared = {
        kolam: {
          of: kolam.of,
          drawn: isStill() || !s.kolamAt ? 1 : Math.min(1, Math.max(0, t - s.kolamAt) / KOLAM_MS),
        },
        art: s.day.look.art,
        time: seconds,
        hour: solarHour(s.time, +sunrise, +sunset),
        moonPhase: s.day.reading.lunarPhase,
        mist: s.day.look.river.mist,
        drift: s.day.look.river.drift,
        lamps: lampsFor(s.day, s.time),
        quiet,
        below: s.below * s.open,
        covered:
          (s.beside && !s.verandah ? s.covered * (1 - s.open) * (1 - s.wall) : 0) +
          s.aside * s.open,
        tilt: s.tilt,
        ripples: s.ripples.map((r) => ({ x: r.x, y: r.y, age: (t - r.at) / 1000 })),
        floated: s.floated.map((l) => ({
          side: l.side,
          age: stays ? 1 : (t - l.at) / 1000,
          place: stays ? l.n % PLACES : undefined,
        })),
      };
      if (desktopSpread) {
        river.draw(
          {
            ...shared,
            sky: 0,
            shape: 'tall',
            view: holeView,
            clip: primaryVisible ? holeClip : { x: 0, y: 0, w: 0, h: 0 },
          },
          true,
        );
        if (verandahVisible && s.verandah) {
          river.draw(
            {
              ...shared,
              sky: 1,
              shape: 'wide',
              view: s.verandah,
              clip: s.verandah,
              covered: 0,
              below: 0,
            },
            false,
          );
        }
      } else {
        river.draw(
          {
            ...shared,
            sky: s.beside && !s.verandah ? 1 : Math.max(s.open, s.wall),
            shape: H > W * 1.05 ? 'tall' : 'wide',
            view,
            clip,
          },
          true,
        );
      }
    };

    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frame);
      setReady(false);
      setFlat(true);
    };
    const nudge = () => {
      dirty = true;
    };
    size();
    window.addEventListener('resize', size);
    window.addEventListener('scroll', nudge, { passive: true });
    document.addEventListener('visibilitychange', nudge);
    el.addEventListener('webglcontextlost', lost);
    frame = requestAnimationFrame((t) => {
      draw(t);
      setReady(true);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', nudge);
      document.removeEventListener('visibilitychange', nudge);
      el.removeEventListener('webglcontextlost', lost);
      river.dispose();
    };
  }, [active, canvas, flat, state]);

  return { ready, flat };
}
