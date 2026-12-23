// The nucleus (scene S8): its envelope of two membranes with the pores through it, and the chromosomes that fill it.
// node tools/forms/run.mjs packages/dive3/src/models/nucleus.mjs
// A model unit is the nucleus's radius, 4 micrometres; the origin is the focus (PL.nuc: 0.95 of the radius out, at the skin).
// Real: the envelope's two membranes, about 7 nm each, 40 nm apart, one skin that turns over at every pore; the pore of living
// cells, 105 nm wide at the membrane with a channel of 57 nm, 37 nm tall outside and 29 inside (Schuller and others 2021), three
// rings of eight (Mosalaganti and others 2022), eight threads outside and a basket of eight inside; some 3,000 pores, one every
// 0.28 micrometres. The chromosomes: models/nucleus-chrom.mjs (nanometres there; here they are put into model units).
// Only the envelope is ever cut. Its own `from` is the pore its cut belongs to; a vertex of a basket or a thread knows
// the middle of the part it belongs to (from) and how thick that is (cut[0]). A vertex of the bed keeps in cut[0] a tenth of how much of the
// plane's height it goes along with, in cut[1] how far the wall stands from a true ball over there.
import { PL } from '../sets/places.js';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, lin, rng, noise3, fbm, onb, quatBasis } from '../../../../tools/forms/math.mjs';
import * as C from './nucleus-chrom.mjs';

export const NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, YAW = -121.6 * Math.PI / 180;   // (the page's fixed turn of the DNA, dnaYaw() in sets/chromatin.js)
// how far out the wall stands in a direction (a unit vector from the nucleus's middle), 1 the ball: low soft waves of 1.5 to 2 %,
// and none within a fifth of a turn of the way down, where the set's own sum of the wall takes it for a true ball
export const wav = (() => { const n = noise3(151), pole = norm(FN); return d => 1 + 0.034 * (n(d[0] * 1.5 + 4, d[1] * 1.5, d[2] * 1.5) + 0.35 * n(d[0] * 3.4, d[1] * 3.4 + 2, d[2] * 3.4)) * smooth(0.30, 0.75, dist(d, pole)); })();
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
const S16 = Math.SQRT1_2;
// parts (kind.x)
export const PART = { bed: 0, outer: 1, inner: 2, pore: 3, dot: 5, lump: 7, bead: 8 };
// the plane's height over the focus at Z (model units), and the Z it stands at h
const planeAt = Z => Math.min(0.4 * 10 ** Z / 2, 2.27e-6) / 4e-6;

// how wide (px, seen from round you) a thing of `size` at p (from the focus) is at its widest while it can be seen: before the
// plane has passed it and before the haze shuts (8 to 14 units off)
const SEAT = [0, 0.7 / 0.36, 1.2 / 0.36], SEATL = Math.hypot(...SEAT);
export function widest(p, size, z0 = -4.6, z1 = -7.4) { let best = 0; for (let Z = z0; Z > z1; Z -= 0.05) { const u = 10 ** Z / 2 / 4e-6; if (p[1] - size / 2 > planeAt(Z) || len(p) / u > 11) continue; best = Math.max(best, (1 - 0.72 * smooth(0.08, 0.30, planeAt(Z) - p[1])) * size / u * 370 * SEATL / Math.max(0.6, dist(mul(p, 1 / u), SEAT))); } return best; }

const LAPS = C.LAPS;
// ---- what can ever be seen: every patch of 32 triangles looked at from your eyes as the fall goes by, round you (your head may
// lean) and on a page (its camera turns: diveAz in sets/dive.js); what never shows is left out. bvh: what stands in the way (what the
// plane is about to take away does not)
export const DEEP = 0.50;   // (so far under the plane nothing is drawn: the set)
const eyes = Z => { const a = -8 * (7.3 - Z) * Math.PI / 180, c = 3.5 * Math.cos(55 * Math.PI / 180), h = 3.5 * Math.sin(55 * Math.PI / 180); return [[0, 1.94, 3.33], [1.0, 2.2, 3.0], [-1.0, 1.7, 3.6], [0, 2.7, 2.4], [c * Math.sin(a), h, c * Math.cos(a)], [c * Math.sin(a + 0.35), h * 1.05, c * Math.cos(a + 0.35)], [c * Math.sin(a - 0.35), h * 0.92, c * Math.cos(a - 0.35)]]; };
export function seen(F, m, bvh, { z0 = -4.7, z1 = -7.4, step = 0.09, back = false, deep = DEEP, keep = () => false, veil = 0.035 } = {}) {
  const q = F.clusters(m), T = q.idx, out = []; let all = 0; for (let s = 0; s < T.length; s += 96) {
    const e = Math.min(T.length, s + 96), P = []; for (let f = s; f < e; f += 3) if (((f - s) / 3) % 3 === 0) { const i = T[f + (((f - s) / 3) % 3)], R = q.cut ? q.cut[2 * i] : 0; P.push([F.at(q.pos, i), F.at(q.nrm, i), R, R ? q.from[3 * i + 1] : q.pos[3 * i + 1]]); } all++;
    let on = P.some(([p]) => keep(p)) || q.kind[4 * T[s]] === PART.lump; for (let Z = z0; Z > z1 && !on; Z -= step) { const h = planeAt(Z), u = 10 ** Z / 2 / 4e-6; for (const [p, N, R, cy] of P) { if (cy - R > h || cy < h - deep || len(p) / u > 14.5) continue; for (const E of eyes(Z)) { const o = mul(E, u), d = sub(o, p), l = len(d), t = R ? 0.9 * (1 - clamp((h - cy) / R * 0.5 + 0.5)) : 0, a = dot(N, d) / l + t; if (a < (back ? -2 : -0.25)) continue; const x = mul(d, 1 / l), g = Math.min(l, (h - (R ? veil : 0) - p[1]) / (x[1] || 1e-9)); if (g <= 0.008 || !(bvh.ray(p[0] + N[0] * 1e-3, p[1] + N[1] * 1e-3, p[2] + N[2] * 1e-3, x[0], x[1], x[2], g - 6e-3, true) < g - 7e-3)) { on = true; break; } } if (on) break; } }
    if (on) out.push([s, e]);
  }
  const I = []; for (const [s, e] of out) for (let i = s; i < e; i++) I.push(T[i]); console.log(`  seen: ${out.length} of ${all} patches`); return F.picked(q, Uint32Array.from(I));
}
// the patches of 32 stored from the top down, so the set draws one run of them: from the first the plane has not passed to the
// last that is not in the dark yet
export const topDown = (F, m) => F.clusters(m, (p, n, i) => (m.cut && m.cut[2 * i] > 0 ? m.cut[2 * i] - m.from[3 * i + 1] : -p[1]));

