// All the way in 3 (src/SPEC.md): one unbroken zoom from the whole Earth to the double helix. Helpers, not a set: pasted
// after facts.js and geodata.js and before every set (src/build.mjs), so each set file may use them; the engine
// (engine/e2_scene.js) calls diveApply once a frame, and so do src/harness.html and src/test-dive3.mjs.
//   One number: Z = log10 W, W the view's width in metres (2 view units: on a page the camera stands 3.5 units from the
//   focus with a 32 degree view; in a headset a unit is 0.36 m). Z is a pure function of story time (diveZ), built from its
//   rate (diveClock), and explore's walk is the same path with another Z.
//   One fixed point: the focus, one base pair of the albumin gene, is the origin of every level's frame as drawn: each set
//   stores x - F (F: the focus in its frame, diveFrames, float64) and its group sits at 0 with scale 10^(L - Z).
//   The levels (DIVE_CHAIN) hang inside one group, DIVE.root, turned about the focus by the view's tilt (diveTilt) and,
//   on a page, a slow turn about up (diveAz). The scale (scale.js) hangs in GL.world beside it.
// The bands, the clock, the tilt, the turn and the frames are dive's, line for line (packages/dive/src/sets/dive.js): test A
// compares the two at 50 times, and dive never changes. What this file does not hold is everything drawn: the light, the
// medium, the haze, the cut and the output are look.js's (D3), the places places.js's (PL).

