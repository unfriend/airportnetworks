//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('starter-zoom', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// The default head (tools/engine/defaults/e1_head.js, its later changes reaching this story) and, after its last //#use
// line, the data halves of the zoom's levels and of the zoom itself, here in the head, before the sets: the body's organs
// and models (BODYK, ORGANK: @body-data), the cell's model and places (CELLK: @cell-data), the proteins' crowd (PROTK:
// @prot-data) and the zoom's chain, weights, frames and scale bar (ZOOMK: @zoom-data; tools/engine/SPEC.md, "The zoom
// across scales (S4)")
//#use BODYK ORGANK
//#use CELLK
//#use PROTK
//#use ZOOMK
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'starter-zoom';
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
// it. Every number the story quotes is computed here, once, into STARTER_ZOOM_DATA.facts, which engine/e3_story.js reads as
// FACTS (with the sizes it reads off the zoom's levels, sets/zoom.js): never typed into the text.
//
const STARTER_ZOOM_DATA = (() => {
  // where on the Earth the body stands: a name and [latitude, longitude] (the globe's place, the zoom's first step down)
  const place = { key: 'vienna', name: 'Vienna', at: [48.21, 16.37] };
  // the body's organs, one a line, in the order the story shows them: key | name | what it does (BODYK.parse; tools/engine/
  // SPEC.md, "The body (S3)"): each one of BODYK's, placed by anatomy. The zoom goes into the one named in, below
  const organs = `
brain|Brain|thinks, feels and steers the rest of the body
lungs|Lungs|take in oxygen and give off carbon dioxide
heart|Heart|pumps blood round the body
liver|Liver|stores sugar, makes proteins for the blood and clears waste
stomach|Stomach|churns food with acid and starts to digest it
kidneys|Kidneys|filter the blood and make urine
intestine|Small intestine|digests food and takes it into the blood
`;
  // the cell's proteins, one a line: symbol | name | what it does | where it is (CELLK.parse; tools/engine/SPEC.md, "The cell
  // (S1)"): each place a documented one (the Human Protein Atlas, UniProt), a textbook's line for what it does
  const cell = `
ALB|Albumin|the blood's main protein, made in the liver|er:in ext
INSR|Insulin receptor|senses insulin at the surface|pm
GAPDH|GAPDH|a step in breaking down sugar|cyto
TUBB|Beta-tubulin|builds microtubules|cytosk:mt
ACTB|Actin|builds filaments under the membrane|cytosk:actin
POLR2A|RNA polymerase II|reads genes into messenger RNA|nuc
NPM1|Nucleophosmin|helps build ribosomes|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
SEC61A1|Sec61 alpha|the channel into the ER|er
CS|Citrate synthase|starts the citric acid cycle|mito:in
CAT|Catalase|breaks down hydrogen peroxide|perox:in
`;
  // the proteins of the crowd, one a line: key | name | what it does | credit | share | genes (PROTK.parse; tools/engine/
  // SPEC.md, "Proteins (S2)"), each with its structure file in the package's models/ folder (src/models.json's recipe); the
  // first is the one the zoom ends on
  const proteins = `
ubq|Ubiquitin|marks proteins to be broken down|PDB 1UBQ (Vijay-Kumar et al., 1987)|0.45|UBB UBC
cam|Calmodulin|carries calcium signals to other proteins|PDB 1CLL (Chattopadhyaya et al., 1992)|0.15|CALM1 CALM2 CALM3
actin|Actin|builds the filaments that shape a cell|PDB 1ATN (Kabsch et al., 1990)|0.25|ACTA1 ACTB
tub|Tubulin|an alpha-beta pair: the building block of microtubules|PDB 1JFF (Lowe et al., 2001)|0.15|TUBA1A TUBB
`;
  const crowd = { side: 550, want: 600, seed: 23 };
  // the organ the zoom goes into (a key above)
  const into = 'liver';
  // what the text quotes, computed from the lines above (src/test-data.mjs checks that they agree with the parts' reading)
  const rows = t => t.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#').map(l => l.split('|').map(s => s.trim()));
  const O = rows(organs), C = rows(cell), P = rows(proteins), ix = O.findIndex(r => r[0] === into);
  const facts = { organs: O.length, intoIx: ix, intoName: ix >= 0 ? O[ix][1].toLowerCase() : '', cellProteins: C.length, proteins: P.length,
    molecules: crowd.want, sideNm: crowd.side / 10, hero: P.length ? P[0][1].toLowerCase() : '', place: place.name };
  return { place, organs, cell, proteins, crowd, into, facts };
})();

