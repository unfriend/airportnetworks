// data/stack.bin for the set `stack`: the way every link of the story's two layers takes across its leaf (src/notes/stack.md).
// What is linked is the authors' (NMD_DATA, packages/nmd/src/sets/data.js, through src/sets/data.js); the way is ours: a straight line between two genes for
// each of 5,879 pairs is a ball of wool, so lines that run much the same way are drawn together into streams, as the veins of a leaf are. The ends stay where they are.
// The method: bundling by the density of the lines themselves (Hurter, Ersoy, Telea 2012, "Graph bundling by kernel density estimation"), written anew here.
//   node packages/muscle/src/models/stack.mjs            nothing to download, a few seconds
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { write } from './lib.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), sets = path.join(here, '..', 'sets'), text = f => fs.readFileSync(f, 'utf8').replace(/^if \(typeof module.*$/m, '');
const box = vm.createContext({ atob: s => Buffer.from(s, 'base64').toString('binary'), performance });
vm.runInContext(text(path.join(here, '..', '..', '..', 'nmd', 'src', 'sets', 'data.js')) + '\n' + text(path.join(sets, 'data.js')) + '\n;globalThis.M = MUSCLE_DATA;', box);
const M = box.M; M.prep(1e9);
const N = M.N, X = i => M.pos[2 * i], Y = i => M.pos[2 * i + 1];

// ---- the pairs: those both layers have, the muscle's own, the heart's own
const key = (a, b) => (a < b ? a * 4096 + b : b * 4096 + a), listed = l => { const P = M.links(l), s = new Set(); for (let k = 0; k < P.length; k += 2) s.add(key(P[k], P[k + 1])); return s; };
const inM = listed(M.L_MUSCLE), inH = listed(M.L_HEART), all = [...new Set([...inM, ...inH])].sort((a, b) => a - b), deg = new Int32Array(N); for (const k of all) { deg[k >> 12]++; deg[k & 4095]++; }
// (each drawn from its busier end)
const pairs = all.map(k => { let a = k >> 12, b = k & 4095; if (deg[b] > deg[a]) [a, b] = [b, a]; return { a, b, of: inM.has(k) ? (inH.has(k) ? 0 : 1) : 2, len: Math.hypot(X(a) - X(b), Y(a) - Y(b)) }; });

