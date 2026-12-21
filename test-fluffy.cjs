'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist/fluffy.js'))?path.join(__dirname,'dist'):__dirname;
const source=fs.readFileSync(path.join(root,'fluffy.js'),'utf8');
function mount(hasHangar=true) {
 const timers=new Map(),chirps=[];
 let i=0, count=0;
 const live={textContent:''};
 const crew=Array.from({length:4},()=> {
   const events={},bubble={textContent:''};
   const pet={dataset:{},offsetWidth:60,addEventListener:(name,cb)=>{events[name]=cb}};
   return {events,pet,bubble,querySelector:s=>({'.fluffy-pet':pet,'.fluffy-bubble':bubble}[s])};
 });
 const {events,pet,bubble}=crew[0];
 const spot={dataset:{},querySelector:s=>s==='.fluffy-live'?live:null,querySelectorAll:s=>s==='.fluffy-lane'?crew:[]};
 const floor={after:newSpot=>{assert.equal(newSpot,spot);count++}};
 const hangar={hidden:false,querySelector:s=>s==='#fleet'?floor:count?spot:null,dispatchEvent:e=>chirps.push([e.type,e.detail])};
 const context={document:{getElementById:id=>hasHangar&&id==='hangar'?hangar:null,createElement:()=>spot},
 CustomEvent:class {constructor(type,o){this.type=type;this.detail=o.detail;}},
 setTimeout(fn){timers.set(++i,fn);return i},clearTimeout(id){timers.delete(id)}};
 vm.runInNewContext(source,context);
 return {context,events,timers,chirps,hangar,pet,bubble,live,spot,crew,mounted:()=>count};
}
test('mounts once after the fleet and is absent without the Hangar',()=>{
 assert.equal(mount(false).mounted(),0);const r=mount();assert.equal(r.mounted(),1);
 vm.runInNewContext(source,r.context);assert.equal(r.mounted(),1);
 assert.match(r.spot.innerHTML,/roaming Hangar alien/);
});
test('tap cycles four poses and requests a short alien sound only in the visible Hangar',()=>{
 const r=mount();
 for(const [mood,sound] of [['hop','alienA'],['chirp','alienB'],['glee','alienC'],['peek','alienB']]){
  r.events.click();assert.equal(r.pet.dataset.mood,mood);
  assert.deepEqual(r.chirps.at(-1),['fluffy-chirp',sound]);assert.equal(r.timers.size,1);
  assert(r.live.textContent.startsWith('Fluffy'));
 }
 r.timers.values().next().value();assert.equal(r.pet.dataset.mood,undefined);
 r.hangar.hidden=true;r.events.click();assert.equal(r.chirps.length,4);
});
test('four rendered poses, moving floor actor and WebAudio sound are wired up',()=>{
 for(const name of ['idle','crouch','hop','chirp']) {
  assert.equal(fs.readFileSync(path.join(root,'fluffy-'+name+'.webp')).subarray(8,12).toString(),'WEBP');
 }
 const css=fs.readFileSync(path.join(root,'fluffy.css'),'utf8');
 assert.match(css,/fluffy-patrol 15s/);assert.match(css,/prefers-reduced-motion/);
 assert.match(fs.readFileSync(path.join(root,'score.js'),'utf8'),/case 'alienC':/);
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 assert.match(app,/save\.muted\|\|!save\.sound\|\|document\.hidden/);
});

test('new species are separate playable buttons with independent reactions',()=>{
 const r=mount();
 for(const name of ['Fluffy','Sprout','Bloop','Zip']) assert(r.spot.innerHTML.includes(name+', a roaming Hangar alien'));
 assert.equal((r.spot.innerHTML.match(/<svg /g)||[]).length,3);
 r.crew[1].events.click();r.crew[3].events.click();
 assert.equal(r.crew[0].pet.dataset.mood,undefined);
 assert.equal(r.crew[1].pet.dataset.mood,'hop');
 assert.equal(r.crew[3].pet.dataset.mood,'glee');
 assert.equal(r.timers.size,2);assert.match(r.live.textContent,/^Zip/);
 r.timers.values().next().value();assert.match(r.live.textContent,/^Zip/);
});
test('each pet route goes left/right and near/far with coordinated perspective',()=>{
 const css=fs.readFileSync(path.join(root,'fluffy.css'),'utf8');
 const route=css.split('@keyframes alien-floor-route {')[1].split('@keyframes')[0];
 assert.match(route,/left:4px;bottom:4px/);assert.match(route,/left:calc\(100% - var\(--pet-width\) - 4px\)/);
 assert.match(route,/bottom:22px/);assert.match(css,/@keyframes alien-floor-depth/);
 assert.match(css,/\.fluffy-pet:is\(:focus-visible,\[data-mood\]\).*animation-play-state:paused/);
});
