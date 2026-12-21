'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=fs.existsSync(path.join(__dirname,'dist/hangar-front.js'))?path.join(__dirname,'dist'):__dirname;
const src=fs.readFileSync(path.join(root,'hangar-front.js'),'utf8');
const browser={window:{}};vm.runInNewContext(src,browser);
const render=browser.window.HangarFront;
const fleet='comet 8bit mint sun violet razor atlas eclipse pip luna coral mirror nightjar needlewing halo cathedral blockdrift zipcritter gyrobreak x-wing millennium-falcon enterprise bird-prey blackbird-cartoon gunstar thunderbird-3 tie-fighter tie-interceptor'.split(' ');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
const hangarCss=fs.readFileSync(path.join(root,'hangar-carousel.css'),'utf8');
for(const id of fleet){
 const craft={id,frame:id,paint:'#eb574d'}, html=render(craft,craft,'ships',{stock:true});
 assert(html.includes('data-hull="'+id+'"')&&html.includes('hangar-flight-cel'),id);
 assert(css.includes('./hulls/'+id+'.webp'),id);
 const bytes=fs.readFileSync(path.join(root,'hulls',id+'.webp'));
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert(html.includes('data-hangar-film="'+(id==='gunstar')+'"'),id);
}
assert.match(hangarCss,/background:var\(--painted-ship\) center \/ contain/);
assert.match(hangarCss,/data-hangar-film="true"[^}]*gunstar-film\.svg/);
assert.match(fs.readFileSync(path.join(root,'front-hulls','gunstar-film.svg'),'utf8'),/<svg\b/);
const craft={id:'comet',frame:'comet',paint:'#eb574d'};
for(const cat of ['weapons','pilot','trails','reactors','deflectors','salvage','finishers']){
 const html=render(craft,{id:'smoke-preview',paint:'#ab53bf',count:2,rate:1,charges:2,perPhase:2,finish:{rings:['#ab53bf']}},cat,{stock:true});
 assert(html.includes('data-hull="comet"')&&html.includes('fighter-hardware')&&html.includes('#ab53bf'),cat);
}
assert.match(render(craft,{paint:'#246fee'},'paint',{paint:'#246fee',trim:'#004488',glass:'#0ceebb'}),/--cel-hull-colour:#246fee;--cel-trim-colour:#004488;--cel-glass-colour:#0ceebb;/);
assert.match(render(craft,{paint:'#246fee'},'paint',{lab:true},['#aa6611','#bb3355','#eeddaa']),/--cel-hull-colour:#aa6611;--cel-trim-colour:#bb3355;--cel-glass-colour:#eeddaa;/);
const defaultCraft={id:'eight-bit-starship',frame:'stock',paint:'#abcded'};
assert.match(render(defaultCraft,defaultCraft,'ships',{stock:true}),/data-hull="8bit"/);
assert(!render(craft,{paint:'"><script>alert(1)</script>'},'pilot',{stock:true}).includes('<script>'));
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert(sw.includes('front-hulls/')&&sw.includes('fitting-bay.webp')&&sw.includes('hangar-front.js'));
console.log('All 28 ships, shared flight art, hangar-only Gunstar, fitting effects, paint and offline references verified.');
