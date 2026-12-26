// ================================================================ EXPLORE ==
// Explore mode: the same way, in your own hands. Zooming goes along it, a chip goes to a place on it (the script's stops), and each place
// looks as the story has it there. CHANGE: your controls, each a field of XDEF, a row of PANES and a line in more().
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['way', T('tab.way')]];
const HAND = wayHand({ label: T('x.way'), more(S, dt) { PX.o2 += (X.o2 - PX.o2) * (1 - Math.exp(-3 * dt)); S.globin_o2 = PX.o2; } });
const PX = { o2: 0 };   // (how full the seats are on this device now: they fill and empty softly)
const XDEF = {
  way: { first: STOPS.seats, kind: 'num', num: HAND.num, set: HAND.set },
  o2: { first: 4, kind: 'num', num: { label: T('x.o2'), min: 0, max: 4, step: 1, text: v => T('x.of', v, FACTS.seats) } },
};
const COLLAB_V = 1;   // (one more whenever XDEF's fields change once people use the story: the build says when)
const PANES = {
  way: () => [
    { sub: { page: T('x.way.page'), xr: T('x.way.xr') } },
    { chips: HAND.stops }, { field: 'way' }, { field: 'o2' },
    { note: T('x.o2.note'), room: 40, lines: 3 },
  ],
};
//#use @explore-std
