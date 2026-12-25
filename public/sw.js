const C = 'unfiltered-v1'
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(async c => {
  const html = await (await fetch('/')).text()
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1])
  await c.addAll(['/', '/manifest.webmanifest', ...assets])
})); self.skipWaiting() })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return
  // network first, cache as the offline fallback
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)) } return r })
    .catch(async () => (await caches.match(e.request, { ignoreVary: true })) ?? (await caches.match('/'))))
})
