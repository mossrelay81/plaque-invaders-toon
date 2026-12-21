'use strict';
(() => {
  const hangar = document.getElementById('hangar');
  const bay = hangar?.querySelector('#fleet');
  if (!bay || hangar.querySelector('.fluffy-spot')) return;

  const spot = document.createElement('div');
  spot.className = 'fluffy-spot';
  spot.dataset.menagerie = '';
  const poses = ['idle','crouch','hop','chirp'].map(name =>
    '<img class="fluffy-frame fluffy-frame-'+name+'" src="./fluffy-'+name+'.webp?v=1" alt="" draggable="false">').join('');
  const svg = shapes => '<svg class="fluffy-alien-art" viewBox="0 0 76 60" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+shapes+'</svg>';
  const pets = [
    {key:'fluffy',name:'Fluffy',art:poses,moods:[
      ['hop','Krrí-oop!','chirrups and does a big hop.','alienA'],
      ['chirp','Wree-ble!','tilts up and warbles at you.','alienB'],
      ['glee','Prriiip!','trills and bounds in place.','alienC'],
      ['peek','Brup?','crouches and makes a questioning burble.','alienB']
    ]},
    {key:'sprout',name:'Sprout',art:svg('<g stroke="#233348" stroke-width="2.6"><path d="M36 22Q32 6 25 8M40 23Q45 6 53 7" fill="none"/><path d="M27 10Q16 12 18 4Q24 0 28 8M51 8Q53 0 62 4Q64 12 51 10" fill="#e5fb7b"/><path d="M22 50q-9 3-7 7q5 3 16-2m16 0q12 5 16 1q1-4-7-7" fill="#77bb63"/><path d="M13 47Q12 23 38 19Q61 20 64 45Q66 56 39 56Q12 57 13 47Z" fill="#a3e576"/><path d="M19 44Q20 32 32 28" stroke="#e5ffaf" stroke-width="4" fill="none"/></g><g fill="#293548"><ellipse cx="31" cy="38" rx="4" ry="5"/><ellipse cx="48" cy="37" rx="4" ry="5"/><path d="M36 45q4 6 8-1" fill="none" stroke="#304555" stroke-width="2"/></g><g fill="#eefdcd"><circle cx="32" cy="36" r="1.6"/><circle cx="49" cy="35" r="1.6"/></g>'),
      moods:[['hop','Bip-bip!','wiggles its antennae and hops.','alienC'],['chirp','Pip?','tilts its head.','alienA'],['peek','Blip!','crouches and chirps.','alienB']]},
    {key:'bloop',name:'Bloop',art:svg('<g stroke="#292a52" stroke-width="2.5"><path d="M17 44q-9 8-3 12q8 3 15-5m3 1q0 10 7 7q5-1 4-8m7 0q7 9 14 5q7-5-3-11" fill="#7e71d9"/><path d="M12 44C13 26 19 20 26 17q-4-11 4-12q8-1 9 9q8 1 13 4C60 19 69 31 65 44Q63 53 39 53Q13 54 12 44Z" fill="#bd9bff"/><path d="M19 37q2-10 10-13" fill="none" stroke="#eddfff" stroke-width="4"/><ellipse cx="41" cy="33" rx="11" ry="12" fill="#f8f1ff"/><ellipse cx="45" cy="34" rx="5" ry="6" fill="#323050" stroke="none"/><path d="M33 47q5 3 10 0" fill="none"/></g><circle cx="46" cy="32" r="2" fill="#fff"/><ellipse cx="22" cy="44" rx="5" ry="2.5" fill="#ee80b6"/>'),
      moods:[['chirp','Bloooop!','makes a bubbly warble.','alienB'],['glee','Brr-up!','bounces on its three feet.','alienC'],['peek','Blub?','squishes down to peek at you.','alienA']]},
    {key:'zip',name:'Zip',art:svg('<g stroke="#392945" stroke-width="2.5"><path d="M24 45 12 53q2 6 17 2m19 0q13 4 17-1l-10-9" fill="#d95d7e"/><path d="M18 44Q5 31 16 13q9 6 10 13q10-7 22-3q3-8 14-12q8 15-5 29l-7 13H26Z" fill="#fd956b"/><path d="M26 35Q36 23 50 34L56 45Q51 54 36 54q-11 0-17-8Z" fill="#ffd6a0"/><path d="M52 35q6-15 12-11q10 7 4 16q-3 6-12 3" fill="#f5aa69"/></g><g fill="#472e49"><ellipse cx="30" cy="38" rx="3.6" ry="4.8"/><ellipse cx="44" cy="37" rx="3.6" ry="4.8"/><path d="M33 45q4 4 9-1" fill="none" stroke="#472e49" stroke-width="1.8"/></g><g fill="#fff3d9"><circle cx="31" cy="36" r="1.4"/><circle cx="45" cy="35" r="1.4"/></g>'),
      moods:[['glee','Zrrrip!','bounds up and flicks its ears.','alienC'],['hop','Zip-zip!','does a quick hop.','alienA'],['chirp','Yip!','yips at you.','alienB']]}
  ];
  spot.innerHTML = pets.map(({key,name,art}) =>
    '<div class="fluffy-lane" data-alien="'+key+'"><button type="button" class="fluffy-pet" aria-label="'+name+', a roaming Hangar alien. Tap to play." title="'+name+'"><span class="fluffy-shadow" aria-hidden="true"></span><span class="fluffy-figure" aria-hidden="true"><span class="fluffy-pose">'+art+'</span></span><span class="fluffy-bubble" aria-hidden="true"></span></button></div>'
  ).join('')+'<span class="sr fluffy-live" aria-live="polite"></span>';
  bay.after(spot);
  const live = spot.querySelector('.fluffy-live');
  spot.querySelectorAll('.fluffy-lane').forEach((lane,index) => {
    const {name,moods} = pets[index];
    const pet = lane.querySelector('.fluffy-pet');
    const bubble = lane.querySelector('.fluffy-bubble');
    let taps = 0, reset;
    pet.addEventListener('click', () => {
      if (hangar.hidden) return;
      const [mood, text, action, sound] = moods[taps++ % moods.length];
      const spoken = name+' '+action;
      clearTimeout(reset);
      delete pet.dataset.mood;
      void pet.offsetWidth;
      pet.dataset.mood = mood;
      bubble.textContent = text;
      live.textContent = spoken;
      hangar.dispatchEvent(new CustomEvent('fluffy-chirp',{detail:sound}));
      reset = setTimeout(() => {
        delete pet.dataset.mood;
        bubble.textContent = '';
        if (live.textContent === spoken) live.textContent = '';
      }, 1050);
    });
  });
})();
