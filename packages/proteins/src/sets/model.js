// The protein story's model: its curated network (PPI: 254 proteins, where each sits in the cell, their 375 interactions,
// the breast cancer genes; HOP_DIST and STATS worked out beforehand with NetworkX), the network made of it (NET), the
// graph maths (bfs, bestPath, connectivity), the curves and tubes, the shaders and the cell's scene (buildScene: the
// membrane, the nucleus, the proteins as dots and pillars, the interactions as lines), the highlights (setHighlight) and
// what the story and explore mode mark on the proteins (setClosedAttributes, setPathAttribute, setFocusSet).
// It is not a set by itself: src/build.mjs pastes it, unchanged, from the line '// Curated, illustrative' to the end,
// inside a function of its own (PROTEINS_CELL, so its names, GL and buildScene among them, never meet the engine's);
// sets/cell.js turns it into the story's one set (SETS.cell). Until the story was rebuilt on the shared engine (December
// 2026) this was the top of the hand-written main.js; it is kept byte for byte as it was, but for the narration's timing
// and the chapters (now in engine/e3_story.js) and the camera and resize (engine/e3_story.js, e2_scene.js).

// Curated, illustrative human protein interaction network (see credits in the story)
const PPI = {"nodes":[["PSMA1","Proteasome alpha 1","proteasome core","C",1,0.8038,0.1051,-0.131,5,0.01785],["PSMA2","Proteasome alpha 2","proteasome core","C",1,0.7336,0.0833,0.0025,5,0.0512],["PSMA3","Proteasome alpha 3","proteasome core","C",1,0.8169,-0.0661,-0.0454,5,0.17487],["PSMA4","Proteasome alpha 4","proteasome core","C",1,0.5521,-0.1663,-0.0931,5,0.03667],["PSMA5","Proteasome alpha 5","proteasome core","C",1,0.6338,-0.2066,-0.2282,5,0.01221],["PSMA6","Proteasome alpha 6","proteasome core","C",1,0.7196,-0.0622,-0.2982,5,0.00376],["PSMA7","Proteasome alpha 7","proteasome core","C",1,0.5963,0.0804,-0.246,5,0.00221],["PSMB1","Proteasome beta 1","proteasome core","C",1,0.589,0.1778,-0.1884,5,0.00583],["PSMB2","Proteasome beta 2","proteasome core","C",1,0.6717,0.1707,-0.0908,5,0.00887],["PSMB3","Proteasome beta 3","proteasome core","C",1,0.7902,0.0309,-0.1498,5,0.01577],["PSMB4","Proteasome beta 4","proteasome core","C",1,0.6502,-0.1129,-0.2177,5,0.00813],["PSMB5","Proteasome beta 5","proteasome core","C",1,0.5648,-0.1276,-0.3166,5,0.00474],["PSMB6","Proteasome beta 6","proteasome core","C",1,0.7213,-0.0061,-0.4528,5,0.00038],["PSMB7","Proteasome beta 7","proteasome core","C",1,0.6221,0.1407,-0.3433,5,0.00029],["PSMC1","Proteasome ATPase 1","proteasome lid motor","C",1,0.6217,-0.0833,0.0173,5,0.00074],["PSMC2","Proteasome ATPase 2","proteasome lid motor","C",1,0.5094,-0.0312,0.0553,5,0.01152],["PSMC3","Proteasome ATPase 3","proteasome lid motor","C",1,0.7816,-0.2106,0.0122,5,0.02241],["PSMC4","Proteasome ATPase 4","proteasome lid motor","C",1,0.6982,-0.3032,0.0277,5,0.01274],["PSMC5","Proteasome ATPase 5","proteasome lid motor","C",1,0.6184,-0.2379,-0.0656,5,0.00052],["PSMC6","Proteasome ATPase 6","proteasome lid motor","C",1,0.756,-0.1083,-0.0943,5,0.00562],["PSMD1","Proteasome non-ATPase 1","proteasome regulator","C",1,0.6827,-0.2937,0.1672,5,0.00012],["PSMD2","Proteasome non-ATPase 2","proteasome regulator","C",1,0.511,-0.1156,0.1124,5,0.00029],["POLR2A","RNA polymerase II A","makes messenger RNA","N",1,-0.0713,-0.1355,0.0096,9,0.10719],["POLR2B","RNA polymerase II B","makes messenger RNA","N",1,-0.101,-0.23,-0.0472,9,0.01967],["POLR2C","RNA polymerase II C","RNA polymerase subunit","N",1,-0.1043,-0.2668,-0.0237,9,0.00397],["POLR2D","RNA polymerase II D","RNA polymerase subunit","N",1,-0.0953,-0.151,0.0405,9,0.0],["POLR2E","RNA polymerase II E","RNA polymerase subunit","N",1,-0.0415,-0.1102,0.0173,9,0.0],["POLR2F","RNA polymerase II F","RNA polymerase subunit","N",1,-0.0742,-0.1922,0.0475,9,0.0],["POLR2G","RNA polymerase II G","RNA polymerase subunit","N",1,-0.1042,-0.1474,0.0306,9,0.0],["POLR2H","RNA polymerase II H","RNA polymerase subunit","N",1,-0.052,-0.1125,0.026,9,2e-05],["POLR2I","RNA polymerase II I","RNA polymerase subunit","N",1,-0.0799,-0.2263,-0.0832,9,0.0],["POLR2J","RNA polymerase II J","RNA polymerase subunit","N",1,-0.0654,-0.2189,-0.0438,9,0.0],["POLR2K","RNA polymerase II K","RNA polymerase subunit","N",1,-0.0619,-0.1734,0.0021,9,0.0],["POLR2L","RNA polymerase II L","RNA polymerase subunit","N",1,-0.0983,-0.1917,-0.0759,9,0.0],["TBP","TATA-binding protein","marks where genes start","N",1,-0.1919,-0.2246,0.0087,9,0.00791],["GTF2B","Transcription factor IIB","positions RNA polymerase","N",1,-0.1835,-0.2553,-0.0005,9,0.0],["TAF1","TFIID subunit 1","promoter recognition","N",0,-0.0803,-0.0688,0.0016,9,0.0],["MED1","Mediator subunit 1","relays signals to RNA polymerase","N",0,0.1237,0.1471,-0.1878,2,0.13411],["MED12","Mediator subunit 12","mediator kinase module","N",0,0.1064,0.1251,-0.1203,2,0.01575],["CDK8","Cyclin-dependent kinase 8","mediator kinase","N",0,0.1669,0.1873,-0.1555,2,0.0],["CCNC","Cyclin C","partner of CDK8","N",0,0.0679,0.0824,-0.0662,2,0.0],["EP300","p300 acetyltransferase","switches genes on","N",0,0.0737,0.0946,-0.149,2,0.28195],["CREBBP","CREB-binding protein","switches genes on","N",0,0.0359,0.0488,-0.081,2,0.05695],["MYC","MYC proto-oncogene","drives cell growth","N",0,0.0184,0.0963,0.0515,0,0.02113],["MAX","MYC-associated factor X","partner of MYC","N",0,0.0228,0.1379,0.0823,0,0.0],["ELK1","ELK1 transcription factor","responds to growth signals","N",0,0.0609,0.0789,0.0923,3,1e-05],["NCOA3","Nuclear receptor coactivator 3","helps the oestrogen receptor","N",0,0.0385,0.0447,-0.083,2,0.0],["ESR1","Oestrogen receptor alpha","hormone-driven gene switch","N",0,0.0565,0.0607,-0.1007,2,0.0626],["SIRT1","Sirtuin 1","stress-response deacetylase","N",0,0.104,0.1548,-0.1835,2,0.0],["HIPK2","HIPK2 kinase","activates p53","N",0,0.1351,0.1688,-0.1936,2,0.0],["CTCF","CTCF insulator protein","organises the genome","N",0,-0.1302,0.1006,0.0834,1,0.0],["MCM2","MCM helicase 2","unwinds DNA for copying","N",1,-0.1158,-0.0627,0.1733,6,0.02519],["MCM3","MCM helicase 3","unwinds DNA for copying","N",1,-0.101,-0.1048,0.1948,6,0.02509],["MCM4","MCM helicase 4","unwinds DNA for copying","N",1,-0.0801,-0.0579,0.1754,6,0.00249],["MCM5","MCM helicase 5","unwinds DNA for copying","N",1,-0.1548,-0.1187,0.2568,6,0.00348],["MCM6","MCM helicase 6","unwinds DNA for copying","N",1,-0.0682,-0.0333,0.1216,6,0.01017],["MCM7","MCM helicase 7","unwinds DNA for copying","N",1,-0.0787,-0.0778,0.1802,6,0.03537],["CDC45","CDC45","replication helicase partner","N",1,-0.055,-0.0422,0.081,6,0.01022],["GINS1","GINS subunit 1","replication helicase partner","N",1,-0.0777,-0.0905,0.1316,6,0.01418],["GINS2","GINS subunit 2","replication helicase partner","N",1,-0.081,-0.1009,0.1286,6,0.0],["GINS3","GINS subunit 3","replication helicase partner","N",1,-0.0715,-0.0818,0.1037,6,0.0],["GINS4","GINS subunit 4","replication helicase partner","N",1,-0.0546,-0.0554,0.081,6,0.00604],["PCNA","PCNA sliding clamp","holds the DNA copier on","N",1,0.0738,0.1799,0.0371,0,0.12744],["POLD1","DNA polymerase delta","copies DNA","N",1,0.1216,0.277,0.0719,0,0.0],["RFC1","Replication factor C","loads the PCNA clamp","N",1,0.0866,0.1894,0.0306,0,0.0],["ORC1","Origin recognition 1","marks where copying starts","N",0,-0.2164,-0.0372,0.2142,6,0.03893],["ORC2","Origin recognition 2","marks where copying starts","N",0,-0.1024,-0.0149,0.0823,6,0.01562],["ORC3","Origin recognition 3","marks where copying starts","N",0,-0.1164,-0.0123,0.0786,6,0.00794],["ORC4","Origin recognition 4","marks where copying starts","N",0,-0.1587,-0.0118,0.1376,6,0.00781],["ORC5","Origin recognition 5","marks where copying starts","N",0,-0.1736,-0.0082,0.129,6,6e-05],["ORC6","Origin recognition 6","marks where copying starts","N",0,-0.1025,-0.0113,0.0589,6,0.0],["CDC6","CDC6","licenses replication origins","N",0,-0.1138,-0.0341,0.1458,6,0.07292],["CDT1","CDT1","licenses replication origins","N",0,-0.1155,-0.0331,0.1835,6,0.03884],["GMNN","Geminin","prevents re-copying DNA","N",0,-0.1031,-0.0161,0.1794,6,0.0],["FEN1","Flap endonuclease 1","trims DNA flaps","N",0,0.0965,0.2424,0.0383,0,0.0],["LIG1","DNA ligase 1","seals DNA","N",0,0.1035,0.216,0.046,0,0.0],["SMC1A","Cohesin SMC1A","holds sister DNA together","N",1,-0.1989,0.2136,0.0745,1,0.06066],["SMC3","Cohesin SMC3","holds sister DNA together","N",1,-0.1419,0.1375,0.0697,1,0.0],["RAD21","Cohesin RAD21","holds sister DNA together","N",1,-0.1667,0.1424,0.0938,1,0.03686],["STAG1","Cohesin SA1","cohesin subunit","N",0,-0.1209,0.112,0.0892,1,0.0],["STAG2","Cohesin SA2","cohesin subunit","N",0,-0.1832,0.1176,0.104,1,0.00801],["PDS5A","PDS5A","cohesin regulator","N",0,-0.1741,0.1254,0.114,1,0.00791],["WAPL","WAPL","releases cohesin","N",0,-0.2111,0.1328,0.1537,1,0.0],["NIPBL","NIPBL","loads cohesin","N",0,-0.1193,0.1629,0.0307,1,0.00791],["MAU2","MAU2","loads cohesin","N",0,-0.152,0.2467,0.0205,1,0.0],["TP53","p53 tumour suppressor","guardian of the genome","N",0,0.1347,0.1554,-0.2211,2,0.36419],["MDM2","MDM2 ubiquitin ligase","keeps p53 in check","N",0,0.0796,0.0758,-0.1202,2,0.17412],["MDM4","MDM4","keeps p53 in check","N",0,0.1482,0.1422,-0.1996,2,0.0],["USP7","USP7 deubiquitinase","stabilises MDM2 and p53","N",0,0.0911,0.0944,-0.1295,2,0.0],["TP53BP1","p53-binding protein 1","guides DNA break repair","N",0,-0.1223,0.2213,0.1134,1,0.00795],["TP53BP2","p53-binding protein 2","helps p53 trigger cell death","N",0,0.0801,0.1199,-0.1535,2,0.0],["BRCA1","BRCA1","repairs broken DNA","N",0,-0.2003,0.2129,0.0288,1,0.10842],["BARD1","BARD1","partner of BRCA1","N",0,-0.0785,0.0832,-0.0002,1,0.0],["BRCA2","BRCA2","loads RAD51 onto DNA","N",0,-0.2346,0.1624,-0.005,1,0.00509],["PALB2","PALB2","links BRCA1 and BRCA2","N",0,-0.2346,0.1974,0.0097,1,0.00547],["RAD51","RAD51 recombinase","repairs DNA by copying","N",0,-0.1372,0.1194,0.0002,1,0.00547],["RBBP8","CtIP","trims broken DNA ends","N",0,-0.1182,0.1665,0.0202,1,0.00601],["BRIP1","BRIP1 helicase","partner of BRCA1","N",0,-0.1174,0.1376,0.0009,1,0.0],["ATM","ATM kinase","senses DNA breaks","N",0,-0.1956,0.2508,0.0733,1,0.07528],["CHEK2","CHK2 kinase","relays DNA damage alarms","N",0,-0.1628,0.1531,0.0404,1,0.01934],["MRE11","MRE11 nuclease","grabs DNA breaks","N",0,-0.1333,0.238,0.0446,1,0.00097],["RAD50","RAD50","grabs DNA breaks","N",0,-0.1109,0.2326,0.0526,1,0.0],["NBN","Nibrin","grabs DNA breaks","N",0,-0.0969,0.1725,0.0517,1,0.01867],["H2AX","Histone H2AX","flags DNA breaks","N",0,-0.1274,0.2086,0.086,1,0.01452],["MDC1","MDC1","gathers repair proteins","N",0,-0.1311,0.2696,0.1169,1,0.01582],["RNF8","RNF8 ubiquitin ligase","marks DNA breaks","N",0,-0.0465,0.1169,0.0641,1,0.00791],["RNF168","RNF168 ubiquitin ligase","marks DNA breaks","N",0,-0.0821,0.2403,0.1522,1,0.0],["PARP1","PARP1","spots single-strand DNA breaks","N",0,0.0523,0.2138,0.0272,0,0.04979],["XRCC1","XRCC1","scaffold for DNA repair","N",0,0.0334,0.1089,0.0173,0,0.05065],["LIG3","DNA ligase 3","seals repaired DNA","N",0,0.0814,0.294,0.0302,0,0.0],["POLB","DNA polymerase beta","fills DNA gaps","N",0,0.048,0.1962,0.033,0,0.0],["MLH1","MLH1","fixes copying mistakes","N",0,0.0795,0.248,-0.0195,0,0.00791],["PMS2","PMS2","fixes copying mistakes","N",0,0.0374,0.1262,-0.0165,0,0.0],["MSH2","MSH2","spots copying mistakes","N",0,0.0452,0.1285,-0.0007,0,0.01575],["MSH6","MSH6","spots copying mistakes","N",0,0.0867,0.2261,0.0201,0,0.02353],["FANCD2","FANCD2","repairs DNA cross-links","N",0,-0.1576,0.0811,-0.0033,1,0.00973],["FANCI","FANCI","repairs DNA cross-links","N",0,-0.1891,0.0853,-0.0178,1,0.0],["ATR","ATR kinase","senses stalled DNA copying","N",1,-0.2939,0.1266,0.0247,1,0.05812],["CHEK1","CHK1 kinase","pauses the cell cycle","N",1,-0.0977,0.0475,0.0217,1,0.15237],["ATRIP","ATRIP","partner of ATR","N",0,-0.248,0.0841,0.0134,1,0.0404],["CDK1","CDK1 kinase","starts cell division","N",1,0.1332,0.1953,0.0512,0,0.10174],["PLK1","Polo-like kinase 1","drives mitosis","N",1,-0.202,0.0945,0.106,1,0.0172],["CDC20","CDC20","triggers chromosome separation","N",1,0.2145,0.2207,0.0192,0,0.06964],["ANAPC1","APC/C subunit 1","cell-cycle ubiquitin ligase","N",1,0.2368,0.2236,-0.0056,0,6e-05],["ANAPC2","APC/C subunit 2","cell-cycle ubiquitin ligase","N",1,0.2019,0.1832,0.0116,0,0.01568],["ANAPC4","APC/C subunit 4","cell-cycle ubiquitin ligase","N",1,0.2358,0.2368,-0.0171,0,6e-05],["ANAPC11","APC/C subunit 11","cell-cycle ubiquitin ligase","N",1,0.1653,0.1337,0.0115,0,0.0],["CDC27","APC/C subunit CDC27","cell-cycle ubiquitin ligase","N",1,0.2387,0.2391,-0.0014,0,0.01568],["WEE1","WEE1 kinase","brakes cell division","N",1,0.0639,0.0854,0.0277,0,0.0],["AURKA","Aurora kinase A","builds the spindle","N",1,-0.1477,0.0581,0.0908,1,0.0],["CCNA2","Cyclin A2","partner of CDK1 and CDK2","N",1,0.051,0.0998,0.0288,0,0.08676],["CDK2","CDK2 kinase","starts DNA copying","N",0,0.1125,0.2866,0.1028,0,0.05507],["CDK4","CDK4 kinase","moves cells past G1","N",0,0.0825,0.0588,-0.1238,2,0.05713],["CDK6","CDK6 kinase","moves cells past G1","N",0,0.1248,0.0726,-0.1666,2,4e-05],["CCNB1","Cyclin B1","partner of CDK1","N",0,0.1601,0.1931,0.0355,0,0.07623],["CCNE1","Cyclin E1","partner of CDK2","N",0,0.0673,0.2114,0.0823,0,0.01806],["CCND1","Cyclin D1","partner of CDK4 and CDK6","N",0,0.0668,0.0512,-0.0987,2,0.01002],["CDKN1A","p21","brakes the cell cycle","N",0,0.1033,0.2786,0.0863,0,0.11624],["CDKN1B","p27","brakes the cell cycle","N",0,0.0274,0.092,0.0366,0,0.00782],["CDKN2A","p16 / ARF","brakes the cell cycle","N",0,0.1644,0.1138,-0.222,2,0.00373],["RB1","Retinoblastoma protein","gatekeeper of cell division","N",0,0.1269,0.1005,-0.1708,2,0.01982],["E2F1","E2F1","switches on S-phase genes","N",0,0.1429,0.0845,-0.1541,2,0.00791],["TFDP1","DP1","partner of E2F1","N",0,0.0787,0.0378,-0.0743,2,0.0],["CDC25A","CDC25A phosphatase","activates CDKs","N",0,-0.1251,0.0839,0.0285,1,0.0242],["CDC25C","CDC25C phosphatase","activates CDK1","N",0,-0.1736,0.0763,0.0636,1,0.09284],["FZR1","CDH1 (FZR1)","APC/C activator","N",0,0.2532,0.2262,-0.0074,0,0.0],["MAD2L1","MAD2","spindle checkpoint","N",0,0.2391,0.2275,0.0039,0,0.00791],["MAD1L1","MAD1","spindle checkpoint","N",0,0.2289,0.2052,-0.0143,0,0.0],["BUB1B","BUBR1","spindle checkpoint","N",0,0.0707,0.0769,0.0083,0,0.0],["CUL1","Cullin 1","ubiquitin ligase scaffold","C",1,0.0375,0.6472,0.2531,0,0.00791],["SKP1","SKP1","ubiquitin ligase adaptor","C",1,0.1073,0.7637,0.311,0,0.027],["RBX1","RBX1","ubiquitin ligase core","C",1,0.0011,0.5852,0.2233,0,0.0],["FBXW7","FBXW7","tags MYC and cyclin E for destruction","C",0,0.1695,0.7654,0.3446,0,0.02112],["SKP2","SKP2","tags p27 for destruction","C",0,0.1192,0.5632,0.2279,0,0.00487],["BTRC","beta-TrCP","tags beta-catenin and IkB","C",0,0.0503,0.5351,0.2072,0,0.02813],["HSP90AA1","HSP90 chaperone","folds signalling proteins","C",0,0.3234,0.2891,-0.5403,2,0.16973],["CDC37","CDC37","HSP90 partner for kinases","C",0,0.3653,0.2575,-0.612,2,0.0],["EGFR","EGF receptor","growth-factor receptor","M",0,0.0565,0.0606,0.9815,3,0.0245],["ERBB2","HER2","growth-factor receptor","M",0,0.153,0.0711,0.9705,3,0.04314],["ERBB3","HER3","growth-factor receptor","M",0,0.2347,0.0941,0.952,3,0.00642],["INSR","Insulin receptor","senses insulin","M",0,0.0946,0.3706,0.9077,3,0.00791],["IGF1R","IGF-1 receptor","senses growth factor IGF-1","M",0,0.086,0.3242,0.9261,3,0.0],["HRAS","HRAS","growth signal switch","M",0,0.3987,0.2652,0.8608,3,0.00549],["KRAS","KRAS","growth signal switch","M",0,0.3891,0.3075,0.8511,3,0.00654],["NRAS","NRAS","growth signal switch","M",0,0.3527,0.3464,0.852,3,0.00059],["CDH1","E-cadherin","glues cells together","M",0,-0.7305,0.2692,-0.6035,4,0.0],["LRP6","LRP6","Wnt co-receptor","M",0,-0.8526,0.3081,-0.3851,4,0.0],["TGFBR1","TGF-beta receptor 1","senses TGF-beta","M",0,0.1875,0.3403,-0.9051,2,0.02359],["TGFBR2","TGF-beta receptor 2","senses TGF-beta","M",0,0.1075,0.2956,-0.9334,2,0.00791],["TNFRSF1A","TNF receptor 1","senses TNF","M",0,0.5003,-0.5092,0.6787,8,0.00791],["LRP1","LRP1","clears lipoproteins and amyloid","M",0,-0.7083,-0.1931,-0.6567,4,0.0],["APP","Amyloid precursor protein","source of amyloid-beta","M",0,-0.7414,-0.1137,-0.6385,4,0.0314],["PSEN1","Presenilin 1","gamma-secretase core","M",0,-0.8091,0.0311,-0.5608,4,0.06961],["PSEN2","Presenilin 2","gamma-secretase core","M",0,-0.856,-0.1067,-0.4754,4,0.0],["NCSTN","Nicastrin","gamma-secretase subunit","M",0,-0.8311,-0.0608,-0.5251,4,0.00394],["APH1A","APH-1A","gamma-secretase subunit","M",0,-0.8483,-0.0404,-0.499,4,0.00394],["PSENEN","PEN-2","gamma-secretase subunit","M",0,-0.7667,0.0088,-0.6184,4,0.0],["BACE1","BACE1 (beta-secretase)","cuts APP into amyloid","M",0,-0.6805,-0.118,-0.7023,4,0.0],["GRB2","GRB2 adaptor","links receptors to RAS","C",0,0.1131,0.1224,0.7457,3,0.05263],["SOS1","SOS1","switches RAS on","C",0,0.2566,0.219,0.7728,3,0.00426],["SHC1","SHC1 adaptor","links receptors to GRB2","C",0,0.0562,0.0975,0.8162,3,0.0],["RAF1","RAF1 kinase","relays RAS signals","C",0,0.3554,0.2842,0.6528,3,0.07439],["BRAF","BRAF kinase","relays RAS signals","C",0,0.2538,0.2411,0.4826,3,0.01505],["MAP2K1","MEK1","relays to ERK","C",0,0.3474,0.3455,0.5803,3,0.02301],["MAP2K2","MEK2","relays to ERK","C",0,0.2866,0.3062,0.4698,3,0.00044],["MAPK1","ERK2","growth signal kinase","C",0,0.2691,0.2967,0.4018,3,0.00395],["MAPK3","ERK1","growth signal kinase","C",0,0.3138,0.3828,0.5169,3,0.00395],["PIK3CA","PI3K catalytic alpha","makes the PIP3 signal","C",0,0.2351,0.1474,0.5864,3,0.00087],["PIK3R1","PI3K regulatory p85","docks PI3K on receptors","C",0,0.1579,0.1187,0.5801,3,0.00104],["PTEN","PTEN phosphatase","erases the PIP3 signal","C",0,0.2417,0.3356,-0.3839,2,0.0],["AKT1","AKT1 kinase","survival and growth kinase","C",0,-0.0302,-0.2517,-0.4436,7,0.144],["PDPK1","PDK1 kinase","activates AKT","C",0,-0.056,-0.3664,-0.7521,7,0.0],["MTOR","mTOR kinase","growth controller","C",0,-0.1102,-0.3026,-0.4809,7,0.05041],["RPTOR","Raptor","mTORC1 subunit","C",0,-0.1722,-0.3186,-0.473,7,0.01576],["RICTOR","Rictor","mTORC2 subunit","C",0,-0.1518,-0.3011,-0.5472,7,0.0],["MLST8","mLST8","mTOR subunit","C",0,-0.1621,-0.3122,-0.5156,7,5e-05],["TSC1","Hamartin (TSC1)","brake on mTOR","C",0,-0.0045,-0.3538,-0.4332,7,0.0],["TSC2","Tuberin (TSC2)","brake on mTOR","C",0,-0.0401,-0.474,-0.673,7,0.01173],["RHEB","RHEB","switches mTOR on","C",0,-0.0824,-0.3832,-0.5454,7,0.00022],["RPS6KB1","S6 kinase 1","boosts protein synthesis","C",0,-0.1854,-0.4296,-0.6042,7,0.0],["EIF4EBP1","4E-BP1","holds back protein synthesis","C",0,-0.3118,-0.4501,-0.6294,7,0.00791],["EIF4E","eIF4E","starts protein synthesis","C",0,-0.2362,-0.2951,-0.3921,7,0.0],["IRS1","Insulin receptor substrate 1","relays insulin signals","C",0,0.0999,0.1777,0.6272,3,0.02474],["SRC","SRC kinase","signalling kinase","C",0,0.016,-0.0175,0.7427,3,0.00346],["PTPN11","SHP2 phosphatase","boosts RAS signals","C",0,0.0487,0.1462,0.7537,3,0.0],["CBL","CBL ubiquitin ligase","switches receptors off","C",0,0.0737,0.0528,0.6801,3,0.0],["STAT3","STAT3","signal-driven gene switch","C",0,-0.0349,0.0229,0.5857,3,0.02906],["JAK2","JAK2 kinase","cytokine receptor kinase","C",0,-0.0835,0.0165,0.5901,3,0.0],["ABL1","ABL1 kinase","signalling kinase, target of imatinib","C",0,-0.3996,0.5948,0.1791,1,0.01824],["GSK3B","GSK3-beta kinase","brake in Wnt and insulin signalling","C",0,-0.642,0.1081,-0.3585,4,0.05973],["CTNNB1","beta-catenin","Wnt signal and cell glue","C",0,-0.4852,0.1223,-0.3401,4,0.14042],["APC","APC","destroys beta-catenin","C",0,-0.6123,0.2143,-0.393,4,0.0],["AXIN1","Axin 1","scaffold that destroys beta-catenin","C",0,-0.5354,0.1654,-0.2981,4,0.01666],["CSNK1A1","Casein kinase 1 alpha","primes beta-catenin for destruction","C",0,-0.5141,0.1437,-0.314,4,0.0],["DVL1","Dishevelled 1","relays Wnt signals","C",0,-0.4526,0.1914,-0.234,4,0.0],["CTNNA1","alpha-catenin","links cell junctions to actin","C",0,-0.603,0.2353,-0.4532,4,0.0],["TCF7L2","TCF7L2 (TCF4)","Wnt-driven gene switch","N",0,-0.2479,0.0583,-0.2087,4,0.0],["LEF1","LEF1","Wnt-driven gene switch","N",0,-0.0901,0.028,-0.0778,4,0.0],["TGFB1","TGF-beta 1","signal that restrains growth","X",0,0.0621,0.2992,-1.0864,2,0.0],["SMAD2","SMAD2","carries TGF-beta signals","C",0,0.185,0.3194,-0.7514,2,6e-05],["SMAD3","SMAD3","carries TGF-beta signals","C",0,0.2023,0.2991,-0.6127,2,0.04655],["SMAD4","SMAD4","partner of SMAD2/3","C",0,0.1334,0.1934,-0.4691,2,0.0],["SMAD7","SMAD7","blocks TGF-beta signalling","C",0,0.0837,0.1466,-0.4845,2,0.0],["TNF","Tumour necrosis factor","inflammation signal","X",0,0.5319,-0.5513,0.8497,8,0.0],["APOE","Apolipoprotein E","carries lipids in the brain","X",0,-0.7922,-0.1993,-0.7856,4,0.0],["INS","Insulin","hormone that lowers blood sugar","X",0,0.069,0.5183,1.0112,3,0.0],["TRADD","TRADD","TNF receptor adaptor","C",0,0.2867,-0.2817,0.3111,8,0.01983],["TRAF2","TRAF2","TNF receptor adaptor","C",0,0.4877,-0.4079,0.4917,8,0.0],["RIPK1","RIPK1 kinase","decides survive or die","C",0,0.4831,-0.3565,0.439,8,0.01708],["CHUK","IKK-alpha","NF-kB activating kinase","C",0,0.5472,-0.2605,0.3714,8,0.0],["IKBKB","IKK-beta","NF-kB activating kinase","C",0,0.3973,-0.1809,0.2934,8,0.03747],["IKBKG","NEMO","IKK regulator","C",0,0.3884,-0.218,0.3014,8,0.02375],["NFKBIA","IkB-alpha","holds NF-kB in the cytoplasm","C",0,0.1731,0.4716,-0.6361,2,0.04507],["RELA","NF-kB p65","inflammation gene switch","C",0,0.1842,0.3496,-0.5198,2,0.04469],["NFKB1","NF-kB p50","inflammation gene switch","C",0,0.1586,0.4338,-0.627,2,0.0],["FADD","FADD","death-receptor adaptor","C",0,0.2979,-0.3825,0.3231,8,0.01795],["CASP8","Caspase 8","starts cell death","C",0,0.3736,-0.6061,0.3946,8,0.06931],["CASP9","Caspase 9","starts cell death","C",0,0.3061,-0.6553,0.2455,8,0.01575],["CASP3","Caspase 3","executes cell death","C",0,0.3399,-0.6816,0.336,8,0.0389],["APAF1","APAF1","builds the apoptosome","C",0,0.2191,-0.4528,0.1216,8,0.00791],["CYCS","Cytochrome c","released to trigger cell death","C",0,0.2344,-0.4659,0.0892,8,0.0],["BCL2","BCL-2","blocks cell death","C",0,0.0748,-0.1932,-0.4695,7,0.02112],["BCL2L1","BCL-XL","blocks cell death","C",0,0.0917,-0.2784,-0.7828,7,0.08649],["MCL1","MCL-1","blocks cell death","C",0,0.1509,-0.1811,-0.6787,7,0.00046],["BAX","BAX","punches holes in mitochondria","C",0,0.1028,-0.2036,-0.5539,7,0.06089],["BAK1","BAK","punches holes in mitochondria","C",0,0.0962,-0.1677,-0.6105,7,0.00696],["BID","BID","links caspase-8 to mitochondria","C",0,0.1243,-0.1918,-0.5609,7,0.07451],["BAD","BAD","sensitises cells to death","C",0,0.0459,-0.3511,-0.7716,7,0.02823],["XIAP","XIAP","blocks caspases","C",0,0.2492,-0.62,0.263,8,0.00791],["DIABLO","SMAC","releases the caspase brake","C",0,0.1875,-0.6019,0.2424,8,0.0],["MAPT","Tau","stabilises microtubules in neurons","C",0,-0.7652,0.1124,-0.2934,4,0.01575],["CDK5","CDK5 kinase","neuronal kinase","C",0,-0.5881,0.0789,-0.1516,4,0.00791],["CDK5R1","p35","activates CDK5","C",0,-0.6423,0.0815,-0.1118,4,0.0],["APBB1","Fe65","binds the tail of APP","C",0,-0.4273,-0.1142,-0.3524,4,0.0]],"edges":[[0,1],[0,6],[0,7],[0,14],[1,2],[1,8],[1,15],[2,3],[2,9],[2,16],[2,137],[2,86],[3,4],[3,10],[3,17],[4,5],[4,11],[4,18],[5,6],[5,12],[5,19],[6,13],[7,8],[7,13],[8,9],[9,10],[10,11],[11,12],[12,13],[14,15],[14,18],[14,21],[15,19],[15,21],[16,19],[16,17],[17,18],[17,20],[20,21],[22,23],[22,24],[22,26],[22,27],[22,29],[22,32],[22,25],[22,28],[22,34],[22,35],[22,37],[23,24],[23,30],[23,31],[23,33],[24,31],[24,32],[25,28],[26,29],[27,29],[34,35],[34,36],[37,38],[37,41],[37,47],[38,39],[38,40],[39,40],[41,42],[41,43],[41,47],[41,85],[41,86],[41,91],[41,206],[41,210],[41,220],[41,233],[42,47],[42,46],[42,85],[42,210],[42,220],[42,233],[43,44],[43,152],[45,185],[45,186],[46,47],[47,91],[47,155],[47,203],[47,136],[48,85],[49,85],[50,80],[50,78],[51,55],[51,54],[51,57],[51,71],[52,56],[52,54],[52,58],[53,55],[53,56],[54,57],[55,72],[56,119],[57,61],[58,59],[58,60],[58,61],[59,60],[59,61],[60,61],[62,74],[62,75],[62,63],[62,64],[62,137],[62,114],[62,108],[62,130],[62,72],[65,68],[65,66],[65,71],[66,67],[67,69],[67,70],[68,69],[71,72],[71,130],[72,73],[76,77],[76,78],[76,83],[76,91],[76,98],[77,78],[78,79],[78,80],[78,81],[80,121],[81,82],[83,84],[85,86],[85,87],[85,88],[85,91],[85,98],[85,99],[85,118],[85,89],[85,90],[85,155],[85,107],[85,242],[85,189],[85,140],[86,87],[86,88],[86,139],[86,140],[86,190],[89,103],[91,92],[91,94],[91,95],[91,96],[91,97],[91,98],[91,99],[93,94],[93,95],[93,115],[96,100],[98,99],[98,102],[98,103],[98,208],[99,143],[100,101],[100,102],[101,102],[102,104],[103,104],[104,105],[105,106],[107,108],[108,109],[108,110],[111,112],[111,113],[113,114],[115,116],[115,117],[117,118],[117,119],[118,143],[118,144],[120,134],[120,130],[120,144],[120,128],[121,144],[121,129],[122,127],[122,124],[122,134],[122,146],[122,148],[123,124],[123,125],[124,126],[125,127],[127,145],[130,131],[131,135],[131,137],[131,138],[131,143],[132,136],[132,139],[132,140],[132,137],[132,156],[132,155],[133,136],[133,139],[135,137],[135,138],[135,152],[136,140],[138,153],[140,141],[141,142],[146,147],[149,150],[149,151],[150,152],[150,153],[150,154],[154,210],[154,232],[155,156],[155,190],[155,158],[155,181],[157,178],[157,180],[157,158],[157,203],[157,205],[157,206],[158,159],[158,178],[159,188],[160,202],[160,161],[160,225],[161,202],[162,179],[162,181],[162,187],[163,179],[163,181],[163,182],[163,187],[164,179],[164,182],[165,210],[166,212],[167,168],[167,219],[167,220],[167,222],[168,218],[169,223],[169,226],[170,171],[170,224],[171,172],[171,177],[171,224],[171,253],[172,210],[172,209],[172,174],[172,175],[172,176],[173,174],[173,175],[174,175],[178,180],[178,179],[178,202],[178,204],[178,205],[178,208],[181,182],[181,183],[182,183],[182,184],[183,185],[183,186],[184,185],[184,186],[187,188],[188,202],[190,191],[190,197],[190,192],[190,209],[190,247],[192,198],[192,193],[192,194],[192,195],[192,199],[193,195],[193,199],[193,200],[194,195],[196,197],[197,198],[200,201],[206,207],[209,212],[209,210],[209,250],[210,211],[210,212],[210,213],[210,216],[210,217],[210,215],[211,212],[212,213],[212,214],[219,221],[219,220],[220,221],[226,227],[226,228],[226,235],[227,228],[228,231],[229,231],[229,230],[230,231],[230,232],[232,233],[232,234],[233,234],[235,236],[236,246],[236,238],[237,238],[237,239],[237,248],[238,248],[239,240],[241,244],[241,247],[241,246],[242,244],[242,245],[242,247],[243,245],[243,246],[244,246],[248,249],[250,251],[251,252]],"disease":{"breast":["BRCA1","BRCA2","PALB2","TP53","PTEN","CHEK2","ATM","CDH1","PIK3CA","ERBB2","ESR1","BARD1","BRIP1","RAD51","AKT1","CCND1"],"alzheimer":["APP","PSEN1","PSEN2","APOE","MAPT","BACE1"]},"stats":{"avg":6.57,"diam":17,"pair":["ORC6","TNF"],"q":0.8,"nComm":10,"hist":[0.01167,0.03062,0.06013,0.10326,0.14765,0.16134,0.15141,0.11783,0.0859,0.06097,0.03934,0.01861,0.007,0.00293,0.00106,0.00022,6e-05]}};
const HOP_DIST = [0.01167, 0.03062, 0.06013, 0.10326, 0.14765, 0.16134, 0.15141, 0.11783, 0.0859, 0.06097, 0.03934, 0.01861, 0.007, 0.00293, 0.00106, 0.00022, 6e-05];

