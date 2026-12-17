'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const base=fs.existsSync(__dirname+'/dist/app.js')?__dirname+'/dist':__dirname;

const kits=require(base+'/toothrush-kits.js'), ranks=require(base+'/pilot-ranks.js');
const gameSource=fs.readFileSync(process.env.PLAQUE_TIMER_SOURCE??base+'/app.js','utf8');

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



function advance(t,ms){mono+=ms;wall+=ms;t.js('tick()');}
let t=boot();
t.node('launch').onclick();
advance(t,5000);
assert.equal(t.node('timer').textContent,'2:00');
t.visible(false);
mono+=4000;wall+=4000;
assert.equal(t.node('timer').textContent,'2:00');
t.visible(true);
advance(t,1000);
assert.equal(t.node('timer').textContent,'1:59','visibility return must resume the brush clock');
t.page('pagehide');
mono+=3000;wall+=3000;
t.page('pageshow');
advance(t,1000);
assert.equal(t.node('timer').textContent,'1:58');
t.node('pause').onclick();
t.visible(false);t.visible(true);
advance(t,2000);
assert.equal(t.node('timer').textContent,'1:58','manual pause must survive backgrounding');
t.node('pause').onclick();
advance(t,117999);
assert.equal(t.node('timer').textContent,'0:01');
assert.equal(t.js('save.total'),7);
advance(t,1);
assert.equal(t.node('timer').textContent,'0:00');
assert.equal(t.js('save.total'),8);
advance(t,250);
assert.equal(t.js('save.total'),8,'one brush, one completion');
wall=Date.parse('2026-12-17T07:57:00Z');mono=0;t=boot();
t.node('launch').onclick();advance(t,5000);t.visible(false);
advance(t,178000);t.visible(true);
assert.equal(t.js('run'),null,'returning after cutoff must not reopen the child window');
assert.equal(t.js('save.total'),8);
console.log('Brush timer: resumes from 2:00 after iOS lifecycle events, preserves manual pauses and the cutoff, and records once after 120 active seconds.');
