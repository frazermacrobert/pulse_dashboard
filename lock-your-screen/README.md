# Lock It Down

(Previously called Lock Your Screen. The folder keeps its old name so existing links still work.)

A short, silly 3D game that teaches one habit: lock your screen whenever you get up.

## Files

- `demo.html`: the game (three levels, a bonus level and rush hour). This is the version published as the online demo.
- `music/`: menu track (with lyrics) and gameplay track (instrumental).
- `offline/`: a self-contained copy for presenting without internet. Rebuild it with `python3 build_offline.py` after changing `demo.html`.
- `vendor/`: three.js and fonts used by the offline build (licences in `vendor/LICENCES.md`).
- `js/puppet.js` and `js/cast.js`: the felt hand puppets and the cast list. Level 1's people are all built from the character sheet in `references/puppets/` (Mark is the boss, Memo is you); `puppet-lab/` shows them on their own. The textures they use are in `assets/felt/`, and the talking-head portraits in `assets/faces/`.
- `level-1-map.html`, `level-2-plan.html`, `level-3-plan.html`, `style-frames.html`: design documents.
- `index.html`: the first 2D prototype, kept for reference.

## Presenting on a laptop

1. Copy the whole `offline` folder to the demo laptop and open `offline/index.html` in Chrome or Edge.
2. Open Settings and set sound and music levels on the room speakers. Turn **Instructions** on if newcomers will play: it shows a short how-to card before each level. (The first press of a level asks this once.)
3. Decide whether to use **Presenter mode** (Settings). With it on, pressing L at the desk wins without locking the laptop. With it off, the real shortcut locks the machine, so be ready to log back in.
4. Play all three levels (and the bonus level if you plan to show it) once on the actual laptop the day before, to check it runs smoothly.

## Level 3: the café

Every run builds a new café from twelve furniture pieces, then picks two event cards (spilt latte, a waiter, a dog on a long lead, a pram, the client stopping for a chat, your friend nipping to the loo, a queue, or the client taking a call). Your laptop is always in the far corner from the counter, so every run is a proper journey.

The client always comes in through the side or back door. To make each café fair, the game times their entrance so a tidy run beats their gaze by roughly 2 to 4 seconds: they may pause at the door, visit the counter or head straight to a seat, and never walk faster than you. Medals: gold for 3 seconds to spare with your coffee intact, silver for an intact coffee or 2 seconds to spare, bronze for just making it. Rush hour (a button on the level 3 briefing card) chains cafés with more events and a faster client; your best streak is saved in the browser.

## Level 2: desk duty

A close-up of your desk. Something keeps calling you away (tea round, fire drill, a parcel), and the moment you stand up you have to hit LOCK (or press L) before you step out of the pink circle. Lock too early and it counts against you; miss it and the bandit from the lunch break gets in and sends your files. Three strikes and you're out. The window shrinks each round, and after eight locks the final round asks for the real shortcut. Medals are based on your average reaction time.

## Bonus level: the lunch break

The original level 2 runner, now a hidden Easter egg: click the last key of the shortcut on the title screen (Q on Mac, L on Windows).
