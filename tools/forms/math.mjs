// The model kit's small maths (tools/forms/README.md): vectors as plain [x, y, z], seeded random and noise, smooth joins,
// a curve through a table, directions packed as the data files pack them, quaternions [x, y, z, w], colours. Everything
// is a pure function; a seed always gives the same numbers.
//
// profile is written closely after Cloud Forest (src/life/ants/imago/surface.ts):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
export const TAU = 2 * Math.PI, D2R = Math.PI / 180, GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// a soft bump: 1 at 0, 0.37 at 1, nothing past 2.5 (a named landmark is bell((x - where) / width) * height)
export const bell = x => Math.exp(-x * x);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---- seeded random (mulberry32) and value noise in 3D (-1 to 1), alone or in octaves
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise3(seed = 1) {
  const h = (i, j, k) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) + Math.imul(seed, 0x9E3779B1)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n = Math.imul(n ^ (n >>> 15), 0x2C1B3C6D); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y = 0, z = 0) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, e = z - k;
    const u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10), w = e * e * e * (e * (e * 6 - 15) + 10);
    return mix(mix(mix(h(i, j, k), h(i + 1, j, k), u), mix(h(i, j + 1, k), h(i + 1, j + 1, k), u), v),
      mix(mix(h(i, j, k + 1), h(i + 1, j, k + 1), u), mix(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
  };
}
// octaves of a noise n, each `lac` times finer and `gain` times weaker; about -1 to 1
export function fbm(n, x, y, z, oct = 4, gain = 0.5, lac = 2.03) { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * n(x, y, z); t += a; a *= gain; x = x * lac + 17.1; y = y * lac + 9.2; z = z * lac + 4.7; } return s / t; }
// the same with sharp ridges, 0 to 1 (mountains, folds of cloth, clumps of hair)
export function ridged(n, x, y, z, oct = 4, gain = 0.5, lac = 2.03) { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { const v = 1 - Math.abs(n(x, y, z)); s += a * v * v; t += a; a *= gain; x = x * lac + 17.1; y = y * lac + 9.2; z = z * lac + 4.7; } return s / t; }

// ---- smooth joins: the smaller (larger) of two, rounded where they are within k of each other
export const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = Math.max(k - Math.abs(a - b), 0) / k; return (a < b ? a : b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

// A curve through a table that never overshoots between two rows (cubics with limited slopes; Cloud Forest's profile(), named
// at the top: its rows evenly spaced, any spacing with `by` ours). stations: rows of numbers;
// t 0..1 along the rows, or, with `by` given, a value of that column (which must rise), so rows may stand anywhere.
export function profile(stations, t, col, by) {
  const n = stations.length;
  if (n === 1) return stations[0][col];
  if (by === undefined) {
    const x = clamp(t) * (n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i;
    const p = stations[Math.max(0, i - 1)][col], a = stations[i][col], b = stations[i + 1][col], c = stations[Math.min(n - 1, i + 2)][col];
    const l = (b - a) * (a - p) > 0 ? 2 * (b - a) * (a - p) / (b - p) : 0, r = (c - b) * (b - a) > 0 ? 2 * (c - b) * (b - a) / (c - a) : 0;
    return mix(a, b, f * f * (3 - 2 * f)) + f * (1 - f) * mix(l, -r, f);
  }
  let i = 0; while (i < n - 2 && stations[i + 1][by] <= t) i++;
  const X = j => stations[j][by], Y = j => stations[j][col], w = X(i + 1) - X(i), f = clamp((t - X(i)) / (w || 1)), s = j => (Y(j + 1) - Y(j)) / ((X(j + 1) - X(j)) || 1);
  const d = s(i), m = (u, wu, v, wv) => (u * v > 0 ? 3 * (wu + wv) / ((2 * wv + wu) / u + (wv + 2 * wu) / v) : 0);
  const l = i > 0 ? m(s(i - 1), X(i) - X(i - 1), d, w) : d, r = i < n - 2 ? m(d, w, s(i + 1), X(i + 2) - X(i + 1)) : d;
  return mix(Y(i), Y(i + 1), f * f * (3 - 2 * f)) + w * f * (1 - f) * mix(l, -r, f);
}

// ---- a path through points: curve(points)(t) -> place, t 0..1 by length; .at(s) by length itself, .length, .tangent(t)
export function curve(points, o = {}) {
  const P = points, n = P.length, seg = o.closed ? n : n - 1, pick = i => (o.closed ? P[((i % n) + n) % n] : i < 0 ? sub(mul(P[0], 2), P[1]) : i >= n ? sub(mul(P[n - 1], 2), P[n - 2]) : P[i]);
  const raw = (i, f) => {   // centripetal Catmull-Rom: no loops at uneven spacing
    const a = pick(i - 1), b = pick(i), c = pick(i + 1), d = pick(i + 2), k = (u, v) => Math.max(1e-9, Math.sqrt(dist(u, v)));
    const t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d), t = mix(t1, t2, f), L = (u, v, x0, x1) => mix3(u, v, (t - x0) / (x1 - x0));
    const A = L(a, b, 0, t1), B = L(b, c, t1, t2), C = L(c, d, t2, t3);
    return L(L(A, B, 0, t2), L(B, C, t1, t3), t1, t2);
  };
  const N = seg * (o.steps || 24), T = new Float64Array(N + 1); let last = raw(0, 0);
  for (let i = 1; i <= N; i++) { const x = i / N * seg, j = Math.min(seg - 1, Math.floor(x)), p = raw(j, x - j); T[i] = T[i - 1] + dist(p, last); last = p; }
  const L = T[N], find = s => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= s) a = m; else b = m; } return (a + (s - T[a]) / ((T[b] - T[a]) || 1)) / N; };
  const at = s => { const x = find(clamp(s, 0, L)) * seg, j = Math.min(seg - 1, Math.floor(x)); return raw(j, x - j); };
  const f = t => at(t * L);
  Object.defineProperty(f, 'length', { value: L }); f.at = at;
  f.tangent = t => norm(sub(at(Math.min(L, t * L + L * 1e-4)), at(Math.max(0, t * L - L * 1e-4))));
  return f;
}

