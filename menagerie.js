'use strict';
/* Daily pets are generated deterministically from UK calendar days, not page loads.
   A bounded display keeps the flight deck usable even after years away. */
(() => {
 const DAY=86400000, START='2026-12-24', COST=50, LIMIT=36;
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayOf=(now=new Date())=>{const p=Object.fromEntries(clock.formatToParts(now).map(({type,value})=>[type,value]));return p.year+'-'+p.month+'-'+p.day;};
 const dayNumber=day=>Date.parse(day+'T00:00:00Z')/DAY;
 const validDay=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(dayNumber(day))&&new Date(dayNumber(day)*DAY).toISOString().slice(0,10)===day;
 function state(day,lastClear='',tapCount=0,removed=0){
  const first=dayNumber(START),now=dayNumber(day);
  const last=validDay(lastClear)&&lastClear>=START?dayNumber(lastClear):first-1;
  const from=Math.max(first,last+1);
  const extra=Number.isSafeInteger(tapCount)&&tapCount>=0?tapCount:0;
  const gross=Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,now-from+1)+extra);
  const moved=Number.isSafeInteger(removed)&&removed>=0?Math.min(removed,gross):0;
  const count=gross-moved;
  return {count,from:Math.min(from,now+1)+moved,due:day>='2027-01-01'&&(!validDay(lastClear)||lastClear.slice(0,7)<day.slice(0,7))&&count>0,cost:COST};
 }
 const hasHats=day=>day.slice(5)==='12-24'||day.slice(5)==='12-25';
 const palettes=[['#83d9ad','#328b80','#d8ffd2'],['#c2a1ef','#7050a0','#f7dafa'],['#f2a073','#b54d63','#ffe3a3'],['#8dd7f5','#4774a8','#d6fcf7'],['#e7bf5e','#b6713b','#fff6b4'],['#e598c0','#9c498b','#ffd6e6'],['#b5e47c','#608b58','#e5ffc4'],['#56c3c6','#347185','#bafff4']];
 const bodies=['M12 46Q9 24 26 18Q37 6 48 18Q69 23 65 46Q64 58 39 59Q14 58 12 46Z','M14 45Q6 28 23 15L30 5 42 16 52 7Q72 29 63 48Q56 59 38 58Q14 56 14 45Z','M10 44Q8 29 19 24Q17 11 30 13Q42 4 50 17Q64 18 67 38Q77 51 60 54L50 58 39 54 29 59 18 53Q6 55 10 44Z','M20 18Q36 8 55 21Q73 42 59 53Q42 61 20 53Q0 38 20 18Z','M9 46Q12 35 20 32L16 10 31 22 43 14 59 7 56 29Q73 33 65 48Q58 58 39 58Q16 59 9 46Z','M15 50Q12 39 18 24Q23 11 37 13Q56 9 63 27Q72 49 60 55Q35 63 15 50Z','M13 41Q9 22 28 22Q39 6 49 22Q67 22 64 41Q72 55 56 57Q36 61 18 56Q8 53 13 41Z','M8 45Q9 29 20 24L26 9 38 19 51 9 57 23Q71 31 68 46Q62 57 39 57Q14 59 8 45Z'];
 const prefixes=['Gribble','Noodle','Wobble','Mochi','Bumble','Fizz','Spore','Zonk','Nibble','Puddle','Grom','Glitch'],suffixes=['','-pop','-squish',' Jr.','-blob','-bean','-munch','-oodle'];
 function petFor(dayIndex,seed=1){
  const i=Math.max(0,dayIndex-dayNumber(START));let rnd=(Math.imul(i+1,0x9e3779b1)^seed)>>>0;
  const roll=()=>{rnd=(rnd+0x6D2B79F5)>>>0;let t=rnd;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  const shape=Math.floor(roll()*8),palette=palettes[Math.floor(roll()*palettes.length)],scale=.57+roll()*.83,speed=4+roll()*8,delay=-roll()*11,x=5+roll()*87,y=13+roll()*60,kind=Math.floor(roll()*6);
  const [base,shade,light]=palette,body=bodies[shape],eyes=shape===2||shape===6?[38]:shape===5?[26,38,50]:[29,47],eyeSize=eyes.length===1?9:eyes.length===3?4.8:6;
  const name=prefixes[Math.floor(roll()*prefixes.length)]+suffixes[Math.floor(roll()*suffixes.length)];
  const accessories=[
   '<path d="M18 28Q8 30 4 43Q19 43 23 36M58 28Q70 28 74 41Q62 43 56 36" fill="'+shade+'" stroke="#28233f" stroke-width="2"/>',
   '<path d="M11 46Q2 40 7 30Q11 35 18 39M63 46Q75 37 71 30Q68 37 59 39" fill="'+light+'" stroke="#28233f" stroke-width="2"/>',
   '<path d="M24 19Q12 11 17 5L28 12M50 19Q65 9 59 4L48 12" fill="#f3c990" stroke="#28233f" stroke-width="2.3"/>',
   '<path d="M14 46Q38 52 53 47L57 54Q42 61 18 53Z" fill="#6ed2ec" stroke="#28233f" stroke-width="1.8"/><circle cx="39" cy="52" r="3" fill="#f5cf83"/>',
   '<path d="M9 20Q8 11 18 12L26 22M50 21Q62 10 68 15L66 27" fill="'+base+'" stroke="#28233f" stroke-width="2"/>',
   '<path d="M19 44Q9 52 12 61Q14 65 19 62L27 55M57 44Q70 53 65 60Q60 65 56 61L49 54" fill="'+shade+'" stroke="#28233f" stroke-width="2.3"/>'
  ];
  const art='<svg viewBox="0 0 76 70" aria-hidden="true" focusable="false" class="daily-pet-art"><defs><clipPath id="pet-shape-'+i+'"><path d="'+body+'"/></clipPath></defs><g stroke="#28233f" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+accessories[kind]+'<path d="M23 51q-10 5-8 10q5 3 15-3m17-1q11 8 16 2q1-5-8-8" fill="'+shade+'"/><path d="M34 22Q28 3 19 7M42 22Q50 2 60 10" fill="none"/><circle cx="19" cy="7" r="4" fill="'+light+'"/><circle cx="60" cy="10" r="4" fill="'+light+'"/><path d="'+body+'" fill="'+base+'"/><g clip-path="url(#pet-shape-'+i+')" stroke="none"><path d="M6 48Q34 62 69 36L76 73H0Z" fill="'+shade+'"/><path d="M14 36Q18 22 33 21Q38 21 35 25Q22 30 22 41Z" fill="'+light+'"/><circle cx="57" cy="25" r="3" fill="'+light+'"/><path d="M15 45Q34 55 60 44" stroke="'+light+'" stroke-opacity=".35" stroke-width="1.5" fill="none"/><path d="M29 24l4-4m3 5l3-4" stroke="'+light+'" stroke-width="1.4" stroke-linecap="round"/></g>'+eyes.map(x=>'<ellipse cx="'+x+'" cy="35" rx="'+eyeSize+'" ry="'+(eyeSize+2)+'" fill="#fff4da"/><ellipse cx="'+(x+1)+'" cy="36" rx="'+(eyeSize*.55)+'" ry="'+(eyeSize*.7)+'" fill="#30243c" stroke="none"/><circle cx="'+(x+2)+'" cy="33" r="1.6" fill="#fff" stroke="none"/>').join('')+'<path d="M32 48q6 6 12-1" fill="none" stroke-width="2.1"/><ellipse cx="21" cy="45" rx="4" ry="2" fill="#f5a0a2" stroke="none"/><ellipse cx="55" cy="45" rx="4" ry="2" fill="#f5a0a2" stroke="none"/></g></svg>';
  return {name,art,scale,speed,delay,x,y};
 }
 const math={dayOf,dayNumber,validDay,state,hasHats,petFor,LIMIT};
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports=math;return;}
 window.PlaqueMenagerie=math;
 const cabinet=document.getElementById('cabinet'),hangar=document.getElementById('hangar'),floor=hangar?.querySelector('.fluffy-spot');
 if(!cabinet||!floor)return;
 const panel=document.createElement('section');panel.className='daily-menagerie';panel.setAttribute('aria-label','The daily alien infestation');
 panel.innerHTML='<div class="daily-pet-heading"><b>ALIEN INFESTATION</b> <span class="daily-pet-count" aria-live="polite"></span></div><div class="daily-swarm" aria-label="New alien pets"></div><p class="daily-pest-status" role="status"></p><div class="daily-pest-actions"><button type="button" class="secondary daily-pest-clear">Call pest control · 50 ◆</button><button type="button" class="secondary daily-pest-cancel" hidden>Cancel</button></div><span class="sr daily-pet-live" aria-live="polite"></span>';
 // Mount only for Ben's separate extra-pet mode. Oscar has the original four.
 const count=panel.querySelector('.daily-pet-count'),swarm=panel.querySelector('.daily-swarm'),status=panel.querySelector('.daily-pest-status'),clear=panel.querySelector('.daily-pest-clear'),cancel=panel.querySelector('.daily-pest-cancel'),live=panel.querySelector('.daily-pet-live');
 let lastRender='',armed=false,pending=false,notice='',rendered=0;
 // Playing is cosmetic: retained tap totals belong to already collected pets.
 function reset(){armed=false;cancel.hidden=true;clear.textContent='Call pest control · 50 ◆';}
 function render(){
  const day=dayOf();cabinet.toggleAttribute('data-xmas-hats',hasHats(day));
  if(document.hidden||hangar.hidden)return;
  const saved=window.PlaqueMenagerieSave?.read();
  if(!saved?.cadet||saved.pilot!=='ben'){
   panel.hidden=true;panel.remove();swarm.innerHTML='';rendered=0;lastRender='';reset();return;
  }
  if(!panel.isConnected)floor.after(panel);
  panel.hidden=false;
  const current=state(day,saved.cleared,saved.taps,saved.removed),n=current.count,visible=Math.min(n,LIMIT);
  const key=(saved.pilot||'cadet')+':'+day+':'+saved.cleared+':'+saved.seed+':'+(saved.removed||0);
  count.textContent=n+' extra alien'+(n===1?'':'s')+' · '+(n+4)+' total';
  if(lastRender!==key||rendered>visible){lastRender=key;notice='';reset();swarm.innerHTML='';rendered=0;}
  const start=current.from;
  swarm.hidden=!n;
  if(rendered<visible){
   for(let j=rendered;j<visible;j++){const idx=start+j,p=petFor(idx,saved.seed||1),el=document.createElement('button');el.type='button';el.className='daily-pet';el.setAttribute('aria-label',p.name+', a roaming alien. Tap to play.');el.title=p.name;
    el.style.setProperty('--pos-x',p.x.toFixed(2)+'%');el.style.setProperty('--pos-y',p.y.toFixed(2)+'%');el.style.setProperty('--pet-delay',p.delay.toFixed(2)+'s');el.style.setProperty('--pet-speed',p.speed.toFixed(2)+'s');
    el.style.setProperty('--pet-size',p.scale.toFixed(2));
    el.innerHTML='<span class="daily-pet-shadow"></span><span class="daily-pet-body">'+p.art+'</span>';
    let playCount=0,resetPlay;
    el.addEventListener('click',e=>{
     if(hangar.hidden)return;e.stopPropagation();clearTimeout(resetPlay);
     const mood=(j+playCount++)%4,words=['Blip!','Grrup!','Prrr!','Wob-wob!'];
     el.classList.remove('pet-boing');void el.offsetWidth;el.classList.add('pet-boing');
     const phrase=p.name+' goes '+words[mood];live.textContent=phrase;
     hangar.dispatchEvent(new CustomEvent('fluffy-chirp',{detail:['alienA','alienB','alienC','alienB'][mood]}));
     resetPlay=setTimeout(()=>{el.classList.remove('pet-boing');if(live.textContent===phrase)live.textContent='';},700);
    });swarm.append(el);
   }
   rendered=visible;
  }
  let more=swarm.querySelector('.daily-pet-overflow');if(n>LIMIT){if(!more){more=document.createElement('span');more.className='daily-pet-overflow';swarm.append(more);}more.textContent='+'+(n-LIMIT)+' hiding in the vents!';}else more?.remove();
  clear.hidden=!current.due;
  clear.disabled=pending||saved.gems<COST;
  status.textContent=notice||(current.due?(saved.gems<COST?'Pest control is due! You need 50 crystals. The aliens can wait.':armed?'Confirm to safely relocate the extra aliens for exactly 50 crystals.':'Pest control is due! Relocate the extra aliens for 50 crystals.'):'One new alien every day. Tap any pet to play! Pest control opens on the 1st of each month.');
 }
 clear.addEventListener('click',async()=>{
  if(pending||hangar.hidden)return;
  if(!armed){armed=true;notice='';clear.textContent='Confirm · spend 50 ◆';cancel.hidden=false;render();return;}
  pending=true;clear.disabled=true;
  try{const result=await window.PlaqueMenagerieSave.clear();reset();lastRender='';render();notice=result.ok?'Pest control collected the extra aliens! Your four original pets stayed.':result.error;}catch{notice='Could not save. No crystals deducted.';}finally{pending=false;render();}
 });
 cancel.addEventListener('click',()=>{reset();notice='';render();});
 // The four original pets have their own original play and sound handlers in fluffy.js.
 new MutationObserver(()=>{if(hangar.hidden)reset();render();}).observe(hangar,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('storage',render);window.addEventListener('focus',render);window.addEventListener('pageshow',render);document.addEventListener('visibilitychange',render);window.setInterval(render,30000);render();
})();