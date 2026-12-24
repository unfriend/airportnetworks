// The nucleus (scene S8): its envelope of two membranes with the pores through it, and the chromosomes that fill it.
// node tools/forms/run.mjs packages/dive3/src/models/nucleus.mjs
// A model unit is the nucleus's radius, 4 micrometres; the origin is the focus (PL.nuc: 0.95 of the radius out, at the skin).
// Real: the envelope's two membranes, about 7 nm each, 40 nm apart, one skin that turns over at every pore; the pore of living
// cells, 105 nm wide at the membrane with a channel of 57 nm, 37 nm tall outside and 29 inside (Schuller and others 2021), three
// rings of eight (Mosalaganti and others 2022), eight threads outside and a basket of eight inside; some 3,000 pores, one every
// 0.28 micrometres. The chromosomes: models/nucleus-chrom.mjs (nanometres there; here they are put into model units).
// Only the envelope is ever cut. A corner of a pore, and of the wall round it, knows the middle of its pore (from): all of a pore shrinks as one before the
// plane comes. A corner of the bed keeps in cut[0] a tenth of how much of the plane's height it goes along with, in cut[1] how far the wall stands from a
// true ball over there. Not made: the threads on a pore's outside and the ribosomes (at their true size they were crumbs and scratches on the wall).
import { PL } from '../sets/places.js';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, lin, rng, noise3, fbm, onb, quatBasis } from '../../../../tools/forms/math.mjs';
import * as C from './nucleus-chrom.mjs';
import * as K from './nucleus-crumb.mjs';

export const NM = 1 / 4000, FN = PL.nuc.DNUC.Fn, YAW = -121.6 * Math.PI / 180;   // (the page's fixed turn of the DNA, dnaYaw() in sets/chromatin.js)
// how far out the wall stands in a direction (a unit vector from the nucleus's middle), 1 the ball: low soft waves of 1.5 to 2 %,
// and none within a fifth of a turn of the way down, where the set's own sum of the wall takes it for a true ball
export const wav = (() => { const n = noise3(151), pole = norm(FN); return d => 1 + 0.034 * (n(d[0] * 1.5 + 4, d[1] * 1.5, d[2] * 1.5) + 0.35 * n(d[0] * 3.4, d[1] * 3.4 + 2, d[2] * 3.4)) * smooth(0.30, 0.75, dist(d, pole)); })();
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
// parts (kind.x)
export const PART = { bed: 0, outer: 1, inner: 2, pore: 3, ring: 4, lump: 9, dot: 11 };
// the plane's height over the focus at Z (model units), and the Z it stands at h
const planeAt = Z => Math.min(0.4 * 10 ** Z / 2, 2.27e-6) / 4e-6;

// how wide (px, seen from round you) a thing of `size` at p (from the focus) is at its widest while it can be seen: before the
// plane has passed it and before the haze shuts (8 to 14 units off)
const SEAT = [0, 0.7 / 0.36, 1.2 / 0.36], SEATL = Math.hypot(...SEAT);
export function widest(p, size, z0 = -4.6, z1 = -7.4) { let best = 0; for (let Z = z0; Z > z1; Z -= 0.05) { const u = 10 ** Z / 2 / 4e-6; if (p[1] - size / 2 > planeAt(Z) || len(p) / u > 11) continue; best = Math.max(best, (1 - 0.72 * smooth(0.08, 0.30, planeAt(Z) - p[1])) * size / u * 370 * SEATL / Math.max(0.6, dist(mul(p, 1 / u), SEAT))); } return best; }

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

