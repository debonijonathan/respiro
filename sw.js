/* Respiro: service worker.
   - File del gioco: prima la rete (gli aggiornamenti arrivano subito), la cache solo se sei offline o la rete è lenta.
   - Font di Google: dalla cache, aggiornati in background (così il gioco ha i font anche offline).
   Se cambi la lista CORE o la logica qui sotto, incrementa VERSION. */
const VERSION = 'respiro-v3';
const CORE = ['./', 'index.html', 'style.css', 'game.js', 'giant.png', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const NET_TIMEOUT = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const timeout = ms => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: stale-while-revalidate
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION).then(async cache => {
      const hit = await cache.match(req);
      const fresh = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || fresh;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // File del gioco: rete prima, cache come ripiego
  e.respondWith(
    Promise.race([fetch(req), timeout(NET_TIMEOUT)])
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))
      )
  );
});
