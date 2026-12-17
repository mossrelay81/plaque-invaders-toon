'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const base=process.env.GAME_BASE??(fs.existsSync(__dirname+'/dist/app.js')?__dirname+'/dist':__dirname);

const kits=require(base+'/toothrush-kits.js'), ranks=require(base+'/pilot-ranks.js');
const gameSource=fs.readFileSync(process.env.GAME_BASE?__dirname+'/app.js':base+'/app.js','utf8');

const noop=()=>{};
const store=new Map([['plaque-toon-v1',JSON.stringify({gems:300,total:7})]]);
let wall=Date.parse('2026-12-19T07:02:00Z'), mono=0;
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
 const doc={getElementById:get,activeElement:null,hidden:false,querySelectorAll:()=>[],addEventListener:noop,createElement:()=>node('new')};
 const timer=[];
 const window={addEventListener:noop,ToothrushKits:kits,PlaqueRanks:ranks,
  PlaqueFlight:()=>({start:(...args)=>playCalls.push(args),setProgress:noop,stop:noop,finish:noop})};
 const context=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:(f)=>{timer.push(f);return timer.length},clearTimeout:noop});
 vm.runInContext(gameSource,context);
 return {node:get,js:x=>vm.runInContext(x,context),flush:()=>timer.splice(0).forEach(f=>f()),playCalls};
}

store.set('plaque-active-pilot-v1','ben');
store.set('plaque-toon-v1-ben',JSON.stringify({gems:450,salvage:'salvage-magnet',inventory:{salvage:['salvage-magnet']}}));
let t=boot();
assert.equal(t.node('streak').parentElement.hidden,true);
assert.equal(t.node('cabinet').dataset.legendaryLook,'0');assert.equal(t.node('cabinet').dataset.legendaryWeek,'2');
assert.equal(t.js('previewExcuse(brushSlot().day,1).error'),'This pilot receives crystals for completed brushes only.');
assert.match(t.node('brush-slots').textContent,/100/);
t.node('launch').onclick();mono+=5100;t.js('tick()');mono+=60000;t.js('tick()');assert.equal(t.js('save.cargo'),null);
mono+=60000;t.js('tick()');assert.equal(t.js('save.cargo.amount'),100);assert.equal(t.js('save.cargo.salvaged'),0);
t.node('claim').onclick();t.node('claim').onclick();assert.equal(t.js('save.gems'),550);
assert.doesNotMatch(t.node('reward-detail').textContent,/streak/i);
mono=0;wall=Date.parse('2026-12-26T07:00:00Z');t=boot();
assert.equal(t.js('save.rank.level'),2);assert.equal(t.js('save.gems'),550);assert.equal(t.node('cabinet').dataset.legendaryWeek,'3');
t=boot();assert.equal(t.node('cabinet').dataset.legendaryWeek,'3');
mono=0;wall=Date.parse('2027-02-06T07:00:00Z');t=boot();
assert.equal(t.node('cabinet').dataset.legendaryWeek,'9');assert.equal(t.js('save.gems'),550);
store.set('plaque-active-pilot-v1','cadet');t=boot();
assert.equal(t.node('streak').parentElement.hidden,false);assert.equal(t.node('cabinet').dataset.legendaryLook,undefined);
console.log('PASS: Ben receives exactly 100 after complete brush, none midway, one claim, no streak, tier unlock and persistence without rank crystals, capped tier, parent exception blocked; cadet UI kept.');
