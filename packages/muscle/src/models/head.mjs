// data/head.bin: one motor of the muscle and the threads it works between, from measured structures (PDB; src/notes/head.md says which, and what is
// drawn). Lengths in nanometres.
//   MUSCLE_SRC=<downloads> node packages/muscle/src/models/head.mjs [--cache <folder> [--fresh <stage,...>]]        (about three minutes; with a cache, less)
// The scene's frame: x along the thin thread towards the sarcomere's middle (its pointed end), y up, z to you; the thread's axis is y = z = 0, and the
// motor we watch hangs from its protein number 0, below it. The thin thread is one protein (actin) turned and shifted by TW and RISE; number i of it
// stands at turn(x, i * TW) and i * RISE along x.
// The motor's parts, each a closed surface of its own: 0 the motor itself (with its cleft open, as before the swing), 1 the hinge (converter) and the long
// helix of the lever, 2 and 3 the two light chains round it (1 to 3 as after the swing). A point of them hangs on one or two of six bones; where each
// bone stands in each state of the motor is worked out here from the measured poses (meta.pose).
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import { read, F, write, src, readCIF, pick, molecule } from './lib.mjs';
import { clusters } from '../../../../tools/forms/leave.mjs';
const { dot, cross, sub, add, mul, norm, dist, clamp, mix, rng, quatRot, quatMul, quatInv, quatAxis, quatNorm } = F, D2R = Math.PI / 180, arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CACHE = arg('--cache'), FRESH = (arg('--fresh') || '').split(','), kept = (name, make) => { if (!CACHE) return make(); const f = path.join(CACHE, 'head-' + name + '.v8'); if (fs.existsSync(f) && !FRESH.includes(name)) return v8.deserialize(fs.readFileSync(f)); const t = Date.now(), r = make(); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); console.log(`made: ${name}, ${((Date.now() - t) / 1000).toFixed(0)} s`); return r; };

// ================================================================ frames ==
// the least-squares turn and shift that lay the points P on R (Horn 1987)
function superpose(P, R) {
  const n = P.length, cp = [0, 0, 0], cq = [0, 0, 0], S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { cp[c] += P[i][c] / n; cq[c] += R[i][c] / n; }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) S[a][b] += (P[i][a] - cp[a]) * (R[i][b] - cq[b]);
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S; let M = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
  const up = M.flat().reduce((s, v) => s + Math.abs(v), 0); for (let i = 0; i < 4; i++) M[i][i] += up;
  for (let k = 0; k < 60; k++) { const m = M.map(r => [0, 1, 2, 3].map(j => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j] + r[3] * M[3][j])), big = Math.max(...m.flat().map(Math.abs)); M = m.map(r => r.map(v => v / big)); }
  const w = M.map(r => r[0] + .1 * (r[1] + r[2] + r[3])), l = Math.hypot(...w), q = [w[1] / l, w[2] / l, w[3] / l, w[0] / l], t = sub(cq, quatRot(q, cp)), f = p => add(quatRot(q, p), t);
  return { q, t, f, rms: Math.sqrt(P.reduce((s, p, i) => s + dist(f(p), R[i]) ** 2, 0) / n), n };
}
const cas = (a, c) => { const m = new Map(); for (let i = 0; i < a.n; i++) if (a.chain[i] === c && a.name[i] === 'CA' && !a.het[i]) m.set(a.seq[i], [a.x[i], a.y[i], a.z[i]]); return m; };
const fit = (A, B, ok = () => true) => { const P = [], R = []; for (const [k, p] of A) if (B.has(k) && ok(k)) { P.push(p); R.push(B.get(k)); } return superpose(P, R); };
const middle = m => { let s = [0, 0, 0]; for (const p of m.values()) s = add(s, p); return mul(s, 1 / m.size); };
const moved = (a, f) => { for (let i = 0; i < a.n; i++) [a.x[i], a.y[i], a.z[i]] = f([a.x[i], a.y[i], a.z[i]]); return a; };
const open = id => moved(readCIF(src(`head/${id}.cif`)), p => mul(p, .1)), copy = a => pick(a, () => true), chain = (a, c, ok = () => true) => pick(a, i => a.chain[i] === c && !a.het[i] && ok(a.seq[i]));
const join = (...L) => { const o = copy(L[0]); for (const a of L.slice(1)) { for (const k in o) if (k !== 'n') for (const v of a[k]) o[k].push(v); o.n += a.n; } return o; };
const turnX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], c * p[1] - s * p[2], s * p[1] + c * p[2]]; };
// 8EFI (rigor: the motor on its thread) gives the frame: its file's z is the thread's axis (its five actins, checked), pointed end up it
const TW = -360 * 6 / 13, RISE = 2.79, helix = (i, p) => { const q = turnX(p, TW * i * D2R); return [q[0] + RISE * i, q[1], q[2]]; };   // (13 to 6 turns; measured here 166.8 degrees and 2.79 nm)
const RIG = open('8EFI'); {
  let best = null; const mid = [...'BCDEF'].map(c => middle(cas(RIG, c))); for (let x = 22; x < 26; x += .01) for (let y = 22; y < 26; y += .01) { const d = mid.map(p => Math.hypot(p[0] - x, p[1] - y)), a = d.reduce((s, v) => s + v, 0) / 5, e = d.reduce((s, v) => s + (v - a) ** 2, 0); if (!best || e < best.e) best = { e, x, y, a }; }
  const f = middle(cas(RIG, 'F')), m = middle(new Map([...cas(RIG, 'M')].filter(([k]) => k < 700))), a = Math.atan2(m[1] - best.y, m[0] - best.x), ey = [-Math.cos(a), -Math.sin(a), 0], ez = cross([0, 0, 1], ey);
  moved(RIG, p => { const d = [p[0] - best.x, p[1] - best.y, p[2] - f[2]]; return [d[2], dot(d, ey), dot(d, ez)]; }); console.log(`8EFI's axis at ${best.x.toFixed(2)}, ${best.y.toFixed(2)}; its actins' middles ${best.a.toFixed(2)} nm from it`);
}
const ACT = cas(RIG, 'F'), BOUND = cas(RIG, 'M'), GRIP = k => k >= 517 && k <= 590 && !(k > 562 && k < 578);   // (what of the motor lies on actin and keeps its shape in every state)

