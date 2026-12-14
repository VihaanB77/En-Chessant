const CACHE_NAME = "en-chessant-offline-v10";

const APP_SHELL = [
  "./",
  "./index.html",
  "./chess.html",
  "./learn.html",
  "./manifest.json",
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// These are the exact external libraries used by the existing website.
// They are downloaded and stored in Cache Storage during the first online
// installation. After that, the app serves them locally even with no internet.
const OFFLINE_LIBRARIES = [
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL@20..48,400,0..1&display=block",
  "https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/chessboard-js/1.0.0/chessboard-1.0.0.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/chessboard-js/1.0.0/chessboard-1.0.0.min.css"
];

async function cacheExternal(cache, url) {
  // no-cors lets the service worker cache CDN responses even when the CDN
  // does not expose the response body to page JavaScript.
  const response = await fetch(url, {
    mode: "no-cors",
    cache: "no-store"
  });
  await cache.put(url, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await cache.addAll(APP_SHELL);

    // Installation is considered complete only after the libraries are
    // cached. This means a successful first online visit becomes offline-ready.
    await Promise.all(
      OFFLINE_LIBRARIES.map((url) => cacheExternal(cache, url))
    );

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        const copy = response.clone();

        // Cache successful same-origin responses and opaque CDN responses.
        if (response.ok || response.type === "opaque") {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, copy).catch(() => {});
          });
        }

        return response;
      }).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("./chess.html");
        }
        return Response.error();
      });
    })
  );
});
