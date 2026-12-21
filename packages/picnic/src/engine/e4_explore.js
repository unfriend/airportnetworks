// ================================================================ EXPLORE ==
// Explore mode: the picnic as one scene, in two tabs: Scene (the page's views, what is in it, the credit) and Look (this
// device's own look: full or plain, the grass, the skin's pores, the far park). The rest is shared: the group
// @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"; tools/packages/AUTHORING.md, section 5)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['meadow', T('scene.meadow'), T('scene.meadow.about')],
];
// two tabs: the scene (its page views, what is in it, the credit) and the look, this device's own (never in the state)
const TABS = [['scenes', T('tab.scenes')], ['look', T('tab.look')]];
// the shared state beyond the tab, the scene and the sets' controls: nothing (the picnic has no outcome of its own to
// share: the template's state as it is; tools/engine/SPEC.md, "XDEF")
const XDEF = {};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// The Look tab: this device's look (PLOOK.X, sets/look.js: the whole look full or plain, the grass, the skin's pores, the
// far park), read every frame through the bench's A/B switch (a bench job overrides it for its run). Never in
// collab.state(), XDEF or a room key: each person judges the look on their own device. [field, words, [value, words]]
const LOOK_ROWS = [
  ['look', 'x.look', [['full', 'x.look.full'], ['plain', 'x.look.plain']]],
  ['grass', 'x.grass', [[1, 'x.grass.full'], [0.5, 'x.grass.half'], [0, 'x.grass.none']]],
  ['detail', 'x.detail', [[1, 'x.on'], [0, 'x.off']]],
  ['far', 'x.far', [[1, 'x.on'], [0, 'x.off']]],
];
function setLook(k, v) {
  if (PLOOK.X[k] === v) return;
  PLOOK.X[k] = v; PLOOK.last = -1;   // (the switches read again at the next frame)
  renderAll();
}
// what the headset panel's signature adds: this device's look, so the panel is drawn again when it changes
const sigMainXS = () => LOOK_ROWS.map(([k]) => PLOOK.X[k]);
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scene's words and its views, the views on the page only: in a headset you stand where you stand), what
// is in it (its numbers from the data) and the credit, then the language switch where the story has more than one
// language (langRows: none with one). The Look tab: one row of chips a switch, this device's own
const PANES = {
  scenes: () => [
    ...sceneRows().map(r => (r.ctl ? Object.assign({}, r, { only: 'page' }) : r)),
    { note: T('x.in', num(FACTS.tufts), num(PICNIC_DATA.PLANTS.daisies), num(PICNIC_DATA.PLANTS.clover)), room: 60, lines: 5 },
    { note: T('x.credit'), room: 60, lines: 3 },
    ...langRows(),
  ],
  look: () => [
    { sub: T('x.look.sub'), px: 23, lines: 2, gap: 12 },
    ...LOOK_ROWS.map(([k, w, opts]) => ({ head: T(w), chips: () => opts.map(([v, n]) => ({ id: `look:${k}:${v}`, label: T(n), on: PLOOK.X[k] === v, act: () => setLook(k, v) })), px: 22, h: 52, gap: 12 })),
    { note: T('x.look.note'), room: 60, lines: 3 },
  ],
};
//#use @explore-std
