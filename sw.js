'use strict';
const CACHE='plaque-toon-flightaudit-v2';
const assets=['./','./index.html','./style.css?v=flightaudit2','./app.js?v=flightaudit2','./flight.js?v=flightaudit2','./score.js?v=flightaudit2','./art.js?v=flightaudit2','./manifest.webmanifest','./icon-512.png','./fang.webp','./reaper.webp','./pilot-cover.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('plaque-toon-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
