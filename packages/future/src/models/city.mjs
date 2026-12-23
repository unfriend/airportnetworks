// The town the interactome becomes (data/city.bin): what sets/city.js draws. Offline: node packages/future/src/models/city.mjs
// Every building is a protein and stands where data/net.bin puts it on the ground (`flat`, times 1.2 as sets/net.js lays it down); its
// height goes by its partners (two floors, and half a metre for each); the streets are cut between the houses, and how wide and how bright each is, is counted: every one
// of the 141,296 links goes its way through the streets, and what many share becomes an avenue. src/notes/city.md says it at length.
//   plan()      land, water, houses, blocks, streets and what runs along them          (sections 1 to 4)
//   the rest    pictures of the ground, the land round about, trees, lamps, the square (5 to 9)
//   --plan <file.json>   stop after the plan and write it (to look at)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { F, read, write } from './lib.mjs';
const require = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const D = require('../sets/data.js'), N = D.net, NN = N.N, flat = D.place.flat, com = read('net').arrays.com, TP53 = D.place.tp53, ABO = N.ix.get('ABO');
const { clamp, mix, smooth } = F, TAU = 2 * Math.PI;
export const M = 1400;                                  // metres in a unit of the set: the town is 3.4 km across
export const LAY = 1.2;                                 // (sets/net.js lays the network down 1.2 times as wide as `flat`)

// ============================================================ 1. land and water ==
const E = 1.5, GN = 1024, GC = 2 * E / GN;              // the grid the land is worked out on: -1.5 to 1.5
const gi = v => clamp(Math.round((v + E) / GC - .5), 0, GN - 1), bil = (g, x, z) => { const u = clamp((x + E) / GC - .5, 0, GN - 1.001), v = clamp((z + E) / GC - .5, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + GN] * (1 - a) + g[k + GN + 1] * a) * b; };
function edt(on) {                                      // how far to the nearest marked cell (Felzenszwalb and Huttenlocher), in units
  const g = new Float64Array(GN * GN), v = new Int32Array(GN), z = new Float64Array(GN + 1), c = new Float64Array(GN), o = new Float64Array(GN); for (let i = 0; i < g.length; i++) g[i] = on[i] ? 0 : 1e12;
  const one = () => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < GN; q++) { let s; do { const r = v[k]; s = (c[q] + q * q - c[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < GN; q++) { while (z[k + 1] < q) k++; o[q] = (q - v[k]) ** 2 + c[v[k]]; } };
  for (let x = 0; x < GN; x++) { for (let y = 0; y < GN; y++) c[y] = g[y * GN + x]; one(); for (let y = 0; y < GN; y++) g[y * GN + x] = o[y]; }
  for (let y = 0; y < GN; y++) { for (let x = 0; x < GN; x++) c[x] = g[y * GN + x]; one(); for (let x = 0; x < GN; x++) g[y * GN + x] = Math.sqrt(o[x]) * GC; }
  return g;
}
const signed = on => { const a = edt(on), b = edt(on.map(v => (v ? 0 : 1))); return a.map((d, i) => b[i] - d); };   // (over nought inside)
function blur(g, r) { const n = Math.round(r / GC), t = new Float64Array(g.length); for (let k = 0; k < 3; k++) { for (const [src, dst, st, li] of [[g, t, 1, GN], [t, g, GN, 1]]) for (let l = 0; l < GN; l++) { const o = l * li, at = i => src[o + clamp(i, 0, GN - 1) * st]; let s = 0; for (let i = -n; i <= n; i++) s += at(i); for (let i = 0; i < GN; i++) { dst[o + i * st] = s / (2 * n + 1); s += at(i + n + 1) - at(i - n); } } } return g; }

// a way through a grid of costs, eight neighbours
function way(cost, a, b) {
  const n = GN * GN, best = new Float64Array(n).fill(Infinity), from = new Int32Array(n).fill(-1), Q = heap(); const s = gi(a[1]) * GN + gi(a[0]), e = gi(b[1]) * GN + gi(b[0]); best[s] = 0; Q.push(0, s);
  while (Q.size()) { const [c, i] = Q.pop(); if (c > best[i]) continue; if (i === e) break; const x = i % GN, y = (i / GN) | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GN || Y >= GN) continue; const j = Y * GN + X, d = c + cost[j] * (dx && dy ? 1.4142 : 1); if (d < best[j]) { best[j] = d; from[j] = i; Q.push(d, j); } } }
  const o = []; for (let i = e; i >= 0; i = from[i]) o.push([((i % GN) + .5) * GC - E, (((i / GN) | 0) + .5) * GC - E]); return o.reverse();
}
function heap() { const K = [], V = []; return { size: () => K.length, push(k, v) { let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }, pop() { const k = K[0], v = V[0], a = K.pop(), b = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= a) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = a; V[i] = b; } return [k, v]; } }; }

// ============================================================= 2. the houses ==
export const height = d => (6 + .5 * d) / M;             // two floors, and half a metre for every partner: TP53's 448 come to 230 m
const wide = d => (9.4 + Math.min(52, .165 * M * height(d))) / M;                    // how wide such a house wants to be: a tower is five or six times as high as wide
// what is built in each of the network's communities. t tower quarter, g a grid of blocks, p blocks round a court, o the old town, v houses in
// gardens, h sheds and yards by the water
const KIND = { 0: 'p', 1: 'g', 2: 'p', 3: 'o', 4: 'p', 5: 'g', 6: 'o', 7: 'o', 8: 'p', 9: 't', 10: 'h', 11: 't', 12: 'v', 13: 'g', 14: 'v', 15: 'o', 16: 't', 17: 'v', 18: 'h', 19: 'p', 20: 'v' };
export const kindOf = c => KIND[c] || 'v';
const LOTS = { t: 6, g: 19, p: 17, o: 13, v: 9, h: 9 }, TURN = { t: .06, g: .012, p: .10, o: .34, v: .22, h: .12 };

// the square the flight ends in: as the next scene paves it (sets/crowd.js: its courses run 15 degrees off), in metres from its own middle. Its near
// side is a quay: the flight comes in over the water. And TP53's own place, round its tower
export const SQ = { at: [.390, .512], u: [.96593, -.25882], v: [.25882, .96593], hw: 32 / M, hd: 31.5 / M, quay: 33.4 / M }, PLACE = .050;
const TPA = [flat[2 * TP53] * LAY, flat[2 * TP53 + 1] * LAY], inSQ = (x, z) => { const a = x - SQ.at[0], b = z - SQ.at[1]; return [a * SQ.u[0] + b * SQ.u[1], a * SQ.v[0] + b * SQ.v[1]]; };

// the country the town lies in, not data: a bay open to the west, where the sun went down, hills behind the town and all about. inland(x, z): over
// nought on dry land, about how far from its shore, in units. By the bearing from the town's middle (0 north, 90 east): how far off the shore is
const SHORE = [[-180, 3.1], [-155, 3.4], [-130, 4.6], [-110, 7], [-90, 9.5], [-66, 9], [-52, 5], [-42, 2.5], [-33, 1.55], [-22, 1.12], [-8, .92], [10, .86], [28, .90], [44, 1.03], [58, 1.30], [72, 1.72], [90, 2.15], [115, 2.5], [145, 2.85], [180, 3.1]], cn = F.noise3(613), oct = (x, z, q, n) => { let s = 0, a = .5; for (let k = 0; k < n; k++) { s += a * cn(x * q, 3.7 * k, z * q); a *= .5; q *= 2.07; } return s; };
export const inland = (x, z) => { const r = Math.hypot(x, z) || 1e-6, d = Math.atan2(x, -z) * 180 / Math.PI; let i = 1; while (i < SHORE.length - 1 && SHORE[i][0] < d) i++; const [a, u] = SHORE[i - 1], [b, v] = SHORE[i], t = clamp((d - a) / (b - a)), R0 = mix(u, v, t * t * (3 - 2 * t)); return r - R0 - (.15 + .13 * Math.min(r, 3)) * oct(x, z, .8, 5) - .05 * oct(x + 5, z, 3.1, 4); };

// streets in a grown town bend: the ground is cut straight in a plane a little out of true (bend), and laid back (unbend). True about the square and TP53's place
const BEND = .062, true_ = (x, z) => smooth(.055, .21, Math.hypot(x - SQ.at[0], z - SQ.at[1])) * smooth(.06, .24, Math.hypot(x - TPA[0], z - TPA[1])), bow = (x, z) => { const k = BEND * true_(x, z); return [k * oct(x, z + 20, 1.55, 2) * 1.7, k * oct(x + 40, z, 1.55, 2) * 1.7]; };
const bend = (x, z) => { const b = bow(x, z); return [x + b[0], z + b[1]]; }, unbend = (u, v) => { let x = u, z = v; for (let k = 0; k < 24; k++) { const b = bow(x, z); x = u - b[0]; z = v - b[1]; } return [x, z]; };

export function plan() {
  const say = (...a) => console.log('  ', ...a), R = F.rng(20151), noise = F.noise3(77);
  const px = new Float64Array(NN), pz = new Float64Array(NN), hx = new Float64Array(NN), hz = new Float64Array(NN); for (let i = 0; i < NN; i++) { hx[i] = px[i] = flat[2 * i] * LAY; hz[i] = pz[i] = flat[2 * i + 1] * LAY; }
  // ---- the land: near a house there is ground; bays and lakes stay where nobody lives. A river runs where fewest stand in its way
  const on = new Uint8Array(GN * GN); for (let i = 0; i < NN; i++) on[gi(hz[i]) * GN + gi(hx[i])] = 1; const d0 = edt(on);
  // one river comes down from the hills and winds through the town, past the great hub's quarter and between the towers and the middle, to the bay; brooks beside it
  const cost = d0.map(d => (d > .06 ? .2 : .02 + 1e-4 / (d * d + 2.5e-5))), RIVERS = [[1.5, .017, [.22, -1.42], [.195, -.92], [.17, -.60], [-.02, -.445], [-.24, -.405], [-.335, -.30], [-.40, -.09], [-.30, .10], [-.245, .22], [-.23, .43], [-.06, .60], [.03, .72]], [.8, .0125, [.17, -.60], [.51, -.49], [.63, -.50], [.80, -.50]], [.7, .0125, [.11, .34], [.10, .47], [.02, .66]], [.7, .0125, [.84, .20], [.69, .21], [.58, .05]]];
  const rivers = RIVERS.map(([w, lo, ...P]) => ({ w, lo, pts: thin(P.slice(1).flatMap((p, i) => way(cost, P[i], p).slice(i ? 1 : 0)), 6) }));
  const wet = new Uint8Array(GN * GN); for (const r of rivers) { r.wide = r.pts.map(p => r.w * clamp(bil(d0, ...p) * .8, r.lo, .024)); for (let k = 0; k < 3; k++) r.wide = r.wide.map((w, i, a) => (a[Math.max(0, i - 1)] + w + a[Math.min(a.length - 1, i + 1)]) / 3); r.pts.forEach((p, i) => { if (!i) return; const q = r.pts[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / GC) + 1; for (let k = 0; k <= n; k++) disc(wet, mix(q[0], p[0], k / n), mix(q[1], p[1], k / n), mix(r.wide[i - 1], r.wide[i], k / n)); }); }
  const dw = edt(wet), out = new Uint8Array(GN * GN).map((e, i) => (d0[i] > .043 ? 1 : 0)), dout = edt(out); let land = signed(new Uint8Array(GN * GN).map((e, i) => (dout[i] > .024 ? 1 : 0)));
  land = blur(land, .008); for (let j = 0, k = 0; j < GN; j++) for (let i = 0; i < GN; i++, k++) { const x = (i + .5) * GC - E, z = (j + .5) * GC - E, wob = F.fbm(noise, x * 9, 0, z * 9, 3); land[k] = Math.max(land[k] + .010 * wob, .0125 + .003 * wob - d0[k], inland(x, z)); land[k] = Math.min(land[k], dw[k] - .0005);
    // the square's quay: a straight edge, the bay before it
    const [a, b] = inSQ(x, z), q = Math.min(.060 - Math.abs(a), b - SQ.quay, .13 - b); if (q > -.01) land[k] = Math.min(land[k], -q); if (Math.abs(a) < .034 && b < SQ.quay && b > -.03) land[k] = Math.max(land[k], Math.min(SQ.quay - b, .030)); }
  const shore = (x, z) => bil(land, x, z);
  // ---- room for every house: the tall ones want more, so near ones give way a little; nobody stands in the water or on the square
  // (a few of the old town's great ones are its churches: they want a place of their own)
  const church = new Set(); for (const i of Array.from({ length: NN }, (e, i) => i).filter(i => 'o' === kindOf(com[i]) && com[i] < 26 && N.deg[i] >= 44 && N.deg[i] <= 190).sort((a, b) => N.deg[b] - N.deg[a])) { if (church.size < 13 && Math.hypot(hx[i] - SQ.at[0], hz[i] - SQ.at[1]) > .08 && ![...church].some(j => Math.hypot(hx[i] - hx[j], hz[i] - hz[j]) < .115)) church.add(i); } say(`churches: ${[...church].map(i => `${N.sym[i]} ${N.deg[i]}`).join(', ')}`);
  const r = Float64Array.from({ length: NN }, (e, i) => (i === TP53 ? PLACE : church.has(i) ? .5 * 33 / M : .5 * (wide(N.deg[i]) + .0024))), cell = .06;
  for (let it = 0; it < 90; it++) {
    const H = new Map(); for (let i = 0; i < NN; i++) { const k = Math.floor(px[i] / cell) * 4096 + Math.floor(pz[i] / cell); const l = H.get(k); if (l) l.push(i); else H.set(k, [i]); }
    const mx = new Float64Array(NN), mz = new Float64Array(NN);
    for (let i = 0; i < NN; i++) { const a = Math.floor(px[i] / cell), b = Math.floor(pz[i] / cell); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const j of H.get((a + u) * 4096 + b + v) || []) { if (j <= i) continue; let x = px[j] - px[i], z = pz[j] - pz[i], d = Math.hypot(x, z); const want = r[i] + r[j]; if (d >= want) continue; if (d < 1e-7) { x = R() - .5; z = R() - .5; d = Math.hypot(x, z); } const w = .46 * (want - d) / d, s = r[j] * r[j] / (r[i] * r[i] + r[j] * r[j]); mx[i] -= x * w * s; mz[i] -= z * w * s; mx[j] += x * w * (1 - s); mz[j] += z * w * (1 - s); } }
    const home = it < 70 ? .035 : .0;
    for (let i = 0; i < NN; i++) {
      if (i === TP53) continue; px[i] += mx[i] + (hx[i] - px[i]) * home; pz[i] += mz[i] + (hz[i] - pz[i]) * home;
      for (let k = 0; k < 2; k++) { const s = shore(px[i], pz[i]), need = Math.min(.0088, r[i] + .003); if (s < need) { const e = .004, gx = shore(px[i] + e, pz[i]) - shore(px[i] - e, pz[i]), gz = shore(px[i], pz[i] + e) - shore(px[i], pz[i] - e), l = Math.hypot(gx, gz) || 1; px[i] += gx / l * (need - s) * .7; pz[i] += gz / l * (need - s) * .7; } }
      const [a, b] = inSQ(px[i], pz[i]), hw = SQ.hw + r[i] + .0008, hd = SQ.hd + r[i] + .0008; if (Math.abs(a) < hw && Math.abs(b) < hd) { const u = hw - Math.abs(a), v = b < 0 ? hd + b : 9; let A = a, B = b; if (u < v) A = Math.sign(a) * hw; else B = -hd; px[i] = SQ.at[0] + A * SQ.u[0] + B * SQ.v[0]; pz[i] = SQ.at[1] + A * SQ.u[1] + B * SQ.v[1]; }
    }
  }
  const off = Float64Array.from({ length: NN }, (e, i) => Math.hypot(px[i] - hx[i], pz[i] - hz[i])), os = off.slice().sort(); say(`houses moved to find room: half of them under ${(os[NN >> 1] * M).toFixed(0)} m, 95 % under ${(os[Math.floor(.95 * NN)] * M).toFixed(0)} m, the most ${(os[NN - 1] * M).toFixed(0)} m; TP53 ${(off[TP53] * M).toFixed(0)} m`);
  const own = quarters(px, pz);
  const wx = new Float64Array(NN), wz = new Float64Array(NN); for (let i = 0; i < NN; i++) [wx[i], wz[i]] = bend(px[i], pz[i]); const cuts = blocks(wx, wz, own, shore, R); say(`${cuts.lots.length} blocks, ${cuts.S.length} cuts`);
  const net = streets(cuts, px, pz, shore, say);
  const B = houses(cuts, net, px, pz, own, shore, R, say, church);
  return { land, d0, rivers, px, pz, hx, hz, own, cuts, net, B, shore, church };
}
const thin = (p, k) => { let q = p.filter((e, i) => i % k === 0 || i === p.length - 1); for (let n = 0; n < 6; n++) q = q.map((e, i) => (i && i < q.length - 1 ? [(q[i - 1][0] + 2 * e[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * e[1] + q[i + 1][1]) / 4] : e)); return q; };
const disc = (g, x, z, r) => { const a = Math.ceil(r / GC); for (let j = gi(z) - a; j <= gi(z) + a; j++) for (let i = gi(x) - a; i <= gi(x) + a; i++) if (i >= 0 && j >= 0 && i < GN && j < GN && ((i + .5) * GC - E - x) ** 2 + ((j + .5) * GC - E - z) ** 2 < r * r) g[j * GN + i] = 1; };
// a protein's quarter is the one most of those about it belong to, so that a quarter hangs together
function quarters(px, pz) {
  const own = Uint8Array.from(com, c => (c < 26 ? c : 26)), H = new Map(), C = .02; for (let i = 0; i < NN; i++) { const k = Math.floor(px[i] / C) * 4096 + Math.floor(pz[i] / C); (H.get(k) || H.set(k, []).get(k)).push(i); }
  for (let it = 0; it < 4; it++) { const was = own.slice(); for (let i = 0; i < NN; i++) { const w = new Float64Array(27), a = Math.floor(px[i] / C), b = Math.floor(pz[i] / C); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const j of H.get((a + u) * 4096 + b + v) || []) { const d = (px[i] - px[j]) ** 2 + (pz[i] - pz[j]) ** 2; w[was[j]] += Math.exp(-d / 1.2e-4); } let q = 0; for (let k = 1; k < 26; k++) if (w[k] > w[q]) q = k; if (w[q] > 0) own[i] = q; } }
  return own;
}

