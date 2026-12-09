// ================================================================ EXPLORE ==
// Explore mode: the cell (a set) with the Cell tab: one place shown alone, the membranes and the move as switches, and the
// protein selected (the group @cell-pane: tools/engine/SPEC.md, "The cell (S1)"), page and headset alike; pointing at a
// protein names it, pressing it selects it (the four pick parts the group brings, in place of @explore-std's stubs, which
// the last line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard
// story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use @cell-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Cell tab's rows are the
// engine's own words (cellRows), in English
const SCENES = [
  ['cell', T('scene.cell'), T('scene.cell.about')],
];
// (the Cell tab's key, parts, is not the set's name, which tools/packages/new.mjs puts in for cell: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['parts', T('tab.parts')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Cell tab's fields (each optional: the
// tab shows a control only where its field is here), each carried into the cell set's params in explore mode (param): one
// place shown alone (cellIso: a place's key, '' all), the protein selected (cellSel: its number in the data's list, -1
// none; a press sets it by hand), the membranes (cellShell, a switch) and the move (cellMove, a switch: the move eases
// through, a function of its param, so it plays forward when switched on and back when off)
const XDEF = {
  cellIso: { first: '', kind: 'str', ok: cellOk.place, param: v => ({ cell_iso: CELLK.ix(v) }) },
  cellSel: { first: -1, kind: 'int', ok: cellOk.prot, param: 'cell_sel' },
  cellShell: { first: true, kind: 'bool', toggle: () => T('x.cellShell'), param: 'cell_shell' },
  cellMove: { first: false, kind: 'bool', toggle: () => T('x.cellMove'), param: 'cell_move' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Cell tab's rows (cellRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], parts: cellRows };
// params that pick something by number jump to their new value instead of easing: the place shown alone and the protein
// selected
const STEP = new Set(['cell_iso', 'cell_sel']);
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
