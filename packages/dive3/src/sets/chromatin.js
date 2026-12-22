// All the way in 3, chromatin (Z -6 to -8.4): beads on a string. The tangle of spools and thread round the start of the albumin
// gene, the bare stretch between two spools, and the reader further along; the helix itself is helix.js. The models and every
// place come from data/dna.bin (models/dna.mjs), nanometres from the focus. Look: 04-cell.md, 5 and 7; notes/S9.md.

// ---- what both files of the DNA share --------------------------------------------------------------------------------------
// one surface for spool, thread, reader and helix. aKind.x: 0 and 1 round parts, 2 the letters, 3 their bonds, 9 the thread.
// Nothing here is cut: the tangle is woven under the plane, so that the bare stretch stands highest (models/dna.mjs).
// uNm: nanometres to a view unit. uStage: what the light rests on, the bare stretch: how much of its length (0..1), from how far off (nm)
// the blue shade begins, where it is full, how deep it is. uBack: how much cooler and darker the far strand and its letters stand than
// the near ones. uGone: how what is not the bare stretch is let go (D3.leave, DNA_OUT). A material's own: uDim how much of the shade it
// takes, uSpelt 0 where the letters' colours come with the copy
const DNA_LOOK = { uNm: { value: 1 }, uStage: { value: new THREE.Vector4(1, 14, 44, 0) }, uOver: { value: 0 }, uBack: { value: 0 } }, DNA_GONE = { value: 1e4 }, DNA_ENDS = { value: 1e4 }, DNA_READ = { value: 1e4 };
// everything but the bare stretch goes outside in, over these Z and radii (units), and is not drawn past DNA_END; then the far ends of the stretch itself. The reader and the thread it holds go a little sooner: the copy and the loop reach towards you
const DNA_OUT = [-7.77, -8.27, 15, 2.6], DNA_TIPS = [-8.0, -8.32, 16, 7.5], DNA_SHUT = [-7.86, -8.17, 11, 1.2], DNA_END = -8.275;
const DNA_HEAD = `uniform float uNm, uDim, uSpelt, uOver, uBack; uniform vec4 uStage;
float dnaOff(vec3 p, float l) { vec3 a = vec3(-38.0, -12.6, 0.0) * l, d = vec3(17.0, -2.5, 0.0) * l - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
// (the tangle breathes, under half a nanometre; the bare stretch and its two spools stand still)
vec3 dnaSway(vec3 p) { return 0.27 * smoothstep(17.0, 46.0, dnaOff(p, 1.0)) * sin(uT * vec3(0.52, 0.43, 0.47) + vec3(p.y * 0.031 + p.z * 0.02, p.x * 0.028 + 1.0, p.x * 0.02 + p.y * 0.026 + 2.0)); }
// P in nanometres. What lies off the stage goes into blue shade; at the very end it goes over into what stands behind it (vBake.z, beside
// the haze: none in AR, where that is your room), and one lit helix is left
// aside: a piece of thread that is not the bare stretch stands in the shade wherever it is (0..1)
void dnaShade(vec3 P, float aside) {
  float o = max(smoothstep(uStage.y, uStage.z, dnaOff(P, uStage.x)), aside), k = o * uStage.w * uDim; vCol.rgb = mix(vCol.rgb, 0.36 * vCol.rgb + dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.13, 0.20, 0.52), k); vBake.xy *= 1.0 - 0.45 * k;
  vBake.z = uMed.w > 0.5 ? 0.0 : o * uOver;
}
`;
const DNA_MOVES = `${DNA_HEAD}
#ifdef DNA_RUNG
attribute vec4 iB; attribute vec2 iC;
#endif
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
#ifdef DNA_RUNG
  // (a link's far end bent onto the place where the neighbour's own link begins: helix.js)
  float u = 2.0 * vUv.x - 1.0; vec3 c = u > 0.0 ? iB.xyz : vec3(iB.w, iC), h = floor(c / 4096.0), l = c - 4096.0 * h, t = vec3(h.x, l.x, h.y) / 4096.0 - 0.5, e = vec3(l.y, h.z, l.z) / 4096.0 - 0.5; p += abs(u) * (cross(t, p) + e); n = normalize(n + abs(u) * cross(t, n));
#endif
#ifdef DNA_RUNG
  // (what lies behind the helix's own axis, as you look at it, in cool shade: the near strand stands out before the far one)
  { mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize(((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz) * M);
    float g = uBack * smoothstep(-0.35, 0.85, -dot(v, d3Turn(q, p))); vCol.rgb *= mix(vec3(1.0), vec3(0.17, 0.24, 0.50), g); vBake.y *= 1.0 - 0.6 * g; vKind.y *= 1.0 - 0.6 * g; }
#endif
  if (vKind.x > 1.5 && vKind.x < 2.5) vCol.rgb = mix(vec3(0.38, 0.30, 0.28), vCol.rgb, max(uSpelt, smoothstep(0.0, 0.2, iWin.x - uZ)));
  at.xyz += dnaSway(at.xyz); dnaShade(at.xyz + d3Turn(q, p) * at.w, 0.0);
}`;
const dnaMat = (geo, own, defines) => { const m = D3.mat('lacquer', { geo, crowd: true, grain: true, leave: true, move: own.move || DNA_MOVES, uniforms: { ...DNA_LOOK, uGone: own.gone || DNA_GONE, uGrainK: { value: 1.1 }, uGrainA: { value: .08 }, uDim: { value: own.dim === undefined ? 1 : own.dim }, uSpelt: { value: own.spelt === undefined ? 1 : own.spelt } } }); for (const k of defines || []) m.defines[k] = 1;
  // (a surface goes over into what stands behind it by the haze or by dnaShade, whichever is more; nothing here glows)
  const put = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('dive3 chromatin: look.js writes its pixels another way now: ' + a); m.fragmentShader = m.fragmentShader.replace(a, b); };
  put('mix(c, vFar.rgb, d3Hz.x)', 'mix(c, vFar.rgb, max(d3Hz.x, vBake.z))'); put(' + uRim * (e * s.ao) + s.glow', ' + uRim * (e * s.ao)'); return m; };
