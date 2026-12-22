// All the way in 3, chromatin (Z -6 to -8.4): beads on a string. The tangle of spools and thread round the start of the albumin
// gene, the bare stretch between two spools, and the reader further along; the helix itself is helix.js. The models and every
// place come from data/dna.bin (models/dna.mjs), nanometres from the focus. Look: 04-cell.md, 5 and 7; notes/S9.md.

// ---- what both files of the DNA share --------------------------------------------------------------------------------------
// one surface for spool, thread, reader and helix. aKind.x: 0 to 3 round parts, 2 the letters (3 their bonds), 9 the thread as a
// rope, whose two strands and grooves are painted here (aUv.x its turns / 64, aUv.y round it)
const DNA_LOOK = { uLet: { value: 1 }, uNm: { value: 1 } };   // (the letters' colours out of their average; nanometres to a view unit)
// worked out for each corner, not each pixel: the letters' colours, and where on the rope a place is (0 the middle of the wide groove)
const DNA_LETTER = 'if (vKind.x > 1.5 && vKind.x < 2.5) vCol.rgb = mix(vec3(0.62, 0.44, 0.27), vCol.rgb, uLet);', DNA_ROPE = 'vUv.x = vUv.x * 64.0 - vUv.y + 0.5;';
// (and how deep it is solid under a place, in view units: 1.25 of its thickness, in vUv.y; vBake.w: the square of 3 of them)
const DNA_DEEP = 'vUv.y = 1.25 * aBake.z * uThickMax / uNm; vBake.w = 5.76 * vUv.y * vUv.y;';
const dnaMove = text => `uniform float uLet, uNm;\nvoid d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { ${text} }`;
const DNA_BODY = `void d3Body(inout Surf s, vec3 L) {
  if (d3Cut > 0.5) s.alb = mix(s.alb, uCap.rgb, 0.4);
  else if (vKind.x > 8.5) s.alb -= clamp(8.0 * abs(abs(fract(vUv.x) - 0.5) - 0.302) - 0.3, 0.0, 1.0) * vec3(0.44, 0.42, 0.27);
}`;
// what is solid at the cut: as far under the skin as the thing is thick there, and not far from it (seen edge on, a back face far
// under the cut would pass the first test alone)
const DNA_IN = 'float d3In(vec3 d, vec3 N) { d3Q = -dot(d, N); return d3Q > 0.0 && d3Q < vUv.y && dot(d, d) < vBake.w ? 1.0 : 0.0; }\n';
// how wide (px, as D3.px counts them round you) a thing of `size` at p is at Z, both in nm; and the Z it first is that wide at
const DNA_SEAT = [0, .7 / .36, 1.2 / .36], dnaUnit = Z => Math.pow(10, Z) / 2e-9;   // (a view unit in nm)
const dnaPx = (p, size, Z) => { const u = dnaUnit(Z); return size / u * 370 * Math.hypot(DNA_SEAT[1], DNA_SEAT[2]) / Math.max(1e-3, Math.hypot(p[0] / u, p[1] / u - DNA_SEAT[1], p[2] / u - DNA_SEAT[2])); };
function dnaFrom(p, size, px, top = -5.4, end = -8.45) {
  if (dnaPx(p, size, top) >= px) return top; let a = top, b = null;
  for (let Z = top; Z > end; Z -= .05) if (dnaPx(p, size, Z - .05) >= px) { a = Z; b = Z - .05; break; }
  if (b === null) return -99; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (dnaPx(p, size, m) >= px) b = m; else a = m; } return b;
}
// when it is let go: the haze has closed over it, it lies behind you, or the cut has come down past its underside
const DNA_FAR = 13, dnaTill = (p, r, uncut) => { const far = Math.log10(2e-9 * Math.max(1, Math.hypot(...p) - r) / DNA_FAR), back = p[2] > r ? Math.log10(2e-9 * (p[2] - r) / 3.4) : -99, cut = !uncut && p[1] - r > 0 ? Math.log10(2e-9 * (p[1] - r) / .4) : -99; return Math.max(far, cut, back); };
// copies of one geometry that come and go: src the geometry, items [[number, from, to], ..], at: { name: [items a copy, fill(n, item) ->
// numbers, type] }. The card is given only the run from the first one that is there to the last: they lie in the order they come, and
// the run may start at any eighth of them (the same arrays read from another place, so nothing is sent again)
const DNA_STEPS = 8;
function dnaRun(name, src, items, at, mat, order) {
  const I = items.slice().sort((p, q) => q[1] - p[1] || q[2] - p[2] || p[0] - q[0]), n = I.length; if (!n) return null;
  const A = {}; for (const k in at) { const [w, fn, T = Float32Array, norm = false] = at[k], a = new T(w * n); I.forEach((e, j) => a.set(fn(e[0], e), w * j)); A[k] = [new THREE.InstancedInterleavedBuffer(a, w, 1), w, norm]; }
  const G = [], from = []; for (let s = 0; s < Math.min(DNA_STEPS, n); s++) {
    const o = Math.floor(s * n / DNA_STEPS), g = new THREE.InstancedBufferGeometry(); if (s && o === from[from.length - 1]) continue; from.push(o); g.name = `${name} ${s}`; g.index = src.index; for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    for (const k in A) g.setAttribute(k, new THREE.InterleavedBufferAttribute(A[k][0], A[k][1], o * A[k][1], A[k][2])); g.userData = Object.assign({}, src.userData, { leave: null }); g.boundingSphere = src.boundingSphere; g.instanceCount = 0; G.push(g);
  }
  const q = new THREE.Mesh(G[0], mat(G[0])), tris = src.userData.tris; q.name = name; q.frustumCulled = false; q.visible = false; q.renderOrder = order || 0;
  return { q, G, n, tris, at(Z) {
    let a = 0, b = n; while (b > 0 && I[b - 1][1] < Z) b--; while (a < b && I[a][2] >= Z) a++; q.visible = b > a; if (b <= a) return;
    let s = from.length - 1; while (from[s] > a) s--; q.geometry = G[s]; G[s].instanceCount = b - from[s];
  } };
}
const dnaSum = L => { let draws = 0, tris = 0; for (const l of L) if (l.q.visible) { draws++; tris += l.q.geometry.instanceCount * l.tris; } return { draws, tris }; };
// a crowd whose every copy takes the level its own size on the screen asks for. crowd: its name; o { size (nm), r (nm, its half
// height, for the cut), uncut(its first Z in the file) (true: the plane passes it by), mat(level, geo), first(copy, its first Z in the file) -> px of its birth,
// instead of the last level's, grown (true: the last level grows out of its aFrom too), order }
function dnaCrowd(name, o) {
  const c = FORMS.crowd(name), L = [], P = FORMS.stats(c.of).px, last = P.length - 1, W = [], four = (a, i) => a.subarray(4 * i, 4 * i + 4);
  for (let i = 0; i < c.n; i++) { const p = [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]], k = c.pos[4 * i + 3]; W.push({ s: P.map((px, l) => dnaFrom(p, o.size * k, l === last && o.first ? o.first(i, c.win[2 * i]) : px)), out: Math.max(dnaTill(p, o.r * k, o.uncut && o.uncut(c.win[2 * i])), c.win[2 * i + 1]) }); }
  for (let l = 0; l <= last; l++) {
    const I = []; for (let i = 0; i < c.n; i++) { const w = W[i], a = w.s[l], b = Math.max(w.out, l ? w.s[l - 1] : -99); if (a > b && a > -90) I.push([i, a, b]); }
    I.sort((p, q) => q[1] - p[1] || p[0] - q[0]); const half = l && l < last && I.length > 60 ? I.length >> 1 : I.length;   // (the crowded levels in two runs)
    for (const J of [I.slice(0, half), I.slice(half)]) { const r = dnaRun(`${name} ${l}`, FORMS.geo(c.of, l), J, { iPos: [4, i => four(c.pos, i)], iQuat: [4, i => four(c.quat, i), c.quat.constructor, true], iTint: [4, i => four(c.tint, i), c.tint.constructor, true], iWin: [2, (i, e) => [e[1], e[2]]] }, g => { const m = o.mat(l, g); if (l < last || o.grown) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m; }, o.order); if (r) L.push(r); }
  }
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), of: c.of, P, at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}
// the bones of a set of the DNA: its frame, its parts, what the tests ask. parts(): [{ meshes, at(Z), counts() }], models(Z), load(Z)
function dnaSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), nm = 2e-9 / Math.pow(10, L); let P = [];
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: ['dna'], far: o.far || null, prime: [], labels: [], mats: [], nm,
    build() { P = o.parts(set, nm); for (const p of P) for (const m of p.meshes) { m.scale.setScalar(nm); set.group.add(m); set.mats.push(m.material); } for (const p of P) set.prime.push(...p.geos); return false; },
    update(S, t) { DNA_LOOK.uNm.value = dnaUnit(S.dz); for (const p of P) p.at(S.dz); if (o.update) o.update(S.dz, t); },
    drawn: o.drawn,
    load(Z) { const l = P.length ? o.load(Z, P) : [], sum = l.reduce((a, b) => a + b.share * b.over, 0), c = DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key) + 1]], most = 1.1 * (1 - (c && c.cover ? c.cover(Z, 2.5) : 0)); if (sum > most) for (const x of l) x.share *= most / sum; return l; },
    counts(Z) { const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: o.models(Z, P) }; for (const p of P) { const q = p.counts(Z); c.draws += q.draws; c.tris += q.tris; } return c; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
}
const dnaLevel = (px, P, from) => (px < from ? -1 : Math.max(0, P.findIndex(q => px >= q) < 0 ? P.length - 1 : P.findIndex(q => px >= q)));

