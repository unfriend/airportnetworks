// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, which views shift clear of the side panel, the facts it
// quotes, each chapter's words. The rest is shared (the group @story-std: tools/engine/SPEC.md, "The standard story and
// explore mode"). The chapters and every timed change are data, src/timeline.json (tools/packages/AUTHORING.md, section
// 4), the words src/text.json (section 15), the recording's timing the timeline's narration.
//#use @story-std -FIT -trackHTML -labelEl
// a name on a plate over what it names; one of a district's (hd0 to hd9) carries its district's own colour
const hoodOf = cls => { const m = /^hd(\d)$/.exec(cls || ''); return m ? FUTURE_DATA.mods[+m[1]].col : ''; }, paler = c => '#' + [1, 3, 5].map(i => Math.round(.4 * parseInt(c.slice(i, i + 2), 16) + 153).toString(16).padStart(2, '0')).join('');
function labelEl(html, cls) {
  const el = document.createElement('div'), c = hoodOf(cls);
  el.className = 'lbl ' + (cls || '');
  el.innerHTML = html;
  el.style.opacity = 0;
  if (c) { el.style.color = paler(c); el.style.boxShadow = `inset 3px 0 0 ${c}`; }
  $('#labels').appendChild(el);
  return el;
}
// views wider than the space beside the panel stand to its right: [az, el, dist, x, y, z] added where there is a panel
// (two views that meet at a join, one of each set, take the same shift, or the join would jump)
const FIT = (() => {
  const row = [0, 0, 0.4, -0.2, 0, 0], disc = [0, 0, 0.6, -0.16, 0, 0], team = [0, 0, 1.7, -0.36, 0, 0], loom = [0, 0, 1.4, -0.36, 0, 0], slab = [0, 0, 0.3, -0.25, 0, 0], globe = [0, 0, 0.2, -0.08, 0, 0], near = [0, 0, 0, -0.16, 0, 0];
  return { mac: { network: globe }, web: { default: globe, net: globe, globe }, body: { stomach: slab }, dna: { chrom: row, fold: row, field: [0, 0, 0.35, -0.26, 0, 0], pick: row }, atp: { parts: row }, net: { flat: disc }, city: { default: disc, city: disc, hoods: disc }, tower: { disc, low: near, high: near }, loom: { default: loom, wide: loom, left: [0, 0, 0.45, -0.42, 0, 0], right: [0, 0, 0.5, -0.2, 0, 0] }, tissue: { section: slab, slide: [0, 0, 0.4, 0.95, 0, 0], block: slab, embed: team }, team: { default: team, team } };
})();
// how much further back a view stands on a phone held upright
const NARROW = { net: { default: 1.3, paths: 1.3, iei: 1.35, flat: 1.4 }, mac: { default: 1.3, computer: 1.3, apart: 1.35, wiring: 1.35, network: 1.3 }, web: { default: 1.3, net: 1.3, globe: 1.3 }, dna: { chrom: 1.5, fold: 1.5, field: 1.2, pick: 1.4 },
  atp: { parts: 1.4, network: 1.4 }, city: { default: 1.4, city: 1.4, hoods: 1.4 }, crowd: { wide: 1.2 }, team: { default: 1.4, team: 1.4 }, loom: { default: 1.7, wide: 1.7 }, tower: { default: 1.35, tower: 1.35, groups: 1.35 }, body: {}, tissue: { default: 1.5, section: 1.5, block: 1.5, embed: 1.4 } };
// the numbers the story quotes (sets/data.js: counted, or each with its source), never typed into the text
const FACTS = FUTURE_DATA.facts;