const D2R = Math.PI / 180;
const LIFT = 0.0015;
const COMM_NAMES = ['Cell cycle & DNA copying', 'DNA break repair', 'p53 & gene control', 'Growth-factor signalling',
  'Wnt & amyloid', 'Proteasome', 'DNA replication start', 'AKT-mTOR & survival', 'TNF & cell death', 'RNA polymerase II'];
const COMM_COLORS = [[1.00, 0.42, 0.22], [0.30, 0.58, 1.00], [1.00, 0.84, 0.18], [0.25, 0.90, 0.45],
  [0.80, 0.38, 1.00], [0.15, 0.92, 0.92], [1.00, 0.38, 0.68], [0.62, 1.00, 0.25], [1.00, 0.70, 0.52],
  [0.92, 0.94, 1.00]];
const INTER_COLOR = [0.36, 0.42, 0.56];
// Pre-computed with NetworkX on this network
const STATS = { avgHops: 6.57, diameter: 17, diamPair: ["ORC6", "TNF"], q: 0.8, nComm: 10 };

const $ = s => document.querySelector(s);
const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ------------------------------------------------------------------ data --
function bytes(b64) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
const NET = (() => {
  const nodes = PPI.nodes, N = nodes.length, E = PPI.edges.length;
  const COMP = { X: 'outside the cell', M: 'cell membrane', C: 'cytoplasm', N: 'nucleus' };
  const lat = new Float32Array(N), lon = new Float32Array(N), deg = new Int32Array(N), R = new Float32Array(N);
  const btw = new Float64Array(N), comm = new Int32Array(N), ess = new Uint8Array(N);
  const code = [], city = [], country = [], name = [];
  const P = new Float32Array(N * 3);  // unit direction of each protein from the cell centre
  nodes.forEach((n, i) => {
    const [sym, nm, role, cp, es, x, y, z, cm, b] = n, r = Math.hypot(x, y, z);
    code.push(sym); name.push(nm); city.push(role); country.push(COMP[cp]);
    ess[i] = es; comm[i] = cm; btw[i] = b; R[i] = r;
    P[3 * i] = x / r; P[3 * i + 1] = y / r; P[3 * i + 2] = z / r;
    lat[i] = Math.asin(y / r) / D2R; lon[i] = Math.atan2(-z / r, x / r) / D2R;
  });
  const eu = new Int32Array(E), ev = new Int32Array(E);
  PPI.edges.forEach(([a, b], e) => { eu[e] = a; ev[e] = b; deg[a]++; deg[b]++; });
  const cnt = new Int32Array(N + 1);
  for (let e = 0; e < E; e++) { cnt[eu[e] + 1]++; cnt[ev[e] + 1]++; }
  for (let i = 0; i < N; i++) cnt[i + 1] += cnt[i];
  const adjS = cnt.slice(), adj = new Int32Array(2 * E), fill = cnt.slice(0, N);
  for (let e = 0; e < E; e++) { adj[fill[eu[e]]++] = ev[e]; adj[fill[ev[e]]++] = eu[e]; }
  const rankOf = key => {
    const ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => key[b] - key[a] || a - b);
    const r = new Int32Array(N);
    ord.forEach((i, k) => { r[i] = k + 1; });
    return { ord, r };
  };
  const dR = rankOf(deg), bR = rankOf(btw);
  const index = new Map();
  code.forEach((c, i) => index.set(c, i));
  const maxDeg = Math.max(...deg), maxBtw = Math.max(...btw);
  // knockouts in the story: 20 random proteins, and the 20 most central in 4 waves of 5
  const wave = new Int32Array(N);
  bR.ord.slice(0, 20).forEach((i, k) => { wave[i] = Math.floor(k / 5) + 1; });
  const rnd = permutation(5, N).slice(0, 20), rndFlag = new Uint8Array(N);
  rnd.forEach(i => { rndFlag[i] = 1; });
  return { N, E, lat, lon, deg, btw, comm, eu, ev, rnd, rndFlag, wave, code, city, country, name, adjS, adj, ess, R,
    degOrd: dR.ord, degRank: dR.r, btwOrd: bR.ord, btwRank: bR.r, index, maxDeg, maxBtw, P };
})();
const A = i => NET.index.get(i);

