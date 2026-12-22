// The window in the belly's wall (organs.window): skin, two storeys of fat with a thin sheet between, the white sheath, muscle, the
// arch of rib cartilage bedded in it, the diaphragm, deep fat, the glassy lining on the liver. Every layer is a strip of its own
// round the opening: a cliff stepping back from bearing 290 through north and east to 155, a low cut in the flank towards the
// seat and the page's camera; between the two the same strip leans over from one into the other.
import { FO, D2R, U, at, wrap, skinAt, rim, layers, lowPlane, COL, toStory, clamp, mix, smooth, bell, noise3, mad, norm, add, mul, sub, cross } from './organs-base.mjs';
import { mix3, dot, fbm } from '../../../../tools/forms/math.mjs';
import { quilt } from './organs-quilt.mjs';

export const PART = { skin: 0, fat: 1, sheet: 2, sheath: 3, muscle: 4, arch: 5, dia: 6, deep: 7, lining: 8, vessel: 9, bone: 10 };
const n1 = noise3(11), n2 = noise3(29), n3 = noise3(47), wob = (b, k, s) => n1(Math.sin(b * D2R) * k + s, Math.cos(b * D2R) * k, s * 1.7);
// how much of the wall stands: 1 from 291 through 0 to 152, 0 from 176 to 268
export const stand = b => { b = wrap(b); return b < 220 ? 1 - smooth(150, 176, b) : smooth(268, 291, b); };
const standM = b => { b = wrap(b); return b < 220 ? 1 - smooth(150, 176, b) : smooth(288.2, 291.8, b); };   // (the muscle's: it holds the rib right up to its cut end)
const over = v => (v % 360 + 540) % 360 - 180;   // -180..180 about north

