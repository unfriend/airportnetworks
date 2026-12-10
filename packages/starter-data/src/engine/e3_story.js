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
const NARROW = { island: { default: 1.15, close: 1.2 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', GREEN = '#3ee08f';
// the story's lookup: its data pack (sets/data.js, written by src/data/gen_data.mjs) decoded once and looked up by field,
// item and column, each number with its source (DATAK.open: tools/engine/SPEC.md, "Data and sources (S5)"). The sets, the
// words and the Sources tab (@data-pane) read every number here; nothing is worked out from them in the app
const LOOK = DATAK.open(STARTER_DATA_DATA);
// the numbers the story quotes beyond those it looks up: counts, the wettest gauge and its wettest month, worked out by the
// generator when the data was made (STARTER_DATA_DATA.facts), never here
const FACTS = STARTER_DATA_DATA.facts;
// a number looked up, with its unit, and the label of its source (what the panel quotes: the number and where it is from)
const said = (k, i, j) => LOOK.text(k, i, j);
const from = (k, i, j) => { const s = LOOK.sourceOf(k, i, j); return s ? s.label : ''; };
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the wettest gauge, by number
// (island_sel), and the last month (island_month's end)
function storyVals() { return { wet: FACTS.wettest, last: FACTS.months - 1 }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const w = FACTS.wettest, wm = FACTS.wetMonth;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.gauges">${T('title.gauges', num(FACTS.gauges))}</p>
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    months: `<h2 data-line="months.title">${T('months.title')}</h2>
      <p data-line="months.each">${T('months.each')}</p>
      ${turns(`<p data-line="months.read" style="color:${AMBER}">${T('months.read', num(FACTS.gauges - FACTS.read), num(FACTS.read))}</p>`,
        `<p data-line="months.one" style="color:${CYAN}">${T('months.one', esc(LOOK.itemName('rain', w)), esc(LOOK.colName('rain', wm)), said('rain', w, wm), esc(from('rain', w, wm)))}</p>`)}`,
    year: `<h2 data-line="year.title">${T('year.title')}</h2>
      <p data-line="year.sum">${T('year.sum')}</p>
      <p data-line="year.wet" style="color:${GREEN}">${T('year.wet', esc(FACTS.wettestName), said('year', w), esc(from('year', w)))}</p>`,
    sources: `<h2 data-line="sources.title">${T('sources.title')}</h2>
      <p data-line="sources.each">${T('sources.each', num(FACTS.sources))}</p>
      <p data-line="sources.how">${T('sources.how')}</p>`,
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
