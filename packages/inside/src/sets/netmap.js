// The Network switch, told as rules: which network belongs to which place at which width, how two change over, what the card says, and why there is none where there is none.
// A pure file (no three.js, no clock, no DOM), so test-net.mjs walks every place at every width. A file of helpers, not a set. The sets that draw: net_body, net_cells, net_map, net_small ...
//   w is log10 of the picture's width in metres (src/SPEC.md, section 2: lw + .30). A place is { at: 'globe' | 'vienna' | 'hall' | 'liver' | 'heart' | 'nose' | 'brain' | 'muscle' | 'other', fork, organ }:
//   at 'other' and organ (one of BODY's names) for an organ with no way of its own; fork: which end of a way ('nucleus', 'virus', 'nerve', 'engine' ...).
//   NETMAP.at(place, w)          { on: [[net, share], ...] (one, or two while they change over: their shares add up to 1), off: null or { why: the reason's words, near: { net, label, at, fork, w } } }
//   (a net's own edges: from: the width it is wide enough at; till: the width it ends at, past: the reason from there on; clock: it is there or not, never half, and comes and goes by the clock: net_show.js, CLOCK)
//   NETMAP.come(t), .go(t)       the coming in, t seconds after the switch: { dim, node, link } 0 to 1 (a node shows from node on, a link from link on); the going out
//   NETMAP.card(net, facts, o)   the words of a network's card: { title, lines, keys, count, is, source }; every number from facts (what the data counted), none typed here
//   NETMAP.graph(n, a, b)        who meets whom: { deg, off, to, link }: the partners of i are to[off[i] .. off[i + 1]], over the links link[...]
//   NETMAP.partners(G, i, o)     { all: how many, some: the first o.most (12) by o.by(j, link), the strongest first }
//   NETMAP.pick(o, d, P, n, k, ok, B)   the node nearest to a ray (o from, d the way, P x y z of each): seen under less than k (tan of the angle), or -1.   B = NETMAP.balls(P, n, step): thousands of nodes put together in balls a step wide, once
const NETMAP = (() => {
  // [name, from w, down to w]: the sizes, widest first. Two networks change over within SOFT of an edge, by width alone: nothing here has a clock, so a zoom runs back exactly
  const SOFT = .25, SIZES = [['globe', 99, 6], ['country', 6, 4.7], ['city', 4.7, 3.4], ['land', 3.4, .8], ['body', .8, -.7], ['organ', -.7, -2], ['tissue', -2, -4], ['cell', -4, -5.5], ['machine', -5.5, -7], ['molecule', -7, -99]];
  // (only where the reason is worth a line; '': where there is nothing to learn from it the card has the way to the nearest network alone: "too small to see from here" stood at a dozen places and helped nobody)
  const WHY = {
    land: '', 'organ.close': '', gone: '', small: '', shut: '', molecule: '', other: '', none: '',
    'organ.nose': 'The nose was not measured in the scans.',
    'organ.brain': 'The body\'s network joins eleven organs, and the brain is not one of them. Its own begins a step closer.',
    'tissue.nose': 'We drew these cells. A network of them would be made up.',
    rooms: 'The map of proteins needs every room of a cell. Only our liver cell and our airway cell have them all.',
    folds: 'From here on we go into the folds. The bundles run deeper; they are one step back.',
  };
  // (of the organs one only sees close: those the scans measured. The others have no network, and where one stands before them nothing is said of one: no switch, no card of it)
  const MEASURED = ['lungs', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon'], WHOLE = ['hall', 'globe', 'vienna', ''];
  // what each place has at each size: a network, or why not. best: the width it is best seen at (where the button travels to). from: the width at which it is wide enough to be looked at, some 17 degrees from the seat
  // (.83 view units; src/notes/net.md has how wide each one is): from farther off it would be a stamp on the place, and the switch says so and offers to go there
  const NETS = {
    routes: { label: 'the airline routes', best: 7.1 }, vienna: { label: 'Vienna\'s own routes', best: 5.6 }, city: { label: 'the underground and the trams', best: 3.9, clock: true },
    body: { label: 'the body\'s network', best: -.30, page: [-.24, -.08], at: { muscle: .3, brain: .45 } },
    limb: { label: 'what moves the elbow', best: -.45, till: -1.05 }, cells: { label: 'the liver\'s cells', best: -3.45, from: -3.15 }, unit: { label: 'one nerve cell and its fibres', best: -2.25 }, regions: { label: 'the brain\'s regions and bundles', best: -.70, page: [-.62, -.52], from: -.36, till: -.86, past: 'folds', clock: true }, touch: { label: 'the nerve cell\'s touch points', best: -3.3, from: -2.9, clock: true },
    map: { label: 'the proteins of a cell', best: -4.7, at: { nose: -5, 'nose.virus': -4.87, liver: -4.7 } },
    gate: { label: 'the gate of the nucleus', best: -6.62, page: [-6.50, -6.48], from: -6.2 }, gene: { label: 'the start of the albumin gene', best: -7.2, from: -6.93 }, synapse: { label: 'the synapse', best: -6.95, from: -6.4 },
    beat: { label: 'the heart\'s net of cells', best: -3.6, from: -2.75 }, seam: { label: 'the seam between two heart cells', best: -6.2, from: -5.65 }, skin: { label: 'the ties of a fibre\'s skin', best: -6.75, page: [-6.55, -6.55], from: -5.9 }, flu: { label: 'the flu virus\'s own proteins', best: -6.98, page: [-6.9, -6.86], from: -6.5 },
    ending: { label: 'the nerve\'s ending', best: -6.35, from: -5.85 }, arm: { label: 'the muscle\'s engine', best: -5.95, page: [-5.78, -5.80], from: -5.49 }, heart: { label: 'the heart\'s engine', best: -5.93, page: [-5.82, -5.82], from: -5.56 },
  };
  const RULE = {
    liver: { organ: '!organ.close', tissue: 'cells', cell: 'map', machine: 'gene' },
    heart: { organ: '!organ.close', tissue: 'beat', cell: '!rooms', machine: 'heart', 'machine.seam': 'seam' },
    nose: { organ: '!organ.nose', tissue: '!tissue.nose', cell: 'map', machine: 'gate', 'machine.virus': 'flu' },
    brain: { organ: 'regions', tissue: 'touch', cell: '!rooms', machine: 'synapse' },
    muscle: { organ: 'limb', tissue: 'unit', cell: '!rooms', machine: 'arm', 'machine.nerve': 'ending', 'machine.skin': 'skin', 'machine.engine': 'arm' },
    other: { organ: '!organ.close', tissue: '!other', cell: '!other', machine: '!other' },
    none: { organ: '!none', tissue: '!none', cell: '!none', machine: '!none' },
  };
  // (an engine is gone before one stands among its motors: there its nodes lie outside the picture and before the panel; the map before one goes into the nucleus)
  // an edge that lies elsewhere in one place: the nerve cell is a millimetre tall and its touch points are followed down to one stretch of a branch; an engine is 2.6 thousandths of a millimetre long and is a network as soon as one is seen whole
  const EDGE = { brain: { organ: .15, cell: -4.55, molecule: -7.25 }, muscle: { organ: .01, tissue: -1.85, cell: -3.65, machine: -5.2, molecule: -6.28, 'molecule.nerve': -7, 'molecule.skin': -7.2 }, heart: { machine: -5.2, molecule: -6.28, 'molecule.seam': -6.9 }, none: { organ: .15 }, nose: { organ: .15, cell: -4.4, machine: -5.65, 'machine.virus': -5.12, 'molecule.virus': -7.4 }, liver: { cell: -4.15, machine: -5.25, molecule: -7.6 } };
  // (the liver's cell opens on the way in: until it is open there is nothing of its proteins to see; sets/net_map.js)
  const FROM = { brain: { regions: ['!organ.brain', -.36] }, liver: { map: ['!shut', -4.43], gene: ['!gone', -6.93] }, nose: { map: ['!shut', -4.62], gate: ['!gone', -6.2] } };
  const OUTSIDE = ['brain', 'nose'];      // (not in the body's network: from there never the way to it)
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const kind = p => (RULE[p.at] ? p.at : p.organ ? 'other' : WHOLE.includes(p.at || '') || MEASURED.includes(p.at) ? '' : 'none');
  // the sizes of one place, each with what it has: [[what, from, to], ...], joined where two sizes have the same
  const kept = new Map();
  function sizes(place) {
    const at = kind(place), key = at + '.' + (place.fork || ''); let L = kept.get(key); if (L) return L;
    const E = EDGE[at] || {}, R = RULE[at] || {}; L = SIZES.map(([n, a, b]) => ({ n, a, b }));
    L.forEach((s, i) => { const e = place.fork && E[s.n + '.' + place.fork] !== undefined ? E[s.n + '.' + place.fork] : E[s.n]; if (e !== undefined) { s.a = e; L[i - 1].b = e; } });
    for (const s of L) s.what = s.n === 'globe' ? 'routes' : s.n === 'country' ? 'vienna' : s.n === 'city' ? 'city' : s.n === 'land' ? '!land' : s.n === 'body' ? 'body' : s.n === 'molecule' ? '!molecule' : (place.fork && R[s.n + '.' + place.fork]) || R[s.n] || 'body';
    // (in the hall, no organ chosen: the body's network however near one comes)
    if (!at) for (const s of L) if (s.b < -.7) s.what = 'body';
    L = L.flatMap(s => { const n = NETS[s.what], own = FROM[at] && FROM[at][s.what], a = own ? own[1] : n && n.from; return a !== undefined && a < s.a - 1e-9 ? [{ what: own ? own[0] : '!small', a: s.a, b: a }, { what: s.what, a, b: s.b }] : [s]; });
    // (and one that ends before its size does: closer than that its nodes lie outside the picture)
    L = L.flatMap(s => { const n = NETS[s.what], e = n && n.till; return e !== undefined && e > s.b + 1e-9 && e < s.a ? [{ what: s.what, a: s.a, b: e }, { what: '!' + (n.past || 'small'), a: e, b: s.b }] : [s]; });
    L = L.reduce((o, s) => { const p = o[o.length - 1]; if (p && p.what === s.what) p.b = s.b; else o.push({ what: s.what, a: s.a, b: s.b }); return o; }, []);
    kept.set(key, L); return L;
  }
  // the network nearest to a width in this place, in tenfolds of zoom; an organ's or a machine's own before the body's where it is no further (from the brain never the body's: it is not in it)
  function nearest(place, w) {
    if (kind(place) === 'none') return null; let best = null, d = 1e9;
    for (const s of sizes(place)) { if (s.what[0] === '!' || (s.what === 'body' && OUTSIDE.includes(place.at))) continue; const x = Math.max(s.b - w, w - s.a, 0); if (x < d - 1e-9) { d = x; best = s.what; } }
    if (!best) return null; const N = NETS[best]; return { net: best, label: N.label, at: place.at, fork: place.fork || '', w: bestOf(best, place.at, 0, place.fork) };
  }
  // (the width a network is best seen at in a place; a page, which shows less of a body's height, may have its own: page 1, a wide one, 2, a phone's, whose picture is a band over the sheet)
  function bestOf(net, at, page, fork) { const N = NETS[net]; if (fork && N.at && N.at[at + '.' + fork] !== undefined) return N.at[at + '.' + fork]; return N.at && N.at[at] !== undefined ? N.at[at] : page && N.page ? N.page[page - 1] : N.best; }
  const clock = k => !!(NETS[k] && NETS[k].clock);
  function at(place, w) {
    const L = sizes(place), on = []; let why = null, most = 0;
    L.forEach((s, i) => {
      const none = s.what[0] === '!', by = j => !none && L[j] && L[j].what[0] === '!', hard = j => clock(s.what) || (L[j] && clock(L[j].what)), up = s.a > 90 ? 1 : hard(i - 1) ? +(w <= s.a) : by(i - 1) ? sm((s.a - w) / SOFT) : sm((s.a + SOFT / 2 - w) / SOFT), down = s.b < -90 ? 1 : hard(i + 1) ? +(w > s.b) : by(i + 1) ? sm((w - s.b) / SOFT) : sm((w - s.b + SOFT / 2) / SOFT), a = up * down; if (a <= 0) return;
      if (none) { if (a > most) { most = a; why = s.what.slice(1); } } else on.push([s.what, a]);
    });
    // (greyed only where nothing of a network is left: "none here" beside the ghost of one would be a riddle)
    const off = why && !on.length ? { why: WHY[why], near: nearest(place, w) } : null;
    return { on, off };
  }
  // the switch pressed: the light falls, the nodes come from the middle out, then the links, the strongest first; 1.4 s. Gone in .5 s, all at once
  const IN = 1.4, OUT = .5, come = t => ({ dim: sm(t / .55), node: sm((t - .12) / .68), link: sm((t - .38) / (IN - .38)) }), go = t => 1 - sm(t / OUT);

  // the two colours of a link: none that an organ, a vessel or a nerve has. STRONG: from this strength on a link of the body's network is bright before anything is chosen
  const WITH = '#1fd67a', AGAINST = '#ff3cc8', STRONG = .3;
  // the arm's: a muscle that bends the elbow, the one that stretches it, a nerve
  const WAYS = ['#ff7d5e', '#6fd67c', '#6ba6ff'], BENDS = '#ff6410', STRETCHES = '#3f8bff', NERVE = '#fff0c8';

  // the one path drawn in the cell's map of proteins: how insulin's message comes from the cell's wall to a gene. [the protein, its word beside it in the picture, a sentence for its card, the name everybody calls it by]. Textbook; every step a link of the map (test-net.mjs)
  const WAY = { source: 'The path: textbook; Skolnik and others, 1993 (PubMed 8491186), and Lavoie and others, 2020 (PubMed 32576977).', who: [
    ['INSR', 'hears insulin', 'It sits in the cell\'s wall. Insulin docks on its outside, and its inside wakes up.', 'the receptor'],
    ['SHC1', 'takes it on', 'It docks on the woken receptor and passes the message on.', 'Shc'],
    ['GRB2', 'the coupling', 'It holds on to one with its middle and to the next with its two ends.', 'Grb2'],
    ['SOS1', 'turns on Ras', 'It turns the next one on.', 'SOS'],
    ['HRAS', 'the switch', 'A switch on the inner side of the cell\'s wall: on or off.', 'Ras'],
    ['RAF1', 'wakes MEK', 'The first of three that wake each other, one after the other.', 'Raf'],
    ['MAP2K1', 'wakes ERK', 'The second of three that wake each other.', 'MEK'],
    ['MAPK1', 'goes inside', 'The third of the three. Woken, it goes into the nucleus.', 'ERK'],
    ['ELK1', 'starts genes', 'It sits on the DNA and starts genes when it is told to.', 'Elk-1'],
  ] };

  // the colours of the machines' balls: one for each room of theirs (models/net_small.json), rooms that go together alike; the card says what they mean (SMALL, below)
  const ROOMS = {
    heart: { disc: '#c3b8ff', rim: '#c3b8ff', spring: '#ffd27a', thin: '#8fbcff', tip: '#8fbcff', thick: '#ff9270', mid: '#7fe0b4' }, gate: { cargo: '#ffcf8c', out: '#8fd3c0', ring: '#8fd3c0', mesh: '#a9c4f5', in: '#eba3cc', home: '#f7ab86' },
    gene: { far: '#8fd0bf', near: '#ffd08a', bridge: '#c9c2f2', start: '#f4a58a', read: '#a4c6f2' }, ending: { nerve: '#ffd27a', felt: '#79dfb6', skin: '#ff9b7a', under: '#ff9b7a', deep: '#ff9b7a' }, synapse: { bubble: '#ffd08a', zone: '#ffd08a', from: '#ffd08a', to: '#8fe0c4', mat: '#a9b8f5' },
    seam: { rivet: '#b7b2ff', rope: '#ffb07c', door: '#6fe3d2' }, skin: { out: '#ffd27a', skin: '#ff9b7a', in: '#93c2ff' }, flu: { skin: '#ff9db0', coat: '#8fd0ff', plan: '#ffd27a' },
  }; ROOMS.arm = ROOMS.heart;
  // who of the machines' proteins has a name at rest, in plain words; the others say their codes when pointed at (sets/net_small.js)
  const PLAIN = {
    arm: { TTN: ['titin', 'the spring'], ACTN2: ['actinin', 'ties the disc'], ACTA1: ['actin', 'the thin thread'], NEB: ['nebulin', 'lies along it'], TNNI2: ['troponin', 'the switch'], MYH2: ['myosin', 'the motor'], MYOM1: ['myomesin', 'ties the middle'] },
    heart: { TTN: ['titin', 'the spring'], ACTN2: ['actinin', 'ties the disc'], ACTC1: ['actin', 'the thin thread'], TNNI3: ['troponin', 'the switch'], MYH7: ['myosin', 'the motor'], MYOM1: ['myomesin', 'ties the middle'] },
    ending: { AGRN: ['agrin', 'calls the muscle'], LRP4: ['LRP4', 'hears the call'], MUSK: ['MuSK', 'passes it inside'], DOK7: ['DOK7', 'keeps MuSK awake'], RAPSN: ['rapsyn', 'packs receptors'], CHRNB1: ['receptors', 'feel the messenger'] },
    gate: { KPNB1: ['importin', 'carries in'], XPO1: ['exportin', 'carries out'], RAN: ['Ran', 'marks the inside'], NUP62: ['the mesh', 'lets few through'], NUP93: ['the ring', 'holds the mesh'], NUP153: ['the basket', 'on the inner side'], RANBP2: ['long threads', 'catch what comes'] },
    gene: { FOXA2: ['FOXA2', 'opens the DNA'], CEBPA: ['C/EBP alpha', 'a liver switch'], DBP: ['DBP', 'a daily rhythm switch'], EP300: ['p300', 'a go-between'], TBP: ['TBP', 'finds the start'], POLR2A: ['RNA polymerase', 'reads the gene'] },
    seam: { DSG2: ['desmoglein', 'grips the next cell'], DSP: ['desmoplakin', 'holds the cable'], DES: ['desmin', 'the cable'], CDH2: ['N-cadherin', 'grips the next cell'], VCL: ['vinculin', 'holds the thread'], ACTC1: ['actin', 'the thread that pulls'], GJA1: ['connexin-43', 'the door'], SCN5A: ['the switch', 'sets off the next cell'] },
    skin: { LAMA2: ['laminin', 'the felt outside'], 'alpha-DAG1': ['dystroglycan outside', 'holds on to the felt'], 'beta-DAG1': ['dystroglycan inside', 'goes through the skin'], DMD: ['dystrophin', 'takes hold inside'], ACTG1: ['actin', 'a thread inside'], SGCB: ['a sarcoglycan', 'one of four'], DES: ['desmin', 'the cable to the rod'], NOS1: ['nNOS', 'makes a messenger'] },
    flu: { HA: ['hook', 'grips the cell'], M1: ['coat', 'under the skin'], NP: ['wrapping', 'winds up the plan'], PB1: ['copier', 'copies the plan'], NA: ['scissors', 'cut it free'], M2: ['channel', 'lets acid in'], NEP: ['ferry', 'takes copies out'], PB2: ['copier\'s hand', 'grabs our messages'] },
    synapse: { SYT1: ['synaptotagmin', 'feels the calcium'], STX1A: ['syntaxin', 'helps bags open'], NRXN1: ['neurexin', 'reaches across'], NLGN1: ['neuroligin', 'grips neurexin'], GRIN1: ['NMDA receptor', 'opens if both fire'], GRIA2: ['AMPA receptor', 'opens first'], DLG4: ['PSD-95', 'holds them all'] },
  };
  // and of everybody in them, for a button, a card's title and the plate of who is chosen: the name people who work with it say, never the code of its gene (that stands in the card's sources). Where a machine has none of its own here, PLAIN's. UniProt's names, shortened
  const NAMED = {
    all: {
      ACTN2: 'alpha-actinin', ACTN3: 'alpha-actinin 3', MYOZ1: 'calsarcin 2', MYOZ2: 'calsarcin 1', LDB3: 'ZASP', TCAP: 'telethonin', MYPN: 'myopalladin', MYOT: 'myotilin', FLNC: 'filamin', VCL: 'vinculin', DES: 'desmin', ANKRD1: 'CARP', TPM1: 'tropomyosin', TPM2: 'tropomyosin 2', TNNT2: 'troponin T', TNNT3: 'troponin T', TNNI2: 'troponin I', TNNI3: 'troponin I', TNNC1: 'troponin C', TNNC2: 'troponin C', TMOD4: 'tropomodulin', CAPZA1: 'CapZ alpha', CAPZB: 'CapZ beta', CAPN3: 'calpain 3', NEB: 'nebulin', ACTA1: 'actin', ACTC1: 'actin', ACTG1: 'gamma-actin',
      MYH2: 'myosin', MYH7: 'myosin', MYL1: 'light chain 1', MYL2: 'light chain 2', MYL11: 'light chain 2', MYBPC2: 'myosin binder', MYBPC3: 'myosin binder', MYOM1: 'myomesin', MYOM2: 'myomesin 2', OBSCN: 'obscurin', TRIM63: 'MuRF1',
      KPNB1: 'importin beta', KPNA1: 'importin alpha 5', KPNA2: 'importin alpha 1', KPNA3: 'importin alpha 4', KPNA4: 'importin alpha 3', KPNA5: 'importin alpha 6', KPNA6: 'importin alpha 7', TNPO1: 'transportin', RANBP1: 'Ran binder 1', RANBP2: 'Ran binder 2', NUP214: 'Nup214', NUP88: 'Nup88', NUP93: 'Nup93', NUP98: 'Nup98', NUP62: 'Nup62', NUP54: 'Nup54', NUP58: 'Nup58', NUP153: 'Nup153', TPR: 'Tpr', XPO1: 'exportin', NXF1: 'message carrier', NUTF2: 'NTF2', RAN: 'Ran', CSE1L: 'CAS', RCC1: 'RCC1',
      HNF1A: 'HNF-1 alpha', CEBPA: 'C/EBP alpha', CEBPB: 'C/EBP beta', DBP: 'DBP', NFYA: 'NF-Y A', NFYB: 'NF-Y B', NFYC: 'NF-Y C', FOXA2: 'FoxA2', EP300: 'p300', CREBBP: 'CBP', MED1: 'mediator', TBP: 'TBP', GTF2B: 'TFIIB', POLR2A: 'RNA polymerase', POLR2B: 'polymerase part 2',
      SNAP25: 'SNAP-25', STX1A: 'syntaxin 1A', STX1B: 'syntaxin 1B', VAMP1: 'synaptobrevin 1', VAMP2: 'synaptobrevin 2', STXBP1: 'Munc18', UNC13A: 'Munc13', RIMS1: 'RIM', BSN: 'bassoon', CACNA1A: 'calcium channel', AGRN: 'agrin', LAMB2: 'laminin beta 2', LAMA5: 'laminin alpha 5', LAMC1: 'laminin gamma 1', LAMB1: 'laminin beta 1', LAMA2: 'laminin alpha 2', ACHE: 'acetylcholinesterase', COLQ: 'collagen Q', HSPG2: 'perlecan', NID1: 'nidogen', CHRNA1: 'receptor alpha', CHRNB1: 'receptor beta', CHRND: 'receptor delta', CHRNE: 'receptor epsilon', LRP4: 'LRP4', MUSK: 'MuSK', DAG1: 'dystroglycan', RAPSN: 'rapsyn', DOK7: 'DOK7', CRKL: 'CrkL', UTRN: 'utrophin', DTNA: 'dystrobrevin', SNTA1: 'alpha-syntrophin', SNTB1: 'beta-syntrophin', SNTB2: 'beta-syntrophin 2', DMD: 'dystrophin', SCN4A: 'sodium channel',
      SYT1: 'synaptotagmin', SYP: 'synaptophysin', RAB3A: 'Rab3A', SYN1: 'synapsin 1', SYN2: 'synapsin 2', NSF: 'NSF', NAPA: 'alpha-SNAP', CPLX1: 'complexin 1', CPLX2: 'complexin 2', CASK: 'CASK', NRXN1: 'neurexin 1', NRXN2: 'neurexin 2', NLGN1: 'neuroligin 1', NLGN3: 'neuroligin 3', GRIN1: 'NMDA receptor 1', GRIN2A: 'NMDA receptor 2A', GRIN2B: 'NMDA receptor 2B', GRIA1: 'AMPA receptor 1', GRIA2: 'AMPA receptor 2', CACNG2: 'stargazin', DLG4: 'PSD-95', DLG3: 'SAP102', DLG2: 'PSD-93', DLGAP1: 'GKAP', SHANK1: 'Shank 1', SHANK2: 'Shank 2', SHANK3: 'Shank 3', HOMER1: 'Homer', SYNGAP1: 'SynGAP', CAMK2A: 'CaM kinase alpha', CAMK2B: 'CaM kinase beta', GRIP1: 'GRIP', PICK1: 'PICK', CDK5: 'Cdk5', CDK5R1: 'p35',
      DSG2: 'desmoglein', DSC2: 'desmocollin', PKP2: 'plakophilin', DSP: 'desmoplakin', JUP: 'plakoglobin', CDH2: 'N-cadherin', CTNNB1: 'beta-catenin', CTNNA1: 'alpha-catenin', CTNNA3: 'alpha-T-catenin', CTNND1: 'p120-catenin', GJA1: 'connexin-43', TJP1: 'ZO-1', SCN5A: 'the switch', SCN1B: 'the switch\'s partner', ANK3: 'ankyrin',
      'alpha-DAG1': 'dystroglycan outside', 'beta-DAG1': 'dystroglycan inside', SGCA: 'alpha-sarcoglycan', SGCB: 'beta-sarcoglycan', SGCG: 'gamma-sarcoglycan', SGCD: 'delta-sarcoglycan', SSPN: 'sarcospan', NOS1: 'nNOS', PLEC: 'plectin',
    },
    // (the virus's by what each does: its own words, as at rest)
    flu: { HA: 'hook', NA: 'scissors', M2: 'channel', M1: 'coat', NEP: 'ferry', NP: 'wrapping', PB1: 'copier', PB2: 'copier\'s hand', PA: 'copier\'s blade' },
  };
  const nameOf = (k, c) => (NAMED[k] && NAMED[k][c]) || NAMED.all[c] || (PLAIN[k] && PLAIN[k][c] && PLAIN[k][c][0]) || c;
  // what each does, as one sentence with its plain name in it. The data say "vinculin, fastens the thin threads", "holds the threads outside", "importin alpha, holds the cargo" (models/net_small.json)
  const cap = s => (/^[a-z][a-z]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s), first = s => s.toLowerCase().replace(/^the /, '').split(' ')[0].replace(/^(alpha|beta|gamma|delta)-/, '');
  function saidOf(k, c, all) {
    const e = all.search(/\.\s+[A-Z]/), t0 = (e < 0 ? all : all.slice(0, e)).replace(/\.$/, ''), t = /^[A-Z]([a-z]| )/.test(t0) ? t0.charAt(0).toLowerCase() + t0.slice(1) : t0, rest = e < 0 ? '' : ' ' + all.slice(e + 1).trim();      // (after the first full stop: where it stands)
    const n = nameOf(k, c), m = /^([^,:]+)([,:])\s+([\s\S]+)$/.exec(t), own = m && !/^(the|a|an|one|another|part|what|makes|ties|holds|caps|hears|takes|lets|brings|marks|goes|is)\b/i.test(m[1]) ? m : null, r = own ? own[3] : t, is = /^(the|a|an|one|another|what|part|wound)\b/i.test(r), plain = /^(the |message carrier|sodium channel|calcium channel)/.test(n);
    return `${own && own[2] === ':' ? cap(own[1]) + ':' : /^the scissors/.test(r) ? 'These are' : is ? (plain || k === 'flu' || r.toLowerCase().includes(first(n)) ? 'This is' : cap(n) + ' is') : plain ? 'It' : cap(n)} ${r}.${rest}`;
  }
  // (whose links are bright too, though it says no name at rest: the seam's chains, from what grips to what pulls)
  const KIN = { seam: ['PKP2', 'DSC2', 'CTNNB1', 'ANK3', 'SCN1B'] };
  // the message one can follow through a machine, one after the other (each step but the ones `over` names a link of its map: test-net.mjs); also: who else is bright with them
  const PATH = { ending: { who: ['AGRN', 'LRP4', 'MUSK', 'DOK7', 'RAPSN', 'CHRNB1'], over: [4], also: ['CHRNA1', 'CHRND', 'CHRNE'] }, skin: { who: ['LAMA2', 'alpha-DAG1', 'beta-DAG1', 'DMD', 'ACTG1'], over: [], also: [] }, flu: { who: ['HA', 'M1', 'NP', 'PB1'], over: [], also: [] } };

  // the brain's regions, in plain words: [its name in the picture, by what it does where that is textbook, else by where it lies; a sentence for its card]; {side}: of the body, which is the other one than the half's. A left half's own (L) or a
  // right one's (R) where they differ. first: those that have a name while none is chosen
  const REGION = {
    precentral: ['Moves the {side} hand', 'Each half of the brain moves the other side of the body.'], postcentral: ['Feels the {side} hand', 'Touch from the skin arrives here, from the other side of the body.'], paracentral: ['Moves and feels the leg', 'Here the folds turn down between the two halves.'],
    superiorfrontal: ['Prepares movements', 'Its rear part gets a movement ready before it begins.'], caudalmiddlefrontal: ['Steers the eyes', 'From here the eyes are sent to what you want to look at.'], rostralmiddlefrontal: ['Plans', 'It keeps in mind what you are about to do.'],
    parsopercularis: { L: ['Speaks', 'Broca\'s area, in most people on this side. Where it is hurt, words come only with effort.'], R: ['Side of the forehead', 'Its twin on the left is needed for speaking.'] }, parstriangularis: { L: ['Speaks, front part', 'The front of Broca\'s area.'], R: ['Forehead, further front', 'Its twin on the left helps with speaking.'] },
    parsorbitalis: ['Forehead, lower edge', 'It lies just above the outer corner of the eye.'], lateralorbitofrontal: ['Weighs what is worth it', 'It lies on the roof of the eye socket and compares what you could have.'], medialorbitofrontal: ['Between the eyes', 'It lies on the inner side, just above the nose.'], frontalpole: ['Tip of the forehead', 'The foremost end of the brain.'],
    rostralanteriorcingulate: ['Front of the belt', 'A belt of folds runs round the bridge between the two halves.'], caudalanteriorcingulate: ['Notices mistakes', 'It lies on the belt of folds round the bridge between the two halves.'], posteriorcingulate: ['Middle of the belt', 'A belt of folds runs round the bridge between the two halves.'], isthmuscingulate: ['Back of the belt', 'From here the belt goes on towards the places of memory.'],
    precuneus: ['Inner side, at the top', 'It lies between the two halves, above the places that see.'], superiorparietal: ['Guides the reach', 'It knows where the hand is and where the cup stands.'], inferiorparietal: ['Brings senses together', 'What you see, hear and feel comes together here.'], supramarginal: ['Above the ear', 'What you feel and what you hear meet here.'],
    pericalcarine: ['Sees', 'The first of the folds to get what the eyes send, from the other half of the view.'], cuneus: ['Sees what is below', 'It gets the lower half of what you see.'], lingual: ['Sees what is above', 'It gets the upper half of what you see.'], lateraloccipital: ['Sees shapes', 'Here lines and patches become the shape of a thing.'],
    fusiform: ['Knows faces', 'Part of it answers to faces more than to anything else.'], parahippocampal: ['Knows places', 'Part of it answers to rooms and streets more than to things.'], entorhinal: ['Finds the way, remembers', 'The gate to memory. Cells in here keep a map of where you are.'], temporalpole: ['Tip of the temple', 'The foremost end of the lobe behind the temple.'],
    inferiortemporal: ['Knows things', 'It knows a cup for a cup, from whichever side you look.'], middletemporal: ['Side of the temple', 'It runs from the temple back past the ear.'], bankssts: ['Groove of the temple', 'It lies in the long groove above and behind the ear.'], superiortemporal: { L: ['Understands speech', 'Its rear part is Wernicke\'s area. Where it is hurt, words lose their meaning.'], R: ['Follows sounds', 'It goes on with what has just been heard.'] },
    transversetemporal: ['Hears', 'The first of the folds to get what the ears send.'], insula: ['Tastes, feels within', 'It lies hidden in the deep groove at the side. Taste arrives here, and news from inside the body.'],
    stem: ['To the body', 'From here on the fibres run down the back, on their way to the muscles.'], cerebellum: ['Keeps the balance', 'The little brain at the back smooths every movement. Its bundle crosses over to the other half.'],
  };
  const REGIONS = { first: [['precentral', -1], ['postcentral', -1], ['parsopercularis', -1], ['pericalcarine', -1], ['transversetemporal', -1], ['superiortemporal', -1], ['rostralmiddlefrontal', -1], ['entorhinal', -1], ['cerebellum', -1]], say(k, side) { const r = REGION[k], e = Array.isArray(r) ? r : r[side < 0 ? 'L' : 'R']; return e.map(s => s.replace('{side}', side < 0 ? 'right' : 'left')); }, half: side => (side ? `on the ${side < 0 ? 'left' : 'right'} half` : ''),
    source: 'What a region does: Kandel and others, Principles of Neural Science, 6th edition, 2021. Bundles: Griffa and others, 2019 (CC BY 4.0); Yeh, 2022 (CC BY-SA 4.0).' };

  // ---- the words
  const nf = x => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), many = (n, one, more) => `${nf(n)} ${n === 1 ? one : more}`;
  // (each: { title, lines (what one sees, said standing: three short sentences at most), keys (what its two kinds of line mean, drawn beside the words: [[colour, dashed, words]]), count (one line), is (what is measured, what drawn: one line), source }; all the rest stands behind Sources)
  const PROT = 'Links: Menche et al., Science 347, 1257601 (2015).', HPA = 'Addresses: Human Protein Atlas, proteinatlas.org (CC BY 4.0), seen in cells grown in the lab.', PET = 'Geist and others, Med 2025, CC BY 4.0. The arcs are drawn by us.', GREEN = '#3ce493', PINK = '#ff62d6';
  const SCANS = f => `${nf(f.scans)} scans of ${nf(f.people)} people, lying at rest after hours without food: ${nf(f.healthy)} scans of healthy volunteers, ${nf(f.cancer)} of people with cancer. A link is drawn where two organs go together from person to person more than chance would have it (p < ${f.p}), the other organs allowed for. It does not say that one makes the other change.\nWomen and men are in one network (${nf(f.male)} in 100 were men's), so both figures show the same. Of a pair one ball stands for both; the buttock muscle is the large one we sit on.`;
  const CARD = {
    routes: f => ({ title: 'The airline routes', lines: ['This is how a flu travels. Press an airport, and its flights light up.'], count: `${nf(f.airports)} airports, ${nf(f.routes)} routes`, is: f.shown < f.routes ? `As they were in 2014. The ${nf(f.shown)} busiest are drawn.` : 'As they were in 2014.', source: 'OpenFlights, 2014, ODbL.' }),
    vienna: f => ({ title: 'Vienna\'s own routes', lines: ['One flight away: whoever coughs there today may sit here tonight.'], count: `${nf(f.direct)} airports, one flight away`, is: 'Real routes, as of 2014; the arcs are drawn.', source: 'OpenFlights, 2014, ODbL.' }),
    city: f => ({ title: 'Underground and trams', lines: [`Every dot is a stop, every white bar a train, sixty times as fast as in life. From ${nf(f.one)} of the ${nf(f.stations)} stations you reach our hall with one change at most.`], dots: f.tints.map(([n, c]) => [c, n]), count: `${nf(f.under)} underground lines, ${nf(f.trams)} trams`, is: 'Real courses. Press a stop for its way to us.', source: `Left out: buses, the S-Bahn and the Badner Bahn. The trains are as many as the timetable has on a weekday evening.\nWiener Linien, timetable of December ${f.year}, CC BY 4.0. Data source: City of Vienna, data.wien.gv.at.` }),
    body: f => ({ title: 'The body\'s network', lines: ['A line joins two organs whose use of sugar goes together from person to person.', 'It is a pattern found by comparing many people, not a wire.', `Whoever uses more in the ${f.most[0]} tends to use more in the ${f.most[1]} too.`],
      keys: [[GREEN, false, 'more in one, more in the other'], [PINK, true, 'more in one, less in the other']], count: `${nf(f.organs)} organs, ${nf(f.links)} links, ${nf(f.scans)} scans`, is: `Bright: the ${nf(f.bold)} strongest. Point at an organ for its own.`, source: `${SCANS(f)}\n${PET}` }),
    organ: (f, o) => ({ title: `${f.name(o.organ)}: ${many(f.of(o.organ).length, 'link', 'links')}`, lines: [`People who use more sugar in the ${f.low(o.organ)} tend to use more, or less, of it in these organs.`], keys: f.say(o.organ).map(([up, t]) => [up ? GREEN : PINK, !up, t]), count: '', is: `${nf(f.of(o.organ).length)} of the body's ${nf(f.links)} links.`, source: PET }),
    regions: f => ({ title: 'The brain\'s bundles', lines: ['Water drifts along the brain\'s fibres, and a scanner can follow it. Each cord stands for many thousands of fibres. Which way their messages run, it cannot tell. Press a ball for its own cords.'], keys: [[WAYS[0], false, 'from side to side'], [WAYS[1], false, 'from front to back'], [WAYS[2], false, 'up and down']],
      count: `${nf(f.regions)} regions, ${nf(f.bundles)} bundles`, is: `Averages of ${nf(f.people)} and of ${nf(f.atlas)} people: not her brain, not his.`, source: `The rule: of the pairs of regions found joined in at least ${nf(f.found)} of the ${nf(f.people)} people (${nf(f.pairs)}), those whose course the atlas of bundles knows (${nf(f.known)}); of these the hundred strongest, each region's own two strongest, and the ways of speech: ${nf(f.links)}. The atlas leaves out the short loops between next-door folds; ${nf(f.own)} of them, for seeing, hearing and speech, are drawn by us. Not counted: ${nf(f.balls)} balls and ${nf(f.ways)} ways that are the atlas's alone, down to the body and up from the little brain; and the red arch in the middle, the bridge between the two halves.\nWho is joined to whom: Griffa, Alemán-Gómez and Hagmann, 2019, CC BY 4.0. How the bundles run: Yeh, 2022, the average of ${nf(f.atlas)} people, CC BY-SA 4.0. The ways of speech: Catani and others, 2005. Regions: Desikan and others, 2006.` }),
    cells: f => ({ title: 'Neighbours in the liver', lines: ['Real cells from a healthy liver, another person\'s. A line joins near neighbours. The slice is held up on its glass before our drawn liver.'],
      count: `${nf(f.cells)} cells, ${nf(f.links)} lines`, is: 'The cells are measured; the lines are worked out from them.', source: `The slice is ${nf(f.side)} thousandths of a millimetre wide; no line is longer than ${nf(f.reach)}.\nHistoPLUS, CC BY 4.0.` }),
    limb: f => ({ title: 'What moves the elbow', lines: ['A muscle can only pull. So it takes two sides: some bend the elbow, and the one behind stretches it again.', 'Yet one nerve serves both sides: the radial nerve drives the triceps, and also a muscle that bends.'], keys: [[BENDS, false, 'a nerve drives a muscle that bends'], [STRETCHES, false, 'a nerve drives the one that stretches'], [PINK, true, 'two that pull against each other']], count: `${nf(f.muscles)} muscles, ${nf(f.nerves)} nerves`, is: 'Textbook anatomy; the lines are drawn by us.', source: 'Anatomy, Shoulder and Upper Limb: reviews in StatPearls. Not shown: the small muscles at the elbow, and the small branch of the radial nerve that the brachialis often gets as well.' }),
    // (near: come in to one fibre, one looks at the ends of its branches: a card of their own)
    unit: (f, o) => (o.near ? { title: 'Where each branch ends', lines: ['Each branch of the one nerve cell ends on the side of one fibre, on a small flat plate. One plate is all a fibre gets, about half way along it.'], count: '', is: 'Which fibres, and the branches, are drawn by us.', source: 'One plate to a fibre, near its middle: textbook. Which fibres they are is ours, and so are the branches, lit and thicker than life.' } : { title: 'One nerve cell, many fibres', lines: ['Each dot is one fibre that this one nerve cell drives. When the cell fires, they all pull together, scattered among thousands that obey other cells.', 'The cell itself sits in the spinal cord; its long branch arrives here and divides.'], count: `A couple of hundred fibres, ${nf(f.here)} of them in this bundle`, is: `Estimates differ, and some are higher; ${nf(f.fibres)} are drawn.`, source: 'How many: Gath and Stålberg, 1981, for the biceps. Which fibres they are is ours, and so are the branches, lifted out of the muscle to be seen: in the body each ends on the side of its fibre, deep inside.' }),
    beat: (f, o) => ({ title: o.chosen ? 'A beat begins here' : 'How a beat spreads', lines: ['One cell switches on, and wakes the cells it is joined to. So the beat runs on from cell to cell: fast along them, slowly across. Then they all pull.'], dots: [['#86b9d6', 'at rest'], ['#ff9a3c', 'switched on']],
      count: `Shown ${nf(f.slow)} times slower than life`, is: 'Drawn by us, the speed measured. In life a pacemaker of its own starts the beat, and a cell touches about nine others.', source: `${nf(f.cells)} cells, ${nf(f.joints)} joints, drawn by us after microscope pictures: here a cell is joined to ${nf(f.mean)} others.\nIn life it is joined to about nine (dogs: Hoyt and others 1989, PubMed 2645060). The beat runs through this very net: ${f.speed} metres a second along the cells, as measured (dogs: Yan and others 2021, PubMed 34048725). Across them it is about ${nf(f.slant)} times slower on this net; measured in calves, about three times (Clerc 1976, PubMed 1255523). In life a cell stays on for about a third of a second: far longer than the beat takes to cross this view.` }),
    touch: f => ({ title: 'Where others touch it', lines: ['Each dot is a place where another cell touches this one. The light runs the way each touch is felt: along its branches, in to its body.'], count: `${nf(f.all)} places counted, ${nf(f.shown)} drawn`, is: 'Found by a program, in the pictures of one thin slice of brain.',
      source: 'Not known: which cells they come from. A real cell of another person\'s temporal lobe, from an operation; the cells round it are grown by us.\nH01, Shapson-Coe and others, Science 2024, CC BY 4.0.' }),
    map: (f, o) => ({ title: o.flu ? 'What the flu holds on to' : 'The proteins of a cell', lines: o.flu ? [`Bright: ${nf(f.held)} proteins caught together with the flu's own proteins.`] : ['Each speck is a protein at its main address. The bright line is one message out of thousands: insulin knocks at the cell\'s wall, and nine proteins hand the news on until it starts genes.'],
      count: `${nf(f.placed)} proteins, ${nf(f.links)} links`, is: 'The same general map is shown for every kind of cell.', source: `${o.flu ? '' : `Bright: the ${nf(f.way)} of that message; fainter, ${nf(f.others)} others that they hold on to. Press a speck for its own.\n`}${PROT} ${HPA}${o.flu ? ' Flu: IntAct.' : ` ${WAY.source}`}` }),
  };
  // (the third: what the colours of its balls mean: [a room, its words])
  const SMALL = {
    gate: ['The gate of the nucleus', ['Cargo carriers, and the gate they pass through.'], [['cargo', 'carriers'], ['out', 'ring and outer threads'], ['mesh', 'the mesh'], ['in', 'the basket'], ['home', 'on the DNA']]],
    gene: ['Where the albumin gene starts', ['What holds the start of the gene, and what reads it.'], [['far', 'opens the DNA'], ['near', 'switches'], ['bridge', 'bridges'], ['start', 'the start'], ['read', 'the reader']]],
    synapse: ['Who meets whom at the gap', ['Above the gap what sends, under it what listens.'], [['zone', 'sends'], ['to', 'listens'], ['mat', 'holds the listeners']]],
    ending: ['The proteins where nerve meets muscle', ['The nerve above lets its messenger out; the muscle below feels it. The bright path keeps them face to face: agrin crosses the gap, LRP4 and MuSK hear it, and rapsyn packs the receptors there.'], [['nerve', 'lets the messenger out'], ['felt', 'in the gap'], ['skin', 'feels it']], [['#f0835f', false, 'they hold on to each other'], ['#f0835f', true, 'joined by way of others not shown']], 'Found to bind in the lab; our choice of proteins, the gap drawn wide.'],
    seam: ['What holds two heart cells together', ['Rivets hold the two skins together, and ropes carry the pull from cell to cell. The beat takes the doors: small charged particles slip through, and the switches beside them set off the next cell.'], [['rivet', 'hold on'], ['rope', 'pass on the pull'], ['door', 'pass on the beat']], [['#d9c9e8', false, 'known to hold on to each other']], 'Found to bind in the lab. Our choice of proteins, each drawn once.'],
    flu: ['The flu virus\'s own proteins', ['Hooks and scissors outside, a coat under the skin, and in it the plan, wound up. The rest it takes from us.'], [['skin', 'in its skin'], ['coat', 'the coat'], ['plan', 'its plan and copiers']], [['#ffd27a', false, 'they hold on to each other']], 'Found to bind in the lab. Our choice of proteins, each drawn once.',
      ['Who holds whom in the virus', ['From the hook to the copier, each holds on to the next: the hook to the coat, the coat to the wound-up plan, the plan to its copier. Press one, and see how many of our own proteins were caught on it.']]],      // (the sixth: what it says further in, at the next stop: no two places have one title)
    skin: ['What holds the skin on', ['Outside is a felt, and laminin is part of it. Dystroglycan reaches through the skin, dystrophin takes hold of it from within, and at its far end holds a thread of actin. So the skin keeps to the muscle while it pulls.'], [['out', 'outside'], ['skin', 'in the skin'], ['in', 'inside']], [['#f0a45f', false, 'they hold on to each other']], 'Found to bind in the lab. Our choice of proteins, each drawn once.'],
    arm: ['What holds the threads', ['Half of one engine: from the disc that the thin threads hang on to the middle line that ties the thick ones. When the motors pull, the disc comes nearer.'], [['disc', 'the disc'], ['spring', 'the spring'], ['thin', 'thin threads'], ['thick', 'thick threads'], ['mid', 'the middle line']], null, 'Found to bind in lab experiments. The choice of proteins is ours.'],
    heart: ['The parts of one pulling piece', ['From the disc on the left to the middle line, where the thick threads are tied. The spring, titin, reaches the whole way.'], [['disc', 'the disc'], ['spring', 'the spring'], ['thin', 'thin threads'], ['thick', 'thick threads'], ['mid', 'the middle line']], null, 'Found to bind in lab experiments. The choice of proteins is ours.'] };
  // (their links are not from the one map, but each from its own source: src/models/net_small.json)
  const READ = { ending: 1, arm: 1, seam: 1, skin: 1, flu: 1 };
  for (const k in SMALL) CARD[k] = (f, o = {}) => ({ title: (o.deep && SMALL[k][5] || SMALL[k])[0], lines: [...(o.deep && SMALL[k][5] || SMALL[k])[1], ...(f[k].ours && !o.deep ? [`In the lab, ${nf(f[k].ours)} of our own proteins were caught on these.`] : []), ...(SMALL[k][3] ? [] : ['A line joins two proteins that are known to meet.'])], keys: SMALL[k][3], dots: SMALL[k][2].map(([r, t]) => [ROOMS[k][r], t]), count: `${nf(f[k].nodes)} proteins, ${nf(f[k].links)} links in this map`, is: SMALL[k][4] || 'The links are measured; each stands where it works, set by us.', source: READ[k] ? `Not every link known is here. Each place from the literature, set on our model by us.\nLinks: UniProt (CC BY 4.0), Complex Portal (CC0) and single papers: press a protein for its own.${k === 'ending' ? ' The path: Tintignac and others, 2015 (PubMed 26109340).' : ''}${f[k].ours ? ' Which of ours: IntAct (CC BY 4.0).' : ''}` : `${PROT}${k === 'heart' ? ' What that map lacks: UniProt (CC BY 4.0), press a protein for its own.' : ''} Each place from the literature, set on our model by us.` });
  const card = (net, facts, o = {}) => CARD[net](facts, o);

  // ---- the beat through the net of the heart's cells (sets/net_beat.js)
  // speed: metres a second along the cells, measured in the outer wall of healthy dogs' hearts (Yan and others, 2021, PubMed 34048725); slow: so many times slower it is shown; every: seconds from one to the next; pull: when the muscle begins to draw together and to let
  // go; rest: when the cells the beat has reached begin to go dark, all together, and are dark
  const BEAT = { speed: .65, slow: 1500, every: 8.6, pull: [4.9, 5.7], rest: [5.9, 7.4] };
  // D: cell (x y z of each), pair (the two cells of each joint: the one that ends there, the one that begins), way (nine numbers a joint; its own place are the middle three). From the middle of the
  // cell `from` along the cells and over the joints: how far it is to the middle of each cell and to each joint, the shortest way, in the measure the places are in. Only the way along a cell counts: a cell's
  // whole width is awake at once, and to run sideways a beat must zigzag from joint to joint. That alone makes it slow across (Clerc, 1976, PubMed 1255523)
  function wave(D, from) { const it = wave.bits(D, from); let r; do r = it.next(); while (!r.done); return r.value; }
  // (the same a piece at a time, for the making between two frames)
  wave.bits = function* (D, from) {
    const n = D.cell.length / 3, m = D.pair.length / 2, cell = new Float32Array(n).fill(1e9), joint = new Float64Array(m).fill(1e9), of = Array.from({ length: n }, () => []), X = i => D.cell[3 * i], jx = j => D.way[9 * j + 3], jy = j => D.way[9 * j + 4]; for (let j = 0; j < m; j++) { of[D.pair[2 * j]].push([j]); of[D.pair[2 * j + 1]].push([j]); } yield; let done = 0;
    // (the nearest first, by a heap of [way, joint])
    const H = [], put = (d, j) => { let i = H.push([d, j]) - 1; for (; i;) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, take = () => { const top = H[0], e = H.pop(); if (H.length) { H[0] = e; for (let i = 0; ;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[i][0] <= H[k][0]) break; [H[k], H[i]] = [H[i], H[k]]; i = k; } } return top; };
    const go = (d, j) => { if (d < joint[j]) { joint[j] = d; put(d, j); } }; cell[from] = 0; for (const [j] of of[from]) go(Math.abs(jx(j) - X(from)), j);
    while (H.length) { if (++done % 250 === 0) yield; const [d, j] = take(); if (d > joint[j]) continue; for (const s of [0, 1]) { const c = D.pair[2 * j + 1 - s]; cell[c] = Math.min(cell[c], d + Math.abs(jx(j) - X(c))); for (const [i] of of[c]) if (i !== j) go(d + Math.abs(jx(i) - jx(j)), i); } }
    return { cell, joint };
  };
  // how many times longer it takes to a place across the cells than to one as far off along them, on this net: the middle of all that lie farther off than 150
  function slant(D, from, W) { const L = [[], []], n = D.cell.length / 3, mid = l => l.sort((a, b) => a - b)[l.length >> 1]; for (let i = 0; i < n; i++) { const x = Math.abs(D.cell[3 * i] - D.cell[3 * from]), y = Math.abs(D.cell[3 * i + 1] - D.cell[3 * from + 1]), r = Math.hypot(x, y); if (r < 150) continue; if (y < .12 * x) L[0].push(W.cell[i] / r); if (x < .3 * y) L[1].push(W.cell[i] / r); } return mid(L[1]) / mid(L[0]); }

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
  function* balls(P, n, step) {   // (a step at a time: once for ten thousand of them)
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < 3 * n; i++) { const c = i % 3, v = P[i]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
    const N = lo.map((v, c) => Math.max(1, Math.ceil((hi[c] - v) / step + 1e-6))), id = i => Math.min(N[0] - 1, (P[3 * i] - lo[0]) / step | 0) + N[0] * (Math.min(N[1] - 1, (P[3 * i + 1] - lo[1]) / step | 0) + N[1] * Math.min(N[2] - 1, (P[3 * i + 2] - lo[2]) / step | 0));
    const m = N[0] * N[1] * N[2], many = new Uint32Array(m + 1); for (let i = 0; i < n; i++) many[id(i) + 1]++; for (let k = 0; k < m; k++) many[k + 1] += many[k]; yield true;
    const go = many.slice(), list = new Uint32Array(n); for (let i = 0; i < n; i++) list[go[id(i)]++] = i; yield true;
    const at = [], off = []; for (let k = 0; k < m; k++) { if (k % 512 === 511) yield true; const p = many[k], q = many[k + 1]; if (p === q) continue; let x = 0, y = 0, z = 0, r = 0; for (let j = p; j < q; j++) { const i = 3 * list[j]; x += P[i]; y += P[i + 1]; z += P[i + 2]; } x /= q - p; y /= q - p; z /= q - p; for (let j = p; j < q; j++) { const i = 3 * list[j]; r = Math.max(r, Math.hypot(P[i] - x, P[i + 1] - y, P[i + 2] - z)); } at.push(x, y, z, r); off.push(p, q); }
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
  return { BEAT, wave, slant, SIZES, SOFT, bestOf, WITH, AGAINST, STRONG, BENDS, STRETCHES, NERVE, WAY, PLAIN, KIN, PATH, ROOMS, WAYS, REGIONS, NETS, WHY, IN, OUT, sizes, at, nearest, come, go, card, graph, partners, balls, pick, nf, named: nameOf, told: saidOf, MEASURED };
})();
if (typeof module !== 'undefined') module.exports = { NETMAP };
