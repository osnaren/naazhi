import type { Localized } from '@naazhi/core';
import { DAYS } from './generated/days';
import type { Cutwork, DayArt, DaySound, RiverDrift, SpecialDay } from './types';

/** The facts a day is matched on. They come from the daily reading. */
export interface DayFacts {
  readonly civilDate: string;
  readonly weekday: number;
  readonly tamilMonth: string;
  readonly tamilDay: number;
  readonly observances: readonly string[];
}

/** Every special day that applies, joined into one look. */
export interface DayLook {
  /** Matching days, most important first. */
  readonly days: readonly SpecialDay[];
  readonly titles: readonly Localized[];
  readonly greeting: Localized | null;
  readonly notes: readonly Localized[];
  readonly paper: { readonly ground: string; readonly ink: string } | null;
  readonly cutwork: Cutwork;
  readonly river: {
    readonly mist: number;
    readonly drift: RiverDrift;
    readonly lamps: number;
  };
  readonly art: readonly DayArt[];
  readonly sound: DaySound;
  readonly sections: { readonly first: readonly string[]; readonly hide: readonly string[] };
}

export function matchesDay({ match }: SpecialDay, facts: DayFacts): boolean {
  return (
    (match.date === undefined || match.date === facts.civilDate) &&
    (match.weekday === undefined || match.weekday === facts.weekday) &&
    (match.observance === undefined || facts.observances.includes(match.observance)) &&
    (match.tamil === undefined ||
      (match.tamil.month === facts.tamilMonth &&
        (match.tamil.day === undefined || match.tamil.day === facts.tamilDay)))
  );
}

/**
 * Joins every special day that falls on one date. Pictures, notes and titles add up, so a wedding
 * on Ekadasi keeps both. For single choices such as the paper colour, the higher priority wins.
 */
export function dayLook(facts: DayFacts, all: readonly SpecialDay[] = DAYS): DayLook {
  const days = all
    .filter((d) => matchesDay(d, facts))
    .sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
  const first = <T>(read: (d: SpecialDay) => T | undefined): T | undefined =>
    days.map(read).find((v) => v !== undefined);
  return {
    days,
    titles: days.map((d) => d.title),
    greeting: first((d) => d.greeting) ?? null,
    notes: days.flatMap((d) => (d.note ? [d.note] : [])),
    paper: first((d) => d.paper) ?? null,
    cutwork: first((d) => d.cutwork) ?? 'kolam',
    river: {
      mist: first((d) => d.river?.mist) ?? 0.45,
      drift: first((d) => d.river?.drift) ?? 'none',
      lamps: first((d) => d.river?.lamps) ?? 60,
    },
    art: days.flatMap((d) => d.art ?? []),
    sound: first((d) => d.sound) ?? 'river',
    sections: {
      first: [...new Set(days.flatMap((d) => d.sections?.first ?? []))],
      hide: [...new Set(days.flatMap((d) => d.sections?.hide ?? []))],
    },
  };
}
