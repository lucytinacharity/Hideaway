// Keeps a copy of the app on the iPad so it opens offline.
// New versions download quietly and appear the next time it's opened.
const CACHE = 'hideaway-app';
const FILES = ['./', 'manifest.webmanifest', 'rosie.webp', 'stickers0.webp', 'stickers1.webp', 'bricolage.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = caches.open(CACHE).then(cache =>
    fetch(e.request.mode === 'navigate' ? './' : e.request, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await cache.put(key, r.clone());
      return r;
    }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
