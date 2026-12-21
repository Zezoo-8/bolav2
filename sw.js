const CACHE = 'el-bola-v59';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=59',
  './app.mjs?v=59',
  './game.mjs?v=59',
  './icons.mjs?v=59',
  './championship.mjs?v=59',
  './storage.mjs?v=59',
  './league-sync.mjs?v=59',
  './card-art.mjs?v=16',
  './trophies.mjs?v=59',
  './trophy-art.mjs?v=59',
  './mobile.mjs?v=59',
  './round-stats.mjs?v=59',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=59',
  './round-restart.mjs?v=59',
  './prefs.mjs?v=59',
  './share-card.mjs?v=59',
  './analytics.mjs?v=59',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=59',
  './table-cards-ramadan.webp?v=59',
  './table-cards-eid-fitr.webp?v=59',
  './table-cards-eid-adha.webp?v=59',
  './table-cards-halloween.webp?v=59',
  './table-cards-sham-el-nessim.webp?v=59',
  './table-cards-summer.webp?v=59',
  './table-cards-neon.webp?v=59',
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
