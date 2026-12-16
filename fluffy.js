'use strict';
(() => {
  const hangar = document.getElementById('hangar');
  const bay = hangar?.querySelector('#fleet');
  if (!bay || hangar.querySelector('.fluffy-spot')) return;

  const spot = document.createElement('div');
  spot.className = 'fluffy-spot';
  const poses = ['idle','crouch','hop','chirp'].map(name =>
    '<img class="fluffy-frame fluffy-frame-'+name+'" src="./fluffy-'+name+'.webp?v=1" alt="" draggable="false">').join('');
  spot.innerHTML = '<button type="button" class="fluffy-pet" aria-label="Fluffy, the roaming Hangar alien. Tap to play." title="Fluffy"><span class="fluffy-shadow" aria-hidden="true"></span><span class="fluffy-figure" aria-hidden="true"><span class="fluffy-pose">'+poses+'</span></span><span class="fluffy-bubble" aria-hidden="true"></span></button><span class="sr fluffy-live" aria-live="polite"></span>';
  bay.after(spot);
  const pet = spot.querySelector('.fluffy-pet');
  const bubble = spot.querySelector('.fluffy-bubble');
  const live = spot.querySelector('.fluffy-live');
  const moods = [
    ['hop', 'Krrí-oop!', 'Fluffy chirrups and does a big hop.', 'alienA'],
    ['chirp', 'Wree-ble!', 'Fluffy tilts up and warbles at you.', 'alienB'],
    ['glee', 'Prriiip!', 'Fluffy trills and bounds in place.', 'alienC'],
    ['peek', 'Brup?', 'Fluffy crouches and makes a questioning burble.', 'alienB']
  ];
  let taps = 0, reset;
  pet.addEventListener('click', () => {
    if (hangar.hidden) return;
    const [mood, text, spoken, sound] = moods[taps++ % moods.length];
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
      live.textContent = '';
    }, 1050);
  });
})();
