'use strict';
/* A small, frame-rate independent forward-flight scene. All sprites remain purely
   decorative; the real clock and rewards are owned by app.js, not the renderer. */
// A single bank pose transforms the entire fitted ship, including every point
// that emits a projectile. Enemy movement never receives this bank pose.
window.PlaqueBank={
 step(previous,velocity,width,dt,neutral=false){
  const goal=neutral?0:Math.max(-.39,Math.min(.39,velocity/Math.max(1,width)*.49));
  const angle=previous+(goal-previous)*(1-Math.exp(-Math.max(0,dt)*9.5));
  return Math.abs(angle)<.001?0:angle;
 },
 scale(angle){return 1-Math.min(.17,Math.abs(angle)*.40)},
 point(x,y,width,angle,scale,point){
  const dx=(point[0]-270)*width/540*scale,dy=(point[1]-174)*width/540;
  return {x:x+Math.cos(angle)*dx-Math.sin(angle)*dy,y:y+Math.sin(angle)*dx+Math.cos(angle)*dy};
 }
};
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
  const SECTION_MS=24000, BOSS_PHASE=4, PHASER_HIT=.38, AFTERSHOCK=2.35;
  let phaserBand=-1,christmas=false,newYearBoss=false,newYearEve=false,playerHull=100;
  const damageBand=(value,max=100)=>value/max<=.30?3:value/max<=.58?2:value/max<=.82?1:0;
  const newYearEvents=["GOLDEN COMET SCOUTS · TOP LEFT","CLOCKWORK INTERCEPTORS · TOP RIGHT","STARFALL SQUADRON · BOTTOM RIGHT","AURORA ELITES · BOTTOM LEFT","CHRONOSTAR DREADNOUGHT · FRONT TEETH"];
  const events=['TOP LEFT UNDER ATTACK','FANG INTERCEPTORS · TOP RIGHT','REAPER SQUADRON · BOTTOM RIGHT','REAPER ELITES · BOTTOM LEFT','MOTHERSHIP · FRONT TEETH'];
  const holidayEvents=['TOKYO · PRESENT DELIVERY','SYDNEY · PRESENT DELIVERY','ALPS · PRESENT DELIVERY','AMERICA · PRESENT DELIVERY','CHRISTMAS HOUSE · GIANT LASER-EYED TURKEY'];
  const cinema=mission.querySelector('#holiday-cinematic'),cinemaLine=cinema?.querySelector('.holiday-cinema-dialogue'),cinemaSpeaker=cinema?.querySelector('.holiday-cinema-speaker');
  let eyeBeamUntil=-1;
  const holidayShots=[
    {at:0,key:'santa',speaker:'SANTA',line:"I've GOT to get these gifts to Oscar!"},
    {at:1.9,key:'elf',speaker:'ELF',line:'Peppermint POWER!'},
    {at:3.8,key:'turkey',speaker:'GIANT TURKEY',line:'NNOOOOOOOOOOOO'},
    {at:5.4,key:'burst',speaker:'',line:'KA-BOOOOM!'},
    {at:7.8,key:'victory',speaker:'SANTA',line:"You're lucky we're all vegetarian!"}
  ];
  function holidayCinema(age){
    if(!cinema)return;
    const shot=[...holidayShots].reverse().find(s=>age>=s.at)||holidayShots[0];
    if(cinema.dataset.shot!==shot.key){
      cinema.dataset.shot=shot.key;cinema.hidden=false;
      if(cinemaLine)cinemaLine.textContent=shot.line;
      if(cinemaSpeaker)cinemaSpeaker.textContent=shot.speaker;
    }
  }
  function clearHolidayCinema(){if(cinema){cinema.hidden=true;delete cinema.dataset.shot;}eyeBeamUntil=-1;}
  const zones=[{label:'TOP LEFT',left:true,top:true},{label:'TOP RIGHT',left:false,top:true},{label:'BOTTOM RIGHT',left:false,top:false},{label:'BOTTOM LEFT',left:true,top:false}];
  const defence=scene.querySelector('#sector-shield'),defenceTag=scene.querySelector('#sector-tag');
  let lastSurface=-1;
  const zonePoint=q=>q===BOSS_PHASE?{x:w*.5,y:h*(mission.dataset.frontRow==='bottom'?.60:.43)}:{x:w*(zones[q].left?.24:.76),y:h*(zones[q].top?.30:.65)};
  const moment=()=>Number(mission.dataset.surface||0);
  let bursts=[],muzzleHeat=0,nextDetonation=-5;
  const playerGunY=()=>app.dataset?.muzzle?(Number(app.dataset.muzzle)/100-.5)/1.55:.041;
  const playerOffset=()=>app.dataset?.wing?(50-Number(app.dataset.wing))/100:app.dataset?.hull==='atlas'?.34:app.dataset?.hull==='razor'?.26:app.dataset?.hull==='eclipse'?.25:app.dataset?.hull==='8bit'?.26:.295;
  const bossGuns=(x,y,width)=>[-.128,0,.128].map(off=>({x:x+off*width,y:y+width*(off===0?-.015:-.051)}));
  // Visible magical beams originate from the giant turkey's glowing eyes.
  const turkeyEyes=(x,y,width)=>[.10,.19].map(off=>({x:x+off*width,y:y-width*.30}));
  function paintTurkeyEyeBeams(x,y,width,targetX,targetY,alpha){
    for(const eye of turkeyEyes(x,y,width)){
      ctx.save();ctx.lineCap='round';
      for(const [colour,size,opacity] of [['#f52052',19,.25],['#ff2543',10,.9],['#fff5cd',3.4,1]]){
        ctx.globalAlpha=alpha*opacity;ctx.strokeStyle=colour;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(eye.x,eye.y);ctx.lineTo(targetX,targetY);ctx.stroke();
      }
      ctx.globalAlpha=alpha;ctx.fillStyle='#fff3c8';ctx.beginPath();ctx.arc(eye.x,eye.y,4,0,Math.PI*2);ctx.fill();ctx.restore();
    }
  }
  const enemyGuns=z=>{
    const set=z.section===1?[[ -.407,.091],[0,.139],[.407,.091]]:z.section>=2?[[-.148,.145],[0,.145],[.148,.145]]:[[-.32,.045],[0,.130],[.32,.045]];
    return set.map(([x,y])=>({x:z.x+x*z.width,y:z.y+y*z.width}));
  };
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, active=false, last=0, clock=0, progress=0, nextVolley=.55, dpr=1, w=0, h=0;
  const stock={id:'pulse',count:2,damage:1,rate:1,speed:690,paint:'#ec766e'};
  const kits=window.ToothrushKits;
  const stockFinish=kits?.stockFinish||{glow:'#764bea',outer:'#198fff',main:'#52eaff',inner:'#f1ffff',hot:'#ff804b',rings:['#fff2b4','#ffad55','#ee6f90']};
  let loadout=stock, defenceKit=null, deflections=0, finishSkin=stockFinish;
  function showDeflections(){
    const el=mission.querySelector('#mission-deflector');
    if(el&&defenceKit?.charges){
      const text=defenceKit.name+' · '+deflections+' left';
      if(el.textContent!==text)el.textContent=text;
    }
  }
  let lasers=[], sparks=[], aliens=[], nextWave=.12, nextImpact=-5, nextEnemySound=-5, nextBossShot=0, lastCut=-8, cutUntil=0, shownQ=-1, bannerUntil=0, dodges=0;
  let livePilot={x:0,y:0,angle:0,width:0};
  let bank=0, fittedRig=null;
  let pilotX=null, pilotTarget=null, targetAt=0, kind='scout', turn=0, bossHP=100, lastBossImpact=-4, finale=null;
  const chargeBar=scene.querySelector('#boss-bar'), chargeStatus=scene.querySelector('#boss-status');
  const chargeMeter=chargeBar?.parentElement;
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
  function focusPoint(q,zoom,driftX=0,driftY=0){
    // The converging trails in the asteroid painting meet here, in art coordinates.
    // Project that pixel through the same cover crop and background-position as CSS.
    const key=w+':'+h+':'+q;
    const fullW=mission.clientWidth||w,fullH=mission.clientHeight||h;
    if(key!==focusKey||!focusCache){
      focusKey=key;
      const pictureW=Math.max(fullW,fullH*2/3),pictureH=pictureW*1.5;
      const warp=q>=2&&q<BOSS_PHASE;
      focusCache={
        x:(fullW-pictureW)*.5+pictureW*(warp?.513:.507),
        y:(fullH-pictureH)*(q===BOSS_PHASE?.45:.49)+pictureH*(warp?.448:.455)
      };
      field.style.setProperty('--field-origin-x',focusCache.x.toFixed(1)+'px');
      field.style.setProperty('--field-origin-y',focusCache.y.toFixed(1)+'px');
    }
    return {
      x:focusCache.x+driftX-(scene.offsetLeft||0),
      y:focusCache.y+driftY-(scene.offsetTop||0)
    };
  }
  function seed(starsN=58){
    stars=Array.from({length:starsN},()=>({a:rand(0,Math.PI*2),z:rand(.8,6),speed:rand(.7,1.25),bright:rand(.18,.85)}));
    rocks=Array.from({length:9},(_,i)=>({z:rand(1.5,6),a:(i%2===0?rand(-.48,.49):Math.PI+rand(-.49,.43)),speed:rand(.64,1.05),s:rand(8,17),rot:rand(0,6),spin:rand(-.7,.7),shape:i%3}));
  }
  const place=(e,x,y,width,rot=0)=>{
    if(![x,y,width,rot].every(Number.isFinite))return;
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
      const trail=Math.max(s.z+.035,old+(.016+(q>=2&&q<BOSS_PHASE?.12:.04)));
      const lastX=vanishX+aX/trail,lastY=vanishY+aY/trail;
      ctx.globalAlpha=Math.min(.76,s.bright*(1.2/s.z+.25));ctx.strokeStyle=newYearBoss?'#ffdb86':q===BOSS_PHASE?'#ffcc96':q>=2&&q<BOSS_PHASE?'#94f5ff':'#ffe8c4';
      ctx.lineWidth=Math.min(2.1,.52+1/s.z);ctx.beginPath();ctx.moveTo(lastX,lastY);ctx.lineTo(x,y);ctx.stroke();
    });
    ctx.globalAlpha=1;
    if(q>=2||christmas)return;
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
    if(christmas&&text.includes('DESTROYED'))text='PRESENT DELIVERED!';
    else if(christmas&&/UNDER FIRE|CROSS-FIRE|INCOMING/.test(text))text='CHIMNEY IN SIGHT!';
    else if(christmas&&text==='MOTHERSHIP VOLLEY')text='TURKEY LASER EYES!';
    cut.dataset.frame=String(frame);cut.dataset.visible='true';
    if(caption)caption.textContent=text;
  }
  function paintEnemyType(el,q){
    const type=q===1?'fang':q===2||q===3?'reaper':'scout';
    if(el.dataset.type===type)return;
    el.dataset.type=type;

  }
  function spawn(lane,index,q){
    if(!Number.isFinite(lane))return;
    const el=scout.cloneNode(false);el.removeAttribute('id');el.className='scout-live';
    paintEnemyType(el,q);if(newYearBoss&&q>=2&&index%2===1)el.dataset.type='aurora';scout.parentElement.append(el);
    const z={el,lane,section:q,surface:moment(),spawn:clock+index*.20,t:0,x:vanishing.x,y:vanishing.y,angle:0,width:8,
      travel:rand(3,4.1)-[0,.25,.54,.70,0][q],shotAt:rand(1.17,1.53)+index*.09-(q>=2?.20:0),shot2At:rand(1.94,2.45),hp:[2,3,4,5,3][q],maxHP:[2,3,4,5,3][q],destroyed:false,hitUntil:0};
    aliens.push(z);
  }
  function updateAliens(dt,q){
    if(clock>=nextWave){
      if(aliens.length<6){
        const wave=Math.floor(clock/(q>=2&&q<BOSS_PHASE?1.84:2.45));
        const n=q===0?(wave%3===1?3:2):q===BOSS_PHASE?2:q===3?4:3;
        // Wave four really has four slots. Feeding a missing fourth lane into
        // the autopilot poisoned the whole position calculation with NaN.
        const laneSets=n===4?[[.14,.37,.63,.86],[.10,.32,.56,.78],[.22,.44,.68,.90]]:
          [[.23,.75,.50],[.18,.49,.82],[.67,.32,.55]];
        const lanes=laneSets[wave%laneSets.length];
        for(let i=0;i<n&&aliens.length<7;i++)spawn(lanes[i],i,q);
      }
      nextWave=clock+(q===0?2.55:q===1?2.17:q===2?1.86:q===3?1.65:4.2);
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
      const laneCentre=z.zone||(z.zone=zonePoint(z.section));
      const side=z.section===BOSS_PHASE?0:zones[z.section].left?-1:1;
      const shift=z.surface===0?side*.025:z.surface===1?-side*.030:0;
      const targetX=laneCentre.x+((z.lane-.5)*.60+shift)*w;
      const targetY=laneCentre.y+(z.surface===2?.088:z.surface===1?.038:-.036)*h+(z.lane-.5)*h*.13;
      z.width=Math.min(w*[.29,.34,.40,.41,.29][q],[132,147,174,183,132][q])*(.057+.94*Math.pow(t,1.52));
      const edge=z.width*.51+4;
      const fan=clamp(targetX,edge,w-edge)-vanishing.x;
      z.x=vanishing.x+fan*Math.min(1,Math.pow(t,1.03)*1.30);
      z.y=vanishing.y+(targetY-vanishing.y)*Math.min(1,depth*1.21);
      z.angle=0;
      z.el.style.opacity=String(Math.min(1,.27+t*7,Math.max(.08,(1-t)*8)));
      z.el.dataset.hit=String(clock<z.hitUntil);
      z.el.dataset.damage=String(damageBand(z.hp,z.maxHP));
      z.el.dataset.firing=String(age>=z.shotAt-.22&&(age<z.shotAt+.16)||age>=z.shot2At-.22&&age<z.shot2At+.16);
      place(z.el,z.x,z.y,z.width,z.angle);
      if(z.y>h*.1){
        if(age>=z.shotAt&&!z.firstShot){
          z.firstShot=true;enemyVolley(z,q,q===2||q===3?3:q===1?2:1,415+q*68);
          reaction(q>=2?2:0,q===2||q===3?'REAPER CROSS-FIRE':q===1?'FANG INTERCEPTORS INCOMING':q===BOSS_PHASE?'FRONT SECTOR UNDER FIRE':zones[q].label+' UNDER FIRE');
        }
        if(age>=z.shot2At&&!z.secondShot&&age<z.travel-.30){
          z.secondShot=true;enemyVolley(z,q,q===2||q===3?3:1,430+q*68);
        }
      }
      return true;
    });
  }
  function bolt(x,y,tx,ty,speed,hostile,kit=stock,guide=null){
    const dx=tx-x,dy=ty-y,dist=Math.max(1,Math.hypot(dx,dy));
    lasers.push({x,y,distance:0,vx:speed*dx/dist,vy:speed*dy/dist,life:dist/speed+.32,dx:dx/dist,dy:dy/dist,len:Math.max(hostile?19:13,w*(hostile?.062:.044)),hostile,kit,guide,speed,gift:christmas&&!hostile?Math.floor(Math.random()*3):-1});
  }
  function fire(x,y,angle,shipWidth,tx,ty,kit=loadout){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    const port=playerOffset();muzzleHeat=clock+.105;
    for(let i=0;i<kit.count;i++){
      const mix=kit.count===1?0:2*i/(kit.count-1)-1;
      const mx=(kit.spread?Math.sign(mix):mix)*shipWidth*port,my=shipWidth*playerGunY();
      const projected=fittedRig?.muzzles?.[i]?window.PlaqueBank.point(x,y,shipWidth,angle,window.PlaqueBank.scale(angle),fittedRig.muzzles[i]):{x:x+ca*mx*window.PlaqueBank.scale(angle)-sa*my,y:y+sa*mx*window.PlaqueBank.scale(angle)+ca*my};
      const fromX=projected.x,fromY=projected.y;
      if(kit.spread){
        // Screen-space fan relative to the cockpit heading. Full Spread still covers ±45°.
        const direction=angle+mix*(kit.arc??45)*Math.PI/180;
        bolt(fromX,fromY,fromX+Math.sin(direction)*1100,fromY-Math.cos(direction)*1100,kit.speed,false,kit);
      }else{
        bolt(fromX,fromY,tx+mix*(kit.fan??(kit.id==='triad'?20:3)),ty,kit.speed,false,kit,
          (kit.homing||kit.id==='photon')&&pilotTarget?pilotTarget:null);
      }
      if(!kit.spread||i===0||i===kit.count-1||mix===0)flash(fromX,fromY,'muzzle',kit.paint);
    }
    fx(kit.fx??(kit.id==='pulse'?'player':kit.id));
  }
  function enemyVolley(z,q,count,speed){
    if(christmas&&q<BOSS_PHASE)return;
    const guns=enemyGuns(z);
    const indexes=count===3?[0,1,2]:count===2?[0,2]:[1];
    for(const [i,index] of indexes.entries()){
      const {x,y}=guns[index],spread=i-(count-1)/2;
      enemyShot(x,y,livePilot.x+spread*w*.09,livePilot.y,speed,q);
    }
  }
  function enemyShot(x,y,tx,ty,speed,q=0){
    bolt(x,y,tx,ty,speed,true,christmas&&q===BOSS_PHASE?{paint:'#ff2446',core:'#fff1cf'}:{paint:['#8fe856','#ff7552','#e47dff','#f07aff','#ffbd66'][q],core:['#e7ffab','#ffe4a5','#fbdeff','#ffdaff','#fff0bd'][q]});flash(x,y,'muzzle');
    if(clock-nextEnemySound>.22){nextEnemySound=clock;fx('enemy');}
  }
  function collision(b,isBoss,bx,by){
    if(b.hostile){
      const distance=Math.hypot((b.x-livePilot.x)*.93,b.y-livePilot.y);
      const hit=kits?.shieldHit(distance,livePilot.width,deflections,defenceKit)??(distance<Math.max(13,livePilot.width*.11)?'hull':null);
      if(hit==='deflect'){
        deflections--;showDeflections();
        flash(b.x,b.y,'shield',defenceKit.paint);
        reaction(1,'BOLT DEFLECTED',true);
        if(clock-nextImpact>.38){fx('roll');nextImpact=clock;}
        return true;
      }
      if(hit==='hull'){
        flash(b.x,b.y,'shield');dodges++;playerHull=Math.max(18,playerHull-7);ship.dataset.damage=String(damageBand(playerHull));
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
      if(bossHP<=13){flash(b.x,b.y,'shield','#ffc278');return true;}
      flash(b.x,b.y,b.kit.missile?'burst':'hit',b.kit.paint);
      bossHP=Math.max(13,bossHP-4.7*b.kit.damage);boss.dataset.damage=String(damageBand(bossHP));
      boss.dataset.hit='true';lastBossImpact=clock;
      if(clock-nextImpact>.28){fx('bossHit');nextImpact=clock;}
      return true;
    }
    return false;
  }
  function damageScout(target,amount){
    target.hp-=amount;target.hitUntil=clock+.12;
    if(target.hp<=0&&!target.destroyed){
      target.destroyed=true;flash(target.x,target.y,'burst');
      if(bursts.length>=12)bursts.shift();
      const size=Math.max(17,Math.min(target.width*.68,83));
      bursts.push({x:target.x,y:target.y,at:clock,size,shards:Array.from({length:14},(_,i)=>{
        const a=i*2.39996+rand(-.19,.19);return {vx:Math.cos(a)*rand(.75,1.7)*size,vy:Math.sin(a)*rand(.62,1.68)*size,spin:rand(-8,8),s:rand(.035,.12)*size};
      })});
      reaction(1,moment()===2?'COUNTERATTACK HIT':'ENEMY DESTROYED');
      if(clock-nextDetonation>.11){fx(target.section>=2?'heavyBurst':'scoutBurst');nextDetonation=clock;}
    }
  }
  let shieldTo=0;
  function drawGift(b){
    const s=Math.max(5,Math.min(14,w*.03));ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.dy,b.dx)+Math.PI/2);ctx.globalAlpha=.98;
    if(b.gift===1){ctx.lineCap='round';ctx.strokeStyle='#fff5d8';ctx.lineWidth=s*.54;ctx.beginPath();ctx.moveTo(0,s);ctx.lineTo(0,-s*.58);ctx.quadraticCurveTo(0,-s*1.35,s*.55,-s*1.0);ctx.stroke();ctx.strokeStyle='#d92b46';ctx.lineWidth=s*.27;for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(-s*.22,j*s*.55);ctx.lineTo(s*.22,j*s*.55+s*.28);ctx.stroke();}}
    else if(b.gift===2){ctx.fillStyle='#fff0cf';ctx.beginPath();ctx.arc(0,0,s*.77,0,Math.PI*2);ctx.fill();for(let j=0;j<6;j++){ctx.fillStyle='#d92b46';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,s*.77,j*Math.PI/3,j*Math.PI/3+.27);ctx.closePath();ctx.fill();}}
    else{ctx.fillStyle='#b51e43';ctx.fillRect(-s,-s*.78,s*2,s*1.56);ctx.fillStyle='#efb94f';ctx.fillRect(-s*.16,-s*.78,s*.32,s*1.56);ctx.fillRect(-s,-s*.13,s*2,s*.26);ctx.strokeStyle='#ffebb1';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(0,-s*.8);ctx.quadraticCurveTo(-s,-s*1.6,-s*.45,-s*1.01);ctx.moveTo(0,-s*.8);ctx.quadraticCurveTo(s,-s*1.6,s*.45,-s*1.01);ctx.stroke();}
    ctx.restore();
  }
  function drawHolidayFinale(bx,by,age,calm){
    const k=clamp(age/1.0,0,1),p=k*k*(3-2*k),sx=w*.39,sy=h*.70,tx=sx+(bx-sx)*p,ty=sy+(by-sy)*p;
    ctx.save();ctx.globalAlpha=1;ctx.lineCap='round';ctx.strokeStyle='#ffdb78';ctx.lineWidth=calm?4:12;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.strokeStyle='#fff8df';ctx.lineWidth=calm?2:5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(tx,ty);ctx.stroke();
    ctx.translate(tx,ty);ctx.rotate(Math.atan2(by-sy,bx-sx));let s=Math.max(9,w*.035);
    ctx.fillStyle='#fff3d4';ctx.fillRect(-2*s,-s*.55,4*s,s*1.1);ctx.fillStyle='#b92843';
    for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(-2*s+j*s,-s*.55);ctx.lineTo(-1.55*s+j*s,-s*.55);ctx.lineTo(-1.8*s+j*s,s*.55);ctx.lineTo(-2.25*s+j*s,s*.55);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#f9db85';ctx.beginPath();ctx.moveTo(2*s,-s*.55);ctx.lineTo(3*s,0);ctx.lineTo(2*s,s*.55);ctx.fill();ctx.restore();
  }
  function drawFire(dt,isBoss,bx,by){
    ctx.lineCap='round';
    lasers=lasers.filter(b=>{
      if(dt>0){
        if(b.guide&&!b.guide.destroyed&&b.guide.y<b.y-12){
          const dx=b.guide.x-b.x,dy=b.guide.y-b.y,mag=Math.hypot(dx,dy),turn=Math.min(.21,dt*8);
          const nx=b.dx*(1-turn)+dx/mag*turn,ny=b.dy*(1-turn)+dy/mag*turn,norm=Math.hypot(nx,ny);
          b.dx=nx/norm;b.dy=ny/norm;b.vx=b.dx*b.speed;b.vy=b.dy*b.speed;
        }
        b.life-=dt;b.distance+=b.speed*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
        if(b.life<=0||b.x< -42||b.x>w+42||b.y< -36||b.y>h+45)return false;
        if(collision(b,isBoss,bx,by)){if(b.hostile)shieldTo=clock+.22;return false;}
      }
      const line=(x1,y1,x2,y2,colour,width,alpha)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();};
      if(christmas&&b.gift>=0){drawGift(b);return true;}
      if(b.kit.missile){
        const tail=n=>Math.min(n,b.distance);
        const trail=tail(b.kit.spread?23:30);
        line(b.x-b.dx*trail,b.y-b.dy*trail,b.x-b.dx*tail(4),b.y-b.dy*tail(4),b.kit.paint,b.kit.spread?4.5:8,.53);
        line(b.x-b.dx*tail(12),b.y-b.dy*tail(12),b.x,b.y,b.kit.paint,b.kit.spread?5.4:9,.94);
        line(b.x-b.dx*tail(5),b.y-b.dy*tail(5),b.x,b.y,'#fff7dd',3.1,1);
      }else{
        const len=Math.min(b.distance,b.len*(b.kit.beam??(b.kit.id==='nova'?2.3:1))),x2=b.x-b.dx*len,y2=b.y-b.dy*len;
        line(x2,y2,b.x,b.y,b.kit.paint,b.hostile?7:b.kit.weight??(b.kit.id==='nova'?12:5.5),.72);
        line(x2,y2,b.x,b.y,b.hostile?b.kit.core:'#fff6ba',b.kit.beam||b.kit.id==='nova'?3:1.65,.99);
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
    const q=Math.min(BOSS_PHASE,Math.floor(progress/SECTION_MS));
    const charge=clamp((progress-SECTION_MS*BOSS_PHASE)/SECTION_MS,0,1);
    if(!finale&&q===BOSS_PHASE&&!held){
      const band=charge>=.86?2:charge>=.50?1:0;
      if(band>phaserBand){phaserBand=band;fx('phaserCharge'+band);}
    }
    const speed=[2.42,2.95,4.15,3.52,1.92][q];
    const middleX=w*.5;
    const motionTime=calm?0:clock;
    const zoom=calm?1:1.20+.14*(1+Math.sin(motionTime*(q>=2&&q<BOSS_PHASE?.82:.53)-1.1));
    const driftX=calm?0:w*(.048*Math.sin(motionTime*.39)+.018*Math.sin(motionTime*.79));
    const driftY=calm?0:(mission.clientHeight||h)*(.036*Math.sin(motionTime*.43)+.012*Math.sin(motionTime*.91));
    vanishing=focusPoint(q,zoom,driftX,driftY);
    const enter=Math.min(1,Math.max(0,(progress-SECTION_MS*BOSS_PHASE)/2200));
    const emergence=enter*enter*(3-2*enter);
    const bx=finale?.aimX??(vanishing.x+(calm?0:w*.036*Math.sin(motionTime*.96)*emergence));
    const by=finale?.aimY??(vanishing.y+(h*.34-vanishing.y)*emergence+(calm?0:h*.022*Math.sin(motionTime*1.16)*emergence));
    const bossWidth=Math.min(w*.90,590)*(.048+.95*emergence);
    if(!held&&!calm&&(clock>=targetAt||pilotTarget?.destroyed)){
      const options=aliens.filter(e=>e.t>.17&&e.t<.84&&!e.destroyed&&Number.isFinite(e.x)&&Number.isFinite(e.y)).sort((a,b)=>a.x-b.x);
      const useBoss=q===BOSS_PHASE&&emergence>.7&&(turn%3!==1||!options.length);
      pilotTarget=useBoss?null:options[turn%Math.max(options.length,1)]||null;
      kind=useBoss?'boss':'scout';
      if(pilotTarget||useBoss){turn++;targetAt=clock+.62;}else targetAt=clock+.067;
    }
    const shipSize=Math.min(w*(q===BOSS_PHASE?.54:.60),q===BOSS_PHASE?271:304);
    const edge=shipSize*.50+Math.max(4,w*.023);
    const targetCoreX=bx;
    if(!Number.isFinite(pilotX)||calm)pilotX=middleX;
    const goal=finale?bx:kind==='boss'?targetCoreX:pilotTarget?.x??zonePoint(q).x;
    const aimX=clamp(Number.isFinite(goal)?goal:middleX,edge,w-edge);
    const strafe=!held&&!calm?clamp((aimX-pilotX)*8,-w*.88,w*.88):0;
    pilotX=clamp(pilotX+strafe*dt,edge,w-edge);
    const thrust=held?.33:Math.min(1.65,.84+Math.abs(strafe)/Math.max(1,w)*.5+(q>=2&&q<BOSS_PHASE?.43:0)+(finale?.35:0));
    ship.style.setProperty('--thrust',thrust.toFixed(2));
    // Bank follows the actual velocity, smoothly levelling as the ship settles.
    // Pausing freezes that pose; reduced-motion is intentionally level.
    bank=calm?0:held?bank:window.PlaqueBank.step(bank,strafe,w,dt,!!finale?.burst);
    const angle=bank,bankScale=window.PlaqueBank.scale(angle);
    const x=pilotX,y=Math.min(h*(q===BOSS_PHASE?.81:.76),h-shipSize*.153-Math.min(34,h*.12));
    ship.dataset.bank=angle<-.035?'left':angle>.035?'right':'level';
    livePilot={x,y,angle,width:shipSize};
    boss.style.opacity=finale&&finale.burst?'0':String(Math.min(1,.22+enter*4));
    if(clock-lastBossImpact>.12)boss.dataset.hit='false';
    const chargePercent=q===BOSS_PHASE&&bossHP>0?Math.round(charge*100):0;
    const chargeValue=String(chargePercent);
    const chargeWidth=chargeValue+'%';
    if(chargeBar&&chargeBar.style.width!==chargeWidth)chargeBar.style.width=chargeWidth;
    if(chargeMeter&&chargeMeter.getAttribute('aria-valuenow')!==chargeValue)chargeMeter.setAttribute('aria-valuenow',chargeValue);
    const meterBand=chargePercent>=98?'full':chargePercent>=86?'hot':chargePercent>=50?'building':'idle';
    if(hp.dataset.chargeBand!==meterBand)hp.dataset.chargeBand=meterBand;
    if(chargeStatus){
      const state=christmas?(bossHP===0?'TURKEY DEFEATED':finale?'ELF PEPPERMINT FINALE':q===BOSS_PHASE?'HOLIDAY CHARGE · '+chargeValue+'%':'SANTA’S GIFT DELIVERY'):bossHP===0?'CORE DESTROYED':finale?'PHASER FIRED':q===BOSS_PHASE?'PHASER CHARGE · '+chargeValue+'%':'PHASER STANDING BY';
      if(chargeStatus.textContent!==state)chargeStatus.textContent=state;
    }
    if(defence){
      const point=zonePoint(q);
      defence.style.left=point.x+'px';defence.style.top=point.y+'px';
      defence.dataset.live=String(progress>0&&!finale&&q!==BOSS_PHASE);
      defence.dataset.surface=String(moment());
      if(defenceTag)defenceTag.textContent=q===BOSS_PHASE?(mission.dataset.frontRow==='bottom'?'BOTTOM FRONT':'TOP FRONT'):zones[q].label;
      defence.style.setProperty('--charge-level',String((progress%SECTION_MS)/SECTION_MS));
    }
    if(q!==shownQ&&progress>0){
      shownQ=q;lastSurface=-1;bannerUntil=clock+1.28;deflections=defenceKit?.charges??0;showDeflections();
      if(stageCopy)stageCopy.textContent=(christmas?holidayEvents:newYearBoss?newYearEvents:events)[q];
      if(defenceTag&&q!==BOSS_PHASE)defenceTag.textContent=zones[q].label;
      if(q>0){
        for(const z of aliens){z.destroyed=true;z.el.remove();}aliens=[];
        pilotTarget=null;targetAt=clock+.20;nextWave=clock+.13;lasers=[];sparks=[];
        if(q===2)fx('warp');
        if(q===BOSS_PHASE)nextBossShot=clock+1.35;
      }
    }
    if(progress>0 && moment()!==lastSurface && !finale){
      lastSurface=moment();
      if(lastSurface===2){fx('charge');reaction(1,'COUNTERATTACK READY',true);}
    }
    if(stageCard)stageCard.dataset.visible=String((!calm||!!finale)&&clock<bannerUntil);
    if(cut&&clock>=cutUntil)cut.dataset.visible='false';
    ship.dataset.muzzle=String(!held&&!calm&&clock<muzzleHeat);
    place(ship,x,y,shipSize,angle);
    ship.style.transform+=' scaleX('+bankScale.toFixed(4)+')';
    place(boss,bx,by,bossWidth,0);
    hp.style.opacity=q===BOSS_PHASE?String(Math.min(1,enter*1.75)):'1';
    hp.style.top=(q===BOSS_PHASE?Math.min(h*.61,by+bossWidth*.32):h*.48)+'px';
    field.style.setProperty('--field-x',driftX.toFixed(2)+'px');
    field.style.setProperty('--field-y',driftY.toFixed(2)+'px');
    field.style.setProperty('--field-zoom',String(zoom));
    ctx.clearRect(0,0,w,h);
    if(!calm){
      const step=held?0:dt;
      drawForward(step,speed,q,vanishing.x,vanishing.y);
      if(step>0 && !finale){
        updateAliens(step,q);
        if(q===BOSS_PHASE&&clock>=nextBossShot){
          if(newYearBoss){bossGuns(bx,by,bossWidth).forEach((g,i)=>{enemyShot(g.x,g.y,zonePoint(q).x+(i-1)*shipSize*.22,y,340,BOSS_PHASE);enemyShot(g.x,g.y,zonePoint(q).x+(i-1)*shipSize*.37+Math.sin(clock)*shipSize*.12,y,280,BOSS_PHASE);});}else (christmas?turkeyEyes(bx,by,bossWidth):bossGuns(bx,by,bossWidth)).forEach((g,i)=>enemyShot(g.x,g.y,christmas?x:zonePoint(q).x+(i-1)*shipSize*.13,y,392,BOSS_PHASE));
          if(christmas)eyeBeamUntil=clock+.63;
          nextBossShot=clock+(newYearBoss?rand(1.10,1.45):rand(1.25,1.72));reaction(2,newYearBoss?'CHRONOSTAR STARBURST':'MOTHERSHIP VOLLEY');
        }
        if(clock>=nextVolley){
          const hasTarget=kind==='boss'?emergence>.65:pilotTarget && !pilotTarget.destroyed && pilotTarget.y<y-h*.065;
          if(loadout.spread||(hasTarget&&Math.abs(aimX-x)<w*.067)){
            const tx=kind==='boss'?targetCoreX:pilotTarget?.x??x;
            const ty=kind==='boss'?by:pilotTarget?pilotTarget.y+12:y-200;
            fire(x,y,angle,shipSize,tx,ty);nextVolley=clock+[.44,.38,.31,.29,.42][q]*loadout.rate;
          }
        }
      }
      if(deflections>0&&!finale){
        ctx.save();ctx.strokeStyle=defenceKit.paint;ctx.lineWidth=1.6;
        ctx.globalAlpha=.22+Math.min(.34,deflections*.05);
        const radius=Math.max(13,shipSize*defenceKit.reach);
        ctx.beginPath();ctx.ellipse(x,y,radius*bankScale,radius*.84,angle,0,Math.PI*2);ctx.stroke();ctx.restore();
      }
      drawFire(step,q===BOSS_PHASE,bx,by);drawScoutBlasts();
      const engine=fittedRig?.engine?window.PlaqueBank.point(x,y,shipSize,angle,bankScale,fittedRig.engine):{x,y};
      damageEffects(engine.x,engine.y,shipSize,damageBand(playerHull),clock,true);
      if(q===BOSS_PHASE&&!finale?.burst)damageEffects(bx,by,bossWidth,damageBand(bossHP),clock);
      for(const z of aliens)if(!z.destroyed&&z.t>.40)damageEffects(z.x,z.y,z.width,damageBand(z.hp,z.maxHP),clock);
    }else{
      for(const z of aliens)z.el.remove();aliens=[];
      if(q<BOSS_PHASE){paintEnemyType(scout,q);scout.style.visibility='visible';place(scout,vanishing.x,vanishing.y,w*.25,0);}
      else scout.style.visibility='hidden';
    }
    if(christmas&&q===BOSS_PHASE&&!finale&&emergence>.65&&!held){
      const beam=calm?((progress%2200)<460?.75:0):clamp((eyeBeamUntil-clock)/.18,0,1);
      if(beam>0)paintTurkeyEyeBeams(bx,by,bossWidth,x,y-shipSize*.08,beam);
    }
    if(q===BOSS_PHASE&&ctx.arc){
      const phaser=fittedRig?.phaser?window.PlaqueBank.point(x,y,shipSize,angle,bankScale,fittedRig.phaser):{x,y:y-shipSize*.176};
      const px=phaser.x,py=phaser.y;
      if(!finale)drawCharge(px,py,shipSize,charge,calm);
      else{
        const age=clock-finale.at;
        if(christmas){
          holidayCinema(age);
          if(age>=1.9&&!finale.shot){finale.shot=true;fx('finisher');}
          if(age>=5.4&&!finale.burst)explode(bx,by,calm);
          if(age>=9.7){const done=finale.done;finale=null;clearHolidayCinema();done();return;}
        }else{
          if(!finale.shot){finale.shot=true;mission.dataset.finale='firing';fx('finisher');}
          if(age<PHASER_HIT)drawBeam(px,py,bx,by,age,calm);
          if(age>=PHASER_HIT&&!finale.burst)explode(bx,by,calm);
          if(finale.burst){const t=clock-finale.burstAt;if(!calm)drawBlast(bx,by,t);if(t>=(calm?1.25:newYearEve?4.9:AFTERSHOCK)){const done=finale.done;finale=null;done();return;}}
        }
      }
    }
    frame=requestAnimationFrame(paint);
  }
  function damageEffects(x,y,size,band,time,engine=false){
    if(!band)return;
    ctx.save();
    for(let i=0;i<band*2;i++){
      const t=(time*.42+i*.19)%1, drift=(i%2?1:-1)*size*.09*t;
      ctx.globalAlpha=(1-t)*(.13+band*.045);ctx.fillStyle='#342b42';
      ctx.beginPath();ctx.arc(x+drift+(i%3-1)*size*.065,y+(engine?size*.07:-size*.03)+(engine?1:-1)*size*.18*t,Math.max(1,size*(.015+t*.041)),0,Math.PI*2);ctx.fill();
    }
    if(band>=2){for(let i=0;i<3;i++){const t=(time*.62+i*.29)%1;ctx.globalAlpha=(1-t)*.65;ctx.strokeStyle=i%2?'#f5bd7c':'#ffc998';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+(i-1)*size*.09,y+size*.04);ctx.lineTo(x+(i-1)*size*.13+(i%2?1:-1)*size*.08*t,y+size*.04+size*.11*t);ctx.stroke();}}
    ctx.restore();
  }
  function drawCharge(x,y,shipWidth,amount,calm){
    const r=Math.max(4,shipWidth*(.018+.049*amount));
    ctx.save();
    ctx.strokeStyle='#6feeff';ctx.lineWidth=1.6;ctx.globalAlpha=.68;
    ctx.beginPath();ctx.arc(x,y,r*1.65,-Math.PI/2,-Math.PI/2+amount*Math.PI*2);ctx.stroke();
    if(!calm){
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7+clock*(1.4+amount*2.2),d=r*(2+.5*Math.sin(clock*3+i));
        ctx.globalAlpha=.37+.38*amount;ctx.fillStyle=i%2?'#cb9aff':'#7ff9ff';
        ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,1.3+amount*1.2,0,Math.PI*2);ctx.fill();
      }
      ctx.shadowColor='#63dfff';ctx.shadowBlur=8+amount*14;
    }
    ctx.globalAlpha=.6+amount*.35;ctx.fillStyle='#c3fbff';ctx.beginPath();ctx.arc(x,y,r*.51,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function drawBeam(x,y,bx,by,age,calm){
    const k=clamp(age/.20,0,1),end=k*k*(3-2*k),tx=x+(bx-x)*end,ty=y+(by-y)*end;
    const width=Math.max(14,Math.min(72,w*.112))*(.82+.18*k);
    ctx.save();ctx.lineCap='round';
    for(const [colour,ratio,alpha] of [[finishSkin.glow,1.95,.29],[finishSkin.outer,1.30,.53],[finishSkin.main,.84,.9],[finishSkin.inner,.37,1]]){
      ctx.strokeStyle=colour;ctx.lineWidth=width*ratio*(calm?.55:1);ctx.globalAlpha=alpha;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
    }
    ctx.restore();
  }
  function drawScoutBlasts(){
    if(!ctx.arc||!ctx.fillRect)return;
    bursts=bursts.filter(b=>{
      const t=clock-b.at;if(t>=.68)return false;
      ctx.save();
      const s=b.size,k=Math.min(1,t/.48),fade=1-t/.68;
      ctx.globalAlpha=Math.max(0,fade*.84);ctx.strokeStyle='#ffc173';ctx.lineWidth=Math.max(1,(1-k)*s*.082);
      ctx.beginPath();ctx.arc(b.x,b.y,Math.max(2,s*(.12+k*.97)),0,2*Math.PI);ctx.stroke();
      for(let i=0;i<9;i++){
        const a=i*2.4,d=s*(.12+t*(1.18+i%3*.24)),r=s*(.13+(i%3)*.073)*(1-k*.80);
        ctx.fillStyle=['#ffe8a4','#f5a355','#ce584e'][i%3];ctx.globalAlpha=Math.max(0,fade*(1-i%3*.16));
        ctx.beginPath();ctx.arc(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d*.8,Math.max(1.2,r),0,2*Math.PI);ctx.fill();
      }
      b.shards.forEach((p,i)=>{
        ctx.save();ctx.translate(b.x+p.vx*t,b.y+p.vy*t+t*t*25);ctx.rotate(p.spin*t);
        ctx.globalAlpha=Math.max(0,fade*.94);ctx.fillStyle=['#ffdd86','#ef8252','#9d5266'][i%3];
        ctx.fillRect(-p.s/2,-p.s/2,p.s*(1+k*.9),p.s*.55);ctx.restore();
      });
      ctx.restore();return true;
    });
  }
  function explode(x,y,calm){
    bossHP=0;boss.dataset.damage='3';finale.burst=true;finale.burstAt=clock;boss.style.opacity='0';
    mission.dataset.finale='detonated';
    mission.style?.setProperty('--blast-x',x+'px');mission.style?.setProperty('--blast-y',y+'px');
    if(!calm)for(let i=0;i<10;i++)flash(x+rand(-74,74),y+rand(-39,39),'burst',i%2?finishSkin.rings[0]:finishSkin.hot);
    fx('explosion');if(stageCopy)stageCopy.textContent=christmas?'TURKEY SENT BACK TO THE NORTH POLE!':newYearBoss?'CHRONOSTAR DREADNOUGHT DEFEATED!':newYearEve?'MOTHERSHIP DESTROYED FOR THE FINAL TIME!':'MOTHERSHIP DESTROYED';
    bannerUntil=clock+1.44;
  }
  function drawBlast(x,y,t){
    const span=Math.max(w,h),unit=Math.min(w,h),fade=clamp(1-t/AFTERSHOCK,0,1);
    ctx.save();
    // A hot core, an expanding horizontal shockwave and slower glowing wreckage.
    const radius=unit*(.07+.63*Math.min(t*1.25,1))*(1+t*.3);
    const core=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,radius));
    core.addColorStop(0,finishSkin.inner);core.addColorStop(.19,finishSkin.rings[0]);core.addColorStop(.45,finishSkin.hot);core.addColorStop(.74,'#b927714c');core.addColorStop(1,'#41144300');
    ctx.globalAlpha=fade*fade*.95;ctx.fillStyle=core;
    ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fill();
    for(let i=0;i<3;i++){
      const age=t-i*.115;if(age<0)continue;
      const r=span*(.025+age*(.71-i*.084)),a=clamp(1-age/(1.46+i*.19),0,1);
      ctx.strokeStyle=finishSkin.rings[i];ctx.lineWidth=(7-i*1.75)*a+.5;
      ctx.globalAlpha=a*(.90-i*.16);
      ctx.beginPath();ctx.ellipse(x,y,Math.max(2,r),Math.max(1,r*(i===2?.63:.245)),i===2?-.16:-.08,0,2*Math.PI);ctx.stroke();
    }
    for(let i=0;i<62;i++){
      const a=i*2.39996,e=(i*53%101)/101,d=unit*(.032+t*(.17+e*.67));
      const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.72+t*t*16;
      const length=unit*(.009+e*.045)*fade;
      ctx.globalAlpha=fade*(.48+e*.50);
      ctx.strokeStyle=(app.dataset?.plaqueNewYear?['#fff0af','#ffd071','#e395ff','#9ddfff']:['#fff0af','#ffb45b','#eb665a','#9d648e'])[i%4];ctx.lineWidth=1+e*4.8;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-Math.cos(a)*length,py-Math.sin(a)*length*.7);ctx.stroke();
      if(i%7===0){ctx.save();ctx.translate(px,py);ctx.rotate(a+t*(i%3-1)*2);ctx.fillStyle=i%2?'#f89166':'#ffc574';ctx.fillRect(-length*.25,-length*.16,length*.5,length*.32);ctx.restore();}
    }
    ctx.restore();
  }
  function start(kit=stock,options={}){
    if(active)stop();
    clearHolidayCinema();loadout=kit||stock;fittedRig=options.rig??null;bank=0;ship.dataset.bank="level";
    christmas=options.christmas===true;mission.toggleAttribute?.('data-christmas-flight',christmas);
    newYearBoss=!christmas&&(options.chapter===2||app.dataset?.plaqueChapter==='2'||app.dataset?.plaqueNewYear==='day');newYearEve=!christmas&&app.dataset?.plaqueNewYear==='eve';mission.toggleAttribute?.('data-newyear-battle',newYearBoss);mission.toggleAttribute?.('data-newyear-eve',newYearEve);
    playerHull=100;ship.dataset.damage='0';boss.dataset.damage='0';
    defenceKit=options.deflector??null;deflections=defenceKit?.charges??0;
    finishSkin=christmas?{glow:'#ffb173',outer:'#e83c4a',main:'#f4ca66',inner:'#fff6da',hot:'#ee454d',rings:['#fff2a4','#f42b45','#60e5be']}:options.finisher?.finish??stockFinish;
    showDeflections();
    active=true;last=0;clock=0;progress=0;nextVolley=.29;nextWave=.10;nextImpact=-5;nextEnemySound=-5;nextBossShot=0;
    lastCut=-8;cutUntil=0;shownQ=-1;lastSurface=-1;bannerUntil=0;dodges=0;shieldTo=0;
    lasers=[];sparks=[];bursts=[];nextDetonation=-5;muzzleHeat=0;ship.dataset.ordnance=String(!!(loadout.count%2));pilotX=null;pilotTarget=null;targetAt=0;kind='scout';turn=0;bossHP=100;lastBossImpact=-4;finale=null;phaserBand=-1;
    paintEnemyType(scout,0);scout.style.visibility='hidden';ship.dataset.shield='false';delete mission.dataset.finale;
    if(cut)cut.dataset.visible='false';if(stageCard)stageCard.dataset.visible='false';
    mission.classList.add('live-flight');seed();resize();frame=requestAnimationFrame(paint);
  }
  function stop(){
    clearHolidayCinema();active=false;christmas=false;newYearBoss=false;newYearEve=false;mission.removeAttribute?.('data-newyear-eve');mission.removeAttribute?.('data-newyear-battle');ship.dataset.damage='0';boss.dataset.damage='0';bank=0;fittedRig=null;ship.dataset.bank='level';mission.removeAttribute?.('data-christmas-flight');bursts=[];cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h);
    for(const z of aliens)z.el.remove();aliens=[];
    if(cut)cut.dataset.visible='false';if(stageCard)stageCard.dataset.visible='false';
  }
  function finish(done){
    if(!active){done();return;}
    progress=SECTION_MS*(BOSS_PHASE+1);finale={done,at:clock,shot:false,burst:false};
    mission.dataset.finale='firing';
    if(christmas)holidayCinema(0);
    for(const z of aliens)z.el.remove();aliens=[];lasers=[];
    if(stageCopy)stageCopy.textContent=christmas?'ELF PEPPERMINT FINALE!':'MEGA ULTRA PHASER';
    bannerUntil=clock+.43;
  }
  return {start,stop,finish,setProgress:ms=>{progress=ms;}};
};
