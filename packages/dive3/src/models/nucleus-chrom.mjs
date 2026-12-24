// The chromosomes in the nucleus (scene S8), for models/nucleus.mjs: chromatin that fills it from wall to wall. Nanometres here, from the
// focus; the nucleus's middle lies at -MID.
// Each chromosome has its place (a power diagram of the 46, its borders drawn crooked): a low body with a narrow ragged channel to the next. In it lie mounds of 200 to
// 600 nm, close or with channels between them (`lie`); on the mounds clumps of the chain, great ones in their middles and small ones at their feet (their makes:
// nucleus-crumb.mjs), in the channels, deep down, a second lot of clumps and what swims there (`heaps`).
// The bed is one relief under them, and its picture (`map`) those very clumps, looked at from above: so a clump grows out of its own picture.
import { TAU, dist, norm, mix, mix3, clamp, smooth, lin, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { MAKES, SIZE, SIDE, GRAIN_A, makes, soften, openness } from './nucleus-crumb.mjs';
export const NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, MID = FN.map(v => v * 4000), RIN = 4000 - 27;   // (RIN: the wall's inner face)
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };

// ================================================================ whose place it is ==
const LEVEL = 60, W1 = noise3(501), W2 = noise3(502), W3 = noise3(503), W4 = noise3(504);
// (number 4's is cut near its top, where the way down goes in: a land one sees the whole of, with its neighbours round it, as the words come to it. A whole one is wider than the view by then)
const CH = PL.nuc.terr.CH.map((c, i) => ({ i, name: c.name, lit: !!c.lit, p: c.lit ? [2980, 2060, 40] : c.p.map(v => v * 4000), r: c.lit ? 640 : c.r * 4000 })), SLIM = 12;   // (SLIM: how much narrower along the wall than a ball)
const NUCL = PL.nuc.terr.NUCL.map(u => ({ c: u.c.map(v => v * 4000), r: u.r * 4000 }));
// { i, j: the chromosome here and the next nearest, g: how far the border between them is, u: how far outside the nucleolus }
export function who(x, z) {
  const s = [900, 330, 150], a = [190, 150, 80]; let X = x + MID[0], Z = z + MID[2]; const x0 = X, z0 = Z, Y = MID[1] + LEVEL;
  s.forEach((l, k) => { X += a[k] * W1(x0 / l + 7 * k, 3.1 * k, z0 / l); Z += a[k] * W2(x0 / l, 5.3 * k + 2, z0 / l + 11 * k); });
  let f = 1 / 0, f2 = 1 / 0, i = 0, j = 0; for (const c of CH) { const v = (X - c.p[0]) ** 2 + (Y - c.p[1]) ** 2 + (c.lit ? 1 + SLIM : 1) * (Z - c.p[2]) ** 2 - c.r * c.r; if (v < f) { f2 = f; j = i; f = v; i = c.i; } else if (v < f2) { f2 = v; j = c.i; } }
  const g = (f2 - f) / 2 / dist(CH[i].p, CH[j].p) * (CH[i].lit || CH[j].lit ? .6 : 1); let u = 1 / 0; for (const n of NUCL) u = Math.min(u, Math.hypot(X - n.c[0], Y - n.c[1], Z - n.c[2]) - n.r); return { i, j, g, u };
}

