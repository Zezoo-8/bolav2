const CACHE = 'el-bola-v89';
const MEDIA_CACHE = 'el-bola-media-v1';
const META_CACHE = 'el-bola-meta-v1';
const SEVEN_DAYS_MS = 7 * 24 * 3600 * 1000;

const CORE_PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css?v=89',
  './app.mjs?v=89',
  './game.mjs?v=89',
  './icons.mjs?v=89',
  './championship.mjs?v=89',
  './storage.mjs?v=89',
  './league-sync.mjs?v=89',
  './card-art.mjs?v=16',
  './card-backs.mjs?v=89',
  './daily-challenge.mjs?v=89',
  './key-rounds.mjs?v=89',
  './notifications.mjs?v=89',
  './rules-tutorial.mjs?v=89',
  './trophies.mjs?v=89',
  './trophy-art.mjs?v=89',
  './mobile.mjs?v=89',
  './round-stats.mjs?v=89',
  './timing.mjs?v=37',
  './match-commentary.mjs?v=89',
  './round-restart.mjs?v=89',
  './prefs.mjs?v=89',
  './share-card.mjs?v=89',
  './analytics.mjs?v=89',
  './menu-art.mjs?v=89',
  './online-engine.mjs?v=89',
  './cairo.ttf',
  './club-192.png?v=89',
  './apple-touch-icon.png?v=89',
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

async function readSwActivityMeta() {
  try {
    const c = await caches.open(META_CACHE);
    const res = await c.match('https://bola.meta/activity');
    if (!res) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function writeSwActivityMeta(meta) {
  try {
    const c = await caches.open(META_CACHE);
    await c.put('https://bola.meta/activity', new Response(JSON.stringify(meta), {
      headers: { 'content-type': 'application/json' }
    }));
  } catch {}
}

async function maybeShowWeeklyInactivityReminder() {
  const meta = await readSwActivityMeta();
  if (!meta || meta.weeklyReminder === false) return;
  const now = Date.now();
  const lastOpen = Number(meta.lastOpenedAt) || now;
  const lastShown = Number(meta.lastWeeklyShownAt) || 0;
  if (now - lastOpen >= SEVEN_DAYS_MS && now - lastShown >= SEVEN_DAYS_MS) {
    await writeSwActivityMeta({ ...meta, lastWeeklyShownAt: now });
    await self.registration.showNotification('البولة · الكوتشينة وحشتها قعدتكم!', {
      body: meta.line || 'بقالك ٧ أيام مفتحتش البولة.. التحدي اليومي وترابيزة الشلة مستنيينك!',
      icon: './club-192.png?v=89',
      badge: './club-192.png?v=89',
      dir: 'rtl',
      lang: 'ar-EG',
      tag: 'bola-weekly-reminder',
      data: { url: './#friendly' }
    });
  }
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
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MEDIA_CACHE && k !== META_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'WARM_THEME' && Array.isArray(data.urls)) {
    event.waitUntil(warmMediaUrls(data.urls));
  } else if (data.type === 'SYNC_ACTIVITY_PING') {
    event.waitUntil((async () => {
      const prev = (await readSwActivityMeta()) || {};
      await writeSwActivityMeta({
        ...prev,
        lastOpenedAt: Number(data.lastOpenedAt) || Date.now(),
        weeklyReminder: data.weeklyReminder !== false,
        line: data.line || prev.line || ''
      });
    })());
  }
});

self.addEventListener('periodicsync', event => {
  if (event.tag === 'bola-weekly-check') {
    event.waitUntil(maybeShowWeeklyInactivityReminder());
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || './#menu';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (targetUrl && 'navigate' in client) {
            try { client.navigate(targetUrl); } catch {}
          }
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.pathname.includes('/api/')) return;
  if (url.origin !== self.location.origin) return;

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
