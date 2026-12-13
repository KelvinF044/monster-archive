/*
 * Monster Archive service worker.
 *
 * - Pages: always try the network first, so fans see fresh content. A copy of public pages
 *   they visited is kept, and shown only when there is no connection. Without a copy, the
 *   "Sem conexão / You're offline" page opens instead of the browser's error screen.
 * - Build files (/_next/static) never change once published, so they come from the cache.
 * - Images are shown from the cache right away and refreshed in the background.
 * - Admin, account, login and API requests are never cached.
 */

const VERSION = "v1";
const SHELL = `ma-shell-${VERSION}`;
const PAGES = `ma-pages-${VERSION}`;
const STATIC = `ma-static-${VERSION}`;
const IMAGES = `ma-images-${VERSION}`;
const OFFLINE_URL = "/offline";

const MAX_PAGES = 40;
const MAX_IMAGES = 150;

const PRIVATE = /^\/(admin|api|auth|account|library|login|signup|forgot-password|reset-password|offline)(\/|$)/;
const FILE_ROUTE = /\/(og|story|ics)$|\.(ics|xml|txt|webmanifest)$/;

// Saves the offline page together with the scripts and styles it needs, so it works with no connection at all.
async function precacheShell() {
  const shell = await caches.open(SHELL);
  await shell.addAll(["/icons/icon-192.png", "/icons/icon-512.png"]);
  const response = await fetch(OFFLINE_URL, { cache: "reload" });
  if (!response.ok) return;
  const html = await response.clone().text();
  await shell.put(OFFLINE_URL, response);
  const assets = new Set();
  // Script tags plus the chunks listed inside the page's data (loaded later by the page).
  for (const match of html.matchAll(/\/?_next\/static\/[\w\-./]+?\.(?:js|css|woff2)/g)) {
    assets.add(match[0].startsWith("/") ? match[0] : `/${match[0]}`);
  }
  const files = await caches.open(STATIC);
  await Promise.all([...assets].map((asset) => files.add(asset).catch(() => undefined)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL, PAGES, STATIC, IMAGES]);
      for (const key of await caches.keys()) {
        if (key.startsWith("ma-") && !keep.has(key)) await caches.delete(key);
      }
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i += 1) await cache.delete(keys[i]);
}

async function handleNavigation(event, url) {
  const cacheable = !PRIVATE.test(url.pathname) && !FILE_ROUTE.test(url.pathname);
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(event.request));
    if (cacheable && response.ok && response.type === "basic") {
      const copy = response.clone();
      event.waitUntil(
        caches.open(PAGES).then((cache) => cache.put(url.pathname + url.search, copy)).then(() => trim(PAGES, MAX_PAGES)),
      );
    }
    return response;
  } catch {
    const cached = cacheable ? await caches.match(url.pathname + url.search, { cacheName: PAGES }) : undefined;
    return cached || (await caches.match(OFFLINE_URL, { cacheName: SHELL })) || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { cacheName: STATIC });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    caches.open(STATIC).then((cache) => cache.put(request, copy));
  }
  return response;
}

async function staleWhileRevalidate(event) {
  const cached = await caches.match(event.request); // images cache, or the app icons saved at install
  const network = fetch(event.request)
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(IMAGES).then((cache) => cache.put(event.request, copy)).then(() => trim(IMAGES, MAX_IMAGES));
      }
      return response;
    })
    .catch(() => cached || Response.error());
  if (cached) {
    event.waitUntil(network.then(() => undefined));
    return cached;
  }
  return network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event, url));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/icons/") || request.destination === "image") {
    if (PRIVATE.test(url.pathname) || FILE_ROUTE.test(url.pathname)) return;
    event.respondWith(staleWhileRevalidate(event));
  }
});
