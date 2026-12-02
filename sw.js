/* Public, same-origin app shell only. Recordings, Drive materials and user
 * progress are never stored in this service-worker cache. Bump RELEASE when
 * changing the required asset list or the cache layout. */
const CACHE_PREFIX = 'huayu-daily-v1';
const RELEASE = '2026-12-03.1';
const scopeURL = new URL(self.registration.scope);
const cacheFamily = `${CACHE_PREFIX}:${encodeURIComponent(scopeURL.pathname)}:`;
const cacheName = `${cacheFamily}${RELEASE}`;
const paths = [
  'index.html', 'styles.css', 'app.js', 'engine.js', 'media.js',
  'icon.svg', 'manifest.webmanifest', 'data/catalog.js',
  'data/book1-2.js', 'data/book3-4.js', 'data/book5-6.js',
];
const assetURLs = paths.map(path => new URL(path, scopeURL).href);
const allowedURLs = new Set(assetURLs);
const indexURL = new URL('index.html', scopeURL).href;

function cacheable(response, url) {
  if (!response || response.status !== 200 || response.type !== 'basic' || response.redirected) return false;
  if (/\b(?:private|no-store)\b/i.test(response.headers.get('cache-control') || '')) return false;
  const mime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const path = new URL(url).pathname;
  if (path.endsWith('.html')) return mime === 'text/html';
  if (path.endsWith('.js')) return ['text/javascript', 'application/javascript', 'application/ecmascript', 'text/ecmascript'].includes(mime);
  if (path.endsWith('.css')) return mime === 'text/css';
  if (path.endsWith('.svg')) return mime === 'image/svg+xml';
  if (path.endsWith('.webmanifest')) return ['application/manifest+json', 'application/json', 'application/octet-stream'].includes(mime);
  return false;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Fetch every required asset before writing anything. Unlike an unchecked
    // addAll, a missing file, redirect/login page, wrong MIME or private response
    // cannot silently produce a partially usable new offline shell. Failed
    // installs leave any active older worker in place; online use still works.
    const fetched = await Promise.allSettled(assetURLs.map(async url => {
      const response = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
      if (!cacheable(response, url)) throw new Error(`Cannot precache public asset: ${new URL(url).pathname}`);
      return { url, response };
    }));
    const failed = fetched.filter(result => result.status === 'rejected');
    if (failed.length) {
      console.warn(`Huayu Daily offline installation deferred: ${failed.length} required asset(s) unavailable.`);
      throw new Error('Offline shell incomplete; keep the previous worker.');
    }
    const cache = await caches.open(cacheName);
    for (const result of fetched) await cache.put(result.value.url, result.value.response);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(cacheFamily) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, key, isNavigation, event) {
  try {
    const response = await fetch(request);
    if (cacheable(response, key)) {
      const copy = response.clone();
      event.waitUntil(caches.open(cacheName).then(cache => cache.put(key, copy)).catch(() => {
        // A full or unavailable cache must not stop an otherwise valid response.
      }));
    }
    return response;
  } catch {
    try {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(key);
      if (cached) return cached;
      // Only document navigations can receive the app's HTML shell. A missing
      // JavaScript, CSS or image request must never receive index.html instead.
      if (isNavigation) {
        const index = await cache.match(indexURL);
        if (index) return index;
      }
    } catch {
      // Cache access itself can fail in restricted or exhausted storage.
    }
    return Response.error();
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization')) return;
  const url = new URL(request.url);
  if (url.origin !== scopeURL.origin || url.search || url.username || url.password) return;
  if (request.destination === 'audio' || request.destination === 'video') return;
  const isNavigation = request.mode === 'navigate' &&
    (url.href === scopeURL.href || url.href === indexURL);
  if (!isNavigation && !allowedURLs.has(url.href)) return;
  const key = isNavigation ? indexURL : url.href;
  event.respondWith(networkFirst(request, key, isNavigation, event));
});
