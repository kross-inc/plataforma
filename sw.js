/* Evalúa v10m: service worker para modo sin conexión. Cachea el shell de
   la app (HTML, JS, CSS, logo, datos T1 y manifest) para que cargue sin
   señal. Las llamadas a Supabase y a las funciones de Netlify siempre
   van a la red: nunca se cachean. El código (app.js, styles.css) se pide
   a la red primero y solo usa la caché sin señal: así la app instalada
   se actualiza al abrirla con señal, en vez de quedarse con la versión
   vieja. Al publicar una versión nueva se cambia el nombre del caché y
   el worker nuevo toma el control. */
const CACHE = 'evalua-v10aj';
const SHELL = ['./', 'index.html', 'app.js', 'styles.css', 'logo.png', 'supabase-config.js', 'manifest.json', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return; // Supabase va a la red
  if (u.pathname.startsWith('/.netlify/')) return; // funciones van a la red
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(hit => hit || fetch(e.request).catch(() => caches.match('index.html'))));
    return;
  }
  // El código se pide a la red primero (sin señal, caché): la app
  // instalada se actualiza al abrirla, no se queda con la versión vieja.
  if (u.pathname.endsWith('/app.js') || u.pathname.endsWith('/styles.css')) {
    e.respondWith(fetch(e.request).then(r => {
      if (r && r.ok) { let c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    if (hit) return hit;
    return fetch(e.request).then(r => {
      if (r && r.ok) { let c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); }
      return r;
    }).catch(() => null);
  }));
});
