'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PlaqueRanks = api;
})(typeof window === 'object' ? window : null, function () {
  // In-game ranks are per pilot. A week opens at 07:00 London time on Saturday,
  // even on devices travelling abroad or following a different system time zone.
  const DAY = 86400000;
  const SATURDAY = Date.UTC(1970, 0, 3);
  const MAX_LEVEL = 10000;
  const london = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', hourCycle: 'h23'
  });
  const ranks = [
    {from:1,title:'Starfighter',badge:'✦',colour:'#79eaff'},
    {from:3,title:'Squadron Ace',badge:'✸',colour:'#a9ffb1'},
    {from:6,title:'Nebula Ranger',badge:'◈',colour:'#baafff'},
    {from:10,title:'Star Commander',badge:'✷',colour:'#ffc76e'},
    {from:16,title:'Galaxy Guardian',badge:'✹',colour:'#ffa5d5'},
    {from:25,title:'Cosmic Legend',badge:'✺',colour:'#fff1a6'}
  ];

  function weekId(now = Date.now()) {
    let date = new Date(now);
    if (!Number.isFinite(date.getTime())) date = new Date();
    const parts = Object.fromEntries(london.formatToParts(date)
      .filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
    const day = Date.UTC(parts.year, parts.month - 1, parts.day);
    const daysSinceSaturday = (day - SATURDAY) / DAY;
    const week = Math.floor(daysSinceSaturday / 7);
    return daysSinceSaturday % 7 === 0 && parts.hour < 7 ? week - 1 : week;
  }

  function rankInfo(value) {
    const level = Number.isSafeInteger(value) && value > 0 ? Math.min(MAX_LEVEL, value) : 1;
    let entry = ranks[0];
    for (const rank of ranks) if (rank.from <= level) entry = rank;
    return {
      level, title: entry.title, badge: entry.badge, colour: entry.colour,
      label: 'Level ' + level + ' ' + entry.title,
      crystals: level === 1 ? 0 : 25 + 8 * (level - 2) + 5 * Math.floor(level / 5)
    };
  }

  function normalize(raw, now = Date.now()) {
    const week = weekId(now);
    if (!raw || !Number.isSafeInteger(raw.level) || raw.level < 1 ||
        raw.level > MAX_LEVEL || !Number.isSafeInteger(raw.lastWeek) ||
        Math.abs(raw.lastWeek) > 1000000) return {level:1,lastWeek:week};
    // Do not move lastWeek backwards if the system clock was corrected.
    return {level:raw.level,lastWeek:raw.lastWeek};
  }

  function advance(raw, now = Date.now()) {
    const state = normalize(raw, now);
    const week = weekId(now);
    const prizes = [];
    const promotions = Math.min(MAX_LEVEL - state.level, week - state.lastWeek);
    for (let step = 0; step < promotions; step++) {
      state.level++;
      prizes.push(rankInfo(state.level));
    }
    if (week > state.lastWeek) state.lastWeek = week;
    return {state,prizes};
  }

  const ARC_ORIGIN = Date.UTC(2026, 11, 12, 7);
  const ARC_TITLES = ['First Flight','Quarterdeck','Silver Stripe','Night Watch',
    'Afterburn','Wingmate','Starlight','Hull Runner','Squadron','Burnished Gold',
    'Sunward','Slipstream','Rebel Flight','Ion Crown','Midnight Run','Dark Star',
    'Corsair','Lucky Strike','Black Comet','Violet Blade','Deep Orbit','Last Light','Space Pirate'];
  const ARC_HUES = [48,43,38,33,26,19,12,4,355,344,333,322,312,304,296,287,279,272,264,254,245,237,285];
  function legendaryArc(now = Date.now()) {
    const week = Math.max(1, Math.min(ARC_TITLES.length, weekId(now) - weekId(ARC_ORIGIN) + 1));
    const chapter = week === 23 ? 6 : Math.min(5, Math.floor((week - 1) / 4));
    return {week, total:ARC_TITLES.length, chapter, title:ARC_TITLES[week-1], hue:ARC_HUES[week-1]};
  }
  return Object.freeze({weekId, rankInfo, normalize, advance, legendaryArc});
});
