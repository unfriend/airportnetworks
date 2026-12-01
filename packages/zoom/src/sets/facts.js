// Every number the story speaks or shows (src/SPEC.md, "Numbers"): FACTS[key] = { n, text, say, src, illustrative,
// unchecked }. n is the number itself (sizes in metres, counts as counts); text is how the panel and the read-out show it;
// say is how the voice says it, where that differs; src is where it comes from; illustrative is true for a number that is a
// rough guide, not a measurement (the handshakes); unchecked is true until the facts checker's verified table replaces
// the entry (the gene builder puts that table in). No set types a number of its own: it reads FACTS[key].n or .text.
// PLACEHOLDERS: every entry below is marked unchecked: the first table was written from memory by the foundation
// builder, to be replaced by the checked one. Do not quote any of them as checked until then.
const FACTS = (() => {
  const U = true;   // (unchecked: a placeholder)
  return {
    // ---- sizes (metres across: the ladder's L is log10 of these, src/sets/zoom.js)
    size_earth: { n: 1.2742e7, text: '12,742 km', say: 'twelve thousand kilometres', src: 'mean diameter of the Earth (IUGG)', unchecked: U },
    size_city: { n: 3.0e4, text: 'about 30 km', src: 'Vienna, about 415 km² (Statistik Austria): roughly 30 km across', unchecked: U },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', unchecked: U },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', unchecked: U },
    size_lobule: { n: 1.0e-3, text: '1 mm', say: 'about a millimetre', src: 'a liver lobule, about 1 mm across (histology texts)', unchecked: U },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'a fortieth of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', unchecked: U },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', unchecked: U },
    size_atp: { n: 2.0e-8, text: '20 nm', say: 'twenty millionths of a millimetre', src: 'ATP synthase, about 20 to 25 nm tall with its stalk (structures in the PDB)', unchecked: U },
    size_nucleus: { n: 8.5e-6, text: 'about 8 µm', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', unchecked: U },
    size_chromatin: { n: 1.0e-6, text: 'about 1 µm', src: 'a stretch of a chromosome territory (drawn: a sketch)', illustrative: true, unchecked: U },
    size_helix: { n: 2.0e-9, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; structures in the PDB)', unchecked: U },
    size_gene: { n: 5.0e-7, text: 'about 0.5 µm coiled', src: 'the gene\'s DNA laid in a loose coil for the picture (drawn)', illustrative: true, unchecked: U },
    // ---- the Earth and the city
    n_people: { n: 8.1e9, text: 'about 8 billion people', say: 'eight billion', src: 'UN World Population Prospects 2024', unchecked: U },
    n_friends: { n: 150, text: 'about 150', say: 'about a hundred and fifty', src: 'Dunbar\'s number (Dunbar 1992; Hill and Dunbar 2003): a rough guide', illustrative: true, unchecked: U },
    n_handshakes: { n: 6, text: 'a handful (about six)', say: 'a handful', src: 'small-world studies (Milgram 1967; Dodds et al. 2003: about 5 to 7 steps)', illustrative: true, unchecked: U },
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'about two million', src: 'Statistik Austria, 2024', unchecked: U },
    // ---- the person
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016', unchecked: U },
    n_bacteria: { n: 3.8e13, text: 'about 38 trillion bacteria', say: 'roughly as many', src: 'Sender, Fuchs and Milo, PLoS Biol 2016', unchecked: U },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016)', unchecked: U },
    n_organs: { n: 80, text: 'about 80', say: 'some eighty', src: 'a common count of named organs (it depends on what is counted)', illustrative: true, unchecked: U },
    // ---- the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'about a kilo and a half', src: 'adult liver mass (anatomy texts)', unchecked: U },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood each minute', say: 'a quarter', src: 'hepatic blood flow, about 25 % of cardiac output (physiology texts)', unchecked: U },
    n_lobules: { n: 1.0e6, text: 'about a million', say: 'around a million', src: 'lobules in a human liver (histology texts)', unchecked: U },
    n_hepatocytes: { n: 2.0e11, text: 'about 200 billion', say: 'some two hundred billion', src: 'hepatocytes in an adult liver (estimates of 1 to 3 × 10¹¹)', unchecked: U },
    // ---- the cell
    n_protein_molecules: { n: 5.0e9, text: 'billions', say: 'billions', src: 'protein molecules in a mammalian cell, of the order of 10⁹ to 10¹⁰ (Milo 2013)', unchecked: U },
    n_protein_kinds: { n: 1.0e4, text: 'about 10,000 kinds', say: 'about ten thousand', src: 'proteins detected in one cell type (proteomics)', unchecked: U },
    n_mito: { n: 1500, text: 'about 1,000 to 2,000', say: 'a thousand or two', src: 'mitochondria in a hepatocyte (stereology)', unchecked: U },
    // ---- the mitochondrion and the machine
    mtdna_bp: { n: 16569, text: '16,569 letters', src: 'the human mitochondrial genome (revised Cambridge Reference Sequence)', unchecked: U },
    n_atp_per_mito: { n: 3000, text: 'thousands', say: 'thousands', src: 'ATP synthases in one mitochondrion (a rough guide)', illustrative: true, unchecked: U },
    atp_rate: { n: 100, text: 'about 100 turns a second', say: 'a hundred times a second', src: 'rotation rate at full speed, measured in the laboratory', unchecked: U },
    atp_per_turn: { n: 3, text: '3 ATP a turn', say: 'three', src: 'one ATP at each of the three catalytic sites per turn (Boyer)', unchecked: U },
    atp_daily: { n: 1, text: 'about your body weight a day', say: 'about your own body weight', src: 'ATP turned over each day (physiology texts: tens of kilograms)', unchecked: U },
    n_atp_chains: { n: 29, text: 'about 29 chains', say: 'about thirty', src: 'subunits of the human ATP synthase (cryo-EM structures)', unchecked: U },
    n_atp_mt_genes: { n: 2, text: '2 (MT-ATP6, MT-ATP8)', say: 'two', src: 'ATP synthase subunits coded by mitochondrial DNA', unchecked: U },
    // ---- the nucleus and the DNA
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a mammalian nucleus (about 2,000 to 5,000)', unchecked: U },
    dna_length: { n: 2, text: 'about 2 m', say: 'two metres', src: 'the DNA of one diploid nucleus laid end to end', unchecked: U },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype', unchecked: U },
    chr18_mb: { n: 80.4, text: '80 million letters', src: 'chromosome 18, GRCh38', unchecked: U },
    n_nucleosomes: { n: 3.0e7, text: 'about 30 million', say: 'thirty million', src: 'nucleosomes in a diploid nucleus (one per about 200 letters)', unchecked: U },
    n_bp_diploid: { n: 6.2e9, text: 'about 6 billion letters', say: 'six billion', src: 'base pairs in a diploid human genome', unchecked: U },
    // ---- the gene
    atp5f1a_len: { n: 2.0e4, text: 'about 20,000 letters', say: 'about twenty thousand', src: 'ATP5F1A, NCBI Gene 498 / Ensembl (to check)', unchecked: U },
    atp5f1a_exons: { n: 13, text: '13 exons', say: 'thirteen', src: 'ATP5F1A canonical transcript (to check)', unchecked: U },
    atp5f1a_aa: { n: 553, text: '553 amino acids', say: 'about five hundred and fifty', src: 'UniProt P25705 (ATPA_HUMAN), precursor', unchecked: U },
    n_coding_genes: { n: 2.0e4, text: 'about 20,000', say: 'about twenty thousand', src: 'protein-coding genes (GENCODE)', unchecked: U },
    coding_share: { n: 0.012, text: 'just over 1 %', say: 'just over one per cent', src: 'share of the genome in protein-coding exons', unchecked: U },
    n_ribosomes: { n: 1.0e7, text: 'about 10 million', say: 'ten million', src: 'ribosomes in a mammalian cell (of the order of 10⁶ to 10⁷)', unchecked: U },
    // ---- the model of the machine (lbi's atp.js: its parts are counted from the set at load, not here)
  };
})();
// ATP5F1A's exons, from public annotation (GRCh38): placeholder until the facts checker's table comes. Shape:
// { assembly, chrom, strand, start, end, exons: [[start, end], ...] (in reading order), src }; null: not yet
const ATP5F1A_EXONS = null;
