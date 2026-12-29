import { computeDailyPanchangam } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import { DAYS, dayLook, type DayFacts } from '..';

const plain: DayFacts = {
  civilDate: '2026-12-29',
  weekday: 2,
  tamilMonth: 'margazhi',
  tamilDay: 14,
  observances: ['sashti'],
};

function factsFor(date: string): DayFacts {
  const p = computeDailyPanchangam(date);
  return {
    civilDate: p.civilDate,
    weekday: p.kalams.weekday,
    tamilMonth: p.tamilMonth.id,
    tamilDay: p.tamilDay,
    observances: p.observances.map((o) => o.id),
  };
}

describe('dayLook', () => {
  it('gives an ordinary day the ordinary look', () => {
    expect(dayLook(plain)).toMatchObject({
      days: [],
      titles: [],
      paper: null,
      cutwork: 'kolam',
      sound: 'river',
      river: { drift: 'none', lamps: 60 },
    });
  });

  it('finds Thai Pongal from the Tamil date', () => {
    const look = dayLook(factsFor('2027-01-15'));
    expect(look.days.map((d) => d.id)).toEqual(['thai-pongal']);
    expect(look.paper).not.toBeNull();
  });

  it('keeps both days when a muhurtham falls on Ekadasi', () => {
    const look = dayLook(factsFor('2027-03-04'));
    expect(look.days.map((d) => d.id)).toEqual(['muhurtham-2027-03-04', 'ekadasi']);
    expect(look.cutwork).toBe('thoranam');
    expect(look.notes).toHaveLength(2);
  });

  it('needs every condition of a match', () => {
    const day = { ...DAYS[0]!, id: 'x', match: { observance: 'ekadasi', weekday: 4 } };
    expect(dayLook({ ...plain, observances: ['ekadasi'] }, [day]).days).toHaveLength(0);
    expect(dayLook({ ...plain, weekday: 4, observances: ['ekadasi'] }, [day]).days).toHaveLength(1);
  });
});
