# Puppet lab

A viewer for the new felt hand puppets, built from the portraits in `../references/puppets/`. It needs a local web server (textures load over HTTP): run `python3 -m http.server` from `lock-your-screen/`, then open `http://localhost:8000/puppet-lab/?spec=` followed by a URL-encoded character spec, such as the contents of `mark.json`.

`puppet.js` builds one base puppet with swappable head, hair, brows, nose, facial hair, glasses and outfit, using fleece and wool fibre textures from Poly Haven. `P.setMouth(angle)` opens the hinged jaw for talking, and `P.look(x, y)` moves the pupils.
