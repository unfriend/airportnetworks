// The nucleus (scene S8): its envelope of two membranes with the pores through it, and the 46 chromosomes in it, each a cloud
// of its own, folded out of one lumpy fibre. node tools/forms/run.mjs packages/dive3/src/models/nucleus.mjs
// A model unit is the nucleus's radius, 4 micrometres; the origin is the focus (PL.nuc: 0.95 of the radius out, at the skin).
// Real: the envelope's two membranes, about 7 nm each, 40 nm apart, one skin that turns over at every pore; the pore of living
// cells, 105 nm wide at the membrane with a channel of 57 nm, 37 nm tall outside and 29 inside (Schuller and others 2021), three
// rings of eight (Mosalaganti and others 2022), eight threads outside and a basket of eight inside; some 3,000 pores, one every
// 0.28 micrometres; domains 200 to 300 nm wide in chains, with channels between (Miron and others 2020). Whose territory
// lies where: PL.nuc.terr (tendencies). Illustrative: a rope for a chromosome, every fold of it, which pore stands by the focus.
// Nothing in here but the envelope is ever cut. Each vertex of a fibre, a pore or a bead knows the middle of the part it belongs
// to (from) and how thick that is (cut[0]); as the plane comes down on it the set's shader draws it in and tucks it under
// (sets/nucleus.js), so the clouds are always whole and round on top. The envelope's own `from` is the pore its cut belongs to.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PL } from '../sets/places.js';
import { quatRandom, quatRot, TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, bell, lin, rng, noise3, fbm, smin, onb, quatBasis } from '../../../../tools/forms/math.mjs';
import { read } from '../../../../tools/forms/pack.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const UM = 4, NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, YAW = -121.6 * Math.PI / 180;   // (the page's fixed turn of the DNA, dnaYaw() in sets/chromatin.js)
// how far out the wall stands in a direction (a unit vector from the nucleus's middle), 1 the ball: low soft waves of 1.5 to 2 %,
// and none within a fifth of a turn of the way down, where the set's own sum of the wall takes it for a true ball
export const wav = (() => { const n = noise3(151), pole = norm(FN); return d => 1 + 0.034 * (n(d[0] * 1.5 + 4, d[1] * 1.5, d[2] * 1.5) + 0.35 * n(d[0] * 3.4, d[1] * 3.4 + 2, d[2] * 3.4)) * smooth(0.30, 0.75, dist(d, pole)); })();
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
const S16 = Math.SQRT1_2;
// parts (kind.x)
export const PART = { rope: 0, outer: 1, inner: 2, pore: 3, ribo: 4, dot: 5, lid: 6, lump: 7 };
// the plane's height over the focus at Z (model units), and the Z it stands at h
const planeAt = Z => Math.min(0.4 * 10 ** Z / 2, 2.27e-6) / 4e-6;

// ================================================================ the chromosomes ==
// the tangle of spools that is found inside number 4 (data/dna.bin, model units from the focus), as it stands round you or, on
// a page, turned
const spools = yaw => { const c = read(fs.readFileSync(path.join(HERE, '../../data/dna.bin'))).crowds['dna.spools'], P = c.pos || c.arrays.iPos, a = Math.cos(yaw), b = Math.sin(yaw), out = []; for (let i = 0; i < c.n; i++) { const x = P[4 * i], y = P[4 * i + 1], z = P[4 * i + 2]; out.push([(x * a + z * b) * NM, y * NM, (z * a - x * b) * NM]); } return out; };
// number 4's own way through them: a string of beads drawn to the spools (each spool pulls the bead nearest it), stiff
function way4(yaw, R, B) {
  const Q = spools(yaw), r = rng(7), n = 17; let P = Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * 2 - 1; return [0.055 * t, -0.022 + 0.012 * Math.sin(5 * t), 0.02 * Math.sin(7 * t + 1)]; });
  for (let it = 0; it < 900; it++) {
    const s = P.map(() => [0, 0, 0]), k = P.map(() => 0); for (const q of Q) { let b = 0, d = 9; P.forEach((p, i) => { const e = dist(p, q); if (e < d) { d = e; b = i; } }); const w = 1 + 6 * smooth(R * 0.7, R * 1.2, d); s[b] = mad(s[b], q, w); k[b] += w; }
    P = P.map((p, i) => (k[i] ? add(p, mul(sub(mul(s[i], 1 / k[i]), p), 0.10)) : p));
    for (let e = 0; e < 4; e++) {
      for (let i = 0; i + 1 < n; i++) { const d = sub(P[i + 1], P[i]), l = len(d), f = (l - B) / l * 0.5 * 0.8; P[i] = mad(P[i], d, f); P[i + 1] = mad(P[i + 1], d, -f); }
      for (let i = 0; i + 2 < n; i++) { const d = sub(P[i + 2], P[i]), l = len(d) || 1e-9; if (l < 1.8 * B) { const f = (l - 1.8 * B) / l * 0.4; P[i] = mad(P[i], d, f); P[i + 2] = mad(P[i + 2], d, -f); } }
      for (let i = 0; i < n; i++) for (let j = i + 3; j < n; j++) { const d = sub(P[j], P[i]), l = len(d) || 1e-9, m = 1.75 * R; if (l < m) { const f = (l - m) / l * 0.4; P[i] = mad(P[i], d, f); P[j] = mad(P[j], d, -f); } }
    }
  }
  return { P, Q };
}
// all 46 at once: beads on strings that keep their distance along and across, off each other's territories, inside the envelope
// and off the two nucleoli; every third string is drawn out to the envelope and lies along it. own: the page's number 4 stands
// among the others as they are
const GAP = 0.020, FILL = 0.60;
export const chains = once(() => {
  const { CH, NUCL } = PL.nuc.terr, r = rng(46), C = CH.map((c, i) => {
    const R = c.lit ? 0.0275 : c.r < 0.17 ? 0.029 : 0.031 + 0.004 * r(), B = 0.8 * R, a = 0.86 * c.r, N = Math.round(FILL * 4 / 3 * a ** 3 / (R * R * B)), p = sub(c.p, FN), L = len(c.p), wall = !c.lit && L > 0.5 && (i % 3 === 0 || L > 0.78);
    // (its room: longer one way than another, never a ball; number 4's nearly one)
    const q = quatRandom(r), e = c.lit ? [1.06, 0.97, 0.97] : [1.34, 0.94, 0.80].map(v => v * (0.93 + 0.14 * r())), X = [0, 1, 2].map(k => quatRot(q, [+(k === 0), +(k === 1), +(k === 2)]));
    const room = x => Math.hypot(dot(x, X[0]) / e[0], dot(x, X[1]) / e[1], dot(x, X[2]) / e[2]);
    return { room, i, name: c.name, copy: c.copy, lit: !!c.lit, four: c.name === '4', c: p, a, R, B, N, wall, P: [], hold: null };
  });
  const grow = (c, start, dir, n) => { const out = []; let p = start, d = dir; for (let k = 0; k < n; k++) { d = norm(add(mul(d, 0.7), [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1])); const o = sub(p, c.c); if (c.room(o) > c.a * 0.8) d = norm(mad(d, norm(o), -1.2)); p = mad(p, d, c.B); out.push(p); } return out; };
  const seed4 = (c, yaw) => { const w = way4(yaw, c.R, c.B), a = w.P.slice().reverse(), n = Math.round((c.N - w.P.length) / 2), e0 = norm(sub(a[a.length - 1], a[a.length - 2])), e1 = norm(sub(w.P[w.P.length - 1], w.P[w.P.length - 2])); const back = grow(c, w.P[0], e0, n).reverse(), on = grow(c, w.P[w.P.length - 1], e1, n); c.P = [...back, ...w.P, ...on]; c.hold = [back.length, back.length + w.P.length]; c.spools = w.Q; };
  for (const c of C) if (c.lit) seed4(c, 0); else { const u = norm([r() - 0.5, r() - 0.5, r() - 0.5]); c.P = grow(c, mad(c.c, u, 0.4 * c.a), norm([r() - 0.5, r() - 0.5, r() - 0.5]), c.N); }
  const relax = (list, still, times) => {
    const X = [], of = [], k0 = []; for (const c of [...list, ...still]) { k0.push(X.length); c.P.forEach((p, i) => { X.push(p.slice()); of.push([c, i]); }); }
    const nm = list.reduce((s, c) => s + c.P.length, 0), cell = 0.125, key = (a, b, d) => a * 73856093 ^ b * 19349663 ^ d * 83492791;
    for (let it = 0; it < times; it++) {
      const hot = it < times * 0.6, H = new Map(); X.forEach((p, i) => { const k = key(Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell)), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); });
      for (let i = 0; i < nm; i++) {
        const [c, ci] = of[i], p = X[i], g = p.map(v => Math.floor(v / cell));
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const j of H.get(key(g[0] + a, g[1] + b, g[2] + d)) || []) {
          if (j === i || (j < nm && j < i)) continue; const [e, ej] = of[j]; if (e === c && Math.abs(ci - ej) < 4) continue;
          const q = X[j], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], m = e === c ? 2.0 * c.R : c.R + e.R + GAP * (hot ? 1.1 : 1), l2 = x * x + y * y + z * z; if (l2 >= m * m) continue;
          const l = Math.sqrt(l2) || 1e-6, f = (l - m) / l * (j < nm ? 0.42 : 0.84); p[0] += x * f; p[1] += y * f; p[2] += z * f; if (j < nm) { q[0] -= x * f; q[1] -= y * f; q[2] -= z * f; }
        }
      }
      list.forEach((c, q) => {
        const o = k0[q], n = c.P.length, B = c.B; for (let i = 0; i < n; i++) {
          const p = X[o + i], h = c.hold && i >= c.hold[0] && i < c.hold[1]; if (hot && !h) for (let k = 0; k < 3; k++) p[k] += (r() - 0.5) * 0.007;
          if (h) { const w = c.P[i]; for (let k = 0; k < 3; k++) p[k] += (w[k] - p[k]) * 0.6; }
          const x = sub(p, c.c), l = c.room(x); if (!h && l > c.a) for (let k = 0; k < 3; k++) p[k] -= x[k] * (1 - c.a / l) * 0.06;
          const X0 = add(p, FN), L = len(X0), far = 0.990 * wav(norm(X0)) - 0.62 * c.R; if (c.wall && L > 0.5 && hot) { const f = 0.022 * smooth(0.45, 0.8, L); for (let k = 0; k < 3; k++) p[k] += X0[k] / L * f; } if (L > far) for (let k = 0; k < 3; k++) p[k] -= X0[k] * (1 - far / L);
          for (const u of NUCL) { const y = sub(X0, u.c), e = len(y), m = u.r + c.R + 0.022; if (e < m) for (let k = 0; k < 3; k++) p[k] += y[k] * (m / e - 1); }
        }
        for (let e = 0; e < 3; e++) { for (let i = 0; i + 1 < n; i++) { const a = X[o + i], b = X[o + i + 1], d = sub(b, a), l = len(d) || 1e-6, f = (l - B) / l * 0.5; for (let k = 0; k < 3; k++) { a[k] += d[k] * f; b[k] -= d[k] * f; } } for (let i = 0; i + 2 < n; i++) { const a = X[o + i], b = X[o + i + 2], d = sub(b, a), l = len(d) || 1e-6, m = 1.84 * B; if (l < m) { const f = (l - m) / l * 0.45; for (let k = 0; k < 3; k++) { a[k] += d[k] * f; b[k] -= d[k] * f; } } } }
      });
    }
    list.forEach((c, q) => { c.P = c.P.map((_, i) => X[k0[q] + i]); });
  };
  relax(C, [], 420);
  const four = C.find(c => c.lit), page = { ...four, P: null, hold: null, page: true }; seed4(page, YAW); relax([page], C.filter(c => !c.lit), 320);
  return { C, four, page };
});

