// Makes data/net.bin: the interactome as the story draws it. Every protein and every link is Menche et al. (2015); where they stand is
// models/layout.mjs's ($FUTURE_SRC/layout/layout.json: run that first). What is worked out here, offline:
//   1 the threads: the boughs the map hangs on (each protein on a near, busy partner: stars, tufts and chains), TP53's own fan, and the long
//     links that run together, a few of many; each a soft curve (four points), its light by how much it stands for and how crowded its way is
//   2 the way out from TP53: how many steps each protein lies from it, and the moment each lights (net_reveal), along the threads that are drawn
//   3 the story's own: ten named groups and where their names hang, ATP synthase, a disease gene and a drug's target, a signal that spreads,
//     immunity's genes, three capsules at rest
//   4 TP53 itself, for the first picture: the folded part of its predicted shape (p53, below)
// run: FUTURE_SRC=<downloads> node packages/future/src/models/net.mjs     (about a minute; layout.mjs about as long)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { F, finish, readCIF, pick, molecule, story } from '../../../../tools/forms/models.mjs';
const { write, src } = story(import.meta.url);
import { P, N, E, la, lb, deg, adj, rng, boughs, bundle, at, RARE, DRUG, PLACES } from './layout.mjs';
const L = JSON.parse(fs.readFileSync(src('layout/layout.json'))), X = Float64Array.from(L.X), G = Float64Array.from(L.G), S = P.sym, r = rng(77), T0 = Date.now(), say = (...a) => console.log(`${((Date.now() - T0) / 1000).toFixed(0)} s`, ...a);
const near = i => [...new Set(Array.from(adj.n.subarray(adj.o[i], adj.o[i + 1])))].filter(j => j !== i), pos = i => [X[3 * i], X[3 * i + 1], X[3 * i + 2]], dist = (a, b) => Math.hypot(X[3 * a] - X[3 * b], X[3 * a + 1] - X[3 * b + 1], X[3 * a + 2] - X[3 * b + 2]);
const NB = Array.from({ length: N }, (q, i) => near(i)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, XYZ = [0, 1, 2], median = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const key2 = (a, b) => Math.min(a, b) * N + Math.max(a, b), linkOf = (() => { const m = new Map(); for (let e = 0; e < E; e++) if (la[e] !== lb[e]) m.set(key2(la[e], lb[e]), e); return (a, b) => m.get(key2(a, b)); })();
const steps = from => { const l = new Int16Array(N).fill(-1), q = from.slice(); for (const i of q) l[i] = 0; for (let h = 0; h < q.length; h++) for (const j of NB[q[h]]) if (l[j] < 0) { l[j] = l[q[h]] + 1; q.push(j); } return l; };
const chance = e => ((Math.imul(e + 1, 2654435761) >>> 0) % 65536) / 65536;   // (a link's own chance number: the same wherever the link is drawn)

// =========================================================================== 1: the course of a link ==
// a curve of four points: its two ends and, between them, how far two more lie from the straight way (a cubic Bezier). A link by itself hangs in a
// slight bow, its neighbours alike: silk, not sticks
const len3 = e => dist(la[e], lb[e]), field = m => [Math.sin(6 * m[1] + 1 + 2 * m[2]), Math.sin(6 * m[2] + 2) + .4, Math.sin(6 * m[0] + 4 * m[1])];
function hang(e, k = 1) {
  const a = pos(la[e]), b = pos(lb[e]), d = XYZ.map(c => b[c] - a[c]), l = Math.hypot(...d), f = field(XYZ.map(c => (a[c] + b[c]) / 2)), x = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], q = Math.hypot(...x) || 1, h = chance(e), s = l < .03 ? 0 : k * 1.33 * l * (.03 + .075 * smooth((l - .04) / .3)) * (.45 + 1.1 * h);
  return [...x.map(v => v / q * s * (1.35 - .7 * h)), ...x.map(v => v / q * s * (.65 + .7 * h))];
}
const hang2 = e => { const d = [0, 1].map(c => G[2 * lb[e] + c] - G[2 * la[e] + c]), s = .1 * (chance(e) - .5); return [-d[1] * s, d[0] * s, -d[1] * s, d[0] * s]; };
// and one that runs with others: all the long ones drawn together (bundle, 17 points a link), then the smoothest curve through each
const M = 17, all = []; for (let e = 0; e < E; e++) if (la[e] !== lb[e]) all.push(e);
const Y3 = bundle(X, all, { m: M, from: .17, to: .085, rounds: 7, step: .42, cap: 3 }), Y2 = bundle(G, all, { D: 2, m: M, from: .1, to: .035, rounds: 8, long: .25 }); say(all.length, 'links run together');
function fit(Y, D, k) {
  const o = D * M * k, z = o + D * (M - 1), t = [0]; for (let j = 1; j < M; j++) { let d = 0; for (let c = 0; c < D; c++) d += (Y[o + D * j + c] - Y[o + D * (j - 1) + c]) ** 2; t.push(t[j - 1] + Math.sqrt(d)); } const all = t[M - 1] || 1, out = new Array(2 * D).fill(0);
  let aa = 0, ab = 0, bb = 0; const u = Array(D).fill(0), v = Array(D).fill(0);
  for (let j = 1; j < M - 1; j++) { const s = t[j] / all, q = 1 - s, f = 3 * q * q * s, g = 3 * q * s * s; aa += f * f; ab += f * g; bb += g * g; for (let c = 0; c < D; c++) { const d = Y[o + D * j + c] - (Y[o + c] + (Y[z + c] - Y[o + c]) * s); u[c] += f * d; v[c] += g * d; } }
  const w = aa * bb - ab * ab || 1; for (let c = 0; c < D; c++) { out[c] = (u[c] * bb - v[c] * ab) / w; out[D + c] = (v[c] * aa - u[c] * ab) / w; } return out;
}
const row = new Map(all.map((e, k) => [e, k]));
const river = e => { const l = len3(e), q = .86 * smooth((l - .06) / .22), a = hang(e, .8), b = fit(Y3, 3, row.get(e)), m = .55 * l; for (const o of [0, 3]) { const h = Math.hypot(b[o], b[o + 1], b[o + 2]); if (h > m) for (let c = 0; c < 3; c++) b[o + c] *= m / h; } return a.map((v, i) => mix(v, b[i], q)); }, river2 = e => fit(Y2, 2, row.get(e));
// a point of a curve; how much it turns in all; in how many straight pieces it is drawn (no corner over `turn`)
const point = (a, b, o, s, D = 3) => { const q = 1 - s, f = 3 * q * q * s, g = 3 * q * s * s; return Array.from({ length: D }, (e, c) => a[c] + (b[c] - a[c]) * s + f * o[c] + g * o[D + c]); };
const course = (e, o) => { const a = pos(la[e]), b = pos(lb[e]); return s => point(a, b, o, s); };
function parts(at, turn, most) { let p = at(0), d = null, all = 0; for (let j = 1; j <= 24; j++) { const q = at(j / 24), v = XYZ.map(c => q[c] - p[c]), l = Math.hypot(...v) || 1e-9; for (let c = 0; c < 3; c++) v[c] /= l; if (d) all += Math.acos(clamp(v[0] * d[0] + v[1] * d[1] + v[2] * d[2], -1, 1)); d = v; p = q; } return clamp(Math.ceil(all / turn), 1, most); }

