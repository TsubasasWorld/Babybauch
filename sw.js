/* Offline-Cache: App läuft nach dem ersten Öffnen ohne Internet. Daten gehen nur mit Live-Abgleich raus, und dann verschlüsselt (sync.js). */
const CACHE = 'babybauch-v34';
const FILES = ['./', 'index.html', 'style.css', 'schrift/figtree.woff2', 'schrift/gabriela.woff2', 'logik.js', 'daten.js', 'wissen.js', 'bot.js', 'essen.js', 'plan.js', 'praeparate.js', 'papa.js', 'bilder.js', 'sync.js', 'push.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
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
// Benachrichtigung „Ich brauch was“ (push.js). Immer etwas anzeigen, sonst nimmt das iPhone die Anmeldung weg.
self.addEventListener('push', (e) => {
  let t = ''; try { t = String(e.data.json().t || '').slice(0, 200); } catch (x) { /* ohne Text */ }
  e.waitUntil(self.registration.showNotification('Sie braucht was', { body: t || 'Schau in die App.', icon: 'icon-192.png', tag: 'wunsch', renotify: true }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow('./'))));
});
