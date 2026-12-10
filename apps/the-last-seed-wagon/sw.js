const PREFIX = 'mundus-seed-wagon-';
const CACHE = PREFIX + 'v6';
const FILES = [
  './', './index.html', './trail.css', './trail.mjs', './engine.mjs', './data.mjs', './book.json', './old-wagon.svg',
  './frontier.html', './frontier.css', './frontier.mjs', './frontier-engine.mjs', './frontier-world.mjs',
  './trail-trade.mjs', './trail-stories.mjs',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
  '../../theme.css', '../../install.css', '../../install.mjs',
];
const urls = new Set(FILES.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (!urls.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(url.href);
    return cached || fetch(request);
  }));
});
