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
// the corners of all that lies between a head that moves so much and the panel, seen from the focus
const CORNERS = (() => {
  const T = TEXT, l = Math.hypot(T.at[0], T.at[2]), u = [-T.at[2] / l, 0, T.at[0] / l], s = [-1, 1], from = p => [p[0], p[1] + SEAT.below, p[2] + SEAT.ahead];
  return [...s.flatMap(a => s.flatMap(b => s.map(c => [a * T.sway, b * T.sway, c * T.sway]))), ...s.flatMap(a => [T.top, T.foot].map(h => [T.at[0] + a * T.hw * u[0], T.at[1] + h, T.at[2] + a * T.hw * u[2]]))].map(p => norm(from(p)));
})();
// the wedge's sides: the planes through the focus and two corners that leave all others on one side
const SIDES = CORNERS.flatMap(a => CORNERS.filter(b => b !== a).map(b => ({ a, b, n: cross(a, b) }))).filter(e => Math.hypot(...e.n) > 1e-6).map(e => ({ ...e, n: norm(e.n) })).filter(e => CORNERS.every(c => dot(c, e.n) > -1e-9));
// how far (radians) the ray from the focus through p passes the wedge by; under 0: how deep inside it runs. In whatever unit p is
export function offText(p) {
  const d = norm(p); let deep = 9, by = 9;
  for (const { a, b, n } of SIDES) {
    const h = dot(d, n); deep = Math.min(deep, h); const q = sub(d, n.map(v => v * h)), on = dot(cross(a, q), n) >= 0 && dot(cross(q, b), n) >= 0;
    by = Math.min(by, on ? Math.abs(Math.asin(clamp(h, -1, 1))) : Math.acos(clamp(Math.max(dot(d, a), dot(d, b)), -1, 1)));
  }
  return deep >= 0 ? -by : by;
}
// does a ball of radius r round p, in the same unit, keep out of it, by `by` radians more?
export const freeText = (p, r = 0, by = .02) => offText(p) > Math.asin(Math.min(1, r / Math.max(1e-9, Math.hypot(...p)))) + by;
