const PREFIX = 'mundus-passage-of-the-day-';
const CACHE = PREFIX + 'v5';
const SHELL = [
  './', './index.html', './passage.css', './passage.mjs', './study.mjs', './gill.mjs', './close-readings.mjs', './pdf.mjs', './cover.webp',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', '../../theme.css', '../../install.css',
  '../../install.mjs', './data/index.json', './vendor/jspdf.umd.min.js', './vendor/DejaVuSerif.ttf',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  const { type, code, volume } = event.data ?? {};
  if (type !== 'cache-book' || !/^[A-Z1-3][A-Z0-9]{2}$/.test(code)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const extras = Number.isInteger(volume) && volume >= 0 && volume <= 10 ? [`./data/readings-${volume}.json.gz`] : [];
    for (const path of [...extras, `./data/${code}.json`, `./data/${code}-notes.json`, `./data/${code}-henry.json`, `./data/${code}-gill.json.gz`]) {
      if (!await cache.match(path)) await cache.add(path);
    }
  })().catch(() => {}));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  const shared = ['../../theme.css', '../../install.css', '../../install.mjs']
    .some(path => new URL(path, scope).pathname === url.pathname);
  if (!shared && !url.pathname.startsWith(scope.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try {
        return await fetch(request);
      } catch {
        return await cache.match('./index.html') || Response.error();
      }
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