// the lines with a voice of their own (text.json: <name>.say)
const SAID = new Set('title.bead title.touch title.dots title.knots title.knots2 title.hello whole.parts whole.apart whole.list whole.wired whole.network everywhere.net everywhere.ties everywhere.two blocks.helix blocks.f1 blocks.f2 blocks.f3 blocks.recipe blocks.shapes blocks.missing complex.parts complex.build complex.run complex.fuel complex.net complex.place map.read map.s1 map.s2 map.s3 map.n2 map.s4 map.n3 map.down rare.one rare.many rare.ask rare.near iei.f1 iei.f3 iei.clusters iei.cut iei.cross treat.drugs treat.signal treat.top scales.from scales.nets scales.med lbi.g1 lbi.g2 lbi.g3 lbi.g4 lbi.led body.pet body.brain body.net tissue.slice tissue.block tissue.cells tissue.marks mission.who mission.a1 mission.a2 mission.a3 mission.a4 mission.last'.split(' '));
// Each chapter's text. A line carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it
// comes in (and, with a dur, when it goes), and what the voice says while it does, data-say: the words <name>.say of text.json (none: the
// line is silent). The voice talks, the panel keeps the key points and the numbers (tools/voice/README.md, "The script"). Parts that take
// turns in one place (turns) fade out as the next comes.
function storyHTML() {
  const F = FACTS, A = '#ffb43b', said = k => ` data-line="${k}" data-say="${SAID.has(k) ? T(k + '.say').replace(/"/g, '&quot;') : ''}"`;
  const h = (tag, k, cls, ...v) => `<${tag}${cls ? ` class="${cls}"` : ''}${said(k)}>${T(k, ...v)}</${tag}>`, p = (k, ...v) => h('p', k, '', ...v), hot = (k, ...v) => h('p', k, 'amber', ...v), title = k => h('h2', k + '.title'), credits = (k, ...v) => h('p', k + '.credits', 'credits', ...v);
  const li = (k, col, name, ...v) => `<li${said(k)} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${name}</b>${T(k, ...v)}</li>`, steps = (...l) => `<ul class="steps">${l.join('')}</ul>`;
  const step = (k, ...v) => li(k, A, T(k + 'n'), ...v), fact = (k, big, ...v) => li(k, A, big, ...v);
  const turns = (...parts) => `<div style="display:grid">${parts.map(x => `<div style="grid-area:1/1">${x}</div>`).join('')}</div>`;
  const RG = ['#46d9ff', '#ff9f5a', '#8ee06a', '#ff5fd0'];
  return {
    title: `${h('h1', 'title.title')}${h('p', 'title.lede', 'lede')}${p('title.bead')}${p('title.touch')}${p('title.dots', num(F.proteins), num(F.links), num(F.linksDrawn))}${p('title.knots')}${p('title.knots2')}${hot('title.hello')}${credits('title')}`,
    whole: title('whole') + p('whole.parts') + p('whole.apart') + p('whole.list') + p('whole.wired') + hot('whole.network') + credits('whole'),
    everywhere: title('everywhere') + p('everywhere.net') + p('everywhere.ties') + p('everywhere.first') + p('everywhere.two') + credits('everywhere'),
    blocks: title('blocks') + p('blocks.helix') + steps(fact('blocks.f1', F.chromosomes), fact('blocks.f2', T('blocks.f2n', word(F.letters))), fact('blocks.f3', num(F.genes))) + p('blocks.recipe') + p('blocks.shapes', word(F.folds), num(F.genes)) + hot('blocks.missing') + credits('blocks'),
    complex: title('complex') + p('complex.parts', cap(word(F.atpParts))) + turns(p('complex.build'), p('complex.run', word(F.protons), word(F.atpTurn)), p('complex.fuel'), p('complex.net')) + hot('complex.place') + credits('complex'),
    map: title('map') + p('map.read') + steps(step('map.s1'), step('map.s2'), step('map.s3'), step('map.s4')) + turns(p('map.n1'), p('map.n2'), p('map.n3')) + p('map.down') + credits('map'),
    rare: title('rare') + p('rare.one') + p('rare.many', num(F.rareDiseases), num(F.patients), word(F.oneIn)) + p('rare.ask') + hot('rare.near') + credits('rare'),
    iei: title('iei') + steps(fact('iei.f1', num(F.iei)), fact('iei.f2', T('iei.f2n', num(F.ieiFrom)), num(F.ieiTo)), fact('iei.f3', T('iei.f3n', F.ieiNon))) + p('iei.clusters') + p('iei.cut', cap(word(F.categories)), word(F.clusters), F.ieiGenes) + hot('iei.cross') + credits('iei', F.ieiGenes, F.ieiInMap, F.ieiGenes - F.ieiInMap),
    treat: title('treat') + p('treat.drugs') + p('treat.signal') + hot('treat.top', F.rareCases) + credits('treat'),
    scales: title('scales') + p('scales.from') + p('scales.nets') + hot('scales.med') + credits('scales'),
    lbi: title('lbi') + steps(...RG.map((c, i) => li('lbi.g' + (i + 1), c, T('tower.g' + i)))) + p('lbi.led'),
    body: title('body') + p('body.pet') + p('body.brain') + hot('body.net') + credits('body'),
    tissue: title('tissue') + p('tissue.slice') + p('tissue.block') + p('tissue.cells') + hot('tissue.marks') + credits('tissue'),
    mission: title('mission') + p('mission.who', num(F.researchers)) + steps(step('mission.a1'), step('mission.a2'), step('mission.a3'), step('mission.a4')) + hot('mission.last') + `<p data-line="mission.go" data-say=""><button class="btn primary" id="btnGoExplore" type="button">${T('mission.go')}</button></p>` + credits('mission'),
  };
}
// nothing the timeline names by "$name", nothing it works out rather than places
function storyVals() { return {}; }
function storyTimed() {}
// the story panel from storyHTML(), then everything timed, built from the data (@story-end)
function buildStory() {
//#use @story-end
}
// the time bar: fourteen names on a small page would run into each other. One that would touch the last one shown stays away until
// its chapter plays, and then its neighbours make room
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
