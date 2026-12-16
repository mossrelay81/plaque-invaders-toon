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
  if(!ready(f)||!ready(actors.emily))return;
  const wide=w>h, t=calm?0:(motion.travelTime??time)/1000;
  const pitch=Math.sin(t*.43)*.031+Math.sin(t*1.03)*.013;
  const steerPan=-lane*w*.037;
  const sway=Math.sin(t*.45)*w*.024+steerPan;
  const zoom=1.09+(Math.sin(t*.61)*.024);
  function poly(fill,pts){
   c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
  }
  function oval(fill,x,y,rx,ry){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function cover(img,dx=0,dy=0){
   const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom;
   const a=img.naturalWidth*scale,b=img.naturalHeight*scale;
   const x=(w-a)*.5+dx,y=(h-b)*.5+dy;
   c.drawImage(img,x,y,a,b);
   return {x,y,a,b};
  }
  const fpos=cover(f,sway,pitch*h);
  const blend=(time%24000)/850;
  if(stage>0&&blend<1&&ready(scenes[stage-1])){c.globalAlpha=1-blend;cover(scenes[stage-1],sway,pitch*h);c.globalAlpha=1;}
  const path=paths[stage], horizon=path[0][0];
  const xAt=y=>{
   const i=path.findIndex(point=>point[0]>y);
   if(i<1)return i===0?path[0][1]:path.at(-1)[1];
   const [a,b]=path[i-1],[next,d]=path[i];return mix(b,d,(y-a)/(next-a));
  };
  const roadAt=z=>{
   const y=horizon+(1-horizon)*z;
   return {x:fpos.x+fpos.a*xAt(y),y:fpos.y+fpos.b*y,width:Math.min(w*.56,fpos.a*.45)*z*z};
  };
  // Slip tiny patches of asphalt light down the painted road; paint remains the scene.
  for(let i=0;i<52;i++){
   const d=(noise(i)+t*.36)%1,r=roadAt(d);
   if(d<.31)continue;
   const xx=r.x+(noise(i+34)-.5)*r.width*1.70, len=(1+noise(i+2)*14)*d*d;
   c.fillStyle=stage===1?'#dbdbdf48':noise(i+1)>.68?'#e6cda030':'#201e3235';
   c.fillRect(xx,r.y,len,Math.max(.6,d*1.4));
  }
  const hazard=roads.hazardAt(time);
  if(hazard&&ready(actors[hazard.animal])){
   const depth=motion.braking?Math.min(.68,hazard.depth):hazard.depth;
   const d=.08+.39*depth,r=roadAt(d), im=actors[hazard.animal];
   const animalExtent={cow:1,sheep:.72,badger:.42,duck:.31}[hazard.animal];
   const width=(wide?h:w)*(.033+.29*depth*depth)*animalExtent,height=width*im.naturalHeight/im.naturalWidth;
   const step=calm?0:Math.sin(t*11)*d*2.2;
   const x=r.x+hazard.lane*(w*.32*d+r.width*.3)+(hazard.lane===1?-1:1)*(depth-.35)*w*.18;
   oval('#231c25aa',x,r.y,width*.46,Math.max(1,height*.099));
   c.drawImage(im,x-width*.5,r.y-height+step,width,height);
  }
  const car=actors.emily;
  const carW=clamp((wide?h:w)*.43,95,330),carH=carW*car.naturalHeight/car.naturalWidth;
  const y=h*(wide?.84:.80)+Math.sin(t*11)*1.2+Math.sin(t*3.1)*2;
  const x=clamp(fpos.x+fpos.a*xAt((y-fpos.y)/fpos.b)+lane*Math.min(w*.218,h*.25),carW*.43,w-carW*.43);
  const bank=calm?0:lane*.043+Math.sin(t*.41)*.027;
  oval('#24202dbb',x,y-1,carW*.46,carH*.115);
  c.save();c.translate(x,y);c.rotate(bank);
  c.drawImage(car,-carW/2,-carH,carW,carH);
  if(motion.braking){oval('#f7654eb2',-carW*.411,-carH*.49,carW*.045,carH*.035);oval('#f7654eb2',carW*.411,-carH*.49,carW*.045,carH*.035);}
  const field=[.5091,.7333,.3295];
  c.fillStyle='#202127';c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+Math.max(5,carW*.045)+'px monospace';
  c.fillText(plate,(field[0]-.5)*carW,(field[1]-1)*carH,carW*field[2]);
  c.restore();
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
 host.EmilyCinema=Object.freeze({paint,scenes,actors});
})(window);