// ========================================================== the motor's poses ==
const laid = (a, c, to = BOUND, ok = GRIP) => { const s = fit(cas(a, c), to, ok); console.log(`  laid on the thread by ${s.n} residues: ${(10 * s.rms).toFixed(2)} A`); return moved(copy(a), s.f); };
console.log('primed (37PY), after the swing (9YKN, 8EFI), folded back (8ACT)'); const PRE = laid(open('37PY'), 'A'), POST = laid(open('9YKN'), 'H'), FOLD = laid(open('8ACT'), 'B');
const ADP = (() => { const a = open('8EFH'), L = [...'BCDEF'], up = L.map(c => [middle(cas(a, c))[2], c]).sort((p, q) => p[0] - q[0]).map(e => e[1]), to = L.map(c => [middle(cas(RIG, c))[0], c]).sort((p, q) => p[0] - q[0]).map(e => e[1]); const s = [up, up.slice().reverse()].map(U => { const P = [], R = []; U.forEach((c, i) => { const A = cas(a, c), B = cas(RIG, to[i]); for (const [k, p] of A) if (B.has(k)) { P.push(p); R.push(B.get(k)); } }); return superpose(P, R); }).sort((p, q) => p.rms - q.rms)[0]; console.log(`8EFH by its five actins on 8EFI's: ${(10 * s.rms).toFixed(2)} A`); return moved(a, s.f); })();
const ADPL = (() => { const a = open('8EFE'), s = fit(cas(a, 'A'), cas(ADP, 'A'), k => k > 640 && k < 782); return moved(a, s.f); })();
const LIGHT = { E: 'J', R: 'L' }; { const h = middle(new Map([...cas(POST, 'H')].filter(([k]) => k > 785 && k < 800))), near = (p, q) => (dist(middle(cas(POST, p)), h) < dist(middle(cas(POST, q)), h) ? p : q); LIGHT.E = near('J', 'K'); LIGHT.R = near('L', 'M'); console.log('9YKN: with chain H go', LIGHT.E, 'and', LIGHT.R); }
// the six bones: which residues each is known by
const BONES = { n: k => (k >= 6 && k <= 198) || (k >= 652 && k <= 700), up: k => (k >= 218 && k <= 450) || (k >= 602 && k <= 620), low: GRIP, conv: k => k >= 714 && k <= 775, lev: k => k >= 780 && k <= 806, end: k => k >= 811 && k <= 838 }, BONE = Object.keys(BONES);
const I = { q: [0, 0, 0, 1], t: [0, 0, 0] }, after = (b, a) => ({ q: quatNorm(quatMul(b.q, a.q)), t: add(quatRot(b.q, a.t), b.t) }), inv = a => { const q = quatInv(a.q); return { q, t: mul(quatRot(q, a.t), -1) }; }, qt = s => ({ q: s.q, t: s.t });
const pre = cas(PRE, 'A'), post = cas(POST, 'H'), adp = cas(ADP, 'A'), adpl = cas(ADPL, 'A'), fold = cas(FOLD, 'B'), bone = (A, B, b) => { const s = fit(A, B, BONES[b]); return { ...qt(s), rms: s.rms }; };
// (the motor's own surface is made as it stands primed, the lever's as it stands after the swing: from there each bone's turn and shift to its state)
const POSE = { primed: [I, I, I, bone(post, pre, 'conv'), bone(post, pre, 'lev')], adp: [bone(pre, adp, 'n'), bone(pre, adp, 'up'), bone(pre, adp, 'low'), bone(post, adp, 'conv'), bone(post, adpl, 'lev')], rigor: [bone(pre, BOUND, 'n'), bone(pre, BOUND, 'up'), bone(pre, BOUND, 'low'), I, I] };
{ const rel = after(inv(bone(post, fold, 'lev')), bone(post, fold, 'end')); POSE.primed.push(after(POSE.primed[4], rel)); POSE.adp.push(after(POSE.adp[4], I)); POSE.rigor.push(I); }   // (the lever's far end was seen in the primed state only in the folded-back pair, 8ACT: taken from there)
for (const s in POSE) console.log(s.padEnd(7), POSE[s].map((b, i) => `${BONE[i]} ${(2 * Math.acos(Math.min(1, Math.abs(b.q[3]))) / D2R).toFixed(0)} deg${b.rms ? ' (' + (10 * b.rms).toFixed(1) + ' A left)' : ''}`).join(', '), ' lever end', add(quatRot(POSE[s][5].q, post.get(840)), POSE[s][5].t).map(v => v.toFixed(1)).join(' '));

// ============================================================== the atoms ==
// the motor: 37PY, with the two loops no one sees in it (202 to 213, 625 to 643) from 9YKN, laid in by the residues on either side
const loop = (lo, hi) => { const s = fit(post, pre, k => (k >= lo - 9 && k < lo) || (k > hi && k <= hi + 9)); return moved(chain(POST, 'H', k => k >= lo && k <= hi), s.f); };
const MOTOR = join(chain(PRE, 'A', k => k >= 4 && k <= 711), loop(202, 213), loop(625, 643)), LEVER = chain(POST, 'H', k => k >= 700 && k <= 843), ELC = chain(POST, LIGHT.E), RLC = chain(POST, LIGHT.R), PARTS = [MOTOR, LEVER, ELC, RLC];
const ACTIN = chain(RIG, 'F');
// tropomyosin and troponin of one side (6KN8, calcium bound), its fifteen actins laid on the thread; then rolled on to where tropomyosin lies under a motor (8EFI)
const ROLL = -10.8, THIN = open('6KN8'), REG = (() => {
  const s0 = fit(cas(THIN, 'H'), ACT), P = [], R = []; for (const c of 'ABCDEFGHIJKLMNO') { const A = cas(THIN, c), i = Math.round(s0.f(middle(A))[0] / RISE); for (const [k, p] of A) if (ACT.has(k)) { P.push(p); R.push(helix(i, ACT.get(k))); } } const s = superpose(P, R); console.log(`6KN8's fifteen actins on the thread: ${(10 * s.rms).toFixed(1)} A`); moved(THIN, p => turnX(s.f(p), ROLL * D2R));
  // (the first residues of each chain are seen in the next molecule's overlap: brought here by one period, 14 proteins along)
  const lead = c => moved(chain(THIN, c, k => k >= 0 && k <= 10), p => helix(14, p)), side = c => { const m = chain(THIN, c); return m; };
  const RS = [['R', 'S'], ['Y', 'Z']].map(l => middle(cas(THIN, l[0]))), pq = cas(THIN, 'P').get(11), best = [0, 1].map(k => Math.min(...[-14, 0, 14].map(i => dist(helix(i, RS[k]), pq)))), pair = best[0] < best[1] ? ['R', 'S'] : ['Y', 'Z'], sh = [-14, 0, 14].map(i => [dist(helix(i, middle(cas(THIN, pair[0]))), pq), i]).sort((a, b) => a[0] - b[0])[0][1], ends = c => moved(chain(THIN, c, k => k >= -1 && k <= 10), p => helix(sh, p)); void lead; void side;
  return { tm: [join(ends(pair[0]), chain(THIN, 'P')), join(ends(pair[1]), chain(THIN, 'Q'))], tn: ['T', 'U', 'V'].map(c => chain(THIN, c)) };
})();
// the thick thread (8G4L): its axis is the file's z, three-fold; x towards the sarcomere's middle, as the tails run. Turned so that the pair Y, Z, the one that
// is awake in the scene, leaves it upwards
const THICK = open('8G4L'), HUB = [43.41, 42.17], KNOT = c => middle(new Map([...cas(THICK, c)].filter(([k]) => k >= 840 && k <= 844))); {
  moved(THICK, p => [p[2], p[0] - HUB[0], p[1] - HUB[1]]); const j = mul(add(KNOT('Y'), KNOT('Z')), .5), a = Math.atan2(j[2], j[1]); moved(THICK, p => { const q = turnX(p, -a); return [q[0] - j[0], q[1], q[2]]; });
}
const PERIOD = 43, third = p => turnX(p, 120 * D2R);
// where the folded-back heads lie: the three pairs of one third, each head's motor, lever and lever's end from their first places
const PAIRS = [['A', 'B'], ['Y', 'Z'], ['e', 'f']], FOLDED = PAIRS.map(p => p.map(c => { const m = cas(THICK, c), body = k => BONES.n(k) || BONES.up(k) || BONES.low(k), A = fit(pre, m, body), b = fit(post, m, BONES.lev), e = fit(post, m, BONES.end); return { knot: KNOT(c), bones: [qt(A), qt(b), qt(e)], rms: [A.rms, b.rms, e.rms] }; }));
console.log('folded back:', FOLDED.map((p, i) => PAIRS[i].join('') + ' ' + p.map(h => `knot ${h.knot.map(v => v.toFixed(1)).join(' ')} (${h.rms.map(r => (10 * r).toFixed(1)).join(', ')} A left)`).join('; ')).join('\n             '));

