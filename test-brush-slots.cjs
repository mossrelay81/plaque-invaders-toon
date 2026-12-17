'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const base=fs.existsSync(__dirname+'/dist/app.js')?__dirname+'/dist':__dirname;

const kits=require(base+'/toothrush-kits.js'), ranks=require(base+'/pilot-ranks.js');
const gameSource=fs.readFileSync(process.env.PLAQUE_APP??base+'/app.js','utf8');

const noop=()=>{};
const store=new Map([['plaque-toon-v1',JSON.stringify({gems:300,total:7})]]);
let wall=Date.parse('2026-12-17T07:20:00Z'), mono=0;
function boot(){
 const nodes=new Map(),playCalls=[];
 function node(id){
  return {id,open:false,hidden:false,parentElement:{hidden:false},dataset:{view:'intro'},style:{setProperty:noop},children:Array.from({length:id==='quarters'?5:0},()=>({})),
   firstElementChild:{style:{setProperty:noop}},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
   setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},toggleAttribute:noop,
   addEventListener(k,f){this['on_'+k]=f},focus:noop,contains:()=>false,querySelector:get,querySelectorAll:()=>[],
   pause:noop,showModal(){this.open=true},close(){this.open=false;this.on_close?.()},replaceChildren:noop,append:noop};
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,node(id));return nodes.get(id);};
 class Clock extends Date{constructor(...args){super(...(args.length?args:[wall]));}static now(){return wall;}}
 const docEvents={}, winEvents={};
 const listen=events=>(name,fn)=>(events[name]??=[]).push(fn);
 const doc={getElementById:get,activeElement:null,hidden:false,querySelectorAll:()=>[],addEventListener:listen(docEvents),createElement:()=>node('new')};
 const timer=[];
 const window={addEventListener:listen(winEvents),ToothrushKits:kits,PlaqueRanks:ranks,
  PlaqueFlight:()=>({start:(...args)=>playCalls.push(args),setProgress:noop,stop:noop,finish:noop})};
 const context=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:(f)=>{timer.push(f);return timer.length},clearTimeout:noop});
 vm.runInContext(gameSource,context);
 return {node:get,js:x=>vm.runInContext(x,context),flush:()=>timer.splice(0).forEach(f=>f()),playCalls,visible(on){doc.hidden=!on;for(const f of docEvents.visibilitychange??[])f()},page(event){for(const f of winEvents[event]??[])f()}};
}




function at(time){wall=Date.parse(time);mono=0;return boot();}
function step(t,ms){wall+=ms;mono+=ms;t.js('tick()');}
function finish(t){t.node('launch').onclick();step(t,5000);step(t,120000);return t.js('save.cargo.amount');}
let t=at('2026-12-17T07:20:00Z');
t.node('launch').onclick();step(t,5000);step(t,30000);
t.node('confirm').returnValue='end';t.node('confirm').on_close();
assert.equal(t.js('run'),null);
assert.equal(t.js('slotLedger()["2026-12-17"]'),undefined);
assert.equal(t.js('save.total'),7);
assert.equal(finish(t),8,'cancelled slot remains retryable');
assert.equal(t.js('slotLedger()["2026-12-17"]'),1);
t=boot();
assert.match(t.node('launch').textContent,/Open mission cargo/);
t.node('launch').onclick();t.node('claim').onclick();t.node('claim').onclick();
assert.equal(t.js('save.gems'),308);
t.node('launch').onclick();assert.equal(t.js('run'),null,'finished morning slot cannot run again');
t=at('2026-12-17T17:00:00Z');
assert.equal(finish(t),9);t.node('claim').onclick();
assert.equal(t.js('slotLedger()["2026-12-17"]'),3);
t=at('2026-12-18T07:00:00Z');
assert.equal(finish(t),10);t.node('claim').onclick();
t=at('2026-12-19T07:00:00Z');
assert.equal(finish(t),8,'missed evening resets the next morning reward');
t.node('claim').onclick();
t=at('2026-12-20T17:00:00Z');
assert.equal(finish(t),8,'missed morning resets that evening’s reward');
t.node('claim').onclick();
t=at('2026-12-21T07:59:00Z');
assert.equal(t.node('launch')['aria-disabled'],'true');
t.node('launch').onclick();assert.equal(t.js('run'),null,'no partial launch before school cutoff');
store.set('plaque-toon-v1',JSON.stringify({total:14,gems:23,cargo:{amount:60,bonus:true}}));
t=boot();t.node('launch').onclick();t.node('claim').onclick();t.node('claim').onclick();
assert.equal(t.js('save.gems'),83,'legacy cargo still pays exactly once');
console.log('Brush slots: cancellation, retry, cutoff, streak resets, next-slot unlock and legacy cargo all passed.');
