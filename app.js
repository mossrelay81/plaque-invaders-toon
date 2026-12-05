'use strict';
const $ = (id) => document.getElementById(id);
const app = $('cabinet');
const pilots = [
 {id:'comet',name:'Comet Mk I',label:'Scarlet patrol',paint:'#eb574d',cost:0},
 {id:'mint',name:'Mint Vector',label:'Glacier squad',paint:'#4dcbbc',cost:25},
 {id:'sun',name:'Sunflare',label:'Solar rescue',paint:'#ffbc45',cost:55},
 {id:'violet',name:'Violet Ghost',label:'Night division',paint:'#a585ee',cost:90}
];
const cues = ['Your top left','Your top right','Your bottom right','Your bottom left'];
const surfaces = ['Outside surfaces','Inside surfaces','Chewing surfaces'];
const brushHints = ['Brush the outside to charge your shield.','Brush the inside to hold the shield.','Brush the chewing surfaces to power the counterattack.'];
const KEY = 'plaque-toon-v1';
const dateKey = (d = new Date()) => [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const yesterday = () => {const d=new Date();d.setDate(d.getDate()-1);return dateKey(d);};
let raw = {};
try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
const safeInt = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
let save = {gems:safeInt(raw.gems),total:safeInt(raw.total),streak:safeInt(raw.streak),
 last:typeof raw.last==='string'?raw.last:'',owned:Array.isArray(raw.owned)?['comet',...raw.owned.filter(id=>id!=='comet'&&pilots.some(p=>p.id===id))]:['comet'],
 craft:raw.craft, sound:raw.audioSet===true?raw.sound!==false:true, music:raw.audioSet===true?raw.music!==false:true, audioSet:true, motion:raw.motion===true,
 cargo:raw.cargo&&safeInt(raw.cargo.amount)>0?{amount:safeInt(raw.cargo.amount),bonus:raw.cargo.bonus===true}:null};
if (!save.owned.includes(save.craft)) save.craft='comet';
const persist = () => {try { localStorage.setItem(KEY,JSON.stringify(save)); } catch { $('notice').textContent='Progress can only be kept while this page is open.'; }};
const deck = () => {
 $('gems').textContent=save.gems;
 $('streak').textContent=save.last===dateKey() || save.last===yesterday()?save.streak:0;
 $('total').textContent=save.total;
 $('launch').textContent=save.cargo?'Open mission cargo':'Launch mission';
 const defined=pilots.find(p=>p.id===save.craft);
 app.style.setProperty('--paint',defined.paint);
 app.dataset.craft=defined.id;
};
let openingStarted=false;
const go = (view, focus) => {
 for (const section of document.querySelectorAll('.screen')) section.hidden=section.id!==view;
 app.dataset.view=view;
 if(view==='home'&&openingStarted&&save.music)score?.title();
 if(focus) $(focus).focus({preventScroll:true});
};
const mission=$('mission');
const score=window.PlaqueScore?.(status=>{app.dataset.audio=status;});
const playFx=(kind)=>score?.fx(kind);
const syncAudio=()=>{
 if($('music'))$('music').checked=save.music;
 if($('sound'))$('sound').checked=save.sound;
 if($('sound-toggle')){
  const audible=save.music||save.sound;
  $('sound-toggle').setAttribute('aria-label',audible?'Mute game audio':'Unmute game audio');
  $('sound-toggle').setAttribute('aria-pressed',String(!audible));
 }
 score?.configure(save.music,save.sound);
};
const unlock=()=>{if(save.sound||save.music)score?.unlock();};
const opening=()=>{
 const home=$('home');
 if(openingStarted&&$('title-play').getAttribute?.('aria-pressed')==='true'){
   openingStarted=false;score?.pause();$('title-play').setAttribute('aria-pressed','false');$('title-play').textContent='♪ Play opening';return;
 }
 openingStarted=true;
 // This button is the explicit iPhone audio gesture, even if the last run was muted.
 save.music=true;syncAudio();persist();unlock();score?.title();
 $('title-play').setAttribute('aria-pressed','true');$('title-play').textContent='Pause opening';
 home.classList.remove?.('feature-reel');
 void home.offsetWidth;
 home.classList.add('feature-reel');
};
$('title-play').onclick=opening;
const flight=window.PlaqueFlight?.($('flight-canvas'),mission,app,playFx);
const setMouth=(zone)=>{
 $('mouth')?.querySelectorAll?.('[data-mouth]').forEach((el,index)=>{el.classList.toggle('lit',index===zone);el.classList.toggle('finished',index<zone);});
};
let run=null, tickId=null;
const resetClock=()=>{clearInterval(tickId);tickId=null;};
function launch() {
 if(save.cargo){score?.pause();debrief(false);return;}
 unlock();score?.pause();
 run={mode:'count',until:performance.now()+5000,remain:0,paused:false,q:-1,surface:-1,digit:-1};
 delete mission.dataset.quarter;delete mission.dataset.final;
 mission.dataset.held='true';$('count').hidden=false;
 $('pause').disabled=false;$('abort').disabled=false;
 $('pause').textContent='Pause';$('pause').setAttribute('aria-pressed','false');
 $('timer').textContent='2:00';
 $('brush-charge').firstElementChild?.style.setProperty('width','0%');
 $('call-sign').textContent='GROUND CONTROL';$('cue').textContent='Get your brush ready';setMouth(-1);$('cue-detail').textContent='Launch in five seconds.';
 for(const el of $('quarters').children) el.className='';
 go('mission');
 flight?.start();
 resetClock();tickId=setInterval(tick,90);tick();
}
function tick() {
 if(!run||run.paused)return;
 const now=performance.now();
 let left=run.until-now;
 if(run.mode==='count'){
   if(left>0){const n=Math.ceil(left/1000);if(n!==run.digit){run.digit=n;$('count').textContent=n;playFx('count');}return;}
   run.mode='brush';run.until+=120000;left=run.until-now;
   $('count').hidden=true;mission.dataset.held='false';score?.begin();playFx('launch');
 }
 if(left<=0){
   resetClock();$('timer').textContent='0:00';$('cue').textContent='Brushing complete!';$('cue-detail').textContent='Watch the final shot.';$('call-sign').textContent='ALL FOUR QUARTERS COMPLETE';setMouth(4);
   for(const item of $('quarters').children)item.className='done';
   $('pause').disabled=true;$('abort').disabled=true;
   if(flight){
     let concluded=false;
     const done=()=>{if(concluded)return;concluded=true;clearTimeout(backstop);complete();};
     const backstop=setTimeout(done,1350);
     flight.finish(done);
   }else complete();
   return;
 }
 const seconds=Math.ceil(left/1000);
 $('timer').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 mission.dataset.final=String(seconds<=10);
 $('brush-charge').firstElementChild?.style.setProperty('width',String((120000-left)%30000/300)+'%');
 flight?.setProgress(Math.max(0,120000-left));
 const q=Math.min(3,Math.floor((120000-left)/30000));
 const surface=Math.min(2,Math.floor(((120000-left)%30000)/10000));
 if(q!==run.q){
   run.q=q;run.surface=-1;mission.dataset.quarter=String(q);score?.setPhase(q);setMouth(q);
   $('cue').textContent='Brush '+cues[q].charAt(0).toLowerCase()+cues[q].slice(1);
   [...$('quarters').children].forEach((el,i)=> {el.className=i<q?'done':i===q?'active':'';});
   $('quarters').setAttribute('aria-label','Brushing quarter '+(q+1)+' of 4');
   if(q>0)playFx('cue');
 }
 if(surface!==run.surface){
   run.surface=surface;
   $('call-sign').textContent='QUARTER '+(q+1)+' OF 4 · '+surfaces[surface].toUpperCase();
   $('cue-detail').textContent=brushHints[surface];
   mission.dataset.surface=String(surface);
 }

}
function pause(force) {
 if(!run || (force && run.paused))return;
 if(!run.paused) {run.remain=Math.max(0,run.until-performance.now());run.paused=true;}
 else {unlock();run.until=performance.now()+run.remain;run.paused=false;}
 $('pause').textContent=run.paused?'Resume':'Pause';
 $('pause').setAttribute('aria-pressed',String(run.paused));
 mission.dataset.held=String(run.paused||run.mode==='count');
 if(run.paused)score?.pause();else if(run.mode==='brush')score?.resume();
 if(!run.paused)tick();
}
function complete() {
 resetClock();run=null;flight?.stop();score?.pause();
 const today=dateKey();
 let bonus=false;
 if(save.last!==today) {
   save.streak=save.last===yesterday()?save.streak+1:1;
   bonus=save.streak%7===0;
   save.last=today;
 }
 save.total++;
 save.cargo={amount:10+(bonus?50:0),bonus};
 persist();
 playFx('win');
 debrief(false);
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
 const {amount,bonus}=save.cargo;
 save.gems+=amount;save.cargo=null;persist();deck();
 $('reward-text').textContent='+'+amount+' crystals';
 $('reward-detail').textContent=bonus?'Includes a seven-day streak bonus!':'Spend crystals on a new paint job in the hangar.';
 unlock();playFx('cargo');debrief(true);
}
function hangar(keepFocus) {
 $('hangar-gems').textContent=save.gems;
 const fleet=$('fleet');fleet.replaceChildren();
 for(const p of [pilots[1],pilots[3],pilots[0],pilots[2]]) {
   const owned=save.owned.includes(p.id),equipped=save.craft===p.id;
   const row=document.createElement('div');row.className='craft';row.dataset.ship=p.id;row.style.setProperty('--paint',p.paint);
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('aria-hidden','true');
   const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#fighter');icon.append(use);
   const painted=document.createElement('span');painted.className='cel-craft';painted.setAttribute('aria-hidden','true');
   const data=document.createElement('div'),name=document.createElement('strong'),label=document.createElement('small');
   name.textContent=p.name;label.textContent=p.label;data.append(name,label);
   const button=document.createElement('button');button.id='craft-'+p.id;button.className='secondary';
   button.textContent=equipped?'Equipped':owned?'Equip':p.cost+' crystals';
   button.setAttribute('aria-label',equipped?p.name+' equipped':owned?'Equip '+p.name:'Unlock '+p.name+' for '+p.cost+' crystals');
   button.setAttribute('aria-disabled',String(equipped||(!owned&&save.gems<p.cost)));
   button.addEventListener('click',()=>{if(equipped||(!owned&&save.gems<p.cost))return;if(!owned){save.gems-=p.cost;save.owned.push(p.id);}save.craft=p.id;persist();deck();$('notice').textContent=p.name+' equipped';hangar(button.id);});
   row.append(icon,painted,data,button);fleet.append(row);
 }
 go('hangar',keepFocus||'craft-'+save.craft);
}
$('launch').onclick=launch;
$('pause').onclick=()=>pause(false);
let resumeAfterDialog=false;
$('abort').onclick=()=>{if(!run)return;resumeAfterDialog=!run.paused;pause(true);$('confirm').returnValue='cancel';$('confirm').showModal();};
$('confirm').addEventListener('close',()=>{if($('confirm').returnValue==='end'){resetClock();run=null;flight?.stop();score?.pause();deck();go('home','launch');}else if(resumeAfterDialog && !document.hidden){pause(false);}resumeAfterDialog=false;});
$('claim').onclick=claim;
$('chest-art').onclick=claim;
$('debrief-home').onclick=()=>go('home','launch');
$('hangar-open').onclick=()=>{score?.pause();hangar();};
for(const el of document.querySelectorAll('[data-home]'))el.onclick=()=>{deck();go('home','launch');};
$('settings-open').onclick=()=>{score?.pause();go('settings','music');};
syncAudio();
$('music').onchange=e=>{save.music=e.currentTarget.checked;syncAudio();persist();unlock();};
$('sound').onchange=e=>{save.sound=e.currentTarget.checked;syncAudio();persist();unlock();if(save.sound)playFx('cue');};
$('sound-toggle').onclick=()=>{
 const next=!(save.music||save.sound);save.music=next;save.sound=next;syncAudio();persist();unlock();
};
$('motion').checked=save.motion;
$('motion').onchange=e=>{save.motion=e.currentTarget.checked;persist();app.classList.toggle('reduced',save.motion);};
app.classList.toggle('reduced',save.motion);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(run)pause(true);else score?.pause();}
 else if(!run&&openingStarted&&save.music&&app.dataset.view==='home')score?.title();
});
window.addEventListener('pagehide',()=>{if(run)pause(true);});
deck();
const celArt=window.PLAQUE_ART || {};
for(const [id,prop] of Object.entries({launch:'--cel-launch',asteroid:'--cel-asteroid',hyper:'--cel-hyper',cargo:'--cel-cargo',robot:'--cel-robot',mothership:'--cel-mothership',hangar:'--cel-hangar',hero:'--cel-hero',hangarShip:'--cel-hangar-ship',expressions:'--cel-expressions',scout:'--cel-scout',bossSprite:'--cel-boss-sprite'})){
 if(!celArt[id]) continue;
 const img = new Image();
 img.onload = () => {app.style.setProperty(prop, 'url("' + celArt[id] + '")');app.classList.add('art-'+id);};
 img.src=celArt[id];
}
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
