'use strict';
(() => {
  const fleet = document.getElementById('fleet');
  if (!fleet || document.getElementById('fleet-pager')) return;
  fleet.classList.add('hangar-carousel');
  fleet.setAttribute('role', 'region');
  fleet.setAttribute('aria-label', 'Hangar item cards');
  const pager = document.createElement('div');
  pager.id = 'fleet-pager';
  pager.className = 'fleet-pager';
  pager.innerHTML = '<button type="button" data-fleet-step="-1" aria-label="Previous item" aria-controls="fleet">‹</button><span class="fleet-position" aria-live="polite"></span><button type="button" data-fleet-step="1" aria-label="Next item" aria-controls="fleet">›</button>';
  fleet.before(pager);
  const bay = fleet.closest('#hangar');
  const tabs = [...bay.querySelectorAll('[data-hangar]')];
  const stations = bay.querySelector('.hangar-tabs');
  const console = document.createElement('div');
  console.className = 'bay-console';
  console.innerHTML = '<span class="console-bolts" aria-hidden="true"></span><button type="button" data-station="-1" aria-label="Previous fitting station">‹</button><button type="button" class="station-display" data-station="1" aria-label="Switch fitting station"><small>FITTING STATION</small><strong>Ships</strong></button><button type="button" data-station="1" aria-label="Next fitting station">›</button>';
  stations.after(console);
  stations.hidden = true;
  const rack = document.createElement('details');
  rack.className = 'bay-rack';
  rack.innerHTML = '<summary>Open inventory terminal</summary>';
  console.after(rack);
  for(const control of [bay.querySelector('#ship-pages'),bay.querySelector('.hangar-filter-bar')]){
    if(control)rack.append(control);
  }

  bay.classList.add('front-bay');
  const stationTitle = console.querySelector('strong');
  for (const button of console.querySelectorAll('button')) button.addEventListener('click', () => {
    const index=tabs.findIndex(tab=>tab.getAttribute('aria-pressed')==='true');
    const target=tabs[(Math.max(0,index)+Number(button.dataset.station)+tabs.length)%tabs.length];
    target.click();
    button.focus({preventScroll:true});
  });

  const [back, next] = pager.querySelectorAll('button');
  const position = pager.querySelector('.fleet-position');
  const cards = () => Array.from(fleet.children);
  const left = card => card.getBoundingClientRect().left - fleet.getBoundingClientRect().left + fleet.scrollLeft;
  function indexOf(items) {
    return items.reduce((best, card, i) =>
      Math.abs(left(card) - fleet.scrollLeft) < Math.abs(left(items[best]) - fleet.scrollLeft) ? i : best, 0);
  }
  function paint() {
    stationTitle.textContent = tabs.find(tab=>tab.getAttribute('aria-pressed')==='true')?.textContent || 'Ships';
    const items = cards(), index = indexOf(items);
    pager.hidden = !items.length;
    back.disabled = index === 0;
    next.disabled = index >= items.length - 1;
    const label = items.length ? (index + 1) + ' / ' + items.length + (items.length > 1 ? ' · SWIPE THE BAY' : '') : '';
    if (position.textContent !== label) position.textContent = label;
  }
  function step(delta) {
    const items = cards();
    const target = items[Math.max(0, Math.min(items.length - 1, indexOf(items) + delta))];
    if (!target) return;
    const reduce = document.getElementById('cabinet')?.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    fleet.scrollTo({left: left(target), behavior: reduce ? 'instant' : 'smooth'});
  }
  back.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  fleet.addEventListener('scroll', paint, {passive: true});
  fleet.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const items = cards();
    const focused = event.target.closest('.kit-card');
    const i = focused ? items.indexOf(focused) : indexOf(items);
    const target = items[i + (event.key === 'ArrowLeft' ? -1 : 1)]?.querySelector('button');
    target?.focus();
  });
  new MutationObserver(() => {
    const focus = document.activeElement?.closest('.kit-card');
    fleet.scrollTo({left: focus && fleet.contains(focus) ? left(focus) : 0, behavior: 'instant'});
    paint();
  }).observe(fleet, {childList: true});
  paint();
})();
