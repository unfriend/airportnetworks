// The plan of the city, worked out of Vienna's open data (city-fetch.mjs; CC BY 4.0) and laid about the story's own places
// (city-place.mjs): the outlines of the built plots with what stands on them, the waters, the main roads, the bridges. Only
// this, simplified and moved, is in the repository (city-plan-data.mjs); no name, no number, no address comes with it. The aerial pictures go,
// laid the same way, to <folder>/city-c1.rgb and city-c2.rgb, which city.mjs reads (--src <folder>).
//   node packages/dive3/src/models/city-plan.mjs <folder>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PL, ours, theirs, inPark, AVEND } from './city-place.mjs';
const { hypot, abs, max, min, round, PI, cos } = Math;
// the ground pictures: [half their square, metres; texels a side; their middle, metres east and north]
export const MAPS = { C1: [5900, 1280, 0, 0], C2: [2400, 1536, -650, -350] };
export const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
export const middle = P => { let x = 0, y = 0, a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const c = P[j][0] * P[i][1] - P[i][0] * P[j][1]; a += c; x += (P[j][0] + P[i][0]) * c; y += (P[j][1] + P[i][1]) * c; } return abs(a) < 1e-6 ? P[0] : [x / (3 * a), y / (3 * a)]; };
export const inside = (P, q) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > q[1]) !== (P[b][1] > q[1]) && q[0] < (P[b][0] - P[a][0]) * (q[1] - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };
const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const off = (p, L) => { let d = 1 / 0; for (let i = 1; i < L.length; i++) d = min(d, seg(p, L[i - 1], L[i])); return d; };
function thin(L, tol) {   // Douglas and Peucker
  const keep = new Set([0, L.length - 1]), todo = [[0, L.length - 1]];
  while (todo.length) { const [a, b] = todo.pop(); let far = tol, at = -1; for (let i = a + 1; i < b; i++) { const d = seg(L[i], L[a], L[b]); if (d > far) { far = d; at = i; } } if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); } }
  return [...keep].sort((a, b) => a - b).map(i => L[i]);
}
function outline(P, tol) {
  if (hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.5) P = P.slice(0, -1);
  const far = Q => { let k = 0, d = -1; Q.forEach((q, i) => { const e = hypot(q[0] - Q[0][0], q[1] - Q[0][1]); if (e > d) { d = e; k = i; } }); return k; };
  let i = far(P), Q = [...P.slice(i), ...P.slice(0, i)], j = far(Q); Q = [...thin(Q.slice(0, j + 1), tol).slice(0, -1), ...thin([...Q.slice(j), Q[0]], tol).slice(0, -1)];
  // a corner cut off (short side between two long ones): brought back to one corner
  for (let k = 0; k < Q.length && Q.length > 4; k++) {
    const n = Q.length, a = Q[(k + n - 1) % n], b = Q[k], c = Q[(k + 1) % n], d = Q[(k + 2) % n]; if (hypot(c[0] - b[0], c[1] - b[1]) > 2.6 * tol) continue;
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], q = ux * vy - uy * vx; if (abs(q) < 0.3 * hypot(ux, uy) * hypot(vx, vy)) continue;
    const t = ((c[0] - b[0]) * vy - (c[1] - b[1]) * vx) / q; if (t < 0 || t * hypot(ux, uy) > 4 * tol) continue; Q[k] = [b[0] + ux * t, b[1] + uy * t]; Q.splice((k + 1) % n, 1); k--;
  }
  return area(Q) < 0 ? Q.reverse() : Q;   // counter-clockwise, seen from above with north up
}

