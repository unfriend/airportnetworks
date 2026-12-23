// The plan of the park, worked out of Vienna's open data (park-fetch.mjs; CC BY 4.0) and laid about the story's own places as the city is (ours(),
// city-place.mjs: the first half of the real avenue lies on ours): every tree of the city's register with its kind and size, the paved ground, the
// buildings of the fair and the sports grounds, and how wooded the aerial picture says a place is. Only this, simplified and moved, is in the
// repository (park-plan-data.mjs); no name, no number, no address comes with it. The meadow, its rim and what lies west of the railway are ours.
//   node packages/dive3/src/models/park-plan.mjs <folder> [--place <city-place.mjs>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { hypot, abs, max, min, round, floor, PI } = Math, here = path.dirname(fileURLToPath(import.meta.url));

// ---- reading it back ----
const lines = t => t.trim().split('\n'), rings = s => s.split('|').map(r => { let x = 0, y = 0; return r.trim().split(' ').map(q => { const [a, b] = q.split(',').map(Number); x += a; y += b; return [x / 2, y / 2]; }); });
const rgb = h => [0, 1, 2].map(i => parseInt(h[i], 16) / 15);
let plan = null;
// { trees: [{ e, n, k (a letter: TREE), w (its crown, m), h }], ways: [{ k: a road, b paving, g gravel, r rails, s a court; c its colour in the picture, 0 to 1; R rings }], houses: [{ c, h, R }],
//   cover(e, n): how much of a place lies under crowns, 0 to 1; tone(e, n): how light its green is, 0 to 1 }
export async function read() {
  if (plan) return plan; const D = await import('./park-plan-data.mjs'), [x0, y0, step, nx, ny] = D.GRID, un = t => { const out = []; for (const m of t.matchAll(/([A-P])(\d*)/g)) for (let i = m[2] ? +m[2] : 1; i > 0; i--) out.push(m[1].charCodeAt(0) - 65); return out; }, G = un(D.COVER), at = (e, n, f) => { const x = max(0, min(nx - 1.001, (e - x0) / step - .5)), y = max(0, min(ny - 1.001, (n - y0) / step - .5)), i = floor(x), j = floor(y), u = x - i, v = y - j, g = (a, b) => f(G[b * nx + a]); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
  return (plan = {
    trees: lines(D.TREES).map(l => { const [e, n, r] = l.split(' '); return { e: +e / 2, n: +n / 2, k: r[0], w: parseInt(r[1], 36), h: parseInt(r[2], 36) }; }),
    ways: lines(D.WAYS).map(l => ({ k: l[0], c: rgb(l.slice(1, 4)), R: rings(l.slice(5)) })),
    houses: lines(D.HOUSES).map(l => { const [h, ...r] = l.split(' '); return { c: rgb(h), h: +h.slice(3), R: rings(r.join(' ')) }; }),
    cover: (e, n) => at(e, n, v => (v >> 2) / 3), tone: (e, n) => at(e, n, v => (v & 3) / 3),
  });
}

// ---- writing it ----
// kinds: a chestnut, b a round broad crown (lime, maple, ash), c poplar and willow, d pine, e spruce and other dark cones, f a column, r copper leaves, y young or small
const KIND = g => /^Aesculus/.test(g) ? 'a' : /^Pinus/.test(g) ? 'd' : /^(Picea|Taxus|Abies|Cupress|Chamaecyp|Juniperus|Thuja|Tsuga|Sequoia|Calocedrus|Cedrus|Ilex|Pseudotsuga)/.test(g) ? 'e' : /Italica|Fastigiata|Obelisk|'Skyline'|fastigiata/.test(g) ? 'f' : /Atropunicea|Purpurea|'Crimson|Schwedleri|Faassen|Royal Red|Nigra'|purpurea/.test(g) ? 'r' : /^(Populus|Salix|Alnus|Betula|Elaeagnus)/.test(g) ? 'c' : 'b';
const thin = (L, tol) => { const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }, keep = new Set([0, L.length - 1]), todo = [[0, L.length - 1]]; while (todo.length) { const [a, b] = todo.pop(); let far = tol, at = -1; for (let i = a + 1; i < b; i++) { const d = seg(L[i], L[a], L[b]); if (d > far) { far = d; at = i; } } if (at > 0) { keep.add(at); todo.push([a, at], [at, b]); } } return [...keep].sort((a, b) => a - b).map(i => L[i]); };
const ring = (P, tol) => { P = P.slice(0, -1); let k = 0, d = -1; P.forEach((q, i) => { const e = hypot(q[0] - P[0][0], q[1] - P[0][1]); if (e > d) { d = e; k = i; } }); return [...thin(P.slice(0, k + 1), tol).slice(0, -1), ...thin([...P.slice(k), P[0]], tol).slice(0, -1)]; };
const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; }, mid = P => [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / P.length);
export const inside = (P, q) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > q[1]) !== (P[b][1] > q[1]) && q[0] < (P[b][0] - P[a][0]) * (q[1] - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };
// the railway's line past the park: west of it stand the town's own blocks, which the city leaves out here
export const RAIL = [[-222, 420], [-196, 250], [-206, 100], [-216, -20], [-240, -180], [-262, -330], [-290, -480]];
export const west = (e, n) => { let i = 0; while (i < RAIL.length - 2 && n < RAIL[i + 1][1]) i++; const [a, b] = [RAIL[i], RAIL[i + 1]]; return a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) - e; };

