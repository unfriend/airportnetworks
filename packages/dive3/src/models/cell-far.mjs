// The cell round you (S7): its skin seen from inside and what lies against it, on every side of the seat and over it, for a headset. No corner has a place of its own here: aUv says which way it lies
// from the nucleus (x, a turn from east over south) and how far up from the skin's foot to the window's rim (y); the position where from there: along the wall, up it, inwards. sets/cell.js
// (HOOD_MOVE, CELL_WIN) puts it there: the skin stands up round you as you sink through the window. The wall wears the picture of the closed cell (around.cell: sheets that wind between bodies,
// sets/around.js has it too, further off); out of it stand real bodies (`wall`: rows for sets/cell.js, TUBE_MOVE), all of them against it, none alone in the room.
// Thousandths of a millimetre, over 12.5 at the end. What is illustrative: src/notes/S7.md
import { TAU, cross, norm, mix, mix3, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { heap, solid } from './cell-room.mjs';
import { hue } from './cell-loaf.mjs';

const { cos, sin, abs, max, min, PI, hypot, sqrt } = Math, n1 = noise3(83), n2 = noise3(17), UM = 1 / 12.5;
// how far apart two places on the wall are, um as made (the wall's own size: some 24 um round the middle, 30 up)
const RUN = 15, UP = 17, from = az => mix(0.14, 0.30, smooth(0.6, -0.5, sin(az)));   // (from: what the packed slope of cell.room hides of it, more on the far side)
let plan = null;
function placed() {   // -> { bodies }: laid close, none over another
  if (plan) return plan; const R = rng(5151), had = [], bodies = [], near = (az, v, r) => had.some(o => { let d = abs(az - o.az) % TAU; d = min(d, TAU - d); return hypot(d * RUN, (v - o.v) * UP) < r + o.r; });
  for (const [tries, many, lo, hi, a, b] of [[8000, 46, .50, .66, 1.5, 2.2], [9000, 44, .40, .52, .6, 1.4], [9000, 26, .22, .34, 0, .15]]) for (let q = 0, k = 0; q < tries && k < many; q++) { const az = TAU * R(), v = mix(from(az), 0.96, R()), r = mix(lo, hi, R()), h = r * mix(a, b, R()), wide = .62 * h + .95 * r; if (near(az, v, wide)) continue; k++; had.push({ az, v, r: wide }); const kind = hi > .35 ? 0 : R() < .5 ? 1 : 2; bodies.push({ az, v, r, h, turn: TAU * R(), tilt: .25 * (R() - .5), bow: .5 * (R() - .5), ess: .1 * (R() - .5), off: (.05 + .35 * R()) * r, kind, seed: R() }); }
  return plan = { bodies };
}
export const wall = F => placed().bodies.map(b => { const A = norm([cos(b.turn), sin(b.turn), b.tilt]), S = norm(cross(A, [0, 0, 1])), U = cross(S, A); return { ...b, A, U, S, tint: b.kind === 1 ? F.lin('#7c3c66') : b.kind === 2 ? F.lin('#7f8a74') : hue(b.seed) }; });
export function far(F) {
  const h = heap(), I = 56, J = 13, f = (i, j) => { const a = TAU * i / I, x = cos(a), z = sin(a), v = j / J; return .30 * n1(x * 3.1, v * 3.4, z * 3.1) + .16 * n2(x * 7, v * 8, z * 7); }, C = { low: [.30, .27, .34], mid: [.62, .56, .60], top: [1, .94, .88] }, ids = [], N = [];   // (C: how dark the picture it wears is there)
  for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) { const v = j / J; ids.push(h.put([0, 0, f(i, j)], mix3(C.low, mix3(C.mid, C.top, smooth(.55, 1, v)), smooth(.05, .5, v)), { part: 0, u: i / I, v, wet: .1, rough: .7, ao: .8 })); N.push(norm([-(f(i + 1, j) - f(i - 1, j)) / (2 * TAU * RUN / I) * .8, -(f(i, min(J, j + 1)) - f(i, max(0, j - 1))) / (2 * UP / J) * .8, 1])); }
  for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const a = j * (I + 1) + i, b = a + 1, c = a + I + 1; h.quad(ids[a], ids[b], ids[c + 1], ids[c]); } h.nrm = N;
  const skin = solid(F, h, 7, .6);
  const out = [skin]; for (const m of out) for (const k of ['cut', 'tan', 'ring', 'map', 'pig']) delete m[k]; const m = F.merge(out), n = F.count(m); m.thick = new Float32Array(n).fill(1); m.thickMax = 1; for (let i = 0; i < m.pos.length; i++) m.pos[i] *= UM; return m;
}
