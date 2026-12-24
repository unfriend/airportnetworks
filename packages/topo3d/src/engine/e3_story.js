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
const NARROW = { block: { default: 1.2 },  land: { default: 1.15 }, slice: { default: 1.15 }, tops: { default: 1.25 }, scar: { default: 1.2 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';

// the numbers the story quotes, all topocyte's: read or counted from its stored ones at the load (sets/data.js), none typed into the text
LIN.add('tops_fall');   // (seconds since the first top fell: they pass at an even pace)
const FACTS = (() => {
  const D = TDATA.D, S = TDATA.slide, lab = D.labels, held = D.h1.held, right = lab.filter((v, i) => v === held[i]).length, f2 = v => v.toFixed(2), sh = (a, b) => TDATA.share(1, a, b), red = [0, 0], ly = [0, 0], iL = S.types.indexOf('Lymphocytes'); for (let i = 0; i < S.n; i++) { const v = S.lo50[i]; if (v !== v) continue; const k = v > 0 ? 0 : 1; red[k]++; if (S.type[i] === iL) ly[k]++; }
  const big = D.patch.loop;
  return [num(TDATA.tile.n), num(lab.length), (D.src.cells / 1e6).toFixed(1), big[1].toFixed(1), num(D.patch.h1.length / 2), num(lab.filter(v => !v).length), num(lab.filter(v => v).length), '+' + f2(sh(5, 10)), '+' + f2(sh(10, 15)), f2(sh(0, Infinity)), num(right), num(lab.length - right), num(S.n), f2(D.slide.e.logOdds), num(red[0]), num(red[1]), Math.round(100 * ly[0] / red[0]), Math.round(100 * ly[1] / red[1]), num(TDATA.patch.n), ...D.patch.snaps.flatMap((r, k) => [f2(r), num(D.patch.betti[k][0])])];
})();

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line's name,
// data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact numbers, the
// voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
for (const k in TEXT.strings) if (k.startsWith('lbl.')) for (const l in TEXT.strings[k]) TEXT.strings[k][l] = TEXT.strings[k][l].replace(/\{(\d+)\}/g, (m, i) => FACTS[+i]);   // (a label's numbers)
function storyHTML() {
  const o = {}; for (const c of CH) { const h = `<h${c.key === 'title' ? 1 : 2} data-line="${c.key}.h" data-say="">${T(c.key + '.h')}</h${c.key === 'title' ? 1 : 2}>`; o[c.key] = h + ['a', 'b', 'c', 'd', 'e', 'f'].filter(k => TEXT.strings[c.key + '.' + k] || TEXT.strings[c.key + '.' + k + '.say']).map(k => TEXT.strings[c.key + '.' + k] ? line(c.key + '.' + k, FACTS, 'p', c.key === 'title' && k === 'a' ? 'lede' : '') : `<p data-line="${c.key}.${k}" data-say="${esc(T(c.key + '.' + k + '.say'))}" hidden></p>`).join(''); }
  o.end += `<p data-line="end.c" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="end.d" data-say="">${T('credits')}</p>`; return o;
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use @story-end
}