const TILE = 256;
// the lamina, the felt that lines the inside of the wall: fine threads across each other, none quite straight, some missing. (Here
// some 25 nm apart and 7 thick; in life a denser felt of 3.5 nm threads, 14 nm deep.)
function felt(F) {
  const r = rng(414), n = 11, fam = [0, 1].map(() => Array.from({ length: n + 3 }, (_, i) => ({ y: i < n ? (i + 0.5 + 0.55 * (r() - 0.5)) / n : r(), w: [[1, r() * TAU, 0.014 * r()], [2, r() * TAU, 0.010 * r()], [3, r() * TAU, 0.006 * r()]], p: r() * TAU, on: r() > 0.12, k: 2 + Math.floor(3 * r()) })));
  const one = (f, u, v) => { let h = 0; for (const t of f) { if (!t.on) continue; let y = t.y; for (const [k, p, a] of t.w) y += a * Math.sin(TAU * k * u + p); let d = v - y; d -= Math.round(d); const q = d / 0.0135; if (q * q < 1) h = Math.max(h, Math.sqrt(1 - q * q) * 0.6 + 0.4 + 0.25 * Math.sin(TAU * t.k * u + t.p)); } return h; };
  return F.relief(TILE, (x, y) => Math.max(one(fam[0], x, y), one(fam[1], y, x)), 2.6);
}

