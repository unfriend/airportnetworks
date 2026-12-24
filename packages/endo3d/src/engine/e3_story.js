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
for (const k of ['gap_go', 'garden_walk', 'garden_cut', 'garden_seeds', 'garden_k', 'junction_home']) LIN.add(k);   // (clocks: they pass at an even pace)
const NARROW = { garden: { default: 1.2 }, junction: { default: 1.35 }, gap: { default: 1.4 } };

// the numbers the story quotes, all the study's own: read or counted at the load (sets/core.js), none typed into the text
const FACTS = [num(ED.F.seeds), num(ED.F.genes), num(ED.F.links), num(ED.F.hood), num(ED.F.module), num(ED.F.endotypes), num(ED.cuts.length), num(ED.groups(1)), num(ED.groups(20)), num(ED.groups(50)), num(ED.groups(75)), num(ED.F.found)];
for (const k in TEXT.strings) if (k.startsWith('lbl.')) for (const l in TEXT.strings[k]) TEXT.strings[k][l] = TEXT.strings[k][l].replace(/\{(\d+)\}/g, (m, i) => FACTS[+i]);   // (a label's numbers)

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line's name,
// data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact numbers, the
// voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
function storyHTML() {
  const o = {}; for (const c of CH) { const h = `<h${c.key === 'title' ? 1 : 2} data-line="${c.key}.h" data-say="">${T(c.key + '.h')}</h${c.key === 'title' ? 1 : 2}>`; o[c.key] = h + ['a', 'b', 'c', 'd', 'e', 'f'].filter(k => TEXT.strings[c.key + '.' + k] || TEXT.strings[c.key + '.' + k + '.say']).map(k => TEXT.strings[c.key + '.' + k] ? line(c.key + '.' + k, FACTS, 'p', c.key === 'title' && k === 'a' ? 'lede' : '') : `<p data-line="${c.key}.${k}" data-say="${esc(T(c.key + '.' + k + '.say'))}" hidden></p>`).join(''); }
  o.end += `<p data-line="end.e" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="end.f" data-say="">${T('credits')}</p>`; return o;
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use @story-end
}