// ---- the streams: points along each line move up the slope of the density of all lines, with a kernel that gets narrower, and each line is smoothed after each step
const STEP = 0.028, G = 420, E = 1.05, cell = 2 * E / G;
for (const p of pairs) { const n = Math.max(2, Math.ceil(p.len / STEP)); p.x = new Float64Array(n + 1); p.y = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { p.x[i] = X(p.a) + (X(p.b) - X(p.a)) * i / n; p.y[i] = Y(p.a) + (Y(p.b) - Y(p.a)) * i / n; } }
const D = new Float32Array(G * G), T = new Float32Array(G * G);
function density(h) {
  D.fill(0); for (const p of pairs) for (let i = 1; i < p.x.length - 1; i++) { const u = (p.x[i] + E) / cell - 0.5, v = (p.y[i] + E) / cell - 0.5, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b; if (a < 0 || b < 0 || a > G - 2 || b > G - 2) continue; const k = b * G + a; D[k] += (1 - f) * (1 - g); D[k + 1] += f * (1 - g); D[k + G] += (1 - f) * g; D[k + G + 1] += f * g; }
  // (three box filters: near enough to a bell)
  const r = Math.max(1, Math.round(h / cell / 1.7)); for (let q = 0; q < 3; q++) { for (let b = 0; b < G; b++) { let s = 0; for (let a = -r; a < G; a++) { if (a + r < G) s += D[b * G + a + r]; if (a - r - 1 >= 0) s -= D[b * G + a - r - 1]; if (a >= 0) T[b * G + a] = s / (2 * r + 1); } } for (let a = 0; a < G; a++) { let s = 0; for (let b = -r; b < G; b++) { if (b + r < G) s += T[(b + r) * G + a]; if (b - r - 1 >= 0) s -= T[(b - r - 1) * G + a]; if (b >= 0) D[b * G + a] = s / (2 * r + 1); } } }
}
const at = (x, y) => { const u = Math.max(0, Math.min(G - 2, (x + E) / cell - 0.5)), v = Math.max(0, Math.min(G - 2, (y + E) / cell - 0.5)), a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, k = b * G + a; return D[k] * (1 - f) * (1 - g) + D[k + 1] * f * (1 - g) + D[k + G] * (1 - f) * g + D[k + G + 1] * f * g; };
for (let it = 0, h = 0.13; it < 16; it++, h *= 0.84) {
  density(h);
  for (const p of pairs) {
    const n = p.x.length - 1; if (n < 3) continue;
    for (let i = 1; i < n; i++) { const s = i / n, hold = Math.min(1, 3.2 * Math.min(s, 1 - s)), e = 1.5 * cell, gx = at(p.x[i] + e, p.y[i]) - at(p.x[i] - e, p.y[i]), gy = at(p.x[i], p.y[i] + e) - at(p.x[i], p.y[i] - e), l = Math.hypot(gx, gy); if (l < 1e-9) continue;
      // (across the line only: a point never runs along its own line towards the crowd)
      const tx = p.x[i + 1] - p.x[i - 1], ty = p.y[i + 1] - p.y[i - 1], tl = Math.hypot(tx, ty) || 1, d = (gx * tx + gy * ty) / tl; let mx = gx - d * tx / tl, my = gy - d * ty / tl; const m = 0.42 * h * hold / l; p.x[i] += mx * m; p.y[i] += my * m; }
    for (let q = 0; q < 6; q++) { let px = p.x[0], py = p.y[0]; for (let i = 1; i < n; i++) { const x = p.x[i], y = p.y[i]; p.x[i] = 0.5 * x + 0.25 * (px + p.x[i + 1]); p.y[i] = 0.5 * y + 0.25 * (py + p.y[i + 1]); px = x; py = y; } }
    // (no further from its own straight way than a quarter of its length)
    for (let i = 1; i < n; i++) { const s = i / n, x0 = X(p.a) + (X(p.b) - X(p.a)) * s, y0 = Y(p.a) + (Y(p.b) - Y(p.a)) * s, dx = p.x[i] - x0, dy = p.y[i] - y0, d = Math.hypot(dx, dy), m = 0.26 * p.len; if (d > m) { p.x[i] = x0 + dx * m / d; p.y[i] = y0 + dy * m / d; } }
  }
}
// ---- fewer points, where a line bends and no more often than it must
density(0.02);
let crowd = 0; for (const p of pairs) { let s = 0; for (let i = 1; i < p.x.length - 1; i++) s += at(p.x[i], p.y[i]); p.crowd = s / Math.max(1, p.x.length - 2); crowd = Math.max(crowd, p.crowd); }
const count = [], pts = [], ends = [], of = [], thick = []; let pieces = 0;
let top = 0; for (let i = 0; i < G * G; i++) top = Math.max(top, D[i]);   // (thick: how many lines run where a piece runs, 0 to 1 by its root: a set thins the light of each by it, so that a stream of a hundred is bright, not white)
// (first in the file what carries the shape: the lines in the thick of a stream and the short ones; a set that draws fewer stops there)
pairs.sort((a, b) => (b.crowd / crowd - 0.55 * b.len) - (a.crowd / crowd - 0.55 * a.len) || a.a - b.a || a.b - b.b);
// (they rise over the leaf in an arc, as sets/stack.js has it: a piece never stands further from the curve in space than TOL of the leaf's radius, so the corners lie close where it bends and far
// apart where it runs straight; finer for the long ones, which are seen alone against the dark, than for the low ones in the crowd. Each corner at a 255th of the length: its byte says just where it is)
const LOW = 0.011, TALL = 0.0028, TOP = 0.0012, WHERE = [], Q = 255;
for (const p of pairs) {
  const n = p.x.length - 1, S = [0], rise = 0.010 + 0.30 * p.len * (0.35 + 0.65 * p.len); for (let i = 1; i <= n; i++) S.push(S[i - 1] + Math.hypot(p.x[i] - p.x[i - 1], p.y[i] - p.y[i - 1])); const all = S[n] || 1;
  // (the way itself between the points of the bundling: a smooth curve through them, by its length)
  const px = new Float64Array(Q + 1), py = new Float64Array(Q + 1), pz = new Float64Array(Q + 1); for (let k = 0, i = 0; k <= Q; k++) { const l = all * k / Q; while (i < n - 1 && S[i + 1] < l) i++; const f = Math.max(0, Math.min(1, (l - S[i]) / ((S[i + 1] - S[i]) || 1))), a = Math.max(0, i - 1), d = Math.min(n, i + 2), c = (A, B, C, D) => 0.5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f * f * f), h = k / Q; px[k] = c(p.x[a], p.x[i], p.x[i + 1], p.x[d]); py[k] = c(p.y[a], p.y[i], p.y[i + 1], p.y[d]); pz[k] = rise * 4 * h * (1 - h); }
  // (how sharply it bends, seen over a tenth of its length or a step of the bundling: the root of it says how close the corners must stand)
  const g = 12, W = new Float64Array(Q + 1); let sum = 0; for (let k = 0; k < Q; k++) { const m = Math.max(g, Math.min(Q - g, k)), dx = px[m + g] - px[m - g], dy = py[m + g] - py[m - g], dz = pz[m + g] - pz[m - g], v = Math.hypot(dx, dy, dz) / (2 * g), ax = (px[m + g] - 2 * px[m] + px[m - g]) / (g * g), ay = (py[m + g] - 2 * py[m] + py[m - g]) / (g * g), az = (pz[m + g] - 2 * pz[m] + pz[m - g]) / (g * g), t = (ax * dx + ay * dy + az * dz) / Math.max(1e-12, dx * dx + dy * dy + dz * dz), b = Math.hypot(ax - t * dx, ay - t * dy, az - t * dz) / Math.max(1e-12, v * v); W[k] = Math.sqrt(b) * v; sum += W[k]; }
  const up = (a, b) => { const x = Math.max(0, Math.min(1, (rise - a) / (b - a))); return x * x * (3 - 2 * x); }, x = up(0.05, 0.14), y = up(0.14, 0.26), tol = (LOW + (TALL - LOW) * x) * (1 - y) + TOP * y, even = 0.2 * sum / Q, need = Math.max(1, Math.min(30, Math.ceil(1.2 * sum / Math.sqrt(8 * tol)))), keep = [0]; { let c = 0; for (let k = 0; k < Q; k++) { c += W[k] + even; if (keep.length < need && c >= 1.2 * sum * keep.length / need && k + 1 < Q) keep.push(k + 1); } } keep.push(Q);
  ends.push(p.a, p.b); of.push(p.of); count.push(keep.length - 2); for (let q = 1; q < keep.length - 1; q++) { pts.push(Math.round(32000 * px[keep[q]]), Math.round(32000 * py[keep[q]])); WHERE.push(keep[q]); } pieces += keep.length - 1;
  for (let q = 0; q + 1 < keep.length; q++) { let s = 0; for (let i = keep[q]; i <= keep[q + 1]; i++) s += at(px[i], py[i]); thick.push(Math.round(255 * Math.sqrt(s / (keep[q + 1] - keep[q] + 1) / top))); }
}
if (process.env.STACK_COUNT) fs.writeFileSync(process.env.STACK_COUNT, JSON.stringify([of, count]));
let L = 0; for (const p of pairs) for (let i = 0; i + 1 < p.x.length; i++) L += Math.hypot(p.x[i + 1] - p.x[i], p.y[i + 1] - p.y[i]);
console.log(`${pairs.length} links (${of.filter(o => o === 0).length} in both, ${of.filter(o => o === 1).length} in muscle only, ${of.filter(o => o === 2).length} in the heart only), ${pieces} pieces, ${L.toFixed(0)} leaf radii long`);

