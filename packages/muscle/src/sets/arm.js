// A STAND-IN (src/README.md, "Stand-ins"): the arm that lifts an apple, the small heart beside it, the nerve, the five places where it can break. Its params, views, anchors
// and hand-overs are final; everything drawn is rough, to be made anew.
SETS.arm = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('arm'), M = MUSCLE_DATA, J = M.join, C = M.colours, F = J.front, SD = J.side, fx = FX.of(set);
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = a => new THREE.Vector3(a[0], a[1], a[2]), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); (to || set.group).add(m); return m; };
  // a round thing along points, its radius r(u); hollow at neither end
  const tube = (pts, r, n = 36, m = 18) => { const c = new THREE.CatmullRomCurve3(pts.map(V)), g = new THREE.TubeGeometry(c, n, 1, m), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = Math.floor(i / (m + 1)) / n, o = c.getPointAt(u), k = r(u); P.setXYZ(i, o.x + (P.getX(i) - o.x) * k, o.y + (P.getY(i) - o.y) * k, o.z + (P.getZ(i) - o.z) * k); } return g; };
  const spindle = (r, e = 0.12) => u => r * (e + (1 - e) * Math.pow(Math.sin(Math.PI * clamp(u, 0.004, 0.996)), 0.8));
  const on = (a, f, s, y) => [a[0] + f * F[0] + s * SD[0], a[1] + y, a[2] + f * F[2] + s * SD[2]];   // (from a: so far to the body's front, to its right, up)
  const SH = [-0.40, 0.50, 0.06], EL = [-0.42, -0.37, 0.04], RED = { col: '#8e2a26', rough: 0.42, coat: 0.25, grain: { tile: 1, scale: 3, bump: 0.5, rough: 0.1 } }, BONE = { col: '#d9cdb4', rough: 0.6 }, SKIN = { col: '#d8cfc4', rough: 0.55, wrap: 0.2 };

  // ---- the upper arm: bone, muscles; the neck and shoulder it hangs from
  add(tube([SH, EL], u => 0.035 + 0.03 * Math.pow(Math.abs(2 * u - 1), 3)), BONE);
  const biceps = add(tube([J.biceps.a, on(J.biceps.a, 0.035, 0, -0.3), J.biceps.b], spindle(J.biceps.r)), RED);
  add(tube([on(SH, -0.07, 0, -0.05), on(SH, -0.11, 0, -0.42), on(EL, -0.05, 0, 0.02)], spindle(0.095)), RED);
  add(tube([on(SH, 0.03, 0.02, 0.10), on(SH, 0.02, 0.09, -0.08), on(SH, 0.01, 0.03, -0.42)], spindle(0.13)), RED);
  add(tube([on(SH, 0, 0, 0.08), on(SH, -0.03, -0.12, 0.13), on(SH, -0.10, -0.24, 0.17)], u => 0.105 - 0.055 * u), Object.assign({}, RED, { col: '#6f2320' }));
  // ---- the forearm turns about the elbow; hand, fingers, thumb
  const fore = new THREE.Group(); fore.position.copy(V(EL)); set.group.add(fore);
  const at = (f, s, y) => on([0, 0, 0], f, s, y), fingers = [];
  add(tube([at(-0.03, 0, 0), at(0.25, 0.02, 0.01), at(0.72, 0, 0)], u => 0.085 - 0.045 * u), SKIN, fore);
  add(tube([at(0.70, 0, 0), at(0.80, 0.01, 0.01), at(0.90, 0.01, 0.015)], u => 0.04 + 0.028 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.1))), SKIN, fore);
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(), thumb = i === 4, s = thumb ? -0.07 : 0.06 - 0.04 * i; g.position.copy(V(thumb ? at(0.78, -0.05, 0.0) : at(0.89, s, 0.04))); fore.add(g); add(tube(thumb ? [[0, 0, 0], at(0.08, -0.03, -0.03), at(0.15, 0.0, -0.05)] : [[0, 0, 0], at(0.08, 0, 0.0), at(0.14, 0, -0.06), at(0.155, 0, -0.12)], u => 0.017 - 0.005 * u, 14, 10), SKIN, g); fingers.push(g); }
  // ---- the apple (in the hand's frame at the end of the forearm), the block it rests on
  const ag = new THREE.SphereGeometry(0.085, 32, 24); { const P = ag.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = Math.hypot(x, z) / 0.085, dent = 0.035 * Math.exp(-q * q * 9); P.setXYZ(i, x * 1.04, y - Math.sign(y) * dent, z * 1.04); const a = FX.lin('#c2271f'), b = FX.lin('#d9a63a'), k = s01(0.5 + 0.8 * Math.sin(Math.atan2(z, x) * 2.0) * (0.5 + y * 5)); c.push(...a.map((v, j) => lerp(v, b[j], 0.75 * k))); } ag.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); ag.computeVertexNormals(); }
  const apple = new THREE.Group(); set.group.add(apple); add(ag, { rough: 0.3, coat: 0.5 }, apple); add(tube([[0, 0.05, 0], [0.005, 0.09, 0], [0.015, 0.115, 0.005]], u => 0.005, 6, 6), { col: '#4a3524', rough: 0.8 }, apple);
  const REST = on(EL, 0.945, 0.0, -0.075); { const g = new THREE.BoxGeometry(0.34, 0.16, 0.3), m = add(g, { col: '#3a2418', rough: 0.55 }); m.position.set(REST[0], REST[1] - 0.085 - 0.08, REST[2]); m.rotation.y = -Math.PI / 6; }

  // ---- the small heart, at home (the heart set hands over to it: same place, size, turn and beat)
  const H = new THREE.Group(), hb = new THREE.Group(); H.position.copy(V(J.home.at)); H.scale.setScalar(J.home.s); H.rotation.y = J.home.yaw * Math.PI / 180; H.add(hb); set.group.add(H);
  { const g = new THREE.SphereGeometry(0.62, 28, 20), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.72 + 0.28 * s01((y + 0.62) / 0.9); P.setXYZ(i, x * k + 0.16 * (-y) * 0.9, y * 1.18 - 0.1, z * k * 0.86); } g.computeVertexNormals(); add(g, { col: '#8c2320', rough: 0.36, coat: 0.5 }, hb);
    for (const [x, y, z, r] of [[-0.36, 0.5, 0.05, 0.26], [0.24, 0.52, -0.12, 0.24]]) { const b = add(new THREE.SphereGeometry(r, 18, 14), { col: '#7a2522', rough: 0.4, coat: 0.4 }, hb); b.position.set(x, y, z); }
    add(tube([[-0.04, 0.45, 0], [0.0, 0.85, 0.02], [0.2, 1.0, -0.05], [0.36, 0.8, -0.2]], () => 0.11, 20, 12), { col: '#b8584a', rough: 0.45 }, hb); }

  // ---- the nerve: a thread of light from the neck to the biceps, and the signal on it
  const path = new THREE.CatmullRomCurve3([J.neck.at, [-0.18, 0.66, -0.24], on(SH, 0.05, -0.16, 0.0), on(SH, 0.09, -0.06, -0.22), [J.biceps.a[0] + 0.02, 0.14, J.biceps.a[2] + 0.07]].map(V)), pts = path.getSpacedPoints(40).map(p => [p.x, p.y, p.z]);
  const nerve = FX.threads(set, [{ pts, w: [0.009, 0.005], col: C.nerve, light: 0.8 }], { light: 1 }); set.group.add(nerve);
  const LINE = path.getSpacedPoints(200).flatMap(p => [p.x, p.y, p.z]), sig = FX.glow(set, 8, { light: 1 }); set.group.add(sig); for (let i = 0; i < 8; i++) sig.at.iCol.set([...sq(C.nerve), 0], 4 * i);

  // ---- the five places, their known genes as points of light: each a small ball, then (arm_genes) each gene to its place on the first layer
  const SITE = [J.neck.at, pts[16], [-0.27, 0.10, 0.20], [-0.33, -0.06, 0.20], [J.home.at[0], J.home.at[1], J.home.at[2] + 0.17]], n = M.sites.reduce((s, x) => s + x.genes.length, 0), G = FX.beads(set, n, { rough: 0.6, glow: 1.2, minPx: 1.1 }), HOME = new Float32Array(3 * n), DISC = new Float32Array(3 * n), OF = new Uint8Array(n); set.group.add(G);
  { let k = 0; M.sites.forEach((S, s) => S.genes.forEach((g, i) => { const m = S.genes.length, y = 1 - 2 * (i + 0.5) / m, a = i * 2.39996, q = Math.sqrt(1 - y * y), r = 0.013 * Math.cbrt(m) * (0.75 + 0.25 * ((i * 7) % 5) / 4) + 0.02; HOME.set([SITE[s][0] + r * q * Math.cos(a), SITE[s][1] + r * y, SITE[s][2] + r * q * Math.sin(a)], 3 * k); DISC.set([J.disc.at[0] + J.disc.r * M.pos[2 * g], J.disc.at[1] + J.disc.r * M.pos[2 * g + 1], J.disc.at[2]], 3 * k); OF[k] = s; G.at.iCol.set([...sq(M.groups[S.group[i]].col), 0], 4 * k); k++; })); }

  // ---- the two ropes that come back (twin hands over: MUSCLE_DATA.join.part), and settle in the biceps and the heart
  const SEG = 6, RP = [[M.ropes.muscle, J.part.muscle, J.biceps, C.muscle], [M.ropes.heart, J.part.heart, J.heart, C.heart]].map(([R, a, b, col]) => { const e = FX.links(set, R.genes.length * SEG, { light: 0.7 }); e.at.iCol.forEach((v, i) => { e.at.iCol[i] = i % 4 === 3 ? 160 : sq(col)[i % 4]; }); set.group.add(e); return { e, R, a, b, A: [0, 0, 0], B: [0, 0, 0] }; });
  const _p = [0, 0, 0];
  function ropes(v) {
    const k = s01((v - 0.12) / 0.88), w = s01(v / 0.1) * (1 - 0.75 * k);
    for (const q of RP) { q.e.visible = v > 0.001; if (!q.e.visible) continue; for (let i = 0; i < 3; i++) { q.A[i] = lerp(q.a.a[i], q.b.a[i], k); q.B[i] = lerp(q.a.b[i], q.b.b[i], k); } const r = lerp(q.a.r, q.b.r * 0.8, k), T = q.e.at; for (let g = 0, i = 0; g < q.R.genes.length; g++) for (let s = 0; s < SEG; s++, i++) { M.ropeOn(q.A, q.B, r, q.R, g, 2 * s / SEG - 1, _p); T.iA[4 * i] = _p[0]; T.iA[4 * i + 1] = _p[1]; T.iA[4 * i + 2] = _p[2]; M.ropeOn(q.A, q.B, r, q.R, g, 2 * (s + 1) / SEG - 1, _p); T.iB[4 * i] = _p[0]; T.iB[4 * i + 1] = _p[1]; T.iB[4 * i + 2] = _p[2]; T.iA[4 * i + 3] = T.iB[4 * i + 3] = 0.0022 * w; } q.e.sent(); }
  }

  const _x = new THREE.Vector3(SD[0], SD[1], SD[2]), _h = V(on([0, 0, 0], 0.945, 0, -0.075)), APPLE = [0, 0, 0], BIC = [J.biceps.b[0], 0.08, J.biceps.b[2] + 0.1]; let was = NaN, wasR = NaN;
  function pose(S, t) {
    // how far it lifts: by itself, or (arm_weak) a little way, trembling, and down again
    const w = S.arm_weak, tr = Math.sin(t * 41) * 0.6 + Math.sin(t * 57 + 1) * 0.4, weak = 0.26 * Math.sin(Math.PI * s01(w)), up = S.arm_lift + weak * (1 + 0.05 * tr), g = S.arm_give;
    fore.rotation.set(0, 0, 0); fore.quaternion.setFromAxisAngle(_x, 0.62 * up - 0.34 * g); fore.rotateY(-0.60 * g); fore.updateMatrix();
    for (let i = 0; i < 5; i++) fingers[i].quaternion.setFromAxisAngle(_x, i === 4 ? -0.3 + 0.35 * S.arm_grip : 0.62 * (1 - S.arm_grip));
    apple.position.copy(_h).applyMatrix4(fore.matrix); APPLE[0] = apple.position.x; APPLE[1] = apple.position.y; APPLE[2] = apple.position.z;
    biceps.scale.set(1, 1, 1); const sw = 1 + 0.22 * up; biceps.position.set(J.biceps.a[0] * (1 - sw), 0.10 * up * 0.1, J.biceps.a[2] * (1 - sw)); biceps.scale.set(sw, 1 - 0.06 * up, sw);
  }
  function update(S, t) {
    pose(S, t); const nv = S.arm_nerve, ge = S.arm_genes, dark = Math.max(nv, ge);
    fx.gain(lerp(1, 0.2, dark), lerp(1, 0.4, dark), lerp(1, 0.4, dark));
    // the small heart, by the same beat as the large one
    H.visible = S.arm_heart > 0.01; if (H.visible) { const b = M.beat(t, 62); hb.scale.set(1 - 0.09 * b, 1 - 0.05 * b, 1 - 0.09 * b); hb.rotation.y = 0.12 * b; }
    // the signal: bright beads a third of the way apart, by arm_run
    nerve.visible = sig.visible = nv > 0.01; nerve.material.uniforms.uLine.value.y = nv;
    for (let i = 0; i < 8; i++) { const u = (S.arm_run + i / 8 * 0.18) % 1, j = Math.min(200, Math.floor(u * 200)) * 3; sig.at.iPos[4 * i] = LINE[j]; sig.at.iPos[4 * i + 1] = LINE[j + 1]; sig.at.iPos[4 * i + 2] = LINE[j + 2]; sig.at.iPos[4 * i + 3] = 0.05; sig.at.iCol[4 * i + 3] = S.arm_run > 0 ? 255 * nv * (i + 1) / 8 * Math.min(1, u * 12) : 0; } sig.sent();
    // the genes
    const key = S.arm_sites + 10 * ge; G.visible = S.arm_sites > 0.01 || ge > 0.01;
    if (key !== was) { was = key; const P = G.at.iPos, c = G.at.iCol; for (let k = 0; k < n; k++) { const v = s01(S.arm_sites - OF[k]), e = s01(clamp(ge * 1.5 - 0.5 * ((k * 37) % 101) / 101, 0, 1)), arc = 0.3 * Math.sin(Math.PI * e); P[4 * k] = lerp(HOME[3 * k], DISC[3 * k], e); P[4 * k + 1] = lerp(HOME[3 * k + 1], DISC[3 * k + 1], e) + 0.3 * arc; P[4 * k + 2] = lerp(HOME[3 * k + 2], DISC[3 * k + 2], e) + arc; P[4 * k + 3] = 0.0065 * v * (1 + 0.3 * e); c[4 * k + 3] = 200 * v; } G.sent(); }
    if (S.arm_ropes !== wasR) { wasR = S.arm_ropes; ropes(wasR); }
  }
  const lift = t => { const p = (t % 5) / 5; return s01(p / 0.22) * (1 - s01((p - 0.55) / 0.22)); }, places = i => S => s01(S.arm_sites - i) * (1 - s01(4 * S.arm_genes));
  const view = J.home.view, near = J.part.view;
  return Object.assign(set, {
    params: { arm_grip: 0, arm_lift: 0, arm_nerve: 0, arm_run: 0, arm_weak: 0, arm_sites: 0, arm_genes: 0, arm_ropes: 0, arm_give: 0, arm_heart: 0 }, mood: { top: '#1d130c', low: '#0d0907', pool: '#5a3b24', size: 0.85, up: 0.08 }, update,
    cam: { default: view, whole: view, apple: [10, 6, 2.0, 0.22, -0.28, 0.35], biceps: [-6, 6, 2.0, -0.26, -0.08, 0.14], nerve: [8, 10, 2.4, -0.22, 0.34, 0.0], shoulder: [14, 22, 1.7, -0.26, 0.54, -0.10], neck: J.neck.view, sites: near, genes: J.disc.view, give: [14, 6, 3.0, 0.08, 0.02, 0.2] },
    anchors: { apple: () => APPLE, neck: J.neck.at, biceps: BIC, nerve: pts[24], heart: J.home.at, site0: SITE[0], site1: SITE[1], site2: SITE[2], site3: SITE[3], site4: SITE[4] },
    labels: [{ text: () => [T('lbl.biceps'), ''], at: 'biceps', alpha: S => s01(3 * S.arm_lift) * (1 - S.arm_nerve), minor: true }, { text: () => [T('lbl.nerve'), ''], at: 'nerve', alpha: S => S.arm_nerve * (1 - s01(4 * S.arm_sites)) * (1 - S.arm_heart), minor: true }].concat([0, 1, 2, 3, 4].map(i => ({ text: () => [T('lbl.site' + i), ''], at: 'site' + i, alpha: places(i) }))),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['whole', T('ctl.arm.whole')], ['nerve', T('ctl.arm.nerve')], ['sites', T('ctl.arm.sites')]] }, { key: 'do', label: T('ctl.arm.do'), options: [['lift', T('ctl.arm.lift')], ['rest', T('ctl.arm.rest')], ['weak', T('ctl.arm.weak')], ['give', T('ctl.arm.give')]] }],
    explore(c) { const v = c.view, d = c.do, l = d === 'lift' ? lift(c.t) : d === 'give' ? 1 : 0, on = d === 'rest' ? 0 : 1; return { arm_grip: on, arm_lift: l, arm_weak: d === 'weak' ? (c.t % 7) / 7 : 0, arm_give: d === 'give' ? 1 : 0, arm_nerve: v === 'whole' ? 0 : 1, arm_run: v === 'whole' ? 0 : c.t * 0.45, arm_sites: v === 'sites' ? 5 : 0, arm_heart: 1, arm_genes: 0, arm_ropes: 0 }; },
  });
};
SETS.arm.prep = ms => MUSCLE_DATA.prep(ms);   // (the genes' part of the data; a set that reads a file waits for it here too: MODELS.prep('arm') && ...)
SETS.arm.fit = { biceps: [0, 0, 0.6, 0.12, 0, 0], whole: MUSCLE_DATA.join.home.fit, sites: MUSCLE_DATA.join.part.fit, genes: MUSCLE_DATA.join.disc.fit, give: [0, 0, 0.5, 0.05, 0, 0] };   // (how much further off a view stands beside the page's panel, and .narrow on a phone held upright: engine/e3_story.js)
SETS.arm.narrow = { whole: 1.2, sites: 1.2, genes: 1.25 };
