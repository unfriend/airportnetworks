// ================================================================ EXPLORE ==
// Explore mode: the proteins (a set) with the Protein tab: one protein lit in the crowd or shown alone, its distance, and the
// molecule selected (the group @prot-pane: tools/engine/SPEC.md, "Proteins (S2)"), page and headset alike; pointing at a
// molecule names its protein, pressing it selects it (the four pick parts the group brings, in place of @explore-std's
// stubs, which the last line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use @prot-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Protein tab's rows are the
// engine's own words (protRows), in English
const SCENES = [
  ['prot', T('scene.prot'), T('scene.prot.about')],
];
// (the Protein tab's key, protein, is not the set's name, which tools/packages/new.mjs puts in for prot: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['protein', T('tab.protein')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Protein tab's fields (each optional: the
// tab shows a control only where its field is here), each carried into the protein set's params in explore mode (param):
// one protein (protKind: its key, '' all: lit in the crowd, and the one shown alone), the molecule selected (protSel: its
// number in the crowd, -1 none; a press sets it by hand), one protein alone (protOne, a switch: the crowd hidden while it is
// on) and its distance (protLook, a slider: 0 far, its coarse balls; 1 middle, its surface; 2 near, each residue a ball)
const XDEF = {
  protKind: { first: '', kind: 'str', ok: protOk.kind, param: v => protKindP('prot', v) },
  protSel: { first: -1, kind: 'int', ok: protOk.mol, param: 'prot_sel' },
  protOne: { first: false, kind: 'bool', toggle: () => T('x.protOne'), param: v => ({ prot_one: v ? 1 : 0, prot_open: v ? 0 : 1 }) },
  protLook: { first: 1, kind: 'num', num: { label: () => T('x.protLook'), min: 0, max: 2, step: 0.05, text: v => T(v < 0.5 ? 'x.far' : v < 1.5 ? 'x.mid' : 'x.near') }, param: 'prot_look' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Protein tab's rows (protRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], protein: protRows };
// params that pick something by number jump to their new value instead of easing: the protein lit and the one shown alone,
// the molecule selected
const STEP = new Set(['prot_kind', 'prot_hero', 'prot_sel', 'prot_chain']);
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
