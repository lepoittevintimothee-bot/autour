const CACHE = 'autour-v1-30';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; }).catch(() => caches.match('index.html'))));
});
/* Notifications push, appli fermée : le message ne contient rien du carnet */
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = {}; }
  const urgent = m.kind === 'urgent';
  e.waitUntil(self.registration.showNotification(m.title || 'Autour', { body: m.body || 'Du nouveau dans le carnet.', tag: 'autour-' + (m.kind || 'note'), renotify: true, requireInteraction: urgent, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: urgent ? [300, 120, 300, 120, 300] : [150], data: { route: m.kind === 'rdv' || m.kind === 'rdvfree' ? 'agenda' : 'cahier' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const route = (e.notification.data && e.notification.data.route) || 'cahier';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate && c.navigate(new URL('./#/' + route, self.registration.scope).href); return c.focus(); } }
    return self.clients.openWindow('./#/' + route);
  }));
});