// ---- a place on each strip --------------------------------------------------------------------------------------------------------
// where the low cut meets the under side of a layer (k: its name in layers()), mm from the axis
const meets = (() => { const M = new Map(); return (b, k) => { const key = Math.round(b * 4) + k; let v = M.get(key); if (v !== undefined) return v; let lo = 26, hi = 62; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if ((k === 'top' ? skinAt(b, m) : layers(b, m)[k]) > lowPlane(m)) lo = m; else hi = m; } v = (lo + hi) / 2; M.set(key, v); return v; }; })();
const low = (b, k) => { const a = Math.floor(b * 4) / 4, t = (b - a) * 4; return mix(meets(a, k), meets(a + 0.25, k), t); };
const soft = (b, k, amp, s) => amp * n2(Math.cos(b * D2R) * k + s, Math.sin(b * D2R) * k - s, s);
const near = (b, c, w) => bell(over(b - c) / w);
export const archOn = b => { const o = over(b); return smooth(-79, -77, o) * (1 - smooth(14, 34, o)); };
// the sheath's edge over the muscle: never a wide shelf
const shelf = b => { const F = rim('fat', b), M = rim('muscle', b); return M + clamp(F - 6.2 - M, 3.2, 7) + 0.45 * wob(b, 4, 6); };
// the arch: its middle 7.5 mm behind its near face, which stands 1.5 to 2 mm out of the muscle; it goes under the muscle at its far end
export const ARCH0 = -72.4;   // (bearing 287.6: the cut rib)
const archIn = b => 3.6 * smooth(-46, -66, over(b));   // (its cut end leans into the opening, so that one can look on it)
export const archR = b => { const o = over(b); return rim('muscle', o) + 5.6 + 13 * smooth(6, 48, o) ** 1.25 - archIn(b); };
export const archZ = b => { const o = over(b); return layers(b, rim('muscle', b)).sheath - mix(6.4, 9.0, smooth(-10, 44, o)) - 0.3 * smooth(-48, -68, o); };
// (where the liver's edge falls away below, the muscle does not follow it down)
const sill = new Map(), floorZ = b => { const k = Math.round(b * 4); let v = sill.get(k); if (v === undefined) { v = layers(k / 4, rim('lining', k / 4)).liver + 2.6; sill.set(k, v); } return v; };
const L = (b, r) => { const o = layers(b, r), f = floorZ(b), k = 1.5, h = clamp(0.5 + (o.muscle - f) / (2 * k)); return { ...o, muscle: mix(f, o.muscle, h) + k * h * (1 - h) }; };
// strips: [r, z] at eight or ten stations, standing and low; smooth between them
const STRIP = {
  skin(b) { const R = rim('skin', b), z = r => skinAt(b, r); return [
    [[R + 1.7, z(R + 1.7) - 0.45], [R + 0.7, z(R + 0.7) + 0.02], [R - 0.1, z(R) + 0.16], [R - 0.8, z(R) - 0.15], [R - 1.15, z(R) - 0.95], [R - 0.95, z(R) - 1.75], [R - 0.2, z(R) - 2.15], [R + 2.2, z(R + 2) - 2.2]],
    (() => { const p = low(b, 'skin'), h = r => lowPlane(r); return [[R + 1.7, z(R + 1.7) - 0.45], [R + 0.7, z(R + 0.7) + 0.02], [R, z(R) + 0.1], [mix(R, p, 0.35), h(R) + 0.1], [mix(R, p, 0.75), h(p) + 0.12], [p - 0.15, h(p) - 0.1], [p, h(p) - 0.7], [p + 1.4, h(p) - 2]]; })()]; },
  fat(b) { const R = rim('skin', b), F = rim('fat', b) + soft(b, 2.2, 1.1, 3), t = r => L(b, r).skin, f = r => L(b, r).sheet; return [
    [[R + 1.6, t(R + 1.6) - 0.3], [R - 0.6, t(R - 0.6) - 0.9], [mix(R, F, 0.42), t(mix(R, F, 0.42)) - 1.3], [F + 3.2, t(F + 3) - 1.9], [F + 1.4, t(F) - 3.0], [F + 0.5, mix(t(F), f(F), 0.66)], [F + 0.9, f(F) + 0.6], [F + 2.6, f(F) + 0.1]],
    (() => { const p = low(b, 'skin'), q = low(b, 'sheet'), h = r => lowPlane(r); return [0, 0.03, 0.2, 0.4, 0.6, 0.8, 0.97, 1].map((x, i) => { const r = mix(p + 0.4, q - 0.1, x); return [r, h(r) - (i === 0 || i === 7 ? 1.2 : 0.35)]; }); })()]; },
  sheet(b) { const F = rim('fat', b) + soft(b, 2.2, 1.1, 3), e = 0.35 * wob(b, 5, 2), z = r => L(b, r).upper; return [
    [[F + 3, z(F) + 0.25], [F, z(F) + 0.25], [F - 1.5 + e, z(F) + 0.12 + e * 0.5], [F - 1.85 + e, z(F) - 0.25 + e * 0.5], [F - 1.5 + e, z(F) - 0.62 + e * 0.5], [F + 3, z(F) - 0.7]],
    (() => { const q = low(b, 'upper'), s = low(b, 'sheet'), h = r => lowPlane(r) + 0.75, m = (q + s) / 2 + 0.2 * e; return [[m + 0.55, h(m) - 1.9], [m + 0.45, h(m) - 0.2], [m + 0.2, h(m)], [m - 0.2, h(m)], [m - 0.45, h(m) - 0.2], [m - 0.55, h(m) - 1.9]]; })()]; },
  fat2(b) { const F = rim('fat', b) + soft(b, 2.2, 1.1, 3) - 2.4 + soft(b, 3, 1.0, 8), t = r => L(b, r).sheet, f = r => L(b, r).lower; return [
    [[F + 3, t(F) - 0.1], [F + 0.9, t(F) - 0.35], [F + 0.2, mix(t(F), f(F), 0.35)], [F - 0.1, mix(t(F), f(F), 0.65)], [F + 0.3, f(F) + 0.4], [F + 2.6, f(F) + 0.1]],
    (() => { const p = low(b, 'sheet'), q = low(b, 'lower'), h = r => lowPlane(r); return [0, 0.04, 0.35, 0.65, 0.96, 1].map((x, i) => { const r = mix(p + 0.1, q - 0.2, x); return [r, h(r) - (i === 0 || i === 5 ? 1.2 : 0.35)]; }); })()]; },
  sheath(b) { const F = rim('fat', b) - 1.4, E = shelf(b), t = r => L(b, r).lower, f = r => L(b, r).sheath; return [
    [[F + 2.4, t(F + 2.4) - 0.3], [F - 0.6, t(F - 0.6) + 0.05], [mix(F, E, 0.45), t(mix(F, E, 0.45)) + 0.05], [E + 1.4, t(E + 1.4)], [E + 0.35, t(E) - 0.1], [E, t(E) - 0.45], [E + 0.3, f(E) - 0.15], [E + 2.4, f(E) - 0.5]],
    (() => { const p = low(b, 'lower'), q = low(b, 'sheath') - 0.35, h = r => lowPlane(r) + 0.3; return [[p + 0.5, h(p) - 1.6], [p + 0.35, h(p) - 0.3], [p, h(p)], [mix(p, q, 0.35), h(p)], [mix(p, q, 0.7), h(q)], [q, h(q)], [q - 0.25, h(q) - 0.35], [q - 0.35, h(q) - 1.6]]; })()]; },
  // the muscle's own face: from under the sheath over a ledge and down; where the arch lies, a groove it is bedded in (stations 3 to 7);
  // on the low side three flat sheets, a step down from each to the next
  muscle(b) { const M = rim('muscle', b) + 0.4 * wob(b, 3, 4), E = shelf(b), t = L(b, M).sheath, f = L(b, M).muscle, m = x => mix(t, f, x), a = archOn(b), za = archZ(b), d = archIn(b), g = (r, z, r1, z1) => [mix(r, r1, a), mix(z, z1, a)]; return [
    [[E + 2.2, L(b, E).sheath - 1.0], [E - 0.2, L(b, E).sheath - 0.75], [mix(E, M, 0.7), mix(L(b, E).sheath, t, 0.7) - 1.15], g(M - 0.1, m(0.24), M + 0.05 - d * 0.7, za + 4.6), g(M - 0.4, m(0.38), M + 1.6 - d * 0.8, za + 3.3), g(M - 0.5, m(0.52), M + 4.6 - d, za), g(M - 0.3, m(0.66), M + 1.6 - d * 0.8, za - 3.3), g(M, m(0.79), M - 0.1 - d * 0.5, za - 4.5), [M + 0.6, Math.min(f + 0.7, mix(1e3, za - 5.8, a > 0.5 ? 1 : 0))], [M + 3, f]],
    (() => { const p = low(b, 'sheath') - 0.2, i = rim('lining', b), z = L(b, i + 1), w = (p - i - 1.5) / 3, h = lowPlane(p) - 0.45 - 2.4 * near(b, 281, 8); return [[p + 0.6, h - 1.4], [p, h - 0.1], [p - w + 0.25, h - 0.45], [p - w - 0.1, h - 2.3], [p - 2 * w + 0.25, h - 2.7], [p - 2 * w - 0.1, h - 4.6], [p - 3 * w + 0.2, h - 5.1], [i + 1.0, Math.max(h - 6.6, z.muscle + 1)], [i + 1.2, z.muscle + 0.4], [i + 2.6, z.muscle]]; })()]; },
  // the diaphragm (and, past the arch, what the deep fat lies on): out from under the muscle, down to the lining
  deep(b) { const M = rim('muscle', b), R = rim('lining', b) + 2.3 + soft(b, 3, 0.5, 5), f = Math.min(L(b, M).muscle, archOn(b) > 0.02 ? mix(1e3, archZ(b) - 5.4, 1) : 1e3), lz = r => L(b, r).liver; return [
    [[M + 5, f + 0.6], [M + 1.2, f + 0.25], [mix(M, R, 0.35), mix(f, lz(R) + 3.2, 0.42) + 0.5], [mix(M, R, 0.72), mix(f, lz(R) + 3.0, 0.8) + 0.35], [R + 0.55, lz(R) + 2.75], [R, lz(R) + 1.7], [R + 0.5, lz(R) + 0.8], [R + 2, lz(R + 2) + 0.6]],
    (() => { const i = rim('lining', b), z = L(b, i + 1), w = z.muscle - z.liver; return [[i + 2.8, z.muscle + 0.6], [i + 1.6, z.muscle + 0.5], [i + 0.95, z.muscle], [i + 0.7, z.liver + 0.75 * w], [i + 0.6, z.liver + 0.5 * w], [i + 0.75, z.liver + 0.3 * w], [i + 1.2, z.liver + 0.5], [i + 2.6, z.liver + 0.4]]; })()]; },
  lining(b) { const R = rim('lining', b), e = 0.25 * wob(b, 5, 3), lz = r => L(b, r).liver; const s = [[R + 5.5, lz(R + 5.5) + 0.5], [R + 3, lz(R + 3) + 0.42], [R + 1.2, lz(R + 1.2) + 0.4], [R + 0.35, lz(R + 0.35) + 0.6 + e], [R - 0.1, lz(R) + 0.62 + e], [R - 0.2, lz(R) + 0.25], [R + 0.5, lz(R + 0.5) - 0.05]]; return [s, s]; },
};
const lerp = (T, x) => { const n = T.length - 1, u = clamp(x) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i, p = k => T[clamp(k, 0, n)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map(k => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))); };
const memo = new Map(), strip = (k, b) => { const q = Math.round(wrap(b) * 40), key = k + ':' + q; let v = memo.get(key); if (!v) { const [s, l] = STRIP[k](q / 40), w = (k === 'muscle' || k === 'deep' ? standM : stand)(q / 40); v = s.map((p, i) => [mix(l[i][0], p[0], w), mix(l[i][1], p[1], w)]); memo.set(key, v); } return v; };
export const on = (k, b, x) => { const [r, z] = lerp(strip(k, b), x); return at(b, r, z); };
// (square to the strip, to the side one sees it from)
const square = (k, b, x) => { const e = 0.012, p = on(k, b, Math.max(0, x - e)), q = on(k, b, Math.min(1, x + e)), s = on(k, b - 0.4, x), t = on(k, b + 0.4, x), n = norm(cross(sub(t, s), sub(q, p))), i = sub(at(b, 0, 0), at(b, 1, 0)); return dot(n, add(i, [0, 0, 0.8])) < 0 ? mul(n, -1) : n; };
export const outOf = square;