// ================================================== 3. the ground cut into blocks and lots ==
// One cut after the other across what is left, as towns are parted: first between the quarters, long and straight, then
// within them, at right angles more or less, until a block holds a handful of houses. An area is convex; each of its sides knows the cut it lies on
const inside = (P, n, c) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], u = a.x * n[0] + a.z * n[1] - c, v = b.x * n[0] + b.z * n[1] - c; if (u >= 0) o.push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, s: u >= 0 ? -2 : a.s }); } } return o; };
function cutPoly(P, n, c, id) { const f = (m, k) => inside(P, m, k).map(p => (p.s === -2 ? { ...p, s: id } : p)); return [f(n, c), f([-n[0], -n[1]], -c)]; }   // (a corner carries the side that begins at it)
function blocks(px, pz, own, shore, R) {
  const S = [], lots = [], box = [[-1.45, -1.45], [-1.45, 1.45], [1.45, 1.45], [1.45, -1.45]].map(([x, z]) => ({ x, z, s: -1 })), ring = box;
  const stack = [{ ids: Array.from({ length: NN }, (e, i) => i), P: ring, a: .12, sq: [{ at: SQ.at, u: SQ.u, v: SQ.v, hw: SQ.hw, hd: SQ.hd, name: 'sq' }, { at: TPA, u: [Math.cos(.32), Math.sin(.32)], v: [-Math.sin(.32), Math.cos(.32)], hw: PLACE - .005, hd: PLACE - .005, name: 'tp' }], deep: 0 }], tick = new Map();
  const touch = (id, t) => { if (id >= 0) (tick.get(id) || tick.set(id, []).get(id)).push(t); };
  const make = (nd, n, c, tag) => {   // cut along n . p = c; gives the two halves
    const id = S.length, d = [-n[1], n[0]], [A, B] = cutPoly(nd.P, n, c, id); if (A.length < 3 || B.length < 3) return null;
    let lo = 1e9, hi = -1e9, e0 = -1, e1 = -1; for (let i = 0; i < nd.P.length; i++) { const a = nd.P[i], b = nd.P[(i + 1) % nd.P.length], u = a.x * n[0] + a.z * n[1] - c, v = b.x * n[0] + b.z * n[1] - c; if ((u >= 0) !== (v >= 0)) { const t = u / (u - v), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, s = x * d[0] + z * d[1]; if (s < lo) { lo = s; e0 = a.s; } if (s > hi) { hi = s; e1 = a.s; } } }
    S.push({ id, n, c, d, lo, hi, e0, e1, deep: nd.deep, tag, on: [] });
    for (const [e, s] of [[e0, lo], [e1, hi]]) if (e >= 0) { const p = [n[0] * c + d[0] * s, n[1] * c + d[1] * s], q = S[e]; touch(e, p[0] * q.d[0] + p[1] * q.d[1]); }
    return [A, B];
  };
  while (stack.length) {
    const nd = stack.pop(), { ids, P } = nd, n = ids.length; if (!n) continue;
    // the square, and TP53's place: four cuts round each, once few houses are left about it
    if (nd.sq.length === 1 && (n < 150 || nd.now)) {
      const Q = nd.sq[0]; let cur = nd; const at = (q, h) => Q.at[0] * q[0] + Q.at[1] * q[1] + h; const rest = [];
      for (const [q, h] of [[Q.u, -Q.hw], [Q.v, -Q.hd], [Q.u, Q.hw], [Q.v, Q.hd]]) { const c = at(q, h), g = make(cur, q, c, 'sq'); if (!g) continue; const hi = [], lo = []; for (const i of cur.ids) (px[i] * q[0] + pz[i] * q[1] > c ? hi : lo).push(i); const inn = h < 0 ? 0 : 1; rest.push({ ids: inn ? hi : lo, P: g[1 - inn], a: Math.atan2(Q.u[1], Q.u[0]), deep: nd.deep + 1, sq: [] }); cur = { ids: inn ? lo : hi, P: g[inn], deep: nd.deep + 1 }; }
      console.log(`   on ${Q.name}:`, cur.ids.length); if (Q.name === 'sq') lots.sq = cur.P; else lots.push({ ids: cur.ids, P: cur.P, kind: 't', c: own[TP53], place: 1 }); for (const e of rest) stack.push(e); continue;
    }
    const cnt = new Uint16Array(27); let top = 0; for (const i of ids) cnt[own[i]]++; for (let k = 1; k < 27; k++) if (cnt[k] > cnt[top]) top = k; const kind = kindOf(top), pure = cnt[top] / n, mixed = pure < .93 && n > 24;
    if (n <= LOTS[kind] && !nd.sq.length) { lots.push({ ids, P, kind, c: top }); continue; }
    // where to cut: every direction while quarters are mixed, else along or across the way the last cut ran
    const dirs = []; if (mixed) for (let k = 0; k < 24; k++) dirs.push(k / 24 * Math.PI); else { const j = () => TURN[kind] * (R() + R() - 1); dirs.push(nd.a + j(), nd.a + Math.PI / 2 + j(), nd.a + j(), nd.a + Math.PI / 2 + j()); }
    const gini = (c, m) => { let s = 0; for (let k = 0; k < 27; k++) s += c[k] * c[k]; return m ? 1 - s / (m * m) : 0; }, g0 = gini(cnt, n); let best = null; const near = .0085;
    let ext = null; if (!mixed) { ext = dirs.map(a => { const q = [Math.cos(a), Math.sin(a)]; let lo = 1e9, hi = -1e9; for (const i of ids) { const v = px[i] * q[0] + pz[i] * q[1]; if (v < lo) lo = v; if (v > hi) hi = v; } return hi - lo; }); }
    dirs.forEach((a, ai) => {
      const q = [Math.cos(a), Math.sin(a)], v = ids.map(i => [px[i] * q[0] + pz[i] * q[1], own[i]]).sort((s, t) => s[0] - t[0]), left = new Uint16Array(27), right = cnt.slice(), ex = ext ? ext[ai] / Math.max(...ext) : 1;
      if (!mixed && ex < .62) return;
      const ticks = []; if (!mixed) for (let i = 0; i < P.length; i++) { const s = P[i].s, b = P[(i + 1) % P.length]; if (s >= 0) for (const t of tick.get(s) || []) { const Q = S[s], x = Q.n[0] * Q.c + Q.d[0] * t, z = Q.n[1] * Q.c + Q.d[1] * t; ticks.push(x * q[0] + z * q[1]); } }
      const lo = mixed ? Math.max(6, .03 * n) : .30 * n, span = v[n - 1][0] - v[0][0];
      for (let i = 0; i < n - 1; i++) {
        left[v[i][1]]++; right[v[i][1]]--; const m = i + 1; if (m < lo || n - m < lo) continue; const gap = v[i + 1][0] - v[i][0]; let c = .5 * (v[i][0] + v[i + 1][0]);
        const bal = 1 - Math.abs(2 * m / n - 1); let s = Math.min(gap / near, 3) * (mixed ? .16 : .55) + .5 * bal + (mixed ? 0 : .9 * ex);
        if (mixed) s += 2.6 * (g0 - (m * gini(left, m) + (n - m) * gini(right, n - m)) / n);
        let snap = 1e9; for (const t of ticks) if (Math.abs(t - c) < Math.abs(snap - c)) snap = t; if (Math.abs(snap - c) < .0045) { c = snap; s += .55; }
        if (nd.sq.some(Q => Math.abs(Q.at[0] * q[0] + Q.at[1] * q[1] - c) < 1.3 * Q.hw + .006)) continue;
        if (!best || s > best.s) best = { s, q, c, a };
      }
    });
    if (!best && nd.sq.length === 1) { nd.now = true; stack.push(nd); continue; }
    if (!best) { lots.push({ ids, P, kind, c: top }); continue; }
    const g = make(nd, best.q, best.c, 'st'); if (!g) { lots.push({ ids, P, kind, c: top }); continue; }
    const hi = [], lo = []; for (const i of ids) (px[i] * best.q[0] + pz[i] * best.q[1] > best.c ? hi : lo).push(i); const side = Q => Q.at[0] * best.q[0] + Q.at[1] * best.q[1] > best.c;
    stack.push({ ids: hi, P: g[0], a: best.a, deep: nd.deep + 1, sq: nd.sq.filter(side) }, { ids: lo, P: g[1], a: best.a, deep: nd.deep + 1, sq: nd.sq.filter(Q => !side(Q)) });
  }
  return { S, lots, tick };
}

// ======================================================= 4. streets, and what runs along them ==
function streets({ S, lots, tick }, px, pz, shore, say) {
  const X = [], XW = [], node = (x, z) => { XW.push([x, z]); X.push(unbend(x, z)); return X.length - 1; }, at = (s, t) => [s.n[0] * s.c + s.d[0] * t, s.n[1] * s.c + s.d[1] * t], dry = p => shore(p[0], p[1]) > .0015;
  // the crossings on every cut: where later cuts end on it (two that nearly meet are one crossing), and its own two ends
  const ends = S.map(() => [-1, -1]); const E2 = [];
  for (const s of S) { const L = (tick.get(s.id) || []).map(t => ({ t })).sort((a, b) => a.t - b.t), J = []; for (const e of L) { const l = J[J.length - 1]; if (l && e.t - l.t1 < .0042) { l.t1 = e.t; l.ts.push(e.t); } else J.push({ t1: e.t, ts: [e.t] }); } s.J = J.map(j => { const t = j.ts.reduce((a, b) => a + b, 0) / j.ts.length; return { t, ts: j.ts, k: node(...at(s, t)) }; }); }
  const find = (e, p) => { const s = S[e], t = p[0] * s.d[0] + p[1] * s.d[1]; let b = null; for (const j of s.J) for (const u of j.ts) if (!b || Math.abs(u - t) < b.d) b = { d: Math.abs(u - t), k: j.k }; return b.k; };
  for (const s of S) { ends[s.id] = [s.e0 >= 0 ? find(s.e0, at(s, s.lo)) : -1, s.e1 >= 0 ? find(s.e1, at(s, s.hi)) : -1]; }
  const L = [], put = (s, a, b) => { const p = X[a], q = X[b], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (l < 1e-5) return; L.push({ s: s.id, a, b, l }); };
  for (const s of S) {
    let row = [...(ends[s.id][0] >= 0 ? [{ t: s.lo - 1e-6, k: ends[s.id][0] }] : []), ...s.J, ...(ends[s.id][1] >= 0 ? [{ t: s.hi + 1e-6, k: ends[s.id][1] }] : [])].filter(j => dry(X[j.k]));   // (a crossing in the water is none: the street goes on over it)
    // a street that runs out into the water, or beyond the last house, ends at the shore
    for (let i = 1; i < row.length; i++) put(s, row[i - 1].k, row[i].k);
    s.row = row;
  }
  // over water? how much of it, and is it a park's
  const houseNear = (() => { const C = .02, H = new Map(); for (let i = 0; i < NN; i++) { const k = Math.floor(px[i] / C) * 4096 + Math.floor(pz[i] / C); (H.get(k) || H.set(k, []).get(k)).push(i); } return (x, z) => { let b = 1e9; const a = Math.floor(x / C), c = Math.floor(z / C); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const i of H.get((a + u) * 4096 + c + v) || []) b = Math.min(b, Math.hypot(px[i] - x, pz[i] - z)); return b; }; })();
  for (const e of L) { const p = X[e.a], q = X[e.b], n = Math.max(3, Math.ceil(e.l / .003)); let run = 0, most = 0, all = 0, empty = 0; for (let i = 0; i <= n; i++) { const x = mix(p[0], q[0], i / n), z = mix(p[1], q[1], i / n); if (shore(x, z) < 0) { run++; all++; most = Math.max(most, run); } else run = 0; if (houseNear(x, z) > .02) empty++; } e.water = most * e.l / n; e.wet = all / (n + 1); e.empty = empty / (n + 1); }
  let ok = L.filter(e => e.water < .17 && !(e.water > 0 && e.empty > .97 && e.water < .004)); say(`${X.length} crossings, ${L.length} pieces of street`);
  // ---- what lies apart is joined by a bridge where the water is narrowest: every part of the town with five houses or more
  {
    const at0 = new Set(ok.flatMap(e => [e.a, e.b])), up = X.map((e, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (const e of ok) up[top(e.a)] = top(e.b);
    const people = new Map(), all = [...at0], near = i => { let b = 1e9, w = -1; for (const k of all) { const d = (X[k][0] - px[i]) ** 2 + (X[k][1] - pz[i]) ** 2; if (d < b) { b = d; w = k; } } return b < .0016 ? w : -1; }; for (let i = 0; i < NN; i++) { const k = near(i); if (k >= 0) { const t = top(k); people.set(t, (people.get(t) || 0) + 1); } }
    const cand = []; for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) { const a = all[i], b = all[j]; if (top(a) === top(b)) continue; const l = Math.hypot(X[a][0] - X[b][0], X[a][1] - X[b][1]); if (l < .34 && (people.get(top(a)) || 0) >= 5 && (people.get(top(b)) || 0) >= 5) cand.push([l, a, b]); } cand.sort((a, b) => a[0] - b[0]);
    const built = []; for (const [l, a, b] of cand) { const same = top(a) === top(b); if (same) continue; let wetN = 0; for (let i = 0; i <= 40; i++) if (shore(mix(X[a][0], X[b][0], i / 40), mix(X[a][1], X[b][1], i / 40)) < 0) wetN++; up[top(a)] = top(b); ok.push({ s: -1, a, b, l, water: l * wetN / 41, wet: wetN / 41, empty: 1, keep: true }); built.push(l * M); }
    say(`bridges and causeways to what lies apart: ${built.map(l => l.toFixed(0) + ' m').join(', ')}`);
  }
  // ---- the links go their way: each protein to its nearest crossing, then the shortest way; a street many use is quicker, so they come together
  const use = new Set(ok.flatMap(e => [e.a, e.b])), C = .03, H = new Map(); for (const k of use) { const c = Math.floor(X[k][0] / C) * 4096 + Math.floor(X[k][1] / C); (H.get(c) || H.set(c, []).get(c)).push(k); }
  const door = new Int32Array(NN); for (let i = 0; i < NN; i++) { let b = 1e9, w = -1; const a = Math.floor(px[i] / C), c = Math.floor(pz[i] / C); for (let q = 1; q < 40 && w < 0; q += 2) for (let u = -q; u <= q; u++) for (let v = -q; v <= q; v++) for (const k of H.get((a + u) * 4096 + c + v) || []) { const d = Math.hypot(X[k][0] - px[i], X[k][1] - pz[i]); if (d < b) { b = d; w = k; } } door[i] = w; }
  const want = new Map(); for (let e = 0; e < N.E; e++) { let a = door[N.la[e]], b = door[N.lb[e]]; if (a === b) continue; if (a > b) [a, b] = [b, a]; const m = want.get(a) || want.set(a, new Map()).get(a); m.set(b, (m.get(b) || 0) + 1); }
  let G = null; const graph = () => { G = X.map(() => []); ok.forEach((e, i) => { G[e.a].push([e.b, i]); G[e.b].push([e.a, i]); }); };
  const pay = () => ok.map(e => e.l * (1 + 1.2 * Math.min(1, e.water / e.l)) / (.30 + .70 * Math.min(1, Math.pow((e.f || 0) / 2600, .5))) + .0016);
  const tree = (src, w) => { const best = new Float64Array(X.length).fill(Infinity), by = new Int32Array(X.length).fill(-1), up = new Int32Array(X.length).fill(-1), ord = [], Q = heap(); best[src] = 0; Q.push(0, src); while (Q.size()) { const [c, i] = Q.pop(); if (c > best[i]) continue; ord.push(i); for (const [j, e] of G[i]) { const d = c + w[e]; if (d < best[j]) { best[j] = d; by[j] = e; up[j] = i; Q.push(d, j); } } } return { best, by, up, ord }; };
  for (let it = 0; it < 5; it++) {
    graph(); const w = pay(), f = new Float64Array(ok.length); let lost = 0;
    for (const [a, m] of want) { const T = tree(a, w), at = new Float64Array(X.length); for (const [b, n] of m) if (T.best[b] < Infinity) at[b] += n; else lost += n; for (let i = T.ord.length - 1; i > 0; i--) { const k = T.ord[i]; if (at[k]) { f[T.by[k]] += at[k]; at[T.up[k]] += at[k]; } } }
    ok.forEach((e, i) => { e.f = it ? .5 * e.f + .5 * f[i] : f[i]; });
    if (it === 2) ok = ok.filter(e => e.keep || !(e.water > .003 && e.f < 60));   // (a bridge few would use is not built)
    if (it === 4) { ok.forEach((e, i) => { e.f = f[i]; }); say(`links that find no way over land and bridges: ${lost}`); }
  }
  { let was; do { was = ok.length; const deg = new Map(); for (const e of ok) for (const k of [e.a, e.b]) deg.set(k, (deg.get(k) || 0) + 1); ok = ok.filter(e => e.keep || e.f >= 2 || !(e.empty > .45 || deg.get(e.a) < 2 || deg.get(e.b) < 2)); } while (ok.length < was); }   // (a road nobody takes, out where nobody lives, was never built)
  graph(); const w = pay(), fs1 = ok.map(e => e.f).sort((a, b) => b - a); say(`the busiest piece of street carries ${fs1[0]} links, the hundredth ${fs1[99].toFixed(0)}, half of them under ${fs1[fs1.length >> 1].toFixed(0)}`);
  // how wide: by what runs along it, and evened out along the street, so that it does not change at every corner
  const by = new Map(); ok.forEach((e, i) => { const k = e.s < 0 ? -1 - i : e.s; (by.get(k) || by.set(k, []).get(k)).push(i); }); const lf = ok.map(e => Math.log10(1 + e.f)); for (let k = 0; k < 14; k++) { const was = lf.slice(); for (const l of by.values()) l.forEach((i, j) => { let s = was[i] * 2, n = 2; for (const q of [l[j - 1], l[j + 1]]) if (q !== undefined && (ok[q].a === ok[i].b || ok[q].b === ok[i].a)) { s += was[q]; n++; } lf[i] = s / n; }); }
  ok.forEach((e, i) => { const v = lf[i]; e.c = v > 3.72 ? 4 : v > 3.40 ? 3 : v > 2.95 ? 2 : v > 2.2 ? 1 : 0; e.w = [.0036, .0052, .0080, .0125, .0175][e.c]; e.v = v; });
  say('streets by width, narrow to wide:', [0, 1, 2, 3, 4].map(c => `${ok.filter(e => e.c === c).length} (${ok.filter(e => e.c === c).reduce((s, e) => s + e.l * M / 1000, 0).toFixed(1)} km)`).join(', '), '; bridges', ok.filter(e => e.water > .003).length);
  return { X, XW, L: ok, G, door, tree, w, houseNear };
}

