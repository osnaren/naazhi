// cspell:words Kalaprakasika Muhurtham ayana uttarayana dakshinayana
import type { CalendarPlace } from './calendar-range';
import {
  computeDailyGrahaPositions,
  computeSiderealLagnam,
  siderealMoonLongitude,
  siderealSunLongitude,
} from './ephemeris';
import { NAKSHATRA_IDS, RASI_IDS, type NakshatraId, type RasiId } from './ids';
import { muhurthamCandidates, type TimingProfile } from './muhurtham';
import type { GeoCoords } from './naazhigai';
import { division } from './natal';
import { inclusiveStarCount } from './porutham';
import type { InstantWindow } from './timing-windows';

const starIndices = (stars: readonly NakshatraId[]) =>
  stars.map((star) => NAKSHATRA_IDS.indexOf(star));
const preferredTithis = [2, 3, 5, 7, 10, 11, 13];
const classicalWeekdays = [1, 3, 4, 5];
const classicalEdition =
  'https://www.astrojyoti.com/wp-content/uploads/2019/09/Kalaprakasika_text.pdf';
const movableSigns = ['mesham', 'kadagam', 'thulam', 'magaram'] as const;

export const CEREMONY_SCREENS = {
  wedding: {
    id: 'kalaprakasika-wedding-preferred-2',
    source: classicalEdition,
    period: 'sunrise-day',
    weekdays: classicalWeekdays,
    allow: {
      nakshatram: starIndices([
        'rohini',
        'mirugasirisham',
        'magam',
        'hastham',
        'revathi',
        'anusham',
        'moolam',
        'swathi',
        'uthiram',
        'uthiradam',
        'uthirattathi',
      ]),
      thithi: [
        ...preferredTithis.map((n) => n - 1),
        ...preferredTithis.filter((n) => n <= 8).map((n) => 14 + n),
      ],
    },
    allowLagnam: ['mithunam', 'kanni', 'thulam'],
  },
  'new-house-entry': {
    id: 'drik-new-house-nakshatra-1',
    source:
      'https://www.drikpanchang.com/panchang/nakshatra/auspicious-grihapravesh-nakshatra.html',
    period: 'sunrise-day',
    allow: {
      nakshatram: starIndices([
        'rohini',
        'mirugasirisham',
        'uthiram',
        'chithirai',
        'anusham',
        'uthiradam',
        'uthirattathi',
        'revathi',
      ]),
    },
  },
  'classical-house-opening': {
    id: 'kalaprakasika-house-opening-preferred-1',
    source: classicalEdition,
    period: 'forenoon',
    weekdays: classicalWeekdays,
    allow: {
      nakshatram: starIndices([
        'rohini',
        'mirugasirisham',
        'punarpoosam',
        'poosam',
        'uthiram',
        'hastham',
        'anusham',
        'uthiradam',
        'thiruvonam',
        'sadhayam',
        'uthirattathi',
        'revathi',
      ]),
      thithi: [1, 2, 4, 6, 9, 10, 12, 15, 16, 17, 19, 21, 24],
    },
    allowLagnam: ['rishabam', 'simmam', 'viruchigam', 'kumbam'],
    allowLagnamNavamsa: movableSigns.map((rasi) => ({ rasi, navamsa: 'rishabam' as const })),
  },
} as const satisfies Record<string, TimingProfile>;

type Ceremony = keyof typeof CEREMONY_SCREENS;

const PENDING_CHECKS: Record<Ceremony, readonly string[]> = {
  wedding: [
    'birth-chart-and-instant-birth-star-check',
    'instant-planetary-checks-and-season',
    'planetary-strength-and-exceptions',
  ],
  'new-house-entry': [
    'lunar-month-weekday-and-tithi',
    'house-entry-tradition-and-exceptions',
    'occupant-and-ascendant-constraints',
  ],
  'classical-house-opening': [
    'instant-planetary-checks',
    'occupant-chart-and-venus-direction',
    'planetary-strength-and-exceptions',
  ],
};

/** Local candidate windows for one published screen. Further ceremony checks are returned explicitly. */
export function ceremonyCandidates(
  ceremony: Ceremony,
  civilDate: string,
  place: CalendarPlace,
  extraExclusions: readonly InstantWindow[] = [],
) {
  if (!Object.hasOwn(CEREMONY_SCREENS, ceremony)) throw new RangeError('Unknown ceremony');
  return {
    kind: 'candidate-windows' as const,
    ceremony,
    ...muhurthamCandidates(civilDate, place, CEREMONY_SCREENS[ceremony], extraExclusions),
    pendingChecks: PENDING_CHECKS[ceremony],
  };
}

/** Chapter XIV's avoidance list for a supplied natal star and exact ceremony instant. */
export function classicalWeddingStarCheck(birthStar: NakshatraId, instant: Date) {
  const star = division(siderealMoonLongitude(instant)).star;
  const count = inclusiveStarCount(birthStar, star);
  return {
    source: classicalEdition,
    star,
    count,
    listedForAvoidance: [1, 3, 5, 7, 10, 19].includes(count),
  };
}

/** Facts at an exact instant under chapters XIV and XXVI using the local sidereal engine. */
export function classicalCeremonyChecksAt(
  ceremony: 'wedding' | 'classical-house-opening',
  instant: Date,
  coords: GeoCoords,
  brideMoonRasi?: RasiId,
) {
  if (
    (ceremony !== 'wedding' && ceremony !== 'classical-house-opening') ||
    !Number.isFinite(+instant) ||
    !(Math.abs(coords.lat) <= 60 && Math.abs(coords.lon) <= 180) ||
    (brideMoonRasi !== undefined && !RASI_IDS.includes(brideMoonRasi))
  ) {
    throw new RangeError('Invalid classical ceremony input');
  }
  const rising = computeSiderealLagnam(instant, coords);
  const number = ceremony === 'wedding' ? 7 : 8;
  const houseSign = RASI_IDS[(RASI_IDS.indexOf(rising) + number - 1) % 12]!;
  const positions = computeDailyGrahaPositions(instant);
  const occupants = positions.filter(({ rasi }) => rasi === houseSign).map(({ graha }) => graha);
  const jupiterRasi = positions.find(({ graha }) => graha === 'guru')!.rasi;
  const jupiterHouse =
    ceremony === 'wedding' && brideMoonRasi !== undefined
      ? ((RASI_IDS.indexOf(jupiterRasi) - RASI_IDS.indexOf(brideMoonRasi) + 12) % 12) + 1
      : null;
  const sun = siderealSunLongitude(instant);
  return {
    ceremony,
    source: classicalEdition,
    rising,
    house: { number, rasi: houseSign, vacant: occupants.length === 0, occupants },
    ayana: ceremony === 'wedding' ? (sun >= 270 || sun < 90 ? 'uttarayana' : 'dakshinayana') : null,
    jupiterRasi,
    jupiterFromBrideMoon:
      jupiterHouse === null
        ? null
        : { house: jupiterHouse, preferred: ![1, 3, 4, 6, 8, 10, 12].includes(jupiterHouse) },
  };
}
