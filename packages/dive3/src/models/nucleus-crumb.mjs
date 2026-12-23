// The chromatin of the nucleus (scene S8) as you see it close by, for models/nucleus.mjs: clumps of one beaded chain, each a relief that
// wears a picture of itself. Nanometres. A clump: a fat fibre folded on itself, no two alike (`body`); in it the chain is laid by a
// small simulation, bead against bead (`beadsIn`: beads on strings, `settle`); that is looked at from straight above (`raster`,
// `openness`): its slopes, how open it lies, where it is and how high it stands. The story draws a net of 8 to 70 triangles laid over
// those heights (`forms`), which faces you, and puts the picture on it (`atlas`): so every outline is the beads' own.
// From afar the same clumps, laid out as a carpet that repeats (`carpet`).
import { TAU, dot, cross, norm, mix, clamp, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { settle } from './nucleus-chain.mjs';
export const BEAD = 6.1, FLAT = 0.62;   // (a spool: 12 nm wide with its tails, and so much of that high)
const some = r => { const z = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; }, once = f => { let v; return () => (v === undefined ? (v = f()) : v); };

// ---- a body: a fat fibre, some three beads thick, folded on itself into a clump. long, wide, high: the room it has (half sizes, nm); lay: how
// it lies. sd: how far outside it a place is
export function body(seed, room, { thick = 14, full = 1.0 } = {}) {
  const r = rng(seed), nA = noise3(seed * 7 + 1), nB = noise3(seed * 7 + 2), [A, B, C] = room, V = 4.19 * A * B * C, ds = thick * 1.15, n = Math.round(full * V / (Math.PI * thick * thick * ds)), lump = d => 1 + 0.42 * nA(d[0] * 1.5 + 3, d[1] * 1.5, d[2] * 1.5) + 0.20 * nB(d[0] * 3.4, d[1] * 3.4 + 5, d[2] * 3.4);
  const X = [], first = []; while (X.length / 3 < n) { first.push(X.length / 3); const d = some(r); let p = [d[0] * A * 0.7, d[1] * B * 0.5, d[2] * C * 0.7], a = r() * TAU; const l = 9 + Math.floor(16 * r()); for (let i = 0; i < l; i++) { X.push(...p); a += (r() - 0.5) * 1.8; p = [p[0] + Math.cos(a) * ds, p[1] + (r() - 0.5) * 14, p[2] + Math.sin(a) * ds]; } }
  const Y = Float64Array.from(X), m = Y.length / 3, R = Float32Array.from({ length: m }, (_, i) => thick * (1 + 0.28 * nB(i * 0.4, seed, 0)));
  settle(Y, first, R, { ds, cell: thick * 3.2, tight: 0.98, times: 110, stiff: 1.5, shake: 6, seed: seed + 5, hold(P, i) { const q = [P[i] / A, P[i + 1] / B, P[i + 2] / C], l = Math.hypot(...q) || 1e-6, k = lump(q.map(v => v / l)) / l; if (k < 1) { P[i] *= k; P[i + 1] *= k; P[i + 2] *= k; } } });
  const E = []; first.forEach((a, k) => { const e = first[k + 1] === undefined ? m : first[k + 1]; for (let i = a; i < e; i++) E.push({ a: [Y[3 * i], Y[3 * i + 1], Y[3 * i + 2]], b: i + 1 < e ? [Y[3 * i + 3], Y[3 * i + 4], Y[3 * i + 5]] : null, R: R[i], Q: i + 1 < e ? R[i + 1] : 0 }); });
  const g = 44, G = new Map(), key = (x, y, z) => (Math.floor(x / g) + 64) * 16384 + (Math.floor(y / g) + 64) * 128 + Math.floor(z / g) + 64; for (const e of E) { const c = e.b ? e.a.map((v, i) => (v + e.b[i]) / 2) : e.a, k = key(...c); if (G.has(k)) G.get(k).push(e); else G.set(k, [e]); }
  const near = new Map(), around = (x, y, z) => { const k = key(x, y, z); let L = near.get(k); if (!L) { L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) L.push(...(G.get(key(x + i * g, y + j * g, z + l * g)) || [])); near.set(k, L); } return L; }, soft = 3.4;
  const sd = (x, y, z) => { let s = 0; for (const e of around(x, y, z)) { let t = 0; if (e.b) { const u = [e.b[0] - e.a[0], e.b[1] - e.a[1], e.b[2] - e.a[2]]; t = clamp(((x - e.a[0]) * u[0] + (y - e.a[1]) * u[1] + (z - e.a[2]) * u[2]) / (u[0] * u[0] + u[1] * u[1] + u[2] * u[2])); x -= u[0] * t; y -= u[1] * t; z -= u[2] * t; const d = Math.hypot(x - e.a[0], y - e.a[1], z - e.a[2]) - mix(e.R, e.Q, t); x += u[0] * t; y += u[1] * t; z += u[2] * t; s += Math.exp(-d / soft); } else s += Math.exp(-(Math.hypot(x - e.a[0], y - e.a[1], z - e.a[2]) - e.R) / soft); } return s ? -soft * Math.log(s) + 3 * nB(x / 19, y / 19, z / 19) : 60; };
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < 3 * m; i++) { lo[i % 3] = Math.min(lo[i % 3], Y[i] - 18); hi[i % 3] = Math.max(hi[i % 3], Y[i] + 18); } return { sd, lo, hi };
}
// ---- the chain in its skin: beads { p, r, m: upright }, only those over the middle
export function beadsIn(b, seed, { dens = 0.50, deep = 20 } = {}) {
  const r = rng(seed), e = 2, W = Math.max(-b.lo[0], b.hi[0]), H = Math.max(-b.lo[2], b.hi[2]), floor = Math.max(b.lo[1], -30), grad = (x, y, z) => { const d = b.sd(x, y, z); return [b.sd(x + e, y, z) - d, b.sd(x, y + e, z) - d, b.sd(x, y, z + e) - d].map(v => v / e); };
  // how much room the skin has: by throwing places
  let hit = 0; const T = 60000, top = b.hi[1]; for (let i = 0; i < T; i++) { const d = b.sd((2 * r() - 1) * W, floor + r() * (top - floor), (2 * r() - 1) * H); if (d < -4 && d > -deep - 4) hit++; } const V = hit / T * 4 * W * H * (top - floor), n = Math.round(V * dens / (4.19 * BEAD ** 3 * FLAT));
  const place = () => { for (;;) { const p = [(2 * r() - 1) * W, floor + r() * (top - floor), (2 * r() - 1) * H], d = b.sd(...p); if (d < -4 && d > -deep) return p; } }, X = [], first = [], ds = 10.2;
  while (X.length / 3 < n) { first.push(X.length / 3); let p = place(), a = r() * TAU; const l = 24 + Math.floor(70 * r()); for (let i = 0; i < l; i++) { X.push(...p); a += (r() - 0.5) * 2.4; p = [p[0] + Math.cos(a) * ds, p[1] + (r() - 0.5) * 8, p[2] + Math.sin(a) * ds]; } }
  const Y = Float64Array.from(X), m = Y.length / 3, R = Float32Array.from({ length: m }, () => BEAD * (0.86 + 0.28 * r()));
  settle(Y, first, R, { ds, cell: 27, tight: 0.90, times: 130, stiff: 1.42, shake: 5, seed: seed + 1, hold(P, i) { const d = b.sd(P[i], P[i + 1], P[i + 2]); if (d > -5.5 || d < -deep) { const g = grad(P[i], P[i + 1], P[i + 2]), l = g[0] * g[0] + g[1] * g[1] + g[2] * g[2] || 1, k = (d > -5.5 ? d + 5.5 : (d + deep) * 0.3) / Math.max(l, 0.3); for (let c = 0; c < 3; c++) P[i + c] -= g[c] * k; } if (P[i + 1] < floor) P[i + 1] = floor; } });
  const out = Array.from({ length: m }, (_, i) => ({ p: [Y[3 * i], Y[3 * i + 1], Y[3 * i + 2]], r: R[i], m: some(r), tone: r() })).filter(q => b.sd(...q.p) < 3);   // (one that was thrown out has gone)
  // (loops of the bare chain that hang out over its edge and reach across the gap to the next clump)
  for (let k = 0, l = 9 + Math.floor(5 * r()); k < l; k++) {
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
// a picture at twice the size made half as large: { w, h, s, X, Z: the slopes (a unit normal's x and z), O: openness, H: height, D: the edge, nm }
function half(R, O, on) {
  const w = R.w >> 1, h = R.h >> 1, n = w * h, X = new Float32Array(n), Z = new Float32Array(n), A = new Float32Array(n), H = new Float32Array(n), D0 = edge(on, R.w, R.h), D = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = 0, o = y * w + x; for (let k = 0; k < 4; k++) { const i = (2 * y + (k >> 1)) * R.w + 2 * x + (k & 1); D[o] += D0[i] / R.s / 4; if (R.H[i] < -9e3) continue; c++; X[o] += R.N[3 * i]; Z[o] += R.N[3 * i + 2]; A[o] += O[i]; H[o] += R.H[i]; } if (c) { X[o] /= c; Z[o] /= c; A[o] /= c; H[o] /= c; } else H[o] = -1e4; }
  // (what is not there takes its neighbours' colours, some way out: no dark seam where the picture is seen small)
  let F = Uint8Array.from(H, v => +(v > -9e3)); for (let k = 0; k < 12; k++) { const G = F.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (F[o]) continue; let c = 0, a = 0, b = 0, e = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= w || v >= h || !F[v * w + u]) continue; const q = v * w + u; c++; a += X[q]; b += Z[q]; e += A[q]; } if (c) { X[o] = a / c; Z[o] = b / c; A[o] = e / c * .96; G[o] = 1; } } F = G; }
  return { w, h, s: R.s / 2, box: R.box, X, Z, O: A, H, D };
}
// a crowd of beads as such a picture: where the body is but no bead, its dark inside. deep: from where to where up it goes from dark to light
export function look(beads, box, s, { inside = null, low = -30, deep = [-34, 26], reach = 60 } = {}) {
  const R = raster(beads, box, 2 * s), n = R.w * R.h;
  if (inside) for (let i = 0; i < n; i++) { if (R.H[i] > -9e3) continue; const x = box[0] + (i % R.w + .5) / R.s, z = box[1] + (Math.floor(i / R.w) + .5) / R.s; if (inside(x, z)) { R.H[i] = low; R.N[3 * i + 1] = 1; } }
  if (inside) {   // (and what is shut in between them: nothing is seen through a clump)
    const out = new Uint8Array(n), Q = []; for (let i = 0; i < n; i++) { const x = i % R.w, y = Math.floor(i / R.w); if ((x === 0 || y === 0 || x === R.w - 1 || y === R.h - 1) && R.H[i] < -9e3) { out[i] = 1; Q.push(i); } }
    while (Q.length) { const i = Q.pop(), x = i % R.w; for (const [j, ok] of [[i - 1, x > 0], [i + 1, x < R.w - 1], [i - R.w, i >= R.w], [i + R.w, i < n - R.w]]) if (ok && !out[j] && R.H[j] < -9e3) { out[j] = 1; Q.push(j); } }
    for (let i = 0; i < n; i++) if (!out[i] && R.H[i] < -9e3) { R.H[i] = low; R.N[3 * i + 1] = 1; }
  }
  const O = openness(R, reach), on = Uint8Array.from(R.H, v => +(v > -9e3)); for (let i = 0; i < n; i++) if (on[i]) O[i] *= Math.sqrt(smooth(deep[0], deep[1], R.H[i]) * .90 + .10) * (R.I[i] < 0 ? .22 : .84 + .16 * beads[R.I[i]].tone);
  return half(R, O, on);
}

