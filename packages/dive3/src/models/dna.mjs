// The DNA of "All the way in 3": the double helix, the spool it is wound on, the thread and the tangle, and the reader
// (04-cell.md, 5 and 6). A model unit is a nanometre, measured from the story's focus (the first copied letter of the
// albumin gene): x right, y up, z towards you; s counts letters along the gene from there.
// Real shapes: the double helix from PDB 1BNA (Drew and others 1981: backbone and bases, the inner pairs averaged), the
// spool from 1KX5 (Davey and others 2002), the reader from 5FLM (Bernecky and others 2016). The archive's files are CC0;
// what is taken from them stands, reduced, in dna-shapes.mjs (written by node dna.mjs --pdb <folder with the three files>).
// The letters: Ensembl REST release 116, GRCh38, 4:73404047..73404846:1 (the reference genome, nobody's own).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PL } from '../sets/places.js';
import { SHAPES } from './dna-shapes.mjs';
import { TAU, D2R, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, bell, lin, rng, noise3, fbm, smin, smax, quatRot, quatInv, quatBasis, quatNorm, quatAxis, quatMul, onb } from '../../../../tools/forms/math.mjs';

// ---- the letters ---------------------------------------------------------------------------------------------------------
// letter s of the gene's own strand is SEQ[s + 240]; s = 0 is the first copied letter, ALB_EXONS.seq (-40 to +119) lies inside
export const SEQ = 'ACTCTTATGTAAAATTTGATAAGATGTTTTACACAACTTTAATACATTGACAAGGTCTTGTGGAGAAAACAGTTCCAGATGGTAAATATACACAAGGGATTTAGTCAAACAATTTTTTGGCAAGAATATTATGAATTTTGTAATCGGTTGGCAGCCAATGAAATACAAAGATGAGTCTAGTTAATAATCTACAATTATTGGTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCACGTAAGAAATCCATTTTTCTATTGTTCAACTTTTATTCTATTTTCCCAGTAAAATAAAGTTTTAGTAAACTCTGCATCTTTAAAGAATTATTTTGGCATTTATTTCTAAAATGGCATAGTATTTTGTATTTGTGAAGTCTTACAAGGTTATCTTATTAATAAAATTCAAACATCCTAGGTAAAAAAAAAAAAAGGTCAGAATTGTTTAGTGACTGTAATTTTCTTTTGCGCACTAAGGAAAGTGCAAAGTAACTTAGAGTGACTGAAACTTCACAGAATAGGGTTGAAGATTGAATTCATAACTATCCCAAAGACCTATCCATTGCACTATGCTTTATTTAAAAACCACAAAACCTGTGCTGTTGATCTCATAAATAGAACTTGTATTTATATTTATTTTCATTTTAGTCTGTCTTCTTGGTTGCTGTTGATAGACACTAA';
export const SEQ0 = -240, letter = s => SEQ[Math.round(s) - SEQ0], PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

// ---- the way it goes and how it is turned ------------------------------------------------------------------------------------
const RISE = 0.34, TURN = 10.5, W = TAU / TURN, D = PL.dna;
const cyl = (p, w) => { const c = Math.cos(w), s = Math.sin(w); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
// the reader: 5FLM laid on the thread that goes through it, about its place (PL.dna.reader.at). Its two pieces of double helix, the
// one behind it (N 1 to 13) and the one before it (N 27 to 39), lie along the thread; between them the strands part. ROLL: how
// it is turned about the thread, so that you look into its cleft
const RD = SHAPES.reader, RAT = D.reader.at, RDIR = norm(D.reader.dir), ROLL = 318;
const rdPair = n => { const a = RD.N.find(q => q[0] === n), b = RD.T.find(q => q[0] === 40 - n); return mul(add(a.slice(1), b.slice(1)), 0.5); };
const LIE = (() => {
  const u = rdPair(1), v = rdPair(39), ax = norm(sub(v, u)), m = mul(add(u, v), 0.5), [a, b] = onb(ax), [c, d] = onb(RDIR);
  return (roll = ROLL) => { const q = quatMul(quatAxis(RDIR, roll * D2R), quatMul(quatBasis(c, d, RDIR), quatInv(quatBasis(a, b, ax)))), o = sub(RAT, quatRot(q, m)); return { q, p: o, to: p => add(o, quatRot(q, p)) }; };
})();
// the gene's own way: PL.dna.path from the left spool over the bare stretch, round the right one, back over it to the reader and
// straight through that; from its far side (letter OWN) on this file's: down behind everything into the tangle
const FIRST = -262, MID = D.reader.middle, OWN = MID + 26;
const WAY = (() => {
  const E = D.path(OWN), to = [-47, -47, -40], v0 = mul(E.T, 62), v1 = [-8, -72, -20], C = [];
  for (let k = 0; k <= 600; k++) { const t = k / 600, t2 = t * t, t3 = t2 * t; C.push([0, 1, 2].map(i => (2 * t3 - 3 * t2 + 1) * E.p[i] + (t3 - 2 * t2 + t) * v0[i] + (3 * t2 - 2 * t3) * to[i] + (t3 - t2) * v1[i])); }
  const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + dist(C[i], C[i - 1])); const all = L[L.length - 1], n = Math.round(all / RISE), P = []; let i = 1;
  for (let k = 0; k <= n; k++) { const x = all * k / n; while (i < C.length - 1 && L[i] < x) i++; P.push(mix3(C[i - 1], C[i], clamp((x - L[i - 1]) / (L[i] - L[i - 1])))); }
  const T = P.map((p, i) => (i ? norm(sub(P[Math.min(P.length - 1, i + 1)], P[i - 1])) : E.T)), N = [E.N]; for (let i = 1; i < P.length; i++) N.push(norm(mad(N[i - 1], T[i], -dot(N[i - 1], T[i]))));
  return { P, T, N, IN: MID - 22, OUT: MID + 22, END: OWN + P.length - 1 };
})();
const SEND = WAY.END, OPEN = [MID - 7, MID + 7];   // (OPEN: the letters that stand apart in the reader)
export const thread = s => {
  if (s <= OWN) return D.path(s); const { P, T, N } = WAY, n = P.length - 1, x = s - OWN; if (x >= n) { const t = T[n], q = N[n]; return { p: mad(P[n], t, (x - n) * RISE), T: t, N: q, B: cross(t, q) }; }
  const i = Math.floor(x), t = x - i, d = norm(mix3(T[i], T[i + 1], t)), m = mix3(N[i], N[i + 1], t), q = norm(mad(m, d, -dot(m, d))); return { p: mix3(P[i], P[i + 1], t), T: d, N: q, B: cross(d, q) };
};
// the crystal's spool: its axis letter by letter (the right spool's own way, brought back into the crystal's frame) and the
// way each pair's wide groove looks there
const [RIGHT, LEFT] = D.spools, home = (S, p) => quatRot(quatInv(S.q), sub(p, S.at));
const X_ = SHAPES.major, spoolMajor = k => { const i = clamp(k, 0, 146), a = Math.min(145, Math.floor(i)); return norm(mix3(X_[a], X_[a + 1], i - a)); };
// phase: at letter s the wide groove looks along N cos f + B sin f. At the focus the pure helix; from 14 letters out to the
// spools the turn is spread so that it meets the crystal's; on a spool the crystal's own, evened out; past them pure again
const PHASE0 = -2.09;   // (at the focus the wide groove looks at your eyes)
export const phase = (() => {
  const [s0, s1] = [FIRST, SEND], F = new Float64Array(s1 - s0 + 1), put = (s, v) => { F[s - s0] = v; }, get = s => F[s - s0];
  const seen = (S, s) => { const k = S.back ? S.s1 - s : s - S.s0, m = quatRot(S.q, spoolMajor(k)), f = thread(s); return Math.atan2(dot(m, f.B), dot(m, f.N)); };
  const near = (a, b) => a + TAU * Math.round((b - a) / TAU);
  for (let s = D.bare[0]; s <= D.bare[1]; s++) put(s, PHASE0 + W * s);
  for (const [S, sg, from] of [[RIGHT, 1, 50], [LEFT, -1, -120]]) {
    const raw = []; for (let k = 0; k <= 138; k++) { const s = from + sg * k; raw.push(near(seen(S, s), k ? raw[k - 1] + sg * W : PHASE0 + W * from)); }
    const soft = raw.map((v, k) => { let a = 0, b = 0; for (let j = -5; j <= 5; j++) { const q = raw[k + j]; if (q === undefined) continue; const g = Math.exp(-j * j / 8); a += g * (q - sg * W * j); b += g; } return a / b; });
    const off = soft[0] - (PHASE0 + W * from);
    for (let k = 0; k <= Math.abs(from) - 14; k++) { const s = from - sg * k; if (Math.abs(s) >= 14) put(s, get(s) + off * smooth(14, Math.abs(from), Math.abs(s))); }
    for (let k = 0; k <= 138; k++) put(from + sg * k, soft[k]);
    for (let s = from + sg * 139; s >= s0 && s <= s1; s += sg) put(s, get(s - sg) + sg * W);
  }
  return s => { const x = clamp(s, s0, s1), i = Math.min(s1 - 1, Math.floor(x)); return get(i) + (get(i + 1) - get(i)) * (x - i) + (s - x) * W; };
})();

// ---- one pair of letters, out of 1BNA -----------------------------------------------------------------------------------------
// its own frame: x to the wide groove, y from the second strand to the first, z along the gene; the axis at the origin.
// The second strand is the first turned about x by half a turn, so the two run opposite ways by themselves
const BB = SHAPES.back, turned = p => [p[0], -p[1], -p[2]], strandAt = (p, i, f) => cyl(i ? turned(p) : p, f);
const RINGS = { A: ['N9', 'C8', 'N7', 'C5', 'C6', 'N1', 'C2', 'N3', 'C4'], G: ['N9', 'C8', 'N7', 'C5', 'C6', 'N1', 'C2', 'N3', 'C4'], C: ['N1', 'C2', 'N3', 'C4', 'C5', 'C6'], T: ['N1', 'C2', 'N3', 'C4', 'C5', 'C6'] };
const KNOBS = { A: [['C6', 'N6', 0.058]], G: [['C6', 'O6', 0.055], ['C2', 'N2', 0.058]], C: [['C2', 'O2', 0.055], ['C4', 'N4', 0.058]], T: [['C2', 'O2', 0.055], ['C4', 'O4', 0.055], ['C5', 'C7', 0.075]] };
const BONDS = { AT: [['N6', 'O4'], ['N1', 'N3']], GC: [['O6', 'N4'], ['N1', 'N3'], ['N2', 'O2']] };
const LETTER = { A: '#4db899', T: '#e8687f', G: '#f2b04a', C: '#7088f0' };   // (DPAL.let at about four fifths of its chroma)
const CREAM = lin('#f2dca8'), PALE = lin('#fbf0d2'), WARM = lin('#e6bd7c'), AMBER = lin('#c98f4c');

