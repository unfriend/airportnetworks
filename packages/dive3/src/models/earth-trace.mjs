// The Danube as it really runs. Within 125 km of Vienna it is read by eye off the Sentinel-2 pictures (NEAR, MID: pixels of
// s2-64 and s2-256, whose woods along the water lead a search astray); further out it is searched for in s2-danube along
// the shared rough line (PL.danube, Natural Earth's points), as the cheapest way from point to point where water is cheap.
// Written to earth-danube.mjs, [latitude, longitude] in ten-thousandths of a degree, from the Black Forest's side downstream.
//   node packages/dive3/src/models/earth-trace.mjs <folder of earth-fetch.mjs>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js'), here = path.dirname(fileURLToPath(import.meta.url));

export function ppm(f) { const b = fs.readFileSync(f), n = b.indexOf(10), h = b.toString('latin1', 0, n).split(' '); return { w: +h[1], h: +h[2], box: h.slice(4).map(Number), d: b.subarray(n + 1) }; }
// how little a pixel looks like the river, 0 to 1: its grey-green (about 54, 74, 66 in these pictures) and neither forest, field nor town
const dry = (r, g, b) => Math.min(1, Math.hypot((r - 54) / 13, (g - 74) / 16, (b - 66) / 13, (g - r - 19) / 7, (g - b - 8) / 6) / 4.5);
// one piece: the cheapest way through picture P from a to b ([lat, lon]), at most `wide` metres off the rough line
function wire(P, line, wide) {
  const [x0, y0, x1, y1] = P.box, X = lo => (lo - x0) / (x1 - x0) * P.w, Y = la => (y1 - la) / (y1 - y0) * P.h, my = 111195 * (y1 - y0) / P.h, L = line.map(p => { const g = PL.latlon(p[0], p[1]); return [X(g[1]), Y(g[0])]; });
  const pad = Math.ceil(wide / my * 1.6), xs = L.map(p => p[0]), ys = L.map(p => p[1]), X0 = Math.max(1, Math.floor(Math.min(...xs)) - pad), X1 = Math.min(P.w - 2, Math.ceil(Math.max(...xs)) + pad), Y0 = Math.max(1, Math.floor(Math.min(...ys)) - pad), Y1 = Math.min(P.h - 2, Math.ceil(Math.max(...ys)) + pad), w = X1 - X0 + 1, h = Y1 - Y0 + 1;
  const C = new Float32Array(w * h).fill(Infinity), kx = Math.cos((y0 + y1) / 2 * Math.PI / 180) * (x1 - x0) / P.w * 111195 / my;   // (a pixel is kx as wide as it is high)
  // the corridor: distance from the rough line
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + X0, py = y + Y0; let d = 1e9; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], ux = (b[0] - a[0]) * kx, uy = b[1] - a[1], qx = (px - a[0]) * kx, qy = py - a[1], t = Math.max(0, Math.min(1, (qx * ux + qy * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(qx - t * ux, qy - t * uy)); }
    d *= my; if (d > wide) continue;
    let s = 0, n = 0; const q = my < 60 ? 2 : 1; for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const o = 3 * (Math.min(P.h - 1, Math.max(0, py + j)) * P.w + px + i), k = i || j ? 1 : 2; s += k * dry(P.d[o], P.d[o + 1], P.d[o + 2]); n += k; }
    C[y * w + x] = .05 + (s / n) ** 1.5 + .25 * (d / wide) ** 2;
  }
  // Dijkstra with a bucket queue
  const D = new Float32Array(w * h).fill(Infinity), from = new Int32Array(w * h).fill(-1), at = p => (Math.round(p[1]) - Y0) * w + Math.round(p[0]) - X0, best = p => { const c = at(p), n = Math.round(Math.min(wide * .7, 2500) / my); let k = c, v = Infinity; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const x = c % w + i, y = Math.floor(c / w) + j; if (x < 2 || y < 2 || x > w - 3 || y > h - 3) continue; const m = y * w + x, u = (C[m] + C[m - 1] + C[m + 1] + C[m - w] + C[m + w]) / 5 + .1 * Math.hypot(i, j) / (n || 1); if (u < v) { v = u; k = m; } } return k; }, s = best(L[0]), e = best(L[L.length - 1]), B = [], Q = 20;
  const push = (k, v) => { const b = Math.floor(v * Q); (B[b] = B[b] || []).push(k); }; D[s] = 0; push(s, 0);
  for (let b = 0; b < B.length; b++) { const l = B[b]; if (!l) continue; for (let i = 0; i < l.length; i++) { const k = l[i], v = D[k]; if (Math.floor(v * Q) < b) continue; if (k === e) { b = B.length; break; } const x = k % w, y = (k - x) / w; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy || x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue; const m = k + dy * w + dx, c = v + (C[k] + C[m]) / 2 * Math.hypot(dx * kx, dy); if (c < D[m] - 1e-6) { D[m] = c; from[m] = k; push(m, c); } } } }
  const out = []; let cost = 0; for (let k = e; k >= 0; k = from[k]) { out.push([k % w + X0 + .5, Math.floor(k / w) + Y0 + .5]); cost += C[k]; }
  out.reverse(); return { pts: out.map(p => PL.m(y1 - p[1] / P.h * (y1 - y0), x0 + p[0] / P.w * (x1 - x0))), cost: cost / out.length };
}
const along = P => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S; };
// a part of a line, by its place along it
const part = (P, S, a, b) => { const o = []; for (let i = 0; i < P.length; i++) if (S[i] >= a && S[i] <= b) o.push(P[i]); return o; };
const NEAR = [0, 637, 50, 645, 100, 646, 150, 643, 240, 636, 270, 642, 320, 660, 370, 665, 450, 662, 520, 662, 600, 668, 700, 664, 800, 653, 900, 637, 1000, 613, 1050, 601, 1100, 599, 1150, 598, 1200, 597, 1240, 599, 1270, 608, 1300, 622, 1340, 640, 1380, 657, 1405, 672, 1425, 697, 1443, 722, 1455, 745, 1462, 775, 1470, 805, 1485, 825,
  1505, 847, 1525, 870, 1545, 897, 1565, 922, 1590, 950, 1615, 977, 1650, 1010, 1741, 1081, 1811, 1144, 1882, 1193, 1966, 1243, 2065, 1292, 2163, 1344, 2262, 1374, 2360, 1391, 2473, 1398, 2572, 1409, 2656, 1433, 2727, 1439, 2797, 1423, 2860, 1403, 2924, 1405, 3008, 1430, 3093, 1446, 3177, 1433, 3288, 1416];
