// Vienna at evening (S2): the closed blocks with their courts, the landmarks, the bridges, the trees along the streets, the ground's two
// pictures and the street lamps. Metres about the spot: x east, y up, z south. The plan is the real one, simplified (city-plan.mjs;
// CC BY 4.0, src/notes/S2.md); houses, heights, colours, windows and lights are made by rule.
//   node tools/forms/run.mjs packages/dive3/src/models/city.mjs --src <the folder city-plan.mjs wrote city-c1.rgb and city-c2.rgb to>
import { lin, rng, clamp, mix, smooth, mix3, noise3, fbm, toLin, toSrgb } from '../../../../tools/forms/math.mjs';
import { bounds, mesh } from '../../../../tools/forms/mesh.mjs';
import { BUILT, LAND, ROADS, SPANS } from './city-plan-data.mjs';
import { MAPS } from './city-plan.mjs';
import { PL, inPark, parkEdge, RINGROAD, KAI, ours } from './city-place.mjs';
import { RIM as RIMS } from './city-rim.mjs';
import { Bag, block, rows, parcels, area, middle, inside, less, V, len, lerp, STONE, ROOF, LEAF, FLAT } from './city-kit.mjs';
import { MARKS, DANUBE, bridge, lay, church } from './city-marks.mjs';
import { Heights, shade, HALF } from './city-light.mjs';
import { waterside, toWater, span, canal } from './city-canal.mjs';
const { hypot, min, max, round, floor, PI, sin, cos, abs, sqrt } = Math;

const dec = q => { let x = 0, y = 0; return q.map(s => { const [a, b] = s.split(',').map(Number); x += a; y += b; return [x, y]; }); };
const lines = t => t.trim().split('\n').map(l => { const q = l.split(' '); return { h: q[0], P: dec(q.slice(1)) }; });
export const plan = () => ({ built: lines(BUILT).map((b, i) => ({ k: b.h[0], red: +b.h[1], light: +b.h[2], green: +b.h[3], P: b.P, seed: 7 * i + 11, at: middle(b.P) })), land: lines(LAND).map(b => ({ k: b.h, P: b.P })), roads: lines(ROADS).map(b => ({ c: +b.h, L: b.P })) });
// how near the seat ever comes to a place while the city is in sight (Z 4.1 to 1.5): the seat hangs 3.33 units south of the spot and 1.94 up
const nearest = (e, n) => { let d = 1e9; for (let Z = 4.1; Z > 1.5; Z -= .05) { const u = 10 ** Z / 2; d = min(d, hypot(e, n + 3.33 * u, 1.94 * u)); } return d; };
const OLD = [...RINGROAD, ...KAI.slice(1, -1)], off = (p, L) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)); d = min(d, hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y)); } return d; };
// how many plots a level of making, and how far out each kind of plot still stands up (metres from the spot; further out the picture of its roofs does)
export const FINE = [1650, 1050, 680, 420], REACH = { D: 5400, C: 4900, S: 5400, M: 4300, H: 4000, V: 2700 }, OUTER = 3300;
const CATH = MARKS[0].at;

