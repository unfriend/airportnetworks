//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('starter-cell', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// The default head (tools/engine/defaults/e1_head.js, its later changes reaching this story) and, after its last //#use
// line, the cell's data half: its model, its thirteen places, the proteins read from the data's lines and placed where each
// is documented, and a protein's move (CELLK: the group @cell-data), here in the head, before the sets
//#use CELLK
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'starter-cell';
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
// it. Every number the story quotes is computed here, once, into STARTER_CELL_DATA.facts (those of the made cell in madeFacts,
// below), which engine/e3_story.js reads as FACTS: never typed into the text.
const STARTER_CELL_DATA = (() => {
  // The proteins, one a line: symbol | name | what it does | where it is found, its usual place first (spatial's format,
  // read by CELLK.parse; tools/engine/SPEC.md, "The cell (S1)"). A place is one of thirteen: ext (outside the cell), pm (the
  // plasma membrane), cyto (the cytosol), cytosk (the cytoskeleton), nuc (the nucleus), nucl (the nucleolus), ne (the
  // nuclear envelope), er, golgi, mito, lyso, endo (endosomes and vesicles), perox. A hint after a colon says where in it:
  // in (inside an organelle: its lumen or matrix; the envelope's inner face), out (an organelle's outer face, the cytosol's
  // side), pore (in a nuclear pore; pore-in and pore-out at its nuclear and cytosolic faces), mt or actin (on microtubules,
  // on actin under the membrane); none: in the membrane of
  // the membranes and organelles, through the volume of the others. One hint a place, only where it means something (in
  // and out on pm, ne and the organelles; the pores on ne; mt and actin on cytosk), and no | inside a field.
  // These are illustrative, well-documented locations, each the main one UniProt's subcellular location and the Human
  // Protein Atlas give (a protein found in many places shows its usual ones only), and no links: a story that draws
  // interactions keeps to textbook complexes. Replace them with your own; say "in this map" for anything counted from them
  const proteins = `
INS|Insulin|a hormone that lowers blood sugar|ext
INSR|Insulin receptor|senses insulin at the surface|pm
EGFR|EGF receptor|senses a growth signal|pm
ATP1A1|Sodium-potassium pump|pumps sodium out and potassium in|pm
GAPDH|GAPDH|a step in breaking down sugar|cyto
NFKBIA|IκB-alpha|holds NF-κB in the cytosol|cyto
RELA|NF-κB p65|switches on inflammation genes|cyto nuc
TUBB|Beta-tubulin|builds microtubules|cytosk:mt
ACTB|Actin|builds filaments under the membrane|cytosk:actin
POLR2A|RNA polymerase II|reads genes into messenger RNA|nuc
NPM1|Nucleophosmin|helps build ribosomes|nucl
FBL|Fibrillarin|modifies ribosomal RNA|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
LMNA|Lamin A|supports the nucleus from inside|ne:in
SEC61A1|Sec61 alpha|the channel into the ER|er
HSPA5|BiP|folds new proteins inside the ER|er:in
CALR|Calreticulin|checks that proteins are folded|er:in
GOLGA2|GM130|holds Golgi membranes together|golgi:out
TOMM20|TOM20|receives proteins for the mitochondria|mito:out
CS|Citrate synthase|starts the citric acid cycle|mito:in
LAMP1|LAMP1|lines the lysosome's membrane|lyso
CTSD|Cathepsin D|digests proteins inside lysosomes|lyso:in
RAB5A|RAB5A|marks early endosomes|endo:out
EEA1|EEA1|tethers early endosomes|endo:out
CAT|Catalase|breaks down hydrogen peroxide|perox:in
PEX14|PEX14|docks cargo at the peroxisome|perox
`;
  // the move the last chapter shows: NF-κB (its p65 part, RELA) from the cytosol into the nucleus, through a nuclear pore,
  // as a signal frees it from IκB-alpha (a textbook step); at: the stretch of the param cell_move it takes (0 to 1 all of it)
  const moves = [{ sym: 'RELA', from: 'cyto', to: 'nuc', at: [0, 1] }];
  // what the text quotes, computed from the lines above (each read as CELLK.parse reads it: src/test-data.mjs checks that
  // they agree): the proteins, the places they are in, the protein that moves
  const lines = proteins.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), at = l => l.split('|')[3].split(/\s+/).map(w => w.split(':')[0]);
  const facts = { proteins: lines.length, places: new Set(lines.flatMap(at)).size, mover: moves[0].sym, moverIx: lines.findIndex(l => l.split('|')[0] === moves[0].sym) };
  // and what it quotes of the made cell (CELLK.model's: its organelles counted), known once the story runs, which
  // engine/e3_story.js merges into FACTS before the words are written (buildStory); src/test-data.mjs checks it on the
  // same cell made in Node (tools/engine/cellk.mjs)
  const madeFacts = C => ({ mitos: C.mitos.length, lysos: C.lysos.length, endos: C.endos.length, peroxs: C.peroxs.length, pores: C.pores.length });
  return { proteins, moves, facts, madeFacts };
})();

