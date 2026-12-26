// The wing `vienna`: the Earth, the region, the city and the park of All the way in 3 (packages/dive3/src/sets, unchanged), as the
// full body explorer sees them. This text runs at the end of that story's own program, in its scope (bundle.mjs), so every name
// of its sets is here: DIVE, D3, PL, FORMS, EARTH, SETS. What is ours: which levels stand, one pose for all of them that may leave the
// spot they were made round, and the light told how far the view has turned.
//   VIENNA.root, .K                the group all of it hangs in; its kit
//   VIENNA.load(ms) -> true        its files, from the giver's own folder (fetched at the first call), read a slice a call
//   VIENNA.build(ms) -> true       everything built, a slice a call
//   VIENNA.put(P, t, o)            this frame: P the trunk's pose (outside.js), o: { cam: the camera's place in view units (a headset: the seat's), linear, near, far }
//   VIENNA.counts()                what is drawn, by level
// The light of the whole way down: one evening, its sun at one place in the sky (OUTSIDE.SUN), of one colour. dive3's own goes from a red sun on the horizon, over
// the plain, to a golden one over the park (D3_MOOD, sets/look.js); there the zoom is a film's, here somebody goes up and down it at will. [Z, sun, sky's light, ground's]
function viennaMood(rows) {
  const T = [[7.3, '#ffe9d0', '#3a5a9c', '#1a2440'], [6.4, '#ffe2bf', '#5c7fb8', '#3c4450'], [6.0, '#ffdcb2', '#6688bc', '#4a5250'], [5.0, '#ffd6a8', '#6d8fc4', '#54584c'], [4.0, '#ffd09c', '#7492c8', '#5e5c46']];
  // (what lies behind: seen from 1,000 km up it is black, from 100 km nearly; blue only once one is in the air. [Z, low, overhead])
  const S = [[6.0, '#04070f', '#03060d'], [5.6, '#070d1c', '#03060d'], [5.2, '#1b2d4e', '#070d1f'], [4.8, '#5f7690', '#102448'], [4.6, '#8799ae', '#1d3b70'], [4.0, '#aab4c0', '#345890'], [3.6, '#c6bfae', '#466ea6'], [2.6, '#d8c4a5', '#5088b6'], [.4, '#ddc8a7', '#588eb8']];
  // (rows of its own where the sky changes faster than the giver's have it)
  { const mid = (a, b, Z) => { const k = (a.Z - Z) / (a.Z - b.Z), n = (p, q) => p + (q - p) * k, c = (p, q) => '#' + new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(), two = (p, q) => p.map((v, i) => (typeof v === 'number' ? n(v, q[i]) : c(v, q[i]))), o = { Z }; for (const j in a) if (j !== 'Z') o[j] = typeof a[j] === 'number' ? n(a[j], b[j]) : typeof a[j] === 'string' ? c(a[j], b[j]) : two(a[j], b[j]); return o; };
    rows = rows.slice(); for (const Z of [5.1, 4.85, 4.2]) { const i = rows.findIndex(m => m.Z < Z); rows.splice(i, 0, mid(rows[i - 1], rows[i], Z)); } }
  const behind = (Z, j) => { if (Z >= S[0][0]) return S[0][j]; let i = 0; while (i < S.length - 2 && Z < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; return '#' + new THREE.Color(a[j]).lerp(new THREE.Color(b[j]), Math.min(1, (a[0] - Z) / (a[0] - b[0]))).getHexString(); };
  return rows.map(m => {
    if (m.Z < .4) return m; const r = Object.assign({}, m, { key: m.key.slice() }); r.key[2] = OUTSIDE.SUN[0]; r.key[3] = OUTSIDE.SUN[1]; { r.med = behind(m.Z, 1); r.top = behind(m.Z, 2); if (m.Z < 4) r.key[0] = '#ffcc94'; }
    if (m.Z >= 4) { let i = 0; while (i < T.length - 2 && m.Z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = Math.max(0, Math.min(1, (a[0] - m.Z) / (a[0] - b[0]))), mix = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(); r.key[0] = '#' + mix(a[1], b[1]); r.fill = ['#' + mix(a[2], b[2]), m.fill[1]]; r.bounce = ['#' + mix(a[3], b[3]), m.bounce[1]]; }
    return r;
  });
}
// the red trees of a crowd, their red taken down (once)
function viennaCopper(c) { const t = c.tint; if (!t || c.plum) return c; c.plum = true; for (let i = 0; i < c.n; i++) { const r = t[4 * i], g = t[4 * i + 1]; if (r > 1.3 * g) { t[4 * i] = r * .56; t[4 * i + 1] = g * .84; t[4 * i + 2] *= .72; } } return c; }
// a mesh of the park's people without the groups that lay where the house is and round it: each group whole (its corners are its own, so a group is what hangs together). from: where its
// index begins another part, kept right in userData.whole
function viennaClear(geo, from = 0) {
  const I = geo.index.array, A = geo.attributes.position, b = geo.userData.box, n = A.count, at = (i, k) => (b ? b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k] : A.array[A.itemSize * i + k]);
  // (corners in one place are one: a body is made of patches; the squares of a metre and a half they stand in, joined where they touch, are a group)
  const Q = 1.5, G = new Map(), key = i => Math.floor(at(i, 0) / Q) * 4096 + Math.floor(at(i, 2) / Q), near = i => { const d = OUTSIDE.clear(at(i, 0), at(i, 2)); return d < OUTSIDE.CLEAR + 9 && d > OUTSIDE.CLEAR - 9; };
  for (let i = 0; i < n; i++) if (near(i)) { const k = key(i), d = OUTSIDE.clear(at(i, 0), at(i, 2)), g = G.get(k); if (g === undefined || d < g) G.set(k, d); }
  for (let r = 0; r < 4; r++) for (const [k, d] of [...G]) for (const o of [-4097, -4096, -4095, -1, 1, 4095, 4096, 4097]) { const g = G.get(k + o); if (g !== undefined && g > d) G.set(k + o, d); }
  const J = []; let whole = 0; for (let i = 0; i < I.length; i += 3) { if (i === from) whole = J.length; const g = near(I[i]) ? G.get(key(I[i])) : OUTSIDE.clear(at(I[i], 0), at(I[i], 2)); if (g >= OUTSIDE.CLEAR) J.push(I[i], I[i + 1], I[i + 2]); }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(Uint32Array.from(J), 1)); g.userData = Object.assign({}, geo.userData, { tris: J.length / 3, whole }); g.boundingSphere = geo.boundingSphere; g.name = geo.name; return g;
}
const VIENNA = (() => {
  const LEVELS = ['globe', 'region', 'city', 'park'], K = diveKit(makeKit(THREE)), S = {}, root = new THREE.Group(), sets = {};
  root.name = 'vienna';
  // (every level of the chain is made, which is cheap: where the spot lies in each is worked out through them all; only ours are ever built or shown)
  for (const k of DIVE_CHAIN) { const s = sets[k] = SETS[k](K); s.uA.value = 1; s.group.visible = false; if (LEVELS.includes(k)) root.add(s.group); }
  diveSetup(K, sets, root);
  const files = [...new Set(['places', 'meadow', 'weather', 'clear'].concat(LEVELS.flatMap(k => sets[k].files || [])))];
  let step = 0;
  function* work() {
    while (!D3.prep()) yield;
    diveGround(); yield;
    for (const k of LEVELS) { const s = sets[k]; if (s.build) { const b = s.build(K, DIVE.F[k]); if (b && b.next) yield* b; else if (b === true) while (s.build(K, DIVE.F[k]) === true) yield; } s.stood = true; yield* diveLean(s.group, s.mats); }
  }
  let run = null, got = null;
  function build(ms = 4) { run = run || work(); const t0 = performance.now(); do { if (run.next().done) { step = 1; return true; } } while (performance.now() - t0 < ms); return false; }

  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), GROUND = -.15;   // (the meadow lies a step under the hall's floor)
  function put(P, t, o = {}) {
    const Z = P.D, xr = !!P.xr, U = D3.u, G = DIVE.light, e = G.eye, unit = Math.pow(10, Z) / 2, s = unit / P.w;   // (unit: metres a unit of dive3's; s: view units a unit of it)
    DIVE.z = S.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && o.ar);
    root.scale.setScalar(s); root.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]).multiply(q0.setFromAxisAngle(UP, OUTSIDE.HEAD * Math.PI / 180));
    // (the ground under the spot stands where the hall says; what is looked at may be elsewhere)
    v0.set(-P.f[0], GROUND - diveFoot() - P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(q1.set(P.q[0], P.q[1], P.q[2], P.q[3])); root.position.copy(v0); root.updateMatrixWorld(true);
    U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
    v0.set(o.cam[0], o.cam[1], o.cam[2]); if (root.parent) root.parent.localToWorld(v0); v0.applyMatrix4(U.uCI.value); e[0] = e.x = v0.x; e[1] = e.y = v0.y; e[2] = e.z = v0.z;
    DIVE.az = G.az = xr ? 0 : P.az; G.xr = xr; G.ar = DIVE.ar; G.linear = !!o.linear; G.near = (o.near || .05) / s; G.far = (o.far || 50) / s;
    D3.apply(Z, t, G); if (DIVE.bg) DIVE.bg.visible = !DIVE.ar;
    for (const k of LEVELS) { const l = sets[k], i = DIVE_CHAIN.indexOf(k), sc = Math.pow(10, l.L - Z), on = diveOn(i, Z); l.group.visible = on; l.group.scale.setScalar(sc); l.f = sc; if (l.mats) divePx(l, sc * s); if (on) l.update(S, t); }
  }
  const counts = Z => Object.fromEntries(LEVELS.filter(k => sets[k].group.visible && sets[k].counts).map(k => { const c = sets[k].counts(Z); return [k, [c.draws, Math.round(c.tris)]]; }));
  return { K, root, sets, files, load: (ms = 10) => (got = got || FORMS.load(files))(ms), build, put, counts, get built() { return !!step; }, D3, DIVE, PL, FORMS, EARTH };
})();
