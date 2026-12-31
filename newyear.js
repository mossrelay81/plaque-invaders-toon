'use strict';
// Cosmetic holiday overlay only. No persistent state, inventory, mission timer, or rewards are touched.
(() => {
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayOf=(now=new Date())=>{const p=Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,value]));return p.year+'-'+p.month+'-'+p.day;};
 const target=Date.parse('2027-01-01T00:00:00Z');
 const eventForDate=(now=new Date())=>dayOf(now)==='2026-12-31'?'eve':dayOf(now)==='2027-01-01'?'day':'';
 const countdown=(now=new Date())=>{const sec=Math.max(0,Math.ceil((target-Number(now))/1000));return [Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');};
 const math={dayOf,eventForDate,countdown};
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports=math;return;}
 window.PlaqueNewYear=math;
 const cabinet=document.getElementById('cabinet'),bay=document.querySelector('#hangar .paper'),debrief=document.querySelector('#debrief .paper');
 if(!cabinet||!bay||!debrief)return;
 // An actual visible timer, deliberately not a live region (no 1-second speech).
 const sign=document.createElement('section');sign.className='newyear-sign';sign.hidden=true;sign.setAttribute('aria-label','New Year celebration');
 sign.innerHTML='<strong class="newyear-title"></strong><span class="newyear-clock" role="timer" aria-live="off" hidden></span><span class="newyear-copy"></span><span class="newyear-days"></span><div class="newyear-icons" aria-hidden="true"></div>';
 bay.querySelector('h2').after(sign);
 const accolade=document.createElement('div');accolade.className='newyear-accolade';accolade.hidden=true;accolade.setAttribute('aria-label','Seasonal congratulations');debrief.querySelector('h2').after(accolade);
 const finale=document.createElement('div');finale.className='newyear-story-finale';finale.setAttribute('aria-hidden','true');finale.innerHTML='<div class="ny-film-debris"></div><div class="ny-film-signal"></div><div class="ny-film-title">THE MOTHERSHIP<br><b>DEFEATED FOR THE FINAL TIME</b></div><div class="ny-film-cliffhanger"><b>INCOMING SIGNAL…</b><span>Tomorrow: FIRST LIGHT 2027</span></div>';document.querySelector('#mission .flight-stage')?.append(finale);
 const swan='<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M5 24Q17 29 42 25M9 28Q27 32 43 28" fill="none" stroke="#6ed7ee" stroke-width="1.7" stroke-linecap="round"/><path d="M8 21Q7 14 16 15Q21 21 26 15Q19 9 25 5Q31 1 37 6L36 9H32Q30 7 29 10Q28 13 35 16Q44 19 37 23Q26 29 9 24Z" fill="#fff8e9" stroke="#725d96" stroke-width="1.4"/><path d="M11 19Q17 27 28 21" fill="none" stroke="#d0b8e6" stroke-width="1.5"/><circle cx="34" cy="6.5" r="1" fill="#392640"/><path d="M37 7l5 2-6 1" fill="#ffd47b"/></svg>';
 const milk='<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M12 12V10Q12 3 24 3T36 10v2" fill="none" stroke="#ffdc91" stroke-width="2"/><path d="M8 12h32l-5 16H13Z" fill="#b2ace0" stroke="#5e477e" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="24" cy="12" rx="16" ry="5" fill="#fff8ea" stroke="#5e477e" stroke-width="1.7"/><path d="M17 19l2 6m11-6-2 6" fill="none" stroke="#eee9ff" stroke-width="2"/><path d="M39 4v7m-3-3h6" stroke="#ffdc91" stroke-width="1.7"/></svg>';
 let previous=null;
 function refresh(now=new Date()){
  const event=eventForDate(now);
  if(event!==previous){
   previous=event; sign.hidden=!event;accolade.hidden=!event;
   if(!event){delete cabinet.dataset.plaqueNewYear;return;}
   cabinet.dataset.plaqueNewYear=event;
   sign.querySelector('.newyear-title').textContent=event==='eve'?'MIDNIGHT MISSION · NEW YEAR’S EVE':'HAPPY NEW YEAR 2027 · FIRST LIGHT';
   sign.querySelector('.newyear-copy').textContent=event==='eve'?'The final mission against the Mothership. UK midnight countdown; no need to stay up, pilot!':'CHAPTER 02 · The Chronostar has stolen the dawn. Fly through new star sectors and bring the light back with your brush!';
   sign.querySelector('.newyear-days').textContent=event==='eve'?'Day 7 of Christmas · Seven swans a-swimming':'Day 8 of Christmas · Eight maids a-milking';
   sign.querySelector('.newyear-icons').innerHTML=Array.from({length:event==='eve'?7:8},()=>event==='eve'?swan:milk).join('');
   sign.querySelector('.newyear-clock').hidden=event!=='eve';
   accolade.textContent=event==='eve'?'MOTHERSHIP DEFEATED FOR THE FINAL TIME! ✦ A strange new signal waits beyond the stars. First Light, tomorrow…':'FIRST LIGHT 2027 ✦ A golden star salute for your brush!';
  }
  if(event==='eve')sign.querySelector('.newyear-clock').textContent=countdown(now);
 }
 const tick=()=>refresh();window.addEventListener('pageshow',tick);window.addEventListener('focus',tick);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});setInterval(tick,1000);tick();
})();
