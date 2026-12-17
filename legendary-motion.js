'use strict';
(() => {
 const scene=document.getElementById('legendary-scene');
 if(!scene||scene.querySelector('.legendary-live-stage'))return;
 const stage=document.createElement('div');
 stage.className='legendary-live-stage';
 stage.innerHTML='<span class="legendary-arc-art" aria-hidden="true"></span><span class="legendary-arc-week" aria-hidden="true"></span><span class="legendary-actor legendary-ben" aria-hidden="true"></span><span class="legendary-actor legendary-hollie" aria-hidden="true"></span><button type="button" class="robo-jennifer" aria-label="Pet Robo Jennifer"><span aria-hidden="true"></span></button><span class="legendary-cat-status" role="status"></span>';
 stage.setAttribute('role','group');
 stage.setAttribute('aria-label','Two pilots beside a parked starfighter, with Robo Jennifer.');
 scene.append(stage);
 scene.classList.add('legendary-has-motion');
 const cat=stage.querySelector('button'), status=stage.querySelector('[role=status]');
 const cabinet=document.getElementById('cabinet');
 const ranks=typeof window==='object'?window.PlaqueRanks:null;
 if(cabinet&&ranks?.legendaryArc){
  const artwork=stage.querySelector('.legendary-arc-art'), marker=stage.querySelector('.legendary-arc-week');
  let current=0;
  const loaded=new Map();
  function show(arc){
   if(!arc||arc.week===current)return;
   current=arc.week;
   marker.textContent=String(arc.week).padStart(2,'0')+' / '+arc.total+' · '+arc.title;
   stage.setAttribute('aria-label','Legendary look '+arc.week+' of '+arc.total+': '+arc.title+'. Two pilots in the hangar with Robo Jennifer.');
   stage.style.setProperty('--arc-progress',String(arc.week/arc.total));
   if(cabinet.dataset.personalArc!=='on'||typeof Image!=='function')return;
   const final=arc.chapter===6, key=final?'final':'atlas';
   const url=final?'./legendary-arc-final.webp?v=1':'./legendary-arc-atlas.webp?v=1';
   function paint(){
    if(current!==arc.week)return;
    artwork.style.setProperty('--arc-image','url("'+url+'")');
    artwork.style.setProperty('--arc-position',final?'center':((arc.chapter%3)*50)+'% '+(arc.chapter<3?'0%':'100%'));
    stage.dataset.arcArt=key;
   }
   if(!loaded.has(key)){
    const image=new Image();
    loaded.set(key,new Promise(resolve=>{image.onload=()=>resolve(true);image.onerror=()=>{loaded.delete(key);resolve(false);};image.src=url;}));
   }
   loaded.get(key).then(ok=>{if(ok)paint()});
  }
  scene.addEventListener('legendary-week',event=>show(event.detail));
  show(ranks.legendaryArc());
 }
 let timer, counter=0;
 cat.addEventListener('click',()=>{
  if(scene.hidden||document.hidden)return;
  clearTimeout(timer);
  const action=++counter%3===0?'pounce':'purr';
  cat.dataset.action=action;
  status.textContent=action==='pounce'?'Robo Jennifer pounces!':'Robo Jennifer purrs.';
  scene.dispatchEvent(new CustomEvent('jennifer-cue',{detail:action==='pounce'?'roboCatPounce':'roboCatPurr'}));
  timer=setTimeout(()=>{delete cat.dataset.action;status.textContent='';},950);
 });
})();