async function main() {
  const dir = process.argv[2], p = process.argv.indexOf('--place'); if (!dir) { console.log('node packages/dive3/src/models/park-plan.mjs <folder of park-fetch.mjs>'); process.exit(2); }
  const { PL, ours: moved, theirs, inPark } = await import(p > 0 ? pathToFileURL(path.resolve(process.argv[p + 1])).href : './city-place.mjs'), J = n => JSON.parse(fs.readFileSync(path.join(dir, n + '.json'), 'utf8')).features, polys = g => (g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]), real = c => PL.m(c[1], c[0]);
  // (what lies along the avenue is brought to its very line: the sheet of rubber leaves it up to 26 m beside)
  const av = PL.avenue, q0 = av.points[0], th = av.bearing * PI / 180, u = [Math.sin(th), Math.cos(th)], OFF = [[-260, 26], [100, 26], [300, 14], [600, 8.5], [900, 4.5], [1100, 0]], ease = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ours = (e, n) => { const p = moved(e, n), x = p[0] - q0[0], y = p[1] - q0[1], s = x * u[0] + y * u[1] - av.from, o = x * u[1] - y * u[0]; let i = 0; while (i < OFF.length - 2 && s > OFF[i + 1][0]) i++; const c = (OFF[i][1] + (OFF[i + 1][1] - OFF[i][1]) * max(0, min(1, (s - OFF[i][0]) / (OFF[i + 1][0] - OFF[i][0])))) * ease(-420, -260, s) * ease(150, 60, abs(o)); return [p[0] - u[1] * c, p[1] + u[0] * c]; };
  const b = fs.readFileSync(path.join(dir, 'photo-17.ppm')), nl = b.indexOf(10), [, W, H, , z, x0, y0] = b.toString('latin1', 0, nl).split(' ').map(Number), px = b.subarray(nl + 1), k = 2 ** z * 256;
  const pic = (e, n) => { const [la, lo] = PL.latlon(e, n), x = max(0, min(W - 1, floor((lo + 180) / 360 * k - 256 * x0))), y = max(0, min(H - 1, floor((1 - Math.asinh(Math.tan(la * PI / 180)) / PI) / 2 * k - 256 * y0))), i = 3 * (y * W + x); return [px[i], px[i + 1], px[i + 2]]; };
  const mean = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]), a = min(...x), c = max(...x), d = min(...y), f = max(...y), s = max(.8, (c - a) / 24, (f - d) / 24), t = [0, 0, 0]; let q = 0; for (let e = a; e <= c; e += s) for (let n = d; n <= f; n += s) if (inside(P, [e, n])) { q++; pic(e, n).forEach((v, i) => { t[i] += v; }); } return q ? t.map(v => v / q) : pic(...mid(P)); };
  const hex = c => c.map(v => round(v / 17).toString(16)).join(''), enc = R => R.map(P => { let x = 0, y = 0; return P.map(q => { const a = round(2 * q[0]), c = round(2 * q[1]), s = `${a - x},${c - y}`; x = a; y = c; return s; }).join(' '); }).join(' | ');
  const M = PL.meadow, lawn = (e, n) => hypot(e - M.at[0], n - M.at[1]) < 150;   // (our own meadow: nothing real there)
  // trees
  const trees = J('BAUMKATOGD').map(f => { const r = real(f.geometry.coordinates), q = f.properties; return { q: ours(...r), k: KIND(q.GATTUNG_ART), w: [5, 3, 5, 8, 11, 14, 17, 20, 23][q.KRONENDURCHMESSER] || 5, h: [6, 4, 8, 13, 18, 23, 28, 33][q.BAUMHOEHE] || 8 }; }).filter(t => inPark(...t.q, 6) && !lawn(...t.q)).sort((a, c) => a.q[0] - c.q[0]);
  // the ground's surfaces
  const sport = J('REALNUT2018OGD').filter(f => /Outdoor/.test(f.properties.NUTZUNG_LEVEL3) || /begrünt/.test(f.properties.NUTZUNG_LEVEL3)).flatMap(f => polys(f.geometry).map(g => g[0].map(real))), CL = { 'Gehweg, Radweg': 'g', 'Befestigte Fläche': 'b', Fahrbahn: 'a', 'Ruhender Verkehr': 'a', 'Private Verkehrsfläche': 'a', Gehsteig: 'b', 'Fußgängerzone': 'b', 'Sonstige Verkehrsfläche': 'b', 'Gleiskörper Bahn': 'r', Schienenbereich: 'r', 'Gleiskörper Wiener Linien': 'r' }, ways = [], houses = [];
  for (const n of ['FMZKVERKEHR2OGD', 'FMZKVERKEHR1OGD']) for (const f of J(n)) { const c = CL[f.properties.LAYER]; if (!c) continue; for (const g of polys(f.geometry)) {
    const raw = g.map(r => r.map(real)), P = raw.map(r => r.map(q => ours(...q))), A = abs(area(P[0])), m = mid(P[0]); if (!P[0].some(q => inPark(...q, 0)) || P[0].every(q => lawn(...q)) || A < (c === 'b' || c === 'g' ? 14 : 30)) continue;
    const wst = west(...m) > 14; if (wst && (c === 'b' && !/Gehsteig|zone/.test(f.properties.LAYER) || /Private/.test(f.properties.LAYER))) continue;
    const col = mean(raw[0]), sat = max(...col) - min(...col), court = c === 'b' && A > 160 && sat > 28 && (col[0] > col[1] + 22 || col[2] > col[0] + 22) && sport.some(s => inside(s, mid(raw[0])));
    const R = P.map(r => ring(r, court ? .7 : .55)).filter((r, i) => r.length > 2 && (!i || abs(area(r)) > 14)); if (R.length) ways.push({ k: court ? 's' : c, c: hex(col), R });
  } }
  // what stands on it (not our own ground, nor the town's blocks west of the railway; the station stays)
  for (const f of J('FMZKBKMOGD')) { const q = f.properties; if (!/Gebäude|Flugdach|Kiosk|berbauung/.test(q.LAYER)) continue; for (const g of polys(f.geometry)) {
    const raw = g[0].map(real), P = raw.map(r => ours(...r)), m = mid(P), A = abs(area(P)), h = (q.O_KOTE || 0) - (q.HOEHE_DGM || 0); if (!P.every(r => inPark(...r, -4)) || A < 26 || P.some(r => hypot(r[0] - M.at[0], r[1] - M.at[1]) < 232) || !(h > 1.8)) continue; const [wx, wy] = PL.wheel.at; if (hypot(m[0] - wx, m[1] - wy) < 34) continue;
    const st = m[0] > -400 && m[0] < -90 && m[1] > 330; if (west(...m) > -10 && !st) continue; const R = ring(P, 1); if (R.length > 2) houses.push({ c: hex(mean(raw)), h: min(60, h), A, R: [R] });
  } }
  houses.sort((a, c) => c.A - a.A);
  // how wooded: where the picture is green, dark and rough. And how light its green is
  const step = 8, gx = -640, gy = -660, nx = 206, ny = 168, cov = new Float32Array(nx * ny), ton = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let g = 0, l = 0, l2 = 0, c = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const [R, G, B] = pic(...theirs(gx + (i + (x + .5) / 8) * step, gy + (j + (y + .5) / 8) * step)), v = .3 * R + .6 * G + .1 * B; c++; if (G > R + 3 && G > B + 3) g++; l += v; l2 += v * v; } l /= c; const s = Math.sqrt(max(0, l2 / c - l * l)); cov[j * nx + i] = g / c * min(1, max(0, (s - 7) / 9)) * min(1, max(0, (104 - l) / 22)); ton[j * nx + i] = min(1, max(0, (l - 52) / 56)); }
  let code = ''; { let last = '', run = 0; const flush = () => { if (run) code += last + (run > 1 ? run : ''); }; for (let i = 0; i < nx * ny; i++) { const c = String.fromCharCode(65 + (round(cov[i] * 3) << 2) + round(ton[i] * 3)); if (c === last) run++; else { flush(); last = c; run = 1; } } flush(); }
  const out = `// Written by park-plan.mjs, never by hand: the park's plan, simplified and moved out of Vienna's open data (tree register, paved ground, buildings;
// "Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0; colours and how wooded a place is out of basemap.at's aerial picture, CC BY 4.0).
// Half metres east and north of the spot, each corner from the one before. TREES: place, kind, crown and height (m, base 36). WAYS: kind, colour, rings.
// HOUSES, the largest first: colour, height, outline. GRID: x0 y0 step across up; COVER: A to P, four times how wooded and how light, with how many alike follow.
export const TREES = \`
${trees.map(t => `${round(2 * t.q[0])} ${round(2 * t.q[1])} ${t.k}${t.w.toString(36)}${t.h.toString(36)}`).join('\n')}\`;
export const WAYS = \`
${ways.map(w => `${w.k}${w.c} ${enc(w.R)}`).join('\n')}\`;
export const HOUSES = \`
${houses.map(w => `${w.c}${w.h.toFixed(1)} ${enc(w.R)}`).join('\n')}\`;
export const GRID = [${gx}, ${gy}, ${step}, ${nx}, ${ny}];
export const COVER = '${code}';
`;
  fs.writeFileSync(path.join(here, 'park-plan-data.mjs'), out); const c = {}; for (const w of ways) c[w.k] = (c[w.k] || 0) + 1;
  console.log('trees', trees.length, 'ways', ways.length, JSON.stringify(c), 'corners', ways.reduce((s, w) => s + w.R.reduce((a, r) => a + r.length, 0), 0), 'houses', houses.length, 'corners', houses.reduce((s, w) => s + w.R[0].length, 0), 'cover', code.length, (out.length / 1000).toFixed(0), 'kB');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
