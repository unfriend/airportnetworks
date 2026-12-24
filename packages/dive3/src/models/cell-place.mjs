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
import { weave, ridges, flow } from './cell-weave.mjs';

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
// round the nucleus the sheets have a belt of their own, wide to the right and far away, narrow towards the seat's left
export const belt = (x, z) => { const { a, b } = polar(x, z), w = atan2(-b, a) / D2R, k = max(smooth(-75, -25, w) * smooth(178, 130, w), 0); return mix(0.42, 1.42, k) + 0.12 * n1(w / 30, 9.1, 0.4); };
// how far a place is from the nucleus's skin
export const nucAway = p => hypot(p[0] - NUC[0], p[1] - NUC[1], p[2] - NUC[2]) - NR;
// where things run: round the nucleus more than anywhere else, turned to and fro by a slow swirl
export const way = (x, z) => { const { a, b } = polar(x, z); return atan2(b, a) + PI / 2 + 1.25 * n2(x * 0.15 + 3.1, 0.6, z * 0.15) * smooth(5, 8, hypot(a, b)); };

// ---- the round things: every one a tube with round ends about a bent line, of one kind of formula, which sets/cell.js works out again corner by corner on the
// card (CELL_BODY: the same lines). at: its middle, A, U, S: along it, up (the hollow's own), across; h: half its line, r: its girth, bow, ess: bent to one
// side and to both, sag: with the hollow. What is a mitochondrion, a lysosome .. : KIND ----
export const KIND = { mito: 0, lyso: 1, perox: 2, fat: 3, coat: 4, bead: 5, ribo: 7 };
export const spine = (b, t) => { const c = b.h * (b.bow * (t * t - 1 / 3) + b.ess * sin(PI * t)), u = b.h * b.sag * (t * t - 1 / 3); return mad(mad(mad(b.at, b.A, t * b.h), b.S, c), b.U, u); };
export const girth = (b, t) => { const s = t * b.h / b.r, p = b.seed * 6.2832; return b.kind ? b.r : b.r * (1 + 0.075 * sin(1.7 * s + p) + 0.045 * sin(3.1 * s + 2.3 * p)); };
const beads = b => { const n = max(1, Math.ceil(2 * b.h / (0.42 * b.r))) | 1; return Array.from({ length: n }, (_, i) => { const t = n > 1 ? 2 * i / (n - 1) - 1 : 0; return [...spine(b, t), girth(b, t)]; }); };
function body(o) {   // (o: x, z, turn, H half its whole length, r, sink: how deep it lies, of its girth, nose: how much one end stands higher)
  const h = max(0, o.H - o.r), up = lean(o.x, o.z, carve), y0 = top(o.x, o.z), d = [cos(o.turn), 0, sin(o.turn)], end = s => top(o.x + s * h * d[0], o.z + s * h * d[2]), a = end(1), c = end(-1), sag = h > 0.1 ? clamp((min(a, y0 + 0.5) + min(c, y0 + 0.5) - 2 * y0) / 2 / h, -0.10, 0.22) : 0;
  let A = norm(sub(d, mul(up, dot(d, up)))); if (o.nose) A = norm(mad(A, up, o.nose)); const S = norm(cross(A, up)), U = cross(S, A); const b = { kind: o.kind || 0, h, r: o.r, H: o.H, bow: o.bow || 0, ess: o.ess || 0, sag, seed: o.seed, A, U, S, at: mad([o.x, y0, o.z], up, -(o.sink || 0) * o.r), open: o.open }; b.balls = beads(b); return b;
}
const hits = (A, B, gap) => { for (const a of A) for (const b of B) { const d = a[3] + b[3] + gap, x = a[0] - b[0], y = 0.45 * (a[1] - b[1]), z = a[2] - b[2]; if (x * x + y * y + z * z < d * d) return true; } return false; };
const OPEN = [   // the opened ones, few: where, how turned (degrees), half length, girth, bow, ess; which of cell-open.mjs's insides. Six of them are in the picture as you fall
  [2.35, 1.15, 62, 1.02, 0.40, 0.16, 0], [1.75, -2.95, 128, 1.20, 0.43, -0.22, 0.05], [-0.9, 5.55, 12, 1.32, 0.42, 0.24, 0], [-7.7, 1.9, 74, 1.05, 0.44, -0.12, 0.06], [5.9, 4.3, 150, 1.25, 0.41, 0.20, -0.05], [-4.5, -6.3, 165, 1.10, 0.42, 0.10, 0.08], [6.6, -3.2, 70, 0.92, 0.45, -0.10, 0], [-10.6, -5.6, 15, 1.30, 0.42, 0.18, 0], [-6.6, 8.6, 40, 1.15, 0.43, -0.2, 0.05],
];
let bodies = null;
export function mito() {
  if (bodies) return bodies; const out = [], R = rng(977), cells = new Map(), key = (x, z) => Math.floor(x / 1.5) * 4096 + Math.floor(z / 1.5);
  const near = b => { const S = new Set(); for (const c of b.balls) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cells.get(key(c[0] + 1.5 * i, c[2] + 1.5 * j)) || []) S.add(o); return S; };
  const keep = b => { b.id = out.length; out.push(b); for (const c of b.balls) { const k = key(c[0], c[2]); if (!cells.has(k)) cells.set(k, new Set()); cells.get(k).add(b); } };
  const free = (b, gap) => {
    for (const c of b.balls) {
      const [x, y, z, r] = c, d = inside(x, z); if (d < r + 0.22) return false; if (nucAway(c) - r < belt(x, z)) return false;
      if (y + r > max(0.10, 0.25 * hypot(x, z)) + 0.22 && z > 1 && z > abs(x)) return false;   // (never over the seat's way of looking)
      for (const s of SUGAR) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r * 0.5) return false; for (const s of GOLGI) if (hypot(x - s.at[0], z - s.at[1]) < s.r + r) return false;
      for (const s of FAT) if (hypot(x - s.at[0], y - (top(...s.at) - 0.35 * s.r), z - s.at[1]) < s.r + r + 0.14) return false;
    }
    for (const o of near(b)) if (hits(b.balls, o.balls, gap)) return false; return true;
  };
  for (const [x, z, turn, H, r, bow, ess] of OPEN) keep(body({ x, z, turn: turn * D2R, H, r, bow, ess, sink: 0.1, seed: R(), open: 1 + out.length }));
  // sizes: mostly 1.4 to 3.2 long and 0.8 to 1.05 wide, all of them bent, a few worms to 5, some nearly round: as in a section of a liver, plump rather than thin
  const size = u => { const k = R(); if (u < 0.16) return [1.6 + 0.9 * k, 0.37 + 0.08 * R()]; if (u < 0.55) return [1.0 + 0.5 * k, 0.41 + 0.10 * R()]; if (u < 0.85) return [0.66 + 0.32 * k, 0.42 + 0.10 * R()]; return [0.46 + 0.12 * k, 0.36 + 0.10 * R()]; };
  // (they lie in groups with one sheet between two of them, and in between there is room for a stack of sheets: `wide`)
  const wide = (x, z) => 0.17 + 0.75 * smooth(-0.05, 0.55, n1(x * 0.27 + 4.4, 8.8, z * 0.27)) + 0.10 * n2(x, 2, z);
  for (const [tries, from] of [[5000, 0], [12000, 0.16], [22000, 0.5], [16000, 0.85]]) for (let i = 0; i < tries; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1), pick = R(); if (inside(x, z) < 0.6) continue; const [H, r] = size(from + (1 - from) * R()), t = (R() < 0.7 ? way(x, z) + 0.8 * (R() - 0.5) : TAU * R());
    const b = body({ x, z, turn: t, H, r, bow: (0.10 + 0.34 * R()) * (pick < 0.5 ? -1 : 1), ess: 0.13 * (R() - 0.5), nose: (R() - 0.5) * 0.35, sink: 0.22 + 0.70 * R(), seed: R() }); if (free(b, max(0.15, wide(x, z)))) keep(b);
  }
  // lysosomes, peroxisomes: small round ones in what is left
  for (const [kind, many, lo, hi] of [[KIND.lyso, 16, 0.17, 0.32], [KIND.perox, 26, 0.15, 0.26]]) for (let i = 0, k = 0; i < 20000 && k < many; i++) {
    const x = AT[0] + BOX[0] * (2 * R() - 1), z = AT[2] + BOX[2] * (2 * R() - 1), r = mix(lo, hi, R()); if (inside(x, z) < 0.6) continue; const b = body({ kind, x, z, turn: TAU * R(), H: r * (1 + 0.18 * R()), r, sink: 0.2, seed: R() }); if (free(b, 0.14)) { keep(b); k++; }
  }
  return bodies = out;
}
const P0 = (x, z) => inside(x, z) < .5 || GOLGI.some(s => patch(s, x, z, 0) < .02) || FAT.some(s => hypot(x - s.at[0], z - s.at[1]) < s.r);
const q0 = (x, z) => polar(x, z).r - 3.6;
// how far from the seat's eye a place is at its nearest while the coarser size of the cell shows it, thousandths of a millimetre, as large as it is drawn then: the cell is drawn wider about the focus
// (CELL_WIN.wide and ceRide in sets/cell.js, worked out here again in short). Within 4.6 of the focus the finer size takes over at Z -5.06
const SEATS = [-4.75, -4.85, -4.95, -5.05, -5.15, -5.25, -5.35, -5.45, -5.6].map(Z => { const e = (a, b) => smooth(a, b, Z), k = 10 ** Z * 5e5; return { Z, p: 1.0466 * Math.log(1 + 1.02 * e(-4.06, -4.62) * (1 - e(-5.2, -5.95))), y: 1.944 * k, z: 3.333 * k }; });
// (how far out of the nucleus's middle a place lies, 1 at the cell's edge: cwOut in sets/cell.js)
export const outer = (x, z) => { const a = x - NUC[0], b = z - NUC[2], l = hypot(a, b) + 1e-5; return l / 12.5 * ((abs(a / l) / (.99 - .075 * b / l)) ** 4 + (abs(b / l) / 1.095) ** 4) ** .25; };
export const seatAway = (x, z) => {
  const o = outer(x, z), y = top(x, z), far = hypot(x, z) > 4.6; let m = 1e9;
  for (const s of SEATS) { if (!far && s.Z < -5.1) break; const g = max(1, 2.6 * o) ** s.p; m = min(m, hypot(x * g, y * g - s.y, z * g - s.z) / g); } return m;
};
const patch = (s, x, z, k = 0.16) => hypot(x - s.at[0], z - s.at[1]) - s.r * (1 + k * n1(x * 0.7, 5, z * 0.7));

