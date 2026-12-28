const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,fs.existsSync(path.join(__dirname,'dist/pull-refresh.js'))?'dist/pull-refresh.js':'pull-refresh.js'),'utf8');
test('pull refresh only on menu at top; never while playing, scrolling, horizontal, dialog or multitouch',async()=>{
 const listeners={},app={dataset:{view:'home'}},root={scrollTop:0},target={scrollTop:0,parentElement:null,closest:()=>null},badge={hidden:true,classList:{add(){},remove(){}},setAttribute(){}};
 let calls=0,dialog=false,safe=true;
 const document={hidden:false,scrollingElement:root,body:{appendChild(){}},head:{appendChild(){}},getElementById:()=>app,querySelector:()=>dialog?{}:null,createElement:()=>badge,addEventListener:(k,f)=>listeners[k]=f};
 const window={scrollY:0};
 vm.runInNewContext(source,{document,window,setTimeout:()=>0,clearTimeout(){}});
 window.PlaquePullRefresh.install({safe:()=>safe,refresh:async()=>{calls++;return 'Refreshed';}});
 const swipe=async(dx,dy,n=1)=>{let ev=(x,y)=>({target,touches:Array(n).fill({clientX:x,clientY:y}),cancelable:true,preventDefault(){}});listeners.touchstart(ev(5,5));listeners.touchmove(ev(5+dx,5+dy));listeners.touchend(ev(5+dx,5+dy));await Promise.resolve();await Promise.resolve();};
 await swipe(2,85);assert.equal(calls,1);
 await swipe(100,90);await swipe(2,40);await swipe(2,90,2);assert.equal(calls,1);
 document.scrollingElement.scrollTop=25;await swipe(0,100);document.scrollingElement.scrollTop=0;assert.equal(calls,1);
 target.scrollTop=10;await swipe(0,100);target.scrollTop=0;assert.equal(calls,1);
 app.dataset.view='mission';await swipe(0,100);app.dataset.view='emily-camp';await swipe(0,100);assert.equal(calls,1);
 app.dataset.view='hangar';dialog=true;await swipe(0,100);dialog=false;safe=false;await swipe(0,100);safe=true;assert.equal(calls,1);
 await swipe(0,100);assert.equal(calls,2);
});
