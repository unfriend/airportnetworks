//#use head
// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands on
// the matching sentence. The story is narrated by a synthetic voice
// (packages/spatial/audio/narration.mp3, Kokoro's af_heart): node
// tools/voice/narrate.mjs spatial writes this table and NARRATION_ENDS from the
// recording it makes (each stretch lasts the longer of 1.1 times its story time
// and its line's audio plus a pause); run it again after the text changes (see
// tools/voice/README.md).
const NARRATION_SYNC = [
  [0, 0], [1.32, 1.2], [6.31, 3.6], [20.98, 11.3],    // Intro
  [21.75, 12], [22.72, 12.88], [24.89, 12.9], [25.19, 13.18], [26.86, 13.2], [27.28, 13.58],
  [34.23, 13.6], [38.63, 17.6], [41.09, 19.6], [47.69, 25.6], [50.14, 27.6], [56.08, 33],
  [59.19, 35.3],                                      // Compartments
  [59.96, 36], [61.26, 37.18], [63.58, 37.2], [72.53, 43], [83.44, 49],  // Addresses
  [91.14, 56], [92.44, 57.18], [94.68, 57.2], [103.61, 63], [106.91, 66], [122.19, 73],
  [129.4, 79.3],                                      // Meeting
  [130.17, 80], [131.47, 81.18], [134.14, 81.2], [145.05, 87], [153.34, 93],  // Many places
  [165.44, 104], [166.73, 105.18], [168.78, 105.2], [188.36, 123], [204.83, 131.3],  // Signals
  [205.6, 132], [206.9, 133.18], [209.22, 133.2], [218.09, 139], [224.69, 145], [236.62, 151],  // Moving
  [244.32, 158], [245.62, 159.18], [247.73, 159.2], [259.58, 165], [262.88, 168], [272.75, 173],  // Proximity
  [280.45, 180], [281.75, 181.18], [283.9, 181.2], [289.69, 184], [303.64, 192],  // Wrong place
  [319.04, 206], [320.36, 207.2], [322.43, 207.4], [323.09, 208], [328.58, 208.6], [341.12, 220],  // Recap
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { title: 20.75, rooms: 58.95, address: 90.05, local: 129.15, multi: 163.75, signal: 204.6, move: 239.95, prox: 277.1, disease: 316.1, outro: 336.85 };
//#use storyT narrT T_END
const CH = [
  { key: 'title', name: 'Intro', a: 0, b: 12 },
  { key: 'rooms', name: 'Compartments', a: 12, b: 36 },
  { key: 'address', name: 'Addresses', a: 36, b: 56 },
  { key: 'local', name: 'Meeting', a: 56, b: 80 },
  { key: 'multi', name: 'Many places', a: 80, b: 104 },
  { key: 'signal', name: 'Signals', a: 104, b: 132 },
  { key: 'move', name: 'Moving', a: 132, b: 158 },
  { key: 'prox', name: 'Proximity', a: 158, b: 180 },
  { key: 'disease', name: 'Wrong place', a: 180, b: 206 },
  { key: 'outro', name: 'Recap', a: 206, b: 220 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the set's (DEF): none; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// (the story's own lists beside the engine's: the growth signal's hand-overs and the travelling proteins)
Object.assign(ST, { hopEnds: [], travel: [] });
// no view is nudged clear of the side panel (FIT), none stands further back on a phone held upright (NARROW)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf

function buildStory() {
  const { P, NC, E, sym, cProt, pPlaces } = NET;
  const rest = new Array(8).fill(0);
  const ps = placeStats();
  const multi = [];
  for (let p = 0; p < P; p++) if (pPlaces[p].length > 1) multi.push(p);
  // if every protein had only its usual place, how many connected pairs would be cut?
  const full = proteinReach(c => present(c, rest));
  const one = proteinReach(c => present(c, rest) && NET.pCopies[cProt[c]][0] === c);
  let both = 0, lost = 0;
  for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) if (full.reach(a, b)) { both++; if (!one.reach(a, b)) lost++; }
  const lostPct = Math.round(100 * lost / Math.max(1, both));
  ST.stats = { ps, multi, lostPct };
  // the growth signal, from EGF outside to SRF in the nucleus
  const path = ['EGF', 'EGFR@pm', 'GRB2', 'SOS1', 'KRAS', 'RAF1', 'MAP2K1', 'MAPK1@cyto', 'MAPK1@nuc', 'ELK1', 'SRF'].map(CP);
  ST.path = path;
  const L = path.length - 1;
  // NF-kB: partners before and after the move
  const partnersOf = (p, scenState) => {
    const out = new Set();
    for (const c of NET.pCopies[p]) {
      if (!present(c, scenState)) continue;
      for (let k = NET.adjS[c]; k < NET.adjS[c + 1]; k++) if (NET.adjT[k] === 0 && present(NET.adj[k], scenState)) out.add(cProt[NET.adj[k]]);
    }
    return out;
  };
  const delta = (p, mk) => {
    const on = rest.slice(); on[mk] = 1;
    const a = partnersOf(p, rest), b = partnersOf(p, on);
    return { lost: [...a].filter(x => !b.has(x)), gained: [...b].filter(x => !a.has(x)) };
  };
  ST.delta = delta;
  const nf = delta(A('RELA'), MV.nfkb), tdp = delta(A('TARDBP'), MV.als);
  const names = l => l.map(p => NET.name[p]).join(' and ').replace(/ and (?=.* and )/g, ', ');
  // proximity labelling around a lysosome protein
  const bait = CP('LAMTOR1'), BR = 0.09;
  const tagged = [];
  for (let c = 0; c < NC; c++) if (c !== bait && present(c, rest) && v3.len(v3.sub(cpos(c), cpos(bait))) < BR) tagged.push(c);
  const bp = NET.partners[cProt[bait]];
  const direct = tagged.filter(c => bp.has(cProt[c])).length;
  ST.prox = { bait, r: BR, tagged };

  // ------------------------------------------------------------ panel copy
  const pct = x => Math.round(x * 100);
  const legend = ORGS.map((n, k) => `<li data-at="${k ? 1.6 + 2 * (k - 1) : 0.9}"><span class="sw" style="background:${placeCss([1, 4, 5, 7, 8, 9, 10, 11, 12, 3][k])}"></span>${n}</li>`).join('');
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--teal)"/><circle cx="352" cy="36" r="4.5" fill="var(--teal)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Spatial interactome</h1>
      <p class="lede" data-at="2.4">where proteins meet inside a human cell</p>
      <p data-at="3.6">Here are ${fmt(P)} proteins in the compartments of a model cell, and the ${fmt(E)} interactions between them. First come eight ideas about how location shapes the protein network, then the cell is yours to explore.</p>`,
    rooms: `<h2 data-at="0.6">A cell has rooms</h2>
      <p data-at="1.2">Membranes divide a human cell into compartments, each with its own chemistry and its own set of proteins.</p>
      <ul class="legend">${legend}</ul>
      <p class="note" data-at="21">The cytoplasm fills the space between them.</p>`,
    address: `<h2 data-at="0.6">Every protein has an address</h2>
      <p data-at="1.2">Each dot is a protein, coloured by the compartment it works in. This model holds ${fmt(P)} well-studied human proteins.</p>
      <p data-at="7">The address is written into the protein itself: short signals in its sequence send it into the nucleus, into the endoplasmic reticulum or into mitochondria.</p>
      <p class="note" data-at="13">The Human Protein Atlas has located more than 12,000 human proteins by staining them in cells.</p>`,
    local: `<h2 data-at="0.6">Proteins bind where they meet</h2>
      <p data-at="1.2">Two proteins can only bind if they are in the same place at the same time. These are the ${fmt(E)} interactions in this cell.</p>
      <div class="big cyan" data-at="7">${pct(ps.same)}%<small>in one compartment</small></div>
      <p data-at="10">The rest reach across a boundary: EGF outside the cell binds its receptor in the membrane, and the receptor binds GRB2 just inside. Of random pairs of proteins, only ${pct(ps.rnd)} per cent share a compartment.</p>
      <p class="note" data-at="17">Spatial maps help weed out interactions measured in a test tube between proteins that never meet in a living cell.</p>`,
    multi: `<h2 data-at="0.6">One protein, several places</h2>
      <p data-at="1.2">About half of human proteins are found in more than one place. Dotted lines join the copies of the ${multi.length} proteins here that live or work in two or three.</p>
      <p data-at="7">Beta-catenin glues cells together at the membrane, is destroyed in the cytoplasm and switches on genes in the nucleus.</p>
      <div class="big amber" data-at="13">${lostPct}%<small>of linked protein pairs</small></div>
      <p data-at="14.5">would lose touch if every protein stayed in its usual place. Proteins with several addresses tie the compartments together.</p>`,
    signal: `<h2 data-at="0.6">Signals cross the cell</h2>
      <p data-at="1.2">A growth signal outside the cell reaches the genes in the nucleus by passing from protein to protein.</p>
      <div class="big teal" data-at="5" data-say=""><span id="steps">0</span><small id="stepsWord">steps</small></div>
      <p data-at="19">The EGF receptor carries the signal across the membrane, the RAS relay passes it through the cytoplasm, and ERK itself travels through a nuclear pore to switch on ELK1 and SRF. That makes ${L} steps, one of them a move.</p>`,
    move: `<h2 data-at="0.6">Moving rewires the network</h2>
      <p data-at="1.2">In a resting cell the inflammation switch NF-κB waits in the cytoplasm, held by its inhibitor IκBα.</p>
      <p data-at="7">TNF outside the cell sets off a relay that marks IκBα for destruction.</p>
      <p data-at="13">Freed, NF-κB moves into the nucleus. It leaves ${nf.lost.length === 1 ? NET.name[nf.lost[0]] : nf.lost.length + ' partners'} behind and gains ${nf.gained.length === 1 ? 'a new partner' : nf.gained.length + ' new partners'}, ${names(nf.gained)}, which switch on inflammation genes.</p>
      <p data-at="19" class="amber">Same protein, new place, new partners, new job.</p>`,
    prox: `<h2 data-at="0.6">Mapping by proximity</h2>
      <p data-at="1.2">How are such maps made? Microscopes show where proteins sit. Proximity labelling fuses an enzyme to a bait protein, and it tags every protein within about ten nanometres.</p>
      <div class="big green" data-at="7">${tagged.length}<small>proteins tagged around ${sym[cProt[bait]]}</small></div>
      <p data-at="10">${direct === tagged.length ? `All of them bind ${sym[cProt[bait]]} directly.` : `${direct} of them bind ${sym[cProt[bait]]} directly; the others are neighbours on the same lysosome.`} Hundreds of baits together chart the neighbourhoods of a whole cell.</p>
      <p class="note" data-at="15">In this model the bubble is drawn far larger than ten nanometres.</p>`,
    disease: `<h2 data-at="0.6">Proteins in the wrong place</h2>
      <p data-at="1.2">Many disease mutations leave a protein able to work, but send it to the wrong place.</p>
      <p data-at="4">In cystic fibrosis, the F508del mutation makes the chloride channel CFTR fold badly. Quality control in the endoplasmic reticulum catches it, and it never reaches the membrane.</p>
      <p data-at="12">In nearly all patients with ALS, TDP-43 leaves the nucleus of motor neurons and clumps in the cytoplasm. It loses ${tdp.lost.length} splicing partners and gains ${tdp.gained.length} new ones there.</p>`,
    outro: `<h2 data-at="0.6">Spatial interactome</h2>
      <ul class="concepts" data-at="1.4">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-at="2.6">Now it's your turn. Search any protein, trace signals between compartments, set proteins moving, or tag a protein's neighbours.</p>
      <p data-at="3.4"><button class="btn primary" id="btnGoExplore" type="button">Explore the cell</button></p>
      <p class="credits" data-at="4.2">An illustrative, curated set of ${fmt(P)} well-studied human proteins and ${fmt(E)} documented interactions, placed in a model cell; a real cell makes about 20,000 kinds of protein. Places follow the Human Protein Atlas and UniProt. Ideas: Thul et al. 2017 (subcellular map of the human proteome); Go et al. 2021 (Human Cell Map); Cho et al. 2022 (OpenCell); Qin et al. 2021 (MuSIC); Lundberg &amp; Borner 2019. Narration: a synthetic voice (Kokoro).</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c.b - 0.05, o: -1 })),
      grow: Array.from(sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: c.a + parseFloat(el.dataset.grow), s: -1 })) });
  });

  buildCamera(path, bait);
  // ------------------------------------------------------------ timeline keys
  let a, b;
  key('cell_a', 0, 1);   // (the cell is on show throughout: its fade, the engine's, at 1 from the start)
  ramp('cell_org', 0.5, 3, 0, 1); ramp('cell_org_base', 1.5, 6, 0, 0.3);
  a = C.rooms.a; b = C.rooms.b;
  const used = [];
  for (let k = 1; k < ORGS.length; k++) {
    const t = a + 1.7 + 2 * (k - 1);
    ramp('cell_org', a + 1.5 + 2 * (k - 1), a + 2.8 + 2 * (k - 1), k, k + 1);
    const p = orgAnchor(k, t, used);
    used.push(p);
    labelAt(p, `<b>${ORGS[k]}</b>`, t, b - 0.6, 'cyn');
    // (sound effects: each compartment pops in, a step up a pentatonic scale)
    sfxCue(a + 1.5 + 2 * (k - 1), 'bubble', null, p, { pitch: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][k - 1] / 12), gain: 0.25, seq: true });
  }
  ramp('cell_shell', b - 1, b + 2, 1, 0.75);
  a = C.address.a; b = C.address.b;
  ramp('cell_nodes', a + 2, a + 9, 0, 1);
  [['EGFR@pm', 'on the cell surface'], ['HSPA5', 'inside the ER'], ['TOMM40', 'gate into mitochondria'], ['NPM1', 'in the nucleolus'], ['CAT', 'in a peroxisome'], ['GOLGA2', 'on the Golgi']]
    .forEach(([s, t], k) => label(CP(s), `<b>${sym[cProt[CP(s)]]}</b>${t}`, a + 7.5 + 0.8 * k, b - 0.6, ''));
  a = C.local.a; b = C.local.b;
  ramp('cell_routes', a + 3, a + 12, 0, 1);
  ramp('cell_ex', a + 10.5, a + 13, 0, 1); ramp('cell_ex_a', b - 2, b, 1, 0);
  label(CP('EGF'), '<b>EGF</b>outside', a + 10.5, b - 0.6, 'tl');
  label(CP('EGFR@pm'), '<b>EGFR</b>in the membrane', a + 11.2, b - 0.6, 'tl');
  label(CP('GRB2'), '<b>GRB2</b>just inside', a + 11.9, b - 0.6, 'tl');
  a = C.multi.a; b = C.multi.b;
  ramp('cell_ids', a + 2, a + 6, 0, 1);
  ramp('cell_focus', a + 7, a + 8.5, 0, 1); ramp('cell_focus', a + 12.5, a + 14, 1, 0);
  NET.pCopies[A('CTNNB1')].forEach((c, k) => label(c, `<b>CTNNB1</b>${['at the membrane', 'in the cytoplasm', 'in the nucleus'][k]}`, a + 7.4 + 0.6 * k, a + 13, 'amb'));
  ramp('cell_wmulti', a + 13, a + 15, 0, 1); ramp('cell_wmulti', b - 1.5, b + 0.5, 1, 0);
  a = C.signal.a; b = C.signal.b;
  ramp('cell_focus', a + 1, a + 3, 0, 1); ramp('cell_focus', b - 2, b, 1, 0); ramp('cell_path_a', b - 2, b, 1, 0);
  {
    const dur = 11.5 / L, pause = 0.25;
    let t = a + 5.5;
    key('cell_path', t, 0);
    label(path[0], `<b>EGF</b>growth signal`, a + 5, b - 1.2, 'tl');
    for (let k = 0; k < L; k++) {
      key('cell_path', t + dur - pause, k + 1);
      ST.hopEnds.push(t + dur - pause);
      const c = path[k + 1], moveStep = cProt[c] === cProt[path[k]];
      const tag = { 1: 'receptor', 4: 'RAS switch', 7: 'ERK', 8: 'ERK in the nucleus', 10: 'gene switch' }[k + 1];
      if (tag) label(c, `<b>${sym[cProt[c]]}</b>${tag}`, t + dur - pause - 0.2, b - 1.2, 'tl');
      if (moveStep) ST.travel.push({ from: path[k], to: c, t0: t, t1: t + dur - pause, a: b - 1.5, col: SIG_DOT });
      t += dur;
    }
  }
  a = C.move.a; b = C.move.b;
  const nfk = MOVES[MV.nfkb];
  ramp('cell_cue', a + 7, a + 11, 0, 1); ramp('cell_cue_a', a + 15, a + 17, 1, 0);
  ramp('cell_s' + MV.nfkb, a + 13, a + 17, 0, 1); ramp('cell_s' + MV.nfkb, b - 1.5, b, 1, 0);
  nfk.travelers.forEach(([f, to], k) => ST.travel.push({ from: f, to, t0: a + 13 + 0.3 * k, t1: a + 17 + 0.3 * k, a: b - 2, col: [1.0, 0.82, 0.3] }));
  label(CP('RELA@cyto'), '<b>RELA</b>NF-κB, waiting', a + 1.6, a + 13.5, 'amb');
  label(CP('NFKBIA'), '<b>IκBα</b>its inhibitor', a + 2.2, a + 15, 'amb');
  label(CP('TNF'), '<b>TNF</b>inflammation signal', a + 7, a + 12, 'tl');
  label(CP('RELA@nuc'), '<b>RELA</b>in the nucleus', a + 17, b - 1.5, 'amb');
  nf.gained.forEach((p, k) => label(NET.pCopies[p][0], `<b>${sym[p]}</b>new partner`, a + 17.6 + 0.5 * k, b - 1.5, 'grn'));
  a = C.prox.a; b = C.prox.b;
  ramp('cell_prox', a + 4, a + 6, 0, 1); ramp('cell_prox', b - 2, b, 1, 0);
  ramp('cell_prox_r', a + 4, a + 8, 0, 1);
  label(bait, `<b>${sym[cProt[bait]]}</b>bait`, a + 4, b - 1, 'grn');
  a = C.disease.a; b = C.disease.b;
  ramp('cell_s' + MV.cf, a + 5, a + 8, 0, 1); ramp('cell_s' + MV.cf, b - 1, b + 1, 1, 0);
  MOVES[MV.cf].fails.forEach(([f, to]) => ST.travel.push({ from: f, to, t0: a + 5, t1: a + 9, a: a + 9, fail: true, col: [1.0, 0.82, 0.3] }));
  label(CP('CFTR@er'), '<b>CFTR</b>caught in the ER', a + 5, b - 1, 'amb');
  label(CP('CFTR@pm'), '<b>CFTR</b>never arrives', a + 6, a + 11, 'amb');
  ramp('cell_s' + MV.als, a + 13, a + 17, 0, 1); ramp('cell_s' + MV.als, b - 1, b + 1, 1, 0);
  MOVES[MV.als].travelers.forEach(([f, to]) => ST.travel.push({ from: f, to, t0: a + 13, t1: a + 17, a: b - 1.5, col: [1.0, 0.82, 0.3] }));
  label(CP('TARDBP@nuc'), '<b>TDP-43</b>leaves the nucleus', a + 12.5, a + 16, 'amb');
  label(CP('TARDBP@cyto'), '<b>TDP-43</b>clumps in the cytoplasm', a + 16.5, b - 1, 'amb');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);

  // ------------------------------------------------------------ sound effects
  // (sfxCue: story time, a sound, where it comes from: a protein's copy by index or 'SYM@place', an organelle as
  // { org: k }, [x, y, z] in the cell, none the cell's middle; its options; the compartments' bubbles are above)
  sfxCue(C.title.a + 0.4, 'rise', null, null, { dur: 2.5, gain: 0.5 });                      // the organelles appear
  sfxCue(C.address.a + 1.8, 'grow', null, null, { dur: 7, gain: 0.4 });                      // proteins arrive at their addresses
  sfxCue(C.local.a + 2.8, 'grow', null, null, { dur: 9, pitch: 0.85, gain: 0.35 });           // links only where proteins meet
  sfxCue(C.local.a + 10.3, 'link', null, 'EGFR@pm');                                         // EGF meets its receptor
  sfxCue(C.multi.a + 6.8, 'pulse', null, 'CTNNB1');                                          // beta-catenin's three copies glow
  sfxCue(C.signal.a + 5.3, 'spark', null, path[0]);                                          // the growth signal starts
  ST.hopEnds.forEach((t, k) => cProt[path[k + 1]] === cProt[path[k]]
    ? sfxCue(t - 0.7, 'whoosh', null, path[k + 1], { dur: 0.8, pitch: 1.1, seq: true })      // ERK moves into the nucleus
    : sfxCue(t, 'step', null, path[k + 1], { pitch: Math.pow(2, 2 * k / 12), gain: 0.35, seq: true }));   // each hand-over, a tone higher
  sfxCue(C.move.a + 7, 'spark', null, 'TNF', { pitch: 0.8 });                                 // the inflammation signal arrives
  sfxCue(C.move.a + 13, 'whoosh', null, 'RELA@nuc', { dur: 4, pitch: 0.9 });                  // NF-kB travels into the nucleus
  sfxCue(C.move.a + 17.4, 'ping', null, 'RELA@nuc');                                         // new partners there
  sfxCue(C.prox.a + 4, 'pulse', null, bait, { pitch: 0.8 });                                  // the labelling bubble spreads
  sfxCue(C.disease.a + 5, 'snap', null, 'CFTR@er');                                          // CFTR caught in the ER
  sfxCue(C.disease.a + 13, 'whoosh', null, 'TARDBP@nuc', { dur: 4, pitch: 0.8 });             // TDP-43 leaves the nucleus
  sfxCue(C.disease.a + 16.8, 'knock', null, 'TARDBP@cyto', { pitch: 1.3, gain: 0.5 });        // and clumps
  sfxCue(C.outro.a + 0.6, 'rise', null, null, { gain: 0.5 });                                // the recap

  // which proteins glow when the story focuses on a set
  ST.focusSets = { multi: NET.pCopies[A('CTNNB1')], signal: path };

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[CP('EGF'), CP('EGFR@pm')], [CP('EGFR@pm'), CP('GRB2')]], SIG, { radius: 0.0045, fade: SIG_A });
  const cue = nfk.cueCopies;
  setHighlight('cue', cue.slice(0, -1).map((c, k) => [c, cue[k + 1]]), SIG, { radius: 0.004, fade: SIG_A, hops: cue.slice(0, -1).map((_, k) => k + 1) });
  setHighlight('path', path.slice(0, -1).map((c, k) => [c, path[k + 1]]), SIG, { radius: 0.0055, fade: SIG_A, hops: path.slice(0, -1).map((_, k) => k + 1) });
  ST.cueLen = cue.length - 1;
  // (what the set draws from the story's own lists: its travelling proteins, the bait, the relay's length)
  GL.sets.cell.story({ travel: ST.travel, bait: ST.prox.bait, r: ST.prox.r, cueLen: ST.cueLen });

}

