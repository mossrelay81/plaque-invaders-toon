'use strict';
(() => {
 const palette = (value,fallback) => /^#[\da-f]{6}$/i.test(value||'') ? value : fallback;
 const flightHulls=new Set('comet 8bit mint sun violet razor atlas eclipse pip luna coral mirror nightjar needlewing halo cathedral blockdrift zipcritter gyrobreak x-wing millennium-falcon enterprise bird-prey blackbird-cartoon gunstar thunderbird-3 tie-fighter tie-interceptor'.split(' '));
 function hue(hex){
   const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255), hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;
   if(!d)return 0;
   return (hi===r?(g-b)/d+(g<b?6:0):hi===g?(b-r)/d+2:(r-g)/d+4)*60;
 }
 window.HangarFront = (craft, item, category, finish, mix) => {
  const f=craft.frame==='stock'?'comet':(craft.frame||craft.id), requested=craft.id==='eight-bit-starship'?'8bit':f;
  const id=flightHulls.has(requested)?requested:'comet';
  const filmGunstar=id==='gunstar';
  const effect=palette(item.paint,'#80e9ee');
  const hash=[...(String(item.id??''))].reduce((n,c)=>((n*31+c.charCodeAt(0))>>>0),0);
  const tone=Math.round(hue(effect)-189),rad=(kind,x,y,w,h,filter=tone,opacity=1)=>
   '<image href="./fittings/'+kind+'.webp?v=1" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" opacity="'+opacity+'" style="filter:hue-rotate('+filter+'deg)" preserveAspectRatio="'+(kind==='shield'?'none':'xMidYMid meet')+'"/>';
  const tag=String(item.id??'');
  const mirrored=(role,x,y,w,h,color=tone)=>rad(role,x,y,w,h,color)+
   '<g transform="translate(260 0) scale(-1 1)">'+rad(role,x,y,w,h,color)+'</g>';
  let extra='',behind='';
  switch(category){
   case 'weapons':{
    const heavy=item.missile||item.spread, role=heavy?'missile':(item.beam||item.count===1?'lance':'cannon');
    const w=heavy?34:25+hash%7, x=46+(hash%4)*3, y=87+(hash%6);
    extra=(item.count===1?rad(role,130-w/2,99,w,29):mirrored(role,x,y,w,28))+(item.count===3?rad('lance',120,94,20,22):'');
    if(heavy&&item.count>=5)extra+=mirrored('missile',24,77,20,20);
    break;
   }
   case 'pilot':{
    const role=/bubble|dome|rosy/.test(tag)?'dome':/star|dragon|hydra|void|supernova|sunny/.test(tag)?'ace':['helmet','dome','ace'][hash%3];
    const w=20+hash%6;
    extra=rad(role,130-w/2,66,w,24+hash%5);
    break;
   }
   case 'trails':{
    const w=14+hash%12,h=25+hash%17;
    behind=mirrored('plume',52+hash%13,91,w,h);
    behind+='<g class="fitting-action"><ellipse cx="130" cy="114" rx="32" ry="3" fill="var(--signal)"><animate attributeName="opacity" values=".15;.55;.15" dur="1.1s" repeatCount="indefinite"/></ellipse></g>';
    if(/prism|gyro|static|aurora/.test(tag))behind+=mirrored('plume',71,101,13,25,tone+89);
    break;
   }
   case 'reactors':{
    const w=tag.endsWith('stock')?22:tag.endsWith('volt')?28:tag.endsWith('forge')?38:33;
    extra=rad('core',130-w/2,89,w,w);
    if(tag.endsWith('quantum'))extra+=mirrored('core',73,94,20,18);
    break;
   }
   case 'deflectors':{
    const strength=Math.min(7,Number(item.charges)||0);
    if(strength) {
     const span=183+strength*7;
     behind=rad('shield',(260-span)/2,39,span,95,tone,.66);
     extra=rad('shield',(260-span)/2,39,span,95,tone,.26);
     if(strength>2)behind+=rad('shield',(260-span)/2+15,43,span-30,86,tone+37,.35);
    }
    break;
   }
   case 'salvage':{
    const role=tag.endsWith('magnet')?'grabber':tag.endsWith('drone')?'drone':'vault';
    extra=tag.endsWith('stock')?rad('vault',117,104,26,19):role==='vault'?rad(role,107,91,46,41):mirrored(role,43,98,32,30);
    break;
   }
   case 'finishers':{
    const hot=palette(item.finish?.hot,'#ffd3a0'), main=palette(item.finish?.main,effect), flare=Math.round(hue(main)-189);
    extra=rad('lance',114,90,32,27,flare)+rad('plume',112,109,36,28,flare,.83);
    if(!tag.endsWith('stock'))behind=rad('shield',71,74,118,58,Math.round(hue(hot)-189),.39);
    break;
   }
  }
  function animate(name,from,to,seconds,delay=0){
   return '<animate attributeName="'+name+'" values="'+from+';'+to+';'+from+'" dur="'+seconds+'s" begin="'+delay+'s" repeatCount="indefinite"/>';
  }
  const shot=(x,y,r,dt,offset)=>'<g class="fitting-action" opacity=".72"><ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*.58)+'" fill="var(--signal)">'+animate('cy',y,141,dt,offset)+animate('opacity',1,.08,dt,offset)+'</ellipse></g>';
  if(category==='weapons'||category==='reactors'){
   const cadence= Math.max(.42, Math.min(1.9,(item.rate??1)*1.12));
   const count=Math.max(1,Math.min(7,item.count??2)), radius=Math.min(8,2+Math.sqrt(item.damage??1));
   for(let i=0;i<count;i++){let x=130+(i-(count-1)/2)*22;extra+=shot(x,103,radius,cadence,i*.061);}
  }
  if(category==='deflectors'&&item.charges){
   extra+='<g class="fitting-action"><circle cx="25" cy="77" r="4" fill="#ffc493">'+animate('cx',3,35,1.32)+animate('opacity',1,0,1.32)+'</circle><circle cx="35" cy="77" r="5" fill="none" stroke="var(--signal)">'+animate('r',3,15,1.32,.53)+animate('opacity',0,.9,1.32,.53)+'</circle></g>';
  }
  if(category==='salvage'&&item.perPhase){
   for(let i=0;i<item.perPhase;i++)extra+='<g class="fitting-action"><path transform="translate('+(72+i*48)+' 134)" d="M0 -5 4 0 0 5 -4 0Z" fill="#e8fff2" stroke="var(--signal)"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -25;0 -25" dur="1.6s" begin="'+i*.11+'s" repeatCount="indefinite"/>'+animate('opacity',.03,1,1.6,i*.11)+'</g>';
  }
  if(category==='finishers'){
   const ring=palette(item.finish?.rings?.[0],'#fff2b4');
   extra+='<g class="fitting-action"><path d="M124 109H136L141 139H119Z" fill="var(--signal)">'+animate('opacity',.05,.84,1.5)+'</path><ellipse fill="none" stroke="'+ring+'" cx="130" cy="130" rx="10" ry="4">'+animate('rx',7,52,1.5,.35)+animate('ry',3,12,1.5,.35)+animate('opacity',.06,.94,1.5,.35)+'</ellipse></g>';
  }
  // Same hull artwork and three-colour blend as flight, scoped to the hangar.
  const custom=!filmGunstar&&finish&&!finish.stock;
  const [body,trim,glass]=finish?.lab&&Array.isArray(mix)?mix:[finish?.paint,finish?.trim,finish?.glass];
  const paint=custom?'--cel-hull-colour:'+palette(body,'#b6d6f0')+';--cel-trim-colour:'+palette(trim,'#b6d6f0')+';--cel-glass-colour:'+palette(glass,'#e6fbff')+';':'';
  const layer=part=>'<svg class="fighter-hardware" viewBox="0 34 260 106" aria-hidden="true">'+part+'</svg>';
  return '<span class="fighter-front fighter-painted" data-hull="'+id+'" data-hangar-film="'+filmGunstar+'" data-hangar-repaint="'+Boolean(custom)+'" style="--signal:'+effect+';'+paint+'">'+(behind?layer(behind):'')+'<span class="hangar-flight-cel"></span>'+(extra?layer(extra):'')+'</span>';
 };
})();
