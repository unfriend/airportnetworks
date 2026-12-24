// The wall round the opening (organs.window): one strip from the skin's edge down to its foot, where the lining of the tent begins (organs-tent.mjs).
// It leans outward, each layer a soft swell of its own, the two cut ends of the lowest rib standing a little out of the muscle; what lies
// in the layers is the picture of organs-quilt.mjs. Drawn apart from a line on the opening's own axis: `from` is every point
// at no distance, at its own height (its top at the skin's there: the skin's piece comes from that one point too).
import { SIDES, HC, bearing, rim, foot, hat, hskin, skinAt, layers, under, ribAt, mix, smooth, noise3, D2R } from './organs-base.mjs';
import { vOf } from './organs-quilt.mjs';

const wa = noise3(311), wb = noise3(313), wave = (b, k, s) => wa(Math.sin(b * D2R) * k + s, Math.cos(b * D2R) * k, s * 1.7);
// where each layer begins, as a share of the way in from the skin's edge to the foot
const STEP = [0, 0.02, 0.24, 0.34, 0.46, 0.66, 0.82, 1], SWELL = [0.25, 1.3, 0.2, 0.7, 0.9, 0.7, 0.5];
const ROWS = [[0, [0.18, 0.5, 0.85]], [1, [0.05, 0.16, 0.32, 0.5, 0.68, 0.84, 0.96]], [2, [0.2, 0.8]], [3, [0.08, 0.36, 0.7]], [4, [0.02, 0.3, 0.6, 0.9]], [5, [0.1, 0.45, 0.8]], [6, [0.05, 0.4, 0.72, 0.9, 1]]].flatMap(([k, l]) => l.map(t => [k, t]));
// a place on the wall: layer k at t of it -> [mm from the axis, height]
function spot(b, k, t) {
  const R = rim(b), I = R - foot(b), D = layers(b), T = D[k + 1] - D[k], d = D[k] + t * T, top = hskin(b, R); let x = mix(STEP[k], STEP[k + 1], t) * I - 0.25 + SWELL[k] * Math.sin(Math.PI * t) ** 0.8 * Math.min(1, T / 4);
  if (k === 1) x += 0.8 * wave(b, 9, 3 + d * 0.16) * Math.sin(Math.PI * t);
  if (k > 2 && k < 6) { x += 0.35 * wave(b, 7, 20 + d * 0.12); const e = ribAt(b, d, D); x += 1.0 * smooth(-0.12, 0.4, e); }
  if (k === 6) x += 0.5 * wave(b, 5, 31) * t - 1.2 * smooth(0.9, 1, t);
  return [R - x, top - d];
}
export function wall(F) {
  const N = SIDES, tail = 1, J = 1 + ROWS.length + tail, B = Array.from({ length: N + 1 }, (_, i) => bearing(i / N));
  const m = F.grid(N, J - 1, (i, j) => {
    const b = B[i]; if (--j < 0) return hat(b, rim(b) + 1.0, hskin(b, rim(b) + 1.0) - 0.3);   // (a narrow border goes under the skin: at half way the two would part by a hair)
    if (j < ROWS.length) { const [k, t] = ROWS[j]; if (k === 6 && t === 1) return hat(b, foot(b), under(b)); const [r, h] = spot(b, k, t); return hat(b, r, h); }
    return hat(b, foot(b) + 2.5, under(b) + 1.4);   // (a last border goes up behind the lining, so that no light shows along the seam)
  }, { uv: true, want: p => 0 });
  // (which way is out: towards the axis and up)
  { let s = 0; for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i); s += -(n[0] * (p[0] - HC[0]) + n[2] * (p[2] - HC[1])) / 50 + 0.4 * n[1]; } if (s < 0) { const o = F.flipped(m); m.idx = o.idx; m.nrm = o.nrm; } }
  // the seam of the ring is one line: its two columns get one normal
  for (let j = 0; j < J; j++) { const a = j * (N + 1), c = a + N, n = F.norm([0, 1, 2].map(k => m.nrm[3 * a + k] + m.nrm[3 * c + k])); F.put(m.nrm, a, n); F.put(m.nrm, c, n); }
  m.uv = new Float32Array(2 * F.count(m)); F.paint(m, (p, n, i) => {
    const c = i % (N + 1), j = Math.floor(i / (N + 1)) - 1; m.uv[2 * i] = c / N; m.uv[2 * i + 1] = j < 0 ? 0.004 : j < ROWS.length ? vOf(...ROWS[j]) : 0.995; const t = 1 + 0.09 * wb(p[0] / 30, p[1] / 14, p[2] / 30), dark = j < ROWS.length ? 1 : 0.6;
    return { col: [0.9 * t, 0.9 * t, 0.9 * t], rough: 0.46, wet: 0.3, ao: dark, part: 0, grain: 0, strength: 0 }; });
  const mid = skinAt(...HC); m.from = new Float32Array(3 * F.count(m)); m.fromN = Float32Array.from(m.nrm); for (let i = 0; i < F.count(m); i++) { const c = i % (N + 1), j = Math.floor(i / (N + 1)) - 1, b = B[c], t = Math.min(1, Math.max(0, j) / ROWS.length); m.from[3 * i] = HC[0]; m.from[3 * i + 2] = HC[1]; m.from[3 * i + 1] = j < 0 ? mid - 0.12 : m.pos[3 * i + 1] + (mid - hskin(b, rim(b))) * (1 - t); }
  return m;
}
