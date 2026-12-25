//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('qubits3d', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'qubits3d';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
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
  // The slowest modes: an orthonormal basis (n x k, column-major Float64Array) of the k leading eigenvectors of the
  // normalized adjacency N = D^-1/2 A D^-1/2 (its eigenvalues lie in [-1, 1]; the first, 1, is the trivial mode), in
  // order. Chebyshev-filtered subspace iteration (after Zhou and Saad, 2007): a block of k + 4 vectors from a seeded start
  // is multiplied by a Chebyshev polynomial of N of degree 8 that stays within [-1, 1] on [-1, a] (a: the block's
  // smallest Ritz value) and grows fast above it, then turned into Ritz vectors (Rayleigh-Ritz), until each of the k
  // Ritz pairs has |N v - theta v| < tol, or after max multiplications of the block. (Plain subspace iteration needed
  // thousands of rounds where the 8th and 9th eigenvalues lie close, as on the strong-mixing and random networks: plan
  // row QC, 16 December 2026.) Only + - * / and square roots, in a fixed order: the same modes on every device.
  // (modes, cut and layout are generators that yield every couple of milliseconds of work, so the story can do them in idle
  // slices; the plain functions run them to the end, with the same results)
  const run = g => { let r; while (!(r = g.next()).done); return r.value; };
  // the eigenvalues (largest first) and eigenvectors (V[i * b + j]: column j) of a small symmetric b x b matrix, by
  // cyclic Jacobi rotations
  function jacobi(H, b) {
    const A = Float64Array.from(H), V = new Float64Array(b * b);
    for (let i = 0; i < b; i++) V[i * b + i] = 1;
    let all = 0; for (let i = 0; i < b * b; i++) all += A[i] * A[i];
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let p = 0; p < b; p++) for (let q = p + 1; q < b; q++) off += A[p * b + q] * A[p * b + q];
      if (off <= 1e-30 * all) break;
      for (let p = 0; p < b; p++) for (let q = p + 1; q < b; q++) {
        const apq = A[p * b + q];
        if (apq === 0) continue;
        const th = (A[q * b + q] - A[p * b + p]) / (2 * apq), t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < b; r++) { const x = A[r * b + p], y = A[r * b + q]; A[r * b + p] = c * x - s * y; A[r * b + q] = s * x + c * y; }
        for (let r = 0; r < b; r++) { const x = A[p * b + r], y = A[q * b + r]; A[p * b + r] = c * x - s * y; A[q * b + r] = s * x + c * y; }
        for (let r = 0; r < b; r++) { const x = V[r * b + p], y = V[r * b + q]; V[r * b + p] = c * x - s * y; V[r * b + q] = s * x + c * y; }
      }
    }
    const ord = [...Array(b).keys()].sort((x, y) => A[y * b + y] - A[x * b + x] || x - y);
    return { val: ord.map(j => A[j * b + j]), vec: ord.map(j => Float64Array.from({ length: b }, (_, i) => V[i * b + j])) };
  }
  // o: tol (1e-6), max (block multiplications, 400), extra (vectors beyond k, 4), degree (8), seed (5), info (an object
  // given the steps taken, the largest residual left, the k Ritz values and converged: false when max stopped it first,
  // the modes then orthonormal but not yet settled)
  function* modesG(net, k, o = {}) {
    const { n, off, adj, deg } = net, b = Math.min(n, k + (o.extra === undefined ? 4 : o.extra)), m = o.degree || 8;
    const tol = o.tol === undefined ? 1e-6 : o.tol, max = o.max || 400, r = rng(o.seed || 5), isd = new Float64Array(n);
    for (let i = 0; i < n; i++) isd[i] = deg[i] ? 1 / Math.sqrt(deg[i]) : 0;
    const col = (M, c) => M.subarray(c * n, c * n + n);
    const dot = (u, v) => { let s = 0; for (let i = 0; i < n; i++) s += u[i] * v[i]; return s; };
    const mul = (V, W) => {   // W = N V, column by column
      for (let c = 0; c < b; c++) {
        const v = col(V, c), w = col(W, c);
        for (let i = 0; i < n; i++) { let s = 0; for (let e = off[i]; e < off[i + 1]; e++) s += isd[adj[e]] * v[adj[e]]; w[i] = isd[i] * s; }
      }
    };
    const orth = M => {   // modified Gram-Schmidt on the columns, twice (the filter leaves them far from orthogonal)
      for (let pass = 0; pass < 2; pass++) for (let c = 0; c < b; c++) {
        const v = col(M, c);
        for (let p = 0; p < c; p++) { const u = col(M, p), d = dot(u, v); for (let i = 0; i < n; i++) v[i] -= d * u[i]; }
        const s = Math.sqrt(dot(v, v)) || 1; for (let i = 0; i < n; i++) v[i] /= s;
      }
    };
    const rot = (S, D, vec) => {   // D = S turned by the vectors vec (D's column c = sum over a of vec[c][a] S's column a)
      for (let c = 0; c < b; c++) { const d = col(D, c), v = vec[c]; d.fill(0); for (let a = 0; a < b; a++) { const x = v[a]; if (x) { const s = col(S, a); for (let i = 0; i < n; i++) d[i] += x * s[i]; } } }
    };
    let Q = new Float64Array(n * b).map(() => r() - 0.5), W = new Float64Array(n * b), T = new Float64Array(n * b), U = new Float64Array(n * b);
    const H = new Float64Array(b * b);
    orth(Q);
    yield;   // (each stretch of block work its own slice: a headset is 3 to 5 times slower than a laptop)
    let steps = 0, res = Infinity, val = null;
    for (;;) {
      // Rayleigh-Ritz: H = Q^T N Q; Q and W = N Q turned by H's eigenvectors
      mul(Q, W); steps++;
      for (let a = 0; a < b; a++) for (let c = a; c < b; c++) H[a * b + c] = H[c * b + a] = (dot(col(Q, a), col(W, c)) + dot(col(Q, c), col(W, a))) / 2;
      const E = jacobi(H, b); val = E.val;
      yield;
      rot(Q, T, E.vec); [Q, T] = [T, Q];
      yield;
      rot(W, U, E.vec); [W, U] = [U, W];
      res = 0;
      for (let c = 0; c < k; c++) { const q = col(Q, c), w = col(W, c); let s = 0; for (let i = 0; i < n; i++) { const d = w[i] - val[c] * q[i]; s += d * d; } res = Math.max(res, Math.sqrt(s)); }
      yield;
      if (res < tol || steps >= max) break;
      // the filter: T_m((N - c0) / e) on [-1, a], by the three-term recurrence Y(j+1) = 2 (N Y(j) - c0 Y(j)) / e - Y(j-1)
      const a = Math.max(val[b - 1], -0.9), e = (a + 1) / 2, c0 = (a - 1) / 2;
      let Y0 = Q, Y1 = T;
      for (let i = 0; i < n * b; i++) Y1[i] = (W[i] - c0 * Y0[i]) / e;
      for (let j = 1; j < m; j++) {
        mul(Y1, W); steps++;
        for (let i = 0; i < n * b; i++) Y0[i] = 2 * (W[i] - c0 * Y1[i]) / e - Y0[i];
        [Y0, Y1] = [Y1, Y0];
        yield;
      }
      Q = Y1; T = Y0;
      orth(Q);
      yield;
    }
    if (o.info) Object.assign(o.info, { steps, residual: res, values: val.slice(0, k), converged: res < tol });
    return Q.slice(0, n * k);
  }
  const modes = (net, k, o) => run(modesG(net, k, o));
  // k-means on the rows of X (n x d, row-major), farthest-point start from row 0, then balanced cells
  // (cap genes each: the gene with the most to lose takes its nearest cell with room first), then Lloyd steps with the cap
  function* kmeansBalancedG(X, n, d, k, cap) {
    const C = new Float64Array(k * d), lab = new Int32Array(n).fill(-1);
    const dist = (i, c) => { let s = 0; for (let j = 0; j < d; j++) { const t = X[i * d + j] - C[c * d + j]; s += t * t; } return s; };
    // (the first center is gene 0, a seeded random gene: the rows all have length 1, so 'the longest row', as before, was
    // picked by rounding, and the cells changed with the last digits of the modes)
    const first = 0;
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
  function* cutG(net, L = 3, mo) {   // (mo: options for the modes, for the tests)
    const k = 1 << L, n = net.n;
    const Q = yield* modesG(net, k, mo);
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
  const cut = (net, L, mo) => run(cutG(net, L, mo));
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
    rng, pop, NETS, DEFAULT, network, planted, random, modes, modesG, jacobi, cut, cutG, cut3G, layoutG, randomCut, prefix, purity, sizes, cut3,
    coarse, sinkhorn, cubeShare, wht, pauli, fromPauli, entry, name, parse, parts, kind, ys, anti,
    closure, generators, algebra, fit, order, rebuild, errors, trotter, analyze, layout, layoutKey, pairs, soDim, CELL_COLORS,
  };
})();

// The walk itself (a helpers file, not a set): everything the cube and the chip show is worked out here from QMATH's coarse operator
// A_c of an example network (packages/qubits/src/sets/qmath.js), when it is asked for. Nothing is stored and nothing made up.
//   QW.net(key)            the network, its cut, A_c, the Pauli weights, the toolbox (QMATH.analyze), and what follows from them
//   QW.walk(M, start)      the wave e^(-iKt) from one corner, K = I - M: a table of amplitudes, chances and flows over time
//   QW.hop(M, start)       the ordinary walk e^(-Kt) from the same corner, the same table
//   QW.rounds(gates, start)   the wave after so many rounds of a circuit's gates, each turned a part of its way
//   QW.at(walk, t, out)    one moment of a table: out.p (8 chances), out.f (8 phases), out.q (what has flowed along each of the 28 ways)
// Corners are numbered by their address q2 q1 q0 (q2 the first fold). A way is a pair of corners a < b, 28 in all: WAYS[w] = [a, b].
// The flow along a way is the wave's own: the chance at a grows by the sum of 2 Im(conj(psi_a) K_ab psi_b), so what leaves one corner
// arrives at others, exactly.
const QW = (() => {
  const N = 8, WAYS = []; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) WAYS.push([a, b]);
  const DT = .05, TMAX = 60, NT = Math.round(TMAX / DT) + 1, nets = {};
  function net(key) {
    if (nets[key]) return nets[key];
    const A = QMATH.analyze(key), kept = [0, ...QMATH.algebra('odd', 3).basis.filter(k => k)], keep = Array.from(QMATH.fromPauli(A.c, 3, kept).re).slice(0, 64);
    return (nets[key] = Object.assign({ key, keep, kept }, A));
  }
  // the matrix of some of a network's bricks (their numbers), or of all of them
  const of = (A, ks) => (ks ? Array.from(QMATH.fromPauli(A.c, 3, ks).re).slice(0, 64) : Array.from(A.Ac));
  function table() { return { p: new Float32Array(N * NT), f: new Float32Array(N * NT), q: new Float32Array(28 * NT), n: NT }; }
  function walk(M, s) {
    const E = QMATH.jacobi(M, N), T = table(), re = new Float64Array(N), im = new Float64Array(N), Q = new Float64Array(28), J = new Float64Array(28);
    for (let n = 0; n < NT; n++) {
      const t = n * DT; re.fill(0); im.fill(0);   // (e^(-iKt) = e^(-it) e^(iMt): the first factor turns every corner alike and is left out)
      for (let k = 0; k < N; k++) { const v = E.vec[k], w = v[s], c = Math.cos(E.val[k] * t) * w, d = Math.sin(E.val[k] * t) * w; for (let i = 0; i < N; i++) { re[i] += v[i] * c; im[i] += v[i] * d; } }
      for (let i = 0; i < N; i++) { T.p[n * N + i] = re[i] * re[i] + im[i] * im[i]; T.f[n * N + i] = Math.atan2(im[i], re[i]); }
      for (let w = 0; w < 28; w++) { const [a, b] = WAYS[w], j = 2 * M[a * N + b] * (re[a] * im[b] - im[a] * re[b]); if (n) Q[w] += (J[w] + j) / 2 * DT; J[w] = j; T.q[n * 28 + w] = Q[w]; }   // (above 0: from a to b)
    }
    return T;
  }
  function hop(M, s) {
    const E = QMATH.jacobi(M, N), T = table(), p = new Float64Array(N), Q = new Float64Array(28), J = new Float64Array(28);
    for (let n = 0; n < NT; n++) {
      const t = n * DT; p.fill(0); for (let k = 0; k < N; k++) { const v = E.vec[k], c = v[s] * Math.exp((E.val[k] - 1) * t); for (let i = 0; i < N; i++) p[i] += v[i] * c; }
      for (let i = 0; i < N; i++) T.p[n * N + i] = p[i]; for (let w = 0; w < 28; w++) { const [a, b] = WAYS[w]; const j = M[a * N + b] * (p[a] - p[b]); if (n) Q[w] += (J[w] + j) / 2 * DT; J[w] = j; T.q[n * 28 + w] = Q[w]; }
    }
    return T;
  }
  // rounds of gates { type RX, RZ or RZZ, qubits, theta }, one after another, each turning evenly from nothing to its angle; a table whose
  // time is counted in gates (six a round)
  function gate(g, part, re, im) {
    const h = g.theta * part / 2, c = Math.cos(h), s = Math.sin(h);
    if (g.type === 'RX') { const m = 1 << g.qubits[0]; for (let i = 0; i < N; i++) if (!(i & m)) { const j = i | m, a = re[i], b = im[i], d = re[j], e = im[j]; re[i] = c * a + s * e; im[i] = c * b - s * d; re[j] = c * d + s * b; im[j] = c * e - s * a; } return; }
    for (let i = 0; i < N; i++) { let z = 1; for (const q of g.qubits) z *= i >> q & 1 ? -1 : 1; const a = re[i], b = im[i]; re[i] = c * a + z * s * b; im[i] = c * b - z * s * a; }
  }
  function rounds(gates, s, n) {
    const STEP = 20, tot = n * gates.length * STEP + 1, T = { p: new Float32Array(N * tot), f: new Float32Array(N * tot), q: new Float32Array(28 * tot), n: tot, dt: 1 / STEP }, re = new Float64Array(N), im = new Float64Array(N); re[s] = 1;
    const put = k => { for (let i = 0; i < N; i++) { T.p[k * N + i] = re[i] * re[i] + im[i] * im[i]; T.f[k * N + i] = Math.atan2(im[i], re[i]); } }; put(0); const Q = new Float64Array(28);
    for (let r = 0, k = 1; r < n; r++) for (const g of gates) for (let j = 0; j < STEP; j++, k++) {
      const was = T.p.subarray((k - 1) * N, k * N); gate(g, 1 / STEP, re, im); put(k);
      if (g.type === 'RX') { const m = 1 << g.qubits[0]; for (let w = 0; w < 28; w++) { const [a, b] = WAYS[w]; if ((a ^ b) === m) Q[w] += T.p[k * N + b] - was[b]; } } T.q.set(Q, k * 28);
    }
    return T;
  }
  function at(T, t, o) {
    const x = Math.max(0, Math.min(T.n - 1.001, t / (T.dt || DT))), n = Math.floor(x), f = x - n, a = n * N, b = a + N;
    for (let i = 0; i < N; i++) { o.p[i] = T.p[a + i] + (T.p[b + i] - T.p[a + i]) * f; let d = T.f[b + i] - T.f[a + i]; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); o.f[i] = T.f[a + i] + d * f; }
    for (let w = 0; w < 28; w++) { const c = n * 28 + w; o.q[w] = T.q[c] + (T.q[c + 28] - T.q[c]) * f; o.j[w] = (T.q[c + 28] - T.q[c]) / (T.dt || DT); } return o;
  }
  const moment = () => ({ p: new Float32Array(N), f: new Float32Array(N), q: new Float32Array(28), j: new Float32Array(28) });
  // the corner that each of n looks gives, drawn from the chances p (seeded: the same on every device)
  const looks = (p, n, seed) => { const r = QMATH.rng(seed), o = new Uint8Array(n); for (let k = 0; k < n; k++) { let u = r(), i = 0; while (i < N - 1 && u >= p[i]) { u -= p[i]; i++; } o[k] = i; } return o; };
  // where a corner stands: the first fold is left and right, the second back and front, the third down and up
  const SIDE = .62, corner = c => [c >> 2 & 1 ? SIDE : -SIDE, c & 1 ? SIDE : -SIDE, c >> 1 & 1 ? SIDE : -SIDE], bits = c => (c >> 2 & 1) + '' + (c >> 1 & 1) + (c & 1), folds = (a, b) => QMATH.pop(a ^ b);
  return { net, of, walk, hop, rounds, at, moment, looks, corner, bits, folds, WAYS, SIDE, DT, TMAX, DEFAULT: QMATH.DEFAULT, START: 0 };
})();

