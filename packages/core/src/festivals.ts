import { SearchMoonPhase } from 'astronomy-engine';
import type { CalendarPlace } from './calendar-range';
import {
  siderealSunLongitude,
  starIndexAt,
  thithiIndexAt,
  type SpecialObservance,
} from './ephemeris';
import type { Localized } from './locales';
import { addDays, solarEvents } from './naazhigai';
import { isMoonDay, monthlyFasts } from './observances';
// cspell:words Jayanthi Vijayadasami Uthiram

/**
 * The yearly festivals that move with the Moon, each found by the rule it is kept by.
 *
 * The rules are checked against the public holidays of the Tamil Nadu government and, for the
 * years it has not named yet, against published Tamil calendars. Where almanacs disagree, the
 * government's date decides. Like every observance, a festival is found for the chosen place.
 */

interface Daylight {
  readonly sunrise: Date;
  readonly sunset: Date;
}

/** The moment of the day at which a festival looks at the sky. */
type Moment = 'sunrise' | 'midday' | 'afternoon' | 'dusk' | 'midnight';

interface Festival {
  readonly id: string;
  readonly name: Localized;
}

/** A thithi (0 to 29) of one lunar month, named by the rasi of the Sun at the month's new moon. */
interface ThithiFestival extends Festival {
  readonly at: Moment;
  readonly thithi: number;
  readonly sunAtNewMoon: number;
  /** Kept on the day after the thithi's day. */
  readonly dayAfter?: true;
}

/** A star (0 to 26) beside the full moon of a Tamil month (0 is Chithirai). */
interface StarFestival extends Festival {
  /** The star's day, or the evening it is lit in. */
  readonly at: 'sunrise' | 'dusk';
  readonly star: number;
  readonly tamilMonth: number;
}

const NAVAMI = { at: 'afternoon', thithi: 8, sunAtNewMoon: 5 } as const;

const BY_THITHI: readonly ThithiFestival[] = [
  {
    id: 'mahashivaratri',
    name: { en: 'Mahashivaratri', ta: 'மகாசிவராத்திரி' },
    at: 'midnight',
    thithi: 28,
    sunAtNewMoon: 9,
  },
  {
    id: 'krishna-jayanthi',
    name: { en: 'Krishna Jayanthi', ta: 'கிருஷ்ண ஜெயந்தி' },
    at: 'dusk',
    thithi: 22,
    sunAtNewMoon: 3,
  },
  {
    id: 'vinayagar-chaturthi',
    name: { en: 'Vinayagar Chaturthi', ta: 'விநாயகர் சதுர்த்தி' },
    at: 'midday',
    thithi: 3,
    sunAtNewMoon: 4,
  },
  { id: 'ayudha-pooja', name: { en: 'Ayudha Pooja', ta: 'ஆயுத பூஜை' }, ...NAVAMI },
  {
    id: 'vijayadasami',
    name: { en: 'Vijayadasami', ta: 'விஜயதசமி' },
    ...NAVAMI,
    dayAfter: true,
  },
  {
    id: 'deepavali',
    name: { en: 'Deepavali', ta: 'தீபாவளி' },
    at: 'sunrise',
    thithi: 28,
    sunAtNewMoon: 5,
  },
];

const BY_STAR: readonly StarFestival[] = [
  {
    id: 'thai-poosam',
    name: { en: 'Thai Poosam', ta: 'தைப்பூசம்' },
    at: 'sunrise',
    star: 7,
    tamilMonth: 9,
  },
  {
    id: 'panguni-uthiram',
    name: { en: 'Panguni Uthiram', ta: 'பங்குனி உத்திரம்' },
    at: 'sunrise',
    star: 11,
    tamilMonth: 11,
  },
  {
    id: 'karthigai-deepam',
    name: { en: 'Karthigai Deepam', ta: 'திருக்கார்த்திகை தீபம்' },
    at: 'dusk',
    star: 2,
    tamilMonth: 7,
  },
];

const VAIKUNTA_EKADASI: Festival = {
  id: 'vaikunta-ekadasi',
  name: { en: 'Vaikunta Ekadasi', ta: 'வைகுண்ட ஏகாதசி' },
};
const MARGAZHI = 8;
const POURNAMI = 14;

const DAY_MS = 86_400_000;
const LUNAR_MONTH_DAYS = 29.530588;
/** Lamps are lit a little after the Sun has gone. */
const DUSK_MS = 30 * 60_000;

const sunRasi = (date: Date) => Math.floor(siderealSunLongitude(date) / 30) % 12;

/** Rasi of the Sun at the new moon that began this lunar month, or null in an extra month. */
function lunarMonthAt(ms: number, thithi: number): number | null {
  const from = new Date(ms - ((thithi / 30) * LUNAR_MONTH_DAYS + 3) * DAY_MS);
  const opening = SearchMoonPhase(0, from, 10)?.date;
  const closing = opening && SearchMoonPhase(0, new Date(+opening + 25 * DAY_MS), 10)?.date;
  if (!closing) return null;
  const began = sunRasi(opening);
  return began === sunRasi(closing) ? null : began;
}

