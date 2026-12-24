// ================================================================== STORY ==
// The story's content: which views shift clear of the side panel, how far back a view stands on a phone, the numbers it quotes, each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and every timed change are data, src/timeline.json (woven by src/weave.mjs), the words src/text.json.
//#use @story-std -FIT -trackHTML
// what a set says of its own views, beside itself: SETS.<name>.fit = { <view>: [az, el, dist, x, y, z] }, added where there is a panel (two views that meet at a join take the same: EXPO.join.*.fit);
// SETS.<name>.narrow = { <view>: 1.4 }, how much further back it stands on a phone held upright
const said_ = p => Object.fromEntries(SET_ORDER.filter(k => SETS[k][p]).map(k => [k, SETS[k][p]]));
const FIT = said_('fit'), NARROW = said_('narrow');
// the numbers the story quotes (sets/facts.js, looked up in the authors' data), never typed into the text
const FACTS = EXPO.facts, about = n => { const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return num(Math.round(n / p) * p); };
// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in, and what the voice says while it does, data-say: the words <name>.say of
// text.json (none: the line is silent). The voice talks, the panel keeps the key points and the numbers (tools/voice/README.md, "The script").
function storyHTML() {
  const F = FACTS, G = EXPO.groups, say = k => (Object.prototype.hasOwnProperty.call(TEXT.strings, k + '.say') ? T(k + '.say').replace(/"/g, '&quot;') : ''), said = k => ` data-line="${k}" data-say="${say(k)}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  // a list whose rows come in one by one: a number or a mark in its colour, and the words after it
  const steps = (...l) => `<ul class="steps">${l.join('')}</ul>`, li = (k, col, big) => `<li${said(k)} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${big}</b>${T(k)}</li>`;
  return {
    morning: h('h1', 'morning.title') + h('p', 'morning.lede', 'lede') + p('morning.breath') + p('morning.food') + p('morning.hands') + hot('morning.word') + p('morning.web') + credits('morning'),
    hall: title('hall') + p('hall.all', num(F.N)) + p('hall.kinds') + p('hall.shelf', word(EXPO.fams.length)) + p('hall.near') + hot('hall.ask') + credits('hall', num(F.mol), num(F.N)),
    entry: title('entry') + p('entry.follow') + p('entry.catch') + p('entry.go') + hot('entry.on') + credits('entry'),
    genome: title('genome') + p('genome.all') + p('genome.bap', num(F.bap)) + p('genome.few', word(F.median)) + p('genome.casp', num(F.top[0][1])) + hot('genome.tie') + credits('genome', num(F.touches), num(F.N), num(F.G)),
    pair: title('pair') + p('pair.two') + p('pair.lock') + p('pair.same', F.des, F.zea, F.shared, word(F.chance)) + hot('pair.tie') + credits('pair', num(F.G)),
    fall: title('fall') + p('fall.all', num(F.pairsAll), num(F.edges)) + p('fall.pull') + p('fall.mixed') + p('fall.order') + steps(...[2, 8, 15].map((g, i) => li('fall.g' + i, G[g].col, G[g].n))) + credits('fall', num(F.NN), word(F.big), F.bigShare, F.like.toFixed(2)),
    clot: title('clot') + p('clot.four') + p('clot.blood') + p('clot.brake') + hot('clot.point') + p('clot.guess') + credits('clot', F.f2, F.clot, word(F.serpin)),
    web: title('web') + p('web.hang', num(F.P), num(F.contacts)) + p('web.order') + p('web.rim') + p('web.mid') + p('web.where') + steps(...F.patterns.map((v, i) => li('web.p' + i, EXPO.pats[i], v + ' %'))) + hot('web.harm') + credits('web', num(F.hazard), F.r.toFixed(2)),
    airway: title('airway') + p('airway.place', F.asthma) + p('airway.next', F.mean.toFixed(1)) + p('airway.tube') + hot('airway.count') + p('airway.pairs', num(F.tested), num(F.near)) + credits('airway', f2(F.z), num(F.cit)),
    europe: title('europe') + p('europe.up', F.countries, F.from, F.to) + p('europe.report') + p('europe.italy', F.crcWest.toFixed(2)) + p('europe.proof') + p('europe.most', F.airSig, F.airOf, F.waterSig, F.waterOf) + hot('europe.where') + credits('europe'),
    dew: title('dew') + p('dew.back') + p('dew.web') + p('dew.map') + p('dew.not') + hot('dew.last') + p('dew.yours') + credits('dew'),
  };
}
// nothing the timeline names by "$name", nothing it works out rather than places
function storyVals() { return {}; }
function storyTimed() {}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
// the time bar: names on a small page would run into each other. One that would touch the last one shown stays away until its chapter plays, and then its neighbours make room
function trackHTML() {
  const tr = $('#track'), at = c => (100 * c.na / T_END).toFixed(2);
  tr.innerHTML = '<style>#track .name.shy { opacity: 0; } #track .name.cur { opacity: 1; } #track .name:has(+ .tick + .name.cur.near), #track .name.cur + .tick + .name.near { opacity: 0; }</style><div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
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
