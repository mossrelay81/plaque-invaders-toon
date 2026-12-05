'use strict';
/* A small, frame-rate independent forward-flight scene. All sprites remain purely
   decorative; the real clock and rewards are owned by app.js, not the renderer. */
window.PlaqueFlight = function (canvas, mission, app) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const scene=canvas.parentElement;
  const ship=scene.querySelector('.player');
  const scout=scene.querySelector('#scout-live');
  const boss=scene.querySelector('#mothership-live');
  const hp=scene.querySelector('.boss-vitals');
  const field=mission.querySelector('.flight-back');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, active=false, last=0, clock=0, progress=0, nextVolley=.55, dpr=1, w=0, h=0;
  let lasers=[], sparks=[];
  let stars=[], rocks=[];
  const rand=(a,b)=>a+(b-a)*Math.random();
  const poly=[
    [[-.89,-.2],[-.65,-.76],[.02,-.98],[.71,-.59],[1,-.04],[.69,.79],[-.09,.93],[-.83,.48]],
    [[-.96,-.06],[-.56,-.77],[.31,-.86],[.93,-.22],[.66,.57],[.22,.87],[-.71,.7]],
    [[-.98,-.38],[-.2,-.94],[.6,-.73],[.96,-.09],[.7,.66],[-.12,.93],[-.79,.46]]
  ];
  function resize(){
    const nw=Math.round(scene.clientWidth),nh=Math.round(scene.clientHeight);
    if(!nw||!nh)return;
    if(w===nw&&h===nh)return;
    w=nw;h=nh;dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function seed(starsN=58){
    stars=Array.from({length:starsN},()=>({a:rand(0,Math.PI*2),z:rand(.8,6),speed:rand(.7,1.25),bright:rand(.18,.85)}));
    rocks=Array.from({length:9},(_,i)=>({z:rand(1.5,6),a:(i%2===0?rand(-.48,.49):Math.PI+rand(-.49,.43)),speed:rand(.64,1.05),s:rand(8,17),rot:rand(0,6),spin:rand(-.7,.7),shape:i%3}));
  }
  const place=(e,x,y,width,rot=0)=>{
    e.style.width=width+'px';
    e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%) rotate('+rot.toFixed(2)+'rad)';
  };
  const polygon=(points)=>{
    ctx.beginPath();
    for(let i=0;i<points.length;i++)i===0?ctx.moveTo(...points[i]):ctx.lineTo(...points[i]);
    ctx.closePath();
  };
  function drawRock(r,x,y,s){
    ctx.save();ctx.translate(x,y);ctx.rotate(r.rot);ctx.scale(s,s);
    polygon(poly[r.shape]);ctx.fillStyle='#653951';ctx.fill();ctx.lineWidth=.075;ctx.strokeStyle='#1c1732';ctx.stroke();
    polygon([[-.87,-.26],[-.6,-.67],[.03,-.88],[.65,-.52],[.88,-.07],[.25,.02],[-.19,.37],[-.58,.18]]);
    ctx.fillStyle='#c28a78';ctx.fill();
    polygon([[-.65,-.52],[-.19,-.79],[.02,-.67],[-.4,-.21],[-.67,-.05]]);
    ctx.fillStyle='#edb797';ctx.fill();
    polygon([[.29,-.22],[.67,-.27],[.79,-.08],[.12,.04],[-.13,.12],[-.2,.4],[-.39,.45],[-.31,.06]]);
    ctx.fillStyle='#90576a';ctx.fill();
    ctx.restore();
  }
  function drawForward(dt,speed,q,vanishX,vanishY){
    const extent=Math.hypot(w,h)/2;
    stars.forEach(s=>{
      const old=s.z;
      s.z-=dt*speed*s.speed;
      if(s.z<.53){s.z=rand(5.8,7);s.a=rand(0,Math.PI*2);return;}
      const aX=Math.cos(s.a)*extent*.93,aY=Math.sin(s.a)*extent*.85;
      const x=vanishX+aX/s.z,y=vanishY+aY/s.z;
      const trail=Math.max(s.z+.035,old+(.016+(q===2?.12:.04)));
      const lastX=vanishX+aX/trail,lastY=vanishY+aY/trail;
      ctx.globalAlpha=Math.min(.76,s.bright*(1.2/s.z+.25));ctx.strokeStyle=q===3?'#ffcc96':'#ffe8c4';
      ctx.lineWidth=Math.min(2.1,.52+1/s.z);ctx.beginPath();ctx.moveTo(lastX,lastY);ctx.lineTo(x,y);ctx.stroke();
    });
    ctx.globalAlpha=1;
    if(q===3)return;
    rocks.forEach(r=>{r.z-=dt*speed*r.speed;r.rot+=dt*r.spin;if(r.z<.55){r.z=rand(5.2,6.8);return;}});
    [...rocks].sort((a,b)=>b.z-a.z).forEach(r=>{
      const reach=w*.75;
      const x=vanishX+Math.cos(r.a)*reach/r.z;
      const y=vanishY+Math.sin(r.a)*h*.62/r.z+(6-r.z)*h*.036;
      const s=r.s*1.85/r.z;ctx.globalAlpha=Math.min(.95,.33+1.1/r.z);
      drawRock(r,x,y,s);
    });
    ctx.globalAlpha=1;
  }
  function fire(x,y,angle,shipWidth,tx,ty){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    for(const sign of [-1,1]){
      const muzzleX=sign*shipWidth*.295,muzzleY=-shipWidth*.14;
      const fromX=x+ca*muzzleX-sa*muzzleY,fromY=y+sa*muzzleX+ca*muzzleY;
      const targetX=tx+sign*3, targetY=ty;
      const dx=targetX-fromX,dy=targetY-fromY;
      const dist=Math.max(1,Math.hypot(dx,dy));
      const speed=650;
      lasers.push({x:fromX,y:fromY,vx:speed*dx/dist,vy:speed*dy/dist,life:dist/speed,dx:dx/dist,dy:dy/dist,len:Math.max(12,w*.044),side:sign});
      sparks.push({x:fromX,y:fromY,age:0,duration:.12,muzzle:true});
    }
  }
  function drawFire(dt){
    ctx.lineCap='round';
    lasers=lasers.filter(b=>{
      b.life-=dt;
      if(b.life<=0){sparks.push({x:b.x,y:b.y,age:0,duration:.23,muzzle:false});return false;}
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      const x2=b.x-b.dx*b.len,y2=b.y-b.dy*b.len;
      ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(b.x,b.y);ctx.globalAlpha=.60;ctx.lineWidth=5.5;ctx.strokeStyle='#ec766e';ctx.stroke();
      ctx.globalAlpha=.96;ctx.lineWidth=1.65;ctx.strokeStyle='#fff6ba';ctx.stroke();return true;
    });
    sparks=sparks.filter(p=>{
      p.age+=dt;if(p.age>=p.duration)return false;
      const k=p.age/p.duration,l=p.muzzle?4.4:3+7*k;
      ctx.globalAlpha=(1-k)*.8;ctx.strokeStyle='#ffe7ae';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(p.x-l,p.y);ctx.lineTo(p.x+l,p.y);ctx.moveTo(p.x,p.y-l);ctx.lineTo(p.x,p.y+l);ctx.stroke();return true;
    });
    ctx.globalAlpha=1;
  }
  function paint(timestamp){
    if(!active)return;
    resize();
    const dt=last?Math.min(.052,(timestamp-last)/1000):0;last=timestamp;
    const held=mission.dataset.held==='true';
    const calm=app.classList.contains('reduced')||reduced.matches;
    if(!held&&!calm)clock+=dt;
    const q=Math.min(3,Math.floor(progress/30000));
    const speed=[1.42,1.8,2.55,1.0][q];
    const middleX=w*.5;
    const stageTime=clock, motionTime=calm?0:stageTime;
    const x=middleX+w*(.19*Math.sin(motionTime*.75)+.039*Math.sin(motionTime*1.7));
    const y=h*(q===3?.78:.74)+(.068*h*Math.sin(motionTime*1.2));
    const angle=calm?0:.20*Math.cos(motionTime*.75)+.058*Math.cos(motionTime*1.7);
    const shipSize=Math.min(w*(q===3?.55:.69),q===3?275:322)*(1+.075*Math.cos(motionTime*1.2));
    const bx=middleX+(calm?0:w*.073*Math.sin(motionTime*.63));
    const emergence=Math.min(1,Math.max(0,(progress-90000)/1500));
    const by=h*(.27-(1-emergence)*.34)+(calm?0:h*.034*Math.sin(motionTime*1.05));
    const bossWidth=Math.min(w*1.18,620)*(.91+.10*emergence);
    const sx=middleX+w*(.31*Math.sin(motionTime*.94+1.55));
    const sy=h*(.23+.108*Math.sin(motionTime*1.2-.2));
    const sw=Math.min(w*.36,172)*(.91+.20*Math.sin(motionTime*.94));
    place(ship,x,y,shipSize,angle);
    place(scout,calm?w*.73:sx,calm?h*.22:sy,sw,calm?0:-.22*Math.cos(motionTime*.94+1.55));
    place(boss,bx,by,bossWidth,calm?0:.035*Math.sin(motionTime*.63));
    hp.style.top=(q===3?Math.min(h*.59,by+bossWidth*.29):h*.48)+'px';
    field.style.setProperty('--field-x',calm?'0px':(Math.sin(motionTime*.46)*12)+'px');
    field.style.setProperty('--field-zoom',String(calm?1:1.035+.035*(1+Math.sin(motionTime*.35))));
    ctx.clearRect(0,0,w,h);
    if(!calm){
      drawForward(held?0:dt,speed,q,middleX+(x-middleX)*.18,h*.28);
      if(!held && stageTime>=nextVolley){fire(x,y,angle,shipSize,q===3?bx:sx,q===3?by:sy);nextVolley=stageTime+(q===3?.71:.57);}
      drawFire(held?0:dt);
    }
    frame=requestAnimationFrame(paint);
  }
  function start(){
    if(active)stop();active=true;last=0;clock=0;progress=0;nextVolley=.55;lasers=[];sparks=[];
    mission.classList.add('live-flight');seed();resize();frame=requestAnimationFrame(paint);
  }
  function stop(){active=false;cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h);}
  return {start,stop,setProgress:ms=>{progress=ms;}};
};