// ============================================================== surfaces ==
const KIND = { ASP: 1, GLU: 1, LYS: 1.05, ARG: 1.05, HIS: .5, SER: .3, THR: .2, ASN: .4, GLN: .4, GLY: .1, PRO: 0, ALA: -.2, CYS: -.3, MET: -.5, VAL: -.6, ILE: -.7, LEU: -.7, PHE: -.8, TYR: -.4, TRP: -.8 };
// a chain's colour is kept as a change of its part's colour (.5: none): each residue a little its own, the charged ones lighter, the greasy ones deeper, a slow drift along the chain
function toner(a, seed, tone = () => 1, amp = 1, tint = null) { const r = rng(seed * 7919 + 13), own = new Map(), lo = a.seq.reduce((s, v) => Math.min(s, v), 1e9), hi = a.seq.reduce((s, v) => Math.max(s, v), -1e9); return i => { const s = a.seq[i]; if (!own.has(s)) own.set(s, [r() - .5, r() - .5]); const [u, v] = own.get(s), k = KIND[a.res[i]] || 0, t = (s - lo) / Math.max(1, hi - lo) - .5, l = .5 * tone(s) * (1 + amp * (.10 * k + .16 * u) + .05 * t); const T = tint ? tint(s) : [1, 1, 1]; return [T[0] * l * (1 + amp * .05 * v + .10 * amp * t), T[1] * l, T[2] * l * (1 - amp * (.05 * v + .12 * t - .03 * k))]; }; }
const ang = a => moved(copy(a), p => mul(p, 10));
const skin = (a, seed, o = {}) => F.scaled(molecule(ang(a), { cell: o.cell || 1.1, blur: o.blur || 1.35, col: toner(a, seed, o.tone, o.amp, o.tint) }), .1);   // (.near: the atom behind each point)
const grid = (a, C) => { const H = new Map(), key = (x, y, z) => Math.floor(x / C) + 4096 * (Math.floor(y / C) + 4096 * Math.floor(z / C)); for (let i = 0; i < a.n; i++) { const k = key(a.x[i], a.y[i], a.z[i]), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); } return (p, fn) => { for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let h = -1; h < 2; h++) for (const i of H.get(key(p[0] + e * C, p[1] + f * C, p[2] + h * C)) || []) fn(i, (p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2); }; };
// how deep a point lies against another protein (1: hidden): there a mistake of the outline costs nothing
const hidden = (m, others) => { if (!others) return null; const near = grid(others, .7), h = new Float32Array(F.count(m)); for (let v = 0; v < h.length; v++) { let b = .49; near(F.at(m.pos, v), (i, d) => { if (d < b) b = d; }); h[v] = b < .16 ? 1 : b < .36 ? .4 : 0; } return h; };
const thin = (m, tris, h, w) => { const o = F.decimate(m, tris, (p, n, i) => (1 - (h ? .85 * h[i] : 0)) * (w ? w(p, i) : 1), { paint: .001 }); o.near = o.map.map(i => m.near[i]); return o; };
const patched = m => { const near = m.near, tag = new Map(); for (let i = 0; i < near.length; i++) tag.set(m.pos[3 * i] + ',' + m.pos[3 * i + 1] + ',' + m.pos[3 * i + 2], near[i]); const o = clusters(m); o.near = Int32Array.from({ length: F.count(o) }, (_, i) => tag.get(o.pos[3 * i] + ',' + o.pos[3 * i + 1] + ',' + o.pos[3 * i + 2])); o.patched = true; o.rough.fill(.5); return o; };
const outer = (a, m) => [...new Set(m.near)].sort((p, q) => p - q).map(i => [a.x[i], a.y[i], a.z[i]]);
// The light round a point: ao, and what of a light from a direction l comes through the protein and its neighbours: c0 + dot(c, l), the best such fit over the directions
// its face looks to. So a protein lit from any side keeps its own shade, however it is turned (dir: four signed bytes, c0 and c, 127 = 1.6)
const SPHERE = Array.from({ length: 150 }, (_, i) => { const y = 1 - (2 * i + 1) / 150, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; });
function lit(m, bvh, { reach = 2.2, far = 9 } = {}) {
  const n = F.count(m), C = new Float32Array(4 * n), ao = new Float32Array(n); m.dir = new Int8Array(4 * n);
  for (let v = 0; v < n; v++) {
    const p = F.at(m.pos, v), N = F.at(m.nrm, v), o = add(p, mul(N, .05)); let occ = 0, all = 0; const A = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0]);
    for (const d of SPHERE) { const c = dot(d, N); if (c < .04) continue; const t = bvh.ray(o[0], o[1], o[2], d[0], d[1], d[2], far, false), q = t / reach; all += c; if (t < reach) occ += c * (1 - q * q); const s = t < far ? 0 : 1, b = [1, d[0], d[1], d[2]], w = c; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) A[i][j] += w * b[i] * b[j]; A[i][4] += w * b[i] * s; } }
    ao[v] = 1 - occ / all; for (let i = 0; i < 4; i++) A[i][i] += i ? .35 : 1e-3;   // (a little stiffness: the slope stays small where the directions say little)
    for (let i = 0; i < 4; i++) { let b = i; for (let j = i + 1; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[b][i])) b = j; [A[i], A[b]] = [A[b], A[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const k = A[j][i] / A[i][i]; for (let q = i; q < 5; q++) A[j][q] -= k * A[i][q]; } } for (let i = 0; i < 4; i++) C[4 * v + i] = A[i][4] / A[i][i];
  }
  F.smoothed(m, [ao], 1); F.smoothed(m, [C], 1, 4);
  // (a point at the bottom of a sliver is black by itself, and seen along the surface it is a black fleck: lifted to the middle value of those round it)
  const near = Array.from({ length: n }, () => new Set()); for (let i = 0; i < m.idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = m.idx[i + e], b = m.idx[i + (e + 1) % 3]; near[a].add(b); near[b].add(a); } { const was = ao.slice(); for (let v = 0; v < n; v++) { const l = [...near[v]].map(j => was[j]).sort((x, y) => x - y); if (l.length > 2 && was[v] < l[l.length >> 1]) ao[v] = l[l.length >> 1]; } }
  for (let v = 0; v < n; v++) { m.ao[v] = clamp(ao[v]); m.sun[v] = 1; for (let i = 0; i < 4; i++) m.dir[4 * v + i] = Math.round(127 * clamp(C[4 * v + i] / 1.6, -1, 1)); } return m;
}
const together = L => { const o = F.merge(L); o.near = null; o.dir = new Int8Array(4 * F.count(o)); let v = 0; for (const m of L) { o.dir.set(m.dir, 4 * v); v += F.count(m); } o.patched = true; o.kinds = true; return o; };
const put = (m, f, turn) => F.moved(m, f, undefined);

