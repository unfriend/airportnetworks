// The DNA of "All the way in 3", eighth part: one letter of the double helix with its partner and both strands' share, down to its atoms, for the
// last of the fall. The places of its heavy atoms are measured: PDB 1BNA (Drew and others 1981; CC0), its ten inner pairs averaged about the axis
// (dna-shapes.mjs, back and base), laid on the story's own screw, 10.5 letters a turn and 0.34 nm a letter: B-DNA. Its bonds come out within 0.009 nm of the
// textbook's (proofs). Each atom is a ball of its own radius (van der Waals: P 0.18 nm, C 0.17, N 0.155, O 0.152), melted a little into its neighbours.
// The same skin has a second shape, `from`: the smooth one that stands there before it, two ribbons and flat plates as large as the bases' rings
// (dna-carve.mjs). So the ribbon gives way to its atoms corner by corner, with no pop (sets/helix.js says when).
// One geometry for all four letters: a purine (A or G) on the first strand and a pyrimidine (T or C) on the second; the story turns it over about its
// dyad, x, where they stand the other way round, and draws in the one atom group a letter has not: G's amino group (N2), T's methyl group (C7).
import { SHAPES } from './dna-shapes.mjs';
import { RISE, W } from './dna-way.mjs';
import { CREAM, PURINE, PYRIMIDINE, strandFrame, ribbonOf, plateAt, plateFrame, plateCorners } from './dna-carve.mjs';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, clamp, oct } from '../../../../tools/forms/math.mjs';

const BALL = { P: 0.18, O: 0.152, N: 0.155, C: 0.17 }, SOFT = 0.028, ball = k => BALL[k[0]] * 0.985;
export const screw = (p, j) => { const c = Math.cos(W * j), s = Math.sin(W * j); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2] + RISE * j]; }, dyad = p => [p[0], -p[1], -p[2]];
// what only one of the two of a kind has
export const AMINO = SHAPES.base.G.N2, METHYL = SHAPES.base.T.C7, OUT_N2 = norm(sub(AMINO, PURINE.C2)), OUT_C7 = norm(sub(METHYL, PYRIMIDINE.C5));
const list = (o, t = p => p) => Object.entries(o).map(([k, p]) => ({ p: t(p), r: ball(k), k }));
// ---- the soft skins: a strand is one skin without an end, a base one of its own. The distance to so many balls, melted together over SOFT nm (it never
// grows faster than the way one goes, so no cell of the net is lost)
const balls = L => { const cell = 0.4, H = new Map(), key = (i, j, k) => i + 4096 * (j + 4096 * k), at = v => Math.floor(v / cell) + 2048; L.forEach((a, i) => { const k = key(...a.p.map(at)); if (H.has(k)) H.get(k).push(i); else H.set(k, [i]); });
  const c = [0, 1, 2].map(k => (Math.min(...L.map(a => a.p[k])) + Math.max(...L.map(a => a.p[k]))) / 2), rad = Math.max(...L.map(a => dist(a.p, c))) + 0.25;
  const f = (x, y, z) => { let q = 0, d0 = 9; const i = at(x), j = at(y), k = at(z), D = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) for (const n of H.get(key(i + a, j + b, k + e)) || []) { const A = L[n], d = Math.hypot(x - A.p[0], y - A.p[1], z - A.p[2]) - A.r; D.push(d); if (d < d0) d0 = d; } if (d0 > 0.22) return Math.min(d0, 0.23); for (const d of D) q += Math.exp((d0 - d) / SOFT); return d0 - SOFT * Math.log(q); };
  return { k: 'p', f, c, rad, tag: undefined, lip: 1.3 }; };
