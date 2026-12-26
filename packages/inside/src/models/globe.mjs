// The living globe's ground for the wing `globe`, thinned (offline): the mesh of The living network (packages/airports3d/data/ground.bin, its form kept; heights from Terrain Tiles, its README) with
// all its triangles within 9 degrees of Vienna, where one comes down, and elsewhere without the points whose loss changes the land least: its colours, slopes and coasts are in the maps, not in the mesh.
// (the way of thinning is packages/infection/src/models/ground.mjs's)
//   node packages/inside/src/models/globe.mjs [triangles, 44000]     -> packages/inside/data/globe.bin
import fs from 'node:fs';
import zlib from 'node:zlib';
const at = f => new URL(f, import.meta.url), want = +(process.argv[2] || 44000), D = Math.PI / 180, TALL = .06, dirOf = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.sin(la * D), -Math.cos(la * D) * Math.sin(lo * D)];
let b = fs.readFileSync(at('../../../airports3d/data/ground.bin')); if (b[0] === 0x1f) b = zlib.gunzipSync(b);
const n = b.readUInt32LE(0), m = b.readUInt32LE(4), P = [], H = [], dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
for (let i = 0; i < n; i++) { let x = b.readInt16LE(8 + 6 * i) / 32767, z = b.readInt16LE(10 + 6 * i) / 32767; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; } const l = 1 / Math.hypot(x, y, z); P.push([x * l, y * l, z * l]); H.push(b.readUInt16LE(12 + 6 * i)); }
const off = 8 + n * 6 + (n % 2 ? 2 : 0), T = []; for (let t = 0; t < m; t++) T.push([0, 1, 2].map(k => b.readUInt16LE(off + 6 * t + 2 * k)));
const of = Array.from({ length: n }, () => new Set()); T.forEach((t, i) => t.forEach(v => of[v].add(i)));
// how much a point's height matters: all of it round Vienna, less and less to a fifth on the far side, which is seen only small
const HERE = dirOf(48.2155, 16.3946), weight = P.map(p => { const a = Math.acos(Math.max(-1, Math.min(1, dot(p, HERE)))) / D; return a < 9 ? 1e3 : .2 + .8 * Math.max(0, Math.min(1, (60 - a) / 45)); }), WIDE = Math.cos(4.2 * D), spot = P.map((p, i) => p.map(v => v * (1 + H[i] / 65535 * TALL)));
// what is lost when v goes and its triangles are drawn from u instead (Infinity: the ground would fold)
function cost(v, u) {
  let c = 0; for (const t of of[v]) {
    const q = T[t]; if (q.includes(u)) continue; const [a, d] = q.filter(x => x !== v), r = q.map(x => (x === v ? u : x)); if (dot(P[u], P[a]) < WIDE || dot(P[u], P[d]) < WIDE) return Infinity;
    const [A, B, C] = r.map(i => P[i]), N = cross(B.map((x, i) => x - A[i]), C.map((x, i) => x - A[i])), l = Math.hypot(...N), e = Math.max(...[[A, B], [B, C], [C, A]].map(([x, y]) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))); if (dot(N, A) <= 0 || l < .10 * e * e) return Infinity;
    const [a1, b1, c1] = r.map(i => spot[i]), n1 = cross(b1.map((x, i) => x - a1[i]), c1.map((x, i) => x - a1[i])); c = Math.max(c, Math.abs(dot(n1, spot[v].map((x, i) => x - a1[i]))) / Math.hypot(...n1) + 2e-3 * e * e);
  } return c * weight[v];
}
const best = v => { let w = Infinity, to = -1; const seen = new Set(); for (const t of of[v]) for (const u of T[t]) if (u !== v && !seen.has(u)) { seen.add(u); const c = cost(v, u); if (c < w) { w = c; to = u; } } return [w, to]; };
let left = m, worst = 0; const live = new Uint8Array(n).fill(1), B = P.map((_, v) => best(v)[0]), heap = [], less = (a, c) => a[0] < c[0];
const push = x => { let k = heap.push(x) - 1; while (k) { const p = (k - 1) >> 1; if (!less(heap[k], heap[p])) break; [heap[k], heap[p]] = [heap[p], heap[k]]; k = p; } }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let k = 0; ;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++; if (!less(heap[c], heap[k])) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return top; };
B.forEach((c, v) => { if (c < Infinity) push([c, v]); });
while (left > want && heap.length) {
  const [c, v] = pop(); if (!live[v] || c !== B[v]) continue; const [w, u] = best(v); if (w !== c) { B[v] = w; if (w < Infinity) push([w, v]); continue; }
  worst = w; const round = new Set(); for (const t of of[v]) for (const x of T[t]) if (x !== v) round.add(x);
  for (const t of [...of[v]]) { const q = T[t]; if (q.includes(u)) { q.forEach(x => of[x].delete(t)); T[t] = null; left--; } else { T[t] = q.map(x => (x === v ? u : x)); of[u].add(t); } }
  of[v].clear(); live[v] = 0; for (const x of round) { const e = best(x)[0]; B[x] = e; if (e < Infinity) push([e, x]); }
}
const ix = new Map(), PP = [], HH = [], X = [], id = v => { if (!ix.has(v)) { ix.set(v, PP.length); PP.push(P[v]); HH.push(H[v]); } return ix.get(v); }; for (const t of T) if (t) X.push(...t.map(id));
const N = PP.length, pad = N % 2 ? 2 : 0, out = Buffer.alloc(8 + N * 6 + pad + X.length * 2); out.writeUInt32LE(N, 0); out.writeUInt32LE(X.length / 3, 4);
PP.forEach((p, i) => { const l = Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]); let x = p[0] / l, z = p[2] / l; if (p[1] < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; } out.writeInt16LE(Math.round(x * 32767), 8 + 6 * i); out.writeInt16LE(Math.round(z * 32767), 10 + 6 * i); out.writeUInt16LE(HH[i], 12 + 6 * i); });
X.forEach((v, i) => out.writeUInt16LE(v, 8 + N * 6 + pad + 2 * i)); const z = zlib.gzipSync(out, { level: 9 }); z[9] = 255; fs.writeFileSync(at('../../data/globe.bin'), z);
console.log(`${m} triangles -> ${X.length / 3}; the last point taken away stood ${(worst * 6371 / TALL * .06).toFixed(1)} km (weighted, as drawn) off; ${z.length} bytes`);
