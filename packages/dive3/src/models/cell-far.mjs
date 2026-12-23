// The cell round you (S7): its skin seen from inside, and what hangs on it, on every side of the seat and over it, for a headset. No
// corner has a place of its own here: aUv says which way it lies from the nucleus (x, a turn from east over south) and how far up from
// the skin's foot to the window's rim (y); the position where from there: along the wall, up it, inwards. sets/cell.js
// (HOOD_MOVE, CELL_WIN) puts it there: the skin stands up round you as you sink through the window. A body carries its
// own middle in aUv, so it rides on the wall whole. Thousandths of a millimetre, over 12.5 at the end. What is illustrative: src/notes/S7.md
import { TAU, add, sub, mul, mad, dot, norm, cross, mix, mix3, smooth, clamp, rng, noise3, bell } from '../../../../tools/forms/math.mjs';
import { heap, solid, TONE } from './cell-room.mjs';
import { whole, hue, outside } from './cell-loaf.mjs';

const { cos, sin, abs, max, min, PI, hypot, sqrt } = Math, n1 = noise3(83), n2 = noise3(17), UM = 1 / 12.5;
// how far apart two places on the wall are, um as made (the wall's own size: some 24 um round the middle, 30 up)
const RUN = 15, UP = 17, from = az => mix(0.13, 0.30, smooth(0.6, -0.5, sin(az)));   // (from: what the packed slope of cell.room hides of it, more on the far side)
export function far(F) {
  const h = heap(), R = rng(5150), out = [], had = [], near = (az, v, r) => had.some(o => { let d = abs(az - o.az) % TAU; d = min(d, TAU - d); return hypot(d * RUN, (v - o.v) * UP) < r + o.r; });
  const C = { skin: F.lin('#7d5560'), low: F.lin('#2c4650'), pale: F.lin('#a87a78') };
  // ---- the skin: a net with soft swellings, rose where it is bare, going over into the cell's own teal further down ----
  { const I = 60, J = 15, f = (i, j) => { const a = TAU * i / I, x = cos(a), z = sin(a), v = j / J; return 0.42 * n1(x * 3.1, v * 3.4, z * 3.1) + 0.26 * n2(x * 7, v * 8, z * 7); }, ids = [];
    for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) { const v = j / J, k = clamp(0.5 + 1.1 * f(i, j)); ids.push(h.put([0, 0, f(i, j)], mix3(C.low, mix3(C.skin, C.pale, 0.7 * smooth(0.6, 1, v)), smooth(0.12, 0.62, v + 0.12 * (k - 0.5))), { part: 0, u: i / I, v, wet: 0.1, rough: 0.7 })); }
    const N = []; for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) N.push(norm([-(f(i + 1, j) - f(i - 1, j)) / (2 * TAU * RUN / I) * 0.8, -(f(i, min(J, j + 1)) - f(i, max(0, j - 1))) / (2 * UP / J) * 0.8, 1])); far.N = N;
    for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const a = j * (I + 1) + i, b = a + 1, c = a + I + 1; h.quad(ids[a], ids[b], ids[c + 1], ids[c]); } }
  const skin = solid(F, h, 6, 0.5); for (let i = 0; i < far.N.length; i++) F.put(skin.nrm, i, far.N[i]); out.push(skin);
  // ---- stacks of sheets that run along it and bend together ----
  const g = heap(); for (let q = 0, k = 0; q < 900 && k < 24; q++) {
    const az = TAU * R(), v = mix(from(az), 0.86, R()), n = 3 + Math.floor(2.6 * R()), long = 3.0 + 3.4 * R(), r = 0.40 * long; if (near(az, v, r)) continue; k++; had.push({ az, v, r });
    const w0 = 0.9 * (R() - 0.5) + (R() < 0.25 ? 1.3 : 0), bow = 0.5 * (R() - 0.5), wave = 0.10 + 0.14 * R(), ph = TAU * R(), tone = mul(mix3(mix3(TONE.er, TONE.erWarm, R()), TONE.lilac, 0.25 * R()), 0.75 + 0.3 * R()), rim = mix3(tone, TONE.rim, 0.45), seg = 9;
    for (let s = 0; s < n; s++) { let row = null; const off = (s - (n - 1) / 2) * 0.36, a0 = -long / 2 * (0.75 + 0.25 * R()), a1 = long / 2 * (0.75 + 0.25 * R()), D = 0.75 + 0.35 * R(); for (let i = 0; i <= seg; i++) {
      const t = i / seg, x = mix(a0, a1, t), y = off * (0.8 + 0.2 * sin(PI * t)) + bow * x * x / long * 2 + wave * sin(x * 1.5 + ph), dy = bow * 4 * x / long + wave * 1.5 * cos(x * 1.5 + ph), l = hypot(1, dy), N = [-dy / l, 1 / l], end = sqrt(max(0, 1 - abs(2 * t - 1) ** 5)), w = 0.085 * max(0.02, end), top = D * (0.45 + 0.55 * end);
      const at = (o, z, c) => { const X = x + N[0] * o * w, Y = y + N[1] * o * w; return g.put([X * cos(w0) - Y * sin(w0), X * sin(w0) + Y * cos(w0), z], c, { part: 1, u: az / TAU, v, wet: 0.15, rough: 0.6 }); }, now = [at(-1.1, -0.25, mul(tone, 0.45)), at(-1, top - 0.08, tone), at(0, top, rim), at(1, top - 0.08, tone), at(1.1, -0.25, mul(tone, 0.45))];
      if (row) for (let j = 0; j + 1 < now.length; j++) g.quad(row[j], now[j], now[j + 1], row[j + 1]); row = now; } }
  } out.push(solid(F, g, 6, 0.4));
  // (what looks at the wall is never seen)
  const front = m => { const keep = []; for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), N = cross(sub(b, a), sub(c, a)); if (N[2] > -0.35 * hypot(...N)) keep.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); } m.idx = Uint32Array.from(keep); return m; };
  // ---- mitochondria, large ones first, some that hang a little way into the room; small round bodies in what is left ----
  const body = (az, v, H, r, turn, bow, off, tilt, fine) => { const seed = Math.floor(1e5 * R()), n = 7, L = []; for (let i = 0; i < n; i++) { const t = 2 * i / (n - 1) - 1, s = t * (H - 0.35 * r), c = bow * t * t * H; L.push([cos(turn) * s - sin(turn) * c, off + tilt * s, sin(turn) * s + cos(turn) * c]); }
    const b = { line: L, H, r, seed }, m = whole(F, b, fine ? 9 : 7, fine ? 8 : 7, null, 1.02), hu = hue(seed); F.paint(m, (p, N) => { const o = outside([p[0] / H, p[1] / r, p[2] / H], seed * 0.13); return { col: mul([0, 1, 2].map(k => o.col[k] * hu[k]), 0.66 + 0.34 * smooth(-0.7, 0.6, N[1])), rough: 0.66, wet: 0.16, part: 1, grain: 6, strength: 0.5 }; });
    for (let i = 0; i < m.pos.length; i += 3) for (const A of [m.pos, m.nrm]) { const y = A[i + 1], z = A[i + 2]; A[i + 1] = -z; A[i + 2] = y; } m.uv = new Float32Array(2 * F.count(m)); for (let i = 0; i < m.uv.length; i += 2) { m.uv[i] = az / TAU; m.uv[i + 1] = v; } out.push(off < 2 ? front(m) : m); };
  for (let q = 0, k = 0; q < 6000 && k < 112; q++) { const big = k < 64, az = TAU * R(), v = mix(from(az), 0.95, R()), r = big ? 0.50 + 0.16 * R() : 0.36 + 0.14 * R(), H = r * (big ? 1.7 + 1.9 * R() : 1.25 + 1.2 * R()), wide = 0.62 * H + 0.40 * r; if (near(az, v, wide)) continue; k++; had.push({ az, v, r: wide }); body(az, v, H, r, TAU * R(), 0.45 * (R() - 0.5), 0.45 * r + (R() < 0.2 ? 0.8 : 0), 0.4 * (R() - 0.5), big); }
  for (let q = 0, k = 0; q < 3000 && k < 26; q++) { const az = TAU * R(), v = mix(from(az), 0.95, R()), r = 0.24 + 0.16 * R(); if (near(az, v, r * 0.9)) continue; k++; had.push({ az, v, r: r * 0.9 }); const c = R() < 0.5 ? TONE.lyso : R() < 0.5 ? TONE.perox : TONE.fat, m = F.loft({ rows: 7, sides: 9, at: (t, a) => { const w = PI * t; return [sin(w) * cos(a) * r, sin(w) * sin(a) * r, 0.5 * r - cos(w) * r]; } }); F.paint(m, () => ({ col: c, rough: 0.6, wet: 0.2, part: 1, grain: 6, strength: 0.3 })); m.uv = new Float32Array(2 * F.count(m)); for (let i = 0; i < m.uv.length; i += 2) { m.uv[i] = az / TAU; m.uv[i + 1] = v; } out.push(m); }
  // ---- further in, over you and beside you: a few alone, dimmer, that go by faster than the wall ----
  for (let k = 0; k < 16; k++) { const az = PI * (0.96 + 1.08 * ((k * 0.618) % 1)), v = 0.42 + 0.5 * ((k * 0.377 + 0.2) % 1), r = 0.42 + 0.2 * R(); body(az, v, r * (1.6 + 1.6 * R()), r, TAU * R(), 0.5 * (R() - 0.5), 3.0 + 3.6 * R(), 0.8 * (R() - 0.5), true); }
  for (const m of out) { for (const k of ['cut', 'tan', 'ring', 'map', 'pig', 'patched']) delete m[k]; if (!m.ao) m.ao = new Float32Array(F.count(m)); }
  const m = F.merge(out), n = F.count(m); m.thick = new Float32Array(n).fill(1); m.thickMax = 1; m.sun = new Float32Array(n); m.ao = new Float32Array(n);
  for (let i = 0; i < n; i++) { const z = m.pos[3 * i + 2], part = m.kind[4 * i]; m.ao[i] = part ? mix(0.35, 1, smooth(-0.3, 1.0, z)) : 0.55 + 0.3 * smooth(-0.4, 0.5, z); m.sun[i] = part ? mix(0.4, 1, smooth(-0.2, 0.9, z)) : 0.7; for (let c = 0; c < 3; c++) m.pos[3 * i + c] *= UM; }
  return m;
}