// ================================================================================== which are drawn ==
const tp = at('TP53'), lev = steps([tp]), up = new Int32Array(N).fill(-1);
for (let i = 0; i < N; i++) if (lev[i] > 0) { let b = 1e9; for (const j of NB[i]) if (lev[j] === lev[i] - 1) { const d = dist(i, j) * (1 + .4 * (deg[j] < 4)); if (d < b) { b = d; up[i] = j; } } }
const FAN = 0, BOUGH = 1, WAY = 2, RIVER = 3, T = [], has = new Set(), take = (e, k, w, o, stand = 1) => { has.add(e); const l = len3(e), t = { e, k, w, o, l, stand }; T.push(t); return t; }, busy = d => clamp(Math.log(1 + d) / 6);
for (const i of NB[tp]) take(linkOf(tp, i), FAN, .20 + .22 * busy(deg[i]), hang(linkOf(tp, i), .55));
for (const e of boughs(X)) if (!has.has(e)) take(e, BOUGH, .42 + .42 * busy(Math.min(deg[la[e]], deg[lb[e]]) * 3), hang(e));
say(`${T.length} boughs, ${T.reduce((s, t) => s + t.l, 0).toFixed(0)} long`);
// links that go the same way are one kind (their two ends and their middle in the same coarse cells); of m of a kind the k-th drawn matters m / k^2,
// so that any cut leaves about the root of m of each
{ const kindOf = e => { const k = row.get(e), w = .09 + .05 * Math.min(1, len3(e)), q = j => XYZ.map(c => Math.floor((Y3[3 * (M * k + j) + c] + 2) / w)).join(); return [q(0), q(M - 1)].sort().join('|') + '|' + q(M >> 1); }, kinds = new Map(); for (const e of all) { const id = kindOf(e); if (kinds.has(id)) kinds.get(id).push(e); else kinds.set(id, [e]); }
  const rest = []; let top = 0; for (const list of kinds.values()) { const m = list.length, got = list.filter(e => has.has(e)).length; top = Math.max(top, m); list.sort((a, b) => chance(a) - chance(b)); let i = got; for (const e of list) if (!has.has(e)) { i++; rest.push([m / (i * i) * (1 + .25 * chance(e)), e, m]); } }
  rest.sort((a, b) => b[0] - a[0]); for (const [, e, m] of rest.slice(0, 16000)) take(e, RIVER, .10 + .62 * Math.pow(Math.log(1 + m) / Math.log(1 + top), 1.6), river(e), m); say(`${kinds.size} ways, the busiest of ${top} links`); }

