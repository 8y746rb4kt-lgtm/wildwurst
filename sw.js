// Macht die App ohne Internet nutzbar. Antwortet aus dem Speicher und holt Neues im Hintergrund.
const SPEICHER = 'wildwurst-v1';
const DATEIEN = ['./', 'logo.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('wildwurst-') && n !== SPEICHER).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const schluessel = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(SPEICHER).then(async c => {
    const alt = await c.match(schluessel);
    const neu = fetch(e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(schluessel, r.clone()); return r; });
    if (alt) { e.waitUntil(neu.catch(() => {})); return alt; }
    return neu;
  }));
});
