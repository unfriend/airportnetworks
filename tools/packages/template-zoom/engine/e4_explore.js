// ================================================================ EXPLORE ==
// Explore mode: the zoom (a set) with the Zoom tab: the levels as chips (each takes the view there, gliding at a scale's
// pace), the view's size as a slider (its words the scale bar's), what is across the view and the thing selected on the
// level on show (the group @zoom-pane: tools/engine/SPEC.md, "The zoom across scales (S4)"), page and headset alike;
// pointing at an organ, a protein of the cell or a molecule of the crowd names it, pressing it selects it (the four pick
// parts the group brings, in place of @explore-std's stubs, which the last line drops with STEP). The rest is shared: the
// group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"); a story adds to it with functions
// of its own, exploreMore(tg, c) and tabPicked(k)
//#use @zoom-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Zoom tab's rows are the
// engine's own words (zoomRows), in English
const SCENES = [
  ['zoom', T('scene.zoom'), T('scene.zoom.about')],
];
// (the Zoom tab's key, scales, is not the set's name, which tools/packages/new.mjs puts in for zoom: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['scales', T('tab.scales')]];
// the slider's ends, from the levels' sizes (sets/zoom.js: XDEF is read before the set is made)
const ZOOM_RANGE = ZOOMK.range(ZOOM.levels, ZOOM);
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Zoom tab's fields (each optional: the tab
// shows a control only where its field is here), each carried into the zoom set's params in explore mode (param): the
// view's size (zoomZ: log10 of the metres across the view, a slider whose words are the scale bar's; explore mode first
// shows the one protein where the story ends: -8.14 is log10 of 4.6 nm, plus 0.2, the last level's home) and the thing selected (zoomSel: [level, thing],
// [-1, -1] none; a press sets it by hand; zoomSelP gives it to that level's own <level>_sel, the others' -1)
const XDEF = {
  zoomZ: { first: -8.14, kind: 'num', num: { label: () => T('x.zoomZ'), min: ZOOM_RANGE[0], max: ZOOM_RANGE[1], step: 0.05, text: v => ZOOMK.words(Math.pow(10, v)) },
    ok: zoomOk.z, param: 'zoom_z' },
  zoomSel: { first: [-1, -1], kind: 'int[]', ok: zoomOk.sel, param: v => zoomSelP(v) },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Zoom tab's rows (zoomRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], scales: zoomRows };
// params that pick something by number, or that the zoom set eases itself, jump to their new value instead of easing: the
// view's size (the zoom set glides to it at a scale's pace), the glide, and the levels' own step params (a system, an organ,
// a place, a protein, a chain, a kind, a molecule), the one protein's as the crowd's
const STEP = new Set(['zoom_z', 'zoom_glide', 'body_sys', 'body_sel', 'cell_iso', 'cell_sel', 'prot_hero', 'prot_chain', 'prot_kind', 'prot_sel',
  'mol_hero', 'mol_chain', 'mol_kind', 'mol_sel']);
// the Zoom tab kept up to date while the view glides by itself (a chip pressed, the slider, a shared room's view): its words
// and the chip lit taken again at most four times a second, the page's panes written again then and the headset's panel
// drawn again (zoomTick, each frame of explore mode; zoomPanelSig, the headset panel's signature), never a frame
function exploreMore() { zoomTick(); }
const sigMainXS = () => zoomPanelSig();
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