// how wide (px, seen from round you) a thing of `size` at p (from the focus) is at its widest while it can be seen: before the
// plane has passed it and before the haze shuts (8 to 14 units off)
const SEAT = [0, 0.7 / 0.36, 1.2 / 0.36], SEATL = Math.hypot(...SEAT);
export function widest(p, size, z0 = -4.6, z1 = -7.4) { let best = 0; for (let Z = z0; Z > z1; Z -= 0.05) { const u = 10 ** Z / 2 / 4e-6; if (p[1] - size / 2 > planeAt(Z) || len(p) / u > 11) continue; best = Math.max(best, (1 - 0.72 * smooth(0.08, 0.30, planeAt(Z) - p[1])) * size / u * 370 * SEATL / Math.max(0.6, dist(mul(p, 1 / u), SEAT))); } return best; }

// ---- a fibre as a skin: rings along its string, each with as many corners as its size on the screen asks for ----
const spline = P => { const n = P.length, at = i => P[clamp(i, 0, n - 1)]; return t => { const i = Math.min(n - 2, Math.floor(t)), u = t - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), w = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6]; return [0, 1, 2].map(k => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]); }; };
// two rings of n and m corners joined, both beginning at angle 0
function zip(idx, a, n, b, m) { let i = 0, j = 0; while (i < n || j < m) { if (j >= m || (i < n && (i + 1) / n <= (j + 1) / m)) { idx.push(a + i, a + i + 1, b + j); i++; } else { idx.push(a + i, b + j + 1, b + j); j++; } } }
// (its own way about: u along it, v round it, both in turns of the tile, ROUND long, over LAPS: a place is kept as 0 to 1)
export const ROUND = 0.19, LAPS = 64;
// a chain of domains: bellies of uneven size with necks between them, each puffed up out of softer heaps. The rings follow the domains (a
// neck and a belly always have theirs). Normals from the form itself, so a coarse piece is shaded round too
const PHASE = { 3: [0, 0.30, 0.70], 4: [0, 0.20, 0.5, 0.80], 5: [0, 0.16, 0.38, 0.62, 0.84], 6: [0, 0.12, 0.29, 0.5, 0.71, 0.88], 8: [0, 0.075, 0.18, 0.33, 0.5, 0.67, 0.82, 0.925], 11: [0, 0.05, 0.12, 0.21, 0.32, 0.44, 0.56, 0.68, 0.79, 0.88, 0.95] };
export function fibre(c, seed, how = () => 1) {
  const S = spline(c.P), N = c.P.length - 1, n3 = noise3(seed), R0 = c.R, pos = [], nrm = [], from = [], cut = [], pig = [], uv = [], tan = [], idx = [], ends = [], neck = [], F1 = 0.50 / R0, F2 = 1.25 / R0;
  const L = N * c.B, r = rng(seed * 13 + 5), wave = []; { let s = 0; while (s < L + 0.3) { const w = (c.lit ? 1.8 + 1.5 * r() : 2.0 + 1.9 * r()) * R0; wave.push([s, w, 0.94 + 0.34 * r(), 0.50 + 0.22 * r()]); s += w; } }
  // (its thickness: round in the neck too, no crease a coarse ring would miss)
  const thick = s => { let i = 0; while (i < wave.length - 2 && wave[i + 1][0] <= s) i++; const [a, w, g, k] = wave[i], k1 = wave[i + 1][3], u = clamp((s - a) / w); return R0 * mix(mix(k, k1, u), g, (0.5 - 0.5 * Math.cos(TAU * u)) ** 0.55); };
  const flat = p => { const X = add(p, FN), l = len(X); return c.wall ? 0.40 * smooth(0.90, 0.955, l / wav(norm(X))) : 0; };   // (a mat on the wall)
  const line = t => { const e = 0.03, a = Math.max(0, t - e), b = Math.min(N, t + e); return [S(t), norm(sub(S(b), S(a)))]; };
  const surf = (p, T, d, s, big) => {
    let R = thick(s); const n = F1, q = mad(p, d, R), a = big > 0 ? Math.abs(n3(q[0] * F1 * 1.7 + 5, q[1] * F1 * 1.7, q[2] * F1 * 1.7)) : 0, b = big > 1 ? Math.abs(n3(q[0] * F2, q[1] * F2 + 3, q[2] * F2)) : 0;
    R *= 1 + 0.24 * n3(q[0] * n, q[1] * n + 8, q[2] * n) + (big > 0 ? 0.28 * (Math.sqrt(a * a + 0.02) - 0.42) : 0) + (big > 1 ? 0.15 * (Math.sqrt(b * b + 0.02) - 0.4) : 0);
    const w = c.wall ? flat(p) : 0; let o = mul(d, R); if (w > 0) { const X = norm(add(p, FN)), k = dot(o, X); o = add(mul(mad(o, X, -k), 1 + 0.55 * w), mul(X, k * (1 - w))); } return add(p, o);
  };
  let u0 = null; const cap = R0 / c.B, rowsAt = [0.015, 0.10, 0.28, 0.6].map(k => k * cap); for (const [a, w] of wave) { const m = widest(S(clamp((a + w / 2) / c.B, 0, N)), 2 * R0) * how(S(clamp((a + w / 2) / c.B, 0, N))) ** 2, k = m > 520 ? 11 : m > 250 ? 8 : m > 140 ? 6 : m > 80 ? 5 : m > 46 ? 4 : 3; for (const u of PHASE[k]) { const t = (a + u * w) / c.B; if (t > cap && t < N - cap) rowsAt.push(t); } } for (const k of [1, 0.6, 0.28, 0.10, 0.015]) rowsAt.push(N - k * cap);
  const rows = rowsAt.map(t => {
    const [p, T] = line(t); u0 = u0 || onb(T)[0]; u0 = norm(mad(u0, T, -dot(u0, T))); const v0 = cross(T, u0), s = t * c.B, end = Math.min(s, L - s), px = widest(p, 2 * R0), fine = how(p), close = Math.sqrt(1 - (1 - clamp(end / R0)) ** 2);
    const n = clamp(Math.round(1.02 * Math.sqrt(px) * fine * (px > 120 ? 1.25 : 1) * Math.sqrt(thick(s) / R0)), px < 26 ? 5 : 6, 34), o = pos.length / 3, e = clamp(4 / n, 0.12, 0.5), es = 0.10 * R0, big = (px > 34) + (px > 110); let most = 0; const ring = [];
    const [pa, Ta] = line(Math.max(0, t - es / c.B)), [pb, Tb] = line(Math.min(N, t + es / c.B)), dir = (T, a) => { const u = norm(mad(u0, T, -dot(u0, T))), v = cross(T, u); return add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); };
    for (let i = 0; i <= n; i++) {
      const a = (i % n) / n * TAU, d = dir(T, a), q = surf(p, T, d, s, big), along = sub(surf(pb, Tb, dir(Tb, a), s + es, big), surf(pa, Ta, dir(Ta, a), s - es, big)), round = sub(surf(p, T, dir(T, a + e), s, big), surf(p, T, dir(T, a - e), s, big));
      let m = norm(cross(round, along)); if (dot(m, d) < 0) m = mul(m, -1); if (close < 1) { const x = s < L / 2 ? -1 : 1; m = norm(add(mul(m, close), mul(T, x * Math.sqrt(1 - close * close)))); }
      ring.push(mad(p, sub(q, p), close)); nrm.push(...m); most = Math.max(most, dist(q, p)); uv.push(s / ROUND / LAPS, i / n / LAPS); tan.push(...T); from.push(...p); pig.push(s); ends.push(clamp(end / R0)); neck.push(thick(s) / R0);
    }
    for (const q of ring) { pos.push(...q); cut.push(0, 0.4 * T[1] * T[1]); }   // (a ring knows how upright its rope stands)
    return [o, n, s, most];
  });
  // (how thick it is to the plane: not ring by ring, which would draw a neck up into a point, but evened out along a belly's length)
  const wide = rows.map(a => Math.max(...rows.filter(b => Math.abs(a[2] - b[2]) < 1.3 * R0).map(b => b[3]))), even = rows.map(a => { let w = 0, v = 0; rows.forEach((b, j) => { const k = Math.exp(-(((a[2] - b[2]) / R0) ** 2)); w += k; v += k * wide[j]; }); return v / w; });
  rows.forEach((a, j) => { for (let i = 0; i <= a[1]; i++) cut[2 * (a[0] + i)] = even[j]; });
  for (let j = 1; j < rows.length; j++) zip(idx, rows[j - 1][0], rows[j - 1][1], rows[j][0], rows[j][1]);
  return { pos, nrm, from, cut, pig, uv, tan, idx, rows, ends, neck };
}
// meshes of the kit, with `from` and `cut` kept (fromN: nothing here asks for it, so it is one same direction and weighs nothing)
export function solid(F, q, part) { const m = F.mesh(q.pos, q.idx, { from: q.from, fromN: q.nrm.map((_, i) => (i % 3 === 1 ? 1 : 0)), cut: q.cut, pig: q.pig, uv: q.uv, tan: q.tan }); m.ends = q.ends; m.neck = q.neck; m.nrm = Float32Array.from(q.nrm); for (let i = 0; i < F.count(m); i++) m.kind[4 * i] = part; return m; }
// the triangles face out? (the first ring's corners run round the way on: turned over where not)
const outward = (F, m) => { let s = 0; for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), N = cross(sub(b, a), sub(c, a)), o = sub(mul(add(add(a, b), c), 1 / 3), F.at(m.from, m.idx[f])); s += dot(N, o); } if (s < 0) for (let f = 0; f < m.idx.length; f += 3) { const t = m.idx[f + 1]; m.idx[f + 1] = m.idx[f + 2]; m.idx[f + 2] = t; } return m; };

