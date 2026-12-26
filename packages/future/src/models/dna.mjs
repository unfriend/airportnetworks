// data/dna.bin: DNA from the double helix to the chromosomes, twenty-five predicted proteins, and what the hall of all of them is drawn
// from. What each thing is made of, what is drawn and what is weak: src/notes/dna.md.
//   FUTURE_SRC=<downloads> node packages/future/src/models/dna.mjs [--cache <folder>] [--only helix,nuc,..]     (--only: parts to make anew)
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { F, RADIUS, readCIF, pick, story } from '../../../../tools/forms/models.mjs';
const { read, write, src } = story(import.meta.url);
const { dot, cross, sub, add, mul, mad, norm, len, dist, clamp, rng } = F, TAU = 2 * Math.PI, D2R = Math.PI / 180, arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CACHE = arg('--cache'), ONLY = arg('--only') && new Set(arg('--only').split(','));
// a part is kept in the cache folder until it is named after --only
const part = (name, make) => { const f = CACHE && path.join(CACHE, name + '.v8'); if (f && fs.existsSync(f) && !(ONLY && ONLY.has(name))) return v8.deserialize(fs.readFileSync(f)); const t = Date.now(), r = make(); if (f) { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); } console.log(`${name}: ${((Date.now() - t) / 1000).toFixed(0)} s`); return r; };
// the least-squares turn and shift that lay the points P on Q0 (Horn 1987: the largest eigenvector, by squaring)
function superpose(P, Q0) {
  const n = P.length, cp = [0, 0, 0], cq = [0, 0, 0], S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { cp[c] += P[i][c] / n; cq[c] += Q0[i][c] / n; }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) S[a][b] += (P[i][a] - cp[a]) * (Q0[i][b] - cq[b]);
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S; let M = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
  const up = M.flat().reduce((s, v) => s + Math.abs(v), 0); for (let i = 0; i < 4; i++) M[i][i] += up;
  for (let k = 0; k < 40; k++) { const m = M.map(r => [0, 1, 2, 3].map(j => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j] + r[3] * M[3][j])), big = Math.max(...m.flat().map(Math.abs)); M = m.map(r => r.map(v => v / big)); }
  const w = M.map(r => r[0] + .1 * (r[1] + r[2] + r[3])), l = Math.hypot(...w), q = [w[1] / l, w[2] / l, w[3] / l, w[0] / l], t = sub(cq, F.quatRot(q, cp)); return { q, t, f: p => add(F.quatRot(q, p), t) };
}
const pt = (a, i) => [a.x[i], a.y[i], a.z[i]], moveAtoms = (a, f) => { const o = pick(a, () => true); for (let i = 0; i < o.n; i++) [o.x[i], o.y[i], o.z[i]] = f(pt(o, i)); return o; };
const joinAtoms = list => { const o = pick(list[0], () => false); for (const a of list) for (const k in o) if (k !== 'n') o[k].push(...a[k]); else o.n += a.n; return o; };
const inNm = m => { for (let i = 0; i < m.pos.length; i++) m.pos[i] /= 10; return m; };

