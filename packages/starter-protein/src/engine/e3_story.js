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
//#use @story-end
}
