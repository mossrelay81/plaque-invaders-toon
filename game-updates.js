/* Append-only in-game update archive. The read marker is independent of scores and saves. */
(()=>{
 'use strict';
 let dialog=null;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 function install({id,game,selector,entries}){
  const home=document.querySelector(selector);if(!home||!entries?.length||home.querySelector('.game-updates-bell'))return;
  const key=id+'-updates-last-read-v1';
  let seen='';try{seen=localStorage.getItem(key)||'';}catch{}
  const button=el('button');button.type='button';button.className='game-updates-bell';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','game-updates-dialog');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M5 17c2-2 2.5-4 2.5-6.1 0-3 1.75-5.35 4.5-5.35s4.5 2.35 4.5 5.35c0 2.1.5 4.1 2.5 6.1M5 17h14M10.3 20.1c.7 1.2 2.7 1.2 3.4 0M12 3.5v1');
  svg.append(path);const dot=el('i');dot.className='game-updates-dot';dot.setAttribute('aria-hidden','true');
  button.append(svg,el('span','What’s New'),dot);(home.querySelector('.home-control-dock')||home).append(button);
  dialog=el('dialog');dialog.id='game-updates-dialog';dialog.className='game-updates-dialog';dialog.dataset.game=game;
  dialog.setAttribute('aria-labelledby','game-updates-title');
  const form=el('form');form.method='dialog';
  const close=el('button','Close');close.className='game-updates-close';close.type='submit';form.append(close);
  const head=el('h2','What’s New');head.id='game-updates-title';
  const caption=el('p',entries.length+' releases · newest first');caption.className='game-updates-subtitle';
  dialog.append(form,head,caption);
  for(const [i,e] of entries.entries()){
   const item=el('details');item.open=i===0;
   const summary=el('summary');summary.append(el('strong',e.title),el('small',e.date));
   const list=el('ul');
   for(const [title,detail] of e.changes){
    const li=el('li');li.append(el('b',title),el('span',detail));list.append(li);
   }
   item.append(summary,list);dialog.append(item);
  }
  document.body.append(dialog);
  function paint(){const unread=seen!==entries[0].id;dot.hidden=!unread;button.setAttribute('aria-label',unread?'What’s New, unread game updates':'What’s New');}
  button.addEventListener('click',()=>{
   if(home.hidden||dialog.open||window.NightShift?.closed())return;
   dialog.scrollTop=0;
   if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
   seen=entries[0].id;try{localStorage.setItem(key,seen);}catch{}paint();close.focus({preventScroll:true});
  });
  dialog.addEventListener('close',()=>{if(!home.hidden)button.focus({preventScroll:true});});
  if(typeof dialog.showModal!=='function')form.addEventListener('submit',e=>{e.preventDefault();dialog.removeAttribute('open');button.focus();});
  paint();
 }
 window.GameUpdates=Object.freeze({install,isOpen:()=>!!dialog?.open});
})();
