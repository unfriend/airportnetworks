// The chromosomes in the nucleus (scene S8), for models/nucleus.mjs: one bed of chromatin that fills it from wall to wall.
// Nanometres here, from the focus; the nucleus's middle lies at -MID.
// The bed is one relief that rides under the plane that opens the nucleus (sets/nucleus.js): it goes down as the plane does and is
// never cut. Which chromosome lies where is a slice through the ball, shared out between the 46 (a power diagram, its borders
// drawn crooked): patches that fit each other like a jigsaw, narrow winding gaps between. On it lie domains, and on those clumps.
// The chain itself, 13 to 24 nm thick: in a tile that repeats (its own small walk), and near the way down as real strands (one long
// walk on the bed, none through another). Round the focus the bed opens into a hollow that does not ride: in it lies the DNA's own
// path (data/dna.bin), a strand round every string of spools, which the set thins away until the beads are bare.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAU, add, sub, mul, mad, dot, cross, dist, norm, mix, mix3, clamp, smooth, lin, rng, noise3, fbm, onb } from '../../../../tools/forms/math.mjs';
import { read } from '../../../../tools/forms/pack.mjs';
import { PL } from '../sets/places.js';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, MID = FN.map(v => v * 4000), RIN = 4000 - 27;   // (RIN: the wall's inner face)
export const TILE_NM = 640, LAPS = 64;   // how long a turn of the chain's tile is; aUv keeps places as shares of 64 turns
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };

// ================================================================ whose place it is ==
const LEVEL = 60, W1 = noise3(501), W2 = noise3(502), W3 = noise3(503), W4 = noise3(504);
const CH = PL.nuc.terr.CH.map((c, i) => ({ i, name: c.name, lit: !!c.lit, p: c.p.map(v => v * 4000), r: c.r * 4000 }));
const NUCL = PL.nuc.terr.NUCL.map(u => ({ c: u.c.map(v => v * 4000), r: u.r * 4000 }));
// { i, j: the chromosome here and the next nearest, g: how far the border between them is, u: how far outside the nucleolus }
export function who(x, z) {
  const s = [900, 330, 120], a = [170, 120, 46]; let X = x + MID[0], Z = z + MID[2]; const x0 = X, z0 = Z, Y = MID[1] + LEVEL;
  s.forEach((l, k) => { X += a[k] * W1(x0 / l + 7 * k, 3.1 * k, z0 / l); Z += a[k] * W2(x0 / l, 5.3 * k + 2, z0 / l + 11 * k); });
  let f = 1 / 0, f2 = 1 / 0, i = 0, j = 0; for (const c of CH) { const v = (X - c.p[0]) ** 2 + (Y - c.p[1]) ** 2 + (Z - c.p[2]) ** 2 - c.r * c.r; if (v < f) { f2 = f; j = i; f = v; i = c.i; } else if (v < f2) { f2 = v; j = c.i; } }
  const g = (f2 - f) / 2 / dist(CH[i].p, CH[j].p); let u = 1 / 0; for (const n of NUCL) u = Math.min(u, Math.hypot(X - n.c[0], Y - n.c[1], Z - n.c[2]) - n.r); return { i, j, g, u };
}
// soft heaps strewn over the ground, one a cell of a jittered grid: how high (0..1), and how near the crease between two
const heaps = (seed, cell) => { const h = (a, b, s) => { let v = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed * 7 + s, 1442695041) | 0; v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  return (x, z) => { const a = Math.floor(x / cell), b = Math.floor(z / cell); let s = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const p = a + i, q = b + j, dx = x / cell - (p + .15 + .7 * h(p, q, 1)), dz = z / cell - (q + .15 + .7 * h(p, q, 2)), R = .74 + .24 * h(p, q, 3), d = (dx * dx + dz * dz) / (R * R); if (d < 1) { const v = (1 - d) * (1 - d * .35) * (.55 + .45 * h(p, q, 4)), k = .22, e = Math.max(k - Math.abs(s - v), 0) / k; s = Math.max(s, v) + e * e * k * .25; } } return s; }; };
const H1 = heaps(11, 330), H2 = heaps(12, 120);
// ================================================================ the ground ==
export const HOLLOW = { r: 330, wide: 190, floor: -262 };
const edge = (x, z) => { const l = Math.hypot(x, z) || 1; return HOLLOW.r * (1 + .16 * W3(x / l * 1.3, 4, z / l * 1.3) + .10 * W3(x / l * 3.1, 9, z / l * 3.1)); };
// how much of the plane's height a place goes along with: all of it, but in the hollow none
export const ride = (x, z) => { const r = Math.hypot(x, z), e = edge(x, z); return smooth(e - 40, e + HOLLOW.wide, r); };
// the ground's height where the plane stands at 0 (add ride x the plane's height)
export function ground(x, z) {
  const q = who(x, z), wob = 26 * W4(x / 210, 1, z / 210) + 12 * W4(x / 70, 5, z / 70), in_ = q.u < 0;
  const b1 = H1(x + 60 * W1(x / 260, 8, z / 260), z + 60 * W2(x / 260, 8, z / 260)), b2 = H2(x + 24 * W1(x / 90, 3, z / 90), z + 24 * W2(x / 90, 3, z / 90));
  const wide = 30 + 40 * smooth(0, .6, W3(x / 700, 2, z / 700)), g = Math.max(0, (in_ ? -q.u : Math.min(q.g, q.u)) + wob * .5);   // (the gap's own half width, wider in some places)
  const gap = Math.exp(-(((g / wide) ** 2) * .8)), shoulder = Math.exp(-g / 130);
  let h = -16 - 240 * gap - 46 * shoulder + 96 * (b1 - .85) + 34 * (b2 - .75);
  if (in_) h = -20 - 200 * gap + 20 * (b2 - .7) - 30 * shoulder + 26 * fbm(W4, x / 330, 7, z / 330, 2);
  h = h > -36 ? -36 + 14 * (1 - Math.exp(-(h + 36) / 14)) : h;   // (its tops level off under the plane)
  const w = ride(x, z); if (w < 1) h = mix(HOLLOW.floor + 46 * b1 + 30 * b2 + 22 * W4(x / 120, 3, z / 120), h, w); return h;
}
const slope = (x, z, e = 5) => [(ground(x + e, z) - ground(x - e, z)) / (2 * e), (ground(x, z + e) - ground(x, z - e)) / (2 * e)];