// ---- the pieces ----------------------------------------------------------------------------------------------------------------------
const want = (p, n) => { const c = at(0, 0, 0); return -(n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1])) * 0.7 + n[2] * 20; };
// a strip as a net of rows: rows a list of v or a count; bump(b, v) mm out of it; bearings a list or a count over [from, to]
const band = (F, k, { rows, sides, bump, from = 0, to = 360 }) => {
  const full = to - from >= 360, B = Array.isArray(sides) ? sides : Array.from({ length: full ? sides : sides + 1 }, (_, i) => from + (to - from) * i / sides), X = Array.isArray(rows) ? rows : Array.from({ length: rows + 1 }, (_, i) => i / rows);
  const m = F.grid(full ? B.length : B.length - 1, X.length - 1, (i, j) => { const b = B[i % B.length], v = X[j]; let p = on(k, b, v); if (bump) p = mad(p, square(k, b, v), bump(b, v)); return p; }, { wrap: full, want });
  return m;
};
const net = (F, k, nu, nv, f) => F.grid(nu, nv, (i, j) => { const [b, v, h] = f(i, j); return mad(on(k, b, v), square(k, b, v), h); }, { want });   // (a net whose own lines are bent: f(i, j) -> [bearing, v, how far out])
const polarB = p => { const dx = p[0] - FO[0], dy = p[1] - FO[1]; return wrap(Math.atan2(dx - dy, dx + dy) / D2R); }, away = p => Math.hypot(p[0] - FO[0], p[1] - FO[1]);
const vary = (c, a, k) => mul(c, 1 + a * k);
// round packed ends: 1 in a bundle's middle, 0 on the thread between; r: its own chance
const hash = (i, j, s) => { const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const packed = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, r = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const u = i + p + 0.5 + 0.7 * (hash(i + p, j + q, s) - 0.5) - x, v = j + q + 0.5 + 0.7 * (hash(i + p, j + q, s + 3) - 0.5) - y, d = u * u + v * v; if (d < a) { b = a; a = d; r = hash(i + p, j + q, s + 5); } else if (d < b) b = d; } return [clamp((Math.sqrt(b) - Math.sqrt(a)) * 1.7), r]; };

