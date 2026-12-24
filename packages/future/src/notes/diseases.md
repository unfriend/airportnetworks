# The three diseases the city lights up

The lists are `DIS` in `src/models/city.mjs`; after a change to them run `node packages/future/src/models/city.mjs`, then
`node packages/future/src/test-data.mjs`. Every gene was held against a published source on 23 December 2026, and the result
against a second reader who tried to refute it. Most genes of the first two are the ones the authors name for a region of the
genome: *linked to* the disease, not proven to cause it.

## Sources

- Multiple sclerosis: International Multiple Sclerosis Genetics Consortium, Nature 2011, Nature Genetics 2013 and Science 2019; HLA alleles from Moutsianas et al., Nature Genetics 2015.
- Rheumatoid arthritis: Okada et al., Nature 2014, with Stahl et al. 2010 and Ishigaki et al. 2022 (Nature Genetics) and HLA fine-mapping by Raychaudhuri et al. 2012.
- Peroxisomal disorders: UniProtKB reviewed human protein entries, disease annotations (accessed December 2026).

## How they lie on the map

Separation as in Menche et al., Science (2015): the mean shortest way between the two groups of genes less the mean within them;
below 0 they overlap. In this map: MS and RA -0.19, MS and the peroxisomal disorders 1.25, RA and the peroxisomal disorders
1.28. Against genes drawn at random with as many partners (200 draws) the first is only 1.9 standard deviations below chance,
the other two more than 13 above it: *overlap* is right for this map, but it is the weaker of the two statements.

## Struck out

- **PTPRC** (multiple sclerosis): Rests on a 2000 candidate-gene finding (PMID 11101853). A U.S. study (PMID 11528386) and a German study (PMID 12028593) found no association, and the GWAS Catalog has no MS hit at this gene. Stays in the RA list.
- **CD5** (multiple sclerosis): Shares the CD6 locus. The consortium's main tables name CD6 and CD5 appears only as a neighbouring label. Stays in the RA list, where Okada 2014 names it.
- **KIF5A** (multiple sclerosis): No consortium table or GWAS Catalog association names it; it only labels a multi-gene locus.
- **RELA** (multiple sclerosis): No genetic association found.
- **MBP** (multiple sclerosis): Autoantigen, with no genetic association found.
- **MOG** (multiple sclerosis): Autoantigen, with no genetic association found.
- **CTLA4** (multiple sclerosis): Only a suggestive (1e-7) variant shared with CD28; the genome-wide hit is attributed to CD28.
- **TNF** (rheumatoid arthritis): Not a named RA risk gene, and Open Targets shows no genetic association. GWAS Catalog hits at LTA/TNF seen here are cross-trait analyses in the HLA region. Its real tie is as the target of anti-TNF drugs.
- **ICAM1** (rheumatoid arthritis): Only a meta-analysis of 4 small candidate-gene studies (p 0.007); no GWAS association and no Open Targets genetic evidence.
- **CD58** (rheumatoid arthritis): Only the shared label 'CD2,CD58' in Stahl 2010 (p 1e-5 in its table); Okada 2014 names CD2 and there is no genetic evidence for CD58 itself.
- **KIF5A** (rheumatoid arthritis): Only the shared label 'KIF5A,PIP4K2C' (Stahl p 2e-4; best GWAS Catalog 9e-8, not genome-wide). Okada 2014 names the 12q13 locus CDK4.
- **PEX11A** (peroxisomal disorders): UniProt lists no human disease.
- **PEX11G** (peroxisomal disorders): UniProt lists no human disease.
- **ABCD2** (peroxisomal disorders): UniProt lists no human disease.

## Kept, but weaker

