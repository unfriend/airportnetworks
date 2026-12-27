// The one nerve cell the way goes to, true to its place (the way down the brain: src/notes/br_cell.md). It is the measured one of The living neuron (packages/cdk5live, data/neuron.bin: a
// pyramidal cell of layer III of a human temporal cortex; H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0), read from that story's folder. Its corners are the giver's; which triangles
// are drawn at which width, its body and the stretch about the thorn drawn over smoothly: data/br_cell.bin (models/br_cell.py). Everything round it is ours, on the wall (br_block.js).
//   SETS.br_cell.touch()   the places where others touch it, for the network at a cell's size: Float32Array x, y, z in the block's micrometres (BR.of), 900 of its 10,893 (the giver's array syn)
SETS.br_cell = function (K) {
  const { THREE } = K, set = K.newSet('br_cell'), L = TRIP.level(set, SETS.br_cell.world), G = BR.cel('cdk5live', 'neuron'), H = G.head, A = G.mesh('hero'), M = MODELS.meta('br_cell'), far = MODELS.arr('br_cell', 'far');
  FX.of(set).gain(1.3, .66, 1.05);   // (the one lit thing in its forest)
  // the giver's frame into the block's: turned half round about its own upright, its body where the generator left room for it
  const put = m => { m.rotation.y = Math.PI; m.scale.setScalar(A.s / H.unit); m.position.set(M.soma[0] + H.at[0] / H.unit, M.soma[1] - H.at[1] / H.unit, M.soma[2] + H.at[2] / H.unit); return m; };
  const at = (T, a, n, norm, w = 4, o = 0) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, w), n, o, norm), pos = at(THREE, A.p, 3, true), nor = at(THREE, A.nr, 3, true), mat = new Uint8Array(A.n * 4);
  for (let i = 0; i < A.n; i++) { const o = A.lit[4 * i]; mat[4 * i] = 98; mat[4 * i + 1] = far[i]; mat[4 * i + 2] = 60 + o * .76; mat[4 * i + 3] = 40 + o * .84; }
  const hue = new Uint8Array(A.n * 4), path = MODELS.arr('br_cell', 'path'), c0 = [.807, .571, .300], c1 = [.896, .479, .125]; for (let i = 0; i < A.n; i++) for (let c = 0; c < 3; c++) hue[4 * i + c] = 255 * (c0[c] + (c1[c] - c0[c]) * path[i] / 255);
  const aMat = new THREE.BufferAttribute(mat, 4, true), aHue = new THREE.BufferAttribute(hue, 4, true), uWave = { value: -9 }, uCut = { value: -9 };   // (how far a corner lies from the body travels in the metal's place)
  // the signal: soft light that gathers along the branches into the body
  const look = (o, geo) => FX.solid(set, Object.assign({ geo: geo || undefined, col: '#ffffff', rough: .44, coat: .35, thin: .40, wrap: .30, grain: { tile: 4, scale: geo && !geo.attributes.color.normalized ? .42 : .05, bump: .16, col: .10, rough: .2 }, near: 1 }, o));
  // near the thorn its skin is taken down to the wall's cut (br_block.js), first at the thorn, then outwards: what stands higher sinks to it straight away from us, so no outline moves and nothing is torn
  const [LN, LW, L0, LH] = M.lie, half = new Uint16Array(LN * LN), raw = MODELS.arr('br_cell', 'lie'); for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(L0 + LH * raw[i] / 65535);
  const lie = new THREE.DataTexture(half, LN, LN, THREE.RedFormat, THREE.HalfFloatType); lie.minFilter = lie.magFilter = THREE.LinearFilter; lie.needsUpdate = true; if (set.own) set.own(lie); const TN = Math.tan(12 * Math.PI / 180), CS = Math.cos(12 * Math.PI / 180), SN = Math.sin(12 * Math.PI / 180);
  const lit = (far, geo, own = true) => look({ uniforms: { uWave, uCut, uLie: { value: lie }, uFar: { value: far } }, head: 'uniform highp float uWave, uFar, uCut; uniform highp sampler2D uLie; varying highp float vLow;', move: 'vLow = 0.0; ' + (own ? `if (uCut > -8.0) { vec3 q = p.xyz - vec3(${BR.T[0].toFixed(3)}, ${BR.T[1].toFixed(3)}, ${M.thorn[2].toFixed(3)}); float h = q.z / ${CS.toFixed(5)}; vec2 g = vec2(q.x, q.y - q.z * ${TN.toFixed(5)}); float d = min(0.0, textureLod(uLie, g / ${LW.toFixed(1)} * ${((LN - 1) / LN).toFixed(5)} + 0.5, 0.0).r - 0.14 + max(0.0, length(g) - uCut) * 1.3 - h); p.y += ${SN.toFixed(5)} * d; p.z += ${CS.toFixed(5)} * d; vLow = -d; }` : ''), body: 'float w = exp2(-abs((uFar < 0.0 ? m.metal : uFar) - uWave) * 26.0); m.metal = 0.0; m.emi += vec3(1.0, 0.56, 0.16) * (w * 0.55); { float l_ = smoothstep(0.02, 0.30, vLow); m.col *= 1.0 - l_; m.emi = mix(m.emi, vec3(0.74, 0.405, 0.160), l_); m.n = normalize(mix(m.n, V, l_)); }' }, geo);   // (where the cut has taken it, it is the cut's own gold)
  let skin = null; const lev = M.levels.map((n, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('aMat', aMat); g.setAttribute('color', aHue); g.setIndex(new THREE.BufferAttribute(MODELS.arr('br_cell', 'l' + i), 1)); skin = skin || lit(-1, g, false); const m = put(new THREE.Mesh(g, skin)); m.frustumCulled = false; m.name = 'cell' + i; L.g.add(m); return m; });
  const own = (n, i, far) => { const geo = MODELS.geo('br_cell', n, i); return new THREE.Mesh(geo, lit(far, geo)); }, body = own('body', 0, .01), bough = own('bough', 0, .12), arm = [0, 1].map(i => own('arm', i, .12)); for (const m of [body, bough, ...arm]) { m.frustumCulled = false; L.g.add(m); }
  return Object.assign(set, {
    mood: SETS.br_block.mood, params: {},
    update(S) {
      if (!L.put(S)) return; const lw = L.lw, i = lw > -3.15 ? 0 : lw > (BR.hi ? -3.75 : -3.95) ? 1 : 2, t = FX.u.uT.value % 9 / 9;
      lev.forEach((m, k) => { m.visible = k === i && lw > -5.0; }); body.visible = i > 0 && lw > -4.9; { const on = i === 2 && lw > -5.17; bough.visible = on; arm[0].visible = on && lw < -4.35; arm[1].visible = on && lw >= -4.35; }
      { const q = (-4.62 - lw) / .23; uCut.value = q <= 0 ? -9 : q < 1 ? -6 + 6 * q : 60 * Math.pow((q - 1) * .75, 2); } uWave.value = 1.1 - 2.2 * t;
    },
  });
};
SETS.br_cell.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-2.2, -2.5, -5.2, -5.35] };
SETS.br_cell.prep = ms => { const G = BR.cel('cdk5live', 'neuron'); if (G.error) throw G.error; return MODELS.prep('br_cell', ms) && G.ready; };
SETS.br_cell.touch = () => { const G = BR.cel('cdk5live', 'neuron'), H = G.head, a = Float32Array.from(G.array('syn')), M = MODELS.meta('br_cell'); for (let i = 0; i < a.length; i += 3) { a[i] = M.soma[0] - (a[i] - H.at[0]) / H.unit; a[i + 1] = M.soma[1] + (a[i + 1] - H.at[1]) / H.unit; a[i + 2] = M.soma[2] - (a[i + 2] - H.at[2]) / H.unit; } return a; };