// ================================================================ how it lies ==
// how much of the plane's height a place goes along with: all of it, but round the way down none (once the set lets it sink: its uSink; the same line in its shader)
export const ride = (x, z) => smooth(300, 900, Math.hypot(x, z));
const BOWL = 3145 + 130, OVER = 190;   // (the bowl's radius there, and how far past it the bed goes on: the set draws that in under the wall)
const seen = (x, z) => Math.hypot(x + MID[0], z) < BOWL, G1 = 300;
const mounds = once(() => { const r = rng(41), P = [], G = new Map(), key = (a, b) => a * 4096 + b; for (let k = 0; k < 9000; k++) { const a = r() * TAU, q = (BOWL + 300) * Math.sqrt(r()), x = q * Math.cos(a) - MID[0], z = q * Math.sin(a), g = 300 + 300 * r() * r(), c = [Math.floor(x / G1) + 2000, Math.floor(z / G1) + 2000]; let ok = true; for (let i = -2; i < 3 && ok; i++) for (let j = -2; j < 3 && ok; j++) for (const p of G.get(key(c[0] + i, c[1] + j)) || []) if (Math.hypot(p.x - x, p.z - z) < .5 * (g + p.g)) { ok = false; break; } if (!ok) continue; const m = { x, z, g, k: P.length, up: r() }, id = key(c[0], c[1]); P.push(m); if (G.has(id)) G.get(id).push(m); else G.set(id, [m]); } return { G, key }; });
// { b: how far it is to the next mound's ground, gap: half the width of the channel there (below 0 where the two are one), up: how high this mound is, 0 to 1 }
function mound(x, z) {
  const X = x + 70 * W1(x / 230, 40, z / 230) + 26 * W2(x / 90, 41, z / 90), Z = z + 70 * W3(x / 230, 42, z / 230) + 26 * W4(x / 90, 43, z / 90), { G, key } = mounds(), c = [Math.floor(X / G1) + 2000, Math.floor(Z / G1) + 2000]; let f = 1e9, e = 1e9, p = null, q = null;
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const m of G.get(key(c[0] + i, c[1] + j)) || []) { const d = Math.hypot(m.x - X, m.z - Z) - .36 * m.g; if (d < f) { e = f; q = p; f = d; p = m; } else if (d < e) { e = d; q = m; } } if (!q) return { b: 300, gap: -1, up: .5 };
  const h = Math.sin(p.k * q.k * .731 + p.k + q.k) * 43758.5453, u = h - Math.floor(h); return { b: (e - f) / 2, gap: u < .42 ? -1 : 14 + 52 * (u - .42) + 14 * W1(x / 120, 9, z / 120), up: p.up };
}
// a place of the ground: whose, how high the clumps' middles stand there, and how deep in a channel it is (free: how far from the nearest channel's edge, nm; below 0 in it)
export function lie(x, z) {
  const w = who(x, z), m = mound(x, z), in_ = w.u < -20, edge = in_ ? -w.u : Math.min(w.g, Math.abs(w.u)), cut = 40 + 16 * W3(x / 160, 77, z / 160) + 14 * W1(x / 60, 7, z / 60), q = Math.hypot(x, z), one = in_ ? 200 : m.b - m.gap;
  const y = -280 + 104 * smooth(0, 440, edge) + (in_ ? 96 : (40 + 92 * m.up) * smooth(0, 160, m.b) + (m.gap < 0 ? 24 : 0)) + 20 * W3(x / 420, 30, z / 420) + 10 * W4(x / 170, 3, z / 170) - 46 * smooth(420, 160, q);
  return { ...w, in_, edge, y, free: Math.min(one, edge - cut) };
}
// ================================================================ the clumps ==
// { make, p, yaw, s, i (whose), in_ (a nucleolus's), lay: 0 on the mounds, 1 deep in the channels, 2 what swims there }
export const heaps = once(() => {
  const r = rng(77), out = [], G = new Map(), g = 170, key = (a, b) => a * 4096 + b, free = (x, z, R, k) => { const c = [Math.floor(x / g) + 2000, Math.floor(z / g) + 2000]; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const p of G.get(key(c[0] + i, c[1] + j)) || []) if (Math.hypot(p[0] - x, p[1] - z) < k * (R + p[2])) return false; const id = key(c[0], c[1]); if (G.has(id)) G.get(id).push([x, z, R]); else G.set(id, [[x, z, R]]); return true; };
  const some = () => { const a = r() * TAU, q = BOWL * Math.sqrt(r()); return [q * Math.cos(a) - MID[0], q * Math.sin(a)]; }, O = Array.from({ length: MAKES }, (_, i) => i).sort((a, b) => SIZE[b] - SIZE[a]), of = k => O.slice(...[[0, 3], [2, 6], [5, 9], [8, 12]][k]);
  // great ones first, well inside their mounds, then smaller ones round them and in what is left
  [[1500, 1.16, .55, .60], [5000, 1.0, .42, .60], [9000, .98, .26, .62], [7000, .92, .10, .66]].forEach(([n, size, in1, k], c) => { for (let t = 0; t < n; t++) { const [x, z] = some(), L = lie(x, z), make = of(c)[Math.floor(r() * of(c).length)], s = size * (.88 + .24 * r()), R = SIZE[make] * s; if (L.free < in1 * R || (c > 2 && r() < .35)) continue; if (!free(x, z, R, k)) continue;
    const near = L.g < 90 && !L.in_ && r() < .07 * (1 - L.g / 90); out.push({ make, p: [x, L.y + (c > 1 ? 10 + 26 * r() : 14 * (r() - .5)) + (r() < .10 ? 34 : 0), z], yaw: r() * TAU, s, i: near ? L.j : L.i, in_: L.in_, lay: 0 }); } });
  // a few long ones that lie across a channel
  for (let t = 0, n = 0; t < 9000 && n < 90; t++) { const [x, z] = some(), L = lie(x, z); if (L.free > -8 || L.in_) continue; let best = 0, f = -1e9; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI, v = Math.min(lie(x + 80 * Math.cos(a), z + 80 * Math.sin(a)).free, lie(x - 80 * Math.cos(a), z - 80 * Math.sin(a)).free); if (v > f) { f = v; best = a; } } if (f < 14 || out.some(h => h.long && Math.hypot(h.p[0] - x, h.p[2] - z) < 230)) continue; n++; out.push({ make: 10 + (n & 1), p: [x, L.y + 26, z], yaw: -best, s: .95 + .2 * r(), i: L.i, in_: false, lay: 0, long: true }); }
  // what the ground shows from above between them, 10 nm a step
  const st = 10, n = Math.ceil(2 * BOWL / st), C = new Uint8Array(n * n), at = (x, z) => [Math.floor((x + MID[0] + BOWL) / st), Math.floor((z + BOWL) / st)]; for (const h of out) { const R = SIZE[h.make] * h.s * .84, [a, b] = at(h.p[0], h.p[2]), q = Math.ceil(R / st); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j < (R / st) ** 2 && a + i >= 0 && b + j >= 0 && a + i < n && b + j < n) C[(b + j) * n + a + i] = 1; }
  const bare = (x, z, R) => { const [a, b] = at(x, z), q = Math.ceil(R / st); let s = 0, m = 0; for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q && a + i >= 0 && b + j >= 0 && a + i < n && b + j < n) { m++; s += 1 - C[(b + j) * n + a + i]; } return m ? s / m : 0; };
  G.clear(); for (let t = 0; t < 40000; t++) { const by = t < 14000, a = r() * TAU, q = 1200 * Math.sqrt(r()), [x, z] = by ? [q * Math.cos(a), q * Math.sin(a)] : some(), make = of(1)[Math.floor(r() * 4)], s = .9 + .3 * r(), R = SIZE[make] * s; if (!seen(x, z) || bare(x, z, R) < (by ? .10 : .34)) continue; if (!free(x, z, R, by ? .60 : .74)) continue; const L = lie(x, z); if (!L.in_ && L.g < 28) continue;   // (none in the valley between two chromosomes: it is their border. Round the way down, where one comes near them, closer)
    out.push({ make, p: [x, -318 + 26 * r() - 40 * smooth(420, 160, Math.hypot(x, z)), z], yaw: r() * TAU, s, i: L.i, in_: L.in_, lay: 1 }); }
  G.clear(); for (let t = 0; t < 30000; t++) { const a = r() * TAU, q = 1700 * Math.sqrt(r()), x = q * Math.cos(a), z = q * Math.sin(a); if (!seen(x, z)) continue; const R = q < 700 ? 54 : 66; if (bare(x, z, 40) < .5 || !free(x, z, R, .76)) continue; const k = r() < .5 ? 0 : r() < .5 ? 1 : 2; out.push({ make: MAKES + k, p: [x, -214 + 40 * r() - 46 * smooth(420, 160, q), z], yaw: r() * TAU, s: .85 + .4 * r(), i: who(x, z).i, in_: false, lay: 2 }); }
  return out;
});
// ================================================================ all of it from above ==
// the clumps' own heights laid down where they lie, 2 pixels for one of the map: H (nm; the ground between them deep and dull), which clump is on top
export const WIDE = 2 * (3145 + OVER) + 60;   // (what the map shows, nm)
const above = once(() => {
  const n = 2 * SIDE, s = n / WIDE, H = new Float32Array(n * n), I = new Int16Array(n * n).fill(-1), M = makes(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / s - WIDE / 2 - MID[0], z = (j + .5) / s - WIDE / 2; H[j * n + i] = -372 + 14 * W4(x / 80, 3, z / 80); }
  heaps().forEach((h, k) => { if (h.lay > 1) return; const L = M[h.make], R = SIZE[h.make] * h.s * 1.35, c = Math.cos(h.yaw), t = Math.sin(h.yaw), a = (h.p[0] + MID[0] + WIDE / 2) * s, b = (h.p[2] + WIDE / 2) * s, q = Math.ceil(R * s); for (let j = Math.floor(b) - q; j <= b + q; j++) for (let i = Math.floor(a) - q; i <= a + q; i++) { if (i < 0 || j < 0 || i >= n || j >= n) continue; const x = (i + .5 - a) / s / h.s, z = (j + .5 - b) / s / h.s, u = Math.round((c * x - t * z) * L.s + L.w / 2 - .5), v = Math.round((t * x + c * z) * L.s + L.h / 2 - .5); if (u < 0 || v < 0 || u >= L.w || v >= L.h) continue; const o = v * L.w + u; if (L.D[o] < 0 || L.H[o] < -9e3) continue; const y = h.p[1] + h.s * L.H[o], e = j * n + i; if (y > H[e]) { H[e] = y; I[e] = k; } } });
  // two softer ones of it, whose slopes are how a mound and a whole place lie to the light; how open it lies, far and near
  const A = soften(H, n, n, 13 * s, -372), B = soften(A, n, n, 34 * s, -372), C = soften(B, n, n, 105 * s, -372), small = new Float32Array(n * n / 4).map((_, i) => { const x = i % (n / 2), y = Math.floor(i / (n / 2)), o = 2 * y * n + 2 * x; return (A[o] + A[o + 1] + A[o + n] + A[o + n + 1]) / 4; }), half = openness({ w: n / 2, h: n / 2, s: s / 2, H: small }, 260), far = new Float32Array(n * n).map((_, i) => half[(i / n >> 1) * (n / 2) + (i % n >> 1)]), near = openness({ w: n, h: n, s, H: soften(H, n, n, 7 * s, -372) }, 80); return { n, s, H, I, A, B, C, far, near };
});
const look = (T, x, z) => { const { n, s } = above(), a = clamp((x + MID[0] + WIDE / 2) * s - .5, 0, n - 1.01), b = clamp((z + WIDE / 2) * s - .5, 0, n - 1.01), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, o = j * n + i; return (T[o] * (1 - u) + T[o + 1] * u) * (1 - v) + (T[o + n] * (1 - u) + T[o + n + 1] * u) * v; };
const FORM = [['B', .75, 20], ['C', 2.1, 60]], tilt = (x, z, F = FORM) => { let a = 0, b = 0; for (const [k, w, e] of F) { const T = above()[k]; a -= w * (look(T, x + e, z) - look(T, x - e, z)) / (2 * e); b -= w * (look(T, x, z + e) - look(T, x, z - e)) / (2 * e); } return [a, b]; };
const deepness = (x, z) => smooth(-360, -120, look(above().A, x, z));
// the bed's picture: slopes, how open
export const map = once(() => {
  const n = SIDE, d = new Uint8Array(4 * n * n), q = above(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5) / n * WIDE - WIDE / 2 - MID[0], z = (j + .5) / n * WIDE - WIDE / 2; let [a, b] = tilt(x, z, [['A', .62, 8], ...FORM]); a /= GRAIN_A; b /= GRAIN_A; const l = Math.hypot(a, b), k = 1 / (1 + l ** 3) ** (1 / 3); let o = 0; for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const e = (2 * j + v) * q.n + 2 * i + u; o += Math.min(1, 1.15 * q.far[e]) * q.near[e] ** .6 / 4; }
    d.set([127.5 + 127.5 * a * k, 127.5 + 127.5 * b * k, 255 * clamp(o * (.36 + .64 * deepness(x, z))), 255].map(v => Math.round(v)), 4 * (j * n + i));
  } return d;
});
export const heapCrowd = wav => {   // (a clump: its place and size; quat: how it lies on its picture, its make, how the mound slopes there, twice seven bits, how far the wall is from a true ball over there, tenths)
  const H = heaps(), n = H.length, c = { of: 'nuc.lump', n, pos: new Float32Array(4 * n), quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) }, SWIM = ['#4f7296', '#7a5c94', '#5a7894'];
  H.forEach((h, k) => {
    c.pos.set([...h.p.map(v => Math.round(v * 10) / 10 * NM), h.s], 4 * k); const j = Math.sin(k * 12.9898) * 43758.5453, u = j - Math.floor(j), open = Math.min(1, 1.15 * look(above().far, h.p[0], h.p[2])), deep = h.lay ? .30 : mix(.55, 1, smooth(-240, -100, h.p[1]) * open), t = h.lay > 1 ? lin(SWIM[h.make - MAKES]) : mix3(INDIGO, h.in_ ? lin(NUCLEOLUS) : tone(h.i), h.lay ? .42 : mix(.7, 1, deep));
    const slope = h.lay > 1 ? [0, 0] : tilt(h.p[0], h.p[2]).map(v => clamp(v, -1.4, 1.4)), S = slope.map(v => Math.round(63 + 42 * v)); c.tint.set([...t.map((v, e) => Math.min(1, v * (h.lay > 1 ? .5 : deep) * (.78 + .44 * u) * [1, 1, 1 + .16 * (.5 - u)][e])), (h.lay ? .72 : 1) + (!h.in_ && CH[h.i].lit ? (h.lay ? .04 : -.05) : 0)], 4 * k);   // (the last also says which are number 4's: NUC_CHROM, mine)
    const X = [h.p[0] + MID[0], h.p[2]], l = Math.hypot(...X) || 1; c.quat.set([h.yaw / TAU, h.make / 32, (S[0] * 128 + S[1]) / 32767, 10 * (wav([X[0] / l * .78, .626, X[1] / l * .78]) - 1)], 4 * k);
  }); console.log(`  ${n} clumps, ${H.filter(h => h.lay === 1).length} of them deep, ${H.filter(h => h.lay > 1).length} crowds in the channels`); return c;
};
// ================================================================ the colours ==
const TONES = ['#6274ae', '#7f6eb4', '#8c5f88', '#4f8690', '#a67c90'], OURS = '#d8bca4', NUCLEOLUS = '#8d7890';   // (deep blue, violet, plum, teal, dusty rose: one family, each as muted and as dark as the next, and no two alike side by side. Number 4 the one warm one)
const BESIDE = { 23: 0, 44: 3, 14: 4, 13: 2, 21: 1 };   // (number 4's neighbours, which one sees longest: 12 blue, X teal, 8 rose, behind them 7 plum and 11 violet; the others as their own neighbours leave it)
export const toneOf = once(() => { const t = new Map(), P = []; for (let x = -7000; x < 700; x += 60) for (let z = -4200; z < 4200; z += 60) { if (Math.hypot(x + MID[0], z) > 3250) continue; const q = who(x, z); if (q.g < 90) P.push([q.i, q.j]); } const by = new Map(); for (const [a, b] of P) { for (const [p, q] of [[a, b], [b, a]]) { if (!by.has(p)) by.set(p, new Map()); by.get(p).set(q, (by.get(p).get(q) || 0) + 1); } }
  const ids = [...by.keys()].sort((a, b) => by.get(b).size - by.get(a).size); for (const i of ids) { if (CH[i].lit) { t.set(i, OURS); continue; } if (i in BESIDE) { t.set(i, TONES[BESIDE[i]]); continue; } let best = null, m = 1 / 0; TONES.forEach((c, k) => { let s = ((i * 7 + k * 3) % 5) * .02; for (const [j, w] of by.get(i)) { const o = t.get(j); if (o) s += w * Math.exp(-dist(lin(o), lin(c)) * 9); } if (s < m) { m = s; best = c; } }); t.set(i, best); } for (const c of CH) if (!t.has(c.i)) t.set(c.i, TONES[c.i % 5]); return t; });
