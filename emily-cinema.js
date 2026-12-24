'use strict';
((host)=>{
 if(!host.EmilyRoad||typeof Image==='undefined')return;
 const roads=host.EmilyRoad;
 const get=path=>{const img=new Image();img.src='./emily-art/'+path+'.webp?v=1';return img;};
 const scenes=['quantocks','exmoor','north-devon','cornwall','dorset'].map(get);
 const actors=Object.fromEntries(['emily','cow','sheep','badger','duck'].map(id=>[id,get(id)]));
 const ready=im=>im?.complete&&im.naturalWidth>0;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const noise=n=>((Math.sin(n*78.233)*43758.5453)%1+1)%1;
 const mix=(a,b,t)=>a+(b-a)*t;
 const paths=[
  [[.54,.55],[.64,.605],[.79,.54],[.94,.505]],
  [[.52,.46],[.64,.54],[.79,.52],[.94,.50]],
  [[.53,.64],[.64,.66],[.79,.61],[.94,.53]],
  [[.46,.73],[.60,.62],[.77,.60],[.94,.60]],
  [[.46,.66],[.59,.53],[.76,.59],[.94,.61]]
 ];
 function paint(c,w,h,time,lane,plate,calm,motion={}){
  const stage=clamp(Math.floor(time/24000),0,4),f=scenes[stage];
  const hats=host.PlaqueMenagerie?.hasHats(host.PlaqueMenagerie.dayOf())===true;
  function hat(x,y,width){
   if(!hats)return;c.save();c.translate(x,y);c.scale(width/120,width/120);c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#28233f';
   c.beginPath();c.moveTo(-50,10);c.quadraticCurveTo(-34,-61,28,-53);c.quadraticCurveTo(59,-49,65,-9);c.lineTo(45,1);c.quadraticCurveTo(18,-31,24,9);c.closePath();c.fillStyle='#ce2d4b';c.fill();c.stroke();
   c.beginPath();c.moveTo(-53,5);c.quadraticCurveTo(-16,-7,34,5);c.quadraticCurveTo(49,9,37,27);c.quadraticCurveTo(-12,18,-51,29);c.quadraticCurveTo(-65,19,-53,5);c.fillStyle='#fff1d9';c.fill();c.stroke();
   c.beginPath();c.arc(65,-7,13,0,Math.PI*2);c.fillStyle='#fff1d9';c.fill();c.stroke();c.restore();
  }
  if(!ready(f)||!ready(actors.emily))return;
  const wide=w>h,t=calm?0:(motion.travelTime??time)/1000;
  const attitude=Math.sin(t*.47)*.032+Math.sin(t*.81)*.013;
  const steerPan=-lane*w*.065;
  const sway=Math.sin(t*.44)*w*.045+steerPan;
  const zoom=1.13+Math.sin(t*.62)*.039;
  const path=paths[stage],horizon=path[0][0];
  function oval(fill,x,y,rx,ry){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  const xAt=y=>{
   const i=path.findIndex(point=>point[0]>y);
   if(i<1)return i===0?path[0][1]:path.at(-1)[1];
   const [a,b]=path[i-1],[next,d]=path[i];return mix(b,d,(y-a)/(next-a));
  };
  const focus=xAt(.79);
  function cover(img,dx=0,dy=0){
   const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom;
   const a=img.naturalWidth*scale,b=img.naturalHeight*scale;
   const x=clamp(w*.5-a*focus+dx,w-a,0),y=clamp((h-b)*.5+dy,h-b,0);
   c.drawImage(img,x,y,a,b);
   return {x,y,a,b};
  }
  const fpos=cover(f,sway,attitude*h);
  const roadAt=z=>{
   const y=horizon+(1-horizon)*z;
   return {x:fpos.x+fpos.a*xAt(y),y:fpos.y+fpos.b*y,width:Math.min(w*.56,fpos.a*.45)*z*z};
  };
  if(!calm){
   // The painted foreground itself scrolls underneath the camera. Far hills
   // move on the slow pan while near strips get progressively more travel and scale.
   // Two offset passes blend the wrap instead of ever jumping back a whole frame.
   const phase=(t*1.15)%1;
   const sweep=(q,opacity)=>{
    c.globalAlpha=opacity;
    const start=horizon+.022,step=(1-start)/36;
    for(let i=0;i<36;i++){
     const dest=start+i*step, z=(dest-start)/(1-start), strength=z*z;
     const from=dest-q*.17*strength, fromEnd=dest+step-q*.17*Math.pow(Math.min(1,z+1/36),2);
     const grow=1+.42*q*strength;
     const anchor=fpos.x+fpos.a*xAt(dest),left=anchor-fpos.a*xAt(from)*grow;
     c.drawImage(f,0,from*f.naturalHeight,f.naturalWidth,Math.max(1,(fromEnd-from)*f.naturalHeight+1),
       left,fpos.y+fpos.b*dest,fpos.a*grow,fpos.b*step+1.3);
    }
    c.globalAlpha=1;
   };
   const blend=Math.sin(Math.PI*phase)**2;
   sweep(phase,.75*blend);
   sweep((phase+.5)%1,.63*(1-blend));
   for(let i=0;i<75;i++){
    const d=(noise(i)+t*.72)%1,r=roadAt(d);if(d<.16)continue;
    const xx=r.x+(noise(i+34)-.5)*r.width*1.68, len=(1+noise(i+2)*15)*d*d;
    c.fillStyle=stage===1?'#dbdbdf48':noise(i+1)>.68?'#e6cda048':'#201e324a';
    c.fillRect(xx,r.y,len,Math.max(.6,d*2.1));
   }
  }
  const blend=(time%24000)/740;
  if(stage>0&&blend<1&&ready(scenes[stage-1])){c.globalAlpha=1-blend;cover(scenes[stage-1],sway,attitude*h);c.globalAlpha=1;}
  const hazard=roads.hazardAt(time);
  const crossing=hazard?passTrajectory(hazard.depth,hazard.direction??1,w,h):null;
  const drawAnimal=()=>{
   if(!crossing||!ready(actors[hazard.animal]))return;
   const {depth,x,y,direction}=crossing,im=actors[hazard.animal];
   const animalExtent={cow:1,sheep:.73,badger:.48,duck:.33}[hazard.animal];
   const width=(wide?h:w)*(.022+.42*depth*depth)*animalExtent;
   const height=width*im.naturalHeight/im.naturalWidth;
   const step=calm?0:Math.sin(time*.019)*depth*3.1;
   oval('#231c257e',x,y,width*.42,Math.max(1,height*.085));
   c.save();c.translate(x,y);c.scale(direction,1);
   c.rotate(calm?0:Math.sin(time*.017)*.035);
   c.drawImage(im,-width*.5,-height+step,width,height);
   hat(width*.22,-height*.88+step,width*.31);
   c.restore();
  };
  if(crossing?.y<h*.792)drawAnimal();
  const car=actors.emily;
  const carW=clamp((wide?h:w)*.43,95,330),carH=carW*car.naturalHeight/car.naturalWidth;
  const y=h*(wide?.84:.80)+Math.sin(t*11)*1.2+Math.sin(t*3.1)*2;
  const x=w*.5+lane*Math.min(w*.229,h*.25);
  const bank=calm?0:lane*.022+Math.sin(t*.41)*.012;
  oval('#24202dbb',x,y-1,carW*.46,carH*.115);
  c.save();c.translate(x,y);c.rotate(bank);
  c.drawImage(car,-carW/2,-carH,carW,carH);
  // From behind: left passenger wears a black cap; pink-haired driver on the UK right.
  c.save();c.globalAlpha=.64;
  oval('#242934',-carW*.126,-carH*.77,carW*.046,carH*.047);
  oval('#252631',-carW*.100,-carH*.799,carW*.044,carH*.013);
  oval('#b94b70',carW*.133,-carH*.76,carW*.041,carH*.058);
  oval('#9c405e',carW*.153,-carH*.726,carW*.042,carH*.036);
  c.restore();
  hat(-carW*.126,-carH*.813,carW*.105);hat(carW*.133,-carH*.811,carW*.105);
  if(motion.braking){oval('#f7654eb2',-carW*.411,-carH*.49,carW*.045,carH*.035);oval('#f7654eb2',carW*.411,-carH*.49,carW*.045,carH*.035);}
  const field=[.5091,.7333,.3295];
  c.fillStyle='#202127';c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+Math.max(5,carW*.045)+'px monospace';
  c.fillText(plate,(field[0]-.5)*carW,(field[1]-1)*carH,carW*field[2]);
  c.restore();
  if(crossing?.y>=h*.792)drawAnimal();
  if(stage===1){
   c.lineWidth=1;c.strokeStyle='#e2e7e47a';c.beginPath();
   for(let i=0;i<57;i++){
    const xx=noise(i+7)*w, yy=((noise(i+111)*h+t*(200+i*4))%h+h)%h;
    c.moveTo(xx,yy);c.lineTo(xx-7,yy+9+noise(i)*12);
   }c.stroke();
   c.fillStyle='rgba(73,92,116,.12)';c.fillRect(0,0,w,h);
  }
  if(stage===2){
   const fog=c.createLinearGradient(0,h*.26,0,h*.83);
   fog.addColorStop(0,'#d5ded500');fog.addColorStop(.45,'#d5ded568');fog.addColorStop(1,'#d5ded500');c.fillStyle=fog;c.fillRect(0,0,w,h);
  }
  if(stage===3&&!calm){
   c.lineWidth=1.2;c.strokeStyle='#f2d0a97d';c.beginPath();
   for(let i=0;i<19;i++){const x=(noise(i)*w+t*155)%w,y=noise(i+11)*h;
    c.moveTo(x,y);c.quadraticCurveTo(x+16,y-3,x+39,y-10);
   }c.stroke();
  }
  const v=c.createLinearGradient(0,0,0,h);
  v.addColorStop(0,'#16152296');v.addColorStop(.20,'#19142505');v.addColorStop(.67,'#211a2500');v.addColorStop(1,'#19131aab');c.fillStyle=v;c.fillRect(0,0,w,h);
 }
 // Cross laterally first, then continue deep into the near verge and out of
 // frame. The actor remains alive throughout and is never hidden at the bumper.
 function passTrajectory(depth,direction,w,h){
  const d=clamp(depth,0,1),z=d*d;
  const y=h*(.45+.78*z);
  const sweep=Math.sin(Math.PI*(d-.35))*.51+(d-.5)*.31;
  const x=w*(.5+direction*sweep*(.42+.84*z));
  return {x,y,direction,depth:d};
 }
 host.EmilyCinema=Object.freeze({paint,scenes,actors,passTrajectory});
})(window);
