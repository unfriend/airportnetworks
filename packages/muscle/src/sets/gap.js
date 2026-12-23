// A STAND-IN (src/README.md, "Stand-ins"): the end of one nerve branch on its muscle fibre, cut open: bubbles, the gap, the folds with their channels, the new signal along the fibre.
// Its params, views, anchors and hand-overs are final; everything drawn is rough, to be made anew.
// The set builds in units of its own (the fibre's radius 0.42, (0, 0, 0) the fibre's top under the ending) and stands in the world by MUSCLE_DATA.join.end: root, below.
SETS.gap = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('gap'), M = MUSCLE_DATA, J = M.join, C = M.colours, E = J.end, fx = FX.of(set), root = new THREE.Group(); root.position.set(...E.at); root.scale.setScalar(E.s); root.updateMatrix(); set.group.add(root);
  const pill = (r, l, k = 6, m = 12, n = 1) => { const p = []; for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 * (1 - i / k); p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), -l / 2 + r * Math.sin(a))); } for (let i = 1; i < n; i++) p.push(new THREE.Vector2(r, l * (i / n - 0.5))); for (let i = 0; i <= k; i++) { const a = Math.PI / 2 * i / k; p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), l / 2 + r * Math.sin(a))); } return new THREE.LatheGeometry(p, m); };   // (a rod with round ends: three.js r128, the app's other copy, has no capsule of its own)
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, V = a => new THREE.Vector3(a[0], a[1], a[2]), sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); (to || root).add(m); return m; };
  // from the set's own units to the world's: a place, a view
  const w = p => [E.at[0] + E.s * p[0], E.at[1] + E.s * p[1], E.at[2] + E.s * p[2]], view = (az, el, d, p) => [az, el, d * E.s, ...w(p)];
  const RF = J.fibre.r / E.s, RD = (() => { let s = 11; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; }; })();

  // ---- the fibre: along x, well past both edges of the picture; under the ending its skin lies in folds
  const X0 = -1.7, X1 = 2.0, fg = new THREE.CylinderGeometry(RF, RF, X1 - X0, 48, 40); fg.rotateZ(Math.PI / 2); fg.translate((X0 + X1) / 2, -RF, 0); { const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.exp(-Math.pow(x / 0.5, 4) - Math.pow(z / 0.32, 4)); if (y > -RF) P.setY(i, y - 0.11 * k); } fg.computeVertexNormals(); }
  add(fg, { col: '#7e2420', rough: 0.42, coat: 0.3, grain: { tile: 1, scale: 3, bump: 0.5 } });
  const NX = 13, NZ = 4, cg = pill(0.018, 0.10, 6, 10), folds = FX.inst(cg, NX * NZ), fm = add(folds, { col: '#9c3a34', rough: 0.45, coat: 0.2 }); fm.frustumCulled = false;
  const tg = new THREE.TorusGeometry(0.017, 0.008, 8, 14); tg.rotateX(Math.PI / 2); const chan = FX.inst(tg, NX * NZ), cm = add(chan, { col: '#d8b28c', rough: 0.5 }); cm.frustumCulled = false; const TOP = [];
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const n = i * NZ + k, x = (i - (NX - 1) / 2) * 0.068, z = (k - (NZ - 1) / 2) * 0.105 + 0.02 * Math.sin(i * 2); folds.attributes.iPos.array.set([x, -0.085, z, 1], 4 * n); chan.attributes.iPos.array.set([x, -0.012, z, 1], 4 * n); TOP.push([x, -0.012, z]); }

  // ---- the ending: a dome over the gap, its front half on a hinge (gap_open); the branch it hangs on
  const dome = (a, b) => { const g = new THREE.SphereGeometry(1, 40, 24, a, b); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, 0.50 * x * (1 + 0.05 * Math.sin(5 * x)), y > 0 ? 0.42 * y : 0.07 * y, 0.27 * z); } g.computeVertexNormals(); g.translate(0, 0.135, 0); return g; };
  const NERVE = { col: '#d9c7a4', rough: 0.45, coat: 0.25, side: THREE.DoubleSide, grain: { tile: 4, scale: 4, bump: 0.3 } };
  add(dome(Math.PI, Math.PI), NERVE); const lid = new THREE.Group(); lid.add(new THREE.Mesh(dome(0, Math.PI), FX.solid(set, NERVE))); root.add(lid);
  const stem = new THREE.CatmullRomCurve3([[-0.06, 0.45, -0.02], [-0.2, 0.66, 0], E.from, [E.from[0] - 0.6, E.from[1] + 0.35, E.from[2]]].map(V)); add(new THREE.TubeGeometry(stem, 30, 0.075, 14), Object.assign({}, NERVE, { side: THREE.FrontSide }));

  // ---- the bubbles, in rows over the membrane and heaped behind; 24 of them open. What was in them drifts over
  const NB = 130, OPEN = 24, PER = 16, B = FX.beads(set, NB, { rough: 0.4, coat: 0.3 }), BP = []; root.add(B); for (let i = 0; i < NB; i++) { const low = i < 48, x = low ? ((i % 12) - 5.5) * 0.068 : (RD() - 0.5) * 0.72, z = low ? (Math.floor(i / 12) - 1.5) * 0.075 - 0.02 : (RD() - 0.62) * 0.30, y = low ? 0.105 : 0.16 + 0.20 * RD() * (1 - 1.6 * x * x); BP.push([x, y, z]); B.at.iPos.set([x, y, z, 0.026], 4 * i); B.at.iCol.set([...sq('#bfe6cf'), 20], 4 * i); }
  const Q = FX.beads(set, OPEN * PER, { rough: 0.6, glow: 1.6 }), QT = []; root.add(Q); for (let i = 0; i < OPEN * PER; i++) { const b = BP[(i % OPEN) * 2], t = TOP[Math.floor(RD() * TOP.length)]; QT.push(b[0], b[2], t[0] + 0.03 * (RD() - 0.5), t[2] + 0.03 * (RD() - 0.5), RD(), RD()); Q.at.iCol.set([...sq(C.messenger), 0], 4 * i); }
  // ---- the new signal: two rings of light, one each way along the fibre
  const G = FX.glow(set, 24, { light: 0.8 }); root.add(G); for (let i = 0; i < 24; i++) G.at.iCol.set([...sq(C.nerve), 0], 4 * i);
  function update(S, t) {
    const op = s01(S.gap_open), let_ = S.gap_let, la = S.gap_land, wv = S.gap_wave; fx.gain(1 - 0.35 * op, 1 - 0.2 * op);
    lid.rotation.x = 0; lid.position.set(0, 0.5 * op, 0.62 * op); lid.rotation.x = 1.5 * op; lid.visible = op < 0.97;
    for (let i = 0; i < NB; i++) { const o = i < 2 * OPEN && i % 2 === 0, v = o ? s01(let_ * 6 - 0.6 * (i / (2 * OPEN))) : 0, k = 4 * i; B.at.iPos[k] = BP[i][0] + 0.004 * Math.sin(t * 1.3 + i); B.at.iPos[k + 1] = BP[i][1] - 0.05 * v + 0.004 * Math.sin(t * 1.7 + 2 * i); B.at.iPos[k + 2] = BP[i][2]; B.at.iPos[k + 3] = 0.026 * (1 - 0.9 * s01(let_ * 6 - 1.4 - 0.6 * (i / (2 * OPEN))) * (o ? 1 : 0)); } B.sent();
    Q.visible = let_ > 0.02 && let_ < 0.999; if (Q.visible) { for (let i = 0; i < OPEN * PER; i++) { const j = 6 * i, v = clamp((let_ - 0.12 - 0.12 * QT[j + 4]) / 0.5, 0, 1), e = s01(v), k = 4 * i, a = s01(v * 5) * (1 - s01((let_ - 0.7 - 0.2 * QT[j + 5]) * 8)); Q.at.iPos[k] = lerp(QT[j], QT[j + 2], e) + 0.01 * Math.sin(t * 5 + i); Q.at.iPos[k + 1] = lerp(0.055, 0.0, e) + 0.006 * Math.sin(t * 6 + 3 * i); Q.at.iPos[k + 2] = lerp(QT[j + 1], QT[j + 3], e) + 0.01 * Math.cos(t * 4 + i); Q.at.iPos[k + 3] = 0.0075 * a; Q.at.iCol[k + 3] = 220 * a; } Q.sent(); }
    const T = chan.attributes.iPos.array; for (let i = 0; i < NX * NZ; i++) T[4 * i + 3] = 1 + 0.45 * la; chan.attributes.iPos.needsUpdate = true; cm.material.uniforms.uEmi.value.set(0.05 * la, 0.10 * la, 0.12 * la);
    for (let i = 0; i < 24; i++) { const way = i % 2 ? 1 : -1, a = (i >> 1) / 12 * Math.PI, x = way * (0.35 + 2.0 * wv), k = 4 * i; G.at.iPos[k] = x; G.at.iPos[k + 1] = -RF + (RF + 0.02) * Math.sin(a); G.at.iPos[k + 2] = (RF + 0.02) * Math.cos(a); G.at.iPos[k + 3] = 0.26; G.at.iCol[k + 3] = 150 * s01(wv * 8) * (1 - s01((wv - 0.8) * 5)); } G.sent();
  }
  return Object.assign(set, {
    params: { gap_open: 0, gap_let: 0, gap_land: 0, gap_wave: 0 }, mood: { top: '#0b1a18', low: '#060c0c', pool: '#1f4a45', size: 0.85, up: 0.06 }, update,
    cam: { default: view(16, 14, 3.4, [0, 0.12, 0]), whole: E.view, cut: view(8, 10, 2.6, [0, 0.14, 0]), close: view(4, 6, 1.7, [0.02, 0.05, 0]), along: J.fibre.view },
    anchors: { cleft: w([0.1, 0.03, 0.2]), fibre: J.fibre.at, bubbles: w([-0.18, 0.24, 0.12]), channels: w([0.24, -0.02, 0.2]) },
    labels: [{ text: () => [T('lbl.bubbles'), ''], at: 'bubbles', alpha: S => s01(3 * S.gap_open - 2) * (1 - s01(6 * S.gap_let - 1)) }, { text: () => [T('lbl.messenger'), ''], at: 'cleft', alpha: S => s01(6 * S.gap_let - 1) * (1 - s01(4 * S.gap_let - 3)) }, { text: () => [T('lbl.channels'), ''], at: 'channels', alpha: S => S.gap_land * (1 - s01(3 * S.gap_wave)), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('ctl.gap.default')], ['cut', T('ctl.gap.cut')], ['close', T('ctl.gap.close')], ['along', T('ctl.gap.along')]] }, { key: 'signal', label: T('ctl.cord.signal'), options: [['on', T('ctl.on')], ['off', T('ctl.off')]] }],
    explore(c) { const p = c.t % 9, on = c.signal === 'on'; return { gap_open: c.view === 'default' || c.view === 'along' ? 0 : 1, gap_let: on ? clamp((p - 0.8) / 4.5, 0, 1) * (p < 8.5 ? 1 : 0) : 0, gap_land: on ? s01((p - 3.4) / 0.8) * (1 - s01((p - 7) / 1)) : 0, gap_wave: on ? clamp((p - 4.2) / 3, 0, 1) * (p < 8.5 ? 1 : 0) : 0 }; },
  });
};
SETS.gap.fit = { cut: [0, 0, 0.12, 0, 0, 0] };
SETS.gap.narrow = { cut: 1.2 };
