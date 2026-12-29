import { describe, expect, it } from 'vitest';
import {
  contrast,
  GROUND_TONES,
  groundCss,
  GROUNDS,
  LAMP,
  mixHex,
  PAPERS,
  riverLight,
  solarHour,
  tonesOf,
  VERBS,
  type Paper,
} from '..';

const pongal: Paper = { ground: '#F4A81D', ink: '#2F1200' };

describe('papers', () => {
  it.each([...PAPERS, pongal].map((p) => [p.ground, p] as const))('%s reads clearly', (_, p) => {
    const t = tonesOf(p);
    expect(contrast(p.ink, p.ground)).toBeGreaterThan(5.4);
    expect(contrast(t.soft, p.ground)).toBeGreaterThan(4.5);
    expect(contrast(t.onSlab, t.slab)).toBeGreaterThan(7);
    // The words stay readable when the colour goes out of the paper.
    expect(contrast(p.ink, t.quiet)).toBeGreaterThan(4.5);
    // Rahu Kalam stands out from the paper it is printed on.
    expect(contrast(t.slab, p.ground)).toBeGreaterThan(1.9);
  });

  it('keeps lamp light readable', () => {
    expect(contrast(LAMP.ink, LAMP.deep)).toBeGreaterThan(7);
  });

  it('gives each weekday its own colour', () => {
    expect(new Set(PAPERS.map((p) => p.ground)).size).toBe(7);
  });
});

describe('light', () => {
  it('puts noon in the middle of any day', () => {
    expect(solarHour(1500, 1000, 2000)).toBe(6);
    expect(solarHour(1000 - 3_600_000, 1000, 2000)).toBe(-1);
  });

  it('has stars at night and none at noon', () => {
    expect(riverLight(-5).stars).toBeGreaterThan(0.9);
    expect(riverLight(6).stars).toBe(0);
    expect(riverLight(40)).toEqual(riverLight(18));
  });
});

it('mixes from one end to the other', () => {
  expect(mixHex('#000000', '#ffffff', 0)).toBe('#000000');
  expect(mixHex('#000000', '#ffffff', 1)).toBe('#ffffff');
});

it('keeps every verb short enough to wait for, except the endless ones', () => {
  for (const [name, verb] of Object.entries(VERBS))
    if (name !== 'breathe' && name !== 'drift') expect(verb.ms).toBeLessThanOrEqual(1400);
});

describe('grounds', () => {
  it.each(GROUNDS.flatMap((g) => (['day', 'lamp'] as const).map((l) => [g, l] as const)))(
    '%s by %s reads clearly',
    (ground, light) => {
      const t = GROUND_TONES[ground][light];
      for (const on of [t.bg, t.surface, t.surfaceStrong]) {
        expect(contrast(t.ink, on)).toBeGreaterThan(7);
        expect(contrast(t.inkSoft, on)).toBeGreaterThan(5.5);
        for (const mark of [t.muted, t.accent, t.accentBright, t.good, t.alert, t.cool])
          expect(contrast(mark, on)).toBeGreaterThan(4.5);
      }
    },
  );

  it('matches the variables the web app reads', async () => {
    await expect(groundCss()).toMatchFileSnapshot('../../../ui/src/styles/themes.css');
  });
});
