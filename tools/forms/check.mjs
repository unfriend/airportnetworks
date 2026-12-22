// What a model must pass before anyone looks at it. Each check gives { ok, say, .. } or throws where a maker is wrong.
import { dot, sub, len, norm, cross, dist, mix3 } from './math.mjs';
import { prims, compile, gradient } from './field.mjs';
import { golden } from './scatter.mjs';
import { count, at, bounds, groups } from './mesh.mjs';
import { rims } from './join.mjs';
import { build } from './bvh.mjs';

// axes(node): every primitive with axes was made with unit ones square to each other (the makers throw otherwise); here a
// tree built by hand is looked through: a primitive's field must grow by at most its lip times the way walked
export function axes(node) {
  const bad = []; for (const p of prims(node)) { if (!(p.rad < Infinity)) continue; const L = Math.max(1.3, p.lip || 0) * 1.05, h = p.rad * 0.01; for (const d of golden(40)) { const a = p.c.map((v, k) => v + d[k] * p.rad * 1.05), b = a.map((v, k) => v + d[k] * h), s = Math.abs(p.f(...b) - p.f(...a)) / h; if (s > L) { bad.push(`${p.tag || 'a primitive'}: its field rises ${s.toFixed(2)} a unit`); break; } } }
  return { ok: !bad.length, bad, say: bad.length ? bad.join('; ') : 'axes: all sound' };
}
// balls(node): each primitive's surface is marched to from its middle and must lie inside its own bounding ball
export function balls(node, rays = 200) {
  const bad = []; let n = 0;
  for (const p of prims(node)) {
    if (!(p.rad < Infinity)) continue; n++; let out = 0;
    for (const d of golden(rays)) { const s = p.rad / 60; let last = p.f(p.c[0], p.c[1], p.c[2]); for (let t = s; t < p.rad * 5; t += s) { const v = p.f(p.c[0] + d[0] * t, p.c[1] + d[1] * t, p.c[2] + d[2] * t); if ((v < 0) !== (last < 0)) out = Math.max(out, t - s * v / ((v - last) || 1)); last = v; } }
    if (out > p.rad * 1.002) bad.push({ tag: p.tag, reaches: out, ball: p.rad });
  }
  return { ok: !bad.length, bad, say: bad.length ? bad.map(b => `${b.tag || 'a primitive'} reaches ${b.reaches.toPrecision(3)}, its ball ${b.ball.toPrecision(3)}`).join('; ') : `balls: ${n} primitives hold` };
}
// is p inside a closed mesh (its tree given)? The crossings along one ray are counted
export function within(T, p) { const d = [0.2672612, 0.5345225, 0.8017837]; let c = 0, o = p; for (let g = 0; g < 64; g++) { const t = T.near(o, d); if (t === Infinity) break; c++; o = o.map((x, k) => x + (t + T.size * 1e-7) * d[k]); } return c % 2 === 1; }
// gaps(meshes, min): two parts that should be separate and come nearer than min (or lie in each other)
export function gaps(meshes, min, names = []) {
  const T = meshes.map(m => build(m)), B = meshes.map(m => bounds(m)), bad = []; let least = Infinity;
  for (let i = 0; i < meshes.length; i++) for (let j = i + 1; j < meshes.length; j++) {
    if ([0, 1, 2].some(k => B[i].lo[k] > B[j].hi[k] + min || B[j].lo[k] > B[i].hi[k] + min)) continue; let d = Infinity, where = null, inside = false;
    for (const [a, b] of [[i, j], [j, i]]) if (within(T[b], at(meshes[a].pos, 0))) { inside = true; where = at(meshes[a].pos, 0); }
    if (!inside) for (const [a, b] of [[i, j], [j, i]]) for (let v = 0; v < count(meshes[a]); v++) { const p = at(meshes[a].pos, v), q = T[b].closest(p, Math.min(d, min * 2)); if (!q) continue; const F = T[b].face(q.f), N = [0, 1, 2].map(k => F.v.reduce((s, e, c) => s + F.m.nrm[3 * e + k] * q.w[c], 0)); if (q.d < d) { d = q.d; where = p; } if (dot(sub(p, q.p), N) < -1e-9 && within(T[b], p)) inside = true; }
    if (d === Infinity && !inside) continue; least = Math.min(least, inside ? 0 : d); if (d < min || inside) bad.push({ a: names[i] || i, b: names[j] || j, d: inside ? 0 : d, at: where });
  }
  return { ok: !bad.length, bad, least, say: bad.length ? bad.map(b => `${b.a} and ${b.b}: ${b.d ? b.d.toPrecision(3) : 'one in the other'} (at least ${min})`).join('; ') : `gaps: none under ${min}` };
}
// closed(m): every edge has a triangle on both sides, once vertices at one place count as one
export function closed(m) {
  const g = groups(m), w = { pos: m.pos, idx: Uint32Array.from(m.idx, i => g[i]) }, T = []; for (let f = 0; f < w.idx.length; f += 3) if (w.idx[f] !== w.idx[f + 1] && w.idx[f + 1] !== w.idx[f + 2] && w.idx[f] !== w.idx[f + 2]) T.push(w.idx[f], w.idx[f + 1], w.idx[f + 2]);
  const r = rims({ pos: m.pos, idx: Uint32Array.from(T) }); return { ok: !r.length, open: r.length, say: r.length ? `${r.length} open borders, the longest of ${Math.max(...r.map(q => q.length))} edges` : 'closed' };
}
// facets(m, pxPerUnit): from many sides, how far a straight outline edge lies off the round form its normals describe, in
// px; at most `max` (0.5) on all but `share` of the outline (a crease's own sharp edges are counted too). views: directions to look from
export function facets(m, pxPerUnit, { max = 0.5, views = golden(26), share = 0.01 } = {}) {
  const T = m.idx, n = T.length / 3, g = groups(m), E = new Map(), N = new Float64Array(3 * n), nv = count(m); let size = 0;
  for (let f = 0; f < n; f++) { const [a, b, c] = [0, 1, 2].map(k => at(m.pos, T[3 * f + k])), q = cross(sub(b, a), sub(c, a)); N.set(q, 3 * f); for (let k = 0; k < 3; k++) { const i = T[3 * f + k], j = T[3 * f + (k + 1) % 3], x = g[i], y = g[j], key = x < y ? x * nv + y : y * nv + x, e = E.get(key); if (e) e.g = f; else E.set(key, { i, j, f, g: -1 }); } size += len(q); }
  const L = []; for (const e of E.values()) { if (e.g < 0) continue; const d = sub(at(m.pos, e.j), at(m.pos, e.i)), s = Math.abs(dot(sub(at(m.nrm, e.i), at(m.nrm, e.j)), d)) / 8 * pxPerUnit; if (s > max * 0.5) L.push([e, s, len(d) * pxPerUnit]); }
  let worst = 0, where = null, over = 0, all = 0; const seen = new Set();
  for (const v of views) { const F = f => N[3 * f] * v[0] + N[3 * f + 1] * v[1] + N[3 * f + 2] * v[2] > 0; for (const e of E.values()) if (e.g >= 0 && F(e.f) !== F(e.g)) all++; for (const [e, s] of L) if (F(e.f) !== F(e.g)) { if (s > max) { over++; seen.add(e); } if (s > worst) { worst = s; where = at(m.pos, e.i); } } }
  return { ok: over / (all || 1) <= share, worst, over, all, where, say: `facets: the outline's worst edge ${worst.toFixed(2)} px off, ${(100 * over / (all || 1)).toFixed(2)} % of its edges over ${max}` };
}
// ends(sweeps, others): every open end of a sweep lies inside another part (nothing cut off in mid air)
export function ends(sweeps, others = []) {
  const S = Array.isArray(sweeps) ? sweeps : [sweeps], bad = [];
  S.forEach((s, i) => (s.ends || []).forEach((e, k) => { if (!e.open) return; const hold = [...others, ...S.filter(q => q !== s)].some(m => within(build(m), e.p)); if (!hold) bad.push(`${i}'s ${k ? 'far' : 'near'} end`); }));
  return { ok: !bad.length, bad, say: bad.length ? 'open in mid air: ' + bad.join(', ') : 'ends: all held or closed' };
}
// unique(crowd): how many copies have a near neighbour with the same turn, size and tint (`turn` in degrees)
export function unique(c, { turn = 4, size = 0.01, tint = 0.01 } = {}) {
  let same = 0; const k = Math.cos(turn * Math.PI / 360), P = i => [c.pos[4 * i], c.pos[4 * i + 1], c.pos[4 * i + 2]], Z = Array.from({ length: c.n }, (_, i) => i).sort((a, b) => c.pos[4 * a] - c.pos[4 * b]); const D = new Float64Array(c.n).fill(Infinity), W = new Int32Array(c.n).fill(-1);
  Z.forEach((i, a) => { for (const s of [1, -1]) for (let b = a + s; b >= 0 && b < c.n && Math.abs(c.pos[4 * Z[b]] - c.pos[4 * i]) < D[i]; b += s) { const d = dist(P(i), P(Z[b])); if (d < D[i]) { D[i] = d; W[i] = Z[b]; } } });
  for (let i = 0; i < c.n; i++) { const j = W[i]; if (j < 0) continue; let q = 0, t = 0; for (let e = 0; e < 4; e++) { q += c.quat[4 * i + e] * c.quat[4 * j + e]; t = Math.max(t, Math.abs(c.tint[4 * i + e] - c.tint[4 * j + e])); } if (Math.abs(q) > k && Math.abs(c.pos[4 * i + 3] / c.pos[4 * j + 3] - 1) < size && t < tint) same++; }
  return { ok: same <= c.n * 0.02, same, say: `unique: ${same} of ${c.n} look like their nearest neighbour` };
}
// black(m, px, dir): the outline alone, px wide, as rows of text: can you still tell what it is? .like(other): 0..1, the two
// laid middle on middle
export function black(m, px = 60, dir = [0, 0, 1], up = [0, 1, 0]) {
  const d = norm(dir), x = norm(cross(up, d)), y = cross(d, x), P = [], n = count(m); let a = 1 / 0, b = -1 / 0, c = 1 / 0, e = -1 / 0; for (let i = 0; i < n; i++) { const p = at(m.pos, i), u = dot(p, x), v = dot(p, y); P.push([u, v]); a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); e = Math.max(e, v); }
  const s = px / Math.max(b - a, e - c), h = Math.max(1, Math.ceil((e - c) * s)), w = Math.max(1, Math.ceil((b - a) * s)), bit = new Uint8Array(w * h);
  for (let f = 0; f < m.idx.length; f += 3) { const q = [0, 1, 2].map(k => { const p = P[m.idx[f + k]]; return [(p[0] - a) * s, (e - p[1]) * s]; }), A = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (!A) continue; for (let j = Math.max(0, Math.floor(Math.min(...q.map(r => r[1])))); j <= Math.min(h - 1, Math.max(...q.map(r => r[1]))); j++) for (let i = Math.max(0, Math.floor(Math.min(...q.map(r => r[0])))); i <= Math.min(w - 1, Math.max(...q.map(r => r[0]))); i++) { const X = i + 0.5, Y = j + 0.5, u = ((q[1][0] - X) * (q[2][1] - Y) - (q[2][0] - X) * (q[1][1] - Y)) / A, v = ((q[2][0] - X) * (q[0][1] - Y) - (q[0][0] - X) * (q[2][1] - Y)) / A; if (u >= 0 && v >= 0 && u + v <= 1) bit[j * w + i] = 1; } }
  const rows = Array.from({ length: h }, (_, j) => Array.from(bit.subarray(j * w, j * w + w), v => (v ? '#' : '.')).join(''));
  return { w, h, bit, rows, say: rows.join('\n'), like: o => { let i = 0, u = 0; const X = Math.max(w, o.w), Y = Math.max(h, o.h), on = (b, x, y) => { x -= (X - b.w) >> 1; y -= (Y - b.h) >> 1; return x >= 0 && y >= 0 && x < b.w && y < b.h && b.bit[y * b.w + x]; }; for (let j = 0; j < Y; j++) for (let k = 0; k < X; k++) { const p = on({ w, h, bit }, k, j), q = on(o, k, j); if (p && q) i++; if (p || q) u++; } return i / (u || 1); } };
}
export { compile, gradient, mix3 };
