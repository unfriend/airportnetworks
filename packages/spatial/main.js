//#from e1_head
// Spatial interactome, where proteins meet in a cell: the cell map story, a story package (tools/packages/SPEC.md). A
// curated, illustrative set of well-studied human proteins in the compartments of a model cell, where Human Protein Atlas
// and UniProt place them, and their documented interactions (sets/model.js); every number shown is computed from them as
// the page runs. Made by the app's authors; narrated by a synthetic voice (Kokoro, audio/narration.mp3).
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('spatial', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'spatial';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The cell map's model cell: sets/model.js from its line '// Spatial interactome data' on, unchanged (src/build.mjs)
const SPATIAL_CELL = function (HOST) {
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
const LAYOUT_DATA = {"sig":"4c408f15:13025","by":"Chromium 158.0.8127.36","pos":"AjTwuk/jfT4stHe/sykGv+etq74DGEo/rnCsvTw/Bj5D3H6/zeOyvpHkO7+/zNK+vlKYPnfo0L7JlYS+tNVMP3RzC79HAFu+2nJAPzQ1E78dx4K+nkypPosV274DE4a+yZ0pvg9XVD+NA16+W7aMO8X1aT51nWa/A/7JvGQ1wj7m5CO/0aQtPfbFiT6TY2K/SB6gva43AT6t4Wy/IGPzvkDDnr73Dj4/9goKv/n0Kz9/6nq9B4n4vs1nMj/U+o6991cHPY84HL1Ig/k+D7tDPXgZer3Vurg9Hwb2vp0IMT/jYA6+d+kJv36ILD+Rdvi7mVxAvutIQz8QtmK+f4x9vpBHQD85Qma+inmhvq/MOz8+Hmu+/ozCvmHgNz/kK1a+UN6LvtJ+QT/AHi6+dearvglhPT9Suyy+iU85v3MckT5tdw4/x6Q5v7sfcD4c7xU/tlbSvmTSJj8yGsW+Xj6VPDtc/j0kP+6+rm7gvsgJKj9wr6W+qPjrvrUGLD8D2Ym+KR/TPGqLJj5riGu/c6uMPa5nXD43LWe/VIfkPZ5yfT6oQGO/x5iVvnpwob6zr1G/WVeDviGkuL72vU2/Cl67vsH2LL+rI7y+oYuNPlJx5L6Is3y+CJQ5Pz4PBb9VTVy+p82xPriI075aEWC++0r6vqo4JL9bWqW+49vdvv5xKL8eU7G+R/wHv3vWIr/E14y+xHFJvd8pQj6/e2m/UgHgvAM5OD57kla/0/O7O5owBj7S2Fm/+t0RPQhJJD6sNE+/UT3TPHR/BD6DBjy/uuKuPFBS7D2vMiu/AIRyvNn+brw668y9mZO0O/qTZj7exFK/AS9APU9IQT7kXC+/+mA+PSLLRD7GoD6/Tm6/PTL+Ej4ekCa/I8T6PXg11D1H1xi/zFB8PeilFz5LSxm/e7KHvfGTBz5UMVm/74CNvRkmqD1K8VC/Od69vdHjWD1T2lq/yYErvy9t0L0iR6C9mggivw1NzruhzDI+c9YTv4izL77or6W+627Ivt3kUr7+6gO/cYuIvnpLS76A4T+/JpXkviupVj3B/dE+HkHyvnLxvj3wvL8+vMTQvs5kjL6yHi0/KurevsyPir5XOyA/tG6svkwweL6bdSE/LsWIvvFzV751thY/50dEvn2mN76drwk/KpZzvnroXb6a5wg/VbTGvRuoE772tQM/SHRZvQFRJ77ifvY+izB0O+Z1lL3R/xU+9JXPvS92Qr4q9vM+S5pNvG6W373zB0A+ROipvNHkxL3tBAI/4n4uPR8KtL1GmAk//vS8PSvtgL3Tag4/07YTPq/1Qb1JuwY/ET2aPQ/CLjwoggc/a4AKPnq55jvTqQs/6pJ1PX4KHD0UNvU+P0yxvE5TYbzrfC4+e2HKPd1zo7yZIO4+b96bPaXroL2yEvA+ScsJPuojpzzNkeU+ZhgUPtnvVL1XQec+o4OpPrL5Vz7AWYM+BqO9PnxSaz42jFU+mhe0PlbHYz7SbCA+uX+zPvpFNT5WUkk+tzGHvlC7q746iu4+6dZCvvk1ab6xBxc/L1xsPvPVer5I+Q8/tR+sPpemrb65/Qo/tX4qPnZKiT5wJ+a+bo5CPq6TnD4S4c2+3p80PiDHsj67q76+/8WOvvgggL5BbQe/EKqsPdmc/b5XDg4+LoSdvUXbAL/XrPs+eJThPaIC/b4ylag95b0wvWOy2L7UsAA/SqSFPI86iTxtGwg/kMaavRbS/rxNoAQ/xqyevb/Qr72mfw0/OX1mvGHgMb3+Lg8/rqx7vsh9N74WTnS+gbusvluYML4yUwm/UEPuvqJQ2b4YHy2+BlKAviP+Nb7XPp6+LFhSvlXYIb48Xke+AwTivqi5576qe/29JIeCvnRNdb41Gy6++jhxvT+rz701CQc+QHhKvqufN76pmRk/hCGsvUXzs73HlqU95KzevDf3sD2ByWI9991HvJ05xL0ToMI9vwQwvAuy0LyiB9E9l1WGvZBuGb3o8t69x2CzvWrA9LzAIUi95FlsvDA62bxOaRe9VOUevFK0Kr25/Bc9zKJePahCSLzh8Hg960rdvNy5PL3bX2A+br+oPstyVT2jSVe7lvesPgdVDT5QKqQ+kBMvPbgfhLowYQg+DYV3vvWvYz487AA/x485vm+/3j1zJ2Q+Bs1aPZ67Rb3MAC69v5S4vK1UpryxRgA/UDktPev2n71knsm97yqGPbELm7wdv8m9iP9Pvh3asz0Rb6w7EqIrvsMzBT7xSaC70oAivuNn9D3MoGY9GUyovrkBv710aRG+/CyovsHWHL0YHwS++n61vgwSlL3gVES+A2OfvmfIbr1PgGa+j2SIvsuwvL3ki4G+L1ORvpa6FL5lvk++vyZbvmMwEr7psIi+HxO8vjtsf72L5Iy+9/phvmlUa75HnFu+7Y3AvbhDxz1nRU65KP3JvRUCiD2hcjQ9hkCvvN2snz2uoSi91x9cvVbCCD207SC8b+dSu8we9DzlsVE8oLFZvZPHCT5rGqY8CJWHvvHJP76quJa+KbjDvqkqb70Be4S+nC2Gvm5lIb6Ya5S+/4/HvhXxNr0rrJG+vwh4vmR6K75GlZa+TMnDvjqQhr3NaJO+xfSLvoZlSr6xT56+hj+cvkuAhz5ngZq93rAwPiu8bL0X7jS+GutHPvGIub0Q6Q6+HBG1vs7WfD5ixme99DqgvsHsiD7o9Ae+kJ2Nvs5tnz5i2vq9eVm2vs6mtj6N0FG+E8aevk7uxT60IUm+ihO/vrV9nz6Amgi+XnCDvgtPOr4SU+O+aZJivt0rQr7J6+a+GD/CvoPWoD57WYG+pzx/O+W1Iz77Ruq+ely4vdg5JD7gLtq+rOvju74NST5soOO+t/qovm7lpz6hFZK+aTzLvtS1iD7dZUS+uLjBvnOAjz4nzJi+HJ+oPosn8zuwYq08nBCpPsz8HDxWwXg8+HCpPm8UWjwnOBY8Sea7PnY9xT1GdZc+7wbGPQP8Sj60iMu+KijOPcFxcD4VZ5u+w+UTPnA7WD4bD9a+GQBpPekYJT7zud++on2RPhGSSr1yx8i96C+rPoGiery/xv68uwOJPh2spr3gwB++FsyPPikxz7yrfge+hCuLPoDu9r0jcWe9I3KIPoHsCb7csJe9r2+vvpXWOT0PIpU+o8F4PtgHvD7E+bw+8UqKPkflrD6ZzdQ+qrOOPubcrT4CQJ4+Hn2EPscVoD7tebQ+XVhVPpvOpD6wocY+EfOMPnRCOj4EMNM+bmxuPgYMOD6IkOQ+PryIPgIb9z11SPQ+Zg6dPg52Dj4Yn+E+CqmfPveczD3cOrk+lLGaPj+uLz4eK7I+bzjaPtQhnT5jQG2+a736PkIdrT6IW3e+KvDxPrfumj6hcVO+Qn3tPmgkmz64Y4m+boHjPnVmuD6gGmm+59PUPoynzj6EwT++bNTiPrZ/0j7GSzy+Z5XrPj1huj4QKEm+pSncPiwCyD4P2SW+R/PcPguFsz56Sku+nNnvPiwsd75No+Y+m20DP61adb5s2ts+LQrzPgD+k77PX+Y+w5Qavn1Vob4lcxI/evoXviv2gb6asxQ/fWgGvve0or74URk/gLUKvihRg75YoBs/uMAkvmdLjr4omxo/PiQavmTuQ74nNBw/THWTPlTGNj7mO5Q+V1z6vQuBnb7deRI/xpeqPqS2Cz7KUn8+ydx9Ptwwnr6thww/2VwQvnUvYL7q0CM/n2VmPt+Lub7ImRA/+Wo4vsLqOL5qkyc/j+E+vkh2ab7OOSI/c7sVvn1zUr56YxQ/6IabvlUF6DvgBKI+EEY+PrV+mr7s0Ag/IlkqPkKGh77WYRE/JVooPdzXUr6REKU+gB+QPvhyw77RVgQ/j0ZZPqDUmL6srRk/ChGGPoZQhzxjJyK/1YqAvnQEST5hgg8/9WFOvlvrRj4S8BI/RINWvu1bGz7lQAs/1qkuvgKmSj5VXAg/k1ZVvmr8cz6iQQs/CkNLvqyUXj4cM/0+SnQEvw6Qtz11Ias+G5RZvpDXLT5bGvw+6DcAvxrRHz1iprc+dTeCvm2/Nz4IiwI/ADNMvkw0OT0D7Sk/AvBZvmOizT3KWi4/WzKvvPqusD43tRi/7XqBvQ3YwD4HLxW/mH4jvMZuvz4bjw2/M6ODvOmE2T5BvA+/lznOPmdJbD5a4gI/ed27PszCiz6A3Po+qK1hurCu2T6xUh+/x/lWvatA2T6QlRu/KxHWPBPfxT7lOxm/+phsvkg4S77JrS+/u0+jvuq2w77/9kS/04GCvsxigr74TjO/1bKIvn/zYr509SG/DLqOvo4ib75RUSS/kjTjvTFDBr8RawM/17yDvbYXBb8RnAY/uaWpvUN7875+5wU/eivPvac4/74IKAU/XWm2vfD4Ab+GMwg/cydvPli1Sj7T2bQ++ll0PkvNfj77rr0+LtdOPknQaj5siZs+XMpGPoZUkj7Yq5E+TMynPl52Yz4FPug+WSaUPuLHhT7NFt4+6Jbkvl7gJD/se02+9djMvm+ZJz9fEXK+PxnTvhC4Kj8diCG+","inst":"/////////////////////wUAAAD//////////wUAAAD//////////wMAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////wUAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////////////////////////////////////wIAAAD//////////////////////////////////////////////////////////////////////////wUAAAD/////////////////////////////////////////////////////////////////////BgAAAP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAYAAAAGAAAABgAAAAUAAAAFAAAABQAAAAUAAAAFAAAABQAAAP////8FAAAA/////wAAAAAFAAAAAAAAAAUAAAAFAAAABQAAAP////8AAAAAAAAAAP////8AAAAAAAAAAAIAAAAGAAAABgAAAAYAAAAGAAAABgAAAAYAAAD/////BgAAAP////8GAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAEAAAA/////wQAAAAEAAAABAAAAAIAAAACAAAAAgAAAAIAAAACAAAA////////////////////////////////////////////////","pores":[33,25]};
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
// ---- glue (src/build.mjs): how far each move has gone, as the story last set it (isThere: is a copy there now?)
const SCEN = new Array(8).fill(0);
const isThere = c => present(c, SCEN);
return { PLACES, MOVES, NET, A, CP, CELL, LAYOUT, POS, cpos, nodePos, latLonOf, PLACE_COL, placeCss, travelCurve, linkCurve, GL, ORGS, ORG_OF_PLACE, buildScene, setHighlight, setFocus, SIG, SIG_A, SIG_DOT, TRV, travelPoint, setActors, present, proteinReach, placeStats, bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, SCEN, isThere, mulberry, v3 };
};

// The story's one set: the cell map's model cell (sets/model.js, made once as the story starts: CM in e2_scene.js), built
// by its own buildScene as the hand-written story built it, behind the set contract (packages/lbi/src/SPEC.md, "What a
// set exports"). What that story's frame did to the cell (applyUniforms, the travelling proteins of the story and of
// explore mode, updateLight) is done here from this set's params, in its own words where it can be:
//   cell_org (the organelles shown so far, one by one), cell_org_base (all of them faintly), cell_shell (the organelles'
//   brightness: the hand-written story's cell_a; this set's own fade is cell_a, the engine's), cell_nodes, cell_routes and
//   cell_ids (the proteins, their links and the dotted links between copies, revealed), cell_route_a and cell_id_a (their
//   brightness), cell_wplace, cell_wmulti, cell_wdeg (colour by place, by number of places, by partners), cell_focus,
//   cell_path and cell_path_a (the growth signal's path, or explore's path), cell_ex and cell_ex_a (EGF meets its
//   receptor), cell_cue and cell_cue_a (the TNF relay, or explore's cue of a move), cell_prox and cell_prox_r (the
//   proximity bubble), cell_s0 ... cell_s6 (how far each move has gone); and explore mode's own (never keyed in the
//   story): cell_x (1 in explore mode), cell_iso (the place shown alone), cell_sel (the protein picked), cell_selp (its
//   links' glow), cell_bait (the proximity bait's copy).
// Radius 1 (a cell about 20 micrometres across), centred on the origin.
SETS.cell = function (K) {
  const { THREE, clamp, smooth } = K;
  const set = K.newSet('cell');
  const O = CM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET, MOVES = O.MOVES, POS = O.POS;
  set.group.add(G.world);
  // every shader of the model fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled); the cytoskeleton's lines fade by their opacity (update)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay along links (the model's setHighlight), faded with the set; in a headset the tubes are thicker
  // (hlScale: the hand-written story's 1.4 there)
  const highlight = (key, pairs, color, opts) => { const m = O.setHighlight(key, pairs, color, opts); if (m) fadeMat(m.material); return m; };
  function hlScale(scale) {
    if ((G.hlScale || 1) === scale) return;
    G.hlScale = scale;
    for (const k of Object.keys(G.highlights)) {
      const m = G.highlights[k], [pairs, color, opts] = m.userData.args, u = m.material.uniforms;
      const prog = u.uProg.value, alpha = u.uAlpha.value, vis = m.visible;
      const n = highlight(k, pairs, color, opts);
      if (n) { n.material.uniforms.uProg.value = prog; n.material.uniforms.uAlpha.value = alpha; n.visible = vis; }
    }
  }

  // the model's updateLight, for this set: the organelles lit from over the viewer's left shoulder (turning with the
  // camera on a screen, fixed in the room in a headset), and the proteins' size (on a screen it follows the camera's
  // distance; in a headset they keep their size in the cell). Run just before the set is drawn (the camera read from
  // its matrixWorld: a draw hook never recomposes the camera it is handed, v228)
  const LV = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), rig = set.group.parent && set.group.parent.parent;
    if (xr && rig) rig.getWorldQuaternion(_q); else _q.setFromRotationMatrix(cam.matrixWorld);
    LV.set(-0.55, 0.42, 1.0).normalize().applyQuaternion(_q);
    for (const mats of G.orgMats) for (const m of mats) if (m.uniforms) m.uniforms.uL.value.copy(LV);
    const U = G.U, AU = G.actorMat.uniforms;
    if (xr) { U.uScale.value = AU.uScale.value = 1; U.uPx.value = AU.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    U.uPx.value = AU.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(G.world.matrixWorld).invert());
    U.uScale.value = AU.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  // what the story tells the set once it is written (story): its travelling proteins ({ from, to, t0, t1, a, col, fail }),
  // the proximity bait and radius it shows, and the relay's length in hops (the cue's progress is keyed 0 to 1)
  const STO = { travel: [], bait: -1, r: 1, cueLen: 1 };
  const MK = MOVES.map((_, k) => 'cell_s' + k);
  const params = { cell_a: 1, cell_org: 0, cell_org_base: 0, cell_shell: 1, cell_nodes: 0, cell_routes: 0, cell_route_a: 1, cell_ids: 0, cell_id_a: 1,
    cell_wplace: 1, cell_wmulti: 0, cell_wdeg: 0, cell_focus: 0, cell_path: 0, cell_path_a: 1, cell_ex: 0, cell_ex_a: 1, cell_cue: 0, cell_cue_a: 1,
    cell_prox: 0, cell_prox_r: 0, cell_x: 0, cell_iso: -1, cell_sel: -1, cell_selp: 0, cell_bait: -1 };
  for (const n of MK) params[n] = 0;
  const list = [];
  function update(S, t) {
    const U = G.U, RU = G.RU, IU = G.IU, explore = S.cell_x > 0.5;
    U.uReveal.value = S.cell_nodes; U.uWPlace.value = S.cell_wplace; U.uWMulti.value = S.cell_wmulti; U.uWDeg.value = S.cell_wdeg || 0;
    U.uFocus.value = S.cell_focus; U.uPathProg.value = S.cell_path;
    for (let k = 0; k < MOVES.length; k++) U.uScen.value[k] = S[MK[k]];
    U.uIso.value = explore ? S.cell_iso : -1; U.uSel.value = explore ? S.cell_sel : -1;
    const bait = explore ? S.cell_bait : STO.bait, pr = Math.max(1e-4, S.cell_prox_r * (explore ? 1 : STO.r));
    if (bait >= 0) U.uProx.value.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2], pr);
    U.uProxOn.value = S.cell_prox;
    RU.uReveal.value = S.cell_routes; RU.uAlpha.value = 0.55 * S.cell_route_a; RU.uWPlace.value = S.cell_wplace;
    RU.uIso.value = U.uIso.value; RU.uFocus.value = S.cell_focus; RU.uProxOn.value = S.cell_prox;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    IU.uReveal.value = S.cell_ids; IU.uAlpha.value = 0.75 * S.cell_id_a; IU.uIso.value = U.uIso.value; IU.uSel.value = U.uSel.value; IU.uFocus.value = S.cell_focus * 0.6;
    // organelles: revealed one by one in the story, dimmed when one place is shown alone
    const isoOrg = explore && S.cell_iso >= 0 ? O.ORG_OF_PLACE[NET.PK[S.cell_iso]] : -2;
    G.orgMats.forEach((mats, k) => {
      let a = Math.max(clamp(S.cell_org - k, 0, 1), S.cell_org_base || 0) * S.cell_shell;
      if (isoOrg > -2) a *= k === isoOrg || k === 0 ? 1 : 0.25;
      for (const m of mats) {
        if (m.uniforms) m.uniforms.uA.value = a;
        else { m.opacity = m.userData.base * a * set.uA.value; m.visible = a * set.uA.value > 0.01; }
      }
    });
    const pb = G.bubble;
    pb.visible = S.cell_prox > 0.01 && bait >= 0;
    if (pb.visible) { pb.position.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2]); pb.scale.setScalar(pr); pb.material.uniforms.uA.value = 0.6 * S.cell_prox; }
    const H = G.highlights;
    const hl = (k, p, a) => { const m = H[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.cell_ex, explore ? 0 : S.cell_ex_a);
    hl('cue', S.cell_cue * STO.cueLen, explore ? 0 : S.cell_cue_a);
    hl('path', S.cell_path, explore ? 0 : S.cell_path_a);
    hl('xcue', S.cell_cue, explore ? S.cell_cue_a : 0);
    hl('sel', S.cell_selp, explore ? 0.9 : 0);
    hl('xpath', S.cell_path, explore ? 1 : 0);
    // travelling proteins: in the story the ones it lists, at story time t; in explore mode those of a move under way
    // (a failing one, CFTR, turns red and stops)
    list.length = 0;
    if (!explore) {
      for (const tr of STO.travel) {
        if (t < tr.t0 - 0.2 || t > tr.a + 0.5) continue;
        const x = smooth((t - tr.t0) / (tr.t1 - tr.t0));
        const a = Math.min(smooth((t - tr.t0 + 0.2) / 0.4), 1 - smooth((t - tr.t1) / 0.6));
        list.push({ from: tr.from, to: tr.to, x, a, col: tr.col, fail: tr.fail });
      }
    } else {
      MOVES.forEach((m, j) => {
        const s = S[MK[j]];
        if (s <= 0.002 || s >= 0.998) return;
        const a = Math.min(smooth(s / 0.08), smooth((1 - s) / 0.08));
        m.travelers.forEach(([f, to]) => list.push({ from: f, to, x: s, a, col: [1.0, 0.82, 0.3] }));
        m.fails.forEach(([f, to]) => list.push({ from: f, to, x: s, a: 1, col: [1.0, 0.82, 0.3], fail: true }));
      });
    }
    O.setActors(list);
  }

  // the copy nearest a ray (a THREE.Raycaster, world coordinates; the model's pickCopyWith, in this frame): proteins not
  // there now are skipped, and those outside the place shown alone (iso); big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray, iso) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { NC, cDeg, maxCDeg } = NET;
    let best = -1, bs = Infinity;
    for (let c = 0; c < NC; c++) {
      if (!O.isThere(c) || (iso >= 0 && NET.cPlace[c] !== iso)) continue;
      const vx = POS[3 * c] - o.x, vy = POS[3 * c + 1] - o.y, vz = POS[3 * c + 2] - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(cDeg[c] / maxCDeg) + t * 0.004;
      if (sc < bs) { bs = sc; best = c; }
    }
    return best;
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0], nucleus: O.CELL.nuc.c },
    labels: [],
    // the explore view the hand-written story opened on ([lat 18, lon 40, 3.4 above the surface]), as a view
    cam: { default: [130, 18, 4.4, 0, 0, 0] },
    highlight, hlScale, pick,
    story: o => Object.assign(STO, o),
    model: O,
  });
};

