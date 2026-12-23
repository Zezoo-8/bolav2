const CACHE = 'el-bola-v84';
const MEDIA_CACHE = 'el-bola-media-v1';

// Core app shell + default theme ONLY (~750 KB compressed vs 7.7 MB previously).
// Other themes, card art sheets, and trophy sheets load lazily on demand into MEDIA_CACHE.
const CORE_PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=84',
  './app.mjs?v=84',
  './game.mjs?v=84',
  './icons.mjs?v=84',
  './championship.mjs?v=84',
  './storage.mjs?v=84',
  './league-sync.mjs?v=84',
  './card-art.mjs?v=16',
  './trophies.mjs?v=84',
  './trophy-art.mjs?v=84',
  './mobile.mjs?v=84',
  './round-stats.mjs?v=84',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=84',
  './round-restart.mjs?v=84',
  './prefs.mjs?v=84',
  './share-card.mjs?v=84',
  './analytics.mjs?v=84',
  './menu-art.mjs?v=84',
  './online-engine.mjs?v=84',
  './cairo.ttf',
  './club-192.png?v=84',
  './apple-touch-icon.png?v=84',
  './menu-sheet-christmas.webp',
  './table-cards-christmas.webp'
];

const isStaticMedia = pathname => /\.(?:webp|ttf|png)$/i.test(pathname);

async function warmMediaUrls(urls) {
  if (!Array.isArray(urls) || !urls.length) return;
  const cache = await caches.open(MEDIA_CACHE);
  await Promise.all(urls.map(async rawUrl => {
    try {
      const req = new Request(rawUrl, { credentials: 'same-origin' });
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return;
      const res = await fetch(req);
      if (res.ok) await cache.put(req, res);
    } catch {}
  }));
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE_PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MEDIA_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  const data = event.data;
  if (data && data.type === 'WARM_THEME' && Array.isArray(data.urls)) {
    event.waitUntil(warmMediaUrls(data.urls));
  }
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.includes('/api/')) return;
  if (url.origin !== self.location.origin) return;

  // Lazy Cache-First for static media (.webp themes/cards/trophies, font, icons)
  if (isStaticMedia(url.pathname)) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async mediaCache => {
        const cached = await mediaCache.match(event.request, { ignoreSearch: true })
          || await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        try {
          const res = await fetch(event.request);
          if (res.ok) mediaCache.put(event.request, res.clone());
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Network-First with offline fallback for HTML/JS/CSS app shell
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: false }).then(r => r || caches.match('./index.html')))
  );
});
