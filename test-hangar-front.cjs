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
for(const id of fleet){
 const craft={id,frame:id,paint:'#eb574d'}, html=render(craft,craft,'ships',{stock:true});
 assert(html.includes('./front-hulls/'+id+'.webp'));
 const bytes=fs.readFileSync(path.join(root,'front-hulls',id+'.webp'));
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
}
const craft={id:'comet',frame:'comet',paint:'#eb574d'};
for(const cat of ['weapons','pilot','trails','reactors','deflectors','salvage','finishers']){
 const html=render(craft,{id:'smoke-preview',paint:'#ab53bf',count:2,rate:1,charges:2,perPhase:2,finish:{rings:['#ab53bf']}},cat,{stock:true});
 assert(html.includes('comet.webp')&&html.includes('fighter-hardware')&&html.includes('#ab53bf'),cat);
}
assert.match(render(craft,{paint:'#246fee'},'paint',{paint:'#246fee'}),/--paint-turn:(?!0deg)-?\d+deg/);
assert(!render(craft,{paint:'"><script>alert(1)</script>'},'pilot',{stock:true}).includes('<script>'));
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert(sw.includes('front-hulls/')&&sw.includes('fitting-bay.webp')&&sw.includes('hangar-front.js'));
console.log('All 28 front-render assets, fitting effects, paint and offline references verified.');
