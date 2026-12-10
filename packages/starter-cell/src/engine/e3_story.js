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
//#use @story-std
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
//#use @story-end
}
