const CACHE = 'el-bola-v66';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=66',
  './app.mjs?v=66',
  './game.mjs?v=66',
  './icons.mjs?v=66',
  './championship.mjs?v=66',
  './storage.mjs?v=66',
  './league-sync.mjs?v=66',
  './card-art.mjs?v=16',
  './trophies.mjs?v=66',
  './trophy-art.mjs?v=66',
  './mobile.mjs?v=66',
  './round-stats.mjs?v=66',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=66',
  './round-restart.mjs?v=66',
  './prefs.mjs?v=66',
  './share-card.mjs?v=66',
  './analytics.mjs?v=66',
  './menu-art.mjs?v=66',
  './menu-sheet-standard.webp?v=66',
  './menu-sheet-christmas.webp?v=66',
  './menu-sheet-ramadan.webp?v=66',
  './menu-sheet-eid-fitr.webp?v=66',
  './menu-sheet-eid-adha.webp?v=66',
  './menu-sheet-halloween.webp?v=66',
  './menu-sheet-sham-el-nessim.webp?v=66',
  './menu-sheet-summer.webp?v=66',
  './menu-sheet-neon.webp?v=66',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=66',
  './table-cards-ramadan.webp?v=66',
  './table-cards-eid-fitr.webp?v=66',
  './table-cards-eid-adha.webp?v=66',
  './table-cards-halloween.webp?v=66',
  './table-cards-sham-el-nessim.webp?v=66',
  './table-cards-summer.webp?v=66',
  './table-cards-neon.webp?v=66',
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
