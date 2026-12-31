'use strict';
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist/index.html'))?'dist':'.';
const read=n=>fs.readFileSync(path.join(__dirname,root,n),'utf8');
const ny=require(path.join(__dirname,root,'newyear.js')), festive=require(path.join(__dirname,root,'festive.js'));
const date=s=>new Date(s);
for(const [at,event,season,clock] of [
 ['2026-12-30T23:59:59Z','','christmas','24:00:01'],
 ['2026-12-31T00:00:00Z','eve','christmas','24:00:00'],
 ['2026-12-31T23:59:59Z','eve','christmas','00:00:01'],
 ['2027-01-01T00:00:00Z','day','christmas','00:00:00'],
 ['2027-01-01T23:59:59Z','day','christmas','00:00:00'],
 ['2027-01-02T00:00:00Z','','christmas','00:00:00'],
 ['2027-01-05T23:59:59Z','','christmas','00:00:00'],
 ['2027-01-06T00:00:00Z','','','00:00:00']]){
 assert.equal(ny.eventForDate(date(at)),event);assert.equal(festive.seasonForDate(date(at)),season);assert.equal(ny.countdown(date(at)),clock);
}
const src=read('flight.js'),noop=()=>{};
function run(event,calm=false,chapter=1){
 let queued,ms=20,done=0,scene;
 const fx=[],nodes=new Map(),spawned=[],colour=[];
 const node=()=>({dataset:{},style:{setProperty:noop},classList:{contains:()=>false,add:noop},clientWidth:390,clientHeight:765,cloneNode(){const x=node();x.parentElement=scene;spawned.push(x);return x;},removeAttribute(k){delete this[k]},getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},toggleAttribute(k,on){this[k]=on},remove:noop,querySelector:get,append:noop});
 function get(s){if(!nodes.has(s)){const x=node();x.parentElement=scene;nodes.set(s,x)}return nodes.get(s);}
 scene=node();const mission=node(),app=node();app.dataset.plaqueNewYear=event;app.dataset.plaqueChapter=String(chapter);
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),stroke(){colour.push(this.strokeStyle)}},{get(o,k){return k in o?o[k]:noop}});
 const c={window:{matchMedia:()=>({matches:calm})},requestAnimationFrame:f=>{queued=f;return 1;},cancelAnimationFrame:noop};
 vm.runInNewContext(src,c);const game=c.window.PlaqueFlight({parentElement:scene,getContext:()=>ctx},mission,app,n=>fx.push(n));
 const step=(n=1)=>{while(n--&&queued){const f=queued;queued=null;f(ms+=20)}};
 game.start();const firstLight=event==='day'||chapter===2;assert.equal(mission['data-newyear-battle'],firstLight);assert.equal(mission['data-newyear-eve'],event==='eve');assert.equal(get('.player').dataset.damage,'0');
 game.setProgress(72001);step(180);
 if(firstLight&&!calm){assert(spawned.some(x=>x.dataset.type==='aurora'));assert(spawned.some(x=>x.dataset.type==='reaper'));assert(colour.includes('#ffdb86'))}
 game.setProgress(96001);step(160);
 if(firstLight)assert.match(get('#scene-caption').textContent,/CHRONOSTAR/);
 game.setProgress(117600);step(160);
 game.finish(()=>done++);step(22);
 assert(fx.includes('explosion'));assert.equal(mission.dataset.finale,'detonated');assert.equal(get('#mothership-live').dataset.damage,'3');
 if(event==='eve')assert.match(get('#scene-caption').textContent,/FINAL TIME/);
 if(firstLight)assert.match(get('#scene-caption').textContent,/CHRONOSTAR.*DEFEATED/);
 step(130);
 if(event==='eve'&&!calm){assert.equal(done,0);step(140)}
 assert.equal(done,1);assert.equal(fx.filter(x=>x==='explosion').length,1);game.stop();assert.equal(get('.player').dataset.damage,'0');
}
for(const e of ['eve','day','']){run(e);run(e,true)}
run('',false,2);run('',true,2);
const score=read('score.js');
assert.match(score,/W\.C\. Peters & Sons/);assert.match(score,/auldSequence/);assert.match(score,/if\(holiday\)newYearArrange/);
assert.equal(ny.chapterForDate(date('2026-12-31T23:59:59Z')),1);assert.equal(ny.chapterForDate(date('2027-01-01T00:00:00Z')),2);assert.equal(ny.chapterForDate(date('2027-02-15T12:00:00Z')),2);assert.equal(ny.eventForDate(date('2027-02-15T12:00:00Z')),'');
assert.match(read('newyear.js'),/aria-live="off"/);assert.match(read('newyear.css'),/ny-film-signal 4\.8s/);
console.log('PASS UK date boundaries, exact countdown, Christmas through Jan 5, 6 full finale simulations, original and additional aliens, gold trails, boss and cliffhanger labels, one completion, cosmetic damage reset, original score source and safety wiring.');