// ================================================================= the envelope ==
// nm: d is how far a place is from the middle of the space between the two membranes, n its height over the middle of the wall, q
// its distance from the axis of the pore it belongs to: at a pore the two membranes are one, turned over
export const WALL = { gap: 20, half: 23.5, rim: 76, bore: 52.5 };
// where the pores stand (unit vectors from the nucleus's middle): 3,000, thrown by chance and never nearer each other than two can
// stand, thicker in some places and bare in others, the one by the focus where PL wants it, three pairs touching. near: those whose hole is real
export const pores = once(() => {
  const r = rng(3017), n = 3000, hero = norm(add(FN, mul(PL.nuc.heroPore, 1 / 4e-6))), pole = norm(FN), thick = noise3(88), P = [hero], g = 0.05, H = new Map(), key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)), put = p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }; put(hero);
  for (let i = 0; i < 90000 && P.length < n; i++) {
    let z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), p = [s * Math.cos(a), z, s * Math.sin(a)]; const far = dist(p, pole), d = 0.5 + 0.9 * thick(p[0] * 4.2, p[1] * 4.2, p[2] * 4.2); if (r() > clamp(0.25 + d, 0.12, 1)) continue;
    const m = far < 0.26 ? 0.0405 : 0.0345, c = cell(p); let ok = true; for (let x = -1; x < 2 && ok; x++) for (let y = -1; y < 2 && ok; y++) for (let w = -1; w < 2 && ok; w++) for (const q of H.get(key(c[0] + x, c[1] + y, c[2] + w)) || []) if (dist(p, q) < m) { ok = false; break; } if (ok) { P.push(p); put(p); }
  }
  const Q = P.map((p, i) => ({ p, hero: !i, far: dist(p, pole) })); Q.sort((a, b) => a.far - b.far);
  // (three pairs side by side: their holes keep their own rims)
  for (const k of [6, 15, 27]) { const a = Q[k], b = Q.filter(q => q !== a && !q.hero && !q.pair).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]; if (a.hero || !b) continue; b.p = norm(add(a.p, mul(norm(sub(b.p, a.p)), 154 * NM))); a.pair = b.pair = true; b.far = dist(b.p, pole); }
  Q.sort((a, b) => a.far - b.far); Q.forEach((q, i) => { const [x, y] = onb(q.p), w = r() * TAU; q.i = i; q.x = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); q.near = q.far < 0.24; q.s = 0.96 + 0.08 * r(); q.seed = i; }); return Q;
});
// the triangles of points on a ball whose edges pass the empty-circle test: their hull, a point at a time
function hull(P) {
  const F = []; let live = []; const add3 = (a, b, c) => { const N = cross(sub(P[b], P[a]), sub(P[c], P[a])), l = len(N) || 1e-30, f = { v: [a, b, c], n: mul(N, 1 / l), on: true }; f.d = dot(f.n, P[a]); F.push(f); live.push(f); };
  const most = f => { let b = 0, v = -1; for (let i = 0; i < P.length; i++) { const e = f(i); if (e > v) { v = e; b = i; } } return b; }; let a = 0, b = most(i => dist(P[i], P[a])), c = most(i => len(cross(sub(P[b], P[a]), sub(P[i], P[a])))), d; const vol = (i, j, k, l) => dot(cross(sub(P[j], P[i]), sub(P[k], P[i])), sub(P[l], P[i])); d = most(i => Math.abs(vol(a, b, c, i))); if (vol(a, b, c, d) > 0) [b, c] = [c, b]; add3(a, b, c); add3(a, c, d); add3(a, d, b); add3(b, d, c);
  for (let i = 0; i < P.length; i++) { if ([a, b, c, d].includes(i)) continue; const p = P[i], S = live.filter(f => f.n[0] * p[0] + f.n[1] * p[1] + f.n[2] * p[2] > f.d + 1e-12); if (!S.length) continue; const E = new Map(); for (const f of S) { f.on = false; for (let k = 0; k < 3; k++) E.set(f.v[k] * 1e5 + f.v[(k + 1) % 3], [f.v[k], f.v[(k + 1) % 3]]); } live = live.filter(f => f.on); for (const [k, [u, w]] of E) if (!E.has(w * 1e5 + u)) add3(u, w, i); }
  return live.map(f => f.v);
}
// the wall's tones, outside and in: soft clouds of two sizes, so that it is no even ball
const nW = noise3(77); export const skin = p => { const e = 0.5 + 0.7 * fbm(nW, p[0] * 9, p[1] * 9, p[2] * 9, 3), g = 0.5 + 0.8 * nW(p[0] * 2.3 + 9, p[1] * 2.3, p[2] * 2.3); return mix3(mix3(lin('#5a49a0'), lin('#8573c8'), clamp(e)), lin('#a07fc0'), 0.34 * smooth(0.45, 0.95, g)); };
export const lining = p => { const e = 0.5 + 0.7 * fbm(nW, p[0] * 9, p[1] * 9, p[2] * 9, 3); return mix3(lin('#4a3f86'), lin('#6a5cae'), clamp(e)); };
// one skin: the outer face, the way round every rim near by, the inner face. dense: how close its points lie
export function envelope(F) {
  const Q = pores(), near = Q.filter(q => q.near), pole = norm(FN), r = rng(12), P = [], own = [], rings = [], at = (q, rad, a, h) => { const y = cross(q.p, q.x), s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))); return [s, rad * NM, 1 + h * NM]; }, on = (q, rad, a) => { const [s, d] = at(q, rad, a, 0); return norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); };
  near.forEach((q, k) => { const w = widest(sub(q.p, FN), 105 * NM), n = q.n = clamp(Math.round(1.55 * Math.sqrt(w) / 2) * 2, 12, 40); q.a0 = P.length; rings.push(q); for (let i = 0; i < n; i++) { P.push(on(q, WALL.rim, i / n * TAU)); own.push(k); } });
  const clear = (p, m) => near.every(q => dist(p, q.p) > m); near.forEach((q, k) => { const n = q.n / 2; for (let i = 0; i < n; i++) { const p = on(q, 100, (i + 0.5) / n * TAU); if (near.every((e, j) => j === k || dist(p, e.p) > 104 * NM)) { P.push(p); own.push(-1); } } });
  // the rest: scattered, closer near the focus, never two at one place (the lower half is never seen: wide apart)
  const gap = p => { const d = dist(p, pole), y = p[1] - FN[1]; return clamp(0.026 + 0.10 * Math.max(0, d - 0.1), 0.026, y < -0.55 ? 0.3 : 0.062); };
  const H = new Map(), g = 0.03, key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)); P.forEach(p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); });
  for (let i = 0; i < 160000; i++) { let p; if (i < 30000) { const u = onb(pole), a = r() * TAU, s = 0.45 * Math.sqrt(r()); p = norm(add(pole, add(mul(u[0], s * Math.cos(a)), mul(u[1], s * Math.sin(a))))); } else { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); p = [s * Math.cos(a), z, s * Math.sin(a)]; } const m = gap(p), c = cell(p), w = Math.ceil(m / g); let ok = dist(p, pole) > 0.3 || clear(p, 96 * NM); for (let a = -w; a <= w && ok; a++) for (let b = -w; b <= w && ok; b++) for (let d = -w; d <= w && ok; d++) for (const q of H.get(key(c[0] + a, c[1] + b, c[2] + d)) || []) if (dist(p, q) < m) { ok = false; break; } if (!ok) continue; P.push(p); own.push(-1); const k = key(...c); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }
  const T = hull(P).filter(t => !(own[t[0]] >= 0 && own[t[0]] === own[t[1]] && own[t[1]] === own[t[2]]));
  const pos = [], nrm = [], from = [], idx = [], kind = []; const tilt = p => { const [a, b] = onb(p), e = 0.01, g = d => (wav(norm(mad(p, d, e))) - wav(norm(mad(p, d, -e)))) / (2 * e); return norm(mad(mad(p, a, -g(a)), b, -g(b))); };
  // each face's triangles belong to the pore nearest to them, a corner on a rim to its own: the set closes that hole where the plane comes near
  const face = (h, sg, part) => { const M = new Map(), get = (v, k) => { const id = v * 64 + k + 1; if (!M.has(id)) { M.set(id, pos.length / 3); pos.push(...sub(mul(P[v], wav(P[v]) + h * NM), FN)); nrm.push(...mul(tilt(P[v]), sg)); from.push(...(k < 0 ? sub(mul(FN, -1), FN) : sub(near[k].p, FN))); kind.push(part); } return M.get(id); };
    for (const t of T) { const m = norm(add(add(P[t[0]], P[t[1]]), P[t[2]])); let k = -1; if (dist(m, pole) < 0.34) { let b = 0.075; near.forEach((q, j) => { const d = dist(m, q.p); if (d < b) { b = d; k = j; } }); } const v = t.map(i => get(i, own[i] >= 0 ? own[i] : k)); idx.push(...(sg > 0 ? v : [v[0], v[2], v[1]])); } };
  face(WALL.half, 1, PART.outer); face(-WALL.half, -1, PART.inner);
  near.forEach((q, k) => { const R = q.n > 24 ? 8 : q.n > 16 ? 6 : 4, o = pos.length / 3, y = cross(q.p, q.x); for (let j = 0; j <= R; j++) { const f = Math.PI * j / R, rad = WALL.rim - WALL.half * Math.sin(f), h = WALL.half * Math.cos(f); for (let i = 0; i < q.n; i++) { const a = i / q.n * TAU, s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))), d = rad * NM, u = norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); pos.push(...sub(mul(u, 1 + h * NM), FN)); nrm.push(...norm(add(mul(u, Math.cos(f)), mul(s, -Math.sin(f))))); from.push(...sub(q.p, FN)); kind.push(j < R / 2 ? PART.outer : PART.inner); } } for (let j = 0; j < R; j++) for (let i = 0; i < q.n; i++) { const a = o + j * q.n + i, b = o + j * q.n + (i + 1) % q.n; idx.push(a, b, a + q.n, b, b + q.n, a + q.n); } });
  // (its own map, without a seam where anyone looks: angle and way from the focus's side, in turns of the ball)
  const [ea] = onb(pole), eb = cross(pole, ea), uv = [], tan = []; for (let i = 0; i < pos.length; i += 3) { const p = norm(add([pos[i], pos[i + 1], pos[i + 2]], FN)), x = dot(p, ea), y = dot(p, eb), l = Math.hypot(x, y) || 1e-9, t = Math.atan2(l, dot(p, pole)) / TAU; uv.push(0.5 + t * x / l, 0.5 + t * y / l); tan.push(...norm(mad(ea, p, -x))); }
  const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), uv, tan }); const n3 = noise3(77);
  let s = 0; for (let f = pos.length ? m.idx.length - 6 : 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])); s += dot(cross(sub(b, a), sub(c, a)), F.at(m.nrm, m.idx[f])); } if (s < 0) console.log('! the rims are turned');
  F.paint(m, (p, N, i) => { const o = kind[i] === PART.outer, q = dist(p, F.at(m.from, i)) / NM, k = smooth(105, 60, q); return { col: mix3(o ? skin(p) : lining(p), lin(o ? '#a797dc' : '#9486c4'), 0.45 * k), rough: o ? 0.62 : 0.70, wet: o ? 0.24 : 0.18, part: kind[i], grain: o ? 6 : 3, strength: o ? 0.45 : 0.85 }; });
  return m;
}

