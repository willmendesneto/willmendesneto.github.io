// Kill switch for the service worker the Gatsby site registered (gatsby-plugin-offline, docs/SEO-ANALYTICS.md).
// Browsers that still run it fetch this file on their next update check; it clears the old caches,
// unregisters itself and reloads open tabs so they show the current site. The new site registers
// no service worker. Keep this file for at least a year after the migration (until 2027-12).
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) client.navigate(client.url);
    })(),
  );
});
