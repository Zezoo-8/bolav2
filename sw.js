const CACHE = 'el-bola-v81';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=81',
  './app.mjs?v=81',
  './game.mjs?v=81',
  './icons.mjs?v=81',
  './championship.mjs?v=81',
  './storage.mjs?v=81',
  './league-sync.mjs?v=81',
  './card-art.mjs?v=16',
  './trophies.mjs?v=81',
  './trophy-art.mjs?v=81',
  './mobile.mjs?v=81',
  './round-stats.mjs?v=81',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=81',
  './round-restart.mjs?v=81',
  './prefs.mjs?v=81',
  './share-card.mjs?v=81',
  './analytics.mjs?v=81',
  './menu-art.mjs?v=81',
  './online-engine.mjs?v=81',
  './menu-sheet-standard.webp?v=81',
  './menu-sheet-christmas.webp?v=81',
  './menu-sheet-ramadan.webp?v=81',
  './menu-sheet-eid-fitr.webp?v=81',
  './menu-sheet-eid-adha.webp?v=81',
  './menu-sheet-halloween.webp?v=81',
  './menu-sheet-sham-el-nessim.webp?v=81',
  './menu-sheet-summer.webp?v=81',
  './menu-sheet-neon.webp?v=81',
  './cairo.ttf',
  './club-192.png?v=81',
  './apple-touch-icon.png?v=81',
  './table-cards.webp',
  './table-cards-christmas.webp?v=81',
  './table-cards-ramadan.webp?v=81',
  './table-cards-eid-fitr.webp?v=81',
  './table-cards-eid-adha.webp?v=81',
  './table-cards-halloween.webp?v=81',
  './table-cards-sham-el-nessim.webp?v=81',
  './table-cards-summer.webp?v=81',
  './table-cards-neon.webp?v=81',
  './league-heritage.webp',
  './league-deco.webp',
  './league-poster.webp',
  './league-noir.webp',
  './trophy-enamel.webp',
  './trophy-ink.webp',
  './trophy-neon.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.includes('/api/')) return;
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: false }).then(r => r || caches.match('./index.html')))
  );
});
