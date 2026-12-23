// Where every protein of the interactome stands: in the room (3D: the title, the map of diseases, the last picture) and on the ground
// (2D: the city), and the way each link runs. Shared by models/net.mjs and models/city.mjs; written once to data the two read
// ($FUTURE_SRC/layout/layout.json and .bin: derived places, made again by  node packages/future/src/models/layout.mjs).
// The network: Menche et al., Science 347, 1257601 (2015), as packages/ppicell/src/sets/data.js holds it (the authors' permission).
//   1 communities by modularity (Louvain), for colour and for the city's districts
//   2 places by forces: every pair pushes apart, every link pulls (LinLog, Noack 2007: groups draw together, the sparse links
//     between them stretch; a link between two that share many partners pulls harder, so that machines draw into knots), many far
//     bodies taken as one (Barnes and Hut 1986)
//   3 what lies dense drawn a little closer (mean shift, Fukunaga and Hostetler 1975: threads and knots with room between them), room
//     for every bead, the loose pieces strewn through the gaps
//   4 the links run together where they go the same way (kernel density bundling, Hurter et al. 2012, in three dimensions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const P = require('../../../ppicell/src/sets/pdata.js');
export const N = P.N, E = P.E, la = P.la, lb = P.lb;
export const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const deg = (() => { const d = new Uint16Array(N); for (let e = 0; e < E; e++) { d[la[e]]++; if (la[e] !== lb[e]) d[lb[e]]++; } return d; })();
export const adj = (() => { const o = new Uint32Array(N + 1); for (let i = 0; i < N; i++) o[i + 1] = o[i] + deg[i]; const at = o.slice(), n = new Uint16Array(o[N]), e = new Uint32Array(o[N]); for (let k = 0; k < E; k++) { const a = la[k], b = lb[k]; n[at[a]] = b; e[at[a]++] = k; if (a !== b) { n[at[b]] = a; e[at[b]++] = k; } } return { o, n, e }; })();

