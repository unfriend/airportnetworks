// Proof two: a mitochondrion, one unit a thousandth of a millimetre. Two walls with a gap between them, each with its own
// thickness; folds of the inner one that reach in and stop short, each a pocket with two skins and a hollow of its own on
// a foot narrower than itself. Whole and with solid folds, for the shader's cut (aCut), and opened, with a real lid on the cut (slice).
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, len, mix, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../math.mjs';

// a body: length, radius, the bend of its axis, (k2 + k3 x) x x to
// the side `turn` degrees from upright, its waist and dents [x, angle, depth, width], its folds
// [x, side in degrees from upright, reach over the width, lean, bow]. No two neighbours alike; every third from across
export const BEAN = {
  long: 1.8, radius: 0.4, k2: 0.17, k3: 0.035, turn: 74, waist: [0.22, 0.06, 0.26], dents: [[-0.36, 1.9, 0.026, 0.24], [0.5, 4.5, 0.030, 0.2]],
  folds: [[-0.665, 82, 0.60, 0.05, -0.07], [-0.48, 101, 0.78, -0.05, 0.07], [-0.285, -86, 0.70, 0.04, -0.05], [-0.085, 95, 0.83, 0.05, 0.02], [0.115, 78, 0.66, -0.05, 0.08], [0.305, -97, 0.80, -0.05, -0.02], [0.495, 84, 0.72, 0.05, -0.06], [0.675, 104, 0.55, -0.04, 0.02]],
};
const even = n => Array.from({ length: n + 1 }, (_, i) => mix(i / n, (1 - Math.cos(Math.PI * i / n)) / 2, 0.6));   // (steps packed at both ends: a fold's round corners)
const SKIN = 0.021, GAP = 0.026, FOLD = 0.047, HOLLOW = 0.016;   // a wall, the gap between the two, a fold, its hollow

