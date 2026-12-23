// The DNA of "All the way in 3", fourth part: how the thread lies. One chain without an end: from the gene's own far side it
// winds through a ball 245 nm in radius round the focus and comes back to the gene's near side. As in a real nucleus (Ou and others
// 2017) it is a disordered chain, not a coil: folds of three to eight beads, two stacks of up to four discs face to face that the
// links cross between, and open runs of single beads. It stands on every side of you: the only free places are the hollow
// round the bare stretch, the way your eyes (the seat's and the page's) come down to it, and the wedge between your seat and the story's
// panel, where a bead would lie across the words (seat.mjs: `aside`). Further out clumps stand as pieces of the same chain (`far`).
import { TAU, D2R, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, rng, noise3, quatRot, quatInv, quatBasis, quatMul, quatAxis, quatRandom, onb } from '../../../../tools/forms/math.mjs';
import { thread, FIRST, RIGHT, LEFT, D, WAY } from './dna-way.mjs';
import { wound, ON, AX, HUB, EX } from './dna-bead.mjs';
import { offText, offBlock, freeText, freeSeat } from './seat.mjs';

export const REACH = 245, SEATDIR = norm([0, 1.944, 3.333]), PAGEDIR = [0, Math.sin(55 * D2R), Math.cos(55 * D2R)];
// how far (nm) a point stands from the bare stretch
const A0 = [-38, -12.6, 0], A1 = [17, -2.5, 0];
export const offStage = p => { const d = sub(A1, A0); return dist(p, mad(A0, d, clamp(dot(sub(p, A0), d) / dot(d, d)))); };
// how far (radians) it stands from the way the eyes come: the arc of directions between the seat's and the page's, a little to both sides
export const offWay = p => { const n = norm(p); let b = 9; for (let i = 0; i <= 8; i++) { const e = (30 + 27 * i / 8) * D2R; for (const a of [-7, 0, 4]) b = Math.min(b, Math.acos(clamp(dot(n, [Math.sin(a * D2R) * Math.cos(e), Math.sin(e), Math.cos(a * D2R) * Math.cos(e)]), -1, 1))); } return b; };
// what the chain was strewn round and stays strewn round, so that it is the same chain, bead for bead: the reader where it first stood, and the gene's way
// through it and down behind everything, a ball every 14 letters, with its end. Both have moved since (thread.mjs, NEXT): nothing of the chain is near them
const STOOD = { reader: [-15, 6.5, -9], end: [-47, -47, -40], along: [-0.10631012013033307, -0.9576071663344331, -0.26774367096686236], way: [[16.777,4.21,1.682],[12.803,5.028,-0.794],[8.797,6.558,-2.843],[4.474,8.08,-4.105],[-0.122,8.893,-4.999],[-4.775,8.791,-5.961],[-9.284,7.93,-7.204],[-13.701,6.825,-8.592],[-18.118,5.72,-9.98],[-22.535,4.615,-11.367],[-26.8076,3.2506,-12.912],[-30.6229,1.1952,-14.8347],
  [-33.8696,-1.4725,-17.0331],[-36.5386,-4.6126,-19.3837],[-38.6931,-8.0919,-21.787],[-40.4224,-11.8113,-24.1762],[-41.8127,-15.705,-26.5095],[-42.9375,-19.7311,-28.7606],[-43.8569,-23.8634,-30.9108],[-44.62,-28.0852,-32.9451],[-45.2678,-32.3862,-34.8499],[-45.8357,-36.7592,-36.6105],[-46.3553,-41.1995,-38.2104],[-46.8562,-45.7025,-39.6305]] };
const free = (p, r) => { const l = len(p), up = smooth(-6, 14, p[1] + 0.35 * p[2]), hollow = mix(37, 52, up) + r; return l < REACH + 10 && offStage(p) > hollow && offWay(p) > 24 * D2R + Math.asin(Math.min(1, r / l)) && dist(p, STOOD.reader) > 17 + r; };

