//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('starter-protein', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// The default head (tools/engine/defaults/e1_head.js, its later changes reaching this story) and, after its last //#use
// line, the proteins' data half: the story's proteins read from the data's lines and a crowd of them packed, seeded (PROTK:
// the group @prot-data), here in the head, before the sets
//#use PROTK
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'starter-protein';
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
// it. Every number the story quotes is computed here, once, into STARTER_PROTEIN_DATA.facts, which engine/e3_story.js reads as
// FACTS: never typed into the text.
const STARTER_PROTEIN_DATA = (() => {
  // The proteins, one a line: key | name | what it does | credit | share | the cell proteins it stands for (read by
  // PROTK.parse; tools/engine/SPEC.md, "Proteins (S2)"). The key is its structure file's name in the package's models/
  // folder (models/<key>.mol, built by tools/mol/build.py from src/models.json; tools/mol/README.md), the credit where that
  // structure comes from (the file's own: src/test-data.mjs checks they agree), the share its part of the crowd (relative),
  // and the last field the gene symbols a cell story's lines name it by (CELLK.parse's SYM: the same protein, or a close
  // relative of the same fold, so a cell story can open one of its proteins as its structure). These four are
  // illustrative and well documented, each a structure from the Protein Data Bank (public domain, CC0): ubiquitin (1UBQ,
  // human), calmodulin (1CLL, a recombinant calmodulin, nearly the same in every animal), actin (1ATN, skeletal muscle
  // actin, a close relative of the actin in every cell) and tubulin (1JFF, an alpha-beta pair, the building block of
  // microtubules), four abundant proteins of a cell, as ppicell's crowd has them; the shares are illustrative too. Replace them with your own (src/models.json, then
  // tools/mol/build.py); say "in this crowd" for anything counted from them
  const proteins = `
ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
cam|Calmodulin|carries calcium signals to other proteins|PDB 1CLL (Chattopadhyaya et al., 1992)|0.15|CALM1 CALM2 CALM3
actin|Actin|builds the filaments that shape a cell|PDB 1ATN (Kabsch et al., 1990)|0.25|ACTA1 ACTB
tub|Tubulin|an alpha-beta pair: the building block of microtubules|PDB 1JFF (Lowe et al., 2001)|0.15|TUBA1A TUBB
`;
  // the crowd (protSet's crowd option, sets/prot.js): a cube 550 angstroms (55 nm) across, 600 molecules by the shares
  // above, packed from seed 23 so that none overlaps (PROTK.packer: the same crowd on every device and at every seek)
  const crowd = { side: 550, want: 600, seed: 23 };
  // the complex the third chapter shows: tubulin's two chains, alpha (chain A of 1JFF) and beta (chain B), a textbook pair
  const complex = { key: 'tub', chains: ['A', 'B'] };
  // what the text quotes, computed from the lines above (each read as PROTK.parse reads it: src/test-data.mjs checks that
  // they agree): the proteins, the molecules wanted (src/test-data.mjs packs the crowd as the story does and checks that all
  // of them fit) and the cube's side in nanometres
  const lines = proteins.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), keys = lines.map(l => l.split('|')[0]);
  // the complex's protein's number in the list and its chains; the protein the crowd lights (calmodulin), its number and name
  const lit = keys.indexOf('cam');
  const facts = { proteins: lines.length, molecules: crowd.want, sideNm: crowd.side / 10, complexIx: keys.indexOf(complex.key), chains: complex.chains.length,
    litIx: lit, litName: lit >= 0 ? lines[lit].split('|')[1].toLowerCase() : '' };
  return { proteins, crowd, complex, facts };
})();

