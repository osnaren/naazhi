import type { datedVimshottari, FixedDasaYear, GrahaId } from '@naazhi/core';
import type { DasaYearPreference } from '@/lib/settings/store';

/** How long a year of a dasa is. Almanacs differ, so the person's own choice is used everywhere. */
export const DASA_YEARS: Readonly<Record<DasaYearPreference, FixedDasaYear>> = {
  solar: { id: 'solar-365.25', days: 365.25 },
  gregorian: { id: 'gregorian-365.2425', days: 365.2425 },
  savana: { id: 'savana-360', days: 360 },
};

type Periods = ReturnType<typeof datedVimshottari>['periods'];

/** The dasa, bhukti and antharam that hold a moment, or null outside the 120 years. */
export function runningAt(periods: Periods, at: number) {
  const holds = (p: { start: Date; end: Date }) => +p.start <= at && at < +p.end;
  const mahaAt = periods.findIndex(holds);
  const maha = periods[mahaAt];
  if (!maha) return null;
  const bhuktiAt = Math.max(0, maha.bhukti.findIndex(holds));
  const bhukti = maha.bhukti[bhuktiAt]!;
  const antharamAt = Math.max(0, bhukti.antharam.findIndex(holds));
  return { mahaAt, bhuktiAt, antharamAt, maha, bhukti, antharam: bhukti.antharam[antharamAt]! };
}

const TIES: Readonly<Record<GrahaId, { friends: readonly GrahaId[]; foes: readonly GrahaId[] }>> = {
  suriyan: { friends: ['chandran', 'sevvai', 'guru'], foes: ['sukran', 'sani'] },
  chandran: { friends: ['suriyan', 'budhan'], foes: [] },
  sevvai: { friends: ['suriyan', 'chandran', 'guru'], foes: ['budhan'] },
  budhan: { friends: ['suriyan', 'sukran'], foes: ['chandran'] },
  guru: { friends: ['suriyan', 'chandran', 'sevvai'], foes: ['budhan', 'sukran'] },
  sukran: { friends: ['budhan', 'sani'], foes: ['suriyan', 'chandran'] },
  sani: { friends: ['budhan', 'sukran'], foes: ['suriyan', 'chandran', 'sevvai'] },
  rahu: { friends: ['sukran', 'sani', 'budhan'], foes: ['suriyan', 'chandran'] },
  kethu: { friends: ['sevvai', 'guru', 'sukran'], foes: ['suriyan', 'chandran'] },
};

/** How the first graha looks on the second, by the natural friendships of the grahas. */
export function relationBetween(a: GrahaId, b: GrahaId): 'same' | 'friend' | 'enemy' | 'neutral' {
  if (a === b) return 'same';
  if (TIES[a].friends.includes(b)) return 'friend';
  return TIES[a].foes.includes(b) ? 'enemy' : 'neutral';
}
