// The mitochondria of "Inside one cell" (S7) from outside, in thousandths of a millimetre. Every one is a body of its own: a tube
// about its own bent line, waisted, fuller at one end, dented where a neighbour leans on it, with round ends. The opened ones
// (cell-open.mjs) are cut out of the same skin.
import { TAU, sub, mul, mad, add, cross, dot, norm, mix, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';

const nz = noise3(3);
// the round body's radius along it, t = x over the half length
export const prof = t => { const q = clamp(Math.abs(t)); return (1 - q ** 3.2) ** (1 / 2.05) * (1 - 0.19 * bell((t - 0.20) / 0.30) - 0.05 * bell((t + 0.58) / 0.2)) * (1 + 0.06 * t); };
export const COL = { sea: lin('#63a294'), deep: lin('#2f7472'), amber: lin('#e2953c'), honey: lin('#f3bd6a'), rust: lin('#a8521f'), clay: lin('#b5835a'), loam: lin('#80503c') };
// soft like satin: broad cloudy tones, darker towards both ends
export const outside = (p, seed = 0) => { const k = 0.5 + 0.5 * fbm(nz, p[0] * 1.7 + seed, p[1] * 1.5, p[2] * 1.5, 3), s = 0.5 + 0.5 * fbm(nz, p[0] * 7, p[1] * 7 + seed, p[2] * 7, 2); return { col: mul(mix3(COL.sea, COL.deep, clamp(smooth(0.22, 0.78, k) * 0.8 + 0.35 * smooth(0.62, 1, Math.abs(p[0])))), 0.86 + 0.28 * s), rough: 0.50 + 0.10 * s, wet: 0.40 }; };
// one whole body (cell-place.mjs, mito) as n rings of so many sides. press(p): how far the nearest neighbour is; there the skin gives way
const nr = noise3(71);
export function whole(F, b, n, sides, press, out = 1) {
  const L = b.line, m = L.length - 1, s = b.seed * 0.37, at = t => { const x = clamp((t + 1) / 2) * m, i = Math.min(m - 1, Math.floor(x)), f = x - i, q = j => L[clamp(j, 0, m)], h = k => { const a = q(i - 1)[k], c = q(i)[k], d = q(i + 1)[k], e = q(i + 2)[k]; return 0.5 * (2 * c + (d - a) * f + (2 * a - 5 * c + 4 * d - e) * f * f + (3 * c - a - 3 * d + e) * f ** 3); }; return [h(0), h(1), h(2)]; };
  // (its line ends a third of its girth before it does: the ends are closed past it)
  const axis = t => norm(sub(at(Math.min(1, t + 0.08)), at(Math.max(-1, t - 0.08)))), e0 = axis(-1), e1 = axis(1), long = b.H / (b.H - 0.35 * b.r), spine = t => { const q = t * long; return q > 1 ? mad(at(1), e1, (q - 1) * (b.H - 0.35 * b.r)) : q < -1 ? mad(at(-1), e0, (q + 1) * (b.H - 0.35 * b.r)) : at(q); };
  const waist = 0.9 * nr(s, 3.3, 1), deepW = 0.10 + 0.24 * clamp(nr(s, 8.1, 2) + 0.35), full = 0.10 * nr(s, 1.1, 4), thin = Math.max(0, nr(s, 5.5, 9)) * 0.16;
  const girth = t => { const q = Math.abs(t), p = b.H / b.r > 2.4 ? 5 : 3.2; return b.r * Math.max(0, 1 - q ** p) ** (1 / 2.05) * (1 - deepW * bell((t - waist) / (0.42 * b.r / b.H + 0.10))) * (1 + full * t) * (1 - thin * bell(t / 0.45)) * (1 + 0.05 * Math.sin(5 * t * b.H / b.r * 0.5 + s)); };
  const M = F.loft({ rows: n, sides, at: (u, a) => {
    const t = -Math.cos(Math.PI * u), c = spine(clamp(t, -1, 1)), T = axis(clamp(t * long, -1, 1)), up = norm(sub([0, 1, 0], mul(T, T[1]))), X = cross(T, up), g = girth(t) * out, d = add(mul(up, Math.cos(a) * 0.96), mul(X, Math.sin(a) * 1.04)); let r = g * (1 + 0.075 * nr(s + t * 1.6 * b.H, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + s));
    let p = mad(c, d, r); if (press && g > 0.2 * b.r) { const q = press(p, b); if (q < 0.055) p = mad(c, d, r - Math.min(0.30 * r, (0.055 - q) * 0.9)); } return p;
  } });
  return M;
}
// its colour: muted sea green, some bluer, some more olive, softly clouded, its underside dimmer (sat: 1 in the light)
export const hue = seed => { const k = nr(seed * 0.61, 2.2, 7), q = 0.84 + 0.30 * (0.5 + 0.5 * nr(seed * 0.83, 6.1, 3)); return mul(k > 0 ? mix3([1, 1, 1], [1.26, 1.06, 0.80], k * 1.5) : mix3([1, 1, 1], [0.72, 0.90, 1.10], -k * 1.5), q); };
// the coat of a whole one (sat: how far a side looks up, -1 to 1): where the light falls it is the clay of the opened ones, warmer or paler, its flanks and
// all that lies in the shade go over into the cell's own teal; one in three keeps to the teal
export const coat = (p, up, seed) => {
  const o = outside(p, seed * 0.13).col, h = hue(seed), k = 0.5 + 0.5 * nr(seed * 0.47, 9.4, 5), w = (k < 0.36 ? 0.16 : 0.50 + 0.46 * k) * smooth(-0.35, 0.75, up), s = 0.5 + 0.5 * fbm(nz, p[0] * 2.1 + seed, p[1] * 2, p[2] * 2, 2), t = mul(mix3(COL.loam, COL.clay, clamp(0.25 + 0.75 * s + 0.35 * (k - 0.6))), 0.80 + 0.25 * s);
  return mix3([0, 1, 2].map(c => o[c] * h[c]), t, w);
};
