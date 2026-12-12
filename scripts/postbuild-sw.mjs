import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const live = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'live-updates.json'), 'utf8'));

// Collect built hashed JS/CSS assets from dist/assets/
const builtAssets = [];
const assetsDir = path.join(DIST, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const f of fs.readdirSync(assetsDir)) {
    builtAssets.push(`./assets/${f}`);
  }
}

const precacheList = [
  './',
  './index.html',
  './manifest.webmanifest',
  './data/trip.json',
  './data/live-updates.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  ...builtAssets,
];

const assetHash = createHash('sha256').update(builtAssets.sort().join('\n')).digest('hex').slice(0, 10);
const cacheTag = `ipoh-guide-v2-${(live.version || '2.0.0').replace(/[^a-zA-Z0-9.-]/g, '')}-${assetHash}`;

const swCode = `/* Auto-generated Service Worker for Ipoh Travel Guide 2026 */
const CORE_CACHE = '${cacheTag}';
const MEDIA_CACHE = 'ipoh-guide-v2-full';
const PRECACHE_URLS = ${JSON.stringify(precacheList, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('ipoh-guide-') && k !== CORE_CACHE && k !== MEDIA_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for live-updates.json and trip.json so remote updates surface immediately
  if (url.pathname.endsWith('/live-updates.json') || url.pathname.endsWith('/trip.json')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CORE_CACHE).then((c) => c.put(req.url.split('?')[0], copy));
          }
          return res;
        })
        .catch(() => caches.match(req.url.split('?')[0]) || caches.match(req))
    );
    return;
  }

  // Navigation requests: network first with offline index.html fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CORE_CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html') || caches.match('./'))
    );
    return;
  }

  // Cache-first for hashed JS/CSS assets and local real photos
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const targetCache = url.pathname.includes('/images/') ? MEDIA_CACHE : CORE_CACHE;
          const copy = res.clone();
          caches.open(targetCache).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
`;

fs.writeFileSync(path.join(DIST, 'sw.js'), swCode, 'utf8');
console.log(`Generated dist/sw.js (cache=${cacheTag}, precache=${precacheList.length} core files).`);
