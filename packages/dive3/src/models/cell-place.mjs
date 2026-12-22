// Where things lie in the cell (S7), in thousandths of a millimetre from the focus (x east, y up, z south), and when each
// is seen. One text for the model file, the picture of the lid and the notes. How many mitochondria and where they lie is
// ours: chosen so that the room looks as crowded as it is, with an order for the eye (the dome of the nucleus, the sheets
// round its right and far side, three open ways out from it, the mitochondria lying along rings round it).
import { TAU, D2R, add, sub, mul, dot, len, dist, norm, mix, smooth, clamp, rng, noise3, quatRot, quatMul, quatAxis, quatInv } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { KINDS, hullAt } from './cell-loaf.mjs';

export const NUC = PL.cell.nucleus.at.map(v => v * 1e6), NR = 4, AT = PL.cell.at.map(v => v * 1e6), BOX = PL.cell.box.map(v => v * 1e6);
export const OWN = PL.lob.own.map(p => (Array.isArray(p) ? p : [p.x, p.z])).map(p => [p[0] * 1e6, p[1] * 1e6]);
const S = {}; export const slabAt = Z => { PL.slab(Z, S); const u = 10 ** Z / 2 * 1e6; return { u, cut: S.cut * u, tide: S.tide * u, lid: S.lid * u }; };
export const Z0 = -4.35, Z9 = -6.1;                                      // the floor starts to sink; the last of it has gone
const scan = (f, a = Z0, b = Z9) => { if (f(a)) return a; if (!f(b)) return null; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return b; };

