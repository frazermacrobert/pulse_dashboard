# Puppet lab

A viewer for the felt hand puppets, built from the portraits in `../references/puppets/`. It needs a local web server (textures load over HTTP): run `python3 -m http.server` from `lock-your-screen/`, then open one of these:

- `http://localhost:8000/puppet-lab/?who=mark` for one character from the cast, or a comma-separated list such as `?who=mark,memo,sue`, which lines them up (call `view({k:'row'})` in the console to frame the row)
- `http://localhost:8000/puppet-lab/?spec=` followed by a URL-encoded character spec, such as the contents of `mark.json`

The builder is `../js/puppet.js`, the same file the game uses. It makes one base puppet with swappable hair (crop, quiff, bald, cap, long, bob, wavy, curly, bun, man bun), brows, nose, facial hair (stubble, beard, moustache), glasses and outfit (top with optional stripe or check pattern, collar, open jacket, tie, bib, pendant), using fleece and wool fibre textures from Poly Haven. `P.setMouth(angle)` opens the hinged jaw for talking, and `P.look(x, y)` moves the pupils.

The cast lives in `../js/cast.js`: one spec per person, matched by eye to their portrait.
