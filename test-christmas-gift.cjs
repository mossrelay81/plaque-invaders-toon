const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'),start=src.indexOf('// Christmas 2026: gifts'),end=src.indexOf('// Daily alien pets:',start);
const code=src.slice(start,end);
function boot({day='2026-12-25',adult=false,claimed=false,view='sortie-lock',asleep=false}={}){
 const elements=new Map();
 const el=()=>({hidden:false,open:false,dataset:{},listeners:{},setAttribute(){},addEventListener(e,f){this.listeners[e]=f},querySelector(s){return get(s)},showModal(){this.open=true},close(){this.open=false;this.listeners.close?.()}});
 function get(s){if(!elements.has(s))elements.set(s,el());return elements.get(s);}
 const dialog=el(),store=new Map(),timers=[];
 const ctx={document:{body:{append(){}},hidden:false,createElement:()=>dialog,querySelector(){return dialog.open?dialog:null},addEventListener(){}},window:{addEventListener(){}},$:_=>get(_),app:{dataset:{view}},brushSlot:()=>({day}),pilotName:()=> 'Cadet',isAdult:()=>adult,asleep:()=>asleep,gameWindowLocked:true,isParentAccess:()=>false,save:{gems:130,christmasRewards:claimed?[day]:[],total:4},localStorage:{setItem(k,v){store.set(k,v)}},KEY:'cadet',localSaveRevision:null,navigator:{},refreshSavedDeck(){},deck(){},MutationObserver:class{observe(){}},setTimeout:f=>timers.push(f)};
 vm.createContext(ctx);vm.runInContext(code,ctx);for(const f of timers.splice(0))f();
 return {ctx,dialog,get,store};
}
let t=boot();assert(t.dialog.open);assert(!t.get('christmas-bonus-locked').hidden);
t.get('[data-later]').listeners.click();assert(!t.dialog.open);
t.get('christmas-bonus-locked').listeners.click();assert(t.dialog.open);
t.get('[data-open]').listeners.click();assert.equal(t.ctx.save.gems,1130);assert.equal(t.ctx.save.total,4);assert(t.ctx.save.christmasRewards.includes('2026-12-25'));
assert(t.get('christmas-bonus-locked').hidden);t.get('[data-later]').listeners.click();t.get('christmas-bonus-locked').listeners.click();assert(!t.dialog.open);assert.equal(t.ctx.save.gems,1130);
for(const opts of [{claimed:true},{adult:true},{day:'2026-12-26'}]){let x=boot(opts);assert(!x.dialog.open);assert(x.get('christmas-bonus-locked').hidden);assert.equal(x.ctx.save.gems,130);}
assert(!boot({asleep:true}).dialog.open);
let x=boot({day:'2026-12-24'});x.get('[data-open]').listeners.click();assert.equal(x.ctx.save.gems,230);
assert.match(src,/christmas:!isAdult\(\)&&slot.day==='2026-12-25'/);
assert.match(src,/flight\?\.start\(run\.loadout\.weapon,run\.christmas\?/);
const flight=fs.readFileSync('flight.js','utf8');for(const phrase of ['TURKEY LASER EYES!','ELF PEPPERMINT FINALE','drawHolidayFinale','drawGift'])assert(flight.includes(phrase));
const menagerie=require('./menagerie.js');assert(menagerie.hasHats('2026-12-25'));assert(!menagerie.hasHats('2026-12-26'));
console.log('PASS Christmas gift from locked cadet screen, reopen after Later, exactly +1000 only once, no brush progress changes, adult/date guard, +100 Xmas Eve, Santa mission and festive hats.');
