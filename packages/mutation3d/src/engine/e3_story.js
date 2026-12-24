// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = {};
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the maths (MMATH, packages/mutation/src/sets/mmath.js) on the story's example rule, and the poster's numbers (MUT_DATA): looked up here, never typed into the text
const MM = MMATH, MD = MUT_DATA, RULE = Math.max(0, MM.MODELS.findIndex(m => m.key === MM.DEFAULT));
// Each chapter's text, a function of the language on show. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json.
// The panel holds the key points and the exact numbers, the voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
const STORY_AMBER = new Set([]);
// {0} and on: ancestors rebuilt a method, pairs in the stem, the shares of whole ones (letter by letter, exact, coupled), the combinations of 2, 3 and 10 letters, qubits for 10
// how many swaps the story's tree holds, and what the needles' forty readings gave (the same sums as the sets': tree.js, needles.js)
const TREEN = MM.familyTree(237).branches.reduce((n, b) => n + b.muts.length, 0), NEEDLEN = (() => { const mix = Array.from(MM.path(MM.DEFAULT, 0, MM.POINTS[1])), n = [0, 0, 0, 0]; for (let i = 0; i < 40; i++) n[MM.sample(mix, 5, i)]++; return n; })();
const pc = v => num(v) + ' %', STORY_NUMS = () => [num(MD.test.n), num(MD.test.pairs), pc(100 * MD.test.intact.indep), pc(100 * MD.test.intact.exact), pc(100 * MD.test.intact.coupled), num(MM.combos(2)), num(MM.combos(3)), num(MM.combos(10)), num(MM.qubits(10)), num(TREEN), ...MM.model(MM.DEFAULT).pi.map(v => pc(Math.round(100 * v))), num(40), ...NEEDLEN.map(num)];
function storyHTML() {
  const v = STORY_NUMS(), out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h').map(e => e.line);
    out[k] = `${k === 'title' ? `<h1 data-line="title.h" data-say="">${T('title.h')}</h1>` : `<h2 data-line="${k}.h" data-say="">${T(k + '.h', ...v)}</h2>`}${ls.map((l, i) => (l === 'end.go' ? `<p data-line="end.go" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p>` : l === 'end.credits' ? `<p class="credits" data-line="end.credits" data-say="">${T('credits')}</p>` : line(l, v, 'p', k === 'title' && !i ? 'lede' : STORY_AMBER.has(l) ? 'amber' : ''))).join('')}`;
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { const m = MM.path(MM.DEFAULT, 0, MM.POINTS[1]), lean = p => 2 * Math.asin(Math.sqrt(p)) / Math.PI; return { lean1: lean(m[2] + m[3]), lean2: lean(m[1] + m[3]) }; }
function buildStory() {
//#use @story-end
}