// ------------------------------------------------------------ camera: orbit the cell, lean in on the action
function buildCamera(path, bait) {
  const dirOf = list => latLonOf(v3.norm(list.reduce((s, c) => v3.add(s, v3.norm(cpos(c))), [0, 0, 0])));
  const at = (t, list, d, tilt, ease) => { const [la, lo] = dirOf(list); return [t, clamp(la, -60, 60), lo, d, tilt || 0, 0, ease ? 'east' : undefined, ease]; };
  const spinAround = (w, dLon, ease) => [w[0], w[1], w[2] + dLon, w[3], w[4], w[5], ease && 'east', ease];
  const nfAll = [...NET.pCopies[A('RELA')], CP('NFKBIA'), CP('TNF')];
  const cf = NET.pCopies[A('CFTR')], tdpC = NET.pCopies[A('TARDBP')];
  const wp = [[0, 16, 30, 3.5, 0, 0], [C.rooms.a, 14, 70, 3.2, 0, 0, 'east', 'spin'],
    [C.rooms.b - 2, 12, 250, 3.0, 0, 0, 'east', 'spin'],
    [C.address.a + 2, 18, 260, 3.0, 0, 0], [C.address.b, 12, 360, 3.0, 0, 0, 'east', 'spin'],
    at(C.local.a + 8, [CP('EGF'), CP('EGFR@pm'), CP('GRB2')], 1.9), spinAround(at(C.local.b - 1, [CP('EGF'), CP('EGFR@pm'), CP('GRB2')], 2.1), 18, 'spin'),
    spinAround(at(C.multi.a + 4, NET.pCopies[A('CTNNB1')], 2.6), -25), spinAround(at(C.multi.b - 1, NET.pCopies[A('CTNNB1')], 2.9), 25, 'spin'),
    at(C.signal.a + 4, path, 2.5), spinAround(at(C.signal.b - 2, path, 2.6), 30, 'spin'),
    at(C.move.a + 4, nfAll, 2.3), spinAround(at(C.move.b - 1, nfAll, 2.3), 25, 'spin'),
    at(C.prox.a + 4, [bait], 1.25), spinAround(at(C.prox.b - 1, [bait], 1.35), 30, 'spin'),
    at(C.disease.a + 4, cf, 2.4), at(C.disease.a + 11, cf, 2.4, 0),
    at(C.disease.a + 14, tdpC, 2.2), spinAround(at(C.disease.b - 1, tdpC, 2.3), 30, 'spin'),
    [C.outro.b, 18, 200, 3.4, 0, 0]];
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5], w[7]];
  });
}
// where to pin an organelle's label at time t: an instance on the side facing the camera,
// away from the labels already placed
function orgAnchor(k, t, used) {
  const cd = camDir(camAt(t));
  const score = p => v3.dot(v3.norm(p), cd) * 0.6 + Math.min(...used.map(u => v3.len(v3.sub(u, p))), 0.6);
  const pick = list => list.reduce((b, p) => (score(p) > score(b) ? p : b));
  const { nuc, nucl } = CELL;
  if (k === 1) return v3.add(nuc.c, v3.mul(v3.norm(v3.add(cd, [0, 0.9, 0])), nuc.r));
  if (k === 2) return nucl.c;
  if (k === 3) {
    const cands = [];
    for (let i = 0; i < 300; i++) {
      const d = v3.norm([Math.cos(i * 2.39), Math.sin(i * 0.7) * 0.8, Math.sin(i * 2.39)]);
      if (CELL.erMask(d, 2) > 0.4 && v3.dot(d, cd) > 0.3) cands.push(v3.add(nuc.c, v3.mul(d, CELL.er.r[2])));
    }
    return cands.length ? pick(cands) : CM.GL.orgAnchor[3];
  }
  if (k === 4) return CM.GL.orgAnchor[4];
  if (k === 5) return pick(CELL.mitos.map(o => o.c));
  if (k === 6) return pick(CELL.lysos.map(o => o.c));
  if (k === 7) return pick(CELL.endos.map(o => o.c));
  if (k === 8) return pick(CELL.peroxs.map(o => o.c));
  return pick(CELL.mts.map(m => m[Math.min(m.length - 1, 7)]));
}
// 0..1 progress over a segment of length D: smoothstep, or for 'spin' segments a steady
// slow turn with short eased starts and stops (trapezoidal speed profile)
const smoothSeg = (t, D) => smooth(t / D);
function spinEase(t, D) {
  const r = Math.min(2.5, D / 3);
  if (t <= 0) return 0;
  if (t >= D) return 1;
  const v = 1 / (D - r); // cruise speed so the ramps plus cruise cover 0..1
  if (t < r) return v * t * t / (2 * r);
  if (t > D - r) return 1 - v * (D - t) * (D - t) / (2 * r);
  return v * (t - r / 2);
}
// the waypoints' camera at time t, [lat, lon, dist above the surface, tilt, heading], into o where given (storyCam's, kept:
// no new array a frame) or a new array
function camAt(t, o) {
  const wp = ST.wp;
  o = o || [0, 0, 0, 0, 0];
  if (t <= wp[0][0]) return camPut(o, wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = (b[6] === 'spin' ? spinEase : smoothSeg)(t - a[0], b[0] - a[0]);
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return camPut(o, wp[wp.length - 1]);
}
function camPut(o, w) { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; }

// the camera's direction from the cell's middle at [lat, lon] (degrees): the hand-written story's camera looked at the
// point of the cell's surface there, from further out along the same line (its tilt and heading are 0 throughout)
function camDir(c) {
  const la = c[0] * D2R, lo = c[1] * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
}
// [lat, lon, dist above the surface] as the engine's view [az, el, dist, tx, ty, tz], looking at the cell's middle along
// that line (the same picture: the surface point is on it), and back
// (into o where given, storyCam's kept array)
const toView = (c, o) => { o = o || new Array(6); o[0] = c[1] + 90; o[1] = c[0]; o[2] = c[2] + 1; o[3] = o[4] = o[5] = 0; return o; };
const fromView = v => [v[1], v[0] - 90, v[2] - 1, 0, 0];
// the story's view at time t (frame, enterExplore, the headset's xrPlace), then the narrow factor (1) and FIT's shift (none)
// (one kept array, written every frame: its users read it at once or copy it)
const _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
function storyCam(t) { return toView(camAt(t, _camC), _camV); }
// the cell never turns to meet the camera (it is the only set)
const setYaw = () => 0;

//#use LBL labelEl sfxSpan buildSetLabels
// a story label on a protein's copy i (or at a point p: labelAt), shown from tIn to tOut; its words kept for the headset's
// sprite (txt: the bold name, the rest and its colour, teal among them)
function label(i, html, tIn, tOut, cls) {
  const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
  ST.labels.push({ kind: 'story', el, set: 'cell', at: i >= 0 ? cpos(i) : [0, 0, 0], tIn, tOut, o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls || ''] });
}
function labelAt(p, html, tIn, tOut, cls) {
  label(-1, html, tIn, tOut, cls);
  ST.labels[ST.labels.length - 1].at = p;
}
//#use setLabelAlpha~2 _v labelPos _placed placeLabels

//#use curCh
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    // which proteins glow while a chapter shows a set of them (beta-catenin's copies, the growth signal's path)
    const fs = ST.focusSets && ST.focusSets[c.key];
    setFocus(fs || null, c.key === 'signal');
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), over = fresh.getBoundingClientRect().bottom - (p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) p.scrollTo({ top: p.scrollTop + over, behavior: 'smooth' });
  }
  if (c.key === 'title') {
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
  // the growth signal's steps, counted as they are taken
  if (c.key === 'signal') {
    const n = ST.hopEnds.filter(x => t >= x).length;
    $('#steps').textContent = n;
    $('#stepsWord').textContent = n === 1 ? 'step' : 'steps';
  }
}
//#use trackHTML buildTimeline ICON_PLAY ICON_PAUSE lastTick updateTimeline
