const CACHE = 'el-bola-v64';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=64',
  './app.mjs?v=64',
  './game.mjs?v=64',
  './icons.mjs?v=64',
  './championship.mjs?v=64',
  './storage.mjs?v=64',
  './league-sync.mjs?v=64',
  './card-art.mjs?v=16',
  './trophies.mjs?v=64',
  './trophy-art.mjs?v=64',
  './mobile.mjs?v=64',
  './round-stats.mjs?v=64',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=64',
  './round-restart.mjs?v=64',
  './prefs.mjs?v=64',
  './share-card.mjs?v=64',
  './analytics.mjs?v=64',
  './menu-art.mjs?v=64',
  './menu-present.webp?v=64',
  './menu-online.webp?v=64',
  './menu-history.webp?v=64',
  './menu-archive.webp?v=64',
  './menu-players.webp?v=64',
  './menu-trophies.webp?v=64',
  './menu-analytics.webp?v=64',
  './menu-settings.webp?v=64',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=64',
  './table-cards-ramadan.webp?v=64',
  './table-cards-eid-fitr.webp?v=64',
  './table-cards-eid-adha.webp?v=64',
  './table-cards-halloween.webp?v=64',
  './table-cards-sham-el-nessim.webp?v=64',
  './table-cards-summer.webp?v=64',
  './table-cards-neon.webp?v=64',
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