// the plane through points in a ring: middle, [across, normal, across]
function flat(P) { const c = mul(P.reduce(add), 1 / P.length); let n = [0, 0, 0]; P.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(P[(i + 1) % P.length], c))); }); n = norm(n); const u = norm(mad(sub(P[0], c), n, -dot(sub(P[0], c), n))); return { c, ax: [u, n, cross(u, n)] }; }
// a flat outline P let out by `by` (each corner along the line between its two edges)
const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const letOut = (P, by) => { const sg = Math.sign(area(P)); return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], u = norm([p[0] - a[0], p[1] - a[1], 0]), v = norm([b[0] - p[0], b[1] - p[1], 0]), m = norm([u[0] + v[0], u[1] + v[1], 0]), k = sg * by / Math.max(0.5, m[0] * u[0] + m[1] * u[1]); return [p[0] + m[1] * k, p[1] - m[0] * k]; }); };
// A flat slab cut out of its outline, every edge bevelled, every corner taken off, and in each face its rings as shallow trays with
// a rim of their own: flat faces that stay flat in the light. P: the atoms round it (in the plane's own two numbers); rings:
// lists of numbers into P. o { h half thick, out how far past the atoms, bev, cham the corner's cut, steps of the bevel, tray how
// deep, inset, col, dark the tray's }
function slab(F, { c, ax }, P, rings, o) {
  const pos = [], nrm = [], idx = [], col = [], n = P.length, W = (q, z) => mad(mad(mad(c, ax[0], q[0]), ax[2], q[1]), ax[1], z), D3_ = (q, z) => mad(mad(mul(ax[0], q[0]), ax[2], q[1]), ax[1], z);
  const put = (p, d, k) => { pos.push(...p); nrm.push(...norm(d)); col.push(k); return pos.length / 3 - 1; };
  const tri = (a, b, d) => { const at = i => pos.slice(3 * i, 3 * i + 3), N = i => nrm.slice(3 * i, 3 * i + 3), f = cross(sub(at(b), at(a)), sub(at(d), at(a))); if (len(f) < 1e-12) return; idx.push(...(dot(f, add(add(N(a), N(b)), N(d))) < 0 ? [a, d, b] : [a, b, d])); }, quad = (a, b, d, e) => { tri(a, b, d); tri(a, d, e); };
  const edge = i => { const a = P[i], b = P[(i + 1) % n], t = norm([b[0] - a[0], b[1] - a[1], 0]), sg = Math.sign(area(P)); return { t, m: [sg * t[1], -sg * t[0]] }; };
  // the outline at a distance, two points an edge (its corners cut)
  const loop = by => { const Q = letOut(P, by); return Array.from({ length: n }, (_, i) => { const { t } = edge(i), a = Q[i], b = Q[(i + 1) % n], k = o.cham || 0; return [[a[0] + t[0] * k, a[1] + t[1] * k], [b[0] - t[0] * k, b[1] - t[1] * k]]; }); };
  const ring = (by, z, up) => { const L = loop(by); return L.map((e, i) => { const { m } = edge(i); return e.map(q => put(W(q, z), D3_([m[0] * (1 - Math.abs(up)), m[1] * (1 - Math.abs(up))], up), 0)); }); };
  const band = (A, B) => { for (let i = 0; i < n; i++) { quad(A[i][0], A[i][1], B[i][1], B[i][0]); if (o.cham) quad(A[i][1], A[(i + 1) % n][0], B[(i + 1) % n][0], B[i][1]); } };
  const H = o.h, b = o.bev, S = o.steps, mid = [];
  for (const sg of [1, -1]) {
    let last = S ? ring(o.out, sg * (H - b), 0) : ring(o.out, sg * H, 0.3 * sg); mid.push(last);
    for (let k = 1; k <= S; k++) { const w = k / S * Math.PI / 2, r = ring(o.out - b * (1 - Math.cos(w)), sg * (H - b + b * Math.sin(w)), k === S ? sg : sg * 0.5); band(last, r); last = r; }
    if (!S) { const r = loop(o.out).map((e, i) => { const { m } = edge(i); return e.map(q => put(W(q, sg * H), D3_([0.25 * m[0], 0.25 * m[1]], sg), 0)); }); last = r; }
    const N = D3_([0, 0], sg), up = (q, z, k = 0, d = N) => put(W(q, sg * z), d, k);
    if (!o.tray) { const m = up(o.mid || [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n], H); for (let i = 0; i < n; i++) { tri(m, last[i][0], last[i][1]); if (o.cham) tri(m, last[i][1], last[(i + 1) % n][0]); } continue; }
    const I = rings.map(R => { const q = [0, 1].map(k => R.reduce((s, i) => s + P[i][k], 0) / R.length), to = (i, d) => { const v = [P[i][0] - q[0], P[i][1] - q[1]], l = Math.hypot(v[0], v[1]); return [q[0] + v[0] * (1 - d / l), q[1] + v[1] * (1 - d / l)]; };
      const top = new Map(R.map(i => [i, up(to(i, o.inset), H)])), lip = R.map(i => { const v = [q[0] - P[i][0], q[1] - P[i][1]], l = Math.hypot(v[0], v[1]); return up(to(i, o.inset), H, 0.3, D3_([0.75 * v[0] / l, 0.75 * v[1] / l], 0.66 * sg)); }), low = R.map(i => { const v = [q[0] - P[i][0], q[1] - P[i][1]], l = Math.hypot(v[0], v[1]); return up(to(i, o.inset + 0.8 * o.tray), H - o.tray, 0.7, D3_([0.55 * v[0] / l, 0.55 * v[1] / l], 0.83 * sg)); }), floor = R.map(i => up(to(i, o.inset + 0.8 * o.tray), H - o.tray, 1));
      R.forEach((_, i) => { const j = (i + 1) % R.length; quad(lip[i], lip[j], low[j], low[i]); if (i > 1) tri(floor[0], floor[i - 1], floor[i]); }); return { R, top }; });
    const of = i => I.find(r => r.R.some((v, k) => v === i && r.R[(k + 1) % r.R.length] === (i + 1) % n || v === (i + 1) % n && r.R[(k + 1) % r.R.length] === i)) || I[0];
    for (let i = 0; i < n; i++) { const r = of(i), g = of((i + n - 1) % n), a = r.top.get(i), e = r.top.get((i + 1) % n), l0 = last[i][0], p0 = last[(i + n - 1) % n][1]; quad(l0, last[i][1], e, a); if (g === r) tri(p0, l0, a); else { tri(p0, l0, a); tri(p0, a, g.top.get(i)); } }
    if (I.length > 1) { const both = I[0].R.filter(i => I[1].R.includes(i)); quad(I[0].top.get(both[0]), I[0].top.get(both[1]), I[1].top.get(both[1]), I[1].top.get(both[0])); }
  }
  band(mid[0], mid[1]); const m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }); m.tone = col; return m;
}
const LV = [   // the three levels of a letter: slab, side groups, bonds, link (sides, places along it), sugar
  { base: { h: 0.095, out: 0.058, bev: 0.03, cham: 0.026, steps: 2, tray: 0.028, inset: 0.045 }, sugar: { h: 0.075, out: 0.07, bev: 0.034, cham: 0.03, steps: 2, tray: 0.024, inset: 0.05 }, peg: 7, bond: 7, link: [12, 9] },
  { base: { h: 0.095, out: 0.056, bev: 0.034, steps: 1 }, sugar: { h: 0.075, out: 0.066, bev: 0.036, steps: 1 }, peg: 4, bond: 4, link: [8, 6] },
  { base: { h: 0.09, out: 0.05, bev: 0, steps: 0 }, link: [5, 3] },
];
// a round peg with a round end, from a (open, inside another part) to b; r at both
function peg(F, a, b, r0, r1, sides, shut = true, blunt = false) {
  const d = norm(sub(b, a)), [u, v] = onb(d), l = dist(a, b), S = shut ? [[0, r0], [l, r1], ...(blunt ? [[l + 0.018, r1 - 0.018], [l + 0.018, 0]] : [...(sides > 5 ? [[l + 0.5 * r1, 0.87 * r1], [l + 0.87 * r1, 0.5 * r1]] : []), [l + r1, 0]])] : [[0, r0], [l, r1]], m = F.loft({ rows: S.length - 1, sides, at: (t, w) => { const [z, r] = S[Math.round(t * (S.length - 1))]; return mad(mad(mad(a, d, z), u, r * Math.cos(w)), v, r * Math.sin(w)); } });
  return m;
}
// one letter: its slab with a ring or two, its side groups as short pegs, the peg that holds it to the sugar. One even colour
function baseParts(F, L, lv) {
  const A = SHAPES.base[L], P = RINGS[L].map(k => A[k]), f = flat(P), to = p => [dot(sub(p, f.c), f.ax[0]), dot(sub(p, f.c), f.ax[2])], Q = P.map(to), two = P.length > 6, at = l => l.map(k => RINGS[L].indexOf(k)), rings = two ? [at(['C5', 'C6', 'N1', 'C2', 'N3', 'C4']), at(['N9', 'C8', 'N7', 'C5', 'C4'])] : [at(RINGS[L])];
  const V = LV[lv], tint = lin(LETTER[L]), low = mul(tint, 0.86), root = A[two ? 'N9' : 'N1'], o = [], plain = (m, tone) => F.paint(m, (p, n, i) => ({ col: mix3(tint, low, tone ? tone[i] : 0), rough: 0.26, wet: 1, part: 2, grain: 7, strength: 0 }));
  { const m = slab(F, f, Q, rings, { ...V.base, mid: two ? mul(add([...Q[3], 0], [...Q[8], 0]), 0.5).slice(0, 2) : null }); plain(m, m.tone); delete m.tone; o.push(m); }
  if (V.peg) for (const [a, b, r] of KNOBS[L]) { const d = norm(sub(A[b], A[a])); o.push(plain(peg(F, mad(A[a], d, 0.03), mad(A[b], d, -0.055), 0.052, r - 0.002, V.peg, true, true))); }
  const reach = [...Array(21)].map((_, i) => line(i / 5, 0, STEP)).sort((a, b) => dist(a, BB["C1'"]) - dist(b, BB["C1'"]))[0], foot = V.peg ? BB["C1'"] : reach;   // (the coarsest has no sugar yet: its peg reaches the strand itself)
  const g = peg(F, root, foot, 0.055, 0.052, V.peg || 3, false); if (lv === 1) g.from = peg(F, root, reach, 0.055, 0.052, V.peg, false).pos; o.push(F.paint(g, p => ({ col: mix3(tint, WARM, smooth(0.13, 0.05, dist(p, BB["C1'"]))), rough: 0.26, wet: 1, part: 2, grain: 7, strength: 0 }))); return o;
}