const MID = [[708, 1102, 772, 1074, 808, 1034, 810, 992, 836, 968, 885, 942, 935, 946, 977, 939, 1013, 935, 1048, 956, 1119, 966, 1176, 960, 1225, 970, 1275, 986],
  [2142, 1178, 2192, 1164, 2228, 1155, 2264, 1174, 2313, 1184, 2363, 1188, 2385, 1209, 2399, 1245, 2442, 1266, 2478, 1295, 2527, 1312, 2570, 1321, 2613, 1352, 2649, 1388, 2684, 1435, 2727, 1463, 2784, 1487, 2841, 1512, 2913, 1537, 2984, 1552, 3055, 1557, 3127, 1552, 3198, 1546, 3269, 1540, 3341, 1555, 3411, 1562]];
export function trace(dir) {
  const say = [], P = ppm(path.join(dir, 's2-danube.ppm')), line = PL.danube().map(p => [p[0], p[1]]), S = along(line), B = P.box, on = line.map(p => { const g = PL.latlon(p[0], p[1]); return g[1] > B[0] + .2 && g[1] < B[2] - .2 && g[0] > B[1] + .1 && g[0] < B[3] - .1; }), i0 = on.indexOf(true), i1 = on.lastIndexOf(true), n = Math.round((S[i1] - S[i0]) / 130000); let far = [];
  for (let k = 0; k < n; k++) { const q = far[far.length - 1], a = S[i0] + (S[i1] - S[i0]) * k / n, L = part(line, S, a, S[i0] + (S[i1] - S[i0]) * (k + 1) / n + 1); if (q) L[0] = q; const w = wire(P, L, 7000); say.push(`stretch ${k + 1} of ${n}: ${w.cost.toFixed(3)}`); far.push(...w.pts.slice(q ? 1 : 0)); }
  const read = (name, a) => { const { w, h, box: b } = ppm(path.join(dir, name + '.ppm')), o = []; for (let i = 0; i < a.length; i += 2) o.push(PL.m(b[3] - a[i + 1] / h * (b[3] - b[1]), b[0] + a[i] / w * (b[2] - b[0]))); return o; };
  far = far.map((p, i) => { let x = 0, y = 0, c = 0; for (let j = Math.max(0, i - 4); j <= Math.min(far.length - 1, i + 4); j++) { x += far[j][0]; y += far[j][1]; c++; } return [x / c, y / c]; });   // (the search goes by whole pixels)
  const own = [...read('s2-256', MID[0]), ...read('s2-64', NEAR), ...read('s2-256', MID[1])], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), close = q => far.reduce((b, p, i) => (d(p, q) < d(far[b], q) ? i : b), 0), a = close(own[0]), b = close(own[own.length - 1]);
  const soft = own.flatMap((p, i) => { if (i === own.length - 1) return [p]; const q = own[i + 1], o = own[i - 1] || p, r = own[i + 2] || q; return [0, .25, .5, .75].map(t => [0, 1].map(c => .5 * (2 * p[c] + (q[c] - o[c]) * t + (2 * o[c] - 5 * p[c] + 4 * q[c] - r[c]) * t * t + (3 * p[c] - o[c] - 3 * q[c] + r[c]) * t * t * t))); });
  return { line: [...far.slice(0, Math.max(0, a - 12)), ...soft, ...far.slice(b + 12)], say };
}
// what a picture of it can still show: dropped where the line bends less than a two-thousandth of the distance from Vienna
const thin = L => { const keep = new Set([0, L.length - 1]), go = (a, b) => { let m = -1, w = 1; const p = L[a], q = L[b], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; for (let i = a + 1; i < b; i++) { const e = Math.abs((L[i][0] - p[0]) * (q[1] - p[1]) - (L[i][1] - p[1]) * (q[0] - p[0])) / l / (20 + Math.hypot(...L[i]) / 2000); if (e > w) { w = e; m = i; } } if (m > 0) { keep.add(m); go(a, m); go(m, b); } }; go(0, L.length - 1); return L.filter((_, i) => keep.has(i)); };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { line, say } = trace(path.resolve(process.argv[2])), L = thin(line), S = PL.danube(); console.log(say.join('\n'));
  let far = 0, n = 0, sum = 0; for (const p of L) if (Math.hypot(...p) < 13000) { let b = 1e9; for (let i = 0; i + 1 < S.length; i++) { const a = S[i], c = S[i + 1], x = c[0] - a[0], y = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); b = Math.min(b, Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y)); } far = Math.max(far, b); sum += b; n++; }
  console.log(`${L.length} points; within 13 km of the spot ${(sum / n).toFixed(0)} m from the shared line in the mean, ${far.toFixed(0)} m at most`);
  fs.writeFileSync(path.join(here, 'earth-danube.mjs'), `// The Danube's middle line, [latitude, longitude] in ten-thousandths of a degree: written by earth-trace.mjs from Sentinel-2\n// pictures (EOxCloudless 2016; credits: src/notes/S1.md). Not edited by hand.\nexport const DANUBE = [${L.map(p => PL.latlon(p[0], p[1]).map(v => Math.round(v * 1e4)).join()).join(', ')}];\n`);
}
