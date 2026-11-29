// PATHWAYS: the Pick tab's example pathways (hand-written; the owner, 29 November 2026: "add pathways to ppicell explore
// pick tab with some example pathways"). Each is a textbook pathway's core members by gene symbol, the members beyond
// dispute only, as the textbooks named per pathway draw them (the same genes are in the KEGG map named, a check, not a
// copy). Nothing here is computed: the cell set looks each symbol up in the network on show, and the Pick tab offers a
// pathway only with at least PATHWAY_MIN members in it; how many are there, their links and their places are counted at
// load from the data. key: a short name for the address (&pathway=<key>); short: its button; name: the panel's title;
// gloss: one plain line.
const PATHWAY_MIN = 5;
const PATHWAYS = [
  // Berg, Tymoczko, Gatto and Stryer, Biochemistry (9th ed., 2019), ch. 16: the ten steps and their human enzymes'
  // isoforms (KEGG hsa00010's glycolysis part)
  { key: 'glycolysis', short: 'Glycolysis', name: 'Glycolysis', gloss: 'Ten steps in the cytosol that split a sugar in two and give the cell a little quick energy.',
    genes: ['HK1', 'HK2', 'HK3', 'GCK', 'GPI', 'PFKL', 'PFKM', 'PFKP', 'ALDOA', 'ALDOB', 'ALDOC', 'TPI1', 'GAPDH', 'PGK1', 'PGAM1', 'PGAM2', 'ENO1', 'ENO2', 'ENO3', 'PKM', 'PKLR'] },
  // Berg et al., Biochemistry, ch. 17: the eight steps' enzymes, the NAD-dependent and NADP-dependent isocitrate
  // dehydrogenases of the mitochondrion (KEGG hsa00020)
  { key: 'tca', short: 'Citric acid cycle', name: 'The citric acid cycle', gloss: 'A wheel of reactions inside the mitochondria that strips the last energy from food.',
    genes: ['CS', 'ACO2', 'IDH3A', 'IDH3B', 'IDH3G', 'IDH2', 'OGDH', 'DLST', 'DLD', 'SUCLG1', 'SUCLG2', 'SUCLA2', 'SDHA', 'SDHB', 'SDHC', 'SDHD', 'FH', 'MDH2'] },
  // Alberts et al., Molecular Biology of the Cell (7th ed., 2022), ch. 15: receptor, adaptors, Ras, Raf, MEK, ERK and
  // a transcription factor it switches on (KEGG hsa04010's classical arm)
  { key: 'mapk', short: 'MAPK / ERK', name: 'The MAPK / ERK cascade', gloss: 'A relay of kinases that carries a growth signal from the cell\'s surface to the nucleus.',
    genes: ['EGFR', 'SHC1', 'GRB2', 'SOS1', 'SOS2', 'HRAS', 'KRAS', 'NRAS', 'ARAF', 'BRAF', 'RAF1', 'MAP2K1', 'MAP2K2', 'MAPK1', 'MAPK3', 'ELK1'] },
  // Alberts et al., ch. 15 (PI 3-kinase, PTEN, PDK1, Akt, TSC, Rheb, mTORC1 and mTORC2 and their targets; KEGG hsa04150)
  { key: 'mtor', short: 'PI3K-AKT-mTOR', name: 'PI3K, AKT and mTOR', gloss: 'Weighs growth signals and food, and tells the cell whether to grow.',
    genes: ['PIK3CA', 'PIK3CB', 'PIK3CD', 'PIK3R1', 'PIK3R2', 'PTEN', 'PDPK1', 'AKT1', 'AKT2', 'AKT3', 'TSC1', 'TSC2', 'RHEB', 'MTOR', 'RPTOR', 'MLST8', 'RICTOR', 'RPS6KB1', 'EIF4EBP1'] },
  // Alberts et al., ch. 15: Wnt, Frizzled, LRP5/6, Dishevelled, the destruction complex (APC, Axin, GSK3, CK1),
  // beta-catenin, its ubiquitin ligase and its partners in the nucleus (KEGG hsa04310's canonical arm)
  { key: 'wnt', short: 'Wnt / beta-catenin', name: 'Wnt and beta-catenin', gloss: 'Without a Wnt signal a group of proteins destroys beta-catenin; with one, it reaches the nucleus and switches genes on.',
    genes: ['WNT3A', 'FZD1', 'LRP5', 'LRP6', 'DVL1', 'DVL2', 'DVL3', 'APC', 'AXIN1', 'AXIN2', 'GSK3B', 'CSNK1A1', 'CTNNB1', 'BTRC', 'FBXW11', 'TCF7L2', 'LEF1'] },
  // Alberts et al., ch. 18: the Bcl2 family, cytochrome c, Apaf1, caspase-9, the executioner caspases, XIAP and
  // Smac/DIABLO (KEGG hsa04210's mitochondrial arm)
  { key: 'apoptosis', short: 'Apoptosis', name: 'Apoptosis from the mitochondria', gloss: 'A damaged cell lets cytochrome c out of its mitochondria, and caspases take the cell apart.',
    genes: ['BCL2', 'BCL2L1', 'MCL1', 'BAX', 'BAK1', 'BID', 'BAD', 'BBC3', 'PMAIP1', 'BCL2L11', 'CYCS', 'APAF1', 'CASP9', 'CASP3', 'CASP7', 'XIAP', 'DIABLO'] },
  // Alberts et al., ch. 15 and 24: TNF, its receptor, TRADD, TRAF2, RIP1, TAK1 and its TABs, the IKK complex, IkB-alpha
  // and NF-kB itself (KEGG hsa04064's canonical arm)
  { key: 'nfkb', short: 'NF-kB', name: 'NF-kB, the canonical way', gloss: 'An alarm: an inflammatory signal frees NF-kB to enter the nucleus and switch on defence genes.',
    genes: ['TNF', 'TNFRSF1A', 'TRADD', 'TRAF2', 'RIPK1', 'MAP3K7', 'TAB1', 'TAB2', 'CHUK', 'IKBKB', 'IKBKG', 'NFKBIA', 'NFKB1', 'RELA'] },
  // Alberts et al., ch. 5: the origin recognition complex, Cdc6, Cdt1, the MCM helicase, Cdc45 and GINS (CMG), the
  // clamp and the three replicative polymerases (KEGG hsa03030)
  { key: 'replication', short: 'DNA replication', name: 'Starting DNA replication', gloss: 'The proteins that mark where to start, open the DNA and copy it once before the cell divides.',
    genes: ['ORC1', 'ORC2', 'ORC3', 'ORC4', 'ORC5', 'ORC6', 'CDC6', 'CDT1', 'MCM2', 'MCM3', 'MCM4', 'MCM5', 'MCM6', 'MCM7', 'CDC45', 'GINS1', 'GINS2', 'GINS3', 'GINS4', 'PCNA', 'POLA1', 'POLD1', 'POLE'] },
];
if (typeof module !== 'undefined') module.exports = { PATHWAYS, PATHWAY_MIN };
