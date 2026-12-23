// The park's trees, in metres about the trunk's foot (y up): horse chestnut, lime, white poplar, and a shrub.
//
// A crown is built the way it grows, in three sizes: masses (the great lobes, with air between them), clumps on each mass, leaves
// on each clump. Nothing in it is solid: what you see are sprays of leaves cut out of a picture (park-leaf.mjs), a bent card each,
// hanging as the clump is round, and a few dark ones inside. Their normals are the clump's and the crown's, not the card's, so the crown
// takes the light as one body. Sun and sky are worked out by how much crown a ray goes through. The wood grows towards the leaves: every mass's limb
// leaves the nearest wood that already goes its way, every clump's branch its limb, and each is as thick as what it bears (r^2.3
// summed at a fork). Far off a tree is a picture of itself: park-card.mjs. Sizes: 02-world.md, 3.2.
import { TAU, add, sub, mul, mad, cross, norm, dot, len, dist, mix, mix3, smooth, clamp, rng, noise3, curve, lin } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { golden } from '../../../../tools/forms/scatter.mjs';
import { mesh, count } from '../../../../tools/forms/mesh.mjs';
import { merge } from '../../../../tools/forms/join.mjs';
import { sweep } from '../../../../tools/forms/loft.mjs';
import { UV } from './park-leaf.mjs';

export const PART = { bark: 0, core: 1, leaf: 2 };
// masses: [bearing from the middle (turns), how far out, height, half width, half height]; one side of each crown is shorter
export const KIND = {
  chestnut: { high: 18, wide: 15.6, trunk: 0.56, fork: 2.7, uv: UV.chest, col: '#56782f', tip: '#8c9c44', under: '#47704c', bark: '#7a6b5b', clump: 1.55, flat: 0.62, masses: r => [...ring(r, 6, 5.8, 4.5, 2.45, 1.7, 0.02), ...ring(r, 6, 5.6, 8.6, 2.45, 1.8, 0.12), ...ring(r, 4, 4.0, 12.9, 2.35, 1.6, 0.3), [0.1, 1.3, 15.9, 2.3, 1.45], [0.6, 1.9, 14.6, 1.9, 1.4]] },
  lime: { high: 20, wide: 13, trunk: 0.46, fork: 3.4, uv: UV.lime, flat: 0.74, col: '#6a8c36', tip: '#8d9e48', under: '#66905a', bark: '#6b6055', clump: 1.42, masses: r => [...ring(r, 5, 3.5, 5.6, 2.35, 1.8, 0.05), ...ring(r, 6, 4.5, 8.8, 2.35, 2.0, 0.15), ...ring(r, 5, 3.6, 12.3, 2.3, 2.0, 0.0), ...ring(r, 3, 1.9, 15.6, 2.0, 1.9, 0.2), [0.3, 0.4, 18.2, 1.5, 1.7]] },
  poplar: { high: 24, wide: 13, trunk: 0.46, fork: 4.6, uv: UV.poplar, flat: 0.8, col: '#74895a', tip: '#a3b184', under: '#a2ad98', bark: '#b3ad9e', clump: 1.3, masses: r => [[0.03, 4.4, 9.0, 2.7, 2.5], [0.06, 4.0, 13.2, 2.4, 2.6], [0.28, 3.9, 14.4, 2.6, 2.9], [0.32, 3.0, 19.0, 2.1, 2.6], [0.36, 3.6, 10.0, 2.2, 2.2], [0.55, 4.7, 7.8, 2.6, 2.2], [0.60, 4.3, 11.8, 2.3, 2.3], [0.80, 2.8, 17.2, 2.6, 2.9], [0.84, 1.8, 21.6, 2.0, 2.3], [0.74, 2.2, 13.0, 2.3, 2.4], [0.80, 3.6, 8.6, 2.0, 1.9]] },
  // (the black pine: a bare reddish trunk, a few broad dark plates of needles, open between them)
  pine: { high: 19, wide: 11, trunk: 0.42, fork: 5.4, uv: UV.lime, flat: 0.5, col: '#4c6440', tip: '#7f8f55', under: '#4a6148', bark: '#8a6a55', clump: 1.25, masses: r => [...ring(r, 4, 3.6, 9.4, 1.9, 0.85, 0.05), ...ring(r, 5, 3.4, 12.2, 2.0, 0.95, 0.2), ...ring(r, 4, 2.7, 15.0, 1.9, 0.95, 0.0), [0.15, 0.7, 17.4, 1.9, 1.05], [0.65, 1.2, 16.4, 1.5, 0.8]] },
  shrub: { high: 2.8, wide: 4.4, trunk: 0.07, fork: 0.2, uv: UV.lime, flat: 0.8, col: '#5f8236', tip: '#95ad4c', under: '#5a8250', bark: '#5d5146', clump: 0.66, masses: r => [...ring(r, 5, 1.25, 0.75, 0.85, 0.75, 0.1), [0.2, 0.35, 1.7, 0.95, 0.8], [0.7, 0.9, 1.4, 0.7, 0.7]] },
};
function ring(r, n, out, y, w, h, a0) { return Array.from({ length: n }, (_, i) => { const a = a0 + (i + 0.5 * (r() - 0.5)) / n, k = 0.85 + 0.15 * Math.cos((a - 0.8) * TAU) + 0.16 * (r() - 0.5); return [a, out * k, y * (0.92 + 0.17 * r()), w * (0.84 + 0.30 * r()), h * (0.86 + 0.26 * r())]; }); }

