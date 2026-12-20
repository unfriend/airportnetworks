// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds tabs
// of its own: an entry in TABS and its pane described once in PANES (the page's pane and the headset's both come from it),
// and what it picks as a field of XDEF, which X, the shared state and the panel's signature then take by themselves
// (tools/packages/AUTHORING.md, section 5). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) (what a field's
// param cannot say) and tabPicked(k), and drops a part it writes itself on the group's line (-name: a story with things to
// pick, -pickWith -pickPos -pickText -choosePick; packages/hello)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['circle', T('scene.circle'), T('scene.circle.about', num(EXRING_DATA.facts.people), num(EXRING_DATA.facts.knows))],
  ['ring', T('scene.ring'), T('scene.ring.about')],
];
const TABS = [['scenes', T('tab.scenes')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once: { <name>: { first, kind, in, ok, set,
// num, toggle, param } } (kind 'int', 'num', 'str' or 'bool', with '|null' where null is allowed; in: the values allowed;
// ok(x): a test; set(x, ui): its setter, ui true when changed here by hand (unstated: the value put into X)). A field may
// carry its control, said once: num, a slider (its ends also check a room's value), or toggle, a switch ('<its words>: on'
// or 'off'); and param, the set's param it drives in explore mode (a true or false as 1 or 0; or a function of the value,
// v => ({ <set>_<param>: ... })). PANES places each with a row { field: '<name>' } (tools/engine/SPEC.md, "Each control
// described once"). A pick would be a field too, as hello's two people: pick: { first: null, kind: 'int|null', ok: i => i <
// 60, set: i => selectPick(i, false) }
const XDEF = {
  size: { first: 1, kind: 'num', num: { label: () => T('x.size'), min: 0.5, max: 1.5, step: 0.05, text: v => Math.round(v * 100) + '%' }, param: 'ring_size' },
  short: { first: EXRING_DATA.SHOWN, kind: 'int', num: { label: () => T('x.short'), min: 0, max: EXRING_DATA.MAXS }, param: 'circle_short' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scenes when there are several, the scene's words and each of its controls), then XDEF's two controls, and
// the language switch where the story has more than one language (langRows: none with one)
const PANES = { scenes: () => [...sceneRows(),
  { field: 'short', when: () => X.scene === 'circle' },
  { big: () => T('x.steps', num1(EXRING_DATA.BY[X.short].avg)), when: () => X.scene === 'circle' },
  { field: 'size', when: () => X.scene === 'ring' }, ...langRows()] };
//#use @explore-std
