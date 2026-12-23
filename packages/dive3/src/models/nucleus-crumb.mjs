// The chromatin of the nucleus (scene S8) as you see it close by, for models/nucleus.mjs: clumps of one beaded chain, each a relief that
// wears a picture of itself. Nanometres. A clump: a fat fibre folded on itself, no two alike (`body`); in it the chain is laid by a
// small simulation, bead against bead (`beadsIn`: beads on strings, `settle`); that is looked at from straight above (`raster`,
// `openness`): its slopes, how open it lies, where it is and how high it stands. The story draws a net of 8 to 70 triangles laid over
// those heights (`forms`), which faces you, and puts the picture on it (`atlas`): so every outline is the beads' own.
// Near by it opens into its uppermost beads, each a card with a picture of a spool (`spool`, `spools`). From afar the ground wears all of them as they
// lie (nucleus-chrom.mjs, `map`).
import { TAU, cross, mad, norm, mix, clamp, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { settle } from './nucleus-chain.mjs';
export const BEAD = 6.1, FLAT = 0.62;   // (a spool: 12 nm wide with its tails, and so much of that high)
const some = r => { const z = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; }, once = f => { let v; return () => (v === undefined ? (v = f()) : v); };

// ---- a body: a fat fibre, some three beads thick, folded on itself into a clump. room: how long, high and wide
// (half sizes, nm). sd: how far outside it a place is
export function body(seed, room, { thick = 14, full = 1.0 } = {}) {
  const r = rng(seed), nA = noise3(seed * 7 + 1), nB = noise3(seed * 7 + 2), [A, B, C] = room, V = 4.19 * A * B * C, ds = thick * 1.15, n = Math.round(full * V / (Math.PI * thick * thick * ds)), lump = d => 1 + 0.42 * nA(d[0] * 1.5 + 3, d[1] * 1.5, d[2] * 1.5) + 0.20 * nB(d[0] * 3.4, d[1] * 3.4 + 5, d[2] * 3.4);
  const X = [], first = []; while (X.length / 3 < n) { first.push(X.length / 3); const d = some(r); let p = [d[0] * A * 0.7, d[1] * B * 0.5, d[2] * C * 0.7], a = r() * TAU; const l = 9 + Math.floor(16 * r()); for (let i = 0; i < l; i++) { X.push(...p); a += (r() - 0.5) * 1.8; p = [p[0] + Math.cos(a) * ds, p[1] + (r() - 0.5) * 14, p[2] + Math.sin(a) * ds]; } }
  const Y = Float64Array.from(X), m = Y.length / 3, R = Float32Array.from({ length: m }, (_, i) => thick * (1 + 0.28 * nB(i * 0.4, seed, 0)));
  settle(Y, first, R, { ds, cell: thick * 3.2, tight: 0.98, times: 110, stiff: 1.5, shake: 6, seed: seed + 5, hold(P, i) { const q = [P[i] / A, P[i + 1] / B, P[i + 2] / C], l = Math.hypot(...q) || 1e-6, k = lump(q.map(v => v / l)) / l; if (k < 1) { P[i] *= k; P[i + 1] *= k; P[i + 2] *= k; } } });
  const E = []; first.forEach((a, k) => { const e = first[k + 1] === undefined ? m : first[k + 1]; for (let i = a; i < e; i++) E.push({ a: [Y[3 * i], Y[3 * i + 1], Y[3 * i + 2]], b: i + 1 < e ? [Y[3 * i + 3], Y[3 * i + 4], Y[3 * i + 5]] : null, R: R[i], Q: i + 1 < e ? R[i + 1] : 0 }); });
  const g = 44, G = new Map(), key = (x, y, z) => (Math.floor(x / g) + 64) * 16384 + (Math.floor(y / g) + 64) * 128 + Math.floor(z / g) + 64; for (const e of E) { const c = e.b ? e.a.map((v, i) => (v + e.b[i]) / 2) : e.a, k = key(...c); if (G.has(k)) G.get(k).push(e); else G.set(k, [e]); }
  // (asked some millions of times: what lies near a cell as one row of numbers, nine a piece: its end, its way, one over that squared, its two radii)
  const near = new Map(), around = (x, y, z) => { const k = key(x, y, z); let L = near.get(k); if (!L) { L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) for (const e of G.get(key(x + i * g, y + j * g, z + l * g)) || []) { const u = e.b ? [0, 1, 2].map(c => e.b[c] - e.a[c]) : [0, 0, 0], q = u[0] * u[0] + u[1] * u[1] + u[2] * u[2]; L.push(...e.a, ...u, q ? 1 / q : 0, e.R, e.b ? e.Q - e.R : 0); } near.set(k, L = Float64Array.from(L)); } return L; }, soft = 3.4;
  const sd = (x, y, z) => { let s = 0; const L = around(x, y, z); for (let i = 0; i < L.length; i += 9) { const a = x - L[i], c = y - L[i + 1], e = z - L[i + 2], t = clamp((a * L[i + 3] + c * L[i + 4] + e * L[i + 5]) * L[i + 6]), p = a - L[i + 3] * t, q = c - L[i + 4] * t, r = e - L[i + 5] * t, d = Math.sqrt(p * p + q * q + r * r) - L[i + 7] - L[i + 8] * t; if (d < 60) s += Math.exp(-d / soft); } return s ? -soft * Math.log(s) + 3 * nB(x / 19, y / 19, z / 19) : 60; };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < 3 * m; i++) { lo[i % 3] = Math.min(lo[i % 3], Y[i] - 18); hi[i % 3] = Math.max(hi[i % 3], Y[i] + 18); } return { sd, lo, hi };
}
// ---- the chain in its skin: beads { p, r, m: upright }, only those over the middle
export function beadsIn(b, seed, { dens = 0.50, deep = 20, loops = 0 } = {}) {
  const r = rng(seed), e = 2, W = Math.max(-b.lo[0], b.hi[0]), H = Math.max(-b.lo[2], b.hi[2]), floor = Math.max(b.lo[1], -30), grad = (x, y, z) => { const d = b.sd(x, y, z); return [b.sd(x + e, y, z) - d, b.sd(x, y + e, z) - d, b.sd(x, y, z + e) - d].map(v => v / e); };
  // how much room the skin has: by throwing places
  let hit = 0; const T = 60000, top = b.hi[1]; for (let i = 0; i < T; i++) { const d = b.sd((2 * r() - 1) * W, floor + r() * (top - floor), (2 * r() - 1) * H); if (d < -4 && d > -deep - 4) hit++; } const V = hit / T * 4 * W * H * (top - floor), n = Math.round(V * dens / (4.19 * BEAD ** 3 * FLAT));
  const place = () => { for (;;) { const p = [(2 * r() - 1) * W, floor + r() * (top - floor), (2 * r() - 1) * H], d = b.sd(...p); if (d < -4 && d > -deep) return p; } }, X = [], first = [], ds = 10.2;
  while (X.length / 3 < n) { first.push(X.length / 3); let p = place(), a = r() * TAU; const l = 24 + Math.floor(70 * r()); for (let i = 0; i < l; i++) { X.push(...p); a += (r() - 0.5) * 2.4; p = [p[0] + Math.cos(a) * ds, p[1] + (r() - 0.5) * 8, p[2] + Math.sin(a) * ds]; } }
  const Y = Float64Array.from(X), m = Y.length / 3, R = Float32Array.from({ length: m }, () => BEAD * (0.80 + 0.40 * r()));
  settle(Y, first, R, { ds, cell: 27, tight: 0.90, times: 130, stiff: 1.42, shake: 5, seed: seed + 1, hold(P, i) { const d = b.sd(P[i], P[i + 1], P[i + 2]); if (d > -5.5 || d < -deep) { const g = grad(P[i], P[i + 1], P[i + 2]), l = g[0] * g[0] + g[1] * g[1] + g[2] * g[2] || 1, k = (d > -5.5 ? d + 5.5 : (d + deep) * 0.3) / Math.max(l, 0.3); for (let c = 0; c < 3; c++) P[i + c] -= g[c] * k; } if (P[i + 1] < floor) P[i + 1] = floor; } });
  // (discs in stacks of two to four: a stack's axis runs along the chain, the next one lies otherwise)
  const lie = (P, n0, n1) => { const M = []; for (let i = n0; i < n1;) { const g = 1 + Math.floor(4 * r()), a = Math.max(n0, i - 1), e = Math.min(n1 - 1, i + g), d = [0, 1, 2].map(k => P[3 * e + k] - P[3 * a + k]), u = norm(mad(some(r), d, 1.7 / Math.max(1, Math.hypot(...d)))); for (let k = 0; k < g && i < n1; k++, i++) M.push(norm(mad(u, some(r), .22))); } return M; };
  const lay = first.flatMap((a, k) => lie(Y, a, first[k + 1] === undefined ? m : first[k + 1]));
  const out = Array.from({ length: m }, (_, i) => ({ p: [Y[3 * i], Y[3 * i + 1], Y[3 * i + 2]], r: R[i], m: lay[i], tone: r() })).filter(q => b.sd(...q.p) < 3);   // (one that was thrown out has gone)
  // (loops of the bare chain that hang out over its edge and reach across the gap to the next clump)
  for (let k = 0, l = (loops || 9) + Math.floor(5 * r()); k < l; k++) {
    const a = (k + r()) / l * TAU, c = Math.cos(a), s = Math.sin(a); let q = Math.hypot(W, H); while (q > 0 && b.sd(q * c, 4, q * s) > -3) q -= 3; const far = 16 + 30 * r() * r() + 8 * r(), wide = 26 + 34 * r(), n = Math.round((far * 2 + wide * .6) / 10.4), y = 14 * (r() - .4), t0 = r() * TAU, lean = 24 * (r() - .5);
    for (let i = 0; i <= n; i++) { const t = i / n, o = far * Math.sin(Math.PI * t) ** .8 - 5, e = (t - .5) * wide + lean * Math.sin(Math.PI * t) + 4 * Math.sin(t0 + i * 1.9); out.push({ p: [(q + o) * c - e * s, y + 5 * Math.cos(t0 + i * 2.3) - 12 * Math.sin(Math.PI * t), (q + o) * s + e * c], r: BEAD * (0.86 + 0.28 * r()), m: some(r), tone: r() }); }
  }
  return out;
}
// ---- a crowd of flattened balls seen from straight above: s pixels a nanometre, box [x0, z0, x1, z1]. Heights H, slopes, whose (the ball)
export function raster(beads, box, s) {
  const w = Math.round((box[2] - box[0]) * s), h = Math.round((box[3] - box[1]) * s), H = new Float32Array(w * h).fill(-1e4), N = new Float32Array(3 * w * h), I = new Int32Array(w * h).fill(-1);
  beads.forEach((b, id) => {
    const a = b.r, c = b.r * (b.flat || FLAT), m = b.m, ia = 1 / (a * a), e = 1 / (c * c) - ia, A = ia + e * m[1] * m[1], x0 = (b.p[0] - box[0]) * s, z0 = (b.p[2] - box[1]) * s, q = Math.ceil(a * s) + 1;
    for (let j = Math.max(0, Math.floor(z0) - q); j <= Math.min(h - 1, Math.floor(z0) + q); j++) for (let i = Math.max(0, Math.floor(x0) - q); i <= Math.min(w - 1, Math.floor(x0) + q); i++) {
      const x = (i + 0.5 - x0) / s, z = (j + 0.5 - z0) / s, B = e * m[1] * (m[0] * x + m[2] * z), C = ia * (x * x + z * z) + e * (m[0] * x + m[2] * z) ** 2 - 1, D = B * B - A * C; if (D < 0) continue;
      const y = (-B + Math.sqrt(D)) / A, o = j * w + i, v = b.p[1] + y; if (v <= H[o]) continue; H[o] = v; I[o] = id; const t = e * (m[0] * x + m[1] * y + m[2] * z), n = norm([ia * x + t * m[0], ia * y + t * m[1], ia * z + t * m[2]]); N.set(n, 3 * o);
    }
  });
  return { w, h, s, H, N, I, box };
}
// how open each place lies, from the heights: steps in 16 directions, the furthest `reach` nm away; round: the picture repeats
export function openness(R, reach = 60, round = false) {
  const { w, h, s, H } = R, O = new Float32Array(w * h), D = [], L = [], T = new Float32Array(16); for (let l = Math.max(2.2, 1 / s); l < reach; l *= 1.45) L.push(l); for (let a = 0; a < 16; a++) for (const l of L) D.push([Math.round(Math.cos(a / 16 * TAU) * l * s), Math.round(Math.sin(a / 16 * TAU) * l * s), l, a]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x, v = H[o]; if (v < -9e3) continue; T.fill(0); for (const [a, b, l, k] of D) { let i = x + a, j = y + b; if (round) { i = (i + w) % w; j = (j + h) % h; } else if (i < 0 || j < 0 || i >= w || j >= h) continue; const u = (H[j * w + i] - v) / l; if (u > T[k]) T[k] = u; } let q = 0; for (let k = 0; k < 16; k++) q += 1 - T[k] / Math.sqrt(1 + T[k] * T[k]); O[o] = q / 16; } return O;
}
// how far each place is from the edge of what is there, pixels, inside above 0 (Felzenszwalb and Huttenlocher's two passes)
export function edge(on, w, h) {
  const run = inv => { const F = new Float32Array(w * h); for (let i = 0; i < w * h; i++) F[i] = !!on[i] !== inv ? 1e9 : 0; const line = (n, at) => { const f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); for (let i = 0; i < n; i++) f[i] = F[at(i)]; let k = 0; v[0] = 0; z[0] = -1e12; z[1] = 1e12; for (let q = 1; q < n; q++) { let s; for (;;) { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); if (s > z[k]) break; k--; } k++; v[k] = q; z[k] = s; z[k + 1] = 1e12; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; F[at(q)] = (q - v[k]) ** 2 + f[v[k]]; } }; for (let y = 0; y < h; y++) line(w, i => y * w + i); for (let x = 0; x < w; x++) line(h, i => i * w + x); return F; };
  const a = run(false), b = run(true); return Float32Array.from(a, (v, i) => (on[i] ? Math.sqrt(v) - .5 : .5 - Math.sqrt(b[i])));
}
// that as a byte: 128 at the edge, steep there, and on to 255 some 45 nm inside, so that a clump can grow from its middle out
export const cover = d => Math.round(255 * (d > 0 ? .5 + .26 * Math.min(1, d / 6) + .24 * clamp((d - 6) / 40) : .5 + .5 * Math.max(-1, d / 10)));
// a picture at twice the size made half as large: { w, h, s, X, Z: the slopes as the card is given them (`pack`), O: openness, H: height, D: the edge, pixels; big: the large one }
function half(R, O, on) {
  const w = R.w >> 1, h = R.h >> 1, n = w * h, X = new Float32Array(n), Z = new Float32Array(n), A = new Float32Array(n), H = new Float32Array(n), D0 = edge(on, R.w, R.h), D = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = 0, o = y * w + x; for (let k = 0; k < 4; k++) { const i = (2 * y + (k >> 1)) * R.w + 2 * x + (k & 1); D[o] += D0[i] / R.s / 4; if (R.H[i] < -9e3) continue; c++; X[o] += R.X[i]; Z[o] += R.Z[i]; A[o] += O[i]; H[o] += R.H[i]; } if (c) { X[o] /= c; Z[o] /= c; A[o] /= c; H[o] /= c; } else H[o] = -1e4; }
  // (what is not there takes its neighbours' colours, some way out: no dark seam where the picture is seen small)
  let F = Uint8Array.from(H, v => +(v > -9e3)); for (let k = 0; k < 12; k++) { const G = F.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (F[o]) continue; let c = 0, a = 0, b = 0, e = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= w || v >= h || !F[v * w + u]) continue; const q = v * w + u; c++; a += X[q]; b += Z[q]; e += A[q]; } if (c) { X[o] = a / c; Z[o] = b / c; A[o] = e / c * .96; G[o] = 1; } } F = G; }
  return { w, h, s: R.s / 2, box: R.box, X, Z, O: A, H, D, big: R, rgb: o => [127.5 + 127.5 * X[o], 127.5 + 127.5 * Z[o], 255 * clamp(A[o]), 255].map(v => Math.round(clamp(v, 0, 255))) };
}
// heights made soft: a running mean of e nm to every side, three times over; where nothing is it counts as `low`
export function soften(H, w, h, q, low) {
  let A = Float32Array.from(H, v => (v > -9e3 ? v : low)), B = new Float32Array(w * h); q = Math.max(1, Math.round(q)); const at = (i, n) => (i < 0 ? 0 : i >= n ? n - 1 : i);
  for (let p = 0; p < 6; p++) { const X = p % 2 === 0, n = X ? w : h, m = X ? h : w, st = X ? 1 : w, ot = X ? w : 1; for (let j = 0; j < m; j++) { let sum = 0; const o = j * ot; for (let i = -q; i <= q; i++) sum += A[o + at(i, n) * st]; for (let i = 0; i < n; i++) { B[o + i * st] = sum / (2 * q + 1); sum += A[o + at(i + q + 1, n) * st] - A[o + at(i - q, n) * st]; } } [A, B] = [B, A]; } return A;
}
// more beads where a crowd seen from above has a hole: wherever its top lies more than 9 nm under what stands round it (made soft over 11 nm) one is put, some way
// under that; four times over, each time the deepest places first. (Without them a clump is a sponge: a chain laid at random leaves pits as wide as a bead or two)
export function plug(beads, box, inside, r) {
  const s = .4, more = [];
  for (let turn = 0; turn < 4; turn++) {
    const R = raster([...beads, ...more], box, s), n = R.w * R.h, at = i => [box[0] + (i % R.w + .5) / s, box[1] + (Math.floor(i / R.w) + .5) / s]; for (let i = 0; i < n; i++) if (R.H[i] < -9e3 && inside(...at(i))) R.H[i] = -10;
    const S = soften(R.H, R.w, R.h, 11 * s, -10), low = [], put = []; for (let i = 0; i < n; i++) if (R.H[i] > -9e3 && S[i] - R.H[i] > 9 && inside(...at(i))) low.push(i); low.sort((a, b) => S[b] - R.H[b] - (S[a] - R.H[a]));
    for (const i of low) { const [x, z] = at(i); if (put.some(q => Math.hypot(q[0] - x, q[1] - z) < 11)) continue; put.push([x, z]); more.push({ p: [x, S[i] - 5 - 2.5 * r(), z], r: BEAD * (.86 + .28 * r()), m: norm(mad(some(r), [0, 1, 0], .6)), tone: r() }); }
    if (!put.length) break;
  }
  return [...beads, ...more];
}
// a crowd of beads as such a picture. The normal is that of the clump's own form (its heights made soft at two sizes) with a little of the beads' own on it, so that light
// falls on the clump and not on each bead alone, and what is left of it from afar is the form. The same with how open a place lies. deep: from where to where up it goes from dark to light
export const GRAIN_A = 1.35;   // (how strong the set lays a picture's slopes on: uGrainA)
const pack = (x, z) => { x /= GRAIN_A; z /= GRAIN_A; const l = Math.hypot(x, z), k = 1 / (1 + l ** 3) ** (1 / 3); return [x * k, z * k]; };
export function look(beads, box, s, { inside = null, low = -30, deep = [-34, 26], reach = 60, form = [[6, .55], [17, .70]], own = .40, far = 150, edge: rim = 0, tones = [.80, 1], lows = .30, pit = 0 } = {}) {
  const R = raster(beads, box, 2 * s), n = R.w * R.h;
  if (inside) for (let i = 0; i < n; i++) { if (R.H[i] > -9e3) continue; const x = box[0] + (i % R.w + .5) / R.s, z = box[1] + (Math.floor(i / R.w) + .5) / R.s; if (inside(x, z)) { R.H[i] = low; R.N[3 * i + 1] = 1; } }
  if (inside) {   // (and what is shut in between them: nothing is seen through a clump)
    const out = new Uint8Array(n), Q = []; for (let i = 0; i < n; i++) { const x = i % R.w, y = Math.floor(i / R.w); if ((x === 0 || y === 0 || x === R.w - 1 || y === R.h - 1) && R.H[i] < -9e3) { out[i] = 1; Q.push(i); } }
    while (Q.length) { const i = Q.pop(), x = i % R.w; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < R.w - 1], [i - R.w, i >= R.w], [i + R.w, i < n - R.w]]) if (ok && !out[j] && R.H[j] < -9e3) { out[j] = 1; Q.push(j); } }
    for (let i = 0; i < n; i++) if (!out[i] && R.H[i] < -9e3) { R.H[i] = low; R.N[3 * i + 1] = 1; }
  }
  // (no pit in it is deeper than `pit` nm under what stands round it: beads with holes between them would be a sponge)
  if (pit) { const S = soften(R.H, R.w, R.h, 9 * R.s, low); for (let i = 0; i < n; i++) if (R.H[i] > -9e3) R.H[i] = Math.max(R.H[i], S[i] - pit); }
  const O = openness(R, reach), on = Uint8Array.from(R.H, v => +(v > -9e3)), F = form.map(([e, k]) => [soften(R.H, R.w, R.h, e * R.s, low - rim), k]);
  const G = far ? openness({ ...R, H: Float32Array.from(F[0][0], (v, i) => (on[i] ? v : v - 1)) }, far) : null, X = new Float32Array(n), Z = new Float32Array(n), W = R.w;
  for (let i = 0; i < n; i++) {
    if (!on[i]) continue; const x = i % W, y = Math.floor(i / W), a = x ? i - 1 : i, b = x < W - 1 ? i + 1 : i, c = y ? i - W : i, d = y < R.h - 1 ? i + W : i; let gx = 0, gz = 0; for (const [H, k] of F) { gx -= k * (H[b] - H[a]) / (b - a || 1) * R.s; gz -= k * (H[d] - H[c]) / ((d - c) / W || 1) * R.s; }
    if (R.I[i] >= 0) { const v = Math.max(.35, R.N[3 * i + 1]); gx += own * R.N[3 * i] / v; gz += own * R.N[3 * i + 2] / v; } [X[i], Z[i]] = pack(gx, gz);
    const o = O[i] ** .7 * (G ? Math.min(1, 1.25 * G[i]) : 1); O[i] = o * mix(lows, 1, smooth(deep[0], deep[1], R.H[i])) * (R.I[i] < 0 ? .56 : mix(...tones, beads[R.I[i]].tone));
  }
  return half({ ...R, X, Z }, O, on);
}

