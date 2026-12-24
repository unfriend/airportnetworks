//#use head
// ================================================================== STORY ==
// The chapters, on story time (seconds): one a band (src/sets/dive.js, DIVE_BANDS), named as its band, from its t0. They
// are markers for jumping only: a jump seeks t, nothing waits there, nothing is keyed at them (src/SPEC.md, section 2).
const CH = DIVE_BANDS.map(b => ({ key: b.key, name: b.name, a: b.t0, b: b.t1 }));
// Narration timing: [time in the recording, story time] pairs, dive's own to the digit (its recording, copied: audio/narration.mp3). The bands
// (DIVE_BANDS) and the lines' cues (DIVE_CUES) were sized from the rendered voice so that every line fits at the even
// pace, so the table is one straight line (the recording runs 1.1 x story time throughout: the zoom's rate is never
// bent by the voice). Story time never holds while the narration lags: audioFollow only nudges the pace (e7_app.js),
// and there is no slideshow stop (src/SPEC.md, sections 1 and 11).
const NARRATION_SYNC = [
  [0, 0],                                             // The Earth
  [22, 20],                                           // A river in Europe
  [36.85, 33.5],                                      // The city
  [56.1, 51],                                         // A park, one person
  [80.85, 73.5],                                      // Through the skin
  [102.3, 93],                                        // The liver
  [120.45, 109.5],                                    // Lobules
  [141.35, 128.5],                                    // Among the cells
  [160.05, 145.5],                                    // Inside one cell
  [179.85, 163.5],                                    // The nucleus
  [206.8, 188],                                       // Chromatin
  [228.8, 208], [255.75, 232.5],                      // The double helix
];
// where each chapter's words end in the recording (seconds by chapter key; no slideshow stops here, so only for the checks)
const NARRATION_ENDS = { earth: 17.15, river: 34.9, city: 53.85, park: 76.8, skin: 100, liver: 118.15, lobules: 139.25, cells: 157.85, cell: 177.65, nucleus: 204.9, chromatin: 226.7, helix: 253.3 };
//#use storyT narrT T_END
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own param beside the sets': dz, the zoom (log10 of the view's width in metres), written each frame from
// diveZ (story) or explore's walk, never keyed
const DEF_MORE = { dz: DIVE_BANDS[0].z0 }, LIN = new Set(), LOG = new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
// each set's views nudged so they fit beside the side panel on a wide screen (none here) and how much further back a
// view stands on a phone held upright (none: the view's width is the scale's truth)
const FIT = {}, NARROW = {};
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
// a fact's words for the panel (FACTS[key].text), escaped
const FT = k => esc(FACTS[k] ? FACTS[k].text : '?');