// a strand's chain, one skin from letter to letter: a smooth way evened out from the real bonds between one phosphate and the
// next (POST: four posts a letter), a slightly flat section, and at each phosphate a soft swelling to count by. On its inside
// every letter's sugar, a five-sided plate in a warmer tone
const POST = [["P"], ["O5'", "C5'"], ["C4'", "C4'", "C3'"], ["C3'", "O3'", "O3'"]].map(l => mul(l.map(k => BB[k]).reduce(add), 1 / l.length));
const post = (q, i, ph) => { const l = Math.floor(q / 4), s = i ? -l : l, p = strandAt(POST[q - 4 * l], i, ph(s)); p[2] += s * RISE; return p; };   // (q counts posts along the strand's own way)
const bond = (x, i, ph) => { const q = Math.floor(x), t = x - q, P = [q - 1, q, q + 1, q + 2].map(k => post(k, i, ph)), w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3].map(v => v / 6); return P.reduce((o, p, k) => mad(o, p, w[k]), [0, 0, 0]); };   // (a smooth curve that rounds their corners)
const CORE = (() => { const n = 64, o = [0, 0, 0]; for (let k = 0; k < n; k++) { const x = 4 * k / n, p = cyl(bond(x, 0, s => W * s), -W * x / 4); for (let e = 0; e < 3; e++) o[e] += (p[e] - (e === 2 ? RISE * x / 4 : 0)) / n; } return o; })();
const line = (x, i, ph) => { const s = (i ? -x : x) / 4, a = bond(x, i, ph), b = strandAt(CORE, i, ph(s)); b[2] += s * RISE; return mix3(a, b, 0.42); };   // (and carved calmer: nearer an even turn)
const STEP = s => W * s, swell = x => (0.5 + 0.5 * Math.cos(TAU * x / 4)) ** 1.6, WIDE = x => 0.146 + 0.016 * swell(x), DEEP = x => 0.098 + 0.018 * swell(x);
// the ring of a strand's skin at x (posts), w round it: at(x) its middle, home(x) the axis beside it
function skin(at, home, x, w, k = 1) { const p = at(x), d = norm(sub(at(x + 0.05), at(x - 0.05))), o0 = sub(p, home(x)), o = norm(mad(o0, d, -dot(o0, d))), c = cross(d, o); return mad(mad(p, o, DEEP(x) * Math.cos(w) * k), c, WIDE(x) * Math.sin(w) * k); }
// one letter's share of the first strand, in the frame of its pair: from its phosphate up to the next one's. Its two end rings are
// the same ring, a letter on, so copies meet without a seam; how far along each corner stands is kept (uv): helix.js bends
// the far end onto the neighbour's true place
const alongBy = (m, fn) => { const n = m.pos.length / 3; m.uv = new Float32Array(2 * n); for (let i = 0; i < n; i++) m.uv[2 * i] = fn(i); return m; };
const FAT = [1, 1.12, 1.75];   // (further off the strands stay as heavy as the rope was that they open out of)
const linkRing = (at, on, t, w, k = 1) => { const x = 4 * t, e = t < 1e-6 ? -0.007 : t > 1 - 1e-6 ? 0.007 : 0, p = skin(at, on, x, w, k); return e ? mad(p, norm(sub(at(x + 0.05), at(x - 0.05))), e) : p; };   // (its ends a hair further on)
function link(F, lv) {
  const [sides, rows] = LV[lv].link, on = x => [0, 0, x / 4 * RISE], at = x => line(x, 0, STEP), T = Array.from({ length: rows + 3 }, (_, j) => (j - 1) / rows);   // (a ring more at each end for its normals, then cut off; the ends reach a hair, 0.01 nm, into the neighbour: no crack between them)
  const all = F.loft({ rows: T, sides, at: (t, w) => linkRing(at, on, t, w, FAT[lv]) }), m = F.picked(all, all.idx.filter((v, i) => { const f = i - i % 3; return [0, 1, 2].every(k => { const r = Math.floor(all.idx[f + k] / sides); return r > 0 && r < rows + 2; }); }));
  const N = m.pos.length / 3, far = new Float32Array(N); for (let i = 0; i < N; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; let b = 1e9; for (let j = 0; j <= rows; j++) { const e = dist(p, at(4 * j / rows)); if (e < b) { b = e; far[i] = j / rows; } } }
  alongBy(m, i => 0.5 + 0.5 * far[i]); F.paint(m, (p, n, i) => ({ col: mix3(mul(CREAM, 0.97), PALE, swell(4 * far[i])), rough: 0.27, wet: 1, part: 0, grain: 7, strength: 1 }));
  if (lv) return [m];
  return [m, ...[0, 4].map((x, e) => { const n = norm(sub(at(x + 0.05), at(x - 0.05))), R = Array.from({ length: sides }, (_, k) => skin(at, on, x, k / sides * TAU, 0.92)), pos = R.flat(), idx = []; for (let k = 1; k < sides - 1; k++) idx.push(...(e ? [0, k, k + 1] : [0, k + 1, k])); const c = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(R.flatMap(p => norm(mad(mul(norm(sub(p, at(x))), 1), n, e ? 0.35 : -0.35)))) }), f = cross(sub(R[4], R[0]), sub(R[8], R[0])); if (dot(f, n) < 0) for (let i = 0; i < c.idx.length; i += 3) { const t = c.idx[i + 1]; c.idx[i + 1] = c.idx[i + 2]; c.idx[i + 2] = t; } alongBy(c, () => 0.5 + 0.5 * e); return F.paint(c, () => ({ col: mix3(mul(CREAM, 0.97), PALE, swell(x)), rough: 0.27, wet: 1, part: 0, grain: 7, strength: 0 })); })];   // (and a lid at each end, for where a strand really ends)
}
function sugar(F, lv) {
  const P = ["C1'", "C2'", "C3'", "C4'", "O4'"].map(k => BB[k]), f = flat(P), f1 = { c: mad(f.c, norm([f.c[0], f.c[1], 0]), 0.012), ax: f.ax }, m = slab(F, f1, P.map(p => [dot(sub(p, f.c), f.ax[0]), dot(sub(p, f.c), f.ax[2])]), [[0, 1, 2, 3, 4]], LV[lv].sugar), low = mul(WARM, 0.88);
  F.paint(m, (p, n, i) => ({ col: mix3(WARM, low, m.tone[i]), rough: 0.27, wet: 1, part: 0, grain: 7, strength: 0 })); delete m.tone; return m;
}
const other = (F, m) => { const o = F.moved(m, turned); if (o.uv) for (let i = 0; i < o.uv.length; i += 2) o.uv[i] = 1 - o.uv[i]; return o; };   // a thing of the first strand on the second: half a turn about the line to the wide groove
// the bonds from L on the first strand to its partner on the second, two or three: a small pill each, free in the gap
const pills = (F, L, sides) => {
  const a = SHAPES.base[L], b = SHAPES.base[PAIR[L]], ring = k => RINGS[L].includes(k) || k === 'N1' || k === 'N3';
  return BONDS[L === 'A' ? 'AT' : 'GC'].map(([x, y]) => { const p = a[x], q = turned(b[y]), d = norm(sub(q, p)), l = dist(p, q), m = mad(p, d, 0.5 * l + 0.5 * ((ring(x) ? 0.06 : 0.05) - (ring(y) ? 0.06 : 0.05))), r = 0.036, S = sides > 5 ? [[-0.082, 0], [-0.074, 0.6], [-0.05, 1], [0.05, 1], [0.074, 0.6], [0.082, 0]] : [[-0.08, 0], [-0.04, 1], [0.04, 1], [0.08, 0]], [u, v] = onb(d);
    return F.paint(F.loft({ rows: S.length - 1, sides, at: (t, w) => { const [z, k] = S[Math.round(t * (S.length - 1))]; return mad(mad(mad(m, d, z), u, r * k * Math.cos(w)), v, r * k * Math.sin(w)); } }), () => ({ col: mul(PALE, 0.95), rough: 0.3, wet: 1, part: 3, grain: 7, strength: 0 })); });
};
// ---- the double helix: one rung, copied along the thread ---------------------------------------------------------------------
// a rung is one pair of letters with each strand's share; two of them (A with T, G with C), each also turned over, spell the gene
const ridge = d => lerpAt([[0, 1.12], [20, 1.08], [40, 0.94]], d), lerpAt = (T, x) => { let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const [a, b] = [T[i - 1], T[i]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };   // (the rope's own ridges, chromatin.js's G: how far out so many degrees from a strand's middle)
const ROPE = 0.98;   // the thread as a rope: how thick its half is
const stacked = (F, m, k) => F.moved(m, p => { const q = cyl(p, W * k); q[2] += RISE * k; return q; });
function rungParts(F, L, lv) {   // (each part under its own name, for the levels to grow out of each other part by part)
  const q = PAIR[L], c = link(F, lv), o = { up: F.merge(c), a: baseParts(F, L, lv), b: baseParts(F, q, lv).map(m => other(F, m)), sugar: LV[lv].sugar ? sugar(F, lv) : null, pills: LV[lv].bond ? pills(F, L, LV[lv].bond) : [] };
  o.down = other(F, o.up); if (o.sugar) o.sugar2 = other(F, o.sugar); for (const m of [...o.a, ...o.b, o.sugar, o.sugar2, ...o.pills]) if (m) alongBy(m, () => 0.5); return o;
}
const listed = o => [o.up, o.down, o.sugar, o.sugar2, ...o.a, ...o.b, ...o.pills].filter(Boolean);
// where a strand's corners lie on the next coarser level of it: the same place along it and round it (so that no crack opens while
// one grows out of the other), and a letter's foot on that level's strand
function strandLow(m, lv) {
  const [S, R] = LV[lv].link, [s, r] = LV[lv + 1].link, on = x => [0, 0, x / 4 * RISE], at = x => line(x, 0, STEP), ring = (j, n, k, q, f) => linkRing(at, on, j / n, TAU * k / q, FAT[f]), out = new Float64Array(m.pos.length);
  for (let i = 0; i < m.pos.length / 3; i++) {
    const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], t = 2 * m.uv[2 * i] - 1, j = Math.round(t * R); let w = 0, b = 1e9; for (let k = 0; k < S; k++) { const e = dist(p, ring(j, R, k, S, lv)); if (e < b) { b = e; w = k / S; } }
    const a = Math.min(r - 1, Math.floor(t * r)), u = t * r - a, k = Math.floor(w * s), v = w * s - k; out.set(mix3(mix3(ring(a, r, k, s, lv + 1), ring(a, r, k + 1, s, lv + 1), v), mix3(ring(a + 1, r, k, s, lv + 1), ring(a + 1, r, k + 1, s, lv + 1), v), u), 3 * i);
  }
  return out;
}
function rungModel(F, L) {
  const R = [0, 1, 2].map(lv => rungParts(F, L, lv)), inside = () => true, over = P => { const o = new Float64Array(P.length); for (let v = 0; v < P.length; v += 3) o.set(turned([P[v], P[v + 1], P[v + 2]]), v); return o; };
  for (let i = 0; i < 2; i++) {
    const f = R[i], c = R[i + 1]; f.up.from = strandLow(f.up, i); f.down.from = over(f.up.from); f.up.fromN = Float32Array.from(f.up.nrm); f.down.fromN = Float32Array.from(f.down.nrm);
    for (const [k, l] of [['sugar', 'up'], ['sugar2', 'down']]) F.onto(f[k], c[k] || c[l], null, c[k] ? undefined : inside);
    for (const k of ['a', 'b']) { const n = f[k].length - 1, same = c[k].length === n + 1; f[k].forEach((m, j) => (i && j === n ? (k === 'b' && (m.from = over(m.from)), m.fromN = Float32Array.from(m.nrm)) : F.onto(m, c[k][same || !j ? j : j === n ? c[k].length - 1 : 0], null, same || !j || j === n ? undefined : inside))); }
    f.pills.forEach((m, j) => { if (c.pills[j]) F.onto(m, c.pills[j]); else { const n = m.pos.length / 3, o = [0, 1, 2].map(k => { let s = 0; for (let v = 0; v < n; v++) s += m.pos[3 * v + k]; return s / n; }); m.from = Float64Array.from(m.pos, (v, e) => o[e % 3] + 0.05 * (v - o[e % 3])); m.fromN = Float32Array.from(m.nrm); } });
  }
  // the coarsest grows out of the rope that the thread is before it: each strand begins as a broad shell over its own ridge of the rope
  // (RIDGE) and narrows while the rope between the two goes in (chromatin.js, DNA_MOVE); its letters begin on the rope's axis
  const at = x => line(x, 0, STEP);
  for (const m of [R[2].up, R[2].down, ...R[2].a, ...R[2].b]) {
    const strand = m === R[2].up || m === R[2].down, n = m.pos.length / 3; m.from = Float64Array.from(m.pos); m.fromN = Float32Array.from(m.nrm);
    for (let i = 0; i < n; i++) {
      let p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]; if (!strand) { const k = Math.min(1, 0.22 / (Math.hypot(p[0], p[1]) || 1)); m.from[3 * i] *= k; m.from[3 * i + 1] *= k; continue; }
      const low = m === R[2].down; if (low) p = turned(p); const X = 4 * (low ? 1 - 2 * m.uv[2 * i] : 2 * m.uv[2 * i] - 1);
      const c = at(X), d = norm(sub(at(X + 0.05), at(X - 0.05))), o0 = [c[0], c[1], 0], o = norm(mad(o0, d, -dot(o0, d))), g = cross(d, o), e = sub(p, c), cw = dot(e, o) / (DEEP(X) * FAT[2]), sw = clamp(dot(e, g) / (WIDE(X) * FAT[2]), -1, 1), w = Math.atan2(c[1], c[0]) + 37 * D2R * sw, r = ridge(37 * Math.abs(sw)) + (cw > 0 ? 0.03 : -0.2);
      let f = [r * Math.cos(w), r * Math.sin(w), c[2]], N = [Math.cos(w), Math.sin(w), 0]; if (low) { f = turned(f); N = turned(N); } for (let k = 0; k < 3; k++) { m.from[3 * i + k] = f[k]; m.fromN[3 * i + k] = N[k]; }
    }
  }
  const O = R.map(o => { const m = F.merge(listed(o)), near = [...Array(13)].map((_, i) => stacked(F, m, i - 6)); return F.light(m, { bvh: F.bvh(near), reach: 0.9, rays: 160, thick: 0.3, skin: 0.012 }); });
  // shade: strands and letters keep their own colour (a letter's flat face at least .75), and a link's two ends the same
  O.forEach(m => { const n = m.ao.length, link_ = m.uv; for (let i = 0; i < n; i++) { const k = m.kind[4 * i]; m.ao[i] = k === 3 ? Math.max(0.85, m.ao[i]) : k === 2 ? 0.72 + 0.28 * m.ao[i] : 0.5 + 0.5 * m.ao[i]; }
    const at = i => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], N = []; for (let i = 0; i < n; i++) { const u = Math.abs(link_[2 * i] - 0.5) * 2; if (m.kind[4 * i] === 0 && link_[2 * i] !== 0.5 && u > 0.999) N.push(i); }
    for (const i of N) { const sg = link_[2 * i] > 0.5 ? 1 : -1, p = cyl(at(i), -sg * W); p[2] -= sg * RISE; let b = -1, e = 1e9; for (let j = 0; j < n; j++) if (m.kind[4 * j] === 0) { const d = dist(at(j), p); if (d < e) { e = d; b = j; } } const a = (m.ao[i] + m.ao[b]) / 2; m.ao[i] = m.ao[b] = a; m.thick[i] = m.thick[b]; } });
  return { mesh: O };
}
const rungOf = (p, T, x, L) => { const flip = L === 'T' || L === 'C', y = cross(T, x); return { of: L === 'A' || L === 'T' ? 'AT' : 'GC', p, q: flip ? quatBasis(x, mul(y, -1), mul(T, -1)) : quatBasis(x, y, T) }; };   // x: where its wide groove looks
const rungAt = s => { const f = thread(s), w = phase(s); return rungOf(f.p, f.T, add(mul(f.N, Math.cos(w)), mul(f.B, Math.sin(w))), letter(s)); };


