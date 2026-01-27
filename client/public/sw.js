const CACHE_NAME = 'mzansi-games-v7';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-512.png',
  '/icon-192.png',
  '/favicon.png',
  '/games/eish-kom/words.json',
  '/games/potjiekos/levels.json',
  '/games/flappy-hadeda/beetle.png',
  '/games/flappy-hadeda/boulder-floor.png',
  '/games/flappy-hadeda/boulders_left.png',
  '/games/flappy-hadeda/boulders.png',
  '/games/flappy-hadeda/boulders_right.png',
  '/games/flappy-hadeda/Fynbos.png',
  '/games/flappy-hadeda/grassland.png',
  '/games/flappy-hadeda/hadedaflap.png',
  '/games/flappy-hadeda/hadeda.png',
  '/games/flappy-hadeda/hadeda.svg',
  '/games/flappy-hadeda/kota.png',
  '/games/flappy-hadeda/kota-shop.png',
  '/games/flappy-hadeda/mountain.png',
  '/games/flappy-hadeda/penguin.png',
  '/games/flappy-hadeda/scream.mp3',
  '/games/flappy-hadeda/sowetotowers.png',
  '/games/flappy-hadeda/Spaza.png',
  '/games/flappy-hadeda/tablemountain.png',
  '/games/flappy-hadeda/wall.png',
  '/games/flappy-hadeda/wall.svg',
  '/images/backgrounds/bg-beach.webp',
  '/images/backgrounds/bg-drakensberg.jpg',
  '/images/backgrounds/bg-safari.jpg',
  '/images/backgrounds/bg-soweto.jpg',
  '/images/backgrounds/bg-tablemountain.jpg',
  '/images/backgrounds/bg-township.webp',
  '/images/backgrounds/card-back.jpg',
  '/images/cards/mixed/amagwinya.png',
  '/images/cards/mixed/amapiano.png',
  '/images/cards/mixed/baboon.png',
  '/images/cards/mixed/bokaap.png',
  '/images/cards/mixed/boulders_beach.png',
  '/images/cards/mixed/braai.png',
  '/images/cards/mixed/cape_point.png',
  '/images/cards/mixed/cederberg.png',
  '/images/cards/mixed/chakalaka.png',
  '/images/cards/mixed/cheetah.png',
  '/images/cards/mixed/drakensberg.png',
  '/images/cards/mixed/dungbeetle.png',
  '/images/cards/mixed/giraffe.png',
  '/images/cards/mixed/hadeda.png',
  '/images/cards/mixed/hippo.png',
  '/images/cards/mixed/karoo.png',
  '/images/cards/mixed/koo_beans.png',
  '/images/cards/mixed/lion.png',
  '/images/cards/mixed/pilchards.png',
  '/images/cards/mixed/puff_adder.png',
  '/images/cards/mixed/sanipass.png',
  '/images/cards/mixed/shweshwe.png',
  '/images/cards/mixed/soweto.png',
  '/images/cards/mixed/spaza.png',
  '/images/cards/mixed/sunlight.png',
  '/images/cards/mixed/table_mountain.png',
  '/images/cards/mixed/taxi.png',
  '/images/cards/mixed/wildebeest.png',
  '/images/cards/mixed/zebra.png'
];

const APP_ROUTES = [
  '/',
  '/memory-match',
  '/flappy-hadeda',
  '/eish-kom',
  '/potjiekos',
  '/mzansi-quiz',
  '/logic-puzzles',
  '/rank-rage'
];

const RUNTIME_CACHE = 'mzansi-runtime-v7';

self.addEventListener('install', (event) => {
  console.log('[SW] Installing MzansiGames v7...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching static assets...');
      return cache.addAll(STATIC_ASSETS);
    }).then(() => {
      console.log('[SW] Install complete');
      return self.skipWaiting();
    }).catch((err) => {
      console.error('[SW] Install failed:', err);
    })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => 
            (name.startsWith('mzansi-games-') || name.startsWith('mzansi-runtime-')) && 
            name !== CACHE_NAME && 
            name !== RUNTIME_CACHE
          )
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => {
      console.log('[SW] Claiming clients...');
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          }).catch(() => {
            return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
          });
        });
      })
    );
    return;
  }

  if (url.origin !== location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).then((response) => {
        return response;
      }).catch(() => {
        return new Response(JSON.stringify({ error: 'Offline - scores will sync when online' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  if (event.request.mode === 'navigate' || APP_ROUTES.includes(url.pathname)) {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put('/', responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        return caches.match('/').then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return new Response('Offline - Please check your connection', {
            status: 503,
            headers: { 'Content-Type': 'text/html' }
          });
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkResponse.clone());
            });
          }
        }).catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        caches.open(RUNTIME_CACHE).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
        if (event.request.destination === 'image') {
          return new Response('', { status: 200 });
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-scores') {
    event.waitUntil(syncScores());
  }
});

async function syncScores() {
  const pendingScores = await getPendingScores();
  for (const score of pendingScores) {
    try {
      await fetch(score.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(score.data)
      });
      await removePendingScore(score.id);
    } catch (err) {
      console.log('[SW] Score sync failed, will retry:', err);
    }
  }
}

async function getPendingScores() {
  return [];
}

async function removePendingScore(id) {
}
