// Where every protein of the interactome stands: in the room (3D: the title, the map of diseases, the last picture) and on the ground
// (2D: the city), and the way each link runs. Shared by models/net.mjs and models/city.mjs; written once to data the two read
// ($FUTURE_SRC/layout/layout.json and .bin: derived places, made again by  node packages/future/src/models/layout.mjs).
// The network: Menche et al., Science 347, 1257601 (2015), as packages/ppicell/src/sets/data.js holds it (the authors' permission).
//   1 communities by modularity (Louvain), for colour and for the city's districts
//   2 places by forces: every pair pushes apart, every link pulls (LinLog, Noack 2007: groups draw together, the sparse links
//     between them stretch), many far bodies taken as one (Barnes and Hut 1986)
//   3 the links run together where they go the same way (kernel density bundling, Hurter et al. 2012, in three dimensions)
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

// ---- 2: places by forces. D: 2 or 3 dimensions; at: where to start (or null); own: communities, which pull a little together
export function forces(D, { at = null, own = null, rounds = 320, seed = 3, pull = 1, gravity = .9, group = .12, hub = .5, soft = .45, say = false } = {}) {
  const strong = Float64Array.from({ length: E }, (q, e) => 62 * Math.pow(Math.max(1, Math.min(deg[la[e]], deg[lb[e]])), -soft));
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

// ---- 3: links that run together. X: places (3D, a ball of about 1); m points a link; gives Float32Array(3 m list.length)
export function bundle(X, list, { m = 12, grid = 96, from = .2, to = .07, rounds = 9, step = .34, long = .3 } = {}) {
  const n = list.length, Y = new Float32Array(3 * m * n); for (let e = 0; e < n; e++) for (let j = 0; j < m; j++) for (let k = 0; k < 3; k++) { const t = j / (m - 1), a = X[3 * la[list[e]] + k], b = X[3 * lb[list[e]] + k]; Y[3 * (m * e + j) + k] = a + (b - a) * t; }
  const R = 1.25, G = grid, at = v => Math.max(0, Math.min(G - 1.001, (v + R) / (2 * R) * (G - 1))), g = new Float32Array(G * G * G), h = new Float32Array(G * G * G), I = (x, y, z) => x + G * (y + G * z);
  const len = Float32Array.from(list, e => Math.hypot(X[3 * la[e]] - X[3 * lb[e]], X[3 * la[e] + 1] - X[3 * lb[e] + 1], X[3 * la[e] + 2] - X[3 * lb[e] + 2])), much = len.map(l => { const t = Math.max(0, Math.min(1, (l - long * .5) / long)); return t * t * (3 - 2 * t); });
  for (let it = 0; it < rounds; it++) {
    const s = from * Math.pow(to / from, it / (rounds - 1)), cells = Math.max(1, Math.round(s / (2 * R) * (G - 1) * .6)); g.fill(0);
    for (let e = 0; e < n; e++) if (much[e] > 0) for (let j = 1; j < m - 1; j++) { const i = 3 * (m * e + j); g[I(Math.round(at(Y[i])), Math.round(at(Y[i + 1])), Math.round(at(Y[i + 2])))] += much[e] * Math.sin(Math.PI * j / (m - 1)); }
    for (let pass = 0; pass < 3; pass++) for (const S of [1, G, G * G]) { h.set(g); const T = S === 1 ? [G, G * G] : S === G ? [1, G * G] : [1, G]; for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) { const o = a * T[0] + b * T[1]; let q = 0; for (let k = -cells; k <= cells; k++) if (k >= 0) q += h[o + k * S]; for (let k = 0; k < G; k++) { g[o + k * S] = q / (2 * cells + 1); if (k - cells >= 0) q -= h[o + (k - cells) * S]; if (k + cells + 1 < G) q += h[o + (k + cells + 1) * S]; } } }
    const amp = s * step;
    for (let e = 0; e < n; e++) { for (let j = 1; j < m - 1; j++) { const i = 3 * (m * e + j), x = Math.round(at(Y[i])), y = Math.round(at(Y[i + 1])), z = Math.round(at(Y[i + 2])); if (x < 1 || y < 1 || z < 1 || x > G - 2 || y > G - 2 || z > G - 2) continue; const c = I(x, y, z), dx = g[c + 1] - g[c - 1], dy = g[c + G] - g[c - G], dz = g[c + G * G] - g[c - G * G], l = Math.hypot(dx, dy, dz); if (l < 1e-9) continue; const w = amp * much[e] * Math.sin(Math.PI * j / (m - 1)) ** 2 / l; Y[i] += w * dx; Y[i + 1] += w * dy; Y[i + 2] += w * dz; }
      for (let q = 0; q < 2; q++) { let px = Y[3 * m * e], py = Y[3 * m * e + 1], pz = Y[3 * m * e + 2]; for (let j = 1; j < m - 1; j++) { const i = 3 * (m * e + j), ox = Y[i], oy = Y[i + 1], oz = Y[i + 2]; Y[i] = .25 * px + .5 * ox + .25 * Y[i + 3]; Y[i + 1] = .25 * py + .5 * oy + .25 * Y[i + 4]; Y[i + 2] = .25 * pz + .5 * oz + .25 * Y[i + 5]; px = ox; py = oy; pz = oz; } } }
  }
  return Y;
}
// a cloud into the unit ball: centred, its thin far ends drawn in a little (r -> r^k of the 99th hundredth)
export function ball(X, D, k = .8, r99 = .93) { const c = new Float64Array(D); for (let i = 0; i < X.length; i++) c[i % D] += X[i] / (X.length / D); const r = []; for (let i = 0; i < X.length; i += D) { let d = 0; for (let q = 0; q < D; q++) { X[i + q] -= c[q]; d += X[i + q] ** 2; } r.push(Math.sqrt(d)); } const s = [...r].sort((a, b) => a - b), top = s[Math.floor(.99 * s.length)]; for (let i = 0; i < r.length; i++) { const f = r[i] ? r99 * Math.min(1.12, Math.pow(r[i] / top, k)) / r[i] : 0; for (let q = 0; q < D; q++) X[D * i + q] *= f; } return X; }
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
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const out = process.argv[2] || path.join(process.env.FUTURE_SRC || '.', 'layout'); fs.mkdirSync(out, { recursive: true });
  const c = communities(1.15), X = room(ball(forces(3, { own: c.of, rounds: 260 }), 3), 3, Array.from(deg, d => (.0042 + .0012 * Math.sqrt(d)) * 1.15));
  // the ground: from the room's places seen from above, so the two keep their neighbours
  const G0 = new Float64Array(2 * N); for (let i = 0; i < N; i++) { G0[2 * i] = 180 * X[3 * i]; G0[2 * i + 1] = 180 * X[3 * i + 2]; }
  const G = room(ball(forces(2, { at: G0, own: c.of, rounds: 260, group: .1 }), 2, .85), 2, Array.from(deg, d => (.0034 + .0007 * Math.sqrt(d)) * 1.1), 60);
  fs.writeFileSync(path.join(out, 'layout.json'), JSON.stringify({ about: 'places of the 13,460 proteins of Menche et al. (2015), by packages/future/src/models/layout.mjs; X in the room (unit ball), G on the ground', X: Array.from(X, v => +v.toFixed(4)), G: Array.from(G, v => +v.toFixed(4)), com: Array.from(c.of), sizes: c.sizes, places3: places(X, 3), places2: places(G, 2) }));
  for (const [p, D] of [[places(X, 3), 3], [places(G, 2), 2]]) console.log(D + 'D', p.map(q => `${q.name} ${q.n} (${q.at}) half ${q.half}`).join('\n   '));
}