// a bead's pose: which way its front looks (d) and its axis (a)
const poseOf = (d, a) => { const x = norm(d), z = norm(mad(a, x, -dot(a, x))), q = quatBasis(x, cross(z, x), z), q0 = quatBasis(EX, cross(AX, EX), AX); return quatMul(q, quatInv(q0)); };
const IN = wound(0), GO = wound(ON);
export const ends = s => ({ p0: add(s.at, quatRot(s.q, mul(IN.p, s.k))), t0: quatRot(s.q, IN.T), p1: add(s.at, quatRot(s.q, mul(GO.p, s.k))), t1: quatRot(s.q, GO.T) });
const endsAt = (s, k) => { const f = wound(k); return { p0: add(s.at, quatRot(s.q, mul(f.p, s.k))), t0: quatRot(s.q, f.T) }; };
export const bez = (P, t) => { const u = 1 - t; return add(add(mul(P[0], u * u * u), mul(P[1], 3 * u * u * t)), add(mul(P[2], 3 * u * t * t), mul(P[3], t * t * t))); };
export const joinUp = (p0, t0, p3, t3) => { const l = dist(p0, p3), h = Math.max(0.36 * l, Math.min(6, 0.6 * l)); return [p0, mad(p0, t0, h), mad(p3, t3, -h), p3]; };
const strain = P => { let l = 0, b = 0, o = null, d0 = null; for (let i = 0; i <= 8; i++) { const p = bez(P, i / 8); if (o) { const d = sub(p, o), n = len(d); l += n; if (d0) b += Math.acos(clamp(dot(d, d0) / (n * len(d0)), -1, 1)); d0 = d; } o = p; } return { l, b }; };
// two discs, 11 nm wide and 5.5 thick, do they run into each other? (each as nine balls)
const ballsOf = s => { const c = add(s.at, quatRot(s.q, mul(HUB, s.k))), a = quatRot(s.q, AX), [u, v] = onb(a); return [c, ...Array.from({ length: 8 }, (_, i) => mad(mad(c, u, 3 * Math.cos(i * TAU / 8)), v, 3 * Math.sin(i * TAU / 8)))]; };
const touch = (A, B) => { if (dist(A[0], B[0]) > 11.6) return false; for (const a of A) for (const b of B) if (dist(a, b) < 5.15) return true; return false; };

// clear of the story's text (seat.mjs): a bead with its thread, a link
const hubOf = s => add(s.at, quatRot(s.q, mul(HUB, s.k))), beadBy = s => freeSeat(hubOf(s), 6.6);
export const linkBy = P => { for (let i = 0; i <= 12; i++) if (!freeSeat(bez(P, i / 12), 1.3)) return false; return true; };

