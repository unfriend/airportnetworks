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
const NARROW = { body: { default: 1.1, side: 1.1, torso: 1.2, organ: 1.15 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b';
// the numbers the story quotes, computed once from the data (sets/data.js) and from its organs as the story reads them
// (BODYK.parse: their systems and pairs are BODYK's), never typed into the text: how many body systems the organs belong
// to, the system shown alone, its name and how many of the organs belong to it
const FACTS = STARTER_BODY_DATA.facts;
const ORGS = BODYK.parse(STARTER_BODY_DATA.organs), SYS_IX = BODYK.sysIx(FACTS.sys);
Object.assign(FACTS, { systems: new Set(ORGS.map(o => o.sys)).size, sysIx: SYS_IX, sysName: SYS_IX >= 0 ? BODYK.SYSTEMS[SYS_IX][1] : '',
  inSys: ORGS.filter(o => o.sys === FACTS.sys).length });
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the organs' number, which body_org
// ramps to (all shown), the system shown alone (body_sys) and the organ brought out (body_sel), by number
function storyVals() { return { n: FACTS.organs, sys: FACTS.sysIx, sel: FACTS.selIx }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.scan">${T('title.scan')}</p>`, `<p data-line="title.where" style="color:${AMBER}">${T('title.where')}</p>`)}
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    organs: `<h2 data-line="organs.title">${T('organs.title')}</h2>
      <p data-line="organs.count">${T('organs.count', num(FACTS.organs), num(FACTS.systems))}</p>
      <p data-line="organs.ghost">${T('organs.ghost')}</p>`,
    system: `<h2 data-line="system.title">${T('system.title')}</h2>
      <p data-line="system.which" style="color:${AMBER}">${T('system.which', FACTS.sysName, num(FACTS.inSys), num(FACTS.organs))}</p>
      <p data-line="system.rest">${T('system.rest')}</p>`,
    organ: `<h2 data-line="organ.title">${T('organ.title')}</h2>
      <p data-line="organ.out" style="color:${CYAN}">${T('organ.out', FACTS.selName, FACTS.selWhat)}</p>
      <p data-line="organ.model">${T('organ.model')}</p>`,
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
