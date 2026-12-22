// Where things lie in the cell (S7), in thousandths of a millimetre from the focus (x east, y up, z south). One text for the
// model file, the pictures of the lid and the floor and the notes. How many mitochondria and where they lie is ours: chosen so
// that the room looks as crowded as it is, with an order for the eye (the dome of the nucleus, the sheets round its right and
// far side, open ways out from it, the mitochondria lying along rings round it).
// THE ROOM GOES DOWN LIKE A LIFT. Places are written for the plane at 2.27 and the floor at 0.67, as they are about Z -4.65.
// From there on the plane sinks and everything in the room but the dome sinks with it, `makeWay` moving it out from the
// dome, which comes up through the floor and is wider there. So nothing in the room is ever sliced away, shrunk or born: it
// comes out of the floor as that first sinks (Z -4.35 to -4.65), and it goes past you, or into the haze.
import { TAU, D2R, add, sub, mul, dot, len, dist, norm, mix, smooth, clamp, rng, noise3, quatRot, quatMul, quatAxis } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { KINDS, hullAt } from './cell-loaf.mjs';
import { VARIANTS } from './cell-open.mjs';

export const NUC = PL.cell.nucleus.at.map(v => v * 1e6), NR = 4, AT = PL.cell.at.map(v => v * 1e6), BOX = PL.cell.box.map(v => v * 1e6);
export const OWN = PL.lob.own.map(p => (Array.isArray(p) ? p : [p.x, p.z])).map(p => [p[0] * 1e6, p[1] * 1e6]);
export const PLANE = 2.27, FLOOR = 0.67, Z0 = -4.35, Z9 = -6.4;            // the floor starts to sink at Z0; the last of it has gone at Z9
const S = {}; // how high what was at the plane stands now: the slab's plane, but its corner at Z -4.95 rounded off from Z -4.7 on, or the whole
// room would set off at once (sets/cell.js, `down`)
export const downAt = u => PLANE - Math.log(1 + Math.exp(1.5 * (PLANE - 0.4 * u))) / 1.5;
export const slabAt = Z => { PL.slab(Z, S); const u = 10 ** Z / 2 * 1e6, cut = downAt(u); return { u, cut, tide: S.tide * u + cut - S.cut * u, lid: S.lid * u }; };
const scan = (f, a = Z0, b = Z9) => { if (f(a)) return a; if (!f(b)) return null; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return b; };
// how wide the dome is at a height, and how far things make way for it with the plane at `cut` (sets/cell.js, update and `way`, are these two)
export const domeR = y => Math.sqrt(Math.max(0, NR * NR - Math.max(0, y - NUC[1]) ** 2));
export const wayOf = cut => 0.5 * (domeR(cut - PLANE + FLOOR) - domeR(FLOOR)), wayAt12 = r => clamp((12 - r) / 5);
export const GONE = [-5.05, -6.35, 11.5, .62];                                // D3.leave's numbers: how the room goes, outside in
// when a thing has gone down through the floor (CELL_SINK in sets/cell.js: 0.70), its far end l from its middle; p: what does not reach past itself (a cluster of the sheets) gives -l
export const goneAt = (p, l) => { const x = p[0] - NUC[0], z = p[2] - NUC[2], r = Math.hypot(x, z) || 1, q = Z => { const s = slabAt(Z), k = 1 + wayOf(s.cut) * wayAt12(r) / r; return Math.hypot(Math.max(0, Math.hypot(NUC[0] + x * k, NUC[2] + z * k) + l), s.tide) / s.u; }, g = Z => { const t = clamp((GONE[0] - Z) / (GONE[0] - GONE[1])); return Z >= GONE[0] ? 1e4 : 0.84 * GONE[2] * (GONE[3] / GONE[2]) ** (t * t * (3 - 2 * t)); }; return scan(Z => q(Z) > g(Z), -4.6, Z9) || Z9; };

