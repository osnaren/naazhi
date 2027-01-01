'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'naazhi:completed-lessons:v1';

const progressListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: readonly string[] = [];

function subscribeCompleted(cb: () => void) {
  progressListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    progressListeners.delete(cb);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

function getCompletedSnapshot(): readonly string[] {
  if (typeof window === 'undefined') return cachedList;
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? '[]';
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = JSON.parse(raw);
      cachedList = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      cachedList = [];
    }
  }
  return cachedList;
}
const EMPTY: readonly string[] = [];
const getServerCompleted = () => EMPTY;

/** Marks a lesson read or unread, on this device only. */
export function toggleLessonCompleted(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  const current = new Set(getCompletedSnapshot());
  const nextDone = !current.has(slug);
  if (nextDone) current.add(slug);
  else current.delete(slug);
  const serialized = JSON.stringify([...current]);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  cachedRaw = null;
  progressListeners.forEach((l) => l());
  return nextDone;
}

export function useCompletedLessons(): readonly string[] {
  return useSyncExternalStore(subscribeCompleted, getCompletedSnapshot, getServerCompleted);
}