// ------------------------------------------------------------------------------------------------- the bands --
// The bands (this comment and the next are dive's; its sections: packages/dive/src/SPEC.md): Z from z0 to z1 over story seconds t0 to t1. The times are the narration's (WP9): each band as
// long as its spoken lines need at narrate.mjs's even pace (engine/e3_story.js, DIVE_SAY and DIVE_CUES), plus a little
// quiet (2.5 s more for the Earth, so the first ramp stays gentle; 2 s for the park; 0.5 s for the helix); the chromatin
// and helix bands meet at -7.6, not -7.7 (an anchor moved by 0.1, never the words), so the helix band's rate stays above
// 0.033 a second (0.03 on the recording's clock). diveCheck must still pass. key: the chapter's key; name: the chapter's name (the timeline,
// the scale's read-out); set: the level in detail.
const DIVE_BANDS = [
  { key: 'earth', name: 'The Earth', z0: 7.3, z1: 6.0, t0: 0, t1: 20, set: 'globe' },
  { key: 'river', name: 'A river in Europe', z0: 6.0, z1: 4.6, t0: 20, t1: 33.5, set: 'region' },
  { key: 'city', name: 'The city', z0: 4.6, z1: 3.0, t0: 33.5, t1: 51, set: 'city' },
  { key: 'park', name: 'A park, one person', z0: 3.0, z1: 0.3, t0: 51, t1: 73.5, set: 'park' },
  { key: 'skin', name: 'Through the skin', z0: 0.3, z1: -1.0, t0: 73.5, t1: 93, set: 'body' },
  { key: 'liver', name: 'The liver', z0: -1.0, z1: -2.0, t0: 93, t1: 109.5, set: 'liver' },
  { key: 'lobules', name: 'Lobules', z0: -2.0, z1: -3.4, t0: 109.5, t1: 128.5, set: 'lobule' },
  { key: 'cells', name: 'Among the cells', z0: -3.4, z1: -4.5, t0: 128.5, t1: 145.5, set: 'lobule' },
  { key: 'cell', name: 'Inside one cell', z0: -4.5, z1: -5.3, t0: 145.5, t1: 163.5, set: 'cell' },
  { key: 'nucleus', name: 'The nucleus', z0: -5.3, z1: -6.6, t0: 163.5, t1: 188, set: 'nucleus' },
  { key: 'chromatin', name: 'Chromatin', z0: -6.6, z1: -7.6, t0: 188, t1: 208, set: 'chromatin' },
  { key: 'helix', name: 'The double helix', z0: -7.6, z1: -8.4, t0: 208, t1: 232.5, set: 'helix' },
];
// the comfort band (section 1): decades a second, decades a second squared; the end ramps' length (s)
const DIVE_RATE = { min: 0.03, max: 0.15, acc: 0.02, accEnd: 0.04, end: 3, slope: 0.08 };
// the levels, outermost first: each the child of the one before (section 3, "The chain"); the frame whose +y is the
// content's up (Vienna's local vertical): the first level below the globe
const DIVE_CHAIN = ['globe', 'region', 'city', 'park', 'picnic', 'body', 'liver', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix'];
const DIVE_REF = 'region';
// each level's size key in FACTS: L = log10 FACTS[key].n (the set declares L and Lkey; test D checks they agree)
const DIVE_LKEY = { globe: 'size_earth', region: 'size_region', city: 'size_city', park: 'size_park', picnic: 'size_picnic',
  body: 'size_person', liver: 'size_liver', lobule: 'size_lobule', cell: 'size_hepatocyte', nucleus: 'size_nucleus',
  chromatin: 'size_chromatin_view', helix: 'size_helix_view' };
// colours the scale and the page's own timeline take (dive's; what the sets draw is look.js's)
const DCOL = { globe: '#2f6db0', region: '#4f8f68', city: '#c9a86a', park: '#6aa84f', picnic: '#d9b38c', body: '#e8a090',
  liver: '#a8443a', lobule: '#c8665e', cell: '#dc937f', nucleus: '#8a78d8', chromatin: '#b39af0', helix: '#ffd27a',
  scale: '#e8f1ff', faint: '#8fa3bd', lit: '#ffd27a' };
// the numbers: FACTS[key].n (1 if missing), its log10
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

// ------------------------------------------------------------------------------------------------- the clock --
// Built from the rate (section 1): each band a constant rate r_i; at each boundary r changes along a symmetric cosine
// ramp of half-width h = max(2, |dr| pi / slope) seconds centred on it; the first band starts with a cosine ramp from 0
// over 3 s and the last ends with one to 0. The rates are solved (a tridiagonal system, h refined until it settles) so
// every band's integral is its decades: every anchor (t_i, Z_i) is hit. The result is a table of pieces, each a cosine
// ramp from r0 to r1 over w seconds (a constant piece has r0 = r1), with Z at its start: diveZ and diveRate are closed
// forms. Pure: no state, nothing integrated over frames.
function diveClock(B) {
  const n = B.length, D = B.map(b => b.t1 - b.t0), d = B.map(b => b.z0 - b.z1), c = 0.5 - 1 / Math.PI, E = DIVE_RATE.end;
  let h = new Array(Math.max(0, n - 1)).fill(2), r = d.map((x, i) => x / D[i]);
  for (let it = 0; it < 60; it++) {
    const a = [], b = [], cc = [];
    for (let i = 0; i < n; i++) {
      const hL = i > 0 ? h[i - 1] : 0, hR = i < n - 1 ? h[i] : 0;
      a[i] = c * hL; cc[i] = c * hR;
      b[i] = D[i] - c * hL - c * hR - (i === 0 ? E / 2 : 0) - (i === n - 1 ? E / 2 : 0);
    }
    // (Thomas: a r_{i-1} + b r_i + cc r_{i+1} = d)
    const cp = [], dp = [];
    for (let i = 0; i < n; i++) {
      const m = b[i] - (i ? a[i] * cp[i - 1] : 0);
      cp[i] = cc[i] / m; dp[i] = (d[i] - (i ? a[i] * dp[i - 1] : 0)) / m;
    }
    const nr = new Array(n);
    for (let i = n - 1; i >= 0; i--) nr[i] = dp[i] - (i < n - 1 ? cp[i] * nr[i + 1] : 0);
    const nh = h.map((_, i) => Math.max(2, Math.abs(nr[i + 1] - nr[i]) * Math.PI / DIVE_RATE.slope));
    const moved = nh.reduce((m, x, i) => Math.max(m, Math.abs(x - h[i])), 0);
    r = nr; h = nh;
    if (moved < 1e-13) break;
  }
  // the pieces, in time order
  const P = [], T = B[n - 1].t1;
  const piece = (t0, w, r0, r1) => { if (w > 0) P.push({ t0, w, r0, r1, z0: 0 }); };
  let t = B[0].t0;
  piece(t, E, 0, r[0]); t += E;
  for (let i = 0; i < n; i++) {
    const end = i < n - 1 ? B[i].t1 - h[i] : T - E;
    piece(t, end - t, r[i], r[i]); t = end;
    if (i < n - 1) { piece(t, 2 * h[i], r[i], r[i + 1]); t += 2 * h[i]; }
  }
  piece(t, E, r[n - 1], 0);
  let z = B[0].z0;
  for (const p of P) { p.z0 = z; z -= diveInt(p, p.w); }
  return { P, T, r, h, z0: B[0].z0, z1: z, bands: B };
}
// the integral of a piece's rate over its first s seconds, its rate there, and the rate's slope there
const diveInt = (p, s) => p.r0 * s + (p.r1 - p.r0) * (s / 2 - p.w / (2 * Math.PI) * Math.sin(Math.PI * s / p.w));
const diveR = (p, s) => p.r0 + (p.r1 - p.r0) * (1 - Math.cos(Math.PI * s / p.w)) / 2;
const diveA = (p, s) => (p.r1 - p.r0) * Math.PI / (2 * p.w) * Math.sin(Math.PI * s / p.w);
function divePiece(C, t) {
  const P = C.P;
  let lo = 0, hi = P.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P[m].t0 <= t) lo = m; else hi = m - 1; }
  return P[lo];
}
let DIVE_CLOCK = diveClock(DIVE_BANDS);
// Z at story time t (clamped to the story), its rate r = -dZ/dt, and dr/dt
function diveZ(t, C = DIVE_CLOCK) {
  if (!(t > 0)) return C.z0;
  if (t >= C.T) return C.z1;
  const p = divePiece(C, t);
  return p.z0 - diveInt(p, Math.min(t - p.t0, p.w));
}
function diveRate(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveR(p, Math.min(t - p.t0, p.w));
}
function diveAccel(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveA(p, Math.min(t - p.t0, p.w));
}
// the story time at which Z passes z (the inverse: bisection on the falling Z), for jumps and pictures
function diveTAt(z, C = DIVE_CLOCK) {
  let a = 0, b = C.T;
  if (z >= C.z0) return 0;
  if (z <= C.z1) return C.T;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (diveZ(m, C) > z) a = m; else b = m; }
  return (a + b) / 2;
}
// the band at Z (the last whose z1 is below it), and the band at story time t
const diveBandAtZ = z => DIVE_BANDS.find(b => z > b.z1) || DIVE_BANDS[DIVE_BANDS.length - 1];
const diveBandAtT = t => DIVE_BANDS.find(b => t < b.t1) || DIVE_BANDS[DIVE_BANDS.length - 1];
// The comfort band, asserted at load (a console warning, as zoom's zoomCheck) and by test A: sampled every dt seconds.
// Returns { ok, msgs, rMin, rMax, aMax, aEnd, anchors (worst miss) }.
function diveCheck(C = DIVE_CLOCK, dt = 0.01, warn = true) {
  const R = DIVE_RATE, E = R.end, msgs = [], T = C.T;
  let rMin = Infinity, rMax = 0, aMax = 0, aEnd = 0, pos = true;
  for (let t = dt; t < T; t += dt) {
    const r = diveRate(t, C), a = Math.abs(diveAccel(t, C));
    if (!(r > 0) && t < T - dt / 2) pos = false;   // (the sampling's own sum can land on T itself, where r is 0)
    if (t >= E && t <= T - E) { rMin = Math.min(rMin, r); rMax = Math.max(rMax, r); aMax = Math.max(aMax, a); } else aEnd = Math.max(aEnd, a);
  }
  let miss = 0;
  for (const b of C.bands) miss = Math.max(miss, Math.abs(diveZ(b.t0, C) - b.z0), Math.abs(diveZ(b.t1, C) - b.z1));
  if (!pos) msgs.push('the rate is not positive everywhere on (0, T)');
  if (rMin < R.min - 1e-9) msgs.push(`the rate falls to ${rMin.toFixed(4)} decades a second (at least ${R.min})`);
  if (rMax > R.max + 1e-9) msgs.push(`the rate reaches ${rMax.toFixed(4)} decades a second (at most ${R.max})`);
  if (aMax > R.acc + 1e-9) msgs.push(`the rate changes at ${aMax.toFixed(4)} decades/s² (at most ${R.acc})`);
  if (aEnd > R.accEnd + 1e-9) msgs.push(`the end ramps change the rate at ${aEnd.toFixed(4)} decades/s² (at most ${R.accEnd})`);
  if (miss > 1e-9) msgs.push(`an anchor is missed by ${miss.toExponential(2)} decades`);
  if (Math.abs(diveZ(0, C) - 7.3) > 1e-9 || Math.abs(diveZ(T, C) + 8.4) > 1e-9) msgs.push('Z does not run from 7.3 to -8.4');
  if (warn && msgs.length && typeof console !== 'undefined') console.warn('dive: ' + msgs.join('; '));
  return { ok: !msgs.length, msgs, rMin, rMax, aMax, aEnd, miss };
}

