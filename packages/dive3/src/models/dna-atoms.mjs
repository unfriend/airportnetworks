// The DNA of "All the way in 3", eighth part: one letter of the double helix with its partner and both strands' share, down to its atoms, for the
// last of the fall. The places of its heavy atoms are measured: PDB 1BNA (Drew and others 1981; CC0), its ten inner pairs averaged about the axis
// (dna-shapes.mjs, back and base), laid on the story's own screw, 10.5 letters a turn and 0.34 nm a letter: B-DNA. Its bonds come out within 0.009 nm of the
// textbook's (proofs). Each atom is a ball of its own radius (van der Waals: P 0.18 nm, C 0.17, N 0.155, O 0.152), melted a little into its neighbours.
// The same skin has a second shape, `from`: the smooth one that stands there before it, two ribbons and flat plates as large as the bases' rings
// (dna-carve.mjs), with the finest piece's own corners among its own. So the ribbon gives way to its atoms corner by corner, with no pop (sets/helix.js says when). Discs within the atoms make their outlines round.
// One geometry for all four letters: a purine (A or G) on the first strand and a pyrimidine (T or C) on the second; the story turns it over about its
// dyad, x, where they stand the other way round, and draws in the one atom group a letter has not: G's amino group (N2), T's methyl group (C7).
import { SHAPES } from './dna-shapes.mjs';
import { RISE, W } from './dna-way.mjs';
import { CREAM, PURINE, PYRIMIDINE, strandFrame, ribbonOf, plateFrame, plateCorners, slab, shortBy } from './dna-carve.mjs';
import { PLAIN, DRAW, plain } from './dna-turns.mjs';
import { TAU, add, sub, mul, mad, dot, cross, len, dist, norm, mix3, clamp, oct, unoct } from '../../../../tools/forms/math.mjs';

const BALL = { P: 0.18, O: 0.152, N: 0.155, C: 0.17 }, SOFT = 0.028, ball = k => BALL[k[0]] * 0.985;
export const screw = (p, j) => { const c = Math.cos(W * j), s = Math.sin(W * j); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2] + RISE * j]; }, dyad = p => [p[0], -p[1], -p[2]];
// what only one of the two of a kind has
export const AMINO = SHAPES.base.G.N2, METHYL = SHAPES.base.T.C7, OUT_N2 = norm(sub(AMINO, PURINE.C2)), OUT_C7 = norm(sub(METHYL, PYRIMIDINE.C5));
const list = (o, t = p => p) => Object.entries(o).map(([k, p]) => ({ p: t(p), r: ball(k), k }));
// ---- the soft skins: a strand is one skin without an end, a base one of its own. The distance to so many balls, melted together over SOFT nm (it never
// grows faster than the way one goes, so no cell of the net is lost)
const balls = (L, soft = SOFT) => { const cell = 0.4, H = new Map(), key = (i, j, k) => i + 4096 * (j + 4096 * k), at = v => Math.floor(v / cell) + 2048; L.forEach((a, i) => { const k = key(...a.p.map(at)); if (H.has(k)) H.get(k).push(i); else H.set(k, [i]); });
  const c = [0, 1, 2].map(k => (Math.min(...L.map(a => a.p[k])) + Math.max(...L.map(a => a.p[k]))) / 2), rad = Math.max(...L.map(a => dist(a.p, c))) + 0.25;
  const f = (x, y, z) => { let q = 0, d0 = 9; const i = at(x), j = at(y), k = at(z), D = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) for (const n of H.get(key(i + a, j + b, k + e)) || []) { const A = L[n], d = Math.hypot(x - A.p[0], y - A.p[1], z - A.p[2]) - A.r; D.push(d); if (d < d0) d0 = d; } if (d0 > 0.22) return Math.min(d0, 0.23); for (const d of D) q += Math.exp((d0 - d) / soft); return d0 - soft * Math.log(q); };
  return { k: 'p', f, c, rad, tag: undefined, lip: 1.3 }; };