// ---- which bones a point of the motor hangs on: the two nearest by its residue's and its neighbours' places, evened out over half a nanometre
const SEAT = { motor: k => (BONES.low(k) || (k > 455 && k < 602) || (k > 621 && k < 648) ? 2 : BONES.up(k) || (k > 206 && k <= 455) || (k >= 600 && k <= 621) ? 1 : 0), lever: k => (k <= 777 ? 3 : k <= 808 ? 4 : 5) };
function hang(m, a, part) {
  const ca = []; for (let i = 0; i < a.n; i++) if (a.name[i] === 'CA') ca.push([[a.x[i], a.y[i], a.z[i]], part === 0 ? SEAT.motor(a.seq[i]) : part === 1 ? SEAT.lever(a.seq[i]) : part === 2 ? 4 : 5]);
  for (let v = 0; v < F.count(m); v++) { m.kind[4 * v] = part; if (part > 1) { m.kind[4 * v + 1] = m.kind[4 * v + 2] = part + 2; m.kind[4 * v + 3] = 0; continue; } const p = F.at(m.pos, v), w = [0, 0, 0, 0, 0, 0]; let near = 9, at = 0; for (const [c, b] of ca) { const d = dist(p, c); if (d < near) { near = d; at = b; } w[b] += Math.exp(-d * d / .30); } w[at] += 1e-6; const o = [0, 1, 2, 3, 4, 5].sort((x, y) => w[y] - w[x]); m.kind[4 * v + 1] = o[0]; m.kind[4 * v + 2] = o[1]; m.kind[4 * v + 3] = Math.round(255 * w[o[1]] / (w[o[0]] + w[o[1]])); }
  return m;
}
// (soft: rounder and rounder bodies for the levels seen from far, whose few triangles cannot follow every fold)
const SOFT = [{ cell: 1.1, blur: 1.35 }, { cell: 1.4, blur: 1.9 }, { cell: 2.2, blur: 3.2 }, { cell: 3, blur: 4.4 }], TINT = k => (k < 205 || (k > 650 && k < 700) ? [.93, .80, .84] : k < 456 ? [1.04, 1.06, .98] : k < 517 ? [.88, .86, .92] : [1.02, .94, .92]),   // (the motor's four parts, a shade apart: its N end, the two lips of the cleft, the rod between)
  RAW = kept('raw', () => ({ parts: SOFT.map((o, l) => PARTS.map((a, i) => skin(a, i + 1, i === 1 && !l ? { ...o, blur: 1.2 } : i ? o : { ...o, tint: TINT }))), actin: SOFT.map(o => skin(ACTIN, 9, { ...o, amp: .55 })), tn: SOFT.map(o => skin(join(...REG.tn), 12, { ...o, amp: .7 })), tm: SOFT.map((o, l) => REG.tm.map((a, i) => skin(a, 20 + i, l ? { cell: o.cell, blur: Math.min(o.blur, 2.6) } : o))) }));