// The light, the materials and the model files of The coldest map. A helpers file, not a set.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by src/models/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.metal(set, o)   the surface material: metal, glass-smooth or rough, and what is not metal; LK.threads, LK.balls: many at once
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A metal has no colour of its own but what it
// mirrors, so there is a studio round every set to be mirrored: a large soft box (the key), two tall narrow ones, one behind, a dim
// floor and ceiling (env), sharp or blurred by how polished the metal is. A model carries its own baked light, a byte each a
// corner: how open it lies (ao), how much sky it sees, how much of the key; they shade its reflections too. Everything is worked
// out in the set's own frame. On the page the scene is drawn linear into the lens's target (sets/lens.js); in a headset the same
// shaders end with the film curve themselves (uFin).
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a);
  const U = { uT: { value: 0 }, uFin: { value: 1 }, uExp: { value: 1 }, uHalf: { value: 400 }, uDet: { value: 1 }, uGr: { value: null }, uDim: { value: 1 } };

  // =========================================================== the shaders ==
  const GRID = 'float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
  const FIN = `uniform float uFin, uExp;
vec4 fin(vec3 c, float a) {
  c *= uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
${GRID}
`;
  // the studio, seen in the direction d by a surface of roughness r (kv: how much of the key light reaches the place)
  const ENV = `uniform float uDim;
float sbox(vec3 d, vec3 L, vec3 X, vec3 Y, vec2 h, float s) { float z = dot(d, L); if (z < .05) return 0.; vec2 q = abs(vec2(dot(d, X), dot(d, Y))) / z - h, k = 1. - smoothstep(vec2(-s), vec2(s), q); return k.x * k.y * h.x * h.y / ((h.x + s * .4) * (h.y + s * .4)); }
vec3 env(vec3 d, float r, float kv) {
  float s = .035 + 1.5 * r; vec3 c = mix(vec3(.034, .024, .020), vec3(.205, .180, .160), smoothstep(-.45 - r, .95 + r, d.y));
  c += vec3(7.6, 6.7, 5.6) * kv * sbox(d, vec3(-.519, .738, .430), vec3(.638, 0., .770), vec3(.568, .675, -.471), vec2(.40, .34), s);
  c += vec3(1.9, 2.5, 3.6) * sbox(d, vec3(.812, .118, .572), vec3(.576, 0., -.817), vec3(-.096, .993, -.068), vec2(.085, .80), s);
  c += vec3(1.5, 2.3, 4.0) * sbox(d, vec3(-.772, .160, -.615), vec3(.623, 0., -.782), vec3(.125, .987, .099), vec2(.11, .85), s);
  c += vec3(3.2, 2.0, 1.15) * sbox(d, vec3(.640, .420, -.643), vec3(.709, 0., .706), vec3(-.296, .908, .298), vec2(.20, .26), s);
  return c * uDim;
}
// a surface at p seen from the direction V: what it mirrors and, where it is no metal, its own colour lit softly.
// alb: a metal's F0 or a colour; m: metal; r: roughness; b: light that comes back from what stands close by
vec3 shade(vec3 alb, float m, float r, vec3 N, vec3 V, float ao, float sky, float kv, vec3 near, float hit) {
  float nv = clamp(dot(N, V), 0., 1.); vec3 R = reflect(-V, N), F0 = mix(vec3(.04), alb, m), F = F0 + (max(vec3(1. - r), F0) - F0) * pow(1. - nv, 5.);
  float so = clamp(pow(nv + ao, 1. + 3. * (1. - r)) - 1. + ao, 0., 1.); vec3 e = env(R, r, mix(1., kv, .85)), back = alb * (.030 + .20 * sky) * mix(1., .25, 1. - m) * uDim;
  e = mix(back, e, so); e = mix(e, near * mix(.35, 1., so), hit); vec3 c = F * e;
  if (m < .99) { float nl = dot(N, vec3(-.519, .738, .430)), d = clamp((nl + .15) / 1.15, 0., 1.); vec3 D = vec3(2.9, 2.55, 2.15) * d * d * kv + (env(N, .9, 0.) * .85 + vec3(.035, .040, .055)) * ao * (.5 + .5 * sky); c += (1. - m) * alb * D * uDim; }
  return c;
}
`;
  const EYE = 'vec3 eyeOf(mat4 M) { mat3 A = mat3(M); return -(transpose(A) * M[3].xyz) / dot(A[0], A[0]); }';   // (the eye in the set's own frame: a set is turned, moved and scaled evenly)
  const GRAIN = `uniform float uDet; uniform highp sampler3D uGr;
const mat3 GM = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);   // (turned, so that no flat thing shows the block repeating)
vec4 grain(vec3 q) { q = GM * q; vec4 a = texture(uGr, q * .125) - .5, b = texture(uGr, q.zxy * .28875 + .37) - .5; return vec4(a.x + b.x * .6, ((a.yzw + b.zwy * .8) * GM) * 3.); }
`;
  const GR = (() => {
    const L = 8, W = 32, h = new Float32Array(L * L * L), d = new Uint8Array(4 * W * W * W); let e = 7; for (let i = 0; i < h.length; i++) { e = (e * 16807) % 2147483647; h[i] = e / 2147483647; }
    const H = (x, y, z) => h[(x % L) + L * (y % L) + L * L * (z % L)];
    for (let k = 0, o = 0; k < W; k++) for (let j = 0; j < W; j++) for (let i = 0; i < W; i++, o += 4) {
      const p = [i, j, k].map(v => (v + .5) * L / W), c = p.map(Math.floor), f = p.map((v, n) => v - c[n]), u = f.map(v => v * v * (3 - 2 * v)), du = f.map(v => 6 * v * (1 - v)); let v = 0, gx = 0, gy = 0, gz = 0;
      for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, t = q >> 2, w = H(c[0] + a, c[1] + b, c[2] + t), A = a ? u[0] : 1 - u[0], B = b ? u[1] : 1 - u[1], C = t ? u[2] : 1 - u[2]; v += w * A * B * C; gx += w * (a ? 1 : -1) * du[0] * B * C; gy += w * (b ? 1 : -1) * du[1] * A * C; gz += w * (t ? 1 : -1) * du[2] * A * B; }
      [v, gx / 3 + .5, gy / 3 + .5, gz / 3 + .5].forEach((x, n) => { d[o + n] = Math.max(0, Math.min(255, Math.round(x * 255))); });
    }
    const t = U.uGr.value = new (THREE.Data3DTexture || THREE.DataTexture3D)(d, W, W, W); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  // a model's surface. uPl: flat round plates (height, radius, thickness) that mirror each other: what a ray meets first (NEAR)
  const METAL_V = `attribute vec4 aLit, aCol, aN, aP; uniform float uS, uRoom[16]; uniform vec3 uC; varying vec3 vO, vN, vE, vC; varying vec4 vL; varying vec2 vM; ${EYE}
void main() { vO = aP.xyz * uS + uC; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(vO, 1.); vN = aN.xyz; vC = aCol.rgb * aCol.rgb; vL = aLit; vM = vec2(max(aN.w, 0.), uRoom[int(aP.w * 32767. + .5)]); }`;
  const METAL_F = `uniform float uA, uDf; varying vec3 vO, vN, vE, vC; varying vec4 vL; varying vec2 vM; ${FIN}${ENV}${GRAIN}
#ifdef NEAR
uniform vec3 uPl[NEAR]; uniform vec3 uPc[NEAR];
vec4 plates(vec3 p, vec3 R) {
  float best = 1e3; vec4 o = vec4(0.); if (abs(R.y) < .02) return o;
  for (int i = 0; i < NEAR; i++) { float t = ((R.y > 0. ? uPl[i].x - uPl[i].z : uPl[i].x) - p.y) / R.y; if (t < .006 || t > best) continue; vec2 q = p.xz + R.xz * t; float d = length(q) / uPl[i].y; if (d > 1.) continue; best = t; float l = smoothstep(.25, 1., d); float a = texture(uGr, vec3(q * 3.1, float(i) * .21)).x; o = vec4(uPc[i] * (R.y > 0. ? .055 + .30 * l * l : .10 + .75 * l * l) * (.45 + 1.1 * a), smoothstep(1., .985, d)); }
  return o;
}
#endif
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(vE - vO), N = normalize(vN); if (!gl_FrontFacing) N = -N; 
#ifdef MILL   // a wall cut by a mill: fine marks all along it, none across
  float wl = step(abs(N.y), .5) * step(vL.w, .65); vec4 g = grain(vO * uDf * mix(vec3(1.), vec3(.05, 1.6, .05), wl)); g.yzw = mix(g.yzw, vec3(0., g.z, 0.), wl); g.x *= 1. - .6 * wl;
#else
  vec4 g = grain(vO * uDf);
#endif
  N = normalize(N + g.yzw * mix(.036, .012, vL.w) * uDet); float r = (1. - vL.w) * (1. + .5 * g.x); r = clamp(r * r * 1.6 + .02, .02, 1.);
  vec4 pl = vec4(0.);
#ifdef NEAR
  pl = plates(vO, reflect(-V, N)); pl.a *= step(.5, vM.x);
#endif
  vec3 c = shade(vC * (1. + .10 * g.x), vM.x, r, N, V, vL.x, vL.y, vL.z, pl.rgb, pl.a); c *= min(vM.y, 1.); c += vC * max(vM.y - 1., 0.) * (.10 + pow(1. - max(dot(N, V), 0.), 2.)); gl_FragColor = fin(c, 1.);
}`;
  const none = () => ({ value: new Float32Array(16).fill(1) });
  // (uS: how much of a set its own materials leave out while it fades; 1 while the mask below does it for them)
const share = set => { const d = set.group.userData; if (!d.set) { d.set = set; set.uS = { value: 1 }; } return d.set === set ? set.uS : set.uA; };
  const uni = (set, more) => Object.assign({ uA: share(set), uRoom: set.uRoom || (set.uRoom = none()), }, U, more);
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: v, fragmentShader: f, defines: o.defines || {}, side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; return m; };
  // one mesh of a model file. o: { s, c (LK.geo's), fine (its grain), plates: [[y, r, thick], ...], tint: [[r, g, b], ...], def }
  const metal = (set, o = {}) => (soft => mat(set, METAL_V, o.frag || METAL_F, Object.assign({ uS: { value: o.s || 1 }, uC: { value: V3(o.c || [0, 0, 0]) }, uDf: { value: o.fine || 60 } }, o.plates ? { uPl: { value: o.plates.map(V3) }, uPc: { value: o.tint.map(V3) } } : {}, o.uni), { side: o.side, defines: Object.assign(o.plates ? { NEAR: o.plates.length } : {}, soft ? { DISSOLVE: 1 } : {}, o.def) }));
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    return mesh;
  }
  // A set that comes or goes is not blended: a part of the picture's points is its own (grid, how many: its uA). A surface that leaves
  // points out itself (DISSOLVE) hides nothing behind it, and with two sets at once a Quest 3 needed 15 to 22 ms a frame. So a mask
  // goes first, a depth right before the eye at every point that is not the set's, and its plain materials are skipped there; then
  // the other set's points, and at the end the mask is wiped to the far end. For that second what is real hides nothing at the wiped
  // points. A third set at once (never in the story) leaves its points out itself
  const FD = { m: null, on: [], n: 0 };
  function maskMake() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    FD.m = [0, 1, 2].map(i => {
      const m = new THREE.ShaderMaterial({ uniforms: { uLo: { value: 0 }, uK: { value: V3([0, 0, 0]) } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', colorWrite: false, depthFunc: THREE.AlwaysDepth,
        fragmentShader: `uniform float uLo; uniform vec3 uK; ${GRID} void main() { float k = grid(gl_FragCoord.xy) < uLo ? uK.x : uK.y; if (k < 0.) discard; gl_FragDepth = k; gl_FragColor = vec4(0.); }` });
      const q = new THREE.Mesh(g, m), G = new THREE.Group(); q.frustumCulled = false; G.add(q); G.renderOrder = [-30, -28, -26][i]; G.visible = false; G.name = 'fade mask'; GL.scene.add(G); return { G, u: m.uniforms };
    });
  }
  const mask = (i, lo, below, above) => { const q = FD.m[i]; q.G.visible = true; q.u.uLo.value = lo; q.u.uK.value.set(below, above, 0); };
  // (on: not where the page's lens finishes the picture: it reads the depths for its blur, and a computer has the time)
  function fades(on) {
    if (!FD.m) { if (!GL.scene) return; maskMake(); }
    for (const q of FD.m) q.G.visible = false; let n = 0, A = null, B = null, any = false;
    for (const k in GL.sets) { const s = GL.sets[k]; if (s.swap && s.group.visible) { const a = s.uA.value; if (a < .995) any = true; if (n === 0) A = s; else if (n === 1) B = s; n++; } }
    const one = on && any && n < 3;
    if (one) {
      const a = A.uA.value; if (!B) { mask(0, a, -1, 0); mask(2, a, -1, 1); }
      else { const lo = Math.max(a, 1 - B.uA.value); mask(0, a, -1, 0); mask(1, lo, 0, 1); mask(2, lo, 1, -1); }
    }
    if (BACK.group) BACK.group.renderOrder = one && B ? -40 : 0;   // (behind everything: first while the mask forgets how far away the first set was)
    for (const k in GL.sets) { const s = GL.sets[k], a = s.uA.value, m = one && !!s.swap, soft = !m && a < .995; if (s.uS) s.uS.value = m ? 1 : a; s.group.renderOrder = !m ? 0 : s === A ? -29 : s === B ? -27 : 0; if (s.swap && s.soft !== soft) { s.soft = soft; for (const x of s.swap) x[0].material = soft ? x[2] : x[1]; }
      const less = m && !!B && a < .8; if (s.swap && s.less !== less) { s.less = less; for (const x of s.swap) { const g = x[0].geometry, d = g.userData; if (d.full) if (d.less < d.full) g.setDrawRange(less ? d.full : 0, less ? d.less : d.full); } } }
  }

  // ============================================================= the files ==
  const F = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function need(...names) {
    let ok = true;
    for (const n of names) {
      if (!F[n]) { const f = F[n] = {}; fetch(pkgUrl('data/' + n + '.bin')).then(r => { if (!r.ok) throw new Error(n + '.bin: HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, new DataView(b).getUint32(4, true)))); f.at = 8 + new DataView(b).getUint32(4, true); f.buf = b; }).catch(e => { f.err = e; }); }
      if (F[n].err) { const e = F[n].err; delete F[n]; throw e; }
      if (!F[n].buf) ok = false;
    }
    return ok;
  }
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  // pictures packed in a file (WebP): decoded while the story loads, then textures. o: { srgb: a colour, else numbers; data: no smaller copies }
  const PT = {};
  function pics(n, list) {
    let ok = true;
    for (const [k, o] of list) {
      const id = n + '/' + k; let p = PT[id];
      if (!p) { p = PT[id] = {}; createImageBitmap(new Blob([array(n, k)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; p.t = t; }).catch(e => { p.err = e; }); }
      if (p.err) { const e = p.err; delete PT[id]; throw e; }
      if (!p.t) ok = false;
    }
    return ok;
  }
  const pic = (n, k) => PT[n + '/' + k].t;
  // The same surface in about a third of its triangles, for the second a scene changes into another and both are drawn: corners that
  // lie in one small box and look the same way become one of them. Its list stands behind the full one, so nothing has to be sent then
  function lite(p, nr, ix) {
    const nv = p.length / 4, nt = ix.length / 3; let e = 0, c = 0; for (let i = 0; i < ix.length; i += 3 * Math.max(1, nt >> 9)) { const a = 4 * ix[i], b = 4 * ix[i + 1]; e += Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]); c++; }
    const h = 1 / (2.1 * e / c), size = 1 << Math.ceil(Math.log2(nv * 2)), key = new Int32Array(size), at = new Int32Array(size).fill(-1), rep = new Uint32Array(nv);
    for (let i = 0; i < nv; i++) {
      const j = 4 * i, x = Math.floor((p[j] + 32768) * h), y = Math.floor((p[j + 1] + 32768) * h), z = Math.floor((p[j + 2] + 32768) * h), ax = Math.abs(nr[j]), ay = Math.abs(nr[j + 1]), az = Math.abs(nr[j + 2]), f = ax > ay && ax > az ? (nr[j] > 0 ? 0 : 1) : ay > az ? (nr[j + 1] > 0 ? 2 : 3) : nr[j + 2] > 0 ? 4 : 5;
      const q = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(f, 2654435761)) | 0; let s = (q ^ (q >>> 15)) & (size - 1); while (at[s] >= 0 && key[s] !== q) s = (s + 1) & (size - 1);
      if (at[s] < 0) { at[s] = i; key[s] = q; } rep[i] = at[s];
    }
    const o = new ix.constructor(ix.length); let n = 0; for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], d = rep[ix[i + 2]]; if (a !== b && b !== d && d !== a) { o[n++] = a; o[n++] = b; o[n++] = d; } }
    if (n > .7 * ix.length) return ix;   // (thin rods hardly get lighter)
    const all = new ix.constructor(ix.length + n); all.set(ix); all.set(o.subarray(0, n), ix.length); return all;
  }
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true));
    const L = f.lite || (f.lite = {}), ix = L[k] || (L[k] = lite(g.attributes.aP.array, g.attributes.aN.array, new (m.big ? Uint32Array : Uint16Array)(f.buf, f.at + m.ix, m.i)));
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, m.i); g.userData = { s: m.s, c: m.c, full: m.i, less: ix.length - m.i || m.i }; return g;
  }
  // a copied shape: its corners, normals and colours, and the copies' places
  function copyGeo(shape, o) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(shape.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(shape.n), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(shape.c), 3)); g.setIndex(shape.i);
    for (const [k, w] of [['iP', 3], ['iD', 3], ['iS', 2], ['iL', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(o[k], w)); g.instanceCount = o.iP.length / 3; return g;
  }
  // a turned shape: rows of [r, z], sides round; bump(k, sides, row) a factor on r; colour a row
  function turned(rows, sides, col, bump) {
    const p = [], n = [], c = [], i = [], w = sides + 1;
    rows.forEach(([r, z], j) => {
      const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], tr = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tr, tz) || 1, q = rgb(Array.isArray(col) ? col[j] : col);
      for (let k = 0; k < w; k++) { const t = k / sides * Math.PI * 2, s = bump ? bump(k % sides, sides, j) : 1; p.push(r * s * Math.cos(t), r * s * Math.sin(t), z); n.push(tz / l * Math.cos(t), tz / l * Math.sin(t), -tr / l); c.push(...q); if (j && k < sides) { const x = (j - 1) * w + k, y = x + w; i.push(x, x + 1, y, x + 1, y + 1, y); } }
    });
    return { p, n, c, i };
  }

  // the dive from one scale into the next: the set grows (z 0 to 1) or shrinks (0 to -1) while the point P of it comes to the middle
  // (big: how much, less in a headset, where nothing may come up to the head)
  const zoom = (set, z, P, big = 5) => { if (typeof XR !== 'undefined' && XR.on) big = Math.min(big, 2.2); const g = set.group, k = Math.exp(z * Math.log(big)), m = 1 - Math.min(Math.abs(z), 1), c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), x = P[0] * (m - k), y = P[1] * (m - k), w = P[2] * (m - k); g.scale.setScalar(k); g.position.set(c * x + n * w, y, c * w - n * x); };

  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { fades(!o.linear); U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; U.uDim.value = 1; }
  return { U, rgb, lin, zoom, need, file: n => F[n].head, array, pics, pic, geo, metal, copyGeo, turned, show, mat, uni, frame, GLSL: { FIN, ENV, EYE, GRAIN, FADE: ' bool gone(float a) { return a < .995 && 1. - grid(gl_FragCoord.xy) >= a * 1.05; } ' }, V3, drop() { GR.dispose(); for (const k in F) delete F[k]; for (const k in PT) { if (PT[k].t) { PT[k].t.dispose(); if (PT[k].t.image && PT[k].t.image.close) PT[k].t.image.close(); } delete PT[k]; } } };
})();

// What stands behind: on a page and in VR a dark room, a little light low behind the thing; in AR (your own room behind it) nothing
const BACK = { on: null, warm: { value: 0 }, want: 0, make(scene) {
  const g = new THREE.SphereGeometry(60, 32, 24), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({}, LK.U, { uWarm: BACK.warm }),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uWarm; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() { vec3 d = normalize(vD); float h = d.y * .5 + .5; vec3 c = mix(vec3(.0030, .0042, .0088), vec3(.0040, .0052, .0100), smoothstep(.15, .60, h)) * (1. - .75 * smoothstep(.60, 1., h)); c += mix(vec3(.0050, .0085, .0185), vec3(.020, .011, .005), uWarm) * exp(-pow((h - .47) * (h < .47 ? 2.4 : 5.5), 2.)); if (uFin < .5) c += env(d, .13, 1.) * .016;   // (the lamps of the room, far out of focus: on a page only)
  c += (grid(gl_FragCoord.xy) - .5) * .0012; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(g, m); s.renderOrder = -100; s.frustumCulled = false; const G = BACK.group = new THREE.Group(); G.add(s); scene.add(G); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; BACK.warm.value = BACK.want; BACK.want = 0; } };

// The page's lens: what a camera adds to the picture, on a page only. The scene is drawn linear into a target of our own;
// then what is out of focus is blurred, bright things glow a little, and the film curve, a vignette and a fine grain
// finish it. Nothing of it is needed to read the picture; a headset draws none of it, and whatever fails the frame is
// drawn straight (LENS.draw says false).
//   LENS.draw(renderer, scene, camera, focus, t)   true: it drew the frame
//   LENS.soft   0 to 1: how far neighbouring points are mixed (while a set comes or goes, a part of the points its own)
//   LENS.step   3 all, 2 a lighter blur, 1 glow and grade only, 0 off; LENS.auto: steps down by itself where frames are slow
//   LENS.warm(renderer)   compiles one program a call, true while there are more; LENS.dispose()
const LENS = (() => {
  const T = { ok: true, w: 0, h: 0, rt: null, half: null, blur: null, glow: [], ps: null, sc: null, cam: null, tri: null, i: 0 }, SZ = new THREE.Vector2();
  const L = { step: 3, auto: true, cap: 2.6e6, soft: 0, aperture: 1, glow: 1, grade: 1, why: '', slow: 0, last: 0, n: 0 };
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const HEAD = `varying vec2 vUv; uniform sampler2D uPic, uDep, uB, uG, uH; uniform vec4 uPx, uLens; uniform vec2 uNF; uniform float uT, uGlow, uOn, uSoft, uNear;
float dist(vec2 u) { float d = texture2D(uDep, u).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
float coc(float z) { float c = uLens.x * (z - uLens.y) / max(z, .02); if (c < 0.) c *= uNear; return clamp(sign(c) * max(abs(c) - uLens.w, 0.), -uLens.z, uLens.z); }   // (px of the half picture; behind the focus above 0)
vec4 at(sampler2D s, vec2 u) { ivec2 z = textureSize(s, 0); return texelFetch(s, clamp(ivec2(u * vec2(z)), ivec2(0), z - 1), 0); }   // (one point as it is: between a sharp and a blurred one lies neither)
vec3 ok(vec3 c) { return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 24.) : vec3(0.); }
`;
  const FS = {
    // half size: colour, and how far out of focus: the nearest of four, so that a near thing's edge keeps its blur
    half: HEAD + `void main() { vec2 o = uPx.zw * (.5 + .6 * uSoft); vec3 c = vec3(0.); float w = 0.; vec4 z; for (int i = 0; i < 4; i++) z[i] = coc(dist(vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.))); float k = min(min(z.x, z.y), min(z.z, z.w));
  // (its colour is that thing's alone: a grain passing before a bright seed spread the seed's light as if that were near)
  for (int i = 0; i < 4; i++) { vec3 q = ok(texture2D(uPic, vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb); float a = (1. - .98 * smoothstep(.3, 1.5, z[i] - k)) / (1. + max(q.r, max(q.g, q.b))); c += q * a; w += a; } gl_FragColor = vec4(c / w, k); }`,
    // the blur: places on a spiral, turned differently at each point (the last pass smooths that over its neighbours: thin lines had a ragged rim); a place counts where its own blur reaches this pixel (what is behind never spreads over what is sharp)
    blur: HEAD + `uniform float uN; void main() { vec4 m = at(uPic, vUv); float own = abs(m.a), W = 1. / (1. + max(m.r, max(m.g, m.b))), an = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = m.rgb * W; float near = 0.;
  for (int i = 1; i < 44; i++) { if (float(i) >= uN) break; float r = sqrt(float(i) / uN), t = float(i) * 2.39996 + an; vec4 q = at(uPic, vUv + vec2(cos(t), sin(t)) * r * uLens.z * uPx.zw); float R = r * uLens.z, reach = q.a > m.a ? min(abs(q.a), max(own, .5)) : abs(q.a), w = smoothstep(R - 1., R + 1., reach); if (q.a < m.a - 1.) w *= smoothstep(.2, 1.2, abs(q.a)); float t2 = w / (1. + max(q.r, max(q.g, q.b))); c += q.rgb * t2; W += t2; if (q.a < 0.) near = max(near, w * min(-q.a / 3., 1.)); }
  gl_FragColor = vec4(c / W, near); }`,
    down: HEAD + `uniform float uFirst; void main() { vec2 o = uPx.zw; vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 13; i++) { vec2 d = i < 9 ? vec2(float(i % 3) - 1., float(i / 3) - 1.) * 2. : vec2(i % 2 == 0 ? -1. : 1., i < 11 ? -1. : 1.); float k = i < 9 ? (i == 4 ? .125 : (i % 2 == 0 ? .03125 : .0625)) : .125; vec3 q = ok(texture2D(uPic, vUv + d * o).rgb); if (uFirst > .5) { float l = max(q.r, max(q.g, q.b)); q *= smoothstep(.55, 1.8, l) / (1. + .25 * l); } c += q * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`,
    up: HEAD + `void main() { vec2 o = uPx.zw; vec3 c = texture2D(uPic, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); c += texture2D(uPic, vUv + s * o).rgb + texture2D(uPic, vUv + vec2(s.x * (i < 2 ? 1. : 0.), s.y * (i < 2 ? 0. : 1.)) * o * 1.).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(uB, vUv).rgb, 1.); }`,
    end: HEAD + `void main() { vec4 s = texture2D(uPic, vUv); vec3 c = ok(s.rgb); float a = s.a; if (uSoft > .01) { vec2 o = uPx.zw * .75; c = mix(c, (ok(texture2D(uPic, vUv + o).rgb) + ok(texture2D(uPic, vUv - o).rgb) + ok(texture2D(uPic, vUv + vec2(o.x, -o.y)).rgb) + ok(texture2D(uPic, vUv + vec2(-o.x, o.y)).rgb)) * .25, uSoft); } if (uOn > .5) {
    // (how far this very point is out of focus, and its neighbours: beside a sharp edge before it the sharp picture stays, with its smooth rim; and the blur is taken from what is blurred, never from the sharp thing beside it, which left a halo round every leaf)
    vec2 o = 1. / vec2(textureSize(uB, 0)), e = 1. / vec2(textureSize(uPic, 0)); float me = coc(dist(vUv)), own = smoothstep(.35, 1.4, abs(me)); for (int i = 1; i < 5; i++) { vec2 d = i < 3 ? vec2(float(i) * 2. - 3., 0.) : vec2(0., float(i) * 2. - 7.); float z = coc(dist(vUv + d * e)); if (z < me) own = min(own, smoothstep(.35, 1.4, abs(z))); }
    vec4 b = vec4(0.); float W = 0.; for (int i = 0; i < 9; i++) { float q = float(i) * .7854 + .39; vec2 u = vUv + (i == 8 ? vec2(0.) : vec2(cos(q), sin(q)) * o * 1.45); vec4 t = texture2D(uB, u); float k = (i == 8 ? .16 : .105) * (.015 + max(smoothstep(.2, 1.2, abs(at(uH, u).a)), t.a)); b.rgb += t.rgb * k; W += k; b.a += t.a * (i == 8 ? .16 : .105); }
    c = mix(c, b.rgb / W, max(own, b.a)); }
  c += texture2D(uG, vUv).rgb * uGlow; vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.12, .62, dot(q, q) * 1.35);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(c, c * vec3(.985, 1., 1.03), (1. - l) * .8);
  float n = fract(sin(dot(floor(gl_FragCoord.xy) + mod(floor(uT * 24.), 97.) * vec2(3.7, 9.1), vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018 * (.4 + .6 * (1. - l)) , 1.); }`,
  };
  const V4 = () => ({ value: new THREE.Vector4() });
  function programs() {
    if (T.ps) return; T.ps = {}; T.U = { uPic: { value: null }, uDep: { value: null }, uB: { value: null }, uG: { value: null }, uH: { value: null }, uPx: V4(), uLens: V4(), uNF: { value: new THREE.Vector2() }, uT: { value: 0 }, uGlow: { value: 0 }, uOn: { value: 0 }, uSoft: { value: 0 }, uNear: { value: 1 }, uN: { value: 32 }, uFirst: { value: 0 } };
    for (const k in FS) T.ps[k] = new THREE.ShaderMaterial({ uniforms: T.U, vertexShader: VS, fragmentShader: FS[k], depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); T.tri = new THREE.Mesh(g, T.ps.end); T.tri.frustumCulled = false; T.sc = new THREE.Scene(); T.sc.add(T.tri); T.cam = new THREE.Camera();
  }
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; };
  function sizes(r) {
    r.getDrawingBufferSize(SZ); let w = SZ.x, h = SZ.y; const k = L.scale(SZ); w = Math.max(2, Math.round(w * k)); h = Math.max(2, Math.round(h * k)); if (T.rt && T.w === w && T.h === h) return; drop(); T.w = w; T.h = h;
    T.rt = target(w, h, { depthBuffer: true, samples: 4 }); T.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); T.half = target(w >> 1, h >> 1); T.blur = target(w >> 1, h >> 1); T.glow = []; for (let i = 0; i < 5; i++) T.glow.push([target(w >> (i + 1), h >> (i + 1)), target(w >> (i + 1), h >> (i + 1))]);
  }
  // the picture the scene is drawn into is at most L.cap pixels: its share of the screen's height (the balls' size in points)
  L.near = 1;   // (how much of the blur what stands before the focus gets)
  L.scale = s => Math.min(1, Math.sqrt(L.cap / Math.max(1, s.x * s.y)));
  function drop() { for (const t of [T.rt, T.half, T.blur, ...T.glow.flat()]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } T.rt = T.half = T.blur = null; T.glow = []; T.w = 0; }
  function pass(r, k, to, pic, b) { const U = T.U, i = pic.image || {}; U.uPic.value = pic; U.uB.value = b || null; const w = i.width || T.w, h = i.height || T.h; U.uPx.value.set(w, h, 1 / w, 1 / h); T.tri.material = T.ps[k]; r.setRenderTarget(to); r.render(T.sc, T.cam); }
  // frames slower than 24 ms for a second and a half: a step lower; never up again by itself
  function pace(now) { const d = now - L.last; L.last = now; if (!L.auto || d <= 0 || d > 400) return; L.n++; if (L.n < 90) return; L.slow = L.slow * .96 + (d > 24 ? 1 : 0) * .04; if (L.slow > .8 && L.step > 1) { L.step--; L.slow = 0; L.n = 0; } }
  L.draw = (r, scene, cam, focus, t) => {
    if (!T.ok || !L.step) return false;
    try {
      pace(performance.now()); programs(); sizes(r); const U = T.U, was = r.getRenderTarget(), H = T.h >> 1, blur = L.step > 1 && L.aperture > .01;
      r.setRenderTarget(T.rt); r.render(scene, cam);
      U.uNear.value = L.near; U.uDep.value = T.rt.depthTexture; U.uNF.value.set(cam.near, cam.far); U.uT.value = t % 1000; U.uLens.value.set(H * .030 * L.aperture, focus, Math.min(15, H * .030), .35);
      if (blur) { pass(r, 'half', T.half, T.rt.texture); U.uN.value = L.step > 2 ? 44 : 22; pass(r, 'blur', T.blur, T.half.texture); }
      U.uFirst.value = 1; T.glow.forEach((g, i) => { pass(r, 'down', g[0], i ? T.glow[i - 1][0].texture : T.rt.texture); U.uFirst.value = 0; });
      for (let i = T.glow.length - 2; i >= 0; i--) pass(r, 'up', T.glow[i][1], i === T.glow.length - 2 ? T.glow[i + 1][0].texture : T.glow[i + 1][1].texture, T.glow[i][0].texture);
      U.uG.value = T.glow[0][1].texture; U.uGlow.value = .085 * L.glow; U.uOn.value = blur ? 1 : 0; U.uH.value = blur ? T.half.texture : null; U.uSoft.value = L.soft; pass(r, 'end', was, T.rt.texture, blur ? T.blur.texture : null); r.setRenderTarget(was); return true;
    } catch (e) { T.ok = false; L.why = String(e && e.message || e); console.error(e); r.setRenderTarget(null); return false; }
  };
  L.warm = r => { programs(); const ks = Object.keys(T.ps); if (T.i >= ks.length) return false; T.tri.material = T.ps[ks[T.i++]]; try { r.compile(T.sc, T.cam); } catch (e) { return false; } return true; };
  L.dispose = () => { drop(); if (T.ps) for (const k in T.ps) T.ps[k].dispose(); if (T.tri) T.tri.geometry.dispose(); T.ps = null; T.i = 0; };
  return L;
})();

