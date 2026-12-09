// ================================================================ EXPLORE ==
// Explore mode: the island (a set) with the Sources tab: the number picked and where it comes from, the fields, the sources
// and the source picked (the group @data-pane: tools/engine/SPEC.md, "Data and sources (S5)"), page and headset alike;
// pointing at a column names its number and its source, pressing it picks it (the four pick parts the group brings, in
// place of @explore-std's stubs, which the last line drops with STEP). The rest is shared: the group @explore-std, last
// (tools/engine/SPEC.md, "The standard story and explore mode"); a story adds to it with functions of its own,
// exploreMore(tg, c) and tabPicked(k)
//#use @data-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Sources tab's rows are
// the engine's own words (dataRows), in English, the sources' and the fields' the data's
const SCENES = [
  ['island', T('scene.island'), T('scene.island.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['sources', T('tab.sources')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Sources tab's fields (each optional: the
// tab shows a control only where its field is here): the number picked, by its field (dataField: its key, '' none), item
// (dataIx, -1 none: carried into the set's selection, param) and column (dataCol: a month, -1 none), and the source picked
// (dataSrc: its id, '' none). The month shown (month: a slider, 1 to 12, the data's names of the months) and the year
// instead (year: a switch), each carried into the set's params in explore mode (param), so a shared room sees the same
const XDEF = {
  dataField: { first: '', kind: 'str', ok: dataOk.field },
  dataIx: { first: -1, kind: 'int', ok: dataOk.item, param: 'island_sel' },
  dataCol: { first: -1, kind: 'int', ok: dataOk.col },
  dataSrc: { first: '', kind: 'str', ok: dataOk.source },
  month: { first: 1, kind: 'int', num: { label: () => T('x.month'), min: 1, max: 12, step: 1, text: v => LOOK.colName('rain', v - 1) }, param: v => ({ island_month: v - 1 }) },
  year: { first: false, kind: 'bool', toggle: () => T('x.year'), param: 'island_year' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows, the month and the
// year, with the language switch where the story has more than one language (langRows: none with one), and the Sources
// tab's rows (dataRows)
const PANES = { scenes: () => [...sceneRows(), { field: 'month' }, { field: 'year' }, ...langRows()], sources: dataRows };
// params that pick something by number jump to their new value instead of easing: the gauge selected
const STEP = new Set(['island_sel']);
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
