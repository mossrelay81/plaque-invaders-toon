'use strict';
(() => {
 const scene=document.getElementById('legendary-scene');
 if(!scene||scene.querySelector('.legendary-live-stage'))return;
 const stage=document.createElement('div');
 stage.className='legendary-live-stage';
 stage.innerHTML='<span class="legendary-actor legendary-ben" aria-hidden="true"></span><span class="legendary-actor legendary-hollie" aria-hidden="true"></span><button type="button" class="robo-jennifer" aria-label="Pet Robo Jennifer"><span aria-hidden="true"></span></button><span class="legendary-cat-status" role="status"></span>';
 stage.setAttribute('role','group');
 stage.setAttribute('aria-label','Two pilots beside a parked starfighter, with Robo Jennifer.');
 scene.append(stage);
 scene.classList.add('legendary-has-motion');
 const cat=stage.querySelector('button'), status=stage.querySelector('[role=status]');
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
