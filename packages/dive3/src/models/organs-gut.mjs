// What lies beside the liver's edge in the opening (organs.near): the large bowel's bend, in pouches, and the stomach's shoulder.
// Only what the opening shows of them, each lying against its neighbours. Sizes of a standard adult, the bowel drawn in.
import { COL, mix, smooth, bell, noise3, norm, cross, sub, dot, mix3, fbm, curve } from './organs-base.mjs';
const nz = noise3(211), n2 = noise3(213);

// [east, up, south] mm, and how thick
const BEND = [[-26, -60, 92], [-4, -46, 78], [18, -35, 64], [38, -29, 51], [55, -28.5, 36], [69, -31, 18], [84, -37, -2], [104, -46, -22]];
export const bendR = 15.5;
export function bowel(F) {
  const c = curve(BEND.map(([x, y, z]) => [x, y - 1.5, z])), n = 7.3, r = [0.1, -0.2, 0.25, -0.12, 0.2, -0.25, 0.1, 0.2, -0.1, 0], phase = u => { const x = u * n, k = Math.floor(x); return x + 0.9 * mix(r[k] || 0, r[k + 1] || 0, smooth(0, 1, x - k)); }, bands = [0.35, 2.45, 4.55];
  const fold = u => { const f = Math.abs(((phase(u) % 1) + 1) % 1 - 0.5) * 2; return f; };
  const m = F.sweep(c, { sides: 36, rows: 88, up: [0, 1, 0], section: (u, a) => { const f = fold(u), band = Math.max(...bands.map(q => bell(Math.sin((a - q) / 2) / 0.085))), crease = Math.exp(-(((1 - f) / 0.16) ** 1.4)); const puff = Math.sqrt(Math.max(0, 1 - (0.92 * f) ** 2.6)); return bendR * (0.86 + 0.15 * puff - 0.13 * crease * (1 - 0.8 * band) - 0.055 * band + 0.02 * Math.sin(2 * a + 5 * u)); } });
  F.paint(m, (p, q, i) => { const u = m.uv ? m.uv[2 * i + 1] : 0, k = c(u), t = c.tangent(u), A = norm(sub([0, 1, 0], [t[0] * t[1], t[1] * t[1], t[2] * t[1]])), B = cross(t, A), d = sub(p, k), a = Math.atan2(dot(d, B), dot(d, A)), band = Math.max(...bands.map(z => bell(Math.sin((a - z) / 2) / 0.07))), s = 0.5 + 0.5 * fbm(nz, p[0] / 13, p[1] / 13, p[2] / 13, 2), f = smooth(0.72, 1, fold(u)); const fine = bell(nz(p[0] / 9 + 2, p[1] / 9, p[2] / 9) / 0.045) * smooth(-0.15, 0.3, n2(p[0] / 17, p[1] / 17, 4)); return { col: mix3(mix3(mix3(COL.colonDeep, COL.colon, 0.3 + 0.7 * s), COL.band, 0.55 * band), COL.fine, 0.34 * fine * (1 - 0.7 * band)), rough: 0.42, wet: 0.36, part: 14, grain: 5, strength: 0.15, ao: 1 - 0.45 * f * (1 - 0.7 * band) }; });
  delete m.uv; return m;
}
// the stomach's shoulder: a big soft bag narrowing towards its gate, which goes under the bowel's bend
const BAG = [[104, -47, -66], [86, -42, -42], [69, -38.5, -18], [58, -37, 4], [50, -39, 20], [41, -46, 32]], THICK = [[-0.12, 0, 0], [-0.08, 18, 16], [0, 27, 25], [0.25, 30, 28], [0.45, 28.5, 27], [0.62, 23.5, 22.5], [0.78, 16.5, 16], [0.9, 13, 12.5], [1, 11.5, 11], [1.05, 0, 0]];
export function stomach(F) {
  const m = F.limb(BAG.map(([x, y, z]) => [x, y - 1, z]), THICK, { sides: 54, rows: 62, up: [0, 1, 0], shape: (t, a, r) => r * (1 + 0.022 * nz(t * 5, Math.cos(a) * 1.4, Math.sin(a) * 1.4) + 0.012 * Math.cos(6 * a + 4 * nz(t * 3, 1, 2)) * smooth(0.1, 0.3, t) + 0.006 * nz(t * 15, Math.cos(a) * 4, Math.sin(a) * 4)) });
  // (its own small vessels: a few that wind over it, and finer ones that leave them)
  const line = (k, w, s) => p => bell(nz(p[0] / k + s, p[1] / k, p[2] / k + 0.5 * n2(p[0] / 7, p[1] / 7, s)) / w), v1 = line(19, 0.030, 3), v2 = line(8, 0.036, 9), twig = p => { const a = v1(p) * smooth(-0.3, 0.2, n2(p[0] / 30, p[1] / 30, p[2] / 30)); return Math.max(a, 0.55 * v2(p) * smooth(-0.1, 0.35, n2(p[0] / 14, p[1] / 14 + 5, p[2] / 14))); };
  F.paint(m, p => { const s = 0.5 + 0.5 * fbm(nz, p[0] / 20, p[1] / 20, p[2] / 20, 2); return { col: mix3(mix3(COL.stomachDeep, COL.stomach, 0.25 + 0.75 * s), COL.fine, 0.46 * twig(p)), rough: 0.40, wet: 0.36, part: 13, grain: 5, strength: 0.15 }; }); delete m.uv; return m;
}
