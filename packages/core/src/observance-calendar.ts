// cspell:words VCALENDAR VEVENT DTEND
import type { calendarRange } from './calendar-range';
import type { Locale } from './locales';
import { addDays } from './naazhigai';

type DrikRange = Extract<ReturnType<typeof calendarRange>, { method: 'thirukanitham' }>;

export interface ObservanceCalendarOptions {
  readonly locale: Locale;
  readonly observanceIds: readonly string[];
  readonly generatedAt: Date;
}

function escapeText(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/[,;]/g, '\\$&');
}

/** Fold RFC 5545 content lines at UTF-8 boundaries without platform-specific encoders. */
function foldLine(line: string): string {
  let result = '';
  let bytes = 0;
  for (const char of line) {
    const point = char.codePointAt(0)!;
    const size = point <= 0x7f ? 1 : point <= 0x7ff ? 2 : point <= 0xffff ? 3 : 4;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
}

/** Export chosen local observances as all-day civil dates in an iCalendar document. */
export function exportObservanceCalendar(
  range: DrikRange,
  options: ObservanceCalendarOptions,
): string {
  const stamp = options.generatedAt.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ids = new Set(options.observanceIds);
  const { coords, timeZone } = range.place;
  const placeKey = encodeURIComponent(`${coords.lat},${coords.lon},${timeZone}`);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Naazhi//Observances//EN',
    'CALSCALE:GREGORIAN',
  ];
  for (const day of range.days) {
    if (day.kind !== 'day') continue;
    for (const event of day.observances) {
      if (!ids.has(event.id)) continue;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${placeKey}-${day.date}-${event.id}@naazhi`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${day.date.replaceAll('-', '')}`,
        `DTEND;VALUE=DATE:${addDays(day.date, 1).replaceAll('-', '')}`,
        `SUMMARY:${escapeText(event.name[options.locale])}`,
        `DESCRIPTION:${escapeText(`${range.method} ${range.revision} | ${timeZone}`)}`,
        'END:VEVENT',
      );
    }
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
