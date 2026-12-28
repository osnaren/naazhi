import { describe, expect, it } from 'vitest';
import { lunarTableInput, meshaIngress } from '../vakya-arithmetic';
import { addDays, computeDailyPanchangam, computeVakyaDate, householdTimes } from '../index';

describe('Sringeri Tamil solar dates', () => {
  it('reproduces the published solar and lunar arithmetic checkpoints', () => {
    expect(meshaIngress(2007)).toEqual({ day: '2007-04-14', ticks: 2775 });
    expect(meshaIngress(2026)).toEqual({ day: '2026-04-14', ticks: 1550 });
    expect(lunarTableInput('2007-05-01')).toEqual({
      kali: 1865756,
      quotients: [21, 1, 7],
      remainder: 193,
      dhruva: 157 * 3600 + 31 * 60 + 20,
    });
    expect(lunarTableInput('2026-12-28').kali).toBe(1872937);
  });
  it.each([
    [2024, [14, 14, 15, 17, 17, 17, 18, 16, 16, 14, 13, 15]],
    [2025, [14, 15, 15, 17, 17, 17, 18, 17, 16, 15, 13, 15]],
    [2026, [14, 15, 15, 17, 18, 18, 18, 17, 16, 15, 13, 15]],
  ] as const)('checks every printed month start in the %i edition', (year, starts) => {
    starts.forEach((d, i) => {
      const day = new Date(Date.UTC(year, 3 + i, d)).toISOString().slice(0, 10);
      expect(computeVakyaDate(day)).toMatchObject({ monthIndex: i, tamilDay: 1, startYear: year });
      if (day !== '2024-04-14')
        expect(computeVakyaDate(addDays(day, -1))!.tamilDay).toBeGreaterThanOrEqual(29);
    });
  });
  it('does not extrapolate an edition, substitute modern dates or accept rollover', () => {
    expect(computeVakyaDate('2024-04-13')).toBeNull();
    expect(computeVakyaDate('2027-04-14')).toBeNull();
    expect(() => computeVakyaDate('2026-02-29')).toThrow();
    expect(computeDailyPanchangam('2026-01-14').tamilDay).toBe(1);
    expect(computeVakyaDate('2026-01-14')!.tamilDay).toBe(30);
    expect(computeVakyaDate('2026-08-17')!.tamilDay).toBe(32);
  });
});

describe('fixed household tables in IST', () => {
  it.each([
    ['2026-04-14', '07:45 16:45', '10:45 19:30'],
    ['2026-04-15', '09:15 16:45', '10:45 18:30'],
    ['2026-04-16', '10:45 12:15', '18:30'],
    ['2026-04-17', '09:15 16:45', '12:15 18:30'],
    ['2026-04-18', '07:45 16:45', '10:45 21:30'],
    ['2026-04-19', '07:45 15:15', '10:45 13:30'],
    ['2026-04-20', '06:15 15:00', '09:15 19:30'],
  ])('checks both rows and their independent identities for %s', (day, normal, gowri) => {
    for (const date of [day, addDays(day, day === '2026-04-20' ? 252 : 259)]) {
      const rows = householdTimes(date, 'Asia/Kolkata')!;
      expect(rows.nallaNeram.map((w) => w.start).join(' ')).toBe(normal);
      expect(rows.gowriNallaNeram.map((w) => w.start).join(' ')).toBe(gowri);
      const all = [...rows.nallaNeram, ...rows.gowriNallaNeram];
      expect(new Set(all.map((w) => w.id)).size).toBe(all.length);
      for (const w of all)
        expect(Date.parse(date + 'T' + w.end + 'Z') - Date.parse(date + 'T' + w.start + 'Z')).toBe(
          3600000,
        );
    }
  });
  it('keeps Indian times out of other zones', () => {
    expect(householdTimes('2026-12-28', 'America/New_York')).toBeNull();
    expect(householdTimes('2026-12-28', 'Asia/Colombo')).toBeNull();
  });
});
