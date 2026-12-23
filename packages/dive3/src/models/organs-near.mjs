// The rest of what the opening shows beside the liver's edge (organs.near): the round green end of the gallbladder looking out of its
// notch, and the fat that fills every gap between liver, bowel and stomach, so that nothing in there is empty.
import { COL, at, polar, reach, foot, under, mix, smooth, bell, noise3, mix3, fbm } from './organs-base.mjs';
const nz = noise3(91), n3 = noise3(92);

export function gallbladder(F) {
  const path = [[2, -30, 2], [12, -23.5, 13], [21, -18.6, 23], [29, -16.4, 31.5], [35, -16.6, 38]];
  const m = F.limb(path, [[-0.05, 0, 0], [0, 4, 4], [0.15, 6.6, 6.4], [0.4, 8.6, 8.2], [0.65, 9.3, 8.7], [0.85, 9.0, 8.4], [0.96, 7.8, 7.3], [1.05, 5.6, 5.3], [1.12, 3.0, 2.8], [1.15, 0, 0]], { sides: 26, rows: 30, up: [0, 1, 0] });
  F.paint(m, p => { const t = 0.5 + 0.5 * fbm(nz, p[0] / 11, p[1] / 11, p[2] / 11, 2), e = smooth(5, -1, Math.hypot(p[0], p[2]) - reach(polar(p)[0])), v = bell(nz(p[0] / 9 + 4, p[1] / 9, p[2] / 9) / 0.05) * smooth(-0.1, 0.4, n3(p[0] / 12, p[1] / 12, p[2] / 12)); return { col: mix3(mix3(mix3(COL.gall, COL.gallPale, 0.15 + 0.6 * t), COL.gallBlush, 0.12 + 0.20 * smooth(0.55, 0.9, t)), COL.fine, 0.20 * v), rough: 0.38, wet: 0.42, ao: 1 - 0.35 * e, part: 2, grain: 6, strength: 0 }; }); delete m.uv; return m;
}
// a ground of soft lobules under it all, from under the liver's edge to behind the wall
export function filling(F) {
  const b0 = 22, b1 = 214, nu = 84, nv = 24, cell = (x, z, s) => { let a = 9, b = 9, r = 0; const i = Math.floor(x), j = Math.floor(z), h = (p, q, k) => { const v = Math.sin(p * 127.1 + q * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const d = Math.hypot(i + p + 0.5 + 0.8 * (h(i + p, j + q, s) - 0.5) - x, j + q + 0.5 + 0.8 * (h(i + p, j + q, s + 3) - 0.5) - z); if (d < a) { b = a; a = d; r = h(i + p, j + q, s + 5); } else if (d < b) b = d; } return [b - a, r]; };
  // (the lobules are laid out along the way round and the way out and up: it climbs steeply there)
  const lob = (b, r, h) => cell(b * 0.0873, (r + Math.max(0, h + 27)) / 8.5, 3);
  const m = F.grid(nu, nv, (i, j) => { const b = mix(b0, b1, i / nu), r = j < nv - 9 ? mix(18, foot(b) - 5, j / (nv - 9)) : mix(foot(b) - 5, foot(b) + 11, (j - nv + 9) / 9), p = at(b, r), f = foot(b), up = smooth(f - 3.5, f + 3, r), top = under(b) + (reach(b) > f ? -4 : 1.5), [e] = lob(b, r, mix(-30, top, up)), puff = 1 - Math.exp(-e / 0.25); const low = -32 + 2.8 * puff + 1.6 * fbm(n3, p[0] / 18, 2, p[2] / 18, 2); return at(b, r - 2.2 * puff * 4 * up * (1 - up), mix(low, top, up)); });   // (close to the wall it climbs to the wall's foot: from the seat one looks in under that; where the liver goes on under the wall it stays below the liver)
  { let s = 0; for (let i = 0; i < F.count(m); i++) s += m.nrm[3 * i + 1]; if (s < 0) { const o = F.flipped(m); m.idx = o.idx; m.nrm = o.nrm; } }
  F.paint(m, p => { const [b, R] = polar(p), [e, r] = lob(b < b0 - 2 ? b + 360 : b, R, p[1]); return { col: mix3(COL.fatDeep, mix3(COL.fat, COL.fatPale, 0.5 * r), 0.35 + 0.65 * smooth(0, 0.35, e)), rough: 0.44, wet: 0.26, ao: mix(0.7, 1, smooth(0, 0.3, e)), part: 1, grain: 5, strength: 0.15 }; }); delete m.uv; return m;
}
