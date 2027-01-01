import type { CalendarPlace } from './calendar-range';
import { siderealSunLongitude, starIndexAt, thithiIndexAt } from './ephemeris';
import { addDays, solarEvents } from './naazhigai';

/** What comes round each year: a star (0 to 26) or a thithi (0 to 29) of a Tamil month. */
export interface YearlyMark {
  readonly kind: 'star' | 'thithi';
  readonly index: number;
  /** 0 is Chithirai and 11 is Panguni. */
  readonly tamilMonth: number;
}

export interface YearlyDay {
  readonly date: string;
  readonly tamilDay: number;
  /** It began after this sunrise and ended before the next, so no sunrise shows it. */
  readonly betweenSunrises: boolean;
}

/**
 * Every day from `from` onwards, year by year, on which a star or thithi falls in its Tamil month.
 *
 * It walks the whole Tamil month, which can start in one civil year and end in the next, and reads
 * only the Sun and the Moon, so a caller can look many years ahead. Stop when there is enough.
 */
export function* yearlyDays(
  { kind, index, tamilMonth }: YearlyMark,
  from: string,
  place: CalendarPlace,
  years = 100,
): Generator<YearlyDay, void, undefined> {
  const size = kind === 'star' ? 27 : 30;
  if (!(Number.isInteger(index) && index >= 0 && index < size))
    throw new RangeError(`A ${kind} is a whole number from 0 to ${size - 1}`);
  if (!(Number.isInteger(tamilMonth) && tamilMonth >= 0 && tamilMonth < 12))
    throw new RangeError('A Tamil month is a whole number from 0 to 11');
  const limbAt = kind === 'star' ? starIndexAt : thithiIndexAt;
  const events = (date: string) => solarEvents(date, place.coords, place.timeZone);

  // Chithirai begins in the middle of April, and each month after it in the next civil month.
  const civilMonth = String(((tamilMonth + 3) % 12) + 1).padStart(2, '0');
  // A month that began last year, such as Margazhi, may still be running.
  const firstYear = Number(from.slice(0, 4)) - 1;
  for (let year = firstYear; year <= firstYear + years; year++) {
    let tamilDay = 0;
    for (let i = 0; i < 40; i++) {
      const date = addDays(`${year}-${civilMonth}-10`, i);
      const today = events(date);
      if (!today) continue;
      // A Tamil month begins on the day whose sunset finds the Sun in the new rasi.
      if (Math.floor(siderealSunLongitude(today.sunset) / 30) !== tamilMonth) {
        if (tamilDay > 0) break;
        continue;
      }
      tamilDay++;
      if (date < from) continue;
      const now = limbAt(+today.sunrise);
      if (now === index) {
        yield { date, tamilDay, betweenSunrises: false };
        continue;
      }
      if ((now + 1) % size !== index) continue;
      const tomorrow = events(addDays(date, 1));
      if (tomorrow && limbAt(+tomorrow.sunrise) === (index + 1) % size)
        yield { date, tamilDay, betweenSunrises: true };
    }
  }
}