const strand = (F, a, b) => balls(Array.from({ length: b - a + 1 }, (_, i) => a + i).flatMap(j => list(SHAPES.back, p => screw(p, j))));
// (stem: the bond to the group only one of the two has is filled a little: without a waist its corners go back over the atom it sits on in the order they came)
const stem = (a, b) => ({ p: mul(add(a, b), 0.5), r: 0.155, k: 'stem' }), base = (F, own, more) => balls([...list(own), ...(more ? [...list(more), stem(...Object.values(more), more.N2 ? PURINE.C2 : PYRIMIDINE.C5)] : [])].map(a => ({ ...a, r: a.r * BASE.k })), BASE.soft);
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
// ---- what stands there before it comes apart: a letter of the finest piece (dna-turns.mjs). Its ribbon at letter s, e corners round it; its large plate, and the same drawn in to a small
// one's length, as the story does. Every net below has the piece's own corners among its own, so a letter takes the piece's place corner for corner
const mixed = (L, f) => L.reduce((s, [k, i, j]) => { const v = f(i, j); return s.map((x, q) => x + k * v[q]); }, [0, 0, 0]);
const four = (s, e) => { const a = Math.floor(s + 1e-9), b = Math.floor(e + 1e-9), u = s - a, v = e - b; return [[(1 - u) * (1 - v), a, b], [u * (1 - v), a + 1, b], [(1 - u) * v, a, b + 1], [u * v, a + 1, b + 1]]; };
const ribbonAt = (s, e) => { const L = four(s * PLAIN.per, e), at = (i, j) => ribbonOf(i / PLAIN.per, (j + 0.5) / PLAIN.sides * TAU, PLAIN.sec); return [mixed(L, (i, j) => at(i, j)[0]), norm(mixed(L, (i, j) => at(i, j)[1])), L]; };
const plateOf = (F, big) => { const m = slab(F, { p: [0, 0, 0], T: [0, 0, 1], N: [1, 0, 0], B: [0, 1, 0], w: 0 }, 0, 'A', PLAIN.lv), n = m.pos.length / 6; if (!big) for (let i = 0; i < 2 * n; i++) m.pos[3 * i + 1] += shortBy(P3(m.pos, i), DRAW); return { m, n }; };
// the nearest place on a mesh, as shares of a triangle's three corners
function nearestOn(m, p) {
  let best = null, d = 1e9; for (let t = 0; t < m.idx.length; t += 3) {
    const I = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], [a, b, c] = I.map(i => P3(m.pos, i)), u = sub(b, a), v = sub(c, a), w = sub(p, a), uu = dot(u, u), uv = dot(u, v), vv = dot(v, v), wu = dot(w, u), wv = dot(w, v), D = uu * vv - uv * uv || 1e-12; let x = (vv * wu - uv * wv) / D, y = (uu * wv - uv * wu) / D, L = [[x, y]];
    if (x < 0 || y < 0 || x + y > 1) { const e = sub(c, b), q = clamp(dot(sub(p, b), e) / dot(e, e)); L = [[clamp(wu / uu), 0], [0, clamp(wv / vv)], [1 - q, q]]; }
    for (const [x, y] of L) { const l = dist(p, mad(mad(a, u, x), v, y)); if (l < d - 1e-7) { d = l; best = [[1 - x - y, I[0]], [x, I[1]], [y, I[2]]]; } }
  } return best;
}
// ---- a strand's share of one letter: rings from the letter to the next, the last the first one's of the next letter, corner for corner; and one more, a little under
// the next one's skin: the file rounds every corner, and a pixel of what lies behind would show between two that only meet
const UNDER = 0.4, SINK = 0.004;   // (how far on that ring lies, in rings, and how deep, in nanometres)
// the atoms of a strand that stand out of it, how much closer the net's corners lie there, and the atom each stands on
const STAND = [['OP1', 6], ['OP2', 4], ["C2'", 1], ["C1'", 1.5]], ON = { OP1: 'P', OP2: 'P', "C2'": "C3'", "C1'": "O4'" };
// fine: the finest net's corners. A plainer one has every second corner of some of its rings (rows), so that it holds on to the same atoms and meets it ring on ring
const RINGS_FINE = 9, SIDES_FINE = 20;
export function strandNet(F, { rows }, fine) {
  const f = F.compile(strand(F, -3, 3)), step = fine ? 2 : 1, sides = SIDES_FINE / step, rings = rows.length, e = k => (k * step - (fine ? 0 : 1)) / 2, w = k => (e(k) + 0.5) / PLAIN.sides * TAU;
  const id = (j, k) => j * sides + (k + sides) % sides, on = (P, j, k) => (j < 0 ? screw(P[id(j + rings, k)], -1) : j >= rings ? screw(P[id(j - rings, k)], 1) : P[id(j, k)]), near = (i, P) => { const j = Math.floor(i / sides), k = i % sides; return [on(P, j - 1, k), on(P, j + 1, k), on(P, j, k - 1), on(P, j, k + 1)]; };
  let Q; if (fine) { const G = rows.flatMap(j => Array.from({ length: sides }, (_, k) => fine[j * SIDES_FINE + 2 * k + 1])); Q = full(f, G, near).map((p, i) => (i < sides ? G[i] : p)); } else {
    const G = [], stand = Object.fromEntries(STAND.map(([k]) => { const p = SHAPES.back[k], q = mad(p, norm(sub(p, SHAPES.back[ON[k]])), ball(k)); return [k, [-1, 0, 1, 2].map(j => screw(q, j))]; }));
    for (const j of rows) { const fr = strandFrame(j / RINGS_FINE), c = mad(fr.p, fr.out, -0.12); for (let k = 0; k < sides; k++) { const d = norm(add(mul(fr.c, Math.cos(w(k))), mul(fr.out, Math.sin(w(k))))); G.push(inward(f, mad(c, d, 0.62), mul(d, -1), 0.6)); } }
    Q = lay(f, G, near, 110, 0.5, p => STAND.reduce((s, [k, e]) => s + e * Math.exp(-(Math.min(...stand[k].map(q => dist(p, q))) ** 2) / 0.018), 0.8));   // (closest on the atoms that stand out)
  }
  const pos = [], from = [], nrm = [], fromN = [], idx = [], t = [], smooth = [];
  for (let j = 0; j <= rings + 1; j++) for (let k = 0; k < sides; k++) {
    const u = j > rings, s = j < rings ? rows[j] / RINGS_FINE : 1 + (u ? UNDER * rows[1] / RINGS_FINE : 0); let p = on(Q, Math.min(j, rings), k), n, q = ribbonAt(s, (e(k) + PLAIN.sides) % PLAIN.sides);
    if (u) { p = mix3(p, on(Q, rings + 1, k), UNDER); p = mad(p, slope(f, p), -f(...p)); } n = slope(f, p); if (u) p = mad(p, n, -SINK); pos.push(...p); nrm.push(...n); from.push(...(u ? mad(q[0], q[1], -SINK) : q[0])); fromN.push(...q[1]); t.push(s); smooth.push(q[2]);
  }
  for (let j = 0; j <= rings; j++) for (let k = 0; k < sides; k++) quad(pos, idx, id(j, k), id(j, k + 1), id(j + 1, k + 1), id(j + 1, k));
  const m = netOf(F, pos, nrm, outward(idx, from, fromN), from, fromN); m.t = Float32Array.from(t); m.smooth = smooth; m.seam = [rings * sides, sides]; m.fine = Q; return m;
}
// (a quad is parted along its shorter side. All of a net's triangles go round the one way: they are turned over together where they look into the smooth shape, never one alone)
function quad(pos, idx, a, b, c, d) { const p = i => P3(pos, i); idx.push(...(dist(p(a), p(c)) <= dist(p(b), p(d)) ? [a, b, c, a, c, d] : [a, b, d, b, c, d])); }
const outward = (T, from, fromN) => { const p = i => P3(from, i); let s = 0; for (let t = 0; t < T.length; t += 3) s += dot(cross(sub(p(T[t + 1]), p(T[t])), sub(p(T[t + 2]), p(T[t]))), P3(fromN, T[t])); if (s < 0) for (let t = 0; t < T.length; t += 3) [T[t], T[t + 1]] = [T[t + 1], T[t]]; return T; };
const netOf = (F, pos, nrm, idx, from, fromN) => Object.assign(F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }), { uv: new Float32Array(2 * pos.length / 3), from: Float64Array.from(from), fromN: Float32Array.from(fromN) });
// ---- a base: so many corners round its rim, in rows from the one face to the other; and on each face the top of every atom and the middle of every ring, so that the one stands out a little and the other lies a little lower
const RINGS = [[['N1', 'C2', 'N3', 'C4', 'C5', 'C6']], [['N9', 'C8', 'N7', 'C5', 'C4'], ['C5', 'C6', 'N1', 'C2', 'N3', 'C4']]], BASE = { k: 0.84, soft: 0.014 };
const inside = (P, x, y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
const edgeOff = (P, x, y) => Math.min(...P.map((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t); }));
// how far an outline lies from o the way w goes
const ray = (P, o, w) => { const u = Math.cos(w), v = Math.sin(w); let far = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], D = u * dy - v * dx; if (Math.abs(D) < 1e-12) return; const x = p[0] - o[0], y = p[1] - o[1], r = (x * dy - y * dx) / D, t = (x * v - y * u) / D; if (t > -1e-6 && t < 1 + 1e-6 && r > far) far = r; }); return far; };
// the triangles between places in a plane, no corner within another's circle; those outside the outline (its first n) left out
function between(P, n) {
  const N = P.length, Q = [...P, [-9, -9], [9, -9], [0, 9]], X = (a, b, c) => (Q[b][0] - Q[a][0]) * (Q[c][1] - Q[a][1]) - (Q[b][1] - Q[a][1]) * (Q[c][0] - Q[a][0]); let T = [[N, N + 1, N + 2]];
  const holds = ([a, b, c], p) => { const M = [a, b, c].map(i => [Q[i][0] - p[0], Q[i][1] - p[1]]), s = M.map(([x, y]) => x * x + y * y); return (M[0][0] * (M[1][1] * s[2] - s[1] * M[2][1]) - M[0][1] * (M[1][0] * s[2] - s[1] * M[2][0]) + s[0] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])) > 1e-12; };
  for (let i = 0; i < N; i++) { const bad = T.filter(t => holds(t, Q[i])), E = new Map(); for (const [a, b, c] of bad) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = q + ',' + p; if (E.has(k)) E.delete(k); else E.set(p + ',' + q, [p, q]); } T = T.filter(t => !bad.includes(t)); for (const [p, q] of E.values()) T.push(X(p, q, i) > 0 ? [p, q, i] : [q, p, i]); }
  const O = P.slice(0, n), o = T.filter(t => t.every(i => i < N) && inside(O, t.reduce((s, i) => s + Q[i][0], 0) / 3, t.reduce((s, i) => s + Q[i][1], 0) / 3)), E = new Set(o.flatMap(([a, b, c]) => [a + ',' + b, b + ',' + c, c + ',' + a])); for (let i = 0; i < n; i++) if (!E.has(i + ',' + (i + 1) % n) && !E.has((i + 1) % n + ',' + i)) throw new Error('dna.letter: a face has lost a piece of its edge'); return o;
}
function baseNet(F, b, corners, rows, tops) {
  const f = F.compile(base(F, b.own)), g = F.compile(base(F, b.own, b.more)), E = plateFrame(b.big), W0 = plateCorners(b.big, corners), P = [], S = [], n = corners, put = (x, y, z) => add(E.c, add(add(mul(E.e1, x), mul(E.e2, y)), mul(E.n, z))), H = 0.17 * BASE.k, flat = p => { const d = sub(p, E.c); return [dot(d, E.e1), dot(d, E.e2)]; };
  // the plate it grows out of, seen from its own middle: its two edges, and a place between them (w: which way, r: how far out, v: from its lower edge, -1, to its upper, 1)
  const { m: L, n: c } = plateOf(F, b.big), edge = s => Array.from({ length: c }, (_, i) => P3(L.pos, i + (s > 0 ? 0 : c))), D = plateFrame(1), low = p => { const d = sub(p, D.c); return [dot(d, D.e1), dot(d, D.e2), dot(d, D.n)]; }, o = low(E.c), up = [1, -1].map(s => edge(s).map(low)), hi = up.map(U => U[0][2]);
  const smooth = (w, r, v) => { const q = [0, 1].map(k => { const l = ray(up[k], o, w) * r; return [o[0] + l * Math.cos(w), o[1] + l * Math.sin(w), hi[k]]; }), p = mix3(q[1], q[0], (v + 1) / 2); return add(D.c, add(add(mul(D.e1, p[0]), mul(D.e2, p[1])), mul(D.n, p[2]))); };
  const V = Array.from({ length: rows }, (_, k) => 1 - 2 * k / (rows - 1));
  for (const v of V) for (const w of W0) { const d = add(mul(E.e1, Math.cos(w)), mul(E.e2, Math.sin(w))); P.push(inward(g, add(put(0, 0, 0.88 * H * Math.sin(v * TAU / 4)), mul(d, 0.85)), mul(d, -1), 0.8)); S.push(smooth(w, 1, v)); }
  const id = (l, k) => l * n + (k + n) % n, top = rows * n, near = (i, Q) => { const l = Math.floor(i / n), k = i % n; return [Q[id(l, k - 1)], Q[id(l, k + 1)]]; };   // (spread round the rim alone: its rows keep their heights)
  // (closest where the outline bends most, round the atoms that stand out)
  const bend = p => { const m = slope(g, p), t = norm(cross(m, E.n)), h = 0.03, a = dot(sub(slope(g, mad(p, t, h)), slope(g, mad(p, t, -h))), t) / (2 * h); return 0.5 + clamp(a * H, 0, 1.2); };
  const Q = lay(g, P, near, 60, 0.35, bend), R = RINGS[b.big].map(q => mul(q.map(k => flat(b.own[k])).reduce((s, p) => [s[0] + p[0], s[1] + p[1]]), 1 / q.length)), T = [...Object.values(b.own), ...Object.values(b.more)].map(flat), rim = [], faces = [];
  for (const s of [1, -1]) {
    const O = Array.from({ length: n }, (_, k) => flat(Q[id(s > 0 ? 0 : rows - 1, k)])), M = [...R, ...(tops ? T : [])].filter(([x, y]) => inside(O, x, y) && edgeOff(O, x, y) > 0.03), a = Q.length, to = i => (i < n ? id(s > 0 ? 0 : rows - 1, i) : a + i - n);
    for (const [x, y] of M) { const w = Math.atan2(y, x); Q.push(inward(g, put(x, y, s * 0.4), mul(E.n, -s), 0.4)); S.push(smooth(w, Math.hypot(x, y) / ray(O, [0, 0], w), s)); }
    const t = between([...O, ...M], n).flat().map(to); faces.push(outward(t, S.flat(), S.flatMap(() => mul(E.n, s))));
  }
  const pos = [], nrm = [], share = [], from = S.flat(), smoothAt = S.map(p => nearestOn(L, p)), fromN = smoothAt.flatMap(q => norm(q.reduce((s, [k, i]) => mad(s, P3(L.nrm, i), k), [0, 0, 0])));
  // (the group only one of the two has: a corner on it goes back along its bond until it is on what the other has, or as near to it as it comes. share: how far, of 0.3 nm)
  for (const p of Q) { let h = 0, least = 9; for (let e = 0; e < 0.3 && least > 0.0015; e += 0.003) { const v = f(...mad(p, b.out, -e)); if (v < least - 1e-5) { least = v; h = e; } } share.push(h > 0.004 ? h / 0.3 : 0); pos.push(...p); nrm.push(...slope(g, p)); }
  const B = Q.flat(); for (let l = 0; l + 1 < rows; l++) for (let k = 0; k < n; k++) quad(B, rim, id(l, k), id(l, k + 1), id(l + 1, k + 1), id(l + 1, k));
  const idx = [outward(rim, from, fromN), ...faces].flat();
  const m = netOf(F, pos, nrm, idx, from, fromN); for (let i = 0; i < share.length; i++) m.uv[2 * i] = Math.min(1, share[i]); m.smooth = smoothAt; return m;
}
const PU = { own: PURINE, more: { N2: AMINO }, out: OUT_N2, big: 1 }, PY = { own: PYRIMIDINE, more: { C7: METHYL }, out: OUT_C7, big: 0 };
const parts = (F, q, fine) => ({ back: strandNet(F, q, fine), pu: baseNet(F, PU, q.big, q.rim, q.tops), py: baseNet(F, PY, q.small, q.rim, q.tops) });
// ---- its colours. A strand: cream, its phosphates (P and the two free oxygens) told by kind.y (the story warms them), its other oxygens a touch deeper.
// A base: the letter's own colour comes from the story; here only what one atom has more or less of it
const near = (L, p) => { const w = L.map(a => Math.exp(-((dist(a.p, p) - a.r) ** 2) / 0.006) + 1e-9), s = w.reduce((a, b) => a + b); return f => L.reduce((o, a, i) => o + f(a.k) * w[i], 0) / s; };
const inks = () => {
  const S = [-1, 0, 1, 2].flatMap(j => list(SHAPES.back, p => screw(p, j))), of = (L, part) => p => { const w = near(L, p), v = 1 - 0.13 * w(k => (k[0] === 'N' && k !== 'N9' ? 1 : 0)) - 0.05 * w(k => (k[0] === 'O' ? 1 : 0)); return { col: [v, v, v], rough: 0.8, wet: 0, part, grain: 0, strength: 0 }; };
  return { back: p => { const w = near(S, p); return { col: mul(CREAM, 1 - 0.14 * w(k => (k === "O5'" || k === "O3'" || k === "O4'" ? 1 : 0))), rough: 0.8, wet: clamp(w(k => (k === 'P' || k === 'OP1' || k === 'OP2' ? 1 : 0))), part: 0, grain: 0, strength: 0 }; }, pu: of([...list(PURINE), ...list({ N2: AMINO })], 2), py: of([...list(PYRIMIDINE), ...list({ C7: METHYL })], 3) };
};
const coloured = (F, q) => { const I = inks(); for (const k in I) F.paint(q[k], I[k]); return q; };
// turned over onto the second strand; its backbone's share then runs from the letter to the next as well
const turned = (F, m, on = 0) => { const t = p => screw(dyad(p), on), r = v => { const c = Math.cos(W * on), e = Math.sin(W * on); return [v[0] * c + v[1] * e, v[0] * e - v[1] * c, -v[2]]; }, o = F.moved(m, t), all = (A, f, T) => { const q = new T(A.length); for (let i = 0; i < A.length; i += 3) q.set(f([A[i], A[i + 1], A[i + 2]]), i); return q; }; if (m.from) { o.from = all(m.from, t, Float64Array); o.fromN = all(m.fromN, r, Float32Array); } if (m.bent) o.bent = all(m.bent, r, Float32Array); return o; };
// (over: the large base on the second strand)
const whole = (F, q, over) => F.merge([q.back, turned(F, q.back, 1), ...(over ? [turned(F, q.pu), q.py] : [q.pu, turned(F, q.py)])].map(m => { const c = F.clone(m); delete c.bent; return c; }));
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
// rows: a strand's rings, of the nine the finest has; corners of a large and of a small base, rows of a base's rim, whether each atom has a corner on its faces; and its atoms' discs: corners a nanometre of its size, and how much of an atom must stand free, a strand's and a base's
export const NETS = [{ rows: [0, 1, 2, 3, 4, 5, 6, 7, 8], big: 26, small: 22, rim: 5, tops: true, discs: { per: 182, free: [0.26, 0.37] } }, { rows: [0, 2, 3, 5, 6, 8], big: 12, small: 10, rim: 4, tops: true, discs: { per: 100, free: [0.42, 0.5] } }, { rows: [0, 3, 6], big: 8, small: 8, rim: 3 }];
// (its neighbours stand the one way round or the other: two rows of letters, and the light is the mean of both)
const rows = (F, q) => [0, 1].map(over => { const a = whole(F, q), b = whole(F, q, over); return F.bvh([a, ...row(F, b, -8, -1), ...row(F, b, 1, 8)]); });
// each corner's light evened out with its neighbours' (a net shows every jump of it as a facet). a strand's first corners are its last ones, one letter on (last, sides): each of the two has the other's neighbours too
const spin = (v, j) => { const c = Math.cos(W * j), s = Math.sin(W * j); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
function evened(m, { ao, bent }, last, sides) {
  const n = m.pos.length / 3, N = Array.from({ length: n }, () => new Set()), oa = new Float32Array(n), ob = new Float32Array(3 * n), under = i => sides > 0 && i >= last + sides; for (let t = 0; t < m.idx.length; t += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const v = m.idx[t + i], w = m.idx[t + j]; if (!(under(v) || under(w))) { N[v].add(w); N[w].add(v); } }
  for (let i = 0; i < n; i++) if (!under(i)) { const L = [...N[i]].map(j => [j, 0]); if (i < sides) L.push(...[...N[i + last]].map(j => [j, -1])); else if (i >= last && i < last + sides) L.push(...[...N[i - last]].map(j => [j, 1])); oa[i] = 0.5 * ao[i] + 0.5 * L.reduce((s, [j]) => s + ao[j], 0) / L.length; ob.set(norm(add(norm(P3(bent, i)), norm(L.reduce((s, [j, r]) => add(s, spin(norm(P3(bent, j)), r)), [0, 0, 0])))), 3 * i); }
  // (the ring under the next letter's skin has the light of that skin, not of its own dark place: it shows in a joint's hairline)
  for (let i = last + sides; sides && i < n; i++) { const a = i - last - sides, b = a + sides; oa[i] = oa[a] + (oa[b] - oa[a]) * UNDER; ob.set(spin(norm(mix3(P3(ob, a), P3(ob, b), UNDER)), 1), 3 * i); }
  return { ao: oa, bent: ob };
}
export function letterLevels(F, nets = NETS) {
  const N = [NETS[0], ...nets.filter(n => n !== NETS[0])], first = parts(F, NETS[0]), S = rows(F, first), D = plain(F), at = { back: m => m, pu: m => m, py: m => turned(F, m) };   // (the second strand is the first turned over: what is seen of the one is seen of the other)
  const mean = (m, rays) => { const [a, b] = S.map(B => lightOf(F, m, B, rays, 1.3)); return { ao: a.ao.map((v, i) => (v + b.ao[i]) / 2), bent: a.bent.map((v, i) => v + b.bent[i]) }; };
  return N.map(net => { const q = coloured(F, net === NETS[0] ? first : parts(F, net, first.back.fine));
    for (const k in at) { const c = q[k], A = evened(c, mean(at[k](c), 220), ...(c.seam || [0, 0])); c.ao.set(A.ao); c.sun.set(c.smooth.map(L => L.reduce((s, e) => s + e[0] * (k === 'back' ? D.ribbon(e[1], e[2]) : D.plate(e[1])), 0))); c.bent = k === 'py' ? A.bent.map((v, i) => (i % 3 ? -v : v)) : A.bent; for (let i = 0; i < c.bent.length; i += 3) c.bent.set(norm([c.bent[i], c.bent[i + 1], c.bent[i + 2]]), i); }
    return finish(F, q, net.discs); });
}
// ---- discs: a ball's outline is a circle, whatever net its skin has. Each atom that stands out has one within it, which the story turns to your eye: it fills what the net's straight pieces cut off
// that circle, a pixel or two, and is hidden behind the skin elsewhere. pos: the disc lying flat, nrm: the way it looks as your eye sees it (x right, y up, z to you), from: its middle in the smooth shape,
// fromN: its size (x, of DISC nm); ao and thick: how open it lies on the whole, and how much more so on the side that lies open (bent)
export const DISC = 0.25;
function discs(F, q, { per, free: least }) {
  const I = inks(), back = [-1, 0, 1].flatMap(j => list(SHAPES.back, p => screw(p, j))), bases = [...list(PURINE), ...list(PYRIMIDINE, dyad)].map(a => ({ ...a, r: a.r * BASE.k })), G = F.golden(240), out = [];
  const of = { back: [list(SHAPES.back), p => screw(dyad(p), 1), back], pu: [[...list(PURINE), ...list({ N2: AMINO })], null, bases], py: [[...list(PYRIMIDINE), ...list({ C7: METHYL })], dyad, bases.map(a => ({ ...a, p: dyad(a.p) }))] };
  for (const k in of) {
    // (a strand's share of a letter ends in the middle of an atom or two: what lies on the next one's is looked for one letter back as well)
    const [L, , more] = of[k], m = q[k], n = m.pos.length / 3, all = [...more, ...(k === 'back' ? bases : back)], own = L.map(() => []), B = F.bvh(k === 'back' ? row(F, m, -2, 1) : [m]), R = L.map(a => a.r * (k === 'back' ? 1 : BASE.k));
    for (const s of k === 'back' ? [0, -1] : [0]) for (let i = 0; i < n; i++) { const p = screw(P3(m.pos, i), s); let b = 0, d = 9; L.forEach((a, j) => { const e = dist(p, a.p) - R[j]; if (e < d) { d = e; b = j; } }); if (d < 0.045 && !(m.t && m.t[i] > 1)) own[b].push({ n: spin(P3(m.nrm, i), s), o: spin(P3(m.bent, i), s), from: screw(mad(P3(m.from, i), P3(m.fromN, i), -0.02), s), ao: m.ao[i], t: m.t ? m.t[i] + s : 0 }); }
    L.forEach((a, j) => {
      const V = own[j], r = R[j], lone = a.k === 'N2' || a.k === 'C7'; if (V.length < 2) return;
      // (none for one that hardly stands out, nor where the net is as good as round)
      const free = G.filter(d => { const p = mad(a.p, d, r); return !all.some(b => dist(b.p, a.p) > 1e-3 && dist(b.p, p) < b.r - 0.004); }), lost = Math.max(...free.map(d => r - Math.min(r, B.ray(...a.p, ...d, r + 0.1, false)))); if (free.length < least[k === 'back' ? 0 : 1] * G.length || lost < (free.length > 0.4 * G.length ? 0.002 : 0.0065)) return;
      const mid = f => V.reduce((s, v) => s + f(v), 0) / V.length, o = norm(V.reduce((s, v) => add(s, v.o), [0, 0, 0])), X = mid(v => dot(o, v.n)), Y = mid(v => v.ao), vv = mid(v => (dot(o, v.n) - X) ** 2), k1 = Math.min(vv > 1e-4 ? clamp(mid(v => (dot(o, v.n) - X) * (v.ao - Y)) / vv) : 0, X > 1e-3 ? Y / X : 1);
      const t = mid(v => v.t), h = t < 0 ? 1 : 0, from = mul(V.reduce((s, v) => add(s, v.from), [0, 0, 0]), 1 / V.length); out.push({ k, r, c: screw(a.p, h), from: screw(from, h), o: spin(o, h), ao: clamp(Y - k1 * X), more: k1, ink: I[k](mad(a.p, o, r)), u: k === 'back' ? (t + h + 0.5) / 2 : lone ? 0.45 : a.k === (k === 'pu' ? 'C2' : 'C5') ? 0.01 : 0 });
      if (k === 'back') out.push({ ...out[out.length - 1], over: true, u: (1.5 - t - h) / 2 });
    });
  }
  return out.map(d => {
    const T = d.over ? of.back[1] : d.k === 'py' ? dyad : p => p, c = T(d.c), b = T([0, 0, 0]), n = Math.round(per * d.r), pos = [], nrm = [], idx = [];
    for (let i = 0; i < n; i++) { const w = i / n * TAU, x = Math.cos(w), y = Math.sin(w); pos.push(c[0] + d.r * x, c[1] + d.r * y, c[2]); nrm.push(0.98 * x, 0.98 * y, 0.2); }
    const V = Array.from({ length: n }, (_, i) => (i % 2 ? (i + 1) / 2 : (n - i / 2) % n)); for (let i = 0; i + 2 < n; i++) idx.push(...(i % 2 ? [V[i + 1], V[i], V[i + 2]] : [V[i], V[i + 1], V[i + 2]]));
    const m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) }), size = unoct(Math.round(d.r / DISC * 32767), 0), from = T(d.from), B = oct(sub(T(d.o), b)); F.paint(m, () => d.ink);
    m.ao.fill(d.ao); m.sun.fill(d.ao); m.thick.fill(d.more); m.thickMax = 1; m.from = Float64Array.from({ length: 3 * n }, (_, i) => from[i % 3]); m.fromN = Float32Array.from({ length: 3 * n }, (_, i) => size[i % 3]);
    m.uv = Float32Array.from({ length: 2 * n }, (_, i) => (i % 2 ? (d.k === 'py' ? 3.5 : 2.5) / 42 : d.u)); for (let i = 0; i < n; i++) { m.kind[4 * i + 2] = Math.round(127.5 * (1 + B[0] / 32767)); m.kind[4 * i + 3] = Math.round(127.5 * (1 + B[1] / 32767)); } return m;
  });
}
// one letter whole, its numbers in their places. bake: ao, sun: how open a corner lies among its atoms, and as the piece before it had it; kind: its part, how much phosphate,
// the way it lies open (two bytes, as a normal is stored); uv: a base: how far it goes back where the letter lacks its group; a strand: how far on it lies to the next letter; and which of the two bases it is (2 more: a disc)
function finish(F, L, round) {
  const all = [[L.back, i => (L.back.t[i] + 0.5) / 2, 0.5], [turned(F, L.back, 1), i => (1.5 - L.back.t[i]) / 2, 0.5], [L.pu, i => L.pu.uv[2 * i], 0.5], [turned(F, L.py), i => L.py.uv[2 * i], 1.5]];
  return F.merge([...all.map(([m, x, y]) => {
    const c = F.clone(m), n = m.pos.length / 3; delete c.bent; c.uv = Float32Array.from({ length: 2 * n }, (_, i) => (i % 2 ? y / 42 : x(i / 2)));
    for (let i = 0; i < n; i++) { const [a, b] = oct(P3(m.bent, i)); c.kind[4 * i + 2] = Math.round(127.5 * (1 + a / 32767)); c.kind[4 * i + 3] = Math.round(127.5 * (1 + b / 32767)); } return c;
  }), ...(round ? discs(F, L, round) : [])]);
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
