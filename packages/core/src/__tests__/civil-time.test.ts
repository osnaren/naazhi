import { describe, expect, it } from 'vitest';
import { resolveLocalTime } from '../civil-time';
import { natalChartAtLocalTime } from '../natal';

describe('wall time to UTC', () => {
  it('uses the supplied zone, including a non-hour offset', () => {
    const result = resolveLocalTime('2026-04-14', '06:00', 'Asia/Kathmandu');
    expect(result).toEqual({ kind: 'unique', instants: [new Date('2026-04-14T00:15Z')] });
  });

  it('returns both instants for the repeated New York hour', () => {
    expect(resolveLocalTime('2026-11-01', '01:30', 'America/New_York')).toEqual({
      kind: 'ambiguous',
      instants: [new Date('2026-11-01T05:30Z'), new Date('2026-11-01T06:30Z')],
    });
  });

  it('preserves half-hour clock changes on Lord Howe', () => {
    expect(resolveLocalTime('2026-04-05', '01:45', 'Australia/Lord_Howe')).toEqual({
      kind: 'ambiguous',
      instants: [new Date('2026-04-04T14:45Z'), new Date('2026-04-04T15:15Z')],
    });
  });

  it('reports clock gaps and skipped civil dates', () => {
    expect(resolveLocalTime('2026-03-08', '02:30', 'America/New_York').kind).toBe('nonexistent');
    expect(resolveLocalTime('2011-12-30', '12:00', 'Pacific/Apia').kind).toBe('nonexistent');
  });

  it('rejects invalid dates, times and zones', () => {
    expect(() => resolveLocalTime('2026-02-29', '08:00', 'UTC')).toThrow(RangeError);
    expect(() => resolveLocalTime('2026-02-28', '24:00', 'UTC')).toThrow(RangeError);
    expect(() => resolveLocalTime('2026-02-28', '08:00', 'invalid')).toThrow(RangeError);
  });

  it('requires a choice before calculating a chart in a fold', () => {
    const birth = {
      day: '2026-11-01',
      time: '01:30',
      timeZone: 'America/New_York',
      coords: { lat: 40.7128, lon: -74.006 },
    };
    expect(natalChartAtLocalTime(birth).kind).toBe('ambiguous');
    const late = natalChartAtLocalTime(birth, 'later');
    expect(late).toMatchObject({ kind: 'chart', instant: new Date('2026-11-01T06:30Z') });
  });
});
