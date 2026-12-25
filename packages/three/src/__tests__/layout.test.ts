import { GRAHA_IDS } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import { LAYOUT, ZODIAC_RADIUS } from '../layout';

describe('navagraha layout', () => {
  it('places every graha except the Sun on an orbit', () => {
    expect(Object.keys(LAYOUT).sort()).toEqual(GRAHA_IDS.filter((g) => g !== 'suriyan').sort());
  });

  it('keeps Rahu and Kethu exactly opposite on one path, moving backwards', () => {
    expect(LAYOUT.rahu.orbit).toBe(LAYOUT.kethu.orbit);
    expect(LAYOUT.kethu.phase - LAYOUT.rahu.phase).toBeCloseTo(Math.PI);
    expect(LAYOUT.rahu.speed).toBeLessThan(0);
    expect(LAYOUT.rahu.speed).toBe(LAYOUT.kethu.speed);
  });

  it('keeps every orbit inside the zodiac ring', () => {
    for (const l of Object.values(LAYOUT)) expect(l.orbit + l.size).toBeLessThan(ZODIAC_RADIUS);
  });
});