// ---- the spool, 1KX5: eight proteins, their tails, 139 letters of the thread wound left-handed round them ------------------------
// in the crystal's own frame, about its middle; its letters are the ones on the spool beside the gene (every copy has the same)
const HIST = { H3: lin('#c3a4e6'), H4: lin('#8fb4ee'), H2A: lin('#e9a9c6'), H2B: lin('#7d6fca') }, ON = 138, S0 = RIGHT.s0;   // (04-cell.md's four, pushed apart: the blue shade brings them together again)
const wound = p => { const f = D.path(p[2] / RISE); return home(RIGHT, mad(mad(f.p, f.N, p[0]), f.B, p[1])); };   // a straight thing's point (z = letters) on the spool
const spoolWay = k => home(RIGHT, D.path(S0 + k).p);
const quiver = noise3(5), mottled = (c, p, k = 1.3) => mul(c, 0.94 + 0.12 * (0.5 + 0.5 * fbm(quiver, p[0] * k, p[1] * k, p[2] * k, 3)));
const AX = norm(D.crystal.axis), [EX, EY] = onb(AX), HUB = (() => { const l = [...Array(91)].map((_, i) => spoolWay(ON * i / 90)); return mul(l.reduce(add), 1 / l.length); })();
// a solid of soft atoms carved smooth: its skin evened out, then fewer triangles, with the smooth normals of the solid itself
const carved = (F, solid, cell, tris, o = {}) => { let m = F.surface(solid, { cell, lip: 4, ...o }); m = F.decimate(m, tris); const field = F.compile(solid); for (let i = 0; i < F.count(m); i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], g = F.gradient(field, p, o.even || 0.2), n = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]; if (dot(g, n) > 0.2) for (let k = 0; k < 3; k++) m.nrm[3 * i + k] = g[k]; } return m; };
const lobes = (F, tris, o = {}) => SHAPES.histones.map((h, i) => {
  const A = []; for (let j = 0; j < h.p.length; j += 4) A.push({ p: h.p.slice(j, j + 3), r: (o.r || 0.29) * h.p[j + 3] + (o.r0 || 0) });
  const m = carved(F, F.atoms(A, { sigma: o.sigma || 0.5, iso: o.iso || 1.6 }), o.cell || 0.16, tris);
  return F.paint(m, p => ({ col: mottled(HIST[h.kind], p), rough: 0.34, wet: 0.35, part: i % 2, grain: 7, strength: 4 }));
});
// the same as one closed skin, for further off: its lobes run into each other, each keeps its tone
const coreSkin = (F, tris, k = 1) => {
  const A = SHAPES.histones.flatMap(h => { const o = []; for (let j = 0; j < h.p.length; j += 4) o.push({ p: h.p.slice(j, j + 3), r: 0.29 * h.p[j + 3], kind: h.kind }); return o; }), g = new Map(), key = p => p.map(v => Math.floor(v / 1.4)).join(); for (const a of A) { const c = key(a.p), l = g.get(c); if (l) l.push(a); else g.set(c, [a]); }
  const m = carved(F, F.atoms(A.map(({ p, r }) => ({ p, r })), { sigma: 0.62, iso: 2.2 }), 0.24, tris, { even: 0.35 });
  return F.paint(m, p => { let o = [0, 0, 0], s = 1e-9; const c = p.map(v => Math.floor(v / 1.4)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const a of g.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) { const w = Math.exp(-(dist(a.p, p) ** 2) / 0.2); s += w; o = mad(o, HIST[a.kind], w); } return { col: mul(mottled(mul(o, 1 / s), p), k), rough: 0.34, wet: 0.35, part: 0, grain: 7, strength: 3 }; });
};
const evened = (P, n) => { let q = P; for (let i = 0; i < n; i++) q = q.map((p, j) => (j && j < q.length - 1 ? mul(add(add(q[j - 1], mul(p, 2)), q[j + 1]), 0.25) : p)); return q; };
// the ten tails: soft, wide where they leave their protein, thin and round at the end, along the crystal's way but never far out
const tails = (F, sides, step) => SHAPES.tails.map(t => {
  const P = []; for (let j = 0; j < t.p.length; j += 3) P.push(t.p.slice(j, j + 3)); const h = SHAPES.histones.filter(h => h.kind === t.kind).map(h => { const c = [0, 0, 0]; for (let j = 0; j < h.p.length; j += 4) for (let k = 0; k < 3; k++) c[k] += h.p[j + k] * 4 / h.p.length; return c; }).sort((a, b) => dist(a, P[0]) - dist(b, P[0]))[0];
  const near = P.map(p => { const d = sub(p, HUB), z = dot(d, AX), r = mad(d, AX, -z), l = len(r) || 1, R = l > 5.6 ? 5.6 + 1.5 * (1 - Math.exp(-(l - 5.6) / 1.5)) : l; return add(HUB, add(mul(r, R / l), mul(AX, z))); });
  near.unshift(mad(near[0], norm(sub(h, near[0])), 0.9)); const Q = evened(evened(near, 6).flatMap((p, j, q) => (j ? [mix3(q[j - 1], p, 0.5), p] : [p])), 5), L = Q.slice(1).reduce((l, p, i) => l + dist(p, Q[i]), 0);
  return F.paint(F.sweep(Q, { sides, rows: Math.max(3, Math.round(L / step)), section: u => 0.2 + 0.3 * (1 - u) ** 2.2, taper: [0, 0.2] }), p => ({ col: mul(mottled(HIST[t.kind], p), 1.06), rough: 0.33, wet: 0.35, part: 0, grain: 7, strength: 3 }));
});
// one strand on the spool, the same skin as the helix's (its swellings at both ends, where it goes over into the rungs)
function woundStrand(F, i, sides) {
  const a = i ? -(S0 + ON - 0.95) : S0 + 0.9, n = ON - 0.85, X = []; for (let s = 0; s < n;) { X.push(s); const e = Math.min(s, n - s); s += e < 6 ? 1 / 3 : e < 9 ? 0.5 : 0.8; } X.push(n);
  const at = x => wound(line(x, i, phase)), on = x => home(RIGHT, D.path((i ? -1 : 1) * x / 4).p), end = s => Math.sqrt(clamp(Math.min(s, n - s) / 0.12));
  const m = F.loft({ rows: X.map(s => s / n), sides, at: (t, w) => { const s = t * n, x = 4 * (a + s), e = Math.min(s, n - s), k = end(s); if (k < 0.01) return at(x); const f = smooth(9, 6, e), q = skin(at, on, x, w, k); if (f >= 1) return q; const c = at(x), d = norm(sub(at(x + 0.05), at(x - 0.05))), o0 = sub(c, on(x)), o = norm(mad(o0, d, -dot(o0, d))), g = cross(d, o); return mix3(mad(mad(c, o, 0.118 * Math.cos(w) * k), g, 0.142 * Math.sin(w) * k), q, f); } });
  return F.paint(m, p => ({ col: mul(mix3(CREAM, PALE, 0.35), 0.97 + 0.06 * quiver(2 * p[0], 2 * p[1], 2 * p[2])), rough: 0.27, wet: 1, part: i, grain: 7, strength: 1 }));
}
function woundLetters(F, full = 0) {   // (full 1: each fills its share of the rope, up to the bottom of its grooves: what the level before shows there)
  // a slab a letter: from its strand to the middle, a dark line between the two of a pair
  const o = []; for (let k = 1; k < ON; k++) for (let i = 0; i < 2; i++) {
    const s = S0 + k, f = phase(s), c = lin(LETTER[i ? PAIR[letter(s)] : letter(s)]), q = (x, y, z) => { const p = cyl(i ? turned([x, y, z]) : [x, y, z], f); p[2] += s * RISE; return wound(p); };
    const V = full ? [[[0, 0], 0.5], [[0, 0.58], 0.3]] : [[[0.08, 0.045], 0.23], [[0.02, 0.66], 0.17]], h = full ? 0.17 : 0.095;
    o.push(boxOf(F, V.flatMap(([[x, y], w]) => [[x - w, y, -h], [x + w, y, -h], [x + w, y, h], [x - w, y, h]].map(v => q(...v))), c));
  } return F.merge(o);
}
// a slab from its eight corners, flat faces, its outer end (inside the strand) left out
function boxOf(F, V, col) {
  const mid = mul(V.reduce(add), 1 / 8), pos = [], nrm = [], idx = [];
  for (const q of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 1, 2, 3]]) {
    let P = q.map(i => V[i]), n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0]))); if (dot(n, sub(mul(add(P[0], P[2]), 0.5), mid)) < 0) { P = [P[0], P[3], P[2], P[1]]; n = mul(n, -1); }
    const o = pos.length / 3; for (const p of P) { pos.push(...p); nrm.push(...norm(mad(n, norm(sub(p, mid)), 0.35))); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3);   // (its faces a little pillowed)
  }
  return F.paint(F.mesh(Float32Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }), () => ({ col, rough: 0.28, wet: 1, part: 2, grain: 7, strength: 0 }));
}

