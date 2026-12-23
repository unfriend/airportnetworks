// All the way in 3, chromatin (Z -6 to -8.4): beads on a string. One thread, cream, two strands, 2 nm wide, wound round some 730
// beads near you; clumps of the same chain as pictures behind them; the bare stretch where the gene starts, and the reader on it.
// The carved double helix the stretch turns into is helix.js. Shapes, places and pictures: data/dna.bin (models/dna.mjs),
// nanometres from the focus. Look: docs/history/all-the-way-in-3/04-cell.md, 5 and 7; notes/S9.md.

// ---- what both files of the DNA share --------------------------------------------------------------------------------------
// (written for the joined fall's base: a build is a generator, a change of level a blend. These four lines let it run on the base before it too, whole
// steps for slices and no blend: they go at the join)
const DNA_OLD = typeof diveOf !== 'function', dnaOf = DNA_OLD ? function* (v) { return v && typeof v.next === 'function' ? yield* v : v; } : diveOf;
const dnaMeltW = Z => (DNA_OLD ? 0 : D3.meltW(Z)), dnaMelting = (m, on) => { if (!DNA_OLD) D3.melting(m, on); };
const dnaBuilt = set => { if (DNA_OLD) { const make = set.build; let it = null; set.build = () => { it = it || make(); if (!it.next().done) return true; it = null; return false; }; } return set; };
const DNA_SEAT = [0, .7 / .36, 1.2 / .36], dnaUnit = Z => Math.pow(10, Z) / 2e-9;   // your eyes over the focus (units); a view unit in nm
const DNA_BARE = [[-38, -12.6, 0], [17, -2.5, 0]];
const _dsm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How far off the focus (units) a bead has gone over into what lies behind it: 9.5 while the crowd is about you, 8 while the clumps stand close behind it, further at the end, where few are left.
// The clumps behind them (dnaClumps) reach DNA_DEEP times as far
const DNA_DEEP = 2.3, dnaOut = Z => 9.5 * Math.pow(.8, _dsm(-7.1, -7.35, Z)) * Math.pow(1.45, _dsm(-7.4, -7.65, Z)) * Math.pow(2.1, _dsm(-7.65, -8.4, Z));
// how fast the far ones sink into the blue behind them, a unit: thick air while they are a crowd, clear when only a few stand about
const dnaThick = Z => .23 * Math.pow(.42, _dsm(-6.75, -7.45, Z)) * Math.pow(.3, _dsm(-7.45, -8.35, Z));
// uNm: nanometres to a view unit. uAir: how fast the far ones sink into the blue behind them (a unit), from how far off (units from
// your seat), the radius round the focus where they are gone, and how much of all but the bare stretch has sunk away at the end. The
// stretch itself stands in clear air. In AR nothing goes blue or dark: it thins out before your room
// uSpelt: how far the letters have come out in their own colours. uHue: the nucleus paints this stretch of thread lilac (its strands, sets/nucleus.js); where the beads come out of it they have that colour still
const DNA_LOOK = { uNm: { value: 1 }, uAir: { value: new THREE.Vector4(.09, 1.5, 9.5, 0) }, uHue: { value: new THREE.Vector3(1, 1, 1) }, uSpelt: { value: 0 }, uDusk: { value: new THREE.Vector3() }, uUnder: { value: new THREE.Vector3() } };
// what a far thing's own colour goes over into (depth is told by colour, not by darkness: dusty mauve within the nucleus, blue violet further in), and the soft light from below that keeps a shaded side a colour: in the dusk, and in your room
const DNA_DUSK = ['#8b7d9d', '#645f96', '#a99fbb', '#aaa1be'].map(D3.lin), DNA_UNDER = [[.13, .10, .21], [.28, .235, .31]];
const DNA_CREAM = '#e6d2a6', DNA_LILAC = D3.lin('#c0b0d4').map((v, i) => v / D3.lin(DNA_CREAM)[i] - 1);   // (cream as in dna-carve.mjs; lilac as a share of it)
const _dc = h => D3.lin(h).map(v => v.toFixed(4)).join(', ');
// the thread's colours at Z, in your room or not (once a frame, nothing made)
const dnaHues = (Z, ar) => {
  const h = _dsm(-6.72, -6.2, Z), k = _dsm(-6.75, -7.35, Z), a = DNA_DUSK[2 * ar], b = DNA_DUSK[1 + 2 * ar], u = DNA_UNDER[ar], L = DNA_LILAC;
  DNA_LOOK.uHue.value.set(1 + L[0] * h, 1 + L[1] * h, 1 + L[2] * h); DNA_LOOK.uUnder.value.set(u[0], u[1], u[2]);
  DNA_LOOK.uDusk.value.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
};
// What is told once a corner, so that a pixel pays little: vAir: x how much of a thing has gone over into the colour behind it, y how far
// it has fallen apart, z how much of the grain it takes. Colours are the model's own (dna-carve.mjs: CREAM, TAN; dna-bead.mjs: HISTONE)
const DNA_HEAD = `#define DNA_UNREAD vec3(0.33, 0.27, 0.19)
uniform float uNm, uSpelt; uniform vec4 uAir; uniform vec3 uHue, uDusk, uUnder; varying vec3 vAir, vDusk, vGlow; varying vec4 vWear;
#ifndef DNA_FAROUT
#define DNA_FAROUT 1.0
#endif
#ifndef DNA_REST
#define DNA_REST 1.0
#endif
vec3 dnaAt(vec3 p) { return (uCI * (modelMatrix * vec4(p, 1.0))).xyz; }
vec3 dnaWay(vec3 v) { return normalize(mat3(uCI) * (mat3(modelMatrix) * v)); }
float dnaOff(vec3 p) { vec3 a = vec3(${DNA_BARE[0].map(v => v.toFixed(1)).join(', ')}), d = vec3(${DNA_BARE[1].map(v => v.toFixed(1)).join(', ')}) - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
// P: the place in nanometres. A far thing goes over into the dusk's own violet and a little into what lies behind it, never into it whole: it would
// still hide what stands behind it, as a black shape. At the far edge it thins out instead (vAir.y, a share of the pixel: DNA_GONE); and so before
// your room, where nothing goes dark. (In your room the light comes from all sides: a little more of it)
void dnaAir(vec3 P) {
  vec3 c = dnaAt(P); float f = dnaOff(P), d = max(distance(c, uSeat) - uAir.y, 0.0), a = (1.0 - exp2(-uAir.x * d * (1.0 + 0.16 * d))) * smoothstep(12.0, 48.0, f), z, r = length(c) / (uAir.z * DNA_FAROUT);
  a = max(a, DNA_REST * uAir.w * smoothstep(3.0, 17.0, f)); z = min(a * (0.5 + 0.8 * a), 0.9) * (1.0 - 0.2 * uMed.w);
  a = 1.0 - (1.0 - 0.5 * a) * (1.0 - 0.35 * smoothstep(0.45, 1.0, r));
  vAir = vec3(max(a * (1.0 - uMed.w), uShare), max(smoothstep(0.72, 1.0, r), uMed.w * (1.0 - clamp(3.0 * (uEdge.x - dot(c, c) * uEdge.y), 0.0, 1.0))), z); vCol.rgb *= uHue * (1.0 + 0.2 * uMed.w);
}
// what lies past 16 units from your seat is drawn nearer along the same look, the same size: the far sphere stands at 33. How much nearer
float dnaPull(inout vec3 P) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = dnaAt(P) - uSeat; float d = length(e), x = max(d - 16.0, 0.0), f = (min(d, 16.0) + 14.0 * x / (x + 14.0)) / d; P += (e * M) * ((f - 1.0) / dot(M[0], M[0])); return f;
}
// the gene's way past the reader, s letters on from it: down behind everything, into the dusk
float dnaDown(float s) { return 0.85 * smoothstep(8.0, 64.0, s); }
// (and once the beads it goes on to have gone, it thins out to nothing before them: no end in the air)
float dnaSpent(float s) { float k = smoothstep(7.55, 7.85, -uZ); return k * smoothstep(20.0, 62.0, s); }
// what a pixel would else work out for itself: a part z of the dusk in its colour, the soft light from below in that colour, how much
// relief is left, how much key light the side it stands on gets (n: which way it looks; w: how that changes across a band)
void dnaTone(vec3 n, float z) {
  vDusk = uDusk * z; vCol.rgb *= 1.0 - z; vGlow = (vCol.rgb + vDusk) * uUnder; vWear = vec4(2.0 - 1.5 * z, clamp(1.0 + 2.2 * dot(n, uKey), 0.1, 1.0), 0.0, 0.6 * z); vAir.y = 1.0 - vAir.y;
}
// the edge: a little deeper in the thing's own colour, more so before your room. n: which way it looks, model's frame
void dnaEdge(vec3 P, vec3 n) { float nv = max(dot(dnaWay(n), normalize(uSeat - dnaAt(P))), 0.0); vCol.rgb *= mix(vCol.rgb * 0.5 + 0.25, vec3(1.0), clamp(nv * mix(3.2, 1.9, uMed.w), 0.0, 1.0)); }
`;
// (this air stands in place of the look's own, which shuts at 14 units)
const DNA_FILL = 'varying vec3 vAir, vDusk, vGlow; varying vec4 vWear; void dnaFill(inout Surf s) { s.glow = vGlow * ((0.55 - 0.45 * s.N.y) * s.ao); }\n';
const DNA_GO = 'dnaFill(s); d3Hz.x = vAir.x;', DNA_GONE = `d3Hz = vec2(vAir.x, 1.0);
#ifdef D3_SOFT
  d3Cov *= vAir.y;
#else
  if (b.z < 1.0 - vAir.y) discard;
#endif
`;   // (D3_SOFT: a base that takes an edge as a share of the pixel, d3Cov; soft: true asks for it)
// On a page the view has turned by 111 to 126 degrees when the DNA comes: the bare stretch would lie end on. So on a page the whole
// scene stands turned back by one fixed angle about the focus, and the stretch lies across the picture as it does round you
const DNA_YAW = 8 * -15.2, dnaYaw = () => (DIVE.xr ? 0 : DNA_YAW);   // degrees; diveAz(-7.9) turned back
const _dnaQ = new THREE.Quaternion(), _dnaUp = new THREE.Vector3(0, 1, 0);
// how wide (px, as D3.px counts them round you) a thing of `size` at p is at Z, both in nm; and the Z it first is that wide at
const dnaPx = (p, size, Z) => { const u = dnaUnit(Z); return size / u * 370 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) / Math.max(1e-3, Math.hypot(p[0] / u, p[1] / u - DNA_SEAT[1], p[2] / u - DNA_SEAT[2])); };
function dnaFrom(p, size, px, top = -5.4, end = -8.45) {
  if (dnaPx(p, size, top) >= px) return top; let a = top, b = null;
  for (let Z = top; Z > end; Z -= .05) if (dnaPx(p, size, Z - .05) >= px) { a = Z; b = Z - .05; break; }
  if (b === null) return -99; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (dnaPx(p, size, m) >= px) b = m; else a = m; } return b;
}
// the Z at which a thing r nm wide round p has gone: past dnaOut all round
const dnaTill = (p, r, k = 1) => { const d = (Math.hypot(...p) - r) / k; let a = -6, b = -8.5; if (d < dnaOut(b) * dnaUnit(b)) return -99; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (dnaOut(m) * dnaUnit(m) < d) b = m; else a = m; } return b; };
// the Z from which the thread is carved out (helix.js) in place of a picture on a band, by its kind (the anchor dna.links): 1 the bare stretch, 2 the gene's
// way to the reader, 4 on from there, down behind everything, 5 from the last bead to the left spool
const DNA_WHERE = { 1: [0, 0, 0], 2: PL.dna.reader.at, 4: [-36, -5, -20], 5: [-42, -2, 0] }, dnaCarved = kind => dnaFrom(DNA_WHERE[kind], 2.2, FORMS.stats('dna.turn').px[2] * (kind === 4 ? 1.9 : kind === 5 ? 1.6 : 1));
// copies of one geometry that come and go: src the geometry, items [[number, from, to], ..], at: { name: [items a copy, fill(n, item) ->
// numbers, type, normalised] }. The card is given one run of them, from the first that is there to the last, so they lie in chapters: a
// chapter's list begins with those that are there when it opens, the soonest gone first, then those that come while it lasts, as they
// come. A run may start DNA_LOST triangles' worth further on each time (the same arrays read from another place, so nothing is sent
// again), and a new chapter opens when three times as much has gone
const DNA_LOST = 1000;
function* dnaRuns(name, src, items, at, mat, order) {
  const n = items.length; if (!n) return null; const tris = src.userData.tris, step = Math.max(1, Math.round(DNA_LOST / tris)), cuts = [Infinity], C = [];
  { let c = 0; for (const e of items.map(q => q[2]).filter(z => z > -8.45).sort((p, q) => q - p)) if (++c > 3 * step) { cuts.push(e); c = 0; } cuts.push(-Infinity); }
  for (let c = 0; c + 1 < cuts.length; c++) {
    const hi = cuts[c], lo = cuts[c + 1], here = items.filter(e => e[1] >= lo && e[2] < hi + .05), old = here.filter(e => e[1] >= hi).sort((p, q) => q[2] - p[2] || p[0] - q[0]), I = old.concat(here.filter(e => e[1] < hi).sort((p, q) => q[1] - p[1] || p[0] - q[0])), m = I.length, A = {}, G = [], from = []; if (!m) continue;
    for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * m); for (let j = 0; j < m; j++) { if (j % 256 === 255) yield; a.set(fn(I[j][0], I[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
    for (let o = 0; o < Math.max(1, old.length); o += step) {
      const g = new THREE.InstancedBufferGeometry(); if (from.length % 4 === 3) yield; from.push(o); g.name = `${name} ${c} ${o}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
      for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], o * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = 0; G.push(g);
    }
    C.push({ hi, lo, I, G, from });
  }
  yield; const q = new THREE.Mesh(C[0].G[0], mat(C[0].G[0])); q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G: C.flatMap(c => c.G), n, tris, at(Z) {
    // (one whose time is over stays while the next level comes in over it: D3.melt)
    q.visible = false; const z = Z + dnaMeltW(Z); let c = null; for (const k of C) if (Z < k.hi && Z >= k.lo) c = k; if (!c) return;
    const I = c.I, from = c.from; let a = 0, b = I.length; while (b > 0 && !(I[b - 1][1] >= Z && I[b - 1][2] < z)) b--; while (a < b && !(I[a][1] >= Z && I[a][2] < z)) a++; if (b <= a) return;
    let s = from.length - 1, on = false; while (from[s] > a) s--; q.visible = true; const g = q.geometry = c.G[s]; g.instanceCount = b - from[s];
    for (let k = a; k < b && !on; k++) { const f = I[k][1], t = I[k][2]; on = f >= Z && t < z && (f < z || t >= Z); } dnaMelting(q.material, on);
  } };
}
// (as the nucleus calls it: in slices, or at once on the older base)
const dnaRun = DNA_OLD ? (...a) => { const g = dnaRuns(...a); let r; do r = g.next(); while (!r.done); return r.value; } : dnaRuns;
const dnaSum = L => { let draws = 0, tris = 0; for (const l of L) if (l.q.visible) { draws++; tris += l.q.geometry.instanceCount * l.tris; } return { draws, tris }; };
const dnaPart = (L, more) => ({ meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L), ...more });
// a crowd whose every copy takes the level its own size on the screen asks for. crowd: its name; o { size (nm), r (nm, its half
// height), mat(level, geo), may(copy, level) -> false where a copy never takes that level, from(copy, level, p) -> the Z it takes it at,
// all: the coarsest too grows out of what its aFrom says, late: it grows from nothing (uLate, DNA_BEAD), order }
function* dnaCrowd(name, o) {
  const c = FORMS.crowd(name), L = [], P = FORMS.stats(c.of).px, last = P.length - 1, four = (a, i) => a.subarray(4 * i, 4 * i + 4), W = [];
  for (let i = 0; i < c.n; i++) { if (i % 8 === 7) yield; const p = [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]]; W.push({ s: P.map((px, l) => (o.may && !o.may(i, l) ? -99 : o.from ? o.from(i, l, p) : dnaFrom(p, o.size, px))), out: dnaTill(p, o.r) }); }
  for (let l = 0; l <= last; l++) {
    const I = []; for (let i = 0; i < c.n; i++) { const w = W[i], a = w.s[l], b = Math.max(w.out, ...w.s.slice(0, l)); if (a > b && a > -90) I.push([i, a, b]); }
    // (the coarsest has nothing to grow out of: it says so itself, and so one program draws them all)
    let g = FORMS.geo(c.of, l); if (o.late && l === last) { const h = new THREE.BufferGeometry(); h.index = g.index; for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setAttribute('aFrom', g.attributes.position); h.setAttribute('aFromN', g.attributes.aN); h.userData = g.userData; h.boundingSphere = g.boundingSphere; g = h; }
    yield; const r = yield* dnaRuns(`${name} ${l}`, g, I, { iPos: [4, i => four(c.pos, i)], iQuat: [4, i => four(c.quat, i), c.quat.constructor, true], iTint: [4, i => four(c.tint, i), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] }, g => { const m = o.mat(l, g); if (l < last || o.all || o.late) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m; }, (o.order || 0) + .01 * (last - l)); if (r) L.push(r);
  }
  return dnaPart(L, { of: c.of, P });
}
// the bones of a set of the DNA: its frame, its parts, what the tests ask. parts(): makers of { meshes, geos, at(Z), counts() }, models(Z), load(Z)
function dnaSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), nm = 2e-9 / Math.pow(10, L); let P = [];
  return dnaBuilt(Object.assign(set, {
    L, Lkey, child: diveChild(key), files: ['dna'], far: null, prime: [], labels: [], mats: [], nm,
    // (parts() gives a maker of each, a generator or not)
    *build() {
      P = []; for (const make of o.parts(set, nm)) { const p = yield* dnaOf(make()); P.push(p); for (const m of p.meshes) { m.scale.setScalar(nm); set.group.add(m); set.mats.push(m.material); } set.prime.push(...p.geos); yield; }
    },
    update(S) {
      const Z = S.dz; DNA_LOOK.uNm.value = dnaUnit(Z); dnaHues(Z, D3.u.uMed.value.w > .5 ? 1 : 0); DNA_LOOK.uSpelt.value = _dsm(-7.22, -7.5, Z); DNA_LOOK.uAir.value.set(dnaThick(Z), 1.5, dnaOut(Z), .5 * _dsm(-7.72, -8.25, Z));
      set.group.quaternion.set(...DIVE.Q[key]); if (!DIVE.xr) set.group.quaternion.premultiply(_dnaQ.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180));
      for (const p of P) p.at(Z);
    },
    load(Z) { const l = P.length ? o.load(Z, P) : [], sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0)); if (sum > most) for (const x of l) x.share *= most / sum; return l; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: o.models(Z, P) }; for (const p of P) { const q = p.counts(Z); c.draws += q.draws; c.tris += q.tris; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  }));
}
const dnaLevel = (px, P, from) => (px < from ? -1 : Math.max(0, P.findIndex(q => px >= q) < 0 ? P.length - 1 : P.findIndex(q => px >= q)));

// ---- the beads ---------------------------------------------------------------------------------------------------------------
// Level 0 is the bead itself. The others are nets with one picture (dna.skin): its colours; its slopes, the way it looks and how shut
// in it is. Four makes: a copy's tint holds its make in its alpha (1, 3/4, 1/2, 1/4)
const DNA_BEAD = `${DNA_HEAD}varying vec3 vTa, vTb; uniform float uLate;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  p *= max(1.0 - uLate, smoothstep(0.0, 0.3, iWin.x - uZ));   // (the plainest swells out of the thread as it comes)
  vec3 P = at.xyz + d3Turn(q, p), N = d3Turn(q, n);
#ifdef DNA_SKIN
  float make = floor(4.5 - 4.0 * iTint.a); vCol.rgb = iTint.rgb * iTint.rgb; vTa = dnaWay(d3Turn(q, d3Tan(n, aBake.w))); vTb = cross(dnaWay(N), vTa);
  vUv.y = (make + (mod(make, 2.0) > 0.5 ? 1.0 - vUv.y : vUv.y)) * 0.25; dnaAir(P); dnaTone(dnaWay(N), vAir.z); vGlow = uUnder; vWear.w += 0.35;
#else
  if (vKind.x < 2.5) vCol.rgb /= iTint.rgb * iTint.rgb;
  if (abs(vKind.x - 2.0) < 0.5) vCol.rgb = mix(DNA_UNREAD, vCol.rgb, uSpelt);
  dnaEdge(P, N); dnaAir(P); dnaTone(vec3(0.0), 0.0); vAir.z = step(2.5, vKind.x) * step(vKind.x, 4.5); vBake.y *= 0.4 + 0.6 * vBake.x;
#endif
  p *= dnaPull(at.xyz);
}`;
// (a picture put on: e its slopes; what is lost of a unit's length is under a hundredth)
// (a far one's relief is softer and its colour the dusk's; what lies on the side turned from the light gets none of it on its ridges either)
const DNA_WORN = 'vec2 e = (b.xy - 0.5) * vWear.x; s.sun = (0.4 + 0.6 * b.z) * vWear.y; s.N = vTa * e.x + vTb * e.y + s.N * (1.0 - 0.6 * dot(e, e)); s.alb = s.alb * a + vDusk; s.ao = vWear.w + 0.9 * b.z; dnaFill(s); s.glow *= s.alb;';
const DNA_SKIN = `uniform sampler2D uSkin, uSkinN; varying vec3 vTa, vTb; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) { vec3 a = texture2D(uSkin, vUv).rgb, b = texture2D(uSkinN, vUv).rgb; ${DNA_WORN} ${DNA_GONE} }`;
// (a protein near by: its residues as a fine knobbly grain, 0.6 nm each, darker between them)
const DNA_PLAIN = `${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + vAir.z * (0.6 * d3G.z - 0.34); s.ao += 0.2; ${DNA_GO} }`;
const dnaKnobbly = () => ({ grain: true, uniforms: { ...DNA_LOOK, uLate: { value: 0 }, uGrainK: { value: .125 }, uGrainA: { value: .95 } } });
const dnaTex = (name, s, t) => { const x = FORMS.tex(name); x.wrapS = s ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; x.wrapT = t ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return { value: x }; };   // (set before it first goes to the card)
const dnaMat = (geo, family, move, body, uniforms, defines, more) => { const m = D3.mat(family, { geo, crowd: geo.attributes.iPos !== undefined, move, body, uniforms: { ...DNA_LOOK, ...uniforms }, ...more }); for (const k of defines || []) m.defines[k] = 1; return m; };
function* dnaBeads(name = 'dna.spools') {
  const n = name === 'dna.spools' ? FORMS.crowd(name).n : 1e9, skin = { uSkin: dnaTex('dna.skin', 1, 0), uSkinN: dnaTex('dna.skin.nrm', 1, 0) };
  // (only the two beside the bare stretch, the last of the crowd, are ever drawn as the bead itself)
  // (and what first comes that near when most of it has sunk into the blue stays as plain as it is; the plainest ones are gone by Z -7.2)
  return yield* dnaCrowd(name, { size: 11, r: 6, order: 1, late: true, from: (i, l, p) => { const Z = dnaFrom(p, 11, FORMS.stats('dna.spool').px[l]); return i < n - 2 && (l === 1 && Z < -7.95 || l === 2 && Z < -8) ? -99 : l === 3 ? Math.max(Z, -7.2) : Z; }, may: (i, l) => l > 0 || i >= n - 2, mat: (l, geo) => (l ? dnaMat(geo, 'dry', DNA_BEAD, DNA_SKIN, { ...skin, uLate: { value: l === 4 ? 1 : 0 } }, ['DNA_SKIN'], { soft: true }) : dnaMat(geo, 'dry', DNA_BEAD, DNA_PLAIN, null, null, dnaKnobbly())) });
}

// ---- the thread between them -------------------------------------------------------------------------------------------------
// Every piece a bent line of four points: a band that faces you, on it the carved thread as a picture (dna.cord: across once round it,
// from the middle of the wide groove; along, four letters), turned as the thread turns there. Near you a rope with two ridges
// wears the same picture; where the thread is carved out, the rope goes on under the carving and shrinks away in it (DNA_SHED, decades). The numbers: the anchor dna.links (models/dna.mjs)
const DNA_SHED = .16, DNA_CORD = `#define DNA_SHED ${DNA_SHED}
${DNA_HEAD}attribute vec4 iA, iB, iC; varying vec3 vTa, vTb;
vec3 dnaBent(float t) { float u = 1.0 - t; return 3.0 * u * u * t * iA.xyz + 3.0 * u * t * t * iB.xyz + t * t * t * iC.xyz; }
vec3 dnaAlong(float t) { float u = 1.0 - t; return normalize(u * u * iA.xyz + 2.0 * u * t * (iB.xyz - iA.xyz) + t * t * (iC.xyz - iB.xyz)); }
float dnaRound(vec3 T, vec3 f) { vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)); return atan(dot(f, cross(T, N)), dot(f, N)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); float t = p.x; vec3 m = dnaBent(t), T = dnaAlong(t), o = at.xyz;
  vUv.y = iC.w * t / 1.36; float e = mix(1.0, sqrt(clamp(min(t, 1.0 - t) * iC.w / 1.8, 0.0, 1.0)), step(abs(iQuat.w), 0.5));   // (on a disc its end closes and sinks in)
#ifdef DNA_ROPE
  vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)), B = cross(T, N); float w = 6.2831853 * p.y + iA.w + iB.w * t; vec3 r = N * cos(w) + B * sin(w);
  p = m + r * (p.z * e * mix(1.0, smoothstep(0.0, DNA_SHED, uZ - iWin.y), step(0.5, iQuat.w) * step(0.5, abs(iQuat.w - 3.0)))); n = normalize(r + T * (sign(t - 0.5) * (1.0 - e))); vUv.x = p.y; vUv.x = position.y; vTa = normalize(M * cross(T, r));
#else
  vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz, V = normalize((eye - dnaAt(o + m)) * M), s = normalize(cross(V, T)), f = cross(T, s), T2 = dnaAlong(0.5), e2 = normalize((eye - dnaAt(o + dnaBent(0.5))) * M);
  float h = max(1.04, 0.00084 * length(eye - dnaAt(o + m)) * uNm), a = dnaRound(T, f), c = dnaRound(T2, cross(T2, normalize(cross(e2, T2))));
  // (a hairpin seen from its edge: its two legs lie one behind the other, and where it turns the band would cross itself and end as if cut. There
  // the band keeps its sides, and goes on by the thread's own half breadth to a round end: w, 1 at the turn)
  vec3 G = cross(iA.xyz, iB.xyz) + cross(iB.xyz, iC.xyz), K = (1.0 - t) * (iB.xyz - 2.0 * iA.xyz) + t * (iC.xyz - 2.0 * iB.xyz + iA.xyz); K -= V * dot(K, V);
  float on = 1.0 - step(0.3 * length(G), abs(dot(e2, G))), way = on * dot(s, G) < 0.0 ? -1.0 : 1.0, w = on * smoothstep(0.45, 0.9, abs(dot(V, T))) * clamp(48.0 * length(K) / (iC.w * iC.w), 0.0, 1.0);
  a = c + mod(a - c + 3.1415927, 6.2831853) - 3.1415927;
  vUv.x = (a - iA.w - iB.w * t) / 6.2831853; vKind.xy = vec2(p.y * way, w); p = m + s * (p.y * way * h * e) - K * (w * h / max(length(K), 1e-4)); n = f; vTa = normalize(M * s);
  p += T * ((t - 0.5) * 0.3 * step(0.5, abs(iQuat.w)));   // (pieces of one line overlap by a hair, or a dark line shows between them)
#endif
  vTb = normalize(M * T); q = vec4(0.0, 0.0, 0.0, 1.0); vCol.rgb = vec3(${_dc(DNA_CREAM)}); dnaAir(o + m); if (iQuat.w > 3.9 && iQuat.w < 4.97) { float s = (iQuat.w - 4.0) * 224.0 + 14.0 * t; vAir.z = max(vAir.z, dnaDown(s)); vAir.y = max(vAir.y, dnaSpent(s)); } p -= m; m += o; p *= dnaPull(m); p += m - o;
  vec3 e3 = dnaWay(n); dnaTone(e3, vAir.z); vWear.w += 0.2; vCol.rgb *= 1.08;
#ifndef DNA_ROPE
  vWear.yz = vec2(1.0 + 1.9 * dot(e3, uKey), 2.2 * dot(vTa, uKey)); vKind.y *= vKind.y;
  vKind.z = 0.5 * h * uPx * projectionMatrix[1][1] / (uNm * length(eye - dnaAt(o + dnaBent(t))));   // (half as many pixels as it is half wide: how sharp its edge is)
#endif
}`;
const DNA_CORDB = `uniform sampler2D uCord; varying vec3 vTa, vTb; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) {
#ifdef DNA_ROPE
  vec3 b = texture2D(uCord, vUv, -1.0).rgb; vec2 e = (b.xy - 0.5) * vWear.x; float h = 0.4 + 0.6 * b.z; s.sun = h * vWear.y; s.N = s.N * (1.0 - 0.6 * dot(e, e)) + vTa * e.x + vTb * e.y;
#else
  // (across the band its picture goes round the thread: 0.15 x + 0.08 x^3, near enough the arc sine in turns; the relief tips the way it looks)
  float x = vKind.x, x2 = x * x; vec3 b = texture2D(uCord, vec2(vUv.x - x * (0.15 + 0.08 * x2), vUv.y), -1.0).rgb; vec2 e = (b.xy - 0.5) * vWear.x;
  float h = 0.4 + 0.6 * b.z, y = x - e.x * (1.0 - x2), y2 = y * y; s.sun = h * clamp(vWear.y + vWear.z * x, 0.1, 1.0); s.N = vTa * y + s.N * (1.0 - y2 * (0.45 + 0.5 * y2)) + vTb * e.y; x2 += vKind.y;
#ifdef D3_SOFT
  d3Cov = clamp(1.0 + (1.02 - x2) * vKind.z, 0.0, 1.0);
#endif
#endif
  s.ao = vWear.w + h; s.alb = s.alb * h + vDusk; dnaFill(s); ${DNA_GONE}
}`;
function* dnaLinks(name = 'dna.links') {
  const A = FORMS.anchor(name), n = A.length / 18, W = [], more = []; let past = 0; const band = [], rope = [], shed = [], NEAR = 64;
  // (kind 3: a disc's own ends, there until the disc itself is: the finest level of the two beside the bare stretch)
  const whole = p => { const c = PL.dna.spools.map(q => q.at).sort((a, b) => Math.hypot(...a.map((v, i) => v - p[i])) - Math.hypot(...b.map((v, i) => v - p[i])))[0]; return dnaFrom(c, 11, FORMS.stats('dna.spool').px[0]); };
  // (a long one as a rope in two, or it would turn too far between two of its rings)
  const halves = (a, len) => { const P = [0, 3, 6, 9].map(k => a.slice(k, k + 3)), m = (p, q) => p.map((v, k) => (v + q[k]) / 2), b = m(P[0], P[1]), c = m(P[1], P[2]), d = m(P[2], P[3]), e = m(b, c), f = m(c, d), g = m(e, f); return [[P[0], b, e, g, a[15]], [g, f, d, P[3], a[15] + a[16] / 2]].map(([p, q, r, s, w]) => { const o = [...p, ...q, ...r, ...s, a[12], a[13], a[14], w, a[16] / 2, -1]; o.len = len / 2; return o; }); };
  for (let i = 0; i < n; i++) {
    const a = A.slice(18 * i, 18 * i + 18), mid = [0, 1, 2].map(k => (a[k] + 3 * a[3 + k] + 3 * a[6 + k] + a[9 + k]) / 8), q = [a.slice(0, 3)]; let len = 0; for (let j = 1; j <= 8; j++) { const t = j / 8, u = 1 - t; q.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * a[3 + k] + 3 * u * t * t * a[6 + k] + t * t * t * a[9 + k])); len += Math.hypot(...[0, 1, 2].map(k => q[j][k] - q[j - 1][k])); }
    a.len = len; W[i] = a; if (a[17] === 4) a.nth = Math.min(15, past++); const from = dnaFrom(mid, 2.2, 1.6), close = dnaFrom(mid, 2.2, NEAR), near = close > -7.75 ? close : -99, end = a[17] === 3, own = a[17] > 0 && !end, out = own ? dnaCarved(a[17]) : end ? whole(mid) : dnaTill(mid, len / 2);
    if (from > out) band.push([i, from, own ? out : Math.max(out, near)]); if (own) shed.push([i, out, out - DNA_SHED]); else if (near > out) { if (len < 27) rope.push([i, near, out]); else for (const w of halves(a, len)) { rope.push([n + more.length, near, out]); more.push(w); } }
  }
  W.push(...more);
  const grid = (rows, sides, at, uv) => {
    const pos = [], idx = [], w = sides + 1; for (let j = 0; j <= rows; j++) for (let k = 0; k <= sides; k++) pos.push(...at(j / rows, k / sides)); for (let j = 0; j < rows; j++) for (let k = 0; k < sides; k++) { const o = j * w + k; if (uv) idx.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); else idx.push(o, o + w, o + w + 1, o, o + w + 1, o + 1); }
    const v = pos.length / 3, g = new THREE.BufferGeometry(), put = (k, s, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)), fill = q => { const o = new Uint8Array(4 * v); for (let j = 0; j < v; j++) o.set(q, 4 * j); return o; };
    put('position', 3, Float32Array.from(pos)); put('aN', 2, new Int16Array(2 * v), true); put('aUv', 2, new Uint16Array(2 * v), true); put('aCol', 4, fill([255, 255, 255, 200]), true); put('aBake', 4, fill([255, 255, 255, 0]), true); put('aKind', 4, fill([0, 0, 0, 0]), true);
    g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400); return g;
  };
  // (round the rope: how far out it stands, nm, from the middle of the wide groove on)
  const OUT = [.80, .97, 1.06, 1.0, .88, 1.0, 1.06, .97, .80], cord = { uCord: dnaTex('dna.cord.nrm', 1, 1) }, w4 = f => [4, i => f(W[i])];
  const at = { iPos: w4(a => [a[0], a[1], a[2], 1]), iA: w4(a => [a[3] - a[0], a[4] - a[1], a[5] - a[2], a[15]]), iB: w4(a => [a[6] - a[0], a[7] - a[1], a[8] - a[2], a[16]]), iC: w4(a => [a[9] - a[0], a[10] - a[1], a[11] - a[2], a.len]), iQuat: w4(a => [a[12], a[13], a[14], a[17] === 4 ? 4 + (a.nth || 0) / 16 : a[17]]), iTint: w4(() => [1, 1, 1, 1]), iWin: [2, (i, e) => [e[1], e[2]]] };
  const it = (what, geo, items, def) => dnaRuns(`${name} ${what}`, geo, items, at, g => dnaMat(g, 'dry', DNA_CORD, DNA_CORDB, cord, def, { soft: true }), 0), round = rows => grid(rows, 8, (t, k) => [t, k, OUT[Math.round(8 * k)]], true);
  const L = [yield* it('band', grid(10, 1, (t, k) => [[0, .035, .12, .22, .34, .5, .66, .78, .88, .965, 1][Math.round(10 * t)], 2 * k - 1, 0]), band, ['D3_GROWN']), yield* it('rope', round(24), rope, ['D3_GROWN', 'DNA_ROPE']), yield* it('shed', round(8), shed, ['D3_GROWN', 'DNA_ROPE'])].filter(Boolean);
  return dnaPart(L, { P: [NEAR, 1.6], tris: [384, 20] });
}

// (the strand that goes over your head is there around you only: on a page it would hang right before the camera)
const dnaAround = function* (make) { const p = yield* make; return { ...p, at(Z) { p.at(Z); if (!DIVE.xr) for (const m of p.meshes) m.visible = false; } }; };

// ---- the clumps further off: flat pictures that face your seat (never your head), lit as the beads are; near ones drawn first
// (the nucleus is a ball 8 um across; where the focus lies from its middle, nm: sets/nucleus.js)
const DNA_NUC = [2880, 2480, 0], DNA_WALL = 4000;
const DNA_FAR = `#define DNA_FAROUT mix(${DNA_DEEP.toFixed(1)}, 1.2, uMed.w)
${DNA_HEAD}varying vec3 vTa, vTb;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 c = dnaAt(at.xyz), e = normalize(uSeat - c), x = normalize(cross(vec3(0.0, 1.0, 0.001), e)), y = cross(e, x); float a = iQuat.y, ca = cos(a), sa = sin(a);
  vec3 r = x * ca + y * sa, u = y * ca - x * sa; vec2 g = p.xy; p = ((r * g.x + u * g.y) * M) / dot(M[0], M[0]) * length(M[0]) * 31.0; n = e * M; vTa = r; vTb = u;
  float k = iQuat.x, big = step(7.5, k), i = k - 8.0 * big; vec2 s = big > 0.5 ? vec2(0.125, 0.2) : vec2(0.25, 0.4), o = big > 0.5 ? vec2(i * 0.125, 0.8) : vec2(mod(i, 4.0) * 0.25, floor(i / 4.0) * 0.4);
  vUv = o + s * (0.5 + 0.496 * g); q = vec4(0.0, 0.0, 0.0, 1.0); dnaAir(at.xyz); vAir.x = 1.0 - (1.0 - vAir.x) * mix(0.62, 1.0, uMed.w); vAir.z = max(vAir.z, 0.8);
  float w0 = 1.0 - smoothstep(0.0, 0.3, iWin.x - uZ); vAir.y = max(max(vAir.y, w0), 0.5 * uMed.w);   // (in your room they are a breath only: half of each pixel)
  { vec3 m = vec3(${DNA_NUC.map(v => v.toFixed(1)).join(', ')}); float w = length(m + c * uNm) - ${DNA_WALL.toFixed(1)}; vAir.y = max(vAir.y, step(-30.0, w) * smoothstep(-7.15, -6.85, uZ)); }   // (what would stand outside the nucleus waits until its wall has gone into the dusk)
  dnaTone(e, vAir.z); vDusk *= 1.0 - 0.45 * uMed.w; vGlow = uUnder; vWear.w += 0.35; p *= dnaPull(at.xyz);
}`;
// (they come in strand by strand, what stands out first)
const DNA_FARB = `uniform sampler2D uSkin, uSkinN; varying vec3 vTa, vTb; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) { vec4 t = texture2D(uSkin, vUv); vec3 a = t.rgb, b = texture2D(uSkinN, vUv).rgb; 
#ifdef D3_SOFT
  d3Cov = clamp(0.5 + (t.a - 0.5) / max(fwidth(t.a), 0.02), 0.0, 1.0);
#else
  if (t.a < 0.5) discard;
#endif
  ${DNA_WORN} ${DNA_GONE} }`;
function* dnaClumps() {
  const A = FORMS.anchor('dna.far'), n = A.length / 8, I = [], g = new THREE.BufferGeometry(), put = (k, s, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)), four = q => { const o = new Uint8Array(16); for (let j = 0; j < 4; j++) o.set(q, 4 * j); return o; };
  put('position', 3, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0])); put('aN', 2, new Int16Array(8), true); put('aUv', 2, new Uint16Array(8), true); put('aCol', 4, four([255, 255, 255, 200]), true); put('aBake', 4, four([255, 255, 255, 0]), true); put('aKind', 4, four([0, 0, 0, 0]), true);
  g.setIndex([0, 1, 2, 1, 3, 2]); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: 2 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3);
  for (let i = 0; i < n; i++) { const p = A.slice(8 * i, 8 * i + 3), r = Math.hypot(...p), k = A[8 * i + 3], from = -6.37 - .1 * _dsm(190, 700, r), out = dnaTill(p, 31 * k, DNA_DEEP); if (from > out) I.push([i, from - 1e-5 * r, out]); }
  const L = [yield* dnaRuns('dna.clumps', g, I, { iPos: [4, i => A.slice(8 * i, 8 * i + 4)], iQuat: [4, i => { const k = A[8 * i + 3] > 1.6 ? 8 : 0; return [A[8 * i + 4] + k, A[8 * i + 5], 0, 1]; }], iTint: [4, i => { const t = A[8 * i + 6]; return [.86 + .14 * t, .9 + .06 * t, .9, 1]; }], iWin: [2, (i, e) => [e[1], e[2]]] },
    q => dnaMat(q, 'dry', DNA_FAR, DNA_FARB, { uSkin: { value: FORMS.tex('dna.clumps') }, uSkinN: { value: FORMS.tex('dna.clumps.nrm') } }, ['D3_GROWN'], { soft: true }), 3)].filter(Boolean);
  return dnaPart(L);
}

SETS.chromatin = function (K) {
  const S = PL.dna.spools[0];
  return dnaSet(K, 'chromatin', {
    parts: () => [() => dnaBeads(), () => dnaLinks(), () => dnaCrowd('dna.readers', { size: 14, r: 9, order: 1, mat: (l, geo) => dnaMat(geo, 'dry', DNA_BEAD, DNA_PLAIN, null, null, dnaKnobbly()) }), dnaClumps, () => dnaAround(dnaBeads('dna.over')), () => dnaAround(dnaLinks('dna.over.links'))],
    models(Z, P) {
      const at = (p, size, of, name, life) => { const px = dnaPx(p, size, Z), Q = of.P, gone = Z < dnaTill(p, size / 2); return { name, px, level: gone ? -1 : dnaLevel(px, Q, Q[Q.length - 1]), levels: Q.map((q, l) => ({ px: q, tris: of.of ? FORMS.geo(of.of, l).userData.tris : of.tris[l] })), here: !gone, life }; };
      return [at(S.at, 11, P[0], 'dna.spool', true), at(PL.dna.reader.at, 14, P[2], 'dna.reader', true), at([12, -1, -40], 2.2, P[1], 'dna.chain', true)];
    },
    load: (Z, P) => [{ family: 'dry', share: Math.min(.75, .75 * Math.pow(10, -6.7 - Z)), over: 1.6, ops: D3.ops(P[0].meshes[1].material).f }],
  });
};
