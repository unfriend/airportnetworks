//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('exhubs', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// The default head (tools/engine/defaults/e1_head.js, its later changes reaching this story) and, after its last //#use
// line, the network's data half: the graph maths, a network as data (a pack, NETK), the viewer's state, hints and controls
// (NETVS: the group @netview-data) and a network made from a seed (netGen), here in the head, before the sets
//#use NETG NETK NETVS
//#use netGen
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'exhubs';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into EXHUBS_DATA.facts (one of the made network in madeFacts,
// below), which engine/e3_story.js reads as FACTS: never typed into the text.
const EXHUBS_DATA = (() => {
  // the network, made from a seed by netGen (tools/nets/SPEC.md, "netGen"): the same nodes, links and layouts on every
  // device and every run. A small world: n nodes round a ring, each linked to its k nearest, a share p of those links moved
  // to a node drawn at random; its layouts the ring and springs (the force layout), named for the Layout chips by labels.
  // Other kinds: 'scalefree', 'communities' (groups, out), 'ring', 'grid'; up to 10,000 nodes (spheres up to 2,000)
  // A scale-free network (growth with preference: each new node links to k / 2 of the nodes before it, chosen by how many
  // links they have already), so a few early nodes gather most links: the hubs. Made up, from a seed.
  const gen = { kind: 'scalefree', n: 320, k: 4, seed: 23, layouts: ['sphere', 'force', 'ring'], labels: { sphere: 'Cloud', force: 'Springs', ring: 'Ring' } };
  // what the text quotes, computed from the recipe above
  const facts = { nodes: gen.n, each: gen.k / 2 };
  // and what it quotes of the made network: deg, each node's links (NET.deg), and hub, the node with the most (NET.hub),
  // known once the story has made the network in the load's steps; engine/e3_story.js merges this into FACTS before the
  // words are written (buildStory), and src/test-data.mjs checks it on the same network made in Node (tools/nets/netgen.mjs)
  // top: how many of the best-linked nodes are counted as "the hubs"; topShare their share of all link ends (in 100);
  // median: half the nodes have this many links or fewer; wider: how many times more nodes the hub reaches in one step
  // than a typical (median) node does
  const madeFacts = (deg, hub) => {
    const s = deg.slice().sort((a, b) => b - a), ends = deg.reduce((a, d) => a + d, 0), top = 10;
    const median = s[Math.floor(s.length / 2)];
    return { hubLinks: deg[hub], links: ends / 2, top, topPer: Math.round(100 * top / deg.length), topShare: Math.round(100 * s.slice(0, top).reduce((a, d) => a + d, 0) / ends), median, wider: Math.round(deg[hub] / median) };
  };
  return { gen, facts, madeFacts };
})();

// The network template's set: a network on the shared viewer (tools/engine/e2_scene.js's netSet; its options NET in
// engine/e2_scene.js, the network itself the data's: EXHUBS_DATA.gen). Both as functions: a set's file is pasted before
// engine/e2_scene.js states NET. netPrep makes the network and loads it in the load's steps; netSet draws it (spheres for a
// network up to 2,000 nodes, discs past), seekable: its two layouts blended by params, net_la and net_lb (step params, by
// number) and net_mix (0 the first alone, 1 the second: timeline.json ramps it), its look by net_node, net_bright,
// net_links, net_linkw and net_names, a node selected by the story by net_sel (-1 none); in explore mode (net_view 1) the
// Network tab's fields instead (engine/e4_explore.js). Its anchors: centre and hub (the node with the most links), each
// where its node is drawn now; its views default and close (tools/engine/SPEC.md, "Network stories (V3)")
SETS.net = K => netSet(K, NET, 'net');
SETS.net.prep = () => netPrep(NET);   // the network made and loaded a step at a time in the load's steps

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"A made-up network","a":0,"b":14},{"key":"hubs","name":"A few hubs","a":14,"b":30},{"key":"shape","name":"Pulled together","a":30,"b":44},{"key":"spread","name":"Fast spreading","a":44,"b":62}],"start":{"net_la":2,"net_lb":1,"net_mix":0,"net_sel":-1,"net_node":1},"ev":[{"t":0,"on":"camera","what":"cam","set":"net","view":"default","spin":-20},{"t":0.2,"on":"net","what":"show","dur":1.8},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"panel","what":"line","line":"title.nodes"},{"t":8,"on":"panel","what":"line","line":"title.links"},{"t":13,"on":"camera","what":"cam","set":"net","view":"default","spin":10,"ease":"spin"},{"t":14.6,"on":"panel","what":"line","line":"hubs.title"},{"t":15.5,"on":"panel","what":"line","line":"hubs.hub"},{"t":16,"on":"net_sel","what":"jump","from":-1,"to":"$hub"},{"t":16,"on":"sound","what":"cue","name":"pick","set":"net","at":"hub","note":"the hub selected"},{"t":20,"on":"net_node","what":"ramp","dur":3,"from":1,"to":1.4},{"t":21,"on":"panel","what":"line","line":"hubs.top"},{"t":29,"on":"camera","what":"cam","set":"net","view":"default","spin":-6,"ease":"spin"},{"t":30.6,"on":"panel","what":"line","line":"shape.title"},{"t":31.5,"on":"panel","what":"line","line":"shape.springs"},{"t":32,"on":"net_mix","what":"ramp","dur":9,"from":0,"to":1},{"t":32,"on":"sound","what":"cue","name":"whoosh","set":"net","at":"centre","note":"the cloud pulls into its springs' shape"},{"t":37,"on":"panel","what":"line","line":"shape.middle"},{"t":40,"on":"camera","what":"cam","set":"net","view":"close","spin":-6},{"t":44.6,"on":"panel","what":"line","line":"spread.title"},{"t":45.5,"on":"panel","what":"line","line":"spread.hub","dur":9},{"t":45.5,"on":"sound","what":"cue","name":"spark","set":"net","at":"hub","note":"from the hub outwards"},{"t":50,"on":"panel","what":"line","line":"spread.typical","dur":4.5},{"t":55,"on":"panel","what":"line","line":"spread.real"},{"t":58,"on":"panel","what":"line","line":"spread.explore"},{"t":60,"on":"panel","what":"line","line":"spread.go"},{"t":62,"on":"camera","what":"cam","set":"net","view":"close","spin":12,"ease":"spin"}],"fp":"5768a039","narration":{"sync":[[0,0],[2.42,2.2],[5.68,3],[15.26,8],[21.86,14],[39.46,30],[54.86,44],[61.46,50],[67.86,55],[72.52,58],[77.55,61.3],[78.32,62]],"ends":{"title":20.45,"hubs":36.05,"shape":50.5,"spread":77.35}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en","de"],"strings":{"title.name":{"en":"Hubs","de":"Knoten mit vielen Verbindungen"},"ch.title":{"en":"A made-up network","de":"Ein erfundenes Netzwerk"},"ch.hubs":{"en":"A few hubs","de":"Wenige Hubs"},"ch.shape":{"en":"Pulled together","de":"Zusammengezogen"},"ch.spread":{"en":"Fast spreading","de":"Schnelle Ausbreitung"},"title.lede":{"en":"How a few nodes with many links change a network","de":"Wie wenige Knoten mit vielen Verbindungen ein Netzwerk verändern"},"title.nodes":{"en":"{0} nodes, made up from a seed. Each new node linked to {1} already there, more often to one with many links.","de":"{0} Knoten, aus einem Startwert erfunden. Jeder neue Knoten wurde mit {1} vorhandenen verbunden, öfter mit einem, der schon viele Verbindungen hat."},"title.links":{"en":"{0} links in all. Nothing here is real data.","de":"{0} Verbindungen insgesamt. Nichts hier sind echte Daten."},"hubs.title":{"en":"A few hubs","de":"Wenige Hubs"},"hubs.hub.name":{"en":"The hub","de":"Der Hub"},"hubs.hub":{"en":"has {0} links. Half the nodes have {1} or fewer.","de":"hat {0} Verbindungen. Die Hälfte der Knoten hat {1} oder weniger."},"hubs.top":{"en":"The {0} best-linked nodes, {1} in 100, hold {2} in 100 of all link ends.","de":"Die {0} am besten verbundenen Knoten, {1} von 100, halten {2} von 100 aller Verbindungsenden."},"shape.title":{"en":"Pulled together","de":"Zusammengezogen"},"shape.springs":{"en":"Now let every link pull like a spring.","de":"Jetzt zieht jede Verbindung wie eine Feder."},"shape.middle":{"en":"The hubs end up in the middle, and the rest hang around them.","de":"Die Hubs landen in der Mitte, der Rest hängt um sie herum."},"spread.title":{"en":"Fast spreading","de":"Schnelle Ausbreitung"},"spread.hub":{"en":"Something that starts at the hub reaches {0} nodes in one step.","de":"Was beim Hub beginnt, erreicht in einem Schritt {0} Knoten."},"spread.typical":{"en":"From a typical node it reaches {0}. The hub starts it about {1} times wider.","de":"Von einem typischen Knoten aus erreicht es {0}. Der Hub startet es etwa {1}-mal breiter."},"spread.real":{"en":"This network is made up, but many real networks have hubs too.","de":"Dieses Netzwerk ist erfunden, aber viele echte Netzwerke haben auch Hubs."},"spread.explore":{"en":"Explore mode follows: turn the links off and see the hubs alone.","de":"Danach kommt der Erkundungsmodus: Schalte die Verbindungen aus und sieh die Hubs allein."},"spread.go":{"en":"Explore","de":"Erkunden"},"lbl.hub":{"en":"<b>The hub</b> · {0} links","de":"<b>Der Hub</b> · {0} Verbindungen"},"tab.scenes":{"en":"Scene","de":"Szene"},"tab.network":{"en":"Network","de":"Netzwerk"},"scene.net":{"en":"Network","de":"Netzwerk"},"scene.net.about":{"en":"A made-up network with hubs. Point at a node for its name; press it to select it.","de":"Ein erfundenes Netzwerk mit Hubs. Zeige auf einen Knoten für seinen Namen; drücke ihn, um ihn auszuwählen."},"x.netCard":{"en":"Node card","de":"Knotenkarte"},"x.links":{"en":"Links","de":"Verbindungen"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['net'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the network: its options (netSet, tools/engine/SPEC.md, "Network stories (V3)"): the network made from the data's
// seed (gen: netGen's options), its longest side in the set's units (scale), its look ('discs': spheres up to 2,000 nodes,
// discs past them; 'glow'), and the node card (card: true, beside the network while a node is selected; unsaid, no card).
// Others, each unsaid here: size ('degree': each node sized by its links; else its own size), color and label (columns its
// colours and names follow), anchors ({ <name>: a node's number }: label and sound anchors beside centre and hub); explore
// mode's Network tab starts from look, size, color and label (XDEF's firsts in engine/e4_explore.js)
const NET = { gen: EXHUBS_DATA.gen, scale: 2, look: 'discs', size: 'degree', card: true };
// the viewer (what may be drawn, labels in batches, a pack drawn, the live viewer: @netview) and the network as a set
// (netSet, netPrep: @netset)
//#use DRAW LABELD NETD NETV
//#use netView0 netEyeP11 netSet netPrepRead netPrep
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { net: { default: 1.15 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text: the recipe's (facts),
// and the made network's (madeFacts(NET.deg, NET.hub): each node's links and the hub, known once netPrep has made the
// network, before buildStory, which merges them in first, before storyHTML reads them)
const FACTS = EXHUBS_DATA.facts;
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the hub, the node with the most
// links, known once the network is made (netPrep, before the story is built): net_sel jumps to it
function storyVals() { return { hub: NET.hub || 0 }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b> ${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title" data-say="">${T('title.name')}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.nodes">${T('title.nodes', num(FACTS.nodes), FACTS.each)}</p>
      <p class="amber" data-line="title.links">${T('title.links', num(FACTS.links))}</p>`,
    hubs: `<h2 data-line="hubs.title" data-say="">${T('hubs.title')}</h2>
      <ul class="steps">${step('hubs.hub', AMBER, T('hubs.hub.name'), T('hubs.hub', num(FACTS.hubLinks), num(FACTS.median)))}</ul>
      <p class="amber" data-line="hubs.top">${T('hubs.top', num(FACTS.top), num(FACTS.topPer), num(FACTS.topShare))}</p>`,
    shape: `<h2 data-line="shape.title" data-say="">${T('shape.title')}</h2>
      <p data-line="shape.springs">${T('shape.springs')}</p>
      <p data-line="shape.middle">${T('shape.middle')}</p>`,
    spread: `<h2 data-line="spread.title" data-say="">${T('spread.title')}</h2>
      ${turns(`<p data-line="spread.hub">${T('spread.hub', num(FACTS.hubLinks))}</p>
        <p class="amber" data-line="spread.typical">${T('spread.typical', num(FACTS.median), num(FACTS.wider))}</p>`,
      `<p data-line="spread.real">${T('spread.real')}</p>
        <p data-line="spread.explore" class="amber">${T('spread.explore')}</p>`)}
      <p data-line="spread.go" data-say=""><button class="btn primary" id="btnGoExplore" type="button">${T('spread.go')}</button></p>`,
  };
}
// the hub's label quotes its links (a number of the made network), so it is made here, timed from the selection's jump to
// the hub in timeline.json (tlAt), not as a label event (a label's html takes no $name)
function storyTimed() {
  const j = tlAt('net_sel', { to: '$hub' });
  if (j) label('net', 'hub', T('lbl.hub', num(FACTS.hubLinks)), j.t, j.t + 13, 'amb');
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). The made network's numbers are merged into FACTS first
function buildStory() {
  if (NET.deg) Object.assign(FACTS, EXHUBS_DATA.madeFacts(NET.deg, NET.hub));
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the network (a set) with the Network tab, the viewer's controls as rows (the group @netview-pane:
// tools/engine/SPEC.md, "Network stories (V3)"), page and headset alike; pointing at a node names it, pressing it selects
// it (the four pick parts the group brings, in place of @explore-std's stubs, which the last line drops with STEP). The rest
// is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"); a story adds to it
// with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use NETP NETPD NETNUM netOk netOf netViewX netSelX netSelSetX netCardX netPress netRows netSig
// the network picked, pointed at and pressed, in place of the four stubs
//#use pickWith~2 pickPos~2 pickText~2 choosePick~2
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
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use numRow
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