// =========================================================== the houses in their lots ==
// a rectangle in a convex area, one side along the direction d: grown from its middle until it touches
function fit(P, d, c0, want) {
  const n = [-d[1], d[0]], H = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z); if (l < 1e-6) continue; let m = [-z / l, x / l]; const k = m[0] * a.x + m[1] * a.z; H.push([m[0] * d[0] + m[1] * d[1], m[0] * n[0] + m[1] * n[1], k]); }
  const cx = P.reduce((s, p) => s + p.x, 0) / P.length, cz = P.reduce((s, p) => s + p.z, 0) / P.length, o = [cx * d[0] + cz * d[1], cx * n[0] + cz * n[1]], sg = Math.sign(H.reduce((s, h) => s + Math.sign(h[0] * o[0] + h[1] * o[1] - h[2]), 0)) || 1; for (const h of H) if (sg < 0) { h[0] *= -1; h[1] *= -1; h[2] *= -1; }
  const good = (x0, x1, y0, y1) => H.every(h => Math.min(h[0] * x0, h[0] * x1) + Math.min(h[1] * y0, h[1] * y1) >= h[2] - 1e-7); let q = [o[0] - 1e-5, o[0] + 1e-5, o[1] - 1e-5, o[1] + 1e-5]; if (!good(...q)) return null;
  for (let st = .002; st > 1.2e-4; st *= .5) for (let go = true, k = 0; go && k < 60; k++) { go = false; for (const [i, s] of [[0, -1], [1, 1], [2, -1], [3, 1]]) { const t = q.slice(); t[i] += s * st; if (t[1] - t[0] <= want[0] + 1e-9 && t[3] - t[2] <= want[1] + 1e-9 && good(...t)) { q = t; go = true; } } }
  const X = .5 * (q[0] + q[1]), Y = .5 * (q[2] + q[3]); return { x: X * d[0] + Y * n[0], z: X * d[1] + Y * n[1], w: q[1] - q[0], d: q[3] - q[2] };
}
// a block of a grown town is closed: its houses stand wall to wall along its streets, round a court. P the block's ground, ids who lives there;
// gives [i, x, z, w, d, turn, corner] and who found no room at the street
function ring(P, ids, need, deep, R) {
  let Q = P.slice(); const lenOf = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);   // corners too slight, sides too short: gone
  for (let go = true; go && Q.length > 3;) { go = false; for (let k = 0; k < Q.length; k++) { const a = Q[(k + Q.length - 1) % Q.length], b = Q[k], c = Q[(k + 1) % Q.length], l1 = lenOf(a, b), l2 = lenOf(b, c), x = ((b.x - a.x) * (c.x - b.x) + (b.z - a.z) * (c.z - b.z)) / (l1 * l2 || 1); if (l1 < .0030 || x > .985) { Q.splice(k, 1); go = true; break; } } }
  const n = Q.length, cx = Q.reduce((s, p) => s + p.x, 0) / n, cz = Q.reduce((s, p) => s + p.z, 0) / n; if (polyArea(Q) < 0) Q.reverse();
  const S = Q.map((a, k) => { const b = Q[(k + 1) % n], L = lenOf(a, b), d = [(b.x - a.x) / L, (b.z - a.z) / L]; let m = [-d[1], d[0]]; if (m[0] * (cx - a.x) + m[1] * (cz - a.z) < 0) m = [-m[0], -m[1]]; return { a, L, d, m }; });
  let inr = 0; for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const x = cx + (i / 8 - 1) * .06, z = cz + (j / 8 - 1) * .06; inr = Math.max(inr, Math.min(...S.map(s => s.m[0] * (x - s.a.x) + s.m[1] * (z - s.a.z)))); }
  if (inr < 1.12 * deep) return null;
  S.forEach((s, k) => { const t = S[(k + 1) % n], c = -(s.d[0] * t.d[0] + s.d[1] * t.d[1]), sn = Math.sqrt(Math.max(.02, 1 - c * c)); s.U = Math.max(0, s.L - deep * (c <= 0 ? sn : (1 + c) / sn)); if (s.U < .0055) s.U = 0; });
  const all = S.reduce((q, s) => q + s.U, 0); if (all < .02) return null; const edge = i => Math.min(...S.map(s => s.m[0] * (ids.x[i] - s.a.x) + s.m[1] * (ids.z[i] - s.a.z)));
  let row = ids.slice(), left = []; const sum = l => l.reduce((q, i) => q + need(i), 0); { const by = row.slice().sort((i, j) => (edge(j) - .4 * need(j)) - (edge(i) - .4 * need(i))); while (sum(row) > 1.30 * all && row.length > 4) { const i = by.shift(); left.push(i); row = row.filter(j => j !== i); } }
  const at = i => { let b = 1e9, w = 0, o = 0; for (const s of S) { const u = clamp((ids.x[i] - s.a.x) * s.d[0] + (ids.z[i] - s.a.z) * s.d[1], 0, s.L), e = Math.hypot(s.a.x + s.d[0] * u - ids.x[i], s.a.z + s.d[1] * u - ids.z[i]); if (e < b) { b = e; w = o + Math.min(u, s.U); } o += s.U; } return w; }; row = row.map(i => [at(i), i]).sort((p, q) => p[0] - q[0]).map(e => e[1]);
  const f = Math.min(1.45, all / sum(row)), out = []; let k = 0; while (k < n && !S[k].U) k++; let used = 0, on = []; const flush = () => { const s = S[k]; if (on.length) { const w0 = on.reduce((q, e) => q + e[1], 0), g = f < 1.45 ? s.U / w0 : Math.min(1, s.U / w0); let u = 0, gap = Math.max(0, s.U - w0 * g); const hole = Math.floor(R() * (on.length + 1)); on.forEach(([i, w], q) => { if (q === hole) u += gap; const W = w * g, D = Math.min(inr * 1.25, Math.max(deep * (.94 + .12 * R()), .92 * need(i) < .0145 ? 0 : .92 * need(i))), st = .0003 * R(); out.push([i, s.a.x + s.d[0] * (u + W / 2) + s.m[0] * (D / 2 + st), s.a.z + s.d[1] * (u + W / 2) + s.m[1] * (D / 2 + st), W, D, Math.atan2(-s.d[1], s.d[0]) + (-s.d[1] * s.m[0] + s.d[0] * s.m[1] > 0 ? Math.PI : 0), q === 0 || q === on.length - 1 ? 1 : 0]); u += W; }); } on = []; used = 0; };
  for (const i of row) { const w = need(i) * f; if (used + .5 * w > S[k].U && S.slice(k + 1).some(s => s.U)) { flush(); do k++; while (!S[k].U); } on.push([i, w]); used += w; } flush();
  let I = Q; for (const s of S) I = inside(I, s.m, s.m[0] * s.a.x + s.m[1] * s.a.z + deep + .0042); return { out, left, court: I, inr };
}
function houses(cuts, net, px, pz, own, shore, R, say, church) {
  const B = Array.from({ length: NN }, () => null), widthOn = cuts.S.map(s => []); for (const e of net.L) { if (e.s < 0) continue; const s = cuts.S[e.s], p = net.XW[e.a], q = net.XW[e.b], t = v => v[0] * s.d[0] + v[1] * s.d[1]; widthOn[e.s].push([Math.min(t(p), t(q)), Math.max(t(p), t(q)), e.w, e.c]); }
  const half = (sid, a, b) => { if (sid < 0) return [0, -1]; const s = cuts.S[sid], t0 = a.x * s.d[0] + a.z * s.d[1], t1 = b.x * s.d[0] + b.z * s.d[1], lo = Math.min(t0, t1), hi = Math.max(t0, t1); let w = 0, c = -1; for (const e of widthOn[sid]) if (e[1] > lo + 1e-4 && e[0] < hi - 1e-4 && e[2] > w) { w = e[2]; c = e[3]; } return s.tag === 'sq' ? [0, c] : [.5 * w, c]; };
  let small = 0, closed = 0, courts = 0; const flag = (i, more) => (church.has(i) ? 2 : 0) | more;
  // houses side by side in rows, each in its share of the ground P (d: the way the rows run)
  const inRows = (P, ids, d, kind, com_, sides, detached) => {
    const nn = [-d[1], d[0]], n = ids.length, proj = i => [px[i] * d[0] + pz[i] * d[1], px[i] * nn[0] + pz[i] * nn[1]], vs = P.map(p => p.x * nn[0] + p.z * nn[1]), deepAll = Math.max(...vs) - Math.min(...vs);
    const rowsN = n > 3 && deepAll > .0125 ? (n > 14 && deepAll > .040 ? 3 : 2) : 1, sorted = ids.map(i => [i, ...proj(i)]).sort((a, e) => a[2] - e[2]), need = i => wide(N.deg[i]) + (detached ? .0022 : 0), rows = []; const tot = ids.reduce((s, i) => s + need(i), 0); { let k = 0, s = 0; rows.push([]); for (const e of sorted) { if (s > tot * (k + 1) / rowsN - .5 * need(e[0]) && k < rowsN - 1) { k++; rows.push([]); } rows[k].push(e); s += need(e[0]); } }
    // the rows' shares of the depth: as their deepest house wants, but at least a fair share
    const vm = Math.min(...vs), dw = rows.map(r => Math.max(...r.map(e => need(e[0])), .5 * deepAll / rows.length)), dt = dw.reduce((s, x) => s + x, 0); let v = vm;
    rows.forEach((row, ri) => {
      const a = v, e = v + deepAll * dw[ri] / dt; v = e; let Q = inside(P, nn, a - (ri ? 0 : 1e-4)); Q = inside(Q, [-nn[0], -nn[1]], -(e + (ri < rows.length - 1 ? 0 : 1e-4))); if (Q.length < 3) Q = P;
      row.sort((s, t) => s[1] - t[1]); const us = Q.map(p => p.x * d[0] + p.z * d[1]), um = Math.min(...us), len = Math.max(...us) - um, sum = row.reduce((s, q) => s + need(q[0]), 0); let u = um;
      const front = rows.length === 1 ? (sides.reduce((s, q) => (q.c > s.c && Math.abs(q.d[0] * d[0] + q.d[1] * d[1]) > .7 ? q : s), { c: -2, n: [nn[0], nn[1]] }).n) : ri === 0 ? nn : ri === rows.length - 1 ? [-nn[0], -nn[1]] : nn, toward = front[0] * nn[0] + front[1] * nn[1] > 0 ? -1 : 1;   // (the front looks to the street: -1 the low side)
      for (const q of row) {
        const i = q[0], share = len * need(i) / sum; let l = inside(Q, d, u); l = inside(l, [-d[0], -d[1]], -(u + share)); u += share; if (l.length < 3) l = Q;
        const h = height(N.deg[i]), gap = detached ? (kind === 'v' ? .0011 : .0007) : 0, W = wide(N.deg[i]), wantW = detached ? W * (kind === 'h' ? 1.55 : 1.08) : Math.max(W * 1.35, .009), depth = kind === 't' ? W * 1.1 : kind === 'v' ? .0070 : kind === 'h' ? .0110 : Math.max(.0078 + .0014 * R(), W);
        let r = fit(l, d, null, [wantW, depth]); if (!r || r.w < .0024 || r.d < .0024) { small++; r = { x: l.reduce((s, p) => s + p.x, 0) / l.length, z: l.reduce((s, p) => s + p.z, 0) / l.length, w: Math.max(.0032, r ? r.w : 0), d: Math.max(.0032, r ? r.d : 0) }; }
        // up to the street with it
        if (!detached && r.d < .9 * (e - a)) { const st = .0004; for (let k = 0; k < 40; k++) { const t = { ...r, x: r.x + toward * nn[0] * st, z: r.z + toward * nn[1] * st }, ok = [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([sx, sz]) => { const x = t.x + d[0] * sx * t.w / 2 + nn[0] * sz * t.d / 2, z = t.z + d[1] * sx * t.w / 2 + nn[1] * sz * t.d / 2; return l.every((p, k) => { const o = l[(k + 1) % l.length], ex = o.x - p.x, ez = o.z - p.z, c = ex * (z - p.z) - ez * (x - p.x), area = polyArea(l); return area > 0 ? c >= -1e-8 : c <= 1e-8; }); }); if (!ok) break; r = t; } }
        // a tower's foot: as much of its share as is left, three or four floors of it
        let pod = null; if (h * M > 52 && !church.has(i)) { const f = fit(l, d, null, [Math.min(3.0 * r.w, 78 / M), Math.min(2.6 * r.d, 66 / M)]); if (f && f.w * f.d > 1.35 * r.w * r.d) pod = [f.x, f.z, f.w - .0010, f.d - .0010]; }
        r.w = Math.max(.0026, r.w - 2 * gap); r.d = Math.max(.0026, r.d - 2 * gap);
        B[i] = { i, x: r.x, z: r.z, w: r.w, d: r.d, a: Math.atan2(-d[1], d[0]) + (toward > 0 ? 0 : Math.PI), h, c: com_, k: kind, n: N.deg[i], pod, f: flag(i, 0) };   // (local x along the front, local z out to the street)
      }
    });
  };
  for (const b of cuts.lots) {
    // what the streets leave of the block, with a pavement
    const W2 = b.P.map((a, i) => { const q = b.P[(i + 1) % b.P.length]; return half(a.s, a, q); }), U = b.P.map(p => { const [x, z] = unbend(p.x, p.z); return { x, z, s: p.s }; });
    let P = U.slice(), sides = []; for (let i = 0; i < U.length; i++) { const a = U[i], q = U[(i + 1) % U.length], l = Math.hypot(q.x - a.x, q.z - a.z); if (l < 1e-6) continue; const [h, c] = W2[i], walk = c < 0 ? .0004 : c > 2 ? .0030 : c > 1 ? .0021 : .0011; let n = [-(q.z - a.z) / l, (q.x - a.x) / l], k = n[0] * a.x + n[1] * a.z; const m = U.reduce((s, p) => s + n[0] * p.x + n[1] * p.z - k, 0); if (m < 0) { n = [-n[0], -n[1]]; k = -k; } sides.push({ n, l, c, d: [(q.x - a.x) / l, (q.z - a.z) / l], s: a.s, a, q }); const t = inside(P, n, k + h + walk).map(p => (p.s === -2 ? { ...p, s: -3 } : p)); if (t.length > 2) P = t; }
    b.Q = P; b.sides = sides; const ids = b.ids, n = ids.length; ids.x = px; ids.z = pz; if (b.place) { for (const i of ids) B[i] = { i, x: px[i], z: pz[i], w: wide(N.deg[i]), d: wide(N.deg[i]), a: .32, h: height(N.deg[i]), c: b.c, k: 't', n: N.deg[i], f: 0 }; continue; }
    // long side: along the busiest of the long sides
    let L = null; for (const s of sides) { const v = s.l * (1 + .15 * Math.max(0, s.c)); if (s.c >= 0 && (!L || v > L.v) || !L) L = { v: s.c >= 0 ? v : 0, s }; } const d = L.s.d, nn = [-d[1], d[0]], proj = i => [px[i] * d[0] + pz[i] * d[1], px[i] * nn[0] + pz[i] * nn[1]];
    // the ground the houses stand on, not the whole of a lot that runs out into a park or the water
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const i of ids) { const [u, v] = proj(i), r = .5 * wide(N.deg[i]) + .0040; u0 = Math.min(u0, u - r); u1 = Math.max(u1, u + r); v0 = Math.min(v0, v - r); v1 = Math.max(v1, v + r); }
    P = inside(P, d, u0); P = inside(P, [-d[0], -d[1]], -u1); P = inside(P, nn, v0); P = inside(P, [-nn[0], -nn[1]], -v1); if (P.length < 3) P = b.Q;
    // few houses on much ground (gardens, the shore, an islet): each stands where it stands
    const area = Math.abs(polyArea(P)) / 2, full = ids.reduce((q, i) => q + (wide(N.deg[i]) + .003) ** 2, 0) / area;
    if (full < .34 || n < 3) { for (const i of ids) { const W = wide(N.deg[i]), w = Math.max(W, .0060) * (.95 + .35 * R()), e = Math.max(W, .0056) * (.95 + .2 * R()); let x = px[i], z = pz[i]; for (let k = 0; k < 3; k++) for (const s of sides) { const v = s.n[0] * x + s.n[1] * z - (s.n[0] * s.a.x + s.n[1] * s.a.z), need = .5 * Math.hypot(w, e) + (s.c < 0 ? 0 : .003 + .002 * s.c); if (v < need && s.c >= 0) { x += s.n[0] * (need - v); z += s.n[1] * (need - v); } } B[i] = { i, x, z, w: church.has(i) ? 17 / M : w, d: church.has(i) ? 34 / M : e, a: Math.atan2(-d[1], d[0]) + (R() - .5) * .3 + (R() < .3 ? Math.PI / 2 : 0), h: height(N.deg[i]), c: b.c, k: b.kind === 't' ? 't' : b.kind === 'h' ? 'h' : 'v', n: N.deg[i], free: 1, f: flag(i, 1) }; } continue; }
    if ('gpo'.includes(b.kind) && n > 4) {
      const deep = (b.kind === 'o' ? .0068 : .0080) + .0008 * R(), rg = ring(P, ids, i => (church.has(i) ? 17 / M : wide(N.deg[i]) * (b.kind === 'o' ? .90 : 1)), deep, R);
      if (rg) { closed++; for (const [i, x, z, w, e, a, corner] of rg.out) { const ch = church.has(i), D = ch ? Math.min(34 / M, 1.6 * rg.inr) : e, more = (D - e) / 2; B[i] = { i, x: x - Math.sin(a) * more, z: z - Math.cos(a) * more, w: ch ? Math.min(w, 17 / M) : w, d: D, a, h: height(N.deg[i]), c: b.c, k: b.kind, n: N.deg[i], f: flag(i, corner ? 4 : 0) }; }
        if (rg.left.length) { courts += rg.left.length; const l = rg.left; if (rg.court.length > 2 && Math.abs(polyArea(rg.court)) / 2 > 1e-5) inRows(rg.court, l, d, 'v', b.c, sides, true); else for (const i of l) { B[i] = { i, x: px[i], z: pz[i], w: .0050, d: .0050, a: Math.atan2(-d[1], d[0]), h: height(N.deg[i]), c: b.c, k: b.kind, n: N.deg[i], f: 0 }; small++; } }
        continue; }
    }
    inRows(P, ids, d, b.kind, b.c, sides, b.kind === 'v' || b.kind === 'h' || b.kind === 't');
  }
  // nobody's corner over the water: such a house goes back to where its protein stands, or away from the shore
  let back = 0; const wetBy = b => { let m = 1; const c = Math.cos(b.a), q = Math.sin(b.a); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m = Math.min(m, shore(b.x + (c * u * b.w + q * v * b.d) / 2, b.z + (-q * u * b.w + c * v * b.d) / 2)); return m; };
  for (const b of B) { if (wetBy(b) > .0012) continue; back++; const i = b.i, W = Math.max(wide(b.n), .005); b.x = px[i]; b.z = pz[i]; b.w = Math.min(b.w, W * 1.1); b.d = Math.min(b.d, W * 1.1); b.free = 1; b.pod = null; for (let k = 0; k < 14 && wetBy(b) < .0014; k++) { const e = .004, gx = shore(b.x + e, b.z) - shore(b.x - e, b.z), gz = shore(b.x, b.z + e) - shore(b.x, b.z - e), l = Math.hypot(gx, gz) || 1; b.x += gx / l * .0009; b.z += gz / l * .0009; if (k > 8) { b.w *= .94; b.d *= .94; } } }
  say(`${closed} closed blocks, ${courts} houses in their courts; houses with hardly room: ${small}; taken back from the water: ${back}`);
  const off = B.map((b, i) => Math.hypot(b.x - flat[2 * i] * LAY, b.z - flat[2 * i + 1] * LAY)).sort((a, b) => a - b); say(`from where the network has them: half of the houses under ${(off[NN >> 1] * M).toFixed(0)} m, 95 % under ${(off[Math.floor(.95 * NN)] * M).toFixed(0)} m, the most ${(off[NN - 1] * M).toFixed(0)} m`);
  return B;
}
const polyArea = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p.x * q.z - q.x * p.z; }, 0);


