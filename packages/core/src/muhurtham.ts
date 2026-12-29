// cspell:words muhurtham
import { Body, Observer, SearchHourAngle } from 'astronomy-engine';
import { lagnamNavamsaTimeline, lagnamTimeline, panchangamTimeline } from './ephemeris';
import { RASI_IDS, type RasiId } from './ids';
import type { CalendarPlace } from './calendar-range';
import { daylightKalams, type DaylightField } from './panchangam';
import { eligibleWindows, type InstantWindow } from './timing-windows';

const LIMB_COUNTS = { thithi: 30, nakshatram: 27, yogam: 27, karanam: 60 } as const;
type Limb = keyof typeof LIMB_COUNTS;
const LIMBS = Object.keys(LIMB_COUNTS) as Limb[];

export interface TimingProfile {
  /** A profile name and source chosen by the caller. */
  readonly id: string;
  readonly source: string;
  readonly period: 'daylight' | 'sunrise-day' | 'forenoon';
  readonly weekdays?: readonly number[];
  readonly allow?: Readonly<Partial<Record<Limb, readonly number[]>>>;
  readonly allowLagnam?: readonly RasiId[];
  /** These sign and division pairs are additional allowed ascendants. */
  readonly allowLagnamNavamsa?: readonly { readonly rasi: RasiId; readonly navamsa: RasiId }[];
  readonly excludeKalams?: readonly DaylightField[];
  readonly minDurationMs?: number;
}

/** Compute candidate intervals for a supplied, explicit procedure. */
export function muhurthamCandidates(
  civilDate: string,
  place: CalendarPlace,
  profile: TimingProfile,
  extraExclusions: readonly InstantWindow[] = [],
) {
  if (!profile.id.trim() || !profile.source.trim())
    throw new RangeError('A timing profile needs a source and an ID');
  if (
    profile.period !== 'daylight' &&
    profile.period !== 'sunrise-day' &&
    profile.period !== 'forenoon'
  ) {
    throw new RangeError('Invalid timing period');
  }
  if (profile.weekdays?.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
    throw new RangeError('Invalid weekday in timing profile');
  }
  const timeline = panchangamTimeline(civilDate, place);
  const kalams = daylightKalams(timeline.start, timeline.sunset, timeline.weekday);
  const requireAny: InstantWindow[][] = LIMBS.flatMap((limb) => {
    const allowed = profile.allow?.[limb];
    if (!allowed) return [];
    if (
      allowed.some((index) => !Number.isInteger(index) || index < 0 || index >= LIMB_COUNTS[limb])
    ) {
      throw new RangeError('Invalid limb index in timing profile');
    }
    return [timeline[limb].filter((interval) => allowed.includes(interval.index))];
  });
  const end =
    profile.period === 'forenoon'
      ? SearchHourAngle(
          Body.Sun,
          new Observer(place.coords.lat, place.coords.lon, 0),
          0,
          timeline.start,
        ).time.date
      : profile.period === 'daylight'
        ? timeline.sunset
        : timeline.end;
  if (profile.period === 'forenoon' && !(end > timeline.start && end < timeline.sunset)) {
    throw new RangeError('Solar noon is outside the available daylight interval');
  }
  if (profile.allowLagnam || profile.allowLagnamNavamsa) {
    const allowed = profile.allowLagnam ?? [];
    if (allowed.some((rasi) => !RASI_IDS.includes(rasi)))
      throw new RangeError('Invalid Lagnam in timing profile');
    const allowedPairs = profile.allowLagnamNavamsa;
    if (
      allowedPairs?.some(
        ({ rasi, navamsa }) => !RASI_IDS.includes(rasi) || !RASI_IDS.includes(navamsa),
      )
    ) {
      throw new RangeError('Invalid Lagnam Navamsa in timing profile');
    }
    requireAny.push(
      allowedPairs
        ? lagnamNavamsaTimeline(timeline.start, end, place.coords).filter(
            (window) =>
              allowed.includes(window.rasi) ||
              allowedPairs.some(
                ({ rasi, navamsa }) => rasi === window.rasi && navamsa === window.navamsa,
              ),
          )
        : lagnamTimeline(timeline.start, end, place.coords).filter((window) =>
            allowed.includes(window.rasi),
          ),
    );
  }
  if (profile.weekdays && !profile.weekdays.includes(timeline.weekday)) requireAny.push([]);
  const windows = eligibleWindows({
    within: {
      start: timeline.start,
      end,
    },
    requireAny,
    exclude: [...(profile.excludeKalams ?? []).map((field) => kalams[field]), ...extraExclusions],
    minDurationMs: profile.minDurationMs,
  });
  return {
    civilDate,
    timeZone: place.timeZone,
    profile: profile.id,
    source: profile.source,
    windows,
  };
}
