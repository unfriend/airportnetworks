// A STAND-IN (src/README.md, "Stand-ins"): the inside of a muscle fibre: the fibre, its striped strands, and one stripe opened into its threads. Its params, views, anchors and
// hand-overs are final; everything drawn is rough, to be made anew.
SETS.sarco = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('sarco'), M = MUSCLE_DATA, J = M.join, C = M.colours, FB = J.fibre, fx = FX.of(set), root = new THREE.Group(); set.group.add(root);
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); m.frustumCulled = false; (to || set.group).add(m); return m; };
  const rod = (r, l, m = 14) => { const g = new THREE.CylinderGeometry(r, r, l, m, 1); g.rotateZ(Math.PI / 2); return g; };
  // ---- sarco_in 0 to 1: the fibre, where the gap chapter left it (J.fibre) and at that size, comes to the middle at four times that; its skin draws back
  // along it and shows the strands in it (root's units: the fibre's radius 0.42)
  const RF = 0.42, S0 = FB.r / RF, HX = FB.half / S0, skinG = rod(RF, 2 * HX, 48);
  skinG.translate(HX, 0, 0);   // (hung on its left end)
  const skin = add(skinG, { col: '#7e2420', rough: 0.42, coat: 0.3, side: THREE.DoubleSide, grain: { tile: 1, scale: 3, bump: 0.5 } }, root); skin.position.x = -HX;
  const HEX = [[0, 0]]; for (let r = 1; r <= 2; r++) for (let i = 0; i < 6 * r; i++) { const s = Math.floor(i / r), k = i % r, a = s * Math.PI / 3, b = (s + 1) * Math.PI / 3; HEX.push([lerp(r * Math.cos(a), r * Math.cos(b), k / r), lerp(r * Math.sin(a), r * Math.sin(b), k / r)]); }
  const PER = 13, PITCH = 2 * HX / PER, NM = HEX.length, wide = add(FX.inst(rod(0.074, PITCH * 0.54), NM * PER), { col: '#8a2c2a', rough: 0.5, coat: 0.15 }, root), pale = add(FX.inst(rod(0.071, PITCH * 0.46), NM * PER), { col: '#e0a493', rough: 0.55 }, root), WP = wide.geometry.attributes.iPos, PP = pale.geometry.attributes.iPos;
  // ---- sarco_in 1 to 2: one stripe of the middle strand: end plates, thick threads (six round each), thin threads, golden springs
  const L0 = 0.86, one = new THREE.Group(); set.group.add(one); const SP = 0.155, thick = [], thin = []; for (const [y, z] of HEX) thick.push([SP * y, SP * z]);
  for (const [y, z] of thick) for (let k = 0; k < 2; k++) { const a = Math.PI / 6 + k * Math.PI / 3, q = [y + SP / Math.sqrt(3) * Math.cos(a), z + SP / Math.sqrt(3) * Math.sin(a)]; thin.push(q); }
  const TK = add(FX.inst(rod(0.026, 1.02), thick.length), { col: '#b23a35', rough: 0.5 }, one), HD = add(FX.inst(new THREE.SphereGeometry(0.02, 8, 6), thick.length * 36), { col: '#d8695c', rough: 0.55 }, one), TN = add(FX.inst(rod(0.0125, 0.72, 8), thin.length * 2), { col: '#d9cfc0', rough: 0.5 }, one), zg = rod(0.40, 0.035, 40), ZD = add(FX.inst(zg, 2), { col: '#5c4a78', rough: 0.5, grain: { tile: 6, scale: 6, bump: 0.6 } }, one);
  thick.forEach((p, i) => { TK.geometry.attributes.iPos.array.set([0, p[0], p[1], 1], 4 * i); for (let k = 0; k < 36; k++) { const x = (k % 18) / 17 * 0.38 + 0.11, a = k * 2.0944 * 1.33 + i; HD.geometry.attributes.iPos.array.set([k < 18 ? x : -x, p[0] + 0.038 * Math.cos(a), p[1] + 0.038 * Math.sin(a), 1], 4 * (36 * i + k)); } });
  const COIL = 14, spring = FX.links(set, thick.length * 2 * COIL, { light: 1 }); one.add(spring); for (let i = 0; i < thick.length * 2 * COIL; i++) spring.at.iCol.set([...sq(C.titin), 255], 4 * i);
  const NCA = 160, CA = FX.beads(set, NCA, { rough: 0.5, glow: 1.4 }), CP = []; one.add(CA); for (let i = 0; i < NCA; i++) { const a = i * 2.39996, q = thin[i % thin.length], x = (((i * 61) % 97) / 97 - 0.5) * 1.3; CP.push(x, 0.52 * Math.cos(a), 0.52 * Math.sin(a), x > 0 ? Math.max(0.2, x) : Math.min(-0.2, x), q[0] * 1.02, q[1] * 1.02); CA.at.iCol.set([...sq(C.calcium), 0], 4 * i); }
  const LAT = [0, 0.18, 0.18], TIT = [0.62, 0.16, 0.12]; let was = NaN, wasP = NaN;
  function strands(v) {
    const e = s01(v), o = s01(v - 1); root.scale.setScalar(Math.exp(lerp(Math.log(S0), 0, e))); root.position.set(lerp(FB.at[0], 0, e), lerp(FB.at[1], 0, e), lerp(FB.at[2], 0, e)); skin.scale.x = 1 - 0.80 * e; skin.visible = v < 1.98; skin.position.x = -HX - 1.2 * o;
    // (the middle strand grows to the opened stripe's size and gives way to it; the others move aside, out of the picture's middle)
    for (let m = 0; m < NM; m++) for (let k = 0; k < PER; k++) { const i = 4 * (m * PER + k), y = HEX[m][0] * 0.158, z = HEX[m][1] * 0.158, far = m ? 1 + 6 * o : 1, x = -HX + (k + 0.27) * PITCH, g = m ? 1 - s01(1.6 * o - 0.2) : (1 + 2.2 * o) * (1 - s01((o - 0.55) / 0.3)), gx = m ? 1 : 1 + 2.2 * o; for (const [A, d] of [[WP.array, 0], [PP.array, 0.5 * PITCH]]) { A[i] = (x + d) * gx; A[i + 1] = y * far; A[i + 2] = z * far; A[i + 3] = Math.max(0, g); } }
    WP.needsUpdate = PP.needsUpdate = true; root.visible = v < 1.98; one.visible = v > 1.3; one.scale.setScalar(lerp(0.42, 1, s01((v - 1.3) / 0.7)));
  }
  function threads(p) {
    const L = L0 - 0.24 * p, A = TN.geometry.attributes.iPos.array, Z = ZD.geometry.attributes.iPos.array; Z[0] = -L; Z[4] = L; Z[1] = Z[2] = Z[5] = Z[6] = 0; Z[3] = Z[7] = 1; ZD.geometry.attributes.iPos.needsUpdate = true;
    for (let i = 0; i < thin.length; i++) for (let s = 0; s < 2; s++) { const k = 4 * (2 * i + s), w = s ? 1 : -1; A[k] = w * (L - 0.36); A[k + 1] = thin[i][0]; A[k + 2] = thin[i][1]; A[k + 3] = 1; } TN.geometry.attributes.iPos.needsUpdate = true;
    const T = spring.at; for (let i = 0, n = 0; i < thick.length; i++) for (let s = 0; s < 2; s++) for (let c = 0; c < COIL; c++, n++) { const w = s ? 1 : -1, x0 = lerp(0.51, L - 0.015, c / COIL), x1 = lerp(0.51, L - 0.015, (c + 1) / COIL), r = 0.016 * Math.min(1, (c % COIL ? 1 : 0)), r1 = c === COIL - 1 ? 0 : 0.016, a = c * 1.9, b = a + 1.9; T.iA[4 * n] = w * x0; T.iA[4 * n + 1] = thick[i][0] + r * Math.cos(a); T.iA[4 * n + 2] = thick[i][1] + r * Math.sin(a); T.iB[4 * n] = w * x1; T.iB[4 * n + 1] = thick[i][0] + r1 * Math.cos(b); T.iB[4 * n + 2] = thick[i][1] + r1 * Math.sin(b); T.iA[4 * n + 3] = T.iB[4 * n + 3] = 0.0055; } spring.sent(); TIT[0] = (0.51 + L) / 2;
  }
  function update(S, t) {
    if (S.sarco_in !== was) { was = S.sarco_in; strands(was); } { const a = S.sarco_a === undefined ? 1 : S.sarco_a, r = lerp(0.985, 1.01, s01((a - 0.5) / 0.4)); skin.scale.y = skin.scale.z = r; }   // (inside the gap chapter's fibre until this set is mostly there: one that fades in stands darkly before the other)
    if (!one.visible) return; if (S.sarco_pull !== wasP) { wasP = S.sarco_pull; threads(wasP); }
    const g = S.sarco_gold, ca = S.sarco_ca, d = 0.6 * g; fx.gain(1 - d, 1 - 0.6 * d); spring.material.uniforms.uLine.value.y = 0.35 + 1.1 * g; const k = 1 + 0.6 * g; spring.material.uniforms.uLine.value.x = 0.8 * k;
    CA.visible = ca > 0.01; if (CA.visible) { for (let i = 0; i < NCA; i++) { const j = 6 * i, e = s01(ca * 1.5 - 0.5 * ((i * 29) % 53) / 53), q = 4 * i; CA.at.iPos[q] = lerp(CP[j], CP[j + 3], e) + 0.006 * Math.sin(t * 3 + i); CA.at.iPos[q + 1] = lerp(CP[j + 1], CP[j + 4], e) + 0.006 * Math.sin(t * 2.6 + 2 * i); CA.at.iPos[q + 2] = lerp(CP[j + 2], CP[j + 5], e) + 0.006 * Math.cos(t * 3.1 + i); CA.at.iPos[q + 3] = 0.0115 * s01(ca * 6); CA.at.iCol[q + 3] = 200; } CA.sent(); }
  }
  return Object.assign(set, {
    params: { sarco_in: 0, sarco_ca: 0, sarco_pull: 0, sarco_gold: 0 }, mood: { top: '#1c0a0f', low: '#0d0507', pool: '#5a1f2c', size: 0.85, up: 0.06 }, update,
    cam: { default: [26, 12, 3.4, 0, 0, 0], fibre: FB.view, fibril: [34, 12, 3.2, 0, 0, 0], stripe: [18, 14, 3.1, 0, 0, 0], threads: [4, 6, 2.6, 0, 0, 0], titin: [-8, 8, 1.5, 0.55, 0.05, 0.05] },
    anchors: { fibre: () => (was < 0.5 ? FB.at : [0, 0.45, 0]), lattice: LAT, titin: () => TIT, thick: [0, 0.34, 0.1], thin: [-0.55, 0.38, 0.1] },
    labels: [{ text: () => [T('lbl.fibril'), ''], at: 'fibre', alpha: S => s01(3 * S.sarco_in - 2) * (1 - s01(3 * S.sarco_in - 3)) }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: S => s01(3 * S.sarco_in - 5) * (1 - S.sarco_ca) * (1 - S.sarco_gold) }, { text: () => [T('lbl.thin'), ''], at: 'thin', alpha: S => s01(3 * S.sarco_in - 5) * (1 - S.sarco_ca) * (1 - S.sarco_gold) }, { text: () => [T('lbl.titin'), ''], at: 'titin', cls: 'amb', alpha: S => S.sarco_gold }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['fibre', T('ctl.sarco.fibre')], ['fibril', T('ctl.sarco.fibril')], ['stripe', T('ctl.sarco.stripe')], ['titin', T('ctl.sarco.titin')]] }, { key: 'pull', label: T('ctl.sarco.pull'), options: [['work', T('ctl.sarco.work')], ['long', T('ctl.sarco.long')], ['short', T('ctl.sarco.short')]] }],
    explore(c) { const p = (c.t % 6) / 6, w = c.pull === 'work'; return { sarco_in: c.view === 'fibre' ? 0 : c.view === 'fibril' ? 1 : 2, sarco_pull: w ? s01(p / 0.35) * (1 - s01((p - 0.5) / 0.35)) : c.pull === 'short' ? 1 : 0, sarco_ca: w ? s01(p / 0.12) * (1 - s01((p - 0.4) / 0.15)) : c.pull === 'short' ? 1 : 0, sarco_gold: c.view === 'titin' ? 1 : 0 }; },
  });
};
SETS.sarco.fit = { stripe: [0, 0, 0.7, 0, 0, 0], threads: [0, 0, 0.7, 0, 0, 0] };
SETS.sarco.narrow = { stripe: 1.3, threads: 1.3 };