// ======================================================= 5. lamps, and the light they throw ==
// every street has its lamps, by how wide it is; the quays too. What falls where is worked out with the houses standing in the way: the
// ground reads it, and so do the walls, at their foot
export const LE = 1.3, LN = 2048, LC = 2 * LE / LN;     // the picture of the light: -1.3 to 1.3
const STEP = [.0230, .0190, .0155, .0115, .0100], POWER = [.24, .46, .95, 1.75, 2.5];   // (a lane a bead here and there, a street a string of them, an avenue one ribbon)
function lamps(P, R) {
  const { X, L } = P.net, out = []; for (const e of L) { const p = X[e.a], q = X[e.b], l = e.l, d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-d[1], d[0]], m = Math.max(1, Math.round(l / STEP[e.c])), br = e.water > .003 ? 1 : 0; for (let i = 0; i < m; i++) for (const side of e.c > 1 || br ? [-1, 1] : [((i & 1) * 2 - 1) * (e.s & 1 ? 1 : -1)]) { const t = (i + .5 + (br ? 0 : .16 * (R() - .5))) / m * l, o = side * Math.max(.0008, .5 * e.w - .0006); const x = p[0] + d[0] * t + n[0] * o, z = p[1] + d[1] * t + n[1] * o; out.push({ x, z, c: e.c, br, f: POWER[e.c] * (.82 + .36 * R()), wet: P.shore(x, z) < 0 }); } }
  return out;
}
// the shore as lines (marching squares on the land's grid), joined and smoothed
function coast(land, level) {
  const seg = new Map(), key = (x, z) => Math.round(x * 4e5) * 4e6 + Math.round(z * 4e5), at = (i, j) => land[j * GN + i] - level, P = (i, j) => [(i + .5) * GC - E, (j + .5) * GC - E], cutp = (a, b, u, v) => { const t = u / (u - v); return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
  for (let j = 0; j < GN - 1; j++) for (let i = 0; i < GN - 1; i++) { const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], c = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], x = []; for (let k = 0; k < 4; k++) { const a = v[k], b = v[(k + 1) % 4]; if ((a > 0) !== (b > 0)) x.push([cutp(c[k], c[(k + 1) % 4], a, b), a > 0]); } for (let k = 0; k + 1 < x.length; k += 2) { const [a, b] = x[k][1] ? [x[k][0], x[k + 1][0]] : [x[k + 1][0], x[k][0]]; seg.set(key(...a), [a, b]); } }
  const out = []; while (seg.size) { const [k0, s0] = seg.entries().next().value; seg.delete(k0); const l = [s0[0], s0[1]]; for (;;) { const k = key(...l[l.length - 1]), n = seg.get(k); if (!n) break; seg.delete(k); l.push(n[1]); } if (l.length > 6) out.push(l); }
  return out;
}
const evenly = (l, st) => { const o = [l[0]]; let d = 0; for (let i = 1; i < l.length; i++) { let a = l[i - 1]; const b = l[i]; let s = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d + s >= st) { const t = (st - d) / s; a = [mix(a[0], b[0], t), mix(a[1], b[1], t)]; o.push(a); s = Math.hypot(b[0] - a[0], b[1] - a[1]); d = 0; } d += s; } return o; };
const seg = (x, z, p, q) => { const a = q[0] - p[0], b = q[1] - p[1], t = clamp(((x - p[0]) * a + (z - p[1]) * b) / (a * a + b * b || 1)); return [Math.hypot(x - p[0] - a * t, z - p[1] - b * t), t]; };
// ---- pictures of the ground, seen from above
const raster = (n, e) => ({ n, e, c: 2 * e / n, d: new Float32Array(n * n) });
function fillPoly(g, P, v, how = (a, b) => Math.max(a, b)) { let z0 = 1e9, z1 = -1e9; for (const p of P) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const J = z => (z + g.e) / g.c - .5; for (let j = Math.max(0, Math.ceil(J(z0))); j <= Math.min(g.n - 1, Math.floor(J(z1))); j++) { const z = (j + .5) * g.c - g.e, xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= z) !== (b[1] <= z)) xs.push(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil(J(xs[k]))); i <= Math.min(g.n - 1, Math.floor(J(xs[k + 1]))); i++) g.d[j * g.n + i] = how(g.d[j * g.n + i], v); } }
const corners = (b, m = 0) => { const c = Math.cos(b.a), q = Math.sin(b.a), w = b.w / 2 + m, d = b.d / 2 + m; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + c * u * w + q * v * d, b.z - q * u * w + c * v * d]); };
const strip = (p, q, w, more = 0) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, d = [(q[0] - p[0]) / l * more, (q[1] - p[1]) / l * more], n = [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2]; return [[p[0] - d[0] + n[0], p[1] - d[1] + n[1]], [q[0] + d[0] + n[0], q[1] + d[1] + n[1]], [q[0] + d[0] - n[0], q[1] + d[1] - n[1]], [p[0] - d[0] - n[0], p[1] - d[1] - n[1]]]; };
function soft(g, r) { const n = Math.max(1, Math.round(r / g.c)), N = g.n, t = new Float32Array(N * N); for (let k = 0; k < 3; k++) for (const [s, d, st, li] of [[g.d, t, 1, N], [t, g.d, N, 1]]) for (let l = 0; l < N; l++) { const o = l * li; let q = 0; for (let i = -n; i <= n; i++) q += s[o + clamp(i, 0, N - 1) * st]; for (let i = 0; i < N; i++) { d[o + i * st] = q / (2 * n + 1); q += s[o + Math.min(i + n + 1, N - 1) * st] - s[o + Math.max(i - n, 0) * st]; } } return g; }
const get = (g, x, z) => { const u = clamp((x + g.e) / g.c - .5, 0, g.n - 1.001), v = clamp((z + g.e) / g.c - .5, 0, g.n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.n + i; return (g.d[k] * (1 - a) + g.d[k + 1] * a) * (1 - b) + (g.d[k + g.n] * (1 - a) + g.d[k + g.n + 1] * a) * b; };
function thrown(P, L) {   // the lamps' light on the ground
  const g = raster(LN, LE), full = raster(LN, LE); for (const b of P.B) fillPoly(full, corners(b, -.0004), b.h); const H = .0052, reach = .024, n = Math.ceil(reach / LC);
  for (const l of L) { if (l.wet && !l.br) continue; const u = (l.x + LE) / LC - .5, v = (l.z + LE) / LC - .5; for (let j = Math.ceil(v - n); j <= v + n; j++) for (let i = Math.ceil(u - n); i <= u + n; i++) { if (i < 0 || j < 0 || i >= LN || j >= LN) continue; const dx = (i - u) * LC, dz = (j - v) * LC, d2 = dx * dx + dz * dz; if (d2 > reach * reach) continue; let k = l.f * Math.pow(1 + d2 / (H * H), -1.5) * (1 - d2 / (reach * reach)); if (k < .004) continue; const m = Math.ceil(Math.sqrt(d2) / LC); let seen = 1; for (let q = 2; q < m - 1; q++) { const t = q / m; if (full.d[Math.round(v + (j - v) * t) * LN + Math.round(u + (i - u) * t)] > H * (1 - t)) { seen *= .45; if (seen < .06) break; } } g.d[j * LN + i] += k * seen; } }
  return { g, full };
}
// how much sky the ground sees between the houses: sixteen ways round, how high they stand
function sky(full, n) {
  const o = raster(n, LE), st = Math.round(LN / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * st + st / 2, y = j * st + st / 2; let s = 0; for (let a = 0; a < 12; a++) { const c = Math.cos(a / 12 * TAU), q = Math.sin(a / 12 * TAU); let t = 0; for (let k = 1; k <= 9; k++) { const r = 1.6 * k * k ** .35, X = Math.round(x + c * r), Y = Math.round(y + q * r); if (X < 0 || Y < 0 || X >= LN || Y >= LN) break; const h = full.d[Y * LN + X]; if (h) t = Math.max(t, h / (r * LC)); } s += 1 / (1 + t * t); } o.d[j * n + i] = s / 12; }
  return o;
}
const grey = (g, q = 60, say = '') => { const b = Buffer.alloc(g.n * g.n); for (let i = 0; i < b.length; i++) b[i] = clamp(Math.round(255 * g.d[i]), 0, 255); return webp(b, g.n, g.n, q, 'gray'); };
const webp = (b, w, h, q, kind) => execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', kind + ':-', '-quality', String(q), '-define', 'webp:method=6', 'webp:-'], { input: b, maxBuffer: 1 << 28 });

// ================================================================ 6. the land round about ==
// not data: the bay (inland, above), wooded hills behind it, towns and villages along its shores and up the valleys. A net of points on rings: how high
// each stands; a picture of all of it (where the shore is, where woods are, how many lights are near); and the lights themselves
export const RING = [1.5, 1.8, 2.1, 2.4, 2.65, 2.9, 3.15, 3.4, 3.7, 4, 4.35, 4.7, 5.1, 5.5, 6, 6.6, 7.3, 8.1, 9.1, 10.3, 11.8, 14, 18], SEG = 144, FE = 5.6, FN = 1024;
function hills(R, P) {
  const ridge = (x, z, q) => { let s = 0, a = .5, w = 1; for (let k = 0; k < 4; k++) { const v = (1 - Math.abs(cn(x * q, 31 + 5 * k, z * q))) ** 2; s += a * v * w; w = v; a *= .5; q *= 2.1; } return s; };
  const high = (x, z) => { const t = inland(x, z), r = Math.hypot(x, z); if (t < 0) return Math.max(-.2, .25 * t); const up = smooth(.12, 1.5, t), far = smooth(1.0, 4.4, t); return smooth(1.42, 2.0, r) * (.002 + .016 * smooth(0, .5, t) + .17 * up * ridge(x, z, .8) + .50 * far * ridge(x + 3, z - 5, .42)); };
  const out = new Int16Array(RING.length * SEG); RING.forEach((r, i) => { for (let j = 0; j < SEG; j++) { const a = (j + .5 * (i % 2)) / SEG * TAU; out[i * SEG + j] = Math.round(high(r * Math.sin(a), -r * Math.cos(a)) * 40000); } });
  // towns: many small, few large, near the water and on low ground, none like the next; closer together towards the town
  const V = [], lot = () => { const r = 1.25 + 4.6 * Math.pow(R(), 1.35), a = R() * TAU; return [r * Math.sin(a), -r * Math.cos(a)]; };
  for (let k = 0; k < 9000 && V.length < 190; k++) { const [x, z] = lot(), t = inland(x, z), h = high(x, z); if (t < .02 || h > .05 || R() > Math.exp(-t / .55) + .12) continue; const s = .20 + .85 * Math.pow(R(), 3.0); if (V.some(v => Math.hypot(v[0] - x, v[1] - z) < .07 + .13 * (s + v[2]))) continue; V.push([x, z, s, R() * TAU, .35 + .5 * R()]); }
  const L = [], put = (x, z, l) => { if (inland(x, z) < .006 || Math.hypot(x, z) < 1.02 || (Math.hypot(x, z) < 1.3 && P.net.houseNear(x, z) < .05) || bil(P.land, x, z) < .004 && Math.max(Math.abs(x), Math.abs(z)) < 1.45) return; const h = high(x, z); if (h < .13) L.push([x, h, z, clamp(l, .05, .999)]); };
  const glint = () => .10 + .85 * Math.pow(R(), 2.6);
  for (const [x, z, s, t, q] of V) { const m = Math.round(12 + 62 * s ** 1.5), arms = Array.from({ length: 3 + Math.floor(3 * s) }, () => [R() * TAU, .7 * (R() - .5)]); for (let k = 0; k < m; k++) { let u, v; if (R() < .55) { const [a, b] = arms[Math.floor(R() * arms.length)], r = .16 * s * Math.pow(R(), .8), w = a + b * r / (.16 * s); u = r * Math.cos(w) + .004 * (R() - .5); v = r * Math.sin(w) + .004 * (R() - .5); } else { const r = .13 * s * Math.sqrt(-Math.log(1 - .98 * R())), w = R() * TAU; u = r * Math.cos(w); v = r * q * Math.sin(w); } put(x + Math.cos(t) * u - Math.sin(t) * v, z + Math.sin(t) * u + Math.cos(t) * v, glint()); } }
  // the roads from one to the next, each going its own way about the hills, lamps where there are houses, none for long stretches; the shore's own string
  const done = new Set(); V.forEach((v, i) => { for (const [d, j] of V.map((w, j) => [Math.hypot(w[0] - v[0], w[1] - v[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 4)) { const k = Math.min(i, j) * 1000 + Math.max(i, j); if (d > 1.1 || done.has(k)) continue; done.add(k); const w = V[j], m = Math.ceil(d / .020), b1 = .35 * (R() - .5) * d, ph = R() * 9; for (let e = 1; e < m; e++) { const t = e / m + .4 * (R() - .5) / m, o = 4 * t * (1 - t) * (b1 + .10 * cn(ph, t * 3.1, 0) + .04 * cn(ph + 7, t * 9, 0)), x = mix(v[0], w[0], t) - (w[1] - v[1]) / d * o, z = mix(v[1], w[1], t) + (w[0] - v[0]) / d * o; if (cn(x * 5, 4, z * 5) + .9 * R() - .35 > .18) put(x, z, .06 + .24 * R()); } } });
  for (let k = 0; k < 40000 && L.length < 3600; k++) { const [x, z] = lot(), t = inland(x, z); if (t < .008 || t > .10 || R() > .75 * smooth(-.25, .45, cn(x * 1.6, 9, z * 1.6)) * Math.exp(-t / .035)) continue; put(x, z, .06 + .5 * Math.pow(R(), 3)); }
  // a few boats, each two or three lights on the water
  for (let k = 0, b = 0; k < 4000 && b < 26; k++) { const r = .75 + 1.7 * R(), a = R() * TAU, x = r * Math.sin(a), z = -r * Math.cos(a); if (inland(x, z) > -.03 || (Math.max(Math.abs(x), Math.abs(z)) < 1.45 && bil(P.land, x, z) > -.03)) continue; b++; const t = R() * TAU, m = 2 + Math.floor(2.4 * R()); for (let e = 0; e < m; e++) L.push([x + Math.cos(t) * .009 * e, 0, z + Math.sin(t) * .009 * e, clamp(.45 + .5 * R())]); }
  // the picture: shore, woods, light
  const g = () => ({ n: FN, e: FE, c: 2 * FE / FN, d: new Float32Array(FN * FN) }), sh = g(), wood = g(), glow = g(); const rv = P.rivers[0].pts, wide_ = P.rivers[0].wide;
  for (let j = 0, k = 0; j < FN; j++) for (let i = 0; i < FN; i++, k++) { const x = (i + .5) * sh.c - FE, z = (j + .5) * sh.c - FE; let t = inland(x, z); const m = Math.max(Math.abs(x), Math.abs(z)); if (m < 1.48) t = bil(P.land, x, z); else if (z < -1.2) { const q = -(z + 1.42), cx = .22 + .16 * Math.sin(q * 2.1) + .10 * q + .10 * Math.sin(q * 3.7 + 1), w = .027 * Math.exp(-.62 * q); t = Math.min(t, Math.abs(x - cx) - w); } sh.d[k] = .5 + clamp(t, -.2, .2) / .4; wood.d[k] = smooth(-.28, .30, oct(x + 11, z, 1.15, 3) + .25 * smooth(.02, .10, high(x, z))); }
  for (const [x, , z, l] of L) { if (inland(x, z) < 0) continue; const n = 9, u = (x + FE) / glow.c - .5, v = (z + FE) / glow.c - .5; for (let j = Math.ceil(v - n); j <= v + n; j++) for (let i = Math.ceil(u - n); i <= u + n; i++) if (i >= 0 && j >= 0 && i < FN && j < FN) glow.d[j * FN + i] += .10 * (.3 + l) * Math.exp(-((i - u) ** 2 + (j - v) ** 2) / 11); }
  for (let i = 0; i < glow.d.length; i++) glow.d[i] = Math.sqrt(clamp(glow.d[i])); return { out, L, sh, wood, glow };
}
// ============================================================================ 7. trees ==
function trees(P, green, built, road, R) {
  const T = [], C = .006, H = new Set(), key = (x, z) => Math.round(x / C) * 4096 + Math.round(z / C), put = (x, z, r) => { const k = key(x, z); if (H.has(k)) return; H.add(k); T.push([x, z, r]); }, { X, L } = P.net, sq = (x, z) => { const a = x - SQ.at[0], b = z - SQ.at[1]; return Math.max(Math.abs(a * SQ.u[0] + b * SQ.u[1]) - SQ.hw, Math.abs(a * SQ.v[0] + b * SQ.v[1]) - SQ.hd) < .001; };
  // rows of trees along the wide streets
  for (const e of L) { if (e.c < 2 || e.water > .003) continue; const p = X[e.a], q = X[e.b], d = [(q[0] - p[0]) / e.l, (q[1] - p[1]) / e.l], m = Math.floor(e.l / .0088); for (let i = 1; i < m; i++) for (const s of [-1, 1]) { const t = (i + .2 * (R() - .5)) * e.l / m, o = s * (.5 * e.w + .0010), x = p[0] + d[0] * t - d[1] * o, z = p[1] + d[1] * t + d[0] * o; if (R() < .86 && !get(built, x, z) && !sq(x, z) && P.shore(x, z) > .002) put(x, z, .0024 + .0010 * R()); } }
  // round TP53's tower two rings of them
  for (const [r, n] of [[.0335, 26], [.0405, 32]]) for (let k = 0; k < n; k++) { const a = (k + .15 * (R() - .5)) / n * TAU; if (k % 7 === 0) continue; const x = TPA[0] + r * Math.cos(a), z = TPA[1] + r * Math.sin(a); if (!get(built, x, z) && !get(road, x, z)) put(x, z, .0026 + .0008 * R()); }
  // parks and courts: groves, thick in their middle, and grass between them
  const rows = T.length; for (let k = 0; k < 120000 && T.length < rows + 2700; k++) { const x = (R() - .5) * 2.4, z = (R() - .5) * 2.4, g = get(green, x, z); if (g < .5 || R() > g * g || P.shore(x, z) < .004) continue; const b = P.net.houseNear(x, z), w = oct(x + 3, z + 8, 9, 2); if (R() > (b < .022 ? .35 : smooth(-.02, .16, w) * (b < .12 ? 1 : .25))) continue; put(x, z, .0026 + .0024 * R()); }
  return T;
}
// ================================================= 8. what lights up along the streets, chapter by chapter ==
// disease genes, each held against a source that names it (list, sources and what was struck out: src/notes/diseases.md). MS and RA: the genes
// the big association studies name for a region they found, so linked to the disease and not proven to cause it; peroxisomal disorders: genes
// with a disease of their own in UniProt. src/test-data.mjs holds that MS and RA overlap on the map and the third lies apart
export const DIS = {
  ms: 'HLA-DRB1 HLA-A HLA-B IL7R IL2RA TNFRSF1A CD58 IRF8 CD6 TYK2 STAT3 CD40 EVI5 RGS1 IL12A CXCR5 CD86 TAGAP BACH2 VCAM1 SP140 IL22RA2 ZFP36L1 MAPK1 TNFSF14 STAT4 TNFAIP3 EOMES CLEC16A PLEK MMEL1 CBLB PTGER4 IL7 CYP27B1 IL12B MERTK MYC CLECL1 BATF MALT1 NFKB1 CD226 CD28 SOCS1',
  ra: 'HLA-DRB1 PTPN22 STAT4 TRAF1 TNFAIP3 IL2RA CTLA4 PADI4 CCR6 IRF5 CD40 AFF3 REL TYK2 IL2RB CD28 CD2 TRAF6 PRKCQ IL6R IL6ST FCGR2A FCGR3A BLK CCL21 IL2 IL21 PTPRC SPRED2 RBPJ SH2B3 RUNX1 IRAK1 GATA3 CD5 CD83 CD247 IRF8 IKZF3 CSF2 IRF4 ETS1 NFKBIE TNFSF4 HLA-DQA1 HLA-DPB1 IL20RB',
  px: 'PEX1 PEX2 PEX3 PEX5 PEX6 PEX7 PEX10 PEX11B PEX12 PEX13 PEX14 PEX16 PEX19 PEX26 ABCD1 ABCD3 ACOX1 HSD17B4 AGPS GNPAT PHYH AGXT AMACR CAT SCP2 FAR1 ACBD5' };
function lights(P, say) {
  const { X, L, G, door, tree } = P.net, len = L.map(e => e.l), T = tree(door[TP53], P.net.w), at = new Float64Array(X.length).fill(-1), load = new Float64Array(L.length); at[door[TP53]] = 0; for (const i of T.ord) if (T.by[i] >= 0) at[i] = at[T.up[i]] + len[T.by[i]];
  const NB = N.partners(TP53), carry = new Float64Array(X.length); let far = 0; for (const i of NB) { carry[door[i]]++; far = Math.max(far, at[door[i]]); } for (let k = T.ord.length - 1; k > 0; k--) { const i = T.ord[k]; if (carry[i]) { load[T.by[i]] += carry[i]; carry[T.up[i]] += carry[i]; } }
  say(`TP53's ${NB.length} partners over ${load.filter(v => v > 0).length} pieces of street, the furthest ${(far * M / 1000).toFixed(1)} km away`);
  // the groups' own streets: where the links among a group's proteins run
  const hood = new Uint8Array(L.length).fill(255), hw = new Float64Array(L.length); { const mem = D.mods.map(() => []); for (let i = 0; i < NN; i++) if (N.modOf[i] >= 0) mem[N.modOf[i]].push(i);
    mem.forEach((m, h) => { const S = new Set(m), f = new Float64Array(L.length); for (const i of m) { const Q = tree(door[i], len), c = new Float64Array(X.length); for (const j of N.partners(i)) if (S.has(j)) c[door[j]]++; for (let k = Q.ord.length - 1; k > 0; k--) { const q = Q.ord[k]; if (c[q]) { f[Q.by[q]] += c[q]; c[Q.up[q]] += c[q]; } } } const mx = Math.max(...f); for (let e = 0; e < L.length; e++) { const v = f[e] / mx; if (v > hw[e] && v > .02) { hw[e] = v; hood[e] = h; } } }); say('groups: ' + mem.map((m, h) => `${D.mods[h].key || h} ${m.length}`).join(', ')); }
  // the way from the one pin to the other: the four links, each by its streets
  const steps = N.route(ABO, TP53).slice().reverse(), run = [door[TP53]]; for (let k = 1; k < steps.length; k++) { const Q = tree(door[steps[k - 1]], len), leg = []; for (let i = door[steps[k]]; i >= 0 && i !== door[steps[k - 1]]; i = Q.up[i]) leg.push(i); for (const i of leg.reverse()) { if (run.length > 1 && run[run.length - 2] === i) run.pop(); else run.push(i); } }
  const pts = [[P.B[TP53].x, P.B[TP53].z], ...run.map(i => X[i]), [P.B[ABO].x, P.B[ABO].z]]; say(`the route ${steps.map(i => N.sym[i]).join(' - ')}: ${pts.length} corners, ${(pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * M / 1000).toFixed(1)} km`);
  const dis = Object.keys(DIS).map(k => DIS[k].split(' ').map(s => N.ix.get(s)).filter(i => i !== undefined));
  return { at, far, load, hood, hw, pts, steps, dis, NB };
}
// the threads of the map before it (sets/net.js lays them on the ground) that lie down into the streets: which, and the way each ends up as
function lying(P, R, n, m) {
  const A = read('net').arrays, { X, door, tree, w } = P.net, all = A.tn.length, len = i => { const a = A.tends[2 * i], b = A.tends[2 * i + 1]; return Math.hypot(P.B[a].x - P.B[b].x, P.B[a].z - P.B[b].z); };
  const pick = Array.from({ length: all }, (e, i) => i).filter(i => door[A.tends[2 * i]] !== door[A.tends[2 * i + 1]] && len(i) > .05).map(i => [A.tlit[i] * (.35 + Math.min(1, len(i) / .5)) * (.3 + R()), i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(e => e[1]), by = new Map(); for (const i of pick) { const a = door[A.tends[2 * i]]; (by.get(a) || by.set(a, []).get(a)).push(i); }
  const which = [], way2 = []; for (const [a, l] of by) { const T = tree(a, w); for (const i of l) { const p = []; let k = door[A.tends[2 * i + 1]]; if (T.best[k] === Infinity) continue; for (; k >= 0; k = T.up[k]) p.push(X[k]); p.reverse(); const L = [0]; for (let q = 1; q < p.length; q++) L.push(L[q - 1] + Math.hypot(p[q][0] - p[q - 1][0], p[q][1] - p[q - 1][1])); which.push(i); for (let q = 0; q <= m; q++) { const t = L[L.length - 1] * q / m; let j = 1; while (j < L.length - 1 && L[j] < t) j++; const u = (t - L[j - 1]) / (L[j] - L[j - 1] || 1); way2.push(mix(p[j - 1][0], p[j][0], u), mix(p[j - 1][1], p[j][1], u)); } } }
  return { which, way2 };
}

// ================================================================ 9. the square ==
// where the flight ends. In metres, u to the right along sets/crowd.js's courses of stone, v towards you, from the square's middle. On three
// sides stand houses of proteins that live near: they alone were moved up to it, as high as their partners make them. The fourth is a quay
const HM = d => height(d) * M;
function around(P, R, say) {
  const { X, L } = P.net, uv = (x, z) => { const a = x - SQ.at[0], b = z - SQ.at[1]; return [(a * SQ.u[0] + b * SQ.u[1]) * M, (a * SQ.v[0] + b * SQ.v[1]) * M]; }, xz = (u, v) => [SQ.at[0] + (u * SQ.u[0] + v * SQ.v[0]) / M, SQ.at[1] + (u * SQ.u[1] + v * SQ.v[1]) / M];
  const FR = 33.2, open = [[], [], [], []], sideAt = (s, t, o) => (s === 0 ? [t, -o] : s === 1 ? [o, t] : s === 2 ? [-t, o] : [-o, -t]);   // (0 the far side, 1 the right, 2 the one behind you, 3 the left; t along it, o out from the middle)
  for (const e of L) for (const s of [0, 1, 3]) { const f = p => { const [u, v] = uv(p[0], p[1]); return s === 0 ? [u, -v] : s === 1 ? [v, u] : s === 2 ? [-u, v] : [-v, -u]; }, a = f(X[e.a]), b = f(X[e.b]), o = FR + 5; if ((a[1] - o) * (b[1] - o) < 0) { const t = mix(a[0], b[0], (o - a[1]) / (b[1] - a[1])); if (Math.abs(t) < 40) open[s].push([t, Math.max(6, e.w * M) + 2]); } }
  const tall = P.B.filter(b => { const [u, v] = uv(b.x, b.z); return b.h * M > 27 && Math.max(Math.abs(u), Math.abs(v)) < 60; }).map(b => [...uv(b.x, b.z), .72 * Math.max(b.w, b.d) * M]);
  const slots = []; for (const s of [0, 1, 3]) { let free = [[-33, 33]]; const cut = (a, b) => { free = free.flatMap(([x, y]) => (b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(q => q[1] - q[0] > 6.5))); }; for (const [t, w] of open[s]) cut(t - w / 2, t + w / 2);
    for (const [u, v, r] of tall) { const [t, o] = s === 0 ? [u, -v] : s === 1 ? [v, u] : s === 2 ? [-u, v] : [-v, -u]; if (o - r < FR + 11.5 && o + r > FR) cut(t - r - .5, t + r + .5); }
    for (const [a, b] of free) { const n = Math.max(1, Math.round((b - a) / 10.6)), w = Array.from({ length: n }, () => .8 + .4 * R()), sum = w.reduce((q, x) => q + x, 0); let t = a; for (const k of w) { const l = k / sum * (b - a); slots.push({ s, t: t + l / 2, w: l }); t += l; } } }
  const cand = P.B.filter(b => b.h * M < 25 && b.h * M > 9.4 && b.i !== TP53 && b.i !== ABO && !(b.f & 2)).map(b => { const [u, v] = uv(b.x, b.z), m = b.h * M; return [Math.max(Math.abs(u), Math.abs(v)) + (m < 12.5 ? 45 : m < 15 ? 15 : 0), b]; }).sort((a, b) => a[0] - b[0]).slice(0, slots.length).map(e => e[1]), out = [], left = new Set(cand); let most = 0;
  for (const q of slots) { const d = 10.4 + 1.4 * R(), [u, v] = sideAt(q.s, q.t, FR + d / 2); let b = null, bd = 1e9; for (const c of left) { const [x, y] = uv(c.x, c.z), e = Math.hypot(x - u, y - v); if (e < bd) { bd = e; b = c; } } left.delete(b); most = Math.max(most, bd); const [x, z] = xz(u, v); const turn = Math.atan2(SQ.v[0], SQ.v[1]) + [0, -Math.PI / 2, Math.PI, Math.PI / 2][q.s]; Object.assign(b, { x, z, w: q.w / M, d: d / M, a: turn, k: 'o', free: 0, sq: 1 + out.length }); out.push({ b, u, v, w: q.w, d, s: q.s, h: b.h * M, wall: Math.floor(R() * 10), roof: Math.floor(R() * 4) }); }
  // whoever still stands in the way of a wall steps back behind the row
  let back = 0; for (const b of P.B) { if (b.sq) continue; let [u, v] = uv(b.x, b.z); const r = .5 * Math.hypot(b.w, b.d) * M, m = Math.max(Math.abs(u), Math.abs(v)); if (m - r > FR + 12 || m > 75) continue; if (b.h * M > 27) continue; const f = (FR + 12.4 + r) / m; if (v > 20) { const q = (FR + 12.4 + r) / Math.max(1, Math.abs(u)); [b.x, b.z] = xz(u * Math.max(1, q), Math.min(v, 26)); } else [b.x, b.z] = xz(u * f, v * f); b.pod = null; back++; }
  say(`the square: ${out.length} houses round it (the furthest moved ${most.toFixed(0)} m), ${back} put behind them; streets come in at ${open.map(o => o.length).join(', ')} places`); return out;
}
const WALL = ['#d9cba9', '#c9ad83', '#d3cabb', '#b4bfae', '#cf9f7c', '#c8b59c', '#e0d8c8', '#b9a287', '#bf8368', '#a7b3b8'], TILE = ['#7d4632', '#6e3f30', '#884f38', '#5a4038'];
function maker() {   // a mesh of flat pieces, in metres. rough holds what a piece is: under .16 a lit pane (how bright), .2 dark glass, over .4 matt
  const pos = [], nrm = [], idx = [], col = [], rough = []; let T = p => p, D = v => v; const add = (P, N, c, r) => { const o = pos.length / 3; for (const p of P) { pos.push(...T(p)); nrm.push(...D(N)); col.push(...c); rough.push(r); } return o; };
  const o = { pos, nrm, idx, col, rough, frame(at, a) { const c = Math.cos(a), s = Math.sin(a); D = v => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; T = p => { const q = D(p); return [q[0] + at[0], q[1] + at[1], q[2] + at[2]]; }; },
    quad(a, b, c, d, C, r = .8) { const u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => d[k] - a[k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) return; n = n.map(x => x / l); const i = add([a, b, c, d], n, C, r); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); },
    tri(a, b, c, C, r = .8) { const u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => c[k] - a[k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); const i = add([a, b, c], n, C, r); idx.push(i, i + 1, i + 2); },
    // a box by its corners; faces: which of left right bottom top back front
    box(x0, x1, y0, y1, z0, z1, C, r = .8, faces = 'lrtfb') { if (faces.includes('f')) o.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], C, r); if (faces.includes('k')) o.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], C, r); if (faces.includes('l')) o.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], C, r); if (faces.includes('r')) o.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], C, r); if (faces.includes('t')) o.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], C, r); if (faces.includes('b')) o.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], C, r); },
    // turned on a lathe: R0 the outline from the bottom up, [radius, height]; round about it is smooth, and from piece to piece where the bend is slight
    ring(R0, n, at, C, r = .8) { const m = R0.length - 1, sn = Array.from({ length: m }, (e, i) => { const dr = R0[i + 1][0] - R0[i][0], dy = R0[i + 1][1] - R0[i][1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; }), meet = (i, j) => { if (j < 0 || j >= m || sn[i][0] * sn[j][0] + sn[i][1] * sn[j][1] < .55) return sn[i]; const x = sn[i][0] + sn[j][0], y = sn[i][1] + sn[j][1], l = Math.hypot(x, y); return [x / l, y / l]; };
      for (let i = 0; i < m; i++) { const a = meet(i, i - 1), b = meet(i, i + 1), c = Array.isArray(C[0]) ? C[i] : C, q = Array.isArray(r) ? r[i] : r, o = pos.length / 3; for (let k = 0; k <= n; k++) { const w = k / n * TAU, x = Math.cos(w), z = Math.sin(w); for (const [e, N] of [[R0[i], a], [R0[i + 1], b]]) { pos.push(...T([at[0] + e[0] * x, at[1] + e[1], at[2] + e[0] * z])); nrm.push(...D([N[0] * x, N[1], N[0] * z])); col.push(...c); rough.push(q); } } for (let k = 0; k < n; k++) { const e = o + 2 * k; if (R0[i][0] > 1e-6) idx.push(e, e + 3, e + 2); if (R0[i + 1][0] > 1e-6) idx.push(e, e + 1, e + 3); } } },
    mesh() { return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), idx: Uint32Array.from(idx), col: Float32Array.from(col), rough: Float32Array.from(rough), kind: new Uint8Array(rough.length), ao: new Float32Array(rough.length).fill(1), sun: new Float32Array(rough.length).fill(1), thick: new Float32Array(rough.length) }; } };
  return o;
}
function facades(row, R) {
  const Q = maker(), L = F.lin, sc = (c, k) => c.map(v => Math.min(.8, v * k)), WHITE = L('#d9d2c2'), IRON = L('#1d2022'), GLASS = L('#20303c'), SIGN = ['#23392f', '#4a1d1d', '#1d2c44', '#3a2a18', '#d5c9ac'].map(L), CLOTH = ['#8d2f2a', '#2f5a48', '#c9b88e', '#37506d', '#a8552d'].map(L), DOOR = ['#29463b', '#5a2a20', '#26384f', '#4c3a26', '#6a1f22'].map(L), shops = [];
  for (const h of row) {
    const turn = [0, -Math.PI / 2, Math.PI, Math.PI / 2][h.s], w = h.w, d = h.d, W = sc(L(WALL[h.wall]), .82 + .3 * R()), dark = sc(W, .62), trim = R() < .6 ? WHITE : sc(W, 1.25), tile = sc(L(TILE[h.roof]), .8 + .4 * R()); Q.frame([h.u, 0, h.v], turn);
    const lift = Math.min(.42 * d, .45 * h.h), He = h.h - lift, G = Math.min(4.1, He * .52), nf = Math.max(1, Math.round((He - G - .5) / 3.15)), fh = (He - G - .45) / nf, nb = Math.max(2, Math.round(w / 2.7)), bw = w / nb, z = d / 2, x0 = -w / 2, sh = R() < .4, bal = R() < .45 ? 1 + Math.floor(R() * nf) : 0, arch = R() < .3, ww = .52 + .08 * R(), shopy = R() < .78 || nb > 3, dr = Math.floor(R() * nb);
    // the walls that nobody looks at from the square, plain; the gables
    for (const s of [-1, 1]) { const x = s * w / 2, P = [[x, 0, s > 0 ? z : -z], [x, 0, s > 0 ? -z : z], [x, He, s > 0 ? -z : z], [x, He, s > 0 ? z : -z]]; Q.quad(...P, dark); Q.tri([x, He, s > 0 ? z : -z], [x, He, s > 0 ? -z : z], [x, h.h, 0], dark); } Q.quad([w / 2, 0, -z], [-w / 2, 0, -z], [-w / 2, He, -z], [w / 2, He, -z], dark);
    { const n = Math.max(2, Math.round(w / 3.1)), m = Math.max(1, Math.floor((He - .6) / 3.2)); for (let f = 0; f < m; f++) for (let b = 0; b < n; b++) { const u = -w / 2 + (b + .5) * w / n, y = .9 + f * 3.2, on = R() < .34, e = .46 + .1 * R(); Q.quad([u + e, y, -z - .02], [u - e, y, -z - .02], [u - e, y + 1.55, -z - .02], [u + e, y + 1.55, -z - .02], on ? L(R() < .8 ? '#ffb968' : '#ffe2b0') : GLASS, on ? .04 + .07 * R() : .2); } }
    // upper floors: bay by bay, each window set into the wall, with its frame, sill and head
    for (let f = 0; f < nf; f++) for (let b = 0; b < nb; b++) {
      const X0 = x0 + b * bw, X1 = X0 + bw, Y0 = G + f * fh, Y1 = Y0 + fh, cx = (X0 + X1) / 2, a0 = cx - ww, a1 = cx + ww, door = bal === f + 1 && (nb % 2 ? b === nb >> 1 : true) && nb < 6, b0 = Y0 + (door ? .12 : .85), b1 = Math.min(Y1 - .45, Y0 + 2.62), zi = z - .20;
      Q.quad([X0, Y0, z], [a0, Y0, z], [a0, Y1, z], [X0, Y1, z], W); Q.quad([a1, Y0, z], [X1, Y0, z], [X1, Y1, z], [a1, Y1, z], W); Q.quad([a0, Y0, z], [a1, Y0, z], [a1, b0, z], [a0, b0, z], W); Q.quad([a0, b1, z], [a1, b1, z], [a1, Y1, z], [a0, Y1, z], W);
      Q.quad([a0, b0, z], [a0, b0, zi], [a0, b1, zi], [a0, b1, z], trim); Q.quad([a1, b0, zi], [a1, b0, z], [a1, b1, z], [a1, b1, zi], trim); Q.quad([a0, b1, zi], [a1, b1, zi], [a1, b1, z], [a0, b1, z], trim); Q.quad([a0, b0, z], [a1, b0, z], [a1, b0, zi], [a0, b0, zi], trim);
      const on = R() < .42, br = on ? .03 + .11 * R() : .2, c = on ? L(R() < .8 ? '#ffc377' : '#ffe2b0') : GLASS; const half = on && R() < .35; Q.quad([a0, b0, zi], [cx, b0, zi], [cx, b1, zi], [a0, b1, zi], c, br); Q.quad([cx, b0, zi], [a1, b0, zi], [a1, b1, zi], [cx, b1, zi], half ? GLASS : c, half ? .2 : br);
      const bar = (u0, u1, v0, v1) => Q.quad([u0, v0, zi + .035], [u1, v0, zi + .035], [u1, v1, zi + .035], [u0, v1, zi + .035], WHITE); bar(cx - .045, cx + .045, b0, b1); bar(a0, a1, b1 - .62, b1 - .55); bar(a0, a0 + .06, b0, b1); bar(a1 - .06, a1, b0, b1);
      if (!door) Q.box(a0 - .10, a1 + .10, b0 - .10, b0, z, z + .13, trim, .8, 'lrtf'); Q.box(a0 - .13, a1 + .13, b1, b1 + .16, z, z + (f === 0 ? .16 : .08), trim, .8, 'lrtfb'); if (f === 0 && !arch) Q.box(a0 - .2, a1 + .2, b1 + .16, b1 + .24, z, z + .24, trim, .8, 'lrtfb');
      if (sh && !door) { const sc2 = DOOR[h.wall % 5]; for (const s of [-1, 1]) { const u0 = s < 0 ? a0 - .60 : a1 + .06, u1 = u0 + .54; Q.box(u0, u1, b0, b1, z, z + .05, sc2, .8, 'lrtf'); for (let k = 1; k < 5; k++) { const y = mix(b0, b1, k / 5); Q.quad([u0 + .06, y, z + .056], [u1 - .06, y, z + .056], [u1 - .06, y + .03, z + .056], [u0 + .06, y + .03, z + .056], sc(sc2, .4)); } } }
      if (door) { const u0 = a0 - .35, u1 = a1 + .35; Q.box(u0, u1, Y0 - .06, Y0 + .10, z, z + .85, trim, .8, 'lrtfb'); for (const s of [-1, 1]) Q.box(cx + s * .7 - .07, cx + s * .7 + .07, Y0 - .5, Y0 - .06, z, z + .5, trim, .8, 'lrfb'); const rail = z + .80; Q.box(u0, u1, Y0 + 1.02, Y0 + 1.07, rail - .025, rail + .025, IRON, .5, 'tfkb'); for (let k = 0; k <= 9; k++) { const u = mix(u0, u1, k / 9); Q.quad([u - .012, Y0 + .1, rail], [u + .012, Y0 + .1, rail], [u + .012, Y0 + 1.02, rail], [u - .012, Y0 + 1.02, rail], IRON, .5); } for (const u of [u0, u1]) { Q.box(u - .02, u + .02, Y0 + 1.02, Y0 + 1.07, z, rail, IRON, .5, 'lrtb'); for (let k = 1; k < 5; k++) { const q = mix(z, rail, k / 5); Q.quad([u, Y0 + .1, q - .012], [u, Y0 + .1, q + .012], [u, Y0 + 1.02, q + .012], [u, Y0 + 1.02, q - .012], IRON, .5); Q.quad([u, Y0 + .1, q + .012], [u, Y0 + .1, q - .012], [u, Y0 + 1.02, q - .012], [u, Y0 + 1.02, q + .012], IRON, .5); } } }
    }
    // the eaves: a cornice in steps, and a gutter; a band over the shops
    const Yc = G + nf * fh, prof = [[0, 0], [.07, .02], [.07, .12], [.18, .20], [.18, .28], [.34, .34], [.34, He - Yc]]; for (let k = 0; k + 1 < prof.length; k++) Q.quad([x0, Yc + prof[k][1], z + prof[k][0]], [-x0, Yc + prof[k][1], z + prof[k][0]], [-x0, Yc + prof[k + 1][1], z + prof[k + 1][0]], [x0, Yc + prof[k + 1][1], z + prof[k + 1][0]], trim); for (const s of [-1, 1]) Q.box(s * w / 2 - .01, s * w / 2 + .01, Yc + .2, He, z, z + .34, trim, .8, s < 0 ? 'l' : 'r');
    Q.box(x0, -x0, G - .16, G, z, z + .12, trim, .8, 'lrtfb');
    // the ground floor: a door, and shop windows under an awning, or plain windows
    const sign = SIGN[Math.floor(R() * 5)], cloth = CLOTH[Math.floor(R() * 5)], striped = R() < .5, lit = .10 + .05 * R(), Gt = G - .16, base = sc(W, .8);
    for (let b = 0; b < nb; b++) {
      const X0 = x0 + b * bw, X1 = X0 + bw, cx = (X0 + X1) / 2; if (b === dr) {
        const a0 = cx - .62, a1 = cx + .62, top = 2.95, zi = z - .32; Q.quad([X0, 0, z], [a0, 0, z], [a0, Gt, z], [X0, Gt, z], base); Q.quad([a1, 0, z], [X1, 0, z], [X1, Gt, z], [a1, Gt, z], base); Q.quad([a0, top, z], [a1, top, z], [a1, Gt, z], [a0, Gt, z], base); Q.quad([a0, 0, z], [a0, 0, zi], [a0, top, zi], [a0, top, z], trim); Q.quad([a1, 0, zi], [a1, 0, z], [a1, top, z], [a1, top, zi], trim); Q.quad([a0, top, zi], [a1, top, zi], [a1, top, z], [a0, top, z], trim);
        const dc = DOOR[Math.floor(R() * 5)]; for (const s of [-1, 1]) { const u0 = s < 0 ? a0 : cx + .01, u1 = s < 0 ? cx - .01 : a1; Q.quad([u0, .15, zi], [u1, .15, zi], [u1, 2.3, zi], [u0, 2.3, zi], dc, .5); Q.box(u0 + .1, u1 - .1, .3, 1.0, zi, zi + .03, sc(dc, 1.35), .5, 'lrtfb'); Q.box(u0 + .1, u1 - .1, 1.15, 2.15, zi, zi + .03, sc(dc, 1.35), .5, 'lrtfb'); } Q.box(cx + .06, cx + .11, 1.05, 1.17, zi, zi + .09, L('#a98a4a'), .42, 'lrtf'); Q.quad([a0, 2.36, zi], [a1, 2.36, zi], [a1, top, zi], [a0, top, zi], L('#ffc983'), .13); Q.quad([a0, 2.3, zi + .03], [a1, 2.3, zi + .03], [a1, 2.38, zi + .03], [a0, 2.38, zi + .03], trim);
        Q.box(a0 - .16, a1 + .16, 0, .15, zi, z + .32, L('#8f8b84'), .8, 'lrtf'); Q.box(a0 - .16, a0, .15, top, z, z + .08, trim, .8, 'lrf'); Q.box(a1, a1 + .16, .15, top, z, z + .08, trim, .8, 'lrf'); Q.box(a0 - .24, a1 + .24, top, top + .24, z, z + .22, trim, .8, 'lrtfb'); shops.push([h, cx, 2.7, .55]); continue; }
      if (shopy) {
        const a0 = X0 + .16, a1 = X1 - .16, y0 = .55, y1 = Gt - .66, zi = z - .42, wood = DOOR[h.roof + (h.wall & 1)]; Q.quad([X0, 0, z], [a0, 0, z], [a0, Gt, z], [X0, Gt, z], wood, .5); Q.quad([a1, 0, z], [X1, 0, z], [X1, Gt, z], [a1, Gt, z], wood, .5); Q.quad([a0, 0, z], [a1, 0, z], [a1, y0, z], [a0, y0, z], wood, .5); Q.quad([a0, y0, z], [a1, y0, z], [a1, y0, zi], [a0, y0, zi], wood, .5); Q.quad([a0, y0, z], [a0, y0, zi], [a0, y1, zi], [a0, y1, z], wood, .5); Q.quad([a1, y0, zi], [a1, y0, z], [a1, y1, z], [a1, y1, zi], wood, .5);
        const n = 3; for (let k = 0; k < n; k++) { const u0 = mix(a0, a1, k / n), u1 = mix(a0, a1, (k + 1) / n); Q.quad([u0, y0, zi], [u1, y0, zi], [u1, y1, zi], [u0, y1, zi], L(k & 1 ? '#ffd9a0' : '#ffc67e'), clamp(lit + .02 * (R() - .5), .03, .155)); Q.quad([u0 - .025, y0, zi + .03], [u0 + .025, y0, zi + .03], [u0 + .025, y1, zi + .03], [u0 - .025, y1, zi + .03], wood, .5); if (R() < .8) { const s0 = u0 + .15 + .2 * R(), s1 = s0 + .25 + .25 * R(), t = y0 + .2 + .7 * R(); Q.quad([s0, y0, zi + .012], [s1, y0, zi + .012], [s1, t, zi + .012], [s0, t, zi + .012], sc(CLOTH[Math.floor(R() * 5)], .35), .8); } if (R() < .42) { const c = mix(u0, u1, .3 + .4 * R()), t = 1.58 + .20 * R(), g = (.8 + .3 * R()) * t / 1.7, K = [.020, .016, .014], q = zi + .05, B = [[y0, .15], [t - .80, .175], [t - .60, .135], [t - .33, .215], [t - .26, .17], [t - .22, .05], [t - .17, .045]]; for (let e = 0; e + 1 < B.length; e++) Q.quad([c - B[e][1] * g, B[e][0], q], [c + B[e][1] * g, B[e][0], q], [c + B[e + 1][1] * g, B[e + 1][0], q], [c - B[e + 1][1] * g, B[e + 1][0], q], K, .8); Q.ring([[0, t - .21], [.062, t - .17], [.082, t - .10], [.066, t - .025], [0, t]], 7, [c, 0, q], K, .8); } } Q.quad([a0, y1 - .55, zi + .03], [a1, y1 - .55, zi + .03], [a1, y1 - .5, zi + .03], [a0, y1 - .5, zi + .03], wood, .5);
        Q.box(X0, X1, y1, Gt, z, z + .10, sign, .5, 'lrtfb'); for (let k = 0, u = a0 + .25; k < 9 && u < a1 - .3; k++) { const l = .10 + .10 * R(); if (R() < .85) Q.quad([u, y1 + .20, z + .106], [u + l, y1 + .20, z + .106], [u + l, y1 + .42, z + .106], [u, y1 + .42, z + .106], L('#e3cf9a'), .8); u += l + .06; }
        const n2 = 7, aw = 1.35, ya = y1 + .02, yb = ya - .62; for (let k = 0; k < n2; k++) { const u0 = mix(X0 + .04, X1 - .04, k / n2), u1 = mix(X0 + .04, X1 - .04, (k + 1) / n2), c = striped && k & 1 ? L('#d9d0bb') : cloth; Q.quad([u0, yb, z + aw], [u1, yb, z + aw], [u1, ya, z + .11], [u0, ya, z + .11], c); Q.quad([u1, yb - .025, z + aw], [u0, yb - .025, z + aw], [u0, ya - .025, z + .11], [u1, ya - .025, z + .11], sc(c, .9)); const um = (u0 + u1) / 2; Q.quad([u0, yb - .16, z + aw], [u1, yb - .16, z + aw], [u1, yb, z + aw], [u0, yb, z + aw], c); Q.tri([u0, yb - .16, z + aw], [um, yb - .25, z + aw], [u1, yb - .16, z + aw], c); Q.quad([u1, yb - .16, z + aw - .01], [u0, yb - .16, z + aw - .01], [u0, yb, z + aw - .01], [u1, yb, z + aw - .01], sc(c, .8)); }
        shops.push([h, cx, 1.5, 1.5]);
      } else { const a0 = cx - ww, a1 = cx + ww, b0 = 1.15, b1 = 2.85, zi = z - .2; Q.quad([X0, 0, z], [a0, 0, z], [a0, Gt, z], [X0, Gt, z], base); Q.quad([a1, 0, z], [X1, 0, z], [X1, Gt, z], [a1, Gt, z], base); Q.quad([a0, 0, z], [a1, 0, z], [a1, b0, z], [a0, b0, z], base); Q.quad([a0, b1, z], [a1, b1, z], [a1, Gt, z], [a0, Gt, z], base); Q.quad([a0, b0, z], [a0, b0, zi], [a0, b1, zi], [a0, b1, z], trim); Q.quad([a1, b0, zi], [a1, b0, z], [a1, b1, z], [a1, b1, zi], trim); Q.quad([a0, b1, zi], [a1, b1, zi], [a1, b1, z], [a0, b1, z], trim); const on = R() < .6; Q.quad([a0, b0, zi], [a1, b0, zi], [a1, b1, zi], [a0, b1, zi], on ? L('#ffc377') : GLASS, on ? .1 : .2); for (const u of [a0, cx - .03, a1 - .06]) Q.quad([u, b0, zi + .03], [u + .06, b0, zi + .03], [u + .06, b1, zi + .03], [u, b1, zi + .03], WHITE); Q.box(a0 - .1, a1 + .1, b0 - .12, b0, z, z + .14, trim, .8, 'lrtf'); Q.box(a0 - .13, a1 + .13, b1, b1 + .2, z, z + .1, trim, .8, 'lrtfb'); }
    }
    Q.box(x0, -x0, 0, .42, z, z + .05, L('#8b867d'), .8, 'lrtf');
    // the roof: tiles, a ridge, dormers, chimneys
    const e = .34; for (const s of [1, -1]) { const zb = s * (z + e), yb = He + .02; const A = [x0 - .06, yb, zb], B = [-x0 + .06, yb, zb], C = [-x0 + .06, h.h, 0], D = [x0 - .06, h.h, 0]; s > 0 ? Q.quad(A, B, C, D, tile, .62) : Q.quad(B, A, D, C, tile, .62); } Q.box(x0 - .06, -x0 + .06, h.h - .04, h.h + .10, -.13, .13, sc(tile, .85), .62, 'lrtfk');
    const nd = lift > 2.4 ? Math.max(1, Math.floor(nb / 2)) : 0, sl = lift / (z + e); for (let k = 0; k < nd; k++) { const cx = x0 + (k + .5) * w / nd, y0 = He + .55, zf = z + e - .55 / sl - .1, y1 = y0 + 1.25, hw = .62, zb = (y) => (z + e) - (y - He) / sl; if (y1 + .45 > h.h - .1) continue; Q.quad([cx - hw, y0, zf], [cx + hw, y0, zf], [cx + hw, y1, zf], [cx - hw, y1, zf], WHITE); const on = R() < .5; Q.quad([cx - .42, y0 + .15, zf + .01], [cx + .42, y0 + .15, zf + .01], [cx + .42, y1 - .1, zf + .01], [cx - .42, y1 - .1, zf + .01], on ? L('#ffc377') : GLASS, on ? .09 : .2); Q.quad([cx - .03, y0 + .15, zf + .02], [cx + .03, y0 + .15, zf + .02], [cx + .03, y1 - .1, zf + .02], [cx - .03, y1 - .1, zf + .02], WHITE);
      for (const s of [-1, 1]) { const u = cx + s * hw, P = [[u, y0, zf], [u, y1, zb(y1)], [u, y1, zf]]; s < 0 ? Q.tri(P[1], P[0], P[2], sc(tile, .8), .62) : Q.tri(P[0], P[1], P[2], sc(tile, .8), .62); const a = [cx, y1 + .45, zf + .12], b = [cx, y1 + .45, zb(y1 + .45)], c = [cx + s * (hw + .14), y1 - .06, zb(y1 - .06)], q = [cx + s * (hw + .14), y1 - .06, zf + .12]; s < 0 ? Q.quad(q, a, b, c, tile, .62) : Q.quad(a, q, c, b, tile, .62); } Q.tri([cx - hw, y1, zf], [cx + hw, y1, zf], [cx, y1 + .42, zf], WHITE); }
    for (let k = 0; k < 1 + (R() < .6 ? 1 : 0); k++) { const s = k ? -1 : 1, cx = s * (w / 2 - .55), cz = -z * (.15 + .3 * R()), y1 = h.h + .5 + .5 * R(), y0 = h.h - 2; Q.box(cx - .28, cx + .28, y0, y1, cz - .5, cz + .5, L('#8a6552'), .8, 'lrtfk'); Q.box(cx - .34, cx + .34, y1 - .18, y1, cz - .56, cz + .56, L('#9a8f82'), .8, 'lrtfkb'); for (const q of [-.25, .2]) Q.ring([[.11, y1], [.09, y1 + .4], [0, y1 + .4]], 6, [cx, 0, cz + q], L('#9c5b41')); }
    if (R() < .7) Q.box(-x0 - .14, -x0 - .03, .4, He, z, z + .10, L('#6a6d6c'), .5, 'lrf');
  }
  return { mesh: Q.mesh(), shops };
}
// what stands on it: a lamp post, a tree, a bench, a table with two chairs, the fountain. Each a model of its own, placed where the people of
// the next scene leave room
function things(R) {
  const L = F.lin, IRON = L('#22282a'), out = {}; { const Q = maker(); Q.frame([0, 0, 0], 0); Q.ring([[.24, 0], [.24, .12], [.17, .16], [.17, .5], [.20, .55], [.09, .75], [.065, 2.0], [.085, 2.05], [.055, 2.15], [.045, 3.6], [.09, 3.66], [.05, 3.75]], 8, [0, 0, 0], IRON, .5); for (const s of [-1, 1]) Q.box(Math.min(0, s * .42), Math.max(0, s * .42), 3.22, 3.26, -.02, .02, IRON, .5, 'lrtfkb');
    // the lantern: four panes of light in a frame, a hood, a knob
    const n = 4, a0 = Math.PI / 4, P = (r, y, k) => [r * Math.cos(a0 + k / n * TAU), y, r * Math.sin(a0 + k / n * TAU)]; for (let k = 0; k < n; k++) { Q.quad(P(.15, 3.80, k + 1), P(.15, 3.80, k), P(.23, 4.28, k), P(.23, 4.28, k + 1), L('#ffd9a0'), .155); Q.quad(P(.31, 4.28, k + 1), P(.31, 4.28, k), P(.09, 4.52, k), P(.09, 4.52, k + 1), IRON, .5); Q.quad(P(.31, 4.28, k), P(.31, 4.28, k + 1), P(.2, 4.28, k + 1), P(.2, 4.28, k), IRON, .5); const c = P(.16, 3.80, k), d = P(.245, 4.28, k); Q.quad([c[0] - .015, c[1], c[2]], [c[0] + .015, c[1], c[2]], [d[0] + .015, d[1], d[2]], [d[0] - .015, d[1], d[2]], IRON, .5); Q.quad([c[0] + .015, c[1], c[2]], [c[0] - .015, c[1], c[2]], [d[0] - .015, d[1], d[2]], [d[0] + .015, d[1], d[2]], IRON, .5); } Q.ring([[.05, 4.52], [.07, 4.60], [0, 4.70]], 6, [0, 0, 0], IRON, .5); out.lamp = Q.mesh(); }
  { // a lime tree: a trunk that forks, and five hundred leaves in clumps on its boughs, each a little fold
    const n = F.noise3(9), Q = maker(), BARK = L('#4b4036'); Q.frame([0, 0, 0], 0); const limb = (p, q, r0, r1) => { const m = 6, d = q.map((v, k) => v - p[k]), l = Math.hypot(...d), u = d.map(v => v / l), a = Math.abs(u[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let x = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl); const y = [u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]], P = (c, r, k) => c.map((v, i) => v + r * (x[i] * Math.cos(k / m * TAU) + y[i] * Math.sin(k / m * TAU))); for (let k = 0; k < m; k++) Q.quad(P(p, r0, k), P(p, r0, k + 1), P(q, r1, k + 1), P(q, r1, k), BARK); };
    limb([0, 0, 0], [.05, 1.5, 0], .19, .14); limb([.05, 1.5, 0], [0, 2.6, .05], .14, .12); const tips = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .4 * R(), q = [Math.cos(a) * (1.2 + .4 * R()), 4.0 + .8 * R(), Math.sin(a) * (1.2 + .4 * R())]; limb([0, 2.5, .05], q, .075, .03); tips.push(q); } limb([0, 2.6, .05], [.1, 5.6, 0], .09, .03);
    const clumps = [...tips.map(t => [t, 1.15]), [[.1, 5.7, 0], 1.25], [[.5, 4.9, .6], 1.1], [[-.5, 5.0, -.5], 1.1], [[0, 4.2, 0], 1.0]], G = ['#5f7436', '#516a30', '#6d8040', '#48602c'].map(L), leaf = maker(); leaf.uv = []; leaf.frame([0, 0, 0], 0);
    for (let k = 0; k < 520; k++) { const [c, r] = clumps[Math.floor(R() * clumps.length)], u = 2 * R() - 1, a = R() * TAU, s = Math.sqrt(1 - u * u), dir = [s * Math.cos(a), u, s * Math.sin(a)], q = r * (.72 + .34 * R()), p = c.map((v, i) => v + dir[i] * q * [1, .82, 1][i]), z = .25 + .15 * R(), t = R() * TAU, e = [Math.cos(t), .5 * (R() - .7), Math.sin(t)], f = [-Math.sin(t) * .8, .45 * (R() - .5), Math.cos(t) * .8], C = G[Math.floor(R() * 4)].map(v => v * (.7 + .5 * R())), o = leaf.pos.length / 3; for (const [x, y, b] of [[-1, -.62, 0], [1, -.62, 0], [1, .62, .12], [-1, .62, .12]]) { leaf.uv.push(.5 + .5 * x, y < 0 ? .02 : 1); leaf.pos.push(...p.map((v, i) => v + z * (e[i] * x + f[i] * y) + (i === 1 ? b * z : 0))); const w = [p[0] - c[0] * .5, p[1] - 3.6, p[2] - c[2] * .5], l = Math.hypot(...w); leaf.nrm.push(...w.map(v => v / l)); leaf.col.push(...C); leaf.rough.push(.9); } leaf.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const wood = Q.mesh(), green = leaf.mesh(); wood.uv = new Float32Array(2 * wood.rough.length); green.uv = Float32Array.from(leaf.uv); out.tree = F.merge([wood, green]); }
  { const Q = maker(), WOOD = L('#7a5a3c'); Q.frame([0, 0, 0], 0); for (let k = 0; k < 4; k++) Q.box(-.9, .9, .42, .46, -.24 + k * .13, -.13 + k * .13, WOOD, .7, 'lrtfkb'); for (let k = 0; k < 3; k++) Q.box(-.9, .9, .56 + k * .13, .66 + k * .13, -.30 - k * .025, -.27 - k * .025, WOOD, .7, 'lrtfkb'); for (const s of [-.7, .7]) { Q.box(s - .03, s + .03, 0, .42, -.22, -.16, IRON, .5, 'lrfk'); Q.box(s - .03, s + .03, 0, .42, .18, .24, IRON, .5, 'lrfk'); Q.box(s - .03, s + .03, .42, .95, -.34, -.30, IRON, .5, 'lrfkt'); } out.bench = Q.mesh(); }
  { const Q = maker(), top = L('#cfc8ba'), CH = L('#5a3c28'); Q.frame([0, 0, 0], 0); Q.ring([[.36, .70], [.36, .73], [0, .73]], 10, [0, 0, 0], top, .5); Q.ring([[0, .70], [.36, .70]], 10, [0, 0, 0], sc3(top, .5), .5); Q.ring([[.2, 0], [.03, .04], [.03, .70]], 6, [0, 0, 0], IRON, .5); Q.ring([[.035, .73], [.035, .82], [0, .82]], 6, [.05, 0, .05], L('#ffcf8a'), .15); for (const a of [.4, 3.3]) { Q.frame([.72 * Math.cos(a), 0, .72 * Math.sin(a)], -a + Math.PI / 2 + Math.PI); Q.box(-.2, .2, .43, .46, -.2, .2, CH, .7, 'lrtfkb'); Q.box(-.2, .2, .62, .86, -.22, -.19, CH, .7, 'lrtfkb'); for (const [x, z] of [[-.18, -.2], [.18, -.2], [-.18, .18], [.18, .18]]) Q.box(x - .015, x + .015, 0, z < 0 ? .86 : .43, z - .015, z + .015, CH, .7, 'lrfk'); } out.table = Q.mesh(); }
  { const Q = maker(), n = 8, cl = [L('#d8ccb2'), L('#a8402f')], r = 1.35, y0 = 2.22, y1 = 2.78, P = (q, y, k) => [q * Math.cos(k / n * TAU), y, q * Math.sin(k / n * TAU)]; Q.frame([0, 0, 0], 0); Q.ring([[.26, 0], [.26, .06], [.03, .10], [.022, 2.9], [0, 2.94]], 6, [0, 0, 0], IRON, .5); for (let k = 0; k < n; k++) { const c = cl[0]; Q.quad(P(r, y0, k + 1), P(r, y0, k), P(.75, 2.60, k), P(.75, 2.60, k + 1), c); Q.tri(P(.75, 2.60, k + 1), P(.75, 2.60, k), [0, y1, 0], c); Q.tri(P(r, y0 - .012, k), P(r, y0 - .012, k + 1), [0, y1 - .05, 0], sc3(c, .9)); Q.quad(P(r, y0 - .2, k + 1), P(r, y0 - .2, k), P(r, y0, k), P(r, y0, k + 1), k & 1 ? cl[1] : c); Q.quad(P(r - .01, y0 - .2, k), P(r - .01, y0 - .2, k + 1), P(r - .01, y0, k + 1), P(r - .01, y0, k), k & 1 ? cl[1] : c); } out.shade = Q.mesh(); }
  { const Q = maker(), ST = L('#a89f90'); Q.frame([0, 0, 0], 0); Q.box(-1.25, 1.25, 0, .22, -1.25, 1.25, ST, .7, 'lrtfk'); Q.box(-1.0, 1.0, .22, .44, -1.0, 1.0, ST, .7, 'lrtfk'); Q.box(-.62, .62, .44, 1.25, -.62, .62, ST, .7, 'lrtfk'); Q.ring([[.58, 1.25], [.60, 1.33], [.50, 1.42], [.48, 1.50], [.46, 4.2], [.40, 8.6], [.44, 8.66], [.42, 8.74], [.50, 8.95], [.66, 9.12]], 20, [0, 0, 0], ST, .7); Q.box(-.60, .60, 9.12, 9.30, -.60, .60, ST, .7, 'lrtfkb'); Q.box(-.34, .34, 9.30, 9.62, -.34, .34, ST, .7, 'lrtfk'); const BZ = L('#4c5a4c'); Q.ring([[.20, 9.62], [.15, 9.9], [.24, 10.35], [.21, 10.75], [.10, 10.9], [.13, 11.02], [.12, 11.14], [0, 11.22]], 10, [0, 0, 0], BZ, .5); Q.ring([[.02, 9.7], [.02, 11.9], [0, 11.95]], 4, [.34, 0, 0], BZ, .5); out.column = Q.mesh(); }
  { // the fountain: a round basin, a bowl on a turned foot, a smaller one, a finial; and the water that runs over both rims
    const Q = maker(), ST = L('#a29a8c'), WA = L('#18303c'), round = (P, k = 3) => { const o = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k; o.push([0, 1].map(e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t))); } } o.push(P[P.length - 1]); return o; }; Q.frame([0, 0, 0], 0);
    Q.ring([[2.5, 0], [2.5, .13], [2.47, .16], [2.24, .16]], 40, [0, 0, 0], ST, .7); Q.ring([[2.24, .16], [2.24, .22], [2.10, .28], [2.05, .34], [2.05, .50], [2.10, .55], [2.19, .58], [2.21, .62], [2.19, .66], [1.92, .66], [1.88, .63], [1.86, .3]], 40, [0, 0, 0], ST, .7); Q.ring([[1.87, .5], [.9, .5], [0, .5]], 40, [0, 0, 0], WA, .26);
    Q.ring(round([[.46, .3], [.46, .58], [.40, .64], [.25, .74], [.17, .95], [.18, 1.18], [.25, 1.42], [.22, 1.52], [.16, 1.60], [.24, 1.70]], 2), 18, [0, 0, 0], ST, .7); Q.ring(round([[.24, 1.70], [.52, 1.76], [.82, 1.87], [.98, 2.00], [1.01, 2.06], [.98, 2.09], [.92, 2.07], [.5, 1.97]], 2), 30, [0, 0, 0], ST, .7); Q.ring([[.93, 2.05], [0, 2.05]], 30, [0, 0, 0], WA, .26);
    Q.ring(round([[.17, 1.95], [.15, 2.12], [.11, 2.30], [.13, 2.44], [.22, 2.52], [.40, 2.60], [.49, 2.69], [.47, 2.73], [.42, 2.71], [.1, 2.66]], 2), 20, [0, 0, 0], ST, .7); Q.ring(round([[.11, 2.62], [.08, 2.80], [.14, 2.90], [.16, 2.99], [.11, 3.09], [.04, 3.15], [.05, 3.2], [0, 3.23]], 2), 12, [0, 0, 0], ST, .7);
    const fall = (r, y0, y1, out) => Q.ring(Array.from({ length: 5 }, (e, i) => { const t = i / 4; return [r + out * Math.sqrt(1 - t), mix(y1, y0, t)]; }), 36, [0, 0, 0], L('#6f8894'), .24); fall(1.0, 2.07, .5, .40); fall(.48, 2.71, 2.05, .20); out.fountain = Q.mesh(); }
  return out;
}
const sc3 = (c, k) => c.map(v => v * k);

