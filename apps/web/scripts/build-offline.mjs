import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { posix, sep } from 'node:path';

// What a phone keeps so that Naazhi opens with no network. The day sheet and the panchangam come
// with the first visit, and the worker reads in those pages which files they need: a hosted build may
// not leave its pages where a script here could read them. Every other page is kept once it is opened.
const FIRST = ['/ta', '/en', '/ta/today', '/en/today'];

const build = (await readFile('.next/BUILD_ID', 'utf8')).trim();
const assets = (await readdir('.next/static', { recursive: true }))
  .filter((name) => /\.(js|css|woff2|svg)$/.test(name))
  .map((name) => posix.join('/_next/static', name.split(sep).join('/')));
const routes = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8')).routes;
const pages = Object.keys(routes).filter((path) => /^\/(en|ta)(\/[a-z0-9-]+)*$/.test(path));
if (!assets.length || !FIRST.every((path) => pages.includes(path)))
  throw new Error('Incomplete offline build');

const worker = await readFile('scripts/offline-worker.js', 'utf8');
const revision = createHash('sha256')
  .update(worker)
  .update(JSON.stringify([assets, pages]))
  .digest('hex')
  .slice(0, 16);
const manifest = { build: `${build}-${revision}`, assets, pages, home: FIRST };
await writeFile('public/sw.js', 'const manifest = ' + JSON.stringify(manifest) + ';\n' + worker);
console.log(`Offline: ${FIRST.length} pages at first, ${pages.length} as they are opened.`);
