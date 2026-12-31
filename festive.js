'use strict';
(() => {
 const easterDay=year=>{
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
  const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30;
  const i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
  return Date.UTC(year,Math.floor(n/31)-1,n%31+1)/86400000;
 };
 function seasonForDate(now=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).map(({type,value})=>[type,value]));const y=Number(p.year),m=Number(p.month)-1,d=Number(p.day);
  if(m===9)return 'halloween';
  if(m===11||(m===0&&d<=5))return 'christmas';
  if(m===2||m===3){
   const days=Date.UTC(y,m,d)/86400000-easterDay(y);
   if(days>=-7&&days<=1)return 'easter';
  }
  return '';
 }
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports={seasonForDate};return;}
 const cabinet=document.getElementById('cabinet');
 if(!cabinet)return;
 let timer;
 function refresh(){
  const now=new Date(),season=seasonForDate(now);
  if(season)cabinet.dataset.plaSeason=season;else delete cabinet.dataset.plaSeason;
  clearTimeout(timer);
  const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,0,50);
  timer=setTimeout(refresh,Math.min(30000,Math.max(100,midnight-now)));
 }
 window.addEventListener('pageshow',refresh);
 window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 refresh();
})();
