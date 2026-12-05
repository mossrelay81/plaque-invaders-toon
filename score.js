'use strict';
/* Original procedural score, handcrafted for Toon Squadron. No sample downloads. */
window.PlaqueScore = function (announce) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ac, musicBus, fxBus, noise, timer, musicOn=true, fxOn=true, active=false, note=0, next=0, phase=0, mode='mission';
  const scheduled=new Set();
  const beat=60/151;
  const pitches=[[50,53,57,62],[46,50,53,60],[48,52,55,60],[45,49,52,55],[50,53,57,62],[43,46,50,58],[46,50,53,62],[45,49,52,57]];
  const motif=[0,74,77,81,0,84,81,79,77,0,74,77,72,0,73,0];
  const hz=(n)=>440*2**((n-69)/12);
  function unlock(){
    if(!Audio)return;
    try{
      if(!ac){
        ac=new Audio();
        const limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-13;limiter.ratio.value=7;limiter.connect(ac.destination);
        musicBus=ac.createGain();fxBus=ac.createGain();
        musicBus.gain.value=.56;fxBus.gain.value=.76;musicBus.connect(limiter);fxBus.connect(limiter);
        noise=ac.createBuffer(1,Math.round(ac.sampleRate*.27),ac.sampleRate);
        const samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        ac.onstatechange=()=>announce(ac.state);
      }
      if(ac.state!=='running')ac.resume().then(()=>announce(ac.state)).catch(()=>{});
      announce(ac.state);
    }catch{}
  }
  function play(time,freq,to,len,volume,wave,bus,track=false){
    const osc=ac.createOscillator(),g=ac.createGain();
    osc.type=wave;osc.frequency.setValueAtTime(freq,time);
    if(to&&to!==freq)osc.frequency.exponentialRampToValueAtTime(to,time+len);
    g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),time+Math.min(len*.24,.022));
    g.gain.exponentialRampToValueAtTime(.0001,time+len);
    osc.connect(g);g.connect(bus);osc.start(time);osc.stop(time+len+.003);
    if(track){scheduled.add(osc);osc.onended=()=>scheduled.delete(osc);}
  }
  function grit(time,len,level,type,freq,bus,track=false){
    const src=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();
    src.buffer=noise;f.type=type;f.frequency.value=freq;
    g.gain.setValueAtTime(Math.max(.002,level),time);g.gain.exponentialRampToValueAtTime(.0001,time+len);
    src.connect(f);f.connect(g);g.connect(bus);src.start(time);src.stop(time+len);
    if(track){scheduled.add(src);src.onended=()=>scheduled.delete(src);}
  }
  function arrange(t,i){
    const p=i%16,bar=Math.floor(i/16),ending=bar%4===3;
    const chord=pitches[(bar+(phase===3?4:0))%pitches.length];
    if([0,6,8,11,14].includes(p)){
      play(t,152,35,.18,.40,'sine',musicBus,true);
      play(t,96,41,.080,.115,'triangle',musicBus,true);
    }
    if(p===4||p===12||ending&&p===15){
      grit(t,.16,.151,'bandpass',1700,musicBus,true);
      grit(t+.038,.12,.053,'highpass',2860,musicBus,true);
      play(t,182,94,.092,.126,'triangle',musicBus,true);
    }
    if(p%2===0||phase>=2||ending)grit(t,.052,p%2===0?.040:.022,'highpass',5500,musicBus,true);
    if(ending&&p>11)play(t,220-(p-12)*29,60,.12,.115,'sine',musicBus,true);
    if(p%2===0||[3,7,15].includes(p)){
      const root=chord[p===6||p===14?2:0]-12+(p===15?12:0);
      play(t,hz(root),0,.12,p%4===0?.19:.125,'triangle',musicBus,true);
      play(t,hz(root+12),hz(root+12)*.988,.092,.034,'sawtooth',musicBus,true);
    }
    const arp=chord[[0,2,1,3,1,2,3,2][p%8]]+(p>7?12:0);
    play(t,hz(arp+12),0,phase===2?.15:.091,p%4===0?.065:.036,'square',musicBus,true);
    if(![1,3,5,9,11,13].includes(p)){
      const m=motif[(p+(bar%2?2:0))%16];
      if(m){
        const lead=m+(phase===2&&bar%2?2:phase===3?-5:0);
        play(t,hz(lead),hz(lead)*1.005,.205,.086,'triangle',musicBus,true);
        play(t+.018,hz(lead)*.995,0,.18,.029,'square',musicBus,true);
      }
    }
    if(p===0||p===10||ending&&p===14){
      for(const n of chord.slice(0,3)){
        play(t,hz(n+12),hz(n+12)*.999,.31,.029,'sawtooth',musicBus,true);
        play(t+.009,hz(n)*1.003,0,.25,.037,'triangle',musicBus,true);
      }
    }
  }
  // A separate opening theme, not the mission loop. Brass-like stacked synths,
  // octave bass and gated drums ride the visual boot sequence.
  const titleNotes=[74,0,77,79,81,0,84,81,86,0,84,81,79,0,77,73,74,0,81,0,86,0,89,86,84,81,79,0,77,73,74,0];
  function titleArrange(t,i){
    const p=i%16, b=Math.floor(i/16), phrase=titleNotes[i%32];
    const cycle=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]];
    const chord=cycle[b%4];
    if([0,4,7,8,12,14].includes(p)){
      play(t,173,36,.23,.50,'sine',musicBus,true);
      if(p%4===0)play(t,hz(chord[0]-12),0,.15,.18,'triangle',musicBus,true);
    }
    if([4,12,15].includes(p)){
      grit(t,.19,.18,'bandpass',1800,musicBus,true);
      grit(t+.06,.095,.045,'highpass',3100,musicBus,true);
    }
    if(p%2===0)grit(t,.055,.03,'highpass',5700,musicBus,true);
    if([0,5,8,13].includes(p)){
      for(const n of chord){
        play(t,hz(n),hz(n)*.998,.39,.048,'sawtooth',musicBus,true);
        play(t+.025,hz(n+12)*1.003,0,.31,.025,'triangle',musicBus,true);
      }
    }
    if(phrase){
      play(t,hz(phrase),hz(phrase)*.996,.21,.132,'sawtooth',musicBus,true);
      play(t,hz(phrase-12),0,.24,.083,'triangle',musicBus,true);
      play(t+.09,hz(phrase)*1.004,0,.17,.034,'triangle',musicBus,true);
    }
    if(b%4===3&&p>10)play(t,215-(p-10)*19,63,.13,.14,'sine',musicBus,true);
  }
  function pump(){
    if(!active||!musicOn||!ac||ac.state!=='running')return;
    if(next<ac.currentTime)next=ac.currentTime+.025;
    while(next<ac.currentTime+.135){if(mode==='title')titleArrange(next,note++);else arrange(next,note++);next+=(mode==='title'?60/154:beat)/4;}
  }
  function freeze(){
    for(const v of scheduled){try{v.stop();}catch{}}
    scheduled.clear();clearInterval(timer);timer=null;
  }
  function resume(){
    active=true;
    if(!musicOn||timer)return;
    unlock();if(!ac)return;
    next=ac.currentTime+.045;pump();timer=setInterval(pump,42);
  }
  function begin(){freeze();mode='mission';note=0;phase=0;resume();}
  function title(){freeze();mode='title';note=0;phase=0;resume();}
  function pause(){active=false;freeze();}
  function configure(m,s){
    musicOn=m;fxOn=s;
    if(!m)freeze();else if(active)resume();
  }
  const setPhase=n=>{phase=n;};
  function fx(kind){
    if(!fxOn||!ac||ac.state!=='running')return;
    const t=ac.currentTime+.008;
    switch(kind){
      case 'player':play(t,1320,240,.115,.15,'sawtooth',fxBus);play(t+.012,710,178,.16,.105,'triangle',fxBus);grit(t,.031,.049,'highpass',3300,fxBus);break;
      case 'ion':play(t,1140,445,.092,.115,'square',fxBus);break;
      case 'triad':[1260,960,740].forEach((n,i)=>play(t+i*.018,n,252,.10,.086,'triangle',fxBus));break;
      case 'nova':play(t,288,120,.18,.19,'sawtooth',fxBus);play(t,1090,370,.12,.09,'triangle',fxBus);grit(t,.10,.067,'bandpass',1900,fxBus);break;
      case 'photon':play(t,182,530,.19,.15,'triangle',fxBus);grit(t,.17,.11,'bandpass',1350,fxBus);break;
      case 'spread':play(t,440,93,.16,.115,'sawtooth',fxBus);grit(t,.15,.095,'bandpass',2300,fxBus);break;
      case 'enemy':play(t,242,515,.18,.12,'square',fxBus);play(t+.05,410,132,.18,.07,'triangle',fxBus);grit(t,.063,.075,'highpass',1900,fxBus);break;
      case 'hit':grit(t,.22,.22,'lowpass',1740,fxBus);grit(t+.04,.11,.078,'bandpass',2500,fxBus);play(t,125,38,.26,.19,'triangle',fxBus);break;
      case 'bossHit':grit(t,.16,.17,'bandpass',770,fxBus);play(t,92,41,.18,.18,'sine',fxBus);break;
      case 'warp':grit(t,.25,.17,'bandpass',2200,fxBus);play(t,144,1350,.28,.18,'sawtooth',fxBus);play(t+.16,440,103,.23,.12,'triangle',fxBus);break;
      case 'finisher':play(t,150,1120,.2,.17,'triangle',fxBus);play(t+.09,1680,185,.23,.22,'sawtooth',fxBus);break;
      case 'explosion':grit(t,.27,.32,'lowpass',1200,fxBus);play(t,150,31,.48,.33,'sine',fxBus);grit(t+.08,.18,.11,'bandpass',2350,fxBus);break;
      case 'roll':play(t,210,560,.22,.10,'triangle',fxBus);break;
      case 'charge':play(t,252,620,.26,.14,'triangle',fxBus);play(t+.14,800,1300,.19,.08,'sine',fxBus);break;
      case 'cue':[523,659,784].forEach((n,i)=>play(t+i*.08,n,0,.24,.22,'sine',fxBus));break;
      case 'count':play(t,475,0,.115,.18,'triangle',fxBus);break;
      case 'launch':[293,440,659].forEach((n,i)=>play(t+i*.055,n,n*1.4,.27,.19,'triangle',fxBus));break;
      case 'win':[523,659,784,1047].forEach((n,i)=>play(t+i*.105,n,0,.39,.19,'triangle',fxBus));break;
      case 'cargo':play(t,784,1047,.17,.20,'sine',fxBus);play(t+.14,1319,0,.25,.16,'triangle',fxBus);break;
    }
  }
  return {unlock,begin,title,resume,pause,configure,setPhase,fx};
};
