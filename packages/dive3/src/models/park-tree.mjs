// The park's trees, in metres about the trunk's foot (y up): horse chestnut, lime, white poplar, and a shrub.
//
// A crown is built the way it grows, in three sizes that every level shares: masses (the great lobes, one a limb, with air between
// them), clumps on each mass, leaves on each clump. What is solid is small: a dark core in each clump. What you see are sprays of
// leaves (park-leaf.mjs), a bent card each, hanging as the clump is round. Their normals are the clump's and the crown's, not the
// card's, so the crown takes the light as one body. Sun and sky are worked out by how much crown a ray goes through: through
// the masses for the great light and dark, through the clumps for the small. Sizes: 02-world.md, 3.2.
import { TAU, D3_SUN, add, sub, mul, mad, cross, norm, dot, len, dist, mix, mix3, smooth, clamp, rng, noise3, curve, lin } from '../../../../tools/forms/math.mjs';
import { golden } from '../../../../tools/forms/scatter.mjs';
import { mesh, count } from '../../../../tools/forms/mesh.mjs';
import { merge } from '../../../../tools/forms/join.mjs';
import { sweep } from '../../../../tools/forms/loft.mjs';
import { UV } from './park-leaf.mjs';

export const PART = { bark: 0, core: 1, leaf: 2 };
// masses: [bearing from the middle (turns), how far out, height, half width, half height]; one side of each crown is shorter
export const KIND = {
  chestnut: { high: 18, wide: 15.6, trunk: 0.52, fork: 3.0, uv: UV.chest, far: UV.lime, col: '#56782f', tip: '#8a9a45', under: '#47704c', bark: '#6e6052', clump: 1.62, flat: 0.66, masses: r => [...ring(r, 6, 5.5, 5.2, 2.5, 1.75, 0.02), ...ring(r, 7, 5.9, 8.9, 2.45, 1.9, 0.11), ...ring(r, 5, 4.2, 12.6, 2.45, 1.85, 0.3), [0.1, 1.2, 15.5, 2.5, 1.7], [0.55, 1.5, 14.9, 2.2, 1.6], [0.6, 1.6, 7.6, 2.4, 2.2]] },
  lime: { high: 20, wide: 11, trunk: 0.42, fork: 2.6, uv: UV.lime, flat: 0.8, col: '#688a35', tip: '#a0ac50', under: '#6b9358', bark: '#655a50', clump: 1.45, masses: r => [...ring(r, 5, 3.3, 4.9, 2.3, 2.4, 0.05), ...ring(r, 5, 3.5, 9.2, 2.3, 2.6, 0.15), ...ring(r, 4, 2.2, 13.9, 2.0, 2.4, 0.0), [0.3, 0.45, 17.6, 1.7, 2.3]] },
  poplar: { high: 24, wide: 12.5, trunk: 0.5, fork: 5.2, uv: UV.poplar, flat: 0.85, col: '#6f8752', tip: '#97a873', under: '#8d9c7e', bark: '#a39d8e', clump: 1.4, masses: r => [[0.05, 3.7, 10.6, 2.3, 2.9], [0.08, 2.7, 15.2, 2.0, 2.6], [0.40, 3.4, 12.2, 2.2, 3.0], [0.43, 3.6, 17.0, 1.7, 2.3], [0.72, 3.2, 9.0, 2.2, 2.5], [0.76, 2.2, 13.4, 2.1, 2.8], [0.70, 1.4, 17.4, 2.2, 2.9], [0.15, 1.1, 18.6, 2.1, 2.6], [0.62, 0.6, 20.2, 2.2, 2.9], [0.22, 1.0, 7.4, 2.0, 2.0]] },
  shrub: { high: 2.6, wide: 4, trunk: 0.07, fork: 0.3, uv: UV.lime, flat: 0.8, col: '#5c7f34', tip: '#93ad4a', under: '#5a8250', bark: '#5d5146', clump: 0.62, masses: r => [...ring(r, 4, 1.05, 0.95, 0.85, 0.8, 0.1), [0.2, 0.3, 1.75, 0.95, 0.8]] },
};
function ring(r, n, out, y, w, h, a0) { return Array.from({ length: n }, (_, i) => { const a = a0 + (i + 0.55 * (r() - 0.5)) / n, k = 0.84 + 0.16 * Math.cos((a - 0.8) * TAU) + 0.16 * (r() - 0.5); return [a, out * k, y * (0.92 + 0.17 * r()), w * (0.86 + 0.26 * r()), h * (0.86 + 0.26 * r())]; }); }