// The spoken script (the main conversation's words, verbatim; src/SPEC.md section 2's bands): one paragraph a band, cut
// at sentence ends into the lines the voice says (data-say, on the panel's points; tools/voice/narrate.mjs speaks them,
// the headset's subtitles show them). Each line's cue (seconds into its band, DIVE_CUES) and each band's length
// (DIVE_BANDS, src/sets/dive.js) come from the rendered voice: every line fits before the next cue at the narration's
// even pace (1.1 x story time, narrate.mjs's SLOW), so NARRATION_SYNC stays one straight line and the zoom's rate is
// never bent by the voice (src/SPEC.md, section 1).
const DIVE_SAY = {
  earth: ['This is home, seen whole. Twelve thousand seven hundred kilometres across, and more than eight billion of us on it.',
    'We are going to fall towards one of them, and we will not stop on the way. Keep an eye on the ruler. It will tell you how small we have become.'],
  river: ['Europe, at dusk. That arc of mountains is the Alps, and the river that slips around them is the Danube, on its way through ten countries.',
    'We follow it to one patch of light.'],
  city: ['The light is a city: Vienna, or our drawing of it. Two million people, thirty kilometres from edge to edge.',
    'The river, the canal, the ring road around the old town. From up here you still cannot see a single one of the people it was built for.'],
  park: ['A park. Trees, a meadow, the old Ferris wheel, sixty-five metres tall, and at last, people.',
    'We pick one, lying on a blanket in the sun. The ruler now reads in metres. This is the scale you live at.',
    'Everything so far was bigger than you. Everything from here on is inside you.'],
  skin: ['One person, about one metre seventy long. And about thirty trillion cells, though you would never guess it from here.',
    'The skin is the largest organ, nearly two square metres of it. We go straight through, under the ribs on the right, towards the largest organ inside: the liver.'],
  liver: ['Skin, fat, muscle, and then the liver itself. A kilo and a half, and every minute, a litre and a half of blood runs through it.',
    'Its surface is smooth and glossy. But just under it, in our drawing, a honeycomb begins to show.'],
  lobules: ['Each cell of the honeycomb is a lobule, about a millimetre across. Blood comes in at the six corners and drains to the vein in the middle, past walls of cells.',
    'The neat hexagon is the textbook\'s drawing; the real thing is rougher. We are now at the size of a grain of sand.'],
  cells: ['Now the walls turn out to be single cells, and red blood cells squeeze past in single file. A tenth of a millimetre: this is where your eye gives up.',
    'We choose one liver cell, twenty-five thousandths of a millimetre across, and go in.'],
  cell: ['Inside, it is crowded. Well over a thousand mitochondria, burning fuel. Folded membranes, stores of sugar, and billions of proteins we cannot see yet.',
    'Ahead, the largest thing in the cell: the nucleus, its surface dotted with pores.'],
  nucleus: ['The nucleus is less than a hundredth of a millimetre across, and it holds two metres of DNA. That is like packing well over ten kilometres of fine thread into a tennis ball.',
    'Each chromosome keeps to its own territory. We head for chromosome four, near the edge.',
    'Around here, light itself becomes too coarse to see with. From now on, this is a model.'],
  chromatin: ['The thread, close up. It is not neatly coiled, as old textbooks drew it. It is a loose tangle, and along it, beads: DNA wrapped not quite twice around a spool of protein, about thirty million times over in this one nucleus.',
    'Just ahead, a stretch lies bare. The cell is reading it.'],
  helix: ['And here it is. The double helix, two millionths of a millimetre wide. About ten letters to every turn.',
    'This stretch is the start of the gene for albumin, the commonest protein in the fluid part of your blood, and this liver cell is making it now.',
    'From the whole Earth to here: sixteen powers of ten, and we never left one person, on a blanket, in a park.'],
};
// each line's cue, seconds into its band (from the rendered voice: see DIVE_SAY)
const DIVE_CUES = {
  earth: [0.8, 8.2], river: [0.8, 9.7], city: [0.8, 8.2], park: [0.8, 7.2, 14.5], skin: [0.8, 8.1], liver: [0.8, 8.8],
  lobules: [0.8, 10.8], cells: [0.8, 10.2], cell: [0.8, 11.5], nucleus: [0.8, 11.8, 18], chromatin: [0.8, 14.9], helix: [0.8, 7.7, 16.3],
};

