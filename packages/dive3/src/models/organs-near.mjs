// The rest of what the opening shows beside the liver's edge (organs.near): the round green end of the gallbladder looking out of its
// notch, the yellow apron of fat that lies over the bowel and fills every gap, out to where the lining comes down on it, and the coils of the
// small bowel that look out from under its hem on the side of the feet.
import { COL, at, polar, reach, lining, mix, clamp, smooth, bell, noise3, mix3, fbm, curve } from './organs-base.mjs';
import { PL } from '../sets/places.js';
const nz = noise3(91), n3 = noise3(92);

export function gallbladder(F) {
  const path = [[2, -30, 2], [12, -23.5, 13], [21, -18.6, 23], [29, -16.4, 31.5], [35, -16.6, 38]];
  const m = F.limb(path, [[-0.05, 0, 0], [0, 4, 4], [0.15, 6.6, 6.4], [0.4, 8.6, 8.2], [0.65, 9.3, 8.7], [0.85, 9.0, 8.4], [0.96, 7.8, 7.3], [1.05, 5.6, 5.3], [1.12, 3.0, 2.8], [1.15, 0, 0]], { sides: 26, rows: 30, up: [0, 1, 0] });
  F.paint(m, p => { const t = 0.5 + 0.5 * fbm(nz, p[0] / 11, p[1] / 11, p[2] / 11, 2), e = smooth(5, -1, Math.hypot(p[0], p[2]) - reach(polar(p)[0])), v = bell(nz(p[0] / 9 + 4, p[1] / 9, p[2] / 9) / 0.05) * smooth(-0.1, 0.4, n3(p[0] / 12, p[1] / 12, p[2] / 12)); return { col: mix3(mix3(mix3(COL.gall, COL.gallPale, 0.15 + 0.6 * t), COL.gallBlush, 0.12 + 0.20 * smooth(0.55, 0.9, t)), COL.fine, 0.20 * v), rough: 0.38, wet: 0.42, ao: 1 - 0.35 * e, part: 2, grain: 6, strength: 0 }; }); delete m.uv; return m;
}
// where the coils lie, on the way to the feet (bearing 135): [mm that way, mm across to the head's left, height]. Laid as a loose thread, then each piece makes
// room for the others till they lie side by side, as bowel does
const LAID = [[90, -100, -52], [96, -74, -44], [112, -52, -38], [98, -26, -40], [88, 2, -42], [104, 26, -38], [96, 54, -40], [116, 72, -36], [136, 56, -28], [126, 30, -27], [120, 4, -27], [138, -14, -22], [146, -40, -24], [130, -64, -31], [146, -90, -30], [168, -74, -20], [164, -46, -16], [172, -20, -11], [158, 6, -16], [150, 30, -20], [166, 48, -17], [160, 74, -24], [186, 74, -20], [192, 46, -11], [180, 22, -8], [196, 0, -5], [190, -28, -7], [200, -56, -15]];
const coil = (() => {
  const d = Math.SQRT1_2, c0 = curve(LAID), n = 150, P = Array.from({ length: n }, (_, i) => c0(i / (n - 1))), Q = P.map(p => p.slice()), step = i => Math.hypot(...[0, 1, 2].map(k => Q[i + 1][k] - Q[i][k])); let L = 0; for (let i = 0; i + 1 < n; i++) L += step(i); L = L / (n - 1) * 1.05;
  for (let t = 0; t < 260; t++) {
    for (let i = 0; i < n; i++) for (let j = i + 12; j < n; j++) { const v = [0, 1, 2].map(k => Q[j][k] - Q[i][k]), l = Math.hypot(...v); if (l < 25.5) { const f = 0.16 * (25.5 - l) / l; for (let k = 0; k < 3; k++) { const m = f * v[k] * (k === 2 ? 0.35 : 1); Q[i][k] -= m; Q[j][k] += m; } } }
    for (let i = 0; i + 1 < n; i++) { const l = step(i), f = 0.25 * (l - L) / l; for (let k = 0; k < 3; k++) { const m = f * (Q[i + 1][k] - Q[i][k]); Q[i][k] += m; Q[i + 1][k] -= m; } }
    for (let i = 1; i + 1 < n; i++) for (let k = 0; k < 3; k++) Q[i][k] += 0.10 * ((Q[i - 1][k] + Q[i + 1][k]) / 2 - Q[i][k]) + (k === 2 ? 0.05 * (P[i][2] - Q[i][2]) : 0.004 * (P[i][k] - Q[i][k]));
  }
  // (and no bend tighter than the tube is thick, or its wall would fold over itself there)
  for (let t = 0; t < 40; t++) for (let i = 1; i + 1 < n; i++) { const m = [0, 1, 2].map(k => (Q[i - 1][k] + Q[i + 1][k]) / 2 - Q[i][k]), l = Math.hypot(...[0, 1, 2].map(k => Q[i + 1][k] - Q[i - 1][k])) / 2; if (l * l / 2 < 13 * Math.hypot(...m)) for (let j = Math.max(1, i - 2); j <= Math.min(n - 2, i + 2); j++) for (let k = 0; k < 3; k++) Q[j][k] += 0.2 * ((Q[j - 1][k] + Q[j + 1][k]) / 2 - Q[j][k]); }
  return curve(Q.filter((_, i) => i % 3 === 0).map(([t, x, h]) => [d * (t + x), h, d * (t - x)]));
})();
export const loopR = 12.6;
export function loops(F) {
  const ring = u => 0.5 + 0.5 * Math.sin(u * 236 + 3 * nz(u * 14, 2, 5)), wob = u => 1 + 0.10 * nz(u * 9, 7, 1) + 0.045 * (ring(u) ** 2 - 0.4);
  const m = F.sweep(coil, { sides: 18, rows: 250, up: [0, 1, 0], section: (u, a) => loopR * wob(u) * (1 + 0.03 * Math.sin(2 * a + 9 * u)) });
  // (in a tight bend the inner side stays before the bend's own middle, or the wall would fold over itself there)
  for (let i = 0; i < F.count(m); i++) { const u = clamp(m.uv[2 * i + 1], 0.014, 0.986), e = 0.018, A = coil(u - e), C = coil(u), B = coil(u + e), k = [0, 1, 2].map(q => A[q] + B[q] - 2 * C[q]), w = Math.hypot(...k) || 1, l = Math.hypot(...B.map((v, q) => v - A[q])) / 2, lim = 0.65 * l * l / w, o = F.at(m.pos, i), x = [0, 1, 2].reduce((q, v) => q + (o[v] - C[v]) * k[v] / w, 0); if (x > 0) F.put(m.pos, i, o.map((v, q) => v + (lim * Math.tanh(x / lim) - x) * k[q] / w)); }
  F.normals(m);
  const fine = p => bell(nz(p[0] / 8 + 2, p[1] / 8, p[2] / 8) / 0.05) * smooth(-0.15, 0.3, n3(p[0] / 15, p[1] / 15, 4));
  F.paint(m, (p, q, i) => { const u = m.uv ? m.uv[2 * i + 1] : 0, s = 0.5 + 0.5 * fbm(nz, p[0] / 15, p[1] / 15, p[2] / 15, 2), g = ring(u); return { col: mix3(mix3(mix3(COL.stomachDeep, COL.colon, 0.35 + 0.65 * s), COL.stomach, 0.35 * g), COL.fine, 0.42 * fine(p)), rough: 0.42, wet: 0.38, part: 14, grain: 5, strength: 0.12, ao: 1 }; }); delete m.uv; return m;
}
// a ground of soft lobules under it all, from under the liver's edge to the lining; its hem lies over the first of the coils
// (h: its height; it goes under the liver's far end on the flank's side)
export const apron = (b, r) => { const p = at(b, r), t = (p[0] + p[2]) * Math.SQRT1_2, x = (p[0] - p[2]) * Math.SQRT1_2, hem = 98 + 9 * n3(x / 26, 3, 1) + 4 * n3(x / 9, 5, 2), over = smooth(hem + 5, hem - 3, t), lie = 5.5 * fbm(n3, p[0] / 26, 4, p[2] / 26, 2) + 5 * smooth(40, 95, r) + 26 * smooth(150, 225, r) * smooth(0, -60, t - 150); return { over, h: mix(-54 + 24 * smooth(120, 215, t), -33 + lie, over) - 55 * smooth(182, 205, b) - 26 * smooth(34, 18, b) }; };
// how far it goes: till the lining has come down on it, wherever the body stands once one is under it
const LIFTS = [[-1.45, true], [-1.6, true], [-1.85, true], [-1.2, false]].map(([Z, seat]) => PL.body.lift(Z, seat, [])), OUT = b => { let r = 60; while (r < 236 && LIFTS.some(D => { const p = at(b, r); return apron(b, r).h < lining(p[0] - D[0], p[2] - D[2]) + D[1] + 3; })) r += 3; return r + 5; };
export function filling(F) {
  const b0 = 12, b1 = 226, nu = 150, nv = 34, far = Array.from({ length: nu + 1 }, (_, i) => OUT(mix(b0, b1, i / nu))), cell = (x, z, s) => { let a = 9, b = 9, r = 0; const i = Math.floor(x), j = Math.floor(z), h = (p, q, k) => { const v = Math.sin(p * 127.1 + q * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const d = Math.hypot(i + p + 0.5 + 0.8 * (h(i + p, j + q, s) - 0.5) - x, j + q + 0.5 + 0.8 * (h(i + p, j + q, s + 3) - 0.5) - z); if (d < a) { b = a; a = d; r = h(i + p, j + q, s + 5); } else if (d < b) b = d; } return [b - a, r]; };
  const lob = p => cell(p[0] / 8.2 + 0.4 * n3(p[0] / 12, 1, p[2] / 12), p[2] / 8.2 + 0.4 * n3(p[0] / 12, 9, p[2] / 12), 3);
  const m = F.grid(nu, nv, (i, j) => { const b = mix(b0, b1, i / nu), r0 = Math.max(16, Math.min(reach(b), 150) - 14), r = mix(r0, far[i], (j / nv) ** 1.15), p = at(b, r), [e] = lob(p), q = apron(b, r), puff = smooth(0, 0.6, e); return at(b, r, Math.min(q.h + 2.6 * puff, r < reach(b) + 4 ? -30 : 90)); });
  { let s = 0; for (let i = 0; i < F.count(m); i++) s += m.nrm[3 * i + 1]; if (s < 0) { const o = F.flipped(m); m.idx = o.idx; m.nrm = o.nrm; } }
  const vein = p => bell(nz(p[0] / 21, 3, p[2] / 21) / 0.035) * smooth(-0.2, 0.25, n3(p[0] / 40, 8, p[2] / 40));
  F.paint(m, p => { const [b, R] = polar(p), [e, r] = lob(p), q = apron(b, R); return { col: mix3(mix3(mix3(COL.fatDeep, mix3(COL.fat, COL.fatPale, 0.5 * r), 0.35 + 0.65 * smooth(0, 0.35, e)), COL.colonDeep, 0.55 * (1 - q.over)), COL.fine, 0.45 * vein(p)), rough: 0.44, wet: 0.28, ao: mix(0.7, 1, smooth(0, 0.3, e)) * mix(0.75, 1, q.over), part: 1, grain: 5, strength: 0.15 }; }); delete m.uv; return m;
}
