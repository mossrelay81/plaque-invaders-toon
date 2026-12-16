'use strict';
(() => {
  const hangar = document.getElementById('hangar');
  const controls = hangar?.querySelector('.hangar-crystals');
  if (!hangar || !controls || hangar.querySelector('.fluffy-spot')) return;

  const spot = document.createElement('div');
  spot.className = 'fluffy-spot';
  spot.innerHTML = '<button type="button" class="fluffy-pet" aria-label="Fluffy, the Hangar frog. Tap to play." title="Fluffy"><span class="fluffy-shadow" aria-hidden="true"></span><span class="fluffy-pose" aria-hidden="true"><img src="./fluffy.svg?v=1" width="128" height="112" alt="" draggable="false"><span class="fluffy-eyes"></span></span><span class="fluffy-bubble" aria-hidden="true"></span></button><span class="sr fluffy-live" aria-live="polite"></span>';
  controls.before(spot);
  const pet = spot.querySelector('.fluffy-pet');
  const bubble = spot.querySelector('.fluffy-bubble');
  const live = spot.querySelector('.fluffy-live');
  const moods = [
    ['hop', 'Bloop!', 'Fluffy goes bloop and bounces.'],
    ['blink', 'Ribbit!', 'Fluffy blinks and gives a happy ribbit.'],
    ['glee', 'Hi, pilot!', 'Fluffy grins at the pilot.'],
    ['peek', '?!', 'Fluffy looks surprised, then settles.']
  ];
  let taps = 0, reset;
  pet.addEventListener('click', () => {
    if (hangar.hidden) return;
    const [mood, text, spoken] = moods[taps++ % moods.length];
    clearTimeout(reset);
    delete pet.dataset.mood;
    // Restart a squash-and-stretch on every tap while the hit area stays put.
    void pet.offsetWidth;
    pet.dataset.mood = mood;
    bubble.textContent = text;
    live.textContent = spoken;
    reset = setTimeout(() => {
      delete pet.dataset.mood;
      bubble.textContent = '';
      live.textContent = '';
    }, 1150);
  });
})();