// ==================================================================== 2: the way out from TP53 ==
// a protein lights when the first drawn thread reaches it (0 to 1 of net_reveal): the best known partners first, one and then a dozen, all 448 by
// .345, everything two steps away by .675, three by .925, the loose dust last. Within a step the light runs along the threads that are drawn;
// a protein no such thread reaches in time gets its own way in, from its nearest partner one step closer
const when = new Float32Array(N).fill(-1), FIRST = ['MDM2', 'EP300', 'BRCA1', 'ATM', 'CDKN1A', 'MDM4', 'CREBBP', 'BCL2', 'TP53BP1', 'CHEK2', 'USP7', 'SIRT1', 'HIPK2', 'CDK2'].map(at).filter(i => i >= 0 && lev[i] === 1), D = Array.from({ length: N }, () => []), join = e => { const a = la[e], b = lb[e], l = len3(e); D[a].push([b, l]); D[b].push([a, l]); };
const RIVERS = 1500; { let n = 0; for (const t of T) if (t.k !== RIVER || n++ < RIVERS) join(t.e); }
when[tp] = 0; FIRST.forEach((i, k) => { when[i] = k ? .085 + .105 * Math.pow(k / (FIRST.length - 1), .75) : .06; });
{ const bell = q => { let x = q; for (let i = 0; i < 12; i++) x -= (x * x * (3 - 2 * x) - q) / Math.max(.15, 6 * x * (1 - x)); return clamp(x); }, spread = (list, a, b, key, shape) => { list.sort((p, q) => key[p] - key[q]); list.forEach((i, k) => { when[i] = a + (b - a) * shape((k + .5) / list.length); }); };   // (bell: few, then a flood, then few)
  const key = new Float64Array(N); let ways = 0;
  { const m = []; for (let i = 0; i < N; i++) if (lev[i] === 1) { key[i] = dist(i, tp) + .12 * r(); if (when[i] < 0) m.push(i); } spread(m, .17, .345, key, q => Math.pow(q, .6)); }
  for (const [l, a, b] of [[2, .365, .675], [3, .66, .925], [4, .915, .95], [5, .945, .965], [6, .955, .97], [7, .955, .97], [8, .96, .97], [9, .96, .97]]) {
    const best = new Float64Array(N).fill(1e9), done = new Uint8Array(N), heap = [], list = []; for (let i = 0; i < N; i++) if (lev[i] === l) list.push(i);
    const push = (i, d) => { if (d < best[i]) { best[i] = d; heap.push([d, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } } }, pop = () => { const t = heap[0], z = heap.pop(); if (heap.length) { heap[0] = z; let c = 0; for (;;) { let s = c; for (const k of [2 * c + 1, 2 * c + 2]) if (k < heap.length && heap[k][0] < heap[s][0]) s = k; if (s === c) break; [heap[s], heap[c]] = [heap[c], heap[s]]; c = s; } } return t; };
    const run = () => { while (heap.length) { const [d, i] = pop(); if (done[i] || d > best[i]) continue; done[i] = 1; for (const [j, w] of D[i]) if (lev[j] === l && !done[j]) push(j, d + w + .02); } };
    for (const i of list) for (const [j, w] of D[i]) if (lev[j] >= 0 && lev[j] < l) push(i, 1.1 * (when[j] - a) + w + .05 * r());
    run(); for (const i of list.filter(i => !done[i]).sort((x, y) => dist(x, up[x]) - dist(y, up[y]))) if (!done[i]) { const e = linkOf(i, up[i]); ways++; if (!has.has(e)) take(e, WAY, .2, river(e)); join(e); push(i, 1.1 * (when[up[i]] - a) + dist(i, up[i]) + .05 * r()); run(); }
    for (const i of list) key[i] = best[i]; spread(list, a, b, key, l < 4 ? bell : q => q);
    // (never before the one it hangs on)
    list.sort((p, q) => key[p] - key[q]); for (const i of list) { let t = 1; for (const [j] of D[i]) if (lev[j] >= 0 && lev[j] <= l && when[j] >= 0 && when[j] < t) t = when[j]; when[i] = Math.min(.975, Math.max(when[i], t + .006)); }
  }
  for (let i = 0; i < N; i++) if (when[i] < 0) when[i] = .9 + .07 * r(); say(`${ways} proteins get a way of their own; steps from TP53:`, [0, 1, 2, 3, 4, 5].map(l => lev.filter(x => x === l).length).join(' '), 'the rest', lev.filter(x => x > 5 || x < 0).length); }
// most telling first: TP53's fan, the boughs between proteins with partners of their own, half the long ways; then the tufts, then the rest
const few = e => Math.min(deg[la[e]], deg[lb[e]]), WORTH = t => (t.k === FAN ? 9 : t.k === BOUGH ? (few(t.e) > 2 ? 7 : 5) : t.k === WAY ? 4 : 0); { let n = 0; for (const t of T) { t.rank = WORTH(t); if (t.k === RIVER) t.rank = n < 900 ? 6 : 3 - n / 1e5, n++; } } T.sort((a, b) => b.rank - a.rank || b.w - a.w || a.e - b.e);
const HEAD = 42000, PAGE = 84000;   // straight pieces: a headset's share, a page's
let np = 0, headThreads = 0, headPieces = 0, fanPieces = 0; { let n = 0; for (const t of T) { t.n = parts(course(t.e, t.o), t.k === FAN ? .05 : t.l < .1 ? .26 : t.k === RIVER ? .15 : .18, t.k === FAN ? 14 : t.k === RIVER ? 12 : 9); if (np + t.n > PAGE) break; np += t.n; n++; if (np <= HEAD) { headThreads = n; headPieces = np; } if (t.k === FAN) fanPieces = np; } T.length = n; }
{ const c = [0, 0, 0, 0], q = [0, 0, 0, 0], l = [0, 0, 0, 0]; T.slice(0, headThreads).forEach(t => { c[t.k]++; q[t.k] += t.n; l[t.k] += t.l; }); say(`${T.length} threads in ${np} pieces; a headset ${headThreads} in ${headPieces}: fan, boughs, ways, rivers ${c.join(' ')} threads, ${q.join(' ')} pieces, ${l.map(v => v.toFixed(0)).join(' ')} long`); const on = new Set(); for (const t of T.slice(0, headThreads)) { on.add(la[t.e]); on.add(lb[t.e]); } say(`${on.size} proteins hang on a thread`); }
// how crowded with drawn light each place is: a grid of cells 0.02 wide, smoothed; a place gives each of many threads less, so that no knot burns out
const RG = 1.25, GN = 126, cell = v => clamp(Math.round((v + RG) / (2 * RG) * (GN - 1)), 1, GN - 2), crowd = new Float32Array(GN ** 3), cellOf = p => cell(p[0]) + GN * (cell(p[1]) + GN * cell(p[2]));
for (let i = 0; i < headThreads; i++) { const t = T[i], c = course(t.e, t.o), n = Math.max(2, Math.ceil(t.l / .012)); for (let j = 0; j < n; j++) crowd[cellOf(c((j + .5) / n))] += t.w * t.l / n; }
{ const h = new Float32Array(crowd.length); for (let p = 0; p < 3; p++) for (const s of [1, GN, GN * GN]) { h.set(crowd); for (let i = GN * GN + GN + 1; i < h.length - GN * GN - GN - 1; i++) crowd[i] = .25 * h[i - s] + .5 * h[i] + .25 * h[i + s]; } }
const usual = (() => { const v = []; for (let i = 0; i < N; i += 3) v.push(crowd[cellOf(pos(i))]); return median(v); })(), room = p => 1 / Math.sqrt(1 + .3 * crowd[cellOf(p)] / usual);
// the light of a thread at a point of it: brightest where it leaves a busy protein, falling away along it, the more the longer it is
const shine = (t, p, s) => { const a = t.k === FAN ? .45 : .24 + .86 * busy(deg[t.a]) ** 1.6, b = .24 + .86 * busy(deg[t.b]) ** 1.6, q = 4 * s * (1 - s); return room(p) * mix(a, b, smooth(s)) * (1 - .62 * smooth((t.l - .05) / .4) * q); };
for (const t of T) { const e = t.e, turn = when[la[e]] > when[lb[e]]; t.a = turn ? lb[e] : la[e]; t.b = turn ? la[e] : lb[e]; const o = t.o, o2 = t.k === RIVER || t.k === WAY ? river2(e) : hang2(e); t.o3 = turn ? [...o.slice(3), ...o.slice(0, 3)] : o; t.o2 = turn ? [...o2.slice(2), ...o2.slice(0, 2)] : o2;
  const own = when[t.b] - when[t.a], dur = t.k === FAN ? .05 : .014 + .06 * Math.min(1.2, t.l); t.t1 = when[t.b]; t.t0 = Math.max(when[t.a] + .001, t.t1 - dur, 0); if (own < .004) { t.t0 = when[t.a]; t.t1 = t.t0 + dur; } if (t.a === tp) t.t0 = Math.max(0, t.t1 - .05); }

// ========================================================================== 3: the story's own ==
const name = n => PLACES.find(p => p[0] === n)[1], of = re => S.map((s, i) => (re.test(s) ? i : -1)).filter(i => i >= 0);
const NAMES = ['The spliceosome', 'The ribosome', 'The proteasome', 'The respiratory chain', 'The mitochondrial ribosome', 'Growth-factor signalling', 'DNA repair', 'Chromatin remodelling', 'Mediator', 'Immune signalling'], GROUPS = NAMES.map(n => of(name(n))), groupAt = GROUPS.map(g => { const c = XYZ.map(k => median(g.map(i => X[3 * i + k]))); return [...c, g.map(i => Math.hypot(...pos(i).map((v, k) => v - c[k]))).sort((a, b) => a - b)[Math.floor(.7 * g.length)]]; });
// threads inside a set of proteins: a way through all of them that keeps short (Kruskal), then the shortest links left, at most `most`
function inside(list, most, wide = 9) {
  const own = new Set(list), E2 = []; for (const i of list) for (const j of NB[i]) if (j > i && own.has(j)) E2.push([dist(i, j), i, j]); E2.sort((a, b) => a[0] - b[0]); const root = new Map(list.map(i => [i, i])), find = i => { while (root.get(i) !== i) i = root.get(i); return i; }, out = [], rest = [];
  for (const e of E2) { const a = find(e[1]), b = find(e[2]); if (a !== b) { root.set(a, b); out.push(e); } else rest.push(e); } const step = Math.max(1, rest.length / Math.max(1, most - out.length)); for (let k = 0; k < rest.length && out.length < most; k += step) { const e = rest[Math.floor(k)]; if (e[0] < wide) out.push(e); } return out.map(e => [e[1], e[2]]);
}
const marks = [], mark = (kind, a, b, t, w, bow = 1) => marks.push([kind, a, b, t, w, bow]);   // [kind, from, to, when it comes (0 to 1 of its param), how bright, how bowed]
// (a group's knot, and its far members on a longer thread, fainter)
GROUPS.forEach((g, k) => { const c = groupAt[k]; inside(g, 150).forEach(([a, b]) => { const f = Math.max(...[a, b].map(i => Math.hypot(...pos(i).map((v, q) => v - c[q])))); mark(k, a, b, 0, clamp(1.15 - 1.6 * Math.max(0, f - 1.5 * c[3]), .22, 1)); }); });
// ATP synthase: the proteins that stand together in the map, and the partners about them. The few that stand elsewhere are not lit
const atpAll = of(name('ATP synthase')), ATPAT = XYZ.map(k => +median(atpAll.map(i => X[3 * i + k])).toFixed(3)), off = i => Math.hypot(...pos(i).map((v, k) => v - ATPAT[k]));
const atpIn = atpAll.filter(i => off(i) < .13), atpNb = [...new Set(atpIn.flatMap(i => NB[i]))].filter(i => !atpAll.includes(i) && off(i) < .26);
say('ATP synthase', atpIn.map(i => `${S[i]} ${off(i).toFixed(2)}`).join(', '), '| elsewhere', atpAll.filter(i => !atpIn.includes(i)).map(i => `${S[i]} ${off(i).toFixed(2)}`).join(', '));
{ const a = inside(atpIn, 90); a.forEach(([a, b]) => mark(10, a, b, 0, 1)); let n = 0; for (const j of atpNb) { const i = atpIn.filter(i => NB[i].includes(j)).sort((a, b) => dist(a, j) - dist(b, j))[0]; if (n++ < 90) mark(10, i, j, 0, .4); } say(`${a.length} threads of ATP synthase, ${atpNb.length} neighbours`); }
const rare = at(RARE), drug = at(DRUG), rareNb = NB[rare], drugNb = NB[drug], both = rareNb.filter(j => drugNb.includes(j));
for (const j of rareNb) mark(11, rare, j, .05 + .3 * dist(rare, j), both.includes(j) ? 1 : .5, 1.3); for (const j of drugNb) mark(12, drug, j, .45 + .25 * dist(drug, j), both.includes(j) ? 1 : clamp(.45 - .3 * dist(drug, j), .16, .45), 1.5);
say(`${RARE} ${rareNb.length} partners, ${DRUG} ${drugNb.length}, both ${both.map(j => S[j]).join(' ')}`);
// a signal that spreads: from each of three genes a walk that keeps going back to it (restart 0.25). A protein is as hot as the three
// walks agree on it (the root of their product), less what its number of partners alone would bring it. The three genes and the one
// they point at were looked for in the map (three clues round one gene, facing the reader): not a patient's
const walk = seeds => { let p = new Float64Array(N); const p0 = new Float64Array(N); seeds.forEach(i => { p0[i] = 1 / seeds.length; }); p.set(p0); for (let it = 0; it < 60; it++) { const q = new Float64Array(N); for (let i = 0; i < N; i++) if (p[i] && NB[i].length) { const f = .75 * p[i] / NB[i].length; for (const j of NB[i]) q[j] += f; } for (let i = 0; i < N; i++) q[i] += .25 * p0[i]; p = q; } return p; };
const WALK = new Map(), from1 = s => { let w = WALK.get(s); if (!w) WALK.set(s, w = walk([s])); return w; }, valOf = seeds => { const w = seeds.map(from1); return i => Math.cbrt(w[0][i] * w[1][i] * w[2][i]) / Math.pow(NB[i].length || 1, .6); }, H = (() => {
  const tries = [], front = i => { const [x, y, z] = pos(i); return z > .4 && Math.abs(x) < .4 && y > -.12 && y < .5; };
  for (let c = 0; c < N; c++) if (NB[c].length > 7 && NB[c].length < 34 && lev[c] > 0 && front(c) && c !== rare) {
    // the seeds: two steps from it, by partners that few others share, on three sides
    const cand = new Map(); for (const m of NB[c]) if (NB[m].length < 90) for (const s of NB[m]) if (s !== c && !NB[c].includes(s) && NB[s].length > 13 && NB[s].length < 48) { const p = pos(s), d = dist(s, c); if (p[2] > .15 && d > .24 && d < .66 && p[1] > -.5) { const q = cand.get(s) || { s, k: 0, via: 0 }; q.k += 1 / NB[m].length; q.via++; cand.set(s, q); } }
    const list = [...cand.values()].sort((a, b) => b.k / Math.sqrt(NB[b.s].length) - a.k / Math.sqrt(NB[a.s].length)).slice(0, 14), C = pos(c); let best = null;
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) for (let d = b + 1; d < list.length; d++) { const tr = [list[a], list[b], list[d]], ang = tr.map(q => { const p = pos(q.s); return Math.atan2(p[1] - C[1], p[0] - C[0]); }).sort((u, v) => u - v), gap = Math.max(ang[1] - ang[0], ang[2] - ang[1], ang[0] + 2 * Math.PI - ang[2]), apart = Math.min(dist(tr[0].s, tr[1].s), dist(tr[0].s, tr[2].s), dist(tr[1].s, tr[2].s)); if (gap > 4 || apart < .24) continue; const v = tr.reduce((s, q) => s + q.k / Math.sqrt(NB[q.s].length) * 20, 0) - .3 * gap + 2 * apart; if (!best || v > best.v) best = { v, c, seeds: tr.map(q => q.s) }; }
    if (best) tries.push(best);
  }
  tries.sort((a, b) => b.v - a.v); let top = null;
  for (const q of tries.slice(0, 160)) { q.val = valOf(q.seeds); let n = 1; for (let i = 0; i < N; i++) if (NB[i].length && !q.seeds.includes(i) && q.val(i) > q.val(q.c)) n++; q.rank = n; const w = Math.min(n, 12) * 3 - q.v; if (!top || w < top.w) { top = q; top.w = w; } }
  say(`the signal: ${tries.length} looked at; from ${top.seeds.map(i => S[i])} the gene ${S[top.c]} (${NB[top.c].length} partners) comes ${top.rank} of ${N}; at ${pos(top.c).map(v => v.toFixed(2))}, they at ${top.seeds.map(i => pos(i).map(v => v.toFixed(2)))}`); return top;
})();
// when the signal reaches a protein (steps, and a little by the length of the way) and how hot it stays there: only the best of the ranking keep a light
const heat = new Float32Array(N).fill(-1), hot = new Float32Array(N), RANK = Array.from({ length: N }, (q, i) => i).filter(i => NB[i].length && !H.seeds.includes(i)).sort((a, b) => H.val(b) - H.val(a)), runners = RANK.filter(i => i !== H.c).slice(0, 5); { const from = steps(H.seeds), way = new Float32Array(N), place = new Map(RANK.slice(0, 400).map((i, k) => [i, k])); for (const l of [0, 1, 2]) for (let i = 0; i < N; i++) if (from[i] === l) { if (l) way[i] = Math.min(...NB[i].filter(j => from[j] === l - 1).map(j => way[j] + dist(i, j))); const k = place.has(i) ? place.get(i) : 999; heat[i] = l === 0 ? .02 : .14 + .28 * (l - 1) + .3 * Math.min(1, way[i]); hot[i] = l === 0 ? 1 : k < 24 ? .85 - .4 * k / 24 : k < 400 ? .3 * (1 - k / 400) : .02; }
  const best = new Map(); for (let i = 0; i < N; i++) if (from[i] === 2) best.set(i, H.val(i)); const cut = [...best.values()].sort((a, b) => b - a)[Math.min(700, best.size - 1)]; for (const [i, v] of best) if (v < cut) heat[i] = -1;
  heat[H.c] = .82; hot[H.c] = 1;
  const L1 = []; for (const s of H.seeds) for (const j of NB[s]) L1.push([s, j]); const L2 = []; for (let i = 0; i < N; i++) if (from[i] === 2 && heat[i] >= 0 && i !== H.c) { const j = NB[i].filter(j => from[j] === 1).sort((a, b) => way[a] + dist(a, i) - way[b] - dist(b, i))[0]; L2.push([j, i]); } L2.sort((a, b) => hot[b[1]] - hot[a[1]]);
  for (const [a, b] of L1) mark(13, a, b, heat[b], .4 + .6 * hot[b]); for (const [a, b] of L2.slice(0, 460)) mark(13, a, b, heat[b], .25 + .75 * hot[b]); for (const j of NB[H.c]) if (from[j] === 1) mark(13, j, H.c, .82, 1); say(`${L1.length + Math.min(460, L2.length)} links of the signal; next in the ranking ${runners.map(i => S[i]).join(' ')}`); }