// ================================================================= the pores ==
// nm, up the axis outwards. Every arm, lobe and thread is a tube round its own middle line, closed at both ends. Where the plane crosses
// one, the set slides what stands over it down along the tube onto the plane: a true section (cut[1]: how far over the plane its
// face lies, so that two that run into each other do not fight)
function tubes() {
  const pos = [], nrm = [], from = [], cut = [], idx = [], col = [], part = [], uv = [], tan = [], ao = []; let made = 0;
  const tube = (P, R, S, c, { flat = 1, open = false, shade = null } = {}) => {   // P: places, R: radii, S: corners, c: a colour or one a place; flat: how wide against high
    let u = null, o0 = -1, s = 0, T = null, v0 = 0, C = null, A = 1; const n = P.length, lift = (0.15 + 0.12 * (made++ % 5)) * NM, put = (p, d, q, r) => { uv.push(s / 150 / LAPS, v0 / LAPS); tan.push(...T); pos.push(...mul(p, NM)); nrm.push(...d); from.push(...mul(q, NM)); cut.push(r * NM, lift); col.push(C); part.push(PART.pore); ao.push(A); };
    for (let j = 0; j < n; j++) {
      C = Array.isArray(c[0]) ? c[Math.min(j, c.length - 1)] : c; A = shade ? shade[j] : 1; T = norm(sub(P[Math.min(n - 1, j + 1)], P[Math.max(0, j - 1)])); if (j) s += dist(P[j], P[j - 1]); u = u || norm(cross(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); u = norm(mad(u, T, -dot(u, T))); const v = cross(T, u), o = pos.length / 3, end = j === 0 ? -0.6 : j === n - 1 ? 0.6 : 0;
      for (let i = 0; i < S; i++) { v0 = i / S; const a = (i + 0.5 * (j % 2)) / S * TAU, d = add(mul(u, Math.cos(a) * flat), mul(v, Math.sin(a) / flat)); put(mad(P[j], d, R[j]), norm(add(mul(u, Math.cos(a) / flat), mul(v, Math.sin(a) * flat))), P[j], R[j] * Math.max(flat, 1 / flat)); }
      if (j) for (let i = 0; i < S; i++) { const a = o0 + i, b = o0 + (i + 1) % S, x = o + i, y = o + (i + 1) % S; if (j % 2) idx.push(a, b, x, b, y, x); else idx.push(a, b, y, a, y, x); }
      if (end && !open) { const t = pos.length / 3; put(mad(P[j], T, Math.sign(end) * R[j] * 0.75), mul(T, Math.sign(end)), P[j], R[j]); for (let i = 0; i < S; i++) { if (end < 0) idx.push(t, o + (i + 1) % S, o + i); else idx.push(t, o + i, o + (i + 1) % S); } }
      o0 = o;
    }
  };
  const done = (F, sh = 1) => { const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), cut, uv, tan }); m.nrm = Float32Array.from(nrm); const n3 = noise3(5); F.paint(m, (p, N, i) => { const k = 0.5 + 0.6 * n3(p[0] * 600, p[1] * 600, p[2] * 600), q = Math.hypot(p[0], p[2]) / NM; return { col: mul(typeof col[i] === 'string' ? lin(col[i]) : col[i], 0.88 + 0.22 * k), rough: 0.50, wet: 0.34, part: part[i], grain: 7, strength: 0.55, ao: ao[i] * (1 - 0.35 * sh * smooth(46, 34, q) * smooth(24, 6, Math.abs(p[1] / NM))) }; }); return m; };
  return { tube, done, pos, nrm, from, cut, idx, col, part, uv, tan, ao };
}
const ring8 = fn => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, at = (r, t, h) => [r * Math.cos(a + t), h, r * Math.sin(a + t)]; fn(at, k); } };
const tone = (a, b, t) => mix3(lin(a), lin(b), t), PALE = '#d9cdf0', MID = '#a896d8', VIOLET = '#7f6cbc', ROSE = '#93789f', DUSK = '#5b4a8c';
// its body as lumps of protein, a tree like the chromatin's (nucleus-chrom.mjs): two face rings of eight spokes, head over tail, and the inner
// ring, eight pairs of lobes with a slit in a pair and a wide gap to the next. Nanometres; a lump's tone runs from dusk to pale
export const poreLumps = once(() => {
  const r = rng(8), L = [[], [], []], j = v => (r() - 0.5) * v, put = (l, p, R, tone, up, ao = 1, m = [0, 1, 0], f = 1) => { L[l].push({ p, r: R, tone, up, ao, m, flat: f }); return L[l].length - 1; };
  ring8((at, k) => {
    for (const sg of [1, -1]) {
      const H = sg > 0 ? 25 : 21, hi = sg > 0 ? 0.86 : 0.52, big = put(2, at(53, 0.12, sg * H), 14.5, hi - 0.14, -1, 0.85);
      // a spoke: a thick body that rises from under the one before and dives under the next, and a second arm outwards
      for (const [q, t, h, R, c, o] of [[54, -0.20, H - 1, 9.0, hi - 0.24, 0.62], [50, 0.10, H + 5, 10.2, hi, 1], [47.5, 0.40, H + 1, 8.4, hi - 0.10, 0.80], [61, 0.24, H - 2, 7.4, hi - 0.22, 0.72], [46, 0.14, sg * 0 + 13, 7.4, hi - 0.34, 0.45]]) {
        const e = put(1, at(q, t, sg * h), R, c, big, o); for (const [x, y, z] of [[0.55, 0.10, 0.35], [-0.50, 0.25, 0.30], [0.05, 0.45, -0.45], [0.10, -0.40, 0.45]]) { const d = norm([x + j(0.5), sg * (y + j(0.3)), z + j(0.5)]), u = [at(1, t, 0)[0], 0, at(1, t, 0)[2]], w = [-u[2], 0, u[0]], v = add(add(mul(u, d[0]), mul(w, d[2])), [0, d[1], 0]); put(0, mad(at(q, t, sg * h), v, R * 0.52), R * (0.60 + j(0.10)), clamp(c + j(0.16)), e, clamp(o * (0.80 + 0.35 * sg * v[1])), norm([j(1), 1, j(1)]), 0.86); }
      }
    }
    const big = put(2, at(41, 0.13, 0), 12.5, 0.50, -1, 0.42); for (const [a, h, c] of [[-0.02, 1, 0.70], [0.28, -1.5, 0.56]]) for (const sg of [1, -1]) { const p = at(38.5, a, h + sg * 7), e = put(1, p, 7.6, c, big, 0.50); for (let i = 0; i < 3; i++) put(0, add(p, [j(4), sg * (i - 1) * 5.2, j(4)]), 5.0 + j(0.8), clamp(c + j(0.16)), e, 0.55, norm([j(1), 1, j(1)]), 0.86); }
  }); return L;
});
// a ribosome, 28 nm: the large half and the small one with its beak, dull
export const riboLumps = once(() => [[[[-2, 9, 0], 11.5, 0.42, 0.75], [[6, 12, 4], 8.6, 0.50, 0.9], [[-5, 21.5, 1], 7.4, 0.66, 1], [[4.5, 22.5, -2], 6.4, 0.62, 1]].map(([p, r, tone, ao], i) => ({ p, r, tone, ao, up: -1, m: norm([0.2 * i, 1, 0.1]), flat: 0.9 }))]);
// what is thin on it stays tubes: eight threads outside, a basket of eight arms within, each a little bent, to a small uneven ring. fine: near by
function struts(F, fine) {
  const G = tubes(), r = rng(8); ring8((at, k) => {
    const w = () => (r() - 0.5) * 1.6, j = () => r() - 0.5, a = j() * 0.8, b = j() * 0.9, c = 9 * r(), e = 0.30 * j(), f = 5 * j(), d = 5 * j(), S = fine ? 5 : 3, few = P => (fine ? P : [P[0], P[3], P[5]]), g = k * 2.1, y = t => -86 + 2.2 * Math.sin(t * 2 + g);
    if (fine) G.tube([at(48, 0.12, 27), at(48, 0.12 + a * 0.3, 41), at(44 - c * 0.5, 0.12 + a * 0.8, 49), at(42 - c, 0.12 + a + b * 0.4, 57), at(40 - c * 0.4, 0.12 + a + b, 64 + 4 * w())], [2.7, 2.0, 1.7, 1.5, 1.0], S, [tone(ROSE, MID, 0.4), lin(ROSE), lin(ROSE), lin(ROSE), lin(ROSE)]);
    G.tube(few([at(48, 0.1, -20), at(48.5 + f * 0.5, 0.1 + e * 0.6, -38), at(43 + f, 0.1 + e, -52), at(34 + f * 0.6, 0.11 + e * 0.8, -67 + d * 0.4), at(26, 0.12 + e * 0.3, -80 + d), at(23.5, 0.12, -86 + d)]), few([2.9, 2.2, 1.9, 1.9, 2.1, 2.7]), S, few([lin(DUSK), tone(ROSE, DUSK, 0.5), lin(ROSE), lin(ROSE), lin(ROSE), lin(ROSE)]), { open: !fine });
    G.tube(fine ? [at(23 + d * 0.2, 0.10, y(0)), at(22.5, 0.12 + TAU / 24, y(0.4)), at(23, 0.12 + TAU / 12, y(0.8)), at(23.2, 0.14 + TAU / 8, y(1))] : [at(23, 0.10, y(0)), at(23, 0.14 + TAU / 8, y(1))], fine ? [2.6, 2.2, 2.4, 2.6] : [2.6, 2.6], S, tone(ROSE, DUSK, 0.2), { open: !fine });
  }); return G.done(F, 0);
}
// a face ring with eight swellings, for the picture of it from afar
function face(F) {
  const G = tubes(), S = 16, rows = [[67.5, 22, 0.1], [58, 36.5, 0.9], [47, 36.5, 0.9], [38, 25, 0]], o = G.pos.length / 3; rows.forEach(([r, h, c], j) => { for (let i = 0; i < S; i++) { const a = i / S * TAU, b = 0.5 + 0.5 * Math.cos(8 * a), e = j > 0 && j < 3 ? 1 : 0, R = r + e * 1.2 * (b - 0.5), y = h - e * 6.0 * (1 - b), q = [53 * Math.cos(a) * NM, 28 * NM, 53 * Math.sin(a) * NM]; G.pos.push(R * Math.cos(a) * NM, y * NM, R * Math.sin(a) * NM); G.nrm.push(0, 1, 0); G.uv.push(0.4 * i / S / LAPS, 0.1 * j / LAPS); G.tan.push(-Math.sin(a), 0, Math.cos(a)); G.from.push(...q); G.cut.push(18 * NM, 0); G.col.push(mix3(lin(VIOLET), lin(PALE), c * (0.35 + 0.65 * b))); G.ao.push(j === 3 ? 0.35 : 0.7 + 0.3 * b); G.part.push(PART.pore); if (j) { const x = o + (j - 1) * S + i, y2 = o + (j - 1) * S + (i + 1) % S; G.idx.push(x, x + S, y2, y2, x + S, y2 + S); } } });
  const s = G.idx.length, t = [0, 1, 2].map(k => { const i = G.idx[k]; return G.pos.slice(3 * i, 3 * i + 3); }); if (cross(sub(t[1], t[0]), sub(t[2], t[0]))[1] < 0) for (let f = 0; f < s; f += 3) [G.idx[f + 1], G.idx[f + 2]] = [G.idx[f + 2], G.idx[f + 1]];
  { const m = F.mesh(G.pos, G.idx); F.normals(m, true); for (let i = 0; i < 4 * S * 3; i++) G.nrm[i] = m.nrm[i]; } return G.done(F, 0);
}
// what it is from afar, a picture from straight above: slopes (r, g) and how light it is against the skin round it (b: 106 as light, its copies' tint is 1.6 times the skin's)
function poreTop(F) { const h = 74 * NM, m = face(F), T = F.tile([m], { size: 96, box: [-h, -h, h, h] }), D = T.nrm.data; for (let i = 0; i < 96 * 96; i++) { const x = (i % 96) - 47.5, y = Math.floor(i / 96) - 47.5, r = Math.hypot(x, y) / 48 * 74, a = Math.atan2(y, x), up = T.high[i] / NM; D[4 * i + 2] = r < 40 ? 14 : up < 0 ? 106 : Math.round(96 + 120 * smooth(26, 38, up)); if (r > 67) { D[4 * i] = D[4 * i + 1] = 128; D[4 * i + 2] = 106; } } return T.nrm; }
// from afar: a round place on the skin that the shader paints (8 corners), or a square one
function poreDot(F, n) { const h = n > 4 ? 28 : 26, q = 74, w = n > 4 ? 69 / Math.cos(Math.PI / n) : q * Math.SQRT2, pos = [], uv = [], idx = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, x = w * Math.cos(a), z = w * Math.sin(a); pos.push(...mul([x, h, z], NM)); uv.push(clamp(0.5 + x / q / 2), clamp(0.5 + z / q / 2)); if (i > 1) idx.push(0, i, i - 1); } const y = Array.from({ length: 3 * n }, (_, i) => +(i % 3 === 1)), m = F.mesh(pos, idx, { nrm: y, from: new Array(3 * n).fill(0), fromN: y, cut: new Array(2 * n).fill(0), uv, tan: y.map((_, i) => +(i % 3 === 0)) }); return F.paint(m, () => ({ col: [1, 1, 1], rough: 0.62, wet: 0.24, part: PART.dot, grain: 4, strength: 1 })); }
// the wall's waves as a table the cut looks up (sets/nucleus.js): 96 by 96, over x and z of a direction from -0.9 to 0.9, its upper half; 1/wav^2 - 1
const waves = () => { const N = 96, n = N * N / 4, pos = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = 1.8 * ((i + .5) / N - .5), z = 1.8 * ((j + .5) / N - .5), y = Math.sqrt(Math.max(0, 1 - x * x - z * z)); pos[N * j + i] = 1 / wav(norm([x, y, z])) ** 2 - 1; } return { of: 'nuc.pore', n, pos, quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) }; };
const poreAt = F => { const out = []; for (const q of pores()) { if (q.p[1] < -0.2) continue; const y = q.p, z = cross(q.x, y), p = sub(mul(q.p, wav(q.p)), FN); out.push({ p, q: quatBasis(q.x, y, z), s: q.s, tint: [...mul(skin(p), 1.6).map(v => Math.min(1, v)), q.near ? 0.8 : 1] }); } return F.crowd(out, { of: 'nuc.pore' }); };
// ribosomes on the outer membrane near the focus, thinner on the ground the further off
const riboAt = F => { const r = rng(28), Q = pores().filter(q => q.far < 0.3), pole = norm(FN), put = [], out = []; for (let i = 0; i < 9000 && put.length < 170; i++) { const [a, b] = onb(pole), t = r() * TAU, d = 0.20 * Math.sqrt(r()); if (r() < smooth(0.08, 0.20, d)) continue; let p = norm(add(pole, add(mul(a, d * Math.cos(t)), mul(b, d * Math.sin(t))))); if (put.length && r() < 0.55) { const o = put[Math.floor(r() * put.length)], [x, y] = onb(o); p = norm(add(o, add(mul(x, 30 * NM * Math.cos(t)), mul(y, 30 * NM * Math.sin(t))))); } if (Q.some(q => dist(q.p, p) < 86 * NM) || put.some(q => dist(q, p) < 28.5 * NM)) continue; put.push(p); const [x] = onb(p), w = r() * TAU, y = cross(p, x), X = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); out.push({ p: sub(mul(p, 1 + 22 * NM), FN), q: quatBasis(X, norm(add(p, mul(onb(p)[1], 0.5 * (r() - 0.5)))), cross(X, p)), s: 0.84 + 0.20 * r(), tint: [1, 1, 1, 1] }); } return F.crowd(out, { of: 'nuc.lump' }); };

