'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), a=require('node:assert/strict');
const root=fs.existsSync(path.join(__dirname,'dist/index.html'))?path.join(__dirname,'dist'):__dirname;
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const page=read('index.html');
const ids=[...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
a.equal(new Set(ids).size,ids.length,'duplicate DOM IDs');
for(const [,id] of read('app.js').matchAll(/\$\('([\w-]+)'\)/g)) a.ok(ids.includes(id),'missing #'+id);
const sw=read('sw.js');
const cache=Array.from(vm.runInNewContext(sw+'\nassets',{self:{addEventListener(){}}}));
const pageAssets=[...page.matchAll(/\b(?:src|href)="(\.\/[^"]+)"/g)].map(m=>m[1]);
const items=new Set(cache);
a.equal(items.size,cache.length,'duplicate service worker requests');
for(const url of pageAssets) a.ok(items.has(url),'not precached: '+url);
const manifest=JSON.parse(read('manifest.webmanifest'));
for(const url of [...cache,...manifest.icons.map(i=>i.src)]) a.ok(fs.existsSync(path.join(root,url.split('?')[0])),'missing '+url);
for(const name of fs.readdirSync(root).filter(n=>n.endsWith('.css'))){
 for(const [,asset] of read(name).matchAll(/url\(\s*["']?(\.\/[^"')]+)/g)){
  a.ok(fs.existsSync(path.join(root,asset.trim().split('?')[0])),'missing stylesheet asset '+asset);
 }
}
console.log(`Bundle integrity: ${cache.length} cached requests checked; no missing files or duplicate DOM IDs.`);
