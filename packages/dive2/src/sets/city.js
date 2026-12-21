// The city (WP4; src/SPEC.md sections 2 to 5): a city drawn after Vienna's shape, not a map: the Danube laid on the real
// river's line (geodata.js, as the region draws it), the New Danube and its island, the canal arm, the ring road round the
// old town, the outer belt and the roads out, the districts as lights, then as blocks; the Prater, green between the canal
// and the river, with the meadow by the wheel where the park sits. No streets, no addresses, no real people.
// Its frame is the region's (x east, y up, -z north), one unit half of size_city, its origin DGEO.cityGy units under
// GEO.ref's ground (region.js). Its child, the park, sits under the picnic's spot (DGR.spot).
// What it draws (focus-relative, float32):
//   the ground   a plane about the focus (a polar grid, 1.5 m to 60 km), one shader for the city, the park and the picnic
//                (dgrGroundMat): at first the region's own colours (globe.js's ground shader, pasted in), giving way to
//                the city's over 0.6 decades; the city's classes come from two textures made at load from one classifier
//                (dgrCls: water, meadow, built, road; the rest is wood): 48 km at 47 m a texel, 3 km at 3 m about the
//                spot, the finer one taking over as the coarse texel passes 1 to 3 px (the same classifier: they agree).
//                Its lights start as the region's glow of Vienna (the same pattern, the same noise) and gather where
//                people live. It writes no depth while the region's ground still draws (so the region's lights show).
//   the blocks   instanced boxes (perimeter blocks with a court) in the districts about the Prater, nearest first by focus
//                rings; they rise out of the ground (their roofs drawn first in the ground's own colour, so nothing pops)
// Shared with park.js and picnic.js (pasted right after this file): DGR, the dgr* helpers and shaders.

// Switches for the review of the look (2 December 2026), each a line: false gives the earlier way
const DX_BLOCKLIGHT = true;   // the blocks' footprints keep the city's lights as the ground dims to its streets (medium:
                              // the blocks draw from DGR.blocksUp[0] over the ground they lie on)
const DX_CLOUD = true;        // the clouds' shadows drifting over the park (false: none, and their noise costs one uniform test)
const DX_LONG_RAMPS = true;   // the longer ramps of the city's look: the region's colours give way over Z 4.7 to 3.8, the
                              // roofs take the ground's colour until the blocks are 0.6 up (false: 4.5 to 3.9 and 0.35, as
                              // before: the ground and the roofs run their costly paths for less of the band)
// (each also read through the bench, dxAb in dive.js: dive2.blocklight, dive2.cloud, dive2.ramps; dgrSw below)
const DGR = {
  // places (illustrative: the meadow by the wheel, the wheel, the ring road's centre), lat and lon
  spot: [48.21550, 16.39464],     // the picnic on the meadow south-west of the wheel (150 m): the park's and the picnic's frames
  wheel: [48.2166, 16.3958],      // the Giant Ferris Wheel (its foot)
  ringC: [48.2088, 16.3690],      // the ring road's centre (the old town)
  gy: 0.8,          // the park's and the picnic's ground over their origins (their units: each ball's centre lies under it)
  // the person on the blanket (body.js's): the blanket's top lies DGR.bodyGy body units over the body's origin, the
  // blanket centred under it, its long side from the head (north-west, bearing DGR.head) to the feet
  bodyGy: 0.5, head: 315,
  blanket: [2.0, 1.6, 0.012],     // m: long, wide, thick (drawn, illustrative)
  // the textures: half-widths (m) about the spot, texels a side; texture rows built a load step at most (ms)
  cityHalf: 24000, parkHalf: 1500, texN: 1024, stepMs: 45,
  treeR: 1000,      // m about the spot: the park's trees drawn one by one; beyond, the ground holds their average colour
  crownCover: 0.6, crownLight: 0.73,   // the wood's crowns cover this share of it; a crown's mean shading (park.js)
  // (the ramps 0.6 to 0.9 decades wide, none at its steepest where another is: the city resolves instead of switching,
  // the review of the one shot: two changes of character in a second each at recording 40 and 49)
  base: DX_LONG_RAMPS ? [4.7, 3.8] : [4.5, 3.9],   // Z: the region's colours give way to the city's (uBaseW 1 to 0)
  lightsMorph: [4.65, 3.95],      // Z: the lights leave the region's glow of Vienna for where people live
  // (the bench's switches, dgrBase and dgrMorph: the other way of dive2.ramps, the lights' earlier morph for dive2.lights)
  baseAlt: DX_LONG_RAMPS ? [4.5, 3.9] : [4.7, 3.8], lightsMorphOld: [4.45, 4.05],
  lightsDim: [4.05, 3.4],         // Z: then dim to street lights as the blocks come
  day: [4.1, 2.5], dayMax: 0.85,  // Z: dusk over the city to the last sun on the park (uDay 0 to dayMax)
  blocksUp: [3.66, 3.35], blockR: 4600, blockClear: 380,   // Z the blocks rise over (from 3.66 as before, not 3.95: an earlier start drew one more call and 20,000 more triangles around you at Z 3.8); m about the spot they stand in and keep clear
  cloud: [2.7, 2.3, 0.8, 0.5],    // Z: the clouds' shadows drift over the park in, then out (dgrFrame: while the park draws)
  swapPark: 2.3, swapPicnic: 0.8, // Z where the park's ground, then the picnic's, takes over (the same shader: the same pixels)
  map: null, tex: null, U: null,
};