// The refrigerator (data/fridge.bin, src/models/fridge.py): an open dilution refrigerator hanging from its flange, six plates, each colder
// than the one above, the coax lines from plate to plate, and at the very bottom the chip in its copper holder.
//   fridge_lit   which plate is picked out (0 the flange to 5 the coldest; the others stay darker)      fridge_dim  how much darker (0 to 1)
//   fridge_pulse seconds the microwave pulses have been running down the lines to the chip (0: none)
//   fridge_zoom  the dive into the chip (0 to 1)
SETS.fridge = function (K) {
  if (!LK.need('fridge')) return null; const { clamp } = K, set = K.newSet('fridge'), H = LK.file('fridge'), G = LK.geo('fridge', 'fridge'), PL = H.plates, C = H.chip, room = set.uRoom = { value: new Float32Array(16).fill(1) };
  const gold = [1.0, .695, .285], tint = [[.84, .845, .85], [.93, .91, .87], gold, gold, gold, gold], body = LK.show(set, new THREE.Mesh(G), LK.metal(set, { s: G.userData.s, c: G.userData.c, fine: 14, plates: PL, tint })); body.name = 'refrigerator';
  // the pulses: short sparks of light on their way down the lines, small and close together, a little lead between one line and the next
  const L = H.lines, NP = 7, pg = new THREE.BufferGeometry(), a = new Float32Array(3 * L.length * NP), b = new Float32Array(2 * L.length * NP), q = QMATH.rng(8); L.forEach((p, i) => { const o = q(); for (let k = 0; k < NP; k++) { const j = i * NP + k; a.set([p[0], 0, p[1]], 3 * j); b.set([o * 1.4 + (i % 3) * .05, k / NP], 2 * j); } });
  pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(b, 2)); const UP = { uPu: { value: 0 }, uY: { value: new THREE.Vector2(PL[0][0], PL[5][0]) } };
  const sparks = LK.show(set, new THREE.Points(pg), () => { const m = LK.mat(set, `attribute vec2 aS; uniform float uHalf, uPu, uA; uniform vec2 uY; varying vec4 vC; void main() { float t = fract((uPu - aS.x) / 1.6), on = step(aS.x, uPu), s = t * 1.12 - .016 * aS.y - .02; vec3 p = position; p.y = mix(uY.x, uY.y, s); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float hd = 1. - aS.y; gl_PointSize = clamp(.021 * (.45 + .55 * hd) * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 1.5, 90.); vC = vec4(vec3(1., .62, .28) * .8, .8) * uA * on * hd * hd * step(0., s) * step(s, 1.); }`,
    'varying vec4 vC; uniform float uFin; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1. || vC.a <= 0.) discard; vec3 c = vC.rgb * (exp(-d * d * 9.) * 1.6 + .25 * (1. - d)) + vec3(1.) * vC.a * .8 * exp(-d * d * 40.); gl_FragColor = vec4(uFin > .5 ? min(c, vec3(1.)) : c * 2., 0.); }', UP); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); sparks.name = 'pulses'; sparks.renderOrder = 5;
  const py = i => PL[i][0], pl = i => [PL[i][1] * .86, PL[i][0] + .02, PL[i][1] * .5];
  return Object.assign(set, {
    params: { fridge_a: 0, fridge_lit: -1, fridge_dim: 0, fridge_pulse: 0, fridge_zoom: 0 }, lens: .8,
    update(S) {
      const lit = S.fridge_lit, dm = S.fridge_dim; for (let i = 0; i < 9; i++) { const near = clamp(1 - Math.abs(lit - Math.min(i, 5)), 0, 1); room.value[i] = i === 6 ? 1 - .45 * dm : 1 - .82 * dm * (1 - near) + .28 * dm * near; }
      LK.zoom(set, S.fridge_zoom, C, 22); UP.uPu.value = S.fridge_pulse; sparks.visible = S.fridge_pulse > 0;
    },
    anchors: Object.fromEntries([['p0', pl(0)], ['p1', pl(1)], ['p2', pl(2)], ['p3', pl(3)], ['p4', pl(4)], ['p5', pl(5)], ['chip', [C[0], C[1], C[2]]], ['chipL', [C[0] + .10, C[1] + .10, C[2] + .05]], ['middle', [0, 0, 0]]]),
    cam: { default: [-24, 6, 5.2, 0, .06, 0], low: [-32, -16, 3.0, 0, -.25, 0], top: [-18, 14, 3.6, 0, .85, 0], k50: [-20, 9, 2.0, 0, py(1), 0], k4: [-26, 9, 1.9, 0, py(2), 0], still: [-30, 9, 1.7, 0, py(3), 0], cp: [-34, 8, 1.55, 0, py(4), 0], mxc: [-30, 6, 1.45, 0, py(5) - .06, 0], holder: [-22, 3, 1.05, 0, C[1] + .08, 0], chip: [-6, 3, .62, 0, 0, 0], shaft: [-24, 38, 2.6, 0, .2, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['k4', '4 kelvin'], ['mxc', 'The coldest plate'], ['holder', 'The chip'], ['low', 'From below']] }, { key: 'pulse', label: 'Pulses', options: [['off', 'Off'], ['on', 'On']] }],
    explore(c) { return { fridge_lit: -1, fridge_dim: 0, fridge_zoom: 0 }; },
    api: () => ({ plates: PL }),
  });
};
SETS.fridge.prep = () => LK.need('fridge');

// The map: a sheet of midnight-blue paper, two panels high and four wide, with an example network stitched on it: a knot a gene, a gold
// thread a link inside a neighborhood, a pale blue one a link between two. It folds the way a road map does, right half over left, the
// half once more, top over bottom. Folded in half and in half again, panels side by side get addresses that differ in one digit, and
// so do the first and the last column: rolled up, the sheet closes, and its eight panels are the corners of a cube.
//   map_f1, map_f2, map_f3  the three folds (0 to 1)      map_roll  the sheet rolls up into a tube      map_ball  its knots gather at the cube's corners
//   map_up   from lying on a slant to upright              map_num   how many digits of the addresses are printed (0 to 3)
//   map_mark a crease lights up (1, 2, 3)                  map_walk  seconds the two walkers have been out (0: none)
//   map_gap  the folded packet opens a little and turns see-through: eight neighborhoods, one above the other
//   map_fan  one knot after another shows all its pairs (seconds, 0: none)      map_in, map_out  how bright the threads inside, between are
const MAP_W = .62, MAP_R = .175, MAP_COL = [0, 1, 3, 2];   // (the columns' first two digits, from the left: 00, 01, 11, 10)
SETS.map = function (K) {
  const { clamp, lerp } = K, set = K.newSet('map'), A = QW.net(QW.DEFAULT), net = QMATH.network(QW.DEFAULT), n = net.n, W = MAP_W, code = A.code, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const colOf = c => MAP_COL.indexOf(c >> 1), rowOf = c => c & 1, r = QMATH.rng(5);
  // ---------------------------------------------- where the knots stand ----
  // on the sheet: linked ones near each other, each a little towards the panels it has threads to, none on top of another
  const P = new Float32Array(2 * n), own = Array.from({ length: 8 }, () => []); for (let i = 0; i < n; i++) own[code[i]].push(i);
  const pull = new Float32Array(2 * n); for (let i = 0; i < n; i++) for (let e = net.off[i]; e < net.off[i + 1]; e++) { const j = net.adj[e]; if (code[j] !== code[i]) { let dx = colOf(code[j]) - colOf(code[i]), dy = rowOf(code[j]) - rowOf(code[i]); const l = Math.hypot(dx, dy); if (l < 1.5) { pull[2 * i] += dx / l / net.deg[i]; pull[2 * i + 1] += dy / l / net.deg[i]; } } }
  for (const g of own) {
    g.forEach((i, k) => { const a = k * 2.39996, q = .19 * Math.sqrt((k + .5) / g.length); P[2 * i] = q * Math.cos(a) + (r() - .5) * .05; P[2 * i + 1] = q * Math.sin(a) + (r() - .5) * .05; });
    for (let it = 0; it < 90; it++) {
      const h = 1 - it / 90; for (const i of g) {
        let fx = pull[2 * i] * .0030 - P[2 * i] * .0045, fy = pull[2 * i + 1] * .0030 - P[2 * i + 1] * .0045;
        for (let e = net.off[i]; e < net.off[i + 1]; e++) { const j = net.adj[e]; if (code[j] === code[i]) { fx += (P[2 * j] - P[2 * i]) * .0006; fy += (P[2 * j + 1] - P[2 * i + 1]) * .0006; } }
        for (const j of g) if (j !== i) { const dx = P[2 * i] - P[2 * j], dy = P[2 * i + 1] - P[2 * j + 1], d = Math.hypot(dx, dy) + 1e-6; if (d < .062) { const f = (.062 - d) * .40 / d; fx += dx * f; fy += dy * f; } }
        P[2 * i] = clamp(P[2 * i] + fx * (.4 + .6 * h), -.262, .262); P[2 * i + 1] = clamp(P[2 * i + 1] + fy * (.4 + .6 * h), -.262, .262);
      }
    }
  }
  // in the ball at a cube's corner: spread evenly over it
  const B = new Float32Array(3 * n); own.forEach((g, c) => { const o = QW.corner(c); g.forEach((i, k) => { const y = 1 - 2 * (k + .5) / g.length, q = Math.sqrt(1 - y * y), a = k * 2.39996 + c; B.set([o[0] + MAP_R * q * Math.cos(a), o[1] + MAP_R * y, o[2] + MAP_R * q * Math.sin(a)], 3 * i); }); });
  const GT = new Float32Array(4 * n * 2); for (let i = 0; i < n; i++) { GT.set([code[i], P[2 * i], P[2 * i + 1], r()], 4 * i); GT.set([B[3 * i], B[3 * i + 1], B[3 * i + 2], net.deg[i]], 4 * (n + i)); }
  const gtex = new THREE.DataTexture(GT, n, 2, THREE.RGBAFormat, THREE.FloatType); gtex.needsUpdate = true;
  // the height of the printed contour lines: how closely the knots stand. A picture of the sheet, 512 x 256
  const TW = 512, TH = 256, den = new Float32Array(TW * TH); for (let i = 0; i < n; i++) { const x = (colOf(code[i]) + .5 + P[2 * i] / W) / 4 * TW, y = (rowOf(code[i]) + .5 + P[2 * i + 1] / W) / 2 * TH, R = 30; for (let v = Math.max(0, Math.floor(y - R)); v < Math.min(TH, y + R); v++) for (let u = Math.max(0, Math.floor(x - R)); u < Math.min(TW, x + R); u++) { const d = ((u + .5 - x) ** 2 + (v + .5 - y) ** 2) / (R * R); if (d < 1) den[v * TW + u] += (1 - d) * (1 - d) * (1 - d); } }
  const dp = new Uint8Array(4 * TW * TH); for (let i = 0; i < TW * TH; i++) { const v = Math.min(255, den[i] * 30); dp[4 * i] = Math.floor(v); dp[4 * i + 1] = Math.floor((v % 1) * 255); dp[4 * i + 3] = 255; } const dq = new Uint16Array(4 * TW * TH), half = v => THREE.DataUtils.toHalfFloat(v); for (let i = 0; i < TW * TH; i++) dq[4 * i] = half(den[i]);
  const dtex = new THREE.DataTexture(dq, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType); dtex.magFilter = dtex.minFilter = THREE.LinearFilter; dtex.needsUpdate = true;
  // the printed addresses: 8 x 3 digits
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 1024, 512); cx.textBaseline = 'middle'; cx.textAlign = 'center'; cx.font = '700 48px B612, "DejaVu Sans", Arial, sans-serif';
  const print = () => { cx.fillStyle = '#000'; cx.fillRect(0, 0, 1024, 512); for (let c = 0; c < 8; c++) { const s = QW.bits(c); for (let d = 0; d < 3; d++) { cx.fillStyle = ['#f00', '#0f0', '#00f'][d]; cx.fillText(s[d], colOf(c) * 256 + 40 + d * 36, rowOf(c) ? 36 : 512 - 36); } } };
  const ntex = new THREE.CanvasTexture(cv); ntex.colorSpace = THREE.NoColorSpace; ntex.generateMipmaps = true; ntex.minFilter = THREE.LinearMipmapLinearFilter; ntex.anisotropy = 4; print(); if (document.fonts && document.fonts.load) document.fonts.load('700 48px B612').then(() => { print(); ntex.needsUpdate = true; }).catch(() => {});

  // ------------------------------------------------ the sheet's hinges ----
  const pan = Array.from({ length: 8 }, () => new THREE.Matrix4()), col = Array.from({ length: 4 }, () => new THREE.Matrix4()), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), v1 = LK.V3([0, 0, 0]), mid = LK.V3([0, 0, 0]);
  const tr = (m, x, y, z) => m.multiply(m1.makeTranslation(x, y, z));
  function pose(f1, f2, f3, roll, up, gap) {
    const DZ = .016 + .165 * sm(gap);
    f1 = sm(f1); f2 = sm(f2); f3 = sm(f3); const H = Math.PI / 2 * sm(roll), am = Math.PI * f1 - H, al = Math.PI * f2 - H, ar = -Math.PI * f2 - H;
    col[1].identity(); col[0].identity(); tr(col[0], -W, 0, 0).multiply(m1.makeRotationY(al)); tr(col[0], W, 0, 0); col[2].makeRotationY(-am); col[3].copy(col[2]); tr(col[3], W, 0, 0).multiply(m1.makeRotationY(-ar)); tr(col[3], -W, 0, 0);
    const lay = [3 * DZ * f2, 0, DZ * f1, DZ * (f1 + f2)]; mid.set(0, 0, 0);
    for (let c = 0; c < 8; c++) {
      const k = colOf(c), w = rowOf(c), M = pan[c]; M.identity(); if (w && f3 > 0) { tr(M, 0, 0, 3.5 * DZ).multiply(m1.makeRotationX(Math.PI * f3)); tr(M, 0, 0, -3.5 * DZ); }
      tr(M, 0, 0, lay[k]).multiply(col[k]); tr(M, (k - 1.5) * W, (w - .5) * W, 0); v1.setFromMatrixPosition(M); mid.addScaledVector(v1, 1 / 8);
    }
    // the whole of it, its middle in the middle: on a slant, then upright and turned so that the panels look out to the cube's corners
    m2.makeRotationX(-(1 - sm(up)) * (.86 + .56 * sm(gap))).multiply(m1.makeRotationY(-Math.PI / 4 * sm(roll))); tr(m2, -mid.x, -mid.y, -mid.z); for (let c = 0; c < 8; c++) pan[c].premultiply(m2);
  }
  pose(0, 0, 0, 0, 0, 0);
  const U = { uPan: { value: pan }, uG: { value: gtex }, uDen: { value: dtex }, uNum: { value: ntex }, uBall: { value: 0 }, uLift: { value: 1 }, uIn: { value: 1 }, uOut: { value: 1 }, uW: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uDig: { value: 0 }, uMk: { value: LK.V3([0, 0, 0]) }, uFanT: { value: 0 }, uFanA: { value: 0 }, uGhost: { value: 0 }, uFold: { value: 0 } };
  const GP = `uniform mat4 uPan[8]; uniform highp sampler2D uG; uniform float uBall, uLift;
float gb(vec4 a) { float e = clamp((uBall - .20) * 1.5 - .18 * a.w, 0., 1.); return e * e * (3. - 2. * e); }
vec3 gc(int i, out vec3 nr) { vec4 a = texelFetch(uG, ivec2(i, 0), 0); int k = int(a.x + .5); nr = uPan[k][2].xyz; vec3 c = .62 * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.); return mix(uPan[k][3].xyz, c, gb(a)); }
vec3 gp(int i, float h, out vec3 nr, out float e, out vec3 c) { vec4 a = texelFetch(uG, ivec2(i, 0), 0), b = texelFetch(uG, ivec2(i, 1), 0); int k = int(a.x + .5); mat4 M = uPan[k]; e = gb(a); c = .62 * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.);
  vec3 p = (M * vec4(a.yz, h, 1.)).xyz; vec3 q = b.xyz - c; float s = sin(.7 * (1. - e)), o = cos(.7 * (1. - e)); q.xz = mat2(o, s, -s, o) * q.xz; nr = normalize(mix(M[2].xyz, q / ${MAP_R}, e)); return mix(p, c + q, e) + nr * .10 * e * (1. - e); }
`;
  const WALK = `uniform vec4 uW[2];
vec3 walkers(vec3 p) { vec3 a = p - uW[0].xyz, b = p - uW[1].xyz; return vec3(1., .42, .12) * uW[0].w * exp(-dot(a, a) * 520.) + vec3(.16, .62, 1.) * uW[1].w * exp(-dot(b, b) * 520.); }
`;
  // ------------------------------------------------------------- the paper ----
  const SEG = 26, NX = 4 * SEG, NY = 2 * SEG, uv = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const q = (v, m) => { const f = v / SEG, c = Math.floor(f), t = f - c, s = t < .5 ? 2 * t * t * (2 - 2 * t) * 1 : 1 - 2 * (1 - t) * (1 - t) * 2 * t; return Math.min(m, c + lerp(t, s, .85)); }; uv.push(q(i, 4), q(j, 2)); }   // (closer together at the creases)
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2)); sg.setIndex(ix); sg.setDrawRange(0, ix.length);
  const PAPER_V = `attribute vec2 aUv; uniform mat4 uPan[8]; varying vec3 vO, vN, vE; varying vec2 vU; ${LK.GLSL.EYE}
int code(int k, int r) { return (k == 0 ? 0 : k == 1 ? 2 : k == 2 ? 6 : 4) + r; }
void main() { vU = aUv; const float B = .030; float cx = floor(aUv.x + .5), cy = floor(aUv.y + .5), wx = clamp((aUv.x - cx) / B * .5 + .5, 0., 1.), wy = clamp((aUv.y - cy) / B * .5 + .5, 0., 1.); int k0 = int(clamp(cx - 1., 0., 3.)), k1 = int(clamp(cx, 0., 3.)), r0 = int(clamp(cy - 1., 0., 1.)), r1 = int(clamp(cy, 0., 1.));
  vec3 p = vec3(0.), n = vec3(0.); for (int i = 0; i < 4; i++) { int k = (i & 1) == 0 ? k0 : k1, r = i < 2 ? r0 : r1; float w = ((i & 1) == 0 ? 1. - wx : wx) * (i < 2 ? 1. - wy : wy); if (w <= 0.) continue; mat4 M = uPan[code(k, r)]; vec2 l = (aUv - vec2(float(k) + .5, float(r) + .5)) * ${W}; p += w * (M * vec4(l, 0., 1.)).xyz; n += w * M[2].xyz; }
  vO = p; vN = n; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
  const PAPER_F = `uniform float uA, uDig, uGhost, uBall, uFold; uniform vec3 uMk; uniform sampler2D uDen, uNum; varying vec3 vO, vN, vE; varying vec2 vU; ${LK.GLSL.FIN}${LK.GLSL.ENV}${LK.GLSL.GRAIN}${WALK}
float ln(float d, float w, float f) { return 1. - smoothstep(w - f, w + f, abs(d)); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 p = vU * ${W}; vec3 V = normalize(vE - vO), N = normalize(vN); bool back = !gl_FrontFacing; if (back) N = -N; vec4 g = grain(vec3(p * 26., back ? 3. : 0.)), fb = texture(uGr, vec3(p.x * 10. + .5 * g.x, p.y * 120., .3)) , fc = texture(uGr, vec3(p.x * 105. + .3 * g.y, p.y * 12. + .5 * g.x, .7)); float fib = (fb.x - .5) + (fc.x - .5);
  // it wears away from its creases outwards when its knots leave it, a glowing edge
  float ed = 0.;
#ifdef OPEN
  if (uBall > 0.) { vec2 q = abs(fract(vU) - .5) * 2.; float k = 1. - max(q.x, q.y) * .75 - .25 * length(q) + .22 * fib + .10 * g.x, z = uBall * 3.6 - .15; if (k < z) discard; ed = exp(-(k - z) * 26.); }
#endif
  float w = fwidth(p.x) + fwidth(p.y), lod = clamp(.0016 / max(w, 1e-5), 0., 1.); vec3 alb = vec3(.0062, .0098, .0300) * (1. + .70 * fib + .30 * g.x); float m = 0., r = .70;
  // creases: worn a little paler, each a shallow groove
  vec2 cr = vec2(min(abs(vU.x - 1.), min(abs(vU.x - 2.), abs(vU.x - 3.))), abs(vU.y - 1.)) * ${W}, cw = exp(-cr * cr * 9e4) * uFold; alb = mix(alb, vec3(.075, .10, .19) * (1. + fib), .55 * max(cw.x, cw.y) * (.6 + .8 * fb.y)); N = normalize(N + vec3(0., 0., 0.) + (g.yzw * .25 + (fb.yzw - .5) * .9) * .08);
  if (!back) {
    float d = texture2D(uDen, vec2(vU.x / 4., vU.y / 2.)).r, h = d / .55, fw = fwidth(h) + 1e-4, cl = abs(fract(h + .5) - .5) / fw, deep = mod(floor(h + .5), 4.) < .5 ? 1. : .45; alb = mix(alb, vec3(.085, .135, .30), (1. - smoothstep(.35, 1.25, cl)) * step(.4, h) * deep * .55 * lod); alb *= mix(1., .72, smoothstep(.3, 3.2, d));
    // gold foil: a frame, a fine net of lines, the printed addresses
    vec2 e = min(p, vec2(${(4 * W).toFixed(3)}, ${(2 * W).toFixed(3)}) - p); float f = .6 * w, edg = min(e.x, e.y), go = max(ln(edg - .022, .0011, f), ln(edg - .0275, .0004, f) * .8); vec2 gq = abs(fract(vU * 4. + .5) - .5) / 4. * ${W}; float inx = step(.0275, edg); go = max(go, inx * max(ln(gq.x, .00022, f), ln(gq.y, .00022, f)) * .40 * lod);
    vec3 t = texture2D(uNum, vec2(vU.x / 4., vU.y / 2.)).rgb, on = clamp(vec3(uDig, uDig - 1., uDig - 2.), 0., 1.); go = max(go, dot(smoothstep(vec3(.35), vec3(.65), t), on)); m = go * .62; alb = mix(alb, vec3(.95, .62, .24), go); r = mix(r, .30 + .12 * abs(g.x), go);
  }
  if (back) {   // the map's cover: a gold frame on every panel, and in its middle a compass rose
    vec2 q = (fract(vU) - .5) * ${W}, a = abs(q); float f = .6 * w, ed2 = ${W} * .5 - max(a.x, a.y), go = max(ln(ed2 - .030, .0010, f), ln(ed2 - .036, .0004, f) * .8), l = length(q); if (l < .15) {
      go = max(go, max(ln(l - .135, .0010, f), ln(l - .128, .0004, f) * .8)); bool sw = a.y > a.x; vec2 k = sw ? a.yx : a, I = vec2(.0277, .0115), T = vec2(.116, 0.), D = vec2(.052); go = max(go, ln(min(min(seg(k, T, I), seg(k, D, I)), min(seg(k, vec2(0.), T), seg(k, vec2(0.), D))), .0006, f));
      float t1 = I.x * (k.y - 0.) - I.y * (k.x - 0.), t2 = (T.x - I.x) * (k.y - I.y) - (T.y - I.y) * (k.x - I.x), t3 = (D.x - I.x) * (k.y - I.y) - (D.y - I.y) * (k.x - I.x); bool hf = (q.x * q.y > 0.) != sw; if (hf) go = max(go, max((1. - smoothstep(-f * .03, f * .03, t1)) * (1. - smoothstep(-f * .09, f * .09, t2)), 0.)); else go = max(go, smoothstep(-f * .03, f * .03, t1) * smoothstep(-f * .045, f * .045, t3)); }
    m = go * .62; alb = mix(alb, vec3(.95, .62, .24), go); r = mix(r, .30 + .12 * abs(g.x), go);
  }
  float ao = back ? 1. : mix(1., .55, smoothstep(0., 3.5, texture2D(uDen, vec2(vU.x / 4., vU.y / 2.)).r)); vec3 c = shade(alb, m, r, N, V, ao, ao, 1., vec3(0.), 0.);
  c += alb * walkers(vO) * 16. + ed * vec3(1.6, .62, .16) * smoothstep(0., .035, uBall); float mk = uMk.x * exp(-pow((vU.x - 2.) * 46., 2.)) + uMk.y * (exp(-pow((vU.x - 1.) * 46., 2.)) + exp(-pow((vU.x - 3.) * 46., 2.))) + uMk.z * exp(-pow((vU.y - 1.) * 46., 2.)); c += mk * vec3(1.25, .62, .20);
  
#ifdef OPEN
  gl_FragColor = fin(c, mix(1., max(.46, smoothstep(.2, .6, m)), uGhost));
#else
  gl_FragColor = fin(c, 1.);
#endif
}`;
  const [paper, open] = [0, 1].map(o => { const m = LK.show(set, new THREE.Mesh(sg), soft => LK.mat(set, PAPER_V, PAPER_F, Object.assign({}, U), { side: THREE.DoubleSide, cover: !!o, defines: Object.assign(o ? { OPEN: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o ? 'paper, open' : 'paper'; return m; });
  // ----------------------------------------------------------- the threads ----
  const inner = [], outer = []; for (let e = 0; e < net.m; e++) { const a = net.edges[2 * e], b = net.edges[2 * e + 1]; (code[a] === code[b] ? inner : outer).push(a, b, r(), code[a] === code[b] ? 0 : QW.folds(code[a], code[b])); }
  // the fans: one knot of each neighborhood in turn, each fan far from the one before (more of them, faster, came as a flicker)
  const FANS = 8, FAN_S = 5.77, fanOf = [0, 6, 1, 7, 2, 4, 3, 5].map(c => { const o = own[c]; let best = o[0], bd = Infinity; for (const i of o) { const d = Math.abs(Math.hypot(P[2 * i], P[2 * i + 1]) - .16 * W); if (d < bd) { bd = d; best = i; } } return best; });
  const THREAD_V = `attribute vec3 position; attribute vec4 iE; uniform float uHalf, uT, uWd, uFanA; varying vec3 vO, vE, vS, vT, vLt; varying vec4 vX; varying vec2 vG; ${LK.GLSL.EYE}${LK.GLSL.ENV}${GP}
