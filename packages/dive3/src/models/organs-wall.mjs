// The window in the belly's wall (organs.window): skin, two storeys of fat with a thin sheet between, the white sheath, muscle, the
// arch of rib cartilage held in it, the diaphragm, deep fat, the glassy lining on the liver. Every layer is a strip of its own
// round the opening: a cliff stepping back from bearing 290 through north and east to 155, a low cut in the flank towards the
// seat and the page's camera; between the two the same strip leans over from one into the other.
import { FO, D2R, U, at, wrap, skinAt, rim, layers, liverFront, lowPlane, flank, COL, toStory, clamp, mix, smooth, bell, noise3, mad, norm, add, mul, sub, cross } from './organs-base.mjs';
import { mix3, rng } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { quilt } from './organs-quilt.mjs';

export const PART = { skin: 0, fat: 1, sheet: 2, sheath: 3, muscle: 4, arch: 5, dia: 6, deep: 7, lining: 8, vessel: 9, bone: 10 };
const n1 = noise3(11), n2 = noise3(29), n3 = noise3(47), wob = (b, k, s) => n1(Math.sin(b * D2R) * k + s, Math.cos(b * D2R) * k, s * 1.7);
// how much of the wall stands: 1 from 291 through 0 to 152, 0 from 176 to 268
export const stand = b => { b = wrap(b); return b < 160 ? 1 - smooth(150, 176, b) : b < 220 ? 1 - smooth(150, 176, b) : smooth(268, 291, b); };
const over = v => { const s = (v % 360 + 540) % 360 - 180; return s; };   // -180..180 about north