// ---- 1: communities (Louvain: move, fold up, again); gamma: more, smaller ones
export function communities(gamma = 1.15, seed = 5) {
  let n = N, own = Int32Array.from({ length: N }, (e, i) => i), nb = Array.from({ length: N }, () => new Map()); const r = rng(seed);
  for (let e = 0; e < E; e++) { const a = la[e], b = lb[e]; if (a === b) continue; nb[a].set(b, (nb[a].get(b) || 0) + 1); nb[b].set(a, (nb[b].get(a) || 0) + 1); }
  let self = new Float64Array(N);
  for (let level = 0; level < 8; level++) {
    const k = new Float64Array(n); let m2 = 0; for (let i = 0; i < n; i++) { let s = 2 * self[i]; for (const w of nb[i].values()) s += w; k[i] = s; m2 += s; }
    const com = Int32Array.from({ length: n }, (e, i) => i), tot = k.slice(), order = Array.from({ length: n }, (e, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let moved = true, any = false;
    for (let pass = 0; pass < 12 && moved; pass++) { moved = false; for (const i of order) { const c0 = com[i], W = new Map(); for (const [j, w] of nb[i]) W.set(com[j], (W.get(com[j]) || 0) + w); tot[c0] -= k[i]; let best = c0, bg = (W.get(c0) || 0) - gamma * k[i] * tot[c0] / m2; for (const [c, w] of W) { const g = w - gamma * k[i] * tot[c] / m2; if (g > bg + 1e-9) { bg = g; best = c; } } tot[best] += k[i]; if (best !== c0) { com[i] = best; moved = any = true; } } }
    if (!any) break;
    const id = new Map(); for (let i = 0; i < n; i++) if (!id.has(com[i])) id.set(com[i], id.size); const q = id.size, nb2 = Array.from({ length: q }, () => new Map()), self2 = new Float64Array(q);
    for (let i = 0; i < n; i++) { const a = id.get(com[i]); self2[a] += self[i]; for (const [j, w] of nb[i]) { const b = id.get(com[j]); if (a === b) self2[a] += w / 2; else nb2[a].set(b, (nb2[a].get(b) || 0) + w); } }
    for (let i = 0; i < N; i++) own[i] = id.get(com[own[i]]); n = q; nb = nb2; self = self2;
  }
  const size = new Map(); for (const c of own) size.set(c, (size.get(c) || 0) + 1); const rank = [...size].sort((a, b) => b[1] - a[1]).map(x => x[0]), to = new Map(rank.map((c, i) => [c, i]));
  return { of: Uint16Array.from(own, c => to.get(c)), sizes: rank.map(c => size.get(c)) };
}

// how many of the possible partners the two ends of a link share, 0 to 1
export const shared = (() => { const o = new Float32Array(E), m = new Int32Array(N).fill(-1), S = Array.from({ length: N }, () => []); for (let e = 0; e < E; e++) if (la[e] !== lb[e]) S[la[e]].push(e);
  for (let i = 0; i < N; i++) if (S[i].length) { for (let k = adj.o[i]; k < adj.o[i + 1]; k++) m[adj.n[k]] = i; for (const e of S[i]) { const j = lb[e]; let c = 0; for (let k = adj.o[j]; k < adj.o[j + 1]; k++) if (m[adj.n[k]] === i) c++; o[e] = c / Math.max(1, Math.min(deg[i], deg[j]) - 1); } } return o; })();
// the pieces the network falls into (the largest has nearly all): which one a protein is in, and how many are in each
export const pieces = (() => { const of = new Int32Array(N).fill(-1), sizes = []; for (let i = 0; i < N; i++) if (of[i] < 0) { const q = [i]; of[i] = sizes.length; for (let h = 0; h < q.length; h++) for (let k = adj.o[q[h]]; k < adj.o[q[h] + 1]; k++) { const j = adj.n[k]; if (of[j] < 0) { of[j] = sizes.length; q.push(j); } } sizes.push(q.length); } return { of, sizes, main: sizes.indexOf(Math.max(...sizes)) }; })();

// ---- 2: places by forces. D: 2 or 3 dimensions; at: where to start (or null); own: communities, which pull a little
// together; kin: how much more a link pulls whose ends share their partners
export function forces(D, { kin = 0, at = null, own = null, rounds = 320, seed = 3, pull = 1, gravity = .9, group = .12, hub = .5, soft = .45, say = false } = {}) {
  const strong = Float64Array.from({ length: E }, (q, e) => 62 * Math.pow(Math.max(1, Math.min(deg[la[e]], deg[lb[e]])), -soft) * (1 - kin / 3 + kin * shared[e]));
  const r = rng(seed), X = new Float64Array(D * N), F = new Float64Array(D * N), F0 = new Float64Array(D * N), mass = Float64Array.from(deg, d => 1 + Math.pow(d, hub));
  for (let i = 0; i < N; i++) for (let k = 0; k < D; k++) X[D * i + k] = at ? at[D * i + k] : (r() - .5) * 200;
  const Q = 1 << D, cap = 4 * N + 64, kid = new Int32Array(cap * Q), cm = new Float64Array(cap * (D + 1)), half = new Float64Array(cap), body = new Int32Array(cap), next = new Int32Array(N); let speed = 1; const C = own ? new Float64Array(D * (Math.max(...own) + 1)) : null, Cn = own ? new Float64Array(Math.max(...own) + 1) : null;
  for (let it = 0; it < rounds; it++) {
    // the tree
    let lo = Infinity, hi = -Infinity; for (const v of X) { if (v < lo) lo = v; if (v > hi) hi = v; } const H = (hi - lo) / 2 + 1e-3, mid = (hi + lo) / 2; let n = 1; kid.fill(0, 0, Q); body[0] = -1; half[0] = H; cm.fill(0, 0, D + 1); const ctr = new Float64Array(cap * D); for (let k = 0; k < D; k++) ctr[k] = mid;
    const put = i => { let c = 0; for (let depth = 0; ; depth++) { for (let k = 0; k < D; k++) cm[c * (D + 1) + k] += mass[i] * X[D * i + k]; cm[c * (D + 1) + D] += mass[i]; if (body[c] === -2 || depth > 40) { if (depth > 40) { return; } let q = 0; for (let k = 0; k < D; k++) if (X[D * i + k] > ctr[c * D + k]) q |= 1 << k; let d = kid[c * Q + q]; if (!d) { d = n++; kid.fill(0, d * Q, d * Q + Q); cm.fill(0, d * (D + 1), d * (D + 1) + D + 1); half[d] = half[c] / 2; for (let k = 0; k < D; k++) ctr[d * D + k] = ctr[c * D + k] + (q >> k & 1 ? .5 : -.5) * half[c]; kid[c * Q + q] = d; body[d] = i; for (let k = 0; k < D; k++) cm[d * (D + 1) + k] = mass[i] * X[D * i + k]; cm[d * (D + 1) + D] = mass[i]; return; } c = d; continue; }
      if (body[c] === -1) { body[c] = i; return; }
      const j = body[c]; body[c] = -2; let q = 0; for (let k = 0; k < D; k++) if (X[D * j + k] > ctr[c * D + k]) q |= 1 << k; const d = n++; kid.fill(0, d * Q, d * Q + Q); half[d] = half[c] / 2; for (let k = 0; k < D; k++) { ctr[d * D + k] = ctr[c * D + k] + (q >> k & 1 ? .5 : -.5) * half[c]; cm[d * (D + 1) + k] = mass[j] * X[D * j + k]; } cm[d * (D + 1) + D] = mass[j]; body[d] = j; kid[c * Q + q] = d;
      for (let k = 0; k < D; k++) cm[c * (D + 1) + k] -= mass[i] * X[D * i + k]; cm[c * (D + 1) + D] -= mass[i]; depth--; } };
    for (let i = 0; i < N; i++) put(i);
    F0.set(F); F.fill(0); const st = new Int32Array(4096), d3 = [0, 0, 0];
    for (let i = 0; i < N; i++) { let s = 0; st[s++] = 0; while (s) { const c = st[--s], M = cm[c * (D + 1) + D]; if (M <= 0 || body[c] === i) continue; let dd = 0; for (let k = 0; k < D; k++) { d3[k] = X[D * i + k] - cm[c * (D + 1) + k] / M; dd += d3[k] * d3[k]; } if (body[c] >= 0 || 4 * half[c] * half[c] < 1.1 * dd) { const f = mass[i] * M / (dd + .02); for (let k = 0; k < D; k++) F[D * i + k] += d3[k] * f; } else for (let q = 0; q < Q; q++) { const d = kid[c * Q + q]; if (d) st[s++] = d; } } }
    // links pull (their strength falls with the busier end's degree, so that a hub does not draw everything into itself), groups pull, the middle pulls
    for (let e = 0; e < E; e++) { const a = la[e], b = lb[e]; if (a === b) continue; let dd = 0; for (let k = 0; k < D; k++) { d3[k] = X[D * b + k] - X[D * a + k]; dd += d3[k] * d3[k]; } const d = Math.sqrt(dd) + 1e-9, f = strong[e] * pull * Math.log(1 + d) / d; for (let k = 0; k < D; k++) { F[D * a + k] += f * d3[k]; F[D * b + k] -= f * d3[k]; } }
    if (own && group) { C.fill(0); Cn.fill(0); for (let i = 0; i < N; i++) { Cn[own[i]]++; for (let k = 0; k < D; k++) C[D * own[i] + k] += X[D * i + k]; } for (let i = 0; i < N; i++) for (let k = 0; k < D; k++) F[D * i + k] += group * mass[i] * 10 * (C[D * own[i] + k] / Cn[own[i]] - X[D * i + k]); }
    for (let i = 0; i < N; i++) { let d = 0; for (let k = 0; k < D; k++) d += X[D * i + k] ** 2; d = Math.sqrt(d) + 1e-9; for (let k = 0; k < D; k++) F[D * i + k] -= gravity * mass[i] * X[D * i + k] * (1 + 60 / d); }
    // steps as ForceAtlas2 takes them: slow where a place swings, fast where all agree
    let swing = 0, go = 0; for (let i = 0; i < N; i++) { let a = 0, b = 0; for (let k = 0; k < D; k++) { a += (F[D * i + k] - F0[D * i + k]) ** 2; b += (F[D * i + k] + F0[D * i + k]) ** 2; } swing += mass[i] * Math.sqrt(a); go += mass[i] * Math.sqrt(b) / 2; }
    speed = Math.min(speed * 1.5, 1.0 * go / (swing + 1e-9)) * (it > rounds * .7 ? .97 : 1); let far = 0;
    for (let i = 0; i < N; i++) { let a = 0, f = 0; for (let k = 0; k < D; k++) { a += (F[D * i + k] - F0[D * i + k]) ** 2; f += F[D * i + k] ** 2; } const s = Math.min(.1 * speed / (1 + speed * Math.sqrt(a / mass[i])) , 14 / (Math.sqrt(f) + 1e-9)); for (let k = 0; k < D; k++) { X[D * i + k] += s * F[D * i + k]; } far += Math.sqrt(f) * s; }
    if (say && it % 40 === 39) console.log(`round ${it + 1}: step ${(far / N).toFixed(3)}, half width ${H.toFixed(0)}`);
  }
  return X;
}

// ---- 3: dense places drawn closer. Each round moves every place up the slope of the crowd about it (smoothed over a width: scales, one after
// another), less where the crowd is over cap times the usual
const blur = (g, h, G, D, cells, passes) => { const St = [1, G, G * G].slice(0, D), n = g.length; for (let p = 0; p < passes; p++) for (const S of St) { h.set(g); const T = St.filter(x => x !== S), ga = T.length > 0 ? G : 1, gb = T.length > 1 ? G : 1; for (let a = 0; a < ga; a++) for (let b = 0; b < gb; b++) { const o = a * (T[0] || 0) + b * (T[1] || 0); let u = 0; for (let k = 0; k <= cells; k++) u += h[o + k * S]; for (let k = 0; k < G; k++) { g[o + k * S] = u / (2 * cells + 1); if (k - cells >= 0) u -= h[o + (k - cells) * S]; if (k + cells + 1 < G) u += h[o + (k + cells + 1) * S]; } } } return g; };
export function sharpen(X, D, { scales = [.045, .03, .02], rounds = 2, step = .8, cap = 12, G = D === 2 ? 512 : 128, R = 1.25 } = {}) {
  const n = X.length / D, g = new Float32Array(G ** D), h = new Float32Array(G ** D), Q = 1 << D, St = [1, G, G * G], at = v => Math.max(1, Math.min(G - 2.001, (v + R) / (2 * R) * (G - 1))), cell = 2 * R / (G - 1), f = [0, 0, 0], lo = [0, 0, 0], p = [0, 0, 0], d = [0, 0, 0];
  const val = q => { for (let k = 0; k < D; k++) { lo[k] = Math.floor(q[k]); f[k] = q[k] - lo[k]; } let v = 0; for (let c = 0; c < Q; c++) { let o = 0, w = 1; for (let k = 0; k < D; k++) { const u = c >> k & 1; o += (lo[k] + u) * St[k]; w *= u ? f[k] : 1 - f[k]; } v += w * g[o]; } return v; };
  for (const s of scales) for (let r = 0; r < rounds; r++) {
    g.fill(0); for (let i = 0; i < n; i++) { for (let k = 0; k < D; k++) { const v = at(X[D * i + k]); lo[k] = Math.floor(v); f[k] = v - lo[k]; } for (let c = 0; c < Q; c++) { let o = 0, w = 1; for (let k = 0; k < D; k++) { const u = c >> k & 1; o += (lo[k] + u) * St[k]; w *= u ? f[k] : 1 - f[k]; } g[o] += w; } }
    blur(g, h, G, D, Math.max(1, Math.round(s / cell * .6)), 3); let mean = 0; const V = new Float32Array(n); for (let i = 0; i < n; i++) { for (let k = 0; k < D; k++) p[k] = at(X[D * i + k]); mean += V[i] = val(p); } mean /= n;
    for (let i = 0; i < n; i++) { const v = V[i] + 1e-9, ease = 1 / (1 + (v / (mean * cap)) ** 2); let l = 0; for (let k = 0; k < D; k++) p[k] = at(X[D * i + k]); for (let k = 0; k < D; k++) { const x = p[k]; p[k] = Math.min(G - 2.001, x + 1); const a = val(p); p[k] = Math.max(1, x - 1); d[k] = (a - val(p)) / (2 * cell) / v * s * s * step * ease; p[k] = x; l += d[k] ** 2; } l = Math.sqrt(l); const t = l > .35 * s ? .35 * s / l : 1; for (let k = 0; k < D; k++) X[D * i + k] += t * d[k]; }
  }
  return X;
}
// ---- 4: links that run together. X: places (3D, a ball of about 1); m points a link; gives Float32Array(3 m list.length)
// (D 2: on the ground). Links run up the slope of the crowd of links about them, the long ones most, and not on where the crowd is over cap
// times the usual (else all run through one point)
export function bundle(X, list, { D = 3, m = 12, G = D === 2 ? 384 : 112, from = .16, to = .05, rounds = 10, step = .5, long = .3, cap = 7, smooth = 2 } = {}) {
  const n = list.length, Y = new Float32Array(D * m * n), R = 1.25, St = [1, G, G * G], at = v => Math.max(1, Math.min(G - 2, Math.round((v + R) / (2 * R) * (G - 1)))), g = new Float32Array(G ** D), h = new Float32Array(G ** D), much = new Float32Array(n), d = [0, 0, 0];
  for (let e = 0; e < n; e++) { let l = 0; for (let k = 0; k < D; k++) { const a = X[D * la[list[e]] + k], b = X[D * lb[list[e]] + k]; l += (a - b) ** 2; for (let j = 0; j < m; j++) Y[D * (m * e + j) + k] = a + (b - a) * j / (m - 1); } const t = Math.max(0, Math.min(1, (Math.sqrt(l) - long * .3) / long)); much[e] = t * t * (3 - 2 * t); }
  const bell = Float32Array.from({ length: m }, (q, j) => Math.sin(Math.PI * j / (m - 1)) ** 1.2), cellOf = i => { let o = 0; for (let k = 0; k < D; k++) o += at(Y[i + k]) * St[k]; return o; };
  for (let it = 0; it < rounds; it++) {
    const s = from * Math.pow(to / from, it / (rounds - 1)); g.fill(0); for (let e = 0; e < n; e++) if (much[e] > 0) for (let j = 1; j < m - 1; j++) g[cellOf(D * (m * e + j))] += much[e];
    blur(g, h, G, D, Math.max(1, Math.round(s / (2 * R) * (G - 1) * .6)), 3); let mean = 0, w = 0; for (let e = 0; e < n; e += 5) if (much[e] > 0) { mean += much[e] * g[cellOf(D * (m * e + (m >> 1)))]; w += much[e]; } mean /= w || 1;
    for (let e = 0; e < n; e++) { if (!much[e]) continue;
      for (let j = 1; j < m - 1; j++) { const i = D * (m * e + j), o = cellOf(i), v = g[o]; let l = 0; for (let k = 0; k < D; k++) { d[k] = g[o + St[k]] - g[o - St[k]]; l += d[k] ** 2; } l = Math.sqrt(l); if (l < 1e-9) continue; const q = s * step * much[e] * bell[j] / l / (1 + (v / (cap * mean)) ** 2) * Math.min(1, 3 * l / (v + 1e-9) * (G - 1) * s / (4 * R)); for (let k = 0; k < D; k++) Y[i + k] += q * d[k]; }
      for (let q = 0; q < smooth; q++) for (let k = 0; k < D; k++) { let p = Y[D * m * e + k]; for (let j = 1; j < m - 1; j++) { const i = D * (m * e + j) + k, o = Y[i]; Y[i] = .25 * p + .5 * o + .25 * Y[i + D]; p = o; } } }
  }
  return Y;
}
// each community given the room its number of proteins asks for (their dense heart, 80 % of them, inside f times the cube root of the
// number), the small far ones brought in, none pressed into another: the whole group moves and widens as one, so what lies together stays together
export function loosen(X, of, { f = .02, hard = .7, least = 24, gap = .86, reach = .74, keep = [] } = {}) {
  const n = Math.max(...of) + 1, L = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) if (pieces.of[i] === pieces.main) L[of[i]].push(i);
  const med = (l, k) => l.map(i => X[3 * i + k]).sort((a, b) => a - b)[l.length >> 1], C = L.map(l => (l.length < least ? null : { l, n: l.length, m: [0, 1, 2].map(k => med(l, k)) })).filter(Boolean);
  for (const c of C) { const d = c.l.map(i => Math.hypot(...c.m.map((v, k) => X[3 * i + k] - v))).sort((a, b) => a - b); c.s = d[Math.floor(.8 * d.length)]; c.t = f * Math.cbrt(c.n); c.g = Math.pow(Math.max(1, c.t / c.s), hard); c.r = c.g * c.s; const l = Math.hypot(...c.m), q = l < reach ? l : reach + (l - reach) * .35; c.at = c.m.map(v => v * q / (l || 1)); c.p = c.at.slice(); c.fix = keep.some(i => of[i] === of[c.l[0]]); }
  for (let it = 0; it < 400; it++) { for (let a = 0; a < C.length; a++) for (let b = 0; b < a; b++) { const A = C[a], B = C[b], v = A.p.map((x, k) => x - B.p[k]), d = Math.hypot(...v) || 1e-6, want = gap * (A.r + B.r); if (d < want) { const wa = A.fix ? 0 : B.n / (A.n + B.n) + (B.fix ? 1 : 0), wb = B.fix ? 0 : A.n / (A.n + B.n) + (A.fix ? 1 : 0); for (let k = 0; k < 3; k++) { const s = .12 * (want - d) / d * v[k]; A.p[k] += s * wa; B.p[k] -= s * wb; } } }
    for (const c of C) if (!c.fix) for (let k = 0; k < 3; k++) c.p[k] += .03 * (c.at[k] - c.p[k]); }
  for (const c of C) for (const i of c.l) for (let k = 0; k < 3; k++) X[3 * i + k] = c.p[k] + c.g * (X[3 * i + k] - c.m[k]);
  // (the few outside any of them go with their partners)
  const has = new Uint8Array(N); for (const c of C) for (const i of c.l) has[i] = 1; const O = Float64Array.from(X); for (let i = 0; i < N; i++) if (!has[i] && pieces.of[i] === pieces.main) { const v = [0, 0, 0]; let w = 0; for (let k = adj.o[i]; k < adj.o[i + 1]; k++) { const j = adj.n[k]; if (has[j]) { w++; for (let q = 0; q < 3; q++) v[q] += O[3 * j + q]; } } if (w) for (let q = 0; q < 3; q++) X[3 * i + q] = .5 * O[3 * i + q] + .5 * v[q] / w; }
  return X;
}
// the boughs the map hangs on: of all links the short ones, and among those the ones to a busy protein, one way between any two proteins and
// no ring (Kruskal's least spanning tree on the length over the busier end's partners to the power `hub`). Gives the links in it, by number
export function boughs(X, D = 3, hub = .22) {
  const w = new Float32Array(E), list = []; for (let e = 0; e < E; e++) if (la[e] !== lb[e]) { let d = 0; for (let k = 0; k < D; k++) d += (X[D * la[e] + k] - X[D * lb[e] + k]) ** 2; w[e] = Math.sqrt(d) * Math.pow(Math.max(deg[la[e]], deg[lb[e]]), -hub); list.push(e); }
  list.sort((a, b) => w[a] - w[b] || a - b); const up = Int32Array.from({ length: N }, (q, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, out = [];
  for (const e of list) { const a = find(la[e]), b = find(lb[e]); if (a !== b) { up[a] = b; out.push(e); } } return out;
}
// a cloud into the unit ball: the main piece centred and sized by its q-th part, its thin far ends drawn in (r -> r^k, and never past 1.02)
export function ball(X, D, { q = .985, k = .82, top = .9 } = {}) {
  const c = new Float64Array(D), R = []; let n = 0; for (let i = 0; i < N; i++) if (pieces.of[i] === pieces.main) { n++; for (let a = 0; a < D; a++) c[a] += X[D * i + a]; }
  const len = i => { let d = 0; for (let a = 0; a < D; a++) d += X[D * i + a] ** 2; return Math.sqrt(d) || 1e-9; };
  for (let i = 0; i < N; i++) { for (let a = 0; a < D; a++) X[D * i + a] -= c[a] / n; if (pieces.of[i] === pieces.main) R.push(len(i)); } R.sort((a, b) => a - b); const s = R[Math.floor(q * R.length)];
  for (let i = 0; i < N; i++) { const d = len(i); let u = top * Math.pow(d / s, k); if (u > .82) u = .82 + .2 * Math.tanh((u - .82) / .2); for (let a = 0; a < D; a++) X[D * i + a] *= u / d; }
  return X;
}
// the loose pieces (89 of them, most a single protein nobody has found a partner for) strewn as dust: each as a whole to an empty place
export function strew(X, D, { seed = 21, inner = .35, outer = 1.0, clear = .07 } = {}) {
  const r = rng(seed), main = []; for (let i = 0; i < N; i += 1) if (pieces.of[i] === pieces.main) main.push(i);
  for (let c = 0; c < pieces.sizes.length; c++) if (c !== pieces.main) {
    const own = []; for (let i = 0; i < N; i++) if (pieces.of[i] === c) own.push(i); let best = null, bv = -1; const mid = new Float64Array(D); for (const i of own) for (let a = 0; a < D; a++) mid[a] += X[D * i + a] / own.length;
    for (let t = 0; t < 40; t++) { const v = []; let l = 0; for (let a = 0; a < D; a++) { v.push(Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); l += v[a] ** 2; } const q = inner + (outer - inner) * Math.pow(r(), .7); for (let a = 0; a < D; a++) v[a] *= q / Math.sqrt(l); let near = 9; for (const j of main) { let d = 0; for (let a = 0; a < D; a++) d += (X[D * j + a] - v[a]) ** 2; if (d < near) near = d; } near = Math.sqrt(near); if (near > bv) { bv = near; best = v; } if (near > clear) break; }
    let wide = 1e-9; for (const i of own) { let d = 0; for (let a = 0; a < D; a++) d += (X[D * i + a] - mid[a]) ** 2; wide = Math.max(wide, Math.sqrt(d)); } const f = Math.min(1, (.012 + .008 * Math.sqrt(own.length)) / wide);
    for (const i of own) for (let a = 0; a < D; a++) X[D * i + a] = best[a] + f * (X[D * i + a] - mid[a]);
  }
  return X;
}
// how large a bead is: a part of the network's own scale, by its partners (1 to 870: one to nine)
export const size = i => .0017 * Math.pow(deg[i] + .5, .36);
// room for every bead: places nearer than their two radii (rad) are pushed apart, a few rounds
export function room(X, D, rad, rounds = 30) { const n = X.length / D, big = 2 * Math.max(...rad), key = (a, b, c) => (a + 512) + 1024 * ((b + 512) + 1024 * (c + 512)); for (let it = 0; it < rounds; it++) { const g = new Map(), cell = i => [0, 1, 2].map(k => k < D ? Math.floor(X[D * i + k] / big) : 0); for (let i = 0; i < n; i++) { const c = key(...cell(i)); if (g.has(c)) g.get(c).push(i); else g.set(c, [i]); } let hit = 0;
    for (let i = 0; i < n; i++) { const c = cell(i); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = D > 2 ? -1 : 0; z < (D > 2 ? 2 : 1); z++) { const L = g.get(key(c[0] + x, c[1] + y, c[2] + z)); if (L) for (const j of L) if (j > i) { let dd = 0; const v = [0, 0, 0]; for (let k = 0; k < D; k++) { v[k] = X[D * i + k] - X[D * j + k]; dd += v[k] * v[k]; } const want = rad[i] + rad[j]; if (dd < want * want) { hit++; const d = Math.sqrt(dd) || 1e-6, f = .5 * (want - d) / d; if (dd === 0) v[0] = 1e-6; for (let k = 0; k < D; k++) { X[D * i + k] += f * v[k]; X[D * j + k] -= f * v[k]; } } } } }
    if (!hit) break; } return X; }
// named places: real machines and groups the network draws together by itself (the genes are only the name's; where it stands is
// the layout's). spread: how near its proteins lie to their middle, against the whole
export const PLACES = [
  ['The spliceosome', /^(SF3A[123]|SF3B[1-6]|SNRP(A|A1|B|B2|C|D1|D2|D3|E|F|G|70|N)|PRPF\w+|SNRNP\d+|LSM[2-8]|EFTUD2|U2AF[12]|PUF60|RBM8A|SRSF\d+)$/], ['The ribosome', /^RP[LS](\d|P|A$)/], ['The mitochondrial ribosome', /^MRP[LS]\d/], ['The proteasome', /^PSM[ABCDE]\d+$/],
  ['The respiratory chain', /^(NDUF[ABSCV]\w+|ND[1-6]L?|UQCR\w+|CYC1|CYTB|COX\d\w*|MT-)/], ['ATP synthase', /^(ATP5\w+|ATP[68]|ATPAF[12])$/], ['Mediator', /^MED\d/], ['RNA polymerase II', /^(POLR2\w|GTF2[ABEFH]\w*|TAF\d+\w?|TBP)$/],
  ['The nuclear pore', /^(NUP\d+|SEH1L|SEC13|RAE1|TPR|POM121|AAAS|RANBP2)$/], ['Chromatin remodelling', /^(SMARC\w+|ARID\d\w|PBRM1|DPF\d|HDAC[1238]|SIN3A|CHD[34]|MTA\d|RBBP[47])$/], ['The replisome', /^(MCM\d+|ORC\d|CDC45|GINS\d|PCNA|RFC\d|POLD\d|POLE\d?|RPA\d|CDC6|CDT1)$/],
  ['Growth-factor signalling', /^(EGFR|ERBB[234]|GRB2|SOS[12]|SHC1|SRC|CBL|PTPN11|GAB[12]|PIK3R\d|PIK3C[ABDG]|KRAS|HRAS|NRAS|RAF1|BRAF|PLCG[12]|FYN|FGFR\d|PDGFR[AB]|INSR|IGF1R)$/], ['Cell death', /^(BCL2\w*|BAX|BAK1|BID|BAD|CASP\d+|FAS|FADD|TRADD|CFLAR|APAF1|CYCS|XIAP|BIRC\d|TNFRSF10[AB]|DIABLO)$/], ['DNA repair', /^(BRCA[12]|RAD5\d\w*|ATM|ATR|XRCC\d|MSH\d|MLH[13]|FANC\w+|PARP1|TP53BP1|MRE11|NBN|CHEK[12]|LIG4|PRKDC)$/],
  ['Immune signalling', /^(NFKB\w+|REL[AB]?|IKBK\w|TRAF\d|TLR\d+|MYD88|IRAK\d|TNFRSF\w+|CHUK|TAB\d|MAP3K7|RIPK\d|BIRC3|TNFAIP3)$/], ['The cell skeleton', /^(ACT[ABG]\w*|MYH\d+|MYL\w+|TPM\d|ACTN\d|FLN[ABC]|VCL|TLN1|VIM|KRT\d+|DES)$/], ['Peroxisomes', /^PEX\d/], ['Cell adhesion', /^(ITG[AB]\w+|LAM[ABC]\d|COL\d+A\d|FN1|SDC\d|VTN|THBS\d)$/],
  ['Cyclic nucleotides', /^(PDE\d\w*|ADCY\d+|GUCY\w+|PRKACA|PRKAR\w+)$/], ['Steroids and drugs', /^(CYP\d\w+|UGT\d\w+|HSD\d\w+|SULT\w+)$/]];
export function places(X, D) { const S = P.sym; return PLACES.map(([name, re]) => { const all = S.map((s, i) => (re.test(s) ? i : -1)).filter(i => i >= 0); let c = Array(D).fill(0), far = null; const mid = k => all.map(i => X[D * i + k]).sort((a, b) => a - b)[all.length >> 1]; for (let k = 0; k < D; k++) c[k] = mid(k); far = all.map(i => Math.hypot(...c.map((v, k) => X[D * i + k] - v))).sort((a, b) => a - b); return { name, n: all.length, of: all, at: c.map(v => +v.toFixed(3)), half: +far[far.length >> 1].toFixed(3) }; }); }
// the whole cloud turned, the shortest way, so that protein a lies on the line from the middle through `to`
export function turn(X, a, to) {
  const nor = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, p = nor([X[3 * a], X[3 * a + 1], X[3 * a + 2]]), q = nor(to), w = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], c = p[0] * q[0] + p[1] * q[1] + p[2] * q[2], k = 1 / (1 + c);
  for (let i = 0; i < X.length; i += 3) { const v = [X[i], X[i + 1], X[i + 2]], d = (w[0] * v[0] + w[1] * v[1] + w[2] * v[2]) * k, x = [w[1] * v[2] - w[2] * v[1], w[2] * v[0] - w[0] * v[2], w[0] * v[1] - w[1] * v[0]]; for (let j = 0; j < 3; j++) X[i + j] = c * v[j] + x[j] + d * w[j]; }
  return X;
}
// a place eased over to where it should be, what lies round it going with it (a hill of this width)
export function ease(X, D, i, to, wide) { const d = to.map((v, k) => v - X[D * i + k]), p = to.map((v, k) => v - d[k]); for (let j = 0; j < X.length / D; j++) { let q = 0; for (let k = 0; k < D; k++) q += (X[D * j + k] - p[k]) ** 2; const w = Math.exp(-q / (2 * wide * wide)); for (let k = 0; k < D; k++) X[D * j + k] += w * d[k]; } return X; }
export const at = s => P.sym.indexOf(s);
// the story's pair: a gene whose loss is a rare disease and a protein that drugs aim at, with partners in common (sets/data.js, join.rare)
export const RARE = 'WRN', DRUG = 'HDAC6', RARE_AT = [-.12, -.04, .5], ATP_AT = [-.058, .515, .368];
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const out = process.argv[2] || path.join(process.env.FUTURE_SRC || '.', 'layout'); fs.mkdirSync(out, { recursive: true });
  const c = communities(1.15), r = rng(11), any = Array.from({ length: N }, () => .75 + .9 * r() * r());   // (any: no two beads take quite the same room)
  let X = strew(room(sharpen(ball(forces(3, { own: c.of, rounds: 300, kin: 1.5, gravity: .5 }), 3), 3), 3, any.map((q, i) => q * size(i)), 25), 3);
  turn(X, at(RARE), RARE_AT); ease(X, 3, at(RARE), RARE_AT, .12);
  // the ground: from the room's places seen from above, so the two keep their neighbours; TP53, the city's tower, in the middle
  const G0 = new Float64Array(2 * N); for (let i = 0; i < N; i++) { G0[2 * i] = 180 * X[3 * i]; G0[2 * i + 1] = 180 * X[3 * i + 2]; }
  let G = sharpen(ball(forces(2, { at: G0, own: c.of, rounds: 260, group: .1, kin: 1.5, gravity: .5 }), 2, { k: .8, top: .92 }), 2, { scales: [.03, .02], rounds: 1, step: .8, cap: 4 });
  ease(G, 2, at('TP53'), [0, 0], .5); G = strew(room(G, 2, any.map((q, i) => q * size(i) * .95), 60), 2, { clear: .03 });
  // the room's groups loosened, now that the ground is laid: the story's two places stay where they are (sets/data.js, join)
  X = strew(room(loosen(X, c.of, { keep: [at(RARE), at('ATP5F1A')] }), 3, any.map((q, i) => q * size(i)), 25), 3);
  const atp = PLACES.find(p => p[0] === 'ATP synthase')[1], own = P.sym.map((s, i) => (atp.test(s) ? i : -1)).filter(i => i >= 0), mid = k => own.map(i => X[3 * i + k]).sort((a, b) => a - b)[own.length >> 1];
  for (let q = 0; q < 6; q++) { const m = [0, 1, 2].map(mid), i = own.reduce((a, b) => (Math.hypot(...m.map((v, k) => X[3 * a + k] - v)) < Math.hypot(...m.map((v, k) => X[3 * b + k] - v)) ? a : b)); ease(X, 3, i, ATP_AT.map((v, k) => v + X[3 * i + k] - m[k]), .16); ease(X, 3, at(RARE), RARE_AT, .12); }
  { const m = [0, 1, 2].map(mid); for (const i of own) { const d = m.map((v, k) => X[3 * i + k] - v); if (Math.hypot(...d) < .07) m.forEach((v, k) => { X[3 * i + k] = v + 1.9 * d[k]; }); } }   // (its beads far enough apart to be told from each other)
  fs.writeFileSync(path.join(out, 'layout.json'), JSON.stringify({ about: 'places of the 13,460 proteins of Menche et al. (2015), by packages/future/src/models/layout.mjs; X in the room (unit ball), G on the ground', X: Array.from(X, v => +v.toFixed(4)), G: Array.from(G, v => +v.toFixed(4)), com: Array.from(c.of), sizes: c.sizes, places3: places(X, 3), places2: places(G, 2) }));
  for (const [p, D] of [[places(X, 3), 3], [places(G, 2), 2]]) console.log(D + 'D', p.map(q => `${q.name} ${q.n} (${q.at}) half ${q.half}`).join('\n   '));
}
