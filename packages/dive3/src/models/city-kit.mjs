// The city's makers: a bag that gathers flat faces with what the shader wants to know of them, and the houses. A block of
// closed houses stands on its real outline: houses side by side along each edge, each its own height, colour and roof, a court
// inside. Everything in metres: x east, y up, z south of the spot. How fine a block is made hangs on how near the fall
// ever comes to it (city.mjs): it is one mesh for good, nothing changes level.
//
// What a corner carries: aUv.x metres along the wall / 512, aUv.y metres over the street / 256 (roofs: 0, and how far up the slope, the ridge .5);
// kind.x: 0 wall, 1 roof, 2 flat roof or paving, 3 plain (stone, metal), 4 glass front, 5 leaves; kind.y: how bright its
// windows get, and 1 on a roof: it wears the strip of town (city-roofs.mjs), aUv its place there, metres along the front / 512, metres in from the eave + 38 a row / 256; kind.z: the corners of its face (a fan: the blocks' files leave the index out, sets/city.js lays it again); ao, sun (the tangent of the horizon's height towards the evening sun), thick (street light at its foot): city-light.mjs.
import { lin, mix3, rng, clamp, mix, smooth, noise3 } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { HOUSES, RIDGE, V as DEEP } from './city-roofs.mjs';
const { hypot, abs, min, max, round, PI, sin, cos, sqrt, floor, tan } = Math;
export const WALL = 0, ROOF = 1, FLAT = 2, STONE = 3, GLASS = 4, LEAF = 5;
export class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.k = []; this.i = []; this.r = []; }
  get tris() { return this.i.length / 3; }
  // a flat face, its corners counter-clockwise from outside, as a fan; cols: one colour, or one a corner
  face(P, col, kind, { uv, lit = 0, rough = 0.8, nrm } = {}) {
    const b = this.p.length / 3; let nx = 0, ny = 0, nz = 0; if (kind === ROOF && lit < 1) { const y = P.map(p => p[1]), lo = min(...y), up = max(...y) - lo; uv = y.map(v => [0, up > .5 ? 128 * (v - lo) / up : 92]); }   // (a roof: how far up its slope, eave 0, ridge 128)
    if (nrm) [nx, ny, nz] = nrm; else { for (let i = 0; i < P.length; i++) { const a = P[i], q = P[(i + 1) % P.length]; nx += (a[1] - q[1]) * (a[2] + q[2]); ny += (a[2] - q[2]) * (a[0] + q[0]); nz += (a[0] - q[0]) * (a[1] + q[1]); } const l = hypot(nx, ny, nz); if (l < 1e-6) return this; nx /= l; ny /= l; nz /= l; }
    // (a face with an inward corner is fanned from the corner that keeps most of the fan inside it)
    if (P.length > 3 && !(nrm && Array.isArray(nrm[0]))) { const m = P.length, over = o => { let t = 0; for (let i = 1; i + 1 < m; i++) { const [a, q, c] = [P[o], P[(o + i) % m], P[(o + i + 1) % m]], u = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; t += max(0, -((u[1] * v[2] - u[2] * v[1]) * nx + (u[2] * v[0] - u[0] * v[2]) * ny + (u[0] * v[1] - u[1] * v[0]) * nz)); } return t; };
      let best = 0, w = over(0); for (let o = 1; o < m && w > .01; o++) { const x = over(o); if (x < w - .01) { w = x; best = o; } }
      if (best) { const turn = a => a.slice(best).concat(a.slice(0, best)); P = turn(P); if (uv) uv = turn(uv); if (Array.isArray(col[0])) col = turn(col); } }
    P.forEach((p, i) => { this.p.push(...p); if (nrm && Array.isArray(nrm[0])) this.n.push(...nrm[i]); else this.n.push(nx, ny, nz); this.c.push(...(Array.isArray(col[0]) ? col[i] : col)); const t = uv ? uv[i] : [0, p[1]]; this.uv.push(clamp(t[0] / 512), clamp(t[1] / 256)); this.k.push(kind, lit, P.length, 0); this.r.push(rough); });
    for (let i = 1; i + 1 < P.length; i++) this.i.push(b, b + i, b + i + 1);
    return this;
  }
  // smooth faces: a grid of points with their own normals, nu x nv, closed round when round is true
  grid(nu, nv, at, col, kind, { round: rd = false, flip = false } = {}) {
    const b = this.p.length / 3, w = rd ? nu : nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { const q = at(i / nu, j / nv); this.p.push(...q.p); this.n.push(...q.n); this.c.push(...(q.c || col)); this.uv.push(0, kind === ROOF ? .36 : clamp(q.p[1] / 256)); this.k.push(kind, 0, 0, 0); this.r.push(0.7); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * w + i, c = b + j * w + (i + 1) % w, d = a + w, e = c + w, q = flip ? [a, d, c, c, d, e] : [a, c, d, c, e, d]; this.i.push(...q); }
    return this;
  }
  add(o) { const b = this.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r']) for (const v of o[k]) this[k].push(v); for (const i of o.i) this.i.push(b + i); return this; }
  mesh() { return mesh(this.p, this.i, { nrm: this.n, col: this.c, uv: this.uv, kind: this.k, rough: this.r }); }
}

