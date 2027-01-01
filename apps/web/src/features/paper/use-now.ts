'use client';

import { useSyncExternalStore } from 'react';

/**
 * `?at=2027-01-15T08:00` shows the app at another moment, in Indian time. Only while developing or
 * on a preview: people who use the app always see the real time.
 */
const shift = (() => {
  if (typeof window === 'undefined') return 0;
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_VERCEL_ENV !== 'preview')
    return 0;
  const at = new URLSearchParams(window.location.search).get('at');
  const moment = at ? Date.parse(at.length === 16 ? `${at}+05:30` : at) : NaN;
  return Number.isNaN(moment) ? 0 : moment - Date.now();
})();
const clock = () => Math.floor((Date.now() + shift) / 1000) * 1000;

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function beat() {
  // Whole seconds are enough for a countdown, and keep renders rare.
  const next = clock();
  if (next === now) return;
  now = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    beat();
    timer = setInterval(beat, 1000);
    document.addEventListener('visibilitychange', beat);
    window.addEventListener('pageshow', beat);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', beat);
    window.removeEventListener('pageshow', beat);
  };
}

function read() {
  if (!now) now = clock();
  return now;
}

/** The current second, shared by everything on the page. 0 on the server. */
export const useNow = () => useSyncExternalStore(subscribe, read, () => 0);