// immunity (Guthrie et al. 2023, file S4): the genes with a clinical group and a molecular cluster, in the order of sets/data.js; a gene the
// network does not hold is drawn all the same (places N and on)
const LOOM = JSON.parse(fs.readFileSync(src('loom/loom.json'))).genes, CL = ['c23', 'c7', 'c6', 'c5', 'c20', 'c15', 'c4', 'c12', 'c13', 'c10', 'c8', 'c14', 'c17', 'c16', 'c11', 'c19', 'c9', 'c18', 'c3'], NOW = { STAT5b: 'STAT5B', SKIV2L: 'SKIC2', TTC37: 'SKIC3', TMEM173: 'STING1' };
const LEFT = ['Autoinflammatory', 'Combined', 'Immunodeficiencies affecting', 'Phenocopies', 'Diseases of immune', 'Predominantly', 'Congenital defects of phag', 'Defects in intrinsic', 'Complement'];
const iei = LOOM.map(g => { const s = NOW[g.symbol] || g.symbol; return { s, i: at(s), c: CL.indexOf(g.cluster), l: LEFT.findIndex(x => g.iuis.startsWith(x)) }; }).sort((a, b) => a.c - b.c || a.l - b.l || (a.s < b.s ? -1 : 1)), lost = iei.filter(g => g.i < 0); lost.forEach((g, k) => { g.i = N + k; });
if (iei.some(g => g.c < 0 || g.l < 0)) throw new Error('a gene of immunity without its cluster or group'); say(`immunity: ${iei.length} genes, ${iei.length - lost.length} in the network, not ${lost.map(g => g.s).join(' ')}`);
// where each cluster gathers: from the middle of its genes in the map, pushed apart (as the story's camera sees them too) and outwards
const VIEW = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; const R = [Math.cos(az), 0, -Math.sin(az)], U = [-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)], Z = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]; return { R, U, Z }; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], IV = VIEW(-10, 6);
const ieiAt = CL.map((q, c) => { const m = iei.filter(g => g.c === c && g.i < N).map(g => pos(g.i)); const a = m.length ? XYZ.map(k => m.reduce((s, p) => s + p[k], 0) / m.length) : [.35, -.4, -.1]; const l = Math.hypot(...a) || 1; return a.map(v => v / l * (.25 + .9 * l)); }), rad = CL.map((q, c) => .016 + .029 * Math.sqrt(iei.filter(g => g.c === c).length));
{ const { R, U } = IV; for (let it = 0; it < 900; it++) for (let a = 0; a < 19; a++) { const A = ieiAt[a], l = Math.hypot(A[0] / 1.14, A[1] / .74, A[2] / .8); if (l > .92) for (let k = 0; k < 3; k++) A[k] *= .97; else if (l < .5) for (let k = 0; k < 3; k++) A[k] *= 1.01; for (let b = 0; b < a; b++) { const B = ieiAt[b], d = XYZ.map(k => A[k] - B[k]), x = dot(d, R), y = dot(d, U), q = Math.hypot(x, y) || 1e-6, want = rad[a] + rad[b] + .10; if (q < want) { const f = .12 * (want - q) / q; for (let k = 0; k < 3; k++) { const v = f * (x * R[k] + y * U[k]); A[k] += v; B[k] -= v; } } } } }
// what ties a cluster together: 1 a real link between two of its genes, 2 two of them that share a partner (one way through all that can be joined
// so), 0 a link to a gene of another cluster
const ieiLinks = [], ties = []; for (let a = 0; a < iei.length; a++) for (let b = 0; b < a; b++) if (iei[a].i < N && iei[b].i < N) { const same = iei[a].c === iei[b].c; if (linkOf(iei[a].i, iei[b].i) !== undefined) ieiLinks.push([b, a, same ? 1 : 0]); else if (same) { const s = NB[iei[a].i].filter(j => NB[iei[b].i].includes(j)); if (s.length) ties.push([b, a, Math.min(...s.map(j => deg[j]))]); } }
{ const root = iei.map((g, i) => i), find = i => { while (root[i] !== i) i = root[i]; return i; }; for (const [a, b, t] of ieiLinks) if (t) root[find(a)] = find(b); const deg2 = new Map(); for (const [a, b] of ties.sort((a, b) => a[2] - b[2])) { const x = find(a), y = find(b), few = (deg2.get(a) || 0) < 3 && (deg2.get(b) || 0) < 3; if (x !== y || few) { root[x] = y; ieiLinks.push([a, b, 2]); for (const i of [a, b]) deg2.set(i, (deg2.get(i) || 0) + 1); } } }
// inside its cluster each gene finds its own place: the tied ones near each other, none too near, the busiest inmost, all inside the cluster's round
const girth = g => .0045 + .85e-6 * (g.i < N ? wide[g.i] : 1500), wide = new Uint16Array(N);
// how big each bead is drawn: by its number of partners, and in a crowd small, but for the busiest there, so that a knot stays open (threads show between its beads)
{ const C = .035, key = (x, y, z) => (Math.floor(x / C) + 64) + 128 * ((Math.floor(y / C) + 64) + 128 * (Math.floor(z / C) + 64)), H = new Map(); for (let i = 0; i < N; i++) { const k = key(...pos(i)); if (H.has(k)) H.get(k).push(i); else H.set(k, [i]); }
  for (let i = 0; i < N; i++) { const p = pos(i), d = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const j of H.get(key(p[0] + a * C, p[1] + b * C, p[2] + c * C)) || []) if (j !== i) d.push([dist(i, j), j]); d.sort((a, b) => a[0] - b[0]); const m = d.length > 3 ? (d[0][0] + d[1][0] + d[2][0] + d[3][0]) / 4 : .035, near = d.slice(0, 14), first = near.length ? near.filter(q => deg[q[1]] < deg[i] || (deg[q[1]] === deg[i] && q[1] < i)).length / near.length : 1;
    wide[i] = Math.round(1e6 * Math.min(.00058 * Math.pow(deg[i] + .6, .45) * (.85 + .3 * r()), Math.max(.0009, m * (.095 + .27 * first ** 4) * (.8 + .4 * r())))); } wide[tp] = 12500; }
