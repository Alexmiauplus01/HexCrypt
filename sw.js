// Service worker de HEXCRYPT (generado por tools/build-site.sh): el juego funciona sin conexión.
// Los archivos llevan la versión en la URL, así que se sirven desde la caché; la página y version.json
// se piden primero a la red (para recibir versiones nuevas) y, sin conexión, se usa la copia guardada.
const VERSION = '8e0f6ba-202612071721';
const CACHE = 'hexcrypt-' + VERSION;
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "css/style.css?v=8e0f6ba-202612071721", "js/util.js?v=8e0f6ba-202612071721", "js/font.js?v=8e0f6ba-202612071721", "js/art.js?v=8e0f6ba-202612071721", "js/assets.js?v=8e0f6ba-202612071721", "js/sprites.js?v=8e0f6ba-202612071721", "js/audio.js?v=8e0f6ba-202612071721", "js/world.js?v=8e0f6ba-202612071721", "js/dungeon.js?v=8e0f6ba-202612071721", "js/render.js?v=8e0f6ba-202612071721", "js/classes.js?v=8e0f6ba-202612071721", "js/skills.js?v=8e0f6ba-202612071721", "js/vfx.js?v=8e0f6ba-202612071721", "js/ambient.js?v=8e0f6ba-202612071721", "js/ui.js?v=8e0f6ba-202612071721", "js/controls.js?v=8e0f6ba-202612071721", "js/enemies.js?v=8e0f6ba-202612071721", "js/game.js?v=8e0f6ba-202612071721", "js/shop.js?v=8e0f6ba-202612071721", "js/items.js?v=8e0f6ba-202612071721", "js/elites.js?v=8e0f6ba-202612071721", "js/puzzles.js?v=8e0f6ba-202612071721", "js/labyrinth.js?v=8e0f6ba-202612071721", "js/chains.js?v=8e0f6ba-202612071721", "js/tips.js?v=8e0f6ba-202612071721", "js/save.js?v=8e0f6ba-202612071721", "js/touch.js?v=8e0f6ba-202612071721", "js/gamepad.js?v=8e0f6ba-202612071721", "js/stats.js?v=8e0f6ba-202612071721"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('hexcrypt-') || k.startsWith('cryptfall-')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url), page = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html'), live = url.pathname.endsWith('version.json');
  if (page || live) { // primero la red; sin conexión, lo guardado
    e.respondWith(fetch(req).then(r => { if (page && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./', cp)); } return r; })
      .catch(() => caches.match(page ? './' : req, { ignoreSearch: live })));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
});