// ================================================================ the pictures on a leaf ==
// Two small pictures all leaves share (a gene stands at the same place in each): ground, the light its genes throw on it (square-root colours) and, in alpha, how
// high the ground lies there; veins, where the lines of one kind of evidence run: r proteins that bind (those both leaves have), g switched on together (the heart's atrium), b the same symptoms
const S = 512, lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)), hex = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), HUE = new Map(); M.sites.forEach(s => s.genes.forEach((g, i) => HUE.set(g, s.group[i])));
const hueOf = i => { if (HUE.has(i)) return hex(M.groups[HUE.get(i)].col); const q = M.genes[i].seed; return q ? hex(M.groups[31 - Math.clz32(q & -q)].col) : hex('#8d8073'); }, px = v => (0.5 + 0.5 * v / 1.04) * S - 0.5;   // (the picture's edge stands 1.04 leaf radii out)
const dm = i => M.deg(i, M.L_MUSCLE), ground = new Uint8Array(4 * S * S), veins = new Uint8Array(4 * S * S), G3 = new Float32Array(3 * S * S), blob = (i, sg, w, c) => { const x = px(X(i)), y = px(Y(i)), s = sg * S / 2.08, r = Math.ceil(3 * s); for (let b = Math.max(0, Math.floor(y - r)); b <= Math.min(S - 1, y + r); b++) for (let a = Math.max(0, Math.floor(x - r)); a <= Math.min(S - 1, x + r); a++) { const e = w * Math.exp(-((a - x) ** 2 + (b - y) ** 2) / (2 * s * s)), k = 3 * (b * S + a); G3[k] += c[0] * e; G3[k + 1] += c[1] * e; G3[k + 2] += c[2] * e; } };
for (let i = 0; i < N; i++) { const d = Math.sqrt(1 + dm(i)), c = hueOf(i); blob(i, 0.0105, 0.34 + 0.10 * Math.min(5, d), c); blob(i, 0.036, 0.050 + 0.022 * Math.min(6, d), c); }
// the ground: low hills under what has many partners, a lip that rises to the edge
const hill = new Float32Array(S * S); { const c = 2.08 / S, sg = 0.075; for (let i = 0; i < N; i++) { const w = Math.sqrt(dm(i)), x = px(X(i)), y = px(Y(i)), s = sg / c, r = Math.ceil(3 * s); if (!w) continue; for (let b = Math.max(0, Math.floor(y - r)); b <= Math.min(S - 1, y + r); b++) for (let a = Math.max(0, Math.floor(x - r)); a <= Math.min(S - 1, x + r); a++) hill[b * S + a] += w * Math.exp(-((a - x) ** 2 + (b - y) ** 2) / (2 * s * s)); }
  let top = 0; for (const v of hill) top = Math.max(top, v); for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const x = ((a + 0.5) / S * 2 - 1) * 1.04, y = ((b + 0.5) / S * 2 - 1) * 1.04, r = Math.hypot(x, y), e = Math.max(0, 1 - r * r); hill[b * S + a] = Math.min(1, 0.92 * Math.pow(hill[b * S + a] / top, 0.8) * Math.min(1, 3.2 * e) + 0.35 * Math.pow(Math.min(1, r), 8)); } }