// The protein template's set: proteins on the shared parts (tools/engine/e2_scene.js's protSet; tools/engine/SPEC.md,
// "Proteins (S2)"), their lines the data's (sets/data.js, STARTER_PROTEIN_DATA.proteins: each a structure file of the package's
// models/ folder) and their crowd the data's too (STARTER_PROTEIN_DATA.crowd: its side in angstroms, its molecules, its seed). Its
// options: size (the crowd's cube's side in the set's units), heroR (the radius of the protein shown alone), and, unsaid
// here, hole, colours, px, fade and budget (MOLC's levels, fade and budgets). Seekable: the protein alone by prot_one (0 to
// 1), prot_hero (which, by number: a step param), prot_look (0 far: its few coarse balls; 1 middle: its surface; 2 near:
// each residue a ball, coloured by its chain) and prot_chain (one chain lit, -1 none: a step param); the crowd by prot_open
// (from a dot to the cube), prot_kind (one protein lit, -1 none: a step param) and prot_sel (a molecule selected, -1 none: a
// step param); prot_fit shrinks the protein alone into the gap in the crowd's middle (0 its own size, 1 the crowd's) and
// prot_turn turns both (degrees). Its anchors: centre, hero, chain0 and chain1 (the chains' middles), corner, sel and each
// protein's key; its views far, default, near (the protein alone), cube and inside (the crowd). Explore mode's Protein tab
// drives prot_kind (and prot_hero), prot_sel, prot_one (and prot_open) and prot_look through the fields of XDEF
// (engine/e4_explore.js)
const PROT = { proteins: STARTER_PROTEIN_DATA.proteins, crowd: STARTER_PROTEIN_DATA.crowd, size: 1.2, heroR: 0.32 };
SETS.prot = K => protSet(K, PROT, 'prot');
SETS.prot.prep = ms => protPrep(PROT, ms);   // the structure files fetched and the crowd packed a slice at a time in the load's steps

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"One protein","a":0,"b":18},{"key":"crowd","name":"A crowd","a":18,"b":38},{"key":"pair","name":"A pair","a":38,"b":54},{"key":"explore","name":"Explore","a":54,"b":64}],"start":{"prot_one":1,"prot_look":0,"prot_hero":0,"prot_chain":-1,"prot_open":0,"prot_fit":0,"prot_kind":-1,"prot_sel":-1,"prot_turn":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"prot","view":"far","spin":-20},{"t":0.2,"on":"prot","what":"show","dur":1.8},{"t":0.5,"on":"prot_turn","what":"ramp","dur":17.5,"from":0,"to":60},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"panel","what":"line","line":"title.far","dur":4.5},{"t":4,"on":"labels","what":"label","set":"prot","at":"hero","html":"{lbl.hero}","dur":6,"cls":"cyn"},{"t":7,"on":"camera","what":"cam","set":"prot","view":"default","spin":-8},{"t":7.5,"on":"prot_look","what":"ramp","dur":2,"from":0,"to":1},{"t":7.5,"on":"panel","what":"line","line":"title.mid","dur":4.5},{"t":12,"on":"camera","what":"cam","set":"prot","view":"near","spin":4},{"t":12.5,"on":"prot_look","what":"ramp","dur":2,"from":1,"to":2},{"t":12.5,"on":"panel","what":"line","line":"title.near"},{"t":15.5,"on":"panel","what":"line","line":"title.credits"},{"t":18,"on":"prot_look","what":"ramp","dur":1.5,"from":2,"to":1},{"t":18.5,"on":"prot_turn","what":"ramp","dur":19,"from":60,"to":110},{"t":18.6,"on":"panel","what":"line","line":"crowd.title"},{"t":19,"on":"prot_open","what":"ramp","dur":6,"from":0,"to":1},{"t":19,"on":"prot_fit","what":"ramp","dur":6,"from":0,"to":1},{"t":19,"on":"camera","what":"cam","set":"prot","view":"cube","spin":10},{"t":19,"on":"sound","what":"cue","name":"grow","set":"prot","at":"centre","opt":{"dur":6,"gain":0.4},"note":"the crowd opens around the protein"},{"t":19.5,"on":"panel","what":"line","line":"crowd.size"},{"t":22,"on":"labels","what":"label","set":"prot","at":"corner","html":"{lbl.cube}","dur":6,"cls":"amb"},{"t":25,"on":"panel","what":"line","line":"crowd.levels"},{"t":26,"on":"camera","what":"cam","set":"prot","view":"inside","spin":8},{"t":30,"on":"prot_kind","what":"jump","from":-1,"to":"$lit"},{"t":30,"on":"sound","what":"cue","name":"pick","set":"prot","at":"cam","note":"one protein lit"},{"t":30,"on":"panel","what":"line","line":"crowd.lit"},{"t":30.5,"on":"labels","what":"label","set":"prot","at":"cam","html":"{lbl.lit}","dur":5.5,"cls":"amb"},{"t":36,"on":"prot_kind","what":"jump","from":"$lit","to":-1},{"t":38,"on":"prot_one","what":"ramp","dur":1,"from":1,"to":0},{"t":38,"on":"prot_open","what":"ramp","dur":2,"from":1,"to":0},{"t":38,"on":"camera","what":"cam","set":"prot","view":"near","spin":6},{"t":38.6,"on":"panel","what":"line","line":"pair.title"},{"t":39.2,"on":"prot_hero","what":"jump","from":0,"to":"$complex"},{"t":39.2,"on":"prot_fit","what":"jump","from":1,"to":0},{"t":39.2,"on":"prot_look","what":"jump","from":1,"to":2},{"t":39.5,"on":"prot_one","what":"ramp","dur":1.5,"from":0,"to":1},{"t":39.5,"on":"sound","what":"cue","name":"grow","set":"prot","at":"hero","opt":{"dur":2,"gain":0.35},"note":"the pair appears"},{"t":40,"on":"panel","what":"line","line":"pair.two"},{"t":42,"on":"prot_chain","what":"jump","from":-1,"to":0},{"t":42,"on":"panel","what":"line","line":"pair.alpha","dur":4},{"t":42,"on":"labels","what":"label","set":"prot","at":"chain0","html":"{lbl.alpha}","dur":4,"cls":"amb"},{"t":42,"on":"sound","what":"cue","name":"step","set":"prot","at":"chain0","note":"alpha lit"},{"t":46,"on":"prot_chain","what":"jump","from":0,"to":1},{"t":46,"on":"panel","what":"line","line":"pair.beta"},{"t":46,"on":"labels","what":"label","set":"prot","at":"chain1","html":"{lbl.beta}","dur":4,"cls":"cyn"},{"t":46,"on":"sound","what":"cue","name":"step","set":"prot","at":"chain1","note":"beta lit"},{"t":50,"on":"prot_chain","what":"jump","from":1,"to":-1},{"t":50,"on":"prot_look","what":"ramp","dur":2,"from":2,"to":1},{"t":50,"on":"panel","what":"line","line":"pair.stack"},{"t":54,"on":"prot_one","what":"ramp","dur":1.5,"from":1,"to":0},{"t":54,"on":"prot_open","what":"ramp","dur":3,"from":0,"to":1},{"t":54,"on":"camera","what":"cam","set":"prot","view":"cube","spin":10},{"t":54,"on":"sound","what":"cue","name":"whoosh","set":"prot","at":"centre","note":"back to the crowd"},{"t":54.6,"on":"panel","what":"line","line":"explore.title"},{"t":55.5,"on":"panel","what":"line","line":"explore.how"},{"t":58,"on":"panel","what":"line","line":"explore.go"},{"t":64,"on":"camera","what":"cam","set":"prot","view":"cube","spin":14,"ease":"spin"}],"fp":"b2fb2a8b","narration":{"sync":[[0,0],[64,64]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"One protein"},"ch.crowd":{"en":"A crowd"},"ch.pair":{"en":"A pair"},"ch.explore":{"en":"Explore"},"title.lede":{"en":"A protein story, made from the protein template"},"title.far":{"en":"From afar, a protein is a few balls: its rough shape at a glance."},"title.mid":{"en":"Closer, its surface: the shape its partners and the water around it meet."},"title.near":{"en":"Closest, each amino acid a ball: one chain, folded into this shape."},"title.credits":{"en":"Made with the app's kit, engine and protein parts. Structures from the Protein Data Bank."},"crowd.title":{"en":"A crowd"},"crowd.size":{"en":"{0} molecules of {1} proteins in a cube {2} nanometres across, packed so that none overlaps."},"crowd.levels":{"en":"Each is drawn as near as it is: whole up close, a surface further off, a few balls far away."},"crowd.lit":{"en":"One protein lit wherever it is in the crowd: {0}."},"pair.title":{"en":"A pair"},"pair.two":{"en":"Many proteins work in complexes. Tubulin is a pair: {0} chains, each a protein of its own."},"pair.alpha":{"en":"Alpha-tubulin, one chain."},"pair.beta":{"en":"Beta-tubulin, the other. The two hold on to each other and work as one."},"pair.stack":{"en":"Pairs like this join end to end into chains, and the chains lie side by side to make microtubules, the long tracks of a cell."},"explore.title":{"en":"Explore"},"explore.how":{"en":"Light one protein or show it alone and move it nearer; point at a molecule for its name, press it to select it."},"explore.go":{"en":"Explore"},"lbl.hero":{"en":"<b>Ubiquitin</b> · one protein"},"lbl.cube":{"en":"<b>A crowd</b> · of proteins"},"lbl.lit":{"en":"<b>Calmodulin</b> · lit"},"lbl.alpha":{"en":"<b>Alpha-tubulin</b>"},"lbl.beta":{"en":"<b>Beta-tubulin</b>"},"tab.scenes":{"en":"Scene"},"tab.protein":{"en":"Protein"},"scene.prot":{"en":"Proteins"},"scene.prot.about":{"en":"Four illustrative proteins from the Protein Data Bank, alone and in a crowd. Point at a molecule for its name; press it to select it."},"x.protOne":{"en":"One protein alone"},"x.protLook":{"en":"Distance"},"x.far":{"en":"far"},"x.mid":{"en":"middle"},"x.near":{"en":"near"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['prot'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the proteins drawn: their structure files loaded and read, each one's coarse balls, many balls in one draw (BALLD),
// a crowd at three distances (MOLC) and the proteins as a set (protPrep, protSet: the group @prot; tools/engine/SPEC.md,
// "Proteins (S2)"). Its options are the set's own, in sets/prot.js
//#use MOLS molLoad molParse molMaterial molCoarse BALLD MOLC protPrep protSet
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
const NARROW = { prot: { default: 1.15, near: 1.1, cube: 1.15 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = STARTER_PROTEIN_DATA.facts;
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the complex's protein's number in
// the data's list, which prot_hero jumps to, and the protein the crowd lights, which prot_kind jumps to
function storyVals() { return { complex: FACTS.complexIx, lit: FACTS.litIx }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.far">${T('title.far')}</p>`, `<p data-line="title.mid">${T('title.mid')}</p>`, `<p data-line="title.near" style="color:${CYAN}">${T('title.near')}</p>`)}
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    crowd: `<h2 data-line="crowd.title">${T('crowd.title')}</h2>
      <p data-line="crowd.size">${T('crowd.size', num(FACTS.molecules), num(FACTS.proteins), num(FACTS.sideNm))}</p>
      <p data-line="crowd.levels">${T('crowd.levels')}</p>
      <p data-line="crowd.lit" style="color:${AMBER}">${T('crowd.lit', FACTS.litName)}</p>`,
    pair: `<h2 data-line="pair.title">${T('pair.title')}</h2>
      <p data-line="pair.two">${T('pair.two', num(FACTS.chains))}</p>
      ${turns(`<p data-line="pair.alpha" style="color:${AMBER}">${T('pair.alpha')}</p>`, `<p data-line="pair.beta" style="color:${CYAN}">${T('pair.beta')}</p>`)}
      <p data-line="pair.stack">${T('pair.stack')}</p>`,
    explore: `<h2 data-line="explore.title">${T('explore.title')}</h2>
      <p data-line="explore.how">${T('explore.how')}</p>
      <p data-line="explore.go"><button class="btn primary" id="btnGoExplore" type="button">${T('explore.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the proteins (a set) with the Protein tab: one protein lit in the crowd or shown alone, its distance, and the
// molecule selected (the group @prot-pane: tools/engine/SPEC.md, "Proteins (S2)"), page and headset alike; pointing at a
// molecule names its protein, pressing it selects it (the four pick parts the group brings, in place of @explore-std's
// stubs, which the last line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use protOk protOf protKindP protPress protRows protSig
// the molecules picked, pointed at and pressed, in place of the four stubs
//#use pickWith~4 pickPos~4 pickText~4 choosePick~4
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
