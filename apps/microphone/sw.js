const CACHE = 'mundus-microphone-v2';
const assets = ['./', './index.html', './guard.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', '../../theme.css', '../../install.css', '../../install.mjs'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(assets)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mundus-microphone-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !assets.some(path => new URL(path, self.location.href).href === e.request.url)) return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.open(CACHE)).match(e.request)));
});
