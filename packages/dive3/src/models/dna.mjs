// The DNA of "All the way in 3": the double helix, the spool it is wound on, the thread and the tangle, and the reader
// (04-cell.md, 5 and 6). A model unit is a nanometre, measured from the story's focus (the first copied letter of the
// albumin gene): x right, y up, z towards you; s counts letters along the gene from there.
// Real shapes: the double helix from PDB 1BNA (Drew and others 1981: backbone and bases, the inner pairs averaged), the
// spool from 1KX5 (Davey and others 2002), the reader from 5FLM (Bernecky and others 2016). The archive's files are CC0;
// what is taken from them stands, reduced, in dna-shapes.mjs (written by node dna.mjs --pdb <folder with the three files>).
// The letters: Ensembl REST release 116, GRCh38, 4:73404047..73404686:1 (the reference genome, nobody's own).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PL } from '../sets/places.js';
import { SHAPES } from './dna-shapes.mjs';
import { TAU, D2R, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, bell, lin, rng, noise3, fbm, smin, smax, quatRot, quatInv, quatBasis, quatNorm, quatAxis, quatMul, onb } from '../../../../tools/forms/math.mjs';

// ---- the letters ---------------------------------------------------------------------------------------------------------
// letter s of the gene's own strand is SEQ[s + 240]; s = 0 is the first copied letter, ALB_EXONS.seq (-40 to +119) lies inside
export const SEQ = 'ACTCTTATGTAAAATTTGATAAGATGTTTTACACAACTTTAATACATTGACAAGGTCTTGTGGAGAAAACAGTTCCAGATGGTAAATATACACAAGGGATTTAGTCAAACAATTTTTTGGCAAGAATATTATGAATTTTGTAATCGGTTGGCAGCCAATGAAATACAAAGATGAGTCTAGTTAATAATCTACAATTATTGGTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCACGTAAGAAATCCATTTTTCTATTGTTCAACTTTTATTCTATTTTCCCAGTAAAATAAAGTTTTAGTAAACTCTGCATCTTTAAAGAATTATTTTGGCATTTATTTCTAAAATGGCATAGTATTTTGTATTTGTGAAGTCTTACAAGGTTATCTTATTAATAAAATTCAAACATCCTAGGTAAAAAAAAAAAAAGGTCAGAATTGTTTAGTGACTGTAATTTTCTTTTGCGCACTAAGGAAAGTGCAAAGTAACTTAGAGTGACTGAAACTTCACAGAATAG';
export const SEQ0 = -240, letter = s => SEQ[Math.round(s) - SEQ0], PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

// ---- the way it goes and how it is turned ------------------------------------------------------------------------------------
const RISE = 0.34, TURN = 10.5, W = TAU / TURN, D = PL.dna, [, SEND] = D.ends;
const cyl = (p, w) => { const c = Math.cos(w), s = Math.sin(w); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
// the crystal's spool: its axis letter by letter (the right spool's own way, brought back into the crystal's frame) and the
// way each pair's wide groove looks there
const [RIGHT, LEFT] = D.spools, home = (S, p) => quatRot(quatInv(S.q), sub(p, S.at));
const X_ = SHAPES.major, spoolMajor = k => { const i = clamp(k, 0, 146), a = Math.min(145, Math.floor(i)); return norm(mix3(X_[a], X_[a + 1], i - a)); };
// PHASE: at letter s the wide groove looks along N cos f + B sin f. At the focus the pure helix; from 14 letters out to the
// spools the turn is spread so that it meets the crystal's; on a spool the crystal's own, evened out; past them pure again
const PHASE0 = -2.09;   // (at the focus the wide groove looks at your eyes)
export const phase = (() => {
  const [s0, s1] = D.ends, F = new Float64Array(s1 - s0 + 1), put = (s, v) => { F[s - s0] = v; }, get = s => F[s - s0];
  const seen = (S, s) => { const k = S.back ? S.s1 - s : s - S.s0, m = quatRot(S.q, spoolMajor(k)), f = D.path(s); return Math.atan2(dot(m, f.B), dot(m, f.N)); };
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

// a flat plate with an outline (points in its own plane), half thick h, its edges rounded by rr, dished at the places given
function plate(F, c, ax, poly, h, rr, dish = []) {
  const n = poly.length, out = (x, z) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const a = poly[i], b = poly[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez)), dx = wx - ex * t, dz = wz - ez * t; d = Math.min(d, dx * dx + dz * dz); const u = z >= a[1], v = z < b[1], q = ex * wz > ez * wx; if ((u && v && q) || (!u && !v && !q)) s = -s; } return s * Math.sqrt(d); };
  const rad = Math.max(...poly.map(p => Math.hypot(p[0], p[1]))) + h + 0.1;
  return F.custom((x, y, z) => {
    const d = [x - c[0], y - c[1], z - c[2]], u = dot(d, ax[0]), v = dot(d, ax[1]), w = dot(d, ax[2]); let k = h; for (const [a, b, r, e] of dish) k -= e * Math.exp(-((u - a) ** 2 + (w - b) ** 2) / (r * r));
    const a = out(u, w) + rr, b = Math.abs(v) - k + rr; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - rr;
  }, c, rad, 'plate', 1.5);
}
// the plane through points in a ring: middle, [across, normal, across]
function flat(P) { const c = mul(P.reduce(add), 1 / P.length); let n = [0, 0, 0]; P.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(P[(i + 1) % P.length], c))); }); n = norm(n); const u = norm(mad(sub(P[0], c), n, -dot(sub(P[0], c), n))); return { c, ax: [u, n, cross(u, n)] }; }
const grown = (P, by) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], u = norm([p[0] - a[0], p[1] - a[1], 0]), v = norm([b[0] - p[0], b[1] - p[1], 0]), m = norm([u[0] + v[0], u[1] + v[1], 0]), k = by / Math.max(0.5, m[0] * u[0] + m[1] * u[1]); return [p[0] + m[1] * k, p[1] - m[0] * k]; });   // (outwards for a ring run clockwise as seen here; checked by its area below)
const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const outline = (P, by) => { const g = grown(P, by); return Math.abs(area(g)) > Math.abs(area(P)) ? g : grown(P, -by); };

