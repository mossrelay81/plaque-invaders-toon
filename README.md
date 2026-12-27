# Plaque Invaders
An original cel-anime space adventure and hands-free, two-minute toothbrushing timer. Launch, fly through a scrolling asteroid field, follow four brushing zones and a front-teeth finale, take on the mothership and collect crystals for cosmetic ships. An original synth score and arcade sound effects start after Launch; both can be muted. There is a reduced-motion option. The cockpit shows four 24-second mouth zones, then a final 24 seconds for top and bottom front teeth during the mothership fight.

## Play on iPhone
Open the published HTTPS page in Safari and tap **Share → Add to Home Screen**. Enable **Open as Web App** if it appears. Launch the installed app online once so it can cache the game.

Progress stays on the device unless you explicitly link family sync. In Parent Dashboard, start the family save from the original GitHub device, then link other devices with the same private pairing code. The relay stores encrypted pilot progress and uses revision checks to prevent silent overwrites; original/differing saves are backed up locally. Offline or conflicting progress stays on the device until safely reconciled. Device audio and motion preferences remain local.

## Host
The site is static. For GitHub Pages, publish the root of the main branch. No build step or secrets are required. Use HTTPS for the service worker. For local development: `python3 -m http.server 8080`.