// ================================================================ the makes ==
// (half sizes, nm: great and small ones, long ones that lie across a gap)
const PXNM = .78, ROOM = [[140, 62, 94], [124, 60, 82], [110, 56, 68], [96, 54, 78], [88, 52, 56], [80, 50, 68], [112, 36, 34], [62, 46, 48], [54, 42, 38], [43, 36, 35], [128, 24, 22], [92, 24, 20]];
export const MAKES = ROOM.length, CROWDS = 3, SIZE = ROOM.map(r => 1.12 * Math.sqrt(r[0] * r[2]));   // (SIZE: about how far a make reaches, nm)
export const makes = once(() => ROOM.map((room, k) => {
  const long = k > 9, b = body(11 + k, room, long ? { thick: 12, full: 1.3 } : { full: 1.3 }), B0 = beadsIn(b, 40 + k, long ? { loops: 4 } : {}), X = Math.ceil(B0.reduce((a, q) => Math.max(a, Math.abs(q.p[0])), 0)) + 9, Z = Math.ceil(B0.reduce((a, q) => Math.max(a, Math.abs(q.p[2])), 0)) + 9;
  // (its inside, asked every 4 nm)
  const w = Math.ceil(X / 2), h = Math.ceil(Z / 2), G = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let y = b.lo[1]; y < b.hi[1]; y += 5) if (b.sd(4 * i + 2 - 2 * w, y, 4 * j + 2 - 2 * h) < -6) { G[j * w + i] = 1; break; }
  const inside = (x, z) => { const i = Math.floor(x / 4 + w / 2), j = Math.floor(z / 4 + h / 2); return i >= 0 && j >= 0 && i < w && j < h && !!G[j * w + i]; }, box = [-X, -Z, X, Z], B = plug(B0, box, inside, rng(70 + k));
  const L = look(B, box, PXNM, { inside, low: -10, deep: [-60, b.hi[1] * .6], edge: 14, lows: .45, pit: 13 }); L.top = topmost(L, B); return L;
}));
// the beads of a make that lie uppermost, the ones the story shows one by one once you are near (NB at most): place, radius, how its disc lies, how open, and
// the slope of the clump there, so that light falls on it as on the relief it takes the place of
export const NB = 170;
function topmost(L, B) {
  const R = L.big, n = R.w * R.h, N = B.map(() => [0, 0, 0, 0]), F = soften(R.H, R.w, R.h, 15 * R.s, -40), S = 3.14 * (BEAD * R.s) ** 2; const at = (T, x, y) => T[Math.min(L.h - 1, y >> 1) * L.w + Math.min(L.w - 1, x >> 1)];
  for (let i = 0; i < n; i++) { const k = R.I[i]; if (k < 0) continue; const x = i % R.w, y = Math.floor(i / R.w), q = N[k]; q[0]++; q[1] += at(L.O, x, y); q[2] += at(L.X, x, y); q[3] += at(L.Z, x, y); }
  return B.map((b, k) => { const q = N[k], c = q[0]; if (c < .42 * S) return null; const x = Math.round((b.p[0] - R.box[0]) * R.s), y = Math.round((b.p[2] - R.box[1]) * R.s), up = b.p[1] - (F[clampI(y, R.h) * R.w + clampI(x, R.w)]); return { b, ao: q[1] / c, x: q[2] / c, z: q[3] / c, on: q[1] / c + .010 * up + .15 * Math.min(1, c / S) }; }).filter(Boolean).sort((p, q) => q.on - p.on).slice(0, NB);
}
const clampI = (i, n) => (i < 0 ? 0 : i >= n ? n - 1 : i);
// what swims in the gaps, as crowds: 0 loose proteins of every size, 1 the grains of a speckle (what cuts the copies to length waits there), 2 copies on their way, loose skeins in grains
const crowds = once(() => [0, 1, 2].map(k => {
  const r = rng(71 + k), B = [], P = [], W = [84, 70, 74][k], H = [60, 54, 52][k], put = (c, R, lobes, tone) => { for (let i = 0; i < lobes; i++) { const d = some(r), f = lobes > 1 ? R * .62 : 0; B.push({ p: [c[0] + d[0] * f, c[1] + d[1] * f, c[2] + d[2] * f], r: R * (lobes > 1 ? .55 + .25 * r() : 1), flat: .8 + .15 * r(), m: some(r), tone: clamp(tone + .3 * (r() - .5)) }); } };
  for (let i = 0; i < 4000 && P.length < [84, 110, 50][k]; i++) {
    const a = r() * TAU, q = Math.sqrt(r()) * (.72 + .28 * Math.sin(3 * a + k) * Math.cos(2 * a + 1)), y = -34 + 60 * r(), c = [W * q * Math.cos(a), y, H * q * Math.sin(a)], R = k === 0 ? 2.8 + 7.4 * r() ** 2.6 : k === 1 ? 3.2 + 6.5 * r() * r() : 5 + 7 * r() * r(); if (P.some(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < (p[3] + R) * (k === 1 ? 1.0 : 1.15))) continue; P.push([...c, R]);
    if (k === 2 && r() < .6) { let p = c, v = r() * TAU; for (let j = 0; j < 14; j++) { v += (r() - .5) * 1.5; p = [p[0] + 3.1 * Math.cos(v), p[1] + (r() - .5) * 3, p[2] + 3.1 * Math.sin(v)]; put(p, 2.1, 1, .7); } } put(c, R, k === 1 ? 3 : 1 + Math.floor(3.4 * r()), .3 + .6 * r());
  }
  const X = Math.ceil(B.reduce((a, q) => Math.max(a, Math.abs(q.p[0]) + q.r), 0)) + 5, Z = Math.ceil(B.reduce((a, q) => Math.max(a, Math.abs(q.p[2]) + q.r), 0)) + 5; return look(B, [-X, -Z, X, Z], PXNM, { deep: [-40, 20], reach: 26, form: [[2.5, .6]], own: .7, far: 0 });
}));

