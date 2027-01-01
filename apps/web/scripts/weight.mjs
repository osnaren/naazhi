/**
 * Fails when a page asks a phone to download more script than it should. Run after a build:
 * `pnpm --filter @naazhi/web weight`. Sizes are gzipped, and the file for very old browsers is left
 * out because nobody else downloads it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMITS = {
  '/ta': 390,
  '/ta/today': 330,
  '/ta/calendar': 330,
  '/ta/tools': 340,
  '/ta/jathagam': 340,
  '/ta/porutham': 340,
  '/ta/sky': 330,
  '/ta/kolam': 290,
  '/ta/numerology': 300,
  '/ta/learn': 260,
  '/ta/privacy': 260,
};

const root = new URL('../.next/', import.meta.url);
let heavy = 0;
for (const [page, limit] of Object.entries(LIMITS)) {
  const file = new URL(`server/app${page}.html`, root);
  if (!existsSync(file)) throw new Error(`${page} isn't in this build. Build first.`);
  const html = readFileSync(file, 'utf8');
  const scripts = new Set(
    [...html.matchAll(/<script\b[^>]*>/g)]
      .filter(([tag]) => !/nomodule/i.test(tag))
      .flatMap(([tag]) => /src="\/_next\/([^"?]+\.js)/.exec(tag)?.[1] ?? []),
  );
  let size = 0;
  for (const script of scripts)
    size += gzipSync(readFileSync(new URL(decodeURIComponent(script), root))).length;
  const kb = Math.round(size / 1024);
  if (kb > limit) heavy++;
  console.log(`${kb > limit ? 'TOO HEAVY' : 'ok       '} ${page.padEnd(16)} ${kb} of ${limit} KB`);
}
if (heavy) process.exit(1);
