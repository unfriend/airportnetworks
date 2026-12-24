// PL, the shared places: where everything of "All the way in 3" stands, one source for every scene and every model file.
// Constants and pure functions, no THREE, nothing of the page: the story pastes it (after places-data.js), a model file
// imports it in node (import { PL } from '../sets/places.js'). Read only for everybody but its owner.
// The numbers are the plan's (01-look-and-base.md, section 2, with 02 to 04 for each scene); what comes from dive (today's
// story) is its value to the digit, and src/test-places.mjs holds both. places-data.js (lobules, thread, river, town) is
// written by src/models/layout.mjs. Illustrative: the lobules, the thread's way, the nucleus, the river's meanders.
// Frames: outdoors [east, north] metres from the spot; content x east, y up, z towards you, focus at 0; the body's P
// (m): x the person's left, y the crown, z up; the lobules [x, z] metres from the line through the focus; the thread nm.
const PL = (() => {
  const { min, max, abs, hypot, cos, sin, sqrt, floor, round, pow, PI, SQRT1_2 } = Math, RAD = PI / 180;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
  const DATA = once(() => (typeof PL_DATA !== 'undefined' ? PL_DATA : require('./places-data.js').PL_DATA));
  const v3 = {
    add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => hypot(a[0], a[1], a[2]), norm: a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  const { add, sub, mul, dot, cross, len, norm } = v3;
  const pairs = (a, k = 1, n = 2) => { const o = []; for (let i = 0; i < a.length; i += n) { const p = []; for (let m = 0; m < n; m++) p.push(a[i + m] * k); o.push(p); } return o; };

  // ---- outdoors ----------------------------------------------------------------------------------------------------------
  const EARTH = 12742000, REGION = 1.26e6, CITY = 3.0e4, REF = [48.202, 16.3647], SPOT = [48.21550, 16.39464], gy = 0.8;   // FACTS size_earth, size_region, size_city; GEO.ref
  const unit = (lat, lon) => { const p = lat * RAD, l = lon * RAD; return [cos(p) * sin(l), sin(p), cos(p) * cos(l)]; };
  const local = (lat, lon) => {   // [east, north] km on the plane about Vienna
    const Rk = EARTH / 2000, p0 = REF[0] * RAD, p = lat * RAD, dl = (lon - REF[1]) * RAD, c = Math.acos(clamp(sin(p0) * sin(p) + cos(p0) * cos(p) * cos(dl), -1, 1)), k = c < 1e-12 ? 1 : c / sin(c);
    return [Rk * k * cos(p) * sin(dl), Rk * k * (cos(p0) * sin(p) - sin(p0) * cos(p) * cos(dl))];
  };
  const latlon = (e, n) => {
    const Rk = EARTH / 2000, p0 = REF[0] * RAD, c = hypot(e, n) / Rk; if (c < 1e-12) return REF.slice();
    const p = Math.asin(cos(c) * sin(p0) + n * sin(c) * cos(p0) / (c * Rk));
    return [p / RAD, REF[1] + Math.atan2(e * sin(c), c * Rk * cos(p0) * cos(c) - n * sin(p0) * sin(c)) / RAD];
  };
  const axes = once(() => { const lo = REF[1] * RAD, la = REF[0] * RAD; return { V: unit(REF[0], REF[1]), E: [cos(lo), 0, -sin(lo)], N: [-sin(la) * sin(lo), cos(la), -sin(la) * cos(lo)] }; });
  const geo = {
    ref: REF, spot: SPOT, wheel: [48.2166, 16.3958], wheelAxle: 215, ringC: [48.2088, 16.3690], blanket: [2.0, 1.6, 0.012], head: 315, bodyGy: 0.5, gy, cityGy: gy,
    axes, unit, local, latlon,
    region: d => { const { V, E, N } = axes(), Re = EARTH / REGION; return [Re * dot(d, E), gy - Re + Re * dot(d, V), -Re * dot(d, N)]; },   // a direction from the Earth's middle -> units of the region
    city: (lat, lon) => { const en = local(lat, lon), u = CITY / 2000; return [en[0] / u, gy, -en[1] / u]; },
  };
  const spotKm = once(() => local(SPOT[0], SPOT[1]));
  const metres = (lat, lon) => { const a = local(lat, lon), b = spotKm(); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; };   // a place -> [e, n]
  const place = (e, n) => { const b = spotKm(); return latlon(b[0] + e / 1000, b[1] + n / 1000); };                                  // and back
  // the ground's height over the plain the picnic lies on (m): 0 until setGround, 0 within 4.5 km, the real one from 7 km
  const PLAIN = 160, FLAT = [4500, 7000]; let G = null;
  const ground = (e, n) => {
    const r = hypot(e, n); if (!G || r <= FLAT[0]) return 0;
    const m = G.n - 1, k = m / (2 * G.half), x = clamp((e + G.half) * k, 0, m), y = clamp((n + G.half) * k, 0, m), i = min(m - 1, floor(x)), j = min(m - 1, floor(y)), a = x - i, b = y - j, o = j * G.n + i, h = G.h;
    return ((h[o] * (1 - a) + h[o + 1] * a) * (1 - b) + (h[o + G.n] * (1 - a) + h[o + G.n + 1] * a) * b - PLAIN) * soft((r - FLAT[0]) / (FLAT[1] - FLAT[0]));
  };
  const W = once(() => DATA().world), LANE = { bearing: [145, 215], r: 60, high: 0.35 };
  const danube = once(() => pairs(W().danube).map(p => [p[0], p[1], 175]));
  const RING = [[-1745, 122], [-2398, -200], [-2501, -478], [-2642, -801], [-2568, -1145], [-2272, -1279], [-1916, -1445], [-1456, -1634], [-1197, -1279], [-1085, -967], [-848, -667], [-819, -423]];
  const ring = once(() => ({ half: 28.5, points: RING, line: pairs(W().ring), quay: pairs(W().quay), quayHalf: 12 }));   // line: the drawn road, smooth, from quay to quay
  const canal = once(() => ({ half: 30, points: pairs(W().canal) }));
  const avenue = once(() => { const p = pairs(W().avenue), a = p[0], b = p[p.length - 1]; return { from: 150, points: p, half: 9, off: 13, step: 9, bearing: Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD, long: hypot(b[0] - a[0], b[1] - a[1]) }; });
  const town = once(() => { const w = W(), o = {}; for (const k in w.town) { const v = w.town[k]; o[k] = Array.isArray(v[0]) ? v.map(q => pairs(q)) : k === 'meadows' ? pairs(v, 1, 3) : k === 'parks' ? pairs(v, 1, 4) : k === 'fair' ? v : pairs(v); } return o; });

  // ---- the body ------------------------------------------------------------------------------------------------------------
  const STATIONS = [[1.46, .056, -.015, -.112], [1.386, .120, .052, -.120], [1.33, .134, .085, -.125], [1.238, .134, .104, -.125], [1.20, .137, .113, -.118], [1.122, .143, .124, -.100],
    [1.029, .143, .095, -.102], [.985, .150, .088, -.112], [.90, .166, .078, -.125], [.83, .160, .050, -.120]];   // h, half breadth, front z, back z
  const exponent = h => (h > 1.09 ? 2.6 : h < 1.03 ? 2.2 : 2.2 + 0.4 * (h - 1.03) / 0.06), ah = (a, h, z) => [a + 0.030, h - 0.877, z];
  const FO = [-0.0330, 0.2450, 0.0857], C = [-0.0330, 0.2450, 0.0217], RD = 0.070, UB = 0.85, O = [0, 0, -0.55];
  const skin = (x, y) => {   // the front of the trunk over (x, y); NaN beside it
    const h = y + .877, a = x - .030, T = STATIONS; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++;
    const f = soft((T[i][0] - h) / (T[i][0] - T[i + 1][0])), v = k => T[i][k] + (T[i + 1][k] - T[i][k]) * f, w = v(1), fr = v(2), b = v(3), q = abs(a) / w, n = exponent(h);
    return q < 1 ? (fr + b) / 2 + (fr - b) / 2 * pow(1 - pow(q, n), 1 / n) : NaN;
  };
  const rot = v => [SQRT1_2 * (v[0] - v[1]), v[2], -SQRT1_2 * (v[0] + v[1])], unrot = v => [SQRT1_2 * (v[0] - v[2]), -SQRT1_2 * (v[0] + v[2]), v[1]];   // P's directions to the content's, and back
  // The way in through the opening. The whole of what is outdoors, the person first, moves over the liver as one, by [east, up, south] mm of the content's axes,
  // as one goes in: so the opening comes to where your eyes go through (each way of looking has a way of its own), then lies over you as a window, on the side
  // the sun comes from, with room under it as under a tent. The liver and all that lies beside it stay where they are. [Z, east, up, south], smooth between them.
  // Around you no part of the wall comes nearer than 0.4 m, and none ever goes between your eyes and the text or the ladder (models/seat.mjs)
  const LIFT = {
    seat: [[-.5, 0, 0, 0], [-.676, -21, .5, -6.3], [-.967, -36.6, .8, -11.3], [-1.181, -39.6, 1.6, -5.9], [-1.327, -31.7, 0, 1.6], [-1.378, -24.1, 6.1, .7], [-1.419, -25.3, 19.2, .5], [-1.533, -29.6, 46.1, 1.1], [-1.751, -34.2, 51, 1.9], [-1.86, -35.2, 51.8, 2.1]],
    page: [[-.5, 0, 0, 0], [-.7, -13.1, 1.7, -2], [-.824, -26.1, 5.4, -3.8], [-.905, -33.9, 10.2, -3.5], [-1.031, -49, 25.6, -4.7], [-1.093, -52.4, 33.5, .2], [-1.27, -61.1, 46.7, 3.9], [-1.427, -63.4, 53.3, 0], [-1.5, -61, 53.7, 0], [-1.85, -57, 47.7, -3]],
  };
  // (their slopes: no hump between two rows that has none in them)
  for (const T of Object.values(LIFT)) T.slope = T.map((r, i) => [1, 2, 3].map(k => { if (!i || i === T.length - 1) return 0; const a = T[i - 1], b = T[i + 1], h = r[0] - a[0], g = b[0] - r[0], d = (r[k] - a[k]) / h, e = (b[k] - r[k]) / g; return d * e <= 0 ? 0 : 3 * (h + g) / ((2 * g + h) / d + (g + 2 * h) / e); }));
  const lift = (Z, seat, out) => {
    const T = seat ? LIFT.seat : LIFT.page, n = T.length; let i = 0; while (i < n - 2 && Z < T[i + 1][0]) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0], t = clamp((Z - a[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t, p = T.slope[i], q = T.slope[i + 1];
    for (let k = 0; k < 3; k++) out[k] = a[k + 1] * (2 * t3 - 3 * t2 + 1) + h * p[k] * (t3 - 2 * t2 + t) + b[k + 1] * (3 * t2 - 2 * t3) + h * q[k] * (t3 - t2); return out;
  };
  const body = {
    lift, ah, Fo: FO, C, Rd: RD, lobule0: FO, blanketTop: -0.125, unit: UB, O,
    dome: { r: RD, exact: 0.032, ease: 0.050, top: 0.0917 },
    stations: STATIONS, exponent, skin,
    joints: {   // a, h, z (ah() gives P)
      right: { shoulder: [-.172, 1.370, -.045], elbow: [-.240, 1.053, -.070], wrist: [-.275, .800, -.085], hip: [-.088, .877, -.030], knee: [-.115, .470, -.045], ankle: [-.135, .070, -.075] },
      left: { shoulder: [.165, 1.385, -.040], elbow: [.400, 1.605, -.075], wrist: [.165, 1.700, -.085], hip: [.088, .877, -.030], knee: [.235, .500, -.070], ankle: [.175, .107, -.085] },
    },
    head: { ears: [0, 1.572, .030], turnRight: 35, chinDown: 18 },   // ears: a, h, z
    rot, unrot, toBody: p => mul(rot(sub(p, O)), 1 / UB), fromBody: p => add(mul(unrot(p), UB), O),   // P (m) <-> the body level's units
    fromFocus: p => rot(sub(p, FO)),                                                                      // P -> content metres from the focus
  };

  // ---- the lobules: [x, z] m from the line through the focus -----------------------------------------------------------------
  const GAP = .35e-6, ROUND = 2.2e-6, PLATE = 14.07e-6, OWN_Z = 19.07e-6;
  const L = once(() => DATA().lob), corners = once(() => pairs(L().corners, 1e-7)), seeds = once(() => pairs(L().seeds, 1e-7));
  const cells = once(() => pairs(L().cells, 1e-8, 3).map((c, i) => (i ? [c[0], c[1], round(c[2] * 1e8)] : [-2.88e-6, 0, round(c[2] * 1e8)])));   // [x, z, the channel its plate lies beside; -1 in a fork]
  // a polygon cut by a line: what lies where nx x + nz z <= c; each corner keeps the two sides that make it
  const cut = (Q, nx, nz, c, tag) => {
    const o = [], n = Q.length;
    for (let k = 0; k < n; k++) {
      const a = Q[k], b = Q[(k + 1) % n], fa = a.x * nx + a.z * nz - c, fb = b.x * nx + b.z * nz - c;
      if (fa <= 0) o.push(a);
      if (fa * fb < 0) { const t = fa / (fa - fb), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; o.push(fa <= 0 ? { x, z, i: a.o, o: tag } : { x, z, i: tag, o: a.o }); }   // i, o: the side that ends here, the side that begins
    }
    return o;
  };
  const middle3 = (a, b, c) => {   // the point as far from each of three
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = p => p[0] * p[0] + p[1] * p[1];
    return [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d, (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d];
  };
  // the outline of cell i of our lobule before any gap: what lies nearer to its seed than to another's, within half of the
  // plate's middle line (own cell and its two neighbours: PL.lob.half) and within the lobule. Corners two cells share are the
  // same numbers to the bit
  const cell = (i, half = Infinity) => {
    const S = cells(), s = S[i], far = 2.7e-4, E = 1.3e-4; let Q = [[-E, -E], [E, -E], [E, E], [-E, E]].map((p, k) => ({ x: s[0] + p[0], z: s[1] + p[1], i: -99, o: -99 }));
    for (let j = 0; j < S.length; j++) { const q = S[j], dx = q[0] - s[0], dz = q[1] - s[1]; if (j !== i && dx * dx + dz * dz < far * far) Q = cut(Q, dx, dz, (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2, j); }
    if (half < 1) { Q = cut(Q, 0, 1, half, -2); Q = cut(Q, 0, -1, half, -3); }
    const P = plan(0), turn = P.reduce((q, a, k) => { const b = P[(k + 1) % P.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
    P.forEach((a, k) => { const b = P[(k + 1) % P.length], nx = (b[1] - a[1]) * turn, nz = -(b[0] - a[0]) * turn; Q = cut(Q, nx, nz, nx * a[0] + nz * a[1], -4 - k); });
    return Q.map(v => {
      if (v.i >= 0 && v.o >= 0) return middle3(...[i, v.i, v.o].sort((a, b) => a - b).map(k => S[k]));
      const side = min(v.i, v.o);
      if ((side === -2 || side === -3) && max(v.i, v.o) >= 0) {   // where the border of two cells meets the plate's side
        const [a, b] = [i, max(v.i, v.o)].sort((p, q) => p - q).map(k => S[k]), z = side === -2 ? half : -half;
        return [((b[0] * b[0] + b[1] * b[1] - a[0] * a[0] - a[1] * a[1]) / 2 - z * (b[1] - a[1])) / (b[0] - a[0]), z];
      }
      return [v.x, v.z];
    });
  };
  // a convex outline drawn in by inset, its corners rounded by r
  const rounded = (P, inset, r, steps = 5) => {
    const turn = P.reduce((q, a, k) => { const b = P[(k + 1) % P.length]; return q + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, N = P.map((a, k) => { const b = P[(k + 1) % P.length], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l * turn, -(b[0] - a[0]) / l * turn]; });
    let Q = P.map((p, k) => ({ x: p[0], z: p[1], i: (k + P.length - 1) % P.length, o: k })); N.forEach((n, k) => { Q = cut(Q, n[0], n[1], n[0] * P[k][0] + n[1] * P[k][1] - inset - r, k); });
    const out = []; Q.forEach(v => {
      const a = N[v.i], b = N[v.o], t = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
      for (let m = 0; m <= steps; m++) { const q = t * m / steps, c = cos(q), s = sin(q); out.push([v.x + r * (a[0] * c - a[1] * s), v.z + r * (a[0] * s + a[1] * c)]); }
    });
    return out;
  };
  const plan = i => { const K = corners(); return L().plans[i].map(k => K[k]); };
  const KIND = ['bare', 'plain', 'large'];
  const vessels = once(() => pairs(L().vessels, 1, 5).map(v => ({ kind: KIND[v[0]], scale: v[1] / 100, two: v[2], turn: v[3] / 100, near: !!v[4] })));   // two: 1 two arteries, 2 two ducts
  const veins = once(() => L().veins.map(v => { const p = pairs(v.path, 1e-7, 3), m = p[p.length >> 1]; return { at: [m[0], m[1]], d: v.d * 1e-7, path: p }; }));   // path: x, z, half width
  const channels = once(() => L().lines.map(l => ({ order: l.o, into: l.i, pts: pairs(l.p, 1e-8, 3) })));   // pts: x, z, the length along the flow
  const links = once(() => pairs(L().links, 1e-8, 7).map(q => ({ a: [q[0], q[1]], b: [q[2], q[3]], flow: [q[4], q[5]], half: q[6] })));
  const lob = {
    get seeds() { return seeds(); }, get corners() { return corners(); }, get vessels() { return vessels(); }, get veins() { return veins(); }, get channels() { return channels(); }, get links() { return links(); }, get cells() { return cells(); },
    plan, sides: i => L().plans[i], cell, rounded, own: null, half: PLATE, gap: GAP, round: ROUND, box: [12.5e-6, 14.07e-6], z: [-OWN_Z, OWN_Z],
    width: Z => max(10e-6, 8 / 370 * pow(10, Z) / 2),   // a channel's drawn width: the true one or 8 pixels
  };
  const own = once(() => rounded(cell(0, PLATE), GAP / 2, ROUND));
  // how far from the focus the ground of the lobules is drawn at Z (units): as far as the air is open. sets/lobule.js draws its edge in to
  // it, and src/models/tissue.mjs lets nothing that lies in that ground leave before the edge has passed it
  { const s = (a, b, Z) => { const t = clamp((Z - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; lob.reach = Z => 45 - 28.5 * s(-3.8, -4.2, Z) - 6.5 * s(-4.25, -4.55, Z); }
  Object.defineProperty(lob, 'own', { get: own, enumerable: true });

  // ---- one cell, m from the focus ----------------------------------------------------------------------------------------------
  const cellAt = [-2.88e-6, -7.73e-6, 0];
  const oneCell = {
    at: cellAt, box: [12.5e-6, 12.5e-6, 14.07e-6], nucleus: { at: [-2.88e-6, -2.48e-6, 0], r: 4e-6 }, cut: 2.27e-6, channels: [{ z: -OWN_Z }, { z: OWN_Z }],
    walls: { thick: 0.3e-6, foot: plane => min(2.0e-6, plane - 0.6e-6), outside: 0.05e-6 },   // plane: its height over the focus
    kinds: { short: [.75e-6, 1.1e-6, .30], bean: [.80e-6, 1.8e-6, .45], long: [.70e-6, 2.5e-6, .25] },   // mitochondria: width, length, share
    loaves: [['bean', [2.6e-6, 1.7e-6, 2.6e-6], [-.9, .1, .4]], ['long', [-.8e-6, 1.0e-6, 3.0e-6], [.95, 0, -.3]], ['short', [2.4e-6, .4e-6, 1.6e-6], [.3, .2, .9]]],   // kind, middle, direction
  };

  // ---- the nucleus (dive's DNUC and dnucTerr, the same numbers from the same seed): its middle 0, its radius 1 --------------------
  const DNUC = {
    Fn: [0.72, 0.62, 0], fy: 0.62, Rb: 2.8e-7, NB: 8000, NM: 280, dom: 1900, NL: 5500, bare: [-120, 50], stub: 20, bend: 6.0e-8, nearPores: 150, ppm: 3, faceZ: -7.3, lit: '#ffb25e', core: '#b7a8dc',
    LET: { A: [0.36, 0.80, 0.42], T: [0.93, 0.38, 0.36], G: [0.98, 0.80, 0.30], C: [0.36, 0.62, 0.98], N: [0.55, 0.55, 0.62] }, COMP: { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N' },
  };
  const MB = [249.0, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3, 114.4, 107.0, 102.0, 90.3, 83.3, 80.4, 58.6, 64.4, 46.7, 50.8, 156.0, 57.2];   // chromosomes 1 to 22, X, Y in million letters (Ensembl)
  const RADIAL = { 1: 1, 16: 1, 17: 1, 19: 1, 22: 1, 20: 0.5, 4: -1, 5: -0.5, 13: -1, 18: -1, X: -0.5, Y: -0.5 }, NOR = ['13', '14', '15', '21', '22'];
  const rng = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const some = r => { const z = r() * 2 - 1, t = r() * PI * 2, s = sqrt(1 - z * z); return [s * cos(t), z, s * sin(t)]; };
  // (40 ms of work: `yield* PL.nuc.terrs()` makes it a little at a time at the load, PL.nuc.terr what is left at once)
  let terrIs = null, terrOn = null;
  const terrNext = () => { terrOn = terrOn || terrMake(); const r = terrOn.next(); if (r.done) terrIs = r.value; return terrIs; }, terr = () => { while (!terrIs) terrNext(); return terrIs; };
  function* terrs() { while (!terrNext()) yield; return terrIs; }
  function* terrMake() {
    const R = rng(4004), NUCL = [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }], CH = [], F = DNUC.Fn;
    MB.forEach((mb, i) => { for (let copy = 0; copy < (i < 22 ? 2 : 1); copy++) CH.push({ i, name: i < 22 ? String(i + 1) : i === 22 ? 'X' : 'Y', mb, copy }); });
    const all = CH.reduce((s, c) => s + c.mb, 0);
    for (const c of CH) { c.r = Math.cbrt(0.5 * c.mb / all) * 0.97; c.tr = clamp(0.47 - 0.24 * (RADIAL[c.name] || 0), 0.15, 0.95 - c.r); c.nor = NOR.includes(c.name); const u = some(R); c.p = mul(u, 0.3 + 0.4 * R()); }
    const lit = CH.find(c => c.name === '4' && c.copy === 0); lit.p = mul(norm(F), len(F) - 0.17); lit.fixed = true; lit.lit = true;   // chromosome 4 at the edge, its surface at the focus
    for (let it = 0; it < 260; it++) {
      if (it % 4 === 3) yield;
      for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
        const A = CH[a], B = CH[b], d = sub(B.p, A.p), l = len(d) || 1e-6, m = 0.92 * (A.r + B.r); if (l >= m) continue;
        const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
        A.p = sub(A.p, mul(d, push * 2 * wa / l)); B.p = add(B.p, mul(d, push * 2 * wb / l));
      }
      for (const c of CH) {
        if (c.fixed) continue;
        for (const n of NUCL) { const d = sub(c.p, n.c), l = len(d) || 1e-6, m = n.r + 0.55 * c.r; if (l < m) c.p = add(n.c, mul(d, m / l)); else if (c.nor && n === NUCL[0]) c.p = add(c.p, mul(d, -0.06 * (l - m) / l)); }
        const l = len(c.p) || 1e-6; if (!c.nor) c.p = mul(c.p, 1 + 0.05 * (c.tr - l) / l);
        const lm = 0.97 - 0.8 * c.r; if (len(c.p) > lm) c.p = mul(c.p, lm / len(c.p));
      }
    }
    // each a walk kept in a tilted ball; number 4's starts at the focus and goes both ways from it
    const walks = []; let w4 = null, j4 = 0;
    for (const c of CH) {
      yield; const n = round(c.mb * DNUC.ppm), e1 = some(R), e2 = norm(cross(e1, some(R))), e3 = cross(e1, e2), sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
      const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, max(0.7, min(1.4, sc)) * c.r]], step = c.r * 0.085 * sqrt(10 / DNUC.ppm) * 0.85;
      const walk = (p, d, m) => { const out = []; for (let k = 0; k < m; k++) {
        const u = some(R), q = sub(p, c.p); let e = 0; for (const [ev, s] of ax) { const x = dot(q, ev) / s; e += x * x; } e = sqrt(e);
        d = norm(add(mul(d, 0.8), mul(u, 0.6))); if (e > 0.8) d = norm(sub(d, mul(norm(q), 2.5 * (e - 0.8))));
        const lp = len(p); if (lp > 0.94) d = norm(sub(d, mul(p, 3 * (lp - 0.94) / lp)));
        p = add(p, mul(d, step)); out.push(p);
      } return out; };
      let pts;
      if (c.lit) { const fw = walk(F.slice(), [1, 0, 0], Math.ceil(n / 2)), bw = walk(F.slice(), [-1, 0, 0], floor(n / 2)); pts = bw.reverse().concat([F.slice()], fw); w4 = pts; j4 = bw.length; } else { const a = some(R), b = some(R); pts = walk(add(c.p, mul(a, 0.3 * c.r)), b, n); }
      walks.push({ c, pts });
    }
    return { CH, NUCL, walks, w4, j4 };
  }
  const NR = 4e-6, walk4 = once(() => terr().w4.map(p => mul(sub(p, DNUC.Fn), NR)));   // number 4's walk in metres from the focus; walk4[PL.nuc.at4] is the focus
  const nuc = { DNUC, r: NR, get terr() { return terr(); }, terrs, get walk4() { return walk4(); }, get at4() { return terr().j4; }, heroPore: [0.22e-6, 0.045e-6, -0.04e-6], fromFocus: p => mul(sub(p, DNUC.Fn), NR) };

  // ---- the slab ------------------------------------------------------------------------------------------------------------------
  // view units over the focus: the cut, the cell's lid (S6's lids in the plane till they sink to the cut), the tide's floor. One
  // object, filled again at every call (it runs every frame): give your own as the second to keep it
  const ramp = (Z, a, b) => soft((a - Z) / (a - b)), slabOut = { cut: 0.4, lid: 0.4, tide: 0.4 };
  const slab = (Z, o = slabOut) => {
    const u = pow(10, Z) / 2, plane = 0.4, c = min(plane, 2.27e-6 / u);
    o.cut = c; o.lid = plane + (c - plane) * ramp(Z, -4.1, -4.4); o.tide = c - min(1.6e-6 / u * ramp(Z, -4.35, -4.65), 1.1);
    return o;
  };

  // ---- the thread: nm from the focus, s in letters (0 at the focus) ------------------------------------------------------------------
  const RISE = 0.34, RC = 60, BARE = [-120, 50];
  const arc = s => { const a = s * RISE / RC; return { p: [RC * sin(a), -RC * (1 - cos(a)), 0], T: [cos(a), -sin(a), 0], N: [-sin(a), -cos(a), 0], B: [0, 0, -1] }; };
  // the places of layout.mjs with frames carried along both ways from the bare arc (no twist but the bend's own)
  const track = once(() => {
    const D = DATA().thread, s0 = D.s0, n = D.p.length / 3, P = [], T = [], N = [];
    for (let i = 0, a = [0, 0, 0], b = [0, 0, 0]; i < n; i++) { b = [b[0] + D.p[3 * i], b[1] + D.p[3 * i + 1], b[2] + D.p[3 * i + 2]]; a = add(a, b); P.push(mul(a, 1e-3)); }   // (second differences, thousandths of a nm)
    const inBare = i => i + s0 >= BARE[0] && i + s0 <= BARE[1];
    for (let i = 0; i < n; i++) if (inBare(i)) { const q = arc(i + s0); P[i] = q.p; T[i] = q.T; N[i] = q.N; }
    for (let i = 0; i < n; i++) if (!T[i]) T[i] = norm(sub(P[min(n - 1, i + 1)], P[max(0, i - 1)]));
    const carry = (i, j) => { N[i] = norm(add(N[j], T[i], -dot(N[j], T[i]))); };
    for (let i = BARE[1] - s0 + 1; i < n; i++) carry(i, i - 1);
    for (let i = BARE[0] - s0 - 1; i >= 0; i--) carry(i, i + 1);
    return { s0, n, P, T, N };
  });
  const path = s => {
    if (s >= BARE[0] && s <= BARE[1]) return arc(s);
    const { s0, n, P, T, N } = track(), x = s - s0;
    if (x <= 0 || x >= n - 1) { const i = x <= 0 ? 0 : n - 1; return { p: add(P[i], T[i], (x - i) * RISE), T: T[i].slice(), N: N[i].slice(), B: cross(T[i], N[i]) }; }   // (straight on past its ends)
    const i = floor(x), t = x - i, a = P[i], b = P[i + 1], u = T[i], w = T[i + 1], l = len(sub(b, a)), t2 = t * t, t3 = t2 * t;   // a cubic from letter to letter with their own directions
    const p = [0, 1, 2].map(k => (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * l * u[k] + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * l * w[k]);
    const d = norm([0, 1, 2].map(k => (6 * t2 - 6 * t) * a[k] + (3 * t2 - 4 * t + 1) * l * u[k] + (6 * t - 6 * t2) * b[k] + (3 * t2 - 2 * t) * l * w[k]));
    const m = add(mul(N[i], 1 - t), N[i + 1], t), q = norm(add(m, d, -dot(m, d)));
    return { p, T: d, N: q, B: cross(d, q) };
  };
  const thread = once(() => DATA().thread), dna = {
    path, bare: BARE, rise: RISE, turn: 10.5, radius: RC, get ends() { const { s0, n } = track(); return [s0, s0 + n - 1]; },
    // at: a spool's middle (nm), q: the crystal's turn (x, y, z, w). A crystal place X (PDB 1KX5, angstroms) stands at
    // at + q * (X - crystal.centre) / 10; its 147 letters are s0 + k, or s1 - k where back is true (the left one)
    get spools() { return thread().spools; }, get crystal() { return thread().crystal; }, get reader() { return thread().reader; },
  };

  return {
    v3, geo, m: metres, latlon: place, exag: d => 1 + soft((d - 12000) / 48000), ground, setGround(a) { G = a && a.h ? a : null; }, danube,
    get ring() { return ring(); }, get canal() { return canal(); }, get avenue() { return avenue(); }, get town() { return town(); },
    meadow: { at: [12, -55], r: 200 }, solitary: [-16, 18], wheel: { at: [86, 122], axle: 215 }, north: { shiftEast: 750 }, laneAt: LANE,
    lane(e, n) { const b = (Math.atan2(e, n) / RAD + 360) % 360; return hypot(e, n) < LANE.r && b >= LANE.bearing[0] && b <= LANE.bearing[1] ? LANE.high : Infinity; },
    body, lob, cell: oneCell, nuc, slab, slabOut, dna,
  };
})();

if (typeof module !== 'undefined') module.exports = { PL };
