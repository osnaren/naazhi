'use client';

import { useSyncExternalStore } from 'react';

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function beat() {
  // Whole seconds are enough for a countdown, and keep renders rare.
  const next = Math.floor(Date.now() / 1000) * 1000;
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
  if (!now) now = Math.floor(Date.now() / 1000) * 1000;
  return now;
}

/** The current second, shared by everything on the page. 0 on the server. */
export const useNow = () => useSyncExternalStore(subscribe, read, () => 0);
