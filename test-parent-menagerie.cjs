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
const original={gems:830,total:17,menagerieTapCount:24,menagerieRemoved:5,menagerieSeed:42,extraField:'keep'};
const benOriginal={gems:456,total:9,menagerieSeed:7,menagerieTapCount:12,menagerieRemoved:0};
store.set(cadet,JSON.stringify(original));store.set(ben,JSON.stringify(benOriginal));store.set(pilot,'ben');
let t=boot();const cadetRaw=store.get(cadet);
const remove=(which,amount)=>{const s=t.dashboard.snapshot().menageriePilots[which];return t.dashboard.apply({kind:'menagerie',pilot:which,before:s.count,revision:s.revision,amount});};
assert.equal(t.dashboard.snapshot().balance,456);
assert.equal(t.dashboard.snapshot().menageriePilots.cadet.count,0);
assert(remove('cadet',5).error);assert.equal(store.get(cadet),cadetRaw);
assert.equal(t.dashboard.snapshot().menageriePilots.ben.count,14);
assert(!remove('ben',5).error);assert.equal(t.dashboard.snapshot().menageriePilots.ben.count,9);assert.equal(store.get(cadet),cadetRaw);
assert(!remove('ben',9).error);assert.equal(t.dashboard.snapshot().menageriePilots.ben.count,0);
assert.equal(JSON.parse(store.get(ben)).gems,456);
wall=Date.parse('2026-12-26T09:00:00Z');
assert.equal(t.dashboard.snapshot().menageriePilots.ben.count,1);
assert.equal(t.dashboard.snapshot().menageriePilots.cadet.count,0);
store.set(pilot,'cadet');t=boot();
assert.equal(t.js('window.PlaqueMenagerieSave.read().cadet'),false);
assert.equal(t.dashboard.snapshot().menagerieCount,0);
assert(remove('cadet',1).error);
assert.equal(t.dashboard.snapshot().balance,830);
assert.equal(t.dashboard.snapshot().total,17);
assert.equal(JSON.parse(store.get(cadet)).menagerieTapCount,24);
assert.equal(JSON.parse(store.get(cadet)).menagerieRemoved,5);
assert.equal(t.dashboard.snapshot().menageriePilots.ben.count,1);
console.log('PASS: Oscar has only the four originals; archived counts preserved and removals disabled. Ben’s separate daily collection remains fully functional.');
