import { expect, test, type Page } from '@playwright/test';
import { wordsThatDoNotFit } from './fit';

/** Tamil runs wider than English and phones are narrower than designs, so every page is read in both. */
const SIZES = [
  [320, 640],
  [360, 800],
  [390, 844],
  [1440, 900],
] as const;

const PAGES = [
  '/today',
  '/calendar',
  '/tools',
  '/learn',
  '/learn/graha-friendships',
  '/learn/sixty-tamil-years-and-seasons',
  '/learn/the-twelve-bhavas',
  '/learn/dasa-and-peyarchi',
  '/numerology',
  '/numbers',
  '/numbers/5',
  '/grahas',
  '/grahas/guru',
  '/rasis',
  '/rasis/mesham',
  '/nakshatras',
  '/nakshatras/uthiram',
  '/glossary',
  '/journey',
  '/roadmap',
  '/settings',
  '/nowhere',
];

/** Days and hours that fill the sheet the most, as they read in Tamil Nadu. */
const DAYS = {
  'an ordinary evening': '2026-12-29T20:05',
  'Rahu Kalam before Ekadasi': '2027-01-18T08:05',
  'Pongal morning': '2027-01-15T09:30',
  'a muhurtham day at night': '2027-03-04T19:35',
};

const read = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(wordsThatDoNotFit);
};

for (const [width, height] of SIZES) {
  test.describe(`${width}px wide`, () => {
    test.skip(({ isMobile }) => width < 1000 !== !!isMobile, 'each width is read on one kind');
    test.use({ viewport: { width, height } });

    for (const locale of ['ta', 'en']) {
      test(`every word fits in ${locale}`, async ({ page }) => {
        test.slow();
        for (const path of PAGES) {
          await page.goto(`/${locale}${path}`);
          expect.soft(await read(page), `${locale}${path}`).toEqual([]);
        }
      });

      for (const [name, at] of Object.entries(DAYS)) {
        test(`the sheet shows both timings on ${name} in ${locale}`, async ({ page }) => {
          await page.clock.setFixedTime(new Date(`${at}:00+05:30`));
          await page.goto(`/${locale}?city=chennai`);
          // Tomorrow's sheet lies under today's, out of reach.
          const answers = page.locator('.pp-layer:not([inert]) .pp-answers');
          await expect(answers).toBeVisible();
          expect(await read(page)).toEqual([]);
          // Both answers stand on the screen without scrolling, and above the bar of places.
          const bar = (await page.locator('.nz-places').boundingBox())!;
          for (const box of await answers.locator('> *').all()) {
            const at = (await box.boundingBox())!;
            expect(at.y).toBeGreaterThanOrEqual(0);
            if (width < 1000) expect(at.y + at.height).toBeLessThanOrEqual(bar.y + 1);
            else expect(at.y + at.height).toBeLessThanOrEqual(height);
          }
        });
      }
    }
  });
}
