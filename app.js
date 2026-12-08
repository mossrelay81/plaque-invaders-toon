'use strict';
const $ = (id) => document.getElementById(id);
const app = $('cabinet');
const FREE_SHIP='eight-bit-starship';
const ships = [
 {id:'comet',name:'Comet Mk I',label:'Scarlet patrol',paint:'#eb574d',cost:0},
 {id:FREE_SHIP,name:'8 Bit Starship',label:'Pixel-built arcade fighter',paint:'#5debd9',cost:0,frame:'8bit',redeem:true},
 {id:'mint',name:'Mint Vector',label:'Glacier squad',paint:'#4dcbbc',cost:25},
 {id:'sun',name:'Sunflare',label:'Solar rescue',paint:'#ffbc45',cost:55},
 {id:'violet',name:'Violet Ghost',label:'Night division paint',paint:'#a585ee',cost:90},
 {id:'razor',name:'Razorwing',label:'Interceptor with swept wings',paint:'#78ebff',cost:110,frame:'razor'},
 {id:'atlas',name:'Atlas Heavy',label:'Armoured twin-engine gunship',paint:'#ff9559',cost:165,frame:'atlas'},
 {id:'eclipse',name:'Eclipse Zero',label:'Stealth wing with luminous edges',paint:'#ff93f3',cost:230,frame:'eclipse'},
 {"id":"pip","name":"Pip Scout","label":"Lime microfighter with twin outriggers","paint":"#b4ff9b","cost":20,"frame":"pip","wing":25},
 {"id":"luna","name":"Luna Moth","label":"Lavender crescent wing with a split tail","paint":"#a4adff","cost":38,"frame":"luna","wing":20},
 {"id":"coral","name":"Coral Cutter","label":"Coral sea-green hooks and twin fins","paint":"#ff8389","cost":65,"frame":"coral","wing":19},
 {"id":"mirror","name":"Mirror Kite","label":"Ice-blue diamond wing","paint":"#a3f8ff","cost":92,"frame":"mirror","wing":27},
 {"id":"nightjar","name":"Nightjar","label":"Violet twin-boom night courier","paint":"#a299fd","cost":125,"frame":"nightjar","wing":19},
 {"id":"needlewing","name":"Needlewing","label":"Gold forward-swept racer with a long nose","paint":"#ffdb7e","cost":215,"frame":"needlewing","wing":20},
 {"id":"halo","name":"Halo Ark","label":"An ivory ring around a blue command pod","paint":"#f8e7c1","cost":390,"frame":"halo","wing":17},
 {"id":"cathedral","name":"Crystal Cathedral","label":"Mint crystal prow and forked rose wings","paint":"#b0fff0","cost":950,"frame":"cathedral","wing":19}
];
const armoury=[
 {id:'pulse',name:'Pulse Cannons',label:'Twin laser bolts',cost:0,icon:'Ⅱ',paint:'#ff8b70',damage:1,rate:1,speed:690,count:2},
 {id:'ion',name:'Ion Repeater',label:'Faster cyan fire; harder hits',cost:20,icon:'ϟ',paint:'#65faff',damage:1.3,rate:.76,speed:760,count:2},
 {id:'triad',name:'Triad Blaster',label:'Three violet bolts per volley',cost:45,icon:'Ⅲ',paint:'#d38aff',damage:1.6,rate:.74,speed:790,count:3},
 {id:'nova',name:'Nova Lance',label:'Giant gold plasma bolts',cost:75,icon:'✦',paint:'#ffc758',damage:3,rate:.69,speed:840,count:2},
 {id:'photon',name:'Photon Torpedoes',label:'Twin guided shots with a blast radius',cost:120,icon:'◈',paint:'#77eaff',damage:4.5,rate:.67,speed:660,count:2,missile:true,radius:40},
 {id:'spread',name:'FULL SPREAD',label:'Seven missiles, repeatedly, in a 90° forward fan',cost:180,icon:'✺',paint:'#ff8797',damage:5.5,rate:.58,speed:720,count:7,missile:true,radius:29,spread:true},
 {"id":"needle","name":"Needle Ray","label":"Quick, precise single shots","paint":"#7affc8","cost":18,"icon":"│","damage":1.45,"rate":0.62,"speed":940,"count":1,"fx":"ion","weight":3.4},
 {"id":"ripple","name":"Ripple Triad","label":"Three bolts aimed across a wide area","paint":"#ff91d9","cost":48,"icon":"≋","damage":1.55,"rate":0.77,"speed":745,"count":3,"fan":37,"fx":"triad"},
 {"id":"sundrop","name":"Sundrop Bomb","label":"One slow shot with a wide blast","paint":"#ffb561","cost":85,"icon":"●","damage":4.25,"rate":1.05,"speed":445,"count":1,"missile":true,"radius":62,"fx":"photon"},
 {"id":"boreal","name":"Boreal Stinger","label":"Fast twin seekers with tight blasts","paint":"#95afff","cost":135,"icon":"◇","damage":4,"rate":0.66,"speed":770,"count":2,"missile":true,"radius":16,"homing":true,"fx":"photon"},
 {"id":"starbloom","name":"Starbloom","label":"Five pink plasma bolts in a narrow fan","paint":"#ff7fbd","cost":260,"icon":"❋","damage":3.6,"rate":0.72,"speed":760,"count":5,"spread":true,"arc":24,"fx":"nova","weight":6.5},
 {"id":"sunhammer","name":"Sunhammer","label":"A slow, heavy gold shot for the mothership","paint":"#ffe38c","cost":540,"icon":"✦","damage":14,"rate":1.31,"speed":585,"count":1,"fx":"nova","weight":15,"beam":2.4}
];
const gear=[
 {id:'cadet',name:'Cadet',label:'Original flight gear',cost:0,icon:'◉',paint:'#9de9f2'},
 {id:'rescue',name:'Solar Rescue',label:'Gold visor + amber squad patch',cost:20,icon:'☀',paint:'#ffce72'},
 {id:'glacier',name:'Glacier Ace',label:'Ice-blue visor + diamond patch',cost:40,icon:'◆',paint:'#83ecff'},
 {id:'phantom',name:'Night Phantom',label:'Violet visor + neon crescent patch',cost:75,icon:'☾',paint:'#c9a2ff'},
 {id:'dragon',name:'Crimson Dragon',label:'Red visor + animated flame patch',cost:110,icon:'♨',paint:'#ff8574'},
 {id:'star',name:'Star Commander',label:'Prismatic visor + animated wings badge',cost:160,icon:'✶',paint:'#fff2ad'},
 {"id":"bubble","name":"Bubble Dome","label":"Aqua bubble visor and round badge","paint":"#a5f9fa","cost":12,"icon":"◌"},
 {"id":"rosy","name":"Rose Comms","label":"Pink angled visor and signal badge","paint":"#ffaacb","cost":28,"icon":"⌁"},
 {"id":"moth","name":"Moon Moth","label":"Lavender twin-lens visor and crescent badge","paint":"#bcabff","cost":48,"icon":"☽"},
 {"id":"sunny","name":"Sunbird","label":"Amber swept visor and sunrise badge","paint":"#ffa763","cost":72,"icon":"☀"},
 {"id":"hydra","name":"Hydra Pilot","label":"Lime diamond visor and three-point badge","paint":"#a8fa6f","cost":125,"icon":"♆"},
 {"id":"void","name":"Void Marshal","label":"Ice-white slit visor and eclipse badge","paint":"#e7e9ff","cost":240,"icon":"◑"},
 {"id":"supernova","name":"Supernova Crown","label":"Prismatic star visor and starburst badge","paint":"#ffeb9e","cost":675,"icon":"✺"}
];
const trails=[
 {id:'standard',name:'Standard Ion',label:'Original engine wake',cost:0,icon:'≋',paint:'#83eadd'},
 {id:'ember',name:'Solar Flare',label:'Hot orange exhaust',cost:25,icon:'♨',paint:'#ff9a5c'},
 {id:'ice',name:'Comet Ice',label:'Electric blue exhaust',cost:50,icon:'❄',paint:'#83c8ff'},
 {id:'aurora',name:'Aurora Wake',label:'Shifting emerald and violet',cost:95,icon:'◒',paint:'#9cecc1'},
 {id:'prism',name:'Prism Drive',label:'Animated rainbow exhaust',cost:145,icon:'✧',paint:'#ff9be8'},
 {"id":"mintwake","name":"Mint Vapour","label":"Short turquoise exhaust","paint":"#79eac8","cost":15,"icon":"≋"},
 {"id":"bubblegum","name":"Bubblegum Burn","label":"Pink exhaust with a pale core","paint":"#ff8ed1","cost":30,"icon":"○"},
 {"id":"sunmist","name":"Sunmist","label":"Soft gold exhaust with a long tail","paint":"#ffc75c","cost":48,"icon":"✧"},
 {"id":"violetcomet","name":"Amethyst Wake","label":"Violet flame with a bright lavender core","paint":"#bb89ff","cost":74,"icon":"◇"},
 {"id":"redshift","name":"Redshift","label":"Long crimson afterburn","paint":"#ff8379","cost":130,"icon":"»"},
 {"id":"ghostwake","name":"Ghost Wake","label":"Faint ice-blue flames with white centres","paint":"#b6c8ff","cost":240,"icon":"☁"},
 {"id":"blackstar","name":"Blackstar Afterburn","label":"Long deep-violet flames with white-hot cores","paint":"#b450ff","cost":790,"icon":"✴"}
];
const hangarCatalog={weapons:armoury,ships,pilot:gear,trails};
const equippedKey={weapons:'weapon',ships:'craft',pilot:'gear',trails:'trail'};
let hangarTab='weapons',hangarFilter='all';
const cues = ['Your top left','Your top right','Your bottom right','Your bottom left'];
const surfaces = ['Outside surfaces','Inside surfaces','Chewing surfaces'];
const brushHints = ['Brush the outside to charge your shield.','Brush the inside to hold the shield.','Brush the chewing surfaces to power the counterattack.'];
const LAUNCH_MS=5000, MISSION_MS=120000, SECTION_MS=24000, BOSS_PHASE=4, CARD_MS=3800;
const frontHints=['Gently brush across the top front teeth, then behind them.','Gently brush across the bottom front teeth, then behind them.'];
const KEY = 'plaque-toon-v1',SLOT_KEY='plaque-brush-slots-v1';
const slotMemory=Object.create(null);
function brushSlot(now=new Date()){
 const day=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
 return {day,bit:now.getHours()<12?1:2};
}
function slotLedger(){
 let disk={};try{const parsed=JSON.parse(localStorage.getItem(SLOT_KEY)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))disk=parsed;}catch{}
 const result=Object.create(null);
 for(const source of [disk,slotMemory])for(const [day,mask] of Object.entries(source)){
  if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isInteger(mask)&&mask>0&&mask<=3)result[day]=(result[day]||0)|mask;
 }
 return result;
}
// Use local calendar labels for the AM/PM slots, then UTC day numbers for DST-safe adjacency.
function slotIndex(slot){
 return Date.parse(slot.day+'T00:00:00Z')/86400000*2+(slot.bit===2?1:0);
}
function streakThrough(index,ledger){
 let count=0;
 while(Number.isSafeInteger(index)){
  const day=new Date(Math.floor(index/2)*86400000).toISOString().slice(0,10);
  const bit=index%2===0?1:2;
  if(!((ledger[day]||0)&bit))break;
  if(save.brushChain?.index===index)return count+save.brushChain.count;
  count++;index--;
 }
 return count;
}
function slotIsDone(slot){return !!((slotLedger()[slot.day]||0)&slot.bit);}
function finishSlot(slot){
 const ledger=slotLedger();
 if((ledger[slot.day]||0)&slot.bit)return false;
 ledger[slot.day]=(ledger[slot.day]||0)|slot.bit;
 slotMemory[slot.day]=ledger[slot.day];
 const recent=Object.keys(ledger).sort().slice(-16);
 if(!recent.includes(slot.day))recent.push(slot.day);
 try{localStorage.setItem(SLOT_KEY,JSON.stringify(Object.fromEntries(recent.map(day=>[day,ledger[day]]))));}
 catch{$('notice').textContent='Brushing slots can only be remembered while this page stays open.';}
 return true;
}
let raw = {};
try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
const safeInt = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
let save = {gems:safeInt(raw.gems),total:Math.max(safeInt(raw.total),safeInt(raw.streak)),
 owned:Array.isArray(raw.owned)?['comet',...raw.owned.filter(id=>id!=='comet'&&ships.some(p=>p.id===id))]:['comet'],
 craft:raw.craft,weapon:raw.weapon,gear:raw.gear,trail:raw.trail,
 inventory:{weapons:[],pilot:[],trails:[]}, sound:raw.audioSet===true?raw.sound!==false:true, music:raw.audioSet===true?raw.music!==false:true, audioSet:true, muted:raw.muted===true, motion:raw.motion===true,
 brushChain:Number.isSafeInteger(raw.brushChain?.index)&&safeInt(raw.brushChain?.count)>0?{index:raw.brushChain.index,count:raw.brushChain.count}:null,
 cargo:raw.cargo&&safeInt(raw.cargo.amount)>0?{amount:safeInt(raw.cargo.amount),bonus:raw.cargo.bonus===true,chain:safeInt(raw.cargo.chain)}:null};
