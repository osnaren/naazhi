import type { Locale } from '@naazhi/i18n';
export function fmtTime(date: Date, timeZone: string, locale: Locale): string {
  // The supported DST zones repeat one hour during the autumn rollback.
  // Add offsets only to the ambiguous hour, including night schedules.
  let repeated = false;
  if (timeZone === 'Europe/London' || timeZone === 'America/New_York') {
    const wall = new Intl.DateTimeFormat('sv-SE', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    });
    const value = wall.format(date);
    repeated = [-1, 1].some((delta) => wall.format(new Date(+date + delta * 3600000)) === value);
  }
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    ...(repeated ? { timeZoneName: 'shortOffset' as const } : {}),
    timeZone,
  }).format(date);
}