// all of it in one mesh, its shade and the lamps' light worked out once a corner (ao: the sky it sees; sun: lamps and shop windows; thick: how
// far it stands in the last light, from where sets/crowd.js has it), and the same for the ground, a dot every 33 cm
const LOW = (v => { const l = Math.hypot(...v); return v.map(x => x / l); })([-.803 * .966 - .401 * -.259, .441, -.803 * .259 + .401 * .966]), PN = 256, PE = 42;
function square(row, R, say) {
  const { mesh, shops } = facades(row, R), T = things(R), c = read('crowd'), W = c.arrays.c_where, A = c.arrays.d_at, folk = []; const add = (x, z) => { const u = .966 * x - .259 * z, v = .259 * x + .966 * z + 2.5; if (Math.max(Math.abs(u), Math.abs(v)) < 40) folk.push([u, v]); }; for (let i = 0; i < W.length; i += 4) add(W[i], W[i + 1]); for (let i = 0; i < A.length; i += 2) add(A[i] / 50, A[i + 1] / 50);
  // where a thing may stand: near where it is wanted, a step from the people who come next and from every other thing
  const stood = [], find = (u, v, r, reach) => { let b = null, bd = 1e9; for (let i = -reach; i <= reach; i += .4) for (let j = -reach; j <= reach; j += .4) { const x = u + i, z = v + j, d = Math.hypot(i, j); if (d > reach || d > bd || Math.max(Math.abs(x), Math.abs(z)) > 31 - .6 * r) continue; if (folk.some(p => Math.hypot(p[0] - x, p[1] - z) < r + .35) || stood.some(p => Math.hypot(p[0] - x, p[1] - z) < r + p[2] + .3)) continue; bd = d; b = [x, z]; } if (b) stood.push([...b, r]); return b; };
  mesh.uv = new Float32Array(2 * mesh.rough.length); const parts = [mesh], lights = [], put = (m, at, turn = 0, k = 1) => { const cs = Math.cos(turn), sn = Math.sin(turn), o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice(), col: m.col.slice(), rough: m.rough.slice(), kind: m.kind.slice(), ao: m.ao.slice(), sun: m.sun.slice(), thick: m.thick.slice(), uv: m.uv ? m.uv.slice() : new Float32Array(2 * m.rough.length) }; for (let i = 0; i < o.pos.length; i += 3) { const [x, y, z] = m.pos.subarray(i, i + 3), [a, b, q] = m.nrm.subarray(i, i + 3); o.pos.set([(x * cs + z * sn) * k + at[0], y * k, (-x * sn + z * cs) * k + at[1]], i); o.nrm.set([a * cs + q * sn, b, -a * sn + q * cs], i); } parts.push(o); };
  const f = find(0, -14, 2.7, 4); if (f) { put(T.fountain, f); } let n = { lamp: 0, tree: 0, bench: 0, table: 0, shade: 0 };
  // the edge to the water: two columns, steps going down between them
  for (const u of [-8.2, 8.2]) { put(T.column, [u, 30.4]); stood.push([u, 30.4, 1.4]); }
  { const Q = maker(), ST = F.lin('#8f897e'), LO = F.lin('#4a4a45'), wall = F.lin('#6d685f'); Q.frame([0, 0, 0], 0); for (let k = 0; k < 6; k++) Q.box(-6.4, 6.4, -.17 * (k + 1) - 1, -.17 * (k + 1) + .03, 32.6 + .42 * k, 33.02 + .42 * k, k > 3 ? LO : ST, .7, 'tf'); for (const [a, b] of [[-46, -6.4], [6.4, 46]]) { Q.box(a, b, -1.6, .20, 33.0, 33.6, wall, .7, 'lrtfk'); for (let u = a + 2; u < b - 1; u += 5.5) Q.ring([[.17, .20], [.15, .62], [.20, .70], [.16, .82], [0, .86]], 8, [u, 0, 33.3], F.lin('#23282a'), .5); } const q = Q.mesh(); q.uv = new Float32Array(2 * q.rough.length); parts.push(q); }
  for (const [u, v] of [[-29, -26], [-15, -29.5], [1, -29.5], [15, -29.5], [29.5, -26], [29.5, -10], [29.5, 6], [29.5, 22], [-29.5, -10], [-29.5, 6], [-29.5, 22], [-19, 30.6], [-30, 30.6], [19, 30.6], [30, 30.6], [-7, -16.5], [7.5, -9], [-13, 5], [13.5, 7], [-12, 20], [12.5, 21]]) { const q = find(u, v, .4, 4); if (q) { put(T.lamp, q, R() * TAU); lights.push([q[0], 4.1, q[1], 1]); n.lamp++; } }
  for (const [u, v] of [[-14.5, -23], [-15, -3], [-25, 13], [16.5, -20], [18.5, -5], [25.5, 14], [-24, 24], [24.5, 24]]) { const q = find(u, v, 1.5, 6); if (q) { put(T.tree, q, R() * TAU, .85 + .35 * R()); n.tree++; } }
  for (const [u, v, a] of [[-4.8, -13.5, 1.57], [4.8, -14.5, -1.57], [16.6, -7.6, -1.57], [-12, -5.5, 1.1], [-23, 8, 1.57], [22.5, 8, -1.57]]) { const q = find(u, v, 1.0, 4); if (q) { put(T.bench, q, a); n.bench++; } }
  for (const h of row) if (h.s < 4 && R() < .75) for (let k = -1; k < 2; k++) { const t = [0, -Math.PI / 2, Math.PI, Math.PI / 2][h.s], x = k * 2.5, z = h.d / 2 + 2.7 + .4 * R(), q = find(h.u + x * Math.cos(t) + z * Math.sin(t), h.v - x * Math.sin(t) + z * Math.cos(t), 1.0, 1.2); if (q && n.table < 26) { put(T.table, q, R() * TAU); n.table++; if (R() < .48) { put(T.shade, q, R() * TAU); n.shade++; } } }
  const m = F.merge(parts), all = F.bvh(m); for (const [h, x, y, k] of shops) { const t = [0, -Math.PI / 2, Math.PI, Math.PI / 2][h.s], z = h.d / 2 + .75; lights.push([h.u + x * Math.cos(t) + z * Math.sin(t), y - .1, h.v - x * Math.sin(t) + z * Math.cos(t), .30 * k]); }
  // the big faces first, then the smaller ones: from the air only the big ones are drawn
  const cls = [[], [], []], ti = m.idx; for (let t = 0; t < ti.length; t += 3) { const [a, b, q] = [ti[t], ti[t + 1], ti[t + 2]].map(i => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]), e = b.map((v, k) => v - a[k]), g = q.map((v, k) => v - a[k]), ar = .5 * Math.hypot(e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]), leaf = m.rough[ti[t]] > .85; cls[leaf ? (t / 6 | 0) % 2 : ar > .22 ? 0 : ar > .05 ? 1 : 2].push(ti[t], ti[t + 1], ti[t + 2]); }
  m.idx = Uint32Array.from(cls.flat()); m.patched = true; const steps = [cls[0].length, cls[0].length + cls[1].length];
  F.light(m, { bvh: all, reach: 3.4, rays: 40, ground: 0, even: 1 });
  const LK = 5.2, shine = (p, N, soft) => { let s = 0; for (const l of lights) { const d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]], r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; if (r2 > 260) continue; const r = Math.sqrt(r2), nl = N ? (d[0] * N[0] + d[1] * N[1] + d[2] * N[2]) / r : 1, w = (nl + soft) / (1 + soft); if (w <= 0) continue; const e = LK * l[3] * w / (r2 + 1.2); if (e < .004) continue; const o = [p[0] + (N ? N[0] : 0) * .04, p[1] + (N ? N[1] : 0) * .04, p[2] + (N ? N[2] : 0) * .04], g = Math.max(.05, r - .55); if (all.hit(o, d.map(v => v / r), g)) continue; s += e; } return s; };
  const nv = m.pos.length / 3, key = new Map(); m.thick = new Float32Array(nv).fill(1); m.thickMax = 1; for (let i = 0; i < nv; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], N = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]], leaf = m.rough[i] > .85; m.sun[i] = Math.sqrt(clamp(shine(p, N, leaf ? .8 : .12) / 2.5)); const o = p.map((v, k) => v + N[k] * .05); m.thick[i] = clamp(1 - (all.hit(o, LOW, 90) ? 0 : 1)); }
  // the ground
  const pic = new Uint8Array(4 * PN * PN); for (let j = 0, k = 0; j < PN; j++) for (let i = 0; i < PN; i++, k++) { const p = [((i + .5) / PN * 2 - 1) * PE, .03, ((j + .5) / PN * 2 - 1) * PE], N = [0, 1, 0]; let ao = 0, su = 0; const rn = 22; for (let q = 0; q < rn; q++) { const r = Math.sqrt((q + .5) / rn), a = q * 2.39996 + (i * 7 + j * 13) % 11 * .57, d = [r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a)], t = all.ray(...p, ...d, 7, false); ao += t < 7 ? 1 - (t / 7) ** 2 : 0; } for (let q = 0; q < 4; q++) { const o = [p[0] + (q & 1 ? .08 : -.08), .03, p[2] + (q & 2 ? .08 : -.08)]; if (!all.hit(o, LOW, 90)) su++; } pic.set([Math.round(255 * Math.sqrt(clamp([[-.25, -.25], [.25, -.25], [.25, .25], [-.25, .25]].reduce((q, [a, b]) => q + shine([p[0] + a * 2 * PE / PN, p[1], p[2] + b * 2 * PE / PN], N, 0), 0) / 4 / 2.5))), Math.round(255 * (1 - ao / rn)), Math.round(255 * su / 4), 255], 4 * k); }
  say(`the square: ${F.tris(m)} triangles (from the air ${steps.map(v => v / 3).join(', ')}), ${nv} points; ${JSON.stringify(n)}, ${lights.length} lights, fountain at ${f && f.map(v => v.toFixed(1))}`); return { mesh: m, pic, houses: row.map(h => h.b.i), steps, fall: f, lamps: lights.filter(l => l[1] > 4).map(l => [l[0], l[2]]) };
}

