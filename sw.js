const CACHE = 'el-bola-v58';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=58',
  './app.mjs?v=58',
  './game.mjs?v=58',
  './icons.mjs?v=58',
  './championship.mjs?v=58',
  './storage.mjs?v=58',
  './league-sync.mjs?v=58',
  './card-art.mjs?v=16',
  './trophies.mjs?v=58',
  './trophy-art.mjs?v=58',
  './mobile.mjs?v=58',
  './round-stats.mjs?v=58',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=58',
  './round-restart.mjs?v=58',
  './prefs.mjs?v=58',
  './share-card.mjs?v=58',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
  './table-cards-christmas.webp?v=58',
  './table-cards-ramadan.webp?v=58',
  './table-cards-eid-fitr.webp?v=58',
  './table-cards-eid-adha.webp?v=58',
  './table-cards-halloween.webp?v=58',
  './table-cards-sham-el-nessim.webp?v=58',
  './table-cards-summer.webp?v=58',
  './table-cards-neon.webp?v=58',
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