void main() {
  float t = position.x, e0, e1, h = .0040 + .010 * iE.z * uLift; vec3 n0, n1, c0, c1;
#ifdef FAN
  int A = int(uFanA + .5), B = int(iE.y + .5);
#else
  int A = int(iE.x + .5), B = int(iE.y + .5);
#endif
  vec3 a = gp(A, .004, n0, e0, c0), b = gp(B, .004, n1, e1, c1), n = normalize(n0 + n1 + 1e-4), d = b - a; float L = length(d), e = min(e0, e1);
#ifdef FAN
  float k = .16 + .10 * iE.z;
#elif defined(OUT)
  vec3 m0, m1, C0 = gc(A, m0), C1 = gc(B, m1); float D = length(C1 - C0), z2 = fract(iE.z * 17.31), up = (D < .7 ? .010 + .016 * iE.z : D < 1. ? .055 + .014 * iE.z : (.24 + .020 * iE.z) * D) * uLift * (1. - e), bun = mix(.955, .72, e), j0 = (z2 - .5) * mix(.034, .05, e);
  vec3 sd = normalize(cross(normalize(C1 - C0 + 1e-5), n)) * j0, g0 = mix(a, mix(C0, C1, mix(.30, .36, e)), bun) + n0 * up + sd, g1 = mix(b, mix(C1, C0, mix(.30, .36, e)), bun) + n1 * up + sd; float k = 0.;
#else
  float k = mix(h / max(L, .02), .0, e);
#endif
#ifdef OUT
  #define WAY(q) (a * (1. - (q)) * (1. - (q)) * (1. - (q)) + g0 * 3. * (q) * (1. - (q)) * (1. - (q)) + g1 * 3. * (q) * (q) * (1. - (q)) + b * (q) * (q) * (q))
#else
  #define WAY(q) (a + d * (q) + n * L * k * 4. * (q) * (1. - (q)))
#endif
  vec3 p = WAY(t), p1 = WAY(t + .02);
#ifndef OUT
#ifndef FAN
  if (e > 0.) { float R = ${MAP_R} * (.86 + .20 * iE.z); vec3 q = p - c0, q1 = p1 - c0; float l = length(q) + 1e-5, l1 = length(q1) + 1e-5; p = c0 + q / l * mix(l, R, e * .92 * (1. - pow(abs(2. * t - 1.), 6.))); p1 = c0 + q1 / l1 * mix(l1, R, e * .92 * (1. - pow(abs(2. * t - .96), 6.))); }
#endif
#endif
  vE = eyeOf(modelViewMatrix); vec4 mv = modelViewMatrix * vec4(p, 1.); vec3 T = normalize(p1 - p), S = normalize(cross(T, vE - p)); float sc = length(modelViewMatrix[0].xyz), px = -mv.z / (uHalf * projectionMatrix[1][1] * sc), w = uWd * (.8 + .4 * iE.z), ww = max(w, px * .80);
  vO = p + S * position.y * ww; vS = S; vT = T; vX = vec4(position.y, w / ww, t * L, t); vG = vec2(w / px, fract(iE.z * 53.7 + iE.x * .37)); vLt = vec3(0.);
#ifndef FAN
  { vec3 V = normalize(vE - p), F = normalize(cross(S, T)); if (dot(F, V) < 0.) F = -F; vLt = max(shade(HUE, 1., mix(.62, .20, smoothstep(1.2, 4., vG.x)), F, V, .85, .8, 1., vec3(0.), 0.), HUE * .075); }
#endif
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vO, 1.);
}`;
  const HAZE = '.18', THREAD_F = `uniform float uA, uIn, uOut, uFanT; varying vec3 vO, vE, vS, vT, vLt; varying vec4 vX; varying vec2 vG; ${LK.GLSL.FIN}${LK.GLSL.ENV}${WALK}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
#ifdef FAN
  float fr = uFanT, on = smoothstep(0., .14, fr) * (1. - smoothstep(.70, 1., fr)); float lit = on * uA * vX.y * smoothstep(fr * 1.9, fr * 1.9 - .3, vX.w); gl_FragColor = vec4(vec3(1., .62, .26) * .30 * lit, 0.);
#ifdef DEEP
  if (lit < .06) discard;
#endif
#else
#ifdef OUT
  float dm = uOut;
#else
  float dm = uIn;
#endif
  vec3 c = vLt, gl = walkers(vO); if (vG.x > 2.6) { vec3 V = normalize(vE - vO), F = normalize(cross(vS, vT)); if (dot(F, V) < 0.) F = -F; float x = clamp(vX.x, -1., 1.) * smoothstep(2.6, 4.2, vG.x), tw = sin(vX.z * 420. + x * 1.5), near = clamp(vG.x * .5 - 1.3, 0., 1.); vec3 N = normalize(vS * x + F * sqrt(max(1. - x * x, 0.)) + vT * tw * .42 * near); c = max(shade(HUE, 1., mix(.62, .20, smoothstep(1.2, 4., vG.x)), N, V, .85 - .15 * tw * near, .8, 1., vec3(0.), 0.), HUE * .075); }
  c += HUE * gl * 3.2;
  // finer than a pixel, a thread covers a part of it (alpha to coverage), so far away the threads are a haze, not a black mat; each its own share of the steps, and as they fade in or out they come and go one by one
  float al = mix(${HAZE}, 1., vX.y) * mix(dm, 1., clamp((gl.x + gl.z) * 2., 0., 1.)); if (al < .018 + .06 * vG.y) discard; gl_FragColor = fin(c, clamp(al + (vG.y - .5) * min(.25, al) * step(al, .9), 0., 1.));
#endif
}`;
  const strand = (arr, seg, def, wd, name) => {
    const g = new THREE.InstancedBufferGeometry(), q = [], ii = []; for (let i = 0; i <= seg; i++) q.push(i / seg, -1, 0, i / seg, 1, 0); for (let i = 0; i < seg; i++) { const a = 2 * i; ii.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setAttribute('iE', new THREE.InstancedBufferAttribute(new Float32Array(arr), 4)); g.setIndex(ii); g.instanceCount = arr.length / 4;
    const m = LK.show(set, new THREE.Mesh(g), soft => { const M = LK.mat(set, THREAD_V.replace('attribute vec3 position; ', ''), THREAD_F, Object.assign({ uWd: { value: wd } }, U), { side: THREE.DoubleSide, cover: !def.FAN, defines: Object.assign({ HUE: def.OUT ? 'vec3(.30, .52, .88)' : 'vec3(1., .68, .28)' }, def, soft && !def.FAN ? { DISSOLVE: 1 } : {}) }); if (def.FAN) { M.transparent = true; M.depthWrite = false; M.blending = THREE.CustomBlending; M.blendSrc = THREE.OneFactor; M.blendDst = THREE.OneFactor; } return M; }); m.name = name; return m;
  };
  const tIn = strand(inner, 6, {}, .00125, 'threads inside'), tOut = strand(outer, 20, { OUT: 1 }, .00062, 'threads between'), all = []; for (let i = 0; i < n; i++) all.push(0, i, r(), 0); const fan = strand(all, 16, { FAN: 1 }, .0011, 'pairs'); fan.renderOrder = 5;
  // on the page the lens goes by depth, and light leaves none: past the map's edge the threads came out blurred like the dark behind. So their depth is drawn after them
  const fanM = LK.mat(set, THREAD_V.replace('attribute vec3 position; ', ''), THREAD_F, Object.assign({ uWd: { value: .0011 } }, U), { side: THREE.DoubleSide, defines: { FAN: 1, DEEP: 1, HUE: 'vec3(1.)' } }), fanD = new THREE.Mesh(fan.geometry, fanM); fanM.transparent = true; fanM.colorWrite = false; fanD.renderOrder = 6; fanD.frustumCulled = false; fanD.visible = false; fanD.name = 'pairs, depth'; set.group.add(fanD);
  // ------------------------------------------------------------- the knots ----
  const kg = new THREE.BufferGeometry(), ki = new Float32Array(3 * n); for (let i = 0; i < n; i++) ki.set([i, net.deg[i], r()], 3 * i); kg.setAttribute('position', new THREE.BufferAttribute(ki, 3)); kg.setDrawRange(0, n);
  const KNOT_V = `uniform float uHalf; varying vec3 vO, vE; varying vec2 vS; ${LK.GLSL.EYE}${GP}
void main() { vec3 nr, c; float e, R = (.0062 + .00016 * position.y) * mix(.46, 1., clamp((uLift - .15) / .85, 0., 1.)); vec3 p = gp(int(position.x + .5), R * .8, nr, e, c); vO = p; vE = eyeOf(modelViewMatrix); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float px = 2. * R * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.6, 700.); gl_PointSize = s + 1.6; vS = vec2(s + 1.6, R); }`;
  const KNOT_F = `uniform mat4 modelViewMatrix; uniform float uA; varying vec3 vO, vE; varying vec2 vS; ${LK.GLSL.FIN}${LK.GLSL.ENV}${WALK}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec2 q = gl_PointCoord * 2. - 1.; q.y = -q.y; float a = clamp(vS.x * .5 * (1. - length(q)), 0., 1.); if (a < .02) discard; q *= vS.x / (vS.x - 1.); vec3 N = normalize(transpose(mat3(modelViewMatrix)) * vec3(q, sqrt(max(1. - dot(q, q), 0.)))), V = normalize(vE - vO);
  vec3 c = shade(vec3(.70, .66, .60), 0., .12, N, V, .75 + .25 * N.y, .8, 1., vec3(0.), 0.) + vec3(.10, .05, .09) * pow(1. - max(dot(N, V), 0.), 2.); c += walkers(vO) * 1.8; gl_FragColor = fin(c, a);
}`;
  const knots = new THREE.Points(kg, LK.mat(set, KNOT_V, KNOT_F, Object.assign({}, U), { cover: true })); knots.frustumCulled = false; knots.name = 'knots'; set.group.add(knots);
  // ----------------------------------------------------------- the walkers ----
  // two real walks on the network, a step every half second, each along a thread picked by lot
  const STEP = .5, NS = 160, walk = seed => { const q = QMATH.rng(seed), o = [Math.floor(q() * n)]; while (o.length < NS) { const i = o[o.length - 1]; o.push(net.adj[net.off[i] + Math.floor(q() * (net.off[i + 1] - net.off[i]))]); } return o; }, routes = [walk(40), walk(77)], TR = 100;
  const q0 = LK.V3([0, 0, 0]), q1 = LK.V3([0, 0, 0]), nz = LK.V3([0, 0, 0]), c0 = LK.V3([0, 0, 0]), c1 = LK.V3([0, 0, 0]), g0 = LK.V3([0, 0, 0]), g1 = LK.V3([0, 0, 0]); const spot = (i, o) => { o.set(P[2 * i], P[2 * i + 1], .010).applyMatrix4(pan[code[i]]); return o; };
  function on(w, t, o) { const s = clamp(t / STEP, 0, NS - 1.01), k = Math.floor(s), f = sm((s - k) * 1.15), a = routes[w][k], b = routes[w][k + 1]; spot(a, q0); spot(b, q1); const A = code[a], B = code[b], m = pan[A].elements, l = q0.distanceTo(q1); nz.set(m[8], m[9], m[10]);
    if (A === B) return o.copy(q0).lerp(q1, f).addScaledVector(nz, l * .03 * 4 * f * (1 - f));
    c0.setFromMatrixPosition(pan[A]); c1.setFromMatrixPosition(pan[B]); const D = c0.distanceTo(c1), up = D < .7 ? .026 : D < 1 ? .07 : .26 * D, g = 1 - f; g0.copy(c0).lerp(c1, .30).lerp(q0, .045).addScaledVector(nz, up); const e = pan[B].elements; g1.copy(c1).lerp(c0, .30).lerp(q1, .045); g1.x += e[8] * up; g1.y += e[9] * up; g1.z += e[10] * up;
    return o.set(0, 0, 0).addScaledVector(q0, g * g * g).addScaledVector(g0, 3 * f * g * g).addScaledVector(g1, 3 * f * f * g).addScaledVector(q1, f * f * f); }
  const lg = new THREE.BufferGeometry(), lp = new Float32Array(3 * 2 * TR), lw = new Float32Array(2 * 2 * TR); for (let i = 0; i < 2 * TR; i++) { lw[2 * i] = 1 - (i % TR) / TR; lw[2 * i + 1] = i < TR ? 0 : 1; } lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage)); lg.setAttribute('aW', new THREE.BufferAttribute(lw, 2)); lg.setDrawRange(0, 2 * TR);
  const lights = LK.show(set, new THREE.Points(lg), () => { const m = LK.mat(set, `attribute vec2 aW; uniform float uHalf, uA; uniform vec4 uW[2]; varying vec4 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float hd = step(.999, aW.x), R = mix(.019 * aW.x, .058, hd); gl_PointSize = clamp(2. * R * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 1.5, 400.); vC = vec4(aW.y < .5 ? vec3(1., .42, .10) : vec3(.14, .58, 1.), hd); vC.rgb *= uA * (aW.y < .5 ? uW[0].w : uW[1].w) * mix(.36 * aW.x * aW.x, 1.15, hd); }`,
    'varying vec4 vC; uniform float uFin; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; float k = mix(1. - smoothstep(.2, 1., d), exp(-d * d * 7.) * .9 + (1. - smoothstep(.24, .34, d)) * 2.2, vC.a); vec3 c = vC.rgb * k + vC.a * vec3(1.6) * (1. - smoothstep(.10, .30, d)) * step(.01, vC.r + vC.b); gl_FragColor = vec4(uFin > .5 ? min(c, vec3(1.)) : c * 2.2, 0.); }', U); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); lights.renderOrder = 6; lights.name = 'walkers';
  const wp = LK.V3([0, 0, 0]);
  // how many of the steps that could be taken stay inside a neighborhood
  const stay = inner.length / 4 / net.m;
  return Object.assign(set, {
    params: { map_a: 0, map_f1: 0, map_f2: 0, map_f3: 0, map_roll: 0, map_ball: 0, map_up: 0, map_num: 0, map_mark: 0, map_gap: 0, map_walk: 0, map_fan: 0, map_in: 1, map_out: 1, map_walkA: 1 }, stay, lens: 1,
    update(S) {
      pose(S.map_f1, S.map_f2, S.map_f3, S.map_roll, S.map_up, S.map_gap); const gap = sm(S.map_gap); U.uGhost.value = gap; U.uBall.value = S.map_ball; const fo = Math.max(S.map_f1, S.map_f2 * .98); U.uLift.value = 1 - (.85 - .45 * gap) * sm(fo * 1.4 - .4); U.uFold.value = Math.min(1, set.creased || 0) > 0 || fo > 0 || S.map_num > 0 ? 1 : 0; U.uIn.value = S.map_in; U.uOut.value = S.map_out * Math.max(1 - sm(S.map_f1 * 3.2 - 2.1), .55 * gap); U.uDig.value = S.map_num; const mk = S.map_mark; U.uMk.value.set(clamp(1 - Math.abs(mk - 1), 0, 1), clamp(1 - Math.abs(mk - 2), 0, 1), clamp(1 - Math.abs(mk - 3), 0, 1)); const fk = S.map_fan * FANS / FAN_S, fi = Math.min(FANS - 1, Math.floor(fk)); U.uFanA.value = fanOf[fi]; U.uFanT.value = clamp(fk - fi, 0, 1); fan.visible = S.map_fan > 0; fanD.visible = fan.visible && fanM.uniforms.uFin.value < .5; const op = S.map_ball > 0 || gap > 0; paper.visible = !op; open.visible = op && S.map_ball < .999;
      const t = S.map_walk, w = t > 0 ? S.map_walkA * Math.min(1, t * 2) : 0; lights.visible = w > .002; for (let i = 0; i < 2; i++) { if (w > .002) { for (let k = 0; k < TR; k++) { on(i, Math.max(0, t - k * .016), wp); wp.toArray(lp, 3 * (i * TR + k)); if (!k) U.uW.value[i].set(wp.x, wp.y, wp.z, w); } } else U.uW.value[i].w = 0; } if (w > .002) lg.attributes.position.needsUpdate = true;
    },
    anchors: { middle: [0, .1, 0], left: [-.9, .3, 0], right: [.9, .3, 0], w0: () => { const v = U.uW.value[0]; return [v.x, v.y + .03, v.z]; }, w1: () => { const v = U.uW.value[1]; return [v.x, v.y + .03, v.z]; }, top: [0, .62, -.3] },
    cam: { default: [-8, 30, 3.25, 0, -.03, 0], near: [-52, 17, 1.9, -.40, 0, .05], close: [-22, 13, 1.1, -.50, .05, .10], fold: [-20, 26, 3.0, 0, 0, 0], packet: [-24, 26, 2.0, 0, 0, 0], tube: [-24, 14, 3.1, 0, 0, 0], cube: [-28, 16, 3.9, 0, 0, 0], over: [0, 56, 3.1, 0, -.05, 0], read: [-8, 38, 3.45, 0, -.05, 0], stack: [-30, 9, 2.75, 0, 0, 0], valley: [-20, 7, 1.45, -.2, .10, .2], bridge: [-34, 10, 1.1, .1, .10, .15], far: [34, 9, 1.5, .3, .10, .1], hills: [0, 7, 1.95, 0, .13, 0] },
    controls: [{ key: 'fold', label: 'Fold', options: [['0', 'Open'], ['1', 'Once'], ['2', 'Twice'], ['3', 'Three times'], ['roll', 'Rolled up'], ['ball', 'A cube']] }, { key: 'show', label: 'Threads', options: [['all', 'All'], ['in', 'Inside'], ['out', 'Between']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'Near'], ['over', 'From above']] }],
    explore(c) { const f = c.fold; return { map_f1: +(f > 0), map_f2: +(f > 1), map_f3: +(f > 2), map_roll: +(f === 'roll' || f === 'ball'), map_ball: +(f === 'ball'), map_up: +(f === 'roll' || f === 'ball'), map_num: 3, map_in: c.show === 'out' ? .12 : 1, map_out: c.show === 'in' ? .05 : 1 }; },
    api: () => ({ stay, inside: inner.length / 4, spot }),
  });
};

// The cube: eight neighborhoods as bulbs of glass, joined by tubes as wide as the traffic between them (the coarse operator A_c, QW),
// with a glowing gas inside. How bright a bulb glows is the chance to find the walker there; for the wave, the colour is its phase, and
// the light in a tube is the wave between its two ends. The sparks in the tubes run with the flow, forwards and back. Nothing is
// animated by hand: every moment is looked up in a table worked out from the network (sets/core.js).
//   cube_grow  the tubes grow out of the bulbs        cube_t  the walk's time     cube_wave  1 the wave, 0 no walker
//   cube_two   the ordinary walker's cube stands at the left, the wave's at the right (0 to 1)
//   cube_edge  only the ways across one fold glow gold (0 to 1)
//   cube_parts the cube comes apart into its ten largest bricks, small cubes in a row (0 to 1); cube_pick  the brick held up (1 to 10)
//   cube_sum   the cube rebuilt from its first bricks (0: as it is; 1 to 10)      cube_keep  only what the quick toolbox holds (0 to 1)
//   cube_src   0 the whole map's wave, 1 the six gates' (its time: gates played), cube_looks  how many times it was looked at
//   cube_small small, above the chip (0 to 1)
//   cube_row   the bricks come back out of the rebuilt cube into their row (0 to 1); cube_tell  the slow ones lose their light, the
//   quick ones flash up (0 to 1); cube_drop  the slow ones fall away (0 to 1)
const CUBE_R = .168, CUBE_NB = 10, CUBE_ROUNDS = 12;
SETS.cube = function (K) {
  const { clamp, lerp } = K, set = K.newSet('cube'), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, WAYS = QW.WAYS, R = CUBE_R;
  let A = null, key = '', T = {}, M0 = null, bricks = [], sums = []; const off = Array.from({ length: 28 }, () => 0);
  // everything that hangs on the network, the starting corner and the bricks taken out
  function choose(k, start, out) {
    const id = k + ':' + start + ':' + out.join(); if (id === key) return; key = id; A = QW.net(k); M0 = QW.of(A);
    const M = out.length ? QW.of(A, QMATH.order(A.c).filter(b => !out.includes(b))) : M0; set.M = M;
    T = { wave: QW.walk(M, start), hop: QW.hop(M0, start), kept: QW.walk(A.keep, start), gates: QW.rounds(A.trotter.odd, start, CUBE_ROUNDS) };
    bricks = QMATH.order(A.c).slice(0, CUBE_NB).map(b => ({ b, name: QMATH.name(b, 3, { sub: true }), M: QW.of(A, [b]), c: A.c.re[b] }));
    const ord = QMATH.order(A.c); sums = []; for (let j = 0; j <= 12; j++) sums.push(QW.of(A, ord.slice(0, j)));
  }
  // what each cube shows: a row a cube, 8 corners (chance, phase, colour, glow) and 28 ways (radius, flow, light, colour)
  const NC = 2 + CUBE_NB, TW = 36, D = new Float32Array(4 * TW * NC), tex = new THREE.DataTexture(D, TW, NC, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const at = Array.from({ length: NC }, () => new THREE.Vector4(0, 0, 0, 0)), U = { uD: { value: tex }, uAt: { value: at } }, wide = m => (m < .0016 ? 0 : .0065 + .245 * Math.pow(m, .92));
  const HEAD = `uniform highp sampler2D uD; uniform vec4 uAt[${NC}]; vec4 dat(float i, float k) { return texelFetch(uD, ivec2(int(i + .5), int(k + .5)), 0); }
vec3 corner(float c) { int k = int(c + .5); return ${QW.SIDE} * vec3((k & 4) != 0 ? 1. : -1., (k & 1) != 0 ? 1. : -1., (k & 2) != 0 ? 1. : -1.); }
vec3 tone(float f, float mode) {   // a phase's colour, round and round: blue, violet, rose, amber. Else 1 warm white, 2 gold, 3 blue, 4 ash
  if (mode > 3.5) return vec3(.20, .22, .26); if (mode > 2.5) return vec3(.05, .28, 1.); if (mode > 1.5) return vec3(1., .46, .07); if (mode > .5) return vec3(1., .46, .10);
  vec4 w = max(cos(f - vec4(0., 1.5708, 3.14159, 4.71239)), 0.); w *= w; return w.x * vec3(.0, .50, 1.) + w.y * vec3(.26, .06, 1.) + w.z * vec3(1., .03, .22) + w.w * vec3(1., .36, .01); }
