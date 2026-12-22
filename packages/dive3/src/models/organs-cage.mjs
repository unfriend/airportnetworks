// What closes the body round the organs (organs.cage): the ribs with their cartilages, the breastbone, and behind everything the
// far wall of the trunk with its spine, so that through the glass and through the window there is always warm flesh, never a gap.
// Rib pairs 4 to 12 (the higher ones lie under the shirt that stays solid). Millimetres of P.
import { D2R, at, skinZ, liverFront, COL, clamp, mix, smooth, bell, noise3, mad, norm, mul, cross } from './organs-base.mjs';
import { mix3 } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { archR, archZ, PART } from './organs-wall.mjs';

const CX = 30, T = PL.body.stations, ex = PL.body.exponent || (() => 2.4), nz = noise3(131);
// the trunk's outline at y, drawn in by d mm: a place at an angle (0: the left side, 90: the front)
export const station = y => { const h = y / 1000 + 0.877; let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = smooth(T[i][0], T[i + 1][0], h), v = k => 1000 * mix(T[i][k], T[i + 1][k], f); return [v(1), v(2), v(3), ex(h)]; };
export const inside = (y, a, d, dy = d) => { const [w, f, b, n] = station(y), c = Math.cos(a), s = Math.sin(a); return [CX + (w - d) * Math.sign(c) * Math.abs(c) ** (2 / n), y, (f + b) / 2 + ((f - b) / 2 - dy) * Math.sign(s) * Math.abs(s) ** (2 / n)]; };
// the front (or the back) of that outline over x
export const wallZ = (x, y, d, front = 1) => { const [w, f, b, n] = station(y), q = clamp(1 - (Math.abs(x - CX) / (w - d)) ** n) ** (1 / n); return (f + b) / 2 + front * ((f - b) / 2 - d) * q; };
// the chest's own round, rounder than the skin over it: where a rib runs, at an angle (0: the side, 90: the front)
export const chest = (a, y, sd, d = 11) => { const [w, f, b] = station(y), c = Math.cos(a * D2R), s = Math.sin(a * D2R), n = 2.15; return [CX + sd * (w - d) * Math.sign(c) * Math.abs(c) ** (2 / n), y, (f + b) / 2 + ((f - b) / 2 - d) * Math.sign(s) * Math.abs(s) ** (2 / n)]; };
const angle = (x, y, d = 11) => { const [w] = station(y); return Math.acos(clamp((x - CX) / (w - d), -1, 1) ** 1) / D2R; };   // (near enough: the round's exponent is near 2)

