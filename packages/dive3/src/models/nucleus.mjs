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
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, bell, lin, rng, noise3, fbm, onb, quatBasis } from '../../../../tools/forms/math.mjs';
import { read } from '../../../../tools/forms/pack.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export const UM = 4, NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, YAW = -121.6 * Math.PI / 180;   // (the page's fixed turn of the DNA, dnaYaw() in sets/chromatin.js)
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
const GAP = 0.05, FILL = 0.52;
export const chains = once(() => {
  const { CH, NUCL } = PL.nuc.terr, r = rng(46), C = CH.map((c, i) => {
    const R = c.lit ? 0.0275 : c.r < 0.17 ? 0.029 : 0.031 + 0.004 * r(), B = 0.8 * R, a = 0.82 * c.r, N = Math.round(FILL * 4 / 3 * a ** 3 / (R * R * B)), p = sub(c.p, FN), L = len(c.p), wall = !c.lit && i % 3 === 0 && L > 0.45;
    return { i, name: c.name, copy: c.copy, lit: !!c.lit, four: c.name === '4', c: p, a, R, B, N, wall, P: [], hold: null };
  });
  const grow = (c, start, dir, n) => { const out = []; let p = start, d = dir; for (let k = 0; k < n; k++) { d = norm(add(mul(d, 0.7), [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1])); const o = sub(p, c.c); if (len(o) > c.a * 0.8) d = norm(mad(d, norm(o), -1.2)); p = mad(p, d, c.B); out.push(p); } return out; };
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
          const q = X[j], x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], m = e === c ? 2.02 * c.R : c.R + e.R + GAP * (hot ? 1.1 : 1), l2 = x * x + y * y + z * z; if (l2 >= m * m) continue;
          const l = Math.sqrt(l2) || 1e-6, f = (l - m) / l * (j < nm ? 0.42 : 0.84); p[0] += x * f; p[1] += y * f; p[2] += z * f; if (j < nm) { q[0] -= x * f; q[1] -= y * f; q[2] -= z * f; }
        }
      }
      list.forEach((c, q) => {
        const o = k0[q], n = c.P.length, B = c.B; for (let i = 0; i < n; i++) {
          const p = X[o + i], h = c.hold && i >= c.hold[0] && i < c.hold[1]; if (hot && !h) for (let k = 0; k < 3; k++) p[k] += (r() - 0.5) * 0.007;
          if (h) { const w = c.P[i]; for (let k = 0; k < 3; k++) p[k] += (w[k] - p[k]) * 0.6; }
          const x = sub(p, c.c), l = len(x); if (!h && l > c.a) for (let k = 0; k < 3; k++) p[k] -= x[k] * (1 - c.a / l) * 0.06;
          const X0 = add(p, FN), L = len(X0), far = 0.984 - c.R; if (c.wall && L > 0.5 && hot) { const f = 0.006 * smooth(0.45, 0.8, L); for (let k = 0; k < 3; k++) p[k] += X0[k] / L * f; } if (L > far) for (let k = 0; k < 3; k++) p[k] -= X0[k] * (1 - far / L);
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
export function widest(p, size, z0 = -4.6, z1 = -7.4) { let best = 0; for (let Z = z0; Z > z1; Z -= 0.05) { const u = 10 ** Z / 2 / 4e-6; if (p[1] - size / 2 > planeAt(Z) || len(p) / u > 11) continue; best = Math.max(best, size / u * 370 * SEATL / Math.max(0.6, dist(mul(p, 1 / u), SEAT))); } return best; }

// ---- a fibre as a skin: rings along its string, each with as many corners as its size on the screen asks for ----
const spline = P => { const n = P.length, at = i => P[clamp(i, 0, n - 1)]; return t => { const i = Math.min(n - 2, Math.floor(t)), u = t - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), w = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6]; return [0, 1, 2].map(k => a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]); }; };
// two rings of n and m corners joined, both beginning at angle 0
function zip(idx, a, n, b, m) { let i = 0, j = 0; while (i < n || j < m) { if (j >= m || (i < n && (i + 1) / n <= (j + 1) / m)) { idx.push(a + i, a + i + 1, b + j); i++; } else { idx.push(a + i, b + j + 1, b + j); j++; } } }
// (its own way about: u along it, v round it, both in turns of the tile, ROUND long, over LAPS: a place is kept as 0 to 1)
export const ROUND = 0.19, LAPS = 48;
export function fibre(c, seed, fine = 0.88) {
  const S = spline(c.P), N = c.P.length - 1, n3 = noise3(seed), R0 = c.R, pos = [], nrm = [], from = [], cut = [], pig = [], uv = [], tan = [], idx = [], rows = [], F1 = 0.55 / R0;
  // the domains: soft swellings every 0.26 to 0.42 um, none like the next
  const L = N * c.B, wave = []; { let s = 0, k = 0; while (s < L + 0.2) { const w = 0.066 + 0.036 * (0.5 + 0.5 * n3(k * 1.7, 3.1, 0.2) * 1.6); wave.push([s, w, 0.78 + 0.22 * (0.5 + 0.8 * n3(k * 2.3, 9.4, 1.7))]); s += w; k++; } }
  const thick = s => { let i = 0; while (i < wave.length - 2 && wave[i + 1][0] < s) i++; const [a, w, g] = wave[i], g1 = wave[i + 1][2], u = (s - a) / w, h = Math.sin(Math.PI * clamp(u)); return R0 * (0.74 + 0.40 * mix(g, g1, u) * h ** 0.7) * (1 + 0.05 * n3(s * 40, 1, 2)); };
  const near = p => (c.hold ? 1 + 0.16 * smooth(0.11, 0.05, len(p)) : 1);
  let t = 0, u0 = null; const rowsAt = []; while (t < N) { const p = S(t), px = widest(p, 2 * R0); rowsAt.push([t, px]); t += (clamp(0.95 - 0.13 * Math.sqrt(px / 40), 0.42, 0.85) * R0 / c.B) / fine; } rowsAt.push([N, rowsAt[rowsAt.length - 1][1]]);
  const M = rowsAt.length; rowsAt.forEach(([t, px], j) => {
    const p = S(t), e = 0.02, T = norm(sub(S(Math.min(N, t + e)), S(Math.max(0, t - e)))); u0 = u0 || onb(T)[0]; u0 = norm(mad(u0, T, -dot(u0, T))); const v0 = cross(T, u0), s = t * c.B, end = Math.min(s, L - s), R = thick(s) * near(p) * Math.sqrt(1 - (1 - clamp(end / R0)) ** 2);
    const n = Math.max(5, Math.min(30, Math.round((px > 250 ? 1.2 : 0.98) * Math.sqrt(px) * fine))), o = pos.length / 3; rows.push([o, n]);
    for (let i = 0; i <= n; i++) { const a = (i % n) / n * TAU, d = add(mul(u0, Math.cos(a)), mul(v0, Math.sin(a))), q = mad(p, d, R), b = 1 + 0.30 * n3(q[0] * F1 + 5, q[1] * F1, q[2] * F1) + 0.10 * n3(q[0] * 13, q[1] * 13 + 3, q[2] * 13); pos.push(...mad(p, d, R * b)); nrm.push(...d); uv.push(s / ROUND / LAPS, i / n / LAPS); tan.push(...T); from.push(...p); cut.push(Math.max(R * b, 1e-4), 0); pig.push(s); }
    if (j) { const [a, m] = rows[j - 1]; zip(idx, a, m, o, n); }
  });
  return { pos, nrm, from, cut, pig, uv, tan, idx, rows };
}
// meshes of the kit, with `from` and `cut` kept
export function solid(F, q, part) { const m = F.mesh(q.pos, q.idx, { from: q.from, fromN: q.nrm, cut: q.cut, pig: q.pig, uv: q.uv, tan: q.tan }); for (let i = 0; i < F.count(m); i++) m.kind[4 * i] = part; return m; }
// the triangles face out? (the first ring's corners run round the way on: turned over where not)
const outward = (F, m) => { let s = 0; for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), N = cross(sub(b, a), sub(c, a)), o = sub(mul(add(add(a, b), c), 1 / 3), F.at(m.from, m.idx[f])); s += dot(N, o); } if (s < 0) for (let f = 0; f < m.idx.length; f += 3) { const t = m.idx[f + 1]; m.idx[f + 1] = m.idx[f + 2]; m.idx[f + 2] = t; } F.normals(m, true); return m; };