// ---- the sheets of the rough ER, as lines on the hollow (cell-weave.mjs): they go round everything above ----
export const STEP = 0.205;
const FLOW = 5.2, LIE = .080;   // (LIE: how far a sheet's middle lies from what it hugs)
let made = null;
export function sheets() {   // -> { lines: [{ p: [[x, z], ..], s, long, ring, open }], tubes: the same of the smooth ER, off(x, z): how far from what they go round, room(x, z) }
  if (made) return made; const h = STEP / 8, X0 = AT[0] - BOX[0] - 0.4, Z0 = AT[2] - BOX[2] - 0.4, nx = Math.ceil((2 * BOX[0] + 0.8) / h), ny = Math.ceil((2 * BOX[2] + 0.8) / h), n = nx * ny, off = new Float32Array(n).fill(9), room = new Float32Array(n), along = new Float32Array(n);
  for (const b of mito()) for (const c of b.balls) { const w = c[3] + 1.0, i0 = max(0, Math.floor((c[0] - w - X0) / h)), i1 = min(nx - 1, Math.ceil((c[0] + w - X0) / h)), j0 = max(0, Math.floor((c[2] - w - Z0) / h)), j1 = min(ny - 1, Math.ceil((c[2] + w - Z0) / h)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = hypot(X0 + i * h - c[0], Z0 + j * h - c[2]) - c[3]; if (d < off[j * nx + i]) off[j * nx + i] = d; } }
  for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
    const x = X0 + i * h, z = Z0 + j * h, d = inside(x, z); if (d < 0.1) { off[k] = -1; continue; } let o = off[k], w = smooth(0.25, 0.8, d) * smooth(-0.55, -0.40, n2(x * 0.33 + 9.1, 5.5, z * 0.33) + 0.25 * n1(x * 0.9, 3, z * 0.9) + 0.5 * smooth(6.5, 5, polar(x, z).r));
    o = min(o, nucAway([x, top(x, z), z])); { const v = n3(x * 1.15 + 2.2, 9.3, z * 1.15); w = min(w, smooth(0.50, 0.40, v)); } for (const s of FAT) o = min(o, hypot(x - s.at[0], z - s.at[1]) - 0.95 * s.r); for (const s of GOLGI) w = min(w, smooth(-0.02, 0.2, patch(s, x, z, 0))); for (const s of SUGAR) w = min(w, smooth(-0.05, 0.35, patch(s, x, z)));
    off[k] = o; room[k] = w; const q = nucAway([x, top(x, z), z]) + 1.5 * n2(x * 0.17 + 3, 1.6, z * 0.17) * smooth(0.6, 3, q0(x, z)) + 0.30 * n1(x * 0.62, 6.1, z * 0.62) * smooth(0.1, 0.8, q0(x, z)), e = smooth(0.62, 0.9, o / STEP); along[k] = e ? q / STEP : o / STEP - 0.42;
  }
  const f = weave({ nx, ny, h, step: STEP, off, room, along }), first = ridges(f, { least: 0.45, even: 14 }); let lines = first; for (const L of lines) L.p = L.p.map(p => [p[0] + X0, p[1] + Z0]);
  // the fine tubes of the smooth ER net over what is left free: the same field, coarser, set so that its lines close to rings and meet in threes; it joins on to the last sheets
  const t = STEP * 1.35, h2 = t / 7, mx = Math.ceil(nx * h / h2), my = Math.ceil(ny * h / h2), off2 = new Float32Array(mx * my), room2 = new Float32Array(mx * my), along2 = new Float32Array(mx * my), pick = (a, i, j) => a[min(ny - 1, Math.round(j * h2 / h)) * nx + min(nx - 1, Math.round(i * h2 / h))];
  for (let j = 0, k = 0; j < my; j++) for (let i = 0; i < mx; i++, k++) { const x = X0 + i * h2, z = Z0 + j * h2; off2[k] = pick(off, i, j) + .03; room2[k] = hypot(x, z) > 9 || P0(x, z) ? 0 : smooth(.75, .45, pick(room, i, j)); along2[k] = n3(x * 3, 1, z * 3); }
  const f2 = weave({ nx: mx, ny: my, h: h2, step: t, off: off2, room: room2, along: along2, web: .30, rounds: 34 }), tubes = ridges(f2, { least: .1, spur: .1, even: 4 }); for (const L of tubes) L.p = L.p.map(p => [p[0] + X0, p[1] + Z0]);
  const at = (a, x, z) => { const u = clamp((x - X0) / h, 0, nx - 1.001), v = clamp((z - Z0) / h, 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, o = j * nx + i; return (a[o] * (1 - p) + a[o + 1] * p) * (1 - q) + (a[o + nx] * (1 - p) + a[o + nx + 1] * p) * q; };
  // (from FLOW um on they are long flowing lines, `flow`; the few by the nucleus stay as they are)
  const away = p => { const o = at(off, ...p); if (o >= LIE || o < -.6) return p; const e = .04, a = at(off, p[0] + e, p[1]) - at(off, p[0] - e, p[1]), b = at(off, p[0], p[1] + e) - at(off, p[0], p[1] - e), l = hypot(a, b) || 1; return [p[0] + a / l * (LIE - o), p[1] + b / l * (LIE - o)]; };
  const raw = lines; lines = flow(raw, { keep: L => L.p.some(p => hypot(...p) < FLOW), push: away });
  for (const L of lines) if (!L.still && !L.ring) for (const e of [0, 1]) { const n = L.p.length; let k = 0; while (k < n - 8 && inside(...L.p[e ? n - 1 - k : k]) < .75) k++; if (!k) continue; L.p = e ? L.p.slice(0, n - k) : L.p.slice(k); const s0 = e ? 0 : L.s[k]; L.s = (e ? L.s.slice(0, n - k) : L.s.slice(k)).map(s => s - s0); L.joints = L.joints.map(s => s - s0); L.long = L.s[L.s.length - 1]; L.open[e] = true; }   // (none hangs over the cell's rim)
  return made = { lines, raw, tubes, field: f, field2: f2, X0, Z0, off: (x, z) => at(off, x, z), room: (x, z) => at(room, x, z), soft: (x, z) => at(f.soft, x, z) };
}

// ---- when a thing may go: once the air has closed over it. `reach`: how far from the focus there still is cell, in view units; it
// starts beyond the cell's last corner, so that nothing goes at a stroke (sets/cell.js has the same line) ----
export const reach = Z => { const t = -5.19 - Z; return t <= 0 ? 1e4 : 6.4 * 10 ** (0.22 * max(0, 1 - t / 0.16) ** 2 - 1.02 * (t / 1.56) ** 4.6); };   // (it starts beyond the far rim, or that would go in one step)
export const goneAt = p => { const r = hypot(p[0], p[1], p[2]) + 0.05; let a = -5.15, b = -6.9; const f = Z => r / (10 ** Z / 2 * 1e6) > reach(Z); if (!f(b)) return b; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return b; };

// how near to an eye a place comes on the way down: about the focus, and beside the line the seat's eye comes down on (south and up). In
// millionths of a metre from the focus, as far as a place beside the focus would have to be to look as large
export const nearness = (x, z) => { const q = hypot(x, z); return z < 0 ? q : min(q, max(1.3, 0.95 * hypot(x, 0.864 * (top(x, z) + 0.2) - 0.504 * z))); };
