const CACHE = 'el-bola-v52';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=52',
  './app.mjs?v=52',
  './game.mjs?v=52',
  './icons.mjs?v=52',
  './championship.mjs?v=52',
  './storage.mjs?v=52',
  './league-sync.mjs?v=52',
  './card-art.mjs?v=16',
  './trophies.mjs?v=52',
  './trophy-art.mjs?v=52',
  './mobile.mjs?v=52',
  './round-stats.mjs?v=52',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=52',
  './round-restart.mjs?v=52',
  './cairo.ttf',
  './club-192.png',
  './apple-touch-icon.png',
  './table-cards.webp',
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