const meat = (p, k, r, o = {}) => { const t = 0.5 + 0.5 * n3(p[0] / 1.3, p[1] / 15, p[2] / 1.3), w = 0.5 + 0.5 * n1(p[0] / 13, p[1] / 13, p[2] / 13); return { col: mix3(COL.perim, mix3(mix3(COL.muscleDeep, COL.muscle, 0.55 + 0.45 * r), COL.muscleLight, 0.30 * t * w + 0.42 * smooth(0.5, 1, k)), smooth(-0.15, 0.42, k)), rough: 0.27 + 0.05 * t, wet: 0.62, ao: mix(0.72, 1, smooth(0, 0.6, k)), part: PART.muscle, grain: 5, strength: 0.15, ...o }; };

export function wall(F, o = {}) {
  const fine = o.fine || 1, P = {};
  // the skin: a rolled lip, its outermost line paler, its cut face pink
  { const m = band(F, 'skin', { rows: [0, 0.1, 0.2, 0.29, 0.36, 0.43, 0.5, 0.57, 0.66, 0.76, 0.88, 1], sides: Math.round(200 * fine), bump: (b, v) => 0.10 * n1(b * 0.35, v * 6, 4) * smooth(0.3, 0.5, v) });
    F.paint(m, p => { const b = polarB(p), w = stand(b), top = skinAt(b, away(p)) - p[2], d = smooth(0.35, 0.9, top) * w + (1 - w) * smooth(rim('skin', b) - 0.05, rim('skin', b) - 0.5, away(p)), k = 0.5 + 0.5 * n3(p[0] / 4, p[1] / 4, p[2] / 4); return { col: mix3(mix3(COL.skin, COL.lip, bell((d - 0.35) / 0.3) * 0.8), COL.derm, smooth(0.5, 1, d) * (0.75 + 0.25 * k)), rough: mix(0.5, 0.42, d), wet: mix(0.13, 0.4, d), part: PART.skin, grain: 0, strength: mix(0.45, 0.3, d) }; }); P.skin = m; }
  // fat: soft lobules, a few large among small ones, in pale threads
  const C = 2 * Math.PI * 54, fatPaint = (a, b, deep) => (c, k, p) => { const t = 0.5 + 0.5 * n2(p[0] / 13, p[1] / 13, p[2] / 13), col = mix3(mix3(a, b, clamp(0.45 * c.r + 0.55 * t)), COL.fatPale, 0.30 * smooth(0.7, 1, k) * (0.4 + 0.6 * c.r2)); return { col: mix3(COL.thread, vary(col, 0.07, c.r2 * 2 - 1), smooth(0.05, 0.55, k)), rough: 0.36 + 0.05 * c.r, wet: 0.42, ao: mix(deep, 1, smooth(0, 0.6, k)), part: PART.fat, grain: 6, strength: 0.15 }; };
  const some = (s, k) => (q, v) => 1 + 0.30 * n1(q / k, v / k, s) + 0.22 * n2(q / k * 2.7, v / k * 2.7, s);
  P.fat = quilt({ Q: C, V: 15.5, d: 6.3 / Math.sqrt(fine), size: some(3, 10), at: (q, v) => on('fat', q / C * 360, v / 15.5), out: (q, v) => square('fat', q / C * 360, v / 15.5), high: c => 1.75 * (0.7 + 0.5 * c.r) * mix(0.55, 1, stand(c.q / C * 360)), step: 1.75 / fine, seed: 5, even: 1, jitter: 0.12, paint: fatPaint(COL.fat, COL.fatDeep, 0.72) });
  // (a plain skin close behind each quilt, so that no gap between two lobules shows what lies behind)
  P.backs = F.merge([['fat', 7, 0.8], ['fat2', 5, 1.0]].map(([k, rows, d]) => { const m = band(F, k, { rows, sides: Math.round(100 * fine), bump: () => -d }); F.paint(m, () => ({ col: COL.fatPale, rough: 0.5, wet: 0.2, ao: 0.75, part: PART.fat, grain: 6, strength: 0.1 })); delete m.uv; return m; }));
  { const m = band(F, 'sheet', { rows: [0, 0.2, 0.36, 0.5, 0.6, 0.72, 0.85, 1], sides: Math.round(130 * fine) }); F.paint(m, () => ({ col: COL.sheet, rough: 0.30, wet: 0.55, part: PART.sheet, grain: 6, strength: 0.1 })); P.sheet = m; }
  P.fat2 = quilt({ Q: C, V: 7.6, d: 6.8 / Math.sqrt(fine), size: some(9, 12), at: (q, v) => on('fat2', q / C * 360, v / 7.6), out: (q, v) => square('fat2', q / C * 360, v / 7.6), high: c => 1.15 * (0.7 + 0.5 * c.r) * mix(0.55, 1, stand(c.q / C * 360)), step: 1.9 / fine, rings: [[0.92, 0.45], [0.66, 0.86]], seed: 17, even: 1, jitter: 0.12, paint: fatPaint(COL.fatDeep, vary(COL.fatDeep, -0.16, 1), 0.62) });
  // the sheath: thin, white, silky; its fibres run both ways aslant: the net's own columns one way, the paint the other
  { const n = Math.round(168 * fine), X = [0, 0.12, 0.2, 0.32, 0.46, 0.57, 0.66, 0.74, 0.86, 1], wide = 6;
    const m = F.grid(n, X.length - 1, (i, j) => { const v = X[j], b = (i + (j % 2 ? 0.5 : 0)) / n * 360 + wide * v / 48 / D2R, r = 0.5 + 0.5 * Math.cos((i + (j % 2 ? 0.5 : 0)) * Math.PI); return mad(on('sheath', b, v), square('sheath', b, v), 0.16 * r * smooth(0.1, 0.25, v) * smooth(0.75, 0.6, v)); }, { wrap: true, want });
    F.paint(m, p => { const b = polarB(p), r = away(p), a = 0.5 + 0.5 * Math.sin((b * D2R * 48 + r) * 2.1), c = 0.5 + 0.5 * Math.sin((b * D2R * 48 - r) * 1.7), s = 0.5 + 0.5 * n2(p[0] / 15, p[1] / 15, 5); return { col: mix3(COL.sheath, COL.sheathCool, 0.30 * a + 0.22 * c + 0.28 * s), rough: 0.24 + 0.05 * a, wet: 0.7, part: PART.sheath, grain: 6, strength: 0.05 }; }); P.sheath = m; }
  // muscle. First the bed: one unbroken skin right round, behind everything else, so nothing shows through
  const ends = (b, v) => packed(b * D2R * 45 / 3.3, v * 19 / 3.0, 7), inEnds = b => smooth(-58, -48, over(b)) * (1 - smooth(-14, -4, over(b)));
  { const Bs = []; for (let b = 0; b < 360; b += b > 283 && b < 293 ? 0.6 : b > 158 && b < 281 ? 3.2 : b < 160 ? 3.6 : 1.7) Bs.push(b);
    const m = band(F, 'muscle', { rows: 26, sides: Bs, bump: (b, v) => { const e = inEnds(b), s = over(b) > -8 && over(b) < 160 ? 0.5 * smooth(-8, -2, over(b)) * smooth(160, 154, over(b)) : 0; return 0.75 * e * (Math.sqrt(ends(b, v)[0]) - 0.35) - s; } });
    F.paint(m, (p, n, i) => { const b = polarB(p), v = m.uv[2 * i + 1], e = inEnds(b), q = ends(b, v), lowly = 1 - standM(b), s = 0.5 + 0.5 * n1(v * 26, b / 40, 3); return meat(p, mix(0.62 + 0.38 * s, q[0] * 1.2, e), mix(0.25 + 0.5 * s, q[1], e), { ao: 1 - 0.12 * lowly, wet: mix(0.35, 0.6, e) }); }); delete m.uv; P.bed = m; }
  // strands side by side where the face runs along the fibres (the far right): each a round ridge, its two borders wandering, so
  // some thin out and others take their place
  { const n = 10, c = 5, v0 = 0.10, v1 = 0.93, from = -7, to = 99, nu = Math.round(44 * fine), nv = n * c, edge = (k, b) => k + 0.42 * n1(b / 17, k * 1.7, 5) + 0.15 * n2(b / 7, k * 2.3, 9), tone = k => hash(k, 3, 1);
    const m = net(F, 'muscle', nu, nv, (i, j) => { const x = i / nu, b = mix(from, to, x) + 1.2 * n1(j / c * 0.9, 3, x * 3), k = Math.min(n - 1, Math.floor(j / c)), u = (j - k * c) / c, lo = edge(k, b), hi = edge(k + 1, b), v = mix(v0, v1, clamp(mix(lo, hi, u) / n)), out = Math.sin(Math.PI * u) ** 0.62, w = clamp((hi - lo) * 0.9, 0.35, 1.25), end = smooth(0, 0.05, x) * smooth(1, 0.93 - 0.04 * hash(k, 2, 2), x); return [b, v, (1.15 * out * w - 0.35) * end - 0.75 * (1 - end)]; });
    const cols = nu + 1; F.paint(m, (p, q, i) => { const j = Math.floor(i / cols), k = Math.min(n - 1, Math.floor(j / c)), u = (j - k * c) / c; return meat(p, Math.sin(Math.PI * u) * 1.05, tone(k)); }); delete m.uv; P.strands = m; }
  // and cut across towards the feet: packed round ends, gathered in bundles
  { const from = 95, to = 159, Q = 48 * D2R * (to - from), V = 16, B = (q, v) => [mix(from, to, q / Q), mix(0.10, 0.92, v / V)], group = (q, v) => packed(q / 8.5, v / 7.5, 21);
    P.ends = quilt({ Q, V, wrap: false, d: 3.5 / Math.sqrt(fine), size: (q, v) => 1 + 0.3 * n1(q / 5, v / 5, 4), at: (q, v) => mad(on('muscle', ...B(q, v)), square('muscle', ...B(q, v)), -1.1 * (1 - smooth(0, 4.5, q + 1.3 * n1(v / 2, 3, 3))) - 1.1 * (1 - smooth(Q, Q - 4, q))), out: (q, v) => square('muscle', ...B(q, v)), high: c => 0.95 * (0.7 + 0.5 * c.r) * smooth(0, 4, c.q) * smooth(Q, Q - 4, c.q), step: 1.35 / fine, rings: [[0.88, 0.55], [0.58, 0.92]], seed: 23, jitter: 0.1, paint: (c, k, p) => { const g = group(c.q, c.v), t = 0.10 * (1 - smooth(0, 0.35, g[0])); const q = meat(p, k, 0.35 * c.r + 0.65 * g[1]); q.col = mix3(q.col, COL.perim, t); return q; } }); }
  // the low side: three flat sheets, their fibres in three directions
  { const from = 162, to = 280, list = []; [[1, 0.9, 0.95], [3, -0.9, 0.55], [5, 0, 0.25]].forEach(([s, lean, r], k) => { const mm = 41 * D2R * (to - from), per = 1.75, ridges = Math.round(mm / per), nu = ridges * 3, nv = 4;
    const m = net(F, 'muscle', nu, nv, (i, j) => { const x = i / nu, v = (s + 0.03 + 0.92 * j / nv) / 9, w = 2.8 * (j / nv - 0.5) * lean, b = mix(from, to, x) + w / 41 / D2R, u = (i % 3) / 3, end = smooth(0, 0.04, x) * smooth(1, 0.96, x); return [b, v, (0.26 * Math.sin(Math.PI * u) * Math.sin(Math.PI * clamp(0.12 + 0.76 * j / nv)) * (0.6 + 0.8 * hash(Math.floor(i / 3), k, 9)) + 0.10) * end - 0.6 * (1 - end)]; });
    const cols = nu + 1; F.paint(m, (p, q, i) => { const u = ((i % cols) % 3) / 3, j = Math.floor(i / cols), z = meat(p, 0.30 + 0.62 * Math.sin(Math.PI * u), hash(Math.floor((i % cols) / 3), k, 4)); z.col = mix3(vary(z.col, 1, [0.12, -0.10, 0.06][k]), COL.sheath, j === 0 ? 0.55 : 0); return z; }); delete m.uv; list.push(m); }); P.flat = F.merge(list); }
  P.arch = arch(F, fine);
  // the diaphragm: a sheet of muscle coming out from under the arch, its fibres running down to the liver, its cut edge paler
  { const from = -80, to = 60, ridges = Math.round(38 * D2R * (to - from) / 1.9), nu = ridges * 4, X = [0, 0.13, 0.27, 0.4, 0.5, 0.57, 0.64, 0.71, 0.8, 1], nv = X.length - 1, wave = (b, v) => 2.6 * n1(b / 8, v * 1.3, 7) + 1.0 * n2(b / 3.1, v * 1.1, 7);
    const m = net(F, 'deep', nu, nv, (i, j) => { const x = i / nu, v = X[j], b = mix(from, to, x) + wave(mix(from, to, x), v), u = (i % 4) / 4, end = smooth(0, 0.04, x) * smooth(1, 0.86, x); return [b, v, (0.34 * hash(Math.floor(i / 4), 5, 6) * Math.sin(Math.PI * u) ** 0.8 * smooth(0.66, 0.42, v) + 0.12) * end - 0.4 * (1 - end)]; });
    const cols = nu + 1; F.paint(m, (p, q, i) => { const c = i % cols, v = X[Math.floor(i / cols)], u = (c % 4) / 4, t = 0.5 + 0.5 * n3(p[0] / 5, p[1] / 5, 2), e = smooth(0.5, 0.62, v), r = hash(Math.floor(c / 4), 1, 6); return { col: mix3(mix3(COL.diaDeep, mix3(COL.dia, COL.muscleLight, 0.35 * r + 0.25 * t), 0.45 + 0.55 * Math.sin(Math.PI * u)), COL.diaPale, 0.85 * e), rough: 0.32, wet: 0.38, part: PART.dia, grain: 5, strength: 0.1 }; }); delete m.uv; P.dia = m; }
  // under the deep fat, and right round: the same sheet, plain
  { const m = band(F, 'deep', { rows: 9, sides: Math.round(120 * fine), bump: () => -0.35 }); F.paint(m, p => ({ col: mix3(COL.dia, COL.diaPale, 0.25 + 0.2 * n3(p[0] / 6, p[1] / 6, 1)), rough: 0.34, wet: 0.35, part: PART.dia, grain: 5, strength: 0.15 })); delete m.uv; P.under = m; }
  // deep fat on it, where no arch is: a thin sheet of small lobules that thins out to nothing at both ends
  { const from = 34, to = 214, span = to - from, Cd = 43 * D2R * span, V = 9, B = (q, v) => [from + q / Cd * span, mix(0.05, 0.60, v / V)], full = b => smooth(36, 74, b) * (1 - smooth(168, 210, b));
    P.deep = quilt({ Q: Cd, V, wrap: false, d: 4.3 / Math.sqrt(fine), size: (q, v) => (0.6 + 0.4 * full(B(q, v)[0])) * (1 + 0.35 * n1(q / 7, v / 7, 6)), at: (q, v) => { const [b, x] = B(q, v); return mad(on('deep', b, x), square('deep', b, x), 0.5 * full(b) - 0.75 * (1 - smooth(0, 0.25, full(b)))); }, out: (q, v) => square('deep', ...B(q, v)), high: c => { const b = B(c.q, c.v)[0]; return 0.95 * (0.7 + 0.5 * c.r) * full(b) * smooth(0, 0.6, clamp(1.2 - PITS.reduce((s, w) => s + 1.4 * bell(Math.hypot((over(b - w.b)) * D2R * 43, (B(c.q, c.v)[1] - w.x) * 15) / 2.9), 0))); }, step: 1.35 / fine, rings: [[0.90, 0.5], [0.62, 0.9]], seed: 31, even: 1, jitter: 0.12,
      paint: (c, k, p) => { const b = polarB(p), q = fatPaint(COL.fatDeep, vary(COL.fatDeep, -0.16, 1), 0.7)(c, k, p); q.part = PART.deep; q.wet = 0.26; q.col = mix3(mix3(COL.dia, COL.muscleLight, 0.2), mix3(COL.fatPale, q.col, 0.45 + 0.55 * smooth(0.05, 0.5, k)), smooth(0.10, 0.90, full(b) + 0.25 * n2(p[0] / 4, p[1] / 4, 3))); return q; } }); }
  // the lining: a glassy skin pressed on the liver, its edge curled up a little
  { const m = band(F, 'lining', { rows: [0, 0.2, 0.34, 0.44, 0.5, 0.57, 0.64, 0.71, 0.78, 0.88, 1], sides: Math.round(150 * fine) }); F.paint(m, p => { const b = polarB(p), r = away(p) - rim('lining', b), e = bell((r - 0.15) / 0.45); return { col: mix3(mix3(COL.liverWarm, COL.lining, 0.34 + 0.10 * n3(p[0] / 5, p[1] / 5, 3)), COL.lining, 0.9 * e), rough: 0.2, wet: 0.5, ao: 0.62 + 0.38 * Math.max(e, smooth(3.4, 1.2, r)), part: PART.lining, grain: 6, strength: 0 }; }); delete m.uv; P.lining = m; }
  P.vessels = vessels(F);
  for (const k in P) delete P[k].uv;
  return P;
}