// ---- how much sky a place sees when the plane has just come down to it: what stands over it by then is gone ----
export function sky(F, m, bvh, { reach, rays = 48, over = 0.03, floor = 0 } = {}) {
  const n = F.count(m), r = rng(3), G = TAU * 0.6180339887; for (let i = 0; i < n; i++) {
    const p = F.at(m.pos, i), N = F.at(m.nrm, i), [a, b] = onb(N), w = r() * TAU; let occ = 0, top = Math.max(p[1], m.from ? m.from[3 * i + 1] : -9) + over;
    for (let k = 0; k < rays; k++) { const q = Math.sqrt((k + 0.5) / rays), t = k * G + w, z = Math.sqrt(1 - q * q), x = q * Math.cos(t), y = q * Math.sin(t), d = [0, 1, 2].map(e => a[e] * x + b[e] * y + N[e] * z), h = bvh.ray(p[0] + N[0] * 4e-4, p[1] + N[1] * 4e-4, p[2] + N[2] * 4e-4, d[0], d[1], d[2], reach, false); if (h < reach && p[1] + d[1] * h < top) { const f = h / reach; occ += 1 - f * f; } }
    m.ao[i] = Math.max(floor, 1 - occ / rays);
  }
  F.smoothed(m, [m.ao], 1); for (let i = 0; i < n; i++) m.sun[i] = 0.12 + 0.88 * smooth(0.18, 0.80, m.ao[i]);   // (the key light reaches down between two ropes no better than the sky does)
  return m;
}
// ---- what can ever be seen: every patch of 32 triangles looked at from your eyes as the fall goes by, round you (your head may
// lean) and on a page (its camera turns: diveAz in sets/dive.js); what never shows is left out. bvh: what stands in the way (what the
// plane is about to take away does not)
export const DEEP = 0.50;   // (so far under the plane nothing is drawn: the set)
const eyes = Z => { const a = -8 * (7.3 - Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180), h = 3.5 * Math.sin(55 * Math.PI / 180); return [[0, 1.94, 3.33], [1.0, 2.2, 3.0], [-1.0, 1.7, 3.6], [0, 2.7, 2.4], [c * Math.sin(a), h, c * Math.cos(a)], [c * Math.sin(a + 0.35), h * 1.05, c * Math.cos(a + 0.35)], [c * Math.sin(a - 0.35), h * 0.92, c * Math.cos(a - 0.35)]]; };
export function seen(F, m, bvh, { z0 = -4.7, z1 = -7.4, step = 0.09, back = false, deep = DEEP, keep = () => false, veil = 0.035 } = {}) {
  const q = F.clusters(m), T = q.idx, out = []; let all = 0; for (let s = 0; s < T.length; s += 96) {
    const e = Math.min(T.length, s + 96), P = []; for (let f = s; f < e; f += 3) if (((f - s) / 3) % 3 === 0) { const i = T[f + (((f - s) / 3) % 3)], R = q.cut ? q.cut[2 * i] : 0; P.push([F.at(q.pos, i), F.at(q.nrm, i), R, R ? q.from[3 * i + 1] : q.pos[3 * i + 1]]); } all++;
    let on = P.some(([p]) => keep(p)) || q.kind[4 * T[s]] === PART.lump; for (let Z = z0; Z > z1 && !on; Z -= step) { const h = planeAt(Z), u = 10 ** Z / 2 / 4e-6; for (const [p, N, R, cy] of P) { if (cy - R > h || cy < h - deep || len(p) / u > 14.5) continue; for (const E of eyes(Z)) { const o = mul(E, u), d = sub(o, p), l = len(d), t = R ? 0.9 * (1 - clamp((h - cy) / R * 0.5 + 0.5)) : 0, a = dot(N, d) / l + t; if (a < (back ? -2 : -0.25)) continue; const x = mul(d, 1 / l), g = Math.min(l, (h - (R ? veil : 0) - p[1]) / (x[1] || 1e-9)); if (g <= 0.008 || !(bvh.ray(p[0] + N[0] * 1e-3, p[1] + N[1] * 1e-3, p[2] + N[2] * 1e-3, x[0], x[1], x[2], g - 6e-3, true) < g - 7e-3)) { on = true; break; } } if (on) break; } }
    if (on) out.push([s, e]);
  }
  const I = []; for (const [s, e] of out) for (let i = s; i < e; i++) I.push(T[i]); console.log(`  seen: ${out.length} of ${all} patches`); return F.picked(q, Uint32Array.from(I));
}
// the patches of 32 stored from the top down, so the set draws one run of them: from the first the plane has not passed to the
// last that is not in the dark yet
export const topDown = (F, m) => F.clusters(m, (p, n, i) => (m.cut && m.cut[2 * i] > 0 ? m.cut[2 * i] - m.from[3 * i + 1] : -p[1]));

