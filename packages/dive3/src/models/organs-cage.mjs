// What closes the body round the organs (organs.cage): the ribs with their cartilages, the breastbone, and behind everything the
// far wall of the trunk with its spine, so that through the glass and through the window there is always warm flesh, never a gap.
// Rib pairs 4 to 12 (the higher ones lie under the shirt that stays solid). Millimetres of P.
import { FO, D2R, S, at, wrap, COL, clamp, mix, smooth, bell, noise3, mad, norm, add, mul, sub, cross } from './organs-base.mjs';
import { mix3 } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { archR, archZ, PART } from './organs-wall.mjs';

const CX = 30, T = PL.body.stations, ex = PL.body.exponent || (() => 2.4), nz = noise3(131);
// the trunk's outline at y, drawn in by d mm: a place at an angle (0: the left side, 90: the front)
export const station = y => { const h = y / 1000 + 0.877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = smooth(T[i][0], T[i + 1][0], h), v = k => 1000 * mix(T[i][k], T[i + 1][k], f); return [v(1), v(2), v(3), ex(h)]; };
export const inside = (y, a, d, dy = d) => { const [w, f, b, n] = station(y), c = Math.cos(a), s = Math.sin(a); return [CX + (w - d) * Math.sign(c) * Math.abs(c) ** (2 / n), y, (f + b) / 2 + ((f - b) / 2 - dy) * Math.sign(s) * Math.abs(s) ** (2 / n)]; };
// the front (or the back) of that outline over x
export const wallZ = (x, y, d, front = 1) => { const [w, f, b, n] = station(y), q = clamp(1 - (Math.abs(x - CX) / (w - d)) ** n) ** (1 / n); return (f + b) / 2 + front * ((f - b) / 2 - d) * q; };

const boneCol = (p, t) => { const s = 0.5 + 0.5 * nz(p[0] / 9, p[1] / 9, p[2] / 9); return mul(mix3(COL.bone, COL.pearlWarm, 0.3 + 0.4 * s), 0.6); };
const strip = m => { delete m.uv; return m; };
// a flat bar along a path: `flat` mm wide in the wall, `deep` mm through it, its flat side to the outside
const outwards = p => norm([(p[0] - CX) * 0.8, 0, p[2] + 8]);
const FLAT = [0, 55, 80, 100, 125, 180, 235, 260, 280, 305].map(a => a * D2R);   // (closer where the bar's edge is tight)
function bar(F, path, { wide = 6.4, deep = 3.3, rows, sides = FLAT, bone = () => 1, taper = [3, 3], swell = () => 1, up = outwards }) {
  const c = F.curve(path), Lc = c.length, q = [0, 0.3, 0.68, 0.92], U = [...q.map(x => x * taper[0] / Lc), ...Array.from({ length: rows + 1 }, (_, j) => mix(taper[0], Lc - taper[1], j / rows) / Lc), ...q.map(x => 1 - x * taper[1] / Lc).reverse()];
  const m = F.loft({ rows: U, sides, at: (u, a) => { const p = c.at(u * Lc), t = c.tangent(u); let o = up(p); o = norm(mad(o, t, -(o[0] * t[0] + o[1] * t[1] + o[2] * t[2]))); const w = cross(t, o), e = Math.min(1, u * Lc / taper[0], (1 - u) * Lc / taper[1]), k = Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) * swell(u); return mad(mad(p, o, deep * k * Math.cos(a)), w, wide * k * Math.sin(a)); } });
  F.paint(m, (p, n, i) => { const u = m.uv[2 * i + 1], b = bone(u); return { col: mix3(mul(mix3(COL.pearl, COL.pearlWarm, 0.4), 0.58), boneCol(p), b), rough: mix(0.32, 0.46, b), wet: mix(0.45, 0.2, b), part: b > 0.5 ? PART.bone : PART.arch, grain: b > 0.5 ? 2 : 6, strength: 0.2 }; }); return strip(m);
}
// where each rib leaves the spine and where its bone ends in front: heads 26.5 mm apart, dropping as they come round; e: the angle
// round the trunk (90: the midline in front) and the height at which the bone ends
const RIB = { 4: [502, 60, 446], 5: [475, 55, 412], 6: [449, 47, 374], 7: [422, 38, 326], 8: [396, 27, 282], 9: [369, 15, 246], 10: [343, 3, 216], 11: [316, -18, 220], 12: [290, -46, 238] };
const line = (n, sd) => { const [h, e, f] = RIB[n], N = 14, o = []; for (let i = 0; i <= N; i++) { const u = i / N, a = mix(-74, e, u) * D2R, y = mix(h, f, u ** 1.35) - 9 * Math.sin(Math.PI * u), k = mix(9, 6.5, smooth(0, 0.35, u)) + 6 * smooth(0.55, 1, u) * smooth(0, 50, e), p = inside(y, a, k, k); o.push([CX + sd * (p[0] - CX), p[1], p[2]]); } return o; };
// the arch: on the person's left its true line from the breastbone's end to the tenth rib; on the right it runs inside the window's own
// piece (bent headward, as the wall's cartilage is) and from there to the same end
const ARCH = { 1: [[33, 340], [47, 320], [66, 294], [86, 271], [106, 250], [124, 233], [138, 222]], [-1]: null };
const archPath = sd => sd > 0 ? ARCH[1].map(([x, y]) => [x, y, wallZ(x, y, 14)]) : [[27, 340, wallZ(27, 340, 15)], [15, 316, wallZ(15, 316, 18)], ...[-20, -32, -45, -60, -74].map(b => at(b, archR(b) + 0.4, archZ(b) - 0.3)), [-87, 246, wallZ(-87, 246, 12)], [-97, 222, wallZ(-97, 222, 10)]];