// ================================================================= the envelope ==
export const WALL = { half: 23.5 };
// where the pores stand (unit vectors from the nucleus's middle): 3,000, thrown by chance and never nearer each other than two can
// stand, thicker in some places and bare in others, the one by the focus where PL wants it, three pairs touching. near: those with a shade of their own on the wall
export const pores = once(() => {
  const r = rng(3017), n = 3000, hero = norm(add(FN, mul(PL.nuc.heroPore, 1 / 4e-6))), pole = norm(FN), thick = noise3(88), P = [hero], g = 0.05, H = new Map(), key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)), put = p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }; put(hero);
  for (let i = 0; i < 90000 && P.length < n; i++) {
    let z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), p = [s * Math.cos(a), z, s * Math.sin(a)]; const far = dist(p, pole), d = 0.5 + 0.9 * thick(p[0] * 4.2, p[1] * 4.2, p[2] * 4.2); if (r() > clamp(0.25 + d, 0.12, 1)) continue;
    const m = far < 0.26 ? 0.0405 : 0.0345, c = cell(p); let ok = true; for (let x = -1; x < 2 && ok; x++) for (let y = -1; y < 2 && ok; y++) for (let w = -1; w < 2 && ok; w++) for (const q of H.get(key(c[0] + x, c[1] + y, c[2] + w)) || []) if (dist(p, q) < m) { ok = false; break; } if (ok) { P.push(p); put(p); }
  }
  const Q = P.map((p, i) => ({ p, hero: !i, far: dist(p, pole) })); Q.sort((a, b) => a.far - b.far);
  // (three pairs side by side: their holes keep their own rims)
  for (const k of [6, 15, 27]) { const a = Q[k], b = Q.filter(q => q !== a && !q.hero && !q.pair).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]; if (a.hero || !b) continue; b.p = norm(add(a.p, mul(norm(sub(b.p, a.p)), 154 * NM))); a.pair = b.pair = true; b.far = dist(b.p, pole); }
  Q.sort((a, b) => a.far - b.far); Q.forEach((q, i) => { const [x, y] = onb(q.p), w = r() * TAU; q.i = i; q.x = add(mul(x, Math.cos(w)), mul(y, Math.sin(w))); q.near = q.far < 0.24; q.s = 0.92 + 0.16 * r(); q.seed = i; }); return Q;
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
// one skin twice: the outer face and the inner one, both whole: a pore is a piece of its own that sits in them (lips), and all the wall has of it is the shade round its foot
// (corners at SHADE's two distances, nm; `from`: whose shade it is, so that the set can take it away with the pore)
const SHADE = [70, 112];
export function envelope(F) {
  const Q = pores(), near = Q.filter(q => q.near), pole = norm(FN), r = rng(12), P = [], own = [], dark = [], on = (q, rad, a) => { const y = cross(q.p, q.x), s = add(mul(q.x, Math.cos(a)), mul(y, Math.sin(a))), d = rad * NM; return norm(add(mul(q.p, Math.cos(d)), mul(s, Math.sin(d)))); };
  near.forEach((q, k) => SHADE.forEach((rad, l) => { for (let i = 0; i < 12; i++) { const p = on(q, rad, (i + l / 2) / 12 * TAU); let b = 1e9; near.forEach((e, j) => { if (j !== k) b = Math.min(b, dist(p, e.p) / NM); }); if (b < (l ? 100 : 60)) continue; P.push(p); own.push(k); dark.push(l ? 0 : 1); } }));
  // the rest: scattered, closer near the focus, never two at one place (the lower half is never seen: wide apart)
  const gap = p => { const d = dist(p, pole), y = p[1] - FN[1]; return clamp(0.034 + 0.10 * Math.max(0, d - 0.1), 0.034, y < -0.55 ? 0.3 : 0.062); }, clear = p => near.every(q => dist(p, q.p) > 122 * NM);
  const H = new Map(), g = 0.034, key = (a, b, c) => a + ',' + b + ',' + c, cell = p => p.map(v => Math.floor(v / g)); P.forEach(p => { const k = key(...cell(p)); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); });
  for (let i = 0; i < 160000; i++) { let p; if (i < 30000) { const u = onb(pole), a = r() * TAU, s = 0.45 * Math.sqrt(r()); p = norm(add(pole, add(mul(u[0], s * Math.cos(a)), mul(u[1], s * Math.sin(a))))); } else { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); p = [s * Math.cos(a), z, s * Math.sin(a)]; } const m = gap(p), c = cell(p), w = Math.ceil(m / g); let ok = dist(p, pole) > 0.3 || clear(p); for (let a = -w; a <= w && ok; a++) for (let b = -w; b <= w && ok; b++) for (let d = -w; d <= w && ok; d++) for (const q of H.get(key(c[0] + a, c[1] + b, c[2] + d)) || []) if (dist(p, q) < m * (dist(p, pole) < .3 ? .8 : 1)) { ok = false; break; } if (!ok) continue; P.push(p); own.push(-1); dark.push(0); const k = key(...c); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }
  const T = hull(P), pos = [], nrm = [], from = [], idx = [], kind = [], ao = [], n = P.length; const tilt = p => { const [a, b] = onb(p), e = 0.01, g = d => (wav(norm(mad(p, d, e))) - wav(norm(mad(p, d, -e)))) / (2 * e); return norm(mad(mad(p, a, -g(a)), b, -g(b))); };
  for (const sg of [1, -1]) { const o = pos.length / 3; P.forEach((p, i) => { pos.push(...sub(mul(p, wav(p) + sg * WALL.half * NM), FN)); nrm.push(...mul(tilt(p), sg)); from.push(...sub(own[i] < 0 ? p : near[own[i]].p, FN)); kind.push(sg > 0 ? PART.outer : PART.inner); ao.push(dark[i] ? .40 : 1); }); for (const t of T) idx.push(...(sg > 0 ? t : [t[0], t[2], t[1]]).map(v => o + v)); }
  // (its own map, without a seam where anyone looks: angle and way from the focus's side, in turns of the ball)
  const [ea] = onb(pole), eb = cross(pole, ea), uv = [], tan = []; for (let i = 0; i < pos.length; i += 3) { const p = norm(add([pos[i], pos[i + 1], pos[i + 2]], FN)), x = dot(p, ea), y = dot(p, eb), l = Math.hypot(x, y) || 1e-9, t = Math.atan2(l, dot(p, pole)) / TAU; uv.push(0.5 + t * x / l, 0.5 + t * y / l); tan.push(...norm(mad(ea, p, -x))); }
  const m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), uv, tan });
  F.paint(m, (p, N, i) => { const o = kind[i] === PART.outer; return { col: o ? skin(p) : lining(p), rough: o ? 0.62 : 0.70, wet: o ? 0.24 : 0.18, part: kind[i], grain: 3, strength: o ? 0.45 : 0.28, ao: ao[i], sun: ao[i] }; });
  return m;
}

