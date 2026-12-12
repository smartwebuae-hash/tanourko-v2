/* تطبيق تنوركو: يخلي الموقع قابل للتثبيت ويفتح صفحة الروابط بسرعة على الجوال.
   - صفحة الروابط وصورها: تفتح فوراً من نسخة الجوال، وتتحدّث بالخلفية (أي تعديل يبان من الفتحة اللي بعدها).
   - خطوط جوجل: تُحفظ بعد أول مرة عشان ما تنتظر النت.
   باقي الصفحات (المنيو، اللوحات…) تمر مباشرة بدون أي تخزين. */
var CACHE = 'tanourko-app-v2';
var FONTS = 'tanourko-fonts-v1';
var HOME = './tanourko-links.html';
var ASSETS = [HOME, './logo.webp', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-64.png', './hamad.png.jpg', './visit.js'];
var STATIC = /\/(logo\.webp|icon-192\.png|icon-512\.png|apple-touch-icon\.png|favicon-64\.png|hamad\.png\.jpg|talabat\.webp|keeta\.webp|visit\.js)$/;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('tanourko-') === 0 && k !== CACHE && k !== FONTS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* يرجّع النسخة المحفوظة فوراً، ويجيب نسخة جديدة من النت بالخلفية */
function fresh(e, req, key) {
  var net = fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
    return res;
  });
  e.waitUntil(net.catch(function () {}));
  return caches.match(key).then(function (hit) { return hit || net; });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    if (!/tanourko-links\.html$/.test(url.pathname)) return;
    e.respondWith(fresh(e, req, HOME));
    return;
  }
  if (STATIC.test(url.pathname)) e.respondWith(fresh(e, req, url.pathname));
});