// --------------------------------------------------------------------------------------------- tilt and turn --
// E(Z), the view's elevation over the content's ground, degrees (section 3): 90 (straight down) for Z >= 6, easing
// (smootherstep in Z) to 55 at Z = 4, then 55 to the end
function diveTilt(Z) {
  if (Z >= 6) return 90;
  if (Z <= 4) return 55;
  const x = (6 - Z) / 2, s = x * x * x * (x * (6 * x - 15) + 10);
  return 90 - 35 * s;
}
// the page's slow turn about the content's up, degrees (at most 0.15 decades a second x 8 = 1.2 degrees a second; none
// in a headset): a function of Z, so explore turns the same way
const diveAz = Z => 8 * (7.3 - Z);
// and at its end the page's view swings round the focus and down to about the height of your eyes round it, leaning a little: the DNA, till then side on, runs
// from the lower right into the depth, and its reader stands behind it. This story's own: the tilt and the turn above are the first story's. Degrees; from, to: Z
const DIVE_SWING = { turn: -32, tilt: -28, lean: 10, from: -7.15, to: -8.1 };
const diveSwing = Z => { const x = Math.min(1, Math.max(0, (DIVE_SWING.from - Z) / (DIVE_SWING.from - DIVE_SWING.to))); return x * x * x * (x * (6 * x - 15) + 10); };