const USE = {   // what stands on a piece of land: D closed houses, M rows, S slabs, V villas, H halls, C great single houses
  'dichtes Wohn(misch)gebiet': 'D', 'Geschäfts-, Kern- u. Mischgebiete': 'D', 'Büro- und Verwaltungsviertel': 'D', 'Wohn(misch)gebiet mittlerer Dichte': 'M', 'Mischnutzung wenig dicht': 'M', 'großvolumiger, solitärer Wohn(misch)bau': 'S', 'locker bebautes Wohn(misch)gebiet': 'V',
  'Industrie, prod. Gewerbe, Großhandel inkl. Lager': 'H', 'solitäre Handelsstrukturen': 'H', 'Transport und Logistik inkl. Lager': 'H', 'Kultur, Freizeit, Messe': 'C', 'Bildung': 'C', 'Gesundheit und Einsatzorg.': 'C', 'Militärische Anlagen': 'C', 'Sport und Bad (Indoor)': 'H', 'Energieversorgung u. Rundfunkanlagen': 'H',
  'Gewässer inkl. Bachbett': 'w', 'Wald': 'f', 'Park, Grünanlage': 'p', 'Friedhof': 'p', 'Wiese': 'm', 'Straßenraum begrünt': 'a', 'Bahnhöfe und Bahnanlagen': 'r', 'Sport und Bad (Outdoor), Camping': 's',
};
const enc = P => { let x = 0, y = 0; return P.map(p => { const a = round(p[0]), b = round(p[1]), s = `${a - x},${b - y}`; x = a; y = b; return s; }).join(' '); };

