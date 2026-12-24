// ================================================================== STORY ==
// The story's content: which way the view is clear of the side panel, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json, the
// words src/text.json, the way of the view sets/way.js; all three are written by src/score.mjs.
//#use @story-std -FIT -DEF_MORE
const DEF_MORE = {}, LIN = new Set(['trip_at', 'globe_day']), LOG = new Set();   // (the way and the outbreak's day run at an even pace, not eased)
// the one view of the whole story is the way's own (sets/world.js); on a page its middle stands right of the panel
const said_ = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = said_('fit'), NARROW = said_('narrow');
const FACTS = INF_DATA.facts;

// Each chapter's text, a line an entry of text.json. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in, and what the voice says while it does, data-say: the words <name>.say (none: the line is silent)
function storyHTML() {
  const F = FACTS, said = k => ` data-line="${k}" data-say="${Object.prototype.hasOwnProperty.call(TEXT.strings, k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  return {
    title: h('h1', 'title.title') + h('p', 'title.lede', 'lede') + p('title.still') + p('title.carried') + hot('title.follow') + credits('title'),
    wave: title('wave') + p('wave.net', num(F.airports), num(F.routes)) + p('wave.start') + p('wave.chaos') + p('wave.fold') + hot('wave.ring', F.fitKm, F.fitMap) + p('wave.vienna', F.vienna) + credits('wave', num(F.airports)),
    arrive: title('arrive') + p('arrive.plane') + p('arrive.nobody') + hot('arrive.you') + credits('arrive'),
    breath: title('breath') + p('breath.friend') + p('breath.cloud') + hot('breath.in') + credits('breath'),
    inside: title('inside') + p('inside.nose') + p('inside.catch') + hot('inside.spot') + credits('inside'),
    carpet: title('carpet') + p('carpet.hairs') + p('carpet.belt') + hot('carpet.race') + credits('carpet'),
    door: title('door') + p('door.size') + p('door.sugar') + hot('door.carried') + credits('door'),
    ride: title('ride') + p('ride.rails') + p('ride.acid') + p('ride.spring') + hot('ride.eight', num(F.letters)) + credits('ride'),
    copy: title('copy') + p('copy.gate') + p('copy.work') + p('copy.net', num(F.proteins || 0), num(F.links || 0)) + hot('copy.hubs', num(F.held || 0), num(F.middle || 0)) + credits('copy', num(F.partners || 0)),
    out: title('out') + p('out.bud') + hot('out.ring') + p('out.you') + credits('out'),
    cut: title('cut') + p('cut.again') + p('cut.anti') + p('cut.alarm') + p('cut.air') + p('cut.time', F.later) + hot('cut.last') + credits('cut'),
  };
}
// nothing the timeline names by "$name", nothing it works out rather than places
function storyVals() { return {}; }
function storyTimed() {}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
