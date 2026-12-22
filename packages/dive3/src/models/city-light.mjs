// The city's light, worked out once: how high everything stands on a grid of 3 m, from the faces themselves; from it, for a
// corner of a wall or a roof, how much of the sky it sees and how high the houses stand towards the evening sun. That height is
// kept as a tangent (TAN): over a street the tangent falls evenly up the wall, so between two corners it is right, and
// the edge of the shade climbs as the sun does, with no shadow map and nothing worked out a frame.
const { max, min, floor, ceil, hypot, sin, cos, PI, sqrt } = Math;
export const TAN = [-0.75, 2.75];   // aBake.y = (tangent - TAN[0]) / TAN[1]
export const SUN = 285;             // the bearing it is worked out for: the sun goes from 305 to 270 while the city is in sight
export const HALF = 8250, CELL = 3, N = ceil(2 * HALF / CELL);
export class Heights {
  constructor() { this.h = new Float32Array(N * N); }
  at(e, n) { const i = floor((e + HALF) / CELL), j = floor((n + HALF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.h[j * N + i]; }
  // every triangle of a bag (x east, y up, z south) that looks up at all, its height where it covers a cell's middle
  add(B) {
    const { p, i: T, n: M } = B, h = this.h;
    for (let t = 0; t < T.length; t += 3) {
      const a = 3 * T[t], b = 3 * T[t + 1], c = 3 * T[t + 2]; if (M[a + 1] < 0.1) continue;
      const ax = (p[a] + HALF) / CELL, ay = (-p[a + 2] + HALF) / CELL, bx = (p[b] + HALF) / CELL, by = (-p[b + 2] + HALF) / CELL, cx = (p[c] + HALF) / CELL, cy = (-p[c + 2] + HALF) / CELL, d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(d) < 1e-9) continue;
      const x0 = max(0, floor(min(ax, bx, cx))), x1 = min(N - 1, ceil(max(ax, bx, cx))), y0 = max(0, floor(min(ay, by, cy))), y1 = min(N - 1, ceil(max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = x + .5 - ax, v = y + .5 - ay, s = (u * (cy - ay) - (cx - ax) * v) / d, r = ((bx - ax) * v - u * (by - ay)) / d; if (s < -0.02 || r < -0.02 || s + r > 1.02) continue; const q = p[a + 1] + s * (p[b + 1] - p[a + 1]) + r * (p[c + 1] - p[a + 1]), k = y * N + x; if (q > h[k]) h[k] = q; }
    }
  }
  // the tangent of what stands towards a bearing, seen from a place y metres up
  horizon(e, n, y, brg, reach = 160, from = 2) { const s = sin(brg * PI / 180), c = cos(brg * PI / 180); let t = -9; for (let d = from; d < reach; d += d < 30 ? 2.5 : d * .1) { const k = (this.at(e + s * d, n + c * d) - y) / d; if (k > t) t = k; } return t; }
  // the share of the sky a face sees: eight ways round, each by its own horizon and the way the face looks (N: its normal, x east, y up, z south)
  sky(e, n, y, N, reach = 90) {
    let s = 0, w = 0; for (let k = 0; k < 8; k++) { const a = k * 45 + 11, sx = sin(a * PI / 180), sn = cos(a * PI / 180), f = max(0, .5 + .5 * N[1] + .8 * (sx * N[0] - sn * N[2])); if (f < .05) continue; const t = max(0, this.horizon(e, n, y, a, reach, 2.5)), si = t / sqrt(1 + t * t); s += f * (1 - si); w += f; } return w ? s / w : 1;
  }
}
// every corner of a bag: its ao and its sun, written into B.ao and B.sun. Seen from a place a little off the face
export function shade(B, H, { floorAo = .30, plain = false } = {}) {
  const n = B.p.length / 3; B.ao = new Array(n); B.sun = new Array(n);
  // (a face's corners looked at from 14 % inside it: a corner itself stands in two streets)
  const mid = new Float64Array(3 * n), cnt = new Uint8Array(n); for (let f = 0; f < B.i.length; f += 3) { const T = [B.i[f], B.i[f + 1], B.i[f + 2]]; for (const v of T) { for (const o of T) for (let k = 0; k < 3; k++) mid[3 * v + k] += B.p[3 * o + k]; cnt[v] += 3; } }
  for (let v = 0; v < n; v++) {
    const c = cnt[v] || 1, N3 = [B.n[3 * v], B.n[3 * v + 1], B.n[3 * v + 2]], q = [0, 1, 2].map(k => B.p[3 * v + k] * .8 + mid[3 * v + k] / c * .2), off = 2.4, up = N3[1] > .15, e = q[0] + N3[0] * off, no = -(q[2] + N3[2] * off), y = B.p[3 * v + 1] + (up ? 1.2 : 0);
    B.ao[v] = max(floorAo, min(1, H.sky(e, no, y, N3) * (up ? 1.06 : 1.12))); B.sun[v] = min(1, max(0, (H.horizon(e, no, y, SUN) - TAN[0]) / TAN[1]));
  }
  return B;
}
