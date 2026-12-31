// Offline support: pages are fetched fresh when online and served from cache when not.
const CACHE = 'travel-explorer-v4';
const PAGES = ['/', '/places/', '/hotels/', '/provinces/', '/visitor-guide/', '/emergency/'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PAGES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const save = (response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((c) => c.put(request, copy));
    }
    return response;
  };

  // Hashed build files and photos do not change under the same name.
  const isStatic = /^\/(_next\/static|places\/.+\.|hotels\/.+\.)/.test(url.pathname);
  event.respondWith(
    isStatic
      ? caches.match(request).then((hit) => hit || fetch(request).then(save))
      : fetch(request).then(save).catch(() => caches.match(request, { ignoreSearch: true }))
  );
});
