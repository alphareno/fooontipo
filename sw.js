const CACHE_NAME = 'fooontipo-v1.1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './modules/uploader.js',
  './modules/preview.js',
  './modules/controls.js',
  './modules/presets.js',
  './modules/code-gen.js',
  './modules/export.js',
  './modules/responsive.js',
  './manifest.json',
];

// Install — cache all assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch — cache-first, fallback to network
self.addEventListener('fetch', (e) => {
  // Skip non-GET and CDN requests (Google Fonts, Material Icons)
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});