// ================================================================ the chain ==
// Beads on strings that keep their distance along and across: X places, first: where each string begins, R the radii, o.hold(p, i): where a
// bead may be, moved in place; period: the sides of a box that repeats (x, z)
export function settle(X, first, R, o) {
  const n = X.length / 3, ds = o.ds, of = new Int32Array(n), cell = o.cell, r = rng(o.seed || 5), P = o.period || 0; first.forEach((a, k) => { for (let i = a; i < (first[k + 1] === undefined ? n : first[k + 1]); i++) of[i] = k; });
  const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0]; for (let i = 0; i < 3 * n; i++) { lo[i % 3] = Math.min(lo[i % 3], X[i]); hi[i % 3] = Math.max(hi[i % 3], X[i]); } for (let k = 0; k < 3; k++) { lo[k] -= 200; hi[k] += 200; }
  const N = [0, 1, 2].map(k => (P && k !== 1 ? Math.floor(P / cell) : Math.ceil((hi[k] - lo[k]) / cell))), S = [0, 1, 2].map(k => (P && k !== 1 ? P / N[k] : cell)), head = new Int32Array(N[0] * N[1] * N[2]), next = new Int32Array(n), near = v => (P ? v - P * Math.round(v / P) : v), c = [0, 0, 0];
  const wrap = (v, m) => ((v % m) + m) % m, at = (i, k) => (P && k !== 1 ? wrap(Math.floor(X[3 * i + k] / S[k]), N[k]) : clamp(Math.floor((X[3 * i + k] - lo[k]) / S[k]), 0, N[k] - 1));
  for (let it = 0; it < o.times; it++) {
    const hot = it < .55 * o.times; head.fill(-1); for (let i = 0; i < n; i++) { const q = (at(i, 1) * N[2] + at(i, 2)) * N[0] + at(i, 0); next[i] = head[q]; head[q] = i; }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) c[k] = at(i, k); const p = 3 * i;
      for (let a = -1; a < 2; a++) { const y = c[1] + a; if (y < 0 || y >= N[1]) continue; for (let b = -1; b < 2; b++) { const z = P ? wrap(c[2] + b, N[2]) : c[2] + b; if (z < 0 || z >= N[2]) continue; for (let d = -1; d < 2; d++) { const x = P ? wrap(c[0] + d, N[0]) : c[0] + d; if (x < 0 || x >= N[0]) continue;
        for (let j = head[(y * N[2] + z) * N[0] + x]; j >= 0; j = next[j]) { if (j <= i || (of[i] === of[j] && j - i < 4)) continue; const q = 3 * j, m = (R[i] + R[j]) * (o.tight || .96), ex = near(X[q] - X[p]), ey = X[q + 1] - X[p + 1], ez = near(X[q + 2] - X[p + 2]), l2 = ex * ex + ey * ey + ez * ez; if (l2 >= m * m) continue; const l = Math.sqrt(l2) || 1e-6, f = (l - m) / l * .4; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[q] -= ex * f; X[q + 1] -= ey * f; X[q + 2] -= ez * f; } } } }
    }
    for (let e = 0; e < 2; e++) for (let i = 0; i + 1 < n; i++) {
      if (of[i] !== of[i + 1]) continue; const p = 3 * i, q = p + 3; let ex = X[q] - X[p], ey = X[q + 1] - X[p + 1], ez = X[q + 2] - X[p + 2], l = Math.hypot(ex, ey, ez) || 1e-6, f = (l - ds) / l * .5; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[q] -= ex * f; X[q + 1] -= ey * f; X[q + 2] -= ez * f;
      if (i + 2 < n && of[i + 2] === of[i]) { const s = p + 6; ex = X[s] - X[p]; ey = X[s + 1] - X[p + 1]; ez = X[s + 2] - X[p + 2]; l = Math.hypot(ex, ey, ez) || 1e-6; const m = o.stiff * ds; if (l < m) { f = (l - m) / l * .4; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[s] -= ex * f; X[s + 1] -= ey * f; X[s + 2] -= ez * f; } }
    }
    for (let i = 0; i < n; i++) { if (hot) for (let k = 0; k < 3; k++) X[3 * i + k] += (r() - .5) * o.shake; o.hold(X, 3 * i, i); }
  }
  return X;
}
// a walk to begin with: strings of `size()` beads, each from a place start() gives, their way kept a little from step to step
function strings(r, total, ds, size, start, keep = .82) {
  const X = [], first = []; while (X.length / 3 < total) { const n = size(); let p = start(), a = r() * TAU, y = 0; first.push(X.length / 3); for (let i = 0; i < n; i++) { X.push(...p); a += (r() - .5) * 2 * (1 - keep) * 6; y = y * .7 + (r() - .5) * .6; p = [p[0] + Math.cos(a) * ds, p[1] + y * ds * .6, p[2] + Math.sin(a) * ds]; } } return { X: Float64Array.from(X), first };
}
// a string's thickness: clumps along it
const thick = (seed, R0) => { const n = noise3(seed); return (k, s) => R0 * (1 + .30 * n(s / 34, 3.7 * k, 1) + .16 * n(s / 13, 3.7 * k, 9)); };

