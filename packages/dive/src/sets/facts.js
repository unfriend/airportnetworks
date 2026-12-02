// Every number the dive speaks or shows (src/SPEC.md, section 9): FACTS[key] = { n, text, say, src, illustrative,
// unchecked }. n is the number itself (sizes in metres across, counts as counts); text is how the panel and the read-outs
// show it (a short phrase the panel puts inside its sentences); say is how the voice says it, where that differs (the
// main conversation's script, 2 December 2026); src is where it comes from; illustrative is true for a rough guide, a
// convention or a drawing size, not a measurement; unchecked is true where the facts builder (WP2, 2 December 2026) gave
// it from a textbook or memory without fetching the source. No set types a number of its own: it reads ZF(key) or
// FACTS[key].text. Computed entries (dna_length, n_bp_diploid, n_nucleosomes, thread_ball, vie_bts, decades) follow
// from the tables below at load.
// Started from a copy of zoom's facts.js (packages/zoom/src/sets/facts.js, 2 December 2026); its ATP synthase entries
// and the ATP5F1A table are left out (the dive does not show them).
// Fetched live on 2 December 2026 (Ensembl REST, release 116, GRCh38): ALB_EXONS (lookup ENST00000295897 with its exons
// and translation; sequence 4:73404247..73404406:1, letter for letter as below) and CHROM_BP (info/assembly).
// ALB, the albumin gene: plus strand of chromosome 4 (q13.3); exons [start, end] in 1-based genomic coordinates; tss
// the transcript's start; atg the coding start; cds [atg, the stop's last letter]; aa the preproalbumin's length.
// seq: 4:73404247..73404406, letter 40 the transcript's start (the dive's focus), "TATATTA" at 10 to 16, the ATG at 81
// to 83. Reference genome only: no variant or patient sequence.
const ALB_EXONS = {
  gene: 'ALB', gene_id: 'ENSG00000163631', assembly: 'GRCh38', release: 116, chrom: '4', band: 'q13.3', strand: 1,
  start: 73404287, end: 73421482, transcript: 'ENST00000295897.9', tss: 73404287, atg: 73404328, cds: [73404328, 73420298], aa: 609,
  exons: [[73404287, 73404406], [73405116, 73405173], [73406629, 73406761], [73408594, 73408805], [73409355, 73409487],
    [73410312, 73410409], [73411996, 73412125], [73413420, 73413634], [73415035, 73415167], [73416256, 73416353],
    [73417531, 73417669], [73418088, 73418311], [73419507, 73419639], [73420254, 73420321], [73421092, 73421482]],
  seq: { from: -40, focus: 40, tata: [10, 16], atg: [81, 83], s: 'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 (expand) and sequence 4:73404247..73404406:1, fetched 2 December 2026',
};
// GRCh38 chromosome lengths in letters (Ensembl 116, info/assembly, fetched 2 December 2026), 1 to 22, X, Y
const CHROM_BP = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422,
  135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468,
  156040895, 57227415];