// ================================================================ a bead by itself ==
// one spool: eight proteins as a knobbly disc, the thread wound round it to the left one and three quarter times, itself two strands that wind to the right; its ends
// going off, some tails. Seen with its axis VIEW's angles away from you (the axis leans to the right in the picture), each from two sides. (its measures: PDB 1KX5 and 1BNA, notes/S9.md)
export const CELL = 56, VIEW = [10, 27, 44, 60, 75, 90], SPOOL = 8.4;   // (a picture's width in pixels; half of it in nm)
export const spool = once(() => {
  const r = rng(9), B = [], ball = (p, R, tone) => B.push({ p, r: R, flat: 1, m: [0, 1, 0], tone });
  for (let i = 0; i < 330; i++) { const a = r() * TAU, q = 3.7 * Math.sqrt(r()), y = 2.7 * (2 * r() - 1) * (1 - .25 * (q / 3.7) ** 3); ball([q * Math.cos(a), y, q * Math.sin(a)], 1.0 + .5 * r(), 0); }
  const turns = 1.74, L = turns * TAU * 4.3, n = Math.round(L / .33), at = s => { const f = clamp(s / L), a = -(f - .5) * turns * TAU, out = s < 0 ? -s : s > L ? s - L : 0, c = [4.3 * Math.cos(a), (f - .5) * 2.6 * turns, 4.3 * Math.sin(a)], t = [Math.sin(a) * (s < 0 ? -1 : 1), 0, -Math.cos(a) * (s < 0 ? -1 : 1)]; return [0, 1, 2].map(k => c[k] + t[k] * out + (k === 1 ? 0 : c[k] / 4.3 * out * .30)); };
  for (let i = -14; i <= n + 14; i++) { const s = i * .33, c = at(s), T = norm([0, 1, 2].map(k => at(s + .1)[k] - at(s - .1)[k])), U = norm(cross(T, [0, 1, 0])), V = cross(T, U), w = TAU * s / 3.45; ball(c, .82, .72); for (const o of [0, 2.4]) ball([0, 1, 2].map(k => c[k] + .78 * (U[k] * Math.cos(w + o) + V[k] * Math.sin(w + o))), .58, 1); }
  for (let k = 0; k < 5; k++) { let p = norm([r() - .5, 1.2 * (r() - .5), r() - .5]).map((v, i) => v * [4.6, 3.0, 4.6][i]), d = norm(p); for (let i = 0; i < 4; i++) { ball(p, .65, .25); d = norm(d.map(v => v + .9 * (r() - .5))); p = p.map((v, i) => v + .62 * d[i]); } } return B;
});
export const spools = once(() => [0, 1].flatMap(k => VIEW.map(deg => {
  const t = deg / 180 * Math.PI, m = [Math.sin(t), Math.cos(t), 0], X = [Math.cos(t), -Math.sin(t), 0], Z = [0, 0, 1], a = k * 2.2 + .5, c = Math.cos(a), s = Math.sin(a), turn = p => { const u = c * p[0] - s * p[2], w = s * p[0] + c * p[2]; return [0, 1, 2].map(e => X[e] * u + m[e] * p[1] + Z[e] * w); };
  return look(spool().map(b => ({ ...b, p: turn(b.p) })), [-SPOOL, -SPOOL, SPOOL, SPOOL], CELL / (2 * SPOOL), { deep: [-6, 3], reach: 3.2, form: [[.32, .62], [1.8, .25]], own: .30, far: 0, tones: [.34, 1] });
})));

