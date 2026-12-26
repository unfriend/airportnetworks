// The second scene: the inside of that chloroplast, micrometres round GRAIN: its piles of plates (grana of thylakoids) and the thin skins that run between them.
SETS.grana = function (K) {
  const { THREE } = K, set = K.newSet('grana'), L = TRIP.level(set, SETS.grana.world), hash = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
  const f = FX.of(set).gain(1, 1, 1).fog(3.2, .3); f.panel = true;                                       // (a scene all round you leaves the headset's text panel free)
  const add = (m, name) => { m.name = name; m.frustumCulled = false; L.g.add(m); return m; }, green = { ...GREENS, rough: .42, coat: .3, thin: .3, wrap: .3, near: 1 };
  const P = MODELS.arr('leaf', 'piles'), N = P.length / 4, at = i => [P[4 * i] / 1000, P[4 * i + 1] / 1000, P[4 * i + 2] / 1000, P[4 * i + 3] / 1000], [hx, hy, hz] = at(0);
  const geo = MODELS.geo('leaf', 'pile', 0), hero = add(new THREE.Mesh(geo, FX.solid(set, { ...green, geo })), 'pile'); hero.position.set(hx, hy, hz);
  for (const [name, plates, from] of [['low', 11, 0], ['pile', 15, 1], ['high', 19, 0]]) for (const l of [0, 1]) {   // (l: the near ones, the far ones)
    const mine = [...Array(N).keys()].slice(1).filter(i => at(i)[3] === plates && (Math.hypot(at(i)[0] - hx, at(i)[1] - hy, at(i)[2] - hz) < 1.15) === !l); if (!mine.length) continue;
    const g = FX.inst(MODELS.geo('leaf', name, from + l), mine.length), A = g.attributes; mine.forEach((i, k) => { const [x, y, z] = at(i), a = 6.3 * hash(i), t = .78 + .22 * hash(i + 30); A.iPos.setXYZW(k, x, y, z, 1); A.iQuat.setXYZW(k, 0, Math.sin(a / 2), 0, Math.cos(a / 2)); A.iTint.setXYZW(k, t, .5 + .5 * t, t, 1); });
    add(new THREE.Mesh(g, FX.solid(set, { ...green, geo: g })), 'piles');
  }
  const sg = MODELS.geo('leaf', 'skins', 0); add(new THREE.Mesh(sg, FX.solid(set, { ...green, geo: sg, side: THREE.DoubleSide })), 'skins');
  // the juice between them is full of proteins of its own: a fine dust
  const n = 2200, dust = FX.beads(set, n, { rough: .6, uniforms: GREENS.uniforms, head: GREENS.head, move: 'P += 0.02 * sin(uT * vec3(0.31, 0.27, 0.23) + float(gl_InstanceID) * vec3(1.0, 2.0, 3.0)); r *= smoothstep(0.9, 1.4, length(fxSeat() - (uSI * modelMatrix * vec4(P, 1.0)).xyz));', body: '' });
  for (let i = 0; i < n; i++) { const a = 6.283 * hash(i), z = 2 * hash(i + .37) - 1, r = Math.cbrt(hash(i + .71)), c = Math.sqrt(1 - z * z); dust.at.iPos.set([2.6 * r * c * Math.cos(a), 1.1 * r * z, 2.1 * r * c * Math.sin(a), .0045 + .003 * hash(i + .9)], 4 * i); dust.at.iCol.set([120, 150, 84, 0], 4 * i); }
  add(dust.sent(), 'dust');
  const names = TRIP.names(L, [['pile', [hx + .1, hy + .07, hz], MARK.piles, MARK.piles + 5]]);
  return Object.assign(set, {
    mood: { top: '#1c3014', low: '#0a1407', pool: '#5d7a2c', size: 1.4 },
    params: { grana_a: 1 },
    update(S) { GREEN.set(S); if (!L.put(S)) return; dust.visible = L.lw > -6.95; },
    anchors: names.anchors, labels: names.labels,
  });
};
// (a unit is a micrometre; it comes in behind the chloroplast's skin and goes once one plate fills the picture)
SETS.grana.world = { unit: 1e-6, at: GRAIN, lw: [-5.6, -5.8, -7.05, -7.35] };
SETS.grana.prep = ms => MODELS.prep('leaf', ms);