// ================================================================= the pores ==
// One pore, nanometres, up its axis outwards: a smooth round lip of eight soft lobes sunk in the wall, its middle a dark way through. `lip`: a place of it, a: round the axis,
// f: round the lip, from its foot on the wall (0) over its crown to the way through (1); sg: outside or in. All three levels are this one form, the last a picture of it.
const LIP = { r: 50, y: 13 }, lobe = a => (0.5 + 0.5 * Math.cos(8 * a)) ** 0.7;
const lip = (a, f, sg) => { const L = lobe(a), t = mix(0.05, 1.12, f) * Math.PI, w = 13.5 + 5.0 * L, h = sg > 0 ? 17.5 + 8.0 * L : 15 + 3.5 * L, r = LIP.r + 2.5 * L + w * Math.cos(t); return [r * Math.cos(a), sg * (LIP.y + h * Math.sin(t)), r * Math.sin(a)]; };
// how open it lies: dark at its foot and between two lobes, darkest inside
const lipOpen = (a, f, sg = 1) => ((sg > 0 ? 0.42 : 0.70) + (sg > 0 ? 0.58 : 0.30) * smooth(0, 0.30, f)) * (1 - 0.86 * smooth(0.56, 1, f)) * (0.72 + 0.28 * lobe(a));
// it seen from straight above, a square 148 nm wide: slopes, how open, where it is
const PORE_H = 74, pore = once(() => {
  const n = K.PORE, s = n / (2 * PORE_H), N = 512, M = 160, H = new Float32Array(n * n).fill(-99), O = new Float32Array(n * n); for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) { const a = i / N * TAU, f = j / M, [x, y, z] = lip(a, f, 1), u = Math.floor((x + PORE_H) * s), v = Math.floor((z + PORE_H) * s), o = v * n + u; if (y > H[o]) { H[o] = y; O[o] = lipOpen(a, f); } }
  const at = (i, j) => { const x = (i + .5) / s - PORE_H, z = (j + .5) / s - PORE_H, r = Math.hypot(x, z); return { r, v: H[j * n + i] }; }, out = { n, s, pic: new Uint8Array(4 * n * n), cov: new Uint8Array(n * n) }, get = (i, j) => { const q = at(clamp(i, 0, n - 1), clamp(j, 0, n - 1)); return q.v > -90 ? q.v : q.r < 40 ? 0 : LIP.y; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const { r, v } = at(i, j), o = j * n + i, on = v > -90, gx = -(get(i + 1, j) - get(i - 1, j)) * s / 2 / K.GRAIN_A, gz = -(get(i, j + 1) - get(i, j - 1)) * s / 2 / K.GRAIN_A, l = Math.hypot(gx, gz), k = on ? Math.min(1, .9 / Math.max(l, 1e-6)) : 0, rim = LIP.r + 2.5 * lobe(Math.atan2((j + .5) / s - PORE_H, (i + .5) / s - PORE_H)) + 13.5 + 5 * lobe(Math.atan2((j + .5) / s - PORE_H, (i + .5) / s - PORE_H));
    out.pic.set([127.5 + 127.5 * gx * k, 127.5 + 127.5 * gz * k, 255 * (on ? O[o] : r < 44 ? .06 : .42), 255].map(q => Math.round(clamp(q, 0, 255))), 4 * o); out.cov[o] = Math.round(255 * clamp(.5 + (rim + 3 - r) * s / 14)); } return out;
});
const poreUv = (x, z) => [1 - (K.PORE / 2 - x * K.PORE / (2 * PORE_H)) / K.SIDE, 1 - (K.PORE / 2 - z * K.PORE / (2 * PORE_H)) / K.SIDE];   // (its corner of the second picture)
// the lip as a mesh, a side of the wall each: how many corners round it, and at which f its rows lie; its middle shut by a dark plug. just over the wall's face, which has no hole of its own
const GRAIN_NM = 285;   // (how wide the wall's fine grain is laid: 88 turns of it round the ball)
function lips(F, sides) {
  const pos = [], idx = [], ao = [], col = []; [1, -1].forEach((sg, k) => { const [n, R] = sides[k], o = pos.length / 3; if (!n) return; R.forEach(f => { for (let i = 0; i < n; i++) { const a = i / n * TAU, p = lip(a, f, sg); p[1] = sg * Math.max(f > .3 ? 24.8 : 0, sg * p[1]); pos.push(...p.map(v => v * NM)); ao.push(lipOpen(a, f, sg)); col.push(mix(1.12, .8, smooth(.6, 1, f)) * (sg > 0 ? 1 : .60)); } });
    const m = pos.length / 3; pos.push(0, sg * 24.6 * NM, 0); ao.push(.05); col.push(.5); const t = (a, b, c) => (sg > 0 ? idx.push(a, b, c) : idx.push(a, c, b)); for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const a = o + j * n + i, b = o + j * n + (i + 1) % n; t(a, a + n, b); t(b, a + n, b + n); } for (let i = 0; i < n; i++) t(o + (R.length - 1) * n + i, m, o + (R.length - 1) * n + (i + 1) % n); });
  const m = F.mesh(pos, idx), n = pos.length / 3, uv = [], tan = [], N = new Float32Array(3 * n); for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => pos.slice(3 * idx[f + k], 3 * idx[f + k] + 3)), q = cross(sub(b, a), sub(c, a)); for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) N[3 * idx[f + k] + e] += q[e]; } for (let i = 0; i < n; i++) { N.set(norm([N[3 * i], N[3 * i + 1], N[3 * i + 2]]), 3 * i); uv.push(.5 + pos[3 * i] / NM / GRAIN_NM, .5 + pos[3 * i + 2] / NM / GRAIN_NM); tan.push(1, 0, 0); }
  Object.assign(m, { nrm: N, uv: Float32Array.from(uv), tan: Float32Array.from(tan), from: new Float32Array(3 * n), fromN: N.slice(), cut: new Float32Array(2 * n) }); return F.paint(m, (p, q, i) => ({ col: p[1] > 0 ? [col[i], col[i], col[i]] : [col[i] * .96, col[i], col[i] * .84], rough: 0.62, wet: 0.20, part: PART.ring, grain: 3, strength: 0.42, ao: ao[i] }));
}
// near by, the basket within: eight round arms that lean together to a ring, of the wall's own colour
function basket(F) {
  const pos = [], nrm = [], from = [], cut = [], idx = [], ao = [], uv = [], r = rng(8), S = 6; const tube = (P, R, shut) => { let u = null; const o0 = pos.length / 3, n = P.length; P.forEach((p, j) => { const T = norm(sub(P[shut ? (j + 1) % n : Math.min(n - 1, j + 1)], P[shut ? (j + n - 1) % n : Math.max(0, j - 1)])); u = shut ? [0, 1, 0] : u || norm(cross(T, [0, 1, 0])); u = norm(mad(u, T, -dot(u, T))); const v = cross(T, u); for (let i = 0; i < S; i++) { const a = i / S * TAU, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); pos.push(...mul(mad(p, d, R[j]), NM)); nrm.push(...d); from.push(...mul(p, NM)); cut.push(R[j] * NM, 0); uv.push(.5, .5); ao.push(.55 + .45 * smooth(-30, -70, p[1])); } }); for (let j = 0; j + (shut ? 0 : 1) < n; j++) for (let i = 0; i < S; i++) { const a = o0 + j * S + i, b = o0 + j * S + (i + 1) % S, c = o0 + (j + 1) % n * S + i, d = o0 + (j + 1) % n * S + (i + 1) % S; idx.push(a, b, c, b, d, c); } };
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .05 * (r() - .5), e = .12 * (r() - .5), at = (q, h, t) => [q * Math.cos(a + t), h, q * Math.sin(a + t)]; tube([at(49, -26, 0), at(49.5, -42, e), at(43, -58, e), at(32, -72, .5 * e), at(24, -80, 0)], [5.2, 4.2, 3.7, 3.7, 4.2], false); }
  tube(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [22 * Math.cos(a), -81, 22 * Math.sin(a)]; }), new Array(16).fill(4.6), true);
  const n = pos.length / 3, m = F.mesh(pos, idx, { nrm, from, fromN: nrm.slice(), cut, uv, tan: Array.from({ length: 3 * n }, (_, i) => +(i % 3 === 0)) }); m.nrm = Float32Array.from(nrm); return F.paint(m, (p, q, i) => ({ col: [.60, .60, .60], rough: 0.62, wet: 0.16, part: PART.pore, grain: 3, strength: 0, ao: ao[i] }));
}
// from afar: that form's picture on a square, cut out by it
function poreDot(F) { const h = 27, q = 73, P = [[-q, -q], [-q, q], [q, q], [q, -q]], y = P.flatMap(() => [0, 1, 0]), m = F.mesh(P.flatMap(([x, z]) => [x * NM, h * NM, z * NM]), [0, 1, 2, 0, 2, 3], { nrm: y, from: new Array(12).fill(0), fromN: y, cut: new Array(8).fill(0), uv: P.flatMap(() => [.5, .5]), tan: P.flatMap(() => [1, 0, 0]) }); m.nrm = Float32Array.from(y); return F.paint(m, () => ({ col: [1.1, 1.1, 1.1], rough: 0.62, wet: 0.2, part: PART.dot, grain: 1, strength: 1 })); }
// the wall's waves as a table the cut looks up (sets/nucleus.js): 96 by 96, over x and z of a direction from -0.9 to 0.9, its upper half; 1/wav^2 - 1
const waves = () => { const N = 96, n = N * N / 4, pos = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = 1.8 * ((i + .5) / N - .5), z = 1.8 * ((j + .5) / N - .5), y = Math.sqrt(Math.max(0, 1 - x * x - z * z)); pos[N * j + i] = 1 / wav(norm([x, y, z])) ** 2 - 1; } return { of: 'nuc.pore', n, pos, quat: new Float32Array(4 * n), tint: new Float32Array(4 * n), win: new Float32Array(2 * n) }; };
const poreAt = F => { const out = []; for (const q of pores()) { if (q.p[1] < -0.2) continue; const y = q.p, z = cross(q.x, y), p = sub(mul(q.p, wav(q.p)), FN); out.push({ p, q: quatBasis(q.x, y, z), s: q.s, tint: [...mul(skin(p), 1.5 * (0.93 + 0.14 * ((q.i * 0.618) % 1))).map(v => Math.min(1, v)), 1] }); } return F.crowd(out, { of: 'nuc.pore' }); };
// ================================================================ the chromosomes: from nanometres to model units ==
const small = m => { for (const k of ['pos', 'from', 'thick']) if (m[k]) for (let i = 0; i < m[k].length; i++) m[k][i] *= NM; return m; };
// (how open a place of it lies is in its picture)
const dyeBed = (F, m) => { F.paint(m, p => ({ col: C.colourAt(p[0], p[2]), rough: 0.80 + 0.12 * C.ours(p[0], p[2]), wet: 0.10, part: PART.bed, grain: 2, strength: 1, ao: 1 })); m.sun.fill(1); return m; };
// what the lists of clumps name as theirs: nothing of it is drawn (their nets are made in the set)
const speck = F => F.paint(F.mesh([0, 0, 0, NM, 0, 0, 0, 0, NM], [0, 2, 1], { nrm: [0, 1, 0, 0, 1, 0, 0, 1, 0] }), () => ({ col: [1, 1, 1], rough: 0.8, wet: 0.1, part: PART.lump, grain: 1, strength: 1 }));

