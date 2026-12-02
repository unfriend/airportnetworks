// The cell map's model cell: its places, proteins, links and moves (the lists below), the network made of them, the
// cell's compartments, the layout of every protein's copies (LAYOUT_DATA, written by src/layout.mjs), the curves, the
// shaders and the cell's scene (buildScene: the membrane, organelles, proteins, links, the dotted links between one
// protein's copies, the travelling proteins and the proximity bubble), and the explore maths the story and its pane use
// (present, proteinReach, placeStats, the travelling proteins, bestPath, reachInfo, partnersByPlace, the search).
// It is not a set by itself: two builds paste it, unchanged, from the line '// Spatial interactome data' to the end,
// inside a function of their own (so its names, GL and buildScene among them, never meet an engine's), followed by the
// two lines of glue that say which moves have happened (SCEN, isThere):
//   - this story's src/build.mjs, as SPATIAL_CELL, which sets/cell.js turns into the story's one set (SETS.cell);
//   - the pass story's packages/pass/src/build.mjs, as PASS_SPATIAL, which its own sets/cell.js turns into its cell.
// So after editing this file, rebuild both (node packages/spatial/src/build.mjs, node packages/pass/src/build.mjs); after
// editing the lists, the cell or solveLayout(), run node packages/spatial/src/layout.mjs first. Until the story was rebuilt
// on the shared engine (December 2026) this was the top of the hand-written main.js; it is kept byte for byte as it was.

// Spatial interactome data: a curated, illustrative set of well-documented human
// proteins, where in the cell they work, and how they bind. Edit the lists below
// to change the cell, then run node packages/spatial/src/layout.mjs to store the new
// positions (until then the page works them out as it loads).

// Compartments: key, name, short name (used in sentences), colour
const PLACES = [
  ['ext', 'Outside the cell', 'outside the cell', [0.86, 0.90, 0.97]],
  ['pm', 'Plasma membrane', 'membrane', [0.30, 0.78, 1.00]],
  ['cyto', 'Cytoplasm', 'cytoplasm', [1.00, 0.82, 0.30]],
  ['cytosk', 'Cytoskeleton', 'cytoskeleton', [0.70, 0.76, 0.86]],
  ['nuc', 'Nucleus', 'nucleus', [0.64, 0.52, 1.00]],
  ['nucl', 'Nucleolus', 'nucleolus', [0.96, 0.62, 1.00]],
  ['ne', 'Nuclear envelope', 'nuclear envelope', [0.44, 0.60, 1.00]],
  ['er', 'Endoplasmic reticulum', 'ER', [0.26, 0.88, 0.56]],
  ['golgi', 'Golgi apparatus', 'Golgi', [1.00, 0.62, 0.22]],
  ['mito', 'Mitochondria', 'mitochondria', [1.00, 0.36, 0.33]],
  ['lyso', 'Lysosomes', 'lysosome', [1.00, 0.36, 0.76]],
  ['endo', 'Endosomes and vesicles', 'vesicles', [0.16, 0.86, 0.80]],
  ['perox', 'Peroxisomes', 'peroxisome', [0.76, 0.93, 0.26]],
];
// Places that touch, so proteins in them can bind across the boundary
// (a receptor and the protein waiting under the membrane, the two faces of a pore ...)
const CONTACTS = 'ext-pm pm-cyto pm-cytosk pm-endo cyto-cytosk cyto-ne cytosk-ne ne-nuc nuc-nucl cyto-er cyto-golgi ' +
  'cyto-mito cyto-lyso cyto-endo cyto-perox cytosk-endo er-mito er-golgi er-ne';

// Proteins: symbol | name | what it does | where it is found (first = its usual place).
// A place can carry a hint: in = inside the organelle, out = outer face, pore = in a nuclear pore,
// mt / actin = on microtubules / on actin filaments.
const PROTEINS = `
EGF|Epidermal growth factor|growth signal|ext
TNF|Tumour necrosis factor|inflammation signal|ext
INS|Insulin|hormone that lowers blood sugar|ext
TF|Transferrin|carries iron|ext endo:in
APOB|Apolipoprotein B|carries LDL cholesterol|ext
PCSK9|PCSK9|sends LDL receptors to be destroyed|ext endo:in
FN1|Fibronectin|matrix the cell grips|ext
EGFR|EGF receptor|growth-factor receptor|pm endo
ERBB2|HER2|growth-factor receptor|pm
INSR|Insulin receptor|senses insulin|pm
TNFRSF1A|TNF receptor 1|senses TNF|pm
CDH1|E-cadherin|glues cells together|pm
CTNNB1|beta-catenin|cell glue and Wnt gene switch|pm cyto nuc
CTNNA1|alpha-catenin|links cell junctions to actin|pm
CTNND1|p120 catenin|keeps E-cadherin at the surface|pm
ITGA5|Integrin alpha-5|fibronectin receptor|pm
ITGB1|Integrin beta-1|grips the matrix|pm
TLN1|Talin|links integrins to actin|pm
VCL|Vinculin|strengthens the grip|pm
PTK2|Focal adhesion kinase|signals from the grip|pm
PXN|Paxillin|focal adhesion scaffold|pm
ATP1A1|Sodium pump alpha|pumps sodium out|pm
ATP1B1|Sodium pump beta|partner of the sodium pump|pm
CFTR|CFTR|chloride channel|pm er
NHERF1|NHERF1|scaffold under the membrane|pm
EZR|Ezrin|links membrane to actin|pm
KRAS|KRAS|growth signal switch|pm
CAV1|Caveolin-1|shapes caveolae|pm
CAVIN1|Cavin-1|coats caveolae|pm
STX4|Syntaxin 4|lets vesicles fuse|pm
SNAP23|SNAP23|vesicle fusion partner|pm
TFRC|Transferrin receptor|brings in iron|pm endo
LDLR|LDL receptor|takes up cholesterol|pm endo
AP2B1|AP-2 beta|links cargo to clathrin|pm
AP2M1|AP-2 mu|picks cargo for clathrin pits|pm
CLTC|Clathrin|coats budding vesicles|pm
DNM2|Dynamin-2|pinches vesicles off|pm
GRB2|GRB2|links receptors to RAS|cyto
SOS1|SOS1|switches RAS on|cyto
RAF1|RAF1|relays RAS signals|cyto
MAP2K1|MEK1|relays to ERK|cyto
MAPK1|ERK2|growth signal kinase|cyto nuc
CBL|CBL|tags receptors for removal|cyto
HSP90AA1|HSP90|chaperone for signalling proteins|cyto
CDC37|CDC37|HSP90 partner for kinases|cyto
STIP1|HOP|links HSP70 and HSP90|cyto
HSPA8|HSC70|everyday protein chaperone|cyto
STUB1|CHIP|tags misfolded proteins|cyto
IRS1|IRS1|relays insulin signals|cyto
PIK3R1|PI3K p85|docks PI3K on receptors|cyto
PIK3CA|PI3K p110|makes the PIP3 signal|cyto
PDPK1|PDK1|switches AKT on|cyto
AKT1|AKT1|growth and survival kinase|cyto
AKT2|AKT2|insulin signal kinase|cyto
TBC1D4|AS160|holds GLUT4 vesicles back|cyto
ASPSCR1|TUG|tethers GLUT4 vesicles|cyto
TSC1|Hamartin|brake on mTOR|cyto
TSC2|Tuberin|brake on mTOR|cyto
TRADD|TRADD|TNF receptor adaptor|cyto
TRAF2|TRAF2|TNF signal adaptor|cyto
RIPK1|RIPK1|TNF signal kinase|cyto
IKBKG|NEMO|IKK regulator|cyto
IKBKB|IKK-beta|frees NF-κB|cyto
CHUK|IKK-alpha|frees NF-κB|cyto
NFKBIA|IκB-alpha|holds NF-κB in the cytoplasm|cyto
RELA|NF-κB p65|inflammation gene switch|cyto nuc
NFKB1|NF-κB p50|inflammation gene switch|cyto nuc
BTRC|beta-TrCP|marks proteins for destruction|cyto
SKP1|SKP1|ubiquitin ligase adaptor|cyto
CUL1|Cullin 1|ubiquitin ligase scaffold|cyto
RBX1|RBX1|ubiquitin ligase core|cyto
KEAP1|KEAP1|oxidant sensor|cyto
CUL3|Cullin 3|ubiquitin ligase scaffold|cyto
NFE2L2|NRF2|antioxidant gene switch|cyto nuc
AXIN1|Axin 1|scaffold that destroys beta-catenin|cyto
APC|APC|destroys beta-catenin|cyto
GSK3B|GSK3-beta|tags beta-catenin|cyto
CSNK1A1|Casein kinase 1|primes beta-catenin|cyto
APAF1|APAF1|builds the apoptosome|cyto
CASP9|Caspase 9|starts cell death|cyto
CASP3|Caspase 3|executes cell death|cyto
XIAP|XIAP|blocks caspases|cyto
BAX|BAX|punches holes in mitochondria|cyto mito
PRKN|Parkin|clears damaged mitochondria|cyto
DNM1L|DRP1|divides mitochondria|cyto
VCP|p97|extracts proteins for destruction|cyto
UFD1|UFD1|p97 partner|cyto
NPLOC4|NPL4|p97 partner|cyto
SRP54|SRP54|steers new proteins to the ER|cyto
PEX5|PEX5|carries cargo into peroxisomes|cyto perox
PEX7|PEX7|peroxisome cargo receptor|cyto
PEX19|PEX19|delivers peroxisome membrane proteins|cyto
SQSTM1|p62|collects proteins for recycling|cyto
UBQLN1|Ubiquilin-1|shuttles proteins to the proteasome|cyto
PSMD4|Proteasome S5a|proteasome ubiquitin receptor|cyto
TIA1|TIA1|forms stress granules|cyto
RAN|Ran|sets the direction of nuclear transport|nuc cyto
KPNB1|Importin beta|carries cargo into the nucleus|cyto ne:pore nuc
KPNA2|Importin alpha|reads nuclear import signals|cyto nuc
TP53|p53|guardian of the genome|nuc mito
MDM2|MDM2|keeps p53 in check|nuc nucl
EP300|p300|switches genes on|nuc
CREBBP|CBP|switches genes on|nuc
ELK1|ELK1|growth gene switch|nuc
SRF|SRF|serum response factor|nuc
FOS|FOS|early growth gene switch|nuc
JUN|JUN|partner of FOS|nuc
TCF7L2|TCF4|Wnt gene switch|nuc
MAFG|MafG|partner of NRF2 on DNA|nuc
SREBF2|SREBP2|cholesterol gene switch|er golgi nuc
TFEB|TFEB|lysosome gene switch|lyso nuc
TARDBP|TDP-43|RNA splicing regulator|nuc cyto
HNRNPA1|hnRNP A1|RNA-binding protein|nuc
HNRNPA2B1|hnRNP A2/B1|RNA-binding protein|nuc
PARP1|PARP1|spots DNA breaks|nuc
XRCC1|XRCC1|DNA repair scaffold|nuc
LIG3|DNA ligase 3|seals DNA|nuc
BRCA1|BRCA1|repairs broken DNA|nuc
BARD1|BARD1|partner of BRCA1|nuc
PALB2|PALB2|links BRCA1 and BRCA2|nuc
BRCA2|BRCA2|loads RAD51 onto DNA|nuc
RAD51|RAD51|repairs DNA by copying|nuc
RCC1|RCC1|loads Ran on chromatin|nuc
XPO1|Exportin 1|carries cargo out of the nucleus|nuc ne:pore
CSE1L|CAS|returns importin alpha|nuc
NPM1|Nucleophosmin|builds ribosomes|nucl
NCL|Nucleolin|organises ribosomal RNA|nucl
FBL|Fibrillarin|modifies ribosomal RNA|nucl
NOP56|NOP56|snoRNA protein|nucl
NOP58|NOP58|snoRNA protein|nucl
CDKN2A|ARF|holds MDM2 in the nucleolus|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
NUP98|Nup98|lines the nuclear pore|ne:pore
NUP153|Nup153|basket of the nuclear pore|ne:pore-in
NUP214|Nup214|cytoplasmic face of the pore|ne:pore-out
TPR|TPR|filament of the pore basket|ne:pore-in
RANBP2|RanBP2|pore filament facing the cytoplasm|ne:pore-out
RANGAP1|RanGAP1|switches Ran off|ne:pore-out
LMNA|Lamin A|supports the nucleus|ne:in
LMNB1|Lamin B1|supports the nucleus|ne:in
LBR|Lamin B receptor|anchors the lamina|ne
EMD|Emerin|inner nuclear membrane protein|ne
SUN1|SUN1|links nucleus to cytoskeleton|ne
SYNE1|Nesprin-1|links nucleus to actin|ne:out
SEC61A1|Sec61 alpha|channel into the ER|er
SEC61B|Sec61 beta|channel subunit|er
SEC61G|Sec61 gamma|channel subunit|er
SRPRA|SRP receptor alpha|docks SRP at the ER|er
SRPRB|SRP receptor beta|anchors SRP receptor|er
HSPA5|BiP|folds proteins inside the ER|er
CANX|Calnexin|checks protein folding|er
CALR|Calreticulin|checks protein folding|er
PDIA3|ERp57|forms disulfide bonds|er
ERN1|IRE1|senses unfolded proteins|er
EIF2AK3|PERK|senses unfolded proteins|er
ATF6|ATF6|senses unfolded proteins|er
HMGCR|HMG-CoA reductase|makes cholesterol, statin target|er
INSIG1|INSIG1|holds SCAP in the ER|er
SCAP|SCAP|escorts SREBP to the Golgi|er golgi
SYVN1|HRD1|ER quality-control ligase|er
SEL1L|SEL1L|HRD1 partner|er
DERL1|Derlin-1|exit route for misfolded proteins|er
RNF5|RNF5|tags misfolded CFTR|er
SEC23A|Sec23|COPII vesicle coat|er
SEC24A|Sec24|picks COPII cargo|er
SEC13|Sec13|COPII outer coat|er
SEC31A|Sec31|COPII outer coat|er
SAR1A|SAR1|starts COPII budding|er
PREB|SEC12|switches SAR1 on|er
ITPR1|IP3 receptor|releases calcium|er
GOLGA2|GM130|Golgi tether|golgi
GORASP1|GRASP65|stacks Golgi cisternae|golgi
GOLGB1|Giantin|Golgi tether|golgi
USO1|p115|vesicle tether|golgi
RAB1A|RAB1A|ER-to-Golgi traffic switch|golgi
ARF1|ARF1|starts COPI budding|golgi
GBF1|GBF1|switches ARF1 on|golgi
COPA|alpha-COP|COPI coat|golgi
COPB1|beta-COP|COPI coat|golgi
MBTPS1|Site-1 protease|cuts SREBP|golgi
MBTPS2|Site-2 protease|releases active SREBP|golgi
TOMM20|TOM20|import receptor|mito
TOMM22|TOM22|import receptor|mito
TOMM40|TOM40|import channel|mito
TIMM50|TIM50|inner membrane import|mito:in
TIMM23|TIM23|inner membrane channel|mito:in
TIMM17A|TIM17A|channel subunit|mito:in
TIMM44|TIM44|import motor anchor|mito:in
HSPA9|Mortalin|pulls proteins into the matrix|mito:in
HSPD1|HSP60|folds proteins in the matrix|mito:in
HSPE1|HSP10|lid of HSP60|mito:in
TFAM|TFAM|packs mitochondrial DNA|mito:in
POLRMT|Mito RNA polymerase|reads mitochondrial genes|mito:in
TFB2M|TFB2M|starts mitochondrial transcription|mito:in
UQCRC1|UQCRC1|complex III core|mito:in
CYC1|Cytochrome c1|complex III, passes electrons|mito:in
MT-CO1|COX1|complex IV, made in mitochondria|mito:in
MT-CO2|COX2|complex IV, made in mitochondria|mito:in
COX4I1|COX4|complex IV subunit|mito:in
CYCS|Cytochrome c|carries electrons|mito:in cyto
DIABLO|SMAC|releases the caspase brake|mito:in cyto
VDAC1|VDAC1|outer membrane pore|mito
VDAC2|VDAC2|outer membrane pore|mito
HK1|Hexokinase 1|first step of glycolysis|mito
BAK1|BAK|punches holes in mitochondria|mito
BCL2L1|BCL-XL|blocks cell death|mito
BCL2|BCL-2|blocks cell death|mito er
MFN1|Mitofusin 1|fuses mitochondria|mito
MFN2|Mitofusin 2|fuses and tethers mitochondria|mito er
MFF|MFF|recruits DRP1|mito
PINK1|PINK1|flags damaged mitochondria|mito
LAMP2|LAMP2|imports chaperoned proteins|lyso
ATP6V1A|V-ATPase|acidifies the lysosome|lyso
LAMTOR1|LAMTOR1|anchors Ragulator|lyso
LAMTOR2|LAMTOR2|Ragulator subunit|lyso
RRAGA|RagA|senses amino acids|lyso
RRAGC|RagC|senses amino acids|lyso
RPTOR|Raptor|mTORC1 subunit|lyso cyto
MTOR|mTOR|growth controller|lyso cyto
RHEB|RHEB|switches mTOR on|lyso
NPC1|NPC1|exports cholesterol|lyso
NPC2|NPC2|hands cholesterol to NPC1|lyso:in
RAB5A|RAB5A|early endosome switch|endo
EEA1|EEA1|tethers early endosomes|endo
RABEP1|Rabaptin-5|RAB5 partner|endo
RABGEF1|Rabex-5|switches RAB5 on|endo
RAB7A|RAB7A|late endosome switch|endo
RILP|RILP|hooks endosomes to dynein|endo
HGS|HRS|sorts tagged receptors|endo
STAM|STAM|HRS partner|endo
TSG101|TSG101|sorts receptors for destruction|endo
SLC2A4|GLUT4|lets glucose in|endo pm
VAMP2|VAMP2|vesicle fusion protein|endo
LNPEP|IRAP|GLUT4 vesicle protein|endo
RAB10|RAB10|moves GLUT4 vesicles|endo
PEX14|PEX14|docks cargo receptors|perox
PEX13|PEX13|import pore|perox
PEX3|PEX3|receives membrane proteins|perox
CAT|Catalase|breaks down hydrogen peroxide|perox:in
ACOX1|ACOX1|burns long fatty acids|perox:in
TUBA1B|alpha-tubulin|microtubule building block|cytosk:mt
TUBB|beta-tubulin|microtubule building block|cytosk:mt
KIF5B|Kinesin-1|walks cargo outwards|cytosk:mt
KLC1|Kinesin light chain|grips kinesin cargo|cytosk:mt
DYNC1H1|Dynein|walks cargo inwards|cytosk:mt
DCTN1|Dynactin|activates dynein|cytosk:mt
ACTB|Actin|filaments under the membrane|cytosk:actin
PFN1|Profilin|feeds actin growth|cytosk:actin
CFL1|Cofilin|cuts actin filaments|cytosk:actin
`;

