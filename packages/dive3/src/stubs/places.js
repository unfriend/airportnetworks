// PL, a stand-in: every name of src/SPEC.md's places table with the plan's numbers (scratchpad plan3 work/places-numbers.mjs)
// pasted in, so the spine runs before src/sets/places.js is there. src/build.mjs takes this file only while that one is
// absent. What is simpler than the real one: the ground is flat (0), the lobules are dive's even lattice, the thread keeps
// to its arc past the bare stretch, the nucleus's territories are balls. No file but the builder of the spine edits it.
// Pasted in a scope of its own (PL is what comes out); it reads FACTS, ZF, geodata's GEO, geoUnit and geoLocal.
const D2R = Math.PI / 180, hyp = Math.hypot, cl = (x, a, b) => (x < a ? a : x > b ? b : x), sm = x => x * x * (3 - 2 * x);

// ---- outdoors: dive's DGEO and dgeo* (globe.js), DGR (city.js), DPARK (park.js) ------------------------------------------
const gy = 0.8, spot = [48.21550, 16.39464], wheel = [48.2166, 16.3958], ringC = [48.2088, 16.3690];
let AX = null;
const axes = () => {
  if (AX) return AX;
  const V = geoUnit(GEO.ref[0], GEO.ref[1]), lo = GEO.ref[1] * D2R, la = GEO.ref[0] * D2R;
  return (AX = { V, E: [Math.cos(lo), 0, -Math.sin(lo)], N: [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)] });
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const region = d => { const { V, E, N } = axes(), Re = Math.pow(10, ZL('size_earth') - ZL('size_region')); return [Re * dot(d, E), gy - Re + Re * dot(d, V), -Re * dot(d, N)]; };
const city = (lat, lon) => { const en = geoLocal(lat, lon), u = ZF('size_city') / 2000; return [en[0] / u, gy, -en[1] / u]; };
const local = (lat, lon) => { const a = geoLocal(lat, lon), b = geoLocal(spot[0], spot[1]); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; };   // m from the spot
const EXAG = { from: 12000, to: 60000, k: [1, 2] };
const LANE = { bearing: [145, 215], r: 60, high: 0.35 };
let GROUND = null;

// ---- the body, frame P -------------------------------------------------------------------------------------------------
const BODY = {
  stations: [[1.46, .056, -.015, -.112], [1.386, .120, .052, -.120], [1.33, .134, .085, -.125], [1.238, .134, .104, -.125], [1.20, .137, .113, -.118], [1.122, .143, .124, -.100],
    [1.029, .143, .095, -.102], [.985, .150, .088, -.112], [.90, .166, .078, -.125], [.83, .160, .050, -.120]],   // h, half breadth, front z, back z
  exponent: h => (h > 1.09 ? 2.6 : h < 1.03 ? 2.2 : 2.2 + 0.4 * (h - 1.03) / 0.06),
  rim: { bearing: [315, 0, 45, 90, 135], skin: [56, 60, 64, 67, 70], fat: [49, 52, 55, 58, 61], muscle: [41, 43, 46, 48, 49], lining: [34, 35, 38, 37, 36],
    liningLow: { bearing: [180, 225, 270], mm: 38 }, stands: [290, 155], low: r => 5 + 0.15 * (r - 38) },
  arch: { bearing: [290, 45], overMuscle: [5, 8], oval: [15, 8] },
};
function skin(x, y) {                                          // the front of the trunk over (x, y), z in P; NaN beside it
  const h = y + .877, a = x - .030, T = BODY.stations; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
  const f = sm(cl((T[i][0] - h) / (T[i][0] - T[i + 1][0]), 0, 1)), [w, fr, b] = [1, 2, 3].map(k => T[i][k] + (T[i + 1][k] - T[i][k]) * f);
  const q = Math.abs(a) / w, n = BODY.exponent(h);
  return q < 1 ? (fr + b) / 2 + (fr - b) / 2 * Math.pow(1 - Math.pow(q, n), 1 / n) : NaN;
}
// a layer's rim, mm from the focus's axis at a bearing (degrees): here straight between the points, the real one a periodic cubic
function rim(layer, bearing) {
  const R = BODY.rim, P = R.bearing.map((b, i) => [(b + 360) % 360, R[layer][i]]);
  if (layer === 'lining') R.liningLow.bearing.forEach(b => P.push([b, R.liningLow.mm]));
  P.sort((a, b) => a[0] - b[0]);
  const b = ((bearing % 360) + 360) % 360, n = P.length;
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[(i + 1) % n], w = (q[0] - p[0] + 360) % 360 || 360, d = (b - p[0] + 360) % 360;
    if (d <= w) return p[1] + (q[1] - p[1]) * d / w;
  }
  return P[0][1];
}
const arch = bearing => { const [a, b] = BODY.arch.bearing, w = (b - a + 360) % 360, d = cl(((bearing - a + 360) % 360) / w, 0, 1), [lo, hi] = BODY.arch.overMuscle; return rim('muscle', bearing) + lo + (hi - lo) * d; };

