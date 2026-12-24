// The DNA of "All the way in 3", sixth part: the reader, RNA polymerase II (PDB 5FLM, Bernecky and others 2016; a point a
// residue, reduced in dna-shapes.mjs), laid on the gene's own thread. Its proteins are its residues grown together, so its skin
// is knobbly as a protein's is. The thread goes in at one end of its cleft and out at the other; in the middle the two
// strands stand apart, on the one a copy is spelt, which leaves as a thin single strand with its letters on it.
import { LIE, RD, RAT, RDIR, MID, WAY, thread, phase } from './dna-way.mjs';
import { ribbon, letters, rowsOf, CREAM, LETTER, HALF, DEEP } from './dna-carve.mjs';
import { D2R, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';

// (which way you are from it: 25 degrees up as its chapter begins, 16 as the words come to it, 55 to 27 on a page)
const EYE = norm([0, 0.42, 0.91]);
export const HOLD = (() => { const o = norm(mad(EYE, RDIR, -dot(EYE, RDIR))), up = cross(RDIR, o), s = up[1] < 0 ? -1 : 1; return { o, up: mul(up, s), at: (b, u, z) => add(RAT, mad(mad(mul(RDIR, b), mul(up, s), u), o, z)) }; })();   // (along the thread, up on your picture, towards you)
const GAPE = b => { const x = clamp(1 - (b / 2.7) ** 2); return 0.62 + 0.88 * x ** 0.7; };   // (how far each strand stands off the middle where they are parted)
const evened = (P, n) => { let q = P; for (let i = 0; i < n; i++) q = q.map((p, j) => (j && j < q.length - 1 ? mul(add(add(q[j - 1], mul(p, 2)), q[j + 1]), 0.25) : p)); return q; };
// the copy's way: nine letters along the lower strand, then out towards you and back beside the thread, where nothing holds it: there it curls loosely, thins
// out and ends in a point (THIN: how thick it is, of the whole way 0 to 1)
const THIN = u => 1 - 0.88 * smooth(0.42, 1, u);
function copyWay() {
  const P = [[1.75, -0.62, 0.35], [1.1, -0.6, 0.62], [0.3, -0.52, 0.74], [-0.5, -0.5, 0.86], [-1.2, -0.62, 1.1], [-1.9, -1, 1.7], [-2.41, -1.59, 2.63], [-2.67, -2.45, 3.65], [-3.34, -3.12, 4.5], [-4.54, -3.21, 4.93],
    [-5.72, -2.62, 5.01], [-6.92, -2.62, 5.27], [-7.68, -3.63, 5.61], [-8.44, -4.74, 5.7], [-9.63, -5, 5.44], [-10.57, -4.14, 5.18], [-10.57, -2.96, 5.01], [-9.63, -2.27, 5.18], [-8.7, -2.62, 5.61], [-8.62, -3.46, 5.95], [-9.29, -3.8, 6.04], [-9.63, -3.38, 5.95]].map(q => HOLD.at(...q));
  const n = [...Array(12)].reduce(Q => evened(Q.flatMap((p, j) => (j ? [mix3(Q[j - 1], p, 0.5), p] : [p])), 1).filter((_, i, a) => a.length < 400 || i % 2 === 0), P), L = [0]; for (let i = 1; i < n.length; i++) L.push(L[i - 1] + dist(n[i], n[i - 1]));
  const N = Math.round(L[L.length - 1] / 0.5), o = []; let i = 1; for (let k = 0; k <= N; k++) { const x = L[L.length - 1] * k / N; while (i < n.length - 1 && L[i] < x) i++; o.push(mix3(n[i - 1], n[i], clamp((x - L[i - 1]) / (L[i] - L[i - 1])))); } return o;
}
// its chains A to L in five bodies, each a shade of the one teal
const TONE = [lin('#5a8a85'), lin('#6d9a8f'), lin('#4a7679')], OF = { 0: 0, 1: 1, 2: 2, 9: 2, 10: 2, 11: 2, 3: 1, 6: 1, 4: 2, 5: 2, 7: 0, 8: 0 };
export const CORAL = lin('#d98a6a');
const points = (() => { let A = null; return () => { if (A) return A; const { to } = LIE(); A = []; let i = 0; RD.who.forEach(([c, n]) => { for (let k = 0; k < n; k++, i++) A.push({ p: to(mul([RD.p[3 * i], RD.p[3 * i + 1], RD.p[3 * i + 2]], 0.01)), c }); }); return A; }; })();
export function protein(F, tris, sigma, r, iso, cell) {
  const T = [...Array(45)].map((_, k) => thread(WAY.IN + k).p), R = copyWay();
  // the cleft as you look into it: what lies between the thread and your eyes, near the thread, is left out
  const shut = p => { let b = T[0]; for (const t of T) if (dist(t, p) < dist(b, p)) b = t; const d = sub(p, b), z = dot(d, EYE), w = len(mad(d, EYE, -z)), e = 2.7 * smooth(4.2, 1.5, Math.abs(dot(sub(p, RAT), RDIR))); return len(d) < 1.75 || (z > -0.3 && w < Math.max(1.8, e) + 0.35 * Math.max(0, z)) || R.some(q => dist(p, q) < 1.3); };
  const K = points().filter(a => !shut(a.p)), solid = F.atoms(K.map(a => ({ p: a.p, r })), { sigma, iso });
  let m = F.surface(solid, { cell, lip: 4 }); const G = new Map(), key = p => p.map(v => Math.floor(v / 1.5)).join(); for (const a of K) { const k = key(a.p), l = G.get(k); if (l) l.push(a); else G.set(k, [a]); }
  const who = p => { const s = new Map(), c = p.map(v => Math.floor(v / 1.5)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const a of G.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) s.set(a.c, (s.get(a.c) || 0) + Math.exp(-(dist(a.p, p) ** 2) / 0.5)); let a = 0, A = 0, B = 0; for (const [k, v] of s) if (v > A) { B = A; A = v; a = k; } else if (v > B) B = v; return [a, clamp((A - B) / (A + B || 1))]; };
  // (loose crumbs are left out: only skins that hold a good part of it)
  { const n = m.pos.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < m.idx.length; i += 3) { const a = top(m.idx[i]); up[top(m.idx[i + 1])] = a; up[top(m.idx[i + 2])] = top(a); } const c = new Map(); for (let i = 0; i < n; i++) { const t = top(i); c.set(t, (c.get(t) || 0) + 1); } const most = Math.max(...c.values()); m = F.picked(m, m.idx.filter((v, i) => c.get(top(m.idx[i - i % 3])) > 0.05 * most)); }
  for (let i = 0; i < m.pos.length / 3; i++) { const [, e] = who([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]), d = 0.3 * Math.exp(-((e / 0.3) ** 2)); for (let k = 0; k < 3; k++) m.pos[3 * i + k] -= m.nrm[3 * i + k] * d; }
  F.normals(m); const tone = noise3(9);
  return tris.map(n => F.paint(F.decimate(m, n), p => { const [a, e] = who(p); return { col: mul(TONE[OF[a]], (0.92 + 0.16 * (0.5 + 0.5 * fbm(tone, 0.5 * p[0], 0.5 * p[1], 0.5 * p[2], 3))) * mix(0.68, 1, smooth(0, 0.35, e))), rough: 0.8, wet: 0, part: 3, grain: 7, strength: 3 }; }));
}
const gene = s => { const f = thread(s); return { ...f, w: phase(s) }; };
// the thread it holds: the double helix up to where the strands part, and from there on again; between, each strand by itself
// (thin: half its breadth and thickness, as the helix's own near you)
const THREAD = [0.3, 0.15];
export function held(F, per, sides, lv, [half, deep] = [HALF, DEEP]) {
  const H = 7, o = [], S = b => (MID + b / 0.34 * (dot(thread(MID + 5).p, RDIR) > dot(thread(MID - 5).p, RDIR) ? 1 : -1)); void S;
  for (const [a, b] of [[WAY.IN - 1, MID - H], [MID + H, WAY.OUT + 1]]) o.push(...[0, 1].map(i => ribbon(F, gene, i, rowsOf(a, b, per), sides, { half, deep })), ...letters(F, gene, rowsOf(a + 1, b - 1, 1), lv));
  const place = (s, i) => { const f = gene(s), c = Math.cos(f.w + (i ? -1 : 1) * 108.7 * D2R) * 0.9, q = Math.sin(f.w + (i ? -1 : 1) * 108.7 * D2R) * 0.9; return mad(mad(f.p, f.N, c), f.B, q); };
  const up = i => { const m = place(MID - H, i), e = place(MID + H, i), at = p => dot(sub(p, RAT), HOLD.up); return at(m) + at(e); }, high = up(0) > up(1) ? 0 : 1;
  for (const i of [0, 1]) {
    const k = i === high ? 1 : -1, a = place(MID - H, i), a0 = place(MID - H - 0.7, i), b = place(MID + H, i), b0 = place(MID + H + 0.7, i), sg = Math.sign(dot(sub(b, a), RDIR)) || 1, mid = [-1.7, -0.9, 0, 0.9, 1.7].map(x => HOLD.at(sg * x, k * GAPE(x), 0));
    const P = evened([a0, a, ...mid, b, b0].flatMap((p, j, q) => (j ? [mix3(q[j - 1], p, 0.5), p] : [p])), 2);
    o.push(F.paint(F.sweep(P, { sides, rows: Math.max(8, Math.round(9 * per)), section: (u, w) => { const c = Math.cos(w), s = Math.sin(w); return [half * 0.96 * Math.sign(c) * Math.abs(c) ** 0.77, deep * 1.05 * Math.sign(s) * Math.abs(s) ** 0.77]; }, taper: 0, up: HOLD.up }), () => ({ col: CREAM, rough: 0.8, wet: 0, part: 0, grain: 7, strength: 0 })));
  } return o;
}
function tab(F, a, b, t, w, h, col) {   // a single letter: a slab from a to b, w to each side, h thick, its edges broken
  const d = norm(sub(b, a)), c = norm(cross(t, d)), n = cross(d, c), R = [[0, .8], [0.12, 1], [0.8, 1], [1, 0.72]], m = F.loft({ rows: R.map((_, j) => j / 3), sides: 6, at: (u, x) => { const [z, k] = R[Math.round(3 * u)], X = Math.cos(x), Y = Math.sin(x); return mad(mad(mix3(a, b, z), c, w * k * Math.sign(X) * Math.abs(X) ** 0.5), n, h * k * Math.sign(Y) * Math.abs(Y) ** 0.6); }, caps: [0, 1] });
  return F.paint(m, () => ({ col, rough: 0.4, wet: 1, part: 2, grain: 7, strength: 0 }));
}
export function copied(F, sides, rows, tabs) {
  const W = copyWay(), m = F.sweep(W, { sides, rows, section: u => 0.24 * THIN(u), taper: 0.24 }), o = [F.paint(m, () => ({ col: CORAL, rough: 0.5, wet: 1, part: 5, grain: 7, strength: 0 }))]; if (!tabs) return o;
  const L = ['G', 'A', 'C', 'T'].map(k => lin(LETTER[k])), order = [0, 2, 1, 1, 3, 0, 2, 3, 1, 0, 3, 2]; let u = HOLD.up;
  for (let j = 1; j < W.length - 1; j++) { const p = W[j], t = norm(sub(W[j + 1], W[j - 1])), b = dot(sub(p, RAT), RDIR); u = norm(mad(u, t, -dot(u, t))); if (j < 7) { const g = HOLD.at(b, -GAPE(b), 0), q = mix3(p, g, 0.5); o.push(tab(F, mix3(p, q, 0.12), mix3(p, q, 0.95), t, 0.2, 0.13, L[order[j % 12]]), tab(F, mix3(g, q, 0.12), mix3(g, q, 0.95), t, 0.2, 0.13, L[(order[j % 12] + 2) % 4])); continue; } const f = THIN(j / (W.length - 1)); if (f < 0.35) break; const w = 0.7 * Math.sin(0.9 * j) + 0.25 * Math.sin(2.3 * j), d = add(mul(u, Math.cos(w)), mul(cross(t, u), Math.sin(w))); o.push(tab(F, mad(p, d, 0.12 * f), mad(p, d, 0.86 * f), t, 0.2 * f, 0.12 * f, mix3(L[order[j % 12]], CORAL, 0.25))); } return o;
}
export function reader(F) {
  const [fine, mid] = protein(F, [5400, 1250], 0.3, 0.37, 1.3, 0.25);
  const L = [[fine, ...held(F, 2.5, 10, 1, THREAD), ...copied(F, 8, 110, 1)], [mid, ...held(F, 0.7, 4, 2), ...copied(F, 4, 48, 0)], [...protein(F, [420], 0.62, 0.42, 1.7, 0.45), ...held(F, 0.3, 3, 2).filter(m => m.kind[0] === 0), ...copied(F, 3, 24, 0)], protein(F, [90], 0.9, 0.42, 2.6, 0.6)].map(l => F.merge(l));
  L.forEach((m, i) => { F.light(m, { reach: i < 2 ? 3.4 : 5, rays: 44, thick: 3, skin: 0.05 }); }); return L.map(m => F.moved(m, p => sub(p, RAT)));
}