// ================================================================ the makes ==
const PXNM = .78, ROOM = [[120, 54, 80], [130, 46, 52], [100, 58, 86], [88, 58, 78], [106, 48, 50], [82, 52, 66], [70, 52, 50], [114, 42, 38], [60, 48, 62], [64, 42, 42], [46, 40, 48], [84, 44, 36]];
export const MAKES = ROOM.length, makes = once(() => ROOM.map((room, k) => {
  const b = body(11 + k, room), B = beadsIn(b, 40 + k), X = Math.ceil(B.reduce((a, q) => Math.max(a, Math.abs(q.p[0])), 0)) + 9, Z = Math.ceil(B.reduce((a, q) => Math.max(a, Math.abs(q.p[2])), 0)) + 9;
  // (its inside, asked every 4 nm)
  const w = Math.ceil(X / 2), h = Math.ceil(Z / 2), G = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let y = b.lo[1]; y < b.hi[1]; y += 5) if (b.sd(4 * i + 2 - 2 * w, y, 4 * j + 2 - 2 * h) < -6) { G[j * w + i] = 1; break; }
  const L = look(B, [-X, -Z, X, Z], PXNM, { inside: (x, z) => { const i = Math.floor(x / 4 + w / 2), j = Math.floor(z / 4 + h / 2); return i >= 0 && j >= 0 && i < w && j < h && !!G[j * w + i]; }, low: -14, deep: [-60, b.hi[1] * .55] }); L.beads = B.length; return L;
}));
// a ribosome, 28 nm: the large half, the small one with its beak, both of small round pieces; seen from two sides
const ribos = once(() => [0, 1].map(k => { const r = rng(61 + k), B = [], put = (c, R, n, t) => { for (let i = 0; i < n; i++) { const d = some(r); B.push({ p: [c[0] + d[0] * R, c[1] + Math.abs(d[1]) * R, c[2] + d[2] * R], r: 2.5 + 1.1 * r(), flat: .9, m: some(r), tone: clamp(t + .5 * (r() - .5)) }); } }; if (k) { put([-2, 0, -2], 9.6, 130, .3); put([6, 6, 6], 5.6, 60, .8); put([-3, 7, 8.5], 3.6, 24, .8); } else { put([-1, 0, 3], 10.2, 140, .3); put([1, 3, -8], 6.2, 60, .8); put([8.5, 3, -9], 2.6, 14, .8); } return look(B, [-16, -16, 16, 16], 2, { deep: [-12, 10], reach: 14 }); }));

