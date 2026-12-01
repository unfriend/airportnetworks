//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): a key, the name on the timeline, and where each begins and ends. (Provisional
// lengths from the narration's words, about 2.4 words a second, until the voice is made: then NARRATION_SYNC.)
const CH = [
  { key: 'earth', name: 'Everyone', a: 0, b: 32 },
  { key: 'city', name: 'One city', a: 32, b: 58 },
  { key: 'person', name: 'One person', a: 58, b: 88 },
  { key: 'liver', name: 'The liver', a: 88, b: 112 },
  { key: 'tissue', name: 'A lobule', a: 112, b: 138 },
  { key: 'cell', name: 'One cell', a: 138, b: 174 },
  { key: 'mito', name: 'Power station', a: 174, b: 206 },
  { key: 'atp', name: 'The machine', a: 206, b: 252 },
  { key: 'nucleus', name: 'The nucleus', a: 252, b: 284 },
  { key: 'chromatin', name: 'Chromatin', a: 284, b: 310 },
  { key: 'gene', name: 'One gene', a: 310, b: 341 },
  { key: 'return', name: 'The way back', a: 341, b: 376 },
  { key: 'out', name: 'One thread', a: 376, b: 418 },
];
// Narration timing: [time in the recording, story time] pairs; the story is stretched or squeezed between them so
// each cue lands on its sentence. Without a recording (the default: captions only) the story keeps its own clock.
// With one (audio/narration.mp3 in the package: e7_app.js, narrationFile) put the pairs here, and where each chapter's
// words end in it as NARRATION_ENDS = { earth: 31.5, ... } (the slideshow lets the voice finish there).
const NARRATION_SYNC = [[0, 0], [CH[CH.length - 1].b, CH[CH.length - 1].b]];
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
  const html = {
    earth: `<h1 data-at="0.6"${mute}>${esc(XR_TITLE)}</h1>
      <p class="lede" data-at="1.6"${mute}>From the planet to a gene and back</p>
      ${turns(`<p data-at="3" data-out="18.5"${sy('Start with everyone. Eight billion people, and between them, friendships.')}><b>The Earth</b>: ${FT('n_people')}, and the ties between them.</p>
        <p data-at="9" data-out="18.5"${sy('Each of us keeps about a hundred and fifty of them going, and that is enough: pick any two people on Earth, and a handful of handshakes joins them.')}>About ${FT('n_friends')} friends each (a rough guide); any two people joined in ${FT('n_handshakes')} steps.</p>`,
      `<p data-at="19"${sy('The lines you see here are drawn for illustration, not measured.')}>These ties are drawn for illustration ${drawn}.</p>
        <p data-at="23" class="amber"${sy('We are going to follow one thread out of this network, all the way down, and see how far it goes.')}>One thread, followed all the way down.</p>`)}`,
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
      <p data-at="1.5"${sy('The liver weighs about a kilo and a half, and a quarter of your blood passes through it every minute.')}>${FT('liver_mass')}; ${FT('liver_flow')}.</p>
      <p data-at="9.5"${sy('It is built like a honeycomb: around a million small units called lobules, each about a millimetre across, each with a vein at its centre.')}>A honeycomb of ${FT('n_lobules')} lobules, each ${FT('size_lobule')} across, a central vein in each ${drawn}.</p>`,
    tissue: `<h2 data-at="0.6"${mute}>One lobule</h2>
      <p data-at="1.5"${sy('Inside one lobule, liver cells line up in plates, like spokes around the central vein, and blood seeps past them.')}>Plates of liver cells round the central vein; blood seeps between them in sinusoids.</p>
      <p data-at="9.5"${sy('Every cell touches its neighbours, and that is a network too: who sits next to whom.')}>A network of neighbours: who touches whom ${drawn}.</p>
      <p data-at="16.5" class="amber"${sy('The liver holds some two hundred billion of these cells. We take one.')}>${FT('n_hepatocytes')} liver cells. One of them.</p>`,
    cell: `<h2 data-at="0.6"${mute}>One liver cell</h2>
      <p data-at="1.5"${sy('One liver cell, a fortieth of a millimetre across. Inside are billions of protein molecules, of about ten thousand kinds.')}>${FT('size_hepatocyte')} across; ${FT('n_protein_molecules')} of protein molecules, ${FT('n_protein_kinds')}.</p>
      <p data-at="10.5"${sy('They work by touching one another. Here each dot is one kind of protein, and each line a contact found in the laboratory, placed where in the cell that protein lives.')}>Each dot a kind of protein; each solid line a contact measured in the laboratory (Menche et al. 2015), placed by the Human Protein Atlas's locations, not at measured positions.</p>
      <p data-at="22"${sy('Two proteins can only meet if they are in the same place.')}>Two proteins meet only where they share a place.</p>
      <p data-at="27" class="amber"${sy('Our thread goes to the cell\'s power stations.')}>ATP5F1A, at the mitochondria.</p>`,
    mito: `<h2 data-at="0.6"${mute}>A mitochondrion</h2>
      <p data-at="1.5"${sy('A liver cell has a thousand or two mitochondria. In a living cell they are not separate beans. They join and split, like a branching web.')}>${FT('n_mito')} in a liver cell, joining and splitting in a branching web.</p>
      <p data-at="11"${sy('Each has two skins. The inner one is folded deep, again and again, and along the ridges of those folds sit rows of tiny machines.')}>Two membranes; the inner one folded into cristae, ATP synthase in rows along their ridges.</p>
      <p data-at="21" class="amber"${sy('And floating inside is a surprise: a small ring of DNA of the mitochondrion\'s own.')}>Its own DNA: a ring of ${FT('mtdna_bp')}.</p>`,
    atp: `<h2 data-at="0.6"${mute}>The machine</h2>
      ${turns(`<p data-at="1.5" data-out="22.5"${sy('This is the machine. ATP synthase, twenty millionths of a millimetre tall. It is a turbine.')}><b>ATP synthase</b>: ${FT('size_atp')} tall, a turbine.</p>
        <p data-at="8" data-out="22.5"${sy('Protons stream through it, the rotor turns, a hundred times a second at full speed, and each turn makes three molecules of ATP, the fuel every cell runs on.')}>${FT('atp_rate')} at most (in the laboratory); ${FT('atp_per_turn')}.</p>
        <p data-at="19" data-out="22.5"${sy('You make about your own body weight of it every day.')}>ATP made: ${FT('atp_daily')}.</p>`,
      `<p data-at="23"${sy('It is built from about thirty protein chains, and here is the odd thing: two of them are made from the little ring of DNA next door.')}>${FT('n_atp_chains')}; ${FT('n_atp_mt_genes')} from mitochondrial DNA.</p>
        <p data-at="33" class="amber"${sy('All the others come from far away. We follow one of them, the alpha chain, home.')}>The alpha chain, ATP5F1A: from a gene in the nucleus.</p>
        <p class="credits" data-at="36"${mute}>A simplified model (the tour's machine). Current gene symbols: ATP5F1A, ATP5F1B, ATP5PO; ATP5MC1, ATP5MC2 and ATP5MC3 make the same c-ring protein.</p>`)}`,
    nucleus: `<h2 data-at="0.6"${mute}>The nucleus</h2>
      <p data-at="1.5"${sy('Back out, across the cell, to the nucleus. Its wall is pierced by a few thousand pores.')}>${FT('n_pores')} nuclear pores.</p>
      <p data-at="9"${sy('Inside lie two metres of DNA, in forty-six chromosomes.')}>${FT('dna_length')} of DNA in ${FT('n_chromosomes')} chromosomes.</p>
      <p data-at="14"${sy('They are not the neat crosses of the textbook. Those only appear when a cell divides. Most of the time each chromosome is a loose cloud that keeps to its own territory.')}>Not X shapes (those appear only in division): each a cloud in its own territory.</p>
      <p data-at="24" class="amber"${sy('Ours is chromosome eighteen, a small one, near the edge.')}>Chromosome 18: small and gene-poor, usually near the edge (a tendency).</p>`,
    chromatin: `<h2 data-at="0.6"${mute}>Chromatin</h2>
      <p data-at="1.5"${sy('Go into the cloud. The DNA is wound around small protein spools, thirty million of them in one nucleus, like beads on a string, and the string is gathered into loops.')}>Nucleosomes, ${FT('n_nucleosomes')} in a nucleus, the string gathered into loops (a textbook sketch).</p>
      <p data-at="13" class="amber"${sy('Unwind a loop, and there it is: the double helix, two millionths of a millimetre wide, six billion letters in all.')}>The double helix: ${FT('size_helix')} wide, ${FT('n_bp_diploid')} in all.</p>`,
    gene: `<h2 data-at="0.6"${mute}>One gene</h2>
      <p data-at="1.5"${sy('Here is one gene. It is called ATP5F1A, and it is about twenty thousand letters long.')}><b>ATP5F1A</b>, on chromosome 18: ${FT('atp5f1a_len')}.</p>
      <p data-at="9"${sy('But only patches of it count. Thirteen short pieces, the exons, carry the recipe. The long stretches between them are cut out.')}>${FT('atp5f1a_exons')} carry the recipe; the introns between them are cut out.</p>
      <p data-at="19"${sy('About twenty thousand genes like this one code for proteins, and together they fill just over one per cent of your DNA.')}>${FT('n_coding_genes')} protein-coding genes: ${FT('coding_share')} of the DNA.</p>`,
    return: `<h2 data-at="0.6"${mute}>The way back</h2>
      <p data-at="1.5"${sy('And now the thread turns round. The gene is copied into a message. The message leaves through a pore.')}>The gene copied into a message, out through a nuclear pore.</p>
      <p data-at="9"${sy('A ribosome, one of ten million in the cell, reads it and builds the chain, about five hundred and fifty links long.')}>A ribosome (${FT('n_ribosomes')} in a cell) builds the chain: ${FT('atp5f1a_aa')}.</p>
      <p data-at="18"${sy('The chain is carried to a mitochondrion, pulled through both skins, and takes its place in the machine.')}>Imported through TOM and TIM into the mitochondrion, into the machine.</p>
      <p data-at="27" class="amber"${sy('The gene we ended on makes the machine we started from.')}>Codes for: the gene makes the machine.</p>`,
    out: `<h2 data-at="0.6"${mute}>One thread</h2>
      ${turns(`<p data-at="1.5" data-out="24.5"${sy('Now pull back. One machine among thousands in a mitochondrion. One mitochondrion among a thousand in a cell. One cell among thirty trillion. One person among eight billion.')}>Machines: ${FT('n_atp_per_mito')} in a mitochondrion; mitochondria: ${FT('n_mito')} in a cell; ${FT('n_cells_body')}; ${FT('n_people')}.</p>
        <p data-at="15" data-out="24.5"${sy('Networks inside networks, and one thread running through them all, from a friendship across the planet to a few letters of DNA.')}>Networks inside networks, one thread through them all.</p>`,
      `<ul class="steps">${step(25, 0, ZCOL.illustrative, 'Knows', ' friendships and city ties: drawn', 'Each link on the way means something different: knows, contains, touches, binds, codes for.')}
        ${step(26, 0, '#95a6bd', 'Contains', ' each stop holds the next', '')}
        ${step(27, 0, ZCOL.illustrative, 'Touches', ' cell neighbours: drawn', '')}
        ${step(28, 0, ZCOL.measured, 'Binds', ' protein contacts: measured', '')}
        ${step(29, 0, '#95a6bd', 'Codes for', ' the gene makes the chain', '')}</ul>
        <p data-at="34"${sy('Now it is yours. Stop anywhere, and look around.')}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>
        <p class="credits" data-at="35"${mute}>Simplified: the cell's proteins are placed by compartment, not at measured positions; about ${FT('share_rbc')} of the ${FT('n_cells_body')} are red blood cells, with neither nucleus nor mitochondria; ${FT('atp_rate')} is a laboratory maximum; the chromatin's ladder is a textbook sketch.</p>`)}`,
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
  start({ thread_a: 1, thread_ladder: 1 });
  key('zway', 0, 0);
  ZT.d = 0;
  // the way, chapter by chapter (provisional: the integrator times it to the voice)
  zoomGo(C.city.a + 1, 'city');
  zoomGo(C.person.a + 1, 'person');
  zoomGo(C.liver.a + 0.5, 'liver');
  zoomGo(C.tissue.a + 0.5, 'tissue');
  zoomGo(C.cell.a + 0.5, 'cell');
  zoomGo(C.mito.a + 0.5, 'mito');
  zoomGo(C.atp.a + 0.5, 'atp');
  zoomGo(zoomGo(C.nucleus.a + 0.5, 'cell-out') + 0.5, 'nucleus');
  zoomGo(C.chromatin.a + 0.5, 'chromatin');
  zoomGo(C.chromatin.a + 12, 'helix');
  zoomGo(zoomGo(C.gene.a + 0.5, 'gene-helix') + 0.3, 'gene');
  zoomGo(C.return.a + 0.5, 'trip');
  zoomGo(C.return.a + 20, 'machine');
  zoomGo(C.out.a + 2, 'earth-back');
  // the camera: the thread's views about the focus, turning slowly through each chapter
  CH.forEach((c, i) => { cam(c.a, 'thread', 'default', -12 + 24 * i); cam(c.b - 0.5, 'thread', 'default', 12 + 24 * i, 'spin'); });
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
  ZOOM.check = zoomCheck();
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
//#use buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
