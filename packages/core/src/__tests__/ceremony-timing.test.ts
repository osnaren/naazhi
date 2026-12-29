// cspell:words kalaprakasika
import { expect, it } from 'vitest';
import {
  CEREMONY_SCREENS,
  ceremonyCandidates,
  classicalCeremonyChecksAt,
  classicalWeddingStarCheck,
} from '../ceremony-timing';
import {
  lagnamNavamsaTimeline,
  panchangamTimeline,
  siderealAscendantLongitude,
} from '../ephemeris';
import { division } from '../natal';
import { NAKSHATRA_IDS } from '../ids';

const chennai = { coords: { lat: 13.0827, lon: 80.2707 }, timeZone: 'Asia/Kolkata' };

it('checks the wedding star from each supplied birth star with an inclusive cyclic count', () => {
  const timeline = panchangamTimeline('2026-12-25', chennai);
  const index = timeline.nakshatram[0]!.index;
  for (let step = 1; step <= 27; step++) {
    const birthStar = NAKSHATRA_IDS[(index + 28 - step) % 27]!;
    expect(classicalWeddingStarCheck(birthStar, timeline.start)).toMatchObject({
      count: step,
      listedForAvoidance: [1, 3, 5, 7, 10, 19].includes(step),
      star: NAKSHATRA_IDS[index],
    });
  }
});

it('includes an independently published Chennai house-entry sample in its star screen', () => {
  const result = ceremonyCandidates('new-house-entry', '2027-01-01', chennai);
  const sample = new Date('2027-01-01T08:30Z');
  expect(result.windows.some((w) => w.start <= sample && sample < w.end)).toBe(true);
  expect(result.pendingChecks).toContain('lunar-month-weekday-and-tithi');
});

it('uses the wedding edition’s preferred ascendants and excludes late dark-fortnight tithis', () => {
  const wedding = CEREMONY_SCREENS.wedding;
  expect(wedding.allowLagnam).toEqual(['mithunam', 'kanni', 'thulam']);
  expect(wedding.allow.thithi).toEqual([1, 2, 4, 6, 9, 10, 12, 16, 17, 19, 21]);
  const result = ceremonyCandidates('wedding', '2027-01-01', chennai);
  expect(result.windows).toEqual([]);
  expect(result.pendingChecks).toContain('birth-chart-and-instant-birth-star-check');
});

it('keeps the classical house screen separate and checks the whole rising division', () => {
  const reading = ceremonyCandidates('classical-house-opening', '2026-12-25', chennai);
  const fixed = ['rishabam', 'simmam', 'viruchigam', 'kumbam'];
  const day = panchangamTimeline('2026-12-25', chennai);
  expect(reading.profile).toBe('kalaprakasika-house-opening-preferred-1');
  expect(reading.windows.length).toBeGreaterThan(0);
  for (const window of reading.windows) {
    expect(window.start >= day.start).toBe(true);
    expect(window.end <= new Date('2026-12-25T07:00Z')).toBe(true);
    const rising = division(
      siderealAscendantLongitude(new Date((+window.start + +window.end) / 2), chennai.coords),
    );
    expect(fixed.includes(rising.rasi) || rising.navamsa === 'rishabam').toBe(true);
  }
});

it('screens wedding weekdays locally and returns instant checks against the requested chart', () => {
  expect(CEREMONY_SCREENS.wedding.weekdays).toEqual([1, 3, 4, 5]);
  expect(ceremonyCandidates('wedding', '2027-01-24', chennai).windows).toEqual([]);
  const instant = new Date('2026-12-25T01:00Z');
  const wedding = classicalCeremonyChecksAt('wedding', instant, chennai.coords);
  const opening = classicalCeremonyChecksAt('classical-house-opening', instant, chennai.coords);
  expect(wedding.house.number).toBe(7);
  expect(opening.house.number).toBe(8);
  expect(wedding.jupiterFromBrideMoon).toBeNull();
  expect(
    classicalCeremonyChecksAt('wedding', instant, chennai.coords, wedding.jupiterRasi)
      .jupiterFromBrideMoon,
  ).toEqual({ house: 1, preferred: false });
});

it('covers the local sunrise day through a New York DST change with adjoining divisions', () => {
  const place = { coords: { lat: 40.7128, lon: -74.006 }, timeZone: 'America/New_York' };
  const day = panchangamTimeline('2027-03-13', place);
  const windows = lagnamNavamsaTimeline(day.start, day.end, place.coords);
  expect(windows[0]?.start).toEqual(day.start);
  expect(windows.at(-1)?.end).toEqual(day.end);
  for (const [index, window] of windows.entries()) {
    expect(window.start < window.end).toBe(true);
    if (index > 0) expect(window.start).toEqual(windows[index - 1]?.end);
    const reading = division(siderealAscendantLongitude(window.start, place.coords));
    expect(window).toMatchObject({ rasi: reading.rasi, navamsa: reading.navamsa });
  }
});