// ================================================================ the atlas ==
// all of them in two pictures of 512, 0.78 pixels a nanometre (a ribosome two), none nearer than 8 pixels to the next; the corner of the second is a pore's (`PORE`).
// { nrm: [two pictures: the normal's x and z, openness], cover: [two], rows: a make's [middle u, v, turns a nanometre, which picture] }
export const SIDE = 512, PORE = 168;
export const atlas = once(() => {
  const M = [...makes(), ...ribos()], g = 4, n = SIDE / g, used = [new Uint8Array(n * n), new Uint8Array(n * n)], N = [0, 1].map(() => new Uint8Array(4 * SIDE * SIDE).fill(128)), C = [0, 1].map(() => new Uint8Array(SIDE * SIDE)), rows = [];
  for (const q of N) for (let i = 0; i < q.length; i += 4) { q[i + 2] = 60; q[i + 3] = 255; } for (let y = 0; y < PORE / g; y++) for (let x = 0; x < PORE / g; x++) used[1][(n - 1 - y) * n + n - 1 - x] = 1;
  M.map((m, k) => [m, k]).sort((a, b) => b[0].w * b[0].h - a[0].w * a[0].h).forEach(([m, k]) => {
    const w = Math.ceil(m.w / g) + 3, h = Math.ceil(m.h / g) + 3, of = e => { const K = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let on = false; for (let y = -e; y < g + e && !on; y += 2) for (let x = -e; x < g + e && !on; x += 2) { const a = (i - 1.5) * g + x, b = (j - 1.5) * g + y; on = a >= 0 && b >= 0 && a < m.w && b < m.h && m.D[(b | 0) * m.w + (a | 0)] > -1; } if (on) K.push([i, j]); } return K; }, K = of(8), own = of(0);
    let best = null; for (let l = 0; l < 2 && !best; l++) for (let y = 0; y <= n - h && !best; y++) for (let x = 0; x <= n - w; x++) if (K.every(([i, j]) => !used[l][(y + j) * n + x + i])) { best = [l, x, y]; break; }
    if (!best) throw new Error('nucleus-crumb: make ' + k + ' finds no room in the atlas'); const [l, bx, by] = best; for (const [i, j] of own) used[l][(by + j) * n + bx + i] = 1; const ox = (bx + 1.5) * g, oy = (by + 1.5) * g;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = y * m.w + x, a = (oy + y) * SIDE + ox + x; if (m.D[o] < -9 || C[l][a]) continue; N[l].set([Math.round(127.5 + 127.5 * m.X[o]), Math.round(127.5 + 127.5 * m.Z[o]), Math.round(255 * clamp(m.O[o]))], 4 * a); C[l][a] = cover(m.D[o]); }
    rows[k] = [(ox + m.w / 2) / SIDE, (oy + m.h / 2) / SIDE, m.s / SIDE, l];
  });
  console.log(`  the atlas: ${M.length} makes, ${used.map(u => Math.round(100 * u.reduce((a, b) => a + b, 0) / n / n)).join(' and ')} % full`); return { N, C, rows };
});
// ---- their nets, as a table the set looks up: a make a row; its columns the corners of the three nets one after the other (NETS: rings and sides; first the middle, then ring by
// ring outwards), each [x, up, z] in nanometres, then the make's own row of the atlas
export const NETS = [[3, 14], [2, 10], [1, 8]], CORNERS = NETS.map(([r, s]) => 1 + r * s), COLS = CORNERS.reduce((a, b) => a + b, 0) + 1;
export const forms = once(() => {
  const M = [...makes(), ...ribos()], A = atlas(), out = new Float32Array(4 * COLS * M.length);
  M.forEach((m, k) => {
    // (its heights smoothed; where nothing is it falls away behind)
    const least = m.H.reduce((a, v) => (v > -9e3 ? Math.min(a, v) : a), 1e9), big = Math.max(m.w, m.h) / m.s, soft = e => { const q = Math.round(e * m.s), T = [new Float32Array(m.w * m.h), new Float32Array(m.w * m.h)]; for (let i = 0; i < m.w * m.h; i++) T[0][i] = m.D[i] > 0 && m.H[i] > -9e3 ? m.H[i] : least; for (let p = 0; p < 4; p++) { const [a, b] = [T[p & 1], T[1 - (p & 1)]], X = p < 2; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { let s = 0; for (let d = -q; d <= q; d += Math.max(1, q >> 2)) { const u = clamp(x + (X ? d : 0), 0, m.w - 1), v = clamp(y + (X ? 0 : d), 0, m.h - 1); s += a[v * m.w + u]; } b[y * m.w + x] = s / (Math.floor(2 * q / Math.max(1, q >> 2)) + 1); } } return T[0]; };
    const at = (T, x, z) => { const i = clamp(Math.round((x * m.s) + m.w / 2), 0, m.w - 1), j = clamp(Math.round(z * m.s + m.h / 2), 0, m.h - 1); return T[j * m.w + i]; };
    let c = 0; NETS.forEach(([rings, sides], l) => {
      const T = soft(big * [.035, .06, .09][l]), F = []; for (let i = 0; i < sides; i++) { let far = 4; const a = i / sides * TAU, half_ = Math.PI / sides; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.D[y * m.w + x] > -1.5) { const u = (x + .5 - m.w / 2) / m.s, v = (y + .5 - m.h / 2) / m.s, d = Math.atan2(v, u) - a, e = Math.abs(d - TAU * Math.round(d / TAU)); if (e < half_ * 1.05) far = Math.max(far, Math.hypot(u, v) * Math.cos(Math.min(e, half_))); } F.push(far); }
      const G = F.map((v, i) => (Math.max(v, .5 * (F[(i + 1) % sides] + F[(i + sides - 1) % sides]) * .8) + 1.5 / m.s) / Math.cos(Math.PI / sides)), put = (x, z, y) => { out.set([x, y, z, 0], 4 * (k * COLS + c)); c++; };
      put(0, 0, at(T, 0, 0)); for (let j = 1; j <= rings; j++) for (let i = 0; i < sides; i++) { const f = [[0, 1], [0, .68, 1], [0, .50, .84, 1]][rings - 1][j], a = i / sides * TAU, x = G[i] * f * Math.cos(a), z = G[i] * f * Math.sin(a); put(x, z, j === rings ? least : at(T, x, z)); }
    });
    out.set(A.rows[k], 4 * (k * COLS + COLS - 1));
  });
  const n = M.length * COLS; return { of: 'nuc.lump', n, pos: out, quat: new Float32Array(4 * n).fill(1), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) };
});