// ---- how much sky a place sees when the plane has just come down to it: what stands over it by then is gone ----
export function sky(F, m, bvh, { reach, rays = 48, over = 0.03, floor = 0 } = {}) {
  const n = F.count(m), r = rng(3), G = TAU * 0.6180339887; for (let i = 0; i < n; i++) {
    const p = F.at(m.pos, i), N = F.at(m.nrm, i), [a, b] = onb(N), w = r() * TAU; let occ = 0, top = Math.max(p[1], m.from ? m.from[3 * i + 1] : -9) + over;
    for (let k = 0; k < rays; k++) { const q = Math.sqrt((k + 0.5) / rays), t = k * G + w, z = Math.sqrt(1 - q * q), x = q * Math.cos(t), y = q * Math.sin(t), d = [0, 1, 2].map(e => a[e] * x + b[e] * y + N[e] * z), h = bvh.ray(p[0] + N[0] * 4e-4, p[1] + N[1] * 4e-4, p[2] + N[2] * 4e-4, d[0], d[1], d[2], reach, false); if (h < reach && p[1] + d[1] * h < top) { const f = h / reach; occ += 1 - f * f; } }
    m.ao[i] = Math.max(floor, 1 - occ / rays);
  }
  return F.smoothed(m, [m.ao], 1);
}
// ---- what can ever be seen: every patch of 32 triangles looked at from your eyes (and all round, from above) as the fall goes
// by; what never shows is left out. bvh: what stands in the way
export const DEEP = 0.34;   // (so far under the plane all is dark: the set's shader)
const EYES = [[0, 1.94, 3.33], [0.9, 2.3, 2.7], [-0.9, 1.5, 3.9], [0, 2.4, 2.2], [2.8, 2.2, 1.6], [-2.8, 2.2, 1.6], [0, 2.4, -2.6], [0.3, 2.9, 1.9], [-1.9, 2.6, -1.4], [2.2, 1.5, 3]];
export function seen(F, m, bvh, { z0 = -4.7, z1 = -7.3, step = 0.1, back = false, deep = DEEP, keep = () => false } = {}) {
  const q = F.clusters(m), T = q.idx, out = []; let all = 0; for (let s = 0; s < T.length; s += 96) {
    const e = Math.min(T.length, s + 96), P = []; for (let f = s; f < e; f += 3) if (((f - s) / 3) % 5 === 0) { const i = T[f + (((f - s) / 3) % 3)]; P.push([F.at(q.pos, i), F.at(q.nrm, i), q.cut ? q.cut[2 * i] : 0, q.cut && q.cut[2 * i] ? q.from[3 * i + 1] : q.pos[3 * i + 1]]); } all++;
    let on = P.some(([p]) => keep(p)) || q.kind[4 * T[s]] === PART.lump; for (let Z = z0; Z > z1 && !on; Z -= step) { const h = planeAt(Z), u = 10 ** Z / 2 / 4e-6; for (const [p, N, R, cy] of P) { if (cy - R > h || cy < h - deep || len(p) / u > 14.5) continue; for (const E of EYES) { const o = mul(E, u), d = sub(o, p), l = len(d), t = R ? 0.9 * (1 - clamp((h - cy) / R * 0.5 + 0.5)) : 0, a = dot(N, d) / l + t; if (a < (back ? -2 : -0.05)) continue; const x = mul(d, 1 / l), g = Math.min(l, (h - p[1]) / (x[1] || 1e-9)); if (g <= 0.008 || !(bvh.ray(p[0] + N[0] * 1e-3, p[1] + N[1] * 1e-3, p[2] + N[2] * 1e-3, x[0], x[1], x[2], g - 6e-3, true) < g - 7e-3)) { on = true; break; } } if (on) break; } }
    if (on) out.push([s, e]);
  }
  const I = []; for (const [s, e] of out) for (let i = s; i < e; i++) I.push(T[i]); console.log(`  seen: ${out.length} of ${all} patches`); return F.picked(q, Uint32Array.from(I));
}
// the patches of 32 stored from the top down, so the set draws one run of them: from the first the plane has not passed to the
// last that is not in the dark yet
export const topDown = (F, m) => F.clusters(m, (p, n, i) => (m.cut && m.cut[2 * i] > 0 ? m.cut[2 * i] - m.from[3 * i + 1] : -p[1]));

