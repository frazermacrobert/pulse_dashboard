/* Felt hand puppet builder: one base puppet with swappable hair, glasses, facial hair, nose and clothing.
   Muppet proportions (big head, small body), MeshPhysicalMaterial with sheen and a fibre normal map,
   and a hinged jaw that opens while talking. Units: about 1 = the head's height. Origin at the feet. */
(function (T) {
  const TL = new T.TextureLoader();
  const texCache = {};
  function tex(url, rep) {
    const k = url + rep; if (texCache[k]) return texCache[k];
    const t = TL.load(url); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
    return (texCache[k] = t);
  }
  const ASSET = window.PUPPET_ASSETS || 'assets/polyhaven/';
  const FIBRE = {
    fleece: { det: 'polar_fleece/polar_fleece_detail_1k.jpg', nor: 'polar_fleece/polar_fleece_nor_gl_1k.jpg', rough: 'polar_fleece/polar_fleece_rough_1k.jpg' },
    wool: { det: 'caban/caban_detail_1k.jpg', nor: 'caban/caban_nor_gl_1k.jpg', rough: 'caban/caban_rough_1k.jpg' },
  };
  const matCache = {};
  // fleece for skin and hair, wool for clothes; the detail map adds real fibre light and shade over our own colour
  function fibreMat(hex, kind, o) {
    o = o || {};
    const k = hex + kind + JSON.stringify(o); if (matCache[k]) return matCache[k];
    const f = FIBRE[kind || 'fleece'], rep = o.rep || 1.4;
    const m = new T.MeshPhysicalMaterial({
      color: new T.Color(hex), map: tex(ASSET + f.det, rep), normalMap: tex(ASSET + f.nor, rep),
      normalScale: new T.Vector2(o.ns || 1.3, o.ns || 1.3), roughnessMap: tex(ASSET + f.rough, rep), roughness: 1, metalness: 0,
      sheen: new T.Color(hex).lerp(new T.Color('#ffffff'), o.sheen != null ? o.sheen : .3), envMapIntensity: o.env || .7,
    });
    return (matCache[k] = m);
  }
  const plain = (hex, o) => new T.MeshStandardMaterial(Object.assign({ color: hex, roughness: .5, metalness: 0 }, o || {}));

  // stubble: speckle that thickens towards the chin and the front
  function stubbleMat(skin, hair, amount) {
    const k = 'stub' + skin + hair + amount; if (matCache[k]) return matCache[k];
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
    const hc = new T.Color(hair), sc = new T.Color(skin);
    const tint = '#' + new T.Color(hc.r / Math.max(.05, sc.r), hc.g / Math.max(.05, sc.g), hc.b / Math.max(.05, sc.b)).getHexString();
    for (let i = 0; i < 26000 * amount; i++) {
      const u = Math.random(), v = Math.random();
      const front = Math.cos(u * Math.PI * 2) * .5 + .5;      // lathe u = 0 faces the viewer
      const p = Math.min(1, .05 + v * 1.25) * Math.pow(front, 1.6) * .8;
      if (Math.random() > p) continue;
      g.fillStyle = tint; g.globalAlpha = .35 + Math.random() * .35;
      g.fillRect(u * 512, v * 256, 1, 1 + Math.random() * 1.6);
    }
    const t = new T.CanvasTexture(c);
    const m = fibreMat(skin, 'fleece').clone(); m.map = t; m.color = new T.Color(skin);
    // keep the fleece's fibre normals but swap the colour detail for the stubble speckle
    return (matCache[k] = m);
  }

  const add = (geo, mat, x, y, z, parent, cast) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast !== false; m.receiveShadow = true; parent.add(m); return m; };
  const lathe = (pts, seg, ps, pl) => {
    let v = pts.map(([r, y]) => new T.Vector2(Math.max(.0001, r), y));
    if (v.length >= 4 && v.length < 14) v = new T.SplineCurve(v).getPoints(28).map(p => new T.Vector2(Math.max(.0001, p.x), p.y));
    return new T.LatheGeometry(v, seg || 40, ps || 0, pl || Math.PI * 2);
  };
  const capsule = (r, len, seg) => { const pts = []; const n = 6; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push([Math.cos(a) * r, -len / 2 + Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push([Math.cos(a) * r, len / 2 + Math.sin(a) * r]); } return lathe(pts, seg || 16); };

  // head profiles (radius, height); the mouth line is y = 0 and the jaw hinges at the back of it
  const HEADS = {
    egg: { up: [[.388, 0], [.4, .07], [.396, .17], [.378, .28], [.345, .39], [.295, .48], [.225, .56], [.13, .62], [0, .645]], low: [[.385, 0], [.384, -.08], [.374, -.17], [.348, -.26], [.29, -.33], [.17, -.375], [0, -.39]], zs: .9 },
  };
  const HAIR = {
    // short cropped: a fuzzy cap over the crown, lower at the back and sides
    crop: (P, s) => {
      const up = HEADS[s.head || 'egg'].up, pad = .014;
      const crown = up.filter(p => p[1] >= .52).map(([r, y]) => [r + pad, y + pad * .4]);
      const at = y => { for (let i = 1; i < up.length; i++) if (up[i][1] >= y) { const [r0, y0] = up[i - 1], [r1, y1] = up[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
      crown.unshift([at(.47) + .002, .47], [at(.5) + pad * .7, .5]);
      const m = fibreMat(s.hair, 'fleece', { ns: 2.2, rep: 3, sheen: .1 });
      const cap = add(lathe(crown, 40), m, 0, 0, 0, P.head); cap.scale.z = HEADS[s.head || 'egg'].zs;
      const back = [[at(.16) + .002, .16], [at(.19) + pad, .19]].concat(up.filter(p => p[1] > .19 && p[1] <= .52).map(([r, y]) => [r + pad, y]));
      const b = add(lathe(back, 24, Math.PI * .4, Math.PI * 1.2), m, 0, 0, 0, P.head); b.scale.z = HEADS[s.head || 'egg'].zs;
    },
    none: () => {},
  };
  const NOSES = {
    long: (P, s) => { const m = fibreMat(s.noseColour || shade(s.skin, -.07), 'fleece', { ns: 1 }); const g = new T.Group(); g.position.set(0, .23, .35); g.rotation.x = .75; P.head.add(g);
      add(capsule(.072, .07), m, 0, -.01, .01, g, false); add(new T.SphereGeometry(.1, 22, 16), m, 0, -.1, .03, g, false); },
    ball: (P, s) => { add(new T.SphereGeometry(.11, 20, 14), fibreMat(s.noseColour || '#d64a3a', 'fleece'), 0, .17, .39, P.head); },
  };
  const FACIAL = {
    stubble: (P, s) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
      const img = g.createImageData(512, 128), col = new T.Color(s.hair), amt = s.stubble || 1;
      for (let y = 0; y < 128; y++) for (let x = 0; x < 512; x++) {
        const u = x / 512, v = y / 128, d = Math.min(u, 1 - u);                 // lathe u = 0 faces the viewer
        const side = Math.max(0, 1 - d / .34), low = Math.min(1, Math.max(0, (v - .05) / .35));   // canvas rows run top to bottom, and the bottom row is the chin
        const grain = .55 + Math.random() * .45;
        const a = Math.min(1, side * low * 1.25) * .62 * amt * (Math.random() < .5 ? grain : grain * .4), i = (y * 512 + x) * 4;
        img.data[i] = col.r * 255; img.data[i + 1] = col.g * 255; img.data[i + 2] = col.b * 255; img.data[i + 3] = a * 255;
      }
      g.putImageData(img, 0, 0);
      const t = new T.CanvasTexture(c);
      const shell = add(P.jawMesh.geometry, new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, side: T.DoubleSide }), 0, 0, .3, P.jaw, false);
      shell.scale.set(1.012, 1.008, H_ZS(s) * 1.012);
    },
    none: () => {},
  };
  const OUTFITS = {
    suit: (P, s) => {
      const jacket = fibreMat(s.suit || '#2e3038', 'wool', { ns: .9, rep: 2.5, sheen: .2 });
      const shirt = fibreMat(s.shirt || '#a9c4e0', 'wool', { ns: .6, rep: 3, sheen: .25 });
      const torso = add(lathe([[0, -1.3], [.33, -1.29], [.37, -1.12], [.4, -.92], [.41, -.76], [.39, -.64], [.31, -.55], [.17, -.5], [0, -.49]], 40), jacket, 0, 0, 0, P.body); torso.scale.z = .82;
      // the shirt shows in the open V of the jacket, with a collar either side of the neck
      const v = new T.Shape(); v.moveTo(-.13, 0); v.lineTo(.13, 0); v.lineTo(.02, -.33); v.lineTo(-.02, -.33); v.closePath();
      const sh = add(new T.ShapeGeometry(v), shirt, 0, -.52, .3, P.body, false); sh.rotation.x = -.42;
      [-1, 1].forEach(k => {
        const c = add(new T.BoxGeometry(.11, .08, .03), shirt, k * .075, -.5, .27, P.body); c.rotation.set(-.5, 0, k * -.55);
        const lap = new T.Shape(); lap.moveTo(0, 0); lap.lineTo(.07 * k, -.02); lap.lineTo(.02 * k, -.36); lap.lineTo(0, -.36); lap.closePath();
        const l = add(new T.ShapeGeometry(lap), fibreMat(shade(s.suit || '#2e3038', .08), 'wool', { rep: 2 }), k * .12, -.53, .315, P.body, false); l.rotation.set(-.4, k * .25, 0);
      });
      [0, 1, 2].forEach(i => add(new T.SphereGeometry(.011, 8, 6), plain('#f4f1ea'), 0, -.6 - i * .08, .335 + i * .015, P.body, false));
      P.neck.material = shirt;
      P.sleeve = jacket; P.trousers = fibreMat(s.trousers || s.suit || '#2e3038', 'wool', { rep: 2 }); P.shoes = plain('#1f1a18', { roughness: .35 });
    },
  };
  const H_ZS = s => HEADS[s.head || 'egg'].zs;
  function shade(hex, f) { const c = new T.Color(hex); c.lerp(new T.Color(f > 0 ? '#ffffff' : '#000000'), Math.abs(f)); return '#' + c.getHexString(); }

  function buildPuppet(spec) {
    const s = Object.assign({ head: 'egg', skin: '#ef7a2a', hair: '#2a1a12', brows: '#4a2a18', hairStyle: 'crop', nose: 'long', facial: 'none', glasses: null, outfit: 'suit' }, spec);
    const H = HEADS[s.head];
    const root = new T.Group();                 // feet at y = 0
    const P = { root };
    P.body = new T.Group(); P.body.position.y = 1.78; root.add(P.body);
    // head sits on the body; the jaw is a child of the head, hinged at the back
    P.head = new T.Group(); P.head.position.set(0, -.04, .01); P.body.add(P.head);
    const skin = fibreMat(s.skin, 'fleece', { ns: 1.4, rep: 1.5 });
    const upper = add(lathe(H.up, 48), skin, 0, 0, 0, P.head); upper.scale.z = H.zs;
    P.jaw = new T.Group(); P.jaw.position.set(0, 0, -.3); P.head.add(P.jaw);
    // chin first so the faces point outwards
    P.jawMesh = add(lathe(H.low.slice().reverse(), 48), skin, 0, 0, .3, P.jaw); P.jawMesh.scale.z = H.zs;
    // mouth: a dark roof, a red floor and a tongue; a fabric lip ring closes the seam
    const roof = add(new T.CircleGeometry(.383, 48), plain('#5a0c18', { roughness: .9 }), 0, -.001, 0, P.head, false); roof.rotation.x = Math.PI / 2; roof.scale.y = H.zs;
    const floor = add(new T.CircleGeometry(.375, 48), plain('#93132a', { roughness: .95 }), 0, .001, .3, P.jaw, false); floor.rotation.x = -Math.PI / 2; floor.scale.y = H.zs;
    const tongue = add(new T.SphereGeometry(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plain('#c4485a', { roughness: .9 }), 0, 0, .38, P.jaw, false); tongue.scale.set(1.05, .18, .8);
    const lipM = fibreMat(shade(s.skin, -.03), 'fleece', { ns: 1.2, rep: 4 });
    const lipGeo = (r, t) => { const g = new T.TorusGeometry(r, t, 10, 48, Math.PI * 1.1); g.rotateZ(-Math.PI * .05); return g; };
    const lipU = add(lipGeo(H.up[0][0] - .002, .015), lipM, 0, -.008, 0, P.head); lipU.rotation.x = Math.PI / 2; lipU.scale.y = H.zs;
    const lipL = add(lipGeo(H.low[0][0] - .004, .014), lipM, 0, .007, .3, P.jaw); lipL.rotation.x = Math.PI / 2; lipL.scale.y = H.zs;
    // ears
    [-1, 1].forEach(k => { const e = add(new T.SphereGeometry(.125, 20, 14), skin, k * .39, .15, -.03, P.head); e.scale.set(.42, 1.05, .78); });
    // ping-pong eyes with pupils that can look around
    P.eyes = [-1, 1].map(k => {
      const g = new T.Group(); g.position.set(k * .13, .3, .305); P.head.add(g);
      add(new T.SphereGeometry(.092, 28, 20), plain('#fbfaf6', { roughness: .32 }), 0, 0, 0, g, false);
      const pu = add(new T.SphereGeometry(.038, 20, 14), plain('#0d0d10', { roughness: .2 }), 0, -.005, .078, g, false); pu.scale.z = .45;
      return { g, pu };
    });
    // brows: arched felt strips
    [-1, 1].forEach(k => { const b = add(new T.TorusGeometry(.085, .022, 10, 20, Math.PI * .62), fibreMat(s.brows, 'fleece', { ns: 1.6, rep: 3 }), k * .135, .385, .32, P.head, false); b.rotation.z = Math.PI * .19; b.scale.set(1, .7, 1); b.rotation.x = -.25; });
    NOSES[s.nose](P, s);
    (HAIR[s.hairStyle] || HAIR.none)(P, s);
    (FACIAL[s.facial] || FACIAL.none)(P, s);
    if (s.glasses) { const gm = plain(s.glasses.frame || '#1b1b1f', { roughness: .4 }); [-1, 1].forEach(k => { const r = add(new T.TorusGeometry(.115, .014, 8, 28), gm, k * .118, .3, .4, P.head); }); add(new T.BoxGeometry(.06, .016, .016), gm, 0, .31, .41, P.head); }
    // neck and body
    P.neck = add(new T.CylinderGeometry(.16, .19, .12, 24, 1, true), skin, 0, -.5, -.03, P.body);
    OUTFITS[s.outfit](P, s);
    // arms hang from the shoulders; hands are fleece mittens with a thumb
    P.arms = [-1, 1].map(k => {
      const a = new T.Group(); a.position.set(k * .41, -.66, 0); P.body.add(a);
      add(capsule(.085, .36), P.sleeve, 0, -.2, 0, a);
      const hand = new T.Group(); hand.position.set(0, -.47, .02); a.add(hand);
      const palm = add(new T.SphereGeometry(.095, 20, 14), skin, 0, 0, 0, hand); palm.scale.set(.85, 1.12, .62);
      const th = add(capsule(.032, .07), skin, -k * .075, .03, .03, hand); th.rotation.z = k * .9;
      a.rotation.z = k * .12; return a;
    });
    // legs and shoes
    P.legs = [-1, 1].map(k => { const l = new T.Group(); l.position.set(k * .14, .42, 0); root.add(l); add(capsule(.095, .26), P.trousers, 0, -.17, 0, l); const sh = add(new T.SphereGeometry(.12, 18, 12), P.shoes, 0, -.37, .05, l); sh.scale.set(.85, .5, 1.35); return l; });
    P.talk = 0;
    P.setMouth = open => { P.jaw.rotation.x = open; };
    P.look = (x, y) => P.eyes.forEach(e => e.pu.position.set(x * .028, -.005 + y * .028, .078));
    P.setMouth(.12);
    root.userData.puppet = P;
    return P;
  }
  window.buildPuppet = buildPuppet;
})(window.THREE);