// ================================================================ the carpet ==
// the same clumps strewn two deep over a square of CARPET nm that repeats, as they look from straight above: normal, openness
export const CARPET = 1900;
export function carpet(size) {
  const n = 2 * size, s = n / CARPET, M = makes(), r = rng(808), H = new Float32Array(n * n).fill(-150), N = new Float32Array(3 * n * n), O = new Float32Array(n * n).fill(.25), P = []; for (let i = 0; i < n * n; i++) N[3 * i + 1] = 1;
  const near = (a, b) => { const x = Math.abs(a[0] - b[0]), z = Math.abs(a[1] - b[1]); return Math.hypot(Math.min(x, CARPET - x), Math.min(z, CARPET - z)); };
  for (const [gap, y] of [[170, -60], [118, 0]]) { const Q = []; for (let k = 0; k < 20000; k++) { const p = [r() * CARPET, r() * CARPET]; if (Q.every(q => near(p, q) > gap * (.86 + .28 * r()))) Q.push(p); } for (const p of Q) P.push([p, y + 34 * (r() - .5), Math.floor(r() * M.length), r() * TAU]); }
  for (const [p, y, k, a] of P) {
    const m = M[k], c = Math.cos(a), e = Math.sin(a), q = Math.ceil(Math.hypot(m.w, m.h) / 2 / m.s * s) + 1, cx = Math.floor(p[0] * s), cy = Math.floor(p[1] * s);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const x = (cx + i + .5) / s - p[0], z = (cy + j + .5) / s - p[1], u = Math.floor((c * x + e * z) * m.s + m.w / 2), v = Math.floor((-e * x + c * z) * m.s + m.h / 2); if (u < 0 || v < 0 || u >= m.w || v >= m.h) continue; const o = v * m.w + u; if (m.D[o] <= 0) continue; const t = (((cy + j) % n + n) % n) * n + ((cx + i) % n + n) % n, h = y + m.H[o]; if (h <= H[t]) continue; H[t] = h; const X = m.X[o], Z = m.Z[o]; N.set([c * X - e * Z, 0, e * X + c * Z], 3 * t); O[t] = m.O[o]; }
  }
  const G = openness({ w: n, h: n, s, H }, 130, true), out = new Uint8Array(4 * size * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let a = 0, b = 0, o = 0; for (let k = 0; k < 4; k++) { const i = (2 * y + (k >> 1)) * n + 2 * x + (k & 1); a += N[3 * i]; b += N[3 * i + 2]; o += O[i] * Math.sqrt(G[i]) * (.55 + .45 * smooth(-110, 10, H[i])); } out.set([127.5 + 31.875 * a, 127.5 + 31.875 * b, 63.75 * Math.min(4, 1.15 * o), 255].map(v => Math.round(clamp(v, 0, 255))), 4 * (y * size + x)); }
  return { w: size, h: size, data: out };
}

