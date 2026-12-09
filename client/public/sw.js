// Inclusive Mobility service worker.
// Bump VERSION when you deploy a new build so old caches are removed.
const VERSION = "v1";
const SHELL_CACHE = `im-shell-${VERSION}`;
const ASSET_CACHE = `im-assets-${VERSION}`;
const TILE_CACHE = `im-tiles-${VERSION}`;
const KEEP = [SHELL_CACHE, ASSET_CACHE, TILE_CACHE];
const SHELL_URLS = ["/", "/index.html", "/manifest.webmanifest", "/icon.svg"];
const MAX_TILES = 300;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(ASSET_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length > max) {
    await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
  }
}

// Map tiles: show cached tile at once, refresh it in the background.
async function tiles(request) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok || response.type === "opaque") {
        cache.put(request, response.clone()).then(() => trimCache(TILE_CACHE, MAX_TILES));
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Page loads: network first, fall back to the cached app.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/index.html")));
    return;
  }

  if (url.hostname.endsWith("tile.openstreetmap.org")) {
    event.respondWith(tiles(request));
    return;
  }

  // Never cache backend API calls here; the app handles those itself.
  if (url.origin === self.location.origin && !url.pathname.startsWith("/api/")) {
    event.respondWith(cacheFirst(request));
  }
});