const strand = (F, a, b) => balls(Array.from({ length: b - a + 1 }, (_, i) => a + i).flatMap(j => list(SHAPES.back, p => screw(p, j))));
const base = (F, own, more) => balls([...list(own), ...(more ? list(more) : [])]);
const P3 = (a, i) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]];
// a net's corners laid on a skin f from outside and spread evenly over it (each to the middle of its neighbours, along the skin; of two, along the line from the one to the other). near(i, P): those neighbours' places
const slope = (f, p) => { const h = 0.002, g = [0, 1, 2].map(k => { const a = [...p], b = [...p]; a[k] += h; b[k] -= h; return f(...a) - f(...b); }); return norm(g); };
// dense(p): how close together they shall lie at p
function lay(f, P, near, rounds, hold = 0.5, dense = () => 1) {
  for (let r = 0; r < rounds; r++) P = P.map((p, i) => { const L = near(i, P), w = L.map(q => dense(mul(add(p, q), 0.5))), g = slope(f, p), d = sub(mul(L.map((q, k) => mul(q, w[k])).reduce(add), 1 / w.reduce((a, b) => a + b)), p), c = L.length === 2 ? norm(sub(L[1], L[0])) : null, t = c ? mul(c, dot(c, d)) : mad(d, g, -dot(d, g)); let q = mad(p, t, hold); for (let e = 0; e < 3; e++) q = mad(q, slope(f, q), -f(...q)); return q; });
  return P;
}
// (flat faces between corners that lie on a round skin cut its rounds off: each corner stands out by half of what its edges lose, so a plain level is as thick as a fine one)
const full = (f, P, near) => P.map((p, i) => { const L = near(i, P); let s = 0; for (const q of L) s += Math.max(0, -f(...mul(add(p, q), 0.5))); return mad(p, slope(f, p), 0.6 * s / L.length); });
const inward = (f, p, d, far) => { let h = 0; while (h < far && f(...mad(p, d, h)) > 0.002) h += Math.max(0.002, 0.7 * f(...mad(p, d, h))); return mad(p, d, h); };
// ---- a strand's share of one letter: rings from the letter to the next, the last the first one's of the next letter, corner for corner
const FROM = 0, LIP = 0.004;   // (LIP: so far, in nanometres, its two end rings run over the neighbours': the file rounds every corner, and a pixel of what lies behind would show between two that only meet)
function strandNet(F, rings, sides) {
  const f = F.compile(strand(F, -3, 3)), at = j => FROM + j / rings, A = Array.from({ length: sides }, (_, k) => (k + 0.5) / sides * TAU), G = [], S = [];
  for (let j = 0; j < rings; j++) { const fr = strandFrame(at(j)), c = mad(fr.p, fr.out, -0.12); for (const w of A) { const d = norm(add(mul(fr.c, Math.cos(w)), mul(fr.out, Math.sin(w)))); G.push(inward(f, mad(c, d, 0.62), mul(d, -1), 0.6)); S.push(ribbonOf(at(j), w)); } }
  const id = (j, k) => j * sides + (k + sides) % sides, on = (P, j, k) => (j < 0 ? screw(P[id(j + rings, k)], -1) : j >= rings ? screw(P[id(j - rings, k)], 1) : P[id(j, k)]);
  const near = (i, P) => { const j = Math.floor(i / sides), k = i % sides; return [on(P, j - 1, k), on(P, j + 1, k), on(P, j, k - 1), on(P, j, k + 1)]; };
  const Q = full(f, lay(f, G, near, 110, 0.5, p => 0.8 + (rings > 9 ? 2.2 : rings > 6 ? 1.2 : 0) * clamp((Math.hypot(p[0], p[1]) - 0.72) / 0.35)), near);   // (closest round the phosphates, which stand out)
  const pos = [], from = [], nrm = [], fromN = [], idx = [];
  for (let j = 0; j <= rings; j++) for (let k = 0; k < sides; k++) { const lip = mul(strandFrame(at(j)).d, j === 0 ? -LIP : j === rings ? LIP : 0), q = ribbonOf(at(j), A[k]).map((v, i) => (i ? v : add(v, lip))), p = add(on(Q, j, k), lip); pos.push(...p); nrm.push(...slope(f, p)); from.push(...q[0]); fromN.push(...q[1]); }
  for (let j = 0; j < rings; j++) for (let k = 0; k < sides; k++) quad(pos, idx, id(j, k), id(j, k + 1), id(j + 1, k + 1), id(j + 1, k), from, fromN);
  return netOf(F, pos, nrm, idx, from, fromN);
}
// (a quad is parted along its shorter side; it faces the way the smooth shape does, where no corner lies out of line)
function quad(pos, idx, a, b, c, d, from, fromN) { const p = i => P3(pos, i), t = dist(p(a), p(c)) <= dist(p(b), p(d)) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]; for (const q of t) tri(idx, ...q, from, fromN); }
function tri(idx, a, b, c, from, fromN) { const p = i => P3(from, i), g = cross(sub(p(b), p(a)), sub(p(c), p(a))), n = add(add(P3(fromN, a), P3(fromN, b)), P3(fromN, c)); idx.push(...(dot(g, n) < 0 ? [a, c, b] : [a, b, c])); }
const netOf = (F, pos, nrm, idx, from, fromN) => Object.assign(F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }), { uv: new Float32Array(2 * pos.length / 3), from: Float64Array.from(from), fromN: Float32Array.from(fromN) });
// ---- a base: so many corners round its rim, in rows from the one face to the other, and each face's middle
const LAT = n => Array.from({ length: n }, (_, k) => (64 - 128 * k / (n - 1)) * TAU / 360);
function baseNet(F, b, corners, rows) {
  const f = F.compile(base(F, b.own)), g = F.compile(base(F, b.own, b.more)), E = plateFrame(b.big), W0 = plateCorners(b.big, corners), P = [], S = [], n = corners, put = (x, y, z) => add(E.c, add(add(mul(E.e1, x), mul(E.e2, y)), mul(E.n, z)));
  for (const l of LAT(rows)) for (const w of W0) { const d = add(mul(E.e1, Math.cos(w)), mul(E.e2, Math.sin(w))), z = 0.16 * Math.sin(l); P.push(inward(f, add(put(0, 0, z), mul(d, 0.85)), mul(d, -1), 0.8)); S.push(plateAt(put(E.r(w) * Math.cos(w) * Math.cos(0.72 * l), E.r(w) * Math.sin(w) * Math.cos(0.72 * l), 0.112 * Math.sin(0.72 * l)), b.big)); }   // (0.72: its outer rows on the plate's edges, so that it is as square as the piece it follows)
  for (const s of [1, -1]) { P.push(inward(f, put(0, 0, s * 0.4), mul(E.n, -s), 0.4)); S.push(plateAt(put(0, 0, s * 0.112), b.big)); }
  const id = (l, k) => l * n + (k + n) % n, top = rows * n, near = (i, Q) => { if (i >= top) return [Q[i]]; const l = Math.floor(i / n), k = i % n; return [Q[id(l, k - 1)], Q[id(l, k + 1)]]; };   // (spread round the rim alone: its rows keep their heights)
  const Q = lay(f, P, near, 24, 0.35), pos = [], nrm = [], idx = [], share = [], from = S.flatMap(q => q[0]), fromN = S.flatMap(q => q[1]);
  // (the group only one of the two has: every corner it would swallow goes out along its bond until it is on it. share: how far, of 0.3 nm)
  for (const p of Q) { let h = 0; while (h < 0.3 && g(...mad(p, b.out, h)) < -0.001) h += 0.003; const q = h > 0.008 ? mad(p, b.out, h) : p; share.push(h > 0.008 ? h / 0.3 : 0); pos.push(...q); nrm.push(...slope(g, q)); }
  const B = Q.flat();
  for (let l = 0; l + 1 < rows; l++) for (let k = 0; k < n; k++) quad(B, idx, id(l, k), id(l, k + 1), id(l + 1, k + 1), id(l + 1, k), from, fromN);
  for (let k = 0; k < n; k++) { tri(idx, top, id(0, k), id(0, k + 1), from, fromN); tri(idx, top + 1, id(rows - 1, k), id(rows - 1, k + 1), from, fromN); }
  const m = netOf(F, pos, nrm, idx, from, fromN); for (let i = 0; i < share.length; i++) m.uv[2 * i] = Math.min(1, share[i]); return m;
}
const PU = { own: PURINE, more: { N2: AMINO }, out: OUT_N2, big: 1 }, PY = { own: PYRIMIDINE, more: { C7: METHYL }, out: OUT_C7, big: 0 };
const parts = (F, [rings, sides, big, small, rows]) => ({ back: strandNet(F, rings, sides), pu: baseNet(F, PU, big, rows), py: baseNet(F, PY, small, rows) });
// ---- its colours. A strand: cream, its phosphates (P and the two free oxygens) told by kind.y (the story warms them), its other oxygens a touch deeper.
// A base: the letter's own colour comes from the story; here only what one atom has more or less of it
const near = (L, p) => { const w = L.map(a => Math.exp(-((dist(a.p, p) - a.r) ** 2) / 0.0016) + 1e-9), s = w.reduce((a, b) => a + b); return f => L.reduce((o, a, i) => o + f(a.k) * w[i], 0) / s; };
function coloured(F, q) {
  const S = [-1, 0, 1, 2].flatMap(j => list(SHAPES.back, p => screw(p, j))), PU = [...list(PURINE), ...list({ N2: AMINO })], PY = [...list(PYRIMIDINE), ...list({ C7: METHYL })];
  F.paint(q.back, p => { const w = near(S, p); return { col: mul(CREAM, 1 - 0.14 * w(k => (k === "O5'" || k === "O3'" || k === "O4'" ? 1 : 0))), rough: 0.8, wet: clamp(w(k => (k === 'P' || k === 'OP1' || k === 'OP2' ? 1 : 0))), part: 0, grain: 0, strength: 0 }; });
  for (const [m, L, part] of [[q.pu, PU, 2], [q.py, PY, 3]]) F.paint(m, p => { const w = near(L, p), v = 1 - 0.13 * w(k => (k[0] === 'N' && k !== 'N9' ? 1 : 0)) - 0.05 * w(k => (k[0] === 'O' ? 1 : 0)); return { col: [v, v, v], rough: 0.8, wet: 0, part, grain: 0, strength: 0 }; });
  return q;
}
// turned over onto the second strand; its backbone's share then runs from the letter to the next as well
const turned = (F, m, on = 0) => { const t = p => screw(dyad(p), on), r = v => { const c = Math.cos(W * on), e = Math.sin(W * on); return [v[0] * c + v[1] * e, v[0] * e - v[1] * c, -v[2]]; }, o = F.moved(m, t), all = (A, f, T) => { const q = new T(A.length); for (let i = 0; i < A.length; i += 3) q.set(f([A[i], A[i + 1], A[i + 2]]), i); return q; }; if (m.from) { o.from = all(m.from, t, Float64Array); o.fromN = all(m.fromN, r, Float32Array); } if (m.bent) o.bent = all(m.bent, r, Float32Array); return o; };
// (over: the large base on the second strand)
const whole = (F, q, over) => F.merge([q.back, turned(F, q.back, 1), ...(over ? [turned(F, q.pu), q.py] : [q.pu, turned(F, q.py)])].map(m => { const c = F.clone(m); delete c.bent; return c; }));
const smoothed = (F, m) => { const o = F.clone(m); o.pos = Float64Array.from(m.from); o.nrm = Float32Array.from(m.fromN); return o; };
const row = (F, m, a, b) => { const o = []; for (let j = a; j <= b; j++) o.push(F.moved(m, p => screw(p, j))); return o; };