// where each picture's things are, as one grey one: the two of the atlas one under the other (in the second's corner a pore's)
const cover = () => { const A = K.atlas(), P = pore(), S = K.SIDE, data = new Uint8Array(4 * 2 * S * S), g = (i, v) => { data[4 * i] = data[4 * i + 1] = data[4 * i + 2] = v; data[4 * i + 3] = 255; }; for (let i = 0; i < S * S; i++) { g(i, A.C[0][i]); g(S * S + i, A.C[1][i]); } for (let y = 0; y < P.n; y++) for (let x = 0; x < P.n; x++) g(S * S + (S - P.n + y) * S + S - P.n + x, P.cov[y * P.n + x]); return { w: S, h: 2 * S, data }; };
const pictures = () => { const A = K.atlas(), P = pore(), S = K.SIDE, B = A.N[1].slice(); for (let y = 0; y < P.n; y++) for (let x = 0; x < P.n; x++) { const o = 4 * (y * P.n + x), a = 4 * ((S - P.n + y) * S + S - P.n + x); for (let k = 0; k < 3; k++) B[a + k] = P.pic[o + k]; } const pic = data => ({ nrm: { w: S, h: S, data }, q: 0.92 }); return { 'nuc.clumpsA': pic(A.N[0]), 'nuc.clumpsB': pic(B), 'nuc.cover': { nrm: cover(), q: 1 }, 'nuc.map': { nrm: { w: S, h: S, data: C.map() }, q: 0.92 } }; };

