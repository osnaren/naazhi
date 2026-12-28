import { describe, expect, it } from 'vitest';
import { computeDailyPanchangam, computeGowriPanchangam } from '../ephemeris';

// Chennai, IST. See docs/research/daily-publisher-review.md for the reference conventions.
describe('December 2026 Chennai publisher comparison', () => {
  it.each([
    [25, 'punarpoosam', '22:49', '23:26', '10:43', '14:59', '07:53'],
    [26, 'poosam', '20:12', '20:05', '09:18', '13:34', '06:28'],
    [27, 'ayilyam', '18:04', '17:13', '16:25', '12:09', '15:00'],
    [28, 'magam', '16:33', '14:58', '07:54', '10:45', '13:35'],
    [29, 'pooram', '15:43', '13:25', '15:01', '09:20', '12:10'],
    [30, 'uthiram', '15:36', '12:36', '12:11', '07:55', '10:46'],
    [31, 'hastham', '16:13', '12:32', '13:37', '06:30', '09:21'],
  ] as const)(
    'checks sunrise and transitions on December %i',
    (date, star, starEnd, tithiEnd, rahu, yama, gulikai) => {
      const day = '2026-12-' + date;
      const p = computeDailyPanchangam(day);
      expect(p.tamilDay).toBe(date - 15);
      expect(p.tamilMonth.id).toBe('margazhi');
      expect(p.nakshatram.id).toBe(star);
      const ist = (time: string) => Date.parse(day + 'T' + time + ':00+05:30');
      const minute = (instant: Date) => Math.floor(+instant / 60000);
      expect(Math.abs(+p.nakshatram.endsAt! - ist(starEnd))).toBeLessThan(90000);
      expect(minute(p.thithi.endsAt!)).toBe(ist(tithiEnd) / 60000);
      const k = p.kalams;
      expect([k.rahuKalam, k.yamagandam, k.gulikai].map((w) => minute(w.start))).toEqual(
        [rahu, yama, gulikai].map((t) => ist(t) / 60000),
      );
      expect(k.nallaNeram).toEqual({ status: 'pending-source' });
    },
  );
});
describe('Published eight-part Gowri convention', () => {
  // Abbreviations follow the core labels. Use X for Soram to distinguish Sugam.
  // cspell:disable
  const rows = ['UARLDSXV', 'AVRLDSXU', 'RLDSXUVA', 'LDSXVUAR', 'DSXUAVRL', 'SXUVARLD', 'XUVARLDS'];
  const nights = [
    'DSXVUARL',
    'SXUAVRLD',
    'XUVARLDS',
    'UARLDSXV',
    'AVRLDSXU',
    'RLDSXUVA',
    'LDSXUVAR',
  ];
  // cspell:enable
  it.each(rows.map((row, i) => [i, row, nights[i]] as const))(
    'checks all slots on weekday %i',
    (weekday, day, night) => {
      const rise = new Date(100),
        set = new Date(41345677),
        next = new Date(86401999);
      const g = computeGowriPanchangam(rise, set, weekday, next);
      for (const [slots, expected, start, end] of [
        [g.day, day, rise, set],
        [g.night, night, set, next],
      ] as const) {
        expect(slots.map((s) => (s.name.en === 'Soram' ? 'X' : s.name.en[0])).join('')).toBe(
          expected,
        );
        expect(slots[0]!.start).toEqual(start);
        expect(slots[7]!.end).toEqual(end);
        slots.forEach((s, i) => {
          if (i) expect(s.start).toEqual(slots[i - 1]!.end);
          expect(s.auspicious).toBe(!['Soram', 'Rogam', 'Visham'].includes(s.name.en));
        });
      }
    },
  );
  it('rejects invalid weekdays and reversed nights', () => {
    const a = new Date(0),
      b = new Date(100),
      c = new Date(200);
    expect(() => computeGowriPanchangam(a, b, 7, c)).toThrow(RangeError);
    expect(() => computeGowriPanchangam(a, b, 1, a)).toThrow(RangeError);
  });
});

describe('local Thirukanitham against dated Chennai sheets', () => {
  it.each([
    ['01-14', 'thai', 1, '17:52', '03:03', 1],
    ['01-15', 'thai', 2, '20:16', '05:47', 1],
    ['11-14', 'aippasi', 28, '23:24', '20:24', 0],
    ['12-21', 'margazhi', 6, '17:36', '13:08', 0],
    ['12-24', 'margazhi', 9, '06:57', '01:47', 1],
  ] as const)(
    'keeps the two unpublished fields independent of the full schedule on %s',
    (date, month, day, tithi, star, offset) => {
      const civil = '2026-' + date;
      const p = computeDailyPanchangam(civil);
      expect([p.tamilMonth.id, p.tamilDay]).toEqual([month, day]);
      const ist = (value: string) => Date.parse(civil + 'T' + value + ':00+05:30');
      expect(Math.abs(+p.thithi.endsAt! - ist(tithi))).toBeLessThan(120000);
      expect(Math.abs(+p.nakshatram.endsAt! - ist(star) - offset * 86400000)).toBeLessThan(120000);
      expect(p.kalams.nallaNeram).toEqual({ status: 'pending-source' });
      expect(p.kalams.gowriNallaNeram).toEqual({ status: 'pending-source' });
      expect(p.gowri.day).toHaveLength(8);
      expect(p.gowri.night).toHaveLength(8);
    },
  );
});
