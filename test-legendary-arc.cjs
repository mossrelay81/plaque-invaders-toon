const t=require('node:test'), a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const root=fs.existsSync(p.join(__dirname,'dist/pilot-ranks.js'))?p.join(__dirname,'dist'):__dirname;
const {legendaryArc,advance}=require(p.join(root,'pilot-ranks.js'));
const time=s=>Date.parse(s);
t('Legendary arc uses the London Saturday gate and does not inherit a rank',()=>{
 a.equal(legendaryArc(time('2026-12-17T00:00:00Z')).week,1);
 a.equal(legendaryArc(time('2026-12-19T06:59:59Z')).week,1);
 a.equal(legendaryArc(time('2026-12-19T07:00:00Z')).week,2);
 a.equal(legendaryArc(time('2027-05-15T05:59:59Z')).week,22);
 a.equal(legendaryArc(time('2027-05-15T06:00:00Z')).week,23);
 a.equal(legendaryArc(time('2030-01-01T12:00:00Z')).week,23);
 const before=advance(null,time('2026-12-17T00:00:00Z')).state;
 const grown=advance({...before,level:99},time('2026-12-19T07:00:00Z'));
 a.equal(grown.state.level,100);
 a.equal(legendaryArc(time('2026-12-19T07:00:00Z')).week,2);
});
t('there are 23 separate weekly styling rewards across seven art chapters',()=>{
 const weeks=Array.from({length:23},(_,i)=>legendaryArc(time('2026-12-12T12:00:00Z')+i*7*86400000));
 a.equal(new Set(weeks.map(w=>w.title)).size,23);
 a.equal(new Set(weeks.map(w=>w.hue)).size,23);
 a.deepEqual([...new Set(weeks.map(w=>w.chapter))],[0,1,2,3,4,5,6]);
 a.equal(weeks[12].chapter,3);a.equal(weeks[22].title,'Space Pirate');
});
t('only adult Legendary renders the arc; public build never requests private art',()=>{
 const read=n=>fs.readFileSync(p.join(root,n),'utf8');
 const app=read('app.js'),html=read('index.html'),sw=read('sw.js'),motion=read('legendary-motion.js');
 a.match(app,/flatBrushReward=\(\)=>activePilot==='ben'/);
 a.match(app,/if\(flatBrushReward\(\)\)\{\s*const changed=app\.dataset\.legendaryWeek/);
 a.match(motion,/cabinet\.dataset\.personalArc!=='on'/);
 a.match(sw,/const CACHE=['"]plaque-toon-[^'"]+['"]/);
 if(html.includes('data-personal-arc="on"')){
  a.ok(fs.statSync(p.join(root,'legendary-arc-atlas.webp')).size>100000);
  a.ok(fs.statSync(p.join(root,'legendary-arc-final.webp')).size>100000);
 }else{
  a.ok(!sw.includes('legendary-arc-atlas.webp'));
  a.ok(!fs.existsSync(p.join(root,'legendary-arc-atlas.webp')));
 }
});
