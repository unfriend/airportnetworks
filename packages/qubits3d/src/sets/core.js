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
