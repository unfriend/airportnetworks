//#from e1_head
// Three qubits: how a gene network fits on a tiny quantum computer. Why pairs of genes, two walkers on the network as
// on a map, why the map must shrink, the bisections that give each gene a code of bits, the coarse operator A_c on a
// cube, its building blocks (Pauli strings), the toolbox a quantum computer runs well (a Lie algebra) and what falls
// outside it (the residual), and the recipe as a short circuit. After the method and the figures of Joel Hancock (his
// brief for this visualization, "Prompt: visualize network compression and the Pauli decomposition", 21 Oct 2026, his
// figure of Pauli strings on a cube and his 3-qubit card). The networks shown are examples, computed here (QMATH); the
// real run's numbers (QUBITS_DATA, on STRING) appear only where the story says "in the real network". American
// spelling in this story only, as the brief asks.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by packages/qubits/src/build.mjs from the tour's kit and the maths, data, look, sets and engine parts in packages/qubits/src:
// edit those, not this file.
HOST.register('qubits', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centered on the origin. The story fades
// sets in and out and drives them through their params (see SETS.x.params).
// QMATH (the maths, computed live from example networks), QUBITS_DATA (the real run's numbers, typed in) and QLOOK (the
// story's lit tubes, rings, balls and halos) come first, then the sets: pairs, cube, chart.
const SETS = {};
// the load's two layouts, worked out by src/build.mjs (QMATH's layout() checks each key)
const QLAY_STORED = {"a944e078:48622":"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","d91bebc4:41262":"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"};

// QMATH: the maths of the qubits story, computed live from small example networks (no real network data).
// Plain script: in packages/qubits/main.js it is pasted inside the story's closure (the build drops the module line at the
// end); in Node, require() or import it (packages/qubits/src/test-qmath.mjs checks it).
//
// What it does, in the order of the story:
// - example networks: the planted hypercube block model (8 groups of genes on the corners of a cube, after the authors'
//   synthetic check: 0.5 within a group, 0.04 between cube neighbors, 0.002 otherwise; here 40 genes a group) at three
//   strengths of mixing, and a random network with as many links as the clearest one; all seeded, so every device
//   builds the same ones;
// - the bisections: a stand-in for the authors' beam search (see cut()): spectral clustering into 2^L equal cells, then
//   the cube labelling that keeps the most coupling on one-bit hops; bisection q is bit q of the cell code, the first
//   bisection the most significant bit, so cells nest as prefixes; and random halvings to compare with;
// - the coarse operator A_c = P A P^T (P the normalized cell indicators), Sinkhorn-balanced over cells;
// - the Pauli decomposition of a 2^L x 2^L matrix over all 4^L strings by a Walsh-Hadamard transform, O(4^L L);
// - the algebras: the TFIM chain (X_q and Z_q Z_(q+1), closing to so(2L)) and so(2L+1) (plus the boundary Z on the top
//   qubit), closed under commutators of Pauli strings;
// - the residual ||A0 - Pi A0||_F / ||A0||_F of the traceless part, the reconstruction from the first k strings and its
//   error, and the angles of one Trotter step, theta = -2 c t.
//
// Pauli strings are indices k = (x << L) | z: bit q of x puts an X on qubit q, bit q of z a Z (both: Y). The string is
// sigma = i^|x & z| X^x Z^z, so (sigma)[b ^ x][b] = i^|x & z| (-1)^|z & b|. Qubit q is bit q of the cell index; q0 is
// the least significant bit, q(L-1) the first bisection. Names are written from the top qubit down: X2X1, Z0, Y2Y1.
const QMATH = (() => {
  // ------------------------------------------------------------------ helpers
  // the kit's seeded random numbers (the same sequence as K.rng)
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pop = v => { let c = 0; while (v) { v &= v - 1; c++; } return c; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ------------------------------------------------------------------ example networks
  // A network: { key, name, n, edges (Int32Array, pairs i<j), group (Int8Array, the planted corner of each gene, or
  // null), deg, nbr (CSR: off, adj) }. Genes are numbered in a shuffled order, so nothing can read the groups off it.
  function finish(key, name, n, list, group, note) {
    const edges = Int32Array.from(list), m = edges.length / 2, deg = new Int32Array(n);
    for (let e = 0; e < m; e++) { deg[edges[2 * e]]++; deg[edges[2 * e + 1]]++; }
    const off = new Int32Array(n + 1);
    for (let i = 0; i < n; i++) off[i + 1] = off[i] + deg[i];
    const adj = new Int32Array(2 * m), fill = off.slice(0, n);
    for (let e = 0; e < m; e++) { const a = edges[2 * e], b = edges[2 * e + 1]; adj[fill[a]++] = b; adj[fill[b]++] = a; }
    return { key, name, note, n, m, edges, group, deg, off, adj };
  }
  // the planted hypercube block model: 2^bits groups of per genes; a pair is linked with probability pin inside a group,
  // pnbr between groups one bit apart on the cube, pfar otherwise. Each may be a number or a function: pin(g),
  // pnbr(g, h, q) (q the bit they differ in), pfar(g, h) (g, h the groups' corners, 0 .. 2^bits - 1)
  function planted(o) {
    const bits = o.bits || 3, G = 1 << bits, per = o.per || 40, n = G * per, r = rng(o.seed || 1);
    const order = shuffle([...Array(n).keys()], r);   // gene id of the j-th member of the planted list
    const group = new Int8Array(n);
    for (let j = 0; j < n; j++) group[order[j]] = Math.floor(j / per);
    const f = v => (typeof v === 'function' ? v : () => v), pin = f(o.pin), pnbr = f(o.pnbr), pfar = f(o.pfar);
    const P = new Float64Array(G * G);
    for (let g = 0; g < G; g++) for (let h = 0; h < G; h++) {
      const x = g ^ h, d = pop(x);
      P[g * G + h] = d === 0 ? pin(g) : d === 1 ? pnbr(Math.min(g, h), Math.max(g, h), Math.log2(x)) : pfar(Math.min(g, h), Math.max(g, h));
    }
    const list = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (r() < P[group[a] * G + group[b]]) list.push(a, b);
    return finish(o.key, o.name, n, list, group, o.note);
  }
  // a random network (Erdos-Renyi) with a given number of links: no groups to find
  function random(o) {
    const n = o.n, r = rng(o.seed || 1), seen = new Set(), list = [];
    while (list.length < 2 * o.m) {
      const a = Math.floor(r() * n), b = Math.floor(r() * n);
      if (a === b) continue;
      const i = Math.min(a, b), j = Math.max(a, b);
      if (seen.has(i * n + j)) continue;
      seen.add(i * n + j); list.push(i, j);
    }
    return finish(o.key, o.name, n, list, null, o.note);
  }
  // the story's example networks (key, name, how it is made); built on first use and kept
  const sg = (g, q) => (g >> q & 1 ? -1 : 1);   // +1 where bit q of a corner is 0, -1 where it is 1
  const NETS = [
    { key: 'clear', name: 'Clear groups', kind: 'planted', per: 40, pin: 0.5, pnbr: 0.04, pfar: 0.002, seed: 11,
      note: '8 groups of 40 genes on a cube: linked with probability 0.5 inside a group, 0.04 between neighbors, 0.002 otherwise' },
    // (uneven, like a real network: some groups denser inside, hops along bit 1 strongest and stronger on the side
    // where bit 2 is 0, more links across one face diagonal than the other)
    { key: 'mixed', name: 'Uneven groups', kind: 'planted', per: 40, seed: 12,
      pin: g => 0.5 + 0.08 * sg(g, 2) * sg(g, 1) + 0.05 * sg(g, 2),
      pnbr: (g, h, q) => (q === 1 ? 0.14 + 0.04 * sg(g, 2) : q === 2 ? 0.09 : 0.07 + 0.03 * sg(g, 1)),
      pfar: (g, h) => ((g ^ h) === 6 ? (sg(g, 2) === sg(g, 1) ? 0.015 : 0.05) : (g ^ h) === 3 ? 0.03 : (g ^ h) === 5 ? 0.01 : 0.006),
      note: '8 groups of 40 genes on a cube, uneven: 0.37 to 0.63 inside a group, 0.04 to 0.18 between neighbors, 0.006 to 0.05 otherwise' },
    { key: 'blurred', name: 'Strong mixing', kind: 'planted', per: 40, pin: 0.5, pnbr: 0.25, pfar: 0.12, seed: 13,
      note: '8 groups of 40 genes on a cube: 0.5 inside a group, 0.25 between neighbors, 0.12 otherwise' },
    { key: 'random', name: 'Random network', kind: 'random', n: 320, seed: 14,
      note: '320 genes and as many links as the clear network, placed at random: no groups' },
  ];
  const DEFAULT = 'mixed';   // the story's network
  const cache = {};
  function network(key) {
    if (cache[key]) return cache[key];
    const s = NETS.find(x => x.key === key);
    if (!s) throw new Error('unknown network ' + key);
    const net = s.kind === 'planted' ? planted(s) : random(Object.assign({ m: network('clear').m }, s));
    return (cache[key] = net);
  }

  // ------------------------------------------------------------------ the bisections
  // The slowest modes: an orthonormal basis (n x k, column-major Float64Array) of the k leading eigenvectors of
  // (I + D^-1/2 A D^-1/2) / 2, by subspace iteration from a seeded start (the shift keeps the bulk below the groups').
  // (modes, cut and layout are generators that yield every couple of milliseconds of work, so the story can do them in idle
  // slices; the plain functions run them to the end, with the same results)
  const run = g => { let r; while (!(r = g.next()).done); return r.value; };
  function* modesG(net, k, iters = 100, seed = 5) {
    const { n, off, adj, deg } = net, r = rng(seed), isd = new Float64Array(n);
    for (let i = 0; i < n; i++) isd[i] = deg[i] ? 1 / Math.sqrt(deg[i]) : 0;
    let Q = new Float64Array(n * k).map(() => r() - 0.5);
    let W = new Float64Array(n * k);
    const orth = M => {   // modified Gram-Schmidt on the columns
      for (let c = 0; c < k; c++) {
        const v = M.subarray(c * n, c * n + n);
        for (let p = 0; p < c; p++) { const u = M.subarray(p * n, p * n + n); let d = 0; for (let i = 0; i < n; i++) d += u[i] * v[i]; for (let i = 0; i < n; i++) v[i] -= d * u[i]; }
        let s = 0; for (let i = 0; i < n; i++) s += v[i] * v[i];
        s = Math.sqrt(s) || 1; for (let i = 0; i < n; i++) v[i] /= s;
      }
    };
    orth(Q);
    for (let it = 0; it < iters; it++) {
      for (let c = 0; c < k; c++) {
        const v = Q.subarray(c * n, c * n + n), w = W.subarray(c * n, c * n + n);
        for (let i = 0; i < n; i++) {
          let s = 0;
          for (let e = off[i]; e < off[i + 1]; e++) s += isd[adj[e]] * v[adj[e]];
          w[i] = 0.5 * (v[i] + isd[i] * s);
        }
      }
      orth(W); [Q, W] = [W, Q];
      if (it % 2 === 1) yield;
    }
    return Q;
  }
  const modes = (net, k, iters, seed) => run(modesG(net, k, iters, seed));
  // k-means on the rows of X (n x d, row-major), farthest-point start from the longest row, then balanced cells
  // (cap genes each: the gene with the most to lose takes its nearest cell with room first), then Lloyd steps with the cap
  function* kmeansBalancedG(X, n, d, k, cap) {
    const C = new Float64Array(k * d), lab = new Int32Array(n).fill(-1);
    const dist = (i, c) => { let s = 0; for (let j = 0; j < d; j++) { const t = X[i * d + j] - C[c * d + j]; s += t * t; } return s; };
    let first = 0, best = -1;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < d; j++) s += X[i * d + j] ** 2; if (s > best) { best = s; first = i; } }
    for (let j = 0; j < d; j++) C[j] = X[first * d + j];
    const md = new Float64Array(n).fill(Infinity);
    for (let c = 1; c < k; c++) {
      let far = 0, fd = -1;
      for (let i = 0; i < n; i++) { md[i] = Math.min(md[i], dist(i, c - 1)); if (md[i] > fd) { fd = md[i]; far = i; } }
      for (let j = 0; j < d; j++) C[c * d + j] = X[far * d + j];
    }
    const centroids = () => {
      C.fill(0); const cnt = new Int32Array(k);
      for (let i = 0; i < n; i++) { cnt[lab[i]]++; for (let j = 0; j < d; j++) C[lab[i] * d + j] += X[i * d + j]; }
      for (let c = 0; c < k; c++) for (let j = 0; j < d; j++) C[c * d + j] /= cnt[c] || 1;
    };
    // plain Lloyd steps first, so the centers find the groups
    for (let it = 0; it < 30; it++) {
      let moved = false;
      for (let i = 0; i < n; i++) { let bc = 0, bd = Infinity; for (let c = 0; c < k; c++) { const t = dist(i, c); if (t < bd) { bd = t; bc = c; } } if (lab[i] !== bc) { lab[i] = bc; moved = true; } }
      centroids();
      if (!moved) break;
      yield;
    }
    // then the balanced assignment, twice
    const D = new Float64Array(n * k);
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) D[i * k + c] = dist(i, c);
      const room = new Int32Array(k).fill(cap), done = new Uint8Array(n);
      lab.fill(-1);
      for (let left = n; left > 0; left--) {
        let gi = -1, gc = -1, gr = -Infinity;
        for (let i = 0; i < n; i++) {
          if (done[i]) continue;
          let b1 = Infinity, b2 = Infinity, bc = -1;
          for (let c = 0; c < k; c++) { if (!room[c]) continue; const t = D[i * k + c]; if (t < b1) { b2 = b1; b1 = t; bc = c; } else if (t < b2) b2 = t; }
          const reg = (b2 === Infinity ? 0 : b2 - b1);
          if (reg > gr || (reg === gr && i < gi)) { gr = reg; gi = i; gc = bc; }
        }
        lab[gi] = gc; done[gi] = 1; room[gc]--;
        if (left % 32 === 0) yield;
      }
      centroids();
    }
    return lab;
  }
  // links between groups: W[a][b] (a != b counted once per link each way, a == b twice per link inside)
  function groupLinks(net, lab, k) {
    const W = new Float64Array(k * k);
    for (let e = 0; e < net.m; e++) { const a = lab[net.edges[2 * e]], b = lab[net.edges[2 * e + 1]]; W[a * k + b]++; W[b * k + a]++; }
    return W;
  }
  // The cut: spectral clustering into 2^L equal cells, then the codes. Every way of giving the 8 cells the codes 000 to
  // 111 is tried (with the first group at 000: flipping a bit of every code changes nothing that counts, so 7! = 5,040
  // ways are enough); the one kept puts the most links on one-bit hops (cube edges), then the fewest across
  // the first bisection, then the second (ties: the first found). Returns the codes (Uint8Array, L bits a gene; L up to 3).
  // This is a stand-in for the authors' beam search: like theirs, its result is an ordered list of global bisections.
  function* cutG(net, L = 3) {
    const k = 1 << L, n = net.n;
    const Q = yield* modesG(net, k);
    // drop the trivial mode (its direction is sqrt(degree)), keep the rest, rows normalized
    const v0 = new Float64Array(n); let s0 = 0;
    for (let i = 0; i < n; i++) { v0[i] = Math.sqrt(net.deg[i]); s0 += net.deg[i]; }
    for (let i = 0; i < n; i++) v0[i] /= Math.sqrt(s0) || 1;
    for (let c = 0; c < k; c++) { const v = Q.subarray(c * n, c * n + n); let d = 0; for (let i = 0; i < n; i++) d += v0[i] * v[i]; for (let i = 0; i < n; i++) v[i] -= d * v0[i]; }
    const X = new Float64Array(n * k);
    for (let i = 0; i < n; i++) {
      let s = 0; for (let c = 0; c < k; c++) s += Q[c * n + i] ** 2;
      s = Math.sqrt(s) || 1; for (let c = 0; c < k; c++) X[i * k + c] = Q[c * n + i] / s;
    }
    yield;
    const lab = yield* kmeansBalancedG(X, n, k, k, Math.ceil(n / k));
    yield;
    const W = groupLinks(net, lab, k);
    // the labelling: cur[g] = the code of group g
    let best = null, bs = null;
    const used = new Uint8Array(k), cur = new Int32Array(k);
    const score = () => {
      let one = 0; const across = new Float64Array(L);
      for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) {
        const w = W[a * k + b], x = cur[a] ^ cur[b];
        if (pop(x) === 1) one += w;
        for (let q = 0; q < L; q++) if (x >> q & 1) across[q] += w;
      }
      // (most on cube edges; then the fewest across the top bit, then the next)
      const s = [one]; for (let q = L - 1; q >= 0; q--) s.push(-across[q]);
      return s;
    };
    const better = (s, t) => { for (let i = 0; i < s.length; i++) { if (s[i] > t[i] + 1e-9) return true; if (s[i] < t[i] - 1e-9) return false; } return false; };
    used[0] = 1; cur[0] = 0;
    const rec = g => {
      if (g === k) { const s = score(); if (!bs || better(s, bs)) { bs = s; best = Int32Array.from(cur); } return; }
      for (let c = 0; c < k; c++) if (!used[c]) { used[c] = 1; cur[g] = c; rec(g + 1); used[c] = 0; }
    };
    const recG = function* (g) {   // (the top three levels as slices, the rest at once)
      if (g >= 4 || g >= k) { rec(g); return; }
      for (let c = 0; c < k; c++) if (!used[c]) { used[c] = 1; cur[g] = c; yield* recG(g + 1); used[c] = 0; if (g === 3) yield; }
    };
    yield* recG(1);
    const code = new Uint8Array(n);
    for (let i = 0; i < n; i++) code[i] = best[lab[i]];
    return code;
  }
  const cut = (net, L) => run(cutG(net, L));
  // random halvings: each bisection puts a random half of the genes on side 1 (the cells' sizes vary, as in the real
  // run's random baseline)
  function randomCut(net, L = 3, seed = 21) {
    const r = rng(seed), n = net.n, code = new Uint8Array(n);
    for (let q = L - 1; q >= 0; q--) {
      const ids = shuffle([...Array(n).keys()], r);
      for (let j = 0; j < n >> 1; j++) code[ids[j]] |= 1 << q;
    }
    return code;
  }
  // the codes at fewer bits: the first bisections only (cells nest as prefixes)
  const prefix = (code, Lfrom, Lto) => code.map(c => c >> (Lfrom - Lto));
  // how well a cut found the planted groups: the share of genes in their cell's most common group
  function purity(net, code, L) {
    if (!net.group) return null;
    const k = 1 << L, G = 1 << 3, cnt = new Int32Array(k * G);
    for (let i = 0; i < net.n; i++) cnt[code[i] * G + net.group[i]]++;
    let s = 0;
    for (let c = 0; c < k; c++) { let m = 0; for (let g = 0; g < G; g++) m = Math.max(m, cnt[c * G + g]); s += m; }
    return s / net.n;
  }
  const sizes = (code, L) => { const s = new Array(1 << L).fill(0); for (const c of code) s[c]++; return s; };

  // ------------------------------------------------------------------ the coarse operator
  // A_c = P A P^T with P[c][i] = 1/sqrt(|c|) for the genes of cell c: A_c[c][d] = links(c, d) / sqrt(|c| |d|), the
  // diagonal counting each link inside a cell twice (A is symmetric). N x N, row-major.
  function coarse(net, code, L) {
    const N = 1 << L, A = new Float64Array(N * N), sz = sizes(code, L);
    for (let e = 0; e < net.m; e++) { const a = code[net.edges[2 * e]], b = code[net.edges[2 * e + 1]]; A[a * N + b]++; A[b * N + a]++; }
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) A[a * N + b] = sz[a] && sz[b] ? A[a * N + b] / Math.sqrt(sz[a] * sz[b]) : 0;
    return A;
  }
  // symmetric Sinkhorn balancing: diag(x) A diag(x) with every row (and column) summing to 1, x_i (A x)_i = 1
  // (empty cells stay zero)
  function sinkhorn(A, N, tol = 1e-13, max = 2000) {
    const x = new Float64Array(N), Ax = new Float64Array(N), live = [];
    for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < N; j++) s += A[i * N + j]; if (s > 0) { live.push(i); x[i] = 1 / Math.sqrt(s); } }
    for (let it = 0; it < max; it++) {
      let err = 0;
      for (const i of live) { let s = 0; for (const j of live) s += A[i * N + j] * x[j]; Ax[i] = s; err = Math.max(err, Math.abs(x[i] * s - 1)); }
      if (err < tol) break;
      for (const i of live) x[i] = Math.sqrt(x[i] / Ax[i]);
    }
    const B = new Float64Array(N * N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) B[i * N + j] = x[i] * A[i * N + j] * x[j];
    return B;
  }
  // the share of the coupling between cells that runs along cube edges (cells one bit apart)
  function cubeShare(B, N) {
    let one = 0, all = 0;
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { all += B[a * N + b]; if (pop(a ^ b) === 1) one += B[a * N + b]; }
    return all ? one / all : 0;
  }

  // ------------------------------------------------------------------ Pauli strings
  const IM = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // i^m
  // in-place Walsh-Hadamard transform: f[z] <- sum_j (-1)^|z & j| f[j]
  function wht(f) {
    for (let h = 1; h < f.length; h <<= 1) for (let i = 0; i < f.length; i += h << 1) for (let j = i; j < i + h; j++) {
      const a = f[j], b = f[j + h]; f[j] = a + b; f[j + h] = a - b;
    }
    return f;
  }
  // The weights c_k = tr(sigma_k M) / N of a real N x N matrix (N = 2^L) on all 4^L strings, O(4^L L): for each X part
  // x, f[j] = M[j][j ^ x], and tr(X^x Z^z M) = sum_j (-1)^|z & j| f[j] is f's Walsh-Hadamard transform at z.
  // Returns { re, im } (Float64Array(4^L)); im is zero for a symmetric M.
  function pauli(M, L) {
    const N = 1 << L, re = new Float64Array(N * N), im = new Float64Array(N * N), f = new Float64Array(N);
    for (let x = 0; x < N; x++) {
      for (let j = 0; j < N; j++) f[j] = M[j * N + (j ^ x)];
      wht(f);
      for (let z = 0; z < N; z++) {
        const ph = IM[pop(x & z) & 3];
        re[(x << L) | z] = ph[0] * f[z] / N; im[(x << L) | z] = ph[1] * f[z] / N;
      }
    }
    return { re, im };
  }
  // The matrix sum_k c_k sigma_k (c: { re, im } or a plain array of real weights; only the strings in 'only', if given).
  // Returns { re, im } (Float64Array(N * N), row-major).
  function fromPauli(c, L, only) {
    const N = 1 << L, re = new Float64Array(N * N), im = new Float64Array(N * N);
    const cr = c.re || c, ci = c.im || null;
    const add = k => {
      const x = k >> L, z = k & (N - 1), a = cr[k], b = ci ? ci[k] : 0;
      if (!a && !b) return;
      const ph = IM[pop(x & z) & 3];
      for (let col = 0; col < N; col++) {
        const s = pop(z & col) & 1 ? -1 : 1, pr = ph[0] * s, pi = ph[1] * s, row = col ^ x;
        re[row * N + col] += a * pr - b * pi; im[row * N + col] += a * pi + b * pr;
      }
    };
    if (only) for (const k of only) add(k); else for (let k = 0; k < N * N; k++) add(k);
    return { re, im };
  }
  // one entry of a string: (sigma_k)[row][col], as [re, im] (0 unless col = row ^ x)
  function entry(k, L, row, col) {
    const N = 1 << L, x = k >> L, z = k & (N - 1);
    if ((row ^ col) !== x) return [0, 0];
    const ph = IM[pop(x & z) & 3], s = pop(z & col) & 1 ? -1 : 1;
    return [ph[0] * s, ph[1] * s];
  }
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  // a string's name, top qubit first: 'X2X1' (opts.sub: 'X₂X₁'); the identity is 'I'
  function name(k, L, opts = {}) {
    const N = 1 << L, x = k >> L, z = k & (N - 1);
    let s = '';
    for (let q = L - 1; q >= 0; q--) {
      const a = x >> q & 1, b = z >> q & 1;
      if (!a && !b) continue;
      s += (a && b ? 'Y' : a ? 'X' : 'Z') + (opts.sub ? SUB[q] : q);
    }
    return s || 'I';
  }
  // the inverse of name(): 'X2X1' or 'Z₀' -> k
  function parse(s, L) {
    if (s === 'I') return 0;
    let x = 0, z = 0;
    const t = String(s).replace(/[₀-₉]/g, c => String(SUB.indexOf(c)));
    for (const m of t.matchAll(/([XYZ])(\d+)/g)) { const q = +m[2]; if (m[1] !== 'Z') x |= 1 << q; if (m[1] !== 'X') z |= 1 << q; }
    return (x << L) | z;
  }
  // which qubits a string acts on, and how: [{ q, p: 'X' | 'Y' | 'Z' }] top qubit first
  const parts = (k, L) => { const N = 1 << L, x = k >> L, z = k & (N - 1), out = []; for (let q = L - 1; q >= 0; q--) { const a = x >> q & 1, b = z >> q & 1; if (a || b) out.push({ q, p: a && b ? 'Y' : a ? 'X' : 'Z' }); } return out; };
  // a string's kind for drawing: 'loops' (diagonal: I and Z strings, self-loops of sign +1 or -1), 'hops' (it moves
  // the walker across x: cube edges for one bit, face diagonals for two, body diagonals for three)
  const kind = (k, L) => (k >> L ? 'hops' : 'loops');
  const ys = (k, L) => pop((k >> L) & k & ((1 << L) - 1));
  // two strings anticommute when their symplectic product is odd; their product is the string k1 ^ k2 (up to a phase)
  const anti = (a, b, L) => { const N = 1 << L, xa = a >> L, za = a & (N - 1), xb = b >> L, zb = b & (N - 1); return (pop(xa & zb) + pop(za & xb)) & 1; };

  // ------------------------------------------------------------------ the algebras
  // the closure of a set of strings under commutators: [P, Q] = 2 P Q when they anticommute (a string, up to a
  // phase), 0 when they commute. Returns the strings, sorted.
  function closure(gens, L) {
    const list = [...new Set(gens)], seen = new Set(list);
    for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) {
      if (!anti(list[i], list[j], L)) continue;
      const p = list[i] ^ list[j];
      if (!seen.has(p)) { seen.add(p); list.push(p); }
    }
    return list.sort((a, b) => a - b);
  }
  // the generators: 'tfim' = X_q on every qubit and Z_q Z_(q+1) on neighbors (the TFIM chain, so(2L));
  // 'odd' = the same plus Z on the top qubit q(L-1) (so(2L+1)); in the circuit's order: X0 .. X(L-1), then
  // Z(L-1)Z(L-2) .. Z1Z0, then the boundary Z
  function generators(kindName, L) {
    const N = 1 << L, g = [];
    for (let q = 0; q < L; q++) g.push((1 << q) << L);
    for (let q = L - 2; q >= 0; q--) g.push((1 << q) | (1 << (q + 1)));
    if (kindName === 'odd') g.push(1 << (L - 1));
    return g.filter(k => k > 0 && k < N * N);
  }
  const ALG = { tfim: { label: L => `so(${2 * L})`, name: 'TFIM chain' }, odd: { label: L => `so(${2 * L + 1})`, name: 'TFIM chain with a boundary Z' } };
  const algCache = {};
  function algebra(kindName, L) {
    const id = kindName + L;
    if (algCache[id]) return algCache[id];
    const gens = generators(kindName, L), basis = closure(gens, L);
    return (algCache[id] = { kind: kindName, L, gens, basis, set: new Set(basis), dim: basis.length, label: ALG[kindName].label(L), name: ALG[kindName].name });
  }
  // the fit of weights c (from pauli()) to an algebra: the traceless part's squared norm T (sum over k != 0 of |c_k|^2),
  // the share inside the algebra's span, the share on its generators, and the residual sqrt(1 - inside), which is
  // ||A0 - Pi A0||_F / ||A0||_F (every string has the same norm, so the projection keeps the weights inside)
  function fit(c, L, alg) {
    const M = 1 << (2 * L), sq = k => c.re[k] * c.re[k] + (c.im ? c.im[k] * c.im[k] : 0);
    let T = 0, I = 0, G = 0;
    for (let k = 1; k < M; k++) T += sq(k);
    for (const k of alg.basis) if (k) I += sq(k);
    for (const k of alg.gens) G += sq(k);
    return { total: T, inside: T ? I / T : 1, gens: T ? G / T : 1, residual: T ? Math.sqrt(Math.max(0, 1 - I / T)) : 0 };
  }
  // the strings by weight, largest first (ties by index); zero weights left out
  function order(c, eps = 1e-12) {
    const M = c.re.length, ids = [];
    for (let k = 0; k < M; k++) if (Math.hypot(c.re[k], c.im ? c.im[k] : 0) > eps) ids.push(k);
    return ids.sort((a, b) => Math.hypot(c.re[b], c.im ? c.im[b] : 0) - Math.hypot(c.re[a], c.im ? c.im[a] : 0) || a - b);
  }
  // the matrix rebuilt from the first k strings of an order, and the error left: ||M - M_k||_F / ||M||_F
  const rebuild = (c, L, ord, k) => fromPauli(c, L, ord.slice(0, k));
  function errors(c, ord) {
    const sq = k => c.re[k] * c.re[k] + (c.im ? c.im[k] * c.im[k] : 0);
    let tot = 0; for (const k of ord) tot += sq(k);
    const out = [1]; let left = tot;
    for (const k of ord) { left -= sq(k); out.push(tot ? Math.sqrt(Math.max(0, left) / tot) : 0); }
    return out;   // out[j] = the error with the first j strings
  }
  // One Trotter step of e^(-iKt), K = I - A_c, on the generators: a gate R_P(theta) = exp(-i theta P / 2) per generator,
  // theta = -2 c_P t (with c_P = tr(P A_c) / 2^L); on the generator part it equals e^(+i A_c t) up to a global phase.
  function trotter(c, L, alg, t = 1) {
    return alg.gens.map(k => {
      const p = parts(k, L), type = p.length === 2 ? 'RZZ' : 'R' + p[0].p;
      return { k, name: name(k, L), type, qubits: p.map(o => o.q), c: c.re[k], theta: -2 * c.re[k] * t };
    });
  }

  // ------------------------------------------------------------------ a whole analysis
  // a network's cut (found or random, 3 bits, cached), its first L bits, A_c balanced, the weights and the fits
  const cuts = {};
  function* cut3G(netKey, how) {
    const id = netKey + ':' + how;
    if (!cuts[id]) { const net = network(netKey); cuts[id] = how === 'random' ? randomCut(net, 3) : yield* cutG(net, 3); }
    return cuts[id];
  }
  const cut3 = (netKey, how) => run(cut3G(netKey, how));
  const anCache = {};
  function analyze(netKey, o = {}) {
    const L = o.L || 3, how = o.cut || 'found', id = `${netKey}:${how}:${L}`;
    if (anCache[id]) return anCache[id];
    const net = network(netKey), code = prefix(cut3(netKey, how), 3, L), N = 1 << L;
    const raw = coarse(net, code, L), Ac = sinkhorn(raw, N), c = pauli(Ac, L), ord = order(c);
    const algs = { tfim: algebra('tfim', L), odd: algebra('odd', L) };
    const fits = { tfim: fit(c, L, algs.tfim), odd: fit(c, L, algs.odd) };
    let cutLinks = 0;
    for (let e = 0; e < net.m; e++) if (code[net.edges[2 * e]] !== code[net.edges[2 * e + 1]]) cutLinks++;
    return (anCache[id] = {
      net: netKey, cut: how, L, N, code, sizes: sizes(code, L), purity: purity(net, code, L), raw, Ac, c, order: ord,
      errors: errors(c, ord), fits, cubeShare: cubeShare(Ac, N), cutShare: net.m ? cutLinks / net.m : 0,
      trotter: { tfim: trotter(c, L, algs.tfim), odd: trotter(c, L, algs.odd) },
    });
  }

  // ------------------------------------------------------------------ a layout for drawing
  // force-directed (Fruchterman-Reingold), seeded and deterministic: dim 2 or 3, positions in about [-1, 1]; 'init' (a
  // function gene -> [x, y, z]) seeds it. Returns a Float32Array(n * 3) (z = 0 in 2D).
  function* layoutG(net, o = {}) {
    const n = net.n, dim = o.dim || 3, r = rng(o.seed || 3), P = new Float64Array(n * 3), F = new Float64Array(n * 3);
    for (let i = 0; i < n; i++) {
      const p = o.init ? o.init(i) : [r() * 2 - 1, r() * 2 - 1, dim === 3 ? r() * 2 - 1 : 0];
      for (let d = 0; d < 3; d++) P[3 * i + d] = d < dim ? p[d] + (r() - 0.5) * 0.02 : 0;
    }
    const iters = o.iters || 60, kk = (o.k || 1) * Math.pow((dim === 3 ? 8 : 4) / n, 1 / dim), grav = o.gravity || 0.1;
    let temp = o.temp || 0.2;
    for (let it = 0; it < iters; it++) {
      F.fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = P[3 * i] - P[3 * j], dy = P[3 * i + 1] - P[3 * j + 1], dz = P[3 * i + 2] - P[3 * j + 2];
        const d2 = dx * dx + dy * dy + dz * dz + 1e-6, f = kk * kk / d2;
        F[3 * i] += dx * f; F[3 * i + 1] += dy * f; F[3 * i + 2] += dz * f;
        F[3 * j] -= dx * f; F[3 * j + 1] -= dy * f; F[3 * j + 2] -= dz * f;
      }
      for (let e = 0; e < net.m; e++) {
        const i = net.edges[2 * e], j = net.edges[2 * e + 1];
        const dx = P[3 * i] - P[3 * j], dy = P[3 * i + 1] - P[3 * j + 1], dz = P[3 * i + 2] - P[3 * j + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9, f = d / kk;
        F[3 * i] -= dx * f; F[3 * i + 1] -= dy * f; F[3 * i + 2] -= dz * f;
        F[3 * j] += dx * f; F[3 * j + 1] += dy * f; F[3 * j + 2] += dz * f;
      }
      for (let i = 0; i < n; i++) {
        for (let d = 0; d < dim; d++) F[3 * i + d] -= grav * P[3 * i + d] * n * kk;
        const l = Math.hypot(F[3 * i], F[3 * i + 1], F[3 * i + 2]) || 1, s = Math.min(l, temp) / l;
        for (let d = 0; d < dim; d++) P[3 * i + d] += F[3 * i + d] * s;
      }
      temp *= 0.95;
      yield;
    }
    // centered and scaled to radius 1 (the 98th percentile)
    const cen = [0, 0, 0];
    for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) cen[d] += P[3 * i + d] / n;
    const rr = [];
    for (let i = 0; i < n; i++) { for (let d = 0; d < 3; d++) P[3 * i + d] -= cen[d]; rr.push(Math.hypot(P[3 * i], P[3 * i + 1], P[3 * i + 2])); }
    rr.sort((a, b) => a - b);
    const s = 1 / (rr[Math.floor(n * 0.98)] || 1);
    return Float32Array.from(P, v => v * s);
  }
  // The two layouts the story makes as it loads are stored in main.js by the build (QLAY_STORED, base64 Float32, by the key
  // of everything a layout depends on: the network, the options and the starting places), so a load need not repeat
  // them; any other call (other networks, explore, Node) works it out as before, and so does one whose inputs changed.
  const layoutKey = (net, o) => {
    const txt = JSON.stringify([net.n, net.m, Array.from(net.edges), o.dim || 3, o.iters || 60, o.seed || 3, o.k || 1, o.gravity || 0.1,
      o.temp || 0.2, o.init ? Array.from({ length: net.n }, (_, i) => o.init(i)) : 0],
      (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(6) : v));   // (browsers' sin and cos may differ in the last digit)
    let h = 0x811c9dc5;
    for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(16) + ':' + txt.length;
  };
  const STORED = typeof QLAY_STORED !== 'undefined' ? QLAY_STORED : {};
  const unpack = (b64, n) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const f = new Float32Array(u.buffer); return f.length === n * 3 ? f : null; };
  const layout = (net, o = {}) => { const s = STORED[layoutKey(net, o)], f = s && unpack(s, net.n); return f || run(layoutG(net, o)); };

  // ------------------------------------------------------------------ small facts for the text
  // the number of unordered pairs of n genes
  const pairs = n => n * (n - 1) / 2;
  // the dimension of so(m): m (m - 1) / 2; at L bits so(2L) has L(2L - 1), so(2L + 1) has L(2L + 1)
  const soDim = m => m * (m - 1) / 2;
  // the colors of the 8 cells (by code), the same in every set and pane
  const CELL_COLORS = ['#46d9ff', '#3ee08f', '#ffd166', '#ff8fd8', '#b9a6ff', '#7df0c8', '#ff9e6b', '#8fb8ff'];

  return {
    rng, pop, NETS, DEFAULT, network, planted, random, modes, cut, cutG, cut3G, layoutG, randomCut, prefix, purity, sizes, cut3,
    coarse, sinkhorn, cubeShare, wht, pauli, fromPauli, entry, name, parse, parts, kind, ys, anti,
    closure, generators, algebra, fit, order, rebuild, errors, trotter, analyze, layout, layoutKey, pairs, soDim, CELL_COLORS,
  };
})();