// ---- the colours: one lightness, muted, no two neighbours alike; number 4 gold, its other copy a dimmer gold ----
const TONES = ['#7d92c4', '#9a7ab0', '#6b98b0', '#b57c90', '#9aa3bd', '#8577c0', '#a98cba', '#7ba49c', '#6f7fae', '#b092a6'], WARM = ['#b9a58c', '#a58474'];
export const toneOf = once(() => { const { C, four } = chains(), t = new Map(), near4 = C.filter(c => !c.lit).sort((a, b) => dist(a.c, four.c) - dist(b.c, four.c)).slice(0, 12); for (const c of C) { if (c.four) { t.set(c.i, c.lit ? '#ffae48' : '#8a7656'); continue; } const by = C.filter(e => t.has(e.i)).map(e => [dist(e.c, c.c) - e.a - c.a, t.get(e.i)]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(e => e[1]), r = rng(c.i * 7 + 3), all = near4.includes(c) ? TONES : [...TONES, ...WARM], k = Math.floor(r() * all.length), p = all.map((_, j) => all[(j + k) % all.length]); t.set(c.i, p.find(x => !by.includes(x)) || p[0]); } return t; });
function dye(F, m, c, seed) {
  const n = noise3(seed), base = lin(toneOf().get(c.i)), deep = c.lit ? [base[0] * 0.50, base[1] * 0.36, base[2] * 0.30] : [base[0] * 0.55, base[1] * 0.50, base[2] * 0.66], pale = mix3(base, c.lit ? [1.0, 0.80, 0.42] : [0.92, 0.90, 0.94], c.lit ? 0.45 : 0.32), { ends, neck } = m; delete m.ends; delete m.neck;
  // (a neck is darker than the bellies it joins; the grain is let go at a rope's ends, where it would run together)
  return F.paint(m, (p, N, i) => { const k = 0.5 + 0.7 * fbm(n, p[0] * 13, p[1] * 13, p[2] * 13, 2), g = smooth(0.42, 0.95, neck[i]); return { col: mix3(mix3(deep, base, smooth(0.05, 0.80, 0.50 * k + 0.55 * g)), pale, 0.65 * smooth(0.55, 1.0, k) * g), rough: 0.74, wet: 0.22, part: PART.rope, grain: 5, strength: 1 * smooth(0.15, 0.9, ends[i]), ao: 0.62 + 0.38 * g }; });
}
const rope = (F, c, seed) => dye(F, outward(F, solid(F, fibre(c, seed, c.lit ? p => 0.47 + 0.33 * smooth(0.20, 0.08, len(p)) : () => 0.46), PART.rope)), c, seed);
// number 4 near the way down is no rope but the very cloud of spools that will be found in it, under one soft skin: so when the skin gives way
// (the set) every bead already lies where the skin was. A field, for once: it is a heap of balls that flow together. Its grain is laid on from
// three sides, each piece a chart of its own
const heap = (Q, r, soft) => { const g = 0.018, H = new Map(), key = (a, b, c) => a * 73856093 ^ b * 19349663 ^ c * 83492791; for (const q of Q) { const c = q.map(v => Math.floor(v / g)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const h = key(c[0] + i, c[1] + j, c[2] + k); if (H.has(h)) H.get(h).push(q); else H.set(h, [q]); } } return (x, y, z) => { let s = Math.exp(-(g - r) / soft); for (const q of H.get(key(Math.floor(x / g), Math.floor(y / g), Math.floor(z / g))) || []) s += Math.exp(-(Math.min(Math.hypot(x - q[0], y - q[1], z - q[2]), g) - r) / soft); return -soft * Math.log(s); }; };
const cloud4 = (F, c) => {
  const Q = c.spools.filter(q => len(q) < 0.098), f = heap(Q, 0.0050, 0.0017), raw = F.surface(F.custom(f, [0, 0, 0], 0.125, 0, 1.25), { cell: 0.0022 });
  const m = F.decimate(raw, 5600, p => 1 + 2 * smooth(0.06, 0.02, len(p)), { endpoints: true }), pos = [], nrm = [], uv = [], tan = [], from = [], cut = [], pig = [], idx = [], M = new Map();
  for (let i = 0; i < m.idx.length; i += 3) {
    const v = [m.idx[i], m.idx[i + 1], m.idx[i + 2]], P = v.map(k => F.at(m.pos, k)), g = cross(sub(P[1], P[0]), sub(P[2], P[0])), a = [0, 1, 2].reduce((b, k) => (Math.abs(g[k]) > Math.abs(g[b]) ? k : b), 0), sg = g[a] < 0 ? 1 : 0;
    idx.push(...v.map((k, j) => { const id = k * 6 + a * 2 + sg; if (!M.has(id)) { M.set(id, pos.length / 3); const p = P[j], N = F.gradient(f, p, 0.0012), x = p[(a + 1) % 3], y = p[(a + 2) % 3] * (sg ? -1 : 1), T = [0, 0, 0]; T[(a + 1) % 3] = 1; pos.push(...p); nrm.push(...N); uv.push((x / ROUND + 8.5) / LAPS, (y / ROUND + 8.5) / LAPS); tan.push(...norm(mad(T, N, -dot(T, N)))); from.push(...p); cut.push(1.5e-4, 0); pig.push(len(p)); } return M.get(id); }));
  }
  const o = F.mesh(pos, idx, { from, fromN: nrm.map((_, i) => (i % 3 === 1 ? 1 : 0)), cut, pig, uv, tan }); o.nrm = Float32Array.from(nrm); o.ends = pig.map(() => 1); o.neck = pig.map(() => 0.9); console.log('  the cloud:', F.tris(raw), 'to', F.tris(o)); return dye(F, o, c, 100 + c.i);
};
// (the rope itself ends in round noses where that cloud begins: what lies at the focus is not kept)
const hollow = (F, m, R) => {
  const n = F.count(m), S = new Float64Array(n), I = [], K = new Float32Array(n).fill(1), gone = []; for (let i = 1; i < n; i++) S[i] = S[i - 1] + dist(F.at(m.from, i), F.at(m.from, i - 1));
  for (let i = 0; i < n; i++) if (len(F.at(m.from, i)) < 0.076) { const g = gone[gone.length - 1]; if (g && S[i] - g[1] < 1.2 * R) g[1] = S[i]; else gone.push([S[i], S[i]]); }
  for (let i = 0; i < n; i++) {
    const a = F.at(m.from, i), N = F.at(m.nrm, i); let d = R; for (const [u, v] of gone) d = Math.min(d, Math.max(u - S[i], S[i] - v, 0)); const k = K[i] = Math.sqrt(1 - (1 - d / R) ** 2);
    if (k < 1) { m.pos.set(mad(a, sub(F.at(m.pos, i), a), k), 3 * i); m.nrm.set(norm(mad(mul(N, Math.max(k, 0.05)), norm(a), -Math.sqrt(1 - k * k))), 3 * i); m.kind[4 * i + 2] = 5 + 32 * Math.min(Math.floor(m.kind[4 * i + 2] / 32), Math.round(7 * smooth(0.15, 0.80, k))); }
  }
  for (let i = 0; i < m.idx.length; i += 3) { const v = [m.idx[i], m.idx[i + 1], m.idx[i + 2]]; if (v.some(k => K[k] > 0.02)) I.push(...v); } return F.picked(m, Uint32Array.from(I));
};
const ropes = (F, page) => { const { C, four, page: p } = chains(); return C.map(c => rope(F, c.lit ? (page ? p : four) : c, 100 + c.i)); };
// the nucleoli: three heaps grown together, coarse with grains, a few paler places in the dusk of it. It is never cut: as the plane
// comes down the whole of it sinks flatter (the set)
function lump(F, u, seed, sides) {
  const n = noise3(seed), c = sub(u.c, FN), hub = [[0.02, 0.10, -0.04, 0.60], [0.56, 0.20, 0.34, 0.50], [-0.56, 0.12, 0.36, 0.46], [0.04, 0.24, -0.62, 0.48], [0.10, -0.55, 0.05, 0.5]].map(h => h.map(v => v * u.r));
  const at = d => { let r = 0.2 * u.r; for (const [x, yy, z, R] of hub) { const b = dot(d, [x, yy, z]), q = b * b - (x * x + yy * yy + z * z) + R * R; if (q > 0) r = -smin(-r, -(b + Math.sqrt(q)), 0.10 * u.r); } const g = 1 - Math.abs(fbm(n, d[0] * 5.2, d[1] * 5.2, d[2] * 5.2, 2)); return r * (1 + 0.05 * n(d[0] * 2.2, d[1] * 2.2, d[2] * 2.2) + 0.075 * (g - 0.75)); };
  const m = F.loft({ rows: sides / 2, sides, at: (t, a) => { const y = Math.cos(Math.PI * t), s = Math.sin(Math.PI * t), d = [s * Math.cos(a), y, s * Math.sin(a)]; return mad(c, d, at(d)); } });
  m.uv = Float32Array.from(m.uv, (v, i) => v * (i % 2 ? 1.7 : 3.4) / LAPS); m.from = new Float32Array(3 * F.count(m)); for (let i = 0; i < F.count(m); i++) m.from.set(c, 3 * i); m.cut = new Float32Array(2 * F.count(m)); let top = 0; for (let i = 0; i < F.count(m); i++) top = Math.max(top, m.pos[3 * i + 1] - c[1]); for (let i = 0; i < F.count(m); i++) m.cut[2 * i + 1] = top;
  F.paint(m, (p, N) => { const d = norm(sub(p, c)), k = 0.5 + 0.7 * fbm(n, p[0] * 22, p[1] * 22, p[2] * 22, 3), h = smooth(0.62, 0.98, dist(p, c) / u.r), w = smooth(0.58, 0.72, 0.5 + 0.7 * n(p[0] * 26 + 3, p[1] * 26, p[2] * 26)); return { col: mix3(mix3(lin('#3f2547'), lin('#8b5479'), clamp(0.25 + 0.5 * k + 0.4 * h - 0.15)), lin('#b98aa4'), 0.5 * w), rough: 0.74, wet: 0.18, part: PART.lump, grain: 7, strength: 0.75, ao: 0.55 + 0.45 * h }; }); for (let i = 0; i < F.count(m); i++) m.pig[i] = -1; return m;
}
const lumps = F => PL.nuc.terr.NUCL.map((u, k) => lump(F, u, 60 + k, k ? 24 : 60));

// ---- the skin of a chromosome: beads packed close (13 nm across as they lie on it), some sunk, some proud, in soft drifts. A tile of
// slopes (r, g) and of how high a place lies (b): where number 4 gives way, the low places open first (the set)
const TILE = 256, wrap = (x, n) => ((x % n) + n) % n;
function beads(F) {
  const M = 27, B = 6, r = rng(909), P = [], H = []; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) P.push([(i + 0.5 * (j % 2) + 0.5 + 0.6 * (r() - 0.5)) / M, (j + 0.5 + 0.6 * (r() - 0.5)) / M, r()]);
  for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) H.push([(i + 0.5 * (j % 2) + 0.5 + 0.8 * (r() - 0.5)) / B, (j + 0.5 + 0.8 * (r() - 0.5)) / B, r()]);
  const near = (L, n, x, y, w, fn) => { const gi = Math.floor(x * n), gj = Math.floor(y * n); for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) { const q = L[wrap(gj + b, n) * n + wrap(gi + a, n)]; let dx = x - q[0], dy = y - q[1]; dx -= Math.round(dx); dy -= Math.round(dy); fn(q, dx * dx + dy * dy); } };
  // (heaps some 60 nm wide, a crease between any two, and on them the beads)
  const heap = (x, y) => { let h = 0; near(H, B, x, y, 2, (q, d) => { const R = (0.60 + 0.24 * q[2]) / B, e = d / (R * R); if (e < 1) h = Math.max(h, Math.sqrt(1 - e) * (0.8 + 0.2 * q[2])); }); return h; };
  const hs = P.map(q => heap(wrap(q[0], 1), wrap(q[1], 1))); P.forEach((q, i) => q.push(hs[i]));
  return F.relief(TILE, (x, y) => { let h = 0; near(P, M, x, y, 2, (q, d) => { const R = (0.52 + 0.14 * q[2]) / M, e = d / (R * R); if (e < 1) h = Math.max(h, 1.5 * q[3] + 0.52 * Math.sqrt(1 - e) + 0.12 * q[2]); }); return Math.max(h, 1.5 * heap(x, y) - 0.05); }, 7.0);
}
// the lamina, the felt that lines the inside of the wall: fine threads across each other, none quite straight, some missing. (Here
// some 25 nm apart and 7 thick; in life a denser felt of 3.5 nm threads, 14 nm deep.)
function felt(F) {
  const r = rng(414), n = 11, fam = [0, 1].map(() => Array.from({ length: n + 3 }, (_, i) => ({ y: i < n ? (i + 0.5 + 0.55 * (r() - 0.5)) / n : r(), w: [[1, r() * TAU, 0.014 * r()], [2, r() * TAU, 0.010 * r()], [3, r() * TAU, 0.006 * r()]], p: r() * TAU, on: r() > 0.12, k: 2 + Math.floor(3 * r()) })));
  const one = (f, u, v) => { let h = 0; for (const t of f) { if (!t.on) continue; let y = t.y; for (const [k, p, a] of t.w) y += a * Math.sin(TAU * k * u + p); let d = v - y; d -= Math.round(d); const q = d / 0.0135; if (q * q < 1) h = Math.max(h, Math.sqrt(1 - q * q) * 0.6 + 0.4 + 0.25 * Math.sin(TAU * t.k * u + t.p)); } return h; };
  return F.relief(TILE, (x, y) => Math.max(one(fam[0], x, y), one(fam[1], y, x)), 2.6);
}

// ================================================================= the envelope ==
// nm: d is how far a place is from the middle of the space between the two membranes, n its height over the middle of the wall, q
// its distance from the axis of the pore it belongs to: at a pore the two membranes are one, turned over
export const WALL = { gap: 20, half: 23.5, rim: 76, bore: 52.5 };
// where the pores stand (unit vectors from the nucleus's middle): 3,000, thrown by chance and never nearer each other than two can
// stand, thicker in some places and bare in others, the one by the focus where PL wants it, three pairs touching. near: those whose hole is real
export const pores = once(() => {
  const r = rng(3017), n = 3000, hero = norm(add(FN, mul(PL.nuc.heroPore, 1 / 4e-6))), pole = norm(FN), thick = noise3(88), P = [hero], g = 0.05, H = new Map(), key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)), put = p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }; put(hero);
  for (let i = 0; i < 90000 && P.length < n; i++) {
    let z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), p = [s * Math.cos(a), z, s * Math.sin(a)]; const far = dist(p, pole), d = 0.5 + 0.9 * thick(p[0] * 4.2, p[1] * 4.2, p[2] * 4.2); if (r() > clamp(0.25 + d, 0.12, 1)) continue;
    const m = far < 0.26 ? 0.0405 : 0.0345, c = cell(p); let ok = true; for (let x = -1; x < 2 && ok; x++) for (let y = -1; y < 2 && ok; y++) for (let w = -1; w < 2 && ok; w++) for (const q of H.get(key(c[0] + x, c[1] + y, c[2] + w)) || []) if (dist(p, q) < m) { ok = false; break; } if (ok) { P.push(p); put(p); }
  }
  const Q = P.map((p, i) => ({ p, hero: !i, far: dist(p, pole) })); Q.sort((a, b) => a.far - b.far);
  // (three pairs side by side: their holes keep their own rims)
  for (const k of [6, 15, 27]) { const a = Q[k], b = Q.filter(q => q !== a && !q.hero && !q.pair).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]; if (a.hero || !b) continue; b.p = norm(add(a.p, mul(norm(sub(b.p, a.p)), 154 * NM))); a.pair = b.pair = true; b.far = dist(b.p, pole); }
  Q.sort((a, b) => a.far - b.far); Q.forEach((q, i) => { const [x, y] = onb(q.p), w = r() * TAU; q.i = i; q.x = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); q.near = q.far < 0.24; q.s = 0.96 + 0.08 * r(); q.seed = i; }); return Q;
});
// the triangles of points on a ball whose edges pass the empty-circle test: their hull, a point at a time
function hull(P) {
  const F = []; let live = []; const add3 = (a, b, c) => { const N = cross(sub(P[b], P[a]), sub(P[c], P[a])), l = len(N) || 1e-30, f = { v: [a, b, c], n: mul(N, 1 / l), on: true }; f.d = dot(f.n, P[a]); F.push(f); live.push(f); };
  const most = f => { let b = 0, v = -1; for (let i = 0; i < P.length; i++) { const e = f(i); if (e > v) { v = e; b = i; } } return b; }; let a = 0, b = most(i => dist(P[i], P[a])), c = most(i => len(cross(sub(P[b], P[a]), sub(P[i], P[a])))), d; const vol = (i, j, k, l) => dot(cross(sub(P[j], P[i]), sub(P[k], P[i])), sub(P[l], P[i])); d = most(i => Math.abs(vol(a, b, c, i))); if (vol(a, b, c, d) > 0) [b, c] = [c, b]; add3(a, b, c); add3(a, c, d); add3(a, d, b); add3(b, d, c);
  for (let i = 0; i < P.length; i++) { if ([a, b, c, d].includes(i)) continue; const p = P[i], S = live.filter(f => f.n[0] * p[0] + f.n[1] * p[1] + f.n[2] * p[2] > f.d + 1e-12); if (!S.length) continue; const E = new Map(); for (const f of S) { f.on = false; for (let k = 0; k < 3; k++) E.set(f.v[k] * 1e5 + f.v[(k + 1) % 3], [f.v[k], f.v[(k + 1) % 3]]); } live = live.filter(f => f.on); for (const [k, [u, w]] of E) if (!E.has(w * 1e5 + u)) add3(u, w, i); }
  return live.map(f => f.v);
}
// the wall's tones, outside and in: soft clouds of two sizes, so that it is no even ball
const nW = noise3(77); export const skin = p => { const e = 0.5 + 0.7 * fbm(nW, p[0] * 9, p[1] * 9, p[2] * 9, 3), g = 0.5 + 0.8 * nW(p[0] * 2.3 + 9, p[1] * 2.3, p[2] * 2.3); return mix3(mix3(lin('#5a49a0'), lin('#8573c8'), clamp(e)), lin('#a07fc0'), 0.34 * smooth(0.45, 0.95, g)); };
export const lining = p => { const e = 0.5 + 0.7 * fbm(nW, p[0] * 9, p[1] * 9, p[2] * 9, 3); return mix3(lin('#4a3f86'), lin('#6a5cae'), clamp(e)); };
// one skin: the outer face, the way round every rim near by, the inner face. dense: how close its points lie
export function envelope(F) {
  const Q = pores(), near = Q.filter(q => q.near), pole = norm(FN), r = rng(12), P = [], own = [], rings = [], at = (q, rad, a, h) => { const y = cross(q.p, q.x), s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))); return [s, rad * NM, 1 + h * NM]; }, on = (q, rad, a) => { const [s, d] = at(q, rad, a, 0); return norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); };
  near.forEach((q, k) => { const w = widest(sub(q.p, FN), 105 * NM), n = q.n = clamp(Math.round(1.55 * Math.sqrt(w) / 2) * 2, 12, 40); q.a0 = P.length; rings.push(q); for (let i = 0; i < n; i++) { P.push(on(q, WALL.rim, i / n * TAU)); own.push(k); } });
  const clear = (p, m) => near.every(q => dist(p, q.p) > m); near.forEach((q, k) => { const n = q.n / 2; for (let i = 0; i < n; i++) { const p = on(q, 100, (i + 0.5) / n * TAU); if (near.every((e, j) => j === k || dist(p, e.p) > 104 * NM)) { P.push(p); own.push(-1); } } });
  // the rest: scattered, closer near the focus, never two at one place (the lower half is never seen: wide apart)
  const gap = p => { const d = dist(p, pole), y = p[1] - FN[1]; return clamp(0.026 + 0.10 * Math.max(0, d - 0.1), 0.026, y < -0.55 ? 0.3 : 0.062); };
  const H = new Map(), g = 0.03, key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)); P.forEach(p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); });
  for (let i = 0; i < 160000; i++) { let p; if (i < 30000) { const u = onb(pole), a = r() * TAU, s = 0.45 * Math.sqrt(r()); p = norm(add(pole, add(mul(u[0], s * Math.cos(a)), mul(u[1], s * Math.sin(a))))); } else { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); p = [s * Math.cos(a), z, s * Math.sin(a)]; } const m = gap(p), c = cell(p), w = Math.ceil(m / g); let ok = dist(p, pole) > 0.3 || clear(p, 96 * NM); for (let a = -w; a <= w && ok; a++) for (let b = -w; b <= w && ok; b++) for (let d = -w; d <= w && ok; d++) for (const q of H.get(key(c[0] + a, c[1] + b, c[2] + d)) || []) if (dist(p, q) < m) { ok = false; break; } if (!ok) continue; P.push(p); own.push(-1); const k = key(...c); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }
  const T = hull(P).filter(t => !(own[t[0]] >= 0 && own[t[0]] === own[t[1]] && own[t[1]] === own[t[2]]));
  const pos = [], nrm = [], from = [], idx = [], kind = []; const tilt = p => { const [a, b] = onb(p), e = 0.01, g = d => (wav(norm(mad(p, d, e))) - wav(norm(mad(p, d, -e)))) / (2 * e); return norm(mad(mad(p, a, -g(a)), b, -g(b))); };
  // each face's triangles belong to the pore nearest to them: vertices are shared inside one pore's own piece only
  const face = (h, sg, part) => { const M = new Map(), get = (v, k) => { const id = v * 64 + k + 1; if (!M.has(id)) { M.set(id, pos.length / 3); pos.push(...sub(mul(P[v], wav(P[v]) + h * NM), FN)); nrm.push(...mul(tilt(P[v]), sg)); from.push(...(k < 0 ? sub(mul(FN, -1), FN) : sub(near[k].p, FN))); kind.push(part); } return M.get(id); };
    for (const t of T) { const m = norm(add(add(P[t[0]], P[t[1]]), P[t[2]])); let k = -1; if (dist(m, pole) < 0.34) { let b = 0.075; near.forEach((q, j) => { const d = dist(m, q.p); if (d < b) { b = d; k = j; } }); } const v = t.map(i => get(i, k)); idx.push(...(sg > 0 ? v : [v[0], v[2], v[1]])); } };
  face(WALL.half, 1, PART.outer); face(-WALL.half, -1, PART.inner);
  near.forEach((q, k) => { const R = q.n > 24 ? 8 : q.n > 16 ? 6 : 4, o = pos.length / 3, y = cross(q.p, q.x); for (let j = 0; j <= R; j++) { const f = Math.PI * j / R, rad = WALL.rim - WALL.half * Math.sin(f), h = WALL.half * Math.cos(f); for (let i = 0; i < q.n; i++) { const a = i / q.n * TAU, s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))), d = rad * NM, u = norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); pos.push(...sub(mul(u, 1 + h * NM), FN)); nrm.push(...norm(add(mul(u, Math.cos(f)), mul(s, -Math.sin(f))))); from.push(...sub(q.p, FN)); kind.push(j < R / 2 ? PART.outer : PART.inner); } } for (let j = 0; j < R; j++) for (let i = 0; i < q.n; i++) { const a = o + j * q.n + i, b = o + j * q.n + (i + 1) % q.n; idx.push(a, b, a + q.n, b, b + q.n, a + q.n); } });
  // (its own map, without a seam where anyone looks: angle and way from the focus's side, in turns of the ball)
  const [ea] = onb(pole), eb = cross(pole, ea), uv = [], tan = []; for (let i = 0; i < pos.length; i += 3) { const p = norm(add([pos[i], pos[i + 1], pos[i + 2]], FN)), x = dot(p, ea), y = dot(p, eb), l = Math.hypot(x, y) || 1e-9, t = Math.atan2(l, dot(p, pole)) / TAU; uv.push(0.5 + t * x / l, 0.5 + t * y / l); tan.push(...norm(mad(ea, p, -x))); }
  const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), uv, tan }); const n3 = noise3(77);
  let s = 0; for (let f = pos.length ? m.idx.length - 6 : 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])); s += dot(cross(sub(b, a), sub(c, a)), F.at(m.nrm, m.idx[f])); } if (s < 0) console.log('! the rims are turned');
  F.paint(m, (p, N, i) => { const o = kind[i] === PART.outer, q = dist(p, F.at(m.from, i)) / NM, k = smooth(105, 60, q); return { col: mix3(o ? skin(p) : lining(p), lin(o ? '#a797dc' : '#9486c4'), 0.45 * k), rough: o ? 0.62 : 0.70, wet: o ? 0.24 : 0.18, part: kind[i], grain: o ? 6 : 3, strength: o ? 0.45 : 0.85 }; });
  return m;
}