// one letter as a solid: the slab with its ring or two, dished, its side groups, the link to the sugar
function baseSolid(F, L) {
  const A = SHAPES.base[L], P = RINGS[L].map(k => A[k]), { c, ax } = flat(P), to = p => [dot(sub(p, c), ax[0]), dot(sub(p, c), ax[2])], ring = l => { const q = l.map(k => to(A[k])); return [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]; };
  const six = L === 'A' || L === 'G' ? ['C5', 'C6', 'N1', 'C2', 'N3', 'C4'] : RINGS[L], dish = [[...ring(six), 0.082, 0.05]]; if (six !== RINGS[L]) dish.push([...ring(['N9', 'C8', 'N7', 'C5', 'C4']), 0.066, 0.045]);
  const parts = [plate(F, c, ax, outline(P.map(to), 0.052), 0.108, 0.05, dish)];
  for (const [a, b, r] of KNOBS[L]) parts.push(F.roundCone(A[a], A[b], 0.06, r + 0.012));
  parts.push(F.roundCone(A[L === 'A' || L === 'G' ? 'N9' : 'N1'], BB["C1'"], 0.075, 0.085));
  return F.union(0.045, ...parts);
}
function baseMesh(F, L, tris) {
  const f = baseSolid(F, L); let m = F.surface(f, { cell: 0.017 }); if (tris) m = F.decimate(m, tris, null, { minDot: 0.1 });
  const A = SHAPES.base[L], tint = lin(LETTER[L]), pale = mix3(tint, [1, 1, 1], 0.28), P = RINGS[L].map(k => A[k]), { c, ax } = flat(P), knob = KNOBS[L].map(k => A[k[1]]), root = BB["C1'"];
  return F.paint(m, (p, n) => {
    const face = Math.abs(dot(n, ax[1])), k = Math.min(...knob.map(q => dist(p, q))), r = dist(p, root); let col = mix3(mul(tint, 0.92), pale, 0.55 * (1 - face)); col = mix3(col, pale, 0.45 * smooth(0.13, 0.06, k));
    return { col: mix3(col, WARM, smooth(0.17, 0.06, r)), rough: 0.27, wet: 1, part: 2, grain: 7, strength: 0 };
  });
}
// a strand's chain, all one skin: a round link that follows the real bonds from one phosphate to the next, evened out as a
// carver would (POST: four posts a letter), a ball joint at each phosphate, and on the inside of every link its sugar, a
// five-sided plate with a hollow, that carries the letter
const POST = [["P"], ["O5'", "C5'"], ["C4'", "C4'", "C3'"], ["C3'", "O3'", "O3'"]].map(l => mul(l.map(k => BB[k]).reduce(add), 1 / l.length)), LINK = [0.145, 0.132, 0.14, 0.132];
const post = (q, i, ph) => { const l = Math.floor(q / 4), s = i ? -l : l, p = strandAt(POST[q - 4 * l], i, ph(s)); p[2] += s * RISE; return p; };   // (q counts posts along the strand's own way)
const line = (x, i, ph) => { const q = Math.floor(x), t = x - q, P = [q - 1, q, q + 1, q + 2].map(k => post(k, i, ph)), w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3].map(v => v / 6); return P.reduce((o, p, k) => mad(o, p, w[k]), [0, 0, 0]); };   // (a smooth curve that rounds their corners)
const joint = (s, i, ph) => { const a = line(4 * (i ? -s : s), i, ph), r = Math.hypot(a[0], a[1]); return [a[0] * (1 + 0.035 / r), a[1] * (1 + 0.035 / r), a[2]]; };
const sugar = (F, s, i, ph) => { const P = ["C1'", "C2'", "C3'", "C4'", "O4'"].map(k => { const p = strandAt(BB[k], i, ph(s)); p[2] += s * RISE; return p; }), { c, ax } = flat(P), to = p => [dot(sub(p, c), ax[0]), dot(sub(p, c), ax[2])]; return { c, ax, solid: plate(F, c, ax, outline(P.map(to), 0.085), 0.1, 0.05, [[0, 0, 0.085, 0.055]]) }; };
// one letter's share of the first strand, in the frame of its pair: its joint, its link up into the next one's joint (whose
// ball covers the end), its sugar
const STEP = s => W * s;
function link(F) {
  const tube = [], r = v => { const q = Math.floor(v), t = v - q; return LINK[q % 4] * (1 - t) + LINK[(q + 1) % 4] * t; };
  for (let x = 0; x < 3.8; x += 0.25) tube.push(F.roundCone(line(x, 0, STEP), line(x + 0.25, 0, STEP), r(x), r(x + 0.25)));
  return F.union(0.022, F.union(0.09, F.union(0.02, ...tube), sugar(F, 0, 0, STEP).solid), F.sphere(joint(0, 0, STEP), 0.17));
}
const linkPaint = (F, m) => {   // cream; the joints paler, the sugars warmer
  const n = noise3(11), J = [0, 1].map(s => joint(s, 0, STEP)), g = mul(add(add(BB["C1'"], BB["C2'"]), BB["O4'"]), 1 / 3); return F.paint(m, p => {
    const ball = smooth(0.2, 0.176, Math.min(...J.map(j => dist(p, j)))), sug = smooth(0.26, 0.12, dist(p, g)), v = 0.5 + 0.5 * fbm(n, p[0] * 4, p[1] * 4, p[2] * 4, 2);
    return { col: mul(mix3(mix3(CREAM, WARM, 0.9 * sug), PALE, ball), 0.92 + 0.12 * v), rough: 0.3 - 0.06 * ball, wet: 1, part: 0, grain: 7, strength: 1 };
  });
};
// ---- where the reader holds the thread: 5FLM laid on it --------------------------------------------------------------------------
// its two pieces of double helix lie along the thread, the one behind it (N 1 to 13) and the one before it (N 27 to 39); between
// them the strands part. How it is rolled about the thread was chosen so that you look into its cleft
const RD = SHAPES.reader, rdPair = n => { const a = RD.N.find(q => q[0] === n), b = RD.T.find(q => q[0] === 40 - n); return mul(add(a.slice(1), b.slice(1)), 0.5); };
const ROLL = 8, LIE = (() => {
  const u = rdPair(1), v = rdPair(39), ax = norm(sub(v, u)), m = mul(add(u, v), 0.5), f = D.path(324), [a, b] = onb(ax), [c, d] = onb(f.T);
  return (roll = ROLL) => { const q = quatMul(quatAxis(f.T, roll * D2R), quatMul(quatBasis(c, d, f.T), quatInv(quatBasis(a, b, ax)))); return { q, p: sub(f.p, quatRot(q, m)), to: p => add(sub(f.p, quatRot(q, m)), quatRot(q, p)) }; };
})();
const IN = 302, OUT = 346, OPEN = [318, 330];   // the letters where its way leaves the thread's own; those that are apart
const held = (() => {
  const { to } = LIE(), pts = [D.path(296).p, D.path(299).p, D.path(IN).p, to(rdPair(2)), to(rdPair(6)), to(rdPair(11)), to(mul(add(rdPair(13), rdPair(28)), 0.5)), to(rdPair(30)), to(rdPair(34)), to(rdPair(38)), D.path(OUT).p, D.path(OUT + 3).p, D.path(OUT + 6).p];
  let P = []; for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < 8; k++) P.push(mix3(pts[i], pts[i + 1], k / 8)); P.push(pts[pts.length - 1]); for (let n = 0; n < 40; n++) P = P.map((p, i) => (i > 1 && i < P.length - 2 ? mul(add(add(P[i - 1], mul(p, 2)), P[i + 1]), 0.25) : p));
  const near = q => P.reduce((b, p, i) => (dist(p, q) < dist(P[b], q) ? i : b), 0), i0 = near(D.path(IN).p), i1 = near(D.path(OUT).p); P = P.slice(i0, i1 + 1); P[0] = D.path(IN).p; P[P.length - 1] = D.path(OUT).p;
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + dist(P[i], P[i - 1])); const all = L[L.length - 1];
  const at = s => { const x = clamp((s - IN) / (OUT - IN)) * all; let i = 1; while (i < P.length - 1 && L[i] < x) i++; return mix3(P[i - 1], P[i], clamp((x - L[i - 1]) / (L[i] - L[i - 1]))); };
  const F = []; let N = D.path(IN).N; for (let s = IN; s <= OUT; s++) { const T = s === IN || s === OUT ? D.path(s).T : norm(sub(at(s + 1), at(s - 1))); N = norm(mad(N, T, -dot(N, T))); F.push({ p: at(s), T, N, B: cross(T, N) }); }
  const e = F[F.length - 1], g = D.path(OUT), off = Math.atan2(dot(g.N, e.B), dot(g.N, e.N));
  return { F: F.map((f, i) => { const w = off * smooth(0, 1, i / (F.length - 1)), n = add(mul(f.N, Math.cos(w)), mul(f.B, Math.sin(w))); return { p: f.p, T: f.T, N: n, B: cross(f.T, n) }; }), long: all };
})();
export const thread = s => { if (s <= IN || s >= OUT) return D.path(s); const x = s - IN, i = Math.min(held.F.length - 2, Math.floor(x)), a = held.F[i], b = held.F[i + 1], t = x - i, T = norm(mix3(a.T, b.T, t)), n = mix3(a.N, b.N, t), N = norm(mad(n, T, -dot(n, T))); return { p: mix3(a.p, b.p, t), T, N, B: cross(T, N) }; };

