// What stands round the one measured nerve cell (the way down the brain: src/notes/br_cell.md): some of its neighbours of the thousands, drawn whole, each with its trunk and its branches; star-shaped glia with a
// foot on a vessel, small round glia, the joined net of the finest vessels, thin cables; and closer to, the packed tissue itself (models/br_mat.py): thin axons with their swellings, branches with thorns, sheathed
// cables, over, under and before the measured branch, a few of them pressed on the heads of its thorns. Lines with a thickness (models/br_grove.py), given a round skin here. They stand before the cut (br_rim.js,
// br_block.js), whose picture goes on with the same ropes: near ones pale and clear, deep ones dim and in the wall's own tone. They come by growing thick out of the picture on the cut, each nerve cell where that picture has one, those about the measured cell first, and rise from it into their own places; and go into the wall
// as it comes forward; none of them fades. A line is never drawn thinner than a point of the picture: what would be thinner is that wide and so much nearer to the dark behind it, so nothing glitters.
SETS.br_grove = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_grove'), L = TRIP.level(set, SETS.br_grove.world), M = MODELS.meta('br_grove'), S_ = BR.sink(THREE), T = BR.T;
  FX.of(set).gain(1.15, .95, .5);
  const mid = [T[0] * .5, T[1] + 8], uHz = { value: new THREE.Vector3() };
  // uRise: 0 flat on the cut, before the pictured cells they stand for, 1 in their own places before it. uG: how far from the middle they have grown, micrometres; how far they have sunk; where the middle is. uSpan: between which heights they go from the wall's tone to their own
  const skin = (uG, uSpan, uRise = { value: 1 }) => FX.solid(set, { col: '#ffffff', rough: .68, wrap: .5, thin: .5, near: 1, uniforms: { uG, uHz, uSpan, uRise, ...S_.u }, head: BR.LINE + 'uniform highp vec4 uG; uniform highp float uRise; uniform vec3 uHz; uniform highp vec2 uSpan; varying float vD, vT;' + S_.head, move: 'float own_ = p.z; p.z = mix(-148.0 + 0.03 * (p.z + 150.0), p.z, uRise); float far_ = length((p.xy - vec2(uG.z, uG.w)) * vec2(1.0, 0.8)); ' + BR.THICK('0.62', 'smoothstep(0.0, 260.0, uG.x - far_)') + ' p.z -= uG.y; vD = own_ - uG.y; vT = mix(max(thin_, 0.7), thin_, uRise); vCol.rgb = aC.rgb * aC.rgb; ' + S_.move('vec3(0.0)'),
    body: 'float z_ = mix(0.85, smoothstep(uSpan.x, uSpan.y, vD), uRise), w_ = vT * (0.30 + 0.70 * z_); vec3 haze_ = uHz; m.col = mix(haze_ * 1.4, m.col, 0.35 + 0.65 * z_); m.open = 0.50 + 0.50 * z_; m.sun = 0.40 + 0.60 * z_; m.emi = haze_ * 0.55 * (1.0 - w_) + m.col * 0.16; m.col *= w_; m.rough = 0.74 - 0.10 * z_; { float l_ = smoothstep(0.02, 0.5, vLow); m.emi = mix(m.emi, haze_ * 0.6, l_); m.col *= 1.0 - l_; }' });
  const D = SETS.br_grove.worked(), hang = (g, mat, ix, name) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(ix, 1)); const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.visible = false; m.name = name; L.g.add(m); return m; };
  // the cells. The lines taken: all of them at half their points from afar; close to those about the measured cell, whole
  const uG = { value: new THREE.Vector4(0, 0, mid[0], mid[1]) }, uSpan = { value: new THREE.Vector2(-150, 45) }, uRise = { value: 0 }, own = skin(uG, uSpan, uRise);
  const part = D.part.map((ix, i) => hang(D.g, own, ix, 'neighbours ' + i));
  // the packed tissue, told from the thorn: far out, in the middle, next to it, and what touches the branch
  const four = () => ({ value: new THREE.Vector4(0, 0, 0, 0) }), G = [four(), four(), four()], H = [0, 1, 2].map(() => ({ value: new THREE.Vector2(-20, 6) })), coat = G.map((u, i) => skin(u, H[i]));
  const mat = [[0, 'tissue, far out'], [1, 'tissue, below'], [1, 'tissue'], [1, 'tissue, nearer'], [1, 'tissue, near'], [2, 'tissue about the thorn'], [2, 'what touches the branch']].map(([c, n], i) => hang(D.f, coat[c], D.mat[i], n));
  for (const m of mat) m.position.set(...T);
  const spot = (v, x, y, z) => { L.g.updateWorldMatrix(true, false); return v.set(x, y, z).applyMatrix4(L.g.matrixWorld); };
  return Object.assign(set, {
    // (places of things, for the names: a vessel, a star-shaped cell near it, the ending on the branch's thorns: ways/brain.js)
    spot: (v, what) => spot(v, ...M.names[what]),
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: {},
    update(S) {
      if (!L.put(S)) return; const lw = L.lw, i = lw > -3.86 ? 0 : lw > -4.07 ? 1 : lw > -4.32 ? 2 : lw > -4.46 ? 3 : -1, wall = SETS.br_block.base !== undefined && lw < -4 ? SETS.br_block.base - 1 : -150; S_.tune(lw);   // (what comes near the rising wall takes its tone)
      uG.value.x = 1500 * smooth(-3.08, -3.52, lw); uRise.value = smooth(-3.24, -3.9, lw); uG.value.y = 60 * smooth(-4.32, -4.55, lw); uSpan.value.x = wall; part.forEach((m, k) => { m.visible = k === i; });
      { const a = 1 - smooth(-3.3, -3.75, lw), b = smooth(-3.9, -4.4, lw); uHz.value.set(.110 + .220 * a + .090 * b, .068 + .112 * a + .055 * b, .064 + .101 * a + .049 * b); }   // (thin ones take the wall's own tone: br.js, tune)
      G[0].value.x = 440 * smooth(-4.06, -4.42, lw); G[1].value.x = 320 * smooth(-4.30, -4.60, lw); G[2].value.x = 290 * smooth(-4.66, -4.84, lw); H[0].value.set(Math.max(wall - 1, -24), 7); H[1].value.set(Math.max(wall - 1, -8), 4.5); H[2].value.set(Math.max(wall - .4, -4), 2.6);
      const on = [lw < -4.06 && lw > -4.70, lw < -4.46 && lw > -4.81, lw < -4.30 && lw >= -4.80, lw < -4.80 && lw >= -5.02, lw < -5.02, lw < -4.66 && lw > -5.46, lw < -4.44 && lw > -5.46]; mat.forEach((m, k) => { m.visible = on[k]; });
    },
  });
};
SETS.br_grove.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-3.02, -3.06, -5.52, -5.55] };
// what takes long, worked out beside the page: the lines' skins, and which of them each list draws. The cells: all of them at half their points from afar; close to those about the measured cell, whole (the vessels, the
// first of the lines, are kept from farther round: none ends in the open). The packed tissue, told from the thorn: far out, in the middle, next to it, and what touches the branch
SETS.br_grove.worked = BR.beside('brain/grove', function* () {
  const M = MODELS.meta('br_grove'), A = n => MODELS.arr('br_grove', n), T = BR.T, mid = [T[0] * .5, T[1] + 8], ships = M.vessels, R = Math.hypot, G = yield* BR.linesOf(THREE, { p: A('p'), r: A('r'), n: A('n'), s: A('s'), c: A('c'), step: M.step }), F = yield* BR.linesOf(THREE, { p: A('mp'), r: A('mr'), n: A('mn'), s: A('ms'), c: A('mc'), step: M.fine }), of = A('mg'), o = { g: G.g, f: F.g, part: [], mat: [] };
  for (const [w, h, fine, more] of [[1e5, 1e5, 9, 0], [480, 480, -45, 180], [330, 330, -45, 110], [190, 190, -60, 100]]) o.part.push(yield* BR.pick(G, (x, y, z, l) => { const m = l < ships ? more : 0; return Math.abs(x - mid[0]) < w + m && Math.abs(y - mid[1]) < h + m ? (fine < 9 && z > fine ? 1 : 2) : 0; }));
  for (const f of [(x, y, z, l) => (of[l] === 0 && l % 4 ? 1 : 0), (x, y, z, l) => (of[l] === 4 && l % 7 ? 1 : 0), (x, y, z, l) => (of[l] === 1 ? 2 : 0), (x, y, z, l) => (of[l] === 1 ? (R(x, y) < 24 ? 1 : R(x, y) < 47 ? 2 : 0) : 0), (x, y, z, l) => (of[l] === 1 && R(x, y) < 24 ? 1 : 0), (x, y, z, l) => (of[l] === 2 ? 1 : 0), (x, y, z, l) => (of[l] === 3 ? 1 : 0)]) o.mat.push(yield* BR.pick(F, f));
  return o;
});
SETS.br_grove.prep = ms => MODELS.prep('br_grove', ms) && (MODELS.twin || MODELS.prep('br_cell', ms)) && !!SETS.br_grove.worked(ms);