// ============================================================================ all of it ==
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now(), P = plan(), tell = w => console.log(`${w} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); tell('the plan');
  if (opt('--plan')) { fs.writeFileSync(opt('--plan'), JSON.stringify({ B: P.B, X: P.net.X, L: P.net.L, rivers: P.rivers, land: Array.from(P.land, v => +v.toFixed(4)), lots: P.cuts.lots.map(l => ({ P: l.Q || l.P, k: l.kind, c: l.c })) })); process.exit(0); }
  const SR = F.rng(5), row = around(P, SR, w => console.log('  ', w)), R = F.rng(77), out = { meshes: {}, arrays: {}, images: {}, meta: {} }, { X, L } = P.net, u16 = v => clamp(Math.round((v + E) / (2 * E) * 65535), 0, 65535);
  // ---- lamps and light
  const S9 = square(row, SR, tell); out.meshes.square = S9.mesh; out.arrays.squareOn = S9.pic; const inSq = (x, z) => { const a = x - SQ.at[0], b = z - SQ.at[1]; return Math.max(Math.abs(a * SQ.u[0] + b * SQ.u[1]), Math.abs(a * SQ.v[0] + b * SQ.v[1])) * M; };
  const Q = lamps(P, R).filter(l => inSq(l.x, l.z) > 38); for (const [u, v] of S9.lamps) Q.push({ x: SQ.at[0] + (u * SQ.u[0] + v * SQ.v[0]) / M, z: SQ.at[1] + (u * SQ.u[1] + v * SQ.v[1]) / M, c: 1, br: 0, f: .55, wet: false, sq: 1 }); const live = P.B.map(b => [b.x, b.z]), folk = (x, z, r) => { let n = 0; for (const p of live) if (Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r) n++; return n; };
  for (const l of coast(P.land, .0032)) for (const p of evenly(l, .021)) if (P.net.houseNear(...p) < .017 && folk(...p, .035) > 7) Q.push({ x: p[0], z: p[1], c: 1, br: 0, f: .8 * (.8 + .4 * R()), wet: false, quay: 1 });
  for (const b of P.B) if (folk(b.x, b.z, .035) <= 7 && !Q.some(l => Math.hypot(l.x - b.x, l.z - b.z) < .016)) Q.push({ x: b.x + Math.sin(b.a) * (b.d / 2 + .0016), z: b.z + Math.cos(b.a) * (b.d / 2 + .0016), c: 0, br: 0, f: .15 * (.6 + .8 * R()), wet: false, quay: 1 });   // (far out one lamp by the door)
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, x = TPA[0] + .0285 * Math.cos(a), z = TPA[1] + .0285 * Math.sin(a); Q.push({ x, z, c: 2, br: 0, f: .9, wet: false, quay: 1 }); }
  const { g: light, full } = thrown(P, Q); tell(`${Q.length} lamps and their light`); const open = sky(full, 512); tell('the sky between the houses');
  // green: what is neither house nor street nor water, and wide enough for a tree
  const built = raster(1024, LE); for (const b of P.B) fillPoly(built, corners(b, .0011), 1); const road = raster(1024, LE); for (const e of L) fillPoly(road, strip(X[e.a], X[e.b], e.w + .0036, .001), 1);
  const green = raster(1024, LE), sdf = raster(1024, LE); for (let j = 0, k = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) { const x = (i + .5) * green.c - LE, z = (j + .5) * green.c - LE, s = P.shore(x, z); green.d[k] = built.d[k] || road.d[k] || s < .0035 ? 0 : 1; sdf.d[k] = .5 + s / .08; }
  for (let i = 0; i < green.d.length; i++) green.d[i] = green.d[i]; soft(green, .0015);
  { const q = (x, z) => { const a = x - SQ.at[0], b = z - SQ.at[1]; return Math.max(Math.abs(a * SQ.u[0] + b * SQ.u[1]) - SQ.hw, Math.abs(a * SQ.v[0] + b * SQ.v[1]) - SQ.hd); }; for (let j = 0, k = 0; j < 1024; j++) for (let i = 0; i < 1024; i++, k++) if (q((i + .5) * green.c - LE, (j + .5) * green.c - LE) < .002) green.d[k] = 0; }
  for (let i = 0; i < light.d.length; i++) light.d[i] = Math.sqrt(clamp(light.d[i] / 3.2));   // (kept as square roots, 1 is 3.2 lamps)
  const mass = raster(1024, LE); for (const b of P.B) fillPoly(mass, corners(b, .0006), clamp(.22 + b.h / .13)); soft(mass, .0026); out.images.mass = grey(mass, 50);
  out.images.light = grey(light, 44); out.images.open = grey(open, 46); out.images.green = grey(green, 46); out.images.shore = grey(sdf, 88);
  // ---- the houses, those that rise first first: the town grows from TP53 outwards along its streets
  const T = P.net.tree(P.net.door[TP53], P.net.w), far = Math.max(...T.best.filter(v => v < Infinity)); const when = P.B.map((b, i) => { const v = T.best[P.net.door[i]], d = Math.hypot(b.x - P.B[TP53].x, b.z - P.B[TP53].z); return clamp(.55 * d / 1.25 + .45 * (v < Infinity ? v / far : 1) + .10 * (R() - .5)); }); when[TP53] = 0;
  const ord = Array.from({ length: NN }, (e, i) => i).sort((a, b) => when[a] - when[b]), at = new Uint16Array(4 * NN), size = new Uint16Array(2 * NN), who = new Uint16Array(NN), is = new Uint8Array(4 * NN), KINDS = 'tgpovh';
  ord.forEach((i, k) => { const b = P.B[i], f = N.modOf[i]; who[k] = i; at.set([u16(b.x), u16(b.z), Math.round(((b.a / TAU) % 1 + 1) % 1 * 65535), Math.round(when[i] * 65535)], 4 * k); size.set([Math.round(b.w * 1e6), Math.round(b.d * 1e6)], 2 * k); is.set([KINDS.indexOf(b.k), b.c, f < 0 ? 255 : f, b.f || 0], 4 * k); });
  const pods = P.B.filter(b => b.pod && !b.sq); out.arrays.podWho = Uint16Array.from(pods, b => ord.indexOf(b.i)); out.arrays.podAt = Uint16Array.from(pods.flatMap(b => [u16(b.pod[0]), u16(b.pod[1]), Math.round(b.pod[2] * 1e6), Math.round(b.pod[3] * 1e6)])); tell(`${pods.length} towers on a foot`);
  out.arrays.at = at; out.arrays.size = size; out.arrays.who = who; out.arrays.is = is;
  // ---- the streets
  const node = new Uint16Array(2 * X.length); X.forEach((p, i) => node.set([u16(p[0]), u16(p[1])], 2 * i)); const st = new Uint16Array(2 * L.length), sk = new Uint8Array(4 * L.length); L.forEach((e, i) => { st.set([e.a, e.b], 2 * i); sk.set([e.c, clamp(Math.round(e.v * 50), 0, 255), e.water > .003 ? 1 : 0, Math.round(e.w * 1e4)], 4 * i); });
  out.arrays.node = node; out.arrays.street = st; out.arrays.streetIs = sk;
  // ---- what runs along them: TP53's links (how far from it at either end, how many), the groups' own (which, how much); a house takes its share of the light of the street before it
  const Z = lights(P, w => console.log('  ', w)), q8 = v => clamp(Math.round(255 * v), 0, 255), hub = new Uint8Array(4 * L.length), hoodA = new Uint8Array(2 * L.length); L.forEach((e, i) => { const n = Z.load[i]; hub.set([q8(Z.at[e.a] / Z.far), q8(Z.at[e.b] / Z.far), n ? q8(.12 + .88 * Math.log(n) / Math.log(448)) : 0, 0], 4 * i); hoodA.set([Z.hood[i], q8(Z.hw[i] ** .4)], 2 * i); });
  const rl = [0]; for (let k = 1; k < Z.pts.length; k++) rl.push(rl[k - 1] + Math.hypot(Z.pts[k][0] - Z.pts[k - 1][0], Z.pts[k][1] - Z.pts[k - 1][1])); const onWay = (x, z) => { let b = 1e9, t = 0; for (let k = 1; k < Z.pts.length; k++) { const [d, u] = seg(x, z, Z.pts[k - 1], Z.pts[k]); if (d < b) { b = d; t = (rl[k - 1] + u * (rl[k] - rl[k - 1])) / rl[rl.length - 1]; } } return [b, t]; };
  const cell = new Map(), CC = .03; L.forEach((e, i) => { const p = X[e.a], q = X[e.b], m = Math.ceil(e.l / .01); const S = new Set(); for (let k = 0; k <= m; k++) S.add(Math.floor(mix(p[0], q[0], k / m) / CC) * 4096 + Math.floor(mix(p[1], q[1], k / m) / CC)); for (const k of S) (cell.get(k) || cell.set(k, []).get(k)).push(i); });
  const near = new Uint8Array(4 * NN), isNB = new Set(Z.NB); ord.forEach((i, k) => { const b = P.B[i], a = Math.floor(b.x / CC), c = Math.floor(b.z / CC); let d1 = 1e9, h1 = 0, t1 = 0, d2 = 1e9, g = 255, best = -1; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const e of cell.get((a + u) * 4096 + c + v) || []) { const [d, t] = seg(b.x, b.z, X[L[e].a], X[L[e].b]), r = d - .5 * Math.max(b.w, b.d); if (r < .009) { const s = hub[4 * e + 2] / 255 * (1 - Math.max(0, r - .003) / .006); if (s > h1) { h1 = s; t1 = mix(Z.at[L[e].a], Z.at[L[e].b], t) / Z.far; } if (Z.hood[e] < 255 && r < d2) { d2 = r; g = Z.hood[e]; } } if (d < d1) { d1 = d; best = e; } }
    const w = onWay(b.x, b.z), r = w[0] - .5 * Math.max(b.w, b.d); near.set([isNB.has(i) ? 1 + Math.round(253 * Math.max(0, Z.at[P.net.door[i]]) / Z.far) : 0, h1 > 0 ? 16 * Math.round(15 * h1) + Math.round(15 * t1) : 0, r < .008 ? 1 + Math.round(253 * w[1]) : 0, (Z.dis[0].includes(i) ? 1 : 0) + (Z.dis[1].includes(i) ? 2 : 0) + (Z.dis[2].includes(i) ? 4 : 0) + 16 * (g < 255 ? g + 1 : 0)], 4 * k); });
  out.arrays.near = near; out.arrays.streetHub = hub; out.arrays.streetHood = hoodA; out.arrays.way = Uint16Array.from(Z.pts.flat(), u16); Z.dis.forEach((l, k) => { out.arrays['dis' + k] = Uint16Array.from(l); });
  const La = lying(P, R, 900, 10); out.arrays.lie = Uint16Array.from(La.which); out.arrays.lieWay = Uint16Array.from(La.way2, u16); tell(`${La.which.length} threads lie down into the streets`);
  const TR = trees(P, green, built, road, R); out.arrays.tree = Uint16Array.from(TR.flatMap(t => [u16(t[0]), u16(t[1])])); out.arrays.treeR = Uint8Array.from(TR, t => Math.round(t[2] * 4e4)); tell(`${TR.length} trees`);
  const HI = hills(R, P); out.arrays.hill = HI.out; out.arrays.farLamp = Int16Array.from(HI.L.flatMap(l => [Math.round(l[0] * 5000), Math.round(l[1] * 40000), Math.round(l[2] * 5000), Math.round(l[3] * 1000)])); out.images.farShore = grey(HI.sh, 84); out.images.farWood = grey(HI.wood, 28); out.images.farGlow = grey(HI.glow, 40); tell(`${HI.L.length} lights round the bay`);
  const la = new Uint16Array(2 * Q.length), lk = new Uint8Array(2 * Q.length); Q.forEach((l, i) => { la.set([u16(l.x), u16(l.z)], 2 * i); lk.set([l.c + (l.br ? 8 : 0) + (l.quay ? 16 : 0) + (l.sq ? 32 : 0), Math.round(60 * l.f)], 2 * i); }); out.arrays.lamp = la; out.arrays.lampIs = lk;
  out.meta = { M, E, LE, FE, place: PLACE, ring: RING, seg: SEG, steps: Z.steps, far: Z.far, way: rl[rl.length - 1], sq: SQ, kinds: KINDS, tp53: TP53, abo: ABO, her: read('crowd').meta.her, square: { half: PE, n: PN, houses: S9.houses, steps: S9.steps, fall: S9.fall } };
  if (opt('--maps')) for (const k of Object.keys(out.images)) fs.writeFileSync(path.join(opt('--maps'), k + '.webp'), out.images[k]);
  write('city', out); tell('all');
}
