'use client';

import { getAudioEngine } from '@naazhi/audio';
import { localDay, OBSERVATORY_CITIES } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { gsap, useReducedMotion } from '@naazhi/motion';
import { ChevronDown, Flame, Maximize2, Share2, Volume2, VolumeX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { QuickAsk } from '@/components/layout/quick-ask';
import { showToast } from '@/components/ui/olai-toast';
import { rememberCity, savedCity } from '@/features/today/selection';
import { useSettings } from '@/lib/settings/store';
import { shareBlob } from '@/lib/export/card';
import { dayFile, dayPicture } from '@/lib/export/day-picture';
import { lettersFor, onRem, remNow } from '@/lib/letters';
import { useFeedback } from '@/lib/settings/use-feedback';
import { dayNames, getDay, quickPaper, shiftDay, type Day } from './day';
import { DaySheet, HEAD } from './day-sheet';
import { DaylightLabDialog } from './daylight-lab';
import { Details } from './details';
import { Leaf, type LeafId } from './leaf';
import { plateLayout, type PlateSize } from './plate';
import { skyGradient, solarHour } from '@naazhi/design';
import { RiverView } from './river-view';
import './paper.css';
import { useNow } from './use-now';
import { useRiver, type RiverState } from './use-river';
import { Wall } from './wall';
import { dateWords, minutesIn, spanWords, timeWords } from './words';

type View = 'sheet' | 'wall' | 'river';
/** The folded edge of the pad: the five places and the sheets under them. Lower on its side. */
const NAV = 66;
const NAV_SIDE = 52;
const WIDE = 900;
/** Yesterday, the river, tomorrow. */
const TURN = 52;
/** Paper above the number on a short phone, and on one held sideways. */
const HEAD_SHORT = 98;

interface Viewport {
  readonly w: number;
  readonly h: number;
}
/** A phone held sideways: the number stands on the left and the answers beside it. */
const isSide = ({ w, h }: Viewport) => w > h && h < 520;
const isWide = (v: Viewport) => v.w >= WIDE && !isSide(v);

const readUrl = () => {
  const q = new URLSearchParams(window.location.search);
  const date = q.get('date');
  const view = q.get('view');
  let valid: string | null = null;
  try {
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= '1900-01-01' && date <= '2100-12-31')
      valid = shiftDay(date, 0);
  } catch {
    valid = null;
  }
  const city = q.get('city');
  return {
    date: valid,
    city: OBSERVATORY_CITIES.some((c) => c.id === city) ? city : null,
    view: (view === 'wall' || view === 'river' ? view : 'sheet') as View,
  };
};

