# Lock Your Screen

A short, silly 3D game that teaches one habit: lock your screen whenever you get up.

## Files

- `demo.html`: the game (levels 1 and 2). This is the version published as the online demo.
- `music/`: menu track (with lyrics) and gameplay track (instrumental).
- `offline/`: a self-contained copy for presenting without internet. Rebuild it with `python3 build_offline.py` after changing `demo.html`.
- `vendor/`: three.js and fonts used by the offline build (licences in `vendor/LICENCES.md`).
- `level-1-map.html`, `level-2-plan.html`, `style-frames.html`: design documents.
- `index.html`: the first 2D prototype, kept for reference.

## Presenting on a laptop

1. Copy the whole `offline` folder to the demo laptop and open `offline/index.html` in Chrome or Edge.
2. Open Settings and set sound and music levels on the room speakers.
3. Decide whether to use **Presenter mode** (Settings). With it on, pressing L at the desk wins without locking the laptop. With it off, the real shortcut locks the machine, so be ready to log back in.
4. Play both levels once on the actual laptop the day before, to check it runs smoothly.