`;
  // ------------------------------------------------------------ the bulbs ----
  const ball = (a, b) => { const g = new THREE.SphereGeometry(1, a, b); return g; }, inst = (g0, arr, w = 2) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); if (g0.attributes.uv) g.setAttribute('uv', g0.attributes.uv); g.setIndex(g0.index); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(arr), w)); g.instanceCount = arr.length / w; return g; };
  const cs = [], ms = []; for (let k = 0; k < NC; k++) for (let c = 0; c < 8; c++) (k < 2 ? cs : ms).push(c, k);
  const BULB_V = `attribute vec2 iC; uniform float uIn; ${HEAD}${LK.GLSL.EYE} varying vec3 vO, vN, vE, vC, vT; varying float vR, vI, vS;
void main() { vec4 a = uAt[int(iC.y + .5)], d = dat(iC.x, iC.y); float R = ${R}; vC = a.xyz + corner(iC.x) * a.w; vR = R * a.w * uIn; vN = normal; vO = vC + normal * vR; vE = eyeOf(modelViewMatrix); vT = tone(d.y, d.z); vI = d.x; vS = d.w; gl_Position = a.w <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.); }`;
  // the gas: how much of it a ray crosses, thicker in the middle and where the chance is higher; a small bright core
  const GAS_F = `uniform float uA; uniform highp sampler3D uGr; uniform float uT; varying vec3 vO, vN, vE, vC, vT; varying float vR, vI, vS; ${LK.GLSL.FIN}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vO - vE), o = (vE - vC) / vR; float b = dot(o, V), d2 = max(dot(o, o) - b * b, 0.), I = max(vI, 0.), L = sqrt(max(1. - d2, 0.)); vec3 q = o - V * b; float n = texture(uGr, q * .33 + vec3(0., uT * .015, uT * .011) + vC * .7).x;
  float q2 = sqrt(I), k = L * L * (.30 + .75 * n) * (.35 + .65 * L); vec3 c = vT * (k * q2 * (.04 + .95 * q2) + 2.6 * I * exp(-d2 * 6.)) + (vT * .5 + .5) * I * 1.6 * exp(-d2 * 22.); c = mix(vec3(.05, .07, .10) * .20 * L, c, smoothstep(0., .004, I)) + vS * vT * (.7 * L + 1.4 * exp(-d2 * 5.)); gl_FragColor = vec4(fin(c, 1.).rgb, 0.);
}`;
  const GLASS_F = `uniform float uA; varying vec3 vO, vN, vE, vT; varying float vI; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vE - vO), N = normalize(vN); float side = 1.; if (dot(N, V) < 0.) { N = -N; side = .45; }   // (the far wall, seen from inside; three.js turns gl_FrontFacing round for it)
  float nv = clamp(dot(N, V), 0., 1.), F = .045 + .955 * pow(1. - nv, 5.);
  float fw = length(fwidth(N)); vec3 e = env(normalize(reflect(-V, N) * 2.1 + vO * .75), clamp(.015 + fw * .7, 0., .6), 1.); e *= .12 + .88 * smoothstep(.12, .9, e.g); F = mix(F, .10, smoothstep(.25, 1.2, fw));   // (a rim finer than a pixel is its mean, not a row of dashes)
  vec3 c = e * F * side * (GL_K) + vec3(.075, .125, .175) * pow(1. - nv, 1.9) * side * GL_R + vT * vI * .5 * pow(1. - nv, 3.); float a = clamp(F * .9 + .30 * pow(1. - nv, 3.), 0., 1.) * side; gl_FragColor = vec4(fin(c, 1.).rgb, a);
}`;
  const GL_B = GLASS_F.replace('GL_K', '1.5').replace('GL_R', '.75');
  const lit = (m, src, dst) => { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = dst; return m; };
  const add = (name, g, v, f, uni, dst, order, side) => { const m = LK.show(set, new THREE.Mesh(g), () => { const M = LK.mat(set, v, f, Object.assign({}, U, uni), { side: side || THREE.FrontSide }); return dst ? lit(M, 0, dst) : M; }); m.name = name; m.renderOrder = order; return m; };
  const fine = inst(ball(40, 28), cs), rough = inst(ball(18, 12), ms), ADD = THREE.OneFactor, OVER = THREE.OneMinusSrcAlphaFactor;
  add('gas', fine, BULB_V, GAS_F, { uIn: { value: .955 } }, ADD, 1); add('small gas', rough, BULB_V, GAS_F, { uIn: { value: .955 } }, ADD, 1);
  add('bulbs, far side', fine, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 0, THREE.BackSide); add('bulbs', fine, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 4); add('small bulbs', rough, BULB_V, GL_B, { uIn: { value: 1 } }, OVER, 4);
  // ------------------------------------------------------------ the tubes ----
  const tubeGeo = (seg, sides) => { const p = [], n = [], ix = []; for (let j = 0; j <= seg; j++) for (let i = 0; i <= sides; i++) { const a = i / sides * 2 * Math.PI; p.push(Math.cos(a), Math.sin(a), j / seg); n.push(Math.cos(a), Math.sin(a), 0); } for (let j = 0; j < seg; j++) for (let i = 0; i < sides; i++) { const a = j * (sides + 1) + i, b = a + sides + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setIndex(ix); return g; };
  const wsB = [], wsS = []; for (let k = 0; k < NC; k++) WAYS.forEach(([a, b], w) => (k < 2 ? wsB : wsS).push(a, b, w, k));
  const TUBE_V = `attribute vec4 iC; uniform float uIn, uFl; ${HEAD}${LK.GLSL.EYE} varying vec3 vO, vN, vE, vT, vA, vX; varying float vR, vI, vS, vJ, vL, vW;
void main() {
  vec4 a = uAt[int(iC.w + .5)], d = dat(8. + iC.z, iC.w), pa = dat(iC.x, iC.w), pb = dat(iC.y, iC.w); vec3 A = corner(iC.x), B = corner(iC.y), X = normalize(B - A), Z = normalize(abs(X.y) < .9 ? cross(X, vec3(0., 1., 0.)) : cross(X, vec3(1., 0., 0.))), Y = cross(X, Z); float L = length(B - A), t = position.z, r = d.x * uIn;
  float s0 = (${R} - d.x * d.x / ${(2 * R).toFixed(3)} - .004) / L, s = mix(s0, 1. - s0, t), fl = uFl * .55 * d.x * (exp(-t * L / max(d.x, .001) * 1.1) + exp(-(1. - t) * L / max(d.x, .001) * 1.1)); r += fl; vec3 n = Z * position.x + Y * position.y; vO = a.xyz + (A + (B - A) * s + n * r) * a.w; vN = n; vA = a.xyz + A * a.w; vX = X; vR = r * a.w; vL = L * a.w; vW = ${R} * a.w;
  float ca = sqrt(max(pa.x, 0.)) * (1. - s), cb = sqrt(max(pb.x, 0.)) * s; vec2 w = vec2(cos(pa.y), sin(pa.y)) * ca + vec2(cos(pb.y), sin(pb.y)) * cb; float mode = max(pa.z, d.w); vT = tone(atan(w.y, w.x + 1e-6), mode); vI = mode > .5 && mode < 1.5 ? pow(ca + cb, 2.) : dot(w, w); vI = max(vI, 0.); vS = d.z; vJ = d.y; vE = eyeOf(modelViewMatrix); gl_Position = a.w <= .001 || d.x < .0008 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.);
}`;
  const CUT = 'if (min(distance(vO, vA), distance(vO, vA + vX * vL)) < vW) discard;', FLOW_F = `uniform float uA; varying vec3 vO, vN, vE, vT, vA, vX; varying float vR, vI, vS, vJ, vL, vW; ${LK.GLSL.FIN}
void main() {
  ${CUT}
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec3 V = normalize(vE - vO), N = normalize(vN), W = normalize(V - vX * dot(V, vX) + 1e-5); float k = clamp(dot(N, W), 0., 1.), z = dot(vO - vA, vX) / vL;
  float f = z * 7. - vJ * 26., g = abs(fract(f) - .5) * 2., sp = exp(-pow((1. - g) * 5.5, 2.)); vec3 c = vT * (vI * (1.2 * k * k + .12) * 1.5) + (vT * 1.3 + .12) * sp * pow(k, 3.) * min(vS, 1.5) * (.10 + 1.6 * sqrt(vI)); c += vT * max(vS - 2., 0.) * (.35 * k + .9 * pow(k, 6.)); gl_FragColor = vec4(fin(c, 1.).rgb, 0.);
}`;
  const tFine = inst(tubeGeo(18, 18), wsB, 4), tRough = inst(tubeGeo(3, 8), wsS, 4), GL_T = GLASS_F.replace('varying vec3 vO, vN, vE, vT;', 'varying vec3 vO, vN, vE, vT, vA, vX;').replace('GL_K', '1.6 * smoothstep(.005, .042, vR)').replace('GL_R', '1.').replace('varying float vI;', 'varying float vI, vR, vL, vW;').replace('void main() {', 'void main() { ' + CUT);
  add('flow', tFine, TUBE_V, FLOW_F, { uIn: { value: .86 }, uFl: { value: 0 } }, ADD, 1); add('small flow', tRough, TUBE_V, FLOW_F, { uIn: { value: .9 }, uFl: { value: 0 } }, ADD, 1); add('tubes, far side', tFine, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 1 } }, OVER, 0, THREE.BackSide); add('tubes', tFine, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 1 } }, OVER, 4); add('small tubes', tRough, TUBE_V, GL_T, { uIn: { value: 1 }, uFl: { value: 0 } }, OVER, 4);
  // the page's lens blurs by depth, and glass leaves none: said at the end, by the same shapes without a colour (not in a headset)
  const deep = [[fine, BULB_V, 0], [rough, BULB_V, 0], [tFine, TUBE_V, 1], [tRough, TUBE_V, 1]].map(([g, v, t]) => { const m = LK.show(set, new THREE.Mesh(g), () => { const M = LK.mat(set, v, (t ? 'varying vec3 vO, vA, vX; varying float vL, vW; ' : '') + 'uniform float uA; float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); } void main() { ' + (t ? CUT : '') + ' if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; gl_FragColor = vec4(0.); }', Object.assign({}, U, { uIn: { value: 1 }, uFl: { value: 1 } })); M.colorWrite = false; M.transparent = true; return M; }); m.renderOrder = 9; m.name = 'depths'; return m; });
  // ------------------------------------------------------------ the pearls ----
  // a thousand looks at the six gates' last moment, one after another: a pearl each, in the bulb of the corner that was found
  const NP = 1000, PR = .0142, end = QW.moment(); choose(QW.DEFAULT, QW.START, []); QW.at(T.gates, T.gates.n * T.gates.dt, end); const seen = QW.looks(end.p, NP, 9), cnt = new Array(8).fill(0), pos = new Float32Array(4 * NP), tint = new Float32Array(NP);
  const heap = (() => {   // places in a bulb, from the bottom up: each pearl is let fall at many spots and stays where it comes to lie lowest
    const o = [], q = QMATH.rng(3), S = R * .955 - PR, D2 = 4.04 * PR * PR, most = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map(c => seen.filter(x => x === c).length));
    while (o.length < most) { let bx = 0, by = 1e9, bz = 0; for (let t = 0; t < 70; t++) { const u = S * Math.sqrt(q()), a = q() * 6.28319, x = u * Math.cos(a), z = u * Math.sin(a); let y = -Math.sqrt(Math.max(0, S * S - u * u)); for (let i = 0; i < o.length && y < by; i++) { const h = (o[i][0] - x) ** 2 + (o[i][2] - z) ** 2; if (h < D2) y = Math.max(y, o[i][1] + Math.sqrt(D2 - h)); } if (y < by && x * x + y * y + z * z <= S * S * 1.001) { bx = x; by = y; bz = z; } } if (by > 1) by = 0; o.push([bx, by, bz]); } return o; })();
  for (let k = 0; k < NP; k++) { const c = seen[k], h = heap[Math.min(cnt[c]++, heap.length - 1)], o = QW.corner(c); pos.set([o[0] + h[0], o[1] + h[1], o[2] + h[2], k], 4 * k); tint[k] = QMATH.rng(k + 1)(); }
  const pg = new THREE.InstancedBufferGeometry(), pb = ball(14, 10); pg.setAttribute('position', pb.attributes.position); pg.setIndex(pb.index); pg.setAttribute('iP', new THREE.InstancedBufferAttribute(pos, 4)); pg.setAttribute('iT', new THREE.InstancedBufferAttribute(tint, 1)); pg.instanceCount = NP; const UP = { uLooks: { value: 0 } };
  const pearls = LK.show(set, new THREE.Mesh(pg), soft => LK.mat(set, `attribute vec4 iP; attribute float iT; uniform float uLooks; uniform vec4 uAt[${NC}]; varying vec3 vO, vN, vE; varying float vT, vH; ${LK.GLSL.EYE}
