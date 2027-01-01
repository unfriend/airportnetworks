// The wing `vienna`: the Earth, the region, the city and the park of All the way in 3 (packages/dive3/src/sets, unchanged), as the
// full body explorer sees them. This text runs at the end of that story's own program, in its scope (vienna.mjs, outer.mjs), so every name
// of its sets is here: DIVE, D3, PL, FORMS, EARTH, SETS. What is ours: which levels stand, one pose for all of them that may leave the
// spot they were made round, and the light told how far the view has turned.
//   VIENNA.root, .K                the group all of it hangs in; its kit
//   VIENNA.order, .S, .on, .SETS, .drive(V), .dispose()   what the story drives (src/SPEC.md, section 9.3)
//   VIENNA.put(P, t, o)            this frame: P the trunk's pose (outside.js), o: { cam: the camera's place in view units (a headset: the seat's), linear, near, far }
//   VIENNA.counts()                what is drawn, by level
// The light of the whole way down: one evening, its sun at one place in the sky (OUTSIDE.SUN), of one colour. dive3's own goes from a red sun on the horizon, over
// the plain, to a golden one over the park (D3_MOOD, sets/look.js); there the zoom is a film's, here somebody goes up and down it at will. [Z, sun, sky's light, ground's]
function viennaMood(rows) {
  const T = [[7.3, '#ffe9d0', '#3a5a9c', '#1a2440'], [6.4, '#ffe2bf', '#5c7fb8', '#3c4450'], [6.0, '#ffdcb2', '#6688bc', '#4a5250'], [5.0, '#ffd6a8', '#6d8fc4', '#54584c'], [4.0, '#ffd09c', '#7492c8', '#5e5c46']];
  // (what lies behind: seen from 1,000 km up it is black, from 100 km nearly; blue only once one is in the air. [Z, low, overhead])
  // (and it is evening all the way: the rim over the skyline is warm from the first, and only grows wider and lighter as one comes down; never a noon's blue)
  const S = [[6.32, '#010101', '#010101'], [5.85, '#04070f', '#03060d'], [5.6, '#070c17', '#03060d'], [5.2, '#111b30', '#060d1e'], [4.8, '#3a4c6c', '#0f2243'], [4.6, '#5f6d8a', '#1a3664'], [4.15, '#9296a2', '#2c5387'], [3.7, '#ada5a6', '#3b699a'], [2.6, '#bcaea8', '#4680b2'], [.4, '#c6b5aa', '#5088b8']];
  // (rows of its own where the sky changes faster than the giver's have it)
  { const mid = (a, b, Z) => { const k = (a.Z - Z) / (a.Z - b.Z), n = (p, q) => p + (q - p) * k, c = (p, q) => '#' + new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(), two = (p, q) => p.map((v, i) => (typeof v === 'number' ? n(v, q[i]) : c(v, q[i]))), o = { Z }; for (const j in a) if (j !== 'Z') o[j] = typeof a[j] === 'number' ? n(a[j], b[j]) : typeof a[j] === 'string' ? c(a[j], b[j]) : two(a[j], b[j]); return o; };
    rows = rows.slice(); for (const Z of [6.32, 5.85, 5.1, 4.85, 4.2]) { const i = rows.findIndex(m => m.Z < Z); rows.splice(i, 0, mid(rows[i - 1], rows[i], Z)); } }
  const behind = (Z, j) => { if (Z >= S[0][0]) return S[0][j]; let i = 0; while (i < S.length - 2 && Z < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; return '#' + new THREE.Color(a[j]).lerp(new THREE.Color(b[j]), Math.min(1, (a[0] - Z) / (a[0] - b[0]))).getHexString(); };
  return rows.map(m => {
    if (m.Z < .4) return m; const r = Object.assign({}, m, { key: m.key.slice() }); r.key[2] = OUTSIDE.SUN[0]; r.key[3] = OUTSIDE.SUN[1]; { r.med = behind(m.Z, 1); r.top = behind(m.Z, 2); if (m.Z < 4) r.key[0] = '#ffcc94'; if (m.Z === 2.6) r.exp = .68; }   // (over the park the giver's film is darkest, between two brighter places: here one goes up and down through it)
    if (m.Z >= 4) { let i = 0; while (i < T.length - 2 && m.Z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], k = Math.max(0, Math.min(1, (a[0] - m.Z) / (a[0] - b[0]))), mix = (p, q) => new THREE.Color(p).lerp(new THREE.Color(q), k).getHexString(); r.key[0] = '#' + mix(a[1], b[1]); r.fill = ['#' + mix(a[2], b[2]), m.fill[1]]; r.bounce = ['#' + mix(a[3], b[3]), m.bounce[1]]; }
    return r;
  });
}
// whether a place of the park, metres east and north of the spot, lies in one of the blocks that stand between it and the town (src/models/town-plan.mjs, put into this text by outer.mjs), or five metres from one
function viennaFill(e, n) { if (e > -60 || n < -420 || n > 570) return false;
  for (const P of VIENNA_FILL) { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const p = P[a], q = P[b], x = q[0] - p[0], y = q[1] - p[1], t = Math.max(0, Math.min(1, ((e - p[0]) * x + (n - p[1]) * y) / (x * x + y * y))); if (Math.hypot(e - p[0] - t * x, n - p[1] - t * y) < 5) return true; if ((p[1] > n) !== (q[1] > n) && e < x * (n - p[1]) / y + p[0]) s = !s; } if (s) return true; } return false; }
