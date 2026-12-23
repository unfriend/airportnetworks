// What a follicle leaves behind (sets/mark.js): the right half of the ovary cut open where the egg left, as one piece of tissue that goes through five states:
//   0 red (the wall fallen into folds round a dark clot)   1 half   2 gold (the corpus luteum)   3 buff (it shrinks)   4 scar (the corpus albicans)
// and, for the body alone, 5 last: the scar out of its tissue, whole. Where every point goes is mark-grow.mjs's work; here it gets its relief, its light in every
// state, the vessels, follicles and older scars round it (the organ's own: organ-plan.mjs) and the ovary's back.   usage: node mark.mjs   -> data/mark.bin
// Units: 1 = 11.8 mm; the origin is the organ's middle, the cut z = 0.
import fs from 'node:fs';
import { F, KEY, write } from './lib.mjs';
import { FEATS, edge, dish, rimAt, inside, delaunay, radius, AX } from './organ-plan.mjs';
import { uvStroma } from './organ-paint.mjs';
import { grow, N, CORE, WALL, BED, UNIT, AT, R0, out, LOBE } from './mark-grow.mjs';
import { paintBody, paintOld, OLD, WIN, SIZE, BOX, OBOX } from './mark-paint.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, mix3, TAU, lin } = F, hyp = Math.hypot, r = rng(12), n1 = noise3(61), n2 = noise3(62), n3 = noise3(63), n4 = noise3(64);
const STATES = ['red', 'half', 'gold', 'buff', 'scar'], NS = 5, cache = process.env.MARK_NET;
const G = (() => { if (cache && fs.existsSync(cache)) { const j = JSON.parse(fs.readFileSync(cache)); return Object.fromEntries(Object.entries(j.frames).map(([k, v]) => [k, Float64Array.from(v)])); } return grow(console.log).frames; })();
const X = STATES.map(s => G[s]), MID = X[0].length / 2 - 1, id = (i, j) => ((i % N) + N) % N + N * (j - 1);
// a place on the worked-out net between its points: i round (0 .. N), j outwards (0 the middle, CORE the wall's inside, CORE + WALL its outside)
const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const row = (s, i, j, q) => { const x = X[s]; if (j <= 0) return x[2 * MID + q]; const k = Math.floor(i), t = i - k; return cr(x[2 * id(k - 1, j) + q], x[2 * id(k, j) + q], x[2 * id(k + 1, j) + q], x[2 * id(k + 2, j) + q], t); };
const at = (s, i, j) => { j = clamp(j, 0, CORE + WALL + BED); const k = Math.min(CORE + WALL + BED - 1, Math.floor(j)), t = j - k, bed = k > CORE + WALL && k < CORE + WALL + BED - 1; return [0, 1].map(q => (bed ? cr(row(s, i, k - 1, q), row(s, i, k, q), row(s, i, k + 1, q), row(s, i, k + 2, q), t) : row(s, i, k, q) * (1 - t) + row(s, i, k + 1, q) * t)); };
const base = (x, y) => dish(x / UNIT, y / UNIT) * UNIT * .8, Z0 = base(...AT);

// ---- the points. Each: its place in every state (flat; the relief comes after), what it is made of
const V = { p: Array.from({ length: NS + 1 }, () => []), col: [], sta: [], uv: [], part: [] }, count = () => V.part.length, IDX = { body: [], bed: [], back: [] };
const add = (pl, part, col, sta, uv = [0, 0]) => { const i = count(); for (let s = 0; s < NS; s++) V.p[s].push(...pl[s]); V.p[NS].push(...pl[NS - 1]); V.part.push(part); V.col.push(col); V.sta.push(sta); V.uv.push(...uv); return i; };