// ================================================================ the chromosomes: from nanometres to model units ==
// how open a place is, all that stands over it counted (nanometres)
function open_(F, m, bvh, reach, rays = 40, floor = 0) {
  const n = F.count(m), r = rng(3); for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), N = F.at(m.nrm, i), [a, b] = onb(N), w = r() * TAU; let occ = 0; for (let k = 0; k < rays; k++) { const q = Math.sqrt((k + .5) / rays), t = k * 2.399963 + w, z = Math.sqrt(1 - q * q), x = q * Math.cos(t), y = q * Math.sin(t), d = [0, 1, 2].map(e => a[e] * x + b[e] * y + N[e] * z), h = bvh.ray(p[0] + N[0] * 1.5, p[1] + N[1] * 1.5, p[2] + N[2] * 1.5, d[0], d[1], d[2], reach, false); if (h < reach) occ += 1 - (h / reach) ** 2; } m.ao[i] = Math.max(floor, 1 - occ / rays); }
  F.smoothed(m, [m.ao], 1); for (let i = 0; i < n; i++) m.sun[i] = 0.10 + 0.90 * smooth(0.15, 0.75, m.ao[i]); return m;
}
const small = m => { for (const k of ['pos', 'from', 'thick']) if (m[k]) for (let i = 0; i < m[k].length; i++) m[k][i] *= NM; return m; };
function dyeBed(F, m) {
  open_(F, m, F.bvh(m), 300);
  F.paint(m, (p, N, i) => { const c = C.colourAt(p[0], p[1], p[2]); return { col: c.col, rough: 0.80, wet: 0.10, part: c.in_ ? PART.lump : PART.bed, grain: 2, strength: 1 }; }); return m;
}
// a lump by itself, a ball: what the lists of lumps are copies of (the set draws each as a fan that faces you)
function ball(F) { const pos = [0, 1, 0], idx = [], S = 10, R = 5; for (let j = 1; j < R; j++) for (let i = 0; i < S; i++) { const a = i / S * TAU, b = j / R * Math.PI; pos.push(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); } pos.push(0, -1, 0); const n = pos.length / 3 - 1, at = (j, i) => 1 + (j - 1) * S + i % S; for (let i = 0; i < S; i++) { idx.push(0, at(1, i + 1), at(1, i), n, at(R - 1, i), at(R - 1, i + 1)); for (let j = 1; j < R - 1; j++) idx.push(at(j, i), at(j, i + 1), at(j + 1, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)); } const m = F.mesh(pos.map(v => v * 6 * NM), idx, { nrm: pos.slice() }); return F.paint(m, () => ({ col: lin(C.OURS), rough: 0.8, wet: 0.1, part: PART.bead, grain: 2, strength: 1 })); }

