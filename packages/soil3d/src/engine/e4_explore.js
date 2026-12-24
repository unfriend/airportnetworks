// ================================================================ EXPLORE ==
// Explore mode, a first version: the same one way, in your own hands. Zooming (the wheel, a pinch, the stick) goes along it, a chip goes to a place on it. Everything a set shows at a place is
// what the story shows there (storyState): there is nothing to keep in step.
//   X.way    where you are going, story seconds along the way; PX.at where you are (each device travels there by itself, at most WAY_FAST a second)
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['way', T('tab.way')]];
const WAY_END = STOPS.crowd + 8, WAY_FAST = 24, WAY_NOTCH = 14;   // (how far the hand may go; how fast one travels; story seconds a tenfold zoom by hand)
const PX = { at: -1, S: {}, sent: 0 };   // (each device's own)
const XDEF = {
  way: { first: STOPS.field, kind: 'num', num: { label: T('x.way'), min: 0, max: Math.round(WAY_END), step: .1, text: v => wideText(v) }, set: v => { X.way = v; } },
};
const COLLAB_V = 1;
const wideText = v => T('x.wide', scaleRound(2 * TRIP.pose(v).w));
const PANES = {
  way: () => [
    { sub: { page: T('x.way.page'), xr: T('x.way.xr') } },
    { chips: () => Object.keys(STOPS).map(k => ({ id: 'stop:' + k, label: T('ctl.' + k), on: Math.abs(X.way - STOPS[k]) < .3, act: () => { goTo(STOPS[k]); renderAll(); } })) },
    { field: 'way' },
    { note: T('x.way.note'), room: 40, lines: 3 },
  ],
};
//#use @explore-std
const goTo = v => { X.way = clamp(v, 0, WAY_END); };
// each frame of explore mode, after its params are eased and before the world is laid (e7_app.js): a zoom by hand is a step along the way; then on towards where one is going,
// and every param as the story has it there
function wayStep(S, dt) {
  if (PX.at < 0) PX.at = X.way;
  if (!orbit.to && Math.abs(orbit.cur[2] - 3.6) > 1e-4) { goTo(X.way + (XR.on ? .4 : 1) * WAY_NOTCH * Math.log10(3.6 / orbit.cur[2]));   // (a stick held in a headset: some 15 story seconds a second)
    orbit.cur[2] = 3.6; const n = performance.now(); if (n - PX.sent > 120) { PX.sent = n; syncNums(); } }
  const d = X.way - PX.at; PX.at = Math.abs(d) < .002 ? X.way : PX.at + Math.sign(d) * Math.min(Math.abs(d) * 2.6, WAY_FAST) * dt;
  const P = storyState(PX.at, PX.S); for (const n of DEFK) S[n] = P[n];
}
