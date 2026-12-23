//#extend
// The default headset parts (tools/engine/defaults/e5_xr.js), and how large each scene stands: a set says so itself (its `xr`, in its own file):
//   in     how far it has gone from the page's view to the seat, 0 to 1 (the set's own update writes it; unstated: 1)
//   over   1 while its seat counts whole though another scene is on show with it (the hall comes in inside the ovary's own hollow; unstated: 0)
//   unit   metres a unit while you sit inside it (with seat: the view whose place is where you sit)      most   the largest it may stand, metres a unit
// A set without one follows the shared law, a quarter larger, levelling off at XR_MOST so that a close view brings nothing nearer than 0.35 m to where you
// sat as the scene was placed (src/seat.mjs measures it).
const XR_MOST = 0.7;
const xrMost = () => { let m = 0, w = 0; for (const k of SET_ORDER) { const S = GL.sets[k]; if (!S || !S.group.visible) continue; const a = S.uA.value; m += a * ((S.xr && S.xr.most) || XR_MOST); w += a; } return w > .01 ? m / w : XR_MOST; };
const xrSize = d => Math.pow(Math.pow(1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(xrMost(), -6), -1 / 6);
// You sit inside the follicle, the ring of people and the forest: the view the set names is where your head was as the scene was placed. Its share (XR.inW)
// comes with the set and goes with it, so the change of size happens while the one scene hands over to the other
//#use xrStandIn
let XR_IN = 1.6;
function xrStand() {
  let best = null, a = 0, all = 0; for (const k of SET_ORDER) { const S = GL.sets[k]; if (!S || !S.group.visible) continue; const x = S.uA.value; all += x; if (S.xr && S.xr.seat && x > a) { a = x; best = S; } }
  const w = best ? Math.max(a / Math.max(all, .01), a * (best.xr.over || 0)) : 0; XR.inW = w * w * (3 - 2 * w) * (best && best.xr.in !== undefined ? best.xr.in : 1); if (!(XR.inW > .001)) return null; XR_IN = best.xr.unit; return best.cam[best.xr.seat];
}
