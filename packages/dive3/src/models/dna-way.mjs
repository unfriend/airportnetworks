// The DNA of "All the way in 3", first part: the letters, the way the thread goes and how it is turned. A model unit is a
// nanometre, measured from the story's focus (the first copied letter of the albumin gene): x right, y up, z towards you; s
// counts letters along the gene from there. The bare stretch, its two spools and the reader's place: PL.dna (thread.mjs).
// The letters: Ensembl REST release 116, GRCh38, 4:73404047..73404846:1 (the reference genome, nobody's own).
import { PL } from '../sets/places.js';
import { SHAPES } from './dna-shapes.mjs';
import { TAU, D2R, add, sub, mul, mad, dot, cross, dist, norm, mix3, clamp, smooth, quatRot, quatInv, quatBasis, quatAxis, quatMul, onb } from '../../../../tools/forms/math.mjs';

export const SEQ = 'ACTCTTATGTAAAATTTGATAAGATGTTTTACACAACTTTAATACATTGACAAGGTCTTGTGGAGAAAACAGTTCCAGATGGTAAATATACACAAGGGATTTAGTCAAACAATTTTTTGGCAAGAATATTATGAATTTTGTAATCGGTTGGCAGCCAATGAAATACAAAGATGAGTCTAGTTAATAATCTACAATTATTGGTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCACGTAAGAAATCCATTTTTCTATTGTTCAACTTTTATTCTATTTTCCCAGTAAAATAAAGTTTTAGTAAACTCTGCATCTTTAAAGAATTATTTTGGCATTTATTTCTAAAATGGCATAGTATTTTGTATTTGTGAAGTCTTACAAGGTTATCTTATTAATAAAATTCAAACATCCTAGGTAAAAAAAAAAAAAGGTCAGAATTGTTTAGTGACTGTAATTTTCTTTTGCGCACTAAGGAAAGTGCAAAGTAACTTAGAGTGACTGAAACTTCACAGAATAGGGTTGAAGATTGAATTCATAACTATCCCAAAGACCTATCCATTGCACTATGCTTTATTTAAAAACCACAAAACCTGTGCTGTTGATCTCATAAATAGAACTTGTATTTATATTTATTTTCATTTTAGTCTGTCTTCTTGGTTGCTGTTGATAGACACTAA';
export const SEQ0 = -240, letter = s => SEQ[Math.round(s) - SEQ0], PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

// ---- the way it goes and how it is turned ------------------------------------------------------------------------------------
export const RISE = 0.34, TURN = 10.5, W = TAU / TURN, D = PL.dna;
export const cyl = (p, w) => { const c = Math.cos(w), s = Math.sin(w); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
// the reader: 5FLM laid on the thread that goes through it, about its place (PL.dna.reader.at). Its two pieces of double helix, the
// one behind it (N 1 to 13) and the one before it (N 27 to 39), lie along the thread; between them the strands part. ROLL: how
// it is turned about the thread, so that you look into its cleft
export const RD = SHAPES.reader, RAT = D.reader.at, RDIR = norm(D.reader.dir), ROLL = 318;
const rdPair = n => { const a = RD.N.find(q => q[0] === n), b = RD.T.find(q => q[0] === 40 - n); return mul(add(a.slice(1), b.slice(1)), 0.5); };
export const LIE = (() => {
  const u = rdPair(1), v = rdPair(39), ax = norm(sub(v, u)), m = mul(add(u, v), 0.5), [a, b] = onb(ax), [c, d] = onb(RDIR);
  return (roll = ROLL) => { const q = quatMul(quatAxis(RDIR, roll * D2R), quatMul(quatBasis(c, d, RDIR), quatInv(quatBasis(a, b, ax)))), o = sub(RAT, quatRot(q, m)); return { q, p: o, to: p => add(o, quatRot(q, p)) }; };
})();
// the gene's own way: PL.dna.path from the left spool over the bare stretch, round the right one, back over it to the reader and
// straight through that; from its far side (letter OWN) on this file's: on to the left, in one soft bend, to the next bead (dna-cloud.mjs,
// `more`, whose place these numbers are). WAS: the way it once went, down behind everything: the chain was strewn round it and stays as
// it is (dna-cloud.mjs, `aside`, has since turned what stood before the story's text)
export const FIRST = -262, MID = D.reader.middle, OWN = MID + 26;
const wayTo = (to, v1, k = 62) => {
  const E = D.path(OWN), v0 = mul(E.T, k), C = [];
  for (let k = 0; k <= 600; k++) { const t = k / 600, t2 = t * t, t3 = t2 * t; C.push([0, 1, 2].map(i => (2 * t3 - 3 * t2 + 1) * E.p[i] + (t3 - 2 * t2 + t) * v0[i] + (3 * t2 - 2 * t3) * to[i] + (t3 - t2) * v1[i])); }
  const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + dist(C[i], C[i - 1])); const all = L[L.length - 1], n = Math.round(all / RISE), P = []; let i = 1;
  for (let k = 0; k <= n; k++) { const x = all * k / n; while (i < C.length - 1 && L[i] < x) i++; P.push(mix3(C[i - 1], C[i], clamp((x - L[i - 1]) / (L[i] - L[i - 1])))); }
  const T = P.map((p, i) => (i ? norm(sub(P[Math.min(P.length - 1, i + 1)], P[i - 1])) : E.T)), N = [E.N]; for (let i = 1; i < P.length; i++) N.push(norm(mad(N[i - 1], T[i], -dot(N[i - 1], T[i]))));
  return { P, T, N, IN: MID - 22, OUT: MID + 22, END: OWN + P.length - 1 };
};
export const NEXT = { to: [-57.7246, 4.5649, -23.2089], along: [-0.98122, 0.07621, -0.17722] };
export const WAY = wayTo(NEXT.to, mul(NEXT.along, 40), 40), WAS = wayTo([-47, -47, -40], [-8, -72, -20]);
export const SEND = WAY.END, OPEN = [MID - 7, MID + 7];   // (OPEN: the letters that stand apart in the reader)
export const thread = (s, on = WAY) => {
  if (s <= OWN) return D.path(s); const { P, T, N } = on, n = P.length - 1, x = s - OWN; if (x >= n) { const t = T[n], q = N[n]; return { p: mad(P[n], t, (x - n) * RISE), T: t, N: q, B: cross(t, q) }; }
  const i = Math.floor(x), t = x - i, d = norm(mix3(T[i], T[i + 1], t)), m = mix3(N[i], N[i + 1], t), q = norm(mad(m, d, -dot(m, d))); return { p: mix3(P[i], P[i + 1], t), T: d, N: q, B: cross(d, q) };
};
// the crystal's spool: its axis letter by letter (the right spool's own way, brought back into the crystal's frame) and the
// way each pair's wide groove looks there
export const [RIGHT, LEFT] = D.spools, home = (S, p) => quatRot(quatInv(S.q), sub(p, S.at));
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