// ---- the colours: one lightness, muted, no two neighbours alike; number 4 gold, its other copy a dimmer gold ----
const TONES = ['#d8c49a', '#c49574', '#a47fa8', '#7388bd', '#c2838c', '#9aa0b8', '#8f7fc4', '#d2a994', '#6f9cb4', '#b98fb4'];
export const toneOf = once(() => { const { C } = chains(), t = new Map(); for (const c of C) { if (c.four) { t.set(c.i, c.lit ? '#ffb25e' : '#a9804f'); continue; } const by = C.filter(e => t.has(e.i)).map(e => [dist(e.c, c.c) - e.a - c.a, t.get(e.i)]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(e => e[1]), r = rng(c.i * 7 + 3), k = Math.floor(r() * TONES.length), p = TONES.map((_, j) => TONES[(j + k) % TONES.length]); t.set(c.i, p.find(x => !by.includes(x)) || p[0]); } return t; });
function dye(F, m, c, seed) {
  const n = noise3(seed), base = lin(toneOf().get(c.i)), warm = mul(base, 1.0), deep = [base[0] * 0.62, base[1] * 0.56, base[2] * 0.66], pale = mix3(base, [0.95, 0.90, 0.86], 0.30);
  return F.paint(m, (p, N, i) => { const k = 0.5 + 0.7 * fbm(n, p[0] * 11, p[1] * 11, p[2] * 11, 2), s = 0.5 + 0.7 * n(m.pig[i] * 7, seed, 0.3); return { col: mix3(mix3(deep, warm, smooth(0.05, 0.75, 0.55 * k + 0.45 * s)), pale, 0.55 * smooth(0.6, 1.0, k)), rough: 0.78, wet: 0.22, part: PART.rope, grain: 5, strength: 1 }; });
}
const rope = (F, c, seed) => dye(F, outward(F, solid(F, fibre(c, seed, c.lit ? 0.9 : 0.84), PART.rope)), c, seed);
const ropes = (F, page) => { const { C, four, page: p } = chains(); return C.map(c => rope(F, c.lit ? (page ? p : four) : c, 100 + c.i)); };
// the nucleoli: three soft lumps grown together, laid over each other as rings round one middle
function lump(F, u, seed, sides) {
  const n = noise3(seed), c = sub(u.c, FN), hub = [[0, 0, 0, 1], [0.52, 0.18, 0.30, 0.72], [-0.48, -0.10, 0.36, 0.66], [0.05, 0.30, -0.55, 0.62]].map(h => [h[0] * u.r * 0.62, h[1] * u.r * 0.62, h[2] * u.r * 0.62, h[3] * u.r * 0.78]);
  const m = F.loft({ rows: sides / 2, sides, at: (t, a) => { const y = Math.cos(Math.PI * t), s = Math.sin(Math.PI * t), d = [s * Math.cos(a), y, s * Math.sin(a)]; let r = 0; for (const [x, yy, z, R] of hub) { const b = dot(d, [x, yy, z]), q = b * b - (x * x + yy * yy + z * z) + R * R; if (q > 0) { const e = b + Math.sqrt(q); r = Math.max(r, e) + 0.12 * u.r * Math.max(0, 1 - Math.abs(r - e) / (0.3 * u.r)) ** 2 * (r ? 1 : 0); } } return mad(c, d, r * (1 + 0.035 * fbm(n, d[0] * 3, d[1] * 3, d[2] * 3, 3))); } });
  m.uv = Float32Array.from(m.uv, v => v * 4 / LAPS); m.from = new Float32Array(3 * F.count(m)); for (let i = 0; i < F.count(m); i++) m.from.set(c, 3 * i); m.cut = new Float32Array(2 * F.count(m));
  F.paint(m, p => { const k = 0.5 + 0.7 * fbm(n, p[0] * 14, p[1] * 14, p[2] * 14, 3); return { col: mix3(lin('#7c4a72'), lin('#a9708f'), k), rough: 0.6, wet: 0.35, part: PART.lump, grain: 7, strength: 0.5 }; }); for (let i = 0; i < F.count(m); i++) m.pig[i] = -1; return m;
}
const lumps = F => PL.nuc.terr.NUCL.map((u, k) => lump(F, u, 60 + k, k ? 20 : 56));

// ---- what a chromosome's fibre looks like from near: a thinner thread, folded over itself. A tile of its slopes (r, g) and of how
// deep a place lies (b), 0.15 of a model unit wide, laid on from three sides
export const FIB = 0.15;
function threads(F) {
  const r = rng(909), n3 = noise3(31), list = [], w = 0.0165; for (let k = 0; k < 72; k++) {
    let x = r(), z = r(), a = r() * TAU, da = 0; const y0 = (k / 72) * 0.16, n = 290, pos = [], idx = [], S = 9; for (let i = 0; i < n; i++) {
      da = da * 0.93 + (r() - 0.5) * 0.17; a += clamp(da, -0.26, 0.26); x += Math.cos(a) * 0.0062; z += Math.sin(a) * 0.0062; const e = Math.min(i, n - 1 - i), y = y0 + 0.020 * n3(i * 0.03, k, 0) - 0.05 * smooth(9, 0, e), R = w * (0.93 + 0.10 * Math.sin(i * 1.5 + k)) * (0.35 + 0.65 * smooth(0, 6, e));
      for (let j = 0; j < S; j++) { const b = j / S * TAU; pos.push(x - Math.sin(a) * Math.cos(b) * R, y + Math.sin(b) * R, z + Math.cos(a) * Math.cos(b) * R); }
      if (i) for (let j = 0; j < S; j++) { const p = (i - 1) * S + j, q = (i - 1) * S + (j + 1) % S; idx.push(p, q, p + S, q, q + S, p + S); }
    }
    const m = F.mesh(pos, idx); F.normals(m, true); list.push(m);
  }
  const N = 384, T = F.tile(list, { size: N, box: [0, 0, 1, 1], period: [1, 1] }), H = T.high; let lo = 9, hi = -9; for (const v of H) if (v > -1) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  // (deep: under the middle of what stands round it)
  const mean = (x, y, q) => { let s = 0, c = 0; for (let j = -q; j <= q; j += 3) for (let i = -q; i <= q; i += 3) { s += Math.max(lo, H[((y + j + N) % N) * N + (x + i + N) % N]); c++; } return s / c; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; T.nrm.data[4 * i + 2] = Math.round(255 * clamp(0.62 + (Math.max(lo, H[i]) - mean(x, y, 9)) * 17)); }
  return T.nrm;
}

// ================================================================= the envelope ==
// nm: d is how far a place is from the middle of the space between the two membranes, n its height over the middle of the wall, q
// its distance from the axis of the pore it belongs to: at a pore the two membranes are one, turned over
export const WALL = { gap: 20, half: 23.5, rim: 76, bore: 52.5 };
// where the pores stand (unit vectors from the nucleus's middle): 3,000, pushed off each other a little but never into rows, the
// one by the focus where PL wants it, three pairs touching. near: those whose hole is real
export const pores = once(() => {
  const r = rng(3000), n = 3000, hero = norm(add(FN, mul(PL.nuc.heroPore, 1 / 4e-6))), P = [hero]; while (P.length < n) { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); P.push([s * Math.cos(a), z, s * Math.sin(a)]); }
  for (let it = 0; it < 14; it++) { const H = new Map(), g = 0.09, key = p => p.map(v => Math.floor(v / g)).join(); P.forEach((p, i) => { const k = key(p); if (H.has(k)) H.get(k).push(i); else H.set(k, [i]); }); const D = P.map(() => [0, 0, 0]); P.forEach((p, i) => { const c = p.map(v => Math.floor(v / g)); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const j of H.get([c[0] + a, c[1] + b, c[2] + d].join()) || []) if (j !== i) { const e = sub(p, P[j]), l = len(e) || 1e-6, m = 0.066; if (l < m) D[i] = mad(D[i], e, (m - l) / l * 0.35); } }); P.forEach((p, i) => { if (i) P[i] = norm(add(p, D[i])); }); }
  const pole = norm(FN), Q = P.map((p, i) => ({ p, hero: !i, far: dist(p, pole) })); Q.sort((a, b) => a.far - b.far);
  // (three pairs side by side)
  for (const k of [9, 17, 30]) { const a = Q[k], b = Q.filter(q => q !== a && !q.hero && !q.pair).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]; if (a.hero || !b) continue; b.p = norm(add(a.p, mul(norm(sub(b.p, a.p)), 132 * NM))); a.pair = b.pair = true; b.far = dist(b.p, pole); }
  Q.sort((a, b) => a.far - b.far); Q.forEach((q, i) => { const [x, y] = onb(q.p), w = r() * TAU; q.i = i; q.x = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); q.near = q.far < 0.24; q.seed = i; }); return Q;
});
// the triangles of points on a ball whose edges pass the empty-circle test: their hull, a point at a time
function hull(P) {
  const F = []; let live = []; const add3 = (a, b, c) => { const N = cross(sub(P[b], P[a]), sub(P[c], P[a])), l = len(N) || 1e-30, f = { v: [a, b, c], n: mul(N, 1 / l), on: true }; f.d = dot(f.n, P[a]); F.push(f); live.push(f); };
  const most = f => { let b = 0, v = -1; for (let i = 0; i < P.length; i++) { const e = f(i); if (e > v) { v = e; b = i; } } return b; }; let a = 0, b = most(i => dist(P[i], P[a])), c = most(i => len(cross(sub(P[b], P[a]), sub(P[i], P[a])))), d; const vol = (i, j, k, l) => dot(cross(sub(P[j], P[i]), sub(P[k], P[i])), sub(P[l], P[i])); d = most(i => Math.abs(vol(a, b, c, i))); if (vol(a, b, c, d) > 0) [b, c] = [c, b]; add3(a, b, c); add3(a, c, d); add3(a, d, b); add3(b, d, c);
  for (let i = 0; i < P.length; i++) { if ([a, b, c, d].includes(i)) continue; const p = P[i], S = live.filter(f => f.n[0] * p[0] + f.n[1] * p[1] + f.n[2] * p[2] > f.d + 1e-12); if (!S.length) continue; const E = new Map(); for (const f of S) { f.on = false; for (let k = 0; k < 3; k++) E.set(f.v[k] * 1e5 + f.v[(k + 1) % 3], [f.v[k], f.v[(k + 1) % 3]]); } live = live.filter(f => f.on); for (const [k, [u, w]] of E) if (!E.has(w * 1e5 + u)) add3(u, w, i); }
  return live.map(f => f.v);
}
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
  const pos = [], nrm = [], from = [], idx = [], kind = [], FAR = mul(FN, -1);
  // each face's triangles belong to the pore nearest to them: vertices are shared inside one pore's own piece only
  const face = (h, sg, part) => { const M = new Map(), get = (v, k) => { const id = v * 64 + k + 1; if (!M.has(id)) { M.set(id, pos.length / 3); pos.push(...sub(mul(P[v], 1 + h * NM), FN)); nrm.push(...mul(P[v], sg)); from.push(...(k < 0 ? sub(mul(FN, -1), FN) : sub(near[k].p, FN))); kind.push(part); } return M.get(id); };
    for (const t of T) { const m = norm(add(add(P[t[0]], P[t[1]]), P[t[2]])); let k = -1; if (dist(m, pole) < 0.34) { let b = 0.075; near.forEach((q, j) => { const d = dist(m, q.p); if (d < b) { b = d; k = j; } }); } const v = t.map(i => get(i, k)); idx.push(...(sg > 0 ? v : [v[0], v[2], v[1]])); } };
  face(WALL.half, 1, PART.outer); face(-WALL.half, -1, PART.inner);
  near.forEach((q, k) => { const R = q.n > 24 ? 8 : q.n > 16 ? 6 : 4, o = pos.length / 3, y = cross(q.p, q.x); for (let j = 0; j <= R; j++) { const f = Math.PI * j / R, rad = WALL.rim - WALL.half * Math.sin(f), h = WALL.half * Math.cos(f); for (let i = 0; i < q.n; i++) { const a = i / q.n * TAU, s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))), d = rad * NM, u = norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); pos.push(...sub(mul(u, 1 + h * NM), FN)); nrm.push(...norm(add(mul(u, Math.cos(f)), mul(s, -Math.sin(f))))); from.push(...sub(q.p, FN)); kind.push(j < R / 2 ? PART.outer : PART.inner); } } for (let j = 0; j < R; j++) for (let i = 0; i < q.n; i++) { const a = o + j * q.n + i, b = o + j * q.n + (i + 1) % q.n; idx.push(a, b, a + q.n, b, b + q.n, a + q.n); } });
  // (its own map, without a seam where anyone looks: angle and way from the focus's side, in turns of the ball)
  const [ea] = onb(pole), eb = cross(pole, ea), uv = [], tan = []; for (let i = 0; i < pos.length; i += 3) { const p = norm(add([pos[i], pos[i + 1], pos[i + 2]], FN)), x = dot(p, ea), y = dot(p, eb), l = Math.hypot(x, y) || 1e-9, t = Math.atan2(l, dot(p, pole)) / TAU; uv.push(0.5 + t * x / l, 0.5 + t * y / l); tan.push(...norm(mad(ea, p, -x))); }
  const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), uv, tan }); const n3 = noise3(77);
  let s = 0; for (let f = pos.length ? m.idx.length - 6 : 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])); s += dot(cross(sub(b, a), sub(c, a)), F.at(m.nrm, m.idx[f])); } if (s < 0) console.log('! the rims are turned');
  F.paint(m, (p, N, i) => { const e = 0.5 + 0.7 * fbm(n3, p[0] * 9, p[1] * 9, p[2] * 9, 3), o = kind[i] === PART.outer, q = dist(p, F.at(m.from, i)) / NM, k = smooth(105, 60, q); return { col: o ? mix3(mix3(lin('#6652ac'), lin('#8a78cd'), e), lin('#b3a4e6'), 0.5 * k) : mix3(mix3(lin('#4d4187'), lin('#6c5cac'), e), lin('#a99bdc'), 0.5 * k), rough: o ? 0.52 : 0.6, wet: o ? 0.4 : 0.3, part: kind[i], grain: o ? 6 : 7, strength: o ? 0.45 : 0.5 }; });
  return m;
}

