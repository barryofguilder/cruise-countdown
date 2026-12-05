/**
 * Keeps the countdown working offline, like on the ship.
 *
 * The first visit saves every file the page needs. After that the page loads
 * from the saved copy, with or without a connection, so it opens instantly
 * either way.
 *
 * Each deploy changes this file, because the build adds the list of files
 * and a VERSION made from their contents (see lib/vite-plugin-offline.mjs).
 * The browser checks for a changed copy each time the page opens. The new
 * version saves the new files, takes over, and deletes the old ones, and the
 * page reloads to show it (see app/app.ts).
 */

/* global VERSION, FILES */

const PREFIX = 'cruise-countdown-';
const CACHE = `${PREFIX}${VERSION}`;

// FILES are relative to this file, which sits at the top of the site.
const SHELL = new URL('./', self.location).href;
const URLS = FILES.map((file) => new URL(file, self.location).href);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Skip the browser's HTTP cache so an old index.html can't be saved
      // next to the new assets.
      await cache.addAll(
        URLS.map((url) => new Request(url, { cache: 'reload' })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Other apps on barryofguilder.com share this storage, so only delete
      // our own old versions.
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  // Every page address is the same app, so serve the saved index.html.
  if (request.mode === 'navigate') {
    event.respondWith(fromCache(SHELL, request));
    return;
  }

  if (URLS.includes(request.url)) {
    event.respondWith(fromCache(request.url, request));
  }
});

/** The saved copy, or the network if it's missing for some reason. */
async function fromCache(url, request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(url)) ?? fetch(request);
}