// ------------------------------------------------------------------------------------------------ small tools --
const dgrClamp = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const dgrSmooth = (a, b, x) => { const t = dgrClamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// a ramp over Z from z0 (0) to z1 (1), z0 > z1 (zooming in)
const dgrRamp = (Z, r) => dgrSmooth(r[0], r[1], Z);
// the bench's switches (dive.js dxAb; outside a bench job always DGR.base, DGR.lightsMorph): the region's colours' ramp
// (dive2.ramps), the lights' morph (dive2.lights)
const dgrBase = () => (dxAb('ramps', DX_LONG_RAMPS) === DX_LONG_RAMPS ? DGR.base : DGR.baseAlt);
const dgrMorph = () => (dxAb('lights', true) === true ? DGR.lightsMorph : DGR.lightsMorphOld);
// the shader text each switch swaps (dxReg), in every material that paints the city's ground (its three grounds, the
// blocks): the lights, the Alps' relief (globe.js's ground pasted in, dgrRegionSrc), and on the blocks their ramp and
// their lights; one kept list, only its flags change
const dgrK = r => `smoothstep(0.0, ${r ? '0.6' : '0.35'}, uH)`;
function dgrSw(blocks) {
  const sw = [[false, DGR_LIT, DGR_LIT_OLD, 'lights'], [false, DGR_HERE, DGR_HERE_OLD, 'lights'], [false, DGEO_RELIEF, DGEO_RELIEF_OLD, 'relief']];
  if (blocks) sw.push([false, dgrK(DX_LONG_RAMPS), dgrK(!DX_LONG_RAMPS), 'ramps'], [false, `const bool DX_BLOCKLIGHT = ${DX_BLOCKLIGHT};`, `const bool DX_BLOCKLIGHT = ${!DX_BLOCKLIGHT};`, 'blocklight']);
  return () => {
    sw[0][0] = sw[1][0] = dxAb('lights', true) !== true; sw[2][0] = dxAb('relief', true) !== true;
    if (blocks) { sw[3][0] = dxAb('ramps', DX_LONG_RAMPS) !== DX_LONG_RAMPS; sw[4][0] = dxAb('blocklight', DX_BLOCKLIGHT) !== DX_BLOCKLIGHT; }
    return sw;
  };
}
function dgrRng(seed) {   // mulberry32: seeded, never Math.random
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function dgrHash(i, j) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function dgrNoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = dgrHash(i, j), b = dgrHash(i + 1, j), c = dgrHash(i, j + 1), d = dgrHash(i + 1, j + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
// metres [east, north] about the spot, of a place
function dgrM(la, lo) { const a = geoLocal(la, lo), b = geoLocal(DGR.spot[0], DGR.spot[1]); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; }
// a polyline of [e, n] metres with half-width h: { p: flat, bb, h }
function dgrLine(pts, h) {
  const p = [].concat(...pts);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  return { p, bb: [x0, y0, x1, y1], h };
}
function dgrSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l > 0 ? dgrClamp(((px - ax) * dx + (py - ay) * dy) / l) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
// the distance from a polyline, or Infinity when farther than m from its box
function dgrDist(L, x, y, m) {
  const b = L.bb;
  if (x < b[0] - m || x > b[2] + m || y < b[1] - m || y > b[3] + m) return Infinity;
  let d = Infinity;
  for (let i = 0; i + 3 < L.p.length; i += 2) d = Math.min(d, dgrSeg(x, y, L.p[i], L.p[i + 1], L.p[i + 2], L.p[i + 3]));
  return d;
}
// refine a polyline by seeded midpoint subdivision (each finer pass goes through the coarser one's points)
function dgrRefine(pts, passes, amp, seed) {
  const r = dgrRng(seed);
  let P = pts.map(p => p.slice());
  for (let k = 0; k < passes; k++) {
    const Q = [P[0]];
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), o = (r() - 0.5) * amp * l;
      Q.push([(a[0] + b[0]) / 2 - dy / (l || 1) * o, (a[1] + b[1]) / 2 + dx / (l || 1) * o], b);
    }
    P = Q; amp *= 0.6;
  }
  return P;
}
const dgrPoly = list => [].concat(...list.map(q => dgrM(q[0], q[1])));

// ------------------------------------------------------------------------------------------------ the classifier --
// The city drawn after Vienna (illustrative): every feature in metres about the spot. Made once.
function dgrMap() {
  if (DGR.map) return DGR.map;
  const M = {}, LL = list => list.map(q => dgrM(q[0], q[1]));
  // the Danube: geodata's line (Natural Earth), as the region draws it, at the region's half-width
  const D = [], G = GEO.danube;
  for (let i = 0; i < G.length; i += 2) { const p = dgrM(G[i], G[i + 1]); if (Math.hypot(p[0], p[1]) < 90000) D.push(p); }
  M.danube = dgrLine(D, DGEO.riverHalf * 1000);
  // the New Danube and the island between (Vienna's stretch): the river's line moved to its left (north-east) bank
  const st = [];
  for (let i = 0; i < G.length; i += 2) if (G[i] < 48.30 && G[i] > 48.15 && G[i + 1] > 16.33 && G[i + 1] < 16.56) st.push(dgrM(G[i], G[i + 1]));
  const off = (P, o) => P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / l * o, p[1] + dx / l * o];
  });
  M.neue = dgrLine(off(st, 480), 100);
  M.island = dgrLine(off(st, 280), 100);
  // the canal arm, the old arm (Alte Donau): drawn after them
  M.canal = dgrLine(dgrRefine(LL([[48.2590, 16.3675], [48.2440, 16.3600], [48.2330, 16.3590], [48.2220, 16.3650], [48.2140, 16.3740], [48.2115, 16.3830],
    [48.2060, 16.3940], [48.1960, 16.4090], [48.1870, 16.4230], [48.1800, 16.4420], [48.1720, 16.4650], [48.1640, 16.4880]]), 2, 0.15, 11), 30);
  M.alte = dgrLine(dgrRefine(LL([[48.2470, 16.4050], [48.2420, 16.4230], [48.2350, 16.4350], [48.2260, 16.4400], [48.2200, 16.4380]]), 2, 0.12, 12), 110);
  // the ring road (FACTS ring_len round its centre), the outer belt (west of the canal), the roads out
  M.ringC = dgrM(DGR.ringC[0], DGR.ringC[1]); M.ringR = ZF('ring_len') / (2 * Math.PI);
  M.radials = [0, 35, 70, 120, 155, 185, 215, 250, 285, 320].map((b, i) => {
    const r = b * Math.PI / 180, dx = Math.sin(r), dy = Math.cos(r), far = b === 70 ? 2050 : 9500, pts = [];
    for (let k = 0; k <= 6; k++) { const s = M.ringR + (far - M.ringR) * k / 6, w = k ? (dgrHash(i, k) - 0.5) * 220 : 0; pts.push([M.ringC[0] + dx * s - dy * w, M.ringC[1] + dy * s + dx * w]); }
    return dgrLine(pts, 16);
  });
  // the Prater: green between the canal and the river, wood with meadows; its avenue; paths; the fair by the wheel
  M.prater = dgrPoly([[48.2195, 16.3925], [48.2172, 16.4005], [48.2130, 16.4120], [48.2080, 16.4250], [48.2020, 16.4380], [48.1930, 16.4560],
    [48.1820, 16.4760], [48.1700, 16.4930], [48.1690, 16.4800], [48.1760, 16.4600], [48.1850, 16.4400], [48.1940, 16.4210], [48.2020, 16.4080],
    [48.2085, 16.3975], [48.2160, 16.3880]]);
  M.meadows = [[48.2150, 16.3948, 200], [48.2095, 16.4075, 230], [48.2040, 16.4200, 170], [48.1965, 16.4370, 200], [48.1880, 16.4560, 160]]
    .map(q => { const p = dgrM(q[0], q[1]); return [p[0], p[1], q[2]]; });
  M.allee = dgrLine([dgrM(48.2170, 16.3950), dgrM(48.1981, 16.4437)], 9);
  M.paths = [
    [[48.2178, 16.3930], [48.2160, 16.3975], [48.2120, 16.4010], [48.2100, 16.4040], [48.2075, 16.4110]],
    [[48.2128, 16.3905], [48.2118, 16.3960], [48.2126, 16.4002]],
    [[48.2158, 16.3905], [48.2166, 16.3930]],
    [[48.2060, 16.4130], [48.2025, 16.4160], [48.2000, 16.4235], [48.1975, 16.4300]],
  ].map((l, i) => dgrLine(dgrRefine(LL(l), 3, 0.25, 30 + i), 2.5));
  M.fair = dgrM(48.2175, 16.3985).concat([250]);
  // Vienna's edge (drawn), the woods to the west, the game park, the wetland wood east of the river, smaller parks
  M.edge = dgrPoly([[48.3230, 16.3500], [48.3100, 16.4200], [48.2900, 16.4900], [48.2600, 16.5500], [48.2200, 16.5770], [48.1600, 16.5500],
    [48.1250, 16.4700], [48.1180, 16.3800], [48.1250, 16.3000], [48.1450, 16.2200], [48.1900, 16.1820], [48.2400, 16.2000], [48.2800, 16.2400], [48.3100, 16.2900]]);
  M.woods = dgrPoly([[48.3400, 16.2000], [48.3050, 16.3250], [48.2700, 16.3180], [48.2500, 16.2950], [48.2250, 16.2750], [48.2000, 16.2600],
    [48.1800, 16.2500], [48.1500, 16.2300], [48.1300, 16.2000], [48.1200, 16.0500], [48.3400, 16.0500]]);
  M.lobau = dgrPoly([[48.2050, 16.4800], [48.1950, 16.5200], [48.1700, 16.5600], [48.1550, 16.5600], [48.1650, 16.5100], [48.1850, 16.4900]]);
  M.parks = [[48.1680, 16.2300, 2200, 0.1], [48.1845, 16.3120, 650, 0.45], [48.2245, 16.3755, 320, 0.4], [48.2045, 16.3795, 200, 0.5],
    [48.1520, 16.4400, 1100, 0.3], [48.2400, 16.4100, 450, 0.6]].map(q => { const p = dgrM(q[0], q[1]); return [p[0], p[1], q[2], q[3]]; });
  M.lines = [M.danube, M.neue, M.island, M.canal, M.alte, M.allee].concat(M.radials, M.paths);
  // the lookup grid (speed only: the same answers): cells DGR_G.cs metres a side over DGR_G.half about the spot, each with
  // the segments within reach of it (by kind) and, for each area, whether the whole cell is inside (1), outside (0) or
  // crossed by its edge (-1: tested point by point)
  const Gr = M.grid = { cs: DGR_G.cs, half: DGR_G.half, nx: Math.ceil(2 * DGR_G.half / DGR_G.cs), cells: [] }, nx = Gr.nx, cs = Gr.cs, x0 = -Gr.half;
  for (let i = 0; i < nx * nx; i++) Gr.cells.push({ s: [], a: [0, 0, 0, 0, 0, 0] });
  const kinds = [[M.danube], [M.neue], [M.island], [M.canal], [M.alte], [M.allee], M.paths, M.radials];
  const reach = cs * 0.7072 + 60;
  kinds.forEach((Ls, k) => { for (const L of Ls) for (let i = 0; i + 3 < L.p.length; i += 2) {
    const ax = L.p[i], ay = L.p[i + 1], bx = L.p[i + 2], by = L.p[i + 3], r = reach + L.h;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx) + r - x0) / cs));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r - x0) / cs)), j1 = Math.min(nx - 1, Math.floor((Math.max(ay, by) + r - x0) / cs));
    for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
      if (dgrSeg(x0 + (ii + 0.5) * cs, x0 + (j + 0.5) * cs, ax, ay, bx, by) <= r) Gr.cells[j * nx + ii].s.push(ax, ay, bx, by, L.h, k);
    }
  } });
  M.areas = [M.prater, M.edge, M.woods, M.lobau];
  M.areas.forEach((A, k) => {
    // inside or out by each row's crossings at the cells' centres, then the cells an edge passes near: tested point by point
    for (let j = 0; j < nx; j++) {
      const cy = x0 + (j + 0.5) * cs, X = [];
      for (let q = 0, w = A.length - 2; q < A.length; w = q, q += 2) { const ya = A[w + 1], yb = A[q + 1]; if ((ya > cy) !== (yb > cy)) X.push(A[w] + (cy - ya) / (yb - ya) * (A[q] - A[w])); }
      X.sort((u, v) => u - v);
      for (let ii = 0, c = 0; ii < nx; ii++) { const cx = x0 + (ii + 0.5) * cs; while (c < X.length && X[c] < cx) c++; Gr.cells[j * nx + ii].a[k] = c % 2; }
    }
    const r = cs * 0.7072 + 1;
    for (let q = 0, w = A.length - 2; q < A.length; w = q, q += 2) {
      const ax = A[w], ay = A[w + 1], bx = A[q], by = A[q + 1];
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx) + r - x0) / cs));
      const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r - x0) / cs)), j1 = Math.min(nx - 1, Math.floor((Math.max(ay, by) + r - x0) / cs));
      for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) if (dgrSeg(x0 + (ii + 0.5) * cs, x0 + (j + 0.5) * cs, ax, ay, bx, by) <= r) Gr.cells[j * nx + ii].a[k] = -1;
    }
  });
  return (DGR.map = M);
}
// The classes at a point (metres about the spot) for a texel tx metres wide: out [water, meadow, built, road] (each
// 0..1, the rest wood: gardens, woods, the Prater's trees). Bands are drawn by the share of the texel they cover.
const DGR_G = { cs: 250, half: 26000 };
const DGR_CV = new Float64Array(8);
function dgrCls(e, n, tx, o) {
  const M = dgrMap(), G = M.grid, cov = (d, h) => dgrClamp(0.5 + (h - d) / tx);
  // each kind of line's cover here: danube, neue, island, canal, alte, allee, paths, radials (each with its half-width)
  const ci = Math.floor((e + G.half) / G.cs), cj = Math.floor((n + G.half) / G.cs), cell = ci >= 0 && cj >= 0 && ci < G.nx && cj < G.nx ? G.cells[cj * G.nx + ci] : null;
  const cv = DGR_CV.fill(0);
  if (cell && tx < 100) {
    const S = cell.s;
    for (let i = 0; i < S.length; i += 6) { const k = S[i + 5], c = cov(dgrSeg(e, n, S[i], S[i + 1], S[i + 2], S[i + 3]), S[i + 4]); if (c > cv[k]) cv[k] = c; }
  } else {
    const kinds = [[M.danube], [M.neue], [M.island], [M.canal], [M.alte], [M.allee], M.paths, M.radials];
    kinds.forEach((Ls, k) => { for (const L of Ls) cv[k] = Math.max(cv[k], cov(dgrDist(L, e, n, tx + 600), L.h)); });
  }
  const area = k => { const a = cell ? cell.a[k] : -1; return a < 0 ? dgeoPip(e, n, M.areas[k]) : a === 1; };
  const w = Math.max(cv[0], cv[1], cv[3], cv[4]), isl = cv[2];
  const inP = area(0), inE = area(1);
  // roads (outside the Prater) and the Prater's avenue and paths
  let a = 0;
  if (inP) a = Math.max(cv[5], cv[6]);
  else if (inE || Math.hypot(e - M.ringC[0], n - M.ringC[1]) < 9600) {
    const rx = e - M.ringC[0], ry = n - M.ringC[1], rr = Math.hypot(rx, ry), ph = Math.atan2(ry, rx) * 180 / Math.PI;
    a = Math.max(cov(Math.abs(rr - M.ringR), 30), cv[7]);
    if (ph > 60 || ph < -60) a = Math.max(a, cov(Math.abs(rr - 2800), 24));
  }
  a *= 1 - w;
  const rest = Math.max(0, 1 - w - a);
  let g = 0, b = 0;
  if (inP) {
    // the Prater: wood, its meadows open (their edges roughened), the fair by the wheel built low and lit
    let mw = 0;
    const nz = 0.18 * (dgrNoise(e / 90, n / 90) - 0.5);
    for (const q of M.meadows) { const d = Math.hypot(e - q[0], n - q[1]) / q[2] + nz; mw = Math.max(mw, dgrClamp(0.5 + (1 - d) * q[2] / tx)); }
    const fd = Math.hypot(e - M.fair[0], n - M.fair[1]);
    const fair = fd < M.fair[2] && Math.hypot(e, n) > 170 ? 0.55 : 0;
    b = rest * fair; g = (rest - b) * mw;
  } else if (isl > 0 && w < 1) {
    g = rest * isl * 0.8; b = 0;
    if (inE) b = (rest - g) * 0.3;
  } else if (inE) {
    // the city: built, densest in the old town, thinning outwards and over the river; parks and the woods in it
    const rc = Math.hypot(e - M.ringC[0], n - M.ringC[1]);
    let bd = rc < M.ringR ? 0.95 : rc < 2800 ? 0.88 : 0.88 * Math.exp(-(rc - 2800) / 7000);
    bd *= 0.75 + 0.5 * dgrNoise(e / 900, n / 900);
    if ((e - M.ringC[0]) * 0.6 + (n - M.ringC[1]) * 0.8 > 2600) bd *= 0.7;   // (across the river: lower)
    let green = 0, gm = 0;
    if (area(2) || area(3)) { green = 1; gm = 0.08; }
    for (const q of M.parks) { const d = Math.hypot(e - q[0], n - q[1]); if (d < q[2]) { green = Math.max(green, dgrClamp((q[2] - d) / tx + 0.5)); gm = q[3]; } }
    b = rest * dgrClamp(bd) * (1 - green); g = rest * green * gm;
  } else {
    // outside: fields, villages, the woods
    const v = dgrNoise(e / 2500 + 7.3, n / 2500 + 1.9), vb = dgrSmooth(0.64, 0.78, v) * 0.45;
    const wood = area(2) || area(3) ? 1 : dgrSmooth(0.62, 0.7, dgrNoise(e / 1800 + 3.1, n / 1800 + 8.7)) * 0.8;
    b = rest * vb; g = (rest - b) * (1 - wood);
  }
  o[0] = w; o[1] = g; o[2] = b; o[3] = a;
  return o;
}
// the wood's share at a point (the rest of the classes): where the park's trees stand
function dgrWood(e, n, tx) { const o = dgrCls(e, n, tx, [0, 0, 0, 0]); return Math.max(0, 1 - o[0] - o[1] - o[2] - o[3]); }
// a texture of the classes, half metres a side about the spot, N texels: made a few rows a call (true while more)
function dgrTexStep(THREE, T, half, N) {
  if (!T.data) { T.data = new Uint8Array(N * N * 4); T.row = 0; }
  const tx = 2 * half / N, o = [0, 0, 0, 0], now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), t0 = now();
  while (T.row < N && now() - t0 < DGR.stepMs) {
    const j = T.row++, n = -half + (j + 0.5) * tx;
    for (let i = 0; i < N; i++) {
      dgrCls(-half + (i + 0.5) * tx, n, tx, o);
      const k = 4 * (j * N + i);
      T.data[k] = Math.round(o[0] * 255); T.data[k + 1] = Math.round(o[1] * 255); T.data[k + 2] = Math.round(o[2] * 255); T.data[k + 3] = Math.round(o[3] * 255);
    }
  }
  if (T.row < N) return true;
  const t = new THREE.DataTexture(T.data, N, N, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  T.tex = t;
  return false;
}

