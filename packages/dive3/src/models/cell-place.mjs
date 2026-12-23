// Where things lie in the cell (S7), in thousandths of a millimetre from the focus (x east, y up, z south).
// The cell is A CROWDED VOLUME CARVED OPEN, and the fall is a zoom into it. Its opening is a THEATRE (carve): from the shoulder of
// the nucleus in the middle it climbs to its far side and its flanks, higher than your eyes once you are in it, and it is low
// towards the seat, where it passes under you and behind you. While its lid is shut it lies flat (`rise` is what is left out then:
// sets/cell.js has the same lines). Pits go deeper (pit). Whole bodies stand out of it, stacks of membranes run between them, and
// what lies deeper is dimmer and bluer, layer under layer: there is no floor. Nothing on the seat's side rises steeper from the
// focus than the seat looks down, so that every thing leaves past the frame's edge as you fall, on its own ray.
// How many things there are and where they lie is ours: chosen so that it looks as crowded as a liver cell is, with an order for
// the eye (the dome of the nucleus, sheets round it, stacks of sheets in bends between the mitochondria). Sources: src/notes/S7.md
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
// how far its sides climb beyond the flat hollow: none by the nucleus, most at the outline, the same all along it but for the seat's side
// (south: z over its distance from the focus), where there is nearly none. `out`: 0 over the nucleus, 1 on the outline, whose corners it follows
export const RISE = { from: 4.2, soft: 2.6, side: 0.74, seat: 0.06, a: 0.25, b: 0.92, x: 12.5, n: 11.6, s: 16.5 };
export const rise = (x, z) => { const R = RISE, a = (x - NUC[0]) / R.x, b = (z - NUC[2]) / (z < NUC[2] ? R.n : R.s), e = max(0, R.x * (a ** 4 + b ** 4) ** 0.25 - R.from), s = smooth(R.a, R.b, z / (hypot(x, z) || 1)); return mix(R.side, R.seat, s) * e * e / (e + R.soft); };
export const carve = (x, z) => {
  const { r, near } = polar(x, z), far = smooth(0.45, -0.55, near), k = mix(0.13, 0.27, far), q = max(0, r - 3.05), d = inside(x, z);
  const y = -0.06 + 2.12 * (1 - exp(-q * k)) + (0.16 * n1(x * 0.36, 1.7, z * 0.36) + 0.30 * n2(x * 0.19, 7.7, z * 0.19)) * smooth(4.2, 7.5, r);
  return mix(y, PLANE - 0.16, smooth(3.4, 1.2, d)) - 0.35 * smooth(1.4, 0.2, d) + rise(x, z);
};
// the pits: a few places where one looks further down
const PITS = [[4.9, -1.5, 0.9, 0.75], [1.9, 4.6, 0.75, 0.55], [-1.2, -6.4, 0.95, 0.9], [-8.6, -1.2, 1.0, 0.9], [-6.6, 5.4, 0.8, 0.7], [6.8, 6.6, 0.9, 0.8], [5.9, -7.4, 0.9, 0.9], [-11.6, 3.4, 1.0, 0.8], [-10.4, -6.6, 0.9, 0.8], [0.4, 10.6, 1.0, 0.9], [-4.4, 11.6, 0.9, 0.9], [-4.9, -11.4, 0.9, 0.9], [2.0, -11.4, 0.9, 0.8]];
export const pit = (x, z) => { let s = 0; for (const [a, b, r, d] of PITS) { const q = hypot(x - a, z - b) / (r * (1 + 0.25 * n2(x * 0.8, 3, z * 0.8))); if (q < 1.5) s = max(s, d * smooth(1.5, 0.45, q)); } return s; };
export const top = (x, z) => carve(x, z) - pit(x, z);
export const lean = (x, z, f = top) => { const e = 0.12; return norm([(f(x - e, z) - f(x + e, z)) / (2 * e), 1, (f(x, z - e) - f(x, z + e)) / (2 * e)]); };   // the hollow's own normal
// how much light is left so deep under the hollow, and how blue: 1 at its surface
export const deepness = p => max(0, carve(p[0], p[2]) - p[1]) * lean(p[0], p[2], carve)[1];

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
// the line of a body: from its middle, turned, bent, with an S in it, riding the hollow
function lineOf(x, z, H, r, turn, bow, ess, nose, sink) {
  const n = max(5, Math.round(H / 0.16) | 1), L = []; for (let i = 0; i < n; i++) { const t = 2 * i / (n - 1) - 1, s = t * (H - 0.35 * r), c = bow * t * t * H + ess * H * Math.sin(PI * t), X = x + cos(turn) * s - sin(turn) * c, Z = z + sin(turn) * s + cos(turn) * c, y = min(top(X, Z), top(x, z) + 0.5 * (top(X, Z) - top(x, z))) - sink * r + nose * s * 0.5; L.push([X, y, Z]); }
  return L;
}
const HEROES = [   // the opened ones, few: which body (cell-open.mjs), where, how turned (degrees), how large. Six of them are in the picture as you fall
  { v: 0, at: [2.35, 1.15], turn: 62, k: 1.06 }, { v: 1, at: [1.75, -2.95], turn: 128, k: 1.02 }, { v: 2, at: [-0.9, 5.55], turn: 12, k: 1.04 }, { v: 3, at: [-7.7, 1.9], turn: 74, k: 1.05 },
  { v: 4, at: [5.9, 4.3], turn: 150, k: 1.0 }, { v: 5, at: [-4.5, -6.3], turn: 165, k: 1.06 }, { v: 6, at: [6.6, -3.2], turn: 70, k: 1.0 }, { v: 7, at: [-10.6, -5.6], turn: 15, k: 1.0 }, { v: 4, at: [-6.6, 8.6], turn: 40, k: 1.0 },
];
// where things run: round the nucleus more than anywhere else, turned to and fro by a slow swirl
export const way = (x, z) => { const { a, b } = polar(x, z); return atan2(b, a) + PI / 2 + 1.25 * n2(x * 0.15 + 3.1, 0.6, z * 0.15) * smooth(5, 8, hypot(a, b)); };

