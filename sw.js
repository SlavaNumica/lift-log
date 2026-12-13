const C = 'liftlog-v6';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if ((!own && !font) || /data\.bin$/.test(u.pathname)) return;
  const page = own && (r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname));
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: own });
    const net = fetch(r, page ? { cache: 'no-cache' } : undefined).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; });
    if (page) { const fast = await Promise.race([net.catch(() => null), new Promise(x => setTimeout(() => x(null), 2500))]); return fast || hit || net; }
    return hit || net.catch(() => hit);
  }));
});
