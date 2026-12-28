import type { HouseholdTimes } from '@naazhi/core';

export function householdText(
  rows: HouseholdTimes,
  field: 'nallaNeram' | 'gowriNallaNeram',
  unavailable: string,
) {
  return rows ? rows[field].map((w) => w.start + '–' + w.end).join(' · ') : unavailable;
}