// Interactions: two proteins that bind. Where they could meet in more than one
// place, the place is given (SYMBOL@place); a trailing @place applies to both.
const LINKS = `
EGF EGFR@pm
EGFR@pm ERBB2
EGFR@pm GRB2
EGFR@pm CBL
EGFR@pm CAV1
EGFR@endo HGS
CBL GRB2
GRB2 SOS1
GRB2 DNM2
IRS1 GRB2
SOS1 KRAS
KRAS RAF1
RAF1 MAP2K1
CDC37 RAF1
MAP2K1 MAPK1@cyto
MAPK1@nuc ELK1
MAPK1@nuc FOS
ELK1 SRF
FOS JUN
JUN CREBBP
HSP90AA1 ERBB2
HSP90AA1 CDC37
HSP90AA1 STIP1
STIP1 HSPA8
HSPA8 STUB1
HSP90AA1 STUB1
INS INSR
INSR IRS1
IRS1 PIK3R1
PIK3R1 PIK3CA
PDPK1 AKT1
PDPK1 AKT2
AKT2 TBC1D4
TBC1D4 RAB10
TBC1D4 LNPEP
ASPSCR1 SLC2A4@endo
VAMP2 STX4
STX4 SNAP23
AKT1 TSC2
TSC1 TSC2
TSC2 RHEB
TNF TNFRSF1A
TNFRSF1A TRADD
TRADD TRAF2
TRADD RIPK1
RIPK1 IKBKG
IKBKG IKBKB
IKBKG CHUK
IKBKB CHUK
IKBKB NFKBIA
NFKBIA RELA@cyto
NFKBIA NFKB1@cyto
RELA NFKB1 @cyto
RELA NFKB1 @nuc
RELA@nuc EP300
RELA@nuc CREBBP
BTRC NFKBIA
BTRC CTNNB1@cyto
BTRC SKP1
SKP1 CUL1
CUL1 RBX1
CDH1 CTNNB1@pm
CTNNB1@pm CTNNA1
CDH1 CTNND1
CTNNA1 ACTB
CTNNB1@cyto AXIN1
CTNNB1@cyto APC
AXIN1 APC
AXIN1 GSK3B
AXIN1 CSNK1A1
CTNNB1@nuc TCF7L2
CTNNB1@nuc EP300
KEAP1 NFE2L2@cyto
KEAP1 CUL3
CUL3 RBX1
SQSTM1 KEAP1
NFE2L2@nuc MAFG
NFE2L2@nuc CREBBP
TP53 MDM2 @nuc
TP53@nuc EP300
TP53@mito BCL2L1
TP53@mito BAK1
MDM2@nucl CDKN2A
NPM1 CDKN2A
NPM1 NCL
FBL NOP56
NOP56 NOP58
PARP1 XRCC1
XRCC1 LIG3
BRCA1 BARD1
BRCA1 PALB2
PALB2 BRCA2
BRCA2 RAD51
TARDBP@nuc HNRNPA1
TARDBP@nuc HNRNPA2B1
HNRNPA1 HNRNPA2B1
TARDBP@cyto TIA1
TARDBP@cyto SQSTM1
TARDBP@cyto UBQLN1
UBQLN1 PSMD4
KPNA2 KPNB1 @cyto
KPNB1@ne NUP62
KPNB1@ne NUP153
KPNB1@ne NUP98
KPNB1@ne RANBP2
KPNB1 RAN @nuc
RAN@nuc RCC1
RAN XPO1 @nuc
RAN@nuc CSE1L
KPNA2@nuc CSE1L
XPO1@ne NUP214
RAN@cyto RANGAP1
RAN@cyto RANBP2
RANBP2 RANGAP1
NUP62 NUP214
NUP153 TPR
LMNA EMD
LMNB1 LBR
LMNA SUN1
SUN1 SYNE1
SYNE1 ACTB
SRP54 SRPRA
SRPRA SRPRB
SEC61A1 SEC61B
SEC61A1 SEC61G
HSPA5 SEC61A1
HSPA5 ERN1
HSPA5 EIF2AK3
HSPA5 ATF6
CANX PDIA3
CALR PDIA3
HMGCR INSIG1
SCAP@er INSIG1
SCAP SREBF2 @er
SCAP SREBF2 @golgi
SCAP@er SEC24A
SEC23A SEC24A
SEC13 SEC31A
SEC23A SEC31A
SAR1A SEC23A
PREB SAR1A
SYVN1 SEL1L
SYVN1 DERL1
RNF5 DERL1
VCP DERL1
VCP UFD1
UFD1 NPLOC4
CFTR@er CANX
CFTR@er HSPA8
CFTR@er HSP90AA1
CFTR@er STUB1
CFTR@er RNF5
CFTR@pm NHERF1
NHERF1 EZR
EZR ACTB
BCL2@er ITPR1
MFN2@er MFN1
MFN1 MFN2@mito
GOLGA2 GORASP1
GOLGA2 USO1
GOLGB1 USO1
GOLGA2 RAB1A
USO1 RAB1A
ARF1 GBF1
ARF1 COPB1
COPA COPB1
SREBF2@golgi MBTPS1
SREBF2@golgi MBTPS2
SREBF2@nuc CREBBP
TOMM20 TOMM40
TOMM22 TOMM40
TOMM22 TIMM50
TIMM23 TIMM50
TIMM23 TIMM17A
TIMM44 TIMM23
HSPA9 TIMM44
HSPA9 HSPD1
HSPD1 HSPE1
TFAM POLRMT
POLRMT TFB2M
UQCRC1 CYC1
CYCS@mito CYC1
CYCS@mito MT-CO2
MT-CO2 MT-CO1
MT-CO1 COX4I1
VDAC1 HK1
VDAC2 BAK1
BAK1 BCL2L1
BAX BCL2 @mito
BAX@mito BCL2L1
MFF DNM1L
PINK1 PRKN
PRKN MFN2@mito
PRKN VDAC1
CYCS@cyto APAF1
APAF1 CASP9
CASP9 CASP3
XIAP CASP9
XIAP CASP3
DIABLO@cyto XIAP
LAMTOR1 LAMTOR2
LAMTOR1 RRAGA
LAMTOR1 RRAGC
RRAGA RRAGC
RRAGA RPTOR@lyso
RRAGC RPTOR@lyso
RPTOR MTOR @lyso
RPTOR MTOR @cyto
MTOR@lyso RHEB
ATP6V1A LAMTOR1
RRAGC TFEB@lyso
MTOR TFEB @lyso
LAMP2 HSPA8
NPC1 NPC2
RAB5A EEA1
RAB5A RABEP1
RABEP1 RABGEF1
RAB7A RILP
RILP DCTN1
HGS STAM
HGS TSG101
TF TFRC @endo
TF@ext TFRC@pm
AP2M1 TFRC@pm
AP2M1 AP2B1
AP2B1 CLTC
LDLR@pm APOB
LDLR@pm PCSK9@ext
LDLR PCSK9 @endo
PEX5@perox PEX14
PEX14 PEX13
PEX5@perox CAT
PEX5@perox ACOX1
PEX5@cyto PEX7
PEX19 PEX3
TUBA1B TUBB
KIF5B KLC1
KIF5B TUBB
DYNC1H1 DCTN1
DCTN1 TUBB
ACTB PFN1
ACTB CFL1
FN1 ITGA5
ITGA5 ITGB1
ITGB1 TLN1
ITGB1 PTK2
TLN1 VCL
VCL ACTB
PTK2 PXN
PXN VCL
ATP1A1 ATP1B1
CAV1 CAVIN1
`;

