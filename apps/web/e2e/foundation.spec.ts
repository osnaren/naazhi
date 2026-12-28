import { test, expect, type Page } from '@playwright/test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const input = (page: Page) => page.locator('input[type=date]');
const freeze = async (page: Page) => page.clock.setFixedTime(new Date('2026-12-26T23:40Z'));
const preview = (page: Page) => page.locator('#calendar-share textarea');
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first();
test.describe('calendar foundation', () => {
  test.setTimeout(90000);
  test.use({ timezoneId: 'America/New_York' });
  test('Q01 bilingual transitions', async ({ page }) => {
    for (const lang of ['en', 'ta']) {
      for (const [date, year] of [
        ['2026-12-31', 'Parabhava'],
        ['2027-04-13', 'Plavanga'],
        ['2028-04-13', 'Keelaka'],
      ] as const) {
        await page.goto('/' + lang + '/today?city=chennai&view=week&date=' + date);
        const rows = page.locator('tbody tr');
        await expect(rows).toHaveCount(7);
        await expect(rows.nth(1)).toContainText(
          lang === 'en' ? year : { Parabhava: 'பராபவ', Plavanga: 'பிலவங்க', Keelaka: 'கீலக' }[year],
        );
      }
    }
  });
  test('Q02 Q06 Q08 dawn sheet and export', async ({ page, isMobile }) => {
    await freeze(page);
    await page.goto('/ta/today?city=chennai&view=sheet&name=Private');
    await expect(input(page)).toHaveValue('2026-12-27');
    await expect(page.getByText('LIVE', { exact: true })).toHaveCount(0);
    await expect(page.locator('article')).toContainText('ஆதாரம் ஆய்வில் உள்ளது');
    await expect(page.locator('article')).toContainText('ரஜப் 17');
    const download = page.waitForEvent('download');
    await button(page, 'PNG படமாகச் சேமி').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('naazhi-chennai-2026-12-27.png');
    await file.saveAs(join(tmpdir(), isMobile ? 'naazhi-phone.png' : 'naazhi-desktop.png'));
    expect(await preview(page).inputValue()).not.toContain('Private');
  });
  test('Q06 one Rahu interval and withheld table', async ({ page }) => {
    await freeze(page);
    await page.goto('/en');
    const lamp = page.getByTestId('home-reading');
    await expect(lamp).toContainText('Source under review');
    await expect(lamp).toContainText('2026-12-27');
    const expected = (await lamp.innerText()).split('\n')[3]!;
    for (const view of ['panchangam', 'sheet', 'week']) {
      await page.goto('/en/today?city=chennai&view=' + view);
      await expect(input(page)).toHaveValue('2026-12-27');
      const text = await preview(page).inputValue();
      const range = text.split('Rahu Kalam ')[1]!.split('\n')[0]!;

      expect(range).toBe(expected);
      expect(range).toMatch(/04:25.*05:50/);
      await expect(page.locator('main')).toContainText(expected);
      await expect(page.locator('main')).toContainText('Source under review');
      await expect(page.locator('main')).not.toContainText('07:45 – 08:45');
    }
  });
  test('Q07 selection survives reload, language, Back and denied storage', async ({
    page,
    isMobile,
  }) => {
    await freeze(page);
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('denied');
        },
      }),
    );
    await page.goto('/en/today');
    await button(page, 'Coimbatore').click();
    await page.getByText('Next 7 Days', { exact: true }).first().click();
    await page.locator('#day-2026-12-29').click();
    await expect(input(page)).toHaveValue('2026-12-29');
    await expect(page.getByText('Tomorrow', { exact: true })).toHaveCount(0);
    {
      if (isMobile) await button(page, 'Menu').click();
      await button(page, 'தமிழ்').click();
      await expect(page).toHaveURL(/ta\/today.*coimbatore.*2026-12-29/);
      if (isMobile && !(await button(page, 'English').isVisible()))
        await button(page, 'பட்டி').click();
      await button(page, 'English').click();
      await expect(page).toHaveURL(/en\/today.*coimbatore.*2026-12-29/);
    }
    await page.reload();
    await expect(input(page)).toHaveValue('2026-12-29');
    await page.goBack();
    await expect(page.locator('#day-2026-12-29')).toBeFocused();
  });
  test('Q07 resume and invalid inputs', async ({ page }) => {
    await freeze(page);
    await page.goto('/en/today');
    await expect(input(page)).toHaveValue('2026-12-27');
    await page.clock.setFixedTime(new Date('2026-12-27T18:30Z'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(input(page)).toHaveValue('2026-12-28');
    await button(page, 'Next day').click();
    await page.clock.setFixedTime(new Date('2026-12-31T04:00Z'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(input(page)).toHaveValue('2026-12-29');
    for (const param of ['city=unknown', 'date=2027-02-29', 'method=unknown']) {
      await page.goto('/en/today?' + param);
      await page.getByText(/Unsupported city/).click();
      await expect(input(page)).toHaveValue('2026-12-31');
    }
  });
  test('Q08 cross-zone public link and cancellation', async ({ page, browser }) => {
    await freeze(page);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (text: string) => sessionStorage.setItem('clip', text) },
      });
      Object.defineProperty(navigator, 'share', {
        value: () => Promise.reject(new DOMException('Cancelled', 'AbortError')),
      });
    });
    await page.goto('/en/today?city=coimbatore&view=sheet&name=Private');
    await page.locator('#calendar-share summary').click();
    await page.locator('#calendar-share').getByText('Share', { exact: true }).click();
    expect(await page.evaluate(() => sessionStorage.getItem('clip'))).toBeNull();
    await button(page, 'Copy link').click();
    const url = await page.evaluate(() => sessionStorage.getItem('clip'));
    expect(url).not.toContain('Private');
    const other = await browser.newPage({ timezoneId: 'Australia/Sydney' });
    try {
      await other.addInitScript(() => localStorage.setItem('naazhi.city', 'new-york'));
      await other.goto(url!);
      await expect(preview(other)).toHaveValue(await preview(page).inputValue());
      await other.goto(url!.replace('solar-3', 'solar-2'));
      await expect(other.getByText(/Earlier revision/)).toBeVisible();
    } finally {
      await other.close();
    }
  });
  test('Q08 missing APIs and font error', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined });
      Object.defineProperty(navigator, 'share', { value: undefined });
      Object.defineProperty(document.fonts, 'ready', {
        get() {
          throw new Error('font failure');
        },
      });
    });
    await page.goto('/en/today?view=sheet');
    await button(page, 'Save PNG').click();
    await expect(page.getByText(/Image unavailable/)).toBeVisible();
    await page.locator('#calendar-share summary').click();
    await page.locator('#calendar-share').getByText('Share', { exact: true }).click();
    await expect(page.getByText(/Select and copy/)).toBeVisible();
  });
});