void main() { float g = clamp((uLooks - iP.w) / (iP.w < 4.5 ? .5 : 40.), 0., 1.); vec3 c = ${QW.SIDE} * sign(iP.xyz); float up = ${(R * .8).toFixed(3)}; vec3 p = iP.xyz; p.y = mix(c.y + up, iP.y, g * g); p.xz = mix(c.xz, iP.xz, smoothstep(0., .8, g)); vN = position; vO = uAt[1].xyz + (p + position * ${PR} * smoothstep(0., .12, g)) * uAt[1].w; vE = eyeOf(modelViewMatrix); vT = iT; vH = (iP.y - c.y) / ${R}; gl_Position = g <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(vO, 1.); }`,
  `uniform float uA; varying vec3 vO, vN, vE; varying float vT, vH; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(vE - vO); float nv = max(dot(N, V), 0.); vec3 c = shade(mix(vec3(.80, .74, .66), vec3(.74, .70, .76), vT), 0., .12, N, V, .62 + .38 * N.y, .8, .9, vec3(0.), 0.); c += vec3(.24, .10, .16) * pow(1. - nv, 2.) * .5 + (.5 + .5 * cos(6.2832 * (nv * 1.15 + vT * .35 + vec3(0., .33, .67)))) * .13 * (1. - nv * .75); gl_FragColor = fin(c, 1.); }`, Object.assign({}, U, UP), { defines: soft ? { DISSOLVE: 1 } : {} })); pearls.name = 'pearls';
  // ---------------------------------------------------------------- a frame ----
  const mo = QW.moment(), mh = QW.moment(), put = (k, i, a, b, c, d) => { const o = 4 * (k * TW + i); D[o] = a; D[o + 1] = b; D[o + 2] = c; D[o + 3] = d; }, mv = new Float32Array(28), sg = new Float32Array(28), seenAs = p => p > 0 ? Math.min(1, 1.6 * p * Math.sqrt(p)) : 0, one = WAYS.map(([a, b]) => QW.folds(a, b) === 1), row = i => { const a = (i % 5 - 2) * .155; return [Math.sin(a) * 4.05, -.74 - .62 * Math.floor(i / 5), Math.cos(a) * 4.05 - 3.42]; };   // (two rows of five)
  let X = { net: QW.DEFAULT, start: QW.START, out: [] }, gone = new Array(CUBE_NB).fill(0);
  return Object.assign(set, {
    params: { cube_a: 0, cube_grow: 1, cube_t: 0, cube_wave: 0, cube_two: 0, cube_edge: 0, cube_parts: 0, cube_pick: 0, cube_sum: 0, cube_keep: 0, cube_src: 0, cube_looks: 0, cube_small: 0, cube_row: 0, cube_tell: 0, cube_drop: 0 }, page: 1.1, lens: .8,
    seen, cnt,
    update(S) {
      set.page = 1.10 + .30 * S.cube_two + .14 * S.cube_parts;   // (how much further back beside the page's panel: narrowK)
      choose(X.net, X.start, X.out); const g = sm(S.cube_grow), two = sm(S.cube_two), parts = sm(S.cube_parts), pick = S.cube_pick, sum = S.cube_sum, keep = sm(S.cube_keep), small = sm(S.cube_small), wv = S.cube_wave;
      at[1].set(lerp(0, 1.02, two), lerp(0, .62, small) + .30 * parts, lerp(0, -.12, small), lerp(1, .34, small) * lerp(1, .80, two) * lerp(1, .74, parts)); at[0].set(-1.02, 0, 0, two > .001 ? .80 * two : 0);
      // the ways of the large cube: as wide as the traffic, or as some of its bricks
      const i0 = Math.floor(clamp(pick, 0, CUBE_NB)), i1 = Math.min(CUBE_NB, i0 + 1), pf = sm(pick - i0), Pa = i0 > 0 ? bricks[i0 - 1].M : null, Pb = i1 > 0 ? bricks[i1 - 1].M : null, s0 = Math.floor(sum), sf = sm(sum - s0), lay = 1 - sm(sum * 3), held = clamp(pick, 0, 1) * lay, has = j => Math.abs(lerp(Pa ? Math.sign(Pa[j]) : 0, Pb ? Math.sign(Pb[j]) : 0, Pa ? pf : 1));   // (lay: the held one is laid down as the adding begins; has: how much of the held one, or of the one before it, is there)
      for (let w = 0; w < 28; w++) { const [a, b] = WAYS[w], j = a * 8 + b; let m = set.M[j]; if (sum > 0) m = lerp(sums[Math.min(12, s0)][j], sums[Math.min(12, s0 + 1)][j], sf); if (held > 0) m = lerp(m, lerp(Pa ? Pa[j] : 0, Pb[j], Pa ? pf : 1), held); if (keep > 0) m = lerp(m, A.keep[j], keep); mv[w] = Math.abs(m); sg[w] = m; }
      const src = S.cube_src > .5 ? T.gates : keep > .5 ? T.kept : T.wave; QW.at(src, S.cube_t, mo); if (two > 0) QW.at(T.hop, S.cube_t, mh); const L = S.cube_looks, lf = L % 1, slow = L < 4.6, dark = L <= 0 ? 1 : slow ? Math.max(Math.exp(-lf * 16), sm((lf - .66) / .30)) : 0, last = L > 0 && L < NP ? seen[Math.min(NP - 1, Math.floor(L))] : -1;
      for (let c = 0; c < 8; c++) { put(1, c, seenAs(mo.p[c]) * wv * dark, mo.f[c], 0, last === c && slow ? 1.5 * sm(lf / .12) * Math.exp(-Math.max(lf - .06, 0) * 5) : 0); put(0, c, seenAs(mh.p[c]), 0, 1, 0); }
      const gold = Math.max(S.cube_edge, held);
      for (let w = 0; w < 28; w++) { const e = one[w] ? 1 : 0, u = held > 0 ? has(WAYS[w][0] * 8 + WAYS[w][1]) : 0, bare = held > 0 && u < .12 && e, r = Math.max(wide(mv[w]), e * .0095 * held) * g, lit = held > 0 ? (bare ? 2.2 - .2 * u / .12 : u > 0 ? 2 + .9 * clamp((u - .12) / .88, 0, 1) : 0) : e * 2.75, glow = lit > 0 ? (gold < .35 ? gold * 2 / .35 : 2 + (lit - 2) * (gold - .35) / .65) : 0; put(1, 8 + w, r, S.cube_src > .5 || keep > .5 || wv > 0 ? mo.q[w] : 0, Math.max(glow, wv * dark * Math.min(1.5, Math.abs(mo.j[w]) * 14)), gold > 0 && lit > 0 ? (bare ? 4 : sg[w] < 0 ? 3 : 2) : 0); put(0, 8 + w, wide(Math.abs(M0[WAYS[w][0] * 8 + WAYS[w][1]])), mh.q[w], Math.min(1.5, Math.abs(mh.j[w]) * 20), 1); }
      // the bricks, small, in a row in front; the one held up larger and nearer to the middle; added up, each goes home into the large one
      for (let k = 0; k < CUBE_NB; k++) {
        const q = row(k), B = bricks[k], near = clamp(1 - Math.abs(pick - (k + 1)), 0, 1) * lay, slowB = !A.kept.includes(B.b), fall = slowB ? S.cube_drop : 0, off = gone[k] || (slowB && S.cube_tell > .5), dip = slowB ? Math.abs(2 * S.cube_tell - 1) : 1 + .35 * S.cube_tell, home = (sum > 0 ? sm(clamp(sum - (k + 1), 0, 1)) : 0) * (1 - sm(S.cube_row * 1.9 - .09 * k)), come = sm(parts * 1.9 - .09 * k), s = .27 * come * (1 + .18 * near) * (1 - home) * (1 - fall * .6); at[2 + k].set(lerp(lerp(0, q[0], come), 0, home), lerp(lerp(at[1].y, q[1] + .05 * near, come), at[1].y, home) - 2.6 * fall * fall, lerp(lerp(0, q[2], come), 0, home), s);
        for (let c = 0; c < 8; c++) { const d = B.M[c * 8 + c]; put(2 + k, c, 0, 0, off ? 4 : d < -.001 ? 3 : 2, d ? (off ? .25 : .55) * dip * (1 - fall) : 0); } for (let w = 0; w < 28; w++) { const m = B.M[WAYS[w][0] * 8 + WAYS[w][1]]; put(2 + k, 8 + w, m ? .085 : one[w] ? .032 : 0, 0, m ? 2 + (off ? .3 : .9) * dip * (1 - fall) : one[w] ? 2.12 : 0, off || !m ? 4 : m < 0 ? 3 : 2); }
      }
      if (held > 0) for (let c = 0; c < 8; c++) { const d = lerp(Pa ? Pa[c * 9] : 0, Pb[c * 9], Pa ? pf : 1); if (Math.abs(d) > 1e-6) put(1, c, 0, 0, d < 0 ? 3 : 2, .8 * held * has(c * 9)); }
      tex.needsUpdate = true; for (const m of deep) m.visible = LK.U.uFin.value < .5; pearls.visible = L > 0; UP.uLooks.value = L;
    },
    anchors: Object.fromEntries([...Array(8).keys()].map(c => ['c' + c, () => { const o = QW.corner(c), a = at[1]; return [a.x + o[0] * a.w, a.y + o[1] * a.w + (o[1] > 0 ? 1 : -1) * (CUBE_R + .07) * a.w, a.z + o[2] * a.w]; }]).concat([...Array(8).keys()].map(c => ['h' + c, () => { const o = QW.corner(c), a = at[0]; return [a.x + o[0] * a.w, a.y + o[1] * a.w + (o[1] > 0 ? 1 : -1) * (CUBE_R + .07) * a.w, a.z + o[2] * a.w]; }]), [...Array(CUBE_NB).keys()].map(k => ['b' + k, () => [at[2 + k].x, at[2 + k].y - .25, at[2 + k].z]]), [['middle', [0, 0, 0]], ['top', () => [at[1].x, at[1].y + 1.0 * at[1].w, 0]], ['topL', () => [at[0].x, 1.0 * at[0].w, 0]]])),
    cam: { default: [-28, 16, 3.9, 0, 0, 0], near: [-34, 14, 2.6, 0, .05, 0], two: [-10, 12, 4.7, 0, .02, 0], parts: [-10, 9, 5.7, 0, -.44, 0], side: [-52, 10, 3.6, 0, 0, 0], round: [20, 18, 3.8, 0, 0, 0], jar: [-20, 8, 2.6, .2, .1, .1] },
    controls: [{ key: 'show', label: 'Show', options: [['wave', 'The wave'], ['both', 'Both walkers'], ['keep', 'Only the quick moves']] }, { key: 'net', label: 'Network', options: [...QMATH.NETS].sort((a, b) => (b.key === QW.DEFAULT) - (a.key === QW.DEFAULT)).map(q => [q.key, q.name]) }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['side', 'From the side'], ['near', 'Near']] }],
    explore(c) { return { cube_grow: 1, cube_wave: 1, cube_two: +(c.show === 'both'), cube_keep: +(c.show === 'keep') }; },
    // explore mode's own choices: the network, the corner to start from, the bricks taken out (their places in the row); what a ray points at
    choose(n, s, o) { const B = QMATH.order(QW.net(n).c); X = { net: n, start: s, out: o.map(k => B[k]) }; gone.fill(0); for (const k of o) gone[k] = 1; },
    hit(rc) {
      const m = set.group.matrixWorld.clone().invert(), a = LK.V3([0, 0, 0]).copy(rc.ray.origin).applyMatrix4(m), b = LK.V3([0, 0, 0]).copy(rc.ray.direction).transformDirection(m), p = LK.V3([0, 0, 0]); let best = 1e9, o = null;
      const ball = (x, y, z, r, h) => { p.set(x, y, z).sub(a); const t = p.dot(b); if (t < .05 || t > best || p.addScaledVector(b, -t).length() > r) return; best = t; o = Object.assign(h, { at: [x, y + r, z] }); };
      for (let c = 0; c < 8; c++) { const q = QW.corner(c), u = at[1]; ball(u.x + q[0] * u.w, u.y + q[1] * u.w, u.z + q[2] * u.w, R * 1.25 * u.w, { kind: 'corner', i: c }); } for (let k = 0; k < CUBE_NB; k++) if (at[2 + k].w > .05) ball(at[2 + k].x, at[2 + k].y, at[2 + k].z, .19, { kind: 'brick', i: k }); return o;
    },
    api: () => ({ choose: set.choose, hit: set.hit, A: () => A, T: () => T, bricks: () => bricks, cnt, seen, end }),
  });
};

// The chip (data/chip.bin, src/models/chip.py): three crosses of aluminum on a dark crystal, in a line, q2, q1, q0 from the left; over each a
// winding line that reads it out, from below two lines, one for its pulses and one that shifts it. The pulses are the six gates of one
// round (QMATH's toolbox for the example network), played one after another; a cross glows as brightly as it is likely to be found a 1.
//   chip_t     gates played, 6 a round (as cube_t when cube_src is 1)      chip_on  the crosses glow (0 to 1)
//   chip_play  the pulses are drawn (0 to 1)       chip_name  one after another picked out (1 q2, 2 q1, 3 q0; 0 none)
//   chip_grow  it comes out of the dive (0 small to 1)                         chip_up  it stands upright, as in its holder (1), or lies (0)
SETS.chip = function (K) {
  if (!LK.need('chip') || !LK.pics('chip', [['sdf', {}]])) return null; const { clamp } = K, set = K.newSet('chip'), H = LK.file('chip'), G = LK.geo('chip', 'chip'), A = QW.net(QW.DEFAULT), GA = A.trotter.odd, T = QW.rounds(GA, QW.START, CUBE_ROUNDS), mo = QW.moment(), SD = H.side, QB = H.qubits;
  const body = LK.show(set, new THREE.Mesh(G), LK.metal(set, { s: G.userData.s, c: G.userData.c, fine: 30, def: { MILL: 1 } })); body.name = 'board, frame and wires';
  const U = { uS2: { value: LK.pic('chip', 'sdf') }, uP1: { value: LK.V3([0, 0, 0]) }, uPick: { value: LK.V3([0, 0, 0]) }, uL: { value: new Float32Array(6) }, uLp: { value: new Float32Array(6) }, uZZ: { value: new THREE.Vector2(0, 0) } };
  const g = new THREE.PlaneGeometry(SD, SD); g.rotateX(-Math.PI / 2); g.translate(0, .0012, 0);
  const RG = H.range.toFixed(5), HALF = (SD / 2).toFixed(5);
  const face = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, `varying vec3 vO, vE; varying vec2 vU; ${LK.GLSL.EYE} void main() { vO = position; vU = uv; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform float uA, uL[6], uLp[6]; uniform vec3 uP1, uPick; uniform vec2 uZZ; uniform sampler2D uS2; varying vec3 vO, vE; varying vec2 vU; ${LK.GLSL.FIN}${LK.GLSL.ENV}${LK.GLSL.GRAIN}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 uv = vec2(vU.x, 1. - vU.y); vec4 s = texture2D(uS2, uv); int idc = int(texelFetch(uS2, ivec2(uv * vec2(textureSize(uS2, 0))), 0).g * 255. + .5), id = idc >> 4; bool own = (idc & 8) != 0; float d = (s.r - .5) * ${RG}, w = max(length(vec2(dFdx(vO.x), dFdy(vO.x))) + length(vec2(dFdx(vO.z), dFdy(vO.z))), 1e-5) * .5, m = smoothstep(-w, w, d);
  vec3 V = normalize(vE - vO), N = vec3(0., 1., 0.); vec2 e = 1.5 / vec2(textureSize(uS2, 0)), gr = vec2(texture2D(uS2, uv + vec2(e.x, 0.)).r - texture2D(uS2, uv - vec2(e.x, 0.)).r, texture2D(uS2, uv + vec2(0., e.y)).r - texture2D(uS2, uv - vec2(0., e.y)).r); float edge = exp(-abs(d) / ${(.0032 * .62).toFixed(5)}); N = normalize(vec3(-gr.x * 6. * edge, 1., -gr.y * 6. * edge));
  vec4 g4 = grain(vO * 34.); float hole = 0., lod = clamp(1.3 - w * 420., 0., 1.); vec2 q = vO.xz / ${(.030 * .62).toFixed(5)}, h = abs(fract(q) - .5); vec2 far = abs(vO.xz); if (d > ${(.030 * .62).toFixed(5)} && max(far.x, far.y) < ${(1.58 * .62).toFixed(4)}) hole = (1. - smoothstep(.07, .07 + w * 60., max(h.x, h.y))) * lod * .7;
  float m0 = m; m *= 1. - hole; vec3 al = vec3(.80, .81, .83) * (1. + .05 * g4.x), si = vec3(.050, .062, .098); vec3 N2 = normalize(N + g4.yzw * .0035);
  vec3 c = shade(mix(si, al, m), 1., mix(.05, .16, m), N2, V, mix(.72, 1., m), 1., 1., vec3(0.), 0.) + mix(vec3(.0010, .0016, .0042), vec3(0.), m); c *= mix(1., .40 + .60 * smoothstep(.10, 1.1, c.g), max(m, step(.01, hole))) * (1. - .8 * hole);   // (a dark room over it)
 
  // light: a cross as likely as it is a 1; the pulses on their lines; between two crosses while they act on each other
  float gap = exp(-max(-d, 0.) / ${(.010 * .62).toFixed(5)}), on = own ? mix(gap * .85, .55 + .45 * smoothstep(0., ${(.010 * .62).toFixed(5)}, d), m0) : mix(gap * .85, .22 * exp(-max(d, 0.) / ${(.012 * .62).toFixed(5)}) * smoothstep(1., .80, s.r), m0) * (1. - hole);
  if (id >= 1 && id <= 3) { float p = id == 1 ? uP1.x : id == 2 ? uP1.y : uP1.z, k = id == 1 ? uPick.x : id == 2 ? uPick.y : uPick.z; c += on * (vec3(1., .47, .08) * p * p * 2.4 + vec3(1., .85, .6) * p * p * p * .7 + vec3(.08, .36, 1.) * k * .9); }
  if (id >= 4 && id <= 9) { int j = id - 4; float x = s.b, a = uL[j], z = uLp[j]; float env2 = exp(-pow((x - z) * 7., 2.)); if (a > 0. && x > .004) c += on * a * env2 * (.62 + .38 * cos((x - z) * 70.)) * (j < 3 ? vec3(1., .34, .10) : vec3(.10, .46, 1.)) * 4.6; }
  float zy = vO.z - ${(+QB[0][1]).toFixed(5)}; vec2 zx = vec2(vO.x - ${((QB[0][0] + QB[1][0]) / 2).toFixed(5)}, vO.x - ${((QB[1][0] + QB[2][0]) / 2).toFixed(5)}); vec2 zz = exp(-(zx * zx + zy * zy) * 900.); c += dot(zz, uZZ) * vec3(.20, .55, 1.) * 1.6 * (1. - .5 * m);
  gl_FragColor = fin(c, 1.);
}`, Object.assign({}, U), { defines: soft ? { DISSOLVE: 1 } : {} })); face.name = 'chip';
  const pos = i => [QB[i][0], .03, QB[i][1]];
  return Object.assign(set, {
    params: { chip_a: 0, chip_t: 0, chip_on: 0, chip_play: 0, chip_name: 0, chip_grow: 1, chip_up: 0 }, lens: .9,
    update(S) {
      QW.at(T, S.chip_t, mo); let p2 = 0, p1 = 0, p0 = 0; for (let c = 0; c < 8; c++) { if (c & 4) p2 += mo.p[c]; if (c & 2) p1 += mo.p[c]; if (c & 1) p0 += mo.p[c]; } U.uP1.value.set(p2, p1, p0).multiplyScalar(S.chip_on);
      const n = S.chip_name; U.uPick.value.set(clamp(1 - Math.abs(n - 1), 0, 1), clamp(1 - Math.abs(n - 2), 0, 1), clamp(1 - Math.abs(n - 3), 0, 1));
      // the gate being played: its pulse runs down its line and is spent on the cross
      const t = Math.max(0, S.chip_t), k = Math.floor(t) % GA.length, f = t - Math.floor(t), L = U.uL.value, Z = U.uLp.value, ga = GA[k]; L.fill(0); U.uZZ.value.set(0, 0); const amp = S.chip_play * clamp(f * 10, 0, 1) * clamp((1 - f) * 6, 0, 1);
      if (amp > 0) { for (const q of ga.qubits) { const j = (ga.type === 'RX' ? 0 : 3) + 2 - q; L[j] = amp; Z[j] = -.1 + 1.25 * Math.min(1, f * 1.35); } if (ga.type === 'RZZ') { const v = S.chip_play * Math.sin(Math.PI * clamp((f - .45) / .55, 0, 1)); if (ga.qubits.includes(2)) U.uZZ.value.x = v; else U.uZZ.value.y = v; } }
      const s = .05 + .95 * S.chip_grow; set.group.scale.setScalar(s); set.group.rotation.x = S.chip_up * Math.PI / 2; set.group.position.z = .014 * S.chip_up;
    },
    anchors: { q2: pos(0), q1: pos(1), q0: pos(2), middle: [0, 0, 0], line: [0, .05, -.88], xy: [-1.0, .03, 1.1] },
    cam: { default: [-14, 40, 2.9, 0, .02, .12], near: [-16, 38, 1.5, 0, 0, .02], close: [-20, 34, .72, 0, 0, .02], cubeUp: [-16, 24, 3.4, 0, .36, .05], work: [-20, 27, 2.45, 0, .27, 0], up: [-6, 3, .62, 0, 0, 0], flat: [0, 74, 3.2, 0, 0, .05], bond: [-34, 20, 1.5, -.3, 0, .9] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'The three qubits'], ['close', 'Close'], ['bond', 'The wires']] }],
    explore() { return { chip_grow: 1, chip_on: 1, chip_play: 1 }; },
    api: () => ({ gates: GA, T, moment: mo }),
  });
};
SETS.chip.prep = () => LK.need('chip') && LK.pics('chip', [['sdf', {}]]);

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The coldest map","a":0,"b":15},{"key":"pairs","name":"Two genes","a":15,"b":45},{"key":"walk","name":"The walk","a":45,"b":62},{"key":"fold","name":"Three folds","a":62,"b":100},{"key":"cube","name":"The cube","a":100,"b":123},{"key":"cold","name":"The cold","a":123,"b":149},{"key":"chip","name":"The chip","a":149,"b":164},{"key":"wave","name":"The wave","a":164,"b":195},{"key":"bricks","name":"Bricks","a":195,"b":222.5},{"key":"tools","name":"Tools","a":222.5,"b":239.5},{"key":"pulses","name":"Pulses","a":239.5,"b":267},{"key":"ask","name":"Looks","a":267,"b":289},{"key":"end","name":"Your turn","a":289,"b":316}],"start":{"cube_grow":0},"ev":[{"t":0,"on":"fridge","what":"show","dur":1.4},{"t":0,"on":"camera","what":"cam","set":"fridge","view":"top","spin":-14},{"t":0.4,"on":"sound","what":"cue","name":"rise","set":"fridge","at":"middle","opt":{"dur":4,"gain":0.3},"note":"the machine"},{"t":0.5,"on":"panel","what":"line","line":"title.h"},{"t":2.4,"on":"panel","what":"line","line":"title.a"},{"t":3.2,"on":"labels","what":"label","set":"fridge","at":"p0","html":"<b>{lbl.room}</b>","dur":3.4},{"t":3.4,"on":"camera","what":"cam","set":"fridge","view":"top","spin":0},{"t":7.3,"on":"panel","what":"line","line":"title.b"},{"t":7.4,"on":"camera","what":"cam","set":"fridge","view":"mxc","spin":0},{"t":7.8,"on":"labels","what":"label","set":"fridge","at":"p5","html":"<b>{lbl.mk}</b>","dur":3.4},{"t":10.3,"on":"camera","what":"cam","set":"fridge","view":"holder","spin":6},{"t":14,"on":"fridge","what":"hide","dur":1.1},{"t":15,"on":"camera","what":"cam","set":"fridge","view":"holder","spin":14},{"t":15,"on":"map_fan","what":"jump","from":0,"to":0},{"t":15.2,"on":"map","what":"show","dur":1.5},{"t":15.2,"on":"camera","what":"cam","set":"map","view":"over","spin":0},{"t":15.5,"on":"panel","what":"line","line":"pairs.h"},{"t":16.8,"on":"panel","what":"line","line":"pairs.a"},{"t":19.3,"on":"camera","what":"cam","set":"map","view":"default","spin":-4},{"t":23.23,"on":"panel","what":"line","line":"pairs.b"},{"t":23.73,"on":"map_fan","what":"ramp","dur":5.77,"from":0,"to":5.77},{"t":27.23,"on":"camera","what":"cam","set":"map","view":"default","spin":6},{"t":29.66,"on":"map_fan","what":"jump","from":5.77,"to":0},{"t":29.96,"on":"panel","what":"line","line":"pairs.c"},{"t":32.36,"on":"camera","what":"cam","set":"map","view":"valley","spin":0},{"t":36.04,"on":"panel","what":"line","line":"pairs.d"},{"t":36.04,"on":"camera","what":"cam","set":"map","view":"bridge","spin":-6},{"t":36.04,"on":"map_out","what":"ramp","dur":1.6,"from":1,"to":0.5},{"t":36.24,"on":"map_walk","what":"jump","from":0,"to":0.01},{"t":36.24,"on":"map_walk","what":"ramp","dur":60,"from":0.01,"to":60},{"t":36.24,"on":"sound","what":"cue","name":"pick","set":"map","at":"w0","opt":{"gain":0.5},"note":"the first walker"},{"t":36.74,"on":"sound","what":"cue","name":"pick","set":"map","at":"w1","opt":{"gain":0.5,"pitch":0.8},"note":"the second"},{"t":40.64,"on":"camera","what":"cam","set":"map","view":"hills","spin":0},{"t":45.5,"on":"panel","what":"line","line":"walk.h"},{"t":45.6,"on":"camera","what":"cam","set":"map","view":"hills","spin":-10},{"t":45.8,"on":"panel","what":"line","line":"walk.a"},{"t":48.8,"on":"map_out","what":"ramp","dur":1.4,"from":0.5,"to":0.1},{"t":49.8,"on":"camera","what":"cam","set":"map","view":"near","spin":0},{"t":51.69,"on":"map_out","what":"ramp","dur":1.4,"from":0.1,"to":1},{"t":51.69,"on":"map_in","what":"ramp","dur":1.4,"from":1,"to":0.18},{"t":51.89,"on":"panel","what":"line","line":"walk.b"},{"t":54.89,"on":"camera","what":"cam","set":"map","view":"far","spin":0},{"t":55.56,"on":"map_in","what":"ramp","dur":1.4,"from":0.18,"to":1},{"t":56.16,"on":"panel","what":"line","line":"walk.c"},{"t":59.16,"on":"map_walkA","what":"ramp","dur":2,"from":1,"to":0},{"t":59.56,"on":"camera","what":"cam","set":"map","view":"default","spin":0},{"t":62,"on":"camera","what":"cam","set":"map","view":"fold","spin":0},{"t":62.5,"on":"panel","what":"line","line":"fold.h"},{"t":62.8,"on":"panel","what":"line","line":"fold.a"},{"t":64.7,"on":"map_f1","what":"ramp","dur":2,"from":0,"to":1},{"t":64.7,"on":"sound","what":"cue","name":"whoosh","set":"map","at":"middle","opt":{"dur":1.8,"pitch":0.8,"gain":0.4},"note":"a fold"},{"t":66.6,"on":"map_f2","what":"ramp","dur":1.9,"from":0,"to":1},{"t":66.6,"on":"sound","what":"cue","name":"whoosh","set":"map","at":"middle","opt":{"dur":1.8,"pitch":0.9,"gain":0.4},"note":"a fold"},{"t":66.8,"on":"camera","what":"cam","set":"map","view":"fold","spin":4},{"t":68.4,"on":"map_f3","what":"ramp","dur":1.9,"from":0,"to":1},{"t":68.4,"on":"sound","what":"cue","name":"whoosh","set":"map","at":"middle","opt":{"dur":1.8,"pitch":1,"gain":0.4},"note":"a fold"},{"t":70.18,"on":"panel","what":"line","line":"fold.b"},{"t":70.58,"on":"map_gap","what":"ramp","dur":1.5,"from":0,"to":1},{"t":71.38,"on":"camera","what":"cam","set":"map","view":"stack","spin":0},{"t":73.92,"on":"map_gap","what":"ramp","dur":1.1,"from":1,"to":0},{"t":74.02,"on":"camera","what":"cam","set":"map","view":"stack","spin":16},{"t":74.82,"on":"map_f3","what":"ramp","dur":1.7,"from":1,"to":0},{"t":75.62,"on":"panel","what":"line","line":"fold.c"},{"t":75.82,"on":"map_f2","what":"ramp","dur":1.7,"from":1,"to":0},{"t":76.82,"on":"map_f1","what":"ramp","dur":1.8,"from":1,"to":0},{"t":77.82,"on":"map_mark","what":"ramp","dur":0.8,"from":0,"to":1},{"t":78.22,"on":"map_num","what":"ramp","dur":1.2,"from":0,"to":1},{"t":78.52,"on":"camera","what":"cam","set":"map","view":"read","spin":0},{"t":81.02,"on":"map_mark","what":"ramp","dur":0.8,"from":1,"to":2},{"t":81.22,"on":"map_num","what":"ramp","dur":1.2,"from":1,"to":2},{"t":83.22,"on":"map_mark","what":"ramp","dur":0.8,"from":2,"to":3},{"t":83.42,"on":"map_num","what":"ramp","dur":1.2,"from":2,"to":3},{"t":85.44,"on":"panel","what":"line","line":"fold.d"},{"t":85.62,"on":"map_mark","what":"ramp","dur":0.8,"from":3,"to":4},{"t":86.44,"on":"camera","what":"cam","set":"map","view":"read","spin":4},{"t":94.84,"on":"map_up","what":"ramp","dur":3,"from":0,"to":1},{"t":95.24,"on":"map_roll","what":"ramp","dur":4,"from":0,"to":1},{"t":95.24,"on":"sound","what":"cue","name":"whoosh","set":"map","at":"middle","opt":{"dur":3,"pitch":0.7,"gain":0.4},"note":"the map rolls up"},{"t":95.44,"on":"camera","what":"cam","set":"map","view":"tube","spin":-20},{"t":99.4,"on":"map_ball","what":"ramp","dur":3.4,"from":0,"to":1},{"t":100.5,"on":"panel","what":"line","line":"cube.h"},{"t":101.6,"on":"panel","what":"line","line":"cube.a"},{"t":102.2,"on":"camera","what":"cam","set":"map","view":"cube","spin":0},{"t":102.9,"on":"cube_grow","what":"jump","from":0,"to":0},{"t":103,"on":"cube","what":"show","dur":1.4},{"t":103.6,"on":"camera","what":"cam","set":"cube","view":"default","spin":0},{"t":104.2,"on":"map","what":"hide","dur":1.4},{"t":104.2,"on":"cube_grow","what":"ramp","dur":3,"from":0,"to":1},{"t":104.2,"on":"sound","what":"cue","name":"grow","set":"cube","at":"middle","opt":{"dur":2.6,"gain":0.4},"note":"the tubes grow"},{"t":104.6,"on":"labels","what":"label","set":"cube","at":"c0","html":"<b>000</b>","dur":8.5},{"t":104.88,"on":"labels","what":"label","set":"cube","at":"c1","html":"<b>001</b>","dur":8.22},{"t":105.16,"on":"labels","what":"label","set":"cube","at":"c3","html":"<b>011</b>","dur":7.94},{"t":105.44,"on":"labels","what":"label","set":"cube","at":"c2","html":"<b>010</b>","dur":7.66},{"t":105.72,"on":"labels","what":"label","set":"cube","at":"c6","html":"<b>110</b>","dur":7.38},{"t":106,"on":"labels","what":"label","set":"cube","at":"c7","html":"<b>111</b>","dur":7.1},{"t":106.28,"on":"labels","what":"label","set":"cube","at":"c5","html":"<b>101</b>","dur":6.82},{"t":106.56,"on":"labels","what":"label","set":"cube","at":"c4","html":"<b>100</b>","dur":6.54},{"t":108.6,"on":"camera","what":"cam","set":"cube","view":"default","spin":14},{"t":110,"on":"panel","what":"line","line":"cube.b"},{"t":113,"on":"cube_edge","what":"ramp","dur":1.4,"from":0,"to":1},{"t":117.76,"on":"cube_edge","what":"ramp","dur":1.6,"from":1,"to":0},{"t":118.36,"on":"panel","what":"line","line":"cube.c"},{"t":122,"on":"cube","what":"hide","dur":1.1},{"t":123,"on":"camera","what":"cam","set":"cube","view":"default","spin":34,"ease":"spin"},{"t":123.2,"on":"fridge","what":"show","dur":1.5},{"t":123.2,"on":"camera","what":"cam","set":"fridge","view":"default","spin":-10},{"t":123.5,"on":"panel","what":"line","line":"cold.h"},{"t":124.8,"on":"panel","what":"line","line":"cold.a"},{"t":129.8,"on":"camera","what":"cam","set":"fridge","view":"default","spin":4},{"t":132.87,"on":"panel","what":"line","line":"cold.b"},{"t":132.87,"on":"fridge_lit","what":"jump","from":-1,"to":0},{"t":134.27,"on":"camera","what":"cam","set":"fridge","view":"top","spin":10},{"t":134.47,"on":"fridge_dim","what":"ramp","dur":1.6,"from":0,"to":0.9},{"t":135.87,"on":"fridge_lit","what":"ramp","dur":1.4,"from":0,"to":1},{"t":136.07,"on":"labels","what":"label","set":"fridge","at":"p1","html":"<b>50 K</b>","dur":2.6},{"t":137.67,"on":"camera","what":"cam","set":"fridge","view":"k50","spin":6},{"t":138.27,"on":"fridge_lit","what":"ramp","dur":0.6,"from":1,"to":2},{"t":138.37,"on":"labels","what":"label","set":"fridge","at":"p2","html":"<b>4 K</b>","dur":1.6},{"t":139.07,"on":"fridge_lit","what":"ramp","dur":0.6,"from":2,"to":3},{"t":139.17,"on":"labels","what":"label","set":"fridge","at":"p3","html":"<b>1 K</b>","dur":1.6},{"t":139.97,"on":"fridge_lit","what":"ramp","dur":0.7,"from":3,"to":4},{"t":140.07,"on":"labels","what":"label","set":"fridge","at":"p4","html":"<b>0.1 K</b>","dur":1.8},{"t":141.27,"on":"camera","what":"cam","set":"fridge","view":"cp","spin":0},{"t":141.32,"on":"panel","what":"line","line":"cold.c"},{"t":141.72,"on":"fridge_lit","what":"ramp","dur":1.2,"from":4,"to":5},{"t":142.22,"on":"labels","what":"label","set":"fridge","at":"p5","html":"<b>0.01 K</b>","dur":3.4},{"t":144.32,"on":"camera","what":"cam","set":"fridge","view":"mxc","spin":0},{"t":145.32,"on":"fridge_pulse","what":"jump","from":0,"to":0.01},{"t":145.32,"on":"fridge_pulse","what":"ramp","dur":9,"from":0.01,"to":9},{"t":145.72,"on":"fridge_dim","what":"ramp","dur":1.8,"from":0.9,"to":0},{"t":146.65,"on":"chip_grow","what":"jump","from":1,"to":0.125},{"t":146.65,"on":"chip_up","what":"jump","from":0,"to":1},{"t":147.05,"on":"camera","what":"cam","set":"fridge","view":"holder","spin":4},{"t":147.05,"on":"fridge_zoom","what":"ramp","dur":2.6,"from":0,"to":1},{"t":147.05,"on":"sound","what":"cue","name":"whoosh","set":"fridge","at":"chip","opt":{"dur":2.4,"pitch":0.7,"gain":0.4},"note":"into the chip"},{"t":149.5,"on":"panel","what":"line","line":"chip.h"},{"t":149.55,"on":"chip","what":"show","dur":0.6},{"t":149.65,"on":"camera","what":"cam","set":"fridge","view":"chip","spin":0},{"t":150.15,"on":"fridge","what":"hide","dur":0.5},{"t":150.15,"on":"chip_grow","what":"ramp","dur":2.6,"from":0.125,"to":1},{"t":150.15,"on":"chip_up","what":"ramp","dur":2.6,"from":1,"to":0},{"t":150.15,"on":"camera","what":"cam","set":"chip","view":"up","spin":0},{"t":150.8,"on":"panel","what":"line","line":"chip.a"},{"t":152.75,"on":"camera","what":"cam","set":"chip","view":"default","spin":-4},{"t":153.8,"on":"camera","what":"cam","set":"chip","view":"near","spin":0},{"t":157.29,"on":"camera","what":"cam","set":"chip","view":"near","spin":8},{"t":157.49,"on":"chip_name","what":"ramp","dur":0.5,"from":0,"to":1},{"t":157.59,"on":"labels","what":"label","set":"chip","at":"q2","html":"<b>q2</b>{lbl.f1}","dur":5},{"t":157.69,"on":"panel","what":"line","line":"chip.b"},{"t":158.89,"on":"chip_name","what":"ramp","dur":0.4,"from":1,"to":2},{"t":158.89,"on":"labels","what":"label","set":"chip","at":"q1","html":"<b>q1</b>{lbl.f2}","dur":3.8},{"t":159.44,"on":"chip_name","what":"ramp","dur":0.4,"from":2,"to":3},{"t":159.49,"on":"labels","what":"label","set":"chip","at":"q0","html":"<b>q0</b>{lbl.f3}","dur":2.8},{"t":160.47,"on":"chip_name","what":"ramp","dur":0.6,"from":3,"to":4},{"t":160.47,"on":"cube_small","what":"jump","from":0,"to":1},{"t":160.47,"on":"cube_grow","what":"jump","from":1,"to":1},{"t":160.87,"on":"panel","what":"line","line":"chip.c"},{"t":160.87,"on":"cube","what":"show","dur":1.4},{"t":162.07,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":0},{"t":163.6,"on":"chip","what":"hide","dur":1.4},{"t":163.6,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":4},{"t":163.8,"on":"cube_small","what":"ramp","dur":2.4,"from":1,"to":0},{"t":164,"on":"cube_wave","what":"jump","from":0,"to":0},{"t":164,"on":"cube_t","what":"jump","from":0,"to":0},{"t":164.4,"on":"cube_two","what":"ramp","dur":2.2,"from":0,"to":1},{"t":164.5,"on":"panel","what":"line","line":"wave.h"},{"t":165.4,"on":"panel","what":"line","line":"wave.a"},{"t":165.6,"on":"cube_wave","what":"ramp","dur":1.2,"from":0,"to":1},{"t":167,"on":"labels","what":"label","set":"cube","at":"topL","html":"<b>{lbl.ord}</b>","dur":9},{"t":167.3,"on":"camera","what":"cam","set":"cube","view":"two","spin":-4},{"t":168.4,"on":"labels","what":"label","set":"cube","at":"c0","html":"<b>{lbl.home}</b>","dur":19},{"t":168.4,"on":"labels","what":"label","set":"cube","at":"h0","html":"<b>{lbl.home}</b>","dur":19},{"t":169,"on":"cube_t","what":"ramp","dur":18.9,"from":0,"to":12},{"t":175.02,"on":"panel","what":"line","line":"wave.b"},{"t":175.62,"on":"labels","what":"label","set":"cube","at":"top","html":"<b>{lbl.wave}</b>","dur":9},{"t":178.02,"on":"camera","what":"cam","set":"cube","view":"two","spin":6},{"t":185.29,"on":"camera","what":"cam","set":"cube","view":"two","spin":-2},{"t":186.29,"on":"panel","what":"line","line":"wave.c"},{"t":187.49,"on":"labels","what":"label","set":"cube","at":"c7","html":"<b>{lbl.far}</b>","dur":7.6},{"t":187.99,"on":"cube_t","what":"ramp","dur":9,"from":12,"to":14.4},{"t":188.09,"on":"labels","what":"label","set":"cube","at":"h7","html":"<b>{lbl.farO}</b>","dur":7},{"t":192.47,"on":"camera","what":"cam","set":"cube","view":"two","spin":6},{"t":194.8,"on":"cube_two","what":"ramp","dur":2,"from":1,"to":0},{"t":194.8,"on":"cube_wave","what":"ramp","dur":1.4,"from":1,"to":0},{"t":195.5,"on":"panel","what":"line","line":"bricks.h"},{"t":196,"on":"panel","what":"line","line":"bricks.a"},{"t":196,"on":"camera","what":"cam","set":"cube","view":"default","spin":0},{"t":198.6,"on":"cube_parts","what":"ramp","dur":3.4,"from":0,"to":1},{"t":198.8,"on":"sound","what":"cue","name":"patter","set":"cube","at":"middle","opt":{"dur":2.8,"gain":0.3},"note":"the bricks"},{"t":200.6,"on":"camera","what":"cam","set":"cube","view":"parts","spin":-4},{"t":201.47,"on":"cube_pick","what":"ramp","dur":0.7,"from":0,"to":1},{"t":201.87,"on":"panel","what":"line","line":"bricks.b"},{"t":204.07,"on":"cube_pick","what":"ramp","dur":0.6,"from":1,"to":2},{"t":205.97,"on":"cube_pick","what":"ramp","dur":0.5,"from":2,"to":3},{"t":206.67,"on":"cube_pick","what":"ramp","dur":0.5,"from":3,"to":4},{"t":207.85,"on":"cube_pick","what":"ramp","dur":0.6,"from":4,"to":5},{"t":208.05,"on":"panel","what":"line","line":"bricks.c"},{"t":210.05,"on":"camera","what":"cam","set":"cube","view":"parts","spin":6},{"t":211.25,"on":"cube_pick","what":"ramp","dur":0.6,"from":5,"to":6},{"t":215.3,"on":"cube_sum","what":"jump","from":0,"to":0.01},{"t":215.3,"on":"cube_sum","what":"ramp","dur":5.6,"from":0.01,"to":11.1},{"t":215.6,"on":"panel","what":"line","line":"bricks.d"},{"t":216.8,"on":"cube_pick","what":"jump","from":6,"to":0},{"t":219.4,"on":"camera","what":"cam","set":"cube","view":"parts","spin":9},{"t":221.83,"on":"camera","what":"cam","set":"cube","view":"default","spin":0},{"t":222.3,"on":"cube_sum","what":"ramp","dur":0.6,"from":11.1,"to":12},{"t":222.9,"on":"cube_row","what":"ramp","dur":2.6,"from":0,"to":1},{"t":223,"on":"panel","what":"line","line":"tools.h"},{"t":223.3,"on":"panel","what":"line","line":"tools.a"},{"t":225.3,"on":"camera","what":"cam","set":"cube","view":"parts","spin":-4},{"t":227.5,"on":"cube_tell","what":"ramp","dur":1,"from":0,"to":1},{"t":228.65,"on":"panel","what":"line","line":"tools.b"},{"t":229.25,"on":"cube_drop","what":"ramp","dur":2.2,"from":0,"to":1},{"t":229.45,"on":"cube_keep","what":"ramp","dur":3.2,"from":0,"to":1},{"t":229.45,"on":"sound","what":"cue","name":"flutter","set":"cube","at":"middle","opt":{"gain":0.35},"note":"what does not fit falls away"},{"t":235.38,"on":"camera","what":"cam","set":"cube","view":"parts","spin":6},{"t":235.38,"on":"cube_row","what":"ramp","dur":1.8,"from":1,"to":0},{"t":236.38,"on":"panel","what":"line","line":"tools.c"},{"t":236.58,"on":"cube_parts","what":"ramp","dur":1.8,"from":1,"to":0},{"t":239.1,"on":"cube_small","what":"ramp","dur":2.4,"from":0,"to":1},{"t":239.2,"on":"camera","what":"cam","set":"cube","view":"default","spin":26},{"t":239.5,"on":"camera","what":"cam","set":"cube","view":"default","spin":24},{"t":239.5,"on":"chip_play","what":"jump","from":0,"to":1},{"t":239.5,"on":"chip_on","what":"ramp","dur":1,"from":0,"to":1},{"t":239.7,"on":"cube_sum","what":"jump","from":12,"to":0},{"t":239.7,"on":"cube_drop","what":"jump","from":1,"to":0},{"t":239.7,"on":"cube_tell","what":"jump","from":1,"to":0},{"t":239.7,"on":"cube_wave","what":"ramp","dur":1.4,"from":0,"to":1},{"t":239.8,"on":"cube_src","what":"jump","from":0,"to":1},{"t":239.8,"on":"cube_t","what":"jump","from":14.4,"to":0},{"t":239.8,"on":"chip_t","what":"jump","from":0,"to":0},{"t":240,"on":"panel","what":"line","line":"pulses.h"},{"t":240.45,"on":"chip","what":"show","dur":1.1},{"t":241.1,"on":"panel","what":"line","line":"pulses.a"},{"t":241.5,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":0},{"t":243.1,"on":"camera","what":"cam","set":"chip","view":"work","spin":0},{"t":243.7,"on":"chip_t","what":"ramp","dur":4.2,"from":0,"to":1},{"t":243.7,"on":"cube_t","what":"ramp","dur":4.2,"from":0,"to":1},{"t":243.7,"on":"sound","what":"cue","name":"pulse","set":"chip","at":"q0","opt":{"gain":0.4},"note":"the first pulse"},{"t":248.66,"on":"panel","what":"line","line":"pulses.b"},{"t":248.96,"on":"chip_t","what":"ramp","dur":1.8,"from":1,"to":3},{"t":248.96,"on":"cube_t","what":"ramp","dur":1.8,"from":1,"to":3},{"t":250.76,"on":"chip_t","what":"ramp","dur":1.9,"from":3,"to":5},{"t":250.76,"on":"cube_t","what":"ramp","dur":1.9,"from":3,"to":5},{"t":251.66,"on":"camera","what":"cam","set":"chip","view":"work","spin":6},{"t":252.76,"on":"chip_t","what":"ramp","dur":1.7,"from":5,"to":6},{"t":252.76,"on":"cube_t","what":"ramp","dur":1.7,"from":5,"to":6},{"t":254.59,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":0},{"t":254.99,"on":"panel","what":"line","line":"pulses.c"},{"t":255.19,"on":"chip_t","what":"ramp","dur":14,"from":6,"to":72},{"t":255.19,"on":"cube_t","what":"ramp","dur":14,"from":6,"to":72},{"t":262.17,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":12},{"t":267,"on":"camera","what":"cam","set":"chip","view":"cubeUp","spin":16},{"t":267,"on":"chip_play","what":"jump","from":1,"to":0},{"t":267,"on":"cube_small","what":"ramp","dur":2.2,"from":1,"to":0},{"t":267.2,"on":"chip","what":"hide","dur":1.4},{"t":267.5,"on":"panel","what":"line","line":"ask.h"},{"t":267.6,"on":"panel","what":"line","line":"ask.a"},{"t":269.3,"on":"camera","what":"cam","set":"cube","view":"default","spin":0},{"t":271.2,"on":"cube_looks","what":"ramp","dur":1.6,"from":0,"to":0.6},{"t":271.8,"on":"sound","what":"cue","name":"clink","set":"cube","at":"c7","opt":{"gain":0.5},"note":"the first look"},{"t":274.18,"on":"panel","what":"line","line":"ask.b"},{"t":275.38,"on":"cube_looks","what":"ramp","dur":4,"from":0.6,"to":4.6},{"t":279.38,"on":"cube_looks","what":"ramp","dur":6.5,"from":4.6,"to":1000},{"t":279.38,"on":"sound","what":"cue","name":"patter","set":"cube","at":"middle","opt":{"dur":5.5,"gain":0.35},"note":"a thousand looks"},{"t":280.18,"on":"camera","what":"cam","set":"cube","view":"jar","spin":0},{"t":282.82,"on":"panel","what":"line","line":"ask.c"},{"t":284.02,"on":"labels","what":"label","set":"cube","at":"c7","html":"<b>{lbl.count}</b>","dur":5},{"t":287.8,"on":"fridge_zoom","what":"jump","from":1,"to":0},{"t":287.8,"on":"fridge_pulse","what":"jump","from":9,"to":0.01},{"t":288,"on":"cube","what":"hide","dur":1.1},{"t":289,"on":"camera","what":"cam","set":"cube","view":"default","spin":10},{"t":289.2,"on":"camera","what":"cam","set":"fridge","view":"holder","spin":10},{"t":289.3,"on":"fridge","what":"show","dur":1.5},{"t":289.3,"on":"fridge_pulse","what":"ramp","dur":40,"from":0.01,"to":40},{"t":289.5,"on":"panel","what":"line","line":"end.h"},{"t":291.2,"on":"panel","what":"line","line":"end.a"},{"t":295.2,"on":"camera","what":"cam","set":"fridge","view":"holder","spin":0},{"t":297.09,"on":"panel","what":"line","line":"end.b"},{"t":302.09,"on":"camera","what":"cam","set":"fridge","view":"low","spin":0},{"t":306.26,"on":"panel","what":"line","line":"end.c"},{"t":306.26,"on":"sound","what":"cue","name":"rise","set":"fridge","at":"middle","opt":{"dur":4,"gain":0.3},"note":"the end"},{"t":309.26,"on":"camera","what":"cam","set":"fridge","view":"low","spin":10},{"t":310.51,"on":"panel","what":"line","line":"end.d"},{"t":311.06,"on":"panel","what":"line","line":"end.e"},{"t":316,"on":"camera","what":"cam","set":"fridge","view":"default","spin":24}],"fp":"10e5fcff","narration":{"sync":[[0,0],[8.03,7.3],[16.03,14.3],[16.8,15],[18.78,16.8],[25.87,23.23],[39.96,36.04],[49.28,44.3],[50.05,45],[62.32,56.16],[68.36,61.3],[69.13,62],[110.93,100],[136.23,123],[164.83,149],[181.33,164],[215.43,195],[245.68,222.5],[260.94,236.38],[263.65,238.8],[264.42,239.5],[294.67,267],[318.87,289],[348.57,316]],"ends":{"title":15.8,"pairs":49.05,"walk":68.15,"fold":106.65,"cube":135,"cold":163,"chip":180.05,"wave":213,"bricks":243.65,"tools":263.4,"pulses":289.7,"ask":317.3,"end":342}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"The coldest map"},"ch.pairs":{"en":"Two genes"},"ch.walk":{"en":"The walk"},"ch.fold":{"en":"Three folds"},"ch.cube":{"en":"The cube"},"ch.cold":{"en":"The cold"},"ch.chip":{"en":"The chip"},"ch.wave":{"en":"The wave"},"ch.bricks":{"en":"Bricks"},"ch.tools":{"en":"Tools"},"ch.pulses":{"en":"Pulses"},"ch.ask":{"en":"Looks"},"ch.end":{"en":"Your turn"},"title.h":{"en":"The coldest map"},"title.a":{"en":"How a gene network fits on three qubits"},"title.a.say":{"en":"The bottom of this machine is about two hundred times colder than empty space."},"title.b":{"en":"A map of our genes, folded small enough for the coldest place we can build."},"title.b.say":{"en":"And down there, on a chip, there's room for a map. A map of our genes, folded very small. Let me show you how we get it in there."},"pairs.h":{"en":"It takes two"},"pairs.a":{"en":"Some diseases need <b>two</b> broken genes."},"pairs.a.say":{"en":"Some diseases need two broken genes. One alone does nothing. But both together, and you fall ill."},"pairs.b":{"en":"<b>{0}</b> genes in the real network make <b>{1} million</b> pairs."},"pairs.b.say":{"en":"So we have to look for pairs. And with sixteen thousand genes, that makes a hundred and twenty-nine million of them."},"pairs.c":{"en":"The map: a bead is a gene, a thread joins two whose proteins touch. This one is an example, made up for the story: <b>{2}</b> genes, <b>{3}</b> threads."},"pairs.c.say":{"en":"But we do have a map. Every bead on it is a gene. And a thread joins two, if their proteins touch."},"pairs.d":{"en":"Two walkers, one for each gene of a pair. Where patients' data would make them settle is where to look."},"pairs.d.say":{"en":"So we send out two walkers, one for each gene of a pair. They follow the threads. And wherever the patients' data would make them settle, that's where to look."},"walk.h":{"en":"Mostly at home"},"walk.a":{"en":"Gold: threads inside a neighborhood, <b>{4} %</b> of all."},"walk.a.say":{"en":"Watch how they go. More than half of the steps stay in the same neighborhood. Those are the gold threads."},"walk.b":{"en":"Blue: threads to another one, most often next door."},"walk.b.say":{"en":"The blue ones lead out of it. And most of those only go next door."},"walk.c":{"en":"To know roughly where a walker is, <b>eight</b> neighborhoods will do."},"walk.c.say":{"en":"So if I only want to know roughly where a walker is, the neighborhood will do. And there are just eight."},"fold.h":{"en":"Fold it three times"},"fold.a":{"en":"Fold it once, twice, and a third time."},"fold.a.say":{"en":"And that's why this map folds so well. Once. Twice. And a third time."},"fold.b":{"en":"Three folds, and all eight lie on top of each other."},"fold.b.say":{"en":"Now all eight neighborhoods lie on top of each other, in one small packet."},"fold.c":{"en":"Each crease gives a digit, 0 on one side, 1 on the other. Three digits are an address."},"fold.c.say":{"en":"And every crease gives them a digit. On this side, a zero. On the other side, a one. Three creases, three digits. So every neighborhood has its own address."},"fold.d":{"en":"Next door means: <b>one digit is different</b>. The last and the first are next door, too."},"fold.d.say":{"en":"Now look at two that are side by side. Only one digit changes. And from the last one, back round to the first, it's only one digit, too. So I can roll the map up, and it closes."},"cube.h":{"en":"Eight corners"},"cube.a":{"en":"Eight neighborhoods, the corners of a cube. Along an edge one digit changes."},"cube.a.say":{"en":"And there it is. Our map was a cube all along. Eight corners, eight neighborhoods. And along every edge, one digit changes."},"cube.b":{"en":"A tube is as wide as the traffic. The edges carry <b>{5} %</b> of it here, <b>{6} %</b> in the real network."},"cube.b.say":{"en":"The tubes are as wide as the traffic between them. Nearly eighty percent of it runs along the edges. In the real network, it's sixty-one."},"cube.c":{"en":"The single genes are gone. How to get around is still there."},"cube.c.say":{"en":"So we've lost the single genes. But we've kept how you get around."},"cold.h":{"en":"Down into the cold"},"cold.a":{"en":"One qubit for each fold. A qubit is a 0, a 1, or something of both."},"cold.a.say":{"en":"Three folds, three digits. And that's exactly what three qubits can hold. A qubit is a zero, or a one, or something of both."},"cold.b":{"en":"Every plate is colder than the one above: 50, 4, 1, 0.1 degrees above absolute zero."},"cold.b.say":{"en":"But a qubit can't stand any warmth. So down we go. Fifty degrees above absolute zero. Then four. Then one. Then a tenth."},"cold.c":{"en":"At the bottom: <b>0.01</b>. All the cables lead to one small chip."},"cold.c.say":{"en":"And here, at the very bottom, a hundredth of a degree. All these thin cables lead down to one little chip."},"chip.h":{"en":"Three little crosses"},"chip.a":{"en":"Three crosses of aluminum, each about a third of a millimeter wide: the qubits."},"chip.a.say":{"en":"Can you see the three crosses? They're made of aluminum, and each is smaller than a grain of sugar. Those are our qubits."},"chip.b":{"en":"q2 is the first fold, q1 the second, q0 the third."},"chip.b.say":{"en":"The first fold. The second. And the third."},"chip.c":{"en":"Together they hold the cube."},"chip.c.say":{"en":"Together, they can hold our cube."},"wave.h":{"en":"A walker, and a wave"},"wave.a":{"en":"Left: an ordinary walker spreads until it could be anywhere."},"wave.a.say":{"en":"So let's send a walker off. On the left, an ordinary one. It starts in this corner, and it spreads, and spreads, until it could be anywhere. It forgets where it came from."},"wave.b":{"en":"Right: on three qubits the walker is a wave. In step, waves add up. Out of step, they cancel. The color is the step."},"wave.b.say":{"en":"On the right, the same walk on three qubits. Here, the walker is a wave. It runs into every tube at once. And where two waves meet in step, it gets bright. Out of step, they cancel."},"wave.c":{"en":"It gathers in the corner farthest from its start: <b>{7} %</b>. The ordinary walker has {8} % there."},"wave.c.say":{"en":"And look. It's gathered right across the cube, in the corner farthest from home. An ordinary walker never does that."},"bricks.h":{"en":"Take it apart"},"bricks.a":{"en":"The cube, taken apart into simple moves: the ten largest."},"bricks.a.say":{"en":"But how do you tell a machine to do that? You take the cube apart, into simple moves."},"bricks.b":{"en":"<b>I</b>: stay. <b>X</b>: step across a fold."},"bricks.b.say":{"en":"This one says: stay where you are. This one: step across the third fold. The second. The first."},"bricks.c":{"en":"<b>XX</b>: across two folds at once. <b>Z</b>: no step, only a plus or a minus."},"bricks.c.say":{"en":"This one steps across two folds at once. And this one doesn't step at all. It only gives the corners a plus or a minus."},"bricks.d":{"en":"Ten bricks rebuild it but for <b>{9}</b>. (Physicists call them <i>Pauli strings</i>.)"},"bricks.d.say":{"en":"Put these ten back together, and you nearly have your cube again. Only seven percent are missing."},"tools.h":{"en":"What the machine is good at"},"tools.a":{"en":"Some moves are quick on a quantum computer, others are not."},"tools.a.say":{"en":"There's a catch, though. Some moves are quick on a quantum computer. Others take far too long."},"tools.b":{"en":"Only the quick ones stay. What is lost, from 0 to 1: <b>{10}</b> here, <b>{11}</b> in the real network."},"tools.b.say":{"en":"So we keep the quick ones, and drop the rest. And that costs us something. Here, about a third. In the real network, about half."},"tools.c":{"en":"Still the map, but a rougher one."},"tools.c.say":{"en":"It's still our map. Just a rougher one."},"pulses.h":{"en":"Six small turns"},"pulses.a":{"en":"A pulse of microwaves gives one qubit a small turn."},"pulses.a.say":{"en":"And that we can run. Here comes the first pulse, a tiny burst of microwaves. It gives one qubit a small turn."},"pulses.b":{"en":"Three turns, two that let neighbors feel each other, one last touch: a round of <b>{12}</b>."},"pulses.b.say":{"en":"Then the next. And the next. These ones let two neighbors feel each other. And one last touch."},"pulses.c":{"en":"One round moves the walker only a little, so it is played again and again: <b>{13}</b> rounds."},"pulses.c.say":{"en":"That's one round, and it's over in less than a millionth of a second. It moves our walker only a little. So we play it again. And again."},"ask.h":{"en":"Where is it?"},"ask.a":{"en":"One look gives one corner, and the wave is gone."},"ask.a.say":{"en":"Now we want to know where it is. But the moment we look, the wave is gone. All we get is one corner."},"ask.b":{"en":"So it is played and looked at <b>{14}</b> times: a pearl for every look."},"ask.b.say":{"en":"So we play it all again, and look again. And again. A thousand times."},"ask.c":{"en":"The pearls draw the wave: <b>{15}</b> of {14} in this corner."},"ask.c.say":{"en":"And there is our wave again, written in pearls. Nearly half of them lie in this one corner."},"end.h":{"en":"Your turn"},"end.a":{"en":"Three folds, three qubits."},"end.a.say":{"en":"So that's our map. Folded three times, and laid down in the coldest place we know how to build."},"end.b":{"en":"More folds make the map finer, but fewer of its moves are quick. And the patients' data come next."},"end.b.say":{"en":"It's a small beginning. With every fold more, the map gets finer, but fewer of its moves are quick ones. And the patients aren't on it yet. That comes next."},"end.c":{"en":"Send off a walker of your own."},"end.c.say":{"en":"Now it's your turn. Send off a walker of your own, and see where it goes."},"go":{"en":"Explore"},"credits":{"en":"The method and the figures it follows: Joel Hancock. The network drawn is an example, computed here in your browser. The cut into neighborhoods stands in for the authors' beam search. Numbers \"in the real network\" are from the authors' run on STRING v12.5. The walk on the chip is worked out in your browser, not measured on a machine. The refrigerator follows S. Krinner et al. (EPJ Quantum Technology, 2019), the chip R. Barends et al. (2013). Narration: a synthetic voice (Kokoro)."},"lbl.room":{"en":"Room temperature"},"lbl.mk":{"en":"0.01 degrees above absolute zero"},"lbl.f1":{"en":"first fold"},"lbl.f2":{"en":"second fold"},"lbl.f3":{"en":"third fold"},"lbl.ord":{"en":"An ordinary walker"},"lbl.wave":{"en":"The same walk, on three qubits"},"lbl.home":{"en":"home"},"lbl.far":{"en":"here: {7} % of the time"},"lbl.farO":{"en":"here: {8} %"},"lbl.count":{"en":"{15} of {14}"},"tab.walk":{"en":"Walk"},"tab.bricks":{"en":"Bricks"},"tab.pulses":{"en":"Pulses"},"tab.scenes":{"en":"Scenes"},"w.sub":{"en":"Pick a corner to start from, and let the walker go."},"w.sub.xr":{"en":"Point at a corner and press the trigger to start there."},"w.start":{"en":"It starts at"},"w.time":{"en":"Time"},"w.play":{"en":"Go"},"w.stop":{"en":"Stop"},"w.back":{"en":"From the start"},"w.kind":{"en":"Show"},"w.net":{"en":"Network"},"w.here":{"en":"Most likely at"},"w.across":{"en":"Across the cube"},"w.chance":{"en":"{0} % of the time"},"w.note":{"en":"Bright: the walker is likely there. The color is the wave's phase: same colors add up, opposite ones cancel."},"k.wave":{"en":"The wave"},"k.both":{"en":"Both walkers"},"k.keep":{"en":"Only the quick moves"},"b.sub":{"en":"Take bricks out of the cube, or put them back. The walk changes at once."},"b.left":{"en":"What is missing"},"b.scale":{"en":"from 0 (nothing) to 1"},"b.all":{"en":"All back"},"b.quick":{"en":"Only the quick ones"},"b.note":{"en":"I: stay. X: step across a fold. Z: a plus or a minus. Y: a step with a sign. The number says which fold: 2 the first, 1 the second, 0 the third."},"p.sub":{"en":"Play the six gates by hand, and watch the crosses and the cube."},"p.one":{"en":"One gate"},"p.round":{"en":"One round"},"p.auto":{"en":"All twelve"},"p.reset":{"en":"Back to the start"},"p.next":{"en":"Next"},"p.of":{"en":"gate {0} of 6, round {1}"},"p.turn":{"en":"a turn of {0}°"},"p.note":{"en":"Worked out in your browser for the example network, not measured on a machine."},"c.corner":{"en":"Corner {0}"},"c.genes":{"en":"{0} genes"},"scene.fridge":{"en":"The refrigerator"},"scene.fridge.about":{"en":"An open dilution refrigerator, six plates from room temperature to 0.01 K"},"scene.map":{"en":"The map"},"scene.map.about":{"en":"A gene network stitched on paper, to be folded"},"scene.cube":{"en":"The cube"},"scene.cube.about":{"en":"Eight neighborhoods and the traffic between them"},"scene.chip":{"en":"The chip"},"scene.chip.about":{"en":"Three qubits in a line, with their control lines"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['fridge', 'map', 'cube', 'chip'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, LK) and lens (sets/lens.js, LENS): engine/e7_app.js calls it.
const LOOK = { on: false, focus: 3.5, o: { linear: false, half: 400, exp: 1 }, v: new THREE.Vector3(), w: new THREE.Vector3(), sz: new THREE.Vector2() };
// a frame, the sets being up to date: the time, whether the lens finishes the picture, how large a point is, where the camera
// is focused (what it looks at, or nearer: a set says how far in front of that, params lens_near)
function lookFrame(t, xr) {
  if (!LOOK.on) { LOOK.on = true; const bin = new THREE.BufferGeometry(); bin.addEventListener('dispose', () => { LENS.dispose(); LK.drop(); }); const m = new THREE.Mesh(bin, new THREE.MeshBasicMaterial()); m.visible = false; GL.scene.add(m); BACK.make(GL.scene); }
  GL.stars.visible = false; const o = LOOK.o; o.linear = !xr && LENS.step > 0 && LENS.ok !== false;
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2 * (o.linear ? LENS.scale(LOOK.sz) : 1); LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); let a = 0, w = 1e-4; LENS.soft = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; LENS.soft = Math.max(LENS.soft, Math.min(1, 8 * b, 8 * (1 - b))); if (q.skin && b > .5) LOOK.focus = Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin); } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); }
  LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
LOOK.near = .96; LOOK.ap = .45;
// beside the page's panel only about three fifths of the width is free: the cube says how much further back it needs to be seen from
// there (its two walkers side by side, its row of bricks), the map and the chip by the view's own factor; on a narrow screen as the engine has it (GL.nf, NARROW)
const narrowK = () => { if (GL.wide && !GL.bare) { const on = k => { const s = GL.sets[k]; return s && s.group.visible && s.uA ? s.uA.value : 0; }, c = on('cube'), m = on('map'), h = on('chip') * (1 - .5 * c); return 1 + ((c ? (GL.sets.cube.page - 1) * c * (1 - h) : 0) + (GL.nf - 1) * (.8 * m + .55 * h)) / Math.max(1, c + m); } return GL.nf > 1 ? 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1) : 1; };
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// On a page a cube's name, a corner's tag and a brick's stand over their own cube or corner (or under it: the lower ones), centred on it, and not beside it, where it would lie over the next cube:
// placeLabels writes a tag 9 px to the right of its point and 11 above, so the point goes that and half the tag to the left. In a headset as everywhere
const ON_CORNER = /^([chb]\d+|topL?)$/, _lm = new THREE.Matrix4();
function labelPos(L, out) {
  const p = anchorOf(L.set, L.at); out.set(p[0], p[1], p[2]).applyMatrix4(GL.sets[L.set].group.matrix);
  const k = L.on || L.at; if (XR.on || L.set !== 'cube' || !L.el || !ON_CORNER.test(k)) return out;   // (on: explore mode's own tags, updateExtraLabels)
  if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
  const up = k[0] === 't' || k[0] !== 'b' && QW.corner(+k.slice(1))[1] > 0; if (!up && k[0] !== 'b' && GL.wide) return out;   // (a big cube's lower corners: under one stands the next one's ball)
  out.applyMatrix4(GL.world.matrixWorld).project(GL.camera);
  if (out.z < 1) { out.x -= (L.w + 18) / window.innerWidth; out.y += (up ? 1 : -1) * 18 / window.innerHeight; }
  return out.unproject(GL.camera).applyMatrix4(_lm.copy(GL.world.matrixWorld).invert());
}
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { map: { default: 1.5, read: 1.5, over: 1.5, hills: 1.3, fold: 1.45, tube: 1.3 }, cube: { default: 1.42, near: 1.85, round: 1.42, side: 1.42, two: 1.75, parts: 1.7 }, chip: { default: 1.3, cubeUp: 1.35, work: 1.35 }, fridge: { default: 1.4 } };
FIT.map = { default: [0, 0, 0, -.2, 0, 0], read: [0, 0, 0, -.2, 0, 0], over: [0, 0, 0, -.2, 0, 0] }; FIT.cube = { two: [0, 0, 0, -.24, 0, 0], parts: [0, 0, 0, -.12, 0, 0] };   // (beside the page's panel, a little to the right)
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';

// the numbers the story quotes: the example network's worked out here (QW, QMATH), the real run's looked up (QUBITS_DATA), none typed
// into the text. WAVE_T: the moment of the walk the story stops at
const WAVE_T = 12;
for (const k of ['map_walk', 'map_fan', 'cube_t', 'cube_looks', 'fridge_pulse', 'chip_t']) LIN.add(k);   // (clocks: they pass at an even pace)
const FACTS = (() => {
  const net = QMATH.network(QW.DEFAULT), A = QW.net(QW.DEFAULT), R = QUBITS_DATA, f2 = v => v.toFixed(2), pc = v => String(Math.round(100 * v)), o = QW.moment(), M = QW.of(A), at = (T, t, c) => { QW.at(T, t, o); return o.p[c]; }; let inn = 0; for (let e = 0; e < net.m; e++) if (A.code[net.edges[2 * e]] === A.code[net.edges[2 * e + 1]]) inn++;
  const far = 7 - QW.START, last = QW.rounds(A.trotter.odd, QW.START, CUBE_ROUNDS), looks = 1000; QW.at(last, last.n * last.dt, o); const seen = QW.looks(o.p, looks, 9).filter(c => c === far).length;
  return [num(R.network.genes), num(Math.round(QMATH.pairs(R.network.genes) / 1e6)), num(net.n), num(net.m), pc(inn / net.m), pc(A.cubeShare), String(R.cubeShare), pc(at(QW.walk(M, QW.START), WAVE_T, far)), pc(at(QW.hop(M, QW.START), WAVE_T, far)), f2(A.errors[10]), f2(A.fits.odd.residual), f2(R.residual.ours[R.residual.bits.indexOf(3)]), String(A.trotter.odd.length), String(CUBE_ROUNDS), num(looks), num(seen)];
})();

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line's name,
// data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact numbers, the
// voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
for (const k in TEXT.strings) if (k.startsWith('lbl.')) for (const l in TEXT.strings[k]) TEXT.strings[k][l] = TEXT.strings[k][l].replace(/\{(\d+)\}/g, (m, i) => FACTS[+i]);   // (a label's numbers)
function storyHTML() {
  const o = {}; for (const c of CH) { const h = `<h${c.key === 'title' ? 1 : 2} data-line="${c.key}.h" data-say="">${T(c.key + '.h')}</h${c.key === 'title' ? 1 : 2}>`; o[c.key] = h + ['a', 'b', 'c', 'd', 'e', 'f'].filter(k => TEXT.strings[c.key + '.' + k] || TEXT.strings[c.key + '.' + k + '.say']).map(k => TEXT.strings[c.key + '.' + k] ? line(c.key + '.' + k, FACTS, 'p', c.key === 'title' && k === 'a' ? 'lede' : '') : `<p data-line="${c.key}.${k}" data-say="${esc(T(c.key + '.' + k + '.say'))}" hidden></p>`).join(''); }
  o.end += `<p data-line="end.d" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="end.e" data-say="">${T('credits')}</p>`; return o;
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode, four tabs. Walk: a corner to start from and a walk to let go, as a wave, beside the ordinary one, or by the quick moves
// only. Bricks: the ten largest moves, taken out of the cube and put back, the walk changing with them. Pulses: the six gates of a round
// played by hand on the chip, the cube above it following. Scenes: every scene with its own controls. All of it is worked out here from the
// example network (QW, QMATH). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore
// mode"), less the parts this story writes itself, named on its line.
const SCENES = [
  ['cube', T('scene.cube'), T('scene.cube.about')],
  ['map', T('scene.map'), T('scene.map.about')],
  ['chip', T('scene.chip'), T('scene.chip.about')],
  ['fridge', T('scene.fridge'), T('scene.fridge.about')],
];
const TABS = ['walk', 'bricks', 'pulses', 'scenes'].map(k => [k, T('tab.' + k)]);
const GATES = QW.net(QW.DEFAULT).trotter.odd, GMAX = GATES.length * CUBE_ROUNDS;
// the shared state beyond the tab, the scene and the controls: the corner a walk starts from, whether it is running, its time, the
// bricks taken out (a bit each), the gates played
const XDEF = {
  start: { first: QW.START, kind: 'int', ok: i => i >= 0 && i < 8, set: (i, ui) => pickCorner(i, ui) },
  go: { first: 0, kind: 'int', ok: i => i === 0 || i === 1, set: (v, ui) => setGo(v, ui) },
  t: { first: 0, kind: 'num', num: { label: T('w.time'), min: 0, max: QW.TMAX, step: .05, text: v => v.toFixed(1) }, set: (v, ui) => setTime(v, ui) },
  out: { first: 0, kind: 'int', ok: i => i >= 0 && i < 1 << CUBE_NB, set: (v, ui) => setOut(v, ui) },
  gate: { first: 0, kind: 'int', ok: i => i >= 0 && i <= GMAX, set: (v, ui) => setGate(v, ui) },
};
// the shape of the shared state (the build records it in src/state-shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// this device's clocks: the walk's time while it runs (from X.t at t0), the gates' while they are played one after another
const RUN = { t0: 0, from: 0, t: 0, gate: 0, last: 0 }, PACE = 1.3;
const cubeNet = () => ctlValue('cube', ctlOf('cube', 'net')), cubeShow = () => ctlValue('cube', ctlOf('cube', 'show')), outs = () => { const o = []; for (let k = 0; k < CUBE_NB; k++) if (X.out >> k & 1) o.push(k); return o; };
const WM = QW.moment(), nowP = () => { const Z = api('cube').T(), S = cubeShow(); QW.at(S === 'keep' ? Z.kept : Z.wave, RUN.t, WM); return WM.p; };
const pct0 = v => Math.round(100 * v) + ' %', brickRow = () => { const A = QW.net(cubeNet()); return QMATH.order(A.c).slice(0, CUBE_NB).map(b => ({ b, name: QMATH.name(b, 3, { sub: true }), c: A.c.re[b], quick: A.kept.includes(b) })); };
const walkStats = () => { const p = nowP(); let m = 0; for (let c = 1; c < 8; c++) if (p[c] > p[m]) m = c; return [[T('w.here'), QW.bits(m), T('w.chance', Math.round(100 * p[m]))], [T('w.across'), QW.bits(7 - X.start), T('w.chance', Math.round(100 * p[7 - X.start]))]]; };
// how much of the cube is missing without the bricks taken out: the length of what is left out, over the cube's own
const missing = () => { const A = QW.net(cubeNet()), o = brickRow(); let a = 0, b = 0; for (let k = 0; k < A.c.re.length; k++) b += A.c.re[k] ** 2 + (A.c.im ? A.c.im[k] ** 2 : 0); for (const k of outs()) a += o[k].c ** 2; return Math.sqrt(a / b); };
const gateName = g => ({ RX: 'X', RZ: 'Z', RZZ: 'ZZ' })[g.type] + ' ' + g.qubits.map(q => 'q' + q).join(', '), degs = v => { const a = Math.abs(v * 180 / Math.PI); return a.toFixed(a < 9.95 ? 1 : 0); };
const pulseStats = () => { const n = X.gate, g = GATES[(n + GATES.length - 1) % GATES.length]; return [[T('p.one'), n ? gateName(g) : '–', n ? T('p.turn', degs(g.theta)) : ''], ['', String(n), n ? T('p.of', (n - 1) % GATES.length + 1, Math.ceil(n / GATES.length)) : '']]; };
const PANES = {
  walk: () => [{ sub: { page: T('w.sub'), xr: T('w.sub.xr') } }, { chips: () => [{ id: 'go:' + (X.go ? 0 : 1), label: X.go ? T('w.stop') : T('w.play'), on: !!X.go, act: () => setGo(X.go ? 0 : 1, true) }, { id: 'back', label: T('w.back'), act: () => { setGo(0); setTime(0, true); } }] }, { field: 't' }, { live: 'walk', stats: walkStats }, { ctl: ['cube', 'show'] }, { head: T('w.start'), chips: () => [...Array(8).keys()].map(c => ({ id: 'corner:' + c, label: QW.bits(c), on: X.start === c, act: () => pickCorner(c, true) })) }, { ctl: ['cube', 'net'] }, { note: T('w.note'), room: 40, lines: 4 }],
  bricks: () => { const o = brickRow(); return [{ sub: T('b.sub') }, { chips: () => o.map((q, k) => ({ id: 'brick:' + k, label: q.name + ' ' + (q.c < 0 ? '−' : '') + Math.abs(q.c).toFixed(2), on: !(X.out >> k & 1), act: () => setOut(X.out ^ 1 << k, true) })) }, { stats: () => [[T('b.left'), missing().toFixed(2), T('b.scale')]] }, { chips: () => [{ id: 'all', label: T('b.all'), act: () => setOut(0, true) }, { id: 'quick', label: T('b.quick'), act: () => setOut(o.reduce((s, q, k) => s | (q.quick ? 0 : 1 << k), 0), true) }, { id: 'go:' + (X.go ? 0 : 1), label: X.go ? T('w.stop') : T('w.play'), on: !!X.go, act: () => setGo(X.go ? 0 : 1, true) }] }, { note: T('b.note'), room: 40, lines: 4 }]; },
  pulses: () => [{ sub: T('p.sub') }, { chips: () => [{ id: 'g:1', label: T('p.one'), act: () => setGate(X.gate + 1, true) }, { id: 'g:6', label: T('p.round'), act: () => setGate(X.gate + GATES.length, true) }, { id: 'g:all', label: T('p.auto'), act: () => setGate(GMAX, true) }, { id: 'g:0', label: T('p.reset'), act: () => setGate(0, true) }] }, { stats: pulseStats }, { ctl: ['chip', 'view'] }, { note: T('p.note'), room: 40, lines: 3 }],
  scenes: () => [...sceneRows()],
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf numOf xSet setNum xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter
//#use _rc pickAt bindCanvas
//#use statsHtml
//#use vOf
const STEP = new Set(['cube_t', 'chip_t', 'cube_src', 'cube_pick', 'cube_sum', 'cube_looks', 'fridge_lit', 'fridge_pulse', 'map_walk', 'map_fan', 'map_mark']);
function ctlSound(k, key, v) { if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else sfxAct('step', k, null); }
function syncNums() {
  for (const k in NUM) { document.querySelectorAll(`[data-numv="${k}"]`).forEach(el => { el.textContent = NUM[k].text(numOf(k)); }); document.querySelectorAll(`input[data-num="${k}"]`).forEach(el => { if (document.activeElement !== el) el.value = sOf(NUM[k], numOf(k)); }); }
  document.querySelectorAll('[data-live="walk"]').forEach(el => { el.innerHTML = statsHtml(walkStats()); });
}
// what the panes add to a scene's targets: the clocks, the corner, the bricks taken out; the cube above the chip
function exploreMore(tg, c) {
  const n = performance.now(), dt = Math.min(.1, (n - RUN.last) / 1000); RUN.last = n;
  if (X.go) { RUN.t += dt * PACE; if (RUN.t >= QW.TMAX) { RUN.t = QW.TMAX; setGo(0); } if (n - RUN.t0 > 250) { RUN.t0 = n; X.t = Math.round(RUN.t * 20) / 20; syncNums(); } } else RUN.t += (X.t - RUN.t) * (1 - Math.exp(-dt * 8));
  const d = X.gate - RUN.gate; RUN.gate = d < 0 ? X.gate : Math.min(X.gate, RUN.gate + dt * (d > 7 ? 7 : .85));
  if (X.scene === 'cube') { const br = X.tab === 'bricks', two = !br && cubeShow() === 'both'; api('cube').choose(cubeNet(), X.start, outs()); tg.cube_t = RUN.t; tg.cube_parts = br ? 1 : 0; tg.cube_two = +two; if (RUN.two !== two) { if (RUN.two !== undefined && !br) flyTo(view('cube', two ? 'two' : 'default')); RUN.two = two; } }
  if (X.scene === 'chip') { api('cube').choose(QW.DEFAULT, QW.START, []); Object.assign(tg, { cube_a: 1, cube_two: 0, cube_keep: 0, cube_parts: 0, cube_small: 1, cube_src: 1, cube_wave: 1, cube_grow: 1, cube_t: RUN.gate, chip_t: RUN.gate, chip_on: 1, chip_play: d > 0 ? 1 : 0 }); }
  if (X.scene === 'fridge') tg.fridge_pulse = c.pulse === 'on' ? n / 1000 % 1000 + 2 : 0;
}
// --------------------------------------------------------------- actions --
function setGo(v, ui) { if (v === X.go) return; if (v) { if (X.t >= QW.TMAX) X.t = 0; RUN.t = X.t; } else X.t = Math.round(RUN.t * 20) / 20; X.go = v; if (ui) { sfxAct(v ? 'pick' : 'step', 'cube', 'middle'); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setTime(v, ui) { const t = clamp(Math.round(v * 20) / 20, 0, QW.TMAX); if (!Number.isFinite(t) || t === X.t) return; X.t = t; if (X.go) RUN.t = t; if (ui && X.scene !== 'cube') openScene('cube'); syncNums(); }
function pickCorner(i, ui) { if (i === X.start) return; X.start = i; X.t = 0; RUN.t = 0; if (ui) { sfxAct('pick', 'cube', 'c' + i); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setOut(v, ui) { if (v === X.out) return; const less = v > X.out; X.out = v; if (ui) { sfxAct(less ? 'drop' : 'snap', 'cube', 'middle'); if (X.scene !== 'cube') openScene('cube'); } renderAll(); }
function setGate(v, ui) { v = clamp(v, 0, GMAX); if (v === X.gate) return; if (ui && v > X.gate) sfxAct('pulse', 'chip', 'q0', { gain: .5 }); X.gate = v; if (ui && X.scene !== 'chip') openScene('chip'); renderAll(); }
// (a tab brings its scene with it)
function tabPicked(k) { const s = { walk: 'cube', bricks: 'cube', pulses: 'chip' }[k]; if (s && X.scene !== s) openScene(s); if (s === 'cube') flyTo(view('cube', k === 'bricks' ? 'parts' : cubeShow() === 'both' ? 'two' : 'default')); }
// ---------------------------------------------------------------- picking --
function pickWith(rc) { return APP.mode === 'explore' && GL.sets[X.scene] && X.scene === 'cube' ? api('cube').hit(rc) : null; }
function pickPos(h) { return h ? h.at : null; }
function pickText(h) { if (h.kind === 'brick') { const q = brickRow()[h.i]; return [q.name, (q.c < 0 ? '−' : '') + Math.abs(q.c).toFixed(2)]; } return [T('c.corner', QW.bits(h.i)), pct0(nowP()[h.i])]; }
function choosePick(h) { if (!h) return; if (h.kind === 'brick') setOut(X.out ^ 1 << h.i, true); else pickCorner(h.i, true); }
// the address at the corner a walk starts from, and at the one across
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
  const add = (set, on, b, rest, cls) => { const el = labelEl(`<b>${esc(b)}</b>${esc(rest)}`, cls); LBL.extra.push({ kind: 'extra', el, set, on, at: GL.sets[set].anchors[on], o: -1, txt: [b, rest, cls] }); };
  if (X.scene === 'cube') { add('cube', 'c' + X.start, QW.bits(X.start), '', 'cyn'); add('cube', 'c' + (7 - X.start), QW.bits(7 - X.start), '', ''); if (X.tab === 'bricks') brickRow().forEach((q, k) => add('cube', 'b' + k, q.name, '', '')); }
}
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
// The default headset part (tools/engine/defaults/e5_xr.js)
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use numRow
// The default panel (tools/engine/defaults/e6_panels.js)
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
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
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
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
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle applyTheme LOAD loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
// The default app (tools/engine/defaults/e7_app.js) with two of its parts as this story's own copies (a change to the engine's
// parts is brought over by hand), each with its own lines marked: frame, for the light and the lens (engine/e2_scene.js,
// sets/lens.js), and init, for a load step in which the lens compiles its shaders.
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    const v = storyCam(ts);
    GL.nf = v[6];
    if (xr) xrPlace(v, dt); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (this story's own lines: the light's uniforms and the page's lens, engine/e2_scene.js; a headset is always drawn straight)
  lookFrame(tSet, xr);
  LENS.aperture += ((APP.mode === 'explore' ? .16 : .30) - LENS.aperture) * .08;   // (by hand nothing far from the middle is lost to the blur)
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, tSet)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// everything goes to the graphics card while the story loads: each mesh drawn once, with each of its materials, into a target of one
// pixel by a camera that looks away. Without it the cell's 7 MB went there in the frame it first showed (251 ms on a Quest 3). A load
// step in slices: true while some are left
function sendOn() {
  const r = GL.renderer, t0 = performance.now(); let W = LOAD.send;
  if (!W) { W = LOAD.send = { q: [], sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(50, 1, .1, 10), rt: new THREE.WebGLRenderTarget(1, 1) }; W.cam.position.set(0, 1e5, 0); W.cam.lookAt(0, 2e5, 0); W.cam.updateMatrixWorld(); for (const k in GL.sets) GL.sets[k].group.traverse(o => { if (o.geometry && o.material) for (const m of [o.material].concat(o.userData.alt || [])) W.q.push([o, m]); }); }
  const was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear; r.xr.enabled = false; r.autoClear = false;
  try {
    r.setRenderTarget(W.rt);
    while (W.q.length && performance.now() - t0 < 24) { const [o, m] = W.q.shift(), m0 = o.material, v = o.visible; o.material = m; o.visible = true; W.sc.children = [o]; try { r.render(W.sc, W.cam); } finally { o.material = m0; o.visible = v; } }
  } catch (e) { W.q.length = 0; console.warn('send: stopped', e); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; W.sc.children = []; }
  if (!W.q.length) { W.rt.dispose(); LOAD.send = null; return false; }
  return true;
}

function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => LENS.warm(GL.renderer) === true, true],   // (this story's own step)
    ['Setting up the camera', sendOn, true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
});