// one tree's plan, the same for all its levels
export function plan(kind, seed) {
  const K = KIND[kind], r = rng(seed), M = K.masses(r).map(([a, o, y, w, h]) => ({ c: [o * Math.cos(a * TAU), y, o * Math.sin(a * TAU)], w, h })), mid = [0, K.high * 0.42, 0], n3 = noise3(seed + 5);
  // the clumps: spread over each mass's own surface, none where it lies in another mass or in the crown's middle
  const C = []; M.forEach((m, k) => { const R = K.clump * (0.9 + 0.25 * (m.w / 2.5)), n = Math.round(5.2 * (m.w * m.h) / (R * R)); golden(n).forEach((d, i) => { const e = norm([d[0] + 0.5 * (r() - 0.5), d[1] + 0.4 * (r() - 0.5), d[2] + 0.5 * (r() - 0.5)]), q = 0.70 + 0.20 * r(), p = [m.c[0] + e[0] * m.w * q, m.c[1] + e[1] * m.h * q, m.c[2] + e[2] * m.w * q], s = R * (0.68 + 0.50 * r()); if (p[1] < K.fork * 0.55 + 0.4) return; const deep = M.some((o, j) => j !== k && Math.hypot((p[0] - o.c[0]) / o.w, (p[1] - o.c[1]) / o.h, (p[2] - o.c[2]) / o.w) < 0.62), out = Math.hypot(p[0], (p[1] - mid[1]) * 0.7, p[2]); if (deep || out < K.wide * 0.13 || r() < 0.10) return; if (C.some(q => dist(q.c, p) < 0.62 * (q.r + s) * 0.8)) return; C.push({ c: p, r: s, m: k, tone: r(), n: n3(...mul(p, 0.4)) }); }); });
  return { kind, K, seed, M, C, mid };
}
// how much of the sun (or of a ray towards d) comes through to p: the length of the chords through balls, squeezed as the masses are
const chord = (p, d, c, rx, ry) => { const o = [(p[0] - c[0]) / rx, (p[1] - c[1]) / ry, (p[2] - c[2]) / rx], e = [d[0] / rx, d[1] / ry, d[2] / rx], a = dot(e, e), b = dot(o, e), q = dot(o, o) - 1, D = b * b - a * q; if (D <= 0) return 0; const s = Math.sqrt(D), t1 = (-b + s) / a, t0 = Math.max(0, (-b - s) / a); return t1 > 0 ? t1 - t0 : 0; };
const SKY = golden(44).filter(d => d[1] > -0.35);
export function lightAt(T, p, small = true) {
  const through = d => { let s = 0, q = 0; for (const m of T.M) s += chord(p, d, m.c, m.w * 0.94, m.h * 0.94); if (small) for (const c of T.C) q += chord(p, d, c.c, c.r * 0.92, c.r * 0.8); return Math.exp(-0.17 * s - 0.33 * q); };
  let a = 0, w = 0; for (const d of SKY) { const k = 0.35 + Math.max(0, d[1]); a += k * through(d); w += k; } return { sun: through(D3_SUN), ao: a / w };
}

