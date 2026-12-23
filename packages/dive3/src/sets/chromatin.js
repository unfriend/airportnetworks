// All the way in 3, chromatin (Z -6 to -8.4): beads on a string. One thread, cream, two strands, 2 nm wide, wound round some 830
// beads near you; clusters of the same chain behind them; the bare stretch where the gene starts, and the reader on it.
// The carved double helix the stretch turns into is helix.js. Shapes, places and pictures: data/dna.bin (models/dna.mjs),
// nanometres from the focus. Look: docs/history/all-the-way-in-3/04-cell.md, 5 and 7; notes/S9.md.
//
// One thread everywhere: near you it is carved, further off it is a band that faces you and wears a picture of the carved one (dna.cord),
// turned as the thread turns there: the same two strands, the same grooves, only smaller. A bead near you is a body, and the thread round
// it one such band; further off it is a picture of the carved bead from the side you look from (dna.bead).

// ---- what both files of the DNA share --------------------------------------------------------------------------------------
// (written for the joined fall's base: a build is a generator, a change of level a blend. These four lines let it run on the base before it too, whole
// steps for slices and no blend: they go at the join)
const DNA_OLD = typeof diveOf !== 'function', dnaOf = DNA_OLD ? function* (v) { return v && typeof v.next === 'function' ? yield* v : v; } : diveOf;
const dnaMeltW = Z => (DNA_OLD ? 0 : D3.meltW(Z)), dnaMelting = (m, on) => { if (!DNA_OLD) D3.melting(m, on); };
const dnaBuilt = set => { if (DNA_OLD) { const make = set.build; let it = null; set.build = () => { it = it || make(); if (!it.next().done) return true; it = null; return false; }; } return set; };
const DNA_SEAT = [0, .7 / .36, 1.2 / .36], dnaUnit = Z => Math.pow(10, Z) / 2e-9;   // your eyes over the focus (units); a view unit in nm
const DNA_BARE = [[-38, -12.6, 0], [17, -2.5, 0]];
const _dsm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How far off the focus (units) a bead has gone over into what lies behind it: the whole chain stands round you down to Z -7.5, then it goes from
// outside in, and a few are left behind the helix at the end. In your room it ends nearer, and at once. The clusters behind it (dnaFar) reach
// DNA_DEEP times as far
const DNA_DEEP = 1.45, dnaOut = Z => 10.5 + 5.5 * _dsm(-7.1, -7.5, Z) + 6 * _dsm(-7.6, -8.3, Z);
// how fast the far ones sink into the blue behind them, a unit: thick air while they are a crowd, clear when only a few stand about
const dnaThick = Z => .23 * Math.pow(.42, _dsm(-6.75, -7.45, Z)) * Math.pow(.3, _dsm(-7.45, -8.35, Z));
// uNm: nanometres to a view unit. uAir: how fast the far ones sink into the blue behind them (a unit), from how far off (units from
// your seat), the radius round the focus where they are gone, and how much of all but the bare stretch has sunk away at the end. The
// stretch itself stands in clear air. In AR nothing goes blue or dark: it thins out before your room
// uSpelt: how far the letters have come out in their own colours. uHue: the nucleus paints this stretch of thread lilac (its strands, sets/nucleus.js); where the beads come out of it they have that colour still
const DNA_LOOK = { uNm: { value: 1 }, uAir: { value: new THREE.Vector4(.09, 1.5, 9.5, 0) }, uHue: { value: new THREE.Vector3(1, 1, 1) }, uSpelt: { value: 0 }, uDusk: { value: new THREE.Vector3() }, uUnder: { value: new THREE.Vector3() } };
// what a far thing's own colour goes over into (depth is told by colour, not by darkness: dusty mauve within the nucleus, blue violet further in), and the soft light from below that keeps a shaded side a colour: in the dusk, and in your room
const DNA_DUSK = ['#9a8fb4', '#8480b8', '#a99fbb', '#aaa1be'].map(D3.lin), DNA_UNDER = [[.13, .10, .21], [.28, .235, .31]];
const DNA_CREAM = '#dcc79c', DNA_LILAC = D3.lin('#c0b0d4').map((v, i) => v / D3.lin(DNA_CREAM)[i] - 1);   // (cream as in dna-carve.mjs; lilac as a share of it)
const _dc = h => D3.lin(h).map(v => v.toFixed(4)).join(', ');
// the thread's colours at Z, in your room or not (once a frame, nothing made)
const dnaHues = (Z, ar) => {
  const h = _dsm(-6.72, -6.2, Z), k = _dsm(-6.75, -7.35, Z), a = DNA_DUSK[2 * ar], b = DNA_DUSK[1 + 2 * ar], u = DNA_UNDER[ar], L = DNA_LILAC;
  DNA_LOOK.uHue.value.set(1 + L[0] * h, 1 + L[1] * h, 1 + L[2] * h); DNA_LOOK.uUnder.value.set(u[0], u[1], u[2]);
  DNA_LOOK.uDusk.value.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
};
// What is told once a corner, so that a pixel pays little: vAir: x how much of a thing has gone over into the colour behind it, y how far
// it has fallen apart, z how much of the grain it takes. Colours are the model's own (dna-carve.mjs: CREAM, TAN; dna-bead.mjs: HISTONE)
const DNA_HEAD = `#define DNA_UNREAD vec3(0.352, 0.202, 0.133)
uniform float uNm, uSpelt; uniform vec4 uAir; uniform vec3 uHue, uDusk, uUnder; varying vec3 vAir, vDusk, vGlow; varying vec4 vWear;
#ifndef DNA_REST
#define DNA_REST 1.0
#endif
vec3 dnaAt(vec3 p) { return (uCI * (modelMatrix * vec4(p, 1.0))).xyz; }
vec3 dnaWay(vec3 v) { return normalize(mat3(uCI) * (mat3(modelMatrix) * v)); }
float dnaOff(vec3 p) { vec3 a = vec3(${DNA_BARE[0].map(v => v.toFixed(1)).join(', ')}), d = vec3(${DNA_BARE[1].map(v => v.toFixed(1)).join(', ')}) - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
// P: the place in nanometres; far: how many times as far as the chain it may stand. A far thing goes over into the dusk's own violet and a little into
// what lies behind it, never into it whole: it would still hide what stands behind it, as a black shape. At the far edge it thins out instead
// (vAir.y, a share of the pixel: DNA_GONE); in your room, where nothing goes dark, over a short way, so that what stands there stands whole
void dnaAir(vec3 P, float far) {
  vec3 c = dnaAt(P); float f = dnaOff(P), d = max(distance(c, uSeat) - uAir.y, 0.0), a = (1.0 - exp2(-uAir.x * d * (1.0 + 0.16 * d))) * smoothstep(12.0, 48.0, f), z, r = length(c) / (uAir.z * far * mix(1.0, 0.8 - 0.8 * uAir.w, uMed.w));
  a = max(a, DNA_REST * uAir.w * smoothstep(3.0, 17.0, f)); z = min(a * (0.5 + 0.8 * a), 0.9) * (1.0 - 0.2 * uMed.w);
  a = 1.0 - (1.0 - 0.5 * a) * (1.0 - 0.35 * smoothstep(0.45, 1.0, r));
  vAir = vec3(max(a * (1.0 - uMed.w), uShare), max(smoothstep(mix(0.74, 0.93, uMed.w), 1.0, r), uMed.w * (1.0 - clamp(9.0 * (uEdge.x - dot(c, c) * uEdge.y), 0.0, 1.0))), z); vCol.rgb *= uHue * (1.0 + 0.2 * uMed.w);
}
// what lies past 16 units from your seat is drawn nearer along the same look, the same size: the far sphere stands at 33. How much nearer
float dnaPull(inout vec3 P) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = dnaAt(P) - uSeat; float d = length(e), x = max(d - 16.0, 0.0), f = (min(d, 16.0) + 14.0 * x / (x + 14.0)) / d; P += (e * M) * ((f - 1.0) / dot(M[0], M[0])); return f;
}
// what a pixel would else work out for itself: a part z of the dusk in its colour, the soft light from below in that colour, how much
// relief is left, how much key light the side it stands on gets (n: which way it looks; w: how that changes across a band)
void dnaTone(vec3 n, float z) {
  vDusk = uDusk * z; vCol.rgb *= 1.0 - z; vGlow = (vCol.rgb + vDusk) * uUnder; vWear = vec4(1.8 - 0.6 * z, clamp(1.0 + 2.2 * dot(n, uKey), 0.1, 1.0), 0.0, 0.25 * z); vAir.y = 1.0 - vAir.y;
}
// the edge: a little deeper in the thing's own colour, more so before your room. n: which way it looks, model's frame
void dnaEdge(vec3 P, vec3 n) { float nv = max(dot(dnaWay(n), normalize(uSeat - dnaAt(P))), 0.0); vCol.rgb *= mix(vCol.rgb * 0.5 + 0.25, vec3(1.0), clamp(nv * mix(3.2, 1.9, uMed.w), 0.0, 1.0)); }
`;
// (this air stands in place of the look's own, which shuts at 14 units)
const DNA_FILL = 'varying vec3 vAir, vDusk, vGlow; varying vec4 vWear; void dnaFill(inout Surf s) { s.glow = vGlow * ((0.55 - 0.45 * s.N.y) * s.ao); }\n';
const DNA_GO = 'dnaFill(s); d3Hz.x = vAir.x;', DNA_GONE = `d3Hz = vec2(vAir.x, 1.0);
#ifdef D3_SOFT
  d3Cov *= vAir.y; if (d3Cov < 0.2) discard;   // (while the set melts in or out there are no samples to leave out: what is not there would still hide what is behind it)
#else
  if (vAir.y < 0.5) discard;
#endif
`;   // (D3_SOFT: a base that takes an edge as a share of the pixel, d3Cov; soft: true asks for it)
const DNA_WENT = DNA_GONE.replace('vAir.y < 0.5', 'vAir.y < 0.2 + 0.6 * b.z');   // (a thing that wears a picture: without soft edges its hollows go first, its strands last, not all of it at once)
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
// way to the reader, 4 on from there, down behind everything, 5 from the last bead to the left spool, 6 round that one, 7 round the right
const DNA_WHERE = { 1: [0, 0, 0], 2: PL.dna.reader.at, 4: [-36, -5, -20], 5: [-42, -2, 0], 6: PL.dna.spools[1].at, 7: PL.dna.spools[0].at }, dnaCarved = kind => dnaFrom(DNA_WHERE[kind], 2.2, FORMS.stats('dna.turn').px[3] * (kind === 4 ? 1.9 : kind === 5 ? 1.6 : 1));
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
// all: the coarsest too says where it grows from (aFrom), so one program draws them all; order }
function* dnaCrowd(name, o) {
  const c = FORMS.crowd(name), L = [], P = FORMS.stats(c.of).px, last = P.length - 1, four = (a, i) => a.subarray(4 * i, 4 * i + 4), W = [];
  for (let i = 0; i < c.n; i++) { if (i % 8 === 7) yield; const p = [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]]; W.push({ s: P.map((px, l) => (o.may && !o.may(i, l) ? -99 : o.from ? o.from(i, l, p) : dnaFrom(p, o.size, px))), out: dnaTill(p, o.r) }); }
  for (let l = 0; l <= last; l++) {
    const I = []; for (let i = 0; i < c.n; i++) { const w = W[i], a = w.s[l], b = Math.max(w.out, ...w.s.slice(0, l)); if (a > b && a > -90) I.push([i, a, b]); }
    yield; const r = yield* dnaRuns(`${name} ${l}`, FORMS.geo(c.of, l), I, { iPos: [4, i => four(c.pos, i)], iQuat: [4, i => four(c.quat, i), c.quat.constructor, true], iTint: [4, i => four(c.tint, i), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] }, g => { const m = o.mat(l, g); if (l < last || o.all) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m; }, (o.order || 0) + .01 * (last - l)); if (r) L.push(r);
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

// ---- the two pictures ------------------------------------------------------------------------------------------------------------
// Both hold the same four numbers a point (models/dna-cards.mjs): which way the skin looks (r, g), how light it is (b), how much of
// the point is covered (a). DNA_TONED, at the corners, after dnaTone: the colour a point has at b = 0 (vDusk) and what b adds to it (vCol): the strands' own
// at 1, warmer the darker, as a pale thing is in its own hollows.
// DNA_WORN puts it on a flat thing: vTa, vTb its right and its up; far off it goes over into the dusk's colour and keeps its lights and darks
const DNA_TONED = 'void dnaToned() { vec3 c = vCol.rgb; vCol.rgb = c * vec3(1.0, 1.245, 1.14) + vDusk * 0.75; vDusk = vDusk * 0.25 - c * vec3(0.0, 0.245, 0.14); vGlow = uUnder; vWear.y *= 0.5; vWear.w += 0.3; }\n';
const DNA_WORN = 'vec2 e = (b.xy - 0.5) * vWear.x; s.N += vTa * e.x + vTb * e.y; s.sun = vWear.y + vWear.y * b.z; s.ao = vWear.w + 0.7 * b.z; s.alb = vDusk + s.alb * b.z; dnaFill(s); s.glow *= s.alb;';
const dnaTex = (name, s, t) => { const x = FORMS.tex(name); x.wrapS = s ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; x.wrapT = t ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return { value: x }; };   // (set before it first goes to the card)
const dnaMat = (geo, family, move, body, uniforms, defines, more) => { const m = D3.mat(family, { geo, crowd: geo.attributes.iPos !== undefined, move, body, uniforms: { ...DNA_LOOK, ...uniforms }, ...more }); for (const k of defines || []) m.defines[k] = 1; return m; };
// a flat shape made here: at(row 0..1, side 0..1) -> its place; flips: which way its faces look
const dnaFlat = (pos, idx) => {
  const v = pos.length / 3, g = new THREE.BufferGeometry(), put = (k, s, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)), fill = q => { const o = new Uint8Array(4 * v); for (let j = 0; j < v; j++) o.set(q, 4 * j); return o; };
  put('position', 3, Float32Array.from(pos)); put('aN', 2, new Int16Array(2 * v), true); put('aUv', 2, new Uint16Array(2 * v), true); put('aCol', 4, fill([255, 255, 255, 200]), true); put('aBake', 4, fill([255, 255, 255, 0]), true); put('aKind', 4, fill([0, 0, 0, 0]), true);
  g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400); return g;
};