// one plot: k its kind, fine its level (city-kit.mjs, block); no more than `corners` corners
function plot(b, fine, far = false, near = false) {
  const B = new Bag(), A = area(b.P), o = { old: b.old, near }, D = hypot(...b.at); let k = b.k;
  if (k === 'D' && A > 36000) k = 'M'; if ((k === 'M' || k === 'C') && A < (k === 'C' ? 16000 : 7000)) k = 'D';
  if (k === 'D' || k === 'C') { const lots = parcels(b.P, b.old ? 7000 : far ? 22000 : fine ? 9500 : 15000, b.old ? 7 : 11); if (lots.length === 1 && A > 16000) rows(B, b, { H: [19, 23], w: 17, gap: 46, most: far ? 3 : 10, l: [60, 110], rise: 8 }); else lots.forEach((P, i) => { if (area(P) < 260) return; const whole = far || fine === 0 && area(P) < 7000; if (fine < 2) P = less(P, whole ? 4 : 5); block(B, { ...b, P, far, seed: b.seed + 101 * i }, k === 'C' ? min(fine, 2) : fine, b.k === 'C' ? { ...o, deep: 17, base: 16, whole } : { ...o, whole }); }); }
  else if (k === 'M') rows(B, b, { H: [11, 18], gap: 36, most: far ? 1 : D > 2300 ? 2 : 7, l: far ? [70, 120] : [40, 78], w: far ? 16 : 12 });
  else if (k === 'S') rows(B, b, { H: [20, 46], gap: 58, w: 14, most: far ? 3 : 5, flat: true, l: [36, 80] });
  else if (k === 'H') rows(B, b, { H: [8, 13], gap: 58, w: 38, most: far ? 2 : 4, flat: true, l: [50, 110] });
  else rows(B, b, { H: [5.5, 8], gap: 34, w: far ? 12 : 10, l: far ? [16, 24] : [11, 15], most: far ? 2 : 7, rise: 4 });
  const c = hypot(b.at[0] - CATH[0], b.at[1] - CATH[1]); if (c < 300) for (let i = 0; i < B.k.length / 4; i++) if (B.k[4 * i] === ROOF) for (let q = 0; q < 3; q++) B.c[3 * i + q] *= mix(.66, 1, smooth(120, 300, c));   // (the cathedral stands over darker roofs)
  return B;
}
// the simple stand-in of a finely made plot takes that one's colours, face by face, so only the detail comes when they change places
function like(B, fine) {
  const faces = o => { const L = []; for (let i = 0; i < o.k.length / 4; i += o.k[4 * i + 2]) { const c = o.k[4 * i + 2], m = [0, 0, 0]; for (let k = 0; k < c; k++) for (let q = 0; q < 3; q++) m[q] += o.p[3 * (i + k) + q] / c; L.push({ i, c, m, kind: o.k[4 * i], n: o.n.slice(3 * i, 3 * i + 3), col: o.c.slice(3 * i, 3 * i + 3) }); } return L; }, F = faces(fine);
  for (const f of faces(B)) { let s = 0; const c = [0, 0, 0], reach = f.kind === FLAT ? 30 : 17; for (const g of F) { if (g.kind !== f.kind || g.n[0] * f.n[0] + g.n[1] * f.n[1] + g.n[2] * f.n[2] < .6) continue; const w = max(0, 1 - hypot(g.m[0] - f.m[0], g.m[2] - f.m[2]) / reach); s += w; for (let q = 0; q < 3; q++) c[q] += w * g.col[q]; } if (s > 0) for (let k = 0; k < f.c; k++) for (let q = 0; q < 3; q++) B.c[3 * (f.i + k) + q] = c[q] / s; }
  return B;
}
export function houses(P) {
  const out = [], flat = [], count = {}; const marks = MARKS.map(m => [m.at, m.r + 8]);
  for (const b of P.built) {
    const [e, n] = b.at, d = nearest(e, n), D = hypot(e, n), A = area(b.P); b.old = inside(OLD, b.at);
    if (marks.some(([p, r]) => hypot(p[0] - e, p[1] - n) < r * .72 || b.P.some(q => hypot(p[0] - q[0], p[1] - q[1]) < r * .55))) { count.kept = (count.kept || 0) + 1; continue; }
    const fine = d > FINE[0] ? 0 : d > FINE[1] ? 1 : d > FINE[2] ? 2 : d > FINE[3] ? 3 : 4, far = D > OUTER, up = REACH[b.k] - D;
    if (up < 0 || A < 300 || fine === 0 && A < (far ? 7750 : 2900)) { if (A > 200) flat.push(plot(b, 1, true)); continue; }
    const B = plot(b, fine, far), low = smooth(0, 700, up); if (!B.tris) continue; if (low < 1) for (let i = 1; i < B.p.length; i += 3) B.p[i] *= max(.08, low);
    count[b.k + fine] = (count[b.k + fine] || 0) + B.tris; out.push({ at: b.at, B, b, fine, far });
  }
  return { out, flat, count };
}
// a bridge over the canal by the park: from one bank's street to the other's (city-canal.mjs)
const across = ([a, b], w) => { const l = len(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], g = 21; return bridge(new Bag(), [a[0] - u[0] * g, a[1] - u[1] * g], [b[0] + u[0] * g, b[1] + u[1] * g], { w, h: 7.6, end: 4.4, arches: 0, piers: 2, thick: 2.2 }); };
// the landmarks and the bridges, one bag each
export function marks(P, land) {
  const L = [], put = (at, B, name) => L.push({ at, B, name }); for (const m of MARKS) { const o = new Bag(); lay(o, m.make(), m.at, m.brg + (m.turn ? 180 : 0), 0, m.size || 1); put(m.at, o, m.name); }
  for (const d of DANUBE) put(lerp(d.a, d.b, .5), bridge(new Bag(), d.a, d.b, { h: 15, end: 7, piers: 7, thick: 3.5, ...d }), 'bridge');
  for (const [a, b, c, d, w, k] of SPANS) { const p = [a, b], q = [c, d], m = lerp(p, q, .5), l = len(p, q); if (hypot(...m) > 5200 || inPark(...m, -10) || l > 160 || DANUBE.some(o => off(m, [o.a, o.b]) < 220)) continue; const u = [(c - a) / l, (d - b) / l], g = 13, on = hypot(...m) < 2100 && toWater(land, ...m).d < 0 ? span(land, m, u) : null; if (on) { put(m, across(on, k < 6 ? 25 : 15), 'canal bridge'); continue; } put(m, bridge(new Bag(), [a - u[0] * g, b - u[1] * g], [c + u[0] * g, d + u[1] * g], { w: k < 6 ? 25 : 15, h: 8, end: 3.5, arches: k < 6 && l > 34 ? (l > 70 ? 3 : 2) : 0, piers: l > 50 ? 1 : 0, thick: 3 }), 'canal bridge'); }
  { const m = [-293, -526], c = canal(land), v = c[toWater(land, ...m).k].v, on = span(land, m, v); if (on) put(m, across(on, 17), 'canal bridge'); }   // (where the avenue of the park comes to the water)
  // a parish church on some of the plots kept for schools, museums, churches
  const r = rng(5), had = MARKS.map(m => m.at); for (const b of P.built) { const [e, n] = b.at, D = hypot(e, n); if (b.k !== 'C' || D > 4600 || area(b.P) > 9000 || area(b.P) < 900 || had.some(h => hypot(h[0] - e, h[1] - n) < 980)) continue; had.push(b.at); b.gone = true; const c = new Bag(); lay(c, church(b.seed), b.at, 250 + 60 * r()); put(b.at, c, 'church'); }
  return L;
}
// a row of trees along a line as one lumpy ridge of crowns: a low edge, the tops, a low edge; where a road crosses (free says no) it breaks off
function hedge(B, L, o, { w = 5, h = 14, step = 11, c = GREEN, free, r }) {
  let was = null; const add = (e, n, y, N, s) => { B.p.push(e, y, -n); B.n.push(...N); B.c.push(...c.map(x => x * s)); B.uv.push(clamp((e / 256) % 1 + (e < 0 ? 1 : 0)), clamp((n / 256) % 1 + (n < 0 ? 1 : 0))); B.k.push(LEAF, 0, 0, 0); B.r.push(.9); }; let k = 0;
  walk(L, step, (p, v) => { const j = 1.6 * (r() - .5), q = [p[0] + v[0] * (o + j), p[1] + v[1] * (o + j)]; if (!free(...q)) { was = null; return; } const f = k++ % 2 ? .72 : 1, W = w * (.8 + .35 * r()) * f, y = h * (.85 + .3 * r()) * f, g = .8 + .45 * r(), b = B.p.length / 3;
    add(q[0] - v[0] * W, q[1] - v[1] * W, y * .3, [-v[0] * .9, .4, v[1] * .9], .5 * g); add(q[0], q[1], y, [0, 1, 0], 1.1 * g); add(q[0] + v[0] * W, q[1] + v[1] * W, y * .3, [v[0] * .9, .4, -v[1] * .9], .5 * g);
    if (was !== null) for (const s of [0, 1]) B.i.push(was + s, was + s + 1, b + s + 1, was + s, b + s + 1, b + s); was = b; });
}