// ============================================================ the double helix ==
// 1BNA (Drew and others, 1981): twelve base pairs as measured. Pairs 2 to 11, ten of them, make one turn; laid end to end they go on
// for ever. The helix's axis is x, its strands wound as FUTURE_DATA.join.helix winds the two threads (right-handed). Nanometres
const TURN = 3.404, STEP = TURN / 10, UNIT = .17 / .926;   // (UNIT: set units a nanometre, so that the strands' phosphates lie on join.helix)
const BASE_COL = { DA: '#c39a78', DT: '#9fa7ad', DG: '#8fa5a6', DC: '#c9a08a' };
const HELIX = (() => {
  const a = readCIF(src('dna/pdb/1BNA.cif')), res = r => pick(a, i => a.seq[i] === r && !a.het[i]), R = Array.from({ length: 25 }, (_, r) => (r ? res(r) : null));
  const sugar = r => { const o = {}; for (let i = 0; i < r.n; i++) if (/'|^P$|^N1$|^N9$|^C4$/.test(r.name[i])) o[r.name[i]] = pt(r, i); return o; };
  // the screw from each pair to the next, over two steps
  const P = [], Q = []; for (let i = 2; i <= 9; i++) for (const [p, q] of [[i, i + 2], [25 - i, 25 - i - 2]]) { const A = sugar(R[p]), B = sugar(R[q]); for (const k in A) if (B[k] && /'/.test(k)) { P.push(A[k]); Q.push(B[k]); } }
  const s = superpose(P, Q), ang = 2 * Math.acos(clamp(s.q[3], -1, 1)); let ax = norm(s.q.slice(0, 3)); if (dot(s.t, ax) < 0) ax = mul(ax, -1);
  // a point of the axis: where the screw moves a point only along it
  const cen = (() => { let c = [0, 0, 0]; for (const p of P) c = add(c, mul(p, 1 / P.length)); for (let k = 0; k < 200; k++) { const d = sub(s.f(c), c), e = sub(d, mul(ax, dot(d, ax))); c = add(c, mul(add(mul(e, .5), mul(cross(ax, e), (dot(s.q.slice(0, 3), ax) > 0 ? 1 : -1) * .5 / Math.tan(ang / 2))), 1)); } return c; })();
  const u = F.onb(ax)[0], w = cross(ax, u), rise = dot(s.t, ax) / 2, turn = (dot(s.q.slice(0, 3), ax) > 0 ? 1 : -1) * ang / 2;
  console.log(`1BNA: ${(turn / D2R).toFixed(1)} degrees and ${(rise / 10).toFixed(3)} nm a step`);
  const lay = p => { const d = sub(p, cen); return [dot(d, ax) / 10, dot(d, u) / 10, dot(d, w) / 10]; };
  // each pair made to stand exactly one step and 36 degrees after the last, its own leanings and twists kept
  const pairs = []; let mid0 = null; for (let i = 2; i <= 11; i++) { const x = [R[i], R[25 - i]].flatMap(r => { const e = []; for (let k = 0; k < r.n; k++) if (r.name[k] === "C1'") e.push(lay(pt(r, k))[0]); return e; }), m = (x[0] + x[1]) / 2; if (mid0 === null) mid0 = m; pairs.push([i, m]); }
  const kx = STEP / (rise / 10), kt = (36 * D2R - turn) / (rise / 10); let rP = 0, nP = 0; const pA = [];
  const put = (r, i) => moveAtoms(R[r], p => { let [x, y, z] = lay(p); x -= mid0 + (i - 2) * rise / 10; const g = kt * x + (36 * D2R - turn) * (i - 2), c = Math.cos(g), q = Math.sin(g); return [x * kx + (i - 2) * STEP, y * c - z * q, y * q + z * c]; });
  const strands = [0, 1].map(st => pairs.map(([i]) => put(st ? 25 - i : i, i)));
  strands.forEach(S => S.forEach(r => { for (let k = 0; k < r.n; k++) if (r.name[k] === 'P') { rP += Math.hypot(r.y[k], r.z[k]); nP++; } })); rP /= nP;
  // where each strand's phosphates stand round the axis at x = 0
  const phase = strands.map(S => { let c = 0, q = 0; for (const r of S) for (let k = 0; k < r.n; k++) if (r.name[k] === 'P') { const g = Math.atan2(r.z[k], r.y[k]) - r.x[k] / STEP * 36 * D2R; c += Math.cos(g); q += Math.sin(g); } return Math.atan2(q, c); });
  const gap = ((phase[1] - phase[0]) / D2R + 720) % 360; console.log(`phosphates ${rP.toFixed(3)} nm from the axis, the second strand ${gap.toFixed(0)} degrees on`);
  void pA; return { strands, phase, rP, gap };
})();


// ---- how a piece of DNA looks: the strand's own quiet colour on its sugars, its phosphates' oxygens a warm red over a yellow atom of
// phosphorus, and the pairs between them, each pair one pale plate (blue-grey: A with T; sand and sage: G with C)
const LIN = h => F.lin(h);
const DNA_COL = { back: [LIN('#d79a55'), LIN('#e2d3b9')], oxy: [LIN('#c05a36'), LIN('#c78a70')], phos: [LIN('#e0a848'), LIN('#e2c684')], at: [LIN('#7390ab'), LIN('#8aa3b7')], gc: [LIN('#a6a88c'), LIN('#b9ae92')] };
const group = n => (/^(P|OP1|OP2|O1P|O2P)$/.test(n) ? 0 : /'/.test(n) ? 1 : 2);
const dnaCol = (name, res, st) => { const g = group(name), [a, b] = res === 'DA' || res === 'DT' ? DNA_COL.at : DNA_COL.gc; return g === 2 ? (res === 'DA' || res === 'DG' ? a : b) : g === 1 ? (/^O[35]'$/.test(name) ? F.mix3(DNA_COL.oxy[st], DNA_COL.back[st], .5) : DNA_COL.back[st]) : name === 'P' ? DNA_COL.phos[st] : DNA_COL.oxy[st]; };
// how open a ball is to the light: V(n) = a + v.n over its skin, the balls near it in the way as far as reach. As four bytes
function shadeBall(b, near, dirs, reach) {
  let a = 0, v = [0, 0, 0], n = 0, seen = 0; for (const d of dirs) { const p = mad(b, d, b[3] * 1.002); let s = 0, w = 0; if (!near.some(o => (p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2 + (p[2] - o[2]) ** 2 < o[3] * o[3])) { seen++; for (const e of dirs) { const k = dot(e, d); if (k < .12) continue; w += k; let hit = 0; for (const o of near) { const m = sub(o, p), t = dot(m, e); if (t <= 0 || t > reach) continue; const q = dot(m, m) - t * t; if (q < o[3] * o[3]) { hit = Math.max(hit, 1 - .7 * t / reach); if (hit > .97) break; } } s += k * (1 - hit); } } const x = w ? s / w : 0; a += x; v = mad(v, d, 3 * x); n++; }
  a /= n; v = mul(v, 1 / n); const q = x => Math.round(255 * clamp(x)); return [q(seen ? Math.max(a, .02) : 0), ...v.map(x => q(.5 + .5 * x))];
}
// the balls an eye anywhere outside can see: drawn from 90 sides on a fine grid (nm a point); how many points each has at best
function outside(balls, cell = .03, n = 90) {
  let c = [0, 0, 0], far = 0; for (const b of balls) c = mad(c, b, 1 / balls.length); for (const b of balls) far = Math.max(far, dist(b, c) + b[3]); const W = Math.ceil(2 * far / cell) + 2, Z = new Float32Array(W * W), I = new Int32Array(W * W), best = new Uint16Array(balls.length), now = new Uint16Array(balls.length);
  for (const w of F.golden(n)) { const [u, v] = F.onb(w); Z.fill(-1e9); I.fill(-1); balls.forEach((b, i) => { const d = sub(b, c), x = dot(d, u) / cell + W / 2, y = dot(d, v) / cell + W / 2, z = dot(d, w), r = b[3] / cell; for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(W - 1, y + r); j++) for (let e = Math.max(0, Math.ceil(x - r)); e <= Math.min(W - 1, x + r); e++) { const q = r * r - (e - x) ** 2 - (j - y) ** 2; if (q <= 0) continue; const h = z + Math.sqrt(q) * cell, o = j * W + e; if (h > Z[o]) { Z[o] = h; I[o] = i; } } }); now.fill(0); for (const i of I) if (i >= 0) now[i]++; for (let i = 0; i < best.length; i++) best[i] = Math.max(best[i], now[i]); }
  return best;
}
// the light that reaches the balls `list` (their numbers) among all of them: from which of 110 sides each of 48 places on a ball sees out, on the
// same kind of grid. As shadeBall has it: V(n) = a + v.n, four bytes
const DIRS = n => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n, q = Math.sqrt(1 - y * y), a = i * F.GOLDEN; return [q * Math.cos(a), y, q * Math.sin(a)]; });
function shadeOf(balls, list, cell = .04) {
  let c = [0, 0, 0], far = 0; for (const b of balls) c = mad(c, b, 1 / balls.length); for (const b of balls) far = Math.max(far, dist(b, c) + b[3]); const W = Math.ceil(2 * far / cell) + 4, Z = new Float32Array(W * W), D = DIRS(48), ND = D.length, S = new Float32Array(list.length * ND), Wt = new Float32Array(ND);
  for (const w of F.golden(110)) { const [u, v] = F.onb(w); Z.fill(-1e9); for (const b of balls) { const d = sub(b, c), x = dot(d, u) / cell + W / 2, y = dot(d, v) / cell + W / 2, z = dot(d, w), r = b[3] / cell; for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(W - 1, y + r); j++) for (let e = Math.max(0, Math.ceil(x - r)); e <= Math.min(W - 1, x + r); e++) { const q = r * r - (e - x) ** 2 - (j - y) ** 2; if (q > 0) { const h = z + Math.sqrt(q) * cell; if (h > Z[j * W + e]) Z[j * W + e] = h; } } }
    for (let n = 0; n < ND; n++) { const k = dot(D[n], w); if (k < .08) continue; Wt[n] += k; for (let i = 0; i < list.length; i++) { const b = balls[list[i]], d = sub(mad(b, D[n], b[3] * 1.02), c), e = Math.round(dot(d, u) / cell + W / 2), j = Math.round(dot(d, v) / cell + W / 2), t = Z[j * W + e] - dot(d, w); S[i * ND + n] += k * (t < .035 ? 1 : t < .5 ? .16 * (1 - t / .5) : 0); } } }
  return list.map((_, i) => { let a = 0, v = [0, 0, 0], top = 0; for (let n = 0; n < ND; n++) { const x = S[i * ND + n] / Wt[n]; a += x / ND; top = Math.max(top, x); v = mad(v, D[n], 3 * x / ND); } const q = x => Math.round(255 * clamp(x)); return [q(top > 0 ? Math.max(a, .02) : 0), ...v.map(x => q(.5 + .5 * x))]; });
}
// every atom of `turns` turns from turn k0 on, as balls: x, y, z, radius, colour, [pair, strand, group, 0]; atoms a little under their full
// size, so that the grooves between them stay
const turnBalls = (k0, turns, size = .96) => { const o = []; for (let k = k0; k < k0 + turns; k++) HELIX.strands.forEach((S, st) => S.forEach((r, i) => { for (let q = 0; q < r.n; q++) o.push([r.x[q] + k * TURN, r.y[q], r.z[q], RADIUS[r.el[q]] / 10 * size, dnaCol(r.name[q], r.res[q], st), [i, st, group(r.name[q]), 0]]); })); return o; };
// one turn of it: every atom that is to be seen
const helix = () => part('helix', () => {
  const balls = turnBalls(-1, 3);
  // its atoms by themselves, as they gather: place, radius; pair, strand, group, the light that reaches it (from 24 rays of 60 places of the ball), its colour
  const at0 = [], kinds = [], dirs = Array.from({ length: 60 }, (_, i) => { const y = 1 - (2 * i + 1) / 60, q = Math.sqrt(1 - y * y), a = i * F.GOLDEN; return [q * Math.cos(a), y, q * Math.sin(a)]; }), N1 = balls.length / 3;
  for (let i = N1; i < 2 * N1; i++) { const b = balls[i], near = balls.filter((o, j) => j !== i && dist(o, b) < 1.7), fit = shadeBall(b, near, dirs, 1.4); at0.push(b[0], b[1], b[2], b[3]); kinds.push(b[5][0], b[5][1], b[5][2], ...fit, ...b[4].map(v => Math.round(255 * Math.sqrt(v))), 0); }
  return { kinds: Uint8Array.from(kinds), atoms: Float32Array.from(at0) };
});

// ============================================================= the nucleosome ==
// 1KX5 (Davey and others, 2002): 147 pairs of DNA wound 1.7 left-handed turns on eight histones, their tails sticking out. The story winds
// its own string on it, so the string's way is the measured one made even: an arc of radius a that climbs, ARM turns of DNA to each side of
// the middle pair, the last ones letting go. The spool's own frame: that middle pair (the dyad) at 0, the DNA's way on x, away from the
// spool's middle y, z = x cross y; nanometres
const ARM = [1, 1, 1, 1, 1, .92, .42], frameOn = (f, [ky, kz], l, roll = 0) => { const k = Math.hypot(ky, kz), o = f.o, q = f.q; let to = q; const s = k < 1e-6 ? l : Math.sin(k * l) / k, c = k < 1e-6 ? 0 : (1 - Math.cos(k * l)) / k; const p = add(o, F.quatRot(q, k < 1e-6 ? [l, 0, 0] : [s, c * ky / k, c * kz / k])); if (k > 1e-6) to = F.quatMul(to, F.quatAxis([0, -kz / k, ky / k], k * l)); if (roll) to = F.quatMul(to, F.quatAxis([1, 0, 0], roll)); return { o: p, q: F.quatNorm(to) }; };
const nucleosome = () => part('nuc', () => {
  const a = readCIF(src('dna/pdb/1KX5.cif')), dna = c => pick(a, i => a.chain[i] === c && !a.het[i] && /^D[ACGT]$/.test(a.res[i])), I = dna('I'), Jc = dna('J'), pro = pick(a, i => 'ABCDEFGH'.includes(a.chain[i]) && !a.het[i]);
  const c1 = o => { const m = new Map(); for (let i = 0; i < o.n; i++) if (o.name[i] === "C1'") m.set(o.seq[i], pt(o, i)); return m; }, A = c1(I), B = c1(Jc), ks = [...A.keys()].sort((x, y) => x - y), bs = [...B.keys()].sort((x, y) => x - y), N = ks.length, MID = (N - 1) / 2;
  // the DNA's own middle line: what is left when the turn of the helix is averaged out (a window of one turn, ten and a half pairs)
  const P = ks.map((k, i) => mul(add(A.get(k), B.get(bs[N - 1 - i])), .05)), Wl = P.map((p, i) => { let s = [0, 0, 0], w = 0; for (let j = -5; j <= 5; j++) { const e = P[i + j]; if (!e) continue; const v = Math.abs(j) === 5 ? .75 : 1; s = mad(s, e, v); w += v; } return mul(s, 1 / w); });
  let ax = [0, 0, 0]; for (let i = 12; i < N - 12; i++) { const u = norm(sub(Wl[i + 8], Wl[i])), v = norm(sub(Wl[i], Wl[i - 8])); ax = add(ax, norm(cross(v, u))); } ax = norm(ax);
  let c = [0, 0, 0], n = 0; for (let i = 14; i < N - 14; i++) { c = add(c, Wl[i]); n++; } c = mul(c, 1 / n); const flat = d => mad(d, ax, -dot(d, ax));
  // (the middle of the round: not the mean of the points: the place all are equally far from)
  for (let k = 0; k < 200; k++) { let r = 0; for (let i = 14; i < N - 14; i++) r += len(flat(sub(Wl[i], c))) / n; let e = [0, 0, 0]; for (let i = 14; i < N - 14; i++) { const d = flat(sub(Wl[i], c)), l = len(d); e = mad(e, d, (l - r) / l / n); } c = add(c, e); }
  let rad = 0, sl = 0, sq = 0; for (let i = 14; i < N - 14; i++) { rad += len(flat(sub(Wl[i], c))) / n; sl += dot(sub(Wl[i], c), ax) * (i - MID); sq += (i - MID) ** 2; } const mid = Wl[MID], out = norm(flat(sub(mid, c))), way = cross(ax, out), sg = dot(sub(Wl[MID + 8], Wl[MID - 8]), way) > 0 ? 1 : -1; c = mad(c, ax, dot(sub(mid, c), ax));
  // in numbers: radius, how far it climbs a radian, and so its bend and its own turning
  const r = 4.18, climb = sl / sq / (STEP / r) * 1, b = climb, k2 = r * r + b * b, KAP = r / k2, TAUT = (b > 0 ? 1 : -1) * Math.abs(b) / k2;
  const T0 = norm(mad(mul(way, sg * r), ax, b)), Y = out, Z = cross(T0, Y), f = p => { const d = sub(p, mad(c, out, r)); return [dot(d, T0), dot(d, Y), dot(d, Z)]; };
  // its handedness in this frame, by the measured line: the roll a turn of DNA that brings the even way nearest to it
  const wayOf = roll => { const L = []; for (const s of [1, -1]) { let q = { o: [0, 0, 0], q: [0, 0, 0, 1] }; ARM.forEach((w, i) => { for (let e = 0; e < 10; e++) { L[MID + s * (10 * i + e)] = q.o; q = frameOn(q, [-KAP * w, 0], s * STEP, s * roll / 10); } }); } return L; };
  let best = [1e9, 0]; for (let q = -.30; q <= .30; q += .005) { const L = wayOf(q); let e = 0, m = 0; for (let i = MID - 58; i <= MID + 58; i++) { e += dist(L[i], f(Wl[i])) ** 2; m++; } e = Math.sqrt(e / m); if (e < best[0]) best = [e, q]; } const ROLL = best[1];
  // which way round the DNA stands at the middle pair: the strands' phosphates near it
  const phase = [I, Jc].map(o => { let s = 0, co = 0; const L = new Map(); for (let i = 0; i < o.n; i++) if (o.name[i] === 'P') L.set(o.seq[i], f(mul(pt(o, i), .1))); for (const p of L.values()) if (Math.abs(p[0]) < 2.2 && Math.hypot(p[1], p[2]) < 1.5) { const g = Math.atan2(p[2], p[1] + KAP * p[0] * p[0] / 2) - p[0] / TURN * TAU; s += Math.sin(g); co += Math.cos(g); } return Math.atan2(s, co); });
  const PH = Math.atan2(Math.sin(phase[0] - HELIX.phase[0]) + Math.sin(phase[1] - HELIX.phase[1]), Math.cos(phase[0] - HELIX.phase[0]) + Math.cos(phase[1] - HELIX.phase[1]));
  console.log(`1KX5: ${N} pairs, radius ${rad.toFixed(2)} nm, climbs ${(climb * TAU).toFixed(2)} nm a turn, ${sg > 0 ? 'on' : 'back'}; the even way is ${best[0].toFixed(2)} nm off it, ${ROLL.toFixed(3)} a turn of DNA; the strands stand ${(phase[0] / D2R).toFixed(0)} and ${(phase[1] / D2R).toFixed(0)} degrees round (ours ${(HELIX.phase[0] / D2R).toFixed(0)}, ${(HELIX.phase[1] / D2R).toFixed(0)}, turned by ${(PH / D2R).toFixed(0)})`);
  // the string on it, turn by turn: where each starts, its bend, how it stands
  const string = []; for (const s of [1, -1]) { let q = { o: [0, 0, 0], q: [0, 0, 0, 1] }, ph = PH; ARM.forEach((w, i) => { const to = frameOn(q, [-KAP * w, 0], s * TURN, s * ROLL); if (s > 0) string[7 + i] = { ...q, k: -KAP * w, ph }; const back = frameOn(q, [-KAP * w, 0], -TURN, 0); if (s < 0) string[6 - i] = { ...back, k: -KAP * w, ph }; ph -= s * ROLL; q = s > 0 ? to : frameOn(back, [0, 0], 0, -ROLL); }); string[s > 0 ? 'on' : 'off'] = { ...q, ph }; }
  const bent = (p, g) => { const y = p[1] * Math.cos(g.ph) - p[2] * Math.sin(g.ph), z = p[1] * Math.sin(g.ph) + p[2] * Math.cos(g.ph), f0 = frameOn(g, [g.k, 0], p[0]); return add(f0.o, F.quatRot(f0.q, [0, y, z])); };
  // the histones: four kinds, two of each; their tails as measured, those that stick far out cut
  const HC = [LIN('#776d92'), LIN('#646b90'), LIN('#8a7288'), LIN('#6d6386')], ctr = [0, -r, 0], hist = []; for (let i = 0; i < pro.n; i++) { const p = f(mul(pt(pro, i), .1)), t = HC['ABCDEFGH'.indexOf(pro.chain[i]) % 4], v = .90 + .2 * (((pro.seq[i] * 7919) % 13) / 13); if (dist(p, ctr) > 7.6) continue; hist.push([...p, { C: .188, N: .172, O: .156, S: .19 }[pro.el[i]] || .17, mul(t, v), 'ABCDEFGH'.indexOf(pro.chain[i]) % 4 * 64 + Math.round(63 * (((pro.seq[i] * 7919) % 13) / 13))]); }
  const one = turnBalls(0, 1), all = string.flatMap(g => one.map(b => [...bent(b, g), b[3], b[4], null]));
  // atom by atom: the histones that an eye can see while they stand alone, their light then and once the DNA lies on them (none: nobody sees it any
  // more); and the light on the DNA's own atoms on the spool, turn after turn
  const both = [...hist, ...all], bare = outside(hist), full = outside(both), li = hist.map((b, i) => i).filter(i => bare[i] > 24), s0 = shadeOf(hist, li), s1 = shadeOf(both, li), wound = shadeOf(both, all.map((b, i) => hist.length + i));
  const core = { P: li.flatMap(i => hist[i].slice(0, 3)), A: li.flatMap((i, k) => [hist[i][5], Math.round(100 * hist[i][3]), ...s0[k], full[i] > 24 ? s1[k][0] : 0, ...s1[k].slice(1)]) };
  console.log(`  histones ${hist.length} atoms, ${li.length} to be seen, ${li.filter(i => full[i] > 24).length} with the DNA on; the DNA's ${all.length}, ${all.filter((b, i) => full[hist.length + i] > 14).length} to be seen`);
  return { core, wound: wound.map((w, i) => (full[hist.length + i] > 14 ? w : [0, ...w.slice(1)])).flat(), KAP, ROLL, PH, r, on: string.on, off: string.off };
});

// ================================================================= the string ==
// Fourteen more spools on each side of the first, on the DNA that goes on from its two ends: 20 to 70 pairs lie between two of them and bend a
// little; which way the string goes is drawn. Then the skin of the chromosome behind it, spool by spool: loops of such string that stand
// off it (drawn), each spool a place, the way its axis lies and how open it is. String space: nanometres, the first spool's middle pair at 0,
// x along the DNA there, y away from the spool; the picture's own frame P (x right, y up, z to you) stands to it as TILT says
const TILT = (() => { const a = norm([.26, .84, .47]), d = [-.86, .10, -.30], y = norm(mad(d, a, -dot(d, a))); return F.quatBasis(cross(y, a), y, a); })(), curveAt = (P, u) => { const x = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), t = x - i, p = k => P[clamp(k, 0, P.length - 1)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
const SKINZ = -72, SKINR = 335;   // (the chromosome's skin behind the string: a drum's side, its nearest line at z = SKINZ in P)
const loop = () => part('loop', () => {
  const nuc = nucleosome(), R = rng(77), toP = p => F.quatRot(TILT, p), toS = p => F.quatRot(F.quatInv(TILT), p), qx = F.quatRot, ctr = [0, -nuc.r, 0], spools = [], pieces = [], run = [];
  // the next spool on a string whose end stands as the frame f, its strands turned by A: it is entered by its end `e` and left by the other
  const seat = (e, f, A) => { const E = nuc[e], O = nuc[e === 'on' ? 'off' : 'on'], q = F.quatNorm(F.quatMul(F.quatMul(f.q, F.quatAxis([1, 0, 0], A - E.ph)), F.quatInv(E.q))), at = sub(f.o, qx(q, E.o)); return { at, q, mid: add(at, qx(q, ctr)), out: { o: add(at, qx(q, O.o)), q: F.quatNorm(F.quatMul(q, O.q)) }, A: O.ph }; };
  const GUIDE = [[[-10, -2, 0], [-24, -11, -3], [-43, -6, -12], [-60, -20, -20], [-80, -40, -32], [-100, -30, -50], [-118, -4, -90]], [[-8, 3, 0], [-17, 14, -4], [-10, 30, -9], [10, 33, -13], [32, 25, -17], [54, 12, -23], [80, 18, -36], [106, 4, -58], [128, -12, -90]]];
  for (const side of [1, 0]) {
    const sg = side ? 1 : -1, was = [ctr, ...spools.map(o => o.mid)]; let beam = [{ bad: 0, f: side ? nuc.on : nuc.off, A: (side ? nuc.on : nuc.off).ph, sp: [], ps: [], run: [] }];
    for (let n = 0; n < 14; n++) {
      const next = []; for (const h of beam) for (let k = 0; k < 260; k++) {
        const m = 2 + Math.floor(5 * R() * R() + 1.2 * R()), bend = [.11 * (R() - .5), .11 * (R() - .5)], tw = (R() - .5) * TAU, ps = []; let f = h.f, A = h.A;
        for (let i = 0; i < m; i++) { const to = frameOn(f, bend, sg * TURN), a = side ? f : to; ps.push({ o: a.o, q: a.q, k: bend, ph: A + tw * (side ? i : i + 1) / m, tw: tw / m * (side ? 1 : -1) }); f = to; } A += tw;
        const s = seat(side ? 'off' : 'on', f, A), P = toP(s.mid), w = curveAt(GUIDE[side], (n + 1) / 14), prev = h.sp.length ? toP(h.sp[h.sp.length - 1].mid) : [0, 0, 0]; let bad = h.bad + 1.4 * dist(mul(add(P, prev), .5), w) + .4 * dist(P, w) + .7 * Math.abs(m - 3.4) + Math.max(0, P[2] + 2) * 14;
        for (const o of [...was, ...h.sp.map(o => o.mid)]) { const d = dist(o, s.mid); if (d < 13) bad += 25 * (13 - d); }
        for (const p of ps) { const q = add(p.o, qx(p.q, [TURN / 2, 0, 0])); const own = h.sp.length ? h.sp[h.sp.length - 1].mid : ctr; for (const o of [...was, ...h.sp.map(o => o.mid), s.mid]) { const d = dist(q, o); if (d < (o === own || o === s.mid ? 5.6 : 8)) bad += 40; } const e = toP(q); if (Math.hypot(e[0], e[1] + 3) < 8 && e[2] > -2 && n) bad += 200; }
        next.push({ bad, f: s.out, A: s.A, sp: [...h.sp, s], ps: [...h.ps, ...ps], run: [...h.run, m] });
      }
      next.sort((x, y) => x.bad - y.bad); beam = []; for (const h of next) if (beam.length < 60 && beam.filter(o => dist(o.sp[o.sp.length - 1].mid, h.sp[h.sp.length - 1].mid) < 3).length < 2) beam.push(h);
    }
    spools.push(...beam[0].sp); pieces.push(...beam[0].ps); run.push(beam[0].run); console.log(`  side ${side}: ${beam[0].bad.toFixed(0)}; ${beam[0].sp.map(o => toP(o.mid).map(v => v.toFixed(0)).join(',')).join('  ')}; turns between ${beam[0].run.join(' ')}`);
  }
  // ---- the loops of the skin: each from a foot on it, out, over and back, spool after spool, none nearer another than it may be
  const cell = 13, H = new Map(), key = p => p.map(v => Math.floor(v / cell)).join(), put = p => { const k = key(p); if (H.has(k)) H.get(k).push(p); else H.set(k, [p]); }, free = (p, d, but) => { const g = p.map(v => Math.floor(v / cell)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const o of H.get([g[0] + x, g[1] + y, g[2] + z].join()) || []) if (o !== but && dist(o, p) < d) return false; return true; };
  const HP = [toP(ctr), ...spools.map(o => toP(o.mid))]; HP.forEach(put); const L = [], axisZ = SKINZ - SKINR, foot = (a, y) => [SKINR * Math.sin(a), y, axisZ + SKINR * Math.cos(a)], out = p => norm([p[0], 0, p[2] - axisZ]), above = p => Math.hypot(p[0], p[2] - axisZ) - SKINR;
  // (feet stand in clumps, with gaps between them where you look down into the dark)
  const clump = []; for (let k = 0; k < 4000 && clump.length < 96; k++) { const p = [(R() - .5) * 2.5, (R() - .5) * 760]; if (clump.every(o => Math.hypot((o[0] - p[0]) * SKINR, o[1] - p[1]) > 62)) clump.push(p); }
  for (let k = 0; k < 900; k++) { const c = clump[Math.floor(R() * clump.length)], a = c[0] + (R() + R() - 1) * .10, y = c[1] + (R() + R() - 1) * 34, n0 = out(foot(a, y)), tall = 26 + 92 * Math.pow(R(), 1.6), n = 9 + Math.floor(15 * R()); let p = mad(foot(a, y), n0, -4 + 6 * R()), d = norm(add(n0, [1.1 * (R() - .5), 1.1 * (R() - .5), .4 * (R() - .5)])), wa = [R() - .5, R() - .5, R() - .5]; const S = [], lean = norm(cross(n0, [R() - .5, R() - .5, R() - .5]));
    for (let i = 0; i < n; i++) { const st = 12.2 + 5.5 * R() * R(); let ok = null; for (let t = 0; t < 9 && !ok; t++) { const j = .55 + .12 * t, e = norm(add(d, [j * (R() - .5) * 2, j * (R() - .5) * 2, j * (R() - .5) * 2])), q = mad(p, e, i ? st : 0), h = above(q); if (h < -10 || h > tall + 12) continue; if (Math.hypot(q[0], q[1]) < 120 && q[2] > -50 + .25 * Math.hypot(q[0], q[1])) continue; if (!free(q, 11.4, S[S.length - 1])) continue; ok = [q, e]; } if (!ok) break; p = ok[0]; S.push(p); wa = add(mul(wa, .8), mul([R() - .5, R() - .5, R() - .5], .9)); const h = above(p), turn = h > tall * .8 ? -.8 : i > n * .55 ? -.55 : .25; d = norm(add(add(mul(ok[1], 1.0), mul(wa, .55)), add(mul(out(p), turn), mul(lean, .35)))); }
    if (S.length > 4) { S.forEach(put); L.push(S); } else S.forEach(p => { const l = H.get(key(p)); void l; }); }
  const all = L.flat(), G = new Map(), gk = p => p.map(v => Math.floor(v / 32)).join(); [...HP, ...all].forEach(p => { const k = gk(p); if (G.has(k)) G.get(k).push(p); else G.set(k, [p]); }); const dirs = F.golden(26);
  const bulk = L.flatMap((S, l) => S.map((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], t = norm(sub(b, a)), u = F.onb(t), an = i * 2.1 + l + .8 * R(), ax = norm(add(add(mul(u[0], Math.cos(an)), mul(u[1], Math.sin(an))), mul(t, .55 * (R() - .5)))); const g = p.map(v => Math.floor(v / 32)), near = []; for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) for (const o of G.get([g[0] + x, g[1] + y, g[2] + z].join()) || []) if (o !== p && dist(o, p) < 66) near.push([...o, 5.6]); near.push([...mad([p[0], p[1], axisZ], out(p), 0), SKINR - 16]); const o = shadeBall([...p, 5.2], near, dirs, 80), deep = .35 + .65 * F.smooth(-6, 46, above(p)); return { p, ax, last: i === S.length - 1, o: [o[0] * deep, ...o.slice(1)] }; }));
  console.log(`the skin round it: ${L.length} loops, ${bulk.length} spools`);
  return { spools, pieces, run, bulk };
});

// ================================================================= the fibre ==
// The chromosomes' skin close by, as a picture that repeats: a square micrometre of loops of the same string, in tufts, seen from straight
// above; and sixteen tufts from the side, for the outline. Drawn, after Ris's pictures. Red and green: which way the surface faces,
// blue: how open it is to the light (0: nothing there)
function strings(R, { n, foot, tall, long, clump, wide }) {   // loops of beads: foot(): where one starts; [x, y, z, r]; z up
  const B = []; for (let k = 0; k < n; k++) { let p = foot(); const h0 = tall(), m = Math.round(long()), dirA = R() * TAU, r0 = 5.6 + 2.2 * R(); let d = norm([Math.cos(dirA) * .8, Math.sin(dirA) * .8, 1.1]), wa = [0, 0, 0]; if (clump) { const c = clump(p); d = norm([c[0] * .9 + .5 * (R() - .5), c[1] * .9 + .5 * (R() - .5), 1]); }
    for (let i = 0; i < m; i++) { B.push([p[0], p[1], p[2], r0 * (.82 + .36 * R())]); wa = add(mul(wa, .84), mul([R() - .5, R() - .5, R() - .5], wide)); const q = i / m, up = q < .35 ? .5 * (1 - p[2] / h0) : -.20 - .5 * q; d = norm(add(add(d, mul(wa, .6)), [0, 0, up])); p = mad(p, d, r0 * (1.42 + .5 * R())); if (p[2] < -14) break; } }
  return B;
}
function above(B, W, Hh, perX, scale, ss = 3) {   // balls seen along -z on a W x Hh picture (perX: goes round); -> normal, height
  const w = W * ss, h = Hh * ss, D = new Float32Array(w * h).fill(-1e9), I = new Int32Array(w * h).fill(-1), s = scale * ss; const wrap = perX ? [-1, 0, 1] : [0];
  B.forEach((b, i) => { for (const ox of wrap) for (const oy of wrap) { const cx = b[0] * s + ox * w, cy = b[1] * s + oy * h, r = b[3] * s, x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(w - 1, Math.floor(cx + r)), y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(h - 1, Math.floor(cy + r)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x - cx, dy = y - cy, q = r * r - dx * dx - dy * dy; if (q <= 0) continue; const z = b[2] * s + Math.sqrt(q); if (z > D[y * w + x]) { D[y * w + x] = z; I[y * w + x] = i; } } } });
  // how open each place is: what stands higher round it, sixteen ways, near and far
  const at = (x, y) => (perX ? D[((y + 64 * h) % h) * w + (x + 64 * w) % w] : x < 0 || y < 0 || x >= w || y >= h ? -1e9 : D[y * w + x]), out = [], RAYS = 16, STEPS = [2, 4, 7, 12, 20, 32, 50, 76].map(v => v * ss / 3);
  const near0 = (e, W0) => (perX ? (e > W0 / 2 ? e - W0 : e < -W0 / 2 ? e + W0 : e) : e);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { let c = 0, nx = 0, ny = 0, z = 0, o = 0, no = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const X = x * ss + i, Y = y * ss + j, k = Y * w + X, b = B[I[k]]; if (I[k] < 0) continue; c++; nx += near0(X - b[0] * s, w) / (b[3] * s); ny += near0(Y - b[1] * s, h) / (b[3] * s); z += D[k] / s; if ((i + j) & 1) continue;
      let sum = 0; for (let a = 0; a < RAYS; a++) { const an = (a + .5 * (i & 1)) / RAYS * TAU, ca = Math.cos(an), sa = Math.sin(an); let hz = 0; for (const t of STEPS) { const e = at(Math.round(X + ca * t), Math.round(Y + sa * t)); if (e > -1e8) hz = Math.max(hz, (e - D[k]) / t); } sum += 1 - hz / Math.sqrt(1 + hz * hz); } o += sum / RAYS; no++; }
    out.push(c ? [nx / c, ny / c, z / c, no ? o / no : .5, c / (ss * ss)] : [0, 0, 0, 0, 0]); }
  return out;
}
const jpeg = (px, w, h, q) => execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgb:-', '-sampling-factor', '4:4:4', '-quality', String(q), '-strip', 'jpg:-'], { input: Buffer.from(px), maxBuffer: 1 << 26 });
const fibre = () => part('fibre', () => {
  const R = rng(4242), N = 512, U = 1000, C = []; for (let k = 0; k < 9000 && C.length < 60; k++) { const p = [R() * U, R() * U], dd = o => { const x = Math.abs(o[0] - p[0]), y = Math.abs(o[1] - p[1]); return Math.hypot(Math.min(x, U - x), Math.min(y, U - y)); }; if (C.every(o => dd(o) > 104)) C.push([...p, R()]); }
  let cur = null; const B = strings(R, { n: 1250, foot: () => { cur = C[Math.floor(R() * C.length)]; const a = R() * TAU, r = 62 * Math.sqrt(R()); return [cur[0] + r * Math.cos(a), cur[1] + r * Math.sin(a), -10 + 34 * cur[2] - .22 * r]; }, tall: () => 40 + 76 * R(), long: () => 9 + 16 * R(), clump: p => { const d = [p[0] - cur[0], p[1] - cur[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }, wide: 1.15 });
  const T = above(B, N, N, true, N / U), hs = T.map(t => t[2]).sort((a, b) => a - b), lo = hs[Math.floor(.03 * hs.length)], hi = hs[Math.floor(.97 * hs.length)], q = v => Math.max(0, Math.min(255, Math.round(255 * v)));
  const px = new Uint8Array(3 * N * N); T.forEach((t, i) => { const dp = clamp((t[2] - lo) / (hi - lo)), o = t[4] ? clamp(t[3] * 1.25) * (.30 + .70 * dp) : .02; px.set([q(.5 + .5 * t[0]), q(.5 + .5 * t[1]), q(o)], 3 * i); });
  const o = { tile: jpeg(px, N, N, 82), n: B.length }; console.log(`the fibre: ${B.length} beads; ${(o.tile.length / 1024).toFixed(0)} kB`); return o;
});

// ============================================================= the chromosomes ==
// Twenty-three, each as long as its share of the letters (UCSC cytoBand, hg38) and all as thick; micrometres. Their shapes are made at the load
// (sets/dna.js) from these numbers: how long, where the centromere lies, each band's end and how dark it stains, the stalks of the five small ones
const MBUM = 7.5 / 248.956422;
const BANDS = (() => { const o = {}; for (const l of zlib.gunzipSync(fs.readFileSync(src('dna/ucsc/cytoBand.txt.gz'))).toString().split('\n')) { const [c, a, b, n, g] = l.split('\t'); if (g && /^chr(\d+|X)$/.test(c)) (o[c.slice(3)] = o[c.slice(3)] || []).push([+a, +b, n, g]); } return o; })();
const STAIN = { gneg: 0, gpos25: .3, gpos50: .55, gpos75: .8, gpos100: 1, gvar: .75, acen: .45, stalk: .1 }, r4 = v => +v.toFixed(4);
const CHR = [...Array.from({ length: 22 }, (_, i) => String(i + 1)), 'X'].map(id => { const b = BANDS[id].sort((p, q) => p[0] - q[0]), mb = b[b.length - 1][1] / 1e6, ac = b.filter(x => x[3] === 'acen'), st = b.find(x => x[3] === 'stalk'); return { id, mb: r4(mb), len: r4(mb * MBUM), cen: r4(ac[0][1] / 1e6 / mb), stalk: st ? [r4(st[0] / 1e6 / mb), r4(st[1] / 1e6 / mb)] : null, bands: b.map(x => [r4(x[1] / 1e6 / mb), STAIN[x[3]]]) }; });

// ===================================================================== the proteins ==
// Twenty-five predicted shapes (AlphaFold DB): gene, first and last residue where the chain is cut (signal peptides, loose ends), turn as it
// stands. Each: its surface (the first one's twice), its chain (one point a residue) and how it folds: a drawn film, worked out backwards. The measured
// or predicted fold is pulled apart, its long contacts let go first and its helices last, and the film is run the other way
const FOLDS = [['SRP9'], ['LENEP'], ['GNG5'], ['HBB'], ['MB'], ['ACTB'], ['CALM1'], ['CYCS'], ['KRAS', 1, 170], ['LYZ', 19], ['FTH1'], ['RHO', 1, 326], ['AQP1', 1, 234], ['VDAC1'], ['WDR5', 24], ['TPI1'], ['B2M', 21], ['RNH1'], ['SOD1'], ['PCNA'], ['YWHAZ', 1, 230], ['GNB1'], ['CTNNB1', 138, 664], ['ALB', 25], ['TP53', 94, 291]];
const FRAMES = [0, .20, .36, .50, .62, .73, .83, .92, 1];   // (the film of the twenty-four, a frame each: closer together towards the end, where the helices wind)
// helices and strands from the chain's middle line alone: 1 a helix, 2 a strand, 0 neither
const shapeAlong = P => { const n = P.length, d = (i, j) => (P[i] && P[j] ? dist(P[i], P[j]) : 0), o = new Uint8Array(n); for (let i = 0; i < n; i++) { if (Math.abs(d(i, i + 3) - .52) < .1 && Math.abs(d(i, i + 2) - .55) < .06) o[i] = o[i + 1] = o[i + 2] = o[i + 3] = 1; } const e = i => d(i - 1, i + 1) > .605 && (d(i - 2, i + 1) > .90 || d(i - 1, i + 2) > .90); for (let i = 1; i < n - 1; i++) if (!o[i] && e(i)) o[i] = 2; for (let i = 0; i < n;) { let j = i; while (j < n && o[j] === o[i]) j++; if (o[i] && j - i < (o[i] === 1 ? 5 : 3)) for (let k = i; k < j; k++) o[k] = 0; i = j; } return o; };
// the film: X its places, all lengths nm; far: 0 a loose ball, 1 a string drawn out. Returns frames from the drawn-out chain to the fold
function unfold(P, ss, frames, far, seed) {
  const n = P.length, R = rng(seed), g = () => (R() + R() + R() - 1.5) * .8, X = P.map(p => p.slice()), pairs = [], T = 900, film = []; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { const d = dist(P[i], P[j]), l = j - i; if (l < 5 ? true : d < .85) pairs.push([i, j, d, l < 5 ? (ss[i] === 1 && ss[j] === 1 ? .60 + .3 * ((i * 7) % 11) / 11 : l === 2 ? 2 : .30 + .3 * ((i * 5) % 7) / 7) : .06 + .50 * (1 - Math.min(1, l / (.5 * n))) * (.6 + .4 * R()), l < 5 ? .5 : .25]); }
  const fix = (i, j, d, k) => { const a = X[i], b = X[j], v = sub(b, a), l = len(v) || 1e-4, q = .5 * k * (l - d) / l; for (let c = 0; c < 3; c++) { a[c] += v[c] * q; b[c] -= v[c] * q; } };
  let c0 = [0, 0, 0]; const rg0 = Math.sqrt(P.reduce((s, p) => s + dot(p, p), 0) / n), want = rg0 * 2.1;
  for (let t = 0; t <= T; t++) {
    const s = t / T; if (t % (T / 60) === 0) film.push(X.map(p => p.slice()));
    const loose = clamp((s - .05) / .5), rg = Math.sqrt(X.reduce((e, p) => e + dot(p, p), 0) / n); for (let i = 0; i < n; i++) { const p = X[i]; for (let c = 0; c < 3; c++) p[c] += g() * .022 * loose; if (far) { const u = i / (n - 1) * 2 - 1; p[0] += .10 * u * Math.abs(u) * clamp((s - .08) / .3); p[1] *= 1 - .006 * loose; p[2] *= 1 - .006 * loose; } else if (rg < want) { const k = 1 + .010 * loose; for (let c = 0; c < 3; c++) p[c] *= k; } }
    for (let q = 0; q < 6; q++) { for (const [i, j, d, off, k] of pairs) if (s < off) fix(i, j, d, k * clamp((off - s) / .08)); else if (j - i === 2 && len(sub(X[i], X[j])) < .52) fix(i, j, .52, .5); for (let i = 0; i < n - 1; i++) fix(i, i + 1, .38, 1); if (q & 1) for (let i = 0; i < n; i++) for (let j = i + 3; j < n; j++) { const a = X[i], b = X[j], x = a[0] - b[0]; if (x > .5 || x < -.5) continue; const y = a[1] - b[1]; if (y > .5 || y < -.5) continue; const z = a[2] - b[2], d2 = x * x + y * y + z * z; if (d2 < .2025) fix(i, j, .46, .6); } }
    c0 = [0, 0, 0]; for (const p of X) c0 = mad(c0, p, 1 / n); for (const p of X) for (let c = 0; c < 3; c++) p[c] -= c0[c] * .5;
  }
  // smoothed over time, the frames wanted, from drawn out to folded
  const S = film.map((f, k) => f.map((p, i) => { let a = [0, 0, 0], w = 0; const r = Math.min(2, k, film.length - 1 - k); for (let e = -r; e <= r; e++) { a = add(a, film[k + e][i]); w++; } return mul(a, 1 / w); })); S[0] = P.map(p => p.slice()); return frames.map(u => { const x = (1 - u) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(x)), t = x - i; return S[i].map((p, k) => F.mix3(p, S[i + 1][k], t)); });
}
const protein = (gene, lo, hi, k) => part('p-' + gene, () => {
  const all = readCIF(src(`dna/alphafold/${gene}.cif`)), ca0 = []; for (let i = 0; i < all.n; i++) if (all.name[i] === 'CA') ca0.push([all.seq[i], all.b[i]]); let a = lo || 0, b = hi || 1e9; if (!lo) a = ca0.find(c => c[1] > 68)[0]; if (!hi) b = [...ca0].reverse().find(c => c[1] > 68)[0]; const at = pick(all, i => all.seq[i] >= a && all.seq[i] <= b), CA = []; for (let i = 0; i < at.n; i++) if (at.name[i] === 'CA') CA.push(mul(pt(at, i), .1));
  // it stands with its longest side a little off the upright, its broad side to you
  let c = [0, 0, 0]; for (const p of CA) c = mad(c, p, 1 / CA.length); const axis = (P, w) => { let v = norm([.3, .8, .5]); for (let q = 0; q < 60; q++) { let u = [0, 0, 0]; for (const p of P) { let d = sub(p, c); if (w) d = sub(d, mul(w, dot(d, w))); u = mad(u, d, dot(d, v)); } v = norm(u); } return v; }, y = axis(CA), x = axis(CA, y), z = cross(x, y), R = rng(100 + k), Q = F.quatMul(F.quatAxis([0, 0, 1], (R() - .5) * 1.3), F.quatMul(F.quatAxis([1, 0, 0], (R() - .5) * .8), F.quatAxis([0, 1, 0], (R() - .5) * 1.2))), turnIt = p => F.quatRot(Q, [dot(sub(p, c), x), dot(sub(p, c), y), dot(sub(p, c), z)]);
  const P = CA.map(turnIt), ss = shapeAlong(P);
  const hero = k === 0;
  const film = hero ? unfold(P, ss, Array.from({ length: 40 }, (_, i) => i / 39), 1, 9) : unfold(P, ss, FRAMES, 0, 40 + k); let far = 0; for (const p of P) far = Math.max(far, len(p)); console.log(`  ${gene}: ${CA.length} residues (${a} to ${b}), ${[1, 2].map(q => ss.filter(v => v === q).length).join(' in helices, ')} in strands, reach ${far.toFixed(1)} nm, ${film[0].reduce((s, p) => Math.max(s, len(p)), 0).toFixed(1)} drawn out`);
  return { ss, film, P, far, a, b };
});

// its atoms in the frame its chain lies in (nanometres): those an eye outside can see, each with its residue, its element and the light that
// reaches it; and the way each piece of its ribbon lies: along the C to O of its residue
const ELEM = { C: 0, N: 1, O: 2, S: 3 }, BIG = { C: .188, N: .172, O: .156, S: .19 };   // (radii with the hydrogens that hang on them: so a protein is closed, as it is)
const body = (gene, lo, hi, k) => part('e-' + gene, () => {
  const p = protein(gene, lo, hi, k), all = readCIF(src(`dna/alphafold/${gene}.cif`)), ca = new Map(); for (let i = 0; i < all.n; i++) if (all.name[i] === 'CA') ca.set(all.seq[i], [all.b[i], mul(pt(all, i), .1)]);
  let a = lo || 0, b = hi || 1e9; const good = [...ca].filter(c => c[1][0] > 68).map(c => c[0]); if (!lo) a = Math.min(...good); if (!hi) b = Math.max(...good); const seqs = [...ca.keys()].filter(s => s >= a && s <= b).sort((x, y) => x - y); if (seqs.length !== p.P.length) throw new Error(gene + ': another chain');
  const fit = superpose(seqs.map(s => ca.get(s)[1]), p.P), at = pick(all, i => all.seq[i] >= a && all.seq[i] <= b), n = seqs.length, N = seqs.map(() => null), C = new Map();
  for (let i = 0; i < at.n; i++) if (at.name[i] === 'C') C.set(at.seq[i], pt(at, i)); for (let i = 0; i < at.n; i++) if (at.name[i] === 'O' && C.has(at.seq[i])) N[at.seq[i] - a] = norm(F.quatRot(fit.q, sub(pt(at, i), C.get(at.seq[i]))));
  const balls = []; for (let i = 0; i < at.n; i++) balls.push([...fit.f(mul(pt(at, i), .1)), BIG[at.el[i]] || .17, at.seq[i] - a, ELEM[at.el[i]] || 0]); balls.sort((x, y) => x[4] - y[4]);
  const see = outside(balls), li = balls.map((e, i) => i).filter(i => see[i] > 24), sh = shadeOf(balls, li); console.log(`  ${gene}: ${n} residues, ${balls.length} atoms, ${li.length} to be seen`);
  return { n: li.length, P: li.map(i => balls[i].slice(0, 3)), res: li.map(i => balls[i][4]), el: li.map(i => balls[i][5]), S: sh, N: N.map((v, i) => v || N[i - 1] || [0, 1, 0]) };
});
// the thirteen of the next chapter: the outer atoms its file has (data/atp.bin), in the frame of its own meshes, with the light each has alone
const thirteen = () => part('parts', () => { const A = read('atp'), out = {}; for (const h of A.meta.hall) { if (out[h.mesh]) continue; const S = A.arrays['skin_' + (/^ATP5MC/.test(h.mesh) ? 'ATP5MC1' : h.mesh)], B = []; let x = 0, y = 0, z = 0; for (let i = 0; i < S.length; i += 3) { x += S[i] / 100; y += S[i + 1] / 100; z += S[i + 2] / 100; B.push([x, y, z, .185]); } out[h.mesh] = { P: B.map(b => b.slice(0, 3)), S: shadeOf(B, B.map((b, i) => i)) }; console.log(`  ${h.mesh}: ${B.length} atoms`); } return out; });

// ---- where the twenty-five hang, all in one plane and to one scale, and how each is turned: its flattest way to you, a barrel's or a wheel's hole
// to you, a bundle upright. Then each in turn goes to the emptiest place there is for its outline, until the gaps are all alike
const SCALE = .066, HALF = [1.27, 1.01], MIDDLE = [0, .035];   // (set units a nanometre; the room beside the story's panel, half its width and height, and its middle)
const seats = (PR, BO) => part('seats', () => {
  const eig = m => { const a = m.map(o => o.slice()), v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let n = 0; n < 24; n++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(a[p][q]) < 1e-9) continue; const th = .5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th); for (let i = 0; i < 3; i++) { const x = a[i][p], y = a[i][q]; a[i][p] = c * x - s * y; a[i][q] = s * x + c * y; } for (let i = 0; i < 3; i++) { const x = a[p][i], y = a[q][i]; a[p][i] = c * x - s * y; a[q][i] = s * x + c * y; } for (let i = 0; i < 3; i++) { const x = v[i][p], y = v[i][q]; v[i][p] = c * x - s * y; v[i][q] = s * x + c * y; } } return [0, 1, 2].map(i => [a[i][i], [v[0][i], v[1][i], v[2][i]]]).sort((x, y) => x[0] - y[0]); };
  const HOLE = new Set(['VDAC1', 'TPI1', 'PCNA']), TALL = new Set(['RHO', 'AQP1', 'FTH1', 'YWHAZ']), R = rng(8123), lean = [], out = [], NF = PR.length;
  for (let k = 0; k < NF; k++) { const g = FOLDS[k][0], X = PR[k].P, ss = PR[k].ss, n = X.length, C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], D = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], want = HOLE.has(g) ? 2 : 1, st = want === 1 ? 3 : 2; for (let j = 0; j < n; j++) { for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) C[a][c] += X[j][a] * X[j][c]; if (ss[j] === want && ss[j + st] === want) { const d = sub(X[j], X[j + st]); for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) D[a][c] += d[a] * d[c]; } }
    const E = eig(C); let z = E[0][1], y = E[2][1]; if (HOLE.has(g) && g !== 'PCNA') z = eig(D)[2][1]; if (TALL.has(g)) { y = eig(D)[2][1]; z = norm(sub(z, mul(y, dot(z, y)))); } else y = norm(sub(y, mul(z, dot(y, z)))); if (R() < .5) z = mul(z, -1); const q0 = F.quatInv(F.quatBasis(cross(y, z), y, z)), hole = HOLE.has(g) || g === 'WDR5' || g === 'GNB1' || g === 'RNH1', e = [hole ? .30 : .2 * (R() - .5), hole ? -.32 : .5 * (R() - .5), TALL.has(g) ? .3 * (R() - .5) : hole ? 6.28 * R() : .5 + 1.2 * R()];
    const q = F.quatNorm(F.quatMul(F.quatMul(F.quatAxis([1, 0, 0], e[0]), F.quatMul(F.quatAxis([0, 1, 0], e[1]), F.quatAxis([0, 0, 1], e[2]))), q0)); lean.push(q);
    const G = .025, S = new Map(); for (const p of BO[k].P) { const w = mul(F.quatRot(q, p), SCALE), a = Math.round(w[0] / G), b = Math.round(w[1] / G); S.set(a + 1000 * b, [a * G, b * G]); } out.push([...S].filter(([key]) => ![1, -1, 1000, -1000].every(o => S.has(key + o))).map(e => e[1])); }
  const order = lean.map((_, k) => k).sort((a, b) => out[b].length - out[a].length), at = []; order.forEach((k, i) => { const a = i * F.GOLDEN + .7, r = k ? Math.sqrt((NF - i) / NF) : 0; at[k] = [MIDDLE[0] + HALF[0] * .8 * r * Math.cos(a), MIDDLE[1] + HALF[1] * .8 * r * Math.sin(a)]; });
  const GR = .035, NX = Math.ceil(2 * HALF[0] / GR), NY = Math.ceil(2 * HALF[1] / GR), gap = new Float64Array(NF); const field = but => { const T = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = MIDDLE[0] - HALF[0] + i * GR, y = MIDDLE[1] - HALF[1] + j * GR; let d = Math.min(x - MIDDLE[0] + HALF[0], HALF[0] - x + MIDDLE[0], y - MIDDLE[1] + HALF[1], HALF[1] - y + MIDDLE[1]) * 2 + .02; for (let k = 0; k < NF; k++) { if (k === but) continue; const ax = at[k][0] - x, ay = at[k][1] - y; let q = d * d; for (const p of out[k]) { const u = ax + p[0], v = ay + p[1], e = u * u + v * v; if (e < q) q = e; } d = Math.sqrt(q); } T[j * NX + i] = d; } return T; };
  for (let n = 0; n < 26; n++) for (const k of n ? order : [...order].reverse()) { const T = field(k), room = (x, y) => { let d = 9; for (const p of out[k]) { const i = Math.round((x + p[0] - MIDDLE[0] + HALF[0]) / GR), j = Math.round((y + p[1] - MIDDLE[1] + HALF[1]) / GR); d = Math.min(d, i < 0 || j < 0 || i >= NX || j >= NY ? -.1 : T[j * NX + i]); if (d < 0) break; } return d; }; let best = -9, to = at[k]; const far = n < 6 ? 9 : n < 14 ? .5 : .15; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = MIDDLE[0] - HALF[0] + i * GR, y = MIDDLE[1] - HALF[1] + j * GR; if (Math.hypot(x - at[k][0], y - at[k][1]) > far) continue; if (!k && Math.hypot(x - MIDDLE[0], y - MIDDLE[1]) > .30) continue; const s = room(x, y) - .004 * Math.hypot(x - at[k][0], y - at[k][1]); if (s > best) { best = s; to = [x, y]; } } at[k] = to; gap[k] = best; }
  console.log(`the seats: gaps from ${Math.min(...gap).toFixed(3)} to ${Math.max(...gap).toFixed(3)} set units`); return { at, lean, gap: Math.min(...gap) };
});