//#from e2_scene
//#use head GL
// the cell map's model cell, made once as the story starts (sets/model.js, wrapped by build.mjs as SPATIAL_CELL): its
// lists, network and layout now, its scene when the set is built (sets/cell.js). Its own renderer is never made: the
// engine's is the one (buildScene, below), and the model's scene goes into the set's group
const CM = SPATIAL_CELL({ makeRenderer: () => ({ xr: {}, setPixelRatio() {} }) });
// the model's names the story and its panes use, as the hand-written story had them
const { PLACES, MOVES, NET, A, CP, CELL, POS, cpos, latLonOf, placeCss, travelCurve, ORGS, SIG, SIG_A, SIG_DOT, present, proteinReach,
  placeStats, bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, isThere, v3 } = CM;
const MV = Object.fromEntries(MOVES.map((m, k) => [m.key, k]));
// a bright overlay along links (the set fades it with itself), and the proteins along a path or a set lit up
const setHighlight = (key, pairs, color, opts) => GL.sets.cell.highlight(key, pairs, color, opts);
const setFocus = (list, stepped) => CM.setFocus(list, stepped);
// the sets, in the order they appear in the story: the cell alone
const SET_ORDER = ['cell'];
//#use FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera
// the engine's resize with the hand-written story's framing: no strip fit on a small screen held sideways, and in focus
// mode the cell's own fit (it reaches 1.3 to the sides at fit 1: the engine's scenes reach 1)
function resize() {
  GL.bare = !!(HOST.focus && HOST.focus());   // focus mode (the shell's): the 3D alone on the page, no panel to clear
  if (GL.renderer.xr.isPresenting) return;
  const w = window.innerWidth, h = window.innerHeight, { renderer, camera } = GL;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = w >= 900;
  GL.wide = wide; GL.aspect = w / h;
  if (GL.bare) camera.setViewOffset(w, h, 0, 0.05 * h, w, h);   // (its middle a little above the page's: more bar below)
  else if (wide) camera.setViewOffset(w, h, -0.14 * w, 0, w, h);
  else camera.setViewOffset(w, h, 0, 0.21 * h, w, h);
  GL.fit = wide ? Math.max(1, 1.55 / (w / h)) : Math.max(1.15, 1.5 / (w / h) * 0.62);
  // (focus mode: the page between the top bar, 48 px, and the bar and subtitles below, 126 px, about the scene's
  // middle at 0.45 h; at fit 1 the cell reaches about 0.95 of the screen's half height up and down, 1.3 to the sides)
  if (GL.bare) GL.fit = Math.max(1, 0.95 / Math.max(0.25, Math.min(0.45 * h - 48, 0.55 * h - 126) / (0.5 * h)), 1.3 * h / w);
  camera.updateProjectionMatrix();
}
//#use LV updateLight
//#from e3_story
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
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the cell and five tabs (Protein, Paths, Places, Moves, Proximity), the hand-written story's panes and their
// headset twins (draw*Pane, e6_panels.js); what the panes pick reaches the cell through its params (exploreStep)
const X = { scene: 'cell', ctl: {}, t0: 0, color: 'place', cell: 'on', routes: 0.7, sel: -1, selCopy: -1, path: null, count: 0, iso: -1, tab: 'protein',
  scen: new Array(MOVES.length).fill(0), moveT: new Array(MOVES.length).fill(-1), bait: -1, proxR: 0.09 };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
