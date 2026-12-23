// A STAND-IN (src/README.md, "Stand-ins"): one motor of the muscle on its thin thread, then all the others at work, then the threads run together into stripes. Its params, views,
// anchors and hand-overs are final; everything drawn is rough, to be made anew.
SETS.head = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('head'), M = MUSCLE_DATA, J = M.join, TH = J.thread, ST = J.stripes, fx = FX.of(set), root = new THREE.Group(); set.group.add(root);
  const pill = (r, l, k = 6, m = 12, n = 1) => { const p = []; for (let i = 0; i <= k; i++) { const a = -Math.PI / 2 * (1 - i / k); p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), -l / 2 + r * Math.sin(a))); } for (let i = 1; i < n; i++) p.push(new THREE.Vector2(r, l * (i / n - 0.5))); for (let i = 0; i <= k; i++) { const a = Math.PI / 2 * i / k; p.push(new THREE.Vector2(Math.max(1e-5, r * Math.cos(a)), l / 2 + r * Math.sin(a))); } return new THREE.LatheGeometry(p, m); };   // (a rod with round ends: three.js r128, the app's other copy, has no capsule of its own)
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))), add = (g, o, to) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); m.frustumCulled = false; (to || root).add(m); return m; };
  const TY = TH.at[1], KY = -0.52, STEP_ = 0.20;
  // ---- the thin thread: two strands of round proteins, turned about each other; the thick one below
  const NA = 80, A = FX.beads(set, NA, { rough: 0.5, wrap: 0.25 }); root.add(A); for (let i = 0; i < NA; i++) A.at.iCol.set([...sq(i % 2 ? '#cfc4b4' : '#b9ad9c'), 0], 4 * i);
  const kg = new THREE.CylinderGeometry(0.10, 0.10, 2.4, 24, 1); kg.rotateZ(Math.PI / 2); const thick = add(kg, { col: '#8f2f2c', rough: 0.5, grain: { tile: 5, scale: 6, bump: 0.5 } }); thick.position.y = KY;
  // ---- the motors: a neck and a round head each; the first is the one we watch
  const NH = 9, NK = add(FX.inst((() => { const g = pill(0.034, 0.40, 6, 12); g.translate(0, 0.2, 0); return g; })(), NH), { col: '#c4584c', rough: 0.5, grain: { tile: 5, scale: 5, bump: 0.6 } }), HD = add(FX.inst((() => { const g = new THREE.SphereGeometry(0.115, 24, 18); g.scale(0.82, 1.15, 0.82); return g; })(), NH), { col: '#e08a72', rough: 0.55, wrap: 0.2, grain: { tile: 5, scale: 5, bump: 0.7 } });
  const BASE = [[0, 0.09, 0]]; for (let i = 1; i < NH; i++) BASE.push([(i % 2 ? 1 : -1) * 0.27 * Math.ceil(i / 2), 0.05 + 0.03 * Math.sin(i * 3), i % 3 === 0 ? -0.09 : 0.05]);
  // ---- the many, far off: the threads of a whole stripe-field, side by side along x in a round bundle (J.stripes: its radius, the stripes' pitch): it is what heart's first cell is made of
  const NT = 90, bg = new THREE.CylinderGeometry(0.0125, 0.0125, 2 * ST.half, 6, 40); { const P = bg.attributes.position, c = [], a = FX.lin('#9a302b'), b = FX.lin('#e0a08c'); for (let i = 0; i < P.count; i++) { const q = s01((0.5 + 0.5 * Math.cos(2 * Math.PI * P.getY(i) / ST.pitch)) * 1.4 - 0.2); c.push(...a.map((v, j) => lerp(b[j], v, q))); } bg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); bg.rotateZ(Math.PI / 2); }
  const F = add(FX.inst(bg, NT), { rough: 0.5 }, set.group), FP = F.geometry.attributes.iPos.array; for (let i = 0; i < NT; i++) { const r = ST.r * 0.96 * Math.sqrt((i + 0.5) / NT), a = i * 2.39996; FP.set([ST.at[0], ST.at[1] + r * Math.cos(a), ST.at[2] + r * Math.sin(a), 1], 4 * i); }
  const HEAD = [0, 0, 0], _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1);
  // one motor at phase p of its cycle: how far its head stands along the thread (x), how high it holds on (1) or hangs (0), how its neck leans
  function put(i, turns, show) {
    const p = turns - Math.floor(turns), grip = p < 0.45 ? 1 : p < 0.55 ? 1 - s01((p - 0.45) / 0.1) : p > 0.9 ? s01((p - 0.9) / 0.1) : 0, swing = p < 0.25 ? 0 : p < 0.45 ? s01((p - 0.25) / 0.2) : p < 0.65 ? 1 : 1 - s01((p - 0.65) / 0.3), lean = lerp(0.38, -0.38, swing);
    const b = BASE[i], up = b[1] < 0 ? -1 : 1, x = b[0], y = KY + 0.02 + 0.09 * up, s = show, k = 4 * i, rise = lerp(0.40, 0.50, grip); _q.setFromAxisAngle(_z, lean * 0.9); const N = NK.geometry.attributes, H = HD.geometry.attributes;
    N.iPos.array[k] = x; N.iPos.array[k + 1] = y; N.iPos.array[k + 2] = b[2]; N.iPos.array[k + 3] = s; N.iQuat.array[k] = 0; N.iQuat.array[k + 1] = 0; N.iQuat.array[k + 2] = _q.z; N.iQuat.array[k + 3] = _q.w;
    const hx = x - Math.sin(lean * 0.9) * rise, hy = y + Math.cos(lean * 0.9) * rise; H.iPos.array[k] = hx; H.iPos.array[k + 1] = hy + 0.05; H.iPos.array[k + 2] = b[2]; H.iPos.array[k + 3] = s; H.iQuat.array[k + 2] = _q.z * 0.4; H.iQuat.array[k + 3] = Math.sqrt(1 - _q.z * _q.z * 0.16);
    if (!i) { HEAD[0] = hx; HEAD[1] = hy; HEAD[2] = b[2] + 0.1; }
  }
  // (the thin thread is moved by the one we watch: only while it holds and swings)
  const drawn = turns => { const n = Math.floor(turns), p = turns - n; return (n + s01((p - 0.25) / 0.2)) * STEP_; };
  function update(S, t) {
    const all = S.head_all, back = s01(all), tr = S.head_turns; root.scale.setScalar(Math.exp(lerp(0, Math.log(0.16), back))); root.visible = all < 0.995; F.visible = all > 0.3; if (F.visible) { const w = s01((all - 0.3) / 0.6); F.scale.set(1, lerp(2.6, 1, w), lerp(2.6, 1, w)); }
    fx.gain(1 - 0.25 * back, 1 - 0.2 * back);
    const off = drawn(tr) % 0.24; for (let i = 0; i < NA; i++) { const k = 4 * i, x = (i / NA - 0.5) * 2.4 + off, a = i * Math.PI * 1.077 + 0; A.at.iPos[k] = x; A.at.iPos[k + 1] = TY + 0.036 * Math.cos(a) + 0.002 * Math.sin(t * 7 + i); A.at.iPos[k + 2] = 0.036 * Math.sin(a); A.at.iPos[k + 3] = 0.046; } A.sent();
    for (let i = 0; i < NH; i++) put(i, i ? tr * 0.83 + i * 0.371 + 0.4 : tr, i ? s01(all * 12) : 1); for (const m of [NK, HD]) { m.geometry.attributes.iPos.needsUpdate = m.geometry.attributes.iQuat.needsUpdate = true; }
  }
  return Object.assign(set, {
    params: { head_turns: 0, head_all: 0 }, mood: { top: '#0c1420', low: '#070a10', pool: '#22405c', size: 0.85, up: 0.06 }, update,
    cam: { default: TH.view, one: TH.view, near: [-12, 6, 2.1, 0, 0.0, 0], many: [10, 10, 2.7, 0, 0, 0], back: ST.view },
    anchors: { head: () => HEAD, thin: [0.62, TY + 0.06, 0], thick: [-0.7, KY - 0.1, 0.1] },
    labels: [{ text: () => [T('lbl.head'), ''], at: 'head', alpha: S => 1 - s01(5 * S.head_all) }, { text: () => [T('lbl.thin'), ''], at: 'thin', alpha: S => 1 - s01(5 * S.head_all), minor: true }, { text: () => [T('lbl.thick'), ''], at: 'thick', alpha: S => 1 - s01(5 * S.head_all), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['one', T('ctl.head.one')], ['near', T('ctl.head.near')], ['back', T('ctl.head.back')]] }, { key: 'pace', label: T('ctl.head.pace'), options: [['slow', T('ctl.head.slow')], ['quick', T('ctl.head.quick')], ['still', T('ctl.head.still')]] }],
    explore(c) { return { head_turns: c.pace === 'still' ? 0.1 : c.t * (c.pace === 'quick' ? 0.8 : 0.22), head_all: c.view === 'back' ? 1 : 0 }; },
  });
};
