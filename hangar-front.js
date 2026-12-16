'use strict';
(() => {
 const palette = (value,fallback) => /^#[\da-f]{6}$/i.test(value||'') ? value : fallback;
 const paintedFiles=new Set('comet 8bit mint sun violet razor atlas eclipse pip luna coral mirror nightjar needlewing halo cathedral blockdrift zipcritter gyrobreak x-wing millennium-falcon enterprise bird-prey blackbird-cartoon gunstar thunderbird-3 tie-fighter tie-interceptor'.split(' '));
 function hue(hex){
   const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255), hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;
   if(!d)return 0;
   return (hi===r?(g-b)/d+(g<b?6:0):hi===g?(b-r)/d+2:(r-g)/d+4)*60;
 }
 window.HangarFront = (craft, item, category, finish) => {
  const f=craft.frame==='stock'?'comet':(craft.frame||craft.id), requested=craft.id==='eight-bit-starship'?'8bit':f;
  const id=paintedFiles.has(requested)?requested:'comet';
  const base=palette(finish?.stock?craft.paint:finish?.paint,palette(craft.paint,'#b6d6f0'));
  const effect=palette(item.paint,'#80e9ee');
  let extra='';
  if(category==='weapons')extra='<g fill="#181d37" stroke="var(--signal)" stroke-width="2"><ellipse cx="59" cy="99" rx="10" ry="7"/><ellipse cx="201" cy="99" rx="10" ry="7"/><circle cx="59" cy="99" r="3" fill="var(--signal)"/><circle cx="201" cy="99" r="3" fill="var(--signal)"/></g>';
  if(category==='pilot')extra='<path d="M119 81q11-16 22 0l-2 11h-18z" fill="#252738" stroke="var(--signal)" stroke-width="2"/><path d="M122 84h16" stroke="var(--signal)" stroke-width="3"/>';
  if(category==='trails'||category==='reactors')extra='<g fill="var(--signal)" fill-opacity=".48"><path d="M61 104l7 29 6-29zm125 0 7 29 6-29z"/><ellipse cx="130" cy="107" rx="12" ry="4"/></g>';
  if(category==='deflectors')extra='<ellipse cx="130" cy="84" rx="114" ry="49" fill="var(--signal)" fill-opacity=".07" stroke="var(--signal)" stroke-width="2" stroke-dasharray="13 4 2 4"/>';
  if(category==='salvage')extra='<g fill="#21304a" stroke="var(--signal)" stroke-width="2"><path d="M53 99v15h25l5-16zm124-1 5 16h25V99z"/><path d="M58 105h15m114 0h15"/></g>';
  if(category==='finishers')extra='<path d="M130 106l7 11-7 15-7-15Z" fill="var(--signal)" stroke="#fff1bf" stroke-width="2"/>';
    const shift=finish&&!finish.stock ? Math.round(hue(base)-hue(palette(craft.paint,'#b6d6f0'))) : 0;
    const glassAccent=category==='paint'&&!finish?.stock?'<path d="M117 84q13-9 26 0" fill="none" stroke="var(--signal)" stroke-width="2.2" opacity=".74"/>':'';
    const e=extra||glassAccent;
    return '<span class="fighter-front fighter-painted" style="--signal:'+effect+'"><img src="./front-hulls/'+id+'.webp?v=1" style="--paint-turn:'+shift+'deg" alt="" draggable="false" decoding="async">'+(e?'<svg class="fighter-hardware" viewBox="0 34 260 106" aria-hidden="true">'+e+'</svg>':'')+'</span>';
 };
})();
