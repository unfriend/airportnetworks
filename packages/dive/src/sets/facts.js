// STUB (WP0): a copy of zoom's facts.js (packages/zoom/src/sets/facts.js, 2 December 2026) with the dive's frame sizes and
// ALB_EXONS added; the facts builder (WP2) corrects and extends it from src/SPEC.md, section 9. Until then the zoom's
// ATP5F1A table stays (its FACTS entries are computed from it).
// Every number the story speaks or shows (src/SPEC.md, "Numbers"): FACTS[key] = { n, text, say, src, illustrative,
// memory }. n is the number itself (sizes in metres, counts as counts); text is how the panel and the read-out show it
// (a short phrase: the panel puts it inside its sentences); say is how the voice says it, where that differs; src is
// where it comes from; illustrative is true for a number that is a rough guide or a convention, not a measurement;
// memory is true where the facts checker (1 December 2026) gave it from memory or a search summary without fetching the
// source. No set types a number of its own: it reads FACTS[key].n or .text.
// The checked table (1 December 2026): the gene (ATP5F1A_EXONS below), the other ATP synthase genes and the chromosome
// lengths were fetched live from Ensembl's REST service (release 116, GRCh38); UniProt P25705's transit peptide was
// fetched; the papers named with a PMID or DOI were confirmed by search. The sizes of the Earth, the city, a person, the
// liver, a mitochondrion, a nucleus and the two drawn sizes (chromatin, the gene's coil) were not in the checker's table:
// they are marked memory.
// ATP5F1A's exons, from public annotation: Ensembl REST, release 116, GRCh38 (fetched 1 December 2026). The gene is on
// the minus strand of chromosome 18, so its first exon has the highest coordinates: exons in reading order (exon 1
// first), each [start, end] in 1-based genomic coordinates. tss: where the transcript starts (its exon 1's end); cds:
// the coding part, genomic [low, high] (the ATG at the high end); aa: the precursor's length; mts: its targeting tag
// (UniProt P25705, transit peptide 1 to 43). seq: the gene's own strand from 40 letters before the start to 100 after
// (Ensembl REST, 18:46098197..46098336:-1), for the close view's coloured rungs: letter i is at tss - 40 + i in the
// transcript's direction; its ATG is letters 105 to 107.
const ATP5F1A_EXONS = {
  gene: 'ATP5F1A', gene_id: 'ENSG00000152234', assembly: 'GRCh38', release: 116, chrom: '18', band: 'q21.1', strand: -1,
  start: 46080248, end: 46104334, transcript: 'ENST00000398752.11', tss: 46098296,
  exons: [[46098172, 46098296], [46095053, 46095131], [46091682, 46091851], [46089823, 46089996], [46089566, 46089732],
    [46088109, 46088257], [46087341, 46087492], [46087008, 46087232], [46086387, 46086494], [46086113, 46086257],
    [46084504, 46084654], [46080248, 46084363]],
  cds: [46084282, 46098231], aa: 553, mts: 43,
  seq: { from: -40, s: 'TCAGGTGGGCCGGCTGTCTTGACCTTCTTTGCGGCTCGGCCATTTTGTCCCAGTCAGTCCGGAGGCTGCGGCTGCAGAAGTACCGCCTGCGGAGTAACTGCAAAGATGCTGTCCGTGCGCGTTGCTGCGGCCGTGGTCCG' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000398752 and sequence 18:46098197..46098336:-1',
};
// ALB, the albumin gene (src/SPEC.md, section 9): Ensembl REST release 116, GRCh38, fetched 2 December 2026 (the facts
// builder re-fetches it once to confirm). Plus strand of chromosome 4 (q13.3); exons [start, end] in 1-based genomic
// coordinates; seq: 4:73404247..73404406, letter 40 the transcript's start (the dive's focus), "TATATTA" at 10 to 16,
// the ATG at 81 to 83. Reference genome only: no variant or patient sequence.
const ALB_EXONS = {
  gene: 'ALB', gene_id: 'ENSG00000163631', assembly: 'GRCh38', release: 116, chrom: '4', band: 'q13.3', strand: 1,
  start: 73404287, end: 73421482, transcript: 'ENST00000295897.9', tss: 73404287, atg: 73404328,
  exons: [[73404287, 73404406], [73405116, 73405173], [73406629, 73406761], [73408594, 73408805], [73409355, 73409487],
    [73410312, 73410409], [73411996, 73412125], [73413420, 73413634], [73415035, 73415167], [73416256, 73416353],
    [73417531, 73417669], [73418088, 73418311], [73419507, 73419639], [73420254, 73420321], [73421092, 73421482]],
  seq: { from: -40, focus: 40, tata: [10, 16], atg: [81, 83], s: 'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 and sequence 4:73404247..73404406:1',
};
// GRCh38 chromosome lengths in letters (Ensembl 116), 1 to 22, X, Y: for any set that sizes chromosomes from data
const CHROM_BP = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422,
  135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468,
  156040895, 57227415];
const FACTS = (() => {
  const M = true;   // (memory: not fetched)
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  // ATP5F1A, from the exon table below (computed, not typed)
  const G = ATP5F1A_EXONS, ex = G.exons, txLen = ex[0][1] - ex[ex.length - 1][0] + 1, geneLen = G.end - G.start + 1;
  const exonic = ex.reduce((s, e) => s + e[1] - e[0] + 1, 0);
  const coding = ex.reduce((s, e) => s + Math.max(0, Math.min(e[1], G.cds[1]) - Math.max(e[0], G.cds[0]) + 1), 0);
  return {
    // ---- sizes (metres across: the ladder's L is log10 of these, src/sets/zoom.js)
    size_earth: { n: 1.2742e7, text: '12,742 km', say: 'twelve thousand kilometres', src: 'mean diameter of the Earth (IUGG mean radius 6,371 km)', memory: M },
    size_city: { n: 3.0e4, text: 'about 30 km', src: 'Vienna, about 415 km² (Statistik Austria): roughly 30 km across', memory: M },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', memory: M },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', memory: M },
    size_lobule: { n: 1.0e-3, text: 'about 1 mm', say: 'about a millimetre', src: 'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)' },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'a fortieth of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', memory: M },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', memory: M },
    size_atp: { n: 2.0e-8, text: 'about 20 nm', say: 'twenty millionths of a millimetre', src: 'ATP synthase, about 20 nm tall with its stalk (cryo-EM structures; Walker and colleagues, eLife 2015, doi 10.7554/eLife.10180)', memory: M },
    size_nucleus: { n: 8.5e-6, text: 'about 8 µm', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', memory: M },
    size_chromatin: { n: 1.0e-6, text: 'about 1 µm', src: 'a stretch of a chromosome territory (drawn: a sketch)', illustrative: true, memory: M },
    size_helix: { n: 2.0e-9, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; structures in the PDB)' },
    size_gene: { n: 5.0e-7, text: 'about 0.5 µm, coiled', src: 'the gene\'s DNA (about 6 µm long stretched out) laid in a loose coil for the picture (drawn)', illustrative: true },
    // ---- the dive's frame sizes (src/SPEC.md, sections 3 and 5): each level's unit ball, log10 of it its L (drawing
    // sizes, not numbers shown; the facts builder may give them better sources)
    size_region: { n: 1.26e6, text: 'about 1,300 km', src: 'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)', illustrative: true, unchecked: true },
    size_park: { n: 1.0e3, text: 'about 1 km', src: 'the stretch of park about the meadow drawn as one level', illustrative: true, unchecked: true },
    size_picnic: { n: 10, text: 'about 10 m', src: 'the blanket and the people about it drawn as one level', illustrative: true, unchecked: true },
    size_chromatin_view: { n: 2.5e-7, text: 'about 250 nm', src: 'the stretch of chromatin drawn as one level (a sketch)', illustrative: true, unchecked: true },
    size_helix_view: { n: 1.26e-8, text: 'about 13 nm', src: 'the stretch of DNA drawn as one level: a nucleosome and the bare promoter', illustrative: true, unchecked: true },
    // ---- the Earth and the city
    n_people: { n: 8.3e9, text: 'over 8 billion people', say: 'more than eight billion', src: 'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026', memory: M },
    n_friends: { n: 150, text: '150 (roughly 100 to 250)', say: 'about a hundred and fifty', src: 'Dunbar\'s number, stable relationships (Dunbar 1992, J Hum Evol 22:469): a rough guide', illustrative: true },
    n_close: { n: 5, text: 'about 5', say: 'five', src: 'the innermost circle of close ties (Dunbar\'s circles)', illustrative: true, memory: M },
    n_handshakes: { n: 4.57, text: 'about 4.6 (3.6 people in between)', say: 'a handful', src: 'Facebook 2016 (Edunov, Diuk, Filiz, Bhagat and Burke, research blog; 1.59 billion users): 4.57 steps on average, 3.57 people in between; Travers and Milgram 1969 (Sociometry 32:425): about 5 to 6 in the chains that arrived. "Six degrees" is the popular version', illustrative: true },
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'about two million', src: 'Statistik Austria: about 2.0 million in 2024', memory: M },
    // ---- the person
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023 (doi 10.1073/pnas.2303077120): about 36 trillion (man), 28 (woman), 17 (child)' },
    n_bacteria: { n: 3.8e13, text: 'about 38 trillion bacteria', say: 'roughly as many', src: 'Sender, Fuchs and Milo, PLoS Biol 2016: about 1.3 bacteria to each human cell' },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)', memory: M },
    n_organs: { n: 80, text: 'about 80', say: 'some eighty', src: 'a common count of named organs (78 in some lists): a convention that depends on who counts', illustrative: true, memory: M },
    // ---- the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'about a kilo and a half', src: 'adult liver mass (anatomy texts)' },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood the heart pumps', say: 'a quarter of the blood your heart pumps', src: 'hepatic blood flow, about 1.5 of the heart\'s 5 litres a minute: 25 to 30 % of cardiac output (physiology texts)', memory: M },
    n_lobules: { n: 1.0e6, text: 'roughly a million', say: 'about a million, depending on how you count', src: 'lobules in a human liver: older texts give 50,000 to 100,000, others about a million; in people the lobule\'s edges are a convention (not confirmed by a source here)', illustrative: true, memory: M },
    n_hepatocytes: { n: 2.0e11, text: 'about 200 billion', say: 'around two hundred billion', src: 'hepatocytes in an adult liver (an estimate; not sourced here)', illustrative: true, memory: M },
    // ---- the cell
    n_protein_molecules: { n: 1.0e9, text: 'billions', say: 'billions', src: 'protein molecules in a typical mammalian cell, about 10⁹ (Milo and Phillips, Cell Biology by the Numbers)', memory: M },
    n_protein_kinds: { n: 1.0e4, text: 'about 10,000 kinds', say: 'about ten thousand', src: 'proteins expressed in one cell type (proteomics: Beck 2011, Schwanhäusser 2011)', memory: M },
    n_mito: { n: 1500, text: 'about 1,000 to 2,000', say: 'a thousand or two', src: 'mitochondria in a hepatocyte (widely cited; 500 to 4,000 in other counts)', memory: M },
    // ---- the mitochondrion and the machine
    mtdna_bp: { n: 16569, text: '16,569 letters', src: 'the human mitochondrial genome (Anderson 1981; Andrews 1999, the revised Cambridge Reference Sequence; length as in Ensembl)' },
    mtdna_genes: { n: 37, text: '37 genes (13 proteins, 22 tRNAs, 2 rRNAs)', src: 'the human mitochondrial genome (Anderson 1981; Andrews 1999)' },
    n_atp_per_mito: { n: 3000, text: 'thousands (a rough estimate)', say: 'thousands', src: 'ATP synthases in one mitochondrion: no sourced number found; a rough guide only', illustrative: true },
    atp_rate: { n: 100, text: 'up to about 100 turns a second', say: 'up to about a hundred times a second', src: 'the central stalk\'s rotation, about 100 a second (Walker and colleagues, eLife 2015, doi 10.7554/eLife.10180): a laboratory maximum' },
    atp_per_turn: { n: 3, text: '3 ATP a turn', say: 'three', src: 'one ATP at each of the three catalytic sites per turn (Boyer)' },
    atp_protons_turn: { n: 8, text: '8 protons a turn', say: 'eight', src: 'the mammalian c-ring has 8 subunits (Walker and colleagues, eLife 2015)' },
    atp_daily: { n: 1, text: 'about your own body weight a day', say: 'about your own body weight', src: 'ATP turned over each day, roughly 50 to 70 kg (Rich 2003, Nature)', memory: M },
    n_atp_chains: { n: 29, text: 'about 29 to 31 chains', say: 'about thirty', src: 'mammalian ATP synthase: about 29 to 31 chains of 17 to 18 kinds (cryo-EM structures; the count was not confirmed here); F1 is alpha3 beta3 gamma delta epsilon', memory: M },
    n_atp_mt_genes: { n: 2, text: '2 (MT-ATP6, MT-ATP8)', say: 'two', src: 'subunits a (MT-ATP6) and A6L (MT-ATP8), coded by mitochondrial DNA (mtDNA 8,527 to 9,207 and 8,366 to 8,572, overlapping; Ensembl)' },
    // ---- the nucleus and the DNA
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)' },
    dna_length: { n: 2, text: 'about 2 m', say: 'two metres', src: 'the DNA of one diploid nucleus laid end to end (6.4 billion letters at 0.34 nm each)' },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype' },
    chr18_mb: { n: 80.4, text: '80 million letters', src: 'chromosome 18: 80,373,285 letters (GRCh38, Ensembl); 17th of 24 by size, gene-poor' },
    chr18_edge: { n: 1, text: 'usually near the edge (a tendency)', src: 'Croft and colleagues 1999, J Cell Biol 145:1119 (PMC2133153): chromosome 18 tends to the nuclear edge, 19 to the middle' },
    n_nucleosomes: { n: 3.0e7, text: 'about 30 million', say: 'about thirty million', src: 'nucleosomes in a diploid nucleus: 6.4 billion letters at one per about 200 (an estimate)', illustrative: true },
    nuc_turns: { n: 1.65, text: '1.65 turns', src: 'DNA wrapped round one nucleosome: 147 letters in about 1.65 left-handed turns (Luger and colleagues, Nature 1997)', memory: M },
    dna_rise: { n: 3.4e-10, text: '0.34 nm a letter', src: 'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)', memory: M },
    dna_bp_turn: { n: 10.5, text: '10.5 letters a turn', src: 'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979)', memory: M },
    n_bp_diploid: { n: 6.4e9, text: 'about 6.4 billion letters', say: 'six billion', src: 'base pairs in a diploid human nucleus, 6.2 to 6.4 billion' },
    // ---- the gene (computed from ATP5F1A_EXONS)
    atp5f1a_len: { n: txLen, text: `${fmt(txLen)} letters`, say: 'about eighteen thousand', src: `ATP5F1A's main transcript, ${G.transcript} (Ensembl ${G.release}, ${G.assembly}); the gene with every variant spans ${fmt(geneLen)}` },
    atp5f1a_gene_len: { n: geneLen, text: `${fmt(geneLen)} letters`, src: `ATP5F1A (${G.gene_id}), every transcript (Ensembl ${G.release})` },
    atp5f1a_exons: { n: ex.length, text: `${ex.length} exons`, say: 'twelve', src: `${G.transcript}, Ensembl's canonical transcript (MANE Select, NM_004046: from memory); the variant ENST00000282050 has one more, in the part before the recipe` },
    atp5f1a_mrna: { n: exonic, text: `${fmt(exonic)} letters`, src: `the exons of ${G.transcript} joined (Ensembl ${G.release})` },
    atp5f1a_coding: { n: coding, text: `${fmt(coding)} letters`, src: `the coding part of ${G.transcript}: ${G.aa} amino acids and a stop, 3 letters each` },
    atp5f1a_aa: { n: G.aa, text: `${G.aa} amino acids`, say: 'about five hundred and fifty', src: 'UniProt P25705 (ATPA_HUMAN), the precursor' },
    atp5f1a_mts: { n: G.mts, text: `the first ${G.mts}`, say: 'the first forty-three', src: 'UniProt P25705: transit peptide 1 to 43, the delivery tag cut off in the mitochondrion' },
    atp5f1a_mature: { n: G.aa - G.mts, text: `${G.aa - G.mts} amino acids`, src: 'UniProt P25705: the chain after its tag is cut off' },
    n_coding_genes: { n: 19442, text: 'about 19,400', say: 'nearly twenty thousand', src: 'protein-coding genes, GENCODE release 50 (48: 19,435)' },
    coding_share: { n: 0.012, text: 'about 1.2 %', say: 'just over one per cent', src: 'share of the genome in protein-coding exons, about 1.2 to 1.5 %', memory: M },
    n_ribosomes: { n: 1.0e7, text: 'about 10 million', say: 'ten million', src: 'ribosomes in a HeLa cell, about 9.5 million (BioNumbers, 1977); a rough guide for a liver cell', illustrative: true },
    // ---- the model of the machine (lbi's atp.js: its parts are counted from the set at load, not here)
  };
})();
