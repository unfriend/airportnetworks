// Where things lie in the cell (S7), in thousandths of a millimetre from the focus (x east, y up, z south).
// The cell is A CROWDED VOLUME CARVED OPEN, and it stands still: the fall is a pure zoom into it. Its opening is a shallow
// uneven hollow (carve): level with the neighbours' cut at the cell's skin, 2.27 above the focus, sinking to the shoulder of
// the nucleus in the middle, with pits that go deeper (pit). Whole bodies stand out of it, membranes run down into it, and
// what lies deeper is dimmer and bluer, layer under layer: there is no floor. Nothing rises steeper from the focus than the
// seat looks down, so that every thing leaves past the frame's edge as you fall, on its own ray.
// How many things there are and where they lie is ours: chosen so that it looks as crowded as a liver cell is, with an order for
// the eye (the dome of the nucleus, sheets round it, sheets round every mitochondrion). Sources: src/notes/S7.md
import { TAU, D2R, add, sub, mul, mad, dot, len, norm, mix, smooth, clamp, rng, noise3, cross } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { VARIANTS } from './cell-open.mjs';

export const NUC = PL.cell.nucleus.at.map(v => v * 1e6), NR = PL.cell.nucleus.r * 1e6, AT = PL.cell.at.map(v => v * 1e6), BOX = PL.cell.box.map(v => v * 1e6), PLANE = 2.27;
export const OWN = PL.lob.own.map(p => (Array.isArray(p) ? p : [p.x, p.z])).map(p => [p[0] * 1e6, p[1] * 1e6]);
const { hypot, min, max, abs, exp, cos, sin, atan2, PI } = Math, n1 = noise3(11), n2 = noise3(29), n3 = noise3(47);

// ---- the cell's outline: how far inside it a place lies ----
const insideAt = (x, z) => { let d = 1e9, on = false; for (let i = 0, j = OWN.length - 1; i < OWN.length; j = i++) { const [ax, az] = OWN[i], [bx, bz] = OWN[j], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)); d = min(d, hypot(x - ax - ex * t, z - az - ez * t)); if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) on = !on; } return on ? d : -d; };

const IG = 0.25, IW = 112, IX = AT[0] - BOX[0] - 1, IZ = AT[2] - BOX[2] - 1; let map = null;
export const inside = (x, z) => { if (!map) { map = new Float64Array((IW + 1) * (IW + 13)); for (let j = 0; j < IW + 13; j++) for (let i = 0; i <= IW; i++) map[j * (IW + 1) + i] = insideAt(IX + i * IG, IZ + j * IG); } const u = clamp((x - IX) / IG, 0, IW - 0.001), v = clamp((z - IZ) / IG, 0, IW + 11.999), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = j * (IW + 1) + i; return (map[o] * (1 - f) + map[o + 1] * f) * (1 - g) + (map[o + IW + 1] * (1 - f) + map[o + IW + 2] * f) * g; };

// ---- the hollow ----
export const polar = (x, z) => { const a = x - NUC[0], b = z - NUC[2], r = hypot(a, b) || 1e-6; return { r, a, b, near: b / r, side: a / r }; };   // (near: 1 towards the seat, -1 the far side)
export const carve = (x, z) => {
  const { r, near } = polar(x, z), far = smooth(0.45, -0.55, near), k = mix(0.13, 0.27, far), q = max(0, r - 3.05), d = inside(x, z);
  const y = -0.06 + 2.12 * (1 - exp(-q * k)) + 0.16 * n1(x * 0.36, 1.7, z * 0.36) * smooth(3.4, 6, r);
  return mix(y, PLANE - 0.16, smooth(3.4, 1.2, d)) - 2.7 * max(0, 1 - max(0, d) / 2.6) ** 2;   // (and it falls off towards the crevice between it and its neighbours, as they do: no rim)
};
// the pits: a few places where one looks further down
const PITS = [[4.9, -1.5, 0.9, 0.75], [1.9, 4.6, 0.75, 0.55], [-1.2, -6.4, 0.95, 0.9], [-8.6, -1.2, 1.0, 0.9], [-6.6, 5.4, 0.8, 0.7], [6.8, 6.6, 0.9, 0.8], [5.9, -7.4, 0.9, 0.9], [-11.6, 3.4, 1.0, 0.8], [-10.4, -6.6, 0.9, 0.8], [0.4, 10.6, 1.0, 0.9], [-4.4, 11.6, 0.9, 0.9], [-4.9, -11.4, 0.9, 0.9], [2.0, -11.4, 0.9, 0.8]];
export const pit = (x, z) => { let s = 0; for (const [a, b, r, d] of PITS) { const q = hypot(x - a, z - b) / (r * (1 + 0.25 * n2(x * 0.8, 3, z * 0.8))); if (q < 1.5) s = max(s, d * smooth(1.5, 0.45, q)); } return s; };
export const top = (x, z) => carve(x, z) - pit(x, z);
export const lean = (x, z, f = top) => { const e = 0.12; return norm([(f(x - e, z) - f(x + e, z)) / (2 * e), 1, (f(x, z - e) - f(x, z + e)) / (2 * e)]); };   // the hollow's own normal
// how much light is left so deep under the hollow, and how blue: 1 at its surface
export const deepness = p => max(0, carve(p[0], p[2]) - p[1]);

