//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): a key, the name on the timeline, and where each begins and ends. The lab's story
// is only its title and a way into explore mode, where its scenes are (no narration: captions only, and few of them).
const CH = [
  { key: 'title', name: 'Draw lab', a: 0, b: 8 },
];
// Narration timing: [time in the recording, story time] pairs; without a recording (this package has none) the story
// keeps its own clock.
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen (none here)
const FIT = {};
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = Object.fromEntries(SET_ORDER.map(k => [k, { default: 1.15 }]));
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';

function buildStory() {
  // fade a set in over [t0, t1] and out over [t2, t3]
  const show = (k, t0, t1, t2, t3) => { ramp(k + '_a', t0, t1, 0, 1); if (t2 !== undefined) ramp(k + '_a', t2, t3, 1, 0); };
  // values a set starts the story with (keyed at time 0, so a set's resting defaults never leak into the story)
  const start = vals => { for (const n in vals) if (n in DEF) key(n, 0, vals[n]); };
  const step = (at, out, col, b, text) => `<li data-at="${at}"${out ? ` data-out="${out}"` : ''} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  const html = {
    title: `<h1 data-at="0.4">${esc(XR_TITLE)}</h1>
      <p class="lede" data-at="1">What does each kind of drawing cost a headset?</p>
      <p data-at="2">A scene for each kind the stories draw, and a ladder of counts in each, for the bench to climb.</p>
      <ul class="steps">${step(3, 0, CYAN, 'Scenes', 'balls, molecules far, middle and near, labels, meshes, lines, points and picture points')}
        ${step(4, 0, AMBER, 'Ladders', 'from a few to as many as a headset might draw')}
        ${step(5, 0, MAGENTA, 'Ways', 'each kind drawn the ways the stories could draw it')}</ul>
      <p data-at="2.5"><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>`,
  };

  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // a camera waypoint at time t: a set's named view, turned by spin degrees
  const cam = (t, k, name, spin, ease) => {
    const v = view(k, name);
    v[0] += spin || 0;
    wp.push([t, ...v, ease, frameOf(k), narrowOf(k, name), fitShift(k, name)]);
  };
  start({ balls_n: 30000, balls_way: 0 });
  const a = C.title.a, b = C.title.b;
  show('balls', 0.2, 1.5);
  cam(a, 'balls', 'default', -12);
  cam(b, 'balls', 'default', 12, 'spin');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
