// ================================================================ EXPLORE ==
// Explore mode: the same way, in your own hands. Zooming goes along it, a chip goes to a place on it (the script's stops), and each place looks as the story has it there.
// Three controls: the colour of the lamp over the leaf, how much chlorophyll is left in it, and full sun, in which the protein lets the light go as warmth.
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['way', T('tab.way')]];
const HAND = wayHand({ label: T('x.way') });   // (along the way: its slider, its chips, the wheel and the stick)
const LAMPS = ['white', 'blue', 'red', 'green'], LAMPCOL = ['#f4f1e6', '#6f8dff', '#ff6a55', '#58d566'];   // (plate_lamp: its number)
const STEP = new Set(['plate_lamp']);                                                      // (it jumps: nothing lies between two lamps)
const XDEF = {
  way: { first: STOPS.light, kind: 'num', num: HAND.num, set: HAND.set },
  lamp: { first: 0, kind: 'int', in: [0, 1, 2, 3], param: 'plate_lamp' },
  chl: { first: 100, kind: 'int', num: { label: T('x.chl'), min: 0, max: 100, step: 5, col: '#58d566', text: v => T('x.pc', v) }, param: 'plate_chl' },
  full: { first: false, kind: 'bool', toggle: () => T('x.full'), param: 'plate_full' },
};
const COLLAB_V = 2;   // (one more whenever XDEF's fields change once people use the story: the build says when)
function setLamp(v) { X.lamp = v; sfxAct('pick', 'trip', 'origin'); renderAll(); }
const PANES = {
  way: () => [
    { sub: { page: T('x.way.page'), xr: T('x.way.xr') } },
    { chips: HAND.stops }, { field: 'way' },
    { head: T('x.lamp'), chips: () => LAMPS.map((c, i) => ({ id: 'lamp:' + c, label: T('x.lamp.' + c), col: LAMPCOL[i], on: X.lamp === i, act: () => setLamp(i) })) },
    { note: T('x.lamp.note'), room: 40, lines: 3 },
    { field: 'chl' },
    { note: T('x.chl.note'), room: 40, lines: 3 },
    { field: 'full' },
    { note: T('x.full.note'), room: 40, lines: 3 },
  ],
};
//#use @explore-std -STEP