// ---- the arch of cartilage ----------------------------------------------------------------------------------------------------------
function arch(F, fine) {
  const N = 46, path = Array.from({ length: N + 1 }, (_, i) => { const b = mix(ARCH0, 46, i / N); return at(b, archR(b), archZ(b)); }), c = F.curve(path), n = noise3(61);
  const swell = u => 1 + 0.12 * bell((u - 0.34) / 0.055) + 0.09 * bell((u - 0.62) / 0.06), S = (a, k = 1, u = 1) => { const e = smooth(0.16, 0.02, u); return [mix(4.1, 3.7, e) * k * Math.cos(a) * (1 - 0.10 * Math.cos(2 * a)), mix(7.5, 6.2, e) * k * Math.sin(a)]; };
  const m = F.sweep(c, { sides: Math.round(18 * fine), rows: Math.round(56 * fine), up: [0, 0, 1], taper: [0, 5], section: (u, a) => { const w = (1 + 0.05 * n(u * 7, Math.cos(a), Math.sin(a))) * (1 - 0.35 * smooth(0.75, 1, u)) * swell(u); return S(a, w, u); } });
  const J = [0.34, 0.62]; F.paint(m, (p, q, i) => { const u = m.uv[2 * i + 1], s = 0.5 + 0.5 * n(p[0] / 7, p[1] / 7, p[2] / 7), bone = 1 - smooth(0.10, 0.135, u + 0.012 * s), j = Math.max(...J.map(x => bell((u - x) / 0.010))); return { col: mix3(mix3(COL.pearl, COL.pearlWarm, 0.25 + 0.45 * s * s + 0.5 * j), COL.bone, bone), rough: mix(0.24, 0.5, bone), wet: mix(0.7, 0.25, bone), part: bone > 0.5 ? PART.bone : PART.arch, grain: bone > 0.5 ? 2 : 6, strength: bone > 0.5 ? 0.25 : 0.05 }; });
  // the cut end of the rib, flat: a thin hard shell round a red sponge that stands level with it, eight pits in the sponge
  const T = norm(sub(c.at(0), c.at(1.2))), f = F.frames(c, { up: [0, 0, 1] })(0), w0 = 1 + 0.05 * n(0, 1, 0), pt = (a, s, h) => { const q = S(a, s * w0, 0); return mad(add(mad(f.p, f.a, q[0]), mul(f.b, q[1])), T, h); };
  const rows = [[1, 0], [0.99, 0.16], [0.95, 0.24], [0.86, 0.24], [0.845, 0.20], [0.70, 0.24], [0.52, 0.26], [0.33, 0.26], [0.16, 0.26], [0, 0.26]], pits = Array.from({ length: 9 }, (_, k) => [0.62 * Math.sqrt((k + 0.5) / 9), k * 2.4 + 0.5]), pit = (a, s) => Math.max(0, ...pits.map(([r, g]) => bell(Math.hypot(s * Math.cos(a) - r * Math.cos(g), s * Math.sin(a) - r * Math.sin(g)) / 0.10)));
  const e = F.loft({ rows: rows.length - 1, sides: 26, at: (t, a, j) => { const [s, h] = rows[j], d = j > 3 ? pit(a, s) : 0; return [...pt(a, s, h - 0.12 * d), 1, j > 3 ? 1 + d : 0]; } });
  let N0 = 0; for (let i = 0; i < F.count(e); i++) N0 += e.nrm[3 * i] * T[0] + e.nrm[3 * i + 1] * T[1] + e.nrm[3 * i + 2] * T[2]; const cap = N0 < 0 ? F.flipped(e) : e;
  F.paint(cap, (p, q, i) => { const g = cap.pig[i], s = 0.5 + 0.5 * n(p[0] * 0.9, p[1] * 0.9, p[2] * 0.9); return { col: g > 0.5 ? mix3(mix3(COL.sponge, COL.bone, 0.06 * s), COL.spongeDeep, clamp(g - 1)) : COL.bone, rough: g > 0.5 ? 0.4 : 0.42, wet: g > 0.5 ? 0.5 : 0.3, part: PART.bone, grain: 0, strength: g > 0.5 ? 0.3 : 0 }; });
  // (cut aslant, as the opening leans: its face looks up and into the opening)
  const lean = (q, u) => { for (let i = 0; i < F.count(q); i++) { const p = F.at(q.pos, i), d = sub(p, f.p), k = 1 - smooth(0, 9, u ? u(i) : 0); if (k > 0) F.put(q.pos, i, mad(p, T, k * (-0.75 * dot(d, f.a) - 0.22 * dot(d, inw)))); } F.normals(q); return q; }, inw = norm(sub(at(ARCH0, 0, f.p[2]), f.p));
  lean(m, i => m.uv[2 * i + 1] * c.length); lean(cap);
  for (const q of [m, cap]) { delete q.uv; delete q.pig; } return F.merge([m, cap]);
}
// two pairs of small cut vessels, each in a clear hollow of the deep fat: an artery, round and thick walled, a vein beside it, wider and slack
const PITS = [{ b: 88, x: 0.36, turn: 0.4 }, { b: 124, x: 0.33, turn: -0.5 }];
function vessels(F) {
  const out = []; for (const { b, x, turn } of PITS) for (const [k, col, wide, s] of [[-1.15, '#b8322d', 0.8, 1], [1.15, '#5d4a7c', 1.0, 0.75]]) {
    const p = on('deep', b + k * Math.cos(turn) / 43 / D2R, x + k * Math.sin(turn) / 15), N = square('deep', b, x), a = mad(p, N, -1.0), c = mad(p, N, 0.95), T = norm(cross(N, [0, 0, 1])), W = cross(N, T);
    const R = [[1.5, 0.38], [1.12, 0.62], [1, 0.8], [0.98, 0.95], [0.84, 1], [0.60, 0.97], [0.57, 0.86], [0, 0.84]];   // (a pale collar of loose tissue at its foot, the wall, a dark disc inside)
    const m = F.loft({ rows: R.length - 1, sides: 12, at: (t, g, j) => { const [r, h] = R[j], q = r * wide; return [...add(mix3(a, c, h), add(mul(T, q * Math.cos(g)), mul(W, q * (j ? s : 1) * Math.sin(g)))), j > 5 ? 0.6 : 1, j]; } });
    const L0 = F.lin(col); F.paint(m, (q, n, i) => { const j = m.pig[i]; return { col: j < 0.6 ? COL.fatDeep : j < 1.6 ? COL.thread : j > 5.4 ? mul(L0, 0.16) : j > 3.4 ? mix3(L0, COL.thread, 0.35) : L0, rough: 0.26, wet: 0.75, part: PART.vessel, grain: 6, strength: 0 }; }); delete m.uv; delete m.pig; out.push(m);
  } return F.merge(out);
}
// in the story's axes, one unit 0.1 m
export const place = (F, m) => { const o = F.moved(m, toStory); for (const k of ['cut', 'tan', 'uv', 'face', 'map', 'bv', 'ring', 'ends', 'pig']) delete o[k]; return o; };
export { toStory, U };
void fbm;