SOFT.forEach((o, l) => console.log('surfaces:', RAW.parts[l].map(m => F.tris(m)).join(', '), '| actin', F.tris(RAW.actin[l]), '| troponin', F.tris(RAW.tn[l]), '| tropomyosin', RAW.tm[l].map(m => F.tris(m)).join(', ')));
// the motor at four levels, all four parts in one mesh; its light: the motor's own and that of the lever as it stands in the middle of the swing
const posed = (m, k, L) => { const o = F.clone(m); for (let v = 0; v < F.count(o); v++) { const p = F.at(m.pos, v), n = F.at(m.nrm, v), q = k; F.put(o.pos, v, add(quatRot(q.q, p), q.t)); F.put(o.nrm, v, quatRot(q.q, n)); } return o; };
const HEAD = kept('head', () => [[10800, 2700, 1900, 2000], [2000, 560, 400, 440], [540, 150, 100, 110], [176, 46, 36, 36], [76, 18, 16, 16]].map((T, lev) => {
  const M = PARTS.map((a, i) => { const raw = RAW.parts[[0, 1, 1, 1, 2][lev]][i], h = i ? hidden(raw, i === 1 ? join(ELC, RLC) : LEVER) : null, k = patched(thin(raw, T[i], h)); return hang(k, a, i); });
  // (each part is lit among the others as they stand after ADP's state: the motor by the lever brought to it, the lever by the motor brought to it)
  const toMotor = after(inv(POSE.adp[0]), POSE.adp[3]), lever = M.slice(1), B0 = F.bvh([M[0], ...lever.map(m => posed(m, toMotor))]), B1 = F.bvh([posed(M[0], inv(toMotor)), ...lever]); lit(M[0], B0); lever.forEach(m => lit(m, B1)); console.log(`  the motor, level ${lev}: ${M.map(m => F.tris(m)).join(' + ')}`); return M;
}));
const ACT4 = kept('actin', () => {
  const nb = [-4, -3, -2, -1, 1, 2, 3, 4], round = join(...nb.map(i => moved(copy(ACTIN), p => helix(i, p)))), cord = [-14, 0, 14].flatMap(i => [i, i + 1]).flatMap(i => RAW.tm[1].map(m => F.moved(F.decimate(m, 5000, null, { paint: 0 }), p => helix(i, p))));
  const some = F.decimate(RAW.actin[1], 1600, null, { paint: 0 }), own = m => F.bvh([m, ...cord, ...[-6, -5, ...nb, 5, 6].map(i => F.moved(some, p => helix(i, p)))]);
  // what no eye reaches, deep in the thread, is left out
  return [1320, 480, 200].map((T, l) => { let k = thin(RAW.actin[l], Math.round(T * 1.1), hidden(RAW.actin[l], round)); k = patched(k); lit(k, own(k)); const keep = []; for (let f = 0; f < k.idx.length; f += 3) if (Math.max(k.ao[k.idx[f]], k.ao[k.idx[f + 1]], k.ao[k.idx[f + 2]]) > .10) keep.push(k.idx[f], k.idx[f + 1], k.idx[f + 2]); const near = k.near, dir = k.dir, o = F.picked(k, Uint32Array.from(keep)); o.near = Int32Array.from(o.keep, i => near[i]); o.dir = new Int8Array(4 * o.keep.length); o.keep.forEach((i, j) => { for (let c = 0; c < 4; c++) o.dir[4 * j + c] = dir[4 * i + c]; }); delete o.keep; o.patched = true; console.log(`  actin: ${F.tris(k)}, of them seen ${F.tris(o)}`); return o; });
});
// tropomyosin's two chains (kind 0, 1) and troponin (kind 2, 3, 4: T, I, C) of one side of the thread, 14 proteins long
const CORD = kept('cord', () => {
  const some = F.decimate(RAW.actin[1], 1200, null, { paint: 0 }), thread = Array.from({ length: 24 }, (_, i) => F.moved(some, p => helix(i - 9, p))), tnA = join(...REG.tn), which = i => (tnA.chain[i] === 'T' ? 2 : tnA.chain[i] === 'U' ? 3 : 4);
  return [[1200, 2100], [280, 460]].map((T, l) => { const L = [...RAW.tm[l].map((m, i) => { const k = patched(thin(m, T[0], hidden(m, REG.tm[1 - i]))); for (let v = 0; v < F.count(k); v++) k.kind[4 * v] = i; return k; }), (() => { const k = patched(thin(RAW.tn[l], T[1])); for (let v = 0; v < F.count(k); v++) k.kind[4 * v] = which(k.near[v]); return k; })()], B = F.bvh([...L, ...thread]); L.forEach(m => lit(m, B)); console.log(`  tropomyosin and troponin: ${L.map(m => F.tris(m)).join(' + ')}`); return L; });
});
// (the first 133 residues behind the levers are the necks: a mesh of their own, since they lift off)
const TAILS = 972;
// ---- the thick thread's back: a third of it, one period long: the tails (0), titin (1), C-protein (2), what of them can be seen
const BACK = kept('back', () => {
  const X0 = -20.5, TAIL = c => { const n = c.length > 1 ? null : c; return n && 'ABGHIJKLMNOPQRSTUVWXYZefkl'.includes(n); }, inX = x => x > X0 - .25 && x < X0 + PERIOD + .25, all = [];
  // every third's chains, wrapped into one period, then the slice of a third of a turn is what is drawn (each chain once)
  const part = k => pick(THICK, i => { const c = THICK.chain[i]; if (THICK.het[i]) return false; const on = k === 0 ? TAIL(c) && THICK.seq[i] >= TAILS : k === 1 ? c === 'm' || c === 'n' : c === 'o'; return on && inX(THICK.x[i]) && Math.hypot(THICK.y[i], THICK.z[i]) > (k ? 0 : 3.3); });
  // (what the box of the file cuts off at one end comes in at the other: titin and the tails run on into the next period)
  const wrap = k => { const L = [part(k)]; for (const s of [-1, 1]) L.push(moved(pick(THICK, i => { const c = THICK.chain[i]; if (THICK.het[i]) return false; const on = k === 1 ? c === 'm' || c === 'n' : k === 2 ? c === 'o' : false; return on && inX(THICK.x[i] + s * PERIOD); }), p => [p[0] + s * PERIOD, p[1], p[2]])); return join(...L); };
  const A = [part(0), wrap(1), wrap(2)]; console.log('  the thick thread, atoms of a third:', A.map(a => a.n).join(', '), 'x', A.map(a => Math.min(...a.x).toFixed(1) + ' to ' + Math.max(...a.x).toFixed(1)).join('; ')); void all;
  const out = [];
  for (const [T, o] of [[[2100, 1050, 500], { cell: 1.35, blur: 1.75 }], [[640, 320, 140], { cell: 2, blur: 2.7 }]]) {
    const M = A.map((a, k) => skin(a, 40 + k, o)), L = M.map((m, k) => { const h = hidden(m, join(...A.filter((_, j) => j !== k))), o = patched(thin(m, T[k], h)); for (let v = 0; v < F.count(o); v++) o.kind[4 * v] = k; return o; });
    const turn = (m, a, s) => F.moved(m, p => { const q = turnX(p, a * D2R); return [q[0] + s, q[1], q[2]]; }), B = F.bvh([...L, ...L.flatMap(m => [turn(m, 120, 0), turn(m, 240, 0), turn(m, 0, PERIOD), turn(m, 0, -PERIOD)])]); L.forEach(m => lit(m, B, { reach: 2.6 })); console.log(`  the thick thread: ${L.map(m => F.tris(m)).join(' + ')}`); out.push(L);
  }
  return { L: out, atoms: A };
});
// ---- fourteen proteins of the thin thread with what lies on them, for the threads further off: each protein still a body of its own (kind 0; its number of the fourteen beside
// it, so that the set finds its atoms), what no eye reaches left out; tropomyosin (1), troponin (2)
const THREAD = kept('thread', () => {
  const some = F.decimate(RAW.actin[1], 300, null, { paint: 0 }), wall = Array.from({ length: 34 }, (_, i) => i - 10).filter(i => i < 0 || i > 13).map(i => F.moved(some, p => helix(i, p)));
  return [[60, 90, 130, 1, 2], [20, 26, 40, 2, 2]].map(([A, C, N, ra, rc]) => {
    const one = patched(thin(RAW.actin[ra], A, hidden(RAW.actin[ra], join(...[-2, -1, 1, 2].map(i => moved(copy(ACTIN), p => helix(i, p))))))), on = (t, e) => Object.assign(F.moved(t, p => helix(e, p)), { near: t.near }), L = [];
    for (let i = 0; i < 14; i++) { const m = F.moved(one, p => helix(i, p)); m.near = one.near; m.patched = true; m.kind = new Uint8Array(4 * F.count(m)); for (let v = 0; v < F.count(m); v++) { m.kind[4 * v] = 0; m.kind[4 * v + 1] = i; } L.push(m); }
    for (const e of [0, 1]) { for (const t of RAW.tm[rc]) { const m = patched(thin(on(t, e), C)); for (let v = 0; v < F.count(m); v++) m.kind[4 * v] = 1; L.push(m); } const m = patched(thin(on(RAW.tn[rc], e), N)); for (let v = 0; v < F.count(m); v++) { m.kind[4 * v] = 2; m.kind[4 * v + 1] = e; } L.push(m); }
    const B = F.bvh([...L, ...wall]); L.forEach(m => lit(m, B)); const all = together(L), keep = []; for (let f = 0; f < all.idx.length; f += 3) if (Math.max(all.ao[all.idx[f]], all.ao[all.idx[f + 1]], all.ao[all.idx[f + 2]]) > .08) keep.push(all.idx[f], all.idx[f + 1], all.idx[f + 2]);
    const dir = all.dir, o = F.picked(all, Uint32Array.from(keep)); o.dir = new Int8Array(4 * o.keep.length); o.keep.forEach((i, j) => { for (let c = 0; c < 4; c++) o.dir[4 * j + c] = dir[4 * i + c]; }); delete o.keep; o.patched = true; o.kinds = true; console.log(`  fourteen of the thread: ${F.tris(all)}, of them seen ${F.tris(o)}`); return o;
  });
});
// ---- the thick thread from further off: a picture of its back, a third of a turn by one period, seen from outside: how far out it stands, which way it faces (along, round), how
// open it is (first picture), and what it is: titin, C-protein, its tone (second); the set lays it on a ring
const PIC = { w: 256, h: 128, r0: 4, r1: 11 }, WRAP = kept('wrap', () => {
  const L = BACK.L[0], Q = 3, W = PIC.w * Q, H = PIC.h * Q, top = new Float32Array(W * H), S = new Float32Array(7 * W * H), a = new Uint8Array(4 * PIC.w * PIC.h), b = new Uint8Array(4 * PIC.w * PIC.h); let gone = 0;
  L.forEach((m, kind) => { for (let f = 0; f < m.idx.length; f += 3) for (let copy3 = 0; copy3 < 3; copy3++) for (const s of [0, PERIOD, -PERIOD]) {
    const id = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], P = id.map(i => { const q = turnX(F.at(m.pos, i), 120 * copy3 * D2R); return [q[0] + s, Math.atan2(q[2], q[1]), Math.hypot(q[1], q[2])]; }), t0 = P[0][1]; for (const p of P) p[1] = t0 + (p[1] - t0 - 2 * Math.PI * Math.round((p[1] - t0) / (2 * Math.PI)));
    const U = P.map(p => [(p[0] + 20.5) / PERIOD * W, p[1] / (120 * D2R) * H, p[2]]), x0 = Math.max(0, Math.ceil(Math.min(...U.map(u => u[0])) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(...U.map(u => u[0])) - .5)), y0 = Math.max(0, Math.ceil(Math.min(...U.map(u => u[1])) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(...U.map(u => u[1])) - .5)); if (x1 < x0 || y1 < y0) continue;
    const [A, B, C] = U, D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(D) < 1e-9) continue; const T = id.map(i => { const q = turnX(F.at(m.nrm, i), 120 * copy3 * D2R); return q; });
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, v = ((px - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (py - A[1])) / D, w = ((B[0] - A[0]) * (py - A[1]) - (px - A[0]) * (B[1] - A[1])) / D, u = 1 - v - w; if (u < 0 || v < 0 || w < 0) continue; const r = u * A[2] + v * B[2] + w * C[2], o = y * W + x; if (r <= top[o]) continue; top[o] = r; const th = (py / H) * 120 * D2R, c = Math.cos(th), sn = Math.sin(th), n = [0, 1, 2].map(k => u * T[0][k] + v * T[1][k] + w * T[2][k]), l = Math.hypot(...n), mixd = g => u * g(id[0]) + v * g(id[1]) + w * g(id[2]); S.set([n[0] / l, (-sn * n[1] + c * n[2]) / l, r, mixd(i => m.ao[i]), kind === 1 ? 1 : 0, kind === 2 ? 1 : 0, mixd(i => m.col[3 * i + 1])], 7 * o); }
  } });
  for (let j = 0; j < PIC.h; j++) for (let i = 0; i < PIC.w; i++) { const s = [0, 0, 0, 0, 0, 0, 0]; let n = 0; for (let e = 0; e < Q * Q; e++) { const o = (j * Q + (e / Q | 0)) * W + i * Q + e % Q; if (top[o] > 0) { n++; for (let c = 0; c < 7; c++) s[c] += S[7 * o + c]; } } const o = 4 * (j * PIC.w + i); b[o + 3] = 255; if (!n) { gone++; a[o] = a[o + 1] = 128; a[o + 3] = 25; b[o + 2] = 128; continue; } a[o] = Math.round(127.5 + 127 * s[0] / n); a[o + 1] = Math.round(127.5 + 127 * s[1] / n); a[o + 2] = 255 * clamp((s[2] / n - PIC.r0) / (PIC.r1 - PIC.r0)); a[o + 3] = 255 * clamp(s[3] / n * (.4 + .6 * n / Q / Q)); b[o] = 255 * s[4] / n; b[o + 1] = 255 * s[5] / n; b[o + 2] = 255 * clamp(s[6] / n); }
  console.log(`  the thick thread's picture: ${PIC.w} x ${PIC.h}, ${(100 * gone / PIC.w / PIC.h).toFixed(1)} % of it open`); return [a, b];
});
// ---- the neck: the first 133 residues behind the two levers, a coil of two (8G4L, chains Y and Z), straightened: x along it from the levers, 0 to LONG. And how
// the three pairs' necks lie on the thick thread at rest: five places along each, from the levers (knot) to where it goes under
const at2 = (a, b, k) => mul(add(a.get(k), b.get(k)), .5), NECKS = PAIRS.map(p => { const a = cas(THICK, p[0]), b = cas(THICK, p[1]), on = p[0] === 'e' ? ['G', 'H'].map(c => cas(THICK, c)) : null, P = [842, 874, 907, 940, 973].map(k => { let s = [0, 0, 0], n = 0; for (let e = -4; e <= 4; e++) { const q = k + e; if (q < 840) continue; const v = a.has(q) ? at2(a, b, q) : on && on[0].has(q) ? add(at2(on[0], on[1], q), [PERIOD, 0, 0]) : null; if (v) { s = add(s, v); n++; } } return mul(s, 1 / n); }); console.log('neck of', p.join(''), P.map(v => v.map(x => x.toFixed(1)).join(' ')).join(' | ')); return P; });
const NECK = kept('neck', () => {
  const lo = 842, hi = 975, a = cas(THICK, 'Y'), b = cas(THICK, 'Z'), mid = k => at2(a, b, k), P = []; for (let k = lo; k <= hi; k++) { let s = [0, 0, 0], n = 0; for (let e = -5; e <= 5; e++) if (a.has(k + e) && k + e >= lo - 2) { s = add(s, mid(k + e)); n++; } P.push(mul(s, 1 / n)); }
  const T = P.map((p, i) => norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]))); let u = norm(cross(T[0], [0, 0, 1])); const U = T.map(t => { u = norm(sub(u, mul(t, dot(u, t)))); return u; }), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + dist(P[i], P[i - 1]));
  const straight = c => moved(chain(THICK, c, k => k >= lo && k <= hi), p => { let bi = 0, bd = 9; P.forEach((q, i) => { const d = dist(p, q); if (d < bd) { bd = d; bi = i; } }); const d = sub(p, P[bi]), t = T[bi], v = U[bi], w = cross(t, v); return [L[bi] + dot(d, t), dot(d, v), dot(d, w)]; });
  const A = ['Y', 'Z'].map(straight), LONG = L[L.length - 1]; console.log(`  the neck: ${LONG.toFixed(1)} nm`);
  return { long: LONG, L: [[1250, 1.3, 1.1], [160, 1.9, 1.4], [38, 2.6, 2]].map(([T, blur, cell]) => { const K = A.map((m, i) => { const r = skin(m, 60 + i, { blur, cell }), k = patched(thin(r, T, hidden(r, A[1 - i]))); for (let v = 0; v < F.count(k); v++) k.kind[4 * v] = i; return k; }), B = F.bvh(K); K.forEach(m => lit(m, B, { reach: 1.4 })); console.log('  the neck:', K.map(m => F.tris(m)).join(' + ')); return K; }) };
});