const boneCol = p => { const s = 0.5 + 0.5 * nz(p[0] / 9, p[1] / 9, p[2] / 9); return mul(mix3(COL.bone, COL.pearlWarm, 0.3 + 0.4 * s), 0.50); };
const strip = m => { delete m.uv; return m; };
// a flat bar along a path: `wide` half its breadth in the wall, `deep` half its thickness, its flat side to the outside
const outwards = p => { const [, f, b] = station(p[1]); return norm([(p[0] - CX) * 0.72, 0, (p[2] - (f + b) / 2) * 1.15]); };
const FLAT = [0, 42, 70, 90, 112, 180, 248, 270, 290, 318].map(a => a * D2R);   // (closer where the bar's edge is tight)
function bar(F, path, { wide = 6.5, deep = 3, rows, sides = FLAT, bone = () => 1, taper = [3, 3], swell = () => 1, up = outwards }) {
  const c = F.curve(path), Lc = c.length, q = [0, 0.3, 0.68, 0.92], G = [...q.map(x => x * taper[0] / Lc), ...Array.from({ length: rows + 1 }, (_, j) => mix(taper[0], Lc - taper[1], j / rows) / Lc), ...q.map(x => 1 - x * taper[1] / Lc).reverse()];
  const m = F.loft({ rows: G, sides, at: (u, a) => { const p = c.at(u * Lc), t = c.tangent(u); let o = up(p); o = norm(mad(o, t, -(o[0] * t[0] + o[1] * t[1] + o[2] * t[2]))); const w = cross(t, o), e = Math.min(1, u * Lc / taper[0], (1 - u) * Lc / taper[1]), k = Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) * swell(u); return mad(mad(p, o, deep * Math.sqrt(k) * k ** 0.5 * Math.cos(a)), w, wide * k * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8); } });
  F.paint(m, (p, n, i) => { const u = m.uv[2 * i + 1], b = bone(u); return { col: mix3(mul(mix3(COL.pearl, COL.pearlWarm, 0.45), 0.50), boneCol(p), b), rough: mix(0.40, 0.52, b), wet: mix(0.32, 0.10, b), part: b > 0.5 ? PART.bone : PART.arch, grain: b > 0.5 ? 2 : 6, strength: 0.15 }; }); return strip(m);
}
// Each rib and its cartilage is one sweep on the chest's round, drawn through a few places [angle, height]; the bone ends at `end`
// (an angle). It leaves the back, goes round the side and drops, and its cartilage swings up again. On the left the tenth rib's
// cartilage runs on as the arch itself, up to the breastbone; the ninth and eighth join it from the side.
const LEFT = {
  4: { p: [[-34, 484], [-5, 466], [28, 452], [56, 447], [72, 452], [80.5, 459]], end: 57 },
  5: { p: [[-34, 457], [-5, 437], [26, 418], [52, 408], [70, 414], [80.5, 426]], end: 53 },
  6: { p: [[-34, 430], [-5, 408], [24, 386], [48, 373], [68, 380], [80, 397]], end: 48 },
  7: { p: [[-34, 402], [-5, 378], [22, 353], [44, 338], [63, 343], [74, 357], [80.5, 370]], end: 44 },
  8: { p: [[-34, 374], [-5, 348], [18, 321], [38, 303], [55, 298], [68, 303], [77, 313]], end: 40 },
  9: { p: [[-34, 346], [-5, 318], [14, 290], [30, 271], [44, 264], [56, 265], [65, 271]], end: 31 },
  10: { p: [[-34, 319], [-8, 290], [8, 262], [19, 241], [29, 228], [39.5, 229.5], [49, 241], [58, 257], [66, 275], [72.5, 295], [77.5, 316], [82, 337]], end: 21 },
  11: { p: [[-34, 291], [-14, 268], [2, 242], [11, 226]], end: 7 },
  12: { p: [[-40, 268], [-28, 252], [-18, 240]], end: 90 },
};
// On the right the window's own piece of the arch (bent headwards) belongs to the eighth rib: it comes round the side into it, and the
// cartilage goes on up to the breastbone. Nine and ten end beside the opening, each tip on the one above
const RIGHT = {
  ...Object.fromEntries([4, 5, 6].map(k => [k, LEFT[k]])), 7: { p: [[-34, 402], [-5, 380], [22, 358], [42, 345], [60, 347], [73, 358], [80.5, 371]], end: 44 },
  8: { p: [[-34, 374], [-5, 342], [12, 314], [25, 296]], end: 40 }, 9: { p: [[-34, 346], [-6, 318], [8, 298], [18, 287], [26, 290], [33.5, 298]], end: 14 }, 10: { p: [[-34, 319], [-10, 293], [3, 272], [11, 262], [19, 268], [26, 281]], end: 7 }, 11: LEFT[11], 12: LEFT[12],
};
const clear = p => { const top = Math.min(skinZ(p[0], p[1]) - 6.5, 1e3), li = liverFront(p[0], p[1]); return Number.isFinite(li) && li > p[2] - 3.6 && p[2] > 30 ? [p[0], p[1], Math.min(top, li + 3.6)] : p; };
export const ribs = sd => { const S = sd > 0 ? LEFT : RIGHT, o = {}; for (const n in S) { let p = S[n].p.map(([a, y]) => chest(a, y, sd, 11 - 9 * smooth(-22, -34, a))); if (sd < 0 && +n === 8) { const w = b => at(b, archR(b) + 0.2, archZ(b)); p = [...p, [-68, 288.5, 75], w(-62), w(-48), w(-34), [-10, 295, 96.2], [5, 304.5, 98.6], [15.5, 320, 98.8], [20, 337, 96.4]]; } else if (+n < 8) { const q = p[p.length - 1], x = CX + sd * (+n < 7 ? 15 : 13); p[p.length - 1] = [x, q[1], wallZ(x, q[1], 13)]; } o[n] = p.map(clear); } return o; };