export function cage(F) {
  const L = [];
  for (const sd of [1, -1]) {
    const A = F.curve(archPath(sd)), end = u => A.at(u * A.length);
    for (const n of [4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const P = line(n, sd), l = P[P.length - 1], q = P[P.length - 2]; let C = [];
      // (the cartilage swings up from the bone's end in one bend, steeper the lower the rib)
      const w = (a, b, t, dip) => { const x = mix(a[0], b[0], t), y = mix(a[1], b[1], smooth(0, 1, t)) - dip; return [x, y, wallZ(x, y, 14)]; };
      if (n < 8) { const y = [452, 426, 402, 356][n - 4], x = CX + sd * (n === 7 ? 11 : 15), e = [x, y, wallZ(x, y, 14)]; C = [w(l, e, 0.34, 5), w(l, e, 0.68, 2), e]; }
      else if (n < 11) { const u = sd > 0 ? [0.44, 0.70, 0.985][n - 8] : [0.62, 0.80, 0.985][n - 8], e = end(u); if (n === 10) { P.splice(-3, 3); C = [mix3(P[P.length - 1], e, 0.5), e]; C[0][1] -= 3; const k = inside(C[0][1], 8 * D2R, 9, 9); C[0][0] = CX + sd * (k[0] - CX); } else C = [w(l, e, 0.5, 2), [e[0], e[1], e[2] - 0.5]]; }
      const all = [...P, ...C], c = F.curve(all), cl = F.curve(P).length / c.length; void q;
      L.push(bar(F, all, { rows: n > 10 ? 14 : 26, bone: C.length ? u => 1 - smooth(cl - 0.015, cl + 0.015, u) : () => 1, taper: C.length ? [4, 1] : [4, 6], swell: u => 1 + 0.12 * bell((u - cl) / 0.03) - (n > 10 ? 0.15 : 0) }));
    }
    L.push(bar(F, archPath(sd), { wide: 6.6, deep: 3.6, rows: 26, bone: () => 0, taper: [2, 5], swell: u => 1 + 0.1 * bell((u - 0.42) / 0.05) + 0.12 * bell((u - 0.68) / 0.05) }));
  }
  // the breastbone's lower body and its little sword
  { const p = [512, 488, 460, 430, 400, 370, 345, 331, 322, 308, 298].map(y => [CX, y, wallZ(CX, y, 14)]), w = [15, 15, 15.5, 17, 18, 18, 15, 11, 8, 6, 3];
    const c = F.curve(p), m = F.sweep(c, { sides: 12, rows: 22, up: [0, 0, 1], taper: [2, 4], section: (u, a) => { const i = u * (w.length - 1), k = Math.min(w.length - 2, Math.floor(i)), g = mix(w[k], w[k + 1], i - k); return [4.6 * (1 - 0.25 * u) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8, g * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8]; } });
    F.paint(m, q => ({ col: boneCol(q), rough: 0.5, wet: 0.2, part: PART.bone, grain: 2, strength: 0.2 })); L.push(strip(m)); }
  return F.merge(L);
}
// the far wall, looked at from within: flesh between the ribs, the long muscles, the spine's ridge
export function shell(F) {
  const Y = [-92, -88, -70, -45, -20, 10, 40, 70, 100, 130, 160, 190, 220, 250, 280, 310, 340, 370, 400, 430, 460, 490, 512, 522, 524], N = 44;
  // (its floor stays above the blanket's folds under the back)
  const m = F.grid(N, Y.length + 1, (i, j) => { const a = i % N / N * 2 * Math.PI; if (j === 0 || j === Y.length + 1) return [CX, j ? 526 : -94, -20]; const y = Y[j - 1], e = j === 1 || j === Y.length ? 40 : j === 2 || j === Y.length - 1 ? 12 : 4.5, p = inside(y, a, e, e), dx = Math.abs(p[0] - CX), bk = smooth(-0.2, -0.8, Math.sin(a)); p[2] += bk * (e < 5 ? 1 : 0.3) * (26 * bell(dx / 21) + 9 * bell((dx - 38) / 20) + 3 * bell(dx / 21) * Math.sin(y / 34 * 2 * Math.PI)); const f = p[2] + 96; p[2] = -96 + 0.5 * (f + Math.sqrt(f * f + 64)); return p; }, { wrap: true, want: () => 1 });
  { let s = 0; for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i); s += (p[0] - CX) * n[0] + (p[2] + 5) * n[2]; } if (s > 0) Object.assign(m, F.flipped(m)); }
  F.paint(m, p => { const s = 0.5 + 0.5 * nz(p[0] / 24, p[1] / 24, p[2] / 24), rib = p[1] > 225 ? bell(((p[1] + 0.32 * Math.abs(p[0] - CX) + 500) / 26.5 % 1 - 0.5) / 0.3) : 0, sp = bell((p[0] - CX) / 16) * smooth(0, -30, p[2]); return { col: mul(mix3(mix3(COL.muscleDeep, COL.dia, 0.5 * s + 0.35 * rib), COL.sheath, 0.35 * sp), 0.62), rough: 0.5, wet: 0.4, part: PART.dia, grain: 5, strength: 0.25 }; });
  return m;
}
export const strips = m => { for (const k of ['cut', 'tan', 'uv', 'face', 'map', 'bv', 'ring', 'ends', 'pig']) delete m[k]; return m; };
void S; void FO; void wrap; void mad; void add; void sub; void cross;
