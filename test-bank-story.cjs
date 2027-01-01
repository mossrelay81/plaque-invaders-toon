'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist/app.js'))?'dist':'.',read=f=>fs.readFileSync(path.join(__dirname,root,f),'utf8'),noop=()=>{};
const math=require(path.join(__dirname,root,'story-finale.js')),kits=require(path.join(__dirname,root,'toothrush-kits.js')),ranks=require(path.join(__dirname,root,'pilot-ranks.js'));
assert.equal(math.forSlot({day:'2026-12-31',bit:1}),'eve-morning');assert.equal(math.forSlot({day:'2026-12-31',bit:2}),'eve-evening');
assert.equal(math.forSlot({day:'2027-01-01',bit:1}),'day');assert.equal(math.forSlot({day:'2027-01-02',bit:2}),'day');
assert.equal(math.autoStory({day:'2027-01-01',bit:1},{'2026-12-31':3,'2027-01-01':1}),false);assert.equal(math.autoStory({day:'2027-01-01',bit:2},{'2027-01-01':3}),false);assert.equal(math.autoStory({day:'2027-02-01',bit:1},{'2027-01-31':2,'2027-02-01':1}),false);assert.deepEqual(math.chapterOneArchive('2027-06-01'),{day:'2026-12-31',bit:2});
assert.deepEqual(math.replaySlot('2026-12-31',{'2026-12-31':1}),{day:'2026-12-31',bit:1});assert.deepEqual(math.replaySlot('2027-01-01',{'2026-12-31':3}),{day:'2026-12-31',bit:2});assert.equal(math.replaySlot('2026-12-31',{}),null);
assert.match(math.stories['eve-evening'].steps[4][2],/Chronostar/);
const win={};vm.runInNewContext(read('hangar-front.js'),{window:win});vm.runInNewContext(read('flight.js'),{window:win});
const bank=win.PlaqueBank, fleet=Object.keys(win.HangarMounts);
let a=0;for(let i=0;i<30;i++)a=bank.step(a,-300,390,.016);assert(a<-.25);for(let i=0;i<30;i++)a=bank.step(a,300,390,.016);assert(a>.2);for(let i=0;i<60;i++)a=bank.step(a,0,390,.016);assert(Math.abs(a)<.001);
for(const hull of fleet)for(const count of [1,2,3,7]){
 const fit=win.PlaqueFlightHardware(hull,{weapon:{id:'test',count,paint:'#ffeeaa',spread:count===7},reactor:{id:'reactor-quantum',cost:125,paint:'#dcafff'},salvager:{id:'salvage-drone',cost:81,paint:'#74eda8'},finisher:{id:'finisher-aurora',cost:18,paint:'#74ffc9'}},{id:'star',cost:160,paint:'#fff2ad'},{id:'prism',paint:'#ff9be8'});
 assert.equal(fit.muzzles.length,count);assert.equal(fit.engineCount,win.HangarMounts[hull].eng.length);
 for(const part of ['engine','engine-lip','pilot-ace','core','drone','lance'])assert.match(fit.markup,new RegExp('data-fitting="'+part+'"'));
 for(const angle of [-.39,0,.39])for(const p of [...fit.muzzles,fit.phaser,fit.engine]){
  const m=bank.point(200,400,240,angle,bank.scale(angle),p);assert(Number.isFinite(m.x)&&Number.isFinite(m.y));
  if(!angle)assert(Math.abs(m.x-(200+(p[0]-270)*240/540))<.0001);
 }
}
// Every named trail maps to a real distinct asset on each calibrated ship.
const trailIds=['standard','ember','ice','aurora','prism','mintwake','bubblegum','sunmist','violetcomet','redshift','ghostwake','blackstar','dust-cubes','static-sprites','gyro-sparks'];
for(const hull of fleet)for(const id of trailIds){
  const item={id,paint:'#ff9955'},preview=win.HangarFront({id:hull,frame:hull},item,'trails',{stock:true});
  const fit=win.PlaqueFlightHardware(hull,{weapon:{id:'pulse',count:2}}, {}, item);
  const target='painted-fx/trail-'+id+'.webp';
  assert(preview.includes(target),hull+' preview '+id);assert(fit.markup.includes(target),hull+' flight '+id);
  assert(fs.statSync(path.join(__dirname,root,target)).size>300);
  assert.equal((fit.markup.match(/data-trail="/g)||[]).length,win.HangarMounts[hull].eng.length);
}
assert.match(read('flight.js'),/fire\(x,y,angle,shipSize,tx,ty\)/);assert.match(read('flight.js'),/place\(boss,bx,by,bossWidth,0\)/);
assert.match(read('style.css'),/\.player\[data-fitted=true\] .flight-fittings/);
// Full app fixture: morning already completed on Dec 31, evening still legal;
// one real completion, film persistent until explicit exit, replay no rewards.
function boot(wall,priorSlots){
 const nodes=new Map(),store=new Map([['plaque-toon-v1',JSON.stringify({gems:300,total:7})],['plaque-brush-slots-v1',JSON.stringify(priorSlots)]]);
 let mono=0,story=null,callbacks=[],timers=[];
 function node(id){return {id,open:false,hidden:false,dataset:{view:'intro'},style:{setProperty:noop},children:Array.from({length:id==='quarters'?5:0},()=>({})),
 firstElementChild:{style:{setProperty:noop}},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},toggleAttribute:noop,
 addEventListener(k,f){this['on_'+k]=f},focus:noop,contains:()=>false,querySelector:get,querySelectorAll:()=>[],pause:noop,showModal(){this.open=true},close(){this.open=false;this.on_close?.()},replaceChildren:noop,append:noop};}
 function get(id){if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id);}
 class Clock extends Date{constructor(...args){super(...(args.length?args:[wall]));}static now(){return wall;}}
 const doc={getElementById:get,activeElement:null,hidden:false,querySelectorAll:()=>[],addEventListener:noop,createElement:()=>node('new')};
 const window={addEventListener:noop,ToothrushKits:kits,PlaqueRanks:ranks,PlaqueStory:{...math,play(slot,opts){story={slot,opts};callbacks.push(opts.onDone)},stop:noop},PlaqueFlightHardware:win.PlaqueFlightHardware,PlaqueFlight:()=>({start:noop,setProgress:noop,stop:noop,finish:done=>done()})};
 const c=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:f=>{timers.push(f);return timers.length},clearTimeout:noop});
 vm.runInContext(read('app.js'),c);
 return {get,js:s=>vm.runInContext(s,c),step:ms=>{mono+=ms;wall+=ms;vm.runInContext('tick()',c)},story:()=>story,callbacks,store};
}
const evening=boot(Date.parse('2026-12-31T17:02:00Z'),{'2026-12-31':1});
assert.equal(evening.get('launch')['aria-disabled'],'false');
assert.equal(evening.get('story-replay').hidden,false);
evening.get('launch').onclick();assert.equal(evening.js('run.mode'),'count');evening.step(5100);assert.equal(evening.js('run.mode'),'brush');evening.step(120100);
assert.equal(evening.js('app.dataset.view'),'story-film');assert.equal(evening.story().slot.bit,2);assert.equal(evening.js('save.total'),8);assert.equal(evening.js('realSlotLedger()["2026-12-31"]'),3);
const saved=evening.store.get('plaque-toon-v1'),slots=evening.store.get('plaque-brush-slots-v1');evening.story().opts.onDone();assert.equal(evening.js('app.dataset.view'),'debrief');
evening.get('claim').onclick();const after=evening.store.get('plaque-toon-v1');evening.get('claim').onclick();assert.equal(evening.store.get('plaque-toon-v1'),after);
evening.get('story-replay-debrief').onclick();assert.equal(evening.story().slot.bit,2);evening.story().opts.onDone();assert.equal(evening.store.get('plaque-toon-v1'),after);assert.equal(evening.store.get('plaque-brush-slots-v1'),slots);
const morning=boot(Date.parse('2027-01-01T07:02:00Z'),{'2026-12-31':3});
morning.get('story-replay').onclick();assert.equal(morning.story().slot.bit,2);assert.equal(morning.story().slot.day,'2026-12-31');morning.story().opts.onDone();
morning.get('launch').onclick();morning.step(5100);morning.step(120100);assert.equal(morning.story().slot.day,'2026-12-31');assert.equal(morning.js('app.dataset.view'),'debrief');assert.equal(morning.js('save.total'),8);assert.equal(morning.get('story-replay-debrief').hidden,true);const jan1After=morning.store.get('plaque-toon-v1');morning.get('claim').onclick();const jan1Claim=morning.store.get('plaque-toon-v1');assert.notEqual(jan1Claim,jan1After);morning.get('claim').onclick();assert.equal(morning.store.get('plaque-toon-v1'),jan1Claim);
// Existing owned trail equips without a charge, even on a classic hull.
morning.js("save.craft='tie-fighter'; save.trail='ember'; save.inventory.trails.push('ember')");
assert.equal(morning.js('trailKey(currentCraft())'),'ember');
assert.equal(morning.js('factoryLocked(currentCraft())'),true);
assert.equal(morning.js("visualCategories.has('trails')"),false);
assert.equal(morning.js("visualCategories.has('paint')"),true);
const later=boot(Date.parse('2027-01-02T07:02:00Z'),{'2027-01-01':3});
assert.equal(later.get('story-replay').hidden,false);
later.get('story-replay').onclick();assert.equal(later.story().slot.day,'2026-12-31');assert.equal(later.story().slot.bit,2);later.story().opts.onDone();
later.get('launch').onclick();assert.equal(later.js('run.loadout.chapter'),2);assert.match(later.get('mission-serial').textContent,/FIRST LIGHT/);
later.step(5100);later.step(120100);assert.equal(later.js('app.dataset.view'),'debrief');assert.equal(later.js('save.total'),8);
console.log('PASS 28 hulls × 4 weapon counts, shared projection, left/right/neutral, evening after existing AM completion, one cargo claim, permanent Chapter Two, read-only archive replay and New Year chapter handoff');
