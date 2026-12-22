// The picnic's places: where each thing lies, how the wool gives under the body and lifts beside it, and the one function
// that says where a point of the flat blanket is. Millimetres in the body's frame P (x to the person's left, y to the
// crown, z up; PL.body in sets/places.js); toUnits() turns them to the body level's units about the focus at the very end.
// The wool, its hem, its underside, its fringe, the things on it and the baked light all ask here, so nothing can come
// loose from anything. The turned corner's roll is the kit's proof (tools/forms/proofs/blanket.mjs), written for this cloth.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { TAU, D2R, add, sub, mul, cross, norm, dot, mix, smooth, clamp, bell, noise3, fbm, curve } from '../../../../tools/forms/math.mjs';
import { read } from '../../../../tools/forms/pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), { PL } = createRequire(import.meta.url)('../sets/places.js');
export const B = PL.body, TOP = 1000 * B.blanketTop, GROUND = TOP - 12, UNIT = 850;   // the wool's top at rest, the grass's foot, mm a body unit
export const CLOTH = { x: 1600, y: 2000, thick: 6, hem: 15, legs: 292, roll: 25, fringe: 60, tassels: 120, seed: 11 };
// a place in P (mm) to the level's units about the focus, content axes (x east, y up, z south); a direction the same way
const FO = B.Fo.map(v => v * 1000), Q = Math.SQRT1_2;
export const turn = v => [Q * (v[0] - v[1]), v[2], -Q * (v[0] + v[1])], back = v => [Q * (v[0] - v[2]), -Q * (v[0] + v[2]), v[1]];
export const toUnits = p => turn([p[0] - FO[0], p[1] - FO[1], p[2] - FO[2]]).map(v => v / UNIT);
export const fromUnits = p => add(back(mul(p, UNIT)), FO);
// a whole mesh, its lengths with it
export function placed(m, f = toUnits, g = turn, s = 1 / UNIT) {
  const n = m.pos.length / 3, o = { ...m }; for (const k of ['pos', 'nrm', 'tan']) if (m[k]) { const a = o[k] = new (k === 'pos' ? Float64Array : Float32Array)(3 * n), h = k === 'pos' ? f : g; for (let i = 0; i < n; i++) a.set(h([m[k][3 * i], m[k][3 * i + 1], m[k][3 * i + 2]]), 3 * i); }
  for (const k of ['thick', 'cut']) if (m[k]) o[k] = m[k].map(v => v * s); if (m.thickMax) o.thickMax = m.thickMax * s; return o;
}

// ---- the things: their middle on the wool, how they are turned (degrees, from P's x towards y), the wool they press flat ----
export const AT = {
  basket: { p: [574, -36], turn: -128, foot: [172, 122], soft: 34, sink: 0.5 },
  book: { p: [-436, 318], turn: 24, foot: [122, 100], soft: 30, sink: 1.5 },
  shoe: { p: [-318, -724], turn: 172, foot: [42, 134], soft: 22, sink: 1 },
  shoeSide: { p: [-452, -560], turn: 118, foot: [46, 134], soft: 22, sink: 1 },
  apple: { p: [470, -372], turn: 150, foot: [16, 16], soft: 34, sink: -3 },
};

