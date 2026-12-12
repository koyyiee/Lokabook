const SHELL_CACHE = 'lokabook-shell-v1';
const ASSET_CACHE = 'lokabook-assets-v1';

const PRECACHE_URLS = [
    '/offline.html',
    '/manifest.json',
    '/favicon.svg',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(SHELL_CACHE)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    const allowedCaches = new Set([SHELL_CACHE, ASSET_CACHE]);
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => !allowedCaches.has(key))
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    );
});

function isStaticAssetPath(pathname) {
    return (
        pathname.startsWith('/build/assets/') ||
        pathname.startsWith('/icons/') ||
        pathname.startsWith('/images/') ||
        pathname === '/favicon.svg' ||
        pathname === '/favicon.ico' ||
        pathname === '/manifest.json'
    );
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const fallback = await caches.match('/offline.html');
                return fallback || Response.error();
            })
        );
        return;
    }

    if (isStaticAssetPath(url.pathname)) {
        event.respondWith(
            caches.open(ASSET_CACHE).then(async (cache) => {
                const cached = await cache.match(request);
                if (cached) {
                    return cached;
                }
                const response = await fetch(request);
                if (response && response.ok && response.type === 'basic') {
                    cache.put(request, response.clone());
                }
                return response;
            })
        );
    }
});