// further off the thread is one solid rope that still has its two strands as ridges, with a wide and a narrow groove between
// them, cut deep: its rows of corners run along the strands. COLS: [angle from the middle of the wide groove (degrees), radius, how
// much of the strands' cream]
const COLS = { 10: [[0, 0.66, 0], [56, 0.7, 0], [84, 0.98, 0.85], [108.7, 1.1, 1], [134, 0.98, 0.85], [180, 0.8, 0]], 6: [[0, 0.8, 0], [66, 0.9, 0.35], [108.7, 1.08, 1], [180, 0.9, 0.15]] };
const ridged_ = n => { const l = COLS[n], o = l.slice(); for (let i = l.length - 1; i >= 0; i--) if (l[i][0] % 180) o.push([360 - l[i][0], l[i][1], l[i][2]]); return o; };
const SHADOW = mix3(lin('#a9794f'), CREAM, 0.16), LETTERS = [0.40, 0.33, 0.33];   // (the letters' own average, seen between the strands)
function woundRope(F, rows, cols, even = false) {   // cols: 10 or 6 corners round it; even: no grooves
  const G = even ? null : ridged_(cols), q = quatInv(RIGHT.q), A = G ? G.map(c => c[0] * D2R) : Array.from({ length: cols }, (_, i) => TAU * i / cols), tone = [], X = [-0.6, 0, ...Array.from({ length: rows - 1 }, (_, i) => ON * (i + 1) / rows), ON, ON + 0.6];
  const m = F.loft({ rows: X.map(x => (x + 0.6) / (ON + 1.2)), sides: A, at: (t, w) => {
    const x = t * (ON + 1.2) - 0.6, s = S0 + x, f = D.path(s), i = A.indexOf(w), end = x < -0.5 || x > ON + 0.5 ? 0 : 1, k = smooth(0, 5, Math.min(x, ON - x)), v = (G ? phase(s) : 0) + w, R = end * (G ? mix(ROPE, G[i][1], k) : ROPE + 0.04); tone.push(G ? mix(0.62, G[i][2], k) : 0.62);
    return mad(home(RIGHT, f.p), quatRot(q, add(mul(f.N, Math.cos(v)), mul(f.B, Math.sin(v)))), R);
  } });
  return F.paint(m, (p, n, i) => ({ col: mix3(G ? mix3(SHADOW, LETTERS, 0.3) : SHADOW, mix3(CREAM, PALE, 0.25), tone[i]), rough: 0.3, wet: 1, part: 0, grain: 7, strength: 1 }));
}
const spoolLit = (F, m) => F.light(m, { reach: 2.6, rays: 128, thick: 2, skin: 0.03 });
// a round body about the spool's own axis from its outline [[radius, height], ..], and the colours on it
const turnedBody = (F, prof, sides) => F.loft({ rows: prof.length - 1, sides, at: (t, w) => { const [R, h] = prof[Math.round((prof.length - 1) * t)]; return mad(mad(mad(HUB, EX, R * Math.cos(w)), EY, R * Math.sin(w)), AX, h); } });
function spoolModel(F) {
  // each part grows out of the same part of the level under it: a protein out of its own lump, a strand and its letters out of the
  // grooved rope, a tail out of its root
  const A = { lobe: lobes(F, 880), tail: tails(F, 7, 0.3), strand: [0, 1].map(i => woundStrand(F, i, 7)), letters: woundLetters(F) };
  const B = { lobe: lobes(F, 150, { sigma: 0.55, iso: 1.9, cell: 0.2 }), tail: tails(F, 4, 1), rope: woundRope(F, 106, 10) }, C = { core: coreSkin(F, 460), rope: woundRope(F, 44, 8, true) };
  const tone = noise3(3), mauve = p => mix3(mix3(HIST.H2A, HIST.H4, smooth(-0.4, 0.4, tone(0.35 * p[0], 0.35 * p[1], 0.35 * p[2]))), HIST.H2B, 0.2);
  const small = woundLetters(F, 1);
  A.lobe.forEach((m, i) => F.onto(m, B.lobe[i])); A.tail.forEach((m, i) => F.onto(m, B.tail[i])); A.strand.forEach(m => F.onto(m, B.rope)); A.letters.from = Float64Array.from(small.pos); A.letters.fromN = Float32Array.from(small.nrm);
  B.lobe.forEach(m => F.onto(m, C.core)); F.onto(B.rope, C.rope); B.tail.forEach(m => { const o = m.pos.slice(0, 3); m.from = Float64Array.from(m.pos, (v, j) => o[j % 3] + 0.05 * (v - o[j % 3])); m.fromN = Float32Array.from(m.nrm); });
  const hubBody = () => F.paint(turnedBody(F, [[0, -2.75], [2.7, -2.45], [3.75, -1.1], [3.75, 1.1], [2.7, 2.45], [0, 2.75]], 9), p => ({ col: mauve(p), rough: 0.34, wet: 0.35, part: 0, grain: 7, strength: 2 }));
  const a = F.merge([...A.lobe, ...A.tail, ...A.strand, A.letters]), l1 = F.merge([...B.lobe, ...B.tail, B.rope]), b = F.merge([C.core, C.rope]), c = F.merge([hubBody(), woundRope(F, 24, 6, true)]);
  // far off one round body: a soft drum of the proteins, and round it the thread's two rounds, raised, a slit between
  const FACE = 3.35, outside = (m, slit = 0.6) => F.paint(m, p => { const q = sub(p, HUB), h = dot(q, AX), R = len(mad(q, AX, -h)), k = smooth(FACE, FACE + 0.7, R); return { col: mul(mix3(mul(mauve(p), 0.5), mul(CREAM, 0.92), k), 1 - slit * Math.exp(-h * h / 0.25) * smooth(4, 4.4, R)), rough: 0.34, wet: 0.35 + 0.65 * k, part: 0, grain: 7, strength: 2 }; });
  const d = outside(turnedBody(F, [[0, -2.8], [3.7, -2.62], [5.25, -1.3], [4.65, 0], [5.25, 1.3], [3.7, 2.62], [0, 2.8]], 12)), e = outside(turnedBody(F, [[0, -2.85], [4.7, -2.0], [4.7, 2.0], [0, 2.85]], 10), 0.1);
  const all = [a, l1, b, c, d, e].map(m => spoolLit(F, m)); for (const m of all) for (let i = 0; i < m.ao.length; i++) m.ao[i] = m.kind[4 * i] === 2 ? 0.55 + 0.45 * m.ao[i] : 0.42 + 0.58 * m.ao[i]; spoolModel.last = F.clone(all[4]); return { mesh: all };
}

