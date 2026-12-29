const HOUR_MS = 3_600_000;
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function zonedParts(instant: Date, timeZone: string) {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    // Coordinates and zone inputs can come from user-controlled endpoints.
    if (formatterCache.size >= 64) formatterCache.clear();
    formatterCache.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  const day = [part('year').padStart(4, '0'), part('month'), part('day')].join('-');
  const time = [part('hour'), part('minute'), part('second')].join(':');
  return { day, time };
}

/** Gregorian YYYY-MM-DD in the requested zone, without relying on locale punctuation. */
export function zonedCivilDate(instant: Date, timeZone: string): string {
  return zonedParts(instant, timeZone).day;
}

export type LocalTimeResolution =
  | { readonly kind: 'unique'; readonly instants: readonly [Date] }
  | { readonly kind: 'ambiguous'; readonly instants: readonly Date[] }
  | { readonly kind: 'nonexistent'; readonly instants: readonly [] };

/**
 * Resolve a minute- or second-precision wall time using the runtime's IANA time-zone data.
 * Sample surrounding offsets, then round-trip every candidate. Gaps and folds stay explicit.
 */
export function resolveLocalTime(day: string, time: string, timeZone: string): LocalTimeResolution {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day.startsWith('0000')) {
    throw new RangeError('Invalid civil date');
  }
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)) {
    throw new RangeError('Invalid local time');
  }
  const secondTime = time.length === 5 ? time + ':00' : time;
  const carrier = new Date(day + 'T' + secondTime + 'Z');
  if (!Number.isFinite(+carrier) || carrier.toISOString().slice(0, 10) !== day) {
    throw new RangeError('Invalid civil date');
  }
  const offsets = new Set<number>();
  for (let hours = -36; hours <= 36; hours += 3) {
    const sample = new Date(+carrier + hours * HOUR_MS);
    const parts = zonedParts(sample, timeZone);
    offsets.add(Date.parse(parts.day + 'T' + parts.time + 'Z') - +sample);
  }
  const instants = Array.from(offsets, (offset) => new Date(+carrier - offset))
    .filter((candidate) => {
      const parts = zonedParts(candidate, timeZone);
      return parts.day === day && parts.time === secondTime;
    })
    .sort((a, b) => +a - +b);
  if (!instants.length) return { kind: 'nonexistent', instants: [] };
  if (instants.length === 1) return { kind: 'unique', instants: [instants[0]!] };
  return { kind: 'ambiguous', instants };
}