// QUBITS_DATA: the real run's numbers, typed in exactly as Joel Hancock's brief for this visualization gives them
// (21 Oct 2026, "Prompt: visualize network compression and the Pauli decomposition"; the brief's sections are named
// below). Everything else the story shows is computed live from example networks (QMATH, sets/qmath.js). The story
// says "in the real network" wherever it uses these numbers. American spelling in this story (the brief asks for it).
// Fields:
//   credit        who to credit: the method and the figures the story follows
//   network       the real network (brief, "1. The network"): STRING v12.5 physical protein interactions, combined
//                 score >= 500, mapped to HGNC gene symbols, largest connected component: genes
//   run           the full run (brief, "2. Bisections"): bits (8), cells (256), genes per cell (about 63); the picture
//                 uses 3 bits (8 cells)
//   cells3[]      the 3-bit cells of the main run { code, name (informal, read from gene families, not a GO
//                 enrichment), genes } (brief, "2. Bisections"); the owner chose example networks throughout, so the
//                 story need not show these
//   cubeShare     % of the coupling between cells on cube edges at 3 bits (brief, "3. The coarse operator")
//   weights3[]    the 3-bit A_c's largest Pauli weights, largest first [name, weight] (brief, "4. The Pauli
//                 decomposition"; the bottom row of the reference figure), and a tail not listed
//   outside3[]    the strings of weights3 outside so(7) (gray in the reference figure); I is the trace part
//   so7           at 3 bits: % of A_c's traceless weight on so(7)'s generators (gens) and in the whole algebra (whole)
//                 (brief, "5. Inside and outside the algebra")
//   residual      best residual by depth, main run, best algebra of the panel, ours and random partitions (bits 2..8;
//                 at 1 bit every partition has residual 0), and the best 8-bit variant (K = 256): 0.82
//   circuit       one Trotter step of e^(-iKt) at 3 bits in so(7) (brief, "Optional closing frame"): gates in time
//                 order { type, qubits, theta (rad) }, t, the convention
//   hamiltonian   the conventions (brief, "Conventions you must follow")
const QUBITS_DATA = {
  credit: 'Joel Hancock (the method and the figures it follows)',
  network: { source: 'STRING v12.5', kind: 'physical protein interactions', score: 500, mapping: 'HGNC gene symbols',
    component: 'largest connected component', genes: 16064 },
  run: { bits: 8, cells: 256, genesPerCell: 63, pictureBits: 3 },
  cells3: [
    { code: '000', name: 'Membrane signaling', genes: 2027 },
    { code: '001', name: 'RNA processing', genes: 2222 },
    { code: '010', name: 'Extracellular matrix', genes: 1954 },
    { code: '011', name: 'Folding and degradation', genes: 1987 },
    { code: '100', name: 'Olfaction and plasma', genes: 1953 },
    { code: '101', name: 'Cell cycle and ubiquitin', genes: 1928 },
    { code: '110', name: 'Respiratory chain', genes: 1987 },
    { code: '111', name: 'Gene expression', genes: 2006 },
  ],
  cubeShare: 61,
  weights3: [['I', 0.40], ['X1', 0.20], ['X2X1', 0.13], ['X2', 0.11], ['Z2Z1', 0.08], ['Y2Y1', 0.07], ['X0', 0.06],
    ['Z0', 0.05], ['X1X0', 0.04]],
  outside3: ['X2X1', 'Z0', 'X1X0'],
  so7: { gens: 66, whole: 73 },
  residual: {
    bits: [1, 2, 3, 4, 5, 6, 7, 8],
    ours: [0, 0.44, 0.52, 0.56, 0.68, 0.74, 0.81, 0.88],
    random: [0, 0.57, 0.75, 0.86, 0.92, 0.95, 0.97, 0.99],
    best8: 0.82, best8Variant: 'K = 256',
  },
  circuit: {
    bits: 3, algebra: 'so(7)', t: 1,
    gates: [
      { type: 'RX', qubits: [0], theta: -0.112 },
      { type: 'RX', qubits: [1], theta: -0.396 },
      { type: 'RX', qubits: [2], theta: -0.222 },
      { type: 'RZZ', qubits: [2, 1], theta: -0.163 },
      { type: 'RZZ', qubits: [1, 0], theta: 0.039 },
      { type: 'RZ', qubits: [2], theta: 0.029 },
    ],
    convention: 'theta = -2ct with c = tr(P A_c)/8 and R_P(theta) = exp(-i theta P/2); red for X-type gates, blue for Z-type, shaded by |theta|',
  },
  hamiltonian: { H: 'H = K + c V + rho R', K: 'K = I - A_c', V: 'V = -Diag(D)', R: 'R, the exchange operator between the two walkers (never written SWAP)' },
};

// QLOOK: the qubits story's shared look, used by its sets: lit, glowing tubes, rings and balls drawn as instanced
// meshes that a set refills every frame (a few hundred instances: cheap), plus soft halos. Solid or dashed (sign:
// solid +, dashed -), in the brief's visual language (purple edges, red and blue for +1 and -1).
// QLOOK(K, set) -> { tubes(max), rings(max), balls(max), boxes(max), halos(max), PURPLE, RED, BLUE, GRAY, ... }; each pool has
// begin(), add(...), end() (call end() after the adds: it sets the count and uploads), and .mesh (add it to a group).
const QLOOK = function (K, set) {
  const { THREE, rgb } = K;
  const FRAG = `
varying vec3 vC, vN, vV; varying float vA, vU, vD;
void main() {
  if (vD > 0.5 && fract(vU * vD) > 0.56) discard;   // dashed: a negative sign
  vec3 n = normalize(vN), v = normalize(vV);
  if (!gl_FrontFacing) n = -n;
  vec3 l = normalize(vec3(-0.45, 0.55, 0.7));          // over the viewer's left shoulder, as the scene's light
  float dif = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y;
  float rim = pow(1.0 - abs(dot(n, v)), 2.2), spec = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);
  vec3 col = vC * (0.3 + 0.5 * dif + 0.2 * hemi) + vC * rim * 0.9 + vec3(spec * 0.3);
  gl_FragColor = vec4(col, vA);
}`;
  const mat = vertex => {
    const m = new THREE.ShaderMaterial({ uniforms: { uA: set.uA }, vertexShader: vertex, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide });
    set.mats.push(m);
    return m;
  };
  const VTUBE = `
attribute vec3 aCol; attribute float aA, aDash;
uniform float uA;
varying vec3 vC, vN, vV; varying float vA, vU, vD;
void main() {
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vV = -mv.xyz; vC = aCol; vA = aA * uA; vU = uv.y; vD = aDash;
  gl_Position = projectionMatrix * mv;
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
  const VRING = `
attribute vec2 aUV, aRr; attribute vec3 aCol; attribute float aA, aDash;
uniform float uA;
varying vec3 vC, vN, vV; varying float vA, vU, vD;
void main() {
  float cu = cos(aUV.x), su = sin(aUV.x), cv = cos(aUV.y), sv = sin(aUV.y), R = aRr.x + aRr.y * cv;
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(R * cu, R * su, aRr.y * sv, 1.0);
  vN = normalize(normalMatrix * mat3(instanceMatrix) * vec3(cv * cu, cv * su, sv));
  vV = -mv.xyz; vC = aCol; vA = aA * uA; vU = aUV.x / 6.2831853; vD = aDash;
  gl_Position = projectionMatrix * mv;
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
  // only the part of a buffer in use goes to the graphics card, and only what changed since it last went (v136: a story
  // paused or at rest uploads nothing; every pool re-sent its whole buffers each frame): the used range's 32-bit words
  // against a copy of what last went, the stretch from the first change to the last sent (with a range set before and
  // not sent yet, both: three.js sets its count back to -1 once it has gone); a count of 0 sends nothing
  function upload(attr, n) {
    const len = n * attr.itemSize, a = attr.array, R = attr.updateRange, k = attr.itemSize;
    if (!len) return;
    const w = attr.words || (attr.words = new Uint32Array(a.buffer, a.byteOffset, a.length)), s = attr.sent || (attr.sent = new Uint32Array(a.length));
    let i = 0, j = len - 1;
    if (attr.sentN === len) {
      while (i < len && w[i] === s[i]) i++;
      if (i === len) return;
      while (w[j] === s[j]) j--;
    }
    let o = i - i % k, e = j - j % k + k;
    s.set(w.subarray(o, e), o); attr.sentN = len;
    if (R.count !== -1) { e = Math.max(e, R.offset + R.count); o = Math.min(o, R.offset); }
    R.offset = o; R.count = e - o; attr.needsUpdate = true;
  }
  // per-instance attributes on an instanced mesh
  function pool(geo, material, max, extra) {
    const g = new THREE.BufferGeometry();
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    g.setIndex(geo.index);
    const A = { aCol: 3, aA: 1, aDash: 1 };
    Object.assign(A, extra || {});
    const attrs = {};
    for (const k in A) { attrs[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * A[k]), A[k]); attrs[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, attrs[k]); }
    const mesh = new THREE.InstancedMesh(g, material, max);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false; mesh.count = 0;
    const P = { mesh, attrs, n: 0, max };
    P.begin = () => { P.n = 0; };
    P.end = () => {
      mesh.count = P.n; upload(mesh.instanceMatrix, P.n);
      for (const k in attrs) upload(attrs[k], P.n);
    };
    P.put = (m, col, a, dash) => {
      if (P.n >= max) return -1;
      const i = P.n++;
      mesh.setMatrixAt(i, m);
      const c = Array.isArray(col) ? col : rgb(col);
      attrs.aCol.array[3 * i] = c[0]; attrs.aCol.array[3 * i + 1] = c[1]; attrs.aCol.array[3 * i + 2] = c[2];
      attrs.aA.array[i] = a; attrs.aDash.array[i] = dash || 0;
      return i;
    };
    return P;
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _d = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _z = new THREE.Vector3(0, 0, 1);
  // tubes: open cylinders from a to b, radius r; dash = the number of dashes along it (0 solid)
  function tubes(max) {
    const P = pool(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), mat(VTUBE), max);
    P.add = (a, b, r, col, alpha, dash) => {
      _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = _d.length();
      if (len < 1e-6 || r <= 0 || alpha <= 0.004) return -1;
      _q.setFromUnitVectors(_y, _d.multiplyScalar(1 / len));
      _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      _m.compose(_p, _q, _s.set(r, len, r));
      return P.put(_m, col, alpha, dash ? Math.max(2, Math.round(dash)) : 0);
    };
    return P;
  }
  // rings: a torus around center c, its axis 'axis', major radius R, tube radius r; dash = dashes around it
  function rings(max) {
    const U = 40, V = 8, pos = [], uv = [], idx = [];
    for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const u = i / U * Math.PI * 2, v = j / V * Math.PI * 2; uv.push(u, v); pos.push(Math.cos(u), Math.sin(u), 0); }
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aUV', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const P = pool(geo, mat(VRING), max, { aRr: 2 });
    P.add = (c, axis, R, r, col, alpha, dash) => {
      if (R <= 0 || alpha <= 0.004) return -1;
      _d.set(axis[0], axis[1], axis[2]).normalize();
      _q.setFromUnitVectors(_z, _d);
      _m.compose(_p.set(c[0], c[1], c[2]), _q, _s.set(1, 1, 1));
      const i = P.put(_m, col, alpha, dash ? Math.max(4, Math.round(dash)) : 0);
      if (i >= 0) { P.attrs.aRr.array[2 * i] = R; P.attrs.aRr.array[2 * i + 1] = r; }
      return i;
    };
    return P;
  }
  // balls: lit spheres at p, radius r
  function balls(max) {
    const P = pool(new THREE.SphereGeometry(1, 16, 12), mat(VTUBE), max);
    P.add = (p, r, col, alpha) => {
      if (r <= 0 || alpha <= 0.004) return -1;
      _m.compose(_p.set(p[0], p[1], p[2]), _q.set(0, 0, 0, 1), _s.set(r, r, r));
      return P.put(_m, col, alpha, 0);
    };
    return P;
  }
  // boxes: lit blocks at p, sizes [sx, sy, sz] (gates)
  function boxes(max) {
    const P = pool(new THREE.BoxGeometry(1, 1, 1), mat(VTUBE), max);
    P.add = (p, sz, col, alpha) => {
      if (alpha <= 0.004) return -1;
      _m.compose(_p.set(p[0], p[1], p[2]), _q.set(0, 0, 0, 1), _s.set(sz[0], sz[1], sz[2]));
      return P.put(_m, col, alpha, 0);
    };
    return P;
  }
  // halos: soft additive glows (the kit's points), size in local units
  function halos(max) {
    const g = K.pointsGeo(max), m = K.points(set), pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    const P = { mesh: pts, n: 0 };
    const pa = g.attributes.position.array, ca = g.attributes.aCol.array, sa = g.attributes.aSize.array, aa = g.attributes.aA.array;
    P.begin = () => { P.n = 0; };
    P.add = (p, size, col, alpha) => {
      if (P.n >= max || alpha <= 0.004) return;
      const i = P.n++, c = Array.isArray(col) ? col : rgb(col);
      pa[3 * i] = p[0]; pa[3 * i + 1] = p[1]; pa[3 * i + 2] = p[2];
      ca[3 * i] = c[0]; ca[3 * i + 1] = c[1]; ca[3 * i + 2] = c[2];
      sa[i] = size; aa[i] = alpha;
    };
    P.end = () => {
      g.setDrawRange(0, P.n);
      for (const k of ['position', 'aCol', 'aSize', 'aA']) upload(g.attributes[k], P.n);
    };
    return P;
  }
  // depth writes only while the set is fully in (fading glass would hide what is behind it)
  const depth = () => { const on = set.uA.value > 0.97; for (const m of set.mats) if (m.blending === THREE.NormalBlending) m.depthWrite = on; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return {
    tubes, rings, balls, boxes, halos, depth, mix,
    PURPLE: rgb('#9a90ff'), RED: rgb('#ff5a4b'), BLUE: rgb('#4d94ff'), GRAY: rgb('#5d6676'), INK: rgb('#e7eef8'),
    AMBER: rgb('#ffb43b'), CELL: QMATH.CELL_COLORS.map(rgb),
  };
};

