'use strict';
const $ = (id) => document.getElementById(id);
const app = $('cabinet');
const pilots = [
 {id:'comet',name:'Comet Mk I',label:'Scarlet patrol',paint:'#eb574d',cost:0},
 {id:'mint',name:'Mint Vector',label:'Glacier squad',paint:'#4dcbbc',cost:25},
 {id:'sun',name:'Sunflare',label:'Solar rescue',paint:'#ffbc45',cost:55},
 {id:'violet',name:'Violet Ghost',label:'Night division',paint:'#a585ee',cost:90}
];
const cues = [
 ['Outside, top teeth','Little circles all along the outside.'],
 ['Outside, bottom teeth','Follow the curve of your lower teeth.'],
 ['Inside surfaces','Brush behind your top and bottom teeth.'],
 ['Chewing surfaces','Brush the tops of the back teeth. Finish strong!']
];
const KEY = 'plaque-toon-v1';
const dateKey = (d = new Date()) => [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const yesterday = () => {const d=new Date();d.setDate(d.getDate()-1);return dateKey(d);};
let raw = {};
try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
const safeInt = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
let save = {gems:safeInt(raw.gems),total:safeInt(raw.total),streak:safeInt(raw.streak),
 last:typeof raw.last==='string'?raw.last:'',owned:Array.isArray(raw.owned)?['comet',...raw.owned.filter(id=>id!=='comet'&&pilots.some(p=>p.id===id))]:['comet'],
 craft:raw.craft, sound:raw.sound===true, motion:raw.motion===true,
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
const go = (view, focus) => {
 for (const section of document.querySelectorAll('.screen')) section.hidden=section.id!==view;
 app.dataset.view=view;
 if(focus) $(focus).focus({preventScroll:true});
};
let audio;
const unlock = () => {if(!save.sound)return;try {const C=window.AudioContext||window.webkitAudioContext;if(C) {audio ||= new C();if(audio.state!=='running')audio.resume().catch(()=>{});}}catch{}};
const tone = (hz=510, delay=0, length=.13) => {
 if(!save.sound||!audio||audio.state!=='running')return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.095,t+.022);g.gain.exponentialRampToValueAtTime(.001,t+length);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+length);
};
const mission=$('mission');
const flight = window.PlaqueFlight?.($('flight-canvas'), mission, app);
let run=null, tickId=null;
const resetClock=()=>{clearInterval(tickId);tickId=null;};
function launch() {
 if(save.cargo){debrief(false);return;}
 unlock();
 run={mode:'count',until:performance.now()+5000,remain:0,paused:false,q:-1,digit:-1};
 delete mission.dataset.quarter;delete mission.dataset.final;
 mission.dataset.held='true';$('count').hidden=false;
 $('pause').textContent='Pause';$('pause').setAttribute('aria-pressed','false');
 $('timer').textContent='2:00';
 $('call-sign').textContent='GROUND CONTROL';$('cue').textContent='Grab your toothbrush';$('cue-detail').textContent='Launch in five seconds.';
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
   if(left>0){const n=Math.ceil(left/1000);if(n!==run.digit){run.digit=n;$('count').textContent=n;tone(405);}return;}
   run.mode='brush';run.until+=120000;left=run.until-now;
   $('count').hidden=true;mission.dataset.held='false';tone(740);
 }
 if(left<=0){complete();return;}
 const seconds=Math.ceil(left/1000);
 $('timer').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 mission.dataset.final=String(seconds<=10);
 flight?.setProgress(Math.max(0,120000-left));
 const q=Math.min(3,Math.floor((120000-left)/30000));
 if(q!==run.q){
   run.q=q;mission.dataset.quarter=String(q);
   $('call-sign').textContent=q===3?'MOTHERSHIP IN RANGE':'BRUSH ZONE '+(q+1)+' / 4';
   $('cue').textContent=cues[q][0];$('cue-detail').textContent=cues[q][1];
   [...$('quarters').children].forEach((el,i)=> {el.className=i<q?'done':i===q?'active':'';});
   $('quarters').setAttribute('aria-label','Brushing zone '+(q+1)+' of 4');
   if(q>0){tone(q===3?360:560);tone(q===3?520:685,.14);}
 }
 if(q===3)$('boss-bar').style.width=(100*left/30000)+'%';
}
function pause(force) {
 if(!run || (force && run.paused))return;
 if(!run.paused) {run.remain=Math.max(0,run.until-performance.now());run.paused=true;}
 else {unlock();run.until=performance.now()+run.remain;run.paused=false;}
 $('pause').textContent=run.paused?'Resume':'Pause';
 $('pause').setAttribute('aria-pressed',String(run.paused));
 mission.dataset.held=String(run.paused||run.mode==='count');
 if(!run.paused)tick();
}
function complete() {
 resetClock();run=null;flight?.stop();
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
 tone(450);tone(595,.13);tone(805,.26);
 debrief(false);
}
function debrief(opened) {
 $('claim').hidden=opened;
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
 unlock();tone(590);tone(885,.12);debrief(true);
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
$('confirm').addEventListener('close',()=>{if($('confirm').returnValue==='end'){resetClock();run=null;flight?.stop();deck();go('home','launch');}else if(resumeAfterDialog && !document.hidden){pause(false);}resumeAfterDialog=false;});
$('claim').onclick=claim;
$('debrief-home').onclick=()=>go('home','launch');
$('hangar-open').onclick=()=>hangar();
for(const el of document.querySelectorAll('[data-home]'))el.onclick=()=>{deck();go('home','launch');};
$('settings-open').onclick=()=>go('settings','sound');
$('sound').checked=save.sound;
$('sound').onchange=e=>{save.sound=e.currentTarget.checked;persist();unlock();if(save.sound)tone(570,.17);};
$('motion').checked=save.motion;
$('motion').onchange=e=>{save.motion=e.currentTarget.checked;persist();app.classList.toggle('reduced',save.motion);};
app.classList.toggle('reduced',save.motion);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)pause(true);});
window.addEventListener('pagehide',()=>{if(run)pause(true);});
deck();
const celArt=window.PLAQUE_ART || {};
for(const [id,prop] of Object.entries({launch:'--cel-launch',asteroid:'--cel-asteroid',mothership:'--cel-mothership',hangar:'--cel-hangar',hero:'--cel-hero',hangarShip:'--cel-hangar-ship',scout:'--cel-scout',bossSprite:'--cel-boss-sprite'})){
 if(!celArt[id]) continue;
 const img = new Image();
 img.onload = () => {app.style.setProperty(prop, 'url("' + celArt[id] + '")');app.classList.add('art-'+id);};
 img.src=celArt[id];
}
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
