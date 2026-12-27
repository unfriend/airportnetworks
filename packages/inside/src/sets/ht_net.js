// The net of the heart's cells (models/ht_net.py, notes/ht_net.md) in the place of the giver's (packages/muscle, heart.js: its cells, strands and the picture of its deepest sheet), so that its set draws ours:
//   HT.net(ms)   true once the giver's numbers hold ours (call it after SETS.heart.prep, before SETS.heart is made); HT.net.tex: the picture; HT.net.size: half its body's length and breadth (um); HT.net.k: our corners' step in the giver's
HT.net = (() => {
  const M = FLESH.file('ht_net'), W = FLESH.file('ht_far'); let done = false, got = null, upTo = null; const NEAR = [45, 90, 180, 330, 520], DEEP = 28;
  // the numbers, kept as steps, a column at a time (in the wing's twin where there is one)
  const make = FLESH.beside('heart/net', function* () {
    const { q, corners: n, tris, threads: [nt, nk] } = M.meta, g = new THREE.BufferGeometry(), cols = function* (a, c, o) { for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = k * n; i < n; i++, j++) { v += a[j]; o[4 * i + k] = v; } yield; } return o; };
    const P = yield* cols(M.arr('p'), 3, new Int16Array(4 * n)), S = yield* cols(M.arr('s'), 4, new Int16Array(4 * n)), N = yield* cols(M.arr('n'), 4, new Int8Array(4 * n)), B = yield* cols(M.arr('b'), 4, new Uint8Array(4 * n)), h = M.arr('i'), I = n > 65535 ? new Uint32Array(3 * tris) : new Uint16Array(3 * tris);
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; if ((i & 65535) === 65535) yield; }
    // (the triangles at the window in our own cell first, ht_wall.js draws them by themselves; then those near our own cell, so that close by only they are drawn: NEAR um, one ring after the other; in each the nearest to the eye first, five um a step, so that what they hide is never worked out)
    const J = new I.constructor(3 * tris), ring = new Uint8Array(tris), many = new Uint32Array((NEAR.length + 2) * DEEP + 1), O = HT.open, win = i => { const v = 4 * I[i], x = P[v] * q - O[0], y = P[v + 1] * q - O[1]; return Math.abs(x) < 1.2 * O[2] + 6 && Math.abs(y) < 1.2 * O[3] + 10; }, up = i => P[4 * I[i] + 2] * q, at = i => { const v = 4 * I[i], x = P[v] * q + 20, y = P[v + 1] * q; return Math.hypot(x, 1.2 * y); }; for (let t = 0; t < tris; t++) { const r = Math.min(at(3 * t), at(3 * t + 1), at(3 * t + 2)); let c = 0; while (c < NEAR.length && r > NEAR[c]) c++; const z = Math.max(up(3 * t), up(3 * t + 1), up(3 * t + 2)), k = z > -5 && (win(3 * t) || win(3 * t + 1) || win(3 * t + 2)) ? 0 : (c + 1) * DEEP + Math.min(DEEP - 1, Math.max(0, Math.floor((14 - z) / 5))); ring[t] = k; many[k + 1]++; if ((t & 32767) === 32767) yield; }
    for (let c = 1; c < many.length; c++) many[c] += many[c - 1]; const first = many.slice(); for (let t = 0; t < tris; t++) { const k = 3 * first[ring[t]]++; J[k] = I[3 * t]; J[k + 1] = I[3 * t + 1]; J[k + 2] = I[3 * t + 2]; } yield;
    g.setIndex(new THREE.BufferAttribute(J, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('aNN', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aBk', new THREE.BufferAttribute(B, 4, true)); yield;
    // (its few triangles as one sees them from far above, and fewer still for the pieces round it: models/ht_far.py)
    const few = ['near', 'far'].map(k => { const a = W.arr(k), n = a.length / 3, o = new Uint32Array(3 * n), z = v => (v >>> 1) ^ -(v & 1); for (let i = 0, v = 0; i < n; i++) { v += a[i]; o[3 * i] = v; o[3 * i + 1] = v + z(a[n + i]); o[3 * i + 2] = v + z(a[2 * n + i]); } return o; }); yield;
    const t = M.arr('th'); return { few, cel: g, upTo: Array.from({ length: NEAR.length + 1 }, (_, c) => many[(c + 2) * DEEP]), win: many[1], fib: Array.from({ length: nt }, (_, i) => Array.from({ length: nk }, (_, k) => [0, 1, 2].map(c => t[3 * (i * nk + k) + c] * q))) };
  });
  const net = (ms = 8) => {
    if (done) return true; if (!M.prep() || !W.prep()) return false; got = got || make(ms); if (!got) return false; if (MODELS.twin) return true; if (!(net.tex = M.pic('deep'))) return false; net.tex.wrapT = THREE.MirroredRepeatWrapping;     // (past its rim, 1.95 mm, it goes on mirrored: held at its last row it was a fan of long stripes)
   
    const { q, zoom, size } = M.meta, G = SETS.heart.got, D = MODELS.meta('heart'); upTo = got.upTo; G.fib = got.fib; G.cel = got.cel; G.cel.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); G.cel.name = 'ht_net'; G.lens = Uint16Array.of(0, 0, 0); Object.assign(D.zoom, zoom); net.size = size; net.k = q / D.q; net.win = got.win; net.few = got.few; got = null; return done = true;
  };
  net.within = um => { let c = 0; while (c < NEAR.length && um > NEAR[c]) c++; return 3 * upTo[c]; };     // (how much of its index reaches so far from our own cell)
  return net;
})();