const V3 = [new Float32Array(S * S), new Float32Array(S * S), new Float32Array(S * S)], line = (F, xs, ys, w) => { for (let q = 0; q + 1 < xs.length; q++) { const x0 = px(xs[q]), y0 = px(ys[q]), x1 = px(xs[q + 1]), y1 = px(ys[q + 1]), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)); for (let i = 0; i < n; i++) { const u = x0 + (x1 - x0) * i / n, v = y0 + (y1 - y0) * i / n, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, k = b * S + a, e = w * Math.hypot(x1 - x0, y1 - y0) / n; if (a < 0 || b < 0 || a > S - 2 || b > S - 2) continue; F[k] += e * (1 - f) * (1 - g); F[k + 1] += e * f * (1 - g); F[k + S] += e * (1 - f) * g; F[k + S + 1] += e * f * g; } } };
for (const p of pairs) if (p.of === 0) line(V3[0], p.x, p.y, 1); [['coex_HRA', 1], ['HP', 2]].forEach(([k, c]) => { const P = M.links(M.layers.findIndex(l => l.key === k)); for (let e = 0; e < P.length; e += 2) line(V3[c], [X(P[e]), X(P[e + 1])], [Y(P[e]), Y(P[e + 1])], 1); });
for (let k = 0; k < S * S; k++) { for (let c = 0; c < 3; c++) { ground[4 * k + c] = Math.round(255 * Math.sqrt(Math.min(1, G3[3 * k + c] * 0.80))); veins[4 * k + c] = Math.round(255 * (1 - Math.exp(-V3[c][k] * [0.16, 0.5, 0.42][c]))); } ground[4 * k + 3] = Math.round(255 * hill[k]); veins[4 * k + 3] = 255; }

