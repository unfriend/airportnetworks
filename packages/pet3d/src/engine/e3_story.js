// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = {};
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the paper's numbers, looked up in PET_DATA (packages/pet/src/sets/data.js), never typed into the text
const NETS = Object.fromEntries(PET_DATA.nets.map(n => [n.id, n])), ORGANS = PET_DATA.organs.slice(0, 13), organ = id => PET_DATA.organs.find(o => o.id === id);
const FACTS = { scans: PET_DATA.cohort.scans, people: PET_DATA.cohort.subjects, healthy: PET_DATA.cohort.healthy, organs: ORGANS.length, links: NETS.full.edges.length, less: NETS.full.edges.filter(e => e[2] < 0).length, rest: PET_DATA.protocol.rest, fast: PET_DATA.protocol.fasting };
// Each chapter's text, a function of the language on show. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json.
// The panel holds the key points and the exact numbers, the voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
const STORY_AMBER = new Set([]);
function storyHTML() {
  const F = FACTS, v = [num(F.scans), num(F.organs), num(F.links), num(F.less), num(F.rest), num(F.people), num(F.healthy), num(NETS.A_low.density), num(NETS.A_high.density), num(NETS.B_low.density), num(NETS.B_high.density), num(F.fast)], out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h').map(e => e.line);
    out[k] = `${k === 'title' ? `<h1 data-line="title.h" data-say="">${T('title.h')}</h1>` : `<h2 data-line="${k}.h" data-say="">${T(k + '.h', ...v)}</h2>`}${ls.map((l, i) => (l === 'end.go' ? `<p data-line="end.go" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p>` : l === 'end.credits' ? `<p class="credits" data-line="end.credits" data-say="">${T('credits')}</p>` : line(l, v, 'p', k === 'title' && !i ? 'lede' : STORY_AMBER.has(l) ? 'amber' : ''))).join('')}`;
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { return {}; }
function buildStory() {
//#use @story-end
}
