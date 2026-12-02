//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): one a band (src/sets/dive.js, DIVE_BANDS), named as its band, from its t0. They
// are markers for jumping only: a jump seeks t, nothing waits there, nothing is keyed at them (src/SPEC.md, section 2).
const CH = DIVE_BANDS.map(b => ({ key: b.key, name: b.name, a: b.t0, b: b.t1 }));
// Narration timing: [time in the recording, story time] pairs. No recording yet: the story keeps its own clock. When the
// voice exists the bands' t0/t1 move onto its sentence marks (DIVE_BANDS) and these pairs stay the identity, so story
// time never holds while the narration lags (src/SPEC.md, section 1).
const NARRATION_SYNC = [[0, 0], [DIVE_CLOCK.T, DIVE_CLOCK.T]];
// where each chapter's words end in the recording (seconds by chapter key): none yet
const NARRATION_ENDS = {};
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own param beside the sets': dz, the zoom (log10 of the view's width in metres), written each frame from
// diveZ (story) or explore's walk, never keyed
const DEF_MORE = { dz: DIVE_BANDS[0].z0 }, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen (none here) and how much further back a
// view stands on a phone held upright (none: the view's width is the scale's truth)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
// a fact's words for the panel (FACTS[key].text), escaped
const FT = k => esc(FACTS[k] ? FACTS[k].text : '?');

function buildStory() {
  // ------------------------------------------------------------ panel copy
  // Placeholders (WP0): one short section a band, its name and what is on screen; the panel's points, FACTS numbers and
  // the hedges are the integrator's (WP9), the spoken words the main conversation's (data-say). Nothing is spoken yet.
  const mute = ' data-say=""';
  const ON = {
    earth: 'The night Earth; Europe at dusk; Vienna\'s light at the centre.',
    river: 'The Alps ending at Vienna, the Danube, Lake Neusiedl.',
    city: 'A city drawn after Vienna\'s shape; the view tilts.',
    park: 'A park, a few dozen people; one lying on a blanket.',
    skin: 'The person whole; the skin turns to glass; the liver.',
    liver: 'Through the body wall to the liver\'s capsule and its honeycomb.',
    lobules: 'Lobules about 1 mm: the central vein, plates of cells.',
    cells: 'Plates one cell thick, sinusoids, red blood cells.',
    cell: 'Inside one cell: mitochondria, the nucleus ahead.',
    nucleus: 'The nucleus: pores, the nucleolus, 46 territories.',
    chromatin: 'Chromatin: a tangle, then beads on a string.',
    helix: 'The albumin gene\'s start: the double helix.',
  };
  const html = {};
  CH.forEach((c, i) => {
    html[c.key] = `<${i ? 'h2' : 'h1'} data-at="0.4"${mute}>${esc(i ? c.name : XR_TITLE)}</${i ? 'h2' : 'h1'}>
      ${i ? '' : `<p class="lede" data-at="1"${mute}>From the planet to DNA in one zoom</p>`}
      <p data-at="1.5"${mute}>${esc(ON[c.key] || '')} <span style="color:var(--muted)">(placeholder)</span></p>
      ${i === CH.length - 1 ? `<p data-at="10"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>` : ''}`;
  });
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
  // ------------------------------------------------------------ timeline keys
  // No keys: Z is diveZ of story time (src/sets/dive.js), the tilt and the frames functions of Z. The camera stands still
  // (the scale's view: the focus 3.5 units ahead), the content turns about the focus (diveApply).
  const v = view('scale', 'default'), wp = [0, T_END].map(t => [t, ...v, undefined, frameOf('scale'), 1, [0, 0, 0]]);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// the engine's updateStoryDOM, with the panel's top taken as the read-out's foot (diveClearTop): the read-out is held at
// the panel's top, so a chapter's heading scrolled to the panel's edge would sit half under it
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => { it.sec.classList.toggle('on', it.ch === c); it.sec.style.paddingBottom = ''; });
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = diveClearTop(p, pr) + over;
      diveScroll(p, it.sec, p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), true);
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}
