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
//#use @story-std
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
//#use @story-end
}