export function mitochondrion(F, body = BEAN, { rows = 38, sides = 40, seed = 3, hollow = true } = {}) {
  const { long, radius, k2, k3, turn, waist, dents, folds } = body, H = long / 2, n = noise3(seed), b0 = turn * D2R, By = Math.cos(b0), Bz = Math.sin(b0), axis = x => { const f = (k2 + k3 * x) * x * x; return [x, f * By, f * Bz]; }, across = x => norm([-(2 * k2 * x + 3 * k3 * x * x), By, Bz]), third = [0, -Bz, By];
  const rad = x => { const t = clamp(Math.abs(x) / H); return radius * (1 - t ** 3.1) ** (1 / 2.05) * (1 - waist[1] * bell((x - waist[0]) / waist[2])) * (1 + 0.03 * x / H); };
  const outer = (x, a) => { let r = rad(x); if (r > 1e-6) { for (const [dx, da, dd, w] of dents) { const e = Math.atan2(Math.sin(a - da), Math.cos(a - da)) * radius; r -= dd * bell(Math.hypot(x - dx, e) / w); } r += 0.009 * fbm(n, x * 3.1, Math.cos(a) * 1.3, Math.sin(a) * 1.3, 3) * Math.min(1, r / radius * 1.5); } const Y = across(x); return add(axis(x), add(mul(Y, r * Math.cos(a)), mul(third, r * Math.sin(a)))); };
  // a skin `d` inside the outer one, along the outer one's own normal
  const X = t => -H * Math.cos(Math.PI * t), skin = (d, t, a) => { const e = 1e-3; if (t < 1e-9 || t > 1 - 1e-9) return add(axis(X(t)), mul(norm(cross(across(X(t)), third)), Math.sign(0.5 - t) * d)); const p = outer(X(t), a), N = norm(cross(sub(outer(X(t), a + e), outer(X(t), a - e)), sub(outer(X(t + e * Math.min(1, 40 * t)), a), outer(X(t - e * Math.min(1, 40 * t)), a)))), o = dot(N, sub(p, axis(X(t)))) < 0 ? 1 : -1; return mad(p, N, o * d); };
  const wall = (d0, d1, colour, part) => { const mk = (d, inside) => F.loft({ rows, sides, inside, wall: d1 - d0, at: (t, a) => skin(d, t, a) }), m = F.merge([mk(d0, false), mk(d1, true)]); return colour(m, part); };
  // ---- colours: the outer wall sea green, the inner one and its folds amber, paler at a fold's edge ----
  const sea = lin('#4fa69a'), deep = lin('#2b7f7c'), amber = lin('#e2953c'), honey = lin('#f3bd6a'), rust = lin('#b2602b');
  const tint = (a, b, wet, grain) => (m, part) => F.paint(m, (p, N) => { const k = 0.5 + 0.5 * fbm(n, p[0] * 4.2, p[1] * 4.2, p[2] * 4.2, 3), s = 0.5 + 0.5 * fbm(n, p[0] * 17, p[1] * 17, p[2] * 17, 2); return { col: mul(mix3(a, b, smooth(0.25, 0.8, k)), 0.9 + 0.2 * s), rough: 0.36 + 0.1 * s, wet, part, grain, strength: 0.6 }; });
  const omm = wall(0, SKIN, tint(sea, deep, 0.7, 6), 0), imm = wall(SKIN + GAP, SKIN * 2 + GAP, tint(amber, rust, 0.55, 6), 1);
  // ---- a fold: a plate in the round section of the inner wall, out of a foot 35 degrees either side; its free edge is
  // swollen, its corners round, its sides stay off the wall. Coordinates in that section: a across, b from the wall (-1) in
  const inX = SKIN * 2 + GAP, place = (x, s, a, b) => { const r = Math.max(0.02, rad(x) - inX + 0.006), Y = across(x), u = mad(mul(Y, Math.cos(s)), third, Math.sin(s)), v = mad(mul(Y, -Math.sin(s)), third, Math.cos(s)); return add(axis(x), add(mul(u, -b * r), mul(v, a * r))); };
  const fold = ([x0, side, reach, lean, bow], i) => {
    const s = (side - turn) * D2R, f0 = (33 + 5 * n(i, 1.3, 0)) * D2R, B = -1 + 2 * reach, sheet = (thick, inset) => F.sheet((u, v) => {
      const q = (u * 2 - 1) * (1 - inset * 0.9), w = inset ? mix(0.005, 1 - inset, v) : v, foot = -0.885 * Math.cos(q * f0), top = B - 0.5 * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 3.2))) * (1 + 0.12 * Math.sin(i * 2.1 + 3 * q)), b = mix(foot, top, w), chord = 0.905 * Math.sqrt(Math.max(0, 1 - Math.min(0.94, Math.abs(b)) ** 2)), base = Math.sin(f0), open = smooth(-0.9, 0.05, b), h = mix(base * 0.94, chord, open), a = q * (w < 1e-6 ? Math.sin(q * f0) / (q || 1) : mix(Math.sin(q * f0) / (Math.abs(q) > 1e-6 ? q : 1) || f0, h, smooth(0, 0.22, w)));
      const x = x0 + lean * w + bow * w * w + 0.022 * Math.sin(3.4 * q + 1.9 * i) * w + 0.016 * n(3 * q + 7 * i, 2.5 * w, 1.7); return place(x, s, a, b);
    }, { nu: even(!hollow ? 12 : inset ? 14 : 22), nv: !hollow ? 7 : inset ? 10 : 14, thick: (u, v) => thick * (1 + (inset ? 0.35 : 0.7) * bell(v / 0.06) + 0.3 * smooth(0.72, 1, v)), rimRows: !hollow ? 3 : inset ? 5 : 7 });
    const m = F.merge(hollow ? [sheet(FOLD, 0), F.flipped(sheet(HOLLOW, 0.075))] : [sheet(FOLD, 0)]);
    F.paint(m, (p, N, j) => { const v = m.uv ? m.uv[2 * j + 1] : 0, k = 0.5 + 0.5 * fbm(n, p[0] * 6, p[1] * 6 + i, p[2] * 6, 3); return { col: mix3(mix3(rust, amber, smooth(0, 0.35, v) * (0.75 + 0.25 * k)), honey, 0.65 * smooth(0.62, 1, v) + 0.2 * k), rough: 0.36 + 0.08 * k, wet: 0.55, part: 2, grain: 6, strength: 0.6 }; });
    delete m.uv; delete m.face; return m;
  };
  const F2 = folds.map(fold);
  // dark grains in the matrix, a few only
  const r = F.rng(seed), grains = []; for (let i = 0; grains.length < 9 && i < 400; i++) { const x = (r() * 2 - 1) * H * 0.8, a = r() * TAU, q = Math.sqrt(r()) * 0.75, p = add(axis(x), add(mul(across(x), q * rad(x) * Math.cos(a) * 0.9), mul(third, q * rad(x) * Math.sin(a) * 0.9))), R = 0.016 + 0.012 * r(); if (folds.some(([fx, , , l, b]) => Math.abs(x - fx - (l + b) * 0.5) < 0.075) || grains.some(g => len(sub(g.p, p)) < 0.12)) continue; grains.push({ p, R }); }
  const G = grains.map(({ p, R }) => F.paint(F.loft({ rows: 8, sides: 10, at: (t, a) => { const l = R * (1 + 0.12 * n(a, t * 3, p[0] * 9)); return [p[0] + l * Math.sin(Math.PI * t) * Math.cos(a), p[1] - l * Math.cos(Math.PI * t), p[2] + l * Math.sin(Math.PI * t) * Math.sin(a)]; } }), () => ({ col: lin('#5d3a52'), rough: 0.45, wet: 0.4, part: 3, strength: 0 })));
  return { omm, imm, folds: F2, grains: G, axis, rad };
}
// the cut face: each membrane pale at its two faces and dark between them would be finer than a pixel, so one clear tone
export const lidOf = { omm: () => ({ col: lin('#a9d8c6'), rough: 0.42, ao: 1 }), imm: () => ({ col: lin('#ffdc9c'), rough: 0.42, ao: 1 }) };

