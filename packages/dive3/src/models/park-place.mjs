// Where everything in the park stands, in metres east and north of the spot (the blanket's middle), and when each tree changes its
// level: worked out from the seat's fixed path (sets/look.js: 0.7 m over and 1.2 m behind the focus in the room, a unit 0.36 m).
import { TAU, clamp, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { poisson } from '../../../../tools/forms/scatter.mjs';
import { PL } from '../sets/places.js';

const n3 = noise3(77);
export const WHEEL = PL.meadow && [PL.wheel ? PL.wheel.at[0] : 86, PL.wheel ? PL.wheel.at[1] : 122], SOLO = PL.solitary, AV = PL.avenue;
const M = PL.meadow, B = AV.bearing * Math.PI / 180, avDir = [Math.sin(B), Math.cos(B)], av0 = AV.points[0];
// metres outside the meadow's edge (under 0: on the lawn). Its edge is no circle: four bays, and four tongues of wood that run out into the
// lawn between them; it stays inside the first picture of the ground (park-ground.mjs, 256 m about the spot)
const TONGUE = [[2.62, 62, 0.13], [3.65, 48, 0.12], [-0.62, 66, 0.14], [0.38, 40, 0.11], [-2.05, 34, 0.12]];
export const outside = (e, n) => {
  const x = e - M.at[0], y = n - M.at[1], a = Math.atan2(y, x), r = Math.hypot(x, y); let R = M.r * (0.97 + 0.10 * Math.cos(2 * a + 0.5) + 0.05 * Math.cos(3 * a - 0.9) + 0.055 * n3(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0.5) + 0.04 * n3(Math.cos(a) * 11, Math.sin(a) * 11, 4));
  for (const [b, long, w] of TONGUE) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)); R -= long * Math.exp(-d * d / (w * w)); } return Math.max(r - R, Math.max(Math.abs(e), Math.abs(n)) - 244);
};
// the avenue: metres along it (from where its trees begin) and off its middle
export const avenue = (e, n) => { const x = e - av0[0], y = n - av0[1]; return [x * avDir[0] + y * avDir[1] - AV.from, x * avDir[1] - y * avDir[0]]; };
// two worn paths over the lawn, and a third to the wheel: metres from the nearest one's middle
const PATHS = [[[-190, -30], [-120, -22], [-62, 6], [-44, 40], [-20, 78], [30, 100], [70, 112]], [[-62, 6], [-40, -30], [-70, -90], [-60, -170], [-20, -250]], [[70, 112], [95, 60], [140, 10], [190, -30], [216, -60]]].map(P => { const L = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, q = j => P[clamp(i + j, 0, P.length - 1)], c = m => 0.5 * (2 * q(0)[m] + (q(1)[m] - q(-1)[m]) * t + (2 * q(-1)[m] - 5 * q(0)[m] + 4 * q(1)[m] - q(2)[m]) * t * t + (3 * q(0)[m] - q(-1)[m] - 3 * q(1)[m] + q(2)[m]) * t ** 3); L.push([c(0), c(1)]); } L.push(P[P.length - 1]); return L; });
const seg = (e, n, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], f = clamp(((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y)); return Math.hypot(e - a[0] - f * x, n - a[1] - f * y); };
export const path = (e, n) => { let d = 1e9; for (const P of PATHS) for (let i = 0; i < P.length - 1; i++) { if (Math.abs(P[i][0] - e) > 24 || Math.abs(P[i][1] - n) > 24) continue; d = Math.min(d, seg(e, n, P[i], P[i + 1])); } return d; };

