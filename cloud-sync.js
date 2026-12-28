'use strict';
/* Encrypted, revisioned family saves. No account names, brushing records or balances
   are sent to the relay in plaintext. This is opt-in, and never guesses an initial save. */
(() => {
 const ENDPOINT='https://plaque-family-save-relay.classyjive2.chatgpt.site';
 const ids=['cadet','ben','driver'], names={cadet:'Oscar',ben:'Ben',driver:'Hollie'};
 const pref=['sound','music','muted','motion','audioSet'];
 const keys={cadet:['plaque-toon-v1','plaque-brush-slots-v1'],ben:['plaque-toon-v1-ben','plaque-brush-slots-v1-ben'],driver:['plaque-toon-v1-driver','plaque-brush-slots-v1-driver']};
 const CONFIG='plaque-family-sync-v1', BACKUPS='plaque-family-backups-v1';
 const primary=location.origin==='https://mossrelay81.github.io';
 const $=id=>document.getElementById(id), enc=new TextEncoder(),dec=new TextDecoder();
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const canonical=v=>JSON.stringify(v,(_,x)=>object(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
 const parse=(raw,fallback)=>{try{return JSON.parse(raw)}catch{return fallback}};
 const base64=bytes=>{let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');};
 const unbase64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
 const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 const validCode=code=>/^PI1-[A-Za-z0-9_-]{43}$/.test(code);
 function valid(s){return object(s)&&(s.save===null||object(s.save))&&object(s.slots)&&Object.values(s.slots).every(v=>Number.isInteger(v)&&v>=1&&v<=3);}
 const hasProgress=s=>s.save!==null||Object.keys(s.slots).length>0;
 function snapshot(pilot){
  const [a,b]=keys[pilot],s=parse(localStorage.getItem(a),null),t=parse(localStorage.getItem(b),{});
  if(object(s))for(const name of pref)delete s[name];
  return {save:object(s)?s:null,slots:object(t)?Object.fromEntries(Object.entries(t).filter(([k,v])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isInteger(v)&&v>=1&&v<=3)):{}};
 }
 function getConfig(){
  const c=parse(localStorage.getItem(CONFIG),null);
  return object(c)&&validCode(c.code)&&object(c.profiles)?c:null;
 }
 function backup(pilot,data,reason){
  if(!hasProgress(data))return;
  const backups=parse(localStorage.getItem(BACKUPS),[]);
  const list=Array.isArray(backups)?backups:[];
  const entry={pilot,reason,at:new Date().toISOString(),data};
  if(!list.some(x=>x.pilot===pilot&&canonical(x.data)===canonical(data)))localStorage.setItem(BACKUPS,JSON.stringify([...list.filter(x=>x.reason==='Original device save'),...list.filter(x=>x.reason!=='Original device save').slice(-20),entry]));
 }
 async function derive(code){
  if(!validCode(code))throw Error('Use the complete PI1 pairing code.');
  const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('plaque-sync-encryption-v1:'+code)),'AES-GCM',false,['encrypt','decrypt']);
  const token=hex(await crypto.subtle.digest('SHA-256',enc.encode('plaque-sync-access-v1:'+code)));
  return {key,token};
 }
 async function encrypt(cred,pilot,data){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('plaque-family-v1:'+pilot)},cred.key,enc.encode(canonical(data)));
  return base64(iv)+'.'+base64(new Uint8Array(ciphertext));
 }
 async function decrypt(cred,pilot,cipher){
  if(typeof cipher!=='string')throw Error('Missing encrypted progress.');
  const [nonce,body]=cipher.split('.');
  const data=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unbase64(nonce),additionalData:enc.encode('plaque-family-v1:'+pilot)},cred.key,unbase64(body))));
  if(!valid(data))throw Error('Shared progress has an unsupported format.');
  return data;
 }
 let cfg=null,credentials=null,adapter=null,busy=false,connected=false,lastStatus='Not linked · progress on this device',timer=null,dirty=false,waiting=false,generation=0;
 const conflicts=new Map();
 function persistConfig(){
  if(!cfg)throw Error('Sync was disconnected.');
  const serialized=JSON.stringify(cfg);if(localStorage.getItem(CONFIG)!==serialized)localStorage.setItem(CONFIG,serialized);
 }
 function setStatus(text,ok=false){lastStatus=text;connected=ok;render();}
 function findRecord(pilot){return cfg?.profiles[pilot]||{revision:0,baseline:null,pending:null}}
 function setRecord(pilot,record){cfg.profiles[pilot]=record;persistConfig();}
 async function remote(pilot,method='GET',data){
  const expected=generation;
  const response=await fetch(ENDPOINT+'/v1/save?pilot='+encodeURIComponent(pilot),{method,cache:'no-store',credentials:'omit',headers:{'X-Plaque-Key':credentials.token,...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{}),signal:AbortSignal.timeout?AbortSignal.timeout(12000):undefined});
  if(expected!==generation)throw Error('Sync changed.');
  if(response.status===401)throw Error('Pairing key not recognised.');
  if(!response.ok&&response.status!==409)throw Error('Shared save is temporarily unavailable.');
  const body=await response.json();
  if(!Number.isSafeInteger(body.revision)||body.revision<0||body.revision>0&&!body.cipher)throw Error('Shared save response was invalid.');
  return {...body,status:response.status,data:body.revision?await decrypt(credentials,pilot,body.cipher):null};
 }
 function apply(pilot,data,reason){
  if(!valid(data))throw Error('Invalid shared progress.');
  if(!adapter?.canApply(pilot))return false;
  const old=snapshot(pilot);
  if(reason&&canonical(old)!==canonical(data))backup(pilot,old,reason);
  const [saveKey,slotKey]=keys[pilot],oldSave=localStorage.getItem(saveKey),oldSlots=localStorage.getItem(slotKey);
  try{
   const prior=parse(oldSave,{});
   if(data.save===null)localStorage.removeItem(saveKey);
   else{
    const next={...data.save};
    for(const p of pref)if(object(prior)&&Object.hasOwn(prior,p))next[p]=prior[p];
    localStorage.setItem(saveKey,JSON.stringify(next));
   }
   localStorage.setItem(slotKey,JSON.stringify(data.slots));
  }catch(e){
   try{if(oldSave===null)localStorage.removeItem(saveKey);else localStorage.setItem(saveKey,oldSave);if(oldSlots===null)localStorage.removeItem(slotKey);else localStorage.setItem(slotKey,oldSlots);}catch{}
   throw Error('Could not safely update this device; local backup retained.');
  }
  adapter.applied?.(pilot);
  return true;
 }
 function conflict(pilot,local,server){conflicts.set(pilot,{local,server});render();}
 async function push(pilot,rec,local){
  const operation=rec.pending&&canonical(rec.pending.snapshot)===canonical(local)?rec.pending.operation:crypto.randomUUID();
  const pending={operation,snapshot:local};
  setRecord(pilot,{...rec,pending});
  const body=await remote(pilot,'PUT',{revision:rec.revision,cipher:await encrypt(credentials,pilot,local),operation});
  if(body.status===409){conflict(pilot,snapshot(pilot),body);return;}
  setRecord(pilot,{revision:body.revision,baseline:canonical(local),pending:null});
  conflicts.delete(pilot);
  if(canonical(snapshot(pilot))!==canonical(local))dirty=true;
 }
 async function reconcile(pilot){
  let local=snapshot(pilot),server=await remote(pilot),rec=findRecord(pilot);
  if(rec.pending&&server.operation===rec.pending.operation){
   // A save may have succeeded even though its response was lost.
   rec={revision:server.revision,baseline:canonical(rec.pending.snapshot),pending:null};
   setRecord(pilot,rec);
  }
  local=snapshot(pilot);const localJSON=canonical(local),cloudJSON=server.data?canonical(server.data):null;
  if(!server.revision){
   if(rec.revision){conflict(pilot,local,server);return;}
   if(cfg.seed&&primary)await push(pilot,rec,local);
   else {waiting=true;conflicts.delete(pilot);}
   return;
  }
  if(localJSON===cloudJSON){setRecord(pilot,{revision:server.revision,baseline:cloudJSON,pending:null});conflicts.delete(pilot);return;}
  if(!hasProgress(local)||(rec.baseline!==null&&localJSON===rec.baseline)){
   if(apply(pilot,server.data,null)){
    setRecord(pilot,{revision:server.revision,baseline:cloudJSON,pending:null});conflicts.delete(pilot);
   }else waiting=true;
   return;
  }
  if(rec.revision===server.revision&&rec.baseline!==null&&rec.baseline===cloudJSON){await push(pilot,rec,local);return;}
  // Two non-identical histories or a different authoritative revision: never guess.
  conflict(pilot,local,server);
 }
 async function tick(){
  if(!cfg||!credentials||document.hidden)return;
  if(busy){dirty=true;return;}
  const g=generation;busy=true;dirty=false;waiting=false;
  try{
   for(const pilot of ids){if(g!==generation||!cfg)break;await reconcile(pilot);}
   if(g===generation){setStatus(conflicts.size?'Review differing saves in Parent Dashboard':waiting?'Waiting for primary GitHub save or active mission':dirty?'Saving latest progress…':'Shared save synced',!conflicts.size&&!dirty&&!waiting);if(connected)adapter.synced?.();}
  }catch(e){if(g===generation)setStatus('Not synced · local progress retained. '+(e?.message||'Try again.'));}
  finally{busy=false;render();if(dirty&&cfg&&!document.hidden)schedule(1200);}
 }
 function schedule(delay=350){
  if(!cfg||!credentials)return;
  clearTimeout(timer);timer=setTimeout(()=>void tick(),delay);
 }
 async function resolve(pilot,useCloud){
  if(busy||!cfg||!credentials||!conflicts.has(pilot))return;
  busy=true;const g=generation;
  try{
   const expected=conflicts.get(pilot),server=await remote(pilot),local=snapshot(pilot);
   if(server.revision!==expected.server.revision||canonical(local)!==canonical(expected.local)){conflict(pilot,local,server);setStatus('Progress changed. Review the latest totals again.');return;}
   if(useCloud){
    if(!server.data){setStatus('No shared save is available. Keep your local save.');return;}
    if(!apply(pilot,server.data,'Before choosing shared save')){setStatus('Finish the active mission or close the shop first.');return;}
    setRecord(pilot,{revision:server.revision,baseline:canonical(server.data),pending:null});conflicts.delete(pilot);
   }else{
    if(server.data)backup(pilot,server.data,'Before choosing this device');
    backup(pilot,local,'Local progress before conflict resolution');
    await push(pilot,{revision:server.revision,baseline:server.data?canonical(server.data):null,pending:null},local);
   }
   if(g===generation)setStatus(conflicts.size?'Review remaining differences':'Shared save updated',!conflicts.size);
  }catch(e){if(g===generation)setStatus('Not synced · progress retained. '+(e?.message||''));}
  finally{busy=false;render();schedule();}
 }
 function summary(data){if(!data)return 'No shared save';const s=data.save;const count=Object.values(data.slots).reduce((a,b)=>a+((b&1)?1:0)+((b&2)?1:0),0);return ((s?.gems||0).toLocaleString('en-GB'))+' crystals · '+((s?.total||0).toLocaleString('en-GB'))+' missions · '+count+' recent brush slots';}
 function render(){
  const status=$('cloud-sync-status');if(status)status.textContent=lastStatus;
  const deck=$('cloud-sync-deck');if(deck){deck.textContent=cfg?(connected?'Family save synced':conflicts.size?'Family save needs review':'Family save not yet synced'):'Device-only save';deck.dataset.synced=connected?'yes':'no';}
  const input=$('cloud-sync-input'),join=$('cloud-sync-connect'),seed=$('cloud-sync-seed'),disconnect=$('cloud-sync-disconnect'),refresh=$('cloud-sync-refresh');
  if(input)input.hidden=!!cfg;if(join)join.hidden=!!cfg;if(seed)seed.hidden=!!cfg||!primary;if(disconnect)disconnect.hidden=!cfg;if(refresh)refresh.hidden=!cfg;for(const button of [join,seed,disconnect,refresh])if(button)button.disabled=busy;
  const box=$('cloud-sync-conflicts');if(!box)return;box.replaceChildren();
  for(const [pilot,{local,server}] of conflicts){
   const cell=document.createElement('div');cell.className='cloud-conflict';
   const title=document.createElement('strong');title.textContent=names[pilot]+' · different saves';cell.append(title);
   for(const [label,data] of [['This device',local],['Shared save',server.data]]){
    const p=document.createElement('p');p.textContent=label+': '+summary(data);cell.append(p);
   }
   const message=document.createElement('small');message.textContent='The other copy is backed up on this device before choosing.';cell.append(message);
   const buttons=document.createElement('div');buttons.className='parents-row';
   for(const [label,choice] of [['Use shared save',true],['Keep this device’s save',false]]){
    const button=document.createElement('button');button.type='button';button.className=choice?'primary':'secondary';button.textContent=label;button.disabled=busy||(choice&&!server.data);button.onclick=()=>void resolve(pilot,choice);buttons.append(button);
   }cell.append(buttons);box.append(cell);
  }
 }
 async function connect(seed=false){
  if(busy||cfg)return;const input=$('cloud-sync-code');const code=(input?.value||'').trim();if(!validCode(code)){setStatus('Use the complete PI1 pairing code.');return;}
  busy=true;generation++;const g=generation;setStatus('Checking private pairing key…');
  try{
   credentials=await derive(code);await remote('cadet');
   if(g!==generation)return;
   for(const pilot of ids)backup(pilot,snapshot(pilot),'Original device save');
   cfg={code,seed:!!seed&&primary,profiles:{}};persistConfig();if(input)input.value='';
   setStatus('Connected · checking each pilot’s progress');
  }catch(e){cfg=null;credentials=null;setStatus(e?.message||'Unable to connect.');}
  finally{busy=false;render();if(cfg)schedule(0);}
 }
 function disconnect(){if(busy)return;try{localStorage.removeItem(CONFIG);generation++;cfg=null;credentials=null;conflicts.clear();clearTimeout(timer);setStatus('Not linked · local progress unchanged');}catch{setStatus('Could not disconnect; local progress unchanged.');}}
 function download(){
  const data=parse(localStorage.getItem(BACKUPS),[]);
  const current=Object.fromEntries(ids.map(p=>[p,snapshot(p)]));
  const blob=new Blob([JSON.stringify({format:'Plaque Invaders local backups v1',current,backups:Array.isArray(data)?data:[]},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='plaque-invaders-progress-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function start(a){
  adapter=a;
  try{cfg=getConfig();}catch{cfg=null;}
  $('cloud-sync-connect')?.addEventListener('click',()=>void connect(false));$('cloud-sync-seed')?.addEventListener('click',()=>void connect(true));$('cloud-sync-disconnect')?.addEventListener('click',disconnect);$('cloud-sync-refresh')?.addEventListener('click',()=>void tick());$('cloud-sync-backup')?.addEventListener('click',download);
  window.addEventListener('focus',()=>schedule(0));window.addEventListener('online',()=>schedule(0));document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(0)});
  window.addEventListener('storage',e=>{if(e.key===CONFIG){if(!busy){generation++;try{cfg=getConfig();}catch{cfg=null;}conflicts.clear();credentials=null;if(cfg)void derive(cfg.code).then(c=>{credentials=c;schedule(0)});else setStatus('Not linked · progress on this device');}}else if(ids.some(p=>keys[p].includes(e.key)))schedule(500);});
  if(cfg)void derive(cfg.code).then(c=>{credentials=c;setStatus('Checking shared save…');schedule(0)}).catch(()=>setStatus('Pairing key needs review.'));
  else render();
  setInterval(()=>{if(cfg&&!document.hidden)schedule(0)},6500);
 }
 window.PlaqueFamilySync={start,changed:()=>schedule(100),linked:()=>!!cfg,refresh:async()=>{if(!cfg)return 'Device refreshed';if(!credentials)return 'Pairing key not ready · progress retained';if(busy){dirty=true;return 'Sync in progress';}await tick();return connected?'Family save synced':lastStatus;},shouldDeferRank:()=>{try{return !!getConfig()&&!connected;}catch{return false;}}};
 // Lightweight deterministic unit testing without hitting the live service.
 if(typeof module!=='undefined')module.exports={canonical,valid,hasProgress,validCode,derive,encrypt,decrypt};
})();