// Proteins that share one organelle (one mitochondrion, one vesicle ...) in the model
const TOGETHER = [
  'CYCS@mito BAK1 DIABLO@mito VDAC2',
  'PINK1 VDAC1 MFN2@mito MFN1 MFF',
  'SLC2A4@endo VAMP2 LNPEP RAB10',
  'EGFR@endo HGS RAB5A',
  'PEX3 PEX14',
  'TFRC@endo LDLR@endo',
];

// Moves: proteins change place, and the network rewires. rest = copies present
// in a resting cell only, on = copies present once the move has happened, gone =
// destroyed on the way, travel = who moves where, cue = the signal that starts it.
const MOVES = [
  { key: 'nfkb', name: 'Inflammation', title: 'TNF sends NF-κB into the nucleus',
    rest: 'RELA@cyto NFKB1@cyto NFKBIA', on: 'RELA@nuc NFKB1@nuc', gone: 'NFKBIA',
    travel: 'RELA@cyto>RELA@nuc NFKB1@cyto>NFKB1@nuc', cue: 'TNF TNFRSF1A TRADD RIPK1 IKBKG IKBKB NFKBIA',
    text: 'TNF outside the cell starts a relay to the IKK kinases, which mark IκBα for destruction. Freed, NF-κB moves into the nucleus and switches on inflammation genes.' },
  { key: 'apop', name: 'Cell death', title: 'Mitochondria release death signals',
    rest: 'BAX@cyto CYCS@mito DIABLO@mito', on: 'BAX@mito CYCS@cyto DIABLO@cyto',
    travel: 'BAX@cyto>BAX@mito CYCS@mito>CYCS@cyto DIABLO@mito>DIABLO@cyto', cue: '',
    text: 'BAX moves onto mitochondria and, with BAK, opens holes in their outer membrane. Cytochrome c and SMAC escape: cytochrome c builds the apoptosome with APAF1, SMAC disarms XIAP, and caspases take the cell apart.' },
  { key: 'tfeb', name: 'Starvation', title: 'TFEB leaves the lysosome',
    rest: 'TFEB@lyso MTOR@lyso RPTOR@lyso', on: 'TFEB@nuc MTOR@cyto RPTOR@cyto',
    travel: 'TFEB@lyso>TFEB@nuc MTOR@lyso>MTOR@cyto RPTOR@lyso>RPTOR@cyto', cue: '',
    text: 'With nutrients around, mTORC1 sits on lysosomes and keeps TFEB out of the nucleus. When food runs out, mTORC1 lets go and TFEB moves into the nucleus to switch on genes for new lysosomes and recycling.' },
  { key: 'glut4', name: 'Insulin', title: 'GLUT4 goes to the surface',
    rest: 'SLC2A4@endo', on: 'SLC2A4@pm', travel: 'SLC2A4@endo>SLC2A4@pm', cue: 'INS INSR IRS1 PIK3R1 PIK3CA',
    text: 'Insulin switches on AKT2, which releases the brake AS160. Vesicles carrying the glucose channel GLUT4 fuse with the membrane, and muscle and fat cells take up sugar from the blood.' },
  { key: 'nrf2', name: 'Oxidative stress', title: 'NRF2 escapes KEAP1',
    rest: 'NFE2L2@cyto', on: 'NFE2L2@nuc', travel: 'NFE2L2@cyto>NFE2L2@nuc', cue: '',
    text: 'KEAP1 normally hands NRF2 over for destruction. Oxidants switch KEAP1 off, so NRF2 builds up, moves into the nucleus and with MafG switches on antioxidant genes.' },
  { key: 'als', name: 'ALS', title: 'TDP-43 leaves the nucleus', disease: true,
    rest: 'TARDBP@nuc', on: 'TARDBP@cyto', travel: 'TARDBP@nuc>TARDBP@cyto', cue: '',
    text: 'In nearly all people with ALS, TDP-43 disappears from the nucleus of motor neurons and clumps in the cytoplasm. Its splicing partners lose it, while p62, ubiquilin and stress-granule proteins gain it.' },
  { key: 'cf', name: 'Cystic fibrosis', title: 'CFTR is stuck in the ER', disease: true,
    rest: 'CFTR@pm', on: '', fail: 'CFTR@er>CFTR@pm', cue: '',
    text: 'The most common cystic fibrosis mutation, F508del, makes CFTR fold badly. Quality control in the ER (calnexin, HSC70, CHIP, RNF5) catches it and sends it for destruction, so it never reaches the membrane.' },
];

const D2R = Math.PI / 180;
const $ = s => document.querySelector(s);
const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// small vector helpers on plain arrays
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// any unit vector perpendicular to d
const perp = d => v3.norm(v3.cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));

// ------------------------------------------------------------------ network --
// Every protein gets one "copy" per place it is found in. Interactions join copies
// that meet; dotted identity links join the copies of the same protein.
const NET = (() => {
  const PK = PLACES.map(p => p[0]), placeIdx = new Map(PK.map((k, i) => [k, i]));
  const contact = new Set();
  PK.forEach((_, i) => contact.add(i + '-' + i));
  CONTACTS.split(/\s+/).filter(Boolean).forEach(s => {
    const [a, b] = s.split('-').map(k => placeIdx.get(k));
    contact.add(a + '-' + b); contact.add(b + '-' + a);
  });
  const sym = [], name = [], role = [], pPlaces = [], pCopies = [], index = new Map();
  const cProt = [], cPlace = [], cHint = [];
  const copyOf = new Map(); // 'SYM@place' -> copy
  PROTEINS.trim().split('\n').forEach(line => {
    const [s, n, r, pl] = line.split('|');
    if (index.has(s)) console.warn('duplicate protein', s);
    const p = sym.length;
    index.set(s, p); sym.push(s); name.push(n); role.push(r); pPlaces.push([]); pCopies.push([]);
    pl.trim().split(/\s+/).forEach(tok => {
      const [k, h] = tok.split(':'), pi = placeIdx.get(k);
      if (pi === undefined) console.warn('unknown place', s, k);
      const c = cProt.length;
      cProt.push(p); cPlace.push(pi); cHint.push(h || '');
      pPlaces[p].push(pi); pCopies[p].push(c);
      copyOf.set(s + '@' + k, c);
    });
  });
  const P = sym.length, NC = cProt.length;
  // "SYM" or "SYM@place" -> copy (the protein's usual place when not given)
  const resolve = t => {
    if (t.includes('@')) { const c = copyOf.get(t); if (c === undefined) console.warn('no such copy', t); return c; }
    const p = index.get(t);
    if (p === undefined) { console.warn('no such protein', t); return undefined; }
    return pCopies[p][0];
  };
  // interactions
  const eu = [], ev = [], seen = new Set();
  LINKS.trim().split('\n').forEach(line => {
    const tk = line.trim().split(/\s+/);
    let both = null;
    if (tk.length === 3 && tk[2][0] === '@') both = tk[2].slice(1);
    const ends = tk.slice(0, 2).map(t => (both && !t.includes('@') ? t + '@' + both : t));
    const opts = [];
    const cand = ends.map(t => {
      if (t.includes('@')) { const c = copyOf.get(t); if (c === undefined) console.warn('no such copy in', line, t); return [c]; }
      const p = index.get(t);
      if (p === undefined) { console.warn('no such protein in', line, t); return []; }
      return pCopies[p];
    });
    for (const a of cand[0]) for (const b of cand[1]) {
      if (a === undefined || b === undefined) continue;
      const pa = cPlace[a], pb = cPlace[b];
      if (pa === pb) opts.push([0, a, b]); else if (contact.has(pa + '-' + pb)) opts.push([1, a, b]);
    }
    if (!opts.length) { console.warn('these proteins never meet:', line); return; }
    opts.sort((x, y) => x[0] - y[0]);
    if (opts.length > 1 && opts[1][0] === opts[0][0]) console.warn('ambiguous place for', line, opts.map(o => PK[cPlace[o[1]]] + '/' + PK[cPlace[o[2]]]).join(' '));
    const [, a, b] = opts[0], key = Math.min(a, b) + '-' + Math.max(a, b);
    if (seen.has(key)) { console.warn('duplicate interaction', line); return; }
    if (cProt[a] === cProt[b]) { console.warn('self interaction', line); return; }
    seen.add(key); eu.push(a); ev.push(b);
  });
  const E = eu.length;
  // identity links: every extra copy joins the protein's usual copy (or the nearest one in the chain)
  const iu = [], iv = [];
  for (let p = 0; p < P; p++) {
    const cs = pCopies[p];
    for (let k = 1; k < cs.length; k++) { iu.push(cs[k === 1 ? 0 : k - 1]); iv.push(cs[k]); }
  }
  const I = iu.length;
  // moves
  const cScen = new Int8Array(NC), cMode = new Int8Array(NC); // mode 1 rest only, 2 after the move only, 3 destroyed
  const list = s => (s || '').trim().split(/\s+/).filter(Boolean);
  MOVES.forEach((m, k) => {
    const mark = (s, mode) => list(s).forEach(t => {
      const c = resolve(t);
      if (c === undefined) return;
      if (cScen[c] && cScen[c] !== k + 1) console.warn('copy in two moves', t);
      cScen[c] = k + 1; cMode[c] = mode;
    });
    mark(m.rest, 1); mark(m.on, 2); mark(m.gone, 3);
    m.travelers = list(m.travel).map(s => s.split('>').map(resolve));
    m.fails = list(m.fail).map(s => s.split('>').map(resolve));
    m.cueCopies = list(m.cue).map(resolve);
  });
  // adjacency over copies: interactions (type 0) and identity links (type 1)
  const cnt = new Int32Array(NC + 1);
  const all = [];
  for (let e = 0; e < E; e++) all.push([eu[e], ev[e], 0]);
  for (let e = 0; e < I; e++) all.push([iu[e], iv[e], 1]);
  for (const [a, b] of all) { cnt[a + 1]++; cnt[b + 1]++; }
  for (let i = 0; i < NC; i++) cnt[i + 1] += cnt[i];
  const adjS = cnt.slice(), adj = new Int32Array(2 * all.length), adjT = new Int8Array(2 * all.length), fill = cnt.slice(0, NC);
  for (const [a, b, t] of all) { adj[fill[a]] = b; adjT[fill[a]++] = t; adj[fill[b]] = a; adjT[fill[b]++] = t; }
  const cDeg = new Int32Array(NC);
  for (let e = 0; e < E; e++) { cDeg[eu[e]]++; cDeg[ev[e]]++; }
  const partners = Array.from({ length: P }, () => new Set());
  for (let e = 0; e < E; e++) { partners[cProt[eu[e]]].add(cProt[ev[e]]); partners[cProt[ev[e]]].add(cProt[eu[e]]); }
  const pDeg = new Int32Array(P);
  partners.forEach((s, p) => { pDeg[p] = s.size; });
  const pOrd = Array.from({ length: P }, (_, i) => i).sort((a, b) => pDeg[b] - pDeg[a] || a - b);
  const maxDeg = Math.max(...pDeg), maxCDeg = Math.max(...cDeg);
  return { PK, placeIdx, contact, P, NC, E, I, sym, name, role, pPlaces, pCopies, index, cProt, cPlace, cHint, copyOf,
    resolve, eu, ev, iu, iv, cScen, cMode, adjS, adj, adjT, cDeg, partners, pDeg, pOrd, maxDeg, maxCDeg };
})();
const A = s => NET.index.get(s);   // protein index from its symbol
const CP = s => NET.resolve(s);    // copy index from 'SYM' or 'SYM@place'

