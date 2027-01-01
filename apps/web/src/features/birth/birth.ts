'use client';

import {
  birthPlace,
  natalChartAtLocalTime,
  OBSERVATORY_CITIES,
  resolveLocalTime,
  zonedCivilDate,
  type GeoCoords,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { cityById } from '@/features/paper/day';
import { dateWords, timeWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { birthCovers, birthRecords } from '@/lib/birth-records';
import { reportFault } from '@/lib/report-fault';

/** One birth, as it is written on a leaf. */
export interface Birth {
  /** Set once the leaf is kept on this device. */
  readonly id: string | null;
  readonly name: string;
  /** YYYY-MM-DD and HH:MM on the clocks of the place. */
  readonly day: string;
  readonly time: string;
  /** False when nobody remembers the time: noon stands in for it and no rising sign is shown. */
  readonly timeKnown: boolean;
  readonly placeId: string;
  /** Which of the two, where clocks going back made an hour come twice. */
  readonly fold?: 'earlier' | 'later';
}

/** The outside of a kept leaf, enough to list it. */
export interface KeptLeaf {
  readonly id: string;
  readonly label: string;
  readonly cityId: string;
  readonly timeKnown?: boolean;
}

/** Only the order of the leaves is kept in the open. Names, days and towns are all encrypted. */
const INDEX = 'naazhi.vault.index.v1';

export function placeOf(id: string): {
  name: { en: string; ta: string };
  coords: GeoCoords;
  timeZone: string;
} {
  return birthPlace(id) ?? OBSERVATORY_CITIES.find((c) => c.id === id) ?? cityById('chennai');
}

function writeIndex(list: readonly KeptLeaf[]) {
  localStorage.setItem(INDEX, JSON.stringify(list.map((k) => k.id)));
}
const isLeaf = (x: unknown): x is KeptLeaf =>
  typeof x === 'object' && x !== null && 'id' in x && 'label' in x && 'cityId' in x;

/** The kept leaves, newest first. An earlier version left names readable: those are locked here. */
async function readIndex(): Promise<readonly KeptLeaf[]> {
  const list: unknown = JSON.parse(localStorage.getItem(INDEX) ?? '[]');
  if (!Array.isArray(list)) return [];
  const old = list.filter(isLeaf);
  await Promise.all(old.map((leaf) => birthCovers.save(leaf.id, leaf)));
  const ids = list.map((x: unknown) => (isLeaf(x) ? x.id : x)).filter((x) => typeof x === 'string');
  const covers = await Promise.all(ids.map((id) => birthCovers.load(id).catch(() => null)));
  const kept = covers.filter(isLeaf);
  if (old.length) writeIndex(kept);
  return kept;
}

interface Leaves {
  /** The leaf on the table. Every tool reads the same one, so a birth is written once. */
  readonly birth: Birth | null;
  readonly kept: readonly KeptLeaf[];
  readonly ready: boolean;
  start(): void;
  write(birth: Birth | null): void;
  keep(): Promise<void>;
  /** Read a kept leaf without putting it on the table. */
  open(leaf: KeptLeaf): Promise<Birth | null>;
  take(leaf: KeptLeaf): Promise<Birth | null>;
  forget(leaf: KeptLeaf): Promise<void>;
}

/**
 * Births live in memory while the tab is open and nowhere else, unless a person asks to keep one.
 * A kept birth is encrypted in this browser, its name included.
 */
let opening: Promise<void> | undefined;
export const useLeaves = create<Leaves>()((set, get) => ({
  birth: null,
  kept: [],
  ready: false,
  start() {
    opening ??= readIndex()
      .then(async (kept) => {
        set({ kept });
        // The leaf used last is the one they most likely came for.
        if (!get().birth && kept[0]) await get().take(kept[0]);
      })
      // Private windows may refuse to store anything. The tools work without kept leaves.
      .catch(reportFault)
      .finally(() => set({ ready: true }));
  },
  write: (birth) => set({ birth }),
  async keep() {
    const { birth, kept } = get();
    if (!birth) return;
    const id = birth.id ?? crypto.randomUUID().toLowerCase();
    const place = placeOf(birth.placeId);
    await birthRecords.save(id, {
      day: birth.day,
      time: birth.time,
      timeZone: place.timeZone,
      coords: place.coords,
      ...(birth.fold ? { fold: birth.fold } : {}),
    });
    const leaf: KeptLeaf = {
      id,
      label: birth.name,
      cityId: birth.placeId,
      ...(birth.timeKnown ? {} : { timeKnown: false }),
    };
    await birthCovers.save(id, leaf);
    const next = [leaf, ...kept.filter((k) => k.id !== id)];
    writeIndex(next);
    set({ birth: { ...birth, id }, kept: next });
  },
  async open(leaf) {
    const record = await birthRecords.load(leaf.id);
    return (
      record && {
        id: leaf.id,
        name: leaf.label,
        day: record.day,
        time: record.time,
        timeKnown: leaf.timeKnown !== false,
        placeId: leaf.cityId,
        fold: record.fold,
      }
    );
  },
  async take(leaf) {
    const birth = await get().open(leaf);
    if (!birth) return null;
    const kept = [leaf, ...get().kept.filter((k) => k.id !== leaf.id)];
    writeIndex(kept);
    set({ birth, kept });
    return birth;
  },
  async forget(leaf) {
    await birthRecords.remove(leaf.id);
    await birthCovers.remove(leaf.id);
    const kept = get().kept.filter((k) => k.id !== leaf.id);
    writeIndex(kept);
    set((s) => ({ kept, birth: s.birth?.id === leaf.id ? null : s.birth }));
  },
}));

const never = () => () => {};
/** False on the server and for the first paint, so nothing about a person is in the page's HTML. */
export const useHere = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

/** A child born this minute, in the city the calendar is set to. */
function bornNow(): Birth {
  const city = savedCity();
  const now = new Date();
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: city.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
  return {
    id: null,
    name: '',
    day: zonedCivilDate(now, city.timeZone),
    time,
    timeKnown: true,
    placeId: city.id,
  };
}

/**
 * The birth a tool works with. Until someone writes a leaf it is this very moment, so every tool
 * opens on something true instead of an empty form or an invented person.
 */
export function useBirth(): { birth: Birth | null; isNow: boolean } {
  const here = useHere();
  const { birth, start, ready } = useLeaves();
  useEffect(() => start(), [start]);
  const now = useMemo(() => (here ? bornNow() : null), [here]);
  if (!here || !ready) return { birth: null, isNow: false };
  return birth ? { birth, isNow: false } : { birth: now, isNow: true };
}

export const clockParts = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return { hour: h % 12 || 12, minute: m, pm: h >= 12 };
};

/** Whether the clocks of a place ever showed this, once, twice or never. */
export function checkTime(birth: Pick<Birth, 'day' | 'time' | 'placeId'>) {
  return resolveLocalTime(birth.day, birth.time, placeOf(birth.placeId).timeZone).kind;
}

/** "14 May 1996 · 7:30 AM · Chennai", in the page's language. */
export function birthWords(birth: Birth, locale: Locale, unknown: string) {
  const place = placeOf(birth.placeId);
  const at = new Date(`${birth.day}T${birth.time}:00Z`);
  return [
    dateWords(birth.day, locale, { day: 'numeric', month: 'long', year: 'numeric' }),
    birth.timeKnown ? timeWords(at, 'UTC', locale) : unknown,
    pick(place.name, locale).replace(/ \(.*\)/, ''),
  ];
}

export function natalOf(birth: Birth) {
  const place = placeOf(birth.placeId);
  const found = natalChartAtLocalTime(
    { day: birth.day, time: birth.time, timeZone: place.timeZone, coords: place.coords },
    birth.fold ?? 'earlier',
  );
  return found.kind === 'chart' ? found : null;
}

/** The chart of a birth, worked out here in the browser. */
export const useNatal = (birth: Birth | null) => useMemo(() => birth && natalOf(birth), [birth]);