// ---- the beads ---------------------------------------------------------------------------------------------------------------
// The body, a net: the thread round it is a band (dnaRing), round the two beside the bare stretch the carved helix itself (helix.js).
// A crowd's tint is the bodies' alone
const DNA_BODY = `${DNA_HEAD}void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 P = at.xyz + d3Turn(q, p), N = d3Turn(q, n); if (vKind.x < 2.5) vCol.rgb /= iTint.rgb * iTint.rgb;
  if (abs(vKind.x - 2.0) < 0.5) vCol.rgb = mix(DNA_UNREAD, vCol.rgb, uSpelt);
  dnaEdge(P, N); dnaAir(P, 1.0); dnaTone(vec3(0.0), vAir.z); vAir.z = step(2.5, vKind.x) * step(vKind.x, 4.5); vKind.y = 0.0; p *= dnaPull(at.xyz);
}`;
const DNA_BARED = `${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb += vDusk * s.ao; s.ao += 0.12; dnaFill(s); ${DNA_GONE} }`;
// (a protein near by: its residues as a fine knobbly grain, 0.6 nm each, darker between them. DNA_REST: it sinks into the dusk no more than the helix that runs into it, or the strands change colour at the joint)
const DNA_PLAIN = `${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = s.alb * (1.0 + vAir.z * (0.6 * d3G.z - 0.34)) + vDusk; s.ao += 0.2; ${DNA_GO} }`;
const dnaKnobbly = () => ({ grain: true, uniforms: { ...DNA_LOOK, uGrainK: { value: .125 }, uGrainA: { value: .6 } } });
// The picture: a card that faces you, its middle nearer to you than its corners, about as the bead bulges. dna.bead holds the bead from 10 x 10 sides
// (models/dna-cards.mjs, lookOf and sidesOf: the same sums): the three about the way you look are found, the two nearest are mixed; how much
// of each says how much nearer it is than the third, so nothing jumps when they change. The bead is the same again turned by half a turn about its front
const DNA_CARD = { from: 8, half: 5.9 }, DNA_CARDV = `${DNA_HEAD}${DNA_TONED}varying vec3 vTa, vTb; varying vec4 vAB;
vec3 cardLook(vec2 c) { vec2 u = 2.0 * c / 9.0 - 1.0, x = 0.5 * vec2(u.x - u.y, u.x + u.y); return normalize(vec3(x, max(0.0, 1.0 - abs(x.x) - abs(x.y)))); }
void cardSides(vec3 d, out vec3 r, out vec3 u) { float k = 1.0 / (1.0 + d.z); r = vec3(1.0 - d.x * d.x * k, -d.x * d.y * k, -d.x); u = vec3(r.y, 1.0 - d.y * d.y * k, -d.y); }
vec2 cardAt(vec2 c, vec3 p) { vec3 r, u; cardSides(cardLook(c), r, u); return (c + 0.5 + 0.4975 * vec2(dot(p, r), dot(p, u))) / 10.0; }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz, d = d3Turn(vec4(-q.xyz, q.w), normalize((eye - dnaAt(at.xyz)) * (mat3(uCI) * mat3(modelMatrix)))), r, u, f = vec3(1.0, vec2(d.z < 0.0 ? -1.0 : 1.0)); d *= f; cardSides(d, r, u);
  // (a bead is a flat round thing, 11 by 5.4 nm: the card stands in the plane its outline lies in, and bulges from there as far as the bead does; else two that lie on each other would cut into each other)
  float e = 1.0 - d.z * d.z + 4.15 * d.z * d.z; vec3 S = r * p.x + u * p.y, P = S + d * (0.932 * p.z / sqrt(e) - 3.15 * d.z * S.z / e), b; vec2 o = d.xy / (abs(d.x) + abs(d.y) + d.z), g = 4.5 * vec2(o.x + o.y, o.y - o.x) + 4.5, i = clamp(floor(g), 0.0, 8.0), t = g - i, m = t.x > t.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0), A = i, B = i + 1.0;
  b = t.x > t.y ? vec3(1.0 - t.x, t.x - t.y, t.y) : vec3(1.0 - t.y, t.y - t.x, t.x); float lo = min(b.x, min(b.y, b.z)); if (b.x <= lo) { A = i + m; b.x = b.y; } else if (b.z <= lo) { B = i + m; b.z = b.y; }
  vAB = vec4(cardAt(A, P), cardAt(B, P)); vUv = vec2(smoothstep(0.2, 0.8, (b.z - lo) / max(b.x + b.z - 2.0 * lo, 1e-3)), 0.0);
  p = P * f * (${DNA_CARD.half.toFixed(1)} * smoothstep(0.0, 0.3, iWin.x - uZ)); n = d * f; vTa = dnaWay(d3Turn(q, r * f)); vTb = dnaWay(d3Turn(q, u * f));   // (it swells out of the thread as it comes)
  vCol.rgb = vec3(${_dc(DNA_CREAM)}) * iTint.rgb * iTint.rgb; vBake.x = 1.0; dnaAir(at.xyz, iTint.a < 0.75 ? ${DNA_DEEP.toFixed(2)} : 1.0); dnaTone(vec3(0.0), vAir.z); dnaToned(); p *= dnaPull(at.xyz);
}`;
const DNA_CARDF = `uniform sampler2D uBead; varying vec3 vTa, vTb; varying vec4 vAB; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) { vec4 b = mix(texture2D(uBead, vAB.xy, 0.5), texture2D(uBead, vAB.zw, 0.5), vUv.x);
#ifdef D3_SOFT
  d3Cov = clamp(2.0 * b.a - 0.5, 0.0, 1.0);
#else
  if (b.a < 0.5) discard;
#endif
  ${DNA_WORN} ${DNA_WENT} }`;