// one tree's plan, the same for all that is made of it
export function plan(kind, seed) {
  const K = KIND[kind], r = rng(seed), M = K.masses(r).map(([a, o, y, w, h]) => ({ c: [o * Math.cos(a * TAU), y, o * Math.sin(a * TAU)], w, h })), mid = [0, K.high * 0.42, 0], n3 = noise3(seed + 5);
  // the clumps: spread over each mass's own surface, none where it lies in another mass or in the crown's middle
  const C = []; M.forEach((m, k) => { const R = K.clump * (0.9 + 0.25 * (m.w / 2.5)), n = Math.round(5.4 * (m.w * m.h) / (R * R)); golden(n).forEach((d, i) => { const e = norm([d[0] + 0.5 * (r() - 0.5), d[1] + 0.4 * (r() - 0.5), d[2] + 0.5 * (r() - 0.5)]), q = 0.70 + 0.24 * r(), p = [m.c[0] + e[0] * m.w * q, m.c[1] + e[1] * m.h * q, m.c[2] + e[2] * m.w * q], s = R * (0.62 + 0.55 * r()); if (p[1] < K.fork * 0.55 + 0.4) return; const deep = M.some((o, j) => j !== k && Math.hypot((p[0] - o.c[0]) / o.w, (p[1] - o.c[1]) / o.h, (p[2] - o.c[2]) / o.w) < 0.62), out = Math.hypot(p[0], (p[1] - mid[1]) * 0.7, p[2]); if (deep || out < K.wide * 0.13 || r() < 0.10) return; if (C.some(q => dist(q.c, p) < 0.62 * (q.r + s) * 0.8)) return; C.push({ c: p, r: s, m: k, tone: r(), n: n3(...mul(p, 0.4)) }); }); });
  return { kind, K, seed, M, C, mid };
}
// how much of the sun (or of a ray towards d) comes through to p: the length of the chords through balls, squeezed as the masses are
const chord = (p, d, c, rx, ry) => { const o = [(p[0] - c[0]) / rx, (p[1] - c[1]) / ry, (p[2] - c[2]) / rx], e = [d[0] / rx, d[1] / ry, d[2] / rx], a = dot(e, e), b = dot(o, e), q = dot(o, o) - 1, D = b * b - a * q; if (D <= 0) return 0; const s = Math.sqrt(D), t1 = (-b + s) / a, t0 = Math.max(0, (-b - s) / a); return t1 > 0 ? t1 - t0 : 0; };
const SKY = golden(44).filter(d => d[1] > -0.35);
export function lightAt(T, p, small = true, suns) {
  const through = d => { let s = 0, q = 0; for (const m of T.M) s += chord(p, d, m.c, m.w * 0.94, m.h * 0.94); if (small) for (const c of T.C) q += chord(p, d, c.c, c.r * 0.92, c.r * 0.8); return Math.exp(-0.17 * s - 0.33 * q); };
  let a = 0, w = 0; for (const d of SKY) { const k = 0.35 + Math.max(0, d[1]); a += k * through(d); w += k; } return { sun: through(D3_SUN), ao: a / w, suns: suns && suns.map(through) };
}

