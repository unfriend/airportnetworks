//#extend -stats
// The default panel (tools/engine/defaults/e6_panels.js) with stats~3 (a value may take two lines, and a swatch) and
// explore mode's own part of its signature: what is each person's own and drawn all the same
const sigMainXS = () => [PX.miss, PX.job ? 1 : 0, PX.runs];
// the on-panel keyboard for searching genes (the shared drawKeyboard)
const KBD = { hint: () => T('kbd.hint'), get noun() { return T('kbd.noun'); }, get tip() { return T('kbd.tip'); }, row: { x: 156, px: 23, cut: 400 } };
//#use stats~3
// (what this story's rows draw with, named here so that the build has nothing to add: the search row's and the lists')
//#use searchField KROWS drawKeyboard drawList