const dnaCards = (name, items, at, thin) => { const g = thin ? dnaFlat([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 1, 3, 2]) : dnaFlat([[1, 0], [.5, .8]].flatMap(([a, z]) => [-a, -a, z, a, -a, z, a, a, z, -a, a, z]), [0, 1, 4, 1, 5, 4, 1, 2, 5, 2, 6, 5, 2, 3, 6, 3, 7, 6, 3, 0, 7, 0, 4, 7, 4, 5, 6, 4, 6, 7]); return dnaRuns(name, g, items, at, q => dnaMat(q, 'dry', DNA_CARDV, DNA_CARDF, { uBead: dnaTex('dna.bead', 0, 0) }, ['D3_GROWN'], { soft: true }), 1); };
// the beads of some crowds as numbers: place, size, turn; their middle; the turn of the pictures' frame (dna.frame: the middle, the front, the side, the axis);
// and from which Z to which each is what: card, near (its thread as a band round its body), and which of the body's levels. Kept for the clusters further out
const _dbQ = new THREE.Quaternion(), _dbTurn = new THREE.Quaternion(), _dbAt = new THREE.Vector3(), DNA_HAD = {};
function* dnaAll(names) {
  const key = names.join(); if (DNA_HAD[key] && DNA_HAD[key].of === FORMS.crowd(names[0])) return DNA_HAD[key].B;
  const F = FORMS.anchor('dna.frame'), P = FORMS.stats('dna.spool').px, B = [], qf = _dbTurn.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...F.slice(3, 6)), new THREE.Vector3(...F.slice(6, 9)), new THREE.Vector3(...F.slice(9, 12)))).clone();
  for (const name of names) {
    const c = FORMS.crowd(name), by = c.quat instanceof Float32Array ? 1 : c.quat instanceof Int8Array ? 127 : 32767, tb = c.tint instanceof Float32Array ? 1 : c.tint instanceof Uint16Array ? 65535 : 255;
    for (let i = 0; i < c.n; i++) {
      if (i % 8 === 7) yield; const at = [0, 1, 2].map(k => c.pos[4 * i + k]), k = c.pos[4 * i + 3], q = [0, 1, 2, 3].map(e => c.quat[4 * i + e] / by), own = name === 'dna.spools' && i >= c.n - 2 ? 6 + i - c.n + 2 : 0; _dbQ.set(...q).normalize(); _dbAt.set(F[0], F[1], F[2]).multiplyScalar(k).applyQuaternion(_dbQ);
      const hub = [at[0] + _dbAt.x, at[1] + _dbAt.y, at[2] + _dbAt.z], z = P.map(px => dnaFrom(hub, 11, px)), out = dnaTill(hub, 6), near = own ? dnaCarved(own) : z[z.length - 1] < -8.1 ? -99 : z[z.length - 1];
      B.push({ at, k, q, hub, face: _dbQ.clone().multiply(qf).toArray(), tint: [0, 1, 2].map(e => c.tint[4 * i + e] / tb), own, out, near: [near, out], card: [dnaFrom(hub, 11, DNA_CARD.from), Math.max(out, near)], ...Object.fromEntries(z.map((from, l) => [l, [own && l === z.length - 1 ? near : Math.min(from, near), Math.max(out, z[l - 1] || -99)]])) });
    }
  } DNA_HAD[key] = { of: FORMS.crowd(names[0]), B }; return B;
}
const dnaSpan = (B, what) => B.map((b, i) => [i, ...b[what]]).filter(e => e[1] > e[2] && e[1] > -90);
function* dnaBeads(names) {
  const B = yield* dnaAll(names), tag = names[0], win = { iWin: [2, (i, e) => [e[1], e[2]]] }, L = [];
  L.push(yield* dnaCards(`${tag} cards`, dnaSpan(B, 'card'), { iPos: [4, i => [...B[i].hub, B[i].k]], iQuat: [4, i => B[i].face], iTint: [4, i => [...B[i].tint, 1]], ...win }));
  for (const l of [2, 1, 0]) { yield; L.push(yield* dnaRuns(`${tag} ${l}`, FORMS.geo('dna.spool', l), dnaSpan(B, l), { iPos: [4, i => [...B[i].at, B[i].k]], iQuat: [4, i => B[i].q], iTint: [4, i => [...B[i].tint, 1]], ...win }, g => dnaMat(g, 'dry', DNA_BODY, DNA_BARED, null, ['D3_GROWN'], { soft: true }), 1.03 - .01 * l)); }
  yield; L.push(yield* dnaRuns(`${tag} round`, dnaBandOf(DNA_ROWS.round), dnaSpan(B, 'near').filter(e => !B[e[0]].own), { iPos: [4, i => [...B[i].hub, B[i].k]], iQuat: [4, i => B[i].face], iTint: [4, () => [1, 1, 1, 1]], ...win }, g => dnaMat(g, 'dry', dnaRing(), DNA_BANDF, { uCord: dnaTex('dna.cord', 0, 1) }, ['D3_GROWN'], { soft: true }), 1.015));
  return dnaPart(L.filter(Boolean), { of: 'dna.spool', P: [...FORMS.stats('dna.spool').px, DNA_CARD.from], tris: [0, 1, 2].map(l => FORMS.geo('dna.spool', l).userData.tris).concat(10) });
}

