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
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script")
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

function buildStory() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
  // comes in (and, with a dur, when it goes; else at its chapter's end, and in the last chapter never). The headset's panel
  // cannot scroll, so no chapter shows more than fits at once: parts that take turns in one place (turns), each fading out
  // as the next comes.
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const html = {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">A globe story, made from the globe template</p>
      ${turns(`<p data-line="title.earth">The Earth, its land, lakes and grid, lit from over your shoulder.</p>
        <ul class="steps">${step('title.set', CYAN, 'A set', 'the globe, faded in and out by the story')}</ul>`,
      `<p data-line="title.copy">Copy tools/packages/template-globe to packages/&lt;key&gt;/src and make it yours.</p>
        <p class="credits" data-line="title.credits">Made with the app's kit, engine and globe parts.</p>`)}`,
    places: `<h2 data-line="places.title">Places</h2>
      <p data-line="places.fade">A label pinned to a place fades as the place turns away behind the globe. The data names ${FACTS.places === 1 ? 'one place' : `${fmt(FACTS.places)} places`}.</p>
      ${legendHTML([[CYAN, 'Vienna, a place by name', 'places.vienna'], [AMBER, 'Tokyo, a place by number', 'places.tokyo']])}
      <p data-line="places.explore" class="amber">Explore mode follows: the globe's views as buttons.</p>
      <p data-line="places.go"><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>`,
  };
  // the story panel's sections, a chapter each from html, then everything timed, built from the data (@story-end). What is
  // worked out from the data rather than placed goes in a function storyTimed() of the story's own (hello's pulses along a
  // path, timed from one of the data's ramps by tlAt), and the values the data names as "$name" in storyVals(). A story
  // label on a place by name or by number, and a sound cue from a place, are the data's
//#use @story-end
}