iei.forEach(g => { const n = iei.filter(h => h.c === g.c).length; let v; do v = XYZ.map(() => 2 * r() - 1); while (Math.hypot(...v) > 1); g.p = ieiAt[g.c].map((x, k) => x + (n === 1 ? 0 : rad[g.c] * v[k])); g.r = girth(g); });
for (let it = 0; it < 300; it++) { for (let a = 0; a < iei.length; a++) for (let b = 0; b < a; b++) if (iei[a].c === iei[b].c) { const A = iei[a].p, B = iei[b].p, d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) || 1e-4, want = iei[a].r + iei[b].r + .026; if (d < want) for (let k = 0; k < 3; k++) { const v = .3 * (want - d) / d * (A[k] - B[k]); A[k] += v; B[k] -= v; } }
  for (const [a, b, same] of ieiLinks) if (same) { const A = iei[a].p, B = iei[b].p, d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) || 1e-4; if (d > .06) for (let k = 0; k < 3; k++) { const v = .03 * (d - .06) / d * (A[k] - B[k]); A[k] -= v; B[k] += v; } }
  for (const g of iei) { const C = ieiAt[g.c], d = Math.hypot(...g.p.map((v, k) => v - C[k])); if (d > rad[g.c]) for (let k = 0; k < 3; k++) g.p[k] += .3 * (rad[g.c] / d - 1) * (g.p[k] - C[k]); } }
