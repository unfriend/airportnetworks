// The person (WP5; src/SPEC.md sections 2 to 5, band 5 "Through the skin"): one generic figure lying on its back on the
// blanket, head to the north-west, no face; its skin turns to glass at the middle once it is over a third of the view
// (a fresnel rim stays: the outline never goes) and shows micro's organ models inside (ORGAN3D: lungs, heart, stomach,
// spleen, pancreas, kidneys, bowel, bladder; the liver is liver.js's own); then the section plane comes down through the
// wall of the right upper abdomen, and its cut face shows the wall's layers by their depth under the skin (skin, fat,
// muscle, the fat and the peritoneum under it), leaving open where the liver lies (liver.js).
//   The figure: our own, in the proportions of lbi's body.js figure (its torso rings, joints and limb radii, re-posed
// lying with the arms along the sides), one closed surface (a distance field polygonised by surface nets here, so the
// glass skin has no inner faces), at two levels of detail. lbi's body.js itself (DUSE_LBI_BODY) is not used: its figure
// is a standing PET scan with the arms raised.
//   Frames. DBODY.P (metres, as drawn for a 1.7 m person and scaled by FACTS size_person): x the person's left, y towards
// the crown, z forwards (anterior); lying on the back, so P's z is the content's up, P's y points north-west and P's x
// north-east (DBODY.R). The body frame: one unit is size_person / 2, axes the content's (the picnic's child.q is the
// identity; the person is turned here), its origin straight under the person's middle, DBODY.d0 under the blanket (so
// the body's ball is under the section plane until the person fills the view: test D). DBODY.blanket: the blanket's top
// under the person's middle, in body units (the picnic places the body by it).
//   The focus (src/SPEC.md section 3): straight under the top of the liver's dome (liver.js), DBODY.Dl (six lobules)
// under its capsule, about wall_depth (FACTS) under the skin of the right upper abdomen. The liver's origin (the body's
// child) is the centre of that dome, DBODY.Rd under its top: the liver's ball sits inside the trunk.
// Drawing numbers below (the rings, joints, organ places and sizes, the layers' shares of the wall) are illustrative.

// The look review (December 2026): each switch below turns one costlier part of the cut face off in one line (the liver
// band is the GPU's dearest; measure on the headset before keeping)
// (each also read through the bench, dxAb in dive.js: dive2.veil, dive2.dome, dive2.fat; false there takes its define out)
const DX_BODY_VEIL = true;   // the cut arrives as a veil: see-through at its rim for its first quarter decade (blended)
const DX_BODY_DOME = true;   // the liver's glossy dome seen through the last of the wall (a sqrt and a pow a pixel where it shows)
const DX_BODY_FAT = true;    // the fat as lobules with pale septa (four sines a pixel; the added part only: the fat's ochre
                             // colour is the new look either way)

