import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { posix, sep } from 'node:path';

const build = (await readFile('.next/BUILD_ID', 'utf8')).trim();
const assets = (await readdir('.next/static', { recursive: true }))
  .filter((name) => /\.(js|css|woff2|svg)$/.test(name))
  .map((name) => posix.join('/_next/static', name.split(sep).join('/')));
const routes = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8')).routes;
const pages = Object.keys(routes).filter((path) =>
  /^\/(en|ta)(\/(today|calendar|numerology|tools|glossary|learn|numbers|grahas|nakshatras|rasis|roadmap|journey|settings)(\/[a-z0-9-]+)?)?$/.test(
    path,
  ),
);
if (
  !assets.length ||
  !['/en', '/ta', '/en/today', '/ta/today'].every((path) => pages.includes(path))
) {
  throw new Error('Incomplete offline build');
}
const worker = await readFile('scripts/offline-worker.js', 'utf8');
const revision = createHash('sha256')
  .update(worker)
  .update(JSON.stringify([assets, pages]))
  .digest('hex');
const manifest = { build: build + '-' + revision, assets, pages };
await writeFile('public/sw.js', 'const manifest = ' + JSON.stringify(manifest) + ';\n' + worker);
