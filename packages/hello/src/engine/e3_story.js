//#use head
// ================================================================== STORY ==
// The chapters and the timed changes are data: src/timeline.json, which the build pastes as TIMELINE (tools/engine/SPEC.md,
// "The timeline as data"): each chapter's key, the name on the timeline, and where it begins and ends, on story time
// (seconds), and every event (a set shown, a param ramped, a camera waypoint, a label, a panel line, a sound cue).
//#use TL_KINDS tlNorm tlChapters TLX
const CH = tlChapters();
// Narration timing: [time in the recording, story time] pairs. No recording (captions only): the story's own clock.
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets' (DEF): none here; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen: none here
const FIT = {};
// how much further back a view stands on a phone held upright: the ring is wide
const NARROW = { ring: { default: 1.25, top: 1.25, low: 1.2 } };
//#use narrowOf anchorOf
//#use word
//#use inkCol swCol
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// ------------------------------------------------------------------ facts --
// The numbers the story quotes, computed from the example's network (HELLO) at the rewiring the story shows: none,
// a few shortcuts (P1) and all links (1); the two people across the ring are A = 1 and B = 31.
const P1 = 0.05, A0 = 0, B0 = 30;
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const pct = x => `${Math.round(100 * x)}%`;
const FACTS = (() => {
  const H = HELLO, at = p => Object.assign({ hops: (H.path(p, A0, B0) || []).length - 1 }, H.stats(p));
  return { n: H.N, k: H.K, links: H.links.length, none: at(0), few: at(P1), all: at(1) };
})();

function buildStory() {
  const F = FACTS, Z = F.none, S1 = F.few, R = F.all, H = HELLO;
  // fade a set in over [t0, t1] and out over [t2, t3]
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // (each line timed by its name, data-line, in src/timeline.json; the headset's panel cannot scroll: parts that take
  // turns in one place, each fading out as the next comes)
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const html = {
    ring: `<h1 data-line="ring.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="ring.lede">How a few shortcuts make a big world small</p>
      ${turns(`<p data-line="ring.people">${cap(word(F.n))} people stand in a ring. Each one knows the ${word(F.k / 2)} people on either side: ${word(F.k)} friends each.</p>
        <p data-line="ring.village">Friends of friends mostly know each other too, as in a village: ${pct(Z.clust)} of the pairs of anyone's friends are friends.</p>`,
      `<p data-line="ring.ask">How many handshakes link two people, on average? Count them along the friendships.</p>
        <p data-line="ring.here" class="amber">Here: ${f1(Z.avg)}, the stack in the middle.</p>`)}`,
    far: `<h2 data-line="far.title">A long way round</h2>
      ${turns(`<p data-line="far.ab">Take two people on opposite sides of the ring, A and B.</p>
        <p data-line="far.hops">A message passed from friend to friend needs ${Z.hops} handshakes to get from A to B.</p>`,
      `<p data-line="far.grows" class="amber">In a ring, the way across grows with its size: twice the people, twice the handshakes.</p>`)}`,
    short: `<h2 data-line="short.title">A few shortcuts</h2>
      ${turns(`<p data-line="short.swap">Now a few people swap one friend for someone anywhere on the ring, picked at random.</p>
        <ul class="steps">${step('short.links', AMBER, `${cap(word(S1.rewired))} of ${F.links} friendships`, 'move: each one a shortcut, arching over the ring')}</ul>`,
      `<p data-line="short.drop" class="amber">The way from A to B drops to ${S1.hops} handshakes, and the average to ${f1(S1.avg)}.</p>
        <p data-line="short.local">Yet the ring still looks local: ${pct(S1.clust)} of friends' friends still know each other, against ${pct(Z.clust)} before.</p>`)}`,
    small: `<h2 data-line="small.title">Small worlds</h2>
      ${turns(`<p data-line="small.tangle">Rewire every link and the ring becomes a random tangle: ${f1(R.avg)} handshakes on average, but only ${pct(R.clust)} of friends' friends know each other.</p>`,
      `<p data-line="small.enough">A few shortcuts are enough: close like a random network, local like a village. Duncan Watts and Steven Strogatz called this a small world.</p>
        <p data-line="small.strangers" class="amber">It helps explain why strangers are often only a few handshakes apart.</p>
        <p data-line="small.go"><button class="btn primary" id="btnGoExplore" type="button">Rewire it yourself</button></p>
        <p class="credits" data-line="small.credits">An example network of ${F.n} people, made and measured here. After D. J. Watts and S. H. Strogatz, Collective dynamics of 'small-world' networks, Nature 393, 440 to 442 (1998).</p>`)}`,
  };

  // the story panel: a section a chapter, each element with a data-line timed by the data (chapterSections, chapterItems)
//#use @chapters

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // cam(t, set, view, spin, ease, nudge): a waypoint at time t, a set's named view turned by spin degrees (the part cam)
//#use cam
  // (the shortcuts' level: every link with a smaller draw has moved)
  const L1 = H.levelOf(P1);
  // each shortcut's snap where the ring_rw ramp crosses its link's own level (the ramp eased as evalTrack eases it)
  const rampAt = (t0, t1, v0, v1, v) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (v0 + (v1 - v0) * smooth(m) < v) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
  // the data's events (src/timeline.json: '$L1' and the two people, '$A0' and '$B0', are these values), then the sound
  // effects the story times in code: they follow the data's ramps (tlAt, each ramp found by its values, which a retime
  // keeps: the chain's from 0 to 1, the shortcuts' from 0 to $L1), so a retimed copy moves them with its ramps
  tlRun(wp, cam, { L1, A0, B0 }, () => {
    // ---- sound effects (sfxCue: story time, a sound, where it comes from (set, anchor), its options)
    const ps = tlAt('path_show', { from: 0, to: 1 }), rw = tlAt('ring_rw', { from: 0, to: '$L1' });
    if (ps) for (let h = 0; h < Z.hops; h += 3) sfxCue(ps.t + ps.dur * h / Z.hops, 'pulse', 'path', 'a', { pitch: Math.pow(2, h / 24), gain: 0.4, seq: true });   // the chain, hop by hop
    if (rw) H.links.filter(l => l.lv < L1).forEach((l, i) => sfxCue(rampAt(rw.t, rw.t + rw.dur, 0, L1, l.lv), 'snap', 'ring', 'centre', { pitch: Math.pow(2, i / 12), gain: 0.45 }));   // each shortcut as it moves
  });
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