// the chain in a box that repeats, as a height a place (nm): what the bed is covered with
export const woven = once(() => {
  const P = TILE_NM, r = rng(2027), ds = 9, R0 = 8.2, deep = 84, len_ = .50 * P * P * deep / (Math.PI * R0 * R0), S = strings(r, Math.round(len_ / ds), ds, () => 40 + Math.floor(110 * r()), () => [P * r(), -deep * r(), P * r()], .55), n = S.X.length / 3, th = thick(77, R0), R = new Float32Array(n), kOf = [];
  S.first.forEach((a, k) => { for (let i = a; i < (S.first[k + 1] === undefined ? n : S.first[k + 1]); i++) { R[i] = th(k, (i - a) * ds); kOf.push(k); } });
  const n1 = noise3(31), top = (x, z) => { const a = x / P * TAU, b = z / P * TAU; return 26 * n1(Math.cos(a) * 1.5 + 3, Math.sin(a) * 1.5, Math.cos(b) * 1.5) + 14 * n1(Math.cos(b) * 2.6 + 3, Math.sin(b) * 2.6, Math.sin(a) * 2.6) + 13 * n1(Math.sin(b) * .9, Math.cos(a) * .9 + 9, Math.sin(a + b) * .8); };
  settle(S.X, S.first, R, { ds, cell: 27, period: P, tight: 1.10, times: 220, stiff: 1.58, shake: 5, seed: 8, hold(X, p) { const t = top(X[p], X[p + 2]) - R0; if (X[p + 1] > t) X[p + 1] = t; if (X[p + 1] < t - deep) X[p + 1] = t - deep; X[p + 1] += .3; } });
  return { X: S.X, R, k: kOf, n, P, ds };
});
const soften = (H, n) => { const w = v => (v + n) % n; for (const [a, b] of [[1, 0], [0, 1]]) { const U = Float32Array.from(H); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = .5 * U[y * n + x] + .25 * (U[w(y + b) * n + w(x + a)] + U[w(y - b) * n + w(x - a)]); } };
export function wovenTile(size) {
  const { X, R, k, n, P } = woven(), rz = rng(6), H = new Float32Array(size * size).fill(-90), s = size / P, wr = v => ((v % size) + size) % size;
  for (let i = 0; i + 1 < n; i++) {
    // (a strand is a string of spools, each a ball a little off the string's line, now to one side, now to the other, on a thinner core)
    const put = (x, y, z, q) => { const m = Math.ceil(q * s) + 1; for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const u = Math.floor(x) + a, v = Math.floor(z) + b, d = ((u + .5 - x) ** 2 + (v + .5 - z) ** 2) / (s * s); if (d >= q * q) continue; const h = y + Math.sqrt(q * q - d), o = wr(v) * size + wr(u); if (h > H[o]) H[o] = h; } };
    if (k[i] !== k[i + 1]) continue; const A = [0, 1, 2].map(e => X[3 * i + e]), B = [0, 1, 2].map(e => X[3 * i + 3 + e]), T = norm(sub(B, A)), [u0, v0] = onb(T), w = i * 2.3 + rz() * 1.4, off = R[i] * .40;
    for (let e = 0; e < 3; e++) { const p = mix3(A, B, e / 3); put(p[0] * s, p[1] - 1.5, p[2] * s, R[i] * .80); }
    const c = add(A, add(mul(u0, off * Math.cos(w)), mul(v0, off * Math.sin(w)))); put(c[0] * s, c[1], c[2] * s, R[i] * (.68 + .22 * rz()));
  }
  { const U = Float32Array.from(H), a = Math.round(size * .37), b = Math.round(size * .61); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x; H[i] = Math.max(U[i], Math.max(-70, U[wr(x + b) * size + wr(y + a)]) - 24); } }   // (its few holes show the same chain a layer lower)
  soften(H, size); soften(H, size);   // (no crease finer than two of its own pixels: it would glitter as you go by)
  // how open a place is: what stands over it round about
  const O = new Float32Array(size * size), D = []; for (let a = 0; a < 12; a++) for (const l of [7, 15, 28, 46]) D.push([Math.round(Math.cos(a / 12 * TAU) * l * s), Math.round(Math.sin(a / 12 * TAU) * l * s), l, a]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const h = H[y * size + x], T = new Float32Array(12); for (const [a, b, l, w] of D) { const e = (H[wr(y + b) * size + wr(x + a)] - h) / l; if (e > T[w]) T[w] = e; } let v = 0; for (const t of T) v += 1 - t / Math.sqrt(1 + t * t); O[y * size + x] = v / 12 * (.35 + .65 * smooth(-62, -8, h)); }
  const out = new Uint8Array(4 * size * size), at = (x, y) => H[wr(y) * size + wr(x)], g = s / 2; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let dx = (at(x + 1, y) - at(x - 1, y)) * g, dz = (at(x, y + 1) - at(x, y - 1)) * g; const l = Math.hypot(dx, dz), c = l > 1.6 ? 1.6 / l : 1, i = 4 * (y * size + x); dx *= c; dz *= c;
    out[i] = Math.round(127.5 - 127.5 * dx / 1.6); out[i + 1] = Math.round(127.5 - 127.5 * dz / 1.6); out[i + 2] = Math.round(255 * clamp(O[y * size + x])); out[i + 3] = Math.round(255 * clamp((H[y * size + x] + 90) / 100));
  }
  return { w: size, h: size, data: out };
}

