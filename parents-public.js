'use strict';
(()=>{
 const credentialKey='plaque-public-parent-credential-v1';
 const lockKey='plaque-public-parent-lock-v1',maxAttempts=5,lockMs=30000,idleMs=120000,iterations=240000;
 const asBytes=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
 const asHex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
 const number=new Intl.NumberFormat('en-GB');
 const crystals=n=>number.format(n)+(n===1?' crystal':' crystals');
 const exists=()=>localStorage.getItem(credentialKey)!==null;
 const available=()=>!!globalThis.crypto?.subtle;
 async function derive(code,salt){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations,hash:'SHA-256'},key,256));
 }
 async function matches(code){
  const cred=JSON.parse(localStorage.getItem(credentialKey)||'null');
  if(cred?.version!==1||!(/^[a-f0-9]{32}$/).test(cred.salt)||!(/^[a-f0-9]{64}$/).test(cred.verifier))throw Error('Invalid local passcode data');
  const actual=await derive(code,asBytes(cred.salt));
  const expected=asBytes(cred.verifier);
  return actual.reduce((mask,value,index)=>mask|(value^expected[index]),0)===0;
 }
 function mount({snapshot,apply,saveKey,excuseDayStatus,previewExcuse}){
  const $=suffix=>document.getElementById('parents-'+suffix);
  const dialog=document.getElementById('parents');
  const gate=$('gate'),panel=$('panel'),input=$('pin'),unlock=$('unlock');
  const confirmField=$('confirm-pin'),confirmRow=$('confirm-row');
  const review=$('review'),picker=$('item'),amount=$('amount');
  const message=$('result'),auth=$('auth-status');
  const excuseDate=$('excuse-date'),excuseWindow=$('excuse-window'),excuseButton=$('review-excuse');
  let authorized=false,generation=0,idle=0,lockDisplay=0,verifying=false;
  let changes=null,items=[],diskBaseline,invoker=null;
  let limits={failures:0,until:0};
  function localLimits(){
   try{
    const stored=JSON.parse(localStorage.getItem(lockKey)||'null');
    if(stored&&Number.isInteger(stored.failures)&&stored.failures>=0&&Number.isFinite(stored.until)){
     limits={failures:Math.min(maxAttempts,stored.failures),until:Math.min(stored.until,Date.now()+lockMs)};
    }
   }catch{}
   if(limits.until&&limits.until<=Date.now())return {failures:0,until:0};
   return limits;
  }
  function saveLimits(next){
   limits=next;
   try{localStorage.setItem(lockKey,JSON.stringify(next));}catch{}
  }
  const active=()=>dialog.open&&!document.hidden&&!window.NightShift?.closed();
  function mode(){
   try{
    const setup=!exists();
    confirmRow.hidden=!setup;confirmField.required=setup;confirmField.disabled=!setup;
    input.autocomplete=setup?'new-password':'current-password';
    unlock.textContent=setup?'Create passcode':'Unlock';
    $('pin-caption').textContent=setup?'Create a 6-digit passcode':'Enter your 6-digit passcode';
    if(available())return {setup,ok:true};
   }catch{}
   auth.textContent='Passcodes need a secure web address and browser storage.';
   return {setup:false,ok:false};
  }
  function renderLimit(){
   const l=localLimits(),left=Math.ceil((l.until-Date.now())/1000);
   const {setup,ok}=mode();
   unlock.disabled=!ok||verifying||left>0;
   input.disabled=!ok||left>0;
   confirmField.disabled=!ok||!setup||left>0;
   if(left>0)auth.textContent='Too many tries. Try again in '+left+' seconds.';
   else if(auth.textContent.startsWith('Too many tries.')){auth.textContent='Try your passcode again.';input.focus();}
   clearTimeout(lockDisplay);
   if(dialog.open&&!authorized&&left>0)lockDisplay=setTimeout(renderLimit,1000);
  }
  function readDisk(){try{return localStorage.getItem(saveKey());}catch{return undefined;}}
  function resetReview(){changes=null;review.hidden=true;}
  function reset(){
   authorized=false;verifying=false;generation++;clearTimeout(idle);clearTimeout(lockDisplay);
   resetReview();if($('menagerie-pilot'))$('menagerie-pilot').value='cadet';gate.hidden=false;panel.hidden=true;input.value='';confirmField.value='';amount.value='';excuseDate.value='';
   message.textContent='';auth.textContent='';$('close').textContent='Close';
  }
  function close(){reset();if(dialog.open)dialog.close();}
  function keepOpen(){if(!authorized)return;clearTimeout(idle);idle=setTimeout(close,idleMs);}
  const pickedPilot=()=>$('menagerie-pilot')?.value==='ben'?'ben':'cadet';
  const selectedMenagerie=(state)=>state.menageriePilots?.[pickedPilot()]||{count:state.menagerieCount,revision:state.menagerieRevision,error:state.menagerieError};
  function refreshMenagerie(state=snapshot()){
   const selected=selectedMenagerie(state),label=pickedPilot()==='ben'?'Ben':'Cadet';
   $('menagerie-count').textContent=selected.error||label+': '+number.format(selected.count)+' extra aliens · 4 original pets';
   $('menagerie-number').max=String(selected.count);$('menagerie-number').value=selected.count?String(Math.min(5,selected.count)):'';
   $('menagerie-number').disabled=$('menagerie-clear').disabled=$('menagerie-review').disabled=!selected.count||!!selected.error;
  }
  function refresh(){
   const state=snapshot();
   const section=$('menagerie-section');if(section){section.hidden=false;refreshMenagerie(state);}
   $('balance').textContent=number.format(state.balance);
   $('streak').textContent=state.flatBrushReward?'':number.format(state.streak);
   if($('streak').parentElement)$('streak').parentElement.hidden=state.flatBrushReward===true;
   if($('excuse-title').parentElement)$('excuse-title').parentElement.hidden=state.flatBrushReward===true;
   $('total').textContent=number.format(state.total);
   $('catch-up').hidden=state.flatBrushReward===true;
   $('catch-up-review').disabled=!!state.catchUp?.error;
   $('catch-up-status').textContent=state.catchUp?.error||'Missed '+(state.catchUp?.bit===2?'evening':'morning')+' brush available for catch-up.';
   const today=excuseDayStatus(state.slot.day);
   const slotLabel=bit=>state.excusedMask&bit?'excused':state.dayMask&bit?'done':today.closed&bit?'missed':state.slot.bit===bit&&state.slot.available?'open':'not yet open';
   $('slots').textContent='Today: morning '+slotLabel(1)+' · evening '+slotLabel(2);
   excuseDate.min=state.oldestDay;excuseDate.max=state.slot.day;
   if(!excuseDate.value||excuseDate.value<excuseDate.min||excuseDate.value>excuseDate.max){
    const missing=today.closed&~(today.done|today.excused);
    excuseDate.value=missing?state.slot.day:new Date(Date.parse(state.slot.day+'T00:00:00Z')-86400000).toISOString().slice(0,10);
   }
   renderExcuse();
   amount.value=String(state.balance);
   items=state.items;
   picker.replaceChildren();
   if(!items.length)picker.append(new Option('No paid items to return',''));
   else{
    picker.append(new Option('Choose an item',''));
    items.forEach((item,index)=>picker.append(new Option(item.name+' · '+crystals(item.cost),String(index))));
   }
   picker.disabled=!items.length;$('review-return').disabled=true;
  }
  function renderExcuse(){
   const status=excuseDayStatus(excuseDate.value);
   const missing=status?status.closed&~(status.done|status.excused):0;
   const label=bit=>status.excused&bit?'excused':status.done&bit?'completed':status.closed&bit?'missed':'not ended';
   $('excuse-status').textContent=status?'Morning: '+label(1)+' · Evening: '+label(2):'Choose an eligible date.';
   const choices=[...excuseWindow.options];
   for(const option of choices){
    const bit=Number(option.value);
    option.disabled=!status||(status.closed&bit)!==bit||!(missing&bit);
   }
   if(!choices.some(o=>o.value===excuseWindow.value&&!o.disabled))excuseWindow.value=choices.find(o=>!o.disabled)?.value||'';
   excuseButton.disabled=!missing||!excuseWindow.value;
  }
  function showReview(data,headline,copy,button){
   changes=data;$('review-title').textContent=headline;$('review-copy').textContent=copy;
   $('save').textContent=button;message.textContent='';review.hidden=false;review.focus();
  }
  for(const opener of [$('open'),document.getElementById('parents-home-open')])opener?.addEventListener('click',()=>{
   if(dialog.open||window.NightShift?.closed())return;invoker=opener;reset();dialog.showModal();renderLimit();
   (input.disabled?$('close'):input).focus();
  });
  $('close').addEventListener('click',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('close',()=>{if(dialog.open)return;reset();
   if(dialog.returnValue!=='bedtime'&&!document.hidden&&!invoker?.closest('[hidden]'))invoker?.focus({preventScroll:true});
   invoker=null;dialog.returnValue='';
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)close();});
  window.addEventListener('pagehide',close);
  window.addEventListener('storage',e=>{
   if(e.key===credentialKey&&dialog.open)close();
   else if(e.key===lockKey&&dialog.open&&!authorized)renderLimit();
  });
  dialog.addEventListener('pointerdown',keepOpen);
  dialog.addEventListener('keydown',keepOpen);
  gate.addEventListener('submit',async e=>{
   e.preventDefault();
   if(authorized||!active()||verifying||localLimits().until>Date.now())return;
   const {setup,ok}=mode(),code=input.value,attempt=generation;
   if(!ok||!/^\d{6}$/.test(code))return;
   if(setup&&code!==confirmField.value){auth.textContent='The two passcodes don’t match.';confirmField.focus();return;}
   verifying=true;unlock.disabled=true;input.value='';confirmField.value='';auth.textContent=setup?'Creating passcode…':'Checking…';
   try{
    let valid;
    if(setup){
     const salt=crypto.getRandomValues(new Uint8Array(16)),verifier=await derive(code,salt);
     if(!active()||attempt!==generation)return;
     if(exists()){auth.textContent='A passcode already exists. Enter it to unlock.';return;}
     localStorage.setItem(credentialKey,JSON.stringify({version:1,salt:asHex(salt),verifier:asHex(verifier)}));
     valid=true;
    }else valid=await matches(code);
    if(!active()||attempt!==generation)return;
    if(!valid){
     const failures=localLimits().failures+1;
     if(failures>=maxAttempts)saveLimits({failures:0,until:Date.now()+lockMs});
     else saveLimits({failures,until:0});
     auth.textContent='Incorrect passcode.';if(failures<maxAttempts)input.focus();return;
    }
    saveLimits({failures:0,until:0});authorized=true;gate.hidden=true;panel.hidden=false;
    $('close').textContent='Lock & close';diskBaseline=readDisk();refresh();keepOpen();($('menagerie-title')||$('close')).focus();
   }catch{
    if(attempt===generation)auth.textContent='This browser could not save or verify the passcode. Check that browser storage is available.';
   }finally{
    if(attempt===generation){verifying=false;renderLimit();}
   }
  });
  $('catch-up-review').addEventListener('click',()=>{
   if(!authorized||!dialog.open)return;
   const pass=snapshot().catchUp;
   if(!pass||pass.error){refresh();return;}
   showReview({kind:'catch-up',day:pass.day,bit:pass.bit},'Open one catch-up brush?',
    'The cadet gets five minutes on this device, starting now. His brush counts for the missed '+(pass.bit===2?'evening':'morning')+' window. Normal limits resume afterwards.','Open five-minute window');
  });
  excuseDate.addEventListener('change',()=>{resetReview();renderExcuse();});
  excuseWindow.addEventListener('change',()=>{resetReview();renderExcuse();});
  $('excuse-form').addEventListener('submit',e=>{
   e.preventDefault();if(!authorized||!active())return;
   const result=previewExcuse(excuseDate.value,Number(excuseWindow.value));
   if(result.error){message.textContent=result.error;resetReview();return;}
   const date=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(result.day+'T00:00:00Z'));
   const label=result.mask===3?'morning and evening':result.mask===1?'morning':'evening';
   const {day,requested,mask,credit,balance,priorStreak,streak}=result;
   showReview({kind:'excuse',day,requested,mask,credit,balance,priorStreak,streak},'Excuse '+label+' on '+date+'?',
    'Credit '+crystals(result.missed)+(result.restored?' plus '+crystals(result.restored)+' in restored streak bonuses':'')+'. Balance: '+crystals(balance)+' → '+crystals(balance+credit)+'. Current streak: '+priorStreak+' → '+streak+'. Missions unchanged.','Confirm exception');
  });
  amount.addEventListener('input',resetReview);
  picker.addEventListener('change',()=>{$('review-return').disabled=picker.value==='';resetReview();});
  $('balance-form').addEventListener('submit',e=>{
   e.preventDefault();if(!authorized||!active())return;
   const before=snapshot().balance,wanted=Number(amount.value);
   if(!/^\d{1,16}$/.test(amount.value)||!Number.isSafeInteger(wanted)||wanted<0){message.textContent='Enter a whole number of crystals.';return;}
   if(wanted===before){message.textContent='The balance is already '+crystals(before)+'.';resetReview();return;}
   showReview({kind:'balance',before,amount:wanted},'Set crystal balance?',crystals(before)+' → '+crystals(wanted),'Save balance');
  });
  $('return-form').addEventListener('submit',e=>{
   e.preventDefault();if(!authorized||!active()||picker.value==='')return;
   const item=items[Number(picker.value)],before=snapshot().balance;
   if(!item)return;
   if(!Number.isSafeInteger(before+item.cost)){message.textContent='Reduce the balance before issuing this refund.';return;}
   showReview({kind:'return',before,item},'Return '+item.name+'?','The item will be removed. New balance: '+crystals(before+item.cost)+'.','Confirm refund');
  });
  const menagerieForm=$('menagerie-form');
  function reviewMenagerie(all){
   if(!authorized||!active())return;
   const pilot=pickedPilot(),selected=selectedMenagerie(snapshot()),before=selected.count,wanted=all?before:Number($('menagerie-number').value);
   if(selected.error||!Number.isSafeInteger(wanted)||wanted<1||wanted>before){message.textContent='Choose a valid number of extra creatures.';return;}
   showReview({kind:'menagerie',pilot,before,amount:wanted,revision:selected.revision},all?'Clear all extra aliens?':'Relocate '+wanted+' extra aliens?',(pilot==='ben'?'Ben':'Cadet')+' extra creatures: '+before+' → '+(before-wanted)+'. No crystal cost. The original four pets stay.','Confirm removal');
  }
  menagerieForm?.addEventListener('submit',e=>{e.preventDefault();reviewMenagerie(false);});
  $('menagerie-clear')?.addEventListener('click',()=>reviewMenagerie(true));
  $('menagerie-number')?.addEventListener('input',resetReview);
  $('menagerie-pilot')?.addEventListener('change',()=>{resetReview();refreshMenagerie();});
  $('cancel-change').addEventListener('click',()=>{const focus=changes?.kind==='return'?picker:changes?.kind==='excuse'?excuseDate:changes?.kind==='catch-up'?$('catch-up-review'):changes?.kind==='menagerie'?$('menagerie-title'):amount;resetReview();focus.focus();});
  $('save').addEventListener('click',()=>{
   if(!authorized||!active()||!changes)return;
   const change=changes;resetReview();
   if(diskBaseline!==readDisk()){
    message.textContent='The save changed in another tab. Close the panel and reload the game before editing.';return;
   }
   const result=apply(change);
   if(result.error){message.textContent=result.error;return;}
   if(result.openedCatchUp){close();document.getElementById('launch')?.focus();return;}
   diskBaseline=readDisk();refresh();message.textContent=result.message;(change.kind==='menagerie'?$('menagerie-title'):change.kind==='excuse'?message:amount).focus();
  });
  let passcodeCheckPending=false;
  return async function verifyExistingPasscode(code){
   if(!/^\d{6}$/.test(code)||passcodeCheckPending||verifying)return 'Enter your existing six-digit passcode.';
   const seconds=Math.ceil((localLimits().until-Date.now())/1000);
   if(seconds>0)return 'Too many tries. Try again in '+seconds+' seconds.';
   passcodeCheckPending=true;
   try{
    if(!exists())return 'Set a Parent Centre passcode during normal hours first.';
    if(await matches(code)){saveLimits({failures:0,until:0});return true;}
    const failures=localLimits().failures+1;
    saveLimits(failures>=maxAttempts?{failures:0,until:Date.now()+lockMs}:{failures,until:0});
    return failures>=maxAttempts?'Too many tries. Try again in 30 seconds.':'Incorrect passcode.';
   }catch{return 'This browser could not verify your passcode.';}
   finally{passcodeCheckPending=false;}
  };
 }
 window.PlaqueParentControls={mount};
})();
