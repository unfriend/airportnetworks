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
