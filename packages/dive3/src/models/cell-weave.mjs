// How the sheets of the rough ER run (S7): long, side by side, all one step apart, hugging what lies between them, joined here and there and ending where the room ends. Nobody draws
// such lines one by one: they come of themselves, as a fingerprint's do. A field on a net of points is made over and over: each point takes the sign of what is near it against what is a
// little further off, so that it falls into stripes one step wide; along a body's outline, and round the nucleus, it is held, so that a sheet lies along each. `weave` makes the
// field, `ridges` its crests as lines, from one meeting of three to the next. Lengths in thousandths of a millimetre. Alan Turing's idea of 1952, and no claim about how a cell does it
import { clamp, smooth, noise3 } from '../../../../tools/forms/math.mjs';

const { exp, min, max, hypot, round, cos, PI } = Math;
// { nx, ny, h: the net's step, step: from one sheet to the next, round: its edges meet (a tile), off(k): how far point k lies outside what the sheets go round (under 0: in it),
//   web: over 0 the stripes join into a net with round holes, the smooth ER's; room(k): 1 where sheets are at home, 0 where they come to an end, along(k): what to begin with (a place on the wave, in steps), rounds }
export function weave({ nx, ny, h, step, around = false, off, room, along, rounds = 46, seed = 5, web = 0 }) {
  const n = nx * ny, u = new Float32Array(n), hold = new Float32Array(n).fill(9), bias = new Float32Array(n), rnd = noise3(seed);
  for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
    const d = off[k], w = room[k]; bias[k] = -0.9 * (1 - w) + web; if (w < 0.02) hold[k] = -1;
    else if (d < 0.62 * step) hold[k] = d < 0.06 * step ? -1 : w > 0.3 ? cos(2 * PI * (d / step - 0.42)) : -1;
    u[k] = hold[k] < 2 ? hold[k] : 0.5 * cos(2 * PI * along[k]) + 0.35 * rnd(i * h / step * 0.9, j * h / step * 0.9, 3.3) + bias[k];
  }
  const L = step / h, s1 = L / 5.7, s2 = 1.6 * s1, kernel = s => { const r = Math.ceil(3 * s), a = Array.from({ length: 2 * r + 1 }, (_, i) => exp(-((i - r) ** 2) / (2 * s * s))), t = a.reduce((p, q) => p + q); return a.map(v => v / t); }, K1 = kernel(s1), K2 = kernel(s2);
  const tmp = new Float32Array(n), line = new Float32Array(max(nx, ny) + 80), blur = (K, out) => {
    const r = K.length >> 1; for (let j = 0; j < ny; j++) { const o = j * nx; for (let i = -r; i < nx + r; i++) line[i + r] = u[o + (around ? (i + nx) % nx : min(nx - 1, max(0, i)))]; for (let i = 0; i < nx; i++) { let s = 0; for (let k = 0; k < K.length; k++) s += K[k] * line[i + k]; tmp[o + i] = s; } }
    for (let i = 0; i < nx; i++) { for (let j = -r; j < ny + r; j++) line[j + r] = tmp[(around ? (j + ny) % ny : min(ny - 1, max(0, j))) * nx + i]; for (let j = 0; j < ny; j++) { let s = 0; for (let k = 0; k < K.length; k++) s += K[k] * line[j + k]; out[j * nx + i] = s; } }
  }, a = new Float32Array(n), b = new Float32Array(n);
  for (let t = 0; t < rounds; t++) { blur(K1, a); blur(K2, b); const g = 5 + 5 * t / rounds; for (let k = 0; k < n; k++) u[k] = hold[k] < 2 ? hold[k] : Math.tanh(g * (a[k] - b[k]) * 1.5 + 0.25 * u[k] + bias[k]); }
  blur(K1, a); return { u, soft: a, nx, ny, h, around };
}
// its crests: what stands above `over` made thin, point by point from both sides, then walked along from end to end
export function ridges({ soft, nx, ny, h, around }, { over = 0.08, least = 0.5, spur = 0.14, even = 5 } = {}) {
  const on = new Uint8Array(nx * ny), at = (i, j) => (around ? ((j + ny) % ny) * nx + (i + nx) % nx : j * nx + i); for (let k = 0; k < on.length; k++) on[k] = soft[k] > over ? 1 : 0; if (!around) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (i < 2 || j < 2 || i > nx - 3 || j > ny - 3) on[j * nx + i] = 0;
  const D = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]; let live = []; for (let k = 0; k < on.length; k++) if (on[k]) live.push(k);
  for (let go = true; go;) { go = false; for (const side of [0, 1]) { const out = []; for (const k of live) { const i = k % nx, j = (k / nx) | 0, P = D.map(([a, b]) => on[at(i + a, j + b)]); let B = 0, A = 0; for (let q = 0; q < 8; q++) { B += P[q]; A += !P[q] && P[(q + 1) % 8] ? 1 : 0; } if (B < 2 || B > 6 || A !== 1) continue; if (side ? P[0] * P[2] * P[6] || P[0] * P[4] * P[6] : P[0] * P[2] * P[4] || P[2] * P[4] * P[6]) continue; out.push(k); } if (out.length) go = true; for (const k of out) on[k] = 0; live = live.filter(k => on[k]); } }
  // (a corner that three neighbours already join is no crossing: out)
  for (const k of live) { const i = k % nx, j = (k / nx) | 0, P = D.map(([a, b]) => on[at(i + a, j + b)]); if ((P[0] && P[2] && !P[5]) || (P[2] && P[4] && !P[7]) || (P[4] && P[6] && !P[1]) || (P[6] && P[0] && !P[3])) on[k] = 0; } live = live.filter(k => on[k]);
  const next = k => { const i = k % nx, j = (k / nx) | 0, o = []; for (const [a, b] of D) { const q = at(i + a, j + b); if (on[q]) o.push(q); } return o; };
  const cut = () => {   // -> the lines, from end or meeting to end or meeting
    const deg = new Map(live.map(k => [k, next(k)])), out = [], seen = new Set(), pair = (a, b) => (a < b ? a * 1e8 + b : b * 1e8 + a);
    const walk = (a, b) => { const L = [a, b]; seen.add(pair(a, b)); let p = a, q = b; while (deg.get(q).length === 2) { const r = deg.get(q).find(v => v !== p); if (r === undefined || seen.has(pair(q, r))) break; seen.add(pair(q, r)); L.push(r); p = q; q = r; if (q === a) break; } return L; };
    for (const [k, N] of deg) if (N.length !== 2) for (const q of N) if (!seen.has(pair(k, q))) out.push(walk(k, q)); for (const [k, N] of deg) if (N.length === 2) for (const q of N) if (!seen.has(pair(k, q))) out.push(walk(k, q)); return { out, deg };
  };
  // (short side twigs off, then what is left once more)
  for (let t = 0; t < 2; t++) { const { out, deg } = cut(); for (const L of out) if (L.length * h < spur) { const a = deg.get(L[0]).length, b = deg.get(L[L.length - 1]).length; if (a === 1 && b > 2) for (const k of L.slice(0, -1)) on[k] = 0; else if (b === 1 && a > 2) for (const k of L.slice(1)) on[k] = 0; } live = live.filter(k => on[k]); }
  const { out, deg } = cut(), lines = [];
  for (const L of out) {
    const ends = [L[0], L[L.length - 1]].map(k => deg.get(k).length), ring = L[0] === L[L.length - 1]; let p = [], pi = L[0] % nx, pj = (L[0] / nx) | 0, oi = 0, oj = 0; for (const k of L) { const i = k % nx, j = (k / nx) | 0; if (around) { if (i - pi > nx / 2) oi -= nx; if (pi - i > nx / 2) oi += nx; if (j - pj > ny / 2) oj -= ny; if (pj - j > ny / 2) oj += ny; } pi = i; pj = j; p.push([(i + oi) * h, (j + oj) * h]); }
    if (L.length * h < least && ends[0] === 1 && ends[1] === 1) continue; const m = p.length; for (let t = 0; t < even; t++) p = p.map((v, i) => { if (!ring && (i === 0 || i === m - 1)) return v; const a = p[(i + m - 1 - (ring && i === 0 ? 1 : 0)) % m], b = p[(i + 1 + (ring && i === m - 1 ? 1 : 0)) % m]; return [(a[0] + 2 * v[0] + b[0]) / 4, (a[1] + 2 * v[1] + b[1]) / 4]; });
    let d = 0; const s = [0]; for (let i = 1; i < m; i++) s.push(d += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); if (d > 0.05) lines.push({ p, s, long: d, ring, open: [ends[0] === 1, ends[1] === 1] });   // (open: whether it ends there, or goes on in others)
  }
  return lines;
}
// The lines as long flowing sheets. `ridges` ends a line wherever three meet, on the net's own points, so each meeting is a kink. Here the two that go straightest through a meeting become one line, the whole of it is
// drawn smooth (rounds), and the third ends in its side. keep(L): a line that stays as it is, and with it the places where it meets others; push(p): moves a place out of what the sheets go round. Free ends that lie side by side turn round into
// one another, twigs and scraps go; `joints`: where along a line another ends in it
export function flow(lines, { keep = () => false, push = p => p, rounds = 60, most = 34, meet = .09, turn = .34, least = .6, twig = .32 } = {}) {
  const { hypot: H, acos, sign } = Math, fixed = lines.map(keep), E = [], cells = new Map(), key = (x, y) => Math.floor(x / meet) * 65536 + Math.floor(y / meet);
  lines.forEach((L, i) => { if (L.ring) return; for (const e of [0, 1]) { const p = L.p[e ? L.p.length - 1 : 0]; E.push({ i, e, p, at: L.open[e] ? -2 : -1 }); if (L.open[e]) continue; const k = key(...p); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(E.length - 1); } });
  // (which ends meet: all within `meet` of one another)
  const knots = []; E.forEach((a, n) => { if (a.at !== -1) return; const K = [], todo = [n]; a.at = knots.length; while (todo.length) { const m = todo.pop(), p = E[m].p; K.push(m); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const o of cells.get(key(p[0] + u * meet, p[1] + v * meet)) || []) if (E[o].at === -1 && H(E[o].p[0] - p[0], E[o].p[1] - p[1]) < meet) { E[o].at = knots.length; todo.push(o); } } knots.push(K); });
  const dir = m => { const L = lines[E[m].i], n = L.p.length, k = Math.min(n - 1, 7), a = L.p[E[m].e ? n - 1 : 0], b = L.p[E[m].e ? n - 1 - k : k], l = H(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const mate = new Map(), len = lines.map(L => L.long), root = lines.map((_, i) => i), top = i => { while (root[i] !== i) i = root[i]; return i; };
  for (const K of knots) { const c = []; for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) { if (E[K[a]].i === E[K[b]].i || fixed[E[K[a]].i] || fixed[E[K[b]].i]) continue; const p = dir(K[a]), q = dir(K[b]); c.push([acos(clamp(p[0] * q[0] + p[1] * q[1], -1, 1)), K[a], K[b]]); } c.sort((a, b) => b[0] - a[0]); for (const [w, a, b] of c) { const i = top(E[a].i), j = top(E[b].i); if (w < 1.9 || mate.has(a) || mate.has(b) || i === j || len[i] + len[j] > most) continue; mate.set(a, b); mate.set(b, a); root[i] = j; len[j] += len[i]; } }
  // (free ends that lie side by side turn round into one another, as the sheets of a stack do: a hairpin)
  { const O = E.map((e, m) => m).filter(m => E[m].at === -2 && !fixed[E[m].i]), c = []; for (let a = 0; a < O.length; a++) for (let b = a + 1; b < O.length; b++) { const p = E[O[a]].p, q = E[O[b]].p, d = H(p[0] - q[0], p[1] - q[1]); if (d < .08 || d > turn || E[O[a]].i === E[O[b]].i) continue; const u = dir(O[a]), v = dir(O[b]); if (u[0] * v[0] + u[1] * v[1] > .3) c.push([d, O[a], O[b]]); } c.sort((a, b) => a[0] - b[0]);
    for (const [, a, b] of c) { const i = top(E[a].i), j = top(E[b].i); if (mate.has(a) || mate.has(b) || i === j || len[i] + len[j] > most) continue; mate.set(a, b); mate.set(b, a); root[i] = j; len[j] += len[i]; } }
  const round = (a, b) => { const p = E[a].p, q = E[b].p, u = dir(a), v = dir(b), w = [-u[0] - v[0], -u[1] - v[1]], l = H(...w) || 1, r = H(p[0] - q[0], p[1] - q[1]) / 2, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], N = Math.max(4, Math.round(Math.PI * r / .026)); return Array.from({ length: N - 1 }, (_, i) => { const t = Math.PI * (i + 1) / N; return [m[0] + (p[0] - m[0]) * Math.cos(t) + w[0] / l * r * 1.7 * Math.sin(t), m[1] + (p[1] - m[1]) * Math.cos(t) + w[1] / l * r * 1.7 * Math.sin(t)]; }); };
  // the chains, from an end without a mate
  const of = new Map(E.map((e, m) => [e.i * 2 + e.e, m])), used = lines.map(() => false), out = [], where = new Map();
  lines.forEach((L, i0) => {
    if (used[i0]) return; let i = i0, e = 0; if (!fixed[i0] && !L.ring) for (let g = 0; g < 999; g++) { const m = of.get(i * 2 + e), o = m === undefined ? undefined : mate.get(m); if (o === undefined) break; i = E[o].i; e = 1 - E[o].e; }   // (walk back to where it begins)
    const from = of.get(i * 2 + e), p = [], id = []; let end; for (let g = 0; g < 999; g++) { used[i] = true; id.push(i); const q = e ? lines[i].p.slice().reverse() : lines[i].p; for (const v of p.length ? q.slice(1) : q) p.push(v.slice()); end = of.get(i * 2 + 1 - e); const o = end === undefined ? undefined : mate.get(end); if (o === undefined) break; if (E[o].at === -2) { p.push(...round(end, o)); p.push(E[o].p.slice()); } else where.set(E[o].at, [...(where.get(E[o].at) || []), [out.length, p.length - 1]]); i = E[o].i; e = E[o].e; }
    out.push({ p, ring: L.ring, id: Math.min(...id) + 1, still: fixed[i0], from: from === undefined ? -1 : E[from].at, to: end === undefined ? -1 : E[end].at, open: L.ring ? L.open : [E[from].at === -2, E[end].at === -2], joints: [] });
  });
  const smoothed = (C, n) => { const m = C.p.length; for (let t = 0; t < n; t++) { C.p = C.p.map((v, i) => { if (!C.ring && (i === 0 || i === m - 1)) return v; const a = C.p[(i + m - 1 - (C.ring && i === 0 ? 1 : 0)) % m], b = C.p[(i + 1 + (C.ring && i === m - 1 ? 1 : 0)) % m]; return [(a[0] + 2 * v[0] + b[0]) / 4, (a[1] + 2 * v[1] + b[1]) / 4]; }); if (t % 10 === 9) C.p = C.p.map((v, i) => (!C.ring && (i === 0 || i === m - 1) ? v : push(v))); } };
  for (const C of out) if (!C.still) smoothed(C, rounds);
  // (the third: its end goes to where the long one now runs, and the last bit of it with it)
  for (const [n, C] of out.entries()) if (!C.still) { for (const [k, at] of [[0, C.from], [C.p.length - 1, C.to]]) { const W = (where.get(at) || []).find(w => w[0] !== n); if (at < 0 || !W) continue; const q = out[W[0]].p[W[1]], d = [q[0] - C.p[k][0], q[1] - C.p[k][1]], R = Math.min(.5, .5 * C.p.length * .026); let s = 0; const go = k ? -1 : 1; for (let i = k, b = C.p[k].slice(); i >= 0 && i < C.p.length; i += go) { s += H(C.p[i][0] - b[0], C.p[i][1] - b[1]); b = C.p[i].slice(); const w = 1 - smooth(0, R, s); if (!w) break; C.p[i] = [C.p[i][0] + d[0] * w, C.p[i][1] + d[1] * w]; } out[W[0]].joints.push(W[1]); } }
  for (const C of out) { if (!C.still) smoothed(C, 8); let d = 0; C.s = [0]; for (let i = 1; i < C.p.length; i++) C.s.push(d += H(C.p[i][0] - C.p[i - 1][0], C.p[i][1] - C.p[i - 1][1])); C.long = d; C.joints = C.joints.map(i => C.s[i]); }
  return out.filter(C => C.still || (C.ring && C.long > 1) || (!C.ring && C.long > .05 && C.long > (C.open[0] && C.open[1] ? least : C.open[0] || C.open[1] ? twig : 0)));
}