// ---- the person: the real one once data/person.bin holds it, else a figure of tubes on PL.body's stations and joints -------
export function person(F) {
  const file = path.join(HERE, '../../data/person.bin');
  try {
    const q = read(fs.readFileSync(file)), L = q.meshes['person.body']; if (q.hash !== 'stand-in' && L) {
      const lev = l => l[Math.min(1, l.length - 1)], T = q.meshes['person.trunk'], m = T ? F.merge([lev(L), lev(T)].map(o => ({ pos: o.pos, nrm: o.nrm, col: o.col, idx: o.idx }))) : lev(L), b = F.bounds(placed(m, fromUnits, back, UNIT)), [lo, hi] = [b.lo, b.hi];
      // (only when it lies where PL.body says a person lies)
      if (hi[1] > 780 && hi[1] < 960 && lo[1] < -780 && lo[1] > -1000 && lo[2] > TOP - 30 && lo[2] < TOP + 12) return { ...placed(m, fromUnits, back, UNIT), real: true };
      console.log('  (data/person.bin does not lie where PL.body says: the figure of tubes presses the wool)');
    }
  } catch (e) { if (e.code !== 'ENOENT') console.log('  (data/person.bin: ' + e.message + ')'); }
  const oval = (p, q) => (u, a) => [p * Math.cos(a), q * Math.sin(a)], T = B.stations, parts = [], P = q => { const [x, y, z] = B.ah(...q); return [1000 * x, 1000 * y, 1000 * z]; };
  parts.push(F.loft({ rows: 44, sides: 48, at: (t, a) => {
    const h = mix(T[0][0], T[T.length - 1][0], t); let i = 0; while (i < T.length - 2 && h < T[i + 1][0]) i++; const f = smooth(T[i][0], T[i + 1][0], h), v = k => mix(T[i][k], T[i + 1][k], f), n = B.exponent(h), e = t === 0 || t === 1 ? 0 : 1, c = Math.cos(a), s = Math.sin(a);
    return [30 + 1000 * v(1) * e * Math.sign(c) * Math.abs(c) ** (2 / n), 1000 * (h - 0.877), 1000 * ((v(2) + v(3)) / 2 + (v(2) - v(3)) / 2 * e * Math.sign(s) * Math.abs(s) ** (2 / n))];
  } }));
  // a limb lies on the wool: its middle is let down until it does
  const limb = (a, b, r0, r1) => { const p = P(a), q = P(b), low = (v, r) => [v[0], v[1], Math.min(v[2], TOP + r + 4)], A = low(p, r0), C = low(q, r1), R = u => mix(r0, r1, u); parts.push(F.sweep([A, mul(add(A, C), 0.5), C], { sides: 14, rows: 10, section: R, taper: [r0 * 0.8, r1 * 0.8] })); };
  for (const k of ['right', 'left']) { const j = B.joints[k]; limb(j.shoulder, j.elbow, 50, 42); limb(j.elbow, j.wrist, 42, 28); limb(j.hip, j.knee, 84, 56); limb(j.knee, j.ankle, 54, 36); const an = P(j.ankle), wr = P(j.wrist), el = P(j.elbow), d = norm(sub(wr, el)); parts.push(F.sweep([[an[0], an[1] - 14, TOP + 34], [an[0] + (k === 'right' ? -22 : 34), an[1] - 24, TOP + 150]], { sides: 12, rows: 5, section: oval(30, 38) })); if (k === 'right') parts.push(F.sweep([[wr[0], wr[1], TOP + 30], [wr[0] + d[0] * 175, wr[1] + d[1] * 175, TOP + 14]], { sides: 12, rows: 6, section: (u, a) => [(13 + 4 * (1 - u)) * Math.cos(a), 40 * (1 - 0.4 * u) * Math.sin(a)] })); }
  const e = P(B.head.ears); parts.push(F.sweep([[e[0], e[1] - 50, -30], [e[0], e[1] + 60, -32]], { sides: 18, rows: 8, section: oval(92, 78) }), F.sweep([[-120, 660, TOP + 34], [30, 690, TOP + 30], [200, 670, TOP + 34]], { sides: 12, rows: 10, section: oval(38, 74) }));   // (the head, the rolled jumper)
  return F.merge(parts);
}