// ---- pieces ----
const cardUv = (c, u, v) => [mix(c[0], c[2], u), mix(c[1], c[3], v)];
// a card's own way, two bytes (octahedral): seen from its edge it is not drawn (sets/park.js, PARK_LEAF_MOVE)
const faceOf = n => { const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]); let x = n[0] / l, y = n[1] / l; if (n[2] < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; return [Math.round(1 + 127 * (x * 0.5 + 0.5) * 2), Math.round(1 + 127 * (y * 0.5 + 0.5) * 2)]; };
class Cards {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.ao = []; this.sun = []; this.th = []; this.k = []; this.i = []; this.x = []; }
  v(p, n, uv, o) { this.p.push(...p); this.n.push(...n); this.uv.push(...uv); this.c.push(...o.col); this.ao.push(o.ao); this.sun.push(o.sun); this.th.push(o.th); this.k.push(o.part, ...(o.face || [0, 0]), o.move); this.x.push(o.x || null); return this.p.length / 3 - 1; }
  mesh() { return mesh(this.p, this.i, { nrm: this.n, uv: Float32Array.from(this.uv), col: this.c, ao: this.ao, sun: this.sun, thick: this.th, kind: this.k }); }
}

// tree(plan, o) -> Mesh. o: wood (-1: none, 1: limbs, 2: limbs, branches, roots), leaves (sprays a clump, by its size), size (of a spray, m), inner (dark
// sprays inside a clump), bent (a spray of four triangles, not two), hang (loose hands under the outline), gain, open (lighter, and its shade more open, so that it stands beside the pictures of trees as one of them). full: also m.extra, a vertex's light from
// o.suns, its clump and the way its card faces (for the pictures of whole trees: park-card.mjs)
export function tree(T, o) {
  const { K, C, M, mid } = T, r = rng(T.seed * 7 + 3), n3 = noise3(T.seed + 11), col = lin(K.col), tip = lin(K.tip), und = lin(K.under), bk = lin(K.bark), parts = [], extra = [];
  const move = y => Math.round(255 * smooth(0.12, 1, y / K.high) ** 1.3);
  // ---- the wood ----
  const lean = [0.5 * (r() - 0.5), 0, 0.5 * (r() - 0.5)], W = o.wood, ph = r() * TAU;
  const bark = (p, a, k) => { const l = lightAt(T, p, false, o.suns), foot = 0.45 + 0.55 * smooth(-0.1, 0.8, p[1]), f = n3(p[0] * 2.5, p[1] * 0.7, p[2] * 2.5); return { col: mul(bk, (0.80 + 0.35 * f) * k), ao: clamp(l.ao * 1.15) * foot, sun: l.sun, th: 1, part: PART.bark, face: [0, 0], move: move(p[1]) * 0.5 | 0, x: [l.suns, -1, null] }; };
  // a piece of wood along a path; the bark runs along it, folded back and forth each 1.5 m, so it is never stretched
  const wood = (P, r0, r1, sides, rows, shape, k = 1) => {
    const path = P.at ? P : curve(P), L = len(sub(path.at(0), path.at(0.5))) + len(sub(path.at(0.5), path.at(1))), m = sweep(path, { sides, rows, uv: true, taper: [0, 0], section: (u, a) => mix(r0, r1, u ** 0.7) * (shape ? shape(u, a) : 1) }), n = count(m), c = UV.bark, around = Math.max(1, Math.round(TAU * r0 / 0.9)), B = new Cards(); void around;
    for (let i = 0; i < n; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], N = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]], u = m.uv[2 * i], v = m.uv[2 * i + 1] * L / 1.5, w = Math.abs(((v % 2) + 2) % 2 - 1), q = bark(p, u, k); B.v(p, N, cardUv(c, clamp(u), clamp(w)), q); } B.i = Array.from(m.idx); parts.push(B.mesh()); if (o.suns) extra.push(...B.x); };
  if (W > 0) {
    const top = [lean[0], K.fork, lean[2]], leader = curve([[0, -0.35, 0], [lean[0] * 0.2, K.fork * 0.5, lean[2] * 0.7], top, [lean[0] * 2 + 0.25, K.high * 0.40, lean[2] * 1.2 - 0.2], [lean[0] * 1.2 - 0.2, K.high * 0.62, lean[2] * 2 + 0.15], [lean[0], K.high * 0.80, lean[2]]]);
    // every limb: from the nearest wood that already goes its way
    const B = [{ at: leader.at, end: [], main: true, load: 0, kids: [], t0: 0.30 }], tan = (b, t) => norm(sub(b.at(Math.min(1, t + 0.04)), b.at(Math.max(0, t - 0.04))));
    const grow = (e, from, lo, hi, back) => { let best = null, q = 1e9; for (const b of from) for (let t = b.main ? b.t0 : lo; t <= (b.main ? 0.96 : hi); t += 0.05) { const s = b.at(t), d = sub(e, s), l = len(d), g = dot(norm(d), tan(b, t)); if (b.main && s[1] > e[1] - 0.12 * l && t > b.t0 + 0.02) continue; const c = l * (1 + back * Math.max(0, 0.75 - g) ** 2) + (b.main ? 0 : 0.3); if (c < q) { q = c; best = { b, t, s, g: tan(b, t), l }; } } const { b, t, s, g, l } = best, up = [0, 1, 0], a = mad(mad(s, g, 0.24 * l), norm(sub(e, s)), 0.14 * l), c1 = mad(mix3(s, e, 0.68), up, 0.09 * l), P = curve([s, a, c1, e]), n = { at: P.at, P, t, p: b, kids: [], load: 0, l }; b.kids.push(n); return n; };
    const order = M.map((m, i) => i).sort((a, b) => M[a].c[1] - M[b].c[1]), limbs = []; for (const i of order) { const m = M[i], n = grow(mad(m.c, norm([m.c[0], 0.2, m.c[2]]), m.w * 0.12), [...B, ...limbs.filter(l => l.l > 3.2)], 0.22, 0.62, 2.2); n.m = i; limbs.push(n); }
    const twigs = C.map(c => { const n = grow(mad(c.c, norm(sub(c.c, M[c.m].c)), -0.15 * c.r), limbs.filter(l => l.m === c.m), 0.35, 1, 1.2); n.twig = true; return n; });
    // each as thick as what it bears
    const load = b => { b.load = (b.twig ? 1 : 0.6) + b.kids.reduce((s, k) => s + load(k), 0); return b.load; }, all = load(B[0]), R = q => K.trunk * 0.86 * (q / all) ** (1 / 2.3), past = (b, t) => 0.6 + b.kids.reduce((s, k) => s + (k.t > t ? k.load : 0), 0);
    const n14 = noise3(T.seed + 31), S = o.sides || 9, ridge = (u, a) => { const y = u * K.high * 0.86; return (1 + 0.80 * Math.exp(-Math.max(0, y + 0.1) * 1.5) * (0.75 + 0.42 * Math.cos(5 * a + ph))) * (1 + 0.10 * n14(Math.cos(a) * 3.1 + y * 0.10, Math.sin(a) * 3.1, y * 0.30)); };
    // the trunk: heavy to the fork, then the leader, no thicker than what still hangs on it
    const rows = W > 1 ? [0, 0.018, 0.035, 0.06, 0.09, 0.13, 0.18, 0.24, 0.32, 0.42, 0.55, 0.7, 0.85, 1] : [0, 0.05, 0.14, 0.3, 0.6, 1]; wood(leader, 1, 1, S, rows, (u, a) => Math.max(0.05, u < 0.26 ? K.trunk * (1 - 0.35 * u) : Math.min(K.trunk * 0.92, R(past(B[0], u)))) * ridge(u, a));
    if (W > 1) for (let i = 0; i < 5; i++) { const a = (-ph + i * TAU + 0.5 * (r() - 0.5)) / 5, d = [Math.cos(a), 0, Math.sin(a)], q = [-d[2], 0, d[0]], b = 0.35 * (r() - 0.5), l = 1.05 + 0.6 * r(); wood([mad([0, 0.62, 0], d, K.trunk * 0.62), mad([0, 0.17, 0], d, K.trunk * 1.35), mad(mad([0, -0.02, 0], d, l), q, b), mad(mad([0, -0.24, 0], d, l * 1.35), q, 2 * b)], 0.24, 0.07, 6, 3, null, 0.92); }
    const nek = u => 1 + 0.5 * Math.exp(-u * 16);
    for (const l of limbs) { const r0 = clamp(R(l.load), 0.055, K.trunk * 0.62); wood(l.P, r0, Math.max(0.035, r0 * 0.34), W > 1 ? 7 : 4, W > 1 ? [0, 0.07, 0.2, 0.4, 0.62, 0.82, 1] : [0, 0.4, 1], W > 1 ? nek : null); }
    if (W > 1) for (const l of twigs) if (l.l > 0.5) wood(l.P, R(l.load) * 0.62, 0.018, 4, [0, 0.35, 0.7, 1], null, 0.88);
  }
  // ---- the sprays: on each clump's skin, the way out and down; more of them outside the crown than inside ----
  const B = new Cards(), uvs = K.uv, size = o.size; let turn = 0;
  const shade = (p, k, tone) => { const l = lightAt(T, p, true, o.suns); return { l, col: mix3(mix3(und, col, smooth(-0.6, 0.3, k)), tip, 0.46 * smooth(0.25, 1, k) * (0.4 + 0.6 * tone)) }; };
  const nose = (p, b) => { const a = norm([(p[0] - b.c[0]) / b.r, (p[1] - b.c[1]) / b.h, (p[2] - b.c[2]) / b.r]), g = norm([p[0] - mid[0], (p[1] - mid[1]) * 0.75, p[2] - mid[2]]); return norm([0.62 * a[0] + 0.38 * g[0], 0.62 * a[1] + 0.38 * g[1] + 0.22, 0.62 * a[2] + 0.38 * g[2]]); };
  const spray = (b, bi, cc, face, dn, S, cell, k0, deep) => {
    const sd = norm(cross(dn, face)), flip = r() < 0.5, tone = r(), bend = 0.16 * S, fc = faceOf(face), pt = (u, v) => mad(mad(mad(cc, sd, (u - 0.5) * S), dn, (v - 0.5) * S), face, bend * (1 - 4 * (u - 0.5) ** 2) - (v - 0.2) * (v - 0.2) * 0.42 * S);
    const out = (u, v) => { const p = pt(u, v), N = nose(p, b), q = shade(p, N[1], 0.5 * tone + 0.5 * b.tone), nn = norm(add(mul(N, 0.72), mul(face, 0.45))), k = (0.76 + 0.46 * tone + 0.14 * (b.tone - 0.5)) * k0; return B.v(p, nn, cardUv(cell, flip ? 1 - u : u, v), { col: mul(q.col, k * (o.gain || 1)), ao: q.l.ao ** (o.open || 1) * deep, sun: q.l.sun ** (o.open || 1) * deep, th: 0.18 + 0.72 * (1 - (1 - q.l.ao) ** 1.6), part: PART.leaf, face: fc, move: move(p[1]), x: [q.l.suns, bi, face] }); };
    if (o.bent) { const a = [out(0, 0), out(0.5, 0), out(1, 0)], e = [out(0, 1), out(0.5, 1), out(1, 1)]; B.i.push(a[0], e[0], e[1], a[0], e[1], a[1], a[1], e[1], e[2], a[1], e[2], a[2]); } else { const a = out(0, 0), b1 = out(1, 0), c = out(1, 1), e = out(0, 1); B.i.push(a, e, c, a, c, b1); }
  };
  C.forEach((c, bi) => {
    const b = { ...c, h: c.r * K.flat }, n = Math.max(3, Math.round(o.leaves * (b.r * b.h) / 2.0));
    golden(n).forEach(d0 => {
      const d = norm([d0[0] + 0.35 * (r() - 0.5), d0[1] + 0.35 * (r() - 0.5), d0[2] + 0.35 * (r() - 0.5)]), c0 = [b.c[0] + d[0] * b.r, b.c[1] + d[1] * b.h, b.c[2] + d[2] * b.r], g = norm([c0[0] - mid[0], (c0[1] - mid[1]) * 0.75, c0[2] - mid[2]]); if (dot(d, g) < -0.25 && r() < 0.7) return;
      const c1 = mad(c0, d, (r() - 0.80) * 0.5 * b.r), S = size * (0.68 + 0.60 * r()), face = norm([d[0] + 0.8 * (r() - 0.5), d[1] + 0.25 + 0.7 * (r() - 0.5), d[2] + 0.8 * (r() - 0.5)]);
      let dn = [g[0] * 0.55, -1, g[2] * 0.55]; dn = mad(dn, face, -dot(dn, face)); if (len(dn) < 0.2) dn = [g[0], 0, g[2]]; dn = norm(mad(norm(dn), cross(face, norm(dn)), 0.9 * (r() - 0.5)));
      spray(b, bi, mad(mad(c1, d, -0.10 * S), dn, 0.10 * S), face, dn, S, uvs[turn++ % uvs.length], 1, 1);
    });
    // (inside: leaves in the dark, not a solid thing)
    for (let i = 0; i < (o.inner || 0); i++) { const a = r() * TAU, face = norm([Math.cos(a), 0.9 * (r() - 0.2), Math.sin(a)]), dn = norm(mad([0, -1, 0], face, face[1])); spray(b, bi, add(b.c, [0.3 * b.r * (r() - 0.5), 0.1 * b.h, 0.3 * b.r * (r() - 0.5)]), face, dn, b.r * (1.35 + 0.3 * r()), uvs[turn++ % uvs.length], 0.62, 0.55); }
    // (hands that hang from the clump's lower rim: they break the outline)
    for (let i = 0; i < (o.hang || 0); i++) { const a = r() * TAU, d = [Math.cos(a), -0.25, Math.sin(a)], g = norm([b.c[0], 0, b.c[2]]); if (dot(d, g) < -0.3) continue; const S = size * (0.42 + 0.25 * r()), face = norm([d[0], 0.25 * (r() - 0.3), d[2]]), dn = norm(mad([0, -1, 0], face, face[1])); spray(b, bi, mad(add(b.c, [d[0] * b.r * 0.96, -b.h * (0.45 + 0.5 * r()), d[2] * b.r * 0.96]), dn, 0.3 * S), face, dn, S, uvs[turn++ % uvs.length], 1.05, 1); }
  });
  parts.push(B.mesh()); if (o.suns) extra.push(...B.x); const m = merge(parts); delete m.tan; delete m.cut; m.thickMax = 1; if (o.suns) m.extra = extra; return m;
}
export const LEVELS = {
  hero: { wood: 2, sides: 16, leaves: 30, size: 0.86, inner: 3, hang: 4, gain: 1.45, open: 0.7 },
  t1: { wood: 1, sides: 6, leaves: 11, size: 1.32, inner: 2, gain: 1.3, open: 0.8 },
  bake: { wood: 1, sides: 9, leaves: 26, size: 1.0, bent: true, inner: 4, hang: 3 },
  bush: { wood: -1, leaves: 60, size: 0.55, inner: 3 },
};