// ===================================================== the small molecules ==
// ADP, phosphate and magnesium as they sit in the primed motor (37PY); ATP is that ADP with the phosphate brought on to it. [x, y, z, which atom: 0 C, 1 N, 2 O, 3 P, 4 Mg]
const EL = { C: 0, N: 1, O: 2, P: 3, MG: 4 }, het = r => { const o = []; for (let i = 0; i < PRE.n; i++) if (PRE.res[i] === r) o.push([PRE.x[i], PRE.y[i], PRE.z[i], EL[PRE.el[i]], PRE.name[i]]); return o; }, adpA = het('ADP'), piA = het('PO4'), mgA = het('MG');
const at3 = l => l.map(a => a.slice(0, 4)), pb = adpA.find(a => a[4] === 'PB'), pp = piA.find(a => a[3] === 3); console.log('ADP at', middle(new Map(adpA.map((a, i) => [i, a]))).map(v => v.toFixed(1)).join(' '), 'its base', middle(new Map(adpA.filter(a => /^[NC]\d$/.test(a[4])).map((a, i) => [i, a]))).map(v => v.toFixed(1)).join(' ')); console.log(`ADP ${adpA.length} atoms, phosphate ${piA.length}, ${(10 * dist(pb, pp)).toFixed(1)} A apart in the motor`);