// ---- the wool's height over its rest, on a net of 5 mm, once ----------------------------------------------------------------
const C5 = 5, X0 = -940, Y0 = -1130, NX = 377, NY = 453;
// folds: [places x, y ..], height, half widths left and right of the way, how high it still is at its start and end
const FOLDS = [
  [[-292, -96], [-430, -116], [-600, -222], [-815, -300], 40, 27, 40, 0.45, 0.8],
  [[-262, 96], [-420, 92], [-590, 40], [-815, 66], 25, 28, 22, 0.3, 0.6],
  [[-140, -842], [-112, -910], [-128, -1015], 20, 20, 30, 0.5, 0.9],
  [[40, -780], [96, -850], [118, -930], [190, -1015], 19, 28, 20, 0.3, 0.8],
  [[336, -420], [470, -452], [620, -560], [815, -590], 38, 38, 25, 0.45, 0.8],
  [[262, -800], [400, -842], [560, -905], [690, -1015], 30, 20, 32, 0.45, 0.9],
  [[24, -168], [60, -330], [70, -520], [38, -690], 17, 40, 34, 0.1, 0.1],
  [[486, 742], [590, 790], [690, 890], [770, 1015], 34, 24, 36, 0.4, 0.9],
  [[-196, 520], [-360, 590], [-560, 640], [-815, 742], 36, 38, 24, 0.4, 0.7],
  [[-70, 872], [-120, 930], [-196, 1015], 16, 22, 30, 0.3, 0.8],
  [[230, 380], [380, 330], [560, 372], [815, 330], 17, 26, 38, 0.1, 0.7],
  [[-150, -420], [-300, -400], [-480, -440], [-640, -520], 13, 30, 22, 0.4, 0.05],
  [[-350, 520], [-480, 480], [-640, 420], [-815, 400], 14, 24, 34, 0.15, 0.7],
  [[380, 600], [520, 560], [660, 590], [815, 560], 16, 34, 24, 0.15, 0.7],
];
export function ground(F, body = person(F)) {
  const n = noise3(CLOTH.seed), N = NX * NY, under = new Float32Array(N).fill(400), T = body.idx, V = body.pos;
  // how low the body hangs over each place
  for (let f = 0; f < T.length; f += 3) {
    const [a, b, c] = [0, 1, 2].map(k => [(V[3 * T[f + k]] - X0) / C5, (V[3 * T[f + k] + 1] - Y0) / C5, V[3 * T[f + k] + 2] - TOP]), A = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(A) < 1e-9) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); j <= Math.min(NY - 1, Math.max(a[1], b[1], c[1])); j++) for (let i = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); i <= Math.min(NX - 1, Math.max(a[0], b[0], c[0])); i++) {
      const u = ((b[0] - i) * (c[1] - j) - (c[0] - i) * (b[1] - j)) / A, v = ((c[0] - i) * (a[1] - j) - (a[0] - i) * (c[1] - j)) / A; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue; const z = u * a[2] + v * b[2] + (1 - u - v) * c[2], k = j * NX + i; if (z < under[k]) under[k] = z;
    }
  }
  // how far each place is from where the body rests (two passes of a chamfer), mm
  const far = new Float32Array(N); for (let k = 0; k < N; k++) far[k] = under[k] < 9 ? 0 : 1e4;
  const pass = (j0, j1, dj, i0, i1, di) => { for (let j = j0; j !== j1; j += dj) for (let i = i0; i !== i1; i += di) { const k = j * NX + i; let d = far[k]; for (const [a, b, w] of [[-di, 0, 5], [0, -dj, 5], [-di, -dj, 7.07], [di, -dj, 7.07]]) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < NX && y < NY) d = Math.min(d, far[y * NX + x] + w); } far[k] = d; } };
  pass(0, NY, 1, 0, NX, 1); pass(NY - 1, -1, -1, NX - 1, -1, -1);
  const H = new Float32Array(N), ways = FOLDS.map(f => { const k = f.length - 5, c = curve(f.slice(0, k).map(p => [...p, 0])), P = Array.from({ length: 61 }, (_, i) => c(i / 60)); return { P, D: P.map((p, i) => norm(sub(c(Math.min(1, i / 60 + 0.01)), c(Math.max(0, i / 60 - 0.01))))), L: c.length, v: f.slice(k) }; }), feet = Object.values(AT);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + i * C5, y = Y0 + j * C5, k = j * NX + i, d = far[k], hx = CLOTH.x / 2, hy = CLOTH.y / 2, e = Math.min(hx - Math.abs(x), hy - Math.abs(y)), s = Math.abs(x) / hx > Math.abs(y) / hy ? y + 3000 * Math.sign(x) : x + 7000 * Math.sign(y);
    // the grass under it, and what the weight squeezes out beside the body
    let h = 2.4 + 8.5 * fbm(n, x / 240, y / 240, 0.3, 2) + 3.4 * n(x / 105, y / 125, 2.1) + 12 * smooth(0, 30, d) * (1 - smooth(38, 140, d)) + 1.2 * smooth(0, 60, d);
    // small rucks round the body, fading out
    h += 3.4 * smooth(8, 34, d) * (1 - smooth(50, 210, d)) * (1 - Math.abs(n(x / 62 + 0.4 * n(y / 90, 1, 2), y / 78, 4.4)) * 2.2);
    // the long folds
    for (const w of ways) {
      const [top, wl, wr, a0, a1] = w.v; let bd = 1e9, bi = 0; for (let q = 0; q < 61; q += 4) { const g = (w.P[q][0] - x) ** 2 + (w.P[q][1] - y) ** 2; if (g < bd) { bd = g; bi = q; } } if (bd > 230 * 230) continue;
      for (let q = Math.max(0, bi - 3); q <= Math.min(60, bi + 3); q++) { const g = (w.P[q][0] - x) ** 2 + (w.P[q][1] - y) ** 2; if (g < bd) { bd = g; bi = q; } }
      const rx = x - w.P[bi][0], ry = y - w.P[bi][1], D = w.D[bi], side = rx * D[1] - ry * D[0], along = rx * D[0] + ry * D[1], u = clamp(bi / 60 + along / w.L), out = Math.max(0, along * (bi === 0 ? -1 : bi === 60 ? 1 : 0)), W = (side < 0 ? wl : wr) * (0.86 + 0.5 * u), hold = mix(a0, 1, smooth(0, 0.3, u)) * mix(1, a1, smooth(0.55, 1, u)) * bell(out / 45);
      h += top * hold * (1.12 * bell(side / W) - 0.2 * bell(side / (2.6 * W)));
    }
    // the rim: it rides on the blades and curls up here and there
    h += smooth(120, 0, e) ** 1.4 * (5 + 17 * clamp(0.35 + 1.5 * n(s / 210, 3.3, 1.7))) ;
    // the corner that is turned lies calm
    const a = x + hx, b = y + hy, cd = (a + b) * Q; h = mix(1.5 + 0.35 * (h - 1.5), h, smooth(330, 460, cd));
    for (const t of feet) { const c = Math.cos(t.turn * D2R), q = Math.sin(t.turn * D2R), ax = Math.abs((x - t.p[0]) * c + (y - t.p[1]) * q), ay = Math.abs(-(x - t.p[0]) * q + (y - t.p[1]) * c), o = Math.hypot(Math.max(0, ax - t.foot[0]), Math.max(0, ay - t.foot[1])); if (o < 3 * t.soft) h = mix(-t.sink, h, smooth(0, 1, o / t.soft)) + (t.sink > 0 ? 3.2 * bell((o - 1.2 * t.soft) / (0.6 * t.soft)) : 0); }
    H[k] = Math.min(h, under[k] + 1.2);
  }
  for (let q = 0; q < 2; q++) { const o = Float32Array.from(H); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; H[k] = 0.4 * o[k] + 0.15 * (o[k - 1] + o[k + 1] + o[k - NX] + o[k + NX]); } }
  // round the resting hand and forearm the wool lies calm: a soft hollow under them, no pleat between the fingers, no sharp ridge beside them
  { const E = B.ah(...B.joints.right.elbow).map(v => 1000 * v), W = B.ah(...B.joints.right.wrist).map(v => 1000 * v), d = norm([W[0] - E[0], W[1] - E[1], 0]), P = [W[0] + 175 * d[0], W[1] + 175 * d[1]], l = Math.hypot(P[0] - E[0], P[1] - E[1]), w = new Float32Array(N), near = [];
    for (let j = 6; j < NY - 6; j++) for (let i = 6; i < NX - 6; i++) { const x = X0 + i * C5 - E[0], y = Y0 + j * C5 - E[1], t = clamp((x * d[0] + y * d[1]) / l), q = Math.hypot(x - t * l * d[0], y - t * l * d[1]), k = j * NX + i; if (q < 135) { w[k] = smooth(135, 75, q) * smooth(0, 0.25, t); if (w[k] > 0) near.push(k); } }
    { const o = Float32Array.from(H), R = [-2, -1, 0, 1, 2]; for (const k of near) { let low = 1e9; for (const a of R) for (const b of R) low = Math.min(low, o[k + a + b * NX]); H[k] = mix(o[k], low, w[k]); } }
    for (let q = 0; q < 16; q++) { const o = Float32Array.from(H); for (const k of near) H[k] = mix(o[k], 0.2 * (o[k] + o[k - 1] + o[k + 1] + o[k - NX] + o[k + NX]), w[k]); } }
  // read between the net's places by a smooth spline, so no net shows in the light
  const at = (A, x, y) => { const u = clamp((x - X0) / C5, 1, NX - 2.001), v = clamp((y - Y0) / C5, 1, NY - 2.001), i = Math.floor(u), j = Math.floor(v), w = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], wx = w(u - i), wy = w(v - j); let s = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) s += wx[a] * wy[b] * A[Math.min(NY - 1, j + b - 1) * NX + Math.min(NX - 1, i + a - 1)]; return s; };
  return { body, high: (x, y) => at(H, x, y), under: (x, y) => at(under, x, y), n };
}