// ---- the tangle: beads on a string, crumpled along the way chromosome 4 goes through the nucleus ------------------------------------
// each spool is tried in some 60 places: from the end of the last one the thread bends as little as it can into the next one's
// beginning, 40 to 65 letters on; the best keeps to the chromosome's way, where there is room, inside the nucleus, out of the
// glade round the bare stretch and out of your sight of it. A sketch: no thicker fibre is meant
const REACH = 280, GLADE = 24, KIN = home(RIGHT, D.path(S0).p), KOUT = home(RIGHT, D.path(S0 + ON).p), rq = quatInv(RIGHT.q), TIN = quatRot(rq, D.path(S0).T), TOUT = quatRot(rq, D.path(S0 + ON).T);
const wide = s => { const f = thread(s), w = phase(s); return add(mul(f.N, Math.cos(w)), mul(f.B, Math.sin(w))); }, VIN = quatRot(rq, wide(S0)), VOUT = quatRot(rq, wide(S0 + ON));
const bez = (P, t) => { const u = 1 - t; return add(add(mul(P[0], u * u * u), mul(P[1], 3 * u * u * t)), add(mul(P[2], 3 * u * t * t), mul(P[3], t * t * t))); };
const joinUp = (p0, t0, p3, t3) => { const h = 0.36 * dist(p0, p3); return [p0, mad(p0, t0, h), mad(p3, t3, -h), p3]; };
const bent = P => { let l = 0, b = 0, o = null, d0 = null; for (let i = 0; i <= 8; i++) { const p = bez(P, i / 8); if (o) { const d = sub(p, o), n = len(d); l += n; if (d0) b = Math.max(b, Math.acos(clamp(dot(norm(d), d0), -1, 1)) / n); d0 = norm(d); } o = p; } return { l, b }; };   // (its length, its sharpest bend in radians a nanometre)
export const tangle = (() => { let T = null; return () => T || (T = weave()); })();
function weave() {
  const r = rng(404), S = [], L = [], cells = new Map(), key = p => p.map(v => Math.floor(v / 24)).join(), NC = mul(PL.cell.nucleus.at, 1e9), NR = PL.nuc.r * 1e9, way = PL.nuc.walk4.map(p => mul(p, 1e9)), j0 = way.reduce((b, p, i) => (len(p) < len(way[b]) ? i : b), 0);
  const file = (map, p, v) => { const k = key(p), l = map.get(k); if (l) l.push(v); else map.set(k, [v]); }, near = (map, p, fn) => { const c = p.map(v => Math.floor(v / 24)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const v of map.get([c[0] + i, c[1] + j, c[2] + k].join()) || []) fn(v); };
  const put = (at, q, more) => { const i = S.length; S.push({ at, q, ...more }); file(cells, at, i); return i; }, strands = new Map();
  for (let s = -258; s <= SEND; s += 6) if (s < D.bare[0] - ON + 6 || s >= D.bare[0]) file(strands, thread(s).p, [thread(s).p, 13]);   // (the gene's own way, and the reader, keep their room)
  for (let i = -1; i <= 1; i++) file(strands, mad(RAT, RDIR, 7 * i), [mad(RAT, RDIR, 7 * i), 17]);
  for (const p of rnaWay()) file(strands, p, [p, 8.5]);
  // an open glade: nothing near the bare stretch, nothing between it and your eyes, before it and under it only a floor far down, and
  // nowhere anything as high as the stretch itself: so the plane that opened the nucleus never cuts a spool or a thread
  const seat = norm([0, 1.944, 3.333]), bare_ = [...Array(12)].map((_, i) => D.path(-115 + 15 * i).p), floor = p => { const h = Math.min(...bare_.map(q => Math.hypot(p[0] - q[0], p[2] - q[2]))); return -(7.5 + 34 * smooth(85, 34, h) + 30 * smooth(8, 45, p[2] - 0.15 * Math.abs(p[0])) * smooth(190, 90, len(p))); };
  const open = p => { if (p[1] > floor(p)) return false; for (const q of bare_) { const v = sub(p, q), a = dot(v, seat); if (len(v) < GLADE) return false; if (a > 0 && len(mad(v, seat, -a)) < 22 + 0.8 * a) return false; } return true; };
  const under = p => [p[0], Math.min(p[1], -45 + 0.12 * p[1]), p[2]];   // (the way it keeps to, held under the plane)
  const inside = p => dist(p, NC) < NR - 14, turnTo = () => quatNorm([r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5].map(v => v * 2 * (0.4 + r())));
  const B0 = 1;   // (the left spool: what leaves it starts inside the glade)
  function next(p0, t0, goal, last) {
    let best = null, bc = 1e9;
    for (let n = 0; n < 260 && (n < 60 || !best); n++) {
      const loose = n > 120 ? 1.5 : 1, l = RISE * (40 + 25 * r()) * (loose > 1 ? 1.35 : 1), d = norm(add(t0, mul(norm([r() - 0.5, r() - 0.5, r() - 0.5]), 1.0 * loose * r()))), p3 = mad(p0, d, 0.93 * l), t3 = norm(add(d, mul(norm([r() - 0.5, r() - 0.5, r() - 0.5]), 1.1 * loose * r())));
      const a = r() * TAU, [u, v] = onb(TIN), [U, V] = onb(t3), q = quatMul(quatBasis(U, V, t3), quatMul(quatAxis([0, 0, 1], a), quatInv(quatBasis(u, v, TIN)))), k = 0.92 + 0.16 * r(), at = sub(p3, quatRot(q, mul(KIN, k)));
      if (!inside(at) || !open(at)) continue;
      const P = joinUp(p0, t0, p3, t3), B = bent(P); if (B.b > 0.17 * loose) continue;
      let ok = true, crowdN = 0; near(cells, at, i => { const e = dist(S[i].at, at); if (e < 11.5) ok = false; crowdN += e < 24 ? 1 : 0; }); if (!ok) continue; near(strands, at, ([p, d0]) => { if (dist(p, at) < d0) ok = false; }); if (!ok) continue;
      for (let i = 1; i < 6 && ok; i++) { const c = bez(P, i / 6); if (dist(c, p0) > (last < 0 || last === B0 ? 30 : 9) ? !open(c) : c[1] > -1) { ok = false; break; } near(cells, c, j => { if (dist(S[j].at, c) < (j === last ? 5.6 : 7)) ok = false; }); near(strands, c, ([p, d0]) => { if (dist(p, c) < 0.6 * d0 && dist(p, c) > 0.01 && dist(p0, p) > 8) ok = false; }); }
      if (!ok) continue;
      // (room to go on: straight ahead of its far end)
      const out = add(at, quatRot(q, mul(KOUT, k))), tout = quatRot(q, TOUT), ahead = mad(out, tout, 15); if (!inside(ahead)) continue; let shut = 0; near(cells, ahead, i => { if (dist(S[i].at, ahead) < 9) shut++; });
      const w = sub(goal, at), c = 5 * B.b + 0.7 * crowdN + 1.2 * shut + (len(w) / 60) ** 2 - 0.6 * dot(tout, norm(w)) + 0.4 * r() + (open(ahead) ? 0 : 3);
      if (c < bc) { bc = c; best = { q, at, k, P, out, tout }; }
    }
    return best;
  }
  // along the way from node a by step d, until it has gone out of reach; how many spools to a nanometre of the way
  function run(p0, t0, pts, count, first) {
    const D0 = [0]; for (let i = 1; i < pts.length; i++) D0.push(D0[i - 1] + dist(pts[i], pts[i - 1])); const L0 = D0[D0.length - 1], goal = u => { const x = u * L0; let i = 1; while (i < pts.length - 1 && D0[i] < x) i++; return mix3(pts[i - 1], pts[i], clamp((x - D0[i - 1]) / (D0[i] - D0[i - 1]))); };
    const from = S.length, trail = [{ p0, t0, last: first }]; let undone = 0, most = 0;
    for (let n = 0; n < count; n++) {
      const e = trail[n], g = under(goal((n + 1) / count)), sway = 80 * Math.min(1, n / 30), o = next(e.p0, e.t0, [0, 1, 2].map(k => g[k] + sway * Math.sin(0.11 * n * (1 + 0.37 * k) + 2.1 * k + from)), e.last);
      if (o) { const i = put(o.at, o.q, { k: o.k }); L.push({ P: o.P, a: e.last, b: i }); trail[n + 1] = { p0: o.out, t0: o.tout, last: i }; most = Math.max(most, n + 1); continue; }
      if (++undone > 400) return n;
      const back = Math.min(n, 2 + (undone % 9)); S.length -= back; L.length -= back; trail.length = n - back + 1; for (const l of cells.values()) for (let j = l.length - 1; j >= 0; j--) if (l[j] >= S.length) l.splice(j, 1); n -= back + 1;   // (a dead end: some steps back, and another way)
    }
    return count;
  }
  put(RIGHT.at, RIGHT.q, { mine: 1, k: 1 }); const B = put(LEFT.at, LEFT.q, { mine: 1, k: 1 }), log = [];
  const pass = (i, d) => { const o = []; for (let j = i; j >= 0 && j < way.length; j += d) { o.push(way[j]); if (o.length > 1 && len(way[j]) > REACH) break; } return o; };
  const e1 = thread(SEND), e0 = { p: add(LEFT.at, quatRot(LEFT.q, KOUT)), T: quatRot(LEFT.q, TOUT) };
  log.push(run(e1.p, e1.T, [e1.p, ...pass(j0 + 1, 1)], 205, -1), run(e0.p, e0.T, [e0.p, ...pass(j0 - 1, -1)],  205, B));
  const R2 = REACH, others = []; for (let j = 0; j < way.length; j++) if (Math.abs(j - j0) > 6 && len(way[j]) < R2) { const q = []; let k = j - 1; q.push(way[k]); for (k = j; k < way.length && len(way[k]) < R2; k++) q.push(way[k]); q.push(way[k]); others.push(q); j = k; }
  for (const q of others) { const c = q.map(p => (inside(mul(p, 1)) ? p : add(NC, mul(norm(sub(p, NC)), NR - 30)))), l = c.slice(1).reduce((t, p, i) => t + dist(p, c[i]), 0); log.push(run(c[0], norm(sub(c[1], c[0])), c, Math.round(0.31 * l), -3)); }
  return { S, L, log };
}
// ---- the reader, 5FLM: twelve proteins as one body in three close greens, the strands it holds apart, and the copy it makes ----------
const GREEN = [lin('#93c9b4'), lin('#c9e2c6'), lin('#6ea7a6')], CORAL = lin('#ff8a68');
// what the reader does, laid out so that it can be seen from the seat: the thread goes straight through its cleft; in the middle its two
// strands stand apart, in a plane that faces you; on the one the copy is spelt, nine letters of it still paired, the newest at
// the front end; the rest of it comes out towards you and trails back beside the thread. In the crystal's own axes the copy leaves by
// another side: this is a picture of what happens, not of where each atom is
const EYE = norm([0, 1.944, 3.333]), HOLD = (() => { const o = norm(mad(EYE, RDIR, -dot(EYE, RDIR))), up = cross(RDIR, o), s = up[1] < 0 ? -1 : 1; return { o, up: mul(up, s), at: (b, u, z) => add(RAT, mad(mad(mul(RDIR, b), mul(up, s), u), o, z)) }; })();   // (along the thread, up on your picture, towards you)
const EYELET = b => { const x = clamp(1 - (b / 2.5) ** 2); return 0.5 + 0.95 * x ** 0.7; };   // (how far each strand stands off the middle)
function rnaWay() {
  const P = [[1.75, -0.62, 0.35], [1.1, -0.6, 0.62], [0.3, -0.52, 0.74], [-0.5, -0.5, 0.86], [-1.2, -0.62, 1.1], [-1.9, -1.0, 1.7], [-2.5, -1.7, 2.8], [-2.8, -2.7, 4.0], [-3.6, -3.5, 5.0], [-5.0, -3.6, 5.5], [-6.4, -2.9, 5.6], [-7.9, -2.6, 5.7], [-9.3, -3.3, 5.9], [-10.4, -4.5, 6.1], [-11.8, -5.2, 6.4], [-13.4, -4.9, 6.7], [-14.8, -4.2, 7.0]].map(q => HOLD.at(...q));
  const n = [...Array(12)].reduce(Q => evened(Q.flatMap((p, j) => (j ? [mix3(Q[j - 1], p, 0.5), p] : [p])), 1).filter((_, i, a) => a.length < 400 || i % 2 === 0), P), L = [0]; for (let i = 1; i < n.length; i++) L.push(L[i - 1] + dist(n[i], n[i - 1])); const N = Math.round(L[L.length - 1] / 0.5), o = []; let i = 1;
  for (let k = 0; k <= N; k++) { const x = L[L.length - 1] * k / N; while (i < n.length - 1 && L[i] < x) i++; o.push(mix3(n[i - 1], n[i], clamp((x - L[i - 1]) / (L[i] - L[i - 1])))); } return o;
}
// its proteins, 5FLM's chains A to L, in five bodies: the two great halves of the clamp, the small ones that hold them, the stalk
const BODIES = [[[0], 2500, 0], [[1], 2200, 1], [[2, 9, 10, 11], 900, 2], [[3, 6], 600, 1], [[4, 5, 7, 8], 1100, 2]];
function readerModel(F) {
  const { to } = LIE(), A = []; let i = 0; RD.who.forEach(([c, n]) => { for (let k = 0; k < n; k++, i++) A.push({ p: to(mul([RD.p[3 * i], RD.p[3 * i + 1], RD.p[3 * i + 2]], 0.01)), c }); });
  // the cleft as you look into it: what lies between the thread and your eyes, near the thread, is left out
  const T = [...Array(45)].map((_, k) => thread(WAY.IN + k).p), R = rnaWay(), shut = p => {
    let b = T[0]; for (const t of T) if (dist(t, p) < dist(b, p)) b = t; const d = sub(p, b), z = dot(d, EYE), w = len(mad(d, EYE, -z)), e = 2.6 * smooth(4.2, 1.5, Math.abs(dot(sub(p, RAT), RDIR)));   // (wider before the strands that stand apart)
    return len(d) < 1.6 || (z > -0.3 && w < Math.max(1.75, e) + 0.3 * Math.max(0, z)) || R.some(q => dist(p, q) < 1.35); };
  const K = A.filter(a => !shut(a.p));
  const body = (share, sigma, cell, iso) => BODIES.map(([cs, tris, g], j) => F.paint(carved(F, F.atoms(K.filter(a => cs.includes(a.c)).map(a => ({ p: a.p, r: 0.4 })), { sigma, iso }), cell, Math.round(tris * share), { lip: 4, even: 0.3 }), p => ({ col: mottled(GREEN[g], p, 0.9), rough: 0.36, wet: 0.35, part: j % 2, grain: 7, strength: 4 })));
  // the two strands where they stand apart, from the end of one half of the rope to the next, heavy as the rope's own two; at each
  // end of the rope a round close; between the lower one and the copy their letters
  const skinOf = () => ({ col: mix3(CREAM, PALE, 0.5), rough: 0.27, wet: 1, part: 0, grain: 7, strength: 1 }), half = 0.34 * 7, turnsOf = [-3.1, -2.6, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.6, 3.1];
  const strands = (sides, rows, r) => [1, -1].map(k => F.paint(F.sweep(evened(turnsOf.map(b => HOLD.at(b, k * EYELET(b), 0)), 1), { sides, rows, section: () => r, taper: 0 }), skinOf)).concat([-1, 1].map(k => F.paint(peg(F, HOLD.at(k * (half + 0.5), 0, 0), HOLD.at(k * (half - 0.05), 0, 0), 0.9, 0.62, Math.max(6, sides), true), skinOf)));
  const W = R, copy = (sides, rows, tabs) => {
    const m = F.sweep(W, { sides, rows, section: () => 0.5, taper: 0.25 }), o = [F.paint(m, () => ({ col: CORAL, rough: 0.28, wet: 1, part: 0, grain: 7, strength: 1 }))]; if (!tabs) return o;
    const slabOf = (a, b, t, w, col) => { const d = norm(sub(b, a)), c = norm(cross(t, d)), n = cross(d, c); return boxOf(F, [a, b].flatMap(q => [[-w, -0.1], [w, -0.1], [w, 0.1], [-w, 0.1]].map(([x, y]) => mad(mad(q, c, x), n, y))), col); };
    const RNA = [LETTER.G, LETTER.A, LETTER.C, '#e8a05f'].map(c => lin(c)); let u = HOLD.up;
    for (let j = 1; j < W.length - 1; j++) {
      const p = W[j], t = norm(sub(W[j + 1], W[j - 1])), b = dot(sub(p, RAT), RDIR); u = norm(mad(u, t, -dot(u, t)));
      if (j < 7) { const g = HOLD.at(b, -EYELET(b), 0), m2 = mix3(p, g, 0.52); o.push(slabOf(mad(p, sub(g, p), 0.1), mix3(p, m2, 0.92), t, 0.17, RNA[j % 4]), slabOf(mad(g, sub(p, g), 0.1), mix3(g, m2, 0.92), t, 0.17, RNA[[2, 3, 0, 1][j % 4]])); continue; }
      const w = 0.5 * Math.sin(1.1 * j), d = add(mul(u, Math.cos(w)), mul(cross(t, u), Math.sin(w))); o.push(slabOf(mad(p, d, 0.3), mad(p, d, 0.98), t, 0.19, mix3(CORAL, PALE, 0.45)));
    } return o;
  };
  const M = [F.merge([...body(0.78, 0.55, 0.26, 1.7), ...strands(9, 34, 0.36), ...copy(9, 90, 1)]), F.merge([...body(0.2, 0.62, 0.36, 1.9), ...strands(5, 16, 0.38), ...copy(5, 44, 1)]), F.merge([...body(0.032, 0.8, 0.5, 2.6), ...copy(3, 9, 0)])];
  return { mesh: M.map(m => { F.light(m, { reach: 5, rays: 96, thick: 3, skin: 0.04 }); for (let i = 0; i < m.ao.length; i++) m.ao[i] = 0.3 + 0.7 * m.ao[i]; return F.moved(m, p => sub(p, RAT)); }), crowds: { 'dna.readers': F.crowd([{ p: RAT, q: [0, 0, 0, 1] }], { of: 'dna.reader' }) } };
}

