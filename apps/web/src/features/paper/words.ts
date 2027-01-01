import type { Locale } from '@naazhi/i18n';

/** Minutes after midnight in a time zone. */
export function minutesIn(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return get('hour') * 60 + get('minute');
}

/** How people name the hour: morning, noon, evening. English keeps AM and PM. */
export function partOfDay(minutes: number, locale: Locale): string {
  const h = minutes / 60;
  if (locale === 'en') return h < 12 ? 'AM' : 'PM';
  if (h < 3) return 'இரவு';
  if (h < 6) return 'அதிகாலை';
  if (h < 12) return 'காலை';
  if (h < 15) return 'மதியம்';
  if (h < 19) return 'மாலை';
  return 'இரவு';
}

export function clockOf(minutes: number): string {
  const h = Math.floor(minutes / 60) % 12 || 12;
  return `${h}:${String(minutes % 60).padStart(2, '0')}`;
}

export interface SpanWords {
  readonly from: string;
  readonly to: string;
  readonly fromPart: string;
  /** Empty when both ends share one part of the day. */
  readonly toPart: string;
  readonly text: string;
}

/** A window between two minutes of a day, each end with its part of the day where they differ. */
function between(a: number, b: number, locale: Locale): SpanWords {
  const fromPart = partOfDay(a, locale);
  const last = partOfDay(b, locale);
  const same = fromPart === last;
  const from = clockOf(a);
  const to = clockOf(b);
  const text =
    locale === 'ta'
      ? `${fromPart}\u00a0${from} – ${same ? '' : `${last}\u00a0`}${to}`
      : `${from}${same ? '' : ` ${fromPart}`} – ${to} ${last}`;
  return { from, to, fromPart, toPart: same ? '' : last, text };
}

export const spanWords = (start: Date, end: Date, timeZone: string, locale: Locale): SpanWords =>
  between(minutesIn(start, timeZone), minutesIn(end, timeZone), locale);

/** The same words for a printed table's clock times, such as 07:45 to 08:45. */
export function householdWords(start: string, end: string, locale: Locale): string {
  const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  return between(minutes(start), minutes(end), locale).text;
}

export function timeWords(at: Date, timeZone: string, locale: Locale): string {
  const m = minutesIn(at, timeZone);
  const part = partOfDay(m, locale);
  const words = locale === 'ta' ? `${part}\u00a0${clockOf(m)}` : `${clockOf(m)}\u00a0${part}`;
  // Where clocks go back in autumn one hour comes twice, so there the offset is said too.
  const hour = 3_600_000;
  const twice =
    /London|New_York/.test(timeZone) &&
    [-hour, hour].some((d) => minutesIn(new Date(+at + d), timeZone) === m);
  if (!twice) return words;
  const offset = new Intl.DateTimeFormat('en-GB', { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find((x) => x.type === 'timeZoneName')!.value;
  return `${words} (${offset})`;
}

/** Whole minutes, rounded up, so a countdown never says 0 while the window is still open. */
export function durationWords(ms: number, locale: Locale): string {
  const total = Math.max(1, Math.ceil(ms / 60_000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  // A number never leaves its unit at the end of a line.
  const hours = locale === 'ta' ? `${h}\u00a0மணி` : `${h}\u00a0hr`;
  const minutes = locale === 'ta' ? `${m}\u00a0நிமிடம்` : `${m}\u00a0min`;
  if (!h) return minutes;
  // "மணி நேரம்" is a length of time, "மணி" alone is a clock hour.
  if (!m) return locale === 'ta' ? `${h}\u00a0மணி\u00a0நேரம்` : hours;
  return `${hours} ${minutes}`;
}

export function dateWords(
  date: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    ...options,
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00Z`));
}

/** How far a date is from today: tomorrow, in 5 days, 3 days ago. Null once counting days stops helping. */
export function awayWords(date: string, today: string, locale: Locale): string | null {
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  if (Math.abs(days) > 60) return null;
  return new Intl.RelativeTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    numeric: 'auto',
  }).format(days, 'day');
}
