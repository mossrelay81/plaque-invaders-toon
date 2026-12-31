'use strict';
// Cosmetic holiday overlay only. No persistent state, inventory, mission timer, or rewards are touched.
(() => {
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayOf=(now=new Date())=>{const p=Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,value]));return p.year+'-'+p.month+'-'+p.day;};
 const target=Date.parse('2027-01-01T00:00:00Z');
 const chapterForDate=(now=new Date())=>dayOf(now)>='2027-01-01'?2:1;
 const eventForDate=(now=new Date())=>dayOf(now)==='2026-12-31'?'eve':dayOf(now)==='2027-01-01'?'day':'';
 const countdown=(now=new Date())=>{const sec=Math.max(0,Math.ceil((target-Number(now))/1000));return [Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');};
 const math={dayOf,eventForDate,countdown,chapterForDate};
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
 const swan='<img src="./painted-fx/swan.webp" alt="" aria-hidden="true">';
 const milk='<img src="./painted-fx/milk.webp" alt="" aria-hidden="true">';
 let previous=null,previousChapter=null;
 function refresh(now=new Date()){
  const event=eventForDate(now),chapter=chapterForDate(now);
  if(chapter!==previousChapter){
   previousChapter=chapter;cabinet.dataset.plaqueChapter=String(chapter);
   if(chapter===2){
    const heading=document.getElementById('episode-title'),copy=document.querySelector('.episode-copy');
    if(heading)heading.innerHTML='First Light<br>2027';
    if(copy){const kicker=copy.querySelector('.episode-kicker'),lines=copy.querySelectorAll('p:not(.episode-kicker)');if(kicker)kicker.textContent='MISSION FILE // 02';if(lines[0])lines[0].textContent='The Mothership has fallen. But a new signal has arrived from the edge of the galaxy: the Chronostar Dreadnought has stolen the dawn.';if(lines[1])lines[1].textContent='Pilot, fly into the First Light sectors. Your ship, your crew and all your upgrades are ready. Bring the light back with your brush!';}
    const channel=document.querySelector('.episode-channel');if(channel)channel.textContent='CH 02';
   }
  }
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
