'use strict';
/* Original procedural score, handcrafted for Toon Squadron. No sample downloads. */
window.PlaqueScore = function (announce) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ac, musicBus, fxBus, noise, timer, musicOn=true, fxOn=true, active=false, note=0, next=0, phase=0;
  const scheduled=new Set();
  const beat=60/138;
  const pitches=[[50,53,57,60],[46,50,53,57],[53,57,60,64],[48,52,55,58]];
  const motif=[74,0,77,81,0,77,72,0,74,0,79,77,0,72,69,0];
  const hz=(n)=>440*2**((n-69)/12);
  function unlock(){
    if(!Audio)return;
    try{
      if(!ac){
        ac=new Audio();
        const limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-13;limiter.ratio.value=7;limiter.connect(ac.destination);
        musicBus=ac.createGain();fxBus=ac.createGain();
        musicBus.gain.value=.43;fxBus.gain.value=.69;musicBus.connect(limiter);fxBus.connect(limiter);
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
    const p=i%16,bar=Math.floor(i/16),chord=pitches[(bar+(phase===3?2:0))%4];
    if([0,4,8,12].includes(p))play(t,124,39,.19,.43,'sine',musicBus,true);
    if(p===4||p===12){grit(t,.13,.105,'bandpass',1900,musicBus,true);play(t,178,110,.075,.09,'triangle',musicBus,true);}
    if(p%2===0||phase>=2)grit(t,.045,p%2===0?.029:.017,'highpass',4150,musicBus,true);
    if(p%2===0)play(t,hz(chord[p===6||p===14?2:0]-12),0,.17,p%4===0?.21:.13,'triangle',musicBus,true);
    const arp=chord[[0,2,1,3,1,2,3,2][p%8]]+(p>7?12:0);
    play(t,hz(arp+12),0,phase===2?.14:.11,p%4===0?.044:.025,'square',musicBus,true);
    const m=motif[(p+(bar%2?2:0))%16];
    if(m&&((phase>0)||bar%2===1)){
      const lead=m+(phase===2&&bar%2?5:phase===3?-2:0);
      play(t,hz(lead),hz(lead)*.997,.21,.048,'triangle',musicBus,true);
    }
    if(p===0)for(const n of chord.slice(0,3))play(t,hz(n+12),0,beat*3.8,.019,'triangle',musicBus,true);
  }
  function pump(){
    if(!active||!musicOn||!ac||ac.state!=='running')return;
    if(next<ac.currentTime)next=ac.currentTime+.025;
    while(next<ac.currentTime+.135){arrange(next,note++);next+=beat/4;}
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
  function begin(){note=0;phase=0;resume();}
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
      case 'player':play(t,890,270,.107,.135,'sawtooth',fxBus);break;
      case 'enemy':play(t,290,520,.18,.12,'square',fxBus);grit(t,.052,.04,'highpass',1900,fxBus);break;
      case 'hit':grit(t,.17,.145,'lowpass',1200,fxBus);play(t,115,41,.19,.13,'triangle',fxBus);break;
      case 'roll':play(t,210,560,.22,.10,'triangle',fxBus);break;
      case 'cue':[523,659,784].forEach((n,i)=>play(t+i*.08,n,0,.24,.22,'sine',fxBus));break;
      case 'count':play(t,475,0,.115,.18,'triangle',fxBus);break;
      case 'launch':[293,440,659].forEach((n,i)=>play(t+i*.055,n,n*1.4,.27,.19,'triangle',fxBus));break;
      case 'win':[523,659,784,1047].forEach((n,i)=>play(t+i*.105,n,0,.39,.19,'triangle',fxBus));break;
      case 'cargo':play(t,784,1047,.17,.20,'sine',fxBus);play(t+.14,1319,0,.25,.16,'triangle',fxBus);break;
    }
  }
  return {unlock,begin,resume,pause,configure,setPhase,fx};
};
