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
  const T = [[7.3, '#ffe9d0', '#3a5a9c', '#1a2440'], [6.4, '#ffe2bf', '#5c7fb8', '#3c4450'], [6.0, '#ffdfb8', '#6688bc', '#4a5250'], [5.0, '#ffdcb0', '#6d8fc0', '#54584c'], [4.0, '#ffd8a8', '#7494c4', '#5e5c46']];
  // (what lies behind: seen from 1,000 km up it is black, from 100 km nearly; blue only once one is in the air. [Z, low, overhead])
  const S = [[6.0, '#04070f', '#03060d'], [5.6, '#070d1c', '#03060d'], [5.2, '#1b2d4e', '#070d1f'], [4.8, '#5a789c', '#102448'], [4.6, '#8199b4', '#1d3b70'], [4.0, '#b3b6b8', '#38649f'], [3.6, '#c1b2a3', '#4a7cba']];
  // (rows of its own where the sky changes faster than the giver's have it)
  { const mid = (a, b, Z) => { const k = (a.Z - Z) / (a.Z - b.Z), n = (p, q) => p + (q - p) * k, c = (p, q) => '#' + new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(), two = (p, q) => p.map((v, i) => (typeof v === 'number' ? n(v, q[i]) : c(v, q[i]))), o = { Z }; for (const j in a) if (j !== 'Z') o[j] = typeof a[j] === 'number' ? n(a[j], b[j]) : typeof a[j] === 'string' ? c(a[j], b[j]) : two(a[j], b[j]); return o; };
    rows = rows.slice(); for (const Z of [5.1, 4.85, 4.2]) { const i = rows.findIndex(m => m.Z < Z); rows.splice(i, 0, mid(rows[i - 1], rows[i], Z)); } }
  const behind = (Z, j) => { if (Z >= S[0][0]) return S[0][j]; let i = 0; while (i < S.length - 2 && Z < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; return '#' + new THREE.Color(a[j]).lerp(new THREE.Color(b[j]), Math.min(1, (a[0] - Z) / (a[0] - b[0]))).getHexString(); };
  return rows.map(m => {
    if (m.Z < .4) return m; const r = Object.assign({}, m, { key: m.key.slice() }); r.key[2] = OUTSIDE.SUN[0]; r.key[3] = OUTSIDE.SUN[1]; if (m.Z >= 3.6) { r.med = behind(m.Z, 1); r.top = behind(m.Z, 2); }
    if (m.Z >= 4) { let i = 0; while (i < T.length - 2 && m.Z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = Math.max(0, Math.min(1, (a[0] - m.Z) / (a[0] - b[0]))), mix = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(); r.key[0] = '#' + mix(a[1], b[1]); r.fill = ['#' + mix(a[2], b[2]), m.fill[1]]; r.bounce = ['#' + mix(a[3], b[3]), m.bounce[1]]; }
    return r;
  });
}
const VIENNA = (() => {
  const LEVELS = ['globe', 'region', 'city', 'park', 'picnic'], K = diveKit(makeKit(THREE)), S = {}, root = new THREE.Group(), sets = {};
  root.name = 'vienna';
  // (every level of the chain is made, which is cheap: where the spot lies in each is worked out through them all; only ours are ever built or shown)
  for (const k of DIVE_CHAIN) { const s = sets[k] = SETS[k](K); s.uA.value = 1; s.group.visible = false; if (LEVELS.includes(k)) root.add(s.group); }
  diveSetup(K, sets, root);
  const files = [...new Set(['places'].concat(LEVELS.flatMap(k => sets[k].files || [])))];
  let step = 0;
  function* work() {
    while (!D3.prep()) yield;
    diveGround(); yield;
    for (const k of LEVELS) { const s = sets[k]; if (s.build) { const b = s.build(K, DIVE.F[k]); if (b && b.next) yield* b; else if (b === true) while (s.build(K, DIVE.F[k]) === true) yield; } s.stood = true; yield* diveLean(s.group, s.mats); }
  }
  let run = null, got = null;
  function build(ms = 4) { run = run || work(); const t0 = performance.now(); do { if (run.next().done) { step = 1; return true; } } while (performance.now() - t0 < ms); return false; }

  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), GROUND = -.05;   // (the meadow lies 5 cm under the hall's floor)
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
