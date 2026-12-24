//#extend -stats
// The default panel (tools/engine/defaults/e6_panels.js) with stats~3 (a value may take two lines: a group's name) and
// explore mode's own part of its signature: what is each person's own and drawn all the same
const sigMainXS = () => [XR.pf, XR.pt, XR.pick, PX.err, PX.miss, PX.path ? PX.path.length : 0];
// the on-panel keyboard for searching proteins (the shared drawKeyboard): two symbols with TO between them are a route
const KBD = {
  hint: () => T('kbd.hint'), get noun() { return T('kbd.noun'); }, get tip() { return T('kbd.tip'); }, row: { x: 156, px: 23, cut: 400 }, space: true,
  pair: { test: /\s(to|-|>)\s/i, get say() { return T('kbd.pair'); }, get label() { return T('kbd.go'); }, go(q) { XR.kbd.open = false; XR.kbd.q = ''; runQuery(q); } },
};
//#use stats~3
// (what this story's rows draw with, named here so that the build has nothing to add: the search row's and the list's)
//#use searchField KROWS drawKeyboard drawList drawEnds