// ---- the stacks of rough ER: bundles of three to six sheets side by side that bend together, taper, and turn back into one another
// at their ends (a stack is one folded sheet). No two bundles touch and none runs through a landmark -> [{ p: [[x, z], ..], n }] ----
export const GAP = 0.20;
let bundles = null; const taken = new Map(), TG = 0.5, spot = (x, z) => Math.floor(x / TG) * 4096 + Math.floor(z / TG);
export function stacks() {
  if (bundles) return bundles; const out = [], R = rng(4021), mids = [], rod = HEROES.map(h => { const V = VARIANTS[h.v], t = h.turn * D2R; return [h.at, [cos(t), sin(t)], (V.H - V.R) * h.k, V.R * h.k]; });
  const clear = (x, z) => {
    let d = min(inside(x, z) - 0.62, polar(x, z).r - NR - belt(x, z) - 1.2); for (const s of SUGAR) d = min(d, hypot(x - s.at[0], z - s.at[1]) - s.r * 1.08 - 0.1); for (const s of [...GOLGI, ...FAT]) d = min(d, hypot(x - s.at[0], z - s.at[1]) - s.r - 0.12);
    for (const [c, u, H, r] of rod) { const a = x - c[0], b = z - c[1], t = clamp(a * u[0] + b * u[1], -H, H); d = min(d, hypot(a - t * u[0], b - t * u[1]) - r - 0.10); } for (const m of mids) d = min(d, hypot(x - m[0], z - m[1]) - m[2]); return d;
  };
  for (const [tries, n0, n1b, least, most, many] of [[1600, 5, 7, 5.0, 11, 14], [2600, 4, 6, 3.6, 8.5, 14], [3000, 3, 5, 2.4, 6, 14], [2500, 2, 3, 1.7, 3.6, 10]]) for (let q = 0, had = 0; q < tries && had < many; q++) {
    const x0 = AT[0] + BOX[0] * (2 * R() - 1), z0 = AT[2] + BOX[2] * (2 * R() - 1), n = n0 + Math.floor((n1b - n0 + 0.999) * R()), wide = (n - 1) / 2 * GAP + 0.10, ph = TAU * R(), long = mix(least, most, R()), amp = 0.05 + 0.13 * R(); if (inside(x0, z0) < 1 || clear(x0, z0) < wide) continue;
    const walk = sg => { const L = []; let x = x0, z = z0; for (let s = 0; s < long / 2; s += 0.1) { const w = way(x, z) + amp * Math.sin(ph + sg * s * 1.5); x += sg * 0.1 * cos(w); z += sg * 0.1 * sin(w); if (clear(x, z) < wide) break; L.push([x, z]); } return L; }, C = [...walk(-1).reverse(), [x0, z0], ...walk(1)], len = (C.length - 1) * 0.1; if (len < least) continue;
    const N = C.map((_, i) => { const a = C[max(0, i - 2)], b = C[min(C.length - 1, i + 2)], l = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), last = C.length - 1, S = [];
    for (let i = 0; i < n; i++) { const mid = 1 - abs(2 * i / (n - 1 || 1) - 1), pull = () => Math.round(min(0.26, 0.05 + (0.24 * R() * (1.2 - mid))) * last); S.push([pull(), last - pull()]); }
    // which ones turn into their neighbour: at one end the pairs from the first on, at the other from the second on, a third of them
    const par = R() < 0.5 ? 0 : 1, join = [new Map(), new Map()]; for (const e of [0, 1]) for (let i = (par + e) % 2; i + 1 < n; i += 2) if (R() < 0.34) { join[e].set(i, i + 1); join[e].set(i + 1, i); const v = e ? max(S[i][1], S[i + 1][1]) - 1 : min(S[i][0], S[i + 1][0]) + 1; S[i][e] = S[i + 1][e] = v; }
    const at = (i, k) => { const u = k / last, f = 0.76 + 0.24 * Math.sin(PI * u), o = (i - (n - 1) / 2) * GAP * f; return [C[k][0] + N[k][0] * o, C[k][1] + N[k][1] * o]; }, seen = new Set();
    for (let e0 = 0; e0 < 2; e0++) for (let i0 = 0; i0 < n; i0++) {
      if (seen.has(i0) || join[e0].has(i0)) continue; let i = i0, e = e0; const L = []; for (;;) {
        seen.add(i); const [a, b] = S[i]; if (e === 0) for (let k = a; k <= b; k++) L.push(at(i, k)); else for (let k = b; k >= a; k--) L.push(at(i, k)); const o = 1 - e, j = join[o].get(i); if (j === undefined || seen.has(j)) break;
        const k = S[i][o], p = at(i, k), r = at(j, k), c = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], h = [(p[0] - r[0]) / 2, (p[1] - r[1]) / 2], T = [o ? N[k][1] : -N[k][1], o ? -N[k][0] : N[k][0]], R0 = hypot(...h) * 1.12; for (let v = 1; v < 5; v++) { const w = PI * v / 5; L.push([c[0] + h[0] * cos(w) + T[0] * R0 * sin(w), c[1] + h[1] * cos(w) + T[1] * R0 * sin(w)]); } i = j; e = o;
      }
      let q2 = L; for (let t = 0; t < 5; t++) q2 = q2.map((p, k) => (k && k < q2.length - 1 ? [0, 1].map(c => (q2[k - 1][c] + 2 * p[c] + q2[k + 1][c]) / 4) : p)); out.push({ p: q2, n, id: had });
    }
    C.forEach((c, k) => { if (!(k % 2)) mids.push([c[0], c[1], wide + 0.36]); }); had++;
  }
  for (const L of out) for (const p of L.p) { const k = spot(...p); if (!taken.has(k)) taken.set(k, []); taken.get(k).push(p); }
  return bundles = out;
}
export const stackAway = (x, z) => { stacks(); let d = 1.0; const a = Math.floor(x / TG), b = Math.floor(z / TG); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const p of taken.get((a + i) * 4096 + b + j) || []) d = min(d, hypot(x - p[0], z - p[1])); return d; };