// ================================================================= the pores ==
// nm, up the axis outwards. Every arm, lobe and thread is a tube round its own middle line, closed at both ends. Where the plane crosses
// one, the set slides what stands over it down along the tube onto the plane: a true section (cut[1]: how far over the plane its
// face lies, so that two that run into each other do not fight)
function tubes() {
  const pos = [], nrm = [], from = [], cut = [], idx = [], col = [], part = [], uv = [], tan = [], ao = []; let made = 0;
  const tube = (P, R, S, c, { flat = 1, open = false, shade = null } = {}) => {   // P: places, R: radii, S: corners, c: a colour or one a place; flat: how wide against high
    let u = null, o0 = -1, s = 0, T = null, v0 = 0, C = null, A = 1; const n = P.length, lift = (0.15 + 0.12 * (made++ % 5)) * NM, put = (p, d, q, r) => { uv.push(s / 150 / LAPS, v0 / LAPS); tan.push(...T); pos.push(...mul(p, NM)); nrm.push(...d); from.push(...mul(q, NM)); cut.push(r * NM, lift); col.push(C); part.push(PART.pore); ao.push(A); };
    for (let j = 0; j < n; j++) {
      C = Array.isArray(c[0]) ? c[Math.min(j, c.length - 1)] : c; A = shade ? shade[j] : 1; T = norm(sub(P[Math.min(n - 1, j + 1)], P[Math.max(0, j - 1)])); if (j) s += dist(P[j], P[j - 1]); u = u || norm(cross(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); u = norm(mad(u, T, -dot(u, T))); const v = cross(T, u), o = pos.length / 3, end = j === 0 ? -0.6 : j === n - 1 ? 0.6 : 0;
      for (let i = 0; i < S; i++) { v0 = i / S; const a = (i + 0.5 * (j % 2)) / S * TAU, d = add(mul(u, Math.cos(a) * flat), mul(v, Math.sin(a) / flat)); put(mad(P[j], d, R[j]), norm(add(mul(u, Math.cos(a) / flat), mul(v, Math.sin(a) * flat))), P[j], R[j] * Math.max(flat, 1 / flat)); }
      if (j) for (let i = 0; i < S; i++) { const a = o0 + i, b = o0 + (i + 1) % S, x = o + i, y = o + (i + 1) % S; if (j % 2) idx.push(a, b, x, b, y, x); else idx.push(a, b, y, a, y, x); }
      if (end && !open) { const t = pos.length / 3; put(mad(P[j], T, Math.sign(end) * R[j] * 0.75), mul(T, Math.sign(end)), P[j], R[j]); for (let i = 0; i < S; i++) { if (end < 0) idx.push(t, o + (i + 1) % S, o + i); else idx.push(t, o + i, o + (i + 1) % S); } }
      o0 = o;
    }
  };
  const done = (F, sh = 1) => { const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), cut, uv, tan }); m.nrm = Float32Array.from(nrm); const n3 = noise3(5); F.paint(m, (p, N, i) => { const k = 0.5 + 0.6 * n3(p[0] * 600, p[1] * 600, p[2] * 600), q = Math.hypot(p[0], p[2]) / NM; return { col: mul(typeof col[i] === 'string' ? lin(col[i]) : col[i], 0.88 + 0.22 * k), rough: 0.50, wet: 0.34, part: part[i], grain: 7, strength: 0.55, ao: ao[i] * (1 - 0.35 * sh * smooth(46, 34, q) * smooth(24, 6, Math.abs(p[1] / NM))) }; }); return m; };
  return { tube, done, pos, nrm, from, cut, idx, col, part, uv, tan, ao };
}
const ring8 = fn => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, at = (r, t, h) => [r * Math.cos(a + t), h, r * Math.sin(a + t)]; fn(at, k); } };
const tone = (a, b, t) => mix3(lin(a), lin(b), t), PALE = '#d9cdf0', MID = '#a896d8', VIOLET = '#7f6cbc', ROSE = '#93789f', DUSK = '#5b4a8c';
// one spoke's piece of a face ring: a thick body that rises over the tail of the one before and dives under the head of the one after, so the
// ring is closed and has eight humps and eight grooves; a second arm outwards makes it a Y
function spoke(G, at, sg, H, S, n, arm, hi, lo) {
  const P = [], R = [], C = [], A = []; for (let j = 0; j < n; j++) { const t = j / (n - 1), w = Math.sin(Math.PI * Math.min(1, t * 1.08) ** 0.9); P.push(at(mix(56.5, 47.0, t ** 1.2), mix(-0.36, 0.60, t), sg * (H - 6.2 + 8.0 * Math.sin(Math.PI * clamp(t * 1.02) ** 0.72) - 5 * smooth(0.72, 1, t)))); R.push(3.6 + 4.9 * Math.max(0, w) ** 0.8); C.push(tone(lo, hi, Math.max(0, w) ** 1.3)); A.push(0.62 + 0.38 * Math.max(0, w)); }
  G.tube(P, R, S, C, { shade: A });
  if (arm) { const Q = [], q = []; for (let j = 0; j < arm; j++) { const t = j / (arm - 1); Q.push(at(mix(55, 60.5, Math.sin(Math.PI * t * 0.62)), mix(0.02, 0.60, t), sg * (H - 1.5 - 9 * t ** 1.6))); q.push(mix(5.2, 3.0, t ** 1.5)); } G.tube(Q, q, Math.max(4, S - 3), tone(lo, hi, 0.45), { shade: Q.map((_, j) => mix(1, 0.7, j / (arm - 1))) }); }
}
// every part of it
function pore0(F) {
  const G = tubes(), r = rng(8); ring8((at, k) => {
    const w = () => (r() - 0.5) * 1.6, j = () => r() - 0.5;
    spoke(G, at, 1, 31, 10, 8, 4, PALE, VIOLET); spoke(G, at, -1, 25, 9, 7, 4, MID, DUSK);
    // from each face ring a foot down the bore; between them the inner ring: eight pairs of lobes, a narrow slit in a pair, a wide
    // gap to the next, the channel between them all; behind them the arm that holds a pair to the membrane
    for (const sg of [1, -1]) G.tube([at(50, 0.10, sg * 25), at(45, 0.12, sg * 17), at(41, 0.12, sg * 8)], [5.4, 5.6, 4.6], 6, tone(VIOLET, DUSK, 0.4));
    for (const [a, h, c] of [[-0.03, 1, PALE], [0.29, -1.5, '#c0b0e2']]) G.tube([at(40, a, h + 17.5), at(37, a, h + 11), at(35.6, a + 0.01, h + w()), at(36.6, a, h - 10), at(39.5, a, h - 16.5)], [3.6, 6.0, 6.7, 6.1, 3.8], 8, [lin(c), lin(c), lin(c), tone(c, MID, 0.4), lin(MID)]);
    G.tube([at(42, 0.13, 1), at(49, 0.13, 0), at(56, 0.13, 0)], [6.6, 6.4, 4.6], 6, lin(DUSK));
    // eight threads outside, each its own way; eight arms of the basket within, each a little bent, to a small uneven ring
    const a = j() * 0.8, b = j() * 0.9, c = 9 * r(); G.tube([at(48, 0.12, 33), at(48, 0.12 + a * 0.3, 41), at(44 - c * 0.5, 0.12 + a * 0.8, 49), at(42 - c, 0.12 + a + b * 0.4, 57), at(40 - c * 0.4, 0.12 + a + b, 64 + 4 * w())], [2.7, 2.0, 1.7, 1.5, 1.0], 5, [tone(ROSE, MID, 0.4), lin(ROSE), lin(ROSE), lin(ROSE), lin(ROSE)]);
    const e = 0.30 * j(), f = 5 * j(), d = 5 * j(); G.tube([at(48, 0.1, -26), at(48.5 + f * 0.5, 0.1 + e * 0.6, -38), at(43 + f, 0.1 + e, -52), at(34 + f * 0.6, 0.11 + e * 0.8, -67 + d * 0.4), at(26, 0.12 + e * 0.3, -80 + d), at(23.5, 0.12, -86 + d)], [2.9, 2.2, 1.7, 1.7, 2.1, 2.7], 5, [lin(DUSK), tone(ROSE, DUSK, 0.5), lin(ROSE), lin(ROSE), lin(ROSE), lin(ROSE)]);
    const g = k * 2.1, y = t => -86 + 2.2 * Math.sin(t * 2 + g); G.tube([at(23 + d * 0.2, 0.10, y(0)), at(22.5, 0.12 + TAU / 24, y(0.4)), at(23, 0.12 + TAU / 12, y(0.8)), at(23.2, 0.14 + TAU / 8, y(1))], [2.6, 2.2, 2.4, 2.6], 5, tone(ROSE, DUSK, 0.2));
  }); return G.done(F);
}
// a dark place in the middle, where the wall under it has no hole of its own (the set leaves it out where it has)
const lid = (G, S, r, h) => { const o = G.pos.length / 3, c = [0, h * NM, 0]; for (let i = 0; i <= S; i++) { const a = i / S * TAU; G.pos.push(...(i < S ? [r * NM * Math.cos(a), h * NM, r * NM * Math.sin(a)] : c)); G.nrm.push(0, 1, 0); G.uv.push(0, 0); G.tan.push(1, 0, 0); G.from.push(...c); G.cut.push(r * NM, 0); G.col.push('#0d0719'); G.ao.push(1); G.part.push(PART.lid); if (i < S) G.idx.push(o + S, o + (i + 1) % S, o + i); } };
function pore1(F) {
  const G = tubes(), r = rng(9); ring8(at => {
    spoke(G, at, 1, 31, 5, 5, 0, PALE, VIOLET); spoke(G, at, -1, 26, 4, 4, 0, MID, DUSK); G.tube([at(56, 0.05, 28.5), at(61, 0.40, 26)], [5.0, 3.4], 3, tone(VIOLET, PALE, 0.45));
    for (const [a, c] of [[-0.03, PALE], [0.29, '#c0b0e2']]) G.tube([at(38.5, a, 14), at(35.8, a, 1), at(38.5, a, -14)], [5.0, 7.0, 5.0], 4, c);
    const e = 0.3 * (r() - 0.5); G.tube([at(48, 0.1, -26), at(43, 0.1 + e, -54), at(24, 0.12, -86)], [2.8, 1.9, 2.6], 3, tone(ROSE, DUSK, 0.25), { open: true }); G.tube([at(24, 0.12, -86), at(24, 0.12 + TAU / 8, -86)], [2.5, 2.5], 3, tone(ROSE, DUSK, 0.2), { open: true });
  }); lid(G, 12, 42, 30); return G.done(F);
}
// a face ring alone, with eight swellings on a round foot; inner: the face that looks into the nucleus, with its basket
function pore2(F, inner) {
  const G = tubes(), S = 16, dn = inner ? 2.5 : 0, rows = [[67.5, 22, 0.1], [58, 36.5 - dn, 0.9], [47, 36.5 - dn, 0.9], [38, 25, 0]], o = G.pos.length / 3; rows.forEach(([r, h, c], j) => { for (let i = 0; i < S; i++) { const a = i / S * TAU, b = 0.5 + 0.5 * Math.cos(8 * a), e = j > 0 && j < 3 ? 1 : 0, R = r + e * 1.2 * (b - 0.5), y = h - e * 6.0 * (1 - b), q = [53 * Math.cos(a) * NM, 28 * NM, 53 * Math.sin(a) * NM]; G.pos.push(R * Math.cos(a) * NM, y * NM, R * Math.sin(a) * NM); G.nrm.push(0, 1, 0); G.uv.push(0.4 * i / S / LAPS, 0.1 * j / LAPS); G.tan.push(-Math.sin(a), 0, Math.cos(a)); G.from.push(...q); G.cut.push(18 * NM, 0); G.col.push(mix3(lin(inner ? DUSK : VIOLET), lin(inner ? '#a090cc' : PALE), c * (0.35 + 0.65 * b))); G.ao.push(j === 3 ? 0.35 : 0.7 + 0.3 * b); G.part.push(PART.pore); if (j) { const x = o + (j - 1) * S + i, y2 = o + (j - 1) * S + (i + 1) % S; G.idx.push(x, x + S, y2, y2, x + S, y2 + S); } } });
  const s = G.idx.length, t = [0, 1, 2].map(k => { const i = G.idx[k]; return G.pos.slice(3 * i, 3 * i + 3); }); if (cross(sub(t[1], t[0]), sub(t[2], t[0]))[1] < 0) for (let f = 0; f < s; f += 3) [G.idx[f + 1], G.idx[f + 2]] = [G.idx[f + 2], G.idx[f + 1]];
  if (inner) { const r = rng(10); ring8((at, k) => { const e = 0.24 * (r() - 0.5); G.tube([at(47, 0.1 + e, 31), at(25, 0.12, 86)], [2.6, 2.4], 3, [tone(ROSE, DUSK, 0.6), tone(ROSE, DUSK, 0.15)], { open: true }); if (k % 2) G.tube([at(24, 0.12, 86), at(24, 0.12 + TAU / 8, 87), at(24, 0.12 + TAU / 4, 86)], [2.6, 2.6, 2.6], 3, tone(ROSE, DUSK, 0.3), { open: true }); }); }
  lid(G, 8, 42, 29.5); { const m = F.mesh(G.pos, G.idx); F.normals(m, true); for (let i = 0; i < 4 * S * 3; i++) G.nrm[i] = m.nrm[i]; } return G.done(F, 0);
}
// what it is from afar, a picture from straight above: slopes (r, g) and how light it is against the skin round it (b: 106 as light, its copies' tint is 1.6 times the skin's)
function poreTop(F) { const h = 74 * NM, m = pore2(F), T = F.tile([m], { size: 96, box: [-h, -h, h, h] }), D = T.nrm.data; for (let i = 0; i < 96 * 96; i++) { const x = (i % 96) - 47.5, y = Math.floor(i / 96) - 47.5, r = Math.hypot(x, y) / 48 * 74, a = Math.atan2(y, x), up = T.high[i] / NM; D[4 * i + 2] = up < 0 ? 106 : r < 40 ? 14 : Math.round(96 + 120 * smooth(26, 38, up)); if (r > 67) { D[4 * i] = D[4 * i + 1] = 128; D[4 * i + 2] = 106; } } return T.nrm; }
// from afar: a round place on the skin that the shader paints (8 corners), or a square one
function poreDot(F, n) { const h = n > 4 ? 28 : 26, q = 74, w = n > 4 ? 69 / Math.cos(Math.PI / n) : q * Math.SQRT2, pos = [], uv = [], idx = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, x = w * Math.cos(a), z = w * Math.sin(a); pos.push(...mul([x, h, z], NM)); uv.push(clamp(0.5 + x / q / 2), clamp(0.5 + z / q / 2)); if (i > 1) idx.push(0, i, i - 1); } const y = Array.from({ length: 3 * n }, (_, i) => +(i % 3 === 1)), m = F.mesh(pos, idx, { nrm: y, from: new Array(3 * n).fill(0), fromN: y, cut: new Array(2 * n).fill(0), uv, tan: y.map((_, i) => +(i % 3 === 0)) }); return F.paint(m, () => ({ col: [1, 1, 1], rough: 0.62, wet: 0.24, part: PART.dot, grain: 4, strength: 1 })); }
const poreAt = F => { const out = []; for (const q of pores()) { if (q.p[1] < -0.2) continue; const y = q.p, z = cross(q.x, y), p = sub(mul(q.p, wav(q.p)), FN); out.push({ p, q: quatBasis(q.x, y, z), s: q.s, tint: [...mul(skin(p), 1.6).map(v => Math.min(1, v)), q.near ? 0.8 : 1] }); } return F.crowd(out, { of: 'nuc.pore' }); };
// ribosomes on the outer membrane near the focus: a large half and a small one, 28 nm; thinner on the ground the further off
function ribosome(F) { const G = tubes(); G.tube([[-8, 9, 0], [-3, 12, 1], [4, 12, 0], [9, 8, 0]], [6, 10.5, 10, 5], 7, '#6e58a0', { flat: 1.05 }); G.tube([[-9, 21, 2], [0, 24, 0], [9, 21, -1]], [4.5, 7, 4], 6, '#8d78bb'); const m = G.done(F, 0); for (let i = 0; i < F.count(m); i++) m.kind[4 * i] = PART.ribo; return m; }
const riboAt = F => { const r = rng(28), Q = pores().filter(q => q.far < 0.3), pole = norm(FN), put = [], out = []; for (let i = 0; i < 9000 && put.length < 170; i++) { const [a, b] = onb(pole), t = r() * TAU, d = 0.20 * Math.sqrt(r()); if (r() < smooth(0.08, 0.20, d)) continue; let p = norm(add(pole, add(mul(a, d * Math.cos(t)), mul(b, d * Math.sin(t))))); if (put.length && r() < 0.55) { const o = put[Math.floor(r() * put.length)], [x, y] = onb(o); p = norm(add(o, add(mul(x, 30 * NM * Math.cos(t)), mul(y, 30 * NM * Math.sin(t))))); } if (Q.some(q => dist(q.p, p) < 86 * NM) || put.some(q => dist(q, p) < 28.5 * NM)) continue; put.push(p); const [x] = onb(p), w = r() * TAU, y = cross(p, x), X = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); out.push({ p: sub(mul(p, 1 + 23 * NM), FN), q: quatBasis(X, p, cross(X, p)), s: 0.94 + 0.12 * r(), tint: [1, 1, 1, 1] }); } return F.crowd(out, { of: 'nuc.ribo' }); };