// ------------------------------------------------------------------------------------------------- frames --
// small quaternion helpers on [x, y, z, w] (float64)
const dqMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const dqInv = q => { const n = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]; return [-q[0] / n, -q[1] / n, -q[2] / n, q[3] / n]; };
function dqRot(q, v) {
  const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
}
// a quaternion from an orthonormal basis (the columns X, Y, Z: where the frame's axes point in its parent)
function dqBasis(X, Y, Z) {
  const m00 = X[0], m01 = Y[0], m02 = Z[0], m10 = X[1], m11 = Y[1], m12 = Z[1], m20 = X[2], m21 = Y[2], m22 = Z[2], tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}
// Compose the chain (section 3, "Contract for composing"), float64: each set gives L (log10 of its unit ball's width in
// metres) and child { at, q }: where its child's origin sits in its own units, and how the child's frame is turned (the
// leaf's child.at is the focus itself). F[k]: the focus in level k's own units; Q[k]: level k's turn in the content
// frame (DIVE_REF's frame: +y is up). Returns { F, Q }.
function diveFrames(S) {
  const C = DIVE_CHAIN, n = C.length, F = {}, Qg = {}, Q = {};
  let f = S[C[n - 1]].child.at.slice();
  F[C[n - 1]] = f;
  for (let i = n - 2; i >= 0; i--) {
    const p = S[C[i]], ch = p.child, k = Math.pow(10, S[C[i + 1]].L - p.L), v = dqRot(ch.q || [0, 0, 0, 1], f);
    f = [ch.at[0] + k * v[0], ch.at[1] + k * v[1], ch.at[2] + k * v[2]];
    F[C[i]] = f;
  }
  Qg[C[0]] = [0, 0, 0, 1];
  for (let i = 1; i < n; i++) Qg[C[i]] = dqMul(Qg[C[i - 1]], S[C[i - 1]].child.q || [0, 0, 0, 1]);
  const ri = dqInv(Qg[DIVE_REF] || Qg[C[0]]);
  for (const k of C) Q[k] = dqMul(ri, Qg[k]);
  return { F, Q };
}

// ------------------------------------------------------------------------------------------------ the chain --
// The person's own frame P (metres): x to the person's left, y to the crown, z up (a person lies on the back, the head to
// the north-west). Rows of DIVE_R: content x (east), y (up), z (south) from P. The body's level has its origin half a unit
// under the blanket's top (PL.geo.bodyGy), its unit half the person's height.
const DIVE_R = [[Math.SQRT1_2, -Math.SQRT1_2, 0], [0, 0, 1], [-Math.SQRT1_2, -Math.SQRT1_2, 0]];
const diveRotP = v => DIVE_R.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const diveUnrotP = v => [0, 1, 2].map(i => DIVE_R[0][i] * v[0] + DIVE_R[1][i] * v[1] + DIVE_R[2][i] * v[2]);
const diveBodyO = () => PL.body.blanketTop - PL.geo.bodyGy * ZF('size_person') / 2;   // (the origin's z in P)
const diveToBody = p => diveRotP([p[0], p[1], p[2] - diveBodyO()]).map(v => v / (ZF('size_person') / 2));
const diveFromBody = q => { const p = diveUnrotP(q.map(v => v * ZF('size_person') / 2)); return [p[0], p[1], p[2] + diveBodyO()]; };
// Where each level's child stands in it: { at, q, r }, every set's `child` (SETS.x: child: diveChild('x')). One place for
// the whole chain, so replacing a set file never moves the focus. The numbers are PL's and FACTS'; the inner ones dive's.
// r: the child's drawn extent in the child's units, for test D, where its unit ball would say too much.
const DIVE_AXES = () => (typeof PL.geo.axes === 'function' ? PL.geo.axes() : PL.geo.axes);
const DIVE_CHILD = {
  // the region under Vienna, its +y the local up, -z north, its ground gy of its units over its origin
  globe(k) { const { V, E, N } = DIVE_AXES(), g = PL.geo.gy; return { at: V.map(x => x * (1 - g * k)), q: dqBasis(E, V, N.map(x => -x)) }; },
  region: k => ({ at: [0, PL.geo.gy - PL.geo.gy * k, 0] }),
  city(k) { const s = PL.geo.city(PL.geo.spot[0], PL.geo.spot[1]); return { at: [s[0], PL.geo.gy - PL.geo.gy * k, s[2]] }; },
  park: k => ({ at: [0, PL.geo.gy - PL.geo.gy * k, 0] }),
  picnic(k) { const b = PL.geo.blanket, bt = Array.isArray(b) ? b[2] : (b && b.thick) || 0.012; return { at: [0, PL.geo.gy + bt / (ZF('size_picnic') / 2) - PL.geo.bodyGy * k, 0] }; },
  // (the liver's middle; what is drawn of it over the focus is the dome, so its ball ends inside the wall)
  body: () => ({ at: diveToBody(PL.body.C), r: PL.body.Rd / (ZF('size_liver') / 2) }),
  liver: () => ({ at: diveRotP([0, 1, 2].map(i => PL.body.lobule0[i] - PL.body.C[i])).map(v => v / (ZF('size_liver') / 2)) }),
  lobule: () => ({ at: [0.68, 0.64, 0] }),   // (our cell: 0.34 of a lobule from its vein, 0.32 up)
  cell: () => ({ at: [0, 0.42, 0] }),        // (the nucleus, high in our cell)
  nucleus(k) { const F = PL.nuc.DNUC.Fn; return { at: [F[0], F[1] - PL.nuc.DNUC.fy * k, F[2]] }; },
  chromatin: k => ({ at: [0, PL.nuc.DNUC.fy - PL.nuc.DNUC.fy * k, 0] }),
  helix: () => ({ at: [0, PL.nuc.DNUC.fy, 0] }),   // (the leaf's: the focus itself)
};
function diveChild(key) {
  const i = DIVE_CHAIN.indexOf(key), next = DIVE_CHAIN[i + 1], k = next ? Math.pow(10, ZL(DIVE_LKEY[next]) - ZL(DIVE_LKEY[key])) : 1;
  return Object.assign({ q: [0, 0, 0, 1] }, DIVE_CHILD[key](k));
}