// ---- the thread between them, and round them ------------------------------------------------------------------------------------
// Every piece a bent line of four points: a band that faces you, on it the carved thread seen from the side (dna.cord), turned as the thread
// turns there and seen from where you are: a screw seen from further round is the same screw further along. The numbers: the anchor
// dna.links (models/dna.mjs): a place, the bend, a direction to count the turn from, what it is
const DNA_BAND = `${DNA_HEAD}${DNA_TONED}attribute vec4 iA, iB, iC; varying vec3 vTa, vTb;
vec3 dnaBent(float t) { float u = 1.0 - t; return 3.0 * u * u * t * iA.xyz + 3.0 * u * t * t * iB.xyz + t * t * t * iC.xyz; }
vec3 dnaAlong(float t) { float u = 1.0 - t; return normalize(u * u * iA.xyz + 2.0 * u * t * (iB.xyz - iA.xyz) + t * t * (iC.xyz - iB.xyz)); }
float dnaRound(vec3 T, vec3 f) { vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)); return atan(dot(f, cross(T, N)), dot(f, N)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); float t = p.x;
  // (where it comes nearest to running straight at you it turns sharply in the picture: its rows are laid close there)
  { vec3 l = normalize(((uCI * vec4(cameraPosition, 1.0)).xyz - dnaAt(at.xyz + dnaBent(0.5))) * M); float k = 0.5, least = 2.0; for (int i = 1; i < 10; i++) { float g = 0.1 * float(i), w = length(cross(l, dnaAlong(g))); if (w < least) { least = w; k = g; } } float r = t < k ? (t - k) / k : (t - k) / (1.0 - k); t = k + (t < k ? k : 1.0 - k) * mix(r, r * abs(r), 1.0 - smoothstep(0.15, 0.6, least)); }
  float e = mix(sqrt(clamp(min(t, 1.0 - t) * iC.w / 1.8, 0.0, 1.0)), 1.0, step(0.5, iQuat.w)); vec3 m = dnaBent(t), T = dnaAlong(t), o = at.xyz;   // (e: on a disc its end closes and sinks in)
  vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz, V = normalize((eye - dnaAt(o + m)) * M), s = normalize(cross(V, T)), f = cross(T, s), T2 = dnaAlong(0.5), e2 = normalize((eye - dnaAt(o + dnaBent(0.5))) * M);
  float h = max(1.2, 0.00084 * length(eye - dnaAt(o + m)) * uNm), a = dnaRound(T, f), c = dnaRound(T2, cross(T2, normalize(cross(e2, T2))));
  // (where it turns in the picture more sharply than it is wide, a hairpin seen from its edge, the inner side goes no further in than the turn is wide: else the band would cross itself there)
  float u = 1.0 - t; vec3 D = u * u * iA.xyz + 2.0 * u * t * (iB.xyz - iA.xyz) + t * t * (iC.xyz - iB.xyz), G = 2.0 * (u * (iB.xyz - 2.0 * iA.xyz) + t * (iC.xyz - 2.0 * iB.xyz + iA.xyz)); D -= V * dot(D, V);   // (its way and how that bends, both a third)
  float into = dot(G, s), x = p.y * (p.y * into > 0.0 ? min(1.0, 3.0 * dot(D, D) / (h * max(abs(into), 1e-4))) : 1.0);
  a = c + mod(a - c + 3.1415927, 6.2831853) - 3.1415927; vUv = vec2(0.5 + 0.5 * x, (iA.w + iB.w * t - a) / 12.566371); vKind.xy = vec2(x, 0.0); p = m + s * (x * h * e); n = f; vTa = normalize(M * s); vTb = normalize(M * T);
  p += T * ((t - 0.5) * 0.3 * step(0.5, iQuat.w));   // (pieces of one line overlap by a hair, or a dark line shows between them)
  q = vec4(0.0, 0.0, 0.0, 1.0); vCol.rgb = vec3(${_dc(DNA_CREAM)}); vBake.x = 1.0; dnaAir(o + m, iQuat.w < -0.1 ? ${DNA_DEEP.toFixed(2)} : 1.0); p -= m; m += o; p *= dnaPull(m); p += m - o; dnaTone(vec3(0.0), vAir.z); dnaToned();
  vKind.z = 0.5 * h * uPx * projectionMatrix[1][1] / (uNm * length(eye - dnaAt(o + dnaBent(t))));   // (half as many pixels as it is half wide: how sharp its edge is)
  vKind.w = smoothstep(0.9, 4.2, vKind.z) * (1.0 - smoothstep(0.95, 0.997, abs(dot(V, T))));   // (thinner than that it is a plain line, its two strands would only flicker; and where it runs straight at you, all its rounds in one place)
}`;
const DNA_BANDF = `uniform sampler2D uCord; varying vec3 vTa, vTb; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) {
  float x = vKind.x * vKind.x; vec4 b = texture2D(uCord, vUv, 0.4); b.xyz = mix(vec3(vUv.x, 0.5, 0.42 + 0.5 * x), b.xyz, vKind.w);
#ifdef D3_SOFT
  d3Cov = clamp(min(0.7 + (1.02 - x) * vKind.z, 2.2 * b.a - 0.8), 0.0, 1.0);
#else
  if (b.a < 0.5) discard;
#endif
  ${DNA_WORN} ${DNA_WENT}
}`;
// Round a bead: one band the whole way, a plain screw (dna.round, models/dna-bead.mjs, RING). Seen from the side its rounds fold back on themselves at both
// edges of the bead: the rows are laid close where it turns in the picture (ringOut), and the inner edge goes no further in than the turn is wide, so that the
// outer one closes round it as the thread's own round side does. The side that lies on the body is in its shade
const dnaRing = () => { const [x, y, R, a, b, h, dh, w, dw] = FORMS.anchor('dna.round').map(v => (Number.isInteger(v) ? v.toFixed(1) : String(v))); return `${DNA_HEAD}${DNA_TONED}varying vec3 vTa, vTb;
// u: round from where it is nearest to you; it folds back at every odd quarter turn. Of a half turn's rows .56 lie round the fold, evenly as it turns in the picture, the others evenly on the thread. ringIn: u -> half turns, ringOut back; z: how steeply you look down on it
float ringFold(float half_, float z) { return max(abs(z + (1.0 - 2.0 * mod(half_, 2.0)) * ${(+dh / +R).toFixed(4)}), 0.03); }
float ringIn(float u, float z) { float h = floor(u / 3.1415927), d = u - (h + 0.5) * 3.1415927, k = ringFold(h, z), e = atan(3.73 * k), a = abs(d); return h + 0.5 + sign(d) * (a < e ? 0.2139 * atan(sin(a), k * cos(a)) : 0.28 + 0.22 * (a - e) / (1.5708 - e)); }
float ringOut(float s, float z) { float h = floor(s), d = s - h - 0.5, k = ringFold(h, z), e = atan(3.73 * k), a = abs(d); return (h + 0.5) * 3.1415927 + sign(d) * (a < 0.28 ? atan(k * sin(a * 4.675), cos(a * 4.675)) : e + (a - 0.28) / 0.22 * (1.5708 - e)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz, C = vec3(${x}, ${y}, 0.0), E = d3Turn(vec4(-q.xyz, q.w), (eye - dnaAt(at.xyz)) * M) / (dot(M[0], M[0]) * at.w) - C;
  float o = atan(E.y, E.x), y = asin(min(${R} / max(length(E.xy), ${R}), 0.8)), ez = E.z / max(length(E.xy), 1e-3);
  vec2 g = vec2(${a}, ${b}) - o; g += y * sin(g); float u = ringOut(mix(ringIn(g.x, ez), ringIn(g.y, ez), p.x), ez), f0 = o + u - y * sin(u - y * sin(u));
  vec3 r = vec3(cos(f0), sin(f0), 0.0), m = ${R} * r + vec3(0.0, 0.0, ${h} + ${dh} * f0), T = normalize(vec3(-${R} * r.y, ${R} * r.x, ${dh})), V = normalize(E - m), s = cross(V, T); float si = max(length(s), 1e-3), into = -dot(r, s) / si; s /= si; vec3 f = cross(T, s);
  vec3 P = at.xyz + d3Turn(q, C + m) * at.w; float far = length(eye - dnaAt(P)), wide = max(1.2, 0.00084 * far * uNm), x = p.y * (p.y * into > 0.0 ? min(1.0, ${R} * si * si / (wide * max(abs(into), 1e-3))) : 1.0);
  float shade = smoothstep(-0.75, 0.45, dot(normalize(0.6 * f + s * x), r)); p = C + m + s * (x * wide); n = f; vTa = dnaWay(d3Turn(q, s)); vTb = dnaWay(d3Turn(q, T)); vUv = vec2(0.5 + 0.5 * x, (${w} + ${dw} * f0 - acos(clamp(dot(f, r), -1.0, 1.0)) * (E.z > 0.0 ? -1.0 : 1.0)) / 12.566371); vKind.xy = vec2(x, 0.0);
  vCol.rgb = vec3(${_dc(DNA_CREAM)}) * mix(vec3(0.5, 0.4, 0.36), vec3(1.0), shade); vBake.x = 1.0; dnaAir(P, 1.0); p *= dnaPull(at.xyz); dnaTone(vec3(0.0), vAir.z); dnaToned(); vWear.y *= 0.45 + 0.55 * shade;
  vKind.z = 0.5 * wide * uPx * projectionMatrix[1][1] / (uNm * far); vKind.w = smoothstep(0.9, 4.2, vKind.z) * smoothstep(0.1, 0.4, si);
}`; };
const DNA_ROWS = { fine: [0, .05, .18, .34, .5, .66, .82, .95, 1], thin: [0, .1, .28, .5, .72, .9, 1], far: [0, .2, .5, .8, 1], round: Array.from({ length: 31 }, (_, i) => i / 30) };
const dnaBandOf = R => { const pos = [], idx = []; R.forEach(t => pos.push(t, -1, 0, t, 1, 0)); for (let j = 0; j + 1 < R.length; j++) { const o = 2 * j; idx.push(o, o + 2, o + 3, o, o + 3, o + 1); } return dnaFlat(pos, idx); };
// W: the pieces, 18 numbers each and their length (len)
const dnaBands = (name, rows, W, items, order) => {
  const w4 = f => [4, i => f(W[i])], at = { iPos: w4(a => [a[0], a[1], a[2], 1]), iA: w4(a => [a[3] - a[0], a[4] - a[1], a[5] - a[2], a[15]]), iB: w4(a => [a[6] - a[0], a[7] - a[1], a[8] - a[2], a[16]]), iC: w4(a => [a[9] - a[0], a[10] - a[1], a[11] - a[2], a.len]), iQuat: w4(a => [a[12], a[13], a[14], a[17]]), iTint: w4(() => [1, 1, 1, 1]), iWin: [2, (i, e) => [e[1], e[2]]] };
  return dnaRuns(name, dnaBandOf(DNA_ROWS[rows]), items, at, g => dnaMat(g, 'dry', DNA_BAND, DNA_BANDF, { uCord: dnaTex('dna.cord', 0, 1) }, ['D3_GROWN'], { soft: true }), order);
};
const dnaLong = a => { const q = [a.slice(0, 3)]; let len = 0; for (let j = 1; j <= 8; j++) { const t = j / 8, u = 1 - t; q.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * a[3 + k] + 3 * u * t * t * a[6 + k] + t * t * t * a[9 + k])); len += Math.hypot(...[0, 1, 2].map(k => q[j][k] - q[j - 1][k])); } return len; };
const DNA_THIN = [1.6, 13];   // (px a thread is wide: where it first is a line, where it takes its finer bend)
function* dnaLinks(names) {
  const name = names[0], A = FORMS.anchor(name), n = A.length / 18, W = [], thin = [], fine = [];
  for (let i = 0; i < n; i++) {
    if (i % 32 === 31) yield; const a = A.slice(18 * i, 18 * i + 18), mid = [0, 1, 2].map(k => (a[k] + 3 * a[3 + k] + 3 * a[6 + k] + a[9 + k]) / 8); a.len = dnaLong(a); W[i] = a;
    const [from, z] = DNA_THIN.map(px => dnaFrom(mid, 2.3, px)), k = a[17], out = k > 0 ? dnaCarved(k !== 3 ? k : a[0] < 0 ? 6 : 7) : dnaTill(mid, a.len / 2); if (from > Math.max(out, z)) thin.push([i, from, Math.max(out, z)]); if (z > out) fine.push([i, z, out]);
  }
  const L = [yield* dnaBands(`${name} thin`, 'thin', W, thin, 1), yield* dnaBands(`${name} fine`, 'fine', W, fine, 1.01)].filter(Boolean);
  return dnaPart(L, { P: [DNA_THIN[1], DNA_THIN[0]], tris: [16, 12] });
}
// (the strand that goes over your head is there around you only: on a page it would hang right before the camera)
const dnaAround = function* (make) { const p = yield* make; return { ...p, at(Z) { p.at(Z); if (!DIVE.xr) for (const m of p.meshes) m.visible = false; } }; };

