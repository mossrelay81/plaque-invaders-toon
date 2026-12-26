/* Shared bedtime gate. The UK clock, including BST, applies in every game. */
(()=>{
 'use strict';
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 let stamp=-1,val=false,view=null,locked=false,before=new Map(),timer=0,options=null,priorFocus=null;
 function scheduled(time){
  const ms=time===undefined?Date.now():+time,key=Math.floor(ms/1000);
  if(key===stamp)return val;
  const {weekday,year,month,day,hour}=Object.fromEntries(format.formatToParts(new Date(ms)).map(({type,value})=>[type,value]));
  const h=Number(hour),weekend=weekday==='Sat'||weekday==='Sun';
  const date=year+'-'+month+'-'+day;
  const holiday=(window.PlaqueBrushHolidays||[]).some(([first,last])=>date>=first&&date<=last);
  stamp=key;return val=h>=(weekend&&!holiday?20:23)||h<7;
 }

 let parentUntil=0,promptOpen=false,session=0,exit=null,alternateTarget=null;
 const parentAccess=()=>parentUntil>Date.now()&&!document.hidden;
 const closed=(time)=>!options?.isExempt?.()&&!parentAccess()&&(promptOpen||scheduled(time));
 function endParent(){
  session++;const was=parentUntil>0;parentUntil=0;
  if(exit)exit.hidden=true;
  if(was)callback(options?.onParentExit);
  wake();
 }
 function requestParent(){
  if(typeof options?.verifyParent!=='function'||parentAccess())return;
  promptOpen=true;wake();view.querySelector('input')?.focus();
 }
  function freeze(){
  before=new Map();
  for(const node of document.body.children){
   if(node===view||['SCRIPT','STYLE','LINK'].includes(node.tagName))continue;
   before.set(node,[node.inert,node.getAttribute('aria-hidden')]);node.inert=true;node.setAttribute('aria-hidden','true');
  }
  for(const track of document.querySelectorAll('audio,video')){try{track.pause();}catch{}}
 }
 function thaw(){
  for(const [node,[inert,aria]] of before){
   node.inert=inert;if(aria===null)node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden',aria);
  }
  before.clear();
 }
 function callback(fn){if(typeof fn==='function')try{fn();}catch(e){console.warn('Bedtime transition:',e);}}
 function wake(){
  if(!options||!document.body)return;
  const next=closed();if(next===locked)return;
  locked=next;
  if(next){
   priorFocus=document.activeElement;document.documentElement.dataset.nightClosed='true';
   callback(options.onLock);freeze();view.hidden=false;
   if(!view.open){if(typeof view.showModal==='function')try{view.showModal();}catch{view.setAttribute('open','');}else view.setAttribute('open','');}
   view.focus({preventScroll:true});
  }else{
   if(view.open&&typeof view.close==='function')view.close();else view.removeAttribute('open');
   view.hidden=true;alternateTarget=null;delete document.documentElement.dataset.nightClosed;thaw();callback(options.onUnlock);
   if(priorFocus?.isConnected&&priorFocus!==document.body&&!priorFocus.hidden)try{priorFocus.focus({preventScroll:true});}catch{}
   priorFocus=null;
  }
 }
 function check(){
  if(parentUntil&&!parentAccess())endParent();
  wake();if(timer)clearTimeout(timer);
  timer=setTimeout(check,Math.min(1000,1000-Date.now()%1000+12));
 }
 for(const event of ['pointerdown','click','keydown','keyup','touchstart'])window.addEventListener(event,e=>{
  if(!closed()||(e.target?.nodeType&&view?.contains(e.target)))return;
  if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();wake();
 },{capture:true,passive:false});
 const label=(tag,cls,text)=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
 };
 function install(input){
  if(options)return;
  options=input||{};stamp=-1;
  view=document.createElement('dialog');view.id='night-shift';view.hidden=true;view.tabIndex=-1;
  view.dataset.theme=options.theme||'poppy';view.setAttribute('aria-labelledby','night-shift-title');view.setAttribute('aria-describedby','night-shift-copy');
  const image=document.createElement('img');image.className='night-shift-art';image.src=options.image||'';image.alt='';image.decoding='async';
  const copy=document.createElement('div');copy.className='night-shift-copy';
  const heading=label('h1','night-shift-title',options.title||'Lights out');heading.id='night-shift-title';
  const detail=label('p','night-shift-detail',options.text||'Everyone is fast asleep. Go to bed too!');detail.id='night-shift-copy';
  copy.append(label('p','night-shift-kicker','☾   Lights out'),heading,detail,label('p','night-shift-hours','Back at 7am · UK time'));
  if(Array.isArray(options.alternateProfiles)&&typeof options.onAlternateProfile==='function'){
   const alternate=label('div','night-shift-alternate','');
   for(const profile of options.alternateProfiles){
    const button=label('button','secondary',profile.label);button.type='button';
    button.dataset.adultEntry=profile.id;
    button.addEventListener('click',()=>{
     if(!options.requireParentForAlternateProfile){promptOpen=false;options.onAlternateProfile(profile.id);return;}
     const field=view.querySelector('.night-shift-pin'),submit=view.querySelector('.night-shift-parent-submit'),status=view.querySelector('.night-shift-parent-status');
     if(!field||!submit){return;}
     if(submit.disabled)return;
     alternateTarget=profile.id;field.value='';
     status.textContent='Enter the parent passcode to switch profiles.';
     field.focus();
    });
    alternate.append(button);
   }
   copy.append(alternate);
  }
  if(typeof options.verifyParent==='function'){
   exit=label('button','night-shift-parent-exit','Lock parent access');exit.type='button';exit.hidden=true;
   exit.style.cssText='position:fixed;left:.5rem;bottom:.5rem;z-index:9999;font-size:.8rem;padding:8px 12px';
   exit.addEventListener('click',endParent);
   const form=label('form','night-shift-parent','');
   const field=label('input','night-shift-pin','');field.type='password';field.inputMode='numeric';field.pattern='[0-9]{6}';field.maxLength=6;field.required=true;field.autocomplete='current-password';field.setAttribute('aria-label','Parent dashboard passcode');
   const button=label('button','night-shift-parent-submit','Parent access');button.type='submit';
   const status=label('p','night-shift-parent-status','');status.setAttribute('role','status');
   form.append(field,button,status);copy.append(form);
   form.addEventListener('submit',async e=>{
    e.preventDefault();if(button.disabled||!locked||document.hidden)return;
    const attempt=++session,code=field.value,target=alternateTarget;field.value='';button.disabled=true;status.textContent='Checking…';
    try{
     const result=await options.verifyParent(code);
     if(attempt!==session||document.hidden||!locked){status.textContent='';return;}
     if(result!==true){status.textContent=String(result);field.focus();return;}
     if(target!==null){
      alternateTarget=null;promptOpen=false;status.textContent='';
      options.onAlternateProfile(target);wake();return;
     }
     parentUntil=Date.now()+120000;promptOpen=false;status.textContent='';wake();exit.hidden=false;callback(options.onParentEnter);
    }catch{if(attempt===session)status.textContent='Could not verify your passcode.';}
    finally{button.disabled=false;}
   });
   for(const event of ['pointerdown','keydown'])window.addEventListener(event,()=>{if(parentAccess())parentUntil=Date.now()+120000;},{capture:true,passive:true});
   window.addEventListener('pagehide',endParent);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)endParent()});
  }
  view.append(image,copy);view.addEventListener('cancel',e=>e.preventDefault());
  view.addEventListener('keydown',e=>{if(locked&&(e.key==='Escape'||(e.key==='Tab'&&!options.verifyParent&&!options.alternateProfiles?.length)))e.preventDefault();});
  const ready=()=>{document.body.append(view);if(exit)document.body.append(exit);if(!closed())delete document.documentElement.dataset.nightClosed;check();};
  if(document.body)ready();else document.addEventListener('DOMContentLoaded',ready,{once:true});
  for(const event of ['pageshow','focus'])window.addEventListener(event,check);
  document.addEventListener('visibilitychange',check);
 }
 if(closed())document.documentElement.dataset.nightClosed='true';
 window.NightShift=Object.freeze({closed,install,check:wake,parentAccess,requestParent,endParent});
})();
