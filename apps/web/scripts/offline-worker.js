/* global manifest */
const prefix = 'naazhi-public-';
// Pages belong to one release. Files carry a hash of what is in them, so they outlive it.
const PAGES = prefix + 'pages-' + manifest.build;
const FILES = prefix + 'files';
const PICTURES = prefix + 'pictures';
const files = new Set(manifest.assets);
const fixed = new Set(['/manifest.webmanifest', '/icons/192', '/icons/512', '/icons/maskable']);
const pages = new Set(manifest.pages);

const isPage = (response) =>
  response.ok &&
  !response.redirected &&
  response.headers.get('Content-Type')?.startsWith('text/html') &&
  !/private|no-store/i.test(response.headers.get('Cache-Control') ?? '');

/** Keeps the clean public page at this path. Never an address with anything typed in it. */
async function keepPage(path, cache) {
  const response = await fetch(path, { credentials: 'omit', cache: 'no-cache' });
  if (!isPage(response)) throw new Error('Page cannot be kept: ' + path);
  await cache.put(path, response);
}

async function install() {
  const [kept, sheets] = await Promise.all([caches.open(FILES), caches.open(PAGES)]);
  const asked = new Set();
  /** Keeps a file, and the fonts that a style names. */
  async function keepFile(path) {
    if (asked.has(path)) return;
    asked.add(path);
    // A file that an earlier release brought is the same file.
    let response = files.has(path) ? await kept.match(path) : undefined;
    if (!response) {
      response = await fetch(path, { credentials: 'omit' });
      if (!response.ok) throw new Error('File cannot be kept: ' + path);
      await kept.put(path, response.clone());
    }
    if (!path.endsWith('.css')) return;
    for (const [, name] of (await response.text()).matchAll(/url\(["']?([^"')]+\.woff2)/g)) {
      const font = new URL(name, new URL(path, self.location)).pathname;
      if (files.has(font)) await keepFile(font);
    }
  }
  try {
    for (const path of fixed) await keepFile(path);
    for (const path of manifest.home) {
      await keepPage(path, sheets);
      const html = await (await sheets.match(path)).text();
      const found = new Set(html.match(/\/_next\/static\/[\w./~-]+/g));
      const work = [...found].filter((file) => files.has(file));
      const take = async () => {
        for (let file = work.pop(); file; file = work.pop()) await keepFile(file);
      };
      // A few at a time, so the page being read is not slowed down.
      await Promise.all(Array.from({ length: 4 }, take));
    }
  } catch (error) {
    await caches.delete(PAGES);
    throw error;
  }
}
self.addEventListener('install', (event) => event.waitUntil(install()));

async function activate() {
  const current = new Set([PAGES, FILES, PICTURES]);
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && !current.has(key)) await caches.delete(key);
  const kept = await caches.open(FILES);
  for (const request of await kept.keys()) {
    const path = new URL(request.url).pathname;
    if (!files.has(path) && !fixed.has(path)) await kept.delete(request);
  }
  await self.clients.claim();
}
self.addEventListener('activate', (event) => event.waitUntil(activate()));

/** The network first, and what was kept when there is none. */
async function open(event, path) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(event.request);
    if (isPage(response) && !(await cache.match(path, { ignoreVary: true })))
      event.waitUntil(keepPage(path, cache).catch(() => undefined));
    return response;
  } catch (error) {
    const kept = await cache.match(path, { ignoreVary: true });
    if (kept) return kept;
    // This page was never opened. The day sheet always was.
    const home = await cache.match(path.startsWith('/en') ? '/en' : '/ta', { ignoreVary: true });
    if (!home) throw error;
    return Response.redirect(new URL(path.startsWith('/en') ? '/en' : '/ta', self.location));
  }
}

async function localizedRoot(url) {
  const stored = await self.cookieStore?.get('NEXT_LOCALE').catch(() => null);
  const target = new URL(url);
  // Tamil opens first, as it does online.
  target.pathname = stored?.value === 'en' ? '/en' : '/ta';
  return Response.redirect(target);
}

/** Kept once it has been seen, and answered from here after that. */
async function once(request, path, name) {
  const cache = await caches.open(name);
  const kept = await cache.match(path, { ignoreVary: true });
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok && response.status === 200) await cache.put(path, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (request.mode === 'navigate') {
    // A real localized URL keeps the router and document language in agreement.
    if (path === '/') event.respondWith(fetch(request).catch(() => localizedRoot(url)));
    else if (pages.has(path)) event.respondWith(open(event, path));
  } else if (pages.has(path) && request.headers.get('RSC') === '1') {
    // Moving between pages asks for data, not the page itself, so the page is kept beside it.
    // A link that is only in sight is fetched early too. Those aren't worth a reader's data.
    if (
      request.headers.has('Next-Router-Prefetch') ||
      request.headers.has('Next-Router-Segment-Prefetch')
    )
      return;
    event.waitUntil(
      caches
        .open(PAGES)
        .then(async (cache) => {
          if (!(await cache.match(path, { ignoreVary: true }))) await keepPage(path, cache);
        })
        .catch(() => undefined),
    );
  } else if (/^\/(art|portraits)\/[a-z0-9-]+\.webp$/.test(path) && !url.search) {
    event.respondWith(once(request, path, PICTURES));
  } else if (files.has(path) || (fixed.has(path) && !url.search)) {
    event.respondWith(once(request, path, FILES));
  }
});
