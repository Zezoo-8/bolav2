const CACHE = 'el-bola-v63';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=63',
  './app.mjs?v=63',
  './game.mjs?v=63',
  './icons.mjs?v=63',
  './championship.mjs?v=63',
  './storage.mjs?v=63',
  './league-sync.mjs?v=63',
  './card-art.mjs?v=16',
  './trophies.mjs?v=63',
  './trophy-art.mjs?v=63',
  './mobile.mjs?v=63',
  './round-stats.mjs?v=63',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=63',
  './round-restart.mjs?v=63',
  './prefs.mjs?v=63',
  './share-card.mjs?v=63',
  './analytics.mjs?v=63',
  './menu-art.mjs?v=63',
  './menu-present.webp?v=63',
  './menu-online.webp?v=63',
  './menu-history.webp?v=63',
  './menu-archive.webp?v=63',
  './menu-players.webp?v=63',
  './menu-trophies.webp?v=63',
  './menu-analytics.webp?v=63',
  './menu-settings.webp?v=63',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=63',
  './table-cards-ramadan.webp?v=63',
  './table-cards-eid-fitr.webp?v=63',
  './table-cards-eid-adha.webp?v=63',
  './table-cards-halloween.webp?v=63',
  './table-cards-sham-el-nessim.webp?v=63',
  './table-cards-summer.webp?v=63',
  './table-cards-neon.webp?v=63',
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
    fetch(event.request)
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