// the same chain unrolled, for the real strands: u along it (a turn of the tile), v round it, one of ROWS strands in each band
export const ROWS = 12;
export function strandTile(size) {
  const r = rng(61), P = TILE_NM, H = new Float32Array(size * size), O = new Float32Array(size * size), hr = size / ROWS, R0 = 9.6, n = Math.round(P / 9), ds = P / n, th = noise3(62);
  for (let w = 0; w < ROWS; w++) { const B = Array.from({ length: n }, (_, i) => { const R = R0 * (1 + .22 * th(4 * Math.cos(i / n * TAU), 4 * Math.sin(i / n * TAU), w)); return [i * ds, i * 2.3 + r() * 1.4, R * .34, R * (.80 + .26 * r()), R]; });
    for (let y = Math.floor(w * hr); y < Math.floor((w + 1) * hr); y++) for (let x = 0; x < size; x++) { const s = (x + .5) / size * P, a = (y + .5 - w * hr) / hr * TAU; let v = 0; const c = Math.floor(s / ds); for (let e = -2; e < 4; e++) { const b = B[((c + e) % n + n) % n], d = s - (c + e) * ds, q = b[3] * b[3] - d * d; v = Math.max(v, b[4] * .58); if (q <= 0) continue; const m = q - (b[2] * Math.sin(a - b[1])) ** 2; if (m > 0) v = Math.max(v, b[2] * Math.cos(a - b[1]) + Math.sqrt(m)); } H[y * size + x] = v; } }
  const out = new Uint8Array(4 * size * size), band = y => Math.floor((y + .5) / hr), at = (x, y, w) => { let q = y; const a = Math.floor(w * hr), b = Math.floor((w + 1) * hr); if (q < a) q += b - a; if (q >= b) q -= b - a; return H[q * size + ((x + size) % size)]; }, g = size / P / 2, gv = hr / (TAU * R0) / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const w = band(y), dx = (at(x + 1, y, w) - at(x - 1, y, w)) * g, dz = (at(x, y + 1, w) - at(x, y - 1, w)) * gv; let m = 0; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4], [6, 5], [-6, 5], [6, -5], [-6, -5]]) m += at(x + a, y + b, w) / 8; const i = 4 * (y * size + x); out[i] = Math.round(127.5 - 127.5 * clamp(dx / 1.6, -1, 1)); out[i + 1] = Math.round(127.5 - 127.5 * clamp(dz / 1.6, -1, 1)); out[i + 2] = Math.round(255 * clamp(.62 + .16 * (H[y * size + x] - m))); out[i + 3] = 255; }
  return { w: size, h: size, data: out };
}

