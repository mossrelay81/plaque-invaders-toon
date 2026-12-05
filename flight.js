'use strict';
/* A small, frame-rate independent forward-flight scene. All sprites remain purely
   decorative; the real clock and rewards are owned by app.js, not the renderer. */
window.PlaqueFlight = function (canvas, mission, app, fx=()=>{}) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const scene=canvas.parentElement;
  const ship=scene.querySelector('.player');
  const scout=scene.querySelector('#scout-live');
  const boss=scene.querySelector('#mothership-live');
  const hp=scene.querySelector('.boss-vitals');
  const field=mission.querySelector('.flight-back');
  const cut=scene.querySelector('#alien-cut');
  const caption=scene.querySelector('#alien-caption');
  const stageCard=scene.querySelector('.scene-event');
  const stageCopy=scene.querySelector('#scene-caption');
  const events=['TOP LEFT UNDER ATTACK','FANG INTERCEPTORS · TOP RIGHT','REAPER SQUADRON · BOTTOM RIGHT','MOTHERSHIP · BOTTOM LEFT'];
  const zones=[{label:'TOP LEFT',left:true,top:true},{label:'TOP RIGHT',left:false,top:true},{label:'BOTTOM RIGHT',left:false,top:false},{label:'BOTTOM LEFT',left:true,top:false}];
  const defence=scene.querySelector('#sector-shield'),defenceTag=scene.querySelector('#sector-tag');
  let lastSurface=-1;
  const zonePoint=(q)=>({x:w*(mission.dataset.front==='true'?(zones[q].left?.34:.66):(zones[q].left?.24:.76)),y:h*(zones[q].top?.30:.65)});
  const moment=()=>Math.min(2,Math.floor(Math.max(0,progress%30000)/10000));
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, active=false, last=0, clock=0, progress=0, nextVolley=.55, dpr=1, w=0, h=0;
  const stock={id:'pulse',count:2,damage:1,rate:1,speed:690,paint:'#ec766e'};
  let loadout=stock;
  let lasers=[], sparks=[], aliens=[], nextWave=.12, nextImpact=-5, nextEnemySound=-5, nextBossShot=0, lastCut=-8, cutUntil=0, shownQ=-1, bannerUntil=0, dodges=0;
  let livePilot={x:0,y:0,angle:0,width:0};
  let pilotX=null, pilotTarget=null, targetAt=0, kind='scout', turn=0, bossHP=100, lastBossImpact=-4, finale=null;
  const hpBar=scene.querySelector('#boss-bar');
  let vanishing={x:0,y:0}, focusKey='', focusCache=null;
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
  function focusPoint(q){
    // The converging trails in the asteroid painting meet here, in art coordinates.
    // Project that pixel through the same cover crop and background-position as CSS.
    const key=w+':'+h+':'+q;
    if(key===focusKey&&focusCache)return focusCache;
    focusKey=key;
    const fullW=mission.clientWidth||w,fullH=mission.clientHeight||h;
    const pictureW=Math.max(fullW,fullH*2/3),pictureH=pictureW*1.5;
    const offsetX=scene.offsetLeft||0,offsetY=scene.offsetTop||0;
    const bgX=(fullW-pictureW)*.5+pictureW*.507;
    const bgY=(fullH-pictureH)*(q===3?.45:.49)+pictureH*.455;
    field.style.setProperty('--field-origin-x',bgX.toFixed(1)+'px');
    field.style.setProperty('--field-origin-y',bgY.toFixed(1)+'px');
    return focusCache={x:bgX-offsetX,y:bgY-offsetY};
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
      ctx.globalAlpha=Math.min(.76,s.bright*(1.2/s.z+.25));ctx.strokeStyle=q===3?'#ffcc96':q===2?'#94f5ff':'#ffe8c4';
      ctx.lineWidth=Math.min(2.1,.52+1/s.z);ctx.beginPath();ctx.moveTo(lastX,lastY);ctx.lineTo(x,y);ctx.stroke();
    });
    ctx.globalAlpha=1;
    if(q===3||q===2)return;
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
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function flash(x,y,kind='hit',colour){
    const count=kind==='muzzle'?1:kind==='burst'?12:6;
    for(let i=0;i<count;i++){
      const angle=rand(0,2*Math.PI),v=kind==='muzzle'?0:rand(28,115);
      sparks.push({x,y,colour,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,age:0,duration:kind==='muzzle'?.115:rand(.23,.46),kind,size:rand(2,kind==='burst'?7:5)});
    }
  }
  function reaction(frame,text,important=false){
    if(!cut||(!important&&clock-lastCut<3.65))return;
    lastCut=clock;cutUntil=clock+(important?1.42:1.15);
    cut.dataset.frame=String(frame);cut.dataset.visible='true';
    if(caption)caption.textContent=text;
  }
  function paintEnemyType(el,q){
    const type=q===1?'fang':q===2?'reaper':'scout';
    if(el.dataset.type===type)return;
    el.dataset.type=type;

  }
  function spawn(lane,index,q){
    const el=scout.cloneNode(false);el.removeAttribute('id');el.className='scout-live';
    paintEnemyType(el,q);scout.parentElement.append(el);
    const z={el,lane,section:q,surface:moment(),spawn:clock+index*.20,t:0,x:vanishing.x,y:vanishing.y,angle:0,width:8,
      travel:rand(3,4.1)-[0,.25,.54,0][q],shotAt:rand(1.17,1.53)+index*.09-(q===2?.20:0),shot2At:rand(1.94,2.45),hp:[2,3,4,3][q],destroyed:false,hitUntil:0};
    aliens.push(z);
  }
  function updateAliens(dt,q){
    if(clock>=nextWave){
      if(aliens.length<6){
        const wave=Math.floor(clock/(q===2?1.84:2.45));
        const n=q===0?(wave%3===1?3:2):q===3?2:3;
        const laneSets=[[.30,.70,.5],[.19,.49,.81],[.66,.38,.5]];
        const lanes=laneSets[wave%laneSets.length];
        for(let i=0;i<n && aliens.length<7;i++)spawn(lanes[i],i,q);
      }
      nextWave=clock+(q===0?2.55:q===1?2.17:q===2?1.86:4.2);
    }
    aliens=aliens.filter(z=>{
      const age=clock-z.spawn;
      if(z.destroyed||age>=z.travel){z.destroyed=true;z.el.remove();return false;}
      if(age<0){z.el.style.visibility='hidden';return true;}
      z.el.style.visibility='visible';
      const t=age/z.travel;z.t=t;
      // A near-frontal approach: fore-to-aft depth grows, not a translation from
      // above the screen. The formation fans slightly while the nose stays frontal.
      const depth=.24*t+.76*t*t;
      const laneCentre=zonePoint(z.section);
      const side=zones[z.section].left?-1:1;
      const shift=z.surface===0?side*.025:z.surface===1?-side*.030:0;
      const targetX=laneCentre.x+((z.lane-.5)*.60+shift)*w;
      const targetY=laneCentre.y+(z.surface===2?.088:z.surface===1?.038:-.036)*h+(z.lane-.5)*h*.13;
      const fan=targetX-vanishing.x;
      z.x=vanishing.x+fan*Math.min(1,Math.pow(t,1.03)*1.30);
      z.y=vanishing.y+(targetY-vanishing.y)*Math.min(1,depth*1.21);
      z.angle=0;
      z.width=Math.min(w*[.29,.34,.40,.29][q],[132,147,174,132][q])*(.057+.94*Math.pow(t,1.52));
      z.el.style.opacity=String(Math.min(1,.27+t*7,Math.max(.08,(1-t)*8)));
      z.el.dataset.hit=String(clock<z.hitUntil);
      z.el.dataset.firing=String(age>=z.shotAt-.22&&(age<z.shotAt+.16)||age>=z.shot2At-.22&&age<z.shot2At+.16);
      place(z.el,z.x,z.y,z.width,z.angle);
      if(z.y>h*.1){
        if(age>=z.shotAt&&!z.firstShot){
          z.firstShot=true;enemyVolley(z,q,q===2?3:q===1?2:1,415+q*68);
          reaction(q===2?2:0,q===2?'REAPER CROSS-FIRE':q===1?'FANG INTERCEPTORS INCOMING':zones[q].label+' UNDER FIRE');
        }
        if(age>=z.shot2At&&!z.secondShot&&age<z.travel-.30){
          z.secondShot=true;enemyVolley(z,q,q===2?3:1,430+q*68);
        }
      }
      return true;
    });
  }
  function bolt(x,y,tx,ty,speed,hostile,kit=stock,guide=null){
    const dx=tx-x,dy=ty-y,dist=Math.max(1,Math.hypot(dx,dy));
    lasers.push({x,y,vx:speed*dx/dist,vy:speed*dy/dist,life:dist/speed+.32,dx:dx/dist,dy:dy/dist,len:Math.max(hostile?19:13,w*(hostile?.062:.044)),hostile,kit,guide,speed});
  }
  function fire(x,y,angle,shipWidth,tx,ty,kit=loadout){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    const port=app.dataset?.hull==='atlas'?.34:app.dataset?.hull==='razor'?.22:app.dataset?.hull==='eclipse'?.25:.295;
    for(let i=0;i<kit.count;i++){
      const mix=kit.count===1?0:2*i/(kit.count-1)-1;
      const mx=(kit.spread?Math.sign(mix):mix)*shipWidth*port,my=-shipWidth*.14;
      const fromX=x+ca*mx-sa*my,fromY=y+sa*mx+ca*my;
      if(kit.spread){
        // Screen-space fan relative to the cockpit heading; endpoints are exactly ±45°.
        const direction=angle+mix*Math.PI/4;
        bolt(fromX,fromY,fromX+Math.sin(direction)*1100,fromY-Math.cos(direction)*1100,kit.speed,false,kit);
      }else{
        bolt(fromX,fromY,tx+mix*(kit.id==='triad'?20:3),ty,kit.speed,false,kit,
          kit.id==='photon'&&pilotTarget?pilotTarget:null);
      }
      if(!kit.spread||i===0||i===3||i===6)flash(fromX,fromY,'muzzle',kit.paint);
    }
    fx(kit.id==='pulse'?'player':kit.id);
  }
  function enemyVolley(z,q,count,speed){
    for(let i=0;i<count;i++){
      const offset=i-(count-1)/2;
      const ports=q===1?.81:q===2?.148:.18;
      const muzzleY=q===1&&count===2?.095:q===2?.145:.13;
      enemyShot(z.x+offset*z.width*ports,z.y+z.width*muzzleY,livePilot.x+offset*w*.09,livePilot.y,speed,q);
    }
  }
  function enemyShot(x,y,tx,ty,speed,q=0){
    bolt(x,y,tx,ty,speed,true,{paint:['#8fe856','#ff7552','#e47dff','#ffbd66'][q],core:['#e7ffab','#ffe4a5','#fbdeff','#fff0bd'][q]});flash(x,y,'muzzle');
    if(clock-nextEnemySound>.22){nextEnemySound=clock;fx('enemy');}
  }
  function collision(b,isBoss,bx,by){
    if(b.hostile){
      if(Math.hypot((b.x-livePilot.x)*.93,b.y-livePilot.y)<Math.max(13,livePilot.width*.11)){
        flash(b.x,b.y,'shield');dodges++;
        ship.style.setProperty('--shield',String(clock));
        ship.dataset.shield='true';
        if(clock-nextImpact>.38){fx('roll');nextImpact=clock;}
        return true;
      }
      return false;
    }
    const target=aliens.find(z=>!z.destroyed&&z.t>.47&&z.y>0&&Math.hypot(b.x-z.x,(b.y-z.y)*1.12)<Math.max(12,z.width*.30));
    if(target){
      damageScout(target,b.kit.damage);
      if(b.kit.radius)for(const z of aliens)if(z!==target&&!z.destroyed&&z.t>.47&&Math.hypot(b.x-z.x,b.y-z.y)<b.kit.radius)damageScout(z,b.kit.damage*.55);
      flash(b.x,b.y,b.kit.missile?'burst':'hit',b.kit.paint);
      return true;
    }
    if(isBoss&&Math.hypot(b.x-bx,(b.y-by)*1.2)<Math.min(w*.245,99)){
      flash(b.x,b.y,b.kit.missile?'burst':'hit',b.kit.paint);
      bossHP=Math.max(13,bossHP-4.7*b.kit.damage);
      boss.dataset.hit='true';lastBossImpact=clock;
      if(clock-nextImpact>.28){fx('bossHit');nextImpact=clock;}
      return true;
    }
    return false;
  }
  function damageScout(target,amount){
    target.hp-=amount;target.hitUntil=clock+.12;
    if(target.hp<=0){target.destroyed=true;flash(target.x,target.y,'burst');reaction(1,moment()===2?'COUNTERATTACK HIT':'SCOUT DOWN');if(clock-nextImpact>.32){fx('hit');nextImpact=clock;}}
  }
  let shieldTo=0;
  function drawFire(dt,isBoss,bx,by){
    ctx.lineCap='round';
    lasers=lasers.filter(b=>{
      if(dt>0){
        if(b.guide&&!b.guide.destroyed&&b.guide.y<b.y-12){
          const dx=b.guide.x-b.x,dy=b.guide.y-b.y,mag=Math.hypot(dx,dy),turn=Math.min(.21,dt*8);
          const nx=b.dx*(1-turn)+dx/mag*turn,ny=b.dy*(1-turn)+dy/mag*turn,norm=Math.hypot(nx,ny);
          b.dx=nx/norm;b.dy=ny/norm;b.vx=b.dx*b.speed;b.vy=b.dy*b.speed;
        }
        b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.life<=0||b.x< -42||b.x>w+42||b.y< -36||b.y>h+45)return false;
        if(collision(b,isBoss,bx,by)){if(b.hostile)shieldTo=clock+.22;return false;}
      }
      const line=(x1,y1,x2,y2,colour,width,alpha)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();};
      if(b.kit.missile){
        const trail=b.kit.spread?23:30;
        line(b.x-b.dx*trail,b.y-b.dy*trail,b.x-b.dx*4,b.y-b.dy*4,b.kit.paint,b.kit.spread?4.5:8,.53);
        line(b.x-b.dx*12,b.y-b.dy*12,b.x,b.y,b.kit.paint,b.kit.spread?5.4:9,.94);
        line(b.x-b.dx*5,b.y-b.dy*5,b.x,b.y,'#fff7dd',3.1,1);
      }else{
        const len=b.len*(b.kit.id==='nova'?2.3:1),x2=b.x-b.dx*len,y2=b.y-b.dy*len;
        line(x2,y2,b.x,b.y,b.kit.paint,b.hostile?7:b.kit.id==='nova'?12:5.5,.72);
        line(x2,y2,b.x,b.y,b.hostile?b.kit.core:'#fff6ba',b.kit.id==='nova'?3:1.65,.99);
      }
      return true;
    });
    sparks=sparks.filter(p=>{
      p.age+=dt;if(p.age>=p.duration)return false;
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      const k=p.age/p.duration,l=p.kind==='muzzle'?p.size:p.size+(3*k);
      ctx.globalAlpha=(1-k)*.86;ctx.strokeStyle=p.kind==='shield'?'#9afff2':p.colour||'#ffe1a3';ctx.lineWidth=p.kind==='burst'?2:1.5;
      ctx.beginPath();ctx.moveTo(p.x-l,p.y-l*.35);ctx.lineTo(p.x+l,p.y+l*.35);ctx.moveTo(p.x+l*.3,p.y-l);ctx.lineTo(p.x-l*.3,p.y+l);ctx.stroke();return true;
    });
    ctx.globalAlpha=1;
    if(clock>=shieldTo)ship.dataset.shield='false';
  }
  function paint(timestamp){
    if(!active)return;
    resize();
    const dt=last?Math.min(.052,(timestamp-last)/1000):0;last=timestamp;
    const held=mission.dataset.held==='true';
    const calm=app.classList.contains('reduced')||reduced.matches;
    if(finale||!held&&!calm)clock+=dt;
    const q=Math.min(3,Math.floor(progress/30000));
    const speed=[2.42,2.95,4.15,1.92][q];
    const middleX=w*.5;
    const motionTime=calm?0:clock;
    vanishing=focusPoint(q);
    const enter=Math.min(1,Math.max(0,(progress-90000)/2200));
    const emergence=enter*enter*(3-2*enter);
    const bx=vanishing.x+(calm?0:w*.036*Math.sin(motionTime*.96)*emergence);
    const by=vanishing.y+(h*.34-vanishing.y)*emergence+(calm?0:h*.022*Math.sin(motionTime*1.16)*emergence);
    const bossWidth=Math.min(w*1.20,620)*(.048+.95*emergence);
    if(!held&&!calm&&(clock>=targetAt||pilotTarget?.destroyed)){
      const options=aliens.filter(e=>e.t>.17&&e.t<.84&&!e.destroyed).sort((a,b)=>a.x-b.x);
      const useBoss=q===3&&emergence>.7&&(turn%3!==1||!options.length);
      pilotTarget=useBoss?null:options[turn%Math.max(options.length,1)]||null;
      kind=useBoss?'boss':'scout';
      if(pilotTarget||useBoss){turn++;targetAt=clock+.62;}else targetAt=clock+.067;
    }
    if(pilotX===null||calm)pilotX=middleX;
    const targetCoreX=clamp(bx-bossWidth*.19,w*.20,w*.47);
    const goal=finale?bx:kind==='boss'?targetCoreX:pilotTarget?pilotTarget.x:zonePoint(q).x;
    const aimX=clamp(goal,w*.21,w*.79);
    const strafe=!held&&!calm?clamp((aimX-pilotX)*8,-w*.88,w*.88):0;
    pilotX+=strafe*dt;
    const thrust=held?.33:Math.min(1.65,.84+Math.abs(strafe)/Math.max(1,w)*.5+(q===2?.50:0)+(finale?.35:0));
    ship.style.setProperty('--thrust',thrust.toFixed(2));
    const shipSize=Math.min(w*(q===3?.55:.65),q===3?275:322);
    const x=pilotX,y=Math.min(h*(q===3?.81:.76),h-shipSize*.153-Math.min(34,h*.12)),angle=0;
    livePilot={x,y,angle,width:shipSize};
    boss.style.opacity=finale&&finale.burst?'0':String(Math.min(1,.22+enter*4));
    if(clock-lastBossImpact>.12)boss.dataset.hit='false';
    if(hpBar)hpBar.style.width=bossHP+'%';
    if(defence){
      const point=zonePoint(q);
      defence.style.left=point.x+'px';defence.style.top=point.y+'px';
      defence.dataset.live=String(progress>0&&!finale);
      defence.dataset.surface=String(moment());
      if(defenceTag)defenceTag.textContent=zones[q].label+(mission.dataset.front==='true'?' · FRONT':'');
      defence.style.setProperty('--charge-level',String((progress%30000)/30000));
    }
    if(q!==shownQ&&progress>0){
      shownQ=q;lastSurface=-1;bannerUntil=clock+1.28;
      if(stageCopy)stageCopy.textContent=events[q];
      if(defenceTag)defenceTag.textContent=zones[q].label;
      if(q>0){
        for(const z of aliens){z.destroyed=true;z.el.remove();}aliens=[];
        pilotTarget=null;targetAt=clock+.20;nextWave=clock+.13;
        if(q===2)fx('warp');
        if(q===3)nextBossShot=clock+1.35;
      }
    }
    if(progress>0 && moment()!==lastSurface && !finale){
      lastSurface=moment();
      if(lastSurface===2){fx('charge');reaction(1,'COUNTERATTACK READY',true);}
    }
    if(stageCard)stageCard.dataset.visible=String((!calm||!!finale)&&clock<bannerUntil);
    if(cut&&clock>=cutUntil)cut.dataset.visible='false';
    place(ship,x,y,shipSize,angle);
    place(boss,bx,by,bossWidth,0);
    hp.style.opacity=q===3?String(Math.min(1,enter*1.75)):'1';
    hp.style.top=(q===3?Math.min(h*.61,by+bossWidth*.32):h*.48)+'px';
    field.style.setProperty('--field-x','0px');
    field.style.setProperty('--field-zoom',String(calm?1:1.055+.049*(1+Math.sin(motionTime*.76))));
    ctx.clearRect(0,0,w,h);
    if(calm&&finale){
      const elapsed=clock-finale.at;
      if(elapsed>=.48&&!finale.burst)explode(bx,by,true);
      if(finale.burst&&clock-finale.burstAt>=1.30){const done=finale.done;finale=null;done();return;}
    }
    if(!calm){
      const step=held?0:dt;
      drawForward(step,speed,q,vanishing.x,vanishing.y);
      if(step>0 && !finale){
        updateAliens(step,q);
        if(q===3&&clock>=nextBossShot){
          for(const off of [-.16,0,.16])enemyShot(bx+off*bossWidth,by+17,zonePoint(q).x+off*shipSize*.8,y,392,3);
          nextBossShot=clock+rand(1.25,1.72);reaction(2,'MOTHERSHIP VOLLEY');
        }
        if(clock>=nextVolley){
          const hasTarget=kind==='boss'?emergence>.65:pilotTarget && !pilotTarget.destroyed && pilotTarget.y<y-h*.065;
          if(loadout.spread||(hasTarget&&Math.abs(aimX-x)<w*.067)){
            const tx=kind==='boss'?targetCoreX:pilotTarget?.x??x;
            const ty=kind==='boss'?by:pilotTarget?pilotTarget.y+12:y-200;
            fire(x,y,0,shipSize,tx,ty);nextVolley=clock+[.44,.38,.31,.42][q]*loadout.rate;
          }
        }
      }
      if(finale){
        const elapsed=clock-finale.at;
        if(!finale.shot&&elapsed>.07){
          fire(x,y,0,shipSize,bx,by,loadout.spread?{...loadout,spread:false,count:3}:loadout);fx('finisher');finale.shot=true;
          finale.hitAt=clock+Math.max(.17,Math.hypot(x-bx,y-by)/loadout.speed);
        }
        if(!finale.burst&&finale.hitAt&&clock>=finale.hitAt)explode(bx,by,false);
        if(finale.burst&&clock-finale.burstAt>=1.48){const done=finale.done;finale=null;done();return;}
      }
      drawFire(step,q===3,bx,by);
      if(finale?.burst)drawBlast(bx,by,clock-finale.burstAt);
    }else{
      for(const z of aliens)z.el.remove();aliens=[];
      if(q<3){paintEnemyType(scout,q);scout.style.visibility='visible';place(scout,vanishing.x,vanishing.y,w*.25,0);}
      else scout.style.visibility='hidden';
    }
    frame=requestAnimationFrame(paint);
  }
  function explode(x,y,calm){
    bossHP=0;finale.burst=true;finale.burstAt=clock;boss.style.opacity='0';
    mission.dataset.finale='detonated';
    mission.style?.setProperty('--blast-x',x+'px');mission.style?.setProperty('--blast-y',y+'px');
    if(!calm)for(let i=0;i<10;i++)flash(x+rand(-74,74),y+rand(-39,39),'burst',i%2?'#ffe886':'#ff8a52');
    fx('explosion');if(stageCopy)stageCopy.textContent='MOTHERSHIP DESTROYED';
    bannerUntil=clock+1.44;
  }
  function drawBlast(x,y,t){
    if(!ctx.arc)return;
    const width=Math.min(w,h), fade=Math.max(0,1-t/1.42);
    for(let i=0;i<3;i++){
      const age=t-i*.10;if(age<0)continue;
      ctx.strokeStyle=['#fff4bd','#ff953e','#fa5a64'][i];ctx.lineWidth=[6,4,2][i];
      ctx.globalAlpha=fade*(.83-i*.18);ctx.beginPath();
      ctx.arc(x,y,Math.max(2,width*(.02+age*(.52-i*.06))),0,2*Math.PI);ctx.stroke();
    }
    for(let i=0;i<26;i++){
      const a=i*2.39996,d=width*(.068+t*(.24+(i%8)*.048));
      const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.73+t*t*24;
      ctx.globalAlpha=fade*.89;ctx.strokeStyle=i%3===0?'#fff6b7':i%3===1?'#ff9d59':'#d65773';ctx.lineWidth=2+i%4;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*(7+i%8),py+Math.sin(a)*(5+i%8));ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function start(kit=stock){
    if(active)stop();
    loadout=kit||stock;
    active=true;last=0;clock=0;progress=0;nextVolley=.29;nextWave=.10;nextImpact=-5;nextEnemySound=-5;nextBossShot=0;
    lastCut=-8;cutUntil=0;shownQ=-1;lastSurface=-1;bannerUntil=0;dodges=0;shieldTo=0;
    lasers=[];sparks=[];pilotX=null;pilotTarget=null;targetAt=0;kind='scout';turn=0;bossHP=100;lastBossImpact=-4;finale=null;
    paintEnemyType(scout,0);scout.style.visibility='hidden';ship.dataset.shield='false';delete mission.dataset.finale;
    if(cut)cut.dataset.visible='false';if(stageCard)stageCard.dataset.visible='false';
    mission.classList.add('live-flight');seed();resize();frame=requestAnimationFrame(paint);
  }
  function stop(){
    active=false;cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h);
    for(const z of aliens)z.el.remove();aliens=[];
    if(cut)cut.dataset.visible='false';if(stageCard)stageCard.dataset.visible='false';
  }
  function finish(done){
    if(!active){done();return;}
    progress=120000;finale={done,at:clock,shot:false,burst:false,hitAt:0};
    mission.dataset.finale='charging';
    for(const z of aliens)z.el.remove();aliens=[];lasers=[];
    if(stageCopy)stageCopy.textContent='FINAL SHOT';
    bannerUntil=clock+.43;
  }
  return {start,stop,finish,setProgress:ms=>{progress=ms;}};
};
