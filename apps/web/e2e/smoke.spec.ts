import { expect, test } from '@playwright/test';

test.describe('localized routing and SEO', () => {
  test('opens in Tamil first, then remembers a choice of English', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/ta$/);
    await page.goto('/ta/learn');
    await page.getByRole('button', { name: 'English' }).first().click();
    await expect(page).toHaveURL(/\/en\/learn$/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
  });

  for (const locale of ['en', 'ta'] as const) {
    test(`home renders in ${locale} with hreflang`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('link[rel="alternate"][hreflang="ta-IN"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
      await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    });
  }

  test('serves a sitemap with both languages', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.ok()).toBe(true);
    const xml = await res.text();
    expect(xml).toContain('/en/numerology');
    expect(xml).toContain('/ta/grahas/sani');
    expect(xml).toContain('/en/rasis/simmam');
    expect(xml).toContain('/ta/nakshatras/aswini');
    expect(xml).toContain('/en/tools');
    expect(xml).toContain('/en/today');
    expect(xml).toContain('/ta/calendar');
    expect(xml).toContain('/en/glossary');
    expect(xml).toContain('/ta/journey');
    expect(xml).not.toContain('#');
    expect(xml).toContain('/en/learn/the-twelve-bhavas');
  });

  test('shows a localized not-found page', async ({ page }) => {
    const res = await page.goto('/ta/no-such-star');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('இந்தத் தாள் கிழிக்கப்பட்டுவிட்டது');
  });
});

test.describe('numerology', () => {
  test('counts a name and names its graha', async ({ page }) => {
    await page.goto('/en/numerology');
    await page.getByRole('textbox', { name: 'Name' }).fill('Murugan');
    await page.getByRole('button', { name: 'Reveal' }).click();
    await expect(page.getByRole('heading', { name: 'The warrior', exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole('link', { name: 'Mars' }).first()).toBeVisible();
    await expect(page).toHaveURL(/\/en\/numerology$/);
  });

  test('reads Tamil names and opens shared links', async ({ page, isMobile }) => {
    await page.goto(
      '/ta/numerology?name=%E0%AE%AE%E0%AF%81%E0%AE%B0%E0%AF%81%E0%AE%95%E0%AE%A9%E0%AF%8D&system=chaldean',
    );
    // Phones fold the form away after a reveal so the result has the screen.
    if (!isMobile) await expect(page.locator('input[lang="en"]')).toHaveValue('Murugan');
    await expect(page.getByRole('heading', { name: 'வீரர்', exact: true })).toBeVisible({
      timeout: 15_000,
    });
  });

  test('switches to Pythagorean', async ({ page }) => {
    await page.goto('/en/numerology?name=Murugan&system=pythagorean');
    await expect(page.getByRole('link', { name: 'Read about number 5' })).toBeVisible({
      timeout: 15_000,
    });
  });

  test('shared names in a fragment stay out of the HTTP request', async ({ page }) => {
    const observed: string[] = [];
    page.on('request', (request) => observed.push(request.url()));
    await page.goto('/en/numerology#name=Murugan&system=chaldean');
    await expect(page.getByRole('heading', { name: 'The warrior', exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).toHaveURL(/\/en\/numerology$/);
    expect(observed.some((url) => new URL(url).searchParams.has('name'))).toBe(false);
  });
});

test('language switch keeps the page', async ({ page }) => {
  await page.goto('/en/grahas/guru');
  await page.getByRole('button', { name: 'தமிழ்' }).first().click();
  await expect(page).toHaveURL(/\/ta\/grahas\/guru$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
});

test('Q09 preview and cancellation exclude birth data', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url() + ' ' + (request.postData() ?? '')));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => sessionStorage.setItem('clip', text) },
    });
    Object.defineProperty(navigator, 'share', { value: undefined });
  });
  await page.goto('/en/numerology');
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('முருகன்');
  await page.locator('input[lang="en"]').fill('MuruganTest');
  await page.getByRole('textbox', { name: 'Day', exact: true }).fill('17');
  await page.getByRole('combobox', { name: 'Month', exact: true }).selectOption('3');
  await page.getByRole('textbox', { name: 'Year', exact: true }).fill('1991');
  await page.getByRole('button', { name: 'Reveal' }).click();
  const share = page.getByRole('button', { name: 'Share', exact: true }).last();
  await expect(share).toBeVisible({ timeout: 15000 });
  await expect(page).toHaveURL(/numerology$/);
  expect(requests.join(' ')).not.toMatch(/MuruganTest|1991-03-17|முருகன்|%E0%AE%AE/i);
  for (const accept of [false, true]) {
    const dialogPromise = page.waitForEvent('dialog');
    const click = share.click();
    const dialog = await dialogPromise;
    expect(dialog.message()).toContain('MuruganTest');
    expect(dialog.message()).not.toContain('1991-03-17');
    if (accept) await dialog.accept();
    else await dialog.dismiss();
    await click;
    const value = await page.evaluate(() => sessionStorage.getItem('clip'));
    if (accept) {
      expect(value).toContain('/numerology#name=');
      expect(value).not.toContain('/numerology?name=');
      expect(value).toContain('as=MuruganTest');
      expect(value).not.toContain('1991');
    } else expect(value).toBeNull();
  }
});

test('every kind of page brings its own picture when shared', async ({ request, isMobile }) => {
  test.skip(isMobile, 'the same for both');
  for (const path of [
    '/ta',
    '/ta/porutham',
    '/en/learn/what-is-josiyam',
    '/ta/rasis/mesham',
    '/en/grahas/guru',
    '/ta/numbers/3',
  ]) {
    const html = await (await request.get(path)).text();
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    expect(image, path).toBeTruthy();
    const picture = await request.get(new URL(image!).pathname);
    expect(picture.status(), image).toBe(200);
    expect(picture.headers()['content-type']).toMatch(/^image\/(jpeg|png)/);
  }
});
