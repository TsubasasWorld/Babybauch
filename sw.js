/* Offline-Cache: App läuft nach dem ersten Öffnen ohne Internet. Daten gehen nur mit Live-Abgleich raus, und dann verschlüsselt (sync.js). */
const CACHE = 'babybauch-v30';
const FILES = ['./', 'index.html', 'style.css', 'schrift/figtree.woff2', 'logik.js', 'daten.js', 'wissen.js', 'bot.js', 'essen.js', 'plan.js', 'praeparate.js', 'papa.js', 'bilder.js', 'sync.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netz zuerst (damit Updates ankommen), sonst Cache
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
