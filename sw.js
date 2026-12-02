/* sw.js — Service Worker DevFlow Studio (skill gas-pwa-github + gas-scale-turbo2)
   - Aset statis: cache-first + diperbarui di latar (stale-while-revalidate) → buka aplikasi instan.
   - Permintaan API (script.google.com / googleusercontent / googleapis) TIDAK PERNAH di-cache: data selalu dari server.
   - Naikkan VERSI_CACHE setiap kali frontend diperbarui agar HP mengambil berkas baru. */
var VERSI_CACHE = 'devflow-v1.2.0';
var ASET = [
  './', './index.html', './manifest.json', './css/app.css?v=1.2.0',
  './js/config.js?v=1.2.0', './js/ikon.js?v=1.2.0', './js/core.js?v=1.2.0', './js/landing.js?v=1.2.0', './js/landing2.js?v=1.2.0',
  './js/portal.js?v=1.2.0', './js/admin.js?v=1.2.0', './js/admin2.js?v=1.2.0', './js/admin3.js?v=1.2.0', './js/ai-setup.js?v=1.2.0',
  './img/icon-192.png', './img/icon-512.png', './img/icon-maskable-512.png', './img/apple-touch-icon.png'
];
var TANPA_CACHE = /(script\.google\.com|script\.googleusercontent\.com|googleapis\.com|accounts\.google\.com|drive\.google\.com|youtube)/;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI_CACHE).then(function (c) { return Promise.all(ASET.map(function (u) { return c.add(u).catch(function () { }); })); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI_CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || TANPA_CACHE.test(url.hostname) || url.protocol.indexOf('http') !== 0) return;   // API & Google: langsung ke jaringan
  var font = /fonts\.(googleapis|gstatic)\.com/.test(url.hostname);
  if (url.origin !== self.location.origin && !font) return;
  if (req.mode === 'navigate') {                                   // halaman: jaringan dulu, cadangan cache (offline)
    e.respondWith(fetch(req).then(function (r) { var salin = r.clone(); caches.open(VERSI_CACHE).then(function (c) { c.put('./index.html', salin); }); return r; })
      .catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (ada) {
    var segar = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { var salin = r.clone(); caches.open(VERSI_CACHE).then(function (c) { c.put(req, salin); }); } return r; }).catch(function () { return ada; });
    return ada || segar;
  }));
});
