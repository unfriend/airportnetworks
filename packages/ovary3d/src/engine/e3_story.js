// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
//#use @story-std
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { egg: { default: 1.1, small: 1.1, far: 1.3 }, organ: { default: 1.5, whole: 1.35, face: 1.6, closed: 1.5, fringe: 1.2 }, room: { default: 1.1, in: 1.1 }, mark: { diary: 1.3 }, people: { default: 1.4, ring: 1.4, diary: 1.3 }, bench: { default: 1.5, up: 1.6, cut: 1.2, water: 1.2, dye: 1.2 }, page: { default: 1.6, side: 1.4, both: 1.9, one: 1.4, near: 1.3 }, grove: { first: 1.4, square: 1.25, default: 1.25, way: 1.2, end: 1.35 } };
// how far a view looks to the right for the side panel's sake; where there is none it looks straight at what it shows (the wood's square, whole on a phone held upright)
FIT.grove = { default: [0, 0, 0, .26, 0, 0], way: [0, 0, 0, .14, 0, 0], end: [0, 0, 0, .06, 0, 0] };
const OD = OVARY_DATA, D3 = OVARY3D_DATA, KD = Object.fromEntries(OD.kinds.map(k => [k.key, k])), FACTS = D3.facts;
// (scores and r as the study prints them: two places, a true minus)
const sc2 = v => (+v).toFixed(2), rT = OVARY_TREND.rText, pT = OVARY_TREND.pText;
// the authors with their affiliations, and the support, as the study's poster gives them (The aging ovary's own line)
const creditText = () => { const S = OD.source; return `Poster: "${S.title}" by ${listOf(S.authors.map(a => `${a.name} (${a.aff.join(', ')})`))}. ${S.affiliations.map((x, i) => `(${i + 1}) ${x}`).join('; ')}. Supported by ${listOf(S.support)}. Data: ${S.data}.`; };
// the numbers of each line that has some ({0}, {1} ... in text.json), never typed into the text
const LINE_V = (() => {
  const F = FACTS, r = k => [rT(KD[k].trend.rf.r), rT(KD[k].trend.seg.r)], m = D3.KEYS.map(k => num(KD[k].annotated));
  return { 'people.h': [F.donors], 'people.a': [F.donors, F.age0, F.age1], 'people.c': [F.age0, F.age1, F.over40, F.donors], 'slice.e': [num(F.marked), ...m], 'years.b': [...r('follicle'), F.none60], 'years.c': r('albicans'), 'years.d': r('vessel'), 'years.e': r('macrophage') };
})();
// Each chapter's text. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact
// numbers, the voice its own words: text.json's <line>.say (data-say; empty: the line is silent)
const said = k => ` data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say')) : ''}"`, line = (k, tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...(LINE_V[k] || []))}</${tag}>`;
// a list whose points come in one after another, each in its kind's color: [line, kind, words]
const points = l => `<ul class="steps">${l.map(([k, q, txt]) => `<li${said(k)} data-col="${D3.col[q]}" style="border-left-color:${swCol(D3.col[q])}"><b style="color:${inkCol(D3.col[q])}">${T('kn.' + q)}</b>${txt}</li>`).join('')}</ul>`;
const OWN_LINE = {
  'slice.d': () => points([['slice.d', 'vessel'], ['slice.d2', 'follicle'], ['slice.d3', 'albicans'], ['slice.d4', 'macrophage']].map(([k, q]) => [k, q, T(k)])),
  'readers.e': () => points([['readers.e', 'vessel'], ['readers.e2', 'albicans'], ['readers.e3', 'follicle'], ['readers.e4', 'macrophage']].map(([k, q]) => [k, q, T('readers.e', sc2(KD[q].rf.f1), sc2(KD[q].iou))]).concat([['readers.e5', 'cyst', T('readers.e.cyst', sc2(KD.cyst.iou))]])) + `<p class="note" data-line="readers.en" data-say="">${T('readers.en')}</p>`,
  // (the last line is spoken only; the unseen character is there because the voice's tools read no line without text of its own beside a button)
  'next.e': () => `<p${said('next.e')}>&#8203;<button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="next.credits" data-say="">${T('next.credits', creditText())}</p>`,
};
const PART = /^(slice\.d\d|readers\.e[\dn]|next\.credits)$/;   // (written with the line before it)
function storyHTML() {
  const out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h' && !PART.test(e.line)).map(e => e.line);
    out[k] = line(k + '.h', k === 'egg' ? 'h1' : 'h2') + ls.map(l => (OWN_LINE[l] ? OWN_LINE[l]() : line(l, 'p', l === 'egg.a' ? 'lede' : ''))).join('');
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { return {}; }
function buildStory() {
//#use @story-end
}
