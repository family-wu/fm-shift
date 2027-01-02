const CACHE = 'fullmoon-shift-v3';
const FILES = ['./','./index.html','./manifest.webmanifest','./icon2-180.png','./icon2-192.png','./icon2-512.png','./icon2-512m.png'];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET') return;                 // 雲端同步（POST）不經過快取
  if(new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r=>{
      const copy = r.clone();
      caches.open(CACHE).then(c=>c.put(e.request, copy)).catch(()=>{});
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r || caches.match('./index.html')))
  );
});
