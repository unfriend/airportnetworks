// The net of the heart's cells (models/ht_net.py, notes/ht_net.md) in the place of the giver's (packages/muscle, heart.js: its cells, strands and the picture of its deepest sheet), so that its set draws ours:
//   HT.net(ms)   true once the giver's numbers hold ours (call it after SETS.heart.prep, before SETS.heart is made); HT.net.tex: the picture; HT.net.size: half its body's length and breadth (um); HT.net.k: our corners' step in the giver's
HT.net = (() => {
  const M = FLESH.file('ht_net'); let done = false, got = null, upTo = null; const NEAR = [45, 90, 180, 330, 520];
  // the numbers, kept as steps, a column at a time (in the wing's twin where there is one)
  const make = FLESH.beside('heart/net', function* () {
    const { q, corners: n, tris, threads: [nt, nk] } = M.meta, g = new THREE.BufferGeometry(), cols = function* (a, c, o) { for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = k * n; i < n; i++, j++) { v += a[j]; o[4 * i + k] = v; } yield; } return o; };
    const P = yield* cols(M.arr('p'), 3, new Int16Array(4 * n)), S = yield* cols(M.arr('s'), 4, new Int16Array(4 * n)), N = yield* cols(M.arr('n'), 4, new Int8Array(4 * n)), B = yield* cols(M.arr('b'), 4, new Uint8Array(4 * n)), h = M.arr('i'), I = n > 65535 ? new Uint32Array(3 * tris) : new Uint16Array(3 * tris);
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; if ((i & 65535) === 65535) yield; }
    // (the triangles near our own cell first, so that close by only they are drawn: NEAR um, one ring after the other)
    const J = new I.constructor(3 * tris), ring = new Uint8Array(tris), many = new Uint32Array(NEAR.length + 2), at = i => { const v = 4 * I[i], x = P[v] * q + 20, y = P[v + 1] * q; return Math.hypot(x, 1.2 * y); }; for (let t = 0; t < tris; t++) { const r = Math.min(at(3 * t), at(3 * t + 1), at(3 * t + 2)); let c = 0; while (c < NEAR.length && r > NEAR[c]) c++; ring[t] = c; many[c + 1]++; if ((t & 32767) === 32767) yield; }
    for (let c = 1; c < many.length; c++) many[c] += many[c - 1]; const first = many.slice(); for (let t = 0; t < tris; t++) { const k = 3 * first[ring[t]]++; J[k] = I[3 * t]; J[k + 1] = I[3 * t + 1]; J[k + 2] = I[3 * t + 2]; } yield;
    g.setIndex(new THREE.BufferAttribute(J, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('aNN', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aBk', new THREE.BufferAttribute(B, 4, true)); yield;
    const t = M.arr('th'); return { cel: g, upTo: Array.from(many).slice(1), fib: Array.from({ length: nt }, (_, i) => Array.from({ length: nk }, (_, k) => [0, 1, 2].map(c => t[3 * (i * nk + k) + c] * q))) };
  });
  const net = (ms = 8) => {
    if (done) return true; if (!M.prep()) return false; got = got || make(ms); if (!got) return false; if (MODELS.twin) return true; if (!(net.tex = M.pic('deep'))) return false;
    const { q, zoom, size } = M.meta, G = SETS.heart.got, D = MODELS.meta('heart'); upTo = got.upTo; G.fib = got.fib; G.cel = got.cel; G.cel.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); G.cel.name = 'ht_net'; G.lens = Uint16Array.of(0, 0, 0); Object.assign(D.zoom, zoom); net.size = size; net.k = q / D.q; got = null; return done = true;
  };
  net.within = um => { let c = 0; while (c < NEAR.length && um > NEAR[c]) c++; return 3 * upTo[c]; };     // (how much of its index reaches so far from our own cell)
  return net;
})();