// ---- pieces ----
const cardUv = (c, u, v) => [mix(c[0], c[2], u), mix(c[1], c[3], v)];
// a card's own way, two bytes (octahedral): seen from its edge it is not drawn (sets/park.js, PARK_LEAF_MOVE)
const faceOf = n => { const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]); let x = n[0] / l, y = n[1] / l; if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; return [Math.round(1 + 127 * (x * 0.5 + 0.5) * 2), Math.round(1 + 127 * (y * 0.5 + 0.5) * 2)]; };
class Cards {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.ao = []; this.sun = []; this.th = []; this.k = []; this.i = []; }
  v(p, n, uv, o) { this.p.push(...p); this.n.push(...n); this.uv.push(...uv); this.c.push(...o.col); this.ao.push(o.ao); this.sun.push(o.sun); this.th.push(o.th); this.k.push(o.part, ...(o.face || [0, 0]), o.move); return this.p.length / 3 - 1; }
  mesh() { return mesh(this.p, this.i, { nrm: this.n, uv: Float32Array.from(this.uv), col: this.c, ao: this.ao, sun: this.sun, thick: this.th, kind: this.k }); }
}
const setUv = (m, c, part, fn, move) => { const n = count(m); if (!m.uv) m.uv = new Float32Array(2 * n); for (let i = 0; i < n; i++) { const [u, v] = [m.uv[2 * i], m.uv[2 * i + 1]], q = cardUv(c, clamp(u), clamp(v)); m.uv[2 * i] = q[0]; m.uv[2 * i + 1] = q[1]; const o = fn([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]], i); m.col.set(o.col, 3 * i); m.ao[i] = o.ao; m.sun[i] = o.sun; m.thick[i] = 1; m.kind.set([part, 0, 0, move ? move(m.pos[3 * i + 1]) : 0], 4 * i); m.rough[i] = 1; } for (const k of ['tan', 'cut', 'ring', 'face', 'pig']) delete m[k]; return m; };
// wood along a path; the grain runs along it
function limb(P, r0, r1, sides, rows, shape) { return sweep(curve(P), { sides, rows, uv: true, taper: [0, 0], section: (u, a) => { const q = mix(r0, r1, u ** 0.8) * (shape ? shape(u, a) : 1); return q; } }); }

