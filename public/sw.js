const C = 'unfiltered-v2'
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(async c => {
  const html = await (await fetch('./')).text()
  const assets = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map(m => m[1])
  await c.addAll(['./', './manifest.webmanifest', ...assets])
})); self.skipWaiting() })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return
  // network first, cache as the offline fallback
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)) } return r })
    .catch(async () => (await caches.match(e.request, { ignoreVary: true })) ?? (await caches.match('./'))))
})

const PINGS = [['Jade', 'Reemmm, where have you been? 😭'], ['Jade', 'Girl, you need to hear this.'], ['Sam', 'Found something that feels like your vibe.'], ['Casey', 'Got five minutes? Let’s catch up.'], ['Jade', 'Remember that ridiculous story I told you?']]
self.addEventListener('push', e => {
  const [title, body] = PINGS[new Date().getDate() % PINGS.length]
  e.waitUntil(self.registration.showNotification(title, { body, icon: './icon-192.png', badge: './icon-192.png', tag: 'daily', data: { url: `./?call=${title.toLowerCase()}` } }))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  const url = e.notification.data?.url ?? './'
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => w[0] ? w[0].focus().then(c => c.navigate(url)) : self.clients.openWindow(url)))
})
