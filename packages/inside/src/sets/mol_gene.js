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
flat varying vec3 vBb; varying vec2 vPart;
`, MOVE = `
float wb0 = 1.0 - aBake.z, ph = vCol.a, wb = smoothstep(0.02, 0.5, wb0), wp = smoothstep(0.15, 0.8, ph) * (1.0 - wb), sz = at.w; int X = int(at.x + 0.5) * 2, Y = int(at.y + 0.5) * 3; vec3 P = vec3(0.0), N = vec3(0.0); vec2 li = vec2(0.0);
vec3 w3 = vec3(wb, 1.0 - wb - wp, wp), mid = vec3(0.0, 0.75, 0.0); p = mid + (p - mid) * sz;
for (int k = 0; k < 3; k++) { vec4 a0 = texelFetch(uPath, ivec2(X, Y + k), 0), b0 = texelFetch(uPath, ivec2(X + 1, Y + k), 0), a1 = texelFetch(uPath, ivec2(X + 2, Y + k), 0), b1 = texelFetch(uPath, ivec2(X + 3, Y + k), 0);
a1 *= dot(a0, a1) < 0.0 ? -1.0 : 1.0; vec4 qq = normalize(mix(a0, a1, uGo)); float w = w3[k], s0 = floor(b0.w * 0.5), s1 = floor(b1.w * 0.5); P += w * (fxTurn(qq, p) + mix(b0.xyz, b1.xyz, uGo)); N += w * fxTurn(qq, n); li += w * mix(vec2(b0.w - 2.0 * s0, s0 * 0.01), vec2(b1.w - 2.0 * s1, s1 * 0.01), uGo); }
p = P; n = normalize(N); float ao = mix(vBake.x, vBake.y, mix(q.x, q.y, uGo)); vBake.x = ao * li.x; vBake.y = li.y * mix(0.35, 1.0, ao); vBake.z = 0.5 * wb;
vec3 bb = tint.a < 0.25 ? vec3(0.80, 0.64, 0.42) : tint.a < 0.75 ? vec3(0.58, 0.52, 0.50) : vec3(0.86, 0.23, 0.07); vCol.rgb = tint.rgb; vBb = bb; vPart = vec2(wb, ph); vCol.a = mix(0.42, 0.5, wb); tint = vec4(1.0); on = sz > 0.01 ? 1.0 : 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0);`;
  // (where a letter ends and its sugar begins is told a pixel at a time: on a corner it would run)
  const BODY = MOL.FACE + 'm.col = mix(vBb * mix(vec3(1.0), vec3(0.86, 0.62, 0.42), smoothstep(0.35, 0.9, vPart.y)), m.col, smoothstep(0.38, 0.62, vPart.x));';
  const BASE = { A: '#58b094', T: '#d66b78', G: '#e0a63c', C: '#6f86d6', U: '#d66b78' }, MATE = { A: 'T', T: 'A', G: 'C', C: 'G' };
  function* bits(K, o) {
    const set = K.newSet('mol_gene'), L = o.TRIP.level(set, o.world), M = MOL.meta('mol_gene'), W = M.w, T = MOL.arr('mol_gene', 'path'), D0 = M.d0, D1 = M.d1, R1 = M.r1, v1 = v => ({ value: v }); FX.of(set).gain(1.05, .85, .6).fog(3.4, .10);
    const tex = new THREE.DataTexture(new Float32Array(T), 2 * W, 9, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true; tex.name = 'mol_gene/path'; if (set.own) set.own(tex); yield;
    const uGo = v1(0), U = { uPath: v1(tex), uGo }, all = [], add = (e, name) => { e.name = name; L.g.add(e); all.push(e); return e; };
    // the enzyme, in three finenesses
    const E = [0, 1, 2].map(i => { const e = add(MOL.crowd(set, MOL.geo('mol_gene', 'enzyme', i), 1, { rough: .6 }), 'enzyme ' + i); e.at.iPos.set([0, 0, 0, 1]); e.at.iQuat.set([0, 0, 0, 1]); e.at.iTint.set([255, 255, 255, 0]); e.sent(1); return e; }); yield;
    // the letters: a crowd for each kind and fineness; which stands where is told anew with every step of the thread
    const KIND = 'ATGC', NL = [], most = 2 * (D1 - D0 + 1) + R1 - 20; let mat = null; for (const l of [0, 1, 2]) for (const k of KIND) { const g0 = MOL.geo('mol_gene', 'n' + k, l), g = FX.inst(g0, l ? most : 200); g.userData = g0.userData; mat = FX.solid(set, { geo: g, rough: .58, coat: .06, thin: .3, wrap: .25, near: .78, uniforms: U, head: HEAD, move: MOVE, body: BODY }); const e = new THREE.Mesh(g, mat); e.frustumCulled = false; add(e, 'letters ' + k + l); NL.push({ e, g, k, l, n: 0 }); yield; }
    const C = {}, rgb = h => FX.lin(h).map(v => Math.round(255 * Math.sqrt(v))), col = Object.fromEntries(Object.entries(BASE).map(([k, h]) => [k, rgb(h)])), lift = (p, y) => [p[0], p[1] + y, p[2]], place = (s, r) => { const i = 4 * (2 * W * (3 * s) + 2 * (r - D0) + 1); return [T[i], T[i + 1], T[i + 2]]; };
    for (let s = 0; s < 3; s++) { C[s] = []; for (let r = s === 2 ? 19 : D0; r <= (s === 2 ? R1 : D1); r++) { const p = place(s, r); C[s].push([r, p]); } }
    const at = Object.fromEntries(NL.map(q => [q.k + q.l, q])), alone = (s, r) => (s === 2 ? (r > 29 || r < 21 ? 1 : .3) : s === 1 ? (r > 19 && r < 31 ? 1 : 0) : r > 17 && r < 21 ? 1 : r > 20 && r < 30 ? .25 : 0); let was = null; const eye = new THREE.Vector3();
    // (reach, next: how far from your eyes the finest go, and the middle ones)
    function deal(step, reach, next) {
      for (const q of NL) q.n = 0; const len = SEQ.length;
      for (let s = 0; s < 3; s++) for (const [r, p] of C[s]) {
        const far = Math.hypot(p[0] - eye.x, p[1] - eye.y, p[2] - eye.z), c = SEQ[((step + 260 - r) % len + len) % len], k = s === 1 ? c : s === 0 ? MATE[c] : c === 'T' ? 'U' : c, q = at[(k === 'U' ? 'C' : k) + (far < reach ? 0 : far < next ? 1 : 2)], i = q.n; if (i >= q.g.instanceCount && i >= q.g.attributes.iPos.count) continue; q.n++; const a = q.g.attributes;
        a.iPos.array.set([r - D0, s, 0, 1], 4 * i); a.iQuat.array.set([alone(s, r), alone(s, r + 1), r, 0], 4 * i); a.iTint.array.set([...col[k], s === 0 ? 0 : s === 1 ? 128 : 255], 4 * i);
      }
      for (const q of NL) { q.g.instanceCount = q.n; q.e.visible = q.n > 0; for (const k of ['iPos', 'iQuat', 'iTint']) q.g.attributes[k].needsUpdate = true; }
    }
    yield; const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
    const N = tagsOf(o.TRIP)(L, [['mol.dna', lift(place(1, -3), 1.9), -7.7, -12], ['mol.rna', lift(place(2, 37), 1.3), -7.9, -12], ['mol.enzyme', M.name, -7.55, -12]]);
    return Object.assign(set, { mood: MOOD, params: {}, anchors: N.anchors, labels: N.labels, all,
      update(S) {
        L.put(S); const lw = L.lw, t = FX.u.uT.value, step = Math.floor(t / PACE), unit = Math.pow(10, lw + 9), reach = unit > 4.5 ? 0 : Math.min(5 * unit, 12), next = unit > 15 ? 0 : unit > 4.5 ? 3.9 * unit : 5.2 * unit + 9, key = step + '/' + Math.round(20 * lw); uGo.value = ease((t / PACE - step) / GO); if (key !== was) { was = key; o.eye(eye); deal(step, reach, next); }
        const k = unit < 4.6 ? 0 : unit < 26 ? 1 : 2; E.forEach((e, i) => { e.visible = i === k; });
      },
    });
  }
  return { prep: () => MOL.prep('mol_gene'), bits, mood: MOOD };
})();