// ---- a place on each strip --------------------------------------------------------------------------------------------------------
// where the low cut meets the under side of a layer (k: its name in layers()), mm from the axis
const meets = (() => { const M = new Map(); return (b, k) => { const key = Math.round(b * 4) + k; let v = M.get(key); if (v !== undefined) return v; let lo = 26, hi = 62; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if ((k === 'top' ? skinAt(b, m) : layers(b, m)[k]) > lowPlane(m)) lo = m; else hi = m; } v = (lo + hi) / 2; M.set(key, v); return v; }; })();
const low = (b, k) => { const a = Math.floor(b * 4) / 4, t = (b - a) * 4; return mix(meets(a, k), meets(a + 0.25, k), t); };
const soft = (b, k, amp, s) => amp * n2(Math.cos(b * D2R) * k + s, Math.sin(b * D2R) * k - s, s);
const near = (b, c, w) => bell(over(b - c) / w);   // (a hollow about a bearing: there the muscle's cushions would come through the sheath)
// strips: [r, z] at eight or so stations, standing and low; smooth between them
const L = (b, r) => layers(b, r);
const STRIP = {
  skin(b) { const R = rim('skin', b), z = r => skinAt(b, r); return [
    [[R + 1.7, z(R + 1.7) - 0.45], [R + 0.7, z(R + 0.7) + 0.02], [R - 0.1, z(R) + 0.16], [R - 0.8, z(R) - 0.15], [R - 1.15, z(R) - 0.95], [R - 0.95, z(R) - 1.75], [R - 0.2, z(R) - 2.15], [R + 2.2, z(R + 2) - 2.2]],
    (() => { const p = low(b, 'skin'), h = r => lowPlane(r); return [[R + 1.7, z(R + 1.7) - 0.45], [R + 0.7, z(R + 0.7) + 0.02], [R, z(R) + 0.1], [mix(R, p, 0.35), h(R) + 0.1], [mix(R, p, 0.75), h(p) + 0.12], [p - 0.15, h(p) - 0.1], [p, h(p) - 0.7], [p + 1.4, h(p) - 2]]; })()]; },
  fat(b) { const R = rim('skin', b), F = rim('fat', b) + soft(b, 2.2, 1.1, 3), t = r => L(b, r).skin, f = r => L(b, r).sheet; return [
    [[R + 1.6, t(R + 1.6) - 0.3], [R - 0.6, t(R - 0.6) - 0.9], [mix(R, F, 0.55), t(mix(R, F, 0.55)) - 1.2], [F + 2.2, t(F + 2) - 1.5], [F + 0.7, t(F) - 2.8], [F + 0.3, mix(t(F), f(F), 0.6)], [F + 0.9, f(F) + 0.5], [F + 2.6, f(F) + 0.1]],
    (() => { const p = low(b, 'skin'), q = low(b, 'sheet'), h = r => lowPlane(r); return [0, 0.03, 0.2, 0.4, 0.6, 0.8, 0.97, 1].map((x, i) => { const r = mix(p + 0.4, q - 0.3, x); return [r, h(r) - (i === 0 || i === 7 ? 1.2 : 0.35)]; }); })()]; },
  sheet(b) { const F = rim('fat', b) + soft(b, 2.2, 1.1, 3), e = 0.35 * wob(b, 5, 2), z = r => L(b, r).upper; return [
    [[F + 3, z(F) + 0.1], [F + 0.4, z(F) + 0.08], [F - 0.9 + e, z(F) - 0.05 + e * 0.5], [F - 1.15 + e, z(F) - 0.3 + e * 0.5], [F - 0.9 + e, z(F) - 0.55 + e * 0.5], [F + 3, z(F) - 0.6]],
    (() => { const q = low(b, 'upper'), s = low(b, 'sheet'), h = r => lowPlane(r) + 0.22, m = (q + s) / 2 + 0.2 * e; return [[m + 0.5, h(m) - 1.4], [m + 0.42, h(m) - 0.15], [m + 0.2, h(m)], [m - 0.2, h(m)], [m - 0.42, h(m) - 0.15], [m - 0.5, h(m) - 1.4]]; })()]; },
  fat2(b) { const F = rim('fat', b) + soft(b, 2.2, 1.1, 3) - 2.4 + soft(b, 3, 1.0, 8), t = r => L(b, r).sheet, f = r => L(b, r).lower; return [
    [[F + 3, t(F) - 0.1], [F + 0.9, t(F) - 0.35], [F + 0.2, mix(t(F), f(F), 0.35)], [F - 0.1, mix(t(F), f(F), 0.65)], [F + 0.3, f(F) + 0.4], [F + 2.6, f(F) + 0.1]],
    (() => { const p = low(b, 'sheet'), q = low(b, 'lower'), h = r => lowPlane(r); return [0, 0.04, 0.35, 0.65, 0.96, 1].map((x, i) => { const r = mix(p + 0.3, q - 0.3, x); return [r, h(r) - (i === 0 || i === 5 ? 1.2 : 0.35)]; }); })()]; },
  sheath(b) { const F = rim('fat', b) - 2, M = rim('muscle', b) + 1.3 * archOn(b), t = r => L(b, r).lower, f = r => L(b, r).sheath, e = 0.3 * wob(b, 4, 6); return [
    [[F + 2.4, t(F + 2.4) - 0.3], [F - 1.2, t(F - 1.2) + 0.05], [mix(F, M, 0.4), t(mix(F, M, 0.4))], [M + 2.5, t(M + 2.5) + 0.05 + e], [M + 0.5, t(M) - 0.02 + e], [M - 0.25 + e, t(M) - 0.3 + e], [M + 0.1 + e, f(M) - 0.1 + e], [M + 1.8, f(M) - 0.3]],
    (() => { const p = low(b, 'lower'), q = low(b, 'sheath'), h = r => lowPlane(r) + 0.12; return [[p + 0.5, h(p) - 1.4], [p + 0.3, h(p) - 0.25], [p, h(p)], [mix(p, q, 0.35), h(p)], [mix(p, q, 0.7), h(q)], [q - 0.1, h(q)], [q - 0.3, h(q) - 0.25], [q - 0.4, h(q) - 1.4]]; })()]; },
  muscle(b) { const M = rim('muscle', b), t = r => L(b, r).sheath, f = r => L(b, r).muscle, m = x => mix(t(M), f(M), x), a = 0.9 * archOn(b), w = stand(b), k = 5 * w * (1 - w) + 0.35 * near(b, 130, 40); return [
    [[M + 2.8, t(M + 2) - 0.45 - k], [M + 1.1 + 0.4 * a, t(M) - 0.75 - k], [M + 0.5 + 0.85 * a, m(0.28)], [M + 0.2 + a, m(0.5)], [M + 0.5 + a, m(0.78)], [M + 1.2 + 0.6 * a, f(M) + 0.6], [M + 3 + 0.4 * a, f(M) + 0.2]],
    (() => { const p = low(b, 'sheath'), h = lowPlane, i = rim('lining', b), z = L(b, i + 1); return [[p + 0.4, h(p) - 1.2 - k], [p - 0.6, h(p) - 0.55 - k], [Math.max(p - 2.6, i + 2.6), h(i + 2.6) - 0.5], [i + 1.7, h(i) - 1.4], [i + 1.0, h(i) - 3], [i + 1.2, z.muscle + 0.5], [i + 2.6, z.muscle]]; })()]; },
  deep(b) { const M = rim('muscle', b), R = rim('lining', b) + 2.6 + soft(b, 3, 0.8, 5), r1 = mix(M, R, 0.5), z0 = L(b, M).muscle, lz = r => L(b, r).liver; return [
    [[M + 4.5, z0 + 0.1], [M + 1.6, z0 - 0.35], [r1, mix(z0, lz(R) + 3.1, 0.55) + 0.8], [R + 0.8, lz(R) + 3.0], [R, lz(R) + 1.9], [R + 0.6, lz(R) + 0.9], [R + 2, lz(R + 2) + 0.7]],
    (() => { const i = rim('lining', b), z = L(b, i + 1); return [[i + 2.8, z.muscle + 0.4], [i + 1.3, z.muscle + 0.1], [i + 0.7, z.muscle - 0.7], [i + 0.6, mix(z.muscle, z.liver, 0.45)], [i + 0.9, z.liver + 1.3], [i + 1.6, z.liver + 0.7], [i + 2.6, z.liver + 0.5]]; })()]; },
  lining(b) { const R = rim('lining', b) + soft(b, 3.4, 0.7, 9), lz = r => L(b, r).liver; const s = [[R + 6, lz(R + 6) + 0.6], [R + 3, lz(R + 3) + 0.55], [R + 1.4, lz(R + 1.4) + 0.6], [R + 0.3, lz(R) + 0.85 + 0.35 * wob(b, 6, 3)], [R - 0.15, lz(R) + 0.75], [R - 0.1, lz(R) + 0.35], [R + 0.8, lz(R + 0.8) + 0.02]]; return [s, s]; },
};
const lerp = (T, x) => { const n = T.length - 1, u = clamp(x) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i, p = k => T[clamp(k, 0, n)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map(k => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))); };
const memo = new Map(), strip = (k, b) => { const q = Math.round(wrap(b) * 40), key = k + ':' + q; let v = memo.get(key); if (!v) { const [s, l] = STRIP[k](q / 40), w = stand(q / 40); v = s.map((p, i) => [mix(l[i][0], p[0], w), mix(l[i][1], p[1], w)]); memo.set(key, v); } return v; };
export const on = (k, b, x) => { const [r, z] = lerp(strip(k, b), x); return at(b, r, z); };
export const outOf = (k, b, x) => { const p = on(k, b, x), up = [0, 0, 1], i = sub(at(b, 0, 0), at(b, 1, 0)); return norm(add(mul(i, 0.7), mul(up, 0.7))); };