// the thread between the spools: every piece a bent line of four points, as a round rope of six sides where it is wide on the
// screen (39 px) and as a ribbon that faces you, shaded round, before that (3 px). One geometry copied a piece; the numbers: the
// anchor dna.threads (models/dna.mjs says what they are). A piece of the gene's own way goes thin once its rungs stand (helix.js)
const DNA_MOVE = `
uniform float uNm;
attribute vec4 iA, iB, iC;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float t = p.x, u = 1.0 - t, shrink = 1.0; vec3 b = iA.xyz, c = iB.xyz, d = iC.xyz;
  vec3 m = 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d, T = normalize(u * u * b + 2.0 * u * t * (c - b) + t * t * (d - c));
  if (iQuat.w > 0.5) {   // (its width on the screen, as dnaPx has it: from iQuat.w pixels on its rungs come)
    vec4 c4 = modelMatrix * vec4(at.xyz + m, 1.0); shrink = 1.0 - smoothstep(0.86 * iQuat.w, 1.4 * iQuat.w, 2.2 * length(mat3(uCI) * modelMatrix[0].xyz) * 1427.8 / distance((uCI * c4).xyz, uSeat));
  }
  float r = 0.98 * shrink, turn = iA.w + t * iB.w, v = 0.0;
#ifdef DNA_RIBBON
  mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = (((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz + m, 1.0))).xyz)) * M;
  vec3 s = normalize(cross(e, T)), f = cross(T, s); n = normalize(p.y * s + 0.45 * f); p = m + s * p.y * r; vKind.x = 0.0; vCol.rgb *= 0.86;
#else
  vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)), B = cross(T, N); float w = 6.2831853 * p.y; n = N * cos(w) + B * sin(w); p = m + n * r; v = p.y;
  v = w / 6.2831853;
#endif
  vUv.x = turn - v + 0.5; ${DNA_DEEP} q = vec4(0.0, 0.0, 0.0, 1.0);
}`;
function dnaThread(mat) {
  const A = FORMS.anchor('dna.threads'), n = A.length / 18, P = [39, 3], I = [[], []], W = [];
  for (let i = 0; i < n; i++) {
    const a = A.slice(18 * i, 18 * i + 18).map((v, k) => (k === 15 ? v / 1000 : k === 17 ? v : v / 100)), mid = [0, 1, 2].map(k => a[k] + (3 * a[3 + k] + 3 * a[6 + k] + a[9 + k]) / 8), s = P.map(px => dnaFrom(mid, 2.2, px));
    let out = dnaTill(mid, 9); if (a[17]) out = Math.max(out, Math.min(...[0, .5, 1].map(t => { const u = 1 - t; return dnaFrom([0, 1, 2].map(k => a[k] + 3 * u * u * t * a[3 + k] + 3 * u * t * t * a[6 + k] + t * t * t * a[9 + k]), 2.2, a[17] > 1 ? 120 : 75); })));
    W.push(a); if (s[1] > out) { I[1].push([i, s[1], Math.max(out, s[0])]); if (s[0] > out) I[0].push([i, s[0], out]); }
  }
  const col = (() => { const c = new THREE.Color('#f2dca8'); return [c.r, c.g, c.b]; })();
  const L = [[8, 6], [4, 1]].map(([rows, sides], l) => {
    const pos = [], idx = [], wrap = sides > 1; for (let j = 0; j <= rows; j++) for (let k = 0; k <= sides; k++) pos.push(j / rows, wrap ? k / sides : 2 * k - 1, 0);
    const w = sides + 1; for (let j = 0; j < rows; j++) for (let k = 0; k < sides; k++) { const o = j * w + k; if (wrap) idx.push(o, o + w + 1, o + w, o, o + 1, o + w + 1); else idx.push(o, o + w, o + w + 1, o, o + w + 1, o + 1); }
    const v = pos.length / 3, g = new THREE.BufferGeometry(), put = (k, w, a, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, norm)), fill = q => { const o = new Uint8Array(4 * v); for (let j = 0; j < v; j++) o.set(q, 4 * j); return o; };
    put('position', 3, Float32Array.from(pos)); put('aN', 2, new Int16Array(2 * v), true); put('aUv', 2, new Uint16Array(2 * v), true); put('aCol', 4, fill([...col.map(c => 255 * Math.sqrt(c)), 77]), true); put('aBake', 4, fill([235, 255, 255, 0]), true); put('aCut', 2, new Int16Array(2 * v), true); put('aKind', 4, fill([9, 0, 32 + 7, 0]), true);
    g.setIndex(idx); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 2, tris: idx.length / 3 }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 400);
    const w4 = f => [4, i => f(W[i])];
    return dnaRun(`dna.chain ${l}`, g, I[l], { iPos: w4(a => [a[0], a[1], a[2], 1]), iA: w4(a => [a[3], a[4], a[5], a[15]]), iB: w4(a => [a[6], a[7], a[8], a[16]]), iC: w4(a => [a[9], a[10], a[11], 0]), iQuat: w4(a => [a[12], a[13], a[14], a[17] ? (a[17] > 1 ? 80 : 50) : 0]), iTint: w4(() => [1, 1, 1, 1]), iWin: [2, (i, e) => [e[1], e[2]]] },
      q => { const m = mat(l, q); m.defines.D3_GROWN = 1; if (l) m.defines.DNA_RIBBON = 1; m.needsUpdate = true; return m; }, 0);
  }).filter(Boolean);
  return { meshes: L.map(l => l.q), geos: L.flatMap(l => l.G), P, of: 'dna.chain', at(Z) { for (const l of L) l.at(Z); }, counts: () => dnaSum(L) };
}