// ==================================================================== the file ==
// where the genes of the twenty-five lie (Ensembl, GRCh38): chromosome, millions of letters from its top
const GENES = { SRP9: ['1', 225.784], LENEP: ['1', 154.994], GNG5: ['1', 84.498], HBB: ['11', 5.227], MB: ['22', 35.622], ACTB: ['7', 5.545], CALM1: ['14', 90.402], CYCS: ['7', 25.103], KRAS: ['12', 25.266], LYZ: ['12', 69.351], FTH1: ['11', 61.964], RHO: ['3', 129.532], AQP1: ['7', 30.918], VDAC1: ['5', 133.989], WDR5: ['9', 134.147], TPI1: ['12', 6.873], B2M: ['15', 44.715], RNH1: ['11', .501], SOD1: ['21', 31.664], PCNA: ['20', 5.121], YWHAZ: ['8', 100.934], GNB1: ['1', 1.839], CTNNB1: ['3', 41.227], ALB: ['4', 73.412], TP53: ['17', 7.675] };
const H = helix(), NUC = nucleosome(), LP = loop(), FB = fibre(), PR = FOLDS.map(([g, a, b], k) => protein(g, a, b, k)), BO = FOLDS.map(([g, a, b], k) => body(g, a, b, k)), TH = thirteen(), SEATS = seats(PR, BO);
// the chains: each frame of each a cube of its own size (a step of a 127th of it); the first one's film apart, with which way its ribbon lies
const FILM = [], REACH = []; for (const p of PR.slice(1)) for (const f of p.film) { let r = 0; for (const q of f) r = Math.max(r, ...q.map(Math.abs)); REACH.push(r); FILM.push(...f.flat().map(v => Math.round(127 * v / r))); }
const HERO = PR[0], heroP = Int16Array.from(HERO.film.flat(2), v => Math.round(v * 800));
const colsOf = (a, w) => { const n = a.length / w, o = new a.constructor(a.length); for (let i = 0; i < n; i++) for (let k = 0; k < w; k++) o[k * n + i] = a[w * i + k]; return o; };   // (each number's row by itself zips better)
// how long human proteins are (UniProt, the reviewed ones): sixty-five steps from the shortest to the longest
const LONG = (() => { const l = fs.readFileSync(src('dna/uniprot/human_reviewed.tsv'), 'utf8').trim().split('\n').slice(1).map(x => +x.split('\t')[2]).filter(v => v > 0).sort((a, b) => a - b); return Array.from({ length: 65 }, (_, i) => l[Math.round(i / 64 * (l.length - 1))]); })();
const REACH2 = PR.map(p => Math.max(...p.P.flat().map(Math.abs))), chainP = Int16Array.from(PR.flatMap((p, k) => p.P.flat().map(v => Math.round(32767 * v / REACH2[k])))), chainN = Int8Array.from(BO.flatMap(b => b.N.flat().map(v => Math.round(127 * v))));
const frame = f => ({ o: f.o.map(r4), q: f.q.map(v => +v.toFixed(6)), ph: +f.ph.toFixed(4) });
// atoms as they are kept: a two hundredth of a nanometre a step, each as the way from the one before; their light in thirty-two steps
const steps = L => { const o = []; let x = [0, 0, 0]; for (const p of L) { const q = p.map(v => Math.round(200 * v)); o.push(q[0] - x[0], q[1] - x[1], q[2] - x[2]); x = q; } return colsOf(Int16Array.from(o), 3); }, tone = (a, w = 4) => colsOf(Uint8Array.from(a, v => (v ? Math.min(255, v & 248 | 4) : 0)), w), triples = a => Array.from({ length: a.length / 3 }, (_, i) => a.slice(3 * i, 3 * i + 3));
const allP = BO.flatMap(b => b.P), THN = Object.keys(TH);
write('dna', { meshes: {}, images: { tile: FB.tile },
  arrays: { coreP: steps(triples(NUC.core.P)), coreA: colsOf(Uint8Array.from(NUC.core.A, (v, i) => (i % 10 < 2 ? v : v ? Math.min(255, v & 248 | 4) : 0)), 10), woundA: tone(NUC.wound), protP: steps(allP), protR: Uint8Array.from(BO.flatMap(b => b.res.map((r, i) => (i ? r - b.res[i - 1] : r)))), protE: Uint8Array.from(BO.flatMap(b => b.el)), protA: tone(BO.flatMap(b => b.S.flat())), partA: tone(THN.flatMap(k => TH[k].S.flat())), helixAtoms: H.atoms, helixKinds: H.kinds, film: Int8Array.from(FILM), filmR: Float32Array.from(REACH), filmS: Uint8Array.from(PR.flatMap(p => [...p.ss])), heroP, chainP, chainN, bulkP: colsOf(Int16Array.from(LP.bulk.flatMap(b => b.p), v => Math.round(v * 16)), 3), bulkA: colsOf(Uint8Array.from(LP.bulk.flatMap(b => [...b.ax.map(v => 127.5 + 127 * v), ...b.o]), v => v & 248 | 4), 7), bulkL: Uint8Array.from(LP.bulk, b => (b.last ? 1 : 0)), pieceQ: Float32Array.from(LP.pieces.flatMap(p => [...p.o, ...p.q, ...p.k, p.ph, p.tw])), spools: Float32Array.from(LP.spools.flatMap(p => [...p.at, ...p.q])) },
  meta: { unit: UNIT, turn: TURN, phase: HELIX.phase, spool: { kap: NUC.KAP, roll: NUC.ROLL, ph: NUC.PH, r: NUC.r, arm: ARM, on: frame(NUC.on), off: frame(NUC.off) }, tilt: TILT, folds: FOLDS.map(([g], k) => ({ gene: g, n: PR[k].P.length, atoms: BO[k].n, seat: SEATS.at[k].map(r4), lean: SEATS.lean[k].map(v => +v.toFixed(5)), reach: +PR[k].far.toFixed(2), box: +REACH2[k].toFixed(4), chr: CHR.findIndex(c => c.id === GENES[g][0]), u: r4(GENES[g][1] / CHR.find(c => c.id === GENES[g][0]).mb) })), scale: SCALE, heroFrames: HERO.film.length, frames: FRAMES.length, parts: Object.fromEntries(THN.map(k => [k, TH[k].P.length])), lengths: LONG, run: LP.run, chr: CHR } });
