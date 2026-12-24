// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, English and German, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = {};
// Each chapter's text, a function of the language on show. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json.
// The panel holds the key points and the exact numbers, the voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
const STORY_AMBER = new Set([]);
LIN.add('sea_shark');   // (its way is written in short even steps: the shark never stops between two of them)
// {0} and on, by line: worked out from the data, never written into the words
const kmTo = (W, c) => { const a = 3 * W.OUT.start, b = 3 * W.find(c), d = W.P[a] * W.P[b] + W.P[a + 1] * W.P[b + 1] + W.P[a + 2] * W.P[b + 2]; return 6371 * Math.acos(Math.max(-1, Math.min(1, d))); };
const STORY_NUMS = k => { const W = GL.sets.world, n = num(SCHOOL.N); if (!W || !GL.sets.you) return [n]; const d = (c, v) => (v ? num(Math.round(kmTo(W, c) / v) * v) : num(Math.floor(W.OUT.at[W.find(c)]))); return k === 'world.b' ? [num(W.E)] : k === 'world.d' ? [10, 20, 30].map(x => num(W.count(x))) : k === 'near.a' ? [d('IAD', 100), d('IAD'), d('BTS', 10), d('BTS')] : k === 'end.b' ? [num(Math.round(100 * GL.sets.you.SHARE))] : [n]; };
function storyHTML() {
  const out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h').map(e => e.line);
    out[k] = `${k === 'title' ? `<h1 data-line="title.h" data-say="">${T('name')}</h1>` : `<h2 data-line="${k}.h" data-say="">${T(k + '.h')}</h2>`}${ls.map((l, i) => (l === 'end.go' ? `<p data-line="end.go" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p>` : l === 'end.credits' ? `<p class="credits" data-line="end.credits" data-say="">${T('credits')}</p>` : line(l, STORY_NUMS(l), 'p', k === 'title' && !i ? 'lede' : STORY_AMBER.has(l) ? 'amber' : ''))).join('')}`;
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { return {}; }
function buildStory() {
//#use @story-end
}