// The pairs set of the qubits story: why look at pairs (genes, and the grid of all their pairs growing until it fills
// the view), the network drawn as a city map with two walkers (one per gene of a pair) wandering its streets and
// settling in the valleys (illustrative: the valleys stand for the data term V, which this story does not model), a
// tiny chip with three qubits, and the map folding into eight neighborhoods with three-digit codes (the cells of the
// example network's cut: QMATH, sets/qmath.js).
// The map is the story's example network (QMATH.DEFAULT) laid out flat (force-directed, seeded; its eight groups
// start on a ring in Gray-code order, so neighborhoods next to each other differ in one digit). Everything follows the
// params and t: the walkers' routes are planned at load and read off by time.
SETS.pairs = function (K) {
  const { THREE, clamp, lerp, prog, smooth, rgb } = K;
  const set = K.newSet('pairs');
  const Q = QMATH, LK = QLOOK(K, set), PI = Math.PI;
  const NMAX = 240, Y0 = -0.3;   // the most genes in the grid of pairs; the map's ground level
  const spOf = nn => Math.min(0.16, 2.1 / nn);   // the grid's spacing: it keeps to about the view's size

  // ---------------------------------------------------------------- genes and the grid of their pairs
  // gene i sits on the diagonal at (x_i, y_i); the pair (i, j), i < j, at (x_i, y_j): a triangle that fills in as genes
  // are added (n from 6 to 240), its spacing shrinking so it keeps to the view
  const NP = NMAX * (NMAX - 1) / 2;
  const triU = { uN: { value: 6 }, uSp: { value: 0.16 }, uPairA: { value: 0 }, uGeneA: { value: 0 } };
  const triV = `
uniform float uN, uSp;
vec2 cellXY(float i, float j) { float w = (uN - 1.0) * uSp; return vec2(-0.5 * w + i * uSp, -0.5 * w + j * uSp); }`;
  const triMat = (geneRow) => {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime }, triU),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: K.GLSL + triV + `
attribute vec2 aIJ; attribute float aSeed;
uniform float uA, uPairA, uGeneA;
varying vec3 vC; varying float vA;
void main() {
  float i = aIJ.x, j = aIJ.y;
  vec2 xy = cellXY(i, j);
  vec4 mv = modelViewMatrix * vec4(xy, ${geneRow ? '0.01' : '0.0'}, 1.0);
  gl_Position = projectionMatrix * mv;
  float show = clamp(uN - j, 0.0, 1.0);
  ${geneRow
    ? 'vC = vec3(0.75, 0.95, 1.0); vA = uA * uGeneA * show; gl_PointSize = pointPx(max(uSp * 0.75, 0.014), mv);'
    : 'float tw = 0.7 + 0.3 * sin(uTime * 2.0 + aSeed * 60.0); vC = mix(vec3(0.55, 0.5, 1.0), vec3(0.35, 0.85, 1.0), aSeed); vA = uA * uPairA * show * tw * mix(1.0, 0.55, smoothstep(30.0, 200.0, uN)); gl_PointSize = pointPx(max(uSp * 0.5, 0.006), mv);'}
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `varying vec3 vC; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard;
  float a = max(smoothstep(0.5, 0.2, d) * 0.9, pow(1.0 - d * 2.0, 1.5) * 0.5); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.2, 0.0, d) * 0.4), vA * a); }`,
    });
    set.mats.push(m);
    return m;
  };
  let triP, triG;   // (the grid's points and its gene row: hidden while their alpha is nil, update)
  {
    const r = K.rng(5), ij = new Float32Array(NP * 2), sd = new Float32Array(NP);
    let o = 0;
    for (let j = 1; j < NMAX; j++) for (let i = 0; i < j; i++) { ij[2 * o] = i; ij[2 * o + 1] = j; sd[o++] = r(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    g.setAttribute('aIJ', new THREE.BufferAttribute(ij, 2)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    const gg = new THREE.BufferGeometry(), gij = new Float32Array(NMAX * 2);
    for (let i = 0; i < NMAX; i++) { gij[2 * i] = i; gij[2 * i + 1] = i; }
    gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NMAX * 3), 3));
    gg.setAttribute('aIJ', new THREE.BufferAttribute(gij, 2)); gg.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(NMAX), 1));
    const pp = new THREE.Points(g, triMat(false)), gp = new THREE.Points(gg, triMat(true));
    pp.frustumCulled = gp.frustumCulled = false;
    set.group.add(pp, gp); triP = pp; triG = gp;
  }
  // a dark slate behind the grid, as the map has its ground: the dots glow by adding light, which a light wall seen in
  // passthrough swallows (it grows with the grid: uW is its width). It never writes depth (update keeps it so: QLOOK's
  // depth() turns depth writing on for every normally blended material once the set is fully in, and the slate,
  // standing upright through the middle of the map, then hid the map's far half even while invisible)
  const slateU = { uW: { value: 1.3 }, uSlateA: { value: 0 } };
  let slate, slateM;
  {
    const m = slateM = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA }, slateU), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `uniform float uW; varying vec2 vP;
void main() { vP = position.xy * uW; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, -0.03, 1.0); }`,
      fragmentShader: `uniform float uA, uSlateA, uW; varying vec2 vP;
void main() {
  vec2 q = abs(vP) - vec2(0.5 * uW - 0.14); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);   // a rounded square
  vec2 g = abs(fract(vP * 9.0) - 0.5); float block = smoothstep(0.44, 0.5, max(g.x, g.y));   // the map ground's blocks
  gl_FragColor = vec4(mix(vec3(0.022, 0.032, 0.062), vec3(0.08, 0.11, 0.19), block * 0.45), uA * uSlateA * 0.97 * (1.0 - smoothstep(0.0, 0.12, d)));
}`,
    });
    set.mats.push(m);
    slate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    slate.renderOrder = -1; slate.frustumCulled = false;
    set.group.add(slate);
  }

  // ---------------------------------------------------------------- the map
  const net = Q.network(Q.DEFAULT), A3 = Q.analyze(Q.DEFAULT, { L: 3 }), code = A3.code, n = net.n;
  const GRAY = [0, 1, 3, 2, 6, 7, 5, 4], ringOf = c => GRAY.indexOf(c);
  const hood = c => { const a = ringOf(c) / 8 * 2 * PI + PI / 8; return [0.66 * Math.cos(a), 0.66 * Math.sin(a)]; };
  const P = Q.layout(net, { dim: 2, iters: 50, seed: 9, init: g => { const h = hood(code[g]); return [h[0] * 0.8, h[1] * 0.8, 0]; } });
  const MP = new Float32Array(n * 2), FP = new Float32Array(n * 2);   // the map's places, and folded into the hoods
  const cen = [...Array(8)].map(() => [0, 0, 0]);
  for (let g = 0; g < n; g++) { MP[2 * g] = P[3 * g] * 1.02; MP[2 * g + 1] = P[3 * g + 1] * 1.02; const c = cen[code[g]]; c[0] += MP[2 * g]; c[1] += MP[2 * g + 1]; c[2]++; }
  for (let g = 0; g < n; g++) { const c = cen[code[g]], h = hood(code[g]); FP[2 * g] = h[0] + (MP[2 * g] - c[0] / c[2]) * 0.3; FP[2 * g + 1] = h[1] + (MP[2 * g + 1] - c[1] / c[2]) * 0.3; }
  // two valleys, on opposite sides of the map: around the best-linked gene of two cells far apart on the ring
  const best = c => { let b = -1; for (let g = 0; g < n; g++) if (code[g] === c && (b < 0 || net.deg[g] > net.deg[b])) b = g; return b; };
  const VG = [best(GRAY[1]), best(GRAY[5])], SIG = 0.17;
  const VC = VG.map(g => [MP[2 * g], MP[2 * g + 1]]);
  const mapU = { uDepth: { value: 0 }, uSig: { value: SIG }, uV0: { value: new THREE.Vector2(...VC[0]) }, uV1: { value: new THREE.Vector2(...VC[1]) },
    uFold: { value: 0 }, uMapA: { value: 0 }, uHood: { value: -1 }, uCol: { value: LK.CELL.map(c => new THREE.Color(...c)) } };
  const GROUND = `
uniform float uDepth, uSig, uFold, uMapA, uHood; uniform vec2 uV0, uV1; uniform vec3 uCol[8];
float well(vec2 p) { return exp(-dot(p - uV0, p - uV0) / (uSig * uSig)) + exp(-dot(p - uV1, p - uV1) / (uSig * uSig)); }
float ground(vec2 p) { return -uDepth * well(p); }`;
  const ground = (x, z) => { const D = mapU.uDepth.value, s2 = SIG * SIG; let w = 0; for (const v of VC) w += Math.exp(-((x - v[0]) ** 2 + (z - v[1]) ** 2) / s2); return Y0 - D * w; };
  const mapG = new THREE.Group(); mapG.position.y = Y0; set.group.add(mapG);
  // the ground: a disc of city blocks; the valleys dip and glow
  {
    const geo = new THREE.PlaneGeometry(2.7, 2.7, 96, 96); geo.rotateX(-PI / 2);
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA }, mapU), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: GROUND + `
varying vec2 vP; varying float vW;
void main() { vP = position.xz; vW = well(vP); vec3 p = vec3(position.x, ground(vP), position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uA, uMapA, uDepth; varying vec2 vP; varying float vW;
void main() {
  float r = length(vP), edge = 1.0 - smoothstep(1.05, 1.3, r);
  vec2 g = abs(fract(vP * 9.0) - 0.5); float block = smoothstep(0.44, 0.5, max(g.x, g.y));
  vec3 col = mix(vec3(0.035, 0.05, 0.09), vec3(0.09, 0.12, 0.2), block * 0.6);
  float glow = clamp(vW, 0.0, 1.0) * clamp(uDepth * 9.0, 0.0, 1.0);
  col += vec3(1.0, 0.62, 0.18) * glow * 0.75;
  gl_FragColor = vec4(col, uA * uMapA * edge * (0.85 + 0.15 * glow));
}`,
    });
    set.mats.push(m);
    const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = -1;
    mapG.add(mesh);
  }
  // streets and street lights (the links and the genes), on the ground, folding into the neighborhoods
  const streetV = `
attribute vec2 aMap, aFoldP; attribute float aCode;
vec3 placeOf() { vec2 p = mix(aMap, aFoldP, smoothstep(0.0, 1.0, uFold)); return vec3(p.x, ground(p) + 0.006, p.y); }`;
  {
    const m = net.m, a = new Float32Array(m * 4), f = new Float32Array(m * 4), c = new Float32Array(m * 2), o = new Float32Array(m * 2);
    for (let e = 0; e < m; e++) {
      const i = net.edges[2 * e], j = net.edges[2 * e + 1];
      a.set([MP[2 * i], MP[2 * i + 1], MP[2 * j], MP[2 * j + 1]], 4 * e); f.set([FP[2 * i], FP[2 * i + 1], FP[2 * j], FP[2 * j + 1]], 4 * e);
      c[2 * e] = code[i]; c[2 * e + 1] = code[j]; o[2 * e] = code[j]; o[2 * e + 1] = code[i];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m * 6), 3));
    g.setAttribute('aMap', new THREE.BufferAttribute(a, 2)); g.setAttribute('aFoldP', new THREE.BufferAttribute(f, 2));
    g.setAttribute('aCode', new THREE.BufferAttribute(c, 1)); g.setAttribute('aOther', new THREE.BufferAttribute(o, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA }, mapU), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: GROUND + streetV + `
attribute float aOther; uniform float uA; varying vec3 vC; varying float vA;
void main() {
  vec3 p = placeOf(); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  float same = 1.0 - step(0.5, abs(aCode - aOther)), w = clamp(well(p.xz), 0.0, 1.0) * clamp(uDepth * 9.0, 0.0, 1.0);
  vec3 c = mix(vec3(0.45, 0.5, 0.75), uCol[int(aCode + 0.5)], uFold * same);
  float hi = uHood < 0.0 ? 1.0 : (abs(aCode - uHood) < 0.5 && same > 0.5 ? 1.6 : 0.35);
  vC = mix(c, vec3(1.0, 0.7, 0.3), w * 0.8);
  vA = uA * uMapA * (0.07 + 0.08 * w) * (1.0 - 0.6 * uFold * (1.0 - same)) * hi;
}`,
      fragmentShader: 'varying vec3 vC; varying float vA; void main() { if (vA < 0.003) discard; gl_FragColor = vec4(vC, vA); }',
    });
    set.mats.push(mat);
    const ls = new THREE.LineSegments(g, mat); ls.frustumCulled = false; mapG.add(ls);
  }
  {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 2), f = new Float32Array(n * 2), c = new Float32Array(n), sd = new Float32Array(n), r = K.rng(8);
    for (let i = 0; i < n; i++) { a[2 * i] = MP[2 * i]; a[2 * i + 1] = MP[2 * i + 1]; f[2 * i] = FP[2 * i]; f[2 * i + 1] = FP[2 * i + 1]; c[i] = code[i]; sd[i] = r(); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aMap', new THREE.BufferAttribute(a, 2)); g.setAttribute('aFoldP', new THREE.BufferAttribute(f, 2));
    g.setAttribute('aCode', new THREE.BufferAttribute(c, 1)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime }, mapU), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: K.GLSL + GROUND + streetV + `
attribute float aSeed; uniform float uA; varying vec3 vC; varying float vA;
void main() {
  vec3 p = placeOf() + vec3(0.0, 0.012, 0.0); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  float w = clamp(well(p.xz), 0.0, 1.0) * clamp(uDepth * 9.0, 0.0, 1.0), hi = uHood < 0.0 ? 1.0 : (abs(aCode - uHood) < 0.5 ? 1.5 : 0.3);
  vC = mix(mix(vec3(0.8, 0.85, 1.0), uCol[int(aCode + 0.5)], uFold), vec3(1.0, 0.75, 0.35), w);
  vA = uA * uMapA * (0.75 + 0.25 * sin(uTime * 1.7 + aSeed * 50.0)) * hi;
  gl_PointSize = pointPx(0.022 + 0.01 * w, mv);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `varying vec3 vC; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard;
  float a = max(smoothstep(0.5, 0.2, d) * 0.9, pow(1.0 - d * 2.0, 1.5) * 0.5); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.2, 0.0, d) * 0.4), vA * a); }`,
    });
    set.mats.push(mat);
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; mapG.add(pts);
  }

  // ---------------------------------------------------------------- the walkers: routes planned at load, read off by t
  const nbrs = g => Array.from(net.adj.subarray(net.off[g], net.off[g + 1]));
  function route(start, len, seed, inside) {
    const r = K.rng(seed), path = [start];
    for (let s = 1; s < len; s++) {
      const cur = path[s - 1], opts = nbrs(cur).filter(j => !inside || inside(j));
      path.push(opts.length ? opts[Math.floor(r() * opts.length)] : cur);
    }
    return path;
  }
  const inValley = v => g => Math.hypot(MP[2 * g] - VC[v][0], MP[2 * g + 1] - VC[v][1]) < SIG * 0.9;
  const startOf = c => { let b = 0; for (let g = 0; g < n; g++) if (code[g] === c) { b = g; break; } return b; };
  const W = [0, 1].map(w => ({ wander: route(startOf(GRAY[w ? 3 : 7]), 500, 101 + w), settled: route(VG[w], 300, 201 + w, inValley(w)) }));
  const SPEED = 1.15;
  const placeG = (g, fold) => { const x = lerp(MP[2 * g], FP[2 * g], fold), z = lerp(MP[2 * g + 1], FP[2 * g + 1], fold); return [x, ground(x, z), z]; };
  function along(path, t, fold) {
    const s = Math.max(0, t) * SPEED, i = Math.floor(s) % (path.length - 1), f = smooth(clamp((s - Math.floor(s)) * 1.4, 0, 1));
    const a = placeG(path[i], fold), b = placeG(path[i + 1], fold);
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  }
  const walkerAt = (w, t, settle, fold) => {
    const a = along(W[w].wander, t + w * 7.3, fold), b = along(W[w].settled, t * 0.6 + w * 3.1, fold), e = smooth(settle);
    const p = [lerp(a[0], b[0], e), 0, lerp(a[2], b[2], e)];
    p[1] = ground(p[0], p[2]) + 0.04;
    return p;
  };

  // ---------------------------------------------------------------- the chip: three qubits
  const CHIP = [1.32, -0.08, 0.36];
  const chip = new THREE.Group(); chip.position.set(...CHIP); chip.rotation.set(0.55, -0.35, 0); chip.scale.setScalar(1.35); set.group.add(chip);
  {
    const mk = (geo, col, o = {}) => { const m = K.fade(set, new THREE.MeshStandardMaterial(Object.assign({ color: col, metalness: 0.3, roughness: 0.55 }, o))); return new THREE.Mesh(geo, m); };
    chip.add(mk(new THREE.BoxGeometry(0.46, 0.035, 0.46), '#161d2c'));
    const die = mk(new THREE.BoxGeometry(0.32, 0.014, 0.32), '#2a3552', { metalness: 0.5, roughness: 0.35 }); die.position.y = 0.024; chip.add(die);
    const pads = [];
    for (let s = 0; s < 4; s++) for (let k = 0; k < 6; k++) {
      const u = -0.16 + k * 0.064, p = [[u, 0.2], [u, -0.2], [0.2, u], [-0.2, u]][s];
      const b = new THREE.BoxGeometry(0.036, 0.008, 0.036); b.translate(p[0], 0.021, p[1]); pads.push(b);
    }
    chip.add(mk(K.merge(pads), '#d9b45a', { metalness: 0.85, roughness: 0.3 }));
    const crosses = [];
    for (let q = 0; q < 3; q++) {
      const x = 0.09 - q * 0.09;   // q2 left, q0 right, as a code's digits read
      const a = new THREE.BoxGeometry(0.075, 0.007, 0.02), b = new THREE.BoxGeometry(0.02, 0.007, 0.075);
      a.translate(x, 0.034, 0); b.translate(x, 0.034, 0); crosses.push(a, b);
      const c = new THREE.BoxGeometry(0.05, 0.004, 0.008); c.translate(x - 0.045, 0.033, 0); if (q < 2) crosses.push(c);
    }
    chip.add(mk(K.merge(crosses), '#c9d2ff', { metalness: 0.6, roughness: 0.25, emissive: '#3a3f8a' }));
  }
  const qubitAt = q => { const v = new THREE.Vector3(0.09 - q * 0.09, 0.05, 0).multiplyScalar(1.35); v.applyEuler(chip.rotation).add(chip.position); return [v.x, v.y, v.z]; };

  // ---------------------------------------------------------------- the frame's moving parts (instanced, refilled)
  const balls = LK.balls(16), halos = LK.halos(80), tubes = LK.tubes(80), rings = LK.rings(16);
  set.group.add(balls.mesh, halos.mesh, tubes.mesh, rings.mesh);
  const WCOL = [rgb('#ff5ad9'), rgb('#46d9ff')];
  const now = { walkers: [[0, 0, 0], [0, 0, 0]], n: 6, code: -1 };
  function update(S, t) {
    LK.depth();
    slateM.depthWrite = false;
    const genes = clamp(S.pairs_genes, 0, 1), grid = clamp(S.pairs_grid, 0, 1), map = clamp(S.pairs_map, 0, 1);
    const tri = genes * (1 - map);
    const nn = 6 * Math.pow(NMAX / 6, grid);
    now.n = nn;
    triU.uN.value = nn; triU.uSp.value = spOf(nn);
    triU.uGeneA.value = tri; triU.uPairA.value = tri * prog(grid, 0, 0.04); triP.visible = triG.visible = tri > 0.003;
    slateU.uW.value = (nn - 1) * spOf(nn) + 0.56; slateU.uSlateA.value = tri; slate.visible = tri > 0.003;
    const fold = smooth(clamp(S.pairs_fold, 0, 1)), valley = clamp(S.pairs_valley, 0, 1), hoodK = Math.round(clamp(S.pairs_code, 0, 8)) - 1;
    now.code = hoodK;
    mapU.uMapA.value = map; mapU.uFold.value = fold; mapU.uDepth.value = 0.11 * valley; mapU.uHood.value = hoodK >= 0 ? hoodK : -1;
    mapG.visible = map > 0.003;
    balls.begin(); halos.begin(); tubes.begin(); rings.begin();
    // the walkers and their trails; the pair they settle on joined by an arc
    const walk = clamp(S.pairs_walk, 0, 1) * map, settle = clamp(S.pairs_settle, 0, 1);
    if (walk > 0.003) {
      for (let w = 0; w < 2; w++) {
        const p = walkerAt(w, t, settle, fold);
        now.walkers[w] = p;
        balls.add(p, 0.03, WCOL[w], walk);
        halos.add(p, 0.16, WCOL[w], 0.7 * walk);
        for (let j = 1; j <= 10; j++) halos.add(walkerAt(w, t - j * 0.07, settle, fold), 0.06 * (1 - j / 12), WCOL[w], 0.35 * walk * (1 - j / 11));
      }
      const arc = walk * prog(settle, 0.6, 1);
      if (arc > 0.01) {
        const a = now.walkers[0], b = now.walkers[1], pts = [];
        for (let j = 0; j <= 16; j++) { const u = j / 16; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * PI) * 0.45, lerp(a[2], b[2], u)]); }
        for (let j = 0; j < 16; j++) tubes.add(pts[j], pts[j + 1], 0.008, LK.AMBER, arc, 0);
        halos.add(pts[8], 0.22, LK.AMBER, 0.5 * arc);
      }
    }
    // the neighborhoods: a ring around each, in its cell's color; one picked lights up and its code shows on the chip
    const chipA = clamp(S.pairs_chip, 0, 1);
    if (fold > 0.01 && map > 0.01) for (let c = 0; c < 8; c++) {
      const h = hood(c), on = hoodK < 0 ? 1 : c === hoodK ? 1.4 : 0.35;
      rings.add([h[0], ground(h[0], h[1]) + 0.01, h[1]], [0, 1, 0], 0.16 * (c === hoodK ? 1.12 : 1), 0.006, LK.mix(LK.CELL[c], [1, 1, 1], c === hoodK ? 0.3 : 0), map * fold * Math.min(1, on), 0);
      if (c === hoodK) halos.add([h[0], ground(h[0], h[1]) + 0.03, h[1]], 0.5, LK.CELL[c], 0.35 * map * fold);
    }
    if (chipA > 0.01) {
      for (let q = 0; q < 3; q++) {
        const bit = hoodK >= 0 ? (hoodK >> q) & 1 : 0.5 + 0.5 * Math.sin(t * 2.2 + q * 2.1), p = qubitAt(q);
        halos.add(p, 0.09 + 0.06 * bit, LK.mix([0.5, 0.55, 1], [0.6, 1, 1], bit), chipA * (0.25 + 0.75 * bit));
        balls.add(p, 0.012, LK.mix([0.4, 0.45, 0.8], [0.85, 1, 1], bit), chipA);
      }
      if (hoodK >= 0 && fold > 0.5) {
        const a = qubitAt(1), h = hood(hoodK), b = [h[0], ground(h[0], h[1]) + 0.04, h[1]], pts = [];
        for (let j = 0; j <= 14; j++) { const u = j / 14; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * PI) * 0.3, lerp(a[2], b[2], u)]); }
        for (let j = 0; j < 14; j++) tubes.add(pts[j], pts[j + 1], 0.004, LK.CELL[hoodK], chipA * map * 0.8, 0);
      }
    }
    balls.end(); halos.end(); tubes.end(); rings.end();
    chip.visible = chipA > 0.003;
    chip.children.forEach(m => { if (m.material) m.material.opacity = m.material.userData.base * set.uA.value * chipA; });
  }

  // ---------------------------------------------------------------- anchors, labels, views
  const codeStr = c => c.toString(2).padStart(3, '0');
  const anchors = {
    tri: [0, 0, 0], genes0: () => { const w = (now.n - 1) * spOf(now.n); return [-0.5 * w, -0.5 * w, 0]; },
    corner: () => { const w = (Math.min(now.n, 12) - 1) * spOf(now.n); return [-0.5 * w - 0.12, 0.5 * w + 0.16, 0]; },
    map: [0, Y0, 0], walker0: () => now.walkers[0], walker1: () => now.walkers[1],
    valley0: [VC[0][0], Y0 - 0.05, VC[0][1]], valley1: [VC[1][0], Y0 - 0.05, VC[1][1]],
    chip: CHIP, q2: () => qubitAt(2), q1: () => qubitAt(1), q0: () => qubitAt(0),
  };
  for (let c = 0; c < 8; c++) anchors['hood' + c] = (() => { const h = hood(c); return [h[0] + 0.12, Y0 + 0.06, h[1]]; })();
  const fmtN = v => Math.round(v).toLocaleString('en-US');
  const labels = [
    { text: () => { const g = Math.round(now.n); return [`${fmtN(g)} genes shown`, ` · ${fmtN(g * (g - 1) / 2)} pairs`]; }, at: 'corner', cls: 'cyn', alpha: S => clamp(S.pairs_genes, 0, 1) * (1 - clamp(S.pairs_map, 0, 1)) },
    { text: ['Walker 1', ''], at: 'walker0', cls: 'mag', minor: true, alpha: S => clamp(S.pairs_walk, 0, 1) * clamp(S.pairs_map, 0, 1) * (1 - prog(S.pairs_settle, 0.5, 1)) * (1 - clamp(S.pairs_fold, 0, 1)) },
    { text: ['Walker 2', ''], at: 'walker1', cls: 'cyn', minor: true, alpha: S => clamp(S.pairs_walk, 0, 1) * clamp(S.pairs_map, 0, 1) * (1 - prog(S.pairs_settle, 0.5, 1)) * (1 - clamp(S.pairs_fold, 0, 1)) },
    { text: ['Valley', ' · illustrative'], at: 'valley0', cls: 'amb', alpha: S => prog(S.pairs_valley, 0.5, 1) * clamp(S.pairs_map, 0, 1) * (1 - clamp(S.pairs_fold, 0, 1)) },
    // (with a neighborhood picked, the chip's label reads its code: the three qubits' states)
    { text: () => ['Three qubits', now.code >= 0 ? ' · ' + codeStr(now.code) : ''], at: 'chip', cls: '', alpha: S => prog(S.pairs_chip, 0.5, 1) },
  ];
  for (let c = 0; c < 8; c++) labels.push({ text: [codeStr(c), ''], at: 'hood' + c, cls: 'cyn', alpha: S => {
    const k = Math.round(clamp(S.pairs_code, 0, 8)) - 1;
    return prog(S.pairs_fold, 0.6, 1) * clamp(S.pairs_map, 0, 1) * (k < 0 || k === c ? 1 : 0.45);
  } });
  const cam = {
    default: [18, 46, 3.6, 0.15, -0.3, 0],
    grid: [0, 3, 3.5, 0, 0, 0],
    map: [18, 46, 3.4, 0, -0.3, 0],
    walkers: [24, 34, 2.6, 0, -0.3, 0],
    chip: [-12, 34, 3.7, 0.45, -0.25, 0.1],
    hoods: [6, 58, 3.9, 0.35, -0.3, 0.05],
  };
  const controls = [{ key: 'view', label: 'View', options: [['pairs', 'Pairs'], ['map', 'Map'], ['walkers', 'Walkers'], ['hoods', 'Neighborhoods']] }];
  function explore(c) {
    const v = c.view || 'pairs', m = v === 'pairs' ? 0 : 1;
    return {
      pairs_genes: 1, pairs_grid: v === 'pairs' ? 1 : 0, pairs_map: m, pairs_walk: v === 'walkers' ? 1 : 0, pairs_valley: v === 'walkers' ? 1 : 0,
      pairs_settle: v === 'walkers' ? clamp((c.t - 4) / 4, 0, 1) : 0, pairs_chip: v === 'hoods' ? 1 : 0, pairs_fold: v === 'hoods' ? 1 : 0,
      // (the neighborhoods take turns: each one's code on the chip's three qubits)
      pairs_code: v === 'hoods' ? 1 + Math.floor((c.t || 0) / 1.6) % 8 : 0,
    };
  }
  const API = { genes: n, links: net.m, codes: [...Array(8).keys()].map(codeStr), hood: c => hood(c), nmax: NMAX };
  return Object.assign(set, {
    params: { pairs_a: 1, pairs_genes: 1, pairs_grid: 0, pairs_map: 1, pairs_walk: 1, pairs_valley: 1, pairs_settle: 0, pairs_chip: 0, pairs_fold: 0, pairs_code: 0 },
    update, anchors, labels, cam, controls, explore,
    api: () => API,
  });
};