// ================================================================ the piece round the focus ==
// all its beads as one relief, seen from where you look at it from (up: that way): a grid of cells, those with something in them. -> { pos, idx, uv, nrm, tan, pic, cov }
export const SHEET = { across: 724, az: 8 * Math.PI / 180, up: 45 * Math.PI / 180 };
export function sheet(beads) {
  const { across, az, up } = SHEET, Y = [Math.cos(up) * Math.sin(az), Math.sin(up), Math.cos(up) * Math.cos(az)], X = norm([Y[2], 0, -Y[0]]), Z = cross(X, Y), to = v => [dot(v, X), dot(v, Y), dot(v, Z)], B = beads.map(b => ({ ...b, p: to(b.p), m: to(b.m) }));
  let z0 = 1e9, z1 = -1e9; for (const b of B) { z0 = Math.min(z0, b.p[2]); z1 = Math.max(z1, b.p[2]); } const mid = (z0 + z1) / 2, box = [-across / 2, mid - across / 2, across / 2, mid + across / 2], s = SIDE / across, Q = look(B, box, s, { deep: [-330, -30], reach: 60 });
  const pic = new Uint8Array(4 * SIDE * SIDE), cov = new Uint8Array(SIDE * SIDE); for (let i = 0; i < SIDE * SIDE; i++) { pic.set([127.5 + 127.5 * Q.X[i], 127.5 + 127.5 * Q.Z[i], 255 * Q.O[i], 255].map(v => Math.round(clamp(v, 0, 255))), 4 * i); cov[i] = cover(Q.D[i]); }
  const n = 30, e = SIDE / n, hi = (i, j) => { const x = Math.round(i * e), y = Math.round(j * e); let a = 0, c = 0; for (let v = -14; v <= 14; v += 2) for (let u = -14; u <= 14; u += 2) { const p = x + u, q = y + v; if (p < 0 || q < 0 || p >= SIDE || q >= SIDE) continue; const h = Q.H[q * SIDE + p]; if (h > -9e3) { a += h; c++; } } return c ? a / c : null; };
  const V = new Map(), pos = [], uv = [], nrm = [], tan = [], idx = [], corner = (i, j) => { const k = j * 100 + i; if (V.has(k)) return V.get(k); let h = hi(i, j); if (h === null) { const L = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => hi(i + a, j + b)).filter(v => v !== null); h = L.length ? L.reduce((a, b) => a + b, 0) / L.length - 12 : -120; } const x = box[0] + i * across / n, z = box[1] + j * across / n; V.set(k, pos.length / 3); pos.push(...[0, 1, 2].map(c => X[c] * x + Y[c] * h + Z[c] * z)); uv.push(i / n, j / n); nrm.push(...Y); tan.push(...X); return V.get(k); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let on = false; for (let y = Math.floor(j * e); y < (j + 1) * e && !on; y++) for (let x = Math.floor(i * e); x < (i + 1) * e; x++) if (Q.D[Math.min(SIDE - 1, y) * SIDE + Math.min(SIDE - 1, x)] > -1) { on = true; break; } if (!on) continue; const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1); idx.push(a, d, c, a, c, b); }
  console.log(`  the sheet round the focus: ${idx.length / 3} triangles`); return { pos, idx, uv, nrm, tan, pic, cov };
}