// ================================================== room for the atoms ==
// the set draws a small picture in space of each protein's outer atoms (which way the nearest one's middle lies), PITCH nanometres a point, all in one box
const SKIN = { motor: outer(MOTOR, RAW.parts[0][0]), lever: [LEVER, ELC, RLC].flatMap((a, i) => outer(a, RAW.parts[0][i + 1])), actin: outer(ACTIN, RAW.actin[0]), tn: outer(join(...REG.tn), RAW.tn[0]) }, PITCH = .125, ATLAS = (() => {
  const L = Object.entries(SKIN).map(([s, A]) => {
    const n = A.length; let c = [0, 0, 0]; for (const p of A) c = add(c, mul(p, 1 / n)); const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of A) { const d = sub(p, c); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b] / n; }
    const turn = v => C.map(r => dot(r, v)), box = E => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const p of A) for (let k = 0; k < 3; k++) { const v = dot(p, E[k]); lo[k] = Math.min(lo[k], v - .3); hi[k] = Math.max(hi[k], v + .3); } const w = hi.map((v, k) => Math.ceil((v - lo[k]) / PITCH) + 3); return { E, lo, w, vol: w[0] * w[1] * w[2] }; };
    let e1 = [.3, 1, .2]; for (let k = 0; k < 200; k++) e1 = norm(turn(e1)); let e2 = norm(cross(e1, [.2, .1, 1])); for (let k = 0; k < 200; k++) { e2 = turn(e2); e2 = norm(sub(e2, mul(e1, dot(e1, e2)))); } const a = box([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), b = box([e1, e2, cross(e1, e2)]); return { s, ...(a.vol < b.vol ? a : b) };
  }).sort((a, b) => b.vol - a.vol);
  const order = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; let best = null;
  for (let W = 64; W <= 208; W += 8) for (let H = 48; H <= 160; H += 8) {
    const put = []; let D = 0, sum = 0; for (const e of L) { let got = null; const xs = [0, ...put.map(q => q.at[0] + q.n[0])], ys = [0, ...put.map(q => q.at[1] + q.n[1])], zs = [0, ...put.map(q => q.at[2] + q.n[2])]; for (const o of order) { const n = o.map(k => e.w[k]); if (n[0] > W || n[1] > H) continue; for (const z of zs) for (const y of ys) { if (y + n[1] > H) continue; for (const x of xs) { if (x + n[0] > W) continue; const top = Math.max(D, z + n[2]); if (got && (top > got.top || (top === got.top && z + n[2] >= got.z1))) continue; if (put.some(q => x < q.at[0] + q.n[0] && q.at[0] < x + n[0] && y < q.at[1] + q.n[1] && q.at[1] < y + n[1] && z < q.at[2] + q.n[2] && q.at[2] < z + n[2])) continue; got = { s: e.s, o, at: [x, y, z], n, top, z1: z + n[2] }; } } } if (!got) { D = 1e9; break; } put.push(got); D = got.top; sum += e.vol; }
    if (!best || W * H * D < best.all) best = { all: W * H * D, W, H, D, put, sum };
  }
  console.log(`the atoms' box: ${best.W} x ${best.H} x ${best.D}, ${(best.all / 1e6).toFixed(2)} million points, ${(100 * best.sum / best.all).toFixed(0)} % of it used`);
  return { pitch: PITCH, size: [best.W, best.H, best.D], parts: Object.fromEntries(best.put.map(q => { const e = L.find(x => x.s === q.s); return [q.s, { axes: q.o.map(k => e.E[k]), lo: q.o.map(k => e.lo[k]), at: q.at, n: q.n }]; })) };
})();

