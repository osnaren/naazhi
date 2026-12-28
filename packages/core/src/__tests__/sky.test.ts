import { expect, it } from 'vitest';
import { nextEclipses, signChanges } from '../sky';

it('distinguishes a global lunar peak from the Madrid solar eclipse', () => {
  const pair = nextEclipses(new Date('2026-01-01Z'), { lat: 40.4168, lon: -3.7038 });
  expect(pair.localSolar.kind).toBe('partial');
  expect(pair.localSolar.peak.toISOString().slice(0, 10)).toBe('2026-08-12');
  expect(pair.globalLunar.kind).toBe('total');
  expect(Math.abs(+pair.globalLunar.peak - Date.parse('2026-03-03T11:33:43Z'))).toBeLessThan(
    120000,
  );
});
it('brackets the Jupiter ingress in June', () => {
  const events = signChanges('guru', new Date('2026-05-30Z'), new Date('2026-06-05Z'));
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ from: 'mithunam', to: 'kadagam' });
});
