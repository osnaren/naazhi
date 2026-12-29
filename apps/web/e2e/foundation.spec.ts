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
    await expect(page.locator('article')).toContainText('07:45–08:45');
    await expect(page.locator('article')).toContainText('ரஜப் 17');
    const download = page.waitForEvent('download');
    await button(page, 'PNG படமாகச் சேமி').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('naazhi-chennai-2026-12-27.png');
    await file.saveAs(join(tmpdir(), isMobile ? 'naazhi-phone.png' : 'naazhi-desktop.png'));
    expect(await preview(page).inputValue()).not.toContain('Private');
  });
  test('Q06 one Rahu interval and separate household tables', async ({ page }) => {
    await freeze(page);
    await page.goto('/en');
    const lamp = page.getByTestId('home-reading');
    await expect(lamp).toContainText('07:45–08:45');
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
      await expect(page.locator('main')).toContainText('07:45–08:45');
      expect(text).toContain('07:45–08:45 · 15:15–16:15');
      expect(text).toContain('10:45–11:45 · 13:30–14:30');
      expect(text).toContain('AstroTamil');
      if (view === 'panchangam') {
        for (const [field, number, range] of [
          ['ordinary', 1, '07:45–08:45'],
          ['ordinary', 2, '15:15–16:15'],
          ['gowri', 1, '10:45–11:45'],
          ['gowri', 2, '13:30–14:30'],
        ] as const) {
          const slot = page.locator(
            '[data-interval="ist-weekday-1/2026-12-27/' + field + '/' + number + '"]',
          );
          await slot.click();
          await expect(slot).toHaveAttribute('aria-pressed', 'true');
          await expect(page.getByText(range, { exact: true }).first()).toBeVisible();
        }
      }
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
      await other.goto(url!.replace('solar-6', 'solar-2'));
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

test('Vakya solar dates and two independent weekday rows work without a widget', async ({
  page,
}) => {
  await freeze(page);
  const requests: string[] = [];
  page.on('request', (r) => {
    if (/nammacalendar|astrotamil|sringeri/.test(new URL(r.url()).hostname)) requests.push(r.url());
  });
  await page.goto('/en/today?city=chennai&view=sheet&date=2026-01-14');
  await page.getByText('Vakya · solar', { exact: true }).click();
  await expect(page).toHaveURL(/method=vakya/);
  const main = page.locator('main');
  await expect(main).toContainText('Margazhi 30');
  await expect(page.locator('#calendar-share')).toHaveCount(0);
  await button(page, 'Next day').click();
  await expect(main).toContainText('Thai 1');
  await expect(main).toContainText('10:45–11:45 · 12:15–13:15');
  await expect(main).toContainText('18:30–19:30');
  await page.reload();
  await expect(input(page)).toHaveValue('2026-01-15');
  await page.getByText('Thirukanitham', { exact: true }).first().click();
  await expect(page).toHaveURL(/view=sheet.*method=thirukanitham.*2026-01-15/);
  await expect(preview(page)).toHaveValue(/Gowri Nalla Neram/);
  await page.goBack();
  await expect(main).toContainText('Thai 1');
  await page.goto('/en/today?city=chennai&method=vakya&date=2027-04-14&rev=namma-1');
  await expect(main).toContainText('Verified solar dates');
  await expect(main).toContainText('earlier source');
  await page.goto('/en/today?city=chennai&method=vakya&date=2024-05-14');
  await expect(main.getByText(/Vaikasi 1$/)).toBeVisible();
  await page.goto('/en/today?city=new-york&date=2026-12-27');
  await expect(preview(page)).toHaveValue(/No verified table/);
  await expect(page.locator('[data-interval^="ist-weekday-1"]')).toHaveCount(0);
  expect(requests).toEqual([]);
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
  await expect(page.locator('main')).toContainText('தை 1');
  await expect(page.locator('main')).toContainText('18:30–19:30');
});

test('an open calendar sheet calculates after the network disconnects', async ({
  page,
  context,
}) => {
  await freeze(page);
  await page.goto('/en/today?city=chennai&view=sheet&date=2026-01-14');
  await expect(preview(page)).toHaveValue(/method=thirukanitham/);
  await context.setOffline(true);
  await page.getByText('Vakya · solar', { exact: true }).click();
  await expect(page.locator('main')).toContainText('Margazhi 30');
  await button(page, 'Next day').click();
  await expect(input(page)).toHaveValue('2026-01-15');
  await expect(page.locator('main')).toContainText('Thai 1');
  await expect(page.locator('main')).toContainText('18:30–19:30');
});

test('sheet follows local evening Pradosham across consecutive dates', async ({ page }) => {
  const url = '/en/today?city=chennai&view=sheet&date=2026-10-';
  await page.goto(url + '23');
  const badge = page.getByText('Pradosham', { exact: true });
  await expect(badge).toBeVisible();
  await page.goto(url + '24');
  await expect(input(page)).toHaveValue('2026-10-24');
  await expect(badge).toHaveCount(0);
});

test('monthly fasts follow the selected local date', async ({ page }) => {
  for (const [date, label] of [
    ['2026-12-26', 'Sankatahara Chaturthi'],
    ['2026-09-14', 'Vinayaka Chaturthi'],
    ['2026-01-24', 'Skanda Sashti'],
    ['2026-11-20', 'Ekadasi (household)'],
  ] as const) {
    await page.goto('/en/today?city=chennai&view=sheet&date=' + date);
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
});