/** Tamil month of the full moon within six days of this moment. */
function fullMoonMonthNear(ms: number): number | null {
  const full = SearchMoonPhase(180, new Date(ms - 6 * DAY_MS), 12)?.date;
  return full ? sunRasi(full) : null;
}

export interface FestivalSky {
  /** Sunrise and sunset of this day (0) and the days around it. Null where the Sun does not rise. */
  readonly day: (offset: number) => Daylight | null;
  /** 0 is Chithirai and 11 is Panguni. */
  readonly tamilMonth: number;
  /** Whether the monthly Ekadasi fast of the waxing Moon falls on this day. */
  readonly waxingEkadasi: boolean;
  readonly thithiAt: (ms: number) => number;
  readonly starAt: (ms: number) => number;
}

/** The festivals that the Sun and the Moon give this day. */
export function festivalsOn(sky: FestivalSky): SpecialObservance[] {
  const { day, tamilMonth, thithiAt, starAt } = sky;

  function moment(at: Moment, offset: number): number | null {
    const light = day(offset);
    if (!light) return null;
    const rise = +light.sunrise;
    const set = +light.sunset;
    if (at === 'sunrise') return rise;
    if (at === 'midday') return (rise + set) / 2;
    if (at === 'afternoon') return rise + (set - rise) * 0.6;
    if (at === 'dusk') return set + DUSK_MS;
    const next = day(offset + 1);
    return next && (set + +next.sunrise) / 2;
  }

  function onThithi({ at, thithi, sunAtNewMoon, dayAfter }: ThithiFestival): boolean {
    // The Sun is still in the rasi of the new moon, or in the next one.
    if ((tamilMonth - sunAtNewMoon + 12) % 12 > 1) return false;
    const offset = dayAfter ? -1 : 0;
    const now = moment(at, offset);
    if (now === null) return false;
    const today = thithiAt(now);
    if (today !== thithi && today !== thithi - 1) return false;
    const before = moment(at, offset - 1);
    const after = moment(at, offset + 1);
    if (before === null || after === null) return false;
    return (
      isMoonDay(thithi, thithiAt(before), today, thithiAt(after)) &&
      lunarMonthAt(now, today) === sunAtNewMoon
    );
  }

  /** The day a star is counted for, before asking whether its full moon is the right one. */
  function onStar({ at, star }: StarFestival): boolean {
    const starOn = (offset: number) => {
      const ms = moment(at, offset);
      return ms === null ? null : starAt(ms);
    };
    const before = (star + 26) % 27;
    const today = starOn(0);
    if (at === 'dusk') {
      if (today === star) return starOn(-1) !== star;
      // A short star can come and go between two evenings. Its lamps are lit on the second.
      return today === (star + 1) % 27 && starOn(-1) === before;
    }
    // When the star joins a sunrise full moon by daylight, the festival stays on that day.
    const joinsFullMoon = (offset: number) => {
      const light = day(offset);
      return (
        light !== null &&
        thithiAt(+light.sunrise) === POURNAMI &&
        starAt(+light.sunrise) === before &&
        starAt(+light.sunset) === star
      );
    };
    if (today === star) return starOn(-1) !== star && !joinsFullMoon(-1);
    if (today !== before) return false;
    return joinsFullMoon(0) || starOn(1) === (star + 1) % 27;
  }

  const found: SpecialObservance[] = [];
  const keep = ({ id, name }: Festival) => found.push({ id, name, kind: 'festival' });
  for (const festival of BY_THITHI) if (onThithi(festival)) keep(festival);
  for (const festival of BY_STAR) {
    if (tamilMonth !== festival.tamilMonth || !onStar(festival)) continue;
    if (fullMoonMonthNear(moment(festival.at, 0)!) === festival.tamilMonth) keep(festival);
  }
  if (sky.waxingEkadasi && tamilMonth === MARGAZHI) keep(VAIKUNTA_EKADASI);
  return found;
}

/** The first day from `from` onwards that holds one of these festivals, within about a year. */
export function nextFestival(id: string, from: string, place: CalendarPlace): string | null {
  const known = new Map<string, Daylight | null>();
  const light = (date: string) => {
    let found = known.get(date);
    if (found === undefined) {
      found = solarEvents(date, place.coords, place.timeZone);
      known.set(date, found);
    }
    return found;
  };
  // Two Vaikunta Ekadasi days can be 13 lunar months apart, and a year can pass without one.
  for (let ahead = 0; ahead <= 400; ahead++) {
    const date = addDays(from, ahead);
    const day = (offset: number) => light(addDays(date, offset));
    const today = day(0);
    const tomorrow = day(1);
    if (!today || !tomorrow) continue;
    const tamilMonth = sunRasi(today.sunset);
    const waxing = tamilMonth === MARGAZHI && thithiIndexAt(+today.sunrise) < 15;
    const fasts = waxing
      ? monthlyFasts(
          today,
          tomorrow,
          () => day(-1),
          () => day(2),
          place.coords,
          thithiIndexAt,
        )
      : [];
    const festivals = festivalsOn({
      day,
      tamilMonth,
      waxingEkadasi: fasts.some((fast) => fast.id === 'ekadasi'),
      thithiAt: thithiIndexAt,
      starAt: starIndexAt,
    });
    if (festivals.some((festival) => festival.id === id)) return date;
  }
  return null;
}