export function cage(F) {
  const L = [];
  for (const sd of [1, -1]) { const S = sd > 0 ? LEFT : RIGHT, R = ribs(sd); for (const n in S) {
    const k = +n, p = R[n], c = F.curve(p); let e = 0; { const M = 200; for (let i = 0; i <= M; i++) { const q = c(i / M), a = Math.atan2(q[2] - (station(q[1])[1] + station(q[1])[2]) / 2, sd * (q[0] - CX)) / D2R; if (a < S[n].end) e = i / M; else break; } }
    if (k === 8 && sd < 0) e = 0.47; const last = k > 10;
    L.push(bar(F, p, { rows: Math.round(c.length / 10), wide: last ? 5 : 6.5, deep: last ? 2.6 : 3, bone: e < 0.99 ? u => 1 - smooth(e - 0.012, e + 0.012, u) : () => 1, taper: [3, last ? 9 : k > 7 && !(k === 10 && sd > 0) && !(k === 8 && sd < 0) ? 7 : 2], swell: u => 1 + (e < 0.99 ? 0.16 * bell((u - e) / 0.035) : 0) + (k === 10 && sd > 0 ? 0.13 * bell((u - 0.66) / 0.035) + 0.13 * bell((u - 0.80) / 0.035) : 0) }));
  } }
  // the breastbone: a flat bar of even width with rounded corners, and below it, apart, its small blunt sword
  { const slab = (ys, ws, d) => { const c = F.curve(ys.map(y => [CX, y, wallZ(CX, y, 13)])), w = u => { const i = clamp(u) * (ws.length - 1), k = Math.min(ws.length - 2, Math.floor(i)); return mix(ws[k], ws[k + 1], smooth(0, 1, i - k)); };
      const m = F.sweep(c, { sides: 14, rows: ys.length * 2, up: [0, 0, 1], taper: [3, 4], section: (u, a) => [d * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7, w(u) * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7] });
      F.paint(m, q => ({ col: boneCol(q), rough: 0.52, wet: 0.12, part: PART.bone, grain: 2, strength: 0.18 })); return strip(m); };
    L.push(slab([512, 490, 465, 440, 415, 390, 368, 350, 338], [15, 15, 15.5, 17, 18, 18, 17, 15, 12], 4.8), slab([341, 332, 322, 312], [6.5, 7.5, 7, 5], 2.8)); }
  return F.merge(L);
}
// the far wall, looked at from within: only its lower half and sides (its front is never seen). Dim, soft and warm: between two long
// round muscles the spine's ridge, bone by bone; higher up the ribs as faint bars
export function shell(F) {
  const Y = []; for (let y = -92; y <= 522; y += 9.33) Y.push(y); const A0 = 160, A1 = 380, N = 40, per = 28;
  const A = Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 - 1; return (270 + (A1 - A0) / 2 * Math.sign(t) * (0.45 * Math.abs(t) + 0.55 * Math.abs(t) ** 2.2)) * D2R; });   // (closer at the spine)
  const vert = y => 0.5 + 0.5 * Math.cos((y % per) / per * 2 * Math.PI);   // 1 at a vertebra's middle, 0 at the disc between two
  const m = F.grid(N, Y.length - 1, (i, j) => { const y = Y[j], e = 4.5 + 30 * smooth(-74, -92, y) + 30 * smooth(505, 522, y), p = inside(y, A[i], e, e), dx = Math.abs(p[0] - CX), bk = smooth(-0.2, -0.75, Math.sin(A[i])), v = vert(y); p[2] += bk * (17 * bell(dx / 17) + (6 + 3 * v) * bell(dx / (12 + 3 * v)) + 15 * bell((dx - 41) / 17) + 2.5 * v * bell((dx - 20) / 6)); const f = p[2] + 96; p[2] = -96 + 0.5 * (f + Math.sqrt(f * f + 64)); return p; }, { want: (p, n) => (CX - p[0]) * n[0] + (40 - p[2]) * n[2] });
  const rose = F.lin('#8d5f55'), deep = F.lin('#6c4540'), pale = F.lin('#c0a694');
  F.paint(m, p => { const s = 0.5 + 0.5 * nz(p[0] / 24, p[1] / 24, p[2] / 24), dx = Math.abs(p[0] - CX), v = vert(p[1]), rib = p[1] > 225 && dx > 40 ? bell((((p[1] + 0.32 * dx + 500) / 26.5) % 1 - 0.5) / 0.24) : 0, sp = bell(dx / 15) * smooth(0, -30, p[2]), fib = 0.5 + 0.5 * nz(p[0] / 3, p[1] / 30, 4); return { col: mix3(mix3(mix3(deep, rose, 0.35 + 0.4 * s + 0.2 * fib * bell((dx - 41) / 20)), pale, 0.30 * rib), pale, sp * (0.35 + 0.45 * v)), rough: 0.62, wet: 0.10, part: PART.dia, grain: 5, strength: 0.2 }; });
  delete m.uv; return m;
}
export const strips = m => { for (const k of ['cut', 'tan', 'uv', 'face', 'map', 'bv', 'ring', 'ends', 'pig']) delete m[k]; return m; };
void angle;
