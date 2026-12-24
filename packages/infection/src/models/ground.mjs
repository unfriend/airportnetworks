// data/planet/ground.bin thinned for this story, and opened where the flat map tears (offline; made once, from packages/future's own file).
//   node packages/infection/src/models/ground.mjs <packages/future/data/planet/ground.bin> packages/infection/data/planet/ground.bin [triangles, 46000]
// The ground's shape shows only near by, and near by this story sees Chicago and Vienna alone: there every triangle stays, elsewhere a point goes whose
// loss changes the land least (its slopes and coasts are in the maps, not in the mesh). At the far side from Chicago, in the southern Indian Ocean, the flat map
// has its edge: there a round of fine strips takes the wide triangles' place, with a hole of 25 km in the middle, so that the sheet's edge is a circle.
import fs from 'node:fs';
import zlib from 'node:zlib';
const [from, to, want = 46000] = process.argv.slice(2), D = Math.PI / 180, dirOf = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.sin(la * D), -Math.cos(la * D) * Math.sin(lo * D)];
let b = fs.readFileSync(from); if (b[0] === 0x1f) b = zlib.gunzipSync(b); const n = b.readUInt32LE(0), m = b.readUInt32LE(4), P = [], H = [], dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
for (let i = 0; i < n; i++) { let x = b.readInt16LE(8 + 6 * i) / 32767, z = b.readInt16LE(10 + 6 * i) / 32767; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; } const l = 1 / Math.hypot(x, y, z); P.push([x * l, y * l, z * l]); H.push(b.readUInt16LE(12 + 6 * i)); }
const off = 8 + n * 6 + (n % 2 ? 2 : 0), T = []; for (let t = 0; t < m; t++) T.push([0, 1, 2].map(k => b.readUInt16LE(off + 6 * t + 2 * k)));
const of = Array.from({ length: n }, () => new Set()); T.forEach((t, i) => t.forEach(v => of[v].add(i)));
// how much a point's height matters: all of it about the two towns, a tenth far off; a wide triangle is never made wider than the widest there is
const near = [dirOf(48.12, 16.57), dirOf(41.98, -87.9)], weight = P.map(p => { const c = Math.max(dot(p, near[0]), dot(p, near[1])), a = Math.acos(Math.min(1, c)) / D; return .1 + .9 * Math.max(0, Math.min(1, (24 - a) / 12)); }), WIDE = Math.cos(4.9 * D);
const spot = P.map((p, i) => p.map(v => v * (1 + H[i] / 65535 * .024)));
// what is lost when v goes and its triangles are drawn from u instead (Infinity: the ground would fold)
function cost(v, u) {
  let c = 0; for (const t of of[v]) {
    const q = T[t]; if (q.includes(u)) continue; const [a, d] = [0, 1, 2].filter(k => q[k] !== v).map(k => q[k]), r = q.map(x => (x === v ? u : x)); if (dot(P[u], P[a]) < WIDE || dot(P[u], P[d]) < WIDE) return Infinity;
    const [A, B, C] = r.map(i => P[i]), N = cross(B.map((x, i) => x - A[i]), C.map((x, i) => x - A[i])), l = Math.hypot(...N), e = Math.max(...[[A, B], [B, C], [C, A]].map(([x, y]) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))); if (dot(N, A) <= 0 || l < .10 * e * e) return Infinity;
    // how far the old point stands off the new triangle's plane, over the ball's own bend there
    const [a1, b1, c1] = r.map(i => spot[i]), n1 = cross(b1.map((x, i) => x - a1[i]), c1.map((x, i) => x - a1[i])), l1 = Math.hypot(...n1); c = Math.max(c, Math.abs(dot(n1, spot[v].map((x, i) => x - a1[i]))) / l1 + 2e-3 * e * e);
  } return c * weight[v];
}
const best = v => { let w = Infinity, at = -1; const seen = new Set(); for (const t of of[v]) for (const u of T[t]) if (u !== v && !seen.has(u)) { seen.add(u); const c = cost(v, u); if (c < w) { w = c; at = u; } } return [w, at]; };
let left = m; const live = new Uint8Array(n).fill(1), B = P.map((_, v) => best(v)[0]);
const heap = [], less = (a, c) => a[0] < c[0], push = x => { let k = heap.push(x) - 1; while (k) { const p = (k - 1) >> 1; if (!less(heap[k], heap[p])) break; [heap[k], heap[p]] = [heap[p], heap[k]]; k = p; } }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let k = 0; ;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++; if (!less(heap[c], heap[k])) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return top; };
B.forEach((c, v) => { if (c < Infinity) push([c, v]); }); let worst = 0;
while (left > +want && heap.length) {
  const [c, v] = pop(); if (!live[v] || c !== B[v]) continue; const [w, u] = best(v); if (w !== c) { B[v] = w; if (w < Infinity) push([w, v]); continue; }
  worst = Math.max(worst, w); const round = new Set(); for (const t of of[v]) for (const x of T[t]) if (x !== v) round.add(x);
  for (const t of [...of[v]]) { const q = T[t]; if (q.includes(u)) { q.forEach(x => of[x].delete(t)); T[t] = null; left--; } else { T[t] = q.map(x => (x === v ? u : x)); of[u].add(t); } }
  of[v].clear(); live[v] = 0; for (const x of round) { const e = best(x)[0]; B[x] = e; if (e < Infinity) push([e, x]); }
}
// ---- the round at the far side
const C = dirOf(41.98, -87.9), A = C.map(v => -v), E = (() => { const e = cross([0, 1, 0], A), l = Math.hypot(...e); return e.map(v => v / l); })(), F = cross(A, E), CUT = .10, RHO = [.004, .02, .05, .09, .14, .19], SEC = 120, keep = T.filter(t => t && !t.some(v => dot(P[v], A) > Math.cos(CUT)));
const ix = new Map(), PP = [], HH = [], X = [], id = v => { if (!ix.has(v)) { ix.set(v, PP.length); PP.push(P[v]); HH.push(H[v]); } return ix.get(v); }; for (const t of keep) X.push(...t.map(id));
{ const o = PP.length; for (const r of RHO) for (let s = 0; s < SEC; s++) { const a = 2 * Math.PI * s / SEC; PP.push(A.map((v, i) => v * Math.cos(r) + (E[i] * Math.cos(a) + F[i] * Math.sin(a)) * Math.sin(r))); HH.push(Math.round(65535 * .0002 / .024)); }
  for (let r = 0; r + 1 < RHO.length; r++) for (let s = 0; s < SEC; s++) { const s1 = (s + 1) % SEC, i = o + r * SEC + s, j = o + r * SEC + s1, k = i + SEC, l = j + SEC; X.push(i, k, l, i, l, j); }
  const [i, j, k] = X.slice(-3).map(v => PP[v]), N = cross(j.map((v, q) => v - i[q]), k.map((v, q) => v - i[q])); if (dot(N, i) < 0) for (let q = keep.length * 3; q < X.length; q += 3) [X[q + 1], X[q + 2]] = [X[q + 2], X[q + 1]]; }
const N = PP.length, out = Buffer.alloc(8 + N * 6 + (N % 2 ? 2 : 0) + X.length * 2); out.writeUInt32LE(N, 0); out.writeUInt32LE(X.length / 3, 4);
PP.forEach((p, i) => { const l = Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]); let x = p[0] / l, z = p[2] / l; if (p[1] < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; } out.writeInt16LE(Math.round(x * 32767), 8 + 6 * i); out.writeInt16LE(Math.round(z * 32767), 10 + 6 * i); out.writeUInt16LE(HH[i], 12 + 6 * i); });
X.forEach((v, i) => out.writeUInt16LE(v, 8 + N * 6 + (N % 2 ? 2 : 0) + 2 * i)); fs.writeFileSync(to, zlib.gzipSync(out, { level: 9 }));
console.log(`${n} points, ${m} triangles -> ${N} points, ${X.length / 3} triangles; the last point taken away stood ${(worst * 6371).toFixed(1)} km (weighted) off; ${fs.statSync(to).size} bytes`);