SETS.chromatin = function (K) {
  const uniforms = () => ({ ...DNA_LOOK, uGrainK: { value: 1.1 }, uGrainA: { value: .08 }, uCap: { value: new THREE.Vector4(.8, .74, .86, .4) } }), S = PL.dna.spools[0];
  return dnaSet(K, 'chromatin', {
    far: 'chrom.far',
    parts: () => [
      dnaCrowd('dna.spools', { size: 11, r: 5.6, order: 1, mat: (l, geo) => D3.mat('lacquer', { geo, crowd: true, cut: 'cap', inside: DNA_IN, grain: true, move: dnaMove(DNA_LETTER + DNA_ROPE + DNA_DEEP), body: DNA_BODY, uniforms: uniforms() }) }),
      dnaCrowd('dna.readers', { size: 14, r: 7.5, order: 1, mat: (l, geo) => D3.mat('lacquer', { geo, crowd: true, cut: 'cap', inside: DNA_IN, grain: true, move: dnaMove(DNA_LETTER + DNA_ROPE + DNA_DEEP), body: DNA_BODY, uniforms: uniforms() }) }),
      dnaThread((l, geo) => D3.mat('lacquer', { geo, crowd: true, cut: 'cap', inside: DNA_IN, grain: 7, move: DNA_MOVE, body: DNA_BODY, uniforms: uniforms() })),
    ],
    models(Z, P) {
      const px = dnaPx(S.at, 11, Z), t = dnaPx([12, -1, -40], 2.2, Z), gone = Z < dnaTill(S.at, 5.6), R = PL.dna.reader.at, rd = dnaPx(R, 14, Z), past = Z < dnaTill(R, 7.5);
      return [{ name: 'dna.spool', px, level: gone ? -1 : dnaLevel(px, P[0].P, 8), levels: P[0].P.map((q, l) => ({ px: q, tris: FORMS.geo('dna.spool', l).userData.tris })), here: !gone },
        { name: 'dna.reader', px: rd, level: past ? -1 : dnaLevel(rd, P[1].P, 12), levels: P[1].P.map((q, l) => ({ px: q, tris: FORMS.geo('dna.reader', l).userData.tris })), here: !past },
        { name: 'dna.chain', px: t, level: dnaLevel(t, P[2].P, 3), levels: [{ px: 39, tris: 96 }, { px: 3, tris: 8 }], here: true }];
    },
    load: Z => [{ family: 'lacquer', share: Math.min(.4, .4 * Math.pow(10, -6.6 - Z)), over: 1.5, ops: 213 }],
  });
};
