'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const kits=require('./toothrush-kits.js'), ranks=require('./pilot-ranks.js');
const gameSource=fs.readFileSync(__dirname+'/app.js','utf8');
const noop=()=>{};
const store=new Map();let failWrites=false;
let wall=Date.parse('2026-12-16T19:00:00Z'), mono=0;
function boot(){
 const nodes=new Map(),playCalls=[];let dashboard;
 function node(id){
  return {id,open:false,hidden:false,dataset:{view:'intro'},style:{setProperty:noop},children:Array.from({length:id==='quarters'?5:0},()=>({})),
   firstElementChild:{style:{setProperty:noop}},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
   setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},toggleAttribute:noop,
   addEventListener(k,f){this['on_'+k]=f},focus:noop,contains:()=>false,querySelector:get,querySelectorAll:()=>[],
   pause:noop,showModal(){this.open=true},close(){this.open=false;this.on_close?.()},replaceChildren:noop,append:noop};
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id);};
 class Clock extends Date{constructor(...args){super(...(args.length?args:[wall]));}static now(){return wall;}}
 const doc={getElementById:get,activeElement:null,hidden:false,querySelectorAll:()=>[],addEventListener:noop,createElement:()=>node('new')};
 const timer=[];
 const window={addEventListener:noop,ToothrushKits:kits,PlaqueRanks:ranks,
  PlaqueParentControls:{mount(config){dashboard=config}},PlaqueFlight:()=>({start:(...args)=>playCalls.push(args),setProgress:noop,stop:noop,finish:noop})};
 const context=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error("write failed");store.set(k,v)}},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:(f)=>{timer.push(f);return timer.length},clearTimeout:noop});
 vm.runInContext(gameSource,context);
 return {dashboard,node:get,js:x=>vm.runInContext(x,context),flush:()=>timer.splice(0).forEach(f=>f()),playCalls};
}

const idx=(day,bit)=>Date.parse(day+'T00:00:00Z')/86400000*2+(bit===2?1:0);
const key='plaque-toon-v1',slotKey='plaque-brush-slots-v1';
const seed=(state,slots)=>{
 store.clear();store.set(key,JSON.stringify(state));store.set(slotKey,JSON.stringify(slots));
};
const excuse=(t,day,requested)=>{
 const p=t.dashboard.previewExcuse(day,requested);
 assert(!p.error,p.error);return {preview:p,result:t.dashboard.apply({kind:'excuse',...p})};
};

seed({gems:300,total:7,brushChain:{index:idx('2026-12-16',1),count:1},cargo:{amount:8,chain:1}},
 {'2026-12-14':3,'2026-12-15':1,'2026-12-16':1});
let t=boot();
assert.equal(t.dashboard.snapshot().streak,1);
assert(t.dashboard.previewExcuse('2026-12-17',1).error);
assert(t.dashboard.previewExcuse('2026-12-16',2).error);
assert(t.dashboard.previewExcuse('2026-12-14',1).error);
assert(t.dashboard.previewExcuse('2026-11-29',3).error);
const a=excuse(t,'2026-12-15',2);
assert.equal(a.preview.missed,11);
assert.equal(a.preview.restored,4);
assert.equal(a.preview.credit,15);
assert(!a.result.error,a.result.error);
assert.equal(t.dashboard.snapshot().streak,5);
assert.equal(t.dashboard.snapshot().balance,315);
assert.equal(t.dashboard.snapshot().total,7);
assert.equal(t.js('save.cargo.amount'),8,'pending cargo remains intact');
assert.equal(JSON.parse(store.get(slotKey))['2026-12-15'],1,'not logged as an actual brush');
assert.equal(JSON.parse(store.get(key)).excusedSlots['2026-12-15'],2);
assert(t.dashboard.previewExcuse('2026-12-15',2).error,'no double payout');
t=boot();
assert.equal(t.dashboard.snapshot().streak,5,'persists on reload');
assert.equal(t.dashboard.snapshot().balance,315);
assert(t.dashboard.previewExcuse('2026-12-15',3).error,'both already dealt with');
assert.equal(t.js('streakThrough(slotIndex({day:"2026-12-16",bit:1}),slotLedger())'),5);

seed({gems:12,total:50,brushChain:{index:idx('2026-12-16',1),count:1},
 brushChainHistory:{[idx('2026-12-14',2)]:40}}, {'2026-12-14':3,'2026-12-16':1});
t=boot();
const b=excuse(t,'2026-12-15',3);
assert.equal(b.preview.missed,48+49);
assert.equal(b.preview.restored,42);
assert(!b.result.error,b.result.error);
assert.equal(t.dashboard.snapshot().streak,43);
assert.equal(t.dashboard.snapshot().balance,151);
assert.equal(t.dashboard.snapshot().total,50);
assert.equal(JSON.parse(store.get(key)).brushChain.count,43);
assert.equal(JSON.parse(store.get(key)).excusedSlots['2026-12-15'],3);
t=boot();assert.equal(t.dashboard.snapshot().streak,43);

seed({gems:50,total:2,brushChain:{index:idx('2026-12-15',1),count:1}}, {'2026-12-15':1});
t=boot();
const p=t.dashboard.previewExcuse('2026-12-15',3);
assert.equal(p.mask,2,'whole day only credits missing window');
assert.equal(p.credit,9);
failWrites=true;
assert(t.dashboard.apply({kind:'excuse',...p}).error);
failWrites=false;
assert.equal(t.dashboard.snapshot().balance,50);
assert(!JSON.parse(store.get(key)).excusedSlots?.['2026-12-15']);
assert(!t.dashboard.apply({kind:'excuse',...p}).error);
assert.equal(t.dashboard.snapshot().balance,59);
assert(t.dashboard.apply({kind:'excuse',...p}).error,'stale retry rejected');
const oscar=store.get(key);
store.set('plaque-active-pilot-v1','ben');store.set('plaque-toon-v1-ben',JSON.stringify({gems:10,total:0}));
t=boot();assert.equal(t.dashboard.snapshot().balance,10);
assert.match(t.dashboard.previewExcuse('2026-12-15',1).error,/completed brushes only/);
assert.equal(store.get(key),oscar,'other pilot cannot change Oscar’s save');
assert.equal(t.dashboard.snapshot().balance,10);
console.log('PASS: missing slot and full-day exceptions, restored later bonuses, long chain checkpoints, completed-slot skipping, no duplicate credits, future date checks, atomic save failure, reload, cargo and mission counts, and pilot isolation.');
