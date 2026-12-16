/* Service Worker Ridho Project — HANYA meng-cache aset statis.
 * API Google Apps Script TIDAK PERNAH di-cache oleh service worker:
 * permintaan lintas origin (script.google.com) dibiarkan lewat jaringan.
 * Naikkan VERSI setiap rilis agar aset lama diganti. */
var VERSI = 'ridho-project-v5'; // frontend v1.6 di atas aset v1.5 (live sebelumnya masih cache v1); status live dibuktikan sesudah deploy
var ASET = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/api.js', 'js/app.js', 'manifest.json', 'favicon.svg', 'favicon.ico', 'favicon-32.png', 'apple-touch-icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'logo-ridho.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // API GAS & font: jaringan langsung, tanpa cache SW
  if (/\/(admin\.html|js\/admin\.js|css\/admin\.css)$/.test(url.pathname)) return; // admin online saja: HTML/JS/CSS tidak di-precache maupun cache runtime, tanpa cadangan offline
  if (e.request.mode === 'navigate') { // navigasi publik: jaringan dulu, cadangan cache saat offline
    e.respondWith(fetch(e.request).catch(function () { return caches.match('index.html'); }));
    return;
  }
  // Aset statis: cache dulu, segarkan di latar (stale-while-revalidate)
  e.respondWith(caches.match(e.request).then(function (hit) {
    var segar = fetch(e.request).then(function (res) {
      if (res && res.ok) { var salin = res.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, salin); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || segar;
  }));
});
