/*
 * Monster Archive service worker.
 *
 * - Pages: always try the network first, so fans see fresh content. A copy of public pages
 *   they visited is kept, and shown only when there is no connection. Without a copy, the
 *   "Sem conexão / You're offline" page opens instead of the browser's error screen.
 * - When the hosting itself refuses the site (account blocked, project paused, server down), "We'll be right back" opens
 *   instead of the hosting's error screen.
 * - Show guides save themselves whole (page, scripts and styles) when opened, to work at the venue.
 * - Build files (/_next/static) never change once published, so they come from the cache.
 * - Images are shown from the cache right away and refreshed in the background.
 * - Admin, account, login and API requests are never cached.
 */

const VERSION = "v6";
const SHELL = `ma-shell-${VERSION}`;
const PAGES = `ma-pages-${VERSION}`;
const STATIC = `ma-static-${VERSION}`;
const IMAGES = `ma-images-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAINTENANCE_URL = "/maintenance.html";

const MAX_PAGES = 40;
const MAX_IMAGES = 150;

// Portuguese, Korean and Japanese pages have the language in the address: /pt/members, /ko/members, /ja/members.
const LANGUAGES = ["/pt", "/ko", "/ja"];
const withoutLanguage = (path) => path.replace(/^\/(pt|ko|ja)(?=\/|$)/, "") || "/";
const PRIVATE = /^\/(admin|api|auth|account|library|login|signup|forgot-password|reset-password|offline|share)(\/|$)/;
const FILE_ROUTE = /\/(og|story|ics)$|\.(ics|xml|txt|webmanifest)$/;

// Scripts and styles a page needs: the tags in its HTML plus the chunks listed inside the page's data (loaded later).
async function saveAssets(html) {
  const assets = new Set();
  for (const match of html.matchAll(/\/?_next\/static\/[\w\-./]+?\.(?:js|css|woff2)/g)) {
    assets.add(match[0].startsWith("/") ? match[0] : `/${match[0]}`);
  }
  const files = await caches.open(STATIC);
  await Promise.all([...assets].map(async (asset) => {
    if (!(await files.match(asset))) await files.add(asset).catch(() => undefined);
  }));
}

// Saves the offline page together with the scripts and styles it needs, so it works with no connection at all.
async function precacheShell() {
  const shell = await caches.open(SHELL);
  await shell.addAll(["/icons/icon-192.png", "/icons/icon-512.png", MAINTENANCE_URL]);
  const response = await fetch(OFFLINE_URL, { cache: "reload" });
  if (!response.ok) return;
  const html = await response.clone().text();
  await shell.put(OFFLINE_URL, response);
  await saveAssets(html);
}

// Show guides ask to be kept as soon as they open, also on the very first visit (before this worker saw the page load).
async function keepPage(path) {
  if (typeof path !== "string" || !/^\/shows\/[a-z0-9-]+$/.test(withoutLanguage(path))) return false;
  const response = await fetch(path, { headers: { Accept: "text/html" } });
  if (!response.ok || response.redirected) return false;
  const html = await response.clone().text();
  await (await caches.open(PAGES)).put(path, response);
  await saveAssets(html);
  return true;
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "keep-page") return;
  event.waitUntil(
    keepPage(event.data.path).catch(() => false).then((kept) => event.ports[0]?.postMessage(kept)),
  );
});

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

// Without connection nobody answers which language an address without language opens in ("/" of the installed
// app, a notification): the newest copy kept in any language is shown.
async function savedPage(url) {
  const cache = await caches.open(PAGES);
  const exact = await cache.match(url.pathname + url.search);
  if (exact || withoutLanguage(url.pathname) !== url.pathname) return exact;
  const home = url.pathname === "/" ? "" : url.pathname;
  const paths = LANGUAGES.map((language) => language + home + url.search);
  const newest = (await cache.keys()).map((request) => new URL(request.url)).filter((saved) => paths.includes(saved.pathname + saved.search)).pop();
  return newest && cache.match(newest.pathname + newest.search);
}

// Errors of the hosting, not of a page of ours: 402 is a blocked account, and the header names the failure in the others.
const hostingDown = (response) => response.status === 402 || (response.status >= 500 && response.headers.has("x-vercel-error"));

async function handleNavigation(event, url) {
  const cacheable = !PRIVATE.test(withoutLanguage(url.pathname)) && !FILE_ROUTE.test(url.pathname);
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(event.request));
    if (hostingDown(response)) return (await caches.match(MAINTENANCE_URL, { cacheName: SHELL })) || response;
    if (cacheable && response.ok && response.type === "basic") {
      const copy = response.clone();
      event.waitUntil(
        caches.open(PAGES).then((cache) => cache.put(url.pathname + url.search, copy)).then(() => trim(PAGES, MAX_PAGES)),
      );
    }
    return response;
  } catch {
    const cached = cacheable ? await savedPage(url) : undefined;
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

// ---------- Notification inbox (kept on the phone, read by the bell in the app) ----------

function openInbox() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ma-inbox", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("items", { keyPath: "id", autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function keepInInbox(item) {
  const db = await openInbox();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("items", "readwrite");
    const store = tx.objectStore("items");
    store.add(item);
    // Keep only the latest 40.
    const keys = store.getAllKeys();
    keys.onsuccess = () => keys.result.slice(0, Math.max(0, keys.result.length - 40)).forEach((key) => store.delete(key));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  windows.forEach((client) => client.postMessage({ type: "inbox:changed" }));
}

// ---------- Notifications ----------

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    message = { title: "Monster Archive", body: event.data ? event.data.text() : "" };
  }
  const title = message.title || "Monster Archive";
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body: message.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        image: message.image || undefined, // video/news cover (Android and computers)
        tag: message.tag || undefined,
        renotify: Boolean(message.tag),
        data: { url: message.url || "/" },
      });
      await keepInInbox({ title, body: message.body || "", url: message.url || "/", at: Date.now(), read: false }).catch(() => undefined);
      // Number on the app icon: how many unread notifications are waiting.
      if ("setAppBadge" in self.navigator) {
        const waiting = await self.registration.getNotifications();
        await self.navigator.setAppBadge(waiting.length).catch(() => undefined);
      }
    })(),
  );
});

// Tapping a notification opens the app on the right page (reusing an open window when there is one).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if ("clearAppBadge" in self.navigator) self.navigator.clearAppBadge().catch(() => undefined);
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin && "focus" in client) {
          await client.focus();
          if ("navigate" in client) await client.navigate(target).catch(() => undefined);
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});

// The browser renewed the subscription: keep the fan's choices on the new one.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const old = event.oldSubscription;
      const fresh = event.newSubscription;
      if (!fresh) return;
      await fetch("/api/push/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldEndpoint: old ? old.endpoint : null, subscription: fresh.toJSON() }),
      }).catch(() => undefined);
    })(),
  );
});
