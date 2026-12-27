import { describe, expect, it } from 'vitest';
import { approximateTamilMonth } from '../ephemeris';
import { CHENNAI_COORDS } from '../naazhigai';
import {
  computeWeekdayKalams,
  GLOSSARY_TERMS,
  JATHAGAM_BHAVAS,
  OBSERVATORY_CITIES,
  TAMIL_MONTHS,
  VIMSHOTTARI_DASA,
} from '../panchangam';

describe('panchangam & Tamil calendar reference engine', () => {
  it('computes 8-part daylight segments cleanly for every weekday', () => {
    const equinox = new Date('2026-03-21T06:00:00Z');
    for (let day = 0; day < 7; day++) {
      const k = computeWeekdayKalams(equinox, CHENNAI_COORDS, day);
      expect(k.segmentMinutes).toBeGreaterThan(80);
      expect(k.segmentMinutes).toBeLessThan(100);
      expect(k.rahuKalam.start.getTime()).toBeLessThan(k.rahuKalam.end.getTime());
      expect(k.rahuKalam.segment).not.toBe(k.yamagandam.segment);
      expect(k.nallaNeram.status).toBe('pending-source');
    }
  });

  it('maps solar dates accurately across the 12 Tamil months including year wrap', () => {
    expect(approximateTamilMonth(new Date('2026-04-15T06:00:00Z')).id).toBe('chithirai');
    expect(approximateTamilMonth(new Date('2026-01-15T06:00:00Z')).id).toBe('thai');
    expect(approximateTamilMonth(new Date('2026-01-05T06:00:00Z')).id).toBe('margazhi');
    expect(approximateTamilMonth(new Date('2026-12-25T06:00:00Z')).id).toBe('margazhi');
    expect(approximateTamilMonth(new Date('2027-01-13T20:00Z')).id).toBe('margazhi');
    expect(approximateTamilMonth(new Date('2027-01-14T20:00Z')).id).toBe('thai');
    expect(approximateTamilMonth(new Date('2027-04-13T20:00Z')).id).toBe('chithirai');
    expect(TAMIL_MONTHS).toHaveLength(12);
  });

  it('maintains exact traditional counts (12 bhavas, 120-year Vimshottari dasa, cities, glossary)', () => {
    expect(JATHAGAM_BHAVAS).toHaveLength(12);
    const totalDasaYears = VIMSHOTTARI_DASA.reduce((sum, s) => sum + s.years, 0);
    expect(totalDasaYears).toBe(120);
    expect(OBSERVATORY_CITIES.length).toBeGreaterThanOrEqual(10);
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(24);
  });
});