// ---------------------------------------------------------------- the cell --
// An illustrative human cell, about 20 micrometres across, scaled to radius 1.
const CELL = (() => {
  const rng = mulberry(17);
  const pm = [1.0, 0.8, 0.94];                         // plasma membrane: a slightly flattened ellipsoid
  const nuc = { c: [-0.12, 0.0, -0.05], r: 0.34 };     // nucleus
  const nucl = { c: [-0.035, 0.075, 0.025], r: 0.095 }; // nucleolus, inside it
  const gdir = v3.norm([0.55, 0.3, 0.62]);             // the Golgi sits on this side of the nucleus
  const er = { r: [0.41, 0.455, 0.5] };                // ER sheets wrapped around the nucleus
  const golgi = { r: [0.575, 0.605, 0.635, 0.665, 0.695], ang: [0.36, 0.34, 0.31, 0.28, 0.24] };
  const centro = v3.add(nuc.c, v3.mul(gdir, 0.53));   // centrosome, where microtubules start
  const eScale = p => Math.sqrt((p[0] / pm[0]) ** 2 + (p[1] / pm[1]) ** 2 + (p[2] / pm[2]) ** 2);
  // ER sheet pattern: the same formula is used in the ER shader
  const erMask = (d, k) => {
    const a = Math.sin(5.3 * d[0] + 1.7 * k + 0.3) * Math.sin(4.1 * d[1] - 0.9 * k + 1.1) * Math.sin(4.7 * d[2] + 2.3 * k + 0.5);
    const b = Math.sin(9.1 * d[0] - 6.3 * d[2] + 3.1 * k) * Math.sin(7.7 * d[1] + 5.2 * d[0] - 1.3 * k);
    const g = v3.dot(d, gdir);
    return a + 0.45 * b + 0.18 - Math.max(0, g - 0.72) * 6;
  };
  // free spots in the cytoplasm for organelles
  const spots = [];
  const okSpot = (p, r) => {
    const e = eScale(p);
    if (e > 0.9 - r * 1.2) return false;
    const dn = v3.len(v3.sub(p, nuc.c));
    if (dn < 0.56 + r) return false;
    const dg = v3.sub(p, nuc.c), ang = Math.acos(clamp(v3.dot(v3.norm(dg), gdir), -1, 1));
    if (ang < 0.5 && dn < 0.8) return false;
    return spots.every(s => v3.len(v3.sub(s.c, p)) > s.r + r + 0.05);
  };
  const place = (n, r, rmin, rmax, tries) => {
    const out = [];
    for (let t = 0; t < tries && out.length < n; t++) {
      const z = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - z * z);
      const rr = rmin + (rmax - rmin) * rng();
      const p = [s * Math.cos(th) * rr * pm[0], z * rr * pm[1], s * Math.sin(th) * rr * pm[2]];
      if (!okSpot(p, r)) continue;
      const o = { c: p, r };
      spots.push(o); out.push(o);
    }
    return out;
  };
  // mitochondria: elongated, lying across the radial direction
  const mitos = place(7, 0.12, 0.55, 0.86, 4000).map(o => {
    const radial = v3.norm(o.c), t = perp(radial), b = v3.cross(radial, t), a = rng() * Math.PI;
    const axis = v3.norm(v3.add(v3.mul(t, Math.cos(a)), v3.mul(b, Math.sin(a))));
    return { c: o.c, axis, a: 0.115 + 0.03 * rng(), b: 0.036 };
  });
  const lysos = place(7, 0.05, 0.5, 0.78, 4000).map(o => ({ c: o.c, r: 0.044 + 0.01 * rng() }));
  const endos = place(8, 0.045, 0.62, 0.92, 4000).map(o => ({ c: o.c, r: 0.038 + 0.01 * rng() }));
  const peroxs = place(5, 0.035, 0.5, 0.88, 4000).map(o => ({ c: o.c, r: 0.03 }));
  // nuclear pores: evenly spread over the envelope
  const pores = [];
  const NP = 44, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < NP; i++) {
    const y = 1 - 2 * (i + 0.5) / NP, s = Math.sqrt(1 - y * y), th = ga * i + 0.4;
    pores.push(v3.norm([Math.cos(th) * s, y, Math.sin(th) * s]));
  }
  // microtubules: from the centrosome out to the cell edge, bending around the nucleus
  const mts = [];
  for (let i = 0; i < 34; i++) {
    const z = 1 - 2 * (i + 0.5) / 34, s = Math.sqrt(1 - z * z), th = ga * i * 1.3 + 1.1;
    const d = v3.norm([Math.cos(th) * s, z * 0.8, Math.sin(th) * s]);
    if (v3.dot(d, v3.norm(v3.sub(nuc.c, centro))) > 0.55) continue;
    const pts = [centro.slice()];
    let p = centro.slice(), dir = d;
    for (let k = 0; k < 40; k++) {
      p = v3.add(p, v3.mul(dir, 0.045));
      const off = v3.sub(p, nuc.c), dn = v3.len(off);
      if (dn < 0.53) p = v3.add(nuc.c, v3.mul(off, 0.53 / dn)); // slide around the nucleus and its ER
      dir = v3.norm(v3.add(dir, v3.mul(v3.norm(v3.sub(p, nuc.c)), 0.12)));
      pts.push(p.slice());
      if (eScale(p) > 0.93) break;
    }
    if (pts.length > 4) mts.push(pts);
  }
  return { pm, nuc, nucl, gdir, er, golgi, centro, erMask, eScale, mitos, lysos, endos, peroxs, pores, mts };
})();

// ------------------------------------------------------------------ layout --
// Places every copy where it belongs (on a membrane, inside an organelle, in the
// cytoplasm), with interacting proteins pulled together. Seeded, so the cell
// looks the same on every visit. It takes about 0.1 s on a desktop (measured headless;
// a headset is likely slower, not measured; before any loading card), so its result is stored below in
// LAYOUT_DATA by node packages/spatial/src/layout.mjs, which runs this same code;
// the page solves it again only when the lists or the cell no longer match.
function solveLayout() {
  const { NC, cPlace, cHint, cProt, eu, ev, iu, iv, PK } = NET;
  const K = PK.reduce((o, k, i) => (o[k] = i, o), {});
  const rng = mulberry(5);
  const pos = new Float32Array(NC * 3);
  const inst = new Int32Array(NC).fill(-1); // which mitochondrion / lysosome / vesicle / peroxisome
  const multi = { [K.mito]: CELL.mitos, [K.lyso]: CELL.lysos, [K.endo]: CELL.endos, [K.perox]: CELL.peroxs };
  const randDir = () => { const z = rng() * 2 - 1, t = rng() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  const { nuc, nucl, er, golgi, gdir, pm } = CELL;
  const toEll = (p, s) => { const e = CELL.eScale(p) || 1; return v3.mul(p, s / e); };
  // keeps p inside the cytoplasm: inside the membrane, outside the nucleus and its ER
  const cytoClamp = p => {
    let q = p;
    if (CELL.eScale(q) > 0.92) q = toEll(q, 0.92);
    const off = v3.sub(q, nuc.c), d = v3.len(off);
    if (d < 0.56) q = v3.add(nuc.c, v3.mul(off, 0.56 / (d || 1)));
    return q;
  };
  // all microtubule segments in one flat array: ax ay az bx by bz
  const SEG = [];
  CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) SEG.push(...m[k], ...m[k + 1]); });
  const nearestOnMT = p => {
    let bx = 0, by = 0, bz = 0, bd = Infinity;
    for (let o = 0; o < SEG.length; o += 6) {
      const ax = SEG[o], ay = SEG[o + 1], az = SEG[o + 2], ux = SEG[o + 3] - ax, uy = SEG[o + 4] - ay, uz = SEG[o + 5] - az;
      const t = clamp(((p[0] - ax) * ux + (p[1] - ay) * uy + (p[2] - az) * uz) / (ux * ux + uy * uy + uz * uz || 1), 0, 1);
      const qx = ax + ux * t, qy = ay + uy * t, qz = az + uz * t, d = (p[0] - qx) ** 2 + (p[1] - qy) ** 2 + (p[2] - qz) ** 2;
      if (d < bd) { bd = d; bx = qx; by = qy; bz = qz; }
    }
    return [bx, by, bz];
  };
  // project a copy onto its place; free = before organelles are assigned
  const project = (c, p, free) => {
    const pl = cPlace[c], h = cHint[c];
    if (pl === K.ext) return toEll(p, 1.075);
    if (pl === K.pm) return toEll(p, 1.0);
    if (pl === K.cyto) return cytoClamp(p);
    if (pl === K.cytosk) {
      if (h === 'actin') return toEll(p, 0.945);
      return nearestOnMT(p);
    }
    if (pl === K.nuc) {
      let off = v3.sub(p, nuc.c), d = v3.len(off);
      let q = d > 0.3 ? v3.add(nuc.c, v3.mul(off, 0.3 / d)) : p;
      const o2 = v3.sub(q, nucl.c), d2 = v3.len(o2);
      if (d2 < nucl.r + 0.025) q = v3.add(nucl.c, v3.mul(o2, (nucl.r + 0.025) / (d2 || 1)));
      return q;
    }
    if (pl === K.nucl) {
      const off = v3.sub(p, nucl.c), d = v3.len(off);
      return d > nucl.r * 0.78 ? v3.add(nucl.c, v3.mul(off, nucl.r * 0.78 / d)) : p;
    }
    if (pl === K.ne) {
      const r = nuc.r + (h === 'in' ? -0.016 : h === 'out' ? 0.016 : 0);
      return v3.add(nuc.c, v3.mul(v3.norm(v3.sub(p, nuc.c)), r));
    }
    if (pl === K.er) {
      const off = v3.sub(p, nuc.c), d = v3.len(off), dir = v3.norm(off);
      let k = 0;
      for (let j = 1; j < er.r.length; j++) if (Math.abs(er.r[j] - d) < Math.abs(er.r[k] - d)) k = j;
      return v3.add(nuc.c, v3.mul(dir, er.r[k]));
    }
    if (pl === K.golgi) {
      const off = v3.sub(p, nuc.c), d = v3.len(off);
      let k = 0;
      for (let j = 1; j < golgi.r.length; j++) if (Math.abs(golgi.r[j] - d) < Math.abs(golgi.r[k] - d)) k = j;
      let dir = v3.norm(off);
      const ang = Math.acos(clamp(v3.dot(dir, gdir), -1, 1)), lim = golgi.ang[k] * 0.85;
      if (ang > lim) {
        const side = v3.norm(v3.sub(dir, v3.mul(gdir, v3.dot(dir, gdir))));
        dir = v3.add(v3.mul(gdir, Math.cos(lim)), v3.mul(side, Math.sin(lim)));
      }
      return v3.add(nuc.c, v3.mul(dir, golgi.r[k]));
    }
    const list = multi[pl];
    if (list) {
      if (free || inst[c] < 0) return cytoClamp(p);
      const o = list[inst[c]], inside = h === 'in';
      if (pl === K.mito) {
        // ellipsoid along o.axis
        const off = v3.sub(p, o.c), ax = v3.dot(off, o.axis), rad = v3.sub(off, v3.mul(o.axis, ax));
        let rl = v3.len(rad), rd = rl > 1e-6 ? v3.mul(rad, 1 / rl) : perp(o.axis);
        const s = inside ? 0.55 : 1.0;
        // point on the ellipsoid in the same "direction" in scaled coordinates
        let u = ax / o.a, w = rl / o.b;
        const n = Math.hypot(u, w) || 1;
        u = u / n * s; w = w / n * s;
        if (inside) { u = clamp(ax / o.a, -0.75, 0.75); w = Math.min(rl / o.b, 0.5); }
        return v3.add(o.c, v3.add(v3.mul(o.axis, u * o.a), v3.mul(rd, w * o.b)));
      }
      const off = v3.sub(p, o.c), d = v3.len(off) || 1;
      const r = inside ? o.r * 0.45 : o.r;
      if (inside && d < r) return p;
      return v3.add(o.c, v3.mul(off, r / d));
    }
    return p;
  };
  // starting points
  const P = [];
  for (let c = 0; c < NC; c++) {
    const pl = cPlace[c];
    let p;
    if (pl === K.nuc || pl === K.nucl || pl === K.ne || pl === K.er || pl === K.golgi) p = v3.add(nuc.c, v3.mul(randDir(), 0.2 + 0.3 * rng()));
    else p = v3.mul(randDir(), 0.6 + 0.3 * rng());
    if (pl === K.golgi) p = v3.add(nuc.c, v3.mul(v3.norm(v3.add(gdir, v3.mul(randDir(), 0.25))), 0.63));
    if (pl === K.er) {
      let d = randDir(), k = Math.floor(rng() * 3);
      for (let t = 0; t < 200 && CELL.erMask(d, k) < 0.25; t++) d = randDir();
      p = v3.add(nuc.c, v3.mul(d, er.r[k]));
    }
    P.push(project(c, p, true));
  }
  const edges = [];
  for (let e = 0; e < eu.length; e++) edges.push([eu[e], ev[e], cPlace[eu[e]] === cPlace[ev[e]] ? 0.05 : 0.065, 1]);
  for (let e = 0; e < iu.length; e++) edges.push([iu[e], iv[e], 0.18, 0.04]);
  const X = new Float64Array(NC * 3), F = new Float64Array(NC * 3);
  const sync = () => { for (let c = 0; c < NC; c++) { X[3 * c] = P[c][0]; X[3 * c + 1] = P[c][1]; X[3 * c + 2] = P[c][2]; } };
  const relax = (iters, free, step0) => {
    sync();
    const R = 0.075, R2 = R * R;
    for (let it = 0; it < iters; it++) {
      const step = step0 * (1 - it / iters) + 0.004;
      F.fill(0);
      for (const [a, b, L, k] of edges) {
        const dx = X[3 * b] - X[3 * a], dy = X[3 * b + 1] - X[3 * a + 1], dz = X[3 * b + 2] - X[3 * a + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = k * (l - L) / l;
        F[3 * a] += dx * f; F[3 * a + 1] += dy * f; F[3 * a + 2] += dz * f;
        F[3 * b] -= dx * f; F[3 * b + 1] -= dy * f; F[3 * b + 2] -= dz * f;
      }
      for (let a = 0; a < NC; a++) {
        const ax = X[3 * a], ay = X[3 * a + 1], az = X[3 * a + 2];
        for (let b = a + 1; b < NC; b++) {
          const dx = X[3 * b] - ax, dy = X[3 * b + 1] - ay, dz = X[3 * b + 2] - az;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > R2) continue;
          const d = Math.sqrt(d2) || 1e-4, f = 0.6 * (R - d) / d;
          F[3 * a] -= dx * f; F[3 * a + 1] -= dy * f; F[3 * a + 2] -= dz * f;
          F[3 * b] += dx * f; F[3 * b + 1] += dy * f; F[3 * b + 2] += dz * f;
        }
      }
      for (let c = 0; c < NC; c++) {
        const fx = F[3 * c], fy = F[3 * c + 1], fz = F[3 * c + 2], l = Math.sqrt(fx * fx + fy * fy + fz * fz), s = l > step ? step / l : 1;
        const q = project(c, [X[3 * c] + fx * s, X[3 * c + 1] + fy * s, X[3 * c + 2] + fz * s], free);
        X[3 * c] = q[0]; X[3 * c + 1] = q[1]; X[3 * c + 2] = q[2];
      }
    }
    for (let c = 0; c < NC; c++) P[c] = [X[3 * c], X[3 * c + 1], X[3 * c + 2]];
  };
  relax(160, true, 0.05);
  // give each group of copies in a multi-organelle place its own organelle
  const together = new Map();
  TOGETHER.forEach((g, gi) => g.split(/\s+/).forEach(t => { const c = CP(t); if (c !== undefined) together.set(c, gi); }));
  for (const pl of Object.keys(multi).map(Number)) {
    const cs = [];
    for (let c = 0; c < NC; c++) if (cPlace[c] === pl) cs.push(c);
    const par = new Map(cs.map(c => [c, c]));
    const find = x => { while (par.get(x) !== x) x = par.get(x); return x; };
    const join = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) par.set(ra, rb); };
    for (let e = 0; e < eu.length; e++) if (cPlace[eu[e]] === pl && cPlace[ev[e]] === pl) join(eu[e], ev[e]);
    const byG = new Map();
    for (const c of cs) if (together.has(c)) { const g = together.get(c); if (byG.has(g)) join(byG.get(g), c); else byG.set(g, c); }
    const groups = new Map();
    for (const c of cs) { const r = find(c); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(c); }
    const gl = [...groups.values()].sort((x, y) => y.length - x.length);
    const used = new Set(), list = multi[pl];
    for (const g of gl) {
      const cen = v3.mul(g.reduce((s, c) => v3.add(s, P[c]), [0, 0, 0]), 1 / g.length);
      let best = -1, bd = Infinity;
      list.forEach((o, i) => { const d = v3.len(v3.sub(o.c, cen)) + (used.has(i) ? 10 : 0); if (d < bd) { bd = d; best = i; } });
      used.add(best);
      g.forEach(c => { inst[c] = best; P[c] = v3.add(list[best].c, v3.mul(randDir(), 0.02)); });
    }
  }
  relax(220, false, 0.03);
  // ER proteins sit on the sheets, not in the holes between them: move each to the nearest sheet point
  for (let c = 0; c < NC; c++) {
    if (cPlace[c] !== K.er) continue;
    const dir0 = v3.norm(v3.sub(P[c], nuc.c));
    let best = null, bd = Infinity;
    for (let k = 0; k < er.r.length; k++) {
      for (let t = 0; t < 160; t++) {
        const jit = t ? v3.norm(v3.add(dir0, v3.mul(randDir(), 0.02 + 0.004 * t))) : dir0;
        if (CELL.erMask(jit, k) < 0.3) continue;
        const q = v3.add(nuc.c, v3.mul(jit, er.r[k])), dd = v3.len(v3.sub(q, P[c]));
        if (dd < bd) { bd = dd; best = q; }
        break;
      }
    }
    if (best) P[c] = best;
  }
  // nuclear pore proteins sit in two neighbouring pores, each at its depth
  const poreCs = [];
  for (let c = 0; c < NC; c++) if (cPlace[c] === K.ne && cHint[c].startsWith('pore')) poreCs.push(c);
  let usePores = [];
  if (poreCs.length) {
    const cen = v3.norm(poreCs.reduce((s, c) => v3.add(s, v3.sub(P[c], nuc.c)), [0, 0, 0]));
    const ord = CELL.pores.map((d, i) => [v3.dot(d, cen), i]).sort((x, y) => y[0] - x[0]);
    usePores = [ord[0][1], ord[1][1]];
    poreCs.forEach((c, k) => {
      const d = CELL.pores[usePores[k % 2]], t = perp(d), b = v3.cross(d, t), a = (k >> 1) * 2.1 + (k % 2) * 0.7;
      const depth = cHint[c] === 'pore-in' ? -0.02 : cHint[c] === 'pore-out' ? 0.02 : 0;
      P[c] = v3.add(v3.add(nuc.c, v3.mul(d, nuc.r + depth)), v3.add(v3.mul(t, 0.013 * Math.cos(a)), v3.mul(b, 0.013 * Math.sin(a))));
    });
  }
  for (let c = 0; c < NC; c++) { pos[3 * c] = P[c][0]; pos[3 * c + 1] = P[c][1]; pos[3 * c + 2] = P[c][2]; }
  return { pos, inst, pores: usePores };
}
// what the layout depends on: the copies, their places and hints, the links, the groups and the cell's organelles
// (fractions rounded to 5 places: browsers' sin and cos may differ in the last digit, and that must not count as a change)
function layoutSig() {
  const { NC, cPlace, cHint, eu, ev, iu, iv } = NET, txt = JSON.stringify([NC, cPlace, cHint, eu, ev, iu, iv, TOGETHER,
    CELL.mitos, CELL.lysos, CELL.endos, CELL.peroxs, CELL.pores, CELL.mts].map(a => (a && a.length !== undefined ? Array.from(a) : a)),
    (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v));
  let h = 0x811c9dc5;
  for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16) + ':' + txt.length;
}
// written by node packages/spatial/src/layout.mjs (never by hand): positions as Float32, organelle per copy as Int32, little-endian base64
const LAYOUT_DATA = {"sig":"4c408f15:13025","by":"Chromium 158.0.8127.36","pos":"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","inst":"/////////////////////wUAAAD//////////wUAAAD//////////wMAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////wUAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////////////////////////////////////wIAAAD//////////////////////////////////////////////////////////////////////////wUAAAD/////////////////////////////////////////////////////////////////////BgAAAP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAYAAAAGAAAABgAAAAUAAAAFAAAABQAAAAUAAAAFAAAABQAAAP////8FAAAA/////wAAAAAFAAAAAAAAAAUAAAAFAAAABQAAAP////8AAAAAAAAAAP////8AAAAAAAAAAAIAAAAGAAAABgAAAAYAAAAGAAAABgAAAAYAAAD/////BgAAAP////8GAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAEAAAA/////wQAAAAEAAAABAAAAAIAAAACAAAAAgAAAAIAAAACAAAA////////////////////////////////////////////////","pores":[33,25]};
const LAYOUT = (() => {
  const D = LAYOUT_DATA, bin = (b64, T) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new T(u.buffer); };
  if (D && D.sig === layoutSig()) {
    const pos = bin(D.pos, Float32Array), inst = bin(D.inst, Int32Array);
    if (pos.length === NET.NC * 3 && inst.length === NET.NC) return { pos, inst, pores: D.pores.slice() };
  }
  return solveLayout();
})();

