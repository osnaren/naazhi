import { expect, test } from '@playwright/test';

test('a broken page is told of once, with nothing that was typed', async ({ page }) => {
  const told: string[] = [];
  await page.route('**/api/fault', async (route) => {
    told.push(route.request().postData() ?? '');
    await route.fulfill({ status: 204 });
  });
  await page.goto('/en/numerology?name=Kavin');
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++)
      setTimeout(() => {
        throw new TypeError('Kavin, 11 March 1995');
      });
  });
  await expect.poll(() => told.length).toBe(1);
  await page.waitForTimeout(300);
  expect(told).toHaveLength(1);
  expect(JSON.parse(told[0]!)).toMatchObject({ name: 'TypeError', page: '/en/numerology' });
  expect(told[0]).not.toMatch(/Kavin|1995/);
});

test('the receiver answers everyone alike and refuses anything long', async ({ request }) => {
  const good = { name: 'TypeError', page: '/ta/today', release: 'dev' };
  for (const data of [good, { ...good, typed: 'Kavin' }, { hello: 1 }])
    expect((await request.post('/api/fault', { data })).status()).toBe(204);
  const long = { ...good, more: 'x'.repeat(600) };
  expect((await request.post('/api/fault', { data: long })).status()).toBe(413);
  expect((await request.get('/api/fault')).status()).toBe(405);
});