// ---- further out: the same chain again in clusters of thirteen beads (dna.far: how many beads, then a place, a turn, which of the chain's beads the
// first is, a tone). Never in your room: what stands there stands whole and near
// (the nucleus is a ball 8 um across; where the focus lies from its middle, nm: sets/nucleus.js. What would stand outside it waits until its wall has gone into the dusk)
const DNA_NUC = [2880, 2480, 0], DNA_WALL = 4000;
function* dnaFar() {
  const A = FORMS.anchor('dna.far'), K = A[0], C = yield* dnaAll(['dna.spools', 'dna.more']), T = FORMS.anchor('dna.links'), W = [], thin = [], B = [], cards = [], q = new THREE.Quaternion(), v = new THREE.Vector3();
  for (let i = 1; i < A.length; i += 9) {
    yield; const p = A.slice(i, i + 3), first = A[i + 7], r = Math.hypot(...p), S = C.slice(first, first + K), m = [0, 1, 2].map(k => S.reduce((s, b) => s + b.hub[k], 0) / K), to = a => { v.set(a[0] - m[0], a[1] - m[1], a[2] - m[2]).applyQuaternion(q); return [v.x + p[0], v.y + p[1], v.z + p[2]]; }, late = Math.hypot(...p.map((x, k) => x + DNA_NUC[k])) > DNA_WALL - 60; q.set(...A.slice(i + 3, i + 7)).normalize();
    const come = late ? -6.85 : -6.34 - .14 * _dsm(260, 620, r), dim = .8 + .2 * A[i + 8];
    for (const b of S) { const hub = to(b.hub), out = dnaTill(hub, 6, DNA_DEEP); cards.push([B.length, come - 1e-5 * r, out]); B.push({ hub, k: b.k, face: q.clone().multiply(_dbQ.set(...b.face)).toArray(), tint: b.tint.map(x => x * dim) }); }
    for (let j = 0; j + 1 < K; j++) { const o = 18 * (first + j), a = T.slice(o, o + 18), N = v.set(a[12], a[13], a[14]).applyQuaternion(q).toArray(), l = [0, 3, 6, 9].flatMap(k => to(a.slice(o - o + k, k + 3))).concat(N, a[15], a[16], -.25); l.len = dnaLong(l); thin.push([W.length, come - .02, dnaTill(to(a.slice(3, 6)), l.len / 2, DNA_DEEP)]); W.push(l); }
  }
  const L = [yield* dnaCards('dna.far cards', cards.filter(e => e[1] > e[2]), { iPos: [4, i => [...B[i].hub, B[i].k]], iQuat: [4, i => B[i].face], iTint: [4, i => [...B[i].tint, .5]], iWin: [2, (i, e) => [e[1], e[2]]] }, true), yield* dnaBands('dna.far links', 'far', W, thin.filter(e => e[1] > e[2]), 1)].filter(Boolean), p = dnaPart(L);
  return { ...p, at(Z) { p.at(Z); if (D3.u.uMed.value.w > .5) for (const m of p.meshes) m.visible = false; } };
}

