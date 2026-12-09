'use strict';
// Small tactile mission cues. Unsupported browsers simply keep the normal visual/audio cues.
(() => {
 const key='plaque-flight-vibration-v1';
 const patterns=Object.freeze({launch:35,cue:24,bossCue:[25,35,30],front:24,explosion:[42,35,55],cargo:[24,29,34]});
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const supported=()=>typeof navigator.vibrate==='function';
 let preference=null,last=-Infinity,activeUntil=0,setting=null;
 try{const value=localStorage.getItem(key);if(value==='off'||value==='on')preference=value;}catch{}
 const enabled=()=>preference===null?!reduce?.matches:preference==='on';
 const stop=()=>{
  if(supported()&&performance.now()<activeUntil)try{navigator.vibrate(0);}catch{}
  activeUntil=0;
 };
 function cue(kind){
  if(!Object.hasOwn(patterns,kind)||!enabled()||!supported()||document.hidden||window.NightShift?.closed())return;
  const now=performance.now();if(now-last<220)return;
  const pattern=patterns[kind];
  try{
   if(navigator.vibrate(pattern)){last=now;activeUntil=now+(Array.isArray(pattern)?pattern.reduce((a,b)=>a+b,0):pattern);}
  }catch{}
 }
 function install(){
  setting=document.getElementById('vibration');
  const note=document.getElementById('vibration-note');
  if(!setting)return;
  setting.checked=enabled();setting.disabled=!supported();
  if(!supported()&&note)note.textContent='This browser doesn’t provide vibration. Visual cues and sound still work.';
  setting.addEventListener('change',()=>{
   preference=setting.checked?'on':'off';
   try{localStorage.setItem(key,preference);}catch{}
   if(!setting.checked)stop();
  });
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 window.addEventListener('pagehide',stop);
 reduce?.addEventListener?.('change',()=>{if(preference===null){if(setting)setting.checked=enabled();if(!enabled())stop();}});
 window.PlaqueHaptics=Object.freeze({cue,install,stop});
})();
