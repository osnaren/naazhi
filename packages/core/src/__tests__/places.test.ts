import { describe, expect, it } from 'vitest';
import {
  BIRTH_PLACES,
  birthPlace,
  findPlaces,
  NAKSHATRA_IDS,
  OBSERVATORY_CITIES,
  poruthamTraits,
  rasiOfPada,
} from '../index';

describe('birth places', () => {
  it('gives every town one id, both names and a real place on the map', () => {
    expect(new Set(BIRTH_PLACES.map((p) => p.id)).size).toBe(BIRTH_PLACES.length);
    for (const p of BIRTH_PLACES) {
      expect(p.name.en && p.name.ta, p.id).toBeTruthy();
      expect(p.name.ta, p.id).toMatch(/[\u0B80-\u0BFF]/);
      expect(Math.abs(p.coords.lat), p.id).toBeLessThan(66);
      expect(Math.abs(p.coords.lon), p.id).toBeLessThanOrEqual(180);
      expect(() => new Intl.DateTimeFormat('en', { timeZone: p.timeZone })).not.toThrow();
    }
  });
  it('keeps the towns of Tamil Nadu and Puducherry inside them', () => {
    const near = BIRTH_PLACES.filter(
      (p) => p.timeZone === 'Asia/Kolkata' && /Tamil Nadu|Puducherry/.test(p.within.en),
    );
    expect(near.length).toBeGreaterThan(50);
    for (const p of near) {
      expect(p.coords.lat, p.id).toBeGreaterThan(8);
      expect(p.coords.lat, p.id).toBeLessThan(13.7);
      expect(p.coords.lon, p.id).toBeGreaterThan(76.1);
      expect(p.coords.lon, p.id).toBeLessThan(80.5);
    }
  });
  it('finds a town by either name, the everyday name, or its first letters', () => {
    const first = (q: string) => findPlaces(q)[0]?.id;
    expect(first('salem')).toBe('salem');
    expect(first('சேலம்')).toBe('salem');
    expect(first('kovai')).toBe('coimbatore');
    expect(first('madu')).toBe('madurai');
    expect(findPlaces('zzzz')).toEqual([]);
    expect(findPlaces('').length).toBeGreaterThan(0);
  });
  it('knows every city the calendar knows', () => {
    for (const c of OBSERVATORY_CITIES) expect(birthPlace(c.id)?.coords, c.id).toEqual(c.coords);
  });
});

describe('what a star brings to a porutham', () => {
  it('names a ganam, a yoni and a rajju for all twenty-seven', () => {
    for (const star of NAKSHATRA_IDS) {
      const { gana, yoni, rajju } = poruthamTraits(star);
      expect(gana && yoni && rajju, star).toBeTruthy();
    }
    expect(poruthamTraits('rohini')).toEqual({ gana: 'manushya', yoni: 'snake', rajju: 'neck' });
  });
  it('puts the padams of a star in the right rasi', () => {
    expect(rasiOfPada('karthigai', 1)).toBe('mesham');
    expect(rasiOfPada('karthigai', 2)).toBe('rishabam');
    expect(rasiOfPada('chithirai', 3)).toBe('thulam');
    expect(rasiOfPada('revathi', 4)).toBe('meenam');
  });
});
