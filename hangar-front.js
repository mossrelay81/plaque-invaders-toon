'use strict';
(() => {
 const palette=(value,fallback)=>/^#[\da-f]{6}$/i.test(value||'')?value:fallback;
 // Hangar uses the very same 540 × 348 rear/flight-view sprites as the
 // sortie. Mounts are measured on those images, not on the old front view.
 // Each engine entry is [x, y, diameter] at the actual exhaust mouth.
 const mounts={
  comet:{pilot:[270,106,48],gun:[[118,216],[422,216]],core:[270,204],cargo:[270,247],eng:[[209,254,78],[331,254,78]]},
  '8bit':{pilot:[270,84,44],gun:[[114,224],[426,224]],core:[270,183],cargo:[270,266],eng:[[220,308,62],[320,308,62]]},
  mint:{pilot:[270,96,42],gun:[[142,212],[398,212]],core:[270,186],cargo:[270,265],eng:[[216,305,52],[324,305,52]]},
  sun:{pilot:[270,132,64],gun:[[145,218],[395,218]],core:[270,224],cargo:[270,263],eng:[[209,305,64],[331,305,64]]},
  violet:{pilot:[270,104,34],gun:[[116,215],[424,215]],core:[270,220],cargo:[270,268],eng:[[225,312,60],[315,312,60]]},
  razor:{pilot:[270,104,36],gun:[[168,228],[372,228]],core:[270,206],cargo:[270,258],eng:[[234,295,52],[306,295,52]]},
  atlas:{pilot:[270,75,46],gun:[[128,204],[412,204]],core:[270,197],cargo:[270,252],eng:[[218,306,76],[326,306,76]]},
  eclipse:{pilot:[270,95,35],gun:[[140,229],[400,229]],core:[270,198],cargo:[270,267],eng:[[221,310,56],[319,310,56]]},
  pip:{pilot:[270,103,62],gun:[[138,180],[402,180]],core:[270,230],cargo:[270,265],eng:[[114,310,70],[426,310,70]]},
  luna:{pilot:[270,75,45],gun:[[140,211],[400,211]],core:[270,174],cargo:[270,231],eng:[[229,274,52],[311,274,52]]},
  coral:{pilot:[270,81,40],gun:[[126,203],[414,203]],core:[270,184],cargo:[270,250],eng:[[216,306,62],[324,306,62]]},
  mirror:{pilot:[270,91,40],gun:[[128,214],[412,214]],core:[270,185],cargo:[270,261],eng:[[236,298,44],[304,298,44]]},
  nightjar:{pilot:[270,75,42],gun:[[117,218],[423,218]],core:[270,192],cargo:[270,258],eng:[[181,302,65],[363,302,65]]},
  needlewing:{pilot:[270,112,26],gun:[[156,221],[384,221]],core:[270,211],cargo:[270,266],eng:[[241,315,46],[299,315,46]]},
  halo:{pilot:[270,96,42],gun:[[132,219],[408,219]],core:[270,194],cargo:[270,256],eng:[[237,307,55],[303,307,55]]},
  cathedral:{pilot:[270,93,34],gun:[[146,214],[394,214]],core:[270,193],cargo:[270,257],eng:[[236,310,46],[304,310,46]]},
  blockdrift:{pilot:[270,64,32],gun:[[126,223],[414,223]],core:[270,210],cargo:[270,267],eng:[[233,310,54],[306,310,54]]},
  zipcritter:{pilot:[270,104,40],gun:[[130,227],[410,227]],core:[270,199],cargo:[270,260],eng:[[216,307,66],[324,307,66]]},
  gyrobreak:{pilot:[270,65,34],gun:[[132,171],[408,171]],core:[270,155],cargo:[270,248],eng:[[216,302,60],[324,302,60]]},
  'x-wing':{pilot:[270,113,37],gun:[[70,151],[470,151],[70,284],[470,284]],core:[270,191],cargo:[270,266],eng:[[210,220,42],[330,220,42],[210,300,42],[330,300,42]]},
  'millennium-falcon':{pilot:[409,97,40],gun:[[225,175],[314,175]],core:[270,194],cargo:[270,260],eng:[[175,285,34],[223,296,42],[270,301,46],[317,296,42],[365,285,34]],band:true},
  enterprise:{pilot:[270,82,31],gun:[[142,90],[398,90]],core:[270,211],cargo:[270,262],eng:[[132,307,46],[408,307,46]]},
  'bird-prey':{pilot:[270,43,34],gun:[[65,293],[475,293]],core:[270,182],cargo:[270,253],eng:[[228,291,54],[311,291,54]]},
  'blackbird-cartoon':{pilot:[270,56,28],gun:[[141,230],[399,230]],core:[270,190],cargo:[270,253],eng:[[228,313,50],[312,313,50]]},
  gunstar:{pilot:[270,64,35],gun:[[119,207],[421,207]],core:[270,197],cargo:[270,260],eng:[[222,306,58],[318,306,58]]},
  'thunderbird-3':{pilot:[270,72,32],gun:[[151,244],[389,244]],core:[270,181],cargo:[270,256],eng:[[161,295,39],[270,314,65],[379,295,39]]},
  'tie-fighter':{pilot:[270,173,47],gun:[[248,182],[292,182]],core:[270,210],cargo:[270,224],eng:[[251,117,12],[289,117,12]],compact:true},
  'tie-interceptor':{pilot:[270,174,43],gun:[[112,104],[428,104]],core:[270,203],cargo:[270,233],eng:[[250,130,12],[292,130,12]],compact:true}
 };
 const ink='#20243b',metal='#9aaac0',shade='#47536b',highlight='#edf5fb';
 const anim=(name,values,dur,begin=0)=>'<animate attributeName="'+name+'" values="'+values+'" dur="'+dur+'s" begin="'+begin+'s" repeatCount="indefinite"/>';
 const group=(kind,x,y,s,inside,cls='')=>'<g data-fitting="'+kind+'" data-mount-x="'+x+'" data-mount-y="'+y+'" class="'+cls+'" transform="translate('+x+' '+y+') scale('+s+')">'+inside+'</g>';
 const rearPod=(x,y,w,role,color)=>group(role,x,y,w/44,
   '<g stroke="'+ink+'" stroke-width="2" stroke-linejoin="round"><path d="M-20 10L-17-12-12-23H12L17-12 20 10 15 22H-15Z" fill="'+shade+'"/><path d="M-16 8L-13-12 13-12 16 8 11 17H-11Z" fill="'+metal+'"/><path d="M-11-12L-9-30H-3L-2-12M3-12L4-30H10L12-12" fill="'+metal+'"/><path d="M-12-16H12M-11 12H11" stroke="'+highlight+'"/><path d="M-10 15H10V20H-10Z" fill="'+color+'"/>'+(role==='missile'?'<path d="M-15-7L-10-15-5-7V6H-15ZM5-7L10-15 15-7V6H5Z" fill="'+color+'"/>':role==='lance'?'<path d="M-4-35H4L6-10H-6Z" fill="'+highlight+'"/>':'<path d="M-13-1H13M-13 4H13" stroke="'+shade+'" stroke-width="1.5"/>')+'</g>');
 const helmet=(x,y,w,role,color)=>group('pilot-'+role,x,y,w/44,
   '<g stroke="'+ink+'" stroke-width="2" stroke-linejoin="round"><path d="M-21 13Q-22-3-15-16Q0-30 15-16Q22-3 21 13L15 21H-15Z" fill="'+shade+'"/><path d="M-17 9Q-18-8-12-17Q0-24 12-17Q18-8 17 9L10 15H-10Z" fill="'+color+'"/><path d="M-12-12Q0-21 12-12L9-7Q0-13-9-7Z" fill="'+highlight+'"/><path d="M-4-19H4L7 10H-7Z" fill="'+metal+'"/><path d="M-12 15H12V22H-12Z" fill="'+ink+'"/><path d="M-5 15H5" stroke="'+highlight+'"/>'+(role==='dome'?'<path d="M-18 1Q0-15 18 1" fill="none" stroke="#e0fff9" stroke-width="3"/>':role==='ace'?'<path d="M-18-8L-22-20-10-9M18-8L22-20 10-9" fill="'+metal+'"/>':'')+'</g>');
 const component=(kind,x,y,w,color)=>group(kind,x,y,w/44,kind==='core'?
  '<g stroke="'+ink+'" stroke-width="2"><path d="M-20-10L-12-20H12L20-10V12L12 20H-12L-20 12Z" fill="'+shade+'"/><path d="M-13-10L-6-16H6L13-10V11L6 16H-6L-13 11Z" fill="'+color+'"/><path d="M-5-11H5V11H-5Z" fill="'+highlight+'"/><path d="M-19-3H-14M14-3H19M-19 6H-14M14 6H19" stroke="'+highlight+'"/></g>':
  kind==='vault'?'<g stroke="'+ink+'" stroke-width="2"><path d="M-22-12L-13-23H13L22-12V16L13 22H-13L-22 16Z" fill="'+shade+'"/><path d="M-16-12H16V15H-16Z" fill="'+metal+'"/><path d="M-12-8H12V10H-12Z" fill="'+color+'"/><path d="M-12-8L0-13 12-8 0-3Z" fill="'+highlight+'"/></g>':
  kind==='grabber'?'<g stroke="'+ink+'" stroke-width="2.5"><path d="M-15-14H15L20-5 15 9H-15L-20-5Z" fill="'+color+'"/><path d="M-13 4L-22 13-12 27-7 16-11 11M13 4L22 13 12 27 7 16 11 11" fill="'+metal+'"/><path d="M-9-8H9" stroke="'+highlight+'"/></g>':
  '<g stroke="'+ink+'" stroke-width="2"><path d="M0-23L-30 3-24 12-8 8-7 19H7L8 8 24 12 30 3Z" fill="'+metal+'"/><path d="M0-15L-10 2-4 12H4L10 2Z" fill="'+color+'"/><path d="M-6 14H6V22H-6Z" fill="'+shade+'"/><path d="M-5 23H5" stroke="'+color+'" stroke-width="4"/></g>');
 function exhaust([x,y,w],tag,color,layout,index){
  const long=/blackstar|redshift|sunmist/.test(tag),short=/mintwake|static-sprites/.test(tag);
  const len=layout.compact?22:layout.band?35:long?80:short?36:54;
  const half=w*(layout.band ? .48 : .36),tip=len*(.82+(index%2)*.12);
  const outer='<path d="M'+(-half)+' -3 Q'+(-half*1.15)+' '+(len*.35)+' 0 '+tip+'Q'+(half*1.15)+' '+(len*.35)+' '+half+' -3Z" fill="'+color+'" opacity=".85"/>';
  const inner='<path d="M'+(-half*.49)+' -2Q'+(-half*.55)+' '+(len*.33)+' 0 '+(tip*.73)+'Q'+(half*.55)+' '+(len*.33)+' '+half*.49+' -2Z" fill="#e6ffff"/>';
  let fx='';
  if(/prism|aurora/.test(tag))fx='<path d="M'+(-half*.7)+' 2L0 '+(len*.78)+'L'+half*.7+' 2" stroke="#b6a1ff" stroke-width="3" fill="none">'+anim('opacity','.2;1;.2',.8,index*.13)+'</path>';
  if(tag==='dust-cubes')fx='<rect x="-5" y="'+len*.48+'" width="10" height="10" fill="#efc17d">'+anim('y','12;'+len+';12',.72,index*.11)+'</rect>';
  if(tag==='static-sprites'||tag==='gyro-sparks')fx='<path d="M-7 7L8 17-5 26 6 36" fill="none" stroke="#fff5a0" stroke-width="2">'+anim('opacity','.2;1;.2',.48,index*.16)+'</path>';
  return group('engine',x,y,1,outer+inner+fx,'engine-exhaust') ;
 }
 function forwardShot(x,y,r,cadence,delay){
  const end=Math.max(-22,y-200);
  return '<g class="fitting-action"><ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*2.2)+'" fill="var(--signal)">'+anim('cy',y+';'+end+';'+end,cadence,delay)+anim('opacity','1;.15;0',cadence,delay)+'</ellipse></g>';
 }
 function shield(layout,charges,color,opacity){
  const xs=layout.gun.map(p=>p[0]),span=Math.min(270,Math.max(188,(Math.max(...xs)-Math.min(...xs))/2+35));
  return '<g data-fitting="shield" opacity="'+opacity+'"><ellipse cx="270" cy="169" rx="'+span+'" ry="156" fill="'+color+'" fill-opacity=".07" stroke="'+color+'" stroke-width="'+(2+Math.min(charges,7)*.45)+'"/><ellipse cx="270" cy="169" rx="'+(span-9)+'" ry="148" fill="none" stroke="#d7fdfd" stroke-opacity=".35" stroke-dasharray="12 9"/></g>';
 }
 window.HangarFront=(craft,item,category,finish,mix)=>{
  const f=craft.frame==='stock'?'comet':(craft.frame||craft.id),requested=craft.id==='eight-bit-starship'?'8bit':f;
  const id=Object.hasOwn(mounts,requested)?requested:'comet',layout=mounts[id],effect=palette(item.paint,'#80e9ee');
  const tag=String(item.id??''),hash=[...tag].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
  let behind='',extra='';
  const [px,py,pw]=layout.pilot,[cx,cy]=layout.core,[sx,sy]=layout.cargo;
  switch(category){
   case 'weapons':{
    const heavy=item.missile||item.spread,role=heavy?'missile':(item.beam||item.count===1?'lance':'cannon');
    const count=Math.max(1,Math.min(7,item.count??2)),guns=count===1?[[cx,Math.max(45,cy-55)]]:layout.gun;
    const size=layout.compact?20:heavy?46:35+hash%9;
    for(const [x,y] of guns)extra+=rearPod(x,y,size,role,effect);
    if(count===3)extra+=rearPod(cx,cy-35,27,'lance',effect);
    const cadence=Math.max(.42,Math.min(1.9,(item.rate??1)*1.12)),radius=Math.min(10,3+Math.sqrt(item.damage??1));
    for(let i=0;i<count;i++){const [x,y]=count===3&&i===1?[cx,cy-35]:guns[i%guns.length];extra+=forwardShot(x,y-28,radius,cadence,i*.061)}
    break;
   }
   case 'pilot':{
    const role=/bubble|dome|rosy/.test(tag)?'dome':/star|dragon|hydra|void|supernova|sunny/.test(tag)?'ace':['helmet','dome','ace'][hash%3];
    extra=helmet(px,py,pw*.64,role,effect);break;
   }
   case 'trails':{
    // For four-engine ships the upper pair is visible above the lower pair;
    // the Falcon uses its continuous rear strip. Every exhaust is anchored
    // at a measured mouth. Exhaust emits through its aperture towards the
    // viewer, so it must be over the hull (not obscured beneath it).
    layout.eng.forEach((engine,i)=>{
     extra+=exhaust(engine,tag,effect,layout,i);
     const [x,y,w]=engine;
     extra+=group('engine-lip',x,y,1,'<ellipse cx="0" cy="0" rx="'+w*.30+'" ry="'+w*.10+'" fill="'+effect+'" fill-opacity=".76"/><ellipse cy="-1" rx="'+w*.18+'" ry="'+w*.07+'" fill="#f6ffff"/>');
    });
    break;
   }
   case 'reactors':{
    const w=tag.endsWith('stock')?27:tag.endsWith('volt')?35:tag.endsWith('forge')?46:39;
    extra=component('core',cx,cy,layout.compact?w*.62:w,effect);
    if(tag.endsWith('quantum')&&!layout.compact)extra+=component('core',cx-36,cy+18,23,effect)+component('core',cx+36,cy+18,23,effect);
    break;
   }
   case 'deflectors':{
    const strength=Math.min(7,Number(item.charges)||0);
    if(strength){behind=shield(layout,strength,effect,.56);extra=shield(layout,strength,effect,.35);}
    break;
   }
   case 'salvage':{
    const role=tag.endsWith('magnet')?'grabber':tag.endsWith('drone')?'drone':'vault';
    const w=layout.compact?25:tag.endsWith('stock')?30:45;
    extra=component(role,sx,sy,w,effect);
    if(item.perPhase){for(let i=0;i<Math.min(4,item.perPhase);i++){const x=sx+(i-(Math.min(4,item.perPhase)-1)/2)*24;extra+='<g class="fitting-action"><path d="M'+x+' '+(sy+39)+'l5 -5 5 5 -5 5Z" fill="#e8fff2" stroke="'+effect+'"/><animateTransform attributeName="transform" type="translate" values="0 14;0 -28;0 -28" dur="1.6s" begin="'+i*.11+'s" repeatCount="indefinite"/>'+anim('opacity','.03;1;0',1.6,i*.11)+'</g>'}}
    break;
   }
   case 'finishers':{
    const ring=palette(item.finish?.rings?.[0],'#fff2b4'),hot=palette(item.finish?.hot,'#ffd3a0'),main=palette(item.finish?.main,effect),y=Math.max(30,py-27);
    extra=rearPod(cx,Math.max(65,cy-50),34,'lance',main)+'<g class="fitting-action"><path d="M'+(cx-9)+' '+y+'L'+(cx-19)+' -25H'+(cx+19)+'L'+(cx+9)+' '+y+'Z" fill="'+main+'">'+anim('opacity','.04;.85;.04',1.5)+'</path><ellipse fill="none" stroke="'+ring+'" stroke-width="3" cx="'+cx+'" cy="'+Math.max(0,y-25)+'" rx="20" ry="9">'+anim('rx','10;84;10',1.5,.35)+anim('ry','5;20;5',1.5,.35)+anim('opacity','.06;.94;.06',1.5,.35)+'</ellipse></g>';
    if(!tag.endsWith('stock'))behind=shield(layout,2,hot,.22);
    break;
   }
  }
  const custom=finish&&!finish.stock;
  const [body,trim,glass]=finish?.lab&&Array.isArray(mix)?mix:[finish?.paint,finish?.trim,finish?.glass];
  const paint=custom?'--cel-hull-colour:'+palette(body,'#b6d6f0')+';--cel-trim-colour:'+palette(trim,'#b6d6f0')+';--cel-glass-colour:'+palette(glass,'#e6fbff')+';':'';
  const layer=(part,kind)=>'<svg class="fighter-hardware fighter-hardware-'+kind+'" viewBox="0 0 540 348" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+part+'</svg>';
  return '<span class="fighter-front fighter-painted" data-hull="'+id+'" data-hangar-film="false" data-hangar-repaint="'+Boolean(custom)+'" style="--signal:'+effect+';'+paint+'">'+(behind?layer(behind,'behind'):'')+'<span class="hangar-flight-cel"></span>'+(extra?layer(extra,'front'):'')+'</span>';
 };
 // Exposed for deterministic regression tests and coordinates audits only.
 window.HangarMounts=mounts;
})();
