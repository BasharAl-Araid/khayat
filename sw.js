// يحفظ ملفات التطبيق حتى يفتح حتى بدون نت.
// عند كل تحديث: غيّر الرقم هنا، وبـ APP_VERSION بـ app.js، وبـ ?v= بـ index.html
const CACHE = 'khayat-v3';
const ASSETS = ['./', 'index.html', 'app.css?v=3', 'app.js?v=3', 'manifest.json',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// الشبكة أولاً وبدون ذاكرة المتصفح (حتى توصل التحديثات فوراً)، وإذا ما كو نت ياخذ المحفوظ
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })))
  );
});