const other = (F, m) => F.moved(m, turned);   // a thing of the first strand on the second: half a turn about the line to the wide groove
const rods = (F, L, sides) => {   // the bonds from L on the first strand to its partner on the second: two, or three
  const a = SHAPES.base[L], b = SHAPES.base[PAIR[L]];
  return BONDS[L === 'A' ? 'AT' : 'GC'].map(([x, y]) => { const p = a[x], q = turned(b[y]); return F.paint(F.sweep([p, mix3(p, q, 0.5), q], { sides, rows: 1, taper: 0, section: () => 0.037 }), () => ({ col: lin('#fff3d8'), rough: 0.25, wet: 1, part: 3, grain: 7, strength: 0 })); });
};
// ---- the double helix: one rung, copied along the thread ---------------------------------------------------------------------
// a rung is one pair of letters with each strand's share; two of them (A with T, G with C), each also turned over, spell the
// gene. The coarsest is about 170 triangles: a strand of six sides, the letters small slabs
function coarseLink(F) {
  const eps = 0.02, m = F.loft({ rows: 3, sides: 6, at: (t, w) => { const x = 4.5 * t - 0.25, p = line(x, 0, STEP), d = norm(sub(line(x + eps, 0, STEP), line(x - eps, 0, STEP))), o = norm(mad([p[0], p[1], 0], d, -dot([p[0], p[1], 0], d))), c = cross(d, o), r = 0.165 + 0.02 * Math.cos(TAU * t); return mad(mad(p, o, r * Math.cos(w)), c, r * Math.sin(w)); } });
  return linkPaint(F, m);
}
function rung(F, L, n) {   // n: triangles of a link, a two-ringed letter, a one-ringed one; or 0: the coarsest
  const q = PAIR[L]; let c;
  if (n) { c = F.decimate(F.surface(link(F), { cell: 0.026 }), n[0], p => (p[2] > 0.3 || p[2] < -0.27 ? 0.4 : 1)); linkPaint(F, c); } else c = coarseLink(F);
  return F.merge([c, other(F, c), baseMesh(F, L, n ? n[1] : 32), other(F, baseMesh(F, q, n ? n[2] : 28)), ...(n ? rods(F, L, n[3]) : [])]);
}
const stacked = (F, m, k) => F.moved(m, p => { const q = cyl(p, W * k); q[2] += RISE * k; return q; });
function rungModel(F, L) {
  const O = [[520, 330, 250, 5], [150, 84, 66, 3], 0].map(n => { const m = rung(F, L, n), near = [...Array(13)].map((_, i) => stacked(F, m, i - 6)); return F.light(m, { bvh: F.bvh(near), reach: 0.95, rays: 160, thick: 0.3, skin: 0.012 }); }); O.forEach(m => { for (let i = 0; i < m.ao.length; i++) if (m.kind[4 * i] === 3) m.ao[i] = Math.max(0.8, m.ao[i]); });   // (the bonds' ends stand inside the letters: no shade from that)
  // the coarsest grows out of the rope that the thread is before it
  F.onto(O[2], F.loft({ rows: 4, sides: 20, at: (t, w) => [ROPE * Math.cos(w), ROPE * Math.sin(w), (t - 0.5) * 3 * RISE] })); return { mesh: O };
}
const ROPE = 0.98;   // the thread as a rope: how thick its half is
const rungOf = (p, T, x, L) => { const flip = L === 'T' || L === 'C', y = cross(T, x); return { of: L === 'A' || L === 'T' ? 'AT' : 'GC', p, q: flip ? quatBasis(x, mul(y, -1), mul(T, -1)) : quatBasis(x, y, T) }; };   // x: where its wide groove looks
const rungAt = s => { const f = thread(s), w = phase(s); return rungOf(f.p, f.T, add(mul(f.N, Math.cos(w)), mul(f.B, Math.sin(w))), letter(s)); };


