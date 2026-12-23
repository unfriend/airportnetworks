// data/stack.bin for the set `stack`: the way every link of the story's two layers takes across its leaf (src/notes/stack.md).
// What is linked is the authors' (NMD_DATA, packages/nmd/src/sets/data.js, through src/sets/data.js); the way is ours: a straight line between two genes for
// each of 5,879 pairs is a ball of wool, so lines that run much the same way are drawn together into streams, as the veins of a leaf are. The ends stay where they are.
// The method: bundling by the density of the lines themselves (Hurter, Ersoy, Telea 2012, "Graph bundling by kernel density estimation"), written anew here.
//   node packages/muscle/src/models/stack.mjs            nothing to download, a few seconds
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { write } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), sets = path.join(here, '..', 'sets'), text = f => fs.readFileSync(f, 'utf8').replace(/^if \(typeof module.*$/m, '');
const box = vm.createContext({ atob: s => Buffer.from(s, 'base64').toString('binary'), performance });
vm.runInContext(text(path.join(here, '..', '..', '..', 'nmd', 'src', 'sets', 'data.js')) + '\n' + text(path.join(sets, 'data.js')) + '\n;globalThis.M = MUSCLE_DATA;', box);
const M = box.M; M.prep(1e9);
const N = M.N, X = i => M.pos[2 * i], Y = i => M.pos[2 * i + 1];

// ---- the pairs: those both layers have, the muscle's own, the heart's own
const key = (a, b) => (a < b ? a * 4096 + b : b * 4096 + a), listed = l => { const P = M.links(l), s = new Set(); for (let k = 0; k < P.length; k += 2) s.add(key(P[k], P[k + 1])); return s; };
const inM = listed(M.L_MUSCLE), inH = listed(M.L_HEART), all = [...new Set([...inM, ...inH])].sort((a, b) => a - b), deg = new Int32Array(N); for (const k of all) { deg[k >> 12]++; deg[k & 4095]++; }
// (each drawn from its busier end)
const pairs = all.map(k => { let a = k >> 12, b = k & 4095; if (deg[b] > deg[a]) [a, b] = [b, a]; return { a, b, of: inM.has(k) ? (inH.has(k) ? 0 : 1) : 2, len: Math.hypot(X(a) - X(b), Y(a) - Y(b)) }; });

// ---- the streams: points along each line move up the slope of the density of all lines, with a kernel that gets narrower, and each line is smoothed after each step
const STEP = 0.028, G = 420, E = 1.05, cell = 2 * E / G;
for (const p of pairs) { const n = Math.max(2, Math.ceil(p.len / STEP)); p.x = new Float64Array(n + 1); p.y = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { p.x[i] = X(p.a) + (X(p.b) - X(p.a)) * i / n; p.y[i] = Y(p.a) + (Y(p.b) - Y(p.a)) * i / n; } }
const D = new Float32Array(G * G), T = new Float32Array(G * G);
function density(h) {
  D.fill(0); for (const p of pairs) for (let i = 1; i < p.x.length - 1; i++) { const u = (p.x[i] + E) / cell - 0.5, v = (p.y[i] + E) / cell - 0.5, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b; if (a < 0 || b < 0 || a > G - 2 || b > G - 2) continue; const k = b * G + a; D[k] += (1 - f) * (1 - g); D[k + 1] += f * (1 - g); D[k + G] += (1 - f) * g; D[k + G + 1] += f * g; }
  // (three box filters: near enough to a bell)
  const r = Math.max(1, Math.round(h / cell / 1.7)); for (let q = 0; q < 3; q++) { for (let b = 0; b < G; b++) { let s = 0; for (let a = -r; a < G; a++) { if (a + r < G) s += D[b * G + a + r]; if (a - r - 1 >= 0) s -= D[b * G + a - r - 1]; if (a >= 0) T[b * G + a] = s / (2 * r + 1); } } for (let a = 0; a < G; a++) { let s = 0; for (let b = -r; b < G; b++) { if (b + r < G) s += T[(b + r) * G + a]; if (b - r - 1 >= 0) s -= T[(b - r - 1) * G + a]; if (b >= 0) D[b * G + a] = s / (2 * r + 1); } } }
}
const at = (x, y) => { const u = Math.max(0, Math.min(G - 2, (x + E) / cell - 0.5)), v = Math.max(0, Math.min(G - 2, (y + E) / cell - 0.5)), a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, k = b * G + a; return D[k] * (1 - f) * (1 - g) + D[k + 1] * f * (1 - g) + D[k + G] * (1 - f) * g + D[k + G + 1] * f * g; };
for (let it = 0, h = 0.13; it < 16; it++, h *= 0.84) {
  density(h);
  for (const p of pairs) {
    const n = p.x.length - 1; if (n < 3) continue;
    for (let i = 1; i < n; i++) { const s = i / n, hold = Math.min(1, 3.2 * Math.min(s, 1 - s)), e = 1.5 * cell, gx = at(p.x[i] + e, p.y[i]) - at(p.x[i] - e, p.y[i]), gy = at(p.x[i], p.y[i] + e) - at(p.x[i], p.y[i] - e), l = Math.hypot(gx, gy); if (l < 1e-9) continue;
      // (across the line only: a point never runs along its own line towards the crowd)
      const tx = p.x[i + 1] - p.x[i - 1], ty = p.y[i + 1] - p.y[i - 1], tl = Math.hypot(tx, ty) || 1, d = (gx * tx + gy * ty) / tl; let mx = gx - d * tx / tl, my = gy - d * ty / tl; const m = 0.42 * h * hold / l; p.x[i] += mx * m; p.y[i] += my * m; }
    for (let q = 0; q < 6; q++) { let px = p.x[0], py = p.y[0]; for (let i = 1; i < n; i++) { const x = p.x[i], y = p.y[i]; p.x[i] = 0.5 * x + 0.25 * (px + p.x[i + 1]); p.y[i] = 0.5 * y + 0.25 * (py + p.y[i + 1]); px = x; py = y; } }
    // (no further from its own straight way than a quarter of its length)
    for (let i = 1; i < n; i++) { const s = i / n, x0 = X(p.a) + (X(p.b) - X(p.a)) * s, y0 = Y(p.a) + (Y(p.b) - Y(p.a)) * s, dx = p.x[i] - x0, dy = p.y[i] - y0, d = Math.hypot(dx, dy), m = 0.26 * p.len; if (d > m) { p.x[i] = x0 + dx * m / d; p.y[i] = y0 + dy * m / d; } }
  }
}
// ---- fewer points, where a line bends and no more often than it must
density(0.02);
let crowd = 0; for (const p of pairs) { let s = 0; for (let i = 1; i < p.x.length - 1; i++) s += at(p.x[i], p.y[i]); p.crowd = s / Math.max(1, p.x.length - 2); crowd = Math.max(crowd, p.crowd); }
const count = [], pts = [], ends = [], of = [], thick = []; let pieces = 0;
let top = 0; for (let i = 0; i < G * G; i++) top = Math.max(top, D[i]);   // (thick: how many lines run where a piece runs, 0 to 1 by its root: a set thins the light of each by it, so that a stream of a hundred is bright, not white)
// (first in the file what carries the shape: the lines in the thick of a stream and the short ones; a set that draws fewer stops there)
pairs.sort((a, b) => (b.crowd / crowd - 0.55 * b.len) - (a.crowd / crowd - 0.55 * a.len) || a.a - b.a || a.b - b.b);
for (const p of pairs) {
  const n = p.x.length - 1, keep = [0, n], tol = 0.0065;
  for (let more = true; more && keep.length < 9;) { more = false; let worst = tol, w = -1; for (let q = 0; q + 1 < keep.length; q++) { const a = keep[q], b = keep[q + 1], ux = p.x[b] - p.x[a], uy = p.y[b] - p.y[a], l = Math.hypot(ux, uy) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((p.x[i] - p.x[a]) * uy - (p.y[i] - p.y[a]) * ux) / l; if (d > worst) { worst = d; w = i; } } } if (w > 0) { keep.push(w); keep.sort((a, b) => a - b); more = true; } }
  ends.push(p.a, p.b); of.push(p.of); count.push(keep.length - 2); for (let q = 1; q < keep.length - 1; q++) pts.push(Math.round(32000 * p.x[keep[q]]), Math.round(32000 * p.y[keep[q]])); pieces += keep.length - 1;
  for (let q = 0; q + 1 < keep.length; q++) { let s = 0; for (let i = keep[q]; i <= keep[q + 1]; i++) s += at(p.x[i], p.y[i]); thick.push(Math.round(255 * Math.sqrt(s / (keep[q + 1] - keep[q] + 1) / top))); }
}
let L = 0; for (const p of pairs) for (let i = 0; i + 1 < p.x.length; i++) L += Math.hypot(p.x[i + 1] - p.x[i], p.y[i + 1] - p.y[i]);
console.log(`${pairs.length} links (${of.filter(o => o === 0).length} in both, ${of.filter(o => o === 1).length} in muscle only, ${of.filter(o => o === 2).length} in the heart only), ${pieces} pieces, ${L.toFixed(0)} leaf radii long`);
write('stack', { arrays: { ends: Uint16Array.from(ends), of: Uint8Array.from(of), bends: Uint8Array.from(count), way: Int16Array.from(pts), thick: Uint8Array.from(thick) }, meta: { links: pairs.length, pieces } });
if (process.env.STACK_DUMP) fs.writeFileSync(process.env.STACK_DUMP, JSON.stringify(pairs.map(p => [p.of, [...p.x], [...p.y]])));
