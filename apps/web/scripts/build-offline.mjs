import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { posix, sep } from 'node:path';

// What a phone keeps so that Naazhi opens with no network. The day sheet and the panchangam come
// with the first visit. Every other page is kept once someone has opened it.
const FIRST = ['/ta', '/en', '/ta/today', '/en/today'];

const build = (await readFile('.next/BUILD_ID', 'utf8')).trim();
const assets = (await readdir('.next/static', { recursive: true }))
  .filter((name) => /\.(js|css|woff2|svg)$/.test(name))
  .map((name) => posix.join('/_next/static', name.split(sep).join('/')));
const routes = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8')).routes;
const pages = Object.keys(routes).filter((path) => /^\/(en|ta)(\/[a-z0-9-]+)*$/.test(path));
if (!assets.length || !FIRST.every((path) => pages.includes(path)))
  throw new Error('Incomplete offline build');

const known = new Set(assets);
const first = new Set();
for (const path of FIRST) {
  const html = await readFile(`.next/server/app${path}.html`, 'utf8');
  for (const [file] of html.matchAll(/\/_next\/static\/[\w./~-]+/g))
    if (known.has(file)) first.add(file);
}
// The fonts are named in the styles, not in the page.
for (const css of [...first].filter((file) => file.endsWith('.css'))) {
  const text = await readFile(css.replace('/_next', '.next'), 'utf8');
  for (const [, name] of text.matchAll(/url\([^)]*?([\w~-][\w.~-]*\.woff2)\)/g)) {
    const file = assets.find((asset) => asset.endsWith('/' + name));
    if (file) first.add(file);
  }
}

const worker = await readFile('scripts/offline-worker.js', 'utf8');
const revision = createHash('sha256')
  .update(worker)
  .update(JSON.stringify([assets, pages]))
  .digest('hex')
  .slice(0, 16);
const manifest = { build: `${build}-${revision}`, first: [...first], assets, pages, home: FIRST };
await writeFile('public/sw.js', 'const manifest = ' + JSON.stringify(manifest) + ';\n' + worker);

const size = async (file) => (await readFile(file.replace('/_next', '.next'))).length;
const bytes = (await Promise.all([...first].map(size))).reduce((a, b) => a + b, 0);
console.log(
  `Offline: ${first.size} files and ${FIRST.length} pages at first (${Math.round(bytes / 1024)} KB before compression), ${pages.length} pages as they are opened.`,
);
