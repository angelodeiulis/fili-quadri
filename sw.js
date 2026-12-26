// Fili quadri — service worker. Cambia VERSIONE a ogni aggiornamento dei file.
const VERSIONE = 'fili-quadri-2026-12-26-5';
const FILE = [
  './', 'index.html', 'data.json', 'fronte.svg', 'manifest.webmanifest',
  'barlow-latin-400-normal.woff2', 'barlow-latin-500-normal.woff2', 'barlow-latin-600-normal.woff2',
  'barlow-condensed-latin-600-normal.woff2', 'barlow-condensed-latin-700-normal.woff2',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('fili-quadri-') && k !== VERSIONE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(m => m || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(m => m || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(VERSIONE).then(c => c.put(r, cp)); }
    return res;
  })));
});
