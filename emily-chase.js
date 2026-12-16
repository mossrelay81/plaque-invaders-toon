'use strict';
((host)=>{
 let ctx, master,timer,step=0,next=0,mode='';
 const melody=[
  72,0,76,79,78,76,74,0,71,74,77,0,76,74,72,0,
  67,0,71,74,77,76,72,0,69,72,75,78,77,74,71,0,
  72,76,79,84,83,79,76,72,74,0,77,81,79,77,74,0,
  71,74,77,79,78,74,71,67,72,76,79,0,74,71,72,0
 ];
 const roots=[48,48,43,43,48,48,50,43,48,48,50,50,43,43,48,48];
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function ensure(){
  const AC=host.AudioContext||host.webkitAudioContext;
  if(!AC)return false;
  if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.17;master.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return true;
 }
 function tone(note,start,len,vol=.15,shape='square'){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=shape;o.frequency.value=hz(note);
  g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(vol,start+.011);
  g.gain.exponentialRampToValueAtTime(.001,start+len);o.connect(g);g.connect(master);
  o.start(start);o.stop(start+len+.012);
 }
 function stop(){
  if(timer)clearInterval(timer);timer=0;mode='';
  if(ctx&&master){const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.028);}
 }
 function start(which,allowed){
  if(!allowed){stop();return;}
  if(mode===which||!ensure())return;
  stop();mode=which;step=0;next=ctx.currentTime+.045;master.gain.setTargetAtTime(.17,ctx.currentTime,.02);
  const beat=which==='camp'?.091:.115;
  const fill=()=>{while(next<ctx.currentTime+.105){
    const n=melody[step%64],r=roots[Math.floor(step/4)%roots.length];
    if(n)tone(n,next,beat*.84,.17);
    if(step%4===0)tone(r,next,beat*1.5,.27,'triangle');
    if(step%4===2){tone(r+7,next,beat*.96,.18,'triangle');tone(r+24,next,beat*.48,.037,'sawtooth');}
    next+=beat;step++;
   }};
  fill();timer=setInterval(fill,42);
 }
 function fanfare(allowed){
  stop();if(!allowed||!ensure())return;
  mode='win';const now=ctx.currentTime+.065;master.gain.setTargetAtTime(.22,ctx.currentTime,.015);
  [72,76,79,84,81,83,84].forEach((n,i)=>{
   const at=now+i*.135;
   tone(n,at,i===6?.88:.13,.24,'square');
   tone(n-12,at,i===6?.86:.18,.29,'triangle');
   tone(n+7,at,i===6?.72:.086,.10,'square');
  });
  [48,55,60].forEach(n=>tone(n,now+.81,.91,.22,'triangle'));
 }
 function splat(allowed){
  if(!allowed||!ensure())return;
  const t=ctx.currentTime+.005;
  master.gain.setTargetAtTime(.17,ctx.currentTime,.02);
  [56,48,41].forEach((n,i)=>tone(n,t+i*.022,.078,.12,'triangle'));
 }
 host.EmilyChase=Object.freeze({start,stop,fanfare,splat});
})(window);