// On a page the view has turned by 111 to 126 degrees when the DNA comes: the bare stretch would lie end on. So on a page the whole
// scene stands turned back by one fixed angle about the focus, and the stretch lies across the picture as it does round you
// (turned so, the tangle still lies inside the nucleus). What shows it from afar, the tile chrom.far, takes the same angle there
const DNA_YAW = 8 * -15.2, dnaYaw = () => (DIVE.xr ? 0 : DNA_YAW);   // degrees; diveAz(-7.9) turned back
const _dnaQ = new THREE.Quaternion(), _dnaUp = new THREE.Vector3(0, 1, 0);
// how wide (px, as D3.px counts them round you) a thing of `size` at p is at Z, both in nm; and the Z it first is that wide at
const DNA_SEAT = [0, .7 / .36, 1.2 / .36], dnaUnit = Z => Math.pow(10, Z) / 2e-9;   // (a view unit in nm)
const dnaPx = (p, size, Z) => { const u = dnaUnit(Z); return size / u * 370 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) / Math.max(1e-3, Math.hypot(p[0] / u, p[1] / u - DNA_SEAT[1], p[2] / u - DNA_SEAT[2])); };
function dnaFrom(p, size, px, top = -5.4, end = -8.45) {
  if (dnaPx(p, size, top) >= px) return top; let a = top, b = null;
  for (let Z = top; Z > end; Z -= .05) if (dnaPx(p, size, Z - .05) >= px) { a = Z; b = Z - .05; break; }
  if (b === null) return -99; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (dnaPx(p, size, m) >= px) b = m; else a = m; } return b;
}
// when it is let go: the haze has closed over it, or it lies behind you
const DNA_FAR = 13.1, dnaTill = (p, r, how = DNA_OUT) => {
  const d = Math.hypot(...p) - r, far = Math.log10(2e-9 * Math.max(1, d) / DNA_FAR), back = p[2] > r ? Math.log10(2e-9 * (p[2] - r) / 3.4) : -99;
  let a = how[0], b = how[1]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (D3.leave(m, ...how) * dnaUnit(m) < d) b = m; else a = m; } return Math.max(far, back, D3.leave(how[1], ...how) * dnaUnit(how[1]) < d ? a : -99);
};
// copies of one geometry that come and go: src the geometry, items [[number, from, to], ..], at: { name: [items a copy, fill(n, item) ->
// numbers, type] }. The card is given only the run from the first one that is there to the last: they lie in the order they come, and
// the run may start at any sixteenth of them (the same arrays read from another place, so nothing is sent again)
const DNA_STEPS = 16;
function* dnaRun(name, src, items, at, mat, order) {
  const I = items.slice().sort((p, q) => q[1] - p[1] || q[2] - p[2] || p[0] - q[0]), n = I.length; if (!n) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * n); for (let j = 0; j < n; j++) { if (j % 256 === 255) yield; a.set(fn(I[j][0], I[j]), w * j); } A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  const G = [], from = []; for (let s = 0; s < Math.min(DNA_STEPS, n); s++) {
    const o = Math.floor(s * n / DNA_STEPS), g = new THREE.InstancedBufferGeometry(); if (s && o === from[from.length - 1]) continue; if (s % 4 === 3) yield; from.push(o); g.name = `${name} ${s}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], o * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = 0; G.push(g);
  }
  yield; const q = new THREE.Mesh(G[0], mat(G[0])), tris = src.userData.tris; q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  const ends = Float64Array.from(I, e => e[2]).sort(), past = z => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (ends[m] < z) a = m + 1; else b = m; } return a; };   // (how many end before z)
  return { q, G, n, tris, at(Z) {
    const z = Z + D3.meltW(Z);   // (one whose time is over stays while the next level comes in over it: D3.melt)
    let a = 0, b = n; while (b > 0 && I[b - 1][1] < Z) b--; while (a < b && I[a][2] >= z) a++; q.visible = b > a; if (b <= a) return;
    let s = from.length - 1; while (from[s] > a) s--; q.geometry = G[s]; G[s].instanceCount = b - from[s];
    D3.melting(q.material, I[b - 1][1] < z || past(z) > past(Z));
  } };
}
const dnaSum = L => { let draws = 0, tris = 0; for (const l of L) if (l.q.visible) { draws++; tris += l.q.geometry.instanceCount * l.tris; } return { draws, tris }; };
// a crowd whose every copy takes the level its own size on the screen asks for. crowd: its name; o { size (nm), r (nm, its half
// height), mat(level, geo, last), first(copy, its first Z in the file) -> px of its birth, instead of the last level's, near [nm] (how far from the focus the finest levels go at most), grown (true: the last
// level grows out of its aFrom too), more(crowd) -> more arrays a copy, as dnaRun has them, order, goes (how it is let go, instead of DNA_OUT), sooner(p, l) (what a copy's px for level l is taken times) }
function* dnaCrowd(name, o) {
  const c = FORMS.crowd(name), L = [], P = FORMS.stats(c.of).px, last = P.length - 1, W = [], more = o.more ? yield* diveOf(o.more(c)) : {}, four = (a, i) => a.subarray(4 * i, 4 * i + 4);
  for (let i = 0; i < c.n; i++) { if (i % 8 === 7) yield; const p = [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]], k = c.pos[4 * i + 3]; W.push({ s: P.map((px, l) => (o.near && Math.hypot(...p) > (o.near[l] || 1e9) ? -99 : dnaFrom(p, o.size * k, (l === last && o.first ? o.first(i, c.win[2 * i]) : px) * (o.sooner ? o.sooner(p, l) : 1)))), out: Math.max(dnaTill(p, o.r * k, o.goes), c.win[2 * i + 1]) }); }
  for (let l = 0; l <= last; l++) {
    yield; const I = []; for (let i = 0; i < c.n; i++) { const w = W[i], a = w.s[l], b = Math.max(w.out, ...w.s.slice(0, l)); if (a > b && a > -90) I.push([i, a, b]); }
    yield; I.sort((p, q) => q[1] - p[1] || p[0] - q[0]); const half = l && l < last && I.length > 60 ? I.length >> 1 : I.length;   // (the crowded levels in two runs)
    for (const J of [I.slice(0, half), I.slice(half)]) { yield; const r = yield* dnaRun(`${name} ${l}`, FORMS.geo(c.of, l), J, { iPos: [4, i => four(c.pos, i)], iQuat: [4, i => four(c.quat, i), c.quat.constructor, true], iTint: [4, i => four(c.tint, i), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]], ...more }, g => { const m = o.mat(l, g, last); if (l < last || o.grown) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m; }, (o.order || 0) + .01 * (last - l)); if (r) L.push(r); }
  }
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), of: c.of, P, at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}
// the bones of a set of the DNA: its frame, its parts, what the tests ask. parts(): makers of { meshes, at(Z), counts() }, models(Z), load(Z)
function dnaSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), nm = 2e-9 / Math.pow(10, L); let P = [];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: ['dna'], far: o.far || null, prime: [], labels: [], mats: [], nm,
    // (parts() gives a maker of each, a generator or not)
    *build() {
      P = []; for (const make of o.parts(set, nm)) { const p = yield* diveOf(make()); P.push(p); for (const m of p.meshes) { m.scale.setScalar(nm); set.group.add(m); set.mats.push(m.material); } set.prime.push(...p.geos); yield; }
    },
    update(S) {
      const Z = S.dz, ease = (a, b) => { const x = Math.min(1, Math.max(0, (a - Z) / (a - b))); return x * x * (3 - 2 * x); }, k = ease(-7.45, -8.3);
      DNA_LOOK.uNm.value = dnaUnit(Z); DNA_LOOK.uStage.value.set(1 - .5 * k, 15 - 12 * k, 46 - 34 * k, .8 * ease(-6.45, -7.15) + .1 * k); DNA_LOOK.uOver.value = ease(-7.96, -8.28); DNA_LOOK.uBack.value = ease(-7.6, -8.05); DNA_GONE.value = D3.leave(Z, ...DNA_OUT); DNA_ENDS.value = D3.leave(Z, ...DNA_TIPS); DNA_READ.value = D3.leave(Z, ...DNA_SHUT);
      set.group.quaternion.set(...DIVE.Q[key]); if (!DIVE.xr) set.group.quaternion.premultiply(_dnaQ.setFromAxisAngle(_dnaUp, dnaYaw() * Math.PI / 180));
      for (const p of P) p.at(Z);
    },
    drawn: o.drawn,
    load(Z) { const l = P.length ? o.load(Z, P) : [], sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0)); if (sum > most) for (const x of l) x.share *= most / sum; return l; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: o.models(Z, P) }; for (const p of P) { const q = p.counts(Z); c.draws += q.draws; c.tris += q.tris; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
}
const dnaLevel = (px, P, from) => (px < from ? -1 : Math.max(0, P.findIndex(q => px >= q) < 0 ? P.length - 1 : P.findIndex(q => px >= q)));

// the thread between the spools: every piece a bent line of four points, as a round rope of six sides where it is wide on the
// screen (39 px) and as a ribbon that faces you, shaded round, before that (3 px). The bare stretch is a finer rope from 11 px on, with
// the two strands and the two grooves of the helix it is going to be, deep enough to see. One geometry copied a piece; the numbers: the
// anchor dna.threads (models/dna.mjs says what they are). The stretch's rope goes in as its rungs open out of it (helix.js)
const DNA_MOVE = `${DNA_HEAD}
attribute vec4 iA, iB, iC;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float t = p.x, u = 1.0 - t, shrink = 1.0; vec3 b = iA.xyz, c = iB.xyz, d = iC.xyz;
  vec3 m = 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d, T = normalize(u * u * b + 2.0 * u * t * (c - b) + t * t * (d - c)); m += dnaSway(at.xyz + m);
  if (iQuat.w > 0.5) {   // (its width on the screen, as dnaPx has it: from iQuat.w pixels on its rungs come, and grow in the 0.2 decades look.js gives a copy)
    vec4 c4 = modelMatrix * vec4(at.xyz + m, 1.0); shrink = 1.0 - smoothstep(0.0, 0.2, 0.30103 * log2(2.2 * length(mat3(uCI) * modelMatrix[0].xyz) * 1427.8 / (distance((uCI * c4).xyz, uSeat) * iQuat.w)));
  }
  float r = mix(0.98, 1.0, step(iC.w, 0.01)) * shrink;
#ifdef DNA_RIBBON
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = (((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz + m, 1.0))).xyz)) * M;
  vec3 s = normalize(cross(e, T)), f = cross(T, s); n = normalize(p.y * s + 0.45 * f); p = m + s * p.y * r; vKind.x = 0.0;