// ---- the trees ----
let grown = null;
// how far the wood goes: its own far edge runs in and out too, so from above it is no disc
export const woodTo = (e, n) => { const b = Math.atan2(e, n), x = Math.cos(b), y = Math.sin(b); return Math.min(985, 890 + 130 * n3(2.2 * x, 2.2 * y, 21) + 60 * n3(6 * x, 6 * y, 22)); };
export function trees() {
  if (grown) return grown; const r = rng(2026), L = [];
  const put = (e, n, kind, s, o = {}) => L.push({ e, n, kind, s, yaw: r() * TAU, tall: 0.26 * (r() - 0.5), tone: r(), shade: 0, ...o });
  // on the lawn: single ones and small groups, none where you fall, none before the wheel's axle
  for (const [e, n, k, s] of [[-92, 62, 'c', 1.0], [-106, 76, 'c', 0.80], [-88, 81, 'a', 0.62], [-52, 104, 'b', 1.0], [-38, 113, 'b', 0.85], [38, 112, 'a', 0.86], [131, 88, 'a', 0.95], [120, 74, 'b', 0.82], [143, 71, 'a', 0.8], [-128, -8, 'a', 1.0], [-118, 9, 'a', 0.8], [150, -30, 'b', 1.0], [98, -120, 'c', 0.95], [109, -131, 'c', 0.8], [-84, -118, 'b', 0.95], [160, 22, 'b', 0.8]]) put(e, n, k, s);
  // the avenue's double row of chestnuts
  for (let t = 0; t < 760; t += AV.step) for (const q of [-1, 1]) { const o = AV.from + t, e = av0[0] + avDir[0] * o + avDir[1] * AV.off * q, n = av0[1] + avDir[1] * o - avDir[0] * AV.off * q; put(e, n, 'a', 0.78 + 0.12 * r(), { row: true }); }
  // the wood: at its edge clumps of three to five whose crowns touch, with a gap here and there; behind them closed, tree by tree; deeper in, whole groves
  // (none close behind the wheel either, seen from the blanket: far things are drawn nearer (sets/look.js, the pull), and a flat card's middle would come through the rim)
  const free = (e, n) => { const wd = Math.hypot(...WHEEL), k = clamp((e * WHEEL[0] + n * WHEEL[1]) / wd - wd, 0, 42) / wd, w = Math.hypot(e - WHEEL[0] * (1 + k), n - WHEEL[1] * (1 + k)), a = avenue(e, n); return outside(e, n) > 1 && w > 46 && !(a[0] > -30 && a[0] < 800 && Math.abs(a[1]) < AV.off + 7) && path(e, n) > 4.5 && Math.hypot(e, n) < woodTo(e, n); };
  const deepOf = (e, n) => outside(e, n), P = poisson({ box: [-985, -985, 985, 985], inside: free }, (e, n) => { const o = deepOf(e, n), q = 0.5 + 0.5 * n3(e / 15, n / 15, 12); return o < 78 ? 6.6 + 6.5 * q * q * smooth(26, 4, o) + 2.2 * smooth(10, 60, o) : 21 + 13 * smooth(100, 420, o); }, r);
  for (const [e, n] of P) { const o = deepOf(e, n), g = n3(e / 60, n / 60, 3) + 0.25 * (r() - 0.5); if (o >= 78) { put(e, n, 'grove', (0.80 + 0.30 * r()) * (1 + 0.24 * smooth(100, 420, o)), { deep: o }); continue; } put(e, n, g > 0.36 ? 'c' : g < -0.05 ? 'a' : 'b', (0.62 + 0.44 * r()) * (0.86 + 0.18 * smooth(0, 22, o)), { deep: o }); }
  return (grown = L);
}
// shrubs where wood meets lawn, in drifts: before the trees, between them, and some out on the lawn's rim
let bushes = null;
export function shrubs() {
  if (bushes) return bushes; const r = rng(515), L = [];
  for (let k = 0; k < 90000 && L.length < 420; k++) { const e = 512 * (r() - 0.5), n = 512 * (r() - 0.5), o = outside(e, n), w = avenue(e, n); if (o < -13 || o > 5 || n3(e / 21, n / 21, 8) < 0.02 + 0.03 * Math.max(0, -o - 3) || path(e, n) < 3 || Math.hypot(e - WHEEL[0], n - WHEEL[1]) < 40 || Math.hypot(e, n) < 70 || (w[0] > -20 && Math.abs(w[1]) < 16) || L.some(b => Math.hypot(b.e - e, b.n - n) < 2.2)) continue; L.push({ e, n, kind: 'shrub', s: 0.55 + 1.15 * r() * r(), yaw: r() * TAU, tall: 0.3 * (r() - 0.5), tone: r(), shade: 0 }); }
  return (bushes = L);
}

// ---- the seat's path and the levels ----
const U = Z => 10 ** Z / 2, PER = 370 * Math.hypot(0.7 / 0.36, 1.2 / 0.36);
// how wide (px) something of `size` metres at (e, n), its middle h up, is seen from the seat at Z
export const pxAt = (Z, e, n, h, size) => { const u = U(Z), y = 0.7 / 0.36 * u, s = -1.2 / 0.36 * u; return size * PER / Math.hypot(e, n - s, h - y); };
export const AIR = 400;   // units: past it the air has taken everything (sets/look.js)
// windows [Z in, Z out, level] of one tree: from: the px each level begins at, finest first; the last is born at `born`
export function windows(t, from, size, h, born, gone) {
  const out = []; let now = -1, zin = born; const z1 = gone;
  for (let Z = born; Z > z1; Z -= 0.01) {
    const u = U(Z), behind = t.n < -1.2 / 0.36 * u - 6 ? 0.4 : 1, air = 1 - 0.5 * smooth(18, 34, Math.hypot(t.e, t.n) / u), w = pxAt(Z, t.e, t.n, h, size) * behind * air;   // (in the haze a coarser one does)
     let l = from.length - 1; for (let i = 0; i < from.length; i++) if (w >= from[i] * (i >= now && now >= 0 ? 1 : 0.88)) { l = i; break; } if (now >= 0 && l > now && w > from[now] * 0.75) l = now;
    if (l !== now) { if (now >= 0) out.push([zin, Z, now]); now = l; zin = Z; }
  }
  out.push([zin, z1, now]); return out;
}
// yaw, stretch and shade packed as sets/park.js reads them
export const packed = t => { const s = Math.sin(t.yaw / 2), c = Math.cos(t.yaw / 2), k = Math.sqrt(1 - Math.min(0.9, t.tall * t.tall + t.shade * t.shade)); return [t.tall, s * k, t.shade, c * k]; };