// The cube set of the qubits story: an example network cut in two, in four and in eight (each cut one digit of a
// gene's code; the cells at the corners of a cube), the coarse operator A_c on the cube (a loop at each corner, purple
// edges as wide as the coupling), Pauli strings as small cubes in a gallery with their weights, added one by one into
// the big cube while the error left shrinks, and the toolbox: the strings inside an algebra stay bright, the rest go
// gray and are dropped (the residual). Everything is computed live by QMATH (sets/qmath.js) from the example networks;
// nothing here is the real network's.
// Axes as in the reference figure: the first cut (the top bit) is left (0) / right (1), the second front (0) / back
// (1), the third top (0) / bottom (1); so X on the top qubit hops left-right, Z on it is +1 on the left, -1 on the right.
// Signs: solid +, dashed -; corners red for +1, blue for -1 where a string puts a loop there.
// The gene-level network moves in its shaders (positions from the params); the cube, the strings and the gallery are
// refilled every frame from the params (a few hundred instances). Only the switch of network, cut, bits, algebra or
// focused string eases in its own time (0.35 s; a seek or the first frame shows the new one at once).
SETS.cube = function (K) {
  const { THREE, clamp, lerp, prog, smooth, rgb } = K;
  const set = K.newSet('cube');
  const Q = QMATH, LK = QLOOK(K, set);
  const NETS = Q.NETS, DEF = Math.max(0, NETS.findIndex(s => s.key === Q.DEFAULT));
  const H = 0.5, NB = 10, PI = Math.PI;
  const CUTS = ['found', 'random'], ALGS = ['tfim', 'odd'];
  // the corner of an L-bit code (h: half the cube's size)
  const corner = (c, L, h = H) => {
    const p = [0, 0, 0];
    for (let j = 0; j < L; j++) { const b = c >> (L - 1 - j) & 1; if (j === 0) p[0] = b ? h : -h; else if (j === 1) p[2] = b ? -h : h; else p[1] = b ? -h : h; }
    return p;
  };
  const codeStr = (c, L) => c.toString(2).padStart(L, '0');
  const cellCol = (c, L) => LK.CELL[c << (3 - L)];

  // ---------------------------------------------------------------- the gene-level network (one per example network,
  // built on first use)
  const GLSL = `
uniform float uBits, uGather, uH, uCut;
uniform vec3 uM0, uM1[2], uM2[4], uM3[8], uCol[8];
float bitOf(float c, float q) { return mod(floor(c / pow(2.0, q) + 0.001), 2.0); }
vec3 phases() { return vec3(smoothstep(0.0, 1.0, clamp(uBits, 0.0, 1.0)), smoothstep(0.0, 1.0, clamp(uBits - 1.0, 0.0, 1.0)), smoothstep(0.0, 1.0, clamp(uBits - 2.0, 0.0, 1.0))); }
vec3 movePos(vec3 p0, float c) {
  vec3 f = phases();
  float b2 = bitOf(c, 2.0), b1 = bitOf(c, 1.0), b0 = bitOf(c, 0.0);
  vec3 off = vec3((b2 > 0.5 ? 1.0 : -1.0) * f.x, (b0 > 0.5 ? -1.0 : 1.0) * f.z, (b1 > 0.5 ? -1.0 : 1.0) * f.y) * uH;
  vec3 m = mix(mix(mix(uM0, uM1[int(b2)], f.x), uM2[int(b2 * 2.0 + b1)], f.y), uM3[int(c + 0.5)], f.z);
  float s = mix(mix(mix(1.0, 0.55, f.x), 0.42, f.y), 0.32, f.z);
  return mix(off + (p0 - m) * s, off, uGather);
}
vec3 colOf(float c) {
  vec3 f = phases(), n = vec3(0.6, 0.58, 1.0);
  float b2 = bitOf(c, 2.0), b1 = bitOf(c, 1.0);
  return mix(mix(mix(n, uCol[int(b2 * 4.0)], f.x), uCol[int(b2 * 4.0 + b1 * 2.0)], f.y), uCol[int(c + 0.5)], f.z);
}`;
  const U = {
    uBits: { value: 0 }, uGather: { value: 0 }, uH: { value: H }, uCut: { value: 0 }, uLinkA: { value: 0.2 }, uGeneA: { value: 1 },
    uM0: { value: new THREE.Vector3() }, uM1: { value: [0, 1].map(() => new THREE.Vector3()) },
    uM2: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uM3: { value: [...Array(8)].map(() => new THREE.Vector3()) },
    uCol: { value: LK.CELL.map(c => new THREE.Color(...c)) },
  };
  const geneMat = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime }, U),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: K.GLSL + GLSL + `
attribute float aCode, aCodeR, aSeed;
uniform float uA, uGeneA;
varying vec3 vC; varying float vA;
void main() {
  float c = uCut > 0.5 ? aCodeR : aCode;
  vec4 mv = modelViewMatrix * vec4(movePos(position, c), 1.0);
  vC = colOf(c); vA = uA * uGeneA * (1.0 - smoothstep(0.6, 1.0, uGather)) * (0.75 + 0.25 * sin(uTime * 1.3 + aSeed * 40.0));
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointPx(0.03 * (1.0 - 0.4 * uGather), mv);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `
varying vec3 vC; varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float a = max(smoothstep(0.5, 0.2, d) * 0.9, pow(1.0 - d * 2.0, 1.5) * 0.5);
  gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.2, 0.0, d) * 0.4), vA * a);
}`,
  });
  set.mats.push(geneMat);
  const linkMat = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA }, U),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL + `
attribute float aCode, aCodeR, aOther, aOtherR;
uniform float uA, uLinkA;
varying vec3 vC; varying float vA;
void main() {
  float c = uCut > 0.5 ? aCodeR : aCode, o = uCut > 0.5 ? aOtherR : aOther;
  vec4 mv = modelViewMatrix * vec4(movePos(position, c), 1.0);
  gl_Position = projectionMatrix * mv;
  // a link across the cut being made flashes amber; links between cells dim once cut, links inside a cell take its color
  float flash = 0.0, across = 0.0;
  for (int k = 0; k < 3; k++) {
    float q = 2.0 - float(k), ph = clamp(uBits - float(k), 0.0, 1.0), diff = abs(bitOf(c, q) - bitOf(o, q));
    flash = max(flash, diff * sin(ph * 3.14159));
    across = max(across, diff * smoothstep(0.0, 1.0, ph));
  }
  vec3 base = mix(colOf(c), vec3(0.55, 0.55, 0.85), across);
  vC = mix(base, vec3(1.0, 0.72, 0.25), flash);
  vA = uA * uLinkA * (1.0 - 0.7 * across + 2.5 * flash) * (1.0 - smoothstep(0.3, 0.8, uGather));
}`,
    fragmentShader: `
