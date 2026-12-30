import { expect, test, type Page } from '@playwright/test';
import { enlarge, PAGES, wordsThatDoNotFit } from './fit';

/*
 * Many readers set their phone's letters larger, up to double. Every page has to give way: more
 * lines and more scrolling, but no word cut, broken in two or pushed off the screen.
 */

/** The page settles after it wakes up, so it is given a moment before a word counts as lost. */
async function read(page: Page) {
  let found: string[] = [];
  for (let i = 0; i < 20; i++) {
    found = await page.evaluate(wordsThatDoNotFit);
    if (!found.length && i > 1) break;
    await page.waitForTimeout(250);
  }
  return found;
}

for (const percent of [130, 200])
  for (const locale of ['ta', 'en'])
    test.describe(`letters at ${percent}% in ${locale}`, () => {
      test.use({ viewport: { width: 360, height: 800 } });
      test.skip(({ isMobile }) => !isMobile, 'read on a phone');

      // In four parts, so that they can be read side by side.
      for (const part of [0, 1, 2, 3])
        test(`every word fits, part ${part + 1}`, async ({ page }) => {
          test.slow();
          for (const path of PAGES.filter((_, i) => i % 4 === part)) {
            await page.goto(`/${locale}${path}`);
            await page.evaluate(enlarge, percent);
            expect.soft(await read(page), `${locale}${path}`).toEqual([]);
          }
        });

      for (const width of [320, 360])
        test(`the daily sheet fits at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 800 });
          for (const at of ['2027-01-18T08:05', '2027-01-15T06:40', '2027-03-04T19:35']) {
            await page.clock.setFixedTime(new Date(`${at}:00+05:30`));
            await page.goto(`/${locale}?city=chennai`);
            await page.evaluate(enlarge, percent);
            await expect(page.locator('.pp-layer:not([inert]) .pp-answers')).toBeVisible();
            expect.soft(await read(page), at).toEqual([]);
          }
        });

      test('language and sound stay within reach', async ({ page }) => {
        await page.goto(`/${locale}/learn`);
        await page.evaluate(enlarge, percent);
        await page.waitForTimeout(600);
        for (const name of [/English|தமிழ்/, /ஒலி|sound/i]) {
          const control = page.locator('header').getByRole('button', { name }).first();
          const box = (await control.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(360);
          expect(box.y).toBeGreaterThanOrEqual(0);
        }
      });
    });
