// The lid of the cell: the picture of what the plane crosses 2.27 thousandths of a millimetre over the focus, worked out from the
// same places and the same block of distances the set cuts with, so the picture gives way to the bodies without a jump. Over
// BOX (cell-room.mjs): x to the right, z down.
import { D2R, mix3, smooth, clamp, bell, lin, noise3, fbm, quatRot } from '../../../../tools/forms/math.mjs';
import * as L from './cell-loaf.mjs';
import * as P from './cell-place.mjs';
import { BOX, C } from './cell-room.mjs';

const n1 = noise3(33);
export const CUT = 2.27;
export function lid(size) {
  const out = new Float32Array(3 * size * size), dx = (BOX[2] - BOX[0]) / size, dz = (BOX[3] - BOX[1]) / size, X = i => BOX[0] + (i + 0.5) * dx, Z = j => BOX[1] + (j + 0.5) * dz;
  const er = lin('#8f94d6'), rimc = lin('#dcdcf6'), dome = lin('#8d7fa8');
  const put = (i, j, c, k = 1) => { const o = 3 * (j * size + i); for (let q = 0; q < 3; q++) out[o + q] += (c[q] - out[o + q]) * k; };
  // the ground: the juice of the cell, and what stands just under the plane showing through it: the dome, the sheets' rims
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = X(i), z = Z(j), r = Math.hypot(x - P.NUC[0], z - P.NUC[2]); let th = Math.atan2(-(z - P.NUC[2]), x - P.NUC[0]) / D2R; if (th < -120) th += 360;
    let c = mix3(C.floorDeep, C.floor, 0.55 + 0.75 * fbm(n1, x * 0.5, 0.3, z * 0.5, 4)); c = mix3(c, dome, 0.55 * smooth(3.1, 1.9, r));
    for (let k = 0; k < P.ER.n; k++) { const [a, b] = P.erSpan(k); if (th < a || th > b) continue; const e = smooth(a, a + 20, th) * smooth(b, b - 20, th), d = Math.abs(r - P.erR(k, th, P.erTop(k, th))); c = mix3(c, mix3(er, rimc, smooth(0.07, 0.02, d)), 0.75 * e * smooth(0.13, 0.07, d)); }
    for (const [list, col, f] of [[P.SUGAR, lin('#d8c69c'), 0.5], [P.FAT, lin('#d79a3a'), 0.6]]) for (const s of list) c = mix3(c, col, f * smooth(s.r, s.r * 0.5, Math.hypot(x - s.at[0], z - s.at[2])));
    put(i, j, c);
  }
  // the bodies: 2 x 2 looks a dot
  const F = [0, 1, 2].map(L.field), V = L.VOL, at = (b, q) => { const f = [q[0] * V.nx - 0.5, q[1] * V.ny - 0.5, q[2] * V.nz - 0.5], N = [V.nx, V.ny, V.nz], a = f.map((v, k) => clamp(Math.floor(v), 0, N[k] - 2)), t = f.map((v, k) => clamp(v - a[k])), o = [0, 0, 0, 0]; for (let c = 0; c < 8; c++) { const e = [c & 1, c >> 1 & 1, c >> 2], w = e.reduce((s, y, k) => s * (y ? t[k] : 1 - t[k]), 1), g = 4 * ((a[0] + e[0]) + V.nx * ((a[1] + e[1]) + V.ny * (a[2] + e[2]))); for (let k = 0; k < 4; k++) o[k] += w * b[g + k] / 255; } return o; };
  for (const l of P.loaves()) {
    if (!(l.lo < CUT && l.hi > CUT)) continue; const r = l.L / 2 + 0.2, inv = [-l.q[0], -l.q[1], -l.q[2], l.q[3]], S = [2 * l.o.H * V.m, 2 * l.o.R * V.m, 2 * l.o.R * V.m];
    for (let j = Math.max(0, Math.floor((l.p[2] - r - BOX[1]) / dz)); j < Math.min(size, (l.p[2] + r - BOX[1]) / dz); j++) for (let i = Math.max(0, Math.floor((l.p[0] - r - BOX[0]) / dx)); i < Math.min(size, (l.p[0] + r - BOX[0]) / dx); i++) {
      const s = [0, 0, 0]; let w = 0;
      for (let k = 0; k < 4; k++) {
        const p = quatRot(inv, [(X(i) + ((k & 1) - 0.5) * dx / 2 - l.p[0]) / l.s, (CUT - l.p[1]) / l.s, (Z(j) + ((k >> 1) - 0.5) * dz / 2 - l.p[2]) / l.s]), f = (1 + l.o.c * p[0]) * p[0] * p[0]; p[1] -= l.o.D[0] * f; p[2] -= l.o.D[1] * f; const w1 = 1 + l.o.taper * p[0] / l.o.H; p[1] /= w1; p[2] /= w1;
        const q = p.map((v, e) => v / S[e] + 0.5); if (q.some(v => v < 0 || v > 1)) continue; const m = at(F[l.o.kind], q), deep = m[3] * V.deep[1] - V.deep[0], fold = m[0] * V.fold[1] - V.fold[0]; if (deep < 0) continue;
        // (a look a quarter dot wide stands for the soft edge the page's own picture has)
        const c = L.paint(deep, fold), g = 1 + (m[1] - 1) * c[3];
        for (let e = 0; e < 3; e++) s[e] += c[e] * g; w++;
      }
      if (w) put(i, j, s.map(v => v / w), w / 4);
    }
  }
  return out;
}
