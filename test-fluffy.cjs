'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist/fluffy.js'))?path.join(__dirname,'dist'):__dirname;
const source=fs.readFileSync(path.join(root,'fluffy.js'),'utf8');
function mount(hasHangar=true) {
 const events={},timers=new Map(),chirps=[];
 let i=0, count=0;
 const pet={dataset:{},offsetWidth:60,addEventListener:(name,cb)=>{events[name]=cb}};
 const bubble={textContent:''},live={textContent:''};
 const spot={querySelector:s=>({'.fluffy-pet':pet,'.fluffy-bubble':bubble,'.fluffy-live':live}[s])};
 const floor={after:newSpot=>{assert.equal(newSpot,spot);count++}};
 const hangar={hidden:false,querySelector:s=>s==='#fleet'?floor:count?spot:null,dispatchEvent:e=>chirps.push([e.type,e.detail])};
 const context={document:{getElementById:id=>hasHangar&&id==='hangar'?hangar:null,createElement:()=>spot},
 CustomEvent:class {constructor(type,o){this.type=type;this.detail=o.detail;}},
 setTimeout(fn){timers.set(++i,fn);return i},clearTimeout(id){timers.delete(id)}};
 vm.runInNewContext(source,context);
 return {context,events,timers,chirps,hangar,pet,bubble,live,spot,mounted:()=>count};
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