// ---- the pieces ----------------------------------------------------------------------------------------------------------------------
const band = (F, k, { rows, sides, bump, from = 0, to = 360, x = [0, 1] }) => {
  const full = to - from >= 360, B = Array.isArray(sides) ? sides : Array.from({ length: full ? sides : sides + 1 }, (_, i) => from + (to - from) * i / sides), X = Array.isArray(rows) ? rows : Array.from({ length: rows + 1 }, (_, i) => i / rows);
  const m = F.grid(full ? B.length : B.length - 1, X.length - 1, (i, j) => { const b = B[i % B.length], v = mix(x[0], x[1], X[j]); let p = on(k, b, v); if (bump) p = mad(p, outOf(k, b, v), bump(b, v)); return p; }, { wrap: full, want: (p, n, j) => { const c = at(0, 0, 0); return -(n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1])) * 0.7 + n[2] * 20; } });
  m.bv = Array.from({ length: F.count(m) }, (_, i) => { const p = F.at(m.pos, i); return polarB(p); }); return m;
};
const polarB = p => { const dx = p[0] - FO[0], dy = p[1] - FO[1]; return wrap(Math.atan2(dx - dy, dx + dy) / D2R); };
const vary = (c, a, k) => mul(c, 1 + a * k);

export function wall(F, o = {}) {
  const fine = o.fine || 1, P = {};
  // the skin: a rolled lip, its outermost line paler, its cut face pink
  { const m = band(F, 'skin', { rows: [0, 0.1, 0.2, 0.29, 0.36, 0.43, 0.5, 0.57, 0.66, 0.76, 0.88, 1], sides: Math.round(150 * fine), bump: (b, v) => 0.10 * n1(b * 0.35, v * 6, 4) * smooth(0.3, 0.5, v) });
    F.paint(m, (p, n, i) => { const b = m.bv[i], w = stand(b), top = skinAt(b, Math.hypot(p[0] - FO[0], p[1] - FO[1])) - p[2], d = smooth(0.35, 0.9, top) * w + (1 - w) * smooth(rim('skin', b) - 0.05, rim('skin', b) - 0.5, Math.hypot(p[0] - FO[0], p[1] - FO[1])), k = 0.5 + 0.5 * n3(p[0] / 4, p[1] / 4, p[2] / 4); return { col: mix3(mix3(COL.skin, COL.lip, bell((d - 0.35) / 0.3) * 0.8), COL.derm, smooth(0.5, 1, d) * (0.75 + 0.25 * k)), rough: mix(0.5, 0.42, d), wet: mix(0.13, 0.4, d), part: PART.skin, grain: 0, strength: mix(0.45, 0.3, d) }; }); P.skin = m; }
  const C = 2 * Math.PI * 54, fatPaint = (a, b, deep) => (c, k, p) => { const t = 0.5 + 0.5 * n2(p[0] / 11, p[1] / 11, p[2] / 11), col = mix3(mix3(a, b, clamp(0.55 * c.r + 0.45 * t)), COL.fatPale, 0.35 * smooth(0.6, 1, k) * c.r2); return { col: mix3(COL.thread, vary(col, 0.13, c.r2 * 2 - 1), smooth(0.0, 0.62, k)), rough: mix(0.42, 0.3, k) + 0.06 * c.r, wet: 0.55, ao: mix(deep, 1, smooth(0, 0.7, k)), part: PART.fat, grain: 5, strength: 0.3 }; };
  P.fat = quilt({ Q: C, V: 15.5, d: 6.6 / Math.sqrt(fine), at: (q, v) => on('fat', q / C * 360, v / 15.5), out: (q, v) => outOf('fat', q / C * 360, v / 15.5), high: c => 1.4 * (0.6 + 0.7 * c.r) * mix(0.62, 1, stand(c.q / C * 360)), step: 1.9 / fine, rings: [[0.87, 0.56], [0.58, 0.93]], seed: 5, even: 1, jitter: 0.34, paint: fatPaint(COL.fat, COL.fatDeep, 0.68) });
  { const m = band(F, 'sheet', { rows: 7, sides: Math.round(130 * fine) }); F.paint(m, p => ({ col: COL.sheet, rough: 0.34, wet: 0.6, part: PART.sheet, grain: 6, strength: 0.3 })); P.sheet = m; }
  P.fat2 = quilt({ Q: C, V: 7.6, d: 7.0 / Math.sqrt(fine), at: (q, v) => on('fat2', q / C * 360, v / 7.6), out: (q, v) => outOf('fat2', q / C * 360, v / 7.6), high: c => 1.0 * (0.6 + 0.7 * c.r) * mix(0.62, 1, stand(c.q / C * 360)), step: 2.0 / fine, rings: [[0.87, 0.56], [0.55, 0.93]], seed: 17, even: 1, jitter: 0.4, paint: fatPaint(COL.fatDeep, vary(COL.fatDeep, -0.18, 1), 0.55) });
  { const m = band(F, 'sheath', { rows: [0, 0.12, 0.2, 0.3, 0.4, 0.5, 0.58, 0.66, 0.72, 0.8, 0.88, 1], sides: Math.round(150 * fine), bump: (b, v) => 0.12 * n1(b * 0.5, v * 2, 9) });
    F.paint(m, (p, n, i) => { const t = 0.5 + 0.5 * n1(p[0] / 1.6, p[1] / 9, 3), s = 0.5 + 0.5 * n2(p[0] / 13, p[1] / 13, 5); return { col: mix3(COL.sheath, COL.sheathRed, 0.42 + 0.42 * smooth(0.3, 0.8, s) + 0.34 * (t - 0.5)), rough: 0.3 + 0.06 * t, wet: 0.7, part: PART.sheath, grain: 5, strength: 0.3 }; }); P.sheath = m; }
  // muscle: bundles that run from head to feet. Laid out in a measure that hardly moves where the face runs along them, so there
  // they lie as long strands, and where it runs across they show their cut ends
  { const R0 = 45, rate = b => Math.max(0.055, Math.abs(Math.cos((b + 45) * D2R)) ** 1.3), K = 720, W = [0]; for (let i = 0; i < K; i++) W.push(W[i] + rate((i + 0.5) / K * 360) * R0 * D2R * 360 / K);
    const Q = W[K], back = q => { q = ((q % Q) + Q) % Q; let lo = 0, hi = K; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (W[m] <= q) lo = m; else hi = m; } return (lo + (q - W[lo]) / (W[hi] - W[lo])) / K * 360; }, V = 13.5;
    P.muscle = quilt({ Q, V, d: 3.5 / Math.sqrt(fine), at: (q, v) => on('muscle', back(q), v / V), out: (q, v) => outOf('muscle', back(q), v / V), high: c => 0.8 * (0.7 + 0.5 * c.r) * smooth(-0.02, 0.17, c.v / V) * smooth(1.03, 0.86, c.v / V), step: 2.0 / fine, rings: [[0.74, 0.8]], seed: 23, jitter: 0.2,
      paint: (c, k, p) => { const t = 0.5 + 0.5 * n3(p[0] / 1.4, p[1] / 14, p[2] / 1.4), s = c.r; return { col: mix3(COL.perim, mix3(mix3(COL.muscleDeep, COL.muscle, 0.3 + 0.7 * s), COL.muscleLight, 0.4 * t * c.r2 + 0.2 * k), smooth(-0.3, 0.5, k)), rough: 0.36 + 0.06 * t, wet: 0.6, ao: mix(0.62, 1, smooth(0, 0.8, k)), part: PART.muscle, grain: 5, strength: 0.35 }; } }); }
  P.arch = arch(F, fine);
  // the diaphragm: a sheet of muscle coming out from under the arch, fibres running down to the liver, its cut edge paler
  { const m = band(F, 'deep', { rows: 11, sides: Math.round(170 * fine), bump: (b, v) => 0.16 * Math.sin(b * D2R * 44 + 3 * n1(b * 0.12, v * 2, 7)) * bell((v - 0.35) / 0.3) * smooth(0.02, 0.16, v) - 0.7 * deepOn(b) });
    F.paint(m, (p, n, i) => { const b = m.bv[i], r = Math.hypot(p[0] - FO[0], p[1] - FO[1]), v = clamp((rim('muscle', b) + 1 - r) / Math.max(4, rim('muscle', b) - rim('lining', b) - 2)), t = 0.5 + 0.5 * Math.sin(b * D2R * 44 + 3 * n1(b * 0.12, v * 2, 7)), e = smooth(0.82, 1.0, v); return { col: mix3(mix3(COL.dia, COL.muscleDeep, 0.5 * (1 - t)), COL.diaPale, 0.8 * e + 0.12 * t), rough: 0.32, wet: 0.75, part: PART.dia, grain: 5, strength: 0.25 }; }); P.dia = m; }
  // deep fat on it, where no arch is: small lobules, thinning out under the muscle at both ends
  { const from = 38, to = 296, span = to - from, Cd = 42 * D2R * span, V = 17; P.deep = quilt({ Q: Cd, V, wrap: false, d: 4.1 / Math.sqrt(fine), at: (q, v) => { const b = from + q / Cd * span, x = mix(0.02, 0.9, v / V); return mad(on('deep', b, x), outOf('deep', b, x), 0.15); }, out: (q, v) => outOf('deep', from + q / Cd * span, 0.5), high: c => 0.95 * (0.7 + 0.5 * c.r) * mix(0.45, 1, smooth(0.1, 0.9, deepOn(from + c.q / Cd * span))), skip: (q, v) => deepOn(from + q / Cd * span) < Math.min(0.85, 0.30 + 0.12 * n1(q / 4.2, v / 4.2, 2)), step: 1.5 / fine, rings: [[0.78, 0.75]], seed: 31, jitter: 0.3, paint: (c, k, p) => { const q = fatPaint(COL.fatPale, COL.fat, 0.62)(c, k, p); q.part = PART.deep; q.col = mix3(q.col, COL.diaPale, 0.18); return q; } }); }
  // the lining: a glassy skin on the liver, its edge curled up
  { const m = band(F, 'lining', { rows: [0, 0.2, 0.36, 0.46, 0.54, 0.62, 0.7, 0.78, 0.88, 1], sides: Math.round(150 * fine) }); F.paint(m, (p, n, i) => { const b = m.bv[i], r = Math.hypot(p[0] - FO[0], p[1] - FO[1]), e = bell((r - rim('lining', b) - 0.3) / 1.3); return { col: mix3(mix3(COL.lining, COL.dia, 0.55), COL.lining, 0.25 + 0.75 * e), rough: 0.16, wet: 1, part: PART.lining, grain: 6, strength: 0.1 }; }); P.lining = m; }
  P.vessels = vessels(F, fine);
  return P;
}
export const archOn = b => { const o = over(b); return smooth(-86, -74, o) * (1 - smooth(18, 40, o)); };
// where deep fat lies: from 45 through east and south to 288
export const deepOn = b => { b = wrap(b); return smooth(38, 66, b) * (1 - smooth(262, 294, b)); };

