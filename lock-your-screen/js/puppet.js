/* Felt hand puppets for Lock It Down.
   One base puppet with swappable hair, brows, nose, facial hair, glasses and outfit, built to match the
   character sheet in references/puppets. Muppet proportions (big head, small body), fleece and wool fibre
   materials (MeshPhysicalMaterial with sheen and a fibre normal map), and a hinged jaw that opens to talk.
   Origin at the feet; about 2.45 tall before scaling. buildPuppet(spec) returns parts, including a userData
   object that matches the game's old person() puppets so pose(), walkAnim() and setFace() keep working. */
(function (T) {
  if (!T) return;
  const ASSET = () => window.PUPPET_ASSETS || 'assets/felt/';
  const LITE = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const SEG = LITE ? 24 : 32;
  const TL = new T.TextureLoader(), texCache = {}, matCache = {};
  function tex(file, rep) {
    const k = file + rep; if (texCache[k]) return texCache[k];
    const t = TL.load((window.PUPPET_TEX && window.PUPPET_TEX[file]) || ASSET() + file); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
    return (texCache[k] = t);
  }
  const FIBRE = {
    fleece: ['fleece_detail.jpg', 'fleece_nor.jpg', 'fleece_rough.jpg'],
    wool: ['wool_detail.jpg', 'wool_nor.jpg', 'wool_rough.jpg'],
  };
  function shade(hex, f) { const c = new T.Color(hex); c.lerp(new T.Color(f > 0 ? '#ffffff' : '#000000'), Math.abs(f)); return '#' + c.getHexString(); }
  // fleece for skin and hair, wool for clothes; the detail map adds real fibre light and shade over our own colour
  function fibre(hex, kind, o) {
    o = o || {}; const k = hex + (kind || 'fleece') + JSON.stringify(o); if (matCache[k]) return matCache[k];
    const f = FIBRE[kind || 'fleece'], rep = o.rep || 1.4, ns = o.ns || 1.3;
    const base = { color: new T.Color(hex), map: o.map || tex(f[0], rep), normalMap: tex(f[1], rep), normalScale: new T.Vector2(ns, ns), roughnessMap: tex(f[2], rep), roughness: 1, metalness: 0 };
    const m = LITE ? new T.MeshStandardMaterial(base) : new T.MeshPhysicalMaterial(Object.assign(base, { sheen: new T.Color(hex).lerp(new T.Color('#ffffff'), o.sheen != null ? o.sheen : .3) }));
    return (matCache[k] = m);
  }
  const plainCache = {};
  const plain = (hex, o) => { const k = hex + JSON.stringify(o || {}); return plainCache[k] || (plainCache[k] = new T.MeshStandardMaterial(Object.assign({ color: hex, roughness: .5, metalness: 0 }, o || {}))); };
  const add = (geo, mat, x, y, z, parent, cast) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast !== false; m.receiveShadow = true; parent.add(m); return m; };
  // smooth lathe: short profiles are resampled along a spline so silhouettes don't facet
  const lathe = (pts, seg, ps, pl) => {
    let v = pts.map(([r, y]) => new T.Vector2(Math.max(.0001, r), y));
    if (v.length >= 4 && v.length < 14) v = new T.SplineCurve(v).getPoints(LITE ? 14 : 20).map(p => new T.Vector2(Math.max(.0001, p.x), p.y));
    return new T.LatheGeometry(v, seg || 40, ps || 0, pl || Math.PI * 2);
  };
  const capsule = (r, len, seg) => { const pts = []; const n = 6; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push(new T.Vector2(Math.max(.0001, Math.cos(a) * r), -len / 2 + Math.sin(a) * r)); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push(new T.Vector2(Math.max(.0001, Math.cos(a) * r), len / 2 + Math.sin(a) * r)); } return new T.LatheGeometry(pts, seg || 16); };
  const geoCache = {}; const G = (k, f) => geoCache[k] || (geoCache[k] = f());

  // head profiles (radius, height); the mouth line is y = 0 and the jaw hinges at the back of it
  const UP = [[.39, 0], [.398, .08], [.39, .17], [.366, .27], [.328, .37], [.272, .46], [.198, .535], [.104, .585], [0, .6]];
  const LOW = [[.387, 0], [.383, -.07], [.366, -.15], [.334, -.225], [.282, -.285], [.2, -.328], [.1, -.35], [0, -.356]];
  const ZS = .9;
  const rAt = y => { for (let i = 1; i < UP.length; i++) if (UP[i][1] >= y) { const [r0, y0] = UP[i - 1], [r1, y1] = UP[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };

  // a canvas texture painted per pixel; lathe u = 0 faces the viewer, and the bottom canvas row is the first profile point
  function painted(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = fn(x / w, y / h), i = (y * w + x) * 4; img.data[i] = o[0]; img.data[i + 1] = o[1]; img.data[i + 2] = o[2]; img.data[i + 3] = o[3]; }
    g.putImageData(img, 0, 0); const t = new T.CanvasTexture(c); return t;
  }

  // hair shell: the head's own profile pushed out by `pad`; vertices below a hairline that runs from `front`
  // (over the brows) to `side` (above the ears) to `back` (the nape) are tucked inside the head, so the edge follows the face
  const shellProfile = () => new T.SplineCurve(UP.map(([r, y]) => new T.Vector2(r, y))).getPoints(LITE ? 18 : 26);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function hairLine(o, x, z) { const f = Math.abs(Math.atan2(x, z)) / Math.PI; return f < .5 ? o.front + (o.side - o.front) * smooth(.12, .5, f) : o.side + (o.back - o.side) * smooth(.5, .85, f); }
  function shell(P, s, o) {
    o = Object.assign({ front: .43, side: .22, back: .02, pad: .022 }, o);
    const g = new T.LatheGeometry(shellProfile().map(v => new T.Vector2(Math.max(.0001, v.x), v.y)), LITE ? 28 : 40), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), r = Math.hypot(x, z);
      if (y < hairLine(o, x, z)) { pos.setXYZ(i, x * .94, y, z * .94); continue; }
      const k = r > .001 ? (r + o.pad) / r : 1; pos.setXYZ(i, x * k, y + o.pad * .5, z * k); }
    g.computeVertexNormals();
    const m = fibre(s.hair, 'fleece', { ns: 2.2, rep: 3, sheen: .15 }); const c = add(g, m, 0, 0, 0, P.head); c.scale.z = ZS;
    // nape: short hair carries on down the back of the head, over the jaw's hinge
    if (o.back < .1 && !o.noNape) { const n = add(lathe([[.36 + o.pad * .6, -.2], [.384 + o.pad, -.1], [.392 + o.pad, 0], [.396 + o.pad, .08]], SEG, Math.PI * .7, Math.PI * .6), m, 0, 0, 0, P.head); n.scale.z = ZS; }
    return m;
  }
  // points on the hair surface, above the hairline, for curls and tufts
  function scalpPoints(o, n, pad, seed) { const out = []; let k = seed || 1; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let tries = 0; out.length < n && tries < n * 30; tries++) { const a = (rnd() * 2 - 1) * Math.PI, y = rnd() * .62; const r = rAt(Math.min(.6, y)) + pad, x = Math.sin(a) * r, z = Math.cos(a) * r;
      if (y < hairLine(o, x, z) + .03) continue; out.push([x, y, z * ZS]); } return out; }
  const HAIR = {
    none() {},
    crop(P, s, o) { return shell(P, s, o); },
    quiff(P, s) { const m = shell(P, s, { front: .45, pad: .026 }); const q = add(new T.SphereGeometry(.15, 20, 12), m, 0, .5, .27, P.head); q.scale.set(1.5, .42, .8); q.rotation.x = -.75; },
    bald(P, s) { if (s.sides) shell(P, s, { front: .9, side: .26, back: .2, pad: .012, noNape: 1 }); },
    cap(P, s) { const m = fibre(s.hair, 'wool', { rep: 2 }); const c = add(new T.SphereGeometry(.415, 32, 14, 0, Math.PI * 2, 0, Math.PI * .42), m, 0, .2, -.01, P.head); c.scale.z = ZS * 1.02;
      const br = add(new T.CylinderGeometry(.3, .3, .035, 24, 1, false, 0, Math.PI), m, 0, .45, .26, P.head); br.rotation.y = Math.PI / 2; br.rotation.x = .12; br.scale.x = .9; },
    // hair that falls past the jaw: a shell plus a skirt round the sides and back, open at the face
    long(P, s, o) {
      o = o || {}; const len = o.len != null ? o.len : -.6, flare = o.flare || .07, open = o.open || .3;
      const m = shell(P, s, { front: s.fringe ? .36 : .44, side: .3, back: .1, pad: .026, noNape: 1 }); m.side = T.DoubleSide;
      const pts = [], top = .34;
      for (let i = 0; i <= 12; i++) { const t = i / 12, y = top - t * (top - len); const r0 = y > 0 ? rAt(y) : .39; pts.push([r0 + .03 + flare * t * t + (o.wavy ? .018 * Math.sin(t * 9) : 0), y]); }
      const skirt = add(lathe(pts.reverse(), SEG, Math.PI * open, Math.PI * (2 - 2 * open)), m, 0, 0, 0, P.head); skirt.scale.z = ZS;
      if (s.fringe) { const f = add(new T.SphereGeometry(.32, 28, 10, 0, Math.PI * 2, 0, Math.PI * .35), m, 0, .3, .05, P.head); f.scale.set(1.2, .9, 1.2); f.rotation.x = .35; }
      return m;
    },
    bob(P, s) { HAIR.long(P, s, { len: -.14, flare: .06, open: .33 }); },
    wavy(P, s) { HAIR.long(P, s, { len: -.62, flare: .1, wavy: 1, open: .29 }); },
    curly(P, s) {
      const o = { front: .44, side: .14, back: -.02, pad: .04 }, m = shell(P, s, o);
      scalpPoints(o, 46, .05, 7).forEach(([x, y, z], i) => add(G('curl' + (i % 3), () => new T.SphereGeometry(.07 + (i % 3) * .015, 8, 6)), m, x, y, z, P.head));
    },
    // hair pulled up into a bun at the back; manbun: a short knot high on the crown
    bun(P, s) { const m = shell(P, s, { front: .44, side: .24, back: .04 }); add(new T.SphereGeometry(.15, 18, 12), m, 0, .6, -.16, P.head); },
    manbun(P, s) { const m = shell(P, s, { front: .47, side: .26, back: .06, pad: .016 }); const b = add(new T.SphereGeometry(.12, 18, 12), m, 0, .66, -.06, P.head); b.scale.y = 1.15; },
  };
  const NOSES = {
    // one smooth shape, drooping a little
    long(P, s) { const m = fibre(s.noseColour || shade(s.skin, -.06), 'fleece', { ns: 1 }); const n = add(G('nosel', () => new T.SphereGeometry(.1, 24, 18)), m, 0, .18, .4, P.head, false); n.scale.set(.82, 1.3, .9); n.rotation.x = .45; },
    round(P, s) { const m = fibre(s.noseColour || shade(s.skin, -.05), 'fleece', { ns: 1 }); const n = add(G('noser', () => new T.SphereGeometry(.1, 24, 18)), m, 0, .19, .4, P.head, false); n.scale.set(1, .95, .9); },
    ball(P, s) { add(G('noseb', () => new T.SphereGeometry(.105, 24, 18)), fibre(s.noseColour || '#e2335c', 'fleece'), 0, .2, .41, P.head, false); },
  };
  // facial hair: a speckled shell over the jaw (stubble), or a dense one plus a moustache (beard)
  function jawShell(P, s, density, reach, solid) {
    const col = new T.Color(s.hair);
    const t = painted(256, 64, (u, v) => {
      const d = Math.min(u, 1 - u), side = Math.max(0, 1 - d / reach), low = Math.min(1, Math.max(0, (v - .02) / .3));
      const g = solid ? .75 + Math.random() * .25 : Math.random() < .5 ? .55 + Math.random() * .45 : .25 + Math.random() * .3;
      return [col.r * 255, col.g * 255, col.b * 255, Math.min(1, side * low * 1.3) * density * g * 255];
    });
    const sh = add(P.jawMesh.geometry, new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1 }), 0, 0, .3, P.jaw, false);
    sh.scale.set(1.012, 1.008, ZS * 1.012);
  }
  const FACIAL = {
    none() {},
    stubble(P, s) { jawShell(P, s, .62 * (s.stubble || 1), .34); },
    beard(P, s) {
      jawShell(P, s, 1, .5, true);
      const m = fibre(s.beardColour || s.hair, 'fleece', { ns: 2.4, rep: 3 });
      const chin = add(new T.SphereGeometry(.2, 20, 12), m, 0, -.27, .5, P.jaw); chin.scale.set(1.2, .55, .45);
      FACIAL.moustache(P, s);
    },
    moustache(P, s) { const m = fibre(s.beardColour || s.hair, 'fleece', { ns: 2.4, rep: 3 }); [-1, 1].forEach(k => { const t = add(new T.SphereGeometry(.1, 16, 10), m, k * .09, .03, .36, P.head, false); t.scale.set(1.35, .36, .5); t.rotation.z = k * .12; }); },
  };
  function glasses(P, s) {
    const gm = plain(s.glasses.frame || '#1b1b1f', { roughness: .4 }), r = s.glasses.r || .108;
    [-1, 1].forEach(k => { add(G('glass' + r, () => new T.TorusGeometry(r, .012, 8, 30)), gm, k * .13, .3, .41, P.head, false);
      const arm = add(new T.BoxGeometry(.012, .012, .3), gm, k * (.13 + r), .32, .27, P.head, false); arm.rotation.y = k * -.15; });
    add(new T.BoxGeometry(.05, .014, .014), gm, 0, .31, .42, P.head, false);
  }
  function patternMap(o) {
    if (!o.pattern) return null;
    const a = new T.Color(o.top), b = new T.Color(o.pattern2 || '#f4f1ea');
    if (o.pattern === 'stripe') return (() => { const t = painted(64, 64, (u, v) => { const c = Math.floor(v * 8) % 2 ? b : a; return [c.r * 255, c.g * 255, c.b * 255, 255]; }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 3); return t; })();
    if (o.pattern === 'check') return (() => { const c2 = new T.Color(o.pattern2 || '#2b2b33'); const t = painted(64, 64, (u, v) => { const x = Math.floor(u * 8) % 2, y = Math.floor(v * 8) % 2; const c = a.clone().lerp(c2, x * .45 + y * .45); return [c.r * 255, c.g * 255, c.b * 255, 255]; }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 3); return t; })();
    return null;
  }
  // outfit: a top (with optional pattern and collar), an optional open jacket with lapels, an optional tie
  function outfit(P, s) {
    const o = Object.assign({ top: '#2f3340', collar: null, jacket: null, tie: null, trousers: '#2f3340' }, s.outfit || {});
    const pm = patternMap(o);
    const topM = pm ? (() => { const m = fibre('#ffffff', 'wool', { ns: .7, rep: 2.5, sheen: .2, map: pm }); return m; })() : fibre(o.top, 'wool', { ns: .8, rep: 2.5, sheen: .22 });
    const outer = o.jacket ? fibre(o.jacket, 'wool', { ns: .9, rep: 2.5, sheen: .18 }) : topM;
    const torso = add(G('torso', () => lathe([[0, -1.3], [.33, -1.29], [.37, -1.12], [.4, -.92], [.41, -.76], [.39, -.64], [.31, -.55], [.17, -.5], [0, -.49]], SEG)), outer, 0, 0, 0, P.body); torso.scale.z = .82;
    const collarM = fibre(o.collar || o.top, 'wool', { ns: .6, rep: 3, sheen: .25 });
    P.neck.material = o.jacket || o.collar ? collarM : (o.turtle ? topM : fibre(s.skin, 'fleece'));
    if (o.jacket) {
      const v = new T.Shape(); v.moveTo(-.13, 0); v.lineTo(.13, 0); v.lineTo(.02, -.33); v.lineTo(-.02, -.33); v.closePath();
      const sh = add(new T.ShapeGeometry(v), fibre(o.top, 'wool', { ns: .6, rep: 3, sheen: .25 }), 0, -.52, .3, P.body, false); sh.rotation.x = -.42;
      [-1, 1].forEach(k => { const lap = new T.Shape(); lap.moveTo(0, 0); lap.lineTo(.07 * k, -.02); lap.lineTo(.02 * k, -.36); lap.lineTo(0, -.36); lap.closePath();
        const l = add(new T.ShapeGeometry(lap), fibre(shade(o.jacket, .08), 'wool', { rep: 2 }), k * .12, -.53, .315, P.body, false); l.rotation.set(-.4, k * .25, 0); });
    }
    if (o.jacket || o.collar) [-1, 1].forEach(k => { const c = add(G('collar', () => new T.BoxGeometry(.11, .08, .03)), collarM, k * .075, -.5, .27, P.body); c.rotation.set(-.5, 0, k * -.55); });
    if (o.tie) { const t = add(new T.BoxGeometry(.06, .3, .02), fibre(o.tie, 'wool', { rep: 3 }), 0, -.66, .335, P.body, false); t.rotation.x = -.35; }
    if (o.jacket && !o.tie) [0, 1, 2].forEach(i => add(G('btn', () => new T.SphereGeometry(.011, 8, 6)), plain('#f4f1ea'), 0, -.6 - i * .08, .335 + i * .015, P.body, false));
    if (o.bib) { const b = add(new T.PlaneGeometry(.34, .32), fibre(o.bib, 'wool', { rep: 2 }), 0, -.88, .345, P.body, false); b.rotation.x = -.06;
      [-1, 1].forEach(k => { const st = add(new T.BoxGeometry(.05, .4, .02), fibre(o.bib, 'wool', { rep: 2 }), k * .14, -.62, .3, P.body, false); st.rotation.set(-.5, 0, k * .1); }); }
    if (o.pendant) add(new T.TorusGeometry(.03, .008, 6, 16), plain('#c9a24a', { metalness: .6, roughness: .3 }), 0, -.62, .33, P.body, false);
    P.sleeve = outer; P.trousers = fibre(o.trousers, 'wool', { rep: 2 }); P.shoes = plain(o.shoes || '#1f1a18', { roughness: .35 });
  }

  function buildPuppet(spec) {
    const s = Object.assign({ skin: '#d9601e', hair: '#24160f', brows: null, hairStyle: 'crop', nose: 'round', facial: 'none', glasses: null }, spec);
    s.brows = s.brows || shade(s.hair, -.1);
    const root = new T.Group(), P = { root, spec: s };
    P.body = new T.Group(); P.body.position.y = 1.78; root.add(P.body);
    P.head = new T.Group(); P.head.position.set(0, -.04, .01); P.body.add(P.head);
    const skin = fibre(s.skin, 'fleece', { ns: 1.4, rep: 1.5 });
    const upper = add(G('up', () => lathe(UP, SEG)), skin, 0, 0, 0, P.head); upper.scale.z = ZS;
    P.jaw = new T.Group(); P.jaw.position.set(0, 0, -.3); P.head.add(P.jaw);
    // chin first so the faces point outwards
    P.jawMesh = add(G('low', () => lathe(LOW.slice().reverse(), SEG)), skin, 0, 0, .3, P.jaw); P.jawMesh.scale.z = ZS;
    const roof = add(G('roof', () => new T.CircleGeometry(.383, SEG)), plain('#5a0c18', { roughness: .9 }), 0, -.001, 0, P.head, false); roof.rotation.x = Math.PI / 2; roof.scale.y = ZS;
    const floor = add(G('floor', () => new T.CircleGeometry(.375, SEG)), plain('#93132a', { roughness: .95 }), 0, .001, .3, P.jaw, false); floor.rotation.x = -Math.PI / 2; floor.scale.y = ZS;
    const tongue = add(G('tongue', () => new T.SphereGeometry(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), plain('#c4485a', { roughness: .9 }), 0, 0, .38, P.jaw, false); tongue.scale.set(1.05, .18, .8);
    // slim rolled lips round the front of the mouth soften the cut edge
    const lipM = fibre(shade(s.skin, -.03), 'fleece', { ns: 1.2, rep: 4 });
    const lipGeo = (r, t) => { const g = new T.TorusGeometry(r, t, 10, 48, Math.PI * 1.1); g.rotateZ(-Math.PI * .05); return g; };
    const lu = add(G('lipu', () => lipGeo(UP[0][0] - .002, .015)), lipM, 0, -.008, 0, P.head); lu.rotation.x = Math.PI / 2; lu.scale.y = ZS;
    const ll = add(G('lipl', () => lipGeo(LOW[0][0] - .004, .014)), lipM, 0, .007, .3, P.jaw); ll.rotation.x = Math.PI / 2; ll.scale.y = ZS;
    [-1, 1].forEach(k => { const e = add(G('ear', () => new T.SphereGeometry(.125, 12, 10)), skin, k * .39, .15, -.03, P.head); e.scale.set(.42, 1.05, .78); });
    // ping-pong eyes with pupils
    const EYE = .092;
    P.eyes = [-1, 1].map(k => {
      const g = new T.Group(); g.position.set(k * .13, .3, .305); P.head.add(g);
      add(G('eye', () => new T.SphereGeometry(EYE, 16, 12)), plain('#fbfaf6', { roughness: .32 }), 0, 0, 0, g, false);
      const pu = add(G('pupil', () => new T.SphereGeometry(.038, 10, 8)), plain('#0d0d10', { roughness: .2 }), 0, -.005, .078, g, false); pu.scale.z = .45;
      return { g, pu };
    });
    // brows: arched felt strips
    P.brows = [-1, 1].map(k => { const b = add(G('brow', () => new T.TorusGeometry(.085, .022, 10, 20, Math.PI * .62)), fibre(s.brows, 'fleece', { ns: 1.6, rep: 3 }), k * .135, .39, .29, P.head, false);
      b.rotation.set(-.25, 0, Math.PI * .19); b.scale.set(1, .7, 1); b.userData.base = { y: .39, z: .29, rz: Math.PI * .19 }; return b; });
    (NOSES[s.nose] || NOSES.round)(P, s);
    (HAIR[s.hairStyle] || HAIR.crop)(P, s);
    P.neck = add(G('neck', () => new T.CylinderGeometry(.16, .19, .12, 24, 1, true)), skin, 0, -.5, -.03, P.body);
    (FACIAL[s.facial] || FACIAL.none)(P, s);
    if (s.glasses) glasses(P, s);
    if (s.sunnies) { const m = plain('#2a1a14', { roughness: .3 }); [-1, 1].forEach(k => { const l = add(new T.SphereGeometry(.09, 16, 10), m, k * .12, .6, .16, P.head, false); l.scale.set(1, .6, .35); l.rotation.x = -.9; }); }
    outfit(P, s);
    P.arms = [-1, 1].map(k => {
      const a = new T.Group(); a.position.set(k * .41, -.66, 0); P.body.add(a);
      add(G('sleeve', () => capsule(.085, .36)), P.sleeve, 0, -.2, 0, a);
      const hand = new T.Group(); hand.position.set(0, -.47, .02); a.add(hand);
      const palm = add(G('palm', () => new T.SphereGeometry(.095, 12, 10)), skin, 0, 0, 0, hand); palm.scale.set(.85, 1.12, .62);
      const th = add(G('thumb', () => capsule(.032, .07)), skin, -k * .075, .03, .03, hand); th.rotation.z = k * .9;
      a.rotation.z = k * .12; return a;
    });
    P.legs = [-1, 1].map(k => { const l = new T.Group(); l.position.set(k * .14, .42, 0); root.add(l); add(G('leg', () => capsule(.095, .26)), P.trousers, 0, -.17, 0, l); const sh = add(G('shoe', () => new T.SphereGeometry(.12, 12, 8)), P.shoes, 0, -.37, .05, l); sh.scale.set(.85, .5, 1.35); return l; });
    P.setMouth = open => { P.jaw.rotation.x = open; };
    P.look = (x, y) => P.eyes.forEach(e => e.pu.position.set(x * .028, -.005 + y * .028, .078));
    P.setMouth(.06);
    // compatibility with the game's puppets
    root.userData = { arms: P.arms, legs: P.legs, head: P.head, jaw: P.jaw, eyes: P.eyes.map(e => ({ e: e.g, p: e.pu })), brows: P.brows, sk: s.skin, lidMat: skin,
      lids: null, shades: null, sweat: null, cup: null, sand: null, crisps: null, fkey: '', open: 0, talk: false, ph0: Math.random() * 2, R: .39, SX: 1, SY: 1,
      felt: true, eyeR: EYE, pupilZ: .078, lookK: .028, handY: -.47, shadesZ: .42, faceZ: .4, puppet: P };
    return P;
  }
  window.buildPuppet = buildPuppet;
  window.puppetShade = shade;
})(window.THREE);
