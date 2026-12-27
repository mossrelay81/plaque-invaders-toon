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
 /* Twelve little collectible aliens, sampled deterministically without replacement.
    Their colours and routes are cosmetic: all existing collection counts stay intact. */
 const species=['Twinklewing','Pebble','Tippytoe','Sea Noodle','Bubbly','Wiggleworm','Moonbug','Night Puff','Sprocket','Puddlehop','Crabby','Starbean'];
 // Head anchors, retained for the Christmas Eve/Day Santa hats.
 const hats=Array.from({length:12},()=>[28,-8,52]);
 const names=['Gribble','Noodle','Wobble','Mochi','Bumble','Fizz','Spore','Zonk','Nibble','Puddle','Grom','Glitch','Skratch','Ooze','Rattle','Chomp'];
 function random(seed){let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function petFor(dayIndex,seed=1){
  const i=Math.max(0,dayIndex-dayNumber(START)),roll=random(Math.imul(i+1,0x9e3779b1)^seed),shuffle=random(seed),order=Array.from({length:12},(_,j)=>j);
  for(let j=order.length-1;j>0;j--){const k=Math.floor(shuffle()*(j+1));[order[j],order[k]]=[order[k],order[j]];}
  const type=order[i%12],variant=Math.floor(i/12),hue=variant===0?Math.round((roll()-.5)*24):((variant*61+type*7)%170)-85,scale=.67+roll()*.87,stretch=.86+roll()*.28,speed=5+roll()*10,delay=-roll()*13;
  const route=type===0||type===7?'fly':type===2||type===5||type===1?'climb':type===6||type===8?'perch':'floor',side=roll()<.5?-1:1;
  const x=route==='climb'?(side<0?9:91):route==='perch'?34+roll()*32:route==='fly'?17+roll()*66:14+roll()*72;
  const y=route==='climb'?65:route==='perch'?49:route==='fly'?32:83;
  const endX=route==='climb'?(side<0?19:81):route==='perch'?x+side*14:route==='fly'?Math.max(15,Math.min(85,x+side*28)):Math.max(12,Math.min(88,x+side*32));
  const endY=route==='climb'?19+roll()*24:route==='perch'?35+roll()*13:route==='fly'?14+roll()*50:66+roll()*20;
  const name=names[Math.floor(roll()*names.length)]+' · '+species[type],hat=hats[type];
  return {name,type,scale,stretch,speed,delay,x,y,endX,endY,route,hue,brightness:.91+roll()*.20,hat,variant};
 }
 // Each creature has a hand-drawn silhouette, huge glossy eyes, rosy cheeks and
 // a tiny smile. These scalable cels are intentionally friendly, not battle enemies.
 const palettes=[
 ['#abd4ff','#6c8fce','#e2f8ff','#f6b8db'],['#b1eb91','#62a681','#e6ffd1','#f4b2c5'],
 ['#d0aeff','#9d77d6','#f4dcff','#ffafd4'],['#70dcca','#4596b0','#c8ffef','#f9df8e'],
 ['#ffbcd9','#d97ca9','#fff1e3','#ffce8e'],['#ffc479','#e28a61','#fff3c5','#f9bad7'],
 ['#b6e8ec','#5da9c6','#ecffff','#d3a6f6'],['#c6a8ee','#8065bf','#f4e7ff','#ffa5b8'],
 ['#b8caed','#7392bd','#edf8ff','#ffcb81'],['#9edbd2','#5e9b91','#edffe0','#ffc1ab'],
 ['#f4a4a0','#c96a80','#fee9ce','#fed279'],['#ffe296','#daa452','#fffbd3','#f6b4ca']
 ];
 function cuteArt(type){
  const [body,shade,light,blush]=palettes[type%12];
  const edge='#29304d',eye='#29304d';
  const g='<g stroke="'+edge+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
  const features=[
   '<path d="M24 32Q2 17 7 7Q22 8 30 28M52 32Q74 17 69 7Q54 8 46 28" fill="'+shade+'"/><path d="M19 21L12 13M57 21L64 13" stroke="'+light+'" stroke-width="2.8" fill="none"/>',
   '<path d="M21 28Q11 20 13 9Q24 5 30 26M54 28Q65 20 62 9Q51 5 45 26" fill="'+shade+'"/><path d="M22 13L25 21M54 13L51 21" stroke="'+light+'" stroke-width="3" fill="none"/>',
   '<path d="M11 37L3 29M12 44L3 47M64 37L73 29M64 44L73 47" stroke="'+shade+'" stroke-width="5" fill="none"/><path d="M19 26Q21 7 30 12M57 26Q55 7 46 12" fill="none"/><circle cx="29" cy="11" r="4" fill="'+light+'"/><circle cx="47" cy="11" r="4" fill="'+light+'"/>',
   '<path d="M15 43Q4 47 7 55Q14 59 23 49M61 43Q72 47 69 55Q62 59 53 49" fill="'+shade+'"/><path d="M24 26Q20 9 27 5Q35 8 33 22M43 22Q41 8 49 5Q56 9 52 26" fill="'+body+'"/>',
   '<path d="M13 43Q6 49 12 57Q18 61 24 50M29 51Q24 62 33 63Q40 61 39 52M43 52Q43 63 51 62Q58 60 53 50M58 47Q66 57 72 51Q73 46 63 43" fill="'+shade+'"/><path d="M37 22Q28 10 39 5Q50 11 41 22" fill="'+light+'"/>',
   '<path d="M18 42Q4 34 3 43Q2 54 20 53M59 42Q69 35 73 43Q75 52 57 54" fill="'+shade+'"/><path d="M22 25L18 17M54 25L58 17" fill="none"/><circle cx="18" cy="16" r="4" fill="'+light+'"/><circle cx="58" cy="16" r="4" fill="'+light+'"/>',
   '<path d="M23 26Q13 14 4 17Q8 33 23 35M53 26Q63 14 72 17Q68 33 53 35" fill="'+shade+'"/><path d="M37 24Q36 10 38 7" fill="none"/><circle cx="38" cy="7" r="6" fill="'+light+'"/>',
   '<path d="M17 29Q6 23 4 11L22 17L26 27M59 29Q70 23 72 11L54 17L50 27" fill="'+shade+'"/><path d="M13 37Q5 37 2 48L14 46L23 52M63 37Q71 37 74 48L62 46L53 52" fill="'+shade+'"/>',
   '<path d="M37 23V10" fill="none"/><circle cx="37" cy="8" r="5" fill="'+blush+'"/><path d="M15 32L6 29L4 43L16 44M61 32L70 29L72 43L60 44" fill="'+shade+'"/><path d="M31 52L30 59H19L20 53M45 52L46 59H57L56 53" fill="'+shade+'"/>',
   '<path d="M21 28Q12 16 21 10Q31 7 34 25M42 25Q45 7 55 10Q64 16 55 28" fill="'+shade+'"/><path d="M27 12L29 20M49 12L47 20" stroke="'+light+'" fill="none"/><path d="M20 53L10 57L25 61L33 55M56 53L66 57L51 61L43 55" fill="'+shade+'"/>',
   '<path d="M20 36Q9 32 7 23Q-1 24 3 34Q9 42 22 43M56 36Q67 32 69 23Q77 24 73 34Q67 42 54 43" fill="'+shade+'"/><path d="M24 24Q25 14 30 9M52 24Q51 14 46 9" fill="none"/><circle cx="30" cy="9" r="4" fill="'+body+'"/><circle cx="46" cy="9" r="4" fill="'+body+'"/>',
   '<path d="M22 29Q11 20 16 10Q25 8 31 25M54 29Q65 20 60 10Q51 8 45 25" fill="'+shade+'"/><path d="M38 22L40 14L46 16L42 9L45 4L38 7L32 3L33 10L27 15L35 15Z" fill="'+light+'"/>'
  ];
  const feet=type===4||type===8||type===9?'':'<ellipse cx="24" cy="54" rx="9" ry="5" fill="'+shade+'"/><ellipse cx="52" cy="54" rx="9" ry="5" fill="'+shade+'"/>';
  const torso=type===8?'<rect x="13" y="20" width="50" height="36" rx="16" fill="'+body+'"/>':'<path d="M12 45Q11 22 30 20Q38 16 46 20Q65 22 64 45Q65 57 38 57Q11 57 12 45Z" fill="'+body+'"/>';
  const shine='<path d="M18 39Q20 27 30 25" stroke="'+light+'" stroke-width="4.2" fill="none" opacity=".9"/><path d="M19 48Q38 61 59 47" stroke="'+shade+'" stroke-width="4" fill="none" opacity=".62"/>';
  const pupils=type===4?'<ellipse cx="38" cy="36" rx="12" ry="12" fill="#fffaf2"/><ellipse cx="40" cy="37" rx="6" ry="7" fill="'+eye+'"/><circle cx="42" cy="34" r="2.4" fill="#fff"/>':'<ellipse cx="29" cy="35" rx="8" ry="10" fill="#fffaf2"/><ellipse cx="47" cy="35" rx="8" ry="10" fill="#fffaf2"/><ellipse cx="31" cy="36" rx="4.6" ry="6.4" fill="'+eye+'"/><ellipse cx="45" cy="36" rx="4.6" ry="6.4" fill="'+eye+'"/><circle cx="32" cy="33" r="2.1" fill="#fff"/><circle cx="46" cy="33" r="2.1" fill="#fff"/>';
  return '<svg class="daily-pet-art cute-alien-art" viewBox="0 0 76 66" aria-hidden="true" focusable="false">'+g+features[type]+feet+torso+shine+'</g><g>'+pupils+'<ellipse cx="20" cy="44" rx="4" ry="2" fill="'+blush+'"/><ellipse cx="56" cy="44" rx="4" ry="2" fill="'+blush+'"/><path d="M32 46Q38 53 44 46" stroke="'+edge+'" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></svg>';
 }
 const math={dayOf,dayNumber,validDay,state,hasHats,petFor,cuteArt,LIMIT};
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports=math;return;}
 window.PlaqueMenagerie=math;
 const cabinet=document.getElementById('cabinet'),hangar=document.getElementById('hangar'),floor=hangar?.querySelector('.fluffy-spot'),fleet=document.getElementById('fleet');
 if(!cabinet||!floor||!fleet)return;
 const paper=hangar.querySelector('.paper'),swarm=document.createElement('div');swarm.className='daily-swarm';swarm.setAttribute('aria-label','Roaming Hangar creatures');floor.append(swarm);
 const strip=document.createElement('div');strip.className='daily-pest-strip';strip.innerHTML='<span class="daily-pet-count" aria-live="polite"></span><span class="daily-pest-status" role="status"></span><div class="daily-pest-actions"><button type="button" class="secondary daily-pest-clear">Call pest control · 50 ◆</button><button type="button" class="secondary daily-pest-cancel" hidden>Cancel</button></div><span class="sr daily-pet-live" aria-live="polite"></span>';
 fleet.after(strip);
 const count=strip.querySelector('.daily-pet-count'),status=strip.querySelector('.daily-pest-status'),clear=strip.querySelector('.daily-pest-clear'),cancel=strip.querySelector('.daily-pest-cancel'),live=strip.querySelector('.daily-pet-live');
 let lastRender='',armed=false,pending=false,notice='',rendered=0,raf=0;
 function position(){
  raf=0;if(hangar.hidden)return;
  const frame=fleet.getBoundingClientRect(),p=paper.getBoundingClientRect(),stages=[...fleet.querySelectorAll('.fighter-stage')];
  const stage=stages.reduce((a,b)=>{const d=e=>Math.abs(e.getBoundingClientRect().left-frame.left);return !a||d(b)<d(a)?b:a;},null);
  if(!stage){floor.style.visibility='hidden';return;}floor.style.visibility='visible';
  const r=stage.getBoundingClientRect();
  if(r.width<1||r.height<1)return;
  floor.style.setProperty('--scene-w',r.width+'px');floor.style.setProperty('--scene-h',r.height+'px');
  floor.style.left=(r.left-p.left)+'px';floor.style.top=(r.top-p.top)+'px';floor.style.width=r.width+'px';floor.style.height=r.height+'px';
 }
 function requestPosition(){if(!raf)raf=requestAnimationFrame(position);}
 fleet.addEventListener('scroll',requestPosition,{passive:true});window.addEventListener('resize',requestPosition);
 if(typeof ResizeObserver==='function')new ResizeObserver(requestPosition).observe(fleet);
 new MutationObserver(requestPosition).observe(fleet,{childList:true});
 // Playing is entirely cosmetic: never write to the saved pet collection.
 function reset(){armed=false;cancel.hidden=true;clear.textContent='Call pest control · 50 ◆';}
 function render(){
  const day=dayOf();cabinet.toggleAttribute('data-xmas-hats',hasHats(day));
  if(document.hidden||hangar.hidden)return;
  requestPosition();
  const saved=window.PlaqueMenagerieSave?.read();
  strip.hidden=!saved?.cadet;swarm.hidden=!saved?.cadet;
  if(!saved?.cadet)return;
  const current=state(day,saved.cleared,saved.taps,saved.removed),n=current.count,visible=Math.min(n,LIMIT);
  const key=(saved.pilot||'cadet')+':'+day+':'+saved.cleared+':'+saved.seed+':'+(saved.removed||0);
  count.textContent=(n+4)+' aliens in the Hangar'+(n>LIMIT?' · '+(n-LIMIT)+' hiding in the vents':'');
  if(lastRender!==key||rendered>visible){lastRender=key;notice='';reset();swarm.innerHTML='';rendered=0;}
  if(rendered<visible){
   for(let j=rendered;j<visible;j++){
    const p=petFor(current.from+j,saved.seed||1),el=document.createElement('button');el.type='button';el.className='daily-pet';el.dataset.route=p.route;el.setAttribute('aria-label',p.name+', cute Hangar alien. Tap to play.');el.title=p.name;
    for(const [k,v] of Object.entries({'--pos-x':p.x+'%','--pos-y':p.y+'%','--end-x':p.endX+'%','--end-y':p.endY+'%','--pet-delay':p.delay+'s','--pet-speed':p.speed+'s','--pet-size':p.scale,'--pet-stretch':p.stretch}))el.style.setProperty(k,v);
    el.style.setProperty('--pet-hue',Math.round(p.hue*.4)+'deg');
    el.innerHTML='<span class="daily-pet-shadow"></span><span class="daily-pet-body">'+cuteArt(p.type)+'<span class="alien-head-hat"></span></span><span class="daily-pet-bubble" aria-hidden="true"></span>';
    const bubble=el.querySelector('.daily-pet-bubble');
    let playCount=0,resetPlay;
    el.addEventListener('click',e=>{
     if(hangar.hidden)return;e.stopPropagation();clearTimeout(resetPlay);
     const n=(p.type+playCount++)%6;
     const sounds=['Bip-bip!','Brrr-up!','Prrriiip!','Wreeble!','Boink!','Blub-blub!'];
     el.classList.remove('pet-boing');void el.offsetWidth;el.classList.add('pet-boing');
     el.dataset.play=['hop','wiggle','hop','spin','hop','wiggle'][n];
     bubble.textContent=sounds[n];live.textContent=p.name+' squeaks '+sounds[n];
     hangar.dispatchEvent(new CustomEvent('fluffy-chirp',{detail:['alienC','alienB','alienA'][n%3]}));
     resetPlay=setTimeout(()=>{el.classList.remove('pet-boing');delete el.dataset.play;bubble.textContent='';},850);
    });swarm.append(el);
   }rendered=visible;
  }
  swarm.hidden=!n;
  clear.hidden=!current.due;clear.disabled=pending||saved.gems<COST;
  status.textContent=notice||(current.due?(saved.gems<COST?'Pest control is due (50 crystals). The creatures can wait.':armed?'Confirm: relocate all extra aliens for 50 crystals.':'Pest control is due!'):'One new little alien each day. Tap to play!');
 }
 clear.addEventListener('click',async()=>{
  if(pending||hangar.hidden)return;
  if(!armed){armed=true;notice='';clear.textContent='Confirm · spend 50 ◆';cancel.hidden=false;render();return;}
  pending=true;clear.disabled=true;
  try{const result=await window.PlaqueMenagerieSave.clear();reset();lastRender='';render();notice=result.ok?'Extra creatures relocated. The original four stayed!':result.error;}catch{notice='Could not save. No crystals deducted.';}finally{pending=false;render();}
 });
 cancel.addEventListener('click',()=>{reset();notice='';render();});
 // The original four already have their own playful, sound-enabled tap handlers in fluffy.js.
 new MutationObserver(()=>{if(hangar.hidden)reset();render();}).observe(hangar,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('storage',render);window.addEventListener('focus',render);window.addEventListener('pageshow',render);document.addEventListener('visibilitychange',render);window.setInterval(render,30000);render();
})();