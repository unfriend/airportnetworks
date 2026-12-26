// The net of the heart's cells (models/ht_net.py, notes/ht_net.md) in the place of the giver's (packages/muscle, heart.js: its cells, strands and the picture of its deepest sheet), so that its set draws ours:
//   HT.net(ms)   true once the giver's numbers hold ours (call it after SETS.heart.prep, before SETS.heart is made); HT.net.tex: the picture; HT.net.size: half its body's length and breadth (um); HT.net.k: our corners' step in the giver's
HT.net = (() => {
  const M = FLESH.file('ht_net'); let job = null, done = false;
  function* make() {
    const { q, corners: n, tris, threads: [nt, nk], zoom, size } = M.meta, G = SETS.heart.got, D = MODELS.meta('heart'), g = new THREE.BufferGeometry();
    // (numbers kept as steps, a column at a time)
    const cols = function* (a, c, o) { for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = k * n; i < n; i++, j++) { v += a[j]; o[4 * i + k] = v; } yield; } return o; };
    const P = yield* cols(M.arr('p'), 3, new Int16Array(4 * n)), S = yield* cols(M.arr('s'), 4, new Int16Array(4 * n)), N = yield* cols(M.arr('n'), 4, new Int8Array(4 * n)), B = yield* cols(M.arr('b'), 4, new Uint8Array(4 * n)), h = M.arr('i'), I = n > 65535 ? new Uint32Array(3 * tris) : new Uint16Array(3 * tris);
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; if ((i & 65535) === 65535) yield; }
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 4)); g.setAttribute('aNN', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aBk', new THREE.BufferAttribute(B, 4, true)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); g.name = 'ht_net'; yield;
    const t = M.arr('th'); G.fib = Array.from({ length: nt }, (_, i) => Array.from({ length: nk }, (_, k) => [0, 1, 2].map(c => t[3 * (i * nk + k) + c] * q)));
    G.cel = g; G.lens = Uint16Array.of(0, 0, 0); Object.assign(D.zoom, zoom); net.size = size; net.k = q / D.q; while (!(net.tex = M.pic('deep'))) yield 'wait';
  }
  const net = (ms = 8) => { if (done) return true; if (!M.prep()) return false; const t0 = performance.now(); job = job || make(); do { const r = job.next(); if (r.done) { done = true; return true; } if (r.value === 'wait') return false; } while (performance.now() - t0 < ms); return false; };
  return net;
})();
