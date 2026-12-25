//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('mutation3d', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'mutation3d';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// MUT_DATA: the poster's numbers, typed in exactly from "Converting Mutation into a Machinery: DNA Substitution Models
// as Quantum Circuits" by Enes Berk Sakalli and Arndt von Haeseler (a draft of 26 Oct 2026, not in the repository) and
// from Enes's answers to our questions (27 Oct 2026). Everything else the story shows is computed live from example
// numbers (MMATH, sets/mmath.js). The story says "in the authors' test" wherever it uses these numbers. British spelling.
// Fields:
//   poster        the title, the authors and their institutes, the date of the draft, the six references (shortened, in
//                 the poster's order: [1] is refs[0])
//   fig1          Figure 1: the ancestor and its two descendants, and the swaps that make them (1-based positions,
//                 [position, from, to]); codes, the two qubits of each letter (|01> means first 0, then 1)
//   test          Figure 5 and the result (section "Result"): a synthetic stem of six pairs in three species, drawn as
//                 two rows: top the outgoing half 5' to 3', left to right; bottom the returning half under it, so top[i]
//                 pairs with bottom[i] (the loop is at the right end). broken: the pairs the figure marks as broken
//                 (1-based). tree: the species tree, the root the ancestor. truth: the true ancestor. rebuilt: one
//                 rebuilt ancestor per method, as the figure shows them. n: ancestors rebuilt per method; pairs: pairs
//                 in the stem; w: how much more likely a matching pair is than a mismatched one (the poster, and Enes:
//                 "eight times more likely than mismatched pairs"); intact: the share of rebuilt ancestors with all six
//                 pairs matching, per method (indep: letter by letter, coupled: the circuit with coupling, exact: the
//                 exact pair model); allSixPrior: Enes's words for how many ancestors have all six pairs matching
//                 (words only: no number was given)
//   pairsOk       the pairs that hold in a stem (the poster: A-T, C-G and G-T), both ways round
//   count         the combinations a pair model must track (the poster, "Result"): 16 for a pair, about a million for
//                 ten linked letters, against two qubits a letter (20 for ten)
const MUT_DATA = {
  poster: {
    title: 'Converting Mutation into a Machinery: DNA Substitution Models as Quantum Circuits',
    authors: [
      { name: 'Enes Berk Sakalli', inst: 'Ludwig Boltzmann Institute for Network Medicine at the University of Vienna' },
      { name: 'Arndt von Haeseler', inst: 'Center for Integrative Bioinformatics Vienna (CIBIV), Max Perutz Labs, University of Vienna and Medical University of Vienna' },
    ],
    date: '26 Oct 2026 (draft)',
    refs: [
      'Hadfield et al., Nextstrain, Bioinformatics 2018',
      'Arenas and Posada, Curr HIV Res 2010',
      'Schöniger and von Haeseler, Mol Phylogenet Evol 1994',
      'Doria-Rose et al., J Virol 2005',
      'Rolland et al., J Virol 2007',
      'Li et al., Oncogene 2026',
    ],
  },
  fig1: {
    ancestor: 'ACGTTAGC', d1: 'ACGTCGGC', d2: 'ACATTAGT',
    swaps: { d1: [[5, 'T', 'C'], [6, 'A', 'G']], d2: [[3, 'G', 'A'], [8, 'C', 'T']] },
    codes: { A: '00', C: '01', G: '10', T: '11' },
  },
  test: {
    species: {
      s1: { top: 'ATTACT', bottom: 'CGATAG', broken: [1, 5] },
      s2: { top: 'ATTACT', bottom: 'CTTTGA', broken: [1, 2, 3] },
      s3: { top: 'GTTACT', bottom: 'TGAGGC', broken: [4, 6] },
    },
    tree: '((s1, s2), s3)',
    truth: { top: 'GTTACT', bottom: 'TGATGC', broken: [6] },
    rebuilt: {
      indep: { top: 'ATTACT', bottom: 'CGATGC', broken: [1, 6] },
      coupled: { top: 'GTTACT', bottom: 'TGATGA', broken: [] },
      exact: { top: 'ATTACT', bottom: 'CGATGA', broken: [1] },
    },
    n: 2000, pairs: 6, w: 8,
    intact: { indep: 0.10, coupled: 0.43, exact: 0.20 },
    allSixPrior: 'about a quarter',
  },
  pairsOk: ['AT', 'TA', 'CG', 'GC', 'GT', 'TG'],
  count: { pair: 16, ten: 'about a million', tenQubits: 20 },
};

// MMATH: the maths of the mutation story, computed live from example numbers, as in the authors' own test (Enes Berk
// Sakalli: "for a test of the method these example numbers are fine, but for a real result they should be estimated
// from real sequences"). The poster's own numbers are MUT_DATA (sets/data.js); the story shows them only as "in the
// authors' test".
// Plain script: in packages/mutation/main.js it is pasted inside the story's closure before MUT_DATA (the build drops the
// module line at the end), so it reads MUT_DATA only when a function is called, never while it loads; in Node,
// require() or import it (packages/mutation/src/test-mmath.mjs checks it), with a copy of the few poster's facts it needs.
//
// What it does, in the order of the story:
// - letters are indices 0..3 for A, C, G, T; a letter's two qubits are its two bits, the first qubit the high bit
//   (A |00>, C |01>, G |10>, T |11>, as on the poster);
// - substitution models (GTR, and two simpler ones): the rate matrix Q, scaled so the mean rate is 1 (a branch length
//   is then the expected number of swaps per letter), and P(t) = e^(Qt) from the symmetric eigen-decomposition of
//   Pi^(1/2) Q Pi^(-1/2) (Jacobi); the mix along a path, and its point in the pyramid of mixes;
// - the two qubits of a mix (amplitudes, Bloch vectors from the reduced density matrices, seeded read-outs);
// - the circuit for one branch: a copy (two CNOTs) and a turn (two uniformly controlled RY rotations whose angles come
//   from P(t)), its decomposition into single-qubit RY turns and CNOTs (the Gray-code construction), and a small
//   state-vector simulator that checks it gives row `parent` of P(t);
// - the family tree in 3D, with every mutation simulated exactly under the model, and the poster's species tree;
// - pairs of letters: a reversible 16-state pair model, its P(t), the independent and the coupled stand-in, and the
//   rebuild of the ancestral stem by Felsenstein's pruning, sampled.
//
// The example values, and why. They were chosen so the example tells the poster's story in the same direction (the
// order letter by letter < exact < coupled is designed in, as the SPEC asks); none was tuned to hit its numbers:
// - the story's model ('uneven', GTR): exchangeabilities AC 1.0, AG 3.6, AT 0.7, CG 1.1, CT 4.2, GT 0.9: transitions
//   (A<->G, C<->T) swap several times as readily as the other swaps, as in real DNA; long-run shares A 0.32, C 0.18,
//   G 0.24, T 0.26: A the most common, as on the poster's picture of the pyramid. 'even' (JC69) and 'transitions'
//   (K80, kappa 4) are the textbook simpler rules.
// - the path: T_PATH = 1.6 swaps per letter, points 1 to 3 at 0.15, 0.45 and 1.0. From corner A the story's mix has
//   come about 17 %, 41 % and 65 % of the way to the long-run mix at the three points and 78 % at T_PATH (even the
//   simplest rule leaves 13 % at 1.6; the slow part here is purines against pyrimidines, as those swaps are rarer).
// - the family tree: branch lengths seeded between 0.15 and 0.45 swaps per letter for the first split, 0.1 and 0.5 for
//   the second and 0.05 and 0.6 for the tips, so the crown is about as tall as it is wide.
// - the species tree ((s1, s2), s3): root to n1 0.25, n1 to s1 0.2, n1 to s2 0.3, root to s3 0.45: long enough for the
//   1 to 5 changed letters (of 12) that set the species apart from the true ancestor in Figure 5, short enough that
//   the stem is still recognisably one stem.
// - the pair model: w = 8, the poster's (matching pairs eight times as likely); both letters changing at once at a
//   tenth of the product of their single rates (dbl = 0.1: rare, but allowed, as the poster says).
// - the coupled circuit: the poster does not give its parts in detail, so Pcoupled is OUR STAND-IN for it (the story
//   says so wherever it shows): the independent turn, then a step that weights every resulting pair by w if it matches
//   and renormalises, on every branch however short. Its root's prior is our choice too: its own long-run mix (where
//   its machine settles, branch after branch, at the tree's mean branch length), which favours pairs more than the
//   exact model's (94 % of pairs matching against 83 %). We kept it because that makes the stand-in favour pairs too
//   strongly, as the authors found of theirs, and so keeps the poster's order: with the exact model's mix as its prior
//   it would rebuild hardly more intact ancestors than letter by letter (12 % against 11 %) and far fewer than the
//   exact model (31 %), since each branch's weighting makes the species' broken pairs unlikely from a matching root.
// In this example (the story's model, w = 8) the exact chance that all six pairs of the rebuilt ancestor match is about
// 11 % letter by letter, 31 % with the exact pair model and 45 % with the coupled stand-in (2,000 sampled with seed 1:
// 10.9 %, 30.0 % and 46.1 %), and the long-run chance that all six match (allSixPrior) is about a third (0.33). The
// poster's test gives 10 %, 20 % and 43 %, and about a quarter. That the stand-in's 45 % lands near the authors' 43 %
// is chance: only its place above the exact model was chosen, no value was fitted to its size, and the story shows the
// poster's numbers only as the poster's.
const MMATH = (() => {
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
  // a number in [0, 1) from two integers, the same on every device (a read-out by index, a site's own stream)
  function hash(a, b) {
    let t = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x632BE5AB, 0x85EBCA77)) + 0x6D2B79F5 | 0;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const seedOf = (a, b) => Math.floor(hash(a, b) * 4294967296) | 0;
  const pop = v => { let c = 0; while (v) { v &= v - 1; c++; } return c; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // the poster's facts: MUT_DATA when it is loaded (read at call time: in the story it is pasted after this file),
  // else this copy of what the maths needs (the test checks the two agree)
  const COPY = {
    fig1: { ancestor: 'ACGTTAGC' },
    test: {
      species: { s1: { top: 'ATTACT', bottom: 'CGATAG' }, s2: { top: 'ATTACT', bottom: 'CTTTGA' }, s3: { top: 'GTTACT', bottom: 'TGAGGC' } },
      n: 2000, pairs: 6, w: 8,
    },
  };
  function data() {
    try { return typeof MUT_DATA !== 'undefined' ? MUT_DATA : COPY; } catch (e) { return COPY; }   // (not yet initialised)
  }

  // ------------------------------------------------------------------ letters
  const LETTERS = 'ACGT';
  const CODES = ['00', '01', '10', '11'];
  const KETS = CODES.map(c => `|${c}⟩`);
  const idx = ch => LETTERS.indexOf(ch);
  const bits = i => [i >> 1, i & 1];                     // [first qubit, second qubit]
  const toIdx = s => Uint8Array.from(s, idx);
  const toStr = a => Array.from(a, i => LETTERS[i]).join('');

  // ------------------------------------------------------------------ linear algebra
  // eigen-decomposition of a symmetric n x n matrix by cyclic Jacobi rotations: { vals, vecs } with eigenvector k in
  // column k (vecs[i * n + k])
  function eigSym(A, n) {
    const a = Float64Array.from(A), v = new Float64Array(n * n);
    for (let i = 0; i < n; i++) v[i * n + i] = 1;
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p * n + q] * a[p * n + q];
      if (off < 1e-32) break;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q];
        if (Math.abs(apq) < 1e-300) continue;
        const th = (a[q * n + q] - a[p * n + p]) / (2 * apq);
        const t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const kp = a[k * n + p], kq = a[k * n + q]; a[k * n + p] = c * kp - s * kq; a[k * n + q] = s * kp + c * kq; }
        for (let k = 0; k < n; k++) { const pk = a[p * n + k], qk = a[q * n + k]; a[p * n + k] = c * pk - s * qk; a[q * n + k] = s * pk + c * qk; }
        for (let k = 0; k < n; k++) { const kp = v[k * n + p], kq = v[k * n + q]; v[k * n + p] = c * kp - s * kq; v[k * n + q] = s * kp + c * kq; }
      }
    }
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = a[i * n + i];
    return { vals, vecs: v };
  }
  // a reversible rate matrix Q (n x n, row to column) with long-run shares pi, ready for e^(Qt): S = Pi^(1/2) Q
  // Pi^(-1/2) is symmetric, S = V L V^T, so e^(Qt) = Pi^(-1/2) V e^(Lt) V^T Pi^(1/2) = U e^(Lt) W
  function prepRev(Q, pi, n) {
    const sq = Float64Array.from(pi, Math.sqrt), S = new Float64Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) S[i * n + j] = sq[i] * Q[i * n + j] / sq[j];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) S[i * n + j] = S[j * n + i] = (S[i * n + j] + S[j * n + i]) / 2;
    const { vals, vecs } = eigSym(S, n), U = new Float64Array(n * n), W = new Float64Array(n * n);
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { U[i * n + k] = vecs[i * n + k] / sq[i]; W[k * n + i] = vecs[i * n + k] * sq[i]; }
    return { n, vals, U, W, ex: new Float64Array(n) };
  }
  // row r of e^(Qt) into out (from out[o]); exactly the identity at t = 0, never below 0 (rounding)
  function expRow(e, r, t, out, o = 0) {
    const n = e.n;
    if (!(t > 0)) { for (let j = 0; j < n; j++) out[o + j] = j === r ? 1 : 0; return out; }
    for (let k = 0; k < n; k++) e.ex[k] = Math.exp(e.vals[k] * t);
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += e.U[r * n + k] * e.ex[k] * e.W[k * n + j];
      out[o + j] = s > 0 ? s : 0;
    }
    return out;
  }
  function expAll(e, t, out) {
    const n = e.n;
    out = out || new Float64Array(n * n);
    for (let r = 0; r < n; r++) expRow(e, r, t, out, r * n);
    return out;
  }

  // ------------------------------------------------------------------ substitution models
  // r: exchangeabilities in the order AC, AG, AT, CG, CT, GT; pi: long-run shares of A, C, G, T
  const MODELS = [
    { key: 'even', name: 'All swaps alike', note: 'Every letter swaps for every other equally readily, and all four are equally common in the long run (JC69).',
      r: [1, 1, 1, 1, 1, 1], pi: [0.25, 0.25, 0.25, 0.25] },
    { key: 'transitions', name: 'A↔G and C↔T faster', note: 'A and G swap, and C and T swap, four times as readily as other pairs of letters; all four equally common in the long run (K80, κ = 4).',
      r: [1, 4, 1, 1, 4, 1], pi: [0.25, 0.25, 0.25, 0.25] },
    { key: 'uneven', name: 'The story\'s example', note: 'Each pair of letters swaps at its own rate, and the letters differ in how common they are in the long run (GTR). Example numbers.',
      r: [1.0, 3.6, 0.7, 1.1, 4.2, 0.9], pi: [0.32, 0.18, 0.24, 0.26] },
  ];
  const DEFAULT = 'uneven';
  const PAIRS6 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];   // the order of r
  // a model by key, by index (0 even, 1 transitions, 2 uneven) or as an object ({ r, pi })
  function model(m) {
    if (m == null) m = DEFAULT;
    if (typeof m === 'number') return MODELS[m] || MODELS[2];
    if (typeof m === 'string') return MODELS.find(x => x.key === m) || MODELS[2];
    return m;
  }
  const prepCache = new Map(), objCache = new WeakMap();
  // per model: the scaled Q, its long-run shares, mu (the unscaled mean rate) and its eigen-decomposition
  function prep(m) {
    const mo = model(m), hit = mo.key ? prepCache.get(mo.key) : objCache.get(mo);
    if (hit) return hit;
    const ps = mo.pi.reduce((a, b) => a + b, 0), pi = Float64Array.from(mo.pi, v => v / ps), Qm = new Float64Array(16);
    PAIRS6.forEach(([i, j], k) => { Qm[i * 4 + j] = mo.r[k] * pi[j]; Qm[j * 4 + i] = mo.r[k] * pi[i]; });
    let mu = 0;
    for (let i = 0; i < 4; i++) { let s = 0; for (let j = 0; j < 4; j++) if (j !== i) s += Qm[i * 4 + j]; Qm[i * 5] = -s; mu += pi[i] * s; }
    for (let k = 0; k < 16; k++) Qm[k] /= mu;
    const e = { model: mo, Q: Qm, pi, mu, eig: prepRev(Qm, pi, 4) };
    if (mo.key) prepCache.set(mo.key, e); else objCache.set(mo, e);
    return e;
  }
  // the 4 x 4 rate matrix (row i to column j), mean rate sum pi_i (-Q_ii) = 1
  const Q = m => Float64Array.from(prep(m).Q);
  const pi = m => Float64Array.from(prep(m).pi);
  // P(t) = e^(Qt): the chance a letter i becomes j along a branch of length t
  const P = (m, t, out) => expAll(prep(m).eig, t, out);

  // ------------------------------------------------------------------ the path and the pyramid
  const T_PATH = 1.6, POINTS = [0.15, 0.45, 1.0];
  // the mix after t, starting from the pure letter `start` (row `start` of P(t)); per frame: give it out
  const path = (m, start, t, out) => expRow(prep(m).eig, start, t, out || new Float64Array(4));
  // a regular tetrahedron of edge 1.6 centred on the origin: A at the top, C front left, G at the back, T front right
  // (the story faces +z)
  const CORNERS = (() => {
    const E = 1.6, R = E * Math.sqrt(6) / 4, b = E / Math.sqrt(3), y = -R / 3;
    return [[0, R, 0], [-E / 2, y, b / 2], [0, y, -b], [E / 2, y, b / 2]];
  })();
  function simplex(p, out) {
    out = out || [0, 0, 0];
    out[0] = out[1] = out[2] = 0;
    for (let i = 0; i < 4; i++) for (let d = 0; d < 3; d++) out[d] += p[i] * CORNERS[i][d];
    return out;
  }

  // ------------------------------------------------------------------ qubits
  const amps = p => Array.from(p, v => Math.sqrt(Math.max(v, 0)));
  // the two qubits' Bloch vectors of the state sum sqrt(p_i) |i>: x, y, z of the first qubit, then of the second
  // (y is 0: the amplitudes are real; z +1 is 0, up; length 1 for a pure letter, shorter when the two depend on each
  // other)
  function bloch(p, out) {
    out = out || new Float64Array(6);
    const a0 = Math.sqrt(Math.max(p[0], 0)), a1 = Math.sqrt(Math.max(p[1], 0)), a2 = Math.sqrt(Math.max(p[2], 0)), a3 = Math.sqrt(Math.max(p[3], 0));
    const n = (a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3) || 1;
    out[0] = 2 * (a0 * a2 + a1 * a3) / n; out[1] = 0; out[2] = (a0 * a0 + a1 * a1 - a2 * a2 - a3 * a3) / n;
    out[3] = 2 * (a0 * a1 + a2 * a3) / n; out[4] = 0; out[5] = (a0 * a0 + a2 * a2 - a1 * a1 - a3 * a3) / n;
    return out;
  }
  // the k-th read-out of the mix p (a letter index): the same on every device for the same seed and k
  function sample(p, seed, k) {
    const s = p[0] + p[1] + p[2] + p[3];
    let u = hash(seed, k) * s;
    for (let i = 0; i < 3; i++) { if (u < p[i]) return i; u -= p[i]; }
    return 3;
  }

  // ------------------------------------------------------------------ the circuit for one branch
  // wires top to bottom: the parent's two qubits p1, p0, the child's c1, c0; a basis state is 8 p1 + 4 p0 + 2 c1 + c0
  const WIRES = ['p1', 'p0', 'c1', 'c0'];
  const bitOf = w => 3 - WIRES.indexOf(w);
  // the RY angle that turns |b> into sqrt(a0)|0> + sqrt(a1)|1> (a0, a1 >= 0, up to a common factor; 0 when both are 0)
  const ryTo = (b, a0, a1) => (b ? -2 * Math.atan2(Math.sqrt(a0), Math.sqrt(a1)) : 2 * Math.atan2(Math.sqrt(a1), Math.sqrt(a0))) || 0;
  const P16 = new Float64Array(16), A12 = new Float64Array(12);
  // the turn's 12 angles at branch length t: [0..3] c1's by the parent's letter i, [4..11] c0's by 2 i + c1. After the
  // copy the child is |i>; these take it to sum_j sqrt(P_ij(t)) |j> with non-negative amplitudes: all 0 at t = 0
  function angles(m, t, out) {
    out = out || new Float64Array(12);
    const Pm = P(m, t, P16);
    for (let i = 0; i < 4; i++) {
      const r = i * 4, b1 = i >> 1, b0 = i & 1;
      out[i] = ryTo(b1, Pm[r] + Pm[r + 1], Pm[r + 2] + Pm[r + 3]);
      for (let c = 0; c < 2; c++) out[4 + 2 * i + c] = ryTo(b0, Pm[r + 2 * c], Pm[r + 2 * c + 1]);
    }
    return out;
  }
  // the circuit: the copy (two CNOTs), then the turn (two uniformly controlled RY rotations)
  function circuit(m, t) {
    const a = angles(m, t);
    return {
      wires: WIRES.slice(), t,
      gates: [
        { type: 'CNOT', part: 'copy', ctrl: 'p1', tgt: 'c1' },
        { type: 'CNOT', part: 'copy', ctrl: 'p0', tgt: 'c0' },
        { type: 'MRY', part: 'turn', tgt: 'c1', ctrls: ['p1', 'p0'], thetas: Array.from(a.subarray(0, 4)) },
        { type: 'MRY', part: 'turn', tgt: 'c0', ctrls: ['p1', 'p0', 'c1'], thetas: Array.from(a.subarray(4, 12)) },
      ],
    };
  }
  // a gate as single-qubit RY turns and CNOTs: a uniformly controlled RY with k controls becomes 2^k RY and 2^k CNOT
  // (the Gray-code construction): RY(alpha_j) then a CNOT from the control whose bit changes between gray(j) and
  // gray(j + 1), so control state x turns by sum_j (-1)^|x & gray(j)| alpha_j; alpha solves that for the thetas
  function decompose(g) {
    if (g.type !== 'MRY') return [Object.assign({}, g)];
    const k = g.ctrls.length, N = 1 << k, gray = j => j ^ (j >> 1), out = [];
    for (let j = 0; j < N; j++) {
      let a = 0;
      for (let x = 0; x < N; x++) a += (pop(x & gray(j)) & 1 ? -1 : 1) * g.thetas[x];
      out.push({ type: 'RY', part: g.part, tgt: g.tgt, theta: a / N });
      const d = gray(j) ^ gray((j + 1) % N);
      if (d) out.push({ type: 'CNOT', part: g.part, ctrl: g.ctrls[k - 1 - Math.log2(d)], tgt: g.tgt });
    }
    return out;
  }
  // runs gates on a 4-qubit state vector (real amplitudes: every gate here is real)
  function run(gates, st) {
    for (const g of gates) {
      const tb = 1 << bitOf(g.tgt);
      for (let s = 0; s < 16; s++) {
        if (s & tb) continue;
        const s1 = s | tb;
        if (g.type === 'CNOT') { if (s & (1 << bitOf(g.ctrl))) { const v = st[s]; st[s] = st[s1]; st[s1] = v; } continue; }
        let th = g.theta;
        if (g.type === 'MRY') { let x = 0; for (const c of g.ctrls) x = 2 * x + (s >> bitOf(c) & 1); th = g.thetas[x]; }
        const c = Math.cos(th / 2), sn = Math.sin(th / 2), v0 = st[s], v1 = st[s1];
        st[s] = c * v0 - sn * v1; st[s1] = sn * v0 + c * v1;
      }
    }
    return st;
  }
  // the child's read-out chances when the parent is the letter `parent`: a state-vector run of the circuit (simple:
  // of its decomposition); equals row `parent` of P(t)
  function simulate(m, t, parent, simple) {
    let gates = circuit(m, t).gates;
    if (simple) gates = gates.flatMap(decompose);
    const st = new Float64Array(16), out = new Float64Array(4);
    st[parent << 2] = 1;
    run(gates, st);
    for (let s = 0; s < 16; s++) out[s & 3] += st[s] * st[s];
    return out;
  }
  // one number for the gears: the mean |theta| of the turn, each c0 angle weighted by the share of the state it acts
  // on (in a plain mean the angles for the c1 value not yet reached would jump at t = 0+, though they act on nothing);
  // 0 at t = 0, growing with t
  function turnAngle(m, t) {
    const a = angles(m, t, A12), Pm = P16;
    let s = 0;
    for (let i = 0; i < 4; i++) {
      const r = i * 4, q0 = Pm[r] + Pm[r + 1], q1 = Pm[r + 2] + Pm[r + 3];
      s += (Math.abs(a[i]) + q0 * Math.abs(a[4 + 2 * i]) + q1 * Math.abs(a[5 + 2 * i])) / 2;
    }
    return s / 4;
  }

  // ------------------------------------------------------------------ trees
  // nodes { id, parent (-1 at the root), len (expected swaps per letter on the branch into it), kids, pos: [x, y, z],
  // depth, tip (index or -1), seq, branch (index of the branch into it, -1 at the root) }; branches { id, from, to, len,
  // depth, muts }. Branch b leads into node b + 1 (nodes are numbered level by level).
  const ROOT = [0, -1, 0], RISE = 1.6, TOP = 1.2;
  function node(nodes, parent, depth, az, rad) {
    const id = nodes.length;
    nodes.push({ id, parent, len: 0, kids: [], pos: [0, 0, 0], depth, tip: -1, seq: '', branch: id - 1, az, rad });
    if (parent >= 0) nodes[parent].kids.push(id);
    return id;
  }
  function place(nodes, unit) {
    for (const n of nodes) {
      if (n.parent < 0) { n.pos = ROOT.slice(); continue; }
      const p = nodes[n.parent];
      n.pos = [n.rad * Math.cos(n.az), p.pos[1] + n.len * unit, n.rad * Math.sin(n.az)];
    }
  }
  // the family tree: three levels of splits (8 tips, 14 branches). Layout: the root at (0, -1, 0); a child sits above
  // its parent by its branch length x 1.6 (heights are change: tips end at different heights; less than 1.6 only when
  // a tall seed would pass y = 1.2) and out from the vertical axis, farther the deeper (radii about 0.38, 0.78, 1.12);
  // the first split along x, each deeper split round its parent's direction (+-45 then +-22.5 degrees, a little
  // seeded jitter), so the eight tips stand evenly round the vertical: a round crown, never in a plane. The speed
  // scales the branch lengths (and the mutations) but not the drawing, so a tree keeps its shape: tree.unit is the
  // drawn height of one swap per letter.
  function familyTree(seed = 1, speed = 1, m = DEFAULT) {
    const r = rng(seed), e = prep(m), nodes = [], LEN = [[0.15, 0.45], [0.1, 0.5], [0.05, 0.6]];
    const RAD = [0, 0.38, 0.78, 1.12], SPREAD = [0, Math.PI / 2, Math.PI / 4, Math.PI / 8];
    const root = node(nodes, -1, 0, Math.PI / 2, 0);
    for (let d = 1; d <= 3; d++) {
      for (const p of nodes.filter(n => n.depth === d - 1)) for (const side of [-1, 1]) {
        const lo = LEN[d - 1][0], hi = LEN[d - 1][1], len = lo + (hi - lo) * r();
        const az = p.az + side * SPREAD[d] + (r() - 0.5) * 0.24, rad = RAD[d] * (1 + (r() - 0.5) * 0.1);
        nodes[node(nodes, p.id, d, az, rad)].len = len;
      }
    }
    let tip = 0, deep = 0;
    for (const n of nodes) {
      if (!n.kids.length) n.tip = tip++;
      n.path = n.parent < 0 ? 0 : nodes[n.parent].path + n.len;
      deep = Math.max(deep, n.path);
    }
    const unit = Math.min(RISE, (TOP - ROOT[1]) / deep);
    place(nodes, unit);
    // the mutations: each site follows the model exactly (waiting times and jumps of the Markov chain) along the branch,
    // from its own seeded stream
    const Qm = e.Q, branches = [];
    nodes[root].seq = data().fig1.ancestor;
    for (const n of nodes) {
      delete n.path;
      if (n.parent < 0) continue;
      n.len *= speed;
      const b = n.id - 1, from = toIdx(nodes[n.parent].seq), muts = [];
      for (let site = 0; site < from.length; site++) {
        const rs = rng(seedOf(seed * 131 + b, site));
        let x = from[site], tau = 0;
        for (;;) {
          const rate = -Qm[x * 5];
          tau += -Math.log(1 - rs()) / rate;
          if (tau >= n.len) break;
          let u = rs() * rate, y = 0;
          for (y = 0; y < 4; y++) { if (y === x) continue; if (u < Qm[x * 4 + y]) break; u -= Qm[x * 4 + y]; }
          if (y > 3) y = x === 3 ? 2 : 3;   // (rounding at the very end)
          muts.push({ at: tau / n.len, site, from: x, to: y });
          x = y;
        }
        from[site] = x;
      }
      muts.sort((a, c) => a.at - c.at);
      n.seq = toStr(from);
      branches.push({ id: b, from: n.parent, to: n.id, len: n.len, depth: n.depth, muts });
    }
    // a long and a short branch to point at: the longest whose swaps are at least three quarters of what its length
    // leads one to expect, and the shortest with at most that many (chance can give a long branch one swap and a short
    // one four; the story's point is the expected count)
    const byLen = branches.slice().sort((a, b) => a.len - b.len), L = nodes[root].seq.length;
    const long = byLen.slice().reverse().find(b => b.muts.length >= 0.75 * b.len * L) || byLen[byLen.length - 1];
    const short = byLen.find(b => b.muts.length <= Math.max(1, b.len * L) && b.muts.length < long.muts.length) || byLen[0];
    return { kind: 'family', seed, speed, model: e.model.key, nodes, branches, root, tips: tip, unit: unit / speed,
      longest: byLen[byLen.length - 1].id, shortest: byLen[0].id, highlight: { long: long.id, short: short.id } };
  }
  // the poster's species tree ((s1, s2), s3) with example branch lengths, laid out the same way: the root's split along
  // a line from front right to back left, n1's two tips round the vertical from it, so the three tips stand about 120
  // degrees apart (s1 front left, s2 at the back, s3 front right); the tips' stems are Figure 5's
  function speciesTree() {
    const sp = data().test.species, nodes = [], deg = Math.PI / 180;
    const root = node(nodes, -1, 0, 0, 0);
    const n1 = node(nodes, root, 1, 210 * deg, 0.42), s3 = node(nodes, root, 1, 30 * deg, 0.9);
    const s1 = node(nodes, n1, 2, 150 * deg, 0.9), s2 = node(nodes, n1, 2, 270 * deg, 0.9);
    const LEN = { [n1]: 0.25, [s3]: 0.45, [s1]: 0.2, [s2]: 0.3 }, NAME = ['root', 'n1', 's3', 's1', 's2'];
    for (const n of nodes) { n.len = LEN[n.id] || 0; n.name = NAME[n.id]; n.seq = null; }
    place(nodes, RISE);
    [[s1, 's1'], [s2, 's2'], [s3, 's3']].forEach(([id, k], i) => {
      const n = nodes[id];
      n.tip = i; n.stem = { top: sp[k].top, bottom: sp[k].bottom }; n.seq = sp[k].top + sp[k].bottom;
    });
    const branches = nodes.filter(n => n.parent >= 0).map(n => ({ id: n.id - 1, from: n.parent, to: n.id, len: n.len, depth: n.depth, muts: [] }));
    return { kind: 'species', nodes, branches, root, tips: 3, unit: RISE, tipIds: [s1, s2, s3] };
  }
  const br = (tree, b) => (typeof b === 'number' ? tree.branches[b] : b);
  // a point on a branch's smooth curve (u 0 at the parent, 1 at the child): it leaves the parent upwards, bends
  // outwards and arrives nearly upright (a cubic Bezier, monotone in height)
  function curve(tree, b, u, out) {
    const B = br(tree, b), p0 = tree.nodes[B.from].pos, p3 = tree.nodes[B.to].pos, dy = p3[1] - p0[1], v = 1 - u;
    const w0 = v * v * v, w1 = 3 * v * v * u, w2 = 3 * v * u * u, w3 = u * u * u;
    out = out || [0, 0, 0];
    for (let d = 0; d < 3; d++) {
      const c1 = p0[d] + (d === 1 ? 0.5 * dy : 0), c2 = d === 1 ? p3[1] - 0.35 * dy : p3[d] - 0.15 * (p3[d] - p0[d]);
      out[d] = w0 * p0[d] + w1 * c1 + w2 * c2 + w3 * p3[d];
    }
    return out;
  }
  // its direction there (not normalised)
  function tangent(tree, b, u, out) {
    const B = br(tree, b), p0 = tree.nodes[B.from].pos, p3 = tree.nodes[B.to].pos, dy = p3[1] - p0[1], v = 1 - u;
    out = out || [0, 0, 0];
    for (let d = 0; d < 3; d++) {
      const c1 = p0[d] + (d === 1 ? 0.5 * dy : 0), c2 = d === 1 ? p3[1] - 0.35 * dy : p3[d] - 0.15 * (p3[d] - p0[d]);
      out[d] = 3 * v * v * (c1 - p0[d]) + 6 * v * u * (c2 - c1) + 3 * u * u * (p3[d] - c2);
    }
    return out;
  }
  // the sequence riding up branch b at u (its mutations up to there applied): letter indices into out
  function seqAt(tree, b, u, out) {
    const B = br(tree, b), s = tree.nodes[B.from].seq;
    out = out || new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = idx(s[i]);
    for (const mu of B.muts) { if (mu.at > u) break; out[mu.site] = mu.to; }
    return out;
  }

  // ------------------------------------------------------------------ pairs
  // the pairs that hold: A-T, C-G, G-T, both ways round
  const OKS = new Uint8Array(16);
  [[0, 3], [1, 2], [2, 3]].forEach(([x, y]) => { OKS[4 * x + y] = OKS[4 * y + x] = 1; });
  const ok = (x, y) => OKS[4 * (typeof x === 'string' ? idx(x) : x) + (typeof y === 'string' ? idx(y) : y)] === 1;
  const pairState = (x, y) => 4 * x + y;
  // the pairs of a stem that do not hold (0-based)
  const brokenPairs = (top, bottom) => [...top].map((c, i) => (ok(c, bottom[i]) ? -1 : i)).filter(i => i >= 0);
  const pairCache = new Map();
  const mkey = m => { const mo = model(m); return mo.key || JSON.stringify([mo.r, mo.pi]); };
  // a reversible pair model on the 16 states 4x + y: long-run share pi_xy ~ pi_x pi_y m(xy), m = w for a matching pair
  // and 1 otherwise; one letter changing: Q_xx' sqrt(m(x'y) / m(xy)) (Q the single letters' scaled rates); both at
  // once: dbl Q_xx' Q_yy' sqrt(m(x'y') / m(xy)); detailed balance holds by construction; scaled so the expected number
  // of letter changes per letter per unit time is 1 at the long-run mix. -> { Q (256), pi (16), w, dbl, eig }
  function pairModel(m, w = 8, dbl = 0.1) {
    const key = `${mkey(m)}|${w}|${dbl}`;
    if (pairCache.has(key)) return pairCache.get(key);
    const e = prep(m), q = e.Q, mm = s => (OKS[s] ? w : 1), Qp = new Float64Array(256), pp = new Float64Array(16);
    let z = 0;
    for (let s = 0; s < 16; s++) z += (pp[s] = e.pi[s >> 2] * e.pi[s & 3] * mm(s));
    for (let s = 0; s < 16; s++) pp[s] /= z;
    let changes = 0;
    for (let s = 0; s < 16; s++) {
      const x = s >> 2, y = s & 3;
      for (let s2 = 0; s2 < 16; s2++) {
        if (s2 === s) continue;
        const x2 = s2 >> 2, y2 = s2 & 3, f = Math.sqrt(mm(s2) / mm(s));
        const rate = y2 === y ? q[x * 4 + x2] * f : x2 === x ? q[y * 4 + y2] * f : dbl * q[x * 4 + x2] * q[y * 4 + y2] * f;
        Qp[s * 16 + s2] = rate;
        changes += pp[s] * rate * ((x !== x2) + (y !== y2)) / 2;
      }
    }
    for (let s = 0; s < 16; s++) {
      let sum = 0;
      for (let s2 = 0; s2 < 16; s2++) if (s2 !== s) sum += (Qp[s * 16 + s2] /= changes);
      Qp[s * 17] = -sum;
    }
    const pm = { Q: Qp, pi: pp, w, dbl, eig: prepRev(Qp, pp, 16) };
    pairCache.set(key, pm);
    return pm;
  }
  // e^(Q t) of the pair model (16 x 16, row to column)
  const Ppair = (m, w = 8, t = 0, dbl = 0.1, out) => expAll(pairModel(m, w, dbl).eig, t, out);
  const P4 = new Float64Array(16);
  // letter by letter: P(t) (x) P(t)
  function Pindep(m, t, out) {
    out = out || new Float64Array(256);
    const p = P(m, t, P4);
    for (let s = 0; s < 16; s++) for (let s2 = 0; s2 < 16; s2++) out[s * 16 + s2] = p[(s >> 2) * 4 + (s2 >> 2)] * p[(s & 3) * 4 + (s2 & 3)];
    return out;
  }
  // OUR STAND-IN for the authors' coupled circuit: the independent turn, then a coupling that weights each resulting
  // pair by w if it matches and normalises each row, so every branch favours matching pairs w times, however short it
  // is: too strongly, by design, as the authors found of theirs
  function Pcoupled(m, w = 8, t = 0, out) {
    out = Pindep(m, t, out);
    for (let s = 0; s < 16; s++) {
      let z = 0;
      for (let s2 = 0; s2 < 16; s2++) z += (out[s * 16 + s2] *= OKS[s2] ? w : 1);
      for (let s2 = 0; s2 < 16; s2++) out[s * 16 + s2] /= z;
    }
    return out;
  }
  // the long-run share of matching pairs, and the chance that all six pairs of a stem match
  function matchShare(m, w = 8) {
    const p = pairModel(m, w).pi;
    let s = 0;
    for (let k = 0; k < 16; k++) if (OKS[k]) s += p[k];
    return s;
  }
  const allSixPrior = (m, w = 8) => Math.pow(matchShare(m, w), data().test.pairs || 6);

  // ------------------------------------------------------------------ rebuilding the ancestor
  const METHODS = ['indep', 'coupled', 'exact'];
  // a method's 16 x 16 matrix for a branch, and its long-run mix (the root's prior)
  function trans(method, m, w, t, dbl) {
    return method === 'indep' ? Pindep(m, t) : method === 'coupled' ? Pcoupled(m, w, t) : Ppair(m, w, t, dbl);
  }
  // the long-run mix of a step M (n x n, rows sum to 1): pi M = pi, sum pi = 1 (Gauss-Jordan elimination)
  function stationary(M, n = 16) {
    const c1 = n + 1, A = new Float64Array(n * c1);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i * c1 + j] = i === n - 1 ? 1 : M[j * n + i] - (i === j ? 1 : 0);
      A[i * c1 + n] = i === n - 1 ? 1 : 0;
    }
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r * c1 + c]) > Math.abs(A[p * c1 + c])) p = r;
      if (p !== c) for (let k = 0; k <= n; k++) { const v = A[c * c1 + k]; A[c * c1 + k] = A[p * c1 + k]; A[p * c1 + k] = v; }
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = A[r * c1 + c] / A[c * c1 + c];
        if (f) for (let k = c; k <= n; k++) A[r * c1 + k] -= f * A[c * c1 + k];
      }
    }
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.max(A[i * c1 + n] / A[i * c1 + i], 0);
    return out;
  }
  // a method's long-run mix, the root's prior: letter by letter pi_x pi_y; the exact pair model's pi_xy; the coupled
  // stand-in's, where its machine settles when run branch after branch (its step differs with the branch length: here
  // at the tree's mean branch length, tbar). Every step weights matching pairs by w again, on top of where it began,
  // so that mix favours them more than the exact model's (on short steps it nears pi_x pi_y w^2 instead of
  // pi_x pi_y w): part of how the stand-in favours pairs too strongly. A choice, kept for that (see the header): with
  // the exact model's mix as its prior it would rebuild hardly more intact ancestors than letter by letter from Figure
  // 5's stems (12 % against 11 %), far fewer than the exact model (31 %): each branch's weighting makes the species'
  // broken pairs unlikely from a matching root, which counts against matching ancestors.
  function prior(method, m, w = 8, dbl = 0.1, tbar = 0.3) {
    if (method === 'exact') return pairModel(m, w, dbl).pi;
    if (method === 'coupled') return stationary(Pcoupled(m, w, tbar));
    const p = prep(m).pi, out = new Float64Array(16);
    for (let s = 0; s < 16; s++) out[s] = p[s >> 2] * p[s & 3];
    return out;
  }
  const rebuildCache = new Map();
  // the ancestor of the species tree's stems rebuilt by one method: per pair the posterior over the 16 root states
  // (Felsenstein's pruning with the method's matrix on every branch, its long-run mix as the prior), n ancestors
  // sampled from it (seeded), how many have all six pairs matching, and the exact chance of that
  // -> { method, post (Float64Array(6 x 16)), pairOk (6: each pair's chance to match), samples (Uint8Array(n x 6) of
  //    pair states), good (Uint8Array(n): 1 if all six match), intact, share, expected, best: { top, bottom } }
  function rebuild(method, o = {}) {
    const d = data().test, mo = model(o.model), w = o.w == null ? d.w : o.w, n = o.n == null ? d.n : o.n;
    const seed = o.seed == null ? 1 : o.seed, dbl = o.dbl == null ? 0.1 : o.dbl;
    const key = `${method}|${mkey(mo)}|${w}|${n}|${seed}|${dbl}`;
    if (rebuildCache.has(key)) return rebuildCache.get(key);
    const tr = speciesTree(), N = tr.nodes.length, mats = tr.nodes.map(nd => (nd.parent < 0 ? null : trans(method, mo, w, nd.len, dbl)));
    const tbar = tr.branches.reduce((a, b) => a + b.len, 0) / tr.branches.length;
    const pri = prior(method, mo, w, dbl, tbar), K = tr.nodes.find(nd => nd.stem).stem.top.length;
    const post = new Float64Array(K * 16), pairOk = new Float64Array(K), L = new Float64Array(N * 16);
    let top = '', bottom = '', expected = 1;
    for (let i = 0; i < K; i++) {
      for (let a = N - 1; a >= 0; a--) {   // children are numbered after their parents
        const nd = tr.nodes[a];
        if (nd.stem) { const st = pairState(idx(nd.stem.top[i]), idx(nd.stem.bottom[i])); for (let s = 0; s < 16; s++) L[a * 16 + s] = s === st ? 1 : 0; continue; }
        for (let s = 0; s < 16; s++) L[a * 16 + s] = 1;
        for (const c of nd.kids) {
          const M = mats[c];
          for (let s = 0; s < 16; s++) { let v = 0; for (let s2 = 0; s2 < 16; s2++) v += M[s * 16 + s2] * L[c * 16 + s2]; L[a * 16 + s] *= v; }
        }
      }
      let z = 0, bs = 0;
      for (let s = 0; s < 16; s++) z += (post[i * 16 + s] = pri[s] * L[tr.root * 16 + s]);
      for (let s = 0; s < 16; s++) { post[i * 16 + s] /= z; if (OKS[s]) pairOk[i] += post[i * 16 + s]; if (post[i * 16 + s] > post[i * 16 + bs]) bs = s; }
      top += LETTERS[bs >> 2]; bottom += LETTERS[bs & 3];
      expected *= pairOk[i];
    }
    const r = rng(seed), samples = new Uint8Array(n * K), good = new Uint8Array(n);
    let intact = 0;
    for (let k = 0; k < n; k++) {
      let all = 1;
      for (let i = 0; i < K; i++) {
        let u = r(), s = 0;
        for (; s < 15; s++) { u -= post[i * 16 + s]; if (u < 0) break; }
        samples[k * K + i] = s;
        if (!OKS[s]) all = 0;
      }
      good[k] = all; intact += all;
    }
    const res = { method, model: mo.key, w, n, seed, dbl, pairs: K, prior: pri, post, pairOk, samples, good, intact, share: intact / n, expected, best: { top, bottom } };
    rebuildCache.set(key, res);
    return res;
  }
  // n ancestors with exactly round(share x n) of them intact, for showing the authors' shares with plausible broken
  // pairs: the intact ones drawn from the method's posterior given that all six pairs match, the rest from it given at
  // least one broken (the story's model, w = 8); which ones are intact is shuffled (seeded)
  function crowd(method, share, n = 2000, seed = 1) {
    const R = rebuild(method, { n: 1 }), K = R.pairs, post = R.post, r = rng(seedOf(seed, 7 + METHODS.indexOf(method)));
    const k = Math.round(share * n), order = shuffle([...Array(n).keys()], r), samples = new Uint8Array(n * K), good = new Uint8Array(n);
    const draw = (i, onlyOk) => {
      let z = 0;
      for (let s = 0; s < 16; s++) if (!onlyOk || OKS[s]) z += post[i * 16 + s];
      let u = r() * z, s = 0;
      for (; s < 15; s++) { if (onlyOk && !OKS[s]) continue; u -= post[i * 16 + s]; if (u < 0) break; }
      while (onlyOk && !OKS[s]) s--;   // (rounding at the very end: the last matching state)
      return s;
    };
    for (let j = 0; j < n; j++) {
      const a = order[j], intact = j < k;
      for (let tries = 0; ; tries++) {
        let all = 1;
        for (let i = 0; i < K; i++) { const s = draw(i, intact); samples[a * K + i] = s; if (!OKS[s]) all = 0; }
        if (intact || !all) break;
        if (tries > 200) { samples[a * K] = 0; break; }   // (A-A: broken, should a posterior ever hold only pairs)
      }
      good[a] = intact ? 1 : 0;
    }
    return { method, n, pairs: K, samples, good, intact: k, share: k / n };
  }
  // the combinations a model of k linked letters must track, and the qubits that hold them
  const combos = k => Math.pow(4, k);
  const qubits = k => 2 * k;

  return {
    rng, hash, pop, data, LETTERS, CODES, KETS, idx, bits, toIdx, toStr,
    MODELS, DEFAULT, model, Q, pi, P, T_PATH, POINTS, path, CORNERS, simplex,
    amps, bloch, sample, WIRES, angles, circuit, decompose, run, simulate, turnAngle,
    familyTree, speciesTree, curve, tangent, seqAt,
    OKS, ok, pairState, brokenPairs, pairModel, Ppair, Pindep, Pcoupled, matchShare, allSixPrior,
    METHODS, prior, stationary, rebuild, crowd, combos, qubits, eigSym,
  };
})();

// The light, the materials and the model files of One wrong letter. A helpers file, not a set. Grown from The living cell's
// look (packages/ppicell3d on its branch): its light, its grain, its molecules and threads; new here: the lamps, the haze, the brain's three states.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by src/models/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.solid(set, o)   the surface material (o.morph: the brain's three states); LK.balls(set, o) many lit balls, a point each; LK.copies(set, o) copies of a shape
//   LK.lamps(set, o)   glowing points, CDK5's light: green while it goes on and off, red when it is stuck
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A model carries its own baked light, a
// byte each a corner: how open it lies (ao), how much sky it sees, how much of the key light, how thin it is. On the page the scene is
// drawn linear into the lens's target (sets/lens.js); in a headset the same shaders end with the film curve themselves (uFin).
const storyLabels = () => (typeof ST !== 'undefined' && ST.labels) || [];   // (inside LK, ST is its own)
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a), key = V3([-.52, .74, .43]).normalize();
  const U = {
    uT: { value: 0 }, uSway: { value: .0020 }, uFin: { value: 1 }, uAr: { value: 0 }, uArV: { value: 0 }, uExp: { value: 1 }, uHalf: { value: 400 },
    uKey: { value: key }, uKeyC: { value: V3([2.55, 2.28, 1.95]) }, uSkyC: { value: V3([.50, .66, .92]) }, uGndC: { value: V3([.20, .15, .24]) },
    uRimC: { value: V3([.42, .58, .85]) }, uThru: { value: V3([1.0, .42, .28]) }, uDet: { value: 1 }, uDf: { value: 105 }, uGr: { value: 1 }, uPial: { value: 0 },
  };

  // =========================================================== the shaders ==
  // everything of the cell sways together, a few thousandths, so that what touches goes on touching
  const SWAY = `uniform float uT, uSway;
vec3 sway(vec3 p) { return p + uSway * vec3(sin(p.y * 3.1 + uT * .50) + .5 * sin(p.z * 5.3 - uT * .37), sin(p.z * 2.7 + uT * .43) + .5 * sin(p.x * 4.9 + uT * .31), sin(p.x * 3.3 - uT * .47) + .5 * sin(p.y * 5.1 + uT * .41)); }
`;
  const FIN = `uniform float uFin, uExp, uAr;
// a set coming or going: on a page and in VR its light comes up out of the dark; over your own room (AR) a fine dissolve
vec3 dusk(vec3 c, float a) { a = uAr > .5 ? 1. : a * a * (3. - 2. * a); return mix(vec3(.0050, .0058, .0125), c, a); }
vec4 fin(vec3 c, float a) {
  c *= uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
  const HAZE = `uniform vec4 uHz, uLamp; uniform vec3 uEdge; uniform float uArV; varying float vHz; varying vec3 vLp;
void haze(vec4 mv) { vLp = ((modelViewMatrix * vec4(uLamp.xyz, 1.)).xyz - mv.xyz) / (length(modelViewMatrix[0].xyz) * max(uLamp.w, 1e-4)); vHz = clamp((length(mv.xyz) / length(modelViewMatrix[0].xyz) - uHz.x) * uHz.y, 0., 1.) * uHz.z; vHz = max(vHz, smoothstep(uEdge.x, uEdge.y, length(mv.xyz - modelViewMatrix[3].xyz) / length(modelViewMatrix[0].xyz)) * uEdge.z * (1. - uArV)); }   // (uEdge: a scene that goes on past what is modelled sinks into the dark there)
`;
  // the light on one place: colour, normal, towards the eye, the key's way and up (all in the eye's frame), what was baked
  const LIGHT = `uniform vec3 uKeyC, uSkyC, uGndC, uRimC, uThru; uniform vec4 uHz; uniform vec2 uMood; uniform vec3 uLampC; varying float vHz; varying vec3 vLp;
vec3 lit(vec3 alb, vec3 N, vec3 V, vec3 K, vec3 Y, float ao, float sky, float kv, float thin, float gloss) {
  float nl = dot(N, K), nv = max(dot(N, V), 0.), d = clamp((nl + .22) / 1.22, 0., 1.); d *= d * (1.5 - .5 * d);
  vec3 a = alb * (.9 + .1 * alb), occ = max(vec3(ao), ((ao * (2.04 * a - .33) - (4.795 * a - .642)) * ao + (2.755 * a + .69)) * ao);   // (light bounced in the hollows takes the colour)
  vec3 c = alb * (uKeyC * uMood.x * d * kv + uMood.y * mix(uGndC, uSkyC, N.y * Y.y + N.x * Y.x + N.z * Y.z > -2. ? dot(N, Y) * .5 + .5 : 0.) * occ);
  float back = max(dot(V, -K), 0.); c += alb * uThru * thin * (.16 + .5 * back * back + .35 * max(-nl, 0.)) * (.35 + .65 * sky);
  vec3 H = normalize(K + V); float nh = max(dot(N, H), 0.), f = pow(1. - nv, 5.), s = mix(14., 110., gloss);
  float strip = smoothstep(.80, .99, dot(reflect(-V, N), normalize(vec3(.55, .62, .56))));
  c += (uKeyC * pow(nh, s) * (s + 8.) * .0050 * kv * smoothstep(-.05, .15, nl) + uSkyC * strip * .20 * sky) * gloss * (.5 + 2. * f);
  float ld = dot(vLp, vLp), lw = max(0., 1. - ld); if (lw > 0.) c += alb * uLampC * lw * lw * (.18 + .82 * max(dot(N, normalize(vLp + V * .05)), 0.)) * (.4 + .6 * ao) / (.38 + ld * 2.0);   // (the lamp of the set: CDK5's own light on what is round it)
  return c + uRimC * f * (.25 + .5 * gloss) * sky * ao;
}
vec3 veil(vec3 c) { return mix(c, vec3(.0085, .0115, .0230), vHz); }
`;
  // the grain of a surface seen close to: a soft noise in the thing's own space, its slope turning the normal a little and its value
  // the colour; it fades out before it is finer than the picture (uDet: how strong, 0 where there is no time for it)
  const GRAIN = `uniform float uDet, uDf, uGr, uPial; varying vec3 vO;
vec4 hsh(vec4 n) { n = fract(n * .1031); n *= n + 33.33; n *= n + n; return fract(n); }
const mat3 GR = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);
vec4 grain0(vec3 p) {
  vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f - 1.) * (f - 1.); vec4 h = i.x + i.y * 57.13 + i.z * 113.71 + vec4(0., 1., 57.13, 58.13) + 211.3, a = hsh(h), b = hsh(h + 113.71);
  vec4 z = mix(a, b, u.z), dz = b - a; vec2 y = mix(z.xy, z.zw, u.y), dy = z.zw - z.xy, dq = mix(dz.xy, dz.zw, u.y); return vec4(mix(y.x, y.y, u.x) - .5, du.x * (y.y - y.x), du.y * mix(dy.x, dy.y, u.x), du.z * mix(dq.x, dq.y, u.x));
}
vec4 grain(vec3 p) { vec3 q = GR * p; q += .30 * sin(q.yzx * 1.9 + 1.); vec4 g = grain0(q); return vec4(g.x, g.yzw * GR); }   // (turned and bent, so that its lattice never lines up with anything)
`;
  const ROUGH = `float dt = uDet * uGr; if (dt > .001) { vec3 q = vO * uDf; vec3 w3 = fwidth(q); float w1 = max(w3.x, max(w3.y, w3.z)), k1 = dt * (1. - smoothstep(.30, .85, w1)); if (k1 > .004) { vec4 g = grain(q); float k2 = dt * (1. - smoothstep(.13, .38, w1)); if (k2 > .004) { vec4 g2 = grain(q.zxy * 2.31 + 7.7).xzwy; g += g2 * vec4(.6, .8, .8, .8) * (k2 / k1); } N = normalize(N - TURN(g.yzw) * .42 * k1); alb *= 1. + .34 * k1 * g.x; } }
#ifdef PIAL
  if (uDet > .5) { vec3 q = vO * uDf * .55; vec4 a = grain(q * .5 + 3.1), g = grain(q + a.yzw * .55), h = grain(q * 2.3 + a.yzw * .8 + 9.); float w = fwidth(g.x), v = (1. - smoothstep(.006, .010 + w * 1.6, abs(g.x))) * smoothstep(-.05, .2, a.x) + .6 * (1. - smoothstep(.004, .012 + fwidth(h.x) * 1.5, abs(h.x))) * smoothstep(.0, .25, -a.x); alb = mix(alb, alb * vec3(.80, .30, .27), v * uPial * (1. - smoothstep(.25, .8, w * 6.))); }   // (the finest vessels of the brain's skin, drawn on it)
#endif`;
  const SOLID_V = `varying vec3 vO; attribute vec4 aLit, aCol, aN; attribute vec4 aP; uniform float uS, uHalf, uFat;
#ifdef LESS
uniform float uLess;
#endif
#ifdef GROW
uniform float uGrow;
#endif
 uniform float uRoom[16];
#ifdef PARTS
uniform vec4 uPt[16], uBeat; uniform float uPart, uFt, uSee[16]; varying float vSee;
#endif
 uniform vec3 uKey, uOff;
varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}${HAZE}
#ifdef MORPH
attribute vec4 aP1, aP2, aN1, aN2, aL1, aL2; uniform vec2 uMo;
#endif
void main() {
  vO = aP.xyz * uS;
#ifdef MORPH
  float w0 = 1. - uMo.x - uMo.y; vO = (aP.xyz * w0 + aP1.xyz * uMo.x + aP2.xyz * uMo.y) * uS; vec3 nn = aN.xyz * w0 + aN1.xyz * uMo.x + aN2.xyz * uMo.y; vec4 ll = aLit * w0 + aL1 * uMo.x + aL2 * uMo.y;
#else
  vec3 nn = aN.xyz; vec4 ll = aLit;
#endif
  vec3 o3 = vO;
#ifdef PARTS
  { int rm = int(aP.w * 32767. + .5); vec4 q = uPt[rm]; vSee = uSee[rm]; if (rm == 3 && uBeat.w > 0.) { float be = fract(uT * 1.05 + .10 * smoothstep(-.03, .04, vO.y - uBeat.y)), sy = smoothstep(0., .10, be) * (1. - smoothstep(.22, .48, be)); o3 -= (vO - uBeat.xyz) * sy * uBeat.w * (1. - .5 * smoothstep(.015, .06, vO.y - uBeat.y)); } if (rm == 12) o3 = mix(vec3(0., .16, .03), o3, uFt); o3 += uPart * q.xyz * vec3(q.w > .5 ? sign(vO.x - .004) : 1., 1., 1.); }   // (w 1: one on each side, each goes its own way; 12, the fat, would hide the others: it comes with the stepping apart)
#endif
#ifdef LESS
  o3.y -= uLess * aN.w;
#endif
#ifdef GROW
  o3 += nn * uGrow * aN.w;   // (what grows from a wall into the opening)
#endif
  vec3 p = sway(o3 + uOff); vec4 mv = modelViewMatrix * vec4(p, 1.);
#ifdef FAT
  { float sc = length(modelViewMatrix[0].xyz), px = -mv.z / (uHalf * projectionMatrix[1][1] * sc); p += nn * px * uFat * smoothstep(.12, .6, aCol.a); mv = modelViewMatrix * vec4(p, 1.); }   // (what is thin never gets thinner than the picture can hold)
#endif
  gl_Position = projectionMatrix * mv; vP = mv.xyz;
  
#ifdef PARTS
  if (vSee < .004) gl_Position = vec4(2., 2., 2., 1.);
#endif
  haze(mv); vN = normalMatrix * nn; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb;
#ifdef PARTS
  if (int(aP.w * 32767. + .5) == 11) vC *= 1. - .80 * smoothstep(.655, .725, vO.y);   // (the neck's bones go back into the dark where the face stands before them)
#endif
  vL = ll; vM = vec3(aN.w, aCol.a, uRoom[int(aP.w * 32767. + .5)]);
}`;
  // vM.x: the place across a membrane, -1 its inside face, 1 its outside: between them only on a cut edge, where it shows
  // as in an electron microscope: two dark lines and a light middle
  const SOLID_F = `uniform mat3 normalMatrix; uniform float uA, uInk, uIrisG; uniform vec4 uIris;
#ifdef FLOW
uniform vec3 uFlow;
#endif
#ifdef PARTS
varying float vSee; uniform float uBurn;
#endif

#ifdef MOLQ
varying vec4 vQ;
#define TURN(g) (normalMatrix * (g + 2. * cross(vQ.xyz, cross(vQ.xyz, g) + vQ.w * g)))
#else
#define TURN(g) (normalMatrix * (g))
#endif
 varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${FIN}${LIGHT}${GRAIN}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
#ifdef IRIS
  float ih = length(vO - uIris.xyz) + .045 * sin(vO.x * 15. + 2.5 * sin(vO.y * 11.)) + .03 * sin(vO.z * 27. + vO.y * 21.) + .012 * sin(vO.x * 61. - vO.y * 53.) - uIris.w; if (ih < 0.) discard;
#endif
#ifdef PARTS
  float burn = 0.; if (vSee < .996) { float n = grain(vO * 34.).x * .9 + .35 * grain(vO * 88. + 5.).x + .5, s = vSee * 1.5 - .25; if (uBurn < .5) n = grid(gl_FragCoord.xy); if (n > (uBurn < .5 ? vSee : s)) discard; burn = uBurn * exp(-(s - n) * 16.) * smoothstep(1., .86, vSee); }   // (an organ goes back into its light, or comes out of it: grain by grain, its edge aglow)
#endif
  vec3 V = normalize(-vP), N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float m = abs(vM.x), w = fwidth(vM.x) * 1.2, line = smoothstep(.42 - w, .52 + w, m) * (1. - smoothstep(.90 - w, .985 + w, m)), mid = 1. - smoothstep(.36 - w, .50 + w, m);
  vec3 alb = vC * (1. - uInk * .62 * line) + uInk * mid * (vec3(.62, .54, .46) * (.35 + .65 * vC) - vC) * .45; ${ROUGH}
  vec3 c = lit(alb, N, V, vK, vY, vL.x, vL.y, vL.z, vM.y, vL.w);
#ifdef FLOW
  { float sa = uFlow.x - (vM.x * .5 + .5); if (sa > 0.) { float g = (exp(-sa * 26.) * 2.6 + uFlow.y) * smoothstep(0., .004, sa); c = c * (1. - .6 * min(g, 1.)) + vec3(1.35, .50, .085) * g * (.45 + .55 * max(dot(N, V), 0.)) + vec3(.5, .42, .3) * exp(-sa * 90.); } }   // (when the sugar gets here is in the place across a membrane, which a vessel has not)
#endif
  float q = clamp(vM.z, 0., 1.), over = max(vM.z - 1., 0.); c = mix(vec3(dot(c, vec3(.3, .5, .2))) * vec3(.20, .23, .32), c, q); { float h1 = 1. - vL.x, r1 = pow(1. - max(dot(N, V), 0.), 2.5); c += vC * over * (.05 + 1.5 * h1 * h1 + .75 * r1) + vC * vC * over * h1 * h1 * 1.1; }   // (lit from within: its light comes out of its hollows and round its edge, so that its shape is still read)
#ifdef IRIS
  c += vec3(1.0, .55, .42) * (exp(-ih * 60.) * .9 + exp(-ih * 14.) * .22) * uIrisG;
#endif
#ifdef PARTS
  c = mix(c, vec3(1.5, .42, .07), burn);
#endif
#ifdef GLASSY
  gl_FragColor = fin(veil(c), uAr > .5 ? 1. : uA);
#else
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
#endif
}`;
  // A surface with a painted cut on it (src/models/paint.py): its colour (uCo: square roots of linear colours), how high it stands (uZ; 0: a hole)
  // and what it is (uD: 16 times its district). uMap 0 to 1: the districts take their colours, one after the other. aN.w: the part of the soft layer below (uLess: what age takes)
  const PIC_V = `attribute vec4 aP, aN, aCol, aLit; attribute vec2 aUv; uniform float uS, uLess; uniform vec3 uKey; varying vec2 vU; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; ${SWAY}${HAZE}
void main() { vO = aP.xyz * uS; vU = aUv; vec3 p = vO; p.y -= uLess * aN.w; vec4 mv = modelViewMatrix * vec4(sway(p), 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vL = aLit; }`;
  const PIC_F = `uniform float uA, uMap, uBump; uniform vec2 uTiles; uniform sampler2D uCo, uZ, uD; uniform vec3 uDist[7]; varying vec2 vU; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; ${FIN}${LIGHT}
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float z = texture2D(uZ, vU).r; if (z < .055) discard; vec3 alb = texture2D(uCo, vU).rgb; alb *= alb;
  vec3 V = normalize(-vP), N = normalize(vN), sx = dFdx(vP), sy = dFdy(vP); if (!gl_FrontFacing) N = -N;
  { vec3 r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1), sc = length(vP) / 3.; vec3 g = sign(det) * (dFdx(z) * r1 + dFdy(z) * r2) * uBump; N = normalize(abs(det) * N - g); }
  alb *= .80 + .26 * z;
  if (uMap > 0.) { int q = int(texture2D(uD, vU).r * 255. + .5) >> 4; float a = q == 1 ? 0. : q == 4 ? .22 : q == 2 ? .42 : .70, s = smoothstep(a, a + .30, uMap); alb = mix(alb, uDist[q] * (.22 + .95 * dot(alb, vec3(.35, .45, .20))) * 1.25, s * .86); }   // (one district after the other takes its colour; the tissue stays to be seen)
  gl_FragColor = fin(dusk(veil(lit(alb, N, V, vK, vY, vL.x, vL.y, vL.z, .3, vL.w * (.5 + .5 * z))), uA), 1.);
}`;
  // o: { s, file, pic: the pictures' name, bump, less, look: { stain, map, dye } shared by the parts of a set, tiles: [across, up] }
  // the same with two states side by side in one picture (src/models/aged.py), and when each place turns from the first into the second (uTm: 0 to 1; 1: never): uAge
  const AGED_F = PIC_F.replace('uniform float uA,', 'uniform sampler2D uTm; uniform float uAge, uFresh; uniform vec3 uNew; uniform float uA,').replace(/float z = texture2D\(uZ, vU\)\.r;/, `float tt = texture2D(uTm, vU).r * 1.0667 - .0167, o = step(tt, uAge * .985); vec2 gx = dFdx(vU) * vec2(.5, 1.), gy = dFdy(vU) * vec2(.5, 1.), vV = vec2(clamp(vU.x, .001, .999) * .5 + .5 * o, vU.y); float z = textureGrad(uZ, vV, gx, gy).r;`).replace('texture2D(uCo, vU)', 'textureGrad(uCo, vV, gx, gy)').replace('texture2D(uD, vU)', 'textureGrad(uD, vV, gx, gy)').replace('  gl_FragColor', '  if (uFresh > 0.) alb = mix(alb, uNew * (.6 + .5 * z), uFresh * o * smoothstep(.14, .0, uAge - tt));\n  gl_FragColor');
  const pict = (set, o) => (soft => { const t = c => ({ value: pic(o.file, o.pic + '_' + c) }), L = o.look; return mat(set, PIC_V, o.age ? AGED_F : PIC_F, { ...(o.age ? { uTm: t('t'), uAge: o.age, uFresh: { value: o.fresh || 0 }, uNew: { value: V3(rgb(o.fresh ? '#f3e6d6' : '#ffffff')) } } : {}), uS: { value: o.s || 1 }, uLess: L.less, uMap: L.map, uTiles: { value: new THREE.Vector2(...(o.tiles || [80, 54])) }, uBump: { value: o.bump || .006 }, uCo: t('c'), uZ: t('z'), uD: t('d'), uDist: { value: o.dist }, uSway: { value: 0 }, uRimC: DULL }, { side: o.side, defines: soft ? { DISSOLVE: 1 } : {} }); });
  // balls: a point each, lit as spheres, their edge smoothed by the samples (alphaToCoverage): no depth of their own, so
  // the depth test comes first
  const BALL_V = `attribute vec4 aBall; attribute vec4 aTint; attribute vec2 aLt; uniform float uHalf, uGrow; uniform vec3 uKey; uniform float uRoom[16];
varying vec3 vC, vK, vY; varying vec3 vL; varying float vSd; ${SWAY}${HAZE}
void main() {
  vSd = fract(aBall.x * 91.7 + aBall.y * 57.3) * 6.28; vec4 mv = modelViewMatrix * vec4(sway(aBall.xyz), 1.); haze(mv); gl_Position = projectionMatrix * mv; float px = 2. * aBall.w * uGrow * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.6, 900.);
  gl_PointSize = s + 1.; vL = vec3(aLt, min(1., px / 1.6)); vC = aTint.rgb * aTint.rgb * mix(.16, 1., clamp(uRoom[int(aTint.a * 255. + .5)], 0., 1.)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
}`;
  const BALL_F = `uniform float uA, uGlow; varying vec3 vC, vK, vY; varying vec3 vL; varying float vSd; ${FIN}${LIGHT}
void main() {
  vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vL.z; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), al = vC;
#ifdef BUMP
  { vec3 b = N * 6.5 + vSd; float k = 1. - smoothstep(.10, .45, fwidth(c.x) * 6.5); b += .7 * sin(b.zxy * 1.7 + vSd * 2.); vec3 h = sin(b); float m = h.x * h.y + h.y * h.z + h.z * h.x; N = normalize(N + k * .30 * (cos(b) * (h.yzx + h.zxy))); al *= 1. + k * .20 * m; }   // (studded with proteins, as a real vesicle is)
#endif
  vec3 q = lit(al, N, vec3(0., 0., 1.), vK, vY, vL.x * (.55 + .45 * max(N.z, 0.)), vL.x, vL.y, .3, .32); gl_FragColor = fin(dusk(veil(q + vC * uGlow), uA), a);
}`;
  // copies of one small shape, each with its place, its way out and its size: vec3 iP, vec3 iD, vec2 iS (along, across), iL its light
  const COPY_V = `attribute vec3 iP, iD; attribute vec2 iS, iL; attribute vec3 aCol; uniform float uRoom[16], uRm; uniform vec3 uKey, uOff; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}${HAZE}
void main() {
  vec3 z = normalize(iD), x = normalize(abs(z.y) < .9 ? cross(vec3(0., 1., 0.), z) : cross(vec3(1., 0., 0.), z)), y = cross(z, x); mat3 B = mat3(x, y, z);
  vec3 q = position * vec3(iS.y, iS.y, iS.x); 
#ifdef BEND
  q.xy += sin(uT * .9 + iP.zx * 23.) * q.z * q.z * 1.6; 
#endif
  vO = iP + B * q; vec4 mv = modelViewMatrix * vec4(sway(iP + uOff) + B * q, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * (B * normal); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol; vL = vec4(iL.x, iL.x, iL.y, .5); vM = vec3(1., .35, uRoom[int(uRm)]);
}`;
  // copies of a molecule (data/mols.bin and pore.bin, src/models/mols.py): each its place and group (iA: nm), its turn (iQ), how open it lies
  // and which way (iO), whether the key light reaches it, its phase and its mark (iK); it tumbles a little
  const MOL_V = `attribute vec4 aP, aN, aCol, aLit, iA, iQ, iO; attribute vec3 iK; uniform float uS, uNm, uTum, uT, uMark, uRest, uGl; uniform vec3 uC, uKey; uniform vec4 uTint; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL, vQ; varying vec3 vM; ${HAZE}
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  float ph = iK.y * 6.2832, k = uTum * (iA.w > .5 ? .06 : 1.), an = k * (sin(uT * (.35 + .3 * iK.y) + ph * 3.) + .5 * sin(uT * .83 + ph * 7.)); vec3 ax = normalize(vec3(sin(ph * 5.), cos(ph * 3.), sin(ph * 11.) + .1)); vec4 w = vec4(ax * sin(an * .5), cos(an * .5));
  vO = aP.xyz * uS + uC; vQ = iQ; vec3 l = vO, p = rot(iQ, rot(w, l)) + iA.xyz + k * .9 * vec3(sin(uT * .41 + ph * 9.), sin(uT * .37 + ph * 4.), sin(uT * .45 + ph * 13.)), n = rot(iQ, rot(w, aN.xyz));
  vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vC = mix(vC, uTint.rgb * (.55 + .9 * dot(vC, vec3(.3, .5, .2))), uTint.a);
  float o = clamp(iO.w + dot(iO.xyz, n), .05, 1.); vL = vec4(aLit.x * (.18 + .82 * o), o, iK.x * mix(aLit.z, 1., .15), aLit.w); vM = vec3(1., aCol.a * .8, mix(1., iK.z > .9 ? 1.6 : iK.z > .5 ? 1.12 : uRest, uMark) + uGl);
}`;
  // lamps: a point each: a small bright heart in a soft glow, added to the picture. It is drawn a little nearer than it is (uPull), so that one
  // just under a skin shines through it and one on the far side does not. iS: phase, kind (0 goes on and off, 1 follows uRed), size, delay
  const LAMP_V = `attribute vec4 aLamp; uniform float uHalf, uSize, uPull, uOn, uRed, uBeat, uMin; varying vec3 vC; varying float vB; ${SWAY}${HAZE}
#ifdef LMOVE
attribute vec3 aP1, aP2; uniform vec2 uMo;
#endif
void main() {
  vec3 p = position;
#ifdef LMOVE
  p = p * (1. - uMo.x - uMo.y) + aP1 * uMo.x + aP2 * uMo.y;
#endif
  float h = aLamp.x, on = clamp(uOn * 1.6 - aLamp.w * .6, 0., 1.), red = clamp(uRed * 1.5 - aLamp.y * .5, 0., 1.), w = uT * (.16 + .22 * fract(h * 7.3)) + h * 9., b = smoothstep(.10, .20, fract(w)) * (1. - smoothstep(.42, .72, fract(w)));
  b = mix(1., b, uBeat * (1. - red)); vB = on * mix(.04 + .96 * b, 1., red);
  vec4 mv = modelViewMatrix * vec4(sway(p), 1.); haze(mv); float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz); mv.xyz *= max(.2, 1. - uPull * sc / l); gl_Position = projectionMatrix * mv;
  float px = uSize * aLamp.z * sc * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3) * (.7 + .3 * vB); gl_PointSize = clamp(px, uMin, 700.); vB *= min(1., px / uMin) * (1. - vHz * .8); vC = mix(vec3(.10, 1.0, .22), vec3(1.0, .075, .045), red); if (vB < .004) gl_Position = vec4(2., 2., 2., 1.);
}`;
  const LAMP_F = `uniform float uA, uGain; varying vec3 vC; varying float vB; ${FIN}
void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d, g = k * k * k * .22 + exp(-d * 26.) * 1.4, h = exp(-d * 90.); vec3 q = (vC * g + vec3(.75, .9, .75) * vC.g * h * 1.6 + vec3(1., .62, .5) * vC.r * h * 1.4) * vB * uA * uGain; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .55); gl_FragColor = vec4(q, uFin > .5 ? 0. : clamp(max(q.r, q.g) * 1.6, 0., 1.)); }`;
  // o: { pos: Float32Array(3n), size, seed, p1, p2 (the brain's other states), pull, beat, min }
  function lamps(set, o) {
    const g = new THREE.BufferGeometry(), n = o.pos.length / 3, L = new Float32Array(4 * n); let s = o.seed || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) L.set([r(), r(), .6 + .8 * r() * r() + (o.even ? .3 : 0), o.delay ? o.delay[i] : r()], 4 * i);
    g.setAttribute('position', new THREE.BufferAttribute(o.pos, 3)); g.setAttribute('aLamp', new THREE.BufferAttribute(L, 4)); if (o.p1) { g.setAttribute('aP1', new THREE.BufferAttribute(o.p1, 3)); g.setAttribute('aP2', new THREE.BufferAttribute(o.p2, 3)); }
    const u = { uSize: { value: o.size || .05 }, uPull: { value: o.pull || 0 }, uOn: { value: 1 }, uRed: { value: 0 }, uBeat: { value: o.beat === undefined ? 1 : o.beat }, uMin: { value: o.min || 3 }, uGain: { value: o.gain || 1 } }; if (o.p1) u.uMo = set.uMo;
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni(set, u), vertexShader: LAMP_V, fragmentShader: LAMP_F, defines: o.p1 ? { LMOVE: 1 } : {}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; m.userData.u = u; set.group.add(m); return m;
  }
  // soft lights moved by hand: put(i, x, y, z, how bright, how large), then done(); added to the picture. o: { n, size, min, pull, core, over (nothing hides them) }
  const GLOW_V = `attribute vec2 aB; attribute vec3 aC; uniform float uHalf, uSize, uPull, uMin; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz); mv.xyz *= max(.2, 1. - uPull * sc / l); gl_Position = projectionMatrix * mv; float px = uSize * aB.y * sc * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3); gl_PointSize = clamp(px, uMin, 900.); vC = aC * aB.x * min(1., px * px / (uMin * uMin)); if (aB.x < .002) gl_Position = vec4(2., 2., 2., 1.); }`;
  const GLOW_F = `uniform float uA, uCore; varying vec3 vC; ${FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vC * (k * k * k * .20 + exp(-d * 20.) * .9) + dot(vC, vec3(.4)) * vec3(1., .95, .85) * exp(-d * 90.) * uCore) * uA; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .5); gl_FragColor = vec4(q, 0.); }`;
  const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const OVER = { ...ADD, blendSrcAlpha: THREE.OneFactor }, SHARP = 'uFin > .5 ? 0. : clamp(max(q.r, max(q.g, q.b)) * 1.5, 0., 1.)';   // (on a page a light that nothing hides says so in its alpha: the lens then keeps it sharp, whatever stands behind it)
  function glows(set, o) {
    const n = o.n, g = new THREE.BufferGeometry(), P = new Float32Array(3 * n), B = new Float32Array(2 * n), C = new Float32Array(3 * n), c = rgb(o.col || '#ff9a2e'); for (let i = 0; i < n; i++) C.set(c, 3 * i);
    const at = [['position', P, 3], ['aB', B, 2], ['aC', C, 3]].map(([k, a, w]) => { const q = new THREE.BufferAttribute(a, w); if (k !== 'aC') q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }), u = { uSize: { value: o.size || .1 }, uPull: { value: o.pull || 0 }, uMin: { value: o.min || 2.5 }, uCore: { value: o.core === undefined ? .8 : o.core }, ...(o.uA ? { uA: o.uA } : {}) };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni(set, u), vertexShader: GLOW_V, fragmentShader: o.over ? GLOW_F.replace('vec4(q, 0.)', `vec4(q, ${SHARP})`) : GLOW_F, ...(o.over ? OVER : ADD), depthTest: !o.over })); m.frustumCulled = false; m.renderOrder = 6; m.name = o.name || 'lights'; (o.parent || set.group).add(m);
    return { m, u, n, C, put(i, x, y, z, b, s = 1) { const j = 3 * i; P[j] = x; P[j + 1] = y; P[j + 2] = z; B[2 * i] = b; B[2 * i + 1] = s; }, col(i, h) { C.set(rgb(h), 3 * i); at[2].needsUpdate = true; }, done() { at[0].needsUpdate = at[1].needsUpdate = true; } };
  }
  // straight rays of light, each from its middle outwards: put(i, ax, ay, az, bx, by, bz, where it began 0..1, how far it has run 0..1, how bright, how wide)
  const BEAM_V = `attribute vec3 iA, iB; attribute vec4 iW; uniform float uHalf, uMin; varying vec3 vQ; varying vec2 vB; void main() { float r = position.x, x = r < 0. ? iW.x * (1. + r * iW.y) : iW.x + (1. - iW.x) * r * iW.y; vec3 p = mix(iA, iB, x); vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(iB - iA, 0.); vec3 s = normalize(cross(b.xyz, a.xyz)); float sc = length(modelViewMatrix[0].xyz), w = iW.w * sc, px = w * projectionMatrix[1][1] * uHalf / max(-a.z, 1e-3), k = max(1., uMin / max(px, 1e-3)); a.xyz += s * position.y * w * k; vQ = vec3(abs(r), position.y, length(b.xyz) * (r < 0. ? iW.x : 1. - iW.x) * iW.y / sc); vB = vec2(iW.z / k, iW.y); gl_Position = projectionMatrix * a; if (iW.z < .003) gl_Position = vec4(2., 2., 2., 1.); }`;
  const BEAM_F = `uniform float uA; uniform vec3 uCol; varying vec3 vQ; varying vec2 vB; ${FIN} void main() { float w = max(0., 1. - vQ.y * vQ.y), h = (1. - vQ.x) * vQ.z, run = 1. - smoothstep(.985, 1., vB.y); vec3 c = (uCol * w * w * (.55 + .9 * exp(-h * 5.) * run) + vec3(.8, .95, 1.) * pow(w, 6.) * (.40 + 2.4 * exp(-h * 22.) * run)) * vB.x * uA; gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c, 0.); }`;
  function beams(set, o) {
    const n = o.n, g = new THREE.InstancedBufferGeometry(), S = 12, p = [], ix = []; for (let i = 0; i <= S; i++) { const x = i / S * 2 - 1; p.push(x, -1, 0, x, 1, 0); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.instanceCount = n;
    const A = new Float32Array(3 * n), B = new Float32Array(3 * n), W = new Float32Array(4 * n), at = [['iA', A, 3], ['iB', B, 3], ['iW', W, 4]].map(([k, a, w]) => { const q = new THREE.InstancedBufferAttribute(a, w); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; });
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni(set, { uCol: { value: V3(rgb(o.col || '#4aa8ff')) }, uMin: { value: o.min || 1.1 } }), vertexShader: BEAM_V, fragmentShader: o.over ? BEAM_F.replace('gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c, 0.)', `vec3 q = uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c; gl_FragColor = vec4(q, ${SHARP})`) : BEAM_F, ...(o.over ? OVER : ADD), side: THREE.DoubleSide, depthTest: !o.over })); m.frustumCulled = false; m.renderOrder = 7; m.name = o.name || 'rays'; set.group.add(m);
    return { m, n, put(i, ax, ay, az, bx, by, bz, x, run, b, w) { const j = 3 * i, k = 4 * i; A[j] = ax; A[j + 1] = ay; A[j + 2] = az; B[j] = bx; B[j + 1] = by; B[j + 2] = bz; W[k] = x; W[k + 1] = run; W[k + 2] = b; W[k + 3] = w; }, done() { for (const q of at) q.needsUpdate = true; } };
  }
  const none = () => ({ value: new Float32Array(16).fill(1) });
  const uni = (set, more) => Object.assign({ uA: set.uA, uRoom: set.uRoom || (set.uRoom = none()), uInk: { value: 0 }, uHz: set.uHz || (set.uHz = { value: new THREE.Vector4(1e6, 0, 0, 0) }), uEdge: set.uEdge || (set.uEdge = { value: new THREE.Vector3(1e5, 2e5, 0) }), uMood: set.uMood || (set.uMood = { value: new THREE.Vector2(1, 1) }), uLamp: set.uLamp || (set.uLamp = { value: new THREE.Vector4(0, 0, 0, 1e-3) }), uLampC: set.uLampC || (set.uLampC = { value: V3([0, 0, 0]) }) }, U, more);
  // colour, light and normal are read inside the triangle even where a pixel only touches its edge (centroid): read outside it they give stray blue and black specks.
  // Computers only: in a headset it costs a sixth to a third of the frame (the growth cone 8.6 ms without, 12.3 with; Quest 3, 23 December 2026)
  const INSIDE = ['vC', 'vL', 'vN', 'vQ'], edge = s => !hi() ? s : s.replace(/\bvarying (vec[234]) ([^;]+);/g, (m, t, l) => { const all = l.split(',').map(q => q.trim()), a = all.filter(q => INSIDE.includes(q)), b = all.filter(q => !INSIDE.includes(q)); return (a.length ? `centroid varying ${t} ${a.join(', ')};` : '') + (b.length ? ` varying ${t} ${b.join(', ')};` : ''); });
  const DULL = { value: V3([.13, .11, .12]) };   // (cut tissue seen along its face: hardly a shine at its edge)
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: edge(v), fragmentShader: edge(f), defines: o.defines || {}, side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; if (o.glassy) m.transparent = true; return m; };
  const solid = (set, o = {}) => (soft => mat(set, SOLID_V, SOLID_F, { uS: { value: o.s || 1 }, uOff: o.off || { value: V3([0, 0, 0]) }, ...o.own, ...o.iris, ...(o.morph ? { uMo: set.uMo } : {}), ...(o.df ? { uDf: { value: o.df } } : {}), ...(o.sway === 0 ? { uSway: { value: 0 } } : {}), ...(o.grain !== undefined ? { uGr: { value: o.grain } } : {}), ...(o.pial ? { uPial: { value: o.pial } } : {}), ...(o.fat ? { uFat: { value: o.fat } } : {}), ...(o.grow ? { uGrow: o.grow } : {}) }, { glassy: o.glassy && soft, side: o.side, defines: Object.assign(o.pial ? { PIAL: 1 } : {}, o.grow ? { GROW: 1 } : {}, o.fat ? { FAT: 1 } : {}, o.glassy && soft ? { GLASSY: 1 } : {}, o.iris ? { IRIS: 1 } : {}, o.morph ? { MORPH: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  const wallSolid = (set, o) => (soft => mat(set, SOLID_V, SOLID_F, { uS: { value: o.s }, uOff: { value: V3([0, 0, 0]) }, uLess: o.look.less, uSway: { value: 0 }, uDf: { value: o.df }, uGr: { value: o.grain }, uRimC: DULL }, { defines: soft ? { LESS: 1, DISSOLVE: 1 } : { LESS: 1 } }));
  const copies = (set, o = {}) => (soft => mat(set, COPY_V, SOLID_F, { uRm: { value: o.room || 0 }, uOff: { value: V3([0, 0, 0]) }, ...o.iris, ...(o.sway === 0 ? { uSway: { value: 0 } } : {}), ...(o.grain !== undefined ? { uGr: { value: o.grain } } : {}) }, { side: o.side, defines: Object.assign(o.bend ? { BEND: 1 } : {}, o.iris ? { IRIS: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  // file, kind: the molecule; arr: 16 numbers a copy (closeups.py: place 3, group, turn 4, light 4, key, phase, mark, 0); o: { nm (units a nanometre), tum }
  function mols(set, file, kind, arr, o) {
    const base = geo(file, kind), g = new THREE.InstancedBufferGeometry(), n = arr.length / 16; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); const ib = new THREE.InstancedInterleavedBuffer(arr, 16); if (o.live) ib.setUsage(THREE.DynamicDrawUsage);
    for (const [k, w, at] of [['iA', 4, 0], ['iQ', 4, 4], ['iO', 4, 8], ['iK', 3, 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n; const u = { uS: { value: base.userData.s * (o.size || 1) }, uC: { value: V3(base.userData.c.map(v => v * (o.size || 1))) }, uDf: { value: o.fine || (HI ? 3.4 : 2.1) }, uGr: { value: HI ? .45 : .8 }, uNm: { value: o.nm }, uTint: o.tint || { value: new THREE.Vector4(0, 0, 0, 0) }, uGl: o.glow || { value: 0 }, uTum: set.uTum || (set.uTum = { value: .35 }), uMark: set.uMark || (set.uMark = { value: 0 }), uRest: set.uRest || (set.uRest = { value: .3 }) };
    if (o.tum !== undefined) u.uTum = { value: o.tum }; const m = show(set, new THREE.Mesh(g), soft => mat(set, MOL_V, SOLID_F, u, { defines: soft ? { MOLQ: 1, DISSOLVE: 1 } : { MOLQ: 1 } })); m.name = kind; m.userData.ib = ib; return m;
  }
  // one row of the 16 for a molecule set out by hand: place (nm), turn (THREE.Quaternion or null), group, mark
  const row = (p, q, g = 1, mark = 0, ph = .3) => [p[0], p[1], p[2], g, q ? q.x : 0, q ? q.y : 0, q ? q.z : 0, q ? q.w : 1, 0, .25, 0, .75, 1, ph, mark, 0];
  // soft threads that wander: a copy each: root 3, seed, end 3, thickness, colour 3; drawn as ribbons lit as if they were round
  const THR_V = `attribute vec4 iA, iB; attribute vec3 iC; uniform float uT, uHalf, uNm, uWag, uPin; uniform vec3 uKey; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${HAZE}
#ifdef ROUND
varying float vE;
#endif
#ifdef BEAD
uniform float uBead; varying vec3 vT; varying float vH;
#endif
vec3 way(float t) { float s = iA.w * 6.2832, a = uWag * mix(t * (1.15 - .4 * t), 2.6 * t * (1. - t), uPin); vec3 d = iB.xyz - iA.xyz; float l = length(d);
  return iA.xyz + d * t + l * a * (vec3(sin(t * 5.1 + s * 3. + uT * .50), sin(t * 4.3 + s * 5. - uT * .43), sin(t * 5.7 + s * 7. + uT * .47)) * .26 + vec3(sin(t * 13. + s * 11. - uT * .9), sin(t * 11.7 + s * 2. + uT * .8), sin(t * 14.3 + s * 13. + uT * .7)) * .09); }
void main() { float t = position.x; vec4 a = modelViewMatrix * vec4(way(t) * uNm, 1.), b = modelViewMatrix * vec4(way(t + .02) * uNm, 1.); vec3 s = normalize(cross(b.xyz - a.xyz, a.xyz)); float px = -a.z / (uHalf * projectionMatrix[1][1]), w = iB.w * uNm * length(modelViewMatrix[0].xyz), ww = max(w, px * .7);
#ifdef BEAD
  { float h = t * uBead, f = fract(h) * 2. - 1., e = sqrt(max(1. - f * f, 0.)), k = floor(h + .0001); vH = h; vT = normalize(b.xyz - a.xyz); ww *= (.42 + .62 * e) * (.88 + .24 * fract(sin(k * 12.9898 + iA.w * 40.) * 43758.5)); }   // (a chain of its links: each a small ball, a little to one side or the other)
#endif
#ifdef ROUND
  vE = (1. - t) * length(iB.xyz - iA.xyz) * uNm * length(modelViewMatrix[0].xyz) / ww;   // (how far to its end, in its own widths)
#endif
  a.xyz += s * position.y * ww; gl_Position = projectionMatrix * a; vP = a.xyz; haze(a); vX = position.y; vW = w / ww; vS = s; vC = iC; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`;
  const THR_F = `uniform float uA, uLit; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${FIN}${LIGHT}
#ifdef ROUND
varying float vE;
#endif
#ifdef BEAD
varying vec3 vT; varying float vH;
#endif
void main() {
#ifdef ROUND
  { float e = max(1. - vE, 0.); if (e * e + vX * vX > 1.) discard; }
#endif
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vS * vX + V * sqrt(max(1. - vX * vX, 0.)) + 1e-5); float oc = .8;
#ifdef BEAD
  { float f = fract(vH) * 2. - 1.; N = normalize(N + vT * f * 1.0); oc = .85 - .45 * f * f * f * f; }
#endif
  gl_FragColor = fin(dusk(veil(lit(vC, N, V, vK, vY, oc, .8, .8, .5, .4) * uLit), uA), 1.); }`;
  function threads(set, arr, o) {
    const g = new THREE.InstancedBufferGeometry(), q = [], ix = [], SEG = o.seg || 14, n = arr.length / 11; for (let i = 0; i <= SEG; i++) q.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = 2 * i; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setIndex(ix); const ib = new THREE.InstancedInterleavedBuffer(arr, 11); for (const [k, w, at] of [['iA', 4, 0], ['iB', 4, 4], ['iC', 3, 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n;
    const u = { uNm: { value: o.nm }, uWag: { value: o.wag === undefined ? 1 : o.wag }, uPin: { value: o.pin || 0 }, uLit: { value: 1 }, uBead: { value: o.bead || 0 } }, m = show(set, new THREE.Mesh(g), soft => mat(set, THR_V, THR_F, u, { side: THREE.DoubleSide, defines: Object.assign(o.bead ? { BEAD: 1 } : {}, o.round ? { ROUND: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o.name || 'threads'; m.userData.u = u; m.userData.ib = ib; return m;
  }
  // the app's font, asked for once; true when it is there (or will not come)
  let fontOk = 0; const font = () => { if (!fontOk) { fontOk = 1; const f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px B612'), document.fonts.load('400 40px B612')]) : Promise.resolve(); f.catch(() => 0).then(() => { fontOk = 2; }); } return fontOk > 1; };
  // names written into the scene, in light: o: { list: [text, place, how far it leans back (0 upright .. 1 flat)], h: a name's height, col }; on(i, how much)
  function signs(set, o, par) {
    const n = o.list.length, CW = 512, CH = 64, cols = 4, rows = Math.ceil(n / cols), cv = document.createElement('canvas'); cv.width = CW * cols; cv.height = CH * rows; const g2 = cv.getContext('2d'); g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, cv.height); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    o.list.forEach(([t], i) => { let px = 44; g2.font = `700 ${px}px B612, sans-serif`; while (g2.measureText(t).width > CW - 24 && px > 20) g2.font = `700 ${px -= 2}px B612, sans-serif`; g2.fillText(t, (i % cols + .5) * CW, (Math.floor(i / cols) + .53) * CH); });
    const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 8; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(3 * n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    o.list.forEach(([, p, l], i) => { A.set([...p, l || 0], 4 * i); B.set([i % cols / cols, Math.floor(i / cols) / rows, 1], 3 * i); }); const bA = new THREE.InstancedBufferAttribute(B, 3); bA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', bA); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute vec3 iB; uniform vec3 uSz; uniform vec2 uCl; varying vec2 vU; varying float vB; ${HAZE} void main() { float a = iA.w * 1.5708; vec3 p = iA.xyz + vec3(position.x * uSz.x, position.y * uSz.y * cos(a), -position.y * uSz.y * sin(a)); vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vU = iB.xy + vec2(position.x + .5, .5 - position.y) * uCl; vB = iB.z * (1. - vHz * .75); if (iB.z < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform vec3 uCol; uniform sampler2D uTx; varying vec2 vU; varying float vB; ${FIN} void main() { float a = texture2D(uTx, vU).r; if (a < .12) discard; gl_FragColor = vec4(uCol * a * vB * uA * uA, 0.); }`, { uSz: { value: V3([o.h * CW / CH, o.h, 0]) }, uCl: { value: new THREE.Vector2(1 / cols, 1 / rows) }, uCol: { value: V3(rgb(o.col || '#dfe6f4')) }, uTx: { value: tx } }, {})); Object.assign(m.material, ADD, { depthWrite: true }); m.frustumCulled = false; m.renderOrder = 4; m.name = 'names';   // (its depth too: the page's lens would blur it with what lies behind)
    (par || set.group).add(m);
    return { m, on(i, v) { B[3 * i + 2] = v; bA.needsUpdate = true; } };
  }
  // letters written in ink on round things, always towards the eye: put(i, which of the texts, place, how much); near: how far before its place towards the eye (what covers the thing covers its letter)
  function inks(set, o, par) {
    const n = o.n, W = o.text.length, cv = document.createElement('canvas'); cv.width = 128 * W; cv.height = 128; const g2 = cv.getContext('2d'), draw = () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, 128); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '700 104px B612, sans-serif'; o.text.forEach((t, i) => g2.fillText(t, 128 * (i + .5), 70)); };
    draw(); const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(2 * n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const bA = new THREE.InstancedBufferAttribute(A, 4), bB = new THREE.InstancedBufferAttribute(B, 2); bA.setUsage(THREE.DynamicDrawUsage); bB.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', bA); g.setAttribute('iB', bB); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute vec2 iB; uniform vec2 uSz; varying vec2 vU; varying float vB; void main() { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.); mv.xyz += normalize(-mv.xyz) * uSz.y * sc; mv.xy += position.xy * uSz.x * sc * iB.y; gl_Position = projectionMatrix * mv; vU = vec2((iB.x + position.x + .5) / ${W}., .5 - position.y); vB = iA.w; if (iA.w < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform vec3 uCol; uniform sampler2D uTx; varying vec2 vU; varying float vB; void main() { float a = smoothstep(.25, .75, texture2D(uTx, vU).r) * vB * uA * uA; if (a < .02) discard; gl_FragColor = vec4(uCol * a, a); }`, { uSz: { value: new THREE.Vector2(o.h * 1.23, o.near || 0) }, uCol: { value: V3(rgb(o.col || '#070b16')) }, uTx: { value: tx } }, {})); Object.assign(m.material, OVER, { depthWrite: true, blendDst: THREE.OneMinusSrcAlphaFactor }); m.frustumCulled = false; m.renderOrder = 7; m.name = 'inks'; (par || set.group).add(m); let fresh = false;
    return { m, put(i, k, x, y, z, v, size = 1) { A[4 * i] = x; A[4 * i + 1] = y; A[4 * i + 2] = z; A[4 * i + 3] = v; B[2 * i] = k; B[2 * i + 1] = size; }, done(any) { m.visible = any !== false; if (!fresh && font()) { fresh = true; draw(); tx.needsUpdate = true; } bA.needsUpdate = bB.needsUpdate = true; } };
  }
  // short texts in light, each letter in its own colour, always towards the eye: o: { list: [[[letter, colour] ..], [x, y, z]], h: a letter's height }; on(i, how much)
  function words(set, o, par) {
    const n = o.list.length, W = Math.max(...o.list.map(w => w[0].length)), cv = document.createElement('canvas'); cv.width = 48 * W; cv.height = 64 * n; const g2 = cv.getContext('2d'), draw = () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, cv.height); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '700 52px B612, sans-serif'; o.list.forEach(([w], i) => { const wide = w.map(([c]) => (c === ' ' ? 12 : g2.measureText(c).width + 4)); let x = 24 * W - wide.reduce((a, b) => a + b, 0) / 2; w.forEach(([c, col], k) => { g2.fillStyle = col; g2.fillText(c, x + wide[k] / 2, 64 * i + 35); x += wide[k]; }); }); };
    draw(); const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    o.list.forEach(([, p], i) => { A.set([...p, 0], 4 * i); B[i] = i; }); const bA = new THREE.InstancedBufferAttribute(A, 4); bA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', bA); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 1)); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute float iB; uniform vec2 uSz; varying vec2 vU; varying float vB; ${HAZE} void main() { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.); mv.xy += position.xy * uSz * sc; haze(mv); gl_Position = projectionMatrix * mv; vU = vec2(position.x + .5, (iB + .5 - position.y) / ${n}.); vB = iA.w * (1. - vHz * .6); if (iA.w < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform sampler2D uTx; varying vec2 vU; varying float vB; ${FIN} void main() { vec3 a = texture2D(uTx, vU).rgb, b = texture2D(uTx, vU, 2.6).rgb; float h = smoothstep(.02, .26, max(b.r, max(b.g, b.b))) * .72; if (max(h, max(a.r, max(a.g, a.b))) < .03) discard; gl_FragColor = vec4(a * vB * uA * uA * 1.25, h * min(1., vB * 1.2) * uA); }`, { uSz: { value: new THREE.Vector2(o.h * .75 * W * 1.25, o.h * 1.25) }, uTx: { value: tx } }, {})); Object.assign(m.material, OVER, { depthWrite: true, blendDst: THREE.OneMinusSrcAlphaFactor });   // (a soft dark edge round each letter: it reads in front of a bright branch, too)
    m.frustumCulled = false; m.renderOrder = 5; m.name = 'words'; (par || set.group).add(m); let fresh = false;
    return { m, on(i, v) { A[4 * i + 3] = v; }, done() { let any = false; for (let i = 0; i < n; i++) if (A[4 * i + 3] > .004) any = true; m.visible = any; if (!fresh && font()) { fresh = true; draw(); tx.needsUpdate = true; } bA.needsUpdate = true; } };
  }
  // fine lines that point: from a label's place to what it names, with a dot at the end; drawn out while its label comes, drawn in as it goes. Or a mark of its own (on)
  //   items: { key: the label's place (anchors), a: from, b: to, dash, dot (its size), w (half its width), col, on: P => 0..1 (else: as the story's label at that place shows) }
  function pins(set, name, items, par) {
    const n = items.length, A = new Float32Array(4 * n), B = new Float32Array(4 * n), O = new Float32Array(4 * n), g = new THREE.InstancedBufferGeometry(), q = [0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1], at = [], own = items.map(() => null); let had = -1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6, 5, 7, 6]); items.forEach((e, i) => { A.set([...e.a, e.w || .0016], 4 * i); B.set([...e.b, e.dot === undefined ? .013 : e.dot], 4 * i); O.set([0, ...rgb(e.col || '#e9eef8')], 4 * i); });
    for (const [k, a] of [['iA', A], ['iB', B], ['iO', O]]) { const t = new THREE.InstancedBufferAttribute(a, 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, t); at.push(t); } const D = new Float32Array(items.map(e => e.dash || 0)); g.setAttribute('iD', new THREE.InstancedBufferAttribute(D, 1)); g.instanceCount = n;
    const m = show(set, new THREE.Mesh(g), soft => mat(set, `attribute vec4 iA, iB, iO; attribute float iD; uniform float uHalf; varying vec3 vC, vD; void main() { vec4 a = modelViewMatrix * vec4(iA.xyz, 1.), b = modelViewMatrix * vec4(iB.xyz, 1.); float o = smoothstep(0., 1., iO.x), sc = length(modelViewMatrix[0].xyz); vC = iO.yzw; vec4 p; if (position.z < .5) { p = mix(b, a, position.x * o); vec3 s = normalize(cross(b.xyz - a.xyz, p.xyz)); p.xyz += s * position.y * max(iA.w * sc, -p.z * .8 / (uHalf * projectionMatrix[1][1])); vD = vec3(position.x * o * length(iB.xyz - iA.xyz) * iD, 0., 0.); } else { p = b; p.xy += position.xy * iB.w * sc * smoothstep(0., .4, o); vD = vec3(position.xy, 1.); } gl_Position = projectionMatrix * p; if (iO.x < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; varying vec3 vC, vD; ${FIN} void main() { if (vD.z > .5) { float d = length(vD.xy); if (d > 1. || (d > .56 && d < .74)) discard; } else if (vD.x > 0. && fract(vD.x) > .56) discard;
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  gl_FragColor = fin(dusk(vC * .8, uA), 1.); }`, {}, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} })); m.name = 'pins'; if (par) par.add(m);
    // (a place that moves: set its ends with put, then tick)
    return { m, put(i, a, b) { if (a) A.set(a, 4 * i); if (b) B.set(b, 4 * i); at[0].needsUpdate = at[1].needsUpdate = true; }, tick(P) {
      const story = typeof APP !== 'undefined' && APP.mode === 'story' && typeof storyT === 'function', ts = story ? storyT(APP.t) : 0; if (story && had !== storyLabels().length) { had = storyLabels().length; items.forEach((e, i) => { own[i] = e.on ? null : storyLabels().filter(L => L.set === name && L.at === e.key); }); }
      let any = false; for (let i = 0; i < n; i++) { let o = 0; if (items[i].on) o = items[i].on(P); else if (story && own[i]) for (let k = 0; k < own[i].length; k++) { const L = own[i][k]; o = Math.max(o, Math.min(1, Math.max(0, Math.min((ts - L.tIn) / .6, (L.tOut - ts) / .5)))); } O[4 * i] = o; any = any || o > .004; } m.visible = any; if (any) at[2].needsUpdate = true; } };
  }
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    if (!set.swapOn) { set.swapOn = true; const was = set.setAlpha; set.setAlpha = x => { was(x); const soft = x < .995; for (const s of set.swap) s[0].material = soft ? s[2] : s[1]; }; }
    return mesh;
  }
  // o: { ball: Float32Array(4n), tint: Uint8Array(4n) (square roots of linear colours; the room), light: Uint8Array(2n), glow, grow }
  function balls(set, o) {
    const g = new THREE.BufferGeometry(), n = o.ball.length / 4; const at = new THREE.BufferAttribute(o.ball, 4); g.setAttribute('position', at); g.setAttribute('aBall', at); g.setAttribute('aTint', new THREE.BufferAttribute(o.tint, 4, true)); g.setAttribute('aLt', new THREE.BufferAttribute(o.light, 2, true)); g.setDrawRange(0, n);
    const m = new THREE.Points(g, mat(set, BALL_V, BALL_F, { uGlow: { value: o.glow || 0 }, uGrow: { value: 1 } }, { cover: true, defines: o.bump ? { BUMP: 1 } : {} })); m.frustumCulled = false; set.group.add(m); return m;
  }

  // ============================================================= the files ==
  // the triangles' corners as src/models/kit.py steps_ wrote them: how far each lies behind (even) or before (odd) the next new one, 7 bits a byte
  const corners = (f, m) => { if (m.ia) return m.ia; const a = m.ia = new (m.big ? Uint32Array : Uint16Array)(m.i), b = new Uint8Array(f.buf, f.at + m.ix, m.ib); for (let i = 0, p = 0, hi = 0; i < a.length; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); a[i] = x; if (x >= hi) hi = x + 1; } return a; };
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
  // pictures packed in a file (WebP), decoded while the story loads (from The living tissue, packages/topo3d on its branch): one number a pixel (R8).
  // o: { near: numbers that are names, not to be mixed; rgb: a colour picture (square roots of linear colours) }
  const PT = {};
  function pics(n, list) {
    let ok = true;
    for (const [k, o] of list) {
      const id = n + '/' + k; let p = PT[id];
      if (!p) { p = PT[id] = {}; createImageBitmap(new Blob([array(n, k)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; if (!(o && o.rgb)) t.format = THREE.RedFormat; t.unpackAlignment = 1; if (o && o.near) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; } else t.anisotropy = HI ? 8 : 4; if (o && o.tile) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; p.t = t; }).catch(e => { p.err = e; }); }
      if (p.err) { const e = p.err; delete PT[id]; throw e; }
      if (!p.t) ok = false;
    }
    return ok;
  }
  const pic = (n, k) => PT[n + '/' + k].t;
  // everything a set draws, sent to the graphics card in the load and not in the frame that first shows it (its pictures, its meshes: drawn once, unseen, with a plain
  // material into a picture of one pixel); true while some is left
  const ST = { list: null, i: 0, rt: null, cam: null, mat: null };
  function settle(r, group) {
    if (!ST.list) { ST.list = []; ST.i = 0; group.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; for (const m of [o.material, ...(o.userData.alt || [])]) for (const k in m.uniforms || {}) { const t = m.uniforms[k].value; if (t && t.isTexture && !t.isRenderTargetTexture && t.image && !ST.list.includes(t)) ST.list.push(t); } if (o.isMesh) ST.list.push(o); }); if (!ST.rt) { ST.rt = new THREE.WebGLRenderTarget(1, 1); ST.cam = new THREE.PerspectiveCamera(); ST.mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); } }
    const t0 = performance.now(), was = r.getRenderTarget(), xr = r.xr.enabled; r.xr.enabled = false;
    try { while (ST.i < ST.list.length && performance.now() - t0 < 30) { const o = ST.list[ST.i++]; if (o.isTexture) { r.initTexture(o); continue; } const m = o.material, v = o.visible, p = o.parent, k = o.children; o.material = ST.mat; o.visible = true; o.children = []; try { r.setRenderTarget(ST.rt); r.render(o, ST.cam); } finally { o.material = m; o.visible = v; o.parent = p; o.children = k; } } }
    catch (e) { ST.i = ST.list.length; } finally { r.setRenderTarget(was); r.xr.enabled = xr; }
    if (ST.i < ST.list.length) return true; ST.list = null; return false;
  }
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true)); if (m.uv !== undefined) g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(f.buf, f.at + m.uv, m.n * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(corners(f, m), 1)); g.userData = { s: m.s, c: m.c }; return g;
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

  // a ball as a shape to copy
  const sphere = (col, n) => { const rows = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; rows.push([Math.max(1e-4, Math.sin(t)), -Math.cos(t)]); } return turned(rows, 2 * n, col); };   // (rows run upwards: outwards is out)

  // the dive from one scale into the next: the set grows (z 0 to 1) or shrinks (0 to -1) while the point P of it comes to the middle
  // (big: how much, less in a headset, where nothing may come up to the head)
  const zoom = (set, z, P, big = 5) => { if (typeof XR !== 'undefined' && XR.on) big = Math.min(big, 2.2); const g = set.group, k = Math.exp(z * Math.log(big)), m = 1 - Math.min(Math.abs(z), 1), c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), x = P[0] * (m - k), y = P[1] * (m - k), w = P[2] * (m - k); g.scale.setScalar(k); g.position.set(c * x + n * w, y, c * w - n * x); };

  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uAr.value = U.uArV.value = o.ar ? 1 : 0; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; }
  // the finer models are a computer's; a headset and a phone take the lighter ones
  const HI = !/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && (navigator.deviceMemory || 8) >= 4, hi = () => HI, mol = HI ? 'mols_hi' : 'mols';   // (the molecules' file)
  // a cubic curve between a and d, pulled towards b and c
  class Bez extends THREE.Curve { constructor(a, b, c, d) { super(); this.v = [a, b, c, d]; } getPoint(t, o = new THREE.Vector3()) { const [a, b, c, d] = this.v, s = 1 - t; return o.copy(a).multiplyScalar(s * s * s).addScaledVector(b, 3 * s * s * t).addScaledVector(c, 3 * s * t * t).addScaledVector(d, t * t * t); } }
  return { Bez, U, pics, pic, settle, pict, glows, beams, ADD, OVER, hi, mol, rgb, lin, zoom, need, file: n => F[n].head, array, geo, solid, wallSolid, lamps, copies, copyGeo, turned, sphere, show, mols, row, threads, pins, signs, inks, words, font, balls, mat, uni, frame, GLSL: { SWAY, FIN, LIGHT, HAZE }, V3, drop() { if (ST.rt) { ST.rt.dispose(); ST.mat.dispose(); ST.rt = null; } ST.list = null; for (const k in F) delete F[k]; for (const k in PT) { const t = PT[k].t; if (t) { t.dispose(); if (t.image && t.image.close) t.image.close(); } delete PT[k]; } } };
})();
// What stands behind: a dark, quiet room. A little cool light high up and far away, warmer and darker towards the floor; in AR (your own room behind it)
// nothing. k: how much of it shows (a set's `back`).
const BACK = { on: null, k: { value: 1 }, make(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({ uK: BACK.k }, LK.U),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uK; ${LK.GLSL.FIN}
void main() { vec3 d = normalize(vD); vec3 c = mix(vec3(.0030, .0030, .0062), vec3(.0060, .0086, .0165), smoothstep(-.35, .75, d.y)); float a = max(0., dot(d, normalize(vec3(-.55, .42, -.72)))), b = max(0., dot(d, normalize(vec3(.72, -.05, -.62)))); c += uK * (vec3(.010, .017, .030) * pow(a, 6.) + vec3(.013, .008, .010) * pow(b, 5.)); c += (grid(gl_FragCoord.xy) - .5) * .0008; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), m); s.renderOrder = -100; s.frustumCulled = false; scene.add(s); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; } };

// The page's lens: what a camera adds to the picture, on a page only. The scene is drawn linear into a target of our own;
// then what is out of focus is blurred, bright things glow a little, and the film curve, a vignette and a fine grain
// finish it. Nothing of it is needed to read the picture; a headset draws none of it, and whatever fails the frame is
// drawn straight (LENS.draw says false).
//   LENS.draw(renderer, scene, camera, focus, t)   true: it drew the frame
//   LENS.step   3 all, 2 a lighter blur, 1 glow and grade only, 0 off; LENS.auto: steps down by itself where frames are slow
//   LENS.warm(renderer)   compiles one program a call, true while there are more; LENS.dispose()
const LENS = (() => {
  const T = { ok: true, w: 0, h: 0, rt: null, half: null, blur: null, glow: [], aim: null, turn: 0, at: -1, foc: 0, ms: 0, ps: null, sc: null, cam: null, tri: null, i: 0 }, SZ = new THREE.Vector2(), MAXPX = 2.6e6;
  const L = { step: 3, auto: true, aperture: 1, glow: 1, grade: 1, why: '', slow: 0, last: 0, n: 0 };
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  // where it is sharp: about as far as the story asks (uLens.y), drawn to what really stands in the middle of the picture (a block's face, not the block's heart): the middle's
  // places, each by its nearness; what lies far behind counts for nothing. Kept in a picture of one point as a share of the story's own distance, and it glides there
  // (uK: how much of the way in this frame), as a camera operator's hand would: a thread that crosses the middle does not pull it
  const VS_AIM = `varying float vFo; uniform sampler2D uDep, uB; uniform vec4 uLens; uniform vec2 uNF; uniform float uK;
void main() { gl_Position = vec4(position.xy, 0., 1.); float s = 0., w = 0., f = uLens.y;
  for (int i = 0; i < 63; i++) { vec2 g = vec2(float(i % 9) - 4., float(i / 9) - 3.) / vec2(4., 3.); float d = textureLod(uDep, .5 + g * vec2(.22, .26), 0.).r * 2. - 1., z = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)), k = exp(-dot(g, g) * 1.2) * smoothstep(1.9, 1.35, z / f); s += k / max(z, f * .2); w += k; }
  float r = mix(1., w / max(s, 1e-5) / f, .85 * smoothstep(.0, 8., w)); vFo = uK > .999 ? r : mix(textureLod(uB, vec2(.5), 0.).r, r, uK); }`;
  const VS_HALF = `varying vec2 vUv; varying float vFo; uniform sampler2D uB; uniform vec4 uLens; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); vFo = uLens.y * textureLod(uB, vec2(.5), 0.).r; }`;
  const HEAD = `varying vec2 vUv; uniform sampler2D uPic, uDep, uB, uG; uniform vec4 uPx, uLens; uniform vec2 uNF; uniform float uT, uGlow, uOn;/*F*/
float dist(vec2 u) { float d = texture2D(uDep, u).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
float coc(float z) { float c = uLens.x * (z - uLens.y) / max(z, .02); return clamp(sign(c) * max(abs(c) - uLens.w, 0.), -uLens.z, uLens.z); }   // (px of the half picture; behind the focus above 0)
vec3 ok(vec3 c) { return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 24.) : vec3(0.); }
`;
  const FS = {
    aim: 'varying float vFo; void main() { gl_FragColor = vec4(vFo, 0., 0., 1.); }',
    // half size: colour, and how far out of focus: the nearest of four, so that a near thing's edge keeps its blur
    half: HEAD.replace('/*F*/', ' varying float vFo;').replace('z - uLens.y', 'z - vFo') + `void main() { vec2 o = uPx.zw * .5; vec3 c = vec3(0.); float k = 0., w = 0.; for (int i = 0; i < 4; i++) { vec2 u = vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); vec4 pq = texture2D(uPic, u); vec3 q = ok(pq.rgb) * (1. - .85 * clamp(pq.a - 1., 0., 1.)); float z = coc(dist(u)), a = 1. / (1. + max(q.r, max(q.g, q.b))); c += q * a; w += a; if (i == 0 || z < k) k = z; } gl_FragColor = vec4(c / w, k); }`,
    // the blur: places on a spiral; a place counts where its own blur reaches this pixel (what is behind never spreads over what is sharp)
    blur: HEAD + `uniform float uN; void main() { vec4 m = texture2D(uPic, vUv); float own = abs(m.a), W = 1., an = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = m.rgb; float near = 0.;
  for (int i = 1; i < 44; i++) { if (float(i) >= uN) break; float r = sqrt(float(i) / uN), t = float(i) * 2.39996 + an; vec4 q = texture2D(uPic, vUv + vec2(cos(t), sin(t)) * r * uLens.z * uPx.zw); float R = r * uLens.z, reach = q.a > m.a ? min(abs(q.a), max(own, .5)) : abs(q.a), w = smoothstep(R - 1., R + 1., reach); c += q.rgb * w; W += w; if (q.a < 0.) near = max(near, w * min(-q.a / 3., 1.)); }
  gl_FragColor = vec4(c / W, max(smoothstep(.35, 1.4, own), near)); }`,
    // the blur's grain, taken out: its places are turned from pixel to pixel so that nine neighbours together make one full disc
    calm: HEAD + `void main() { vec3 c = vec3(0.); float a = 0., W = 0.; for (int i = 0; i < 9; i++) { vec4 q = texture2D(uPic, vUv + (vec2(float(i % 3), float(i / 3)) - 1.) * uPx.zw); float w = q.a + .02; c += q.rgb * w; a += q.a; W += w; } gl_FragColor = vec4(c / W, min(a / 9., texture2D(uPic, vUv).a * 1.5 + .25 * step(.5, a / 9.))); }`,
    down: HEAD + `uniform float uFirst; void main() { vec2 o = uPx.zw; vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 13; i++) { vec2 d = i < 9 ? vec2(float(i % 3) - 1., float(i / 3) - 1.) * 2. : vec2(i % 2 == 0 ? -1. : 1., i < 11 ? -1. : 1.); float k = i < 9 ? (i == 4 ? .125 : (i % 2 == 0 ? .03125 : .0625)) : .125; vec3 q = ok(texture2D(uPic, vUv + d * o).rgb); if (uFirst > .5) { float l = max(q.r, max(q.g, q.b)); q *= smoothstep(.55, 1.8, l) / (1. + .25 * l); } c += q * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`,
    up: HEAD + `void main() { vec2 o = uPx.zw; vec3 c = texture2D(uPic, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); c += texture2D(uPic, vUv + s * o).rgb + texture2D(uPic, vUv + vec2(s.x * (i < 2 ? 1. : 0.), s.y * (i < 2 ? 0. : 1.)) * o * 1.).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(uB, vUv).rgb, 1.); }`,
    end: HEAD + `void main() { vec4 s = texture2D(uPic, vUv); vec3 c = ok(s.rgb); float a = s.a; if (uOn > .5) { vec4 b = texture2D(uB, vUv); b.a *= 1. - .85 * clamp(s.a - 1., 0., 1.); c = mix(c, b.rgb, b.a);   // (a lamp, marked by its alpha above 1, stays sharp whatever stands behind it)
  a = max(a, b.a * step(.004, dot(b.rgb, vec3(1.)))); }
  c += texture2D(uG, vUv).rgb * uGlow; vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.12, .62, dot(q, q) * 1.35);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(c, c * vec3(.985, 1., 1.03), (1. - l) * .8);
  float n = fract(sin(dot(floor(gl_FragCoord.xy) + mod(floor(uT * 24.), 97.) * vec2(3.7, 9.1), vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018 * (.4 + .6 * (1. - l)) , 1.); }`,
  };
  const V4 = () => ({ value: new THREE.Vector4() });
  function programs() {
    if (T.ps) return; T.ps = {}; T.U = { uPic: { value: null }, uDep: { value: null }, uB: { value: null }, uG: { value: null }, uPx: V4(), uLens: V4(), uNF: { value: new THREE.Vector2() }, uT: { value: 0 }, uGlow: { value: 0 }, uOn: { value: 0 }, uN: { value: 32 }, uFirst: { value: 0 }, uK: { value: 1 } };
    for (const k in FS) T.ps[k] = new THREE.ShaderMaterial({ uniforms: T.U, vertexShader: k === 'half' ? VS_HALF : k === 'aim' ? VS_AIM : VS, fragmentShader: FS[k], depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); T.tri = new THREE.Mesh(g, T.ps.end); T.tri.frustumCulled = false; T.sc = new THREE.Scene(); T.sc.add(T.tri); T.cam = new THREE.Camera();
  }
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; };
  function sizes(r) {
    r.getDrawingBufferSize(SZ); let w = SZ.x, h = SZ.y; const k = Math.min(1, Math.sqrt(MAXPX / Math.max(1, w * h))); w = Math.max(2, Math.round(w * k)); h = Math.max(2, Math.round(h * k)); if (T.rt && T.w === w && T.h === h) return; drop(); T.w = w; T.h = h;
    T.rt = target(w, h, { depthBuffer: true, samples: 4 }); T.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); T.half = target(w >> 1, h >> 1); T.blur = target(w >> 1, h >> 1); T.aim = [0, 1].map(() => target(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); T.at = -1; T.glow = []; for (let i = 0; i < 5; i++) T.glow.push([target(w >> (i + 1), h >> (i + 1)), target(w >> (i + 1), h >> (i + 1))]);
  }
  function drop() { for (const t of [T.rt, T.half, T.blur, ...(T.aim || []), ...T.glow.flat()]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } T.rt = T.half = T.blur = T.aim = null; T.glow = []; T.w = 0; }
  function pass(r, k, to, pic, b) { const U = T.U, i = pic.image || {}; U.uPic.value = pic; U.uB.value = b || null; const w = i.width || T.w, h = i.height || T.h; U.uPx.value.set(w, h, 1 / w, 1 / h); T.tri.material = T.ps[k]; r.setRenderTarget(to); r.render(T.sc, T.cam); }
  // frames slower than 24 ms for a second and a half: a step lower; never up again by itself
  function pace(now) { const d = now - L.last; L.last = now; if (!L.auto || d <= 0 || d > 400) return; L.n++; if (L.n < 90) return; L.slow = L.slow * .96 + (d > 24 ? 1 : 0) * .04; if (L.slow > .8 && L.step > 1) { L.step--; L.slow = 0; L.n = 0; } }
  L.draw = (r, scene, cam, focus, t) => {
    if (!T.ok || !L.step) return false;
    try {
      pace(performance.now()); programs(); sizes(r); const U = T.U, was = r.getRenderTarget(), H = T.h >> 1, blur = L.step > 1 && L.aperture > .01;
      r.setRenderTarget(T.rt); r.render(scene, cam);
      U.uDep.value = T.rt.depthTexture; U.uNF.value.set(cam.near, cam.far); U.uT.value = t % 1000; U.uLens.value.set(H * .030 * L.aperture, focus, Math.min(15, H * .030), .35);
      if (blur) {   // (a jump in the story, or a cut to another scene: the focus is there at once)
        const now = performance.now(), ds = t - T.at, dt = ds > 1e-4 ? ds : Math.min((now - T.ms) / 1000, .1), cut = T.at < 0 || ds < -.001 || ds > .6 || Math.abs(focus / T.foc - 1) > .25; T.at = t; T.ms = now; T.foc = focus;
        U.uK.value = cut ? 1 : 1 - Math.exp(-dt / .45); T.turn = 1 - T.turn; pass(r, 'aim', T.aim[T.turn], T.rt.texture, T.aim[1 - T.turn].texture);
        pass(r, 'half', T.half, T.rt.texture, T.aim[T.turn].texture); U.uN.value = L.step > 2 ? 44 : 22; pass(r, 'blur', T.blur, T.half.texture); pass(r, 'calm', T.half, T.blur.texture); }
      U.uFirst.value = 1; T.glow.forEach((g, i) => { pass(r, 'down', g[0], i ? T.glow[i - 1][0].texture : T.rt.texture); U.uFirst.value = 0; });
      for (let i = T.glow.length - 2; i >= 0; i--) pass(r, 'up', T.glow[i][1], i === T.glow.length - 2 ? T.glow[i + 1][0].texture : T.glow[i + 1][1].texture, T.glow[i][0].texture);
      U.uG.value = T.glow[0][1].texture; U.uGlow.value = .085 * L.glow; U.uOn.value = blur ? 1 : 0; pass(r, 'end', was, T.rt.texture, blur ? T.half.texture : null); r.setRenderTarget(was); return true;
    } catch (e) { T.ok = false; L.why = String(e && e.message || e); console.error(e); r.setRenderTarget(null); return false; }
  };
  L.warm = r => { programs(); const ks = Object.keys(T.ps); if (T.i >= ks.length) return false; T.tri.material = T.ps[ks[T.i++]]; try { r.compile(T.sc, T.cam); } catch (e) { return false; } return true; };
  L.dispose = () => { drop(); if (T.ps) for (const k in T.ps) T.ps[k].dispose(); if (T.tri) T.tri.geometry.dispose(); T.ps = null; T.i = 0; };
  return L;
})();

// Everything molecular in this story is drawn atom by atom, each a true lit ball. A helpers file, not a set.
//   ATOM.enz(set, o)      the enzyme that copies DNA and its ring (data/atoms.bin, src/models/models.py; Protein Data Bank 6TNY)
//   ATOM.nuc(set, n, o)   n nucleotides, each a copy of one of 13 kinds (A C G T of DNA, A C G U of RNA, the four letters of a loop, the two phosphates a free letter brings):
//                         put(i, kind, x, y, z, q, size, how free, glow, which strand (0 old .. 1 new), light, grey, when it is made, its part), done(). Lengths in nanometres.
// One drawing call each: a point an atom. On a computer every ball writes its own depth, so that two atoms that touch meet in a clean line, as in a molecule's model; elsewhere
// the nearer ball simply covers the other. Each atom knows how open it lies and to which side (worked out in the model), so the hollows between the atoms are dark on their own side.
const ATOM = (() => {
  const { SWAY, FIN, LIGHT, HAZE } = LK.GLSL, HI = LK.hi(), LCOL = ['#e8860e', '#56b4e9', '#f2ea48', '#cc79a7'];
  const HEAD = `uniform float uHalf, uNm, uGrow; uniform vec3 uKey; varying vec3 vC, vK, vY, vO, vP; varying vec4 vR; varying float vG; ${HAZE}
void ball(vec3 p, float r, vec3 bent, mat3 R) { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; float rv = r * uNm * sc, px = 2. * rv * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.7, 900.); gl_PointSize = s + 1.5; vR = vec4(rv, 0., (s + 1.5) / s, min(1., px * px / 2.9)); vO = R * bent; vK = normalize(R * uKey); vY = R * vec3(0., 1., 0.); }
`;
  const FRAG = `uniform float uA, uGlow; uniform mat4 projectionMatrix; varying vec3 vC, vK, vY, vO, vP; varying vec4 vR; varying float vG; ${FIN}${LIGHT}
void main() {
  vec2 c = (gl_PointCoord * 2. - 1.) * vR.z; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vR.w; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), V = normalize(vec3(0., 0., 1.) - .35 * vec3(vP.xy / max(-vP.z, .1), 0.));
#ifdef DEEP
  float z = vP.z + N.z * vR.x; gl_FragDepth = .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / -z + .5;
#endif
  float o = clamp(abs(vR.y) + .667 * dot(vO, N), .015, 1.), k = clamp(o * 1.35, 0., 1.) * vG;
  vec3 q = lit(vC, N, V, vK, vY, o, o, k, .12, .36); gl_FragColor = fin(dusk(veil(q), uA), a);
}`;
  // ------------------------------------------------------------------------------------------------- the enzyme --
  function enz(set, o) {
    const E = LK.array('atoms', 'enz'), L = LK.array('atoms', 'enzL'), C = LK.array('atoms', 'enzC'), n = C.length, P = new Float32Array(4 * n), g = new THREE.BufferGeometry(); for (let i = 0; i < 4 * n; i++) P[i] = E[i] * .001;
    const ib = new THREE.InterleavedBuffer(P, 4), lb = new THREE.InterleavedBuffer(L, 5); g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('aRad', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('aL', new THREE.BufferAttribute((() => { const q = new Int8Array(4 * n); for (let i = 0; i < n; i++) q.set(L.subarray(5 * i, 5 * i + 4), 4 * i); return q; })(), 4, true)); g.setAttribute('aW', new THREE.BufferAttribute((() => { const q = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { q[4 * i] = C[i]; q[4 * i + 1] = Math.max(0, L[5 * i + 4]) * 2; const s = (i * 7919) % 255; q[4 * i + 2] = s; } return q; })(), 4, true));
    const pal = (o.pal || ['#8ea2c4', '#cf7462', '#93a0b0', '#a9a4b8', '#8a9aa4', '#c4a272', '#ccab7e', '#b99664']).map(c => LK.V3(LK.rgb(c))), u = { uNm: { value: o.nm }, uPal: { value: pal }, uWho: { value: new Float32Array(8).fill(1) }, uGlow: { value: 0 }, uCut: { value: 0 }, uCa: { value: new THREE.Vector3(0, 0, 1) }, uCd: { value: .55 }, uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() } };   // (uCut: a funnel is open from the front down to the way from uC0 to uC1, so that one looks into the enzyme's hand)
    const V = `attribute vec4 aL, aW; attribute float aRad; uniform vec3 uPal[8], uCa, uC0, uC1; uniform float uWho[8], uCut, uCd; ${HEAD}
void main() { mat3 R = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz); int k = int(aW.x * 255. + .5); vec3 r = position - uC0, sg = uC1 - uC0; float d = dot(r, uCa); r -= d * uCa; sg -= dot(sg, uCa) * uCa; r -= sg * clamp(dot(r, sg) / max(dot(sg, sg), 1e-4), 0., 1.); float rc = uCut * (1.25 + .26 * max(d, 0.)), rh = length(r), s = d < -uCd ? 1. : smoothstep(rc - .10, rc + .02, rh);
  if (s < .25) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } ball(position, aRad * s, aL.xyz, R); vR.y = mix(aL.w, max(aL.w, .42), uCut * (1. - smoothstep(rc, rc + .8, rh)) * step(-uCd, d)); vG = aW.y; vC = uPal[k] * (.86 + .28 * aW.z) * uWho[k]; }`;
    const m = new THREE.Points(g, LK.mat(set, V, FRAG, u, { cover: true, defines: HI ? { DEEP: 1 } : {} })); m.frustumCulled = false; m.name = 'enzyme'; m.userData.u = u; (o.parent || set.group).add(m); return m;
  }
  // -------------------------------------------------------------------------------------------- the nucleotides --
  let tab = null; const table = () => { if (tab) return tab; const a = LK.array('atoms', 'nuc'), w = LK.file('atoms').w, k = a.length / 12 / w; tab = new THREE.DataTexture(a, w * 3, k, THREE.RGBAFormat, THREE.FloatType); tab.needsUpdate = true; return tab; };
  const NUC_V = `attribute vec4 iP, iQ, iS, iL; uniform highp sampler2D uTab; uniform vec3 uLet[4], uOld, uNew; uniform float uCount[13], uPart[24], uMark, uFront, uBare, uThin, uSlim; ${HEAD}
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  int k = int(iP.w + .5), i = int(position.x + .5); float b = clamp((uGrow - iL.w) * 1.6, 0., 1.), s = iS.x * b * b * (3. - 2. * b); if (float(i) >= uCount[k] || s < .01) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
  if (uBare > .5 && texelFetch(uTab, ivec2(3 * i + 2, k), 0).x > .5) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }   // (the base alone)
  vec4 a = texelFetch(uTab, ivec2(3 * i, k), 0), e = texelFetch(uTab, ivec2(3 * i + 1, k), 0), f = texelFetch(uTab, ivec2(3 * i + 2, k), 0); mat3 R = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz);
  ball(iP.xyz + rot(iQ, a.xyz) * s, a.w * s * (f.x > .5 ? uThin : uSlim), rot(iQ, e.xyz) * (1. - iS.y * .7), R); vR.y = mix(e.w, .78, iS.y); vG = iL.x;
  vec3 let4 = uLet[k & 3]; if (k > 7 && k < 12) let4 = uLet[k == 8 || k == 9 ? 3 : k == 10 ? 1 : 2]; vec3 back = mix(uOld, uNew, iS.w); back = f.x > 1.5 ? back * vec3(1.02, .93, .82) * (1. - .22 * f.y) : back * (.92 - .16 * f.y); if (k == 12) back = vec3(.47, .40, .36) * (1. - .35 * f.y);
  vC = f.x < .5 ? let4 * (1. - .17 * f.y) : back; vC = mix(vC, vec3(dot(vC, vec3(.3, .55, .15))) * .55, iL.z) * uPart[int(iS.z + .5)] + (f.x < .5 ? let4 : back) * (iL.y * uMark * uPart[int(iS.z + .5)] + uFront * exp(-(uGrow - iL.w) * .45));   // (uFront: what has just been made glows)
}`;
  function nuc(set, n, o) {
    const g = new THREE.InstancedBufferGeometry(), w = LK.file('atoms').w, p = new Float32Array(3 * w); for (let i = 0; i < w; i++) p[3 * i] = i; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.instanceCount = n;
    const A = new Float32Array(16 * n), ib = new THREE.InstancedInterleavedBuffer(A, 16); if (o.live) ib.setUsage(THREE.DynamicDrawUsage); for (const [k, at] of [['iP', 0], ['iQ', 4], ['iS', 8], ['iL', 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, 4, at));
    const u = { uNm: { value: o.nm }, uTab: { value: table() }, uCount: { value: new Float32Array(LK.file('atoms').counts) }, uLet: { value: LCOL.map(c => LK.V3(LK.rgb(c))) }, uOld: { value: LK.V3(LK.rgb(o.old || '#8f98a8')) }, uNew: { value: LK.V3(LK.rgb(o.fresh || '#f2eee4')) }, uGrow: { value: 1e6 }, uPart: { value: new Float32Array(24).fill(1) }, uMark: { value: 1 }, uFront: { value: 0 }, uThin: { value: o.thin || 1 }, uSlim: { value: 1 }, uBare: { value: o.bare ? 1 : 0 }, uGlow: { value: 0 } };
    const m = new THREE.Points(g, LK.mat(set, NUC_V, FRAG, u, { cover: true, defines: HI ? { DEEP: 1 } : {} })); m.frustumCulled = false; m.name = 'letters'; m.userData.u = u; (o.parent || set.group).add(m);
    return { m, u, A, n, put(i, kind, x, y, z, q, size = 1, free = 0, glow = 0, tint = 0, dim = 1, grey = 0, birth = -1e6, part = 0) { const j = 16 * i; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = kind; A[j + 4] = q.x; A[j + 5] = q.y; A[j + 6] = q.z; A[j + 7] = q.w; A[j + 8] = size; A[j + 9] = free; A[j + 10] = part; A[j + 11] = tint; A[j + 12] = dim; A[j + 13] = glow; A[j + 14] = grey; A[j + 15] = birth; }, hide(i) { A[16 * i + 8] = 0; }, done() { ib.needsUpdate = true; } };
  }
  // a small RNA hairpin: an even helix of its pairs (top 5'-3', bottom 3'-5', letters 0..3) closed by the loop UUCG; frames(n) works the helix out, hair() puts it: from: its first place among the
  // nucleotides, (x, y, z) in nm its foot, q its turn, open[k] 0..1 how far pair k has come apart; it gives back the next free place
  const D2 = Math.PI / 180, turn = (x, y, z, w) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x, y, z), w * D2), FLIP = new THREE.Quaternion(1, 0, 0, 0), hq = new THREE.Quaternion(), hz = new THREE.Quaternion(), hp = new THREE.Vector3(), hv = new THREE.Vector3(), ZZ = new THREE.Vector3(0, 0, 1), STAND = turn(1, 0, 0, -90);
  const STEP = (() => { const h = turn(0, 0, 1, 16), r = h.clone().multiply(turn(0, 1, 0, 8.5)).multiply(h); return { r, d: new THREE.Vector3(0, -.155, .330).applyQuaternion(h.clone().multiply(turn(0, 1, 0, 4.25))) }; })();
  const FR = []; { let q = new THREE.Quaternion(), p = new THREE.Vector3(); for (let k = 0; k < 8; k++) { FR.push([q.clone(), p.clone()]); p = STEP.d.clone().applyQuaternion(q).add(p); q = q.clone().multiply(STEP.r); } const m = FR[0][1].clone().add(FR[5][1]).multiplyScalar(.5); m.z = 0; const ax = FR.slice(0, 6).reduce((a, f) => a.add(f[1]), new THREE.Vector3()).multiplyScalar(1 / 6); ax.z = 0; for (const f of FR) f[1].sub(ax); }
  function hair(nuc, i, top, bot, x, y, z, q, o = {}) { for (let k = 0; k < top.length; k++) for (let s = 0; s < 2; s++) { const op = o.open ? o.open[k] : 0; hq.copy(q).multiply(STAND).multiply(FR[k][0]); if (s) hq.multiply(FLIP); if (op) hq.multiply(hz.setFromAxisAngle(ZZ, -.42 * op)); hp.copy(FR[k][1]).applyQuaternion(STAND).applyQuaternion(q); hv.set(.05 * op, .16 * op, 0).applyQuaternion(hq); nuc.put(i++, 4 + (s ? bot[k] : top[k]), x + hp.x + hv.x, y + hp.y + hv.y, z + hp.z + hv.z, hq, o.size === undefined ? 1 : o.size, .4 * op, o.glow ? o.glow[k] : 0, .5, o.dim === undefined ? 1 : o.dim, o.grey || 0); }
    const f = FR[top.length - 1]; hq.copy(q).multiply(STAND).multiply(f[0]); hp.copy(f[1]).applyQuaternion(STAND).applyQuaternion(q); for (let k = 0; k < 4; k++) nuc.put(i++, 8 + k, x + hp.x, y + hp.y, z + hp.z, hq, o.size === undefined ? 1 : o.size, 0, 0, .5, o.dim === undefined ? 1 : o.dim, o.grey || 0); return i; }
  return { hair, enz, nuc, LCOL, TWIST: 34.3 * Math.PI / 180, RISE: .332, drop() { if (tab) { tab.dispose(); tab = null; } } };
})();

// The workshop: the shapes and the materials of the story's instruments, brass, steel, enamel, walnut and glass. A helpers file, not a set.
//   FORGE.make()         a heap of triangles to add shapes to: lathe, extrude (its edges broken by a small bevel, as on any real part), gear (involute teeth), cam, rack, bar, ring, ball
//   FORGE.mesh(set, heap, o)   the heap as one mesh; o.copies: n of them, each placed by put(i, x, y, z, quaternion, size)
//                        o.shade: what darkens the wooden table: [x0, z0, x1, z1, radius, softness, strength, 1: a cast shadow that gets softer on its way], in the table's own frame
//   FORGE.glass(set, geo, o)   a glass shell: only what it mirrors and its darker edge
// Metal is nothing but what it mirrors: a small studio is worked out in the shader (a large soft box above, two tall ones at the sides, a dark floor), sharper or softer by how rough the
// part is, with the fine lines the lathe left running round it (aBr: the place across those lines).
const FORGE = (() => {
  const { FIN, LIGHT, HAZE } = LK.GLSL, V3 = THREE.Vector3;
  // what a part is made of: its colour (the mirror colour of a metal, the paint of anything else), how rough, whether a metal, how strong the lathe's lines
  const MAT = { brass: [.94, .60, .23, .17, 1, 1], steel: [.60, .61, .63, .16, 1, .6], blue: [.74, .71, .62, .24, 0, 0], copper: [.93, .52, .36, .22, 1, 1], enamel: [.50, .48, .43, .28, 0, 0], walnut: [.050, .021, .010, .40, 0, 0], ink: [.012, .012, .016, .4, 0, 0], ruby: [.60, .02, .05, .08, 0, 0] }, NAMES = Object.keys(MAT);
  function make() {
    const P = [], N = [], M = [], I = [], UV = []; let mat = 0, mx = new THREE.Matrix4(), nm = new THREE.Matrix3(), ao = 1; const v = new V3(), w = new V3();
    const H = {
      use(name, a = 1) { mat = NAMES.indexOf(name); ao = a; return H; },
      at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { mx.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(s, s, s)); nm.getNormalMatrix(mx); return H; },
      set(m) { mx.copy(m); nm.getNormalMatrix(mx); return H; },
      vert(x, y, z, nx, ny, nz, br = 0, a = 1, u = 0, uv = 0) { v.set(x, y, z).applyMatrix4(mx); w.set(nx, ny, nz).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(w.x, w.y, w.z); M.push(mat, br, ao * a); UV.push(u, uv); return P.length / 3 - 1; },
      tri(a, b, c) { I.push(a, b, c); return H; },
      // a turned part: rows of [radius, height], round the y axis; a corner sharper than 30 degrees stays a corner
      lathe(rows, sides = 40, from = 0, to = Math.PI * 2) {
        const seg = []; for (let i = 0; i + 1 < rows.length; i++) { const dr = rows[i + 1][0] - rows[i][0], dy = rows[i + 1][1] - rows[i][1], l = Math.hypot(dr, dy); seg.push(l ? [dy / l, -dr / l] : [1, 0]); }
        let run = 0; for (let i = 0; i < seg.length; i++) { const q = seg[i], a = i && seg[i - 1][0] * q[0] + seg[i - 1][1] * q[1] > .86 ? [q[0] + seg[i - 1][0], q[1] + seg[i - 1][1]] : q, b = i + 1 < seg.length && seg[i + 1][0] * q[0] + seg[i + 1][1] * q[1] > .86 ? [q[0] + seg[i + 1][0], q[1] + seg[i + 1][1]] : q, l = Math.hypot(rows[i + 1][0] - rows[i][0], rows[i + 1][1] - rows[i][1]);
          for (let k = 0; k <= sides; k++) { const t = from + (to - from) * k / sides, c = Math.cos(t), s = Math.sin(t); const x = H.vert(rows[i][0] * c, rows[i][1], rows[i][0] * s, a[0] * c, a[1], a[0] * s, run), y = H.vert(rows[i + 1][0] * c, rows[i + 1][1], rows[i + 1][0] * s, b[0] * c, b[1], b[0] * s, run + l); if (k) I.push(x - 2, y - 2, x, x, y - 2, y); } run += l; }
        return H;
      },
      // a flat part of any outline (and holes), d thick (z from -d/2 to d/2), its edges broken by b
      extrude(outline, holes, d, b = .003, face) {
        const all = [outline, ...holes], inset = all.map(c => c.map((p, i) => { const q = c[(i + c.length - 1) % c.length], r = c[(i + 1) % c.length], a = [p[1] - q[1], q[0] - p[0]], e = [r[1] - p[1], p[0] - r[0]], la = Math.hypot(...a) || 1, le = Math.hypot(...e) || 1, m = [a[0] / la + e[0] / le, a[1] / la + e[1] / le], lm = Math.hypot(...m) || 1, k = Math.min(2.2, 2 / Math.max(.4, lm)); return [p[0] - m[0] / lm * b * k, p[1] - m[1] / lm * b * k]; }));
        const T = THREE.ShapeUtils.triangulateShape(inset[0].map(p => new THREE.Vector2(...p)), inset.slice(1).map(c => c.map(p => new THREE.Vector2(...p)))), flat = inset.flat(), fm = mat;
        for (const s of [1, -1]) { if (face && s > 0) mat = NAMES.indexOf(face); const o = flat.map(p => H.vert(p[0], p[1], s * d / 2, 0, 0, s, Math.hypot(...p), 1, p[0], p[1])); mat = fm; for (const t of T) s > 0 ? I.push(o[t[0]], o[t[1]], o[t[2]]) : I.push(o[t[0]], o[t[2]], o[t[1]]); }
        all.forEach((c, q) => { const m = c.length, E = c.map((p, i) => { const r = c[(i + 1) % m], e = [r[1] - p[1], p[0] - r[0]], l = Math.hypot(...e) || 1; return [e[0] / l, e[1] / l]; });
          for (let i = 0; i < m; i++) { const j = (i + 1) % m, e = E[i], pr = E[(i + m - 1) % m], nx = E[j], na = pr[0] * e[0] + pr[1] * e[1] > .80 ? [pr[0] + e[0], pr[1] + e[1]] : e, nb = nx[0] * e[0] + nx[1] * e[1] > .80 ? [nx[0] + e[0], nx[1] + e[1]] : e, A = c[i], B = c[j], a = inset[q][i], g = inset[q][j], ln = v2 => { const l = Math.hypot(...v2) || 1; return [v2[0] / l, v2[1] / l]; }, n1 = ln(na), n2 = ln(nb), h = d / 2 - b, wind = 1;
            const quad = (p1, z1, p2, z2, z3, z4, nz) => { const f = Math.sqrt(1 - nz * nz), x = H.vert(p1[0][0], p1[0][1], z1, n1[0] * f, n1[1] * f, nz, z1), y = H.vert(p1[1][0], p1[1][1], z1, n2[0] * f, n2[1] * f, nz, z1), r = H.vert(p2[0][0], p2[0][1], z2, n1[0] * f, n1[1] * f, nz, z2), s = H.vert(p2[1][0], p2[1][1], z2, n2[0] * f, n2[1] * f, nz, z2); I.push(x, y, r, y, s, r); };
            quad([A, B], -h, [A, B], h, 0, 0, 0); quad([A, B], h, [a, g], d / 2, 0, 0, .707); quad([a, g], -d / 2, [A, B], -h, 0, 0, -.707); } });
        return H;
      },
      // a toothed wheel: z teeth of module m; spokes: how many arms (0: a full disc), bore: its hole
      gear(z, m, d, o = {}) {
        const rp = m * z / 2, rb = rp * Math.cos(.349), ra = rp + m, rf = rp - 1.2 * m, inv = a => Math.tan(a) - a, half = r => Math.PI / (2 * z) + inv(.349) - inv(Math.acos(Math.min(1, rb / r))) - .012 / z * 3, r0 = Math.max(rb, rf), out = [], F = o.fine || 5, bore = o.bore || .012;
        for (let i = 0; i < z; i++) { const c = i / z * Math.PI * 2, pt = (r, a) => out.push([r * Math.cos(c + a), r * Math.sin(c + a)]); if (rf < rb) pt(rf, -half(r0) - .02 / z); for (let k = 0; k < F; k++) { const r = r0 + (ra - r0) * k / (F - 1); pt(r, -half(r)); } for (let k = F - 1; k >= 0; k--) { const r = r0 + (ra - r0) * k / (F - 1); pt(r, half(r)); } if (rf < rb) pt(rf, half(r0) + .02 / z); }
        const circ = (r, n) => Array.from({ length: n }, (_, k) => [r * Math.cos(-k / n * Math.PI * 2), r * Math.sin(-k / n * Math.PI * 2)]), holes = [circ(bore, 20)], sp = o.spokes === undefined ? (rf > .07 ? 5 : 0) : o.spokes, hub = Math.max(bore * 2.2, rf * .26), rim = rf - Math.max(.012, 1.6 * m);
        if (sp && rim > hub * 1.5) for (let s = 0; s < sp; s++) { const c = s / sp * Math.PI * 2, w = .010 + rf * .035, h = [], n = 9, a1 = Math.PI / sp - w / rim, a0 = Math.max(.05, Math.PI / sp - w * 1.5 / hub); for (let k = 0; k <= n; k++) { const a = a1 - 2 * a1 * k / n; h.push([rim * Math.cos(c + Math.PI / sp + a), rim * Math.sin(c + Math.PI / sp + a)]); } for (let k = 0; k <= 5; k++) { const a = -a0 + 2 * a0 * k / 5; h.push([hub * Math.cos(c + Math.PI / sp + a), hub * Math.sin(c + Math.PI / sp + a)]); } holes.push(h); }
        return H.extrude(out, holes, d, o.bevel || .0018);
      },
      cam(f, d, bore = .014, n = 120) { const circ = Array.from({ length: 18 }, (_, k) => [bore * Math.cos(-k / 18 * Math.PI * 2), bore * Math.sin(-k / 18 * Math.PI * 2)]); return H.extrude(Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, r = f(k / n); return [r * Math.cos(a), r * Math.sin(a)]; }), [circ], d, .0018); },
      // a bar with teeth on its left side: from y0 to y1, w wide
      rack(y0, y1, w, m, d) { const p = Math.PI * m, n = Math.floor((y1 - y0) / p), o = [[w, y0], [w, y1], [0, y1]]; for (let i = n - 1; i >= 0; i--) { const y = y0 + (i + .5) * p; o.push([0, y + p * .38], [-2 * m, y + p * .14], [-2 * m, y - p * .14], [0, y - p * .38]); } o.push([0, y0]); return H.extrude(o, [], d, .0015); },
      box(w, h, d, b = .004) { return H.extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], [], d, b); },
      // a round bar from a to b
      bar(a, b, r, sides = 16, cap = true) { const A = new V3(...a), B = new V3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()), old = mx.clone(), m = new THREE.Matrix4().compose(A, q, new V3(1, 1, 1)); H.set(old.clone().multiply(m)); const e = Math.min(r * .3, .004); H.lathe(cap ? [[1e-5, 0], [r - e, 0], [r, e], [r, L - e], [r - e, L], [1e-5, L]] : [[r, 0], [r, L]], sides); return H.set(old); },
      // a round tube along a curve
      tube(curve, r, n = 60, sides = 12) { const f = curve.computeFrenetFrames(n, false), p = new V3(); let was = 0; for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); const at = P.length / 3; for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), N_ = f.normals[i], B_ = f.binormals[i], x = N_.x * c + B_.x * s, y = N_.y * c + B_.y * s, z = N_.z * c + B_.z * s; H.vert(p.x + r * x, p.y + r * y, p.z + r * z, x, y, z, i / n * curve.getLength()); if (i && k) I.push(was + k - 1, at + k - 1, was + k, was + k, at + k - 1, at + k); } was = at; } return H; },
      // a ring lying in the plane across the y axis: R its radius, r how thick; flat: a square section with broken edges
      ring(R, r, sides = 72, flat) { const n = 12, rows = flat ? [[R - r, -flat], [R + r - .002, -flat], [R + r, -flat + .002], [R + r, flat - .002], [R + r - .002, flat], [R - r + .002, flat], [R - r, flat - .002], [R - r, -flat]] : Array.from({ length: n + 1 }, (_, k) => [R + r * Math.cos(k / n * Math.PI * 2 - Math.PI), r * Math.sin(k / n * Math.PI * 2 - Math.PI)]); return H.lathe(rows, sides); },
      ball(r, n = 14) { return H.lathe(Array.from({ length: n + 1 }, (_, k) => [Math.max(1e-5, r * Math.sin(k / n * Math.PI)), -r * Math.cos(k / n * Math.PI)]), n * 2); },
      geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; },
      get tris() { return I.length / 3; },
    }; return H;
  }
  // the studio, seen in a direction d (the scene's own frame); r: how blurred
  const ROOM = `uniform mat3 normalMatrix; vec3 toRoom(vec3 v) { return normalize(v * normalMatrix); }
float pane(vec3 d, vec3 k, vec3 u, vec2 half2, float r) { float f = dot(d, k); if (f < .02) return 0.; vec3 v = cross(k, u); vec2 q = abs(vec2(dot(d, u), dot(d, v)) / f) - half2; float w = .035 + r * 1.5; vec2 s = 1. - smoothstep(-w, w, q); return s.x * s.y * half2.x * half2.y / ((half2.x + w * .5) * (half2.y + w * .5)); }
vec3 room(vec3 d, float r) {
  vec3 c = mix(vec3(.020, .015, .014), vec3(.040, .058, .100), smoothstep(-.35 - r, .55 + r, d.y)) + vec3(.030, .024, .020) * smoothstep(.0, -.9, d.y);
  vec3 k = normalize(vec3(-.50, .76, .42)); c += vec3(6.6, 5.9, 4.9) * pane(d, k, normalize(cross(vec3(0., 1., 0.), k)), vec2(.62, .34), r);
  c += vec3(1.7, 2.3, 3.4) * pane(d, normalize(vec3(.95, .12, .22)), normalize(vec3(.22, 0., -.95)), vec2(.11, .95), r); c += vec3(1.3, 1.5, 1.9) * pane(d, normalize(vec3(-.93, .05, -.30)), normalize(vec3(-.30, 0., .93)), vec2(.09, .8), r);
  float f = smoothstep(-.35, 1., d.z), g = .5 + .5 * sin(d.x * 2.1 + 1.1 * d.y + .5); c += vec3(.46, .42, .37) * f * (.10 + .90 * smoothstep(-.75, .75, d.y)) * (.45 + .75 * g * g) + vec3(.60, .47, .33) * smoothstep(-.1, 1., -d.x) * smoothstep(-.7, .7, d.y); return c;   // (and the pale room behind you, brighter towards its ceiling)
}
`;
  const VERT = `attribute vec3 aM; attribute vec2 aUv; uniform vec3 uKey; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${HAZE}
#ifdef MANY
attribute vec4 iA, iQ;
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
#endif
void main() { vec3 p = position, n = normal;
#ifdef MANY
  p = rot(iQ, p * iA.w) + iA.xyz; n = rot(iQ, n);
#endif
  vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vM = aM; vU = aUv; }`;
  const FRAG = `uniform float uA, uShine; uniform vec4 uMa[8]; uniform vec2 uMb[8]; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${FIN}${LIGHT}${ROOM}
#ifdef DIAL
uniform sampler2D uDial; uniform float uDr;
#endif
#ifdef SHADE
uniform vec4 uSh[SHADE], uShW[SHADE];
#endif
float h1(float n) { return fract(sin(n * 91.7) * 43758.5453); } float n1(float x) { float i = floor(x), f = x - i; return mix(h1(i), h1(i + 1.), f * f * (3. - 2. * f)); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  int k = int(vM.x + .5); vec4 A = uMa[k]; vec2 B = uMb[k]; vec3 V = normalize(-vP), N = normalize(vN); if (!gl_FrontFacing) N = -N; float r = A.w, ao = vM.z;
  if (B.y > 0.) { float w = fwidth(vM.y); vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); vec3 g = (dFdx(vM.y) * r1 + dFdy(vM.y) * r2) * sign(det) / max(abs(det), 1e-12); float l = length(g); if (l > 0.) { g /= l; float a = n1(vM.y * 900.) - .5, b = n1(vM.y * 2600.) - .5; N = normalize(N + g * B.y * (.075 * a * (1. - smoothstep(.0003, .0011, w)) + .06 * b * (1. - smoothstep(.0001, .0004, w)))); } r += .05 * B.y * n1(vM.y * 170.); }   // (the lathe's lines)
  float nv = max(dot(N, V), 0.); vec3 R = toRoom(reflect(-V, N)), c;
  if (B.x > .5) { vec3 F = A.rgb + (max(vec3(1. - r), A.rgb) - A.rgb) * pow(1. - nv, 5.); c = F * room(R, r) * (.35 + .65 * ao) + A.rgb * .035; c += A.rgb * uLampC * max(0., 1. - dot(vLp, vLp)) * (.2 + .8 * max(dot(N, normalize(vLp + V * .05)), 0.)) * .6; }
  else { vec3 alb = A.rgb;
#ifdef DIAL
    if (k == 4) { vec4 t = texture2D(uDial, vU / uDr * .5 + .5); alb *= t.rgb; }
#endif
    if (k == 5) {
#ifdef SHADE
      { float sh = 1.; vec2 p = vec2(vU.x, -vU.y); for (int i = 0; i < SHADE; i++) { vec2 a = uSh[i].xy, d = uSh[i].zw - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.), q = max(length(p - a - d * h) - uShW[i].x, 0.) / (uShW[i].y * (1. + 1.6 * h * uShW[i].w)); sh *= 1. - uShW[i].z * exp(-q * q) * (1. - .45 * h * uShW[i].w); } ao *= sh; }
#endif
      float g = n1(vU.y * 60. + 3. * n1(vU.x * 7.)) * .6 + .4 * n1(vU.y * 210. + 5. * n1(vU.x * 9.)); alb *= .55 + .9 * g; }   // (walnut's grain)
    float F = .04 + .96 * pow(1. - nv, 5.) * (1. - r); c = lit(alb, N, V, vK, vY, ao, ao, ao, 0., .1) + F * room(R, r) * ao; }
  gl_FragColor = fin(dusk(veil(c * uShine), uA), 1.);
}`;
  const uniMat = () => ({ uMa: { value: NAMES.map(k => new THREE.Vector4(MAT[k][0], MAT[k][1], MAT[k][2], MAT[k][3])) }, uMb: { value: NAMES.map(k => new THREE.Vector2(MAT[k][4], MAT[k][5])) } });
  let face = null; function dial() {   // an enamelled dial: a fine line every 5 degrees, a longer one every 15, four numbers' places marked by a bar
    if (face) return face; const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.strokeStyle = '#14161c'; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, L = i % 18 === 0 ? .20 : i % 3 === 0 ? .13 : .07; g.lineWidth = i % 18 === 0 ? 15 : i % 3 === 0 ? 8 : 4; g.beginPath(); g.moveTo(Math.cos(a) * S * .46, Math.sin(a) * S * .46); g.lineTo(Math.cos(a) * S * (.46 - L * .5), Math.sin(a) * S * (.46 - L * .5)); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.arc(0, 0, S * .47, 0, 7); g.stroke();
    face = new THREE.CanvasTexture(cv); face.anisotropy = 8; return face; }
  function mesh(set, heap, o = {}) {
    let g = heap.geo ? heap.geo() : heap, A = null, ib = null; if (o.copies) { const q = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.instanceCount = o.copies; g = q; A = new Float32Array(8 * o.copies); ib = new THREE.InstancedInterleavedBuffer(A, 8); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iQ', new THREE.InterleavedBufferAttribute(ib, 4, 4)); }
    const u = { ...uniMat(), uShine: { value: 1 }, ...(o.shade ? { uSh: { value: o.shade.map(s => new THREE.Vector4(s[0], s[1], s[2], s[3])) }, uShW: { value: o.shade.map(s => new THREE.Vector4(s[4], s[5], s[6], s[7] || 0)) } } : {}), ...(o.dial ? { uDial: { value: dial() }, uDr: { value: o.dial } } : {}) }, m = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, VERT, FRAG, u, { side: o.side, defines: Object.assign(o.copies ? { MANY: 1 } : {}, o.dial ? { DIAL: 1 } : {}, o.shade ? { SHADE: o.shade.length } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o.name || 'brass'; m.userData.u = u; if (o.parent) o.parent.add(m);
    return { m, u, put(i, x, y, z, q, s = 1) { const j = 8 * i; A[j] = x; A[j + 1] = y; A[j + 2] = z; A[j + 3] = s; A[j + 4] = q.x; A[j + 5] = q.y; A[j + 6] = q.z; A[j + 7] = q.w; }, done() { ib.needsUpdate = true; } };
  }
  const GL_V = VERT.replace('varying vec2 vU;', 'varying vec2 vU;'), GL_F = `uniform float uA, uSide; uniform vec3 uTint; varying vec3 vN, vP, vK, vY, vM; varying vec2 vU; ${FIN}${LIGHT}${ROOM}
void main() { vec3 V = normalize(-vP), N = normalize(vN); float bk = step(dot(N, V), 0.); if (bk > .5) N = -N; float nv = max(dot(N, V), 0.), F = .04 + .96 * pow(1. - nv, 5.), e = pow(1. - nv, 2.2); vec3 c = room(toRoom(reflect(-V, N)), .055) * F * uSide * mix(1.5, .8, bk) + uTint * (.0015 + .05 * e); float a = mix(.02, .03, bk) + .22 * e;   // (which side of the shell this is, by its own direction: three.js turns gl_FrontFacing round for a back side)
 
  c = veil(c); if (uFin > .5) c = fin(c, 1.).rgb; gl_FragColor = vec4(c * uA, a * uA); }`;
  // a glass shell; the back of it is drawn first
  function glass(set, geo, o = {}) { const mk = side => { const u = { uSide: { value: o.shine || 1 }, uTint: { value: LK.V3(o.tint || [.55, .75, .95]) } }, m = new THREE.Mesh(geo, LK.mat(set, o.many ? '#define MANY\n' + VERT : VERT, GL_F, u, { side })); Object.assign(m.material, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); m.renderOrder = side === THREE.BackSide ? 8 : 9; if (side === THREE.FrontSide) m.material.depthWrite = true;   // (drawn last of all, its front leaving its depth: the page's lens would blur it like the dark behind)
    m.frustumCulled = false; m.name = 'glass'; (o.parent || set.group).add(m); return m; }; return [mk(THREE.BackSide), mk(THREE.FrontSide)]; }
  return { make, mesh, glass, MAT, ROOM, drop() { if (face) { face.dispose(); face = null; } } };
})();

// Copying DNA: the enzyme that does it in us (human DNA polymerase delta with its sliding ring, Protein Data Bank 6TNY, atom for atom) at work. The old double helix comes in from the
// left and opens; one of its two strands runs into the enzyme, letter after letter finds its partner, and a new double helix leaves through the ring to the right.
//   copy_n     how many letters are made: whole numbers are rests; in the first half of a step the next letter comes in and docks, in the second everything moves on by one
//   copy_fix   0 to 1: what the enzyme does with a wrong letter at EDGE: the end of the new strand swings up to the proofreader, the letter is cut off, the end swings back, the right one comes
//   copy_live  0: as copy_n says (the story), 1: it runs by itself, 2: it waits (explore mode), 3: the wrong letter is taken over to the proofreader and cut off, again and again (explore mode, "Where it checks"); copy_care: how many of its slips it mends then (1 all but one)
//   copy_abc   0 to 1: the letters' names written on the bases near the place of work
//   copy_want  0 to 1: a ghost of the letter that belongs at the place that waits
//   copy_open  0 to 1: the enzyme opens towards the front, so that one looks at the letter going in; 1 to 2: up to the proofreader too
//   copy_calm, copy_mark: how much the enzyme steps back into the dark, how much a slip that got through glows
const COPY = { TEXT: 'ACGTTAGC', FIX: 29, SLIP: 37 };   // (the letters that go wrong at first: numbers 29 and 37 of the new strand; both an A of the text, where a G comes instead)
SETS.copy = function (K) {
  const { clamp } = K, set = K.newSet('copy'), U = .135, H = LK.file('atoms'), G = new THREE.Group(), Q4 = THREE.Quaternion, V3 = THREE.Vector3; G.position.set(-1.7 * U, -.9 * U, 0); set.group.add(G);
  const TW = ATOM.TWIST, RI = ATOM.RISE, TILT = H.tilt, X1 = new V3(1, 0, 0), qT = new Q4().setFromAxisAngle(new V3(0, 1, 0), -Math.PI / 2), FL = new Q4(1, 0, 0, 0), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), LET = 'ACGT', WC = [3, 2, 1, 0];
  const enz = ATOM.enz(set, { nm: U, parent: G });
  // the way of the template before it is copied: its frames at every letter from the active site (0) back to where the old helix opens (NS), then the old helix itself
  const NS = 17, NP = 34, ctl = [[-.33, .50, .62], [-.15, .95, 1.45], [-.28, 1.30, 1.98], [-.40, 1.42, 2.6], [-.7, 1.52, 3.5], [-1.6, 1.8, 4.6], [-3.1, 2.4, 5.2], [-5.0, 3.0, 5.0], [-6.6, 3.45, 4.3]].map(a => new V3(...a)), way = new THREE.CatmullRomCurve3(ctl, false, 'centripetal'), LW = way.getLength(), dir = new V3(-.92, .16, -.36).normalize(), fork = new V3(-7.5, 3.1, 3.7);
  const m4 = new THREE.Matrix4(), ex = new V3(), ey = new V3(), ez = new V3(), c0 = new V3(), frameQ = (z, y) => { ez.copy(z).normalize(); ey.copy(y).addScaledVector(ez, -y.dot(ez)).normalize(); ex.crossVectors(ey, ez); return new Q4().setFromRotationMatrix(m4.makeBasis(ex, ey, ez)); };
  const at0 = (s, q, p) => { q.setFromAxisAngle(X1, TILT + TW * s).multiply(qT); p.set(RI * s, 0, 0); };
  const FQ = [], FP = [], OQ = [], OP = []; { const q = new Q4(), p = new V3(); at0(-1, q, p); FQ.push(q.clone().multiply(FL)); FP.push(p.clone());
    const side = new V3(.25, .3, -1);
    for (let u = 1; u < NS; u++) { const t = (u / NS) * .985 + .015, c = way.getPointAt(t), d = way.getTangentAt(t).negate(), y = side.clone().applyAxisAngle(d, .32 * u + .2 * Math.sin(u * 1.7)), f = frameQ(d, y); FQ.push(f); FP.push(c.addScaledVector(ey, -.80)); }
    // the old helix: its pairs' frames, the template's letters running towards the opening
    const y0 = new V3(0, 1, .2), base = frameQ(dir.clone().negate(), y0); const zAx = new V3(0, 0, 1); for (let m = 0; m <= NP; m++) { const f = base.clone().multiply(new Q4().setFromAxisAngle(zAx, -TW * m)); FQ.push(f); FP.push(fork.clone().addScaledVector(dir, RI * m)); }
    // the other old strand: away from the opening, up and back into the dark
    const w2 = new THREE.CatmullRomCurve3([[-7.4, 4.0, 3.5], [-6.9, 5.2, 3.0], [-6.9, 6.8, 1.7], [-7.8, 8.6, .2], [-9.4, 10.4, -1.2], [-11.4, 12.4, -2.6]].map(a => new V3(...a)), false, 'centripetal'), n2 = Math.floor(w2.getLength() / .6); for (let u = 0; u < n2; u++) { const t = u / n2, c = w2.getPointAt(t), d = w2.getTangentAt(t), y = new V3(-.6, .4, .8).applyAxisAngle(d, -.34 * u), f = frameQ(d, y); OQ.push(f); OP.push(c.addScaledVector(ey, -.80)); } }
  const NO = OQ.length, NB = 44, ND = 44, NN = NB + 4 + (NS + NP) + NP + NO + 2 + ND * 2 + 8, nuc = ATOM.nuc(set, NN, { nm: U, parent: G, live: true });
  // the letters' names, in ink on the bases near the place of work: 0 the ghost, 1 the letter on its way in, 2 its partner, then the pairs that are made
  const NI = 9, ink = LK.inks(set, { n: 3 + 2 * NI, text: [...LET], h: .25 * U, near: .68 * U }, G), CB = [[-.06, .27, 0], [-.05, .36, 0], [-.06, .27, 0], [-.05, .36, 0]].map(a => new THREE.Vector3(...a)), name = (n, k, p, q, v) => { cb.copy(CB[k]).applyQuaternion(q).add(p); ink.put(n, k, cb.x * U, cb.y * U, cb.z * U, v); }, cb = new THREE.Vector3();
  // letter j of the new strand (0: the first that is made in the story; those before it are there already), and what stands opposite; j wrong: a G for an A
  const T8 = [...COPY.TEXT].map(c => LET.indexOf(c)), wrongAt = j => j === COPY.SLIP || (j > 60 && (j * 7 + 3) % 43 === 0 && T8[((j % 8) + 8) % 8] === 0), right = j => T8[((j % 8) + 8) % 8], tmpl = j => WC[right(j)];
  // letters that drift about in front, and where the next one comes from
  const rnd = K.rng(31), drift = []; while (drift.length < ND) { const p = [-13 + 29 * rnd(), -8.5 + 19 * rnd(), -9 + 17 * rnd()], away = Math.hypot(p[0] - 1.5, p[1] - 1.5); if (away < 7.2 || (p[2] > 2 && away < 9.5) || Math.hypot(p[0] + 7.5, p[1] - 3.1, p[2] - 3.7) < 3) continue;   // (none before the enzyme: they would stand in its light)
    drift.push({ p, k: Math.floor(rnd() * 4), a: new V3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), w: .12 + .25 * rnd(), f: rnd() * 6.28 }); }
  const inWay = new THREE.CatmullRomCurve3([[4.6, -4.6, 9.5], [2.6, -2.6, 6.2], [.9, -1.1, 3.2], [-.05, -.25, 1.3], [-.332, 0, 0]].map(a => new V3(...a)), false, 'centripetal'), inLeft = new THREE.CatmullRomCurve3([[-3.6, -8.5, 3.0], [-2.4, -4.6, 2.0], [-1.1, -1.7, 1.0], [-.332, 0, 0]].map(a => new V3(...a)), false, 'centripetal'), outWay = new THREE.CatmullRomCurve3([[0, 0, 0], [.5, -.4, 1.2], [1.8, -1.8, 3.6], [4.6, -4.2, 7], [9, -8, 10]].map(a => new V3(...a)), false, 'centripetal'), site = new V3(...H.site);
  const eye = (az, el) => { const a = az * Math.PI / 180, b = el * Math.PI / 180; return new V3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); }, AX = [eye(-20, -30), eye(-42, -19)];   // (the funnel points where the two close views stand)
  const q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), p1 = new V3(), p2 = new V3(), p3 = new V3(), wob = new V3(); let i = 0;
  const put = (k, p, q, size, free, glow, tint, dim, grey) => nuc.put(i++, k, p.x, p.y, p.z, q, size, free, glow, tint, dim, grey);
  // how much light reaches a letter at this place of the helix: little inside the enzyme and inside the ring
  let openL = 0; const lightAt = s => { const x = RI * s, far = sm((x - 1.2) / 1.4); return openL * (1 - far) + (1 - openL * (1 - far)) * (.55 + .45 * sm((x - .6) / .8) * (1 - .55 * sm((x - 3.4) / .7) * (1 - sm((x - 6.6) / .7)))); };
  // the template's place: u letters before the active site, any number between
  const along = (u, q, p) => { const a = Math.min(Math.floor(u), FQ.length - 2), f = u - a; q.copy(FQ[a]).slerp(FQ[a + 1], f); p.copy(FP[a]).lerp(FP[a + 1], f); };
  // the free letter's way in (f 0 to 1), turning as it comes
  const inQ = new Q4().setFromEuler(new THREE.Euler(1.9, .8, 2.6)); const dock = (f, j, q, p) => { const e = 1 - Math.pow(1 - clamp(f, 0, 1), 1.6); inWay.getPointAt(clamp(e, 0, 1), p); if (openL > .001) p.lerp(inLeft.getPointAt(clamp(e, 0, 1), p3), openL); at0(-1, q3, p3);   // (with the enzyme open it comes from below, not past the eye)
    q.setFromAxisAngle(wob.set(Math.sin(j * 2.1), Math.cos(j * 1.3), .4).normalize(), (1 - e) * 5).multiply(inQ); q.slerp(q3, sm((e - .45) / .52)); };
  // the pair G and T: each a little out of line (the wobble: T to the wide groove's side, G to the other)
  const shift = (p, q, x, y) => { p.add(wob.set(x, y, 0).applyQuaternion(q)); };
  let clock = null; const live = t => { if (!clock) { clock = [0]; for (let j = 0; j < 400; j++) clock.push(clock[j] + 1.15); } return t / 1.15; };
  const place = (S, t) => {
    i = 0; openL = sm(S.copy_open); const abc = clamp(S.copy_abc, 0, 1); ink.put(0, 0, 0, 0, 0, 0); const on = S.copy_live > .5 && S.copy_live < 1.5, chk = S.copy_live > 2.5, n = on ? 60 + live(t) % 320 : chk ? COPY.FIX + .5 : S.copy_n, j0 = Math.floor(n), f = n - j0, fix = on ? 0 : chk ? clamp((t % 11) / 9, 0, 1) : clamp(S.copy_fix, 0, 1), T = j0 + sm((f - .52) / .46), docked = clamp(f / .5, 0, 1), mark = S.copy_mark;
    // the finished helix, out to the right
    for (let k = -2; k < NB - 1; k++) { const j = j0 - 1 - k, s = T - j - 1; if (k < 0 && true) continue; const bad = wrongAt(j), L = lightAt(s), fade = 1 - sm((s - 36) / 6);
      at0(s, q1, p1); let fr = 0; if (fix > 0 && fix < 1 && s < 4) { const pull = sm(fix / .30) * (1 - sm((fix - .58) / .20)); fr = pull * Math.pow(1 - s / 4, 1.3); if (fr > .001) { p2.copy(site); p2.y -= 1.2 + s * .62; p2.x += .15 + .1 * s; p2.z += .2; p2.addScaledVector(AX[1], .45 * openL); p1.lerp(p2, fr); p1.z += 1.3 * Math.sin(fr * Math.PI) * .35; q2.setFromAxisAngle(ez.set(0, 0, 1), -1.45 * fr); q1.premultiply(q2); } }
      if (bad) shift(p1, q1, -.05, .01); put(bad ? 2 : right(j), p1, q1, fade, fr * .6, bad ? mark * .9 : 0, 1, L + (1 - L) * fr, 0); if (k < NI) name(3 + 2 * k, bad ? 2 : right(j), p1, q1, abc * (1 - sm(s - NI + 2)) * (1 - fr));
      at0(s, q1, p1); q1.multiply(FL); if (bad) shift(p1, q1, .15, -.02); put(tmpl(j), p1, q1, fade, fr * .5, bad ? mark * .5 : 0, 0, L, 0); if (k < NI) name(4 + 2 * k, tmpl(j), p1, q1, abc * (1 - sm(s - NI + 2))); }
    // the letter at the active site: on its way in, docked, or moving on with the rest
    { const s = T - j0 - 1, wr = wrongAt(j0) || (j0 === COPY.FIX && fix < .5 && !on), L = lightAt(s); let k = wr ? 2 : right(j0), gone = 0, shown = 1;
      if (j0 === COPY.FIX && !on && fix > 0) {   // the wrong one goes up with the strand's end, is cut off and drifts away; then the right one comes in
        const pull = sm(fix / .30) * (1 - sm((fix - .58) / .20)), cut = clamp((fix - .38) / .30, 0, 1); at0(s, q1, p1); p2.copy(site); p2.y -= .55; p2.z += .2; p2.addScaledVector(AX[1], .45 * openL); p1.lerp(p2, sm(fix / .30)); p1.z += .45 * Math.sin(sm(fix / .30) * Math.PI); q2.setFromAxisAngle(ez.set(0, 0, 1), -1.45 * sm(fix / .30)); q1.premultiply(q2);
        if (cut > 0) { p1.x -= 1.6 * cut * cut + .3 * cut; p1.y += 2.6 * cut * cut; p1.z += 7.5 * cut * cut + .4 * cut; q2.setFromAxisAngle(ex.set(.4, .8, .3).normalize(), cut * 3.5); q1.premultiply(q2); }
        put(2, p1, q1, 1 - sm((cut - .75) / .25), sm(fix / .30), .55 * sm(fix / .2) * (1 - cut), 1, 1, 0); name(1, 2, p1, q1, abc * (1 - sm((cut - .5) / .3))); const g = clamp((fix - .66) / .32, 0, 1); if (g > 0) { dock(g, j0 + .5, q1, p1); put(right(j0), p1, q1, sm(g * 5), 1 - sm((g - .8) / .2), 0, 1, L + (1 - L) * (1 - g), 0); name(1, right(j0), p1, q1, abc * sm((g - .5) / .3)); if (g < .96) put(12, p1, q1, sm(g * 5), 1, 0, 1, 1, 0); }
      } else { if (docked < 1) dock(docked, j0, q1, p1); else at0(s, q1, p1); if (wr) shift(p1, q1, -.05 * sm((docked - .8) * 5), .01); put(k, p1, q1, sm(docked * 6), 1 - sm((docked - .8) / .2), wr ? .35 * mark * docked : 0, 1, L + (1 - L) * (1 - sm(docked)), 0); name(1, k, p1, q1, abc * sm((docked - .55) / .3)); if (docked < 1) put(12, p1, q1, sm(docked * 6), 1, 0, 1, 1, 0); }
      // the ghost of the letter that belongs here
      if (S.copy_want > .01 && docked < .75) { const w = sm(S.copy_want) * (1 - sm(docked / .6)); at0(-1, q1, p1); put(right(j0), p1, q1, .96 * w, .8, .10 + .07 * Math.sin(t * 5), 1, .55, .25); name(0, right(j0), p1, q1, abc * w); }
      // the two phosphates it leaves behind drift off
      const g = clamp((f - .5) / .5, 0, 1); if (f >= .5) { outWay.getPointAt(g * .7, p2); at0(-1, q1, p1); p1.add(p2); q2.setFromAxisAngle(ex.set(.3, .5, .8).normalize(), g * 4); q1.premultiply(q2); put(12, p1, q1, 1 - sm((g - .6) / .4), 1, 0, 1, 1, 0); }
      at0(s, q1, p1); q1.multiply(FL); if (wr && !(j0 === COPY.FIX && fix > .3)) shift(p1, q1, .15 * docked, -.02 * docked); put(tmpl(j0), p1, q1, 1, .2 * (1 - docked), wr ? .3 * mark * docked : 0, 0, L, 0); name(2, tmpl(j0), p1, q1, abc); }
    // the template still to be copied, and the old helix (cut away with the enzyme's front while the proofreader is looked at: it would hang right before it)
    const tr = T - j0, off = sm(S.copy_open - 1); for (let u = 1; u < NS + NP; u++) { const v = u - tr, j = j0 + u, e = (1 - sm((v - NS - NP + 7) / 6)) * (1 - off * sm((v - 1.2) / 1.6)); along(Math.max(v, 0), q1, p1); const ss = 1 - sm((v - NS + 1) / 2); p1.z += ss * .06 * Math.sin(t * 1.1 + u * .8); p1.y += ss * .05 * Math.sin(t * .9 + u * 1.3); put(tmpl(j), p1, q1, e, ss * .55, 0, 0, 1, 0);
      if (v > NS - 1) { const w = v - NS; if (w >= 0) { along(v, q1, p1); q1.multiply(FL); put(right(j), p1, q1, e, 0, 0, 0, 1, 0); } else { along(NS, q1, p1); q1.multiply(FL); q1.slerp(OQ[0], -w); p1.lerp(OP[0], -w); put(right(j), p1, q1, 1 - off, .4, 0, 0, 1, 0); } } }
    for (let u = 0; u < NO - 1; u++) { const v = u + tr, a = Math.floor(v), g = v - a, j = j0 + NS - 1 - u; if (a + 1 >= NO) continue; q1.copy(OQ[a]).slerp(OQ[a + 1], g); p1.copy(OP[a]).lerp(OP[a + 1], g); p1.z += .06 * Math.sin(t * 1.0 + u * .7); put(right(j), p1, q1, (1 - sm((v - NO + 7) / 6)) * (1 - off), .55, 0, 0, 1, 0); }
    // free letters, adrift
    for (const d of drift) { p1.set(d.p[0] + .5 * Math.sin(t * .11 + d.f), d.p[1] + .5 * Math.sin(t * .13 + d.f * 3), d.p[2] + .4 * Math.sin(t * .09 + d.f * 5)); q1.setFromAxisAngle(d.a, d.f + t * d.w); put(d.k, p1, q1, 1, 1, 0, .6, 1, 0); put(12, p1, q1, 1, 1, 0, 1, 1, 0); }
    while (i < NN) nuc.hide(i++); nuc.done(); ink.done(abc > .01);
  };
  set.uHz.value.set(4.2, .16, .55, 0);
  // where the middle of a letter lies: s letters on from the active site, 0 the new strand, 1 the old one (while the thread rests)
  const mid = (s, old, k) => { at0(s, q1, p1); if (old) q1.multiply(FL); wob.set(-.06, k === 0 || k === 2 ? .27 : .36, 0).applyQuaternion(q1).add(p1); return an(wob.x, wob.y, wob.z); };
  const an = (x, y, z) => [G.position.x + U * x, G.position.y + U * y, U * z];
  // what a ray (in the set's own space) meets first: one of the enzyme's parts (0 the copying part, 1 the proofreader, 2 its helpers, 3 the ring): one atom in six is asked
  const EA = LK.array('atoms', 'enz'), EC = LK.array('atoms', 'enzC'), partAt = (O, D) => { let best = -1, near = 1e9; for (let i = 0; i < EC.length; i += 6) { const x = G.position.x + U * EA[4 * i] * .001, y = G.position.y + U * EA[4 * i + 1] * .001, z = U * EA[4 * i + 2] * .001, u = (x - O.x) * D.x + (y - O.y) * D.y + (z - O.z) * D.z; if (u < 0 || u > near) continue; const a = O.x + D.x * u - x, e = O.y + D.y * u - y, f = O.z + D.z * u - z; if (a * a + e * e + f * f < .0022) { near = u; best = EC[i]; } } return best < 0 ? null : { i: best < 2 ? best : best < 5 ? 2 : 3, p: [O.x + D.x * near, O.y + D.y * near, O.z + D.z * near] }; };
  return Object.assign(set, { partAt,
    params: { copy_a: 0, copy_open: 0, copy_want: 0, copy_abc: 0, copy_n: 4, copy_fix: 0, copy_live: 0, copy_mark: 1, copy_calm: 0 },
    update(S, t) { place(S, t); const w = enz.userData.u.uWho.value, c = 1 - .55 * S.copy_calm; for (let k = 0; k < 8; k++) w[k] = k === 1 ? 1 : c; const u = enz.userData.u, o = clamp(S.copy_open, 0, 2); u.uCut.value = sm(o); u.uC0.value.set(-.33, .1, 0); const e = sm(o - 1); u.uC1.value.set(-.33, .1, 0).lerp(site, e); u.uCa.value.copy(AX[0]).lerp(AX[1], e).normalize(); u.uCd.value = .55 + .45 * e; nuc.u.uThin.value = 1 - .24 * sm(o); set.lens = 1 - .5 * e; },
    anchors: { site: an(-.2, -.9, 1.2), proof: an(-1.2, 5.6, .8), ring: an(5.6, 4.6, .5), out: an(10.2, 1.7, 0), fork: an(-7.2, 5.0, 3.9), slip: an(2.4, -1.6, 1), slip0: an(-1.15, -.55, .5), want: an(-1.15, -.35, .4), stays: mid(6, 0, 2), pA: mid(3, 0, 0), pT: mid(3, 1, 3), pC: mid(4, 0, 1), pG: mid(4, 1, 2) },
    cam: { default: [8, 8, 3.1, .05, .05, 0], wide: [-14, 14, 4.4, -.1, .1, 0], site: [-20, -30, .64, -.17, -.10, 0], proof: [-42, -19, 1.0, -.17, .14, 0], out: [28, 6, 1.75, .98, -.10, 0], pairs: [0, -30, .84, .03, -.10, 0], stay: [2, -30, .92, .05, -.10, 0], ring: [74, 12, 2.5, .5, .0, 0] },
    controls: [{ key: 'run', label: 'Copying', options: [['on', 'Runs'], ['off', 'Waits']] }, { key: 'view', label: 'Look at', options: [['default', 'All of it'], ['site', 'Where it copies'], ['proof', 'Where it checks'], ['ring', 'The ring']], cam: true }],
    explore(c) { return { copy_live: c.run === 'off' ? 2 : c.view === 'proof' ? 3 : 1, copy_n: 60.5, copy_fix: 0, copy_mark: 1, copy_open: c.view === 'site' ? 1 : c.view === 'proof' ? 2 : 0, copy_abc: c.view === 'site' || c.view === 'proof' ? 1 : 0 }; },
  });
};
SETS.copy.prep = () => LK.need('atoms');

// The family tree of a text, made of the text itself: DNA, atom by atom (ATOM). Its trunk is the ancestor's double helix. At every fork the helix opens: each of its two old strands
// goes on into one branch and gets a new partner there. The eight letters of the poster's ancestor (MUT_DATA.fig1) run up every branch over and over; at a swap (MMATH.familyTree: the
// swaps are simulated with the story's rule) the letter changes, and everything above carries the new one. All tips are of today, so they end at one height; a fork stands as high as its
// branches' lengths say (each lineage at its own pace).
//   tree_grow 0 to 1: it grows; tree_mark: how much the swapped letters glow; tree_path 0 to 1: two tips and their way down to the ancestor they share, the rest in the dark; tree_pick: one branch (1 to 14, 0 none)
//   tree_words: the texts at the tips and at the root; tree_abc: the letters' names round the swap that is looked at; tree_mach 0 to 1: a small brass machine sits on every branch; tree_run 0 to 1: one letter goes up from the root through all of them
SETS.tree = function (K) {
  const { clamp } = K, set = K.newSet('tree'), SEED = 237, TR = MMATH.familyTree(SEED), SC = 1.22, U = .0680, TW = ATOM.TWIST, RI = ATOM.RISE * U, V3 = THREE.Vector3, Q4 = THREE.Quaternion, WC = [3, 2, 1, 0], FL = new Q4(1, 0, 0, 0), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
  const G = new THREE.Group(); G.position.y = -.14; set.group.add(G); const TOP = Math.max(...TR.nodes.map(n => n.pos[1])), HY = [], kids = i => TR.branches.filter(b => b.from === i), rem = i => { const k = kids(i); return k.length ? k.reduce((s, b) => s + b.len + rem(b.to), 0) / k.length : 0; }, rise = i => { for (const b of kids(i)) { HY[b.to] = HY[i] + (TOP - HY[i]) * b.len / (b.len + rem(b.to)); rise(b.to); } }; HY[TR.root] = TR.nodes[TR.root].pos[1]; rise(TR.root);
  const pos = i => { const p = TR.nodes[i].pos; return new V3(p[0] * SC * 1.12, HY[i] * SC, p[2] * SC * 1.12); }, TRUNK = .62, y0 = pos(TR.root).y - TRUNK;
  // a branch's way: it leaves its parent already leaning over, so that the two part soon, and ends nearly upright
  const wayOf = b => { const B = TR.branches[b], a = pos(B.from), e = pos(B.to), d = e.clone().sub(a); return new LK.Bez(a, new V3(a.x + d.x * .30, a.y + d.y * .26, a.z + d.z * .30), new V3(e.x - d.x * .12, e.y - d.y * .42, e.z - d.z * .12), e); };
  const anc = [...MUT_DATA.fig1.ancestor].map(c => 'ACGT'.indexOf(c)), N8 = anc.length, zA = new V3(0, 0, 1), t0 = new V3(), t1 = new V3(), qt = new Q4(), rows = [], top = TOP * SC;
  // lays pairs along a curve: from (the frame the strand comes with), text from(i) at letter number i; gives back the last frame and number
  const run = (curve, len, q, n0, tan, each) => { const n = Math.max(3, Math.round(len / RI)), z = new V3(), p = new V3(); for (let k = 0; k < n; k++) { const u = (k + .5) / n; curve.getPointAt(u, p); curve.getTangentAt(u, z); qt.setFromUnitVectors(tan, z); q.premultiply(qt); tan.copy(z); q.multiply(new Q4().setFromAxisAngle(zA, TW)); each(k, n, u, p, q, n0 + k); } return n0 + n; };
  const ends = {}, add = (k, p, q, mark, tint, dim, part, free) => rows.push([k, p.x / U, p.y / U, p.z / U, q.clone(), mark, tint, dim, part, p.y, free]);
  { const a = pos(TR.root), at = f => new V3(a.x, y0 + TRUNK * f, a.z), line = new LK.Bez(at(0), at(1 / 3), at(2 / 3), a), q = new Q4().setFromUnitVectors(zA, new V3(0, 1, 0)), tan = new V3(0, 1, 0), n = run(line, TRUNK, q, 0, tan, (k, m, u, p, f, i) => { const c = anc[i % N8]; add(c, p, f, 0, 0, 1, 0, 0); add(WC[c], p, f.clone().multiply(FL), 0, 0, 1, 0, 0); }); ends[TR.root] = { q: q.clone(), n, tan: tan.clone(), text: anc.slice() }; }
  const swaps = [], ways = TR.branches.map((B, b) => wayOf(b)), LENS_ = ways.map(w => w.getLength());
  TR.branches.forEach((B, b) => {
    const E = ends[B.from], sis = TR.branches.findIndex((q, k) => k !== b && q.from === B.from), side = b < sis ? 0 : 1, q = E.q.clone(), tan = E.tan.clone(), text = E.text.slice(), w = ways[b], w2 = ways[sis], L = LENS_[b], L2 = LENS_[sis], pm = new V3(), done = new Set(); let open = -1;
    const n = run(w, L, q, E.n, tan, (k, m, u, p, f, i) => {
      for (const mu of B.muts) if (!done.has(mu) && u >= mu.at && i % N8 === mu.site) { done.add(mu); text[mu.site] = mu.to; swaps.push({ b, at: u, p: p.clone(), site: mu.site, from: mu.from, to: mu.to }); }
      if (open < 0) { w2.getPointAt(Math.min(1, u * L / L2), pm); if (pm.distanceTo(p) > 2.25 * U) open = k; }
      const c = text[i % N8], ch = c !== anc[i % N8] ? 1 : 0, pr = open >= 0, old = side; add(c, p, f, ch, old ? 1 : 0, 1, b + 1, pr ? 0 : .6); if (!pr && old) rows.pop(); if (pr || old) add(WC[c], p, f.clone().multiply(FL), ch, old ? 0 : 1, 1, b + 1, pr ? 0 : .6);
    });
    for (const mu of B.muts) if (!done.has(mu)) { text[mu.site] = mu.to; swaps.push({ b, at: 1, p: w.getPointAt(1), site: mu.site, from: mu.from, to: mu.to }); }   // (a swap so close to the end that its letter does not come round again)
    ends[B.to] = { q: q.clone(), n, tan: tan.clone(), text };
  });
  const NN = rows.length, nuc = ATOM.nuc(set, NN, { nm: U, parent: G, old: '#4d566b', fresh: '#a29f98' }), yk = 60 / (top - y0); rows.forEach((r, i) => nuc.put(i, r[0], r[1], r[2], r[3], r[4], 1, r[10], r[5], r[6], r[7], 0, (r[9] - y0) * yk, r[8])); nuc.done();
  const sparks = LK.glows(set, { n: 2 * swaps.length, size: .30, col: '#fff1c9', min: 2, core: .7, parent: G, pull: .12 }); swaps.forEach((s, i) => sparks.col(i, ATOM.LCOL[s.to]));
  // the texts: at the root the ancestor's, at the tips today's; a letter that is no longer the ancestor's in its colour
  const word = i => { const T = ends[i].text; return T.map((c, k) => ['ACGT'[c], i !== TR.root && c === anc[k] ? '#8b95ab' : ATOM.LCOL[c]]); };
  // the machines, one on every branch, and the letter that goes up through them
  const SITE = 3, COL = FORGE.make(), Rm = .118; COL.use('enamel').at().lathe([[Rm - .001, -.019], [Rm - .001, .019]], 48); COL.use('brass'); for (const s of [-1, 1]) COL.at(0, s * .031, 0).lathe([[Rm - .001, -.012], [Rm + .004, -.012], [Rm + .004, .012], [Rm - .001, .012]], 48); COL.use('steel').at().bar([Rm - .01, .03, 0], [Rm + .062, .03, 0], .006, 10); COL.use('walnut').at(Rm + .058, .03, 0).lathe([[1e-5, -.004], [.011, -.002], [.014, .020], [.012, .046], [1e-5, .052]], 16); COL.use('brass'); for (const s of [-1, 1]) COL.at(0, s * .048, 0).lathe([[Rm - .030, -.007], [Rm + .010, -.007], [Rm + .014, -.004], [Rm + .014, .004], [Rm + .010, .007], [Rm - .030, .007], [Rm - .030, -.007]], 48); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; COL.use('ink').at((Rm + .0004) * Math.sin(a), k % 6 ? -.006 : 0, (Rm + .0004) * Math.cos(a), 0, a, 0).box(k % 6 ? .003 : .006, k % 6 ? .018 : .034, .001, .0002); } COL.use('brass').at(0, .066, 0, Math.PI / 2, 0, 0).gear(32, .0072, .018, { spokes: 0, bore: Rm - .030 });
  const mach = FORGE.mesh(set, COL, { copies: TR.branches.length, parent: G, name: 'machines' }), UM = .52, MP = [], MQ = [], mq = new Q4(), mq2 = new Q4(), yA = new V3(0, 1, 0);
  // the two tips that are shown to be cousins, and their ways down to the ancestor they share
  const up = i => { const o = []; for (let k = i; k !== TR.root; k = TR.nodes[k].parent) o.push(TR.nodes[k].branch); return o; }, tips = TR.nodes.filter(n => n.tip >= 0).map(n => n.id), ta = tips[0], tb = tips[3], A = up(ta), B = up(tb), PATH = new Set([...A.filter(b => !B.includes(b)), ...B.filter(b => !A.includes(b))]), met = TR.branches[A.filter(b => !B.includes(b)).pop()].from;
  ways.forEach((w, b) => { MP.push(w.getPointAt(UM)); MQ.push(new Q4().setFromUnitVectors(yA, w.getTangentAt(UM))); });
  const texts8 = LK.words(set, { h: .092, list: [[word(TR.root), [pos(TR.root).x, y0 - .10, pos(TR.root).z]], ...tips.map(t => { const p = pos(t); return [word(t), [p.x, p.y + .13, p.z]]; })] }, G);
  const pos0 = pos(TR.root), NR = TR.branches.length + 1, rb = new Float32Array(4 * NR), rt = new Uint8Array(4 * NR), runs = LK.balls(set, { ball: rb, tint: rt, light: new Uint8Array(2 * NR).fill(250), glow: .30 }), rink = LK.inks(set, { n: NR, text: ['A', 'C', 'G', 'T'], h: .10, near: .088 }, G), rgbL = ATOM.LCOL.map(LK.rgb); G.add(runs); runs.geometry.attributes.aTint.setUsage(THREE.DynamicDrawUsage); const rp = new V3();
  // how far along its way a branch is when the letters stand at height y
  const YT = ways.map(w => Array.from({ length: 33 }, (_, k) => w.getPointAt(k / 32).y)), uAt = (b, y) => { const a = YT[b]; for (let k = 1; k < 33; k++) if (a[k] >= y) return (k - 1 + (y - a[k - 1]) / Math.max(1e-6, a[k] - a[k - 1])) / 32; return 1; };
  const an = p => [p.x, p.y + G.position.y, p.z], pt = i => an(pos(i)), star = swaps.filter(s => TR.branches[s.b].depth === 1)[0] || swaps[0], who = nuc.u.uPart.value;
  // the letters' names round the swap that is looked at closely
  const CB = [[-.06, .27, 0], [-.05, .36, 0], [-.06, .27, 0], [-.05, .36, 0]].map(a => new V3(...a)), nearS = rows.filter(r => r[8] === star.b + 1 && Math.hypot(r[1] * U - star.p.x, r[2] * U - star.p.y, r[3] * U - star.p.z) < .26), abc = LK.inks(set, { n: nearS.length, text: ['A', 'C', 'G', 'T'], h: .25 * U, near: .68 * U }, G); let abcWas = -1;
  set.uHz.value.set(3.4, .20, .5, 0); set.uEdge.value.set(1.55, 2.1, .0);
  const anchors = { root: pt(TR.root), met: pt(met), swap: an(star.p) }; tips.forEach((t, i) => { const p = pt(t); anchors['tip' + i] = [p[0], p[1] + .25, p[2]]; });
  // which branch a ray (in the set's own space) comes nearest to, and where a branch's middle is
  const mids = ways.map(w => { const p = w.getPointAt(.55); return [p.x, p.y + G.position.y, p.z]; }), dots = []; ways.forEach((w, b) => { const n = Math.ceil(LENS_[b] / .04); for (let k = 0; k <= n; k++) { const p = w.getPointAt(k / n); dots.push([p.x, p.y + G.position.y, p.z, b]); } });
  const branchAt = (O, D) => { let best = -1, near = 1e9; for (const [x, y, z, b] of dots) { const u = (x - O.x) * D.x + (y - O.y) * D.y + (z - O.z) * D.z, a = O.x + D.x * u - x, e = O.y + D.y * u - y, f = O.z + D.z * u - z; if (u > 0 && a * a + e * e + f * f < .0075 && u < near) { near = u; best = b; } } return best; };
  return Object.assign(set, { tree: TR, mids, branchAt, swaps, atoms: NN, texts: i => ends[i].text.map(c => 'ACGT'[c]).join(''), tips, pair: [0, 3],
    params: { tree_a: 0, tree_grow: 1, tree_mark: 0, tree_path: 0, tree_pick: 0, tree_only: 0, tree_turn: 0, tree_words: 0, tree_abc: 0, tree_mach: 0, tree_run: 0, tree_live: 0 },
    update(S, t) {
      const near1 = 1 - .72 * clamp(S.tree_abc, 0, 1), g = clamp(S.tree_grow, 0, 1), y = y0 + g * (top - y0 + .1); nuc.u.uGrow.value = g > .999 ? 1e6 : (y - y0) * yk; nuc.u.uFront.value = g > .999 ? 0 : 1.1; nuc.u.uMark.value = 2.0 * S.tree_mark; G.rotation.y = S.tree_turn;
      const pk = Math.round(S.tree_pick), pa = clamp(S.tree_path, 0, 1), po = clamp(S.tree_only, 0, 1), mc = clamp(S.tree_mach, 0, 1); for (let b = 0; b < 15; b++) who[b] = (1 - .80 * mc) * (1 - .38 * clamp(S.tree_mark, 0, 1)) * (1 - .93 * pa * (b && PATH.has(b - 1) ? 0 : 1) - (pk ? (b === pk ? 0 : .955 * po) : 0));
      swaps.forEach((s, i) => { sparks.put(swaps.length + i, s.p.x, s.p.y, s.p.z, y > s.p.y ? 1.6 * near1 * S.tree_mark * who[s.b + 1] * (1 - mc) : 0, .34); const age = (y - s.p.y) * 2.6, on = age <= 0 ? 0 : 1; sparks.put(i, s.p.x, s.p.y, s.p.z, on * (S.tree_mark * .26 * near1 * who[s.b + 1] * (.8 + .2 * Math.sin(t * 1.7 + i)) + (g < .999 ? 1.1 * Math.exp(-age * 5) : 0)), 1 + (g < .999 ? 1.2 * Math.exp(-age * 5) : 0)); }); sparks.done();
      const wv = clamp(S.tree_words, 0, 1) * (1 - mc) * (g > .999 ? 1 : 0); texts8.on(0, wv * (1 - .85 * pa)); tips.forEach((n, i) => texts8.on(i + 1, wv * (pa && n !== ta && n !== tb ? 1 - .93 * pa : 1))); texts8.done(); set.lens = 1 - .8 * Math.max(wv, .8 * mc);
      const av = clamp(S.tree_abc, 0, 1); if (av !== abcWas) { abcWas = av; nearS.forEach((r, i) => { rp.copy(CB[r[0]]).applyQuaternion(r[4]); abc.put(i, r[0], r[1] * U + rp.x * U, r[2] * U + rp.y * U, r[3] * U + rp.z * U, av); }); abc.done(av > .01); }
      // the machines come up one after the other, from the root; each turns while its letter is in it
      mach.m.visible = mc > .01; const go = S.tree_live > .5 ? clamp((t % 11) / 8, 0, 1) : clamp(S.tree_run, 0, 1), yr = y0 + go * (top + .02 - y0); if (mc > .01) { MP.forEach((p, b) => { const f = sm(mc * 2 - (p.y - y0) / (top - y0)); mq.copy(MQ[b]).multiply(mq2.setFromAxisAngle(yA, b * 1.3 + 2.2 * sm((yr - p.y + .35) / .7))); mach.put(b, p.x, p.y, p.z, mq, Math.max(1e-4, f)); }); mach.done(); }
      runs.visible = go > 0 && mc > .01; if (runs.visible) { for (let b = 0; b < NR; b++) { const B = TR.branches[b], trunk = !B, a = trunk ? y0 : YT[b][0], e = trunk ? pos0.y : YT[b][32], last = !trunk && TR.nodes[B.to].tip >= 0, on = yr >= a && (yr < e || last) ? 1 : 0; let u = 0, l = anc[SITE]; if (trunk) rp.set(pos0.x, yr, pos0.z); else { u = uAt(b, Math.min(yr, e)); ways[b].getPointAt(u, rp); const from = ends[B.from].text[SITE], to = ends[B.to].text[SITE]; l = u < UM ? from : to; if (last) rp.y += .16 * sm((yr - e + .10) / .12); }
          const r = .086 * on * sm(mc * 3); rb[4 * b] = rp.x; rb[4 * b + 1] = rp.y; rb[4 * b + 2] = rp.z; rb[4 * b + 3] = r; for (let k = 0; k < 3; k++) rt[4 * b + k] = 255 * Math.sqrt(rgbL[l][k]); rink.put(b, l, rp.x, rp.y, rp.z, on); } runs.geometry.attributes.aBall.needsUpdate = runs.geometry.attributes.aTint.needsUpdate = true; } rink.done(runs.visible);
    },
    anchors,
    cam: { default: [-24, 18, 7.0, 0, -.06, 0], fork: [-20, 6, 1.45, 0, pt(TR.root)[1] - .02, 0], low: [-30, -8, 3.6, 0, -.1, 0], swap: [-20, 8, .95, ...an(star.p)], crown: [-30, 24, 3.4, 0, .5, 0], path: [-10, 18, 6.8, 0, -.02, 0] },
    controls: [{ key: 'mark', label: 'Swapped letters', options: [['on', 'Glow'], ['off', 'As they are']] }, { key: 'mach', label: 'A machine on every branch', options: [['off', 'No'], ['on', 'Running']] }],
    explore(c) { return { tree_grow: 1, tree_mark: c.mark === 'off' || c.mach === 'on' ? 0 : 1, tree_path: 0, tree_words: 1, tree_mach: c.mach === 'on' ? 1 : 0, tree_live: c.mach === 'on' ? 1 : 0 }; },
  });
};
SETS.tree.prep = () => LK.need('atoms');

// Two qubits as two needles in balls of glass: up is 0, down is 1, and two of them spell a letter. Tilted, they hold a mix of all four, and every reading makes them jump to one letter;
// a marble in that letter's colour drops into its tube.
//   needles_a1, needles_a2   how far each needle leans, 0 (up) to 1 (down); needles_n: how many readings have been made (up to READS): in between the needles jump and swing back
//   needles_tubes 0 to 1: the four tubes are there
SETS.needles = function (K) {
  const { clamp } = K, set = K.newSet('needles'), G = new THREE.Group(), READS = 40, R = .40, X = [-.52, .52], Y = .40, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), Q4 = THREE.Quaternion, V3 = THREE.Vector3; set.group.add(G);
  // what the two hold: where the story's rule takes an A after .45 swaps a letter; each needle leans by how likely it is to be read as 1
  const mix = Array.from(MMATH.path(MMATH.DEFAULT, 0, MMATH.POINTS[1])), one = [mix[2] + mix[3], mix[1] + mix[3]], lean = one.map(p => 2 * Math.asin(Math.sqrt(p)) / Math.PI), read = []; for (let i = 0; i < READS; i++) read.push(MMATH.sample(mix, 5, i));
  const B = FORGE.make();   // what stands still
  B.use('walnut').at(0, -.60, .22, -Math.PI / 2, 0, 0); { const w = 1.36, d = .74, r = .16, o = []; for (const [cx, cy, a0] of [[w - r, d - r, 0], [-w + r, d - r, 1], [-w + r, -d + r, 2], [w - r, -d + r, 3]]) for (let k = 0; k <= 8; k++) { const a = (a0 + k / 8) * Math.PI / 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } B.extrude(o, [], .09, .014); }
  for (const x of X) {
    B.use('brass').at(x, 0, 0).lathe([[1e-5, -.555], [.19, -.555], [.19, -.535], [.165, -.520], [.10, -.505], [.040, -.47], [.026, -.40], [.026, -.20], [.040, -.17], [.040, -.15], [.028, -.13], [.036, -.095], [.115, -.060], [.14, -.045], [.14, -.030], [.10, -.028], [1e-5, -.02]], 56);
    B.at(x, Y, 0, Math.PI / 2, 0, 0).ring(R + .022, .012, 110, .016); B.at(x, Y, 0).ring(R + .022, .009, 110, .010);
    B.at(x, Y + R + .030, 0).lathe([[1e-5, .10], [.020, .095], [.026, .075], [.018, .058], [.022, .046], [.050, .034], [.056, .010], [.034, -.012], [1e-5, -.014]], 32); B.at(x, Y - R - .022, 0).lathe([[1e-5, .012], [.05, .008], [.062, -.012], [.05, -.03], [1e-5, -.03]], 32);
    B.use('steel').at().bar([x, Y, -R - .012], [x, Y, -.02], .0075, 14);   // (its axle comes from behind: nothing in front that could be taken for a second needle)

    for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, L = k % 18 === 0 ? .05 : k % 6 === 0 ? .032 : .018, r = R - .012; B.use(k % 6 ? 'steel' : 'brass').at(x + (r - L / 2) * Math.sin(a), Y + (r - L / 2) * Math.cos(a), -.0, 0, 0, -a).box(k % 18 ? .003 : .007, L, .003, .0008); }
  }
  // the four tubes' feet and collars, in front
  const TX = [-.66, -.22, .22, .66], TZ = .66, TR = .062, TH = .66, T0 = -.545, tubes = FORGE.make(); for (const x of TX) { tubes.use('brass').at(x, 0, TZ).lathe([[1e-5, T0 - .012], [.105, T0 - .012], [.105, T0 + .004], [.088, T0 + .016], [TR + .012, T0 + .022], [TR + .012, T0 + .060], [TR + .003, T0 + .064], [TR + .001, T0 + .02], [1e-5, T0 + .02]], 44); tubes.at(x, T0 + TH, TZ).lathe([[TR + .001, -.022], [TR + .012, -.022], [TR + .016, -.006], [TR + .030, .016], [TR + .026, .020], [TR + .006, .006], [TR + .001, -.022]], 44); }
  const SH = []; for (const x of X) SH.push([x, -.22, x, -.22, .17, .05, .92], [x, -.22, x, -.22, .12, .28, .50], [x + .06, -.26, x + .62, -.74, .03, .05, .58, 1], [x + .67, -.775, x + .67, -.775, .28, .16, .62]); for (const x of TX) SH.push([x, TZ - .22, x, TZ - .22, .095, .035, .92], [x + .03, TZ - .245, x + .46, TZ - .60, .045, .05, .50, 1], [x - .025, TZ - .015, x + .05, TZ - .015, .028, .030, .80]);
  FORGE.mesh(set, B, { parent: G, name: 'stand', shade: SH }); const tb = new THREE.Group(); G.add(tb); FORGE.mesh(set, tubes, { parent: tb, name: 'tubes' });
  // the needles: an ivory arrow, a brass boss, a round counterweight
  const ND = FORGE.make(); ND.use('blue').at(0, 0, 0).extrude([[-.012, -.02], [.012, -.02], [.0065, .235], [.034, .225], [0, R - .035], [-.034, .225], [-.0065, .235]], [], .010, .003); ND.extrude([[-.007, -.16], [.007, -.16], [.011, -.01], [-.011, -.01]], [], .008, .002); ND.use('blue').at(0, -.165, 0, Math.PI / 2, 0, 0).lathe([[1e-5, -.006], [.012, -.006], [.015, -.003], [.015, .003], [.012, .006], [1e-5, .006]], 24); ND.use('brass'); ND.at(0, 0, 0, Math.PI / 2, 0, 0).lathe([[1e-5, -.022], [.018, -.022], [.030, -.012], [.030, .012], [.018, .022], [1e-5, .022]], 32); ND.use('ruby').at(0, 0, .022).ball(.010, 8);
  const nd = FORGE.mesh(set, ND, { copies: 2, parent: G, name: 'needles' });
  const shell = r => new THREE.SphereGeometry(r, 64, 40), ball = shell(R); { const n = ball.attributes.position.count; ball.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); ball.setAttribute('aUv', ball.attributes.uv); } for (const x of X) for (const m of FORGE.glass(set, ball, { parent: G, shine: .34 })) m.position.set(x, Y, 0);
  { const pts = [[TR, 0], [TR, TH - .03]], g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 48), n = g.attributes.position.count; g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); g.setAttribute('aUv', g.attributes.uv); for (const x of TX) for (const m of FORGE.glass(set, g, { parent: tb })) m.position.set(x, T0 + .02, TZ); }
  // the marbles: each falls out of the light between the needles into its letter's tube and lies on those before it
  const MR = .0295, MD = TR - MR - .001, DY = Math.sqrt(4 * MR * MR - 3 * MD * MD) * .60, cnt = [0, 0, 0, 0], rest = read.map(l => { const k = cnt[l]++, a = k * 2.0944 + (k % 2) * .3; return new V3(TX[l] + MD * Math.cos(a), T0 + .024 + MR + k * DY, TZ + MD * Math.sin(a)); });
  const ballA = new Float32Array(4 * READS), tint = new Uint8Array(4 * READS), light = new Uint8Array(2 * READS).fill(235); read.forEach((l, i) => { const c = LK.rgb(ATOM.LCOL[l]); tint.set([...c.map(v => Math.round(Math.sqrt(v) * 255)), 0], 4 * i); }); const mb = LK.balls(set, { ball: ballA, tint, light }); tb.add(mb);
  // the letters at the tubes' feet, as the molecules they are, and the flash of a reading
  const LU = .115, let4 = ATOM.nuc(set, 4, { nm: LU, parent: tb, fresh: '#9aa4b8', old: '#747f97' }), names = LK.inks(set, { n: 4, text: ['A', 'C', 'G', 'T'], h: .042, near: .05 }, tb), cb = new V3(), lq = new Q4().setFromEuler(new THREE.Euler(0, 0, -1.15)), fl = LK.glows(set, { n: 3, size: 1, min: 2, core: .5, parent: G });
  for (let i = 0; i < 4; i++) let4.put(i, i, (TX[i] + .01) / LU, (T0 + .012) / LU, (TZ + .215) / LU, lq, 1, .8, 0, .6, 1); let4.done(); const names4 = () => { for (let i = 0; i < 4; i++) { cb.set(-.055, i % 2 ? .36 : .27, 0).applyQuaternion(lq); names.put(i, i, TX[i] + .01 + cb.x * LU, T0 + .012 + cb.y * LU, TZ + .215 + cb.z * LU, 1); } names.done(); }; names4();
  const signs = LK.signs(set, { list: X.flatMap(x => [['0', [x + .15, Y + R + .055, 0], 0], ['1', [x + .15, Y - R - .055, 0], 0]]), h: .16, col: '#dfe6f2' }, G);
  const q = new Q4(), zA = new V3(0, 0, 1), ang = [0, 0], bit = [0, 0]; set.uHz.value.set(4, .2, .4, 0);
  return Object.assign(set, { centres: X.map(x => [x, Y, 0]), R, tubesAt: TX.map(x => [x, T0 + TH / 2, TZ]), mix, read, counts: cnt, READS, lean,
    params: { needles_a: 0, needles_a1: lean[0], needles_a2: lean[1], needles_n: 0, needles_tubes: 1 },
    update(S, t) {
      const n = clamp(S.needles_n, 0, READS), i = Math.min(Math.floor(n), READS - 1), f = n - i, run = n > 0 && n < READS, calm = 1 - .72 * sm((n - 5) / 4), jump = run ? calm * sm(f / .07) * (1 - sm((f - .52) / .40)) : 0, l = read[i]; bit[0] = l >> 1; bit[1] = l & 1;
      for (let k = 0; k < 2; k++) { const base = k ? S.needles_a2 : S.needles_a1, sw = run && f > .52 ? .10 * Math.exp(-(f - .52) * 9) * Math.sin((f - .52) * 46) : 0, over = run && f < .5 ? .05 * Math.exp(-f * 22) * Math.sin(f * 70) : 0; ang[k] = base + (bit[k] - base) * jump + sw * (1 - jump) + over + .006 * Math.sin(t * (1.3 + .4 * k) + k * 2) * (1 - jump) * clamp(Math.min(base, 1 - base) * 6, 0, 1); q.setFromAxisAngle(zA, (k ? 1 : -1) * Math.PI * ang[k]); nd.put(k, X[k], Y, 0, q); fl.put(k, X[k], Y, .05, run ? .55 * calm * calm * Math.exp(-f * 9) : 0, .9); }
      nd.done(); fl.put(2, 0, Y, .1, 0, 1); fl.done();
      for (let k = 0; k < READS; k++) { const e = (n - k - .06) / .62, r = rest[k], j = 4 * k; if (e <= 0) { ballA[j + 3] = 0; continue; } ballA[j + 3] = MR; const top = T0 + TH + .02, m = clamp(e, 0, 1); if (m >= 1) { ballA[j] = r.x; ballA[j + 1] = r.y; ballA[j + 2] = r.z; continue; } const a = m / .55; if (a < 1) { const h = a * (2 - a); ballA[j] = r.x * h; ballA[j + 1] = Y - .05 + (top + .02 - Y + .05) * a * a + .22 * a * (1 - a); ballA[j + 2] = .10 + (r.z - .10) * h; } else { const b = (m - .55) / .45; ballA[j] = r.x; ballA[j + 1] = top + .02 + (r.y - top - .02) * b * b; ballA[j + 2] = r.z; } }
      mb.geometry.attributes.aBall.needsUpdate = true; const tv = clamp(S.needles_tubes, 0, 1); tb.visible = tv > .01; if (tb.visible) names.done(); tb.position.y = -.9 * (1 - sm(tv)); signs.on(0, 1); signs.on(1, 1); signs.on(2, 1); signs.on(3, 1);
    },
    anchors: { n1: [X[0], Y + R + .32, 0], n2: [X[1], Y + R + .32, 0], tubes: [0, T0 + TH + .36, TZ], A: [TX[0], T0 + TH + .30, TZ], C: [TX[1], T0 + TH + .30, TZ], G: [TX[2], T0 + TH + .30, TZ], T: [TX[3], T0 + TH + .30, TZ], word: [0, Y + R + .30, 0] },
    cam: { default: [-14, 14, 3.7, 0, .10, .1], close: [-10, 6, 2.75, -.06, .42, 0], one: [-16, 8, 2.15, X[0] + .10, .40, 0], tubes: [10, 20, 2.6, 0, -.05, .4] },
    controls: [{ key: 'let', label: 'The needles hold', options: [['0', 'A'], ['1', 'C'], ['2', 'G'], ['3', 'T'], ['mix', 'A mix']] }, { key: 'n', label: 'Read it', options: [['0', 'Not yet'], ['1', 'Once'], ['40', '40 times']] }],
    explore(c) { const m = c.let === 'mix', l = +c.let; return { needles_a1: m ? lean[0] : l >> 1, needles_a2: m ? lean[1] : l & 1, needles_n: m ? +c.n : 0, needles_tubes: 1 }; },
  });
};
SETS.needles.prep = () => LK.need('atoms') && LK.font();

// The rule by which letters change. First the four bases themselves: A and G have two rings, C and T one, and a letter swaps more readily for one of its own size (the story's example rule,
// MMATH: the ribbons' width is each swap's rate, the size of a base how common the letter is in the long run). Then the pyramid of all mixes: every ball is a mix of the four
// letters, its colour theirs, the corners pure; and the way a letter takes through it as time goes by.
//   rule_flow 0 to 1: letters on their way from corner to corner; rule_net 0 to 1: the pyramid's balls; rule_t 0 to 1: time (to 6 swaps a letter: long enough to forget); rule_all 0 to 1: the
//   other three letters set out too; rule_kin 0 to 1: the two pairs of a size stand together
SETS.rule = function (K) {
  const { clamp } = K, set = K.newSet('rule'), G = new THREE.Group(), V3 = THREE.Vector3, Q4 = THREE.Quaternion, MO = MMATH.DEFAULT, mo = MMATH.model(MO), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), LU = .52, TT = 6; set.group.add(G);
  const c0 = [0, 1, 2, 3].map(i => MMATH.simplex([0, 1, 2, 3].map(j => (i === j ? 1 : 0)), [0, 0, 0])), len = Math.hypot(c0[0][0] - c0[1][0], c0[0][1] - c0[1][1], c0[0][2] - c0[1][2]), F = 2.15 / len, mid = [0, 1, 2].map(k => (c0[0][k] + c0[1][k] + c0[2][k] + c0[3][k]) / 4), at = (p, o = new V3()) => { const q = MMATH.simplex(p, [0, 0, 0]); return o.set((q[0] - mid[0]) * F, (q[1] - mid[1]) * F, (q[2] - mid[2]) * F); }, C = [0, 1, 2, 3].map(i => at([0, 1, 2, 3].map(j => (i === j ? 1 : 0))));
  // the four bases, a little outside their corners
  const bases = ATOM.nuc(set, 4, { nm: 1, parent: G, bare: true, live: true }), out = C.map(c => c.clone().normalize().multiplyScalar(.27)), size = i => LU * (.72 + 1.15 * mo.pi[i]), BC = [[-.082, .275], [-.045, .36], [-.082, .28], [-.040, .36]].map(a => new V3(a[0], a[1], 0)), q = new Q4(), q2 = new Q4(), FACE = [-1.1, -1.35, -1.1, -1.35].map(a => new Q4().setFromAxisAngle(new V3(0, 0, 1), a)), col = [0, 0, 0], p = new V3(), p2 = new V3(), kin = [new V3(-.62, .34, 0), new V3(.62, -.34, 0), new V3(.62, .34, 0), new V3(-.62, -.34, 0)]; kin[1].set(-.62, -.38, 0); kin[3].set(.62, -.38, 0);
  // the four as chemists draw them: thin balls, the bonds between them, and a pane in every ring, so that one can count: two rings, one ring
  const AT = (() => { const a = LK.array('atoms', 'nuc'), w = LK.file('atoms').w, n = LK.file('atoms').counts; return [0, 1, 2, 3].map(k => { const o = []; for (let i = 0; i < n[k]; i++) { const j = 12 * (k * w + i); if (a[j + 8] < .5) o.push([a[j], a[j + 1]]); } return o; }); })(), RING = [[[9, 3, 4, 6, 7, 8], [0, 1, 2, 3, 9]], [[0, 1, 3, 4, 6, 7]], [[10, 3, 4, 6, 7, 9], [0, 1, 2, 3, 10]], [[0, 1, 3, 4, 6, 8]]];
  const cage = AT.map((P, k) => { const H = FORGE.make(), S = [1, .02], V = [], I = [], bond = []; P.forEach((a, i) => P.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < .165) bond.push([a, b]); })); H.use('enamel').at(); for (const [a, b] of bond) H.bar([a[0], a[1], 0], [b[0], b[1], 0], .026, 14, false); for (const r of RING[k]) { const c = r.reduce((s, i) => [s[0] + P[i][0] / r.length, s[1] + P[i][1] / r.length], [0, 0]); H.use('ink').at().extrude(r.map(i => [c[0] + (P[i][0] - c[0]) * .74, c[1] + (P[i][1] - c[1]) * .74]).sort((p, q) => Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(q[1] - c[1], q[0] - c[0])), [], .022, .006); } const m = FORGE.mesh(set, H, { parent: G, name: 'rings' }); { const c = LK.rgb(ATOM.LCOL[k]); m.u.uMa.value[6].set(c[0] * .55, c[1] * .55, c[2] * .55, .24); m.u.uMa.value[4].set(c[0] * .9, c[1] * .9, c[2] * .9, .3); } return m.m; });
  const names = LK.inks(set, { n: 4, text: ['A', 'C', 'G', 'T'], h: .17, near: .16 }, G), beside = LK.words(set, { h: .30, list: ['A', 'C', 'G', 'T'].map((c, i) => [[[c, ATOM.LCOL[i]]], [kin[i].x + (i === 1 ? -.44 : -.52) * (kin[i].x < 0 ? 1 : 1), kin[i].y, 0]]) }, G);
  // the ribbons: a swap's rate is its width
  const PA = MMATH.PAIRS6 || [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], rate = PA.map((_, i) => mo.r[i]), top = Math.max(...rate), rib = []; PA.forEach(([a, b], i) => { const x = C[a], y = C[b], w = .0026 + .0052 * rate[i] / top, ca = LK.rgb('#5f6f90'); rib.push(x.x, x.y, x.z, i / 7, y.x, y.y, y.z, w, ...ca); });
  const ribs = LK.threads(set, Float32Array.from(rib), { nm: 1, wag: 0, pin: 1, seg: 2, name: 'swaps' }); G.add(ribs);
  const cl = ATOM.LCOL.map(LK.rgb), EACH = 20, NB = 12 * EACH, rnd = K.rng(9), ph = Array.from({ length: NB }, (_, i) => (i % EACH + .7 * rnd()) / EACH), fb = new Float32Array(4 * NB), ft = new Uint8Array(4 * NB), beads = LK.balls(set, { ball: fb, tint: ft, light: new Uint8Array(2 * NB).fill(240), glow: .30 }); G.add(beads); beads.geometry.attributes.aTint.setUsage(THREE.DynamicDrawUsage);
  // the pyramid: a ball for every mix in steps of one part in N
  const N = 20, L = 12, ball = [], tint = [], light = []; for (let a = 0; a <= L; a++) for (let b = 0; a + b <= L; b++) for (let c = 0; a + b + c <= L; c++) { const m = [a, b, c, L - a - b - c].map(v => v / L); at(m, p); const col = [0, 1, 2].map(k => m.reduce((s, v, i) => s + v * cl[i][k], 0)), edge = m.filter(v => v === 0).length; ball.push(p.x, p.y, p.z, edge > 1 ? .017 : edge ? .0145 : .0125); tint.push(...col.map(v => Math.round(255 * Math.sqrt(v))), 0); light.push(230, 230); }
  const net = LK.balls(set, { ball: Float32Array.from(ball), tint: Uint8Array.from(tint), light: Uint8Array.from(light), glow: .18 }); G.add(net);
  // the four ways through it, from each pure letter to the one place where they all end
  const NP = 90, tOf = u => TT * Math.pow(u, 2.1), way = [0, 1, 2, 3].map(l => Array.from({ length: NP + 1 }, (_, i) => at(Array.from(MMATH.path(MO, l, Math.max(tOf(i / NP), 0))), new V3()))), seg = new Float32Array(11 * 4 * NP); way.forEach((w, l) => { for (let i = 0; i < NP; i++) seg.set([w[i].x, w[i].y, w[i].z, .3, w[i + 1].x, w[i + 1].y, w[i + 1].z, .017, ...cl[l].map(v => v * 1.0)], 11 * (l * NP + i)); });
  const paths = LK.threads(set, seg, { nm: 1, wag: 0, pin: 1, seg: 1, name: 'ways' }); G.add(paths); paths.userData.u.uLit.value = 1.5; const pw = Float32Array.from(seg);
  // where the letter is now: a ball in the colour of its mix, and four threads to the corners, each as thick as that letter's chance
  const NM = 4, mb = new Float32Array(4 * NM), mt = new Uint8Array(4 * NM), marks = LK.balls(set, { ball: mb, tint: mt, light: new Uint8Array(2 * NM).fill(255), glow: .55 }); G.add(marks); marks.geometry.attributes.aTint.setUsage(THREE.DynamicDrawUsage);
  const tie = new Float32Array(11 * 4); for (let i = 0; i < 4; i++) tie.set(cl[i], 11 * i + 8); const ties = LK.threads(set, tie, { nm: 1, wag: 0, pin: 1, seg: 2, name: 'chances' }); G.add(ties); ties.userData.ib.setUsage(THREE.DynamicDrawUsage); ties.userData.u.uLit.value = 1.3;
  const hal = LK.glows(set, { n: 5, size: .55, min: 2, core: .4, parent: G }), row = new Float64Array(4); hal.col(4, '#ffffff'); set.uHz.value.set(4.0, .2, .4, 0);
  const home = at(Array.from(mo.pi), new V3());
  return Object.assign(set, { at: i => (set.kinNow > .5 ? kin[i] : C[i].clone().add(out[i])).toArray(), model: mo, home,
    params: { rule_a: 0, rule_flow: 0, rule_net: 0, rule_t: 0, rule_all: 0, rule_kin: 0, rule_turn: 0 },
    update(S, t) {
      const n = clamp(S.rule_net, 0, 1), kk = set.kinNow = sm(S.rule_kin), u = clamp(S.rule_t, 0, 1), all = clamp(S.rule_all, 0, 1), fw = clamp(S.rule_flow, 0, 1); G.rotation.y = S.rule_turn * (1 - kk);
      for (let i = 0; i < 4; i++) { const sz = size(i) * (1 + .75 * kk) * (1 - .30 * n * (1 - kk)); p.copy(C[i]).add(out[i]).lerp(kin[i], kk); q.setFromAxisAngle(p2.set(Math.sin(i * 2.3), Math.cos(i * 1.7), .3).normalize(), (.35 * Math.sin(t * .31 + i * 2)) * (1 - .85 * kk)); q.multiply(FACE[i]); if (!kk) { q2.setFromAxisAngle(p2.set(0, 1, 0), -G.rotation.y); q.premultiply(q2); } p2.copy(BC[i]).multiplyScalar(-sz).applyQuaternion(q); bases.put(i, i, p.x + p2.x, p.y + p2.y, p.z + p2.z, q, sz, .75, 0, 0, 1); const c = cage[i]; c.visible = kk > .02; if (c.visible) { c.position.copy(p).add(p2); c.quaternion.copy(q); c.scale.setScalar(sz * Math.min(1, kk * 1.02)); } names.put(i, i, p.x, p.y, p.z, 1 - sm(kk * 3), sz * 1.35); beside.on(i, sm(kk * 2 - 1)); } bases.u.uSlim.value = 1 - .64 * sm(kk * 1.6 - .6); bases.done(); names.done(kk < .4); beside.done();
      ribs.visible = kk < .98 && fw > .01; ribs.userData.u.uLit.value = fw * (1 - .5 * n) * (1 - kk);
      // letters on their way: each sets out in its old colour and comes in its new one; how many are on the way is the swap's rate
      beads.visible = fw > .01 && kk < .98 && n < .98; if (beads.visible) { for (let i = 0; i < 6; i++) for (let d = 0; d < 2; d++) { const a = PA[i][0], b = PA[i][1], X = C[d ? b : a], Y = C[d ? a : b], ca = cl[d ? b : a], cb = cl[d ? a : b], many = 1 + (EACH - 1) * rate[i] / top, sp = .030 * (d ? 1 : -1); for (let k = 0; k < EACH; k++) { const e = (i * 2 + d) * EACH + k, j = 4 * e, s = (ph[e] + t * .045) % 1, h = Math.sin(s * Math.PI), w = sp * Math.min(1, h * 2.5), m = sm((s - .44) / .12), on = clamp(many - (k * 7) % EACH, 0, 1); fb[j] = X.x + (Y.x - X.x) * s + w * Math.sin(i * 2); fb[j + 1] = X.y + (Y.y - X.y) * s + w; fb[j + 2] = X.z + (Y.z - X.z) * s + w * Math.cos(i * 3); fb[j + 3] = .0265 * on * fw * (1 - n) * (1 - kk) * Math.min(1, h * 5) * (1 + .30 * Math.exp(-Math.pow((s - .5) * 16, 2))); for (let c = 0; c < 3; c++) ft[j + c] = 255 * Math.sqrt(ca[c] + (cb[c] - ca[c]) * m); } } beads.geometry.attributes.aBall.needsUpdate = beads.geometry.attributes.aTint.needsUpdate = true; }
      net.visible = n > .01; net.material.uniforms.uGrow.value = sm(n); 
      for (let l = 0; l < 4; l++) { const f = (l ? all : 1) * NP * u; for (let i = 0; i < NP; i++) { const j = 11 * (l * NP + i), g = clamp(f - i, 0, 1), w = way[l]; pw[j + 7] = (l && all < .01) || g <= 0 || n < .01 ? 0 : seg[j + 7]; pw[j + 4] = w[i].x + (w[i + 1].x - w[i].x) * g; pw[j + 5] = w[i].y + (w[i + 1].y - w[i].y) * g; pw[j + 6] = w[i].z + (w[i + 1].z - w[i].z) * g; } }
      paths.userData.ib.array.set(pw); paths.userData.ib.needsUpdate = true; paths.visible = n > .01 && u > 0;
      const tm = tOf(u); for (let l = 0; l < 4; l++) { const e = l ? all : 1; MMATH.path(MO, l, l ? tOf(u * all) : tm, row); at(row, p); for (let k = 0; k < 3; k++) col[k] = row[0] * cl[0][k] + row[1] * cl[1][k] + row[2] * cl[2][k] + row[3] * cl[3][k]; mb[4 * l] = p.x; mb[4 * l + 1] = p.y; mb[4 * l + 2] = p.z; mb[4 * l + 3] = n > .01 && (!l || all > .01) ? .055 * sm(n) : 0; for (let k = 0; k < 3; k++) mt[4 * l + k] = 255 * Math.sqrt(col[k]); hal.C.set(col, 3 * l); hal.put(l, p.x, p.y, p.z, n * (l ? all : 1) * .28, .8);
        if (!l) for (let i = 0; i < 4; i++) { const j = 11 * i; tie[j] = p.x; tie[j + 1] = p.y; tie[j + 2] = p.z; tie[j + 4] = C[i].x; tie[j + 5] = C[i].y; tie[j + 6] = C[i].z; tie[j + 7] = .020 * row[i] * sm(n * 2 - 1) * (1 - all); } }
      marks.geometry.attributes.aBall.needsUpdate = marks.geometry.attributes.aTint.needsUpdate = true; hal.m.geometry.attributes.aC.needsUpdate = true; hal.put(4, home.x, home.y, home.z, all > .9 && u > .9 ? .5 * sm((u - .9) * 10) : 0, 1.3); hal.done(); ties.userData.ib.needsUpdate = true; ties.visible = n > .5 && all < .99;
    },
    anchors: { A: C[0].clone().add(out[0]).multiplyScalar(1.12).toArray(), C: C[1].clone().add(out[1]).multiplyScalar(1.12).toArray(), G: C[2].clone().add(out[2]).multiplyScalar(1.12).toArray(), T: C[3].clone().add(out[3]).multiplyScalar(1.12).toArray(), home: home.toArray(), big: [0, .84, 0], small: [0, -.90, 0], kA: [-.62, .92, 0], kG: [.62, .92, 0], kC: [-.62, -.98, 0], kT: [.62, -.98, 0] },
    cam: { default: [-38, 12, 6.4, 0, .22, 0], kin: [0, 4, 4.1, -.22, -.05, 0], flow: [-38, 10, 7.1, 0, .16, 0], path: [-44, 14, 7.1, 0, .22, 0], home: [-40, 20, 5.7, home.x * .4, home.y * .4 + .05, home.z * .4] },
    controls: [{ key: 'see', label: 'Show', options: [['kin', 'Big and small'], ['flow', 'The swaps'], ['net', 'All mixes']] }, { key: 't', label: 'Time', options: [['0', 'None'], ['.25', 'A little'], ['.5', 'More'], ['1', 'Long enough']] }, { key: 'all', label: 'Start from', options: [['0', 'A'], ['1', 'All four']] }],
    explore(c) { const k = c.see; return { rule_kin: k === 'kin' ? 1 : 0, rule_flow: k === 'kin' ? 0 : 1, rule_net: k === 'net' ? 1 : 0, rule_t: k === 'net' ? +c.t : 0, rule_all: k === 'net' ? +c.all : 0 }; },
  });
};
SETS.rule.prep = () => LK.need('atoms');

// The rule as a machine of brass, a mechanical computer: turn the crank by the length of a branch and the needles of the new letter lean as far as the rule says. The old letter stands in the
// two glass balls on the left, the new one comes out in the two on the right. On the shaft sit twelve cams, three for each old letter: one turns the first needle, two the second (which one
// of them counts depends on the first). Their edges are cut from the circuit's own twelve turns (MMATH.angles at the story's rule): a rod rides on each, its rack turns a drum by just that angle.
//   machine_t   the branch's length, 0 to 1.6 swaps a letter; machine_b1, machine_b0   the old letter's two needles, 0 up to 1 down; machine_run 0 to 1: a light runs through it once; machine_show 0 to 1: the twelve turns light up one by one, 1 to 2: the twelve links
SETS.machine = function (K) {
  const { clamp } = K, set = K.newSet('machine'), G = new THREE.Group(), MO = MMATH.DEFAULT, TM = MMATH.T_PATH, Q4 = THREE.Quaternion, V3 = THREE.Vector3, PI = Math.PI, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); G.position.set(.02, -.02, 0); set.group.add(G);
  const YS = -.40, ZS = .20, RP = .042, RC = .112, YR = YS + RC + .021, ZC = ZS - RP - .004, C1 = .40, C0 = .02, P1 = .62, P0 = .20, ZP = -.36, END = 1.26, SPAN = 300 / 180 * PI, ang = t => MMATH.angles(MO, Math.max(t, .0005));
  // the units: three to a letter; k 0: the first needle's (on the upper rod), 1 and 2 the second's
  const XU = [], GX = []; for (let l = 0; l < 4; l++) { const c = (l - 1.5) * .60; GX.push(c); for (let k = 0; k < 3; k++) XU.push({ l, k, x: c + (k - 1) * .150, a: k ? 4 + 2 * l + (k - 1) : l }); }
  const tab = Array.from({ length: 129 }, (_, i) => Array.from(ang(i / 128 * TM))), lift = (a, t) => { const f = clamp(t / TM, 0, 1) * 128, i = Math.min(127, Math.floor(f)); return tab[i][a] + (tab[i + 1][a] - tab[i][a]) * (f - i); };
  // ------------------------------------------------------------------------------------------ what stands still --
  const B = FORGE.make(), rr = (w, d, r, n = 8) => { const o = []; [[w - r, d - r], [-w + r, d - r], [-w + r, -d + r], [w - r, -d + r]].forEach(([cx, cy], q) => { for (let k = 0; k <= n; k++) { const a = (q + k / n) * PI / 2; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }); return o; }, hole = (x, y, r, n = 22) => Array.from({ length: n }, (_, k) => [x + r * Math.cos(-k / n * 2 * PI), y + r * Math.sin(-k / n * 2 * PI)]);
  B.use('walnut').at(-.03, -.665, .02, -PI / 2, 0, 0).extrude(rr(1.86, .68, .14), [], .10, .016); B.use('brass').at(-.03, -.609, .02, -PI / 2, 0, 0).extrude(rr(1.78, .60, .10), [rr(1.755, .575, .08).reverse()], .012, .002);
  for (const s of [-1, 1]) { const o = [[-.46, -.60], [.40, -.60], [.40, -.54], [.345, -.49], [.345, -.20], [.29, -.12], [.24, .0], [.24, .48], [.20, .54], [-.24, .70], [-.40, .70], [-.46, .64]], H = [hole(-ZS, YS, .001)]; H.length = 0; const arch = (x0, x1, y0, y1) => { const r = (x1 - x0) / 2, h = [[x0, y0], [x0, y1 - r]]; for (let k = 1; k < 10; k++) { const a = PI - k / 10 * PI; h.push([x0 + r + r * Math.cos(a), y1 - r + r * Math.sin(a)]); } h.push([x1, y1 - r], [x1, y0]); return h; }; H.push(arch(-.28, .06, -.48, .10), arch(-.27, .07, .26, .50));
    B.use('brass', .95).at(s * END, 0, 0, 0, -PI / 2, 0).extrude(o, H, .022, .004); for (const [y, z] of [[YS, ZS], [C1, ZC], [C0, ZC], [P1, ZP], [P0, ZP]]) B.at(s * (END + .011), y, z, 0, 0, -s * PI / 2).lathe([[1e-5, .024], [.017, .024], [.024, .018], [.026, .010], [.040, .008], [.042, 0], [1e-5, 0]], 28);
    for (const [y, z] of [[-.545, -.40], [-.545, .33], [.62, -.10]]) B.use('blue').at(s * (END + .011), y, z, 0, 0, -s * PI / 2).lathe([[1e-5, .009], [.010, .009], [.013, .004], [.013, 0]], 18); }
  B.at().use('brass'); for (const [y, z] of [[.655, -.06], [-.10, .245], [-.52, -.36], [-.52, .32]]) B.bar([-END, y, z], [END, y, z], .011, 20);
  B.use('brass').at(0, -.10, ZS).extrude([[-END + .02, -.016], [END - .02, -.016], [END - .02, .016], [-END + .02, .016]], [], .012, .002);   // (the rods' guide)
  B.use('steel').at(); const G0 = -1.60, G1 = 1.60, GR = .165; for (const y of [P1, P0]) B.bar([G0, y, ZP], [END + .03, y, ZP], .0085, 18); for (const y of [C1, C0]) B.bar([-END - .03, y, ZC], [G1, y, ZC], .0085, 18);
  // the balls' rings, at the rods' ends
  const balls = [[G0, P1, ZP], [G0, P0, ZP], [G1, C1, ZC], [G1, C0, ZC]]; for (const [x, y, z] of balls) { B.use('brass').at(x, y, z, PI / 2, 0, 0).ring(GR + .010, .0065, 84, .010); B.at(x, y, z).ring(GR + .010, .005, 84, .006); for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI, L = k % 9 ? .010 : .024, r = GR - .008; B.use(k % 9 ? 'steel' : 'brass').at(x + (r - L / 2) * Math.sin(a), y + (r - L / 2) * Math.cos(a), z, 0, 0, -a).box(k % 9 ? .0018 : .004, L, .002, .0005); } }
  for (const [x, ys, z] of [[G0, [P1, P0], ZP], [G1, [C1, C0], ZC]]) { B.use('brass').at(x, 0, z).lathe([[1e-5, -.615], [.115, -.615], [.115, -.602], [.095, -.590], [.045, -.575], [.022, -.545], [.015, -.50], [.015, ys[1] - GR - .05], [.026, ys[1] - GR - .036], [.026, ys[1] - GR - .024], [1e-5, ys[1] - GR - .012]], 40); B.at(x, 0, z).lathe([[1e-5, ys[1] + GR + .012], [.022, ys[1] + GR + .016], [.014, (ys[0] + ys[1]) / 2], [.022, ys[0] - GR - .016], [1e-5, ys[0] - GR - .012]], 24); B.at(x, ys[0] + GR + .014, z).lathe([[1e-5, .055], [.012, .050], [.015, .040], [.010, .030], [.024, .016], [.026, 0], [1e-5, -.006]], 24); }
  // a letter's comb: it feels the two rods behind and says whether its three cams count
  for (const x of GX) { for (const y of [P1, P0]) B.use('brass').at(x, y, ZP, 0, 0, PI / 2).lathe([[1e-5, -.030], [.019, -.030], [.022, -.026], [.022, .026], [.019, .030], [1e-5, .030]], 26); B.at().bar([x, P0 - .05, ZP - .001], [x, P1 + .13, ZP - .001], .0075, 14); B.bar([x, P1 + .13, ZP], [x, P1 + .13, ZC - .02], .0075, 14); B.at(x, P1 + .13, ZC - .01).lathe([[1e-5, -.035], [.030, -.033], [.052, -.018], [.058, -.004], [.052, .006], [.046, .002], [1e-5, .0]], 32); }
  const zz = .02, SH = [[-END, -.42, -END, .36, .01, .035, .70], [END, -.42, END, .36, .01, .035, .70], [-END, -.42, -END, .36, .01, .16, .40], [END, -.42, END, .36, .01, .16, .40], [-END, ZS - zz, END, ZS - zz, .05, .16, .50], [-END + .4, -.30, END + .25, -.30, .01, .16, .40], [END + .02, -.36, END + .55, -.62, .10, .10, .32, 1]]; for (const [x, z] of [[G0, ZP], [G1, ZC]]) SH.push([x, z - zz, x, z - zz, .09, .035, .75], [x + .03, z - .03 - zz, x + .5, z - .42, .02, .04, .34, 1]);
  FORGE.mesh(set, B, { parent: G, name: 'frame', shade: SH });
  // -------------------------------------------------------------------------------------------------- what moves --
  const S1 = FORGE.make(); S1.use('steel').at(0, 0, 0).bar([-END - .15, 0, 0], [END + .03, 0, 0], .0125, 24);
  for (const u of XU) { S1.use('brass').at(u.x, 0, 0, 0, PI / 2, 0).cam(k => { const psi = ((.25 - k) % 1 + 1) % 1 * 2 * PI, t = psi / SPAN; if (t <= 1) return RC + RP * lift(u.a, t * TM); const f = sm((psi - SPAN) / (2 * PI - SPAN)); return RC + RP * (lift(u.a, TM) * (1 - f) + lift(u.a, 0) * f); }, .022, .0128, 150); S1.at(u.x, 0, 0, 0, 0, PI / 2).lathe([[.0128, -.026], [.024, -.026], [.026, -.022], [.026, .022], [.024, .026], [.0128, .026]], 24); S1.use('blue').at(u.x + .018, .019, 0, 0, 0, PI / 2).lathe([[1e-5, -.004], [.005, -.004], [.005, .004], [1e-5, .004]], 10); }
  S1.use('brass').at(-END - .085, 0, 0, 0, PI / 2, 0).gear(60, .0068, .024, { spokes: 6, bore: .0128 }); const shaft = FORGE.mesh(set, S1, { name: 'cams' }); const sg = new THREE.Group(); sg.position.set(0, YS, ZS); sg.add(shaft.m); G.add(sg);
  const CR = FORGE.make(), cz = ZS + .0068 * 40; CR.use('brass').at(0, 0, 0, 0, PI / 2, 0).gear(20, .0068, .030, { spokes: 0, bore: .010 }); CR.use('steel').at().bar([-.14, 0, 0], [.075, 0, 0], .0095, 18); CR.use('brass').at(-.115, 0, 0, 0, PI / 2, 0).extrude((() => { const o = []; for (let k = 0; k <= 10; k++) { const a = PI + k / 10 * PI; o.push([.026 * Math.cos(a), .026 * Math.sin(a)]); } for (let k = 0; k <= 10; k++) { const a = k / 10 * PI; o.push([.018 * Math.cos(a), .17 + .018 * Math.sin(a)]); } return o; })(), [], .014, .003); CR.use('walnut').at(-.122, .17, 0, 0, 0, PI / 2).lathe([[1e-5, 0], [.014, 0], [.017, .012], [.022, .045], [.024, .075], [.019, .100], [1e-5, .108]], 28);
  const crank = FORGE.mesh(set, CR, { name: 'crank' }), cg = new THREE.Group(); cg.position.set(-END - .085, YS, cz); cg.add(crank.m); G.add(cg); { const F = FORGE.make(); F.use('brass').at(-END - .012, YS, cz, 0, -PI / 2, 0).extrude([[-.05, -.05], [.05, -.05], [.05, .05], [-.05, .05]].map(([a, b]) => [a - .02, b]), [], .016, .003); F.at(-END - .012, YS - .1, cz, 0, -PI / 2, 0).extrude([[-.16, .03], [-.04, .03], [.03, .13], [-.03, .16], [-.16, .13]], [], .014, .002); FORGE.mesh(set, F, { parent: G, name: 'bracket' }); }
  const drum = FORGE.make(); drum.use('enamel').at(0, 0, 0, 0, 0, PI / 2).lathe([[.066, -.020], [.066, .020]], 56); drum.use('brass'); for (const s of [-1, 1]) drum.at(s * .022, 0, 0, 0, 0, PI / 2).lathe([[.012, -.004], [.064, -.004], [.070, -.002], [.070, .002], [.064, .004], [.012, .004]], 56); for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI; drum.use('ink').at(k % 9 ? -.008 : 0, .0664 * Math.cos(a), .0664 * Math.sin(a), a, 0, 0).box(k % 9 ? k % 3 ? .016 : .022 : .038, .0012, k % 9 ? .0016 : .0040, .0003); } drum.use('brass').at(.043, 0, 0, 0, PI / 2, 0).gear(Math.round(2 * RP / .0042), .0042, .024, { spokes: 0, bore: .0085 });
  const drums = FORGE.mesh(set, drum, { copies: 12, parent: G, name: 'drums' }), rod = (yc, n) => { const h = yc - YR, R = FORGE.make(); R.use('steel').at(0, 0, 0, 0, 0, PI / 2).lathe([[1e-5, -.010], [.018, -.010], [.021, -.007], [.021, .007], [.018, .010], [1e-5, .010]], 28); R.use('brass').at(.0145, .018, 0).box(.005, .062, .020, .001); R.at(-.0145, .018, 0).box(.005, .062, .020, .001); R.at(0, .055, 0).box(.034, .016, .022, .002); R.use('steel').at(0, .06, 0).bar([0, 0, 0], [0, h - .11, 0], .0065, 14); R.use('brass').at(0, h, .002, 0, -PI / 2, 0).rack(-.115, .115, .014, .0042, .013); return FORGE.mesh(set, R, { copies: n, parent: G, name: 'rods' }); }, long = rod(C1, 4), short = rod(C0, 8);
  // the needles and their balls
  const ND = FORGE.make(), r1 = GR; ND.use('blue').at().extrude([[-.0055, -.01], [.0055, -.01], [.003, .098], [.015, .094], [0, r1 - .016], [-.015, .094], [-.003, .098]], [], .005, .0014); ND.extrude([[-.003, -.066], [.003, -.066], [.005, -.004], [-.005, -.004]], [], .004, .001); ND.use('brass').at(0, 0, 0, PI / 2, 0, 0).lathe([[1e-5, -.009], [.008, -.009], [.013, -.005], [.013, .005], [.008, .009], [1e-5, .009]], 24);
  const nd = FORGE.mesh(set, ND, { copies: 4, parent: G, name: 'needles' }), ball = new THREE.SphereGeometry(GR, 48, 30); { const n = ball.attributes.position.count; ball.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); ball.setAttribute('aUv', ball.attributes.uv); } for (const p of balls) for (const m of FORGE.glass(set, ball, { parent: G })) m.position.set(...p);
  // the letters over their cams, and the lights
  const LU = .092, lets = ATOM.nuc(set, 4, { nm: LU, parent: G }), lq = new Q4().setFromEuler(new THREE.Euler(0, 0, -1.15)); for (let l = 0; l < 4; l++) lets.put(l, l, GX[l] / LU, (P1 + .235) / LU, (ZC - .01) / LU, lq, 1, .8, .5, .6, 1, 0, -1e6, l + 1); lets.done();
  const gl = LK.glows(set, { n: 4 + 12 + 6 + 24, size: 1, col: '#ffb649', min: 2, core: .8, parent: G, pull: .10 }); for (let l = 0; l < 4; l++) gl.col(l, ATOM.LCOL[l]); for (let i = 16; i < 22; i++) gl.col(i, '#ffe3ae'); for (let i = 0; i < 12; i++) { gl.col(22 + i, '#ffc46a'); gl.col(34 + i, '#8fd0ff'); }
  const names = LK.inks(set, { n: 4, text: ['A', 'C', 'G', 'T'], h: .036, near: .045 }, G), nb = new V3(); for (let l = 0; l < 4; l++) { nb.set(-.055, l % 2 ? .36 : .27, 0).applyQuaternion(lq).multiplyScalar(LU); names.put(l, l, GX[l] + nb.x, P1 + .235 + nb.y, ZC - .01 + nb.z, 1); }
  const q = new Q4(), xA = new V3(1, 0, 0), zA = new V3(0, 0, 1), row = new Float64Array(4), w = [0, 0, 0, 0], lean = [0, 0, 0, 0]; set.uHz.value.set(4, .16, .45, 0);
  // the four chances of the new letter at this length, the old letter's needles standing at b1, b0
  const chances = (t, b1, b0) => { for (let i = 0; i < 4; i++) w[i] = (i >> 1 ? b1 : 1 - b1) * (i & 1 ? b0 : 1 - b0); const P = MMATH.P(MO, Math.max(0, t), set.pm || (set.pm = new Float64Array(16))); for (let j = 0; j < 4; j++) { row[j] = 0; for (let i = 0; i < 4; i++) row[j] += w[i] * P[4 * i + j]; } return row; };
  return Object.assign(set, { chances, brLen: .45, heads: GX.map(x => [x, P1 + .24, ZC]), GR, balls,
    params: { machine_a: 0, machine_t: 0, machine_b1: 0, machine_b0: 0, machine_run: 0, machine_show: 0 },
    update(S, t) {
      const T = clamp(S.machine_t, 0, TM), b1 = clamp(S.machine_b1, 0, 1), b0 = clamp(S.machine_b0, 0, 1), psi = T / TM * SPAN, p = chances(T, b1, b0), run = S.machine_run, r = clamp(run, 0, 1); sg.rotation.x = psi; cg.rotation.x = -3 * psi + PI / 20;
      let iL = 0, iS = 0; XU.forEach((u, i) => { const a = lift(u.a, T), y = YR + RP * a, yc = u.k ? C0 : C1; q.setFromAxisAngle(xA, -a); drums.put(i, u.x - .043, yc, ZC, q); q.identity(); if (u.k) short.put(iS++, u.x, y, ZS + .0, q); else long.put(iL++, u.x, y, ZS + .0, q); }); drums.done(); long.done(); short.done();
      lean[0] = b1; lean[1] = b0; lean[2] = 2 * Math.asin(Math.sqrt(clamp(p[2] + p[3], 0, 1))) / PI; lean[3] = 2 * Math.asin(Math.sqrt(clamp(p[1] + p[3], 0, 1))) / PI; for (let i = 0; i < 4; i++) { q.setFromAxisAngle(zA, -PI * (lean[i] + .004 * Math.sin(t * (1.2 + .3 * i) + i) * clamp(Math.min(lean[i], 1 - lean[i]) * 8, 0, 1))); nd.put(i, balls[i][0], balls[i][1], balls[i][2], q); } nd.done();
      for (let l = 0; l < 4; l++) { const on = w[l]; lets.u.uPart.value[l + 1] = .30 + .70 * on; gl.put(l, GX[l], P1 + .16, ZC, .42 * on, .55); for (let k = 0; k < 3; k++) { const u = XU[3 * l + k], use = k ? (k === 1 ? 1 - (p[2] + p[3]) : p[2] + p[3]) : 1; gl.put(4 + 3 * l + k, u.x - .043, (k ? C0 : C1) + .078, ZC + .03, on * (.10 + .50 * use), .20); } }
      names.done(); const sh = clamp(S.machine_show, 0, 2); for (let i = 0; i < 12; i++) { const u = XU[i], a = sm(sh * 13 - i) * (1 - .8 * sm((sh - 1) * 6)), b = sm((sh - 1) * 13 - i); gl.put(22 + i, u.x, YS + RC * .55, ZS + .05, a * .42, .26); gl.put(34 + i, u.x, (YS + RC + .02 + (u.k ? C0 : C1)) / 2, ZS + .03, b * .6, .22); }
      const go = run > 0 && run < 1, x = G0 + (G1 - G0) * r, br = go ? sm(r * 12) * sm((1 - r) * 12) : 0, hand = sm((r - .30) / .4); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const xx = x - .06 * j, y = (i ? P0 : P1) * (1 - hand) + (i ? C0 : C1) * hand, z = ZP + (ZC - ZP) * hand; gl.put(16 + 3 * i + j, Math.max(xx, G0), y, z, br * (1 - .3 * j), .34 - .07 * j); } gl.done();
    },
    anchors: { in: [G0, P1 + GR + .16, ZP], out: [G1, C1 + GR + .16, ZC], crank: [-END - .24, YS + .10, cz + .16], cams: [XU[6].x, YS + .02, ZS + .25], drums: [XU[7].x, C0 + .15, ZC + .1], A: [GX[0], P1 + .42, ZC], C: [GX[1], P1 + .42, ZC], G: [GX[2], P1 + .42, ZC], T: [GX[3], P1 + .42, ZC] },
    cam: { default: [-24, 13, 5.4, -.14, .03, 0], all: [-22, 13, 5.9, -.10, .02, 0], crank: [-46, 10, 2.6, -1.30, -.22, .3], cams: [-30, 8, 2.5, -.05, -.10, .1], drums: [-20, 14, 1.3, .1, .14, .1], out: [20, 10, 2.9, 1.15, .12, 0], in: [-24, 12, 2.4, -1.15, .3, -.2] },
    controls: [{ key: 'let', label: 'The old letter', options: [['0', 'A'], ['1', 'C'], ['2', 'G'], ['3', 'T']] }, { key: 't', label: 'Crank', options: [['0', 'Start'], ['.15', 'Short'], ['.45', 'Middle'], ['1', 'Long'], ['1.6', 'Very long'], ['br', 'The picked branch']] }, { key: 'show', label: 'Light up', options: [['0', 'Nothing'], ['1', 'The turns'], ['2', 'The links']] }],
    explore(c) { const l = +c.let; return { machine_b1: l >> 1, machine_b0: l & 1, machine_t: c.t === 'br' ? set.brLen : +c.t, machine_run: 0, machine_show: +c.show }; },
  });
};
SETS.machine.prep = () => LK.need('atoms');

// Letters that hold each other: a small RNA hairpin, atom by atom (an even helix of RNA's own shape, its loop UUCG as measured, Protein Data Bank 2KOC). Its six pairs are the poster's
// example stem. One letter changes and its pair breaks; the other changes too and it holds again. And what it costs to follow linked letters: a block with a light for every combination.
//   stem_step 0 whole, 1 one letter changed (the pair is broken), 2 its partner changed too; stem_n: letters linked, 0 to 10 (the block has 4 to the power of n lights); stem_nd 0 to 1: two needles a letter instead
SETS.stem = function (K) {
  const { clamp } = K, set = K.newSet('stem'), G = new THREE.Group(), V3 = THREE.Vector3, Q4 = THREE.Quaternion, U = .33, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), D2 = Math.PI / 180, FL = new Q4(1, 0, 0, 0), X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), rot = (a, w) => new Q4().setFromAxisAngle(a, w * D2);
  const H = new THREE.Group(); set.group.add(G); G.add(H); const top = [...MUT_DATA.test.rebuilt.coupled.top], bot = [...MUT_DATA.test.rebuilt.coupled.bottom], id = c => 'ACGT'.indexOf(c), PK = 2, NEWA = 1, NEWB = 2, NS = top.length;   // (the pair that changes: T-A, then C-A, then C-G)
  // one step of an even RNA helix (src/models/nuc.py STEP.r): half the twist, the roll, half the twist
  const half = rot(Z, 16), R = half.clone().multiply(rot(Y, 8.5)).multiply(half), dv = new V3(0, -.155, .330).applyQuaternion(half.clone().multiply(rot(Y, 4.25)));
  const nuc = ATOM.nuc(set, 2 * NS + 4 + 2, { nm: U, parent: H, live: true, old: '#66718c', fresh: '#8d97ad', thin: .74 }), sp = LK.glows(set, { n: 3, size: 1, min: 2, core: .6, parent: H }), F = Array.from({ length: NS }, () => [new Q4(), new V3()]), q = new Q4(), p = new V3(), v = new V3(), k0 = new Q4().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, .3)); sp.col(0, '#ff5a3c'); sp.col(1, '#ffe0a0'); sp.col(2, '#9fe8c0');
  // the bonds that hold a pair: three between G and C, two between A and U and between G and U; and the letters' names (RNA's U, not T)
  const BD = 3 * NS, bb = new Float32Array(4 * BD), bonds = LK.balls(set, { ball: bb, tint: new Uint8Array(4 * BD).map((_, i) => (i % 4 < 3 ? 235 : 0)), light: new Uint8Array(2 * BD).fill(255), glow: .8 }); H.add(bonds);
  const CB = [[-.055, .27, 0], [-.05, .36, 0], [-.055, .27, 0], [-.05, .36, 0]].map(a => new V3(...a)), LP = (() => { const a = LK.array('atoms', 'nuc'), w = LK.file('atoms').w, c = LK.file('atoms').counts; return [8, 9, 10, 11].map(k => { const o = new V3(); let n = 0; for (let i = 0; i < c[k]; i++) { const j = 12 * (k * w + i); if (a[j + 8] < .5) { o.x += a[j]; o.y += a[j + 1]; o.z += a[j + 2]; n++; } } return o.multiplyScalar(1 / n); }); })(), names = LK.inks(set, { n: 2 * NS + 4, text: ['A', 'C', 'G', 'U'], h: .25 * U, near: .60 * U }, H), m0 = new V3(), m1 = new V3(), many = (a, b) => (a + b === 3 && (a === 1 || a === 2) ? 3 : 2), BX = [.17, -.05, -.28]; nuc.u.uSlim.value = .74;
  H.position.set(-.05, -.62, 0);
  // the block: one light for each combination, 4^n of them, in a box whose sides double in turn; drawn as a box with its lights painted on
  const CELL = .0125, dims = n => { const d = [0, 0, 0]; for (let i = 0; i < 2 * n; i++) d[i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2]++; return d.map(e => Math.pow(2, e)); }, box = new THREE.BoxGeometry(1, 1, 1), uB = { uDim: { value: new V3(1, 1, 1) }, uCell: { value: CELL }, uB: { value: 1 }, uOld: { value: new V3(1, 1, 1) } };
  // (a million lights drawn as what they are, a light in every cell of the box: each pixel's line of sight is followed from cell to cell, the lights nearest to it adding up, those deeper in fainter)
  const blk = new THREE.Mesh(box, LK.mat(set, `uniform vec3 uDim; uniform float uCell; varying vec3 vQ, vE, vP; ${LK.GLSL.HAZE} void main() { vec3 q = (position + vec3(0., .5, 0.)) * uDim; vQ = (position + .5) * uDim; vE = (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz / uCell + vec3(uDim.x * .5, 0., uDim.z * .5); vec4 mv = modelViewMatrix * vec4(q * uCell, 1.); haze(mv); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    `uniform float uA, uB, uT, uHalf; uniform vec3 uDim, uOld; uniform mat4 projectionMatrix; varying vec3 vQ, vE, vP; varying float vHz; ${LK.GLSL.FIN}
vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 d = normalize(vQ - vE), sg = sign(d), inv = 1. / max(abs(d), 1e-5), p = vQ + d * 1e-3, c = floor(p), tn = (sg * (c - p) + sg * .5 + .5) * inv, sum = vec3(0.); float att = 1., px = length(vQ - vE) / (projectionMatrix[1][1] * uHalf), w2 = px * px * .5, r2 = .026, k = r2 / (r2 + w2), nr = smoothstep(.12, .05, px); vec3 box = max(uDim, 1.);
  for (int i = 0; i < STEPS; i++) { if (any(lessThan(c, vec3(-.5))) || any(greaterThan(c, ceil(uDim) - .5))) break; vec3 h = h33(c + 7.), m = c + .5 + (h - .5) * .34, e = m - vE; float t = dot(e, d), q = max(dot(e, e) - t * t, 0.); float isNew = step(uOld.x - .01, c.x) + step(uOld.y - .01, c.y) + step(uOld.z - .01, c.z), tw = mix(.72, .035 + 5.2 * pow(h.x, 14.), smoothstep(3., 24., uDim.y)) * (1. + .35 * sin(uT * (.8 + 1.7 * h.y) + h.z * 40.)) * mix(1., .22 + 1.35 * smoothstep(-.5, 1., sin(dot(c, vec3(.050, .031, .043)) - uT * .55)), smoothstep(12., 40., uDim.y));   // (a slow wave of light goes through the large block)
    sum += (any(greaterThan(c + .5, uDim)) ? 0. : 1.) * mix(vec3(1., .50, .12), vec3(1., .80, .46), h.y) * tw * att * (1. + .9 * min(isNew, 1.)) * k * mix(exp(-q / (r2 + w2)) * 1.9 + .05 * pow(max(0., 1. - q * 9.), 2.), smoothstep(.036, .036 - .4 * px, q) * (.35 + 1.1 * sqrt(max(0., 1. - q / .036))) + .10 * exp(-q / .07), nr);   // (from near by, small round lamps with an edge; from afar, points of light)
    att *= .925; vec3 s = step(tn.xyz, tn.yzx) * step(tn.xyz, tn.zxy); tn += s * inv; c += s * sg; }
  vec3 col = vec3(.0050, .0050, .0085) + sum * uB; gl_FragColor = fin(dusk(mix(col, vec3(.0085, .0115, .0230), vHz), uA), 1.); }`, uB, { defines: { STEPS: LK.hi() ? 26 : 9 } })); blk.frustumCulled = false; G.add(blk); blk.position.set(1.28, -.62, 0); blk.rotation.y = -.72;
  // twenty needles, two to a letter (one above the other), five letters in a row
  const NR = .074, nx = i => .50 + (i % 5) * .19, ny = i => -.02 - .19 * Math.floor(i / 5) - (i > 9 ? .10 : 0), NDG = new THREE.Group(); G.add(NDG); const rg = FORGE.make(); rg.use('brass').at(0, 0, 0, Math.PI / 2, 0, 0).ring(NR + .004, .0035, 40, .005); rg.at(0, 0, 0).lathe([[1e-5, -NR - .024], [.022, -NR - .024], [.022, -NR - .018], [.006, -NR - .012], [.006, -NR - .002], [1e-5, -NR]], 20); const rings = FORGE.mesh(set, rg, { copies: 20, parent: NDG, name: 'rings' }), nn = FORGE.make(); nn.use('blue').extrude([[-.0035, -.028], [.0035, -.028], [.002, .034], [.0085, .032], [0, NR - .007], [-.0085, .032], [-.002, .034]], [], .003, .0008); nn.use('brass').at(0, 0, 0, Math.PI / 2, 0, 0).lathe([[1e-5, -.005], [.006, -.005], [.006, .005], [1e-5, .005]], 14); const nds = FORGE.mesh(set, nn, { copies: 20, parent: NDG, name: 'needles' });
  { const g = new THREE.InstancedBufferGeometry(), s = new THREE.SphereGeometry(NR, 24, 16), n = s.attributes.position.count; g.setIndex(s.index); g.setAttribute('position', s.attributes.position); g.setAttribute('normal', s.attributes.normal); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); g.setAttribute('aUv', s.attributes.uv); const A = new Float32Array(80), Q = new Float32Array(80); for (let i = 0; i < 20; i++) { A.set([nx(i), ny(i), .55, 1], 4 * i); Q.set([0, 0, 0, 1], 4 * i); } g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(Q, 4)); g.instanceCount = 20; FORGE.glass(set, g, { parent: NDG, many: true }); }
  const zq = new Q4(); set.uHz.value.set(4, .2, .4, 0);
  const pairP = new V3(), ends = Array.from({ length: NS }, () => [0, 0]);
  return Object.assign(set, { pairAt: [-.05, -.62 + U * 1.05, 0], combos: n => Math.pow(4, n),
    params: { stem_a: 0, stem_step: 0, stem_n: 0, stem_nd: 0, stem_hair: 1, stem_turn: 0 },
    update(S, t) {
      const st = clamp(S.stem_step, 0, 2), br = sm(st) * (1 - sm(st - 1)), wob = br * (.6 * Math.sin(t * 1.3) + .4 * Math.sin(t * 2.1 + 1)), one = sm(st * 1.6), two = sm((st - 1) * 1.6); H.rotation.y = -.70 + S.stem_turn + .10 * Math.sin(t * .17); H.visible = S.stem_hair > .01; H.scale.setScalar(Math.max(.001, sm(S.stem_hair)));
      // the frames up the helix; at the broken pair it bends and sways
      F[0][0].copy(k0); F[0][1].set(0, .12, 0); for (let k = 1; k < NS; k++) { const [q0, p0] = F[k - 1], [q1, p1] = F[k]; p1.copy(dv).applyQuaternion(q0).add(p0); q1.copy(q0).multiply(R); if (k === PK || k === PK + 1) { q.setFromAxisAngle(X, (.17 * br + .05 * wob) * (k === PK ? 1 : .8)); q1.multiply(q); } }
      let i = 0; for (let k = 0; k < NS; k++) { const [f, o] = F[k], me = k === PK, op = me ? br : (k === PK - 1 || k === PK + 1 ? .12 * br : 0);
        for (let s = 0; s < 2; s++) { q.copy(f); if (s) q.multiply(FL); zq.setFromAxisAngle(Z, -.42 * op - .10 * op * Math.sin(t * 1.9 + s * 2)); q.multiply(zq); zq.setFromAxisAngle(X, .22 * op * Math.sin(t * 1.1 + s)); q.multiply(zq); p.set(.05 * op, .16 * op, 0).applyQuaternion(q).add(o); const l = id(s ? bot[k] : top[k]); if (!me) nuc.put(i++, 4 + l, p.x, p.y, p.z, q, 1, 0, 0, .5, 1); else { const c = s ? two : one, nw = s ? NEWB : NEWA; nuc.put(i++, 4 + l, p.x, p.y, p.z, q, 1 - sm(c * 2 - .3), .5 * op, 0, .5, 1); nuc.put(i++, 4 + nw, p.x, p.y, p.z, q, sm(c * 2 - .7), .5 * op, .75 * c * Math.exp(-3 * Math.max(0, (s ? st - 1 : st) - .62)) * (s ? 1 : 1), .5, 1); if (!s) pairP.copy(o); }
          const kd = me && (s ? st > 1.32 : st > .32) ? (s ? NEWB : NEWA) : l; (s ? m1 : m0).copy(CB[kd]).applyQuaternion(q).add(p); const c = s ? m1 : m0; names.put(2 * k + s, kd, c.x * U, c.y * U, c.z * U, 1); if (s) ends[k][1] = kd; else ends[k][0] = kd; }
        const nb = many(ends[k][0], ends[k][1]); for (let b = 0; b < 3; b++) { const j = 4 * (3 * k + b), small = ends[k][0] === 1 || ends[k][0] === 3; v.set(BX[b], small ? .092 : -.092, 0).applyQuaternion(f).add(o); bb[j] = v.x * U; bb[j + 1] = v.y * U; bb[j + 2] = v.z * U; bb[j + 3] = b < nb ? .042 * U * (1 - sm(op * 3)) : 0; } }
      bonds.geometry.attributes.aBall.needsUpdate = true;
      { const [f, o] = F[NS - 1]; for (let k = 0; k < 4; k++) { nuc.put(i++, 8 + k, o.x, o.y, o.z, f, 1, 0, 0, .5, 1); v.copy(LP[k]).applyQuaternion(f).add(o); names.put(2 * NS + k, k < 2 ? 3 : k === 2 ? 1 : 2, v.x * U, v.y * U, v.z * U, 1); } } nuc.done(); names.done();
      sp.put(0, pairP.x * U, pairP.y * U, pairP.z * U + .1, .22 * br, 1.1); sp.put(1, pairP.x * U, pairP.y * U, pairP.z * U + .15, 1.2 * (Math.exp(-Math.pow((st - .45) * 9, 2)) + Math.exp(-Math.pow((st - 1.45) * 9, 2))), 1.0); sp.put(2, pairP.x * U, pairP.y * U, pairP.z * U + .1, .20 * two * (1 - sm(st - 1.75) * .8), 1.2); sp.done();
      // the block: between two counts it grows by the next doubling
      const n = clamp(S.stem_n, 0, 10), nd = sm(S.stem_nd); blk.visible = n > .02 && nd < .995; if (blk.visible) { const a = dims(Math.floor(n)), b = dims(Math.min(10, Math.floor(n) + 1)), f = sm(n - Math.floor(n)); uB.uDim.value.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); uB.uOld.value.set(a[0], a[1], a[2]); if (f < .001) uB.uOld.value.set(1e6, 1e6, 1e6); uB.uB.value = sm(n * 3) * (1 - .95 * nd); }
      NDG.visible = nd > .01; NDG.position.y = -.10 * (1 - nd); NDG.scale.setScalar(Math.max(.001, .6 + .4 * nd)); if (nd > .01) { for (let k = 0; k < 20; k++) { const e = sm(nd * 2.4 - k * .06); q.identity(); rings.put(k, nx(k), ny(k), .55, q, Math.max(.001, e)); q.setFromAxisAngle(Z, Math.PI * (.5 + .42 * Math.sin(t * (.4 + .05 * k) + k * 1.9))); nds.put(k, nx(k), ny(k), .55, q, Math.max(.001, e)); } rings.done(); nds.done(); }
    },
    anchors: { pair: [.44, -.62 + U * 1.05, .2], block: [1.28, 1.05, 0], block2: [1.28, -.565, 0], needles: [.88, .18, .55], loop: [-.05, .62, 0] },
    cam: { default: [-10, 8, 2.75, -.05, -.16, 0], pair: [-12, 8, 2.3, .10, -.18, 0], count: [-8, 10, 4.9, .92, .20, 0], small: [-14, 18, .22, 1.27, -.597, 0], mid: [-14, 18, .62, 1.26, -.55, 0], needles: [-4, 8, 3.1, .74, -.22, .2], all: [-6, 9, 3.7, .42, -.14, 0] },
    controls: [{ key: 'step', label: 'The pair', options: [['0', 'Whole'], ['1', 'One changed'], ['2', 'Both changed']] }, { key: 'n', label: 'Letters linked', options: [['0', 'None'], ['1', '1'], ['2', '2'], ['3', '3'], ['5', '5'], ['10', '10'], ['q', '10, in needles']] }],
    explore(c) { return { stem_step: +c.step, stem_n: c.n === 'q' ? 10 : +c.n, stem_nd: c.n === 'q' ? 1 : 0, stem_hair: 1 }; },
  });
};
SETS.stem.prep = () => LK.need('atoms');

// The authors' test. Three species that are alive now, each with its own little stem (the poster's example letters); where their lines meet stood the ancestor nobody can look at. Three beds,
// one for each way of rebuilding it, with 2,000 rebuilt ancestors each: every one a small stem of six pairs, in its own letters; one whose six pairs all hold is lit. How many are whole are the
// poster's shares (MMATH.crowd: exactly that many; which letters the broken ones carry is drawn from the story's own stand-in model).
//   fields_tree 0 to 1: the three species and the lines down to the ancestor; fields_f1 to fields_f3 0 to 1: a bed grows from its middle; fields_lit 0 to 1: the whole ones light up;
//   fields_sort 0 to 3: bed after bed, the whole ones gather in the middle, so that the lit part of the bed is their share of it
SETS.fields = function (K) {
  const { clamp } = K, set = K.newSet('fields'), G = new THREE.Group(), T = MUT_DATA.test, N = T.n, HI = LK.hi(), PI = Math.PI, V3 = THREE.Vector3, Q4 = THREE.Quaternion, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); set.group.add(G);
  const R = .60, H = .088, FY = -.62, WAYS = [['indep', -1.36, .10], ['exact', 0, .42], ['coupled', 1.36, .10]], id = c => 'ACGT'.indexOf(c), num = s => [...s].map(id);
  // ------------------------------------------------------------------------------------------------- one small stem --
  const r0 = .115, RT = .036, hk = k => .07 + .66 * k / 5, tw = k => k * 32.7 * PI / 180, OFF = 2.65;
  const path = u => { const top = .74, a = top / (2 * top + .35), v = new V3(); let k; if (u < a) { k = u / a * 5.6 - .5; v.set(r0 * Math.cos(tw(k)), hk(k), r0 * Math.sin(tw(k))); } else if (u > 1 - a) { k = (1 - u) / a * 5.6 - .5; v.set(r0 * Math.cos(tw(k) + OFF), hk(k), r0 * Math.sin(tw(k) + OFF)); } else { const s = (u - a) / (1 - 2 * a), A = tw(5.1) + OFF * s; k = 5.2; v.set(r0 * 1.12 * Math.cos(A) * (1 - .2 * Math.sin(s * PI)), hk(5.1) + .155 * Math.sin(s * PI), r0 * 1.12 * Math.sin(A) * (1 - .2 * Math.sin(s * PI))); } v.k = k; return v; };
  // (every part is a strip that turns to face the eye and is shaded as the round rod it stands for: position on the rod's line, normal the line's direction, aS which edge and how thick)
  const stem = (seg, two) => { const P = [], D = [], AK = [], AS = [], I = [], rod = (p, d, w, k) => { for (const s of [-1, 1]) { P.push(p.x, p.y, p.z); D.push(d.x, d.y, d.z); AK.push(...k); AS.push(s, w); } }, quad = o => I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
    for (let i = 0; i <= seg; i++) { const u = i / seg, p = path(u), d = path(Math.min(1, u + .01)).sub(path(Math.max(0, u - .01))).normalize(); if (i) quad(P.length / 3 - 2); rod(p, d, RT, [-1, clamp(p.k, 0, 5), u < .5 ? 0 : 1]); }
    for (let k = 0; k < 6; k++) { const a = new V3(Math.cos(tw(k)) * r0, hk(k), Math.sin(tw(k)) * r0), b = new V3(Math.cos(tw(k) + OFF) * r0, hk(k), Math.sin(tw(k) + OFF) * r0), m = a.clone().add(b).multiplyScalar(.5), d = b.clone().sub(a).normalize(); for (const [p, q, s] of two ? [[a, m, 0], [m, b, 1]] : [[a, b, 0]]) { quad(P.length / 3); rod(p, d, .034, [k, k, s]); rod(q, d, .034, [k, k, s]); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(AK, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(AS, 2)); g.setIndex(I); return g; };
  const whole = stem(HI ? 26 : 12, true), broke = HI ? whole : stem(9, false);   // (in a headset the broken ones, dark and by the thousand, are drawn plainer)
  const VS = `attribute vec3 aK; attribute vec2 aS; attribute vec4 iP, iL; attribute vec2 iM; uniform vec3 uKey; uniform float uSort, uH, uGo, uLitUp, uT; uniform vec3 uLet[4]; varying vec3 vN, vP, vK, vY, vC; varying vec4 vG; varying float vX; ${LK.GLSL.HAZE}
void main() { float good = iL.z, k = aK.y, st = floor(k + .5), w3 = st < 2.5 ? iL.x : iL.y, s = floor(mod(w3 / pow(16., mod(st, 3.)), 16.) + .001), a = floor(s / 4.), b = s - 4. * a, wob = (a + b > 2.5 && a + b < 3.5) || (min(a, b) > 1.5 && a + b > 4.5 && a + b < 5.5 && a != b) ? 0. : 1.;   // (a pair holds: A-T, C-G, G-T)
  vec3 p = position, n = normal; float ap = wob * exp(-pow((k - st) * 1.6, 2.)); p.xz *= 1. + .55 * ap; if (aK.x > -.5 && wob > .5) { p.xz *= 1.12; p.y -= .03; }
  float grow = clamp((uGo * 1.35 - iP.w) / .35, 0., 1.); grow = grow * grow * (3. - 2. * grow); float lean = (1. - good) * (.16 + .5 * fract(iL.w * 7.3)) + .035 * sin(uT * .7 + iL.w * 40.), cl = cos(lean * p.y * p.y * 1.6), sl = sin(lean * p.y * p.y * 1.6), la = iL.w * 61.; vec2 ld = vec2(cos(la), sin(la)); float along = dot(p.xz, ld); p.xz += ld * (along * (cl - 1.) + p.y * sl); p.y = p.y * cl - along * sl * .6;
  float c = cos(iP.z), q = sin(iP.z); p.xz = mat2(c, q, -q, c) * p.xz; n.xz = mat2(c, q, -q, c) * n.xz; float go = clamp(uSort * 1.6 - .6 * fract(iL.w * 13.7), 0., 1.); go = go * go * (3. - 2. * go); vec2 at = mix(iP.xy, iM, go); vec4 mv = modelViewMatrix * vec4(vec3(at.x, .05 * sin(go * 3.14159) * good, at.y) + p * uH * grow, 1.); haze(mv); vec3 T = normalMatrix * n, S = cross(T, mv.xyz); S = normalize(S + vec3(1e-5, 0., 0.)); mv.xyz += S * (aS.x * aS.y * uH * grow * length(modelViewMatrix[0].xyz)); vX = aS.x; gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = S; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
  float L = aK.z < .5 ? a : b; vC = aK.x < -.5 ? mix(vec3(.022, .026, .042), vec3(.92, .43, .075), good * uLitUp) : uLet[int(L + .5)] * mix(.10, 1., good); vG = vec4(good * uLitUp * (aK.x < -.5 ? 1. : .8), .22 + .78 * smoothstep(-.05, .75, position.y), grow, 1.); }`;
  const FS = `uniform float uA; varying vec3 vN, vP, vK, vY, vC; varying vec4 vG; varying float vX; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), S = normalize(vN), N = S * vX + normalize(V - S * dot(V, S)) * sqrt(max(0., 1. - vX * vX)); float nv = clamp(dot(N, V), 0., 1.); vec3 c = lit(vC, N, V, vK, vY, vG.y, vG.y * .4, vG.y, .0, .25) * mix(.62, .72, vG.x) + vC * vG.x * (.05 + .62 * vG.y * vG.y) * nv * nv; c = min(c, vec3(.16 + 4. * vG.x)); gl_FragColor = fin(dusk(veil(c), uA), 1.); }`;
  const LET = { value: ATOM.LCOL.map(c => LK.V3(LK.rgb(c))) }, gos = [], crowd = WAYS.map(([w]) => MMATH.crowd(w, T.intact[w], N, 3)), beds = new THREE.Group(); G.add(beds);
  WAYS.forEach(([w, x, z], f) => { const c = crowd[f], rnd = K.rng(31 + f), A = [[], []], B = [[], []], M = [[], []], nG = c.good.reduce((a, b) => a + b, 0), got = [nG, 0], u = { uSort: { value: 0 }, uH: { value: H }, uGo: { value: 0 }, uLitUp: { value: 0 }, uLet: LET }, ms = [];
    for (let i = 0; i < N; i++) { const r = Math.sqrt((i + .5) / N), a = i * 2.399963, q = HI || c.good[i] ? 1 : 0; { const j = got[c.good[i]]++, r2 = Math.sqrt((j + .5) / N), a2 = j * 2.399963; M[q].push(x + R * r2 * Math.cos(a2), z + R * r2 * Math.sin(a2)); } A[q].push(x + R * r * Math.cos(a), z + R * r * Math.sin(a), rnd() * 6.283, r); let lo = 0, hi = 0; for (let k = 0; k < 6; k++) { const s = c.samples[i * 6 + k]; if (k < 3) lo += s * Math.pow(16, k); else hi += s * Math.pow(16, k - 3); } B[q].push(lo, hi, c.good[i], rnd()); }
    for (let q = 0; q < 2; q++) { const n = A[q].length / 4; if (!n) continue; const g = new THREE.InstancedBufferGeometry(), b = q ? whole : broke; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(b.index); g.instanceCount = n;
      g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(A[q]), 4)); g.setAttribute('iL', new THREE.InstancedBufferAttribute(new Float32Array(B[q]), 4)); g.setAttribute('iM', new THREE.InstancedBufferAttribute(new Float32Array(M[q]), 2)); const m = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, VS, FS, u, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} })); m.frustumCulled = false; m.position.y = FY; m.name = 'bed ' + w + (q ? '' : ', the broken ones'); beds.add(m); ms.push(m); }
    gos.push({ ms, u }); });
  // the beds themselves: shallow dishes of dark slate with a rim of brass
  const D = FORGE.make(); for (const [, x, z] of WAYS) { D.use('ink').at(x, FY, z).lathe([[R + .022, .001], [1e-5, .001]], 96); D.use('brass').at(x, FY, z).lathe([[R + .022, .001], [R + .024, .010], [R + .030, .014], [R + .038, .010], [R + .040, -.004], [R + .034, -.030], [R + .010, -.044], [1e-5, -.046]], 112); } const dish = FORGE.mesh(set, D, { parent: beds, name: 'dishes' });
  // ------------------------------------------------------------------------------- the three species and their ancestor --
  const U = .118, SP = [['s1', -1.02, .62], ['s2', -.12, .74], ['s3', 1.02, .62]], ROOT = new V3(.10, -.18, -.62), pct = LK.words(set, { h: .19, list: [...WAYS.map(([w, x, z]) => [[...(Math.round(100 * T.intact[w]) + ' %')].map(c => [c, '#ffc56b']), [x, FY + .42, z - .30]]), [[['?', '#ffd27a']], [.10, -.12, -.40]]] }, G), FORK = new V3(-.36, .26, -.62), ZT = -.62, nuc = ATOM.nuc(set, 4 * 16, { nm: U, parent: G, live: true, old: '#66718c', fresh: '#8d97ad' }), sq = new Q4(), yv = new V3(0, 1, 0), open = SP.map(([k]) => Array.from({ length: 6 }, (_, i) => (T.species[k].broken.includes(i + 1) ? 1 : 0))), letters = SP.map(([k]) => [num(T.species[k].top), num(T.species[k].bottom)]), tr = [num(T.truth.top), num(T.truth.bottom)], topen = Array.from({ length: 6 }, (_, i) => (T.truth.broken.includes(i + 1) ? 1 : 0));
  const LB = FORGE.make().use('brass'), limb = (a, b, w) => { const c1 = new V3(a.x, a.y + (b.y - a.y) * .55, a.z), c2 = new V3(b.x, b.y - (b.y - a.y) * .55, b.z); LB.tube(new LK.Bez(a, c1, c2, b), w, 48, 12); }; const foot = SP.map(([, x, y]) => new V3(x, y - .03, ZT)); limb(ROOT, FORK, .014); limb(FORK, foot[0], .015); limb(FORK, foot[1], .015); limb(ROOT, foot[2], .015);
  const lines = FORGE.mesh(set, LB, { parent: G, name: 'lines' }).m, gl = LK.glows(set, { n: 5, size: 1, col: '#ffd27a', min: 2, core: .5, parent: G }); set.uHz.value.set(4.4, .2, .45, 0);
  const how = open.map(o => ({ open: o, size: 1 })), whoO = { open: topen, size: 1, grey: 1, dim: .35 }, parO = ['fields_f1', 'fields_f2', 'fields_f3'];
  return Object.assign(set, { beds: WAYS.map(w => [w[1], FY + .03, w[2]]), R, crowd,
    params: { fields_a: 0, fields_tree: 1, fields_f1: 1, fields_f2: 1, fields_f3: 1, fields_lit: 1, fields_sort: 0, fields_true: 0 },
    update(S, t) {
      const e = sm(S.fields_tree), v = sm(S.fields_true); lines.visible = nuc.m.visible = e > .005; lines.userData.u.uShine.value = e;
      let i = 0; for (let k = 0; k < 3; k++) { sq.setFromAxisAngle(yv, .5 * k + .25 * Math.sin(t * .23 + k * 2)); i = ATOM.hair(nuc, i, letters[k][0], letters[k][1], SP[k][1] / U, SP[k][2] / U, ZT / U, sq, (how[k].size = sm(e * 1.6 - k * .2), how[k])); } sq.setFromAxisAngle(yv, 2.2 + .25 * Math.sin(t * .2)); ATOM.hair(nuc, i, tr[0], tr[1], ROOT.x / U, ROOT.y / U - 2.9, ROOT.z / U, sq, (whoO.size = sm(e * 1.6 - .5), whoO.grey = 1 - v, whoO.dim = .35 + .65 * v, whoO)); nuc.done();
      for (let f = 0; f < 3; f++) { const go = clamp(S[parO[f]], 0, 1), u = gos[f].u; u.uGo.value = go; u.uLitUp.value = sm(S.fields_lit); u.uSort.value = clamp(S.fields_sort - f, 0, 1); pct.on(f, sm(go * 3 - 2) * sm(S.fields_lit)); if (!f) dish.m.visible = S.fields_f1 > .002; for (const m of gos[f].ms) m.visible = go > .002; gl.put(f, WAYS[f][1], FY + .10, WAYS[f][2], T.intact[WAYS[f][0]] * .30 * sm(S.fields_lit) * go, 2.0); } gl.put(3, ROOT.x, ROOT.y - .16, ROOT.z, .26 * e * (1 - v * .4), .9); gl.put(4, 0, 0, 0, 0); gl.done(); pct.on(3, e * (1 - v)); pct.done();
    },
    anchors: { f1: [WAYS[0][1], FY - .06, WAYS[0][2] + .72], f2: [WAYS[1][1], FY - .06, WAYS[1][2] + .72], f3: [WAYS[2][1], FY - .06, WAYS[2][2] + .72], s1: [SP[0][1], SP[0][2] + .40, ZT], s2: [SP[1][1], SP[1][2] + .40, ZT], s3: [SP[2][1], SP[2][2] + .40, ZT], root: [ROOT.x + .26, ROOT.y - .10, ROOT.z] },
    cam: { default: [-12, 24, 6.4, -.10, -.02, 0], species: [-14, 6, 4.3, -.10, .38, -.6], f1: [-20, 32, 2.3, -1.38, -.42, .06], f2: [-6, 32, 2.3, -.02, -.42, .38], f3: [14, 32, 2.3, 1.34, -.42, .06], near: [10, 16, .52, 1.30, -.57, .42], over: [-6, 36, 7.1, -.12, -.42, .1] },
    controls: [{ key: 'lit', label: 'Whole folds', options: [['1', 'Lit'], ['0', 'As they are']] }, { key: 'sort', label: 'They stand', options: [['0', 'As they came'], ['3', 'Sorted']] }],
    explore(c) { return { fields_tree: 1, fields_f1: 1, fields_f2: 1, fields_f3: 1, fields_lit: c.lit === '0' ? 0 : 1, fields_sort: +c.sort, fields_true: 0 }; },
  });
};
SETS.fields.prep = () => LK.need('atoms');

// Your own text: it lies on 46 threads, one of each kind from your mother and one from your father, drawn here as long as they are (the reference human genome's lengths, GRCh38, in million
// letters: 1 to 22 and X) and wound up into coils that stand in two rings. Seventy lights are letters that neither of your parents has; where they lie is drawn by lot, four in five of them on the
// father's threads (Jónsson and others, Nature 2017: some 70 a child, 80.4 % of them from the father).
//   you_new 0 to 1: the lights come on, one after the other
SETS.you = function (K) {
  const { clamp } = K, set = K.newSet('you'), G = new THREE.Group(), V3 = THREE.Vector3, HI = LK.hi(), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); set.group.add(G);
  const LEN = [248, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51, 156], ORD = LEN.map((l, i) => i).sort((a, b) => LEN[b] - LEN[a]), FY = -.62, N = 70, rnd = K.rng(70), HS = 1.28 / 248, CR = .052, PITCH = .030, TR = .0105;
  class Coil extends THREE.Curve { constructor(x, z, h, a0, ln) { super(); Object.assign(this, { x, z, h, a0, ln }); } getPoint(t, o = new V3()) { const a = this.a0 + t * this.h / PITCH * Math.PI * 2, r = CR * (1 + .10 * Math.sin(t * 7 + this.a0)) * Math.min(1, .35 + 9 * Math.min(t, 1 - t)); return o.set(this.x + r * Math.cos(a) + .018 * Math.sin(t * 5 + this.a0 * 3) * this.h, FY + .02 + t * this.h, this.z + r * Math.sin(a) + .018 * Math.cos(t * 4 + this.a0) * this.h); } }
  // two rings: the mother's threads inside, the father's outside, the long ones at the back so that every one can be seen
  const place = (k, out) => { const side = k % 2 ? 1 : -1, s = Math.ceil(k / 2) / 11.5, a = side * s * Math.PI * .93, R = out ? 1.50 : 1.02; return [R * Math.sin(a), -R * Math.cos(a)]; }, coils = [];
  for (const out of [0, 1]) ORD.forEach((n, k) => { const l = LEN[n], [x, z] = place(k, out); coils.push(new Coil(x, z, l * HS, k * 1.7 + out, l)); coils[coils.length - 1].name = n < 22 ? String(n + 1) : 'X'; coils[coils.length - 1].fresh = 0; });
  for (const out of [0, 1]) { const H = FORGE.make().use('enamel'); coils.slice(23 * out, 23 * out + 23).forEach(c => { const turns = c.h / PITCH; c.arcLengthDivisions = Math.ceil(turns * 12); H.tube(c, TR, Math.ceil(turns * (HI ? 18 : 9)), HI ? 8 : 5); }); const m = FORGE.mesh(set, H, { parent: G, name: out ? 'father' : 'mother' }), c = LK.rgb(out ? '#4a78c2' : '#c07a58'); m.u.uMa.value[4].set(c[0], c[1], c[2], .93); }
  { const D = FORGE.make(); D.use('ink').at(0, FY, 0).lathe([[1.80, .001], [1e-5, .001]], 120); D.use('brass').at(0, FY, 0).lathe([[1.80, .001], [1.802, .012], [1.810, .016], [1.822, .012], [1.826, -.004], [1.815, -.036], [1.78, -.05], [1e-5, -.052]], 160); const m = FORGE.mesh(set, D, { parent: G, name: 'floor' }); m.u.uMa.value[6].set(.004, .005, .008, .6); }
  // the seventy
  const sum = LEN.reduce((a, b) => a + b, 0), spots = []; for (let i = 0; i < N; i++) { const out = i < Math.round(N * .8) ? 1 : 0; let v = rnd() * sum, k = 0; while (v > LEN[ORD[k]]) v -= LEN[ORD[k++]]; const c = coils[23 * out + k], p = c.getPoint(.04 + .92 * v / c.ln); c.fresh++; spots.push({ p, o: rnd(), a: Math.atan2(p.z - c.z, p.x - c.x) }); }
  const ball = new Float32Array(4 * N), tint = new Uint8Array(4 * N), beads = LK.balls(set, { ball, tint, light: new Uint8Array(2 * N).fill(255), glow: 1.2 }), gl = LK.glows(set, { n: N, size: .26, col: '#ffd27a', min: 2, core: .6, parent: G, pull: .06 }); G.add(beads); spots.forEach((s, i) => { ball.set([s.p.x, s.p.y, s.p.z, 0], 4 * i); tint.set([255, 226, 160, 0], 4 * i); });
  set.uHz.value.set(4.2, .2, .5, 0);
  // which thread a ray (in the set's own space) meets first: each stands upright, as a post
  const threadAt = (O, D) => { let best = -1, near = 1e9; coils.forEach((c, i) => { const a = D.x * D.x + D.z * D.z, u = ((c.x - O.x) * D.x + (c.z - O.z) * D.z) / Math.max(1e-6, a), x = O.x + D.x * u - c.x, z = O.z + D.z * u - c.z, y = O.y + D.y * u - FY; if (u > 0 && u < near && x * x + z * z < .0058 && y > 0 && y < c.h + .04) { near = u; best = i; } }); return best; };
  return Object.assign(set, { count: N, threads: coils.length, threadAt, thread: i => coils[i], topOf: i => [coils[i].x, FY + coils[i].h + .05, coils[i].z],
    params: { you_a: 0, you_new: 1, you_turn: 0 },
    lens: .4,   // (forty-six threads, near and far, and every one is counted: a small stop)
    update(S, t) {
      G.rotation.y = S.you_turn; const e = clamp(S.you_new, 0, 1); for (let i = 0; i < N; i++) { const s = spots[i], a = (e * 1.12 - s.o) / .12, v = sm(a); ball[4 * i + 3] = .021 * v; gl.put(i, s.p.x, s.p.y, s.p.z, v * (.42 + .12 * Math.sin(t * 1.3 + i * 2.4)) + (a > 0 && e < 1 ? 1.2 * Math.exp(-a * 2) : 0), 1); }
      beads.geometry.attributes.aBall.needsUpdate = true; gl.done();
    },
    anchors: { top: [0, 1.05, -1.2], new: spots.filter(s => s.p.z > .3).sort((a, b) => b.p.y - a.p.y)[0].p.toArray() },
    cam: { default: [-14, 20, 5.3, -.10, -.06, 0], near: [-46, 26, 4.5, .05, -.16, 0] },
    controls: [{ key: 'new', label: 'The new letters', options: [['1', 'Lit'], ['0', 'Dark']] }],
    explore(c) { return { you_new: c.new === '0' ? 0 : 1 }; },
  });
};

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The copy","a":0,"b":30.8},{"key":"slip","name":"One wrong letter","a":30.8,"b":60.3},{"key":"tree","name":"The family tree","a":60.3,"b":101.1},{"key":"rule","name":"The rule","a":101.1,"b":136.6},{"key":"needles","name":"Two needles","a":136.6,"b":174},{"key":"machine","name":"The machine","a":174,"b":208.8},{"key":"pairs","name":"Letters in pairs","a":208.8,"b":252.3},{"key":"test","name":"The test","a":252.3,"b":289.1},{"key":"end","name":"You","a":289.1,"b":334.4}],"start":{"copy_n":2,"copy_fix":0,"copy_mark":1,"copy_calm":0,"copy_live":0,"copy_open":0,"copy_want":0,"copy_abc":0,"tree_grow":0.02,"tree_mark":0,"tree_path":0,"tree_words":0,"tree_abc":0,"tree_mach":0,"tree_run":0,"rule_kin":1,"rule_flow":0,"rule_net":0,"rule_t":0,"rule_all":0,"needles_a1":0,"needles_a2":0,"needles_n":0,"needles_tubes":0,"machine_t":0,"machine_b1":0,"machine_b0":0,"machine_run":0,"machine_show":0,"stem_step":0,"stem_n":0,"stem_nd":0,"fields_tree":0,"fields_f1":0,"fields_f2":0,"fields_f3":0,"fields_lit":0,"fields_sort":0,"fields_true":0,"you_new":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"copy","view":"wide","spin":-10},{"t":0.1,"on":"copy","what":"show","dur":2.6},{"t":0.5,"on":"panel","what":"line","line":"title.h"},{"t":0.8,"on":"copy_n","what":"ramp","dur":8.915,"from":2,"to":10},{"t":1.4,"on":"sound","what":"cue","name":"grow","set":"copy","at":"site","opt":{"dur":2.6,"gain":0.7},"note":"the copying machine comes out of the dark"},{"t":2.4,"on":"panel","what":"line","line":"title.a"},{"t":9.47,"on":"camera","what":"cam","set":"copy","view":"default","spin":-14},{"t":9.52,"on":"copy_n","what":"ramp","dur":4.2,"from":10,"to":20},{"t":9.52,"on":"copy_open","what":"ramp","dur":2.6,"from":0,"to":1},{"t":9.72,"on":"panel","what":"line","line":"title.b"},{"t":12.52,"on":"copy_abc","what":"ramp","dur":1,"from":0,"to":1},{"t":13.92,"on":"camera","what":"cam","set":"copy","view":"pairs","spin":-14},{"t":14.77,"on":"sound","what":"cue","name":"step","set":"copy","at":"pA","opt":{"gain":0.5},"note":"orange and pink"},{"t":16.83,"on":"sound","what":"cue","name":"step","set":"copy","at":"pC","opt":{"gain":0.5,"pitch":1.2},"note":"blue and yellow"},{"t":19.38,"on":"copy_abc","what":"ramp","dur":1,"from":1,"to":0},{"t":19.58,"on":"panel","what":"line","line":"title.c"},{"t":19.68,"on":"camera","what":"cam","set":"copy","view":"pairs","spin":-12,"ease":"spin"},{"t":19.78,"on":"copy_open","what":"ramp","dur":2.2,"from":1,"to":0},{"t":19.98,"on":"copy_n","what":"ramp","dur":10.525,"from":20,"to":28},{"t":24.28,"on":"camera","what":"cam","set":"copy","view":"default","spin":-6},{"t":24.92,"on":"sound","what":"cue","name":"ratchet","set":"copy","at":"site","opt":{"dur":3,"gain":0.4},"note":"letter after letter"},{"t":26.38,"on":"labels","what":"label","set":"copy","at":"ring","html":"<b>{lbl.ring}</b>","dur":3.517},{"t":28.83,"on":"camera","what":"cam","set":"copy","view":"ring","spin":-14},{"t":31.2,"on":"camera","what":"cam","set":"copy","view":"ring","spin":-12.3,"ease":"spin"},{"t":31.3,"on":"panel","what":"line","line":"slip.h"},{"t":31.4,"on":"copy_open","what":"ramp","dur":2.4,"from":0,"to":1},{"t":31.6,"on":"copy_calm","what":"ramp","dur":2.4,"from":0,"to":0.8},{"t":32,"on":"copy_n","what":"ramp","dur":2,"from":28,"to":29},{"t":32.2,"on":"panel","what":"line","line":"slip.a"},{"t":33,"on":"copy_abc","what":"ramp","dur":1,"from":0,"to":1},{"t":34.8,"on":"camera","what":"cam","set":"copy","view":"site","spin":-14},{"t":35.66,"on":"copy_want","what":"ramp","dur":0.6,"from":0,"to":1},{"t":35.73,"on":"sound","what":"cue","name":"step","set":"copy","at":"site","opt":{"gain":0.4},"note":"an orange one belongs here"},{"t":35.88,"on":"labels","what":"label","set":"copy","at":"want","html":"<b>{lbl.want}</b>","dur":1.767},{"t":37.5,"on":"copy_n","what":"ramp","dur":1.914,"from":29,"to":29.5},{"t":39.27,"on":"sound","what":"cue","name":"knock","set":"copy","at":"site","opt":{"gain":0.5},"note":"the wrong letter goes in"},{"t":39.66,"on":"labels","what":"label","set":"copy","at":"slip0","html":"<b>{lbl.wrong}</b>","dur":2.4},{"t":40.06,"on":"panel","what":"line","line":"slip.b"},{"t":41.06,"on":"copy_open","what":"ramp","dur":2.2,"from":1,"to":2},{"t":41.06,"on":"camera","what":"cam","set":"copy","view":"site","spin":-11.8,"ease":"spin"},{"t":42.16,"on":"copy_fix","what":"ramp","dur":2.426,"from":0,"to":0.36},{"t":42.81,"on":"labels","what":"label","set":"copy","at":"proof","html":"<b>{lbl.proof}</b>","dur":3.397},{"t":43.86,"on":"camera","what":"cam","set":"copy","view":"proof","spin":-2},{"t":44.91,"on":"copy_fix","what":"ramp","dur":1.779,"from":0.36,"to":0.62},{"t":44.99,"on":"sound","what":"cue","name":"snap","set":"copy","at":"proof","opt":{"gain":0.7},"note":"snipped off"},{"t":46.53,"on":"copy_open","what":"ramp","dur":2,"from":2,"to":1},{"t":46.53,"on":"camera","what":"cam","set":"copy","view":"proof","spin":-0.9,"ease":"spin"},{"t":47.02,"on":"copy_fix","what":"ramp","dur":2,"from":0.62,"to":1},{"t":48.65,"on":"panel","what":"line","line":"slip.c"},{"t":48.72,"on":"sound","what":"cue","name":"step","set":"copy","at":"site","opt":{"gain":0.5},"note":"the right one goes in"},{"t":48.73,"on":"camera","what":"cam","set":"copy","view":"site","spin":-2},{"t":49.15,"on":"copy_n","what":"ramp","dur":3.566,"from":29.5,"to":37},{"t":52.61,"on":"copy_n","what":"ramp","dur":0.991,"from":37,"to":37.5},{"t":53.5,"on":"sound","what":"cue","name":"knock","set":"copy","at":"site","opt":{"gain":0.5},"note":"one slips past"},{"t":53.8,"on":"camera","what":"cam","set":"copy","view":"site","spin":0,"ease":"spin"},{"t":54,"on":"copy_n","what":"ramp","dur":2.378,"from":37.5,"to":44},{"t":56.38,"on":"labels","what":"label","set":"copy","at":"stays","html":"<b>{lbl.stays}</b>","dur":3.179},{"t":57.2,"on":"camera","what":"cam","set":"copy","view":"stay","spin":2},{"t":59.88,"on":"copy","what":"hide","dur":0.8},{"t":60.7,"on":"tree_grow","what":"jump","from":0.02,"to":0.17},{"t":60.75,"on":"camera","what":"cam","set":"copy","view":"stay","spin":3.8,"ease":"spin"},{"t":60.78,"on":"camera","what":"cam","set":"tree","view":"fork","spin":-12},{"t":60.8,"on":"panel","what":"line","line":"tree.h"},{"t":60.8,"on":"tree","what":"show","dur":1.4},{"t":62.1,"on":"panel","what":"line","line":"tree.a"},{"t":62.5,"on":"tree_grow","what":"ramp","dur":8.652,"from":0.17,"to":0.32},{"t":65.48,"on":"sound","what":"cue","name":"link","set":"tree","at":"root","opt":{"gain":0.5},"note":"one becomes two"},{"t":70.85,"on":"camera","what":"cam","set":"tree","view":"fork","spin":-2.9,"ease":"spin"},{"t":71.05,"on":"panel","what":"line","line":"tree.b"},{"t":71.4,"on":"tree_grow","what":"ramp","dur":6.997,"from":0.3,"to":1},{"t":71.45,"on":"sound","what":"cue","name":"grow","set":"tree","at":"root","opt":{"dur":5.997272727272726,"gain":0.6},"note":"the tree grows"},{"t":76.35,"on":"camera","what":"cam","set":"tree","view":"default","spin":-10},{"t":77.55,"on":"panel","what":"line","line":"tree.c"},{"t":77.75,"on":"tree_abc","what":"ramp","dur":1.6,"from":0,"to":1},{"t":77.75,"on":"camera","what":"cam","set":"tree","view":"default","spin":-8.3,"ease":"spin"},{"t":78.15,"on":"tree_mark","what":"ramp","dur":2,"from":0,"to":1},{"t":78.35,"on":"sound","what":"cue","name":"spark","set":"tree","at":"swap","opt":{"gain":0.6},"note":"the swapped letters light up"},{"t":79.95,"on":"labels","what":"label","set":"tree","at":"swap","html":"<b>{lbl.swap}</b>","dur":3.07},{"t":82.35,"on":"camera","what":"cam","set":"tree","view":"swap","spin":-10},{"t":83.12,"on":"tree_abc","what":"ramp","dur":1,"from":1,"to":0},{"t":83.12,"on":"camera","what":"cam","set":"tree","view":"swap","spin":-9.3,"ease":"spin"},{"t":83.32,"on":"panel","what":"line","line":"tree.d"},{"t":83.92,"on":"tree_words","what":"ramp","dur":1.8,"from":0,"to":1},{"t":87.06,"on":"labels","what":"label","set":"tree","at":"tip0","html":"<b>{lbl.now}</b>","dur":5.617},{"t":87.06,"on":"labels","what":"label","set":"tree","at":"tip3","html":"<b>{lbl.now}</b>","dur":5.617},{"t":87.25,"on":"tree_path","what":"ramp","dur":1.8,"from":0,"to":1},{"t":87.53,"on":"sound","what":"cue","name":"link","set":"tree","at":"met","opt":{"gain":0.6},"note":"back to where they part"},{"t":87.72,"on":"camera","what":"cam","set":"tree","view":"path","spin":-6},{"t":90.06,"on":"labels","what":"label","set":"tree","at":"met","html":"<b>{lbl.met}</b>","dur":4.008},{"t":93.18,"on":"panel","what":"line","line":"tree.e"},{"t":93.18,"on":"camera","what":"cam","set":"tree","view":"path","spin":-1.1,"ease":"spin"},{"t":93.58,"on":"tree_path","what":"ramp","dur":2.2,"from":1,"to":0},{"t":98.18,"on":"camera","what":"cam","set":"tree","view":"default","spin":2},{"t":100.68,"on":"tree","what":"hide","dur":0.8},{"t":101.55,"on":"camera","what":"cam","set":"tree","view":"default","spin":5.4,"ease":"spin"},{"t":101.58,"on":"camera","what":"cam","set":"rule","view":"kin","spin":-8},{"t":101.6,"on":"panel","what":"line","line":"rule.h"},{"t":101.6,"on":"rule","what":"show","dur":1.4},{"t":102.9,"on":"panel","what":"line","line":"rule.a"},{"t":105.06,"on":"labels","what":"label","set":"rule","at":"big","html":"<b>{lbl.big}</b>","dur":3.958},{"t":106.62,"on":"labels","what":"label","set":"rule","at":"small","html":"<b>{lbl.small}</b>","dur":2.519},{"t":109.2,"on":"rule_kin","what":"ramp","dur":3.2,"from":1,"to":0},{"t":109.2,"on":"camera","what":"cam","set":"rule","view":"kin","spin":-1.9,"ease":"spin"},{"t":109.4,"on":"panel","what":"line","line":"rule.b"},{"t":109.6,"on":"sound","what":"cue","name":"whoosh","set":"rule","at":"home","opt":{"gain":0.5},"note":"the four letters take their corners"},{"t":111.2,"on":"rule_flow","what":"ramp","dur":2,"from":0,"to":1},{"t":111.6,"on":"sound","what":"cue","name":"flutter","set":"rule","at":"home","opt":{"dur":2.5,"gain":0.4},"note":"letters on their way"},{"t":113.8,"on":"camera","what":"cam","set":"rule","view":"flow","spin":-14},{"t":116.71,"on":"panel","what":"line","line":"rule.c"},{"t":116.91,"on":"camera","what":"cam","set":"rule","view":"flow","spin":-8.4,"ease":"spin"},{"t":117.01,"on":"rule_net","what":"ramp","dur":3,"from":0,"to":1},{"t":117.11,"on":"sound","what":"cue","name":"patter","set":"rule","at":"home","opt":{"dur":2.6,"gain":0.6},"note":"every ball a mix"},{"t":119.71,"on":"rule_t","what":"ramp","dur":7.779,"from":0,"to":0.46},{"t":121.91,"on":"camera","what":"cam","set":"rule","view":"path","spin":0},{"t":123.02,"on":"labels","what":"label","set":"rule","at":"A","html":"<b>{lbl.sure}</b>","dur":3.4},{"t":127.39,"on":"panel","what":"line","line":"rule.d"},{"t":127.39,"on":"rule_t","what":"ramp","dur":4.248,"from":0.46,"to":1},{"t":127.59,"on":"camera","what":"cam","set":"rule","view":"path","spin":11.4,"ease":"spin"},{"t":127.99,"on":"rule_all","what":"ramp","dur":4.248,"from":0,"to":1},{"t":132.03,"on":"labels","what":"label","set":"rule","at":"home","html":"<b>{lbl.home}</b>","dur":4.49},{"t":132.18,"on":"sound","what":"cue","name":"link","set":"rule","at":"home","opt":{"gain":0.7},"note":"all four meet"},{"t":132.59,"on":"camera","what":"cam","set":"rule","view":"home","spin":16},{"t":136.18,"on":"rule","what":"hide","dur":0.8},{"t":137.05,"on":"camera","what":"cam","set":"rule","view":"home","spin":25,"ease":"spin"},{"t":137.08,"on":"camera","what":"cam","set":"needles","view":"one","spin":-14},{"t":137.1,"on":"panel","what":"line","line":"needles.h"},{"t":137.1,"on":"needles","what":"show","dur":1.4},{"t":137.8,"on":"sound","what":"cue","name":"clink","set":"needles","at":"n1","opt":{"gain":0.4},"note":"glass"},{"t":138.4,"on":"panel","what":"line","line":"needles.a"},{"t":144.57,"on":"labels","what":"label","set":"needles","at":"n1","html":"<b>{lbl.qubit}</b>","dur":4.045},{"t":147.72,"on":"panel","what":"line","line":"needles.b"},{"t":149.09,"on":"needles_a1","what":"ramp","dur":0.8,"from":0,"to":1},{"t":149.69,"on":"sound","what":"cue","name":"step","set":"needles","at":"n1","opt":{"gain":0.5},"note":"down"},{"t":150.01,"on":"camera","what":"cam","set":"needles","view":"one","spin":-3.7,"ease":"spin"},{"t":150.58,"on":"needles_a1","what":"ramp","dur":0.7,"from":1,"to":0},{"t":150.99,"on":"labels","what":"label","set":"needles","at":"word","html":"<b>{lbl.isA}</b>","dur":0.658},{"t":151.09,"on":"sound","what":"cue","name":"step","set":"needles","at":"word","opt":{"gain":0.4,"pitch":1},"note":"a letter"},{"t":151.26,"on":"needles_a2","what":"ramp","dur":0.7,"from":0,"to":1},{"t":151.68,"on":"labels","what":"label","set":"needles","at":"word","html":"<b>{lbl.isC}</b>","dur":0.658},{"t":151.78,"on":"sound","what":"cue","name":"step","set":"needles","at":"word","opt":{"gain":0.4,"pitch":1.12},"note":"a letter"},{"t":151.95,"on":"needles_a1","what":"ramp","dur":0.7,"from":0,"to":1},{"t":151.95,"on":"needles_a2","what":"ramp","dur":0.7,"from":1,"to":0},{"t":152.37,"on":"labels","what":"label","set":"needles","at":"word","html":"<b>{lbl.isG}</b>","dur":0.658},{"t":152.47,"on":"sound","what":"cue","name":"step","set":"needles","at":"word","opt":{"gain":0.4,"pitch":1.24},"note":"a letter"},{"t":152.7,"on":"needles_a2","what":"ramp","dur":0.7,"from":0,"to":1},{"t":153.01,"on":"camera","what":"cam","set":"needles","view":"close","spin":-4},{"t":153.11,"on":"labels","what":"label","set":"needles","at":"word","html":"<b>{lbl.isT}</b>","dur":1.6},{"t":153.21,"on":"sound","what":"cue","name":"step","set":"needles","at":"word","opt":{"gain":0.4,"pitch":1.3599999999999999},"note":"a letter"},{"t":153.94,"on":"panel","what":"line","line":"needles.c"},{"t":154.44,"on":"needles_a1","what":"ramp","dur":2.2,"from":1,"to":"$lean1"},{"t":154.54,"on":"sound","what":"cue","name":"whoosh","set":"needles","at":"word","opt":{"gain":0.4},"note":"the needles lean"},{"t":154.74,"on":"needles_a2","what":"ramp","dur":2.2,"from":1,"to":"$lean2"},{"t":156.31,"on":"labels","what":"label","set":"needles","at":"word","html":"<b>{lbl.mix}</b>","dur":2.899},{"t":159.31,"on":"camera","what":"cam","set":"needles","view":"close","spin":1,"ease":"spin"},{"t":159.41,"on":"needles_tubes","what":"ramp","dur":2,"from":0,"to":1},{"t":159.71,"on":"panel","what":"line","line":"needles.d"},{"t":162.6,"on":"needles_n","what":"ramp","dur":1.6,"from":0,"to":1},{"t":162.7,"on":"sound","what":"cue","name":"snap","set":"needles","at":"word","opt":{"gain":0.6},"note":"they jump"},{"t":163.31,"on":"camera","what":"cam","set":"needles","view":"default","spin":-6},{"t":164.4,"on":"needles_n","what":"ramp","dur":2.8,"from":1,"to":6},{"t":166.07,"on":"camera","what":"cam","set":"needles","view":"default","spin":-3.8,"ease":"spin"},{"t":167.2,"on":"needles_n","what":"ramp","dur":3.944,"from":6,"to":40},{"t":167.4,"on":"sound","what":"cue","name":"patter","set":"needles","at":"tubes","opt":{"dur":3.343545454545454,"gain":0.6},"note":"marbles, one after the other"},{"t":170.47,"on":"camera","what":"cam","set":"needles","view":"tubes","spin":-8},{"t":173.68,"on":"needles","what":"hide","dur":0.8},{"t":174.5,"on":"panel","what":"line","line":"machine.h"},{"t":174.55,"on":"camera","what":"cam","set":"needles","view":"tubes","spin":-5.5,"ease":"spin"},{"t":174.58,"on":"camera","what":"cam","set":"machine","view":"default","spin":-16},{"t":174.6,"on":"machine","what":"show","dur":1.4},{"t":175.9,"on":"panel","what":"line","line":"machine.a"},{"t":179.79,"on":"labels","what":"label","set":"machine","at":"in","html":"<b>{lbl.old}</b>","dur":5.248},{"t":182.12,"on":"labels","what":"label","set":"machine","at":"out","html":"<b>{lbl.new}</b>","dur":4.017},{"t":184.73,"on":"camera","what":"cam","set":"machine","view":"default","spin":-5.8,"ease":"spin"},{"t":185.03,"on":"panel","what":"line","line":"machine.b"},{"t":186.61,"on":"machine_t","what":"ramp","dur":2.154,"from":0,"to":0.12},{"t":186.61,"on":"sound","what":"cue","name":"ratchet","set":"machine","at":"crank","opt":{"dur":5.3843181818181804,"gain":0.6},"note":"the crank turns"},{"t":186.63,"on":"labels","what":"label","set":"machine","at":"crank","html":"<b>{lbl.crank}</b>","dur":4.779},{"t":188.91,"on":"machine_t","what":"ramp","dur":4.902,"from":0.12,"to":1},{"t":189.13,"on":"camera","what":"cam","set":"machine","view":"crank","spin":-4},{"t":189.77,"on":"camera","what":"cam","set":"machine","view":"crank","spin":-3.4,"ease":"spin"},{"t":192.46,"on":"camera","what":"cam","set":"machine","view":"out","spin":-6},{"t":192.71,"on":"panel","what":"line","line":"machine.c"},{"t":193.55,"on":"machine_show","what":"ramp","dur":1.679,"from":0,"to":1},{"t":193.55,"on":"sound","what":"cue","name":"ratchet","set":"machine","at":"cams","opt":{"dur":1.6793454545454543,"gain":0.4},"note":"twelve turns"},{"t":193.83,"on":"labels","what":"label","set":"machine","at":"cams","html":"<b>{lbl.cams}</b>","dur":1.819},{"t":195.51,"on":"machine_show","what":"ramp","dur":1.819,"from":1,"to":2},{"t":195.51,"on":"sound","what":"cue","name":"flutter","set":"machine","at":"drums","opt":{"dur":1.8192909090909088,"gain":0.4},"note":"twelve links"},{"t":195.91,"on":"camera","what":"cam","set":"machine","view":"cams","spin":-8},{"t":195.93,"on":"labels","what":"label","set":"machine","at":"drums","html":"<b>{lbl.links}</b>","dur":2.519},{"t":197.05,"on":"machine_t","what":"ramp","dur":3.499,"from":1,"to":0.45},{"t":197.99,"on":"machine","what":"hide","dur":0.8},{"t":198.81,"on":"tree_mark","what":"jump","from":1,"to":0},{"t":198.81,"on":"tree_words","what":"jump","from":1,"to":0},{"t":198.86,"on":"camera","what":"cam","set":"machine","view":"cams","spin":-3.8,"ease":"spin"},{"t":198.89,"on":"camera","what":"cam","set":"tree","view":"low","spin":-10},{"t":198.91,"on":"tree","what":"show","dur":1.4},{"t":199.41,"on":"tree_mach","what":"ramp","dur":3,"from":0,"to":1},{"t":199.81,"on":"sound","what":"cue","name":"ratchet","set":"tree","at":"root","opt":{"dur":2.6,"gain":0.5},"note":"a machine on every branch"},{"t":200.21,"on":"panel","what":"line","line":"machine.d"},{"t":201.81,"on":"camera","what":"cam","set":"tree","view":"low","spin":-6.5,"ease":"spin"},{"t":202.76,"on":"tree_run","what":"ramp","dur":5.136,"from":0,"to":1},{"t":202.76,"on":"sound","what":"cue","name":"grow","set":"tree","at":"root","opt":{"dur":4.252909090909091,"gain":0.5},"note":"a letter goes up through them"},{"t":204.11,"on":"sound","what":"cue","name":"step","set":"tree","at":"root","opt":{"gain":0.35,"pitch":1},"note":"changed"},{"t":205.03,"on":"sound","what":"cue","name":"step","set":"tree","at":"root","opt":{"gain":0.35,"pitch":1.12},"note":"changed"},{"t":205.95,"on":"sound","what":"cue","name":"step","set":"tree","at":"root","opt":{"gain":0.35,"pitch":1.24},"note":"changed"},{"t":207.5,"on":"camera","what":"cam","set":"tree","view":"default","spin":4},{"t":208.48,"on":"tree","what":"hide","dur":0.8},{"t":209.3,"on":"panel","what":"line","line":"pairs.h"},{"t":209.35,"on":"camera","what":"cam","set":"tree","view":"default","spin":5.5,"ease":"spin"},{"t":209.38,"on":"camera","what":"cam","set":"stem","view":"default","spin":-16},{"t":209.4,"on":"stem","what":"show","dur":1.4},{"t":210.7,"on":"panel","what":"line","line":"pairs.a"},{"t":218.4,"on":"labels","what":"label","set":"stem","at":"loop","html":"<b>{lbl.rna}</b>","dur":3.899},{"t":221.9,"on":"camera","what":"cam","set":"stem","view":"default","spin":-2.2,"ease":"spin"},{"t":222.2,"on":"panel","what":"line","line":"pairs.b"},{"t":222.8,"on":"stem_step","what":"ramp","dur":1.8,"from":0,"to":1},{"t":223.4,"on":"sound","what":"cue","name":"snap","set":"stem","at":"pair","opt":{"gain":0.6},"note":"the pair falls apart"},{"t":224.2,"on":"labels","what":"label","set":"stem","at":"pair","html":"<b>{lbl.broken}</b>","dur":2.397},{"t":225.3,"on":"camera","what":"cam","set":"stem","view":"pair","spin":-12},{"t":226.69,"on":"panel","what":"line","line":"pairs.c"},{"t":227.39,"on":"stem_step","what":"ramp","dur":1.8,"from":1,"to":2},{"t":228.29,"on":"sound","what":"cue","name":"link","set":"stem","at":"pair","opt":{"gain":0.7},"note":"it holds again"},{"t":229.09,"on":"labels","what":"label","set":"stem","at":"pair","html":"<b>{lbl.holds}</b>","dur":4.27},{"t":232.16,"on":"camera","what":"cam","set":"stem","view":"pair","spin":-7.2,"ease":"spin"},{"t":233.26,"on":"stem_n","what":"ramp","dur":1,"from":0,"to":2},{"t":233.26,"on":"sound","what":"cue","name":"step","set":"stem","at":"block2","opt":{"gain":0.4},"note":"sixteen"},{"t":233.46,"on":"panel","what":"line","line":"pairs.d"},{"t":234.56,"on":"camera","what":"cam","set":"stem","view":"small","spin":-10},{"t":235.6,"on":"labels","what":"label","set":"stem","at":"block2","html":"<b>{lbl.c2}</b>","dur":1.781},{"t":237.65,"on":"stem_n","what":"ramp","dur":0.7,"from":2,"to":3},{"t":237.74,"on":"sound","what":"cue","name":"step","set":"stem","at":"block2","opt":{"gain":0.4,"pitch":1.1},"note":"sixty-four"},{"t":238.1,"on":"labels","what":"label","set":"stem","at":"block2","html":"<b>{lbl.c3}</b>","dur":1.069},{"t":238.81,"on":"camera","what":"cam","set":"stem","view":"small","spin":-5.8,"ease":"spin"},{"t":239.16,"on":"stem_n","what":"ramp","dur":2.316,"from":3,"to":10},{"t":239.16,"on":"sound","what":"cue","name":"grow","set":"stem","at":"block","opt":{"dur":2.315654545454545,"gain":0.8},"note":"more than a million"},{"t":241.12,"on":"labels","what":"label","set":"stem","at":"block","html":"<b>{lbl.c10}</b>","dur":3.047},{"t":241.61,"on":"camera","what":"cam","set":"stem","view":"count","spin":2},{"t":242.87,"on":"panel","what":"line","line":"pairs.e"},{"t":243.07,"on":"camera","what":"cam","set":"stem","view":"count","spin":3.5,"ease":"spin"},{"t":243.27,"on":"stem_nd","what":"ramp","dur":2.4,"from":0,"to":1},{"t":243.67,"on":"sound","what":"cue","name":"patter","set":"stem","at":"needles","opt":{"dur":1.8,"gain":0.6},"note":"twenty needles"},{"t":245.27,"on":"labels","what":"label","set":"stem","at":"needles","html":"<b>{lbl.n20}</b>","dur":6.525},{"t":247.07,"on":"camera","what":"cam","set":"stem","view":"needles","spin":-4},{"t":251.98,"on":"stem","what":"hide","dur":0.8},{"t":252.8,"on":"panel","what":"line","line":"test.h"},{"t":252.8,"on":"fields_tree","what":"jump","from":0,"to":0.45},{"t":252.85,"on":"camera","what":"cam","set":"stem","view":"needles","spin":0.1,"ease":"spin"},{"t":252.88,"on":"camera","what":"cam","set":"fields","view":"species","spin":-16},{"t":252.9,"on":"fields","what":"show","dur":1.4},{"t":253.2,"on":"fields_tree","what":"ramp","dur":2.4,"from":0.45,"to":1},{"t":254.2,"on":"panel","what":"line","line":"test.a"},{"t":255.2,"on":"labels","what":"label","set":"fields","at":"s1","html":"<b>{lbl.s1}</b>","dur":3.953},{"t":255.7,"on":"labels","what":"label","set":"fields","at":"s2","html":"<b>{lbl.s2}</b>","dur":3.953},{"t":256.2,"on":"labels","what":"label","set":"fields","at":"s3","html":"<b>{lbl.s3}</b>","dur":3.953},{"t":259.1,"on":"labels","what":"label","set":"fields","at":"root","html":"<b>{lbl.who}</b>","dur":4.163},{"t":262.31,"on":"camera","what":"cam","set":"fields","view":"species","spin":-6.6,"ease":"spin"},{"t":262.61,"on":"panel","what":"line","line":"test.b"},{"t":263.01,"on":"fields_f1","what":"ramp","dur":3,"from":0,"to":1},{"t":263.11,"on":"sound","what":"cue","name":"grow","set":"fields","at":"f1","opt":{"dur":2.8,"gain":0.6},"note":"two thousand folds"},{"t":266.51,"on":"camera","what":"cam","set":"fields","view":"f1","spin":-14},{"t":267.01,"on":"fields_lit","what":"ramp","dur":1.2,"from":0,"to":1},{"t":267.19,"on":"sound","what":"cue","name":"spark","set":"fields","at":"f1","opt":{"gain":0.5},"note":"the whole ones glow"},{"t":267.9,"on":"labels","what":"label","set":"fields","at":"f1","html":"<b>{lbl.p1}</b>","dur":4.126},{"t":268.6,"on":"fields_sort","what":"ramp","dur":2.4,"from":0,"to":1},{"t":268.78,"on":"sound","what":"cue","name":"whoosh","set":"fields","at":"f1","opt":{"gain":0.4},"note":"they gather"},{"t":271.72,"on":"camera","what":"cam","set":"fields","view":"f1","spin":-8.8,"ease":"spin"},{"t":271.82,"on":"fields_f2","what":"ramp","dur":2.4,"from":0,"to":1},{"t":271.92,"on":"panel","what":"line","line":"test.c"},{"t":272.02,"on":"sound","what":"cue","name":"grow","set":"fields","at":"f2","opt":{"dur":2.2,"gain":0.6,"pitch":1.1},"note":"two thousand more"},{"t":274.14,"on":"labels","what":"label","set":"fields","at":"f2","html":"<b>{lbl.p2}</b>","dur":3.726},{"t":274.25,"on":"fields_sort","what":"ramp","dur":2,"from":1,"to":2},{"t":274.72,"on":"camera","what":"cam","set":"fields","view":"f2","spin":-10},{"t":277.76,"on":"camera","what":"cam","set":"fields","view":"f2","spin":-7,"ease":"spin"},{"t":277.86,"on":"fields_f3","what":"ramp","dur":2.4,"from":0,"to":1},{"t":277.96,"on":"panel","what":"line","line":"test.d"},{"t":278.06,"on":"sound","what":"cue","name":"grow","set":"fields","at":"f3","opt":{"dur":2.2,"gain":0.6,"pitch":1.2},"note":"and two thousand more"},{"t":280.19,"on":"fields_sort","what":"ramp","dur":2,"from":2,"to":3},{"t":280.19,"on":"labels","what":"label","set":"fields","at":"f3","html":"<b>{lbl.p3}</b>","dur":8.045},{"t":280.76,"on":"camera","what":"cam","set":"fields","view":"f3","spin":-10},{"t":282.23,"on":"camera","what":"cam","set":"fields","view":"f3","spin":-8.5,"ease":"spin"},{"t":284.45,"on":"labels","what":"label","set":"fields","at":"f1","html":"<b>{lbl.p1}</b>","dur":3.781},{"t":284.45,"on":"labels","what":"label","set":"fields","at":"f2","html":"<b>{lbl.p2}</b>","dur":3.781},{"t":286.23,"on":"camera","what":"cam","set":"fields","view":"over","spin":-4},{"t":288.78,"on":"fields","what":"hide","dur":0.8},{"t":289.6,"on":"panel","what":"line","line":"end.h"},{"t":289.65,"on":"camera","what":"cam","set":"fields","view":"over","spin":-2.3,"ease":"spin"},{"t":289.68,"on":"camera","what":"cam","set":"you","view":"default","spin":-10},{"t":289.7,"on":"you","what":"show","dur":1.4},{"t":291,"on":"panel","what":"line","line":"end.a"},{"t":294.83,"on":"you_new","what":"ramp","dur":4.733,"from":0,"to":1},{"t":294.83,"on":"sound","what":"cue","name":"patter","set":"you","at":"top","opt":{"dur":4.733399999999999,"gain":0.5},"note":"seventy lights"},{"t":297.99,"on":"labels","what":"label","set":"you","at":"new","html":"<b>{lbl.new70}</b>","dur":5.683},{"t":302.57,"on":"camera","what":"cam","set":"you","view":"default","spin":10.6,"ease":"spin"},{"t":302.77,"on":"panel","what":"line","line":"end.b"},{"t":307.23,"on":"you","what":"hide","dur":0.8},{"t":307.57,"on":"camera","what":"cam","set":"you","view":"near","spin":16},{"t":308.05,"on":"tree_mark","what":"jump","from":0,"to":1},{"t":308.05,"on":"tree_mach","what":"jump","from":1,"to":0},{"t":308.05,"on":"tree_run","what":"jump","from":1,"to":0},{"t":308.1,"on":"camera","what":"cam","set":"you","view":"near","spin":16},{"t":308.13,"on":"camera","what":"cam","set":"tree","view":"default","spin":-10},{"t":308.15,"on":"tree","what":"show","dur":1.4},{"t":309.45,"on":"panel","what":"line","line":"end.c"},{"t":309.65,"on":"sound","what":"cue","name":"grow","set":"tree","at":"root","opt":{"dur":3,"gain":0.4},"note":"the family tree"},{"t":314.45,"on":"tree","what":"hide","dur":0.8},{"t":315.27,"on":"copy_calm","what":"jump","from":0.8,"to":0.85},{"t":315.27,"on":"copy_want","what":"jump","from":1,"to":0},{"t":315.32,"on":"camera","what":"cam","set":"tree","view":"default","spin":3,"ease":"spin"},{"t":315.35,"on":"camera","what":"cam","set":"copy","view":"stay","spin":-12},{"t":315.37,"on":"copy","what":"show","dur":1.4},{"t":316.67,"on":"panel","what":"line","line":"end.d"},{"t":318.42,"on":"sound","what":"cue","name":"spark","set":"copy","at":"stays","opt":{"gain":0.5},"note":"one wrong letter"},{"t":320.35,"on":"panel","what":"line","line":"end.go"},{"t":323.85,"on":"panel","what":"line","line":"end.credits"},{"t":324.05,"on":"copy_abc","what":"ramp","dur":1.6,"from":1,"to":0},{"t":324.25,"on":"copy_calm","what":"ramp","dur":4,"from":0.85,"to":0},{"t":324.45,"on":"copy_open","what":"ramp","dur":4,"from":1,"to":0},{"t":324.45,"on":"camera","what":"cam","set":"copy","view":"stay","spin":-7.5,"ease":"spin"},{"t":326.85,"on":"copy_n","what":"ramp","dur":16,"from":44,"to":60},{"t":333.45,"on":"camera","what":"cam","set":"copy","view":"wide","spin":-6},{"t":334.37,"on":"camera","what":"cam","set":"copy","view":"wide","spin":-5.5,"ease":"spin"}],"fp":"c8385e45","narration":{"sync":[[0,0],[33.88,30.8],[66.33,60.3],[111.21,101.1],[150.26,136.6],[191.4,174],[229.68,208.8],[277.53,252.3],[299.11,271.92],[305.76,277.96],[318.01,289.1],[367.84,334.4]],"ends":{"title":32.25,"slip":64.45,"tree":109.6,"rule":148.7,"needles":186.25,"machine":228.1,"pairs":275.65,"test":316,"end":351.85}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"The copy"},"title.h":{"en":"One wrong letter"},"title.a":{"en":"Before a cell divides, it copies its whole text."},"title.a.say":{"en":"Somewhere in you, right now, a cell is about to split in two. And before it can do that, it has to copy its text. All of it."},"title.b":{"en":"The text, <b>DNA</b>, has four letters, and they go in pairs: <b>A</b> with <b>T</b>, <b>C</b> with <b>G</b>."},"title.b.say":{"en":"The text is written in just four letters. Here, each one has its own colour. And they go in pairs: orange always sits across from pink, and blue across from yellow."},"title.c":{"en":"One of the machines that copy it: your own <b>DNA polymerase delta</b>, every ball an atom, as measured (Protein Data Bank 6TNY). Slowed down: in a cell it goes at some twenty letters a second."},"title.c.say":{"en":"And this is one of the machines that do the copying. Thousands and thousands of atoms, folded up small. It takes one old strand, and builds the missing one. Letter by letter."},"ch.slip":{"en":"One wrong letter"},"slip.h":{"en":"A slip"},"slip.a":{"en":"Now and then a wrong letter slips in: here a <b>G</b> where an <b>A</b> belongs. It almost fits."},"slip.a.say":{"en":"It's very good at this. But it isn't perfect. Watch. There should be an orange one going in here. And a yellow one slips in instead."},"slip.b":{"en":"The same machine checks its own work: the strand’s end swings over to a second place, the wrong letter is cut off, and the right one goes in."},"slip.b.say":{"en":"Most of the time, the machine notices. It lifts the end of the strand over to this corner, and snips the wrong letter off. Then it has another go."},"slip.c":{"en":"A second crew checks behind it. Your text is three thousand million letters long, and fewer than one error is left in a copy of it. That one is a <b>mutation</b>."},"slip.c.say":{"en":"And behind it comes a second crew, and checks again. But once in a very long while, one slips past them all. And that's all a mutation is. One wrong letter, that nobody took out."},"ch.tree":{"en":"The family tree"},"tree.h":{"en":"A family tree made of text"},"tree.a":{"en":"Every copy keeps one old strand (dark here) and gets a new one (light)."},"tree.a.say":{"en":"Each copy keeps one strand of the old text. That's the dark one. And it gets a new one, the light one, to go with it. And then the copies are copied, too."},"tree.b":{"en":"So a text has a <b>family tree</b>. This one is an example, simulated here: a text of eight letters, written along every branch."},"tree.b.say":{"en":"So a text has a family tree. This is one we've grown on the computer. And it's made of the text itself."},"tree.c":{"en":"Every light is one <b>swap</b>. This tree has {9} of them. Whatever grows above it carries the new letter."},"tree.c.say":{"en":"Wherever a letter was swapped, it lights up. And from there on, everything above it carries the new one."},"tree.d":{"en":"All we can read is the tips: the texts that are around today. From them we work back to the ancestors."},"tree.d.say":{"en":"The trouble is, we only ever get to see the tips. The texts that are around today. If two of them look alike, they parted not so long ago. So you can work your way back down."},"tree.e":{"en":"That is how to trace where a virus came from, or how a tumour grew. It needs a rule for how letters change."},"tree.e.say":{"en":"That's how you find out where a virus came from. Or how a tumour grew. But to do it, you have to know how letters change."},"ch.rule":{"en":"The rule"},"rule.h":{"en":"Some swaps are easier"},"rule.a":{"en":"<b>A</b> and <b>G</b> are built of two rings, <b>C</b> and <b>T</b> of one."},"rule.a.say":{"en":"Here are the letters by themselves. Two of them are big, made of two rings. The other two are small, with just one."},"rule.b":{"en":"Big for big, or small for small, is the more frequent swap. The thicker the line, the more often. (Sizes here are just an example.)"},"rule.b.say":{"en":"Swapping a big one for a big one, or a small one for a small one, is the easier slip. And those are the swaps we see most."},"rule.c":{"en":"Each ball is one mix of four chances. In a corner we are sure of the letter; further in, less and less."},"rule.c.say":{"en":"Now take one letter, and leave it alone for a very long time. At first, we're sure what it is. But the longer we wait, the more likely it is that it has changed. So its chances drift."},"rule.d":{"en":"All four starting letters drift to the same mix: {10} A, {11} C, {12} G and {13} T in this example. By then the text has forgotten where it began."},"rule.d.say":{"en":"And here's the odd thing. Whichever letter you start with, you end up in the same place. Wait long enough, and the text has forgotten where it came from."},"ch.needles":{"en":"Two needles"},"needles.h":{"en":"A letter you can’t be sure of"},"needles.a":{"en":"A <b>qubit</b>, the smallest part of a quantum computer, pictured as a needle in a ball of glass."},"needles.a.say":{"en":"So we need something that can hold not just a letter, but its chances. And there is something like that. It's called a qubit. Think of it as a needle, in a glass ball."},"needles.b":{"en":"Up is 0, down is 1. Two needles spell a letter: <b>A</b> 00, <b>C</b> 01, <b>G</b> 10, <b>T</b> 11."},"needles.b.say":{"en":"Straight up means nought. Straight down means one. Take two of them, and you can spell all four of our letters."},"needles.c":{"en":"Leaning, the two hold a mix of all four letters at once."},"needles.c.say":{"en":"But a needle can also lean. And then the two of them hold a bit of every letter, all at the same time."},"needles.d":{"en":"Look, and each needle snaps up or down: one letter. {14} readings: {15} A, {16} C, {17} G, {18} T."},"needles.d.say":{"en":"As long as you don't look. The moment you do, they jump, and you get one single letter. So you do it again. And again. And the marbles pile up, just as the chances said."},"ch.machine":{"en":"The machine"},"machine.h":{"en":"The mutation machine"},"machine.a":{"en":"Enes Berk Sakalli and Arndt von Haeseler wrote the rule as a program for a <b>quantum computer</b>. In brass, it would look like this. (Our picture; the angles are the program’s own.)"},"machine.a.say":{"en":"Two scientists in Vienna have turned the whole rule into a machine made of such needles. The old letter goes in on this side. And the new one comes out over there."},"machine.b":{"en":"The crank is the length of a branch: the time a letter had to change in."},"machine.b.say":{"en":"The crank is time. Turn it just a little, and hardly anything happens. Turn it further, and the needles on the far side begin to lean."},"machine.c":{"en":"<b>Twelve turns</b>, each by its own angle (the discs), and <b>twelve links</b>, where one needle decides whether another one moves (the rods and combs)."},"machine.c.say":{"en":"Inside, it's only a dozen turns, and a dozen links, where one needle tells the next one what to do. That's the whole rule."},"machine.d":{"en":"One machine for every branch: it gets the letter below it and passes a new one on. So far the authors have tried this on made-up data, one letter or one pair at a time."},"machine.d.say":{"en":"Now put one on every branch. Drop a letter in at the root, and let them all run. And up at the tips, out come the letters of today."},"ch.pairs":{"en":"Letters in pairs"},"pairs.h":{"en":"Some letters hold hands"},"pairs.a":{"en":"<b>RNA</b>, a cousin of DNA, folds back on itself. (It has a <b>U</b> where DNA has a T. White dots: the bonds that hold a pair.)"},"pairs.a.say":{"en":"But some letters don't stand alone. This is a piece of RNA, a close cousin of our text. It folds back on itself. And its letters hold on to each other, in pairs. Here, there are six of them."},"pairs.b":{"en":"One letter swaps: the pair breaks, and the fold gets weaker."},"pairs.b.say":{"en":"Now swap one of them. The pair lets go, and the whole fold gets shaky."},"pairs.c":{"en":"Its partner swaps as well: the pair holds again. Such letters change <b>together</b>."},"pairs.c.say":{"en":"But if its partner swaps too, they hold again. So these two change together. It's no good looking at just one of them."},"pairs.d":{"en":"Two linked letters have {5} combinations, three have {6}, ten have {7}."},"pairs.d.say":{"en":"And that gets expensive. For two letters, you have to keep an eye on sixteen combinations. For three, it's sixty-four. And for ten? More than a million."},"pairs.e":{"en":"Two needles a letter: {8} qubits hold ten linked letters. (Linked needles hold more than arrows can show, and {8} are still few enough for a laptop.)"},"pairs.e.say":{"en":"With needles, you just add two for every letter. For ten letters, that makes twenty. Though when you look, you still get only one answer at a time."},"ch.test":{"en":"The test"},"test.h":{"en":"Who was the ancestor?"},"test.a":{"en":"The authors’ test: three made-up species, and the ancestor they share, which nobody can look at."},"test.a.say":{"en":"So does it work? They made up three species, each with its own little fold of six pairs. And then they asked: what did their ancestor look like?"},"test.b":{"en":"{0} rebuilt ancestors, each letter by itself: in {2}, all {1} pairs hold. Those are lit, and gather in the middle."},"test.b.say":{"en":"First, one letter at a time, as if none of them had a partner. Two thousand attempts. In one out of ten, all six pairs hold. Those are the ones that glow."},"test.c":{"en":"Worked out exactly, with the pairs in mind: {3}."},"test.c.say":{"en":"Then worked out exactly, with the pairs in mind. That gives two in ten. So that's what we're aiming for."},"test.d":{"en":"The machine with linked needles: {4}. The pairs hold, but far more often than they should. (In the authors’ test. Which letters the broken ones carry comes from our own stand-in for the link.)"},"test.d.say":{"en":"And the machine with its needles linked? More than four in ten. So the pairs do stay together. But that's too many. It ties them too tightly. So this one isn't finished yet."},"ch.end":{"en":"You"},"end.h":{"en":"One wrong letter at a time"},"end.a":{"en":"About <b>70</b> letters of your text are in neither of your parents’, most of them on your father’s threads (blue). (Jónsson and others, Nature 2017. Where the lights sit is drawn by lot.)"},"end.a.say":{"en":"And you? This is your whole text, on forty-six threads. It took a great many copies, one after another, to get it from your parents to you. So about seventy of its letters are new. Neither of your parents has them."},"end.b":{"en":"Most new letters do nothing we can notice. A few do harm. Now and then one is of use."},"end.b.say":{"en":"Most of them do nothing at all. A few can do harm. And every now and then, one turns out to be good for something."},"end.c":{"en":"Without them there would be no family trees."},"end.c.say":{"en":"Without them, there'd be no family tree. No birds, no oak trees, no you. Just the same old text, copied for ever."},"end.d":{"en":"A <b>G</b>, where an <b>A</b> belongs."},"end.d.say":{"en":"And all of it goes back to this. One wrong letter at a time."},"end.go":{"en":""},"end.credits":{"en":""},"lbl.site":{"en":"Here the new letters go in"},"lbl.ring":{"en":"A ring keeps it on the thread"},"lbl.pairs":{"en":"A with T, C with G"},"lbl.want":{"en":"Here an A belongs"},"lbl.wrong":{"en":"But a G went in"},"lbl.proof":{"en":"Here wrong letters are cut off"},"lbl.stays":{"en":"This one stays"},"lbl.swap":{"en":"A swapped letter"},"lbl.now":{"en":"Alive today"},"lbl.met":{"en":"Here they were still one"},"lbl.big":{"en":"Two rings"},"lbl.small":{"en":"One ring"},"lbl.sure":{"en":"Surely an A"},"lbl.home":{"en":"Here all four end"},"lbl.qubit":{"en":"A qubit"},"lbl.isA":{"en":"Up, up: A"},"lbl.isC":{"en":"Up, down: C"},"lbl.isG":{"en":"Down, up: G"},"lbl.isT":{"en":"Down, down: T"},"lbl.mix":{"en":"A bit of each"},"lbl.new70":{"en":"A new letter"},"lbl.old":{"en":"The old letter"},"lbl.new":{"en":"The new letter"},"lbl.crank":{"en":"Time"},"lbl.cams":{"en":"Twelve turns"},"lbl.links":{"en":"Twelve links"},"lbl.rna":{"en":"A fold of RNA"},"lbl.broken":{"en":"The pair is broken"},"lbl.holds":{"en":"It holds again"},"lbl.c2":{"en":"16 combinations"},"lbl.c3":{"en":"64"},"lbl.c10":{"en":"1,048,576"},"lbl.n20":{"en":"20 needles"},"lbl.s1":{"en":"Species 1"},"lbl.s2":{"en":"Species 2"},"lbl.s3":{"en":"Species 3"},"lbl.who":{"en":"The ancestor?"},"lbl.p1":{"en":"Letter by letter"},"lbl.p2":{"en":"Worked out exactly"},"lbl.p3":{"en":"The linked needles"},"go":{"en":"Explore it yourself"},"tab.scenes":{"en":"Scenes"},"tab.tree":{"en":"The tree"},"credits":{"en":"After the poster by Enes Berk Sakalli (Ludwig Boltzmann Institute for Network Medicine at the University of Vienna) and Arndt von Haeseler (CIBIV, Max Perutz Labs, University of Vienna and Medical University of Vienna). The enzyme: Lancey and others, Nature Communications 2020 (Protein Data Bank 6TNY). The loop of the RNA: Protein Data Bank 2KOC. New letters in a child: Jónsson and others, Nature 2017. Errors in copying: Bębenek and Ziuzia-Graczyk, Current Genetics 2018."},"scene.copy":{"en":"The copy"},"scene.copy.about":{"en":"The enzyme that copies DNA in your cells, every ball an atom. It runs for as long as you like, and now and then it slips."},"scene.tree":{"en":"The family tree"},"scene.tree.about":{"en":"A tree made of the text itself. Every light is a swapped letter."},"scene.rule":{"en":"The rule"},"scene.rule.about":{"en":"Which letters swap, and what becomes of a letter in the end."},"scene.needles":{"en":"Two needles"},"scene.needles.about":{"en":"Two qubits, as needles in glass. Set them to a letter or to a mix, and read them."},"scene.machine":{"en":"The machine"},"scene.machine.about":{"en":"The rule in brass. Choose the old letter, and turn the crank."},"scene.stem":{"en":"Letters in pairs"},"scene.stem.about":{"en":"A fold of RNA. Swap a letter, then its partner."},"scene.fields":{"en":"The test"},"scene.fields.about":{"en":"Six thousand rebuilt ancestors. The lit ones have all six pairs."},"scene.you":{"en":"You"},"scene.you.about":{"en":"Your 46 threads of text, and some seventy letters that are new."},"t.sub":{"en":"Pick a text from today, or click a branch of the tree."},"t.sub.xr":{"en":"Pick a text from today, or point at a branch and press."},"t.tips":{"en":"The texts of today"},"t.note":{"en":"An example tree, simulated here with the story’s own rule: from one text of eight letters to eight."},"t.swap":{"en":"letter {0}: {1} became {2}"},"t.none":{"en":"No letter changed on this branch"},"t.len":{"en":"How long it is"},"t.lenis":{"en":"{0} swaps a letter on average: {1} expected in eight letters, {2} happened."},"t.to":{"en":"Send a letter down this branch"},"t.tomachine":{"en":"The machine takes the letter and turns its crank as far as the branch is long."},"t.back":{"en":"Once more: back to the whole tree"},"t.nswaps":{"en":"{0} swapped on the way"},"x.machine":{"en":"After this time, the rule expects of an {0}: {1}, {2}, {3}, {4}."},"x.needles.pure":{"en":"{0} is {1}{2}. Click a needle to turn it over."},"x.needles.mix":{"en":"The mix they hold: {0} A, {1} C, {2} G, {3} T."},"x.needles.read":{"en":"{0} readings: {1} A, {2} C, {3} G, {4} T."},"x.you":{"en":"23 threads from your mother (rose), 23 from your father (blue), as long as they are beside each other. Drawn with two X; a Y would be shorter. About four in five of the new letters come from the father (Jónsson and others, Nature 2017); where they sit here is drawn by lot."},"x.stem":{"en":"{0} linked: {1} combinations, or {2} qubits."},"x.stem.none":{"en":"Click the bright pair, or choose a step."},"x.tree":{"en":"Click a branch to see what happened on it."},"x.copy":{"en":"Click a part of the machine to look closer. The structure: Protein Data Bank 6TNY."},"x.fields":{"en":"In the authors’ test, all six pairs held in 10 % (letter by letter), 20 % (worked out exactly) and 43 % (the linked needles, too many). Which letters the broken ones carry is our own stand-in."},"x.rule":{"en":"All rates and shares are an example’s."},"p.part0":{"en":"The copying part"},"p.part0.what":{"en":"Here the new letters go in"},"p.part1":{"en":"The proofreader"},"p.part1.what":{"en":"It cuts wrong letters off"},"p.part2":{"en":"Helpers"},"p.part2.what":{"en":"They hold the machine together"},"p.part3":{"en":"The ring"},"p.part3.what":{"en":"It keeps the machine on the thread"},"p.mother":{"en":"Mother’s thread {0}"},"p.father":{"en":"Father’s thread {0}"},"p.letters":{"en":"{0} million letters, {1} new"},"p.base0":{"en":"two rings"},"p.base1":{"en":"one ring"},"p.tube":{"en":"readings that gave this letter"},"p.old":{"en":"make it the old letter"},"p.needle0":{"en":"The first needle"},"p.needle0.what":{"en":"Click to turn it over"},"p.needle1":{"en":"The second needle"},"p.needle1.what":{"en":"Click to turn it over"},"p.pair0":{"en":"The pair that changes"},"p.pair0.what":{"en":"Click for the next step"},"p.bed0":{"en":"Letter by letter"},"p.bed0.what":{"en":"10 % whole"},"p.bed1":{"en":"Worked out exactly"},"p.bed1.what":{"en":"20 % whole"},"p.bed2":{"en":"The linked needles"},"p.bed2.what":{"en":"43 % whole: too many"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['copy', 'tree', 'needles', 'rule', 'machine', 'stem', 'fields', 'you'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, LK) and lens (sets/lens.js, LENS): engine/e7_app.js calls it.
// how much further back a view stands on a narrow screen (as the engine has it: GL.nf, NARROW); on a phone held sideways three quarters of the way the page's fit asks for,
// which leaves the top bar, a title and two lines of subtitles their own room and the scene a third of the height
const narrowK = () => ((GL.wide && !GL.bare) ? 1 : GL.bare && window.innerHeight < 500 && GL.aspect > 1 ? .76 : GL.nf > 1 ? 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1) : 1);
// (every set stands alone)
const FRAME = {};
const LOOK = { on: false, focus: 3.5, o: { linear: false, half: 400, exp: 1 }, v: new THREE.Vector3(), w: new THREE.Vector3(), sz: new THREE.Vector2() };
// a frame, the sets being up to date: the time, whether the lens finishes the picture, how large a point is, where the camera
// is focused (what it looks at, or nearer: a set says how far in front of that, params lens_near)
function lookFrame(t, xr) {
  if (!LOOK.on) { LOOK.on = true; const bin = new THREE.BufferGeometry(); bin.addEventListener('dispose', () => { LENS.dispose(); LK.drop(); ATOM.drop(); FORGE.drop(); }); const m = new THREE.Mesh(bin, new THREE.MeshBasicMaterial()); m.visible = false; GL.scene.add(m); BACK.make(GL.scene); }
  GL.stars.visible = false; const o = LOOK.o; o.linear = !xr && LENS.step > 0 && LENS.ok !== false;
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2; LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); let a = 0, w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; bk += b * (q.back === undefined ? 1 : q.back); if (q.skin && b > .5) LOOK.focus = Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin); } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); BACK.k.value += ((w > .01 ? bk / w : 0) - BACK.k.value) * .06; }
  if (xr) { let w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; w += b; bk += b * (q.back === undefined ? 1 : q.back); } if (w > .01) BACK.k.value += (bk / w - BACK.k.value) * .03; }
  o.ar = xr && !XR.clear; LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
// (the page's own look, engine/e7_app.js: the chapters' names under the timeline, the card)
const NAMES = { k: '', at: '', els: null, w: null };
const CARD = { on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 };
LOOK.near = .93; LOOK.ap = 1;
// Every part of every scene drawn once while the story loads, with both its materials (sets/look.js, show), unseen: into a small target by a camera
// that looks away. A Quest finishes a program and takes a part's buffers at its first draw: 192 ms at the switch's first frame before this
// (headset run 23 December 2026). SIGHT.step() does 40 ms of it and is true while there is more.
const SIGHT = { q: null, rt: null, cam: null, off: false, sc: null,
  step() {
    if (SIGHT.off) return false; const r = GL.renderer, t0 = performance.now(), F = SIGHT;
    if (!F.q) { F.q = []; for (const k of SET_ORDER) GL.sets[k].group.traverse(o => { if (!o.geometry || !o.material || !(o.isMesh || o.isPoints || o.isLine)) return; for (const m of new Set([].concat(o.material, o.userData.alt || []))) F.q.push([o, m]); }); F.rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 }); F.cam = new THREE.PerspectiveCamera(50, 1, .1, 10); F.cam.position.set(0, 1e5, 0); F.cam.lookAt(0, 2e5, 0); F.cam.updateMatrixWorld(); F.sc = new THREE.Scene(); }
    const was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
    try {
      r.xr.enabled = false; r.autoClear = false; r.setRenderTarget(F.rt);
      while (F.q.length && performance.now() - t0 < 40) { const [o, m] = F.q.shift(), par = o.parent, m0 = o.material, vis = o.visible, cull = o.frustumCulled; F.sc.add(o); o.material = m; o.visible = true; o.frustumCulled = false; try { r.render(F.sc, F.cam); } finally { o.material = m0; o.visible = vis; o.frustumCulled = cull; F.sc.remove(o); par.add(o); } }
      if (F.q.length) return true; r.getContext().finish();
    } catch (e) { console.warn('first: stopped', e); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; }
    F.q = null; if (F.rt) F.rt.dispose(); F.rt = F.sc = null; return false;
  } };
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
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
// how much further back a view stands on a phone held upright: { set: { view: factor } } (over: all three dishes, the outer two whole)
const NARROW = { fields: { over: 1.14 } };
// On a page a dish's name stands under the middle of its own dish (its point: the rim's nearest to you): placeLabels writes a name 9 px to the right of its point, so the point
// goes that and half the name to the left. In a headset as everywhere
const UNDER = { fields: ['f1', 'f2', 'f3'] }, RIM = .78, _lm = new THREE.Matrix4(), _lc = new THREE.Vector3();
function labelPos(L, out) {
  const p = anchorOf(L.set, L.at), mid = !XR.on && L.el && UNDER[L.set] && UNDER[L.set].includes(L.at); out.set(p[0], p[1], p[2] - (mid ? .72 : 0)).applyMatrix4(GL.sets[L.set].group.matrix);
  if (!mid) return out;
  if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
  _lm.copy(GL.world.matrixWorld).invert(); _lc.copy(GL.camera.position).applyMatrix4(_lm).sub(out).setY(0).setLength(RIM); out.add(_lc); _lm.copy(GL.world.matrixWorld); out.applyMatrix4(_lm).project(GL.camera); if (out.z < 1) out.x -= (L.w + 18) / window.innerWidth;
  return out.unproject(GL.camera).applyMatrix4(_lm.invert());
}
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the maths (MMATH, packages/mutation/src/sets/mmath.js) on the story's example rule, and the poster's numbers (MUT_DATA): looked up here, never typed into the text
const MM = MMATH, MD = MUT_DATA, RULE = Math.max(0, MM.MODELS.findIndex(m => m.key === MM.DEFAULT));
// Each chapter's text, a function of the language on show. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json.
// The panel holds the key points and the exact numbers, the voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
const STORY_AMBER = new Set([]);
// {0} and on: ancestors rebuilt a method, pairs in the stem, the shares of whole ones (letter by letter, exact, coupled), the combinations of 2, 3 and 10 letters, qubits for 10
// how many swaps the story's tree holds, and what the needles' forty readings gave (the same sums as the sets': tree.js, needles.js)
const TREEN = MM.familyTree(237).branches.reduce((n, b) => n + b.muts.length, 0), NEEDLEN = (() => { const mix = Array.from(MM.path(MM.DEFAULT, 0, MM.POINTS[1])), n = [0, 0, 0, 0]; for (let i = 0; i < 40; i++) n[MM.sample(mix, 5, i)]++; return n; })();
const pc = v => num(v) + ' %', STORY_NUMS = () => [num(MD.test.n), num(MD.test.pairs), pc(100 * MD.test.intact.indep), pc(100 * MD.test.intact.exact), pc(100 * MD.test.intact.coupled), num(MM.combos(2)), num(MM.combos(3)), num(MM.combos(10)), num(MM.qubits(10)), num(TREEN), ...MM.model(MM.DEFAULT).pi.map(v => pc(Math.round(100 * v))), num(40), ...NEEDLEN.map(num)];
function storyHTML() {
  const v = STORY_NUMS(), out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h').map(e => e.line);
    out[k] = `${k === 'title' ? `<h1 data-line="title.h" data-say="">${T('title.h')}</h1>` : `<h2 data-line="${k}.h" data-say="">${T(k + '.h', ...v)}</h2>`}${ls.map((l, i) => (l === 'end.go' ? `<p data-line="end.go" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p>` : l === 'end.credits' ? `<p class="credits" data-line="end.credits" data-say="">${T('credits')}</p>` : line(l, v, 'p', k === 'title' && !i ? 'lede' : STORY_AMBER.has(l) ? 'amber' : ''))).join('')}`;
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { const m = MM.path(MM.DEFAULT, 0, MM.POINTS[1]), lean = p => 2 * Math.asin(Math.sqrt(p)) / Math.PI; return { lean1: lean(m[2] + m[3]), lean2: lean(m[1] + m[3]) }; }
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode, two tabs. Scenes: each scene (a set) with its own controls, and under the machine, the needles and the beds the numbers of what stands there. The tree: pick a branch, or
// point at it: the text it began with and the one it ended with, its swaps, its length; and from there to the machine with a letter and just that length.
// The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')], ['tree', T('tab.tree')]];
const TREE3 = MM.familyTree(237), LET4 = ['A', 'C', 'G', 'T'], NBR = TREE3.branches.length, isBr = b => Number.isInteger(b) && b >= 0 && b < NBR, seqOf = n => TREE3.nodes[n].seq, pct = v => Math.round(100 * v) + ' %';
// the shared state beyond the tab, the scene and the controls: the branch picked (-1 none)
const XDEF = { br: { first: -1, kind: 'int', ok: i => i === -1 || isBr(i), set: (i, ui) => setBr(i, ui) } };
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const tipsOf = () => TREE3.branches.map((B, b) => [b, B]).filter(([, B]) => TREE3.nodes[B.to].tip >= 0);
const swapWords = B => (B.muts.length ? B.muts.map(m => T('t.swap', m.site + 1, LET4[m.from], LET4[m.to])).join(', ') : T('t.none'));
// the numbers under a scene's own controls
const cv = (k, c) => ctlValue(k, ctlOf(k, c));
function sceneNote() {
  const k = X.scene;
  if (k === 'machine') { const l = +cv(k, 'let'), t = cv(k, 't'), len = t === 'br' ? (isBr(X.br) ? TREE3.branches[X.br].len : .45) : +t, p = MM.path(MM.DEFAULT, l, len); return T('x.machine', LET4[l], ...LET4.map((c, i) => c + ' ' + pct(p[i]))); }
  if (k === 'needles') { const m = GL.sets.needles, v = cv(k, 'let'); if (v !== 'mix') return T('x.needles.pure', LET4[+v], +v >> 1, +v & 1); const n = +cv(k, 'n'), c = [0, 0, 0, 0]; for (let i = 0; i < n; i++) c[m.read[i]]++; return n ? T('x.needles.read', n, ...c) : T('x.needles.mix', ...Array.from(m.mix, pct)); }
  if (k === 'stem') { const n = cv(k, 'n') === 'q' ? 10 : +cv(k, 'n'); return n ? T('x.stem', n, num(MM.combos(n)), MM.qubits(n)) : T('x.stem.none'); }
  return k === 'tree' || k === 'copy' || k === 'fields' || k === 'rule' || k === 'you' ? T('x.' + k) : '';
}
const PANES = {
  tree: () => {
    const tips = tipsOf(), tipChips = tips.map(([b, B]) => ({ id: 'tip:' + b, label: seqOf(B.to), on: X.br === b, col: '#ffb43b', act: () => setBr(X.br === b ? -1 : b, true) }));
    if (!isBr(X.br)) return [{ sub: { page: T('t.sub'), xr: T('t.sub.xr') } }, { head: T('t.tips'), chips: () => tipChips }, { note: T('t.note'), room: 40, lines: 3 }];
    const B = TREE3.branches[X.br], from = seqOf(B.from);
    return [{ title: from + ' → ' + seqOf(B.to) }, { sub: swapWords(B) + '.' }, { head: T('t.len') }, { sub: T('t.lenis', B.len.toFixed(2), (B.len * 8).toFixed(1), B.muts.length) },
      { head: T('t.to'), chips: () => LET4.map((c, i) => ({ id: 'mach:' + c, label: c, col: ATOM.LCOL[i], on: X.scene === 'machine' && +cv('machine', 'let') === i && cv('machine', 't') === 'br', act: () => { setCtl('machine', 'let', String(i)); setCtl('machine', 't', 'br'); openScene('machine'); } })) },
      { sub: T('t.tomachine') }, { head: T('t.tips'), chips: () => tipChips }];
  },
  scenes: () => { const r = sceneRows(), n = sceneNote(); return [...r, ...(n ? [{ note: n, room: 40, lines: 3 }] : []), ...langRows()]; },
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState setCtl showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter
//#use _rc pickAt bindCanvas
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['copy_live', 'tree_pick']);
// (sound effects: a control changed)
// (letters linked: the needles stand beside the fold, so the view opens to hold them both)
const HOME = { machine: 'all' }, STEMV = { 1: 'small', 2: 'small', 3: 'small', 5: 'mid', 10: 'count', q: 'needles' }, homeOf = k => viewCam(k) || (k === 'stem' ? STEMV[ctlValue('stem', ctlOf('stem', 'n'))] : HOME[k]) || 'default';
function ctlSound(k, key, v) { if (k === 'stem' && key === 'n' && APP.mode === 'explore' && X.scene === k && !XR.on && !SWAP.on) flyTo(view(k, STEMV[v] || 'default'), 1.8); if (key === 'view') sfxAct('whoosh', k, null, { dur: .7, pitch: 1.1 }); else if (k === 'machine') sfxAct('ratchet', k, null, { dur: .9 }); else if (k === 'needles' && key === 'n' && v !== '0') sfxAct('patter', k, null, { dur: 1.4 }); else if (k === 'stem' && key === 'n') sfxAct('grow', k, null, { dur: 1.2 }); else sfxAct('step', k, null); }
// what the picked branch adds to the scenes' own controls (the one picked before stays named while its light goes)
let brWas = 0;
function exploreMore(tg, c) {
  swapStep(tg); const M = GL.sets.machine; if (M) M.brLen = isBr(X.br) ? TREE3.branches[X.br].len : .45;
  if (X.scene === 'machine' && cv('machine', 't') === 'br') tg.machine_t = M.brLen;
  if (X.scene === 'tree') { if (isBr(X.br)) brWas = X.br + 1; tg.tree_pick = brWas; tg.tree_only = isBr(X.br) ? 1 : 0; }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = homeOf(X.scene), v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
function setBr(b, ui) {
  b = isBr(b) ? b : -1; if (b === X.br) return; X.br = b;
  if (ui) { sfxAct(b >= 0 ? 'link' : 'step', X.scene, null); if (X.tab === 'scenes' && b >= 0) showTab('tree'); if (X.scene !== 'tree') openScene('tree'); if (!XR.on) { const v = b >= 0 ? [-24, 8, 3.4, ...GL.sets.tree.mids[b].map((q, i) => q * (i === 1 ? .9 : .6))] : view('tree', 'default'); if (SWAP.on) SWAP.v = v; else flyTo(v, 1.7); } }
  renderAll();
}
function tabPicked(k) { if (k === 'tree' && X.scene !== 'tree' && !isBr(X.br)) openScene('tree'); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at: a part of the enzyme, a branch, a base, a needle or a tube, an old letter over the machine, the changing pair, a bed, a thread
const PICK = { r: new THREE.Ray(), m: new THREE.Matrix4() };
function pickWith(rc) {
  const k = X.scene; if (APP.mode !== 'explore' || !GL.sets[k] || GL.sets[k].uA.value < .5) return null; const M = GL.sets[k]; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(M.group.matrixWorld).invert()); const O = PICK.r.origin, D = PICK.r.direction; D.normalize();
  const ball = (list, r, kind) => { let best = null, near = 1e9; list.forEach((c, i) => { const u = (c[0] - O.x) * D.x + (c[1] - O.y) * D.y + (c[2] - O.z) * D.z, x = O.x + D.x * u - c[0], y = O.y + D.y * u - c[1], z = O.z + D.z * u - c[2]; if (u > 0 && u < near && x * x + y * y + z * z < r * r) { near = u; best = { k: kind, i, p: [c[0], c[1] + r * .8, c[2]] }; } }); return best; };
  if (k === 'copy') { const h = M.partAt(O, D); return h ? { k: 'part', i: h.i, p: h.p } : null; }
  if (k === 'tree') { const b = M.branchAt(O, D); return b < 0 ? null : { k: 'br', i: b, p: M.mids[b] }; }
  if (k === 'rule') return ball([0, 1, 2, 3].map(M.at), .27, 'base');
  if (k === 'needles') return ball(M.tubesAt, .16, 'tube') || ball(M.centres, M.R, 'needle');
  if (k === 'machine') return ball(M.heads, .13, 'old');
  if (k === 'stem') return ball([M.pairAt], .24, 'pair');
  if (k === 'you') { const i = M.threadAt(O, D); return i < 0 ? null : { k: 'thread', i, p: M.topOf(i) }; }
  if (k === 'fields') { const t = (M.beds[0][1] - O.y) / D.y; if (t > 0) for (let i = 0; i < 3; i++) { const b = M.beds[i], x = O.x + D.x * t - b[0], z = O.z + D.z * t - b[2]; if (x * x + z * z < M.R * M.R) return { k: 'bed', i, p: [b[0], b[1] + .22, b[2]] }; } }
  return null;
}
function pickPos(h) { return h ? h.p : null; }
const pickText = h => (h.k === 'br' ? (h.i === X.br ? [T('t.back'), ''] : [seqOf(TREE3.branches[h.i].from) + ' → ' + seqOf(TREE3.branches[h.i].to), T('t.nswaps', TREE3.branches[h.i].muts.length)]) : h.k === 'tube' || h.k === 'old' || h.k === 'base' ? [LET4[h.i], T('p.' + h.k + (h.k === 'base' ? h.i % 2 : ''))] : h.k === 'thread' ? [T(h.i < 23 ? 'p.mother' : 'p.father', GL.sets.you.thread(h.i).name), T('p.letters', GL.sets.you.thread(h.i).ln, GL.sets.you.thread(h.i).fresh)] : [T('p.' + h.k + h.i), T('p.' + h.k + h.i + '.what')]);
function choosePick(h) {
  if (!h) return; if (h.k === 'br') setBr(h.i === X.br ? -1 : h.i, true);
  else if (h.k === 'old') setCtl('machine', 'let', String(h.i));
  else if (h.k === 'tube') setCtl('needles', 'let', String(h.i));
  else if (h.k === 'needle') { const v = cv('needles', 'let'), l = v === 'mix' ? 0 : +v; setCtl('needles', 'let', String(v === 'mix' ? h.i ? 1 : 2 : l ^ (h.i ? 1 : 2))); }
  else if (h.k === 'pair') setCtl('stem', 'step', String((+cv('stem', 'step') + 1) % 3));
  else if (h.k === 'bed' && !XR.on) flyTo(view('fields', 'f' + (h.i + 1)), 1.7);
  else if (h.k === 'part') setCtl('copy', 'view', ['site', 'proof', 'default', 'ring'][h.i]);
}
const XR_PICK_SET = 'tree';
// the names: the branch picked
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if (k === 'tree' && isBr(X.br)) { const B = TREE3.branches[X.br]; add(k, () => GL.sets.tree.mids[X.br], seqOf(B.from) + ' → ' + seqOf(B.to), '', 'amb'); }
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
//#use frameLife pageIdle LOAD loadStep warm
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
    updateStoryDOM(ts); cardFit(ST.items.find(x => x.ch === curCh), ts);   // (this story's own: the card's height)
    updateTimeline(APP.t, APP.playing); if (!xr) namesFit();
  } else {
    const pn = performance.now();
    if (CARD.on) cardFit();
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
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, tSet)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// The page's own look, a film's (from The living network, packages/airports3d): dark glass and light words whichever of the shell's looks the
// device has, the card as tall as what it says so far. The rules stand in #labels, which the shell empties when the story goes.
function pageCss() { return `
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; overflow: clip; }   /* (clip: nothing can scroll it; hidden for an old browser) */
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story .credits { font-size: 12px; margin: 0; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#track .name { transform: none; transition: opacity 0.25s; }
`; }
function pageLook() {
  const el = document.createElement('div'), css = document.createElement('style'); css.textContent = pageCss();
  el.style.cssText = 'position: absolute; inset: 0; background: linear-gradient(to top, rgba(3, 3, 9, 0.86), rgba(3, 3, 9, 0.70) 44px, rgba(3, 3, 9, 0.28) 92px, rgba(3, 3, 9, 0) 150px), linear-gradient(to bottom, rgba(3, 3, 9, 0.6), rgba(3, 3, 9, 0.32) 40px, rgba(3, 3, 9, 0) 90px)';
  $('#labels').prepend(css, el); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { NAMES.at = ''; CARD.n = -1; PAGE.wake = 1; });
}
// The chapters' names under the timeline, none over another: each at its tick, moved left where the next one's needs the
// room, and left out where there is still none (the chapter on show keeps its name)
function namesFit() {
  const tr = $('#track'), W = tr.clientWidth, cur = (CH.find(c => APP.t >= c.na && APP.t < c.nb) || CH[CH.length - 1]).key;
  if (!W || CH.length < 2) return;
  if (cur === NAMES.k && NAMES.at === W + LANG && NAMES.els && NAMES.els[0].isConnected) return;
  if (NAMES.at !== W + LANG || !NAMES.els || !NAMES.els[0].isConnected) { NAMES.els = [...tr.querySelectorAll('.name')]; NAMES.w = NAMES.els.map(e => e.offsetWidth * 1.06 + 2); }   // (the one on show is bold, a little wider)
  NAMES.k = cur; NAMES.at = W + LANG;
  const E = NAMES.els, w = NAMES.w, x = E.map(e => parseFloat(e.style.left) / 100 * W), at = x.map(v => v + 4), on = E.map(() => true), gap = 9;
  for (let i = E.length - 1, end = W; i >= 0; i--) { at[i] = Math.max(x[i] - w[i] * 0.72, Math.min(at[i], end - w[i])); end = at[i] - gap; }
  const now = E.findIndex(e => e.dataset.k === cur);
  for (let i = 0, end = -1e9; i < E.length; i++) { on[i] = i === now || (at[i] >= end - 1 && !(now > i && at[i] + w[i] + gap > at[now] + 1)); if (on[i]) end = at[i] + w[i] + gap; }
  E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i]).toFixed(1)}px)`; e.style.opacity = on[i] ? '' : 0; });
}
// the card: its height the last line's foot, a moment before the voice gets there
function cardFit(it, t) {
  const p = $('#panel'), on = APP.mode === 'story' && GL.wide && !GL.bare && !document.body.classList.contains('arr-ed'), C = CARD;
  if (!on) { if (C.on) { C.on = false; C.n = -1; delete p.dataset.card; p.style.height = p.style.opacity = ''; } return; }
  const leap = Math.abs(t - C.t) > 0.6; C.t = t;      // (a jump along the timeline: the new card stands at once)
  // (the card is half a second ahead of the voice: it has made room by the time a line comes in)
  const due = e => e.o > 0 || (t > e.at - 0.5 && t < e.at);
  let n = 0;
  for (const e of it.els) if (due(e)) n++;
  const row = $('#slides'), s = (row && row.dataset.s) || '', w = window.innerWidth, h = window.innerHeight;
  if (C.on && C.ch === it && C.n === n && C.w === w && C.h === h && C.s === s) return;
  const first = !C.on || leap; Object.assign(C, { on: true, ch: it, n, w, h, s });
  p.dataset.card = '';
  const cs = getComputedStyle(p), most = parseFloat(cs.maxHeight) || 1e9, foot = parseFloat(cs.paddingBottom) + (row && !row.hidden ? row.offsetHeight + 10 : 0), end = el => { const b = el.closest('ul') || el; return b.offsetTop + b.offsetHeight; };
  let to = 0, all = 0;
  for (const e of it.els) { const y = end(e.el); all = Math.max(all, y); if (due(e)) to = Math.max(to, y); }
  if (all + foot > most + 1) delete p.dataset.card;   // (too low a window: it scrolls)
  if (first) p.style.transition = 'none';
  if (to) p.style.height = Math.round(Math.min(p.dataset.card === undefined ? all + foot + 40 : to + foot, most)) + 'px';
  p.style.opacity = to ? 1 : 0;
  if (first) { void p.offsetHeight; p.style.transition = ''; }
}

function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0); else GL.renderer.setClearColor(0x030309, 1);
}
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)], [l, () => LK.settle(GL.renderer, GL.sets[k].group)]); });   // (settle: this story's own step)
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => LENS.warm(GL.renderer) === true, true],   // (this story's own step)
    ['Getting every scene ready', () => SIGHT.step(), true],   // (this story's own step)
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); exploreGlide(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); pageLook(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// (explore mode opens on the camera of the story, and says which view it is: a slow glide there, so that both are true)
function exploreGlide() { const enter = APP.enterExplore; APP.enterExplore = function () { const was = this.mode; enter.call(this); if (was !== 'explore' && !XR.on) flyTo(view(X.scene, viewCam(X.scene) || 'default'), 3.4); }; }
});