// 1. the body: rings of points from the wall's outside to the middle
const M = 2 * N, TW = [1, .955, .87, .76, .64, .52, .40, .28, .17, .08, .025, 0], CW = [.988, .96, .90, .81, .69, .55, .40, .24, .10];
const body = [];   // [index, column (0 .. N), t in the wall or -1, rho in the middle]
const ringAt = (m, j) => { const L = []; for (let k = 0; k < m; k++) { const i = k * N / m; L.push(add(STATES.map((_, s) => [...at(s, i, j), 0]), 0, [0, 0, 0, 0], null)); body.push([L[k], i, j >= CORE ? (j - CORE) / WALL : -1, j >= CORE ? 1 : j / CORE]); } return L; };
const bridge = (A, B, out) => { const a = A.length, b = B.length; if (a === b) { for (let k = 0; k < a; k++) { const l = (k + 1) % a; if (k & 1) out.push(A[k], A[l], B[k], A[l], B[l], B[k]); else out.push(A[k], A[l], B[l], A[k], B[l], B[k]); } } else for (let k = 0; k < b; k++) { const p = A[2 * k], m = A[2 * k + 1], q = A[(2 * k + 2) % a], u = B[k], v = B[(k + 1) % b]; out.push(p, m, u, m, v, u, m, q, v); } };   // (A outside, B inside; the same number or half)
let prev = null, border = null; for (const t of TW) { const L = ringAt(M, CORE + WALL * t); if (prev) bridge(prev, L, IDX.body); else border = L; prev = L; }
for (const c of CW) { const m = c > .6 ? M : c > .45 ? M / 2 : c > .2 ? M / 4 : M / 8, L = ringAt(m, CORE * c); bridge(prev, L, IDX.body); prev = L; }
{ const c = add(STATES.map((_, s) => [...at(s, 0, 0), 0]), 0, [0, 0, 0, 0], null); body.push([c, 0, -1, 0]); for (let k = 0; k < prev.length; k++) IDX.body.push(prev[k], prev[(k + 1) % prev.length], c); }
// how far each lies from the wall's inside and from its outside, in every state: what the relief is made of
const line = (s, j, m = M) => { const L = new Float64Array(2 * m); for (let k = 0; k < m; k++) { const p = at(s, k * N / m, j); L[2 * k] = p[0]; L[2 * k + 1] = p[1]; } return L; };
const far = (L, x, y) => { let b = 1e9; const m = L.length / 2; for (let k = 0; k < m; k++) { const l = (k + 1) % m, ax = L[2 * k], ay = L[2 * k + 1], dx = L[2 * l] - ax, dy = L[2 * l + 1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy + 1e-18)), d = (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
const INN = STATES.map((_, s) => line(s, CORE)), OUTL = STATES.map((_, s) => line(s, CORE + WALL));
// the wound: where the egg went out, a gap in the wall and a way to the skin, closing
export const MOUTH = -.62; const mouthD = (x, y, px, py, ux, uy) => { const t = (x - px) * ux + (y - py) * uy; return [t, (x - px) * -uy + (y - py) * ux]; };
const MO = STATES.map((_, s) => { const i = ((MOUTH / TAU + 1) % 1) * N, a = at(s, i, CORE), b = at(s, i, CORE + WALL + BED), l = hyp(b[0] - a[0], b[1] - a[1]); return { a, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l }; }), OPEN = [1, .42, .10, .05, .03];
const mouth = (s, x, y) => { const m = MO[s], [t, o] = mouthD(x, y, ...m.a, ...m.u), w = (.060 + .035 * n1(9 * t, 3, 1) + .05 * smooth(.6, 1, t / m.l)) * (.35 + .65 * OPEN[s]), oo = o + .035 * n2(7 * t, 1, 4); return smooth(1.25, .55, Math.abs(oo) / w) * smooth(-.05, .02, t); };
// the relief of the body. top: how high the wall's cut stands; edge: how it falls at its inside; deep: how deep the middle lies
const REL = [{ H: .020, w: .018, e: .02, deep: .40, la: .055 }, { H: .034, w: .035, e: .025, deep: .24, la: .05 }, { H: .046, w: .055, e: .022, deep: .11, la: .05 }, { H: .034, w: .05, e: .014, deep: .05, la: .035 }, { H: .022, w: .045, e: .006, deep: .012, la: .03 }], BD = [];
for (const [v, i, t, rho] of body) {
  const a = i / N * TAU, g = [Math.cos(a), Math.sin(a)], clotN = fbm(n1, 2.2 * rho * g[0] + 3, 2.2 * rho * g[1], 1, 3), clot = t >= 0 ? 0 : smooth(.80, .55, rho + .42 * clotN), lob = LOBE.reduce((m, x) => { const d = Math.abs(((a - x + 3 * Math.PI) % TAU) - Math.PI); return Math.max(m, Math.exp(-((d / .055) ** 2))); }, 0); let info = [];
  for (let s = 0; s < NS; s++) {
    const R = REL[s], x = V.p[s][3 * v], y = V.p[s][3 * v + 1], di = far(INN[s], x, y), dou = far(OUTL[s], x, y); let z;
    if (t >= 0) { const f = 1 - (1 - Math.min(1, di / R.w)) ** 2, h = 1 - (1 - Math.min(1, dou / (R.w * .8))) ** 2, sep = lob * smooth(.25, 1, t) * [.1, .35, .5, .8, .8][s]; z = -R.e * (1 - f) + R.H * f * (.35 + .65 * h) * (1 - .55 * sep) * (1 + .5 * fbm(n2, 3.2 * x, 3.2 * y, s * .3, 2)) + .010 * [.2, .7, 1, .8, .5][s] * n3(11 * x, 11 * y, 2); }
    else { const bowl = R.e + R.deep * (1 - Math.exp(-di / R.la)) * (.82 + .18 * (1 - rho * rho)); z = -bowl * (1 + .16 * fbm(n2, 4 * x, 4 * y, 7, 3)); const lump = -[.13, .13, .11, .05, .02][s] + [.075, .05, .02, .01, 0][s] * fbm(n1, 6.5 * x, 6.5 * y, 3, 3) + [.05, .03, 0, 0, 0][s] * n4(14 * x, 14 * y, 2); z = mix(z, Math.max(z, lump), smooth(.15, .6, clot) * [1, .9, .45, 0, 0][s]); }
    const w = mouth(s, x, y) * (t >= 0 ? 1 : 0); z = mix(z, -[.15, .06, .01, .004, .002][s] + .03 * n4(16 * x, 16 * y, 1), w * [1, .8, .5, .4, .4][s]);
    V.p[s][3 * v + 2] = Z0 + z; info.push([di, dou, w]);
  }
  BD[v] = { a, i, t, rho, clot, info, lob };
}
// last: the scar whole, out of the tissue: a small lobed stone, its cut side a dome; and its other side (a mesh of its own, seen only then)
{ const x = V.p[NS], L = OUTL[4]; let dm = 0; for (const [v] of body) dm = Math.max(dm, BD[v].info[4][1]);
  const dome = (px, py, d, side) => { const q = clamp(d / dm), l = fbm(n1, 5.5 * px, 5.5 * py, side * 3, 2); return side * .20 * Math.pow(1 - (1 - q) ** 2.2, .62) * (1 + .30 * l) + side * .010 * n2(16 * px, 16 * py, side); };
  for (const [v, i, t, rho] of body) { const px = x[3 * v], py = x[3 * v + 1], [di, dou] = BD[v].info[4], cre = t >= 0 ? Math.exp(-di / .018) : 1; x[3 * v + 2] = Z0 + dome(px, py, dou, 1) - .045 * cre * smooth(0, .06, dou); }
  const TB = [1, .9, .74, .56, .36, .16, 0], B = []; TB.forEach((t, k) => { const m = k < 2 ? M : k < 4 ? M / 2 : M / 4; const R = []; for (let q = 0; q < m; q++) { const i = q * N / m, o = at(4, i, CORE + WALL), c = at(4, 0, 0), p = [mix(c[0], o[0], t), mix(c[1], o[1], t)], d = t === 1 ? 0 : far(L, ...p), z = Z0 + dome(...p, d, -1), v = t === 1 ? add(STATES.map(() => [...p, z]), 3, [0, 0, 0, 0], [0, 0, 0, 0]) : add(STATES.map(() => [...p, z]), 3, [0, 0, 0, 0], [0, 0, 0, 0]); V.p[NS].splice(3 * v, 3, ...p, z); BD[v] = { a: i / N * TAU, i, t: .5, rho: 1, clot: 0, info: STATES.map(() => [.05, d, 0]), lob: 0 }; R.push(v); if (t === 0) { while (R.length < m) R.push(v); break; } } if (k) { const T = []; bridge(B[k - 1], R, T); for (let q = 0; q < T.length; q += 3) if (T[q] !== T[q + 1] && T[q + 1] !== T[q + 2] && T[q] !== T[q + 2]) IDX.back.push(T[q], T[q + 2], T[q + 1]); } B.push(R); });
}

// 2. the tissue round it. A place of the ovary at rest (organ-plan's), carried to where it lies in each state
const bedT = q => (-.35 + Math.sqrt(.1225 + 2.6 * q)) / 1.3;
const carry = (x, y) => { const dx = x - AT[0], dy = y - AT[1], d = hyp(dx, dy), a = Math.atan2(dy, dx), i = ((a / TAU + 1) % 1) * N, O = out(a), q = clamp((d - R0) / (O - R0)), j = CORE + WALL + BED * bedT(q); return STATES.map((_, s) => at(s, i, j)); };
const C = { marrow: lin('#d9977f'), cream: lin('#ecccaa'), cortex: lin('#d8a48e'), gray: lin('#c9b3a6'), skin: lin('#dccbc3'), blush: lin('#c08070'), theca: lin('#a8483f'), thecaX: lin('#cf9a86'), memb: lin('#f0dfcf'), gran: lin('#eac79f'), granD: lin('#b98a55'), art: lin('#dc9c8b'), artI: lin('#c8584c'), vein: lin('#c09690'), veinI: lin('#94454a'), blood: lin('#7e1a1a'), egg: lin('#f4deb4') };
const col3 = (X1, Y1) => { const x = X1 / UNIT, y = Y1 / UNIT, e = inside(x, y), a = fbm(n1, 2.2 * x, 2.2 * y, 1, 3), b = fbm(n2, 7 * x, 7 * y, 2, 3), g = fbm(n3, 3.4 * x + 4, 3.4 * y, 3, 3), top = smooth(.15, .5, y) * smooth(.5, .1, Math.abs(x));   // (organ-face.mjs, the same tissue)
  const k = smooth(.50, .86, e + .16 * a + .05 * b); let c = mix3(mix3(C.marrow, C.cream, smooth(-.3, .45, a + .4 * b)), mix3(C.cortex, C.cream, .28 + .5 * b), k * .85);
  c = mix3(c, C.gray, .75 * smooth(.02, .5, g)); c = mix3(c, C.blush, .55 * smooth(.05, .55, fbm(n2, 3 * x, 3 * y, 9, 3)) * (1 - .6 * k) + .35 * top); return mix3(c, C.skin, .85 * smooth(.955, .985, e + .008 * b)); };
const FE = FEATS.filter(f => ['antral', 'small', 'artery', 'vein'].includes(f.kind)).map(f => ({ f, x: f.x * UNIT, y: f.y * UNIT, r: f.r * UNIT, kind: f.kind })).filter(g => hyp(g.x - AT[0], g.y - AT[1]) > R0 + g.r + .20 && OLD.every(o => hyp(o.x - g.x, o.y - g.y) > o.r + g.r + .02) && !(g.kind === 'small' && g.r < .022) && !((g.kind === 'artery' || g.kind === 'vein') && g.r < .019)).sort((a, b) => b.r - a.r);
const KEEP = FE;
const P = [], own = [], cell = new Map(), ck = (x, y) => Math.floor(x / .05 + 200) * 4096 + Math.floor(y / .05 + 200);
const near = (x, y, d) => { const n = Math.ceil(d / .05), i = Math.floor(x / .05 + 200), j = Math.floor(y / .05 + 200); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of cell.get((i + a) * 4096 + j + b) || []) if (hyp(P[2 * q] - x, P[2 * q + 1] - y) < d) return true; return false; };
const pt = (x, y, o) => { const i = P.length / 2; P.push(x, y); own.push(o); const k = ck(x, y), L = cell.get(k); if (L) L.push(i); else cell.set(k, [i]); return i; };
const restBorder = Array.from({ length: M }, (_, k) => { const a = k / M * TAU; return pt(AT[0] + R0 * Math.cos(a), AT[1] + R0 * Math.sin(a), { b: k }); });
const OUT2 = 300, rim = Array.from({ length: OUT2 }, (_, k) => { const a = k / OUT2 * TAU, R = rimAt(a) * UNIT; return pt(Math.cos(a) * R, Math.sin(a) * R, { rim: k }); });
for (const [d, m] of [[.012, 1], [.034, 1], [.075, 2]]) for (let k = 0; k < OUT2; k += m) { const a = (k + .5 * m) / OUT2 * TAU, R = rimAt(a) * UNIT - d, x = Math.cos(a) * R, y = Math.sin(a) * R; if (hyp(x - AT[0], y - AT[1]) > R0 + .02) pt(x, y, {}); }
for (const [d, m, o] of [[.006, M / 2, .5], [.016, M / 2, 0], [.032, M / 2, .5], [.055, M / 3, 0], [.085, M / 4, .5], [.125, M / 4, 0]]) for (let k = 0; k < m; k++) { const a = (k + o) / m * TAU, x = AT[0] + (R0 + d) * Math.cos(a), y = AT[1] + (R0 + d) * Math.sin(a); if (inside(x / UNIT, y / UNIT) < .985 && !near(x, y, .4 * d + .002)) pt(x, y, {}); }
for (const g of KEEP) { const c = TAU * g.r, big = g.kind === 'antral'; g.n = Math.round(clamp(c / (big ? .013 : .011), 14, big ? 84 : 44)); const e = (a, q) => g.r * mix(1, edge(g.f, a), 1) * q;
  const lu = g.kind === 'artery' ? .42 : .70, W = big ? [[1.10, .004, 'x'], [1, .012, 'x'], [.94, .020, 't'], [.90, .012, 'm'], [.84, .010, 'g'], [.79, -.10, 'g'], [.72, -.34, 'd'], [.56, -.62, 'd'], [.34, -.80, 'd'], [0, -.86, 'd']] : g.kind === 'small' ? [[1.12, .01, 'x'], [1, .04, 'x'], [.86, .10, 't'], [.66, .12, 'g'], [.44, -.02, 'd'], [.30, .16, 'e'], [0, .26, 'e']] : [[1.25, .0, 'x'], [1, .06, 'w'], [(1 + lu) / 2, .20, 'w'], [lu, .04, 'i'], [lu * .90, -.45, 'b'], [lu * .6, -.9, 'b'], [0, -1.0, 'b']];
  W.forEach(([q, z, k], j) => { const m = q === 0 ? 1 : q < .5 ? Math.ceil(g.n / 2) : g.n; for (let i = 0; i < m; i++) { const a = (i + (j & 1 ? .5 : 0)) / m * TAU, s = e(a, q); pt(g.x + Math.cos(a) * s, g.y + Math.sin(a) * s, { g, q, z: z * Math.min(g.r, .16), k, a }); } }); }
for (const o of OLD) for (let t = 0, k = 0; t < 400 && k < 60; t++) { const a = r() * TAU, q = Math.sqrt(r()) * (o.r + .03), x = o.x + q * Math.cos(a), y = o.y + q * Math.sin(a); if (inside(x / UNIT, y / UNIT) < .97 && hyp(x - AT[0], y - AT[1]) > R0 + .02 && !near(x, y, .026)) { pt(x, y, {}); k++; } }
for (let t = 0; t < 120000; t++) { const x = (r() - .5) * 2.1 * UNIT, y = (r() - .5) * 1.3 * UNIT; if (inside(x / UNIT, y / UNIT) > .955 || hyp(x - AT[0], y - AT[1]) < R0 + .05) continue; if (near(x, y, .038 + .012 * smooth(.2, 1.2, hyp(x - AT[0], y - AT[1])))) continue; if (KEEP.some(g => hyp(x - g.x, y - g.y) < g.r * 1.14)) continue; pt(x, y, {}); }
const tri = delaunay(P.map((v, i) => v / UNIT + (own[i >> 1].b !== undefined || own[i >> 1].rim !== undefined ? 0 : 1e-6 * r()))), vid = new Int32Array(P.length / 2).fill(-1);
const used = tri.filter(([a, b, c]) => { const x = (P[2 * a] + P[2 * b] + P[2 * c]) / 3, y = (P[2 * a + 1] + P[2 * b + 1] + P[2 * c + 1]) / 3; return !(own[a].b !== undefined && own[b].b !== undefined && own[c].b !== undefined) && inside(x / UNIT, y / UNIT) < 1.0005; });
const oldPhase = (x, y) => { let b = 9, k = 0; for (const o of OLD) { const d = hyp(x - o.x, y - o.y) - o.r; if (d < b) { b = d; k = o.phase; } } return k; };
for (const t of used) for (const p of t) if (vid[p] < 0) {
  const o = own[p], x = P[2 * p], y = P[2 * p + 1], e = inside(x / UNIT, y / UNIT); let pl, z = base(x, y), c = col3(x, y), rough = .42 + .08 * n1(5 * x, 5 * y, 4), pic = 1, deep = 0;
  if (o.b !== undefined) pl = STATES.map((_, s) => [...at(s, o.b * N / M, CORE + WALL)]); else pl = carry(x, y);
  if (e > .9) z -= .030 * smooth(.965, 1, e) ** 2;
  if (o.g) { const g = o.g, zb = base(g.x, g.y); z = zb + o.z; const vary = (k, q) => k.map(v => v * (1 + q * n2(5 * x + g.f.seed, 5 * y, 2))), A = g.kind === 'artery'; pic = { x: .7, t: .25, m: .1, g: .15, d: 0, e: 0, w: .15, i: 0, b: 0 }[o.k];
    if (o.k === 'x') c = mix3(c, C.thecaX, g.kind === 'artery' || g.kind === 'vein' ? .2 : .4); else c = vary({ t: C.theca, m: C.memb, g: C.gran, d: mix3(C.granD, C.gran, .3 * smooth(.3, .8, o.q)), e: C.egg, w: A ? C.art : C.vein, i: A ? C.artI : C.veinI, b: C.blood }[o.k], .2);
    if (o.k === 'd' || o.k === 'b') { deep = 1; rough = .24; } }
  const dB = hyp(x - AT[0], y - AT[1]) - R0, w = smooth(.9, .0, dB), mo = STATES.map((_, s) => mouth(s, ...pl[s])), cap = Math.exp(-((dB / .030) ** 2));
  const L = pl.map((q, s) => { const m = mo[s]; let zz = mix(z, Z0, smooth(.35, 0, dB)) + .012 * [.4, .8, 1, .5, .2][s] * smooth(.16, .02, dB) * (o.b !== undefined ? 0 : 1); zz = mix(zz, z - [.16, .06, .012, .006, .004][s] + .03 * n4(16 * q[0], 16 * q[1], 1), m * [1, .8, .7, .6, .6][s]); return [q[0], q[1], zz]; });
  vid[p] = add(L, 1, [...c, rough], [pic, clamp(mo[0]), oldPhase(x, y), cap], uvStroma(x / UNIT, y / UNIT));
  if (o.rim !== undefined) o.v = vid[p];
}
for (const [a, b, c] of used) IDX.bed.push(vid[a], vid[b], vid[c]);
const nBed = IDX.bed.length / 3;
// (the tissue's edge at the body is the body's: the same points, once in each)
for (let k = 0; k < M; k++) { const v = vid[restBorder[k]], b = border[k]; for (let s = 0; s < NS; s++) { V.p[s][3 * v + 2] = V.p[s][3 * b + 2]; } }

// 3. the ovary's back: its skin, from the cut's edge round behind; it swells and sinks with the body
const RB = [1.25, .74, .80, .47, .26], nb = 150, lat = [.0, .035, .10, .20, .34, .52, .74, 1, 1.28, 1.57]; const skin = lat.map((th, j) => { const m = j === 0 ? OUT2 : j < 4 ? nb : j < 7 ? 75 : j < 9 ? 38 : 1, L = []; for (let k = 0; k < m; k++) {
  const a = k / m * TAU; if (j === 0) { const v = own[rim[k]].v, c = [...C.skin, .42]; L.push(add(STATES.map((_, s) => V.p[s].slice(3 * v, 3 * v + 3)), 2, c, [.5, V.sta[v][1], 0, 0], V.uv.slice(2 * v, 2 * v + 2))); continue; }
  const d = [Math.cos(a) * Math.cos(th), Math.sin(a) * Math.cos(th), -Math.sin(th)], R = radius(d) * UNIT, p = d.map(v => v * R), aa = Math.atan2(p[1], p[0]), rm = rimAt(aa) * UNIT, x0 = Math.cos(aa) * rm, y0 = Math.sin(aa) * rm, rimTo = carry(x0, y0), w = Math.exp(-((p[2] / .22) ** 2));
  const pl = STATES.map((_, s) => { const q = [p[0] - AT[0], p[1] - AT[1], p[2] - .0], l = hyp(...q), g = Math.cbrt(l ** 3 + Math.max(0, RB[s] * .62) ** 3 - .16 ** 3) / l, u = q.map(v => v * g), o = [AT[0] + u[0], AT[1] + u[1], u[2]]; return [mix(o[0], p[0] + rimTo[s][0] - x0, w), mix(o[1], p[1] + rimTo[s][1] - y0, w), mix(o[2], p[2] + base(x0, y0) * w, w)]; });
  const b = fbm(n2, 3 * p[0], 3 * p[1], 3 * p[2], 3), ve = Math.abs(fbm(n3, 2.6 * p[0], 2.6 * p[1], 2.6 * p[2] + 4, 3)), mo = mouth(0, ...pl[0]) * smooth(.16, .02, -p[2]); let c = mix3(C.skin, C.blush, .30 * smooth(-.1, .5, b)); c = mix3(c, C.veinI, .35 * smooth(.035, 0, ve));
  L.push(add(pl, 2, [...c, .42], [.5, mo, 0, 0], uvStroma(clamp(p[0] / UNIT * .94, -.95, .95), clamp(p[1] / UNIT * .94, -.55, .55)))); } return L; });
for (let j = 1; j < skin.length; j++) { const A = skin[j - 1], B = skin[j], T = []; if (B.length === 1) for (let k = 0; k < A.length; k++) T.push(A[k], A[(k + 1) % A.length], B[0]); else if (A.length === B.length || A.length === 2 * B.length) bridge(A, B, T); else { let i = 0, k = 0; while (i < A.length || k < B.length) { if (k >= B.length || i < A.length && (i + 1) / A.length <= (k + 1) / B.length) { T.push(A[i], A[(i + 1) % A.length], B[k % B.length]); i++; } else { T.push(A[i % A.length], B[(k + 1) % B.length], B[k]); k++; } } } for (let q = 0; q < T.length; q += 3) IDX.bed.push(T[q], T[q + 2], T[q + 1]); }

// ---- shade and slopes, state by state
const n = count(), NR = [], AO = [], SU = []; const joinB = new Map(); for (let k = 0; k < M; k++) joinB.set(vid[restBorder[k]], border[k]);
{ let bad = 0; const badS = [0, 0, 0, 0, 0], where = {}, T = IDX.body.concat(IDX.bed); for (let s = 0; s < NS; s++) { for (let q = 0; q < T.length; q += 3) { const [a, b, c] = [T[q], T[q + 1], T[q + 2]].map(v => [V.p[s][3 * v], V.p[s][3 * v + 1]]); if (V.part[T[q]] !== 2 && (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) { bad++; badS[s]++; const w = V.part[T[q]] + (own.some ? '' : ''); where[w] = (where[w] || 0) + 1; } } } console.log(`${IDX.body.length / 3} triangles of the body, ${IDX.back.length / 3} of its back, ${nBed} of the cut tissue, ${IDX.bed.length / 3 - nBed} of the skin; ${n} points; turned over in some state: ${bad} (${badS}; ${JSON.stringify(where)})`); }
for (let s = 0; s <= NS; s++) {
  const last = s === NS, idx = last ? [...IDX.body, ...IDX.back] : [...IDX.body, ...IDX.bed], m = F.mesh(V.p[s], idx); m.patched = true;
  // one slope where the parts meet; the cut's sharp edge to the skin stays rounded
  const pair = (a, b) => { const v = F.norm([0, 1, 2].map(q => m.nrm[3 * a + q] + m.nrm[3 * b + q])); for (let q = 0; q < 3; q++) m.nrm[3 * a + q] = m.nrm[3 * b + q] = v[q]; };
  if (!last) { for (const [a, b] of joinB) pair(a, b); for (let k = 0; k < OUT2; k++) pair(own[rim[k]].v, skin[0][k]); } else for (let k = 0; k < M; k++) { const b = BD.findIndex((d, v) => d && V.part[v] === 3); pair(border[k], b + k); }
  F.light(m, { reach: last ? .3 : .30, rays: +process.env.RAYS || 64, sun: KEY, spread: 16, even: 1 }); NR.push(m.nrm); AO.push(m.ao); SU.push(m.sun);
}
// what the shader is told of each point of the body: how far out in the wall (0 inside .. 1 outside; the middle: 0), what of the middle, its clot, a free number
for (const [v] of body) { const b = BD[v], g = b.info[2]; const R = b.t >= 0 ? 1 + b.t : b.rho; V.sta[v] = [R / 2, b.clot, b.info[0][2], b.lob]; V.uv[2 * v] = .5 + .245 * R * Math.cos(b.a); V.uv[2 * v + 1] = .5 + .245 * R * Math.sin(b.a); }

// ---- the file: everything as small steps, so that it packs
const S16 = v => Math.max(-32767, Math.min(32767, Math.round(v / 2.2 * 32767))), pos = new Int16Array(3 * n * (NS + 1)), nr = new Int8Array(2 * n * (NS + 1)), sh = new Uint8Array(2 * n * (NS + 1)), prevP = new Int32Array(3 * n), prevN = new Int8Array(2 * n), prevS = new Uint8Array(2 * n);
for (let s = 0; s <= NS; s++) for (let q = 0; q < 3; q++) { let run = 0; for (let i = 0; i < n; i++) { const out0 = s === NS && V.part[i] !== 0 && V.part[i] !== 3, v = out0 ? prevP[3 * i + q] : S16(V.p[s][3 * i + q]), d = v - prevP[3 * i + q]; prevP[3 * i + q] = v; pos[(3 * s + q) * n + i] = (d - run) << 16 >> 16; run = d; if (q < 2) { const o = out0 ? null : F.oct([NR[s][3 * i], NR[s][3 * i + 1], NR[s][3 * i + 2]]), b = o ? Math.round(clamp(o[q] / 32767, -1, 1) * 127) : prevN[2 * i + q]; nr[(2 * s + q) * n + i] = b - prevN[2 * i + q]; prevN[2 * i + q] = b; const w = out0 ? prevS[2 * i + q] : Math.round(255 * clamp((q ? SU : AO)[s][i])); sh[(2 * s + q) * n + i] = w - prevS[2 * i + q]; prevS[2 * i + q] = w; } } }
const col = new Uint8Array(4 * n), sta = new Uint8Array(4 * n), uv = new Uint16Array(2 * n); for (let i = 0; i < n; i++) { const c = V.col[i]; for (let q = 0; q < 4; q++) { col[q * n + i] = Math.round(255 * clamp(q < 3 ? Math.sqrt(c[q]) : c[3])); sta[q * n + i] = Math.round(255 * clamp(V.sta[i][q])); } for (let q = 0; q < 2; q++) uv[q * n + i] = Math.round(65535 * clamp(V.uv[2 * i + q])) - (i ? Math.round(65535 * clamp(V.uv[2 * i - 2 + q])) : 0); }
const ix = L => { const a = new Uint16Array(L.length); let p = 0; L.forEach((v, i) => { a[i] = v - p; p = v; }); return a; };
const gold = { V, IDX, BD, body, at }, pics = { body: paintBody(gold), old: paintOld() }; pics.veins = gold.veins;
write('mark', { arrays: { pos, nr, sh, col, sta, uv, body: ix(IDX.body), bed: ix(IDX.bed), back: ix(IDX.back) }, images: pics, meta: { n, states: NS + 1, scale: 2.2, win: WIN, size: SIZE, box: BOX, obox: OBOX, at: AT, old: OLD.map(o => [+o.x.toFixed(4), +o.y.toFixed(4), +(base(o.x, o.y) + .01).toFixed(4), o.r, +o.phase.toFixed(4), o.kind]), z: +Z0.toFixed(4) } });