// ---- the spool, 1KX5: eight proteins, their tails, 139 letters of the thread wound left-handed round them ------------------------
// in the crystal's own frame, about its middle; its letters are the ones on the spool beside the gene (every copy has the same)
const warmer = c => mix3(lin(c), lin('#efd3c8'), 0.16), HIST = { H3: warmer('#b7a8dc'), H4: warmer('#a3b4e8'), H2A: warmer('#d6accf'), H2B: warmer('#8d83c6') }, ON = 138, S0 = RIGHT.s0;
const wound = p => { const f = D.path(p[2] / RISE); return home(RIGHT, mad(mad(f.p, f.N, p[0]), f.B, p[1])); };   // a straight thing's point (z = letters) on the spool
const spoolWay = k => home(RIGHT, D.path(S0 + k).p);
const quiver = noise3(5), mottled = (c, p, k = 1.3) => mul(c, 0.9 + 0.2 * (0.5 + 0.5 * fbm(quiver, p[0] * k, p[1] * k, p[2] * k, 3)));
// fewer triangles of a solid, with the smooth normals of the solid itself
const carved = (F, solid, cell, tris, o = {}) => { const m = F.decimate(F.surface(solid, { cell, ...o }), tris), field = F.compile(solid); for (let i = 0; i < F.count(m); i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], g = F.gradient(field, p, 0.12), n = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]; if (dot(g, n) > 0.2) for (let k = 0; k < 3; k++) m.nrm[3 * i + k] = g[k]; } return m; };
const lobes = (F, tris, o = {}) => SHAPES.histones.map((h, i) => {
  const A = []; for (let j = 0; j < h.p.length; j += 4) A.push({ p: h.p.slice(j, j + 3), r: 0.29 * h.p[j + 3] + 0.03 });
  const m = carved(F, F.atoms(A, { sigma: o.sigma || 0.3 }), o.cell || 0.16, tris);
  return F.paint(m, p => ({ col: mottled(HIST[h.kind], p), rough: 0.37, wet: 0, part: i % 2, grain: 7, strength: 7 }));
});
// the same, each as one smooth lump along its own longest way
const lumps = (F, sides, rows) => SHAPES.histones.map((h, i) => {
  const P = []; for (let j = 0; j < h.p.length; j += 4) P.push(h.p.slice(j, j + 3)); const c = mul(P.reduce(add), 1 / P.length); let v = norm(sub(P[0], c));
  for (let n = 0; n < 24; n++) v = norm(P.reduce((o, p) => mad(o, sub(p, c), dot(sub(p, c), v)), [0, 0, 0])); const [a, b] = onb(v), far = d => 1.5 * Math.sqrt(P.reduce((t, p) => t + dot(sub(p, c), d) ** 2, 0) / P.length) + 0.32, L = far(v), A = far(a), B = far(b);
  const m = F.loft({ rows, sides, at: (t, w) => { const u = Math.PI * t; return mad(mad(mad(c, v, -L * Math.cos(u)), a, A * Math.sin(u) * Math.cos(w)), b, B * Math.sin(u) * Math.sin(w)); } });
  return F.paint(m, p => ({ col: mottled(HIST[h.kind], p), rough: 0.37, wet: 0, part: i % 2, grain: 7, strength: 7 }));
});
const evened = (P, n) => { let q = P; for (let i = 0; i < n; i++) q = q.map((p, j) => (j && j < q.length - 1 ? mul(add(add(q[j - 1], mul(p, 2)), q[j + 1]), 0.25) : p)); return q; };
const tails = (F, sides, rows) => SHAPES.tails.map(t => {
  const P = []; for (let j = 0; j < t.p.length; j += 3) P.push(t.p.slice(j, j + 3));
  const near = SHAPES.histones.filter(h => h.kind === t.kind).map(h => { const c = [0, 0, 0]; for (let j = 0; j < h.p.length; j += 4) for (let k = 0; k < 3; k++) c[k] += h.p[j + k] * 4 / h.p.length; return c; }).sort((a, b) => dist(a, P[0]) - dist(b, P[0]))[0];
  P.unshift(mad(P[0], norm(sub(near, P[0])), 0.6)); const Q = evened(P, 9), L = Q.slice(1).reduce((l, p, i) => l + dist(p, Q[i]), 0);
  return F.paint(F.sweep(Q, { sides, rows: Math.max(4, Math.round(rows * L / 6)), section: u => 0.36 - 0.17 * u, taper: 0.16 }), p => ({ col: mul(mottled(HIST[t.kind], p), 1.12), rough: 0.33, wet: 0, part: 0, grain: 7, strength: 5 }));
});
function woundStrand(F, i, rows, sides, r) {
  const a = i ? -(S0 + ON + 0.5) : S0 - 0.5, n = Math.round((ON + 1) * rows), at = x => wound(line(x, i, phase));
  const m = F.loft({ rows: n, sides, at: (t, w) => { const x = 4 * (a + t * (ON + 1)), p = at(x), d = norm(sub(at(x + 0.4), at(x - 0.4))), c0 = home(RIGHT, D.path((i ? -1 : 1) * x / 4).p), o0 = sub(p, c0), o = norm(mad(o0, d, -dot(o0, d))), c = cross(d, o), R = t === 0 || t === 1 ? 0 : r; return mad(mad(p, o, R * Math.cos(w)), c, R * Math.sin(w)); } });
  return F.paint(m, p => ({ col: mul(mix3(CREAM, PALE, 0.4), (i ? 0.9 : 1) * (0.95 + 0.1 * quiver(2 * p[0], 2 * p[1], 2 * p[2]))), rough: 0.29, wet: 1, part: i, grain: 7, strength: 1 }));
}
function woundLetters(F, most = 9) {   // (most: no further from the pair's middle than this)
  // a slab a letter: from its strand to the middle, a dark line between the two of a pair
  const o = []; for (let k = 0; k <= ON; k++) for (let i = 0; i < 2; i++) {
    const s = S0 + k, f = phase(s), c = mix3(lin(LETTER[i ? PAIR[letter(s)] : letter(s)]), CREAM, 0.12), P = [[0.08, 0.05], [0.02, 0.6]].map(([x, y]) => [x, y]), q = (x, y, z) => { const k = Math.min(1, most / Math.hypot(x, y)), p = cyl(i ? turned([k * x, k * y, z]) : [k * x, k * y, z], f); p[2] += s * RISE; return wound(p); };
    const V = [[P[0], 0.21], [P[1], 0.17]].flatMap(([[x, y], w]) => [[x - w, y, -0.09], [x + w, y, -0.09], [x + w, y, 0.09], [x - w, y, 0.09]].map(v => q(...v)));
    o.push(boxOf(F, V, c));
  } return F.merge(o);
}
// a slab from its eight corners, flat faces, its outer end (inside the strand) left out
function boxOf(F, V, col) {
  const mid = mul(V.reduce(add), 1 / 8), pos = [], nrm = [], idx = [];
  for (const q of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]) {
    let P = q.map(i => V[i]), n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0]))); if (dot(n, sub(mul(add(P[0], P[2]), 0.5), mid)) < 0) { P = [P[0], P[3], P[2], P[1]]; n = mul(n, -1); }
    const o = pos.length / 3; for (const p of P) { pos.push(...p); nrm.push(...norm(mad(n, norm(sub(p, mid)), 0.7))); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3);   // (its faces a little pillowed)
  }
  return F.paint(F.mesh(Float32Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }), () => ({ col, rough: 0.31, wet: 1, part: 2, grain: 7, strength: 1 }));
}

// further off: the thread a rope whose two ridges the shader paints (kind 9, uv its turns), the core one lump of eight tones
const ropeWay = n => [...Array(n + 1)].map((_, i) => spoolWay(ON * i / n));
function woundRope(F, sides, rows, r, { kind = 9, col = mix3(CREAM, PALE, 0.25) } = {}) {
  const pos = [], nrm = [], uv = [], idx = [], q = quatInv(RIGHT.q), w = sides + 1;
  for (let j = 0; j <= rows; j++) for (let k = 0; k <= sides; k++) {   // (its seam is doubled: the turns are counted round it)
    const s = S0 + ON * j / rows, f = D.path(s), v = TAU * k / sides, n = quatRot(q, add(mul(f.N, Math.cos(v)), mul(f.B, Math.sin(v))));
    pos.push(...mad(home(RIGHT, f.p), n, r)); nrm.push(...n); uv.push(((phase(s) - phase(S0)) / TAU + ((phase(S0) / TAU) % 1 + 1) % 1) / 64, k / sides);
    if (j < rows && k < sides) { const o = j * w + k; idx.push(o, o + 1, o + w + 1, o, o + w + 1, o + w); }
  }
  for (const [j, sg] of [[0, -1], [rows, 1]]) { const f = D.path(S0 + ON * j / rows), n = quatRot(q, mul(f.T, sg)), o = pos.length / 3; for (let k = 0; k <= sides; k++) { pos.push(...pos.slice(3 * (j * w + k), 3 * (j * w + k) + 3)); nrm.push(...n); uv.push(0, 0); } for (let k = 1; k < sides - 1; k++) idx.push(...(sg > 0 ? [o, o + k, o + k + 1] : [o, o + k + 1, o + k])); }
  return F.paint(F.mesh(Float32Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm), uv: Float32Array.from(uv) }), () => ({ col, rough: 0.3, wet: 1, part: kind, grain: 7, strength: 1 }));
}
const spoolLit = (F, m) => F.light(m, { reach: 3, rays: 128, thick: 2, skin: 0.03 });
function spoolModel(F) {
  // each part grows out of the same part of the level under it: a protein out of its own lump, a strand out of its own coarser one, the
  // letters out of the plain core between the strands, a tail out of its root
  const A = { lobe: lobes(F, 520), tail: tails(F, 6, 9), strand: [0, 1].map(i => woundStrand(F, i, 1, 6, 0.2)), letters: woundLetters(F) };
  const B = { lobe: lobes(F, 100, { sigma: 0.42, cell: 0.2 }), tail: tails(F, 3, 3), strand: [0, 1].map(i => woundStrand(F, i, 0.68, 3, 0.27)), core: woundRope(F, 4, 16, 0.66, { kind: 0, col: mix3(AMBER, CREAM, 0.45) }) }, C = { lobe: lumps(F, 6, 4), rope: woundRope(F, 6, 26, 1.03) };
  const under = (m, to) => F.onto(m, to, null, () => true), small = woundLetters(F, 0.6);
  A.lobe.forEach((m, i) => F.onto(m, B.lobe[i])); A.tail.forEach((m, i) => F.onto(m, B.tail[i])); A.strand.forEach((m, i) => F.onto(m, B.strand[i])); A.letters.from = Float64Array.from(small.pos); A.letters.fromN = Float32Array.from(small.nrm);
  B.lobe.forEach((m, i) => F.onto(m, C.lobe[i])); B.strand.forEach(m => F.onto(m, C.rope)); under(B.core, C.rope);
  B.tail.forEach(m => { const o = m.pos.slice(0, 3); m.from = Float64Array.from(m.pos, (v, j) => o[j % 3] + 0.05 * (v - o[j % 3])); m.fromN = Float32Array.from(m.nrm); });
  const a = F.merge([...A.lobe, ...A.tail, ...A.strand, A.letters]), l1 = F.merge([...B.lobe, ...B.tail, ...B.strand, B.core]), b = F.merge([...C.lobe, C.rope]);
  const AX = norm(D.crystal.axis), [ex, ey] = onb(AX), W4 = ropeWay(90), hub = mul(W4.reduce(add), 1 / W4.length), flatOn = (p, h) => mad(p, AX, h), tone = noise3(3);
  const mauve = p => mix3(HIST.H2A, HIST.H4, smooth(-0.4, 0.4, tone(0.35 * p[0], 0.35 * p[1], 0.35 * p[2])));
  const lump = (r, h, sides, rows) => F.paint(F.loft({ rows, sides, at: (t, w) => { const u = Math.PI * t, R = r * Math.sin(u) ** 0.7; return flatOn(mad(mad(hub, ex, R * Math.cos(w)), ey, R * Math.sin(w)), -h * Math.cos(u)); } }), p => ({ col: mul(mauve(p), 0.9), rough: 0.37, wet: 0, part: 0, grain: 7, strength: 7 }));
  const c = F.merge([lump(3.3, 3.3, 7, 4), woundRope(F, 4, 18, 1.12)]);
  const round = [[0, -3.1], [2.9, -2.9], [4.7, -2.3], [5.25, -1.35], [4.5, 0], [5.25, 1.35], [4.7, 2.3], [2.9, 2.9], [0, 3.1]], ring = F.loft({ rows: 8, sides: 8, at: (t, w) => { const [R, h] = round[Math.round(8 * t)]; return flatOn(mad(mad(hub, ex, R * Math.cos(w)), ey, R * Math.sin(w)), h); } });
  const e = F.paint(ring, p => { const q = sub(p, hub), h = dot(q, AX), R = len(mad(q, AX, -h)), slit = Math.exp(-h * h / 0.3) * smooth(4, 4.4, R); return { col: mul(mix3(mul(mauve(p), 0.88), mul(CREAM, 0.74), smooth(3.3, 4.4, R)), 1 - 0.55 * slit), rough: 0.36, wet: smooth(3.3, 4.4, R), part: 0, grain: 7, strength: 5 }; });
  const d = F.paint(F.loft({ rows: 4, sides: 5, at: (t, w) => { const u = Math.PI * t, R = 5.2 * Math.sin(u) ** 0.6; return flatOn(mad(mad(hub, ex, R * Math.cos(w)), ey, R * Math.sin(w)), -2.9 * Math.cos(u)); } }), p => { const h = Math.abs(dot(sub(p, hub), AX)); return { col: mix3(mul(CREAM, 0.66), mul(mauve(p), 0.85), smooth(1.9, 2.9, h)), rough: 0.36, wet: 0, part: 0, grain: 7, strength: 4 }; });
  const all = [a, l1, b, c, e, d].map(m => spoolLit(F, m)); spoolModel.last = F.clone(all[4]); return { mesh: all };
}