function decodeRings(b64) {
  const u8 = bytes(b64), dv = new DataView(u8.buffer);
  const n = dv.getUint32(0, true);
  let o = 4;
  const lens = [];
  for (let i = 0; i < n; i++, o += 2) lens.push(dv.getUint16(o, true));
  return lens.map(L => {
    const r = new Float32Array(2 * L);
    let x = 0, y = 0;
    for (let k = 0; k < L; k++, o += 4) {
      x += dv.getInt16(o, true); y += dv.getInt16(o + 2, true);
      r[2 * k] = x / 50; r[2 * k + 1] = y / 50;
    }
    return r;
  });
}

// ----------------------------------------------------------- graph maths --
function bfs(s, removed) {
  const { N, adjS, adj } = NET;
  const dist = new Int16Array(N).fill(-1), order = new Int32Array(N);
  let h = 0, t = 0;
  if (removed && removed[s]) return { dist, order, n: 0 };
  dist[s] = 0; order[t++] = s;
  while (h < t) {
    const u = order[h++];
    for (let k = adjS[u]; k < adjS[u + 1]; k++) {
      const v = adj[k];
      if (dist[v] < 0 && !(removed && removed[v])) { dist[v] = dist[u] + 1; order[t++] = v; }
    }
  }
  return { dist, order, n: t };
}
// Shortest path; among equally short ones prefer bigger (more recognisable) hubs.
function bestPath(s, t, removed) {
  const { adjS, adj, deg } = NET;
  const { dist, order, n } = bfs(s, removed);
  if (dist[t] < 0) return null;
  const score = new Float64Array(NET.N).fill(-Infinity), prev = new Int32Array(NET.N).fill(-1);
  const sigma = new Float64Array(NET.N);
  score[s] = 0; sigma[s] = 1;
  for (let q = 1; q < n; q++) {
    const v = order[q], d = dist[v];
    if (d > dist[t]) break;
    let best = -Infinity, bp = -1;
    for (let k = adjS[v]; k < adjS[v + 1]; k++) {
      const u = adj[k];
      if (dist[u] === d - 1 && (!removed || !removed[u])) {
        sigma[v] += sigma[u];
        const sc = score[u] + (u === s ? 0 : Math.log(deg[u]));
        if (sc > best) { best = sc; bp = u; }
      }
    }
    score[v] = best; prev[v] = bp;
  }
  const path = [t];
  while (path[path.length - 1] !== s) path.push(prev[path[path.length - 1]]);
  return { path: path.reverse(), count: sigma[t] };
}
function connectivity(removed) {
  const { N, E, eu, ev } = NET;
  const parent = new Int32Array(N), size = new Int32Array(N).fill(1);
  for (let i = 0; i < N; i++) parent[i] = i;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let lost = 0;
  for (let e = 0; e < E; e++) {
    const u = eu[e], v = ev[e];
    if (removed[u] || removed[v]) { lost++; continue; }
    let a = find(u), b = find(v);
    if (a === b) continue;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a; size[a] += size[b];
  }
  let pairs = 0, big = 0;
  for (let i = 0; i < N; i++) {
    if (!removed[i] && parent[i] === i) { pairs += size[i] * (size[i] - 1); if (size[i] > big) big = size[i]; }
  }
  return { pairs: pairs / (N * (N - 1)), lcc: big / N, lost };
}
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function permutation(seed, n) {
  const r = mulberry(seed), p = Array.from({ length: n || (typeof NET !== 'undefined' ? NET.N : PPI.nodes.length) }, (_, i) => i);
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
function nodePos(i, h, out) {
  const r = NET.R[i] + (h || 0);
  out.set(NET.P[3 * i] * r, NET.P[3 * i + 1] * r, NET.P[3 * i + 2] * r);
  return out;
}
function km(a, b) {
  const { lat, lon } = NET;
  const la1 = lat[a] * D2R, la2 = lat[b] * D2R, dl = (lon[b] - lon[a]) * D2R;
  const c = Math.sin(la1) * Math.sin(la2) + Math.cos(la1) * Math.cos(la2) * Math.cos(dl);
  return 6371 * Math.acos(clamp(c, -1, 1));
}

// -------------------------------------------------------------- geometry --
const arcHeight = th => 0.006 + 0.075 * Math.pow(th / Math.PI, 0.85);
function arcPoints(u, v, segDeg, lift = 0) {
  const P = NET.P;
  const ax = P[3 * u], ay = P[3 * u + 1], az = P[3 * u + 2], bx = P[3 * v], by = P[3 * v + 1], bz = P[3 * v + 2];
  const th = Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1)), sn = Math.sin(th), h = arcHeight(th);
  const n = Math.min(64, Math.floor(th / D2R / segDeg) + 4);
  const out = new Float32Array((n + 1) * 3);
  for (let k = 0; k <= n; k++) {
    const s = k / n;
    const w1 = sn < 1e-6 ? 1 - s : Math.sin((1 - s) * th) / sn, w2 = sn < 1e-6 ? s : Math.sin(s * th) / sn;
    const x = w1 * ax + w2 * bx, y = w1 * ay + w2 * by, z = w1 * az + w2 * bz;
    const r = (NET.R[u] * (1 - s) + NET.R[v] * s + lift + 0.45 * h * Math.sin(Math.PI * s)) / Math.hypot(x, y, z);
    out[3 * k] = x * r; out[3 * k + 1] = y * r; out[3 * k + 2] = z * r;
  }
  return out;
}
function tubeGeometry(pairs, radius, hops, seed) {
  // 8 sides so thick tubes look round; lifted by their radius so they don't sink into the globe at airports
  const sides = 8, rng = mulberry(seed || 1);
  const arcs = pairs.map(([u, v]) => arcPoints(u, v, 2.0, radius));
  // stepped paths get a round joint at every stop, shown once the flight reaches it
  const SJ = 10, SK = 6, joints = [];
  if (hops) {
    joints.push([pairs[0][0], hops[0], 0]);
    pairs.forEach(([, v], e) => joints.push([v, hops[e], 1]));
  }
  let nv = 0, ni = 0;
  for (const a of arcs) { const m = a.length / 3; nv += m * sides; ni += (m - 1) * sides * 6; }
  nv += joints.length * (SK + 1) * (SJ + 1); ni += joints.length * SK * SJ * 6;
  const pos = new Float32Array(nv * 3), aT = new Float32Array(nv), aHop = new Float32Array(nv), aRv = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  const T = new THREE.Vector3(), U = new THREE.Vector3(), B = new THREE.Vector3(), N2 = new THREE.Vector3();
  arcs.forEach((a, e) => {
    const m = a.length / 3, rv = rng(), hop = hops ? hops[e] : 1, base = vo;
    for (let k = 0; k < m; k++) {
      const k0 = Math.max(0, k - 1), k1 = Math.min(m - 1, k + 1);
      T.set(a[3 * k1] - a[3 * k0], a[3 * k1 + 1] - a[3 * k0 + 1], a[3 * k1 + 2] - a[3 * k0 + 2]).normalize();
      U.set(a[3 * k], a[3 * k + 1], a[3 * k + 2]).normalize();
      B.crossVectors(T, U).normalize(); N2.crossVectors(B, T);
      for (let j = 0; j < sides; j++) {
        const ang = 2 * Math.PI * j / sides, c = Math.cos(ang) * radius, s = Math.sin(ang) * radius;
        pos[3 * vo] = a[3 * k] + c * B.x + s * N2.x; pos[3 * vo + 1] = a[3 * k + 1] + c * B.y + s * N2.y;
        pos[3 * vo + 2] = a[3 * k + 2] + c * B.z + s * N2.z;
        aT[vo] = k / (m - 1); aHop[vo] = hop; aRv[vo] = rv; vo++;
      }
    }
    for (let k = 0; k < m - 1; k++) for (let j = 0; j < sides; j++) {
      const a0 = base + k * sides + j, a1 = base + k * sides + (j + 1) % sides;
      idx[io++] = a0; idx[io++] = a1; idx[io++] = a1 + sides; idx[io++] = a0; idx[io++] = a1 + sides; idx[io++] = a0 + sides;
    }
  });
  const P = NET.P, jr = radius * 1.12;
  for (const [i, hop, t] of joints) {
    const jl = NET.R[i] + radius, cx = P[3 * i] * jl, cy = P[3 * i + 1] * jl, cz = P[3 * i + 2] * jl, base = vo;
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
const GLSL_COMMON = `
uniform vec3 uPal[11];
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  if (x < 0.78) return mix(c1, c2, (x - 0.45) / 0.33);
  return mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 btwRamp(float x) {
  vec3 c0 = vec3(0.10, 0.42, 0.38), c1 = vec3(0.22, 0.95, 0.52), c2 = vec3(0.92, 1.0, 0.95);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  return mix(c1, c2, (x - 0.45) / 0.55);
}
float removal(float rnd, float wave, float xrm, float uRnd, float uTgt, float uX) {
  float r = max(rnd * uRnd, step(0.5, wave) * clamp(uTgt - wave + 1.0, 0.0, 1.0));
  return max(r, xrm * uX);
}`;
const AIRPORT_UNIFORMS = `
uniform float uReveal, uWDeg, uWBtw, uWComm, uFocus, uPathProg, uRndRm, uTgtRm, uXrm, uDegH, uBtwH, uIso, uSel, uAlpha;`;
const AIRPORT_COLOR = `
  vec3 col = vec3(0.80, 0.90, 1.0);
  col = mix(col, degRamp(aDeg), uWDeg);
  col = mix(col, btwRamp(aBtw), uWBtw);
  col = mix(col, uPal[int(aComm + 0.5)], uWComm);
  float onPath = step(0.5, aPath);
  float reached = onPath * clamp((uPathProg - aPath + 1.35) / 0.35, 0.0, 1.0);
  col = mix(col, vec3(1.0, 0.36, 0.86), uFocus * reached);
  float bright = mix(1.0, 0.22 + reached * 1.5, uFocus);
  float r = removal(aRnd, aWave, aXrm, uRndRm, uTgtRm, uXrm);
  float red = clamp(r / 0.35, 0.0, 1.0);
  float gone = smoothstep(0.45, 1.0, r);
  col = mix(col, vec3(1.0, 0.24, 0.17), red);
  float iso = uIso < -0.5 ? 1.0 : (abs(aComm - uIso) < 0.5 ? 1.0 : 0.10);
  float sel = 1.0 - step(0.5, abs(aIdx - uSel));`;

function airportMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + AIRPORT_UNIFORMS + `
attribute float aIdx, aRand, aDeg, aBtw, aComm, aRnd, aWave, aPath, aHDeg, aHBtw, aSize, aXrm;
uniform float uScale, uPx;
varying vec3 vCol; varying float vA, vRing;
void main() {
  float h = aHDeg * uDegH + aHBtw * uBtwH;
  vec4 mv = modelViewMatrix * vec4(position + normalize(position) * h, 1.0);
  gl_Position = projectionMatrix * mv;
  ${AIRPORT_COLOR}
  float reveal = clamp((uReveal * 1.12 - aRand) / 0.12, 0.0, 1.0);
  vCol = col * bright; vRing = sel;
  vA = reveal * (1.0 - gone * 0.82) * iso * uAlpha;
  // in a headset (uPx > 0) dots keep their size relative to the globe as you move
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = max(aSize * uScale * att * (1.0 + sel * 1.2) * (1.0 + 0.7 * uFocus * reached), uPx > 0.0 ? 1.6 : 0.0);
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
function pillarMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: GLSL_COMMON + AIRPORT_UNIFORMS + `
attribute vec3 aPos;
attribute float aIdx, aDeg, aBtw, aComm, aRnd, aWave, aPath, aHDeg, aHBtw, aW, aXrm;
varying vec3 vCol; varying float vA, vTop;
void main() {
  float h = aHDeg * uDegH + aHBtw * uBtwH;
  vec3 up = normalize(aPos);
  vec3 e1 = normalize(cross(abs(up.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), up));
  vec3 e2 = cross(up, e1);
  vec3 p = aPos + e1 * position.x * aW + e2 * position.z * aW + up * position.y * h;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  ${AIRPORT_COLOR}
  vCol = col * bright; vTop = position.y;
  vA = step(0.0008, h) * (1.0 - gone * 0.9) * iso * uAlpha;
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA, vTop;
void main() { gl_FragColor = vec4(vCol * (0.35 + 0.95 * pow(vTop, 1.5)), vA * 0.95); }`,
  });
}
function routeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_COMMON + `
attribute float aT, aRv, aComm, aRnd, aWave, aXrm;
uniform float uReveal, uAlpha, uWComm, uRndRm, uTgtRm, uXrm, uIso;
uniform vec3 uBase;
varying vec3 vCol; varying float vA;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float g = clamp((uReveal - aRv * 0.75) / 0.25, 0.0, 1.0);
  // nothing until this route's reveal has begun (otherwise each route's first point shows as a streak)
  float vis = step(0.0001, g) * step(aT, g + 0.0005);
  float inter = step(9.5, aComm);
  vec3 col = mix(uBase, uPal[int(aComm + 0.5)], uWComm);
  float ca = mix(1.0, mix(1.0, 0.22, inter), uWComm);
  float r = removal(aRnd, aWave, aXrm, uRndRm, uTgtRm, uXrm);
  col = mix(col, vec3(1.0, 0.22, 0.14), clamp(r / 0.35, 0.0, 1.0));
  float iso = uIso < -0.5 ? 1.0 : (abs(aComm - uIso) < 0.5 ? 1.0 : 0.04);
  vCol = col;
  vA = vis * uAlpha * ca * (1.0 - smoothstep(0.45, 1.0, r)) * iso;
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA;
void main() { gl_FragColor = vec4(vCol, vA); }`,
  });
}
function highlightMaterial(color, stepped, spread) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, // the inside shows through open tube ends instead of a hollow cut
    uniforms: { uProg: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(...color) },
      uStepped: { value: stepped ? 1 : 0 }, uSpread: { value: spread || 0 } },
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
uniform float uAlpha; uniform vec3 uColor;
varying float vT, vG;
void main() {
  if (vT > vG + 0.0005) discard;
  float head = (1.0 - smoothstep(0.0, 0.05, vG - vT)) * step(vG, 0.999);
  gl_FragColor = vec4(uColor * (1.0 + head * 1.4), uAlpha);
}`,
  });
}
function globeMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { uMask: { value: tex }, uL: { value: new THREE.Vector3(0, 0, 1) } },
    extensions: { derivatives: true },
    vertexShader: `
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  vUv = uv; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform sampler2D uMask; uniform vec3 uL;
varying vec2 vUv; varying vec3 vN, vW;
float grid(float x, float stp) {
  float f = abs(fract(x / stp + 0.5) - 0.5) * stp;
  return 1.0 - smoothstep(0.0, fwidth(x) * 1.2 + 0.04, f);
}
void main() {
  float m = texture2D(uMask, vUv).r;
  float mb = texture2D(uMask, vUv, 2.5).r;
  float land = smoothstep(0.3, 0.7, m);
  float coast = 1.0 - smoothstep(0.0, 0.26, abs(mb - 0.5));
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float dif = max(dot(n, uL), 0.0);
  float spec = pow(max(dot(n, normalize(uL + v)), 0.0), 70.0) * (1.0 - land) * 0.22;
  vec3 base = mix(vec3(0.020, 0.058, 0.115), vec3(0.110, 0.170, 0.230), land);
  float lon = vUv.x * 360.0, lat = vUv.y * 180.0 - 90.0;
  float g = max(grid(lon, 30.0) * (1.0 - smoothstep(70.0, 86.0, abs(lat))), grid(lat, 30.0));
  vec3 col = base * (0.30 + 0.95 * dif) + vec3(spec) + vec3(0.16, 0.55, 0.75) * coast * 0.42 * (0.45 + 0.55 * dif);
  col += vec3(0.30, 0.55, 0.85) * g * 0.07;
  col += vec3(0.20, 0.45, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`,
  });
}
function atmosphereMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uCenter: { value: new THREE.Vector3() }, uRadius: { value: 1 } },
    vertexShader: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    // globe centre and radius are uniforms so the glow still fits when the globe is moved and scaled;
    // the glow goes in alpha (same additive result) so passthrough AR is not covered by black
    fragmentShader: `
uniform vec3 uCenter; uniform float uRadius;
varying vec3 vW;
void main() {
  vec3 d = normalize(vW - cameraPosition);
  float b = length(cross(cameraPosition - uCenter, d)) / uRadius;
  float glow = pow(smoothstep(0.955, 1.0, b) * (1.0 - smoothstep(1.0, 1.045, b)), 2.0);
  gl_FragColor = vec4(vec3(0.24, 0.52, 1.0), glow * 0.55);
}`,
  });
}

