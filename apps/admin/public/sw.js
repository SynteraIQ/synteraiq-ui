// Service Worker for offline support and push notifications

const CACHE_NAME = 'segs-cache-v1';
const OFFLINE_CACHE_NAME = 'segs-offline-v1';

// Pages and assets to cache for offline support
const STATIC_CACHE_URLS = [
  // Note: Update these paths based on your actual build output
  '/',
  '/offline.html', // Create a fallback offline page
];

// Dynamic cache patterns for ask-segs page
const CACHE_PATTERNS = [
  /\/.*\/knowledge\/ask-segs/,
  /\/_next\/static\/.*/,
  /\/_next\/image.*/,
  /\/api\/health/,
];

// Install event - cache essential files
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Try to cache static URLs, but don't fail installation if some fail
      return Promise.allSettled(
        STATIC_CACHE_URLS.map(url =>
          cache.add(url).catch(err => console.warn(`Failed to cache ${url}:`, err))
        )
      );
    })
  );

  // Skip waiting to activate immediately
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cacheName) =>
            cacheName !== CACHE_NAME &&
            cacheName !== OFFLINE_CACHE_NAME
          )
          .map((cacheName) => caches.delete(cacheName))
      );
    })
  );

  // Take control of all pages immediately
  self.clients.claim();
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome extension requests and other non-http(s) requests
  if (!request.url.startsWith('http')) {
    return;
  }

  // Check if this URL should be cached
  const shouldCache = CACHE_PATTERNS.some(pattern => pattern.test(url.pathname));

  if (shouldCache || url.pathname.includes('/knowledge/ask-segs')) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        // If we have a cached response, return it
        if (cachedResponse) {
          // But also fetch in background to update cache (stale-while-revalidate)
          fetchAndCache(request).catch(() => {});
          return cachedResponse;
        }

        // Otherwise try to fetch from network
        return fetchAndCache(request).catch(() => {
          // If both cache and network fail, return offline page for navigation requests
          if (request.mode === 'navigate') {
            return caches.match('/offline.html').catch(() => {
              // If we don't have an offline page, return a basic offline response
              return new Response('Offline - Please check your connection', {
                status: 503,
                statusText: 'Service Unavailable',
                headers: new Headers({
                  'Content-Type': 'text/plain',
                }),
              });
            });
          }

          // For other requests, return a 503 error
          return new Response(null, { status: 503 });
        });
      })
    );
  } else if (request.url.includes('/api/')) {
    // For API requests, try network first with timeout, then cache
    event.respondWith(
      Promise.race([
        fetchWithTimeout(request, 3000),
        new Promise((resolve) => setTimeout(resolve, 3000))
      ]).then((response) => {
        if (response instanceof Response) {
          // Clone the response before caching
          const responseToCache = response.clone();
          caches.open(OFFLINE_CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
          return response;
        }
        // Timeout occurred, try cache
        return caches.match(request).then((cachedResponse) => {
          return cachedResponse || new Response(
            JSON.stringify({ error: 'Network timeout and no cached data available' }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        });
      }).catch(() => {
        // Network failed, try cache
        return caches.match(request).then((cachedResponse) => {
          return cachedResponse || new Response(
            JSON.stringify({ error: 'Offline - Using cached data' }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        });
      })
    );
  } else {
    // For other requests, use network first
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
  }
});

// Helper function to fetch and cache
async function fetchAndCache(request) {
  const response = await fetch(request);

  // Only cache successful responses
  if (!response || response.status !== 200 || response.type === 'error') {
    return response;
  }

  const responseToCache = response.clone();
  const cache = await caches.open(CACHE_NAME);
  cache.put(request, responseToCache);

  return response;
}

// Helper function to fetch with timeout
function fetchWithTimeout(request, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => reject(new Error('Request timeout')), timeout);

    fetch(request)
      .then((response) => {
        clearTimeout(timeoutId);
        resolve(response);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
}

// Push notification handler (existing code)
self.addEventListener('push', function (event) {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: data.icon || '/icon.png',
      badge: '/badge.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: '2',
      },
    };
    event.waitUntil(self.registration.showNotification(data.title, options));
  }
});

// Message handler for cache management
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.keys().then((cacheNames) => {
      Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
    });
  }
});