say(`${ieiLinks.filter(l => l[2] < 2).length} links among them, ${ieiLinks.filter(l => l[2] === 1).length} inside one cluster, and ${ieiLinks.filter(l => l[2] === 2).length} ties through a shared partner`);
// three capsules at rest beside their clusters: side on to the reader, clear of every gene along the whole length, on the side with most room
// (the map stands back behind the clusters then: sets/net.js, fall. A capsule keeps clear of its beads as well, and none of them stands between it and you)
const CAP = .088, back = (() => { const own = new Set(iei.map(g => g.i)), o = []; for (let i = 0; i < N; i++) if (!own.has(i)) o.push([.86 * X[3 * i] + .09, .86 * X[3 * i + 1], .86 * X[3 * i + 2] - .62]); return o; })();
const DOCK = [4, 1, 17].map((c, i) => { const EYES = [-10, 0].map(a => { const v = VIEW(a, 6); return v.Z.map(z => 3.3 * z); }), { R, U, Z } = IV; let best = null;
  const seg = (g, p, ax) => { const d = g.map((v, q) => v - p[q]), t = clamp(dot(d, ax), -.62 * CAP, .62 * CAP); return Math.hypot(...d.map((v, q) => v - t * ax[q])) - .37 * CAP; };
  const seen = (g, e, r) => { const w = p => { const v = VIEW(-5, 6), z = 3.3 - dot(p, v.Z); return [dot(p, v.R) / z, dot(p, v.U) / z, z]; }, a = w(g), b = w(e); return [Math.hypot(a[0] - b[0], a[1] - b[1]) * b[2] - r, a[2] < b[2]]; };
  for (let k = 0; k < 72; k++) for (const lift of [.35, .55, .75]) { const w = k / 72 * 2 * Math.PI, side = Math.sqrt(1 - lift * lift), out = XYZ.map(q => side * (Math.cos(w) * R[q] + Math.sin(w) * U[q]) + lift * Z[q]), ax = XYZ.map(q => .95 * (-Math.sin(w) * R[q] + Math.cos(w) * U[q]) + .31 * Z[q]);
    for (let l = .3 * rad[c]; l < rad[c] + .34; l += .006) { const p = ieiAt[c].map((v, q) => v + out[q] * l); let m = 9; for (const g of iei) m = Math.min(m, seg(g.p, p, ax) - g.r); if (m < .022) continue;
      // (as you see it: beside its cluster, over none of its genes)
      let hides = 0; const round = []; for (const g of iei) { const [d] = seen(g.p, p, .55 * CAP); if (d < g.r) hides++; if (g.c === c) { const e = g.p.map((v, q) => v - p[q]); round.push(Math.atan2(dot(e, U), dot(e, R))); } } round.sort((a, b) => a - b); const free = Math.max(...round.map((a, i) => (i ? a - round[i - 1] : a + 2 * Math.PI - round[round.length - 1])));
      if (hides || free < 3.5) continue; let grey = 9; for (const g of back) grey = Math.min(grey, seg(g, p, ax)); if (grey < .06) continue;
      let other = 9; for (let b = 0; b < 19; b++) if (b !== c) other = Math.min(other, Math.hypot(...XYZ.map(q => ieiAt[b][q] - p[q])) - rad[b]); const v = -1.2 * l + .5 * Math.min(other, .16) + .25 * Math.min(grey, .2) + .02 * Math.sin(w); if (!best || v > best.v) best = { v, p, ax, out, m, other, grey }; break; } }
  say(`capsule ${i}: ${best.m.toFixed(3)} clear of the nearest gene, ${best.grey.toFixed(2)} of the map behind, ${best.other.toFixed(2)} from the next cluster`); return [...best.p, ...best.ax, ...best.out].map(v => +v.toFixed(4)); });
