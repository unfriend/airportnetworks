//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): a key, the name on the timeline, and where each begins and ends. (Provisional
// lengths from the narration's words, about 2.4 words a second, until the voice is made: then NARRATION_SYNC.)
const CH = [
  { key: 'earth', name: 'Everyone', a: 0, b: 36 },
  { key: 'city', name: 'One city', a: 36, b: 62 },
  { key: 'person', name: 'One person', a: 62, b: 92 },
  { key: 'liver', name: 'The liver', a: 92, b: 118 },
  { key: 'tissue', name: 'A lobule', a: 118, b: 144 },
  { key: 'cell', name: 'One cell', a: 144, b: 180 },
  { key: 'mito', name: 'Power station', a: 180, b: 212 },
  { key: 'atp', name: 'The machine', a: 212, b: 258 },
  { key: 'nucleus', name: 'The nucleus', a: 258, b: 292 },
  { key: 'chromatin', name: 'Chromatin', a: 292, b: 318 },
  { key: 'gene', name: 'One gene', a: 318, b: 349 },
  { key: 'return', name: 'The way back', a: 349, b: 384 },
  { key: 'out', name: 'One thread', a: 384, b: 426 },
];
// Narration timing: [time in the recording, story time] pairs; the story is stretched or squeezed between them so
// each cue lands on its sentence. Without a recording (the default: captions only) the story keeps its own clock.
// With one (audio/narration.mp3 in the package: e7_app.js, narrationFile) put the pairs here, and where each chapter's
// words end in it as NARRATION_ENDS = { earth: 31.5, ... } (the slideshow lets the voice finish there).
const NARRATION_SYNC = [
  [0, 0],                                             // Everyone
  [39.6, 36],                                         // One city
  [68.2, 62],                                         // One person
  [101.2, 92],                                        // The liver
  [129.8, 118],                                       // A lobule
  [158.4, 144],                                       // One cell
  [198, 180],                                         // Power station
  [233.2, 212],                                       // The machine
  [283.8, 258],                                       // The nucleus
  [321.2, 292],                                       // Chromatin
  [349.8, 318],                                       // One gene
  [383.9, 349],                                       // The way back
  [422.4, 384], [468.6, 426],                         // One thread
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { earth: 34.15, city: 65.2, person: 97.25, liver: 124.8, tissue: 152.1, cell: 193.15, mito: 226.8, atp: 276, nucleus: 317.6, chromatin: 344.5, gene: 378.45, return: 417.05, out: 456.05 };
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the sets': zway, the way travelled along the route (decades, src/sets/zoom.js: the
// zoom's one track, eased between its keys as any param, never beyond them), and zoom (log10 of the size filling the
// view, metres: written by the zoom each frame from zway, never keyed)
const DEF_MORE = { zway: 0, zoom: LADDER[0].L }, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen: { set: { view: [daz, del, ddist, dtx,
// dty, dtz] } } (added to the set's own view, in story and explore mode alike); none here
const FIT = {};
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { thread: { default: 1.15, close: 1.1, far: 1.15 } };
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// a fact's words for the panel (FACTS[key].text), escaped
const FT = k => esc(FACTS[k] ? FACTS[k].text : '?');

// The zoom on the timeline: zoomGo(t, id) moves the way from where the last key left it to the route's waypoint id,
// starting at story time t, over as long as the comfort limit needs (ZOOM_MAX decades a second at the eased track's
// fastest, 1.5 times its average; o.min the least it takes), and returns when it arrives. zoomCheck (at the load) warns
// of any stretch of the track faster than ZOOM_MAX.
const ZT = { d: 0 };
function zoomGo(t, id, o = {}) {
  const i = ROUTE_WAY.ix[id];
  if (i === undefined) throw new Error(`zoom: no waypoint ${id} in ROUTE`);
  const d1 = ROUTE_WAY.D[i], dur = Math.max(o.min || 1.5, 1.5 * Math.abs(d1 - ZT.d) / ZOOM_MAX);
  const zin = ROUTE_WAY.W[i].z < evalZ(ZT.d);   // (in: the sound sweeps up; out: down)
  ramp('zway', t, t + dur, ZT.d, d1);
  ZT.d = d1;
  sfxCue(t, 'whoosh', 'thread', 'focus', { dur: Math.min(2.5, dur), pitch: zin ? 1.1 : 0.9, gain: 0.35 });
  return t + dur;
}
// the zoom (log10 size) at a place on the route
const evalZ = d => zoomEval(ROUTE_WAY, d).z;
function zoomCheck() {
  const T = TR.zway || [];
  let worst = 0, at = 0;
  for (let t = 0; t < T_END; t += 0.05) { const v = Math.abs(evalTrack('zway', t + 0.05) - evalTrack('zway', t)) / 0.05; if (v > worst) { worst = v; at = t; } }
  if (worst > ZOOM_MAX * 1.02) console.warn(`zoom: the way moves at ${worst.toFixed(2)} decades a second at ${at.toFixed(1)} s (at most ${ZOOM_MAX})`);
  return { worst, at, keys: T.length };
}

function buildStory() {
  // values a set starts the story with (keyed at time 0, so a set's resting defaults never leak into the story)
  const start = vals => { for (const n in vals) if (n in DEF) key(n, 0, vals[n]); };
  const step = (at, out, col, b, text, say) => `<li data-at="${at}"${out ? ` data-out="${out}"` : ''}${say !== undefined ? ` data-say="${esc(say)}"` : ''} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  // ------------------------------------------------------------ panel copy
  // Each chapter's text: data-at is when a line appears (seconds into the chapter), data-out when it goes. The headset's
  // panel cannot scroll, so no chapter shows more than fits at once: parts that take turns in one place (turns), each
  // fading out as the next comes. The voice has its own words (data-say: the main conversation's narration, verbatim;
  // tools/voice/narrate.mjs speaks them, the headset's subtitles show them); the panel keeps the key points and the exact
  // numbers (FACTS). Titles and small print are silent. Lines drawn rather than measured say so.
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  const sy = s => ` data-say="${esc(s.replace(/\s+/g, ' ').trim())}"`, mute = ' data-say=""';
  const drawn = '<span style="color:var(--muted)">(drawn, not data)</span>';
  // the cell's counts, from the data at load (sets/cell.js: counts)
  const cellNote = () => {
    const c = GL.sets.cell && GL.sets.cell.counts, nf = n => Number(n).toLocaleString('en-GB');
    if (!c) return 'Contacts: Menche et al. 2015; places: the Human Protein Atlas.';
    return esc(`In this map: ${nf(c.proteins)} proteins, ${nf(c.links)} of its ${nf(c.linksAll)} measured contacts drawn; ${c.thread.sym} has ${nf(c.thread.partners)} partners, ${nf(c.thread.shared)} of them in the mitochondria with it. The cell around them is drawn, not data.`);
  };
  const html = {
    earth: `<h1 data-at="0.6"${mute}>${esc(XR_TITLE)}</h1>
      <p class="lede" data-at="1.6"${mute}>From the planet to a gene and back</p>
      ${turns(`<p data-at="3" data-out="20.5"${sy('Start with everyone. More than eight billion people, and between them, friendships.')}><b>The Earth</b>: ${FT('n_people')}, and the ties between them.</p>
        <p data-at="8.5" data-out="20.5"${sy('Each of us keeps up with about a hundred and fifty people, and that seems to be enough: where it has been measured, a handful of handshakes joins almost any two people.')}>${FT('n_friends')} friends each, a rough guide (Dunbar); any two joined in a handful of steps: ${FT('n_handshakes')} on Facebook in 2016.</p>`,
      `<p data-at="21"${sy('The lines you see here are drawn for illustration, not measured.')}>These ties are drawn for illustration ${drawn}: friendships, like every link marked so, are not measured here.</p>
        <p data-at="26" class="amber"${sy('We are going to follow one thread out of this network, all the way down, and see how far it goes.')}>One thread, followed all the way down.</p>`)}`,
    city: `<h2 data-at="0.6"${mute}>One city</h2>
      <p data-at="1.5"${sy('Come down to one city. Vienna, about two million people.')}><b>Vienna</b>: ${FT('n_vienna')}.</p>
      <p data-at="7"${sy('Homes, schools, places of work, and the ties between them. Most of your friends live close by.')}>Ties of home, school, work and friendship, most of them short ${drawn}.</p>
      <p data-at="15"${sy('A few long ties reach across the world, and those are what make it small.')}>A few long ties make the world small.</p>
      <p data-at="20" class="amber"${sy('Somewhere in this crowd is one person. Let us follow them.')}>One person.</p>`,
    person: `<h2 data-at="0.6"${mute}>One person</h2>
      <p data-at="1.5"${sy('One human. From outside, a single thing. Inside, about thirty trillion cells, and roughly as many bacteria travelling along.')}>${FT('n_cells_body')}, and ${FT('n_bacteria')}.</p>
      <p data-at="11"${sy('Most of your cells are red blood cells, tiny and simple.')}>${FT('share_rbc')} of the cells are red blood cells: no nucleus, no mitochondria.</p>
      <p data-at="16"${sy('The rest are built into some eighty organs, wired together by blood vessels and nerves.')}>${FT('n_organs')} organs, joined by vessels and nerves (the vessels here are drawn, not data).</p>
      <p data-at="23" class="amber"${sy('Our thread goes to the largest organ inside you: the liver.')}>The liver: the largest organ inside you.</p>`,
    liver: `<h2 data-at="0.6"${mute}>The liver</h2>
      <p data-at="1.5"${sy('The liver weighs about a kilo and a half, and a quarter of the blood your heart pumps passes through it every minute.')}>${FT('liver_mass')}; ${FT('liver_flow')}.</p>
      <p data-at="12"${sy('It is built like a honeycomb: about a million small units called lobules, depending on how you count, each about a millimetre across, each with a vein at its centre.')}>A honeycomb of ${FT('n_lobules')} lobules (the count depends on how you count), each ${FT('size_lobule')} across, a central vein in each. The lobules, vessels and plates here are ${drawn}.</p>`,
    tissue: `<h2 data-at="0.6"${mute}>One lobule</h2>
      <p data-at="1.5"${sy('Inside one lobule, liver cells line up in plates, like spokes around the central vein, and blood seeps past them.')}>Plates of liver cells round the central vein; blood seeps between them in sinusoids.</p>
      <p data-at="9.5"${sy('Every cell touches its neighbours, and that is a network too: who sits next to whom.')}>A network of neighbours: who touches whom ${drawn}.</p>
      <p data-at="16.5" class="amber"${sy('The liver holds some two hundred billion of these cells. We take one.')}>${FT('n_hepatocytes')} liver cells. One of them.</p>`,
    cell: `<h2 data-at="0.6"${mute}>One liver cell</h2>
      <p data-at="1.5"${sy('One liver cell, a fortieth of a millimetre across. Inside are billions of protein molecules, of about ten thousand kinds.')}>${FT('size_hepatocyte')} across; ${FT('n_protein_molecules')} of protein molecules, ${FT('n_protein_kinds')}.</p>
      <p data-at="10.5"${sy('They work by touching one another. Here each dot is one kind of protein, and each line a contact found in the laboratory, placed where in the cell that protein lives.')}>Each dot a kind of protein; each solid line a contact measured in the laboratory (Menche et al. 2015), placed by the Human Protein Atlas's locations, not at measured positions.</p>
      <p data-at="23.8"${sy('Two proteins can only meet if they are in the same place.')}>Two proteins meet only where they share a place.</p>
      <p data-at="29.2" class="amber"${sy('Our thread goes to the cell\'s power stations.')}>ATP5F1A, at the mitochondria.</p>
      <p class="credits" data-at="31"${mute}>${cellNote()}</p>`,
    mito: `<h2 data-at="0.6"${mute}>A mitochondrion</h2>
      <p data-at="1.5"${sy('A liver cell has a thousand or two mitochondria. They are not the still beans of the textbook. They keep joining and splitting, and here we draw them as a branching web.')}>${FT('n_mito')} in a liver cell, joining and splitting; drawn here as a branching web.</p>
      <p data-at="11"${sy('Each has two skins. The inner one is folded deep, again and again, and along the ridges of those folds sit rows of tiny machines.')}>Two membranes; the inner one folded into cristae, ATP synthase in rows along their ridges. The mitochondrion and its web are ${drawn}.</p>
      <p data-at="21" class="amber"${sy('And floating inside is a surprise: a small ring of DNA of the mitochondrion\'s own.')}>Its own DNA: a ring of ${FT('mtdna_bp')}, ${FT('mtdna_genes')}.</p>`,
    atp: `<h2 data-at="0.6"${mute}>The machine</h2>
      ${turns(`<p data-at="1.5" data-out="22.5"${sy('This is the machine. ATP synthase, twenty millionths of a millimetre tall. It is a turbine.')}><b>ATP synthase</b>: ${FT('size_atp')} tall, a turbine.</p>
        <p data-at="8" data-out="22.5"${sy('Protons stream through it, the rotor turns, a hundred times a second at full speed, and each turn makes three molecules of ATP, the fuel every cell runs on.')}>The rotor: ${FT('atp_rate')} (a laboratory maximum; slowed down here); ${FT('atp_per_turn')}.</p>
        <p data-at="19" data-out="22.5"${sy('You make about your own body weight of it every day.')}>ATP made: ${FT('atp_daily')}.</p>`,
      `<p data-at="23"${sy('It is built from about thirty protein chains, and here is the odd thing: two of them are made from the little ring of DNA next door.')}>${FT('n_atp_chains')}; ${FT('n_atp_mt_genes')} from mitochondrial DNA.</p>
        <p data-at="34.6" class="amber"${sy('All the others are written in the nucleus, far away. We follow one of them, the alpha chain, home.')}>The alpha chain, ATP5F1A: from a gene in the nucleus.</p>
        <p class="credits" data-at="38"${mute}>A simplified model (the tour's machine): ${GL.sets.atp && GL.sets.atp.parts ? GL.sets.atp.parts.length : 'a few'} parts, where the real enzyme has ${FT('n_atp_chains')}; its links are subunit contacts curated from structures (measured). Current gene symbols: ATP5F1A, ATP5F1B, ATP5PO; ATP5MC1, ATP5MC2 and ATP5MC3 make the same c-ring protein.</p>`)}`,
    nucleus: `<h2 data-at="0.6"${mute}>The nucleus</h2>
      <p data-at="1.5"${sy('Back out, across the cell, to the nucleus. Its wall is pierced by a few thousand pores.')}>${FT('n_pores')} nuclear pores.</p>
      <p data-at="9"${sy('Inside lie two metres of DNA, in forty-six chromosomes.')}>${FT('dna_length')} of DNA in ${FT('n_chromosomes')} chromosomes.</p>
      <p data-at="14"${sy('They are not the neat crosses of the textbook. Those only appear when a cell divides. Most of the time each chromosome is a loose cloud that keeps to its own territory.')}>Not X shapes (those appear only in division): each a cloud in its own territory. The territories, their places and the links between neighbours are ${drawn}.</p>
      <p data-at="27.7" class="amber"${sy('Ours is chromosome eighteen, a small one, near the edge.')}>Chromosome 18: small and gene-poor, usually near the edge (a tendency).</p>`,
    chromatin: `<h2 data-at="0.6"${mute}>Chromatin</h2>
      <p data-at="1.5"${sy('Go into the cloud. The DNA is wound around small protein spools, thirty million of them in one nucleus, like beads on a string, and the string is gathered into loops.')}>Nucleosomes, ${FT('n_nucleosomes')} in a nucleus, the string gathered into loops (a textbook sketch).</p>
      <p data-at="14.8" class="amber"${sy('Unwind a loop, and there it is: the double helix, two millionths of a millimetre wide, six billion letters in the whole nucleus.')}>The double helix: ${FT('size_helix')} wide, ${FT('n_bp_diploid')} in all.</p>`,
    gene: `<h2 data-at="0.6"${mute}>One gene</h2>
      <p data-at="1.5"${sy('Here is one gene. It is called ATP5F1A, and it is about eighteen thousand letters long.')}><b>ATP5F1A</b>, on chromosome 18: ${FT('atp5f1a_len')}.</p>
      <p data-at="9"${sy('But only patches of it count. Twelve short pieces, the exons, carry the recipe. The long stretches between them are cut out.')}>${FT('atp5f1a_exons')} carry the recipe; the introns between them are cut out (exons from public annotation: Ensembl, GRCh38).</p>
      <p data-at="19"${sy('Nearly twenty thousand genes code for proteins, and together they fill just over one per cent of your DNA.')}>${FT('n_coding_genes')} protein-coding genes: ${FT('coding_share')} of the DNA.</p>`,
    return: `<h2 data-at="0.6"${mute}>The way back</h2>
      <p data-at="1.5"${sy('And now the thread turns round. The gene is copied into a message. The message leaves through a pore.')}>The gene copied into a message, out through a nuclear pore.</p>
      <p data-at="9"${sy('A ribosome, one of ten million in the cell, reads it and builds the chain, about five hundred and fifty links long.')}>A ribosome (${FT('n_ribosomes')} in a cell, a rough guide) builds the chain: ${FT('atp5f1a_aa')}.</p>
      <p data-at="18"${sy('The chain is carried to a mitochondrion, pulled through both skins, and takes its place in the machine.')}>Imported through TOM and TIM into the mitochondrion (its tag, ${FT('atp5f1a_mts')} links, cut off), into the machine. The ribosome, chain and gates are drawn larger than life.</p>
      <p data-at="27" class="amber"${sy('The gene we ended on makes the machine we started from.')}>Codes for: the gene makes the machine.</p>`,
    out: `<h2 data-at="0.6"${mute}>One thread</h2>
      ${turns(`<p data-at="1.5" data-out="24.5"${sy('Now pull back. One machine among thousands in a mitochondrion. One mitochondrion among a thousand in a cell. One cell among thirty trillion. One person among more than eight billion.')}>Machines: ${FT('n_atp_per_mito')} in a mitochondrion; mitochondria: ${FT('n_mito')} in a cell; ${FT('n_cells_body')}; ${FT('n_people')}.</p>
        <p data-at="15" data-out="24.5"${sy('Networks inside networks, and one thread running through them all, from a friendship across the planet to a few letters of DNA.')}>Networks inside networks, one thread through them all.</p>`,
      `<ul class="steps">${step(25, 0, ZCOL.illustrative, 'Knows', ' friendships and city ties: drawn', 'Each link on the way means something different: knows, contains, touches, binds, codes for.')}
        ${step(26, 0, '#95a6bd', 'Contains', ' each stop holds the next', '')}
        ${step(27, 0, ZCOL.illustrative, 'Touches', ' cell neighbours: drawn', '')}
        ${step(28, 0, ZCOL.measured, 'Binds', ' protein contacts: measured', '')}
        ${step(29, 0, '#95a6bd', 'Codes for', ' the gene makes the chain', '')}</ul>
        <p data-at="34"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>
        <p class="credits" data-at="35"${mute}>Simplified: the cell's proteins are placed by compartment, not at measured positions; ${FT('share_rbc')} of the ${FT('n_cells_body')} are red blood cells, with neither nucleus nor mitochondria; ${FT('atp_rate')} is a laboratory maximum; the chromatin's ladder is a textbook sketch.</p>`)}`,
  };

  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });

  // ------------------------------------------------------------ timeline keys
  const wp = [];
  // a camera waypoint at time t: a set's named view, turned by spin degrees, optionally nudged (a stop's own views hold
  // only at its rest: in a hand-over the thread's, about the focus)
  const cam = (t, k, name, spin, ease, nudge) => {
    const v = view(k, name);
    v[0] += spin || 0;
    if (nudge) for (let i = 0; i < nudge.length; i++) v[i] += nudge[i] || 0;
    wp.push([t, ...v, ease, frameOf(k), narrowOf(k, name), fitShift(k, name)]);
  };
  // each set's own params as the story starts (sets/*.md: what each builder asked for)
  start({ thread_a: 1, thread_ladder: 1, earth_ties: 1, earth_thread: 0, earth_face: 32, city_home: 0, city_work: 0, city_friends: 0,
    person_show: 0, liver_lens: 1, liver_inside: 0, tissue_web: 0, cell_net: 0, cell_thread: 0, cell_web: 0, cell_shell: 1, mito_cut: 1,
    mito_web: 1, atp_net: 0, atp_build: 1, atp_flow: 1, atp_auto: 1, atp_turns: 0, nucleus_web: 0, nucleus_x: 0, chromatin_web: 0,
    gene_splice: 0, trip_t: 0 });
  key('zway', 0, 0);
  ZT.d = 0;
  const A = k => C[k].a;
  // 1 the Earth: Vienna turns to face the view (earth_face: the camera's turn at the chapter's end), the thread's tie drawn
  ramp('earth_thread', A('earth') + 26, A('earth') + 29, 0, 1);
  // 2 the city: home, then work and school, then friends
  zoomGo(A('city') + 1, 'city');
  ramp('city_home', A('city') + 6.5, A('city') + 8.5, 0, 1);
  ramp('city_work', A('city') + 9, A('city') + 11, 0, 1);
  ramp('city_friends', A('city') + 11.5, A('city') + 14, 0, 1);
  // 3 the person: see-through, the organs and vessels, the liver lit (person.md)
  zoomGo(A('person') + 1, 'person');
  ramp('person_show', A('person') + 4, A('person') + 9, 0, 0.35);
  ramp('person_show', A('person') + 16, A('person') + 21, 0.35, 0.86);
  ramp('person_show', A('person') + 23, A('person') + 25, 0.86, 1);
  // 4 the liver: the vessels inside while the blood is spoken of, then the honeycomb
  zoomGo(A('liver') + 0.5, 'liver');
  ramp('liver_inside', A('liver') + 2.5, A('liver') + 4.5, 0, 0.8);
  ramp('liver_inside', A('liver') + 9.5, A('liver') + 11.5, 0.8, 0);
  // 5 a lobule: who touches whom, then a cell again before going in
  zoomGo(A('tissue') + 0.5, 'tissue');
  ramp('tissue_web', A('tissue') + 9.5, A('tissue') + 11.5, 0, 1);
  ramp('tissue_web', A('tissue') + 15, A('tissue') + 17, 1, 0);
  // 6 the cell: the network at "each dot is one kind of protein", ATP5F1A lit at "our thread"
  zoomGo(A('cell') + 0.5, 'cell');
  ramp('cell_net', A('cell') + 10.5, A('cell') + 13, 0, 1);
  ramp('cell_thread', A('cell') + 29.2, A('cell') + 31, 0, 1);
  // (the Earth turned, unseen, to face the view where chapter 13 arrives back at it: the camera's turn there)
  ramp('earth_face', A('cell') + 2, A('cell') + 6, 32, 310);
  // 7 the mitochondrion: the web while it is spoken of
  zoomGo(A('mito') + 0.5, 'mito');
  ramp('mito_web', A('mito') + 12, A('mito') + 14, 1, 0);
  // 8 the machine: its measured contacts at "about thirty protein chains", gone again for the alpha chain
  zoomGo(A('atp') + 0.5, 'atp');
  ramp('atp_net', A('atp') + 23, A('atp') + 25, 0, 1);
  ramp('atp_net', A('atp') + 33, A('atp') + 35, 1, 0);
  // 9 back out across the cell to the nucleus; the X form only while it is spoken of
  zoomGo(zoomGo(A('nucleus') + 0.5, 'cell-out') + 0.5, 'nucleus');
  ramp('nucleus_x', A('nucleus') + 14, A('nucleus') + 15.5, 0, 1);
  ramp('nucleus_x', A('nucleus') + 25, A('nucleus') + 27, 1, 0);
  // 10 chromatin: the loops, beads on a string (nucleus.md: the string waypoint), the double helix
  zoomGo(A('chromatin') + 0.5, 'chromatin');
  zoomGo(A('chromatin') + 5, 'string');
  zoomGo(A('chromatin') + 14.8, 'helix');
  // 11 the gene, from its first letters out to the whole of it
  zoomGo(zoomGo(A('gene') + 0.5, 'gene-helix') + 0.3, 'gene');
  // 12 the way back (gene.md): the hand-over splices the message; trip_t carries it out, through the ribosome, the gates
  // and into the machine
  zoomGo(A('return') + 0.5, 'trip');
  [[1.5, 0], [8, 0.3], [9.5, 0.37], [16, 0.63], [19, 0.8], [22.5, 0.98], [24, 1]].forEach(([t, v], i, L) => { if (i) ramp('trip_t', A('return') + L[i - 1][0], A('return') + t, L[i - 1][1], v); });
  zoomGo(A('return') + 22, 'machine');
  // 13 all the way out, resting a moment at the mitochondrion, the cell and the person (as the words name them)
  zoomGo(zoomGo(zoomGo(zoomGo(A('out') + 1.5, 'mito-back') + 0.3, 'cell-back') + 0.3, 'person-back') + 0.3, 'earth-back');
  // the camera: the thread's views about the focus, turning slowly through each chapter (24 degrees a chapter: the
  // nucleus set's chromosome 18 and the Earth's face are placed for it); a stop's own view only while it is at rest
  const spin = i => -12 + 24 * i, near = (v, ref) => ref + (((v - ref) % 360 + 540) % 360 - 180);
  CH.forEach((c, i) => {
    const s0 = spin(i), s1 = s0 + 24, az = d => view('thread', 'default')[0] + d;
    if (c.key === 'liver' || c.key === 'tissue') {
      // the honeycomb and the plates read from higher up (liver.md)
      const up = [0, 20];
      cam(c.a, 'thread', 'default', s0, undefined, c.key === 'liver' ? null : up);
      if (c.key === 'liver') cam(c.a + 6, 'thread', 'default', s0 + 6, undefined, up);
      cam(c.b - (c.key === 'tissue' ? 5 : 0.5), 'thread', 'default', s1 - 3, 'spin', up);
      if (c.key === 'tissue') cam(c.b - 0.5, 'thread', 'default', s1, 'spin');
    } else if (c.key === 'mito') {
      // at rest, the mitochondrion's own view half along its axis (mito.md), the nearer of its two ends to the turn
      const v = view('mito', 'default'), m = near(v[0], az(s0 + 12)), m2 = near(v[0] + 180, az(s0 + 12));
      const to = Math.abs(m - az(s0 + 12)) <= Math.abs(m2 - az(s0 + 12)) ? m : m2;
      cam(c.a, 'thread', 'default', s0);
      cam(c.a + 4.5, 'mito', 'default', to - v[0]);
      cam(c.b - 4, 'mito', 'default', to - v[0] + 8, 'spin');
      cam(c.b - 0.5, 'thread', 'default', s1, 'spin');
    } else if (c.key === 'return') {
      // at rest, the way across the cell (trip.md: its actors are small in the cell's view), seen from about the
      // chapter's turn (the pore to the left, the mitochondrion to the right)
      const w = view('trip', 'way')[0];
      cam(c.a, 'thread', 'default', s0);
      cam(c.a + 4.5, 'trip', 'way', az(s0 + 8) - w);
      cam(c.a + 19, 'trip', 'way', az(s0 + 20) - w, 'spin');
      cam(c.a + 21.5, 'thread', 'default', s0 + 16);
      cam(c.b - 0.5, 'thread', 'default', s1, 'spin');
    } else { cam(c.a, 'thread', 'default', s0); cam(c.b - 0.5, 'thread', 'default', s1, 'spin'); }
  });
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
  ZOOM.check = zoomCheck();
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// the engine's updateStoryDOM, with the panel's top taken as the read-out's foot (zoomClearTop): the read-out is held at
// the panel's top, so a chapter's heading scrolled to the panel's edge would sit half under it
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => { it.sec.classList.toggle('on', it.ch === c); it.sec.style.paddingBottom = ''; });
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
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = zoomClearTop(p, pr) + over;
      zoomScroll(p, it.sec, p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), true);
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}
