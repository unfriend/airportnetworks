// The first scene: a red blood cell among others in the blood. CHANGE: your scene; a set is what a story shows, and L.g holds its things in units of its own (here micrometres).
// globin_o2, 0 to 4, the seats taken (globin.js), gives its colour.
SETS.cell = function (K) {
  const { THREE } = K, set = K.newSet('cell'), L = TRIP.level(set, SETS.cell.world), hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  FX.of(set).gain(1, 1, 1).fog(5, .12);
  const full = { value: 0 }, others = { value: 1 }, blood = { rough: .36, coat: .3, wrap: .35, thin: .25, grain: { tile: 3, scale: 3, bump: .1, col: .12 }, uniforms: { uFull: full }, head: 'uniform float uFull;', body: 'm.col *= mix(vec3(0.21, 0.012, 0.022), vec3(0.52, 0.02, 0.018), uFull);' };
  // the one we go into (near: nothing of it closer to your seat than so many view units, so its skin opens as a round window)
  const geo = MODELS.geo('blood', 'cell', 0), hero = new THREE.Mesh(geo, FX.solid(set, { ...blood, geo, near: .85 }));
  // the others, copies of one small model: they leave as we come close (part: their share, 0 to 1)
  const n = 22, g = FX.inst(MODELS.geo('blood', 'cell', 1), n), { iPos, iQuat } = g.attributes, q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const a = 5.6 + i * 2.4, r = 12 + 17 * hash(i); iPos.setXYZW(i, r * Math.cos(a), 11 * (hash(i + 50) - .5) - .12 * r, r * Math.sin(a) - 20, 1); q.setFromEuler(new THREE.Euler(6 * hash(i + 9), 6 * hash(i + 19), 0)); iQuat.setXYZW(i, q.x, q.y, q.z, q.w); }
  const rest = new THREE.Mesh(g, FX.solid(set, { ...blood, geo: g, part: others, near: .85, move: 'at.xyz += 0.5 * sin(uT * 0.13 + vec3(0.0, 2.0, 4.0) + float(gl_InstanceID)); q = normalize(q + 0.35 * sin(uT * 0.09 + float(gl_InstanceID) + vec4(0.0, 1.0, 2.0, 3.0)));' }));
  hero.name = 'cell'; rest.name = 'others'; rest.frustumCulled = false; L.g.add(hero, rest);
  // names: [the words' key (text.json, lbl.<key>), where, from, to], by the script's marks
  const N = TRIP.names(L, [['cell', [2.4, 1.6, 1.6], 1, MARK.dive]]);
  return Object.assign(set, {
    mood: { top: '#1a1420', low: '#0c080b', pool: '#5a3a34', size: 1.1 },
    params: { cell_a: 1 },
    update(S) { if (!L.put(S)) return; full.value = S.globin_o2 / 4; others.value = L.win(9, 9, -6.2, -6.6); rest.visible = others.value > 0; },
    anchors: N.anchors, labels: N.labels, cam: { default: [0, 0, 3.6, 0, 0, 0] }, controls: [], explore() { return {}; },
  });
};
// (where it lies in the world: a unit is a micrometre; it goes as a view unit falls from 10^-7.7 to 10^-7.9 metres, once its skin has passed)
SETS.cell.world = { unit: 1e-6, at: CELL, lw: [9, 9, -7.7, -7.9] };
SETS.cell.prep = ms => MODELS.prep('blood', ms);
