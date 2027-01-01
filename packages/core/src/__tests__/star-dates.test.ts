import { describe, expect, it } from 'vitest';
import {
  addDays,
  CHENNAI_COORDS,
  computeDailyPanchangam,
  NAKSHATRA_IDS,
  NAKSHATRA_NAMES,
  TAMIL_MONTHS,
  yearlyDays,
  type YearlyDay,
  type YearlyMark,
} from '..';

const CHENNAI = { coords: CHENNAI_COORDS, timeZone: 'Asia/Kolkata' };
const take = (mark: YearlyMark, from: string, count: number): YearlyDay[] => {
  const found: YearlyDay[] = [];
  for (const day of yearlyDays(mark, from, CHENNAI)) {
    found.push(day);
    if (found.length === count) break;
  }
  return found;
};

describe('yearly star and thithi days', () => {
  it('finds a star in every Tamil month of every year', () => {
    for (let tamilMonth = 0; tamilMonth < 12; tamilMonth++) {
      for (const index of [0, 13, 26]) {
        const days = take({ kind: 'star', index, tamilMonth }, '2027-01-01', 12);
        const gaps = days.slice(1).map((d, i) => Date.parse(d.date) - Date.parse(days[i]!.date));
        // Thirteen lunar turns and a few days is the longest a family should ever wait.
        expect(Math.max(...gaps) / 86_400_000).toBeLessThan(400);
      }
    }
  });

  it('agrees with the daily reading', () => {
    const marks: readonly YearlyMark[] = [
      { kind: 'star', index: 7, tamilMonth: 8 },
      { kind: 'thithi', index: 29, tamilMonth: 3 },
      { kind: 'thithi', index: 10, tamilMonth: 8 },
    ];
    for (const mark of marks) {
      for (const day of take(mark, '2027-01-01', 8)) {
        const reading = computeDailyPanchangam(day.date);
        expect(reading.tamilMonth.id).toBe(TAMIL_MONTHS[mark.tamilMonth]!.id);
        expect(reading.tamilDay).toBe(day.tamilDay);
        const index = mark.kind === 'star' ? reading.nakshatram.index : reading.thithi.index;
        const size = mark.kind === 'star' ? 27 : 30;
        expect(index).toBe(day.betweenSunrises ? (mark.index + size - 1) % size : mark.index);
      }
    }
  });

  it('keeps the January days of Margazhi', () => {
    // Margazhi runs from the middle of December to the middle of January.
    const january = new Set<number>();
    for (let index = 0; index < 27; index++) {
      const [first] = take({ kind: 'star', index, tamilMonth: 8 }, '2027-01-01', 1);
      if (first!.date < '2027-01-15') january.add(index);
    }
    expect(january.size).toBeGreaterThanOrEqual(13);
  });

  it('keeps a thithi that no sunrise shows', () => {
    const skipped = [];
    for (let index = 0; index < 30; index++) {
      skipped.push(
        ...take({ kind: 'thithi', index, tamilMonth: 1 }, '2027-01-01', 6).filter(
          (d) => d.betweenSunrises,
        ),
      );
    }
    expect(skipped.length).toBeGreaterThan(0);
    for (const { date } of skipped) {
      const [now, next] = [date, addDays(date, 1)].map(
        (d) => computeDailyPanchangam(d).thithi.index,
      );
      expect((next! - now! + 30) % 30).toBe(2);
    }
  });

  it('refuses a star or month that does not exist', () => {
    expect(() => take({ kind: 'star', index: 27, tamilMonth: 0 }, '2027-01-01', 1)).toThrow(
      RangeError,
    );
    expect(() => take({ kind: 'thithi', index: 0, tamilMonth: 12 }, '2027-01-01', 1)).toThrow(
      RangeError,
    );
  });
});

describe('star names', () => {
  it('names every star in both languages, in the daily reading too', () => {
    expect(Object.keys(NAKSHATRA_NAMES)).toEqual([...NAKSHATRA_IDS]);
    const { nakshatram } = computeDailyPanchangam('2027-01-22');
    expect(nakshatram.name).toEqual(NAKSHATRA_NAMES[nakshatram.id]);
    expect(nakshatram.nextName).toEqual({ en: 'Poosam', ta: 'பூசம்' });
  });
});
