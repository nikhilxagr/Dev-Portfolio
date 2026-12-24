const CACHE_NAME = "nikhil-portfolio-v7";
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/favicon.svg",
  "/favicon.ico",
  "/favicon-48x48.png",
  "/favicon-32x32.png",
  "/icon-192.png",
  "/images/profile/nikhil-upload-hero-320.webp",
  "/images/profile/nikhil-upload-hero-640.webp",
  "/images/resume/Nikhil_Agrahari_Resume.pdf",
];

// Install event — precache core shell & assets resiliently without failing entire SW on one miss
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          STATIC_ASSETS.map((asset) => cache.add(asset).catch(() => undefined)),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

// Activate event — purge old cache versions cleanly
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return null;
          }),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Fetch event — Network-First HTML with SPA fallback; Stale-While-Revalidate for same-origin assets
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Only handle http(s) same-origin assets & navigations; bypass API, admin, third-party scripts
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/admin") ||
    request.headers.get("range")
  ) {
    return;
  }

  const isNavigationRequest =
    request.mode === "navigate" ||
    request.headers.get("accept")?.includes("text/html");

  if (isNavigationRequest) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone()).catch(() => undefined);
          }
          return networkResponse;
        } catch {
          const exactMatch = await cache.match(request);
          if (exactMatch) return exactMatch;
          const shellMatch =
            (await cache.match("/index.html")) || (await cache.match("/"));
          return shellMatch || Response.error();
        }
      }),
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(request);

      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(request, networkResponse.clone()).catch(() => undefined);
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    }),
  );
});
