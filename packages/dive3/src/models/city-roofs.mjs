// What stands behind the fronts of a Viennese block, painted (S2): one strip of town laid along every street front, from the eave over the ridge and down into the yard. A house is
// 14 to 25 m of front: its roof in old tile, brown, slate, tin or a new flat one, with its fire walls, chimneys, dormers and hatches; behind it a side wing along one fire wall, a back house, a low shed or a
// glass roof, and what is left is the court: dark, paved or with a tree in it. Four rows, each of one mind, so that whole blocks differ and not the houses in them: 0 the old town (dark tile, small houses, crooked yards), 1 the streets of 1850 (tile and brown), 2 the great houses of 1900 (slate and tin), 3 the new ones (flat, with terraces and gardens). The light is nobody's: only how
// open a place lies, for a strip looks every way; the slopes, the sun and the shade are the houses' own (city-kit.mjs, sets/city.js).
// A place in it: u metres along the front (it repeats after U), v metres in from the eave (RIDGE the ridge, up to V), row 0 to 3.
import { lin, rng, clamp, mix, noise3, fbm } from '../../../../tools/forms/math.mjs';
const { max, min, abs, hypot, floor, round, sqrt } = Math;
export const U = 256, V = 38, RIDGE = 7, ROWS = 4, NX = 512, NY = 512, ROW = NY / ROWS;
const L = a => a.map(([h, w]) => [lin(h), w]), pick = (T, r) => { let s = T.reduce((a, t) => a + t[1], 0) * r(); for (const t of T) if ((s -= t[1]) <= 0) return t[0]; return T[0][0]; };
const TILE = L([['#a25540', 5], ['#944d3b', 5], ['#ad6850', 4], ['#864838', 4], ['#b47350', 2], ['#6b4838', 3], ['#7a5844', 3], ['#5d4337', 1.4]]), SLATE = L([['#62666a', 5], ['#4f5357', 5], ['#74746f', 4], ['#83827b', 3], ['#5b5650', 3]]), TIN = L([['#8b938f', 4], ['#7a8a80', 3], ['#a3a59d', 3], ['#6f7f74', 2]]), FLAT = L([['#8f8b82', 4], ['#777570', 4], ['#a8a59b', 2], ['#5f5d59', 2]]);
// how often each: tile, slate, tin, flat
const KINDS = [[.92, .05, .03, 0], [.88, .07, .02, .03], [.03, .70, .25, .02], [.04, .10, .10, .76]], OLD = L([['#7d4335', 5], ['#6f3f33', 5], ['#8a4c3a', 3], ['#61423a', 4], ['#94573f', 2], ['#54413a', 2]]), KIND = [TILE, SLATE, TIN, FLAT, OLD].map((T, j) => T.map(([c, w]) => { const i = j % 4; const g = .3 * c[0] + .59 * c[1] + .11 * c[2], k = i ? .10 : .14, q = c.map(v => (v + (g - v) * k) * (i ? .92 : .90)), b = i ? [.93, 1, 1.05] : 0; return [i ? q.map((v, j) => v * b[j]) : [q[0] * 1.0, q[1] * 1.03, q[2] * .90], w]; }));   // (worn: a seventh of a tile's red has gone; a third of it gone, and with the evening on it the town was one brown all over. What is grey is a little blue, for the strip's own tint is warm)
const N = noise3(1873), n2 = (x, y, z, o = 3) => fbm(N, x, y, z, o);
// the houses of each row: [from, to] metres along the front, for whoever cuts a front into houses (city-kit.mjs)
export const HOUSES = Array.from({ length: ROWS }, (_, q) => { const r = rng(300 + q), W = []; let s = 0; while (s < U) { const w = q ? 12 + 17 * r() ** 1.6 : 7 + 13 * r() ** 1.4; W.push(w); s += w; } const k = U / s; let a = 0; return W.map(w => { const e = [a, a + w * k]; a += w * k; return e; }); });
let made = null;
export function roofscape() {
  if (made) return made; const C = new Float32Array(3 * NX * NY).fill(0), dx = U / NX, dy = V / ROW;
  for (let q = 0; q < ROWS; q++) {
    const r = rng(77 + 13 * q), put = (x0, x1, y0, y1, f) => { for (let j = max(0, floor(y0 / dy)); j < min(ROW, y1 / dy); j++) for (let i = floor(x0 / dx); i < x1 / dx; i++) { const x = (i + .5) * dx, y = (j + .5) * dy, cx = clamp((min(x1, x + dx / 2) - max(x0, x - dx / 2)) / dx), cy = clamp((min(y1, y + dy / 2) - max(y0, y - dy / 2)) / dy), a = cx * cy; if (a <= 0) continue; const o = 3 * ((q * ROW + j) * NX + ((i % NX) + NX) % NX), c = f(x, y, C[o], C[o + 1], C[o + 2]); if (!c) continue; const k = a * (c[3] === undefined ? 1 : c[3]); for (let t = 0; t < 3; t++) C[o + t] += (c[t] - C[o + t]) * k; } };
    const flat = (c, k = 1) => () => [c[0] * k, c[1] * k, c[2] * k], dim = (k, a) => (x, y, p, s, t) => [p * k, s * k, t * k, a];
    // the courts' floor first: dark, mossy or paved
    put(0, U, 0, V, (x, y) => { const m = .5 + .5 * n2(x / 9, y / 9, 3 + q), k = .052 + .034 * m; return [k * .92, k * 1.0, k * 1.02]; });
    // a roof: its own colour, weathered down the slope, mended in patches; e: how far a place is up from the eave, 0 to 1
    const roof = (c, seed, kind) => (x, y, up) => { const w = 1 + .26 * n2(x / 5.5, y / 9, seed) + .16 * n2(x / 1.3, y / 4, seed + 9, 2), k = kind === 2 ? 1 + .10 * (floor(x / .9) % 2 ? 1 : -1) * .8 : 1, g = clamp(.5 * n2(x / 7, y / 7, seed + 21) - .06, 0, .22) * (kind ? .4 : 1); return [mix(c[0], .10, g) * w * k * (.84 + .22 * up), mix(c[1], .095, g) * w * k * (.84 + .22 * up), mix(c[2], .06, g) * w * k * (.84 + .22 * up)]; };
    // a crown in the court, lit from above
    const crown = (cx, cy, R, seed) => put(cx - R - 1, cx + R + 1, cy - R - 1, cy + R + 1, (x, y) => { const d = hypot(x - cx, y - cy) / R + .30 * n2(x / 2.2, y / 2.2, seed); if (d > 1) return d < 1.35 ? [.012, .013, .011, .55 * (1.35 - d) / .35] : null; const k = (.45 + .85 * sqrt(max(0, 1 - d * d))) * (1 + .35 * n2(x / 1.4, y / 1.4, seed + 5)); return [.040 * k, .066 * k, .022 * k]; });
    HOUSES[q].forEach(([a, b], h) => {
      const w = b - a, side = r() < .5 ? 0 : 1, z = r(), P = KINDS[q], kind = z < P[0] ? 0 : z < P[0] + P[1] ? 1 : z < P[0] + P[1] + P[2] ? 2 : 3, c = pick(KIND[q || kind ? kind : 4], r).map(v => v * (.90 + .20 * r())), sd = 40 * h + 7 * q, R = roof(c, sd, kind), deep = kind === 3 ? 13.5 : 13 + 2.2 * r();
      // the side wing (a pent roof against the fire wall), the back house over the whole width, a shed
      const w1 = min(w * (.34 + .34 * r()), 4.6 + 5.5 * r()), l1 = deep + 4 + 21 * r() ** 1.3, x0 = side ? b - w1 : a, wing = r() < (q ? .60 : .74), back = r() < (q ? .42 : .60) ? V - 5 - 8 * r() : 0, kc = r() < .5 ? c : pick(KIND[r() < .4 ? 0 : r() < .6 ? 1 : 3], r), W = roof(kc.map(v => v * .92), sd + 3, 1);
      const shade = (x0, x1, y0, y1, d = 3) => put(x0 - d, x1 + d, y0, y1 + d, (x, y, p, s, t) => { const e = max(max(x0 - x, x - x1, 0), max(y - y1, 0)); return e > 0 ? [p * .35, s * .36, t * .42, .85 * clamp(1 - e / d)] : null; });
      if (!back && r() < .72 || r() < .25) crown(mix(a, b, side ? .32 : .68), deep + 6 + 9 * r(), 2.6 + 2.2 * r(), sd + 11);
      if (r() < .45) { const s0 = side ? a : b - w * .5, y0 = deep + 9 + 8 * r(), k = .13 + .20 * r(); shade(s0, s0 + w * .5, y0, y0 + 6, 1.5); put(s0, s0 + w * .5, y0, y0 + 4 + 4 * r(), flat([k, k * .99, k * .94])); if (r() < .5) put(s0 + 1, s0 + w * .5 - 1, y0 + 1, y0 + 2.6, flat([.22, .27, .29])); }
      if (back) { shade(a, b, back - 2.5, back, .01); put(a, b, back, V, (x, y) => { const t = clamp((y - back) / 4.5), up = t; return W(x, y, up).map(v => v * (.85 + .3 * t)); }); put(a, b, back - 1.6, back, dim(.55, .7)); put(a, b, back + 4.4, back + 4.9, flat(kc, 1.6)); if (r() < .7) crown(mix(a, b, .5), V - .5, 2.4 + r(), sd + 17); }
      if (wing) { shade(x0, x0 + w1, deep, l1, 3.4); put(x0, x0 + w1, deep - 1, l1, (x, y) => { const t = side ? (x - x0) / w1 : 1 - (x - x0) / w1; return W(x, y, t).map(v => v * (.78 + .20 * t)); }); put(side ? x0 : x0 + w1 - .5, side ? x0 + .5 : x0 + w1, deep, l1, dim(.6, .8)); for (let k = floor(3 * r()); k > 0; k--) { const y = mix(deep + 2, l1 - 2, r()), x = x0 + w1 * (side ? .8 : .2); put(x - .6, x + .6, y - .9, y + .9, flat([.30, .27, .22])); } }
      // the front house: out of the eave up to the ridge and down to the court
      put(a, b, 0, deep, (x, y) => { const up = kind === 3 ? .8 : y < RIDGE ? y / RIDGE : 1 - (y - RIDGE) / (deep - RIDGE); return R(x, y, up).map(v => v * (y < RIDGE ? 1.04 : .92)); });
      put(a, b, deep - .35, deep + 1.7, dim(.36, .8)); put(a, b, 0, .55, dim(.62, .8));   // (the court's wall in its own shade, the gutter)
      if (kind === 3) { const k = [.27, .26, .24]; put(a + .7, b - .7, .9, 1.35, flat(k)); put(a + .7, b - .7, deep - 1.7, deep - 1.25, flat(k)); for (let i = 1 + floor(3 * r()); i > 0; i--) { const x = mix(a + 2.5, b - 4.5, r()), y = mix(3, deep - 5, r()), g = .10 + .28 * r(); put(x - .2, x + 2.8, y + 1.7, y + 2.4, dim(.4, .8)); put(x, x + 1.4 + 1.8 * r(), y, y + 1.8, flat([g, g, g * .96])); } if (r() < .4) put(a + 2, b - 2, deep - 4.4, deep - 2.2, flat([.055, .085, .030])); }
      else {
        put(a, b, RIDGE - .30, RIDGE + .30, flat(c, 1.75)); put(a, b, RIDGE + .30, RIDGE + 1.0, dim(.72, .6));
        // dormers in a row over the street, hatches and glass on both slopes
        const n = floor((w - 3) / (3.2 + 1.4 * r())), up = r(); if (up < .62) for (let i = 0; i < n; i++) { const x = a + 1.5 + (w - 3) * (i + .5) / n; put(x - .8, x + .8, 1.9, 4.2, flat(c, up < .3 ? 1.55 : 1.25)); put(x - .55, x + .55, 1.7, 2.5, flat([.030, .034, .040])); put(x + .8, x + 1.35, 1.9, 4.4, dim(.55, .8)); }
        else for (let i = floor(4 * r()); i > 0; i--) { const x = mix(a + 1.5, b - 2.5, r()), y = r() < .5 ? 2.4 + 2 * r() : 8.4 + 2 * r(); put(x, x + 1.1, y, y + 1.5, flat(r() < .5 ? [.26, .31, .34] : [.05, .055, .065])); }
      }
      // the fire wall to the next house, and the chimneys that stand on it
      put(b - .32, b + .32, 0, deep, flat(r() < .4 ? [.30, .27, .22] : c.map(v => v * .8 + .03), .9)); put(b + .32, b + 1.1, 0, deep, dim(.74, .6));
      for (let i = 1 + floor(2.6 * r()); i > 0; i--) { const y = r() < .6 ? RIDGE + 2.6 * (r() - .5) : mix(2, deep - 2, r()), l = 1.1 + 1.5 * r(), x = b - .65 + .5 * (r() - .5), k = r(); put(x + 1.1, x + 2.6, y - .2, y + l + .5, dim(.42, .8)); put(x, x + 1.2, y, y + l, flat(k < .6 ? [.42, .38, .31] : [.26, .14, .09])); put(x + .3, x + .9, y + .3, y + l - .3, flat([.09, .08, .07])); }
    });
  }
  return (made = { w: NX, h: NY, C });
}
// its colour at a place, linear, about the mean of so many metres (for the ground's own picture of these roofs, city-paint.mjs)
let small = null;
export function roofAt(u, v, row, wide = 1) { const P = roofscape(), k = wide > 1.2 ? 4 : 1; if (k === 4 && !small) { const w = NX / 4, h = NY / 4; small = new Float32Array(3 * w * h); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (let c = 0; c < 3; c++) small[3 * ((y >> 2) * w + (x >> 2)) + c] += P.C[3 * (y * NX + x) + c] / 16; } const A = k === 4 ? small : P.C, w = NX / k, x = floor((((u / U) % 1) + 1) % 1 * w) % w, y = row * ROW / k + clamp(floor(v / V * ROW / k), 0, ROW / k - 1), o = 3 * (y * w + x); return [A[o], A[o + 1], A[o + 2]]; }
