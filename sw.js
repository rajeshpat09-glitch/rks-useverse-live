/* RKS UseVerse Service Worker — Offline-First App Shell */
const CACHE_NAME = 'rks-useverse-v22';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './qr.js',
  './sandboxes.js',
  './app.js',
  './manifest.json',
  './assets/hero-cosmos.webp',
  './assets/hero-cosmos.jpg',
  './assets/rks-banner.webp',
  './assets/rks-logo-badge.webp',
  './assets/fb-feature.webp',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/firebase-applet-config.json') || url.pathname.endsWith('/healthz')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