SETS.chromatin = function (K) {
  const S = PL.dna.spools[0];
  return dnaSet(K, 'chromatin', {
    parts: () => [() => dnaBeads(['dna.spools', 'dna.more']), () => dnaLinks(['dna.links']), () => dnaCrowd('dna.readers', { size: 14, r: 9, order: 1, mat: (l, geo) => dnaMat(geo, 'dry', '#define DNA_REST 0.4\n' + DNA_BODY, DNA_PLAIN, null, null, dnaKnobbly()) }), dnaFar, () => dnaAround(dnaBeads(['dna.over'])), () => dnaAround(dnaLinks(['dna.over.links']))],
    models(Z, P) {
      const at = (p, size, of, name, life) => { const px = dnaPx(p, size, Z), Q = of.P, gone = Z < dnaTill(p, size / 2); return { name, px, level: gone ? -1 : dnaLevel(px, Q, Q[Q.length - 1]), levels: Q.map((q, l) => ({ px: q, tris: of.tris ? of.tris[l] : FORMS.geo(of.of, l).userData.tris })), here: !gone, life }; };
      return [at(S.at, 11, P[0], 'dna.spool', true), at(PL.dna.reader.at, 14, P[2], 'dna.reader', true), at([12, -1, -40], 2.2, P[1], 'dna.chain', true)];
    },
    load: (Z, P) => [{ family: 'dry', share: Math.min(.75, .75 * Math.pow(10, -6.7 - Z)), over: 1.6, ops: D3.ops(P[0].meshes[1].material).f }],
  });
};