// the red trees of a crowd, their red taken down (once)
// (and a tree of the giver's that has one of ours in the round about it, grove.mjs, is a fifth smaller than that: two of one size in one place shone through one another. Its picture goes altogether: viennaCards)
let viennaOurs = null;
// (the town's own trees among those of the park: the same pictures of trees, two triangles or four each, chestnuts and limes, a darker green; they go when the town's houses do. The list lies in the order in which its trees
// go, park.js: all of these go at once, so they are put in in one piece)
function* viennaTown(c) {
  const L = yield* TOWN.trees(); TOWN.drop(); const n = L.length, GO = 1.25, h = (a, b) => { const s = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return s - Math.floor(s); }; let at = 0; while (at < c.n && c.win[2 * at + 1] < GO) at++; yield;
  const put = { pos: 4, quat: 4, tint: 4, win: 2 }; for (const k in put) { const w = put[k], a = new Float32Array(w * (c.n + n)), q = c[k] instanceof Float32Array ? 1 : k === 'tint' ? 255 : 32767; for (let i = 0; i < w * at; i++) a[i] = c[k][i] / q; yield; for (let i = w * at; i < w * c.n; i++) a[i + w * n] = c[k][i] / q; put[k] = a; yield; }
  for (let i = 0; i < n; i++) { if (i % 64 === 63) yield; const [e, m, H] = L[i], j = at + i, lime = h(e, m) > .55, s = H / 17.5, tone = .88 + .24 * h(m, e); put.pos.set([e, PL.ground(e, m) + (lime ? 9.8 : 8.7) * s, -m, (lime ? 21.5 : 20) * s], 4 * j); put.quat.set([.1 * h(e, 3) - .05, lime ? .25 : h(m, 5) > .5 ? .125 : 0, .1 * h(e, 7), h(e, 9) > .5 ? 1 : -1], 4 * j); put.tint.set([.262 * tone, .338 * tone, .148 * tone, 1], 4 * j);   // (the file's tints are roots)
    put.win.set([3.34 - .3 * h(m, 11), GO], 2 * j); }
  Object.assign(c, put); c.n += n;
}
function* viennaCopper(c, name = '') { if (!c.plum && name === 'park.wood.cards') yield* viennaTown(c); const t = c.tint; if (!t || c.plum) return c; c.plum = true;
  if (name.startsWith('park.wood.') && name !== 'park.wood.cards') { if (!viennaOurs) { viennaOurs = new Set(); for (const k of 'abc') if (FORMS.has('crowd', 'grove.at.' + k)) { const g = FORMS.crowd('grove.at.' + k); for (let i = 0; i < g.n; i++) { if (i % 1024 === 1023) yield; viennaOurs.add(g.pos[4 * i] + ',' + g.pos[4 * i + 2]); } } }
    for (let i = 0; i < c.n; i++) { if (i % 1024 === 1023) yield; if (viennaOurs.has(c.pos[4 * i] + ',' + c.pos[4 * i + 2])) { c.pos[4 * i + 3] *= .8; } } }
  // (its white poplars, two in every wood of green, looked frosted in the evening: greener)
  if (name === 'park.wood.cards') for (let i = 0; i < c.n; i++) { if (i % 1024 === 1023) yield; if (Math.round(8 * c.quat[4 * i + 1] / (c.quat instanceof Float32Array ? 1 : 32767)) === 3) { t[4 * i] *= .74; t[4 * i + 1] *= .82; t[4 * i + 2] *= .52; } }
  for (let i = 0; i < c.n; i++) { if (i % 1024 === 1023) yield; const r = t[4 * i], g = t[4 * i + 1]; if (r > 1.3 * g) { t[4 * i] = r * .52; t[4 * i + 1] = g * .92; t[4 * i + 2] *= .78; }
  // (and no two trees are of one green: lighter and darker, warmer and cooler, by where each stands, so that a tree in the round and its picture are of the same)
    else { const x = c.pos[4 * i], z = c.pos[4 * i + 2], k = .78 + .38 * (.5 + .5 * Math.sin(1.7 * x + 2.3 * Math.sin(1.1 * z))), w = .5 * Math.sin(1.3 * z + 1.9 * Math.sin(.9 * x + 2)), most = t instanceof Float32Array ? 9 : 255; t[4 * i] = Math.min(most, r * k * (1 + .26 * Math.min(.18, w)), g * k * .93);   /* (August: a warm green, never mustard) */ t[4 * i + 1] = Math.min(most, g * k); t[4 * i + 2] = Math.min(most, t[4 * i + 2] * k * (1 - .34 * w)); } } return c; }
