/**
 * Prints the pictures that show when a page is shared, into public/cards/<language>/<page>.jpg.
 *
 *   pnpm dev   (in another terminal)
 *   pnpm --filter @naazhi/web cards
 *
 * A real browser draws them, because the image tool inside Next cannot put Tamil vowel signs in
 * their place. The words are the page's own title and description, and a page that has a palm-leaf
 * drawing is printed on a leaf with it. Run it again after changing either.
 *
 * Set PW_CHROMIUM_PATH to use a specific Chromium build.
 */
import { readFileSync } from 'node:fs';
import { mkdir, readdir, rm } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const BASE = process.env.CARDS_URL ?? 'http://localhost:3000';
const OUT = new URL('../public/cards/', import.meta.url);
const CONTENT = new URL('../../../packages/content/content/lessons/', import.meta.url);
const PAGES = JSON.parse(readFileSync(new URL('../src/lib/seo/cards.json', import.meta.url)));
const lessons = (await readdir(CONTENT, { withFileTypes: true })).filter((d) => d.isDirectory());
const paths = [...PAGES, ...lessons.map((d) => `/learn/${d.name}`)];

/** Runs in the page: a lesson or tool on a palm leaf under its drawing, any other beside the river. */
function lay(homeTitle) {
  const about = document.querySelector('meta[name="description"]')?.content ?? '';
  const plate = document.querySelector('.nz-lesson-plate svg, svg.nz-lesson-plate, .ld svg');
  const make = (tag, text = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  const words = make('div');
  const h = make('h1', homeTitle || document.querySelector('main h1')?.textContent.trim());
  const name = make('b');
  name.innerHTML = '<span lang="ta">நாழி</span> <span lang="en">Naazhi</span>';
  // The first sentence is enough under a picture, and a drawing already says part of it.
  words.append(h, ...(plate ? [] : [make('p', about.split(/(?<=[.?!])\s/)[0])]), name);
  const card = make('div');
  card.className = plate ? 'card leaf' : 'card';
  const picture = make('div');
  if (plate) picture.append(plate.cloneNode(true));
  card.append(picture, words, make('i'));
  for (const el of [...document.body.children]) el.style.display = 'none';
  document.body.append(card);
  // A long title comes down in size until all of it has room.
  for (let size = 116; size > 40; size -= 2) {
    h.style.fontSize = `${size}px`;
    if (h.scrollWidth <= h.clientWidth && words.scrollHeight <= words.clientHeight) break;
  }
}

const CSS = `
  html, body { margin: 0; overflow: hidden; }
  .card { position: fixed; inset: 0; z-index: 9999; background: #8f2a1c; color: #fff0cc; }
  .card > div { position: absolute; box-sizing: border-box; }
  .card > div:first-child { inset: 0 0 0 auto; width: 470px; background: url(/art/river-wide-dusk.webp) 84% 50% / cover; }
  .card > div + div { inset: 0 470px 24px 0; padding: 44px 30px 34px 64px; display: flex; flex-direction: column; gap: 20px; }
  .card h1 { margin: auto 0 0; font-family: var(--font-display); font-weight: 700; line-height: 1.14; color: inherit;
    overflow-wrap: normal; word-break: keep-all; hyphens: none; }
  .card p { margin: 0 0 auto; font-size: 31px; line-height: 1.42; color: inherit; max-width: none; }
  .card b { font-family: var(--font-display); font-size: 42px; line-height: 1.2; white-space: nowrap; }
  .card i { position: absolute; inset: auto 0 0; height: 24px;
    background: linear-gradient(#f0592a 25%, #f4ead6 25% 50%, #2f6fb0 50% 75%, #3f9a63 75%); }
  .leaf { color: #2b1408; background:
    repeating-linear-gradient(0.4deg, #7a4a1510 0 1px, transparent 1px 7px),
    radial-gradient(ellipse 80% 90% at 50% 40%, #f6dfa9, #e3bd78 82%, #cf9f57); }
  .leaf > div:first-child { inset: 34px 60px auto; width: auto; height: 378px; background: none; display: grid; place-items: center; }
  .leaf svg { width: 100%; height: 378px; max-width: none; margin: 0; overflow: hidden; }
  .leaf > div + div { inset: 412px 0 24px; padding: 14px 64px 26px; flex-direction: row; align-items: center; gap: 40px; }
  .leaf h1 { margin: 0 auto 0 0; }
`;

const homeTitle = (locale) =>
  JSON.parse(
    readFileSync(new URL(`../../../packages/i18n/messages/${locale}.json`, import.meta.url)),
  ).home.title;

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM_PATH || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  reducedMotion: 'reduce',
});
await rm(OUT, { recursive: true, force: true });
for (const locale of ['ta', 'en']) {
  await mkdir(new URL(`${locale}/`, OUT), { recursive: true });
  for (const path of paths) {
    await page.goto(`${BASE}/${locale}${path === '/' ? '' : path}`);
    await page.waitForLoadState('load');
    await page.addStyleTag({ content: CSS });
    await page.evaluate(lay, path === '/' ? homeTitle(locale) : '');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-');
    const out = await sharp(await page.screenshot())
      .jpeg({ quality: 72, mozjpeg: true })
      .toFile(new URL(`${locale}/${name}.jpg`, OUT).pathname);
    console.log(`${locale}/${name}.jpg, ${Math.round(out.size / 1024)} KB`);
  }
}
await browser.close();