// ---- the whole, once: what stands, its light, the ground's pictures ----
const LAMPS = 9000, RIM = 8000;
// plots gathered into as few pieces as the frustum can still leave out usefully: split at the middle of the longer side until none has over `most` triangles
function pieces(L, most) { const n = L.reduce((s, o) => s + o.B.tris, 0); if (n <= most || L.length < 2) return [L]; const x = L.map(o => o.at[0]), y = L.map(o => o.at[1]), k = max(...x) - min(...x) > max(...y) - min(...y) ? 0 : 1, S = L.slice().sort((a, b) => a.at[k] - b.at[k]); let s = 0, i = 0; while (s < n / 2) s += S[i++].B.tris; return [...pieces(S.slice(0, i), most), ...pieces(S.slice(i), most)]; }
const join = L => { const B = new Bag(); B.ao = []; B.sun = []; for (const { B: o } of L) { const b = B.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r', 'ao', 'sun']) for (const v of o[k]) B[k].push(v); for (const i of o.i) B.i.push(b + i); } return B; };
// (every number to the step the eye can tell, so the file packs well: places to `at` metres, shade to 20 steps, the sun's tangent to 64;
// patched: the faces stay in the order they were made. fans: the index is left out, a third of the file: every face is a fan of its
// own corners, how many says kind.z, and sets/city.js lays the index again when it is loaded)
const made = (B, at = .25, fans = false) => { const q = (v, s) => round(v / s) * s, m = mesh(B.p.map((v, i) => q(v, i % 3 === 1 ? .25 : at)), B.i, { nrm: B.n.map(v => q(v, 1 / 50)), col: B.c.map(c => q(sqrt(clamp(c)), 1 / 64) ** 2), uv: B.uv.map((v, i) => (B.k[4 * (i >> 1)] === ROOF || B.k[4 * (i >> 1)] === LEAF ? 0 : q(v * (i % 2 ? 256 : 512), .5) / (i % 2 ? 256 : 512))), kind: B.k.map((v, i) => (i % 4 === 1 ? 17 * round(15 * v) : v)), rough: B.r, ao: B.ao.map(v => q(v, 1 / 20)), sun: B.sun.map(v => q(v, 1 / 64)) }); m.patched = true; if (fans) { m.idx = Uint32Array.of(0, 1, 2); for (const v of whole(m, at)) add1(m, v); } return m; };
const add1 = (m, v) => { const n = m.pos.length / 3; for (const k in m) if (ArrayBuffer.isView(m[k]) && k !== 'idx') { const w = m[k].length / n, o = new m[k].constructor(w * (n + 1)); o.set(m[k]); for (let i = 0; i < w; i++) o[w * n + i] = k === 'pos' ? v[i] : m[k][i]; m[k] = o; } };
// two corners no face has, that stretch the box to a size on which the steps fall on whole numbers of the file's 16 bits: half the weight of the places
const whole = (m, at) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; m.pos.forEach((v, i) => { lo[i % 3] = min(lo[i % 3], v); hi[i % 3] = max(hi[i % 3], v); }); const q = [at, .25, at], a = lo.map((v, k) => floor(v / q[k]) * q[k]); return [a, a.map((v, k) => v + 65535 * q[k] / 2 ** floor(Math.log2(65535 * q[k] / (hi[k] - v))))]; };
const fanned = m => { let t = 0; for (let i = 0; i < m.pos.length / 3 - 2; i += m.kind[4 * i + 2]) t += m.kind[4 * i + 2] - 2; return t; };
// a photograph out of the plan's folder, linear, read at metres
const photo = (F, name) => { const [half, k] = MAPS[name], d = F.src(`city-${name.toLowerCase()}.rgb`), T = Float32Array.from({ length: 256 }, (_, i) => toLin(i / 255)); return (e, n) => { const x = clamp((e + half) / (2 * half) * k - .5, 0, k - 1.01), y = clamp((half - n) / (2 * half) * k - .5, 0, k - 1.01), i = x | 0, j = y | 0, u = x - i, v = y - j, o = 3 * (j * k + i), q = o + 3 * k; return [0, 1, 2].map(c => (T[d[o + c]] * (1 - u) + T[d[o + 3 + c]] * u) * (1 - v) + (T[d[q + c]] * (1 - u) + T[d[q + 3 + c]] * u) * v); }; };
// which kind of land lies where, on a grid of 2.5 m: the letters of LAND, B under a block, 0 elsewhere
const MASK = 2.5, MN = round(2 * HALF / MASK);
export function landmask(P) { const M = new Uint8Array(MN * MN), fill = (Q, c) => { const ys = Q.map(p => (p[1] + HALF) / MASK), y0 = max(0, floor(min(...ys))), y1 = min(MN - 1, floor(max(...ys))); for (let y = y0; y <= y1; y++) { const t = y + .5, X = []; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((ys[i] > t) !== (ys[j] > t)) X.push((Q[i][0] + (t - ys[i]) / (ys[j] - ys[i]) * (Q[j][0] - Q[i][0]) + HALF) / MASK); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = max(0, Math.ceil(X[i] - .5)); x <= min(MN - 1, X[i + 1] - .5); x++) M[y * MN + x] = c; } }; for (const l of P.land) fill(l.P, l.k.charCodeAt(0)); for (const b of P.built) if ('DCM'.includes(b.k)) fill(b.P, 66); 
  // (round the park, land the plan has no word for, off every house and road: green with trees, g)
  const Q = 720, o = round(HALF / MASK) - Q, K = 2 * Q, I = new Int32Array((K + 1) * (K + 1)), busy = new Uint8Array(K * K); for (const R of P.roads) walk(R.L, 2, p => { const x = floor((p[0] + HALF) / MASK) - o, y = floor((p[1] + HALF) / MASK) - o; if (x >= 0 && y >= 0 && x < K && y < K) busy[y * K + x] = 1; }); for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const m = M[(y + o) * MN + x + o]; I[(y + 1) * (K + 1) + x + 1] = I[y * (K + 1) + x + 1] + I[(y + 1) * (K + 1) + x] - I[y * (K + 1) + x] + (m === 66 || m === 119 || m === 114 || busy[y * K + x] ? 1 : 0); }
  const w = 5; for (let y = w; y < K - w; y++) for (let x = w; x < K - w; x++) { const k = (y + o) * MN + x + o; if (M[k] || hypot(x - Q, y - Q) > Q - 8) continue; if (I[(y + w + 1) * (K + 1) + x + w + 1] - I[(y - w) * (K + 1) + x + w + 1] - I[(y + w + 1) * (K + 1) + x - w] + I[(y - w) * (K + 1) + x - w] === 0) M[k] = 103; }
  return (e, n) => { const i = floor((e + HALF) / MASK), j = floor((n + HALF) / MASK); return i < 0 || j < 0 || i >= MN || j >= MN ? '' : String.fromCharCode(M[j * MN + i]); }; }
const walk = (L, step, f, o = 0) => { let s = o; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = len(a, b), v = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (; s < l; s += step) f(lerp(a, b, s / l), v); s -= l; } };