// ---- the tangle: beads on a string, crumpled along the way chromosome 4 goes through the nucleus ------------------------------------
// each spool is tried in some 60 places: from the end of the last one the thread bends as little as it can into the next one's
// beginning, 40 to 65 letters on; the best keeps to the chromosome's way, where there is room, inside the nucleus, out of the
// glade round the bare stretch and out of your sight of it. A sketch: no thicker fibre is meant
const REACH = 280, GLADE = 22, KIN = home(RIGHT, D.path(S0).p), KOUT = home(RIGHT, D.path(S0 + ON).p), rq = quatInv(RIGHT.q), TIN = quatRot(rq, D.path(S0).T), TOUT = quatRot(rq, D.path(S0 + ON).T);
const wide = s => { const f = thread(s), w = phase(s); return add(mul(f.N, Math.cos(w)), mul(f.B, Math.sin(w))); }, VIN = quatRot(rq, wide(S0)), VOUT = quatRot(rq, wide(S0 + ON));
const bez = (P, t) => { const u = 1 - t; return add(add(mul(P[0], u * u * u), mul(P[1], 3 * u * u * t)), add(mul(P[2], 3 * u * t * t), mul(P[3], t * t * t))); };
const joinUp = (p0, t0, p3, t3) => { const h = 0.36 * dist(p0, p3); return [p0, mad(p0, t0, h), mad(p3, t3, -h), p3]; };
const bent = P => { let l = 0, b = 0, o = null, d0 = null; for (let i = 0; i <= 8; i++) { const p = bez(P, i / 8); if (o) { const d = sub(p, o), n = len(d); l += n; if (d0) b = Math.max(b, Math.acos(clamp(dot(norm(d), d0), -1, 1)) / n); d0 = norm(d); } o = p; } return { l, b }; };   // (its length, its sharpest bend in radians a nanometre)
export const tangle = (() => { let T = null; return () => T || (T = weave()); })();
function weave() {
  const r = rng(404), S = [], L = [], cells = new Map(), key = p => p.map(v => Math.floor(v / 24)).join(), NC = mul(PL.cell.nucleus.at, 1e9), NR = PL.nuc.r * 1e9, way = PL.nuc.walk4.map(p => mul(p, 1e9)), j0 = way.reduce((b, p, i) => (len(p) < len(way[b]) ? i : b), 0);
  const file = (map, p, v) => { const k = key(p), l = map.get(k); if (l) l.push(v); else map.set(k, [v]); }, near = (map, p, fn) => { const c = p.map(v => Math.floor(v / 24)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const v of map.get([c[0] + i, c[1] + j, c[2] + k].join()) || []) fn(v); };
  const put = (at, q, more) => { const i = S.length; S.push({ at, q, ...more }); file(cells, at, i); return i; }, strands = new Map();
  for (let s = D.ends[0]; s <= SEND; s += 6) file(strands, D.path(s).p, [D.path(s).p, 13]);   // (the gene's own way, and the reader, keep their room)
  for (let i = -1; i <= 1; i++) file(strands, mad(D.reader.at, D.reader.dir, 7 * i), [mad(D.reader.at, D.reader.dir, 7 * i), 17]);
  for (const p of rnaWay()) file(strands, p, [p, 8.5]);
  const seat = norm([0, 1.944, 3.333]), open = p => { for (let s = -45; s <= 45; s += 9) { const v = sub(p, D.path(s).p), a = dot(v, seat); if (len(v) < GLADE) return false; if (a > 0 && len(mad(v, seat, -a)) < 15 + 0.7 * a) return false; } return true; };
  const inside = p => dist(p, NC) < NR - 14, turnTo = () => quatNorm([r() - 0.5, r() - 0.5, r() - 0.5, r() - 0.5].map(v => v * 2 * (0.4 + r())));
  function next(p0, t0, goal, last) {
    let best = null, bc = 1e9;
    for (let n = 0; n < 260 && (n < 60 || !best); n++) {
      const loose = n > 120 ? 1.5 : 1, l = RISE * (40 + 25 * r()) * (loose > 1 ? 1.35 : 1), d = norm(add(t0, mul(norm([r() - 0.5, r() - 0.5, r() - 0.5]), 1.0 * loose * r()))), p3 = mad(p0, d, 0.93 * l), t3 = norm(add(d, mul(norm([r() - 0.5, r() - 0.5, r() - 0.5]), 1.1 * loose * r())));
      const a = r() * TAU, [u, v] = onb(TIN), [U, V] = onb(t3), q = quatMul(quatBasis(U, V, t3), quatMul(quatAxis([0, 0, 1], a), quatInv(quatBasis(u, v, TIN)))), at = sub(p3, quatRot(q, KIN));
      if (!inside(at) || !open(at)) continue;
      const P = joinUp(p0, t0, p3, t3), B = bent(P); if (B.b > 0.17 * loose) continue;
      let ok = true, crowdN = 0; near(cells, at, i => { const e = dist(S[i].at, at); if (e < 11.5) ok = false; crowdN += e < 24 ? 1 : 0; }); if (!ok) continue; near(strands, at, ([p, d0]) => { if (dist(p, at) < d0) ok = false; }); if (!ok) continue;
      for (let i = 1; i < 6 && ok; i++) { const c = bez(P, i / 6); if (dist(c, p0) > (last < 0 ? 24 : 9) && !open(c)) { ok = false; break; } near(cells, c, j => { if (dist(S[j].at, c) < (j === last ? 5.6 : 7)) ok = false; }); near(strands, c, ([p, d0]) => { if (dist(p, c) < 0.6 * d0 && dist(p, c) > 0.01 && dist(p0, p) > 8) ok = false; }); }
      if (!ok) continue;
      // (room to go on: straight ahead of its far end)
      const out = add(at, quatRot(q, KOUT)), tout = quatRot(q, TOUT), ahead = mad(out, tout, 15); if (!inside(ahead)) continue; let shut = 0; near(cells, ahead, i => { if (dist(S[i].at, ahead) < 9) shut++; });
      const w = sub(goal, at), c = 5 * B.b + 0.7 * crowdN + 1.2 * shut + (len(w) / 60) ** 2 - 0.6 * dot(tout, norm(w)) + 0.4 * r() + (open(ahead) ? 0 : 3);
      if (c < bc) { bc = c; best = { q, at, P, out, tout }; }
    }
    return best;
  }
  // along the way from node a by step d, until it has gone out of reach; how many spools to a nanometre of the way
  function run(p0, t0, pts, count, first) {
    const D0 = [0]; for (let i = 1; i < pts.length; i++) D0.push(D0[i - 1] + dist(pts[i], pts[i - 1])); const L0 = D0[D0.length - 1], goal = u => { const x = u * L0; let i = 1; while (i < pts.length - 1 && D0[i] < x) i++; return mix3(pts[i - 1], pts[i], clamp((x - D0[i - 1]) / (D0[i] - D0[i - 1]))); };
    const from = S.length, trail = [{ p0, t0, last: first }]; let undone = 0, most = 0;
    for (let n = 0; n < count; n++) {
      const e = trail[n], g = goal((n + 1) / count), sway = 80 * Math.min(1, n / 30), o = next(e.p0, e.t0, [0, 1, 2].map(k => g[k] + sway * Math.sin(0.11 * n * (1 + 0.37 * k) + 2.1 * k + from)), e.last);
      if (o) { const i = put(o.at, o.q); L.push({ P: o.P, a: e.last, b: i }); trail[n + 1] = { p0: o.out, t0: o.tout, last: i }; most = Math.max(most, n + 1); continue; }
      if (++undone > 400) return n;
      const back = Math.min(n, 2 + (undone % 9)); S.length -= back; L.length -= back; trail.length = n - back + 1; for (const l of cells.values()) for (let j = l.length - 1; j >= 0; j--) if (l[j] >= S.length) l.splice(j, 1); n -= back + 1;   // (a dead end: some steps back, and another way)
    }
    return count;
  }
  const A = put(RIGHT.at, RIGHT.q, { mine: 1 }), B = put(LEFT.at, LEFT.q, { mine: 1 }), end = s => D.path(s), log = [];
  const pass = (i, d) => { const o = []; for (let j = i; j >= 0 && j < way.length; j += d) { o.push(way[j]); if (o.length > 1 && len(way[j]) > REACH) break; } return o; };
  const e1 = end(SEND), e0 = end(D.ends[0]);
  log.push(run(e1.p, e1.T, [e1.p, ...pass(j0 + 1, 1)], 340, -1), run(e0.p, mul(e0.T, -1), [e0.p, ...pass(j0 - 1, -1)], 340, -2));
  const R2 = REACH, others = []; for (let j = 0; j < way.length; j++) if (Math.abs(j - j0) > 6 && len(way[j]) < R2) { const q = []; let k = j - 1; q.push(way[k]); for (k = j; k < way.length && len(way[k]) < R2; k++) q.push(way[k]); q.push(way[k]); others.push(q); j = k; }
  for (const q of others) { const c = q.map(p => (inside(mul(p, 1)) ? p : add(NC, mul(norm(sub(p, NC)), NR - 30)))), l = c.slice(1).reduce((t, p, i) => t + dist(p, c[i]), 0); log.push(run(c[0], norm(sub(c[1], c[0])), c, Math.round(0.5 * l), -3)); }
  return { S, L, log };
}
// ---- the reader, 5FLM: twelve proteins as one body in three close greens, the strands it holds apart, and the copy it makes ----------
const GREEN = [lin('#9fcabb'), lin('#b6d6c3'), lin('#8cbcb6')], CORAL = lin('#f29b80');
function rnaWay() {   // the copy: the structure's fourteen letters, then some 25 nm of slack, out of the side it leaves by
  const { to } = LIE(), P = RD.P.map(q => to(q.slice(1))).reverse(), out = norm(sub(P[P.length - 1], to([0, 0, 0]))), d = norm(add(mul(out, 1), mul(norm([-0.35, 0.1, 0.9]), 0.6))), [a, b] = onb(d), r = noise3(31); let p = P[P.length - 1];
  for (let i = 1; i <= 34; i++) { const u = i * 0.72, k = Math.min(1, i / 8); p = add(p, mul(norm(add(mad(d, [0, -1, 0], 0.012 * i), add(mul(a, k * 1.5 * r(0.21 * u, 3, 1)), mul(b, k * 1.5 * r(0.21 * u, 9, 5))))), 0.72)); P.push(p); }
  return evened(P, 3);
}
function readerModel(F) {
  const { to } = LIE(), A = []; let i = 0; RD.who.forEach(([c, n]) => { for (let k = 0; k < n; k++, i++) A.push({ p: to(mul([RD.p[3 * i], RD.p[3 * i + 1], RD.p[3 * i + 2]], 0.01)), r: 0.42, c: c === 0 ? 0 : c === 1 ? 1 : 2 }); });
  const g = new Map(), key = p => p.map(v => Math.floor(v / 1.2)).join(); for (const a of A) { const k = key(a.p), l = g.get(k); if (l) l.push(a); else g.set(k, [a]); }
  const hue = p => { const w = [0, 0, 0], c = p.map(v => Math.floor(v / 1.2)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const a of g.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) w[a.c] += Math.exp(-(dist(a.p, p) ** 2) / 0.25); const s = w[0] + w[1] + w[2] || 1; return mottled([0, 1, 2].reduce((o, k) => mad(o, GREEN[k], w[k] / s), [0, 0, 0]), p, 0.9); };
  const body = (tris, sigma, cell, thin = 0) => F.paint(carved(F, F.atoms((thin ? A.map(a => ({ p: a.p, r: a.r - thin })) : A).map(({ p, r }) => ({ p, r })), { sigma }), cell, tris, { lip: 4 }), p => ({ col: hue(p), rough: 0.45, wet: 0, part: 0, grain: 7, strength: 7 }));
  // the two strands where they are apart: from the last pair behind to the first before
  const end = (s, k) => { const q = rungAt(s), f = thread(s), w = phase(s), p = strandAt(BB.P, k, w); return mad(mad(mad(f.p, f.N, p[0]), f.B, p[1]), f.T, p[2]); }, T = RD.T.filter(q => q[0] >= 13 && q[0] <= 25).reverse().map(q => to(q.slice(1))), mid = add(thread(324).p, mul(norm(sub(thread(324).p, to([0, 0, 0]))), 0.7));
  const apart = [evened([end(OPEN[0] - 2, 0), end(OPEN[0] - 1, 0), end(OPEN[0], 0), mid, end(OPEN[1], 0), end(OPEN[1] + 1, 0), end(OPEN[1] + 2, 0)], 1), evened([end(OPEN[0] - 1, 1), ...T, end(OPEN[1] + 1, 1)], 2)];
  const strands = (sides, rows) => apart.map((P, k) => F.paint(F.sweep(P, { sides, rows, section: () => 0.2, taper: 0.1 }), () => ({ col: mul(mix3(CREAM, PALE, 0.4), k ? 0.9 : 1), rough: 0.29, wet: 1, part: k, grain: 7, strength: 1 })));
  const W = rnaWay(), copy = (sides, rows, tabs) => {
    const m = F.sweep(W, { sides, rows, section: u => 0.3 + 0.04 * Math.cos(TAU * u * 46), taper: 0.2 }), o = [F.paint(m, p => ({ col: mottled(CORAL, p, 2), rough: 0.32, wet: 1, part: 0, grain: 7, strength: 1 }))];
    if (tabs) for (let j = 2; j < W.length - 1; j++) { const p = W[j], t = norm(sub(W[j + 1], W[j - 1])), [u, v] = onb(t), a = 0.62 * j, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), c = cross(t, d), q = (x, y, z) => mad(mad(mad(p, d, x), c, y), t, z); o.push(boxOf(F, [[0.2, 0.2], [0.78, 0.17]].flatMap(([x, y]) => [[-y, -0.1], [y, -0.1], [y, 0.1], [-y, 0.1]].map(([b, e]) => q(x, b, e))), mul(mix3(CORAL, WARM, 0.35), 0.95))); }
    return o;
  };
  const M = [F.merge([body(6000, 0.36, 0.26), ...strands(6, 16), ...copy(6, 90, 1)]), F.merge([body(1150, 0.42, 0.34, 0.04), ...strands(4, 8), ...copy(4, 44, 1)]), F.merge([body(230, 0.52, 0.42, 0.12), ...copy(3, 9, 0)])];
  const c = D.reader.at; return { mesh: M.map(m => F.moved(F.light(m, { reach: 5, rays: 96, thick: 3, skin: 0.04 }), p => sub(p, c))), crowds: { 'dna.readers': F.crowd([{ p: c, q: [0, 0, 0, 1] }], { of: 'dna.reader' }) } };
}

