// The pictures of set mark (mark.bin): slope in red and green, tone in blue, as the organ's (organ-paint.mjs). Nothing is copied from a photograph.
//   'body'  three parts in one: the wall as it lies when golden (BOX.gold: the same frame as its points then), the clot in the middle's own round
//           frame (BOX.clot), the scar as it lies when white (BOX.scar)
//   'veins' in the golden frame: red the fine vessels along the folds' septa, green the septa themselves, blue the old blood at the inner edge
//   'old'   over the whole cut: the older scars; blue: up to .30 how thick the scar lies there, over that its tone (organ-paint.mjs, scarTone; the scar in 'body' the same)
import { F } from '../../../../tools/forms/models.mjs';
import { jpg, scarTone } from './organ-paint.mjs';
import { scar, outline } from './organ-scar.mjs';
import { LOBE } from './mark-grow.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, TAU } = F, hyp = Math.hypot;
const n1 = noise3(201), n2 = noise3(202), n3 = noise3(203), n4 = noise3(204), b8 = v => Math.max(0, Math.min(255, Math.round(v)));
export const SIZE = [1024, 1360], BOX = { gold: [0, 0, 1024, 880], clot: [0, 888, 464, 464], scar: [472, 888, 552, 464] };

// the older scars: a diary's two lines, read from this month's scar: one to the left through the middle, one back below it. No two are alike: from a
// seventh to a twentieth of the cut's height, whole or crumpled, long or bent, each with its own paleness and its own depth. A young one is creamy and
// sharp; the older, the smaller, the fainter and the more blurred into the tissue. x, y, r in the set's units; kin: which kind (organ-scar.mjs)
const LINES = [[.66, .12, .142, 6, .4], [.36, -.03, .082, 4, 2.0], [.07, .06, .116, 8, 5.4], [-.19, -.07, .058, 9, 0], [-.43, .07, .128, 2, 3.3], [-.68, -.05, .072, 7, .5], [-.86, -.25, .094, 10, 1.1], [-1.02, -.46, .050, 0, 4.2],
  [-.77, -.52, .076, 5, 2.2], [-.55, -.31, .106, 7, 2.75], [-.41, -.55, .050, 1, 1.0], [-.23, -.33, .080, 6, 3.0], [-.05, -.45, .046, 9, 2.0], [.11, -.23, .068, 3, .3], [.33, -.36, .048, 8, 2.4], [.50, -.21, .058, 10, 5.6]];
const PALE = [1, .82, .94, .70, 1.06, .74, .90, .62, .84, .66, .78, .72, .50, .66, .48, .56], SUNK = [.05, .30, .12, .02, .22, .50, .30, .10, .62, .35, .20, .70, .15, .55, .30, .45];
// (phase: when the light comes by, as it goes from mark to mark at one speed)
const FROM = [.61 * 1.7, -.15 * 1.7], WAY = (() => { const L = [0]; LINES.forEach(([x, y], i) => { const [u, v] = i ? LINES[i - 1] : FROM; L.push(L[i] + hyp(x - u, y - v)); }); return L.slice(1).map(v => v / L[L.length - 1]); })();
export const OLD = LINES.map(([x, y, r, kin, turn], i) => { const age = i / (LINES.length - 1); return { x, y, r, kin, turn, phase: .02 + .96 * WAY[i], age, pale: PALE[i], sunk: SUNK[i], blur: .02 + .13 * age * age + (kin === 9 ? .05 : 0) }; });
export const OBOX = { x: -1.76, y: 1.02, w: 3.44, h: 2.0, px: [2064, 1200] };

