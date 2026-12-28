/* Pull to refresh: menu-only, read-only local refresh plus normal family reconciliation. */
(() => {
 'use strict';
 const views=new Set(['home','hangar','settings','emily-garage']);
 const threshold=76;
 function atTop(target){
  if(Math.max(window.scrollY||0,document.scrollingElement?.scrollTop||0)>1)return false;
  for(let el=target;el&&el!==document.body;el=el.parentElement){
   if(el.scrollTop>1)return false;
  }
  return true;
 }
 function install(adapter){
  const app=document.getElementById('cabinet');
  if(!app)return;
  const badge=document.createElement('div');
  badge.className='pull-refresh-status';badge.setAttribute('role','status');badge.setAttribute('aria-live','polite');badge.hidden=true;
  document.body.appendChild(badge);
  const style=document.createElement('style');
  style.textContent='html{overscroll-behavior-y:none} .pull-refresh-status{position:fixed;z-index:999;top:max(12px,calc(env(safe-area-inset-top) + 9px));left:50%;transform:translate(-50%,-10px);opacity:0;max-width:88vw;padding:10px 16px;background:#10152b;color:#c7fff0;border:1px solid #7ef3ed;border-radius:30px;font:600 13px/1.2 system-ui,sans-serif;box-shadow:0 6px 25px #0008;text-align:center;pointer-events:none;transition:opacity .16s,transform .16s}.pull-refresh-status.visible{opacity:1;transform:translate(-50%,0)}@media(prefers-reduced-motion:reduce){.pull-refresh-status{transition:none}}';
  document.head.appendChild(style);
  let gesture=null,busy=false,timer;
  function show(text){clearTimeout(timer);badge.hidden=false;badge.textContent=text;badge.classList.add('visible');}
  function hide(){clearTimeout(timer);badge.classList.remove('visible');badge.hidden=true;}
  function allowed(){return !document.hidden&&views.has(app.dataset.view)&&!document.querySelector('dialog[open]')&&adapter.safe();}
  function cancel(){gesture=null;if(!busy)hide();}
  async function refresh(){
   if(busy||!allowed())return;
   busy=true;show('Refreshing…');
   try{
    const result=await adapter.refresh();
    if(allowed())show(result||'Refreshed');
   }catch{if(allowed())show('Could not refresh · progress retained');}
   finally{busy=false;timer=setTimeout(hide,1800);}
  }
  document.addEventListener('touchstart',e=>{
   cancel();
   if(busy||!allowed()||e.touches.length!==1||!atTop(e.target)||e.target.closest?.('input,textarea,select,[contenteditable],a,[role=slider]'))return;
   const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,view:app.dataset.view,armed:false};
  },{passive:true});
  document.addEventListener('touchmove',e=>{
   if(!gesture)return;
   if(e.touches.length!==1||!allowed()||gesture.view!==app.dataset.view||!atTop(e.target)){cancel();return;}
   const t=e.touches[0],dy=t.clientY-gesture.y,dx=Math.abs(t.clientX-gesture.x);
   if(dy< -8||dx>Math.max(16,dy)){cancel();return;}
   if(dy<12)return;
   if(e.cancelable)e.preventDefault();
   gesture.armed=dy>=threshold;
   show(gesture.armed?'Release to refresh':'Pull down to refresh');
  },{passive:false});
  document.addEventListener('touchend',e=>{
   if(!gesture)return;
   const armed=gesture.armed&&gesture.view===app.dataset.view&&allowed();
   gesture=null;
   if(armed){if(e.cancelable)e.preventDefault();void refresh();}else hide();
  },{passive:false});
  document.addEventListener('touchcancel',cancel,{passive:true});
  document.addEventListener('visibilitychange',cancel);
 }
 window.PlaquePullRefresh={install};
})();