// ================================================================ the colours ==
const TONES = ['#8598d6', '#6f78cc', '#8a82cf', '#7690cf', '#7a7bc9', '#9489d0', '#7d8bc8', '#6a70c0'], OURS = '#dabfbc', NUCLEOLUS = '#a5747e';
export const toneOf = once(() => { const t = new Map(), P = []; for (let x = -7000; x < 700; x += 60) for (let z = -4200; z < 4200; z += 60) { if (Math.hypot(x + MID[0], z) > 3250) continue; const q = who(x, z); if (q.g < 90) P.push([q.i, q.j]); } const by = new Map(); for (const [a, b] of P) { for (const [p, q] of [[a, b], [b, a]]) { if (!by.has(p)) by.set(p, new Map()); by.get(p).set(q, (by.get(p).get(q) || 0) + 1); } }
  const ids = [...by.keys()].sort((a, b) => by.get(b).size - by.get(a).size); for (const i of ids) { if (CH[i].lit) { t.set(i, OURS); continue; } let best = null, m = 1 / 0; TONES.forEach((c, k) => { let s = ((i * 7 + k * 3) % 8) * .02; for (const [j, w] of by.get(i)) { const o = t.get(j); if (o) s += w * Math.exp(-dist(lin(o), lin(c)) * 9); } if (s < m) { m = s; best = c; } }); t.set(i, best); } for (const c of CH) if (!t.has(c.i)) t.set(c.i, TONES[c.i % 8]); return t; });
const tone = i => lin(toneOf().get(i));