// ---- colours (linear), as photographs from the air have them, and how often each is met ----
const L = a => a.map(([h, w]) => [lin(h), w]);
export const TILE = L([['#945343', 5], ['#874b3b', 5], ['#9c614e', 4], ['#75493b', 3], ['#8f6f5d', 2], ['#a35c45', 2]]);
export const GREY = L([['#6b6d6b', 5], ['#5b5e5c', 5], ['#7d7b76', 4], ['#515557', 3], ['#867f73', 3]]);
const HALL = L([['#6b6966', 3], ['#84807a', 2], ['#565a5e', 2], ['#7d6a5c', 1]]);
export const COPPER = lin('#66806f'), WALLS = L([['#b5a684', 4], ['#b2a997', 5], ['#c6bfae', 4], ['#a08a68', 2], ['#b0aba0', 4], ['#938979', 4], ['#a68d7a', 2], ['#8b8a85', 3]]), COURT = lin('#5a564e'), LAWN = lin('#4a5238');
const pick = (T, r) => { let s = T.reduce((a, t) => a + t[1], 0) * r(); for (const t of T) if ((s -= t[1]) <= 0) return t[0]; return T[0][0]; };
const vary = (c, r, k = 0.12) => { const f = 1 + k * (2 * r() - 1); return c.map(v => clamp(v * f)); };
// a roof and a wall of a plot. red: 0..9, what the aerial picture says of its roofs. Roofs keep together: every quarter leans to tile or to slate, a block has one
// tone and most of its houses wear it; the old town is dark old tile, a great public house may have its copper
const OLDTILE = L([['#8b4b3a', 5], ['#7d4336', 5], ['#935545', 3], ['#6c4437', 3], ['#5f5854', 1]]), QUARTER = noise3(57), HEART = [-1700, -1050];   // (HEART: the old town's middle)
const tone = b => { const q = rng(b.seed + 5), [e, n] = b.at || [0, 0], red = (b.old ? .92 : .22) + .055 * b.red + .55 * QUARTER(e / 620, n / 620, 3); return b.k === 'C' && area(b.P) > 5200 && q() < .16 ? COPPER : pick(q() < red ? (b.old ? OLDTILE : TILE) : GREY, q); };
export const roofOf = (b, r) => { const c = tone(b), x = r(); return x < .90 ? vary(c, r, .09) : vary(pick(x < .97 === (c[0] > 1.6 * c[2]) ? TILE : GREY, r), r, .10); };
export const wallOf = (b, r) => vary(pick(WALLS, r), r, 0.10);

