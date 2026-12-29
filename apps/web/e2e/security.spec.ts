import { expect, test } from '@playwright/test';

test('production responses restrict framing, document bases and form destinations', async ({
  request,
}) => {
  const response = await request.get('/en');
  expect(response.ok()).toBe(true);
  const headers = response.headers();
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['content-security-policy']).toContain("form-action 'self'");
  expect(headers['content-security-policy']).toContain("object-src 'none'");
  expect(headers['content-security-policy']).toContain("base-uri 'none'");
});

test('production denies the local portrait capture page', async ({ request }) => {
  const response = await request.get('/en/portrait/suriyan');
  expect(response.status()).toBe(404);
});

test('the icon route uses its fixed fallback for an unlisted variant', async ({ request }) => {
  const standard = await request.get('/icons/512');
  const fallback = await request.get('/icons/unlisted');
  expect(fallback.status()).toBe(200);
  expect(fallback.headers()['content-type']).toBe('image/png');
  expect(await fallback.body()).toEqual(await standard.body());
});
