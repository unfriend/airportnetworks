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
const NARROW = { net: { default: 1.15 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text: the recipe's (facts),
// and the made network's (madeFacts(NET.deg, NET.hub): each node's links and the hub, known once netPrep has made the
// network, before buildStory, which merges them in first, before storyHTML reads them)
const FACTS = EXHUBS_DATA.facts;
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the hub, the node with the most
// links, known once the network is made (netPrep, before the story is built): net_sel jumps to it
function storyVals() { return { hub: NET.hub || 0 }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b> ${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title" data-say="">${T('title.name')}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.nodes">${T('title.nodes', num(FACTS.nodes), FACTS.each)}</p>
      <p class="amber" data-line="title.links">${T('title.links', num(FACTS.links))}</p>`,
    hubs: `<h2 data-line="hubs.title" data-say="">${T('hubs.title')}</h2>
      <ul class="steps">${step('hubs.hub', AMBER, T('hubs.hub.name'), T('hubs.hub', num(FACTS.hubLinks), num(FACTS.median)))}</ul>
      <p class="amber" data-line="hubs.top">${T('hubs.top', num(FACTS.top), num(FACTS.topPer), num(FACTS.topShare))}</p>`,
    shape: `<h2 data-line="shape.title" data-say="">${T('shape.title')}</h2>
      <p data-line="shape.springs">${T('shape.springs')}</p>
      <p data-line="shape.middle">${T('shape.middle')}</p>`,
    spread: `<h2 data-line="spread.title" data-say="">${T('spread.title')}</h2>
      ${turns(`<p data-line="spread.hub">${T('spread.hub', num(FACTS.hubLinks))}</p>
        <p class="amber" data-line="spread.typical">${T('spread.typical', num(FACTS.median), num(FACTS.wider))}</p>`,
      `<p data-line="spread.real">${T('spread.real')}</p>
        <p data-line="spread.explore" class="amber">${T('spread.explore')}</p>`)}
      <p data-line="spread.go" data-say=""><button class="btn primary" id="btnGoExplore" type="button">${T('spread.go')}</button></p>`,
  };
}
// the hub's label quotes its links (a number of the made network), so it is made here, timed from the selection's jump to
// the hub in timeline.json (tlAt), not as a label event (a label's html takes no $name)
function storyTimed() {
  const j = tlAt('net_sel', { to: '$hub' });
  if (j) label('net', 'hub', T('lbl.hub', num(FACTS.hubLinks)), j.t, j.t + 13, 'amb');
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). The made network's numbers are merged into FACTS first
function buildStory() {
  if (NET.deg) Object.assign(FACTS, EXHUBS_DATA.madeFacts(NET.deg, NET.hub));
//#use @story-end
}