export default {
  file: 'mitochondrion', unit: 1e-6, uses: [], sun: null,
  models: {
    mito: {
      mat: { family: 'wet', cut: 'cap', inside: 'slab', grain: 6 }, close: { px: 420, seat: 1.0, Z: -5.6 },
      levels: [{ tris: 17000, px: 250 }, { tris: 3600, px: 60 }, { tris: 600, px: 24, keep: part => part === 0 }, { tris: 160, px: 12 }], outline: [0],
      seen: ['a bean with a waist off its middle'],
      build(F) { const o = mitochondrion(F, BEAN, { hollow: false }), m = F.merge([o.omm, o.imm, ...o.folds]); F.light(m, { reach: 0.3, rays: 48, thick: 0.1 }); return { mesh: m, weight: (p, n, i) => (m.kind[4 * i] === 0 ? 3 : 1) }; },
    },
    mitoOpen: {
      mat: { family: 'wet', grain: 6 }, close: { px: 420, seat: 1.0, Z: -5.6 },
      levels: [{ tris: 28000, px: 250 }, { tris: 5000, px: 90 }, { tris: 900, px: 24 }, { tris: 250, px: 12 }],
      seen: ['two walls with a gap between them, each with a thickness of its own', 'folds that stop short of the far wall, no two alike', 'a fold is a pocket: two skins, a hollow, a foot narrower than itself', 'the bean bends and has a waist'],
      build(F) {
        const o = mitochondrion(F), Y = 0.075, cut = (list, lid) => F.sliceAll(list, Y, { lid }), a = cut([o.omm], lidOf.omm), b = cut([o.imm, ...o.folds], lidOf.imm), g = cut(o.grains, () => ({ col: lin('#8a5c78'), rough: 0.5 })), m = F.merge([a.open, b.open, g.open]);
        F.light(m, { reach: 0.34, rays: 96, thick: 0.1, bounce: 0.35 }); return { mesh: F.merge([m, a.lid, b.lid, g.lid]) };
      },
    },
  },
};
