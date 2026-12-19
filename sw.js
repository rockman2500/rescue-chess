'use strict';
const SCOPE = self.registration.scope;
const PREFIX = 'rescue-chess:' + SCOPE + ':';
const CACHE = PREFIX + 'v2';
const absolute = path => new URL(path, SCOPE).href;
const HOME = absolute('index.html');
const SHELL = ['./','index.html','pwa.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'].map(absolute);
const SPRITES = ['White','Black','white','black'].flatMap(team =>
  ['Chase','Marshall','Rubble','Skye','Rocky','Zuma'].map(name => absolute('images/'+team+'/'+name+'.png'))
);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})));
    // Optional user-owned sprites: absent PNGs must not stop offline installation.
    await Promise.allSettled(SPRITES.map(async url => {
      const response = await fetch(url, {cache:'reload'});
      if (response.ok && !(response.headers.get('content-type') || '').includes('text/html')) await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && (url.pathname === new URL(SCOPE).pathname || url.pathname === new URL(HOME).pathname)) {
    // Try the live site first; cached shell is the fallback if unreachable.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req);
        if (response.ok) {
          await cache.put(HOME, response.clone());
          return response;
        }
      } catch (_) {}
      return (await cache.match(HOME)) || new Response('Open Rescue Chess online once to enable offline play.', {status:503});
    })());
    return;
  }
  if (!SHELL.includes(url.href) && !SPRITES.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok && (!SPRITES.includes(url.href) || !(response.headers.get('content-type') || '').includes('text/html'))) {
        await cache.put(url.href, response.clone());
        return response;
      }
      return (await cache.match(url.href)) || response;
    } catch (_) {
      return (await cache.match(url.href)) || new Response('', {status:404});
    }
  })());
});
