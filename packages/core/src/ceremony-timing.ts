// cspell:words Kalaprakasika Muhurtham
import type { CalendarPlace } from './calendar-range';
import { NAKSHATRA_IDS, type NakshatraId } from './ids';
import { muhurthamCandidates, type TimingProfile } from './muhurtham';
import type { InstantWindow } from './timing-windows';

const starIndices = (stars: readonly NakshatraId[]) =>
  stars.map((star) => NAKSHATRA_IDS.indexOf(star));
const preferredTithis = [2, 3, 5, 7, 10, 11, 13];

export const CEREMONY_SCREENS = {
  wedding: {
    id: 'kalaprakasika-wedding-preferred-1',
    source: 'https://astrokendra.app/library/kalaprakashika/chapter-8',
    period: 'sunrise-day',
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
} as const satisfies Record<string, TimingProfile>;

type Ceremony = keyof typeof CEREMONY_SCREENS;

const PENDING_CHECKS: Record<Ceremony, readonly string[]> = {
  wedding: [
    'season-and-solar-month',
    'birth-chart-and-birth-star',
    'planetary-house-dignity-and-exceptions',
  ],
  'new-house-entry': [
    'lunar-month-weekday-and-tithi',
    'house-entry-tradition-and-exceptions',
    'occupant-and-ascendant-constraints',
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