// where the ten names hang: each beside its own knot on a short hair, in the pictures the story shows them in (a page of 1280 x 720, where they are largest
// beside the map): five of them from 12.6 to 21 s, all ten at the end, while the camera comes round by 30 degrees. A name is a box of 22 pixels, as long as
// its letters, that begins at its point and runs to the right, so the point is to lie over, under or right of its knot. Tried in small random steps, only better ones kept
const nameAt = (() => {
  let sd = 77; const q = () => { sd = Math.imul(sd, 48271) % 2147483647; return (sd & 0xffffff) / 16777216; }, LONG = ['Spliceosome', 'Ribosome', 'Proteasome', 'Respiratory chain', 'Mitochondrial ribosome', 'Growth-factor signalling', 'DNA repair', 'Chromatin remodelling', 'Mediator', 'Immune signalling'].map(n => 18 + 7.1 * n.length), H = 12;
  const cam = (az, el, d, at) => { const v = VIEW(az, el); return p => { const e = p.map((x, k) => x - at[k]), z = d - dot(e, v.Z), f = 1255.5 / z; return [819 + f * dot(e, v.R), 360 - f * dot(e, v.U), f]; }; };
  const few = [0, 1, 2, 4, 8], ten = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], V = [[-12, few], [-4, few], [5, few]].map(([a, l]) => ({ p: cam(a, 8, 3.7, [0, 0, 0]), l })).concat([[11, 3.35], [19, 3.5], [27, 3.65], [35, 3.75], [41, 3.85]].map(([a, d]) => ({ p: cam(a, 10.5, d, [0, .09, 0]), l: ten }))), knots = V.map(v => groupAt.map(g => { const [x, y, f] = v.p(g.slice(0, 3)); return [x, y, f * (Math.min(.12, .8 * g[3]) + .012)]; }));
  const gap = (p, k) => { const [bx, by, r] = p, dx = Math.max(k[0] - bx, 0, bx - k[2]), dy = Math.max(k[1] - by, 0, by - k[3]); return Math.hypot(dx, dy) - r; }, box = (v, p, k) => { const [x, y] = v.p(p); return [x + 8, y - H, x + 9 + LONG[k], y + H]; }, over = (a, b, m) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m);
  let P = [];
  const cost = (k, p, tell) => { let c = 0; V.forEach((v, i) => { if (!v.l.includes(k)) return; const b = box(v, p, k), own = gap(knots[i][k], b), [ax, ay] = v.p(p), [kx, ky, kr] = knots[i][k];
    c += own < 7 ? .5 * (7 - own) : own > 18 ? .10 * (own - 18) : 0; const hair = Math.hypot(ax - kx, ay - ky) - kr; c += .04 * Math.max(0, hair - 20) + .02 * Math.max(0, kx - .3 * kr - ax);   // (close by, never on it, its own end towards the knot)
    c += .3 * (Math.max(0, 540 - b[0]) + Math.max(0, b[2] - 1262) + Math.max(0, 66 - b[1]) + Math.max(0, b[3] - 634));
    for (const o of v.l) if (o !== k) { const far = gap(knots[i][o], b); if (far < 6) c += .6 * (6 - far); else if (far < own + 8) c += .15 * (own + 8 - far); c += .02 * over(b, box(v, P[o], o), 6); const [ox, oy] = v.p(P[o]), [nx, ny] = knots[i][o]; for (const t of [.1, .35, .6, .85]) { const lx = nx + t * (ox - nx), ly = ny + t * (oy - ny); if (lx > b[0] - 3 && lx < b[2] + 3 && ly > b[1] - 3 && ly < b[3] + 3) c += 1.5; const mx = kx + t * (ax - kx), my = ky + t * (ay - ky); if (Math.hypot(mx - nx, my - ny) < .8 * knots[i][o][2]) c += .8; } }
  }); return c + 6 * Math.max(0, Math.abs(p[2] - groupAt[k][2]) - .12); };
  let best = null; for (let go = 0; go < 6; go++) { P = groupAt.map((g, k) => { const a = go * 1.05 + k; return [g[0] + (g[3] + .1) * Math.cos(a), g[1] + (g[3] + .1) * Math.sin(a), g[2]]; });
    for (let it = 0; it < 40000; it++) { const k = it % 10, far = .40 * Math.pow(1 - it / 40000, 1.6) + .006, n = P[k].map(v => v + far * (2 * q() - 1)); if (cost(k, n) < cost(k, P[k])) P[k] = n; }
    const sum = P.reduce((s, p, k) => s + cost(k, p), 0); if (!best || sum < best.sum) best = { sum, P }; } P = best.P;
  say('names (0: clear in every picture): ' + P.map((p, k) => `${NAMES[k]} ${cost(k, p).toFixed(2)}`).join(', ')); return P.map(p => p.map(v => +v.toFixed(3))); })();

