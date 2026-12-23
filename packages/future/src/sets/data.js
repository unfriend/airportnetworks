// FUTURE_DATA: the numbers and the networks the story shows. The interactome is Menche et al. (2015) as the story Back into
// the cell holds it (PPI_DATA, packages/ppicell/src/sets/data.js, pasted before this file: build.mjs): 13,460 proteins and
// 141,296 links, every one of them real. Names and roles of the curated proteins: the tour's own list (packages/lbi). Every
// number the story quotes is in `facts`, counted here where it can be counted, else with its source beside it.
// TODO(net): the real map comes. sets/net.js lays the network out with a quick stand-in of its own and draws a share of
// its links (net.drawn); when data/net.bin brings the real layout and its own choice of links, facts.linksDrawn is counted
// from that choice instead.
const FUTURE_DATA = (() => {
  const P = typeof PPI_DATA !== 'undefined' ? PPI_DATA : require('../../../ppicell/src/sets/data.js');
  const bytes = s => (typeof atob === 'function' ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : new Uint8Array(Buffer.from(s, 'base64')));
  // the network: sym (gene symbols), la and lb (each link's two ends), deg, adj and adjS (its partners, a list a protein; a
  // protein that binds its own kind is in the links, not among its own partners)
  const sym = P.sym.split('|'), N = sym.length, b = bytes(P.links), E = b.length / 5;
  const la = new Uint16Array(E), lb = new Uint16Array(E), deg = new Uint16Array(N);
  for (let i = 0; i < E; i++) { la[i] = b[5 * i] | b[5 * i + 1] << 8; lb[i] = b[5 * i + 2] | b[5 * i + 3] << 8; if (la[i] !== lb[i]) { deg[la[i]]++; deg[lb[i]]++; } }
  const adjS = new Uint32Array(N + 1);
  for (let i = 0; i < N; i++) adjS[i + 1] = adjS[i] + deg[i];
  const adj = new Uint16Array(adjS[N]), at = adjS.slice(0, N);
  for (let i = 0; i < E; i++) if (la[i] !== lb[i]) { adj[at[la[i]]++] = lb[i]; adj[at[lb[i]]++] = la[i]; }
  const ix = new Map(sym.map((s, i) => [s, i]));
  // the curated proteins: 'SYM|name (empty = symbol)|role|module|essential', those of them the network holds
  const CORE = 'PSMA1|Proteasome alpha 1|proteasome core|5|1;PSMA2|Proteasome alpha 2|proteasome core|5|1;PSMA3|Proteasome alp' +
    'ha 3|proteasome core|5|1;PSMA4|Proteasome alpha 4|proteasome core|5|1;PSMA5|Proteasome alpha 5|proteasome core' +
    '|5|1;PSMA6|Proteasome alpha 6|proteasome core|5|1;PSMA7|Proteasome alpha 7|proteasome core|5|1;PSMB1|Proteasom' +
    'e beta 1|proteasome core|5|1;PSMB2|Proteasome beta 2|proteasome core|5|1;PSMB3|Proteasome beta 3|proteasome co' +
    're|5|1;PSMB4|Proteasome beta 4|proteasome core|5|1;PSMB5|Proteasome beta 5|proteasome core|5|1;PSMB6|Proteasom' +
    'e beta 6|proteasome core|5|1;PSMB7|Proteasome beta 7|proteasome core|5|1;PSMC1|Proteasome ATPase 1|proteasome ' +
    'lid motor|5|1;PSMC2|Proteasome ATPase 2|proteasome lid motor|5|1;PSMC3|Proteasome ATPase 3|proteasome lid moto' +
    'r|5|1;PSMC4|Proteasome ATPase 4|proteasome lid motor|5|1;PSMC5|Proteasome ATPase 5|proteasome lid motor|5|1;PS' +
    'MC6|Proteasome ATPase 6|proteasome lid motor|5|1;PSMD1|Proteasome non-ATPase 1|proteasome regulator|5|1;PSMD2|' +
    'Proteasome non-ATPase 2|proteasome regulator|5|1;POLR2A|RNA polymerase II A|makes messenger RNA|9|1;POLR2B|RNA' +
    ' polymerase II B|makes messenger RNA|9|1;POLR2C|RNA polymerase II C|RNA polymerase subunit|9|1;POLR2D|RNA poly' +
    'merase II D|RNA polymerase subunit|9|1;POLR2E|RNA polymerase II E|RNA polymerase subunit|9|1;POLR2F|RNA polyme' +
    'rase II F|RNA polymerase subunit|9|1;POLR2G|RNA polymerase II G|RNA polymerase subunit|9|1;POLR2H|RNA polymera' +
    'se II H|RNA polymerase subunit|9|1;POLR2I|RNA polymerase II I|RNA polymerase subunit|9|1;POLR2J|RNA polymerase' +
    ' II J|RNA polymerase subunit|9|1;POLR2K|RNA polymerase II K|RNA polymerase subunit|9|1;POLR2L|RNA polymerase I' +
    'I L|RNA polymerase subunit|9|1;TBP|TATA-binding protein|marks where genes start|9|1;GTF2B|Transcription factor' +
    ' IIB|positions RNA polymerase|9|1;TAF1|TFIID subunit 1|promoter recognition|9|0;MED1|Mediator subunit 1|relays' +
    ' signals to RNA polymerase|2|0;MED12|Mediator subunit 12|mediator kinase module|2|0;CDK8|Cyclin-dependent kina' +
    'se 8|mediator kinase|2|0;CCNC|Cyclin C|partner of CDK8|2|0;EP300|p300 acetyltransferase|switches genes on|2|0;' +
    'CREBBP|CREB-binding protein|switches genes on|2|0;MYC|MYC proto-oncogene|drives cell growth|0|0;MAX|MYC-associ' +
    'ated factor X|partner of MYC|0|0;ELK1|ELK1 transcription factor|responds to growth signals|3|0;NCOA3|Nuclear r' +
    'eceptor coactivator 3|helps the oestrogen receptor|2|0;ESR1|Oestrogen receptor alpha|hormone-driven gene switc' +
    'h|2|0;SIRT1|Sirtuin 1|stress-response deacetylase|2|0;HIPK2|HIPK2 kinase|activates p53|2|0;CTCF|CTCF insulator' +
    ' protein|organises the genome|1|0;MCM2|MCM helicase 2|unwinds DNA for copying|6|1;MCM3|MCM helicase 3|unwinds ' +
    'DNA for copying|6|1;MCM4|MCM helicase 4|unwinds DNA for copying|6|1;MCM5|MCM helicase 5|unwinds DNA for copyin' +
    'g|6|1;MCM6|MCM helicase 6|unwinds DNA for copying|6|1;MCM7|MCM helicase 7|unwinds DNA for copying|6|1;CDC45||r' +
    'eplication helicase partner|6|1;GINS1|GINS subunit 1|replication helicase partner|6|1;GINS2|GINS subunit 2|rep' +
    'lication helicase partner|6|1;GINS3|GINS subunit 3|replication helicase partner|6|1;GINS4|GINS subunit 4|repli' +
    'cation helicase partner|6|1;PCNA|PCNA sliding clamp|holds the DNA copier on|0|1;POLD1|DNA polymerase delta|cop' +
    'ies DNA|0|1;RFC1|Replication factor C|loads the PCNA clamp|0|1;ORC1|Origin recognition 1|marks where copying s' +
    'tarts|6|0;ORC2|Origin recognition 2|marks where copying starts|6|0;ORC3|Origin recognition 3|marks where copyi' +
    'ng starts|6|0;ORC4|Origin recognition 4|marks where copying starts|6|0;ORC5|Origin recognition 5|marks where c' +
    'opying starts|6|0;ORC6|Origin recognition 6|marks where copying starts|6|0;CDC6||licenses replication origins|' +
    '6|0;CDT1||licenses replication origins|6|0;GMNN|Geminin|prevents re-copying DNA|6|0;FEN1|Flap endonuclease 1|t' +
    'rims DNA flaps|0|0;LIG1|DNA ligase 1|seals DNA|0|0;SMC1A|Cohesin SMC1A|holds sister DNA together|1|1;SMC3|Cohe' +
    'sin SMC3|holds sister DNA together|1|1;RAD21|Cohesin RAD21|holds sister DNA together|1|1;STAG1|Cohesin SA1|coh' +
    'esin subunit|1|0;STAG2|Cohesin SA2|cohesin subunit|1|0;PDS5A||cohesin regulator|1|0;WAPL||releases cohesin|1|0' +
    ';NIPBL||loads cohesin|1|0;MAU2||loads cohesin|1|0;TP53|p53 tumour suppressor|guardian of the genome|2|0;MDM2|M' +
    'DM2 ubiquitin ligase|keeps p53 in check|2|0;MDM4||keeps p53 in check|2|0;USP7|USP7 deubiquitinase|stabilises M' +
    'DM2 and p53|2|0;TP53BP1|p53-binding protein 1|guides DNA break repair|1|0;TP53BP2|p53-binding protein 2|helps ' +
    'p53 trigger cell death|2|0;BRCA1||repairs broken DNA|1|0;BARD1||partner of BRCA1|1|0;BRCA2||loads RAD51 onto D' +
    'NA|1|0;PALB2||links BRCA1 and BRCA2|1|0;RAD51|RAD51 recombinase|repairs DNA by copying|1|0;RBBP8|CtIP|trims br' +
    'oken DNA ends|1|0;BRIP1|BRIP1 helicase|partner of BRCA1|1|0;ATM|ATM kinase|senses DNA breaks|1|0;CHEK2|CHK2 ki' +
    'nase|relays DNA damage alarms|1|0;MRE11|MRE11 nuclease|grabs DNA breaks|1|0;RAD50||grabs DNA breaks|1|0;NBN|Ni' +
    'brin|grabs DNA breaks|1|0;H2AX|Histone H2AX|flags DNA breaks|1|0;MDC1||gathers repair proteins|1|0;RNF8|RNF8 u' +
    'biquitin ligase|marks DNA breaks|1|0;RNF168|RNF168 ubiquitin ligase|marks DNA breaks|1|0;PARP1||spots single-s' +
    'trand DNA breaks|0|0;XRCC1||scaffold for DNA repair|0|0;LIG3|DNA ligase 3|seals repaired DNA|0|0;POLB|DNA poly' +
    'merase beta|fills DNA gaps|0|0;MLH1||fixes copying mistakes|0|0;PMS2||fixes copying mistakes|0|0;MSH2||spots c' +
    'opying mistakes|0|0;MSH6||spots copying mistakes|0|0;FANCD2||repairs DNA cross-links|1|0;FANCI||repairs DNA cr' +
    'oss-links|1|0;ATR|ATR kinase|senses stalled DNA copying|1|1;CHEK1|CHK1 kinase|pauses the cell cycle|1|1;ATRIP|' +
    '|partner of ATR|1|0;CDK1|CDK1 kinase|starts cell division|0|1;PLK1|Polo-like kinase 1|drives mitosis|1|1;CDC20' +
    '||triggers chromosome separation|0|1;ANAPC1|APC/C subunit 1|cell-cycle ubiquitin ligase|0|1;ANAPC2|APC/C subun' +
    'it 2|cell-cycle ubiquitin ligase|0|1;ANAPC4|APC/C subunit 4|cell-cycle ubiquitin ligase|0|1;ANAPC11|APC/C subu' +
    'nit 11|cell-cycle ubiquitin ligase|0|1;CDC27|APC/C subunit CDC27|cell-cycle ubiquitin ligase|0|1;WEE1|WEE1 kin' +
    'ase|brakes cell division|0|1;AURKA|Aurora kinase A|builds the spindle|1|1;CCNA2|Cyclin A2|partner of CDK1 and ' +
    'CDK2|0|1;CDK2|CDK2 kinase|starts DNA copying|0|0;CDK4|CDK4 kinase|moves cells past G1|2|0;CDK6|CDK6 kinase|mov' +
    'es cells past G1|2|0;CCNB1|Cyclin B1|partner of CDK1|0|0;CCNE1|Cyclin E1|partner of CDK2|0|0;CCND1|Cyclin D1|p' +
    'artner of CDK4 and CDK6|2|0;CDKN1A|p21|brakes the cell cycle|0|0;CDKN1B|p27|brakes the cell cycle|0|0;CDKN2A|p' +
    '16 / ARF|brakes the cell cycle|2|0;RB1|Retinoblastoma protein|gatekeeper of cell division|2|0;E2F1||switches o' +
    'n S-phase genes|2|0;TFDP1|DP1|partner of E2F1|2|0;CDC25A|CDC25A phosphatase|activates CDKs|1|0;CDC25C|CDC25C p' +
    'hosphatase|activates CDK1|1|0;FZR1|CDH1 (FZR1)|APC/C activator|0|0;MAD2L1|MAD2|spindle checkpoint|0|0;MAD1L1|M' +
    'AD1|spindle checkpoint|0|0;BUB1B|BUBR1|spindle checkpoint|0|0;CUL1|Cullin 1|ubiquitin ligase scaffold|0|1;SKP1' +
    '||ubiquitin ligase adaptor|0|1;RBX1||ubiquitin ligase core|0|1;FBXW7||tags MYC and cyclin E for destruction|0|' +
    '0;SKP2||tags p27 for destruction|0|0;BTRC|beta-TrCP|tags beta-catenin and IkB|0|0;HSP90AA1|HSP90 chaperone|fol' +
    'ds signalling proteins|2|0;CDC37||HSP90 partner for kinases|2|0;EGFR|EGF receptor|growth-factor receptor|3|0;E' +
    'RBB2|HER2|growth-factor receptor|3|0;ERBB3|HER3|growth-factor receptor|3|0;INSR|Insulin receptor|senses insuli' +
    'n|3|0;IGF1R|IGF-1 receptor|senses growth factor IGF-1|3|0;HRAS||growth signal switch|3|0;KRAS||growth signal s' +
    'witch|3|0;NRAS||growth signal switch|3|0;CDH1|E-cadherin|glues cells together|4|0;LRP6||Wnt co-receptor|4|0;TG' +
    'FBR1|TGF-beta receptor 1|senses TGF-beta|2|0;TGFBR2|TGF-beta receptor 2|senses TGF-beta|2|0;TNFRSF1A|TNF recep' +
    'tor 1|senses TNF|8|0;LRP1||clears lipoproteins and amyloid|4|0;APP|Amyloid precursor protein|source of amyloid' +
    '-beta|4|0;PSEN1|Presenilin 1|gamma-secretase core|4|0;PSEN2|Presenilin 2|gamma-secretase core|4|0;NCSTN|Nicast' +
    'rin|gamma-secretase subunit|4|0;APH1A|APH-1A|gamma-secretase subunit|4|0;PSENEN|PEN-2|gamma-secretase subunit|' +
    '4|0;BACE1|BACE1 (beta-secretase)|cuts APP into amyloid|4|0;GRB2|GRB2 adaptor|links receptors to RAS|3|0;SOS1||' +
    'switches RAS on|3|0;SHC1|SHC1 adaptor|links receptors to GRB2|3|0;RAF1|RAF1 kinase|relays RAS signals|3|0;BRAF' +
    '|BRAF kinase|relays RAS signals|3|0;MAP2K1|MEK1|relays to ERK|3|0;MAP2K2|MEK2|relays to ERK|3|0;MAPK1|ERK2|gro' +
    'wth signal kinase|3|0;MAPK3|ERK1|growth signal kinase|3|0;PIK3CA|PI3K catalytic alpha|makes the PIP3 signal|3|' +
    '0;PIK3R1|PI3K regulatory p85|docks PI3K on receptors|3|0;PTEN|PTEN phosphatase|erases the PIP3 signal|2|0;AKT1' +
    '|AKT1 kinase|survival and growth kinase|7|0;PDPK1|PDK1 kinase|activates AKT|7|0;MTOR|mTOR kinase|growth contro' +
    'ller|7|0;RPTOR|Raptor|mTORC1 subunit|7|0;RICTOR|Rictor|mTORC2 subunit|7|0;MLST8|mLST8|mTOR subunit|7|0;TSC1|Ha' +
    'martin (TSC1)|brake on mTOR|7|0;TSC2|Tuberin (TSC2)|brake on mTOR|7|0;RHEB||switches mTOR on|7|0;RPS6KB1|S6 ki' +
    'nase 1|boosts protein synthesis|7|0;EIF4EBP1|4E-BP1|holds back protein synthesis|7|0;EIF4E|eIF4E|starts protei' +
    'n synthesis|7|0;IRS1|Insulin receptor substrate 1|relays insulin signals|3|0;SRC|SRC kinase|signalling kinase|' +
    '3|0;PTPN11|SHP2 phosphatase|boosts RAS signals|3|0;CBL|CBL ubiquitin ligase|switches receptors off|3|0;STAT3||' +
    'signal-driven gene switch|3|0;JAK2|JAK2 kinase|cytokine receptor kinase|3|0;ABL1|ABL1 kinase|signalling kinase' +
    ', target of imatinib|1|0;GSK3B|GSK3-beta kinase|brake in Wnt and insulin signalling|4|0;CTNNB1|beta-catenin|Wn' +
    't signal and cell glue|4|0;APC||destroys beta-catenin|4|0;AXIN1|Axin 1|scaffold that destroys beta-catenin|4|0' +
    ';CSNK1A1|Casein kinase 1 alpha|primes beta-catenin for destruction|4|0;DVL1|Dishevelled 1|relays Wnt signals|4' +
    '|0;CTNNA1|alpha-catenin|links cell junctions to actin|4|0;TCF7L2|TCF7L2 (TCF4)|Wnt-driven gene switch|4|0;LEF1' +
    '||Wnt-driven gene switch|4|0;TGFB1|TGF-beta 1|signal that restrains growth|2|0;SMAD2||carries TGF-beta signals' +
    '|2|0;SMAD3||carries TGF-beta signals|2|0;SMAD4||partner of SMAD2/3|2|0;SMAD7||blocks TGF-beta signalling|2|0;T' +
    'NF|Tumour necrosis factor|inflammation signal|8|0;APOE|Apolipoprotein E|carries lipids in the brain|4|0;INS|In' +
    'sulin|hormone that lowers blood sugar|3|0;TRADD||TNF receptor adaptor|8|0;TRAF2||TNF receptor adaptor|8|0;RIPK' +
    '1|RIPK1 kinase|decides survive or die|8|0;CHUK|IKK-alpha|NF-kB activating kinase|8|0;IKBKB|IKK-beta|NF-kB acti' +
    'vating kinase|8|0;IKBKG|NEMO|IKK regulator|8|0;NFKBIA|IkB-alpha|holds NF-kB in the cytoplasm|2|0;RELA|NF-kB p6' +
    '5|inflammation gene switch|2|0;NFKB1|NF-kB p50|inflammation gene switch|2|0;FADD||death-receptor adaptor|8|0;C' +
    'ASP8|Caspase 8|starts cell death|8|0;CASP9|Caspase 9|starts cell death|8|0;CASP3|Caspase 3|executes cell death' +
    '|8|0;APAF1||builds the apoptosome|8|0;CYCS|Cytochrome c|released to trigger cell death|8|0;BCL2|BCL-2|blocks c' +
    'ell death|7|0;BCL2L1|BCL-XL|blocks cell death|7|0;MCL1|MCL-1|blocks cell death|7|0;BAX||punches holes in mitoc' +
    'hondria|7|0;BAK1|BAK|punches holes in mitochondria|7|0;BID||links caspase-8 to mitochondria|7|0;BAD||sensitise' +
    's cells to death|7|0;XIAP||blocks caspases|8|0;DIABLO|SMAC|releases the caspase brake|8|0;MAPT|Tau|stabilises ' +
    'microtubules in neurons|4|0;CDK5|CDK5 kinase|neuronal kinase|4|0;CDK5R1|p35|activates CDK5|4|0;APBB1|Fe65|bind' +
    's the tail of APP|4|0';
  const core = CORE.split(';').map(s => { const f = s.split('|'); return { sym: f[0], i: ix.has(f[0]) ? ix.get(f[0]) : -1, name: f[1] || f[0], role: f[2], mod: +f[3], ess: f[4] === '1' }; }).filter(c => c.i >= 0);
  const info = new Map(core.map(c => [c.i, c]));
  // the ten named groups: name, colour
  const mods = [['Cell cycle & DNA copying', '#ff6b38'], ['DNA break repair', '#4d94ff'], ['p53 & gene control', '#ffd62e'],
    ['Growth-factor signalling', '#40e673'], ['Wnt & amyloid', '#cc61ff'], ['Proteasome', '#26ebeb'], ['DNA replication start', '#ff61ad'],
    ['AKT-mTOR & survival', '#9eff40'], ['TNF & cell death', '#ffb385'], ['RNA polymerase II', '#ebf0ff']]
    .map(([name, col], m) => ({ name, col, list: core.filter(c => c.mod === m).map(c => c.i) }));
  // the thirteen proteins of the complex chapter: ATP synthase's subunits (c's three genes count as in the tour) and its two helpers
  const atpNames = [['ATP5F1A', 'α'], ['ATP5F1B', 'β'], ['ATPAF1', 'helper'], ['ATPAF2', 'helper'], ['ATP5F1C', 'γ'], ['ATP5F1D', 'δ'], ['ATP5F1E', 'ε'],
    ['ATP5PB', 'b'], ['ATP5PO', 'OSCP'], ['MT-ATP6', 'a'], ['ATP5MC1', 'c'], ['ATP5MC2', 'c'], ['ATP5MC3', 'c']];
  const atp = atpNames.map(([s, part]) => ({ sym: s, part, i: ix.has(s) ? ix.get(s) : s === 'MT-ATP6' && ix.has('ATP6') ? ix.get('ATP6') : -1 }));
  // immunity: nine clinical categories and nineteen molecular clusters [name, short name, genes, colour] (Guthrie et al.,
  // Science Advances 2023), and the genes from category (row) to cluster (column): the totals are the paper's, the flows
  // between them illustrative
  const left = [['Autoinflammatory disorders', 'Autoinflammatory', 40, '#4bb8d6'], ['Combined immunodeficiencies with associated or syndromic features', 'Syndromic', 19, '#f39a3c'],
    ['Immunodeficiencies affecting cellular and humoral immunity', 'Cellular', 27, '#e3534c'], ['Phenocopies of inborn errors of immunity', 'Phenocopies', 4, '#b07fd9'],
    ['Diseases of immune dysregulation', 'Dysregulation', 33, '#43b6c6'], ['Predominantly antibody deficiencies', 'Antibody', 10, '#a2544f'],
    ['Congenital defects of phagocyte number or function', 'Phagocyte', 9, '#8d8d8d'], ['Defects in intrinsic and innate immunity', 'Innate', 3, '#e2c64a'],
    ['Complement deficiencies', 'Complement', 28, '#e0535b']];
  const right = [['c23', 'c23', 1, '#8a8f98'], ['RNA remodelling and nucleotide', 'RNA and nucleotide', 19, '#9b6bd6'], ['Proteasome complex', 'Proteasome', 8, '#e0453a'],
    ['Calcium', 'Calcium', 2, '#3fae5a'], ['NF-κB and chromatin', 'NF-κB and chromatin', 22, '#2f9e44'], ['Regulation of cell death and survival', 'Cell death', 21, '#8c3b2e'],
    ['c4', 'c4', 3, '#6d7784'], ['Meiosis, antigen presentation', 'Antigen presentation', 3, '#c84fd0'], ['Vesicular traffic', 'Vesicular traffic', 9, '#d9c63a'],
    ['Actin regulation', 'Actin', 5, '#2d8fd6'], ['Transcription factors, DNA binding complex', 'Transcription', 19, '#7d6b5d'], ['TCR and BCR', 'TCR and BCR', 9, '#a855d8'],
    ['CD28 costimulation', 'CD28', 4, '#c73fa0'], ['Interleukin and cytokine', 'Cytokines', 7, '#1f7ac2'], ['Steroid resistant inflammation', 'Steroid resistant', 15, '#8a4b2a'],
    ['c19', 'c19', 1, '#5aa86c'], ['c9', 'c9', 1, '#9aa4ad'], ['Complement', 'Complement', 23, '#d6303a'], ['c3', 'c3', 1, '#c0c4c9']];
  const M = ['1 8 7 0 8 4 0 0 0 0 0 0 0 2 9 0 0 1 0', '0 6 0 1 2 0 1 1 1 1 5 0 0 0 0 1 0 0 0', '0 2 0 1 3 0 1 2 0 1 5 6 3 3 0 0 0 0 0', '0 0 0 0 1 1 0 0 0 0 0 0 0 1 1 0 0 0 0',
    '0 0 0 0 2 10 1 0 7 1 6 0 1 1 3 0 1 0 0', '0 1 0 0 4 1 0 0 0 0 1 3 0 0 0 0 0 0 0', '0 0 1 0 0 3 0 0 1 2 2 0 0 0 0 0 0 0 0', '0 2 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
    '0 0 0 0 1 2 0 0 0 0 0 0 0 0 2 0 0 22 1'].map(r => r.split(' ').map(Number));
  const loom = { left, right, M, total: M.reduce((s, r) => s + r.reduce((q, x) => q + x, 0), 0) };
  // the links the stand-in draws: every link inside a named group, and a seeded share of the rest
  const modOf = new Int8Array(N).fill(-1); for (const c of core) modOf[c.i] = c.mod;
  const drawn = [];
  for (let i = 0, r = 7; i < E; i++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; if ((modOf[la[i]] >= 0 && modOf[la[i]] === modOf[lb[i]]) || (r >>> 8) % 100 < 14) drawn.push(i); }
  const net = { N, E, sym, ix, la, lb, deg, adj, adjS, info, modOf, drawn: Uint32Array.from(drawn) };
  // the partners of protein i, and the shortest way from a to b (breadth first; the busiest protein first among equals), or null
  net.partners = i => Array.from(adj.subarray(adjS[i], adjS[i + 1]));
  net.route = (a, b) => {
    const from = new Int32Array(N).fill(-1), q = [a]; from[a] = a;
    for (let h = 0; h < q.length && from[b] < 0; h++) for (let k = adjS[q[h]]; k < adjS[q[h] + 1]; k++) { const j = adj[k]; if (from[j] < 0) { from[j] = q[h]; q.push(j); } }
    if (from[b] < 0) return null;
    const p = [b]; while (p[0] !== a) p.unshift(from[p[0]]);
    return p;
  };
  // ---------------------------------------------------------------- where things stand where two chapters meet (SPEC.md, 5)
  // Both sets of a join read their places here, so that what one leaves the other finds: all in the sets' common frame.
  const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k] };
  const join = {
    ball: 0.95,                       // mac_net 1 and web: the nodes on a sphere of this radius about the middle
    helixR: 0.17, helixTurns: 3.2, helixL: 1,   // web_twist 1 and dna_helix: two threads wound about the x axis, from -helixL to helixL
    helix: (s, u) => { const a = u * join.helixTurns * 2 * Math.PI + (s ? 2.4 : 0); return [(u * 2 - 1) * join.helixL, join.helixR * Math.cos(a), join.helixR * Math.sin(a)]; },
    part: k => { const c = k % 5, r = Math.floor(k / 5), n = r === 2 ? 3 : 5; return [(c - (n - 1) / 2) * 0.42, 0.44 - r * 0.44, 0]; },   // dna_pick 1 and atp_parts 1: the thirteen, in rows of five
    atp: [0.5, 0.12, 0.36],           // atp_shrink 1 and net_atp: the machine's place in the map
    discY: -0.3,                      // net_flat 1, city and tower_len 0: the plane the map lies in (radius 1)
    rare: [-0.12, -0.04, 0.5],        // the light in the one patient (crowd) and the gene in the map (net_rare)
    top: [0, 0.93, 0], topH: 0.13,    // tower: the feet of the person on the top floor and their height; body_pet 0: the body starts there
    embed: i => { const g = i % 6, a = g / 6 * 2 * Math.PI + 0.4, k = Math.floor(i / 6), b = k * 2.4; return [0.62 * Math.cos(a) + 0.055 * Math.sqrt(k) * Math.cos(b) * 1.6, 0.42 * Math.sin(a) + 0.055 * Math.sqrt(k) * Math.sin(b) * 1.6, 0.12 * Math.sin(i * 1.7)]; },   // tissue_embed 1 and team_form 0: 42 of the points, which become the people
  };
  // ---------------------------------------------------------------- a quick layout (stand-in)
  // Each protein drawn towards its partners, the named groups held where the story points at them, the busiest near the
  // middle; TP53 in the middle. p: in the ball, flat: on the plane (x, z), the same middle and the same directions.
  const place = (() => {
    let sd = 20261223; const R = () => { sd |= 0; sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const gs = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
    const shell = (i, n, r, off) => { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + off, q = Math.sqrt(1 - y * y); return [r * q * Math.cos(a), r * y * 0.82, r * q * Math.sin(a)]; };
    const p = new Float32Array(3 * N), own = new Float32Array(3 * N), pin = new Uint8Array(N), put = (i, v, s) => { for (let k = 0; k < 3; k++) p[3 * i + k] = v[k] + s * gs(); pin[i] = 1; };
    for (let i = 0; i < N; i++) { const u = [gs(), gs(), gs()], l = Math.hypot(...u) || 1, r = Math.cbrt(R()); for (let k = 0; k < 3; k++) own[3 * i + k] = p[3 * i + k] = u[k] / l * r; }
    const modAt = mods.map((m, k) => shell(k, mods.length, 0.66, 0.9));
    mods.forEach((m, k) => m.list.forEach(i => put(i, modAt[k], 0.075)));
    const tp53 = ix.get('TP53'); put(tp53, [0, 0, 0], 0);
    atp.forEach(a => { if (a.i >= 0) put(a.i, join.atp, 0.035); });
    for (let it = 0; it < 7; it++) for (let i = 0; i < N; i++) {
      if (pin[i] || !deg[i]) continue;
      let x = 0, y = 0, z = 0, w = 0;
      for (let k = adjS[i]; k < adjS[i + 1]; k++) { const j = adj[k], q = 1 / Math.sqrt(deg[j]); x += p[3 * j] * q; y += p[3 * j + 1] * q; z += p[3 * j + 2] * q; w += q; }
      p[3 * i] = 0.3 * own[3 * i] + 0.7 * x / w; p[3 * i + 1] = 0.3 * own[3 * i + 1] + 0.7 * y / w; p[3 * i + 2] = 0.3 * own[3 * i + 2] + 0.7 * z / w;
    }
    // spread again: the direction kept, the radius by rank (a ball filled evenly, the busiest inside)
    const rad = new Float32Array(N); for (let i = 0; i < N; i++) rad[i] = Math.hypot(p[3 * i], p[3 * i + 1], p[3 * i + 2]) - 0.09 * Math.log(1 + deg[i]);
    const ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => rad[a] - rad[b]), rank = new Float32Array(N); ord.forEach((i, k) => { rank[i] = (k + 0.5) / N; });
    for (let i = 0; i < N; i++) if (!pin[i]) { const l = Math.hypot(p[3 * i], p[3 * i + 1], p[3 * i + 2]) || 1, r = 0.12 + 0.86 * Math.pow(rank[i], 0.42); for (let k = 0; k < 3; k++) p[3 * i + k] *= r / l; }
    // the story's own examples (illustrative choices of real proteins, never named): a disease gene and a drug's target that
    // share partners; the patient's broken gene and four genes that match the symptoms, each a partner of its partners
    const free = i => modOf[i] < 0 && !pin[i], shared = (a, b) => { const s = new Set(net.partners(a)); return net.partners(b).filter(j => s.has(j)); };
    let rare = -1, drug = -1;
    for (let i = 0; i < N && drug < 0; i++) if (free(i) && deg[i] > 13 && deg[i] < 26) for (const j of net.partners(i)) if (free(j) && deg[j] > 13 && deg[j] < 30 && shared(i, j).length > 4) { rare = i; drug = j; break; }
    const near = (list, c, s) => list.forEach(i => { if (!pin[i]) put(i, c, s); });
    put(rare, join.rare, 0); const drugAt = V.add(join.rare, [0.3, 0.08, 0.05]); put(drug, drugAt, 0);
    const both = shared(rare, drug); near(both, V.add(join.rare, [0.15, 0.03, 0.02]), 0.055);
    near(net.partners(rare), V.add(join.rare, [-0.05, 0, 0]), 0.09); near(net.partners(drug), V.add(drugAt, [0.05, 0, 0]), 0.09);
    let cause = -1; for (let i = rare + 1; i < N && cause < 0; i++) if (free(i) && deg[i] > 17 && deg[i] < 26 && !pin[i]) cause = i;
    const causeAt = [0.02, 0.5, 0.42]; put(cause, causeAt, 0);
    const seeds = []; for (const j of net.partners(cause)) for (const k of net.partners(j)) if (seeds.length < 4 && free(k) && k !== cause && deg[k] > 8 && deg[k] < 24 && !seeds.includes(k)) { seeds.push(k); break; }
    const seedAt = [[-0.42, 0.08, 0.52], [0.4, 0.02, 0.6], [-0.2, -0.3, 0.62], [0.28, -0.32, 0.55]];
    seeds.forEach((i, k) => put(i, seedAt[k], 0)); near(net.partners(cause), causeAt, 0.11);
    // heat: when the signal that starts at the seeds reaches a protein, 0 to 1 (-1 never)
    const heat = new Float32Array(N).fill(-1); seeds.forEach(i => { heat[i] = 0; });
    seeds.forEach(i => net.partners(i).forEach((j, k) => { if (heat[j] < 0) heat[j] = 0.18 + 0.3 * (k % 7) / 7; })); net.partners(cause).forEach((j, k) => { if (heat[j] < 0) heat[j] = 0.5 + 0.25 * (k % 5) / 5; }); heat[cause] = 0.85;
    // immunity: the paper's 173 genes in their 19 clusters. Which gene is in which cluster is not in the repository, so the
    // proteins that stand for them are chosen here: [protein, cluster, where the cluster gathers it]
    const ieiAt = right.map((c, k) => shell(k, right.length, 0.72, 0.2)), iei = [];
    for (let k = 0, i = 211; k < right.length; k++) for (let n = 0; n < right[k][2]; n++) { do i = (i + 71) % N; while (!free(i) || deg[i] < 4 || deg[i] > 60 || heat[i] >= 0); pin[i] = 1; const s = 0.018 + 0.017 * Math.cbrt(right[k][2]); iei.push({ i, c: k, p: V.add(ieiAt[k], [s * gs(), s * gs(), s * gs()]) }); }
    // the plane: the middle kept, the same way round, the crowding evened out
    const flat = new Float32Array(2 * N), fr = new Float32Array(N); for (let i = 0; i < N; i++) fr[i] = Math.hypot(p[3 * i], p[3 * i + 1], p[3 * i + 2]);
    Array.from({ length: N }, (_, i) => i).sort((a, b) => fr[a] - fr[b]).forEach((i, k) => { const a = Math.atan2(p[3 * i + 2], p[3 * i]), r = i === tp53 ? 0 : 0.98 * Math.sqrt((k + 0.5) / N); flat[2 * i] = r * Math.cos(a); flat[2 * i + 1] = r * Math.sin(a); });
    return { p, flat, modAt, tp53, rare, drug, rareNb: net.partners(rare), drugNb: net.partners(drug), cause, seeds, heat, ieiAt, iei };
  })();
  { // every link of the proteins the story points at is drawn too
    const own = new Set([place.rare, place.drug, place.cause, ...place.seeds, ...atp.map(a => a.i), place.tp53]), have = new Set(drawn);
    for (let i = 0; i < E; i++) if (!have.has(i) && (own.has(la[i]) || own.has(lb[i]))) drawn.push(i);
    net.drawn = Uint32Array.from(drawn);
  }
  // the numbers the story quotes: counted above, or as published (the source beside each)
  const facts = {
    proteins: N, links: E, linksDrawn: drawn.length, groups: mods.length,
    mostLinks: deg.reduce((m, x) => Math.max(m, x), 0), tp53: deg[ix.get('TP53')],
    chromosomes: 23, letters: 3, genes: 20000,          // one copy of the genome, in thousand million letters: International Human Genome Sequencing Consortium 2004
    genomeYear: 2001, foldYear: 2021, folds: 25,        // the first draft of the genome; AlphaFold's human proteins; the shapes shown
    atpParts: atp.length, protons: 8, atpTurn: 3,       // the human c ring has eight c subunits; three catalytic sites a turn
    rareDiseases: 6000, patients: 300, oneIn: 27,       // Nguengang Wakap et al. 2020, patients in millions; one in 27 of 8.1 thousand million people
    iei: 430, ieiFrom: 1000, ieiTo: 5000, ieiNon: 95,   // Bousfiha et al. 2018 and the tour's slide: one in 1,000 to 5,000 people; percent with non-specific treatment
    categories: left.length, clusters: right.length, ieiGenes: loom.total,   // Guthrie et al. 2023
    rareCases: 139,                                     // Buphamalai et al. 2021
    researchers: 40, team: 42, researchGroups: 4,       // the institute: "more than 40"; the figures the last chapter draws
  };
  return { net, core, mods, atp, loom, join, place, facts };
})();
if (typeof module !== 'undefined') module.exports = FUTURE_DATA;
