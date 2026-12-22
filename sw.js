const CACHE = 'el-bola-v69';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=69',
  './app.mjs?v=69',
  './game.mjs?v=69',
  './icons.mjs?v=69',
  './championship.mjs?v=69',
  './storage.mjs?v=69',
  './league-sync.mjs?v=69',
  './card-art.mjs?v=16',
  './trophies.mjs?v=69',
  './trophy-art.mjs?v=69',
  './mobile.mjs?v=69',
  './round-stats.mjs?v=69',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=69',
  './round-restart.mjs?v=69',
  './prefs.mjs?v=69',
  './share-card.mjs?v=69',
  './analytics.mjs?v=69',
  './menu-art.mjs?v=69',
  './menu-sheet-standard.webp?v=69',
  './menu-sheet-christmas.webp?v=69',
  './menu-sheet-ramadan.webp?v=69',
  './menu-sheet-eid-fitr.webp?v=69',
  './menu-sheet-eid-adha.webp?v=69',
  './menu-sheet-halloween.webp?v=69',
  './menu-sheet-sham-el-nessim.webp?v=69',
  './menu-sheet-summer.webp?v=69',
  './menu-sheet-neon.webp?v=69',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=69',
  './table-cards-ramadan.webp?v=69',
  './table-cards-eid-fitr.webp?v=69',
  './table-cards-eid-adha.webp?v=69',
  './table-cards-halloween.webp?v=69',
  './table-cards-sham-el-nessim.webp?v=69',
  './table-cards-summer.webp?v=69',
  './table-cards-neon.webp?v=69',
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