//#use XS
// the explore camera, a view [az, el, dist, tx, ty, tz] (the engine's): about the cell's middle (toView, e3_story.js)
const orbit = { cur: [130, 18, 4.4, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.4 };
const CUE_S = 1.6, MOVE_S = 3.2;
// the cell has no controls of its own (the panes and the bar below are the story's): the engine's frame asks for its view
// by them all the same (viewCam: none, so its default)
//#use ctlsOf ctlValue ctlOf
const CAM_ALIAS = {}, API = {};
//#use camFor viewCam api NEXT

const scenNow = () => MOVES.map((_, k) => XS['cell_s' + k]);
// which copies are there (isThere, the model's) follows how far each move has gone in explore mode
const syncScen = () => { for (let k = 0; k < MOVES.length; k++) CM.SCEN[k] = XS['cell_s' + k]; };

function exploreStep(dt, now) {
  const k = 1 - Math.exp(-dt * 5);
  const pathOn = X.path && X.tab === 'path';
  const tg = { cell_wplace: X.color === 'place' ? 1 : 0, cell_wmulti: X.color === 'multi' ? 1 : 0, cell_wdeg: X.color === 'deg' ? 1 : 0,
    cell_shell: X.cell === 'on' ? 1 : X.cell === 'faint' ? 0.35 : 0,
    cell_route_a: X.routes * (pathOn ? 0.3 : 1), cell_focus: pathOn ? 1 : 0,
    cell_prox: X.tab === 'prox' && X.bait >= 0 ? 1 : 0, cell_prox_r: X.proxR };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.cell_path = Math.min(X.path.length - 1, XS.cell_path + dt * 1.6);
  XS.cell_selp = Math.min(1, XS.cell_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.cell_a = 1; XS.cell_x = 1; XS.cell_iso = X.iso; XS.cell_sel = X.sel; XS.cell_bait = X.bait;
  // moves: an optional cue (the signal), then the proteins travel
  let cue = -1;
  MOVES.forEach((m, j) => {
    const n = 'cell_s' + j, want = X.scen[j];
    if (want && X.moveT[j] >= 0) {
      const el = (now - X.moveT[j]) / 1000, hasCue = m.cueCopies.length > 1, start = hasCue ? CUE_S : 0;
      if (hasCue && el < CUE_S + 1.2) cue = j;
      if (el > start) XS[n] = Math.min(1, XS[n] + dt / MOVE_S);
    } else if (!want) XS[n] = Math.max(0, XS[n] - dt / (MOVE_S * 0.7));
  });
  if (cue !== X.cueOn) {
    X.cueOn = cue;
    const cc = cue >= 0 ? MOVES[cue].cueCopies : null;
    setHighlight('xcue', cc ? cc.slice(0, -1).map((c, i) => [c, cc[i + 1]]) : null, SIG, { radius: 0.004, fade: SIG_A, hops: cc ? cc.slice(0, -1).map((_, i) => i + 1) : null });
  }
  if (cue >= 0) {
    const el = (now - X.moveT[cue]) / 1000;
    XS.cell_cue = (MOVES[cue].cueCopies.length - 1) * clamp(el / CUE_S, 0, 1);
    XS.cell_cue_a = 1 - smooth((el - CUE_S - 0.4) / 0.8);
  }
  // (the travelling proteins of a move under way: the set draws them from cell_s0 ... cell_s6)
  syncScen();
  return XS;
}
function setMove(j, on) {
  if (!!X.scen[j] === !!on) return;
  X.scen[j] = on ? 1 : 0;
  // (sound effects: a move starts: a whoosh where its protein goes, a snap where a failing one is caught; undone: a swell)
  const mv = MOVES[j], tr = mv.travelers[0], fl = mv.fails[0];
  if (!on) sfxAct('rise', null, null, { dur: 1 });
  else if (tr) sfxAct('whoosh', null, tr[1], { dur: 1.6 });
  else if (fl) sfxAct('snap', null, fl[0]);
  X.moveT[j] = on ? performance.now() : -1;
  renderMoves();
  // paths and the selected protein may change once the proteins have moved
  clearTimeout(setMove.t);
  setMove.t = setTimeout(() => { if (X.sel >= 0) renderProtein(X.sel); if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false); renderProx(); }, (CUE_S + MOVE_S) * 1000 + 200);
}
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = /\s(to|-|–|>)\s/i.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(NET.sym[i])}</b><span>${esc(NET.name[i])}, ${esc(NET.role[i])}</span><em>${esc(wherePlaces(i))}</em></li>`).join('');
    list.classList.add('on'); input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => { hi = -1; render(); });
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!items.length) return;
      hi = (hi + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; render(); ev.preventDefault();
    } else if (ev.key === 'Enter') {
      const pick = hi >= 0 ? items[hi] : null;
      close(); onPick(pick, input.value); ev.preventDefault();
    } else if (ev.key === 'Escape') close();
  });
  list.addEventListener('mousedown', ev => {
    const li = ev.target.closest('li');
    if (li) { ev.preventDefault(); close(); onPick(+li.dataset.i, input.value); }
  });
}
function runQuery(q) {
  const parts = q.split(/\s+(?:to|->|-|–|—|>)\s+/i);
  if (parts.length === 2) {
    const s = findProtein(parts[0]), t = findProtein(parts[1]);
    showTab('path');
    $('#pf').value = s >= 0 ? NET.sym[s] : parts[0]; $('#pt').value = t >= 0 ? NET.sym[t] : parts[1];
    runPath(s, t);
  } else {
    const i = findProtein(q);
    if (i >= 0) { showTab('protein'); selectProtein(i); } else renderProtein(-2, q);
  }
}

// ------------------------------------------------------------------ panes --
const TABS = [['protein', 'Protein'], ['path', 'Paths'], ['places', 'Places'], ['moves', 'Moves'], ['prox', 'Proximity']];
const PATH_PRESETS = [['EGF', 'SRF', 'EGF to SRF'], ['TNF', 'RELA', 'TNF to NF-κB'], ['SCAP', 'CREBBP', 'SCAP to CBP']];
const PROX_PRESETS = ['LAMTOR1', 'SEC61B', 'NUP153', 'TOMM20', 'EGFR'];
const QUICK = ['CTNNB1', 'RELA', 'TP53', 'KPNB1', 'CFTR', 'TARDBP'];
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Search a protein, or type EGF to SRF" autocomplete="off" spellcheck="false" aria-label="Search proteins or a path" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === 'protein'}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane${k === 'protein' ? ' on' : ''}" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  attachSuggest($('#q'), $('#qs'), (i, text) => {
    if (i !== null && i !== undefined) { $('#q').value = NET.sym[i]; showTab('protein'); selectProtein(i); } else runQuery(text);
  });
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#pane-path').innerHTML = `
    <h3>Shortest paths</h3><p class="sub">Fewest steps between two proteins. A step is a binding, or a move from one place to another.</p>
    <div class="row"><div class="field"><label for="pf">From</label><input id="pf" autocomplete="off" spellcheck="false"><ul class="sugg" id="pfs"></ul></div>
    <div class="field"><label for="pt">To</label><input id="pt" autocomplete="off" spellcheck="false"><ul class="sugg" id="pts"></ul></div></div>
    <div class="actions"><button class="btn primary" type="button" id="pgo">Find shortest path</button>
    ${PATH_PRESETS.map(([s, t, n]) => `<button class="btn" type="button" data-pre="${s} ${t}">${n}</button>`).join('')}
    <button class="btn" type="button" id="prand">Random pair</button></div><div id="presult"></div>`;
  const pickField = id => (i, text) => { const v = i !== null && i !== undefined ? i : findProtein(text); if (v >= 0) $(id).value = NET.sym[v]; };
  attachSuggest($('#pf'), $('#pfs'), pickField('#pf'));
  attachSuggest($('#pt'), $('#pts'), pickField('#pt'));
  $('#pgo').addEventListener('click', () => runPath(findProtein($('#pf').value), findProtein($('#pt').value)));
  $('#pane-path').querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    const [s, t] = b.dataset.pre.split(' ');
    $('#pf').value = s; $('#pt').value = t; runPath(A(s), A(t));
  }));
  $('#prand').addEventListener('click', () => {
    const r = Math.random, s = Math.floor(r() * NET.P), t = Math.floor(r() * NET.P);
    $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t]; runPath(s, t);
  });
  renderProtein(-1); renderPlaces(); renderMoves(); renderProx(); renderPathResult();

  // view controls in the bottom bar
  const seg = (name, opts) => `<div class="seg" data-ctl="${name}" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X[name] === v}">${n}</button>`).join('')}</div>`;
  $('#viewctl').innerHTML = `
    <div class="grp"><span>Color</span>${seg('color', [['place', 'Place'], ['multi', 'Addresses'], ['deg', 'Partners'], ['plain', 'Plain']])}</div>
    <div class="grp"><span>Organelles</span>${seg('cell', [['on', 'On'], ['faint', 'Faint'], ['off', 'Off']])}</div>
    <div class="grp opt"><span>Interaction lines</span><input type="range" id="rta" min="0" max="1.6" step="0.05" value="${X.routes}" aria-label="Interaction line brightness"></div>`;
  $('#viewctl [data-v="multi"]').title = 'Number of places a protein is found in: grey one, amber two, teal three';
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]');
    if (!b) return;
    setView(b.parentElement.dataset.ctl, b.dataset.v);
  });
  $('#rta').addEventListener('input', ev => { X.routes = +ev.target.value; });
}
function setView(name, v) {
  X[name] = v;
  document.querySelectorAll(`[data-ctl="${name}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  updateExtraLabels();
}
function showTab(k) {
  X.tab = k;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
  // (five tabs overflow a phone's panel: the row scrolls so the chosen one shows)
  const tb = $('#explore .tabs'), on = tb && tb.querySelector(`[data-tab="${k}"]`);
  if (on) { const r = on.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.width && (r.left < q.left || r.right > q.right)) tb.scrollLeft += r.left - q.left - 8; }
  document.querySelectorAll('#explore .pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k));
  if (k !== 'places' && X.iso >= 0) { X.iso = -1; renderPlaces(); }
  if (k === 'prox' && X.bait < 0) setBait(X.selCopy >= 0 ? X.selCopy : CP('LAMTOR1'), false);
  if (k === 'prox') renderProx();
  updateExtraLabels();
}
const chip = (p, c) => `<button type="button" data-i="${p}" title="${esc(NET.name[p])}, ${esc(NET.role[p])}">${c !== undefined ? `<span class="sw" style="background:${placeCss(c)}"></span>` : ''}${esc(NET.sym[p])}</button>`;
function renderProtein(i, q) {
  const pane = $('#pane-protein');
  if (i < 0) {
    pane.innerHTML = `${i === -2 ? `<p class="empty">No protein matches “${esc(q)}”. Try a gene symbol like TP53, or a name like insulin.</p>` : '<p class="empty">Search above, or click any protein in the cell, to see where it works and whom it meets there.</p>'}
      <div class="quick">${QUICK.map(c => `<button type="button" data-c="${c}">${c} ${esc(NET.name[A(c)])}</button>`).join('')}</div>`;
    pane.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => selectProtein(A(b.dataset.c))));
    return;
  }
  const { sym, name, role, pPlaces, pCopies, pDeg } = NET;
  const info = reachInfo(i), groups = partnersByPlace(i);
  const moves = MOVES.filter(m => [m.rest, m.on, m.gone, m.fail].join(' ').split(/\s+/).some(t => t.split('@')[0] === sym[i]));
  const where = pCopies[i].map(c => `<li><span class="sw" style="background:${placeCss(NET.cPlace[c])}"></span>${esc(placeName(NET.cPlace[c]))}${isThere(c) ? '' : ' <small>(not now)</small>'}</li>`).join('');
  pane.innerHTML = `<h3>${esc(sym[i])} ${esc(name[i])}</h3><p class="sub">${esc(role[i])}</p>
    <dl class="stats">
      <dt>Found in</dt><dd><ul class="wherelist">${where}</ul></dd>
      <dt>Partners</dt><dd>${pDeg[i]}<small>${pDeg[i] === 1 ? 'protein binds it' : 'proteins bind it'}</small></dd>
      <dt>Reach</dt><dd>${info.n ? `${info.avg.toFixed(2)} steps on average to ${fmt(info.n)} proteins<small>farthest: ${info.fd} steps, to ${esc(sym[info.far])}</small>` : 'No connections right now'}</dd>
      ${moves.length ? `<dt>Moves</dt><dd>${moves.map(m => `<button class="btn" type="button" data-mv="${m.key}" style="padding:3px 9px;font-size:13px;margin:0 6px 4px 0">${esc(m.name)}</button>`).join('')}</dd>` : ''}
    </dl>
    <div class="actions"><button class="btn" type="button" id="aPath">Find a path from here</button><button class="btn" type="button" id="aProx">Tag its neighbours</button></div>
    ${[...groups.entries()].map(([pl, l]) => `<p class="grp-h"><span class="sw" style="background:${placeCss(pl)}"></span>${l.length} in the ${esc(placeShort(pl))}${pPlaces[i].length > 1 || l.some(x => x.across >= 0) ? '' : ''}</p>
      <div class="chips">${l.map(x => chip(x.p, x.across >= 0 ? x.across : undefined)).join('')}</div>`).join('') || '<p class="empty">No interactions in this map.</p>'}`;
  pane.querySelectorAll('.chips').forEach(el => el.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectProtein(+b.dataset.i); }));
  pane.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => { showTab('moves'); setMove(MV[b.dataset.mv], !X.scen[MV[b.dataset.mv]]); }));
  $('#aPath').addEventListener('click', () => { $('#pf').value = sym[i]; $('#pt').value = ''; showTab('path'); $('#pt').focus(); });
  $('#aProx').addEventListener('click', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
}
function selectProtein(i, fly = true, copy) {
  X.sel = i;
  if (i >= 0) {
    const cs = NET.pCopies[i];
    X.selCopy = copy !== undefined ? copy : cs.find(isThere) ?? cs[0];
    if (fly) sfxAct('pick', null, X.selCopy);   // (sound effects: a protein picked)
    const pairs = [];
    for (const c of cs) for (let k = NET.adjS[c]; k < NET.adjS[c + 1]; k++) if (NET.adjT[k] === 0) pairs.push([c, NET.adj[k]]);
    setHighlight('sel', pairs, [0.30, 0.88, 1.0], { radius: 0.0016, spread: 0.5, seed: i + 1 });
    XS.cell_selp = 0;
    if (fly) {
      const cen = cs.reduce((s, c) => v3.add(s, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      const spread = cs.length > 1 ? Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), v3.mul(cen, 1 / cs.length))))) : 0;
      flyTo(la, lo, clamp(1.3 + 2.4 * spread, 1.3, 2.8));
    }
    if (fly && X.tab !== 'protein' && X.tab !== 'path') showTab('protein');
  } else { X.selCopy = -1; setHighlight('sel', null); }
  renderProtein(i);
  updateExtraLabels();
}
function runPath(s, t, fly = true) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two proteins from the suggestions, for example EGF and SRF.';
  else if (s === t) X.pathErr = 'Pick two different proteins.';
  const res = X.pathErr ? null : bestPath(s, t);
  if (!X.pathErr && !res) X.pathErr = 'No path connects these proteins in this cell right now. Some paths open up once proteins move: try the Moves tab.';
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XS.cell_path = 0;
  setFocus(X.path, true);
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, SIG,
    { radius: 0.0042, fade: SIG_A, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  renderPathResult(); updateExtraLabels();
  // (sound effects: a new path found: its steps one after another, a tone higher each, then a chime at its end)
  if (X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', null, X.path[k + 1], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', null, X.path[L], { delay: 0.14 * L + 0.05 });
  }
  if (X.path && fly) {
    const cen = X.path.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), n = X.path.length, m = v3.mul(cen, 1 / n);
    const spread = Math.max(...X.path.map(c => v3.len(v3.sub(cpos(c), m))));
    const [la, lo] = latLonOf(cen);
    flyTo(la, lo, clamp(1.2 + 3.0 * spread, 1.4, 3.6));
  }
}
function pathSteps(p) {
  const { sym, cProt, cPlace } = NET;
  return p.slice(0, -1).map((a, k) => {
    const b = p[k + 1];
    if (cProt[a] === cProt[b]) return { move: true, text: `<b>${esc(sym[cProt[a]])}</b> moves into the ${esc(placeShort(cPlace[b]))}`, sub: `${placeName(cPlace[a])} → ${placeName(cPlace[b])}`, a, b };
    const where = cPlace[a] === cPlace[b] ? `in the ${placeShort(cPlace[a])}` : `across ${placeShort(cPlace[a])} and ${placeShort(cPlace[b])}`;
    return { move: false, text: `<b>${esc(sym[cProt[a]])}</b> binds <b>${esc(sym[cProt[b]])}</b>`, sub: where, a, b };
  });
}
function renderPathResult() {
  const el = $('#presult');
  if (!el) return;
  if (X.pathErr) { el.innerHTML = `<p class="empty">${esc(X.pathErr)}</p>`; return; }
  if (!X.path) { el.innerHTML = '<p class="empty">Choose two proteins, or try one of the examples.</p>'; return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  const places = new Set(p.map(c => NET.cPlace[c]));
  el.innerHTML = `<div class="result teal">${L} ${L === 1 ? 'step' : 'steps'}</div>
    <p class="sub">${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}The path visits ${places.size} ${places.size === 1 ? 'place' : 'places'}.
    ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short paths.` : 'It is the only path this short.'}</p>
    <ol class="hops teal">${steps.map(s => `<li><div>${s.text}<br><span>${esc(s.sub)}</span></div><span></span></li>`).join('')}</ol>`;
}
function placeCounts() {
  if (X.pc) return X.pc;
  const { NC, E, eu, ev, cPlace } = NET, rest = new Array(8).fill(0);
  const s = PLACES.map(() => ({ n: 0, inside: 0, across: 0, top: [] }));
  for (let c = 0; c < NC; c++) if (present(c, rest)) s[cPlace[c]].n++;
  for (let e = 0; e < E; e++) { const a = cPlace[eu[e]], b = cPlace[ev[e]]; if (a === b) s[a].inside++; else { s[a].across++; s[b].across++; } }
  const ord = Array.from({ length: NC }, (_, c) => c).sort((x, y) => NET.cDeg[y] - NET.cDeg[x]);
  for (const c of ord) { const t = s[cPlace[c]].top, sy = NET.sym[NET.cProt[c]]; if (t.length < 3 && !t.includes(sy)) t.push(sy); }
  return (X.pc = s);
}
function renderPlaces() {
  const s = placeCounts();
  $('#pane-places').innerHTML = `<h3>Places</h3>
    <p class="sub">The compartments of the model cell. Select one to isolate it and its interactions.</p>
    <ul class="legend places">${PLACES.map((pl, k) => `<li data-k="${k}" tabindex="0" role="button" aria-pressed="${X.iso === k}"><span class="sw" style="background:${placeCss(k)}"></span>${esc(pl[1])}<em>${fmt(s[k].n)} proteins</em>
      <small>${s[k].top.length ? `Hubs ${s[k].top.join(', ')}. ` : ''}${s[k].inside} interactions inside, ${s[k].across} across its boundary.</small></li>`).join('')}</ul>`;
  const toggle = li => {
    const k = +li.dataset.k;
    X.iso = X.iso === k ? -1 : k;
    if (X.iso >= 0) {
      setView('color', 'place');
      const cs = [];
      for (let c = 0; c < NET.NC; c++) if (NET.cPlace[c] === k) cs.push(c);
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen), m = v3.mul(cen, 1 / cs.length);
      const spread = Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), m))));
      flyTo(la, lo, clamp(1.2 + 2.6 * spread, 1.3, 3.6));
    }
    renderPlaces();
  };
  $('#pane-places').querySelectorAll('[data-k]').forEach(li => {
    li.addEventListener('click', () => toggle(li));
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(li); } });
  });
}
function moveDelta(m) {
  const k = MV[m.key], prots = [...new Set([...m.travelers, ...m.fails].map(([f]) => NET.cProt[f]))];
  return prots.map(p => ({ p, ...ST.delta(p, k) }));
}
function renderMoves() {
  const pane = $('#pane-moves');
  if (!pane) return;
  pane.innerHTML = `<h3>Moves</h3><p class="sub">Proteins change place when the cell gets a signal, and in disease. Start a move and watch the network rewire.</p>
    <ul class="moves">${MOVES.map((m, k) => {
      const on = !!X.scen[k], d = moveDelta(m);
      return `<li class="${on ? 'on' : ''}"><div class="mh"><div><b>${esc(m.name)}</b>${m.disease ? '<span class="tag">disease</span>' : ''}<small>${esc(m.title)}</small></div>
        <button class="btn" type="button" data-k="${k}" aria-pressed="${on}">${on ? 'Undo' : m.disease ? 'Show' : 'Start'}</button></div>
        ${on ? `<p>${esc(m.text)}</p>${d.map(x => `<div class="delta"><b>${esc(NET.sym[x.p])}</b>${x.lost.length ? ` loses <span class="red">${x.lost.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${x.lost.length && x.gained.length ? ',' : ''}${x.gained.length ? ` gains <span class="green">${x.gained.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${!x.lost.length && !x.gained.length ? ' keeps its partners' : ''}</div>`).join('')}` : ''}</li>`;
    }).join('')}</ul>
    <div class="actions"><button class="btn" type="button" id="mvReset">Back to a resting cell</button></div>`;
  pane.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.k;
    setMove(k, !X.scen[k]);
    if (X.scen[k]) {
      const m = MOVES[k], cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies];
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      flyTo(la, lo, 2.3);
    }
  }));
  $('#mvReset').addEventListener('click', () => MOVES.forEach((_, k) => setMove(k, false)));
}
function setBait(c, render = true) {
  X.bait = c;
  if (c >= 0) sfxAct('pulse', null, c, { pitch: 0.8 });   // (sound effects: the labelling bubble round a new bait)
  if (render) renderProx();
  updateExtraLabels();
  if (c >= 0) { const [la, lo] = latLonOf(cpos(c)); flyTo(la, lo, 1.25); }
}
// shared rooms: what everyone at the station sees alike: the tab, the view controls, the selected protein (and
// which copy), the path's two ends, the isolated place, the moves, the bait and its radius (the camera, the search
// box and the headset keyboard stay each person's own)
// shared rooms: the cell's view in a headset at a station (explore mode), which turns and sizes it in the room:
// shared (HOST.collab), so everyone there sees it alike; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = fromView(orbit.cur), r = (x, k) => Math.round(x * k) / k;
  return [r(c[0], 10), r((((c[1] + 180) % 360) + 360) % 360 - 180, 10), r(c[2], 100), r(c[3], 10), r(c[4], 10)];
}
// (the shape the hand-written story shared: [lat, lon, dist above the surface, tilt, heading]; the camera is a view here)
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 5 || !v.every(Number.isFinite)) return;
  if (v[2] < 0.35 || v[2] > 5) v = [v[0], v[1], clamp(v[2], 0.35, 5), v[3], v[4]];   // (the distance above the surface within the hand-written story's range)
  const c = orbit.cur, to = toView(v);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
