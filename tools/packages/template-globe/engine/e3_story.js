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
const NARROW = { earth: { default: 1.15 } };
// the globe (tools/packages/AUTHORING.md, section 13, "A globe story"): a label pinned to a place fades as it slips behind
// the Earth (labelFade, which the shared placeLabels and the headset's placeLabelXR ask), and a legend for the panel
// (legendHTML: a swatch and words a line, each at its time: a line of the timeline by its name); the globe's views as the
// camera's (globeToView: cam's views, default GLOBE.explore, europe GLOBE.views'; spin turns the globe by degrees of longitude)
//#use globeToView labelFade legendHTML
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = YOURKEY_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.earth">${T('title.earth')}</p>
        <ul class="steps">${step('title.set', CYAN, T('title.set.name'), T('title.set'))}</ul>`,
      `<p data-line="title.copy">${T('title.copy')}</p>
        <p class="credits" data-line="title.credits">${T('title.credits')}</p>`)}`,
    places: `<h2 data-line="places.title">${T('places.title')}</h2>
      <p data-line="places.fade">${T(FACTS.places === 1 ? 'places.fade.one' : 'places.fade', num(FACTS.places))}</p>
      ${legendHTML([[CYAN, T('places.vienna'), 'places.vienna'], [AMBER, T('places.tokyo'), 'places.tokyo']])}
      <p data-line="places.explore" class="amber">${T('places.explore')}</p>
      <p data-line="places.go"><button class="btn primary" id="btnGoExplore" type="button">${T('places.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). A story label on a place by name or by number, and a sound cue from a place,
// are the data's
function buildStory() {
//#use @story-end
}