// ================================================================= the pores ==
// nm, up the axis outwards. Every arm, lobe and thread is a tube round its own middle line, closed at both ends
function tubes() {
  const pos = [], nrm = [], from = [], cut = [], idx = [], col = [], part = [], uv = [], tan = [];
  const tube = (P, R, S, c, flat = 1, open = false) => {   // P: places, R: radii, S: corners; flat: how wide against high
    let u = null, o0 = -1, s = 0, T = null, v0 = 0; const n = P.length, put = (p, d, q, r) => { uv.push(s / 150 / LAPS, v0 / LAPS); tan.push(...T); pos.push(...mul(p, NM)); nrm.push(...d); from.push(...mul(q, NM)); cut.push(r * NM, 0); col.push(c); part.push(PART.pore); };
    for (let j = 0; j < n; j++) {
      T = norm(sub(P[Math.min(n - 1, j + 1)], P[Math.max(0, j - 1)])); if (j) s += dist(P[j], P[j - 1]); u = u || norm(cross(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); u = norm(mad(u, T, -dot(u, T))); const v = cross(T, u), o = pos.length / 3, end = j === 0 ? -0.6 : j === n - 1 ? 0.6 : 0;
      for (let i = 0; i < S; i++) { v0 = i / S; const a = (i + 0.5 * (j % 2)) / S * TAU, d = add(mul(u, Math.cos(a) * flat), mul(v, Math.sin(a) / flat)); put(mad(P[j], d, R[j]), norm(mad(d, T, end)), P[j], R[j] * Math.max(flat, 1 / flat)); }
      if (j) for (let i = 0; i < S; i++) { const a = o0 + i, b = o0 + (i + 1) % S, x = o + i, y = o + (i + 1) % S; if (j % 2) idx.push(a, b, x, b, y, x); else idx.push(a, b, y, a, y, x); }
      if (end && !open) { const t = pos.length / 3; put(mad(P[j], T, Math.sign(end) * R[j] * 0.75), mul(T, Math.sign(end)), P[j], R[j]); for (let i = 0; i < S; i++) { if (end < 0) idx.push(t, o + (i + 1) % S, o + i); else idx.push(t, o + i, o + (i + 1) % S); } }
      o0 = o;
    }
  };
  const done = F => { const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), cut, uv, tan }); F.normals(m, true); const n3 = noise3(5); F.paint(m, (p, N, i) => { const k = 0.5 + 0.6 * n3(p[0] * 600, p[1] * 600, p[2] * 600), h = p[1] / NM; return { col: mul(lin(col[i]), 0.82 + 0.3 * k), rough: 0.55, wet: 0.3, part: part[i], grain: 7, strength: 0.7, ao: clamp(0.55 + 0.45 * smooth(-4, 26, Math.abs(h))) }; }); return m; };
  return { tube, done, pos, nrm, from, cut, idx, col, part, uv, tan };
}
const ring8 = fn => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, at = (r, t, h) => [r * Math.cos(a + t), h, r * Math.sin(a + t)]; fn(at, k); } };
const PALE = '#d3c6ec', MID = '#a896d8', ROSE = '#ad8197', VIOLET = '#8a76c4';
// every part of it; n: how many places along an arm, S corners
function pore0(F) {
  const G = tubes(), r = rng(8); ring8((at, k) => {
    const w = () => (r() - 0.5) * 1.6;
    for (const [sg, H] of [[1, 31], [-1, 24]]) {   // the outer and the inner ring: two pieces a spoke, the head of each over the tail of the next
      G.tube([at(51, -0.30, sg * (H - 6)), at(52.5, -0.16, sg * (H - 1)), at(51.5, 0.02, sg * (H + 1)), at(49.5, 0.20, sg * (H + 2.5)), at(46.5, 0.36, sg * (H + 1)), at(44, 0.46, sg * (H - 3))], [3.0, 4.6, 5.8, 5.6, 4.6, 3.0], 7, sg > 0 ? PALE : MID);
      G.tube([at(59, 0.08, sg * (H - 9)), at(60.5, 0.22, sg * (H - 4)), at(59.5, 0.38, sg * (H - 1.5)), at(57, 0.52, sg * (H - 1)), at(54, 0.64, sg * (H - 3))], [2.8, 4.6, 5.4, 4.6, 2.8], 7, sg > 0 ? MID : VIOLET);
      G.tube([at(51, 0.04, sg * (H - 2)), at(46, 0.05, sg * (H - 11)), at(39.5, 0.06, sg * 9)], [3.8, 4, 5], 5, VIOLET);
    }
    // the inner ring: two lobes side by side, the channel between them all
    G.tube([at(37.5, -0.02, 15 + w()), at(36, 0, 8), at(35.5, 0.02, -1), at(37, 0, -12 + w())], [4.6, 7.2, 7.4, 4.8], 7, PALE); G.tube([at(38.5, 0.40, 13), at(37, 0.38, 5 + w()), at(36.5, 0.40, -5), at(38.5, 0.38, -14)], [4.8, 7.4, 7.0, 4.6], 7, MID);
    G.tube([at(39, 0.19, 3), at(48, 0.2, 1), at(57, 0.2, 0)], [5.5, 5.6, 4.4], 5, VIOLET);
    // eight threads outside, each its own way; eight arms of the basket within, to a small ring
    const a = (r() - 0.5) * 0.7, b = (r() - 0.5) * 0.8, c = 8 * r(); G.tube([at(47, 0.12, 33), at(47, 0.12 + a * 0.3, 41), at(43 - c * 0.5, 0.12 + a * 0.8, 49), at(41 - c, 0.12 + a + b * 0.4, 57), at(39 - c * 0.4, 0.12 + a + b, 66 + w())], [2.6, 2.1, 1.9, 1.8, 1.3], 5, ROSE);
    G.tube([at(47, 0.1, -25), at(44, 0.1, -38), at(37, 0.11, -55), at(29, 0.12, -72), at(23.5, 0.12, -84)], [2.9, 2.4, 2.2, 2.2, 2.6], 5, ROSE);
    G.tube([at(23, 0.12, -85), at(23, 0.12 + TAU / 32, -86), at(23, 0.12 + TAU / 16, -85.5), at(23, 0.12 + TAU * 3 / 32, -86), at(23, 0.12 + TAU / 8, -85)], [2.9, 2.6, 2.7, 2.6, 2.9], 5, ROSE);
  }); return G.done(F);
}
// a dark place in the middle, where the wall under it has no hole of its own (the set leaves it out where it has)
const lid = (G, S, r, h) => { const o = G.pos.length / 3, c = [0, h * NM, 0]; for (let i = 0; i <= S; i++) { const a = i / S * TAU; G.pos.push(...(i < S ? [r * NM * Math.cos(a), h * NM, r * NM * Math.sin(a)] : c)); G.nrm.push(0, 1, 0); G.uv.push(0, 0); G.tan.push(1, 0, 0); G.from.push(...c); G.cut.push(r * NM, 0); G.col.push('#120a24'); G.part.push(PART.lid); if (i < S) G.idx.push(o + S, o + (i + 1) % S, o + i); } };
function pore1(F) {
  const G = tubes(); ring8(at => {
    G.tube([at(52, -0.28, 26), at(53.5, 0, 32), at(49, 0.34, 32), at(45, 0.5, 26)], [3.4, 6.4, 6, 3.2], 4, PALE); G.tube([at(60, 0.12, 23), at(59.5, 0.38, 29), at(55, 0.62, 26)], [3.4, 5.6, 3.2], 3, MID);
    G.tube([at(52, -0.28, -20), at(53, 0, -25), at(45, 0.46, -21)], [3.4, 6.2, 3.2], 3, MID);
    G.tube([at(38, 0.0, 15), at(36, 0.02, 2), at(38, 0, -14)], [5.4, 7.6, 5.2], 4, PALE); G.tube([at(39, 0.4, 13), at(37, 0.38, 0), at(39, 0.4, -14)], [5.2, 7.4, 5], 4, MID);
    G.tube([at(47, 0.1, -25), at(39, 0.1, -52), at(24, 0.12, -84)], [3, 2.6, 3], 3, ROSE, 1, true); G.tube([at(24, 0.12, -84), at(24, 0.12 + TAU / 8, -84)], [3, 3], 3, ROSE, 1, true);
  }); lid(G, 12, 41, 24.6); return G.done(F);
}
function pore2(F) {   // one ring with eight swellings
  const G = tubes(), S = 16, rows = [[66, 23.6, VIOLET], [56, 35, PALE], [42, 33, PALE], [33, 24.7, '#4a3a78']], o = G.pos.length / 3; rows.forEach(([r, h, c], j) => { for (let i = 0; i < S; i++) { const a = (i + 0.25) / S * TAU, b = i % 2 ? 0 : 1, q = [54 * Math.cos(a) * NM, 28 * NM, 54 * Math.sin(a) * NM], R = r - (j === 2 ? 3 * b : 0) + (j < 2 ? 2 * b : 0), y = h - (j === 1 || j === 2 ? 7 * (1 - b) : 0), p = [R * Math.cos(a) * NM, y * NM, R * Math.sin(a) * NM]; G.pos.push(...p); G.nrm.push(0, 1, 0); G.uv.push(0.4 * i / S / LAPS, 0.1 * j / LAPS); G.tan.push(1, 0, 0); G.from.push(...q); G.cut.push(18 * NM, 0); G.col.push(b || !j || j > 2 ? c : MID); G.part.push(PART.pore); if (j) { const x = o + (j - 1) * S + i, y2 = o + (j - 1) * S + (i + 1) % S; G.idx.push(x, x + S, y2, y2, x + S, y2 + S); } } });
  const s = G.idx.length; const t = [0, 1, 2].map(k => { const i = G.idx[k]; return G.pos.slice(3 * i, 3 * i + 3); }); if (cross(sub(t[1], t[0]), sub(t[2], t[0]))[1] < 0) for (let f = 0; f < s; f += 3) [G.idx[f + 1], G.idx[f + 2]] = [G.idx[f + 2], G.idx[f + 1]];
  lid(G, 8, 35, 24.6); return G.done(F);
}
// what it is from afar, a picture from straight above: slopes (r, g) and how light it is against the skin round it (b: 106 as light, its copies' tint is 1.6 times the skin's)
function poreTop(F) { const h = 74 * NM, m = pore1(F), T = F.tile([m], { size: 96, box: [-h, -h, h, h] }), D = T.nrm.data; for (let i = 0; i < 96 * 96; i++) { const x = (i % 96) - 47.5, y = Math.floor(i / 96) - 47.5, r = Math.hypot(x, y) / 48 * 74, up = T.high[i] / NM; D[4 * i + 2] = up < 0 ? 106 : up < 25 ? 8 : Math.round(140 + 115 * smooth(25, 36, up)); if (r > 70) { D[4 * i] = D[4 * i + 1] = 128; D[4 * i + 2] = 106; } } return T.nrm; }
// from afar: a square on the skin that the shader paints
function poreDot(F) { const h = 25.2, q = 74, pos = [[-q, h, -q], [q, h, -q], [q, h, q], [-q, h, q]].flatMap(p => mul(p, NM)), m = F.mesh(pos, [0, 2, 1, 0, 3, 2], { nrm: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], from: new Array(12).fill(0), fromN: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], cut: [0, 0, 0, 0, 0, 0, 0, 0], uv: [0, 0, 1, 0, 1, 1, 0, 1], tan: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0] }); return F.paint(m, () => ({ col: [1, 1, 1], rough: 0.52, wet: 0.4, part: PART.dot, grain: 4, strength: 1 })); }
const poreAt = F => { const out = []; for (const q of pores()) { if (q.p[1] < -0.2) continue; const n3 = noise3(77), y = q.p, z = cross(q.x, y), e = 0.5 + 0.7 * fbm(n3, ...mul(sub(q.p, FN), 9), 3); out.push({ p: sub(q.p, FN), q: quatBasis(q.x, y, z), s: 1, tint: [...mul(mix3(lin('#6652ac'), lin('#8a78cd'), clamp(e)), 1.6).map(v => Math.min(1, v)), q.near ? 0.8 : 1] }); } return F.crowd(out, { of: 'nuc.pore' }); };
// ribosomes on the outer membrane near the focus: a large half and a small one, 28 nm
function ribosome(F) { const G = tubes(); G.tube([[-8, 9, 0], [-3, 12, 1], [4, 12, 0], [9, 8, 0]], [6, 10.5, 10, 5], 6, '#6a4f8c', 1.05); G.tube([[-9, 21, 2], [0, 24, 0], [9, 21, -1]], [4.5, 7, 4], 6, '#8a6aa6'); const m = G.done(F); for (let i = 0; i < F.count(m); i++) m.kind[4 * i] = PART.ribo; return m; }
const riboAt = F => { const r = rng(28), Q = pores().filter(q => q.far < 0.3), pole = norm(FN), put = [], out = []; for (let i = 0; i < 9000 && put.length < 230; i++) { const [a, b] = onb(pole), t = r() * TAU, d = 0.24 * Math.sqrt(r()); let p = norm(add(pole, add(mul(a, d * Math.cos(t)), mul(b, d * Math.sin(t))))); if (put.length && r() < 0.55) { const o = put[Math.floor(r() * put.length)], [x, y] = onb(o); p = norm(add(o, add(mul(x, 30 * NM * Math.cos(t)), mul(y, 30 * NM * Math.sin(t))))); } if (Q.some(q => dist(q.p, p) < 86 * NM) || put.some(q => dist(q, p) < 28.5 * NM)) continue; put.push(p); const [x] = onb(p), w = r() * TAU, y = cross(p, x), X = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); out.push({ p: sub(mul(p, 1 + 23 * NM), FN), q: quatBasis(X, p, cross(X, p)), s: 0.94 + 0.12 * r(), tint: [1, 1, 1, 1] }); } return F.crowd(out, { of: 'nuc.ribo' }); };