// ================================================== the cell it all lies in ==
// drawn back to the stripes we see one cell of the heart: the very one that data/heart.bin has nearest the place its picture grows about (so run this again
// when that file changes). Its skin, taken off as a net: NX places along it, NT round it. Micrometres, in the heart's own frame (a stripe at x = 0)
const CELL = (() => {
  const H = read('heart'), D = H.meta, A = n => H.arrays[n], n = D.cel.n, Q = D.q, WHO = 66, R = 8.8, NT = 40, half = [0, .5, 1.1, 1.9, 2.9, 4.2, 6, 8, 10.5, 13.5, 17, 21, 25.5, 31, 38, 47, 58, 72, 90, 113, 142, 178, 220, 258], XS = [...half.slice(1).reverse().map(x => -x), ...half];
  const cols = (u, c) => { const r = new Int32Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8; v += (z >>> 1) ^ -(z & 1); r[i * c + k] = v; } } return r; };   // (as sets/heart.js reads them)
  const m = 3 * D.cel.tris, ix = new Uint16Array(m), u = A('cel_i'); for (let i = 0, h = 0; i < m; i++) { ix[i] = h - (u[i] | u[m + i] << 8); if (ix[i] === h) h++; }
  const p = cols(A('cel_p'), 3), q = cols(A('cel_n'), 3), s = cols(A('cel_a'), 4), b = A('cel_b'), at = i => [p[3 * i] * Q, p[3 * i + 1] * Q, p[3 * i + 2] * Q, q[3 * i] / 127, q[3 * i + 1] / 127, q[3 * i + 2] / 127, b[i] / 127 - .5, b[n + i] / 127 - .5, b[2 * n + i] / 127, b[3 * n + i] / 127], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const T = []; for (let t = 0; t < m; t += 3) if (Math.round(s[4 * ix[t] + 3]) === WHO) T.push([at(ix[t]), at(ix[t + 1]), at(ix[t + 2])]);
  // what the heart draws of it is only what the cells before it leave free: the rest is made up, a round skin that goes on from what there is
  const ring = x => {
    const got = []; for (const t of T) { const e = []; for (let k = 0; k < 3; k++) { const a = t[k], c = t[(k + 1) % 3]; if ((a[0] - x) * (c[0] - x) < 0) e.push(mix(a, c, (x - a[0]) / (c[0] - a[0]))); } if (e.length === 2) for (let j = 0; j <= 4; j++) got.push(mix(e[0], e[1], j / 4)); }
    const L = got.map(g => [Math.atan2(g[7], g[6]), ...g]).sort((a, b) => a[0] - b[0]); let cy = 0, cz = 0; for (const g of L) { cy += (g[2] - R * Math.cos(g[0])) / L.length; cz += (g[3] - R * Math.sin(g[0])) / L.length; }
    return Array.from({ length: NT + 1 }, (_, j) => {
      const a = -Math.PI / 2 + 2 * Math.PI * j / NT, near = (dir) => { let best = null, d0 = 9; for (const g of L) { let d = (g[0] - a) * dir; d -= 2 * Math.PI * Math.floor(d / (2 * Math.PI)); if (d < d0) { d0 = d; best = g; } } return [best, d0]; }, [u, du] = near(1), [w, dw] = near(-1), base = [cy + R * Math.cos(a), cz + R * Math.sin(a), 0, Math.cos(a), Math.sin(a), .4 * Math.cos(a), .4 * Math.sin(a), 0, 0]; if (!u) return base;
      const off = g => { const B = [cy + R * Math.cos(g[0]), cz + R * Math.sin(g[0]), 0, Math.cos(g[0]), Math.sin(g[0]), .4 * Math.cos(g[0]), .4 * Math.sin(g[0]), 0, 0]; return B.map((v, k) => g[k + 2] - v); }, gap = du + dw, k = gap > 1e-6 ? dw / gap : 0, U = off(u), V = off(w), far = Math.max(0, Math.min(1, (gap - .5) / 1.2)), fall = 1 - far * Math.max(0, Math.min(1, (Math.min(du, dw) - .1) / .9));
      return base.map((v, c) => v + (V[c] + (U[c] - V[c]) * k) * fall);
    });
  };
  const N = XS.map(ring);
  // round it from the middle line of the strand our motor works in: that lies at x = 0, a little below the cell's nucleus, half-way between two of the lines the heart draws along it
  const hsh = (x, y) => { let a = x * .1031, c = y * .1030; a -= Math.floor(a); c -= Math.floor(c); const d = a * (c + 33.33) + c * (a + 33.33); a += d; c += d; const v = (a + c) * a; return v - Math.floor(v); }, vno = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const l = (a, b, k) => a + (b - a) * k; return l(l(hsh(i, j), hsh(i + 1, j), f), l(hsh(i, j + 1), hsh(i + 1, j + 1), f), g); };
  const mid = N[XS.indexOf(0)], line = v => { const ac = 2.5 * (v[5] * 9 + v[6] * 5) + 31 * WHO / 100; return ac * .62 + .6 * vno(ac * .42, 9); }, fine = []; for (let j = 0; j < NT; j++) for (let k = 0; k < 20; k++) fine.push([j + k / 20, mix(mid[j], mid[j + 1], k / 20)]);
  let home = null, best = 9; for (const [j, v] of fine) { if (v[1] < 5) continue; const f = line(v), d = Math.abs(f - Math.floor(f) - .5) + .35 * Math.abs(v[5] * 2.5 + .52); if (d < best) { best = d; home = [j, v]; } } const [j0, v0] = home;
  console.log(`the cell: ${T.length} triangles of the heart's; our strand at y ${v0[0].toFixed(2)}, z ${v0[1].toFixed(2)} um, line ${line(v0).toFixed(2)}`);
  const P = new Int16Array(6 * XS.length * (NT + 1)), K = new Int8Array(8 * XS.length * (NT + 1)); let i = 0; N.forEach((L, k) => {
    const run = [0]; for (let j = 1; j <= NT; j++) run.push(run[j - 1] + Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1])); const a = Math.floor(j0), zero = run[a] + (run[a + 1] - run[a]) * (j0 - a);
    L.forEach((v, j) => { P.set([XS[k] * 100, v[0] * 1000, v[1] * 1000, (zero - run[j]) * 500, v[5] * 25e3, v[6] * 25e3].map(Math.round), 6 * i); const l = Math.hypot(v[2], v[3], v[4]) || 1; K.set([v[2] / l * 127, v[3] / l * 127, v[4] / l * 127, 0, Math.max(0, v[7]) * 127, Math.max(0, v[8]) * 127, 0, 0].map(Math.round), 8 * i); i++; }); });
  return { P, K, meta: { nx: XS.length, nt: NT, at: [v0[0], v0[1]], who: WHO / 100, discs: [-46, 58.4], nucleus: 6.2 } };
})();

// ================================================================== the file ==
const meshes = {}, arrays = {}, level = (name, L) => { meshes[name] = L; L.forEach((m, i) => { arrays[`dir_${name}_${i}`] = m.dir; }); };
level('head', HEAD.map(together)); level('actin', ACT4.map(m => { m.kinds = false; return m; })); level('cord', CORD.slice(0, 2).map(together)); level('back', BACK.L.map(together)); level('thread', THREAD); arrays.cell_p = CELL.P; arrays.cell_k = CELL.K; arrays.wrap_a = WRAP[0]; arrays.wrap_b = WRAP[1]; level('neck', NECK.L.map(together));
for (const [s, A] of Object.entries(SKIN)) { const o = new Int16Array(3 * A.length); let was = [0, 0, 0]; A.forEach((p, i) => { const q = p.map(v => Math.round(100 * v)); for (let c = 0; c < 3; c++) o[3 * i + c] = q[c] - was[c]; was = q; }); arrays['skin_' + s] = o; }
const r5 = v => (Array.isArray(v) ? v.map(r5) : typeof v === 'number' ? +v.toFixed(5) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, r5(x)]))), flat = b => r5([...b.q, ...b.t]);
write('head', { meshes, arrays, meta: {
  about: 'nm; x along the thin thread to the middle of the sarcomere, y up, z to you; bones: turn (xyzw) and shift from where a part was made to where it stands on actin 0',
  tw: TW, rise: RISE, period: PERIOD, bones: BONE, pose: Object.fromEntries(Object.entries(POSE).map(([k, L]) => [k, L.map(flat)])), hinge: r5({ n: middle(new Map([...pre].filter(([k]) => k > 100 && k < 180))), conv: post.get(711), lev: post.get(779), end: post.get(808), tip: post.get(840) }),
  folded: FOLDED.map(p => p.map(h => ({ knot: r5(h.knot), bones: h.bones.map(flat) }))), neck: { long: r5(NECK.long), rest: r5(NECKS) }, small: { adp: r5(at3(adpA)), pi: r5(at3(piA)), mg: r5(at3(mgA)) }, atlas: r5(ATLAS), wrap: PIC, cell: r5(CELL.meta),
} });
