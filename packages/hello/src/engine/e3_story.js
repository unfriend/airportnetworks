// ================================================================== STORY ==
// Six handshakes' content: how far back a view stands on a phone, the numbers it quotes, each chapter's words and what its
// timeline works out rather than places. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story
// and explore mode"). The sets are listed once, in build.mjs, which writes SET_ORDER from that list. The chapters and the
// timed changes are data, src/timeline.json (tools/packages/AUTHORING.md, section 4); retime a copy in the studio's lane view
// and bake it back with node tools/engine/bake.mjs hello. The words are data too, src/text.json (section 15), read here by
// T('<key>', ...values) ({0}, {1} ... filled in), a chapter's name by ch.<key>. No recording: captions only, the story on its
// own clock (the timeline's narration, [[0, 0], [94, 94]]).
//#use @story-std
// how much further back a view stands on a phone held upright: the ring is wide
const NARROW = { ring: { default: 1.25, top: 1.25, low: 1.2 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text; the rewiring the
// story shows (P1) and the two people across the ring it follows (A0 and B0, people 1 and 31)
const FACTS = HELLO_DATA.facts, P1 = HELLO_DATA.P1, A0 = HELLO_DATA.A0, B0 = HELLO_DATA.B0;
// a number with one decimal and a share as a percentage (num() writes whole numbers only)
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const pct = x => `${Math.round(100 * x)}%`;

// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in (and, with a dur, when it goes). The headset's panel cannot scroll, so no chapter shows more than fits at once:
// parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const F = FACTS, Z = F.none, S1 = F.few, R = F.all;
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    ring: `<h1 data-line="ring.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="ring.lede">${T('ring.lede')}</p>
      ${turns(`<p data-line="ring.people">${T('ring.people', cap(word(F.n)), word(F.k / 2), word(F.k))}</p>
        <p data-line="ring.village">${T('ring.village', pct(Z.clust))}</p>`,
      `<p data-line="ring.ask">${T('ring.ask')}</p>
        <p data-line="ring.here" class="amber">${T('ring.here', f1(Z.avg))}</p>`)}`,
    far: `<h2 data-line="far.title">${T('far.title')}</h2>
      ${turns(`<p data-line="far.ab">${T('far.ab')}</p>
        <p data-line="far.hops">${T('far.hops', Z.hops)}</p>`,
      `<p data-line="far.grows" class="amber">${T('far.grows')}</p>`)}`,
    short: `<h2 data-line="short.title">${T('short.title')}</h2>
      ${turns(`<p data-line="short.swap">${T('short.swap')}</p>
        <ul class="steps">${step('short.links', AMBER, T('short.links.name', cap(word(S1.rewired)), num(F.links)), T('short.links'))}</ul>`,
      `<p data-line="short.drop" class="amber">${T('short.drop', S1.hops, f1(S1.avg))}</p>
        <p data-line="short.local">${T('short.local', pct(S1.clust), pct(Z.clust))}</p>`)}`,
    small: `<h2 data-line="small.title">${T('small.title')}</h2>
      ${turns(`<p data-line="small.tangle">${T('small.tangle', f1(R.avg), pct(R.clust))}</p>`,
      `<p data-line="small.enough">${T('small.enough')}</p>
        <p data-line="small.strangers" class="amber">${T('small.strangers')}</p>
        <p data-line="small.go"><button class="btn primary" id="btnGoExplore" type="button">${T('small.go')}</button></p>
        <p class="credits" data-line="small.credits">${T('small.credits', num(F.n))}</p>`)}`,
  };
}
// the values the timeline names as "$name": the shortcuts' rewiring level ($L1: every link with a smaller draw has moved)
// and the two people ($A0, $B0)
function storyVals() { return { L1: HELLO_DATA.levelOf(P1), A0, B0 }; }
// the moment the ramp from t0 to t1 (v0 to v1, eased as evalTrack eases it) crosses v
const rampAt = (t0, t1, v0, v1, v) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (v0 + (v1 - v0) * smooth(m) < v) lo = m; else hi = m; } return t0 + (t1 - t0) * lo; };
// what the timeline works out rather than places: the sound effects that follow the data's ramps (tlAt finds each ramp by
// its values, which a retime keeps: the chain's from 0 to 1, the shortcuts' from 0 to $L1), so a retimed copy moves them
// with its ramps. sfxCue: story time, a sound, where it comes from (set, anchor), its options
function storyTimed() {
  const Z = FACTS.none, L1 = HELLO_DATA.levelOf(P1);
  const ps = tlAt('path_show', { from: 0, to: 1 }), rw = tlAt('ring_rw', { from: 0, to: '$L1' });
  if (ps) for (let h = 0; h < Z.hops; h += 3) sfxCue(ps.t + ps.dur * h / Z.hops, 'pulse', 'path', 'a', { pitch: Math.pow(2, h / 24), gain: 0.4, seq: true });   // the chain, hop by hop
  if (rw) HELLO_DATA.links.filter(l => l.lv < L1).forEach((l, i) => sfxCue(rampAt(rw.t, rw.t + rw.dur, 0, L1, l.lv), 'snap', 'ring', 'centre', { pitch: Math.pow(2, i / 12), gain: 0.45 }));   // each shortcut as it moves
}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
