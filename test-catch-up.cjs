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

const key='plaque-toon-v1',slotKey='plaque-brush-slots-v1';
wall=Date.parse('2026-12-17T20:15:00Z');
store.set(slotKey,JSON.stringify({'2026-12-17':1}));
let t=boot();
assert.equal(t.js('launchSlot().available'),false);
t.js('launch()');assert.equal(t.js('run'),null);
const pass=t.dashboard.snapshot().catchUp;
assert.equal(pass.bit,2);
assert(t.dashboard.apply({kind:'catch-up',day:pass.day,bit:1}).error);
assert(t.dashboard.apply({kind:'catch-up',...pass}).openedCatchUp);
assert.equal(t.js('gameWindowRemaining()'),300000);
assert(t.dashboard.snapshot().catchUp.error);
t.js('launch()'); assert.equal(t.js('run.slot.catchUp'),true);
mono=6000;wall+=6000;t.js('tick()');assert.equal(t.node('timer').textContent,'2:00');
mono+=120100;wall+=120100;t.js('tick()');
assert.equal(JSON.parse(store.get(slotKey))['2026-12-17'],3);
assert.equal(JSON.parse(store.get(key)).total,1);
assert(JSON.parse(store.get(key)).cargo.amount>0);
assert(t.dashboard.snapshot().catchUp.error);
wall+=180000;
assert.equal(t.js('activeCatchUp()'),null);
t=boot();
assert(t.dashboard.snapshot().catchUp.error);
assert.equal(t.js('launchSlot().available'),false);
store.set('plaque-active-pilot-v1','ben');
t=boot();assert.match(t.dashboard.snapshot().catchUp.error,/cadet/);
console.log('PASS: missed evening only, wrong-window rejection, five-minute access, actual 2:00 brush, one reward, expiry, reload and adult isolation.');