// ---- the sheets of the rough ER: walls round the dome's right and far side. th: degrees from +x (right) towards -z (far) ----
const nn = noise3(11);
export const ER = { half: 0.045, lean: 0.36, foot: FLOOR - 0.06 };
// six places for a sheet round the dome, r_k at the floor: gaps from a hand's breadth to all but none
export const erR = (k, th) => { let r = 3.36 + 0.10 * nn(th / 40, 0.3, 7.7); for (let i = 1; i <= k; i++) r += 0.115 + 0.40 * clamp(0.42 + 0.62 * nn(th / 38, i * 1.9, 2.2) + 0.25 * nn(th / 15, i * 2.7, 0.6)) + 0.10 * smooth(40, 6, th); return r + 0.05 * nn(th / 9, k * 0.3, 5.1) + 0.55 * smooth(40, 4, th) + 0.25 * smooth(130, 165, th); };
const TOP = [1.40, 1.66, 1.86, 2.06, 2.30, 2.36], topAt = (k, th) => TOP[k] + 0.10 * nn(k * 7.1, th / 26, 0.5) + 0.05 * nn(k * 3.1, th / 10, 4.5);
// a sheet's line on the floor: a run along one place, or out along one and back along the next round a tight bend: one surface
const run = (k, a, b) => { const n = Math.max(2, Math.round(Math.abs(b - a) / 2.6)); return Array.from({ length: n + 1 }, (_, i) => { const th = mix(a, b, i / n); return { th, r: erR(k, th), top: topAt(k, th) }; }); };
const bend = (k, j, a, way) => { const n = 7, r0 = erR(k, a), r1 = erR(j, a), h = (r1 - r0) / 2, m = (r0 + r1) / 2; return Array.from({ length: n - 1 }, (_, i) => { const t = Math.PI * (i + 1) / n; return { th: a + way * h * 1.25 * Math.sin(t) / m / D2R, r: m - h * Math.cos(t), top: mix(topAt(k, a), topAt(j, a), (i + 1) / n) }; }); };
const xz = q => ({ x: NUC[0] + q.r * Math.cos(q.th * D2R), z: NUC[2] - q.r * Math.sin(q.th * D2R), top: q.top });
export const SHEETS = [
  { line: run(0, 34, 122), ends: [1, 1], tone: 0.0, holes: [{ at: 0.30, y: 0.42, r: 0.20 }] },
  { line: [...run(1, 146, 19), ...bend(1, 2, 19, -1), ...run(2, 19, 136)], ends: [1, 1], tone: 0.25, holes: [{ at: 0.86, y: 0.50, r: 0.24 }] },
  { line: [...run(3, 26, 152), ...bend(3, 4, 152, 1), ...run(4, 152, 12)], ends: [1, 1], tone: 0.6, holes: [{ at: 0.62, y: 0.52, r: 0.26 }, { at: 0.94, y: 0.55, r: 0.25 }] },
  { line: run(5, 58, 158), ends: [1, 1], tone: 1.0, holes: [{ at: 0.52, y: 0.50, r: 0.27 }, { at: 0.70, y: 0.62, r: 0.22 }, { at: 0.86, y: 0.45, r: 0.28 }] },
].map(s => { const P = s.line.map(xz), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z)); return { ...s, P, L, long: L[L.length - 1] }; });
// a place on sheet s: d along its line, y; its way across (N, outwards), the lean taken in
export function sheetAt(s, d, y) {
  const { P, L } = s; let i = 0; const D = clamp(d, 0, s.long - 1e-6); while (i + 2 < L.length && L[i + 1] < D) i++; const f = (D - L[i]) / (L[i + 1] - L[i] || 1), q = j => P[clamp(j, 0, P.length - 1)];
  const h = (a, b, c, e, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3), g = k => h(q(i - 1)[k], q(i)[k], q(i + 1)[k], q(i + 2)[k], f), x = g('x'), z = g('z'), top = g('top'), r = Math.hypot(x - NUC[0], z - NUC[2]), k = 1 - ER.lean * (y - FLOOR) / r;
  return { p: [NUC[0] + (x - NUC[0]) * k, y, NUC[2] + (z - NUC[2]) * k], top };
}
const ERP = SHEETS.flatMap(s => Array.from({ length: Math.ceil(s.long / 0.12) }, (_, i) => sheetAt(s, i * 0.12, FLOOR).p));
export const erNear = p => { const q = Math.min(Math.max(p[1], FLOOR), PLANE) - FLOOR, x = p[0] - NUC[0], z = p[2] - NUC[2], r = Math.hypot(x, z) || 1, k = 1 + ER.lean * q / r, X = NUC[0] + x * k, Z = NUC[2] + z * k; let m = 9; for (const e of ERP) { const d = Math.abs(e[0] - X) + Math.abs(e[2] - Z); if (d < m * 1.42) m = Math.min(m, Math.hypot(e[0] - X, e[2] - Z)); } return m; };

