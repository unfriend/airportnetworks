//#use head
// ================================================================== STORY ==
// the sets, in the order they appear in the story (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['earth'];
// The chapters and the timed changes are data: timeline.json in this folder (src/timeline.json in a package), which the
// build pastes as TIMELINE (tools/packages/AUTHORING.md, section 4; tools/engine/SPEC.md, "The timeline as data"): each
// chapter's key, the name on the timeline, and where it begins and ends, on story time (seconds), and every event (a set
// shown, a param ramped, a camera waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view
// and bake it back with node tools/engine/bake.mjs <key>.
//#use TL_KINDS tlNorm tlChapters TLX
const CH = tlChapters();
// Narration timing: [time in the recording, story time] pairs; the story is stretched or squeezed between them so
// each cue lands on its sentence. Without a recording (the default: captions only) the story keeps its own clock.
// With one (audio/narration.mp3 in the package, played by tools/engine/defaults/e7_app.js) put the pairs here, and
// where each chapter's words end in it as NARRATION_ENDS = { title: 19.5, ... } (the slideshow lets the voice finish
// there).
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// DEF_MORE (the part): the engine's own params beside the sets' (DEF), none, nothing eased evenly or on a log scale;
// a story with its own writes const DEF_MORE = { ... }, LIN = new Set([...]), LOG = new Set([...]); here and takes
// DEF_MORE off this line
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// FIT (the part): no set's views nudged to fit beside the side panel on a wide screen; a story with its own
// writes const FIT = { <set>: { <view>: [daz, del, ddist, dtx, dty, dtz] } }; here (added to the set's own view,
// in story and explore mode alike) in place of this line
//#use FIT
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { earth: { default: 1.15 } };
//#use narrowOf anchorOf
// the globe (tools/packages/AUTHORING.md, section 13, "A globe story"; needs 320): a label pinned to a place fades as it
// slips behind the Earth (labelFade, which the shared placeLabels and the headset's placeLabelXR ask), and a legend for the
// panel (legendHTML: a swatch and words a line, each at its time: a line of the timeline by its name)
//#use globeToView labelFade legendHTML
//#use f2 word listOf
//#use inkCol swCol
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

  // the story panel: a section a chapter from html (the parts chapterSections and chapterItems; where your panel is built
  // otherwise, write your own here, or drop one part: //#use @chapters -chapterItems, then your own lines). A line whose
  // time your code works out keeps data-at="<seconds into its chapter>" (and data-out), which chapterItems times
//#use @chapters

  // ------------------------------------------------------------ timeline
  const wp = [];
  // cam(t, set, view, spin, ease, nudge): a waypoint at time t, a set's named view turned by spin degrees (the part cam),
  // which each cam event of the data calls (the globe's views: default is GLOBE.explore, europe GLOBE.views'; spin turns
  // the globe by degrees of longitude)
//#use cam
  // Everything timed is built here: from the data (timeline.json: each set shown or hidden, camera waypoint, story label
  // on a place by name or by number, panel line and sound cue from a place), then from your own code, tlRun's last
  // argument: what is worked out from the data rather than placed (hello's pulses along a path, timed from one of the
  // data's ramps by tlAt), run again each time a copy builds a timeline of its own. The third argument gives the values the
  // data names as "$name" ({ L1 } for "$L1"). Make nothing timed before tlRun: a copy that builds its own timeline would
  // lose it
  tlRun(wp, cam, {}, () => {
    // (none here: the template's whole timeline is data)
  });
}
// MORPH (the part): no set turns into another at a hand-over; a story whose set turns into the next writes
// const MORPH = { <the next set>: '<the set before>' }; here and takes MORPH off this line
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
