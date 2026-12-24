// Where you sit in a headset, and the story's panel before you: the one rule of layout every scene keeps (src/SPEC.md, section 3). The fall grows
// about the focus, so a piece moves outwards along its own ray from there; one whose ray goes between your eyes and the panel would lie
// across the words at some moment. So nothing stands in that wedge of directions: `offText`. What stands behind the panel or beside it is no matter.
// Lengths in metres from your eyes, x right, y up, z behind you, as the engine places both (tools/engine/e5_xr.js, xrSetup; DIVE.seat in
// sets/dive.js); test-dive3.mjs holds the numbers to theirs, shot.mjs --text looks whether anything is there.
import { sub, dot, cross, norm, clamp } from '../../../../tools/forms/math.mjs';
export const SEAT = { below: .7, ahead: 1.2 };
// at: the panel's middle; hw: half its width; top, foot: from its middle up to its top and down to the foot of the bar of buttons under it; bar: that
// bar's top; sway: how far your head goes to each side without your knowing
export const TEXT = { at: [-.56, .04, -.86], hw: .31, top: .3633, bar: -.3753, foot: -.4819, sway: .1 };
// The ladder of sizes with its names and the ruler (SCALE.xr in sets/scale.js) hang on your other side, further out than the panel and as far off, drawn over everything: a thing nearer than
// they are would be seen behind them, though both your eyes say it is before them. In metres from your eyes, turned to you and leaning back; its outline in its own plane (x, y)
export const BLOCK = { at: [.4925, -.18, -.8886], lean: -.2, line: [[-.135, .21], [.125, .21], [.125, -.2], [.112, -.262], [-.112, -.262], [-.135, -.205]], sway: .07 };
// (the ladder stood nearer the middle until 24 December 2026. That place is kept free as well: nothing stands close on the right of what the words tell of, and the DNA lies as it did)
const BESIDE = { at: [.4666, -.1514, -.9024], lean: -.21, line: [[-.150, .29], [-.043, .29], [.24, -.03], [.24, -.175], [.17, -.295], [-.17, -.295]], sway: .07 };
// a wedge: all that lies between a head that moves so much and what hangs there, seen from the focus. Gives how far (radians) the ray from the focus through p
// passes it by; under 0: how deep inside it runs. In whatever unit p is
function wedge(pts, sway) {
  const s = [-1, 1], C = [...s.flatMap(a => s.flatMap(b => s.map(c => [a * sway, b * sway, c * sway]))), ...pts].map(p => norm([p[0], p[1] + SEAT.below, p[2] + SEAT.ahead]));
  // its sides: the planes through the focus and two corners that leave all others on one side
  const SIDES = C.flatMap(a => C.filter(b => b !== a).map(b => ({ a, b, n: cross(a, b) }))).filter(e => Math.hypot(...e.n) > 1e-6).map(e => ({ ...e, n: norm(e.n) })).filter(e => C.every(c => dot(c, e.n) > -1e-9));
  return p => {
    const d = norm(p); let deep = 9, by = 9;
    for (const { a, b, n } of SIDES) {
      const h = dot(d, n); deep = Math.min(deep, h); const q = sub(d, n.map(v => v * h)), on = dot(cross(a, q), n) >= 0 && dot(cross(q, b), n) >= 0;
      by = Math.min(by, on ? Math.abs(Math.asin(clamp(h, -1, 1))) : Math.acos(clamp(Math.max(dot(d, a), dot(d, b)), -1, 1)));
    }
    return deep >= 0 ? -by : by;
  };
}
export const offText = (() => { const T = TEXT, l = Math.hypot(T.at[0], T.at[2]), s = [-1, 1]; return wedge(s.flatMap(a => [T.top, T.foot].map(h => [T.at[0] - a * T.hw * T.at[2] / l, T.at[1] + h, T.at[2] + a * T.hw * T.at[0] / l])), T.sway); })();
const flat = ({ at, lean, line, sway }) => { const l = Math.hypot(at[0], at[2]), c = Math.cos(lean), s = Math.sin(lean); return wedge(line.map(([x, y]) => [at[0] - x * at[2] / l - y * s * at[0] / l, at[1] + y * c, at[2] + x * at[0] / l - y * s * at[2] / l]), sway); };
export const offBlock = flat(BLOCK), offBeside = flat(BESIDE);
// does a ball of radius r round p, in the same unit, keep out of the one, or of both, by `by` radians more?
const wide = (p, r) => Math.asin(Math.min(1, r / Math.max(1e-9, Math.hypot(...p))));
export const freeText = (p, r = 0, by = .02) => offText(p) > wide(p, r) + by;
export const freeSeat = (p, r = 0, by = .02) => Math.min(offText(p), offBlock(p), offBeside(p)) > wide(p, r) + by;
