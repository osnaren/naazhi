import { expect, test, type Page } from '@playwright/test';

/** What people come here to do, from start to end. Each was broken once. */
test.use({ timezoneId: 'Asia/Kolkata' });

const box = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });

async function writeBirth(page: Page, name: string, day: string) {
  await page.getByRole('textbox', { name: /Whose leaf/ }).fill(name);
  await box(page, 'Day').fill(day);
  await page.getByRole('combobox', { name: 'Month', exact: true }).selectOption('3');
  await box(page, 'Year').fill('1995');
  await box(page, 'Hour').fill('6');
  await box(page, 'Minute').fill('42');
  await page.getByRole('button', { name: 'Draw the chart' }).click();
  await expect(page.locator('.bl-words')).toContainText(name);
}

test('a birth written once is kept, read by every tool, and can be removed', async ({ page }) => {
  await page.goto('/en/jathagam');
  await page.getByRole('button', { name: 'Write my birth details' }).click();
  await writeBirth(page, 'Kavin', '11');
  await page.getByRole('button', { name: /Keep this leaf/ }).click();
  await expect(page.getByRole('button', { name: /Keep this leaf/ })).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.bl-words')).toContainText('Kavin');
  await page.goto('/en/dasa');
  await expect(page.locator('.bl-words')).toContainText('Kavin');

  // A second one keeps its own name, and the first goes without taking it along.
  await page.getByRole('button', { name: 'Change', exact: true }).click();
  await writeBirth(page, 'Malar', '12');
  await page.getByRole('button', { name: /Keep this leaf/ }).click();
  await expect(page.getByRole('button', { name: /Keep this leaf/ })).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.bl-words')).toContainText('Malar');
  await page.getByText(/Other leaves/).click();
  await page.getByRole('button', { name: 'Remove the leaf of Kavin' }).click();
  await expect(page.getByText('Kavin')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.bl-words')).toContainText('Malar');
  await expect(page.getByText(/Other leaves/)).toHaveCount(0);
});

test('an emptied date leaves every page standing', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const path of ['/en/today', '/en/calendar', '/en/kolam', '/en/muhurtham']) {
    await page.goto(path);
    await expect(page.locator('main h1').first()).toBeVisible();
    for (const date of await page.locator('input:is([type=date], [type=month])').all())
      await date.evaluate((el: HTMLInputElement) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    await expect(page.locator('main h1').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('no muhurtham falls inside Rahu Kalam', async ({ page }) => {
  await page.goto('/en/muhurtham');
  const first = page.locator('.ds-slips > li').first();
  await expect(first).toBeVisible({ timeout: 20_000 });
  const minutes = (words: string) => {
    const [, h, m, half] = /(\d+):(\d+) ([AP]M)/.exec(words)!;
    return ((Number(h) % 12) + (half === 'PM' ? 12 : 0)) * 60 + Number(m);
  };
  const spans = (words: string) =>
    [...words.matchAll(/(\d+:\d+)(?: ([AP]M))? – (\d+:\d+) ([AP]M)/g)].map((s) => [
      minutes(`${s[1]} ${s[2] ?? s[4]}`),
      minutes(`${s[3]} ${s[4]}`),
    ]);
  const href = await first.locator('a').first().getAttribute('href');
  const times = spans(await first.innerText());
  expect(times.length).toBeGreaterThan(0);
  await page.goto(href!);
  const row = page.locator('.pp-row').filter({ hasText: 'Rahu Kalam' }).first();
  const rahu = spans(await row.innerText())[0]!;
  for (const [from, to] of times)
    expect(to! <= rahu[0]! || from! >= rahu[1]!, `${from}-${to} against ${rahu}`).toBe(true);
});

test('weddings keep out of three months by custom, until asked', async ({ page }) => {
  // In Aadi, which ends on 16 August 2027.
  await page.clock.setFixedTime(new Date('2027-07-20T04:30:00Z'));
  await page.goto('/en/muhurtham');
  const slips = page.locator('.ds-slips > li');
  const custom = page.getByText('By custom, wedding days in Aadi, Purattasi and Margazhi');
  const everyMonth = page.getByRole('switch', { name: /Aadi, Purattasi and Margazhi/ });
  await expect(slips).toHaveCount(6, { timeout: 20_000 });
  await expect(custom).toContainText(/Aadi runs until 1[67] August/);
  await page.getByRole('button', { name: 'Show later days' }).click();
  await expect(slips).toHaveCount(12, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Show later days' }).click();
  await expect(slips).toHaveCount(18, { timeout: 20_000 });
  expect((await slips.allInnerTexts()).join(' ')).not.toMatch(/Aadi|Purattasi|Margazhi/);

  await everyMonth.click();
  await expect(custom).toBeHidden();
  await expect(slips.first()).toContainText('Aadi: a month many families keep free', {
    timeout: 20_000,
  });

  // The house ceremonies are as they were: every month shown, and the avoided ones marked.
  await page.getByLabel('For').selectOption('new-house-entry');
  await expect(everyMonth).toBeHidden();
  await expect(custom).toBeHidden();
  await expect(slips.first()).toContainText('Aadi: a month many families keep free', {
    timeout: 20_000,
  });
});

test('star birthdays are found for this year and after', async ({ page }) => {
  await page.goto('/en/calendar/star-dates');
  await expect(page.getByText('The next star birthday')).toBeVisible();
  await expect
    .poll(() => page.locator('main a[href*="date="]').count(), { timeout: 20_000 })
    .toBeGreaterThan(2);
});

test('a question gets a day, a fast or a page, with nothing to download', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!new URL(r.url()).hostname.match(/localhost|vercel-scripts/)) outside.push(r.url());
  });
  await page.goto('/en/tools');
  await page.getByRole('button', { name: /Ask Naazhi/ }).click();
  const ask = page.getByRole('dialog');
  const words = ask.getByRole('textbox').or(ask.getByRole('searchbox')).first();
  await words.fill('tomorrow in Madurai');
  await expect(ask).toContainText('Rahu Kalam');
  await expect(ask).toContainText('Madurai');
  await words.fill('next ekadasi');
  await expect(ask).toContainText('Ekadasi', { timeout: 15_000 });
  await words.fill('diwali 2028');
  await expect(ask.locator('.ask-next a').first()).toHaveAttribute('href', /date=2028-10-17/, {
    timeout: 15_000,
  });
  // Another town's times are never shown in place of the one that was asked for.
  await words.fill('rahu kalam in Tirupati');
  await expect(ask.getByRole('status')).toContainText('not in our list');
  await expect(ask.locator('.ask-day')).toHaveCount(0);
  await words.fill('marriage');
  await expect(ask.getByRole('link', { name: /porutham/i }).first()).toBeVisible();
  expect(outside).toEqual([]);
});

test('porutham sorts the ten without a verdict, and never waives one by itself', async ({
  page,
}) => {
  await page.goto('/en/porutham');
  const star = page.getByRole('combobox', { name: 'Star', exact: true });
  await star.first().selectOption('rohini');
  await star.last().selectOption('hastham');
  await expect(page.locator('.pt-number')).toContainText('10');
  await expect(page.locator('.pt-ten li')).toHaveCount(10);
  const talk = page.locator('[data-group="talk"]');
  await expect(talk).toContainText('Rajju');
  await expect(page.locator('.pt')).not.toContainText(/fail|bad|enemy|enemies|not match/i);
  await star.last().selectOption('uthirattathi');
  await expect(page.locator('[data-group="agree"]')).toContainText('Rajju');
});

test('the sky moves a day at a time and comes back to now', async ({ page }) => {
  await page.goto('/en/sky');
  const date = page.locator('.sk-date');
  const before = await date.innerText();
  await page.getByRole('button', { name: /^On a day/ }).click();
  await expect(date).not.toHaveText(before);
  await page.getByRole('button', { name: 'Back to now' }).click();
  await expect(date).toHaveText(before);
});

test('the kolam can be watched to its end, wiped and drawn again', async ({ page }) => {
  await page.goto('/en/kolam');
  await page.getByRole('button', { name: 'Watch it drawn' }).click();
  await expect(page.getByText(/Done!/)).toBeVisible({ timeout: 25_000 });
  await page.getByRole('button', { name: 'Wipe clean' }).click();
  await expect(page.getByText(/Done!/)).toHaveCount(0);
});
