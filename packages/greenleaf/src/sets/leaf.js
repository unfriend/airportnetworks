// The first scene: one tall cell of a leaf's upper layer among its neighbours, micrometres. Its wall is glass, its chloroplasts lie along it; the one we go into lies under its top end.
// leaf_split 0 to 1: each white ray parts into red, green and blue; leaf_out 0 to 1: green goes on out of the cell. In explore mode its colours follow the lamp (plate_lamp)
// and how much chlorophyll is left (plate_chl): sets/plate.js.
// (the uniforms of everything green, in all three scenes: the lamp's three colours, and the chlorophyll that is left)
const GREEN = { uLamp: { value: [1, 1, 1] }, uChl: { value: 1 }, set(S) { const l = S.plate_lamp, v = GREEN.uLamp.value; v[0] = l ? (l === 2 ? .3 : 0) : 1; v[1] = l && l !== 3 ? 0 : 1; v[2] = l ? (l === 1 ? .3 : 0) : 1;   // (red and blue come back weakly: they were eaten)
  GREEN.uChl.value = S.plate_chl / 100; } };
const GREENS = { uniforms: { uLamp: GREEN.uLamp, uChl: GREEN.uChl }, head: 'uniform vec3 uLamp; uniform float uChl;', body: 'm.col = mix(vec3(0.62, 0.42, 0.05) * (m.col.g + 0.25), m.col, uChl) * uLamp;' };
SETS.leaf = function (K) {
  const { THREE } = K, set = K.newSet('leaf'), L = TRIP.level(set, SETS.leaf.world), hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const f = FX.of(set).gain(1, 1, 1).fog(3.55, .95), add = (m, name) => { m.name = name; m.frustumCulled = false; L.g.add(m); return m; };
  const lens = { ...GREENS, rough: .42, coat: .25, thin: .35, wrap: .35, near: 1 }, far = { value: 1 }, seen = { value: 1 }, pane = { col: '#e6f7dc', cover: .03, edge: .42, uniforms: GREENS.uniforms, head: GREENS.head, body: 'm.col *= uLamp;' };
  // the cell itself, and the one chloroplast we go into (its skin opens as it comes near)
  const wall = MODELS.geo('leaf', 'wall', 0), own = MODELS.geo('leaf', 'lens', 0), hero = add(new THREE.Mesh(own, FX.solid(set, { ...lens, geo: own, near: 2.05 })), 'grain'), glass = add(new THREE.Mesh(wall, FX.glass(set, { ...pane, geo: wall, near: 1, part: seen })), 'wall');
  hero.position.set(...GRAIN.map(v => v * 1e6));
  // its neighbours, behind and beside: the same body, turned and shifted
  const CELLS = [[24, -13], [-23.5, -15], [1.5, -25], [44, -24], [-44, -26], [25, -38], [-21, -41]].map(([x, z], i) => [x, 7 * (hash(i) - .5), z, 6.3 * hash(i + 40)]);
  const wg = FX.inst(MODELS.geo('leaf', 'wall', 1), CELLS.length); CELLS.forEach(([x, y, z, a], i) => { wg.attributes.iPos.setXYZW(i, x, y, z, 1); wg.attributes.iQuat.setXYZW(i, 0, Math.sin(a / 2), 0, Math.cos(a / 2)); });
  const walls = add(new THREE.Mesh(wg, FX.glass(set, { ...pane, geo: wg, part: far })), 'walls');
  // the chloroplasts: each flat against the wall (its short axis outwards), turned about that axis by chance
  const P = MODELS.arr('leaf', 'grains'), N = P.length / 4, q = new THREE.Quaternion(), s = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), out = new THREE.Vector3();
  const grains = (level, cells, o, name, dim = 1) => {
    const g = FX.inst(MODELS.geo('leaf', 'lens', level), cells.length * N), A = g.attributes; let k = 0;
    for (const [x, y, z, turn] of cells) for (let i = 0; i < N; i++) {
      const [px, py, pz, a] = [P[4 * i] / 100, P[4 * i + 1] / 100, P[4 * i + 2] / 100, P[4 * i + 3] / 100], c = Math.cos(turn), d = Math.sin(turn), t = dim * (.8 + .2 * hash(k + 3));
      A.iPos.setXYZW(k, x + c * px + d * pz, y + py, z - d * px + c * pz, .86 + .22 * hash(k)); q.setFromUnitVectors(Y, out.set(Math.cos(a - turn), .12 * (hash(k + 5) - .5), Math.sin(a - turn)).normalize()).multiply(s.setFromAxisAngle(Y, 6.3 * hash(k + 9))); A.iQuat.setXYZW(k, q.x, q.y, q.z, q.w); A.iTint.setXYZW(k++, t, .5 + .5 * t, t, 1);
    }
    return add(new THREE.Mesh(g, FX.solid(set, { ...lens, geo: g, ...o })), name);
  };
  const mine = grains(1, [[0, 0, 0, 0]], {}, 'grains'), rest = grains(2, CELLS, { part: far }, 'others', .72);
  // sunlight: a ray is three threads of light, red, green and blue, which together are white; each ends at a chloroplast, and in the end green goes on from there
  const sun = new THREE.Vector3(.3, -1, -.16).normalize(), HIT = [2, 7, 15, 20, 23, 28, 36], M = HIT.length, rays = FX.links(set, 4 * M, { minPx: .7, maxPx: 3, light: 1.15, hot: .1, part: seen, pulse: [.4, 2, 4, .6], uniforms: { uLamp: GREEN.uLamp, uOut: { value: 0 } }, head: 'uniform vec3 uLamp; uniform float uOut;', move: 'light *= iAux.w < 0.1 ? sign(uLamp.x) : iAux.w < 0.5 ? uLamp.y : iAux.w < 0.9 ? sign(uLamp.z) : uLamp.y * uOut;' });
  const COL = [[255, 70, 50], [60, 255, 80], [80, 120, 255], [70, 255, 90]]; add(rays, 'rays');
  let was = -1; const beams = (split, go) => {
    if (was === split + 2 * go) return; was = split + 2 * go; rays.material.uniforms.uOut.value = go; const { iA, iB, iCol, iAux } = rays.at;
    HIT.forEach((h, i) => { const x = P[4 * h] / 100 * .94, y = P[4 * h + 1] / 100, z = P[4 * h + 2] / 100 * .94, o = [x * .5 + 30 * (hash(i + 70) - .5), 16 + 34 * hash(i + 80), 22 + 16 * hash(i + 90)], l = Math.hypot(...o);
      for (let c = 0; c < 4; c++) { const k = 4 * i + c, w = c < 3 ? (c - 1) * .8 * split : 0, len = 62; iCol.set([...COL[c], c < 3 ? 130 * (1 - .6 * go) : 255], 4 * k); iAux.set([0, 255, 255 * hash(i + 20), [0, 80, 170, 255][c]], 4 * k); iB.set([x + w, y, z, .09], 4 * k); iA.set([x + w - len * sun.x, y - len * sun.y, z - len * sun.z, .09], 4 * k); if (c === 3) { iA.set([x, y, z, .2], 4 * k); iB.set([x + 46 * go * o[0] / l, y + 46 * go * o[1] / l, z + 46 * go * o[2] / l, .2], 4 * k); } } });
    rays.sent();
  };
  const n = TRIP.names(L, [['grain', [8.4, 8, 5], MARK.grains, MARK.dive], ['wall', [-9.8, 15, 3], MARK.wall, MARK.dive]]);
  return Object.assign(set, {
    mood: { top: '#3b4f2b', low: '#0b1309', pool: '#8b9850', size: 1.2 },
    params: { leaf_a: 1, leaf_split: 0, leaf_out: 0 },
    update(S) { GREEN.set(S); if (!L.put(S)) return; beams(S.leaf_split, S.leaf_out); hero.material.uniforms.uNearK.value.x = (XR.on ? 2.05 : 2.85) + 7 * (1 - L.win(9, 9, -6, -6.3));   // (the page's camera stands .8 further off than your seat, an upright phone's more: once inside, the whole skin goes)
       far.value = L.win(9, 9, -5, -5.4); rest.visible = walls.visible = far.value > 0; seen.value = L.win(9, 9, -5.1, -5.7); rays.visible = glass.visible = seen.value > 0; mine.visible = L.lw > -6; },
    anchors: n.anchors, labels: n.labels,
  });
};
// (where it lies in the world: a unit is a micrometre; it goes as a view unit falls from 10^-6.4 to 10^-6.7 metres, once the chloroplast's skin has passed)
SETS.leaf.world = { unit: 1e-6, at: CELL, lw: [9, 9, -6.4, -6.7] };
SETS.leaf.prep = ms => MODELS.prep('leaf', ms);
