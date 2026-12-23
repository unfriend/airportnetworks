// The rest of the cell (S7), further off than anything one flies past: round the seat, overhead and behind too, the soft dim shapes
// of the same crowd, mostly mitochondria, as one sees them out of focus. Drawn in the headset's closed view alone, on
// a ball round the seat (radius 1 here), each corner with its colour and how much of it stands before the air's own (aKind.w).
import { TAU, D2R, add, mul, mad, dot, norm, cross, mix, mix3, smooth, clamp, rng, noise3, onb } from '../../../../tools/forms/math.mjs';
import { heap, solid, TONE } from './cell-room.mjs';

const { cos, sin, abs, max, min, PI } = Math, n1 = noise3(83);
export function far(F) {
  const h = heap(), R = rng(5150), had = [], UP = [0, 1, 0];
  // a soft shape along a line on the ball: strongest in its middle, nothing at its rim, lit from above; each a little nearer than the last
  const soft = (c, turn, long, wide, bend, col, k, r, seg) => {
    const [A, B] = onb(c), X = add(mul(A, cos(turn)), mul(B, sin(turn))), Y = cross(c, X), side = [-1, -0.52, 0, 0.52, 1], see = [0, 0.72, 1, 0.72, 0]; let row = null;
    for (let i = 0; i <= seg; i++) {
      const w = cos(PI * i / seg), t = -Math.sign(w) * abs(w) ** 0.8, end = Math.sqrt(max(0, 1 - abs(t) ** 2.6)), o = bend * (t * t - 0.4) * long + 0.12 * wide * n1(t * 1.7, r * 90, turn), q = side.map((e, j) => {
        const p = norm(add(add(c, mul(X, t * long)), mul(Y, o + e * wide * max(0.03, end)))), lit = clamp(0.72 + 0.50 * dot(Y, UP) * e + 0.35 * dot(X, UP) * t + 0.12 * n1(p[0] * 9, p[1] * 9, p[2] * 9), 0.15, 1.4);
        return h.put(mul(p, r), mul(col, lit), { move: 255 * k * see[j] * smooth(1, 0.45, abs(t)) });
      });
      if (row) for (let j = 0; j + 1 < q.length; j++) h.quad(row[j], row[j + 1], q[j + 1], q[j]); row = q;
    }
  };
  // (three sizes, the large ones first, the small ones into what is left; never two at one place)
  const TINT = [TONE.back, TONE.back, TONE.back2, F.lin('#3f8d7d'), F.lin('#3a6c7a')], UPTO = [56, 130, 185];
  for (let i = 0; i < 24000 && had.length < UPTO[2]; i++) {
    const g = i < 2500 && had.length < UPTO[0] ? 0 : i < 9000 && had.length < UPTO[1] ? 1 : 2, y = mix(-0.62, 1, R()), a = TAU * R(), q = Math.sqrt(1 - y * y), c = [q * cos(a), y, q * sin(a)], round = R() < 0.14, wide = [0.092, 0.068, 0.050][g] * (0.85 + 0.35 * R()), long = round ? wide * 1.05 : wide * (1.5 + 1.1 * R()), turn = TAU * R();
    const [A, B] = onb(c), X = add(mul(A, cos(turn)), mul(B, sin(turn))), balls = [-1, -0.5, 0, 0.5, 1].map(t => norm(mad(c, X, t * (long - 0.7 * wide)))); if (had.some(o => o.balls.some(b => balls.some(e => dot(b, e) > cos(0.80 * (wide + o.wide)))))) continue; had.push({ balls, wide });
    soft(c, turn, long, wide, 0.45 * (R() - 0.5), mul(round && R() < 0.6 ? mix3(TONE.lyso, TONE.back2, 0.3) : TINT[Math.floor(TINT.length * R())], 0.50 + 0.35 * R()), mix(0.26, 0.60, R()), 1 - 0.0006 * had.length, round ? 5 : [6, 5, 4][g]);
  }
  const m = solid(F, h, 6, 0); m.thick.fill(1); m.thickMax = 1; m.ao.fill(1); return m;
}