// ================================================================ the fibres ==
// As a muscle each gene's thread swells to a fibre and they press each other to their places: the genes' places evened out (each pushed off by its neighbours until all
// have the same room), then drawn a little towards the middle of one of 34 bundles, as fibres lie in theirs. pack: x, y (thousandths of the leaf's radius) in the order of
// the genes; bund: its bundle; core: a bundle's middle
const PX = Float64Array.from({ length: N }, (e, i) => X(i)), PY = Float64Array.from({ length: N }, (e, i) => Y(i)), room = Math.sqrt(2 * Math.PI / (Math.sqrt(3) * N)); for (let it = 0; it < 900; it++) { const c = room, q = new Map(), at = (a, b) => (a + 60) * 200 + b + 60; for (let i = 0; i < N; i++) { const k = at(Math.floor(PX[i] / c), Math.floor(PY[i] / c)); if (!q.has(k)) q.set(k, []); q.get(k).push(i); }
  for (let i = 0; i < N; i++) { const a = Math.floor(PX[i] / c), b = Math.floor(PY[i] / c); for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) for (const j of q.get(at(u, v)) || []) if (j > i) { let dx = PX[i] - PX[j], dy = PY[i] - PY[j], d = Math.hypot(dx, dy) || 1e-6; if (d < room) { const m = 0.32 * (room - d) / d; PX[i] += dx * m; PY[i] += dy * m; PX[j] -= dx * m; PY[j] -= dy * m; } } }
  for (let i = 0; i < N; i++) { const r = Math.hypot(PX[i], PY[i]), m = 1 - room / 2; if (r > m) { PX[i] *= m / r; PY[i] *= m / r; } } }
const NB = 34, CX = [], CY = [], BU = new Uint8Array(N); for (let j = 0; j < NB; j++) { const r = Math.sqrt((j + 0.5) / NB), a = j * 2.39996; CX.push(r * Math.cos(a)); CY.push(r * Math.sin(a)); }
for (let it = 0; it < 30; it++) { const n = new Float64Array(NB), sx = new Float64Array(NB), sy = new Float64Array(NB); for (let i = 0; i < N; i++) { let b = 0, m = 9; for (let j = 0; j < NB; j++) { const d = Math.hypot(PX[i] - CX[j], PY[i] - CY[j]); if (d < m) { m = d; b = j; } } BU[i] = b; n[b]++; sx[b] += PX[i]; sy[b] += PY[i]; } for (let j = 0; j < NB; j++) if (n[j]) { CX[j] = sx[j] / n[j]; CY[j] = sy[j] / n[j]; } }
let far = 0; for (let i = 0; i < N; i++) far += Math.hypot(PX[i] - X(i), PY[i] - Y(i)) / N; console.log(`fibres: room ${room.toFixed(4)}, moved ${far.toFixed(3)} on the average, ${NB} bundles`);
const pack = new Int16Array(2 * N), core = new Int16Array(2 * NB); for (let i = 0; i < N; i++) { const b = BU[i]; pack[2 * i] = Math.round(32000 * (CX[b] + 0.90 * (PX[i] - CX[b]))); pack[2 * i + 1] = Math.round(32000 * (CY[b] + 0.90 * (PY[i] - CY[b]))); } for (let j = 0; j < NB; j++) { core[2 * j] = Math.round(32000 * CX[j]); core[2 * j + 1] = Math.round(32000 * CY[j]); }