// ---- the lobules: dive's even lattice, 1 mm apart, ours with its vein 0.34 of a lobule behind the focus ------------------
const LOBS = (() => {
  const pitch = 1e-3, V0 = [-0.34e-3 - 2.88e-6, 0], S = [], reach = 0.013, up = pitch * Math.sqrt(3) / 2;
  for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) {
    const p = [V0[0] + (i + (j & 1 ? 0.5 : 0)) * pitch, V0[1] + j * up];
    if (hyp(p[0], p[1]) < reach) S.push(p);
  }
  S.sort((a, b) => hyp(a[0] - V0[0], a[1] - V0[1]) - hyp(b[0] - V0[0], b[1] - V0[1]));   // (0: ours)
  const R = pitch / Math.sqrt(3), hex = c => Array.from({ length: 6 }, (_, k) => [c[0] + R * Math.sin(k * Math.PI / 3), c[1] + R * Math.cos(k * Math.PI / 3)]);
  const seen = new Map();
  for (const c of S) for (const v of hex(c)) { const k = Math.round(v[0] * 1e7) + ',' + Math.round(v[1] * 1e7); if (!seen.has(k)) seen.set(k, v); }
  return { seeds: S, plan: i => hex(S[i]), corners: [...seen.values()], veins: S.filter((_, i) => i % 19 === 0).map(p => ({ at: p, d: 6e-4 })),
    channels: hex(S[0]).map(v => [v, V0].map(p => [p[0], p[1]])), own: { box: [12.5e-6, 14.07e-6], z: [-19.07e-6, 19.07e-6] }, cells: [] };
})();

// ---- one cell, m from the focus -------------------------------------------------------------------------------------------
const CELL = {
  at: [-2.9e-6, -7.7e-6, 0], box: [12.5e-6, 12.5e-6, 14.07e-6], nucleus: { at: [-2.9e-6, -2.5e-6, 0], r: 4e-6 }, cut: 2.27e-6,
  channels: [{ z: -19.07e-6 }, { z: 19.07e-6 }],
  walls: { thick: 0.3e-6, foot: plane => Math.min(2.0e-6, plane - 0.6e-6), outside: 0.05e-6 },
  kinds: { short: [.75e-6, 1.1e-6, .30], bean: [.80e-6, 1.8e-6, .45], long: [.70e-6, 2.5e-6, .25] },
  loaves: [['bean', [2.6e-6, 1.7e-6, 2.6e-6], [-.9, .1, .4]], ['long', [-.8e-6, 1.0e-6, 3.0e-6], [.95, 0, -.3]], ['short', [2.4e-6, .4e-6, 1.6e-6], [.3, .2, .9]]],
};

// ---- the nucleus: 46 balls pushed apart, chromosome 4 at the edge by the focus (dive's rule, none of its walks) ----------
const DNUC = { Fn: [0.72, 0.62, 0], fy: 0.62, Rb: 2.8e-7, NB: 8000, NM: 280, dom: 1900, NL: 5500, bare: [-120, 50], stub: 20, bend: 6.0e-8, nearPores: 150, ppm: 3 };
let TERR = null;
const terr = () => {
  if (TERR) return TERR;
  const CH = [], F = DNUC.Fn, lf = hyp(...F), G = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 46; i++) {
    const y = 1 - (2 * i + 1) / 46, q = Math.sqrt(1 - y * y), rr = i % 3 === 0 ? 0.32 : 0.66;
    CH.push({ i: i >> 1, name: String((i >> 1) + 1), r: 0.2 + 0.05 * ((i * 7) % 5) / 4, p: [rr * q * Math.cos(G * i), rr * y, rr * q * Math.sin(G * i)], lit: false });
  }
  CH[6].lit = true; CH[6].name = '4'; CH[6].p = F.map(x => x * (lf - 0.17) / lf);
  for (let it = 0; it < 120; it++) for (let a = 0; a < 46; a++) for (let b = a + 1; b < 46; b++) {
    const A = CH[a], B = CH[b], d = [0, 1, 2].map(k => B.p[k] - A.p[k]), l = hyp(...d) || 1e-6, m = 0.92 * (A.r + B.r);
    if (l >= m) continue;
    const wa = A.lit ? 0 : B.lit ? 1 : 0.5, u = (m - l) / l;
    for (let k = 0; k < 3; k++) { A.p[k] -= d[k] * u * wa; B.p[k] += d[k] * u * (1 - wa); }
    for (const c of [A, B]) { const q = hyp(...c.p), lm = 0.97 - 0.8 * c.r; if (!c.lit && q > lm) for (let k = 0; k < 3; k++) c.p[k] *= lm / q; }
  }
  return (TERR = { CH, NUCL: [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }] });
};

