/* Hotel Hera Lodge service worker: offline shell + background-sync nudge for queued reservations */
const VERSION = 'hhl-next-v3';
const SHELL = [
  '/',
  '/manifest.webmanifest',
  '/assets/hhl-logo-english.svg',
  '/assets/hhl-cover.svg',
  '/assets/hhl-leaves-unique.png',
  '/fonts/montserrat-var.woff2',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                        // never touch form POSTs
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;             // Apps Script / Drive go straight to the network
  if (req.mode === 'navigate') {                           // network-first for the page, offline fallback
    e.respondWith(
      fetch(req)
        .then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('/', copy)); return r; })
        .catch(() => caches.match('/'))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => {            // stale-while-revalidate for assets (also the hashed /_next/static files)
    const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});

self.addEventListener('sync', e => {
  if (e.tag === 'hhl-send') e.waitUntil(self.clients.matchAll().then(cs => cs.forEach(c => c.postMessage('flush'))));
});
