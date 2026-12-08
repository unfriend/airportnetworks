// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds tabs
// of its own: an entry in TABS and its pane described once in PANES (the page's pane and the headset's both come from it),
// and what it picks as a field of XDEF, which X, the shared state and the panel's signature then take by themselves
// (tools/packages/AUTHORING.md, section 5). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) (its fields carried
// into the sets' params) and tabPicked(k), and drops a part it writes itself on the group's line (-name: a story with
// things to pick, -pickWith -pickPos -pickText -choosePick; packages/hello)
// the scenes: [set, name, words]; each a set of build.mjs's list
const SCENES = [
  ['earth', 'Earth', 'The Earth, the globe template\'s set. Drag to turn it; pick a view.'],
];
const TABS = [['scenes', 'Scene']];
// the shared state beyond the tab, the scene and the sets' controls, each field once: { <name>: { first, kind, in, ok, set } }
// (kind 'int', 'num', 'str' or 'bool', with '|null' where null is allowed; in: the values allowed; ok(x): a test; set(x):
// its setter, called as a room's state arrives (unstated: the value put into X)). None yet: a pick would be, as hello's
// two people, pick: { first: null, kind: 'int|null', ok: i => i < 60, set: i => selectPick(i, false) }
const XDEF = {};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scenes when there are several, the scene's words and each of its controls)
const PANES = { scenes: sceneRows };
//#use @explore-std
