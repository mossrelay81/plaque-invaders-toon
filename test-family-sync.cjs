'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{webcrypto}=require('node:crypto');
const root=fs.existsSync(path.join(__dirname,'dist/cloud-sync.js'))?path.join(__dirname,'dist'):__dirname;
const code=fs.readFileSync(path.join(root,'cloud-sync.js'),'utf8');
const KEY='PI1-'+Buffer.from(Array(32).fill(17)).toString('base64url');
const saves=new Map();
const relay=async(url,opts)=>{
 const pilot=new URL(url).searchParams.get('pilot'); const old=saves.get(pilot)||{revision:0,cipher:null,operation:null};
 if(opts.method==='GET')return new Response(JSON.stringify(old));
 const body=JSON.parse(opts.body);if(old.operation===body.operation)return new Response(JSON.stringify(old));
 if(old.revision!==body.revision)return new Response(JSON.stringify(old),{status:409});
 const newValue={revision:old.revision+1,cipher:body.cipher,operation:body.operation};saves.set(pilot,newValue);return new Response(JSON.stringify(newValue));
};
function device(origin,initial={}){
 const disk=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)])),els=new Map();
 function element(){return {textContent:'',children:[],dataset:{},hidden:false,value:'',callbacks:{},append(...args){this.children.push(...args)},replaceChildren(...args){this.children=args},addEventListener(name,fn){this.callbacks[name]=fn;}};}
 function el(id){if(!els.has(id))els.set(id,element());return els.get(id);}
 const localStorage={getItem:k=>disk.has(k)?disk.get(k):null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
 const ctx={window:{addEventListener(){}},document:{hidden:false,getElementById:el,addEventListener(){},createElement:element},location:{origin},localStorage,TextEncoder,TextDecoder,crypto:webcrypto,btoa,atob,fetch:relay,AbortSignal,Blob,URL,Response,setTimeout,clearTimeout,setInterval(){},module:{exports:{}},console};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 const api=ctx.window.PlaqueFamilySync;api.start({canApply:()=>true,applied(){},synced(){}});
 return {api,el,disk,codec:ctx.module.exports,read:k=>JSON.parse(disk.get(k)||'null'),write:(k,v)=>disk.set(k,JSON.stringify(v)),click:id=>el(id).callbacks.click(),async pair(seed){el('cloud-sync-code').value=KEY;el(seed?'cloud-sync-seed':'cloud-sync-connect').callbacks.click();},resolve:(pilot,cloud)=>{const c=el('cloud-sync-conflicts').children.find(x=>x.children[0].textContent.startsWith(pilot));a.ok(c,'conflict exists');c.children[c.children.length-1].children[cloud?0:1].onclick();}};
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(pred,description){for(let i=0;i<100;i++){if(pred())return;await delay(40);}a.fail(description);}
test('source device seeds exact progress, other origins receive it, differing local data is backed up and manual conflicts are safe',async()=>{
 const g='plaque-toon-v1',slot='plaque-brush-slots-v1';
 const primary=device('https://mossrelay81.github.io',{[g]:{gems:415,total:13,owned:['comet','mint'],music:false},[slot]:{'2026-12-27':3},'plaque-toon-v1-ben':{gems:100,total:1}});
 await primary.pair(true);
 await wait(()=>saves.size===3,'all original pilots seeded');
 await wait(()=>primary.el('cloud-sync-status').textContent==='Shared save synced','source status');
 const noPlain=JSON.stringify([...saves.values()]);a.ok(!noPlain.includes('"gems"')&&!noPlain.includes('2026-12-27'));
 a.equal(primary.read(g).gems,415);
 const mirror=device('https://plaque-invaders-toon.classyjive2.chatgpt.site',{[g]:{gems:2,total:1,music:true}});
 await mirror.pair(false);
 await wait(()=>mirror.el('cloud-sync-conflicts').children.some(x=>x.children[0].textContent.startsWith('Oscar')&&!x.children.at(-1).children[0].disabled),'different device requires explicit decision');
 a.equal(mirror.read(g).gems,2,'no silent overwrite');
 mirror.resolve('Oscar',true);
 await wait(()=>mirror.read(g).gems===415,'shared balance imported');
 a.equal(mirror.read(g).music,true,'device audio preference preserved');
 a.equal(mirror.read(slot)['2026-12-27'],3);
 a.ok(mirror.read('plaque-family-backups-v1').some(x=>x.data.save?.gems===2),'local original preserved');
 await wait(()=>mirror.el('cloud-sync-status').textContent==='Shared save synced','mirror synced');
 primary.write(g,{...primary.read(g),gems:515,total:14});primary.api.changed();
 await wait(()=>saves.get('cadet').revision===2,'earned crystals uploaded');
 mirror.click('cloud-sync-refresh');await wait(()=>mirror.read(g).gems===515,'second device sees latest balance');
 a.equal(mirror.read(g).total,14);
 await wait(()=>mirror.el('cloud-sync-status').textContent==='Shared save synced','second device ready');
 // Two devices alter the same revision. Commit one, and require review of the other.
 primary.write(g,{...primary.read(g),gems:495});mirror.write(g,{...mirror.read(g),gems:615});
 primary.api.changed();await wait(()=>saves.get('cadet').revision===3,'one change committed');
 mirror.click('cloud-sync-refresh');await wait(()=>mirror.el('cloud-sync-conflicts').children.some(x=>x.children[0].textContent.startsWith('Oscar')&&!x.children.at(-1).children[0].disabled),'concurrent conflicting balances detected');
 a.equal(mirror.read(g).gems,615,'conflicting unsynced change retained');
 mirror.resolve('Oscar',true);await wait(()=>mirror.read(g).gems===495,'manual selection chooses shared authoritative balance');
 a.ok(mirror.read('plaque-family-backups-v1').some(x=>x.data.save?.gems===615),'unsynced change backed up');
 const cred=await primary.codec.derive(KEY),data=await primary.codec.decrypt(cred,'cadet',saves.get('cadet').cipher);
 a.equal(data.save.gems,495);await a.rejects(primary.codec.decrypt(cred,'ben',saves.get('cadet').cipher),'cross-profile authenticated encryption');
});
