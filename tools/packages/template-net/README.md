# A network story package's sources (the network template)

The template for a story whose scene is a network (V3, 9 December 2026): `tools/packages/template/` with its set replaced
by a network on the shared network viewer (`NETV`, the studio's Data network's viewer), made from a seed by `netGen`.
Everything the template's `README.md` says holds here (starting, the defaults, the rules, the timeline as data); this
folder differs in these files:

- `sets/data.js` and `build.mjs`: the data is the network's recipe (`YOURKEY_DATA.gen`: netGen's options, a small world
  of 300 nodes, its layouts the ring and springs), the same nodes, links and layouts on every device and every run, and
  the numbers the words quote (`facts`, of the recipe; `madeFacts(deg, hub)`, of the made network: each node's links,
  `NET.deg`, and its hub, `NET.hub`, known once the network is made, before `buildStory`), listed first in `SETS` before
  the network.
- `sets/net.js`: the network as a set (`netSet`, made and loaded a step at a time in the load's steps by `netPrep`). A
  network up to 2,000 nodes is drawn as spheres (one draw), a larger one as discs. Its params: `net_la` and `net_lb` (two
  layouts by number, step params), `net_mix` (0 the first alone, 1 the second: a blend between, seekable), the look
  (`net_node`, `net_bright`, `net_links`, `net_linkw`, `net_names`), a node selected by the story (`net_sel`, -1 none) and
  explore mode's view (`net_view`, 1 there: the Network tab's fields instead, `netLay` and `netSel` standing in for
  `net_la`, `net_lb`, `net_mix` and `net_sel`). Its anchors are `centre` and `hub` (the node with the most links), each
  where its node is drawn now; another set reads one with `anchorOf('net', 'hub')`. Its views: `default` the whole
  network, `close` its middle (for the springs, not a ring).
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the network's parts (`@netview-data`
  and `netGen` in the head; `@netview` and `@netset` in the scene) and its options, `const NET = { gen, scale, look, card
  }`: the data's recipe, its longest side in the set's units, its look (`'discs'`: spheres where small), and the node card
  (`card: true`, beside the network while a node is selected; unsaid, no card: the owner's rule, 9 December 2026); its
  comment names the others (`size: 'degree'`, nodes sized by their links; `color`, `label`, `anchors`).
- `timeline.json`: a two-chapter story: the ring shown, its hub labelled (`"at": "hub"`) and selected (`net_sel` jumps to
  `"$hub"`, a value `engine/e3_story.js`'s `storyVals()` gives), then the ring blended into its springs (`net_mix` ramped
  from 0 to 1) and the nodes grown (`net_node`); and the narration's timing (the story's own clock until
  `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1, 9 December 2026): the story's words by key, English only (`tools/packages/AUTHORING.md`, section 15):
  the chapters' names, the panel's lines (the counts filled in as `{0}`, `{1}` ...), the hub's label (`{lbl.hub}` in
  `timeline.json`), the tabs (`tab.scenes`, `tab.network`), the scene and the node card's switch (`x.netCard`); the
  Network tab's own rows are the engine's words. A second language is a column more.
- `engine/e3_story.js`: its words (the counts from the data, `FACTS`, with the made network's merged in as `buildStory`
  begins: `madeFacts`) and `storyVals()` (`hub`).
- `engine/e4_explore.js`: the Network tab (`//#use @netview-pane`, before `XDEF`): the viewer's controls as rows, the
  look's sliders and the node card's switch fields of `XDEF` written out (`NETNUM`'s sliders, each driving its param of the
  set; `netOk`'s tests; the look's and columns' firsts `NET`'s), its layout, links and columns chips; a selection by hand kept in `XDEF` (`netSel`), so a shared
  room sees the same; `PANES.network` is `netRows`; `STEP` holds the step params; `sigMainXS` adds `netSig()`; the last line
  drops `@explore-std`'s `STEP` and its four pick stubs, which the group replaces.

- `src/test-data.mjs` (written by `new.mjs`): the data's test, with the made network: the same network made in Node
  (`tools/nets/netgen.mjs`, `made(gen)`) and each of `madeFacts`' numbers checked on it.

Start one with `node tools/packages/new.mjs <key> --net --build` (`--set <name>` names the network's set, `net` when
unsaid; `tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By hand:
copy it as the template (`tools/packages/AUTHORING.md`, section 2, with `template-net` for `template`), give `story.json`
`"needs"` the build's floor (the network parts' release: the build prints the lowest), build, scan and check.
`tools/packages/AUTHORING.md`, section 14, "A network story", says what to change first: another kind of network, its
size, its layouts, a pack of your own data later.