/** Turns a sheet by how far it has come away: 0 on the pad, 1 loose, 2 gone. */
function pose(el: HTMLElement, q: number, width: number, height: number) {
  if (q <= 0.001) {
    el.style.transform = '';
    el.style.removeProperty('--pp-lift');
    return;
  }
  const loose = Math.min(1, q);
  const fall = Math.max(0, q - 1);
  const turn = loose * 2.2 + loose * loose * 6.5 + fall * 26;
  const x = -loose * loose * 10 - fall * width * 0.42;
  const y = loose * loose * 22 + fall * fall * height * 1.5;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${turn}deg) skewX(${-loose * 1.4}deg)`;
  el.style.setProperty('--pp-lift', String(Math.min(1, q * 1.4)));
}

/**
 * Where the pad hangs. It fills a phone; on a wide screen it hangs cleanly inside the left column
 * of the Wall & Verandah Spread (zero awkward left river sliver).
 */
const padOf = (v: Viewport) => ({
  x: 0,
  w: isWide(v) ? Math.round(Math.min(444, Math.max(388, v.w * 0.33))) : v.w,
});

function useViewport() {
  const [size, setSize] = useState<Viewport | null>(null);
  useLayoutEffect(() => {
    let width = 0;
    const read = () => {
      // A keyboard makes the window shorter; the sheet behind it stays as it was.
      if (width && document.activeElement?.matches('input, textarea')) return;
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      // Phone address bars change the height while scrolling; only a new width is a new layout.
      if (w === width && Math.abs(h - (size?.h ?? h)) < 140) return;
      width = w;
      setSize({ w, h });
    };
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return size;
}

/** The daily sheet, and the two places behind it: the wall it hangs on and the river. */
export function PaperHome({ locale }: { locale: Locale }) {
  const t = useTranslations('paper');
  const toastT = useTranslations('toast');
  const now = useNow();
  const viewport = useViewport();
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const router = useRouter();
  const pathname = usePathname();
  const sound = useSettings((s) => s.sound);
  const setSound = useSettings((s) => s.setSound);

  const [cityId, setCityId] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [view, setView] = useState<View>('sheet');
  const [turning, setTurning] = useState<'next' | 'prev' | null>(null);
  const [leaf, setLeaf] = useState<LeafId | null>(null);
  const [labOpen, setLabOpen] = useState(false);
  const [previewTime, setPreviewTime] = useState<number | null>(null);
  const [verandahLamps, setVerandahLamps] = useState(0);
  const [shared, setShared] = useState(false);
  const [settled, setSettled] = useState<View>('sheet');

  const canvas = useRef<HTMLCanvasElement>(null);
  const sheets = useRef(new Map<string, HTMLElement>());
  const pack = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLButtonElement>(null);
  const verandah = useRef<HTMLDivElement>(null);
  const wallLayer = useRef<HTMLDivElement>(null);
  const turn = useRef({ q: 0 });
  const river = useRef<RiverState>({
    day: null,
    time: 0,
    hole: { x: 0, y: 0, w: 1, h: 1 },
    pane: null,
    verandah: null,
    open: 0,
    wall: 0,
    tilt: [0, 0],
    kolamAt: 0,
    ripples: [],
    floated: [],
    beside: false,
    covered: 0,
    aside: 0,
    below: 0,
  });

  // The address says which day, city and place to show. It is only known in the browser.
  useEffect(() => {
    const load = () => {
      const url = readUrl();
      setCityId(url.city ?? savedCity().id);
      setChosen(url.date);
      setView(url.view);
    };
    load();
    window.addEventListener('popstate', load);
    return () => window.removeEventListener('popstate', load);
  }, []);

  const city = OBSERVATORY_CITIES.find((c) => c.id === cityId) ?? null;
  const today = city && now ? localDay(new Date(now), city.timeZone) : null;
  const date = chosen ?? today;
  const day = useMemo<Day | null>(
    () => (date && cityId ? getDay(date, cityId) : null),
    [date, cityId],
  );
  const live = date !== null && date === today;

  const wide = viewport !== null && isWide(viewport);
  const side = viewport !== null && isSide(viewport);
  const short = viewport !== null && !wide && viewport.h < 700;
  // The number gets what the words leave, so larger letters or longer names never push a time off
  // the first screen.
  const [wordsHeight, setWordsHeight] = useState(284);
  const rem = useSyncExternalStore(onRem, remNow, () => 16);
  const area = viewport && side ? Math.round(viewport.w * 0.47) : undefined;
  const letters = viewport ? lettersFor(area ?? padOf(viewport).w, rem) : undefined;
  const [crown, setCrown] = useState(HEAD);
  const least = short ? HEAD_SHORT : HEAD;
  const head = letters ? Math.max(least, crown) : least;
  useLayoutEffect(() => {
    const sheet = date && sheets.current.get(date);
    const words = sheet && sheet.querySelector<HTMLElement>('.pp-body');
    const top = sheet && sheet.querySelector<HTMLElement>('.pp-crown');
    if (!words || !top) return;
    const seen = new ResizeObserver(() => {
      setWordsHeight(words.offsetHeight);
      setCrown(top.offsetHeight);
    });
    seen.observe(words);
    seen.observe(top);
    return () => seen.disconnect();
  }, [date, viewport]);
  const plate = useMemo<PlateSize>(() => {
    if (!viewport) return { w: 390, h: 300 };
    const w = padOf(viewport).w;
    // On its side the words stand beside the number, so the paper is as tall as the taller of them.
    if (side)
      return {
        w,
        area,
        h: Math.max(130, Math.max(viewport.h - NAV_SIDE, wordsHeight + 46) - head),
      };
    const chrome = wide ? 86 + 24 : NAV;
    const room = viewport.h - chrome - head - TURN - wordsHeight;
    return { w, h: Math.round(Math.min(w * 0.94, Math.max(short ? 138 : 158, room))) };
  }, [viewport, wide, side, short, area, wordsHeight, head]);

  const { ready: riverReady, flat } = useRiver(
    canvas,
    river,
    reduced,
    Boolean(day && viewport && date),
  );

  const setUrl = useCallback(
    (next: { date?: string | null; view?: View; city?: string }, push = false) => {
      const q = new URLSearchParams(window.location.search);
      const put = (key: string, value: string | null | undefined) =>
        value ? q.set(key, value) : q.delete(key);
      if ('date' in next) put('date', next.date);
      if (next.view) put('view', next.view === 'sheet' ? null : next.view);
      if (next.city) put('city', next.city);
      const search = q.toString();
      const url = `${window.location.pathname}${search ? `?${search}` : ''}`;
      window.history[push ? 'pushState' : 'replaceState'](null, '', url);
    },
    [],
  );

  const goTo = useCallback(
    (next: string) => {
      const value = next === today ? null : next;
      setChosen(value);
      setUrl({ date: value });
    },
    [setUrl, today],
  );

  // ---- What the river draws
  useLayoutEffect(() => {
    if (!day) return;
    const s = river.current;
    s.day = day;
    s.beside = wide;
    const hung = viewport && padOf(viewport);
    s.covered = wide && hung ? hung.x + hung.w : 0;
    if (view !== 'river') {
      const { sunrise } = day.reading.kalams;
      // Hovering any timing or scrubbing the Solar Ribbon live-previews that moment on the Kaveri.
      s.time = previewTime ?? (live ? now : +sunrise + 50 * 60_000);
    }
    const syncBoxes = () => {
      const { digits } = plateLayout(day.number, plate);
      const face = sheets.current.get(day.date)?.querySelector<HTMLElement>('.pp-plate');
      const faceBox = face?.getBoundingClientRect();
      if (s.open === 0 && s.wall === 0 && turn.current.q === 0 && faceBox)
        s.hole = {
          x: faceBox.left + digits.x,
          y: faceBox.top + window.scrollY + head + digits.y,
          w: digits.w,
          h: digits.h,
        };
      const vBox = wide ? verandah.current?.getBoundingClientRect() : null;
      s.verandah =
        vBox && vBox.width > 0 && vBox.height > 0
          ? { x: vBox.left, y: vBox.top, w: vBox.width, h: vBox.height }
          : null;
    };
    syncBoxes();
    window.addEventListener('scroll', syncBoxes, { passive: true });
    window.addEventListener('resize', syncBoxes);
    return () => {
      window.removeEventListener('scroll', syncBoxes);
      window.removeEventListener('resize', syncBoxes);
    };
  }, [day, head, live, now, plate, previewTime, view, viewport, wide]);

  // ---- Tearing
  const tearing = useRef<{ x: number; y: number; id: number; on: boolean; from: number } | null>(
    null,
  );
  const lastRip = useRef(0);

  const bounds = useCallback(
    () => ({ w: padOf({ w: window.innerWidth, h: window.innerHeight }).w, h: window.innerHeight }),
    [],
  );

  const applyTurn = useCallback(
    (el: HTMLElement | undefined, q: number) => {
      if (!el) return;
      const { w, h } = bounds();
      pose(el, q, w, h);
      if (Math.abs(q - lastRip.current) > 0.055 && q < 1.05) {
        lastRip.current = q;
        feedback.play('paperTear', { pitch: q * 5 });
      }
    },
    [bounds, feedback],
  );

  const finish = useCallback(
    (kind: 'next' | 'prev', done: boolean) => {
      if (!date) return;
      const target = shiftDay(date, kind === 'next' ? 1 : -1);
      const el = sheets.current.get(kind === 'next' ? date : target);
      const goal = kind === 'next' ? (done ? 2 : 0) : done ? 0 : 2;
      const from = turn.current.q;
      if (done && kind === 'next') feedback.play('paperFall');
      if (done && kind === 'prev') feedback.play('paperTear', { pitch: -4 });
      gsap.killTweensOf(turn.current);
      gsap.to(turn.current, {
        q: goal,
        duration: goal === 2 ? 0.36 + (2 - from) * 0.24 : 0.34,
        ease: goal === 2 ? 'power1.in' : 'power3.out',
        onUpdate: () => applyTurn(el, turn.current.q),
        onComplete: () => {
          if (done) goTo(target);
          turn.current.q = 0;
          lastRip.current = 0;
          setTurning(null);
        },
      });
    },
    [applyTurn, date, feedback, goTo],
  );

  const flip = useCallback(
    (kind: 'next' | 'prev') => {
      if (!date || turning) return;
      const target = shiftDay(date, kind === 'next' ? 1 : -1);
      if (reduced) {
        feedback.play('tap');
        goTo(target);
        return;
      }
      window.scrollTo({ top: 0 });
      turn.current.q = kind === 'next' ? 0 : 2;
      setTurning(kind);
    },
    [date, feedback, goTo, reduced, turning],
  );

  // A button press tears the whole way by itself once the other sheet is in place.
  const byHand = useRef(false);
  useLayoutEffect(() => {
    if (!turning || !date) return;
    const el = sheets.current.get(turning === 'next' ? date : shiftDay(date, -1));
    applyTurn(el, turn.current.q);
    if (!byHand.current) finish(turning, true);
    // `finish` changes with the date, and the date only changes when the turn is over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turning]);

  // A tap at the end of a drag must not press the button under the finger.
  const swallow = useRef(false);
  const onDown = (e: ReactPointerEvent) => {
    swallow.current = false;
    if (view !== 'sheet' || turning || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if ((e.target as Element).closest('.pp-minis, .pp-ribbon-track, select, input')) return;
    tearing.current = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, from: 0 };
  };
  const onMove = (e: ReactPointerEvent) => {
    const s = tearing.current;
    if (!s || !date) return;
    const dx = e.clientX - s.x;
    if (!s.on) {
      if (Math.abs(e.clientY - s.y) > 14 && Math.abs(dx) < 14) {
        tearing.current = null;
        return;
      }
      if (Math.abs(dx) < 12 || window.scrollY > 40) return;
      s.on = true;
      s.from = dx;
      byHand.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      turn.current.q = dx < 0 ? 0 : 2;
      setTurning(dx < 0 ? 'next' : 'prev');
      return;
    }
    const reach = Math.min(420, bounds().w * 0.78);
    const pulled = (dx - s.from) / reach;
    const kind = turning;
    if (!kind) return;
    turn.current.q =
      kind === 'next'
        ? Math.min(1.25, Math.max(0, -pulled * 1.25))
        : Math.min(2, Math.max(0, 2 - pulled * 2.4));
    applyTurn(sheets.current.get(kind === 'next' ? date : shiftDay(date, -1)), turn.current.q);
  };
  const onUp = () => {
    const s = tearing.current;
    tearing.current = null;
    if (!s?.on || !turning) return;
    byHand.current = false;
    finish(turning, turning === 'next' ? turn.current.q > 0.34 : turn.current.q < 1.5);
  };

  // ---- Moving between the sheet, the wall and the river
  const open = useCallback(
    (next: View) => {
      if (next === view) return;
      if (view === 'sheet') opener.current = document.activeElement as HTMLElement | null;
      feedback.play(next === 'sheet' ? 'tap' : next === 'river' ? 'waterDrop' : 'reveal');
      setView(next);
      setUrl({ view: next }, next !== 'sheet');
    },
    [feedback, setUrl, view],
  );

  // Coming back, the keyboard stands where it left: on what opened the place, or the way to it.
  const opener = useRef<HTMLElement | null>(null);
  const cameFrom = useRef<View>('sheet');
  useEffect(() => {
    const from = cameFrom.current;
    cameFrom.current = view;
    if (view !== 'sheet' || from === 'sheet') return;
    const usable = (el: HTMLElement | null) =>
      el?.isConnected && !el.closest('[inert]') && el.tabIndex >= 0 ? el : null;
    const back =
      usable(opener.current) ??
      pack.current?.querySelector<HTMLElement>(
        '[data-role="top"] .pp-open-river, [data-role="top"] .pp-turn-today',
      );
    back?.focus({ preventScroll: true });
  }, [view]);

  const tone = view;
  useLayoutEffect(() => {
    const s = river.current;
    const box = pack.current;
    if (!box || !viewport || !day) return;
    const hole = s.hole;
    if (tone !== 'sheet') window.scrollTo({ top: 0 });
    // Someone comes out to draw today's kolam each time the river is opened.
    if (tone === 'river') s.kolamAt = performance.now() + 900;
    const root = document.documentElement;
    root.dataset.paper = tone;
    // The phone's own bars take the colour of what stands under them.
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tone === 'sheet' ? day.paper.ground : '#1a0f0a');

    const padBox = pad.current?.getBoundingClientRect();
    const paneBox = pane.current?.getBoundingClientRect();
    if (paneBox) s.pane = { x: paneBox.x, y: paneBox.y, w: paneBox.width, h: paneBox.height };
    const hung = padOf(viewport);
    root.style.setProperty('--pack-x', `${hung.x}px`);
    root.style.setProperty('--pack-w', `${hung.w}px`);
    root.style.setProperty('--pack-shape', String(viewport.h / hung.w));
    const scale = padBox ? padBox.width / hung.w : 0.44;

    const paint = () => {
      const { open: o, wall: w } = s;
      const layer = wallLayer.current;
      if (layer) {
        layer.style.opacity = String(Math.min(1, w * 1.6) * (1 - Math.min(1, o * 1.6)));
        layer.style.visibility = w > 0.001 ? 'visible' : 'hidden';
      }
      if (w > 0 && padBox) {
        const k = 1 + (scale - 1) * w;
        box.style.transformOrigin = '0 0';
        box.style.transform = `translate3d(${(padBox.x - hung.x) * w}px, ${padBox.y * w}px, 0) scale(${k})`;
        box.style.opacity = String(1 - Math.min(1, o * 2));
      } else if (o > 0 && wide) {
        // The river is already there: the pad only swings out of its way.
        box.style.transformOrigin = '50% 0';
        box.style.transform = `translate3d(${-(hung.x + hung.w * 1.25) * o}px, 0, 0) rotate(${o * 5}deg)`;
        box.style.opacity = '';
      } else if (o > 0) {
        const cx = hole.x + hole.w / 2;
        const cy = hole.y + hole.h / 2;
        box.style.transformOrigin = `${cx}px ${cy}px`;
        const k = 1 + Math.pow(o, 2.2) * 9;
        const shift = [(viewport.w / 2 - cx) * o * o, (viewport.h / 2 - cy) * o * o];
        box.style.transform = `translate3d(${shift[0]}px, ${shift[1]}px, 0) scale(${k})`;
        box.style.opacity = String(1 - Math.max(0, (o - 0.55) / 0.35));
      } else {
        box.style.transform = '';
        box.style.opacity = '';
      }
      box.style.visibility = o >= 0.999 ? 'hidden' : '';
    };
    const goal = { open: tone === 'river' ? 1 : 0, wall: tone === 'wall' ? 1 : 0 };
    const tween = gsap.to(s, {
      ...goal,
      duration: reduced ? 0 : tone === 'river' || s.open > 0 ? 1.15 : 0.95,
      ease: 'power3.inOut',
      onUpdate: paint,
      onComplete: () => {
        paint();
        setSettled(tone);
      },
    });
    if (reduced) tween.progress(1);
    return () => {
      tween.kill();
    };
  }, [tone, viewport, reduced, day?.date === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  const shownDate = day?.date;
  const shownPaper = day?.paper;
  useLayoutEffect(() => {
    if (!shownDate || !shownPaper) return;
    const root = document.documentElement;
    // The folded edge of the pad belongs to the sheet above it and shows the days beneath.
    root.style.setProperty('--pad', shownPaper.ground);
    root.style.setProperty('--pad-ink', shownPaper.ink);
    if (root.dataset.paper === 'sheet')
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', shownPaper.ground);
    [1, 2, 3].forEach((n) =>
      root.style.setProperty(`--pad-${n}`, quickPaper(shiftDay(shownDate, n)).ground),
    );
  }, [shownDate, shownPaper]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.paper;
    },
    [],
  );

  // Each day can bring its own sound; the river has its own.
  const scene = view === 'river' ? 'river' : (day?.look.sound ?? 'river');
  useEffect(() => {
    if (sound) getAudioEngine().setScene(scene, 2);
  }, [scene, sound]);

  const { quietNow, goodNow } = useMemo(() => {
    if (!live || !day) return { quietNow: false, goodNow: false };
    const inside = (tone: string) =>
      day.windows.some((w) => w.tone === tone && +w.start <= now && now < +w.end);
    return { quietNow: inside('quiet'), goodNow: inside('good') };
  }, [day, live, now]);
  const wasQuiet = useRef<boolean | null>(null);
  useEffect(() => {
    if (wasQuiet.current === false && quietNow) feedback.play('hush');
    wasQuiet.current = quietNow;
  }, [feedback, quietNow]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view === 'river') {
        if (e.key === 'Escape') open('sheet');
        return;
      }
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('input, select, textarea, [role=dialog]')
      )
        return;
      if (e.key === 'Escape' && view !== 'sheet') open('sheet');
      if (view !== 'sheet' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') flip('next');
      if (e.key === 'ArrowLeft') flip('prev');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flip, open, view]);

  // The colour around the browser follows the paper.
  const ground = day?.paper.ground;
  useEffect(() => {
    if (!ground) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    const before = meta?.getAttribute('content');
    const night = view !== 'sheet';
    meta?.setAttribute('content', night ? '#141c33' : ground);
    return () => {
      if (before) meta?.setAttribute('content', before);
    };
  }, [ground, view]);

  if (!day || !viewport || !date)
    return (
      <div className="pp-root" data-waiting>
        <div className="pp-blank" />
      </div>
    );

  const { sunrise, sunset } = day.reading.kalams;
  const hour = solarHour(live ? now : +sunrise + 3_000_000, +sunrise, +sunset);
  const prevDate = shiftDay(date, -1);
  const nextDate = shiftDay(date, 1);
  const stack: { date: string; role: 'under' | 'top' | 'over' }[] = [
    { date: nextDate, role: 'under' },
    { date, role: 'top' },
    ...(turning === 'prev' ? [{ date: prevDate, role: 'over' as const }] : []),
  ];

  const share = async () => {
    const title = `${dateWords(date, locale, { dateStyle: 'full' })}`;
    const zone = day.city.timeZone;
    const words = (list: Day['good']['windows']) =>
      list.map((w) => spanWords(w.start, w.end, zone, locale).text).join(', ');
    const names = dayNames(day).map((n) => pick(n, locale));
    const text = [
      [title, ...names].join(' · '),
      t('shareText', {
        rahu: words(day.rahu.windows),
        goodName: t(`names.${day.good.id}`),
        good: words(day.good.windows),
      }),
      pick(day.city.name, locale),
    ].join('\n');
    const url = `${window.location.origin}/${locale}?date=${date}&city=${day.city.id}`;
    feedback.play('tap');
    try {
      if (navigator.share) {
        const picture = await dayPicture(day, locale, (id) => t(`names.${id as 'nalla'}`));
        if (!(await shareBlob(picture, dayFile(day), `${text}\n${url}`)))
          await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
        showToast(toastT('copied'));
        window.setTimeout(() => setShared(false), 2400);
      }
    } catch {
      // Closing the share sheet is a choice, not an error.
    }
  };

  const cityDisplay = pick(day.city.name, locale).replace(/ \(.*\)/, '');

  const top = (
    <div className="pp-tools">
      <label className="pp-city">
        <span className="sr-only">{t('city')}</span>
        <span className="pp-city-value" aria-hidden>
          <span>{cityDisplay}</span>
          <ChevronDown className="size-4 shrink-0" />
        </span>
        <select
          value={day.city.id}
          onChange={(e) => {
            rememberCity(e.target.value);
            setCityId(e.target.value);
            setUrl({ city: e.target.value });
            feedback.play('toggle');
          }}
        >
          {OBSERVATORY_CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {pick(c.name, locale).replace(/ \(.*\)/, '')}
            </option>
          ))}
        </select>
      </label>
      <span className="pp-tools-end">
        {!wide && <QuickAsk hotkey={false} />}
        <button type="button" onClick={() => open('wall')} aria-label={t('wall')} title={t('wall')}>
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 3v3M6 8h12v12H6zM6 8l6-3 6 3" strokeLinejoin="round" />
            <path d="M10 12h4v4h-4z" fill="currentColor" stroke="none" />
          </svg>
        </button>
        {!wide && (
          <>
            <button
              type="button"
              aria-pressed={sound}
              aria-label={sound ? t('soundOff') : t('soundOn')}
              onClick={async () => {
                if (sound) setSound(false);
                else {
                  const engine = getAudioEngine();
                  engine.setScene(scene, 0.8);
                  await engine.enable();
                  engine.play('veenaPluck');
                  setSound(true);
                }
              }}
            >
              {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </button>
            <button
              type="button"
              className="pp-lang"
              lang={locale === 'ta' ? 'en' : 'ta'}
              onClick={() => {
                feedback.play('toggle');
                router.replace(
                  {
                    pathname,
                    query: Object.fromEntries(new URLSearchParams(window.location.search)),
                  },
                  { locale: locale === 'ta' ? 'en' : 'ta', scroll: false },
                );
              }}
            >
              {locale === 'ta' ? 'English' : 'தமிழ்'}
            </button>
          </>
        )}
      </span>
    </div>
  );

  const openRiver = (
    <button type="button" className="pp-open-river" onClick={() => open('river')}>
      <svg
        viewBox="0 0 24 14"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M1 4q3-3 5.5 0t5.5 0 5.5 0T23 4M1 11q3-3 5.5 0t5.5 0 5.5 0 5.5 0" />
      </svg>
      {t('openRiver')}
    </button>
  );

  const detailsBlock = (
    <Details
      day={day}
      now={now}
      live={live}
      locale={locale}
      onExplain={(id) => {
        feedback.play('kolamDraw');
        setLeaf(id);
      }}
      onDay={(d) => {
        feedback.play('paperTear');
        goTo(d);
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }}
      onLab={() => {
        feedback.play('reveal');
        setLabOpen(true);
      }}
    >
      <button type="button" className="pp-share" onClick={share}>
        <Share2 className="size-5" aria-hidden />
        {shared ? t('shared') : t('share')}
      </button>
    </Details>
  );

  return (
    <div
      className="pp-root"
      data-view={view}
      data-settled={settled}
      data-turning={turning ?? undefined}
      data-good={goodNow || undefined}
      data-wide={wide || undefined}
      data-side={side || undefined}
      data-letters={letters}
    >
      <div className="pp-sky" style={{ background: skyGradient(hour) }} aria-hidden />
      <div className="pp-wall-ground" aria-hidden />
      <canvas
        key={String(flat)}
        ref={canvas}
        className="pp-river-canvas"
        data-ready={riverReady || undefined}
        data-still={flat || undefined}
        aria-hidden
      />

      <div ref={wallLayer} className="pp-wall-layer" inert={view !== 'wall'}>
        <Wall
          day={day}
          hour={hour}
          locale={locale}
          padRef={pad}
          paneRef={pane}
          onRiver={() => open('river')}
          onSheet={() => open('sheet')}
          onDay={(d) => {
            goTo(d);
            open('sheet');
          }}
          yearLeft={
            1 - (Date.parse(date) - Date.parse(`${date.slice(0, 4)}-01-01`)) / 31_536_000_000
          }
        />
      </div>

      <div className="pp-spread">
        <div
          ref={pack}
          className="pp-pack"
          inert={view === 'river'}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={() => {
            swallow.current = Boolean(tearing.current?.on);
            onUp();
          }}
          onPointerCancel={onUp}
          onClickCapture={(e) => {
            if (!swallow.current) return;
            swallow.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {stack.map((s) => {
            const it = getDay(s.date, day.city.id);
            const isTop = s.role === 'top';
            return (
              <div
                key={s.date}
                className="pp-layer"
                data-role={s.role}
                inert={!isTop}
                aria-hidden={!isTop || undefined}
                ref={(el) => {
                  if (el) sheets.current.set(s.date, el);
                  else sheets.current.delete(s.date);
                }}
              >
                <DaySheet
                  day={it}
                  now={now}
                  live={s.date === today}
                  locale={locale}
                  plate={plate}
                  letters={letters}
                  head={head}
                  top={isTop ? top : <div className="pp-tools" />}
                  onNumber={isTop ? () => open('river') : undefined}
                  onPreviewTime={isTop && wide ? setPreviewTime : undefined}
                  onExplain={(id) => {
                    feedback.play('kolamDraw');
                    setLeaf(id);
                  }}
                >
                  {isTop && (
                    <>
                      <nav className="pp-turn">
                        <button type="button" onClick={() => flip('prev')} aria-label={t('prev')}>
                          ‹{' '}
                          {live
                            ? t('yesterday')
                            : dateWords(prevDate, locale, { weekday: 'short', day: 'numeric' })}
                        </button>
                        {live ? (
                          openRiver
                        ) : (
                          <button
                            type="button"
                            className="pp-turn-today"
                            onClick={() => {
                              feedback.play('tap');
                              setChosen(null);
                              setUrl({ date: null });
                            }}
                          >
                            {t('back')}
                          </button>
                        )}
                        <button
                          type="button"
                          className="pp-turn-next"
                          onClick={() => flip('next')}
                          aria-label={t('next')}
                        >
                          {live
                            ? t('tomorrow')
                            : dateWords(nextDate, locale, {
                                weekday: 'short',
                                day: 'numeric',
                              })}{' '}
                          ›
                        </button>
                      </nav>
                      {!wide && detailsBlock}
                    </>
                  )}
                </DaySheet>
              </div>
            );
          })}
          {view === 'wall' && (
            <button
              type="button"
              className="pp-pack-cover"
              aria-label={t('sheet')}
              onClick={() => open('sheet')}
            />
          )}
        </div>

        {wide && (
          <div className="pp-verandah-col" inert={view !== 'sheet'}>
            <section className="pp-verandah-frame" aria-label={t('verandah.title')}>
              <div
                ref={verandah}
                className="pp-verandah"
                onClick={(e) => {
                  river.current.ripples.push({
                    x: e.clientX,
                    y: e.clientY,
                    at: performance.now(),
                  });
                  feedback.play('waterDrop');
                }}
              >
                <div className="pp-verandah-bar" onClick={(e) => e.stopPropagation()}>
                  <span className="pp-verandah-meta">
                    {previewTime !== null
                      ? t('verandah.previewAt', {
                          time: timeWords(new Date(previewTime), day.city.timeZone, locale),
                        })
                      : t('verandah.liveNow')}
                  </span>
                  <div className="pp-verandah-acts">
                    <button
                      type="button"
                      onClick={() => {
                        river.current.floated.push({
                          side: Math.random() * 2.2 - 1.1,
                          at: performance.now(),
                          n: verandahLamps,
                        });
                        setVerandahLamps((n) => n + 1);
                        feedback.play('flameCatch');
                        showToast(toastT('lampLit'));
                      }}
                    >
                      <Flame className="size-4" aria-hidden />
                      <span>{t('river.float')}</span>
                    </button>
                    <button type="button" onClick={() => open('river')} aria-label={t('openRiver')}>
                      <Maximize2 className="size-4" aria-hidden />
                      <span>{t('verandah.fullRiver')}</span>
                    </button>
                  </div>
                </div>
              </div>
              <p className="pp-verandah-hint">{t('verandah.hint')}</p>
            </section>

            <div className="pp-desktop-details">{detailsBlock}</div>
          </div>
        )}
      </div>

      {view === 'river' && (
        <RiverView
          day={day}
          now={live ? now : +sunrise + 3_000_000}
          locale={locale}
          stateRef={river}
          still={reduced}
          onClose={() => open('sheet')}
        />
      )}
      <Leaf
        id={leaf}
        onClose={() => setLeaf(null)}
        onOpenLab={() => {
          feedback.play('reveal');
          setLabOpen(true);
        }}
      />
      <DaylightLabDialog
        open={labOpen}
        onClose={() => setLabOpen(false)}
        initialSunriseMin={minutesIn(sunrise, day.city.timeZone)}
        initialSunsetMin={minutesIn(sunset, day.city.timeZone)}
        initialWeekday={day.reading.kalams.weekday}
        cityName={cityDisplay}
        dateLabel={dateWords(day.date, locale, { day: 'numeric', month: 'short', year: 'numeric' })}
        locale={locale}
      />
    </div>
  );
}
