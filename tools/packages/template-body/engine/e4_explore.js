// ================================================================ EXPLORE ==
// Explore mode: the body (a set) with the Body tab: one body system shown alone, the scan on or off, the organ selected and
// brought out (the group @body-pane: tools/engine/SPEC.md, "The body (S3)"), page and headset alike; pointing at an organ
// names it, pressing it selects it (the four pick parts the group brings, in place of @explore-std's stubs, which the last
// line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and
// explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use @body-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Body tab's rows are the
// engine's own words (bodyRows), in English
const SCENES = [
  ['body', T('scene.body'), T('scene.body.about')],
];
// (the Body tab's key, organs, is not the set's name, which tools/packages/new.mjs puts in for body: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['organs', T('tab.organs')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Body tab's fields (each optional: the tab
// shows a control only where its field is here), each carried into the body set's params in explore mode (param): one body
// system alone (bodySys: its key, '' all; the others' organs ghosts), the organ selected (bodySel: its number in the data's
// list, -1 none; a press sets it by hand), the scan (bodyScan, a switch) and the selected organ brought out (bodyFocus, a
// switch: it eases out of the body and back, a function of its param)
const XDEF = {
  bodySys: { first: '', kind: 'str', ok: bodyOk.sys, param: v => ({ body_sys: BODYK.sysIx(v) }) },
  bodySel: { first: -1, kind: 'int', ok: bodyOk.organ, param: 'body_sel' },
  bodyScan: { first: true, kind: 'bool', toggle: () => T('x.bodyScan'), param: 'body_scan' },
  bodyFocus: { first: false, kind: 'bool', toggle: () => T('x.bodyFocus'), param: 'body_focus' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Body tab's rows (bodyRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], organs: bodyRows };
// params that pick something by number jump to their new value instead of easing: the system shown alone, the organ
// selected
const STEP = new Set(['body_sys', 'body_sel']);
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
