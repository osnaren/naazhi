/* global manifest */
const prefix = 'naazhi-public-';
const version = prefix + manifest.build;
const assets = new Set([
  ...manifest.assets,
  '/manifest.webmanifest',
  '/icons/192',
  '/icons/512',
  '/icons/maskable',
]);
const pages = new Set(manifest.pages);

async function install() {
  const cache = await caches.open(version);
  const paths = [...assets, ...pages];
  // Bound concurrent requests. Only clean public paths from the build enter the cache.
  async function populate() {
    while (paths.length) {
      const path = paths.pop();
      const response = await fetch(path, {
        credentials: 'omit',
        cache: 'reload',
        redirect: 'error',
      });
      if (
        !response.ok ||
        /private|no-store/i.test(response.headers.get('Cache-Control') ?? '') ||
        (pages.has(path) && !response.headers.get('Content-Type')?.startsWith('text/html'))
      ) {
        throw new Error('Offline asset unavailable: ' + path);
      }
      await cache.put(path, response);
    }
  }
  const completed = await Promise.allSettled(Array.from({ length: 6 }, populate));
  if (completed.some((result) => result.status === 'rejected')) {
    await caches.delete(version);
    throw new Error('Incomplete offline installation');
  }
}

self.addEventListener('install', (event) => event.waitUntil(install()));

async function activate() {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  }
  await self.clients.claim();
}

self.addEventListener('activate', (event) => event.waitUntil(activate()));

async function navigate(request, path) {
  try {
    return await fetch(request);
  } catch (error) {
    const cache = await caches.open(version);
    const response = await cache.match(path, { ignoreVary: true });
    if (!response) throw error;
    return response;
  }
}

async function localizedRoot(url) {
  const stored = await self.cookieStore?.get('NEXT_LOCALE').catch(() => null);
  const preferred = stored?.value ?? self.navigator.language;
  const target = new URL(url);
  target.pathname = /^ta(?:-|$)/i.test(preferred) ? '/ta' : '/en';
  return Response.redirect(target);
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const path = url.pathname;
    if (path === '/') {
      // A real localized URL keeps the router and document language in agreement.
      event.respondWith(fetch(request).catch(() => localizedRoot(url)));
    } else if (pages.has(path)) {
      event.respondWith(navigate(request, path));
    }
  } else if (assets.has(url.pathname) && !url.search) {
    event.respondWith(
      caches
        .open(version)
        .then(
          async (cache) =>
            (await cache.match(url.pathname, { ignoreVary: true })) ?? fetch(request),
        ),
    );
  }
});