varying vec3 vC; varying float vA;
void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }`,
  });
  set.mats.push(linkMat);
  const NET = [];   // per network index: { built, an (found, random: 3-bit analyses), M: centroids per cut, pts, lns }
  const geneGroup = new THREE.Group();
  set.group.add(geneGroup);
  const LAY = [];   // layouts made ahead by the warming below
  function buildNet(i) {
    if (NET[i]) return NET[i];
    const s = NETS[i], net = Q.network(s.key), n = net.n;
    const an = { found: Q.analyze(s.key, { L: 3, cut: 'found' }), random: Q.analyze(s.key, { L: 3, cut: 'random' }) };
    // the layout: force-directed in 3D, started from a loose ball (seeded)
    const P = LAY[i] || Q.layout(net, { dim: 3, iters: 45, seed: 7 + i });
    for (let j = 0; j < P.length; j++) P[j] *= 0.78;
    // the centroids of each group at each level, per cut
    const M = {};
    for (const how of CUTS) {
      const code = an[how].code, acc = [[0, 0, 0, 0]], lv = [2, 4, 8].map(k => [...Array(k)].map(() => [0, 0, 0, 0]));
      for (let g = 0; g < n; g++) {
        const c = code[g], p = [P[3 * g], P[3 * g + 1], P[3 * g + 2]];
        const add = a => { a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; };
        add(acc[0]); add(lv[0][c >> 2]); add(lv[1][c >> 1]); add(lv[2][c]);
      }
      const mean = a => (a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3]] : [0, 0, 0]);
      M[how] = { m0: mean(acc[0]), m1: lv[0].map(mean), m2: lv[1].map(mean), m3: lv[2].map(mean) };
    }
    const r = K.rng(31 + i), cf = an.found.code, cr = an.random.code;
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P), 3));
    pg.setAttribute('aCode', new THREE.BufferAttribute(Float32Array.from(cf), 1));
    pg.setAttribute('aCodeR', new THREE.BufferAttribute(Float32Array.from(cr), 1));
    pg.setAttribute('aSeed', new THREE.BufferAttribute(Float32Array.from({ length: n }, () => r()), 1));
    const pts = new THREE.Points(pg, geneMat);
    const m = net.m, lp = new Float32Array(m * 6), a1 = new Float32Array(m * 2), a2 = new Float32Array(m * 2), o1 = new Float32Array(m * 2), o2 = new Float32Array(m * 2);
    for (let e = 0; e < m; e++) {
      const a = net.edges[2 * e], b = net.edges[2 * e + 1];
      lp.set([P[3 * a], P[3 * a + 1], P[3 * a + 2], P[3 * b], P[3 * b + 1], P[3 * b + 2]], 6 * e);
      a1[2 * e] = cf[a]; a1[2 * e + 1] = cf[b]; o1[2 * e] = cf[b]; o1[2 * e + 1] = cf[a];
      a2[2 * e] = cr[a]; a2[2 * e + 1] = cr[b]; o2[2 * e] = cr[b]; o2[2 * e + 1] = cr[a];
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    lg.setAttribute('aCode', new THREE.BufferAttribute(a1, 1)); lg.setAttribute('aCodeR', new THREE.BufferAttribute(a2, 1));
    lg.setAttribute('aOther', new THREE.BufferAttribute(o1, 1)); lg.setAttribute('aOtherR', new THREE.BufferAttribute(o2, 1));
    const lns = new THREE.LineSegments(lg, linkMat);
    pts.frustumCulled = lns.frustumCulled = false;
    pts.visible = lns.visible = false;
    geneGroup.add(lns, pts);
    return (NET[i] = { an, M, pts, lns, m, linkA: Math.min(0.09, 0.09 * 4000 / m) });
  }
  buildNet(DEF);
  // The rest is made ahead, a slice at a time (while the set is hidden, and a little each frame while it shows), so picking
  // another network or another number of bits in explore finds its analysis made: the default network's (bits, cut)
  // analyses first, then for each other network its cut, its analyses, its layout and its objects. (Each step is a couple
  // of milliseconds here; the same results as asking for them at once.)
  let WARM = null;
  function* warmG() {
    for (const i of [DEF, ...NETS.map((_, j) => j).filter(j => j !== DEF)]) {
      const key = NETS[i].key;
      yield* Q.cut3G(key, 'found'); Q.cut3(key, 'random'); yield;
      for (const how of CUTS) for (const L of [3, 2, 1]) { Q.analyze(key, { L, cut: how }); yield; }
      if (!LAY[i] && !NET[i]) LAY[i] = yield* Q.layoutG(Q.network(key), { dim: 3, iters: 45, seed: 7 + i });
      buildNet(i); yield;
    }
  }
  function warm(ms) {
    if (WARM === false) return false;
    if (!WARM) WARM = warmG();
    const t0 = performance.now();
    do { if (WARM.next().done) { WARM = false; return false; } } while (performance.now() - t0 < ms);
    return true;
  }

  // ---------------------------------------------------------------- the cut planes (a glowing sheet at each cut)
  const planeMat = () => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: set.uA, uK: { value: 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uA, uK; varying vec2 vUv;
void main() {
  vec2 e = min(vUv, 1.0 - vUv); float edge = smoothstep(0.03, 0.0, min(e.x, e.y));
  vec2 g = abs(fract(vUv * 10.0) - 0.5); float grid = smoothstep(0.47, 0.5, max(g.x, g.y));
  gl_FragColor = vec4(vec3(0.75, 0.7, 1.0), uA * uK * (0.025 + 0.5 * edge + 0.1 * grid));
}`,
    });
    set.mats.push(m);
    return m;
  };
  const planes = [0, 1, 2].map(k => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), planeMat());
    if (k === 0) m.rotation.y = PI / 2; else if (k === 2) m.rotation.x = PI / 2;
    set.group.add(m);
    return m;
  });

  // ---------------------------------------------------------------- the cube, the strings and the gallery
  const tubes = LK.tubes(460), rings = LK.rings(150), balls = LK.balls(150), halos = LK.halos(60);
  set.group.add(tubes.mesh, rings.mesh, balls.mesh, halos.mesh);
  const up = [0, 1, 0], fwd = [0, 0, 1];
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add3 = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  // a corner's loop: a ring just outside the corner, standing in the plane of the outward direction
  function loop(p, cen, scale, v, col, alpha) {
    if (Math.abs(v) < 0.015 || alpha < 0.01) return;
    const o = norm([p[0] - cen[0], p[1] - cen[1], p[2] - cen[2]]);
    let ax = cross(o, up); if (Math.hypot(...ax) < 0.3) ax = cross(o, fwd);
    const a = Math.min(1, Math.abs(v)), R = (0.03 + 0.06 * a) * scale, r = (0.004 + 0.007 * a) * scale;
    rings.add(add3(p, o, R + 0.02 * scale), norm(ax), R, r, col, alpha * clamp(Math.abs(v) * 6, 0, 1), v < 0 ? 12 : 0);
  }
  function edge(a, b, scale, v, col, alpha, ghost) {
    const w = Math.min(1, Math.abs(v));
    if (w < 0.012 || alpha < 0.01) return;
    const r = ghost ? (0.0035 + 0.006 * w) * scale : (0.004 + 0.022 * w) * scale, len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    tubes.add(a, b, r, col, alpha * clamp(w * 8, 0, 1), v < 0 ? len / (0.05 * scale) : 0);
  }
  // the cube's frame: thin gray edges and corner dots
  function frame(cen, h, L, alpha, dot) {
    const N = 1 << L, P = [];
    for (let c = 0; c < N; c++) P.push(add3(cen, corner(c, L, h)));
    for (let a = 0; a < N; a++) for (let q = 0; q < L; q++) { const b = a ^ (1 << q); if (b > a) tubes.add(P[a], P[b], 0.0028 * h / 0.12, LK.GRAY, alpha * 0.8, 0); }
    if (dot) for (let c = 0; c < N; c++) balls.add(P[c], dot, [0.75, 0.73, 0.95], alpha);
    return P;
  }
  // one Pauli string drawn on a cube centered at cen (half size h): hops as tubes, loops as rings, signs solid/dashed
  function drawString(k, L, cen, h, alpha, gray, bright) {
    const N = 1 << L, P = frame(cen, h, L, alpha * 0.8, 0.012 * h / 0.12), sc = h / H;
    const col = LK.mix(LK.PURPLE, LK.GRAY, gray), x = k >> L;
    for (let c = 0; c < N; c++) {
      if (x === 0) {
        const v = Q.entry(k, L, c, c)[0];
        loop(P[c], cen, sc * 1.25, v, col, alpha);
        balls.add(P[c], 0.022 * sc * 1.4, LK.mix(v > 0 ? LK.RED : LK.BLUE, LK.GRAY, gray), alpha);
      } else {
        const d = c ^ x;
        if (d > c) edge(P[c], P[d], sc * 1.1, Q.entry(k, L, d, c)[0], col, alpha);
      }
    }
    if (bright > 0.01) halos.add(cen, h * 3.2, LK.PURPLE, 0.35 * bright * alpha);
  }

  // ---------------------------------------------------------------- what to show: the analysis and its matrices
  const anOf = (ni, ci, L) => { buildNet(ni); return Q.analyze(NETS[ni].key, { L, cut: CUTS[ci] }); };
  // (kept matrices per analysis and algebra: the trace part and the strings inside)
  const keptCache = {};
  function kept(A, ai) {
    const id = `${A.net}:${A.cut}:${A.L}:${ai}`;
    if (!keptCache[id]) { const alg = Q.algebra(ALGS[ai], A.L); keptCache[id] = Q.fromPauli(A.c, A.L, [0, ...alg.basis.filter(k => k)]).re; }
    return keptCache[id];
  }
  const cur = { id: '', D: new Float64Array(64), G: new Float64Array(64), focus: -1, fa: 0, L: 3, first: true };
  function targets(S, A, L) {
    const N = 1 << L, D = new Float64Array(N * N), G = new Float64Array(N * N), ai = Math.round(clamp(S.cube_algebra, 0, 1));
    let vmax = 1e-9, dmax = 1e-9;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = A.Ac[i * N + j]; if (i === j) dmax = Math.max(dmax, Math.abs(v)); else vmax = Math.max(vmax, Math.abs(v)); }
    // the rebuilt sum: the first strings of the order, each as far as it has arrived
    const build = clamp(S.cube_build, 0, 1), sum = clamp(S.cube_sum, 0, NB), keep = clamp(S.cube_keep, 0, 1);
    const R = new Float64Array(N * N);
    if (build > 0) A.order.slice(0, NB).forEach((k, j) => {
      const w = smooth(clamp(sum - j, 0, 1));
      if (w <= 0) return;
      for (let c = 0; c < N; c++) { const x = k >> L, d = c ^ x; R[d * N + c] += w * A.c.re[k] * Q.entry(k, L, d, c)[0]; }
    });
    const Kp = keep > 0 ? kept(A, ai) : null;
    for (let i = 0; i < N * N; i++) {
      let v = lerp(A.Ac[i], R[i], build);
      if (Kp) v = lerp(v, Kp[i], keep);
      const diag = Math.floor(i / N) === i % N;
      D[i] = v / (diag ? dmax : vmax);
      G[i] = A.Ac[i] / (diag ? dmax : vmax);
    }
    return { D, G };
  }

  // ---------------------------------------------------------------- update
  const anchorsNow = { cube: [0, 0, 0], sc: 1, slots: [], gauge: [0, -0.8, 0] };
  const HB = 0.17;   // a brick's half size
  const slotPos = s => { const col = s % 5, row = s < 5 ? 0 : 1; return [col * 0.56, row ? -0.46 : 0.4, -0.2 * ((col - 2) / 2) ** 2]; };
  for (let s = 0; s < NB; s++) anchorsNow.slots.push(slotPos(s));
  let curA = null, curL = 3, curAlg = 1, curList = [], curLesson = false;
  // the lesson: the reference figure's top row, the strings' kinds one by one (no weights)
  const LESSON = ['I', 'X0', 'X1', 'X2', 'Z2', 'Z2X1', 'X2X1', 'Y2Y1'];
  const lessonOf = L => LESSON.filter(nm => !/\d/.test(nm) || Math.max(...nm.match(/\d/g).map(Number)) < L).map(nm => Q.parse(nm, L));
  function update(S, t, dt) {
    LK.depth();
    if (WARM !== false) warm(1);   // (a little of the making ahead while it shows too)
    const ni = clamp(Math.round(S.cube_net), 0, NETS.length - 1), ci = clamp(Math.round(S.cube_cut), 0, 1);
    const bits = clamp(S.cube_bits, 0, 3), L = clamp(Math.round(bits), 1, 3), ai = Math.round(clamp(S.cube_algebra, 0, 1));
    const A = anOf(ni, ci, L);
    curA = A; curL = L; curAlg = ai;
    const NT = buildNet(ni), snap = cur.first || !(dt > 0) || dt > 0.25, ease = snap ? 1 : 1 - Math.exp(-dt * 8);
    cur.first = false;
    // the genes
    const genes = clamp(S.cube_genes, 0, 1), ac = clamp(S.cube_ac, 0, 1);
    NET.forEach((o, i) => { if (o) o.pts.visible = o.lns.visible = i === ni && genes > 0.003 && ac < 0.999; });
    const how = CUTS[ci], M = NT.M[how];
    U.uBits.value = bits; U.uGather.value = ac; U.uCut.value = ci;
    U.uGeneA.value = genes; U.uLinkA.value = NT.linkA * genes;
    U.uM0.value.set(...M.m0); M.m1.forEach((p, j) => U.uM1.value[j].set(...p)); M.m2.forEach((p, j) => U.uM2.value[j].set(...p)); M.m3.forEach((p, j) => U.uM3.value[j].set(...p));
    planes.forEach((m, k) => { const ph = clamp(bits - k, 0, 1); m.material.uniforms.uK.value = genes * Math.sin(ph * PI) * (1 - ac); m.visible = m.material.uniforms.uK.value > 0.003; });

    // the big cube: where, how big
    const br = smooth(clamp(S.cube_bricks, 0, 1)), cen = [lerp(0, -1.08, br), lerp(0, 0.02, br), 0], sc = lerp(1, 0.86, br);
    anchorsNow.cube = cen; anchorsNow.sc = sc;
    const N = 1 << L, h = H * sc;
    // the values shown, eased when the analysis, the algebra or the focus changes
    const id = `${ni}:${ci}:${L}`;
    if (id !== cur.id) { cur.id = id; if (cur.L !== L) { cur.D = new Float64Array(N * N); cur.G = new Float64Array(N * N); cur.L = L; } }
    const T = targets(S, A, L);
    const fk = Math.round(S.cube_focus), fon = fk >= 0 && fk < N * N ? 1 : 0;
    if (fon) cur.focus = fk;
    cur.fa = snap ? fon : cur.fa + (fon - cur.fa) * ease;
    for (let i = 0; i < N * N; i++) {
      let tv = T.D[i];
      if (cur.focus >= 0 && cur.focus < N * N && cur.fa > 0.001) {
        const r = Math.floor(i / N), c = i % N, sv = Q.entry(cur.focus, L, r, c)[0];
        tv = lerp(tv, sv, cur.fa);
      }
      cur.D[i] = snap ? tv : cur.D[i] + (tv - cur.D[i]) * ease;
      cur.G[i] = snap ? T.G[i] : cur.G[i] + (T.G[i] - cur.G[i]) * ease;
    }
    if (!fon && cur.fa < 0.002) cur.focus = -1;

    tubes.begin(); rings.begin(); balls.begin(); halos.begin();
    const cubeA = smooth(prog(ac, 0.35, 1));
    if (cubeA > 0.003) {
      const P = frame(cen, h, L, cubeA * 0.7, 0);
      const ghost = clamp(S.cube_build, 0, 1) * (1 - cur.fa) * 0.5;
      for (let a = 0; a < N; a++) {
        for (let b = a + 1; b < N; b++) {
          // (an edge grows from its middle as the cube comes in)
          const g = prog(ac, 0.55, 1), m = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2, (P[a][2] + P[b][2]) / 2];
          const pa = add3(m, [P[a][0] - m[0], P[a][1] - m[1], P[a][2] - m[2]], g), pb = add3(m, [P[b][0] - m[0], P[b][1] - m[1], P[b][2] - m[2]], g);
          edge(pa, pb, sc, cur.D[a * N + b], LK.PURPLE, cubeA, false);
          if (ghost > 0.01) edge(P[a], P[b], sc, cur.G[a * N + b], LK.GRAY, ghost, true);
        }
        loop(P[a], cen, sc, cur.D[a * N + a] * prog(ac, 0.6, 1), LK.PURPLE, cubeA);
        if (ghost > 0.01) loop(P[a], cen, sc * 1.02, cur.G[a * N + a], LK.GRAY, ghost * 0.6);
        // corners: the cell's color; red or blue where a focused string puts a +1 or -1 loop there
        const sv = cur.focus >= 0 && cur.focus < N * N ? Q.entry(cur.focus, L, a, a)[0] : 0;
        const cc = LK.mix(cellCol(a, L), sv > 0 ? LK.RED : LK.BLUE, Math.abs(sv) * cur.fa);
        balls.add(P[a], 0.045 * sc * prog(ac, 0.3, 0.8), cc, cubeA);
        halos.add(P[a], 0.2 * sc, cc, 0.45 * cubeA);
      }
    }
    // the gallery: the strings of the largest weights, as small cubes; outside the algebra gray once the toolbox is on
    const alg = Q.algebra(ALGS[ai], L), alw = clamp(S.cube_alg, 0, 1), sum = clamp(S.cube_sum, 0, NB);
    // (the gallery shows the lesson or the weighted strings; a switch crossfades through nothing at cube_lesson 0.5)
    const les = clamp(S.cube_lesson, 0, 1), list = les > 0.5 ? lessonOf(L) : A.order.slice(0, NB), swap = Math.abs(les - 0.5) * 2;
    curList = list; curLesson = les > 0.5;
    if (br > 0.003) list.forEach((k, s) => {
      const a = prog(S.cube_bricks, 0.3 + 0.045 * s, 0.55 + 0.045 * s) * smooth(swap), out = k !== 0 && !alg.set.has(k);
      if (a <= 0.003) return;
      const hit = cur.focus === k ? cur.fa : 0;
      drawString(k, L, slotPos(s), HB, a, out ? alw * 0.85 : 0, Math.max(hit, prog(sum - s, 0.6, 1) * 0.6 * (1 - prog(sum - s, 1.5, 3))));
      // the copy that flies into the big cube as the string is added
      const f = curLesson ? 0 : clamp(sum - s, 0, 1);
      if (f > 0.001 && f < 0.999) {
        const e = smooth(f), p = slotPos(s), q = [lerp(p[0], cen[0], e), lerp(p[1], cen[1], e) + Math.sin(e * PI) * 0.25, lerp(p[2], cen[2], e) + Math.sin(e * PI) * 0.2];
        drawString(k, L, q, lerp(HB, h, e), a * (1 - prog(f, 0.7, 1)), 0, 0.6);
      }
    });
    // the gauge under the big cube: the error left (while adding strings) or the residual (the toolbox)
    const build = clamp(S.cube_build, 0, 1), keep = clamp(S.cube_keep, 0, 1), gA = Math.max(build, keep) * cubeA * (1 - cur.fa);
    if (gA > 0.01) {
      const j = Math.floor(sum), err = lerp(A.errors[Math.min(j, A.errors.length - 1)], A.errors[Math.min(j + 1, A.errors.length - 1)], smooth(sum - j));
      const val = lerp(err, A.fits[ALGS[ai]].residual, keep), y = cen[1] - h - 0.3, x0 = cen[0] - 0.45 * sc, x1 = cen[0] + 0.45 * sc;
      anchorsNow.gauge = [x1 + 0.04, y + 0.02, 0];
      tubes.add([x0, y, 0], [x1, y, 0], 0.014 * sc, LK.GRAY, gA * 0.7, 0);
      if (val > 0.004) tubes.add([x0, y, 0], [lerp(x0, x1, clamp(val, 0, 1)), y, 0], 0.03 * sc, keep > 0.5 ? LK.AMBER : LK.PURPLE, gA, 0);
      for (let q = 0; q <= 4; q++) balls.add([lerp(x0, x1, q / 4), y, 0], 0.008 * sc, LK.INK, gA * 0.8);
    }
    tubes.end(); rings.end(); balls.end(); halos.end();
  }

  // ---------------------------------------------------------------- anchors, labels, views
  const anchors = {
    genes: [0, 0, 0],
    cube: () => anchorsNow.cube,
    top: () => [anchorsNow.cube[0], anchorsNow.cube[1] + H * anchorsNow.sc + 0.2, 0],
    gallery: [1.12, 0, 0],
    gauge: () => anchorsNow.gauge,
    cut1: [0, 0.75, 0], cut2: [0.75, 0.1, 0], cut3: [0.75, 0, 0.5],
  };
  const cornerAt = (c, L) => () => { const p = add3(anchorsNow.cube, corner(c, L, H * anchorsNow.sc)), o = norm(corner(c, L)); return add3(p, o, 0.09); };
  for (let c = 0; c < 8; c++) anchors['c' + codeStr(c, 3)] = cornerAt(c, 3);
  for (let s = 0; s < NB; s++) anchors['brick' + s] = slotPos(s);
  const labels = [];
  // the codes at the corners, at the bits shown (hidden while the gallery is up)
  for (const L of [1, 2, 3]) for (let c = 0; c < 1 << L; c++) {
    labels.push({ text: [codeStr(c, L), ''], at: cornerAt(c, L), cls: 'cyn', alpha: S => {
      const b = clamp(S.cube_bits, 0, 3), on = L === 3 ? prog(b, 2.7, 3) : prog(b, L - 0.3, L) * (1 - prog(b, L + 0.05, L + 0.35));
      return on * Math.max(clamp(S.cube_genes, 0, 1) * prog(b, 0, 0.5), prog(S.cube_ac, 0.5, 0.8)) * (1 - prog(S.cube_bricks, 0, 0.3)) * (1 - cur.fa);
    } });
  }
  // the cuts as they are made: which digit each one is
  [['First cut', ' · digit q2'], ['Second cut', ' · digit q1'], ['Third cut', ' · digit q0']].forEach((tx, k) => labels.push({
    text: tx, at: 'cut' + (k + 1), cls: 'amb', alpha: S => clamp(S.cube_genes, 0, 1) * Math.sin(clamp(S.cube_bits - k, 0, 1) * PI) * (1 - clamp(S.cube_ac, 0, 1)) }));
  // the gallery's names and weights (text as a function: it follows the network shown; see SPEC.md, labels). A slot
  // has two labels: cyan for a string inside the algebra (or any string before the toolbox), plain for I and for
  // strings outside it once the toolbox is on.
  const fmtW = w => (w < 0 ? '−' : '') + Math.abs(w).toFixed(2);
  const slotK = s => (curA && s < curList.length ? curList[s] : -1);
  const outside = k => k > 0 && !Q.algebra(ALGS[curAlg], curL).set.has(k);
  for (let s = 0; s < NB; s++) {
    const at = [slotPos(s)[0] - 0.1, slotPos(s)[1] + HB + 0.1, slotPos(s)[2]];
    const text = () => { const k = slotK(s); return k < 0 ? ['', ''] : [Q.name(k, curL, { sub: true }), curLesson ? '' : ' ' + fmtW(curA.c.re[k])]; };
    const vis = S => (slotK(s) < 0 ? 0 : prog(S.cube_bricks, 0.35 + 0.045 * s, 0.6 + 0.045 * s) * smooth(Math.abs(clamp(S.cube_lesson, 0, 1) - 0.5) * 2));
    labels.push({ text, at, cls: 'cyn', minor: s >= 4, alpha: S => { const k = slotK(s); return k > 0 && !(outside(k) && S.cube_alg > 0.5) ? vis(S) : 0; } });
    labels.push({ text, at, cls: '', minor: s >= 4, alpha: S => { const k = slotK(s); return k === 0 || (outside(k) && S.cube_alg > 0.5) ? vis(S) * (k === 0 ? 1 : 0.8) : 0; } });
  }
  // the focused string's name and what it does, above the big cube
  const what = (k, L) => {
    const p = Q.parts(k, L), x = k >> L, nx = Q.pop(x);
    if (!p.length) return 'the same loop on every corner';
    if (!x) return 'loops of +1 and −1';
    if (p.length === 1) return 'hops along the cube’s edges';
    if (nx === 1) return 'hops with signs';
    return nx === 2 ? 'hops across face diagonals' : 'hops across body diagonals';
  };
  labels.push({ text: () => (cur.focus >= 0 ? [Q.name(cur.focus, cur.L, { sub: true }), ' · ' + what(cur.focus, cur.L)] : ['', '']), at: 'top', cls: 'mag',
    alpha: S => (cur.focus >= 0 ? cur.fa * prog(S.cube_ac, 0.5, 0.9) : 0) });
  labels.push({ text: ['Error left', ''], at: 'gauge', cls: '', alpha: S => clamp(S.cube_build, 0, 1) * (1 - clamp(S.cube_keep, 0, 1)) * prog(S.cube_ac, 0.6, 1) * (1 - cur.fa) });
  labels.push({ text: ['Residual', ' · the share dropped'], at: 'gauge', cls: 'amb', alpha: S => clamp(S.cube_keep, 0, 1) * prog(S.cube_ac, 0.6, 1) * (1 - cur.fa) });

  const cam = {
    default: [24, 16, 3.3, 0, 0, 0],
    genes: [30, 14, 3.6, 0, 0, 0],
    cube: [24, 16, 2.7, 0, 0.02, 0],
    bricks: [4, 8, 5.6, 0.45, -0.02, 0],
    gallery: [2, 6, 3.9, 1.12, -0.02, 0],
  };
  const controls = [
    { key: 'view', label: 'View', options: [['genes', 'Genes'], ['cut', 'Cut'], ['cube', 'Cube'], ['bricks', 'Bricks'], ['toolbox', 'Toolbox']] },
    { key: 'net', label: 'Network', options: NETS.map((s, i) => [String(i), s.name]) },
    { key: 'cut', label: 'Cut', options: [['0', 'Found'], ['1', 'Random']] },
    { key: 'bits', label: 'Bits', options: [['3', '3'], ['2', '2'], ['1', '1']], when: v => v.view !== 'genes' },
    { key: 'alg', label: 'Algebra', options: [['1', 'so(2L+1)'], ['0', 'so(2L)']], when: v => v.view === 'toolbox' },
  ];
  function explore(c) {
    const v = c.view || 'genes', bits = v === 'genes' ? 0 : clamp(parseInt(c.bits, 10) || 3, 1, 3);
    return {
      cube_net: clamp(parseInt(c.net, 10) || 0, 0, NETS.length - 1), cube_cut: c.cut === '1' ? 1 : 0, cube_bits: bits,
      cube_genes: v === 'genes' || v === 'cut' ? 1 : 0, cube_ac: v === 'genes' || v === 'cut' ? 0 : 1,
      cube_bricks: v === 'bricks' || v === 'toolbox' ? 1 : 0, cube_lesson: 0, cube_build: 0, cube_sum: 0,
      cube_alg: v === 'toolbox' ? 1 : 0, cube_keep: v === 'toolbox' ? 1 : 0, cube_algebra: c.alg === '0' ? 0 : 1, cube_focus: -1,
    };
  }
  // picking: a gallery brick (its slot) or a corner of the big cube
  const _p = new THREE.Vector3(), _d = new THREE.Vector3();
  function pick(rc) {
    const ray = rc.ray;
    set.group.updateMatrixWorld();
    const M = set.group.matrixWorld, s0 = M.getMaxScaleOnAxis();
    let best = null, bt = Infinity;
    const test = (p, r, hit) => {
      _p.set(p[0], p[1], p[2]).applyMatrix4(M);
      const tt = _d.copy(_p).sub(ray.origin).dot(ray.direction), rr = r * s0;
      if (tt > 0 && tt < bt && ray.distanceSqToPoint(_p) < rr * rr) { bt = tt; best = hit; }
    };
    if (curA) {
      curList.forEach((k, s) => test(slotPos(s), HB * 1.5, { kind: 'brick', slot: s, k, name: Q.name(k, curL) }));
      for (let c = 0; c < 1 << curL; c++) test(add3(anchorsNow.cube, corner(c, curL, H * anchorsNow.sc)), 0.09, { kind: 'corner', code: codeStr(c, curL) });
    }
    return best;
  }
  const API = {
    nets: NETS.map((s, i) => ({ i, key: s.key, name: s.name, note: s.note })),
    defaultNet: DEF,
    // the analysis shown now (QMATH.analyze: sizes, purity, Ac, c, order, errors, fits, cubeShare, cutShare, trotter)
    analysis: () => curA,
    // any analysis: network index, cut ('found' | 'random'), bits
    analyze: (ni, cut, L) => anOf(clamp(ni | 0, 0, NETS.length - 1), cut === 'random' ? 1 : 0, clamp(L | 0, 1, 3)),
    // the gallery now: [{ slot, k, name, weight, inside }]
    bricks: () => (curA ? curList.map((k, s) => ({ slot: s, k, name: Q.name(k, curL), weight: curA.c.re[k], inside: k === 0 ? null : Q.algebra(ALGS[curAlg], curL).set.has(k) })) : []),
    lesson: L => lessonOf(clamp(L | 0, 1, 3)).map(k => Q.name(k, clamp(L | 0, 1, 3))),
    algebra: () => Q.algebra(ALGS[curAlg], curL),
    corner: (c, L) => corner(c, L),
    pick,
    NB,
  };
  // the other networks are built when first asked for (a short pause in explore: the story uses only the default
  // one), or all at once for screenshots
  return Object.assign(set, {
    params: { cube_a: 1, cube_net: DEF, cube_cut: 0, cube_genes: 0, cube_bits: 3, cube_ac: 1, cube_bricks: 0, cube_lesson: 0, cube_build: 0, cube_sum: 0,
      cube_alg: 0, cube_keep: 0, cube_algebra: 1, cube_focus: -1 },
    update, anchors, labels, cam, controls, explore,
    finish() { NETS.forEach((_, i) => buildNet(i)); WARM = false; },
    idle: (dt, ms) => warm(ms === undefined ? 1 : ms),
    api: () => API,
  });
};

// The chart set of the qubits story: the honest result (the real run's residual by depth, our cuts against random
// ones, from QUBITS_DATA: good at 2 to 4 bits, worse with every bit; at 8 bits most of the operator is outside the
// algebra), with the example network's own residuals at 1 to 3 bits computed live (QMATH), and the recipe as a
// circuit: one Trotter step at 3 bits in so(7), six gates on three wires (q2, q1, q0), time running down, red for
// X-type gates and blue for Z-type, shaded by |theta| (the real run's angles, or the example network's).
// The chart and the circuit share the origin: the story shows one or the other (chart_plot, chart_circuit).
SETS.chart = function (K) {
  const { THREE, clamp, lerp, prog, smooth, rgb } = K;
  const set = K.newSet('chart');
  const Q = QMATH, D = QUBITS_DATA, LK = QLOOK(K, set);
  const R = D.residual, NBIT = R.bits.length;
  const X = b => -1.0 + (b - 1) * (2.0 / (NBIT - 1)), Yr = r => -0.5 + r;   // bits 1..8 across, residual 0..1 up
  const ZO = 0.1, ZR = -0.1, ZB = -0.3;   // our cuts in front, random behind, the back panel
  const COL = { ours: rgb('#46d9ff'), rand: rgb('#8e98ab'), ex: LK.AMBER, grid: rgb('#34405a') };
  // the example network's residual at 1, 2 and 3 bits (its found cut; the better of so(2L) and so(2L+1), as the real
  // run reports the best algebra of its panel)
  const EX = [1, 2, 3].map(L => { const A = Q.analyze(Q.DEFAULT, { L }); return Math.min(A.fits.tfim.residual, A.fits.odd.residual); });
  // the circuit: gates in time order, one row each
  const exGates = Q.analyze(Q.DEFAULT, { L: 3 }).trotter.odd.map(g => ({ type: g.type, qubits: g.qubits, theta: g.theta }));
  const SRC = [D.circuit.gates, exGates];
  const WX = q => 0.4 - q * 0.4;   // wire x: q2 left, q0 right
  const ROWY = i => 0.6 - i * 0.24;
  const tubes = LK.tubes(160), balls = LK.balls(60), boxes = LK.boxes(20), halos = LK.halos(60), rings = LK.rings(12);
  set.group.add(tubes.mesh, balls.mesh, boxes.mesh, halos.mesh, rings.mesh);
  const now = { src: 0 };
  function series(vals, z, col, g, a, rad) {
    const n = vals.length, upto = g * (n - 1);
    for (let i = 0; i < n; i++) {
      const p = [X(i + 1), Yr(vals[i]), z], on = clamp(upto - i + 1, 0, 1);
      if (on <= 0) break;
      balls.add(p, rad * 1.9 * smooth(on), col, a);
      halos.add(p, rad * 9, col, 0.3 * a * on);
      tubes.add([p[0], Yr(0), z], p, rad * 0.35, col, a * 0.35 * on, 0);   // a stem down to the axis
      if (i < n - 1 && upto > i) {
        const f = clamp(upto - i, 0, 1), q = [X(i + 2), Yr(vals[i + 1]), z];
        tubes.add(p, [lerp(p[0], q[0], f), lerp(p[1], q[1], f), z], rad, col, a, 0);
      }
    }
  }
  function update(S, t) {
    LK.depth();
    const plot = clamp(S.chart_plot, 0, 1), circ = clamp(S.chart_circuit, 0, 1);
    tubes.begin(); balls.begin(); boxes.begin(); halos.begin(); rings.begin();
    if (plot > 0.003) {
      // the back panel: residual lines at 0, 0.25 .. 1, faint lines at each bit, the axis
      for (let k = 0; k <= 4; k++) tubes.add([X(1) - 0.08, Yr(k / 4), ZB], [X(NBIT) + 0.08, Yr(k / 4), ZB], k === 0 ? 0.005 : 0.0025, k === 0 ? LK.INK : COL.grid, plot * (k === 0 ? 0.7 : 0.8), k === 0 ? 0 : 0);
      for (let b = 1; b <= NBIT; b++) tubes.add([X(b), Yr(0), ZB], [X(b), Yr(1), ZB], 0.002, COL.grid, plot * 0.6, 0);
      tubes.add([X(1) - 0.08, Yr(0), ZO + 0.08], [X(1) - 0.08, Yr(0), ZB], 0.003, COL.grid, plot * 0.6, 0);
      tubes.add([X(NBIT) + 0.08, Yr(0), ZO + 0.08], [X(NBIT) + 0.08, Yr(0), ZB], 0.003, COL.grid, plot * 0.6, 0);
      const g = clamp(S.chart_grow, 0, 1);
      series(R.ours, ZO, COL.ours, g, plot, 0.011);
      const rnd = clamp(S.chart_rand, 0, 1);
      if (rnd > 0.003) series(R.random, ZR, COL.rand, g, plot * rnd, 0.009);
      const best = clamp(S.chart_best, 0, 1) * prog(g, 0.9, 1);
      if (best > 0.003) {
        const p = [X(NBIT), Yr(R.best8), ZO];
        rings.add(p, [0, 0, 1], 0.035, 0.005, COL.ours, plot * best, 10);
      }
      const ex = clamp(S.chart_ex, 0, 1);
      if (ex > 0.003) EX.forEach((r, i) => {
        const p = [X(i + 1), Yr(r), ZO + 0.12];
        rings.add(p, [0, 0, 1], 0.03, 0.006, COL.ex, plot * ex, 0);
        halos.add(p, 0.1, COL.ex, 0.3 * plot * ex);
        if (i < 2) tubes.add(p, [X(i + 2), Yr(EX[i + 1]), ZO + 0.12], 0.004, COL.ex, plot * ex * 0.7, 14);
      });
    }
    if (circ > 0.003) {
      const src = Math.round(clamp(S.chart_src, 0, 1)), G = SRC[src], mx = Math.max(...G.map(g => Math.abs(g.theta))) || 1;
      now.src = src;
      const shown = clamp(S.chart_gates, 0, G.length), run = clamp(S.chart_run, 0, 1);
      // the wires, and a time arrow down the left
      for (let q = 2; q >= 0; q--) { tubes.add([WX(q), 0.82, 0], [WX(q), -0.86, 0], 0.006, LK.INK, circ * 0.55, 0); balls.add([WX(q), 0.82, 0], 0.016, LK.INK, circ * 0.8); }
      tubes.add([-0.72, 0.72, 0], [-0.72, -0.78, 0], 0.004, COL.grid, circ * 0.9, 18);
      tubes.add([-0.72, -0.78, 0], [-0.7, -0.74, 0], 0.004, COL.grid, circ * 0.9, 0); tubes.add([-0.72, -0.78, 0], [-0.74, -0.74, 0], 0.004, COL.grid, circ * 0.9, 0);
      // pulses running down the wires (the state passing through the step); a gate glows as one passes
      const pulses = [0, 1, 2].map(q => 0.82 - ((t * 0.32 + q * 0.21) % 1) * 1.68);
      if (run > 0.01) for (let q = 0; q < 3; q++) halos.add([WX(q), pulses[q], 0.01], 0.09, [0.85, 0.95, 1], circ * run * 0.8);
      G.forEach((gt, i) => {
        const a = circ * smooth(clamp(shown - i, 0, 1));
        if (a <= 0.003) return;
        const y = ROWY(i), shade = 0.22 + 0.78 * Math.abs(gt.theta) / mx, xt = gt.type === 'RX';
        const base = xt ? LK.RED : LK.BLUE, col = LK.mix([0.1, 0.11, 0.16], base, shade);
        const flash = run * Math.max(...gt.qubits.map(q => Math.exp(-(((pulses[q] - y) / 0.06) ** 2))));
        const c2 = LK.mix(col, [1, 1, 1], 0.35 * flash);
        for (const q of gt.qubits) {
          boxes.add([WX(q), y, 0], [0.17, 0.13, 0.09], c2, a);
          halos.add([WX(q), y, 0.06], 0.28, base, a * (0.12 + 0.35 * shade) * (1 + flash));
        }
        if (gt.qubits.length === 2) tubes.add([WX(gt.qubits[0]), y, 0], [WX(gt.qubits[1]), y, 0], 0.018, c2, a, 0);
      });
    }
    tubes.end(); balls.end(); boxes.end(); halos.end(); rings.end();
  }

  // ---------------------------------------------------------------- anchors, labels, views
  const anchors = {
    // (the series' labels sit along them, clear of each other and of the 8-bit end)
    chart: [0, 0, 0], ours: [X(5) + 0.02, Yr(R.ours[4]) - 0.1, ZO], rand: [X(3) - 0.05, Yr(R.random[2]) + 0.13, ZR],
    best8: [X(NBIT), Yr(R.best8), ZO], ex3: [X(3), Yr(EX[2]), ZO + 0.12], ours3: [X(3), Yr(R.ours[2]), ZO],
    axis: [X(1) - 0.1, Yr(1) + 0.08, ZB], bits: [X(NBIT) + 0.1, Yr(0) - 0.02, ZO],
    circuit: [0, 0, 0], top: [-0.78, 1.08, 0], time: [-0.72, 0.8, 0],
    q2: [WX(2), 0.9, 0], q1: [WX(1), 0.9, 0], q0: [WX(0), 0.9, 0],
  };
  const fmtT = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(3);
  const plotOn = S => clamp(S.chart_plot, 0, 1);
  const labels = [
    { text: ['Our cuts', ' · real network'], at: 'ours', cls: 'cyn', alpha: S => plotOn(S) * prog(S.chart_grow, 0.85, 1) },
    { text: ['Random cuts', ''], at: 'rand', cls: '', alpha: S => plotOn(S) * prog(S.chart_grow, 0.85, 1) * clamp(S.chart_rand, 0, 1) },
    { text: ['Best 8-bit run', ` · ${R.best8.toFixed(2)}`], at: 'best8', cls: 'cyn', minor: true, alpha: S => plotOn(S) * clamp(S.chart_best, 0, 1) * prog(S.chart_grow, 0.95, 1) },
    { text: ['Example network', ' · computed here'], at: 'ex3', cls: 'amb', alpha: S => plotOn(S) * clamp(S.chart_ex, 0, 1) },
    { text: ['Residual', ' · 0 nothing lost, 1 all lost'], at: 'axis', cls: '', alpha: S => plotOn(S) * prog(S.chart_grow, 0, 0.2) },
    { text: ['Bits', ' · qubits per walker'], at: 'bits', cls: '', alpha: S => plotOn(S) * prog(S.chart_grow, 0, 0.2) },
  ];
  for (let b = 1; b <= NBIT; b++) labels.push({ text: [String(b), ''], at: [X(b) - 0.02, Yr(0) - 0.05, ZO], cls: '', minor: true, alpha: S => plotOn(S) * prog(S.chart_grow, (b - 1) / 8, b / 8) });
  const circOn = S => clamp(S.chart_circuit, 0, 1);
  labels.push({ text: () => ['One Trotter step', now.src ? ' · example network, so(7)' : ' · real network, so(7)'], at: 'top', cls: 'mag', alpha: circOn });
  for (const q of [2, 1, 0]) labels.push({ text: ['q' + q, ''], at: 'q' + q, cls: '', alpha: circOn });
  labels.push({ text: ['Time', ''], at: 'time', cls: '', minor: true, alpha: circOn });
  for (let i = 0; i < 6; i++) {
    const text = () => { const g = SRC[now.src][i]; return g ? [g.type, ' θ ' + fmtT(g.theta)] : ['', '']; };
    const at = () => { const g = SRC[now.src][i]; return [Math.max(...g.qubits.map(WX)) + 0.11, ROWY(i), 0]; };
    labels.push({ text, at, cls: SRC[0][i].type === 'RX' ? 'mag' : 'cyn', alpha: S => circOn(S) * clamp(S.chart_gates - i, 0, 1) });
  }
  const cam = { default: [0, 8, 3.9, 0.1, 0.02, 0], chart: [0, 8, 3.9, 0.1, 0.02, 0], circuit: [-14, 6, 4.1, 0.05, 0.03, 0] };
  const controls = [
    { key: 'view', label: 'View', options: [['chart', 'Chart'], ['circuit', 'Circuit']] },
    { key: 'ex', label: 'Example network', options: [['off', 'Off'], ['on', 'On']], when: v => v.view !== 'circuit' },
    { key: 'src', label: 'Angles', options: [['real', 'Real network'], ['ex', 'Example network']], when: v => v.view === 'circuit' },
  ];
  function explore(c) {
    const circ = c.view === 'circuit';
    return { chart_plot: circ ? 0 : 1, chart_circuit: circ ? 1 : 0, chart_grow: 1, chart_rand: 1, chart_best: 1, chart_ex: c.ex === 'on' ? 1 : 0,
      chart_gates: 6, chart_run: 1, chart_src: c.src === 'ex' ? 1 : 0 };
  }
  const API = { residual: R, example: EX.slice(), gates: SRC.map(g => g.map(x => Object.assign({}, x))) };
  return Object.assign(set, {
    params: { chart_a: 1, chart_plot: 1, chart_grow: 1, chart_rand: 1, chart_best: 1, chart_ex: 0, chart_circuit: 0, chart_gates: 6, chart_run: 1, chart_src: 0 },
    update, anchors, labels, cam, controls, explore,
    api: () => API,
  });
};

