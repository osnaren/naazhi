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

/** Published dates, so a day file can never be its own evidence. */
const PUBLISHED = [
  // Tamil Nadu Government Gazette 437, public holidays for 2027
  ['2027-01-15', 'thai-pongal'],
  ['2027-01-22', 'thai-poosam'],
  ['2027-04-14', 'tamil-puthandu'],
  ['2027-08-25', 'krishna-jayanthi'],
  ['2027-09-04', 'vinayagar-chaturthi'],
  ['2027-10-08', 'ayudha-pooja'],
  ['2027-10-09', 'vijayadasami'],
  ['2027-10-28', 'deepavali'],
  // Published Tamil calendars for Chennai
  ['2027-03-06', 'mahashivaratri'],
  ['2027-03-22', 'panguni-uthiram'],
  ['2027-12-11', 'karthigai-deepam'],
  ['2028-01-08', 'vaikunta-ekadasi'],
  ['2028-10-17', 'deepavali'],
  ['2028-12-01', 'karthigai-deepam'],
] as const;

describe('special days', () => {
  it.each(PUBLISHED)('puts %s on the published day of %s', (date, id) => {
    expect(dayLook(factsFor(date)).days.map((d) => d.id)).toContain(id);
  });

  it('leaves no festival tied to a single year', () => {
    const dated = DAYS.filter((d) => d.match.date !== undefined).map((d) => d.id);
    expect(dated).toEqual(['muhurtham-2027-03-04']);
  });
});

describe('dayLook', () => {
  it('gives an ordinary day the ordinary look', () => {
    expect(dayLook(plain)).toMatchObject({
      days: [],
      titles: [],
      paper: null,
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
    expect(look.notes).toHaveLength(2);
  });

  it('needs every condition of a match', () => {
    const day = { ...DAYS[0]!, id: 'x', match: { observance: 'ekadasi', weekday: 4 } };
    expect(dayLook({ ...plain, observances: ['ekadasi'] }, [day]).days).toHaveLength(0);
    expect(dayLook({ ...plain, weekday: 4, observances: ['ekadasi'] }, [day]).days).toHaveLength(1);
  });
});
