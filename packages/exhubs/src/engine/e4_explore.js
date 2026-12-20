// ================================================================ EXPLORE ==
// Explore mode: the network (a set) with the Network tab, the viewer's controls as rows (the group @netview-pane:
// tools/engine/SPEC.md, "Network stories (V3)"), page and headset alike; pointing at a node names it, pressing it selects
// it (the four pick parts the group brings, in place of @explore-std's stubs, which the last line drops with STEP). The rest
// is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"); a story adds to it
// with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use @netview-pane
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Network tab's rows are
// the viewer's own words (netRows), in English
const SCENES = [
  ['net', T('scene.net'), T('scene.net.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['network', T('tab.network')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Network tab's fields (each optional:
// the tab shows a control only where its field is here): the look, the layout by number (first: the story's last, the
// springs), the links drawn (-1: the budget's), the columns the sizes, colours and names follow ('' its own; each first
// NET's, engine/e2_scene.js), the look's sliders (NETNUM's, each driving a param of the set), the nodes selected, and the
// node card's switch (NET.card asks for it). In explore mode these fields stand in for the set's layout and selection
// params (net_la, net_lb, net_mix, net_sel): a field of your own driving one of those does nothing there
const XDEF = {
  netLook: { first: NET.look || 'discs', kind: 'str', in: NETVS.LOOKS },
  netLay: { first: 1, kind: 'int', ok: netOk.lay },
  netLinks: { first: -1, kind: 'int', ok: netOk.links },
  netSize: { first: NET.size || '', kind: 'str', ok: netOk.col },
  netColor: { first: NET.color || '', kind: 'str', ok: netOk.col },
  netLabel: { first: NET.label || '', kind: 'str', ok: netOk.col },
  netNodeK: { first: 1, kind: 'num', num: NETNUM.nodeK, param: 'net_node' },
  netNodeB: { first: 1, kind: 'num', num: NETNUM.nodeB, param: 'net_bright' },
  netLinkW: { first: 1, kind: 'num', num: NETNUM.linkW, param: 'net_linkw' },
  // the links on or off (this story's own switch in place of the links' brightness slider: both would drive net_links),
  // shared in a room as any field of XDEF
  links: { first: true, kind: 'bool', toggle: () => T('x.links'), param: v => ({ net_links: v ? 1 : 0 }) },
  netNameK: { first: 1, kind: 'num', num: NETNUM.nameK, param: 'net_names' },
  netSel: { first: [], kind: 'int[]', ok: netOk.sel },
  netCard: { first: true, kind: 'bool', toggle: () => T('x.netCard') },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Network tab from the viewer's
// controls (netRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], network: () => [...netRows(), { field: 'links' }] };
// params that pick something by number jump to their new value instead of easing: the layouts, the story's selection and
// explore mode's view
const STEP = new Set(['net_la', 'net_lb', 'net_sel', 'net_view']);
// what the headset panel's signature adds: the network's loading and look, this device's switches (netSig)
const sigMainXS = () => netSig();
//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick
