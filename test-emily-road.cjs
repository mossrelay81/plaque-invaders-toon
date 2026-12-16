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
 const window={addEventListener:noop,ToothrushKits:kits,PlaqueRanks:ranks,EmilyRoad:require(base+'/emily-road.js'),
  PlaqueFlight:()=>({start:(...args)=>playCalls.push(args),setProgress:noop,stop:noop,finish:noop})};
 const context=vm.createContext({document:doc,window,Date:Clock,performance:{now:()=>mono},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},location:{},Image:class{},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,setInterval:()=>1,clearInterval:noop,setTimeout:(f)=>{timer.push(f);return timer.length},clearTimeout:noop});
 vm.runInContext(gameSource,context);
 return {node:get,js:x=>vm.runInContext(x,context),flush:()=>timer.splice(0).forEach(f=>f()),playCalls};
}


const road=require(base+'/emily-road.js');
assert.deepEqual([0,24000,48000,72000,96000].map(x=>road.segment(x).weather),['Morning sun','Rain','Sea mist','Coastal gusts','Dusk']);
const sightings=new Set();
for(let ms=0;ms<120000;ms+=90){const h=road.hazardAt(ms);if(h){sightings.add(h.animal);if(h.depth>.7)assert.notEqual(road.steer(h.lane,h),h.lane);}}
for(const a of ['cow','sheep','badger','duck'])assert.ok(sightings.has(a));
let calls=0;const ctx=new Proxy({}, {get:()=>()=>calls++});
for(const phase of [0,31000,58000,87000,103000])road.paint(ctx,390,320,phase,1,'EMY 005',false);
assert.ok(calls>1000,'Canvas road renderer was exercised');
store.set('plaque-active-pilot-v1','driver');
let t=boot();
assert.equal(t.node('cabinet').dataset.pilotProfile,'driver');
assert.equal(t.node('emily-road').hidden,false);
assert.match(t.node('launch').textContent,/Start Emily/);
t.node('launch').onclick();
assert.equal(t.node('cabinet').dataset.view,'mission');
assert.equal(t.playCalls.length,0,'Flight engine must not start');
t.node('emily-right').onclick();assert.equal(t.js('run.lane'),1);
mono+=28000;wall+=28000;t.js('tick()');
assert.match(t.node('emily-region').textContent,/Rain/);
assert.equal(t.js('save.total'),0);
mono+=92000;wall+=92000;t.js('tick()');
assert.equal(t.node('cabinet').dataset.view,'emily-camp');
assert.equal(t.js('save.total'),1);
assert.equal(t.js('save.emilyCampReady'),true);
for(let i=0;i<7;i++)t.node('emily-chuck').onclick();
assert.equal(t.js('save.emilyPasses'),0);
t.node('emily-chuck').onclick();t.node('emily-chuck').onclick();
assert.equal(t.js('save.emilyPasses'),1);
assert.equal(t.node('emily-prize').hidden,false);
assert.match(t.node('emily-camp-copy').textContent,/tears/);
assert.equal(t.js('save.gems'),0);
assert.equal(t.js('save.cargo'),null);
t.node('emily-back').onclick();
assert.equal(t.node('cabinet').dataset.view,'home');
t.node('hangar-open').onclick();
assert.equal(t.node('cabinet').dataset.view,'emily-garage');
t.node('emily-garage-back').onclick();
assert.equal(t.node('cabinet').dataset.view,'home');
t.node('launch').onclick();
assert.equal(t.node('cabinet').dataset.view,'mission');
t.node('abort').onclick();
assert.equal(t.node('cabinet').dataset.view,'home');
assert.equal(t.js('run'),null);
assert.equal(t.js('save.total'),1);
t.node('settings-open').onclick();
assert.equal(t.node('cabinet').dataset.view,'settings');
assert.equal(t.js('returnToDeck()'),true);
assert.equal(t.node('cabinet').dataset.view,'home');
t.js("save.emilyCampReady=true;persist();");
t.node('launch').onclick();
assert.equal(t.node('cabinet').dataset.view,'emily-camp');
t.node('emily-back').onclick();
assert.equal(t.node('cabinet').dataset.view,'home');
assert.equal(t.js('save.emilyCampReady'),true);
t=boot();assert.equal(t.js('save.emilyPasses'),1);
assert.equal(t.js('slotIsDone(brushSlot())'),false);
assert.equal(JSON.parse(store.get('plaque-toon-v1')).gems,300);
const html=fs.readFileSync(base+'/index.html','utf8');
assert.equal((html.match(/id="emily-registration"/g)||[]).length,1);
assert.match(html,/Red Renault 5/);
assert.match(html,/emily-owner-sprite/);
assert.equal(road.dialogue(0).voice,'hollie');
assert.equal(road.dialogue(8000).voice,'ben');
assert.equal(road.dialogue(16000).voice,'hollie');
assert.match(html,/id="emily-speaker-icon"/);
assert.equal((html.match(/>H232 UHO<\/text>/g)||[]).length,2);
assert.doesNotMatch(html,/What really happened|2004/);
assert.equal((html.match(/id="emily-chuck"/g)||[]).length,1);
assert.match(fs.readFileSync(base+'/emily-road.css','utf8'),/height:100dvh/);
const visual=fs.readFileSync(base+'/emily-cinema.js','utf8');
const gfx={EmilyRoad:road};vm.runInNewContext(visual,{window:gfx,Image:class{}});
const pass=d=>gfx.EmilyCinema.passTrajectory(d,1,390,844);
assert.ok(pass(.4).y<844*.8);
assert.ok(pass(.8).y>844*.8);
assert.ok(pass(.98).x>390&&pass(.98).y>844);
assert.ok(gfx.EmilyCinema.passTrajectory(.98,-1,390,844).x<0);
assert.ok(road.hazardAt(6990).depth>.99);
assert.match(fs.readFileSync(base+'/emily-road.css','utf8'),/emily-cry-stride/);
console.log('PASS: Emily drives through five weather stages, steers around wildlife with no combat, saves a completed brush and awards one independent free night after both food gags.');