// ---- where a point of the flat blanket lies: x 0..1600 from its right edge, y 0..2000 from its foot; past an edge too ------
export function cloth(F, g = ground(F)) {
  const c = CLOTH, n = noise3(c.seed + 1), D0 = c.legs * Q, half = c.thick / 2, rest = c.thick * 1.5 + 1.2, LM = 330, KM = 17, table = [], span = D0 + 95;
  const roll = m => c.roll * (1 + 0.16 * n(m / 90, 4.2, 0.7) + 0.10 * (m / D0) ** 2);
  for (let k = 0; k < KM; k++) {
    const R = roll((k / (KM - 1) * 2 - 1) * span), P = []; let x = 0, y = half, h = Math.PI;
    for (let l = 0; l <= LM; l++) { P.push([x, y]); const t = l / (Math.PI * R), bend = t < 1.12 ? (t < 0.12 ? smooth(0, 0.12, t) : 1) / R * 0.94 : 0; if (bend) h -= bend; else h += (-0.42 * smooth(0, 1, clamp((y - rest) / 14)) - h) * 0.09; x += Math.cos(h); y += Math.sin(h); if (y < rest && h < 0 && l > 40) y = rest; }
    table.push(P);
  }
  const over = (l, m) => { const a = clamp((m / span + 1) / 2 * (KM - 1), 0, KM - 1.001), i = Math.floor(a), b = clamp(l, 0, LM - 1.001), j = Math.floor(b), q = (t, s) => { const A = table[t][s], E = table[t][s + 1]; return [mix(A[0], E[0], b - j), mix(A[1], E[1], b - j)]; }, A = q(i, j), E = q(i + 1, j); return [mix(A[0], E[0], a - i), mix(A[1], E[1], a - i)]; };
  // the cloth is not laid out straight: it wanders sideways a little, and the edges run in and out
  const drift = (x, y) => [9 * n(x / 420, y / 380, 1.5) + 5 * n(x / 150, y / 170, 8.2), 9 * n(x / 420, y / 380, 6.5) + 5 * n(x / 150, y / 170, 3.1)];
  const fold = (x, y) => D0 + 5 * n((x - y) * Q / 120, 0.4, 2.2);   // where the corner turns, along the diagonal
  const place = (x, y) => {
    const d = (x + y) * Q, m = (x - y) * Q, D = fold(x, y); let a = x, b = y, z = half, up = 0;
    if (d < D) { const [e, h] = over(D - d, m); a = (D + e + m) * Q; b = (D + e - m) * Q; z = h; up = smooth(60, 150, D - d); }
    const lift = up * (3.4 * Math.max(0, n(m / 46, d / 60, 5.5)) + 4 * smooth(70, 0, d) + 17 * smooth(80, 4, Math.min(x, y))), X = a - c.x / 2, Y = b - c.y / 2, w = drift(X, Y);
    return [X + w[0], Y + w[1], TOP - c.thick + z + g.high(X + w[0], Y + w[1]) + lift];
  };
  // the way out of the wool's upper face (as it lay flat)
  const normal = (x, y, e = 2) => norm(cross(sub(place(x + e, y), place(x - e, y)), sub(place(x, y + e), place(x, y - e))));
  // how high a thing stands at a place of P: the wool's top there
  const top = (X, Y) => TOP + g.high(X, Y);
  return { ...c, g, n, D0, fold, place, normal, top };
}
export { TAU, dot, add, mul, sub, norm };