// ---- the arch of cartilage ----------------------------------------------------------------------------------------------------------
export const ARCH0 = -67;   // (bearing 293: the cut rib)
export const archR = b => { const o = over(b); return PL.body.arch(wrap(Math.max(o, -70))) - 2.7 + (o < -70 ? 0.3 * (-70 - o) * 0.3 : 0) + 15 * smooth(6, 44, o) ** 1.2; };
export const archZ = b => { const o = over(b), r = Math.min(archR(b), 56), l = layers(b, r); return mix(l.sheath - 5.4, l.sheath - 7.5, smooth(-10, 40, o)) - 1.2 * smooth(-50, -80, o); };
function arch(F, fine) {
  const N = 46, path = Array.from({ length: N + 1 }, (_, i) => { const b = mix(ARCH0, 50, i / N); return at(b, archR(b), archZ(b)); }), c = F.curve(path), n = noise3(61);
  const swell = u => 1 + 0.13 * bell((u - 0.34) / 0.055) + 0.10 * bell((u - 0.62) / 0.06);
  const m = F.sweep(c, { sides: Math.round(18 * fine), rows: Math.round(58 * fine), up: [0, 0, 1], taper: [0, 6], section: (u, a) => { const w = (1 + 0.06 * n(u * 9, Math.cos(a), Math.sin(a))) * (1 - 0.5 * smooth(0.55, 0.95, u)); return [4.1 * swell(u) * w * Math.cos(a) * (1 - 0.10 * Math.cos(2 * a)), 7.5 * swell(u) * w * Math.sin(a)]; } });
  const J = [0.34, 0.62]; F.paint(m, (p, q, i) => { const u = m.uv[2 * i + 1], s = 0.5 + 0.5 * n(p[0] / 7, p[1] / 7, p[2] / 7), bone = 1 - smooth(0.05, 0.085, u + 0.012 * s), j = Math.max(...J.map(x => bell((u - x) / 0.012))); return { col: mix3(mix3(COL.pearl, COL.pearlWarm, 0.25 + 0.5 * s * s + 0.4 * j), COL.bone, bone), rough: mix(0.27, 0.5, bone), wet: mix(0.75, 0.35, bone), part: bone > 0.5 ? PART.bone : PART.arch, grain: bone > 0.5 ? 2 : 6, strength: bone > 0.5 ? 0.3 : 0.18 }; });
  delete m.uv;
  // the cut end of the rib: a thin hard shell, inside it a red sponge
  const T = norm(sub(c.at(0), c.at(1.2))), ring = []; for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * Math.PI; ring.push(a); }
  const f = F.frames(c, { up: [0, 0, 1] })(0), pt = (a, s, h) => mad(add(mad(f.p, f.a, 4.1 * s * Math.cos(a) * (1 - 0.10 * Math.cos(2 * a))), mul(f.b, 7.5 * s * Math.sin(a))), T, h), rows = [[1, 0], [0.985, 0.12], [0.80, 0.14], [0.78, -0.35], [0.5, -0.25], [0, -0.3]];
  const e = F.loft({ rows: rows.length - 1, sides: ring, at: (t, a, j) => { const [s, h] = rows[j]; return [...pt(a, s, h + (j > 2 && j < 5 ? 0.18 * n(a * 3, s * 7, 2) : 0)), j > 2 ? 0.75 : 1, j > 2 ? 1 : 0]; } }), N0 = [0, 0, 0]; for (let i = 0; i < F.count(e); i++) for (let k = 0; k < 3; k++) N0[k] += e.nrm[3 * i + k]; const cap = N0[0] * T[0] + N0[1] * T[1] + N0[2] * T[2] < 0 ? F.flipped(e) : e;
  F.paint(cap, (p, q, i) => { const g = cap.pig[i], s = 0.5 + 0.5 * n(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9); return { col: g > 0.5 ? mix3(COL.sponge, COL.bone, 0.28 + 0.4 * s) : COL.bone, rough: g > 0.5 ? 0.45 : 0.4, wet: 0.45, part: PART.bone, grain: 0, strength: g > 0.5 ? 0.8 : 0.1 }; }); delete cap.uv;
  return F.merge([m, cap]);
}
// two pairs of small cut vessels in the deep fat: an artery, round and thick walled, a vein beside it, wider and slack
function vessels(F, fine) {
  const out = []; for (const [b, x, turn] of [[92, 0.42, 0.3], [128, 0.36, -0.5]]) for (const [k, col, wide, s] of [[-1.3, '#b5302c', 1.0, 1], [1.5, '#5c4a78', 1.35, 0.72]]) {
    const p = on('deep', b + k * 1.7, x), N = outOf('deep', b, x), a = mad(p, N, -1.2), c = mad(p, N, 1.75), T = norm(cross(N, [0, 0, 1])), W = cross(N, T), wall0 = 0.62;
    const R = [[1, 0], [1, 0.8], [0.99, 1], [0.86, 1.05], [wall0, 1.02], [wall0 * 0.96, 0.8], [wall0 * 0.9, 0.1]];
    const m = F.loft({ rows: R.length - 1, sides: 10, at: (t, g, j) => { const [r, h] = R[j], q = r * wide * 1.05; return [...add(mix3(a, c, h), add(mul(T, q * Math.cos(g)), mul(W, q * s * Math.sin(g)))), j > 4 ? 0.35 : 1, j]; } });
    const L0 = F.lin(col); F.paint(m, (q, n, i) => { const j = m.pig[i]; return { col: j > 4.4 ? mul(L0, 0.25) : j > 1.5 ? mix3(L0, COL.thread, 0.45) : L0, rough: 0.28, wet: 0.8, part: PART.vessel, grain: 6, strength: 0.1 }; }); delete m.uv; out.push(m);
  } return F.merge(out);
}
// in the story's axes, one unit 0.1 m
export const place = (F, m) => { const o = F.moved(m, toStory); for (const k of ['cut', 'tan', 'uv', 'face', 'map', 'bv', 'ring', 'ends']) delete o[k]; return o; };
export { toStory, U };