// ---- the thread, nm from the focus, s in letters ---------------------------------------------------------------------------
const arc = s => { const a = s * 0.34 / 60; return { p: [60 * Math.sin(a), -60 * (1 - Math.cos(a)), 0], T: [Math.cos(a), -Math.sin(a), 0], N: [-Math.sin(a), -Math.cos(a), 0], B: [0, 0, 1] }; };
const turned = (deg, sgn) => { const a = deg * D2R / 2; return [sgn * Math.sin(a), 0, 0, Math.cos(a)]; };

const PL = {
  stub: true,
  geo: { ref: GEO.ref, axes, region, city, spot, wheel, wheelAxle: 215, ringC, blanket: [2.0, 1.6, 0.012], head: 315, bodyGy: 0.5, gy },
  exag: d => { const x = cl((d - EXAG.from) / (EXAG.to - EXAG.from), 0, 1); return EXAG.k[0] + (EXAG.k[1] - EXAG.k[0]) * sm(x); },
  ground(e, n) {                                               // m over the sea: 0 until the heights are in
    if (!GROUND) return 0;
    const g = GROUND, k = (g.n - 1) / (2 * g.half), x = cl((e + g.half) * k, 0, g.n - 1.001), y = cl((n + g.half) * k, 0, g.n - 1.001), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    const h = (u, v) => g.h[v * g.n + u];
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
  },
  setGround(anchor) { GROUND = anchor && anchor.h ? anchor : null; },
  danube() { const D = GEO.danube, out = []; for (let i = 0; i < D.length; i += 2) { const p = local(D[i], D[i + 1]); out.push([p[0], p[1], 175]); } return out; },
  ring: { half: 28.5, points: [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]] },
  avenue: { from: 150, bearing: 135, long: 4400 }, canal: { half: 25, points: [[-2700, 1500], [-1700, 250], [-800, -350], [300, -1400]] },
  meadow: { at: [12, -55], r: 200 }, solitary: [-16, 18],
  lane(e, n) { const b = (Math.atan2(e, n) / D2R + 360) % 360; return hyp(e, n) < LANE.r && b >= LANE.bearing[0] && b <= LANE.bearing[1] ? LANE.high : Infinity; },
  body: {
    P: (a, h, z) => [a + 0.030, h - 0.877, z], ah: (a, h, z) => [a + 0.030, h - 0.877, z],
    Fo: [-0.0330, 0.2450, 0.0857], C: [-0.0330, 0.2450, 0.0217], Rd: 0.070, lobule0: [-0.0330, 0.2450, 0.0857], blanketTop: -0.125,
    dome: { r: 0.070, exact: 0.032, ease: 0.050, top: 0.0917 },
    wall: { skin: 2, fatUpper: 7, sheet: 0.5, fatLower: 4.5, sheath: 0.8, muscle: 9.2, deepFat: 2.5, lining: 0.5 },
    stations: BODY.stations, exponent: BODY.exponent,
    joints: {
      right: { shoulder: [-.172, 1.370, -.045], elbow: [-.240, 1.053, -.070], wrist: [-.275, .800, -.085], hip: [-.088, .877, -.030], knee: [-.115, .470, -.045], ankle: [-.135, .070, -.075] },
      left: { shoulder: [.165, 1.385, -.040], elbow: [.400, 1.605, -.075], wrist: [.165, 1.700, -.085], hip: [.088, .877, -.030], knee: [.235, .500, -.070], ankle: [.175, .107, -.085] },
    },
    head: { ears: [0, 1.572, .030], turnRight: 35, chinDown: 18 },
    skin, rim, arch,
  },
  lob: LOBS,
  cell: CELL,
  nuc: { DNUC, get terr() { return terr(); }, walk4: [], heroPore: [0.22e-6, 0.045e-6, -0.04e-6] },
  slab(Z) {                                                    // view units over the focus: the cut, the cell's lid, the floor
    const ramp = (a, b) => sm(cl((a - Z) / (a - b), 0, 1)), u = Math.pow(10, Z) / 2, plane = 0.4, cut = Math.min(plane, 2.27e-6 / u);
    const o = PL.slabOut;                                      // (one object: called every frame)
    o.cut = cut; o.lid = plane + (cut - plane) * ramp(-4.1, -4.4); o.tide = cut - Math.min(1.6e-6 / u * ramp(-4.35, -4.65), 1.1);
    return o;
  },
  slabOut: { cut: 0.4, lid: 0.4, tide: 0.4 },
  dna: {
    path: arc, bare: [-120, 50], rise: 0.34, turn: 10.5,
    spools: [{ at: [20.2, -4.4, -3.9], q: turned(75, 1), s0: 50, s1: 197 }, { at: [-39.2, -17.7, 3.2], q: turned(45, -1), s0: -267, s1: -120 }],
    reader: { at: [-12, -9, -30], from: 197, letters: 108, minBend: 17 },
  },
};