for(const [cat,items] of Object.entries(hangarCatalog)){
 const prior=cat==='ships'?save.owned:raw.inventory?.[cat];
 const owned=[...new Set([items[0].id,...(Array.isArray(prior)?prior:[]).filter(id=>items.some(p=>p.id===id))])];
 if(cat==='ships')save.owned=owned;else save.inventory[cat]=owned;
 if(!owned.includes(save[equippedKey[cat]]))save[equippedKey[cat]]=owned[0];
}
const persist = () => {try { localStorage.setItem(KEY,JSON.stringify(save)); } catch { $('notice').textContent='Progress can only be kept while this page is open.'; }};
const BASE_CRYSTALS=8;
function updateBrushDeck(){
 const slot=brushSlot(),ledger=slotLedger(),mask=ledger[slot.day]||0,done=!!(mask&slot.bit),locked=done&&!save.cargo,button=$('launch'),label=$('brush-slots');
 const chain=streakThrough(slotIndex(slot)-(done?0:1),ledger);
 $('streak').textContent=chain;
 button.textContent=save.cargo?'Open mission cargo':locked?'Brushing slot complete':slot.bit===1?'Launch morning mission':'Launch afternoon mission';
 button.setAttribute('aria-disabled',String(locked));
 const next=done?(slot.bit===1&&!(mask&2)?'Next launch at noon.':'Next launch tomorrow morning.'):'';
 const message='Morning: '+(mask&1?'done':'open')+' · PM: '+(mask&2?'done':'open')+(next?' · '+next:save.cargo?'':' · Next: '+(BASE_CRYSTALS+chain)+' ◆');
 if(label.textContent!==message)label.textContent=message;
}
const deck = () => {
 $('gems').textContent=save.gems;
 $('total').textContent=save.total;
 updateBrushDeck();
 const defined=ships.find(p=>p.id===save.craft);
 app.style.setProperty('--paint',defined.paint);
 app.dataset.craft=defined.id;
 app.dataset.hull=defined.frame||'stock';
 app.dataset.wing=String(defined.wing??'');
 app.dataset.engine=save.trail;
 app.dataset.gear=save.gear;
 const kit=gear.find(p=>p.id===save.gear),wake=trails.find(p=>p.id===save.trail);
 app.style.setProperty('--pilot-colour',kit.paint);
 app.style.setProperty('--engine-colour',wake.paint);
 $('pilot-insignia').textContent=kit.icon;
 $('pilot-insignia').title=kit.name;
 $('active-loadout').textContent=defined.name+' · '+armoury.find(p=>p.id===save.weapon).name;
 $('active-cosmetics').textContent=kit.name+' · '+wake.name;
};
let openingStarted=false, openingPaused=false;
const runOpening=()=>{
 const home=$('home');home.classList.remove?.('feature-reel');void home.offsetWidth;home.classList.add('feature-reel');
};
const go = (view, focus) => {
 const previous=app.dataset.view;
 for (const section of document.querySelectorAll('.screen')) section.hidden=section.id!==view;
 app.dataset.view=view;
 if(view==='home'){runOpening();if(previous!=='intro')startOpening();setOpeningState();}
 if(focus) $(focus).focus({preventScroll:true});
};
const mission=$('mission');
const score=window.PlaqueScore?.(status=>{
 app.dataset.audio=status;
 setOpeningState();
});
const playFx=(kind)=>{if(kind==='explosion')score?.climax();score?.fx(kind);};
const syncAudio=()=>{
 if($('music'))$('music').checked=save.music;
 if($('sound'))$('sound').checked=save.sound;
 if($('sound-toggle')){
  const audible=!save.muted&&(save.music||save.sound);
  $('sound-toggle').setAttribute('aria-label',audible?'Mute game audio':'Unmute game audio');
  $('sound-toggle').setAttribute('aria-pressed',String(!audible));
 }
 score?.configure(save.music&&!save.muted,save.sound&&!save.muted);
};
const unlock=()=>{if(!save.muted&&(save.sound||save.music))score?.unlock();};
const intro=$('title-play'), episodeAudio=$('episode-audio');
const musicAllowed=()=>save.music&&!save.muted;
const openingPlaying=()=>musicAllowed()&&openingStarted&&app.dataset.audio==='running'&&!document.hidden;
function setOpeningState(){
 const playing=openingPlaying();
 intro.setAttribute('aria-pressed',String(playing));
 intro.textContent=playing?'Pause opening':'♪ Tap for sound';
 episodeAudio.textContent=playing?'Ⅱ  Pause opening music':musicAllowed()?'♪ Tap for opening music':'♪ Enable opening music';
 episodeAudio.dataset.playing=String(playing);
}
function startOpening(reanimate=false){
 if(openingPaused||!musicAllowed()||document.hidden){setOpeningState();return;}
 openingStarted=true;
 score?.title(); // Idempotent while the title is playing; recovers a gesture-blocked start.
 setOpeningState();
 if(reanimate&&app.dataset.view==='home')runOpening();
}
function toggleOpening(){
 if(openingPlaying()){
  openingPaused=true;openingStarted=false;score?.pause();setOpeningState();return;
 }
 if(!musicAllowed()){save.music=true;save.muted=false;syncAudio();persist();}
 openingPaused=false;startOpening(true);
}
intro.onclick=toggleOpening;
episodeAudio.onclick=toggleOpening;
let pendingOpeningGesture=true;
const firstTap=e=>{
 if(app.dataset.view==='intro'){
  if(!e.target?.closest?.('#episode-audio,#episode-skip')&&!openingPlaying())startOpening();
  return;
 }
 if(!pendingOpeningGesture||app.dataset.view!=='home'||e.target?.closest?.('#title-play,#settings-open,#sound-toggle'))return;
 pendingOpeningGesture=false;
 if(!openingPlaying())startOpening(true);
};
document.addEventListener('click',firstTap,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')firstTap(e);},true);
// The prologue is a screen, not a game state. It never reads or writes progress.
const episode=$('episode-intro'), episodeSkip=$('episode-skip'),
 episodeRead=$('episode-static'), episodeMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function staticEpisode(focusText=false){
 episode.dataset.static='';
 episodeRead.hidden=true;
 episodeSkip.textContent='Continue to flight deck';
 if(focusText)$('episode-title').focus({preventScroll:true});
}
function finishEpisode(fromGesture=false){
 if(app.dataset.view!=='intro')return;
 const focus=fromGesture||episode.contains(document.activeElement);
 updateBrushDeck();go('home',focus?'launch':null);
 if(fromGesture){
  pendingOpeningGesture=false;
  if(!openingPlaying())startOpening();
 }
}
episodeRead.onclick=()=>staticEpisode(true);
episodeSkip.onclick=()=>finishEpisode(true);
episode.querySelector('.episode-copy').addEventListener('animationend',e=>{
 if(e.animationName==='episode-crawl'&&!('static' in episode.dataset))finishEpisode();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&app.dataset.view==='intro'){e.preventDefault();finishEpisode(true);}
});
if(save.motion||episodeMotion?.matches)staticEpisode();
const episodeMotionChange=e=>{if(e.matches&&app.dataset.view==='intro')staticEpisode(episode.contains(document.activeElement));};
if(episodeMotion?.addEventListener)episodeMotion.addEventListener('change',episodeMotionChange);
else episodeMotion?.addListener?.(episodeMotionChange);
function suspendEpisode(){
 episode.toggleAttribute('data-suspended',document.hidden);
}
suspendEpisode();
document.addEventListener('visibilitychange',suspendEpisode);
const flight=window.PlaqueFlight?.($('flight-canvas'),mission,app,playFx);
const setMouth=(zone,front=-1)=>{
 $('mouth')?.querySelectorAll?.('[data-mouth]').forEach((el,index)=>{el.classList.toggle('lit',index===zone);el.classList.toggle('finished',index<zone);});
 $('mouth')?.querySelectorAll?.('[data-front-mouth]').forEach((el,index)=>{el.classList.toggle('lit',zone===BOSS_PHASE&&index===front);});
};
function phaseCard(q,lower=false){
 const card=$('phase-card');
 $('phase-index').textContent=q===BOSS_PHASE?'FINAL PHASE · MOTHERSHIP':'BRUSHING ZONE '+(q+1)+' OF 4';
 $('phase-title').textContent=q===BOSS_PHASE?(lower?'BOTTOM FRONT':'FRONT TEETH'):cues[q].toUpperCase();
 $('phase-instruction').textContent=q===BOSS_PHASE?(lower?'Brush the front and behind':'TOP FRONT, THEN BOTTOM FRONT'):'Switch to this part of your mouth';
 card.hidden=false;card.classList.remove?.('arrive');void card.offsetWidth;card.classList.add('arrive');
}
let run=null, tickId=null, filmFrame=0;
const film=$('launch-film'), filmRig=$('film-rig'), filmVideo=$('comet-film');
if(filmVideo){filmVideo.muted=true;filmVideo.playsInline=true;}
const resetClock=()=>{clearInterval(tickId);tickId=null;};
const endCels=()=>{if(filmFrame)cancelAnimationFrame(filmFrame);filmFrame=0;filmVideo?.pause?.();};
function filmBeat(remaining,calm){
 const t=Math.max(0,LAUNCH_MS-remaining),i=t<960?0:t<2600?1:t<3320?2:3;
 $('film-shot-label').textContent=calm?'GET READY':['LOCK IN','BAY RELEASE','IGNITION','FLIGHT VECTOR'][i];
 if(!calm&&run&&run.filmBeat!==i){run.filmBeat=i;playFx(['filmLock','filmRelease','filmIgnition','filmRush'][i]);}
}
function paintFilm(remaining){
 const t=Math.max(0,Math.min(1,1-remaining/LAUNCH_MS));
 const calm=save.motion||episodeMotion?.matches;
 let shot='bay',x=51,y=60,scale=.91,tilt=0,wake=.44,step=0;
 if(!calm){
  if(t<.32){
   step=t/.32;const smooth=step*step*(3-2*step);
   x=50+3*smooth;y=67-9*smooth;scale=1.10-.29*smooth;tilt=3-8*smooth;
   wake=.45+.63*smooth;
  }else if(t<.70){
   shot='drop';step=(t-.32)/.38;
   const glide=step*step*(3-2*step);
   x=25+53*glide;y=27+40*glide;scale=.40+.87*glide;tilt=-25+44*glide;wake=.84+1.25*Math.sin(Math.PI*step);
  }else{
   shot='vector';step=(t-.70)/.30;
   const glide=1-(1-step)**2;
   x=59-9*glide;y=75-38*glide;scale=1.14-.87*glide;tilt=8-8*glide;wake=1.53-.88*glide;
  }
 }
 film.dataset.shot=shot;filmBeat(remaining,calm);
 film.dataset.calm=String(!!calm);
 const value=(key,value)=>film.style.setProperty(key,value);
 value('--film-door',(step*56).toFixed(2)+'%');value('--film-step',step.toFixed(4));
 value('--film-cloud-shift',(-step*27).toFixed(2)+'%');value('--film-streak-shift',(-step*22).toFixed(2)+'%');
 filmRig.style.transform='translate(-50%,-50%) rotate('+tilt.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
 filmRig.style.left=x.toFixed(2)+'%';filmRig.style.top=y.toFixed(2)+'%';
 $('film-starship').style.setProperty('--thrust',wake.toFixed(2));
}
function startCels(){
 endCels();
 const animate=now=>{
  if(!run||run.mode!=='count'||run.paused){filmFrame=0;return;}
  paintFilm(run.until-now);filmFrame=requestAnimationFrame(animate);
 };
 const remain=run.until-performance.now(),calm=save.motion||episodeMotion?.matches;
 paintFilm(remain);
 if(calm)return;
 if(filmVideo?.play){
  const align=()=>{if(run?.mode==='count'&&!run.paused){const seek=(LAUNCH_MS-(run.until-performance.now()))/1000;if(Math.abs(filmVideo.currentTime-seek)>.18&&seek>=0&&seek<5)try{filmVideo.currentTime=seek;}catch{}}};
  try{
   if(Number.isFinite(filmVideo.duration))filmVideo.currentTime=Math.max(0,(LAUNCH_MS-remain)/1000);
   const playing=filmVideo.play();
   if(playing?.then)playing.then(()=>{if(run?.mode==='count'&&!run.paused){align();film.dataset.movie='true';}else filmVideo.pause();}).catch(()=>{});
  }catch{}
 }
 filmFrame=requestAnimationFrame(animate);
}
function launch() {
 if(run)return;
 if(save.cargo){score?.pause();debrief(false);return;}
 const slot=brushSlot();
 if(slotIsDone(slot)){updateBrushDeck();return;}
 unlock();if(!openingStarted)score?.pause();
 run={slot,mode:'count',until:performance.now()+LAUNCH_MS,remain:0,paused:false,q:-1,surface:-1,digit:-1,front:false};
 delete mission.dataset.quarter;delete mission.dataset.final;delete mission.dataset.front;delete mission.dataset.finale;delete mission.dataset.frontRow;delete mission.dataset.surface;
 mission.dataset.held='true';
 $('film-pause').textContent='Pause launch';$('film-pause').setAttribute('aria-pressed','false');film.dataset.paused='false';film.dataset.movie='false';if(filmVideo&&Number.isFinite(filmVideo.duration))try{filmVideo.currentTime=0;}catch{}
 $('film-starship').dataset.ordnance=String(!!(armoury.find(p=>p.id===save.weapon).count%2));
 $('pause').disabled=false;$('abort').disabled=false;
 $('pause').textContent='Pause';$('pause').setAttribute('aria-pressed','false');
 $('timer').textContent='2:00';
 $('brush-charge').firstElementChild?.style.setProperty('width','0%');
 $('call-sign').textContent='GROUND CONTROL';$('cue').textContent='Get your brush ready';setMouth(-1);$('cue-detail').textContent='Launch in five seconds.';
 for(const el of $('quarters').children) el.className='';$('phase-card').hidden=true;
 go('launch-film','film-pause');
 startCels();
 resetClock();tickId=setInterval(tick,90);tick();
}
function tick() {
 if(!run||run.paused||run.mode==='finale')return;
 const now=performance.now();
 let left=run.until-now;
 if(run.mode==='count'){
   if(left>0){const n=Math.ceil(left/1000);if(n!==run.digit){run.digit=n;$('count').textContent=n;playFx('count');}return;}
   // A hard cut puts the deck and game renderer on-screen only at zero.
   endCels();
   const focus=film.contains(document.activeElement);
   run.mode='brush';run.until=now+MISSION_MS;left=MISSION_MS;
   mission.dataset.held='false';go('mission',focus?'pause':null);
   flight?.start(armoury.find(p=>p.id===save.weapon));score?.begin();playFx('launch');
 }
 if(left<=0){
   resetClock();run.mode='finale';$('phase-card').hidden=true;recordBrush();mission.dataset.held='false';delete mission.dataset.front;
   $('timer').textContent='0:00';$('cue').textContent='Brushing complete!';$('cue-detail').textContent='Watch the Mega Ultra Phaser fire.';$('call-sign').textContent='ALL FIVE PHASES COMPLETE';setMouth(5);
   for(const item of $('quarters').children)item.className='done';
   $('pause').disabled=true;$('abort').disabled=true;score?.pressure(1);
   let concluded=false,backstop;
   const done=()=>{if(concluded)return;concluded=true;clearTimeout(backstop);complete();};
   const legacyFallback=()=>{
     if(concluded)return;
     if(mission.dataset.finale==='detonated'){done();return;}
     flight?.stop();
     mission.style?.setProperty('--blast-x','50%');mission.style?.setProperty('--blast-y','39%');
     mission.dataset.finale='detonated';
     $('scene-caption').textContent='MOTHERSHIP DESTROYED';
     playFx('explosion');backstop=setTimeout(done,1450);
   };
   if(flight){backstop=setTimeout(legacyFallback,4000);flight.finish(done);}
   else if(typeof setTimeout==='function')legacyFallback();
   else complete();
   return;
 }
 const seconds=Math.ceil(left/1000);
 $('timer').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 mission.dataset.final=String(seconds<=10);
 const ms=MISSION_MS-left;
 const q=Math.min(BOSS_PHASE,Math.floor(ms/SECTION_MS));
 const sectionMs=ms-q*SECTION_MS;
 const front=q===BOSS_PHASE;
 const surface=front?Math.min(1,Math.floor(sectionMs/(SECTION_MS/2))):Math.min(2,Math.floor(sectionMs/(SECTION_MS/3)));
 $('brush-charge').firstElementChild?.style.setProperty('width',String(100*sectionMs/SECTION_MS)+'%');
 if(front)score?.pressure(sectionMs/SECTION_MS);
 if(q!==run.q){
   run.q=q;run.surface=-1;mission.dataset.quarter=String(q);mission.dataset.front=String(front);score?.setPhase(q);
   [...$('quarters').children].forEach((el,i)=>{el.className=i<q?'done':i===q?'active':'';});
   $('quarters').setAttribute('aria-label',front?'Phase 5 of 5: front teeth':'Phase '+(q+1)+' of 5: '+cues[q]);
   run.cardUntil=ms+CARD_MS;phaseCard(q);playFx(front?'bossCue':'cue');
 }else if(ms>=run.cardUntil){$('phase-card').hidden=true;}
 if(surface!==run.surface){
   run.surface=surface;
   mission.dataset.surface=String(surface);
   mission.dataset.frontRow=front?(surface===0?'top':'bottom'):'';
   setMouth(q,front?surface:-1);
   $('call-sign').textContent=front?'MOTHERSHIP · FRONT TEETH':'ZONE '+(q+1)+' OF 4 · '+surfaces[surface].toUpperCase();
   $('cue').textContent=front?(surface===0?'Brush your top front teeth':'Brush your bottom front teeth'):'Brush '+cues[q].charAt(0).toLowerCase()+cues[q].slice(1);
   $('cue-detail').textContent=front?frontHints[surface]:brushHints[surface];
   if(front&&surface===1){run.cardUntil=ms+CARD_MS;phaseCard(q,true);playFx('front');}
 }
 flight?.setProgress(ms);

}
function pause(force) {
 if(!run || run.mode==='finale' || (force && run.paused))return;
 if(!run.paused) {const now=performance.now();if(run.mode==='brush'&&now>=run.until){tick();return;}run.remain=Math.max(0,run.until-now);run.paused=true;}
 else {unlock();run.until=performance.now()+run.remain;run.paused=false;}
 $('pause').textContent=run.paused?'Resume':'Pause';
 $('pause').setAttribute('aria-pressed',String(run.paused));
 mission.dataset.held=String(run.paused||run.mode==='count');
 if(run.mode==='count'){
  film.dataset.paused=String(run.paused);
  $('film-pause').textContent=run.paused?'Resume launch':'Pause launch';
  $('film-pause').setAttribute('aria-pressed',String(run.paused));
  if(run.paused){endCels();paintFilm(run.remain);}else startCels();
 }
 if(run.paused)score?.pause();else if(run.mode==='brush'||run.mode==='count'&&openingStarted)score?.resume();
 if(!run.paused)tick();
}
// Save when the timer finishes, not when the animation or reward is opened.
function recordBrush() {
 if(!run?.slot){deck();return;}
 const index=slotIndex(run.slot),chain=1+streakThrough(index-1,slotLedger());
 if(!finishSlot(run.slot)){deck();return;}
 save.total++;
 save.brushChain={index,count:chain};
 save.cargo={amount:BASE_CRYSTALS+chain-1,chain};
 persist();deck();
}
function complete() {
 resetClock();run=null;flight?.stop();score?.pause();
 playFx('win');
 if(save.cargo)debrief(false);else go('home','launch');
}
function debrief(opened) {
 $('debrief').classList.toggle('cargo-opened',opened);
 $('claim').hidden=opened;
 $('chest-art').disabled=opened;
 $('chest-art').setAttribute('aria-label',opened?'Open chest full of crystals':'Open crystal chest');
 $('debrief-home').hidden=!opened;
 if(!opened){$('reward-text').textContent='Cargo secured';$('reward-detail').textContent='Tap to open your crystal cargo.';}
 go('debrief',opened?'debrief-home':'claim');
}
function claim() {
 if(!save.cargo)return;
 const {amount,bonus,chain}=save.cargo;
 save.gems+=amount;save.cargo=null;persist();deck();
 $('reward-text').textContent='+'+amount+' crystals';
 $('reward-detail').textContent=chain>1?'Streak: '+chain+' brushes · +'+(chain-1)+' bonus crystals':chain===1?'Streak started! Keep it going to earn more next time.':bonus?'Includes your original seven-brush bonus.':'Spend crystals on weapons and custom gear in the hangar.';
 unlock();playFx('cargo');debrief(true);
}
const fitting=$('kit-preview');
let previewKit=null, demoFrame=0, demoUntil=0, demoNext=0, demoShots=[], demoFlash=0;
const stopDemo=()=>{if(demoFrame)cancelAnimationFrame(demoFrame);demoFrame=0;demoUntil=0;demoNext=0;demoShots=[];demoFlash=0;};
const ownedFor=cat=>cat==='ships'?save.owned:save.inventory[cat];
const actionText=(cat,p)=>save[equippedKey[cat]]===p.id?'Equipped':ownedFor(cat).includes(p.id)?'Equip':p.redeem?'Redeem free':'Buy · '+p.cost+' ◆';
function openPreview(cat,p,from){
 const owned=ownedFor(cat).includes(p.id),equipped=save[equippedKey[cat]]===p.id;
 previewKit={cat,p,from};
 $('preview-name').textContent=p.name;
 $('preview-detail').textContent=p.label;
 $('preview-balance').textContent=save.gems+' crystals available';
 const buy=$('preview-buy');
 buy.textContent=actionText(cat,p);
 buy.disabled=equipped||(!owned&&!p.redeem&&save.gems<p.cost);
 $('preview-note').textContent=equipped?'Already in your loadout.':p.redeem?(owned?'Equip it any time for free.':'Ready to redeem. No brushing mission or crystals needed.'):!owned&&save.gems<p.cost?'Earn '+(p.cost-save.gems)+' more crystals to unlock.':'Previewing won’t spend crystals.';
 const bay=$('preview-bay');bay.dataset.category=cat;bay.dataset.ordnance=String(cat==='weapons'&&p.count%2===1);
 const craft=cat==='ships'?p:ships.find(x=>x.id===save.craft);
 const pilot=cat==='pilot'?p:gear.find(x=>x.id===save.gear);
 const engine=cat==='trails'?p:trails.find(x=>x.id===save.trail);
 bay.dataset.craft=craft.id;bay.dataset.hull=craft.frame||'stock';
 bay.dataset.gear=pilot.id;bay.dataset.engine=engine.id;
 for(const [prop,val] of [['--paint',craft.paint],['--pilot-colour',pilot.paint],['--engine-colour',engine.paint]])bay.style.setProperty(prop,val);
 $('preview-badge').textContent=pilot.icon;$('test-fire').hidden=cat!=='weapons';
 stopDemo();fitting.showModal();paintDemo(performance.now());
}
function paintDemo(now){
 const canvas=$('preview-canvas'),ctx=canvas.getContext?.('2d');
 if(!ctx||!previewKit||previewKit.cat!=='weapons')return;
 const W=canvas.width,H=canvas.height,kit=previewKit.p,base=canvas.getBoundingClientRect();
 const targets=kit.spread?[[70,95],[135,65],[200,50],[265,65],[330,95]]:[[200,63]];
 ctx.clearRect(0,0,W,H);
 for(const [x,y] of targets){
   const glow=now<demoFlash;
   ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+15,y);ctx.lineTo(x,y+9);ctx.lineTo(x-15,y);ctx.closePath();
   ctx.fillStyle=glow?kit.paint:'#492852';ctx.strokeStyle=glow?'#fff8d2':'#f5acd4';ctx.lineWidth=2;ctx.fill();ctx.stroke();
 }
 if(now<demoUntil&&now>=demoNext){
   demoNext=now+420*kit.rate;
   for(let i=0;i<kit.count;i++){
     const mix=kit.count===1?0:2*i/(kit.count-1)-1;
     const gun=$(mix<0?'preview-port':mix>0?'preview-starboard':'preview-centre').getBoundingClientRect();
     const x=(gun.left+gun.width/2-base.left)/Math.max(1,base.width)*W;
     const y0=(gun.top-base.top)/Math.max(1,base.height)*H;
     const angle=kit.spread?mix*(kit.arc??45)*Math.PI/180:Math.atan2(W*.50+mix*(kit.fan??(kit.id==='triad'?20:3))-x,y0-63);
     demoShots.push({x,y0,at:now,angle,hit:false,mix});
   }
   playFx(kit.fx??(kit.id==='pulse'?'player':kit.id));
 }
 const speed=kit.speed*.46;
 demoShots=demoShots.filter(b=>{
   const distance=(now-b.at)*speed/1000,dx=Math.sin(b.angle),dy=-Math.cos(b.angle);
   const x=b.x+dx*distance,y=b.y0+dy*distance;
   if(x<0||x>W||y<0)return false;
   if(!b.hit&&targets.some(([tx,ty])=>Math.hypot(tx-x,ty-y)<(kit.missile?22:13))){
     b.hit=true;demoFlash=now+(kit.missile?130:65);
     if(!kit.spread)return false;
   }
   const length=kit.missile?19:kit.beam?12*kit.beam:kit.id==='nova'?28:12;
   const stroke=(colour,width,len)=>{
     const tail=Math.min(distance,len);ctx.beginPath();ctx.moveTo(x-dx*tail,y-dy*tail);ctx.lineTo(x,y);
     ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
   };
   stroke(kit.paint,kit.missile?7:kit.weight??(kit.id==='nova'?10:5),length);
   stroke('#fff7dc',2,kit.missile?6:length);
   return true;
 });
 if(now<demoUntil||demoShots.length)demoFrame=requestAnimationFrame(paintDemo);else demoFrame=0;
}
$('test-fire').onclick=()=>{
 if(!previewKit||previewKit.cat!=='weapons')return;
 unlock();stopDemo();const now=performance.now();demoUntil=now+1450;paintDemo(now);
};
$('preview-back').onclick=()=>fitting.close();
fitting.addEventListener('close',()=>{
 const previous=previewKit;previewKit=null;stopDemo();
 if(previous)$(previous.from)?.focus({preventScroll:true});
});
$('preview-buy').onclick=()=>{
 if(!previewKit)return;
 const {cat,p,from}=previewKit, key=equippedKey[cat], list=ownedFor(cat), owned=list.includes(p.id);
 if(save[key]===p.id||(!owned&&!p.redeem&&save.gems<p.cost))return;
 if(!owned){if(!p.redeem)save.gems-=p.cost;list.push(p.id);}
 save[key]=p.id;persist();deck();unlock();playFx('cargo');
 $('notice').textContent=p.name+(p.redeem&&!owned?' redeemed and equipped':' equipped');
 fitting.close();hangar(from);
};
function hangar(keepFocus) {
 $('hangar-gems').textContent=save.gems;
 const fleet=$('fleet'),cat=hangarTab,items=hangarCatalog[cat],key=equippedKey[cat];
 const ownedList=ownedFor(cat);
 const shown=items.filter(p=>hangarFilter==='all'||(hangarFilter==='owned'?ownedList.includes(p.id):!ownedList.includes(p.id)&&(p.redeem||p.cost<=save.gems))).sort((a,b)=>a.cost-b.cost);
 fleet.replaceChildren();
 $('hangar-count').textContent=shown.length+' of '+items.length+' items';
 $('hangar-empty').hidden=shown.length!==0;
 $('hangar-empty').textContent=hangarFilter==='owned'?'Nothing owned in this category yet.':'Nothing else is affordable in this category yet.';
 for(const tab of document.querySelectorAll('[data-hangar]'))tab.setAttribute('aria-pressed',String(tab.dataset.hangar===hangarTab));
 for(const tab of document.querySelectorAll('[data-hangar-filter]'))tab.setAttribute('aria-pressed',String(tab.dataset.hangarFilter===hangarFilter));
 for(const p of shown) {
   const owned=ownedList.includes(p.id),equipped=save[key]===p.id;
   const row=document.createElement('div');row.className='kit-card';row.dataset.equipped=String(equipped);
   row.dataset.rarity=p.cost>=140?'elite':p.cost>=75?'rare':'standard';
   row.style.setProperty('--kit',p.paint);
   const icon=document.createElement('span');icon.className='kit-icon';icon.setAttribute('aria-hidden','true');
   icon.textContent=p.icon||'';
   if(hangarTab==='ships'){icon.classList.add('ship-mini');icon.dataset.hull=p.frame||'stock';}
   if(hangarTab==='pilot')icon.classList.add('visor-mini');
   const data=document.createElement('div'),name=document.createElement('strong'),label=document.createElement('small');
   name.textContent=p.name;label.textContent=p.redeem&&!owned?'Pixel-built arcade fighter · Ready to redeem':p.label;data.append(name,label);
   const button=document.createElement('button');button.id='kit-'+p.id;button.className='kit-hit';
   button.setAttribute('aria-label','Preview '+p.name);
   button.addEventListener('click',()=>openPreview(cat,p,button.id));
   const price=document.createElement('span');price.className='kit-price';
   price.id='kit-price-'+p.id;label.id='kit-detail-'+p.id;
 button.setAttribute('aria-describedby',label.id+' '+price.id);
 price.textContent=equipped?'Equipped':owned?'Owned':p.redeem?'Free':p.cost+' ◆';
   button.append(icon,data,price);row.append(button);fleet.append(row);
 }
 go('hangar',keepFocus&&$(keepFocus)?keepFocus:'hangar-'+hangarTab);
}
for(const tab of document.querySelectorAll('[data-hangar]'))tab.onclick=()=>{hangarTab=tab.dataset.hangar;hangar(tab.id);};
for(const tab of document.querySelectorAll('[data-hangar-filter]'))tab.onclick=()=>{hangarFilter=tab.dataset.hangarFilter;hangar(tab.id);};
$('launch').onclick=launch;
$('pause').onclick=()=>pause(false);
$('film-pause').onclick=()=>pause(false);
let resumeAfterDialog=false;
const requestCancel=()=>{if(!run)return;resumeAfterDialog=!run.paused;pause(true);if(!run||run.mode==='finale'){resumeAfterDialog=false;return;}$('confirm').returnValue='cancel';$('confirm').showModal();};
$('abort').onclick=requestCancel;$('film-cancel').onclick=requestCancel;
$('confirm').addEventListener('close',()=>{if($('confirm').returnValue==='end'){resetClock();endCels();run=null;flight?.stop();score?.pause();deck();go('home','launch');}else if(resumeAfterDialog && !document.hidden){pause(false);}resumeAfterDialog=false;});
$('claim').onclick=claim;
$('chest-art').onclick=claim;
$('debrief-home').onclick=()=>{updateBrushDeck();go('home','launch');};
$('hangar-open').onclick=()=>{score?.pause();hangar();};
for(const el of document.querySelectorAll('[data-home]'))el.onclick=()=>{deck();go('home','launch');};
$('settings-open').onclick=()=>{score?.pause();go('settings','music');};
syncAudio();
$('music').onchange=e=>{save.music=e.currentTarget.checked;if(save.music)save.muted=false;syncAudio();persist();unlock();};
$('sound').onchange=e=>{save.sound=e.currentTarget.checked;if(save.sound)save.muted=false;syncAudio();persist();unlock();if(save.sound)playFx('cue');};
$('sound-toggle').onclick=()=>{
 if(!save.music&&!save.sound){save.music=true;save.sound=true;save.muted=false;}else save.muted=!save.muted;
 syncAudio();persist();unlock();
};
$('motion').checked=save.motion;
$('motion').onchange=e=>{save.motion=e.currentTarget.checked;persist();app.classList.toggle('reduced',save.motion);};
app.classList.toggle('reduced',save.motion);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(run)pause(true);else score?.pause();setOpeningState();}
 else if(!run&&['intro','home'].includes(app.dataset.view)){updateBrushDeck();startOpening();}
});
window.addEventListener('pagehide',()=>{if(run)pause(true);});
window.addEventListener('focus',updateBrushDeck);
window.addEventListener('pageshow',updateBrushDeck);
window.addEventListener('storage',e=>{if(e.key===SLOT_KEY)updateBrushDeck();});
setInterval(()=>{if(!document.hidden&&app.dataset.view==='home')updateBrushDeck();},15000);
deck();startOpening();
const celAssetUrls={};
function loadCelAssets(){
 const celArt=window.PLAQUE_ART || {};
 for(const [id,prop] of Object.entries({launch:'--cel-launch',asteroid:'--cel-asteroid',hyper:'--cel-hyper',cargo:'--cel-cargo',robot:'--cel-robot',mothership:'--cel-mothership',hangar:'--cel-hangar',hero:'--cel-hero',hangarShip:'--cel-hangar-ship',expressions:'--cel-expressions',scout:'--cel-scout',bossSprite:'--cel-boss-sprite'})){
  const src=id==='launch'?'./pilot-cover.webp?v=helmet-poster1':celArt[id];
  if(!src||celAssetUrls[id]===src)continue;
  celAssetUrls[id]=src;
  const img=new Image();
  img.onload=()=>{app.style.setProperty(prop, 'url("' + img.src + '")');app.classList.add('art-'+id);};
  if(id==='launch')img.onerror=()=>{if(window.PLAQUE_ART?.launch){img.onerror=null;img.src=window.PLAQUE_ART.launch;}else delete celAssetUrls[id];};
  img.src=src;
 }
}
loadCelAssets();
$('cel-art-source')?.addEventListener('load',loadCelAssets,{once:true});
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
