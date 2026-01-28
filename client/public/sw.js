const CACHE_VERSION = 'v10';
const STATIC_CACHE = `mzansi-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `mzansi-dynamic-${CACHE_VERSION}`;
const FONT_CACHE = 'mzansi-fonts-v1';

const CORE_ASSETS = [
  '/',
  '/manifest.json',
  '/icon-512.png',
  '/icon-192.png',
  '/favicon.png'
];

const GAME_DATA = [
  '/games/eish-kom/words.json',
  '/games/potjiekos/levels.json'
];

const FLAPPY_HADEDA_ASSETS = [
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
  '/games/flappy-hadeda/wall.svg'
];

const POTJIEKOS_ASSETS = [
  '/games/potjiekos/pot_isolated.png',
  '/games/potjiekos/table_bg.png'
];

const BACKGROUND_ASSETS = [
  '/images/backgrounds/bg-beach.webp',
  '/images/backgrounds/bg-drakensberg.jpg',
  '/images/backgrounds/bg-safari.jpg',
  '/images/backgrounds/bg-soweto.jpg',
  '/images/backgrounds/bg-tablemountain.jpg',
  '/images/backgrounds/bg-township.webp',
  '/images/backgrounds/card-back.jpg'
];

const CARD_ASSETS = [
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

const OTHER_ASSETS = [
  '/images/rankrage-bg.png'
];

const ALL_STATIC_ASSETS = [
  ...CORE_ASSETS,
  ...GAME_DATA,
  ...FLAPPY_HADEDA_ASSETS,
  ...POTJIEKOS_ASSETS,
  ...BACKGROUND_ASSETS,
  ...CARD_ASSETS,
  ...OTHER_ASSETS
];

const APP_ROUTES = [
  '/',
  '/memory-match',
  '/flappy-hadeda',
  '/eish-kom',
  '/potjiekos',
  '/mzansi-quiz',
  '/logic-puzzles',
  '/rank-rage',
  '/bushveld-mastermind'
];

self.addEventListener('install', (event) => {
  console.log(`[SW] Installing MzansiGames ${CACHE_VERSION}...`);
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('[SW] Caching all assets...');
      return Promise.allSettled(
        ALL_STATIC_ASSETS.map(asset => 
          cache.add(asset).catch(err => {
            console.log(`[SW] Asset skipped: ${asset}`);
            return null;
          })
        )
      );
    }).then(() => {
      console.log('[SW] Install complete');
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            const isMzansiCache = name.startsWith('mzansi-');
            const isCurrentCache = name === STATIC_CACHE || name === DYNAMIC_CACHE || name === FONT_CACHE;
            return isMzansiCache && !isCurrentCache;
          })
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
    event.respondWith(handleFontRequest(event.request));
    return;
  }

  if (url.origin !== location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(event.request));
    return;
  }

  if (event.request.mode === 'navigate' || APP_ROUTES.includes(url.pathname)) {
    event.respondWith(handleNavigationRequest(event.request));
    return;
  }

  event.respondWith(handleStaticRequest(event.request));
});

async function handleFontRequest(request) {
  const cache = await caches.open(FONT_CACHE);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    return new Response('', { status: 200, headers: { 'Content-Type': 'text/css' } });
  }
}

async function handleApiRequest(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: 'You are offline. Scores will sync when back online.',
        offline: true 
      }),
      { 
        status: 503, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}

async function handleNavigationRequest(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put('/', networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match('/');
    if (cachedResponse) {
      return cachedResponse;
    }
    return new Response(
      `<!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>MzansiGames - Offline</title>
          <style>
            body { 
              font-family: system-ui, sans-serif; 
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              color: white;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              text-align: center;
              padding: 20px;
            }
            .container { max-width: 400px; }
            h1 { color: #e91e63; margin-bottom: 16px; }
            p { color: #94a3b8; margin-bottom: 24px; }
            button {
              background: #e91e63;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              font-size: 16px;
              cursor: pointer;
            }
            button:hover { background: #c2185b; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Eish! You're Offline</h1>
            <p>No worries - MzansiGames will be back when you have a connection.</p>
            <button onclick="location.reload()">Try Again</button>
          </div>
        </body>
      </html>`,
      { 
        status: 503, 
        headers: { 'Content-Type': 'text/html' } 
      }
    );
  }
}

async function handleStaticRequest(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    fetch(request).then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        caches.open(DYNAMIC_CACHE).then((cache) => {
          cache.put(request, networkResponse.clone());
        });
      }
    }).catch(() => {});
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    if (request.destination === 'image') {
      return new Response('', { status: 200 });
    }
    return new Response('Offline', { status: 503 });
  }
}

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }

  if (event.data === 'clearCache') {
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter(name => name.startsWith('mzansi-')).map(name => caches.delete(name))
      );
    }).then(() => {
      event.ports[0].postMessage({ success: true });
    });
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-scores') {
    event.waitUntil(syncScores());
  }
});

async function syncScores() {
  console.log('[SW] Background sync triggered');
}