// two city points for the distance between them (Natural Earth's populated places, public domain: the same values
// src/data/gen_geo.mjs writes into GEO.places; it warns when they differ), [lat, lon] in degrees
const DIVE_PLACES = { Vienna: [48.202, 16.3647], Bratislava: [48.15, 17.117] };
const FACTS = (() => {
  const U = true;   // (unchecked: from a textbook or memory, the source not fetched)
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  // computed from the tables above
  const auto = CHROM_BP.slice(0, 22).reduce((s, n) => s + n, 0), X = CHROM_BP[22], Y = CHROM_BP[23];
  const bp2 = 2 * auto + X + Y;   // a man's diploid nucleus as the reference genome counts it (a woman's: 2 X, about 1.6 % more)
  const RISE = 3.4e-10, NUC_REPEAT = 200, EARTH = 1.2742e7, HELIX = 2.0e-9, NUCLEUS = 8.0e-6, BALL = 0.067;
  const dnaLen = bp2 * RISE, nNuc = bp2 / NUC_REPEAT, thread = dnaLen * BALL / NUCLEUS;
  const hav = (a, b) => { const d = Math.PI / 180, s1 = Math.sin((b[0] - a[0]) * d / 2), s2 = Math.sin((b[1] - a[1]) * d / 2); return EARTH * Math.asin(Math.sqrt(s1 * s1 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * s2 * s2)); };
  const vieBts = hav(DIVE_PLACES.Vienna, DIVE_PLACES.Bratislava);
  const exonic = ALB_EXONS.exons.reduce((s, e) => s + e[1] - e[0] + 1, 0);
  return {
    // ---- sizes (metres across: a level's L is log10 of its size key, DIVE_LKEY in src/sets/dive.js)
    size_earth: { n: EARTH, text: '12,742 km', say: 'twelve thousand seven hundred kilometres', src: 'mean diameter of the Earth (IUGG mean radius 6,371.0 km; NASA Earth fact sheet)', unchecked: U },
    size_city: { n: 3.0e4, text: 'about 30 km', say: 'thirty kilometres', src: 'Vienna, 415 km² (Statistik Austria): about 30 km at its widest, east to west', unchecked: U },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', unchecked: U },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', unchecked: U },
    size_lobule: { n: 1.0e-3, text: 'about 1 mm', say: 'about a millimetre', src: 'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)' },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'twenty-five thousandths of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', unchecked: U },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', unchecked: U },
    size_nucleus: { n: NUCLEUS, text: 'about 8 µm', say: 'less than a hundredth of a millimetre', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', unchecked: U },
    size_helix: { n: HELIX, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; Drew and Dickerson 1981, PDB 1BNA)' },
    // ---- the dive's frame sizes (src/SPEC.md, sections 3 and 5): each level's unit ball; drawing sizes, never shown
    size_region: { n: 1.26e6, text: 'about 1,300 km', src: 'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)', illustrative: true },
    size_park: { n: 1.0e3, text: 'about 1 km', src: 'the stretch of park about the meadow drawn as one level', illustrative: true },
    size_picnic: { n: 10, text: 'about 10 m', src: 'the blanket and the people about it drawn as one level', illustrative: true },
    size_chromatin_view: { n: 2.5e-7, text: 'about 250 nm', src: 'the stretch of chromatin drawn as one level (a sketch)', illustrative: true },
    size_helix_view: { n: 1.26e-8, text: 'about 13 nm', src: 'the stretch of DNA drawn as one level: a nucleosome and the bare promoter', illustrative: true },
    decades: { n: Math.log10(EARTH / HELIX), text: `about ${Math.round(Math.log10(EARTH / HELIX))} powers of ten`, say: 'sixteen powers of ten', src: 'computed: log10 of the Earth\'s width over the double helix\'s (size_earth / size_helix)' },
    // ---- 1 the Earth
    n_people: { n: 8.3e9, text: 'over 8 billion people', say: 'more than eight billion', src: 'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026', unchecked: U },
    // ---- 2 a river in Europe
    danube_len: { n: 2.85e6, text: 'about 2,850 km', src: 'the Danube, 2,857 km (ICPDR, the International Commission for the Protection of the Danube River)', unchecked: U },
    danube_countries: { n: 10, text: '10 countries', say: 'ten countries', src: 'Germany, Austria, Slovakia, Hungary, Croatia, Serbia, Romania, Bulgaria, Moldova, Ukraine (ICPDR: more than any other river)', unchecked: U },
    alps_arc: { n: 1.2e6, text: 'about 1,200 km', src: 'the Alps\' arc from Nice to Vienna, about 1,200 km (Britannica)', unchecked: U },
    vie_bts: { n: vieBts, text: `about ${Math.round(vieBts / 5e3) * 5} km`, src: 'computed: the great circle between Vienna\'s and Bratislava\'s centres (Natural Earth\'s populated places)' },
    // ---- 3 the city
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'two million', src: 'Statistik Austria: about 2.0 million (2,028,399 on 1 January 2025)', unchecked: U },
    size_city_area: { n: 4.15e8, text: 'about 415 km²', src: 'Vienna\'s area, 414.9 km² (Statistik Austria)', unchecked: U },
    ring_len: { n: 5.3e3, text: 'about 5 km', src: 'the Ringstrasse round the old town, about 5.3 km (wien.gv.at)', unchecked: U },
    // ---- 4 a park, one person
    wheel_h: { n: 65, text: 'about 65 m', say: 'sixty-five metres', src: 'the Giant Ferris Wheel in the Prater (1897), 64.75 m (wien.gv.at; Wiener Riesenrad)', unchecked: U },
    park_area: { n: 6.0e6, text: 'about 6 km²', src: 'the Prater, about 6 km² (to be checked: wien.gv.at gives the green Prater as about 6 km²)', unchecked: U },
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016, 14:e1002533 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023: about 36 trillion (man), 28 (woman)' },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)', unchecked: U },
    n_organs: { n: 80, text: 'about 80', src: 'a common count of named organs (78 in some lists): a convention that depends on who counts; never spoken', illustrative: true, unchecked: U },
    // ---- 5 through the skin
    skin_area: { n: 1.8, text: 'about 1.8 m²', say: 'nearly two square metres', src: 'an adult\'s skin, 1.5 to 2 m² (physiology texts)', unchecked: U },
    skin_mass: { n: 4, text: 'about 4 kg', src: 'an adult\'s skin without the fat under it, 3.5 to 5 kg (textbooks vary)', illustrative: true, unchecked: U },
    epidermis: { n: 1.0e-4, text: 'about 0.1 mm', src: 'the epidermis, 0.05 to 1.5 mm, about 0.1 mm over the belly (histology texts)', unchecked: U },
    dermis: { n: 2.0e-3, text: 'about 2 mm', src: 'the dermis, 1 to 4 mm (histology texts)', unchecked: U },
    wall_depth: { n: 0.06, text: 'about 6 cm', src: 'skin to liver under the right ribs in a lean adult (drawn; it varies widely)', illustrative: true, unchecked: U },
    // ---- 6 the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'a kilo and a half', src: 'adult liver mass (anatomy texts)', unchecked: U },
    liver_lpm: { n: 1.5, text: 'about 1.5 litres a minute', say: 'a litre and a half', src: 'hepatic blood flow, about 1.5 l a minute (Guyton and Hall, Textbook of Medical Physiology)', unchecked: U },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood the heart pumps', say: 'a quarter of the blood your heart pumps', src: 'hepatic blood flow, 25 to 30 % of cardiac output (physiology texts)', unchecked: U },
    // ---- 7 lobules (no count is said: Guyton and Hall give 50,000 to 100,000, counts by volume near a million)
    n_lobules: { n: 1.0e5, text: 'tens of thousands or more (no agreed count)', src: 'lobules in a human liver: 50,000 to 100,000 (Guyton and Hall), near a million by volume; in people the lobule\'s edges are a convention: never spoken', illustrative: true, unchecked: U },
    // ---- 8 among the cells
    n_hepatocytes: { n: 2.4e11, text: 'about 240 billion', say: 'around a quarter of a trillion', src: 'hepatocytes in an adult liver (Sender, Fuchs and Milo 2016, the table of cell counts)', unchecked: U },
    hair: { n: 7.0e-5, text: 'about 0.07 mm', src: 'a human hair, 0.02 to 0.18 mm, about 0.07 mm typical', unchecked: U },
    eye_limit: { n: 1.0e-4, text: 'about 0.1 mm', say: 'a tenth of a millimetre', src: 'the smallest thing the naked eye can make out at reading distance (about one minute of arc at 25 cm: 0.07 to 0.1 mm)', unchecked: U },
    rbc: { n: 8.0e-6, text: 'about 8 µm (2 µm thick)', src: 'a red blood cell, a disc 7 to 8 µm across and about 2 µm thick (haematology texts)', unchecked: U },
    sinusoid: { n: 1.0e-5, text: 'about 10 µm', src: 'a liver sinusoid, 7 to 15 µm wide (histology texts)', unchecked: U },
    // ---- 9 inside one cell
    n_mito: { n: 1700, text: 'about 1,000 to 2,000', say: 'well over a thousand', src: 'mitochondria in a hepatocyte: about 1,700 (Alberts, Molecular Biology of the Cell, the liver cell\'s table)', unchecked: U },
    mito_share: { n: 0.22, text: 'about a fifth of the cell', src: 'mitochondria\'s share of a liver cell\'s volume, 22 % (Alberts, the liver cell\'s table)', unchecked: U },
    nucleus_share: { n: 0.06, text: 'about 6 % of the cell', src: 'the nucleus\'s share of a liver cell\'s volume, 6 % (Alberts, the liver cell\'s table)', unchecked: U },
    n_protein_molecules: { n: 1.0e10, text: 'about ten billion', say: 'billions', src: 'protein molecules in a liver cell: about 2 to 4 million per cubic micrometre (Milo 2013, BioEssays 35:1050) times a liver cell\'s volume (illustrative)', illustrative: true, unchecked: U },
    // ---- 10 the nucleus
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)', unchecked: U },
    pore_w: { n: 1.2e-7, text: 'about 120 nm', src: 'a nuclear pore complex, about 120 nm across (Alberts; Mosalaganti et al. 2022, Science 376:eabm9506)', unchecked: U },
    pore_kinds: { n: 30, text: 'about 30 kinds of protein', src: 'nucleoporins, about 30 kinds (Alberts; Mosalaganti et al. 2022)', unchecked: U },
    envelope_gap: { n: 4.0e-8, text: 'about 40 nm', src: 'the space between the envelope\'s two membranes, 20 to 40 nm (cell biology texts)', unchecked: U },
    light_limit: { n: 2.0e-7, text: 'about 200 nm', src: 'the limit of a light microscope, d = λ / 2NA (Abbe 1873): about 200 nm for visible light', unchecked: U },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype' },
    chr4_edge: { n: 1, text: 'usually near the edge (a tendency)', src: 'gene-poor chromosomes tend to the nuclear edge (Croft et al. 1999, J Cell Biol 145:1119; Cremer and Cremer 2001, Nat Rev Genet 2:292); gene-poor chromosomes in general toward the periphery in lymphoblasts and fibroblasts (Boyle et al. 2001, Hum Mol Genet 10:211); chromosome 4, gene-poor, by inference', illustrative: true, unchecked: U },
    chr4_bp: { n: CHROM_BP[3], text: `${fmt(CHROM_BP[3] / 1e6)} million letters`, src: `chromosome 4: ${fmt(CHROM_BP[3])} letters (GRCh38, Ensembl 116)` },
    n_bp_diploid: { n: bp2, text: `about ${(bp2 / 1e9).toFixed(1)} billion letters`, say: 'six billion', src: 'computed: the reference genome\'s chromosomes 1 to 22 twice, X and Y once (GRCh38, Ensembl 116)' },
    dna_length: { n: dnaLen, text: `about ${Math.round(dnaLen)} m`, say: 'two metres', src: 'computed: n_bp_diploid letters at 0.34 nm each (dna_rise)' },
    tennis_ball: { n: BALL, text: 'about 6.7 cm', src: 'a tennis ball, 6.54 to 6.86 cm (ITF Rules of Tennis, appendix I)', unchecked: U },
    thread_ball: { n: thread, text: `about ${Math.round(thread / 1e3)} km of thread in a tennis ball`, say: 'well over ten kilometres of fine thread', src: 'computed: dna_length scaled by a tennis ball over the nucleus (tennis_ball / size_nucleus); Alberts\' image, with its own sizes, says about 40 km', illustrative: true },
    // ---- 11 chromatin
    loops_n: { n: 1.0e4, text: 'about 10,000 loops', say: 'about ten thousand', src: 'loops anchored by CTCF in a human cell, about 10,000 (Rao et al. 2014, Cell 159:1665)', unchecked: U },
    loop_bp: { n: 1.85e5, text: 'about 185,000 letters', src: 'a loop\'s median length, 185 kb (Rao et al. 2014)', unchecked: U },
    tad_bp: { n: 1.0e6, text: '100,000 to a million letters', src: 'a topologically associating domain, 100 kb to 1 Mb (Dixon et al. 2012, Nature 485:376)', unchecked: U },
    n_nucleosomes: { n: nNuc, text: `about ${Math.round(nNuc / 1e6)} million`, say: 'about thirty million', src: 'computed: n_bp_diploid letters at one nucleosome per about 200 (a repeat of 147 wrapped and about 50 of linker)', illustrative: true },
    nuc_bp: { n: 147, text: '147 letters', src: 'DNA wrapped round one nucleosome (Luger et al. 1997, Nature 389:251, PDB 1AOI)' },
    nuc_turns: { n: 1.65, text: '1.65 turns', say: 'not quite twice', src: 'DNA round one nucleosome: about 1.65 left-handed turns (Luger et al. 1997)' },
    nuc_w: { n: 1.1e-8, text: 'about 11 nm', src: 'a nucleosome, about 11 nm across (Luger et al. 1997)' },
    nuc_h: { n: 5.7e-9, text: 'about 6 nm', src: 'a nucleosome, about 5.7 nm high (Luger et al. 1997)' },
    // ---- 12 the double helix
    dna_rise: { n: RISE, text: '0.34 nm a letter', src: 'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)', unchecked: U },
    dna_bp_turn: { n: 10.5, text: '10.5 letters a turn', src: 'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979, PNAS 76:200)' },
    groove_major: { n: 2.2e-9, text: 'about 2.2 nm', src: 'B-DNA\'s major groove, about 2.2 nm wide (structure texts)', unchecked: U },
    groove_minor: { n: 1.2e-9, text: 'about 1.2 nm', src: 'B-DNA\'s minor groove, about 1.2 nm wide (structure texts)', unchecked: U },
    alb_plasma: { n: 0.5, text: 'about half the protein in blood plasma', src: 'albumin, about 35 to 50 g/l, about half of plasma protein (Levitt and Levitt 2016, Int J Gen Med 9:229)', unchecked: U },
    alb_daily: { n: 12.5, text: '10 to 15 g a day', src: 'albumin made by the liver each day (Levitt and Levitt 2016)', unchecked: U },
    alb_exons: { n: ALB_EXONS.exons.length, text: `${ALB_EXONS.exons.length} exons`, src: `ALB's canonical transcript ${ALB_EXONS.transcript} (Ensembl ${ALB_EXONS.release}, ${ALB_EXONS.assembly})` },
    alb_mrna: { n: exonic, text: `${fmt(exonic)} letters`, src: `the exons of ${ALB_EXONS.transcript} joined (Ensembl ${ALB_EXONS.release})` },
    alb_aa: { n: ALB_EXONS.aa, text: `${ALB_EXONS.aa} amino acids`, src: `preproalbumin, ${ALB_EXONS.transcript}'s protein (Ensembl ${ALB_EXONS.release}); the mature albumin is 585` },
    alb_gene_len: { n: ALB_EXONS.end - ALB_EXONS.start + 1, text: `${fmt(ALB_EXONS.end - ALB_EXONS.start + 1)} letters`, src: `ALB from its start to its end (${ALB_EXONS.transcript}, Ensembl ${ALB_EXONS.release})` },
  };
})();