// the thread between the spools, and the gene's own way, as numbers for the set: 18 a piece. Four points of a bent line (the first in
// hundredths of a nanometre, the others from it), a direction to count its turn from (hundredths), the turn at its start
// (thousandths) and in all (hundredths; with the pitch as near 10.5 letters as lets both ends meet), and where it lies: 0
// between spools, 1 the bare stretch, 2 the rest of the gene's own way, 3 between spools but close by
function threads() {
  const T = tangle(), out = [], more = [], piece = (P, v0, v1, letters, where) => {
    const tan = t => norm(sub(bez(P, Math.min(1, t + 0.01)), bez(P, Math.max(0, t - 0.01)))), ts = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(tan);
    let ref = null, best = -1; for (const c of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.7, 0.7, 0], [0.7, 0, 0.7], [0, 0.7, 0.7], [0.7, -0.7, 0], [0.7, 0, -0.7], [0, 0.7, -0.7]].map(norm)) { const m = Math.min(...ts.map(t => len(cross(c, t)))); if (m > best) { best = m; ref = c; } }
    const ang = (v, t) => { const n = norm(mad(ref, t, -dot(ref, t))), b = cross(t, n); return Math.atan2(dot(v, b), dot(v, n)) / TAU; }, w0 = ang(v0, ts[0]), want = letters / TURN, w1 = v1 ? ang(v1, ts[6]) : w0 + want, turns = w1 - w0 + Math.round(want - (w1 - w0));
    out.push(...P[0].map(v => Math.round(100 * v)), ...[1, 2, 3].flatMap(i => sub(P[i], P[0]).map(v => Math.round(100 * v))), ...ref.map(v => Math.round(100 * v)), Math.round(1000 * w0), Math.round(100 * turns), where);
    if (where > 2) for (let i = 1, n = Math.round(letters); i < n; i++) {   // (close by, its rungs too; what they spell is borrowed from the gene)
      const t = i / n, f = tan(t), N = norm(mad(ref, f, -dot(ref, f))), w = (w0 + turns * t) * TAU, x = add(mul(N, Math.cos(w)), mul(cross(f, N), Math.sin(w)));
      more.push(rungOf(bez(P, t), f, x, SEQ[(37 * out.length + i) % SEQ.length]));
    }
  };
  for (let [a, b, w] of [[D.bare[0], D.bare[1], 1], [S0 + ON, SEND, 2], [D.ends[0], D.bare[0] - ON, 2]]) { const n = Math.round((b - a) / 19); for (let i = 0; i < n; i++) { const s = mix(a, b, i / n), e = mix(a, b, (i + 1) / n), f = thread(s), g = thread(e), h = dist(f.p, g.p) / 3; if (s < OPEN[1] && e > OPEN[0]) continue; piece([f.p, mad(f.p, f.T, h), mad(g.p, g.T, -h), g.p], wide(s), wide(e), e - s, w); } }
  for (const l of T.L) { const A = T.S[l.a], v0 = A ? quatRot(A.q, VOUT) : l.a === -1 ? wide(SEND) : l.a === -2 ? wide(D.ends[0]) : [0, 1, 0.1]; piece(l.P, v0, quatRot(T.S[l.b].q, VIN), bent(l.P).l / RISE, Math.min(...[0, 0.5, 1].map(t => len(bez(l.P, t)))) < 40 ? 3 : 0); }
  return { out, more };
}