// ---- the sheets of the rough ER: walls round the dome's right and far side. th: degrees from +x (right) towards -z (far) ----
export const ER = { n: 7, pitch: 0.30, half: 0.045, foot: -1.7 };
const nn = noise3(11);
const lean = y => { const h = y - NUC[1], w = Math.atan(0.62), y1 = NR * Math.sin(w), r1 = NR * Math.cos(w); return h < y1 ? Math.sqrt(Math.max(0.01, NR * NR - h * h)) : r1 - 0.62 * (h - y1); };   // (the dome's own outline, then a straight lean inwards: a wall, not a roof)
export const erSpan = k => [[30, 134], [16, 156], [9, 140], [1, 162], [-4, 138], [2, 164], [14, 128]][k];
export const erTop = (k, th) => [1.14, 1.34, 1.55, 1.76, 1.94, 2.08, 2.12][k] + 0.13 * nn(k * 7.1, th / 30, 0.5) + 0.06 * nn(k * 3.1, th / 11, 4.5) - (k > 4 ? 0.06 : 0);
// (gaps from 0.7 to 1.4 of the pitch; near their ends the sheets fan out; a bay left open where we go in)
export const erR = (k, th, y) => { const [a, b] = erSpan(k), fan = smooth(34, 0, th - a) + smooth(34, 0, b - th); return lean(y) + 0.30 + ER.pitch * (k + 0.62 * nn(th / 41, k * 0.6, 2.2) + 0.30 * nn(th / 17, k * 1.7, 0.6)) + 1.05 * smooth(44, -10, th) + 0.35 * smooth(116, 160, th) + 0.16 * fan * (k - 2.5) * 0.5 + 0.04 * nn(th / 13, k * 2.3, 1.1); };
export const erPoint = (k, th, y) => { const r = erR(k, th, y), a = th * D2R; return [NUC[0] + r * Math.cos(a), y, NUC[2] - r * Math.sin(a)]; };
const polar = p => { const x = p[0] - NUC[0], z = p[2] - NUC[2]; let th = Math.atan2(-z, x) / D2R; if (th < -120) th += 360; return [Math.hypot(x, z), th]; };
export function inER(p, g) {
  const [r, th] = polar(p); if (th < -46 || th > 176) return false; const y = clamp(p[1], ER.foot, 2.3);
  for (let k = 0; k < ER.n; k++) { const [a, b] = erSpan(k); if (th < a - 7 || th > b + 7) continue; if (p[1] > erTop(k, th) + g) continue; if (Math.abs(r - erR(k, th, y)) < g + 0.06) return true; }
  return false;
}
// ---- the other landmarks: [middle, how much room] ----
export const GOLGI = { at: [6.3, 1.22, -5.0], room: 1.75, axis: norm([0.62, 0.72, -0.10]) };
export const SUGAR = [{ at: [-1.6, 0.75, 8.6], r: 1.7 }, { at: [6.6, 0.70, 4.9], r: 1.35 }];
export const FAT = [{ at: [-9.4, 1.15, 5.4], r: 1.05 }, { at: [-8.0, 0.85, 6.8], r: 0.62 }, { at: [8.6, 1.0, 1.3], r: 0.72 }, { at: [4.2, 0.85, -10.2], r: 0.85 }];
// the smooth ER's net: joints about 0.55 apart in a patch right of the near bay, each linked to its two or three nearest
export const NET = (() => {
  const R = rng(77), nodes = [], links = [], mid = [5.3, 2.7], at = (x, z) => ((x - mid[0]) / 2.1) ** 2 + ((z - mid[1]) / 1.55) ** 2;
  for (let i = 0; i < 4000 && nodes.length < 26; i++) { const x = mid[0] + (R() * 2 - 1) * 2.1, z = mid[1] + (R() * 2 - 1) * 1.55; if (at(x, z) > 1) continue; const p = [x, 1.15 + 0.36 * nn(x * 0.7, 3.3, z * 0.7) + 0.22 * (R() - 0.5), z]; if (nodes.some(q => dist(p, q) < 0.62)) continue; nodes.push(p); }
  const deg = nodes.map(() => 0), pairs = []; for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) pairs.push([dist(nodes[i], nodes[j]), i, j]); pairs.sort((a, b) => a[0] - b[0]);
  const cross2 = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  for (const [d, i, j] of pairs) { if (d > 1.3 || deg[i] > 2 || deg[j] > 2) continue; if (links.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && cross2(nodes[a], nodes[b], nodes[i], nodes[j]))) continue; links.push([i, j]); deg[i]++; deg[j]++; }
  return { nodes, links, mid, at };
})();
// ---- the open ways: from the dome outwards, a run of points and the half width ----
export const WAYS = [
  { w: 0.62, p: [[-1.2, 2.4], [0.6, 4.4], [2.2, 7.4], [2.4, 13]] },
  { w: 0.55, p: [[-5.6, 0.9], [-8.4, 1.6], [-11.2, 0.4], [-16, -0.6]] },
  { w: 0.60, p: [[2.6, 0.3], [5.0, 0.9], [7.0, -0.9], [11, -1.2]] },
];
const seg = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t); };
export const wayAt = (x, z) => { let m = 9; for (const w of WAYS) for (let i = 0; i + 1 < w.p.length; i++) m = Math.min(m, seg([x, z], w.p[i], w.p[i + 1]) - w.w); return m; };
// how deep inside our cell's outline a place is
export const wallAt = (x, z) => { let m = Infinity, ins = false; for (let i = 0, j = OWN.length - 1; i < OWN.length; j = i++) { const a = OWN[i], b = OWN[j]; m = Math.min(m, seg([x, z], a, b)); if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins ? m : -m; };

// microtubules: stiff, long bends along the ways, from beside the dome to the wall, none quite like its neighbour (start, pull, end)
export const RODS = [
  [[-2.7, 0.25, 3.15], [0.4, 0.15, 5.6], [2.0, 1.25, 13]], [[-1.75, -0.1, 3.0], [1.4, 0.0, 5.0], [3.3, 0.9, 13]],
  [[-5.5, 1.0, 1.45], [-9.4, 1.25, 2.3], [-17, 1.0, 0.0]], [[-5.9, 0.85, 0.55], [-9.0, 1.0, 1.35], [-17, 1.35, -2.2]],
  [[3.7, 1.0, 1.25], [6.0, 1.15, 1.0], [12, 1.05, -2.0]], [[4.1, 0.75, 0.55], [6.2, 0.9, 0.2], [12, 1.15, -3.4]],
].map(([a, b, c]) => { const out = []; for (let i = 0; i <= 60; i++) { const t = i / 60, p = add(add(mul(a, (1 - t) ** 2), mul(b, 2 * t * (1 - t))), mul(c, t * t)); if (wallAt(p[0], p[2]) < 0.42) break; out.push(p); } return out; });
const rodAt = p => { let m = 9; for (const r of RODS) for (const q of r) m = Math.min(m, dist(p, q)); return m; };
// ---- a copy of a mitochondrion: the four bytes the set reads (sets/cell.js, LOAF_MOVE) and the same bend here ----
// tint bytes: kind and length, how much it bends, which way it bends (about its own axis); ao
export const LOAF = { less: 0.86, more: 0.30, bend: 0.20, snake: [0, 0.10, -0.55], taper: 0.13 };
export function loafBytes(kind, l, bend, way) { return [Math.round(255 * (kind + mix(0.04, 0.96, l)) / 3), Math.round(255 * bend), Math.round(255 * way)]; }
export function loafShape(b) { const k3 = b[0] / 255 * 3, kind = Math.min(2, Math.floor(k3)), l = LOAF.less + LOAF.more * (k3 - kind), a = b[2] / 255 * TAU, k = b[1] / 255 * LOAF.bend / KINDS[kind].H; return { kind, l, H: KINDS[kind].H * l, R: KINDS[kind].R, D: [Math.cos(a) * k, Math.sin(a) * k], c: LOAF.snake[kind] / KINDS[kind].H, taper: LOAF.taper * Math.sin(TAU * (7.3 * b[1] + 3.1 * b[2]) / 255) }; }
export const loafPoint = (o, t, a) => { const [x0, y0, z0] = hullAt(t, a), x = x0 * o.H, f = (1 + o.c * x) * x * x; const r = o.R * (1 + o.taper * x0); return [x, y0 * r + o.D[0] * f, z0 * r + o.D[1] * f]; };
const axisOf = (o, it, n = 5) => Array.from({ length: n }, (_, i) => { const x = (i / (n - 1) * 2 - 1) * (o.H - o.R * 0.8), f = (1 + o.c * x) * x * x; return add(it.p, mul(quatRot(it.q, [x, o.D[0] * f, o.D[1] * f]), it.s)); });

// (the floor of the wide view stands at 0.67: a body that only just comes through it is a sliver, no body; nor may the plane of the lid leave less than its lower half, or only nick it)
const sliver = it => { const o = loafShape(it.b); let hi = -9, lo = 9; for (let j = 1; j < 10; j++) for (let i = 0; i < 8; i++) { const y = it.p[1] + it.s * quatRot(it.q, loafPoint(o, -Math.cos(Math.PI * j / 10), i / 8 * TAU))[1]; hi = Math.max(hi, y); lo = Math.min(lo, y); } const x = (2.27 - lo) / (hi - lo); return (hi > 0.64 && hi < 1.02) || (x > 0 && x < 0.50) || (x > 0.95 && x < 1.02); };
export function finish(it) {
  const o = loafShape(it.b); let lo = 9, hi = -9; for (let j = 1; j < 16; j++) for (let i = 0; i < 12; i++) { const y = it.p[1] + it.s * quatRot(it.q, loafPoint(o, -Math.cos(Math.PI * j / 16), i / 12 * TAU))[1]; lo = Math.min(lo, y); hi = Math.max(hi, y); }
  it.o = o; it.lo = lo - 0.012; it.hi = hi + 0.012; it.L = 2 * o.H * it.s;
  it.in = scan(Z => slabAt(Z).tide < it.hi); it.touch = scan(Z => slabAt(Z).cut < it.hi); it.gone = scan(Z => slabAt(Z).cut < it.lo); it.gone = it.gone === null ? Z9 : it.gone; it.touch = it.touch === null ? Z9 : it.touch;
  return it;
}
const lying = (dir, tilt, roll) => { const y = quatAxis([0, 1, 0], Math.atan2(-dir[1], dir[0])), t = quatAxis([0, 0, 1], tilt), r = quatAxis([1, 0, 0], roll); return quatMul(quatMul(y, t), r); };

let made = null;
export function loaves() {
  if (made) return made; const R = rng(41), out = [], fits = it => {
    const o = loafShape(it.b), A = axisOf(o, it), r = o.R * it.s; it.A = A; it.r = r; if (!it.hand && sliver(it)) return false;
    for (const p of A) {
      if (wallAt(p[0], p[2]) < r + 0.42) return false; if (dist(p, NUC) < NR + r + 0.16 || (!it.hand && p[1] > 0.4 && Math.hypot(p[0] - NUC[0], p[2] - NUC[2]) < 3.0 + r)) return false;
      if (p[1] > -1.8) for (const q of [p, add(p, [0, -0.25, 0]), add(p, [0, 0.25, 0])]) if (inER(q, r + 0.05)) return false;
      if (!it.hand && wayAt(p[0], p[2]) < r * (p[1] > 0.2 ? 0.9 : 0.2)) return false;
      if (p[1] < 2 && NET.at(p[0], p[2]) < 1.35) return false;
      if (Math.hypot(p[0] - GOLGI.at[0], Math.max(0, p[1] - GOLGI.at[1]), p[2] - GOLGI.at[2]) < GOLGI.room + r) return false; if (!it.hand && rodAt(p) < r + 0.10) return false;
      for (const f of FAT) if (Math.hypot(p[0] - f.at[0], Math.max(0, p[1] - f.at[1]) * 0.6, p[2] - f.at[2]) < f.r + r + 0.10) return false; for (const s of SUGAR) if (Math.hypot(p[0] - s.at[0], p[2] - s.at[2]) < s.r + r && p[1] < 2.0) return false;
    }
    for (const q of out) { const g = r + q.r + 0.05; if (Math.abs(q.p[0] - it.p[0]) > 3 || Math.abs(q.p[2] - it.p[2]) > 3) continue; for (const a of A) for (const b of q.A) if (dist(a, b) < g) return false; for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j + 1 < q.A.length; j++) if (dist(mul(add(A[i], A[i + 1]), 0.5), mul(add(q.A[j], q.A[j + 1]), 0.5)) < g) return false; }
    return true;
  };
  // the three placed ones (PL.cell.loaves): one of them is being opened at every moment
  for (const [kind, p, d] of PL.cell.loaves) {
    const k = { short: 0, bean: 1, long: 2 }[kind], u = norm(d), it = { p: p.map(v => v * 1e6), s: 1, b: loafBytes(k, 0.5, k === 1 ? 0.75 : 0.35, k === 1 ? 0.25 : 0.72), q: lying([u[0], u[2]], Math.asin(u[1]), 0.1), hand: true, hero: true };
    const c = loafShape(it.b); it.A = axisOf(c, it); it.r = c.R; out.push(it);
  }
  // the rest, a layer at a time: those the plane opens in the wide view first, then those whole between them, then the deeper
  const field = p => { const a = Math.atan2(p[2] - NUC[2], p[0] - NUC[0]), n = nn(p[0] / 5.5, p[1] / 3, p[2] / 5.5) * 0.9 + 0.25 * smooth(6, 12, Math.hypot(p[0] - NUC[0], p[2])); return a + Math.PI / 2 + n; };
  const layers = [[2.13, 0.13, 128, 0.12], [1.32, 0.16, 100, 0.22], [0.50, 0.16, 72, 0.24], [-0.35, 0.18, 50, 0.26], [-1.20, 0.20, 30, 0.28]];
  for (const [y, dy, want, tilt] of layers) {
    let n = 0; for (let i = 0; i < 9000 && n < want; i++) {
      const x = AT[0] + (R() * 2 - 1) * BOX[0], z = AT[2] + (R() * 2 - 1) * BOX[2], far = Math.hypot(x, z); if (y < 1 && far > mix(10, 6, smooth(0.6, -1.2, y))) continue;
      const u = R(), k = u < 0.20 ? 0 : u < 0.68 ? 1 : 2, p = [x, y + (R() * 2 - 1) * dy, z], a = field(p) + (R() + R() + R() - 1.5) * 0.75, it = { p, s: 0.90 + 0.22 * R(), b: loafBytes(k, R(), 0.15 + 0.85 * R(), R()), q: lying([Math.cos(a), Math.sin(a)], (R() + R() - 1) * tilt, (R() * 2 - 1) * 0.35) };
      if (!fits(it)) continue; out.push(it); n++;
    }
  }
  return (made = out.map(finish).filter(it => it.in !== null && it.gone < Z0 && it.gone < it.in));
}
export { norm, dot, len, sub, quatInv };
