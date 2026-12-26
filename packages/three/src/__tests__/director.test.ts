import { describe, expect, it } from 'vitest';
import { copyRig, createRig, dampRig, detectViewportProfile, resolvePose } from '../director/rig';

describe('scene director rig', () => {
  it('damps smoothly and frame-rate independently toward target', () => {
    const a = createRig({ dawn: 0 });
    const b = createRig({ dawn: 0 });
    const target = createRig({ dawn: 1 });

    // One 60fps step (1/60s) vs two 120fps steps (1/120s each) should land identically
    dampRig(a, target, 1 / 60, 7);
    dampRig(b, target, 1 / 120, 7);
    dampRig(b, target, 1 / 120, 7);

    expect(a.dawn).toBeCloseTo(b.dawn, 5);
    expect(a.dawn).toBeGreaterThan(0.05);
    expect(a.dawn).toBeLessThan(0.25);
  });

  it('snaps cleanly when within epsilon', () => {
    const cur = createRig({ dawn: 0.99999 });
    const target = createRig({ dawn: 1 });
    dampRig(cur, target, 1 / 60, 7);
    expect(cur.dawn).toBe(1);
  });

  it('copies partial overrides without disturbing other channels', () => {
    const cur = createRig({ dawn: 0.2, astrolabeAngle: 1.5 });
    copyRig(cur, { dawn: 0.8 });
    expect(cur.dawn).toBe(0.8);
    expect(cur.astrolabeAngle).toBe(1.5);
  });

  it('resolves desktop, phone, and shortPhone viewport profiles', () => {
    expect(detectViewportProfile(1440, 900)).toBe('desktop');
    expect(detectViewportProfile(390, 844)).toBe('phone');
    expect(detectViewportProfile(375, 667)).toBe('shortPhone');

    const poses = { desktop: 'D', phone: 'P' };
    expect(resolvePose(poses, 'desktop')).toBe('D');
    expect(resolvePose(poses, 'phone')).toBe('P');
    expect(resolvePose(poses, 'shortPhone')).toBe('P');
  });
});