let bodies = null;
export function mito() {
  if (bodies) return bodies; const out = [], R = rng(977), cells = new Map(), key = (x, z) => Math.floor(x / 1.5) + ',' + Math.floor(z / 1.5);
  const near = b => { const S = new Set(); for (const c of b.balls) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cells.get(key(c[0] + 1.5 * i, c[2] + 1.5 * j)) || []) S.add(o); return S; };
  const keep = b => { out.push(b); for (const c of b.balls) { const k = key(c[0], c[2]); if (!cells.has(k)) cells.set(k, new Set()); cells.get(k).add(b); } };
  const free = (b, gap, layer = 0) => {
    for (const c of b.balls) {
      const [x, y, z, r] = c, d = inside(x, z); if (d < r + 0.16) return false; if (stackAway(x, z) < r + 0.085) return false; if (nucAway(c) - r < (layer ? 0.1 : belt(x, z))) return false;
      if (y + r > max(0.10, 0.25 * hypot(x, z)) + 0.22 && z > 1 && z > abs(x)) return false;   // (never over the seat's way of looking)
      if (!layer) { for (const s of SUGAR) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r * 0.6) return false; for (const s of GOLGI) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r * 0.8) return false; }
      for (const s of FAT) if (hypot(x - s.at[0], y - (top(...s.at) - 0.35 * s.r), z - s.at[1]) < s.r + r + 0.08) return false;
    }
    for (const o of near(b)) if (hits(b.balls, o.balls, gap)) return false; return true;
  };
  for (const h of HEROES) { const V = VARIANTS[h.v], [x, z] = h.at, up = lean(x, z), t = h.turn * D2R, along = norm(sub([cos(t), 0, sin(t)], mul(up, dot([cos(t), 0, sin(t)], up)))), across = cross(along, up), at = [x, top(x, z) + 0.10, z], b = { kind: 'open', v: h.v, k: h.k, H: V.H * h.k, r: V.R * h.k, at, up, along, across, seed: out.length }; b.line = Array.from({ length: 7 }, (_, i) => mad(mad(at, along, (i / 3 - 1) * (b.H - 0.35 * b.r)), up, -0.3 * b.r)); b.balls = chain(b); keep(b); }
  // sizes: mostly 1.5 to 3.4 long and 0.8 to 1.1 wide, all of them bent, a few worms to 5, some short
  const size = u => { const k = R(); if (u < 0.30) return [1.7 + 1.0 * k, 0.34 + 0.08 * R()]; if (u < 0.68) return [1.05 + 0.6 * k, 0.38 + 0.11 * R()]; if (u < 0.88) return [0.70 + 0.34 * k, 0.37 + 0.11 * R()]; return [0.40 + 0.16 * k, 0.27 + 0.09 * R()]; };
  for (const [tries, gap, from] of [[7000, 0.12, 0], [16000, 0.09, 0.22], [22000, 0.07, 0.5], [40000, 0.05, 0.86]]) for (let i = 0; i < tries; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1); if (inside(x, z) < 0.4) continue; const [H, r] = size(from + (1 - from) * R()), t = (R() < 0.68 ? way(x, z) + 0.8 * (R() - 0.5) : TAU * R());
    const b = { kind: 'whole', H, r, seed: i, turn: t }; b.line = lineOf(x, z, H, r, t, (0.14 + 0.42 * R()) * (R() < 0.5 ? -1 : 1), 0.16 * (R() - 0.5) * min(1.6, H), (R() - 0.5) * 0.7, 0.10 + 0.55 * R()); b.balls = chain(b); if (free(b, gap)) keep(b);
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
  if (under) return under; const R = rng(311), out = [], M = mito();
  for (let i = 0; i < 26000 && out.length < 430; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1), late = i > 9000; if (inside(x, z) < 0.7 || polar(x, z).r < 4.3 || away([x, top(x, z) - 0.15, z])[0] < 0.02) continue;
    const H = (late ? 0.40 : 0.55) + 0.7 * R() ** 2, r = 0.31 + 0.16 * R(), t = way(x, z) + PI / 2 + 1.6 * (R() - 0.5), b = { kind: 'deep', H, r, seed: i }, low = r + 0.16 + 0.34 * R() + 0.35 * pit(x, z); b.line = lineOf(x, z, H, r, t, 0.3 * (R() - 0.5), 0, 0.3 * (R() - 0.5), 0).map(p => [p[0], p[1] - low, p[2]]); b.balls = chain(b);
    if (b.balls.some(c => inside(c[0], c[2]) < c[3] + 0.9 || stackAway(c[0], c[2]) < 0.3 * c[3]) || M.some(o => hypot(o.line[0][0] - x, o.line[0][2] - z) < 6 && hits(b.balls, o.balls, -0.22))) continue; if (out.every(o => !hits(b.balls, o.balls, -0.05))) out.push(b);
  }
  return under = out;
}