// ---- outlines ----
export const area = P => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
export const middle = P => { let x = 0, y = 0, a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const c = P[j][0] * P[i][1] - P[i][0] * P[j][1]; a += c; x += (P[j][0] + P[i][0]) * c; y += (P[j][1] + P[i][1]) * c; } return [x / (3 * a), y / (3 * a)]; };
export const inside = (P, q) => { let s = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > q[1]) !== (P[b][1] > q[1]) && q[0] < (P[b][0] - P[a][0]) * (q[1] - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) s = !s; return s; };
// every edge moved in by d (a number, or one an edge); null where the outline would turn over
export function inset(P, d) {
  const n = P.length, D = typeof d === 'number' ? P.map(() => d) : d, N = P.map((p, i) => { const q = P[(i + 1) % n], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }), out = [];
  for (let i = 0; i < n; i++) { const a = N[(i + n - 1) % n], b = N[i], da = D[(i + n - 1) % n], db = D[i], c = a[0] * b[1] - a[1] * b[0], dt = a[0] * b[0] + a[1] * b[1]; if (abs(c) < 0.05) { if (dt < 0) return null; out.push([P[i][0] + b[0] * db, P[i][1] + b[1] * db]); continue; } const x = (da * b[1] - db * a[1]) / c, y = (db * a[0] - da * b[0]) / c; if (hypot(x, y) > 8 * max(da, db)) return null; out.push([P[i][0] + x, P[i][1] + y]); }
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], a = out[i], b = out[(i + 1) % n]; if ((q[0] - p[0]) * (b[0] - a[0]) + (q[1] - p[1]) * (b[1] - a[1]) <= 0) return null; }
  return area(out) > 0 ? out : null;
}
const V = (p, y) => [p[0], y, -p[1]], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a, b) => hypot(b[0] - a[0], b[1] - a[1]);

// ---- a box, a gabled or hipped bar, a prism over an outline ----
export function prism(B, P, y0, y1, col, { roof = col, kind = STONE, top = FLAT, lit = 0, lid = true } = {}) {
  let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = len(p, q); B.face([V(p, y0), V(q, y0), V(q, y1), V(p, y1)], col, kind, { uv: [[s % 256, y0], [s % 256 + l, y0], [s % 256 + l, y1], [s % 256, y1]], lit }); s += l; }); if (lid) B.face(P.map(p => V(p, y1)), roof, top); return B;
}
export const oblong = (c, a, w, d) => { const u = [cos(a) * w / 2, sin(a) * w / 2], v = [-sin(a) * d / 2, cos(a) * d / 2]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [c[0] + i * u[0] + j * v[0], c[1] + i * u[1] + j * v[1]]); };
// Q: four corners, the first edge the long one; hip 0..1: how far the ends lean in
export function bar(B, Q, H, rise, wall, roof, { hip = 1, lit = 1, y0 = 0, over = 0 } = {}) {
  const [a, b, c, d] = Q, W = len(a, d), l = len(a, b), h = min(0.48, hip * W / 2 / l), m0 = lerp(a, d, .5), m1 = lerp(b, c, .5), r0 = V(lerp(m0, m1, h), H + rise), r1 = V(lerp(m0, m1, 1 - h), H + rise);
  prism(B, Q, y0, H, wall, { kind: WALL, lit, lid: false }); const e = Q.map(q => V(q, H - over)), sl = hypot(W / 2, rise);
  B.face([e[0], e[1], r1, r0], roof, ROOF, { uv: [[0, 0], [l, 0], [l, sl], [0, sl]] }).face([e[2], e[3], r0, r1], roof, ROOF, { uv: [[0, 0], [l, 0], [l, sl], [0, sl]] });
  if (hip > 0.05) B.face([e[1], e[2], r1], roof, ROOF, { uv: [[0, 0], [W, 0], [W / 2, sl]] }).face([e[3], e[0], r0], roof, ROOF, { uv: [[0, 0], [W, 0], [W / 2, sl]] });
  else B.face([e[1], e[2], r1], wall, WALL).face([e[3], e[0], r0], wall, WALL); return B;
}
export function box(B, c, a, w, d, y0, y1, col, o = {}) { return prism(B, oblong(c, a, w, d), y0, y1, col, o); }

// an outline with fewer corners: those that matter least go first
export function less(P, n) { P = P.slice(); while (P.length > n) { let k = 0, w = 1e9; for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], t = abs((c[0] - a[0]) * (P[i][1] - a[1]) - (P[i][0] - a[0]) * (c[1] - a[1])); if (t < w) { w = t; k = i; } } P.splice(k, 1); } return P; }

