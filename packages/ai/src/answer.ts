import {
  CALENDAR_METHODS,
  DAYLIGHT_RULE,
  OBSERVATORY_CITIES,
  addDays,
  computeDailyPanchangam,
  localDay,
  nextFestival,
  type Locale,
  type ObservatoryCity,
} from '@naazhi/core';
import { buildDailyFactGraph, type DailyFactGraph } from './fact-graph';
import { formatClock, type ExplainResponse } from './provider';
import {
  isFestivalQuery,
  routeCalendarQuery,
  type ObservanceQueryId,
  type RoutedQuery,
} from './query-router';

/** The fasts and moon days the router knows all repeat within a lunar month. */
const SEARCH_DAYS = 45;

/** The first day, from `from` onwards, that holds an observance in a city. */
export function findNextObservance(
  id: ObservanceQueryId,
  from: string,
  city: ObservatoryCity,
): string | null {
  if (isFestivalQuery(id)) return nextFestival(id, from, city);
  for (let ahead = 0; ahead <= SEARCH_DAYS; ahead++) {
    const date = addDays(from, ahead);
    const day = computeDailyPanchangam(date, city.coords, undefined, city.timeZone);
    if (day.observances.some((o) => o.id === id)) return date;
  }
  return null;
}

export interface AnswerOptions {
  readonly locale: Locale;
  /** The city to read when the question names none. */
  readonly city: ObservatoryCity;
  readonly now: Date;
}

export type CalendarAnswer =
  /** A reading for one day in one city. */
  | {
      readonly kind: 'answer';
      readonly routed: RoutedQuery;
      readonly city: ObservatoryCity;
      readonly date: string;
      readonly facts: DailyFactGraph;
      readonly response: ExplainResponse;
    }
  /** The question belongs to a tool. Open it, and claim no answer here. */
  | { readonly kind: 'open-tool'; readonly routed: RoutedQuery }
  /** Naazhi cannot answer this. Say why, and never show another day or city instead. */
  | {
      readonly kind: 'no-answer';
      readonly routed: RoutedQuery;
      readonly reason: 'unknown-place' | 'invalid-date' | 'not-understood' | 'not-available';
    };

const TOOLS: ReadonlySet<RoutedQuery['intent']> = new Set<RoutedQuery['intent']>([
  'dasa-workbench',
  'jathagam',
  'porutham',
  'muhurtham',
  'naming',
  'kolam-guide',
  'live-sky',
]);

const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));

/** Answer a question from the calendar itself: one day, one city, and only what was asked. */
export function answerCalendarQuestion(
  question: string,
  { locale, city: home, now }: AnswerOptions,
): CalendarAnswer {
  const first = routeCalendarQuery(question, locale, localDay(now, home.timeZone));
  const city = OBSERVATORY_CITIES.find((c) => c.id === first.cityId) ?? home;
  const today = localDay(now, city.timeZone);
  const routed = routeCalendarQuery(question, locale, today);

  if (TOOLS.has(routed.intent)) return { kind: 'open-tool', routed };
  if (routed.unknownPlace) return { kind: 'no-answer', routed, reason: 'unknown-place' };
  if (routed.invalidDate) return { kind: 'no-answer', routed, reason: 'invalid-date' };
  if (routed.intent === 'unknown') return { kind: 'no-answer', routed, reason: 'not-understood' };

  const asked = routed.explicitDate ?? addDays(today, routed.dayOffset);
  try {
    const date = routed.observanceId ? findNextObservance(routed.observanceId, asked, city) : asked;
    if (!date) return { kind: 'no-answer', routed, reason: 'not-available' };
    const reading = CALENDAR_METHODS[DAYLIGHT_RULE.id].day(
      date,
      city.coords,
      undefined,
      city.timeZone,
    );
    const facts = buildDailyFactGraph(reading, city, routed.locale);
    const observance = reading.observances.find((o) => o.id === routed.observanceId);
    return {
      kind: 'answer',
      routed,
      city,
      date,
      facts,
      response: {
        tier: 'deterministic',
        text: writeAnswer(routed, facts, observance?.name[routed.locale] ?? null),
        citations: [facts.methodNote],
      },
    };
  } catch {
    // The Sun does not rise or set there on that day, or the date is out of range.
    return { kind: 'no-answer', routed, reason: 'not-available' };
  }
}

function writeAnswer(routed: RoutedQuery, facts: DailyFactGraph, observance: string | null) {
  const { locale, city, daylight } = facts;
  const ta = locale === 'ta';
  const when = formatDate(facts.civilDate, locale);
  const clock = (isoTime: string) => formatClock(isoTime, city.timeZone, locale);
  // Household times are already wall-clock times, written as 09:15.
  const wall = (time: string) => formatClock(`${facts.civilDate}T${time}:00Z`, 'UTC', locale);
  const rahu = `${clock(daylight.rahuKalam.startIso)} – ${clock(daylight.rahuKalam.endIso)}`;
  const good = facts.householdGoodTimes
    .filter((w) => w.kind === 'nallaNeram')
    .map((w) => `${wall(w.start)} – ${wall(w.end)}`)
    .join(', ');

  if (observance)
    return ta ? `${city.name}: ${observance}, ${when}.` : `${observance} in ${city.name}: ${when}.`;
  const lead = `${city.name}, ${when}`;
  const rahuText = ta ? `ராகு காலம் ${rahu}.` : `Rahu Kalam is ${rahu}.`;
  const goodText = good
    ? ta
      ? `நல்ல நேரம் ${good}.`
      : `Nalla Neram is ${good}.`
    : ta
      ? 'இந்த ஊருக்கு நல்ல நேரம் இல்லை.'
      : 'Nalla Neram is not listed for this city.';
  if (routed.intent === 'rahu-kalam') return `${lead}: ${rahuText}`;
  if (routed.intent === 'nalla-neram') return `${lead}: ${goodText}`;
  const thithi = ta ? `திதி ${facts.limbs.thithi}.` : `Thithi is ${facts.limbs.thithi}.`;
  return [`${lead}:`, rahuText, good ? goodText : '', thithi].filter(Boolean).join(' ');
}
