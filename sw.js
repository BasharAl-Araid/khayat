// يحفظ ملفات التطبيق حتى يفتح حتى بدون نت.
// عند كل تحديث: غيّر الرقم هنا، وبـ APP_VERSION بـ app.js، وبـ ?v= بـ index.html
const CACHE = 'khayat-v10';
const FONTS = 'kh-fonts';
const PHOTOS = 'kh-photos';
const ASSETS = ['./', 'index.html', 'app.css?v=10', 'config.js?v=10', 'draw.js?v=10', 'app.js?v=10', 'features.js?v=10', 'main.js?v=10', 'manifest.json',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => ![CACHE, FONTS, PHOTOS].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  // خطوط Google ومكتبة QR: من الذاكرة أولاً
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'cdnjs.cloudflare.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // ملفات التطبيق: الشبكة أولاً وبدون ذاكرة المتصفح، وإذا ما كو نت ياخذ المحفوظ
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })))
  );
});