// ================================================================ the walk the camera watches ==
// The same walk as MUSCLE_DATA.steps (its chances, its genes, its start), on three layers only, so that one can follow it: slot 0 skeletal muscle, 1 heart, 2 brain. SEED was looked for: the first
// steps show a line, across, two lines, home, and then a line and home by turns, long enough to see and all in the front of the leaf
const FL = [M.L_MUSCLE, M.L_HEART, M.layers.findIndex(l => l.key === 'ppi_brain')], NW = 1024, G5 = M.genes, mine = i => (G5[i].groups >> M.MUSCLE & 1) === 1, home = M.known[M.MUSCLE], AD = FL.map(l => M.adj(l)), nbs = FL.map((l, s) => Array.from({ length: N }, (e, i) => { const { off, nb } = AD[s], o = []; for (let q = off[i]; q < off[i + 1]; q++) if (mine(nb[q])) o.push(nb[q]); return o; })), start = home.filter(i => nbs.every(b => b[i].length));
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function walk3(seed, n, want) {
  const R = rng(seed), gene = [], slot = [], kind = [], back = () => start[Math.floor(R() * start.length)]; let a = back(), l = want ? 0 : Math.floor(R() * 3), along = false, score = 0;
  for (let k = 0; k <= n; k++) { gene.push(a); slot.push(l); if (k === n) break; let d;
    const go = () => { d = 2; along = false; let b = back(); if (b === a) b = back(); a = b; l = R() < 0.5 ? l : Math.floor(R() * (want ? 2 : 3)); }; if (!along && k && R() < 0.7) go();
    else if (!along && R() < 0.5) { d = 1; const m = (l + 1 + Math.floor(2 * R())) % 3; if (nbs[m][a].length) { l = m; along = true; } else go(); }
    else { along = false; const L = nbs[l][a]; if (L.length) { d = 0; a = L[Math.floor(R() * L.length)]; } else go(); }
    kind.push(d); if (want && k < want.length && d !== want[k]) return null;
    if (want && k < want.length) { const g = gene[k], len = Math.hypot(X(a) - X(g), Y(a) - Y(g)); if (l > 1) return null; if (d === 0 && (len < 0.12 || len > 0.70)) return null; if (X(a) < 0.05 || Y(a) < -0.62) return null; if (d === 2 && len < (k === 4 ? 0.34 : 0.12)) return null; score += d === 1 ? 0 : -Math.abs(len - (k === 4 ? 0.6 : 0.38)); } }
  return { gene, slot, kind, score };
}
let best = null, SEED = 0; { const want = [0, 1, 0, 0, 2, 0, 2, 0, 2]; for (let s = 1; s < 3e6; s++) { const w = walk3(s, want.length, want); if (w && (!best || w.score > best.score)) { best = w; SEED = s; } } } if (!best) throw new Error('no walk like that');
{ // (what comes after the first nine is walked on from there, in the same way)
  const R = walk3(SEED + 7, NW - 9, null); best.gene.length = best.slot.length = 9; best.gene.push(...R.gene); best.slot.push(...R.slot); best.kind.push(...R.kind); }
console.log(`the walk: seed ${SEED}, ` + best.kind.slice(0, 12).map((k, i) => `${G5[best.gene[i]].sym}@${best.slot[i]} ${'-|^'[k]}`).join(' '));

write('stack', { arrays: { ends: Uint16Array.from(ends), of: Uint8Array.from(of), bends: Uint8Array.from(count), way: Int16Array.from(pts), where: Uint8Array.from(WHERE), thick: Uint8Array.from(thick), ground, veins, pack, bund: BU, core, wgene: Uint16Array.from(best.gene), wslot: Uint8Array.from(best.slot), wkind: Uint8Array.from(best.kind.concat(0)) }, meta: { links: pairs.length, pieces, size: S } });
if (process.env.STACK_PICS) { const ppm = (f, a) => fs.writeFileSync(f, Buffer.concat([Buffer.from(`P6 ${S} ${S} 255\n`), Buffer.from(Array.from({ length: S * S }, (e, k) => { const j = (S - 1 - Math.floor(k / S)) * S + k % S; return [a[4 * j], a[4 * j + 1], a[4 * j + 2]]; }).flat())])); ppm(process.env.STACK_PICS + '/ground.ppm', ground); ppm(process.env.STACK_PICS + '/veins.ppm', veins); }
if (process.env.STACK_DUMP) fs.writeFileSync(process.env.STACK_DUMP, JSON.stringify(pairs.map(p => [p.of, [...p.x], [...p.y]])));