// ---- one strand more, for around you only: a loop that goes over your head in folds and comes back to where it began, so that no end
// hangs in the open. On a page it would hang right before the camera. fromSeat: how far (radians) a point stands from the way your own eyes come
const fromSeat = p => Math.acos(clamp(dot(norm(p), SEATDIR), -1, 1));
const freeOver = (p, r) => { const l = len(p); return l < REACH + 10 && l > 44 + r && offStage(p) > 44 + r && offWay(p) < 21 * D2R && fromSeat(p) > 25 * D2R + Math.asin(Math.min(1, r / l)) && freeSeat(p, r); };
// Where its folds pass whatever chance adds: between the panel and the ladder, the one way something near can come over your head (what goes over it to the left or
// the right has crossed the words or the ladder first). At this Z each stands this far round (degrees, left under 0), this high and this far (m) from your eyes
const seen = ([Z, az, el, m]) => { const k = 0.36 * 2e-9 / 10 ** Z, c = m * Math.cos(el * D2R); return [c * Math.sin(az * D2R) / k, (0.7 + m * Math.sin(el * D2R)) / k, (1.2 - c * Math.cos(az * D2R)) / k]; };
const ABOVE = [[-7.0, 12, 52, 1], [-7.18, 16, 64, 0.9], [-7.35, 8, 56, 0.95], [-7.5, 18, 48, 0.95]].map(seen);
// ---- and one to your upper left: what stood there went aside from the story's text, and the sky over the panel was empty. Nearer than 1.5 m nothing can pass there without
// having crossed the words first; so its folds pass above and behind the panel, about 1.7 m from you, one after the other from Z -7.1 to -7.6
const BESIDE = [[-7.1, -40, 40, 1.85], [-7.2, -52, 34, 1.75], [-7.42, -58, 27, 1.75], [-7.55, -38, 36, 1.7], [-7.33, -24, 48, 1.65], [-7.47, -26, 60, 1.65], [-7.3, -10, 70, 1.5]].map(seen);
const freeLeft = (p, r) => { const l = len(p); return l < REACH + 10 && l > 44 + r && offStage(p) > 44 + r && fromSeat(p) > 25 * D2R + Math.asin(Math.min(1, r / l)) && freeSeat(p, r); };
export const over = (() => { let T = null; return () => T || (T = weave('over')); })();
export const upper = (() => { let T = null; return () => T || (T = weave('left')); })();
// ---- the chain ---------------------------------------------------------------------------------------------------------------
// folds first: their middles strewn, close together near the hollow, wide apart far out; one round trip through them all, made short;
// then the beads along it
export const chain = (() => { let T = null; return () => T || (T = weave()); })();
function weave(above = '') {   // ('over', 'left': the loops)
  const main = above ? chain() : null, open = above === 'left' ? freeLeft : above ? freeOver : free, stands = above ? p => offStage(p) > 44 && fromSeat(p) > 25 * D2R && freeSeat(p, 7) : p => offStage(p) >= 40 && offWay(p) >= 22 * D2R;
  const r = rng(above === 'left' ? 47 : above ? 43 : 41), thick = noise3(57), apart = l => (above ? 20 + 0.24 * l : 24 + 0.33 * l), C = [];   // (closer together here, wide apart there: patches some 70 nm wide)
  const room = p => apart(len(p)) * mix(0.76, 1.6, smooth(-0.35, 0.4, thick(p[0] / 62, p[1] / 62, p[2] / 62)));
  if (above) C.push(...(above === 'left' ? BESIDE : ABOVE)); if (above !== 'left') for (let n = 0; n < 60000; n++) { const u = r() * 2 - 1, a = r() * TAU, l = 40 + (REACH - 52) * r(), s = Math.sqrt(1 - u * u), p = [l * s * Math.cos(a), l * u, l * s * Math.sin(a)]; if (open(p, 11) && C.every(q => dist(p, q) > (room(p) + room(q)) / 2)) C.push(p); }
  const far = a => mul([Math.sin(a) * Math.cos(1.05), Math.sin(1.05), Math.cos(a) * Math.cos(1.05)], REACH + 12), from = above === 'left' ? mul(norm(add(BESIDE[0], BESIDE[6])), REACH + 4) : above ? far(0) : STOOD.end, begin = above ? { p1: from, t1: [1, 0, 0] } : { p1: from, t1: STOOD.along }, left = above ? { p: from, T: [1, 0, 0] } : thread(FIRST), to = mad(left.p, left.T, -24), P = [from, ...C, to];
  // (a step that would cross the hollow or the way of the eyes counts for much more)
  const cost = (a, b) => { const l = dist(a, b); let k = 0; for (let i = 1; i < 6; i++) if (!open(mix3(a, b, i / 6), 7)) k++; return l * (1 + 0.004 * l) + 60 * k; }, N = P.length, M = P.map(a => P.map(b => cost(a, b)));
  let R = [0]; const had = new Set([0, N - 1]); while (R.length < N - 1) { const o = R[R.length - 1]; let b = -1; for (let i = 0; i < N; i++) if (!had.has(i) && (b < 0 || M[o][i] < M[o][b])) b = i; had.add(b); R.push(b); } R.push(N - 1);
  for (let round = 0, better = true; better && round < 60; round++) { better = false; for (let i = 0; i < N - 3; i++) for (let j = i + 2; j < N - 1; j++) if (M[R[i]][R[j]] + M[R[i + 1]][R[j + 1]] < M[R[i]][R[i + 1]] + M[R[j]][R[j + 1]] - 1e-9) { R = [...R.slice(0, i + 1), ...R.slice(i + 1, j + 1).reverse(), ...R.slice(j + 1)]; better = true; } }
  const S = [], B = [], cell = new Map(), key = p => p.map(v => Math.floor(v / 12)), clash = b => { const c = key(b[0]); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const o of cell.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) if (touch(b, o)) return true; return false; };
  const keep = s => { const b = ballsOf(s), k = key(b[0]).join(), l = cell.get(k); if (l) l.push(b); else cell.set(k, [b]); B.push(b); return s; };
  // the two beside the bare stretch stand already; so do the reader and the thread it held (STOOD), as balls of their own
  for (const q of [RIGHT, LEFT]) { const s = { at: q.at, q: q.q, k: 1 }; const b = ballsOf(s), k = key(b[0]).join(); cell.set(k, [...(cell.get(k) || []), b]); }
  for (const p of STOOD.way) { const b = [p, ...Array(8).fill(p)], k = key(p).join(); cell.set(k, [...(cell.get(k) || []), b]); }
  if (above) for (const s of above === 'left' ? [...main.S, ...over().S] : main.S) { const b = ballsOf(s), k = key(b[0]).join(); cell.set(k, [...(cell.get(k) || []), b]); }
  const rand = () => { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; };
  // one bead more after `last` at about p, its front towards d, its axis about a: of the many ways round it can stand, the one whose link bends least
  let last = begin;
  const place = (p, d, a, loose, tries = 26) => {
    let best = null; for (let n = 0; n < tries; n++) {
      const j = loose * (0.35 + n / tries), at = add(p, mul(rand(), 3.2 * j)), dd = norm(mad(norm(d), rand(), 0.75 * j)), aa = mul(norm(mad(norm(a), rand(), 0.6 * j)), n & 1 ? -1 : 1), q = poseOf(dd, aa), k = 0.96 + 0.08 * r(), s = { at: sub(at, quatRot(q, mul(HUB, k))), q, k }; if (!stands(at)) continue; if (clash(ballsOf(s))) continue;
      const e = ends(s), J = joinUp(last.p1, last.t1, e.p0, e.t0), g = strain(J), c = g.b * 6 + Math.max(0, 9 - g.l) * 3 + Math.max(0, g.l - 26) * 0.8 + 2 * j + (above && !linkBy(J) ? 99 : 0); if (!best || c < best.c) best = { c, s, e, J };
    }
    if (!best) return false; S.push(keep(best.s)); last = best.e; return true;
  };
  // the run to a fold: single beads, one each 19 nm or so, on a way that swings out to one side; each hangs beside it, its front to the way
  const run = (c, short) => {
    const o = last.p1, L = dist(o, c) - short, n = Math.max(0, Math.round(L / 19)), sw = norm(cross(sub(c, o), rand())), A = 0.24 * dist(o, c); for (let k = 1; k <= n; k++) {
      const t = k / (n + 1), w = Math.sin(Math.PI * t), m = mad(mix3(o, c, t), sw, A * w), side = norm(cross(sub(c, o), rand()));
      if (open(m, 5)) { place(mad(m, side, 5.5), mul(side, -1), rand(), 1) || place(m, mul(side, -1), rand(), 2.4, 60); continue; }
      if (above) continue; let q = m; for (let e = 0; e < 40 && !free(q, 8); e++) { const g = offStage(q) < 60 ? norm(sub(q, mul(add(A0, A1), 0.5))) : norm([Math.sign(q[0] || 1), -0.5, -0.4]); q = mad(q, g, 3); } place(q, sub(m, q), rand(), 1.4, 40) || place(q, sub(m, q), rand(), 3, 80);
    }
  };
  const W = R.map(i => P[i]);
  for (let i = 1; i < W.length - 1; i++) {
    const c = W[i], a = W[i - 1], b = W[i + 1], on = norm(sub(b, a)), l = len(c);
    run(c, 15);
    // the fold: beads by turns in two stacks, fronts towards each other, the stacks along the way on
    const big = l < 105 ? 4 + Math.floor(4.6 * r()) : 3 + Math.floor(4.2 * r()), u = norm(mad(on, rand(), 0.75)), v = norm(cross(u, rand())), h = 5.9, D0 = 19 + 3 * r(), turnBy = (r() - 0.5) * 0.5; let mid = c;
    for (let k = 0; k < big; k++) { const up = (Math.floor(k / 2) + (k & 1 ? 0.5 : 0) - big / 4 + 0.5) * h, w = quatRot(quatAxis(u, turnBy * k), v), sd = k & 1 ? 1 : -1; place(mad(mad(mid, u, up), w, sd * D0 / 2), mul(w, -sd), u, 0.22, 18) || place(mad(mad(mid, u, up), w, sd * D0 / 2), mul(w, -sd), u, 1, 18); }
  }
  run(to, 4);
  // a bead more wherever two stand more than 40 nm apart. (The strand above is a loop: its last bead is followed by its first)
  const before = i => (i ? ends(S[i - 1]) : begin), after = i => (i < S.length ? ends(S[i]) : above ? ends(S[0]) : { p0: left.p, t0: left.T });
  for (let round = 0; round < 4; round++) for (let i = above ? 1 : 0; i <= S.length; i++) {
    const A = before(i), E = after(i), J = joinUp(A.p1, A.t1, E.p0, E.t0); if (strain(J).l < 40) continue; let best = null;
    for (let n = 0; n < 160; n++) { const k = 0.96 + 0.08 * r(), q = poseOf(rand(), rand()), s = { at: sub(add(bez(J, 0.35 + 0.3 * r()), mul(rand(), 2 + n / 9)), quatRot(q, mul(HUB, k))), q, k }; if (!(stands(s.at) || (!above && i === S.length && s.at[0] < -36 && offStage(s.at) > 15 && offWay(s.at) > 22 * D2R)) || clash(ballsOf(s))) continue; const e = ends(s), a = strain(joinUp(A.p1, A.t1, e.p0, e.t0)), b = strain(joinUp(e.p1, e.t1, E.p0, E.t0)), c = Math.max(a.l, b.l) + 4 * (a.b + b.b) + (i && dist(s.at, S[i - 1].at) > 40 ? 99 : 0) + (above && !(linkBy(joinUp(A.p1, A.t1, e.p0, e.t0)) && linkBy(joinUp(e.p1, e.t1, E.p0, E.t0))) ? 99 : 0); if (Math.max(a.l, b.l) < strain(J).l && (!best || c < best.c)) best = { c, s }; }
    if (best) S.splice(i++, 0, keep(best.s));
  }
  if (!above) aside(S, B, cell, key, { before, after, stands });
  // the links, the last one on to the gene's near side
  const L = []; for (let i = above ? 1 : 0; i <= S.length; i++) { const a = before(i), b = after(i); L.push({ P: joinUp(a.p1, a.t1, b.p0, b.t0), a: i - 1, b: i < S.length ? i : above ? 0 : -1 }); }
  return { S, L, folds: C.length };
}