const DBODY = (() => {
  const H = ZF('size_person'), k = H / 1.7, Ub = H / 2, Ul = ZF('size_liver') / 2, lob = ZF('size_lobule');
  // the trunk: rings [y, half width, half depth, centre z] (lbi's body.js torso, a little fuller), eased between them
  const RING = [[-0.10, 0.160, 0.105, -0.010], [-0.02, 0.170, 0.112, -0.008], [0.08, 0.155, 0.114, 0.000], [0.17, 0.158, 0.122, 0.000],
    [0.25, 0.162, 0.125, 0.000], [0.33, 0.165, 0.125, 0.000], [0.42, 0.170, 0.118, 0.000], [0.50, 0.172, 0.100, -0.008], [0.56, 0.110, 0.072, -0.012]]
    .map(r => r.map(x => x * k));
  const fade3 = x => x * x * (3 - 2 * x), hyp = Math.hypot;
  function ringAt(y) {
    const R = RING, yy = Math.min(R[R.length - 1][0], Math.max(R[0][0], y));
    let i = 0;
    while (i < R.length - 2 && yy > R[i + 1][0]) i++;
    const f = fade3((yy - R[i][0]) / (R[i + 1][0] - R[i][0]));
    return [1, 2, 3].map(c => R[i][c] + (R[i + 1][c] - R[i][c]) * f);
  }
  // the signed distance to an ellipse x²/a² + z²/b² = 1 (three steps of the 0xfaded iteration: close enough for contains)
  function ellD(px, pz, a, b) {
    const x0 = Math.abs(px), z0 = Math.abs(pz);
    let tx = 0.7071, tz = 0.7071;
    for (let i = 0; i < 3; i++) {
      const x = a * tx, z = b * tz, ex = (a * a - b * b) * tx * tx * tx / a, ez = (b * b - a * a) * tz * tz * tz / b;
      const rx = x - ex, rz = z - ez, qx = x0 - ex, qz = z0 - ez, r = hyp(rx, rz), q = hyp(qx, qz) || 1e-12;
      tx = Math.min(1, Math.max(0, (qx * r / q + ex) / a)); tz = Math.min(1, Math.max(0, (qz * r / q + ez) / b));
      const t = hyp(tx, tz) || 1; tx /= t; tz /= t;
    }
    const d = hyp(x0 - a * tx, z0 - b * tz);
    return (x0 * x0) / (a * a) + (z0 * z0) / (b * b) < 1 ? -d : d;
  }
  function trunk(x, y, z) {
    const R = RING, y0 = R[0][0], y1 = R[R.length - 1][0], [a, b, zc] = ringAt(y), e = ellD(x, z - zc, a, b);
    const dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
    return dy > 0 ? hyp(Math.max(e, 0), dy) : e;
  }
  const smin = (a, b, kk) => { const h = Math.max(kk - Math.abs(a - b), 0) / kk; return Math.min(a, b) - h * h * kk * 0.25; };
  const capD = (c, x, y, z) => {   // a round cone from c.a (radius c.ra) to c.b (radius c.rb)
    const px = x - c.a[0], py = y - c.a[1], pz = z - c.a[2];
    let h = (px * c.d[0] + py * c.d[1] + pz * c.d[2]) * c.il;
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    return hyp(px - c.d[0] * h, py - c.d[1] * h, pz - c.d[2] * h) - (c.ra + (c.rb - c.ra) * h);
  };
  const cap = (a, b, ra, rb, kk) => {
    a = a.map(v => v * k); b = b.map(v => v * k);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return { a, d, il: 1 / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), ra: ra * k, rb: rb * k, kk: kk * k, m, br: hyp(...d) / 2 + Math.max(ra, rb) * k };
  };
  const ellE = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2]; return (Math.sqrt(a * a + b * b + d * d) - 1) * Math.min(r[0], r[1], r[2]); };
  // the limbs, lying: arms along the sides, palms down, legs straight; [from, to, radius, radius, blend]
  const LIMB = [];
  for (const s of [1, -1]) {
    LIMB.push(cap([0.178 * s, 0.50, -0.035], [0.222 * s, 0.23, -0.075], 0.048, 0.037, 0.05));
    LIMB.push(cap([0.222 * s, 0.23, -0.075], [0.246 * s, -0.01, -0.085], 0.036, 0.025, 0.025));
    LIMB.push(cap([0.246 * s, -0.01, -0.088], [0.254 * s, -0.16, -0.092], 0.025, 0.018, 0.012));
    LIMB.push(cap([0.088 * s, -0.04, -0.035], [0.100 * s, -0.42, -0.068], 0.086, 0.050, 0.06));
    LIMB.push(cap([0.100 * s, -0.42, -0.068], [0.108 * s, -0.80, -0.090], 0.048, 0.028, 0.025));
    LIMB.push(cap([0.108 * s, -0.83, -0.098], [0.130 * s, -0.86, 0.060], 0.034, 0.022, 0.025));
  }
  const NECK = cap([0, 0.54, -0.035], [0, 0.67, -0.04], 0.052, 0.047, 0.04);
  const HEAD = ellE([0, 0.76 * k, -0.03 * k], [0.077 * k, 0.105 * k, 0.095 * k]);
  const CALF = [1, -1].map(s => ellE([0.099 * s * k, -0.59 * k, -0.075 * k], [0.046 * k, 0.11 * k, 0.05 * k]));
  // the whole figure's signed distance (metres, frame P)
  function sdfP(x, y, z) {
    let d = trunk(x, y, z);
    if (y > 0.45 * k) { d = smin(d, capD(NECK, x, y, z), NECK.kk); d = smin(d, HEAD(x, y, z), 0.03 * k); }
    for (const L of LIMB) {
      const dx = x - L.m[0], dy = y - L.m[1], dz = z - L.m[2], m = Math.max(0, d + L.kk + L.br);
      if (dx * dx + dy * dy + dz * dz > m * m) continue;
      d = smin(d, capD(L, x, y, z), L.kk);
    }
    if (y < -0.4 * k) for (const c of CALF) d = smin(d, c(x, y, z), 0.03 * k);
    return d;
  }
  // P to the content frame: x_P (the left) north-east, y_P (the crown) north-west, z_P up (rows: content x, y, z)
  const s2 = Math.SQRT1_2, R = [[s2, -s2, 0], [0, 0, 1], [-s2, -s2, 0]];
  const rotP = v => [R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2], R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2], R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2]];
  const unrotP = v => [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]];
  // the wall over the liver and the liver's dome (liver.js draws it): the skin above the spot S, the wall Tw thick
  // (wall_depth less the lobules under the capsule), the dome (radius Rd, illustrative) touching the wall's inside there
  const Dl = 6 * lob, T = ZF('wall_depth'), Tw = T - Dl, Rd = 0.07 * k;
  const xs = -0.05 * k, ys = 0.245 * k, [ra, rb, rz] = ringAt(ys), zs = rz + rb * Math.sqrt(1 - (xs / ra) * (xs / ra));
  const nn = [xs / (ra * ra), (zs - rz) / (rb * rb)], nl = hyp(...nn), n = [nn[0] / nl, nn[1] / nl];
  const Wc = [xs, ys, zs - Tw], C = [Wc[0] - Rd * n[0], ys, Wc[2] - Rd * n[1]], A = [C[0], ys, C[2] + Rd], Fo = [A[0], ys, A[2] - Dl];
  // (the origin half a unit under the blanket, as the picnic expects it (DGR.bodyGy), and deep enough for test D)
  const zBack = Math.min(...RING.map(r => r[3] - r[2])), d0 = Math.max(0.5 * Ub, 0.62 * Ub - (Fo[2] - zBack)), O = [0, 0, zBack - d0];
  const toBody = p => rotP([p[0] - O[0], p[1] - O[1], p[2] - O[2]]).map(v => v / Ub);
  const fromBody = p => { const q = unrotP(p); return [q[0] * Ub + O[0], q[1] * Ub + O[1], q[2] * Ub + O[2]]; };
  // the anterior skin's height over (x, y) (the trunk's ellipse; NaN off the trunk)
  const skinTop = (x, y) => { const [a, b, zc] = ringAt(y); return Math.abs(x) < a ? zc + b * Math.sqrt(1 - (x / a) * (x / a)) : NaN; };
  return { H, k, Ub, Ul, lob, RING, ringAt, trunk, sdfP, R, rotP, unrotP, toBody, fromBody, skinTop, Dl, T, Tw, Rd, C, A, Fo, O, d0, zBack,
    blanket: rotP([0, 0, d0]).map(v => v / Ub), lobule0: [A[0], ys, A[2] - Dl],
    // the glass's window in the person's lf (its screen fraction's log): in from [0] to [1], back to skin from [2] to [3]
    // (picnic.js dims the stage by the same ramp)
    glass: [-0.52, -0.02, 0.73, 1.03],
    topOver: (Math.max(...RING.map(r => r[3] + r[2])) - Fo[2]) / Ub };   // (the trunk's highest skin over the focus, body units)
})();