const tone = i => lin(toneOf().get(i));
const INDIGO = lin('#231c44');

// ================================================================ the bed as a mesh ==
// two rows of points joined, n and m of them, both from 0 to 1
function zip(idx, a, n, b, m) { let i = 0, j = 0; while (i < n - 1 || j < m - 1) { if (j >= m - 1 || (i < n - 1 && (i + 1) / (n - 1) <= (j + 1) / (m - 1))) { idx.push(a + i, a + i + 1, b + j); i++; } else { idx.push(a + i, b + j + 1, b + j); j++; } } }
// (its heights are what lies there, made soft: the clumps' own relief stands on it. wav: how far the wall is from a true ball over a place)
export function bedMesh(F, wav, want) {
  const pos = [], idx = [], R = [], step = q => clamp(.05 * q, 16, 30); let r = 0; while (r < 7000) { R.push(r); r += step(r); } const rho = 3145 + OVER; let last = null;
  R.forEach((q, k) => {
    // the arc of this ring that lies in the nucleus: a from t0 round by the far side to 2 pi - t0
    let t0 = 0; if (q > rho - MID[0]) { const c = (rho * rho - MID[0] ** 2 - q * q) / (2 * MID[0] * q); if (c < -1) return; t0 = c >= 1 ? 0 : Math.acos(c); }
    const n = q ? Math.max(8, Math.ceil(q * (TAU - 2 * t0) / step(q))) + 1 : 1, o = pos.length / 3; for (let i = 0; i < n; i++) { const a = t0 + (TAU - 2 * t0) * (n > 1 ? (i + (t0 || !(k % 2) ? 0 : .5)) / (n - 1) : 0); pos.push(q * Math.cos(a), 0, q * Math.sin(a)); }
    if (last) { if (last[1] === 1) for (let i = 0; i + 1 < n; i++) idx.push(last[0], o + i, o + i + 1); else zip(idx, last[0], last[1], o, n); } last = [o, n];
  });
  const high = (x, z) => look(above().B, x, z) - 40, n = pos.length / 3; for (let i = 0; i < n; i++) pos[3 * i + 1] = high(pos[3 * i], pos[3 * i + 2]);
  for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [idx[f], idx[f + 1], idx[f + 2]]; if ((pos[3 * b + 2] - pos[3 * a + 2]) * (pos[3 * c] - pos[3 * a]) - (pos[3 * b] - pos[3 * a]) * (pos[3 * c + 2] - pos[3 * a + 2]) < 0) { idx[f + 1] = c; idx[f + 2] = b; } }
  let m = F.weld(F.mesh(pos, idx), { angle: 180 }); console.log('  the bed', F.tris(m)); m = F.decimate(m, want, p => 1 + 1.4 * smooth(3000, 900, Math.hypot(p[0], p[2])), { paint: 0 });
  const k = F.count(m), uv = new Float32Array(2 * k), tan = new Float32Array(3 * k), cut = new Float32Array(2 * k); m.nrm = new Float32Array(3 * k);
  for (let i = 0; i < k; i++) {
    const x = m.pos[3 * i], z = m.pos[3 * i + 2]; m.nrm[3 * i + 1] = 1; m.pos[3 * i + 1] = high(x, z); uv.set([.5 + (x + MID[0]) / WIDE, .5 + z / WIDE], 2 * i); tan[3 * i] = 1;   // (how it lies to the light is its picture's to say)
    const X = [x + MID[0], z], l = Math.hypot(...X) || 1; cut.set([ride(x, z) * .1, wav([X[0] / l * .78, .626, X[1] / l * .78]) - 1], 2 * i);
  }
  Object.assign(m, { uv, tan, cut }); return m;
}
// how the bed is coloured: by the clumps on top there, darker and bluer in the channels
export function colourAt(x, z) {
  const { n, s, I } = above(), H = heaps(), c = [0, 0, 0]; let w = 0; for (let k = 0; k < 13; k++) { const q = k ? (k < 7 ? 16 : 34) : 0, a = k * 1.047, i = Math.floor((x + q * Math.cos(a) + MID[0] + WIDE / 2) * s), j = Math.floor((z + q * Math.sin(a) + WIDE / 2) * s), t = i >= 0 && j >= 0 && i < n && j < n ? I[j * n + i] : -1, h = t < 0 ? null : H[t], v = h && !h.lay ? (h.in_ ? lin(NUCLEOLUS) : tone(h.i)) : INDIGO; for (let e = 0; e < 3; e++) c[e] += v[e]; w++; }
  const k = 1 + .10 * W3(x / 420, 3, z / 420) + .08 * W4(x / 130, 3, z / 130); return c.map(v => v / w * k);
}
// how much of a place is number 4's: 1 in it, 0 past its border
export const ours = (x, z) => { const w = who(x, z); return CH[w.i].lit && w.u > 0 ? 1 : 0; };
export { CH, tone, TONES, OURS, NUCLEOLUS };