// The chain was strewn before anyone sat before the panel and the ladder: some of it stood between your eyes and them. Each stretch that does is turned
// about the focus as one piece, as little as will do, so that its folds stay as they are and as far from the focus; the beads before and after it
// go part of the way with it, each a little less, so the way bends aside smoothly. B: the balls of each bead; cell: where they stand
function aside(S, B, cell, key, { before, after, stands }) {
  const n = S.length, link = i => { const a = before(i), b = after(i); return joinUp(a.p1, a.t1, b.p0, b.t0); }, bad = S.map((s, i) => !beadBy(s) || !linkBy(link(i)) || !linkBy(link(i + 1))), runs = [];
  bad.forEach((b, i) => { if (!b) return; const l = runs[runs.length - 1]; if (l && i - l[1] < 4) l[1] = i; else runs.push([i, i]); });
  const balls = new Map(S.map((s, i) => [i, B.find(b => dist(b[0], hubOf(s)) < 1e-6)])), out = b => { const l = cell.get(key(b[0]).join()); l.splice(l.indexOf(b), 1); }, into = b => { const k = key(b[0]).join(), l = cell.get(k); if (l) l.push(b); else cell.set(k, [b]); };
  const hits = b => { const c = key(b[0]); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const o of cell.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) if (touch(b, o)) return true; return false; };
  for (const [i0, i1] of runs) {
    let best = null; const mid = norm(S.slice(i0, i1 + 1).map(hubOf).reduce(add)), [u, v] = onb(mid), was = S.slice();
    for (const soft of [2, 3, 5]) {
      const a = Math.max(1, i0 - soft), b = Math.min(n - 2, i1 + soft), own = []; for (let i = a; i <= b; i++) { own.push(balls.get(i)); out(balls.get(i)); }
      for (let deg = 4; deg <= 60 && !(best && best.c < deg * .5); deg += 2) for (let j = 0; j < 24; j++) for (const spin of [0, -.35, .35]) {
        const w = j * TAU / 24, axis = add(mul(u, Math.cos(w)), mul(v, Math.sin(w))), N = []; let ok = true;
        for (let i = a; i <= b && ok; i++) { const k = i < i0 ? 1 - (i0 - i) / (soft + 1) : i > i1 ? 1 - (i - i1) / (soft + 1) : 1, q = quatMul(quatAxis(axis, k * deg * D2R), quatAxis(mid, k * spin)), s = { at: quatRot(q, was[i].at), q: quatMul(q, was[i].q), k: was[i].k }; ok = beadBy(s) && stands(s.at); N.push(s); }
        if (!ok) continue; const bs = N.map(ballsOf); if (bs.some((x, i) => hits(x) || bs.some((y, j) => j < i && touch(x, y)))) continue;
        for (let i = a; i <= b; i++) S[i] = N[i - a]; let c = .5 * deg + 4 * Math.abs(spin); for (let i = a; i <= b + 1 && c < (best ? best.c : 1e9); i++) { const P = link(i), g = strain(P); c += g.b * 1.5 + 2 * Math.max(0, g.l - 32) + (linkBy(P) ? 0 : 1e6); } for (let i = a; i <= b; i++) S[i] = was[i];
        if (c < (best ? best.c : 1e5)) best = { c, a, N, bs, deg, soft };
      }
      own.forEach(into);
    }
    if (!best) throw new Error(`the chain finds no way round the story's text and the ladder at beads ${i0} to ${i1}`);
    best.N.forEach((s, j) => { const i = best.a + j; out(balls.get(i)); S[i] = s; balls.set(i, best.bs[j]); into(best.bs[j]); });
    ASIDE.push([i0, i1, best.deg, best.soft]);
  }
}
const ASIDE = [];

