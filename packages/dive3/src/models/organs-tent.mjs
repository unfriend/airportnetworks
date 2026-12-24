// The belly's wall from within (organs.tent): the lining of the trunk as a wide low tent, all the way round but for its back, with the
// opening in it. In front the lining over the muscles, with the round ligament's low fold along the midline; from the arch of the ribs
// up the diaphragm: its fibres run up from the ribs, which show through as soft pale bands, over the dome into their white sheet.
// In the body's own frame (P), as the wall is: both move with the body over the liver (PL.body.lift, sets/places.js). Its picture
// (organs.lining, and its slopes) is as wide as a quarter of the way round (LAPS), and as high as the whole way up.
import { FO, toP, section, onSection, lining, ARCH0, WAYS, hat, hpolar, foot, under, SIDES, bearing, COL, D2R, clamp, mix, smooth, bell, noise3, norm, mix3, fbm, mad, lin } from './organs-base.mjs';
import { archH } from './person-body.mjs';
import { rng } from '../../../../tools/forms/math.mjs';

const MID = 0.72, TONE = Object.fromEntries(Object.entries({ sheet: '#d8bcae', belly: '#b8705f', fat: '#dcb67e', cord: '#dcc08e', dia: '#a9503f', deep: '#8a3c30', rib: '#d9bdae', white: '#dcd3cc' }).map(([k, v]) => [k, lin(v)]));
const S = Math.SQRT1_2, LOW = 925, HIGH = 105, FULL = 150, N = WAYS, nz = noise3(611), n2 = noise3(613), n3 = noise3(617);
const toC = p => [S * (p[0] - FO[0] - p[1] + FO[1]), p[2] - FO[2], -S * (p[0] - FO[0] + p[1] - FO[1])];   // P -> about the focus
// how far round (section) a place of the plan is
const round = (px, h) => { const c = section(h), q = clamp((px - 30) / c.W, -1, 1), z = c.D * (1 - Math.abs(q) ** c.n) ** (1 / c.n); let i = Math.round(N * 0.13), m = i, d = 1e9; for (; i <= N * 0.87; i++) { const e = Math.hypot(c.P[i][0] - 30 - q * c.W, c.P[i][1] - c.z - z); if (e < d) { d = e; m = i; } } const g = k => Math.hypot(c.P[k][0] - 30 - q * c.W, c.P[k][1] - c.z - z), l = g(m - 1), r = g(m + 1); return l < r ? mix(c.f[m], c.f[m - 1], d / (d + l + 1e-6)) : mix(c.f[m], c.f[m + 1], d / (d + r + 1e-6)); };
// the way up: mm along it from LOW -> height over the soles and how far the dome has drawn in
// (under 0, over BOWL mm, it draws in to a floor of its own towards the hips, so that nothing is ever open there)
const BOWL = 100, UP = ARCH0 - LOW, up = l => { if (l < 0) { const a = Math.min(1, -l / BOWL) * Math.PI / 2; return { h: LOW - 46 * Math.sin(a), k: Math.max(0.03, Math.cos(a) ** 0.8), a: 0, low: Math.sin(a) }; } if (l <= UP) return { h: LOW + l, k: 1, a: 0 }; const a = Math.min(1, (l - UP) / FULL) * Math.PI / 2; return { h: ARCH0 + HIGH * Math.sin(a), k: Math.max(0.03, Math.cos(a) ** 0.8), a }; }, LONG = UP + FULL;
// where it is redder, paler, and stands in a little: [a side of the midline mm, height over the soles, how far up the dome]
function look(a, h, u) {
  const o = h - archH(a) - 4, side = smooth(20, 60, Math.abs(a)), rib = Math.max(bell(o / 8.5), 0.9 * bell((o - 36) / 8.5), 0.7 * bell((o - 72) / 8.5)) * side * (1 - smooth(0.3, 0.9, u.a)), cord = bell((a - 4) / 4.6) * smooth(1024, 1040, h) * smooth(1190, 1150, h), line = bell(a / 9) * smooth(1185, 1165, h), gap = Math.max(bell((o - 18) / 7), bell((o - 54) / 7)) * side * (1 - smooth(0.3, 0.9, u.a));
  return { rib, cord, line, gap, dia: smooth(-3, 7, o) };
}
const inwards = (a, h, u) => { const q = look(a, h, u); return 2.0 * q.rib + 4.2 * q.cord - 0.8 * q.gap + 0.9 * fbm(nz, a / 34, h / 34, 1, 2); };
// its big tones, a corner at a time (info: [how far round, how far up, 1 on the wall's foot])
function painted(F, m, info) {
  F.paint(m, (p, n, i) => {
    const [f, l, lip = 0] = info[i], u = up(l), c = section(u.h), a = onSection(c, f)[2], q = look(a, u.h, u), t = 0.5 + 0.5 * fbm(nz, p[0] / 45, p[1] / 45, p[2] / 45, 3), fat = smooth(0.05, 0.5, fbm(n2, p[0] / 38, p[1] / 38, p[2] / 38, 2)) * (1 - q.dia);
    // (the big tones are here, a corner at a time; the picture has the fibres and the vessels, about MID)
    const flank = smooth(35, 100, Math.abs(a)), white = smooth(0.62, 0.86, u.a / (Math.PI / 2) + 0.05 * fbm(n2, p[0] / 14, p[1] / 14, p[2] / 14, 2));
    let k = mix3(mix3(TONE.sheet, TONE.belly, clamp(0.25 + 0.75 * flank + 0.5 * (t - 0.5))), TONE.fat, 0.75 * fat * (1 - 0.6 * flank));
    k = mix3(k, TONE.cord, 0.8 * q.cord); k = mix3(k, TONE.sheet, 0.6 * q.line);
    k = mix3(k, mix3(TONE.dia, TONE.deep, clamp(0.35 + 0.8 * (0.5 - t))), q.dia); k = mix3(k, TONE.deep, 0.75 * q.gap); k = mix3(k, TONE.rib, 0.85 * q.rib); k = mix3(k, TONE.white, white);
    return { col: k.map(v => clamp(v / MID)), rough: 0.46, wet: 0.3, ao: 1 - 0.14 * q.gap - 0.1 * lip, part: 0, grain: 0, strength: 0 }; });
  return m;
}
// a place of it, `off` mm further in (under 0: out, into the wall)
const at = (f, l, off = 0) => { const u = up(l), c = section(u.h), [x, z, a] = onSection(c, f), d = inwards(a, u.h, u) + off, mid = c.z - 14 * Math.sin(u.a), P = [30 + (x - 30) * u.k, u.h - 877, mid + (z - c.z) * u.k], n = norm([-(P[0] - 30) / c.W, -Math.sin(u.a) * 1.2, -(P[2] - mid) / c.D]); return toC(mad(P, n, d)); };
export function tent(F) {
  const X = 104, Y = 68, rows = Array.from({ length: Y + 1 }, (_, j) => (j < 6 ? -BOWL * (1 - j / 6) : LONG * (j - 6) / (Y - 6)));
  const g = F.grid(X, Y, (i, j) => at(i / X * 2 - 1, rows[j])), uv = [], info = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { uv.push(i / X, Math.max(0, rows[j]) / LONG); info.push([i / X * 2 - 1, rows[j]]); }
  // (each square is halved the way the ribs run, or their bands have teeth)
  { const tone = info.map(([f, l]) => { const u = up(l), q = look(onSection(section(u.h), f)[2], u.h, u); return q.rib - 0.8 * q.gap + 0.6 * q.dia; }), T = g.idx; for (let k = 0; k < T.length; k += 6) { const v = [...new Set(T.slice(k, k + 6))].sort((a, b) => a - b); if (v.length < 4) continue; const [a, b, c, d] = v, same = (p, q) => Math.abs(tone[p] - tone[q]), odd = T.slice(k, k + 6), way = same(a, d) <= same(b, c), S0 = [a, b, d, a, d, c], S1 = [a, b, c, b, d, c], N = way ? S0 : S1; const first = odd.indexOf(a), turn = odd[(first % 3 + 1) % 3 + 3 * Math.floor(first / 3)]; const flip = turn === c || (turn === d && odd[(first % 3 + 2) % 3 + 3 * Math.floor(first / 3)] === b); for (let e = 0; e < 6; e += 3) { T[k + e] = N[e]; T[k + e + 1] = N[e + (flip ? 2 : 1)]; T[k + e + 2] = N[e + (flip ? 1 : 2)]; } } }
  // the opening: the net is without it, and a collar of its own goes from the wall's foot out over the net's edge, a hair before it
  const far = i => { const q = [g.pos[3 * i], 0, g.pos[3 * i + 2]], [b, r] = hpolar(q); return g.pos[3 * i + 1] > -60 ? r - foot(b) : 99; }, idx = []; for (let f = 0; f < g.idx.length; f += 3) if ([0, 1, 2].every(k => far(g.idx[f + k]) > 7)) idx.push(g.idx[f], g.idx[f + 1], g.idx[f + 2]);
  const pos = [...g.pos], base = pos.length / 3, OUT = [0, 3, 8, 15, 22];
  const most = b => { for (let d = 22; d > 6; d -= 0.5) { const q = toP(hat(b, foot(b) + d)); if (Math.abs(q[0] - 30) < 0.965 * section(q[1] + 877).W) return d / 22; } return 6 / 22; };   // (not over the edge of the flank)
  for (const [j, d0] of OUT.entries()) for (let i = 0; i <= SIDES; i++) { const b = bearing(i / SIDES), d = d0 * most(b), p = hat(b, foot(b) + d), q = toP(p), h = q[1] + 877, a = q[0] - 30, k = smooth(0, 10, d); pos.push(p[0], mix(under(b), lining(p[0], p[2]) - inwards(a, h, { a: 0 }) - 0.5 * smooth(22, 14, d) + 0.25, k), p[2]); const f = round(q[0], h); uv.push(0.5 + 0.5 * f, (h - LOW) / LONG); info.push([f, h - LOW, 1 - k]); }
  for (let j = 0; j + 1 < OUT.length; j++) for (let i = 0; i < SIDES; i++) { const a = base + j * (SIDES + 1) + i, c = a + 1, d = a + SIDES + 1; idx.push(a, c, d + 1, a, d + 1, d); }
  let m = F.mesh(pos, idx);
  // (it is seen from within: in front that is from under it)
  { const v = [0, 0, 0]; let s = 0; for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i); s += (v[0] - p[0]) * n[0] + (-40 - p[1]) * n[1] + (v[2] - p[2]) * n[2]; } if (s < 0) m = F.flipped(m); }
  { // (the collar may lie the other way round than the net)
    const T = m.idx; for (let f = 0; f < T.length; f += 3) if (T[f] >= base) { const [a, b, c] = [T[f], T[f + 1], T[f + 2]].map(i => F.at(m.pos, i)), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (y > 0) { const q = T[f + 1]; T[f + 1] = T[f + 2]; T[f + 2] = q; } } F.normals(m);
    // its border wears the net's own slope, so the light runs over it
    for (let i = base; i < F.count(m); i++) { const p = F.at(m.pos, i), e = 3, hy = (x, z) => lining(x, z), n = norm([(hy(p[0] + e, p[2]) - hy(p[0] - e, p[2])) / (2 * e), -1, (hy(p[0], p[2] + e) - hy(p[0], p[2] - e)) / (2 * e)]); F.put(m.nrm, i, n); } }
  m.uv = Float32Array.from(uv);
  return painted(F, m, info);
}
// In your own room there is no tent to stand in: it is cut open towards you, and what is left is its far half behind the liver (organs.open), ending in the wall's own cut edge with a strip of
// skin outside it (organs.edge, with the picture of the opening's cut face, whose length it has). D: how far the body has moved when it lies there, mm
export function opened(F, D) {
  const N0 = 200, IN = [0, 2, 5, 9, 14, 21, 30, 41, 54, 70, 90, 115, 145], T = 21, c0 = section(1085), half = c0.half, s0 = -0.42 * half, l0 = 1085 - LOW, place = (s, l, off) => at(clamp(s / half, -1, 1), clamp(l, -BOWL, LONG), off).map((v, k) => v + D[k]);
  const soft = v => 0.5 * (v + Math.sqrt(v * v + 60)), over = q => q[1] - (28 - 0.12 * q[2] - 36 * smooth(28, 96, q[0]) - 1.5 * soft(q[2] + 6)), cols = [];
  for (let i = 0; i <= N0; i++) { const a = mix(-52, 196, i / N0) * D2R, d = [Math.cos(a), Math.sin(a)], g = r => over(place(s0 + d[0] * r, l0 + d[1] * r, 0)); let r = 8; while (r < 330 && g(r) > 0) r += 3; let lo = r - 3, hi = r; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } cols.push([s0 + d[0] * hi, l0 + d[1] * hi, d]); }
  const back = q => q.map((v, k) => v - D[k]), info = [], uv = [], inner = F.grid(N0, IN.length - 1, (i, j) => { const [s, l, d] = cols[i], S1 = s + d[0] * IN[j], L1 = l + d[1] * IN[j]; return back(place(S1, L1, 0)); });
  for (let j = 0; j < IN.length; j++) for (let i = 0; i <= N0; i++) { const [s, l, d] = cols[i], f = clamp((s + d[0] * IN[j]) / half, -1, 1), h = clamp(l + d[1] * IN[j], 0, LONG); info.push([f, h]); uv.push(0.5 + 0.5 * f, h / LONG); }
  const L = [0]; for (let i = 1; i <= N0; i++) { const p = place(cols[i][0], cols[i][1], 0), q = place(cols[i - 1][0], cols[i - 1][1], 0); L.push(L[i - 1] + Math.hypot(...p.map((v, k) => v - q[k]))); }
  const V = [[0.995, 0, 0], [0.90, 0.10, 0], [0.76, 0.24, 0], [0.62, 0.38, 0], [0.48, 0.52, 0], [0.36, 0.64, 0], [0.20, 0.80, 0], [0.09, 0.92, 0], [0.03, 0.985, 0], [0.004, 1, 1.5], [0.004, 1, 6], [0.004, 1, 14], [0.004, 1, 26], [0.004, 1, 42]];
  const edge = F.grid(N0, V.length - 1, (i, j) => { const [s, l, d] = cols[i], [, t, r] = V[j]; return back(place(s + d[0] * r, l + d[1] * r, -T * t - 0.02)); }), eu = []; for (const [v] of V) for (let i = 0; i <= N0; i++) eu.push(L[i] / L[N0], v);
  const facing = (m, to) => { let s = 0; for (let i = 0; i < F.count(m); i++) s += to(F.at(m.pos, i), F.at(m.nrm, i), i); return s < 0 ? F.flipped(m) : m; }, mid = back(place(s0, l0, 40)), a = facing(inner, (p, n) => n.reduce((q, v, k) => q + v * (mid[k] - p[k]), 0)), b = facing(edge, (p, n, i) => (i < 6 * (N0 + 1) ? n[1] : 0));
  a.uv = Float32Array.from(uv); painted(F, a, info); b.uv = Float32Array.from(eu); F.paint(b, (p, n, i) => { const o = V[Math.floor(i / (N0 + 1))], t = 1 + 0.08 * fbm(nz, p[0] / 24, p[1] / 24, p[2] / 24, 2); return { col: (o[2] ? [1.02, 1.06, 0.98] : [0.92, 0.92, 0.92]).map(v => clamp(v * t)), rough: o[2] ? 0.55 : 0.46, wet: 0.2, ao: 1, part: 0, grain: 0, strength: 0 }; });
  return { inner: a, edge: b };
}
// The lining's picture, W x H, the same again at its two sides: below the arch a thin shining skin over pale muscle and thin fat; over it the diaphragm's
// long fibres, and at the top the white sheet they go into; over all of it fine vessels, forking. Alpha: how wet. Its slopes, half as fine, blue the hollows
export function lined(F, W = 448, H = 896) {
  const mmX = 140 / W, mmY = LONG / H, hgt = new Float32Array(W * H), hol = new Float32Array(W * H), ink = new Float32Array(W * H), col = new Uint8Array(4 * W * H), r = rng(4177), R = 140 / (2 * Math.PI);
  const wrapped = (n, x, y, s, t, z) => n(Math.cos(x / R) * R / s, Math.sin(x / R) * R / s, y / t + z), arch = v => smooth((ARCH0 - 75 - LOW) / LONG, (ARCH0 - 30 - LOW) / LONG, v), white = v => smooth(0.865, 0.935, v);
  const twig = (x, y, a, w, n) => { for (let k = 0; k < n; k++) { a += 0.62 * (r() - 0.5); const l = 2.4 + 2.2 * r(), X = x + l * Math.cos(a), Y = y + l * Math.sin(a), hw = w * (1 - 0.35 * k / n); line(x, y, X, Y, hw); x = X; y = Y; if (w > 0.16 && r() < 0.36) twig(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + 0.6 * r()), hw * 0.62, Math.ceil(n * 0.62)); } if (w > 0.2) { twig(x, y, a + 0.45, w * 0.55, Math.ceil(n * 0.55)); twig(x, y, a - 0.5, w * 0.55, Math.ceil(n * 0.55)); } };
  const line = (x, y, X, Y, w) => { const e = w + 0.35, u = X - x, v = Y - y, i0 = Math.floor((Math.min(x, X) - e) / mmX), i1 = Math.ceil((Math.max(x, X) + e) / mmX), j0 = Math.max(0, Math.floor((Math.min(y, Y) - e) / mmY)), j1 = Math.min(H - 1, Math.ceil((Math.max(y, Y) + e) / mmY)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = (i + 0.5) * mmX - x, b = (j + 0.5) * mmY - y, t = clamp((a * u + b * v) / (u * u + v * v)), d = Math.hypot(a - u * t, b - v * t), k = j * W + ((i % W) + W) % W; ink[k] = Math.max(ink[k], smooth(w + 0.28, w - 0.2, d) * clamp(0.35 + 0.9 * w)); } };
  for (let k = 0; k < 17; k++) twig(140 * ((k * 0.618) % 1), LONG * (0.04 + 0.80 * ((k * 0.381 + 0.13) % 1)), 2 * Math.PI * r(), 0.42 + 0.34 * r(), 9 + Math.floor(5 * r()));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x + 0.5) * mmX, Y = (y + 0.5) * mmY, v = (y + 0.5) / H, k = y * W + x, d = arch(v + 0.02 * wrapped(nz, X, Y, 30, 30, 5)), w = white(v + 0.045 * wrapped(n2, X, Y, 5, 90, 2)), slow = 0.5 + 0.5 * wrapped(nz, X, Y, 26, 26, 1), wisp = 0.5 + 0.5 * wrapped(n3, X, Y, 9, 9, 3);
    // the fibres: long, thin, in bundles; in front they run across, and only just show
    const b1 = wrapped(n2, X + 2.4 * wrapped(nz, X, Y, 14, 34, 8), Y, 4.6, 70, 4), b2 = wrapped(n3, X, Y, 1.7, 30, 6), across = wrapped(n2, X, Y + 2 * wrapped(nz, X, Y, 20, 20, 9), 34, 2.4, 12), fib = 0.62 * b1 + 0.38 * b2;
    const f = fib * mix(0.30, 1, d) * (1 - 0.35 * w) + 0.16 * across * (1 - d), g = clamp(1 + 0.42 * f + 0.10 * (slow - 0.5) + 0.12 * (wisp - 0.5) * (1 - d), 0.5, 1.38), ik = ink[k] * (1 - 0.5 * w), pale = smooth(0.15, 0.7, f);
    // (between the bundles it is redder, along their backs paler)
    const c = [g, g * mix(1, 1.10, pale), g * mix(1, 1.13, pale)].map((v, e) => MID * v * mix(1, [0.80, 0.34, 0.32][e], 0.7 * ik));
    hgt[k] = 0.30 * fib * mix(0.35, 1, d) + 0.10 * across * (1 - d) + 0.22 * ik + 0.12 * wrapped(n3, X, Y, 3.2, 3.2, 14); hol[k] = clamp(1 - 0.26 * smooth(0.05, -0.5, fib) * d);
    for (let e = 0; e < 3; e++) col[4 * k + e] = Math.round(255 * clamp(F.toSrgb(clamp(c[e])))); col[4 * k + 3] = Math.round(255 * clamp(0.40 + 0.08 * (wisp - 0.5) - 0.06 * ik));
  }
  const nrm = new Uint8Array(4 * W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, u = (hgt[y * W + (x + 1) % W] - hgt[y * W + (x + W - 1) % W]) / (2 * mmX), v = (hgt[Math.min(H - 1, y + 1) * W + x] - hgt[Math.max(0, y - 1) * W + x]) / (2 * mmY); nrm[4 * k] = Math.round(127.5 + 127.5 * clamp(u / 1.6, -1, 1)); nrm[4 * k + 1] = Math.round(127.5 + 127.5 * clamp(v / 1.6, -1, 1)); nrm[4 * k + 2] = Math.round(255 * hol[k]); nrm[4 * k + 3] = 255; }
  const w = W / 2, h = H / 2, half = new Uint8Array(4 * w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let e = 0; e < 4; e++) { const i = 4 * (2 * y * W + 2 * x) + e; half[4 * (y * w + x) + e] = Math.round((nrm[i] + nrm[i + 4] + nrm[i + 4 * W] + nrm[i + 4 * W + 4]) / 4); }
  return { 'organs.lining': { col: { w: W, h: H, data: col, alpha: true } }, 'organs.linings': { nrm: { w, h, data: half } } };
}