async function main() {
  const dir = process.argv[2]; if (!dir) { console.log('node packages/dive3/src/models/city-plan.mjs <folder of city-fetch.mjs>'); process.exit(2); }
  const J = n => JSON.parse(fs.readFileSync(path.join(dir, n + '.json'), 'utf8')).features, polys = g => (g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]), at = c => ours(...PL.m(c[1], c[0]));
  const photo = z => { const b = fs.readFileSync(path.join(dir, `photo-${z}.ppm`)), n = b.indexOf(10), h = b.toString('latin1', 0, n).split(' ').map(Number), d = b.subarray(n + 1), [, w, hh, , , x0, y0] = h, k = 2 ** z * 256;
    return (e, n2) => { const [la, lo] = PL.latlon(e, n2), x = min(w - 1.01, max(0, (lo + 180) / 360 * k - 256 * x0 - .5)), y = min(hh - 1.01, max(0, (1 - Math.asinh(Math.tan(la * PI / 180)) / PI) / 2 * k - 256 * y0 - .5)), i = x | 0, j = y | 0, u = x - i, v = y - j; return [0, 1, 2].map(c => (d[3 * (j * w + i) + c] * (1 - u) + d[3 * (j * w + i + 1) + c] * u) * (1 - v) + (d[3 * ((j + 1) * w + i) + c] * (1 - u) + d[3 * ((j + 1) * w + i + 1) + c] * u) * v); }; };
  const P14 = photo(14), P15 = photo(15), AV = PL.avenue.points, dir1 = [(AV[1][0] - AV[0][0]) / PL.avenue.long, (AV[1][1] - AV[0][1]) / PL.avenue.long], ave = [AV[0], [AV[0][0] + dir1[0] * AVEND, AV[0][1] + dir1[1] * AVEND]];
  // the aerial pictures, laid as the town is (--pics: these alone)
  const pictures = () => { for (const [n, [half, k, ce, cn]] of Object.entries(MAPS)) { const o = Buffer.alloc(3 * k * k), pic = n === 'C1' ? P14 : P15, s = 2 * half / k; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const e = ce - half + (x + .5) * s, q = cn + half - (y + .5) * s, t = hypot(e, q) < 6500 ? theirs(e, q) : [e, q], c = [0, 0, 0]; const m = n === 'C1' ? 2 : 1; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const v = pic(t[0] + (i - (m - 1) / 2) * s / m, t[1] + (j - (m - 1) / 2) * s / m); for (let z = 0; z < 3; z++) c[z] += v[z] / (m * m); } for (let z = 0; z < 3; z++) o[3 * (y * k + x) + z] = round(c[z]); } fs.writeFileSync(path.join(dir, `city-${n.toLowerCase()}.rgb`), o); console.log(n, k); } };
  if (process.argv.includes('--pics')) return pictures();
  const built = [], land = [], count = {};
  for (const f of J('REALNUT2018OGD')) {
    const k = USE[f.properties.NUTZUNG_LEVEL3]; if (!k) continue;
    for (const g of polys(f.geometry)) {
      const raw = g[0].map(c => PL.m(c[1], c[0])), m0 = middle(raw), r = hypot(...m0), far = k === 'w' ? 8600 : 8000; if (!(r < far)) continue;
      const P = outline(raw.map(p => ours(...p)), k === 'w' ? (r < 3500 ? 2.5 : 6) : k < 'a' ? (r < 1700 ? 2 : r < 4500 ? 4 : 7) : r < 3500 ? 5 : 15), A = abs(area(P)), m = middle(P);
      if (P.length < 3 || A < (k === 'w' ? 250 : k < 'a' ? (r < 4500 ? 260 : 500) : 900)) continue;
      if (k < 'a') {
        if (P.some(p => inPark(...p, 12)) || inPark(...m, 20) || P.some(p => off(p, ave) < 46) || off(m, ave) < 60) continue;
        // how red its roofs are and how light it is, from the picture (every few metres inside)
        let red = 0, gr = 0, li = 0, c = 0; const x = raw.map(p => p[0]), y = raw.map(p => p[1]), x0 = min(...x), x1 = max(...x), y0 = min(...y), y1 = max(...y), s = max(5, (x1 - x0) / 30, (y1 - y0) / 30);
        for (let e = x0; e <= x1; e += s) for (let n = y0; n <= y1; n += s) if (inside(raw, [e, n])) { const [R, G, B] = P14(e, n), l = (R + G + B) / 3; c++; li += l; if (R > G + 7) red++; if (G > R + 7 && G > B + 7) gr++; }
        built.push({ k, P, m, red: min(9, round(20 * red / (c || 1))), light: max(0, min(9, round((li / (c || 1) - 55) / 11))), green: min(9, round(12 * gr / (c || 1))) });
      } else { if (k !== 'w' && P.every(p => inPark(...p, -20))) continue; land.push({ k, P, m }); }
      count[k] = (count[k] || 0) + 1;
    }
  }
  // the main roads, joined end to end, and what crosses water
  const G = J('STRASSENGRAPHOGD').map(f => ({ c: f.properties.FRC, w: f.properties.FOW, up: f.properties.LEVELINTERMEDIATE, L: f.geometry.coordinates.map(at) })).filter(s => s.L.some(p => hypot(...p) < 8000)), water = land.filter(l => l.k === 'w');
  const roads = []; {
    const E = G.filter(s => [1, 2, 4].includes(s.c)), key = p => `${round(p[0] / 3)},${round(p[1] / 3)}`, node = new Map(); E.forEach((s, i) => { for (const p of [s.L[0], s.L[s.L.length - 1]]) { const k = key(p); if (!node.has(k)) node.set(k, []); node.get(k).push(i); } });
    const used = new Set(); const grow = (L, c) => { for (;;) { const e = L[L.length - 1], b = L[L.length - 2], d = [e[0] - b[0], e[1] - b[1]], q = hypot(...d) || 1; let best = -1, bd = 0.75, bl = null; for (const j of node.get(key(e)) || []) { if (used.has(j) || (E[j].c === 4) !== (c === 4)) continue; const M = key(E[j].L[0]) === key(e) ? E[j].L : [...E[j].L].reverse(), v = [M[1][0] - M[0][0], M[1][1] - M[0][1]], t = (v[0] * d[0] + v[1] * d[1]) / q / (hypot(...v) || 1); if (t > bd) { bd = t; best = j; bl = M; } } if (best < 0) return L; used.add(best); L = [...L, ...bl.slice(1)]; } };
    E.forEach((s, i) => { if (used.has(i) || s.L.length < 2) return; used.add(i); let L = grow(s.L, s.c); L = grow([...L].reverse(), s.c); if (L.slice(1).reduce((a, p, j) => a + hypot(p[0] - L[j][0], p[1] - L[j][1]), 0) > 90 && !L.some(p => inPark(...p, 5))) roads.push({ c: s.c, L: thin(L, 5) }); });
  }
  const big = water.filter(w => abs(area(w.P)) > 5000).map(w => ({ P: w.P, x0: min(...w.P.map(p => p[0])), x1: max(...w.P.map(p => p[0])), y0: min(...w.P.map(p => p[1])), y1: max(...w.P.map(p => p[1])) }));
  const wet = p => big.some(w => p[0] >= w.x0 && p[0] <= w.x1 && p[1] >= w.y0 && p[1] <= w.y1 && inside(w.P, p)), bridges = [];
  // (the map's waters stop at a bridge: a road is over water where water lies on both its sides)
  const over = (p, d) => wet(p) || [1, -1].every(k => [14, 24, 36, 50].some(o => wet([p[0] - d[1] * o * k, p[1] + d[0] * o * k])));
  for (const s of G) { if (![1, 2, 4, 6].includes(s.c)) continue; for (let i = 1; i < s.L.length; i++) { const a = s.L[i - 1], b = s.L[i], l = hypot(b[0] - a[0], b[1] - a[1]), m = max(1, round(l / 6)); for (let j = 0; j <= m; j++) { const p = [a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (l > 0.5 && hypot(...p) < 8000 && over(p, d)) bridges.push({ p, c: s.c, d }); } } }
  // points over water gathered into one line a bridge
  const B = []; for (const q of bridges) { let g = B.find(b => b.some(o => hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]) < 34 && abs(o.d[0] * q.d[0] + o.d[1] * q.d[1]) > 0.86)); if (g) g.push(q); else B.push([q]); }
  const spans = B.map(g => { let sx = 0, sy = 0; for (const q of g) { const s = q.d[0] * g[0].d[0] + q.d[1] * g[0].d[1] < 0 ? -1 : 1; sx += s * q.d[0]; sy += s * q.d[1]; } const l = hypot(sx, sy), d = [sx / l, sy / l], c = [0, 1].map(k => g.reduce((s, q) => s + q.p[k], 0) / g.length), t = g.map(q => (q.p[0] - c[0]) * d[0] + (q.p[1] - c[1]) * d[1]), w = g.map(q => (q.p[1] - c[1]) * d[0] - (q.p[0] - c[0]) * d[1]); return { a: [c[0] + d[0] * min(...t), c[1] + d[1] * min(...t)], b: [c[0] + d[0] * max(...t), c[1] + d[1] * max(...t)], w: max(...w) - min(...w), c: min(...g.map(q => q.c)) }; }).filter(s => hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 22);
  const out = `// Written by city-plan.mjs, never by hand: the city's plan, simplified and moved out of Vienna's open data (land use 2018, street
// graph; "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0; roof colours a plot out of basemap.at's aerial picture, CC BY 4.0).
// Metres east and north of the spot, each corner from the one before. BUILT: kind, how red, light and green it is (0 to 9), its outline. LAND: kind, outline. ROADS: class, line. SPANS: bridges, a b width class.
export const BUILT = \`
${built.map(b => `${b.k}${b.red}${b.light}${b.green} ${enc(b.P)}`).join('\n')}\`;
export const LAND = \`
${land.map(b => `${b.k} ${enc(b.P)}`).join('\n')}\`;
export const ROADS = \`
${roads.map(b => `${b.c} ${enc(b.L)}`).join('\n')}\`;
export const SPANS = ${JSON.stringify(spans.map(s => [...s.a, ...s.b, s.w, s.c].map(v => round(v))))};
`;
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'city-plan-data.mjs'), out);
  console.log(JSON.stringify(count), 'built', built.length, 'corners', built.reduce((s, b) => s + b.P.length, 0), 'land', land.length, 'roads', roads.length, 'spans', spans.length, (out.length / 1000).toFixed(0), 'kB');
  if (!process.argv.includes('--plan')) pictures();
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
