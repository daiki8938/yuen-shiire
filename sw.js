// 圏外でも開けるように、アプリ本体をスマホに置いておく
const CACHE = 'yuen-shiire-v1.2.4';
const FILES = ['./', './index.html', './manifest.json', './icon-192-v4.png', './icon-512-v4.png', './apple-touch-icon-v4.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // シートへの送信は素通し
  // 手元の版ですぐ開き、電波があれば裏で新しい版を取っておく（電波が弱い所でも待たされない）
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});
