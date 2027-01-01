import { isFestivalQuery, routeCalendarQuery, type RoutedQuery } from '@naazhi/ai';
import { DAYS, TITLES } from '@naazhi/content';
import { addDays } from '@naazhi/core';
import type { Localized } from '@naazhi/i18n';
import { liveTools } from '@/registry/tools';

/** What was asked, as far as it can be told from the words alone. Nothing leaves the phone. */
export interface Found {
  /** A day to show, and in which city. */
  readonly day: { readonly date: string; readonly cityId: string | null } | null;
  /** A day with a name, like Ekadasi or Thai Poosam, whose next dates are to be looked up. */
  readonly named: Named | null;
  /** A town that was asked for and is not in the list. Another town's times are never shown for it. */
  readonly unknownPlace: string | null;
  readonly pages: readonly Page[];
}
export interface Named {
  readonly name: Localized;
  readonly cityId: string | null;
  /** Set for a festival that the calendar can find in any year. */
  readonly festival: string | null;
  /** The day to start looking from, when a year was asked for. */
  readonly from: string | null;
}
export interface Page {
  readonly href: string;
  readonly title: Localized;
  readonly kind: 'tool' | 'graha' | 'rasi' | 'star' | 'number' | 'lesson';
}

/** Other words people use for a page. */
const ALSO: Readonly<Record<string, string>> = {
  '/today': 'panchangam daily today இன்று',
  '/jathagam': 'horoscope jathakam birth chart kattam ஜாதகக் கட்டம்',
  '/dasa': 'dasha bhukti bukthi antharam தசா புக்தி',
  '/porutham': 'marriage match matching kalyana பொருத்தம் திருமணம்',
  '/muhurtham': 'wedding date muhurtam house warming grihapravesam கல்யாண முகூர்த்தம்',
  '/naming': 'baby name letters குழந்தை பெயர்',
  '/calendar/star-dates': 'birthday nakshatra birthday thithi death anniversary பிறந்தநாள் திதி',
  '/kolam': 'kolam rangoli pulli draw புள்ளிக் கோலம்',
  '/sky': 'sky planets peyarchi transit eclipse வானம் பெயர்ச்சி கிரகணம்',
  '/calendar': 'month festivals viratham மாதம் திருநாள் விரதம்',
  '/numerology': 'name number numerology en kanitham எண் கணிதம்',
  '/lagnam': 'ascendant bhava லக்னம் பாவம்',
  '/learn': 'lessons learn பாடம்',
  '/glossary': 'words meaning சொல் பொருள்',
};

const PAGES: readonly (Page & { readonly words: string })[] = (
  [
    ...liveTools().map((p) => ({ href: p.href!, title: p.title, kind: 'tool' as const })),
    {
      href: '/journey',
      title: { en: 'Fly past the nine', ta: 'நவகிரகப் பயணம்' },
      kind: 'tool' as const,
    },
    ...TITLES.grahas.map((g) => ({
      href: `/grahas/${g.id}`,
      title: g.name,
      kind: 'graha' as const,
    })),
    ...TITLES.rasis.map((r) => ({
      href: `/rasis/${r.id}`,
      title: r.name,
      kind: 'rasi' as const,
      also: r.western,
    })),
    ...TITLES.nakshatras.map((n) => ({
      href: `/nakshatras/${n.id}`,
      title: n.name,
      kind: 'star' as const,
    })),
    ...Array.from({ length: TITLES.numbers }, (_, i) => ({
      href: `/numbers/${i + 1}`,
      title: { en: `Number ${i + 1}`, ta: `எண் ${i + 1}` },
      kind: 'number' as const,
    })),
    ...TITLES.lessons.map((l) => ({
      href: `/learn/${l.slug}`,
      title: l.title,
      kind: 'lesson' as const,
    })),
  ] as (Page & { also?: string })[]
).map((p) => ({
  ...p,
  words: plain(
    `${p.title.en} ${p.title.ta} ${ALSO[p.href] ?? p.href.split('/').pop()} ${p.also ?? ''}`,
  ),
}));

/** Fasts and moons that the calendar itself works out, by the names people type. */
const FASTS: readonly (readonly [RegExp, Localized])[] = [
  [/ekadas|ekadash|ஏகாதசி/, { en: 'Ekadasi', ta: 'ஏகாதசி' }],
  [/prad[ou]sh|பிரதோஷ/, { en: 'Pradosham', ta: 'பிரதோஷம்' }],
  [/am[ma]*av[ao]s|new moon|அமாவாசை/, { en: 'Amavasai', ta: 'அமாவாசை' }],
  [/pour?nami|p[ou]+rnima|full moon|பௌர்ணமி|பவுர்ணமி/, { en: 'Pournami', ta: 'பௌர்ணமி' }],
  [/sankat|சங்கட/, { en: 'Sankatahara Chaturthi', ta: 'சங்கடஹர சதுர்த்தி' }],
  [/sashti|shashti|சஷ்டி/, { en: 'Sashti', ta: 'சஷ்டி' }],
  [/kri?thi?gai|karthigai star|கிருத்திகை/, { en: 'Krithigai', ta: 'கிருத்திகை' }],
  [/kari ?na+l|கரிநாள்/, { en: 'Kari Naal', ta: 'கரிநாள்' }],
];

