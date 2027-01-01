import { expect, test, type Page } from '@playwright/test';
import { ART } from '../src/features/paper/river/art';
import {
  framing,
  lampsOf,
  peopleBox,
  withRoom,
  womanBox,
  type RiverFrame,
} from '../src/features/paper/river/scene';
import { controlsThatDoNotFit, enlarge, wordsThatDoNotFit } from './fit';

/** An ordinary dawn, and Pongal, when a family stands on the landing. */
const ORDINARY = '2027-01-20T05:55';
const PONGAL = '2027-01-15T06:40';

async function openRiver(page: Page, at: string, locale = 'ta', percent = 100) {
  await page.clock.setFixedTime(new Date(`${at}:00+05:30`));
  await page.goto(`/${locale}?city=chennai`);
  if (percent !== 100) await page.evaluate(enlarge, percent);
  const opener = page.locator('[data-role="top"] .pp-open-river');
  await expect(opener).toBeVisible();
  // The page is awake once the river behind the paper has been drawn.
  await expect(page.locator('.pp-river-canvas[data-ready]')).toBeAttached();
  await opener.focus();
  await page.keyboard.press('Enter');
  const river = page.locator('.pp-river');
  await expect(river).toBeVisible();
  return { opener, river };
}

/** The scene above the controls, as it is drawn. */
async function scene(page: Page) {
  const { width, height } = page.viewportSize()!;
  await page.waitForTimeout(700);
  const clip =
    width > height
      ? { x: width * 0.4, y: height * 0.4, width: width * 0.6, height: height * 0.6 }
      : { x: 0, y: height * 0.4, width, height: height * 0.38 };
  return page.screenshot({ clip });
}

test('the keyboard stays in the river and goes back to what opened it', async ({ page }) => {
  const { opener, river } = await openRiver(page, ORDINARY);
  const inside = () => river.evaluate((el) => el.contains(document.activeElement));
  expect(await inside()).toBe(true);
  for (const key of ['Tab', 'Shift+Tab'])
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press(key);
      expect(await inside(), `${key}, ${i + 1} times`).toBe(true);
    }
  const stops = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    stops.add(await page.evaluate(() => document.activeElement!.outerHTML));
  }
  expect(stops.size).toBe(3);
  await page.keyboard.press('Escape');
  await expect(river).toHaveCount(0);
  await expect(opener).toBeFocused();
});

for (const [width, height] of [
  [320, 640],
  [360, 800],
  [844, 390],
] as const)
  for (const locale of ['ta', 'en'])
    test(`every river control stays on a ${width}×${height} screen in ${locale}`, async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'read on a phone');
      test.slow();
      await page.setViewportSize({ width, height });
      for (const percent of [100, 130, 200]) {
        const { river } = await openRiver(page, ORDINARY, locale, percent);
        const check = async (when: string) => {
          await page.waitForTimeout(500);
          const say = `${when}, letters at ${percent}%`;
          expect.soft(await page.evaluate(controlsThatDoNotFit, '.pp-river'), say).toEqual([]);
          expect.soft(await page.evaluate(wordsThatDoNotFit), say).toEqual([]);
        };
        await check('on opening');
        await river.getByRole('slider').focus();
        await page.keyboard.press('ArrowRight');
        await expect(river.locator('.pp-river-foot button')).toHaveCount(2);
        await check('after moving the slider');
        await river.locator('.pp-river-acts button').first().click();
        await expect(river.locator('.pp-river-floated')).toContainText('1');
        await check('after floating a lamp');
      }
    });

for (const day of [ORDINARY, PONGAL])
  test(`each press leaves a lamp to see where nothing moves, ${day}`, async ({ page }) => {
    const { river } = await openRiver(page, day);
    let before = await scene(page);
    for (const count of ['1', '2']) {
      await river.locator('.pp-river-acts button').first().click();
      await expect(river.locator('.pp-river-floated')).toContainText(count);
      const after = await scene(page);
      expect(after.equals(before)).toBe(false);
      before = after;
    }
  });

test.describe('without WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string) {
        return kind.includes('webgl') ? null : get.call(this, kind as '2d');
      } as typeof get;
    });
  });

  test('the paintings stand in the date and in the river, and lamps still show', async ({
    page,
  }) => {
    const asked = new Set<string>();
    page.on('request', (r) => asked.add(new URL(r.url()).pathname));
    await page.clock.setFixedTime(new Date(`${PONGAL}:00+05:30`));
    await page.goto('/ta?city=chennai');
    const canvas = page.locator('canvas.pp-river-canvas[data-still]');
    await expect(canvas).toBeAttached();
    // Many colours in it, so it is a painting and not a flat sky.
    const colours = () =>
      canvas.evaluate((el: HTMLCanvasElement) => {
        const small = document.createElement('canvas');
        small.width = small.height = 48;
        const g = small.getContext('2d')!;
        g.drawImage(el, 0, 0, 48, 48);
        const { data } = g.getImageData(0, 0, 48, 48);
        const seen = new Set<number>();
        for (let i = 0; i < data.length; i += 4)
          if (data[i + 3]! > 200)
            seen.add(((data[i]! >> 4) << 8) | ((data[i + 1]! >> 4) << 4) | (data[i + 2]! >> 4));
        return seen.size;
      });
    await expect.poll(colours).toBeGreaterThan(40);
    const shape = page.viewportSize()!.height > page.viewportSize()!.width ? 'tall' : 'wide';
    expect(asked).toContain(ART.river[shape]!.hours.dawn);
    expect(asked).toContain(ART.cutouts['pongal']!.src);

    const { river } = await openRiver(page, PONGAL);
    const before = await scene(page);
    await river.locator('.pp-river-acts button').first().click();
    await expect(river.locator('.pp-river-floated')).toContainText('1');
    expect((await scene(page)).equals(before)).toBe(false);
  });
});