// ---- how far a place is from the nearest body, soft where two meet: the sheets of the ER are its level lines ----
let grid = null; const G = 0.9;
const cellOf = v => Math.floor(v / G);
function balls() { if (grid) return grid; grid = new Map(); mito().forEach((b, i) => { for (const c of b.balls) { const a = cellOf(c[0]), d = cellOf(c[2]); for (let x = -2; x < 3; x++) for (let z = -2; z < 3; z++) { const k = (a + x) * 4096 + d + z; let m = grid.get(k); if (!m) grid.set(k, m = []); m.push([c[0], c[1], c[2], c[3], i]); } } }); return grid; }
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export function away(p, bodiesOnly = false) {   // -> [distance, whose: -1 the nucleus, 0.. a body, -2 a patch]
  const [x, y, z] = p; let d = nucAway(p), who = -1; const L = balls().get(cellOf(x) * 4096 + cellOf(z)), D = [];
  if (L) { const best = new Map(); for (const c of L) { const q = hypot(x - c[0], y - c[1], z - c[2]) - c[3], o = best.get(c[4]); if (o === undefined || q < o) best.set(c[4], q); } for (const [i, q] of best) D.push([q, i]); }
  if (!bodiesOnly) for (const s of SUGAR) D.push([hypot(x - s.at[0], z - s.at[1]) - s.r * (1 + 0.16 * n1(x * 0.7, 5, z * 0.7)) + 0.05, -2]); for (const s of GOLGI) D.push([hypot(x - s.at[0], z - s.at[1]) - s.r + 0.05, -2]); for (const s of FAT) D.push([hypot(x - s.at[0], y - (top(...s.at) - 0.35 * s.r), z - s.at[1]) - s.r, -2]);
  D.sort((a, b) => a[0] - b[0]); for (const [q, i] of D.slice(0, 4)) { if (q < d) who = i; d = smin(d, q, 0.30); }
  return [d, who];
}

// ---- when a thing may go: once the air has closed over it. `reach`: how far from the focus there still is cell, in view units; it
// starts beyond the cell's last corner, so that nothing goes at a stroke (sets/cell.js has the same line) ----
export const reach = Z => { const t = -5.19 - Z; return t <= 0 ? 1e4 : 6.4 * 10 ** (0.22 * max(0, 1 - t / 0.16) ** 2 - 1.02 * (t / 1.56) ** 4.6); };   // (it starts beyond the far rim, or that would go in one step)
export const goneAt = p => { const r = hypot(p[0], p[1], p[2]) + 0.05; let a = -5.15, b = -6.9; const f = Z => r / (10 ** Z / 2 * 1e6) > reach(Z); if (!f(b)) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return b; };

// how near to an eye a place comes on the way down: about the focus, and beside the line the seat's eye comes down on (south and up). In
// millionths of a metre from the focus, as far as a place beside the focus would have to be to look as large
export const nearness = (x, z) => { const q = hypot(x, z); return z < 0 ? q : min(q, max(1.3, 0.95 * hypot(x, 0.864 * (top(x, z) + 0.2) - 0.504 * z))); };