function buildStory() {
  // ------------------------------------------------------------ panel copy
  // One short section a band (src/SPEC.md, section 6, "The panel"): its name, its points with the exact numbers (FACTS),
  // each point carrying its spoken line (data-say), and the hedges as small print (section 9: silent, never read).
  // Nothing is keyed at a chapter: its points only fade in at their cues.
  const sy = s => ` data-say="${esc(s)}"`, mute = ' data-say=""';
  const P = {
    earth: [`<b>The Earth</b>: ${FT('size_earth')} across; ${FT('n_people')}.`,
      'One zoom that never stops: the ruler and, to its right, the ladder of powers of ten say how small we have become.'],
    river: [`<b>Europe at dusk</b>: the Alps\' arc, ${FT('alps_arc')}; the Danube, ${FT('danube_len')}, through ${FT('danube_countries')}.`,
      `Vienna\'s light, with Bratislava ${FT('vie_bts')} to the east.`],
    city: [`<b>Vienna</b>, or our drawing of it: ${FT('n_vienna')}, ${FT('size_city_area')}, ${FT('size_city')} across.`,
      `The Danube and its canal; the ring road (${FT('ring_len')}) round the old town.`],
    park: [`<b>A park</b>: the Giant Ferris Wheel, ${FT('wheel_h')} tall.`,
      `One person on a blanket, ${FT('size_person')} tall: the scale you live at.`,
      'Bigger than you so far; from here on, inside you.'],
    skin: [`<b>One person</b>: ${FT('n_cells_body')}, ${FT('share_rbc')} of them red blood cells.`,
      `The skin, the largest organ: ${FT('skin_area')}. Under the right ribs, the largest organ inside: the liver.`],
    liver: [`<b>The liver</b>: ${FT('liver_mass')}; blood through it, ${FT('liver_lpm')}.`,
      'Under the wall (skin, fat, muscle), a smooth, glossy capsule; beneath it, in our drawing, a honeycomb of lobules.'],
    lobules: [`<b>A lobule</b>: ${FT('size_lobule')} across. Blood comes in at the corners and drains to the central vein; bile flows the other way.`,
      'The hexagon is a textbook picture: human lobules have no walls.'],
    cells: [`<b>The eye\'s limit</b>: ${FT('eye_limit')} (a hair: ${FT('hair')}). Red blood cells, ${FT('rbc')}, in sinusoids of ${FT('sinusoid')}.`,
      `<b>A liver cell</b>: ${FT('size_hepatocyte')} across, one of ${FT('n_hepatocytes')}.`],
    cell: [`<b>Inside the cell</b>: mitochondria, ${FT('n_mito')} (${FT('mito_share')}); ${FT('n_protein_molecules')} protein molecules.`,
      `The nucleus ahead: ${FT('n_pores')} pores, each ${FT('pore_w')} across.`],
    nucleus: [`<b>The nucleus</b>: ${FT('size_nucleus')}, holding ${FT('dna_length')} of DNA (${FT('n_bp_diploid')}): like ${FT('thread_ball')}.`,
      `${FT('n_chromosomes')} chromosomes, each in its own territory; chromosome 4 near the edge.`,
      `Light gives out at ${FT('light_limit')}: from here on, a model. Colours are ours; below the limit of light nothing has colour.`],
    chromatin: [`<b>Chromatin</b>: a loose chain of nucleosomes, each ${FT('nuc_bp')} in ${FT('nuc_turns')} round a spool ${FT('nuc_w')} across; ${FT('n_nucleosomes')} in this nucleus.`,
      'A bare stretch: the cell is reading it.'],
    helix: [`<b>The double helix</b>: ${FT('size_helix')} wide, ${FT('dna_bp_turn')}, ${FT('dna_rise')}.`,
      `The start of the albumin gene on chromosome 4. Albumin: ${FT('alb_plasma')}, made only in the liver.`,
      `From the Earth to here: ${FT('decades')}.`],
  };
  // the hedges, small print at the foot of their band: dive's, word for word, but for the eight whose pictures are not dive's any more (Earth,
  // river, city, park, skin, liver, chromatin, helix: test-dive3's part A names them)
  const SMALL = {
    earth: 'Land and city lights: NASA Blue Marble and Black Marble. Sea floor: ETOPO 2022 (NOAA). The clouds are one real day\'s, 22 September 2024 (NASA), moved a little west and cleared over Central Europe. The evening runs faster than a real one.',
    river: 'Away from Vienna, mountains are drawn twice as high; the small clouds are ours. Land and river: Sentinel-2 cloudless (s2maps.eu) by EOX IT Services GmbH, with modified Copernicus Sentinel data of 2016 (CC BY 4.0), colours changed. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others).',
    city: 'Drawn after Vienna, not a map: the outlines are simplified and moved a little near the park; houses, roofs and lights are ours. Data sources: Stadt Wien, data.wien.gv.at, and basemap.at (both CC BY 4.0), changed by us.',
    park: 'The meadow, the trees and the fair are ours, laid out after the Prater; the wheel has its real size. The people are made-up figures, nobody\'s likeness.',
    skin: 'The opening under the ribs is our way of looking in, not surgery. The organs\' places and the layers\' thickness are typical, not one person\'s.',
    liver: `A healthy liver\'s surface is smooth; its lobules barely show through, and we draw them clearer than they are. The wall\'s layers are drawn at a typical thickness (epidermis ${FT('epidermis')}, dermis ${FT('dermis')}), not measured.`,
    cells: 'Colours are ours. About a quarter of liver cells have two nuclei, and many carry extra copies of the genome: ours has one nucleus with two copies.',
    nucleus: 'Chromosome places are tendencies (Croft et al. 1999; Cremer and Cremer 2001).',
    chromatin: 'The tangle and the loops are a sketch. The tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et al. 2017). The spools and the teal enzyme that reads the gene, RNA polymerase II, are drawn from measured structures (PDB 1KX5, 5FLM); where they sit is our sketch.',
    helix: 'The helix is drawn from a measured structure (PDB 1BNA). The letters are the real start of the albumin gene (Ensembl 116, GRCh38: the human reference genome, a composite from several donors, not a patient\'s). The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code. The narration is a synthetic voice (Kokoro).',
  };
  const html = {};
  CH.forEach((c, i) => {
    const say = DIVE_SAY[c.key] || [], cue = DIVE_CUES[c.key] || [], pts = P[c.key] || [], last = i === CH.length - 1;
    const lastCue = cue[cue.length - 1] || 1;
    html[c.key] = `<${i ? 'h2' : 'h1'} data-at="0.4"${mute}>${esc(i ? c.name : XR_TITLE)}</${i ? 'h2' : 'h1'}>
      ${i ? '' : `<p class="lede" data-at="0.6"${mute}>From the planet to DNA in one zoom</p>`}
      ${pts.map((p, j) => `<p data-at="${cue[j] !== undefined ? cue[j] : lastCue + j}"${say[j] ? sy(say[j]) : mute}>${p}</p>`).join('\n      ')}
      ${SMALL[c.key] ? `<p class="credits" data-at="${(lastCue + 1).toFixed(1)}"${mute}>${esc(SMALL[c.key])}</p>` : ''}
      ${last ? `<p data-at="${(lastCue + 2).toFixed(1)}"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>` : ''}`;
  });
//#use @chapters
  // ------------------------------------------------------------ timeline keys
  // No keys: Z is diveZ of story time (src/sets/dive.js), the tilt and the frames functions of Z. The camera stands still
  // (the scale's view: the focus 3.5 units ahead), the content turns about the focus (diveApply).
  const v = view('scale', 'default'), wp = [0, T_END].map(t => [t, ...v, undefined, frameOf('scale'), 1, [0, 0, 0]]);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// the timeline's ticks and names (the engine's trackHTML): the chapters are short (twelve in four minutes), so the track
// names each by a short word (its full name in the tooltip and everywhere else)
const DIVE_SHORT = { river: 'River', city: 'City', park: 'Park', skin: 'Skin', liver: 'Liver', lobules: 'Lobules', cells: 'Cells',
  cell: 'Cell', nucleus: 'Nucleus', chromatin: 'Chromatin', helix: 'Helix' };
function trackHTML() {
  const tr = $('#track');
  tr.innerHTML = '<div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" title="${esc(c.name)}" style="left:${(100 * c.na / T_END).toFixed(2)}%;font-size:11px">${esc(DIVE_SHORT[c.key] || c.name)}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
}
// the engine's updateStoryDOM, with the panel's top taken as the read-out's foot (diveClearTop): the read-out is held at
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
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = diveClearTop(p, pr) + over;
      diveScroll(p, it.sec, p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), true);
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}
