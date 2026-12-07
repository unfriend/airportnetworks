//#use head
// ================================================================== STORY ==
// the sets, in the order they appear in the story (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['earth'];
// The chapters, on story time (seconds): a key, the name on the timeline, and where each begins and ends.
const CH = [
  { key: 'title', name: 'The Earth', a: 0, b: 20 },
  { key: 'places', name: 'Places', a: 20, b: 40 },
];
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
// panel (legendHTML: a swatch and words a line, each at its time)
//#use globeToView labelFade legendHTML
//#use f2 word listOf
//#use inkCol swCol
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the places the story names, [lat, lon] (Vienna is GLOBE.places' too: an anchor by name; Tokyo a point by number)
const TOKYO = '35.7_139.7';

function buildStory() {
  // fade a set in over [t0, t1] and out over [t2, t3]
  const show = (k, t0, t1, t2, t3) => { ramp(k + '_a', t0, t1, 0, 1); if (t2 !== undefined) ramp(k + '_a', t2, t3, 1, 0); };
  // values a set starts the story with (keyed at time 0, so a set's resting defaults never leak into the story)
  const start = vals => { for (const n in vals) if (n in DEF) key(n, 0, vals[n]); };
  const step = (at, out, col, b, text) => `<li data-at="${at}"${out ? ` data-out="${out}"` : ''} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // Each chapter's text: data-at is when a line appears (seconds into the chapter), data-out when it goes. The headset's
  // panel cannot scroll, so no chapter shows more than fits at once: parts that take turns in one place (turns), each
  // fading out as the next comes.
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const html = {
    title: `<h1 data-at="0.6">${esc(XR_TITLE)}</h1>
      <p class="lede" data-at="1.6">A globe story, made from the globe template</p>
      ${turns(`<p data-at="3" data-out="11.5">The Earth, its land, lakes and grid, lit from over your shoulder.</p>
        <ul class="steps">${step(6, 11.5, CYAN, 'A set', 'the globe, faded in and out by the story')}</ul>`,
      `<p data-at="12">Copy tools/packages/template-globe to packages/&lt;key&gt;/src and make it yours.</p>
        <p class="credits" data-at="15">Made with the app's kit, engine and globe parts.</p>`)}`,
    places: `<h2 data-at="0.6">Places</h2>
      <p data-at="1.5">A label pinned to a place fades as the place turns away behind the globe.</p>
      ${legendHTML([[CYAN, 'Vienna, a place by name', 2.5], [AMBER, 'Tokyo, a place by number', 4]])}
      <p data-at="8" class="amber">Explore mode follows: the globe's views as buttons.</p>
      <p data-at="12"><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>`,
  };

  // the story panel: a section a chapter from html, and each element with a data-at shown from then (the parts
  // chapterSections and chapterItems; where your panel is built otherwise, write your own here, or drop one part:
  // //#use @chapters -chapterItems, then your own lines)
//#use @chapters

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // cam(t, set, view, spin, ease, nudge): a waypoint at time t, a set's named view turned by spin degrees (the part cam)
//#use cam
  // (the globe's views: default is GLOBE.explore, europe GLOBE.views'; spin turns the globe by degrees of longitude)
  let a, b;
  a = C.title.a; b = C.title.b;
  show('earth', 0.2, 2);
  cam(a, 'earth', 'default', -20);
  cam(b - 1, 'earth', 'default', 10, 'spin');
  a = C.places.a; b = C.places.b;
  cam(a + 3, 'earth', 'europe', 0);
  cam(b - 6, 'earth', 'europe', 100);
  cam(b, 'earth', 'default', 0);
  // ---- sound effects (sfxCue: story time, a sound, where it comes from (set, anchor or point), its options): the shell's
  // library (sfx.js, SFX_LIB) plays them through HOST.audio.fx
  sfxCue(2, 'whoosh', 'earth', 'centre');
  sfxCue(C.places.a + 2.5, 'pick', 'earth', 'vienna');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);

  // --------------------------------------------------------- story labels
  // (the sets label their own parts; the story adds what the scene alone does not say)
  label('earth', 'vienna', '<b>Vienna</b>', C.places.a + 2.5, C.places.b - 1, 'cyn');
  label('earth', TOKYO, '<b>Tokyo</b>', C.places.a + 4, C.places.b - 1, 'amb');
}
// MORPH (the part): no set turns into another at a hand-over; a story whose set turns into the next writes
// const MORPH = { <the next set>: '<the set before>' }; here and takes MORPH off this line
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
