'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist/legendary-motion.js'))?path.join(__dirname,'dist'):__dirname;
const js=fs.readFileSync(path.join(root,'legendary-motion.js'),'utf8');
test('Legendary cast mounts once; cat remains view-local and cycles three pet reactions',()=>{
 const cat={dataset:{},addEventListener(n,f){this.click=f}},status={textContent:''},events=[],classes=[];
 const layer={setAttribute(){},querySelector:s=>s==='button'?cat:status};
 let mounted=false,n=0,callback;
 const scene={hidden:false,querySelector:()=>mounted?layer:null,append:()=>{mounted=true;n++},classList:{add:x=>classes.push(x)},dispatchEvent:e=>events.push(e.detail)};
 const document={hidden:false,getElementById:id=>id==='legendary-scene'?scene:null,createElement:()=>layer};
 const context={document,CustomEvent:class{constructor(n,d){this.detail=d.detail}},setTimeout:f=>(callback=f,42),clearTimeout(){}};
 vm.runInNewContext(js,context);vm.runInNewContext(js,context);
 assert.equal(n,1);assert.deepEqual(classes,['legendary-has-motion']);assert.match(layer.innerHTML,/type="button"/);
 cat.click();cat.click();cat.click();assert.deepEqual(events,['roboCatPurr','roboCatPurr','roboCatPounce']);
 assert.equal(cat.dataset.action,'pounce');assert.match(status.textContent,/pounces/);
 callback();assert.equal(cat.dataset.action,undefined);assert.equal(status.textContent,'');
 scene.hidden=true;cat.click();scene.hidden=false;document.hidden=true;cat.click();assert.equal(events.length,3);
});
test('both actors have independent frame changes and reduced-motion support',()=>{
 const css=fs.readFileSync(path.join(root,'legendary-motion.css'),'utf8');
 assert.match(css,/legendary-ben\{[^}]+animation:legendary-acting/);
 assert.match(css,/legendary-hollie\{[^}]+animation:legendary-acting/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