// ================================================================ the bed as a mesh ==
// two rows of points joined, n and m of them, both from 0 to 1
function zip(idx, a, n, b, m) { let i = 0, j = 0; while (i < n - 1 || j < m - 1) { if (j >= m - 1 || (i < n - 1 && (i + 1) / (n - 1) <= (j + 1) / (m - 1))) { idx.push(a + i, a + i + 1, b + j); i++; } else { idx.push(a + i, b + j + 1, b + j); j++; } } }
// where the wall's inner face stands over a place in the plane's own ground (wav: how far the wall is from a true ball there)
const OVER = 190;   // (so far past the wall the bed goes on: the set draws that in under the wall)
export function bedMesh(F, wav, want) {
  const pos = [], idx = [], R = []; let r = 0; while (r < 7000) { R.push(r); r += clamp(.05 * r, 9, 22); } const rho = 3145 + OVER; let last = null;
  R.forEach((q, k) => {
    // the arc of this ring that lies in the nucleus: a from t0 round by the far side to 2 pi - t0
    let t0 = 0; if (q > rho - MID[0]) { const c = (rho * rho - MID[0] ** 2 - q * q) / (2 * MID[0] * q); if (c < -1) return; t0 = c >= 1 ? 0 : Math.acos(c); }
    const n = q ? Math.max(8, Math.ceil(q * (TAU - 2 * t0) / clamp(.05 * q, 9, 22))) + 1 : 1, o = pos.length / 3; for (let i = 0; i < n; i++) { const a = t0 + (TAU - 2 * t0) * (n > 1 ? (i + (t0 || !(k % 2) ? 0 : .5)) / (n - 1) : 0); pos.push(q * Math.cos(a), 0, q * Math.sin(a)); }
    if (last) { if (last[1] === 1) for (let i = 0; i + 1 < n; i++) idx.push(last[0], o + i, o + i + 1); else zip(idx, last[0], last[1], o, n); } last = [o, n];
  });
  const n = pos.length / 3; for (let i = 0; i < n; i++) pos[3 * i + 1] = ground(pos[3 * i], pos[3 * i + 2]);
  for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [idx[f], idx[f + 1], idx[f + 2]]; if ((pos[3 * b + 2] - pos[3 * a + 2]) * (pos[3 * c] - pos[3 * a]) - (pos[3 * b] - pos[3 * a]) * (pos[3 * c + 2] - pos[3 * a + 2]) < 0) { idx[f + 1] = c; idx[f + 2] = b; } }
  let m = F.weld(F.mesh(pos, idx), { angle: 180 }); console.log('  the bed', F.tris(m)); m = F.decimate(m, want, p => 1 + 2.2 * smooth(3000, 500, Math.hypot(p[0], p[2])), { paint: 0 });
  const k = F.count(m), uv = new Float32Array(2 * k), tan = new Float32Array(3 * k), cut = new Float32Array(2 * k); m.nrm = new Float32Array(3 * k);
  for (let i = 0; i < k; i++) {
    const x = m.pos[3 * i], z = m.pos[3 * i + 2], [a, b] = slope(x, z, 7), N = norm([-a, 1, -b]), w = ride(x, z); m.nrm.set(N, 3 * i); m.pos[3 * i + 1] = ground(x, z);
    const e = 46, [lx, lz] = lay(x, z), u = lx / TILE_NM + .09 * W1(x / e / 9, 2, z / e / 9), v = lz / TILE_NM + .09 * W2(x / e / 9, 2, z / e / 9); uv.set([.5 + u / LAPS, .5 + v / LAPS], 2 * i); tan.set(norm(mad([1, 0, 0], N, -N[0])), 3 * i);
    const X = [x + MID[0], MID[1] + 60, z], l = Math.hypot(X[0], X[2]) || 1, D = [X[0] / l * .78, .626, X[2] / l * .78]; cut.set([w * .1, wav(D) - 1], 2 * i);
  }
  Object.assign(m, { uv, tan, cut }); return m;
}
// the tile lies on the ground as a cloth: down a steep side it goes on by as much as the way down is longer than on the level
const STEEP = once(() => { const E = []; let e = 0; for (let g = 400; g >= 0; g -= 2) { const s = 240 * 1.6 * g / 2600 * Math.exp(-.8 * g * g / 2600) + 46 / 130 * Math.exp(-g / 130); e += 2 * (Math.hypot(1, s) - 1); E[g / 2] = e; } return E; });
function lay(x, z) {
  const f = (a, b) => { const q = who(a, b); return q.u < 0 ? -q.u : Math.min(q.g, q.u); }, g = f(x, z), a = f(x + 6, z) - f(x - 6, z), b = f(x, z + 6) - f(x, z - 6), l = Math.hypot(a, b) || 1, e = STEEP()[Math.min(200, Math.floor(Math.max(0, g) / 2))] * ride(x, z);
  const r = Math.hypot(x, z) || 1, h = 150 * smooth(edge(x, z) - 60, edge(x, z) + HOLLOW.wide, r) * (1 - .6 * smooth(600, 2000, r)); return [x - a / l * e + x / r * h, z - b / l * e + z / r * h];
}
// how the bed is coloured: by chromosome, darker and bluer down in the gaps and between the domains
const INDIGO = lin('#231c44');
export function colourAt(x, y, z, part) {
  const q = who(x, z), w = ride(x, z), up = smooth(-190, -10, y - (w < 1 ? mix(HOLLOW.floor + 110, 0, w) : 0)), k = 1 + .16 * W3(x / 420, 3, z / 420) + .10 * W4(x / 130, 3, z / 130);
  let c = q.u < 0 && !part ? mix3(lin(NUCLEOLUS), lin('#7d4560'), .5 + .5 * W4(x / 170, 2, z / 170)) : tone(q.i); if (CH[q.i].lit) c = mix3(c, lin('#c3a9d0'), .45 * smooth(-.1, .7, W2(x / 380, 6, z / 380)));
  return { col: mix3(mix3(INDIGO, c, .42 * (w < 1 ? 1 : smooth(-225, -130, y))), c, up).map(v => v * k), up, q };
}