// ---- the landmarks ----
export const SUGAR = [{ at: [2.0, 7.4], r: 1.65 }, { at: [-7.9, -6.0], r: 1.55 }, { at: [4.4, 3.2], r: 0.88 }];
export const GOLGI = [{ at: [5.5, -4.6], r: 1.15, turn: 58, size: 1 }, { at: [-9.3, 7.4], r: 0.95, turn: -35, size: 0.82 }];
export const FAT = [{ at: [-11.0, -1.9], r: 0.98 }, { at: [7.3, 0.6], r: 0.66 }, { at: [2.7, -9.4], r: 0.80 }];
// the sheets close round the nucleus have a belt of their own, wide to the right and far away, narrow towards the seat's left
export const belt = (x, z) => { const { a, b } = polar(x, z), w = atan2(-b, a) / D2R, k = max(smooth(-75, -25, w) * smooth(178, 130, w), 0); return mix(0.42, 1.42, k) + 0.12 * n1(w / 30, 9.1, 0.4); };
const nucAway = p => hypot(p[0] - NUC[0], p[1] - NUC[1], p[2] - NUC[2]) - NR;

// ---- the mitochondria: bent bodies of many lengths and girths, each a chain of balls about its middle line ----
// { line: [[x, y, z], ..], r (its girth), H (half its length), kind 'whole' | 'open', seed }
function chain(b) { const L = b.line, n = L.length, out = []; for (let i = 0; i < n; i++) { const t = 2 * i / (n - 1) - 1, r = b.r * Math.sqrt(max(0, 1 - abs(t) ** 3.2)) ** 0.98; if (r > 0.3 * b.r) out.push([L[i][0], L[i][1], L[i][2], r]); } return out; }
const hits = (A, B, gap) => { for (const a of A) for (const b of B) { const d = a[3] + b[3] + gap, x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; if (x * x + y * y + z * z < d * d) return true; } return false; };
const wayOut = (x, z) => { const { a, b, r } = polar(x, z); return atan2(b, a) + PI / 2; };
// the line of a body: from its middle, turned, bent, with an S in it, riding the hollow
function lineOf(x, z, H, r, turn, bow, ess, nose, sink) {
  const n = max(5, Math.round(H / 0.16) | 1), L = []; for (let i = 0; i < n; i++) { const t = 2 * i / (n - 1) - 1, s = t * (H - 0.35 * r), c = bow * t * t * H + ess * H * Math.sin(PI * t), X = x + cos(turn) * s - sin(turn) * c, Z = z + sin(turn) * s + cos(turn) * c, y = min(top(X, Z), top(x, z) + 0.5 * (top(X, Z) - top(x, z))) - sink * r + nose * s * 0.5; L.push([X, y, Z]); }
  return L;
}
const HEROES = [   // the opened ones: which body, where, how turned (degrees), how much it leans past the hollow's own lean
  { v: 0, at: [2.35, 1.15], turn: 62, k: 1.06 }, { v: 4, at: [1.75, -2.95], turn: 128, k: 1.0 }, { v: 1, at: [-0.9, 5.55], turn: 12, k: 1.04 }, { v: 3, at: [-7.7, 1.9], turn: 74, k: 1.05 }, { v: 6, at: [3.9, -1.0 + 0.1], turn: 20, k: 0.98 },
  { v: 5, at: [6.0, 4.6], turn: 150, k: 1.0 }, { v: 7, at: [-4.5, -6.3], turn: 165, k: 1.1 }, { v: 2, at: [-6.2, 6.6], turn: 40, k: 1.15 }, { v: 1, at: [0.4, -7.3], turn: 28, k: 1.0 }, { v: 0, at: [-9.2, 4.4], turn: 105, k: 0.98 }, { v: 4, at: [6.9, -1.9], turn: 80, k: 1.05 }, { v: 6, at: [-2.2, 9.3], turn: 100, k: 1.0 }, { v: 3, at: [-9.7, -4.0 - 0.6], turn: 15, k: 1.0 }, { v: 5, at: [5.4, 9.2], turn: 50, k: 1.05 }, { v: 7, at: [-1.0, -11.0], turn: 95, k: 1.1 }, { v: 0, at: [-12.7, 7.4], turn: 70, k: 1.0 },
];
let bodies = null;
export function mito() {
  if (bodies) return bodies; const out = [], R = rng(977), cells = new Map(), key = (x, z) => Math.floor(x / 1.5) + ',' + Math.floor(z / 1.5);
  const near = b => { const S = new Set(); for (const c of b.balls) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cells.get(key(c[0] + 1.5 * i, c[2] + 1.5 * j)) || []) S.add(o); return S; };
  const keep = b => { out.push(b); for (const c of b.balls) { const k = key(c[0], c[2]); if (!cells.has(k)) cells.set(k, new Set()); cells.get(k).add(b); } };
  const free = (b, gap, layer = 0) => {
    for (const c of b.balls) {
      const [x, y, z, r] = c, d = inside(x, z); if (d < r + 0.10) return false; if (nucAway(c) - r < (layer ? 0.1 : belt(x, z))) return false;
      if (y + r > max(0.10, 0.25 * hypot(x, z)) + 0.22 && z > 1 && z > abs(x)) return false;   // (never over the seat's way of looking)
      if (!layer) { for (const s of SUGAR) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r * 0.6) return false; for (const s of GOLGI) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r * 0.8) return false; }
      for (const s of FAT) if (hypot(x - s.at[0], y - (top(...s.at) - 0.35 * s.r), z - s.at[1]) < s.r + r + 0.08) return false;
    }
    for (const o of near(b)) if (hits(b.balls, o.balls, gap)) return false; return true;
  };
  for (const h of HEROES) { const V = VARIANTS[h.v], [x, z] = h.at, up = lean(x, z), t = h.turn * D2R, along = norm(sub([cos(t), 0, sin(t)], mul(up, dot([cos(t), 0, sin(t)], up)))), across = cross(along, up), at = [x, top(x, z) + 0.10, z], b = { kind: 'open', v: h.v, k: h.k, H: V.H * h.k, r: V.R * h.k, at, up, along, across, seed: out.length }; b.line = Array.from({ length: 7 }, (_, i) => mad(mad(at, along, (i / 3 - 1) * (b.H - 0.35 * b.r)), up, -0.3 * b.r)); b.balls = chain(b); keep(b); }
  // sizes: mostly 1 to 2.4 long and 0.6 to 0.9 wide, a few worms to 4, some all but round
  const size = u => { const k = R(); if (u < 0.16) return [1.5 + 0.75 * k, 0.27 + 0.09 * R()]; if (u < 0.55) return [0.85 + 0.6 * k, 0.32 + 0.14 * R()]; if (u < 0.85) return [0.52 + 0.34 * k, 0.31 + 0.15 * R()]; return [0.40 + 0.10 * k, 0.33 + 0.12 * R()]; };
  for (const [tries, gap, from] of [[5000, 0.36, 0], [14000, 0.32, 0.16], [16000, 0.28, 0.45], [16000, 0.24, 0.7]]) for (let i = 0; i < tries; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1); if (inside(x, z) < 0.4) continue; const [H, r] = size(from + (1 - from) * R()), t = (R() < 0.55 ? wayOut(x, z) + 0.9 * (R() - 0.5) : TAU * R());
    const b = { kind: 'whole', H, r, seed: i, turn: t }; b.line = lineOf(x, z, H, r, t, 0.34 * (R() - 0.5) * 1.5, 0.12 * (R() - 0.5) * min(1.6, H), (R() - 0.5) * 0.7, 0.10 + 0.55 * R()); b.balls = chain(b); if (free(b, gap)) keep(b);
  }
  // lysosomes, peroxisomes: small round ones in what is left
  for (const [kind, many, lo, hi] of [['lyso', 15, 0.20, 0.36], ['perox', 20, 0.17, 0.26]]) for (let i = 0, k = 0; i < 20000 && k < many; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1), r = mix(lo, hi, R()); if (inside(x, z) < 0.6) continue; const y = top(x, z) + 0.15 * r, b = { kind, H: r, r, seed: i, line: [[x, y, z]], balls: [[x, y, z, r]] }; if (free(b, 0.08)) { keep(b); k++; }
  }
  return bodies = out;
}
// the layer under them: blunt shapes in the dark, where one looks down between
let under = null;
export function deep() {
  if (under) return under; const R = rng(311), out = [];
  for (let i = 0; i < 9000 && out.length < 130; i++) { const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1); if (inside(x, z) < 0.9 || polar(x, z).r < 4.6) continue; const H = 0.5 + 0.8 * R(), r = 0.30 + 0.16 * R(), t = TAU * R(), b = { kind: 'deep', H, r, seed: i }; b.line = lineOf(x, z, H, r, t, 0.3 * (R() - 0.5), 0, 0.3 * (R() - 0.5), 0).map(p => [p[0], p[1] - 0.80 - 0.45 * pit(x, z), p[2]]); b.balls = chain(b); if (b.line.reduce((s, p) => s + pit(p[0], p[2]), 0) / b.line.length < 0.12 && away([x, top(x, z) - 0.1, z])[0] < 0.42) continue; if (out.every(o => !hits(b.balls, o.balls, 0.22))) out.push(b); }
  return under = out;
}

