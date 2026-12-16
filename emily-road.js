'use strict';
((host)=>{
 const locales=[
  {place:'Quantock Hills',weather:'Morning sun',sky:'#eac5a2',land:'#587449',far:'#8e9861',sea:'#658b8f',line:'Come on, Emily. A bit of choke, not ALL the choke.'},
  {place:'Exmoor lanes',weather:'Rain',sky:'#97a1ac',land:'#496951',far:'#647962',sea:'#627c89',line:'Wipers on. Choke in. No, IN.'},
  {place:'North Devon coast',weather:'Sea mist',sky:'#b2bcb6',land:'#65765b',far:'#8b9690',sea:'#708d96',line:'I can’t see the cow. The cow can definitely see us.'},
  {place:'Cornish headland',weather:'Coastal gusts',sky:'#f1bc90',land:'#6e7850',far:'#a29670',sea:'#537479',line:'That rattle is character. Probably.'},
  {place:'Dorset campsite',weather:'Dusk',sky:'#a98a9c',land:'#515e4d',far:'#777685',sea:'#6a7d8a',line:'Oh no. It’s him. Quick, what’s in the food bag?'}
 ];
 const hazards=['cow','sheep','badger','duck','sheep','cow','badger','duck','sheep','cow','badger','duck','cow','sheep','badger','duck'];
 const segment=ms=>locales[Math.min(4,Math.floor(Math.max(0,ms)/24000))];
 const hazardAt=ms=>{
  const i=Math.floor(ms/7000),age=ms-i*7000;
  return i<hazards.length&&age>=660?{animal:hazards[i],lane:[0,-1,1,0,1,-1][i%6],direction:i%2?-1:1,depth:Math.min(1,(age-660)/6320)}:null;
 };
 const roadBanters=[
  ['Come on, Emily. A touch of choke.','A touch? You’ve pulled it halfway to Devon.','Oh shut up, she started, didn’t she?'],
  ['Wipers on. Leave the bloody choke alone.','I’m not touching it. I’m holding the dashboard on.','If that wiper comes off, you’re getting it.'],
  ['That’s sea mist. This is still technically a road.','I was looking for the sea. It appears to be everywhere.','Left over the hill. No, the other left.'],
  ['That rattle is character. Probably.','Hear that? Definitely not the bonnet this time.','Look at that coast! Worth the bloody choke.'],
  ['There’s the campsite. Where’s the food bag?','Beans and veggie sausages. Why are you asking like that?','Right, Ben. Hand me the beans.']
 ];
 const dialogue=(ms,hazard,braking=false)=>{
  const stage=Math.max(0,Math.min(4,Math.floor(ms/24000))),beat=Math.min(2,Math.floor(ms%24000/8000));
  if(hazard?.depth>.48&&hazard.depth<.76){
   const voice=braking?'ben':'hollie';
   return {voice,text:braking?'Mind the '+hazard.animal+'!':'After you, '+hazard.animal+'.'};
  }
  return {voice:beat===1?'ben':'hollie',text:roadBanters[stage][beat]};
 };
 const outside=h=>h?.lane===1?-1:1;
 const steer=(wanted,h)=>h?.depth>.64&&h.lane===wanted?outside(h):wanted;
 function paint(c,w,h,ms,lane,plate,calm){
  const zone=segment(ms),phase=calm?0:ms/1300, horizon=h*(.48+.04*Math.sin(phase/3)), curve=Math.sin(phase/2.8)*w*.17;
  const poly=(color,pts,outline)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=2;c.stroke();}};
  const box=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
  const oval=(color,x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();};
  box(zone.sky,0,0,w,h);oval('#f6d8a5',w*.75,h*.25,w*.085,w*.085);
  box(zone.sea,0,horizon-15,w,h*.56);
  poly(zone.far,[[0,horizon-45],[w*.17,horizon-105],[w*.39,horizon-35],[w*.56,horizon-72],[w*.73,horizon-30],[w,horizon-45],[w,h],[0,h]]);
  if(zone===locales[2]||zone===locales[3]){
   poly('#cfb38e',[[0,horizon-32],[w*.30,horizon+19],[w*.41,horizon+32],[w*.25,horizon+125],[0,horizon+170]]);
   poly(zone.sea,[[0,horizon+112],[w*.24,horizon+94],[w*.41,horizon+32],[w*.33,horizon+112],[w*.14,h],[0,h]]);
  }
  poly(zone.land,[[0,horizon+117],[w*.35,horizon+48],[w*.53,horizon+9],[w*.70,horizon+28],[w,horizon+12],[w,h],[0,h]]);
  const line=(z)=>[w*.51+curve*(1-z)**2,horizon+(h-horizon)*z,w*(.018+.47*z*z)];
  for(let i=0;i<36;i++){
   const z=i/36,next=(i+1)/36,[x,y,b]=line(z),[X,Y,B]=line(next);
   const border=Math.floor((z+phase*.16)*35)%4<2?'#b6a592':'#777569';
   poly(border,[[x-b-3,y],[x+b+3,y],[X+B+5,Y],[X-B-5,Y]]);
   poly(i%4===0?'#54545a':'#494b54',[[x-b,y],[x+b,y],[X+B,Y],[X-B,Y]]);
   if(Math.floor((z+phase*.17)*23)%3===0)poly('#dcccaa',[[x-1-z*2,y],[x+1+z*2,y],[X+1+next*2,Y],[X-1-next*2,Y]]);
   if(i%3===0&&z>.18){for(const side of [-1,1]){const sx=x+side*(b+13*z);box('#3d4839',sx-3*z,y-12*z,7*z,14*z);box('#a9aa81',sx-3*z,y-12*z,7*z,3*z);}}
  }
  const hazard=hazardAt(ms);
  if(hazard){const z=.12+.66*hazard.depth,[x,y,b]=line(z),X=x+hazard.lane*b*.52,s=4+z*21;const cow=hazard.animal==='cow',badger=hazard.animal==='badger',duck=hazard.animal==='duck';
   oval('#36373c',X,y,s*1.4,s*.23);
   const coat=badger?'#4e5055':duck?'#c1884e':cow?'#e1d6c1':'#f0dfc4';
   box('#38302e',X-s*.7,y-s*.6,s*.21,s*.55);box('#38302e',X+s*.46,y-s*.6,s*.21,s*.55);
   oval(coat,X,y-s*.62,s*1.21,s*.58);oval(badger?'#e0d6c3':duck?'#505d41':'#423834',X+s*.9,y-s*.9,s*.43,s*.36);
   if(cow){oval('#413934',X-s*.39,y-s*.74,s*.44,s*.36);oval('#413934',X+.36*s,y-s*.4,s*.26,s*.24);}
   if(badger){box('#33373d',X+s*.65,y-s*.96,s*.53,s*.105);}
   if(duck)poly('#dfad57',[[X+s*1.13,y-s],[X+s*1.6,y-s*.88],[X+s*1.14,y-s*.75]]);
  }
  const x=w*(.5+lane*.195),y=h*.87, s=w*.115;
  oval('#292931',x,y+s*.58,s*1.27,s*.23);
  box('#222431',x-s*.92,y+s*.29,s*.3,s*.32);box('#222431',x+s*.62,y+s*.29,s*.3,s*.32);
  poly('#bd352e',[[x-s,y+s*.45],[x-s*.93,y-s*.12],[x-s*.66,y-s*.65],[x+s*.65,y-s*.65],[x+s*.91,y-s*.12],[x+s,y+s*.45]],'#342338');
  poly('#354650',[[x-s*.61,y-s*.56],[x+s*.60,y-s*.56],[x+s*.74,y-s*.08],[x-s*.74,y-s*.08]],'#382b37');
  poly('#657b82',[[x-s*.57,y-s*.52],[x+s*.36,y-s*.52],[x+s*.18,y-s*.31],[x-s*.65,y-s*.24]]);
  box('#dc6750',x-s*.9,y-s*.02,s*1.8,s*.10);
  box('#232935',x-s,y+s*.35,s*2,s*.12);
  for(const pos of [-.88,.61]){box('#653339',x+pos*s,y+s*.09,s*.28,s*.19);box('#f5a868',x+pos*s,y+s*.10,s*.26,s*.06);}
  box('#e9c77a',x-s*.41,y+s*.18,s*.82,s*.18);
  c.fillStyle='#302c29';c.font='bold '+Math.max(5,s*.125)+'px monospace';c.textAlign='center';c.fillText(plate,x,y+s*.314,s*.79);
  if(zone.weather==='Rain'){c.strokeStyle='#dce0e299';c.lineWidth=1;for(let i=0;i<30;i++){const x=(i*79+phase*40)%w,y=(i*113+phase*310)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y+17);c.stroke();}}
  if(zone.weather==='Sea mist'){box('#d7ddd13a',0,horizon-23,w,(h-horizon)*.48);}
  if(zone.weather==='Coastal gusts'){c.strokeStyle='#ffdeb570';for(let i=0;i<9;i++){const x=(i*93+phase*65)%w,y=(i*41)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x+70,y-7);c.stroke();}}
 }
 host.EmilyRoad={segment,hazardAt,steer,paint,dialogue};
 if(typeof module!=='undefined')module.exports=host.EmilyRoad;
})(typeof window==='undefined'?globalThis:window);
