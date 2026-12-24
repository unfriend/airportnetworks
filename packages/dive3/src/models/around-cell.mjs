// The closed cell as a picture without a seam (`around.cell`, 8.4 thousandths of a millimetre wide): what stands round you once you are in, and what the skin's inside wears (sets/cell.js, HOOD_BODY).
// Laid the way the opened cell is: its bodies first, none over another, then the rough ER's sheets round and between them (cell-weave.mjs, on a net whose edges meet), the smooth ER's net and
// the sugar's rosettes where sheets leave room, a crowd of grains under it all. Every thing is its own height here, so the light that falls on it can be worked out: a point holds
//   r how open it lies; g how much more or less light it has than what looks straight at you, the light from up the picture (0.5: as much); b its colour, a place on a line of three
//   (0 the sheets' cool grey-blue, a half the ground's deep plum, 1 the warm ones: mitochondria, sugar); a how high it stands
import { TAU, clamp, smooth, rng } from '../../../../tools/forms/math.mjs';
import { weave, ridges } from './cell-weave.mjs';

const { hypot, min, max, sqrt, abs, sin, cos, round, floor, exp } = Math, WIDE = 8.4, STEP = .20, LEAN = 1.2;
export function cellPicture(n, SS = 3) {
  const N = n * SS, px = WIDE / N, Q = rng(2024), H = new Float32Array(N * N), C = new Float32Array(N * N).fill(.5), T = new Float32Array(N * N).fill(1), near = v => v - WIDE * round(v / WIDE);
  // waves that meet at the seam
  const wave = (seed, lo, hi) => { const R = rng(seed), W = Array.from({ length: 14 }, () => { const a = TAU * R(), k = lo + (hi - lo) * R(); return [round(k * cos(a)), round(k * sin(a)), TAU * R()]; }); return (x, y) => W.reduce((s, [a, b, p]) => s + sin(TAU * (a * x + b * y) / WIDE + p), 0) / 5.3; };
  const w1 = wave(1, 1, 3), w2 = wave(2, 4, 9), w3 = wave(3, 20, 40), w4 = wave(4, 40, 80);
  // ---- the bodies: a bent line and a girth; kind 0 mitochondria, 1 lysosomes, 2 peroxisomes ----
  const bodies = [], lines = b => { const m = b.h > .05 ? 21 : 1; return Array.from({ length: m }, (_, i) => { const t = m > 1 ? 2 * i / (m - 1) - 1 : 0, u = t * b.h, v = b.bow * b.h * (t * t - .33) + b.ess * b.h * sin(3.14 * t); return [b.x + u * cos(b.a) - v * sin(b.a), b.y + u * sin(b.a) + v * cos(b.a), b.r * (1 + .06 * sin(5 * t + 9 * b.seed))]; }); };
  for (const [many, tries, lo, hi, a, b, kind] of [[8, 4000, .32, .40, 1.2, 2.3, 0], [12, 9000, .26, .37, .1, 1.0, 0], [4, 4000, .17, .24, 0, .2, 1], [5, 4000, .13, .18, 0, 0, 2]]) for (let q = 0, k = 0; q < tries && k < many; q++) {
    const r = lo + (hi - lo) * Q(), e = { x: WIDE * Q(), y: WIDE * Q(), r, h: r * (a + (b - a) * Q()), a: TAU * Q(), bow: .7 * (Q() - .5), ess: .2 * (Q() - .5), kind, seed: Q(), up: .26 + .16 * Q() }; e.p = lines(e);
    if (bodies.some(o => o.p.some(p => e.p.some(c => hypot(near(p[0] - c[0]), near(p[1] - c[1])) < p[2] + c[2] + (Q() < .7 ? .34 : .12))))) continue; bodies.push(e); k++;
  }
  // how far out of the nearest body a place lies, and where on it
  const out = (x, y) => { let d = 9, at = null; for (const b of bodies) for (const p of b.p) { const e = hypot(near(x - p[0]), near(y - p[1])) - p[2]; if (e < d) { d = e; at = b; } } return [d, at]; };
  // ---- sheets, and where they leave room the net of tubes ----
  const M = 336, h = WIDE / M, off = new Float32Array(M * M), free = new Float32Array(M * M), wet = new Float32Array(M * M), along = new Float32Array(M * M);
  for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++, k++) { const x = i * h, y = j * h; off[k] = out(x, y)[0]; free[k] = smooth(.60, .44, w1(x + 3, y)); wet[k] = 1 - free[k]; along[k] = (off[k] + .5 * w1(y, x) + .1 * w2(x, y)) / STEP; }
  const sheet = ridges(weave({ nx: M, ny: M, h, step: STEP, around: true, off, room: free, along }), { least: .3, even: 10 }), tube = ridges(weave({ nx: M, ny: M, h, step: STEP * 1.5, around: true, off: off.map(v => v + .03), room: wet, along: along.map(v => .7 * v), web: .3, rounds: 34 }), { least: .1, spur: .1, even: 4 });
  // ---- laid down, the higher over the lower ----
  const put = (x, y, r, f) => { const i0 = floor((x - r) / px), i1 = Math.ceil((x + r) / px), j0 = floor((y - r) / px), j1 = Math.ceil((y + r) / px); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = hypot(i * px - x, j * px - y); if (d > r) continue; const v = f(d, i * px - x, j * px - y), p = ((j % N + N) % N) * N + (i % N + N) % N; if (v[0] > H[p]) { H[p] = v[0]; C[p] = v[1]; T[p] = v[2]; } } };
  for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) { const x = i * px, y = j * px, c = w3(x, y), d = w4(y, x); H[p] = .05 + .02 * w2(x, y) + .012 * c + .010 * d; C[p] = .5 + .06 * w2(y, x) + .10 * d; T[p] = .72 + .12 * c + .14 * d; }
  for (const [L, r, up, tone, col] of [[tube, .034, .17, .95, .16], [sheet, .052, .27, 1, .02]]) for (const l of L) { const top = up + .035 * sin(97 * l.long + l.p[0][0]); for (let k = 0; k < l.p.length; k++) { const [x, y] = l.p[k], R0 = r + .035; put(x, y, R0, d => { const e = min(1, d / r), z = d < r ? top - r * (1 - sqrt(1 - e * e)) : top - r - (d - r) * 5; return [max(.02, z), col + .22 * smooth(r * .8, R0, d), (.80 + .2 * (.5 + .5 * w3(x * 1, y))) * tone]; }); } }
  // (sugar: rosettes in what is left free)
  const had = []; for (let q = 0; q < 26000; q++) { const x = WIDE * Q(), y = WIDE * Q(), r = .05 + .025 * Q(), k = floor(y / h) * M + floor(x / h); if (Q() > .25 + wet[k] || free[k] > .4 || off[k] < r + .03 || had.some(o => hypot(near(o[0] - x), near(o[1] - y)) < o[2] + r + .02)) continue; had.push([x, y, r]); const z = .13 + .05 * Q(), n = 6; for (let g = 0; g <= n; g++) { const a = TAU * (g / n + q * .37), e = g ? r * .58 : 0, s = r * .42; put(x + e * cos(a), y + e * sin(a), s, d => [z + (g ? 0 : .02) + sqrt(s * s - d * d), .93, 1.15]); } }
  // the bodies last: round, their folds dimly through the skin
  for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) { const x = i * px, y = j * px, k = min(M - 1, round(y / h)) * M + min(M - 1, round(x / h)); if (off[k] > .05) continue; const [d, b] = out(x, y); if (d >= 0) continue; const e = 1 + d / b.r, z = b.up + b.r * 1.0 * sqrt(max(0, 1 - e * e)); if (z <= H[p]) continue; H[p] = z; const u = near(x - b.x) * cos(b.a) + near(y - b.y) * sin(b.a), v = -near(x - b.x) * sin(b.a) + near(y - b.y) * cos(b.a), w = u / b.r * 2.2 + .6 * sin(v / b.r * 2.2 + 9 * b.seed) + b.seed, f = b.kind ? 0 : smooth(.3, .95, abs(w - floor(w) - .5) * 2) * (1 - e * e); C[p] = b.kind === 1 ? .60 : b.kind === 2 ? .36 : .84 + .16 * b.seed; T[p] = (b.kind === 2 ? .95 : 1.04) * (1 - .22 * f) + .22 * smooth(.72, 1, e); }
  // ---- how open a place lies: what stands higher round it, at three widths ----
  const blur = (a, r) => { let s = a; for (let t = 0; t < 2; t++) for (const ax of [1, 0]) { const o = new Float32Array(N * N), w = 2 * r + 1; for (let j = 0; j < N; j++) { const at = i => (ax ? j * N + (i + N) % N : ((i + N) % N) * N + j); let q = 0; for (let i = -r; i <= r; i++) q += s[at(i)]; for (let i = 0; i < N; i++) { o[at(i)] = q / w; q += s[at(i + r + 1)] - s[at(i - r)]; } } s = o; } return s; };
  const B = [[.03, 1.7], [.09, 1.5], [.28, .9]].map(([r, k]) => [blur(H, max(1, round(r / px))), k]), data = new Uint8Array(4 * n * n), S = 1 / (2 * px), hmax = .86;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let o = 0, g = 0, c = 0, a = 0; for (let v = 0; v < SS; v++) for (let u = 0; u < SS; u++) {
      const I = i * SS + u, J = j * SS + v, p = J * N + I, dx = (H[J * N + (I + 1) % N] - H[J * N + (I + N - 1) % N]) * S, dy = (H[((J + 1) % N) * N + I] - H[((J + N - 1) % N) * N + I]) * S, l = 1 / sqrt(1 + dx * dx + dy * dy); let open = 1; for (const [b, k] of B) open *= exp(-k * max(0, b[p] - H[p]) * 2);
      o += clamp((.16 + .84 * open) * T[p] * (.80 + .3 * H[p])); g += max(-1, dy * l - LEAN * (1 - l)); c += C[p]; a += H[p] / hmax; }
    const q = 4 * (j * n + i), m = SS * SS; data[q] = round(255 * clamp(o / m)); data[q + 1] = round(127.5 + 127.5 * clamp(g / m, -1, 1)); data[q + 2] = round(255 * clamp(c / m)); data[q + 3] = round(255 * clamp(a / m));
  }
  return { w: n, h: n, data, alpha: true };
}