// ---- three beads more, by hand: from the gene's own far end (its way goes on out of the reader to the left, NEXT) back to the chain, so
// that no end hangs in the open. The last of the list is the chain's own first
const MORE = [{ at: [-58.96, 2.32, -19.49], q: [-0.4881, -0.3931, -0.4924, 0.6039], k: 1 }, { at: [-61.83, -10.83, -39.49], q: [-0.1321, -0.6241, -0.748, 0.1831], k: 0.98 }, { at: [-54.81, -36.21, -28.61], q: [-0.5766, 0.5237, 0.1788, 0.6011], k: 1.02 }].map(s => { const l = Math.hypot(...s.q); return { ...s, q: s.q.map(v => v / l) }; });
export const more = () => { const S = [...MORE, chain().S[0]]; return { S, L: [0, 1, 2].map(a => { const e = ends(S[a]), f = ends(S[a + 1]); return { P: joinUp(e.p1, e.t1, f.p0, f.t0), a, b: a + 1 }; }) }; };
// ---- further out the same chain again, in clusters of thirteen beads that lie close together (WINDOW), each cut out of the chain and turned
// some other way: real beads, not a picture of them. They stand in groups with holes between, up to 620 nm out, never in the way of your eyes
export const WINDOW = 13;
export const windows = (() => { let L = null; return () => {
  if (L) return L; const T = chain(), c = T.S.map(s => add(s.at, quatRot(s.q, HUB))), all = []; for (let i = 2; i + WINDOW < c.length - 2; i += 3) { const P = c.slice(i, i + WINDOW), m = mul(P.reduce(add), 1 / WINDOW); all.push({ i, m, far: Math.max(...P.map(p => dist(p, m))) }); }
  all.sort((a, b) => a.far - b.far); L = []; for (const w of all) if (L.length < 9 && L.every(q => Math.abs(q.i - w.i) > WINDOW)) L.push(w); return L; }; })();