// the banks of the canal, every 45 m: along the story's own middle line, the water of the plan that lies nearest to it
function banks(land) {
  const out = [[], []]; walk(CANAL, 45, (p, v) => { let best = null, from = null; for (let d = -280; d <= 280; d += 1.5) { const w = land(p[0] + v[0] * d, p[1] + v[1] * d) === 'w'; if (w && from === null) from = d; if (!w && from !== null) { if (d - from > 26 && d - from < 95 && (!best || abs(from + d) < abs(best[0] + best[1]))) best = [from, d]; from = null; } } [0, 1].forEach(k => { if (!best) { out[k].push(null); return; } const s = k ? 1 : -1; out[k].push([p[0] + v[0] * best[k], p[1] + v[1] * best[k], v[0] * s, v[1] * s]); }); }); return out;
}
// the canal's stone quays: a wall, its broad top with the light of the lamps on it, a slope down to the street behind
function quays(B, land) {
  const c = lin('#b3a58e'), top = lin('#a59a88'); banks(land).forEach((L, k) => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (!a || !b || len(a, b) > 90 || toWater(land, a[0], a[1]).d < 160) continue; const at = (q, o, y) => V([q[0] + q[2] * o, q[1] + q[3] * o], y), F = (o0, y0, o1, y1, col, lit) => { const P = [at(a, o0, y0), at(b, o0, y0), at(b, o1, y1), at(a, o1, y1)]; B.face(k ? P.reverse() : P, col, STONE, { lit }); }; F(0, -1, .4, 5.4, c, .12); F(.4, 5.4, 7, 5.4, top, .25); F(7, 5.4, 11, .6, c, 0); } });
}
// the ring road and the quay as bands that lie a little over the ground: the brightest roads of the town
function ringband(B) {
  const top = lin('#c6b79c'), side = lin('#a3988a'), all = [...RINGROAD, ...KAI.slice(1)], N = all.map((p, i) => { const a = all[max(0, i - 1)], b = all[min(all.length - 1, i + 1)], l = len(a, b); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (let i = 1; i < all.length; i++) { const quay = i >= RINGROAD.length, at = (j, o) => V([all[j][0] + N[j][0] * o, all[j][1] + N[j][1] * o], 1.3); for (const [a, b, c, l] of quay ? [[-9, 9, top, .20]] : [[-9.5, 9.5, top, .26], [-29, -23, side, .10], [23, 29, side, .10]]) B.face([at(i - 1, b), at(i - 1, a), at(i, a), at(i, b)], c, STONE, { lit: l }); }
}

export function everything(F) {
  const P = plan(), M = marks(P, landmask(P)), r = rng(77); P.built = P.built.filter(b => !b.gone); const land = landmask(P), { out, flat, count } = houses(P), pic = photo(F, 'C2'), wide = photo(F, 'C1'), at = (e, n) => (max(abs(e), abs(n)) < MAPS.C2[0] - 8 ? pic(e, n) : wide(e, n)), coarse = [];
  for (const o of out) if (o.fine > 1) coarse.push({ at: o.at, B: 'DC'.includes(o.b.k) ? like(plot(o.b, 1, false, true), o.B) : o.B });
  // the trees: a row on each side all along the ring and the quay, rows along the wide streets that have green; the woods as closed crowns
  const T = new Bag(), noise = (e, n) => fbm(NOISE, e / 60, n / 60, 3, 3), clear = (e, n) => !M.some(m => m.name !== 'bridge' && hypot(m.at[0] - e, m.at[1] - n) < 45), roads = new Set(); for (const R of P.roads) walk(R.L, 5, q => roads.add(floor(q[0] / 14) * 4096 + floor(q[1] / 14)));
  const open = (e, n) => !'wBf'.includes(land(e, n) || '-') && !inPark(e, n, 0) && clear(e, n);
  for (const s of [-1, 1]) hedge(T, RINGROAD, 15.5 * s, { w: 6.5, h: 16, step: 18, free: open, r }); hedge(T, KAI, 15, { w: 6, h: 13, step: 17, free: open, r });
  for (const R of P.roads) if (R.c < 4 && R.L.some(p => hypot(...p) < 2900)) for (const s of [-1, 1]) hedge(T, R.L.filter(p => hypot(...p) < 3300), 12 * s, { w: 5.5, h: 13, step: 26, free: (e, n) => 'ap'.includes(land(e, n) || '-') && open(e, n) && off([e, n], OLD) > 40, r });
  const wood = canopy(P, land, at, r), Q = new Bag(); quays(Q, land); ringband(Q); const W = new Bag(); waterside(W, land, (e, n) => !'B'.includes(land(e, n) || '-'));
  // the light: from every face that stands, on one grid (the plots that only lie in the picture too)
  const H = new Heights(); for (const o of [...out, ...M]) H.add(o.B); for (const B of flat) H.add(B); H.add(T); H.add(wood); H.add(Q); H.add(W); for (const o of [...out, ...coarse, ...M]) if (!o.B.ao) shade(o.B, H); shade(T, H, { floorAo: .5 }); shade(wood, H, { floorAo: .55 }); shade(Q, H, { floorAo: .5 }); shade(W, H, { floorAo: .55 });
  for (const m of M) if (!/bridge|church/.test(m.name) || m.name === 'domed church') { const spire = m.name === 'cathedral'; for (let i = 0; i < m.B.k.length; i += 4) if (m.B.k[i] === STONE || m.B.k[i] === 0) m.B.k[i + 1] = spire ? .34 * smooth(60, 18, m.B.p[3 * (i >> 2) + 1]) + .03 : max(m.B.k[i + 1], .4); }
  const meshes = {}, put = (n, L, at, fans) => { if (L.length) meshes[n] = made(join(L), at, fans); };
  pieces(out.filter(o => o.fine > 1), 18000).forEach((L, i) => put('city.near' + i, L, .25, true)); { const L = out.filter(o => o.fine < 2 && !o.far).sort((a, b) => hypot(...a.at) - hypot(...b.at)), n = L.reduce((s, o) => s + o.B.tris, 0); let k = 0; const Q = [[], []]; for (const o of L) { Q[k > n / 2 ? 1 : 0].push(o); k += o.B.tris; } Q.forEach((L, i) => put('city.mid' + i, L, 1, true)); }   // (two halves, the nearer and the further one: the further leaves first)
  put('city.outer', out.filter(o => o.far), 1, true); put('city.coarse', coarse, 1, true); put('city.marks', [...M, { B: Q }, { B: W }, { B: wood }, { B: T }], .25);
  if (process.env.CITY_SAY) console.log(JSON.stringify(count), 'trees', T.tris, 'wood', wood.tris, 'quays', Q.tris, 'canal', W.tris, '|', Object.entries(meshes).map(([k, m]) => k + ' ' + (m.idx.length > 3 ? m.idx.length / 3 : fanned(m))).join(', ')); Object.assign(meshes, grounds()); meshes['city.lamps'] = lamps(P, land, H, M);
  return { P, M, H, land, at, meshes, noise, tops: [...out.map(o => o.B), ...flat, wood, T] };
}
const NOISE = noise3(41), GREEN = [.040, .074, .034], BAL = [1.07, .98, 1.0], C2 = [-650, -350, 2400];   // (C2: the middle of the near picture and its half)
// how much of a place is covered by crowns: the land's own word for it, and where the picture shows dark green
export const CANAL = PL.canal.points.filter(p => hypot(...p) < 6200).map(p => ours(...p));
// (the Prater goes on past the park's edge in the south-east: its wood is one there, without the glades of the photograph between the two sets)
const beyond = (e, n) => { const b = (Math.atan2(e, n) * 180 / PI + 360) % 360, D = hypot(e, n); return b > 86 && b < 138 && D < parkEdge(e, n) + 420 && off([e, n], CANAL) > 150; };
function crowned(land, at) { const M = new Map(), [L, R] = banks(land), BEND = [[500, -1140], [620, -1105], [760, -1120], [850, -1140], [930, -1230], [1000, -1350], [1080, -1500]], edge = [...L, ...R].filter(Boolean);   // (BEND: the canal where the banks are not found, below the park)
  return (e, n) => { const i = round(e / 12), j = round(n / 12), k = (i + 2048) * 4096 + j; let v = M.get(k); if (v !== undefined) return v; e = i * 12; n = j * 12; const l = land(e, n); v = 0; if (l === 'f' || beyond(e, n) && !'wr'.includes(l || '-')) v = 1; else if (l === 'g') v = NOISE(e / 90, n / 90, 31) > -.28 ? 1 : 0; else if ('pa'.includes(l || '-')) { const c = at(e, n).map((x, q) => x * BAL[q]); v = c[1] > c[0] * 1.08 && c[1] < .12 || l === 'p' && NOISE(e / 170, n / 170, 33) > -.02 ? 1 : .05; } else if (l === 'w' && hypot(e, n) > 1000 && !edge.some(b => hypot(b[0] - e, b[1] - n) < 95) && off([e, n], BEND) > 95) { let k = 0; for (let a = 0; a < 8; a++) if ('fg'.includes(land(e + 75 * cos(a * PI / 4), n + 75 * sin(a * PI / 4)) || '-')) k++; if (k > 2) v = 1; }   // (a narrow water in the wood is under its crowns)
    M.set(k, v); return v; }; }
// woods and parks from above, as one closed cloth over the crowns: lumps at every corner of a loose grid, its edge cut where the trees end and
// rounded down to the ground. The grid is 42 m near the park, 100 m further out; beyond 4.3 km the land's own picture has the woods
function canopy(P, land, at, r) {
  const B = new Bag(), AV = PL.avenue.points, tree = crowned(land, at), wrap = x => ((x / 256) % 1 + 1) % 1; let soft;
  for (const [S, from, to] of [[42, 0, 1400], [100, 1400, 4300]]) {
    const K = Math.ceil(to / S), nodes = new Map(), key = (i, j) => (i + 512) * 1024 + j + 512, w = S * .24;
    const node = (i, j) => { const k = key(i, j); let q = nodes.get(k); if (q) return q; const e = i * S + w * NOISE(i * .7, j * .7, 1), n = j * S + w * NOISE(i * .7, j * .7, 5), D = hypot(e, n), g = S * .3; let v = 0; if (D < to + 2 * S && (S < 200 || land(e, n) === 'f')) for (const [x, y] of [[0, 0], [g, g * .4], [-g * .4, g], [-g, -g * .4], [g * .4, -g]]) v += .2 * tree(e + x, n + y); if (inPark(e, n, S * .25 + 130) || off([e, n], AV) < 22 || off([e, n], OLD) < 26 || D < 2000 && toWater(land, e, n).d < 46) v = 0; if (S < 60 && v > .5) { let k = 0; for (let i = 0; i < 8; i++) if (tree(e + 58 * cos(i * PI / 4), n + 58 * sin(i * PI / 4)) > .5) k++; if (k < 5) v = 0; } if (S < 200 && D > 4000) v *= smooth(4400, 4000, D); const c = 13 + 5 * NOISE(e / 70, n / 70, 8) + 5 * NOISE(e / 23, n / 23, 2) + (S > 200 ? 6 : 0);
      q = { e, n, v: v + .04 * NOISE(e / 19, n / 19, 6), y: c, id: -1, g: .78 + .5 * r() }; nodes.set(k, q); return q; };
    const put = (e, n, y, N, c, s) => { const l = hypot(...N) || 1; B.p.push(e, y, -n); B.n.push(N[0] / l, N[1] / l, N[2] / l); B.c.push(...c.map(x => x * s)); B.uv.push(wrap(e), wrap(n)); B.k.push(LEAF, 0, 0, 0); B.r.push(.9); return B.p.length / 3 - 1; };
    const tone = (e, n) => { const f = land(e, n) === 'f', t = .5 + .5 * NOISE(e / 160, n / 160, 12); return mix3(f ? [.032, .056, .028] : [.042, .078, .034], [.066, .084, .036], .55 * t); };
    const top = (i, j) => { const q = node(i, j); if (q.id < 0) { const h = (a, b) => { const o = node(a, b); return o.v > .5 ? o.y : 2; }; q.id = put(q.e, q.n, q.y, [h(i - 1, j) - h(i + 1, j), 1.1 * S * .8, h(i, j + 1) - h(i, j - 1)], tone(q.e, q.n), q.g); } return q.id; };
    // (where the edge of the trees cuts a line of the grid: a shoulder of the crowns there, and its foot on the ground)
    const cut = new Map(), edge = (a, b) => { const [p, q] = [node(...a), node(...b)], k = a.join() < b.join() ? a + '|' + b : b + '|' + a; let o = cut.get(k); if (o) return o; const t = clamp((p.v - .5) / (p.v - q.v), .15, .85), u = p.v > .5 ? 1 : -1, e = mix(p.e, q.e, t), n = mix(p.n, q.n, t), x = (q.e - p.e) * u, z = (q.n - p.n) * u, l = hypot(x, z), y = 8 + 3 * r(), c = tone(e, n), s = .8 + .4 * r(); o = [put(e, n, y, [x / l, .75, -z / l], c, s), put(e + x / l * 3.5, n + z / l * 3.5, -1, [x / l, .3, -z / l], c, .34 * s)]; cut.set(k, o); return o; };
    for (let i = -K; i < K; i++) for (let j = -K; j < K; j++) { const D = hypot(i + .5, j + .5) * S; if (D > to || D < from - S * .8) continue; const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], on = C.map(c => node(...c).v > .5); if (!on.some(Boolean)) continue; const R = []; let rim = [];
      for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; if (on[k]) R.push(top(...C[k])); if (on[k] !== on[m]) { const o = edge(C[k], C[m]); R.push(o[0]); rim.push([on[k], o]); } }
      if (rim.length === 4) { for (let k = 0; k < 4; k++) if (on[k]) { const a = edge(C[k], C[(k + 1) % 4]), b = edge(C[(k + 3) % 4], C[k]); B.i.push(top(...C[k]), a[0], b[0], a[0], a[1], b[1], a[0], b[1], b[0]); } continue; }   // (two corners across from each other: two points, no bridge between them)
      if (on.every(Boolean) && (i + j) % 2) R.push(R.shift()); for (let k = 1; k + 1 < R.length; k++) B.i.push(R[0], R[k], R[k + 1]);
      for (let k = 0; k < rim.length; k++) { const a = rim[k], b = rim[(k + 1) % rim.length]; if (!a[0] || rim.length < 2) continue; B.i.push(a[1][0], a[1][1], b[1][1], a[1][0], b[1][1], b[1][0]); } }
  }
  return B;
}
// (INTO: and into the park a way, more and more air: no line where the two grounds meet. [metres inside the edge, how much air])
const INTO = [[120, 1], [80, .7], [40, .35]];
// the ground: from the park's edge to the near picture's square, and from there to a circle of 8 km; the middle, for as long as the park is not there
function grounds() {
  const K = 96, half = C2[2] - 6, dir = i => { const a = 2 * PI * i / K; return [sin(a), cos(a)]; }, sq = i => { const [x, y] = dir(i); return min(x > 0 ? (C2[0] + half) / x : x < 0 ? (C2[0] - half) / x : 1e9, y > 0 ? (C2[1] + half) / y : y < 0 ? (C2[1] - half) / y : 1e9); };
  const make = (rows, [ce, cn, H], core, air = []) => { const p = [], uv = [], id = []; const v = (e, n) => { p.push(e, 0, -n); uv.push(clamp((e - ce + H) / (2 * H)), clamp((H - n + cn) / (2 * H))); }; for (const f of rows) for (let i = 0; i < K; i++) { const d = dir(i), q = f(i); v(d[0] * q, d[1] * q); } if (core) { v(0, 0); const m = p.length / 3 - 1; for (let i = 0; i < K; i++) id.push(m, (i + 1) % K, i); } for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < K; i++) { const a = j * K + i, b = j * K + (i + 1) % K, x = a + K, y = b + K; id.push(a, b, y, a, y, x); } const m = p.length / 3, up = Array.from({ length: 3 * m }, (_, i) => (i % 3 === 1 ? 1 : 0)); const o = mesh(p, id, { nrm: up, col: up.map((_, i) => { const k = 3 * floor(i / 3); return core ? 0 : smooth(5400, 7700, hypot(p[k], p[k + 2])); }), uv, kind: Array.from({ length: 4 * m }, (_, i) => (i % 4 === 1 ? round(255 * (air[floor((i >> 2) / K)] || 0)) : 0)), ao: new Array(m).fill(1), sun: new Array(m).fill(.27) }); o.patched = true; return o; };
  const e = i => parkEdge(...dir(i).map(v => v * 700)); return { 'city.core': make([e], C2, true), 'city.ground': make([...INTO.map(q => i => e(i) - q[0]), e, i => mix(e(i), sq(i), .12), i => mix(e(i), sq(i), .3), i => mix(e(i), sq(i), .6), sq], C2, false, INTO.map(q => q[1])), 'city.land': make([sq, ...[.1, .25, .42, .6, .8, 1].map(t => i => mix(sq(i), RIM, t))], [0, 0, MAPS.C1[0]], false) };
}
// the street lamps: along the roads, bright and close on the ring, the quay and the bridges, fewer and smaller on the lesser ones, a cluster
// where wide roads meet and round the cathedral; none in the park or the woods, few outside the town
function lamps(P, land, H, M) {
  const p = [], c = [], w = [], r = rng(9), warm = lin('#ffc98f'), old = lin('#ffa552'), put = (e, n, y, s, k) => { p.push(e, y, -n); c.push(...mix3(warm, old, k)); w.push(s); }, G = [], jit = () => .6 + .6 * r();
  const side = (L, step, o, s, y, k, D) => { for (const z of [-1, 1]) walk(L, step, (q, v) => { const t = step * .7 * (r() - .5), e = q[0] + v[0] * o * z - v[1] * t, n = q[1] + v[1] * o * z + v[0] * t; if (inPark(e, n, 10) || H.at(e, n) > y - 1) return; const d = hypot(e, n), a = D === undefined ? d : D; if (d > 6400 || r() < smooth(4300, 6400, d)) return; G.push([e, n, y, s * jit(), k * r(), a]); }, z > 0 ? 0 : step / 2); };
  side(RINGROAD, 26, 10.5, 1.4, 9, .2, 0); side(KAI, 28, 10, 1.3, 9, .25, 0); for (const d of DANUBE) side([d.a, d.b], 44, 12, .95, 20, .2, 0);
  for (const R of P.roads) { const wide = R.c < 4; side(R.L, wide ? 44 : 58, wide ? 9 : 6, wide ? .72 : .5, 7.5, wide ? .5 : 1); }
  const ends = new Map(); for (const R of P.roads) if (R.c < 4) for (const q of [R.L[0], R.L[R.L.length - 1]]) { const k = round(q[0] / 40) * 1000 + round(q[1] / 40); ends.set(k, [...(ends.get(k) || []), q]); } for (const l of ends.values()) if (l.length > 2 && hypot(...l[0]) < 4200) for (let i = 0; i < 5; i++) { const a = 2 * PI * (i + r()) / 5, q = [l[0][0] + 19 * cos(a), l[0][1] + 19 * sin(a)]; if (H.at(...q) < 5 && !inPark(...q, 10)) G.push([...q, 9, 1.15 * jit(), .2, 0]); }
  for (let i = 0; i < 22; i++) { const a = 2 * PI * (i + .5 * r()) / 22; G.push([CATH[0] + 72 * cos(a), CATH[1] + 72 * sin(a), 6, .8 * jit(), .3, 0]); }
  // (the lights in the walls of what stands out)
  for (const m of M) if (/hall|spires|domed|museum|palace/.test(m.name)) { const X = m.B.p; for (let i = 0; i < 9; i++) { const j = 3 * floor(r() * X.length / 3); if (X[j + 1] < 40) G.push([X[j], -X[j + 2], X[j + 1] + 2, .7, .3, 0]); } }
  // (the lesser streets between the blocks: a lamp here and there, so the dark is never a hole)
  for (const b of P.built) if ('DC'.includes(b.k) && hypot(...b.at) < 4200) b.P.forEach((a, i) => { const q = b.P[(i + 1) % b.P.length], l = len(a, q); if (l > 34 && r() < .62) { const t = .15 + .7 * r(), m = lerp(a, q, t), v = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l], e = m[0] + v[0] * 6, n = m[1] + v[1] * 6; if (!inPark(e, n, 10)) G.push([e, n, 6.5, .46 * jit(), .3 + .7 * r(), 900 + hypot(e, n)]); } });
  G.sort((a, b) => a[5] - b[5]); for (const g of G.slice(0, LAMPS)) put(...g); const n = w.length, m = mesh(p, Array.from({ length: 3 * n }, (_, i) => floor(i / 3)), { nrm: Array.from({ length: 3 * n }, (_, i) => (i % 3 === 1 ? 1 : 0)), col: c, rough: w.map(v => min(1, v / 1.5)), kind: Array.from({ length: 4 * n }, (_, i) => (i % 4 === 3 ? 90 : 0)), ao: new Array(n).fill(1), sun: new Array(n).fill(1) }); m.idx = Uint32Array.of(0, 1, 2); m.patched = true; return m;
}
// ---- the ground's pictures ----
// Painted, not photographed: the land in the flat tone of what it is (the aerial photograph gives it its unevenness, and beyond the town its
// fields), the roads, and on top every roof there is, seen from above in the evening light, those too that have no body. Alpha: 0 to .08 water (0 its
// middle), from .14 the tangent of the horizon towards the sun
const TONE = { wood: '#39442a', '': '#857e6c', B: '#6f695e', f: '#3d4b33', p: '#586845', g: '#4d5f3f', m: '#807f5a', a: '#636d4c', s: '#6d7652', r: '#6b665a' };
const greens = c => [.026 + .66 * c[0], .040 + .72 * c[1], .020 + .60 * c[2]], RIMC = RIMS.map(l => Array.from({ length: 256 }, (_, i) => [0, 2, 4].map(q => toLin(parseInt(l.slice(6 * i + q, 6 * i + q + 2), 16) / 255))));
const rimAt = (e, n) => { const y = clamp(Math.log(max(1, hypot(e, n)) / 4800) / Math.log(9000 / 4800)) * 12.999, x = ((Math.atan2(e, n) / (2 * PI)) % 1 + 1) % 1 * 256, i = floor(x) % 256, k = (i + 1) % 256, j = floor(y), u = x - floor(x), v = y - j; return [0, 1, 2].map(c => mix(mix(RIMC[j][i][c], RIMC[j][k][c], u), mix(RIMC[j + 1][i][c], RIMC[j + 1][k][c], u), v)); };
function picture(S, [ce, cn, half], k, up) {
  const open = (e, n) => { for (const q of [24, 48]) for (let i = 0; i < 8; i++) if (S.land(e + q * cos(i * PI / 4), n + q * sin(i * PI / 4)) === 'B') return 0; return 1; };
  const N = k * up, cell = 2 * half / N, col = new Float32Array(3 * N * N), top = new Float32Array(N * N), tone = Object.fromEntries(Object.entries(TONE).map(([q, h]) => [q, lin(h)])), X = e => (e - ce + half) / cell, Y = n => (half - n + cn) / cell;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const e = ce - half + (x + .5) * cell, n = cn + half - (y + .5) * cell, l = S.land(e, n), D = hypot(e, n), o = 3 * (y * N + x); let c;
    if (l === 'w') c = tone[''].map(v => v * .95); else if (D < 1100 && inPark(e, n, -140)) { const k = smooth(150, 185, D + 26 * NOISE(e / 60, n / 60, 21)); c = mix3(tone.p, tone.wood, k).map(v => v * (.8 + .5 * NOISE(e / 19, n / 19, 3) * k + .2)); } else if (D < 1900 && l !== 'B' && toWater(S.land, e, n).d < (l ? 92 : 170) && open(e, n)) { const g = NOISE(e / 31, n / 31, 14), h = NOISE(e / 9, n / 9, 6); c = [.074 + .022 * g, .104 + .020 * g, .036].map(v => v * (1 + .22 * h)); }   // (the open strip along the canal by the park: grass)
    else { const p = S.at(e, n).map((v, i) => v * BAL[i]), lum = .3 * p[0] + .5 * p[1] + .2 * p[2], g = p[1] > p[0] * 1.05 && p[1] > p[2] * 1.03 ; let own = smooth(2600, 5200, D); c = tone[l] || tone['']; if (g && !l) c = tone.p; if (l === 'g') own = 0; const f = clamp(lum / (g || l === 'f' ? .055 : .15), .45, 2.1) ** (l === 'f' ? .55 : .4), real = g ? greens(p) : p.map(v => mix(v, lum, .15) * 1.12); c = mix3(c.map(v => v * f), real, l === 'B' || !l && !g ? own * .55 : own * .75); if (l === 'f') c = c.map(v => v * (.86 + .3 * NOISE(e / 14, n / 14, 3))); }
    col[o] = c[0]; col[o + 1] = c[1]; col[o + 2] = c[2];
  }
  const lay = (x, y, c, t) => { if (x < 0 || y < 0 || x >= N || y >= N || t <= 0) return; const o = 3 * (y * N + x); for (let q = 0; q < 3; q++) col[o + q] += (c[q] - col[o + q]) * t; };
  const bank = (x, y) => { const e = ce - half + (x + .5) * cell, n = cn + half - (y + .5) * cell; return hypot(e, n) < 1900 && toWater(S.land, e, n).d < 92; };   // (along the canal by the park its own mesh has the street: city-canal.mjs)
  const road = (L, wide, c, t = 1) => { for (let i = 1; i < L.length; i++) { const a = [X(L[i - 1][0]), Y(L[i - 1][1])], b = [X(L[i][0]), Y(L[i][1])], w = wide / 2 / cell, dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1; for (let y = floor(min(a[1], b[1]) - w - 1); y <= max(a[1], b[1]) + w + 1; y++) for (let x = floor(min(a[0], b[0]) - w - 1); x <= max(a[0], b[0]) + w + 1; x++) { const s = clamp(((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / q), d = hypot(x + .5 - a[0] - s * dx, y + .5 - a[1] - s * dy); const k = clamp(w - d + .5) * t; if (k > 0 && !bank(x, y)) lay(x, y, c, k); } } };
  const far = L => smooth(5600, 4000, hypot(...L[L.length >> 1])), way = lin('#a79c8a'), wide = lin('#b9ac95'), dry = L => L.some(q => S.land(...q) !== 'w');
  for (const R of S.P.roads) if (R.c >= 4 && dry(R.L)) road(R.L, 11, way, .25 + .6 * far(R.L)); for (const R of S.P.roads) if (R.c < 4 && dry(R.L)) road(R.L, 20, wide, .3 + .65 * far(R.L));
  road(RINGROAD, 60, lin('#8f8672')); for (const [o, q] of [[-14.8, 11], [14.8, 11]]) walk(RINGROAD, 5, (p, v) => { const x = X(p[0] + v[0] * o), y = Y(p[1] + v[1] * o), w = q / 2 / cell; for (let j = floor(y - w); j <= y + w; j++) for (let i = floor(x - w); i <= x + w; i++) lay(i, j, GREEN, clamp(w - hypot(i + .5 - x, j + .5 - y) + .5)); }); road(RINGROAD, 19, lin('#cabb9f')); road(KAI, 19, lin('#cabb9f'));
  { const [x, y] = [X(CATH[0]), Y(CATH[1])], w = 84 / cell; for (let j = floor(y - w); j <= y + w; j++) for (let i = floor(x - w); i <= x + w; i++) lay(i, j, lin('#b9ab93'), clamp(w - hypot(i + .5 - x, j + .5 - y) + .5)); }
  const sun = [sin(285 * PI / 180) * .906, .423, -cos(285 * PI / 180) * .906];
  for (const B of S.tops) for (let t = 0; t < B.i.length; t += 3) { const [a, b, c] = [B.i[t], B.i[t + 1], B.i[t + 2]]; if (B.n[3 * a + 1] < .12) continue; const ax = X(B.p[3 * a]), ay = Y(-B.p[3 * a + 2]), bx = X(B.p[3 * b]), by = Y(-B.p[3 * b + 2]), cx = X(B.p[3 * c]), cy = Y(-B.p[3 * c + 2]), d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(d) < 1e-6) continue; const x0 = max(0, floor(min(ax, bx, cx))), x1 = min(N - 1, floor(max(ax, bx, cx))), y0 = max(0, floor(min(ay, by, cy))), y1 = min(N - 1, floor(max(ay, by, cy))); if (x0 > x1 || y0 > y1) continue;
    const g = clamp((B.n[3 * a] * sun[0] + B.n[3 * a + 1] * sun[1] + B.n[3 * a + 2] * sun[2]) / sun[1], .1, 2) * .55 + .42; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = x + .5 - ax, v = y + .5 - ay, s = (u * (cy - ay) - (cx - ax) * v) / d, r = ((bx - ax) * v - u * (by - ay)) / d; if (s < 0 || r < 0 || s + r > 1) continue; const h = B.p[3 * a + 1] + s * (B.p[3 * b + 1] - B.p[3 * a + 1]) + r * (B.p[3 * c + 1] - B.p[3 * a + 1]), o = y * N + x; if (h + 1 <= top[o]) continue; top[o] = h + 1; for (let q = 0; q < 3; q++) col[3 * o + q] = B.c[3 * a + q] * g; } }
  // how thick the houses stand within 300 m or so, 0 to 1: where the town ends its ground is the land's own, so its edge is the town's and no circle
  const G = floor(N * cell / 110), thick = new Float32Array(G * G), B3 = new Float32Array(G * G); { const q = N / G; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (top[y * N + x] > 4) thick[min(G - 1, floor(y / q)) * G + min(G - 1, floor(x / q))] += 1 / (q * q); for (let t = 0; t < 3; t++) { for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += thick[clamp(y + j, 0, G - 1) * G + clamp(x + i, 0, G - 1)]; B3[y * G + x] = s / 9; } thick.set(B3); } }
  const town = (u, v) => { const x = clamp(u * G - .5, 0, G - 1.001), y = clamp(v * G - .5, 0, G - 1.001), i = floor(x), j = floor(y), a = x - i, b = y - j; return smooth(.02, .16, mix(mix(thick[j * G + i], thick[j * G + i + 1], a), mix(thick[j * G + G + i], thick[j * G + G + i + 1], a), b)); };
  const img = (u, v, x, y) => {
    const e = ce + (u - .5) * 2 * half, n = cn + (.5 - v) * 2 * half, D = hypot(e, n); let c = [0, 0, 0], h = 0, wet = 0; for (let j = 0; j < up; j++) for (let i = 0; i < up; i++) { const o = (y * up + j) * N + x * up + i; for (let q = 0; q < 3; q++) c[q] += col[3 * o + q] / up / up; h += top[o] / up / up; }
    const s = half / k; for (const [a, b] of BANK) wet += S.land(e + a * s, n + b * s) === 'w' ? 1 / BANK.length : 0; let deep = 0; if (wet > 0) { let m = 1; for (const q of [14, 30]) for (let i = 0; i < 6; i++) if (S.land(e + q * cos(i * PI / 3), n + q * sin(i * PI / 3)) !== 'w') m = min(m, q === 14 ? .35 : .7); deep = .08 * (1 - m); if (wet >= 1) return [...c, deep]; }   // (a texel the bank runs through is partly water: its alpha lies between the two, so the water's edge is a line and no stair)
    let ao = 1, t = -.05; if (D < 6400 && !inPark(e, n, -60)) { if (h < 4) { ao = max(.42, S.H.sky(e, n, max(1, S.H.at(e, n) * .5), [0, 1, 0], 50)); t = S.H.horizon(e, n, 1.5, 285, 110); } else t = clamp(.35 * S.H.horizon(e, n, h + .5, 285, 50), -.3, .12); }
    const wave = D + 700 * NOISE(e / 900, n / 900, 4) + 160 * NOISE(e / 170, n / 170, 9), rim = max(clamp(smooth(5400, 7300, wave)), .92 * smooth(2900, 4300, wave) * (1 - town(u, v)) * ('fpgw'.includes(S.land(e, n) || '-') ? 0 : 1)), z = rimAt(e, n), ph = S.at(e, n), lum = clamp((ph[0] + ph[1] + ph[2]) / .32, .3, 2.2); c = mix3(c.map(v => v * mix(1, ao, .55)), z.map(v => v * mix(.62, 1.38, clamp(lum / 2))), rim); t = mix(t, -.05, rim); { const a = .14 + .86 * clamp((t + .75) / 2.75); return [...c.map(v => clamp(v)), wet > 0 ? mix(clamp(a, .30, .42), deep, wet) : a]; }
  };
  return img;
}
const BANK = Array.from({ length: 16 }, (_, i) => [(i % 4 - 1.5) * .6, (floor(i / 4) - 1.5) * .6]);
// crowns from above, 256 m a side and the same at both ends: rounded heads with dark between them, each its own tone, lit from the west
function crowns(F, k = 256) {
  const r = rng(3), G = 26, C = Array.from({ length: G * G }, (_, i) => [(i % G + .15 + .7 * r()) / G, (floor(i / G) + .15 + .7 * r()) / G, .62 + .55 * r(), r(), r()]); return F.image(k, k, (u, v) => { const a = floor(u * G), b = floor(v * G); let best = 9, q = null, dx = 0, dy = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = C[(b + j + G) % G * G + (a + i + G) % G]; let x = u - c[0], y = v - c[1]; x -= round(x); y -= round(y); const d = hypot(x, y) * G / c[2]; if (d < best) { best = d; q = c; dx = x * G / c[2]; dy = y * G / c[2]; } } const dome = sqrt(max(0, 1 - best * best * 1.35)), s = (.22 + .95 * dome * clamp(.62 - .55 * dx - .12 * dy, 0, 1.3)) * (.72 + .5 * q[3]); return [s * (.44 + .14 * q[4]), s * .5, s * (.42 - .12 * q[4])].map(x => clamp(x)); });
}
export default {
  file: 'city', unit: 'metre', sun: [0, 1, 0],
  models: {
    'city.town': { mat: 'dry', src: ['city-c1.rgb', 'city-c2.rgb'], seen: ['closed blocks round courts, lit unevenly', 'the cathedral above everything', 'the river with its island and bridges'],
      build(F) { const S = everything(F); return { meshes: S.meshes, maps: { C1: { col: F.image(1280, 1280, picture(S, [0, 0, MAPS.C1[0]], 1280, 2)), q: .5 }, C2: { col: F.image(1536, 1536, picture(S, C2, 1536, 2)), q: .55 }, crowns: { col: crowns(F), q: .6 } }, anchors: { 'city.marks': Object.fromEntries(MARKS.map(m => [m.name, m.at.map(round)])) } }; } },
  },
};
