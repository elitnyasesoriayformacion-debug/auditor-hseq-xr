const V = 'ahxr-v3';
// Código (html/js/css): primero la red, así siempre se ve la última versión; sin internet usa la copia guardada.
// Recursos pesados (texturas, modelos, cielo): primero la copia guardada, y se guardan la primera vez que se usan.
const CORE = ['./', './index.html', './style.css', './app.js', './data.js', './quiz.js', './manifest.webmanifest', './lib/three.module.min.js', './lib/loaders/GLTFLoader.js', './lib/loaders/RGBELoader.js', './lib/utils/BufferGeometryUtils.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const isCode = e.request.mode === 'navigate' || /\.(html|js|css|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; })));
  }
});