// ---- the other landmarks: [middle, how much room] ----
export const GOLGI = { at: [6.4, 1.40, -4.9], room: 1.85, axis: norm([-0.44, 0.80, 0.42]) };
export const SUGAR = [{ at: [-1.6, FLOOR, 8.6], r: 1.75 }, { at: [6.9, FLOOR, 5.4], r: 1.35 }];
export const FAT = [{ at: [-9.4, 1.13, 5.4], r: 1.0 }, { at: [-8.0, 0.95, 6.8], r: 0.60 }, { at: [8.4, 1.05, 1.5], r: 0.72 }, { at: [4.2, 0.95, -10.2], r: 0.82 }];
// the smooth ER's net: joints about 0.6 apart in a patch right of the near bay, each linked to its two or three nearest, and
// tied to the near ends of the outer sheets
export const NET = (() => {
  const R = rng(77), nodes = [], links = [], mid = [6.0, 3.1], at = (x, z) => ((x - mid[0]) / 2.0) ** 2 + ((z - mid[1]) / 1.45) ** 2;
  for (let i = 0; i < 4000 && nodes.length < 22; i++) { const x = mid[0] + (R() * 2 - 1) * 2.0, z = mid[1] + (R() * 2 - 1) * 1.45; if (at(x, z) > 1) continue; const p = [x, 1.30 + 0.40 * nn(x * 0.7, 3.3, z * 0.7) + 0.30 * (R() - 0.5), z]; if (nodes.some(q => dist(p, q) < 0.66)) continue; nodes.push(p); }
  const deg = nodes.map(() => 0), pairs = []; for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) pairs.push([dist(nodes[i], nodes[j]), i, j]); pairs.sort((a, b) => a[0] - b[0]);
  const cross2 = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
  for (const [d, i, j] of pairs) { if (d > 1.35 || deg[i] > 2 || deg[j] > 2) continue; if (links.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && cross2(nodes[a], nodes[b], nodes[i], nodes[j]))) continue; links.push([i, j]); deg[i]++; deg[j]++; }
  // (the ties: from the end of the sheets' second pair and from the outermost's side to the nearest joints)
  const near = p => nodes.map((q, i) => [dist(p, q), i]).sort((a, b) => a[0] - b[0]).map(e => e[1]), S2 = SHEETS[2], e = sheetAt(S2, S2.long - 0.05, 1.35).p, e2 = sheetAt(S2, S2.long - 0.3, 1.75).p, n1 = near(e)[0], n2 = near(e2).find(i => i !== n1);
  return { nodes, links, mid, at, ties: [[e, n1], [e2, n2]] };
})();
// ---- the open ways: from the dome outwards, a run of points and the half width ----
export const WAYS = [
  { w: 0.55, p: [[-1.0, 3.2], [0.8, 5.2], [2.2, 7.8], [2.6, 13]] },
  { w: 0.50, p: [[-6.2, 0.9], [-9.0, 1.8], [-12, 2.4], [-16, 2.8]] },
  { w: 0.50, p: [[3.0, -0.4], [5.0, 0.4], [7.0, -0.9], [11, -1.6]] },
];
const seg = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t); };
export const wayAt = (x, z) => { let m = 9; for (const w of WAYS) for (let i = 0; i + 1 < w.p.length; i++) m = Math.min(m, seg([x, z], w.p[i], w.p[i + 1]) - w.w); return m; };
// how deep inside our cell's outline a place is
export const wallAt = (x, z) => { let m = Infinity, ins = false; for (let i = 0, j = OWN.length - 1; i < OWN.length; j = i++) { const a = OWN[i], b = OWN[j]; m = Math.min(m, seg([x, z], a, b)); if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins ? m : -m; };
// microtubules: a few stiff bends out along the ways, each at its own height, out of the floor beside the dome and into the wall
export const RODS = [
  [[-0.6, 0.50, 3.6], [0.7, 1.00, 6.0], [2.9, 1.95, 13.6]], [[-2.6, 0.55, 4.2], [-3.6, 1.25, 8.0], [-3.2, 1.30, 14]],
  [[-6.4, 0.55, 0.7], [-10, 1.45, 2.5], [-17, 1.75, 3.0]], [[3.4, 0.55, -0.4], [6.4, 1.35, 0.6], [12, 1.70, -3.0]],
].map(([a, b, c]) => { const out = []; for (let i = 0; i <= 60; i++) { const t = i / 60, p = add(add(mul(a, (1 - t) ** 2), mul(b, 2 * t * (1 - t))), mul(c, t * t)); if (wallAt(p[0], p[2]) < 0.36) break; out.push(p); } return out; });
const rodAt = p => { let m = 9; for (const r of RODS) for (const q of r) m = Math.min(m, dist(p, q)); return m; };

// ---- a copy of a whole mitochondrion: the three bytes the set reads (sets/cell.js, LOAF_MOVE) and the same shape here ----
export const LOAF = { less: 0.86, more: 0.30, bend: 0.34, snake: [0, 0.10, -0.55], taper: 0.13 };
export function loafBytes(kind, l, bend, way) { return [Math.round(255 * (kind + mix(0.04, 0.96, l)) / 3), Math.round(255 * bend), Math.round(255 * way)]; }
export function loafShape(b) { const k3 = b[0] / 255 * 3, kind = Math.min(2, Math.floor(k3)), l = LOAF.less + LOAF.more * (k3 - kind), a = b[2] / 255 * TAU, k = b[1] / 255 * LOAF.bend / KINDS[kind].H; return { kind, l, H: KINDS[kind].H * l, R: KINDS[kind].R, D: [Math.cos(a) * k, Math.sin(a) * k], c: LOAF.snake[kind] / KINDS[kind].H, taper: LOAF.taper * Math.sin(TAU * (7.3 * b[1] + 3.1 * b[2]) / 255) }; }
export const loafPoint = (o, t, a) => { const [x0, y0, z0] = hullAt(t, a), x = x0 * o.H, f = (1 + o.c * x) * x * x; const r = o.R * (1 + o.taper * x0); return [x, y0 * r + o.D[0] * f, z0 * r + o.D[1] * f]; };
// ---- a copy of an opened one: which body and how long (r), how much it bows to the side (g), its own tone (b); sets/cell.js, OPEN_MOVE ----
export const OPEN = { less: 0.90, more: 0.22, bow: 0.42 };
export const openBytes = (v, l, bow, hue) => [Math.round(255 * (v + mix(0.06, 0.94, l)) / 8), Math.round(255 * bow), Math.round(255 * hue)];
export function openShape(b) { const k = b[0] / 255 * 8, v = Math.min(7, Math.floor(k)), l = OPEN.less + OPEN.more * (k - v), V = VARIANTS[v]; return { v, l, H: V.H * l, R: V.R, bow: (b[1] / 255 - 0.5) * OPEN.bow, V }; }
export const openPoint = (o, p) => { const x = p[0] * o.l; return [x, p[1], p[2] + o.bow * x * x / o.H]; };

// each body's own tone (h 0..1), as a factor on its skin: from blue-green to olive, dark to pale; sets/cell.js, hue
export const hueOf = h => { const a = [0.72, 0.84, 0.98], b = [1.22, 1.06, 0.84], k = 0.80 + 0.36 * ((h * 5.7) % 1); return a.map((v, i) => mix(v, b[i], h) * k); };
const lying = (a, tilt, roll) => quatMul(quatMul(quatAxis([0, 1, 0], -a), quatAxis([0, 0, 1], tilt)), quatAxis([1, 0, 0], roll));
// the middle line as points, with the width there
const axisOf = it => { const o = it.o, n = 6, out = []; for (let i = 0; i < n; i++) { const e = o.H - o.R * 0.8, x = (i / (n - 1) * 2 - 1) * e; const p = it.open ? [x, Math.tan(o.V.tilt * D2R) * x / o.l + o.V.sag * (x / o.l) ** 2 - o.V.sink * o.R, o.bow * x * x / o.H] : [x, o.D[0] * (1 + o.c * x) * x * x, o.D[1] * (1 + o.c * x) * x * x]; out.push(add(it.p, mul(quatRot(it.q, p), it.s))); } return out; };

let made = null, why = 0; const no = k => { why = k; return false; };   // (why: which rule said no, for a placed body)
export function loaves() {
  if (made) return made; const R = rng(43), out = [];
  const far = p => 0.05 + 0.09 * smooth(6, 11, Math.hypot(p[0] - NUC[0], p[2] - NUC[2]));   // (further out things are moved closer together as the room makes way)
  const fits = (it, hand) => {
    it.o = it.open ? openShape(it.b) : loafShape(it.b); it.A = axisOf(it); it.r = it.o.R * it.s; const r = it.r;
    for (const p of it.A) {
      const d = Math.hypot(p[0] - NUC[0], p[2] - NUC[2]), low = p[1] - r;
      if (wallAt(p[0], p[2]) < r + 0.40) return no(1); if (erNear(p) < r + (hand ? 0.10 : 0.16)) return no(2);
      // (clear of the dome now, and once the room has gone down 1.7 and made way)
      if (d < domeR(low) + 0.10 && low < 1.6) return no(3); if (d + wayOf(0.6) < domeR(low - 1.67) + (low < 1.2 ? r * 0.8 : r * 0.55) + 0.08) return no(4);
      if (!hand && wayAt(p[0], p[2]) < r * (it.open ? 0.9 : p[1] > 1.0 ? 0.6 : 0.1)) return no(5);
      if (p[1] < 2.6 && NET.at(p[0], p[2]) < 1.38) return no(6); if (rodAt(p) < r + 0.09) return no(7);
      if (Math.hypot(p[0] - GOLGI.at[0], p[2] - GOLGI.at[2]) < GOLGI.room + r * 0.9) return no(8);
      for (const f of FAT) if (Math.hypot(p[0] - f.at[0], p[2] - f.at[2]) < f.r + r + 0.10) return no(9); for (const s of SUGAR) if (Math.hypot(p[0] - s.at[0], (p[2] - s.at[2]) / 0.8) < s.r + r * (p[1] > 1.6 ? 0.3 : 1)) return no(10);
    }
    for (const q of out) { const g = r + q.r + far(it.p); if (Math.abs(q.p[0] - it.p[0]) > 3.6 || Math.abs(q.p[2] - it.p[2]) > 3.6) continue; for (let i = 0; i + 1 < it.A.length; i++) for (let j = 0; j + 1 < q.A.length; j++) if (dist(it.A[i], q.A[j]) < g || dist(mul(add(it.A[i], it.A[i + 1]), 0.5), mul(add(q.A[j], q.A[j + 1]), 0.5)) < g || dist(it.A[i], mul(add(q.A[j], q.A[j + 1]), 0.5)) < g || dist(mul(add(it.A[i], it.A[i + 1]), 0.5), q.A[j]) < g) return no(11); }
    if (!it.open) { let hi = -9; for (let j = 1; j < 10; j++) for (let i = 0; i < 8; i++) hi = Math.max(hi, it.p[1] + it.s * quatRot(it.q, loafPoint(it.o, -Math.cos(Math.PI * j / 10), i / 8 * TAU))[1]); if (hi > PLANE - 0.03 || hi < FLOOR + 0.22) return no(12); it.hi = hi; }   // (a whole one stays whole; one that only just comes through the floor is a splinter)
    return true;
  };
  // The placed ones: big, near the focus, in the picture on a page (which looks along +x, +z to the right) and around you
  // (along -z), one of them the nearest opened thing at every moment. [body, x, z, degrees from +x towards +z, size, bow]
  for (const [v, x, z, a, s, bow] of [[0, 0.16, 1.34, 116, 1.28, 0.62], [1, 2.55, 1.72, 44, 1.28, 0.36], [5, 1.30, -0.30, 0, 1.10, 0.20], [3, 0.95, 3.10, 150, 1.12, 0.4], [4, -1.80, 3.95, 6, 1.10, 0.34], [6, 3.9, 0.35, 78, 1.05, 0.5]]) {
    const it = { open: true, hero: true, p: [x, PLANE, z], s, b: openBytes(v, 0.55, bow, 0.3 + 0.1 * v), q: lying(a * D2R, 0, 0) }; if (!fits(it, true)) throw new Error(`the placed body ${v} at ${x}, ${z} runs into something (rule ${why})`); out.push(it);
  }
  const turn = p => { const a = Math.atan2(p[2] - NUC[2], p[0] - NUC[0]); return a + Math.PI / 2 + 1.1 * nn(p[0] / 5.0, 3.3, p[2] / 5.0) + 0.25 * smooth(6, 12, Math.hypot(p[0] - NUC[0], p[2])); };
  const spot = () => [AT[0] + (R() * 2 - 1) * BOX[0], AT[2] + (R() * 2 - 1) * BOX[2]];
  for (let i = 0, n = 0; i < 30000 && n < 118; i++) {
    const [x, z] = spot(), p = [x, PLANE, z]; let v = Math.floor(R() * 8); if (out.some(q => q.open && q.o.v === v && dist(q.p, p) < 3.4)) v = (v + 1 + Math.floor(R() * 7)) % 8;
    const it = { open: true, p, s: 0.84 + 0.26 * R(), b: openBytes(v, R(), R(), R()), q: lying(turn(p) + (R() + R() - 1) * 0.8 + (R() < 0.5 ? Math.PI : 0), 0, 0) }; if (fits(it)) { out.push(it); n++; }
  }
  // whole ones between and under them: leaning as their neighbours do, up to 35 degrees; then the backs of a lowest layer in the floor
  const slope = p => 0.62 * nn(p[0] / 3.4 + 9, 1.1, p[2] / 3.4);
  for (const [y, dy, want, k, most] of [[1.42, 0.22, 80, 1, 0.62], [0.98, 0.16, 90, 0.7, 0.45], [0.60, 0.10, 60, 0.4, 0.25]]) for (let i = 0, n = 0; i < 16000 && n < want; i++) {
    const [x, z] = spot(), u = R(), kind = u < 0.26 ? 0 : u < 0.76 ? 1 : 2, p = [x, y + (R() * 2 - 1) * dy, z], t = clamp(slope(p) * k + (R() + R() - 1) * 0.22, -most, most);
    const it = { p, s: 0.84 + 0.28 * R(), b: loafBytes(kind, R(), 0.25 + 0.75 * R(), R()), q: lying(turn(p) + (R() + R() - 1) * 0.6, t, (R() * 2 - 1) * 0.8) }; if (fits(it)) { out.push(it); n++; }
  }
  for (const it of out) { it.L = 2 * it.o.H * it.s; it.in = it.open ? Z0 : Math.min(Z0, scan(Z => slabAt(Z).tide < it.hi + 0.01) || Z0); it.gone = goneAt(it.p, it.L / 2); }
  return (made = out);
}
export { norm, dot, len, sub };