// ================================================================ the strands near the way down ==
// spline through a string's beads
const spline = P => { const n = P.length, at = i => P[clamp(i, 0, n - 1)]; return t => { const i = Math.min(n - 2, Math.floor(t)), u = t - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), w = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6]; return [0, 1, 2].map(k => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]); }; };
// strings as round strands: L [{ P: places, R: radii }], step: beads a ring, sides(p): corners a ring
export function strands(L, { step, sides, rough = 0 }) {
  const pos = [], nrm = [], from = [], uv = [], tan = [], pig = [], idx = [], nR = noise3(91);
  L.forEach((s, id) => {
    const n = s.P.length - 1; if (n < 2) return; const S = spline(s.P), rows = Math.max(2, Math.round(n / step(s.P[n >> 1]))); let u0 = null, prev = null, way = 0, was = null;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows * n, p = S(t), T = norm(sub(S(Math.min(n, t + .15)), S(Math.max(0, t - .15)))), i = Math.min(n - 1, Math.floor(t)), end = Math.min(j, rows - j) / rows * n * s.ds, r0 = mix(s.R[i], s.R[i + 1], t - i), R = r0 * Math.sqrt(1 - (1 - clamp((end + 1.5) / r0)) ** 2);
      u0 = u0 || onb(T)[0]; u0 = norm(mad(u0, T, -dot(u0, T))); const v0 = cross(T, u0), k = sides(p), o = pos.length / 3; if (was) way += dist(p, was); was = p;
      for (let i = 0; i <= k; i++) { const a = (i % k) / k * TAU, d = add(mul(u0, Math.cos(a)), mul(v0, Math.sin(a))), q = mad(p, d, R), e = rough ? 1 + rough * nR(q[0] / 9, q[1] / 9, q[2] / 9) : 1; pos.push(...mad(p, d, R * e)); nrm.push(...norm(mad(d, T, (j === 0 ? -1 : j === rows ? 1 : 0) * 1.2))); from.push(...p); uv.push((way / TILE_NM + (id * .37) % 1) / LAPS, (id % ROWS + i / k) / ROWS / LAPS); tan.push(...T); pig.push(id); }
      if (prev) { const [b, m] = prev; let i = 0, q = 0; while (i < m || q < k) { if (q >= k || (i < m && (i + 1) / m <= (q + 1) / k)) { idx.push(b + i, b + i + 1, o + q); i++; } else { idx.push(b + i, o + q + 1, o + q); q++; } } } prev = [o, k];
    }
  });
  return { pos, nrm, from, uv, tan, pig, idx };
}
const NEAR = 860, AT = 90;   // (how far out there are real strands; the height of the plane they are laid at)
export const yarn = once(() => {
  const r = rng(404), ds = 9, R0 = 9.6, floor = (x, z) => ground(x, z) + AT * ride(x, z), inside = (x, y, z) => Math.hypot(x + MID[0], y + MID[1], z) < RIN - 14;
  const start = () => { for (;;) { const a = r() * TAU, q = 170 + (NEAR + 40 - 170) * Math.sqrt(r()), x = q * Math.cos(a), z = q * Math.sin(a), y = floor(x, z) + 4 - 8 * r(); if (inside(x, y, z)) return [x, y, z]; } };
  let area = 0; for (let x = -NEAR; x < NEAR; x += 20) for (let z = -NEAR; z < NEAR; z += 20) { const q = Math.hypot(x, z); if (q > NEAR || q < 170) continue; const y = floor(x, z); if (inside(x, y, z)) { const [a, b] = slope(x, z, 8); area += 400 * Math.min(2.6, Math.hypot(1, a, b)); } }
  const total = Math.round(.36 * area / (2 * R0) / ds), S = strings(r, total, ds, () => 34 + Math.floor(70 * r()), start, .72), n = S.X.length / 3, th = thick(78, R0), R = new Float32Array(n), of = new Int32Array(n);
  S.first.forEach((a, k) => { for (let i = a; i < (S.first[k + 1] === undefined ? n : S.first[k + 1]); i++) { R[i] = th(k, (i - a) * ds); of[i] = k; } }); console.log('  strands:', n, 'beads,', (n * ds / 1000).toFixed(0), 'um,', S.first.length, 'strings');
  settle(S.X, S.first, R, { ds, cell: 27, times: 240, stiff: 1.72, shake: 4, seed: 9, hold(X, p) {
    const x = X[p], y = X[p + 1], z = X[p + 2], w = floor(x, z), gx = (floor(x + 6, z) - w) / 6, gz = (floor(x, z + 6) - w) / 6, l = Math.hypot(gx, 1, gz), d = (y - w) / l; const t = Math.min(9, (AT * ride(x, z) - 15 - w) / l); let m = 0; if (d > t) m = t - d; else if (d < -3) m = -3 - d; if (m) { X[p] -= gx / l * m; X[p + 1] += m / l; X[p + 2] -= gz / l * m; }
    const q = Math.hypot(X[p], X[p + 2]); if (q > NEAR) { X[p] *= NEAR / q; X[p + 2] *= NEAR / q; } const L = Math.hypot(X[p] + MID[0], X[p + 1] + MID[1], X[p + 2]), a = RIN - 14; if (L > a) for (let k = 0; k < 3; k++) X[p + k] = (X[p + k] + MID[k]) * a / L - MID[k];
  } });
  const L = S.first.map((a, k) => { const b = S.first[k + 1] === undefined ? n : S.first[k + 1], P = [], q = []; for (let i = a; i < b; i++) { P.push([S.X[3 * i], S.X[3 * i + 1], S.X[3 * i + 2]]); q.push(R[i]); } return { P, R: q, ds }; });
  return { L, floor };
});
// the DNA's own strings (data/dna.bin, chromatin.js draws them): the spools one after the other, a new string where the way is broken
export function dnaPath() {
  const c = read(fs.readFileSync(path.join(HERE, '../../data/dna.bin'))).crowds['dna.spools'], P = c.pos, th = thick(79, 8.0), L = []; let S = null, was = null;
  for (let i = 0; i < c.n; i++) { const p = [P[4 * i], P[4 * i + 1], P[4 * i + 2]]; if (!was || dist(p, was) > 45) L.push(S = []); S.push(p); was = p; }
  return L.filter(s => s.length > 2).map((s, k) => { const Q = [], R = []; s.forEach((p, i) => { if (i) { const o = s[i - 1]; Q.push(mix3(o, p, .5)); R.push(th(k, 25 * i - 12) * .84); } Q.push(p); R.push(Math.max(7.2, th(k, 25 * i))); }); return { P: Q, R, ds: 12.5 }; });
}
// only what can be seen from above: a triangle stays where from some way of looking down it faces you and nothing stands before it
export function topOnly(F, m, bvh, { reach = 300, low = 13, rays = 26, off = 1.2 } = {}) {
  const D = []; for (let k = 0; k < rays; k++) { const y = mix(Math.sin(low * Math.PI / 180), .98, (k + .5) / rays), a = k * 2.399963, s = Math.sqrt(1 - y * y); D.push([s * Math.cos(a), y, s * Math.sin(a)]); }
  const I = []; for (let f = 0; f < m.idx.length; f += 3) { const v = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), N = norm(cross(sub(v[1], v[0]), sub(v[2], v[0]))), c = mul(add(add(v[0], v[1]), v[2]), 1 / 3), P = [c, mix3(c, v[0], .7), mix3(c, v[1], .7), mix3(c, v[2], .7)]; if (D.some(d => dot(d, N) > .06 && P.some(p => bvh.ray(p[0] + N[0] * off, p[1] + N[1] * off, p[2] + N[2] * off, d[0], d[1], d[2], reach, true) >= reach))) I.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); }
  return F.picked(m, Uint32Array.from(I));
}
// what lies under the ground is not drawn: triangles with all three corners below it (lift: how far over it counts as below)
export function overGround(F, m, floor, lift = 0) { const T = m.idx, J = [], P = m.pos, un = i => P[3 * i + 1] < floor(P[3 * i], P[3 * i + 2]) + lift; for (let f = 0; f < T.length; f += 3) if (!(un(T[f]) && un(T[f + 1]) && un(T[f + 2]))) J.push(T[f], T[f + 1], T[f + 2]); return F.picked(m, Uint32Array.from(J)); }
export { CH, slope, strings, thick, tone, TONES, OURS, NUCLEOLUS, edge, spline, NEAR, AT };
