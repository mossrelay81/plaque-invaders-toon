'use strict';
(function(root){
 const stockFinish={glow:'#764bea',outer:'#198fff',main:'#52eaff',inner:'#f1ffff',hot:'#ff804b',rings:['#fff2b4','#ffad55','#ee6f90']};
 const catalogue={
  reactors:[
   {id:'reactor-stock',name:'Standard Core',label:'Original shot power and fire rate.',cost:0,icon:'◈',paint:'#95dcff'},
   {id:'reactor-volt',name:'Volt Coil',label:'Weapons fire 25% more often in Toothrush.',cost:28,icon:'ϟ',paint:'#7cfae7',rate:.80},
   {id:'reactor-forge',name:'Magma Forge',label:'Every shot deals 40% more damage to scouts and the mothership.',cost:68,icon:'♨',paint:'#ff915c',damage:1.40},
   {id:'reactor-quantum',name:'Quantum Overdrive',label:'20% more damage and 25% more shots in Toothrush.',cost:125,icon:'✶',paint:'#ddafff',rate:.80,damage:1.20}
  ],
  deflectors:[
   {id:'deflector-stock',name:'Standard Hull',label:'Original hull shield. No extra deflections.',cost:0,icon:'◇',paint:'#b8ccec'},
   {id:'deflector-bubble',name:'Bubble Guard',label:'A wider bubble stops 2 incoming bolts per brushing phase.',cost:22,icon:'◉',paint:'#a4f8ff',charges:2,reach:.25},
   {id:'deflector-aegis',name:'Aegis Halo',label:'A larger ring stops 4 incoming bolts per brushing phase.',cost:65,icon:'◎',paint:'#c1b0ff',charges:4,reach:.31},
   {id:'deflector-star',name:'Star Bastion',label:'The widest shield stops 7 incoming bolts per brushing phase.',cost:118,icon:'✹',paint:'#ffde91',charges:7,reach:.39}
  ],
  salvage:[
   {id:'salvage-stock',name:'Standard Cargo Bay',label:'Original brushing and streak rewards.',cost:0,icon:'◇',paint:'#b3e4ed'},
   {id:'salvage-magnet',name:'Crystal Magnet',label:'Collect 1 extra crystal at each of the 5 phase clears. Finish the run to keep up to 5.',cost:24,icon:'◆',paint:'#9cf1bd',perPhase:1},
   {id:'salvage-drone',name:'Loot Drone',label:'Collect 2 extra crystals per phase clear. Finish the run to keep up to 10.',cost:81,icon:'✥',paint:'#74eda8',perPhase:2},
   {id:'salvage-vault',name:'Prism Vault',label:'Collect 3 extra crystals per phase clear. Finish the run to keep up to 15.',cost:168,icon:'✦',paint:'#99ffe0',perPhase:3}
  ],
  finishers:[
   {id:'finisher-stock',name:'Classic Phaser',label:'Cosmetic. Original blue beam and amber detonation.',cost:0,icon:'│',paint:'#52eaff',finish:stockFinish},
   {id:'finisher-aurora',name:'Aurora Finale',label:'Cosmetic. Emerald and lilac phaser with a mint shockwave.',cost:18,icon:'≋',paint:'#74ffc9',finish:{glow:'#9364ff',outer:'#24eaca',main:'#79ffd1',inner:'#edfff9',hot:'#9c5bfa',rings:['#bcffee','#62ffc9','#b38aff']}},
   {id:'finisher-candy',name:'Bubblegum Supernova',label:'Cosmetic. Pink and apricot phaser with a candy-coloured blast.',cost:32,icon:'✿',paint:'#ff95c9',finish:{glow:'#d43796',outer:'#ff64af',main:'#ffb9cd',inner:'#fff0e1',hot:'#fa66a9',rings:['#fff0c8','#ff98cb','#f36192']}},
   {id:'finisher-void',name:'Void Prism',label:'Cosmetic. Ultraviolet phaser with gold shock rings.',cost:57,icon:'✧',paint:'#c8a3ff',finish:{glow:'#603acb',outer:'#8548fc',main:'#d3a5ff',inner:'#ffefc5',hot:'#7f44e9',rings:['#ffe5a8','#d9a6ff','#eb87fc']}}
  ]
 };
 const keys={reactors:'reactor',deflectors:'deflector',salvage:'salvage',finishers:'finisher'};
 const select=(cat,id)=>catalogue[cat].find(x=>x.id===id)||catalogue[cat][0];
 function loadout(saved,weapon){
  const reactor=select('reactors',saved.reactor),deflector=select('deflectors',saved.deflector),
   salvager=select('salvage',saved.salvage),finisher=select('finishers',saved.finisher);
  return {reactor,deflector,salvager,finisher,weapon:{...weapon,damage:weapon.damage*(reactor.damage??1),rate:weapon.rate*(reactor.rate??1)}};
 }
 function salvageAt(kit,cleared){
  return (kit?.perPhase??0)*Math.min(5,Math.max(0,Math.trunc(cleared)||0));
 }
 function shieldHit(distance,shipWidth,remaining,kit){
  const hull=Math.max(13,shipWidth*.11);
  if(distance<hull)return 'hull';
  if(remaining>0&&kit?.reach>0&&distance<Math.max(hull,shipWidth*kit.reach))return 'deflect';
  return null;
 }
 const api={catalogue,keys,loadout,salvageAt,shieldHit,stockFinish};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.ToothrushKits=api;
})(typeof window==='undefined'?null:window);