export default {
  file: 'nucleus', unit: 4e-6, uses: ['../../data/dna.bin'], sun: null,
  models: {
    'nuc.shell': {
      f32: true,
      mat: { family: 'lacquer', grain: true }, close: { px: 1200, seat: 1.4, Z: -5.2 }, levels: [{ tris: 22000, px: 8 }], closed: undefined, seen: ['two membranes and the turn between them', 'holes that are holes'],
      build(F) { const m = envelope(F); console.log('  envelope', F.tris(m)); m.ao.fill(1); return { mesh: [topDown(F, seen(F, m, F.bvh(m), { z0: -4.2, back: true, deep: 3 }))] }; },
    },
    'nuc.pore': {
      mat: { family: 'lacquer', grain: true }, close: { px: 600, seat: 1.2, Z: -6.5 }, levels: [{ tris: 6600, px: 520 }, { tris: 1300, px: 260 }, { tris: 140, px: 62 }, { tris: 6, px: 13 }, { tris: 2, px: 1.5 }], closed: undefined, morph: false, seen: ['eight, one by one', 'two pieces a spoke, head over tail', 'the basket'],
      build(F) { const L = [pore0(F), pore1(F), pore2(F), poreDot(F, 8), poreDot(F, 4)]; return { mesh: L, crowds: { 'nuc.pores': poreAt(F) }, maps: { 'nuc.dot': { nrm: poreTop(F), q: 0.9 } }, anchors: { 'nuc.holes': pores().filter(q => q.near).flatMap(q => sub(q.p, FN)) } }; },
    },
    'nuc.pore.in': {   // the ring on the inner face, with its basket, for the middle distance
      mat: { family: 'lacquer', grain: true }, close: { px: 190, seat: 1.2, Z: -6.3 }, levels: [{ tris: 220, px: 62 }], closed: undefined, morph: false, seen: ['the basket'], build(F) { return { mesh: [pore2(F, true)] }; },
    },
    'nuc.ribo': {
      mat: { family: 'lacquer', grain: true }, close: { px: 60, seat: 1.2, Z: -6.4 }, levels: [{ tris: 100, px: 23 }], closed: undefined, seen: ['two halves'],
      build(F) { return { mesh: [ribosome(F)], crowds: { 'nuc.ribos': riboAt(F) } }; },
    },
    'nuc.terr': {   // the 45 others and the two nucleoli
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -5.6 }, levels: [{ tris: 42000, px: 8 }], closed: undefined,
      seen: ['one fibre to follow for a whole turn', 'gaps to look down between the clouds', 'number 4 at once', 'some pressed to the envelope'],
      build(F) {
        const all = ropes(F), L = lumps(F), B = F.bvh([...all, ...L]), rest = F.merge([...all.filter((_, i) => !chains().C[i].lit), ...L]); sky(F, rest, B, { reach: 0.085 });
        return { mesh: [topDown(F, seen(F, rest, B))], maps: { 'nuc.beads': { nrm: beads(F), q: 0.8 }, 'nuc.felt': { nrm: felt(F), q: 0.8 } } };
      },
    },
    'nuc.four': {   // number 4 as it lies round you
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -6.0 }, levels: [{ tris: 24000, px: 8 }], closed: undefined, seen: ['one gold cloud, its fibre easy to follow'],
      build(F) { const all = ropes(F), k = chains().C.findIndex(c => c.lit), n4 = cloud4(F, chains().four), own = hollow(F, all[k], chains().four.R), rest = [...all.filter((_, i) => i !== k), own], B = F.bvh(rest); sky(F, own, B, { reach: 0.075 }); sky(F, n4, F.bvh([...rest, n4]), { reach: 0.075 }); const m = F.merge([own, n4]); return { mesh: [topDown(F, seen(F, m, B, { keep: p => len(p) < 0.06 && p[1] > -0.05 }))] }; },
    },
    'nuc.four.page': {   // and as it lies on a page, where the DNA in it stands turned
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -6.0 }, levels: [{ tris: 24000, px: 8 }], closed: undefined, seen: ['one gold cloud, its fibre easy to follow'],
      build(F) { const all = ropes(F, true), k = chains().C.findIndex(c => c.lit), n4 = cloud4(F, chains().page), own = hollow(F, all[k], chains().four.R), rest = [...all.filter((_, i) => i !== k), own], B = F.bvh(rest); sky(F, own, B, { reach: 0.075 }); sky(F, n4, F.bvh([...rest, n4]), { reach: 0.075 }); const m = F.merge([own, n4]); return { mesh: [topDown(F, seen(F, m, B, { keep: p => len(p) < 0.06 && p[1] > -0.05 }))] }; },
    },
  },
};
if (process.argv[2] === 'look') {
  const t0 = Date.now(), { C, four, page } = chains(); console.log('sim', Date.now() - t0, 'ms beads', C.reduce((s, c) => s + c.P.length, 0));
  for (const c of [four, page]) { const w = c.P.slice(c.hold[0], c.hold[1]), d = c.spools.map(q => { let b = 9; for (let i = 0; i + 1 < c.P.length; i++) { const a = c.P[i], u = sub(c.P[i + 1], a), t = clamp(dot(sub(q, a), u) / dot(u, u)); b = Math.min(b, dist(q, mad(a, u, t))); } return b / c.R; }).sort((a, b) => a - b); console.log(c.page ? 'page' : 'round you', 'spools: in R', d.filter(v => v < 1).length, 'in .85R', d.filter(v => v < 0.85).length, 'of', d.length, 'worst', d.slice(-5).map(v => v.toFixed(2)).join(), 'beads', c.P.length, 'top nm', Math.max(...w.map(p => p[1] + c.R)) / NM); }
  let worst = 9, touch = 0, n = 0; C.forEach((a, i) => C.slice(i + 1).forEach(b => { let m = 9; for (const p of a.P) for (const q of b.P) { const d = dist(p, q) - a.R - b.R; if (d < m) m = d; } worst = Math.min(worst, m); n++; if (m < 0.02) touch++; })); console.log('nearest two territories, um', worst * UM, 'under .08um', touch);
  let bend = 9, self = 0, tot = 0; for (const c of C) for (let i = 1; i + 1 < c.P.length; i++) { const l = dist(c.P[i - 1], c.P[i + 1]) / c.B; if (l < bend) bend = l; tot++; for (let j = i + 4; j < c.P.length; j++) if (dist(c.P[i], c.P[j]) < 1.7 * c.R) { self++; break; } } console.log('tightest', bend.toFixed(2), 'overlapping', self, 'of', tot);
}