//#from e2_scene
//#use head GL
// the sets, in the order they appear in the story
const SET_ORDER = ['pairs', 'cube', 'chart'];
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#use FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#from e3_story
//#use head
// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands on
// the matching sentence. The story is narrated by a synthetic voice
// (packages/qubits/audio/narration.mp3, Kokoro's af_heart): node tools/voice/narrate.mjs
// qubits writes this table and NARRATION_ENDS from the recording it makes (each
// stretch lasts the longer of 1.1 times its story time and its line's audio
// plus a pause); run it again after the text changes (see
// tools/voice/README.md).
const NARRATION_SYNC = [
  [0, 0], [1.32, 1.2], [3.69, 2.4], [4.35, 3], [7.54, 4], [12.45, 6.5], [20.64, 12], [21.3, 12.6],
  [24.79, 13.5], [28.15, 16], [35.41, 22.6], [57.93, 29.3],  // Pairs
  [58.7, 30], [60, 31.18], [61.94, 31.2], [68.86, 35], [90.42, 54.6], [109.79, 61.3],  // Walkers
  [110.56, 62], [111.86, 63.18], [113.65, 63.2], [120.02, 67], [125.66, 72], [135.12, 80],
  [135.78, 80.6], [142.88, 83], [155.91, 89.3],       // Shrink
  [156.68, 90], [157.98, 91.18], [159.6, 91.2], [171.92, 98], [193.92, 118], [200.54, 124],
  [201.2, 124.6], [208.49, 126], [209.15, 126.6], [225.7, 129.3],  // Cuts
  [226.47, 130], [227.77, 131.18], [229.67, 131.2], [237.53, 137], [246.73, 143], [259.74, 150],
  [260.4, 150.6], [282.02, 159.3],                    // Coarse
  [282.79, 160], [284.09, 161.18], [285.82, 161.2], [292.96, 165], [296.51, 168], [307.07, 177.6],
  [313.93, 180], [317.23, 183], [324.94, 189], [330.99, 193], [341.3, 200], [341.96, 200.6],
  [374.57, 214.3],                                    // Bricks
  [375.34, 215], [376.64, 216.18], [378.28, 216.2], [382.92, 219], [389.53, 224], [398.95, 230],
  [399.61, 230.6], [430.74, 238], [436.9, 243.6], [458.86, 253], [459.52, 253.6], [474.62, 256],
  [475.28, 256.6], [487.26, 261.3],                   // Toolbox
  [488.03, 262], [489.33, 263.18], [491.57, 263.2], [497.47, 266], [503.52, 270], [514.08, 279.6],
  [521.88, 282], [522.54, 282.6], [528.86, 285], [534.36, 290],  // Circuit
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { title: 57.7, walkers: 109.55, shrink: 155.7, cut: 225.5, coarse: 281.8, bricks: 374.35, toolbox: 487.05, circuit: 531.45 };
//#use storyT narrT T_END
const CH = [
  { key: 'title', name: 'Pairs', a: 0, b: 30 },
  { key: 'walkers', name: 'Walkers', a: 30, b: 62 },
  { key: 'shrink', name: 'Shrink', a: 62, b: 90 },
  { key: 'cut', name: 'Cuts', a: 90, b: 130 },
  { key: 'coarse', name: 'Coarse', a: 130, b: 160 },
  { key: 'bricks', name: 'Bricks', a: 160, b: 215 },
  { key: 'toolbox', name: 'Toolbox', a: 215, b: 262 },
  { key: 'circuit', name: 'Circuit', a: 262, b: 290 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// views whose parts reach under the side panel or off the right edge on a landscape screen: a little further back,
// or their target moved, so they fit beside the panel (added to the set's own view, in story and explore mode alike)
// (measured at 1280 x 760: each view's parts between the panel's right edge and the screen's, above the timeline)
// (the grid of pairs, about 2.1 tall, fills the height between the top bar and the timeline; the gallery, from the big
// cube to its fifth column about 4.3 across, needs about 7.9 units' distance beside the panel, its middle left of the
// view's target)
const FIT = { pairs: { grid: [0, 0, 1.3, 0, 0.05], hoods: [0, 0, 0.5, 0.1], chip: [0, 0, 0.4, 0.05] },
  cube: { default: [0, 0, 0.6], cube: [0, 0, 1.7], genes: [0, 0, 0.3], bricks: [0, 0, 2.3, -0.42], gallery: [0, 0, 0.5] }, chart: { default: [0, 0, 0.7, -0.05], chart: [0, 0, 0.7, -0.05] } };
// how much further back a view stands on a phone held upright (see narrowK): the wide ones, whose parts reach
// across the screen
const NARROW = { pairs: { grid: 1.1, hoods: 1.15, chip: 1.1 }, cube: { genes: 1.1, bricks: 1.2, gallery: 1.1 }, chart: { default: 1.1, chart: 1.1 } };
//#use narrowOf anchorOf
// ------------------------------------------------------------------- data --
// The maths (QMATH) on the story's example network, and the real run's numbers (QUBITS_DATA), looked up once for the
// story and the panes. The example's numbers are computed here, never typed in; the real run's are used only where
// the text says "in the real network".
const Q = QMATH, QD = QUBITS_DATA;
const NETI = Math.max(0, Q.NETS.findIndex(n => n.key === Q.DEFAULT));   // the story's network (cube_net)
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = nm => String(nm).replace(/\d/g, d => SUBS[d]);   // 'X2X1' -> 'X₂X₁'
//#use f2
const f3s = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(3);   // an angle with its sign
const pct = v => (Number.isFinite(+v) ? `${Math.round(100 * v)}%` : '–');
//#use word listOf
const codeStr = (c, L) => c.toString(2).padStart(L, '0');
// the better of the two algebras (the real run reports the best algebra of its panel; the chart set does the same)
const bestRes = A => Math.min(A.fits.tfim.residual, A.fits.odd.residual);
// the analysis of any example network, cut and depth (cached by QMATH)
const anOf = (ni, cut, L) => Q.analyze(Q.NETS[clamp(ni | 0, 0, Q.NETS.length - 1)].key, { L: clamp(L | 0, 1, 3), cut: cut === 'random' ? 'random' : 'found' });
// a string's index at L bits from its name ('X2X1'), or -1 when it acts on a qubit beyond L or is no string
const isBrick = nm => typeof nm === 'string' && (nm === 'I' || (/^([XYZ][0-2]){1,3}$/.test(nm) && Q.name(Q.parse(nm, 3), 3) === nm));
const brickK = (nm, L) => (!isBrick(nm) || (nm !== 'I' && Math.max(...nm.match(/\d/g).map(Number)) >= L) ? -1 : Q.parse(nm, L));
// what a string does on the cube, in words
function brickWhat(k, L) {
  const p = Q.parts(k, L), x = k >> L, nx = Q.pop(x);
  if (!p.length) return 'do nothing: the same loop on every corner';
  if (!x) return p.length === 1 ? 'a sign by one digit: loops of +1 and −1' : 'a sign by digits: loops of +1 and −1';
  if (p.length === 1) return p[0].p === 'X' ? 'flip one digit: hops along the cube’s edges' : 'flip one digit, with a sign';
  if (nx === 1) return 'hops with signs';
  return nx === 2 ? 'flip two digits: face diagonals' : 'flip three digits: body diagonals';
}

// ------------------------------------------------------------------ facts --
// Numbers the story quotes: the example network's computed here, the real run's from QUBITS_DATA
const FACTS = (() => {
  const net = Q.network(Q.DEFAULT), a = L => anOf(NETI, 'found', L), r = L => anOf(NETI, 'random', L), a3 = a(3), sz = a3.sizes;
  const R = QD.residual, at = b => R.bits.indexOf(b);
  return {
    genes: QD.network.genes, pairs: Q.pairs(QD.network.genes), pairsM: Math.round(Q.pairs(QD.network.genes) / 1e6),
    source: QD.network.source, score: QD.network.score, run: QD.run,
    real: {
      cube: QD.cubeShare, so7: QD.so7, R, best8: R.best8,
      ours: b => R.ours[at(b)], rand: b => R.random[at(b)],
      weights: QD.weights3.map(([n, w]) => `${sub(n)} ${w.toFixed(2)}`), outside: QD.outside3.map(sub),
      gates: QD.circuit.gates,
    },
    ex: {
      name: Q.NETS[NETI].name, n: net.n, m: net.m, cells: sz.length, cellMin: Math.min(...sz), cellMax: Math.max(...sz),
      cube: a3.cubeShare, purity: a3.purity, err10: a3.errors[Math.min(10, a3.errors.length - 1)],
      top: a3.order.slice(0, 5).map(k => `${Q.name(k, 3, { sub: true })} ${f2(a3.c.re[k])}`),
      res: [1, 2, 3].map(L => bestRes(a(L))), rand: [1, 2, 3].map(L => bestRes(r(L))), res7: a3.fits.odd.residual, res6: a3.fits.tfim.residual,
    },
    alg: { odd: Q.algebra('odd', 3), tfim: Q.algebra('tfim', 3) },
  };
})();
// the circuit's gates in words: 'RX on q0, q1 and q2 (θ = ...)'
const gatesText = G => {
  const q = g => g.qubits.map(i => 'q' + i), rx = G.filter(g => g.type === 'RX'), zz = G.filter(g => g.type === 'RZZ'), z = G.filter(g => g.type === 'RZ');
  return [rx.length ? `RX on ${listOf(rx.map(g => q(g)[0]))} (θ = ${rx.map(g => f3s(g.theta)).join(', ')})` : '',
    zz.length ? `RZZ on ${listOf(zz.map(g => `(${q(g).join(', ')}) at ${f3s(g.theta)}`))}` : '',
    z.length ? `RZ on ${listOf(z.map(g => `${q(g)[0]} at ${f3s(g.theta)}`))}` : ''].filter(Boolean).join(', ');
};
//#use inkCol swCol
const PURPLE = '#9a90ff', RED = '#ff5a4b', BLUE = '#4d94ff', GRAY = '#8e98ab';

function buildStory() {
  const F = FACTS, E = F.ex, RL = F.real;
  // fade a set in over [t0, t1] and out over [t2, t3]
  const show = (k, t0, t1, t2, t3) => { ramp(k + '_a', t0, t1, 0, 1); if (t2 !== undefined) ramp(k + '_a', t2, t3, 1, 0); };
  const hide = (k, t0, t1) => ramp(k + '_a', t0, t1, 1, 0);
  // jump an index param (a string, a code) at time t
  const jump = (n, t, v0, v1) => { key(n, t - 0.01, v0); key(n, t, v1); };
  // values a set starts the story with (keyed at time 0, so a set's resting defaults never leak into the story)
  const start = vals => { for (const n in vals) if (n in DEF) key(n, 0, vals[n]); };
  const step = (at, out, col, b, text) => `<li data-at="${at}"${out ? ` data-out="${out}"` : ''} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // parts of a chapter that take turns in one place, each fading out (data-out) as the next comes: the headset's
  // panel cannot scroll, so no chapter shows more than fits at once
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const ex = E.res.map(f2), rd = E.rand.map(f2);
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--red)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--red)"/><circle cx="352" cy="36" r="4.5" fill="var(--red)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Three qubits</h1>
      <p class="lede" data-at="2.4">How a gene network fits on a tiny quantum computer</p>
      ${turns(`<p data-at="4" data-out="21.5">Some diseases only appear when two genes are broken at the same time.</p>
        <p data-at="6.5" data-out="21.5">The dots on the diagonal are genes, and every dot above them is a pair. Add genes, and the pairs grow much faster.</p>
        <div class="facts"><div data-at="12" data-out="21.5"><b>${fmt(F.genes)}</b><small>genes in the real network</small></div><div data-at="13.5" data-out="21.5"><b>${F.pairsM} million</b><small>pairs of them</small></div></div>
        <p data-at="16" data-out="21.5" class="amber">Far too many to test one by one.</p>`,
      `<p class="note" data-at="22">n genes make n times n minus 1 over 2 pairs, so ${fmt(F.genes)} times ${fmt(F.genes - 1)} over 2 is ${fmt(F.pairs)}. The real network takes the physical protein interactions in ${esc(F.source)} with a combined score of ${F.score} or more, and keeps the largest connected component.</p>
        <p class="credits" data-at="26">After the method and figures of Joel Hancock. The networks drawn are examples, computed here.</p>`)}`,
    walkers: `<h2 data-at="0.6">Two walkers on a map</h2>
      ${turns(`<p data-at="1.2" data-out="20.5">Think of the network as a map. Each gene is a place, and a street joins two genes whose proteins touch.</p>
        <p data-at="5" data-out="20.5">Two walkers wander it, one for each gene of a pair.</p>
        <p data-at="14" data-out="20.5" class="amber">They are drawn to pairs that are broken together in patients more often than in healthy people.</p>`,
      `<p data-at="21" class="amber">Where they settle is where to look.</p>
        <p class="note" data-at="24">In symbols, the walkers' energy H is K plus c V plus ρ R. K, which is I minus A_c, lets them move along the network, and A_c comes later. V rewards the pairs that patients' data point to. R, the exchange operator, swaps the two walkers, so the search is for pairs, not single genes.</p>
        <p class="credits" data-at="28">The valleys here are illustrative: this story uses no patients' data.</p>`)}`,
    shrink: `<h2 data-at="0.6">Why shrink the map?</h2>
      ${turns(`<p data-at="1.2" data-out="17.5">A quantum computer could explore all the walkers' routes at once. But today's machines are tiny.</p>
        <p data-at="5" data-out="17.5" class="amber">3 qubits can only tell 8 places apart. So the map has to be shrunk first.</p>
        <p data-at="10" data-out="17.5">It is folded into 8 neighborhoods, and each gets a 3-digit code, like a postal code, from 000 to 111.</p>`,
      `<p data-at="18">Each digit is one qubit: q2, q1 and q0, read left to right. A bright qubit is a 1.</p>
        <p class="note" data-at="21">A qubit is a quantum bit. L qubits address 2 to the power L places, one per basis state, so 3 qubits give 2 times 2 times 2, which is 8. Each walker needs its own 3 qubits.</p>`)}`,
    cut: `<h2 data-at="0.6">Cutting the map</h2>
      ${turns(`<p data-at="1.2" data-out="33.5">Here is an example network, made up for this story. It has ${fmt(E.n)} genes and ${fmt(E.m)} links, with ${word(E.cells)} groups hidden in it. Its genes are never named.</p>
        <ul class="steps">
          ${step(8, 33.5, PURPLE, '1 · First cut', 'split the genes in two, keeping linked genes together: two halves, told apart by one digit')}
          ${step(18, 33.5, PURPLE, '2 · Second cut', 'split each half again: four cells on a square, told apart by two digits')}
          ${step(28, 33.5, PURPLE, '3 · Third cut', 'split every cell again: eight cells on a cube, told apart by three digits')}
        </ul>`,
      `<p data-at="34" class="amber">A gene's code is the side it fell on at each cut. Genes that share a code form a cell, at one corner of the cube.</p>
        <p class="note" data-at="36">Each cut is a bisection. The first cut sets the most significant digit, q2, so cells nest: each new cut splits every cell in two. The real run used ${F.run.bits} cuts, which give ${fmt(F.run.cells)} cells of about ${F.run.genesPerCell} genes each; the picture uses 3.</p>
        <p class="credits" data-at="38">The cuts here stand in for the authors' search (a beam search that also favors the toolbox of chapter 7): the network's slowest patterns grouped into ${word(E.cells)} equal cells, then the codes that keep the most links on the cube's edges.${E.purity !== null ? ` It puts ${pct(E.purity)} of genes with their hidden group.` : ''}</p>`)}`,
    coarse: `<h2 data-at="0.6">The coarse operator</h2>
      ${turns(`<p data-at="1.2" data-out="19.5">Now each corner is a cell, and the shrunk map says how much traffic flows between cells: the coarse operator, A_c.</p>
        <p data-at="7" data-out="19.5">A loop at each corner is the traffic that stays inside its cell. An edge joins every two corners, as wide as the traffic between them.</p>
        <p data-at="13" data-out="19.5" class="amber">Cube edges join cells one digit apart. Here they carry ${pct(E.cube)} of the traffic between cells, and face and body diagonals, which join cells two or three digits apart, carry the rest.</p>`,
      `<p class="note" data-at="20">A_c is P A P transposed, where A is the network's adjacency matrix and P holds the normalized cell indicators, so A_c is an 8 by 8 table. It is balanced over cells by Sinkhorn's method, so every row adds up to 1. The walkers move by K, which is I minus A_c, so what holds for A_c holds for K.</p>
        <p class="credits" data-at="25">In the real network, at 3 bits, cube edges carry ${RL.cube}% of the coupling between cells.</p>`)}`,
    bricks: `<h2 data-at="0.6">Building blocks</h2>
      ${turns(`<p data-at="1.2" data-out="28.5">Any traffic table can be built from a few kinds of simple moves: Lego bricks of movement, called Pauli strings.</p>
        <ul class="steps">
          ${step(5, 28.5, PURPLE, 'I', 'do nothing, the same loop on every corner')}
          ${step(8, 28.5, PURPLE, 'X₀, X₁, X₂', 'flip one digit, hopping along the cube’s edges in one direction')}
          ${step(17, 28.5, RED, 'Z₂', 'a sign set by one digit, with solid red loops of plus 1 and dashed blue loops of minus 1')}
          ${step(20, 28.5, PURPLE, 'Z₂X₁', 'hops with signs')}
          ${step(23, 28.5, PURPLE, 'X₂X₁, Y₂Y₁', 'flip two digits at once, along face diagonals, and Y adds signs')}
        </ul>`,
      `<p data-at="29">Any traffic table is a recipe of these bricks, the way a sound is a mix of pure tones.</p>
        <p data-at="33" class="amber">Here they are added largest first, and the rebuilt cube comes close to the true one: after ten bricks the error left is ${f2(E.err10)}, down from 1.</p>
        <p class="note" data-at="40">A Pauli string puts one Pauli matrix on each qubit. I does nothing, X flips the bit, Z gives plus 1 on 0 and minus 1 on 1, and Y flips with a sign. Subscripts are qubits, and q2 is the first cut. Any 8 by 8 table is one weighted sum of the 64 strings. Here the largest weights are ${esc(E.top.join(', '))}, and so on.</p>
        <p class="credits" data-at="46">In the real network the largest weights are ${esc(RL.weights.join(', '))}, and a tail.</p>`)}`,
    toolbox: `<h2 data-at="0.6">The toolbox</h2>
      ${turns(`<p data-at="1.2" data-out="22.5">A quantum computer runs some moves quickly and others hardly at all.</p>
        <p data-at="4" data-out="22.5" class="amber">Keep only the bricks in its quick toolbox, called a Lie algebra; the rest goes gray and is dropped.</p>
        <p data-at="9" data-out="22.5">What is dropped is the residual: 0 means nothing is lost, and 1 means everything is. Here it is ${f2(E.res7)} with three qubits.</p>
        <p class="note" data-at="15" data-out="22.5">The toolbox: the moves of the TFIM chain, a transverse-field Ising model, are X on each qubit and ZZ on neighbors, and they close into ${F.alg.tfim.label}, with ${F.alg.tfim.dim} strings at 3 qubits; adding Z on q2 gives ${F.alg.odd.label}, with ${F.alg.odd.dim} strings. Closed means the commutators of its strings stay inside, so its operators run as short circuits. The residual is the norm of A₀ minus its projection onto the algebra, over the norm of A₀, the traceless part.</p>`,
      `<p data-at="23">In the real network, every extra bit makes the fit worse.</p>
        <p data-at="28" class="amber">Our cuts lose ${f2(RL.ours(2))} at 2 bits, ${f2(RL.ours(3))} at 3 and ${f2(RL.ours(4))} at 4, where random cuts lose ${f2(RL.rand(2))}, ${f2(RL.rand(3))} and ${f2(RL.rand(4))}. At 8 bits ours lose ${f2(RL.ours(8))}, and the best variant ${f2(RL.best8)}: most of the operator falls outside the toolbox.</p>
        <p data-at="38">In the example network, computed here, the cuts lose ${ex[0]} at 1 bit, ${ex[1]} at 2 and ${ex[2]} at 3, and random cuts ${rd[1]} at 2 and ${rd[2]} at 3.</p>
        <p class="note" data-at="41">At 1 bit every cut loses nothing. In the real network at 3 bits, ${F.alg.odd.label}'s generators carry ${RL.so7.gens} percent of A_c's traceless weight, and the whole algebra ${RL.so7.whole} percent.</p>`)}`,
    circuit: `<h2 data-at="0.6">The recipe as a circuit</h2>
      ${turns(`<p data-at="1.2" data-out="16.5">What is kept runs as a short circuit: six gates on three qubits, each a small turn.</p>
        <p data-at="4" data-out="16.5" class="amber">Red X gates flip and blue Z gates add signs; the deeper the color, the larger the turn.</p>
        <p class="note" data-at="8" data-out="16.5">This is one Trotter step of e to the minus i K t, at 3 bits in ${F.alg.odd.label}, with the real network's angles on its gates.</p>`,
      `<p data-at="17">From thousands of genes to 8 cells on 3 qubits, and from a traffic table to a few bricks a quantum computer runs well.</p>
        <p data-at="20" class="amber">Next: more qubits need larger toolboxes or better cuts, and then the patients' data, V, go in.</p>
        <p data-at="23">Method and figures: Joel Hancock.</p>
        <p data-at="24"><button class="btn primary" id="btnGoExplore" type="button">Explore the cube</button></p>
        <p class="credits" data-at="25">The networks shown are examples, computed here; numbers marked "real network" are from the authors' run on ${esc(F.source)}. The cuts here stand in for their beam search, and the valleys are illustrative. The circuit's angles in the real network: ${esc(gatesText(RL.gates))}; θ = −2ct, with c = tr(P A_c)/8 and R_P(θ) = exp(−iθP/2), t = 1. Narration: a synthetic voice (Kokoro).</p>`)}`,
  };

  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // a camera waypoint at time t: a set's named view, turned by spin degrees, optionally nudged
  const cam = (t, k, name, spin, ease, nudge) => {
    const v = view(k, name);
    v[0] += spin || 0;
    if (nudge) for (let i = 0; i < nudge.length; i++) v[i] += nudge[i] || 0;
    wp.push([t, ...v, ease, frameOf(k), narrowOf(k, name), fitShift(k, name)]);
  };
  start({ pairs_genes: 0, pairs_grid: 0, pairs_map: 0, pairs_walk: 0, pairs_valley: 0, pairs_settle: 0, pairs_chip: 0, pairs_fold: 0, pairs_code: 0,
    cube_net: NETI, cube_cut: 0, cube_genes: 0, cube_bits: 0, cube_ac: 0, cube_bricks: 0, cube_lesson: 0, cube_build: 0, cube_sum: 0, cube_alg: 0,
    cube_keep: 0, cube_algebra: 1, cube_focus: -1,
    chart_plot: 1, chart_grow: 0, chart_rand: 1, chart_best: 1, chart_ex: 0, chart_circuit: 0, chart_gates: 0, chart_run: 1, chart_src: 0 });
  let a, b;
  // Looking for pairs: a few genes, then the grid of all their pairs growing until it fills the view
  a = C.title.a; b = C.title.b;
  show('pairs', 0.2, 2);
  ramp('pairs_genes', a + 1, a + 3, 0, 1);
  ramp('pairs_grid', a + 6, a + 24, 0, 1);
  cam(a, 'pairs', 'grid', -10);
  cam(b - 1, 'pairs', 'grid', 8, 'spin');
  // Two walkers on a map: the example network as a city map, two walkers, the valleys (illustrative), where they settle
  a = C.walkers.a; b = C.walkers.b;
  ramp('pairs_map', a, a + 4, 0, 1);
  ramp('pairs_walk', a + 5, a + 7, 0, 1);
  ramp('pairs_valley', a + 14, a + 18, 0, 1);
  ramp('pairs_settle', a + 22, a + 28, 0, 1);
  cam(a + 1.5, 'pairs', 'map', -8);
  cam(a + 13, 'pairs', 'map', 6, 'spin');
  cam(a + 19, 'pairs', 'walkers', -4);
  cam(b - 0.5, 'pairs', 'walkers', 8, 'spin');
  // Why shrink the map?: the chip with three qubits; the map folds into eight neighborhoods, each one's code on the chip
  a = C.shrink.a; b = C.shrink.b;
  ramp('pairs_walk', a, a + 3, 1, 0); ramp('pairs_valley', a, a + 3, 1, 0); ramp('pairs_settle', a, a + 1, 1, 0);
  ramp('pairs_chip', a + 2, a + 6, 0, 1);
  ramp('pairs_fold', a + 10, a + 18, 0, 1);
  for (let c = 0; c < 8; c++) jump('pairs_code', a + 18 + 1.1 * c, c, c + 1);
  jump('pairs_code', a + 27, 8, 0);
  cam(a + 1.5, 'pairs', 'chip', -6);
  cam(a + 9, 'pairs', 'chip', 6, 'spin');
  cam(a + 13, 'pairs', 'hoods', -4);
  cam(b - 0.5, 'pairs', 'hoods', 6, 'spin');
  // Cutting the map: the example network in 3D, cut in two, four and eight (each gene flies to its corner)
  a = C.cut.a; b = C.cut.b;
  hide('pairs', a, a + 3);
  show('cube', a + 0.5, a + 3);
  jump('cube_genes', a, 0, 1);
  ramp('cube_bits', a + 8, a + 14, 0, 1);
  ramp('cube_bits', a + 18, a + 24, 1, 2);
  ramp('cube_bits', a + 28, a + 34, 2, 3);
  cam(a + 1, 'cube', 'genes', -14);
  cam(b - 0.5, 'cube', 'genes', 24, 'spin');
  // The coarse operator: the genes gather into their corners and A_c grows on the cube
  a = C.coarse.a; b = C.coarse.b;
  ramp('cube_ac', a, a + 8, 0, 1);
  cam(a + 3, 'cube', 'default', -8);
  cam(a + 12, 'cube', 'cube', -2);
  cam(b - 0.5, 'cube', 'cube', 10, 'spin');
  // Building blocks: the gallery of the reference figure's strings, each shown on the big cube in turn; then the
  // network's ten largest, added one by one while the error left shrinks
  a = C.bricks.a; b = C.bricks.b;
  jump('cube_lesson', a, 0, 1);
  ramp('cube_bricks', a, a + 4, 0, 1);
  let f0 = -1;
  ['I', 'X0', 'X1', 'X2', 'Z2', 'Z2X1', 'X2X1', 'Y2Y1'].forEach((nm, i) => { const k = Q.parse(nm, 3); jump('cube_focus', a + 5 + 3 * i, f0, k); f0 = k; });
  jump('cube_focus', a + 29, f0, -1);
  ramp('cube_lesson', a + 29, a + 31, 1, 0);
  ramp('cube_build', a + 32, a + 33, 0, 1);
  ramp('cube_sum', a + 34, a + 50, 0, 10);
  cam(a + 1.5, 'cube', 'bricks', -4);
  cam(a + 27, 'cube', 'bricks', 3, 'spin');
  cam(a + 31, 'cube', 'bricks', -3);
  cam(b - 0.5, 'cube', 'bricks', 3, 'spin');
  // The toolbox: strings outside the algebra go gray, the cube keeps only those inside (the residual); then the real
  // run's residual by depth, ours against random, and the example network's
  a = C.toolbox.a; b = C.toolbox.b;
  ramp('cube_alg', a + 2, a + 5, 0, 1);
  ramp('cube_keep', a + 9, a + 15, 0, 1);
  hide('cube', a + 21.5, a + 23.5);   // gone before the camera reaches the chart's view (seen from there it crowded the view)
  show('chart', a + 23, a + 26);
  ramp('chart_grow', a + 27, a + 37, 0, 1);
  ramp('chart_ex', a + 38, a + 40, 0, 1);
  cam(a + 1, 'cube', 'bricks', -3);
  cam(a + 21, 'cube', 'bricks', 4, 'spin');
  cam(a + 25, 'chart', 'chart', -8);
  cam(b - 0.5, 'chart', 'chart', 6, 'spin');
  // The recipe as a circuit: six gates on three wires, in time order
  a = C.circuit.a; b = C.circuit.b;
  ramp('chart_plot', a, a + 2, 1, 0);
  ramp('chart_circuit', a, a + 3, 0, 1);
  ramp('chart_gates', a + 3, a + 13, 0, 6);
  cam(a + 2, 'chart', 'circuit', -4);
  cam(b, 'chart', 'circuit', 8, 'spin');
  // ---- sound effects (sfxCue: story time, a sound, where it comes from, its options), beside the keys above: a cue just
  // before the line it goes with, textures under the voice soft; sequences from the keys (when a ramp reaches a share)
  const rampAt = (t0, t1, f) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (smooth(m) < f) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
  a = C.title.a;
  sfxCue(a + 1, 'patter', 'pairs', 'genes0', { dur: 2, pitch: 1.3, gain: 0.3 });      // a few genes
  sfxCue(a + 6, 'grow', 'pairs', 'tri', { dur: 12, gain: 0.35 });                    // the grid of all pairs grows
  sfxCue(a + 18, 'rise', 'pairs', 'tri', { dur: 5, gain: 0.6 });                     // until it fills the view
  a = C.walkers.a;
  sfxCue(a + 0.2, 'whoosh', 'pairs', 'map');                                         // the map
  sfxCue(a + 4.8, 'pulse', 'pairs', 'walker0', { seq: true });                       // two walkers set out
  sfxCue(a + 5.4, 'pulse', 'pairs', 'walker1', { pitch: 1.12, seq: true });
  sfxCue(a + 13.8, 'grow', 'pairs', 'valley0', { dur: 4, pitch: 0.6 });              // the valleys (illustrative)
  sfxCue(a + 21.9, 'rise', 'pairs', 'valley1', { dur: 6, pitch: 0.8 });              // where they settle
  a = C.shrink.a;
  sfxCue(a + 2, 'rise', 'pairs', 'chip');                                            // the chip with three qubits
  sfxCue(a + 9.8, 'whoosh', 'pairs', 'map', { dur: 8, pitch: 0.7 });                 // the map folds into eight
  [0, 2, 4, 5, 7, 9, 11, 12].forEach((s, c) => sfxCue(a + 18 + 1.1 * c, 'step', 'pairs', 'hood' + c, { pitch: Math.pow(2, s / 12), gain: 0.5, seq: true }));   // each code, 000 to 111
  a = C.cut.a;
  sfxCue(a + 0.5, 'whoosh', 'cube', 'genes');                                        // the network in 3D
  [8, 18, 28].forEach((s, i) => sfxCue(a + s - 0.2, 'snap', 'cube', 'cut' + (i + 1), { pitch: Math.pow(2, 3 * i / 12) }));   // cut in two, four, eight
  a = C.coarse.a;
  sfxCue(a + 0.3, 'rise', 'cube', 'cube', { dur: 8 });                               // A_c grows on the cube
  a = C.bricks.a;
  for (let i = 0; i < 8; i++) sfxCue(a + 5 + 3 * i, 'clink', 'cube', 'top', { gain: 0.3, pitch: i ? 1 + 0.06 * i : 0.85 });   // each Pauli string in turn
  for (let i = 1; i <= 10; i++) sfxCue(rampAt(a + 34, a + 50, i / 10), 'step', 'cube', 'cube', { pitch: Math.pow(2, i / 12), gain: 0.3, seq: true });   // the ten largest added one by one
  a = C.toolbox.a;
  sfxCue(a + 2, 'snap', 'cube', 'cube', { pitch: 0.7 });                             // strings outside the algebra go gray
  sfxCue(a + 8.8, 'whoosh', 'cube', 'cube', { dur: 6, pitch: 0.8 });                 // the cube keeps only those inside
  sfxCue(a + 22.8, 'whoosh', 'chart', 'chart');                                      // the chart
  sfxCue(a + 27, 'grow', 'chart', 'ours', { dur: 10, pitch: 0.8, gain: 0.35 });      // the residual by depth
  sfxCue(a + 37.8, 'ping', 'chart', 'ex3');                                          // the example's point
  a = C.circuit.a;
  sfxCue(a + 0.2, 'whoosh', 'chart', 'circuit');                                     // the circuit
  RL.gates.forEach((g, i) => sfxCue(rampAt(a + 3, a + 13, i / 6), 'step', 'chart', 'q' + Math.max(...g.qubits), { pitch: Math.pow(2, 4 * Math.max(...g.qubits) / 12) * (g.type === 'RX' ? 1 : 0.84), gain: 0.5, seq: true }));   // six gates, by wire
  sfxCue(a + 14, 'ping', 'chart', 'circuit');                                        // the recipe
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);

  // --------------------------------------------------------- story labels
  // (the sets label their own parts; the story adds what the scene alone does not say)
  a = C.walkers.a;
  label('pairs', 'map', '<b>The example network</b> · as a map', a + 1.5, a + 12, 'cyn');
  a = C.coarse.a;
  label('cube', [0.12, 0.8, 0], '<b>A_c</b> · the traffic between cells', a + 6, C.coarse.b - 0.5, 'cyn');
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the example networks and their cuts (Network), the building blocks and the toolbox (Bricks), the real
// run's residual by depth and the circuit (Depth); or any scene with its own controls (Scenes).
const SCENES = [
  ['pairs', 'Pairs and map', 'The grid of all pairs of genes, the example network as a map with two walkers in its valleys (illustrative), the chip with three qubits and the eight neighborhoods.'],
  ['cube', 'Cube', 'An example network cut in two, four and eight; its coarse operator A_c on the cube; its building blocks (Pauli strings), added up; and the toolbox, with what falls outside it.'],
  ['chart', 'Chart', 'The real network\'s residual at each depth, our cuts against random ones, with the example network\'s; and the recipe as a circuit of six gates.'],
];
const SCENE_SHORT = { pairs: 'Pairs' };
const TABS = [['network', 'Network'], ['bricks', 'Bricks'], ['depth', 'Depth'], ['scenes', 'Scenes']];
//#use ctlsOf ctlShown~2
// (explore opens on the story's own network, at its cube)
const X = { tab: 'network', scene: 'cube', ctl: { cube: { view: 'cube', net: String(NETI) } }, t0: 0, turn: 'on', brick: null, sum: 0, gal: 'largest' };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['cube_net', 'cube_cut', 'cube_algebra', 'cube_focus', 'chart_src', 'pairs_code']);
//#use orbit ctlValue ctlOf
// a view option's camera: the cam view of the same name, or the one it stands for
const CAM_ALIAS = { pairs: { pairs: 'grid' }, cube: { cut: 'genes', toolbox: 'bricks' } };
function camFor(k, v) {
  const c = GL.sets[k].cam || {}, al = CAM_ALIAS[k] || {};
  for (const x of [v, al[v]]) if (x && c[x]) return x;
  return null;
}
//#use viewCam viewIs~2
// what the sets know (their api()): the cube's analysis, gallery and picking; the chart's series and gates
const API = {};
//#use api
const NB = () => api('cube').NB || 10;
//#use NEXT
// what the cube shows: its network, cut, bits and algebra (its own controls), and their analysis (computed here)
const cubeNet = () => clamp(parseInt(ctlValue('cube', ctlOf('cube', 'net')), 10) || 0, 0, Q.NETS.length - 1);
const cubeCut = () => (ctlValue('cube', ctlOf('cube', 'cut')) === '1' ? 'random' : 'found');
const cubeBits = () => clamp(parseInt(ctlValue('cube', ctlOf('cube', 'bits')), 10) || 3, 1, 3);
const cubeAlg = () => (ctlValue('cube', ctlOf('cube', 'alg')) === '0' ? 'tfim' : 'odd');
const curAn = () => anOf(cubeNet(), cubeCut(), cubeBits());
const inAlg = (k, L, alg) => k > 0 && Q.algebra(alg || cubeAlg(), L).set.has(k);
const chartSrc = () => (ctlValue('chart', ctlOf('chart', 'src')) === 'ex' ? 1 : 0);

// what the chosen scene and its controls ask for: that set fully in, every other set out; then what the panes pick
// (the brick on the big cube, the gallery shown, the strings added up)
function exploreTargets(now = performance.now()) {
  const k = X.scene, s = GL.sets[k], tg = Object.assign({}, s.params);
  tg[k + '_a'] = 1;
  const c = { t: (now - X.t0) / 1000 };
  for (const ct of s.controls || []) c[ct.key] = ctlValue(k, ct);
  if (s.explore) Object.assign(tg, s.explore(c));
  if (k === 'cube' && c.view !== 'genes' && c.view !== 'cut') {
    tg.cube_focus = brickK(X.brick, cubeBits());
    if (c.view === 'bricks' || c.view === 'toolbox') {
      tg.cube_lesson = X.gal === 'kinds' ? 1 : 0;
      if (c.view === 'bricks' && X.sum > 0 && X.gal !== 'kinds') { tg.cube_build = 1; tg.cube_sum = X.sum; }
    }
  }
  const out = {};
  for (const n in DEF) out[n] = n in tg ? tg[n] : n.endsWith('_a') ? 0 : XS[n];
  return out;
}
//#use exploreStep pushState openScene setCtl
// (sound effects: a control changed: another network grows, a cut snaps, the bits step, the example's point chimes)
function ctlSound(k, key, v) {
  const o = key === 'view' ? ['whoosh', k, null, { dur: 0.7, pitch: 1.1 }] : key === 'net' ? ['grow', k, 'genes', { dur: 1.5 }]
    : key === 'cut' || key === 'alg' ? ['snap', k, 'cube', { pitch: v === '1' ? 1 : 0.8 }] : key === 'bits' ? ['step', k, 'cube', { pitch: Math.pow(2, 2 * (+v - 1) / 12) }]
    : key === 'ex' ? (v === 'on' ? ['ping', k, 'ex3'] : null) : ['step', k, null];
  if (o) sfxAct(...o);
}
//#use showView flyTo orbitStep flyNear
// --------------------------------------------------------------- actions --
// Each setter changes its own field only when called with ui false (a shared room's state arriving); picked by
// hand (ui true) it also brings up the scene and the view that show it.
// a brick (a Pauli string by name, 'X2X1'; null none), shown on the big cube; gal: the gallery it was picked from (the
// kinds of the reference figure, or this network's largest)
function selectBrick(nm, gal, ui = true) {
  const was = X.brick;
  X.brick = isBrick(nm) ? nm : null;
  if (X.brick && X.brick !== was) sfxAct('clink', 'cube', 'top');   // (sound effects: a brick picked)
  if (gal === 'kinds' || gal === 'largest') X.gal = gal;
  if (ui) {
    // (picked without its gallery: the network's largest if it is one of them, else the kinds)
    if (X.brick && !gal) X.gal = largestAt(curAn()).includes(X.brick) ? 'largest' : 'kinds';
    if (X.brick) X.sum = 0;
    if (!(X.scene === 'cube' && (viewIs('cube', 'bricks') || viewIs('cube', 'toolbox')))) showView('cube', 'bricks');
  }
  renderAll();
}
// how many of the network's largest strings are added up (0 to 10): the big cube rebuilt from them, and the error left
function setSum(n, ui = true) {
  const s0 = X.sum;
  X.sum = clamp(Math.round(+n) || 0, 0, NB());
  if (X.sum !== s0) sfxAct('step', 'cube', 'cube', { pitch: Math.pow(2, X.sum / 12) });   // (sound effects: a brick added or taken away)
  if (ui) {
    X.brick = null; X.gal = 'largest';
    if (!(X.scene === 'cube' && viewIs('cube', 'bricks'))) { showView('cube', 'bricks'); renderAll(); }
  }
  syncSum();
}
// the gallery beside the big cube: the kinds of brick (the reference figure) or this network's ten largest
function setGal(g, ui = true) {
  if (g !== 'kinds' && g !== 'largest') return;
  if (g !== X.gal) sfxAct('whoosh', 'cube', 'gallery', { dur: 0.6, pitch: 1.2 });   // (sound effects: the other gallery)
  X.gal = g;
  if (ui) { if (g === 'kinds') X.sum = 0; if (X.scene !== 'cube' || !(viewIs('cube', 'bricks') || viewIs('cube', 'toolbox'))) showView('cube', 'bricks'); }
  renderAll();
}
//#use sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the tab, the scene and every scene's controls (the cube's
// network, cut, bits and algebra among them), the brick shown, how many strings are added up and the gallery. The
// camera is each person's own.
//#use collabView collabSetView
function collabState() {
  const ctl = {};
  for (const [k] of SCENES) ctl[k] = Object.fromEntries(ctlsOf(k).map(c => [c.key, ctlValue(k, c)]));
  return { tab: X.tab, scene: X.scene, ctl, brick: X.brick, sum: X.sum, gal: X.gal };
}
// show another person's state with the story's own setters (so both panels follow); every field is checked, and
// the camera stays where this person has it
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) showTab(v.tab);
  // the scene and its controls; a view flies to its own camera as it does here
  if (SCENES.some(s => s[0] === v.scene) && v.scene !== X.scene) openScene(v.scene);
  for (const [k] of SCENES) for (const c of ctlsOf(k)) {
    const x = v.ctl && v.ctl[k] && v.ctl[k][c.key];
    if (!c.options.some(o => o[0] === x) || ctlValue(k, c) === x) continue;
    if (k === X.scene) setCtl(k, c.key, x); else (X.ctl[k] = X.ctl[k] || {})[c.key] = x;
  }
  // then the picks
  if ((v.brick === null || isBrick(v.brick)) && v.brick !== X.brick) selectBrick(v.brick, null, false);
  if ((v.gal === 'kinds' || v.gal === 'largest') && v.gal !== X.gal) setGal(v.gal, false);
  if (Number.isInteger(v.sum) && v.sum >= 0 && v.sum <= NB() && v.sum !== X.sum) setSum(v.sum, false);
  renderAll();
}

//#use chip link cap
// a cell's color (by its code at 3 bits: a cell at fewer bits takes its first corner's), as in the sets
const cellCol = (c, L) => Q.CELL_COLORS[c << (3 - L)];
// the cells of an analysis, in a line: '8 of 40 genes', or '8, of 21 to 62 genes'
const cellsText = A => { const lo = Math.min(...A.sizes), hi = Math.max(...A.sizes); return lo === hi ? `${A.sizes.length} of ${lo} genes` : `${A.sizes.length}, of ${lo} to ${hi} genes`; };
const algLabel = (alg, L) => Q.algebra(alg, L).label;
// the strings of the gallery now: the kinds of the reference figure at the bits shown, or this network's largest
const kindsAt = L => (api('cube').lesson ? api('cube').lesson(L) : []);
const largestAt = A => A.order.slice(0, NB()).map(k => Q.name(k, A.L));
const GATE_COL = { RX: RED, RZZ: BLUE, RZ: BLUE };
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  // one click handler per pane: buttons carry what they do in data attributes
  $('#explore').addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const v = b.dataset.v;
    ({
      brick: () => selectBrick(v === X.brick ? null : v, b.dataset.gal), gal: () => setGal(v),
      view: () => { const [k, w] = v.split(':'); showView(k, w); }, scene: () => openScene(v),
      ctl: () => sceneCtl(b.dataset.scene || X.scene, b.dataset.ctl, v),
    }[b.dataset.act] || (() => {}))();
  });
  // the sum's slider changes in place, so a drag is not cut short by a redraw
  $('#explore').addEventListener('input', ev => { if (ev.target.dataset.sum !== undefined) setSum(+ev.target.value, true); });
  renderAll();
  $('#viewctl').innerHTML = `<div class="grp"><span>Turn</span><div class="seg" data-ctl="turn" role="group" aria-label="Turn">${[['on', 'On'], ['off', 'Off']].map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X.turn === v}">${n}</button>`).join('')}</div></div>`;
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]'), seg = b && b.closest('[data-ctl]');
    if (seg && seg.dataset.ctl === 'turn') setTurn(b.dataset.v);
  });
  showTab(X.tab);
}
//#use setTurn showTab
// a tab picked by hand brings up the scene it talks about (a shared room's tab arriving does not: its scene comes with it)
function pickTab(k) {
  showTab(k);
  if (k === 'network' && !(X.scene === 'cube' && ['genes', 'cut', 'cube'].some(v => viewIs('cube', v)))) showView('cube', 'cube');
  if (k === 'bricks' && !(X.scene === 'cube' && (viewIs('cube', 'bricks') || viewIs('cube', 'toolbox')))) showView('cube', 'bricks');
  if (k === 'depth' && X.scene !== 'chart') openScene('chart');
}
function renderAll() { renderNetwork(); renderBricks(); renderDepth(); renderScenes(); updateExtraLabels(); }
function renderNetwork() {
  const pane = $('#pane-network');
  if (!pane) return;
  const ni = cubeNet(), N = Q.NETS[ni], L = cubeBits(), A = curAn(), p3 = anOf(ni, cubeCut(), 3).purity;
  const ch = (key, opts, on) => opts.map(([v, n]) => chip(`data-act="ctl" data-scene="cube" data-ctl="${key}" data-v="${v}"`, esc(n), on(v))).join('');
  pane.innerHTML = `<p class="sub">Four example networks of ${Q.network(N.key).n} genes, made up for this story. Pick one, cut it, and see how much of it the toolbox keeps. Every number here is computed as you choose.</p>
    <p class="grp-h">Network</p><div class="chips">${ch('net', Q.NETS.map((n, i) => [String(i), n.name]), v => +v === ni)}</div>
    <p class="sub">${esc(cap(N.note))}.</p>
    <p class="grp-h">Cut</p><div class="chips">${ch('cut', [['0', 'Found'], ['1', 'Random halvings']], v => (v === '1') === (cubeCut() === 'random'))}</div>
    <p class="grp-h">Bits (cuts)</p><div class="chips">${ch('bits', [['1', '1'], ['2', '2'], ['3', '3']], v => +v === L)}</div>
    <p class="grp-h">Show</p><div class="chips">${[['genes', 'Genes'], ['cut', 'The cuts'], ['cube', 'The cube (A_c)']].map(([v, n]) => chip(`data-act="view" data-v="cube:${v}"`, n, X.scene === 'cube' && viewIs('cube', v))).join('')}</div>
    <dl class="stats"><dt>Cells</dt><dd>${cellsText(A)}</dd>
      <dt>Hidden groups</dt><dd>${p3 === null ? 'none' : pct(p3)}<small>${p3 === null ? 'this network has no groups' : 'of genes with their group, at 3 bits'}</small></dd>
      <dt>Links cut</dt><dd>${pct(A.cutShare)}<small>of links run between cells</small></dd>
      <dt>On cube edges</dt><dd>${pct(A.cubeShare)}<small>of the traffic between cells</small></dd>
      <dt>Residual</dt><dd>${f2(A.fits.odd.residual)}<small>${algLabel('odd', L)}</small> &nbsp;${f2(A.fits.tfim.residual)}<small>${algLabel('tfim', L)}</small></dd></dl>
    <div class="chips">${A.sizes.map((s, c) => chip('disabled', `${codeStr(c, L)} · ${s}`, false, cellCol(c, L))).join('')}</div>
    <p class="note">The residual is the share of A_c the toolbox drops: 0 nothing lost, 1 everything. At 1 bit it is always 0. The cut stands in for the authors' beam search. After the method and figures of Joel Hancock.</p>`;
}
function renderBricks() {
  const pane = $('#pane-bricks');
  if (!pane) return;
  const L = cubeBits(), A = curAn(), alg = cubeAlg(), k = brickK(X.brick, L);
  const one = (nm, gal, w) => { const kk = Q.parse(nm, L), out = kk > 0 && !inAlg(kk, L, alg);
    return chip(`data-act="brick" data-gal="${gal}" data-v="${nm}"`, `${sub(nm)}${w !== undefined ? ` <small>${f2(w)}</small>` : ''}`, X.brick === nm, kk === 0 ? null : out ? GRAY : PURPLE); };
  pane.innerHTML = `<p class="sub">Pauli strings, the building blocks of any traffic table between cells. Pick one to see it on the cube, or add the largest up.</p>
    <p class="grp-h">The kinds of brick (the reference figure)</p><div class="chips">${kindsAt(L).map(nm => one(nm, 'kinds')).join('')}</div>
    <p class="grp-h">This network's ${word(NB())} largest, with their weights</p><div class="chips">${largestAt(A).map(nm => one(nm, 'largest', A.c.re[Q.parse(nm, L)])).join('')}</div>
    ${k >= 0 ? `<h3>${esc(sub(X.brick))}</h3><p>${esc(cap(brickWhat(k, L)))}. Its weight here: ${f2(A.c.re[k])}. ${k === 0 ? 'The trace part: the same everywhere, kept.' : inAlg(k, L, alg) ? `Inside the toolbox, ${algLabel(alg, L)}: kept.` : `Outside the toolbox, ${algLabel(alg, L)}: dropped.`}</p>`
      : X.brick ? `<p class="sub">${esc(sub(X.brick))} needs more bits than the ${L} shown.</p>` : ''}
    <p class="grp-h">Add them up, largest first <b data-sumv style="margin-left:auto;color:var(--ink)">${X.sum}</b></p>
    <input type="range" data-sum min="0" max="${NB()}" step="1" value="${X.sum}" aria-label="Strings added up" style="accent-color:${PURPLE}">
    <p class="sub" data-errv>${errText(A)}</p>
    <p class="grp-h">The toolbox (a Lie algebra)</p><div class="chips">${[['1', 'odd'], ['0', 'tfim']].map(([v, a]) => chip(`data-act="ctl" data-scene="cube" data-ctl="alg" data-v="${v}"`, `${algLabel(a, L)} · ${Q.algebra(a, L).dim} strings`, alg === a)).join('')}</div>
    <div class="chips">${[['bricks', 'Every brick'], ['toolbox', 'Only the toolbox']].map(([v, n]) => chip(`data-act="view" data-v="cube:${v}"`, n, X.scene === 'cube' && viewIs('cube', v))).join('')}</div>
    <p class="sub">Residual: ${f2(A.fits[alg].residual)} of the table falls outside ${algLabel(alg, L)} and is dropped (its generators alone hold ${pct(A.fits[alg].gens)} of the traceless weight).</p>
    <p class="note">Purple: inside the toolbox; gray: outside, dropped; I, the trace part, is kept. Solid +, dashed −; corners red for +1, blue for −1. ${algLabel('tfim', L)} is the TFIM chain (X on each qubit, ZZ on neighbors); ${algLabel('odd', L)} adds Z on q${L - 1}.</p>`;
}
// the error left after the strings added up so far
const errText = A => (X.sum ? `Error left: ${f2(A.errors[Math.min(X.sum, A.errors.length - 1)])} (1 with none added)` : 'Error left: 1, with none added yet');
// the sum's readouts and slider, in place (a drag is not cut short)
function syncSum() {
  const A = curAn();
  document.querySelectorAll('[data-sumv]').forEach(el => { el.textContent = X.sum; });
  document.querySelectorAll('[data-errv]').forEach(el => { el.textContent = errText(A); });
  document.querySelectorAll('input[data-sum]').forEach(el => { if (document.activeElement !== el) el.value = X.sum; });
}
function renderDepth() {
  const pane = $('#pane-depth');
  if (!pane) return;
  const R = FACTS.real.R, ex = FACTS.ex.res, circ = viewIs('chart', 'circuit'), src = chartSrc(), G = (api('chart').gates || [])[src] || [];
  const td = (v, b) => `<td style="text-align:right;padding:3px 4px${b ? ';font-weight:700' : ''}">${v}</td>`;
  const row = (name, vals, col) => `<tr><th style="text-align:left;font-weight:400;padding:3px 6px 3px 0;color:${inkCol(col)}">${name}</th>${vals.map(v => td(v === null ? '' : f2(v))).join('')}</tr>`;
  pane.innerHTML = `<p class="sub">In the real network: how much of A_c the best toolbox drops at each depth, our cuts against random ones. 0 means nothing lost.</p>
    <table style="width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums;margin:0 0 10px">
      <tr><th style="text-align:left;font-weight:400;color:var(--muted)">Bits</th>${R.bits.map(b => td(b, true)).join('')}</tr>
      ${row('Our cuts', R.ours, '#46d9ff')}${row('Random', R.random, GRAY)}${row('Example', R.bits.map((b, i) => (i < ex.length ? ex[i] : null)), '#ffb43b')}</table>
    <p class="sub">Good at 2 to 4 bits, worse with every bit: at 8 bits ours lose ${f2(FACTS.real.ours(8))} (the best variant ${f2(R.best8)}) and random cuts ${f2(FACTS.real.rand(8))}. The example network's row is computed here.</p>
    <p class="grp-h">Show</p><div class="chips">${[['chart', 'The chart'], ['circuit', 'The circuit']].map(([v, n]) => chip(`data-act="view" data-v="chart:${v}"`, n, X.scene === 'chart' && viewIs('chart', v))).join('')}</div>
    ${circ ? `<p class="grp-h">Angles</p><div class="chips">${[['real', 'Real network'], ['ex', 'Example network']].map(([v, n]) => chip(`data-act="ctl" data-scene="chart" data-ctl="src" data-v="${v}"`, n, (v === 'ex') === !!src)).join('')}</div>`
      : `<p class="grp-h">Example network</p><div class="chips">${[['off', 'Off'], ['on', 'On']].map(([v, n]) => chip(`data-act="ctl" data-scene="chart" data-ctl="ex" data-v="${v}"`, n, ctlValue('chart', ctlOf('chart', 'ex')) === v)).join('')}</div>`}
    <p class="grp-h">One Trotter step at 3 bits in ${FACTS.alg.odd.label} (${src ? 'the example network, computed here' : 'the real network'})</p>
    <ul class="steps">${G.map(g => `<li data-col="${GATE_COL[g.type]}" style="border-left-color:${GATE_COL[g.type]}"><b style="color:${inkCol(GATE_COL[g.type])}">${g.type} on ${g.qubits.map(q => 'q' + q).join(', ')}</b>θ = ${f3s(g.theta)}</li>`).join('')}</ul>
    <p class="note">θ = −2ct, with c = tr(P A_c)/8 and R_P(θ) = exp(−iθP/2), t = 1. Red for X-type gates, blue for Z-type. In the real network at 3 bits, ${FACTS.alg.odd.label}'s generators carry ${FACTS.real.so7.gens}% of A_c's traceless weight and the whole algebra ${FACTS.real.so7.whole}%. Real numbers: the authors' run (Joel Hancock) on ${esc(FACTS.source)}.</p>`;
}
function renderScenes() {
  const pane = $('#pane-scenes');
  if (!pane) return;
  const sc = SCENES.find(s => s[0] === X.scene);
  pane.innerHTML = `<div class="chips">${SCENES.map(([k, n]) => chip(`data-act="scene" data-v="${k}"`, esc(n), k === X.scene)).join('')}</div>
    <h3>${esc(sc[1])}</h3><p class="sub">${esc(sc[2])}</p>
    ${ctlsOf(X.scene).filter(c => ctlShown(X.scene, c)).map(c => `<p class="grp-h">${esc(c.label)}</p><div class="chips">${c.options.map(([v, n]) => chip(`data-act="ctl" data-ctl="${c.key}" data-v="${v}"`, esc(n), ctlValue(X.scene, c) === v)).join('')}</div>`).join('')}
    ${X.scene === 'cube' && X.brick ? `<p class="sub" style="margin-top:10px">Also shown: ${esc(sub(X.brick))} (Bricks tab).</p>` : ''}`;
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene on show: { brick } (a string of the
// gallery) or { cell } (a corner of the big cube, by its code), or null
function pickWith(rc) {
  if (APP.mode !== 'explore' || X.scene !== 'cube') return null;
  const A = api('cube');
  if (!A.pick) return null;
  let r = null;
  try { r = A.pick(rc); } catch (e) { return null; }
  return !r ? null : r.kind === 'brick' && isBrick(r.name) ? { brick: r.name } : r.kind === 'corner' ? { cell: r.code } : null;
}
//#use pickAt
// where a pick is, in its set's own frame (for the headset's ray and tip), or null (then where the ray meets the scene)
function pickPos(p) { return null; }
const pickText = p => (p.brick ? [sub(p.brick), brickWhat(Q.parse(p.brick, cubeBits()), cubeBits())]
  : [`Cell ${p.cell}`, `${curAn().sizes[parseInt(p.cell, 2)] || 0} genes`]);
function choosePick(p) {
  if (!p || !p.brick) return;
  if (X.tab !== 'bricks') showTab('bricks');
  selectBrick(p.brick === X.brick ? null : p.brick, null, false);
}
//#use bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
const sigMainS = () => '';
// explore mode in the main panel's signature (sigMain)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.scene, JSON.stringify(X.ctl), X.brick, X.sum, X.gal].join('|');
}
const XR_HERE = 'qubits';
const XR_TITLE = 'Three qubits';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
//#use xrHint drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane)
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ network: drawNetworkPane, bricks: drawBricksPane, depth: drawDepthPane, scenes: drawScenesPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
//#use flow head~2 vSlider stats
function drawNetworkPane(ctx, P, x, y, W, bottom) {
  const ni = cubeNet(), N = Q.NETS[ni], L = cubeBits(), A = curAn(), p3 = anOf(ni, cubeCut(), 3).purity, hw = (W - 24) / 2;
  y += head(ctx, x, y, 'Example network (made up for this story)');
  y += flow(ctx, P, Q.NETS.map((n, i) => ({ id: 'net:' + i, label: n.name, on: i === ni, fn: () => sceneCtl('cube', 'net', String(i)) })), x, y, W, bottom, { px: 22, h: 50 }) + 8;
  y += textBlock(ctx, cap(N.note) + '.', x, y, W, 21, 29, VC.muted, 400, 2) + 14;
  head(ctx, x, y, 'Cut'); head(ctx, x + hw + 24, y, 'Bits (cuts)');
  y += 34;
  flow(ctx, P, [['0', 'Found'], ['1', 'Random halvings']].map(([v, n]) => ({ id: 'cut:' + v, label: n, on: (v === '1') === (cubeCut() === 'random'), fn: () => sceneCtl('cube', 'cut', v) })), x, y, hw, bottom, { px: 22, h: 50 });
  y += flow(ctx, P, ['1', '2', '3'].map(v => ({ id: 'bits:' + v, label: v, on: +v === L, fn: () => sceneCtl('cube', 'bits', v) })), x + hw + 24, y, hw, bottom, { px: 22, h: 50 }) + 14;
  y += head(ctx, x, y, 'Show');
  y += flow(ctx, P, [['genes', 'Genes'], ['cut', 'The cuts'], ['cube', 'The cube (A_c)']].map(([v, n]) => ({ id: 'v:' + v, label: n, on: X.scene === 'cube' && viewIs('cube', v), fn: () => showView('cube', v) })), x, y, W, bottom, { px: 22, h: 50 }) + 16;
  y += stats(ctx, x, y, W, [['Cells', cellsText(A)], ['Hidden groups', p3 === null ? 'none' : pct(p3), p3 === null ? 'no groups in it' : 'of genes with their group, at 3 bits'],
    ['Links cut', pct(A.cutShare), 'of links run between cells'], ['On cube edges', pct(A.cubeShare), 'of the traffic between cells'],
    ['Residual', `${f2(A.fits.odd.residual)} ${algLabel('odd', L)} · ${f2(A.fits.tfim.residual)} ${algLabel('tfim', L)}`]]) + 10;
  y += flow(ctx, P, A.sizes.map((s, c) => ({ id: 'cell:' + c, label: `${codeStr(c, L)} · ${s}`, col: cellCol(c, L) })), x, y, W, bottom, { px: 21, h: 44 }) + 16;
  if (y + 60 < bottom) textBlock(ctx, 'The residual is the share of A_c the toolbox drops: 0 nothing lost, 1 everything; at 1 bit always 0. The cut stands in for the authors\' beam search. After the method and figures of Joel Hancock.', x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(3, Math.floor((bottom - y) / 29))));
}
function drawBricksPane(ctx, P, x, y, W, bottom) {
  const L = cubeBits(), A = curAn(), alg = cubeAlg(), k = brickK(X.brick, L);
  const one = (nm, gal, w) => { const kk = Q.parse(nm, L), out = kk > 0 && !inAlg(kk, L, alg);
    return { id: `b:${gal}:${nm}`, label: sub(nm) + (w !== undefined ? ' ' + f2(w) : ''), col: kk === 0 ? null : out ? GRAY : PURPLE, ink: out ? VC.muted : VC.ink,
      on: X.brick === nm, fn: () => selectBrick(X.brick === nm ? null : nm, gal) }; };
  y += textBlock(ctx, 'Pauli strings, the building blocks of any traffic table between cells. Pick one to see it on the cube, or add the largest up.', x, y, W, 23, 32, VC.muted, 400, 2) + 10;
  y += head(ctx, x, y, 'The kinds of brick (the reference figure)');
  y += flow(ctx, P, kindsAt(L).map(nm => one(nm, 'kinds')), x, y, W, bottom, { px: 22, h: 46 }) + 10;
  y += head(ctx, x, y, `This network's ${word(NB())} largest, with their weights`);
  y += flow(ctx, P, largestAt(A).map(nm => one(nm, 'largest', A.c.re[Q.parse(nm, L)])), x, y, W, bottom, { px: 21, h: 46 }) + 12;
  if (k >= 0) {
    y += textBlock(ctx, `${sub(X.brick)} · ${f2(A.c.re[k])}`, x, y, W, 32, 40, VC.ink, 700, 1) + 4;
    y += textBlock(ctx, `${cap(brickWhat(k, L))}. ${k === 0 ? 'The trace part: kept.' : inAlg(k, L, alg) ? `Inside ${algLabel(alg, L)}: kept.` : `Outside ${algLabel(alg, L)}: dropped.`}`, x, y, W, 23, 31, VC.ink, 400, 2) + 12;
  } else if (X.brick) y += textBlock(ctx, `${sub(X.brick)} needs more bits than the ${L} shown.`, x, y, W, 23, 31, VC.muted, 400, 1) + 12;
  ctx.font = vfont(23); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle'; ctx.fillText('Add up', x, y + 25);
  ctx.font = vfont(26, 700); ctx.textAlign = 'right'; ctx.fillText(String(X.sum), x + W, y + 25); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  vSlider(ctx, P, 'sum', x + 110, y, W - 170, X.sum, 0, NB(), PURPLE, v => setSum(v, true));
  y += 54;
  y += textBlock(ctx, errText(A), x, y, W, 22, 30, VC.muted, 400, 1) + 14;
  y += head(ctx, x, y, 'The toolbox (a Lie algebra)');
  y += flow(ctx, P, [['1', 'odd'], ['0', 'tfim']].map(([v, a]) => ({ id: 'alg:' + v, label: `${algLabel(a, L)} · ${Q.algebra(a, L).dim} strings`, on: alg === a, fn: () => sceneCtl('cube', 'alg', v) }))
    .concat([['bricks', 'Every brick'], ['toolbox', 'Only the toolbox']].map(([v, n]) => ({ id: 'v:' + v, label: n, on: X.scene === 'cube' && viewIs('cube', v), fn: () => showView('cube', v) }))), x, y, W, bottom, { px: 22, h: 50 }) + 12;
  if (y + 60 < bottom) y += textBlock(ctx, `Residual: ${f2(A.fits[alg].residual)} of the table falls outside ${algLabel(alg, L)} and is dropped.`, x, y, W, 23, 31, VC.ink, 400, 2) + 10;
  if (y + 60 < bottom) textBlock(ctx, `Purple: inside the toolbox; gray: outside. Solid +, dashed −. ${algLabel('tfim', L)}: X on each qubit, ZZ on neighbors; ${algLabel('odd', L)} adds Z on q${L - 1}.`, x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(3, Math.floor((bottom - y) / 29))));
}
function drawDepthPane(ctx, P, x, y, W, bottom) {
  const R = FACTS.real.R, ex = FACTS.ex.res, circ = viewIs('chart', 'circuit'), src = chartSrc(), G = (api('chart').gates || [])[src] || [];
  y += textBlock(ctx, 'In the real network: how much of A_c the best toolbox drops at each depth, our cuts against random ones. 0 means nothing lost.', x, y, W, 23, 32, VC.muted, 400, 2) + 12;
  // the table: bits across, our cuts, random cuts and the example network's
  const cw = (W - 150) / R.bits.length, rowT = (name, vals, col, bold) => {
    ctx.font = vfont(22); ctx.fillStyle = col; ctx.fillText(name, x, y + 4);
    ctx.font = vfont(22, bold ? 700 : 400); ctx.fillStyle = bold ? VC.ink : VC.ink; ctx.textAlign = 'right';
    vals.forEach((v, i) => { if (v !== null) ctx.fillText(typeof v === 'number' && !bold ? f2(v) : String(v), x + 150 + (i + 1) * cw - 6, y + 4); });
    ctx.textAlign = 'left'; y += 36;
  };
  rowT('Bits', R.bits, VC.muted, true); rowT('Our cuts', R.ours, VC.cyan); rowT('Random', R.random, GRAY); rowT('Example', R.bits.map((b, i) => (i < ex.length ? ex[i] : null)), VC.amber);
  y += 8;
  y += textBlock(ctx, `Good at 2 to 4 bits, worse with every bit: at 8 bits ours lose ${f2(FACTS.real.ours(8))} (the best variant ${f2(R.best8)}), random cuts ${f2(FACTS.real.rand(8))}.`, x, y, W, 23, 31, VC.ink, 400, 2) + 14;
  y += head(ctx, x, y, 'Show');
  y += flow(ctx, P, [['chart', 'The chart'], ['circuit', 'The circuit']].map(([v, n]) => ({ id: 'v:' + v, label: n, on: X.scene === 'chart' && viewIs('chart', v), fn: () => showView('chart', v) }))
    .concat(circ ? [['real', 'Real angles'], ['ex', 'Example angles']].map(([v, n]) => ({ id: 'src:' + v, label: n, on: (v === 'ex') === !!src, fn: () => sceneCtl('chart', 'src', v) }))
      : [['off', 'Example: off'], ['on', 'Example: on']].map(([v, n]) => ({ id: 'ex:' + v, label: n, on: ctlValue('chart', ctlOf('chart', 'ex')) === v, fn: () => sceneCtl('chart', 'ex', v) }))), x, y, W, bottom, { px: 22, h: 50 }) + 14;
  y += head(ctx, x, y, `One Trotter step at 3 bits in ${FACTS.alg.odd.label} (${src ? 'example network' : 'real network'})`);
  // the gates in two columns, red for X-type and blue for Z-type
  const gw = (W - 20) / 2;
  G.forEach((g, i) => {
    const gx = x + (i % 2) * (gw + 20), gy = y + Math.floor(i / 2) * 40, col = GATE_COL[g.type];
    ctx.fillStyle = col; ctx.fillRect(gx, gy + 2, 5, 30);
    ctx.font = vfont(23, 700); ctx.fillStyle = col; ctx.fillText(`${g.type} ${g.qubits.map(q => 'q' + q).join(' ')}`, gx + 16, gy + 4);
    ctx.font = vfont(23); ctx.fillStyle = VC.ink; ctx.fillText(`θ ${f3s(g.theta)}`, gx + 16 + 170, gy + 4);
  });
  y += Math.ceil(G.length / 2) * 40 + 14;
  if (y + 60 < bottom) textBlock(ctx, `θ = −2ct, c = tr(P A_c)/8, R_P(θ) = exp(−iθP/2), t = 1. Real network, 3 bits: ${FACTS.alg.odd.label}'s generators carry ${FACTS.real.so7.gens}% of A_c's traceless weight, the whole algebra ${FACTS.real.so7.whole}% (the authors' run, Joel Hancock).`, x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(4, Math.floor((bottom - y) / 29))));
}
// the three scenes, and the chosen scene's own controls
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const cw = (W - 12 * (SCENES.length - 1)) / SCENES.length;
  SCENES.forEach(([k, n], j) => vButton(ctx, P, 'scene:' + k, x + j * (cw + 12), y, cw, 56, SCENE_SHORT[k] || n, () => openScene(k), { on: X.scene === k, px: 22 }));
  y += 76;
  const sc = SCENES.find(s => s[0] === X.scene);
  y += textBlock(ctx, sc[2], x, y, W, 25, 35, VC.muted, 400, 4) + 18;
  for (const c of ctlsOf(X.scene).filter(c => ctlShown(X.scene, c))) {
    if (y + 110 > bottom) break;
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(c.label, x, y);
    y += 36;
    y += flow(ctx, P, c.options.map(([v, n]) => ({ id: 'ctl:' + c.key + ':' + v, label: n, on: ctlValue(X.scene, c) === v, fn: () => setCtl(X.scene, c.key, v) })), x, y, W, bottom, { px: 24, h: 56 }) + 24;
  }
}

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD audioInit
const narrationFile = () => HOST.pkgUrl('qubits', 'audio/narration.mp3');
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = 'cube', ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a') && !/_focus$|_code$/.test(n)) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    // the story's picks carry over to the panes: the string on the big cube, the gallery, the strings added up
    X.brick = null; X.sum = 0; X.gal = 'largest';
    if (best === 'cube') {
      const L = clamp(Math.round(S.cube_bits), 1, 3), f = Math.round(S.cube_focus);
      if (f >= 0 && f < 1 << (2 * L)) X.brick = Q.name(f, L);
      if (S.cube_lesson > 0.5) X.gal = 'kinds';
      else if (S.cube_build > 0.5) X.sum = clamp(Math.round(S.cube_sum), 0, NB());
    }
    X.tab = best === 'chart' ? 'depth' : best === 'pairs' ? 'scenes' : viewIs('cube', 'bricks') || viewIs('cube', 'toolbox') ? 'bricks' : 'network';
    // from the last chapter (the story's end, or its Explore button): the cube, in the Network tab
    if (ts >= C.circuit.a) openStart();
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    // the story shows its scenes as it tells them: no picked string
    X.brick = null; X.sum = 0; NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