// ------------------------------------------------------------------------------------------------- the shaders --
// The uniforms the three grounds and everything coloured like the ground share (one object: a frame writes them once)
function dgrU(THREE) {
  if (DGR.U) return DGR.U;
  const sp = geoLocal(DGR.spot[0], DGR.spot[1]);
  DGR.U = {
    uCT: { value: null }, uPT: { value: null }, uCH: { value: DGR.cityHalf }, uPH: { value: DGR.parkHalf },
    uPxM: { value: 1 }, uDay: { value: 0 }, uLit: { value: 0 }, uLs: { value: 0 }, uLk: { value: 1 }, uTR: { value: DGR.treeR },
    uCov: { value: DGR.crownCover * DGR.crownLight }, uOff: { value: new THREE.Vector2() },
    uSpot: { value: new THREE.Vector2(sp[0] * 1000, sp[1] * 1000) }, uVR: { value: ZF('size_city') / 2 },
    uRing: { value: new THREE.Vector2(...dgrM(DGR.ringC[0], DGR.ringC[1])) }, uT: { value: 0 }, uCloud: { value: 0 },
  };
  return DGR.U;
}
// The clouds' shadows on the park (the review of the look: twelve seconds of still lawn): large soft shapes drifting with
// the wind, a function of the place and the story's time only (uT), so seeking stays exact; 0 outside DGR.cloud (uCloud),
// where it costs one uniform test. dgrCloud(en): 0 in the sun, up to uCloud under a cloud. Its own small noise, so the
// dots' vertex shader can use it too.
const DGR_CLOUD = `
uniform float uT, uCloud;
float dgrCH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float dgrCN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(dgrCH(i), dgrCH(i + vec2(1.0, 0.0)), f.x), mix(dgrCH(i + vec2(0.0, 1.0)), dgrCH(i + vec2(1.0, 1.0)), f.x), f.y); }
float dgrCloud(vec2 en) {
  if (uCloud < 0.001) return 0.0;
  vec2 q = (en - vec2(4.0, 1.5) * uT) / 260.0;
  return uCloud * smoothstep(0.5, 0.78, 0.65 * dgrCN(q) + 0.35 * dgrCN(q * 2.3 + 4.1));
}
`;
const DGR_UNI = `
uniform sampler2D uCT, uPT;
uniform float uCH, uPH, uPxM, uDay, uLit, uLs, uLk, uTR, uCov, uVR;
uniform vec2 uOff, uSpot, uRing;
vec3 dgrCrown() { return mix(vec3(0.065, 0.095, 0.055), vec3(0.15, 0.27, 0.08), uDay); }
${DGR_CLOUD}
`;
// the lights (dgrLit, pasted at the end of DGR_FINE): its own text, so the bench's switch dive2.lights can swap it
const DGR_LIT = `// the lights: as the region's glow of Vienna at first (its pattern, its noise), then where people live (here)
vec3 dgrLit(vec2 en, vec3 km, float pxm, float here) {
  if (uLit < 0.001 || (uLs > 0.999 && here < 0.001)) return vec3(0.0);
  float s = 0.0, sc = 0.0;
  if (uLs < 0.999) s = smoothstep(0.48, 0.72, dgOct(km, pxm * 1000.0, 3.0, 40.0, 5));
  if (uLs > 0.001) sc = smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4));
  vec2 er = (en + uSpot) / uVR;
  float g = max(0.0, exp(-dot(er, er) * 3.2) - 0.0408) / 0.9592;
  // the city's own lights (as uLs comes in; at 0 exactly the region's glow): pin-points of lamps once a 9 m cell spans
  // 2 px (one hash), the glow between them gathered (s squared), brightest in the old town and thinning out to the edge
  float lamp = 0.0;
  if (uLs > 0.001) {
    float lc = 9.0 * pxm;
    lamp = step(0.86, diveHash(vec3(floor(en / 9.0), 1.0))) * smoothstep(1.5, 4.0, lc) * (1.0 - smoothstep(40.0, 120.0, lc));
    lamp *= mix(1.0, 2.5 * (1.0 - smoothstep(0.1, 0.3, length(fract(en / 9.0) - 0.5))), smoothstep(4.0, 12.0, lc));
  }
  float pat = mix(0.5 + 0.9 * s, 0.30 + 0.95 * sc * sc + 1.4 * lamp * min(here, 1.0), uLs);   // (the same mean, more spread, the lamps 1.4: gold glints that hold as the day comes)
  float centre = mix(1.25, 0.45, smoothstep(1500.0, 12000.0, length(en - uRing)));
  float lit = mix(g, here * uLk * centre, uLs) * pat * 0.85 * uLit * (1.0 - 0.45 * uDay / ${DGR.dayMax.toFixed(2)});   // (the lamps and lit footprints hold through the turn to day)
  return mix(vec3(1.0, 0.72, 0.38), vec3(1.0, 0.84, 0.62), 0.6 * min(dgrRoadW, 1.0) * uLs) * min(lit, 1.6);
}`;
// (the earlier lights, before the look round of 2 December 2026: the bench's switch dive2.lights false, with the earlier
// share of light on the blocks and the streets, DGR_HERE_OLD, and the earlier morph, DGR.lightsMorphOld)
const DGR_LIT_OLD = `// the lights: as the region's glow of Vienna at first (its pattern, its noise), then where people live (here)
vec3 dgrLit(vec2 en, vec3 km, float pxm, float here) {
  if (uLit < 0.001 || (uLs > 0.999 && here < 0.001)) return vec3(0.0);
  float s = 0.0;
  if (uLs < 0.999) s = smoothstep(0.48, 0.72, dgOct(km, pxm * 1000.0, 3.0, 40.0, 5));
  if (uLs > 0.999) s = smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4));
  else if (uLs > 0.001) s = mix(s, smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4)), uLs);
  vec2 er = (en + uSpot) / uVR;
  float g = max(0.0, exp(-dot(er, er) * 3.2) - 0.0408) / 0.9592;
  float lit = mix(g, here * uLk, uLs) * (0.5 + 0.9 * s) * 0.85 * uLit * (1.0 - 0.65 * uDay / ${DGR.dayMax.toFixed(2)});
  return vec3(1.0, 0.72, 0.38) * min(lit, 1.6);
}`;
const DGR_HERE = 'here = B * 0.85 + A * (1.0 - path) * 1.9; dgrRoadW = A * (1.0 - path);', DGR_HERE_OLD = 'here = B * 1.15 + A * (1.0 - path) * 1.8;';
// the ground's colour at en (metres east and north of the spot), km (the same point, km about the focus, content frame),
// pxm (pixels a metre at the focus): its classes from the textures, sharpened as a texel grows on screen and roughened by
// noise weighted by its size on screen; dusk to day by uDay; the lights (first as the region's glow of Vienna)
const DGR_FINE = `
const float DGR_N = ${DGR.texN}.0;
float dgrRoadW = 0.0;   // (the last dgrFine's share of road, for its lights: roads are strings of light)
vec3 dgrFine(vec2 en, vec3 km, float pxm, out float here) {
  vec2 cu = en / (2.0 * uCH) + 0.5, pu = en / (2.0 * uPH) + 0.5;
  vec4 c = texture2D(uCT, cu);
  float inP = 1.0 - smoothstep(0.42, 0.48, max(abs(pu.x - 0.5), abs(pu.y - 0.5)));
  float wP = inP * smoothstep(1.0, 3.0, 2.0 * uCH / DGR_N * pxm);
  if (wP > 0.0) c = mix(c, texture2D(uPT, pu), wP);
  float tpx = mix(2.0 * uCH, 2.0 * uPH, wP) / DGR_N * pxm;
  vec3 g3 = vec3(en.x, 0.0, -en.y);
  float n1 = dgOct(g3, pxm, 4.0, 256.0, 6), n2 = dgOct(g3 * 1.7 + 3.1, pxm, 3.0, 24.0, 3);
  float e = clamp(0.6 / max(tpx, 1e-3), 0.03, 0.5), rough = (n1 - 0.5) * 0.6 * smoothstep(2.0, 8.0, tpx);
  float W = smoothstep(0.5 - e, 0.5 + e, c.r + rough);
  float A = smoothstep(0.5 - e, 0.5 + e, c.a + rough * 0.5) * (1.0 - W);
  float G = c.g, B = c.b, Fo = max(0.0, 1.0 - c.r - c.g - c.b - c.a), sum = max(G + B + Fo, 1e-4), rest = 1.0 - W - A;
  G *= rest / sum; B *= rest / sum; Fo *= rest / sum;
  vec3 meadow = mix(vec3(0.095, 0.125, 0.07), vec3(0.34, 0.44, 0.15), uDay) * (0.78 + 0.44 * n2);
  meadow = mix(meadow, mix(vec3(0.12, 0.12, 0.07), vec3(0.46, 0.44, 0.20), uDay), smoothstep(0.55, 0.8, n1) * 0.45);
  // mown stripes about 7 m wide, gently wavering, light and dark by turns (features the size of the view while the
  // meadow fills it; the review of the one shot found nothing there but grain), in as they span a few pixels
  float mw = dot(en, vec2(0.80, 0.60)) / 7.0 + 0.35 * sin(dot(en, vec2(-0.60, 0.80)) / 23.0);
  meadow *= 1.0 + 0.16 * sin(mw * 3.14159265) * smoothstep(1.5, 4.0, 7.0 * pxm);
  vec3 under = mix(vec3(0.07, 0.09, 0.055), vec3(0.17, 0.24, 0.09), uDay) * (0.8 + 0.4 * n1);
  float far = smoothstep(0.8 * uTR, uTR, length(en));
  vec3 wood = mix(under, dgrCrown() * (0.85 + 0.3 * n2), uCov * far);
  vec3 built = mix(vec3(0.10, 0.09, 0.085), vec3(0.36, 0.33, 0.30), uDay) * (0.8 + 0.4 * n2);
  // (water at dusk mirrors the sky, as the region's river ribbon; near the old town it takes a little of the banks' light)
  vec3 water = mix(vec3(0.05, 0.07, 0.13), vec3(0.13, 0.23, 0.27), uDay) * (0.9 + 0.2 * n1) + vec3(0.10, 0.07, 0.05) * (1.0 - uDay)
    + vec3(1.0, 0.72, 0.38) * 0.07 * uLit * uLs * (1.0 - uDay) * (1.0 - smoothstep(1500.0, 6000.0, length(en - uRing))) * (0.5 + n2);
  float path = step(c.b + 0.05, c.g + max(0.0, 1.0 - c.r - c.g - c.b - c.a));
  vec3 road = mix(mix(vec3(0.11, 0.105, 0.10), vec3(0.40, 0.39, 0.37), uDay), mix(vec3(0.15, 0.13, 0.10), vec3(0.58, 0.52, 0.40), uDay), path);
  // (the streets carry the light, the blocks between them dimmer: the review of the look, a hierarchy of light)
  here = B * 0.85 + A * (1.0 - path) * 1.9; dgrRoadW = A * (1.0 - path);
  return (W * water + A * road + G * meadow + Fo * wood + B * built) * (1.0 - 0.25 * dgrCloud(en));
}
${DGR_LIT}
`;
// the region's ground colour (globe.js's shader as a function), for the city's ground while it hands over
function dgrRegionSrc() {
  const s = String(typeof DGEO_GROUND_F === 'string' ? DGEO_GROUND_F : '');
  const r = s.replace(/void\s+main\s*\(\s*\)\s*\{/, 'vec3 dgrRegionCol() {').replace('gl_FragColor = vec4(col, 1.0);', 'return col;');
  if (r !== s && r.includes('vec3 dgrRegionCol()') && r.includes('return col;')) return r;
  // (globe.js's shader changed shape: a plain dusk colour instead, and the noise the fine colours need)
  return `uniform sampler2D uLand, uPatch; uniform vec3 uSun; uniform float uPxKm, uPatchKm, uLandKm, uWater;
varying vec3 vDir, vKm; varying vec2 vEN;
${DIVE_OCTAVE}
${DGEO_OCT}
vec3 dgrRegionCol() { return vec3(0.17, 0.13, 0.10); }`;
}
const DGR_GROUND_V = `
attribute vec3 aDir; attribute vec2 aEN;
uniform float uMU;
varying vec3 vDir, vKm, vM, vWN, vWV, vWS; varying vec2 vEN;
void main() {
  vDir = aDir; vEN = aEN; vM = position * uMU; vKm = vM * 0.001;
  vWN = vWV = vWS = vec3(0.0, 1.0, 0.0);   // (the globe's limb only: uLimb 0 here)
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
// The ground's material: one shader for the three grounds (uMU: metres a set unit). uBaseW: the region's colours' weight
// (the city's ground only), and the region's again past the city's texture.
function dgrGroundMat(K, set, unitM) {
  const { THREE } = K, U = dgrU(THREE), T = dgeoTex(THREE), Sn = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uMU: { value: unitM }, uBaseW: { value: 0 },
      uLand: { value: T.land }, uPatch: { value: T.patch }, uSun: { value: new THREE.Vector3(Sn[0], Sn[1], Sn[2]) },
      uPxKm: { value: 1 }, uPatchKm: { value: T.patchKm }, uLandKm: { value: T.landKm }, uWater: { value: 0 }, uLimb: { value: 0 } }),
    vertexShader: DGR_GROUND_V, extensions: { derivatives: true },
    fragmentShader: `${dgrRegionSrc()}
${DGR_UNI}
uniform float uBaseW;
varying vec3 vM;
${DGR_FINE}
void main() {
  vec2 en = vec2(vM.x, -vM.z) + uOff;
  float edge = smoothstep(0.86, 0.96, max(abs(en.x), abs(en.y)) / uCH), wb = max(uBaseW, edge);
  float here = 0.0;
  vec3 col = wb < 0.999 ? dgrFine(en, vKm, uPxM, here) : vec3(0.0);
  if (wb > 0.001) col = mix(col, dgrRegionCol(), wb);
  gl_FragColor = vec4(col + dgrLit(en, vKm, uPxM, here), 1.0);
}`,
  });
  // (pushed back, as the region's ground, but by less: it lies on the region's ground's tangent plane, so over it; what
  // a level lays on it draws over it)
  Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  diveClip(m, { shell: true });
  dxReg(m, dgrSw(false));
  set.mats.push(m);
  return m;
}
// A ground: a polar grid about the focus's foot (its rings r0 to r1 in set units, x q apart, nSeg a ring) on the plane y =
// gy of a set's frame, unitM metres a unit; S the spot in the set's units (the plane's en about the spot). Each vertex
// carries its globe direction and its km about GEO.ref (for the region's colours). Stored less the focus F.
function dgrGround(THREE, F, gy, unitM, S, r0, r1, q = 1.22, nSeg = 48) {
  const R = [0];
  for (let r = r0; r < r1 * q; r *= q) R.push(Math.min(r, r1));
  const nV = 1 + (R.length - 1) * nSeg, P = new Float32Array(nV * 3), D = new Float32Array(nV * 3), EN = new Float32Array(nV * 2);
  const sp = geoLocal(DGR.spot[0], DGR.spot[1]);
  const put = (i, x, z) => {
    P[3 * i] = x - F[0]; P[3 * i + 1] = gy - F[1]; P[3 * i + 2] = z - F[2];
    const e = sp[0] + (x - S[0]) * unitM / 1000, n = sp[1] - (z - S[2]) * unitM / 1000, ll = geoLatLon(e, n), d = geoUnit(ll[0], ll[1]);
    D[3 * i] = d[0]; D[3 * i + 1] = d[1]; D[3 * i + 2] = d[2]; EN[2 * i] = e; EN[2 * i + 1] = n;
  };
  put(0, F[0], F[2]);
  for (let k = 1; k < R.length; k++) for (let j = 0; j < nSeg; j++) { const a = 2 * Math.PI * j / nSeg; put(1 + (k - 1) * nSeg + j, F[0] + R[k] * Math.cos(a), F[2] + R[k] * Math.sin(a)); }
  const idx = [], ring = [];
  for (let j = 0; j < nSeg; j++) idx.push(0, 1 + (j + 1) % nSeg, 1 + j);
  ring.push(idx.length);
  for (let k = 1; k + 1 < R.length; k++) {
    for (let j = 0; j < nSeg; j++) {
      const a = 1 + (k - 1) * nSeg + j, b = 1 + (k - 1) * nSeg + (j + 1) % nSeg, c = a + nSeg, d = b + nSeg;
      idx.push(a, b, d, a, d, c);
    }
    ring.push(idx.length);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  g.setAttribute('aEN', new THREE.BufferAttribute(EN, 2));
  g.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  g.userData.dgr = { R, ring };
  return g;
}
// how many of a ground's indices draw at scale s: the rings whose inner radius is inside the view (or the core)
function dgrGroundCount(g, s) {
  const { R, ring } = g.userData.dgr, lim = DIVE.lim * 1.2 / s;
  let n = ring[0];
  for (let k = 1; k < ring.length; k++) { if (R[k] >= lim) break; n = ring[k]; }
  return n;
}
// the shared uniforms at Z (each frame, from whichever ground draws: pure in Z)
// t: the story's time, from the sets that draw while the clouds can show (the city, the park): the clouds' drift; where
// they are out (DGR.cloud) it is 0, so the uniforms stay a function of Z and t wherever they draw
function dgrFrame(Z, t) {
  const U = DGR.U;
  if (!U) return;
  const c = DGR.cloud, cw = dxAb('cloud', DX_CLOUD) ? dgrRamp(Z, [c[0], c[1]]) * (1 - dgrRamp(Z, [c[2], c[3]])) : 0;
  U.uCloud.value = 0.9 * cw;
  if (cw <= 0) U.uT.value = 0; else if (typeof t === 'number') U.uT.value = t;
  U.uPxM.value = divePxu(1) / Math.pow(10, Z) * 2;   // (the view's 2 units are 10^Z metres)
  U.uDay.value = DGR.dayMax * dgrRamp(Z, DGR.day);
  U.uLit.value = diveTier(Math.pow(10, ZL(DIVE_LKEY.city) - Z), DGEO.vieFade[0], null);
  U.uLs.value = dgrRamp(Z, dgrMorph());
  U.uLk.value = 1 - 0.55 * dgrRamp(Z, DGR.lightsDim);
}
// the light from the sun on things (content frame): low in the west-south-west as globe.js's sun, raised for the shading
const DGR_SUN = (() => { const az = DGEO.sunAz * Math.PI / 180, el = 28 * Math.PI / 180; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; })();
const DGR_LAMBERT = `
vec3 dgrLight(vec3 n) { float d = max(0.0, dot(normalize(n), normalize(vec3(${DGR_SUN.map(x => x.toFixed(4)).join(', ')}))));
  return mix(vec3(0.16, 0.17, 0.24), vec3(0.42, 0.44, 0.55), 0.5 + 0.5 * n.y) * mix(0.55, 1.0, uDay) + vec3(1.0, 0.82, 0.62) * d * mix(0.35, 1.0, uDay); }
`;

// --------------------------------------------------------------------------------------------------- the set --
SETS.city = function (K) {
  const { THREE } = K, set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), unitM = ZF('size_city') / 2;
  const Lp = ZL(DIVE_LKEY.park), rp = Math.pow(10, Lp - L);
  const SP = dgeoCity(DGR.spot[0], DGR.spot[1]);   // the spot on the city's ground
  const child = { at: [SP[0], DGEO.cityGy - DGR.gy * rp, SP[2]], q: [0, 0, 0, 1] };
  const regionGone = ZL(DIVE_LKEY.region) - DIVE_TIER.max;   // Z under which the region no longer draws (its ground: gone)
  const S = { T1: {}, T2: {} };
  const st = Z => ({
    ground: Z >= DGR.swapPark && Z <= dgrBase()[0] + 0.4,
    base: 1 - dgrRamp(Z, dgrBase()),
    depth: Z < regionGone + 0.01,
    blocks: Z < DGR.blocksUp[0], up: dgrRamp(Z, DGR.blocksUp),
  });
  Object.assign(set, {
    L, Lkey, child, childKey: 'park', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    // (until its own ground and lights come, the city is the region's glow of Vienna, drawn by region.js: test C)
    paintedBy: { set: 'region', f: [-2.3, -0.6] },
    build(K2, F) {
      set.F = F;
      dgrU(THREE);
      if (!DGR.map) { dgrMap(); return true; }
      if (!S.T1.tex) { dgrTexStep(THREE, S.T1, DGR.cityHalf, DGR.texN); if (S.T1.tex) DGR.U.uCT.value = S.T1.tex; return true; }
      if (!S.T2.tex) { dgrTexStep(THREE, S.T2, DGR.parkHalf, DGR.texN); if (S.T2.tex) { DGR.U.uPT.value = S.T2.tex; DGR.tex = [S.T1.tex, S.T2.tex]; } return true; }
      // the focus's offset from the spot (metres, east and north): every ground's textures sit about the spot
      DGR.U.uOff.value.set((F[0] - SP[0]) * unitM, -(F[2] - SP[2]) * unitM);
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, DGEO.cityGy, unitM, SP, 1e-4, 4, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm);
        S.ground.renderOrder = 16; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      dgrBlocks(K, set, S, F, SP, unitM);
      S.ground.visible = S.blocks.visible = false;
      set.prime = [S.T1.tex, S.T2.tex, S.geo, S.bgeo];
      return false;
    },
    update(P, t) {
      const Z = P.dz, w = st(Z), s = Math.pow(10, L - Z);
      if (!S.blocks) return;
      dgrFrame(Z, t);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, s));
      S.gm.uniforms.uBaseW.value = w.base;
      S.gm.uniforms.uPxKm.value = DGR.U.uPxM.value * 1000;
      S.gm.depthWrite = w.depth;
      const n = w.blocks ? diveRingCount(S.rings, s) : 0;
      S.blocks.visible = w.blocks && n > 0;
      S.blocks.count = n;
      S.bm.uniforms.uH.value = w.up;
    },
    // whether its ground draws at Z (region.js leaves its own cap out under it)
    groundOn(Z) { return !!S.ground && st(Z).ground; },
    // the ground fills the view once the region's colours begin to give way (before, the region's ground does)
    cover(Z) { return st(Z).ground && Z <= dgrBase()[0] ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('city')) || !S.blocks) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), nb = w.blocks ? diveRingCount(S.rings, Math.pow(10, lf)) : 0;
      return { draws: (w.ground ? 1 : 0) + (nb ? 1 : 0), tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + nb * 10, points: 0, segs: 0 };
    },
  });
  return set;
};

// The blocks: perimeter blocks with a court, in districts (each its own street grid, turned), where the classifier says
// built; none within DGR.blockClear of the spot nor in the fair; sorted into focus rings, drawn nearest first.
function dgrBlocks(K, set, S, F, SP, unitM) {
  const { THREE } = K, r = dgrRng(4242), M = dgrMap(), R = DGR.blockR, o = [0, 0, 0, 0];
  // the districts: seeded centres, each a grid angle
  const C = [];
  for (let i = 0; i < 40; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * (R + 600); C.push([Math.cos(a) * d, Math.sin(a) * d, r() * Math.PI / 2]); }
  C.push([M.ringC[0], M.ringC[1], 0.35]);
  const near = (e, n) => { let b = 0, bd = Infinity; C.forEach((c, i) => { const d = (e - c[0]) ** 2 + (n - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const B = [], pitch = 104;
  C.forEach((c, ci) => {
    const ca = Math.cos(c[2]), sa = Math.sin(c[2]), ext = 1700;
    for (let u = -ext; u <= ext; u += pitch) for (let v = -ext; v <= ext; v += pitch) {
      const e = c[0] + u * ca - v * sa, n = c[1] + u * sa + v * ca, rr = Math.hypot(e, n);
      if (rr > R || rr < DGR.blockClear || near(e, n) !== ci) continue;
      if (Math.hypot(e - M.fair[0], n - M.fair[1]) < M.fair[2] + 60) continue;
      dgrCls(e, n, 40, o);
      if (o[2] < 0.5 || o[0] > 0.02 || o[3] > 0.3 || r() > o[2]) continue;
      const w = 62 + 24 * r(), d = 58 + 26 * r(), h = 11 + 13 * o[2] + 5 * r();
      B.push({ e, n, a: c[2], w, d, h, t: r() });
    }
  });
  // one box less its floor, y from 0 to 1, x and z from -0.5 to 0.5
  const pos = [], nor = [], loc = [];
  const face = (n, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); nor.push(...n); loc.push(p[0], p[1], p[2]); } };
  const h = 0.5;
  face([0, 1, 0], [-h, 1, -h], [-h, 1, h], [h, 1, h], [h, 1, -h]);
  face([1, 0, 0], [h, 0, -h], [h, 1, -h], [h, 1, h], [h, 0, h]);
  face([-1, 0, 0], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-h, 0, -h]);
  face([0, 0, 1], [h, 0, h], [h, 1, h], [-h, 1, h], [-h, 0, h]);
  face([0, 0, -1], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [h, 0, -h]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  // per block: its size in metres (for the windows) and a tint
  const n = B.length, cen = new Float64Array(n * 3);
  B.forEach((b, i) => { cen[3 * i] = SP[0] + b.e / unitM; cen[3 * i + 1] = DGEO.cityGy; cen[3 * i + 2] = SP[2] - b.n / unitM; });
  S.rings = diveRings(cen, F, 300 / unitM);
  const aS = new Float32Array(n * 4);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
  Array.from(S.rings.order).forEach((bi, i) => {
    const b = B[bi];
    aS[4 * i] = b.w; aS[4 * i + 1] = b.h; aS[4 * i + 2] = b.d; aS[4 * i + 3] = b.t;
  });
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4));
  g.computeBoundingSphere();
  const U = dgrU(THREE);
  const bm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uMU: { value: unitM }, uH: { value: 0 } }),
    vertexShader: `attribute vec4 aS; uniform float uMU, uH;
varying vec3 vM, vN, vL; varying vec4 vS;
void main() {
  vec3 p = position; p.y *= uH;
  vec4 w = instanceMatrix * vec4(p, 1.0);
  vM = w.xyz * uMU; vN = normalize(mat3(instanceMatrix) * normal); vL = position; vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * w;
}`,
    fragmentShader: `${DIVE_OCTAVE}
${DGEO_OCT}
${DGR_UNI}
const bool DX_BLOCKLIGHT = ${DX_BLOCKLIGHT};
uniform float uH;
varying vec3 vM, vN, vL; varying vec4 vS;
${DGR_FINE}
${DGR_LAMBERT}
void main() {
  vec2 en = vec2(vM.x, -vM.z) + uOff;
  float k = ${dgrK(DX_LONG_RAMPS)}, here = 0.0;
  float court = step(max(abs(vL.x), abs(vL.z)), 0.5 - 14.0 / max(vS.x, vS.z));
  vec3 g = vec3(0.0);
  if (k < 0.999) {
    g = dgrFine(en, vM * 0.001, uPxM, here);
    // (the lights sit on the blocks before the blocks stand up: as the ground's lights dim to the streets (uLk) the
    // blocks' footprints keep theirs and their courts go dark, so the mottle breaks into lit blocks; at uLk 1, the
    // blocks' first frame, exactly the ground's. DX_BLOCKLIGHT false: as the ground)
    float lk = DX_BLOCKLIGHT ? (1.0 - 0.7 * court * (1.0 - uLk) / 0.55) / max(uLk, 0.45) : 1.0;
    g += dgrLit(en, vM * 0.001, uPxM, here) * lk;
  }
  vec3 n = normalize(vN), lt = dgrLight(n);
  // roofs in five tones (tile, dark tile, two greys, an old copper), a lighter parapet; the court a garden, never a
  // black hole; walls warm on the sun's side and cool in the shade (the review of the look: a waffle before)
  float rt = floor(fract(vS.w * 7.3) * 5.0);
  vec3 roof = rt < 1.0 ? vec3(0.46, 0.24, 0.17) : rt < 2.0 ? vec3(0.32, 0.20, 0.17) : rt < 3.0 ? vec3(0.37, 0.36, 0.35) : rt < 4.0 ? vec3(0.44, 0.40, 0.35) : vec3(0.27, 0.36, 0.32);
  roof *= (0.88 + 0.24 * fract(vS.w * 13.1)) * (1.0 + 0.22 * smoothstep(0.43, 0.5, max(abs(vL.x), abs(vL.z))));
  vec3 courtC = mix(dgrCrown() * 1.15, vec3(0.16, 0.15, 0.11), 0.35) * lt + vec3(1.0, 0.75, 0.45) * 0.10 * uLit * (1.0 - 0.6 * uDay);
  roof = mix(roof * lt, courtC, court);
  float sd = smoothstep(-0.1, 0.5, dot(n, normalize(vec3(${DGR_SUN.map(x => x.toFixed(4)).join(', ')}))));
  vec3 wall = mix(vec3(0.62, 0.55, 0.45), vec3(0.70, 0.66, 0.60), fract(vS.w * 3.1)) * lt * mix(vec3(0.55, 0.60, 0.74), vec3(1.25, 1.17, 1.05), sd);
  float u = (abs(n.x) > 0.5 ? vL.z * vS.z : vL.x * vS.x), fl = vL.y * vS.y * uH;
  vec2 cell = vec2(floor(u / 3.6), floor(fl / 3.3)), fc = vec2(fract(u / 3.6), fract(fl / 3.3));
  float win = step(0.3, fc.x) * step(fc.x, 0.75) * step(0.3, fc.y) * step(fc.y, 0.8) * step(0.8, fl);
  float on = step(0.55, fract(sin(dot(cell + vS.w * 17.0, vec2(12.9898, 78.233))) * 43758.5453));
  wall += vec3(1.0, 0.75, 0.45) * win * on * uLit * mix(1.25, 0.35, uDay / ${DGR.dayMax.toFixed(2)});
  vec3 col = n.y > 0.5 ? roof : wall;
  gl_FragColor = vec4(mix(g, col, k), 1.0);
}`,
  });
  diveClip(bm, { shell: true, pos: 'w.xyz' });
  dxReg(bm, dgrSw(true));
  set.mats.push(bm);
  const mesh = new THREE.InstancedMesh(g, bm, n);
  Array.from(S.rings.order).forEach((bi, i) => {
    const b = B[bi];
    v.set(cen[3 * bi] - F[0], cen[3 * bi + 1] - F[1], cen[3 * bi + 2] - F[2]);
    q.setFromAxisAngle(ax, b.a); sc.set(b.w / unitM, b.h / unitM, b.d / unitM);
    m4.compose(v, q, sc); mesh.setMatrixAt(i, m4);
  });
  mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 17;
  set.group.add(mesh);
  S.blocks = mesh; S.bm = bm; S.bgeo = g; S.nBlocks = n;
}