// ------------------------------------------------------------------- scene --
const GL = {};
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
  Object.assign(GL, { renderer, scene, camera, canvas });
  // the globe and everything on it live in GL.world, so the headset view can move and scale it
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  const { N, E, P, deg, btw, comm, eu, ev, rndFlag, wave, maxDeg, maxBtw } = NET;

  // the cell: a see-through membrane with the nucleus inside
  const shell = (rgb, a0, a1) => new THREE.ShaderMaterial({
    uniforms: { uL: { value: new THREE.Vector3(0, 0, 1) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN, vW; void main() { vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uL; varying vec3 vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float lit = 0.75 + 0.25 * max(dot(n, uL), 0.0);
  gl_FragColor = vec4(vec3(${rgb}) * lit, ${a0} + ${a1} * rim);
}`,
  });
  GL.globeMat = shell('0.35, 0.75, 0.95', 0.025, 0.42);
  const membrane = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), GL.globeMat);
  membrane.renderOrder = 1;
  GL.world.add(membrane);
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.37, 96, 64), shell('0.75, 0.55, 1.0', 0.05, 0.5));
  nucleus.renderOrder = 1;
  GL.world.add(nucleus);
  GL.atmMat = atmosphereMaterial(); // kept for the shared code; the cell has no halo
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.055, 8, 6), GL.atmMat);
  atm.visible = false;
  GL.world.add(atm);

  // stars
  const sr = mulberry(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([60 * r * Math.cos(t), 60 * z, 60 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars);

  // shared uniforms for airports and pillars
  const pal = COMM_COLORS.concat([INTER_COLOR]).map(c => new THREE.Vector3(...c));
  const U = {};
  for (const k of ['uReveal', 'uWDeg', 'uWBtw', 'uWComm', 'uFocus', 'uPathProg', 'uRndRm', 'uTgtRm', 'uXrm', 'uDegH', 'uBtwH'])
    U[k] = { value: 0 };
  Object.assign(U, { uIso: { value: -1 }, uSel: { value: -1 }, uAlpha: { value: 1 }, uScale: { value: 1 }, uPx: { value: 0 }, uPal: { value: pal } });
  GL.U = U;

  // per-airport attributes
  const rng = mulberry(1);
  const at = {
    aIdx: new Float32Array(N), aRand: new Float32Array(N), aDeg: new Float32Array(N), aBtw: new Float32Array(N),
    aComm: new Float32Array(N), aRnd: new Float32Array(N), aWave: new Float32Array(N), aPath: new Float32Array(N),
    aHDeg: new Float32Array(N), aHBtw: new Float32Array(N), aSize: new Float32Array(N), aXrm: new Float32Array(N),
  };
  const lmax = Math.log1p(maxDeg);
  for (let i = 0; i < N; i++) {
    at.aIdx[i] = i; at.aRand[i] = rng(); at.aDeg[i] = Math.log1p(deg[i]) / lmax; at.aBtw[i] = Math.sqrt(btw[i] / maxBtw);
    at.aComm[i] = comm[i]; at.aRnd[i] = rndFlag[i]; at.aWave[i] = wave[i];
    at.aHDeg[i] = 0.32 * deg[i] / maxDeg; at.aHBtw[i] = 0.32 * btw[i] / maxBtw;
    at.aSize[i] = 2.0 + 6.0 * Math.sqrt(deg[i] / maxDeg);
  }
  GL.attr = at;
  const pg = new THREE.BufferGeometry();
  const pp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) pp[3 * i + k] = P[3 * i + k] * NET.R[i];
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  for (const [k, v] of Object.entries(at)) pg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  GL.dots = new THREE.Points(pg, airportMaterial(U));
  GL.dots.renderOrder = 3;
  GL.world.add(GL.dots);

  // pillars: instanced open hexagonal prisms, height from uniforms
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  cyl.translate(0, 0.5, 0);
  const ig = new THREE.InstancedBufferGeometry();
  ig.index = cyl.index; ig.setAttribute('position', cyl.attributes.position);
  ig.setAttribute('aPos', new THREE.InstancedBufferAttribute(pp, 3));
  const aW = new Float32Array(N);
  for (let i = 0; i < N; i++) aW[i] = 0.0016 + 0.0034 * Math.sqrt(deg[i] / maxDeg);
  ig.setAttribute('aW', new THREE.InstancedBufferAttribute(aW, 1));
  for (const k of ['aIdx', 'aDeg', 'aBtw', 'aComm', 'aRnd', 'aWave', 'aPath', 'aHDeg', 'aHBtw', 'aXrm'])
    ig.setAttribute(k, new THREE.InstancedBufferAttribute(at[k], 1));
  ig.instanceCount = N;
  GL.pillars = new THREE.Mesh(ig, pillarMaterial(U));
  GL.pillars.frustumCulled = false;
  GL.pillars.renderOrder = 2;
  GL.world.add(GL.pillars);

  // all 18,858 routes as one line set
  let tot = 0, segs = 0;
  const arcs = new Array(E);
  for (let e = 0; e < E; e++) { arcs[e] = arcPoints(eu[e], ev[e], 4); const m = arcs[e].length / 3; tot += m; segs += m - 1; }
  const rp = new Float32Array(tot * 3), aT = new Float32Array(tot), aRv = new Float32Array(tot), aC = new Float32Array(tot);
  const aR = new Float32Array(tot), aWv = new Float32Array(tot), edgeOf = new Int32Array(tot), ri = new Uint32Array(segs * 2);
  const er = mulberry(3);
  let o = 0, io = 0;
  for (let e = 0; e < E; e++) {
    const a = arcs[e], m = a.length / 3, u = eu[e], v = ev[e], rv = er();
    const c = comm[u] === comm[v] ? comm[u] : 10, rf = Math.max(rndFlag[u], rndFlag[v]);
    const wu = wave[u], wv = wave[v], wv2 = wu > 0 && wv > 0 ? Math.min(wu, wv) : Math.max(wu, wv);
    rp.set(a, o * 3);
    for (let k = 0; k < m; k++) {
      aT[o + k] = k / (m - 1); aRv[o + k] = rv; aC[o + k] = c; aR[o + k] = rf; aWv[o + k] = wv2; edgeOf[o + k] = e;
      if (k < m - 1) { ri[io++] = o + k; ri[io++] = o + k + 1; }
    }
    o += m;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rg.setAttribute('aT', new THREE.BufferAttribute(aT, 1)); rg.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  rg.setAttribute('aComm', new THREE.BufferAttribute(aC, 1)); rg.setAttribute('aRnd', new THREE.BufferAttribute(aR, 1));
  rg.setAttribute('aWave', new THREE.BufferAttribute(aWv, 1));
  rg.setAttribute('aXrm', new THREE.BufferAttribute(new Float32Array(tot), 1));
  rg.setIndex(new THREE.BufferAttribute(ri, 1));
  GL.routeEdgeOf = edgeOf;
  GL.RU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uWComm: { value: 0 }, uRndRm: { value: 0 }, uTgtRm: { value: 0 },
    uXrm: { value: 0 }, uIso: { value: -1 }, uBase: { value: new THREE.Vector3(0.38, 0.66, 1.0) }, uPal: { value: pal } };
  GL.routes = new THREE.LineSegments(rg, routeMaterial(GL.RU));
  GL.routes.renderOrder = 4;
  GL.world.add(GL.routes);
  GL.highlights = {};
}
// a bright overlay of routes (example edge, path, a hub's fan, a selection)
function setHighlight(key, pairs, color, opts = {}) {
  const old = GL.highlights[key];
  if (old) { GL.world.remove(old); old.geometry.dispose(); old.material.dispose(); delete GL.highlights[key]; }
  if (!pairs || !pairs.length) return null;
  const mesh = new THREE.Mesh(tubeGeometry(pairs, (opts.radius || 0.002) * (GL.hlScale || 1), opts.hops, opts.seed),
    highlightMaterial(color, !!opts.hops, opts.spread));
  mesh.renderOrder = 6;
  mesh.userData.args = [pairs, color, opts];
  GL.world.add(mesh);
  GL.highlights[key] = mesh;
  return mesh;
}
// explore-mode closures: flag airports and the routes that touch them
function setClosedAttributes(removed) {
  const ax = GL.attr.aXrm;
  for (let i = 0; i < NET.N; i++) ax[i] = removed[i] ? 1 : 0;
  GL.dots.geometry.attributes.aXrm.needsUpdate = true;
  GL.pillars.geometry.attributes.aXrm.needsUpdate = true;
  const ra = GL.routes.geometry.attributes.aXrm, eo = GL.routeEdgeOf, { eu, ev } = NET;
  for (let k = 0; k < eo.length; k++) { const e = eo[k]; ra.array[k] = removed[eu[e]] || removed[ev[e]] ? 1 : 0; }
  ra.needsUpdate = true;
}
function setPathAttribute(path) {
  const a = GL.attr.aPath;
  a.fill(0);
  if (path) path.forEach((i, k) => { a[i] = k + 1; });
  GL.dots.geometry.attributes.aPath.needsUpdate = true;
  GL.pillars.geometry.attributes.aPath.needsUpdate = true;
}

// lights up a whole set of proteins at once (all at the first path step)
function setFocusSet(list) {
  const a = GL.attr.aPath;
  a.fill(0);
  list.forEach(i => { a[i] = 1; });
  GL.dots.geometry.attributes.aPath.needsUpdate = true;
  GL.pillars.geometry.attributes.aPath.needsUpdate = true;
}
