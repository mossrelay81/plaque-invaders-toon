'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const kits=require('./toothrush-kits.js'), ranks=require('./pilot-ranks.js');
const gameSource=fs.readFileSync(__dirname+'/app.js','utf8');
const noop=()=>{};
const store=new Map();let failWrites=false;
let wall=Date.parse('2026-12-25T09:00:00Z'), mono=0;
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
 const window={addEventListener:noop,ToothrushKits:kits,PlaqueRanks:ranks,PlaqueMenagerie:require('./menagerie.js'),
  PlaqueParentControls:{mount(config){dashboard=config}},PlaqueFlight:()=>({start:(...args)=>playCalls.push(args),setProgress:noop,stop:noop,finish:noop})};
 const context=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error("write failed");store.set(k,v)}},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:(f)=>{timer.push(f);return timer.length},clearTimeout:noop});
 vm.runInContext(gameSource,context);
 return {dashboard,node:get,js:x=>vm.runInContext(x,context),flush:()=>timer.splice(0).forEach(f=>f()),playCalls};
}


const cadet='plaque-toon-v1',ben='plaque-toon-v1-ben',pilot='plaque-active-pilot-v1';
const original={gems:830,total:17,menagerieTapCount:24,menagerieRemoved:0,menagerieSeed:42,extraField:'keep'};
store.set(cadet,JSON.stringify(original));store.set(ben,JSON.stringify({gems:456,total:9}));store.set(pilot,'ben');
let t=boot();const benRaw=store.get(ben);
const remove=(amount)=>{const snapshot=t.dashboard.snapshot();return t.dashboard.apply({kind:'menagerie',before:snapshot.menagerieCount,revision:snapshot.menagerieRevision,amount});};
assert.equal(t.dashboard.snapshot().balance,456);
assert.equal(t.dashboard.snapshot().menagerieCount,26);
assert(!remove(5).error);assert.equal(t.dashboard.snapshot().menagerieCount,21);
assert.equal(store.get(ben),benRaw);assert.deepEqual(JSON.parse(store.get(cadet)),{...original,menagerieRemoved:5});
assert(!remove(21).error);assert.equal(t.dashboard.snapshot().menagerieCount,0);
assert.equal(JSON.parse(store.get(cadet)).gems,830);assert.equal(store.get(ben),benRaw);
assert(remove(1).error);
wall=Date.parse('2026-12-26T09:00:00Z');assert.equal(t.dashboard.snapshot().menagerieCount,1,'next day gives new pet');
const stale=t.dashboard.snapshot();store.set(cadet,JSON.stringify({...JSON.parse(store.get(cadet)),menagerieTapCount:25}));
assert(t.dashboard.apply({kind:'menagerie',before:stale.menagerieCount,revision:stale.menagerieRevision,amount:1}).error);
store.set(pilot,'cadet');t=boot();assert.equal(t.dashboard.snapshot().menagerieCount,2);assert(!remove(2).error);
assert.equal(t.dashboard.snapshot().menagerieCount,0);assert.equal(t.dashboard.snapshot().balance,830);assert.equal(t.dashboard.snapshot().total,17);
assert.equal(store.get(ben),benRaw);
console.log('PASS: Ben dashboard targets cadet, reduction and reset preserve original four, crystals and unrelated data; stale writes rejected, next-day pet reappears, cadet reset also works.');
