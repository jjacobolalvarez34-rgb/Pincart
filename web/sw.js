/* Pincart · trabajador de servicio: la app abre y funciona sin internet.
   - Al instalarse guarda todo lo necesario (la lista la completa scripts/sitio.mjs al publicar).
   - Archivos de la app: primero lo guardado, sin esperar la red.
   - Datos de tiendas (tiendas/*.json): se responde con lo guardado y se actualiza en segundo plano.
   Nunca deja una pantalla esperando la red. */
const VERSION = 'pincart-dev';
const ARCHIVOS = /*ARCHIVOS*/[];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pincart-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const datos = /\/tiendas\/[^/]+\.json$/.test(u.pathname);
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardado = await c.match(q, { ignoreSearch: !datos });
    const red = fetch(q).then(r => { if (r.ok) c.put(q, r.clone()); return r; });
    if (guardado) { if (datos) e.waitUntil(red.catch(() => {})); return guardado; }
    return red.catch(() => c.match('./index.html'));
  }));
});
