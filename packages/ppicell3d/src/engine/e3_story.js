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
const NARROW = { cell: { default: 1.15 } };
// A globe story (the Earth as a set, labels pinned to places and faded behind it, a legend; needs 320): start from the
// globe template instead, tools/packages/template-globe (tools/packages/AUTHORING.md, section 13, "A globe story")
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, counted from the interactome at the load (sets/data.js), never typed into the text
const FACTS = NETF.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line's name,
// data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact numbers, the
// voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
// (the three answers' colours on a card: the links' own, NET_KIND, the blue darker, since a card may be light)
const KIND_CSS = ['#4a9fe0', '#ffb43b', '#ff4a50'];
function storyHTML() {
  const F = FACTS, pc = i => (100 * F.s[i] / F.judged).toFixed(1), h = k => `<h2 data-line="${k}.h" data-say="">${T(k + '.h')}</h2>`, st = GL.sets.crowd.stats(), n = num(F.GRB2.deg), v = [num(F.s[0]), num(F.s[1]), num(F.s[2]), pc(0), pc(1), pc(2)], L = (k, ...q) => line(k, q);
  return {
    title: `<h1 data-line="title.h" data-say="">${T('title.h')}</h1>${line('title.a', [], 'p', 'lede')}${L('title.b')}${L('title.c', num(F.N), num(F.E))}${line('title.d', [], 'p', 'amber')}`,
    cell: `${h('cell')}${L('cell.a')}${L('cell.b')}${L('cell.c')}${L('cell.d')}${L('cell.e')}${L('cell.f')}${L('cell.g')}`,
    crowd: `${h('crowd')}${L('crowd.a')}${L('crowd.b', num(st.n), n)}${L('crowd.c', num(st.n), n)}${L('crowd.d')}${line('crowd.e', [], 'p', 'amber')}`,
    walls: `${h('walls')}${L('walls.a')}${L('walls.b')}${L('walls.c')}${line('walls.d', [], 'p', 'amber')}`,
    doors: `${h('doors')}${L('doors.a')}${L('doors.b')}${L('doors.c')}${L('doors.d')}`,
    home: `${h('home')}${L('home.a')}${L('home.b')}${L('home.c', num(F.placed), num(F.many))}${L('home.d', 0, 0, num(F.grey))}`,
    meet: `${h('meet')}${L('meet.a')}<ul class="legend">${['b', 'c', 'd'].map((x, i) => `<li data-line="meet.${x}" data-say="${esc(T('meet.' + x + '.say', ...v))}"><span class="sw" style="background:${KIND_CSS[i]}"></span>${T('meet.' + x, ...v)}</li>`).join('')}</ul>`,
    red: `${h('red')}${L('red.a')}${L('red.b')}${L('red.c')}${line('red.d', [], 'p', 'amber')}`,
    moments: `${h('moments')}${L('moments.a', n)}${L('moments.b')}${L('moments.c')}${line('moments.d', [], 'p', 'amber')}`,
    end: `${h('end')}${L('end.a')}${L('end.b')}<p data-line="end.c" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="end.d" data-say="">${T('credits')}</p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
// what timeline.json names as $name
function storyVals() { return { RELA: FACTS.RELA.p }; }
function buildStory() {
//#use @story-end
}