function collabState() {
  return { tab: X.tab, color: X.color, cell: X.cell, routes: X.routes, sel: X.sel, copy: X.selCopy,
    path: (X.path || X.pathErr) && X.pathEnds ? X.pathEnds.slice() : null, iso: X.iso, moves: X.scen.join(''), bait: X.bait, r: X.proxR };
}
// shows a shared state with the story's own setters (no camera flights), dependencies first; ignores what is not valid
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x < hi, num = (x, lo, hi) => typeof x === 'number' && x >= lo && x <= hi;
  if (['place', 'multi', 'deg', 'plain'].includes(v.color) && X.color !== v.color) setView('color', v.color);
  if (['on', 'faint', 'off'].includes(v.cell) && X.cell !== v.cell) setView('cell', v.cell);
  if (num(v.routes, 0, 1.6) && X.routes !== v.routes) { X.routes = v.routes; $('#rta').value = v.routes; }
  if (num(v.r, 0.03, 0.16) && X.proxR !== v.r) { X.proxR = v.r; $('#pxr').value = v.r; renderProx(); }
  if (typeof v.moves === 'string' && /^[01]*$/.test(v.moves) && v.moves.length === MOVES.length)
    MOVES.forEach((_, j) => { const on = v.moves[j] === '1'; if (!!X.scen[j] !== on) setMove(j, on); });
  if (int(v.sel, -1, NET.P) && (v.sel < 0 || NET.pCopies[v.sel].includes(v.copy)) && (X.sel !== v.sel || (v.sel >= 0 && X.selCopy !== v.copy))) {
    selectProtein(v.sel, false, v.sel >= 0 ? v.copy : undefined);
    if (v.sel >= 0 && document.activeElement !== $('#q')) $('#q').value = NET.sym[v.sel];
  }
  const pe = v.path, cur = collabState().path;
  if (pe === null && cur) xrClearPath();
  else if (Array.isArray(pe) && pe.length === 2 && pe.every(x => int(x, -1, NET.P)) && !(cur && cur[0] === pe[0] && cur[1] === pe[1])) {
    XR.pf = pe[0]; XR.pt = pe[1]; XR.pick = 'to';
    if (pe[0] >= 0) $('#pf').value = NET.sym[pe[0]];
    if (pe[1] >= 0) $('#pt').value = NET.sym[pe[1]];
    runPath(pe[0], pe[1], false);
  }
  // the bait before the tab: opening Proximity without one picks one (and flies there)
  if (int(v.bait, -1, NET.NC) && X.bait !== v.bait) { X.bait = v.bait; renderProx(); updateExtraLabels(); }
  if (TABS.some(([k]) => k === v.tab) && X.tab !== v.tab) showTab(v.tab);
  if (int(v.iso, -1, PLACES.length) && X.iso !== v.iso) { X.iso = v.iso; renderPlaces(); }
}
function proxTagged() {
  const b = X.bait, out = [];
  if (b < 0) return out;
  const bp = NET.partners[NET.cProt[b]];
  for (let c = 0; c < NET.NC; c++) {
    if (c === b || !isThere(c)) continue;
    const d = v3.len(v3.sub(cpos(c), cpos(b)));
    if (d < X.proxR) out.push({ c, d, partner: bp.has(NET.cProt[c]), same: NET.cProt[c] === NET.cProt[b] });
  }
  return out.sort((x, y) => x.d - y.d);
}
function renderProx() {
  const pane = $('#pane-prox');
  if (!pane) return;
  if (!pane.dataset.built) {
    pane.dataset.built = 1;
    pane.innerHTML = `<h3>Proximity labelling</h3>
      <p class="sub">An enzyme fused to a bait protein tags every protein nearby. Pick a bait, then change how far the tags reach.</p>
      <div class="quick" id="pxq">${PROX_PRESETS.map(s => `<button type="button" data-c="${s}">${s} ${esc(placeShort(NET.cPlace[CP(s)]))}</button>`).join('')}</div>
      <label for="pxr" class="caption" style="display:block;margin-top:14px">Labelling radius</label>
      <input type="range" id="pxr" min="0.03" max="0.16" step="0.005" value="${X.proxR}" style="accent-color:var(--green)">
      <div id="pxres"></div>
      <p class="caption" style="margin-top:12px">Real labelling reaches about ten nanometres; the model draws it far larger.</p>`;
    $('#pxq').addEventListener('click', ev => { const b = ev.target.closest('[data-c]'); if (b) setBait(CP(b.dataset.c)); });
    $('#pxr').addEventListener('input', ev => { X.proxR = +ev.target.value; renderProx(); });
  }
  const el = $('#pxres');
  if (X.bait < 0) { el.innerHTML = '<p class="empty">Pick a bait above, or select a protein and press Tag its neighbours.</p>'; return; }
  const b = X.bait, t = proxTagged(), part = t.filter(x => x.partner).length;
  el.innerHTML = `<div class="result green">${t.length}</div><p class="sub">proteins tagged around <b>${esc(NET.sym[NET.cProt[b]])}</b> in the ${esc(placeShort(NET.cPlace[b]))}. ${!t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly.' : 'All of them bind it directly.') : part ? `${part} of them bind it directly; the others are neighbours.` : 'None of them binds it directly: they are neighbours.'}</p>
    <ul class="prox-list">${t.slice(0, 40).map(x => `<li class="${x.partner ? 'pt' : ''}"><b>${esc(NET.sym[NET.cProt[x.c]])}</b><span>${esc(placeShort(NET.cPlace[x.c]))}</span></li>`).join('')}</ul>
    ${t.length > 40 ? `<p class="caption">and ${t.length - 40} more</p>` : ''}<p class="caption"><span class="teal">Teal</span>: direct partners of the bait.</p>`;
}
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
    LBL.extra.push({ kind: 'extra', el, set: 'cell', at: cpos(i), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { sym, cProt, cPlace } = NET;
  if (X.path && X.tab === 'path') X.path.forEach((c, k) => { if (k === 0 || cProt[c] !== cProt[X.path[k - 1]]) add(c, `<b>${sym[cProt[c]]}</b>${esc(placeShort(cPlace[c]))}`, 'tl'); });
  if (X.tab === 'prox' && X.bait >= 0) add(X.bait, `<b>${sym[cProt[X.bait]]}</b>bait`, 'grn');
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.some(c => cProt[c] === X.sel)))
    NET.pCopies[X.sel].forEach(c => { if (isThere(c)) add(c, `<b>${sym[X.sel]}</b>${esc(placeShort(cPlace[c]))}`, 'cyn'); });
}
// a tab picked by hand (the headset's keyboard closes)
function pickTab(k) { XR.kbd.open = false; showTab(k); }