// The zoom template's set: one zoom across scales on the shared parts (tools/engine/e2_scene.js's zoomSet; tools/engine/
// SPEC.md, "The zoom across scales (S4)"), from the Earth to a person, into an organ, a cell, the proteins in it and one of
// them. Each level is a set of its own (the globe parts', bodySet, cellSet, protSet: each S1 to S3's, with its options here; a
// set may be two levels, as protSet is the crowd and then one protein alone), with its
// size in metres (what it measures across), its unit (the metres of one of its set's units) and where it sits in the level
// before it: on a globe at a place ([lat, lon], its axes east, up and south), else at a point or an anchor of the level
// before (at), its own point set there (origin) and its turn. A level's canvas is the colour of its stuff, drawn round the
// view after it has grown past the view and until the next is whole (where no level is drawn: chain refuses a zoom without
// one there). The levels' windows (in, out, outXR: ZOOMK.TIER unsaid) say when each comes in and goes; the globe keeps
// longer than the others (its surface lies under the focus, away from a wearer's head). One value moves it all: zoom_z, the
// view's size (log10 of the metres across it), which the timeline ramps (at most half a decade a second at a ramp's peak:
// the build warns, ZOOMK.pace); every level's own params are the zoom's too (body_org, cell_prot, prot_kind, mol_look ...). Explore
// mode's Zoom tab drives zoom_z and the selection through XDEF (engine/e4_explore.js). Anchors: centre, focus and each
// level's as <level>.<anchor> (earth.vienna, body.liver, cell.nuc, prot.ubq, mol.hero ...)
// the globe's options (globeOptions: the airports story's look; its place the data's, where the body stands)
const GLOBE = globeOptions({ explore: [30, 10, 2.2, 0, 0], places: { [STARTER_ZOOM_DATA.place.key]: STARTER_ZOOM_DATA.place.at } });
const BODY = { organs: STARTER_ZOOM_DATA.organs, spot: [0, 0.25, 0.42], focusR: 0.22 };
const CELL = { proteins: STARTER_ZOOM_DATA.cell, per: 8, detail: 0.5 };
const PROT = { proteins: STARTER_ZOOM_DATA.proteins, crowd: STARTER_ZOOM_DATA.crowd, size: 1.2, heroR: 0.32 };
// (the protein alone: protSet's hero with no crowd, the data's first protein, at heroR in its set's units)
const MOL = { proteins: STARTER_ZOOM_DATA.proteins, crowd: false, heroR: 0.32 };
const ZOOM = {
  levels: [
    // the Earth: the globe's radius is 1 (GLOBE.r), so a unit is the Earth's radius
    { name: 'Earth', size: 1.2742e7, unit: 6.371e6, globe: true, canvas: '#3c5a3e', out: [1.8, 2.4],
      make: K => globeSet(K, GLOBE, 'earth'), prep: () => globePrep(GLOBE) },
    // a person standing at the place, a unit a metre, the feet on the ground
    { name: 'Body', size: 1.8, unit: 1, place: STARTER_ZOOM_DATA.place.at, origin: [0, -0.93, 0], focus: [0, 0, 0], canvas: '#7a3428',
      make: K => bodySet(K, BODY, 'body'), prep: ms => bodyPrep(BODY, ms) },
    // a cell of the organ the zoom goes into (the starter's a liver cell: 20 micrometres across, its radius a unit)
    { name: 'Cell', size: 2e-5, unit: 1e-5, at: STARTER_ZOOM_DATA.into, canvas: '#183a44',
      make: K => cellSet(K, CELL, 'cell') },
    // the proteins' crowd, a cube 55 nanometres a side (1.2 of its units), in the cell's cytosol; its own hero stays hidden
    // (prot_one 0: the next level is the one protein). In a headset it goes sooner than a level's usual (outXR: from 0.8 to
    // 1.6 times the view, not 1.25 to 2.5), so the crowd seen from inside and the one protein coming in, the starter's
    // heaviest moment, are not drawn together there (tools/packages/DRAWING.md, "The zoom across scales"; not measured on a
    // headset yet)
    { name: 'Proteins', size: 5.5e-8, unit: 5.5e-8 / 1.2, at: [0.55, 0.15, 0.35], outXR: [-0.1, 0.2],
      make: K => protSet(K, PROT, 'prot'), prep: ms => protPrep(PROT, ms) },
    // one protein at its true size in the crowd's middle; a unit is what its radius makes it, read off its file once the set
    // is made (heroR set units are its own radius); in explore mode it stays shown (protSet's own explore hides a hero). Its
    // size is the view's at this level, a number here (the slider's ends are read off the sizes before any set is made): the
    // longest side of the first protein's structure file (ubiquitin's model, 4.6 nm: models/index.json's size, in angstroms),
    // a decade below the crowd at least. With another protein first in the data, give its longest side here (src/
    // test-data.mjs checks the two agree); the words quote the side read off the file itself (engine/e3_story.js, molLong)
    { name: 'One protein', size: 4.6e-9, unit: s => 1e-10 * s.protv.info(0).radius / MOL.heroR, at: [0, 0, 0],
      explore: { mol_one: 1, mol_fit: 0, mol_look: 2 },
      make: K => protSet(K, MOL, 'mol'), prep: ms => protPrep(MOL, ms) },
  ],
  // (the slider's ends: past the Earth by 0.6 decades, into the one protein by 0.6, its building blocks a nanometre across)
  above: 0.6, below: 0.6,
};
SETS.zoom = K => zoomSet(K, ZOOM, 'zoom');
SETS.zoom.prep = ms => zoomPrep(ZOOM, ms);   // each level's own making, then its set, a step at a time in the load's steps

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The Earth","a":0,"b":25},{"key":"body","name":"A person","a":25,"b":40},{"key":"cell","name":"A cell","a":40,"b":58},{"key":"prot","name":"Proteins","a":58,"b":74},{"key":"explore","name":"Explore","a":74,"b":82}],"start":{"zoom_z":7.4,"zoom_ruler":0,"zoom_canvas":1,"zoom_glide":0,"body_pet":0,"body_scan":1,"body_org":0,"body_names":0,"body_sys":-1,"body_sel":-1,"body_focus":0,"body_turn":0,"cell_org":0,"cell_prot":0,"cell_shell":1,"cell_iso":-1,"cell_sel":-1,"cell_move":0,"prot_one":0,"prot_look":0,"prot_hero":0,"prot_chain":-1,"prot_open":1,"prot_fit":1,"prot_kind":-1,"prot_sel":-1,"prot_turn":0,"mol_one":1,"mol_look":0,"mol_hero":0,"mol_chain":-1,"mol_open":0,"mol_fit":0,"mol_kind":-1,"mol_sel":-1,"mol_turn":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"zoom","view":"default","spin":-4},{"t":0.2,"on":"zoom","what":"show","dur":1.8},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"zoom_ruler","what":"ramp","dur":1.5,"from":0,"to":1},{"t":3,"on":"panel","what":"line","line":"title.earth","dur":7},{"t":3,"on":"labels","what":"label","set":"zoom","at":"earth.vienna","html":"{lbl.place}","dur":6,"cls":"amb"},{"t":4,"on":"zoom_z","what":"ramp","dur":21,"from":7.4,"to":0.6},{"t":4,"on":"sound","what":"cue","name":"whoosh","set":"zoom","at":"focus","note":"down towards the place"},{"t":10,"on":"panel","what":"line","line":"title.down"},{"t":18,"on":"body_pet","what":"ramp","dur":9,"from":0,"to":1},{"t":18,"on":"panel","what":"line","line":"title.credits"},{"t":21,"on":"body_org","what":"ramp","dur":8,"from":0,"to":"$n"},{"t":21,"on":"sound","what":"cue","name":"grow","set":"zoom","at":"body.chest","opt":{"dur":8,"gain":0.3},"note":"the organs come in"},{"t":25.1,"on":"panel","what":"line","line":"body.title"},{"t":26,"on":"body_names","what":"ramp","dur":1.5,"from":0,"to":1},{"t":26,"on":"panel","what":"line","line":"body.size"},{"t":32,"on":"body_sel","what":"jump","from":-1,"to":"$into"},{"t":32,"on":"sound","what":"cue","name":"pick","set":"zoom","at":"body.sel","note":"the organ the zoom goes into"},{"t":32,"on":"panel","what":"line","line":"body.into"},{"t":32.5,"on":"labels","what":"label","set":"zoom","at":"body.sel","html":"{lbl.into}","dur":6,"cls":"cyn"},{"t":36,"on":"body_names","what":"ramp","dur":1.5,"from":1,"to":0},{"t":40,"on":"zoom_z","what":"ramp","dur":15,"from":0.6,"to":-4.4},{"t":40,"on":"sound","what":"cue","name":"whoosh","set":"zoom","at":"focus","note":"into the organ"},{"t":40.1,"on":"panel","what":"line","line":"cell.title"},{"t":44,"on":"panel","what":"line","line":"cell.size"},{"t":48,"on":"cell_org","what":"ramp","dur":6,"from":0,"to":10},{"t":50,"on":"panel","what":"line","line":"cell.parts"},{"t":51,"on":"cell_prot","what":"ramp","dur":4,"from":0,"to":1},{"t":56,"on":"body_sel","what":"jump","from":"$into","to":-1},{"t":58,"on":"zoom_z","what":"ramp","dur":8,"from":-4.4,"to":-7},{"t":58,"on":"sound","what":"cue","name":"whoosh","set":"zoom","at":"focus","note":"into the cytosol"},{"t":58.1,"on":"panel","what":"line","line":"prot.title"},{"t":60,"on":"prot_turn","what":"ramp","dur":22,"from":0,"to":40},{"t":61,"on":"panel","what":"line","line":"prot.crowd"},{"t":64,"on":"prot_kind","what":"jump","from":-1,"to":0},{"t":67,"on":"zoom_z","what":"ramp","dur":4,"from":-7,"to":-8.2},{"t":67,"on":"mol_turn","what":"ramp","dur":15,"from":0,"to":30},{"t":68,"on":"mol_look","what":"ramp","dur":2,"from":0,"to":1},{"t":68,"on":"panel","what":"line","line":"prot.one"},{"t":69,"on":"labels","what":"label","set":"zoom","at":"mol.hero","html":"{lbl.hero}","dur":5,"cls":"amb"},{"t":70.5,"on":"mol_look","what":"ramp","dur":2,"from":1,"to":2},{"t":74,"on":"camera","what":"cam","set":"zoom","view":"default","spin":6},{"t":74.6,"on":"panel","what":"line","line":"explore.title"},{"t":75.5,"on":"panel","what":"line","line":"explore.how"},{"t":78,"on":"panel","what":"line","line":"explore.go"},{"t":82,"on":"camera","what":"cam","set":"zoom","view":"default","spin":8,"ease":"spin"}],"fp":"ed8b85be","narration":{"sync":[[0,0],[82,82]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"The Earth"},"ch.body":{"en":"A person"},"ch.cell":{"en":"A cell"},"ch.prot":{"en":"Proteins"},"ch.explore":{"en":"Explore"},"title.lede":{"en":"A zoom story, made from the zoom template"},"title.earth":{"en":"The Earth, {0} across. The bar below says how much of it fits across the view."},"title.down":{"en":"Down towards {0}: each power of ten, the bar steps from 5 to 2 to 1 and the view keeps going."},"title.credits":{"en":"Made with the app's kit, engine and zoom parts. The globe is the network theory story's, the body the LBI tour's scan with the microanatomy story's organs, the cell and the proteins the shared parts'."},"body.title":{"en":"A person"},"body.size":{"en":"A person, about {0} tall, and {1} of the organs inside."},"body.into":{"en":"Into the {0}."},"cell.title":{"en":"A cell"},"cell.size":{"en":"A {2} cell, about {0} across: some {1} of them would line up across a millimetre."},"cell.parts":{"en":"{0} of its proteins, each where it is found in our cells."},"prot.title":{"en":"Proteins"},"prot.crowd":{"en":"A cube of the cell's inside, {0} a side, {1} powers of ten below the Earth: {2} molecules of {3} proteins, packed so that none overlaps."},"prot.one":{"en":"One protein, {0}, about {1} at its longest: from its rough shape to each of its building blocks."},"explore.title":{"en":"Explore"},"explore.how":{"en":"Pick a level to glide there, or slide the view's size; point at an organ, a protein or a molecule for its name, press it to select it."},"explore.go":{"en":"Explore"},"lbl.place":{"en":"<b>Vienna</b> · where we stand"},"lbl.into":{"en":"<b>The liver</b> · where we go in"},"lbl.hero":{"en":"<b>Ubiquitin</b> · one protein"},"tab.scenes":{"en":"Scene"},"tab.scales":{"en":"Zoom"},"scene.zoom":{"en":"Zoom"},"scene.zoom.about":{"en":"From the Earth to one protein. Pick a level or slide the view's size; point at something for its name; press it to select it."},"x.zoomZ":{"en":"Across the view"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['zoom'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the parts of the zoom's levels and of the zoom: the Earth as a set (globeOptions, globeSet, globePrep, from
// @globe-look), the body (@body), the cell (@cell), the proteins (@prot, BALLD dropped: @cell has it) and the zoom that holds
// them (@zoom: tools/engine/SPEC.md, "The zoom across scales (S4)"). The levels themselves, their options (the globe's GLOBE
// among them), their sizes and where each sits, are sets/zoom.js's, so the set harness draws the zoom alone. The sets are
// updated by updateSets~3 in place of the default's updateSets~2 (dropped on the first line): a hidden set builds by turns
// and is sent to the card one thing a frame (buildTurn, primeCheck, primeStep: @zoom brings them), the zoom's levels with it
//#use GLOBE_LAND globeOptions globeBytes globeRings globeW globeMask globeTexture globeGLSL globeMaterial atmosphereMaterial
//#use globeSphere globeAtmosphere globeLight globeShows globeXYZ globeLL globeKm
//#use globeSet globePrep
//#use bodyCloud bodyPrep bodySet
//#use BALLD CELLD cellSet
//#use MOLS molLoad molParse molMaterial molCoarse MOLC protPrep protSet
//#use BUILD buildMs buildTurn PRIME primeCheck primeStep zoomKit zoomDraw zoomPrep zoomMake zoomSet
//#use updateSets~3
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). The zoom is one param, zoom_z (the view's size: log10 of the metres across
// it), ramped like any other, at most half a decade a second at a ramp's peak (the build warns: tools/engine/SPEC.md, "The
// zoom across scales (S4)"). Retime a copy in the studio's lane view and bake it back with node tools/engine/bake.mjs
// <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The narration as data"): the
// story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there, spoken from each line's
// data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script"). The words are data too:
// text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)"; tools/packages/AUTHORING.md,
// section 15), each by its key in each of the story's languages, read here by T('<key>', ...values) ({0}, {1} ... filled
// in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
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
// (the globe set's views are written as the globe parts write them: globeToView, a globe story's camera part)
//#use globeToView
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { zoom: { default: 1.1, side: 1.1, top: 1.1 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b';
// the numbers the story quotes, computed once from the data (sets/data.js) and from the zoom's levels (sets/zoom.js: their
// sizes, in words as the scale bar writes them, ZOOMK.words), never typed into the text: each level's size, how many cells
// of that size line up across a millimetre, and how many powers of ten lie between the Earth and the proteins' crowd
const FACTS = STARTER_ZOOM_DATA.facts;
const SIZE = ZOOM.levels.map(o => ZOOMK.words(o.size));
Object.assign(FACTS, { earth: SIZE[0], body: SIZE[1], cell: SIZE[2], crowd: SIZE[3], mol: SIZE[4], perMm: Math.round(1e-3 / ZOOM.levels[2].size),
  decades: Math.round(Math.log10(ZOOM.levels[0].size / ZOOM.levels[3].size)) });
// the one protein's longest side, read off its structure file once the zoom is made (the last level's size is the view's
// there, typed in sets/zoom.js: the slider's ends are read before any set is made); before that, that size's words
const molLong = () => {
  const z = zoomOf(), s = z && z.sets[z.n - 1], m = s && s.protv && s.protv.info(0);
  return m ? ZOOMK.words(1e-10 * Math.max(m.size[0], m.size[1], m.size[2])) : FACTS.mol;
};
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the organs' number, which body_org
// ramps to (all shown), and the organ the zoom goes into (body_sel), by number
function storyVals() { return { n: FACTS.organs, into: FACTS.intoIx }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.earth">${T('title.earth', FACTS.earth)}</p>`, `<p data-line="title.down" style="color:${AMBER}">${T('title.down', FACTS.place)}</p>`)}
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    body: `<h2 data-line="body.title">${T('body.title')}</h2>
      <p data-line="body.size">${T('body.size', FACTS.body, num(FACTS.organs))}</p>
      <p data-line="body.into" style="color:${CYAN}">${T('body.into', FACTS.intoName)}</p>`,
    cell: `<h2 data-line="cell.title">${T('cell.title')}</h2>
      <p data-line="cell.size">${T('cell.size', FACTS.cell, num(FACTS.perMm), FACTS.intoName)}</p>
      <p data-line="cell.parts">${T('cell.parts', num(FACTS.cellProteins))}</p>`,
    prot: `<h2 data-line="prot.title">${T('prot.title')}</h2>
      <p data-line="prot.crowd">${T('prot.crowd', FACTS.crowd, num(FACTS.decades), num(FACTS.molecules), num(FACTS.proteins))}</p>
      <p data-line="prot.one" style="color:${AMBER}">${T('prot.one', FACTS.hero, molLong())}</p>`,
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
// Explore mode: the zoom (a set) with the Zoom tab: the levels as chips (each takes the view there, gliding at a scale's
// pace), the view's size as a slider (its words the scale bar's), what is across the view and the thing selected on the
// level on show (the group @zoom-pane: tools/engine/SPEC.md, "The zoom across scales (S4)"), page and headset alike;
// pointing at an organ, a protein of the cell or a molecule of the crowd names it, pressing it selects it (the four pick
// parts the group brings, in place of @explore-std's stubs, which the last line drops with STEP). The rest is shared: the
// group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"); a story adds to it with functions
// of its own, exploreMore(tg, c) and tabPicked(k)
//#use zoomOk zoomOf zoomSelP zoomPress zoomRows zoomTick zoomPanelSig zoomSig
// the things picked, pointed at and pressed, in place of the four stubs
//#use pickWith~6 pickPos~6 pickText~6 choosePick~6
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Zoom tab's rows are the
// engine's own words (zoomRows), in English
const SCENES = [
  ['zoom', T('scene.zoom'), T('scene.zoom.about')],
];
// (the Zoom tab's key, scales, is not the set's name, which tools/packages/new.mjs puts in for zoom: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['scales', T('tab.scales')]];
// the slider's ends, from the levels' sizes (sets/zoom.js: XDEF is read before the set is made)
const ZOOM_RANGE = ZOOMK.range(ZOOM.levels, ZOOM);
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Zoom tab's fields (each optional: the tab
// shows a control only where its field is here), each carried into the zoom set's params in explore mode (param): the
// view's size (zoomZ: log10 of the metres across the view, a slider whose words are the scale bar's; explore mode first
// shows the one protein where the story ends: -8.14 is log10 of 4.6 nm, plus 0.2, the last level's home) and the thing selected (zoomSel: [level, thing],
// [-1, -1] none; a press sets it by hand; zoomSelP gives it to that level's own <level>_sel, the others' -1)
const XDEF = {
  zoomZ: { first: -8.14, kind: 'num', num: { label: () => T('x.zoomZ'), min: ZOOM_RANGE[0], max: ZOOM_RANGE[1], step: 0.05, text: v => ZOOMK.words(Math.pow(10, v)) },
    ok: zoomOk.z, param: 'zoom_z' },
  zoomSel: { first: [-1, -1], kind: 'int[]', ok: zoomOk.sel, param: v => zoomSelP(v) },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Zoom tab's rows (zoomRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], scales: zoomRows };
// params that pick something by number, or that the zoom set eases itself, jump to their new value instead of easing: the
// view's size (the zoom set glides to it at a scale's pace), the glide, and the levels' own step params (a system, an organ,
// a place, a protein, a chain, a kind, a molecule), the one protein's as the crowd's
const STEP = new Set(['zoom_z', 'zoom_glide', 'body_sys', 'body_sel', 'cell_iso', 'cell_sel', 'prot_hero', 'prot_chain', 'prot_kind', 'prot_sel',
  'mol_hero', 'mol_chain', 'mol_kind', 'mol_sel']);
// the Zoom tab kept up to date while the view glides by itself (a chip pressed, the slider, a shared room's view): its words
// and the chip lit taken again at most four times a second, the page's panes written again then and the headset's panel
// drawn again (zoomTick, each frame of explore mode; zoomPanelSig, the headset panel's signature), never a frame
function exploreMore() { zoomTick(); }
const sigMainXS = () => zoomPanelSig();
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
