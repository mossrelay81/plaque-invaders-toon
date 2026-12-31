'use strict';
/* Original procedural score, handcrafted for Plaque Invaders. No sample downloads. */
window.PlaqueScore = function (announce) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ac, musicBus, fxBus, noise, timer, musicOn=true, fxOn=true, active=false, note=0, next=0, phase=0, mode='mission';
  const scheduled=new Set();
  const beat=60/151;
  const pitches=[[50,53,57,62],[46,50,53,60],[48,52,55,60],[45,49,52,55],[50,53,57,62],[43,46,50,58],[46,50,53,62],[45,49,52,57]];
  const motif=[0,74,77,81,0,84,81,79,77,0,74,77,72,0,73,0];
  const hz=(n)=>440*2**((n-69)/12);
  const christmas=()=>document.getElementById('cabinet')?.dataset.plaSeason==='christmas';
  const ukTitleMonth=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'2-digit',day:'2-digit'});
  const christmasTitleNow=()=>{const p=Object.fromEntries(ukTitleMonth.formatToParts(new Date()).map(({type,value})=>[type,value]));return p.month==='12'||(p.month==='01'&&Number(p.day)<=5);};
  let titleSeason=null;
  function reportState(){
    if(!ac)return;
    announce(ac.state);
    if(ac.state==='running'&&timer&&active)pump();
  }
  function unlock(){
    if(!Audio)return;
    try{
      if(!ac){
        ac=new Audio();
        const limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-13;limiter.ratio.value=7;limiter.connect(ac.destination);
        musicBus=ac.createGain();fxBus=ac.createGain();
        musicBus.gain.value=musicOn?.56:0;fxBus.gain.value=fxOn?.76:0;musicBus.connect(limiter);fxBus.connect(limiter);
        noise=ac.createBuffer(1,Math.round(ac.sampleRate*.27),ac.sampleRate);
        const samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        ac.onstatechange=reportState;
      }
      if(ac.state!=='running')ac.resume().then(reportState).catch(()=>{});
      reportState();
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
  // Crystal Bay Overture. Original 16-bar adventure score: a brass call over
  // gated toms, a wider answer over pedal bass, minor bridge and final reprise.
  // It attacks on beat one, not after the picture or first paragraph has faded in.
  const titleChords=[
    [50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61],
    [50,57,62,66],[48,55,60,64],[43,50,55,59],[45,52,57,61],
    [47,54,59,62],[43,50,55,59],[52,59,64,67],[45,52,57,61],
    [50,57,62,66],[54,57,62,66],[43,50,55,59],[45,52,57,61]
  ];
  // Sixteenths elapsed within each bar, MIDI pitches, durations in seconds.
  const titlePhrases=[
    [[0,74,.38],[4,81,.26],[7,78,.16],[9,86,.45],[14,83,.17]],
    [[0,81,.32],[4,78,.21],[7,74,.22],[10,78,.20],[12,83,.29]],
    [[0,79,.33],[4,81,.19],[6,83,.19],[8,86,.43],[14,83,.16]],
    [[0,85,.29],[4,83,.19],[6,81,.18],[8,76,.36],[12,73,.19],[14,76,.16]],
    [[0,74,.27],[4,81,.23],[7,78,.17],[9,86,.45],[14,90,.16]],
    [[0,88,.29],[4,84,.24],[7,79,.18],[10,84,.20],[12,88,.31]],
    [[0,86,.34],[4,83,.17],[6,81,.20],[9,79,.36],[13,83,.20]],
    [[0,81,.24],[3,80,.15],[5,81,.24],[8,85,.30],[12,88,.28]],
    [[0,83,.46],[7,81,.17],[9,78,.25],[12,74,.26]],
    [[0,79,.41],[6,78,.19],[8,74,.39],[14,71,.18]],
    [[0,76,.28],[4,79,.18],[6,83,.19],[8,88,.50],[14,86,.16]],
    [[0,85,.26],[4,88,.25],[8,93,.47],[14,90,.19]],
    [[0,86,.52],[7,81,.20],[10,78,.19],[13,81,.16]],
    [[0,90,.29],[4,88,.21],[7,86,.48],[14,81,.15]],
    [[0,83,.31],[4,86,.19],[7,91,.39],[13,90,.15]],
    [[0,88,.31],[4,85,.22],[7,81,.19],[10,85,.20],[12,93,.27],[15,85,.13]]
  ];
  function brass(t,n,d,v){
    const f=hz(n);
    play(t,f,f*1.001,d,v,'sawtooth',musicBus,true);
    play(t+.006,f*.993,f,.90*d,v*.39,'square',musicBus,true);
    play(t+.010,f/2,0,d,v*.69,'triangle',musicBus,true);
  }
  function titleArrange(t,i){
    const p=i%16,b=Math.floor(i/16)%16,bridge=b>=8&&b<=10,fill=b%4===3;
    const chord=titleChords[b],root=chord[0]-(chord[0]>52?24:12);
    if([0,4,7,8,11,12,14].includes(p)){
      play(t,p===0?172:132,36,p===0?.20:.145,p===0?.39:.26,'sine',musicBus,true);
      play(t,p===0?109:91,44,.086,.095,'triangle',musicBus,true);
    }
    if(p===4||p===12||fill&&p>=13){
      grit(t,.115,p===4||p===12?.19:.12,'bandpass',1650+p*41,musicBus,true);
      grit(t+.025,.078,.058,'highpass',3200,musicBus,true);
      play(t,208-p*4,81,.106,.11,'triangle',musicBus,true);
    }
    if(p%2===0||fill&&p>9)grit(t,.045,p%4===0?.027:.017,'highpass',6100,musicBus,true);
    if(p===0&&[0,4,8,12].includes(b))grit(t,.24,.075,'highpass',3900,musicBus,true);
    if([0,2,5,7,8,10,12,15].includes(p)){
      const n=root+(p===5||p===15?7:p===7||p===10?12:0);
      play(t,hz(n),hz(n)*.997,.105,p%4===0?.19:.108,'triangle',musicBus,true);
      play(t+.006,hz(n+12),0,.09,.035,'sawtooth',musicBus,true);
    }
    if((p===0||p===7||p===12)&&!bridge||p===0&&bridge){
      for(const n of chord.slice(1)){
        play(t,hz(n),hz(n)*.998,bridge?.51:.25,.05,'sawtooth',musicBus,true);
        play(t+.015,hz(n+12)*1.004,0,.30,.029,'triangle',musicBus,true);
      }
    }
    if(p%2===1||b>=12&&p%4===2){
      const ch=chord[1+(Math.floor(p/2)%3)]+12;
      play(t,hz(ch),0,.12,bridge?.045:.029,'triangle',musicBus,true);
    }
    const hit=titlePhrases[b].find(event=>event[0]===p);
    if(hit){
      const [,n,d]=hit;
      brass(t,n,d,bridge?.088:p===0?.119:.101);
      if(!bridge&&(p===0||b>=12&&p===7))brass(t+.013,n-5,d*.81,.041);
      play(t+.108,hz(n)*1.002,0,Math.min(.16,d),.021,'square',musicBus,true);
    }
  }
  // The original mission music still uses these short sleigh jingles in December.
  function sleigh(t,v,accent=false){
    // Short, inharmonic metal partials over a brush of high-band jingle.
    const shake=(when,level)=>{
      grit(when,.073,level*.85,'bandpass',5400,musicBus,true);
      play(when,2365,0,.066,level*.86,'sine',musicBus,true);
      play(when+.009,3460,0,.048,level*.63,'sine',musicBus,true);
      play(when+.006,4525,0,.033,level*.36,'sine',musicBus,true);
    };
    shake(t,v);
    if(accent)shake(t+.037,v*.65);
  }
  // Shchedryk (Mykola Leontovych): public-domain four-note melodic cell,
  // voiced in a new E-minor three-quarter arrangement with arcade synthesis.
  const bellMotif=[[0,79,.29],[4,78,.14],[6,79,.15],[8,76,.30]];
  const bellBass=[40,40,36,47,40,43,36,47,40,38,36,47,40,43,47,40];
  const bellHarmony=[[64,67,71],[64,67,71],[60,64,67],[63,66,69],[64,67,71],[62,67,71],[64,67,72],[63,66,71],[64,67,71],[62,66,69],[60,64,67],[59,63,66],[64,67,71],[62,67,71],[63,66,69],[64,67,71]];
  function christmasTitle(t,i){
    const p=i%12,b=Math.floor(i/12)%16,root=bellBass[b],chord=bellHarmony[b],lift=b>=8&&b<12;
    // Square-wave lead carries the unmistakable G–F#–G–E rhythm, with an octave answer.
    const melody=bellMotif.find(note=>note[0]===p);
    if(melody){
      const [,n,len]=melody,f=hz(n);
      play(t,f,0,len,p===0?.147:.126,'square',musicBus,true);
      play(t+.008,f*2,0,Math.min(len,.13),.056,'triangle',musicBus,true);
      if(b>=4)play(t+.016,f*.5,0,len*.85,lift?.077:.043,'square',musicBus,true);
    }
    if(p===0||p===8){
      play(t,hz(root+(p===8?12:0)),0,p===0?.35:.24,p===0?.23:.124,'triangle',musicBus,true);
      if(p===0&&!lift)play(t,104,51,.112,.139,'sine',musicBus,true);
    }
    if(p===0||p===4||p===8){
      sleigh(t,p===0?.057:.040,p===0);
      if(p===4)grit(t,.07,.049,'bandpass',1700,musicBus,true);
    }
    if((b>=2&&p%2===1)||(lift&&p%2===0)){
      const n=chord[(p>>1)%3]+(lift?12:0);
      play(t,hz(n),0,.112,lift?.072:.041,'triangle',musicBus,true);
      if(lift&&p===11)play(t+.013,hz(n+12),0,.092,.033,'square',musicBus,true);
    }
    if(p===0&&b%4===3){
      for(const n of chord)play(t+.016,hz(n),0,.49,.048,'triangle',musicBus,true);
    }
  }

  // Traditional Auld Lang Syne: melody transcribed from page 3 of W.C. Peters & Sons,
  // Selection of Scotch Songs no.10 (1858 imprint, 1871 edition), Johns Hopkins Levy Collection:
  // https://levysheetmusic.mse.jhu.edu/sites/default/files/collection-pdfs/levy-098-010.pdf
  // Original 8-bit synthesis and accompanying rhythm; no external recording or edition artwork.
  // MIDI F-major vocal line, lengths in sixteenth notes (the original 2/4 phrasing).
  const auldSequence=[
    [60,2],[65,3],[65,1],[65,2],[69,2],
    [67,3],[65,1],[67,2],[69,2],
    [65,1],[65,3],[69,2],[72,2],
    [74,6],[74,2],
    [72,3],[69,1],[69,2],[65,2],
    [67,3],[65,1],[67,2],[69,2],
    [65,3],[62,1],[62,2],[60,2],
    [65,6],[0,2],
    [72,2],[72,3],[69,1],[69,2],[65,2],
    [67,3],[65,1],[67,2],[74,2],
    [72,3],[69,1],[69,2],[72,2],
    [74,6],[74,2],
    [72,3],[69,1],[69,2],[65,2],
    [67,3],[65,1],[67,2],[69,2],
    [65,3],[62,1],[62,2],[60,2],
    [65,6],[0,2]
  ];
  let auldStep=0;
  const auldHits=new Map(auldSequence.map(([n,len])=>{const at=auldStep;auldStep+=len;return [at,[n,len]];}));
  const auldHarmony=[[53,57,60],[53,57,60],[60,64,67],[53,57,60],[58,62,65],[53,57,60],[60,64,67],[53,57,60],
   [53,57,60],[53,57,60],[60,64,67],[53,57,60],[58,62,65],[53,57,60],[60,64,67],[53,57,60]];
  function newYearArrange(t,i,boss=false){
    const p=i%8,b=Math.floor(i/8)%16, chord=auldHarmony[b],hit=auldHits.get(i%auldStep),step=60/(boss?156:138)/4;
    if(hit&&hit[0]){const [n,d]=hit;play(t,hz(n+12),0,Math.max(.06,d*step*.92),.125,'square',musicBus,true);
      play(t+.008,hz(n),0,Math.max(.055,d*step*.85),.055,'triangle',musicBus,true);
      if(d>=3)play(t+.012,hz(n+24),0,.085,.033,'triangle',musicBus,true);}
    if(p===0||p===4){play(t,142,37,.14,.24,'sine',musicBus,true);
      play(t,hz(chord[0]-12+(p===4?7:0)),0,.22,.15,'triangle',musicBus,true);sleigh(t,.038,p===0);}
    if(p===2||p===6)grit(t,.085,boss?.10:.065,'bandpass',1400,musicBus,true);
    if(p%2===1)play(t,hz(chord[Math.floor(p/2)%3]+12),0,.084,.032,'square',musicBus,true);
    if(p===0||p===4)for(const n of chord)play(t+.012,hz(n),0,.19,.026,'triangle',musicBus,true);
  }
  // Separate boss composition: a low minor ostinato, dissonant stabs,
  // progressively faster drums, and a rising alarm that cuts at impact.
  let threat=0;
  const bossBass=[38,38,41,38,44,43,38,37,34,34,37,34,41,40,37,36];
  const bossLead=[62,0,65,0,68,67,65,0,61,0,64,0,67,68,0,73];
  function bossArrange(t,i){
    const p=i%16, b=Math.floor(i/16), high=threat>.60, urgent=threat>.87;
    const bass=bossBass[(p+(b%2?8:0))%16];
    if(p%2===0||high||p===7||p===15){
      play(t,hz(bass),0,.087,.15+threat*.07,'square',musicBus,true);
      if(p%4===0||urgent)play(t,hz(bass-12),hz(bass-12)*.84,.14,.24,'triangle',musicBus,true);
    }
    if([0,5,8,11].includes(p)||high&&p%2===0)play(t,125,32,.13,.34,'sine',musicBus,true);
    if(p===4||p===12||urgent&&p%2===1)grit(t,.105,urgent?.12:.17,'bandpass',1160+threat*1500,musicBus,true);
    if(high||p%2===0)grit(t,.042,.027+threat*.026,'highpass',5600,musicBus,true);
    if(p===0||p===8||high&&p===12){
      for(const offset of [0,3,6])play(t,hz(bass+24+offset),0,.18,.046+threat*.026,'sawtooth',musicBus,true);
    }
    const melodic=bossLead[p];
    if(melodic&&(high||p<9)){
      const m=melodic+(urgent?12:0);
      play(t,hz(m),hz(m)*.987,.12,.08+threat*.035,'square',musicBus,true);
    }
    if(urgent&&p%4===0)play(t,hz(73+p/4),hz(82+p/4),.125,.063,'triangle',musicBus,true);
  }
  function climax(){
    active=false;freeze();
    if(!musicOn||!ac||ac.state!=='running')return;
    const t=ac.currentTime+.01;
    // Cut the rhythm on impact, then a descending chip chord and sub hit.
    [50,53,56,62].forEach((n,j)=>play(t+j*.012,hz(n),hz(n-12),.58,.085,'square',musicBus));
    play(t,91,30,.7,.21,'sine',musicBus);
  }
  function pump(){
    if(!active||!musicOn||!ac||ac.state!=='running')return;
    if(next<ac.currentTime)next=ac.currentTime+(mode==='title'?.012:.025);
    const festive=christmas(), bells=mode==='title'&&christmasTitleNow(), holiday=window.PlaqueNewYear?.eventForDate?.()||'';
    const season=holiday?'auld':bells?'christmas':'regular';
    if(titleSeason!==null&&titleSeason!==season){
      for(const v of scheduled){try{v.stop();}catch{}}
      scheduled.clear();next=ac.currentTime+.012;note=0;
    }
    titleSeason=season;
    while(next<ac.currentTime+.135){
      if(holiday)newYearArrange(next,note,mode==='boss');
      else if(mode==='title')(bells?christmasTitle:titleArrange)(next,note);
      else if(mode==='boss'){bossArrange(next,note);if(festive&&note%16===4)sleigh(next,.023);}
      else{arrange(next,note);if(festive&&note%4===2)sleigh(next,.033,note%16===10);}
      note++;
      next+=(holiday?60/(mode==='boss'?156:138):mode==='title'?60/152:mode==='boss'?60/(112+threat*65):beat)/4;
    }
  }
  function freeze(){
    for(const v of scheduled){try{v.stop();}catch{}}
    scheduled.clear();clearInterval(timer);timer=null;
  }
  function resume(){
    active=true;
    if(!musicOn||timer)return;
    unlock();if(!ac)return;
    next=ac.currentTime+(mode==='title'?.012:.045);pump();timer=setInterval(pump,42);
  }
  function begin(){freeze();mode='mission';note=0;phase=0;resume();}
  function title(){
    if(mode==='title'&&active&&timer){if(ac?.state!=='running')unlock();return;}
    if(mode!=='title'){freeze();mode='title';note=0;phase=0;titleSeason=null;}
    resume();
  }
  function pause(){active=false;freeze();}
  function configure(m,s){
    musicOn=m;fxOn=s;
    if(musicBus)musicBus.gain.value=m?.56:0;
    if(fxBus)fxBus.gain.value=s?.76:0;
    if(!m)freeze();else if(active)resume();
  }
  const setPhase=n=>{
    phase=n;
    if(n===4&&mode!=='boss'){freeze();mode='boss';note=0;threat=0;resume();}
  };
  const pressure=n=>{threat=Math.min(1,Math.max(0,n));};
  let lastAlienCue=-Infinity;
  function fx(kind){
    if(!fxOn)return;
    const alien=kind==='alienA'||kind==='alienB'||kind==='alienC'||kind==='roboCatPurr'||kind==='roboCatPounce';
    if(alien&&(!ac||ac.state!=='running')){
      unlock();if(ac&&ac.state!=='running')ac.resume().then(()=>{if(ac.state==='running')fx(kind);}).catch(()=>{});
    }
    if(!ac||ac.state!=='running')return;
    if(alien){if(ac.currentTime-lastAlienCue<.28)return;lastAlienCue=ac.currentTime;}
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
      case 'scoutBurst':
      case 'heavyBurst': {
        const heavy=kind==='heavyBurst',n=heavy?.21:.15;
        grit(t,n,.24,'bandpass',heavy?1120:2120,fxBus);
        [219,147,98,72].forEach((pitch,i)=>play(t+i*.031,pitch*(heavy?.78:1),pitch*.68,.054,.115-i*.016,'square',fxBus));
        if(heavy){grit(t+.068,.17,.19,'lowpass',1120,fxBus);play(t,121,46,.21,.18,'triangle',fxBus);}
        else grit(t+.11,.069,.085,'lowpass',1020,fxBus);
        break;
      }
      case 'bossHit':grit(t,.16,.17,'bandpass',770,fxBus);play(t,92,41,.18,.18,'sine',fxBus);break;
      case 'warp':grit(t,.25,.17,'bandpass',2200,fxBus);play(t,144,1350,.28,.18,'sawtooth',fxBus);play(t+.16,440,103,.23,.12,'triangle',fxBus);break;
      case 'phaserCharge0':
      case 'phaserCharge1':
      case 'phaserCharge2': {
        const n=Number(kind.slice(-1)),hz=[138,208,311][n];
        play(t,hz,hz*1.8,.38,.069+n*.012,'triangle',fxBus);
        play(t+.12,hz*2,hz*2.6,.33,.049,'sine',fxBus);
        break;
      }
      case 'finisher':
        play(t,155,58,.41,.32,'sawtooth',fxBus);play(t,560,130,.37,.24,'triangle',fxBus);
        grit(t,.35,.25,'bandpass',1400,fxBus);break;
      case 'explosion':
        play(t,117,27,1.25,.39,'sine',fxBus);grit(t,.45,.29,'lowpass',890,fxBus);
        [196,131,98,65].forEach((n,i)=>play(t+i*.055,n,n*.76,.12,.105,'square',fxBus));
        grit(t+.09,.39,.18,'bandpass',1900,fxBus);grit(t+.36,.48,.19,'lowpass',850,fxBus);
        play(t+.29,83,23,.99,.23,'triangle',fxBus);grit(t+.81,.47,.104,'lowpass',480,fxBus);
        break;
      case 'roboCatPurr':
      case 'roboCatPounce': {
       const leap=kind==='roboCatPounce',f=leap?470:265;
       play(t,f*.65,f*1.5,.14,.042,'triangle',fxBus);
       play(t+.065,f*1.7,f*1.03,.19,.055,'sine',fxBus);
       for(let i=0;i<4;i++)play(t+.13+i*.037,f*.72,f*.67,.043,.023,'triangle',fxBus);
       grit(t+.113,.20,.012,'lowpass',520,fxBus);
       break;
      }
      case 'alienA':
      case 'alienB':
      case 'alienC': {
       const seed=kind==='alienA'?410:kind==='alienB'?322:512;
       play(t,seed*.58,seed*.94,.104,.032,'sine',fxBus);
       play(t+.046,seed*1.18,seed*2.55,.136,.075,'triangle',fxBus);
       play(t+.081,seed*2.04,seed*.92,.149,.027,'sine',fxBus);
       play(t+.171,seed*1.42,seed*.64,.126,.042,'triangle',fxBus);
       grit(t+.052,.105,.021,'bandpass',seed*3.8,fxBus);
       break;
      }
      case 'roll':play(t,210,560,.22,.10,'triangle',fxBus);break;
      case 'charge':play(t,252,620,.26,.14,'triangle',fxBus);play(t+.14,800,1300,.19,.08,'sine',fxBus);break;
      case 'cue':[523,659,784].forEach((n,i)=>play(t+i*.08,n,0,.24,.22,'sine',fxBus));break;
      case 'bossCue':[294,392,587].forEach((n,i)=>play(t+i*.098,n,0,.25,.133,'square',fxBus));break;
      case 'front':play(t,659,880,.19,.105,'triangle',fxBus);break;
      case 'filmLock':play(t,352,410,.08,.11,'triangle',fxBus);play(t+.09,622,622,.12,.077,'sine',fxBus);break;
      case 'filmRelease':grit(t,.24,.17,'bandpass',970,fxBus);play(t,146,40,.38,.24,'triangle',fxBus);break;
      case 'filmIgnition':grit(t,.34,.20,'bandpass',1820,fxBus);play(t,51,148,.44,.19,'sawtooth',fxBus);play(t,85,36,.34,.20,'sine',fxBus);break;
      case 'filmRush':grit(t,.45,.105,'bandpass',2660,fxBus);[294,440,587].forEach((n,i)=>play(t+.06*i,n,n*1.11,.29,.12,'triangle',fxBus));break;
      case 'count':play(t,475,0,.115,.18,'triangle',fxBus);break;
      case 'launch':[293,440,659].forEach((n,i)=>play(t+i*.055,n,n*1.4,.27,.19,'triangle',fxBus));break;
      case 'win':[523,659,784,1047].forEach((n,i)=>play(t+i*.105,n,0,.39,.19,'triangle',fxBus));break;
      case 'cargo':play(t,784,1047,.17,.20,'sine',fxBus);play(t+.14,1319,0,.25,.16,'triangle',fxBus);break;
    }
  }
  return {unlock,begin,title,resume,pause,configure,setPhase,pressure,climax,fx};
};