// a mesh of the park's people without the groups that lay where the house is and round it: each group whole (its corners are its own, so a group is what hangs together). from: where its
// index begins another part, kept right in userData.whole
// Who walks on dive3's paths walks on ours: [where they are there, metres east and north; how far they turn, degrees; where they go to, in the hall's frame]. Two and two, one alone, and the bicycle
const VIENNA_WALK = [[27.5, -15.2, -24, 38, -1.5], [47, -27.5, -4, 50.5, -13.4], [104, 96, 7, -39, 32.4], [3.45, 2.25, 0, -37.4, 28.6]];
function* viennaWalk(A, b) {
  const P = new THREE.BufferAttribute(A.array.slice(), A.itemSize, A.normalized), a = P.array, w = A.itemSize, q = A.normalized ? 65535 : 1, H = OUTSIDE.HEAD * Math.PI / 180, c = Math.cos(H), s = Math.sin(H), to = (v, k) => (b ? Math.round((v - b[0][k]) * q / b[1][k]) : v), at = (i, k) => (b ? b[0][k] + a[w * i + k] / q * b[1][k] : a[w * i + k]);
  for (let i = 0; i < A.count; i++) { if (i % 256 === 255) yield;
    for (const [e, n, turn, x, z] of VIENNA_WALK) { const u = at(i, 0) - e, v = at(i, 2) + n; if (u < -1.4 || u > 5.6 || Math.abs(v) > 1.6) continue;
      // (their shadows, flat on the grass, stay as the sun has them)
      const t = at(i, 1) > .035 ? turn * Math.PI / 180 : 0, C = Math.cos(t), S = Math.sin(t); a[w * i] = to(x * c - z * s + u * C - v * S, 0); a[w * i + 2] = to(x * s + z * c + u * S + v * C, 2); break; } }
  return P;
}
// The pictures of the trees that stand in the round next to a headset's seat (grove.mjs, near): each is put away while its tree is there and comes again when the seat has gone by. Both stood in one place, and where the round one
// leans a yellow board looked out of its leaves, as if two trees had grown into each other. win: [from, to] in Z, in the order they leave
function* viennaCards(name, all) {
  if (name !== 'park.wood.cards') return all; const at = new Map(), keep = [], mine = [], W = all.win;
  for (const k of ['a', 'b', 'c']) if (FORMS.has('crowd', 'grove.at.' + k)) { const g = FORMS.crowd('grove.at.' + k); for (let i = 0; i < g.n; i++) at.set(g.pos[4 * i] + ' ' + g.pos[4 * i + 2], [g.win[2 * i] - .24, g.win[2 * i + 1] + .12]); } if (!at.size) return all; yield;
  for (let i = 0; i < all.n; i++) { if (i % 1024 === 1023) yield; const w = at.get(all.pos[4 * i] + ' ' + all.pos[4 * i + 2]), a = W[2 * i], b = W[2 * i + 1]; if (!w || b >= w[0] || a <= w[1]) { keep.push([i, a, b]); continue; } if (a > w[0]) mine.push([i, a, w[0]]); if (w[1] > b) mine.push([i, w[1], b]); }
  mine.sort((p, q) => p[2] - q[2]); const n = keep.length + mine.length, c = { n }; for (const [k, w] of [['pos', 4], ['quat', 4], ['tint', 4], ['win', 2]]) c[k] = new all[k].constructor(w * n);
  for (let j = 0, x = 0, y = 0; j < n; j++) { if (j % 1024 === 1023) yield; const q = y >= mine.length || x < keep.length && keep[x][2] <= mine[y][2] ? keep[x++] : mine[y++], i = q[0]; for (const k of ['pos', 'quat', 'tint']) for (let e = 0; e < 4; e++) c[k][4 * j + e] = all[k][4 * i + e]; c.win[2 * j] = q[1]; c.win[2 * j + 1] = q[2]; }
  return c;
}
function* viennaClear(geo, from = 0) {   // (a piece at a time)
  const I = geo.index.array, b = geo.userData.box, A = yield* viennaWalk(geo.attributes.position, b), n = A.count, at = (i, k) => (b ? b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k] : A.array[A.itemSize * i + k]);
  // (corners in one place are one: a body is made of patches; the squares of a metre and a half they stand in, joined where they touch, are a group)
  const Q = 1.5, G = new Map(), key = i => Math.floor(at(i, 0) / Q) * 4096 + Math.floor(at(i, 2) / Q), near = i => { const d = OUTSIDE.clear(at(i, 0), at(i, 2)); return d < OUTSIDE.CLEAR + 9 && d > OUTSIDE.CLEAR - 9; };
  for (let i = 0; i < n; i++) { if (i % 1024 === 1023) yield; if (near(i)) { const k = key(i), d = OUTSIDE.clear(at(i, 0), at(i, 2)), g = G.get(k); if (g === undefined || d < g) G.set(k, d); } }
  for (let r = 0; r < 4; r++, yield) for (const [k, d] of [...G]) for (const o of [-4097, -4096, -4095, -1, 1, 4095, 4096, 4097]) { const g = G.get(k + o); if (g !== undefined && g > d) G.set(k + o, d); }
  const J = []; let whole = 0; for (let i = 0; i < I.length; i += 3) { if (i % 1536 === 1533) yield; if (i === from) whole = J.length; const g = near(I[i]) ? G.get(key(I[i])) : OUTSIDE.clear(at(I[i], 0), at(I[i], 2)); if (g >= OUTSIDE.CLEAR) J.push(I[i], I[i + 1], I[i + 2]); }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, k === 'position' ? A : geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(Uint32Array.from(J), 1)); g.userData = Object.assign({}, geo.userData, { tris: J.length / 3, whole }); g.boundingSphere = geo.boundingSphere; g.name = geo.name; return g;
}
const STORY_PX = K.U.uPx;
const VIENNA = (() => {
  const LEVELS = ['globe', 'region', 'city', 'park'], K = diveKit(makeKit(THREE)), S = { at: {} }, root = new THREE.Group(), sets = {};
  const API = { ahead: true };   // (ahead: the next level's files are asked for with this one's, and levels show in their pairs; off, each by itself, as test-outside.mjs has them)
  root.name = 'vienna';
  // (its frame as it is drawn, not as it stood when put() ran: the story may still move what it hangs in, and the air at the Earth's edge is laid by the eye in this frame)
  { const up = root.updateMatrixWorld; root.updateMatrixWorld = function (f) { up.call(root, f); D3.u.uRootW.value.copy(root.matrixWorld); D3.u.uCI.value.copy(root.matrixWorld).invert(); }; }
  // (every level of the chain has its place, for where the spot lies in each is worked out through them all; only ours are made)
  for (const k of DIVE_CHAIN) { const s = sets[k] = LEVELS.includes(k) ? SETS[k](K) : { L: ZL(DIVE_LKEY[k]), child: diveChild(k), group: new THREE.Group(), uA: { value: 1 } }; s.uA.value = 1; s.group.visible = false; if (LEVELS.includes(k)) root.add(s.group); }
  diveSetup(K, sets, root);
  const files = [...new Set(['places', 'outside_sh', 'meadow', 'town', 'grove', 'weather', 'clear', 'clouds', 'around'].concat(LEVELS.flatMap(k => sets[k].files || [])))];
  // ---- as the story has a wing (SPEC 9.3): each level's files, then the level a piece at a time
  const on = {}, up = {}, got = {}, give = {}, things = {}, FILES = Object.fromEntries(LEVELS.map(k => [k, [...new Set(['places', 'outside_sh', ...(k === 'park' ? ['meadow', 'town', 'grove', 'weather'] : k === 'city' ? ['earth', 'town', 'weather', 'clear', 'around'] : k === 'region' ? ['weather', 'clear', 'clouds', 'around'] : ['weather', 'clear']), ...(sets[k].files || [])])]]));
  for (const k of LEVELS) {
    S[k] = {}; on[k] = 0;
    give[k] = {
      // (the pictures and the grain are made in Workers; the next level's files are asked for as soon as this one's are in)
      prep: ms => { const grain = D3.prep(Math.min(ms, 3), true); if (!(got[k] = got[k] || FORMS.load(FILES[k]))(ms)) return false; const n = API.ahead && LEVELS.find(k => !got[k]); if (n) got[n] = FORMS.load(FILES[n]); return grain; },
      bits: function* () {
        if (!DIVE.bg) { D3.given(FORMS.table('sh.list'), FORMS.table('sh.of')); yield; diveGround(); yield; }   // (the programs' texts as shaders.mjs wrote them: worked out here they take a headset some fifty milliseconds each)
        if (!D3.u.uClouds.value && FORMS.has('tex', 'evening.sky')) { const t = FORMS.tex('evening.sky'); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; if ('colorSpace' in t) t.colorSpace = THREE.NoColorSpace; else t.encoding = THREE.LinearEncoding; t.needsUpdate = true; D3.u.uClouds.value = t; }
        // (its own clock is the story's: a level's build stops where the turn ends)
        const s = sets[k], go = f => { DIVE_TURN.end = TURN.end; return f(); }, b = s.build && go(() => s.build(K, DIVE.F[k])); if (b && b.next) while (!go(() => b.next()).done) yield; else if (b === true) do yield; while (go(() => s.build(K, DIVE.F[k])) === true);
        s.stood = true; yield* diveLean(s.group, s.mats); up[k] = true; const uA = { value: 0 }; return things[k] = { group: s.group, uA, prime: s.prime, labels: [], anchors: {}, mood: { top: '#8f9499', low: '#a9a8a4', pool: '#c9c6bf', size: 1.2 }, scene: 'world', stop: 1, setAlpha(a) { uA.value = a; if (!a) s.group.visible = false; }, update() {} };   // (the mood: the hall's own, whose light it stays)
      },
    };
  }

  // ---- the town's own network, while the switch is on (lines.js): made after the city, whose ground it lies on
  on.lines = 0; give.lines = { prep: ms => LINES.prep(ms), bits: function* () { yield* LINES.bits(); root.add(LINES.root); up.lines = true; const uA = { value: 0 }; return { group: LINES.root, uA, labels: [], anchors: {}, mood: { top: '#8f9499', low: '#a9a8a4', pool: '#c9c6bf', size: 1.2 }, scene: 'world', stop: 1, setAlpha(a) { uA.value = a; }, update() {} }; } };
  // (evening falls on the place while it is on show: all of it a good half darker and a little bluer, the sky too, so that the lines are the light in it)
  const DUSK = [.33, .39, .51];
  function town(P, V) { const S = V.nets, a = S && S.net_city > 0 ? S.net_dim * S.net_city / (S.net_city + S.net_vienna) : 0; D3.u.uNetD.value.set(1 - a * (1 - DUSK[0]), 1 - a * (1 - DUSK[1]), 1 - a * (1 - DUSK[2])); on.lines = up.lines && LINES.put(P, V, Math.pow(10, P.D) / 2, diveFoot()) ? 1 : 0; }

  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), GROUND = -.15;   // (the meadow lies a step under the hall's floor)
  function put(P, t, o = {}) {
    const Z = P.D, xr = !!P.xr, U = D3.u, G = DIVE.light, e = G.eye, unit = Math.pow(10, Z) / 2, s = unit / P.w;   // (unit: metres a unit of dive3's; s: view units a unit of it)
    DIVE.z = S.at.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && o.ar);
    root.scale.setScalar(s); root.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]).multiply(q0.setFromAxisAngle(UP, OUTSIDE.HEAD * Math.PI / 180));
    // (the ground under the spot stands where the hall says; what is looked at may be elsewhere)
    v0.set(-P.f[0], GROUND - diveFoot() - P.f[1], -P.f[2]).multiplyScalar(1 / P.w).applyQuaternion(q1.set(P.q[0], P.q[1], P.q[2], P.q[3])); root.position.copy(v0); root.updateMatrixWorld(true);
    U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
    v0.set(o.cam[0], o.cam[1], o.cam[2]); if (root.parent) root.parent.localToWorld(v0); v0.applyMatrix4(U.uCI.value); e[0] = e.x = v0.x; e[1] = e.y = v0.y; e[2] = e.z = v0.z;
    DIVE.az = G.az = xr ? 0 : P.az; G.xr = xr; G.ar = DIVE.ar; G.linear = !!o.linear; G.near = (o.near || .05) / s; G.far = (o.far || 50) / s;
    U.uRise.value = Math.min(1, Math.max(.28, 1 - e.y * unit / 11000));
    const first = P.lw > .5;
    { const k = Math.min(1, Math.max(0, (Z - 4.2) / .9)); U.uLimb.value.set(OUTSIDE.R / unit, first ? .0076 : -.0076, k * k * (3 - 2 * k) * P.swapc, DIVE.ar ? Math.min(1, Math.max(0, (P.lw - OUTSIDE.WHOLE) / .06)) * P.swapc : 0); }   // (the other Earth brings its own air: no more of ours than that one has given up)
    D3.apply(Z, t, G);
    if (DIVE.ar) { U.uMed.value.w = D3.out.uMed.value.w = D3.dim.med.w = 0; U.uEdge.value.x = 1; U.uEdge.value.y = 0; }   // (the giver lets far land fade into the room: through it one saw the wall as a black hill, and the wheel as a black wheel. Here it fades into its own air, as in front of a sky. In a real room all of it comes at once, behind the walls of the house that stands by then: OUTSIDE.WHOLE)
    // (what belongs together shows together: the Earth with the region, the city with its park, which leave room for each other; till those two stand the region is whole. But only what is asked for at this
    // height, vienna.mjs `widths`: low over the hall nobody has made the region and the Earth yet, and the park must not wait for them)
    const land = !API.ahead || (up.region && (up.globe || P.lw < 3)), town = !API.ahead || (up.park && (up.city || P.lw < .4)); REGION_CITY.alone(!town);
    let any = false;
    for (const k of LEVELS) { const l = sets[k], sc = Math.pow(10, l.L - Z), x = (k === 'globe' || k === 'region' ? land : town) && up[k] && P.w < 4e6 && P.lw > (DIVE.ar ? OUTSIDE.WHOLE : AWAY) && diveOn(DIVE_CHAIN.indexOf(k), Z); on[k] = x ? 1 : 0; l.group.visible = !!x; l.group.scale.setScalar(sc); l.f = sc; if (l.mats) divePx(l, sc * s); if (x) { any = true; l.update(S.at, t); } }
    if (DIVE.bg) { DIVE.bg.visible = any && (!DIVE.ar || U.uLimb.value.w > 0); DIVE.bg.geometry.setDrawRange(DIVE.ar ? 72 + 144 * 5 : 0, DIVE.ar ? 144 * (Z > 4.6 ? 7 : 4) : Infinity); DIVE.bg.renderOrder = first ? -1 : 1000; DIVE.bg.material.depthWrite = !first; }   // (a sphere of 24 by 16: in a real room only its rows from 22 degrees over the level down)
    // (above the roof the sky is painted first and the land over it: the giver pushes its land so far back that a headset's depth holds it no nearer than the sky, and a sky that came last cut pieces out of the hills. In the hall it comes last, behind the few panes one sees it through)
    // (a page's lens: all sharp from space, a little depth over the city, the hall's own at its door)
    { let w = .5 * D3.mood(Z).aperture / .25; w += (1 - w) * OUTSIDE.on([2.1, 1.3], P.Z, OUTSIDE.step); for (const k of LEVELS) if (things[k]) { things[k].stop = on[k] ? w : 1; if (on[k]) w = 1; } }
  }
  // (inside the hall its glass front has its own picture of the meadow)
  const AWAY = .30, CAM = [0, 0, 0], opt = { cam: CAM };
  function drive(V) { CAM[2] = V.xr ? 2.8 : 3.6; const P = OUTSIDE.seen(V); D3.u.uPx.value = STORY_PX.value; opt.ar = V.ar; opt.linear = FX.u.uFin.value < .5; opt.near = GL.camera.near; opt.far = GL.camera.far / Math.max(1, GL.world.scale.x); if (P.swap <= 0) { for (const k of LEVELS) { on[k] = 0; sets[k].group.visible = false; } LINES.root.visible = false; on.lines = 0; if (DIVE.bg) DIVE.bg.visible = false; behind(false); return; } put(P, V.t, opt); town(P, V); behind(!V.ar && DIVE.bg && DIVE.bg.visible); }
  // (while our sky stands, the story's backdrop need not be drawn: it is a room's grey, and comes after the land. FX.sky: the hall asks for it too, sets/hall.js)
  function behind(sky) { sky = !!sky; if (sky || FX.sky) FX.hide(sky); FX.sky = sky; }
  const counts = Z => Object.fromEntries(LEVELS.filter(k => sets[k].group.visible && sets[k].counts).map(k => { const c = sets[k].counts(Z); return [k, [c.draws, Math.round(c.tris)]]; }));
  return Object.assign(API, { order: [...LEVELS, 'lines'], lines: LINES, S, on, up, SETS: give, models: null, root, drive, put, counts, K, D3, DIVE, PL, FORMS, EARTH, sets, dispose() { LINES.dispose(); if (DIVE.bg) { DIVE.bg.geometry.dispose(); DIVE.bg.material.dispose(); } if (FORMS.dispose) FORMS.dispose(); } });
})();
