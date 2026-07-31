/* global self, caches, fetch, Response */

const CACHE_NAME = "designer-shell-v2";
const APP_SHELL = ["/", "/manifest.webmanifest", "/icons/designer.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;

      if (event.request.mode === "navigate") {
        return (await caches.match("/")) || new Response("Designer is offline.", { status: 503 });
      }

      return new Response("Designer is offline. Please reconnect to create previews.", {
        status: 503,
        headers: { "Content-Type": "text/plain" },
      });
    }),
  );
});