#else
  vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)), B = cross(T, N); 
  // (its corners run along the two strands: p.y the turn from the middle of the wide groove, p.z how far out; vKind.w the slope there)
  float w = 6.2831853 * (iA.w + t * iB.w + p.y), g = step(0.01, abs(iB.w)) * smoothstep(0.0, DNA_DEEP, iWin.x - uZ) * (1.0 - 0.85 * iC.w), cw = cos(w), sw = sin(w); vec3 o = N * cw + B * sw;
  n = normalize(o - (B * cw - N * sw) * (vUv.x * 4.0 - 2.0) * g); p = m + o * r * mix(1.0, p.z, g); vCol.rgb *= mix(1.0, vUv.y, g); vCol.gb *= mix(vec2(1.0), vec2(0.8, 0.5) + vec2(0.2, 0.5) * vUv.y, g);
#endif
  q = vec4(0.0, 0.0, 0.0, 1.0); dnaShade(at.xyz + p, iC.w);
}`;
function* dnaThread() {
  // three crowds of it: [rows, sides, px it comes at]: the bare stretch's rope, the others', the ribbon all begin as. aside: how far in the shade
  const A = FORMS.anchor('dna.threads'), n = A.length / 18, P = [39, 3], BARE = 11, I = [[], [], [], []], W = [], ASIDE = [.86, 0, .78, .86];
  for (let i = 0; i < n; i++) {
    if (i % 8 === 7) yield;
    const a = A.slice(18 * i, 18 * i + 18).map((v, k) => (k === 15 ? v / 1000 : k === 17 ? v : v / 100)), mid = [0, 1, 2].map(k => a[k] + (3 * a[3 + k] + 3 * a[6 + k] + a[9 + k]) / 8), bare = a[17] === 1, s = [bare ? BARE : P[0], P[1]].map(px => dnaFrom(mid, 2.2, px));
    let out = bare ? -8.45 : dnaTill(mid, 9, a[17] === 2 ? DNA_SHUT : DNA_OUT); if (bare) out = Math.max(out, Math.min(...[0, .5, 1].map(t => { const u = 1 - t; return dnaFrom([0, 1, 2].map(k => a[k] + 3 * u * u * t * a[3 + k] + 3 * u * t * t * a[6 + k] + t * t * t * a[9 + k]), 2.2, 82); })));
    W.push(a); if (s[1] > out) { I[2].push([i, s[1], Math.max(out, s[0])]); if (s[0] > out) I[bare ? 0 : a[17] === 2 ? 3 : 1].push([i, s[0], out]); }
  }
  const col = (() => { const c = new THREE.Color('#f4e0b0'); return [c.r, c.g, c.b]; })();
  // (round the rope: degrees from the middle of the wide groove, how far out, how much of the strands' cream. The first is the bare stretch's: dna.mjs's
  // `ridge` holds its two ridges too)
  const half = [[0, .60, 0], [38, .62, 0], [68, .94, .75], [88, 1.08, 1], [108.7, 1.12, 1], [129, 1.08, 1], [149, .94, .75], [166, .74, .1]], GS = [[...half, [180, .70, 0], ...half.slice().reverse().map(([a, r, c]) => [360 - a, r, c])], [[0, .88, 0], [68, .95, .4], [108.7, 1.05, 1], [180, .93, .2], [251.3, 1.05, 1], [292, .95, .4], [360, .88, 0]]];
  const L = []; for (const [l, [rows, sides]] of [[18, 16], [12, 6], [4, 1], [12, 6]].entries()) {
    yield;
    const G = GS[Math.min(l, 1)], dark = l ? .7 : .16;   // (the last: the piece the reader holds, a crowd of its own, since it goes with the reader)
    const pos = [], idx = [], uv = [], wrap = sides > 1; for (let j = 0; j <= rows; j++) for (let k = 0; k <= sides; k++) if (wrap) { const [a, r, c] = G[k], o = G[k % sides + 1], p = k ? G[k - 1] : [G[sides - 1][0] - 360, G[sides - 1][1]], dr = (o[1] - p[1]) / ((o[0] + (k === sides ? 360 : 0) - p[0]) * Math.PI / 180); pos.push(j ? (j === rows ? 1.008 : j / rows) : -.008, a / 360, r); uv.push(65535 * Math.min(1, Math.max(0, (dr / r + 2) / 4)), 65535 * (dark + (1 - dark) * c)); } else { pos.push(j / rows, 2 * k - 1, 1); uv.push(0, 65535); }
    const w = sides + 1; for (let j = 0; j < rows; j++) for (let k = 0; k < sides; k++) { const o = j * w + k; if (wrap) idx.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); else idx.push(o, o + w, o + w + 1, o, o + w + 1, o + 1); }
    const v = pos.length / 3, g = new THREE.BufferGeometry(), put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)), fill = q => { const o = new Uint8Array(4 * v); for (let j = 0; j < v; j++) o.set(q, 4 * j); return o; };
    put('position', 3, Float32Array.from(pos)); put('aN', 2, new Int16Array(2 * v), true); put('aUv', 2, Uint16Array.from(uv), true); put('aCol', 4, fill([...col.map(c => 255 * Math.sqrt(c)), 77]), true); put('aBake', 4, fill([235, 255, 255, 0]), true); put('aCut', 2, new Int16Array(2 * v), true); put('aKind', 4, fill([9, 0, 32 + 7, 0]), true);
    g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 2, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);
    const w4 = f => [4, i => f(W[i])];
    yield; const r = yield* dnaRun(`dna.chain ${['bare', 0, 1, 'held'][l]}`, g, I[l], { iPos: w4(a => [a[0], a[1], a[2], 1]), iA: w4(a => [a[3], a[4], a[5], a[15]]), iB: w4(a => [a[6], a[7], a[8], a[16]]), iC: w4(a => [a[9], a[10], a[11], ASIDE[a[17]]]), iQuat: w4(a => [a[12], a[13], a[14], a[17] === 1 ? 50 : 0]), iTint: w4(a => (a[17] === 1 ? [1.08, 1.08, 1.08, 1] : [.9, .9, .9, 1])), iWin: [2, (i, e) => [e[1], e[2]]] },
      q => dnaMat(q, { gone: l === 3 ? DNA_READ : DNA_GONE, move: DNA_MOVE.replace('DNA_DEEP', l ? '0.3' : '0.12') }, l === 2 ? ['D3_GROWN', 'DNA_RIBBON'] : ['D3_GROWN']), 0); if (r) L.push(r);
  }
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), P, of: 'dna.chain', at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}

// at the end all but the bare stretch has been let go (DNA_OUT), and is not drawn
const dnaOver = Z => Z < DNA_END;
// the two spools beside the bare stretch take their middle levels sooner than the crowd: the thread's two rounds are to be seen from Z -7.2 on
const DNA_HERO = [1.15, .42, .45, .5, .8, 1];
SETS.chromatin = function (K) {
  const S = PL.dna.spools[0], READ = 14;   // (READ: how far the reader reaches with its copy, nm)
  return dnaSet(K, 'chromatin', {
    far: 'chrom.far',
    parts: () => [
      () => dnaCrowd('dna.spools', { size: 11, r: 5.6, order: 1, near: [1e9, 1e9, 1e9, 100, 118], sooner: (p, l) => (PL.dna.spools.some(s => Math.hypot(...s.at.map((v, k) => v - p[k])) < .1) ? DNA_HERO[l] : 1), mat: (l, geo) => dnaMat(geo, { spelt: l ? 1 : 0 }) }),
      () => dnaCrowd('dna.readers', { size: 14, r: READ, order: 1, goes: DNA_SHUT, mat: (l, geo) => dnaMat(geo, { dim: .3, gone: DNA_READ }) }),   // (pale behind the stretch: it takes little of the shade)
      dnaThread,
    ],
    models(Z, P) {
      const px = dnaPx(S.at, 11, Z), t = dnaPx([12, -1, -40], 2.2, Z), gone = Z < dnaTill(S.at, 5.6) || dnaOver(Z), R = PL.dna.reader.at, rd = dnaPx(R, 14, Z), past = Z < dnaTill(R, READ, DNA_SHUT) || dnaOver(Z);
      return [{ name: 'dna.spool', px, level: gone ? -1 : dnaLevel(px, P[0].P.map((q, l) => q * DNA_HERO[l]), 8), levels: P[0].P.map((q, l) => ({ px: q * DNA_HERO[l], tris: FORMS.geo('dna.spool', l).userData.tris })), here: !gone, life: true, sooner: DNA_HERO },
        { name: 'dna.reader', px: rd, level: past ? -1 : dnaLevel(rd, P[1].P, 12), levels: P[1].P.map((q, l) => ({ px: q, tris: FORMS.geo('dna.reader', l).userData.tris })), here: !past, life: true },
        { name: 'dna.chain', px: t, level: dnaLevel(t, P[2].P, 3), levels: [{ px: 39, tris: 96 }, { px: 3, tris: 8 }], here: true, life: true }];
    },
    load: (Z, P) => [{ family: 'lacquer', share: Math.min(.4, .4 * Math.pow(10, -6.6 - Z)), over: 1.5, ops: D3.ops(P[0].meshes[0].material).f }],
  });
};
