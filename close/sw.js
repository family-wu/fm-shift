const CACHE = 'fullmoon-close-v2';
const FILES = ['./','./index.html','./manifest.webmanifest','./logo-180.png','./logo-192.png','./lib/exceljs.min.js','./lib/jspdf.umd.min.js'];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{   // 只清自己的舊快取，不動排班表的
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fullmoon-close-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET' || new URL(e.request.url).origin!==location.origin) return;   // 雲端同步不經過快取
  if(e.request.url.includes('/lib/')){ e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))); return; }
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{
    if(r.ok){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{}); }
    return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