// ---- directions. onb: two unit vectors square to n, the same as the shader's d3Tan (Duff and others 2017). oct: a
// direction as two signed 16-bit numbers; their sizes never add up to exactly 32767 (n.z would be 0 and its sign lost)
export function onb(n) {
  const s = n[2] < 0 ? -1 : 1, k = -1 / (s + n[2]), m = n[0] * n[1] * k;
  return [[1 + s * n[0] * n[0] * k, s * m, -s * n[0]], [m, s + n[1] * n[1] * k, -n[1]]];
}
export function oct(n) {
  const l = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1; let u = n[0] / l, v = n[1] / l;
  if (n[2] < 0) { const p = u; u = (1 - Math.abs(v)) * (p >= 0 ? 1 : -1); v = (1 - Math.abs(p)) * (v >= 0 ? 1 : -1); }
  let x = Math.round(clamp(u, -1, 1) * 32767), y = Math.round(clamp(v, -1, 1) * 32767);
  if (Math.abs(x) + Math.abs(y) === 32767) { const inw = n[2] >= 0 ? -1 : 1; if (Math.abs(x) >= Math.abs(y) ? inw > 0 && Math.abs(x) === 32767 : inw > 0 && Math.abs(y) === 32767) { if (Math.abs(x) >= Math.abs(y)) y += y < 0 ? -1 : 1; else x += x < 0 ? -1 : 1; } else if (Math.abs(x) >= Math.abs(y)) x += (x < 0 ? -1 : 1) * inw; else y += (y < 0 ? -1 : 1) * inw; }
  return [x, y];
}
export function unoct(x, y) {
  const u = Math.max(x / 32767, -1), v = Math.max(y / 32767, -1), z = 1 - Math.abs(u) - Math.abs(v), t = Math.max(-z, 0);
  return norm([u + (u < 0 ? t : -t), v + (v < 0 ? t : -t), z]);
}
// the tangent's byte for a direction d on a surface with the decoded normal n, and back (the shader's d3Tan)
export function tanByte(n, d) { const [a, b] = onb(n), x = dot(d, a), y = dot(d, b); return Math.round((Math.atan2(y, x) / TAU + 1) * 256) % 256; }
export function unTan(n, byte) { const [a, b] = onb(n), t = byte / 256 * TAU; return add(mul(a, Math.cos(t)), mul(b, Math.sin(t))); }

// ---- turns, [x, y, z, w]
export const quatAxis = (a, t) => { const s = Math.sin(t / 2), n = norm(a); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(t / 2)]; };
export const quatMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const quatRot = (q, v) => { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(mad(v, t, q[3]), cross(u, t)); };
export const quatInv = q => [-q[0], -q[1], -q[2], q[3]];
export const quatNorm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
// the shortest turn that takes direction a to direction b
export function quatFrom(a, b) { const d = dot(a, b); if (d < -0.999999) return quatAxis(onb(a)[0], Math.PI); const c = cross(a, b); return quatNorm([c[0], c[1], c[2], 1 + d]); }
// the turn whose axes are x, y, z (unit, square to each other, right-handed)
export function quatBasis(x, y, z) {
  const t = x[0] + y[1] + z[2];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
  if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}
// an even random turn from three random numbers
export const quatRandom = r => { const u = r(), a = r() * TAU, b = r() * TAU, p = Math.sqrt(1 - u), q = Math.sqrt(u); return [p * Math.sin(a), p * Math.cos(a), q * Math.sin(b), q * Math.cos(b)]; };

// ---- colours: '#rrggbb' to linear light and back
export const toLin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const toSrgb = c => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
export const lin = h => { const n = parseInt(h.slice(1), 16); return [toLin((n >> 16) / 255), toLin(((n >> 8) & 255) / 255), toLin((n & 255) / 255)]; };
// the way to a light by its bearing (degrees from north, clockwise) and height, x east, y up, z south: as the story's light
// (D3) has it. D3_SUN: the park's afternoon sun, which stands still from Z 2.6 to -1.2: the only sun baked into models
export const sunAt = (bearing, up) => { const b = bearing * D2R, e = up * D2R; return [Math.cos(e) * Math.sin(b), Math.sin(e), -Math.cos(e) * Math.cos(b)]; };
export const D3_SUN = sunAt(270, 32);