test.describe('where everyone stands', () => {
  const pongal = {
    file: 'pongal',
    place: 'landing',
    height: 0.36,
    alt: { en: '', ta: '' },
  } as const;
  const frameOf = (w: number, h: number, given: Partial<RiverFrame>): RiverFrame => {
    const full = { x: 0, y: 0, w, h };
    return {
      view: full,
      clip: full,
      shape: h > w * 1.05 ? 'tall' : 'wide',
      art: [pongal],
      time: 40,
      hour: 0,
      moonPhase: 0.2,
      mist: 0,
      drift: 'none',
      quiet: 0,
      covered: 0,
      below: 0,
      tilt: [0, 0],
      ripples: [],
      kolam: null,
      lamps: Array.from({ length: 40 }, (_, i) => ({ ahead: i / 2, tone: 'good', seed: i })),
      floated: Array.from({ length: 7 }, (_, i) => ({ age: 1, side: 0, place: i })),
      ...given,
    } as RiverFrame;
  };
  for (const [w, h, given] of [
    [320, 640, { below: 160 }],
    [360, 800, { below: 160 }],
    [412, 915, { below: 160 }],
    [844, 390, { covered: 300 }],
    [667, 375, { covered: 247 }],
    [1440, 900, {}],
  ] as const)
    test(`the whole family is seen at ${w}×${h}, and no flame is on a head`, ({ isMobile }) => {
      test.skip(isMobile, 'plain sums, done once');
      const given_ = frameOf(w, h, given);
      const f = framing(given_.view, given_.shape, given_.art, given_.below);
      const frame = withRoom(given_, f);
      const box = peopleBox(frame, f, pongal, ART.cutouts['pongal']!);
      expect(box.x).toBeGreaterThanOrEqual(frame.covered - 1);
      expect(box.x + box.w).toBeLessThanOrEqual(w + 1);
      expect(box.y).toBeGreaterThan(0);
      expect(box.y + box.h).toBeLessThanOrEqual(h - frame.below);
      // They stand on stone.
      expect(box.y + box.h).toBeGreaterThan(f.at(0, f.landing).y);
      // The head of the tower is in the picture.
      expect(f.at(0, frame.shape === 'tall' ? 0.262 : 0.23).y).toBeGreaterThanOrEqual(0);
      const lamps = lampsOf(frame, f);
      for (const { at, stone } of lamps) {
        const onThem =
          at.x > box.x && at.x < box.x + box.w && at.y > box.y && at.y < box.y + box.h * 0.9;
        expect(onThem).toBe(false);
        if (stone) expect(at.y).toBeLessThan(h - frame.below);
      }
      expect(lamps.filter((l) => l.stone)).toHaveLength(7);
    });
});

test('the woman and her whole kolam sit above the controls of a phone', ({ isMobile }) => {
  test.skip(isMobile, 'plain sums, done once');
  for (const [w, h, below] of [
    [320, 640, 130],
    [360, 800, 140],
    [360, 800, 175],
    [412, 915, 175],
  ] as const) {
    const f = framing({ x: 0, y: 0, w, h }, 'tall', [], below);
    const box = womanBox(f, 'tall', ART.cutouts['kolam-woman']!);
    expect(box.y + box.h).toBeLessThan(h - below + 8);
    expect(box.x + box.w).toBeLessThanOrEqual(w);
    const edge = f.floor(0, 1).y;
    expect(edge).toBeLessThan(h - below + 8);
  }
});

test('the mark for now never covers the time the sun rises or sets', async ({ page }) => {
  for (const at of ['06:36', '12:10', '17:58']) {
    await page.clock.setFixedTime(new Date(`2027-01-15T${at}:00+05:30`));
    await page.goto('/ta?city=chennai');
    const day = page.locator('.pp-layer:not([inert]) .pp-ribbon');
    const mark = day.locator('.pp-ribbon-bead, .pp-ribbon-moon');
    await expect(mark).toBeAttached();
    const now = (await mark.boundingBox())!;
    const ends = (await day.locator('.pp-ribbon-ends').boundingBox())!;
    expect(now.y + now.height, at).toBeLessThanOrEqual(ends.y + 2);
    expect(now.x).toBeGreaterThanOrEqual(ends.x - now.width);
    expect(now.x + now.width).toBeLessThanOrEqual(ends.x + ends.width + now.width);
  }
});

test('a phone held sideways sees the tower to its very top, and her whole kolam', ({
  isMobile,
}) => {
  test.skip(isMobile, 'plain sums, done once');
  for (const [w, h] of [
    [844, 390],
    [932, 430],
    [740, 360],
    [667, 375],
  ] as const) {
    const f = framing({ x: 0, y: 0, w, h }, 'wide');
    expect(f.at(0, 0.205).y, `${w}x${h}`).toBeGreaterThanOrEqual(0);
    expect(f.at(0, 0.88).y, `${w}x${h}`).toBeLessThanOrEqual(h);
  }
});