// the thread between the spools, and the gene's own way, as numbers for the set: 18 a piece. Four points of a bent line (the first in
// hundredths of a nanometre, the others from it), a direction to count its turn from (hundredths), the turn at its start
// (thousandths) and in all (hundredths; with the pitch as near 10.5 letters as lets both ends meet), and where it lies: 0
// between spools, 1 the bare stretch, 2 the rest of the gene's own way, 3 between spools but close by
const cutOf = (P, a, b) => { const m = (p, q, t) => add(mul(p, 1 - t), mul(q, t)), f = (P, t) => { const A = m(P[0], P[1], t), B = m(P[1], P[2], t), C = m(P[2], P[3], t), D = m(A, B, t), E = m(B, C, t), M = m(D, E, t); return [[P[0], A, D, M], [M, E, C, P[3]]]; }; return f(f(P, b)[0], b ? a / b : 0)[1]; };   // (a stretch of a bent line, as a bent line)
function threads() {
  const T = tangle(), out = [], piece = (P, v0, v1, letters, where, part) => {
    const tan = t => norm(sub(bez(P, Math.min(1, t + 0.01)), bez(P, Math.max(0, t - 0.01)))), ts = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(tan);
    let ref = null, best = -1; for (const c of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.7, 0.7, 0], [0.7, 0, 0.7], [0, 0.7, 0.7], [0.7, -0.7, 0], [0.7, 0, -0.7], [0, 0.7, -0.7]].map(norm)) { const m = Math.min(...ts.map(t => len(cross(c, t)))); if (m > best) { best = m; ref = c; } }
    const ang = (v, t) => { const n = norm(mad(ref, t, -dot(ref, t))), b = cross(t, n); return Math.atan2(dot(v, b), dot(v, n)) / TAU; }, w0 = ang(v0, ts[0]), want = letters / TURN, w1 = v1 ? ang(v1, ts[6]) : w0 + want, turns = w1 - w0 + Math.round(want - (w1 - w0));
    if (where > 2 && !part) {   // (close by: in shorter pieces, so that its grooves are drawn well)
      const N = Math.max(1, Math.round(letters / 19)), at = t => { const f = tan(t), N = norm(mad(ref, f, -dot(ref, f))), w = (w0 + turns * t) * TAU; return { f, x: add(mul(N, Math.cos(w)), mul(cross(f, N), Math.sin(w))) }; };
      for (let i = 0; i < N; i++) piece(cutOf(P, i / N, (i + 1) / N), at(i / N).x, at((i + 1) / N).x, letters / N, where, true);
      return;
    }
    out.push(...P[0].map(v => Math.round(100 * v)), ...[1, 2, 3].flatMap(i => sub(P[i], P[0]).map(v => Math.round(100 * v))), ...ref.map(v => Math.round(100 * v)), Math.round(1000 * w0), where ? Math.round(100 * turns) : 0, where);
  };
  for (let [a, b, w] of [[D.bare[0], D.bare[1], 1], [S0 + ON, OPEN[0], 2], [OPEN[1], SEND, 2]]) { const n = Math.round((b - a) / 19); for (let i = 0; i < n; i++) { const s = mix(a, b, i / n), e = mix(a, b, (i + 1) / n), f = thread(s), g = thread(e), h = dist(f.p, g.p) / 3; piece([f.p, mad(f.p, f.T, h), mad(g.p, g.T, -h), g.p], wide(s), wide(e), e - s, w); } }
  for (const l of T.L) { const A = T.S[l.a], v0 = A ? quatRot(A.q, VOUT) : l.a === -1 ? wide(SEND) : [0, 1, 0.1]; piece(l.P, v0, quatRot(T.S[l.b].q, VIN), bent(l.P).l / RISE, Math.min(...[0, 0.5, 1].map(t => len(bez(l.P, t)))) < 40 ? 3 : 0); }
  return { out };
}

// what the nucleus shows of all this before it is there: the tangle from straight above, as wide as the chromatin's own ball
function fromAbove(F, R = 280) {
  const T = tangle(), hub = spoolModel.last, rope = T.L.map(l => F.paint(F.sweep([0, 0.25, 0.5, 0.75, 1].map(t => bez(l.P, t)), { sides: 4, rows: 4, section: () => 1.2, taper: 0 }), () => ({ col: mul(CREAM, 0.86), rough: 0.3 })));
  return F.tile([...T.S.map(q => F.moved(hub, p => add(q.at, quatRot(q.q, mul(p, q.k))))), ...rope].filter(m => m), { size: 512, box: [-R, -R, R, R], ss: 2, ao: 0.7, back: lin('#3b3168') });
}

// what must be right, measured on what is built: the turns' ways, the pairing, the letters
function proofs() {
  const out = [], note = (ok, say) => out.push({ ok, say }), P = (s, i) => { const f = thread(s), p = strandAt(BB.P, i, phase(s)); return mad(mad(mad(f.p, f.N, p[0]), f.B, p[1]), f.T, p[2]); };
  let least = 9, most = 0; for (let s = D.bare[0]; s < D.bare[1]; s++) { const f = thread(s), a = sub(P(s, 0), f.p), b = sub(P(s + 1, 0), thread(s + 1).p), w = Math.atan2(dot(cross(a, b), f.T), dot(a, b)) / D2R; least = Math.min(least === 9 ? 99 : least, w); most = Math.max(most, w); }
  note(least > 27 && most < 42, `the double helix turns to the right, ${least.toFixed(1)} to ${most.toFixed(1)} degrees a letter on the bare stretch (${TURN} letters a turn: ${(360 / TURN).toFixed(1)})`);
  const wind = S => { let w = 0; const k = [...Array(ON + 1)].map((_, i) => home(S, D.path(S.back ? S.s1 - i : S.s0 + i).p)), ax = norm(D.crystal.axis), flat0 = k.map(p => mad(p, ax, -dot(p, ax))); let c = mul(flat0.reduce(add), 1 / k.length); for (let n = 0; n < 200; n++) { const R = flat0.reduce((t, p) => t + dist(p, c), 0) / k.length; c = mul(flat0.reduce((o, p) => add(o, mad(p, norm(sub(p, c)), -R)), [0, 0, 0]), 1 / k.length); } const flat_ = p => { const d = sub(p, c); return mad(d, ax, -dot(d, ax)); }; for (let i = 0; i < ON; i++) { const a = flat_(k[i]), b = flat_(k[i + 1]); w += Math.atan2(dot(cross(a, b), ax), dot(a, b)); } return { turns: w / TAU, rise: dot(sub(k[ON], k[0]), ax) }; };
  for (const [n, S] of [['right', RIGHT], ['left', LEFT]]) { const q = wind(S); note(q.turns * q.rise < 0 && Math.abs(q.turns) > 1.6 && Math.abs(q.turns) < 1.85, `round the ${n} spool the thread goes ${Math.abs(q.turns).toFixed(2)} turns, left-handed`); }
  let other_ = 0; for (let s = -258; s <= SEND; s++) { const g = rungAt(s), L = letter(s); if ((g.of === 'AT') !== (L === 'A' || L === 'T') || PAIR[PAIR[L]] !== L) other_++; }
  note(!other_ && SEQ.length === 800, `${SEND + 259} letters spelt with their partners, ${other_} wrong`);
  const near = dist(P(10, 0), P(7, 1)); note(near > 0.9 && near < 2.2, `across the narrow groove the strands are ${near.toFixed(2)} nm apart`);
  const f = rungAt(0), y = quatRot(f.q, [1, 0, 0]), eye = norm([0, 1.944, 3.333]); note(dot(y, eye) > 0.9, `the first copied letter's pair (${letter(0)} with ${PAIR[letter(0)]}) turns its wide side to you (${(Math.acos(Math.min(1, dot(y, eye))) / D2R).toFixed(0)} degrees off)`);
  { const turn = v => { const a = (8 * (7.3 + 8.4) - 121.6) * D2R, c = Math.cos(a), k = Math.sin(a); return [c * v[0] + k * v[2], v[1], -k * v[0] + c * v[2]]; }, e = [0, Math.sin(55 * D2R), Math.cos(55 * D2R)], o = Math.acos(Math.min(1, dot(turn(y), e))) / D2R, h = turn(thread(0).T), up = [0, Math.cos(55 * D2R), -Math.sin(55 * D2R)], lean = Math.abs(Math.atan2(dot(h, up), Math.abs(h[0]))) / D2R;   // (a page's eye at the end of the fall: 55 degrees up, the scene turned by diveAz and chromatin.js's dnaYaw)
    note(o < 30 && lean < 12, `and to a page's eye (${o.toFixed(0)} degrees off), where the helix lies across, ${lean.toFixed(0)} degrees from level`); }
  const T = tangle(); let gap = 0, apart = 1e9; for (const l of T.L) { const B = T.S[l.b], A = T.S[l.a]; gap = Math.max(gap, dist(l.P[3], add(B.at, quatRot(B.q, mul(KIN, B.k)))), A ? dist(l.P[0], add(A.at, quatRot(A.q, mul(KOUT, A.k)))) : 0); }
  for (let i = 0; i < T.S.length; i++) for (let j = 0; j < i; j++) apart = Math.min(apart, dist(T.S[i].at, T.S[j].at)); let high = -99; for (const q of T.S.slice(2)) high = Math.max(high, q.at[1] + 5.6 * q.k); for (const l of T.L) for (let i = 0; i <= 8; i++) high = Math.max(high, bez(l.P, i / 8)[1] + 1);
  note(high < 0.7, `nothing of the tangle stands higher than ${high.toFixed(1)} nm over the first letter: the plane never cuts it`);
  note(gap < 1e-6 && apart > 11.4, `${T.S.length} spools, ${T.L.length} links: every link starts and ends on its spools' thread; the closest two ${apart.toFixed(1)} nm apart`); return out;
}
export const parts = { rungParts, rungAt, rungModel, lobes, tails, woundStrand, woundLetters, woundRope, spoolModel, tangle, bez, wide, threads, readerModel, rnaWay, LIE, RD, WAY, phase };
const LACQUER = { family: 'lacquer', grain: 7, uniforms: { uGrainK: { value: 1.1 }, uGrainA: { value: 0.08 } } };
const RUNG = [{ tris: 2000, px: 285 }, { tris: 560, px: 178 }, { tris: 150, px: 50 }];
const SEEN = ['a wide and a narrow groove at once', 'two backbones of linked units, one skin from joint to joint', 'letters as slabs with one or two rings, dark air between neighbours', 'two bonds between A and T, three between G and C', 'it turns to the right: lying across, the strands in front fall to the right'];
export default { file: 'dna', unit: 1e-9, uses: ['../sets/places-data.js'], sun: null, models: {
  'dna.helix': {   // the rung with A and T, and every rung's place on the thread
    mat: LACQUER, close: { px: 440, seat: 1.39, Z: -8.3 }, facets: 40, levels: RUNG, seen: SEEN,
    build(F) {
      const r = rng(7), S = []; for (let s = D.bare[0]; s <= D.bare[1]; s++) S.push(s); 
      const all = S.map(s => ({ ...rungAt(s), s })).map(({ s = 999, ...g }) => { const v = 0.97 + 0.03 * r(); return { ...g, win: [s >= D.bare[0] && s <= D.bare[1] ? 99 : 98, -99], tint: [v, v * (0.99 + 0.01 * r()), v * (0.98 + 0.02 * r())] }; }), of = k => F.crowd(all.filter(g => g.of === k), { of: k === 'AT' ? 'dna.helix' : 'dna.helix.gc' });
      return { ...rungModel(F, 'A'), checks: proofs(), crowds: { 'dna.rungs.at': of('AT'), 'dna.rungs.gc': of('GC') } };
    },
  },
  'dna.spool': {
    mat: { family: 'lacquer', crowd: false, grain: 7, uniforms: { uGrainA: { value: 0.08 } } }, close: { px: 900, seat: 1.39, Z: -7.9 }, facets: 72,
    levels: [{ tris: 18400, px: 520 }, { tris: 4400, px: 330 }, { tris: 1300, px: 200 }, { tris: 400, px: 138 }, { tris: 120, px: 68 }, { tris: 50, px: 8 }],
    seen: ['eight proteins in four tones, each a lobe of its own', 'nearly two turns of the thread, a slit between them', 'both grooves on the thread', 'its two ends apart', 'tails that reach out past the thread'],
    build(F) {
      const T = tangle(), r = rng(21), g = new Map(), k = p => p.map(v => Math.floor(v / 30)).join(); for (const s of T.S) g.set(k(s.at), (g.get(k(s.at)) || 0) + 1);
      return { ...spoolModel(F), maps: { 'chrom.far': fromAbove(F) }, anchors: { 'dna.threads': threads().out }, crowds: { 'dna.spools': F.crowd(T.S.map(s => { const w = r() - 0.5, v = s.mine ? 1 : 0.8 + 0.2 * r(); return { p: s.at, q: s.q, s: s.k, tint: s.mine ? [1, 1, 1] : [v * (1 + 0.12 * Math.min(0, w)), v * 0.98, v * (1 - 0.14 * Math.max(0, w))], ao: Math.max(0.72, 1.04 - 0.05 * (g.get(k(s.at)) || 1)) }; }), { of: 'dna.spool' }) } };
    },
  },
  'dna.reader': {
    mat: { family: 'lacquer', grain: 7, uniforms: { uGrainA: { value: 0.08 } } }, close: { px: 500, seat: 1.39, Z: -7.7 }, facets: 30,
    levels: [{ tris: 11200, px: 280 }, { tris: 2900, px: 80 }, { tris: 340, px: 12 }],
    seen: ['a deep cleft between two jaws', 'the thread in at one end and out at the other', 'its copy, trailing'],
    build: F => readerModel(F),
  },
  'dna.helix.gc': { mat: LACQUER, close: { px: 440, seat: 1.39, Z: -8.3 }, facets: 38, levels: RUNG, seen: SEEN, build: F => rungModel(F, 'G') },
} };

