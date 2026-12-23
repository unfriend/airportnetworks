// A STAND-IN (src/README.md, "Stand-ins"): a slice of spinal cord, one of its big cells, its wrapped cable, and the cut piece of muscle whose fibres it lights. Its params, views,
// anchors and hand-overs are final; everything drawn is rough, to be made anew.
SETS.cord = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('cord'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = J.neck, E = J.end, F = J.front, SD = J.side, fx = FX.of(set);
  const pill = (r, l, k = 6, m = 12, n = 1) => { const p = []; for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 * (1 - i / k); p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), -l / 2 + r * Math.sin(a))); } for (let i = 1; i < n; i++) p.push(new THREE.Vector2(r, l * (i / n - 0.5))); for (let i = 0; i <= k; i++) { const a = Math.PI / 2 * i / k; p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), l / 2 + r * Math.sin(a))); } return new THREE.LatheGeometry(p, m); };   // (a rod with round ends: three.js r128, the app's other copy, has no capsule of its own)
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = a => new THREE.Vector3(a[0], a[1], a[2]), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); (to || set.group).add(m); return m; };
  const pipe = (pts, r, n = 24, m = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, m);

  // ---- the slice: lying flat at the neck, in a frame of its own: x to the body's front, z to its right side
  const S0 = new THREE.Group(); S0.position.copy(V(N.at)); S0.rotation.y = -Math.PI / 6; set.group.add(S0);
  const R = N.r, TH = 0.035, flat = (shape, y, h, o) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 40 }); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return add(g, o, S0); };
  const oval = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 2 * Math.PI, notch = 1 - 0.13 * Math.exp(-Math.pow(Math.sin(a / 2) * 7, 2)) - 0.05 * Math.exp(-Math.pow(Math.cos(a / 2) * 9, 2)), x = 0.86 * R * Math.cos(a) * notch, y = R * 1.06 * Math.sin(a); if (i) oval.lineTo(x, y); else oval.moveTo(x, y); }
  flat(oval, 0, TH, { col: '#e6dcc6', rough: 0.5, coat: 0.2, grain: { tile: 3, scale: 9, bump: 0.35 } });
  const wing = [[0.10, 0.03], [0.30, 0.16], [0.52, 0.30], [0.56, 0.46], [0.36, 0.56], [0.12, 0.46], [-0.10, 0.30], [-0.42, 0.40], [-0.70, 0.44], [-0.66, 0.34], [-0.38, 0.22], [-0.12, 0.05]].map(([x, y]) => new THREE.Vector2(x * R, y * R));
  const both = wing.concat(wing.slice().reverse().map(p => new THREE.Vector2(p.x, -p.y))), grey = new THREE.Shape(); { const q = new THREE.CatmullRomCurve3(both.map(p => new THREE.Vector3(p.x, p.y, 0)), true).getPoints(140); q.forEach((p, i) => (i ? grey.lineTo(p.x, p.y) : grey.moveTo(p.x, p.y))); }
  flat(grey, 0.012, 0.02, { col: '#b08a7c', rough: 0.5, coat: 0.25, grain: { tile: 3, scale: 14, bump: 0.4 } });
  // the big cells of the front horns (both sides), the first of them the one that fires; its short branches
  const cells = [], RD = (() => { let s = 5; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; }; })();
  for (let i = 0; i < 12; i++) { const side = i % 2 ? -1 : 1, x = (0.30 + 0.20 * RD()) * R, z = side * (0.30 + 0.17 * RD()) * R; cells.push(i ? [x, 0.024, z] : [0.40 * R, 0.026, 0.38 * R]); }
  const soma = FX.beads(set, 12, { rough: 0.45, glow: 2.2 }); S0.add(soma); cells.forEach((p, i) => { soma.at.iPos.set([...p, i ? 0.013 + 0.004 * RD() : 0.019], 4 * i); soma.at.iCol.set([...sq('#e8c6a2'), 0], 4 * i); });
  const arms = []; cells.forEach((p, i) => { for (let k = 0; k < 6; k++) { const a = k * 1.05 + i, l = 0.05 + 0.03 * RD(), y = p[1]; arms.push({ pts: [p, [p[0] + 0.5 * l * Math.cos(a), y + 0.006, p[2] + 0.5 * l * Math.sin(a)], [p[0] + l * Math.cos(a + 0.4), y, p[2] + l * Math.sin(a + 0.4)]], w: [0.0032, 0.0008], col: '#e8c6a2', light: 0.35 }); } }); S0.add(FX.threads(set, arms, { light: 0.7 }));
  S0.updateMatrix(); const CELL = V(cells[0]).applyMatrix4(S0.matrix).toArray();

  // ---- the cable: from the cell by the front root (N.out) down and round to the piece of muscle; wrapped, with a gap between two sleeves
  const root0 = [N.at[0] + 0.10 * F[0] * 2 + N.out[0] * 0.15, N.at[1] - 0.01, N.at[2] + 0.10 * F[2] * 2 + N.out[2] * 0.15];
  const line = new THREE.CatmullRomCurve3([CELL, root0, [N.at[0] - 0.12, N.at[1] - 0.14, N.at[2] + 0.42], [-0.58, 0.42, 0.18], [-0.60, 0.20, 0.30], [-0.36, 0.13, 0.36], [-0.16, 0.16, 0.34]].map(V)), LINE = line.getSpacedPoints(300).flatMap(p => [p.x, p.y, p.z]), NODES = 15;
  add(new THREE.TubeGeometry(line, 120, 0.0075, 8), { col: '#cdb79a', rough: 0.45 });
  const sg = pill(0.021, 0.058, 8, 16); sg.rotateX(Math.PI / 2); const sl = FX.inst(sg, NODES), sleeves = add(sl, { col: '#efe6d0', rough: 0.4, coat: 0.35, grain: { tile: 3, scale: 12, bump: 0.25 } }), _z = new THREE.Vector3(0, 0, 1); sleeves.frustumCulled = false;
  for (let i = 0; i < NODES; i++) { const u = 0.17 + 0.80 * (i + 0.5) / NODES, p = line.getPointAt(u), q = new THREE.Quaternion().setFromUnitVectors(_z, line.getTangentAt(u)); sl.attributes.iPos.array.set([p.x, p.y, p.z, 1], 4 * i); sl.attributes.iQuat.array.set([q.x, q.y, q.z, q.w], 4 * i); }

  // ---- the piece of muscle: fibres side by side along x, cut at the right; one motor unit's fibres among them, the first the one whose end the gap chapter opens
  const RF = J.fibre.r, X0 = -0.42, X1 = 0.70, CY = -0.52, CZ = -0.06, fib = [[J.fibre.at[1], J.fibre.at[2]]]; for (let ring = 0; ring < 3; ring++) { const m = ring ? 6 * ring : 1; for (let i = 0; i < m; i++) { const a = i / m * 2 * Math.PI + 0.3 * ring, r = ring * RF * 1.98, y = CY + r * Math.sin(a) * 0.95, z = CZ + r * Math.cos(a) * 1.02; if (fib.every(q => Math.hypot(q[0] - y, q[1] - z) > RF * 1.75)) fib.push([y, z]); } }
  const NF = fib.length, UNIT = [0, 4, 8, 11, 15].filter(i => i < NF), fg = new THREE.CylinderGeometry(RF * 0.97, RF * 0.97, X1 - X0, 26, 1); fg.rotateZ(Math.PI / 2); const fi = FX.inst(fg, NF), fibres = add(fi, { col: '#7e2420', rough: 0.42, coat: 0.3, grain: { tile: 1, scale: 4, bump: 0.5 } }); fibres.frustumCulled = false; fib.forEach(([y, z], i) => fi.attributes.iPos.array.set([(X0 + X1) / 2 + (i ? 0.03 * Math.sin(i * 7) : 0), y, z, 1], 4 * i));
  const TINT = fi.attributes.iTint;
  // the frayed end: a branch to every fibre of the unit, a small foot on each; the first comes in as gap has it (J.end.from)
  const fray = line.getPointAt(1).toArray(), FEET = UNIT.map((f, k) => (k ? [E.at[0] - 0.24 + 0.13 * k, fib[f][0] + RF * 0.9, fib[f][1] + RF * 0.35] : E.at)), feet = FX.beads(set, UNIT.length * 4, { rough: 0.45, glow: 1.6 }); set.group.add(feet);
  const twigs = UNIT.map((f, k) => { const p = FEET[k], a = k ? [lerp(fray[0], p[0], 0.4), fray[1] + 0.03, lerp(fray[2], p[2], 0.6)] : [E.at[0] + E.s * E.from[0], E.at[1] + E.s * E.from[1], E.at[2] + E.s * E.from[2]]; add(pipe([fray, a, [p[0], p[1] + 0.045, p[2]], p], 0.0065, 20, 8), { col: '#dccaa8', rough: 0.45 }); for (let i = 0; i < 4; i++) { feet.at.iPos.set([p[0] + 0.028 * (i - 1.5), p[1] + 0.012, p[2] + 0.014 * (i % 2 ? 1 : -1), k ? 0.019 : 0.024], 4 * (4 * k + i)); feet.at.iCol.set([...sq('#dccaa8'), 0], 4 * (4 * k + i)); } return p; });

  // ---- the signal: a light that stands at one gap of the wrapping after the other
  const G = FX.glow(set, 4 + UNIT.length * 2, { light: 1 }), nc = sq(C.nerve); set.group.add(G); for (let i = 0; i < 4 + UNIT.length * 2; i++) G.at.iCol.set([...nc, 0], 4 * i);
  const place = (i, u, r, l) => { const j = 3 * clamp(Math.round(u * 300), 0, 300), P = G.at.iPos; P[4 * i] = LINE[j]; P[4 * i + 1] = LINE[j + 1]; P[4 * i + 2] = LINE[j + 2]; P[4 * i + 3] = r; G.at.iCol[4 * i + 3] = 255 * l; };
  function update(S) {
    const f = S.cord_fire, run = S.cord_run, un = S.cord_unit, d = 0.55 * f * (1 - 0.6 * un); fx.gain(1 - d, 1 - 0.5 * d);
    soma.at.iCol[3] = 230 * f * (1 - 0.6 * s01(run * 3)); soma.sent();
    place(0, 0, 0.09, f * (1 - s01(run * 4)));
    const k = run * (NODES + 1), a = Math.floor(k), e = k - a, on = run > 0 && run < 1 ? 1 : 0, nu = i => 0.17 + 0.80 * clamp(i, 0, NODES) / NODES; place(1, nu(a), 0.10, on * (1 - e)); place(2, nu(a + 1), 0.10, on * e); place(3, nu(a - 1), 0.07, on * 0.4 * (1 - e));
    for (let i = 0; i < UNIT.length; i++) { const v = s01(un * 1.6 - 0.12 * i), p = twigs[i], q = fib[UNIT[i]], P = G.at.iPos, j = 4 + 2 * i; P[4 * j] = p[0]; P[4 * j + 1] = p[1] + 0.02; P[4 * j + 2] = p[2]; P[4 * j + 3] = 0.10; G.at.iCol[4 * j + 3] = 200 * v * (1 - 0.6 * s01(3 * un - 1.5)); P[4 * j + 4] = X1 + 0.01; P[4 * j + 5] = q[0]; P[4 * j + 6] = q[1]; P[4 * j + 7] = RF * 1.5; G.at.iCol[4 * j + 7] = 90 * v;
      feet.at.iCol[16 * i + 3] = feet.at.iCol[16 * i + 7] = feet.at.iCol[16 * i + 11] = feet.at.iCol[16 * i + 15] = 150 * v; }
    G.sent(); feet.sent();
    if (un !== was) { was = un; const T = TINT.array; for (let i = 0; i < NF; i++) { const k = UNIT.indexOf(i), v = k < 0 ? -0.35 * un : s01(un * 1.6 - 0.12 * k); T[4 * i] = 150 + 105 * v; T[4 * i + 1] = 150 + 105 * v; T[4 * i + 2] = 150 + 105 * v; } TINT.needsUpdate = true; }
  }
  let was = NaN;
  return Object.assign(set, {
    params: { cord_fire: 0, cord_run: 0, cord_unit: 0 }, mood: { top: '#1a0f1d', low: '#0b070d', pool: '#4a2c50', size: 0.85, up: 0.08 }, update,
    cam: { default: [24, 16, 3.4, -0.02, 0.05, 0.05], slice: N.view, cells: [14, 40, 0.62, CELL[0], CELL[1], CELL[2]], cable: [18, 14, 1.35, -0.46, 0.34, 0.16], muscle: [36, 16, 2.0, 0.10, -0.32, 0.10], end: E.view },
    anchors: { cell: CELL, slice: N.at, cable: [LINE[3 * 170], LINE[3 * 170 + 1], LINE[3 * 170 + 2]], muscle: [X1, CY + 0.1, CZ + 0.2], end: E.at },
    labels: [{ text: () => [T('lbl.cell'), ''], at: 'cell', alpha: S => S.cord_fire * (1 - s01(4 * S.cord_run)) }, { text: () => [T('lbl.myelin'), ''], at: 'cable', alpha: S => s01(6 * S.cord_run) * (1 - s01(5 * S.cord_run - 4)), minor: true }, { text: () => [T('lbl.unit'), ''], at: 'muscle', alpha: S => s01(3 * S.cord_unit - 1.5), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('ctl.all')], ['slice', T('ctl.cord.slice')], ['cells', T('ctl.cord.cells')], ['cable', T('ctl.cord.cable')], ['muscle', T('ctl.cord.muscle')], ['end', T('ctl.cord.end')]] }, { key: 'signal', label: T('ctl.cord.signal'), options: [['on', T('ctl.on')], ['off', T('ctl.off')]] }],
    explore(c) { if (c.signal === 'off') return { cord_fire: 0, cord_run: 0, cord_unit: 0 }; const p = c.t % 9; return { cord_fire: s01(p * 2) * (1 - s01(p - 8)), cord_run: clamp((p - 0.8) / 4.5, 0, 1) * (p < 8.3 ? 1 : 0), cord_unit: s01((p - 5) / 1.5) * (1 - s01(p - 8)) }; },
  });
};
