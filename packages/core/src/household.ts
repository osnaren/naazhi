import { addDays } from './naazhigai';

export const HOUSEHOLD_RULE = {
  id: 'ist-weekday-1',
  source: 'https://astrotamil.in/nalla-neram/',
  timeZone: 'Asia/Kolkata',
  reviewed: '2026-12-28',
} as const;

// Sunday first, in quarter-hours from civil midnight. These independent
// weekday tables do not depend on sunrise, the lunar model or Gowri eighths.
const ordinary = [
  [31, 61],
  [25, 60],
  [31, 67],
  [37, 67],
  [43, 49],
  [37, 67],
  [31, 67],
] as const;
const gowri = [[43, 54], [37, 78], [43, 78], [43, 74], [74], [49, 74], [43, 86]] as const;

function clock(minutes: number) {
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  );
}

export function householdTimes(day: string, timeZone: string) {
  if (timeZone !== HOUSEHOLD_RULE.timeZone) return null;
  const weekday = new Date(addDays(day, 0) + 'T00:00Z').getUTCDay();
  function windows(row: 'ordinary' | 'gowri', starts: readonly number[]) {
    return starts.map((quarter, index) => {
      const startMin = quarter * 15;
      const endMin = startMin + 60;
      return {
        id: [HOUSEHOLD_RULE.id, day, row, index + 1].join('/'),
        startMin,
        endMin,
        start: clock(startMin),
        end: clock(endMin),
      };
    });
  }
  return {
    rule: HOUSEHOLD_RULE,
    nallaNeram: windows('ordinary', ordinary[weekday]!),
    gowriNallaNeram: windows('gowri', gowri[weekday]!),
  };
}

export type HouseholdTimes = ReturnType<typeof householdTimes>;
