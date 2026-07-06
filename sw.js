/* ==========================================================================
   SERVICE WORKER — enables offline access after the first visit.
   Uses a simple "cache first, fall back to network" strategy for the
   core files, so the site keeps working without an internet connection.
   ========================================================================== */

const CACHE_NAME = 'plastic-pollution-cache-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json'
];

// Install: pre-cache the core site files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean up old caches from previous versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

// Fetch: serve from cache first, then network, with a network fallback update
self.addEventListener('fetch', (event) => {
  // Only handle GET requests for our own origin (skip Google Fonts CDN etc. gracefully)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const networkFetch = fetch(event.request)
        .then((networkResponse) => {
          // Update cache in the background with the fresh copy
          if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith(self.location.origin)) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse); // offline: fall back to cache

      return cachedResponse || networkFetch;
    })
  );
});
