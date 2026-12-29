importScripts('db.js');
const CACHE = 'qiroat-v1';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const ISI = ['./','index.html','config.js','db.js','app.js','manifest.json','icon-192.png',LIB];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ISI))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'POST' && u.pathname.endsWith('/bagikan')) {
    e.respondWith((async () => {
      const f = (await r.formData()).get('berkas');
      if (f) await idb('bagi', 'put', f, 'masuk');
      return Response.redirect('./', 303);
    })());
  } else if (r.method === 'GET' && (u.origin === location.origin || r.url === LIB)) {
    e.respondWith(fetch(r).then(h => { if (h.ok) { const s = h.clone(); caches.open(CACHE).then(c => c.put(r, s)); } return h; })
      .catch(() => caches.match(r, {ignoreSearch: true})));
  }
});