// ---- the light that reaches a corner among its neighbours: how open it lies (ao; sun: the same as a smooth thing), and which way (bent: for the key light's own shade)
function lightOf(F, m, B, rays, reach) {
  const n = m.pos.length / 3, ao = new Float32Array(n), bent = new Float32Array(3 * n), H = F.golden(rays);
  for (let i = 0; i < n; i++) {
    const p = P3(m.pos, i), N = P3(m.nrm, i), o = mad(p, N, 0.012); let s = 0, all = 0; const b = [0, 0, 0];
    for (const d of H) { const c = dot(d, N); if (c <= 0.02) continue; all += c; const t = B.ray(o[0], o[1], o[2], d[0], d[1], d[2], reach, false), k = t < reach ? (t / reach) ** 2 : 1; s += c * k; const far = t < reach ? 0 : 1; for (let e = 0; e < 3; e++) b[e] += far * c * d[e]; }
    ao[i] = s / all; bent.set(norm(len(b) > 1e-6 ? b : N), 3 * i);
  } return { ao, bent };
}
export const NETS = [[11, 17, 22, 16, 5], [8, 11, 14, 11, 4], [5, 9, 10, 8, 4]];   // rings and sides of a strand, corners of a large and of a small base, rows of a base's rim
// (its neighbours stand the one way round or the other: two rows of letters, and the light is the mean of both)
const rows = (F, q, soft) => [0, 1].map(over => { const a = whole(F, q), b = whole(F, q, over), f = m => (soft ? smoothed(F, m) : m); return F.bvh([f(a), ...row(F, f(b), -8, -1), ...row(F, f(b), 1, 8)]); });
export function letterLevels(F, nets = NETS) {
  const fine = coloured(F, parts(F, NETS[0])), S = rows(F, fine), M = rows(F, fine, true), at = { back: m => m, pu: m => m, py: m => turned(F, m) };   // (the second strand is the first turned over: what is seen of the one is seen of the other)
  const mean = (m, two, rays) => { const [a, b] = two.map(B => lightOf(F, m, B, rays, 1.3)); return { ao: a.ao.map((v, i) => (v + b.ao[i]) / 2), bent: a.bent.map((v, i) => v + b.bent[i]) }; };
  return nets.map(net => { const q = coloured(F, parts(F, net));
    for (const k in at) { const c = q[k], m = at[k](c), A = mean(m, S, 220); c.ao.set(A.ao); c.sun.set(mean(smoothed(F, m), M, 160).ao); c.bent = k === 'py' ? A.bent.map((v, i) => (i % 3 ? -v : v)) : A.bent; for (let i = 0; i < c.bent.length; i += 3) c.bent.set(norm([c.bent[i], c.bent[i + 1], c.bent[i + 2]]), i); }
    return finish(F, q); });
}
// one letter whole, its numbers in their places. bake: ao, sun: how open a corner lies among its atoms, and as a smooth thing; kind: its part, how much phosphate,
// the way it lies open (two bytes, as a normal is stored); uv: how far it goes back where the letter lacks its group, and which of the two it is
function finish(F, L) {
  L.pu.uv.forEach((_, i) => { if (i % 2) L.pu.uv[i] = 0.5 / 42; }); L.py.uv.forEach((_, i) => { if (i % 2) L.py.uv[i] = 1.5 / 42; });
  return F.merge([L.back, turned(F, L.back, 1), L.pu, turned(F, L.py)].map(m => { for (let i = 0; i < m.pos.length / 3; i++) { const [x, y] = oct(P3(m.bent, i)); m.kind[4 * i + 2] = Math.round(127.5 * (1 + x / 32767)); m.kind[4 * i + 3] = Math.round(127.5 * (1 + y / 32767)); } const c = F.clone(m); delete c.bent; return c; }));
}
// which way the two groups go out, as they lie in the geometry (the small base stands on the second strand)
export const BONDS = [...OUT_N2, ...dyad(OUT_C7)].map(v => +v.toFixed(4));
// ---- what must be true of it
export function proofs() {
  const out = [], note = (ok, say) => out.push({ ok, say }), b = SHAPES.back, B = [['P', 'OP1', 0.148], ['P', 'OP2', 0.148], ['P', "O5'", 0.160], ["O5'", "C5'", 0.143], ["C5'", "C4'", 0.151], ["C4'", "O4'", 0.145], ["C4'", "C3'", 0.152], ["C3'", "O3'", 0.143], ["C3'", "C2'", 0.152], ["C2'", "C1'", 0.152], ["C1'", "O4'", 0.142]], off = [...B.map(([x, y, l]) => Math.abs(dist(b[x], b[y]) - l)), Math.abs(dist(b["O3'"], screw(b.P, 1)) - 0.160)];
  note(Math.max(...off) < 0.0091, `the strand's twelve bonds are within ${Math.max(...off).toFixed(4)} nm of the textbook's, the one to the next letter among them`);
  const M = Math.max(...['A', 'G'].flatMap(t => Object.entries(SHAPES.base[t]).filter(([k]) => k !== 'N2').map(([k, p]) => dist(p, PURINE[k === 'O6' ? 'N6' : k]))), ...['T', 'C'].flatMap(t => Object.entries(SHAPES.base[t]).filter(([k]) => k !== 'C7').map(([k, p]) => dist(p, PYRIMIDINE[k === 'N4' ? 'O4' : k])))); note(M < 0.03, `one skin for A and G, one for T and C: no atom is more than ${M.toFixed(3)} nm off its own letter's`);
  const h = dist(PURINE.N1, dyad(PYRIMIDINE.N3)); note(h > 0.26 && h < 0.31, `the two of a pair hold each other at ${h.toFixed(2)} nm (N1 to N3; 0.28 to 0.30)`); return out;
}