// ---- a block of closed houses ----
const convex = P => P.every((p, i) => { const q = P[(i + 1) % P.length], c = P[(i + 2) % P.length]; return (q[0] - p[0]) * (c[1] - q[1]) - (q[1] - p[1]) * (c[0] - q[0]) > -1; });
const hull = P => { const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(S), ...half(S.reverse())]; };
// what of an outline lies where f is not under 0
const clip = (P, f) => { const D = P.map(f), o = []; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; if (D[i] >= 0) o.push(P[i]); if (D[i] < 0 !== D[j] < 0 && abs(D[i] - D[j]) > 1e-9) o.push(lerp(P[i], P[j], D[i] / (D[i] - D[j]))); } return o; };
const tidy = P => { const o = P.filter((p, i) => len(p, P[(i + 1) % P.length]) > .4); return o.length > 2 && abs(area(o)) > 2 ? o : null; };
// an outline as pieces without an inward corner: itself, its hull where that is hardly more, or cut in two at the corner
export function whole(P, deep = 0) {
  if (convex(P)) return [P]; const H = hull(P), A = area(P); if (area(H) < 1.09 * A || deep > 3) return [H]; const n = P.length; let k = -1, w = 0; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], p = P[i], c = P[(i + 1) % n], t = -((p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0])) / (len(a, p) * len(p, c) || 1); if (t > w) { w = t; k = i; } }
  const a = P[(k + n - 1) % n], p = P[k], N = [-(p[1] - a[1]), p[0] - a[0]], L = [clip(P, q => (q[0] - p[0]) * N[0] + (q[1] - p[1]) * N[1]), clip(P, q => -(q[0] - p[0]) * N[0] - (q[1] - p[1]) * N[1])].map(tidy).filter(q => q && area(q) > 120); return L.length ? L.flatMap(q => whole(q, deep + 1)) : [H];
}
// Every place of a block belongs to the front it lies nearest to: the outline falls into as many fields as it has edges, and each wears the strip of town behind its front (city-roofs.mjs): the roof up to the ridge, 7 m in, and behind
// it the yard with its wings, sheds and trees, all in the picture; where a block is deeper than the strip it has a garden. So no block is a hollow frame, and what one pays for is an outline.
// fine 0: walls and one lid; 1: the slope to the street, and behind the ridge the yard as a shallow bowl; from 2 on (near the park) the fronts are cut into their houses, each its own height,
// with fire walls between, back slopes and a sunken yard; 4: chimney stacks
export function block(B, b, fine, o = {}) { for (const P of whole(b.P)) closed(B, { ...b, P }, fine, o); return B; }
// (rows as in the strip, city-roofs.mjs)
const CASTS = [[[[1, 1, 1], 4], [[.84, .74, .72], 4], [[.78, .84, .82], 3], [[1.16, 1.12, 1.02], 1.5], [[1.08, .88, .80], 2]], [[[.98, .97, .93], 4], [[.72, .82, .86], 3], [[1.10, 1.14, 1.08], 2], [[.86, .74, .70], 2], [[.90, 1.0, 1.0], 1.8]],
  [[[.72, .81, .94], 3], [[.90, .90, .90], 2], [[.64, .98, .82], 1.7], [[1.08, 1.03, .92], 1.4], [[.94, .80, .70], 1.8]], [[[.88, .87, .84], 3], [[.70, .73, .78], 2], [[1.02, .98, .90], 1.4], [[.70, .88, .58], 1.4]]], GRAND = L([['#cfc4a8', 4], ['#d8cfba', 4], ['#c4bba6', 3], ['#c9b48c', 2]]);
