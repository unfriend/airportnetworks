// A STAND-IN (src/README.md, "Stand-ins"): among the cells of the heart's wall, then the whole heart beating, opened, at home beside the arm. Its params, views, anchors and
// hand-overs are final; everything drawn is rough, to be made anew.
SETS.heart = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('heart'), M = MUSCLE_DATA, J = M.join, C = M.colours, ST = J.stripes, fx = FX.of(set), root = new THREE.Group(), body = new THREE.Group(), cells = new THREE.Group(); root.add(body); set.group.add(root, cells);
  const pill = (r, l, k = 6, m = 12, n = 1) => { const p = []; for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 * (1 - i / k); p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), -l / 2 + r * Math.sin(a))); } for (let i = 1; i < n; i++) p.push(new THREE.Vector2(r, l * (i / n - 0.5))); for (let i = 0; i <= k; i++) { const a = Math.PI / 2 * i / k; p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), l / 2 + r * Math.sin(a))); } return new THREE.LatheGeometry(p, m); };   // (a rod with round ends: three.js r128, the app's other copy, has no capsule of its own)
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = a => new THREE.Vector3(a[0], a[1], a[2]), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); m.frustumCulled = false; (to || body).add(m); return m; };
  // ---- the cells: the first lies where head's threads ran together (J.stripes: axis, radius, pitch), others beside and behind it, joined end to end; stripes in their colour
  const cell = (r, h, bend, x0) => { const g = pill(r, 2 * h - 2 * r * 0.6, 10, 26, 60); g.rotateZ(Math.PI / 2); const P = g.attributes.position, c = [], a = FX.lin('#9a302b'), b = FX.lin('#e0a08c'); for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = 0.5 + 0.5 * Math.cos(2 * Math.PI * (x + x0) / ST.pitch), q = s01(k * 1.4 - 0.2); c.push(...a.map((v, j) => lerp(b[j], v, q))); P.setY(i, P.getY(i) + bend * x * x); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
  const CELL = { rough: 0.5, coat: 0.15, grain: { tile: 1, scale: 3, bump: 0.35 } };
  const WALL = [];   // (a set that fades in darkens and stands before what it takes over from: the first cell stays inside head's bundle, and the others are small, until this set is mostly there)
  for (const [x, y, z, r, h, bend, tilt] of [[0, 0, 0, ST.r, ST.half * 1.15, 0, 0], [-0.55, 0.62, -0.25, 0.25, 0.95, 0.05, -0.10], [0.85, 0.58, -0.30, 0.24, 0.8, 0, 0.16], [0.35, -0.64, -0.22, 0.26, 1.05, -0.05, 0.07], [-1.05, -0.55, -0.35, 0.23, 0.6, 0, -0.2], [0.1, 1.15, -0.7, 0.26, 1.2, 0, 0.05], [-0.2, -1.2, -0.6, 0.25, 1.2, 0, -0.06]]) { const m = add(cell(r, h, bend, 0), CELL, cells); m.position.set(ST.at[0] + x, ST.at[1] + y, ST.at[2] + z); m.rotation.z = tilt; WALL.push(m); }
  // (the branch between the first and its neighbours)
  for (const [p, q, r] of [[[0.45, 0.1, -0.03], [0.8, 0.5, -0.28], 0.15], [[-0.4, -0.1, -0.03], [-0.85, -0.5, -0.3], 0.14]]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, [lerp(p[0], q[0], 0.5), lerp(p[1], q[1], 0.35), lerp(p[2], q[2], 0.5)], q].map(V)), 16, r, 16), Object.assign({ col: '#a84a40' }, CELL), cells), WALL.push(cells.children[cells.children.length - 1]);

  // ---- the heart: as arm's small one: seen from the front, its tip down and to the right. Two halves: the front one swings away (heart_cut)
  const shape = (x, y, z, r) => { const k = 0.72 + 0.28 * s01((y + 0.62) / 0.9); return [x * k * r + 0.144 * (-y), y * 1.18 * r - 0.1, z * k * 0.86 * r]; };
  const half = (from, r, col) => { const g = new THREE.SphereGeometry(0.62, 40, 32, from, Math.PI), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...shape(P.getX(i), P.getY(i), P.getZ(i), r)); g.computeVertexNormals(); return [g, { col, rough: 0.36, coat: 0.5, side: THREE.DoubleSide, grain: { tile: 3, scale: 4, bump: 0.35 } }]; };
  add(...half(Math.PI, 1, '#8c2320')); const lid = new THREE.Group(); lid.position.set(-0.62, 0, 0); body.add(lid); const lm = add(...half(0, 1, '#8c2320'), lid); lm.position.set(0.62, 0, 0);
  for (const [x, y, z, r] of [[-0.36, 0.5, 0.05, 0.26], [0.24, 0.52, -0.12, 0.24]]) { const b = add(new THREE.SphereGeometry(r, 24, 18), { col: '#7a2522', rough: 0.4, coat: 0.4 }); b.position.set(x, y, z); }
  const tube = (p, r, col) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V)), 28, r, 16), { col, rough: 0.45, coat: 0.2, side: THREE.DoubleSide }); tube([[-0.04, 0.45, 0], [0.0, 0.85, 0.02], [0.2, 1.0, -0.05], [0.36, 0.8, -0.2]], 0.11, '#b8584a'); tube([[0.14, 0.42, 0.2], [0.16, 0.7, 0.16], [0.34, 0.86, 0.02]], 0.10, '#6d7fa0'); tube([[-0.42, 0.55, -0.05], [-0.4, 0.95, -0.08]], 0.09, '#6d7fa0');
  // the cut face with its two chambers: they draw together as it beats
  { const s = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI, q = shape(0.62 * Math.cos(a), 0.62 * Math.sin(a), 0, 0.985); if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); } const g = new THREE.ShapeGeometry(s, 40); add(g, { col: '#b5493f', rough: 0.5, coat: 0.25, grain: { tile: 1, scale: 4, bump: 0.5 } }).position.z = 0.002; }
  const room = (x, y, rx, ry, tilt) => { const g = new THREE.SphereGeometry(1, 30, 20), m = add(g, { col: '#5a1715', rough: 0.45, coat: 0.3 }); m.position.set(x, y, 0.004); m.scale.set(rx, ry, 0.012); m.rotation.z = tilt; m.userData.r = [rx, ry]; return m; }, LV = room(0.12, -0.12, 0.15, 0.40, 0.18), RV = room(-0.26, 0.0, 0.10, 0.34, 0.30);
  // ---- its outline at rest, thin and pale; titin in its cells, golden, round the wall
  const ring = (f, n = 72) => Array.from({ length: n + 1 }, (_, i) => f(i / n * 2 * Math.PI)), ghost = FX.threads(set, [ring(a => shape(0.62 * Math.cos(a), 0.62 * Math.sin(a), 0, 1.03)), ring(a => shape(0, 0.62 * Math.sin(a), 0.62 * Math.cos(a), 1.03)), ring(a => shape(0.62 * Math.cos(a), 0.05, 0.62 * Math.sin(a), 1.03))].map(pts => ({ pts, w: 0.004, col: '#cfd8d2', light: 0.7 })), { light: 0.8 }); root.add(ghost);
  const gold = FX.threads(set, Array.from({ length: 16 }, (_, k) => ({ pts: Array.from({ length: 26 }, (_, i) => { const v = i / 25, y = 0.42 - 0.95 * v, a = k / 16 * 2 * Math.PI + 1.9 * v, r = Math.sqrt(Math.max(0.0001, 1 - y * y / 0.36 * 0.94)) * 0.62; return shape(r * Math.cos(a), y, r * Math.sin(a), 1.012); }), w: 0.0055, col: C.titin, light: 0.9 })), { light: 0.9 }); body.add(gold);
  const HEART = [0, 0, 0];
  function update(S, t) {
    const cl = S.heart_cells, out = s01(1 - cl), h = s01(S.heart_home), b = M.beat(t, S.heart_rate), at = M.atria(t, S.heart_rate);
    // in the wall (heart_cells 1): the cells stand before a wall that is the heart, many times enlarged; then both draw back and it is whole
    const big = Math.exp(Math.log(7) * (1 - out)), s = big * lerp(1, J.home.s, h), z = -(0.62 * big + 0.35) * (1 - out); root.scale.setScalar(s); root.position.set(J.home.at[0] * h, J.home.at[1] * h, z + J.home.at[2] * h); root.rotation.y = J.home.yaw * Math.PI / 180 * h;
    cells.visible = cl > 0.02; const cs = Math.exp(Math.log(0.08) * out) * (cl < 0.12 ? s01(cl / 0.12) : 1); cells.scale.setScalar(Math.max(1e-3, cs)); cells.position.z = -0.30 * out; root.visible = cl < 0.995; cells.scale.x *= 1 - 0.03 * b * cl;
    if (cells.visible) { const a = S.heart_a === undefined ? 1 : S.heart_a, g = s01((a - 0.35) / 0.6); for (let i = 0; i < WALL.length; i++) if (i) WALL[i].scale.setScalar(Math.max(1e-3, g)); else WALL[i].scale.set(lerp(0.8, 1, g), lerp(0.2, 1, g), lerp(0.2, 1, g)); }
    body.scale.set(1 - 0.09 * b, 1 - 0.05 * b, 1 - 0.09 * b); body.rotation.y = 0.12 * b; body.position.y = -0.02 * b + 0.01 * at;
    lid.visible = S.heart_cut < 0.98; { const q = s01(S.heart_cut); lid.rotation.y = -0.9 * q; lid.position.x = -0.62 - 1.2 * q; lid.scale.setScalar(Math.max(1e-3, 1 - q * q)); }
    LV.scale.set(LV.userData.r[0] * (1 - 0.48 * b), LV.userData.r[1] * (1 - 0.16 * b), 0.012); RV.scale.set(RV.userData.r[0] * (1 - 0.40 * b), RV.userData.r[1] * (1 - 0.14 * b), 0.012);
    ghost.visible = S.heart_ghost > 0.01; ghost.material.uniforms.uLine.value.y = 0.7 * S.heart_ghost; gold.visible = S.heart_gold > 0.01; gold.material.uniforms.uLine.value.y = 1.1 * S.heart_gold; fx.gain(1 - 0.45 * S.heart_gold * (1 - h), 1 - 0.3 * S.heart_gold * (1 - h));
    HEART[0] = root.position.x; HEART[1] = root.position.y; HEART[2] = root.position.z + 0.5 * s * out;
  }
  return Object.assign(set, {
    params: { heart_cells: 0, heart_rate: 62, heart_cut: 0, heart_ghost: 0, heart_gold: 0, heart_home: 0 }, mood: { top: '#0a1613', low: '#050a09', pool: '#1d3f36', size: 0.85, up: 0.06 }, update,
    cam: { default: [6, 6, 3.5, 0, 0.08, 0], cells: ST.view, heart: [6, 6, 3.5, 0, 0.08, 0], open: [-8, 8, 3.1, 0, 0.05, 0], home: J.home.view },
    anchors: { heart: () => HEART, cell: [0.1, 0.36, 0.1], wall: [0.42, -0.1, 0.05], tip: [0.12, -0.8, 0.1] },
    labels: [{ text: () => [T('lbl.heartcell'), ''], at: 'cell', alpha: S => s01(4 * S.heart_cells - 3), minor: true }, { text: () => [T('lbl.wall'), ''], at: 'wall', alpha: S => s01(3 * S.heart_cut - 2) * (1 - S.heart_home) }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['heart', T('ctl.heart.heart')], ['open', T('ctl.heart.open')], ['cells', T('ctl.heart.cells')]] }, { key: 'rate', label: T('ctl.heart.rate'), options: [['rest', T('ctl.heart.rest')], ['run', T('ctl.heart.run')], ['sleep', T('ctl.heart.sleep')]] }, { key: 'gold', label: T('lbl.titin'), options: [['off', T('ctl.off')], ['on', T('ctl.on')]] }],
    explore(c) { return { heart_cells: c.view === 'cells' ? 1 : 0, heart_cut: c.view === 'open' ? 1 : 0, heart_ghost: c.view === 'open' ? 1 : 0, heart_rate: c.rate === 'run' ? 130 : c.rate === 'sleep' ? 48 : 62, heart_gold: c.gold === 'on' ? 1 : 0, heart_home: 0 }; },
  });
};
SETS.heart.fit = { home: MUSCLE_DATA.join.home.fit };
SETS.heart.narrow = { home: 1.2 };