// the net's points of the body laid into a picture: at every pixel the place in the wall
function lay(g, s, W, H, win) {
  const { V, IDX, BD } = g, P = V.p[s], L = 6, out = new Float32Array(W * H * L).fill(NaN), X = v => (P[3 * v] - win[0]) / win[2] * W - .5, Y = v => (win[1] - P[3 * v + 1]) / win[3] * H - .5;
  const val = v => { const b = BD[v], R = b.t >= 0 ? 1 + b.t : b.rho; return [R * Math.cos(b.a), R * Math.sin(b.a), b.info[s][0] * (b.t >= 0 ? 1 : -1), b.info[s][1], b.clot, b.lob]; };
  for (let q = 0; q < IDX.body.length; q += 3) { const t = [IDX.body[q], IDX.body[q + 1], IDX.body[q + 2]], x = t.map(X), y = t.map(Y), D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (Math.abs(D) < 1e-9) continue; const f = t.map(val);
    for (let j = Math.max(0, Math.ceil(Math.min(...y) - .01)); j <= Math.min(H - 1, Math.max(...y) + .01); j++) for (let i = Math.max(0, Math.ceil(Math.min(...x) - .01)); i <= Math.min(W - 1, Math.max(...x) + .01); i++) { const b = ((i - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (j - y[0])) / D, c = ((x[1] - x[0]) * (j - y[0]) - (i - x[0]) * (y[1] - y[0])) / D, a = 1 - b - c; if (a < -.01 || b < -.01 || c < -.01) continue; for (let k = 0; k < L; k++) out[(j * W + i) * L + k] = a * f[0][k] + b * f[1][k] + c * f[2][k]; } }
  // a little past its edge too: the nearest place carried out
  for (let n = 0; n < 24; n++) { const old = out.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * L; if (!Number.isNaN(old[k])) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= W || v >= H) continue; const o = (v * W + u) * L; if (!Number.isNaN(old[o])) { for (let q = 0; q < L; q++) out[k + q] = old[o + q]; break; } } } }
  return { W, H, L, at: (i, j) => { const k = (j * W + i) * L; return Number.isNaN(out[k]) ? null : out.subarray(k, k + L); } };
}
const window3 = (g, s, w, h, pad) => { const P = g.V.p[s]; let a = 9, b = -9, c = 9, d = -9; for (const [v] of g.body) { a = Math.min(a, P[3 * v]); b = Math.max(b, P[3 * v]); c = Math.min(c, P[3 * v + 1]); d = Math.max(d, P[3 * v + 1]); } const k = Math.max((b - a) / w, (d - c) / h) * (1 + pad), W = k * w, H = k * h; return [(a + b) / 2 - W / 2, (c + d) / 2 + H / 2, W, H].map(v => +v.toFixed(5)); };
const LEN = TAU * .80 * 1.16;   // (the golden wall's length round, units)
// the septa between the lobes: [angle, how far in from the outside (0..1), how strong]; the main ones at the lobes' ends, finer ones between
const SEPTA = (() => { const r = rng(71), S = LOBE.map(a => [a, .62 + .30 * r(), 1, r()]); LOBE.forEach((a, i) => { const b = LOBE[(i + 1) % LOBE.length], w = (b - a + TAU) % TAU; for (let k = 1, m = Math.round(w / .22); k < m; k++) if (r() < .7) S.push([a + w * (k + .8 * (r() - .5)) / m, .15 + .5 * r() * r(), .18 + .32 * r(), r()]); }); return S; })();
const septum = (a, t, x, y) => { let best = 0, vein = 0, side = 0; for (const [b, len, k, e] of SEPTA) { let d = Math.abs(((a - b - .030 * n2(5 * t, 9 * e, 2) - .012 * n2(16 * t, 9 * e, 7) + 3 * Math.PI) % TAU) - Math.PI) * .80; if (d > .10) continue; d *= 1.16; const u = 1 - t, g = k * smooth(len + .05, len - .16, u), w = mix(.0075, .003, clamp(u / len)) * (.6 + .5 * k); best = Math.max(best, g * Math.exp(-((d / w) ** 2))); side = Math.max(side, g * Math.exp(-((d / .030) ** 2))); vein = Math.max(vein, smooth(len + .22, len - .05, u) * (.35 + .65 * k) * smooth(1.5, .5, d / (w * .55))); } return [best, side, vein]; };
const put = (px, W, at, box, k) => { const [x0, y0, w, h] = box; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const A = at.H, q = (u, v) => A[Math.max(0, Math.min(h - 1, v)) * w + Math.max(0, Math.min(w - 1, u))], o = 3 * ((j + y0) * W + i + x0); px[o] = b8(127.5 + 127.5 * k * 2 * (q(i + 1, j) - q(i - 1, j))); px[o + 1] = b8(127.5 - 127.5 * k * 2 * (q(i, j + 1) - q(i, j - 1))); px[o + 2] = b8(255 * clamp(at.T[j * w + i])); } };

