'use strict';

// Keep released entries and IDs stable. Prepend each new release, newest first.
// Dates are calendar dates (YYYY-MM-DD), not timestamps.
window.PlaqueUpdateHistory = [
 {
   id:'plaque-excused-brushing',title:'Parent dashboard: excused brushing',date:'2026-12-16',
   changes:[['Streak protection','If a brushing window is missed through circumstances outside the pilot’s control, a parent can excuse it for the morning, evening or both. The streak and normal crystal rewards are restored without recording a mission.']]
 },
 {
   id:'plaque-toothrush-hangar',title:'Toothrush: Hangar Overdrive',date:'2026-12-16',
   changes:[['Three upgrade bays','Reactors change the way you fire, deflectors intercept enemy shots, and salvage gear banks more crystals when you finish.'],
   ['Phaser finishes','Try new looks for the last blast without changing damage or brushing time.'],
   ['Saturday ranks','Each pilot starts as a Level 1 Starfighter. Promotions and growing crystal prizes arrive from 7 am UK every Saturday.'],
   ['Swipe the Hangar','Stand inside the bay, swipe between nose-on ships and try customisations at the fitting console.'],
   ['Meet Fluffy','Watch the not-very-fluffy alien roam the Hangar floor. Tap for a hop and a strange little chirrup.']]
 },
 {
   id:'plaque-weekend-lock',title:'Weekend lights out at 8 pm',date:'2026-12-12',
   changes:[['Saturday and Sunday','The hangar locks at 8 pm and reopens at 7 am UK time. Morning brushes still run from 7 am until noon; evening brushes open at 5 pm. Leave enough time for the launch and the full two-minute brush.']]
 },
 {
   id:'plaque-five-minute-mission',title:'Five-minute mission window',date:'2026-12-10',
   changes:[['Enemies incoming','A visible five-minute game clock starts when you open Plaque Invaders. Your full two-minute brush must fit inside it.'],
   ['Timed hangar lock','Time running out closes the game until you reopen it. Existing brushing cutoffs still win when they come sooner. Already-earned progress stays saved.']]
 },
 {
   id:'plaque-evening-cutoff-8',title:'Evening cutoff moves to 8 pm',date:'2026-12-09',
   changes:[['School-day evenings','The evening window now runs from 5 pm to 8 pm UK time. Start with enough time for the full brush. Morning, weekend, and school-holiday hours are unchanged.']]
 },
 {
   id:'plaque-legendary-edition',title:'Legendary Edition',date:'2026-12-09',
   changes:[['Ben’s flight deck','Choose Ben to show the Legendary Edition title and a new hangar scene with his starfighter, co-pilot and robot dog. The original pilot keeps their usual title screen.']]
 },
 {
   id:'plaque-pilot-profiles',title:'Two pilots, two saves',date:'2026-12-09',
   changes:[['Switch pilots','Tap Pilot on the title screen. The original save stays intact, and Ben has his own crystals, missions, streak and Hangar.'],['Rogue of the Stars','Ben takes over the title artwork when his profile is active.'],['Parent Dashboard','Check the pilot name before changing a balance. Undoing a purchase returns the crystals to that pilot.']]
 },
 {
   id:'plaque-crystal-counter-sync',title:'Crystal counter stays up to date',date:'2026-12-09',
   changes:[['Parent Dashboard','Saving a crystal balance updates the title screen and Hangar. An already-open tab on the same site also picks up the saved balance.']]
 },
 {
   id:'plaque-public-parent-dashboard',title:'Parent Dashboard',date:'2026-12-09',
   changes:[['Manage your local game','Open Parent Dashboard in the Hangar to check progress, review crystal balance changes or refund paid Hangar gear. Create a six-digit passcode the first time you use it on each browser.']]
 },
 {
   id:'plaque-school-break-hours',title:'More time on weekends and school breaks',date:'2026-12-09',
   changes:[['Weekend and holiday brushing','Morning missions can launch from 7 am until noon; evening missions from 5 pm until bedtime at 11 pm UK time. You still get one mission per window, and you need time for the full brush.'],['Regular school days unchanged','The 8 am and 7:30 pm cutoffs still apply on school days. The early countdowns are hidden on relaxed days.']]
 },
 {
   id:'plaque-flight-dock',title:'Flight deck controls and vibration',date:'2026-12-09',
   changes:[['Easier to reach','Settings and What’s New sit beneath the main play buttons, well clear of phone status bars.'],['Mission vibration','Supported devices give a short pulse for key brushing cues and the finale. Turn it off in Settings.']]
 },
 {
   id:'plaque-christmas-carol',title:'Carol of the Bells in 8-bit',date:'2026-12-09',
   changes:[['December homepage','An original 8-bit arrangement of the traditional Carol of the Bells tune plays on the title screen all December.']]
 },
  {
    id: '2026-12-09-flight-hours',
    title: 'New launch windows',
    date: '2026-12-09',
    changes: [
      ['Morning and evening launches', 'Brush missions open 7–8 am and 5–7:30 pm UK time. The flight deck shows the countdown to each cutoff and only launches if there’s time for the full two-minute brush.'],
      ['Bedtime screen', 'From 11 pm to 7 am UK time, Plaque Invaders switches to a quiet bedtime screen. Normal play returns when the morning window opens.'],
      ['What’s New', 'Check the title screen for new flight-deck, Hangar and seasonal updates.']
    ]
  },
  {
    id: '2026-12-08-holiday-flight-deck',
    title: 'The festive flight deck',
    date: '2026-12-08',
    changes: [
      ['Christmas all December', 'A snowy title screen, Christmas lettering, candy canes, presents and a sleigh-bell version of the music switch on automatically in December.'],
      ['A year of holidays', 'October is Halloween from start to finish. New Year and Easter get their own short seasonal makeovers.'],
      ['Day and night', 'Morning missions fly in daylight. Evening missions fly at night.']
    ]
  },
  {
    id: '2026-12-08-hangar-expansion',
    title: 'Make it your ship',
    date: '2026-12-08',
    changes: [
      ['Free 8 Bit Starship', 'Claim the 8 Bit Starship in the Hangar without spending crystals.'],
      ['Two ship collections', 'Browse the Kids’ page and Dad’s page separately. The classic screen ships keep their original colours.'],
      ['Colour Lab', 'Unlock paints and change the hull, trim and cockpit glass on compatible ships.'],
      ['Confirm before spending', 'The Hangar shows the price and asks you to confirm before it spends any crystals.']
    ]
  },
  {
    id: '2026-12-07-ultimate-phaser',
    title: 'Mega Ultra Phaser',
    date: '2026-12-07',
    changes: [
      ['A bigger finale', 'The Mega Ultra Phaser charges up while the regular guns are still firing, then unleashes one huge blast on the mothership.'],
      ['Bigger brush rewards', 'Consecutive completed brush slots earn 8 crystals, then 9, then 10 and so on. A missed slot resets the bonus, not the crystals already earned.']
    ]
  },
  {
    id: '2026-12-06-liftoff',
    title: 'Five seconds to liftoff',
    date: '2026-12-06',
    changes: [
      ['Cinematic launch', 'A short launch reel takes you into the battle before the two-minute brushing timer starts.'],
      ['Two chances to fly', 'Morning and evening became separate brush missions, with one completed run per slot.']
    ]
  },
  {
    id: '2026-12-05-first-flight',
    title: 'First flight',
    date: '2026-12-05',
    changes: [
      ['Hands-free brush mission', 'Fly automatically while you brush. The cockpit lights up each of the four brushing zones and tells you where to brush next.'],
      ['Mothership at the end', 'Finish the brush run to face the mothership and earn crystals to use in the Hangar.'],
      ['Make it comfortable', 'Music and sound effects can be turned off separately, and reduced motion is available.']
    ]
  }
];