export default {
  file: 'nucleus', unit: 4e-6, uses: ['../../data/dna.bin'], sun: null,
  models: {
    'nuc.shell': {
      f32: true,
      mat: { family: 'lacquer', grain: true }, close: { px: 1200, seat: 1.4, Z: -5.2 }, levels: [{ tris: 22000, px: 8 }], closed: undefined, seen: ['two membranes and the turn between them', 'holes that are holes'],
      build(F) { const m = envelope(F); console.log('  envelope', F.tris(m)); m.ao.fill(1); return { mesh: [topDown(F, seen(F, m, F.bvh(m), { z0: -4.2, back: true, deep: 3 }))] }; },
    },
    'nuc.pore': {   // what is thin on it, near by and further off, and what it is from afar; its body is lumps (nuc.lump)
      mat: { family: 'lacquer', grain: true }, close: { px: 600, seat: 1.2, Z: -6.5 }, levels: [{ tris: 1300, px: 300 }, { tris: 200, px: 75 }, { tris: 6, px: 13 }, { tris: 2, px: 1.5 }], closed: undefined, morph: false, seen: ['the basket', 'eight threads'],
      build(F) { const L = [struts(F, true), struts(F, false), poreDot(F, 8), poreDot(F, 4)]; return { mesh: L, crowds: { 'nuc.pores': poreAt(F), 'nuc.waves': waves() }, maps: { 'nuc.dot': { nrm: poreTop(F), q: 0.9 } } }; },
    },
    'nuc.bed': {   // the chromosomes from afar, and the dark ground under their heaps: one relief that fills the nucleus from wall to wall
      f32: true,
      mat: { family: 'dry', grain: true }, close: { px: 1000, seat: 1.2, Z: -5.6 }, levels: [{ tris: 13000, px: 8 }], closed: undefined, seen: ['patches that fill it, their borders ragged', 'one warmer than the others', 'a hollow by the way down'],
      build(F) { const m = C.bedMesh(F, wav, 13000); dyeBed(F, m); return { mesh: [F.clusters(small(m))], maps: { 'nuc.chain': { nrm: C.beadTile(512), q: 0.86 }, 'nuc.felt': { nrm: felt(F), q: 0.8 } } }; },
    },
    'nuc.lump': {   // the chain itself, lump by lump: a heap of it in four sizes of lump (and where the heaps lie), and the piece round the focus
      mat: { family: 'dry', grain: true }, close: { px: 60, seat: 1.2, Z: -6.8 }, levels: [{ tris: 100, px: 8 }], closed: undefined, seen: ['a ball'],
      build(F) { return { mesh: [ball(F)], crowds: { 'nuc.ribos': riboAt(F), ...C.crowds('nuc.ribo', riboLumps()), ...C.crowds('nuc.body', poreLumps()), 'nuc.heaps': C.heapCrowd(wav), ...C.crowds('nuc.heap', C.heap()), ...C.crowds('nuc.near', C.near()) } }; },
    },
  },
};
