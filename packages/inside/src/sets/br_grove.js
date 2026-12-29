// What stands round the one measured nerve cell (the way down the brain: src/notes/br_cell.md): a few of its neighbours of the thousands, drawn whole, each with its trunk and its branches; star-shaped glia with a
// foot on a vessel, small round glia, the joined net of the finest vessels, thin cables. Lines with a thickness (models/br_grove.py), given a round skin here. They stand in the open slice before the cut (br_rim.js,
// 150 micrometres behind the measured cell): near ones pale and clear, far ones dim and in the wall's own tone. They come by growing thick, those about the measured cell first, and they go into the wall as it comes
// forward (br_block.js); none of them fades. A line is never drawn thinner than a point of the picture: what would be thinner is that wide and so much nearer to the dark behind it, so nothing glitters.
SETS.br_grove = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_grove'), L = TRIP.level(set, SETS.br_grove.world), M = MODELS.meta('br_grove'), A = n => MODELS.arr('br_grove', n);
  FX.of(set).gain(1.05, .85, .8);
  const g = BR.lines(THREE, { p: A('p'), r: A('r'), n: A('n'), s: A('s'), c: A('c'), step: M.step }), mid = [BR.T[0] * .5, BR.T[1] + 8], uHz = { value: new THREE.Vector3() }, uWall = { value: -150 }, uG = { value: new THREE.Vector4(0, 0, mid[0], mid[1]) };   // (uG: how far from the measured cell they have grown, micrometres; how far they have sunk; where it stands)
  const mat = FX.solid(set, { col: '#ffffff', rough: .55, wrap: .45, thin: .5, near: 1, uniforms: { uG, uHz, uWall }, head: BR.LINE + 'uniform highp vec4 uG; uniform vec3 uHz; uniform float uWall; varying float vD, vT;', move: 'float far_ = length((p.xy - vec2(uG.z, uG.w)) * vec2(1.0, 0.8)); ' + BR.THICK('0.62', 'smoothstep(0.0, 260.0, uG.x - far_)') + ' p.z -= uG.y; vD = p.z; vT = thin_; vCol.rgb = aC.rgb * aC.rgb;',
    body: 'float z_ = smoothstep(uWall, 45.0, vD), w_ = vT * (0.30 + 0.70 * z_); vec3 haze_ = uHz; m.col = mix(haze_ * 1.4, m.col, 0.35 + 0.65 * z_); m.open = 0.30 + 0.70 * z_; m.sun = 0.12 + 0.88 * z_ * z_; m.emi = haze_ * 0.55 * (1.0 - w_); m.col *= w_; m.rough = 0.62 - 0.12 * z_;' });
  // the lines taken: all of them at half their points from afar; close to those about the measured cell, whole
  const ships = MODELS.meta('br_grove').vessels;   // (the vessels, the first of the lines, are kept from farther round: none ends in the open)
  const part = [[1e5, 1e5, 9, 0], [480, 480, -45, 180], [330, 330, -45, 110], [215, 215, -150, 130]].map(([w, h, fine, more], i) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(g.userData.pick((x, y, z, l) => { const m = l < ships ? more : 0; return Math.abs(x - mid[0]) < w + m && Math.abs(y - mid[1]) < h + m ? (fine < 9 && z > fine ? 1 : 2) : 0; }), 1)); const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.name = 'neighbours ' + i; L.g.add(m); return m; });
  return Object.assign(set, {
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: {},
    update(S) { if (!L.put(S)) return; const lw = L.lw, i = lw > -3.86 ? 0 : lw > -4.07 ? 1 : lw > -4.32 ? 2 : 3; uG.value.x = 1500 * smooth(-3.26, -3.92, lw); { const a = 1 - smooth(-3.3, -3.75, lw), b = smooth(-4, -4.4, lw); uHz.value.set(.092 + .238 * a + .062 * b, .047 + .133 * a + .050 * b, .043 + .122 * a + .049 * b); }   // (thin ones take the wall's own tone, which darkens as one comes nearer: br.js, tune)
      uWall.value = SETS.br_block.base !== undefined && lw < -4 ? SETS.br_block.base - 1 : -150;   // (what comes near the rising wall takes its tone)
      uG.value.y = 75 * smooth(-4.42, -4.85, lw); part.forEach((m, k) => { m.visible = k === i; }); },
  });
};
SETS.br_grove.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-3.2, -3.24, -4.86, -4.9] };
SETS.br_grove.prep = ms => MODELS.prep('br_grove', ms);
