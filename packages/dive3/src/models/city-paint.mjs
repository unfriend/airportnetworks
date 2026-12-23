// The town's ground from above, painted from our own layers and not from a photograph: streets, courts, lawns, water, every roof there is
// (those too that have no body), every tree a rounded head, each lit by the evening's low sun out of the west: roofs that face it warm and
// bright, the slopes turned away and the streets behind the houses blue and dark, long shadows to the east. The aerial photograph only
// says where a place with no word in the plan is green, and gives a breath of its unevenness.
// How the light is kept: a texel's alpha holds how much sun reaches it (at SUNUP over the horizon), its colour what is left when that sun and
// the sky's share of the light (SKY) are taken out again, so that the shader's own light gives the painted one back, and the shade still
// answers the sun as it climbs (cityShade, sets/city.js).
import { lin, clamp, mix, mix3, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { LEAF, ROOF, len, lerp, inside } from './city-kit.mjs';
import { MARKS } from './city-marks.mjs';
import { toWater } from './city-canal.mjs';
import { inPark, RINGROAD, KAI, parkEdge } from './city-place.mjs';
const { hypot, min, max, floor, ceil, round, PI, sin, cos, abs, sqrt } = Math;
export const SUNUP = 17, SKY = [.35, .45, .67];   // (SKY: the share of a level sunny place's light that comes from the sky: EARTH.street, sets/globe.js, about Z 3.5)
const T0 = Math.tan(SUNUP * PI / 180), S0 = [-cos(SUNUP * PI / 180), sin(SUNUP * PI / 180)], N3 = noise3(43);
const WARM = [1.20, .98, .70], COOL = [.62, .80, 1.0], MOST = 2.1, DEEP = .50, HARD = .32;   // (the sun's tint and the sky's; the most a slope takes that faces the sun, against level ground; how dark the whole is painted, and how much harder light and dark than they come out)
const C = Object.fromEntries(Object.entries({ street: '#6d6a68', road: '#7f7a74', wide: '#9c9284', court: '#55524c', grass: '#4f5f35', field: '#6b7046', wood: '#2f3f24', reed: '#39422f', sport: '#5c7040', rail: '#6d6259', ring: '#b7a88f', square: '#a99c86', works: '#77736e' }).map(([k, h]) => [k, lin(h)]));
// S: what everything() gives; [ce, cn, half]: the picture's middle and half its width, metres; k texels a side, up cells a texel
export function paint(S, tree, [ce, cn, half], k, up, PALE) {
  const N = k * up, cell = 2 * half / N, col = new Float32Array(3 * N * N), top = new Float32Array(N * N), sunny = new Float32Array(N * N).fill(1), X = e => (e - ce + half) / cell, Y = n => (half - n + cn) / cell, E = x => ce - half + (x + .5) * cell, M = y => cn + half - (y + .5) * cell;
  const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
  // ---- the ground: what each place is
  const cached = (g, f) => { const m = new Map(); return (e, n) => { const i = floor(e / g), j = floor(n / g), q = (i + 4096) * 8192 + j; let v = m.get(q); if (v === undefined) m.set(q, v = f((i + .5) * g, (j + .5) * g)); return v; }; };
  const seen = cached(12, (e, n) => { const c = [0, 0, 0]; for (const [x, y] of [[0, 0], [6, 6], [-6, 6], [6, -6], [-6, -6]]) S.at(e + x, n + y).forEach((v, i) => { c[i] += v / 5; }); return c; }), wide = cached(96, (e, n) => { let s = 0; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) s += lum(seen(e + 40 * i, n + 40 * j)) / 25; return s; });
  const leafy = cached(12, (e, n) => { const c = seen(e, n); return c[1] > c[0] * 1.03 && c[1] > c[2] * 1.02 ? 1 : 0; }), green = cached(12, (e, n) => (leafy(e, n) && [[-24, 0], [24, 0], [0, 24], [0, -24]].every(([x, y]) => leafy(e + x, n + y) && S.land(e + x, n + y) !== 'B') ? 1 : 0)), dry = cached(12, (e, n) => (toWater(S.land, e, n).d));
  const word = (e, n) => { const l = S.land(e, n); if (l && l !== '\0') return l; return green(e, n) ? 'q' : ''; };   // (q: green, but the plan has no word for it: a garden, a slope; never a street between houses)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const e = E(x), n = M(y), l = word(e, n), D = hypot(e, n), o = 3 * (y * N + x), a = N3(e / 160, n / 160, 3), b = N3(e / 34, n / 34, 7), f = N3(e / 9, n / 9, 11); let c;
    if (D < 1100 && inPark(e, n, -8) || 'pgq'.includes(l || '-')) c = mix3(C.grass, C.field, clamp(.25 + .5 * a + .3 * b)); else if (l === 'f') c = C.wood; else if (l === 'm') c = mix3(C.field, C.grass, clamp(.5 + .7 * a)); else if (l === 'a') c = mix3(C.grass, C.street, clamp(.35 + .5 * b)); else if (l === 's') c = mix3(C.sport, C.grass, clamp(.4 + b)); else if (l === 'r') c = C.rail.map(v => v * (1 + .25 * f)); else if (l === 'B') c = C.court; else if (l === 'w') c = C.reed; else c = D > 2300 ? mix3(C.street, C.works, clamp(.5 + a)) : C.street;
    if (D < 1900 && l !== 'B' && l !== 'w' && !(D < 1100 && inPark(e, n, 0)) && dry(e, n) < (l ? 80 : 60)) c = mix3(C.grass, C.field, clamp(.2 + .4 * b));   // (the open strip along the canal by the park: grass)
    const p = clamp(lum(seen(e, n)) / (wide(e, n) + .004), .5, 1.8) ** (D > 3600 ? .5 : .22), g = p * (1 + .10 * b + .08 * f); for (let i = 0; i < 3; i++) col[o + i] = c[i] * g;
  }
  const lay = (x, y, c, t) => { const o = 3 * (y * N + x); for (let q = 0; q < 3; q++) col[o + q] += (c[q] - col[o + q]) * t; };
  const road = (L, wide, c, t = 1) => { for (let i = 1; i < L.length; i++) { const a = [X(L[i - 1][0]), Y(L[i - 1][1])], b = [X(L[i][0]), Y(L[i][1])], w = wide / 2 / cell, dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1; for (let y = max(0, floor(min(a[1], b[1]) - w - 1)); y <= min(N - 1, max(a[1], b[1]) + w + 1); y++) for (let x = max(0, floor(min(a[0], b[0]) - w - 1)); x <= min(N - 1, max(a[0], b[0]) + w + 1); x++) { const s = clamp(((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / q), d = hypot(x + .5 - a[0] - s * dx, y + .5 - a[1] - s * dy), k = clamp(w - d + .5) * t; if (k > 0) lay(x, y, c, k); } } };
  const wet = L => L.every(q => S.land(...q) === 'w'), r = rng(19);
  for (const R of S.P.roads) if (R.c >= 4 && !wet(R.L)) road(R.L, 11, C.road, .8); for (const R of S.P.roads) if (R.c < 4 && !wet(R.L)) road(R.L, 19, C.wide, .85);
  for (const L of [RINGROAD, KAI]) { road(L, 74, C.grass, .8); road(L, 22, C.ring, 1); }
  for (const m of MARKS) if (m.r < 160 && hypot(...m.at) > 500) { const [x, y] = [X(m.at[0]), Y(m.at[1])], w = (m.r + 26) / cell; for (let j = max(0, floor(y - w)); j <= min(N - 1, y + w); j++) for (let i = max(0, floor(x - w)); i <= min(N - 1, x + w); i++) lay(i, j, C.square, .8 * clamp(w - hypot(i + .5 - x, j + .5 - y) + .5)); }
  // ---- what stands on it: the higher one wins
  for (const B of S.tops) for (let t = 0; t < B.i.length; t += 3) {
    const [a, b, c] = [B.i[t], B.i[t + 1], B.i[t + 2]]; if (B.n[3 * a + 1] < .12 || B.k[4 * a] === LEAF) continue;
    const ax = X(B.p[3 * a]), ay = Y(-B.p[3 * a + 2]), bx = X(B.p[3 * b]), by = Y(-B.p[3 * b + 2]), cx = X(B.p[3 * c]), cy = Y(-B.p[3 * c + 2]), d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(d) < 1e-6) continue; const x0 = max(0, floor(min(ax, bx, cx))), x1 = min(N - 1, floor(max(ax, bx, cx))), y0 = max(0, floor(min(ay, by, cy))), y1 = min(N - 1, floor(max(ay, by, cy))); if (x0 > x1 || y0 > y1) continue;
    const g = clamp((B.n[3 * a] * S0[0] + B.n[3 * a + 1] * S0[1]) / S0[1], 0, 2.7), roof = B.k[4 * a] === ROOF;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = x + .5 - ax, v = y + .5 - ay, s = (u * (cy - ay) - (cx - ax) * v) / d, q = ((bx - ax) * v - u * (by - ay)) / d; if (s < 0 || q < 0 || s + q > 1) continue; const h = B.p[3 * a + 1] + s * (B.p[3 * b + 1] - B.p[3 * a + 1]) + q * (B.p[3 * c + 1] - B.p[3 * a + 1]), o = y * N + x; if (h <= top[o]) continue; top[o] = h; sunny[o] = g; const w = roof ? 1 + .16 * N3(E(x) / 5, M(y) / 5, 2) : 1; for (let i = 0; i < 3; i++) col[3 * o + i] = B.c[3 * a + i] * w; }
  }
  // a crown: rounded, a few lumps, lit as it turns; [e, n] its middle, R its radius, h its height
  const ball = (e, n, R, h, c) => { const x = X(e), y = Y(n), q = R / cell; for (let j = max(0, floor(y - q)); j <= min(N - 1, y + q); j++) for (let i = max(0, floor(x - q)); i <= min(N - 1, x + q); i++) { const u = (i + .5 - x) / q, v = (j + .5 - y) / q, d = u * u + v * v; if (d >= 1) continue; const z = sqrt(1 - d), H = h - R * .8 * (1 - z), o = j * N + i; if (H <= top[o]) continue; top[o] = H; sunny[o] = clamp((-.75 * u * -S0[0] + (.25 + .75 * z) * S0[1]) / S0[1], 0, 2.4); for (let w = 0; w < 3; w++) col[3 * o + w] = c[w] * (.55 + .45 * z); } };
  const LEAFS = ['#4a5b2f', '#55632f', '#3f5230', '#5f6632', '#4d5a34'].map(lin), WOODS = ['#38482a', '#42502c', '#334427', '#4a5230'].map(lin), some = (L, q) => L[floor(q * L.length) % L.length], x0 = ce - half - 20, y0 = cn - half - 20, G = max(9.5, 2.4 * cell);
  for (let j = 0; j * G < 2 * half + 40; j++) for (let i = 0; i * G < 2 * half + 40; i++) {
    const e = x0 + (i + r()) * G, n = y0 + (j + r()) * G, a = r(), b = r(), q = r(), D = hypot(e, n), l = word(e, n); if (l === 'w' || D < 1100 && inPark(e, n, 6) && !inPark(e, n, -110)) continue; const t = 'pgfaq'.includes(l || '-') ? tree(e, n) : 0, park = D < 1100 && inPark(e, n, -110);
    const k = l === 'f' ? .96 : l === 'B' ? .10 : park ? (D > 170 ? .72 : .1) : l === 'p' || l === 'g' ? .22 + .62 * t : l === 'q' ? .16 + .5 * (N3(e / 60, n / 60, 5) > 0) : l === 'a' ? .16 + .4 * t : l === 'm' || l === 's' ? .05 : l === 'r' ? .02 : .02; if (a > k) continue;
    ball(e, n, (l === 'f' ? 6.4 : 4.6) + 2.4 * b, 11 + 7 * q, (l === 'f' ? some(WOODS, b * 7.7 % 1) : some(LEAFS, b * 7.7 % 1)).map(v => v * (.85 + .3 * q)));
  }
  const rowOf = (L, o, step, R, h, p, ok) => { let s = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = len(a, b), v = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (; s < l; s += step) { const q = lerp(a, b, s / l), z = [q[0] + v[0] * o + 1.6 * (r() - .5), q[1] + v[1] * o + 1.6 * (r() - .5)], w = r(), t = r(); if (w < p && ok(...z)) ball(z[0], z[1], R * (.85 + .3 * t), h * (.85 + .3 * w), some(LEAFS, t)); } s -= l; } };
  const free = (e, n) => { const l = S.land(e, n); return l !== 'w' && l !== 'B' && !(hypot(e, n) < 1100 && inPark(e, n, 10)); };
  for (const s of [-1, 1]) for (const o of [17, 27, 36]) rowOf(RINGROAD, s * o, 9, 6.6, 15, o > 30 ? .8 : .98, free); for (const o of [16, 26]) rowOf(KAI, o, 9.5, 6, 14, .95, free); rowOf(KAI, -16, 10, 5.4, 13, .8, free);
  // (the ring road itself lies in the sun all the way round: no shadow reaches it, or nobody could follow it from the air)
  const open = new Uint8Array(N * N); for (const L of [RINGROAD, KAI]) for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = len(a, b); for (let s = 0; s < l; s += cell * .5) for (let o = -9; o <= 9; o += cell * .5) { const q = lerp(a, b, s / l), x = round(X(q[0] - (b[1] - a[1]) / l * o) - .5), y = round(Y(q[1] + (b[0] - a[0]) / l * o) - .5); if (x >= 0 && y >= 0 && x < N && y < N && top[y * N + x] < 1) open[y * N + x] = 1; } }
  for (const R of S.P.roads) if (R.c < 4) for (const s of [-1, 1]) rowOf(R.L, 11.5 * s, 13, 4.4, 12, .34, free);
  // ---- the light: the sun stands due west, so every row of the picture is swept once from west to east, the shadow falling as it goes
  const lit = new Float32Array(N * N), drop = cell * T0; for (let y = 0; y < N; y++) { let s = 0; for (let x = 0; x < N; x++) { const o = y * N + x, h = top[o]; s -= drop; lit[o] = open[o] ? .9 : clamp(1 - (s - h - .5) / 2.2); if (h > s) s = h; } }
  // how much of the sky a place sees: how far it lies under what stands within some 11 m, and within 30
  const blur = R => { const w = max(1, round(R / cell)); let a = Float32Array.from(top), b = new Float32Array(N * N); for (const [d, o] of [[1, N], [N, 1]]) { for (let i = 0; i < N; i++) { let s = 0; const at = j => a[i * o + clamp(j, 0, N - 1) * d]; for (let j = -w; j <= w; j++) s += at(j); for (let j = 0; j < N; j++) { b[i * o + j * d] = s / (2 * w + 1); s += at(j + w + 1) - at(j - w); } } [a, b] = [b, a]; } return a; }, near = blur(11), far = blur(30);
  const BANK = Array.from({ length: 16 }, (_, i) => [(i % 4 - 1.5) * .6, (floor(i / 4) - 1.5) * .6]), A0 = .04386 * (7.14 * (T0 + .75) + 3.70), say = [0, 0, 0, 0], ring = [0, 0, 0, 0, 0, 0, 0];
  const at = (u, v, x, y) => {
    const e = ce + (u - .5) * 2 * half, n = cn + (.5 - v) * 2 * half, D = hypot(e, n), s = half / k; let wetly = 0, deep = 0; for (const [a, b] of BANK) wetly += S.land(e + a * s, n + b * s) === 'w' ? 1 / BANK.length : 0;
    const c = [0, 0, 0]; let L = 0, W = 0; for (let j = 0; j < up; j++) for (let i = 0; i < up; i++) { const o = (y * up + j) * N + x * up + i, h = top[o], ao = clamp(1.04 - .040 * max(0, near[o] - h) - .014 * max(0, far[o] - h), .16, 1), l = lit[o] * min(sunny[o], MOST), q = lit[o] * min(1, sunny[o]); L += q / up / up; for (let w = 0; w < 3; w++) c[w] += col[3 * o + w] * (SKY[w] * ao * COOL[w] + (1 - SKY[w]) * l * WARM[w]) / up / up; } void W;
    const hard = clamp((lum(c) / .060) ** HARD, .35, 2.2); for (let w = 0; w < 3; w++) c[w] *= DEEP * hard / ((SKY[w] + (1 - SKY[w]) * L) * PALE.by[w]);
    if (wetly > 0) { let m = 1; for (const q of [14, 30]) for (let i = 0; i < 6; i++) if (S.land(e + q * cos(i * PI / 3), n + q * sin(i * PI / 3)) !== 'w') m = min(m, q === 14 ? .35 : .7); deep = .08 * (1 - m); if (wetly >= 1) return [...c.map(v => clamp(v)), deep]; }   // (a texel the bank runs through is partly water: its alpha lies between the two, so the water's edge is a line and no stair)
    // the town's rim goes over into the land's own picture
    const wave = D + 700 * N3(e / 900, n / 900, 4) + 160 * N3(e / 170, n / 170, 9), rim = smooth(4100, 5500, wave), z = S.round(e, n); if (D > 3300 && D < 4300) { for (let i = 0; i < 3; i++) { ring[i] += c[i] * PALE.by[i]; ring[3 + i] += z[i]; } ring[6]++; } for (let i = 0; i < 3; i++) c[i] = mix(c[i], z[i] / PALE.by[i], rim); if (D < 3000) { for (let i = 0; i < 3; i++) say[i] += c[i]; say[3]++; }
    const a = max(.15, A0 - .1 * mix(L, .95, rim)); return [...c.map(v => clamp(v)), wetly > 0 ? mix(min(a, .42), deep, wetly) : a];
  };
  at.say = () => `town ${say.slice(0, 3).map(v => (v / say[3]).toFixed(3))}; at 3.3 to 4.3 km ${ring.slice(0, 3).map(v => (v / ring[6]).toFixed(3))} by the land's ${ring.slice(3, 6).map(v => (v / ring[6]).toFixed(3))}`; return at;
}
void inside; void ceil; void parkEdge;