const MONTHS = [
  /\bjan|ஜனவரி/,
  /\bfeb|பிப்ரவரி/,
  /\bmar(ch)?\b|மார்ச்/,
  /\bapr|ஏப்ரல்/,
  /\bmay\b|மே(?![\u0B80-\u0BFF])/,
  /\bjune?\b|ஜூன்/,
  /\bjuly?\b|ஜூலை/,
  /\baug|ஆகஸ்ட்/,
  /\bsept?|செப்டம்பர்/,
  /\boct|அக்டோபர்/,
  /\bnov|நவம்பர்/,
  /\bdec|டிசம்பர்/,
];
const WEEKDAYS = [
  /\bsun(day)?\b|ஞாயிறு/,
  /\bmon(day)?\b|திங்கள்|திங்கட்/,
  /\btues?(day)?\b|செவ்வாய்க்?கிழமை/,
  /\b(wed|wednesday)\b|புதன்கிழமை/,
  /\bthu(rs)?(day)?\b|வியாழன்?க்?கிழமை/,
  /\bfri(day)?\b|வெள்ளி/,
  /\b(sat|saturday)\b|சனிக்கிழமை/,
];

export function plain(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

/** A date said in words, such as "15 January", "Friday" or "நாளை". */
function dateIn(q: string, routed: RoutedQuery, today: string): string | null {
  if (routed.explicitDate && !Number.isNaN(Date.parse(routed.explicitDate)))
    return routed.explicitDate;
  if (/day after tomorrow|naalai marunaal|நாளை மறுநாள்/.test(q)) return addDays(today, 2);
  if (routed.dayOffset) return addDays(today, routed.dayOffset);
  const month = MONTHS.findIndex((m) => m.test(q));
  const number = q.match(/\b(\d{1,2})(?:st|nd|rd|th)?\b/);
  if (month >= 0 && number) {
    const year = q.match(/\b(19|20)\d{2}\b/)?.[0];
    const make = (y: number) =>
      `${y}-${String(month + 1).padStart(2, '0')}-${number[1]!.padStart(2, '0')}`;
    const date = make(Number(year ?? today.slice(0, 4)));
    const real = (d: string) => {
      const at = Date.parse(`${d}T00:00Z`);
      return !Number.isNaN(at) && new Date(at).toISOString().startsWith(d);
    };
    if (!real(date)) return null;
    // Without a year, people mean the next time it comes round.
    const next = make(Number(today.slice(0, 4)) + 1);
    return !year && date < today && real(next) ? next : date;
  }
  const weekday = WEEKDAYS.findIndex((w) => w.test(q));
  if (weekday >= 0)
    return addDays(today, (weekday - new Date(`${today}T00:00Z`).getUTCDay() + 7) % 7);
  return /\btoday\b|\bindru\b|\binru\b|இன்று|இன்றைய/.test(q) ? today : null;
}

export function find(raw: string, today: string): Found {
  const q = plain(raw);
  if (!q) return { day: null, named: null, unknownPlace: null, pages: [] };
  const routed = routeCalendarQuery(raw, 'ta', today);
  const { cityId, intent, unknownPlace, invalidDate } = routed;

  // Diwali and Deepavali are one day, however it is written.
  const festival =
    routed.observanceId && isFestivalQuery(routed.observanceId) ? routed.observanceId : null;
  const kept = festival && DAYS.find((d) => d.match.observance === festival);

  const fast = FASTS.find(([is]) => is.test(q));
  const special = DAYS.find((d) =>
    ([d.title.en, d.title.ta] as const).some((name) => {
      const n = plain(name);
      return n.length > 3 && (q.includes(n) || (q.length > 3 && n.startsWith(q)));
    }),
  );
  const named = (kept || special)?.title ?? fast?.[1] ?? null;

  const date = dateIn(q, routed, today);
  const timing = /rahu ?kal|ராகு ?கால|nalla ?ner|good time|நல்ல ?நேர/.test(q);
  const wantsDay =
    !named && !unknownPlace && !invalidDate && (date !== null || cityId !== null || timing);

  const words = q.split(' ').filter((w) => w.length > 1 || /\d/.test(w));
  const pages = PAGES.map((p) => {
    if (p.words.startsWith(q)) return [p, 4] as const;
    if (p.words.includes(` ${q}`)) return [p, 3] as const;
    const hit = words.filter((w) => p.words.includes(w)).length;
    return [p, hit === words.length && hit ? 2 : 0] as const;
  })
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([p]) => p);
  // Words like "dasa for my son" still name a tool, even if not every word of them fits.
  if (!pages.length && !named && !wantsDay) {
    const route = { 'dasa-workbench': '/dasa', 'kolam-guide': '/kolam', 'live-sky': '/sky' }[
      intent as string
    ];
    const page = PAGES.find((p) => p.href === route);
    if (page) pages.push(page);
  }
  return {
    day: wantsDay ? { date: date ?? today, cityId } : null,
    named:
      named && !unknownPlace
        ? { name: named, cityId, festival: kept ? festival : null, from: routed.explicitDate }
        : null,
    unknownPlace,
    pages,
  };
}

/** Whether a day carries this name, in the words of its own sheet. */
export const carries = (names: readonly Localized[], name: Localized) =>
  names.some((n) => plain(n.en).includes(plain(name.en)) || n.ta.includes(name.ta));