// explore mode's start: the story's network on the cube, in the Network tab
function openStart() {
  openScene('cube', false);
  X.ctl.cube = Object.assign(X.ctl.cube || {}, { view: 'cube', net: String(NETI), cut: '0', bits: '3' });
  X.brick = null; X.sum = 0; X.gal = 'largest';
  X.tab = 'network'; showTab('network');
  orbit.cur = view('cube', viewCam('cube') || 'default'); orbit.to = null;
  renderAll();
}

//#use lastNow EXV
const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};   // (frame: nothing life size, low or on a floor)
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    APP.enterExplore();
    // #qubits&explore&scene=cube&view=bricks (any control of a scene by its key, or an option by its name or camera),
    // &tab=network|bricks|depth|scenes, &net=blurred (an example network by key or name, or its number), &cut=random,
    // &bits=2, &alg=so7 or so6 (or odd, tfim), &brick=X2X1, &sum=10 (strings added up), &gal=kinds, &ex=on, &src=ex
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) { openScene(sc, false); showTab('scenes'); }
    else if (!hp.has('t')) openStart();   // straight in: the cube
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    // controls after the default view, so a control's own view wins
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q || camFor(X.scene, v) === q || (CAM_ALIAS[X.scene] || {})[v] === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    // the cube's network, cut, bits and algebra from any tab
    const nq = String(hp.get('net') || '').toLowerCase(), ni = Q.NETS.findIndex((n, i) => n.key === nq || n.name.toLowerCase() === nq || String(i) === nq);
    if (ni >= 0) setCtl('cube', 'net', String(ni));
    if (hp.get('cut')) setCtl('cube', 'cut', /^(1|random)/i.test(hp.get('cut')) ? '1' : '0');
    if (hp.get('bits')) setCtl('cube', 'bits', String(clamp(parseInt(hp.get('bits'), 10) || 3, 1, 3)));
    if (hp.get('alg')) setCtl('cube', 'alg', /^(0|tfim|so6|so\(6\)|so\(2l\))$/i.test(hp.get('alg')) ? '0' : '1');
    if (hp.get('ex')) setCtl('chart', 'ex', /^(1|on)$/i.test(hp.get('ex')) ? 'on' : 'off');
    if (hp.get('src')) setCtl('chart', 'src', /^(1|ex)/i.test(hp.get('src')) ? 'ex' : 'real');
    if (hp.get('gal')) setGal(hp.get('gal') === 'kinds' ? 'kinds' : 'largest', false);
    if (isBrick(hp.get('brick'))) { showTab('bricks'); selectBrick(hp.get('brick'), hp.get('gal') === 'kinds' ? 'kinds' : null); }
    if (hp.get('sum') && Number.isFinite(+hp.get('sum'))) { showTab('bricks'); setSum(+hp.get('sum')); }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) {
      if (sc || hp.get('brick') || hp.get('sum')) showTab(hp.get('tab')); else pickTab(hp.get('tab'));
    }
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore panes, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.N')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