// The cell template's set: a cell on the shared parts (tools/engine/e2_scene.js's cellSet; tools/engine/SPEC.md, "The cell
// (S1)"), its proteins the data's (sets/data.js, STARTER_CELL_DATA.proteins: one a line, each in the places where it is
// documented) and its move the data's too (STARTER_CELL_DATA.moves). Its options: per (balls a protein in each of its places),
// size (a ball's radius; the cell's is 1), detail (the skins': 0.5 halves the segments the two cells use, 28,024 triangles;
// 1 is their segments, 115,584), seed (the spots' salt), pores and cytosk (false: none), way (the balls: 'ico80' real spheres up to
// DRAW.spheres80, 'imp' past). Seekable: its organelles by cell_org (0 to 10, each easing in over one: 1 the membrane
// alone), its skins by cell_shell, its proteins by cell_prot (0 to 1, each at its turn), one place alone by cell_iso (a
// place's number, -1 none: a step param), a protein selected by cell_sel (its number in the data's list, -1 none: a step
// param) and the moves by cell_move (0 at rest, 1 done). Its anchors: centre, each organelle (pm, nuc, nucl, ne, er, golgi,
// mito, lyso, endo, perox, cytosk, centro), sel (the selected protein) and mover (the moving one, where it is now); its
// views default, close and nucleus. Explore mode's Cell tab drives cell_iso, cell_sel, cell_shell and cell_move through the
// fields of XDEF (engine/e4_explore.js)
SETS.cell = K => cellSet(K, { proteins: STARTER_CELL_DATA.proteins, moves: STARTER_CELL_DATA.moves, per: 8, detail: 0.5 }, 'cell');

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"A cell","a":0,"b":14},{"key":"rooms","name":"Its rooms","a":14,"b":34},{"key":"where","name":"Where proteins work","a":34,"b":50},{"key":"move","name":"One protein moves","a":50,"b":66}],"start":{"cell_org":0,"cell_prot":0,"cell_shell":1,"cell_iso":-1,"cell_sel":-1,"cell_move":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"cell","view":"default","spin":-20},{"t":0.2,"on":"cell","what":"show","dur":1.8},{"t":0.4,"on":"cell_org","what":"ramp","dur":3,"from":0,"to":1},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3.5,"on":"panel","what":"line","line":"title.size"},{"t":4,"on":"labels","what":"label","set":"cell","at":"pm","html":"{lbl.pm}","dur":8,"cls":"cyn"},{"t":8,"on":"panel","what":"line","line":"title.copy"},{"t":10.5,"on":"panel","what":"line","line":"title.credits"},{"t":13,"on":"camera","what":"cam","set":"cell","view":"default","spin":10,"ease":"spin"},{"t":14.6,"on":"panel","what":"line","line":"rooms.title"},{"t":15,"on":"cell_org","what":"ramp","dur":13.5,"from":1,"to":10},{"t":15,"on":"sound","what":"cue","name":"grow","set":"cell","at":"nuc","opt":{"dur":6,"gain":0.4},"note":"the organelles come in"},{"t":15.5,"on":"panel","what":"line","line":"rooms.nucleus"},{"t":16,"on":"labels","what":"label","set":"cell","at":"nuc","html":"{lbl.nuc}","dur":6,"cls":"cyn"},{"t":19.5,"on":"labels","what":"label","set":"cell","at":"er","html":"{lbl.er}","dur":5},{"t":21,"on":"panel","what":"line","line":"rooms.others"},{"t":21,"on":"labels","what":"label","set":"cell","at":"golgi","html":"{lbl.golgi}","dur":5,"cls":"amb"},{"t":22.5,"on":"labels","what":"label","set":"cell","at":"mito","html":"{lbl.mito}","dur":6,"cls":"amb"},{"t":25,"on":"labels","what":"label","set":"cell","at":"lyso","html":"{lbl.lyso}","dur":5},{"t":27,"on":"panel","what":"line","line":"rooms.count"},{"t":33,"on":"camera","what":"cam","set":"cell","view":"close","spin":-8},{"t":34.6,"on":"panel","what":"line","line":"where.title"},{"t":35,"on":"cell_prot","what":"ramp","dur":7,"from":0,"to":1},{"t":35,"on":"sound","what":"cue","name":"grow","set":"cell","at":"centre","opt":{"dur":7,"gain":0.35},"note":"the proteins appear"},{"t":35.5,"on":"panel","what":"line","line":"where.placed"},{"t":42,"on":"cell_iso","what":"jump","from":-1,"to":"$er"},{"t":42,"on":"panel","what":"line","line":"where.er","dur":5},{"t":42.2,"on":"labels","what":"label","set":"cell","at":"er","html":"{lbl.erp}","dur":4.8,"cls":"cyn"},{"t":47,"on":"cell_iso","what":"jump","from":"$er","to":-1},{"t":47,"on":"panel","what":"line","line":"where.map"},{"t":50.6,"on":"panel","what":"line","line":"move.title"},{"t":51,"on":"cell_sel","what":"jump","from":-1,"to":"$mover"},{"t":51,"on":"sound","what":"cue","name":"pick","set":"cell","at":"mover","note":"NF-κB selected"},{"t":51,"on":"camera","what":"cam","set":"cell","view":"nucleus","spin":6},{"t":51.5,"on":"panel","what":"line","line":"move.wait"},{"t":52,"on":"labels","what":"label","set":"cell","at":"mover","html":"{lbl.mover}","dur":10,"cls":"amb"},{"t":54,"on":"cell_move","what":"ramp","dur":7,"from":0,"to":1},{"t":54,"on":"sound","what":"cue","name":"whoosh","set":"cell","at":"mover","note":"NF-κB moves into the nucleus"},{"t":56,"on":"panel","what":"line","line":"move.into"},{"t":61,"on":"panel","what":"line","line":"move.explore"},{"t":63,"on":"panel","what":"line","line":"move.go"},{"t":66,"on":"camera","what":"cam","set":"cell","view":"nucleus","spin":12,"ease":"spin"}],"fp":"0e295acf","narration":{"sync":[[0,0],[66,66]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"A cell"},"ch.rooms":{"en":"Its rooms"},"ch.where":{"en":"Where proteins work"},"ch.move":{"en":"One protein moves"},"title.lede":{"en":"A cell story, made from the cell template"},"title.size":{"en":"An illustrative human cell, about 20 micrometres across, wrapped in its plasma membrane."},"title.copy":{"en":"Its sources are packages/starter-cell/src: make them yours."},"title.credits":{"en":"Made with the app's kit, engine and cell parts. Locations from UniProt and the Human Protein Atlas."},"rooms.title":{"en":"Its rooms"},"rooms.nucleus":{"en":"The nucleus holds the genes. Around it, the endoplasmic reticulum folds new proteins and the Golgi sorts them."},"rooms.others":{"en":"Mitochondria make energy; lysosomes digest; endosomes carry cargo in from the surface; peroxisomes break down some fats."},"rooms.count":{"en":"In this map: {0} mitochondria, {1} lysosomes, {2} endosomes, {3} peroxisomes and {4} nuclear pores."},"where.title":{"en":"Where proteins work"},"where.placed":{"en":"{0} proteins, each drawn in the places where it is documented: {1} places in this map."},"where.er":{"en":"One place alone: the ER, its membrane channel and the folding helpers inside it."},"where.map":{"en":"Membrane proteins sit in their membranes; the others fill the room they work in."},"move.title":{"en":"One protein moves"},"move.wait":{"en":"NF-κB waits in the cytosol, held there by IκB-alpha."},"move.into":{"en":"A signal has IκB-alpha destroyed: NF-κB passes a nuclear pore into the nucleus and switches inflammation genes on."},"move.explore":{"en":"Explore mode follows: show one place, select a protein, send the signal again."},"move.go":{"en":"Explore"},"lbl.pm":{"en":"<b>Plasma membrane</b> · the cell's edge"},"lbl.nuc":{"en":"<b>Nucleus</b> · the genes"},"lbl.er":{"en":"<b>ER</b> · folds proteins"},"lbl.golgi":{"en":"<b>Golgi</b> · sorts them"},"lbl.mito":{"en":"<b>Mitochondria</b> · energy"},"lbl.lyso":{"en":"<b>Lysosomes</b> · digestion"},"lbl.erp":{"en":"<b>ER</b> · its proteins alone"},"lbl.mover":{"en":"<b>NF-κB</b> · RELA"},"tab.scenes":{"en":"Scene"},"tab.parts":{"en":"Cell"},"scene.cell":{"en":"Cell"},"scene.cell.about":{"en":"An illustrative human cell and a few of its proteins, each where it is documented. Point at a protein for its name; press it to select it."},"x.cellShell":{"en":"Membranes"},"x.cellMove":{"en":"NF-κB signal"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['cell'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the cell drawn: the proteins as balls in one draw (BALLD), the cell's skins (CELLD) and the cell as a set (cellSet:
// the group @cell; tools/engine/SPEC.md, "The cell (S1)"). Its options are the set's own, in sets/cell.js
//#use BALLD CELLD cellSet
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
const NARROW = { cell: { default: 1.15, close: 1.1 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text: the proteins' (facts),
// and the made cell's (madeFacts(CELLK.model()): its organelles counted, merged in as buildStory begins, before storyHTML
// reads them)
const FACTS = STARTER_CELL_DATA.facts;
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the ER's place number, which
// cell_iso jumps to, and the moving protein's number in the data's list, which cell_sel jumps to
function storyVals() { return { er: CELLK.ix('er'), mover: FACTS.moverIx }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.size">${T('title.size')}</p>
      <p data-line="title.copy">${T('title.copy')}</p>
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    rooms: `<h2 data-line="rooms.title">${T('rooms.title')}</h2>
      <p data-line="rooms.nucleus">${T('rooms.nucleus')}</p>
      <p data-line="rooms.others">${T('rooms.others')}</p>
      <p data-line="rooms.count" class="amber">${T('rooms.count', num(FACTS.mitos), num(FACTS.lysos), num(FACTS.endos), num(FACTS.peroxs), num(FACTS.pores))}</p>`,
    where: `<h2 data-line="where.title">${T('where.title')}</h2>
      <p data-line="where.placed">${T('where.placed', num(FACTS.proteins), num(FACTS.places))}</p>
      ${turns(`<p data-line="where.er" style="color:${CYAN}">${T('where.er')}</p>`, `<p data-line="where.map">${T('where.map')}</p>`)}`,
    move: `<h2 data-line="move.title">${T('move.title')}</h2>
      <p data-line="move.wait">${T('move.wait')}</p>
      <p data-line="move.into">${T('move.into')}</p>
      <p data-line="move.explore" class="amber">${T('move.explore')}</p>
      <p data-line="move.go"><button class="btn primary" id="btnGoExplore" type="button">${T('move.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). The made cell's numbers are merged into FACTS first
function buildStory() {
  Object.assign(FACTS, STARTER_CELL_DATA.madeFacts(CELLK.model()));
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the cell (a set) with the Cell tab: one place shown alone, the membranes and the move as switches, and the
// protein selected (the group @cell-pane: tools/engine/SPEC.md, "The cell (S1)"), page and headset alike; pointing at a
// protein names it, pressing it selects it (the four pick parts the group brings, in place of @explore-std's stubs, which
// the last line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard
// story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use cellOk cellOf cellPress cellRows
// the proteins picked, pointed at and pressed, in place of the four stubs
//#use pickWith~3 pickPos~3 pickText~3 choosePick~3
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Cell tab's rows are the
// engine's own words (cellRows), in English
const SCENES = [
  ['cell', T('scene.cell'), T('scene.cell.about')],
];
// (the Cell tab's key, parts, is not the set's name, which tools/packages/new.mjs puts in for cell: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['parts', T('tab.parts')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Cell tab's fields (each optional: the
// tab shows a control only where its field is here), each carried into the cell set's params in explore mode (param): one
// place shown alone (cellIso: a place's key, '' all), the protein selected (cellSel: its number in the data's list, -1
// none; a press sets it by hand), the membranes (cellShell, a switch) and the move (cellMove, a switch: the move eases
// through, a function of its param, so it plays forward when switched on and back when off)
const XDEF = {
  cellIso: { first: '', kind: 'str', ok: cellOk.place, param: v => ({ cell_iso: CELLK.ix(v) }) },
  cellSel: { first: -1, kind: 'int', ok: cellOk.prot, param: 'cell_sel' },
  cellShell: { first: true, kind: 'bool', toggle: () => T('x.cellShell'), param: 'cell_shell' },
  cellMove: { first: false, kind: 'bool', toggle: () => T('x.cellMove'), param: 'cell_move' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Cell tab's rows (cellRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], parts: cellRows };
// params that pick something by number jump to their new value instead of easing: the place shown alone and the protein
// selected
const STEP = new Set(['cell_iso', 'cell_sel']);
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
