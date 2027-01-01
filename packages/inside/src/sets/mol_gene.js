// Copying a gene, the end of the way into the liver (models/mol_gene.py: what is measured and what is ours). Every letter of the three strands is a thing of its own; where each stands is read from one
// small table of places along the thread, and the whole thread moves on from place to place, a letter at a time: what comes in at one end is what goes out at the other. Lengths: nanometres.
//   molGeneSet.prep(ms), bits(K, o): o { TRIP, world, eye(out) } (src/wings/liver.js)
const molGeneSet = (() => {
  // the start of the gene of albumin, the liver's own protein (GRCh38, as All the way in 3 has it: packages/dive3/src/models/dna-way.mjs): from where its copy begins
  const SEQ = 'CTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCACGTAAGAAATCCATTTTTCTATTGTTCAACTTTTATTCTATTTTCCCAGTAAAATAAAGTTTTAGTAAACTCTGCATCTTTAAAGAATTATTTTGGCATTTATTTCTAAAATGGCATAGTATTTTGTATTTGTGAAGTCTTACAAGGTTATCTTATTAATAAAATTCAAACATCCTAGGTAAAAAAAAAAAAAGGTCAGAATTGTTTAGTGACTGTAATTTTCTTTTGCGCACTAAGGAAAGTGCAAAGTAACTTAGAGTGACTGAAACTTCACAGAATAGGGTTGAAGATTGAATTCATAACTATCCCAAAGACCTATCCATTGCACTATGCTTTATTTAAAAACCACAAAACCTGTGCT';
  const MOOD = { top: '#0b1020', low: '#0b0c16', pool: '#1d2a48', size: 1.1, up: .1 };
  const PACE = 1.7, GO = .75, HEAD = `
#ifdef attribute
uniform highp sampler2D uPath; uniform highp float uGo;
#endif
flat varying vec3 vBb; varying vec2 vPart; varying float vHot;
`, MOVE = `
float wb0 = 1.0 - aBake.z, ph = vCol.a, wb = smoothstep(0.02, 0.5, wb0), wp = smoothstep(0.15, 0.8, ph) * (1.0 - wb), sz = at.w; int X = int(at.x + 0.5) * 2, Y = int(at.y + 0.5) * 3; vec3 P = vec3(0.0), N = vec3(0.0); vec2 li = vec2(0.0);
vec3 w3 = vec3(wb, 1.0 - wb - wp, wp), mid = vec3(0.0, 0.75, 0.0); p = mid + (p - mid) * sz;
for (int k = 0; k < 3; k++) { vec4 a0 = texelFetch(uPath, ivec2(X, Y + k), 0), b0 = texelFetch(uPath, ivec2(X + 1, Y + k), 0), a1 = texelFetch(uPath, ivec2(X + 2, Y + k), 0), b1 = texelFetch(uPath, ivec2(X + 3, Y + k), 0);
a1 *= dot(a0, a1) < 0.0 ? -1.0 : 1.0; vec4 qq = normalize(mix(a0, a1, uGo)); float w = w3[k], s0 = floor(b0.w * 0.5), s1 = floor(b1.w * 0.5); P += w * (fxTurn(qq, p) + mix(b0.xyz, b1.xyz, uGo)); N += w * fxTurn(qq, n); li += w * mix(vec2(b0.w - 2.0 * s0, s0 * 0.01), vec2(b1.w - 2.0 * s1, s1 * 0.01), uGo); }
p = P; n = normalize(N); float ao = mix(vBake.x, vBake.y, mix(q.x, q.y, uGo)); vBake.x = ao * li.x; vBake.y = li.y * mix(0.35, 1.0, ao); vBake.z = 0.5 * wb;
float hot = tint.a < 0.6 ? 0.0 : (1.0 - tint.a) * 2.55; vec3 bb = tint.a < 0.6 ? vec3(0.84, 0.72, 0.52) : mix(vec3(0.86, 0.15, 0.025), vec3(1.0, 0.72, 0.20), hot); vCol.rgb = tint.rgb; vBb = bb; vHot = hot; vPart = vec2(wb, ph); vCol.a = mix(0.42, 0.5, wb); tint = vec4(1.0); on = sz > 0.01 ? 1.0 : 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0);`;
  // (where a letter ends and its sugar begins is told a pixel at a time: on a corner it would run)
  const BODY = MOL.FACE + 'm.col = mix(vBb * mix(vec3(1.0), vec3(0.94, 0.84, 0.72), smoothstep(0.35, 0.9, vPart.y)), m.col, smoothstep(0.38, 0.62, vPart.x)); m.emi += m.col * vHot * 0.55;';
  // (uWayA, uWayD: the channel the letters come in by. It only just touches the face, and the net had a row of teeth there: a clean slot is cut along it)
  // (the enzyme's cut: one flat face, lit as one. Its net ran a little up and down there, and each of its triangles stood out. It is told by its place: models/mol_gene.py, FACE and DEPTH)
  const CUT = { head: 'varying highp float vSink, vOff; flat varying vec3 vFlat; varying highp vec3 vAt; uniform highp vec3 uWayA, uWayD;', move: 'vOff = dot(p, vec3(0.3746, 0.4353, 0.8187)) - 0.25; vAt = p; vSink = tint.a; tint.a = 1.0; on = 1.0;', last: 'vFlat = normalize(A * vec3(0.3746, 0.4353, 0.8187));',
    body: `{ highp vec3 v9 = vAt - uWayA; highp float t9 = dot(v9, uWayD), a9 = 0.25 - dot(uWayA + t9 * uWayD, vec3(0.3746, 0.4353, 0.8187)), r9 = 0.50 + 0.10 * clamp(t9 - 0.8, 0.0, 5.0), w9 = sqrt(max(r9 * r9 - a9 * a9, 0.0)) + 0.17 + 0.06 * clamp(t9 - 2.0, 0.0, 4.0); highp vec3 o9 = v9 - t9 * uWayD; o9 -= vec3(0.3746, 0.4353, 0.8187) * dot(o9, vec3(0.3746, 0.4353, 0.8187)); if (vOff > -0.16 && t9 > -0.2) fxCov *= fxEdge(length(o9) - w9); } ` + MOL.FACE + ` float flat9 = smoothstep(0.10, 0.035, abs(vOff)); m.n = normalize(mix(m.n, vFlat, flat9)); m.open = mix(m.open, 0.80, 0.75 * flat9); m.sun = mix(m.sun, 0.55, 0.75 * flat9);` };
  // (one colour each: the DNA ivory, its letters a shade darker, the wide ones the darkest, so that one can follow them as they go through; the copy orange, and the letter that comes in and the few before it still bright)
  const BASE = { A: '#c9b28b', T: '#ddccab', G: '#c1a982', C: '#d8c6a4', U: '#ffa14f' }, HOT = '#ffe9a8', MATE = { A: 'T', T: 'A', G: 'C', C: 'G' };
  function* bits(K, o) {
    const set = K.newSet('mol_gene'), L = o.TRIP.level(set, o.world), M = MOL.meta('mol_gene'), W = M.w, T = MOL.arr('mol_gene', 'path'), D0 = M.d0, D1 = M.d1, R1 = M.r1, v1 = v => ({ value: v }); FX.of(set).gain(1.05, .85, .6).fog(9, .03);
    const tex = new THREE.DataTexture(new Float32Array(T), 2 * W, 9, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true; tex.name = 'mol_gene/path'; if (set.own) set.own(tex); yield;
    const uGo = v1(0), U = { uPath: v1(tex), uGo }, all = [], add = (e, name) => { e.name = name; L.g.add(e); all.push(e); return e; };
    // the enzyme, in three finenesses
    const inner = r => { const i = 8 * (r - D0) + 4 * 2 * W * 6; return new THREE.Vector3(0, .5, 0).applyQuaternion(new THREE.Quaternion(T[i], T[i + 1], T[i + 2], T[i + 3])).add(new THREE.Vector3(T[i + 4], T[i + 5], T[i + 6])); }, WAY = { uWayA: v1(inner(20)), uWayD: v1(inner(19).sub(inner(20)).normalize()) };
    const E = [0, 1, 2].map(i => { const e = add(MOL.crowd(set, MOL.geo('mol_gene', 'enzyme', i), 1, { rough: .6, soft: true, uniforms: WAY, head: CUT.head, move: CUT.move, last: CUT.last, body: CUT.body }), 'enzyme ' + i); e.at.iPos.set([0, 0, 0, 1]); e.at.iQuat.set([0, 0, 0, 1]); e.at.iTint.set([255, 255, 255, 0]); e.sent(1); return e; }); yield;
    // the letters: a crowd for each kind and fineness; which stands where is told anew with every step of the thread
    const KIND = 'ATGC', NL = [], most = 2 * (D1 - D0 + 1) + R1 - 20; let mat = null; for (const l of [0, 1, 2]) for (const k of KIND) { const g0 = MOL.geo('mol_gene', 'n' + k, l), g = FX.inst(g0, l ? most : 200); g.userData = g0.userData; mat = FX.solid(set, { geo: g, rough: .58, coat: .06, thin: .3, wrap: .25, near: .78, uniforms: U, head: HEAD, move: MOVE, body: BODY }); const e = new THREE.Mesh(g, mat); e.frustumCulled = false; add(e, 'letters ' + k + l); NL.push({ e, g, k, l, n: 0 }); yield; }
    const C = {}, rgb = h => FX.lin(h).map(v => Math.round(255 * Math.sqrt(v))), col = Object.fromEntries(Object.entries(BASE).map(([k, h]) => [k, rgb(h)])), HEAT = Array.from({ length: 10 }, (_, i) => rgb(BASE.U).map((v, c) => Math.round(v + (rgb(HOT)[c] - v) * i / 9)).concat(255 - 11 * i)), place = (s, r) => { const i = 4 * (2 * W * (3 * s) + 2 * (r - D0) + 1); return [T[i], T[i + 1], T[i + 2]]; };
    for (let s = 0; s < 3; s++) { C[s] = []; for (let r = s === 2 ? 19 : D0; r <= (s === 2 ? R1 : D1); r++) { const p = place(s, r); C[s].push([r, p]); } }
    const at = Object.fromEntries(NL.map(q => [q.k + q.l, q])), alone = (s, r) => (s === 2 ? (r > 29 || r < 21 ? 1 : .3) : s === 1 ? (r > 19 && r < 31 ? 1 : 0) : r > 17 && r < 21 ? 1 : r > 20 && r < 30 ? .25 : 0); let was = null; const eye = new THREE.Vector3();
    // (reach, next: how far from your eyes the finest go, and the middle ones)
    function deal(step, reach, next) {
      for (const q of NL) q.n = 0; const len = SEQ.length;
      for (let s = 0; s < 3; s++) for (const [r, p] of C[s]) {
        const far = Math.hypot(p[0] - eye.x, p[1] - eye.y, p[2] - eye.z), c = SEQ[((step + 260 - r) % len + len) % len], k = s === 1 ? c : s === 0 ? MATE[c] : c === 'T' ? 'U' : c, q = at[(k === 'U' ? 'C' : k) + (far < reach ? 0 : far < next ? 1 : 2)], i = q.n; if (i >= q.g.instanceCount && i >= q.g.attributes.iPos.count) continue; q.n++; const a = q.g.attributes;
        a.iPos.array.set([r - D0, s, 0, 1], 4 * i); a.iQuat.array.set([alone(s, r), alone(s, r + 1), r, 0], 4 * i); const h = s === 2 ? Math.max(0, Math.min(1, (30 - r) / 9)) : 0; a.iTint.array.set(s === 2 ? HEAT[Math.round(9 * h)] : [...col[k], 0], 4 * i);
      }
      for (const q of NL) { q.g.instanceCount = q.n; q.e.visible = q.n > 0; for (const k of ['iPos', 'iQuat', 'iTint']) q.g.attributes[k].needsUpdate = true; }
    }
    yield; const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
    return Object.assign(set, { mood: MOOD, params: {}, anchors: {}, labels: [], spot: MOL.spots(L.g, { dna: place(1, 37), rna: place(2, 57), enzyme: M.name, face: [-1.82, -4.25, 3.52] /* (on the cut face of its lower lobe: close by, its name stands on the enzyme itself) */ }), all,
      update(S) {
        L.put(S); const lw = L.lw, t = FX.u.uT.value, step = Math.floor(t / PACE), unit = Math.pow(10, lw + 9), reach = unit > 9 ? 0 : Math.min(3.6 * unit, 16), next = unit > 22 ? 0 : 4.6 * unit + 4, key = step + '/' + Math.round(20 * lw); uGo.value = ease((t / PACE - step) / GO); if (key !== was) { was = key; o.eye(eye); deal(step, reach, next); }
        const k = unit < 13 ? 0 : unit < 34 ? 1 : 2; E.forEach((e, i) => { e.visible = i === k; });
      },
    });
  }
  return { prep: () => MOL.prep('mol_gene'), bits, mood: MOOD };
})();
