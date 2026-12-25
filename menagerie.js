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
 /* The twelve original painted archetypes are sampled without replacement within
    each cycle. Random colour grading, proportions and movement are reproducible. */
 const species=['Moth-drake','Spineback','Vault spider','Sable otter','Lamp squid','Razor centipede','Lantern mantis','Vesper bat','Scrap scavenger','Gillrunner','Meteor crab','Four-eye vole'];
 // Head anchors: left, top, width as percentages of a 270-square atlas cell.
 const hats=[[57,13,29],[9,5,34],[24,23,30],[16,0,37],[24,0,39],[16,44,24],[22,0,31],[43,8,31],[48,-5,34],[12,10,35],[28,-2,39],[15,10,34]];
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
 const math={dayOf,dayNumber,validDay,state,hasHats,petFor,LIMIT};
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports=math;return;}
 window.PlaqueMenagerie=math;
 const cabinet=document.getElementById('cabinet'),hangar=document.getElementById('hangar'),floor=hangar?.querySelector('.fluffy-spot'),fleet=document.getElementById('fleet');
 if(!cabinet||!floor||!fleet)return;
 const paper=hangar.querySelector('.paper'),swarm=document.createElement('div');swarm.className='daily-swarm';swarm.setAttribute('aria-label','Roaming Hangar creatures');floor.append(swarm);
 const strip=document.createElement('div');strip.className='daily-pest-strip';strip.innerHTML='<span class="daily-pet-count" aria-live="polite"></span><span class="daily-pest-status" role="status"></span><div class="daily-pest-actions"><button type="button" class="secondary daily-pest-clear">Call pest control · 50 ◆</button><button type="button" class="secondary daily-pest-cancel" hidden>Cancel</button></div><span class="sr daily-pet-live" aria-live="polite"></span>';
 fleet.after(strip);
 const count=strip.querySelector('.daily-pet-count'),status=strip.querySelector('.daily-pest-status'),clear=strip.querySelector('.daily-pest-clear'),cancel=strip.querySelector('.daily-pest-cancel'),live=strip.querySelector('.daily-pet-live');
 const configureArt=(el,type,hue=0,brightness=1)=>{
  const h=hats[type];el.style.setProperty('--atlas-x',((type%4)*100/3)+'%');el.style.setProperty('--atlas-y',(Math.floor(type/4)*50)+'%');el.style.setProperty('--alien-hue',hue+'deg');el.style.setProperty('--alien-brightness',brightness);
  el.style.setProperty('--hat-left',h[0]+'%');el.style.setProperty('--hat-top',h[1]+'%');el.style.setProperty('--hat-width',h[2]+'%');
 };
 // Retain the original four names, Fluffy's original animation, and established
 // click reactions. Replace the three flat SVG appearances with polished cels.
 for(const [key,type] of [['sprout',9],['bloop',4],['zip',11]]){
  const pose=floor.querySelector('[data-alien="'+key+'"] .fluffy-pose');if(!pose)continue;
  const art=document.createElement('span');art.className='painted-original-pet';configureArt(art,type);art.innerHTML='<span class="alien-atlas-image"></span><span class="alien-head-hat"></span>';pose.append(art);pose.classList.add('painted-pet');
 }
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
 async function multiply(){try{const result=await window.PlaqueMenagerieSave?.add();if(result?.ok){notice='POP! Another creature appeared!';render();}}catch{}}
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
    const p=petFor(current.from+j,saved.seed||1),el=document.createElement('button');el.type='button';el.className='daily-pet';el.dataset.route=p.route;el.setAttribute('aria-label',p.name+', roaming the Hangar. Tap to multiply.');el.title=p.name;
    for(const [k,v] of Object.entries({'--pos-x':p.x+'%','--pos-y':p.y+'%','--end-x':p.endX+'%','--end-y':p.endY+'%','--pet-delay':p.delay+'s','--pet-speed':p.speed+'s','--pet-size':p.scale,'--pet-stretch':p.stretch}))el.style.setProperty(k,v);
    configureArt(el,p.type,p.hue,p.brightness);
    el.innerHTML='<span class="daily-pet-shadow"></span><span class="daily-pet-body"><span class="alien-atlas-image"></span><span class="alien-head-hat"></span></span>';
    el.addEventListener('click',e=>{e.stopPropagation();el.classList.remove('pet-boing');void el.offsetWidth;el.classList.add('pet-boing');live.textContent=p.name+' goes '+['Krrr!','Blip!','Raaah!','Prrr!'][j%4];multiply();});swarm.append(el);
   }rendered=visible;
  }
  swarm.hidden=!n;
  clear.hidden=!current.due;clear.disabled=pending||saved.gems<COST;
  status.textContent=notice||(current.due?(saved.gems<COST?'Pest control is due (50 crystals). The creatures can wait.':armed?'Confirm: relocate all extra aliens for 50 crystals.':'Pest control is due!'):'One new creature each day. Tap any creature to multiply.');
 }
 clear.addEventListener('click',async()=>{
  if(pending||hangar.hidden)return;
  if(!armed){armed=true;notice='';clear.textContent='Confirm · spend 50 ◆';cancel.hidden=false;render();return;}
  pending=true;clear.disabled=true;
  try{const result=await window.PlaqueMenagerieSave.clear();reset();lastRender='';render();notice=result.ok?'Extra creatures relocated. The original four stayed!':result.error;}catch{notice='Could not save. No crystals deducted.';}finally{pending=false;render();}
 });
 cancel.addEventListener('click',()=>{reset();notice='';render();});
 floor.addEventListener('click',event=>{if(event.target.closest?.('.fluffy-pet')&&!hangar.hidden){event.stopPropagation();multiply();}});
 new MutationObserver(()=>{if(hangar.hidden)reset();render();}).observe(hangar,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('storage',render);window.addEventListener('focus',render);window.addEventListener('pageshow',render);document.addEventListener('visibilitychange',render);window.setInterval(render,30000);render();
})();