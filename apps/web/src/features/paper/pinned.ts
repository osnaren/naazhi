'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'naazhi.kept';
const LIMIT = 6;
const NONE: readonly string[] = [];
let kept: readonly string[] | null = null;
const listeners = new Set<() => void>();

function read(): readonly string[] {
  if (kept) return kept;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    kept = Array.isArray(raw)
      ? raw.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
      : NONE;
  } catch {
    kept = NONE;
  }
  return kept;
}

/** Keeps or lets go of a date, on this device only. */
export function togglePinned(date: string) {
  const now = read();
  kept = now.includes(date)
    ? now.filter((d) => d !== date)
    : [...now, date].sort().slice(-LIMIT);
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // Private browsing: the dates last until the page closes.
  }
  listeners.forEach((l) => l());
}

export const usePinned = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => NONE,
  );
