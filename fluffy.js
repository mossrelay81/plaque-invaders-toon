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
  // Original silhouettes, redrawn as layered, hand-inked cel artwork.
  // Flat colour planes (rather than gradients) retain expressive faces at small sizes.
  const sprout = svg(`
    <g stroke="#243143" stroke-width="2.1">
      <path d="M36 22Q32 6 25 8M40 23Q45 6 53 7" stroke="#293747" stroke-width="3.5" fill="none"/>
      <path d="M36 21Q32 8 25 8M40 22Q45 7 53 7" stroke="#83bc6d" stroke-width="1.25" fill="none"/>
      <path d="M27 10Q16 12 18 4Q24 0 28 8M51 8Q53 0 62 4Q64 12 51 10" fill="#edf78b"/>
      <path d="M19 7Q22 10 27 10M53 8Q58 11 62 6" fill="none" stroke="#91af4f" stroke-width="1.6"/>
      <path d="M22 50q-9 3-7 7q5 3 16-2m16 0q12 5 16 1q1-4-7-7" fill="#77bb63"/>
      <path d="M16 55q6 0 12-3m23 1q5 2 10 1" stroke="#435e56" stroke-width="1.1" fill="none"/>
      <path d="M13 47Q12 23 38 19Q61 20 64 45Q66 56 39 56Q12 57 13 47Z" fill="#a3e576"/>
      <path d="M57 31Q63 40 63 46Q64 55 39 55Q15 55 14 47L15 43Q22 50 37 50Q51 52 57 45Q61 40 57 31Z" fill="#679e5c" stroke="none"/>
      <path d="M16 39Q19 27 32 23Q43 20 50 25L42 28Q32 27 25 33L22 42Z" fill="#e6ffb1" stroke="none"/>
      <path d="M23 30l4-2" stroke="#fffbd2" stroke-width="1.65" fill="none"/>
      <path d="M18 49q5 4 12 5M53 52q5-1 8-5" stroke="#466f53" stroke-width=".85" fill="none"/>
      <g stroke="#293548" stroke-width="1.15">
        <ellipse cx="31" cy="38" rx="4.65" ry="5.9" fill="#283349"/>
        <ellipse cx="48" cy="37" rx="4.65" ry="5.9" fill="#283349"/>
      </g>
      <path d="M28 41q3 4 6 0M45 40q3 4 6 0" stroke="#728c73" stroke-width="1.3" fill="none"/>
      <path d="M35 45q4 6 9-1" fill="#a76174" stroke="#304555" stroke-width="1.6"/>
      <ellipse cx="23" cy="45" rx="3.8" ry="1.5" fill="#f4be9b" stroke="none"/>
      <ellipse cx="54" cy="44" rx="3.8" ry="1.5" fill="#f4be9b" stroke="none"/>
      <g fill="#fff9d7" stroke="none"><ellipse cx="32" cy="35.8" rx="1.65" ry="2.2"/><ellipse cx="49" cy="34.8" rx="1.65" ry="2.2"/><circle cx="29.4" cy="40" r=".7"/><circle cx="46.4" cy="39" r=".7"/></g>
    </g>`);
  const bloop = svg(`
    <g stroke="#30274e" stroke-width="2.1">
      <path d="M17 44q-9 8-3 12q8 3 15-5m3 1q0 10 7 7q5-1 4-8m7 0q7 9 14 5q7-5-3-11" fill="#8d78e2"/>
      <path d="M14 53q6 3 13-2m8 3q1 4 5 2m13-4q4 5 10 2" fill="none" stroke="#5e4ba7" stroke-width="1.35"/>
      <path d="M12 44C13 26 19 20 26 17q-4-11 4-12q8-1 9 9q8 1 13 4C60 19 69 31 65 44Q63 53 39 53Q13 54 12 44Z" fill="#bd9bff"/>
      <path d="M59 25Q67 36 64 45Q61 52 39 52Q17 52 13 44L14 41Q24 48 41 46Q58 47 61 37Q62 31 59 25Z" fill="#8c73da" stroke="none"/>
      <path d="M16 37Q19 24 29 20L36 19Q24 26 23 36L20 41Z" fill="#f1ddff" stroke="none"/>
      <path d="M27 9q3-3 7 1l1 4" stroke="#f4dfff" stroke-width="1.7" fill="none"/>
      <path d="M19 28q2-3 5-5" stroke="#fff5ff" stroke-width="1.4" fill="none"/>
      <ellipse cx="41" cy="33" rx="11.3" ry="12.3" fill="#f9f0ff" stroke-width="1.85"/>
      <path d="M31 31q1-10 10-10q8 0 11 10q-5-5-10-5q-8 0-11 5Z" fill="#d2c2ef" stroke="none"/>
      <ellipse cx="45" cy="34" rx="5.9" ry="7.25" fill="#393054" stroke="#30274e" stroke-width=".8"/>
      <path d="M40 38q6 5 10-1q-1 5-5 5q-4-1-5-4Z" fill="#8f79c7" stroke="none"/>
      <ellipse cx="46.7" cy="31.5" rx="2.15" ry="2.9" fill="#fff" stroke="none"/>
      <circle cx="42.8" cy="37.4" r=".85" fill="#f8dfff" stroke="none"/>
      <path d="M33 47q5 4 10 0" fill="#a65b94" stroke-width="1.5"/>
      <ellipse cx="22" cy="44" rx="5" ry="2.5" fill="#ee80b6" stroke="none"/>
      <ellipse cx="58" cy="43" rx="3.5" ry="1.65" fill="#e7a0d9" stroke="none"/>
      <path d="M23 44l-2 1m4-1l-2 1" stroke="#ac6a9d" stroke-width=".8"/>
    </g>`);
  const zip = svg(`
    <g stroke="#392945" stroke-width="2.1">
      <path d="M24 45 12 53q2 6 17 2m19 0q13 4 17-1l-10-9" fill="#d95d7e"/>
      <path d="M15 53q7 0 11-3m25 2q7 3 11 1" stroke="#a34470" stroke-width="1.25" fill="none"/>
      <path d="M18 44Q5 31 16 13q9 6 10 13q10-7 22-3q3-8 14-12q8 15-5 29l-7 13H26Z" fill="#fd956b"/>
      <path d="M16 16q7 5 8 12l-6 4q-6-7-2-16ZM60 15q4 9-1 17l-8-5q2-7 9-12Z" fill="#d97283" stroke="#9c5269" stroke-width=".9"/>
      <path d="M54 28Q62 31 60 38l-9 14H26l-8-8Q12 37 13 31q8 13 18 14q17 6 23-4Z" fill="#d66d68" stroke="none"/>
      <path d="M24 28q10-6 20-4l6 4q-12-1-19 5l-8 2Z" fill="#ffcb95" stroke="none"/>
      <path d="M26 35Q36 23 50 34L56 45Q51 54 36 54q-11 0-17-8Z" fill="#ffd6a0"/>
      <path d="M51 37l5 8Q51 54 36 53q-10 0-16-7q13 5 22 2q8-2 9-11Z" fill="#e5a875" stroke="none"/>
      <path d="M52 35q6-15 12-11q10 7 4 16q-3 6-12 3" fill="#f5aa69"/>
      <path d="M67 29q4 6 1 11q-3 5-11 3l-1-3q9 1 11-7Z" fill="#da7a65" stroke="none"/>
      <path d="M61 26q5-1 6 4" stroke="#ffdfad" stroke-width="1.7" fill="none"/>
      <path d="M27 34l4-3m7-2l4 1" stroke="#fff0c5" stroke-width="1.45" fill="none"/>
      <ellipse cx="30" cy="38" rx="4.1" ry="5.4" fill="#472e49" stroke-width=".8"/>
      <ellipse cx="44" cy="37" rx="4.1" ry="5.4" fill="#472e49" stroke-width=".8"/>
      <path d="M27 41q3 3 6 0M41 40q3 3 6 0" fill="none" stroke="#b67a70" stroke-width="1.2"/>
      <path d="M33 45q4 4 9-1" fill="#bd6b7e" stroke="#472e49" stroke-width="1.55"/>
      <ellipse cx="23" cy="43.5" rx="3.7" ry="1.7" fill="#e88890" stroke="none"/>
      <ellipse cx="49.5" cy="42.5" rx="3.7" ry="1.7" fill="#e88890" stroke="none"/>
      <g fill="#fff3d9" stroke="none"><ellipse cx="31" cy="35.8" rx="1.45" ry="1.95"/><ellipse cx="45" cy="34.8" rx="1.45" ry="1.95"/><circle cx="28.7" cy="40" r=".65"/><circle cx="42.7" cy="39" r=".65"/></g>
    </g>`);
  const pets = [
    {key:'fluffy',name:'Fluffy',art:poses,moods:[
      ['hop','Krrí-oop!','chirrups and does a big hop.','alienA'],
      ['chirp','Wree-ble!','tilts up and warbles at you.','alienB'],
      ['glee','Prriiip!','trills and bounds in place.','alienC'],
      ['peek','Brup?','crouches and makes a questioning burble.','alienB']
    ]},
    {key:'sprout',name:'Sprout',art:sprout,
      moods:[['hop','Bip-bip!','wiggles its antennae and hops.','alienC'],['chirp','Pip?','tilts its head.','alienA'],['peek','Blip!','crouches and chirps.','alienB']]},
    {key:'bloop',name:'Bloop',art:bloop,
      moods:[['chirp','Bloooop!','makes a bubbly warble.','alienB'],['glee','Brr-up!','bounces on its three feet.','alienC'],['peek','Blub?','squishes down to peek at you.','alienA']]},
    {key:'zip',name:'Zip',art:zip,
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