// what the nucleus shows of all this before it is there: the tangle from straight above, as wide as the chromatin's own ball
function fromAbove(F, R = 280) {
  const T = tangle(), hub = spoolModel.last, rope = T.L.map(l => F.paint(F.sweep([0, 0.25, 0.5, 0.75, 1].map(t => bez(l.P, t)), { sides: 4, rows: 4, section: () => 1.2, taper: 0 }), () => ({ col: mul(CREAM, 0.86), rough: 0.3 })));
  return F.tile([...T.S.map(q => F.moved(hub, p => add(q.at, quatRot(q.q, p)))), ...rope].filter(m => m), { size: 512, box: [-R, -R, R, R], ss: 2, ao: 0.7, back: lin('#3b3168') });
}

// what must be right, measured on what is built: the turns' ways, the pairing, the letters
function proofs() {
  const out = [], note = (ok, say) => out.push({ ok, say }), P = (s, i) => { const f = thread(s), p = strandAt(BB.P, i, phase(s)); return mad(mad(mad(f.p, f.N, p[0]), f.B, p[1]), f.T, p[2]); };
  let least = 9, most = 0; for (let s = D.bare[0]; s < D.bare[1]; s++) { const f = thread(s), a = sub(P(s, 0), f.p), b = sub(P(s + 1, 0), thread(s + 1).p), w = Math.atan2(dot(cross(a, b), f.T), dot(a, b)) / D2R; least = Math.min(least === 9 ? 99 : least, w); most = Math.max(most, w); }
  note(least > 27 && most < 42, `the double helix turns to the right, ${least.toFixed(1)} to ${most.toFixed(1)} degrees a letter on the bare stretch (${TURN} letters a turn: ${(360 / TURN).toFixed(1)})`);
  const wind = S => { let w = 0; const k = [...Array(ON + 1)].map((_, i) => home(S, D.path(S.back ? S.s1 - i : S.s0 + i).p)), ax = norm(D.crystal.axis), flat0 = k.map(p => mad(p, ax, -dot(p, ax))); let c = mul(flat0.reduce(add), 1 / k.length); for (let n = 0; n < 200; n++) { const R = flat0.reduce((t, p) => t + dist(p, c), 0) / k.length; c = mul(flat0.reduce((o, p) => add(o, mad(p, norm(sub(p, c)), -R)), [0, 0, 0]), 1 / k.length); } const flat_ = p => { const d = sub(p, c); return mad(d, ax, -dot(d, ax)); }; for (let i = 0; i < ON; i++) { const a = flat_(k[i]), b = flat_(k[i + 1]); w += Math.atan2(dot(cross(a, b), ax), dot(a, b)); } return { turns: w / TAU, rise: dot(sub(k[ON], k[0]), ax) }; };
  for (const [n, S] of [['right', RIGHT], ['left', LEFT]]) { const q = wind(S); note(q.turns * q.rise < 0 && Math.abs(q.turns) > 1.6 && Math.abs(q.turns) < 1.85, `round the ${n} spool the thread goes ${Math.abs(q.turns).toFixed(2)} turns, left-handed`); }
  let other_ = 0; for (let s = D.ends[0]; s <= SEND; s++) { const g = rungAt(s), L = letter(s); if ((g.of === 'AT') !== (L === 'A' || L === 'T') || PAIR[PAIR[L]] !== L) other_++; }
  note(!other_ && SEQ.length === 640, `${SEND - D.ends[0] + 1} letters spelt with their partners, ${other_} wrong`);
  const near = dist(P(10, 0), P(7, 1)); note(near > 0.9 && near < 2.2, `across the narrow groove the strands are ${near.toFixed(2)} nm apart`);
  const f = rungAt(0), y = quatRot(f.q, [1, 0, 0]), eye = norm([0, 1.944, 3.333]); note(dot(y, eye) > 0.9, `the first copied letter's pair (${letter(0)} with ${PAIR[letter(0)]}) turns its wide side to you (${(Math.acos(Math.min(1, dot(y, eye))) / D2R).toFixed(0)} degrees off)`);
  const T = tangle(); let gap = 0, apart = 1e9; for (const l of T.L) { const B = T.S[l.b], A = T.S[l.a]; gap = Math.max(gap, dist(l.P[3], add(B.at, quatRot(B.q, KIN))), A ? dist(l.P[0], add(A.at, quatRot(A.q, KOUT))) : 0); }
  for (let i = 0; i < T.S.length; i++) for (let j = 0; j < i; j++) apart = Math.min(apart, dist(T.S[i].at, T.S[j].at)); note(gap < 1e-6 && apart > 11.4, `${T.S.length} spools, ${T.L.length} links: every link starts and ends on its spools' thread; the closest two ${apart.toFixed(1)} nm apart`); return out;
}
export const parts = { rung, rungAt, rungModel, lobes, tails, woundStrand, woundLetters, spoolModel, bez, wide, threads, readerModel, rnaWay, LIE, RD };
const LACQUER = { family: 'lacquer', grain: 7, uniforms: { uGrainK: { value: 1.1 }, uGrainA: { value: 0.08 } } };
const RUNG = [{ tris: 1700, px: 360 }, { tris: 500, px: 215 }, { tris: 140, px: 50 }];
const SEEN = ['a wide and a narrow groove at once', 'two backbones of linked units, one skin from joint to joint', 'letters as slabs with one or two rings, dark air between neighbours', 'two bonds between A and T, three between G and C', 'it turns to the right: lying across, the strands in front fall to the right'];
export default { file: 'dna', unit: 1e-9, uses: ['../sets/places-data.js'], sun: null, models: {
  'dna.helix': {   // the rung with A and T, and every rung's place on the thread
    mat: LACQUER, close: { px: 440, seat: 1.39, Z: -8.3 }, levels: RUNG, seen: SEEN,
    build(F) {
      const r = rng(7), S = []; for (let s = D.bare[0]; s <= D.bare[1]; s++) S.push(s); for (let s = 188; s <= SEND; s++) if (s < OPEN[0] || s > OPEN[1]) S.push(s); for (let s = -326; s <= -258; s++) S.push(s);
      const all = [...S.map(s => ({ ...rungAt(s), s })), ...threads().more].map(({ s = 999, ...g }) => { const v = 0.95 + 0.05 * r(); return { ...g, win: [s >= D.bare[0] && s <= D.bare[1] ? 99 : 98, -99], tint: [v, v * (0.985 + 0.015 * r()), v * (0.96 + 0.04 * r())] }; }), of = k => F.crowd(all.filter(g => g.of === k), { of: k === 'AT' ? 'dna.helix' : 'dna.helix.gc' });
      return { ...rungModel(F, 'A'), checks: proofs(), crowds: { 'dna.rungs.at': of('AT'), 'dna.rungs.gc': of('GC') } };
    },
  },
  'dna.spool': {
    mat: { family: 'lacquer', cut: 'cap', gloss: 0, crowd: false, grain: 7, uniforms: { uGrainA: { value: 0.08 } } }, close: { px: 900, seat: 1.39, Z: -7.9 },
    levels: [{ tris: 12300, px: 520 }, { tris: 2600, px: 330 }, { tris: 620, px: 200 }, { tris: 210, px: 110 }, { tris: 120, px: 52 }, { tris: 32, px: 8 }],
    seen: ['eight proteins in four tones, each a lobe of its own', 'nearly two turns of the thread, a slit between them', 'both grooves on the thread', 'its two ends apart', 'tails that reach out past the thread'],
    build(F) {
      const T = tangle(), r = rng(21), g = new Map(), k = p => p.map(v => Math.floor(v / 30)).join(); for (const s of T.S) g.set(k(s.at), (g.get(k(s.at)) || 0) + 1);
      return { ...spoolModel(F), maps: { 'chrom.far': fromAbove(F) }, anchors: { 'dna.threads': threads().out }, crowds: { 'dna.spools': F.crowd(T.S.map(s => { const w = r() - 0.5, v = s.mine ? 1 : 0.9 + 0.1 * r(); return { p: s.at, q: s.q, tint: s.mine ? [1, 1, 1] : [v * (1 + 0.07 * Math.min(0, w)), v * 0.99, v * (1 - 0.09 * Math.max(0, w))], ao: Math.max(0.72, 1.04 - 0.05 * (g.get(k(s.at)) || 1)) }; }), { of: 'dna.spool' }) } };
    },
  },
  'dna.reader': {
    mat: { family: 'lacquer', cut: 'cap', grain: 7, uniforms: { uGrainA: { value: 0.08 } } }, close: { px: 500, seat: 1.39, Z: -7.7 },
    levels: [{ tris: 8000, px: 260 }, { tris: 2150, px: 80 }, { tris: 310, px: 12 }],
    seen: ['a deep cleft between two jaws', 'the thread in at one end and out at the other', 'its copy, trailing'],
    build: F => readerModel(F),
  },
  'dna.helix.gc': { mat: LACQUER, close: { px: 440, seat: 1.39, Z: -8.3 }, levels: RUNG, seen: SEEN, build: F => rungModel(F, 'G') },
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