// ---- how far a place is from the nearest body, soft where two meet: the sheets of the ER are its level lines ----
let grid = null; const G = 0.9;
const cellOf = v => Math.floor(v / G);
function balls() { if (grid) return grid; grid = new Map(); mito().forEach((b, i) => { for (const c of b.balls) { const a = cellOf(c[0]), d = cellOf(c[2]); for (let x = -2; x < 3; x++) for (let z = -2; z < 3; z++) { const k = (a + x) * 4096 + d + z; let m = grid.get(k); if (!m) grid.set(k, m = []); m.push([c[0], c[1], c[2], c[3], i]); } } }); return grid; }
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export function away(p) {   // -> [distance, whose: -1 the nucleus, 0.. a body, -2 a patch]
  const [x, y, z] = p; let d = nucAway(p), who = -1; const L = balls().get(cellOf(x) * 4096 + cellOf(z)), D = [];
  if (L) { const best = new Map(); for (const c of L) { const q = hypot(x - c[0], y - c[1], z - c[2]) - c[3], o = best.get(c[4]); if (o === undefined || q < o) best.set(c[4], q); } for (const [i, q] of best) D.push([q, i]); }
  for (const s of SUGAR) D.push([hypot(x - s.at[0], z - s.at[1]) - s.r * (1 + 0.16 * n1(x * 0.7, 5, z * 0.7)) + 0.05, -2]); for (const s of GOLGI) D.push([hypot(x - s.at[0], z - s.at[1]) - s.r + 0.05, -2]); for (const s of FAT) D.push([hypot(x - s.at[0], y - (top(...s.at) - 0.35 * s.r), z - s.at[1]) - s.r, -2]);
  D.sort((a, b) => a[0] - b[0]); for (const [q, i] of D.slice(0, 4)) { if (q < d) who = i; d = smin(d, q, 0.30); }
  return [d, who];
}

// ---- when a thing may go: once the air has closed over it. `reach`: how far from the focus there still is cell, in view units; it
// starts beyond the cell's last corner, so that nothing goes at a stroke (sets/cell.js has the same line) ----
export const reach = Z => { const t = -5.19 - Z; return t <= 0 ? 1e4 : 6.4 * 10 ** (-1.02 * (t / 1.56) ** 4.6); };
export const goneAt = p => { const r = hypot(p[0], p[1], p[2]) + 0.05; let a = -5.15, b = -6.9; const f = Z => r / (10 ** Z / 2 * 1e6) > reach(Z); if (!f(b)) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return b; };

// how near to an eye a place comes: about the focus, and in the foreground of the seat (in millionths
// of a metre from the focus, as far as a place beside the focus would have to be to look as large)
export const nearness = (x, z) => { const q = hypot(x, z); return min(q, 1.3 + 0.85 * hypot(0.72 * x, z - 5.4)); };