// positions of the copies, plus their direction and distance from the cell centre
const POS = LAYOUT.pos;
NET.D = new Float32Array(NET.NC * 3); NET.R = new Float32Array(NET.NC);
for (let c = 0; c < NET.NC; c++) {
  const x = POS[3 * c], y = POS[3 * c + 1], z = POS[3 * c + 2], r = Math.hypot(x, y, z) || 1;
  NET.R[c] = r; NET.D[3 * c] = x / r; NET.D[3 * c + 1] = y / r; NET.D[3 * c + 2] = z / r;
}
const cpos = c => [POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]];
function nodePos(c, h, out) { return out.set(POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]); }
const latLonOf = p => { const r = v3.len(p) || 1; return [Math.asin(clamp(p[1] / r, -1, 1)) / D2R, Math.atan2(-p[2] / r, p[0] / r) / D2R]; };
const PLACE_COL = PLACES.map(p => p[3]);
const placeCss = k => 'rgb(' + PLACE_COL[k].map(v => Math.round(v * 255)).join(',') + ')';

// -------------------------------------------------------------- curves --
// the centre of the shape a copy sits on, so lines along a membrane bulge with it
function shapeCentre(c) {
  const pl = NET.PK[NET.cPlace[c]], i = LAYOUT.inst[c];
  if (pl === 'nuc' || pl === 'nucl' || pl === 'ne' || pl === 'er' || pl === 'golgi') return CELL.nuc.c;
  if (pl === 'mito') return CELL.mitos[i].c;
  if (pl === 'lyso') return CELL.lysos[i].c;
  if (pl === 'endo') return CELL.endos[i].c;
  if (pl === 'perox') return CELL.peroxs[i].c;
  if (pl === 'pm' || pl === 'ext' || pl === 'cytosk') return [0, 0, 0];
  return null;
}
function bezier(p0, p1, p2, n) {
  const out = new Float32Array((n + 1) * 3);
  for (let k = 0; k <= n; k++) {
    const t = k / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    for (let j = 0; j < 3; j++) out[3 * k + j] = a * p0[j] + b * p1[j] + c * p2[j];
  }
  return out;
}
// Catmull-Rom through a few points
function spline(pts, n) {
  const out = new Float32Array((n + 1) * 3), m = pts.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = k / n * m, i = Math.min(m - 1, Math.floor(u)), t = u - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(m, i + 2)];
    for (let j = 0; j < 3; j++) {
      out[3 * k + j] = 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t);
    }
  }
  return out;
}
const inNucleus = c => { const k = NET.PK[NET.cPlace[c]]; return k === 'nuc' || k === 'nucl'; };
// an interaction: a gentle curve that follows the membrane both proteins sit on
function edgeCurve(a, b, n) {
  const pa = cpos(a), pb = cpos(b), mid = v3.lerp(pa, pb, 0.5), L = v3.len(v3.sub(pb, pa));
  const ca = shapeCentre(a), cb = shapeCentre(b);
  let ctr = null;
  if (ca && cb && ca === cb) ctr = ca;
  else if (NET.cPlace[a] === NET.cPlace[b] && ca) ctr = ca;
  if (!ctr) return bezier(pa, mid, pb, n);
  let off = v3.sub(mid, ctr);
  if (v3.len(off) < 1e-4) off = perp(v3.norm(v3.sub(pb, pa)));
  return bezier(pa, v3.add(mid, v3.mul(v3.norm(off), L * 0.2)), pb, n);
}
// the nuclear pore nearest to a trip into or out of the nucleus
function poreFor(outside, inside) {
  const nc = CELL.nuc.c;
  let best = 0, bd = Infinity;
  CELL.pores.forEach((d, i) => {
    const p = v3.add(nc, v3.mul(d, CELL.nuc.r)), s = v3.len(v3.sub(p, outside)) + v3.len(v3.sub(p, inside));
    if (s < bd) { bd = s; best = i; }
  });
  return CELL.pores[best];
}
// the way a protein travels between two of its places: through a nuclear pore
// when it enters or leaves the nucleus, otherwise a simple arc
function travelCurve(a, b, n) {
  const pa = cpos(a), pb = cpos(b), ia = inNucleus(a), ib = inNucleus(b);
  const ka = NET.PK[NET.cPlace[a]], kb = NET.PK[NET.cPlace[b]];
  if (ia !== ib && ka !== 'ne' && kb !== 'ne') {
    const out = ia ? pb : pa, inn = ia ? pa : pb, d = poreFor(out, inn), nc = CELL.nuc.c, r = CELL.nuc.r;
    const po = v3.add(nc, v3.mul(d, r + 0.06)), pi = v3.add(nc, v3.mul(d, r - 0.05));
    return spline(ia ? [pa, pi, po, pb] : [pa, po, pi, pb], n);
  }
  const mid = v3.lerp(pa, pb, 0.5), L = v3.len(v3.sub(pb, pa));
  let off = mid;
  if (v3.len(off) < 1e-3) off = perp(v3.norm(v3.sub(pb, pa)));
  return bezier(pa, v3.add(mid, v3.mul(v3.norm(off), L * 0.18)), pb, n);
}
const linkCurve = (a, b, n) => (NET.cProt[a] === NET.cProt[b] ? travelCurve(a, b, n) : edgeCurve(a, b, n));
const isIdentity = (a, b) => NET.cProt[a] === NET.cProt[b];

