const CACHE_NAME = 'mzansi-games-v6';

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
  '/memory-match',
  '/flappy-hadeda',
  '/eish-kom',
  '/potjiekos',
  '/mzansi-quiz',
  '/logic-puzzles',
  '/rank-rage'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('mzansi-games-') && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  
  // Handle Google Fonts - cache them for offline use
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        }).catch(() => {
          // Return empty response for fonts if offline
          return new Response('', { status: 200 });
        });
      })
    );
    return;
  }

  // Only handle same-origin requests for other resources
  if (url.origin !== location.origin) return;

  // Handle navigation requests (app routes)
  if (event.request.mode === 'navigate' || APP_ROUTES.includes(url.pathname)) {
    event.respondWith(
      caches.match('/').then((cachedResponse) => {
        if (cachedResponse) {
          // Try to update in background
          fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put('/', networkResponse.clone());
              });
            }
          }).catch(() => {});
          return cachedResponse;
        }
        return fetch(event.request);
      }).catch(() => {
        return caches.match('/');
      })
    );
    return;
  }

  // Handle other assets (JS, CSS, images)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Update cache in background for stale-while-revalidate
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
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
        // Fallback for documents
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});

// Handle messages from the app
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
