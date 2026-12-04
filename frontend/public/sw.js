// Horizon 2046 offline fallback. When a page cannot load because the network
// is down, the browser shows the Pingo mini-game instead of its own error page
// (like Chrome's dinosaur). Only page navigations are touched, and only when
// the network fails: online, every request goes straight to the server and
// nothing of the app itself is cached, so a deploy is never served stale.
const CACHE = 'horizon2046-offline-v3';
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('horizon2046-offline-') && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // The game page itself: fresh from the network when online (and the saved
  // copy refreshed with it), the saved copy when offline.
  if (url.pathname === OFFLINE_URL) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(OFFLINE_URL, copy));
          }
          return response;
        })
        .catch(() => caches.match(OFFLINE_URL).then(cached => cached ?? Response.error())),
    );
    return;
  }

  if (request.mode !== 'navigate') return;
  event.respondWith(
    fetch(request).catch(() => caches.match(OFFLINE_URL).then(cached => cached ?? Response.error())),
  );
});
