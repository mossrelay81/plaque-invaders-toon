'use strict';
const CACHE='plaque-toon-family-sync-v2-paintedtrails2027';
const assets=['./legendary-motion.css?v=likeness7','./legendary-motion.js?v=arc23','./legendary-stage.webp?v=1','./legendary-ben.webp?v=1','./legendary-hollie.webp?v=1','./robo-jennifer.webp?v=1','./legendary-hollie-1.webp?v=1','./legendary-hollie-2.webp?v=1','./legendary-hollie-3.webp?v=1','./legendary-hollie-4.webp?v=1','./fitting-bay.webp?v=1','./toothrush-kits.js?v=1','./pilot-ranks.js?v=arc23','./toothrush-store.css?v=1','./fluffy-idle.webp?v=1','./fluffy-crouch.webp?v=1','./fluffy-hop.webp?v=1','./fluffy-chirp.webp?v=1','./fluffy.js?v=hangar-pets-cel2','./fluffy.css?v=hangar-pets-cel2','./hangar-carousel.css?v=painted-trails2','./hangar-front.js?v=painted-trails2','./hangar-carousel.js?v=front1','./mission-window.css?v=1','./pilot-profiles.css?v=likeness7','./pilot-legendary.webp?v=1','./pilot-ben.webp?v=1','./home-dock.css?v=1','./haptics.js?v=1','./','./bedtime.css?v=adults1','./bedtime.js?v=holiday-evening1','./sleep-plaque.webp','./game-updates.css?v=1','./game-updates.js?v=dock1','./plaque-updates.js?v=front-bay1','./index.html','./parents-public.js?v=family-sync1','./parents-public.css?v=alien-controls3','./brush-holidays.js?v=2','./festive.js?v=ny2027','./festive.css?v=1','./festive-year.css?v=1','./festive-max.css?v=2','./christmas-pilot-helmet.webp?v=1','./christmas-display.woff2','./christmas-ui.woff2','./festive-year-halloween.svg','./festive-year-newyear.svg','./festive-year-easter.svg','./festive-snowport.svg?v=1','./brush-light.css?v=1','./style.css?v=bank-story1','./app.js?v=trail-fix2027','./flight.js?v=trail-fix2027','./score.js?v=ny2027','./art.js?v=flightaudit2','./manifest.webmanifest','./icon-512.png','./icon-180.png','./icon-192.png','./fang.webp','./reaper.webp','./pilot-cover.webp?v=helmet-poster1','./comet-launch-still.webp','./comet-launch.mp4'];
assets.push('./fittings/cannon.webp?v=1','./fittings/missile.webp?v=1','./fittings/lance.webp?v=1','./fittings/helmet.webp?v=1','./fittings/dome.webp?v=1','./fittings/ace.webp?v=1','./fittings/core.webp?v=1','./fittings/plume.webp?v=1','./fittings/grabber.webp?v=1','./fittings/drone.webp?v=1','./fittings/vault.webp?v=1','./fittings/shield.webp?v=1','./fittings.css?v=1');
assets.push('./front-hulls/gunstar-film.svg?v=1');
assets.push("./hulls/x-wing.webp?v=painted-ships1", "./hulls/millennium-falcon.webp?v=painted-ships1", "./hulls/tie-fighter.webp?v=painted-fleet2", "./hulls/tie-interceptor.webp?v=painted-fleet2", "./hulls/enterprise.webp?v=painted-ships1", "./hulls/bird-prey.webp?v=painted-ships1", "./hulls/blackbird-cartoon.webp?v=painted-ships1", "./hulls/gunstar.webp?v=painted-ships1", "./hulls/thunderbird-3.webp?v=painted-ships1", "./hulls/blockdrift.webp?v=painted-fleet2", "./hulls/zipcritter.webp?v=painted-ships1", "./hulls/gyrobreak.webp?v=painted-ships1");
assets.push("./hulls/comet.webp?v=painted-fleet2", "./hulls/8bit.webp?v=painted-fleet2", "./hulls/mint.webp?v=painted-fleet2", "./hulls/sun.webp?v=painted-fleet2", "./hulls/violet.webp?v=painted-fleet2", "./hulls/razor.webp?v=painted-fleet2", "./hulls/atlas.webp?v=painted-fleet2", "./hulls/eclipse.webp?v=painted-fleet2", "./hulls/pip.webp?v=painted-fleet2", "./hulls/luna.webp?v=painted-fleet2", "./hulls/coral.webp?v=painted-fleet2", "./hulls/mirror.webp?v=painted-fleet2", "./hulls/nightjar.webp?v=painted-fleet2", "./hulls/needlewing.webp?v=painted-fleet2", "./hulls/halo.webp?v=painted-fleet2", "./hulls/cathedral.webp?v=painted-fleet2");
assets.push('./emily-road.js?v=duo1','./emily-road.css?v=duo1','./emily-coast.webp?v=1','./emily-owner.webp?v=1');
assets.push('./emily-cinema.js?v=holiday2026','./emily-chase.js?v=1','./emily-art/badger.webp?v=1','./emily-art/cornwall.webp?v=1','./emily-art/cow.webp?v=1','./emily-art/dorset.webp?v=1','./emily-art/duck.webp?v=1','./emily-art/emily.webp?v=1','./emily-art/exmoor.webp?v=1','./emily-art/north-devon.webp?v=1','./emily-art/quantocks.webp?v=1','./emily-art/sheep.webp?v=1');
assets.push('./emily-art/owner-cels.webp?v=1');
assets.push('./emily-art/hollie-dialogue.webp?v=1','./emily-art/ben-dialogue.webp?v=1','./pilot-face-cel-pair.png?v=1','./legendary-ben-cel.png?v=1','./legendary-hollie-cel-atlas.png?v=1');
assets.push('./seasonal-menagerie.css?v=original-pets2','./menagerie.js?v=four-cadet-pets1');
assets.push('./christmas-day-mission.css?v=xmas-finale5','./holiday-delivery.svg?v=1','./holiday-sleigh.webp?v=1','./holiday-turkey.webp?v=1','./holiday-elf.webp?v=1','./holiday-tokyo.webp?v=1','./holiday-sydney.webp?v=1','./holiday-alps.webp?v=1','./holiday-america.webp?v=1','./holiday-pole.webp?v=1','./holiday-house-cel.png?v=1','./holiday-cinema-atlas.png?v=1');
assets.push('./pull-refresh.js?v=1','./cloud-sync.js?v=pull1','./cloud-sync.css?v=1');
assets.push('./newyear.js?v=trail-fix2027','./newyear.css?v=7','./newyear-chronostar.webp','./newyear-sector.webp','./newyear-aurora.webp');
assets.push('./painted-fx/cannon.webp','./painted-fx/missile.webp','./painted-fx/lance.webp','./painted-fx/helmet.webp','./painted-fx/dome.webp','./painted-fx/ace.webp','./painted-fx/core.webp','./painted-fx/vault.webp','./painted-fx/grabber.webp','./painted-fx/drone.webp','./painted-fx/plume.webp','./painted-fx/nozzle.webp','./painted-fx/explosion.webp','./painted-fx/smoke.webp','./painted-fx/beam.webp','./painted-fx/swan.webp','./painted-fx/milk.webp','./painted-fx/fireworks-overlay.webp','./painted-fx/firstlight-overlay.webp');
assets.push('./story-finale.css?v=2','./story-finale.js?v=trail-fix2027');
assets.push('./painted-fx/trail-standard.webp','./painted-fx/trail-ember.webp','./painted-fx/trail-ice.webp','./painted-fx/trail-aurora.webp','./painted-fx/trail-prism.webp','./painted-fx/trail-mintwake.webp','./painted-fx/trail-bubblegum.webp','./painted-fx/trail-sunmist.webp','./painted-fx/trail-violetcomet.webp','./painted-fx/trail-redshift.webp','./painted-fx/trail-ghostwake.webp','./painted-fx/trail-blackstar.webp','./painted-fx/trail-dust-cubes.webp','./painted-fx/trail-static-sprites.webp','./painted-fx/trail-gyro-sparks.webp','./painted-fx/asteroid.webp');
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('plaque-toon-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(new URL(e.request.url).pathname.endsWith('/comet-launch.mp4')&&e.request.headers.has('range')){
  e.respondWith((async()=>{
   const hit=await caches.match('./comet-launch.mp4');
   if(!hit)return fetch(e.request);
   const data=await hit.arrayBuffer(),full=data.byteLength;
   const m=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');
   if(!m)return fetch(e.request);
   const from=Number(m[1]),to=m[2]?Math.min(Number(m[2]),full-1):full-1;
   if(from>to||from>=full)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+full}});
   return new Response(data.slice(from,to+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Length':String(to-from+1),'Content-Range':'bytes '+from+'-'+to+'/'+full,'Accept-Ranges':'bytes'}});
  })());return;
 }
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
