// The Network switch, told as rules: which network belongs to which place at which width, how two change over, what the card says, and why there is none where there is none.
// A pure file (no three.js, no clock, no DOM), so test-net.mjs walks every place at every width. A file of helpers, not a set. The sets that draw: net_body, net_cells, net_map, net_small ...
//   w is log10 of the picture's width in metres (src/SPEC.md, section 2: lw + .30). A place is { at: 'globe' | 'vienna' | 'hall' | 'liver' | 'heart' | 'nose' | 'brain' | 'muscle' | 'other', fork, organ }:
//   at 'other' and organ (one of BODY's names) for an organ with no way of its own; fork: which end of a way ('nucleus', 'virus', 'nerve', 'engine' ...).
//   NETMAP.at(place, w)          { on: [[net, share], ...] (one, or two while they change over: their shares add up to 1), off: null or { why: the reason's words, near: { net, label, at, fork, w } } }
//   (a net's own edges: from: the width it is wide enough at; till: the width it ends at)
//   NETMAP.come(t), .go(t)       the coming in, t seconds after the switch: { dim, node, link } 0 to 1 (a node shows from node on, a link from link on); the going out
//   NETMAP.card(net, facts, o)   the words of a network's card: { title, lines, keys, count, is, source }; every number from facts (what the data counted), none typed here
//   NETMAP.graph(n, a, b)        who meets whom: { deg, off, to, link }: the partners of i are to[off[i] .. off[i + 1]], over the links link[...]
//   NETMAP.partners(G, i, o)     { all: how many, some: the first o.most (12) by o.by(j, link), the strongest first }
//   NETMAP.pick(o, d, P, n, k, ok, B)   the node nearest to a ray (o from, d the way, P x y z of each): seen under less than k (tan of the angle), or -1.   B = NETMAP.balls(P, n, step): thousands of nodes put together in balls a step wide, once
const NETMAP = (() => {
  // [name, from w, down to w]: the sizes, widest first. Two networks change over within SOFT of an edge, by width alone: nothing here has a clock, so a zoom runs back exactly
  const SOFT = .25, SIZES = [['globe', 99, 6], ['country', 6, 5], ['land', 5, .8], ['body', .8, -.7], ['organ', -.7, -2], ['tissue', -2, -4], ['cell', -4, -5.5], ['machine', -5.5, -7], ['molecule', -7, -99]];
  const WHY = {
    land: 'Our data joins airports, not streets or people.',
    'organ.nose': 'The nose was not measured in the scans.',
    'organ.brain': 'The brain is not in the network of the scans.',
    'tissue.nose': 'We drew these cells. A network of them would be made up.',
    'tissue.heart': 'Heart cells are joined and beat as one. We have no map of the joints.',
    rooms: 'The map of proteins needs every room of a cell. Only our liver cell and our airway cell have them all.',
    virus: 'Here one virus meets one cell. The nearest machine we know the parts of is the gate of the nucleus.',
    small: 'The next one is still too small to see from here.',
    shut: 'This cell is still closed. Its proteins show once it is open.',
    molecule: 'Here you see the meeting itself: shapes that touch.',
    other: 'No network of our own here yet.',
  };
  // what each place has at each size: a network, or why not. best: the width it is best seen at (where the button travels to). from: the width at which it is wide enough to be looked at, some 17 degrees from the seat
  // (.83 view units; src/notes/net.md has how wide each one is): from farther off it would be a stamp on the place, and the switch says so and offers to go there
  const NETS = {
    routes: { label: 'the airline routes', best: 7.1 }, vienna: { label: 'Vienna\'s own routes', best: 5.6 },
    body: { label: 'the body', best: .45 }, organ: { label: 'this organ\'s links', best: -.98 },
    limb: { label: 'what moves the elbow', best: -.6, till: -1.05 }, cells: { label: 'the liver\'s cells', best: -3.82, from: -3.15 }, unit: { label: 'one nerve cell and its fibres', best: -2.1 }, touch: { label: 'the nerve cell\'s touch points', best: -2.95, from: -2.55 },
    map: { label: 'the proteins of a cell', best: -4.7 },
    gate: { label: 'the gate of the nucleus', best: -6.55, from: -6.2 }, gene: { label: 'the start of the albumin gene', best: -7.3, from: -7.0 }, synapse: { label: 'the synapse', best: -6.65, from: -6.4 },
    ending: { label: 'the nerve\'s ending', best: -6.35, from: -5.85 }, arm: { label: 'the muscle\'s engine', best: -5.8, from: -5.55 }, heart: { label: 'the heart\'s engine', best: -5.78, from: -5.6 },
  };
  const RULE = {
    liver: { organ: 'organ', tissue: 'cells', cell: 'map', machine: 'gene' },
    heart: { organ: 'organ', tissue: '!tissue.heart', cell: '!rooms', machine: 'heart' },
    nose: { organ: '!organ.nose', tissue: '!tissue.nose', cell: 'map', machine: 'gate', 'machine.virus': '!virus' },
    brain: { organ: '!organ.brain', tissue: 'touch', cell: '!rooms', machine: 'synapse' },
    muscle: { organ: 'limb', tissue: 'unit', cell: '!rooms', machine: 'arm', 'machine.nerve': 'ending', 'machine.engine': 'arm' },
    other: { organ: 'organ', tissue: '!other', cell: '!other', machine: '!other' },
  };
  // an edge that lies elsewhere in one place: the nerve cell is a millimetre tall and its touch points are followed down to one stretch of a branch; an engine is 2.6 thousandths of a millimetre long and is a network as soon as one is seen whole
  const EDGE = { brain: { cell: -4.55 }, muscle: { organ: .01, tissue: -1.85, cell: -3.65, machine: -5.2, molecule: -6.45, 'molecule.nerve': -7 }, heart: { machine: -5.2, molecule: -6.45 }, nose: { cell: -4.4, machine: -5.65 }, liver: { cell: -4.15, machine: -5.9, molecule: -7.6 } };
  // (the liver's cell opens on the way in: until it is open there is nothing of its proteins to see; sets/net_map.js)
  const FROM = { liver: { map: ['!shut', -4.55] } };
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const has = (at, organ) => at !== 'other' || !!organ;
  // the sizes of one place, each with what it has: [[what, from, to], ...], joined where two sizes have the same
  const kept = new Map();
  function sizes(place) {
    const at = RULE[place.at] ? place.at : place.organ ? 'other' : '', key = at + '.' + (place.fork || ''); let L = kept.get(key); if (L) return L;
    const E = EDGE[at] || {}, R = RULE[at] || {}; L = SIZES.map(([n, a, b]) => ({ n, a, b }));
    L.forEach((s, i) => { const e = place.fork && E[s.n + '.' + place.fork] !== undefined ? E[s.n + '.' + place.fork] : E[s.n]; if (e !== undefined) { s.a = e; L[i - 1].b = e; } });
    for (const s of L) s.what = s.n === 'globe' ? 'routes' : s.n === 'country' ? 'vienna' : s.n === 'land' ? '!land' : s.n === 'body' ? 'body' : s.n === 'molecule' ? '!molecule' : (place.fork && R[s.n + '.' + place.fork]) || R[s.n] || 'body';
    // (in the hall, no organ chosen: the body's network however near one comes)
    if (!at) for (const s of L) if (s.b < -.7) s.what = 'body';
    L = L.flatMap(s => { const n = NETS[s.what], own = FROM[at] && FROM[at][s.what], a = own ? own[1] : n && n.from; return a !== undefined && a < s.a - 1e-9 ? [{ what: own ? own[0] : '!small', a: s.a, b: a }, { what: s.what, a, b: s.b }] : [s]; });
    // (and one that ends before its size does: closer than that its nodes lie outside the picture)
    L = L.flatMap(s => { const n = NETS[s.what], e = n && n.till; return e !== undefined && e > s.b + 1e-9 && e < s.a ? [{ what: s.what, a: s.a, b: e }, { what: '!small', a: e, b: s.b }] : [s]; });
    L = L.reduce((o, s) => { const p = o[o.length - 1]; if (p && p.what === s.what) p.b = s.b; else o.push({ what: s.what, a: s.a, b: s.b }); return o; }, []);
    kept.set(key, L); return L;
  }
  // the network nearest to a width in this place, in tenfolds of zoom; an organ's or a machine's own before the body's where it is no further
  function nearest(place, w) {
    let best = null, d = 1e9;
    for (const s of sizes(place)) { if (s.what[0] === '!') continue; const x = Math.max(s.b - w, w - s.a, 0); if (x < d - 1e-9) { d = x; best = s.what; } }
    if (!best) return null; const N = NETS[best]; return { net: best, label: N.label, at: place.at, fork: place.fork || '', w: N.best };
  }
  function at(place, w) {
    const L = sizes(place), on = []; let why = null, most = 0;
    for (const s of L) {
      const up = s.a > 90 ? 1 : sm((s.a + SOFT / 2 - w) / SOFT), down = s.b < -90 ? 1 : sm((w - s.b + SOFT / 2) / SOFT), a = up * down; if (a <= 0) continue;
      if (s.what[0] === '!') { if (a > most) why = s.what.slice(1); } else on.push([s.what, a]); most = Math.max(most, a);
    }
    // (greyed only where the reason has the larger share: a network on its way out is still a network)
    const off = why && !on.some(p => p[1] >= .5) ? { why: WHY[why], near: nearest(place, w) } : null;
    return { on, off };
  }
  // the switch pressed: the light falls, the nodes come from the middle out, then the links, the strongest first; 1.4 s. Gone in .5 s, all at once
  const IN = 1.4, OUT = .5, come = t => ({ dim: sm(t / .55), node: sm((t - .12) / .68), link: sm((t - .38) / (IN - .38)) }), go = t => 1 - sm(t / OUT);

  // ---- the words
  const nf = x => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), many = (n, one, more) => `${nf(n)} ${n === 1 ? one : more}`;
  // (each: { title, lines (what one sees, said standing: three short sentences at most), keys (what its two kinds of line mean, drawn beside the words: [[colour, dashed, words]]), count (one line), is (what is measured, what drawn: one line), source }; all the rest stands behind Sources)
  const PROT = 'Links: Menche et al., Science 347, 1257601 (2015).', HPA = 'Addresses: Human Protein Atlas, proteinatlas.org (CC BY 4.0), seen in cells grown in the lab.', PET = 'Geist and others, Med 2025, CC BY 4.0. The arcs are drawn by us.', BLUE = '#6f9bff', RED = '#ff5d4a', GOLD = '#ffb54a';
  const SCANS = f => `${nf(f.scans)} scans, ${nf(f.cancer)} of them of people with cancer. A link says that two organs take up sugar together, the other organs allowed for. Not wires, not signals.\nThe scans of women and men went into one network (${nf(f.male)} in 100 were men's), so both figures show the same.`;
  const CARD = {
    routes: f => ({ title: 'The airline routes', lines: ['This is how a flu travels. Press an airport, and its flights light up.'], count: `${nf(f.airports)} airports, ${nf(f.routes)} routes`, is: f.shown < f.routes ? `The ${nf(f.shown)} busiest are drawn.` : 'All of them are drawn.', source: 'OpenFlights, ODbL.' }),
    vienna: f => ({ title: 'Vienna\'s own routes', lines: ['One flight away: whoever coughs there today may sit here tonight.'], count: `${nf(f.direct)} airports, one flight away`, is: 'Real routes; the arcs are drawn.', source: 'OpenFlights, ODbL.' }),
    body: f => ({ title: 'The body\'s network', lines: ['When one organ takes up more sugar, the organs linked to it tend to change with it. These are not wires: a line says that two go together.'],
      keys: [[BLUE, false, 'one takes more, the other too'], [RED, true, 'one takes more, the other less']], count: `${nf(f.organs)} organs, ${nf(f.links)} links`, is: `Worked out from ${nf(f.scans)} scans; the arcs are drawn.`, source: `${SCANS(f)}\n${PET}` }),
    organ: (f, o) => ({ title: `${f.name(o.organ)}: ${many(f.of(o.organ).length, 'link', 'links')}`, lines: ['What goes together with it, in the scans of many people:'], keys: f.say(o.organ).map(([up, t]) => [up ? BLUE : RED, !up, t]), count: '', is: `${nf(f.of(o.organ).length)} of the body's ${nf(f.links)} links.`, source: PET }),
    cells: f => ({ title: 'Neighbours in the liver', lines: ['Real cells from a healthy liver, another person\'s. A line joins near neighbours. The slice lies on our drawn liver like a glass slide.'],
      count: `${nf(f.cells)} cells, ${nf(f.links)} lines`, is: 'The cells are measured; the lines are worked out from them.', source: `The slice is ${nf(f.side)} thousandths of a millimetre wide; no line is longer than ${nf(f.reach)}.\nHistoPLUS, CC BY 4.0.` }),
    limb: f => ({ title: 'What moves the elbow', lines: ['A muscle can only pull. So it takes two sides: some bend the elbow, and the one behind stretches it again.', 'Two nerves tell them when.'], keys: [[GOLD, false, 'this nerve drives this muscle'], [RED, true, 'they pull against each other']], count: `${nf(f.muscles)} muscles, ${nf(f.nerves)} nerves`, is: 'Textbook anatomy; the ways are drawn by us.', source: 'Anatomy, Shoulder and Upper Limb: reviews in StatPearls. Not shown: the small muscles at the elbow.' }),
    unit: f => ({ title: 'One nerve cell, many fibres', lines: ['When this one nerve cell fires, all its fibres pull together. They lie scattered among thousands that obey other cells.', 'The cell itself sits in the spinal cord; its long branch arrives here and divides.'], count: `${nf(f.fibres)} fibres, ${nf(f.here)} of them in this bundle`, is: 'So many are usual in the biceps; which ones they are is ours.', source: 'How many: Gath and Stålberg, 1981. The branches are drawn by us, lifted out of the muscle to be seen.' }),
    touch: f => ({ title: 'Where others touch it', lines: ['Each dot is a place where another cell touches this one. The threads follow its own branches to its body.'], count: `${nf(f.all)} places counted, ${nf(f.shown)} drawn`, is: 'Found by a program, in the pictures of one thin slice of brain.',
      source: 'Not known: which cells they come from. A real cell of another person\'s temporal lobe, from an operation; the cells round it are grown by us.\nH01, Shapson-Coe and others, Science 2024, CC BY 4.0.' }),
    map: (f, o) => ({ title: o.flu ? 'What the flu holds on to' : 'The proteins of a cell', lines: [o.flu ? `Bright: ${nf(f.held)} proteins that the flu's own proteins are known to hold on to.` : 'Each dot is a protein, at its main address in the cell. A line joins two that are known to meet.'],
      count: `${nf(f.placed)} proteins, ${nf(f.links)} links`, is: `${nf(f.drawn)} of the links are drawn. One map for every cell.`, source: `${PROT} ${HPA}${o.flu ? ' Flu: IntAct.' : ''}` }),
  };
  const SMALL = { gate: ['The gate of the nucleus', 'Cargo carriers, and the gate they pass through.'], gene: ['Where the albumin gene starts', 'What holds the start of the gene, and what reads it.'], synapse: ['The synapse', 'Above the gap what sends, under it what listens.'],
    ending: ['What holds nerve and muscle together', 'The nerve on the left, a gap with a thin felt in it, the muscle on the right.'], arm: ['What holds the threads', 'From the disc that the threads hang on to the middle line between two discs.'], heart: ['The heart\'s engine', 'Built like the arm\'s, of partly different proteins.'] };
  // (their links are not from the one map, but each from its own source: src/models/net_small.json)
  const READ = { ending: 1, arm: 1 };
  for (const k in SMALL) CARD[k] = f => ({ title: SMALL[k][0], lines: [SMALL[k][1], 'A line joins two proteins that are known to meet.'], count: `${nf(f[k].nodes)} proteins, ${nf(f[k].links)} links in this map`, is: 'The links are measured; each stands where it works, set by us.', source: READ[k] ? `Not every link known is here. Each place from the literature, set on our model by us.\nLinks: UniProt (CC BY 4.0), Complex Portal (CC0) and single papers: press a protein for its own.` : `${PROT} Each place from the literature, set on our model by us.` });
  const card = (net, facts, o = {}) => CARD[net](facts, o);

  // ---- who meets whom, and the finger
  function graph(n, a, b) { const it = graph.bits(n, a, b); let r; do r = it.next(); while (!r.done); return r.value; }
  // (the same in pieces of some 6,000 links, for the making between two frames)
  graph.bits = function* (n, a, b) {
    const deg = new Uint32Array(n), off = new Uint32Array(n + 1), m = a.length, PART = 6000; for (let i = 0; i < m; i++) { deg[a[i]]++; if (a[i] !== b[i]) deg[b[i]]++; if (i % PART === PART - 1) yield; }
    for (let i = 0; i < n; i++) off[i + 1] = off[i] + deg[i]; const at = off.slice(), to = new Uint32Array(off[n]), link = new Uint32Array(off[n]); yield;
    for (let i = 0; i < m; i++) { const x = a[i], y = b[i]; to[at[x]] = y; link[at[x]++] = i; if (x !== y) { to[at[y]] = x; link[at[y]++] = i; } if (i % PART === PART - 1) yield; }
    return { n, deg, off, to, link };
  };
  function partners(G, i, o = {}) {
    const L = []; for (let k = G.off[i]; k < G.off[i + 1]; k++) if (G.to[k] !== i) L.push([G.to[k], G.link[k]]);
    const by = o.by || (j => G.deg[j]); L.sort((x, y) => by(y[0], y[1]) - by(x[0], x[1]) || x[0] - y[0]); return { all: L.length, some: L.slice(0, o.most || 12) };
  }
  // The node under the finger: of two the nearer to the ray wins, by angle. Two trembling hands ask this in every frame, so thousands of nodes are first put into balls (once, one walk over them), and a ray passes a ball it cannot meet as a whole
  function balls(P, n, step) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < 3 * n; i++) { const c = i % 3, v = P[i]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
    const N = lo.map((v, c) => Math.max(1, Math.ceil((hi[c] - v) / step + 1e-6))), id = i => Math.min(N[0] - 1, (P[3 * i] - lo[0]) / step | 0) + N[0] * (Math.min(N[1] - 1, (P[3 * i + 1] - lo[1]) / step | 0) + N[1] * Math.min(N[2] - 1, (P[3 * i + 2] - lo[2]) / step | 0));
    const m = N[0] * N[1] * N[2], many = new Uint32Array(m + 1); for (let i = 0; i < n; i++) many[id(i) + 1]++; for (let k = 0; k < m; k++) many[k + 1] += many[k];
    const go = many.slice(), list = new Uint32Array(n); for (let i = 0; i < n; i++) list[go[id(i)]++] = i;
    const at = [], off = []; for (let k = 0; k < m; k++) { const p = many[k], q = many[k + 1]; if (p === q) continue; let x = 0, y = 0, z = 0, r = 0; for (let j = p; j < q; j++) { const i = 3 * list[j]; x += P[i]; y += P[i + 1]; z += P[i + 2]; } x /= q - p; y /= q - p; z /= q - p; for (let j = p; j < q; j++) { const i = 3 * list[j]; r = Math.max(r, Math.hypot(P[i] - x, P[i + 1] - y, P[i + 2] - z)); } at.push(x, y, z, r); off.push(p, q); }
    return { at: new Float64Array(at), off: new Uint32Array(off), list };
  }
  function pick(o, d, P, n, k = .02, ok, B) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, x = d[0] / l, y = d[1] / l, z = d[2] / l; let best = -1, s = k;
    const one = i => {
      const a = P[i * 3] - o[0], b = P[i * 3 + 1] - o[1], c = P[i * 3 + 2] - o[2], t = a * x + b * y + c * z; if (t <= 0) return;
      const q = Math.sqrt(Math.max(0, a * a + b * b + c * c - t * t)) / t; if (q < s && (!ok || ok(i))) { s = q; best = i; }
    };
    if (!B) { for (let i = 0; i < n; i++) one(i); return best; }
    for (let g = 0, m = B.at.length / 4; g < m; g++) {
      const a = B.at[4 * g] - o[0], b = B.at[4 * g + 1] - o[1], c = B.at[4 * g + 2] - o[2], r = B.at[4 * g + 3], t = a * x + b * y + c * z; if (t + r <= 0) continue;
      const w = r + s * (t + r); if (a * a + b * b + c * c - t * t >= w * w) continue; for (let j = B.off[2 * g]; j < B.off[2 * g + 1]; j++) one(B.list[j]);
    }
    return best;
  }
  return { SIZES, SOFT, NETS, WHY, IN, OUT, sizes, at, nearest, come, go, card, graph, partners, balls, pick, nf, has };
})();
if (typeof module !== 'undefined') module.exports = { NETMAP };