export const far = (() => { let T = null; return () => T || (T = strew()); })();
function strew() {
  const r = rng(97), W = windows(), thick = noise3(83), out = [], clear = (p, far) => freeText(p, far + 7);
  // (first as many as there are to be; then those that stood between your eyes and the story's text go, and as many more are strewn where none does)
  for (const by of [false, true]) { if (by) for (let i = out.length - 1; i >= 0; i--) if (!clear(out[i].p, W[out[i].w].far)) out.splice(i, 1); for (let n = 0; n < 9000 && out.length < CLUSTERS; n++) {
    const u = r() * 2 - 1, w = r() * TAU, s = Math.sqrt(1 - u * u), l = Math.cbrt(262 ** 3 + (620 ** 3 - 262 ** 3) * r() ** 1.5), p = [l * s * Math.cos(w), l * u, l * s * Math.sin(w)], way = offWay(p); if (way < 24 * D2R + Math.asin(34 / l) || (by && !clear(p, 38))) continue;
    if (thick(p[0] / 190, p[1] / 190, p[2] / 190) < -0.12) continue; const i = Math.floor(W.length * r()); if (out.some(q => dist(q.p, p) < (W[i].far + W[q.w].far) * 0.96)) continue; out.push({ p, w: i, i: W[i].i, q: quatRandom(r), tone: r() });
  } } return out;
}
const CLUSTERS = 130;
export const proofs = () => {
  const out = [], note = (ok, say) => out.push({ ok, say }), T = chain(); let gap = 0, bent = 0, long = 0, near = 1e9, way = 1e9, faced = 0, beside = 0;
  for (const l of T.L) { const g = strain(l.P); bent = Math.max(bent, g.b); long = Math.max(long, g.l); const a = l.a >= 0 ? ends(T.S[l.a]) : null, b = l.b >= 0 ? ends(T.S[l.b]) : null; gap = Math.max(gap, a ? dist(a.p1, l.P[0]) : 0, b ? dist(b.p0, l.P[3]) : 0); }
  const c = T.S.map(s => add(s.at, quatRot(s.q, HUB))), x = T.S.map(s => quatRot(s.q, AX)); for (let i = 0; i < c.length; i++) { if (c[i][0] > -36 || offStage(c[i]) > 38) near = Math.min(near, offStage(c[i])); else beside++; way = Math.min(way, offWay(c[i])); if (c.some((p, j) => j !== i && dist(p, c[i]) < 7.6 && Math.abs(dot(x[i], x[j])) > 0.8)) faced++; }
  note(gap < 1e-6, `one chain: ${T.S.length} beads in ${T.folds} folds, ${T.L.length} links, each from thread to thread (the longest ${long.toFixed(0)} nm)`);
  { const S = more(), P = thread(WAY.END), e = endsAt(S.S[0], 9); const g = dist(P.p, e.p0), hit = S.S.slice(0, 3).some(s => T.S.some(o => touch(ballsOf(s), ballsOf(o)))); note(g < 0.05 && dot(P.T, e.t0) > 0.999 && !hit, `the gene goes on out of the reader to a bead of its own (${g.toFixed(3)} nm off its thread) and by two more back into the chain`); }
  note(near > 38 && beside < 3 && way > 20 * D2R, `the hollow is free to ${near.toFixed(0)} nm (but for ${beside} beside the left spool, where the chain comes in), the way of the eyes to ${(way / D2R).toFixed(0)} degrees`);
  { const O = over(); let w = 9, g = 0; for (const s of O.S) w = Math.min(w, fromSeat(add(s.at, quatRot(s.q, HUB)))); for (const l of O.L) g = Math.max(g, strain(l.P).l); const e = O.L[O.L.length - 1]; note(e.b === 0 && O.S.length > 20 && w > 24 * D2R, `one strand more goes over your head (around you only), a loop: ${O.S.length} beads in ${O.folds} folds, never nearer the way of your eyes than ${(w / D2R).toFixed(0)} degrees, its longest link ${g.toFixed(0)} nm`); }
  { const U = upper(); let g = 0, n = 9; for (const l of U.L) g = Math.max(g, strain(l.P).l); for (const s of U.S) n = Math.min(n, offText(hubOf(s)) - Math.asin(6.6 / len(hubOf(s)))); note(U.L[U.L.length - 1].b === 0 && U.S.length > 20 && g < 44, `and one to your upper left, above and behind the story's panel, a loop too: ${U.S.length} beads in ${U.folds} folds, its longest link ${g.toFixed(0)} nm, never nearer the way to the text than ${(n / D2R).toFixed(1)} degrees`); }
  { let w = 9, v = 9, bad = 0; for (const X of [T, over(), upper(), more()]) { for (const s of X.S) { const r = Math.asin(6.6 / len(hubOf(s))); w = Math.min(w, offText(hubOf(s)) - r); v = Math.min(v, offBlock(hubOf(s)) - r); if (!beadBy(s)) bad++; } for (const l of X.L) if (!linkBy(l.P)) bad++; } for (const c of far()) if (!freeText(c.p, windows()[c.w].far + 6)) bad++;
    note(!bad, `nothing stands between your seat and the story's text or the ladder: ${bad} beads, links or clusters in the two wedges, the nearest bead passes the one by ${(w / D2R).toFixed(1)} degrees, the other by ${(v / D2R).toFixed(1)} (turned aside: beads ${ASIDE.map(a => `${a[0]} to ${a[1]} by ${a[2]} degrees`).join(', ')})`); }
  note(faced > 0.25 * c.length, `${faced} beads lie face to face with a neighbour`); return out;
};