// a small dome gone green, eight sides over a low drum
function cupola(B, c, y, R, col) { const K = 8, at = (i, q, h) => V([c[0] + q * cos(i * 2 * PI / K), c[1] + q * sin(i * 2 * PI / K)], h), T = [[y, R], [y + 5, R], [y + 5 + .62 * R, .86 * R], [y + 5 + 1.15 * R, .45 * R], [y + 5 + 1.7 * R, .02]]; for (let j = 1; j < T.length; j++) for (let i = 0; i < K; i++) { const [a, p] = T[j - 1], [b, q] = T[j]; B.face(j === T.length - 1 ? [at(i, p, a), at(i + 1, p, a), V(c, b)] : [at(i, p, a), at(i + 1, p, a), at(i + 1, q, b), at(i, q, b)], j > 1 ? COPPER.map(v => v * 1.25) : col, STONE); } }
function closed(B, b, fine, o) {
  const r = rng(b.seed), P = b.P, n = P.length, [be, bn] = b.at || [0, 0], out = smooth(1300, 3800, len([be, bn], HEART)), red = (b.old ? .90 : mix(.38, -.02, out)) + .055 * b.red + .75 * QUARTER(be / 620, bn / 620, 3), q0 = r(), row = b.ring ? (q0 < .74 ? 2 : 1) : b.old ? (q0 < .88 ? 0 : 2) : q0 < clamp(red, .10, .84) ? 1 : r() < .60 ? 2 : 3, H0 = (o.base ? o.base - 2 : b.ring ? 23 : 14.5) + (b.ring ? 5 : 10) * r(), rise = row === 3 ? 1.2 : RIDGE * (row ? .70 + .16 * r() : .86 + .24 * r()), lit = () => 0.35 + 0.65 * r(), T = HOUSES[row];
  const E = P.map((p, i) => { const q = P[(i + 1) % n], l = len(p, q), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return { p, q, l, u, d: x => (x[1] - p[1]) * u[0] - (x[0] - p[0]) * u[1], t: x => (x[0] - p[0]) * u[0] + (x[1] - p[1]) * u[1] }; });
  // (whole blocks have a cast of their own, by their age: the old town dark red, wine and brown; the streets round it tile red, brown or old pale tile; the great houses slate blue, tin gone green, pale zinc; the new ones gravel, or green)
  const cast = pick(CASTS[row], r), shade = .80 * (.82 + .34 * r()) * (1 + .12 * out), tint = (k = .10) => { const f = shade * (1 + k * (2 * r() - 1)), w = .06 * (2 * r() - 1); return [clamp(f * cast[0] * (1 + w)), clamp(f * cast[1]), clamp(f * cast[2] * (1 - w))]; }, wall = b.ring ? vary(pick(GRAND, r), r, .08) : wallOf(b, r); let s = 0, high = null; const first = {};
  E.forEach((e, i) => {
    let F = P; for (let j = 0; j < n && F.length > 2; j++) if (j !== i) F = clip(F, x => E[j].d(x) - e.d(x)); if (F.length < 3) return;
    // which houses of the row stand along it: from one on, as many as make up its length
    const from = floor(T.length * r()); let k = 0, sum = 0; while (!k || sum + (T[(from + k) % T.length][1] - T[(from + k) % T.length][0]) * .5 < e.l && k < 30) { const h = T[(from + k) % T.length]; sum += h[1] - h[0]; k++; } sum = min(sum, 250); const u0 = T[from][0], uv = Q => Q.map(x => [clamp(u0 + e.t(x) / e.l * sum, 0, 511), row * DEEP + clamp(e.d(x), 0, DEEP)]);
    const lay = (Q, y, c) => { Q = tidy(Q); if (Q) B.face(Q.map(x => V(x, y(e.d(x)))), c, ROOF, { uv: uv(Q), lit: 1 }); }, front = (a, c, y0, y1, H, w, l) => { const lh = len(a, c); B.face([V(a, y0), V(c, y0), V(c, H), V(a, y1)], w, WALL, { uv: [[s, y0], [s + lh, y0], [s + lh, H], [s, y1]], lit: l }); s = (s + lh) % 256; };
    if (fine < 2) {
      front(e.p, e.q, 0, H0, H0, vary(wall, r, .10), lit()); const c = tint(); if (!fine) { lay(clip(F, x => DEEP - e.d(x)), () => H0 + 1.5, c); return; }
      lay(clip(F, x => RIDGE - e.d(x)), d => H0 + rise * d / RIDGE, c); lay(clip(clip(F, x => e.d(x) - RIDGE), x => DEEP - e.d(x)), d => H0 + rise - .30 * (d - RIDGE), c); return;
    }
    const cut = [0]; { let a = 0; for (let m = 0; m < k; m++) { const h = T[(from + m) % T.length]; a += h[1] - h[0]; cut.push(min(1, a / sum)); } cut[k] = 1; } const back = 2 * RIDGE, low = H0 * .52;
    let was = high; for (let m = 0; m < k; m++) {
      const t0 = cut[m] * e.l, t1 = cut[m + 1] * e.l, h = m === 0 && was ? was : { H: H0 + (row ? 1.6 : 2.3) * (floor(4 * r()) - 1.5) + .4 * r(), w: b.ring ? wall : wallOf(b, r), c: tint(.10), lit: lit() }; if (i === n - 1 && m === k - 1 && first.H) Object.assign(h, first); if (!first.H) Object.assign(first, h); const H = h.H, R = H + rise;
      const at = t => [e.p[0] + e.u[0] * t, e.p[1] + e.u[1] * t], G = clip(clip(F, x => e.t(x) - (m ? t0 : -99)), x => (m === k - 1 ? 9999 : t1) - e.t(x)); front(at(t0), at(t1), 0, H, H, h.w, h.lit);
      lay(clip(G, x => RIDGE - e.d(x)), d => H + rise * d / RIDGE, h.c); const S = tidy(clip(clip(G, x => e.d(x) - RIDGE), x => back - e.d(x))); if (S) { lay(S, d => R - rise * (d - RIDGE) / RIDGE, h.c); const L = fine < 3 ? [] : S.filter(x => e.d(x) > back - .3).sort((x, y) => e.t(x) - e.t(y)); if (L.length > 1) { const x = L[0], y = L[L.length - 1]; B.face([V(y, low), V(x, low), V(x, H), V(y, H)], h.w.map(v => v * .62), WALL, { uv: [[0, low], [len(x, y), low], [len(x, y), H], [0, H]], lit: h.lit * .7 }); } }
      // (the bare fire wall where a house stands over its neighbour)
      if (m && abs(was.H - H) > (fine < 3 ? 1.6 : .5)) { const x = at(t0), N = [-e.u[1], e.u[0]], y = d => [x[0] + N[0] * d, x[1] + N[1] * d], hi = max(was.H, H), lo = min(was.H, H), c = (hi === H ? h.w : was.w).map(v => v * .8), deep = min(back, max(...G.filter(q => abs(e.t(q) - t0) < .5).map(q => e.d(q)), 0)); if (deep > RIDGE - .5) { const Q = [V(y(0), lo), V(y(0), hi), V(y(RIDGE), hi + rise), V(y(RIDGE), lo + rise)], Z = [V(y(RIDGE), lo + rise), V(y(RIDGE), hi + rise), V(y(back), hi), V(y(back), lo)]; B.face(hi === H ? Q : Q.reverse(), c, STONE); if (deep > back - .5) B.face(hi === H ? Z : Z.reverse(), c, STONE); } }
      if (fine > 3 && r() < .6 && t1 - t0 > 9) { const d = RIDGE + 2.2 * (r() - .5), N = [-e.u[1], e.u[0]], c = at(t0 + 1); box(B, [c[0] + N[0] * d, c[1] + N[1] * d], Math.atan2(e.u[1], e.u[0]) + PI / 2, 2.6 + 1.6 * r(), 1.2, R - 2, R + 1.3 + .8 * r(), lin(r() < .5 ? '#b5a894' : '#8a6150'), { roof: lin('#4d4843') }); }
      was = h;
    }
    high = was; lay(clip(clip(F, x => e.d(x) - back), x => DEEP - e.d(x)), () => low, tint()); if (fine > 3 && i === b.seed % n && b.seed % 4 === 0) spire(B, [e.p[0] + (e.u[0] - e.u[1]) * 3.4, e.p[1] + (e.u[1] + e.u[0]) * 3.4], first.H || H0, { w: wall, c: COPPER }, b);
  });
  // (a green dome over the front of one in three of the great houses along the ring)
  if (b.ring && b.seed % 3 === 0) { const e = E.reduce((a, c) => (c.l > a.l ? c : a)), x = e.l / 2, m = [e.p[0] + e.u[0] * x - e.u[1] * RIDGE, e.p[1] + e.u[1] * x + e.u[0] * RIDGE]; if (e.l > 34) cupola(B, m, H0 + rise - 3, 6.5 + 2.5 * r(), wall); }
  // what lies deeper than the strip: a garden's crowns, or a hall's flat roof
  let C = P; for (const e of E) { C = clip(C, x => e.d(x) - DEEP); if (C.length < 3) return B; } C = tidy(C); if (C && area(C) > 40) { const y = fine === 0 ? H0 + 1.5 : fine === 1 ? H0 + rise - .30 * (DEEP - RIDGE) : H0 * .52; if (r() < .72) B.face(C.map(p => V(p, y)), [.040, .066, .026], LEAF, { nrm: [0, 1, 0] }); else B.face(C.map(p => V(p, y)), vary(pick(HALL, r), r, .2), FLAT); } return B;
}
// a round of eight sides on a corner, with its own pointed roof
function spire(B, c, H, h, b) { const K = 6, rd = 3.4, at = (i, q) => [c[0] + q * cos(i * 2 * PI / K), c[1] + q * sin(i * 2 * PI / K)], col = b.seed % 3 ? COPPER : h.c; for (let i = 0; i < K; i++) { const p = at(i, rd), q = at(i + 1, rd); B.face([V(p, H - 3), V(q, H - 3), V(q, H + 4), V(p, H + 4)], h.w, STONE).face([V(p, H + 4), V(q, H + 4), V(c, H + 14)], col, ROOF); } }
// where a line crosses an outline: its longest piece inside
export function across(P, c, v) { const T = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], x = q[0] - p[0], y = q[1] - p[1], k = v[0] * y - v[1] * x; if (abs(k) < 1e-6) continue; const s = ((p[0] - c[0]) * v[1] - (p[1] - c[1]) * v[0]) / k; if (s >= 0 && s < 1) T.push(((p[0] - c[0]) * y - (p[1] - c[1]) * x) / k); } T.sort((a, b) => a - b); let w = 0, o = null; for (let i = 0; i + 1 < T.length; i += 2) if (T[i + 1] - T[i] > w) { w = T[i + 1] - T[i]; o = [T[i], T[i + 1]]; } return o; }
// a great plot cut into blocks of a common size, a lane between them
export function parcels(P, most, lane = 9) {
  const A = area(P); if (A < most) return [P]; const n = P.length, c = middle(P); let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  const l = len(P[e], P[(e + 1) % n]); let u = [(P[(e + 1) % n][0] - P[e][0]) / l, (P[(e + 1) % n][1] - P[e][1]) / l]; const a = across(P, c, u), b = across(P, c, [-u[1], u[0]]); if (!a || !b) return [P]; if (b[1] - b[0] > a[1] - a[0]) u = [-u[1], u[0]]; for (let t = 0; t < 2; t++, u = [-u[1], u[0]]) {
  const cutTo = s => { const out = [], d = P.map(p => s * ((p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1]) - lane / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (d[i] >= 0) out.push(P[i]); if (d[i] * d[j] < 0) out.push(lerp(P[i], P[j], d[i] / (d[i] - d[j]))); } return out.filter((p, i) => len(p, out[(i + 1) % out.length]) > 1); };
  const S = [cutTo(1), cutTo(-1)]; if (S.every(q => q.length > 2 && area(q) > 700 && inset(q, 3))) return S.flatMap(q => parcels(q, most, lane)); }
  return [P];
}
// rows of long houses on a plot, laid along its longest side
export function rows(B, b, { H = [10, 15], w = 12, gap = 34, l = [36, 64], most = 6, flat = false, rise = 4.2 } = {}) {
  const r = rng(b.seed), P = b.P, n = P.length; let e = 0; for (let i = 1; i < n; i++) if (len(P[i], P[(i + 1) % n]) > len(P[e], P[(e + 1) % n])) e = i;
  const a = Math.atan2(P[(e + 1) % n][1] - P[e][1], P[(e + 1) % n][0] - P[e][0]), c = P[e], m0 = middle(P), u = [cos(a), sin(a)], v = [-u[1], u[0]], at = []; let k = 0;
  for (let y = 7 + w / 2; y < 420; y += gap * (.9 + .2 * r())) for (let x = -300; x < 700;) { const L1 = mix(l[0], l[1], r()), q = [c[0] + u[0] * (x + L1 / 2) + v[0] * y, c[1] + u[1] * (x + L1 / 2) + v[1] * y], O = oblong(q, a, L1, w); if (O.every(p => inside(P, p))) { at.push([hypot(q[0] - m0[0], q[1] - m0[1]), O]); x += L1 + 9 + 8 * r(); } else x += 9; }
  at.sort((p, q) => p[0] - q[0]); const h = mix(H[0], H[1], r()), wall = wallOf(b, r), roof = roofOf(b, r);
  for (const [, O] of at) { if (k++ >= most) break; const y = h + 1.5 * (r() - .5); if (flat) prism(B, O, 0, y, vary(wall, r), { roof: vary(w > 20 ? pick(HALL, r) : lin('#837f78'), r, .2), kind: WALL, lit: .4 + .6 * r() }); else bar(B, O, y, rise, vary(wall, r), vary(roof, r), { hip: .5, lit: .3 + .7 * r() }); }
  return k;
}
export { V, lerp, len, pick, vary };