// ================================================================ the atlas ==
// all of them in two pictures of 512, 0.78 pixels a nanometre, none nearer than 6 pixels to the next; two corners of the second are a pore's (`PORE`) and the bead's.
// { nrm: [two pictures: slopes, openness], cover: [two], rows: a make's [middle u, v, turns a nanometre, which picture] }
export const SIDE = 512, PORE = 168, SPOOLS = [0, SIDE - 2 * CELL];
export const atlas = once(() => {
  const M = [...makes(), ...crowds()], g = 4, n = SIDE / g, used = [new Uint8Array(n * n), new Uint8Array(n * n)], N = [0, 1].map(() => new Uint8Array(4 * SIDE * SIDE).fill(128)), C = [0, 1].map(() => new Uint8Array(SIDE * SIDE)), rows = [];
  for (const q of N) for (let i = 0; i < q.length; i += 4) { q[i + 2] = 60; q[i + 3] = 255; } const keep = (x0, y0, x1, y1) => { for (let y = Math.floor(y0 / g); y < y1 / g; y++) for (let x = Math.floor(x0 / g); x < x1 / g; x++) used[1][y * n + x] = 1; }; keep(SIDE - PORE, SIDE - PORE, SIDE, SIDE); keep(0, SPOOLS[1] - 4, 6 * CELL + 4, SIDE);
  M.map((m, k) => [m, k]).sort((a, b) => b[0].w * b[0].h - a[0].w * a[0].h).forEach(([m, k]) => {
    const w = Math.ceil(m.w / g) + 3, h = Math.ceil(m.h / g) + 3, of = e => { const K = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let on = false; for (let y = -e; y < g + e && !on; y += 2) for (let x = -e; x < g + e && !on; x += 2) { const a = (i - 1.5) * g + x, b = (j - 1.5) * g + y; on = a >= 0 && b >= 0 && a < m.w && b < m.h && m.D[(b | 0) * m.w + (a | 0)] > -1; } if (on) K.push([i, j]); } return K; }, K = of(6), own = of(0);
    let best = null; for (let l = 0; l < 2 && !best; l++) for (let y = 0; y <= n - h && !best; y++) for (let x = 0; x <= n - w; x++) if (K.every(([i, j]) => !used[l][(y + j) * n + x + i])) { best = [l, x, y]; break; }
    if (!best) throw new Error('nucleus-crumb: make ' + k + ' finds no room in the atlas'); const [l, bx, by] = best; for (const [i, j] of own) used[l][(by + j) * n + bx + i] = 1; const ox = (bx + 1.5) * g, oy = (by + 1.5) * g;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = y * m.w + x, a = (oy + y) * SIDE + ox + x; if (m.D[o] < -9 || C[l][a]) continue; N[l].set(m.rgb(o), 4 * a); C[l][a] = cover(m.D[o]); }
    rows[k] = [(ox + m.w / 2) / SIDE, (oy + m.h / 2) / SIDE, m.s / SIDE, l];
  });
  spools().forEach((m, k) => { const ox = SPOOLS[0] + CELL * (k % 6), oy = SPOOLS[1] + CELL * Math.floor(k / 6); for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const o = y * m.w + x, a = (oy + y) * SIDE + ox + x; N[1].set(m.rgb(o), 4 * a); C[1][a] = Math.round(255 * clamp(.5 + m.D[o] / 9)); } });
  console.log(`  the atlas: ${M.length} makes, ${used.map(u => Math.round(100 * u.reduce((a, b) => a + b, 0) / n / n)).join(' and ')} % full`); return { N, C, rows };
});
// ---- their nets and their uppermost beads, as a table the set looks up: a make a row; its columns the corners of the three nets one after the other (NETS: rings and sides; first the
// middle, then ring by ring outwards), each [x, up, z] in nanometres, then the make's own row of the atlas, then two for a bead: [x, up, z, radius], [how it is turned in the picture (half turns), which picture and how open, slopes]
export const NETS = [[3, 14], [2, 10], [1, 8]], CORNERS = NETS.map(([r, s]) => 1 + r * s), NETCOLS = CORNERS.reduce((a, b) => a + b, 0) + 1, COLS = NETCOLS + 2 * NB;
export const forms = once(() => {
  const M = [...makes(), ...crowds()], A = atlas(), out = new Float32Array(4 * COLS * M.length);
  M.forEach((m, k) => {
    // (its heights smoothed; where nothing is it falls away behind)
    const least = m.H.reduce((a, v) => (v > -9e3 ? Math.min(a, v) : a), 1e9), wide = Math.max(m.w, m.h) / m.s, high = Float32Array.from(m.H, (v, i) => (m.D[i] > 0 && v > -9e3 ? v : -1e4)), at = (T, x, z) => { const i = clamp(Math.round((x * m.s) + m.w / 2), 0, m.w - 1), j = clamp(Math.round(z * m.s + m.h / 2), 0, m.h - 1); return T[j * m.w + i]; };
    let c = 0; NETS.forEach(([rings, sides], l) => {
      const T = soften(high, m.w, m.h, wide * [.028, .05, .08][l] * m.s, least), F = []; for (let i = 0; i < sides; i++) { let far = 4; const a = i / sides * TAU, half_ = Math.PI / sides; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.D[y * m.w + x] > -1.5) { const u = (x + .5 - m.w / 2) / m.s, v = (y + .5 - m.h / 2) / m.s, d = Math.atan2(v, u) - a, e = Math.abs(d - TAU * Math.round(d / TAU)); if (e < half_ * 1.05) far = Math.max(far, Math.hypot(u, v) * Math.cos(Math.min(e, half_))); } F.push(far); }
      const G = F.map((v, i) => (Math.max(v, .5 * (F[(i + 1) % sides] + F[(i + sides - 1) % sides]) * .8) + 1.5 / m.s) / Math.cos(Math.PI / sides)), put = (x, z, y) => { out.set([x, y, z, 0].map(v => Math.round(v * 10) / 10), 4 * (k * COLS + c)); c++; };
      put(0, 0, at(T, 0, 0)); for (let j = 1; j <= rings; j++) for (let i = 0; i < sides; i++) { const f = [[0, 1], [0, .68, 1], [0, .50, .84, 1]][rings - 1][j], a = i / sides * TAU, x = G[i] * f * Math.cos(a), z = G[i] * f * Math.sin(a); put(x, z, j === rings ? least : at(T, x, z)); }
    });
    out.set(A.rows[k], 4 * (k * COLS + NETCOLS - 1));
    (m.top || []).forEach(({ b, ao, x, z }, i) => { const u = b.m[1] < 0 ? b.m.map(v => -v) : b.m, t = Math.acos(clamp(u[1])) * 180 / Math.PI, v = VIEW.reduce((a, d, e) => (Math.abs(d - t) < Math.abs(VIEW[a] - t) ? e : a), 0) + 6 * (i % 2); out.set([...b.p, b.r].map(q => Math.round(q * 10) / 10), 4 * (k * COLS + NETCOLS + 2 * i)); out.set([-Math.atan2(u[2], u[0]) / Math.PI, v + .98 * clamp(ao), x, z].map(q => Math.round(q * 200) / 200), 4 * (k * COLS + NETCOLS + 2 * i + 1)); });
  });
  const n = M.length * COLS; console.log(`  the table: ${COLS} by ${M.length}; beads ${makes().map(m => m.top.length).join(' ')}`); return { of: 'nuc.lump', n, pos: out, quat: new Float32Array(4 * n).fill(1), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) };
});
