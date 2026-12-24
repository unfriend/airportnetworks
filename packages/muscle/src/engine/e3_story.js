// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, which views shift clear of the side panel, the numbers it
// quotes, each chapter's words. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story and
// explore mode"). The chapters and every timed change are data, src/timeline.json (tools/packages/AUTHORING.md, section
// 4), the words src/text.json (section 15), the recording's timing the timeline's narration.
//#use @story-std -FIT -trackHTML
// what a set says of its own views, beside itself, so that this file stays as it is when a scene is made anew:
//   SETS.<name>.fit = { <view>: [az, el, dist, x, y, z] }   added where there is a panel: a view wider than the space beside it stands to its right.
//     Two views that meet at a join, one of each set, take the same (MUSCLE_DATA.join.<place>.fit), or the join would jump
//   SETS.<name>.narrow = { <view>: 1.4 }                    how much further back it stands on a phone held upright
const said_ = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = said_('fit'), NARROW = said_('narrow');
// the numbers the story quotes (sets/data.js: counted, or each with its source), never typed into the text
const FACTS = MUSCLE_DATA.facts;

// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in, and what the voice says while it does, data-say: the words <name>.say of text.json (none: the line is silent). The voice
// talks, the panel keeps the key points and the numbers (tools/voice/README.md, "The script").
function storyHTML() {
  const F = FACTS, C = MUSCLE_DATA.colours, say = k => (Object.prototype.hasOwnProperty.call(TEXT.strings, k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''), said = k => ` data-line="${k}" data-say="${say(k)}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  // a list whose rows come in one by one: a number or a name in its colour, and the words after it
  const steps = (...l) => `<ul class="steps">${l.join('')}</ul>`, li = (k, col, big, rest) => `<li${said(k)} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${big}</b>${rest}</li>`;
  return {
    title: h('h1', 'title.title') + h('p', 'title.lede', 'lede') + p('title.lift') + p('title.inside') + hot('title.break') + credits('title'),
    signal: title('signal') + p('signal.slice') + p('signal.cell') + p('signal.run', F.speed) + hot('signal.unit', F.unitFrom, F.unitTo) + credits('signal'),
    gap: title('gap') + p('gap.where') + p('gap.cross', F.bubblesFrom, F.bubblesTo, num(F.molecules)) + hot('gap.land') + credits('gap'),
    engine: title('engine') + p('engine.ropes') + p('engine.stripe') + p('engine.slide') + hot('engine.titin') + p('engine.head') + p('engine.many') + credits('engine'),
    heart: title('heart') + p('heart.cells') + p('heart.whole', num(F.beats)) + p('heart.open') + hot('heart.same') + credits('heart'),
    breaks: title('breaks') + p('breaks.weak') + steps(...F.sites.map((n, i) => li('breaks.s' + i, C.places[i], n, T('breaks.s' + i)))) + p('breaks.where') + p('breaks.many', num(F.known), F.groups) + hot('breaks.reason') + credits('breaks'),
    layers: title('layers') + p('layers.one') + p('layers.two', num(F.linksBoth), num(F.linksHeart)) + p('layers.all', F.layers) + p('layers.fibre', num(F.genes)) + hot('layers.titin') + credits('layers', F.layersFull, F.layers),
    walk: title('walk') + p('walk.start', F.seeds) + p('walk.step') + p('walk.home', cap(word(F.homeInTen))) + p('walk.worn') + hot('walk.module', F.module, F.added) + credits('walk', F.added),
    test: title('test') + p('test.ask') + p('test.out') + hot('test.held') + credits('test'),
    strands: title('strands') + p('strands.open', F.strands) + steps(...[1, 2, 3].map(i => li('strands.s' + i, C.picks[i - 1], T('strands.s' + i), ''))) + p('strands.names') + hot('strands.reason', F.endotypes, F.groups) + credits('strands'),
    both: title('both') + p('both.heart', F.heartGenes) + p('both.shared', F.shared) + p('both.links', F.crossKnown, F.crossAll) + p('both.match', F.matched) + hot('both.titin') + credits('both'),
    next: title('next') + p('next.look') + p('next.drug') + hot('next.last') + credits('next'),
  };
}
// nothing the timeline names by "$name", nothing it works out rather than places
function storyVals() { return {}; }
function storyTimed() {}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
// (.lbl.slim: a lower label, for the thirteen names one under another, which on a phone have 20 pixels each: sets/twin.js)
// the time bar: twelve names on a small page would run into each other. One that would touch the last one shown stays away until
// its chapter plays, and then its neighbours make room
function trackHTML() {
  const tr = $('#track'), at = c => (100 * c.na / T_END).toFixed(2);
  tr.innerHTML = '<style>.lbl.slim { font-size: 12px; padding: 3px 7px 2px; } #track .name.shy { opacity: 0; } #track .name.cur { opacity: 1; } #track .name:has(+ .tick + .name.cur.near), #track .name.cur + .tick + .name.near { opacity: 0; }</style><div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${at(c)}%"></div><div class="name" data-k="${c.key}" style="left:${at(c)}%">${c.name}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
  shyNames(); window.addEventListener('resize', shyNames);   // (window. said: the shell takes a story's listeners off by what they were added to)
}
function shyNames() {
  const L = [...$('#track').querySelectorAll('.name')], W = $('#track').clientWidth || innerWidth - 230; let end = -1e9, last = -1e9;
  for (const e of L) {
    const x = parseFloat(e.style.left) / 100 * W, w = (e.offsetWidth || 7.2 * e.textContent.length) + 9;
    e.classList.toggle('near', x < last); e.classList.toggle('shy', x < end); last = x + w; if (x >= end) end = last;
  }
}