// ---- the shapes out of the three files: node packages/dive3/src/models/dna.mjs --pdb <folder> writes dna-shapes.mjs ------------
function reduce(dir) {
  const read = f => { const A = {}; for (const l of fs.readFileSync(path.join(dir, f + '.pdb'), 'utf8').split('\n')) if (l.startsWith('ATOM') && ' A1'.includes(l[16]) && !/^\s*\d*H/.test(l.slice(12, 16))) { const c = A[l[21]] = A[l[21]] || {}, r = +l.slice(22, 26), q = c[r] = c[r] || { b: l.slice(17, 20).trim(), a: {} }; q.a[l.slice(12, 16).trim()] = [+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)].map(v => v / 10); } return A; };
  const mean = l => mul(l.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / l.length), r3 = v => v.map(x => +x.toFixed(3)), six = ['N1', 'C2', 'N3', 'C4', 'C5', 'C6'];
  // 1BNA: each inner pair in its own frame (x to the wide groove), the axis 0.23 nm from the line between the two C1' atoms
  const A = read('1BNA'), face = a => { const P = six.map(k => a[k]), c = mean(P); return norm(P.reduce((n, p, i) => add(n, cross(sub(p, c), sub(P[(i + 1) % 6], c))), [0, 0, 0])); }, fr = [];
  for (let i = 1; i <= 12; i++) { const a = A.A[i], b = A.B[25 - i], y = norm(sub(a.a["C1'"], b.a["C1'"])), up = sub(A.A[Math.min(12, i + 1)].a["C1'"], A.A[Math.max(1, i - 1)].a["C1'"]); let z = [face(a.a), face(b.a)].map(n => (dot(n, up) < 0 ? mul(n, -1) : n)).reduce((p, q) => add(p, q)); z = norm(mad(z, y, -dot(z, y))); fr.push({ x: cross(y, z), y, z, o: mul(add(a.a["C1'"], b.a["C1'"]), 0.5), a, b }); }
  const loc = (f, p, i) => { const d = sub(p, f.o), v = [dot(d, f.x) - 0.23, dot(d, f.y), dot(d, f.z)]; return i ? [v[0], -v[1], -v[2]] : v; }, back = {}, base = {}, both = (i, k) => [loc(fr[i], fr[i].a.a[k]), loc(fr[i], fr[i].b.a[k], 1)];
  for (const k of ['P', 'OP1', 'OP2', "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'", "C1'"]) { const L = []; for (let i = 2; i < 10; i++) L.push(...both(i, k)); const m = mean(L), r = L.reduce((s, p) => s + Math.hypot(p[0], p[1]), 0) / L.length, w = Math.atan2(m[1], m[0]); back[k] = r3([r * Math.cos(w), r * Math.sin(w), m[2]]); }
  for (const t of 'ATGC') { const S = []; for (let i = 1; i < 11; i++) for (const q of [0, 1]) { const u = q ? fr[i].b : fr[i].a; if (u.b === 'D' + t) S.push(Object.fromEntries(Object.entries(u.a).filter(([k]) => !k.includes("'") && !back[k]).map(([k, p]) => [k, loc(fr[i], p, q)]))); } base[t] = Object.fromEntries(Object.keys(S[0]).map(k => [k, r3(mean(S.map(s => s[k])))])); }
  // 1KX5, about its own middle: the way each pair's wide groove looks; each histone's core (two or three points a residue, r
  // the ball it stands for) and the tails' own ways
  const K = read('1KX5'), C0 = mul(D.crystal.centre, 0.1), ax = D.crystal.axis, ki = Object.keys(K.I).map(Number).sort((a, b) => a - b), kj = Object.keys(K.J).map(Number).sort((a, b) => b - a), C1 = ki.map((k, i) => [K.I[k].a["C1'"], K.J[kj[i]].a["C1'"]]), M = C1.map(p => mean(p));
  const major = C1.map(([a, b], i) => { const t = norm(sub(M[Math.min(146, i + 2)], M[Math.max(0, i - 2)])), y = sub(a, b); return r3(norm(cross(norm(mad(y, t, -dot(y, t))), t))); });
  const KIND = { A: 'H3', E: 'H3', B: 'H4', F: 'H4', C: 'H2A', G: 'H2A', D: 'H2B', H: 'H2B' }, FROM = { H3: [39, 135], H4: [23, 102], H2A: [16, 117], H2B: [32, 122] }, bone = ['N', 'CA', 'C', 'O'], histones = [], tails = [];
  for (const c of 'ABCDEFGH') {
    const k = KIND[c], [a, b] = FROM[k], R = Object.keys(K[c]).map(Number).sort((x, y) => x - y), P = [];
    for (const r of R) { if (r < a || r > b) continue; const q = K[c][r].a, side = Object.keys(q).filter(x => !bone.includes(x)), s = side.map(x => q[x]), put = (l, w) => P.push(...r3(sub(mean(l), C0)), +w.toFixed(2)); put(bone.map(x => q[x]).filter(Boolean), 1); if (s.length > 4) { put(s.slice(0, s.length >> 1), 0.85); put(s.slice(s.length >> 1), 0.9); } else if (s.length) put(s, 0.6 + 0.09 * s.length); }
    histones.push({ kind: k, p: P });
    for (const l of [R.filter(r => r < a + 2).reverse(), k === 'H2A' ? R.filter(r => r > b - 2) : []]) if (l.length) tails.push({ kind: k, p: l.map(r => r3(sub(K[c][r].a.CA, C0))).flat() });
  }
  // 5FLM, about the middle of its protein: a point a residue, by chain; its DNA's pair middles and its RNA
  const Q = read('5FLM'), all = [], who = []; 'ABCDEFGHIJKL'.split('').forEach((c, i) => { for (const r in Q[c]) { all.push(mean(Object.values(Q[c][r].a))); who.push(i); } });
  const o = mean(all), one = v => Math.round(v * 100), strand = c => Object.keys(Q[c] || {}).map(Number).sort((a, b) => a - b).map(r => [r, ...r3(sub((Q[c][r].a["C1'"]), o))]);
  void ax; return { back, base, major: major.map(v => v), histones, tails, reader: { p: all.flatMap(p => sub(p, o).map(one)), who: who.join(',').split(',').map(Number).reduce((s, v) => { const l = s[s.length - 1]; if (l && l[0] === v) l[1]++; else s.push([v, 1]); return s; }, []), N: strand('N'), T: strand('T'), P: strand('P') } };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--pdb')) {
  const S = reduce(process.argv[process.argv.indexOf('--pdb') + 1]), wrap = s => s.replace(/(.{1,220}),/g, '$1,\n').replace(/\n$/, '');
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'dna-shapes.mjs'), `// Written by node packages/dive3/src/models/dna.mjs --pdb <folder>: never edited by hand. Shapes reduced from three files of
// the Protein Data Bank (CC0; the files themselves stay out of the repository), nanometres. back, base: a letter's atoms in
// the frame of its pair, 1BNA's inner pairs averaged. major: 1KX5, the way the wide groove looks at each of its 147 pairs.
// histones: x, y, z and size, two or three points a residue; tails: x, y, z a residue. reader: 5FLM, a point a residue in
// hundredths, how many a chain (who), and [residue, x, y, z] of its two DNA strands (N, T) and its RNA (P).
export const SHAPES = {
${Object.keys(S).map(k => `${k}: ${wrap(JSON.stringify(S[k]))}`).join(',\n')},
};
`); console.log('wrote dna-shapes.mjs');
}