- MS: NFKB1. The consortium's 2013 table names MANBA at this region; a functional study (PMID 26062845) ties the variant to NFKB1.
- MS: IL7 is kept because a later study maps a genome-wide hit to it (GWAS Catalog, 2e-18).
- RA: IL2, IL21, IL2RB and TRAF6 are on the Okada 2014 locus list, but their best GWAS Catalog p-values are above the genome-wide threshold (4e-6 to 1e-7).
- RA: IL6ST (Okada names ANKRD55), FCGR3A (nearest gene), CD247 (meta-analysis in antibody-positive RA only) and HLA-DQA1 (independence from HLA-DRB1 is disputed; the Han Chinese study's erratum was not opened).
- Peroxisomal: ABCD3, where UniProt says the defect 'may be' caused by it. CAT (acatalasemia) and AGXT (hyperoxaluria type 1) are single-enzyme conditions, not biogenesis disorders.

## Which source names which gene

### Multiple sclerosis

- HLA-DRB1: Sawcer 2011 main text and supplement: DRB1*15:01 is the main risk allele (causal allele)
- HLA-A: Sawcer 2011 main text: HLA-A*02:01 drives the class I protective effect
- HLA-B: Moutsianas 2015: protective alleles HLA-B*44:02, B*38:01 and B*55:01
- IL7R: Beecham 2013 Table 2 (locus gene); Sawcer Table S1
- IL2RA: Beecham 2013 Table 2 and fine-mapping Table 3
- TNFRSF1A: Beecham 2013 Table 2 and Table 3
- CD58: Beecham 2013 Table 2 and Table 3
- IRF8: Beecham 2013 Table 2 (locus gene)
- CD6: Beecham 2013 Table 2 and Table 3
- TYK2: Beecham 2013 Table 2 (exonic variant)
- STAT3: Beecham 2013 Table 2 (locus gene)
- CD40: Beecham 2013 Table 2 (locus gene)
- EVI5: Beecham 2013 Table 2 (locus gene)
- RGS1: Beecham 2013 Table 2 (locus gene)
- IL12A: Beecham 2013 Table 2 and Table 3
- CXCR5: Beecham 2013 Table 1 and Table 2 (locus gene)
- CD86: Beecham 2013 Table 2 (locus gene)
- TAGAP: Beecham 2013 Table 2 (locus gene)
- BACH2: Beecham 2013 Table 2 (locus gene)
- VCAM1: Beecham 2013 Table 2 (locus gene)
- SP140: Beecham 2013 Table 2 (locus gene)
- IL22RA2: Beecham 2013 Table 2 (locus gene)
- ZFP36L1: Beecham 2013 Table 2 (locus gene)
- MAPK1: Beecham 2013 Table 2 (locus gene)
- TNFSF14: Beecham 2013 Table 2 and Table 3
- STAT4: Beecham 2013 Table 1 and Table 3 (locus gene)
- TNFAIP3: Beecham 2013 Table 2 and Table 3
- EOMES: Beecham 2013 Table 2 (locus gene)
- CLEC16A: Beecham 2013 Table 2 (locus gene)
- PLEK: Beecham 2013 Table 2 (locus gene)
- MMEL1: Beecham 2013 Table 2 (locus gene)
- CBLB: Sawcer 2011 Table S1 (putative gene of interest); Patsopoulos 2019 via GWAS Catalog
- PTGER4: Sawcer 2011 Table S1 (putative gene of interest)
- IL7: Sawcer 2011 Table S1 (putative gene of interest); the association there is modest (6.1e-7)
- CYP27B1: Sawcer 2011 Table S1 (putative gene of interest); GWAS Catalog author-reported
- IL12B: Sawcer 2011 Table S2, upper tier (locus gene)
- MERTK: Sawcer 2011 Table S2, upper tier; Patsopoulos 2019 via GWAS Catalog
- MYC: Sawcer 2011 Table S2, upper tier (locus gene, intergenic variant)
- CLECL1: Sawcer 2011 Table S2, upper tier (locus gene)
- BATF: Sawcer 2011 Table S2, upper tier; Patsopoulos 2019 via GWAS Catalog
- MALT1: Sawcer 2011 Table S2, upper tier; Patsopoulos 2019 via GWAS Catalog
- NFKB1: Sawcer 2011 Table S2, lower tier only (1.4e-7, below genome-wide significance). Weaker: Beecham names MANBA at this region
- CD226: Patsopoulos 2019 via GWAS Catalog: author-reported gene, rs2469434 (3e-8)
- CD28: Patsopoulos 2019 via GWAS Catalog: author-reported gene, rs12614091 (6e-12)
- SOCS1: Patsopoulos 2019 via GWAS Catalog: author-reported gene, chr16:11353879 (5e-16)

### Rheumatoid arthritis

- HLA-DRB1: Okada S1, locus gene; Stahl Table 2; Raychaudhuri 2012 (causal amino acids); UniProt literature via Open Targets
- PTPN22: Okada S1, locus gene; Stahl Table 2
- STAT4: Okada S1, locus gene; Stahl Table 2
- TRAF1: Okada S1, locus gene TRAF1-C5; Stahl Table 2
- TNFAIP3: Okada S1, locus gene; Stahl Table 2
- IL2RA: Okada S1, locus gene; Stahl Tables 2 and 3
- CTLA4: Okada S1, locus gene; Stahl Table 2
- PADI4: Okada S1, locus gene
- CCR6: Okada S1, locus gene; Stahl Table 3
- IRF5: Okada S1, locus gene; Stahl Table 3
- CD40: Okada S1, locus gene; Stahl Table 2
- AFF3: Okada S1, locus gene; Stahl Tables 2 and 3
- REL: Okada S1, locus gene; Stahl Table 2
- TYK2: Okada S1, locus gene; S5 score 6
- IL2RB: Okada S1, locus gene; Stahl Table 2
- CD28: Okada S1, locus gene; Stahl Table 2
- CD2: Okada S1, locus gene; Stahl Table 2 'CD2,CD58'
- TRAF6: Okada S1, locus gene TRAF6-RAG1/2; Stahl Table 2
- PRKCQ: Okada S1, locus gene; Stahl Table 2
- IL6R: Okada S1, locus gene; Stahl Table 4; approved drug target (Open Targets)
- IL6ST: Stahl Table 3, candidate gene 'ANKRD55, IL6ST' (Okada names ANKRD55)
- FCGR2A: Okada S1, locus gene; Stahl Table 2
- FCGR3A: Ishigaki ST-4, gene annotation of a lead variant; Lee 2015 F158V meta-analysis
- BLK: Okada S1, locus gene; Stahl Table 2
- CCL21: Okada S1, locus gene CCL19-CCL21; Stahl Tables 2 and 3
- IL2: Okada S1, locus gene IL2-IL21; Stahl Table 2
- IL21: Okada S1, locus gene IL2-IL21; Stahl Table 2
- PTPRC: Okada S1, locus gene; Stahl Table 2
- SPRED2: Okada S1, locus gene; Stahl Table 3
- RBPJ: Stahl Table 3, candidate gene; Open Targets genetic evidence (Okada credible set, locus-to-gene 0.73)
- SH2B3: Okada S1, locus gene SH2B3-PTPN11; Stahl Table 4
- RUNX1: Okada S1, locus gene RUNX1-LOC100506403
- IRAK1: Okada S1, locus gene (Xq28)
- GATA3: Okada S1, locus gene
- CD5: Okada S1, locus gene
- CD83: Okada S1, locus gene
- CD247: Stahl Table 4 (suggestive only); Teruel 2013 meta-analysis (P = 2.1e-10, ACPA-positive RA)
- IRF8: Okada S1, locus gene
- IKZF3: Okada S1, locus gene IKZF3-CSF3; Stahl Table 4
- CSF2: Okada S1, locus gene IL3-CSF2
- IRF4: Okada S1 and main Table 1, locus gene
- ETS1: Okada S1 and main Table 1, locus gene
- NFKBIE: Okada S1, locus gene
- TNFSF4: Ishigaki ST-7, gene of a conditional (secondary) signal, rs1234313; Open Targets genetic evidence (Ishigaki credible set, locus-to-gene 0.92). Okada names the lead locus LOC100506023
- HLA-DQA1: Guo 2019 MHC sequencing (ACPA-positive RA, Han Chinese); GWAS Catalog mapped gene. Caveat: Raychaudhuri 2012 explains the European HLA signal with DRB1, B and DPB1
- HLA-DPB1: Raychaudhuri 2012, independent effect at DP-beta-1 position 9
- IL20RB: Okada S1 and main Table 1, locus gene (Europeans only, low-frequency variant)

### Peroxisomal disorders

- PEX1: UniProt O43933, causal gene: Peroxisome biogenesis disorder 1A/1B (MIM 214100, 601539); Heimler syndrome 1
- PEX2: UniProt P28328, causal gene: PBD 5A/5B (MIM 614866, 614867)
- PEX3: UniProt P56589, causal gene: PBD 10A/10B (MIM 614882, 617370)
- PEX5: UniProt P50542, causal gene: PBD 2A/2B; rhizomelic chondrodysplasia punctata 5
- PEX6: UniProt Q13608, causal gene: PBD 4A/4B; Heimler syndrome 2
- PEX7: UniProt O00628, causal gene: rhizomelic chondrodysplasia punctata 1 (MIM 215100); PBD 9B
- PEX10: UniProt O60683, causal gene: PBD 6A/6B
- PEX11B: UniProt O96011, causal gene: PBD 14B (MIM 614920, PMID 22581968)
- PEX12: UniProt O00623, causal gene: PBD 3A/3B
- PEX13: UniProt Q92968, causal gene: PBD 11A/11B
- PEX14: UniProt O75381, causal gene: PBD 13A (MIM 614887)
- PEX16: UniProt Q9Y5Y5, causal gene: PBD 8A/8B
- PEX19: UniProt P40855, causal gene: PBD 12A (MIM 614886)
- PEX26: UniProt Q7Z412, causal gene: PBD 7A/7B
- ABCD1: UniProt P33897, causal gene: adrenoleukodystrophy (MIM 300100)
- ABCD3: UniProt P28288: congenital bile acid synthesis defect 5 (MIM 616278, PMID 25168382), worded 'may be caused', so weaker. Its other entry, oculopharyngodistal myopathy 5 (repeat expansion), is not evidence for a peroxisomal disorder.
- ACOX1: UniProt Q15067: pseudoneonatal adrenoleukodystrophy (MIM 264470); Mitchell syndrome
- HSD17B4: UniProt P51659, causal gene: D-bifunctional protein deficiency (MIM 261515); Perrault syndrome 1
- AGPS: UniProt O00116, causal gene: rhizomelic chondrodysplasia punctata 3
- GNPAT: UniProt O15228, causal gene: rhizomelic chondrodysplasia punctata 2
- PHYH: UniProt O14832, causal gene: Refsum disease (MIM 266500)
- AGXT: UniProt P21549, causal gene: primary hyperoxaluria type 1 (MIM 259900)
- AMACR: UniProt Q9UHK6, causal gene: alpha-methylacyl-CoA racemase deficiency; congenital bile acid synthesis defect 4
- CAT: UniProt P04040, causal gene: acatalasemia (MIM 614097)
- SCP2: UniProt P22307, causal gene: leukoencephalopathy with dystonia and motor neuropathy (MIM 613724, PMID 16685654)
- FAR1: UniProt Q8WVX9, causal gene: peroxisomal fatty acyl-CoA reductase 1 disorder (MIM 616154); cataracts, spastic paraparesis and speech delay
- ACBD5: UniProt Q5T8D3, causal gene: retinal dystrophy with leukodystrophy (MIM 618863)