export const WIN = {}, VEIN = [1024, 880];
// fine vessels: they come in from outside, more of them where two lobes meet, wind inwards between the rays of cells, branch and thin out. Drawn in the wall's own frame, laid where it lies when golden
function vessels(g, W, H, win) {
  const r = rng(404), T = new Float32Array(W * H), k = W / win[2], X = (a, t) => { const p = g.at(2, ((a / TAU % 1) + 1) % 1 * 192, 11 + 5 * t); return [(p[0] - win[0]) * k - .5, (win[1] - p[1]) * k - .5]; };
  const dot1 = (x, y, w, v) => { const R = Math.ceil(w + 1.2); for (let j = Math.floor(y) - R; j <= y + R + 1; j++) for (let i = Math.floor(x) - R; i <= x + R + 1; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const q = v * clamp(w + .55 - hyp(i - x, j - y)); if (q > T[j * W + i]) T[j * W + i] = q; } };
  const run = (a, t, da, w, v, len, deep) => { let l = 0, o = X(a, t), turn = 0; const ph = 9 * r(); while (l < len && t > .06 && t <= 1.0001) { const h = .006; turn = clamp(turn + .5 * (r() - .5), -.9, .9); const s = .55 * n1(l * 14, ph, 2) + .30 * n2(l * 45, ph, 5); a += (da + s + .35 * turn) * h * .75; t -= h * 4.2 * (1 - .35 * Math.abs(da)); l += h; const p = X(a, t), m = Math.max(1, Math.ceil(hyp(p[0] - o[0], p[1] - o[1]) / .5)), f = 1 - l / len; for (let q = 0; q < m; q++) dot1(mix(o[0], p[0], q / m), mix(o[1], p[1], q / m), w * (.35 + .65 * f), v * (.45 + .55 * f) * (.7 + .3 * n3(l * 40, ph, 1))); o = p; if (deep < 3 && r() < .085) run(a, t, da + (r() < .5 ? -1 : 1) * (.5 + .9 * r()), w * .68, v * .85, (len - l) * (.4 + .5 * r()), deep + 1); } };
  for (const b of LOBE) run(b + .02 * (r() - .5), 1, .3 * (r() - .5), 1.5, 1, .16 + .07 * r(), 0);
  for (let n = 0; n < 104; n++) { const e = r(); run(r() * TAU, 1, .8 * (r() - .5), .7 + 1.0 * e * e, .65 + .35 * e, .05 + .15 * r() * r() + .05 * e, 1); }
  // the wreath outside: a few winding stems out of the ovary's middle, which run along the wall and send the small ones in
  const wreath = (a, h, side, w, len, v, deep) => { let l = 0, o = X(a, 1 + h); const ph = 20 * r(); while (l < len && h > .04 && h < 2.4) { const s = .9 * n1(l * 9, ph, 1) + .5 * n2(l * 28, ph, 4), in_ = clamp(1.6 * (h - .22 - .18 * n3(l * 3, ph, 2)), -.9, .95), st = .006; a += side * Math.sqrt(1 - .8 * in_ * in_) * st * 1.5 / (1 + .35 * h) + s * st * .3; h -= (in_ + .8 * s) * st * 5.5; l += st; const p = X(a, 1 + Math.max(.03, h)), m = Math.max(1, Math.ceil(hyp(p[0] - o[0], p[1] - o[1]) / .5)), f = 1 - l / len; for (let q = 0; q < m; q++) dot1(mix(o[0], p[0], q / m), mix(o[1], p[1], q / m), w * (.4 + .6 * f), v * (.55 + .45 * Math.sqrt(f)) * smooth(0, .05, l)); o = p; if (deep < 2 && r() < .075) wreath(a, h, side * (r() < .7 ? 1 : -1), w * .62, (len - l) * (.4 + .5 * r()), v * .85, deep + 1); if (r() < .05) run(a, 1, .6 * (r() - .5), w * .5, v * .9, .05 + .10 * r(), 1); } };
  for (const [a, h, side, w, len] of [[2.2, 2.2, -1, 2.3, 1.1], [2.55, 2.1, 1, 2.6, 1.2], [3.25, 2.3, 1, 2.2, 1.0], [3.7, 2.0, 1, 1.9, 1.1], [1.5, 1.7, -1, 1.7, .9], [4.6, 1.6, 1, 1.6, .8], [2.9, 1.2, -1, 1.4, .8]]) wreath(a, h, side, w, len, .95, 0);
  // and along the inner edge, small ones that wind with it
  for (let n = 0; n < 46; n++) { let a = r() * TAU, t = .03 + .10 * r(); const ph = 9 * r(), len = .10 + .25 * r(); let o = X(a, t); for (let l = 0; l < len; l += .01) { a += .01; t = clamp(t + .012 * n1(l * 30, ph, 3), .01, .2); const p = X(a, t), m = Math.max(1, Math.ceil(hyp(p[0] - o[0], p[1] - o[1]) / .5)); for (let q = 0; q < m; q++) dot1(mix(o[0], p[0], q / m), mix(o[1], p[1], q / m), .5, .5 * Math.sin(Math.PI * l / len)); o = p; } }
  return T;
}
export const NEW = 3, HIGH = .13, FIT = 1.04;   // (this month's scar: whose folds; how deep the folds lie, of the scar's radius; how much of its outline's room it leaves to the tissue that runs into it)
export function paintBody(g) {
  const px = Buffer.alloc(3 * SIZE[0] * SIZE[1], 128), white = rng(3);
  // golden: soft rays of cells across the wall, velvet; the septa, sunk; the pale lining and the jelly in the middle
  { const [, , W, H] = BOX.gold; WIN.gold = window3(g, 2, W, H, .03); WIN.veins = window3(g, 2, ...VEIN, .34); const M = lay(g, 2, W, H, WIN.gold), Hh = new Float32Array(W * H), T = new Float32Array(W * H).fill(.5), [VW, VH] = VEIN, vp = Buffer.alloc(3 * VW * VH), acc = new Float32Array(3 * VW * VH), cnt = new Uint8Array(VW * VH), VT = vessels(g, VW, VH, WIN.veins);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const m = M.at(i, j); if (!m) continue; const k = j * W + i, R = hyp(m[0], m[1]), a = (Math.atan2(m[1], m[0]) + TAU) % TAU, x = WIN.gold[0] + i / W * WIN.gold[2], y = WIN.gold[1] - j / H * WIN.gold[3], di = m[2], f = white() - .5; let h, c, sp = [0, 0, 0], bl = 0;
      const low = fbm(n1, 3 * x, 3 * y, 1, 3), wall = smooth(-.004, .004, di), lin0 = Math.exp(-((di / .020) ** 2));
      if (R > .99) { const t = clamp(R - 1), A = a * LEN / TAU + .012 * n4(7 * x, 7 * y, 3); sp = septum(a, t, x, y);
        const ray = n3(26 * Math.cos(a) + 3 * n1(4 * x, 4 * y, 2), 26 * Math.sin(a), 2.2 * t) + .7 * n4(58 * Math.cos(a), 58 * Math.sin(a) + 1.5 * n1(9 * x, 9 * y, 5), 3.5 * t), clump = fbm(n2, 19 * x, 19 * y, 4, 3), pulp = fbm(n1, 46 * x, 46 * y, 11, 2), mot = fbm(n4, 4.6 * x, 4.6 * y, 13, 3) + .5 * fbm(n3, 11 * x, 11 * y, 6, 2);
        h = 1.5 * ray + 2.4 * clump + 1.6 * pulp + 3.2 * low - 3.2 * sp[0] - 1.6 * sp[1] + .55 * f; c = .52 + .060 * ray + .075 * clump + .070 * pulp + .21 * mot + .10 * low - .20 * sp[0] - .05 * sp[1] + .05 * f + .05 * smooth(.3, .8, t) - .06 * smooth(.09, .0, di); }
      else { h = 0; c = .5; }
      if (wall < 1 || R <= .99) { const w = fbm(n3, 12 * x, 12 * y, 7, 4), web = Math.abs(fbm(n4, 15 * x, 15 * y, 1, 3)); const h2 = 3 * w + 1.6 * smooth(.10, 0, web) + .3 * f, c2 = .56 + .15 * w + .12 * smooth(.07, 0, web); h = mix(h2, h, wall); c = mix(c2, c, wall); }
      bl = lin0 * smooth(.28, .55, fbm(n1, 7 * x + 3, 7 * y, 9, 3)) * smooth(.0, .3, n2(3 * x, 3 * y, 4) + .25);
      Hh[k] = h; T[k] = c; const q0 = Math.floor((WIN.veins[1] - y) / WIN.veins[3] * VH) * VW + Math.floor((x - WIN.veins[0]) / WIN.veins[2] * VW), q = 3 * q0; cnt[q0]++; acc[q + 1] += Math.min(1, sp[0] + .3 * sp[1]); acc[q + 2] += bl; }
    for (let i = 0; i < cnt.length; i++) { vp[3 * i] = b8(255 * clamp(VT[i])); for (let q = 1; q < 3; q++) vp[3 * i + q] = b8(255 * clamp(acc[3 * i + q] / (cnt[i] || 1))); } put(px, SIZE[0], { H: Hh, T }, BOX.gold, .055); g.veins = jpg({ w: VW, h: VH, px: vp }, 82); }
  // the clot: dark jelly, lumped and cracked, a felt of fibrin on it
  { const [, , W, H] = BOX.clot, Hh = new Float32Array(W * H), T = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = (i + .5) / W * 2 - 1, v = 1 - (j + .5) / H * 2, w = fbm(n1, 2.6 * u, 2.6 * v, 3, 5), z = fbm(n2, 7 * u + 2 * w, 7 * v, 5, 4), cr = Math.abs(fbm(n3, 3.1 * u + .8 * z, 3.1 * v, 1, 3)), f1 = Math.abs(fbm(n4, 6 * u + 1.1 * w, 6 * v + 1.3 * z, 2, 3)), f2 = Math.abs(fbm(n1, 9 * u - 1.2 * z, 9 * v + w, 8, 2)), web = Math.max(smooth(.030, .004, f1), .7 * smooth(.028, .004, f2)) * smooth(-.15, .25, n2(2.2 * u, 2.2 * v, 6)); const k = j * W + i; Hh[k] = 9 * w + 5 * z - 5 * smooth(.05, 0, cr) + 2.4 * web + .3 * (white() - .5); T[k] = .40 + .24 * w + .20 * z - .16 * smooth(.05, 0, cr) + .34 * web; } put(px, SIZE[0], { H: Hh, T }, BOX.clot, .040); }
  // the scar: the folds every scar of the ovary has (organ-scar.mjs), laid into the outline the sum left it
  { const [, , W, H] = BOX.scar; WIN.scar = window3(g, 4, W, H, .05); const Hh = new Float32Array(W * H), T = new Float32Array(W * H), ppu = W / WIN.scar[2], { mid, edge } = g.scar;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, x = WIN.scar[0] + (i + .5) / ppu - mid[0], y = WIN.scar[1] - (j + .5) / ppu - mid[1], a = Math.atan2(y, x), l = hyp(x, y) / edge(a), e = outline(NEW, a), o = scar(NEW, FIT * l * e * Math.cos(a), FIT * l * e * Math.sin(a)); Hh[k] = HIGH * .20 * ppu * (o[0] + .10 * o[4] * o[3]); T[k] = scarTone(o); } put(px, SIZE[0], { H: Hh, T }, BOX.scar, .125); }
  return jpg({ w: SIZE[0], h: SIZE[1], px }, 84);
}
// the older scars: the same folds, each in its own outline, paleness and depth; the older, the softer their edge
export function paintOld() {
  const [W, H] = OBOX.px, px = Buffer.alloc(3 * W * H), Hh = new Float32Array(W * H), T = new Float32Array(W * H), ppu = W / OBOX.w;
  const soft = (A, n, s) => { const R = Math.ceil(2.6 * s), k = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-.5 * ((i - R) / s) ** 2)), z = k.reduce((a, b) => a + b, 0), pass = (B, d, e) => { const C = new Float32Array(n * n); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { let q = 0; for (let i = -R; i <= R; i++) q += k[i + R] * B[v * e + Math.max(0, Math.min(n - 1, u + i)) * d]; C[v * e + u * d] = q / z; } return C; }; return pass(pass(A, 1, n), n, 1); };
  for (const o of OLD) { const c = Math.cos(o.turn), s = Math.sin(o.turn), R = Math.ceil(o.r * 1.35 * ppu), n = 2 * R + 1, cx = Math.round((o.x - OBOX.x) * ppu), cy = Math.round((OBOX.y - o.y) * ppu); let t = new Float32Array(n * n), h = new Float32Array(n * n), e = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i - R) / ppu / o.r, Y = (R - j) / ppu / o.r, S = scar(o.kin, X * c + Y * s, -X * s + Y * c), k = j * n + i; e[k] = clamp(S[3]); if (S[3] <= 0) continue; t[k] = clamp((scarTone(S) / Math.max(.001, clamp(S[3])) - .30) / .70 * o.pale + .10 * (o.pale - 1)); h[k] = S[0] * (1 - .30 * o.age) + .10 * S[4] * S[3] - (.03 + .22 * o.sunk) * smooth(0, 1, S[3]); }
    // (thickness and tone apart, so that a soft edge thins out and does not darken)
    const q = o.blur * o.r * ppu; if (q > .5) { const m = e.map(v => (v > 0 ? 1 : 0)), mb = soft(m, n, q), tb = soft(t, n, q * .7), md = soft(m, n, q * .7); e = soft(e, n, q); h = soft(h, n, q); t = tb.map((v, i) => v / Math.max(.02, md[i])); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx + i - R, y = cy + j - R, k = j * n + i; if (x < 0 || y < 0 || x >= W || y >= H || e[k] < .004) continue; const g = y * W + x, v = e[k] * (.30 + .70 * clamp(t[k])); if (v > T[g]) T[g] = v; Hh[g] += HIGH * o.r * ppu * h[k]; } }
  const at = (x, y) => Hh[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))], K = .25; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = 3 * (j * W + i); px[k] = b8(127.5 + 127.5 * K * (at(i + 1, j) - at(i - 1, j))); px[k + 1] = b8(127.5 - 127.5 * K * (at(i, j + 1) - at(i, j - 1))); px[k + 2] = b8(255 * T[j * W + i]); }
  return jpg({ w: W, h: H, px }, 86);
}
