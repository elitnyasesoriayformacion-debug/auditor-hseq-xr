const V = 'ahxr-v2';
// Núcleo mínimo: lo demás (texturas, modelos, cielo) se guarda en caché la primera vez que se usa.
const FILES = ['./', './index.html', './style.css', './app.js', './data.js', './manifest.webmanifest', './lib/three.module.min.js', './lib/loaders/GLTFLoader.js', './lib/loaders/RGBELoader.js', './lib/utils/BufferGeometryUtils.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    if (hit) { fetch(e.request).then(r => { if (r.ok) caches.open(V).then(c => c.put(e.request, r)); }).catch(() => {}); return hit; }
    return fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; });
  }));
});