export default {
  file: 'nucleus', unit: 4e-6, sun: null,
  models: {
    'nuc.shell': {
      f32: true,
      mat: { family: 'lacquer', grain: true }, close: { px: 1200, seat: 1.4, Z: -5.2 }, levels: [{ tris: 14000, px: 8 }], closed: undefined, seen: ['two skins, a shade at every pore'],
      build(F) { const m = envelope(F); console.log('  envelope', F.tris(m)); return { mesh: [topDown(F, seen(F, m, F.bvh(m), { z0: -4.2, back: true, deep: 3 }))] }; },
    },
    'nuc.pore': {   // near by and further off, and what it is from afar
      mat: { family: 'lacquer', grain: true }, close: { px: 600, seat: 1.2, Z: -6.5 }, levels: [{ tris: 3000, px: 210 }, { tris: 600, px: 105 }, { tris: 2, px: 1.5 }], closed: undefined, morph: false, seen: ['a round lip of eight lobes', 'the basket'],
      build(F) { const L = [F.merge([basket(F), lips(F, [[64, [0, .16, .30, .44, .58, .72, .86, 1]], [48, [0, .16, .32, .48, .64, .82, 1]]])]), lips(F, [[32, [0, .26, .52, .78, 1]], [32, [0, .22, .44, .7, 1]]]), poreDot(F)]; return { mesh: L, crowds: { 'nuc.pores': poreAt(F), 'nuc.waves': waves() } }; },
    },
    'nuc.bed': {   // the chromosomes from afar, and the dark ground under their clumps: one relief that fills the nucleus from wall to wall
      f32: true,
      mat: { family: 'dry', grain: true }, close: { px: 1000, seat: 1.2, Z: -5.6 }, levels: [{ tris: 6000, px: 8 }], closed: undefined, seen: ['bodies that fill it, ragged channels between them', 'one warmer than the others'],
      build(F) { const m = C.bedMesh(F, wav, 6000); dyeBed(F, m); return { mesh: [F.clusters(small(m))] }; },
    },
    'nuc.lump': {   // the clumps: their nets and beads (nuc.forms), their pictures, where they lie
      mat: { family: 'dry', grain: true }, close: { px: 60, seat: 1.2, Z: -6.8 }, levels: [{ tris: 1, px: 8 }], closed: undefined, seen: ['(nothing: the set makes their nets)'],
      build(F) { return { mesh: [speck(F)], crowds: { 'nuc.heaps': C.heapCrowd(wav), 'nuc.forms': K.forms() }, maps: pictures() }; },
    },
  },
};