// ------------------------------------------------------------------------------------------------ the frame --
// The kit joined to the story's one uniform object: K.U is D3.u (the kit's own two, uPx and uTime, move into it, the same
// objects), so a set reads and shares every number through K.U.
function diveKit(K) { D3.u.uPx = K.U.uPx; D3.u.uTime = K.U.uTime; K.U = D3.u; return K; }
// DIVE.seat (metres): around you, the headset's one way: the focus 1.2 m ahead and 0.7 m under your eyes, a unit 0.36 m
// (XR.baseR); on a page the camera stands 3.5 units from the focus. DIVE.far: the far sphere, units; DIVE.air: how
// far off you see a ground outdoors, units (as D3.AIR: past it the haze has taken it).
const DIVE = {
  get u() { return D3.u; },   // (the scale's: DIVE.u.uZ)
  z: 7.3, root: null, sets: null, F: null, Q: null, E: 90, az: 0, xr: false, ar: false, sur: { on: false }, far: 12 / 0.36, air: 400,
  seat: { ahead: 1.2, below: 0.7, m: 0.36, page: 3.5 }, eye: [0, 0, 1], bg: null, light: { az: 0, xr: false, ar: false, linear: false, eye: null, near: .05, far: 50 },
};
// (the seat in the content's frame, view units: an array that also answers to x, y, z)
DIVE.light.eye = Object.assign([0, 0, 3.5], { x: 0, y: 0, z: 3.5 });
// Set up (once, at load, before any set builds): sets is { key: set } for every level of DIVE_CHAIN (made by SETS[k](K),
// cheap); root the group they hang in. Composes the frames and gives each set DIVE.F[k] (diveBuild builds them after).
function diveSetup(K, sets, root) {
  DIVE.sets = sets; DIVE.root = root;
  const fr = diveFrames(sets);
  DIVE.F = fr.F; DIVE.Q = fr.Q;
  for (const k of DIVE_CHAIN) { const s = sets[k]; s.F = fr.F[k]; s.group.position.set(0, 0, 0); s.group.quaternion.set(...fr.Q[k]); }
  return fr;
}
// every data file the sets name, once each: what FORMS.load fetches in the first load step; first the places' tables, which PL reads (src/tables.mjs)
const diveFiles = sets => [...new Set(['places'].concat(DIVE_CHAIN.flatMap(k => sets[k].files || []), AROUND.files))];
// the files are in: the land's heights to PL, before any set builds, and the backdrop, the medium's colour behind everything
// (inside of a ball at the far sphere, drawn after all that is whole, so it only pays where nothing is; none in AR)
function diveGround() {
  PL.setGround(FORMS.anchor('ground'));
  if (DIVE.bg) return;
  const g = new THREE.SphereGeometry(DIVE.far, 24, 16); g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 };
  const m = DIVE.bg = new THREE.Mesh(g, D3.mat('haze', { geo: g })); while (D3.lean && D3.lean(m.material));
  D3.outside([m.material]); m.name = 'd3:back'; m.frustumCulled = false; m.renderOrder = 1000; if (D3.hook) D3.hook(m); DIVE.root.add(m);
}
// The load's turns (e7_app.js, loadStep): in a headset about 4 ms after each displayed frame, 40 ms a task on a page. Whatever
// builds at the load stops as soon as diveLate() says the turn is over and goes on in the next one (src/SPEC.md, "How a scene builds").
// Outside the load (the tests, the harness) a turn never ends.
const DIVE_TURN = { end: Infinity }, diveLate = () => performance.now() >= DIVE_TURN.end;
// a generator's work for this turn: its last result once it is done, null while there is more
function diveGo(run) { let r; do { r = run.next(); if (r.done) return r; } while (!diveLate()); return null; }
// the ground under the focus, metres over it (the lawn, the city's ground)
const diveFoot = () => PL.body.blanketTop - PL.body.Fo[2] - 0.012;
// inside a generator: const x = yield* diveOf(f(..)), whether f is a generator or gives its value at once
function* diveOf(v) { return v && typeof v.next === 'function' ? yield* v : v; }
// a model's materials, a step each: FORMS.figure(name, yield* diveMats(name, l => D3.mat(..)))
function* diveMats(name, make) { const M = []; for (let l = 0; l < FORMS.levels(name); l++) { M.push(make(l)); yield; } return l => M[l]; }
// what is built is drawn with texts of its own only, no word more than they need (D3.lean), a material a step
function* diveLean(...all) {
  const M = new Set(), add = m => { if (m && m.isMaterial) M.add(m); };
  for (const x of all) if (Array.isArray(x)) x.forEach(add); else if (x) x.traverse(o => { if (D3.hook) D3.hook(o); [].concat(o.material, (o.userData && o.userData.alt) || []).forEach(add); });
  if (D3.lean) for (const m of M) { while (D3.lean(m)) yield; yield; }
}
// one level's geometry, this turn's part of it: true while it has more. build() is best a generator, `*build(K, F) { .. yield; .. }`,
// with a yield after every 1 ms of work or less; one that returns true while it has more still does, a call a turn
function diveBuild(K, k) {
  const s = DIVE.sets[k], last = k === DIVE_CHAIN[DIVE_CHAIN.length - 1];   // (after the last level what surrounds you, sets/around.js)
  if (s.build && !s.stood) {
    if (!s.run) { const b = s.build(K, DIVE.F[k]); if (!b || typeof b.next !== 'function') { if (b === true) return true; } else s.run = b; }
    if (s.run && !diveGo(s.run)) return true;
  }
  s.run = null; s.stood = true; if (last && AROUND.build()) return true;
  if (!s.lean) s.lean = diveLean(s.group, s.mats, last && AROUND.group); return !diveGo(s.lean);
}
// a set's point sizes follow its scale: a material that shares the kit's uPx gets the set's own, uPx times s
function divePx(set, s) {
  const px = D3.u.uPx;
  if (!px) return;
  if (!set.dpx) { set.dpx = { value: px.value }; set.dpxN = -1; }
  if (set.dpxN !== set.mats.length) { for (const m of set.mats) if (m.uniforms && m.uniforms.uPx === px) m.uniforms.uPx = set.dpx; set.dpxN = set.mats.length; }
  set.dpx.value = px.value * s;
}
// Whether a level draws at Z (outermost first; i its place in the chain): by its own drawn(Z), if it has one, else from
// where it is 8 px across until its child's ball has passed the far sphere, with a third of a decade to spare (half a one
// outdoors, down to the park: what the child does not hold, its parent's ground, must be DIVE.air off, where the air has
// taken it, D3's AIR). A set's own
// counts(Z) must agree (draws 0 where it does not draw: test C).
const DIVE_PX = 370;   // one view unit at the focus, pixels a headset's eye (25 a degree)
function diveOn(i, Z) {
  const s = DIVE.sets[DIVE_CHAIN[i]], lf = s.L - Z;
  if (s.drawn) return !!s.drawn(Z);
  const n = DIVE.sets[DIVE_CHAIN[i + 1]];
  return lf >= Math.log10(8 / (2 * DIVE_PX)) && (!n || lf <= Math.log10(DIVE.far) + s.L - n.L + (i < 4 ? 0.5 : 0.3));
}
const _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0), _dvs = new THREE.Vector3();
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset: the
// content stands level round you, no page turn), ar (its AR: no medium, what is far fades to your room), eye ([x, y, z]:
// towards the eye from the focus, in the root's parent's frame; default [0, 0, 1]; a page's only), az (degrees more about
// the content's up), dE (degrees more tilt), linear (the lens finishes the picture), near, far (the depth of the camera that draws: a
// cut writes its own depth, uFarD) }. Turns the root about the focus,
// calls D3.apply (light, haze, slab, output) and gives each level its scale 10^(L - Z), whether it draws and, when it
// draws, its update. Pure in Z (and t for idle motion): seeking gives the same. No allocation.
// (what is outdoors, the levels before the liver, moves over it as one on the way in: PL.body.lift; here in view units)
const DIVE_LIVER = DIVE_CHAIN.indexOf('liver'), DIVE_LIFT = [0, 0, 0];
const DIVE_AKEY = DIVE_CHAIN.map(k => k + '_a');
function diveApply(Z, t, S, o = {}) {
  const sets = DIVE.sets, root = DIVE.root, U = D3.u, P = DIVE.seat, G = DIVE.light, e = G.eye, xr = !!o.xr;
  DIVE.z = Z; S.dz = Z; DIVE.xr = DIVE.sur.on = xr; DIVE.ar = !!(xr && o.ar);
  if (xr) {
    // around you the content stands level in the room (its up the room's up, its south towards you), whatever Z: the only
    // motion is the growth about the focus; the eye's elevation over the focus is the tilt's value
    DIVE.E = Math.atan2(P.below, P.ahead) * 180 / Math.PI; DIVE.az = 0;
    root.quaternion.identity();
    _dvs.set(0, P.below / P.m, P.ahead / P.m);
  } else {
    const w = diveSwing(Z), E = Math.max(5, Math.min(90, diveTilt(Z) + w * DIVE_SWING.tilt + (o.dE || 0))) * Math.PI / 180, az = (diveAz(Z) + w * DIVE_SWING.turn + (o.az || 0)) * Math.PI / 180;
    DIVE.E = E * 180 / Math.PI; DIVE.az = az * 180 / Math.PI;
    // the content's frame: up leans from the screen's up towards the eye by E; north is screen-up at E = 90
    const d = o.eye || DIVE.eye;
    _dvz.set(d[0], d[1], d[2]).normalize();
    _dvs.copy(_dvz).multiplyScalar(P.page);
    _dvy.set(0, 1, 0).addScaledVector(_dvz, -_dvz.y);
    if (_dvy.lengthSq() < 1e-8) _dvy.set(0, 0, -1);
    _dvy.normalize();
    const up = _dvx.copy(_dvz).multiplyScalar(Math.sin(E)).addScaledVector(_dvy, Math.cos(E));
    const south = _dvy.multiplyScalar(-Math.sin(E)).addScaledVector(_dvz, Math.cos(E));   // (-(north): north = up_s sinE - d cosE)
    const east = _dve.crossVectors(up, south);
    _dvm.makeBasis(east, up, south);
    root.quaternion.setFromRotationMatrix(_dvm).premultiply(_dvq.setFromAxisAngle(_dvz, -w * DIVE_SWING.lean * Math.PI / 180)).multiply(_dvq.setFromAxisAngle(_dva, az));
    _dvs.applyQuaternion(_dvq.copy(root.quaternion).invert());
  }
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  // (the two matrices are written here, the rest of D3.u by D3.apply: it is not given the root)
  U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
  e[0] = e.x = _dvs.x; e[1] = e.y = _dvs.y; e[2] = e.z = _dvs.z;
  G.az = DIVE.az; G.xr = xr; G.ar = DIVE.ar; G.linear = !!o.linear;
  G.near = o.near || .05; G.far = o.far || 50;
  D3.apply(Z, t, G);
  if (DIVE.bg) DIVE.bg.visible = !DIVE.ar;
  { const u = .002 * Math.pow(10, -Z); PL.body.lift(Z, xr && !DIVE.ar, DIVE_LIFT); for (let k = 0; k < 3; k++) DIVE_LIFT[k] *= u; }
  for (let i = 0; i < DIVE_CHAIN.length; i++) {
    const s = sets[DIVE_CHAIN[i]], sc = Math.pow(10, s.L - Z), on = diveOn(i, Z);
    s.group.visible = on;
    s.group.scale.setScalar(sc); if (i < DIVE_LIVER) s.group.position.set(DIVE_LIFT[0], DIVE_LIFT[1], DIVE_LIFT[2]);
    S[DIVE_AKEY[i]] = on ? 1 : 0;   // (keys made once: no string a frame)
    s.f = sc;
    if (s.mats) divePx(s, sc);
    if (on) s.update(S, t);
  }
  AROUND.apply(Z);
}
// the levels drawn at Z, outermost first
const diveDrawn = Z => DIVE_CHAIN.filter((k, i) => diveOn(i, Z));

