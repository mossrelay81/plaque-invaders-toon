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


for(const [time,bit] of [['07:10',1],['17:10',2]]){
 wall=Date.parse('2026-12-18T'+time+':00Z');
 store.set('plaque-active-pilot-v1','cadet');
 let t=boot();
 assert.equal(t.js('brushSlot().bit'),bit);
 assert.equal(t.node('sortie-time').textContent,'5:00');
 assert.equal(t.js('MISSION_MS'),120000);
 wall+=299999;assert.equal(t.js('checkGameWindow()'),false);
 wall+=1;assert.equal(t.js('checkGameWindow()'),true);
 assert.match(t.node('sortie-lock-detail').textContent,/5 minutes/);
}
wall=Date.parse('2026-12-18T07:58:00Z');let t=boot();
assert.equal(t.node('sortie-time').textContent,'2:00');
assert.equal(t.js('gameEndsAtCutoff()'),true);
assert.equal(t.js('gameWindowRemaining()<MIN_LAUNCH_REMAIN'),true);
wall+=120000;assert.equal(t.js('checkGameWindow()'),true);
assert.match(t.node('sortie-lock-detail').textContent,/scheduled/);

for(const id of ['ben','driver']){
 wall=Date.parse('2026-12-18T23:57:00Z');
 store.set('plaque-active-pilot-v1',id);t=boot();
 assert.equal(t.node('sortie-clock').hidden,true);
 wall+=360001;assert.equal(t.js('checkGameWindow()'),false);
 assert.equal(t.js('gameWindowRemaining()'),Infinity);
 assert.equal(t.node('brush-window-countdown').hidden,true);
 assert.equal(t.js('validRunSlot({unrestricted:true})'),true);
}
wall=Date.parse('2026-12-18T07:10:00Z');
store.set('plaque-active-pilot-v1','cadet');t=boot();
wall+=120000;
t.js("app.dataset.view='home';profileDialog.showModal();selectPilot('ben')");
assert.equal(t.js('activePilot'), 'cadet');
t.js("selectPilot('ben',false,approvedProfileSwitch)");
assert.equal(t.node('sortie-clock').hidden,true);
t.js("profileDialog.showModal();selectPilot('cadet')");
assert.equal(t.node('sortie-time').textContent,'3:00');
wall+=180000;
assert.equal(t.js('checkGameWindow()'),true);
t.js("selectPilot('driver',true)");
assert.equal(t.js('activePilot'), 'cadet');
t.js("selectPilot('driver',true,approvedProfileSwitch)");
assert.equal(t.node('cabinet').dataset.view,'home');
assert.equal(t.js('checkGameWindow()'),false);
t.js("profileDialog.showModal();selectPilot('cadet')");
assert.equal(t.node('cabinet').dataset.view,'sortie-lock');
assert.equal(t.js('checkGameWindow()'),true);
console.log('PASS: 5 minutes for Oscar, uncapped adult access, no clock reset from profile hopping, scheduled cutoff and brush duration preserved.');
