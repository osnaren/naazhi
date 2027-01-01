import { chromium, expect, test } from '@playwright/test';
test.use({ serviceWorkers: 'allow' });

test('a closed calendar starts offline in either locale with no personal URLs cached', async ({
  baseURL,
  launchOptions,
  isMobile,
  viewport,
}, testInfo) => {
  test.setTimeout(120_000);
  const launch = (offline: boolean) =>
    chromium.launchPersistentContext(testInfo.outputPath('profile'), {
      ...launchOptions,
      baseURL,
      isMobile,
      viewport,
      offline,
      serviceWorkers: 'allow',
    });
  const online = await launch(false);
  try {
    const page = await online.newPage();
    await page.goto('/robots.txt');
    await page.evaluate(async () => {
      await caches.open('naazhi-public-obsolete');
      await caches.open('unrelated');
    });
    await page.goto('/en/today?city=chennai&date=2026-12-27&view=sheet');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // A page that was read once can be read again without a network.
    await page.goto('/en/numerology?name=PrivateFixture');
    await expect(page.locator('main')).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(async () =>
          Boolean(await caches.match('/en/numerology', { ignoreVary: true })),
        ),
      )
      .toBe(true);
  } finally {
    await online.close();
  }
  const context = await launch(true);
  // The switch above cuts the pages off, and this cuts off the worker that answers them.
  await context.route('**/*', (route) =>
    route.request().serviceWorker() ? route.abort('internetdisconnected') : route.fallback(),
  );
  try {
    const fresh = await context.newPage();
    await fresh.goto('/ta/today?city=chennai&date=2026-12-27&view=sheet');
    await expect(fresh.locator('input[type=date]')).toHaveValue('2026-12-27');
    await expect(fresh.locator('article')).toContainText('காலை 7:45 – 8:45');
    await fresh.goto('/en/today?city=new-york&view=week&date=2027-03-13');
    await expect(fresh.locator('tbody tr')).toHaveCount(7);
    await fresh.goto('/en/numerology?name=PrivateFixture');
    await expect(fresh.locator('main')).toBeVisible();
    await expect(fresh).toHaveURL(/numerology/);
    // One that never was gives the day sheet, not an error.
    await fresh.goto('/en/porutham');
    await expect(fresh.locator('main')).toBeVisible();
    await expect(fresh).not.toHaveURL(/porutham/);
    await fresh.goto('/');
    await expect(fresh.locator('main')).toBeVisible();
    const urls = await fresh.evaluate(async () => {
      const names = await caches.keys();
      if (names.includes('naazhi-public-obsolete') || !names.includes('unrelated'))
        throw new Error('Invalid eviction');
      const keys = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()));
      return keys.flat().map((key) => key.url);
    });
    expect(urls.length).toBeGreaterThan(5);
    expect(urls.every((url) => !new URL(url).search && !url.includes('PrivateFixture'))).toBe(true);
  } finally {
    await context.close();
  }
});