// --------------------------------------------------------------------------------------- the bench's switches --
// Read through HOST.bench.ab, only in a bench job (a page without the bench gives the default): dive3.off (a comma list of
// levels and of the parts blanket, inner, cells and back, the backdrop, not to draw), dive3.asvr (an AR session drawn as VR), dive3.fill
// (a probe: one opaque layer over each eye at so many operations a pixel); what one part of the light costs is measured by dive3.probe
// (probe.js). This device's only, in memory; never in state().
function dive3Ab(name, dflt) { return typeof HOST === 'undefined' || !HOST.bench || !HOST.bench.ab ? dflt : HOST.bench.ab('dive3.' + name, dflt); }
const DIVE_PARTS = ['blanket', 'inner', 'cells', 'back', 'around'];
// what not to draw, after diveApply: a level by its key, a part by its group's name ('d3:blanket' and so on)
// (the levels and the backdrop are set again every frame by diveApply; the other parts are shown again here once they are let go)
const DIVE_WAS = { off: '', parts: null };
function diveOff(off) {
  off = off || ''; if (!off && !DIVE_WAS.off) return;
  const l = ',' + off + ',';
  if (off !== DIVE_WAS.off) {
    if (!DIVE_WAS.parts) { DIVE_WAS.parts = []; DIVE.root.traverse(o => { if (o.name !== 'd3:back' && DIVE_PARTS.includes(o.name.slice(3)) && o.name.startsWith('d3:')) DIVE_WAS.parts.push(o); }); }
    for (const o of DIVE_WAS.parts) o.visible = l.indexOf(',' + o.name.slice(3) + ',') < 0;
    DIVE_WAS.off = off;
  }
  for (const k of DIVE_CHAIN) if (l.indexOf(',' + k + ',') >= 0) DIVE.sets[k].group.visible = false;
  if (DIVE.bg) DIVE.bg.visible = l.indexOf(',back,') < 0 && (DIVE.bg.visible || (!DIVE.ar && /,(lobule|around),/.test(l)));   // (what takes the backdrop's place left out, that comes back)
}
// the probe: a triangle over the whole view, drawn last, opaque, that spends n operations a pixel (multiply and add, four
// channels a turn, so 8 a turn) and writes no depth; made the first time it is asked for
const DIVE_FILL = { m: null };
function diveFill(n, scene) {
  n = Math.max(0, Math.min(4000, +n || 0));
  if (!DIVE_FILL.m) {
    if (!n) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = new THREE.ShaderMaterial({ uniforms: { uN: { value: 0 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float uN; varying vec2 vQ; void main() { vec4 a = vec4(vQ, 0.3, 0.7); for (int i = 0; i < 500; i++) { if (float(i) >= uN) break; a = a * 0.99 + a.wxyz * 0.01; } gl_FragColor = vec4(0.05 + 0.1 * clamp(a.rgb, 0.0, 1.0), 1.0); }' });
    DIVE_FILL.m = new THREE.Mesh(g, m); DIVE_FILL.m.frustumCulled = false; DIVE_FILL.m.renderOrder = 2000; scene.add(DIVE_FILL.m);
  }
  DIVE_FILL.m.visible = n > 0; DIVE_FILL.m.material.uniforms.uN.value = n / 8;
}

// ------------------------------------------------------------------------------------------------ read-outs --
// The ruler's labels (section 6): 10^n metres, n from 7 to -10
const DIVE_RULER = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
// a number as toLocaleString('en-GB') writes it, up to three places after the point: 12,742. By hand, since the browser's own took 15 ms at
// its first call on a laptop (it reads its tables of the world's languages first): most of what the program's own start took
const diveNum = n => (n % 1 ? String(n) : String(n).replace(/\B(?=(?:\d{3})+$)/g, ','));
// the view's width in words, on a 1-2-5 ladder ("about 3 km"), for the read-outs
function diveSize(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  let u = U[U.length - 1];
  for (const x of U) if (m >= x[0] * 0.95) { u = x; break; }
  const v = m / u[0], e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e), g = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  const n = g * Math.pow(10, e);
  return `about ${n >= 1 ? diveNum(Math.round(n)) : String(+n.toPrecision(1))} ${u[1]}`;
}

// the one line both panels say of it (never the band's name before it: "The nucleus: about 1 µm across" read as the nucleus's own size)
const diveView = m => `This view: ${diveSize(m)} across`;

// the area of a disc of radius rho whose centre is c from the centre of a disc of radius v, inside it, as a fraction of
// the second disc's area
function diveDiscCover(c, rho, v = 1) {
  if (rho <= 0) return 0;
  if (c + v <= rho) return 1;
  if (c + rho <= v) return (rho * rho) / (v * v);
  if (c >= rho + v) return 0;
  const a = rho * rho * Math.acos(clampD((c * c + rho * rho - v * v) / (2 * c * rho))) + v * v * Math.acos(clampD((c * c + v * v - rho * rho) / (2 * c * v)))
    - 0.5 * Math.sqrt(Math.max(0, (-c + rho + v) * (c + rho - v) * (c - rho + v) * (c + rho + v)));
  return a / (Math.PI * v * v);
}
const clampD = x => (x < -1 ? -1 : x > 1 ? 1 : x);