// Surface nets (as micro's organs.js polygonises its models): the distance field f sampled on a grid of cell h over the
// box lo..hi; a vertex in every cell the surface crosses (the mean of the crossings, pulled onto the surface), a quad
// round every crossed edge; normals from the field's gradient. A generator: it yields often, so a load step stays short.
function* dbodyNets(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const id3 = (i, j, kk) => (i * ny + j) * nz + kk, F = new Float32Array(nx * ny * nz);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) for (let kk = 0; kk < nz; kk++) F[id3(i, j, kk)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + kk * h);
    yield;
  }
  const VI = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], e = h * 0.05;
  const EG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv = new Float64Array(8);
  for (let i = 0; i < nx - 1; i++) {
    for (let j = 0; j < ny - 1; j++) for (let kk = 0; kk < nz - 1; kk++) {
      let neg = 0;
      for (let c = 0; c < 8; c++) { cv[c] = F[id3(i + (c & 1), j + (c >> 1 & 1), kk + (c >> 2 & 1))]; if (cv[c] < 0) neg++; }
      if (neg === 0 || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, ne = 0;
      for (const [a, b] of EG) {
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        const t = cv[a] / (cv[a] - cv[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; ne++;
      }
      let x = lo[0] + (i + sx / ne) * h, y = lo[1] + (j + sy / ne) * h, z = lo[2] + (kk + sz / ne) * h;
      for (let it = 0; it < 2; it++) {   // (pulled onto the surface along the gradient, twice)
        const d = f(x, y, z), gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
        const pull = Math.max(-h * 0.5, Math.min(h * 0.5, d));
        x -= gx / gl * pull; y -= gy / gl * pull; z -= gz / gl * pull;
      }
      const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
      VI[id3(i, j, kk)] = P.length / 3; P.push(x, y, z); N.push(gx / gl, gy / gl, gz / gl);
    }
    yield;
  }
  const I = [];
  const quad = (a, b, c, d, dir, axis) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ux = P[3 * c] - P[3 * a], uy = P[3 * c + 1] - P[3 * a + 1], uz = P[3 * c + 2] - P[3 * a + 2], vx = P[3 * d] - P[3 * b], vy = P[3 * d + 1] - P[3 * b + 1], vz = P[3 * d + 2] - P[3 * b + 2];
    const nv = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx][axis];
    if (nv * dir >= 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
  };
  for (let i = 1; i < nx - 1; i++) {
    for (let j = 1; j < ny - 1; j++) for (let kk = 1; kk < nz - 1; kk++) {
      const v0 = F[id3(i, j, kk)];
      if ((v0 < 0) !== (F[id3(i + 1, j, kk)] < 0)) quad(VI[id3(i, j - 1, kk - 1)], VI[id3(i, j, kk - 1)], VI[id3(i, j, kk)], VI[id3(i, j - 1, kk)], v0 < 0 ? 1 : -1, 0);
      if ((v0 < 0) !== (F[id3(i, j + 1, kk)] < 0)) quad(VI[id3(i - 1, j, kk - 1)], VI[id3(i - 1, j, kk)], VI[id3(i, j, kk)], VI[id3(i, j, kk - 1)], v0 < 0 ? 1 : -1, 1);
      if ((v0 < 0) !== (F[id3(i, j, kk + 1)] < 0)) quad(VI[id3(i - 1, j - 1, kk)], VI[id3(i, j - 1, kk)], VI[id3(i, j, kk)], VI[id3(i - 1, j, kk)], v0 < 0 ? 1 : -1, 2);
    }
    if (i % 8 === 0) yield;
  }
  return { pos: P, nrm: N, idx: I };
}

// the GLSL of the trunk's rings (P metres): bodyRing(y) = (half width, half depth, centre z), eased as DBODY.ringAt
const DBODY_RING_GLSL = `
uniform vec4 uRing[9];
vec3 bodyRing(float y) {
  float yy = clamp(y, uRing[0].x, uRing[8].x);
  vec4 r0 = uRing[0], r1 = uRing[1];
  for (int i = 1; i < 8; i++) { if (yy > uRing[i].x) { r0 = uRing[i]; r1 = uRing[i + 1]; } }
  float f = clamp((yy - r0.x) / (r1.x - r0.x), 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);
  return mix(r0.yzw, r1.yzw, f);
}
`;

// micro's organ models in the body (ORGAN3D ids; P metres: centre, the model's radius, a turn about y_P), illustrative
const DBODY_ORG = [
  ['lungs', [0, 0.405, -0.005], 0.15, 0], ['heart', [0.03, 0.335, 0.035], 0.064, 0], ['stomach', [0.078, 0.205, 0.03], 0.082, 0],
  ['spleen', [0.112, 0.235, -0.06], 0.058, 0], ['pancreas', [0.012, 0.165, -0.035], 0.072, 0], ['kidney', [0.068, 0.13, -0.078], 0.056, 0],
  ['kidney', [-0.068, 0.112, -0.078], 0.056, Math.PI], ['colon', [0, 0.055, 0.012], 0.14, 0], ['smallint', [0, 0.04, 0.035], 0.105, 0],
  ['bladder', [0, -0.085, 0.015], 0.045, 0],
];

SETS.body = function (K) {
  const { THREE } = K, set = K.newSet('body'), B = DBODY, Lkey = DIVE_LKEY.body, L = ZL(Lkey);
  const child = { at: B.toBody(B.C), q: [0, 0, 0, 1] };
  const S = { job: null, step: 0 };
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const col = K.rgb(DCOL.body), lfCut = Math.log10(0.4 / B.topOver);
  // what draws at Z (f: the person's screen fraction): speck, the figure (coarse below f 10^-1, fine above), glass, organs,
  // the cut face
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z, plane = 0.4 / f;   // (the plane over the focus, body units)
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    // the glass: from a third of the view, over half a decade; back to skin as the section comes into the wall (its cut
    // face shows the way in from there, and the flank's glass would show organs from the side)
    const G = B.glass, glass = sm(G[0], G[1], lf) * (1 - sm(G[2], G[3], lf));
    // the cut's veil: from where the plane comes under the skin's top, over a quarter of a decade (pure in Z)
    const veil = dxAb('veil', DX_BODY_VEIL) ? sm(lfCut, lfCut + 0.25, lf) : 1;   // (dxAb: the bench's dive2.veil)
    return { f, lf, plane, wS, wB, fine: lf > -1.0, glass, cut: plane < B.topOver, veil };
  };
  const mk = {};
  Object.assign(set, {
    L, Lkey, child, childKey: 'liver', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -1.0], detail: [-1.0, 2.5], context: [-0.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const until = performance.now() + 60;
      // 1-2: the figure, fine (1.6 cm cells) and coarse (4.5 cm), as one closed surface each
      const nets = (key, h) => {
        if (mk[key]) return true;
        if (!S.job) S.job = dbodyNets(B.sdfP, [-0.34 * B.k, -0.9 * B.k, -0.16 * B.k], [0.34 * B.k, 0.9 * B.k, 0.17 * B.k], h * B.k);
        for (;;) { const r = S.job.next(); if (r.done) { mk[key] = r.value; S.job = null; return true; } if (performance.now() > until) return false; }
      };
      if (!nets('fine', 0.016)) return true;
      if (!nets('coarse', 0.045)) return true;
      // 3: micro's organ models
      const O = DUSE_MICRO_ORGANS(), ids = [...new Set(DBODY_ORG.map(o => o[0]))];
      if (!O.build(ids, Math.max(1, until - performance.now()))) return true;
      if (S.step === 0) { S.step = 1; return true; }
      makeAll(F, O);
      return false;
    },
    update(P) {
      const w = st(P.dz), s = w.f;
      if (!mk.skin) return;
      // the speck
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      // the figure: shown from the shape tier on (coarse while small), see-through at the middle from a third of the view
      const on = w.wB > 0.003;
      mk.skin.visible = on && w.fine; mk.skinC.visible = on && !w.fine;
      const u = mk.sm.uniforms;
      u.uW.value = w.wB; u.uGlass.value = w.glass; u.uPxm.value = divePxu(s) / B.Ub;
      const see = w.wB < 0.999 || w.glass > 0.001;
      diveSee(mk.sm, see);
      // the organs: while the glass shows them; each hidden once the plane comes down to its top (it is under the cut
      // face then) or once it leaves the view (a headset: the core)
      const og = w.glass > 0.003 && on;
      mk.organs.visible = og;
      if (og) {
        const lim = DIVE.lim, q = mk.om.uniforms.uQ.value;
        for (let i = 0; i < mk.otop.length; i++) q[i].x = mk.otop[i] < w.plane && mk.ofar[i] * s < lim ? w.glass : 0;
      }
      // the cut face: once the plane is under the skin's top
      // (under lobule.js's face once that covers the view or the core, as liver.js's: not drawn twice)
      const lob = DIVE.sets && DIVE.sets.lobule, fr = lob && lob.faceR ? lob.faceR(P.dz) : 0, under = fr >= 1.1 * DIVE.lim;
      // (around you the lobule's face reaches less far than the floor: this one is left out inside it; its room is open
      // where the liver lies, and the lobule's room stays inside the liver: the two never meet on one pixel)
      mk.fm.uniforms.uUnder.value = DIVE.sur.on ? fr : 0;
      mk.face.visible = on && w.cut && !under;
      if (mk.face.visible) {
        const c = mk.fm.uniforms;
        c.uK.value = B.Ub / s; c.uPxm.value = divePxu(s) / B.Ub;
        c.uA.value = w.veil;
        const see = w.veil < 0.999;
        diveSee(mk.fm, see);
      }
    },
    // around you, drawn while the liver's capsule (DBODY.Dl over the focus) is under one and a half times the clear
    // room's top: the wall over the capsule is the room overhead until the liver's room closes over you (diveTMax)
    surKeep: Z => 2 * B.Dl * Math.pow(10, -Z) < 1.5 * DIVE.u.uDCeil.value,
    // the fraction of the view the person covers: its trunk as a band across the view (cut open, the same band)
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      const half = (2 * 0.16 * B.k / B.Ub) * w.f / 2, v = view, Af = t => { const x = Math.max(-v, Math.min(v, t)); return v * v * Math.acos(-x / v) + x * Math.sqrt(v * v - x * x); };
      return Math.min(1, (Af(half) - Af(-half)) / (Math.PI * v * v));
    },
    sdf: p => B.sdfP(...B.fromBody(p)) / B.Ub,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('body')) || !mk.skin) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003) { draws++; tris += (w.fine ? mk.skin : mk.skinC).geometry.index.count / 3; }
      if (w.glass > 0.003 && w.wB > 0.003) { draws++; tris += mk.otris; }
      if (w.cut && w.wB > 0.003) { draws++; tris += 2; }
      return { draws, tris: Math.round(tris), points, segs: 0 };
    },
  });

  function makeAll(F, O) {
    const Fp = B.fromBody(F);   // (the focus, P metres: the chain's own, a lobule's width from DBODY.Fo at most)
    // ---------------------------------------------------------------------------------------------- the figure --
    const figGeo = m => {
      const nv = m.pos.length / 3, pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), cl = new Float32Array(nv);
      for (let v = 0; v < nv; v++) {
        const p = [m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]], q = B.toBody(p), nr = B.rotP([m.nrm[3 * v], m.nrm[3 * v + 1], m.nrm[3 * v + 2]]);
        for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
        // the shorts (over the hips and the tops of the thighs): a cloth colour, illustrative
        // (not the forearms and hands lying beside the hips: they stay skin)
        cl[v] = p[1] > -0.17 * B.k && p[1] < 0.055 * B.k && Math.abs(p[0]) < 0.198 * B.k ? 1 : 0;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('aCloth', new THREE.BufferAttribute(cl, 1));
      g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(m.idx, 1) : new THREE.Uint16BufferAttribute(m.idx, 1));
      g.computeBoundingSphere();
      return g;
    };
    const gF = figGeo(mk.fine), gC = figGeo(mk.coarse);
    mk.fine = mk.coarse = null;
    // the skin: lit and matte; at the middle (within about 0.3 m of the focus) it turns to glass as uGlass comes in: a
    // cool fresnel rim, near side only, one blended layer (alpha a(2 - a))
    mk.sm = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uGlass: { value: 0 }, uUb: { value: B.Ub }, uPxm: { value: 1 }, uSkin: { value: new THREE.Color(0.80, 0.62, 0.52) }, uCloth: { value: new THREE.Color(0.20, 0.34, 0.58) } },
      vertexShader: `attribute float aCloth; varying vec3 vN, vV, vX; varying float vCl;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vX = position; vCl = aCloth; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uW, uGlass, uUb, uPxm; uniform vec3 uSkin, uCloth; varying vec3 vN, vV, vX; varying float vCl;
${DIVE_OCTAVE}
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  float mid = 1.0 - smoothstep(0.2, 0.42, length(vX) * uUb), g = uGlass * mid;
  // (the inside of the body wall, seen through the cut once the skin is opaque again; never while any of it is see-through:
  // it writes no depth then)
  if (!gl_FrontFacing) { if (uGlass > 0.001 || uW < 0.999) discard; n = -n; }
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  float tx = diveOctave(vX * uUb, 0.02, uPxm);
  vec3 base = gl_FrontFacing ? mix(uSkin, uCloth, step(0.5, vCl)) * (0.92 + 0.16 * tx) : vec3(0.42, 0.12, 0.11) * (0.8 + 0.3 * tx);
  vec3 lit = base * (0.22 + 0.24 * hemi + 0.62 * df) + vec3(0.45, 0.55, 0.7) * fr * 0.18;
  float ag = 0.05 + 0.55 * fr * fr;
  vec3 glassC = vec3(0.55, 0.75, 1.0) * (0.35 + 0.9 * fr);
  float a = mix(1.0, ag * (2.0 - ag), g) * uW;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(lit, glassC, g), a);
}`,
      side: THREE.DoubleSide,
    });
    diveClip(mk.sm, { shell: true });
    mk.skin = new THREE.Mesh(gF, mk.sm); mk.skinC = new THREE.Mesh(gC, mk.sm);
    // ---------------------------------------------------------------------------------------------- the organs --
    const list = DBODY_ORG.map(o => o[0]), M = O.merged(list, { lite: true }), nv = M.pos.length / 3;
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), placed = DBODY_ORG.map(o => ({ c: o[1].map(x => x * B.k), r: o[2] * B.k, t: o[3] }));
    const top = placed.map(() => -Infinity), far = placed.map(() => 0);
    for (let v = 0; v < nv; v++) {
      const o = placed[M.slot[v]], ct = Math.cos(o.t), stt = Math.sin(o.t), x = M.pos[3 * v], z = M.pos[3 * v + 2];
      const m = [x * ct + z * stt, M.pos[3 * v + 1], -x * stt + z * ct], nm = [M.nrm[3 * v] * ct + M.nrm[3 * v + 2] * stt, M.nrm[3 * v + 1], -M.nrm[3 * v] * stt + M.nrm[3 * v + 2] * ct];
      const q = B.toBody([o.c[0] + m[0] * o.r, o.c[1] + m[1] * o.r, o.c[2] + m[2] * o.r]), nr = B.rotP(nm);
      for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
      const sl = M.slot[v];
      top[sl] = Math.max(top[sl], q[1] - F[1]); far[sl] = Math.max(far[sl], Math.hypot(q[0] - F[0], q[2] - F[2]));
    }
    const og = new THREE.BufferGeometry();
    og.setAttribute('position', new THREE.BufferAttribute(pos, 3)); og.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    og.setAttribute('aCol', new THREE.BufferAttribute(M.col, 3)); og.setAttribute('aSlot', new THREE.BufferAttribute(M.slot, 1));
    og.setIndex(new THREE.BufferAttribute(M.idx, 1)); og.computeBoundingSphere();
    const n = list.length, osh = O.shader(n);
    mk.om = new THREE.ShaderMaterial({
      uniforms: { uP: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)) }, uQ: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)) },
        uTint: { value: new THREE.Color(0.48, 0.36, 0.38) }, uA: { value: 1 } },
      vertexShader: osh.vertex, fragmentShader: osh.fragment,
    });
    // (every organ here is not the liver: each takes 0.4 of a muted rose (uQ.w), about a quarter less value and saturation,
    // so liver.js's liver, where we are going, is the lit thing among them)
    for (const q of mk.om.uniforms.uQ.value) q.w = 0.4;
    diveClip(mk.om);
    mk.organs = new THREE.Mesh(og, mk.om);
    mk.otop = top; mk.ofar = far; mk.otris = M.tris;
    // ------------------------------------------------------------------------------------------- the cut face --
    // where the plane is in the wall: the layers by their depth under the skin straight above (metres): epidermis,
    // dermis (FACTS), fat, muscle, the fat under it and the peritoneum (shares of the wall: illustrative); deeper, the
    // belly is open (the liver lies there: liver.js). One quad at the plane, as every level's cut face; it writes depth,
    // pushed back a little, so a deeper level's cut face (the same quad) still draws over it.
    const Qb = DIVE.Q.body, rq = new THREE.Matrix3(), qi = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...Qb).invert());
    const Rt = new THREE.Matrix3().set(B.R[0][0], B.R[1][0], B.R[2][0], B.R[0][1], B.R[1][1], B.R[2][1], B.R[0][2], B.R[1][2], B.R[2][2]);
    rq.setFromMatrix4(qi).premultiply(Rt);   // (content -> body -> P)
    const ep = ZF('epidermis'), de = ZF('dermis'), Tw = B.Tw;
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: { uRt: { value: rq }, uFP: { value: new THREE.Vector3(...Fp) }, uK: { value: 1 }, uPxm: { value: 1 }, uRing: { value: B.RING.map(r => new THREE.Vector4(...r)) },
        uL: { value: new THREE.Vector4(ep, ep + de, ep + de + 0.42 * (Tw - ep - de), Tw * 0.975) }, uT: { value: Tw },
        uDC: { value: new THREE.Vector3(...B.C) }, uDR: { value: B.Rd * 0.999 }, uA: { value: 1 } },
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `${DX_BODY_VEIL ? '#define DBODY_VEIL' : ''}
${DX_BODY_DOME ? '#define DBODY_DOME' : ''}
${DX_BODY_FAT ? '#define DBODY_FAT' : ''}
uniform mat3 uRt; uniform vec3 uFP, uDC; uniform float uK, uPxm, uT, uDR, uA; uniform vec4 uL; varying vec3 vP;
${DBODY_RING_GLSL}
vec3 dbodyLip(vec3 up, vec3 lo, float dv, float b, float e, float wl) {
  float s = dv - b;
  vec3 a = mix(up, lo * 0.85, 0.35 * exp(min(s, 0.0) / (2.5 * wl))) * (1.0 + 0.16 * (1.0 - smoothstep(e, 3.0 * e, -s)));
  return mix(a, lo * (1.0 - 0.25 * exp(-max(s, 0.0) / wl)), smoothstep(-e, e, s));
}
${DIVE_OCTAVE}
${DIVE_FACE_F}
uniform float uUnder, uPlane;
void main() {
  if (diveFaceCut(vP) || (vP.y < uPlane + 1e-4 && dot(vP.xz, vP.xz) < uUnder * uUnder)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 d = uRt * vP * uK, p = uFP + d;
  // (inside the liver's dome the liver's own cut face, drawn later at the same plane, covers this one: left out first,
  // so the wall costs no fill there; the headset's liver band, review round)
  vec3 pd = p - uDC;
  if (dot(pd, pd) < uDR * uDR) discard;
  vec3 r = bodyRing(p.y);
  float u = p.x / r.x;
  if (abs(u) >= 1.0 || p.y < uRing[0].x || p.y > uRing[8].x) discard;
  // (the wall is thinnest straight over the focus and thickens away from it, up to 1.6 times: its inner face ran almost
  // level with the plane, so a wall of one thickness opened a tenth of the view in one step; now the opening starts as
  // a point over the focus and grows steadily outwards, a cone, not a lid; review of the one shot)
  // (on the page and in a ball the cone's length scales with the view and it is steeper (to 2.6 times): two or three
  // layers always show as nested rings about the focus, never one colour filling the view; the look review. Around you
  // the floor runs far past the view: the cone stays as it was there, 1.6 times over 0.021 m)
  float rl = sqrt(dot(d.xy, d.xy) + 4e-6), sur = step(0.5, uDSur);
  float kT = 1.0 + mix(1.6, 0.6, sur) * (1.0 - exp(-(rl - 0.002) / mix(0.6 * uK, 0.021, sur)));
  float dv = (r.z + r.y * sqrt(1.0 - u * u) - p.z) / kT;
#ifdef DIVE_ROOM
  // (around you, the room over the liver's capsule: the thin space between the wall's inner face and the capsule, where
  // the wall's cone leaves a gap, takes the wall's deepest layer, never a hole to the backdrop)
  if (dv < 0.0) discard; dv = min(dv, uT);
#else
  if (dv < 0.0 || dv > uT) discard;
#endif
  float px = 1.0 / uPxm, e = 1.2 * px / kT, vis = clamp(0.0003 * uPxm, 0.0, 1.0);
  float n = diveOctave(d, 0.03, uPxm), nf = diveOctave(vec3(d.x * 3.0, d.y * 0.25, d.z * 3.0), 0.012, uPxm * 3.0);
  // the muscle as flesh: bundles a few millimetres wide along the body's length that wander, each its own shade, rounded
  // (shade at the septa, light on one flank), soft pale septa between them
  float fw = (d.x * 0.8 + d.z * 0.6) / 0.004 + 7.0 * diveNoise(vec3(d.x * 45.0, d.y * 9.0, d.z * 45.0) + 7.7);
  float fds = (0.5 - abs(fract(fw) - 0.5)) * 0.004, fsh = 0.84 + 0.24 * fract(sin(floor(fw) * 12.9898) * 43758.5453);
  float sep = 1.0 - smoothstep(0.00012 - e, 0.00012 + e, fds);
  vec3 cMu = vec3(0.62, 0.16, 0.15) * (0.74 + 0.45 * nf) * fsh;
  cMu *= mix(1.0, (0.80 + 0.22 * smoothstep(0.0, 0.0011, fds)) * (1.0 + 0.2 * (fract(fw) - 0.5) * (1.0 - smoothstep(0.0003, 0.0012, fds))), vis);
  cMu = mix(cMu, vec3(0.80, 0.50, 0.46), 0.3 * sep * vis);
  // the fat: an ochre, not a custard yellow (the frame's flash), in lobules with pale septa once they span pixels
  vec3 cFat = vec3(0.74, 0.58, 0.33) * (0.84 + 0.26 * n);
#ifdef DBODY_FAT
  vec2 fq = vec2(d.x * 0.8 + d.z * 0.6, d.y * 0.8 - d.x * 0.3) / 0.006;
  float fc = pow(abs(sin(fq.x * 3.1416 + 1.7 * sin(fq.y * 1.7)) * sin(fq.y * 3.1416 + 1.3 * sin(fq.x * 1.3))), 0.6);
  float fv = smoothstep(8.0, 24.0, 0.006 * uPxm) * (1.0 - diveLodW);
  cFat *= mix(1.0, 0.72 + 0.32 * fc, fv);
  cFat = mix(cFat, vec3(0.86, 0.76, 0.64), 0.4 * fv * (1.0 - smoothstep(0.0, 0.14, fc)));
#endif
  vec3 cEp = vec3(0.93, 0.80, 0.72), cDe = vec3(0.86, 0.58, 0.54) * (0.9 + 0.2 * n), cXf = cFat * 1.05, cPe = vec3(0.92, 0.88, 0.84);
  // each layer's edge as a lip (wl: its width in depth, a share of the view): the next layer showing through the thinning
  // edge, a light rim on it, its shadow on the layer under it
  float wl = max(0.012 * uK, 2.0 * e);
  vec3 c = mix(cEp, cDe, smoothstep(uL.x - e, uL.x + e, dv));
  c = dbodyLip(c, cFat, dv, uL.y, e, wl);
  c = dbodyLip(c, cMu, dv, uL.z, e, wl);
  c = dbodyLip(c, cXf, dv, uL.w, e, wl);
  c = mix(c, cPe, 0.6 * smoothstep(uT - max(0.0002, 2.0 * e), uT - max(0.0001, e), dv));   // (the peritoneum: a sheen)
#ifndef DIVE_ROOM
  // the opening as a pit: the deep layers at its middle in shade, and a slow darkening towards the view's edge
  c *= mix(1.0, 0.72, smoothstep(0.2, 1.0, dv / uT) * (1.0 - smoothstep(1.0, 2.2, kT)));
  c *= 1.0 - 0.16 * smoothstep(0.7, 1.5, length(vP.xz));
#endif
#ifdef DBODY_DOME
  // the liver's glossy dome seen through the last of the wall: under the plane by g (m), its colour comes in as the dome
  // nears, lit as liver.js's capsule (its patch's colour, the one light) with a broad highlight; at g 0 it is the capsule
  // (only where its weight is over 0, g under 0.2 uK, tested without the sqrt: around you the branch ran on 94 % of the
  // view at recording s 115 and the dome showed on 9 % of it; the same picture, 0.3 ms a frame less in the liver, the
  // frame-time round of 3 December 2026)
  vec2 dq = p.xy - uDC.xy; float r2 = uDR * uDR - dot(dq, dq), gh = p.z - uDC.z - 0.2 * uK;
  if (r2 > 0.0 && (gh < 0.0 || gh * gh < r2)) {
    float zt = sqrt(r2), g = p.z - uDC.z - zt;
    vec3 nd = vec3(dq, zt) / uDR, l = vec3(-0.4536, 0.6048, 0.6552);
    // (liver.js's mk.lm: ambient 0.31, the broad highlight 0.10 with exponent 8 about the reflected light)
    vec3 cap = vec3(0.56, 0.22, 0.16) * (0.31 + 0.24 * (0.5 + 0.5 * nd.y) + 0.7 * max(dot(nd, l), 0.0)) + vec3(0.9, 0.85, 0.8) * 0.10 * pow(max(reflect(-l, nd).z, 0.0), 8.0);
    c = mix(c, cap, 1.0 - smoothstep(0.0, 0.2 * uK, g));
  }
#endif
  float a = 1.0;
#if defined(DBODY_VEIL) && !defined(DIVE_ROOM)
  // (the veil: the cut's rim see-through, its middle firming up, while uA comes in)
  // (continuous into the opaque face: the rim's own fade gives way as uA reaches 1)
  if (uA < 0.999) a = uA * mix(smoothstep(0.0, 0.12 * uK, dv * kT), 1.0, uA * uA);
#endif
  gl_FragColor = diveFaceFogA(c, vP, a);
}`,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    Object.assign(mk.fm.uniforms, DIVE.u, { uUnder: { value: 0 } });
    diveBlU(mk.fm, mk.fm.uniforms);   // (its own uDBl, diveFogA: the veil turns it see-through, diveSee)
    mk.face = new THREE.Mesh(fg, mk.fm); mk.face.frustumCulled = false;
    diveRoom(K, set, mk.face);   // (around you: the wall's layers round you as you pass through it)
    // (the bench's switches dive2.veil, dive2.dome, dive2.fat, dive.js dxAb, 3 December 2026: each takes its define out of the
    // face's shader and its room's; one kept list, only its flags change)
    const bsw = [[false, '#define DBODY_VEIL', '', 'veil'], [false, '#define DBODY_DOME', '', 'dome'], [false, '#define DBODY_FAT', '', 'fat']];
    const bfl = () => { bsw[0][0] = !dxAb('veil', DX_BODY_VEIL); bsw[1][0] = !dxAb('dome', DX_BODY_DOME); bsw[2][0] = !dxAb('fat', DX_BODY_FAT); return bsw; };
    dxReg(mk.fm, bfl);
    for (const r of set.rooms) if (r.face === mk.face) dxReg(r.room.material, bfl);
    // ------------------------------------------------------------------------------------------------ the speck --
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.toBody([0, 0, 0.0]).map((x, i) => x - F[i])), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 0.5 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(pg, mk.pm);
    // (outer levels first: the organs, the skin, the cut face, the speck)
    const i = DIVE_CHAIN.indexOf('body');
    mk.organs.renderOrder = 10 + 3 * i; mk.skin.renderOrder = mk.skinC.renderOrder = 10.5 + 3 * i; mk.face.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    set.mats.push(mk.sm, mk.om, mk.fm, mk.pm);
    mk.skin.visible = mk.skinC.visible = mk.organs.visible = mk.face.visible = mk.speck.visible = false;
    set.group.add(mk.organs, mk.skin, mk.skinC, mk.face, mk.speck);
    set.prime = [pg, gC, gF, og, fg, DIVE.roomG];
  }
  return set;
};