// tree(plan, o) -> Mesh. o: wood (0: a post, 1: limbs too, 2: limbs and branches), leaves (sprays a clump, by its size), size (of a spray, m), core
// (sides of a clump's solid middle, 0: none; 4 or 5), whole: true puts everything on the masses instead of the clumps
export function tree(T, o) {
  const { K, C, M, mid } = T, r = rng(T.seed * 7 + 3), n3 = noise3(T.seed + 11), col = lin(K.col), tip = lin(K.tip), und = lin(K.under), bk = lin(K.bark), parts = [];
  const W = o.wood; const move = y => Math.round(255 * smooth(0.12, 1, y / K.high) ** 1.3);
  // ---- the wood: a trunk with a flared foot, a limb to every mass, a branch to every clump ----
  const lean = [0.25 * (r() - 0.5), 0, 0.25 * (r() - 0.5)], top = [lean[0] * 2, K.fork, lean[2] * 2], bark = (p, N) => { const l = lightAt(T, p, false), g = smooth(0, 0.9, p[1]) * 0.45 + 0.55; return { col: mul(bk, 0.85 + 0.3 * n3(p[0] * 3, p[1], p[2] * 3)), ao: clamp(l.ao * 1.15) * g, sun: l.sun }; };
  const wood = (m, dark = 1) => parts.push(setUv(m, UV.bark, PART.bark, (p, N) => { const b = bark(p, N); return { ...b, ao: b.ao * dark }; }, y => 0.5 * move(y)));
  const ph = r() * TAU, flare = (u, a) => 1 + 0.95 * Math.exp(-u * 7) * (1 + 0.32 * Math.cos(5 * a + ph)) + 0.05 * Math.cos(3 * a + ph * 2);
  const up1 = [top[0] * 1.6 + 0.2, K.high * 0.42, top[2] * 1.6], up2 = [0.35 * (r() - 0.5) + top[0], K.high * 0.74, 0.3 * (r() - 0.5)];
  if (W >= 0) wood(limb([[0, -0.25, 0], [lean[0] * 0.6, K.fork * 0.45, lean[2] * 0.6], top, ...(W ? [up1, up2] : [])], K.trunk, W ? 0.07 : K.trunk * 0.8, o.sides || 10, W > 1 ? [0, 0.02, 0.05, 0.1, 0.18, 0.3, 0.5, 0.75, 1] : W ? [0, 0.06, 0.2, 0.5, 1] : 1, W ? (u, a) => flare(u * 1.6, a) : null));
  const from = M.map((m, k) => { const f = clamp((m.c[1] - m.h * 1.2 - K.fork) / (K.high * 0.55), 0, 0.85), s = [mix(top[0], up2[0], f), mix(K.fork * 0.94, up2[1], f), mix(top[2], up2[2], f)], e = mad(m.c, norm([m.c[0], 0, m.c[2]]), m.w * 0.15), b = [mix(s[0], e[0], 0.55), mix(s[1], e[1], 0.42) - 0.35, mix(s[2], e[2], 0.55)]; return { s, b, e, k }; });
  if (W > 0) for (const L of from) { const q = Math.min(1, M[L.k].w / 2.6); wood(limb([L.s, L.b, L.e], K.trunk * 0.40 * q, K.trunk * 0.09, W > 1 ? 6 : 4, W > 1 ? 5 : 2)); }
  if (W > 1) C.forEach((c, i) => { const L = from[c.m], P = curve([L.s, L.b, L.e]), f = 0.55 + 0.4 * r(), s = P.at(f), e = mad(c.c, sub(c.c, s), -0.10), h = mix3(s, e, 0.5); h[1] += 0.12 * dist(s, e); wood(limb([s, h, e], K.trunk * 0.10, 0.025, 4, 2), 0.9); });
  // ---- the solid middles ----
  const balls = o.far ? [{ c: [0, K.high * 0.52, 0], r: K.wide * 0.33, h: K.high * 0.33, tone: 0.5 }] : o.whole ? M.map((m, i) => ({ c: m.c, r: m.w, h: m.h, tone: r(), m: i })) : C.map(c => ({ ...c, h: c.r * K.flat })), B = new Cards(), fill = o.fill || 0.72;
  const shade = (p, k, tone) => { const l = lightAt(T, p, !o.whole); return { l, col: mix3(mix3(und, col, smooth(-0.6, 0.3, k)), tip, 0.42 * smooth(0.25, 1, k) * (0.4 + 0.6 * tone)) }; };
  const nose = (p, b) => { const a = norm([(p[0] - b.c[0]) / b.r, (p[1] - b.c[1]) / b.h, (p[2] - b.c[2]) / b.r]), g = norm([p[0] - mid[0], (p[1] - mid[1]) * 0.75, p[2] - mid[2]]); return { a, n: norm([0.62 * a[0] + 0.38 * g[0], 0.62 * a[1] + 0.38 * g[1] + 0.22, 0.62 * a[2] + 0.38 * g[2]]) }; };
  // (one a clump near by, one a mass further off, one for the whole crown in the distance)
  const crown = [{ c: mid.map((v, i) => (i === 1 ? K.high * 0.50 : v)), r: K.wide * 0.36, h: K.high * 0.36, tone: 0.4 }], cores = o.solid === 'crown' ? crown : o.solid === 'mass' ? M.map(m => ({ c: m.c, r: m.w, h: m.h, tone: 0.5 })) : balls;
  if (o.core) for (const b of cores) {
    const s = o.core, rows = s > 5 ? 4 : 3, id = [], tn = r() * TAU;
    for (let j = 0; j <= rows; j++) { const v = Math.PI * j / rows, many = j === 0 || j === rows ? 1 : s, R = []; for (let i = 0; i < many; i++) { const a = tn + (i + 0.5 * (j % 2)) / s * TAU, d = [Math.sin(v) * Math.cos(a), Math.cos(v), Math.sin(v) * Math.sin(a)], q = fill * (1 + 0.24 * n3(b.c[0] + d[0] * 1.1, b.c[1] + d[1] * 1.1, b.c[2] + d[2] * 1.1)), p = [b.c[0] + d[0] * b.r * q, b.c[1] + d[1] * b.h * q, b.c[2] + d[2] * b.r * q], N = nose(p, b), S = shade(p, N.n[1], b.tone), k = o.dark || 0.55; R.push(B.v(p, N.n, cardUv(UV.dense, 0.5 + 0.48 * d[0], 0.5 + 0.48 * (0.75 * d[1] + 0.66 * d[2])), { col: mul(S.col, k), ao: S.l.ao * 0.8, sun: S.l.sun, th: 1, part: PART.core, move: move(p[1]) })); } id.push(R); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < s; i++) { const g = (R, k) => R[k % R.length], a = g(id[j], i), c = g(id[j], i + 1), d = g(id[j + 1], i), e = g(id[j + 1], i + 1), odd = j % 2; if (j === 0) B.i.push(a, g(id[1], i + 1), g(id[1], i)); else if (j === rows - 1) B.i.push(a, c, id[rows][0]); else if (odd) B.i.push(a, c, g(id[j + 1], i + 1), a, g(id[j + 1], i + 1), d); else B.i.push(a, c, d, c, e, d); }
  }
  // ---- the sprays: on each ball's skin, the way out and down; more of them outside the crown than inside ----
  const uvs = o.size > 2 && K.far ? K.far : K.uv, size = o.size; let turn = 0;
  for (const b of balls) {
    const n = o.far || Math.max(3, Math.round(o.leaves * (b.r * b.h) / (o.whole ? 6.2 : 2.2)));
    golden(n).forEach((d0, i) => {
      const d = norm([d0[0] + 0.35 * (r() - 0.5), d0[1] + 0.35 * (r() - 0.5), d0[2] + 0.35 * (r() - 0.5)]), c0 = [b.c[0] + d[0] * b.r, b.c[1] + d[1] * b.h, b.c[2] + d[2] * b.r], g = norm([c0[0] - mid[0], (c0[1] - mid[1]) * 0.75, c0[2] - mid[2]]); if (dot(d, g) < -0.25 && r() < 0.75) return;
      const c1 = mad(c0, d, (r() - 0.86) * 0.42 * b.r * (o.whole ? 0.3 : 1)); const S = size * (0.70 + 0.55 * r()) * (o.whole ? 1 : 0.7 + 0.3 * b.r / K.clump), face = norm([d[0] + 0.7 * (r() - 0.5), d[1] + 0.25 + 0.6 * (r() - 0.5), d[2] + 0.7 * (r() - 0.5)]);
      // (down along the skin: where the clump is flat, outwards)
      let dn = sub([g[0] * 0.55, -1, g[2] * 0.55], [0, 0, 0]); dn = mad(dn, face, -dot(dn, face)); if (len(dn) < 0.2) dn = [g[0], 0, g[2]]; dn = norm(mad(norm(dn), cross(face, norm(dn)), 0.9 * (r() - 0.5))); const sd = norm(cross(dn, face)), cc = mad(mad(c1, d, -0.10 * S), dn, 0.10 * S), cell = uvs[turn++ % uvs.length], flip = r() < 0.5, tone = r(), bend = 0.16 * S, fc = faceOf(face);
      const pt = (u, v) => mad(mad(mad(cc, sd, (u - 0.5) * S), dn, (v - 0.5) * S), face, bend * (1 - 4 * (u - 0.5) ** 2) - (v - 0.2) * (v - 0.2) * 0.42 * S);
      const out = (u, v) => { const p = pt(u, v), N = nose(p, b), q = shade(p, N.n[1], 0.5 * tone + 0.5 * b.tone), nn = norm(add(mul(N.n, 0.72), mul(face, 0.45))), k = 0.76 + 0.46 * tone + 0.14 * (b.tone - 0.5); return B.v(p, nn, cardUv(cell, flip ? 1 - u : u, v), { col: mul(q.col, k), ao: q.l.ao, sun: q.l.sun, th: 0.12 + 0.6 * (1 - q.l.ao) ** 2, part: PART.leaf, face: fc, move: move(p[1]) }); };
      if (o.bent) { const a = [out(0, 0), out(0.5, 0), out(1, 0)], e = [out(0, 1), out(0.5, 1), out(1, 1)]; B.i.push(a[0], e[0], e[1], a[0], e[1], a[1], a[1], e[1], e[2], a[1], e[2], a[2]); } else { const a = out(0, 0), b1 = out(1, 0), c = out(1, 1), e = out(0, 1); B.i.push(a, e, c, a, c, b1); }
    });
  }
  parts.push(B.mesh()); const m = merge(parts); delete m.tan; delete m.cut; m.thickMax = 1; return m;
}
export const LEVELS = {
  hero: { wood: 2, sides: 14, core: 5, leaves: 16, size: 1.42, bent: true, fill: 0.55, dark: 0.36 },
  t1: { wood: 1, sides: 5, core: 4, solid: 'mass', leaves: 2.6, size: 3.1, fill: 0.62 },
  t2: { wood: 0, sides: 3, core: 4, solid: 'crown', dark: 0.42, whole: true, leaves: 2.4, size: 4.8, fill: 0.64 },
  bush: { wood: -1, core: 4, solid: 'crown', dark: 0.4, whole: true, leaves: 26, size: 1.25, fill: 0.9 },
  t3: { wood: -1, core: 3, solid: 'crown', dark: 0.45, whole: true, far: 8, size: 8.4, fill: 0.72 },
};