// ================================================================================== the file ==
const Q = 32767 / 1.2, s16 = v => Math.max(-32767, Math.min(32767, Math.round(v * Q))), u16 = v => Math.round(65535 * clamp(v)), u8 = v => Math.round(255 * clamp(v));
// threads: the numbers of the two beads, the two middle points as they lie off the straight way (in the room; on the plane), the pieces, when it
// begins and ends to grow, its light, and its light at each joint
function pack(list) {
  const n = list.length, o = { ends: new Uint16Array(2 * n), n: new Uint8Array(n), t: new Uint16Array(2 * n), lit: new Uint8Array(n), off3: new Int16Array(6 * n), off2: new Int16Array(4 * n) }, glow = [];
  list.forEach((q, i) => { o.ends[2 * i] = q.a; o.ends[2 * i + 1] = q.b; o.n[i] = q.n; o.t[2 * i] = u16(q.t0); o.t[2 * i + 1] = u16(q.t1); o.lit[i] = u8(q.w); q.o3.forEach((v, k) => { o.off3[6 * i + k] = s16(v); }); q.o2.forEach((v, k) => { o.off2[4 * i + k] = s16(v); }); const A = pos(q.a), B = pos(q.b); for (let j = 0; j <= q.n; j++) { const u = j / q.n, s = q.k === FAN ? u * (.5 + .5 * u) : u; glow.push(u8(q.shine(point(A, B, q.o3, s), s))); } });   // (the fan's pieces: sets/net.js, way)
  return Object.assign(o, { glow: Uint8Array.from(glow) });
}
for (const t of T) t.shine = (p, s) => shine(t, p, s);
const M2 = marks.sort((a, b) => Math.max(9, a[0]) - Math.max(9, b[0])).map(([kind, a, b, t, w, bow]) => { const e = linkOf(a, b), turn = la[e] !== a, o = hang(e, bow), o2 = hang2(e), q = { kind, a, b, w, t0: Math.max(0, t - .12), t1: t, o3: turn ? [...o.slice(3), ...o.slice(0, 3)] : o, o2: turn ? [...o2.slice(2), ...o2.slice(0, 2)] : o2 }; q.n = parts(s => point(pos(a), pos(b), q.o3, s), .11, 10); const l = dist(a, b); q.shine = (p, s) => (kind < 10 ? .30 + .70 * room(p) : 1) * (1 - .5 * smooth((l - .08) / .4) * 4 * s * (1 - s)); return q; });
const main = pack(T), own = pack(M2), named = (o, h) => Object.fromEntries(Object.entries(o).map(([k, v]) => [h + k, v]));
// ---- the capsule: two halves of gelatine, the cap over the body, its edge a step, a groove where they lock; about the y axis, half its length 1
const capsule = (() => {
  const R = .335, C = .36, prof = [], at = (r, y, ao = 1) => prof.push([r, y, ao]);
  for (let i = 0; i <= 13; i++) { const a = i / 13 * Math.PI / 2; at(R * Math.sin(a), -1 + .32 * (1 - Math.cos(a))); }          // the body's end, a little flatter than a ball
  at(R, -.45); at(R, -.12); at(R, -.03, .7);
  at(R + .004, -.012, .55); at(C - .008, -.012, .8); at(C, .002);                                                              // the cap's rim over it
  at(C, .06); at(C, .27); at(C - .004, .3); at(C - .013, .325, .75); at(C - .013, .345, .75); at(C - .004, .37); at(C, .4); at(C, .6);   // the ring where they lock
  for (let i = 0; i <= 13; i++) { const a = (1 - i / 13) * Math.PI / 2; at(C * Math.sin(a), 1 - .36 * (1 - Math.cos(a))); }
  const m = F.lathe(prof, 40), n = m.pos.length / 3, cap = F.lin('#1f8f6a'), body = F.lin('#efe3c6'); if (!m.col || m.col.length !== 3 * n) m.col = new Float32Array(3 * n); if (!m.rough || m.rough.length !== n) m.rough = new Float32Array(n);
  for (let i = 0; i < n; i++) { const r = Math.hypot(m.pos[3 * i], m.pos[3 * i + 2]), y = m.pos[3 * i + 1], c = y > -.02 && r > R + .006 || y > .1 ? cap : body; for (let k = 0; k < 3; k++) m.col[3 * i + k] = c[k]; m.rough[i] = .34; }
  return finish(m, { reach: 1, rays: 96, thick: 1 });
})();
// ---- TP53 itself, for the first picture: the part of it that folds on its own and holds the DNA (residues 94 to 292 of AlphaFold's model P04637, all
// but fourteen of them above 90 of 100 in how sure it is; the rest is loose and left out). Its surface, soft enough to show each side chain as a swell; its
// middle at 0, as much room in it as a ball of radius 1 has. What `thick` holds here is no thickness but the light its own chain would send
// out through it: each residue's alpha carbon a small lamp, its light less with every nanometre it has to go
const p53 = (() => {
  const all = readCIF(src('dna/alphafold/TP53.cif')), a = pick(all, i => all.seq[i] >= 94 && all.seq[i] <= 292), CA = []; for (let i = 0; i < a.n; i++) if (a.name[i] === 'CA') CA.push([a.x[i], a.y[i], a.z[i]]);
  const kind = { ASP: 1, GLU: 1, LYS: 2, ARG: 2, HIS: 2, SER: 3, THR: 3, ASN: 3, GLN: 3, TYR: 3, CYS: 3, GLY: 3 }, TONE = ['#d9822f', '#c25e24', '#e6a24a', '#de9340'].map(c => F.lin(c)), m = molecule(a, { cell: .85, blur: 1.8, iso: .42, col: i => TONE[kind[a.res[i]] || 0] });
  // (the largest piece alone: a hollow inside is a surface too)
  { const root = Int32Array.from({ length: m.pos.length / 3 }, (e, i) => i), find = i => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }; for (let i = 0; i < m.idx.length; i += 3) for (const k of [1, 2]) { const x = find(m.idx[i]), y = find(m.idx[i + k]); if (x !== y) root[x] = y; } const size = new Map(); for (let i = 0; i < root.length; i++) size.set(find(i), (size.get(find(i)) || 0) + 1); const most = [...size].sort((x, y) => y[1] - x[1])[0][0]; m.idx = m.idx.filter((v, i) => find(m.idx[i - i % 3]) === most); }
  let vol = 0; const c = [0, 0, 0]; for (let i = 0; i < m.idx.length; i += 3) { const [p, q, s] = [0, 1, 2].map(k => F.at(m.pos, m.idx[i + k])), v = (p[0] * (q[1] * s[2] - q[2] * s[1]) + p[1] * (q[2] * s[0] - q[0] * s[2]) + p[2] * (q[0] * s[1] - q[1] * s[0])) / 6; vol += v; for (const k of XYZ) c[k] += v * (p[k] + q[k] + s[k]) / 4; } for (const k of XYZ) c[k] /= vol;
  const R = Math.cbrt(3 * Math.abs(vol) / 4 / Math.PI), axis = w => { let v = [.3, .8, .5]; for (let q = 0; q < 80; q++) { const u = [0, 0, 0]; for (const p of CA) { let d = p.map((x, k) => x - c[k]); if (w) { const t = dot(d, w); d = d.map((x, k) => x - t * w[k]); } const t = dot(d, v); for (const k of XYZ) u[k] += d[k] * t; } const l = Math.hypot(...u); v = u.map(x => x / l); } return v; }, y = axis(), x = axis(y), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const lean = .42, stand = p => { const d = p.map((v, k) => v - c[k]), u = dot(d, x), v = dot(d, y), w = dot(d, z), cs = Math.cos(lean), sn = Math.sin(lean); return [cs * u + sn * v, -sn * u + cs * v, w].map(q => q / R); }, o = F.moved(m, stand), lamps = CA.map(stand);
  const out = finish(o, { tris: 7600, reach: .8, rays: 96 }), n = out.pos.length / 3, g = new Float32Array(n), per = R / 10;   // (per: nanometres a unit)
  for (let i = 0; i < n; i++) { const p = F.at(out.pos, i), q = F.at(out.nrm, i); let s = 0; for (const l of lamps) { const d = p.map((v, k) => v - l[k]), e = Math.hypot(...d); s += Math.exp(-1.15 * e * per) / (e * e + .05) * Math.max(0, .25 + .75 * dot(d, q) / e); } g[i] = s; }
  const S = [...g].sort((p, q) => p - q), lo = S[Math.floor(.02 * n)], hi = S[Math.floor(.985 * n)]; out.thick = Float32Array.from(g, v => clamp((v - lo) / (hi - lo)));
  let far = 0; for (let i = 0; i < n; i++) far = Math.max(far, Math.hypot(...F.at(out.pos, i))); say(`TP53: ${CA.length} residues, ${a.n} atoms, a ball of ${R.toFixed(1)} Angstrom would hold it, its furthest point ${far.toFixed(2)} of that; ${F.tris(m)} to ${F.tris(out)} triangles`); return out;
})();
// stars: the busiest proteins, none near another: each has a small light of its own where its threads meet
const stars = []; for (const i of Array.from({ length: N }, (q, i) => i).sort((a, b) => deg[b] - deg[a])) { if (stars.length >= 26) break; if (stars.every(j => dist(i, j) > .13)) stars.push(i); }
write('net', { meshes: { capsule, p53 }, arrays: { wide, pos: Int16Array.from(X, s16), flat: Int16Array.from(G, s16), com: Uint8Array.from(L.com, c => Math.min(255, c)), when: Uint16Array.from(when, u16), lev: Uint8Array.from(lev, l => (l < 0 ? 255 : l)), heat: Uint8Array.from(heat, h => (h < 0 ? 255 : Math.round(250 * clamp(h)))), hot: Uint8Array.from(hot, u8), ...named(main, 't'), ...named(own, 'm'), mkind: Uint8Array.from(M2, m => m.kind) },
  meta: { q: 1 / Q, headThreads, headPieces, fanPieces, threads: T.length, pieces: np, tp53: tp, rare, drug, both, seeds: H.seeds, cause: H.c, runners, stars, iei: iei.map(g => [g.i, g.c, g.l, g.s, ...g.p.map(v => +v.toFixed(4))]), ieiAt: ieiAt.map(p => p.map(v => +v.toFixed(4))), ieiRad: rad.map(v => +v.toFixed(3)), ieiLinks, dock: DOCK, capsule: CAP, groupAt: groupAt.map(g => g.map(v => +v.toFixed(3))), nameAt, atpAt: ATPAT, atp: atpIn, atpNb } });
// what sets/data.js says by hand (it is read before the file is there) is what came out here
{ const D = createRequire(import.meta.url)('../sets/data.js'), bad = []; if (D.facts.linksDrawn !== headThreads) bad.push(`facts.linksDrawn is ${D.facts.linksDrawn}, not ${headThreads}`); GROUPS.forEach((g, k) => { if (g.join() !== D.mods[k].list.join()) bad.push('the group ' + D.mods[k].name + ' has other genes'); }); const a = ATPAT; if (a.some((v, k) => Math.abs(v - D.join.atp[k]) > .004)) bad.push('join.atp is not ' + a); if (Math.hypot(...pos(rare).map((v, k) => v - D.join.rare[k])) > .004) bad.push('join.rare is not ' + pos(rare)); if (bad.length) { console.log('sets/data.js does not agree:\n  ' + bad.join('\n  ')); process.exitCode = 1; } }
say('written');