// ------------------------------------------------------- cell interaction --
const M4 = new THREE.Matrix4();
function pickCopy(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let c = 0; c < NET.NC; c++) {
    if (!isThere(c) || (X.iso >= 0 && NET.cPlace[c] !== X.iso)) continue;
    const x = POS[3 * c], y = POS[3 * c + 1], z = POS[3 * c + 2];
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (W <= 0) continue;
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 40 * Math.sqrt(NET.cDeg[c] / NET.maxCDeg) - W * 2;
    if (d2 < bd) { bd = d2; best = c; }
  }
  return best;
}
function clickCopy(c) {
  if (X.tab === 'prox') { setBait(c); return; }
  $('#q').value = NET.sym[NET.cProt[c]];
  selectProtein(NET.cProt[c], true, c);
}
// fly the explore camera to look at [lat, lon] from dist above the cell's surface
function flyTo(lat, lon, dist) {
  const c = orbit.cur, to = toView([clamp(lat * 0.85, -70, 75), lon, dist]);
  orbit.from = c.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  orbit.to = to;
  orbit.t0 = performance.now(); orbit.fast = false;
}
// (the distance above the surface eases on a log scale, the rest evenly)
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? 1 + Math.exp(Math.log(Math.max(v - 1, 1e-3)) + (Math.log(Math.max(t[k] - 1, 1e-3)) - Math.log(Math.max(v - 1, 1e-3))) * x) : v + (t[k] - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
// the explore camera's distance above the cell's surface, times f (within 0.35 and 5, as the hand-written story's)
const orbitZoom = f => { orbit.cur[2] = 1 + clamp((orbit.cur[2] - 1) * f, 0.35, 5); };
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    orbit.held = true;
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch > 0) orbitZoom(pinch / d);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) {
        const k = 0.2 * (orbit.cur[2] - 1 + 0.35) / 3.4;
        orbit.to = null;
        orbit.cur[0] -= dx * k; orbit.cur[1] = clamp(orbit.cur[1] + dy * k, -80, 80);
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const c = pickCopy(ev.clientX, ev.clientY);
    cv.style.cursor = c >= 0 ? 'pointer' : 'grab';
    if (c >= 0) {
      const p = NET.cProt[c];
      tip.innerHTML = `<b>${esc(NET.sym[p])}</b>${esc(NET.role[p])}, ${esc(placeShort(NET.cPlace[c]))}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const c = pickCopy(ev.clientX, ev.clientY);
      if (c >= 0) clickCopy(c);
    }
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbitZoom(Math.exp(ev.deltaY * 0.0012));
  }, { passive: false });
}
// ---------------------------------------------------------- explore glue --
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): a protein's copy, as { copy }, or null;
// where it is in the set's frame (pickPos); its tip (pickText); and a press on it (choosePick: in the Paths tab it
// fills the highlighted end, From then To; elsewhere it picks the protein, or the bait in the Proximity tab)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const c = GL.sets.cell.pick(rc, X.iso);
  return c >= 0 ? { copy: c } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? (_pickP[0] = POS[3 * p.copy], _pickP[1] = POS[3 * p.copy + 1], _pickP[2] = POS[3 * p.copy + 2], _pickP) : null);   // (one kept array: read at once)
const pickText = p => { const q = NET.cProt[p.copy]; return [NET.sym[q], `${NET.role[q]}, ${placeShort(NET.cPlace[p.copy])}`]; };
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(NET.cProt[p.copy]); return; }
  clickCopy(p.copy);
}
// what a pick reads besides the ray: the place shown alone and the moves (which copies are there: pickMemo)
function pickSig(out) { out.push(X.iso); for (let k = 0; k < MOVES.length; k++) out.push(XS['cell_s' + k]); }
// in the Paths tab, clicks in the cell fill the highlighted end (From, then To)
function xrSetPathEnd(p) {
  if (XR.pick === 'to') { XR.pt = p; $('#pt').value = NET.sym[p]; }
  else { XR.pf = p; $('#pf').value = NET.sym[p]; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t];
  runPath(s, t);
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0;
  setFocus(null); setHighlight('xpath', null);
  renderPathResult(); updateExtraLabels();
}
function xrPickSuggestion(p) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (X.tab === 'path') xrSetPathEnd(p);
  else { $('#q').value = NET.sym[p]; showTab('protein'); selectProtein(p); }
}
function proteinInfo(p) {
  const k = p + '|' + scenNow().map(v => (v > 0.5 ? 1 : 0)).join('');
  if (XR.aiKey === k) return XR.ai;
  XR.aiKey = k; XR.ai = { reach: reachInfo(p), groups: partnersByPlace(p) };
  return XR.ai;
}
//#from e5_xr
//#use WEBXR XR
// the Paths tab's two ends picked in the cell (pf, pt; pick: the one the next press fills) and a protein's partners and
// reach, worked out once for the pane while the moves stay as they are (aiKey, ai)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null });
//#use _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick
// what this story states to the shared headset parts instead of replacing them (docs/agents/shell.md, "What a story
// states and what it hears"): the cell's middle comes no nearer than 1.9 (0.9 above its surface) and goes no farther than
// 6 (5 above it), for the thumbstick, the footer's Zoom and where explore mode's view is placed (a view shared from a page
// may be closer: the cell would come to your face); and a drag turns east-west over cos(latitude), as on a globe
const XR_NEAREST = 1.9, XR_FARTHEST = 6, XR_DRAG_LAT = true;
//#use xrMinD xrZoom xrOn
//#use xrMsg xrStart xrOnReset xrEnterScene
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker; it is over: the
// tubes as thin as the page has them
xrOn('enter', () => {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.cell.hlScale(1.4);
});
xrOn('end', () => GL.sets.cell.hlScale(1));
//#use xrOnEnter
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
//#use xrOnEnd
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
// (the title arc in teal, as the hand-written story drew it; the step counter's class teal and the path pane's steps in
// VC.teal, the shared colour list's since v264)
const XR_ARC_COL = 'teal';
//#use sigMain
// the story's own part of the main panel's signature (sigMain): the growth signal's steps as they are counted
const sigMainS = () => (curCh && curCh.key === 'signal' ? $('#steps').textContent : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.sel, X.selCopy, X.path ? X.path.join(',') : '', X.pathErr || '', X.color, X.cell, X.iso, X.scen.join(''),
    scenNow().map(v => Math.round(v * 4)).join(''), X.bait, X.proxR, XR.kbd.open, XR.kbd.q, XR.pf, XR.pt, XR.pick].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Spatial interactome';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): none in this story
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
//#use xrLandingClose drawStoriesPane
// under the story: what the trigger and the grip do (the cell, in the hand-written story's words)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: carry the cell. Sticks: size and ' + (XR.free ? 'tilt' : 'spin') + ', push and spin; trigger swaps them.');   // (the sticks while it is carried: carry, v270)
//#use drawMain

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js; the keyboard
// in the place of the Protein and Paths panes while it is open
function drawTabPane(ctx, P, x, y, W, bottom) {
  y += 4;
  if (XR.kbd.open && (X.tab === 'protein' || X.tab === 'path')) return drawKeyboard(ctx, P, x, y, W);
  if (X.tab === 'protein') drawProteinPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'path') drawPathPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'places') drawPlacesPane(ctx, P, x, y, W);
  else if (X.tab === 'moves') drawMovesPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'prox') drawProxPane(ctx, P, x, y, W, bottom);
}
//#use searchField
// buttons that wrap like the HTML chips, labelled by label(item), a swatch by colorOf(item); { h: rows' height, shown }
function chipFlow(ctx, P, items, x, y, W, maxY, label, fn, idp, colorOf) {
  let cx = x, cy = y, shown = 0;
  ctx.font = vfont(23);
  for (const it of items) {
    const t = label(it), col = colorOf ? colorOf(it) : null, sw = col ? 22 : 0, w = ctx.measureText(t).width + 26 + sw;
    if (cx + w > x + W) { cx = x; cy += 50; }
    if (cy + 42 > maxY) break;
    vButton(ctx, P, idp + it, cx, cy, w, 42, '', () => fn(it), { r: 6 });
    if (col) swatch(ctx, cx + 12, cy + 14, 14, col);
    ctx.font = vfont(23); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle';
    ctx.fillText(t, cx + 13 + sw, cy + 22); ctx.textBaseline = 'top';
    cx += w + 8; shown++;
  }
  return { h: cy - y + 42, shown };
}
function drawProteinPane(ctx, P, x, y, W, bottom) {
  searchField(ctx, P, x, y, W, 'Search a protein');
  y += 92;
  const i = X.sel, { sym, name, role, pCopies, pDeg } = NET;
  if (i < 0) {
    y += textBlock(ctx, 'Point at any protein in the cell and pull the trigger (or pinch) to see where it works and whom it meets there. Drag the cell to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).', x, y, W, 28, 41, VC.muted) + 22;
    chipFlow(ctx, P, QUICK, x, y, W, bottom, c => `${c} ${NET.name[A(c)]}`, c => selectProtein(A(c)), 'quick:');
    return;
  }
  const info = proteinInfo(i);
  y += textBlock(ctx, `${sym[i]} ${name[i]}`, x, y, W, 38, 46, VC.ink, 700, 2) + 4;
  y += textBlock(ctx, role[i], x, y, W, 25, 34, VC.muted, 400, 1) + 18;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Found in', x, y + 3);
  pCopies[i].forEach((c, k) => {
    const yy = y + k * 40;
    swatch(ctx, x + 190, yy + 6, 22, placeCss(NET.cPlace[c]));
    ctx.font = vfont(27); ctx.fillStyle = isThere(c) ? VC.ink : VC.faint;
    ctx.fillText(placeName(NET.cPlace[c]) + (isThere(c) ? '' : ' (not now)'), x + 224, yy);
  });
  y += pCopies[i].length * 40 + 10;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Partners', x, y + 3);
  ctx.font = vfont(27); ctx.fillStyle = VC.ink; ctx.fillText(String(pDeg[i]), x + 190, y);
  y += 44;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Reach', x, y + 3);
  const r = info.reach;
  y += textBlock(ctx, r.n ? `${r.avg.toFixed(2)} steps on average to ${fmt(r.n)} proteins, farthest ${sym[r.far]}` : 'No connections right now', x + 190, y, W - 190, 25, 34, VC.ink, 400, 2) + 16;
  vButton(ctx, P, 'apath', x, y, 330, 60, 'Find a path from here', () => {
    xrClearPath();
    XR.pf = i; XR.pt = -1; XR.pick = 'to';
    $('#pf').value = sym[i]; $('#pt').value = '';
    showTab('path');
  });
  vButton(ctx, P, 'aprox', x + 342, y, 330, 60, 'Tag its neighbours', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
  y += 80;
  for (const [pl, l] of info.groups) {
    if (y + 90 > bottom) break;
    swatch(ctx, x, y + 4, 18, placeCss(pl));
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(`${l.length} in the ${placeShort(pl)}`, x + 28, y);
    y += 34;
    const rr2 = chipFlow(ctx, P, l.map((o, k) => k), x, y, W, bottom, k => sym[l[k].p], k => selectProtein(l[k].p), 'nb:' + pl + ':',
      k => (l[k].across >= 0 ? placeCss(l[k].across) : null));
    y += rr2.h + 14;
  }
}
function drawPathPane(ctx, P, x, y, W, bottom) {
  const { sym } = NET;
  y += textBlock(ctx, 'Shortest paths', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Fewest steps between two proteins. A step is a binding, or a move from one place to another.', x, y, W, 24, 34, VC.muted) + 18;
  const bw = (W - 16) / 2;
  [['from', 'From', XR.pf], ['to', 'To', XR.pt]].forEach(([k, lab, i], j) => {
    const bx = x + j * (bw + 16), on = XR.pick === k;
    vButton(ctx, P, 'end:' + k, bx, y, bw, 98, '', () => { XR.pick = k; }, { on });
    ctx.font = vfont(21); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on ? lab + ' (pick in the cell)' : lab, bx + 16, y + 14);
    ctx.font = vfont(28, 700); ctx.fillStyle = i >= 0 ? VC.ink : VC.faint;
    ctx.fillText(fitText(ctx, i >= 0 ? `${sym[i]}  ${NET.name[i]}` : '—', bw - 32), bx + 16, y + 50);
  });
  y += 116;
  const btns = [['psearch', 'Search', () => { XR.kbd.open = true; XR.kbd.q = ''; }, 130],
    ...PATH_PRESETS.map(([s, t, n], k) => ['pre' + k, n, () => xrPathPreset(A(s), A(t)), Math.max(150, 16 * n.length + 30)]),
    ['prand', 'Random', () => xrPathPreset(Math.floor(Math.random() * NET.P), Math.floor(Math.random() * NET.P)), 140]];
  let bx = x, by = y;
  for (const [id, lab, fn, w] of btns) {
    if (bx + w > x + W) { bx = x; by += 68; }
    vButton(ctx, P, id, bx, by, w, 58, lab, fn, { px: 23 }); bx += w + 10;
  }
  y = by + 84;
  if (X.pathErr) { textBlock(ctx, X.pathErr, x, y, W, 26, 38, VC.muted); return; }
  if (!X.path) { textBlock(ctx, 'Point at two proteins in the cell, or try one of the examples.', x, y, W, 26, 38, VC.muted); return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  ctx.font = vfont(64, 700); ctx.fillStyle = VC.teal;
  ctx.fillText(`${L} ${L === 1 ? 'step' : 'steps'}`, x, y);
  y += 82;
  y += textBlock(ctx, `${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}${X.count > 1 ? `One of ${fmt(X.count)} equally short paths.` : 'The only path this short.'}`, x, y, W, 23, 33, VC.muted) + 14;
  const strip = s => s.replace(/<[^>]+>/g, '');
  for (let k = 0; k < L; k++) {
    if (y + 50 > bottom - (k < L - 1 ? 40 : 0)) {
      ctx.font = vfont(21); ctx.fillStyle = VC.muted;
      ctx.fillText(`and ${L - k} more ${L - k === 1 ? 'step' : 'steps'}`, x + 44, y + 10);
      break;
    }
    const st = steps[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    ctx.font = vfont(24, 700); ctx.fillStyle = st.move ? VC.amber : VC.teal; ctx.fillText(String(k + 1), x, y + 12);
    ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, strip(st.text), 380), x + 44, y + 12);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted;
    ctx.fillText(fitText(ctx, st.sub, W - 450), x + 440, y + 15);
    y += 52;
  }
}
function drawPlacesPane(ctx, P, x, y, W) {
  const s = placeCounts();
  y += textBlock(ctx, 'Places', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'The compartments of the model cell. Select one to isolate it.', x, y, W, 24, 34, VC.muted) + 12;
  PLACES.forEach((pl, k) => {
    const id = 'pl:' + k, on = X.iso === k, hov = P.hover === id;
    if (on || hov) { rr(ctx, x - 8, y, W + 16, 62, 8); ctx.fillStyle = on ? VC.on : VC.chip; ctx.fill(); }
    swatch(ctx, x + 2, y + 10, 22, placeCss(k));
    ctx.font = vfont(25); ctx.fillStyle = VC.ink; ctx.fillText(pl[1], x + 38, y + 6);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.textAlign = 'right';
    ctx.fillText(`${fmt(s[k].n)} proteins`, x + W, y + 9); ctx.textAlign = 'left';
    ctx.fillStyle = VC.faint;
    ctx.fillText(`${s[k].inside} interactions inside, ${s[k].across} across its boundary`, x + 38, y + 35);
    P.regions.push({ id, x, y, w: W, h: 62, fn: () => { const li = document.querySelector(`#pane-places [data-k="${k}"]`); if (li) li.click(); } });
    y += 64;
  });
}
function drawMovesPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Moves', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Proteins change place after a signal, and in disease. Start a move and watch the network rewire.', x, y, W, 24, 34, VC.muted) + 14;
  const open = MOVES.findIndex((m, k) => X.scen[k]);
  MOVES.forEach((m, k) => {
    const on = !!X.scen[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    y += 12;
    ctx.font = vfont(27, 700); ctx.fillStyle = VC.ink; ctx.fillText(m.name, x, y);
    if (m.disease) { const w = ctx.measureText(m.name).width; ctx.font = vfont(18, 700); ctx.fillStyle = VC.red; ctx.fillText('DISEASE', x + w + 14, y + 7); }
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(m.title, x, y + 36);
    vButton(ctx, P, 'mv:' + k, x + W - 150, y + 2, 150, 56, on ? 'Undo' : m.disease ? 'Show' : 'Start', () => {
      setMove(k, !X.scen[k]);
      if (X.scen[k]) { const cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies]; const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen); flyTo(la, lo, 2.3); }
    }, { on, px: 23 });
    y += 72;
    if (on && k === open) {
      y += textBlock(ctx, m.text, x, y, W, 22, 31, VC.muted, 400, 5) + 6;
      for (const d of moveDelta(m)) {
        const t = `${NET.sym[d.p]}${d.lost.length ? ' loses ' + d.lost.map(q => NET.sym[q]).join(', ') : ''}${d.gained.length ? (d.lost.length ? ', gains ' : ' gains ') + d.gained.map(q => NET.sym[q]).join(', ') : ''}`;
        y += textBlock(ctx, t, x, y, W, 22, 31, VC.ink, 400, 2) + 4;
      }
      y += 8;
    }
  });
  if (y + 60 < bottom) vButton(ctx, P, 'mvreset', x, y + 6, 330, 56, 'Back to a resting cell', () => MOVES.forEach((_, k) => setMove(k, false)), { px: 23 });
}
function drawProxPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Proximity labelling', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'An enzyme fused to a bait protein tags every protein nearby. Pick a bait in the cell or below.', x, y, W, 24, 34, VC.muted) + 14;
  const r = chipFlow(ctx, P, PROX_PRESETS, x, y, W, bottom, s => `${s} ${placeShort(NET.cPlace[CP(s)])}`, s => setBait(CP(s)), 'px:');
  y += r.h + 22;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Labelling radius', x, y);
  y += 36;
  const sw = W - 2 * 92, sx = x + 92, frac = (X.proxR - 0.03) / 0.13;
  const setR = v => { X.proxR = clamp(Math.round(v * 200) / 200, 0.03, 0.16); $('#pxr').value = X.proxR; renderProx(); };
  vButton(ctx, P, 'pr-', x, y, 76, 56, '−', () => setR(X.proxR - 0.01), { px: 28 });
  vButton(ctx, P, 'pr+', sx + sw + 16, y, 76, 56, '+', () => setR(X.proxR + 0.01), { px: 28 });
  rr(ctx, sx, y + 25, sw, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, sx, y + 25, sw * frac, 6, 3); ctx.fillStyle = VC.green; ctx.fill();
  ctx.beginPath(); ctx.arc(sx + sw * frac, y + 28, P.hover === 'pxslider' ? 17 : 14, 0, 7); ctx.fillStyle = VC.green; ctx.fill();
  P.regions.push({ id: 'pxslider', x: sx - 16, y, w: sw + 32, h: 56, drag: px => setR(0.03 + 0.13 * (px - sx) / sw) });
  y += 84;
  if (X.bait < 0) { textBlock(ctx, 'No bait yet.', x, y, W, 26, 38, VC.muted); return; }
  const t = proxTagged(), part = t.filter(o => o.partner).length, b = X.bait;
  ctx.font = vfont(68, 700); ctx.fillStyle = VC.green; ctx.fillText(String(t.length), x, y);
  y += 80;
  const how = !t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly (teal).' : 'All of them bind it directly (teal).') : part ? `${part} of them bind it directly (teal); the others are neighbours.` : 'None of them binds it directly: they are neighbours.';
  y += textBlock(ctx, `proteins tagged around ${NET.sym[NET.cProt[b]]} in the ${placeShort(NET.cPlace[b])}. ${how}`, x, y, W, 23, 33, VC.muted) + 12;
  chipFlow(ctx, P, t.map(o => o.c), x, y, W, bottom, c => NET.sym[NET.cProt[c]], c => selectProtein(NET.cProt[c], false, c), 'pt:',
    c => (NET.partners[NET.cProt[b]].has(NET.cProt[c]) ? VC.teal : placeCss(NET.cPlace[c])));
}
// on-panel keyboard for searching proteins
//#use KROWS
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, forPath = X.tab === 'path';
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(forPath ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} protein` : 'Search a protein by gene symbol or name', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  const shown = kb.q || 'Type with the keys below';
  ctx.fillText(shown, x + 20, y + 18);
  if (kb.q) { const w = ctx.measureText(kb.q).width; ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = /\s(to|-|>)\s/i.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, 'Press Find path for the shortest path between these two proteins.', x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, `No protein matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q) textBlock(ctx, 'Tip: type two symbols with TO between them, like EGF TO SRF, to find a path.', x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const id = 'sug:' + i, yy = y + k * 60;
    vButton(ctx, P, id, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(NET.sym[i], x + 16, yy + 14);
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, `${NET.name[i]}, ${NET.role[i]}`, W - 360), x + 136, yy + 15);
    ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, wherePlaces(i), 200), x + W - 16, yy + 15); ctx.textAlign = 'left';
  });
  const kw = 84, kh = 70, g = 9, ky0 = P.h - 34 - 4 * kh - 3 * g;
  KROWS.forEach((row, r) => {
    const rw = row.length * kw + (row.length - 1) * g, rx = x + (W - rw) / 2 - (r === 2 ? 50 : 0);
    [...row].forEach((ch, k) => vButton(ctx, P, 'key:' + ch, rx + k * (kw + g), ky0 + r * (kh + g), kw, kh, ch,
      () => { kb.q = (kb.q + ch).slice(0, 24); }, { px: 28 }));
    if (r === 2) vButton(ctx, P, 'key:back', rx + rw + g, ky0 + r * (kh + g), 2 * kw, kh, '⌫ Delete', () => { kb.q = kb.q.slice(0, -1); }, { px: 24 });
  });
  const by = ky0 + 3 * (kh + g);
  vButton(ctx, P, 'key:space', x + 40, by, 380, kh, 'Space', () => { if (kb.q && !kb.q.endsWith(' ')) kb.q += ' '; }, { px: 24 });
  vButton(ctx, P, 'key:clear', x + 432, by, 170, kh, 'Clear', () => { kb.q = ''; }, { px: 24 });
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? 'Find path' : sug.length ? 'Choose ' + NET.sym[sug[0]] : 'Close', () => {
    if (route) {
      kb.open = false; runQuery(kb.q.trim()); kb.q = '';
      if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; XR.pick = 'to'; }
    } else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}


// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t)
    : 'x' + X.color + X.cell + X.routes.toFixed(2);
}
//#use drawFoot
// explore mode's footer: colour, organelles, the links' brightness and zoom (the bar below the page's panel)
function drawFootX(ctx, P) {
  const seg = (y, label, name, opts) => {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(label, 28, y + 18);
    let x = 122;
    for (const [v, n, w] of opts) { vButton(ctx, P, name + ':' + v, x, y, w, 56, n, () => setView(name, v), { on: X[name] === v, px: 22 }); x += w + 8; }
    return x;
  };
  seg(22, 'Color', 'color', [['place', 'Place', 110], ['multi', 'Addresses', 150], ['deg', 'Partners', 124], ['plain', 'Plain', 100]]);
  let x = seg(96, 'Cell', 'cell', [['on', 'On', 80], ['faint', 'Faint', 100], ['off', 'Off', 80]]) + 22;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Lines', x, 114); x += 64;
  const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, 0, 1.6); $('#rta').value = X.routes; };
  vButton(ctx, P, 'rt-', x, 96, 56, 56, '−', () => setRoutes(X.routes - 0.15), { px: 28 });
  vButton(ctx, P, 'rt+', x + 62, 96, 56, 56, '+', () => setRoutes(X.routes + 0.15), { px: 28 }); x += 140;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Zoom', x, 114); x += 66;
  vButton(ctx, P, 'z-', x, 96, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', x + 62, 96, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
}
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// The story's recording, audio/narration.mp3 (a synthetic voice: Kokoro, tools/voice/; NARRATION_SYNC in e3_story.js
// matches it), played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
const narrationFile = () => pkgUrl('audio/narration.mp3');
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
// (the shared audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it
// do nothing, as in the design room)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
// a sound's place (sound effects): a protein's copy (its index, or 'SYM' or 'SYM@place') or an organelle ({ org: k }: its
// anchor) in the cell, or [x, y, z] in the cell's frame; none: the cell's middle. The story's own, as before the rebuild
// (the shared sfxPos knows only a set's anchors, and this story's cues name a protein or an organelle, never a set). The
// cell's frame is the model's own world (CM.GL.world, inside the cell set's group), its anchors the model's (CM.GL)
function sfxPos(set, at, out) {
  const c = typeof at === 'string' ? CP(at) : at, M = CM.GL;
  if (Number.isInteger(c) && c >= 0 && c < NET.NC) out.set(POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]);
  else if (at && at.org !== undefined && M.orgAnchor && M.orgAnchor[at.org]) out.fromArray(M.orgAnchor[at.org]);
  else if (Array.isArray(at)) out.fromArray(at);
  else out.set(0, 0, 0);
  out.applyMatrix4((M.world || GL.world).matrixWorld);
  return isFinite(out.x + out.y + out.z);
}
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from the story's camera and look: every organelle, protein and link shown, the story's highlights gone
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { cell_org: ORGS.length, cell_nodes: 1, cell_routes: 1, cell_ids: 1, cell_id_a: 1, cell_focus: 0, cell_path: 0, cell_selp: 0, cell_prox: 0,
      cell_ex_a: 0, cell_cue_a: 0, cell_path_a: 1, cell_x: 1, cell_a: 1 });
    // a move that was under way in the story finishes; the explore cell starts at rest otherwise
    MOVES.forEach((m, k) => { X.scen[k] = XS['cell_s' + k] > 0.5 ? 1 : 0; X.moveT[k] = -1; XS['cell_s' + k] = X.scen[k]; });
    syncScen();
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    setFocus(X.path, true);
    renderMoves();
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    setFocus(null);
    LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};   // (frame: nothing life size, low or on a floor)
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  setFocus(null);
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
    if (ev.key === '/' && APP.mode === 'explore') { $('#q').focus(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    // #spatial&explore&tab=<tab>&color=<place|multi|deg|plain>&cell=<on|faint|off>&iso=<place>&q=<a protein, or A to B>
    // &move=<key,key>&bait=<SYM or SYM@place>, &now (moves done at once), &nofly (no flight to a pick)
    APP.enterExplore();
    if (hp.get('color')) setView('color', hp.get('color'));
    if (hp.get('cell')) setView('cell', hp.get('cell'));
    if (hp.get('tab')) showTab(hp.get('tab'));
    if (hp.get('iso')) { X.iso = +hp.get('iso'); renderPlaces(); }
    if (hp.get('q')) { $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
    if (hp.get('move')) hp.get('move').split(',').forEach(m => { if (MV[m] !== undefined) { setMove(MV[m], true); if (hp.has('now')) { X.moveT[MV[m]] = -1e9; XS['cell_s' + MV[m]] = 1; syncScen(); } } });
    if (hp.get('bait')) setBait(CP(hp.get('bait')));
    if (hp.get('nofly')) { orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore tabs and controls (no one-shot effects)
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.P')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t); clearTimeout(setMove.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
