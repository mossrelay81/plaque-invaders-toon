'use strict';
(() => {
 const EVE='2026-12-31',DAY='2027-01-01';
 const stories={
  'eve-morning':{chapter:'CHAPTER ONE · MIDNIGHT MISSION',title:'The last stand',steps:[
   ['boss','MOTHERSHIP','You may have chased my fleet away, pilot. But I am not finished yet!','The Mothership returns tonight.'],
   ['charge','GROUND CONTROL','Oscar, your brush charged the Mega Ultra Phaser! Let’s send that fleet packing.','Crystal Bay is safe for now.'],
   ['burst','COMET CREW','Direct hit! The enemy is retreating.','One final encounter remains.'],
   ['escape','GROUND CONTROL','Great work, pilot. Get your ship ready for tonight’s final battle.','The last stand awaits.'],
   ['signal','MYSTERY SIGNAL','A signal from beyond the stars… something new is coming.','Tomorrow: Chapter Two · First Light 2027']
  ]},
  'eve-evening':{chapter:'CHAPTER ONE · FINAL MISSION',title:'The Mothership’s last stand',steps:[
   ['boss','MOTHERSHIP','Crystal Bay will never see the dawn! I’m taking every crystal with me!','FINAL ENCOUNTER · MOTHERSHIP'],
   ['charge','GROUND CONTROL','Oscar! Mega Ultra Phaser is at full power. All systems ready… FIRE!','COMET CREW · PHASER AT 100%'],
   ['burst','MOTHERSHIP','WHAT?! The core is breaking apart! My fleet… my crystals… NOOO!','DIRECT HIT · THE MOTHERSHIP IS BREAKING UP'],
   ['escape','GROUND CONTROL','Get clear! You did it, Oscar! The Mothership is gone for good!','CHAPTER ONE COMPLETE · CRYSTAL BAY IS SAFE'],
   ['signal','UNKNOWN TRANSMISSION','Pilot… the Chronostar Dreadnought has stolen the first light. We need your help.','TOMORROW · CHAPTER TWO · FIRST LIGHT 2027']
  ]},
  'day':{chapter:'CHAPTER TWO · FIRST LIGHT 2027',title:'Bring back the dawn',steps:[
   ['boss','CHRONOSTAR','The stars belong to me! Your world will stay in darkness!','CHRONOSTAR DREADNOUGHT'],
   ['charge','GROUND CONTROL','Oscar, focus the phaser on the clock core. It’s time to bring the dawn back!','ALL SYSTEMS READY'],
   ['burst','CHRONOSTAR','My time core! Noooo… the light is escaping!','DIRECT HIT · CHRONOSTAR DEFEATED'],
   ['escape','COMET CREW','Look at those stars, Oscar! You did it! Happy New Year, pilot.','THE DAWN RETURNS · FIRST LIGHT 2027'],
   ['signal','GROUND CONTROL','The galaxy is a big place. Keep your ship ready for our next adventure.','CHAPTER TWO COMPLETE · TO BE CONTINUED']
  ]}
 };
 const forSlot=slot=>slot?.day===EVE?(slot.bit===2?'eve-evening':slot.bit===1?'eve-morning':null):slot?.day>=DAY&&[1,2].includes(slot.bit)?'day':null;
 // A chapter ending plays automatically for its first real brush. Subsequent
 // normal missions keep that chapter's battle and rewards, with replay available.
 const autoStory=(slot,ledger={})=>{
  const key=forSlot(slot);if(!key)return false;
  if(key!=='day')return true;
  return !Object.entries(ledger).some(([d,m])=>d>=DAY&&d<=slot.day&&(d<slot.day?m>0:!!(m&(slot.bit===2?1:0))));
 };
 const replaySlot=(today,ledger={})=>{
  if(today<EVE)return null;
  const days=Object.keys(ledger).filter(d=>d>=EVE&&d<=today).sort().reverse();
  for(const day of days){const mask=ledger[day]||0;if(mask&2)return {day,bit:2};if(mask&1)return {day,bit:1};}
  // Story archive is read-only. After the New Year, never make the old
  // cinematic depend on a recent ledger entry or on finishing a new brush.
  return today>=DAY?{day:EVE,bit:2}:null;
 };
 const chapterOneArchive=today=>today>=DAY?{day:EVE,bit:2}:null;
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports={forSlot,replaySlot,autoStory,chapterOneArchive,stories};return;}
 let timer=0,active=null;
 const el=id=>document.getElementById(id);
 const stop=()=>{clearTimeout(timer);timer=0;active=null};
 const advance=()=>{if(!active)return;if(active.index>=active.story.steps.length-1){const done=active.onDone;stop();done?.();}else show(active.index+1)};
 function show(index){
  if(!active)return;
  clearTimeout(timer);timer=0;active.index=index;
  const {story,calm}=active,screen=el('story-film'),[stage,speaker,line,subtitle]=story.steps[index];
  screen.dataset.scene=stage;screen.dataset.calm=String(calm);screen.classList.remove('story-animate');void screen.offsetWidth;screen.classList.add('story-animate');
  el('story-step').textContent=String(index+1).padStart(2,'0')+' / '+String(story.steps.length).padStart(2,'0');
  el('story-speaker').textContent=speaker;el('story-line').textContent=line;el('story-subtitle').textContent=subtitle;
  el('story-next').textContent=index===story.steps.length-1?'Continue':'Next';
  el('story-skip').textContent=index===story.steps.length-1?'Replay':'Skip story';
  if(!calm)active.fx?.(stage==='charge'?'phaserCharge2':stage==='burst'?'explosion':stage==='escape'?'warp':stage==='signal'?'charge':'bossCue');
  // The ending never disappears automatically. Read at own pace on reduced
  // motion; otherwise cinematic cuts advance only to the persistent last card.
  if(!calm&&index<story.steps.length-1)timer=setTimeout(advance,[4800,4500,5000,4600][index]);
 }
 function play(slot,{rig,calm=false,onDone,fx}={}){
  const key=forSlot(slot);if(!key)return false;
  stop();
  const screen=el('story-film');if(!screen)return false;
  const story=stories[key];active={key,story,index:0,calm:calm||window.matchMedia('(prefers-reduced-motion: reduce)').matches,onDone,fx};
  screen.dataset.story=key;el('story-chapter').textContent=story.chapter;el('story-title').textContent=story.title;
  const fittings=screen.querySelector('.story-fittings');if(fittings)fittings.innerHTML=rig?.markup||'';
  el('story-next').onclick=advance;
  el('story-skip').onclick=()=>{if(!active)return;if(active.index===active.story.steps.length-1){show(0);return}const done=active.onDone;stop();done?.();};
  show(0);return true;
 }
 window.PlaqueStory={forSlot,replaySlot,autoStory,chapterOneArchive,play,stop};
})();
