// Gym · funciona sin conexión: sirve la app desde la caché y la actualiza por detrás.
// Al cambiar cualquier archivo de la app, sube la versión de C (y VERSION en app.js, que es lo que mira
// el botón Ajustes → Buscar actualización).
const C = 'gym-v6';
const FILES = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'fonts/barlow-condensed-latin-500-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2',
  'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-500-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2'];
// Instala siempre archivos recién bajados: sin pasar por la caché del navegador ni la de GitHub Pages
// (antes podía instalar una copia de hasta 10 minutos antes).
const fresh = f => fetch(f + '?v=' + C, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(f); return r; });
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => fresh(f).then(r => c.put(f, r)))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.cache === 'no-store') return; // comprobación de versión nueva: directa a internet
  e.respondWith(caches.open(C).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || new Response('Sin conexión', { status: 503 });
  }));
});