export default {
  file: 'nucleus', unit: 4e-6, uses: ['../../data/dna.bin'], sun: null,
  models: {
    'nuc.shell': {
      f32: true,
      mat: { family: 'lacquer', grain: true }, close: { px: 1200, seat: 1.4, Z: -5.2 }, levels: [{ tris: 20000, px: 8 }], closed: undefined, seen: ['two membranes and the turn between them', 'holes that are holes'],
      build(F) { const m = envelope(F); console.log('  envelope', F.tris(m)); m.ao.fill(1); return { mesh: [topDown(F, seen(F, m, F.bvh(m), { z0: -4.2, back: true, deep: 3 }))] }; },
    },
    'nuc.pore': {
      mat: { family: 'lacquer', grain: true }, close: { px: 600, seat: 1.2, Z: -6.5 }, levels: [{ tris: 5400, px: 520 }, { tris: 1100, px: 190 }, { tris: 120, px: 42 }, { tris: 2, px: 1.5 }], closed: undefined, morph: false, seen: ['eight, one by one', 'two pieces a spoke, head over tail', 'the basket'],
      build(F) { const L = [pore0(F), pore1(F), pore2(F), poreDot(F)]; return { mesh: L, crowds: { 'nuc.pores': poreAt(F) }, maps: { 'nuc.dot': { nrm: poreTop(F), q: 0.9 } }, anchors: { 'nuc.holes': pores().filter(q => q.near).flatMap(q => sub(q.p, FN)) } }; },
    },
    'nuc.ribo': {
      mat: { family: 'lacquer', grain: true }, close: { px: 60, seat: 1.2, Z: -6.4 }, levels: [{ tris: 90, px: 12 }], closed: undefined, seen: ['two halves'],
      build(F) { return { mesh: [ribosome(F)], crowds: { 'nuc.ribos': riboAt(F) } }; },
    },
    'nuc.terr': {   // the 45 others and the two nucleoli
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -5.6 }, levels: [{ tris: 28000, px: 8 }], closed: undefined,
      seen: ['one fibre to follow for a whole turn', 'gaps to look down between the clouds', 'number 4 at once', 'some pressed to the envelope'],
      build(F) {
        const all = ropes(F), L = lumps(F), B = F.bvh([...all, ...L]), rest = F.merge([...all.filter((_, i) => !chains().C[i].lit), ...L]); sky(F, rest, B, { reach: 0.085 });
        return { mesh: [topDown(F, seen(F, rest, B))], maps: { 'nuc.fibre': { nrm: threads(F), q: 0.8 } } };
      },
    },
    'nuc.four': {   // number 4 as it lies round you
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -6.0 }, levels: [{ tris: 18000, px: 8 }], closed: undefined, seen: ['one gold cloud, its fibre easy to follow'],
      build(F) { const all = ropes(F), k = chains().C.findIndex(c => c.lit), B = F.bvh(all), m = all[k]; sky(F, m, B, { reach: 0.075 }); return { mesh: [topDown(F, seen(F, m, B, { keep: p => len(p) < 0.115 && p[1] > -0.09 }))] }; },
    },
    'nuc.four.page': {   // and as it lies on a page, where the DNA in it stands turned
      mat: { family: 'lacquer', grain: true }, close: { px: 1000, seat: 1.2, Z: -6.0 }, levels: [{ tris: 18000, px: 8 }], closed: undefined, seen: ['one gold cloud, its fibre easy to follow'],
      build(F) { const all = ropes(F, true), k = chains().C.findIndex(c => c.lit), B = F.bvh(all), m = all[k]; sky(F, m, B, { reach: 0.075 }); return { mesh: [topDown(F, seen(F, m, B, { keep: p => len(p) < 0.115 && p[1] > -0.09 }))] }; },
    },
  },
};
if (process.argv[2] === 'look') {
  const t0 = Date.now(), { C, four, page } = chains(); console.log('sim', Date.now() - t0, 'ms beads', C.reduce((s, c) => s + c.P.length, 0));
  for (const c of [four, page]) { const w = c.P.slice(c.hold[0], c.hold[1]), d = c.spools.map(q => { let b = 9; for (let i = 0; i + 1 < c.P.length; i++) { const a = c.P[i], u = sub(c.P[i + 1], a), t = clamp(dot(sub(q, a), u) / dot(u, u)); b = Math.min(b, dist(q, mad(a, u, t))); } return b / c.R; }).sort((a, b) => a - b); console.log(c.page ? 'page' : 'round you', 'spools: in R', d.filter(v => v < 1).length, 'in .85R', d.filter(v => v < 0.85).length, 'of', d.length, 'worst', d.slice(-5).map(v => v.toFixed(2)).join(), 'beads', c.P.length, 'top nm', Math.max(...w.map(p => p[1] + c.R)) / NM); }
  let worst = 9, touch = 0, n = 0; C.forEach((a, i) => C.slice(i + 1).forEach(b => { let m = 9; for (const p of a.P) for (const q of b.P) { const d = dist(p, q) - a.R - b.R; if (d < m) m = d; } worst = Math.min(worst, m); n++; if (m < 0.02) touch++; })); console.log('nearest two territories, um', worst * UM, 'under .08um', touch);
  let bend = 9, self = 0, tot = 0; for (const c of C) for (let i = 1; i + 1 < c.P.length; i++) { const l = dist(c.P[i - 1], c.P[i + 1]) / c.B; if (l < bend) bend = l; tot++; for (let j = i + 4; j < c.P.length; j++) if (dist(c.P[i], c.P[j]) < 1.7 * c.R) { self++; break; } } console.log('tightest', bend.toFixed(2), 'overlapping', self, 'of', tot);
}
