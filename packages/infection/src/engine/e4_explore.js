// ================================================================ EXPLORE ==
// Explore mode: the same one way, in your own hands. Zooming (the wheel, a pinch, the stick) goes along it, a chip goes to a place on it, and at each place
// its cut can be tried. Everything a set shows at a place is what the story shows there (storyState): there is nothing to keep in step.
//   X.way    where you are going, story seconds along the way; PX.at where you are (each device travels there by itself, at most WAY_FAST a second)
//   X.mask, X.air, X.anti, X.alarm    the cuts, each one param of its place
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['way', T('tab.way')], ['cuts', T('tab.cuts')]];
const WAY_END = STOPS.ring + 4, WAY_FAST = 26, WAY_NOTCH = 60;   // (how far the hand may go; how fast one travels; story seconds a tenfold zoom by hand)
const PX = { at: -1, cut: {}, S: {}, sent: 0 };   // (each device's own)
// the cuts: [its field, its param, how far it goes: the virus stays, covered, where the story lets it drift off]
const CUTS = [['mask', 'hall_mask'], ['air', 'hall_air'], ['anti', 'virus_anti', .76], ['alarm', 'carpet_alarm']];
const setCut = (k, at) => (v, ui) => { X[k] = v; if (ui) { if (v) goTo(STOPS[at]); sfxAct('step', 'trip', null); renderAll(); } };
const XDEF = {
  way: { first: STOPS.globe, kind: 'num', num: { label: T('x.way'), min: 0, max: Math.round(WAY_END), step: .1, text: v => wideText(v) }, set: v => { X.way = v; } },
  mask: { first: false, kind: 'bool', toggle: T('x.mask'), set: setCut('mask', 'hall') },
  air: { first: false, kind: 'bool', toggle: T('x.air'), set: setCut('air', 'hall') },
  anti: { first: false, kind: 'bool', toggle: T('x.anti'), set: setCut('anti', 'door') },
  alarm: { first: false, kind: 'bool', toggle: T('x.alarm'), set: setCut('alarm', 'ring') },
};
const COLLAB_V = 1;
const wideText = v => T('x.wide', RULER.round(2 * TRIP.pose(v).w));
const PANES = {
  way: () => [
    { sub: { page: T('x.way.page'), xr: T('x.way.xr') } },
    { chips: () => Object.keys(STOPS).map(k => ({ id: 'stop:' + k, label: T('ctl.' + k), on: Math.abs(X.way - STOPS[k]) < .3, act: () => { goTo(STOPS[k]); renderAll(); } })) },
    { field: 'way' },
    { note: T('x.way.note'), room: 40, lines: 3 },
  ],
  cuts: () => [
    { sub: T('x.cuts.sub') },
    { head: T('x.head.hall') }, { field: 'mask' }, { field: 'air' }, { head: T('x.head.door') }, { field: 'anti' }, { head: T('x.head.ring') }, { field: 'alarm' },
    { note: T('x.cuts.note'), room: 40, lines: 3 },
  ],
};
//#use @explore-std
const goTo = v => { X.way = clamp(v, 0, WAY_END); };
// On a page the whole Earth, round or laid out flat, stands in the part of the picture that is free: beside the panel or over it, under the top bar, over the ruler, and left of the
// ladder where there is width for both; where there is not, the ladder steps back, as it does on the story's flat map, whose rings have their own kilometres. By where one is on
// the way and the page's size alone, so nothing is left over anywhere else (TRIP.room; the view's own place is e2_scene.js, resize). In the story (story: true) only on a phone held sideways,
// where the shared view leaves the Earth a third of the height: as large there as the title and the subtitles let it
const EARTH = { ball: 6.88e6, flat: 2e7, days: .26, off: [0, .056] };   // (how wide it looks, metres either side of its middle: the ball with its glow, the flat sheet, how much smaller that of the days; where the sheet's middle lies off the view's, view units)
const wayLying = () => !!GL.bare && window.innerHeight < 500 && window.innerWidth > window.innerHeight;
function wayRoom(at, S, story) {
  const w = window.innerWidth, h = window.innerHeight, O = TRIP.room, p = TRIP.pose(Math.max(0, at)), side = GL.wide && !GL.bare; O.on = story && !wayLying() ? 0 : RULER.ss(p.lw, 6.6, 6.85); O.hide = 0;
  if (!O.on) { O.k = 1; O.x = O.y = 0; return O; }
  const flat = S.globe_flat || 0, px = h / 2 / (Math.tan(GL.camera.fov * D2R / 2) * 3.6 * GL.fit * narrowK()), r = (EARTH.ball + (EARTH.flat * (1 - EARTH.days * (S.globe_fold || 0)) - EARTH.ball) * flat) / p.w * px;
  const pr = LRECT.pr, open = !side && pr && pr.width > 0, big = w >= 640 && h >= 500, foot = big && !open ? h - 94 : Math.min(open ? pr.top : h, LRECT.bar || h) - 16, x0 = side ? pr.right + 20 : 10, x1 = w - (side ? 20 : 10), y0 = 56, y1 = foot - (story ? 56 : 44);
  const fit = x => Math.max(40, Math.min(x - x0, y1 - y0) / 2), lad = TRIP.ladder && !story ? TRIP.ladder - 12 : 0, both = lad > 0 && fit(lad) > .85 * fit(x1), R = fit(both ? lad : x1), k = clamp(r / R, .4, 4), X = (x0 + (both ? lad : x1)) / 2, Y = (y0 + y1) / 2;
  O.k = Math.pow(k, O.on); O.hide = both ? 0 : O.on; O.ry = h - Math.min(foot, big ? foot : Y + R + 44);
  O.x = O.on * (X - (side ? .64 : .5) * w - EARTH.off[0] * flat * px / k); O.y = O.on * (Y - (GL.bare ? .45 : side ? .5 : .29) * h - EARTH.off[1] * flat * px / k); return O;
}
const _wv = [];   // (frameView's, e7_app.js, kept: no array a frame, and the view it is given is never written)
// the picture shifted by so much, CSS px, from where the page has it (resize); and back again
function wayShift(x, y) {
  const O = TRIP.room; if (!x && !y && !O.set) return; O.set = !!(x || y); const w = window.innerWidth, h = window.innerHeight;
  GL.camera.setViewOffset(w, h, (GL.wide && !GL.bare ? -.14 * w : 0) - x, (GL.bare ? .05 : GL.wide ? 0 : .21) * h - y, w, h);
}
// each frame of explore mode, after its params are eased and before the world is laid (e7_app.js): a zoom by hand is a step along the way; then on towards where one is going,
// and every param as the story has it there, the cuts on top
function wayStep(S, dt) {
  if (PX.at < 0) PX.at = X.way;
  if (!orbit.to && Math.abs(orbit.cur[2] - 3.6) > 1e-4) { goTo(X.way + (XR.on ? .4 : 1) * WAY_NOTCH * Math.log10(3.6 / orbit.cur[2]));   // (a stick held in a headset: some 15 story seconds a second)
    orbit.cur[2] = 3.6; const n = performance.now(); if (n - PX.sent > 120) { PX.sent = n; syncNums(); } }
  const d = X.way - PX.at; PX.at = Math.abs(d) < .002 ? X.way : PX.at + Math.sign(d) * Math.min(Math.abs(d) * 2.6, WAY_FAST) * dt;
  const P = storyState(PX.at, PX.S); for (const n of DEFK) S[n] = P[n];
  const k = 1 - Math.exp(-dt * 2.2);
  for (const [f, p, top = 1] of CUTS) { const c = PX.cut[f] = (PX.cut[f] || 0) + ((X[f] ? 1 : 0) - (PX.cut[f] || 0)) * k; if (c > .001) S[p] = Math.max(S[p], c * top); }
  if (PX.cut.alarm > .001) S.carpet_ring += (.35 - S.carpet_ring) * PX.cut.alarm;
}
