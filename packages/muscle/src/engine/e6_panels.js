//#extend film
// explore mode's own part of the panel's signature: what is each person's own and drawn all the same
const sigMainXS = () => [PX.miss, PX.job ? 1 : 0, PX.runs];
// the on-panel keyboard for searching genes (the shared drawKeyboard)
const KBD = { hint: () => T('kbd.hint'), get noun() { return T('kbd.noun'); }, get tip() { return T('kbd.tip'); }, row: { x: 156, px: 23, cut: 400 } };
// (what this story's rows draw with, named here so that the build has nothing to add: the search row's and the lists')
//#use searchField KROWS drawKeyboard drawList