test('Q03 Q04 New York local dates survive both DST weeks', async ({ page }) => {
  for (const [start, end] of [
    ['2027-11-07', '2027-11-13'],
    ['2027-03-13', '2027-03-19'],
  ] as const) {
    await page.goto('/en/today?view=week&city=new-york&date=' + start);
    await expect(page.locator('tbody tr')).toHaveCount(7);
    await expect(page.locator('#day-' + end)).toBeVisible();
    await page.locator('#day-' + end).click();
    await expect(input(page)).toHaveValue(end);
  }
});

test('Monday Gowri uses the labelled day and night order', async ({ page }) => {
  for (const locale of ['en', 'ta']) {
    await page.goto('/' + locale + '/today?city=chennai&date=2026-12-28&view=panchangam');
    await expect(page.locator('main').getByText(/Astruza/)).toBeVisible();
    const night = page.getByRole('heading', {
      name: locale === 'en' ? 'Gowri Panchangam · Night' : 'கௌரி பஞ்சாங்கம் · இரவு',
    });
    await expect(night.locator('..').locator('p').first()).toHaveText(
      locale === 'en' ? 'Sugam' : 'சுகம்',
    );
  }
});

test('Vakya reference keeps both household rows separate and loads only on request', async ({
  page,
}) => {
  await freeze(page);
  const seen: string[] = [];
  await page.route('https://nammacalendar.com/**', async (route) => {
    seen.push(route.request().url());
    await route.fulfill({ contentType: 'text/html', body: '<p>Publisher card</p>' });
  });
  await page.goto('/en/today?city=chennai&view=sheet&name=Private');
  await page.getByText('Vakya · source', { exact: true }).click({ timeout: 3500 });
  await expect(page).toHaveURL(/method=vakya/);
  await expect(page.locator('#calendar-share')).toHaveCount(0);
  await expect(page.getByText('Gowri Nalla Neram', { exact: true })).toBeVisible();
  const link = page.locator('a[href*="nammacalendar.com/panchangam/chennai/"]');
  await expect(link).toHaveAttribute(
    'href',
    'https://nammacalendar.com/panchangam/chennai/2026-12-27/',
  );
  expect(seen).toEqual([]);
  await button(page, 'Load today’s Chennai card').click();
  await expect(page.locator('iframe[title*="Vakya"]')).toHaveAttribute(
    'sandbox',
    'allow-scripts allow-same-origin',
  );
  await expect(
    page.frameLocator('iframe[title*="Vakya"]').getByText('Publisher card'),
  ).toBeVisible();
  expect(seen).toEqual(['https://nammacalendar.com/widget/panchangam/?city=chennai&lang=en']);
  await button(page, 'Next day').click();
  await expect(page.locator('iframe[title*="Vakya"]')).toHaveCount(0);
  await expect(link).toHaveAttribute('href', /2026-12-28\/$/);
  await expect(button(page, 'Load today’s Chennai card')).toHaveCount(0);
  await page.reload();
  await expect(input(page)).toHaveValue('2026-12-28');
  await page.getByText('Thirukanitham', { exact: true }).first().click();
  await expect(page).toHaveURL(/view=sheet.*method=thirukanitham.*2026-12-28/);
  await expect(preview(page)).toHaveValue(/Gowri Nalla Neram/);
  await page.goBack();
  await expect(page.locator('#calendar-share')).toHaveCount(0);
  expect(seen).toHaveLength(1);
  await page.goto('/en/today?city=chennai&method=vakya&date=2027-12-31');
  await expect(link).toHaveAttribute('href', /2027-12-31\/$/);
  await button(page, 'Next day').click();
  await expect(input(page)).toHaveValue('2028-01-01');
  await expect(link).toHaveCount(0);
  await expect(page.locator('iframe[title*="Vakya"]')).toHaveCount(0);
});
test('Vakya scope survives language changes without relabelling other cities', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/today?city=new-york&date=2026-01-15&method=vakya');
  await expect(page.getByText(/only covers Chennai/)).toBeVisible({ timeout: 3500 });
  await expect(page.locator('#calendar-share')).toHaveCount(0);
  await button(page, 'Chennai (Madras)').click();
  if (isMobile) await button(page, 'Menu').click();
  await button(page, 'தமிழ்').click();
  await expect(page).toHaveURL(/ta\/today.*method=vakya.*2026-01-15/);
  await expect(page.getByText('கௌரி நல்ல நேரம்', { exact: true })).toBeVisible();
  await expect(page.locator('iframe[title*="வாக்கிய"]')).toHaveCount(0);
  await expect(page.locator('a[href*="nammacalendar.com/panchangam/chennai/"]')).toHaveAttribute(
    'href',
    /2026-01-15\/$/,
  );
});