// tubes along curves, for highlighted paths and partners
function tubeGeometry(pairs, radius, hops, seed) {
  const sides = 8, rng = mulberry(seed || 1);
  const curves = pairs.map(([u, v]) => linkCurve(u, v, isIdentity(u, v) ? 40 : 18));
  const SJ = 10, SK = 6, joints = [];
  if (hops) {
    joints.push([pairs[0][0], hops[0], 0]);
    pairs.forEach(([, v], e) => joints.push([v, hops[e], 1]));
  }
  let nv = 0, ni = 0;
  for (const a of curves) { const m = a.length / 3; nv += m * sides; ni += (m - 1) * sides * 6; }
  nv += joints.length * (SK + 1) * (SJ + 1); ni += joints.length * SK * SJ * 6;
  const pos = new Float32Array(nv * 3), aT = new Float32Array(nv), aHop = new Float32Array(nv), aRv = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), tmp = new THREE.Vector3();
  curves.forEach((a, e) => {
    const m = a.length / 3, rv = rng(), hop = hops ? hops[e] : 1, base = vo;
    N.set(0, 0, 0);
    for (let k = 0; k < m; k++) {
      const k0 = Math.max(0, k - 1), k1 = Math.min(m - 1, k + 1);
      T.set(a[3 * k1] - a[3 * k0], a[3 * k1 + 1] - a[3 * k0 + 1], a[3 * k1 + 2] - a[3 * k0 + 2]).normalize();
      if (N.lengthSq() < 0.5) { tmp.set(Math.abs(T.y) < 0.9 ? 0 : 1, Math.abs(T.y) < 0.9 ? 1 : 0, 0); N.crossVectors(T, tmp).normalize(); }
      else { N.addScaledVector(T, -N.dot(T)).normalize(); }  // carried along the curve, so the tube does not twist
      B.crossVectors(T, N);
      for (let j = 0; j < sides; j++) {
        const ang = 2 * Math.PI * j / sides, c = Math.cos(ang) * radius, s = Math.sin(ang) * radius;
        pos[3 * vo] = a[3 * k] + c * N.x + s * B.x; pos[3 * vo + 1] = a[3 * k + 1] + c * N.y + s * B.y; pos[3 * vo + 2] = a[3 * k + 2] + c * N.z + s * B.z;
        aT[vo] = k / (m - 1); aHop[vo] = hop; aRv[vo] = rv; vo++;
      }
    }
    for (let k = 0; k < m - 1; k++) for (let j = 0; j < sides; j++) {
      const a0 = base + k * sides + j, a1 = base + k * sides + (j + 1) % sides;
      idx[io++] = a0; idx[io++] = a1; idx[io++] = a1 + sides; idx[io++] = a0; idx[io++] = a1 + sides; idx[io++] = a0 + sides;
    }
  });
  const jr = radius * 1.15;
  for (const [i, hop, t] of joints) {
    const cx = POS[3 * i], cy = POS[3 * i + 1], cz = POS[3 * i + 2], base = vo;
    for (let a = 0; a <= SK; a++) {
      const th = Math.PI * a / SK;
      for (let b = 0; b <= SJ; b++) {
        const ph = 2 * Math.PI * b / SJ;
        pos[3 * vo] = cx + jr * Math.sin(th) * Math.cos(ph); pos[3 * vo + 1] = cy + jr * Math.cos(th); pos[3 * vo + 2] = cz + jr * Math.sin(th) * Math.sin(ph);
        aT[vo] = t; aHop[vo] = hop; aRv[vo] = 0; vo++;
      }
    }
    for (let a = 0; a < SK; a++) for (let b = 0; b < SJ; b++) {
      const q0 = base + a * (SJ + 1) + b, q1 = q0 + SJ + 1;
      idx[io++] = q0; idx[io++] = q1; idx[io++] = q0 + 1; idx[io++] = q0 + 1; idx[io++] = q1; idx[io++] = q1 + 1;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  g.setAttribute('aHop', new THREE.BufferAttribute(aHop, 1));
  g.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

// ----------------------------------------------------------------- shaders --
// presence of a copy while moves are under way: rest-only copies fade out,
// copies that only exist after a move fade in
const GLSL_COMMON = `
uniform float uScen[8];
float presence(float sc, float md) {
  if (sc < 0.5) return 1.0;
  float s = uScen[int(sc - 0.5)];
  return (md > 1.5 && md < 2.5) ? s : 1.0 - s;
}
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  if (x < 0.78) return mix(c1, c2, (x - 0.45) / 0.33);
  return mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 multiCol(float m) {
  return m < 1.5 ? vec3(0.42, 0.50, 0.62) : m < 2.5 ? vec3(1.0, 0.74, 0.22) : vec3(0.22, 0.90, 0.78);
}`;
function nodeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + `
attribute float aIdx, aProt, aRand, aPlace, aDeg, aMulti, aScen, aMode, aFocus, aSize;
uniform float uReveal, uWPlace, uWDeg, uWMulti, uFocus, uPathProg, uIso, uSel, uAlpha, uScale, uPx, uProxOn;
uniform vec4 uProx;
uniform vec3 uPal[13];
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vec3 col = vec3(0.86, 0.92, 1.0);
  col = mix(col, uPal[int(aPlace + 0.5)], uWPlace);
  col = mix(col, degRamp(aDeg), uWDeg);
  col = mix(col, multiCol(aMulti), uWMulti);
  float pres = presence(aScen, aMode);
  float gone = step(2.5, aMode) * (1.0 - pres);
  col = mix(col, vec3(1.0, 0.25, 0.18), clamp(gone * 4.0, 0.0, 1.0));
  float onPath = step(0.5, aFocus);
  float reached = onPath * clamp((uPathProg - aFocus + 1.35) / 0.35, 0.0, 1.0);
  float bright = mix(1.0, 0.24 + reached * 1.4, uFocus);
  float inProx = 1.0 - smoothstep(uProx.w * 0.94, uProx.w, distance(position, uProx.xyz));
  bright *= mix(1.0, 0.22 + 1.3 * inProx, uProxOn);
  float iso = uIso < -0.5 ? 1.0 : (abs(aPlace - uIso) < 0.5 ? 1.0 : 0.12);
  float sel = 1.0 - step(0.5, abs(aProt - uSel));
  float reveal = clamp((uReveal * 1.12 - aRand) / 0.12, 0.0, 1.0);
  vCol = col * bright; vRing = sel;
  vA = reveal * iso * uAlpha * clamp(pres + gone, 0.0, 1.0) * smoothstep(0.0, 0.15, pres);
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = max(aSize * uScale * att * (1.0 + sel * 1.2) * (1.0 + 0.6 * uFocus * reached) * (1.0 + 0.5 * uProxOn * inProx), uPx > 0.0 ? 1.6 : 0.0);
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.30, d);
  float ring = vRing * smoothstep(0.5, 0.44, d) * (1.0 - smoothstep(0.38, 0.30, d));
  gl_FragColor = vec4(vCol + vec3(0.5, 0.9, 1.0) * ring * 1.5, vA * max(core, ring));
}`,
  });
}
// interactions: lines coloured by the place where they happen, white across a boundary
function routeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_COMMON + `
attribute float aT, aRv, aPlA, aPlB, aScA, aMdA, aScB, aMdB;
attribute vec3 aCol;
uniform float uReveal, uAlpha, uWPlace, uIso, uFocus, uProxOn;
uniform vec3 uBase;
varying vec3 vCol; varying float vA;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float g = clamp((uReveal - aRv * 0.75) / 0.25, 0.0, 1.0);
  float vis = step(0.0001, g) * step(aT, g + 0.0005);
  vec3 col = mix(uBase, aCol, uWPlace);
  float pa = presence(aScA, aMdA), pb = presence(aScB, aMdB);
  // a lost interaction flashes red as it fades
  float restA = (aScA > 0.5 && (aMdA < 1.5 || aMdA > 2.5)) ? 1.0 - pa : 0.0;
  float restB = (aScB > 0.5 && (aMdB < 1.5 || aMdB > 2.5)) ? 1.0 - pb : 0.0;
  col = mix(col, vec3(1.0, 0.2, 0.14), clamp(max(restA, restB) * 3.0, 0.0, 1.0));
  float iso = uIso < -0.5 ? 1.0 : ((abs(aPlA - uIso) < 0.5 || abs(aPlB - uIso) < 0.5) ? 1.0 : 0.05);
  vCol = col;
  vA = vis * uAlpha * pa * pb * iso * (1.0 - 0.75 * uFocus) * (1.0 - 0.6 * uProxOn);
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA;
void main() { gl_FragColor = vec4(vCol, vA); }`,
  });
}
// identity links: dotted lines between the copies of one protein
function idMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + `
attribute float aT, aLen, aPlA, aPlB, aScA, aMdA, aScB, aMdB, aProt;
uniform float uReveal, uAlpha, uIso, uSel, uFocus;
varying float vA, vD;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float vis = step(aT, uReveal + 0.0005) * step(0.0001, uReveal);
  float iso = uIso < -0.5 ? 1.0 : ((abs(aPlA - uIso) < 0.5 || abs(aPlB - uIso) < 0.5) ? 1.0 : 0.08);
  float sel = 1.0 - step(0.5, abs(aProt - uSel));
  vD = aT * aLen * 70.0;
  vA = vis * uAlpha * presence(aScA, aMdA) * presence(aScB, aMdB) * iso * (1.0 - 0.7 * uFocus) * (1.0 + sel);
}`,
    fragmentShader: `
varying float vA, vD;
void main() {
  if (fract(vD) > 0.55) discard;
  gl_FragColor = vec4(1.0, 0.88, 0.62, min(vA, 1.0));
}`,
  });
}
// signals and paths: teal, and see-through (fade) so the cell shows through them
const SIG = [0.22, 0.90, 0.78], SIG_A = 0.6, SIG_DOT = [0.36, 1.0, 0.88];
function highlightMaterial(color, stepped, spread, fade) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uProg: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(...color) },
      uStepped: { value: stepped ? 1 : 0 }, uSpread: { value: spread || 0 }, uK: { value: fade || 1 } },
    transparent: true, depthWrite: false,
    vertexShader: `
attribute float aT, aHop, aRv;
uniform float uProg, uStepped, uSpread;
varying float vT, vG;
void main() {
  vT = aT;
  vG = uStepped > 0.5 ? clamp(uProg - aHop + 1.0, 0.0, 1.0) : clamp((uProg - aRv * uSpread) / (1.0 - uSpread), 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
uniform float uAlpha, uK; uniform vec3 uColor;
varying float vT, vG;
void main() {
  if (vT > vG + 0.0005) discard;
  float head = (1.0 - smoothstep(0.0, 0.05, vG - vT)) * step(vG, 0.999);
  gl_FragColor = vec4(uColor * (1.0 + head * 1.4), uAlpha * mix(uK, 1.0, head));
}`,
  });
}
// translucent organelle skins, lit from the viewer's side with a bright rim
// kind 'er' and 'mito' draw all their copies as one mesh (v137): each vertex carries its geometry's own coordinates (aO) and its
// copy's number (aP: the ER sheet's k, the mitochondrion's length), which the uniforms uK and uLen held for one copy each
function shellMaterial(rgb, a0, a1, kind) {
  const defs = kind === 'er' ? '#define ER\n' : kind === 'mito' ? '#define MITO\n' : '', own = !!kind;
  return new THREE.ShaderMaterial({
    uniforms: { uL: { value: new THREE.Vector3(0, 0, 1) }, uA: { value: 1 }, uK: { value: 0 }, uLen: { value: 1 },
      uG: { value: new THREE.Vector3(...CELL.gdir) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: (own ? 'attribute vec3 aO; attribute float aP; varying float vP;\n' : '') + `varying vec3 vN, vW, vO;
void main() { vO = ${own ? 'aO' : 'position'};${own ? ' vP = aP;' : ''} vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: defs + (own ? 'varying float vP;\n' : '') + `uniform vec3 uL, uG; uniform float uA, uK, uLen; varying vec3 vN, vW, vO;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float lit = 0.75 + 0.25 * max(dot(n, uL), 0.0);
  float a = ${a0} + ${a1} * rim;
  vec3 col = vec3(${rgb}) * lit;
#ifdef ER
  vec3 d = normalize(vO);
  float k = vP;
  float m = sin(5.3 * d.x + 1.7 * k + 0.3) * sin(4.1 * d.y - 0.9 * k + 1.1) * sin(4.7 * d.z + 2.3 * k + 0.5)
    + 0.45 * sin(9.1 * d.x - 6.3 * d.z + 3.1 * k) * sin(7.7 * d.y + 5.2 * d.x - 1.3 * k) + 0.18 - max(0.0, dot(d, uG) - 0.72) * 6.0;
  float sheet = smoothstep(0.0, 0.06, m);
  if (sheet < 0.01) discard;
  float edge = 1.0 - smoothstep(0.06, 0.24, m);
  a = (a + 0.07 * edge) * sheet;
  col += vec3(0.2, 0.45, 0.3) * edge * 0.35;
#endif
#ifdef MITO
  float x = vO.x / vP;
  float crista = 1.0 - smoothstep(0.0, 0.16, abs(fract(x * 4.5 + 0.5) - 0.5) * 2.0);
  a += 0.16 * crista * (1.0 - abs(x));
  col += vec3(0.4, 0.15, 0.1) * crista;
#endif
  gl_FragColor = vec4(col, a * uA);
}`,
  });
}
function actorMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 1 }, uPx: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec3 aCol; attribute float aA;
uniform float uScale, uPx; varying vec3 vCol; varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vCol = aCol; vA = aA;
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = 13.0 * uScale * att;
}`,
    fragmentShader: `varying vec3 vCol; varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.30, 0.18, d), glow = pow(1.0 - d * 2.0, 2.0);
  gl_FragColor = vec4(mix(vCol, vec3(1.0), core * 0.6), vA * max(core, glow * 0.7));
}`,
  });
}
function bubbleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN, vW; void main() { vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uA; varying vec3 vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 3.0);
  gl_FragColor = vec4(vec3(0.35, 1.0, 0.75) * (0.10 + 0.9 * rim), uA);
}`,
  });
}

// ------------------------------------------------------------------- scene --
const GL = {};
// organelles appear in this order in the story; each copy's place belongs to one of them
const ORGS = ['Plasma membrane', 'Nucleus', 'Nucleolus', 'Endoplasmic reticulum', 'Golgi apparatus', 'Mitochondria', 'Lysosomes', 'Endosomes and vesicles', 'Peroxisomes', 'Cytoskeleton'];
const ORG_OF_PLACE = { ext: 0, pm: 0, cyto: -1, cytosk: 9, nuc: 1, nucl: 2, ne: 1, er: 3, golgi: 4, mito: 5, lyso: 6, endo: 7, perox: 8 };
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  GL.orgMats = ORGS.map(() => []);
  GL.orgAnchor = [];
  const statics = [];   // (meshes that never move: their matrices made once, not walked every frame)
  const addMesh = (geo, mat, org, order) => {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order || 1;
    GL.world.add(m);
    GL.orgMats[org].push(mat);
    statics.push(m);
    return m;
  };
  const Q = new THREE.Quaternion(), V = new THREE.Vector3(), Q0 = new THREE.Quaternion(), V1 = new THREE.Vector3(1, 1, 1);
  // the copies of one organelle as one geometry (v137: 148 draws became about a dozen): each copy's geometry carried to its place,
  // its normals turned with it; `own`: also the geometry's own coordinates (aO) and the copy's number k (aP) for the ER and the
  // mitochondria shaders. Copies overlap in a fixed order (they are see-through and write no depth, so it hardly shows)
  const mergeCopies = (list, own) => {
    let nv = 0, ni = 0;
    for (const c of list) { nv += c.geo.attributes.position.count; ni += c.geo.index ? c.geo.index.count : c.geo.attributes.position.count; }
    const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), O = own ? new Float32Array(nv * 3) : null, K = own ? new Float32Array(nv) : null;
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), mtx = new THREE.Matrix4(), nmx = new THREE.Matrix3(), v = new THREE.Vector3();
    let vo = 0, io = 0;
    for (const c of list) {
      const pa = c.geo.attributes.position, na = c.geo.attributes.normal;
      mtx.compose(c.pos, c.quat || Q0, c.scale || V1); nmx.getNormalMatrix(mtx);
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i);
        if (O) { O[3 * (vo + i)] = v.x; O[3 * (vo + i) + 1] = v.y; O[3 * (vo + i) + 2] = v.z; K[vo + i] = c.k; }
        v.applyMatrix4(mtx); P[3 * (vo + i)] = v.x; P[3 * (vo + i) + 1] = v.y; P[3 * (vo + i) + 2] = v.z;
        v.fromBufferAttribute(na, i).applyMatrix3(nmx).normalize(); Nn[3 * (vo + i)] = v.x; Nn[3 * (vo + i) + 1] = v.y; Nn[3 * (vo + i) + 2] = v.z;
      }
      if (c.geo.index) for (let i = 0; i < c.geo.index.count; i++) I[io++] = c.geo.index.getX(i) + vo;
      else for (let i = 0; i < pa.count; i++) I[io++] = vo + i;
      vo += pa.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    if (own) { g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aP', new THREE.BufferAttribute(K, 1)); }
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  };
  const nucP = new THREE.Vector3(...CELL.nuc.c);
  const { nuc, nucl, gdir, er, golgi } = CELL;
  // plasma membrane
  const pmGeo = new THREE.SphereGeometry(1, 128, 80);
  pmGeo.scale(...CELL.pm); pmGeo.computeVertexNormals();
  GL.globeMat = shellMaterial('0.35, 0.75, 0.95', 0.02, 0.40);
  addMesh(pmGeo, GL.globeMat, 0);
  GL.orgAnchor[0] = [0.52, 0.72, 0.36];
  // nucleus, with pores in its envelope
  const nm = addMesh(new THREE.SphereGeometry(nuc.r, 96, 64), shellMaterial('0.66, 0.54, 1.0', 0.045, 0.5), 1);
  nm.position.set(...nuc.c);
  {
    const tor = new THREE.TorusGeometry(0.0125, 0.0035, 6, 14), np = tor.attributes.position.count;
    const P = new Float32Array(np * 3 * CELL.pores.length), Nn = new Float32Array(np * 3 * CELL.pores.length), I = [];
    const ti = tor.index.array, mtx = new THREE.Matrix4(), nmx = new THREE.Matrix3();
    CELL.pores.forEach((d, k) => {
      Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V.set(...d));
      mtx.compose(new THREE.Vector3(...v3.add(nuc.c, v3.mul(d, nuc.r))), Q, new THREE.Vector3(1, 1, 1));
      nmx.getNormalMatrix(mtx);
      const pv = new THREE.Vector3();
      for (let i = 0; i < np; i++) {
        pv.fromBufferAttribute(tor.attributes.position, i).applyMatrix4(mtx); P.set([pv.x, pv.y, pv.z], 3 * (k * np + i));
        pv.fromBufferAttribute(tor.attributes.normal, i).applyMatrix3(nmx).normalize(); Nn.set([pv.x, pv.y, pv.z], 3 * (k * np + i));
      }
      for (let i = 0; i < ti.length; i++) I.push(ti[i] + k * np);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    g.setIndex(I);
    addMesh(g, shellMaterial('0.55, 0.68, 1.0', 0.35, 0.4), 1, 2);
  }
  GL.orgAnchor[1] = v3.add(nuc.c, [0.05, nuc.r * 0.95, 0.1]);
  const front = m => { m.side = THREE.FrontSide; return m; };   // (small shells: only their front faces, headsets are short of fill rate)
  const nl = addMesh(new THREE.SphereGeometry(nucl.r, 48, 32), front(shellMaterial('0.95, 0.6, 1.0', 0.12, 0.45)), 2);
  nl.position.set(...nucl.c);
  GL.orgAnchor[2] = nucl.c;
  // ER: perforated sheets around the nucleus
  {
    const mat = shellMaterial('0.3, 0.9, 0.6', 0.03, 0.24, 'er');
    mat.side = THREE.FrontSide; // the far side hides behind the nucleus anyway, and headsets are short of fill rate
    addMesh(mergeCopies(er.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 80, 56), pos: nucP, k })), true), mat, 3);
  }
  {
    // the anchor for the ER label: a point on the outer sheet, away from the Golgi
    let best = null;
    for (let i = 0; i < 400 && !best; i++) { const d = v3.norm([Math.cos(i), 0.35 + 0.3 * Math.sin(i * 1.7), Math.sin(i)]); if (CELL.erMask(d, 2) > 0.4 && v3.dot(d, gdir) < 0) best = d; }
    GL.orgAnchor[3] = v3.add(nuc.c, v3.mul(best || [-1, 0, 0], er.r[2]));
  }
  // Golgi: a stack of curved cisternae facing the nucleus
  {
    const gq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.set(...gdir));
    addMesh(mergeCopies(golgi.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 64, 10, 0, Math.PI * 2, 0, golgi.ang[k]), pos: nucP, quat: gq })), false),
      shellMaterial('1.0, 0.64, 0.25', 0.10, 0.5), 4);
  }
  {
    const vg = new THREE.SphereGeometry(0.011, 12, 8), vr = mulberry(31), vmat = front(shellMaterial('1.0, 0.64, 0.25', 0.2, 0.5)), vl = [];
    for (let i = 0; i < 14; i++) {
      const k = Math.floor(vr() * golgi.r.length), side = perp(gdir), b = v3.cross(gdir, side), a = vr() * Math.PI * 2;
      const ang = golgi.ang[k] * (1.0 + 0.15 * vr()), dir = v3.add(v3.mul(gdir, Math.cos(ang)), v3.mul(v3.add(v3.mul(side, Math.cos(a)), v3.mul(b, Math.sin(a))), Math.sin(ang)));
      vl.push({ geo: vg, pos: new THREE.Vector3(...v3.add(nuc.c, v3.mul(dir, golgi.r[k] + 0.01 * (vr() - 0.5)))) });
    }
    addMesh(mergeCopies(vl, false), vmat, 4);
    GL.orgAnchor[4] = v3.add(nuc.c, v3.mul(gdir, golgi.r[4] + 0.02));
  }
  // centrosome: two small centrioles at right angles
  {
    const cg = new THREE.CylinderGeometry(0.007, 0.007, 0.03, 12, 1), cm = front(shellMaterial('0.85, 0.9, 1.0', 0.35, 0.4));
    addMesh(mergeCopies([{ geo: cg, pos: new THREE.Vector3(...CELL.centro) },
      { geo: cg, pos: new THREE.Vector3(...v3.add(CELL.centro, [0.012, 0.0, 0.01])), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.4)) }], false), cm, 9);
  }
  // mitochondria with cristae
  {
    const mat = front(shellMaterial('1.0, 0.42, 0.36', 0.07, 0.5, 'mito'));
    addMesh(mergeCopies(CELL.mitos.map(o => {
      const g = new THREE.SphereGeometry(1, 40, 20);
      g.scale(o.a, o.b, o.b); g.computeVertexNormals();
      return { geo: g, pos: new THREE.Vector3(...o.c), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), V.set(...o.axis)), k: o.a };
    }), true), mat, 5);
  }
  GL.orgAnchor[5] = CELL.mitos[0].c;
  // lysosomes, endosomes and vesicles, peroxisomes
  const ball = new THREE.SphereGeometry(1, 28, 18);
  const balls = (list, rgb, a0, a1, org) => {
    const mat = front(shellMaterial(rgb, a0, a1));
    addMesh(mergeCopies(list.map(o => ({ geo: ball, pos: new THREE.Vector3(...o.c), scale: new THREE.Vector3(o.r, o.r, o.r) })), false), mat, org);
    GL.orgAnchor[org] = list[0].c;
  };
  balls(CELL.lysos, '1.0, 0.4, 0.78', 0.14, 0.5, 6);
  balls(CELL.endos, '0.2, 0.88, 0.82', 0.08, 0.5, 7);
  balls(CELL.peroxs, '0.78, 0.95, 0.3', 0.16, 0.5, 8);
  // cytoskeleton: microtubules from the centrosome, an actin web under the membrane
  {
    const seg = [];
    CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) seg.push(...m[k], ...m[k + 1]); });
    const ar = mulberry(41);
    for (let i = 0; i < 520; i++) {
      const z = ar() * 2 - 1, t = ar() * Math.PI * 2, s = Math.sqrt(1 - z * z), d = [s * Math.cos(t), z, s * Math.sin(t)];
      const p = v3.mul(d, 1), e = CELL.eScale(p), q = v3.mul(p, (0.935 + 0.02 * ar()) / e);
      const dir = perp(v3.norm(q)), b2 = v3.cross(v3.norm(q), dir), a = ar() * Math.PI, L = 0.03 + 0.05 * ar();
      const w = v3.add(v3.mul(dir, Math.cos(a)), v3.mul(b2, Math.sin(a)));
      seg.push(...v3.sub(q, v3.mul(w, L / 2)), ...v3.add(q, v3.mul(w, L / 2)));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.16, depthWrite: false });
    mat.userData.base = 0.16;
    const ls = new THREE.LineSegments(g, mat);
    ls.renderOrder = 1;
    GL.world.add(ls);
    GL.orgMats[9].push(mat);
    GL.orgAnchor[9] = CELL.mts[Math.floor(CELL.mts.length / 2)][6];
  }
  for (const m of statics) { m.updateMatrix(); m.matrixAutoUpdate = false; }
  // stars
  const sr = mulberry(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([60 * r * Math.cos(t), 60 * z, 60 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  GL.stars.updateMatrix(); GL.stars.matrixAutoUpdate = false;
  scene.add(GL.stars);

  // ------------------------------------------------ proteins
  const { NC, cProt, cPlace, cDeg, maxCDeg, cScen, cMode, pPlaces } = NET;
  const pal = PLACE_COL.map(c => new THREE.Vector3(...c));
  const scen = new Array(8).fill(0);
  const U = {
    uReveal: { value: 0 }, uWPlace: { value: 1 }, uWDeg: { value: 0 }, uWMulti: { value: 0 }, uFocus: { value: 0 }, uPathProg: { value: 0 },
    uIso: { value: -1 }, uSel: { value: -1 }, uAlpha: { value: 1 }, uScale: { value: 1 }, uPx: { value: 0 }, uProxOn: { value: 0 },
    uProx: { value: new THREE.Vector4(0, 0, 0, 0) }, uPal: { value: pal }, uScen: { value: scen },
  };
  GL.U = U;
  const rng = mulberry(1);
  const at = {
    aIdx: new Float32Array(NC), aProt: new Float32Array(NC), aRand: new Float32Array(NC), aPlace: new Float32Array(NC),
    aDeg: new Float32Array(NC), aMulti: new Float32Array(NC), aScen: new Float32Array(NC), aMode: new Float32Array(NC),
    aFocus: new Float32Array(NC), aSize: new Float32Array(NC),
  };
  const lmax = Math.log1p(NET.maxDeg);
  for (let c = 0; c < NC; c++) {
    const p = cProt[c];
    at.aIdx[c] = c; at.aProt[c] = p; at.aRand[c] = rng(); at.aPlace[c] = cPlace[c];
    at.aDeg[c] = Math.log1p(NET.pDeg[p]) / lmax; at.aMulti[c] = pPlaces[p].length;
    at.aScen[c] = cScen[c]; at.aMode[c] = cMode[c];
    at.aSize[c] = 3.0 + 5.0 * Math.sqrt(cDeg[c] / maxCDeg);
  }
  GL.attr = at;
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(POS, 3));
  for (const [k, v] of Object.entries(at)) pg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  GL.dots = new THREE.Points(pg, nodeMaterial(U));
  GL.dots.renderOrder = 5;
  GL.world.add(GL.dots);

  // ------------------------------------------------ interactions
  const SEGS = 14;
  const lines = [];
  for (let e = 0; e < NET.E; e++) lines.push(edgeCurve(NET.eu[e], NET.ev[e], SEGS));
  const tot = lines.reduce((s, a) => s + a.length / 3, 0);
  const rp = new Float32Array(tot * 3), aT = new Float32Array(tot), aRv = new Float32Array(tot), aCol = new Float32Array(tot * 3);
  const f6 = () => new Float32Array(tot);
  const ea = { aPlA: f6(), aPlB: f6(), aScA: f6(), aMdA: f6(), aScB: f6(), aMdB: f6() };
  const ri = [], er2 = mulberry(3);
  let o = 0;
  for (let e = 0; e < NET.E; e++) {
    const a = lines[e], m = a.length / 3, u = NET.eu[e], v = NET.ev[e], rv = er2();
    const same = cPlace[u] === cPlace[v], col = same ? PLACE_COL[cPlace[u]] : [0.86, 0.9, 1.0];
    rp.set(a, o * 3);
    for (let k = 0; k < m; k++) {
      aT[o + k] = k / (m - 1); aRv[o + k] = rv; aCol.set(col, 3 * (o + k));
      ea.aPlA[o + k] = cPlace[u]; ea.aPlB[o + k] = cPlace[v];
      ea.aScA[o + k] = cScen[u]; ea.aMdA[o + k] = cMode[u]; ea.aScB[o + k] = cScen[v]; ea.aMdB[o + k] = cMode[v];
      if (k < m - 1) ri.push(o + k, o + k + 1);
    }
    o += m;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rg.setAttribute('aT', new THREE.BufferAttribute(aT, 1)); rg.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  rg.setAttribute('aCol', new THREE.BufferAttribute(aCol, 3));
  for (const [k, v] of Object.entries(ea)) rg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  rg.setIndex(ri);
  GL.RU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uWPlace: { value: 1 }, uIso: { value: -1 }, uFocus: { value: 0 }, uProxOn: { value: 0 },
    uBase: { value: new THREE.Vector3(0.45, 0.7, 1.0) }, uScen: { value: scen } };
  GL.routes = new THREE.LineSegments(rg, routeMaterial(GL.RU));
  GL.routes.renderOrder = 4;
  GL.world.add(GL.routes);

  // ------------------------------------------------ identity links
  {
    const IS = 40, curves = [];
    for (let e = 0; e < NET.I; e++) curves.push(travelCurve(NET.iu[e], NET.iv[e], IS));
    const n = curves.length * (IS + 1);
    const p = new Float32Array(n * 3), t = new Float32Array(n), len = new Float32Array(n), idx = [];
    const b = { aPlA: new Float32Array(n), aPlB: new Float32Array(n), aScA: new Float32Array(n), aMdA: new Float32Array(n), aScB: new Float32Array(n), aMdB: new Float32Array(n), aProt: new Float32Array(n) };
    curves.forEach((a, e) => {
      const u = NET.iu[e], v = NET.iv[e], base = e * (IS + 1);
      let L = 0;
      for (let k = 1; k <= IS; k++) L += Math.hypot(a[3 * k] - a[3 * k - 3], a[3 * k + 1] - a[3 * k - 2], a[3 * k + 2] - a[3 * k - 1]);
      p.set(a, base * 3);
      for (let k = 0; k <= IS; k++) {
        const i = base + k;
        t[i] = k / IS; len[i] = L;
        b.aPlA[i] = cPlace[u]; b.aPlB[i] = cPlace[v]; b.aScA[i] = cScen[u]; b.aMdA[i] = cMode[u]; b.aScB[i] = cScen[v]; b.aMdB[i] = cMode[v];
        b.aProt[i] = cProt[u];
        if (k < IS) idx.push(i, i + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
    g.setAttribute('aLen', new THREE.BufferAttribute(len, 1));
    for (const [k, v] of Object.entries(b)) g.setAttribute(k, new THREE.BufferAttribute(v, 1));
    g.setIndex(idx);
    GL.IU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uIso: { value: -1 }, uSel: { value: -1 }, uFocus: { value: 0 }, uScen: { value: scen } };
    GL.ids = new THREE.LineSegments(g, idMaterial(GL.IU));
    GL.ids.renderOrder = 4;
    GL.world.add(GL.ids);
  }

  // ------------------------------------------------ travelling proteins and the proximity bubble
  {
    const n = 8, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n), 1));
    GL.actorMat = actorMaterial();
    GL.actors = new THREE.Points(g, GL.actorMat);
    GL.actors.frustumCulled = false;
    GL.actors.renderOrder = 9;
    GL.world.add(GL.actors);
  }
  GL.bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), bubbleMaterial());
  GL.bubble.renderOrder = 7; GL.bubble.visible = false;
  GL.world.add(GL.bubble);
  GL.highlights = {};
}
// a bright overlay along interactions (an example, a path, a protein's partners)
function setHighlight(key, pairs, color, opts = {}) {
  const old = GL.highlights[key];
  if (old) { GL.world.remove(old); old.geometry.dispose(); old.material.dispose(); delete GL.highlights[key]; }
  if (!pairs || !pairs.length) return null;
  const mesh = new THREE.Mesh(tubeGeometry(pairs, (opts.radius || 0.002) * (GL.hlScale || 1), opts.hops, opts.seed),
    highlightMaterial(color, !!opts.hops, opts.spread, opts.fade));
  mesh.renderOrder = 6;
  mesh.userData.args = [pairs, color, opts];
  GL.world.add(mesh);
  GL.highlights[key] = mesh;
  return mesh;
}
// lights up proteins along a path (step numbers) or a whole set at once
function setFocus(list, stepped) {
  const a = GL.attr.aFocus;
  a.fill(0);
  if (list) list.forEach((c, k) => { if (c >= 0) a[c] = stepped ? k + 1 : 1; });
  GL.dots.geometry.attributes.aFocus.needsUpdate = true;
}
function present(c, scen) {
  const k = NET.cScen[c];
  if (!k) return true;
  const s = scen[k - 1];
  return NET.cMode[c] === 2 ? s >= 0.5 : s < 0.5;
}
function proteinReach(useCopy) {
  const { NC, P, cProt, adjS, adj } = NET;
  const comp = new Int32Array(NC).fill(-1);
  let nc = 0;
  for (let s = 0; s < NC; s++) {
    if (comp[s] >= 0 || !useCopy(s)) continue;
    const st = [s]; comp[s] = nc;
    while (st.length) { const u = st.pop(); for (let k = adjS[u]; k < adjS[u + 1]; k++) { const v = adj[k]; if (comp[v] < 0 && useCopy(v)) { comp[v] = nc; st.push(v); } } }
    nc++;
  }
  // proteins in the same component reach each other
  const sets = Array.from({ length: P }, () => new Set());
  for (let c = 0; c < NC; c++) if (comp[c] >= 0) sets[cProt[c]].add(comp[c]);
  return { sets, reach: (a, b) => { for (const x of sets[a]) if (sets[b].has(x)) return true; return false; } };
}
function placeStats() {
  const { E, eu, ev, cPlace, P, pPlaces } = NET;
  let same = 0;
  for (let e = 0; e < E; e++) if (cPlace[eu[e]] === cPlace[ev[e]]) same++;
  let share = 0, pairs = 0;
  for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) { pairs++; if (pPlaces[a].some(x => pPlaces[b].includes(x))) share++; }
  return { same: same / E, rnd: share / pairs };
}
const TRV = { curves: new Map() };
function travelPoint(from, to, x, out) {
  const k = from + '>' + to;
  let cv = TRV.curves.get(k);
  if (!cv) { cv = travelCurve(from, to, 60); TRV.curves.set(k, cv); }
  const u = clamp(x, 0, 1) * 60, i = Math.min(59, Math.floor(u)), f = u - i;
  for (let j = 0; j < 3; j++) out[j] = cv[3 * i + j] * (1 - f) + cv[3 * i + 3 + j] * f;
  return out;
}
const _tp = [0, 0, 0];
function setActors(list) {
  const g = GL.actors.geometry, p = g.attributes.position, c = g.attributes.aCol, al = g.attributes.aA;
  for (let k = 0; k < 8; k++) {
    const it = list[k];
    if (!it || it.a <= 0.001) { al.array[k] = 0; continue; }
    const x = it.fail ? Math.min(it.x, 0.35) : it.x;
    travelPoint(it.from, it.to, x, _tp);
    p.array.set(_tp, 3 * k);
    const red = it.fail ? smooth((it.x - 0.3) / 0.25) : 0;
    c.array.set([it.col[0], it.col[1] * (1 - red) + 0.25 * red, it.col[2] * (1 - red) + 0.18 * red], 3 * k);
    al.array[k] = it.a * (it.fail ? 1 - smooth((it.x - 0.55) / 0.35) : 1);
  }
  p.needsUpdate = true; c.needsUpdate = true; al.needsUpdate = true;
}
function bestPath(s, t) {
  const { NC, adjS, adj, cProt, pDeg, pCopies } = NET;
  const dist = new Int16Array(NC).fill(-1), order = [], score = new Float64Array(NC).fill(-Infinity), prev = new Int32Array(NC).fill(-1), sigma = new Float64Array(NC);
  for (const c of pCopies[s]) if (isThere(c)) { dist[c] = 0; order.push(c); score[c] = 0; sigma[c] = 1; }
  let h = 0, found = -1;
  while (h < order.length) {
    const u = order[h++];
    if (found >= 0 && dist[u] >= dist[found]) break;
    for (let k = adjS[u]; k < adjS[u + 1]; k++) {
      const v = adj[k];
      if (!isThere(v)) continue;
      if (dist[v] < 0) { dist[v] = dist[u] + 1; order.push(v); if (cProt[v] === t && found < 0) found = v; }
      if (dist[v] === dist[u] + 1) {
        sigma[v] += sigma[u];
        const sc = score[u] - Math.hypot(POS[3 * v] - POS[3 * u], POS[3 * v + 1] - POS[3 * u + 1], POS[3 * v + 2] - POS[3 * u + 2]);
        if (sc > score[v]) { score[v] = sc; prev[v] = u; }
      }
    }
  }
  if (found < 0) return null;
  // the best-scoring copy of the target at that distance
  let end = found;
  for (const c of pCopies[t]) if (dist[c] === dist[found] && score[c] > score[end]) end = c;
  const path = [end];
  while (dist[path[path.length - 1]] > 0) path.push(prev[path[path.length - 1]]);
  let count = 0;
  for (const c of pCopies[t]) if (dist[c] === dist[found]) count += sigma[c];
  return { path: path.reverse(), count };
}
function reachInfo(p) {
  const { NC, adjS, adj, cProt, pCopies } = NET;
  const dist = new Int16Array(NC).fill(-1), q = [];
  for (const c of pCopies[p]) if (isThere(c)) { dist[c] = 0; q.push(c); }
  const best = new Map();
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    for (let k = adjS[u]; k < adjS[u + 1]; k++) { const v = adj[k]; if (dist[v] < 0 && isThere(v)) { dist[v] = dist[u] + 1; q.push(v); } }
  }
  for (const c of q) { const pp = cProt[c]; if (pp !== p && (!best.has(pp) || dist[c] < best.get(pp))) best.set(pp, dist[c]); }
  let sum = 0, far = -1, fd = -1;
  best.forEach((d, pp) => { sum += d; if (d > fd || (d === fd && NET.pDeg[pp] > NET.pDeg[far])) { fd = d; far = pp; } });
  return { n: best.size, avg: best.size ? sum / best.size : 0, far, fd };
}
function partnersByPlace(p) {
  const { pCopies, adjS, adj, adjT, cProt, cPlace } = NET, out = new Map();
  for (const c of pCopies[p]) {
    for (let k = adjS[c]; k < adjS[c + 1]; k++) {
      if (adjT[k] !== 0) continue;
      const v = adj[k], pl = cPlace[c] === cPlace[v] ? cPlace[c] : cPlace[c];
      if (!out.has(pl)) out.set(pl, []);
      out.get(pl).push({ p: cProt[v], c: v, here: isThere(c) && isThere(v), across: cPlace[c] !== cPlace[v] ? cPlace[v] : -1 });
    }
  }
  return out;
}
const placeName = k => PLACES[k][1];
const placeShort = k => PLACES[k][2];
function matches(q, limit) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const res = [];
  for (const i of NET.pOrd) {
    const c = NET.sym[i].toLowerCase(), nm = NET.name[i].toLowerCase(), r = NET.role[i].toLowerCase();
    let s = -1;
    if (c === q) s = 0; else if (c.startsWith(q)) s = 1; else if (nm.startsWith(q)) s = 2;
    else if (nm.includes(q) || r.includes(q) || NET.pPlaces[i].some(k => placeName(k).toLowerCase().startsWith(q))) s = 3;
    if (s >= 0) res.push([s, i]);
  }
  return res.sort((a, b) => a[0] - b[0]).slice(0, limit || 8).map(r => r[1]);
}
const findProtein = s => { const m = matches(s, 1); return m.length ? m[0] : -1; };
const wherePlaces = p => NET.pPlaces[p].map(placeShort).join(', ');
