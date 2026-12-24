//#from e1_head
HOST.register('exposome3d',(function STORY(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='exposome3d';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
const TURN={end:Infinity,n:0},late=()=>performance.now()>TURN.end,late8=()=>(++TURN.n&7?false:late());
const inSlices=bits=>Object.assign((...a)=>{const g=bits(...a);let r;do r=g.next();while(!r.done);return r.value;},{bits});
function*inTurn(l,f){if(l.length===undefined){const q=[];l.forEach((v,k)=>q.push([v,k]));for(const[v,k]of q){yield*f(v,k,l);if(late())yield;}}else for(let i=0;i<l.length;i++){if(i in l)yield*f(l[i],i,l);if(late())yield;}}
const SETS={};
const EXPO_FACTS={facts:{"N":9887,"NN":9764,"G":25579,touches:573673,bap:16470,median:3,few:50,top:[["CASP3",1701],["TNF",1208],["BCL2",1078]],des:269,zea:262,shared:92,chance:3,pairsAll:48871441,edges:736470,big:20,bigShare:96,like:0.04,clot:21,f2:19,serpin:5,"P":18815,contacts:482935,patterns:[43,15,8,34],hazard:3165,hazardShare:32,harm:[0.1687,0.1346,0.1085,0.1165],r:0.2389,diseases:6177,tested:60855804,near:1601884,cit:1374,z:-5.74,steps:[13,457,1558,40,0],mean:1.786,asthma:38,ozoneT:2068,countries:32,airSig:17,airOf:24,waterSig:15,waterOf:23,italy:57,crcWorld:4.0513,crcWest:1.1447,hubName:"ESR2",hubDeg:2553,mol:8287,chem:"structures",from:2007,to:2020},ids:{bap:2922,caffeine:2927,limonene:3305,pill:2904,des:2541,zea:2554,ozone:2977,endrin:2100,heparin:3407,ee:2543,dye:8147,clobazam:1988,smoke:2797,pm:2772},fams:[{name:"Organic Chemicals",n:5594,prim:2209,col:"#6DC5F1"},{name:"Heterocyclic Compounds",n:3950,prim:2730,col:"#73A6C2"},{name:"Polycyclic Compounds",n:1621,prim:1041,col:"#4DAAE8"},{name:"Inorganic Chemicals",n:1554,prim:1364,col:"#BDBDC0"},{name:"Lipids",n:689,prim:438,col:"#F0B357"},{name:"Carbohydrates",n:600,prim:435,col:"#F6CE94"},{name:"Amino Acids, Peptides, and Proteins",n:541,prim:440,col:"#EEAC76"},{name:"Biological Factors",n:488,prim:428,col:"#DF643B"},{name:"Chemical Actions and Uses",n:350,prim:347,col:"#FBE7CE"},{name:"Nucleic Acids, Nucleotides, and Nucleosides",n:254,prim:229,col:"#B9627D"},{name:"Complex Mixtures",n:169,prim:169,col:"#EAA191"},{name:"Enzymes and Coenzymes",n:57,prim:57,col:"#CA7255"}],groups:[{id:"1",n:1463,col:"#64a8c5",label:"mixed: cell signals and cell death",terms:["Signal Transduction","Disease","Regulation of Apoptotic Process (GO:0042981)"]},{id:"2",n:1439,col:"#ffe6cb",label:"mixed: signalling and metabolism",terms:["Signal Transduction","Intracellular Membrane-Bounded Organelle (GO:0043231)","Metabolism"]},{id:"3",n:1202,col:"#f9a86b",label:"the immune system and its signals",terms:["Cytokine Signaling in Immune System","Signaling by Interleukins","Immune System"]},{id:"4",n:974,col:"#fecd8a",label:"how the body breaks down drugs",terms:["Biological Oxidations","Metabolism","Drug ADME"]},{id:"5",n:812,col:"#44c8f5",label:"stress responses and steroid metabolism",terms:["Signal Transduction","Positive Regulation of Intracellular Signal Transduction (GO:1902533)","Cellular Responses to Stimuli"]},{id:"6",n:584,col:"#00aeef",label:"growth signals and the immune system",terms:["Signal Transduction","Disease","Diseases of Signal Transduction by Growth Factor Receptors and Second Messengers"]},{id:"7",n:444,col:"#fecd8a",label:"defence against oxidative stress",terms:["Cellular Response to Chemical Stress","Cellular Responses to Stimuli","Detoxification of Reactive Oxygen Species"]},{id:"8",n:394,col:"#a47179",label:"moving bile and small molecules",terms:["Transport of Small Molecules","Basolateral Plasma Membrane (GO:0016323)","Recycling of Bile Acids and Salts"]},{id:"9",n:308,col:"#93909a",label:"how the body handles fat",terms:["Metabolism of Lipids","Metabolism","PPARA Activates Gene Expression"]},{id:"10",n:291,col:"#f9a86b",label:"detoxifying chemicals",terms:["Cellular Response to Chemical Stress","Metabolism","Biological Oxidations"]},{id:"11",n:266,col:"#fbb040",label:"folate and other vitamins",terms:["Metabolism of Folate and Pterines","Modified Amino Acid Transport (GO:0072337)","Folic Acid Transport (GO:0015884)"]},{id:"12",n:265,col:"#64a8c5",label:"nerve signals: adrenaline and similar",terms:["Amine Ligand-Binding Receptors","Adrenoceptors","Adenylate Cyclase-Activating Adrenergic Receptor Signaling Pathway (GO:0071880)"]},{id:"13",n:189,col:"#f15a29",label:"nerve signals: acetylcholine",terms:["Acetylcholine Receptor Activity (GO:0015464)","Acetylcholine Receptor Signaling Pathway (GO:0095500)","Muscarinic Acetylcholine Receptors"]},{id:"14",n:158,col:"#ffe6cb",label:"potassium channels",terms:["Potassium Ion Transmembrane Transport (GO:0071805)","Potassium Ion Transport (GO:0006813)","Voltage-Gated Potassium Channel Activity (GO:0005249)"]},{id:"15",n:140,col:"#c65d7d",label:"enzymes that break down alcohols and sugars",terms:["Metabolism","Oxidoreductase Activity, Acting on the Aldehyde or Oxo Group of Donors, NAD or NADP as Acceptor (GO:0016620)","Alcohol Dehydrogenase (NADP+) Activity (GO:0008106)"]},{id:"16",n:136,col:"#676267",label:"how the body clears drugs",terms:["Biological Oxidations","Drug ADME","Aspirin ADME"]},{id:"17",n:92,col:"#6b777e",label:"acetylcholine receptors",terms:["Muscarinic Acetylcholine Receptors","GPCR Sgnlng Pway, Coupled to Cyclic Nucleotide Second Messenger (GO:0007187)","GPCR Ligand Binding"]},{id:"18",n:91,col:"#c65d7d",label:"blood clotting",terms:["Formation of Fibrin Clot (Clotting Cascade)","Intrinsic Pathway of Fibrin Clot Formation","Gamma-carboxylated Protein Precursors Transport From the Endoplasmic Reticulum to Golgi Apparatus"]},{id:"19",n:53,col:"#f79d8d",label:"mixed",terms:[]},{id:"20",n:50,col:"#676267",label:"dopamine receptors",terms:["Amine Ligand-Binding Receptors","Dopamine Receptors","Class A 1 (Rhodopsin-like Receptors)"]}],clot:{members:[1322,8643,7415,1993,1988,8146,8148,8149,8144,8147,1987,1990,1991,1992,1994,1995,1997,1999,2000,7325,8640],four:[3407,2543,8147,1988]},countries:[{name:"Austria",lat:47.6,lon:14.1,air:[],water:[2211,2827,3705],risk:[3,290,1170.67,0.00215],pa:null,pw:[1.222,0.771,0.138]},{name:"Belgium",lat:50.6,lon:4.6,air:[1767,2622,2783,2784,2827,2879,2921,3005,3145,3414,3558,4955,5109,5320,6425],water:[883,1753,2211,3467,3705],risk:[20,944,1164.25,0.0242],pa:[0.904,0.391,0.0249],pw:[0.925,0.482,0.0651]},{name:"Bulgaria",lat:42.7,lon:25.3,air:[2211,2772,3705,5515,6078],water:[478,2570,2678,2695,2956,3065],risk:[11,634,1405.27,0.03878],pa:[0.792,0.175,0.019],pw:[0.719,0.27,0.0954]},{name:"Croatia",lat:45.2,lon:15.6,air:[2211,3705],water:[],risk:[2,260,639.5,0.00001],pa:[1.473,0.359,0.00112],pw:null},{name:"Cyprus",lat:35,lon:33.2,air:[],water:[],risk:null,pa:null,pw:null},{name:"Czechia",lat:49.8,lon:15.5,air:[1767,2663,2678,2963,3145,4134,5109,7630,8753],water:[907,1735,2663,7269],risk:[12,713,1481.5,0.01972],pa:[1.031,0.169,0.000797],pw:[1.158,0.204,0.00121]},{name:"Denmark",lat:56,lon:10,air:[],water:[],risk:null,pa:null,pw:null},{name:"Estonia",lat:58.7,lon:25.5,air:[2663,2772,2921,2956,3065],water:[],risk:[5,311,2175.4,0.01721],pa:[1.157,0.246,0.000728],pw:null},{name:"Finland",lat:62.5,lon:26,air:[3065,3558,6425,8753],water:[2969,8688],risk:[6,365,861.33,0.00441],pa:[1.346,0.27,0.000278],pw:[1.11,0.316,0.0403]},{name:"France",lat:46.6,lon:2.4,air:[1767,2279,2663,2678,2695,2784,2827,2879,2921,2956,2963,2969,3005,3065,3110,3145,4134,4801,4955,5109,5320,5515,6078,6425,7269,7469,7630,8753],water:[182,453,478,883,907,1767,2086,2089,2184,2211,2663,2678,2695,2710,2783,2827,2879,2921,2956,2963,2969,3065,3110,3143,3145,3558,3702,3705,3725,3856,4801,5320,8688],risk:[46,1112,1293.28,0.09326],pa:[0.948,0.316,0.00194],pw:[0.885,0.484,0.0161]},{name:"Germany",lat:51.1,lon:10.4,air:[2663,2678,2695,2710,2772,2784,2827,2921,2956,2963,2969,3005,3050,3065,4134,4801,4955,5109,5320,5515,6078,6425,7630,8753],water:[453,2549,2663,2695,2827,2956,2963,2969,3065,3467,3702],risk:[28,751,1457.07,0.07197],pa:[1.369,0.598,0.00355],pw:[1.403,0.313,0.000889]},{name:"Greece",lat:39.3,lon:22,air:[2211,2549,2663,2772,2963,2969,3065,3705,4134],water:[2599,2969],risk:[10,539,1779.7,0.02843],pa:[1.087,0.301,0.0144],pw:[1.102,0.239,0.00361]},{name:"Hungary",lat:47.2,lon:19.4,air:[2695,2710,3110,5515],water:[2879,4801],risk:[6,461,1342.5,0.01156],pa:[1.162,0.223,0.000561],pw:[1.162,0.177,0.000692]},{name:"Iceland",lat:64.9,lon:-18.6,air:[4955],water:[],risk:[1,387,516,0.00548],pa:[0.257,0.498,0.723],pw:null},{name:"Ireland",lat:53.2,lon:-8,air:[2772],water:[1730,2783,3050],risk:[4,354,2121,0.00782],pa:[0.834,0.18,0.0213],pw:[0.818,0.372,0.0672]},{name:"Italy",lat:42.8,lon:12.6,air:[2218,2622,2695,2783,2827,2921,2969,3005,3110,4134,4955,5109,5515,7630],water:[182,329,397,453,478,526,907,1730,1735,1754,1767,2086,2089,2100,2184,2218,2279,2540,2549,2570,2599,2622,2663,2668,2678,2695,2783,2784,2827,2862,2879,2921,2956,2963,2969,3050,3065,3083,3110,3145,3414,3467,3558,3702,3725,3856,4864,5234,5320,6432,7269],risk:[57,1082,1451.42,0.16203],pa:[1.536,0.519,0.00284],pw:[1.503,0.578,0.00427]},{name:"Latvia",lat:56.9,lon:24.9,air:[],water:[],risk:null,pa:null,pw:null},{name:"Lithuania",lat:55.3,lon:23.9,air:[],water:[883],risk:[1,795,967,0.00081],pa:null,pw:[0.92,0.949,0.521]},{name:"Luxembourg",lat:49.8,lon:6.1,air:[],water:[3143],risk:[1,146,1141,0.0006],pa:null,pw:[0.88,0.898,0.429]},{name:"Malta",lat:35.9,lon:14.4,air:[2211,3705],water:[3065,8753],risk:[4,327,930.75,0.00761],pa:[0.878,0.438,0.197],pw:[0.722,0.049,0.00497]},{name:"Netherlands",lat:52.2,lon:5.5,air:[1767,2678,2827,3005,6425,7630],water:[2279,3467,3702],risk:[9,466,1280.89,0.01026],pa:[1.185,0.222,0.0011],pw:[1.138,0.331,0.011]},{name:"Norway",lat:61,lon:9,air:[1730,3050,3467],water:[453,2921,3083,3143,3725,4864,5515,7469],risk:[11,441,923,0.00302],pa:[1.065,0.769,0.173],pw:[1.172,0.627,0.0311]},{name:"Poland",lat:52,lon:19.4,air:[2086,2211,2663,2678,2695,2710,2772,2784,2827,2956,2963,3065,3705,4134,5109,6078,6425,7630,8753],water:[453,478,2086,2663,2678,2784,2827,2921,2956,2963,2969,3467,3725,5320],risk:[26,634,1485.65,0.08203],pa:[0.549,0.174,0.0356],pw:[0.631,0.162,0.0107]},{name:"Portugal",lat:39.6,lon:-8,air:[2678,2969,3143,7469],water:[526,2549,2668,2678,2710,2879,2956,2963,3065,3143,3558,5320,8688],risk:[15,484,1528.73,0.02245],pa:[0.883,0.522,0.142],pw:[0.91,0.253,0.00432]},{name:"Romania",lat:45.9,lon:24.9,air:[2772,2783,2784,5515,6078],water:[478,2279,2695,2710,2784],risk:[9,525,1611.89,0.01667],pa:[0.548,0.169,0.0916],pw:[0.586,0.139,0.0373]},{name:"Serbia",lat:44,lon:20.9,air:[6078],water:[453,2218,2663,2678,2695,2879,2963,3065,3467],risk:[10,682,1659.6,0.04421],pa:[0.648,0.261,0.126],pw:[0.564,0.234,0.103]},{name:"Slovakia",lat:48.7,lon:19.7,air:[4955],water:[],risk:[1,387,516,0.00055],pa:[0.44,0.218,0.295],pw:null},{name:"Slovenia",lat:46.1,lon:14.8,air:[],water:[],risk:null,pa:null,pw:null},{name:"Spain",lat:40.2,lon:-3.6,air:[2211,2279,2622,2663,2678,2695,2772,2783,2784,2827,2956,2963,2969,3005,3065,3110,3705,4134,5109,5515,6078,7269,7630,8753],water:[397,453,478,526,907,2086,2211,2218,2279,2549,2622,2663,2668,2678,2695,2710,2783,2784,2827,2862,2956,2963,2969,2997,3083,3110,3145,3558,3702,3705,3856,4801,4864,5234,5320,6432,7269,8688],risk:[47,1057,1308.77,0.11652],pa:[0.954,0.175,0.00182],pw:[0.921,0.268,0.00695]},{name:"Sweden",lat:62,lon:15,air:[2570,3005],water:[2570,2599,2784,2827,3414,8688],risk:[7,587,1277.43,0.01647],pa:[1.006,0.455,0.0448],pw:[1.08,0.676,0.0606]},{name:"Switzerland",lat:46.8,lon:8.2,air:[],water:[],risk:null,pa:null,pw:null},{name:"United Kingdom",lat:54,lon:-2.5,air:[478,1767,2089,2211,2218,2279,2570,2695,2772,2879,2921,2956,2963,2969,3005,3050,3083,3110,3143,3145,3705,3725,4134,4801,4955,5109,5320,5515,6078,6425,7630,8753],water:[453,478,1767,2279,2549,2570,2599,2622,2663,2678,2695,2710,2784,2827,2862,2921,2956,2963,2969,2997,3050,3065,3083,3110,3143,3145,3414,3467,3702,3725,3856,4134,6432,8688],risk:[50,922,1234.42,0.19177],pa:[1.029,0.337,0.00623],pw:[1.108,0.239,0.00108]}],endrin:{close:[["Breast Carcinoma",-6.74,3],["Malignant neoplasm of breast",-6.62,3],["Mammary Neoplasms",-6.53,5],["ovarian neoplasm",-6.51,0],["Leukemia, Myelocytic, Acute",-6.22,0],["Colorectal Carcinoma",-6.12,0],["Malignant neoplasm of ovary",-6.02,0],["Status Epilepticus",-5.78,1]],gbd:{"Acute myeloid leukemia":[3.1493,0.9491],"Breast cancer":[3.8735,1.1317],"Colon and rectum cancer":[4.0513,1.1447],"Myelodysplastic, myeloproliferative, and other hematopoietic neoplasms":[5.4808,2.1696],"Ovarian cancer":[2.87,0.9735],"Pancreatic cancer":[3.89,1.1622],"Prostate cancer":[4.2604,0.9701]}},shared:["CASP3","TNF","CYP3A4","TP53","IL6","CYP1A1","ESR1","AR","CYP1A2","NR1I2","AHR","MYC","NR1I3","ESR2","PGR","CYP19A1","CYCS","SLC7A11","UGT1A1","ABCC3","CD86","CEBPB","SLC3A2","SLC7A5","MET","CA2","CXCL12","SAT1","NCOA2","THBS1","UGT1A8","APOE","TGFA","CDKN1C","PIM1","G0S2","CEBPD","GREB1","PRSS23","SULT1E1","DHRS3","GPER1","NRIP1","TNFRSF25","NME1","IGFBP6","IL4R","RBP1","KRT17","SLC6A6","OLFML3","RACK1","OLFM1","MEOX1","PLCB1","S1PR3","FOLR1","RBM24","ERP27","MFGE8","RAB20","ADAMTS9","CHAC2","MLPH","ASRGL1","CABLES1","EPB41L2","FOXD1","HES2","FOXJ1","ESPN","NGEF","PLXDC2","ITPK1","ANO1","GDPD5","MSMB","NRTN","DOK4","FAM107A","HAPLN3","KCNF1","KCNJ5","NIBAN2","ALPG","GALNT4","GALR2","CAPN9","CBFA2T3","WNT7A","ACKR2","ZMYND10"],sharedIx:[0,1,7,8,10,13,18,20,21,26,32,37,51,52,59,74,85,99,117,170,172,175,208,239,242,258,290,296,314,324,345,372,389,434,499,542,569,571,621,624,679,718,721,853,922,1008,1010,1043,1101,1309,1440,1446,1603,1801,1876,1884,1935,1967,2010,2185,2299,2428,2982,3190,3274,3284,3315,3326,3521,3899,4108,4167,4187,4952,5434,5526,5587,5594,5826,5842,6233,7969,7971,8033,8282,8905,9453,9890,9893,10335,12116,13265]};
const EXPO=(()=>{
 const F=typeof EXPO_FACTS!=='undefined'?EXPO_FACTS:require('./facts.js'),once=f=>{let v;return()=>(v===undefined?(v=f()):v);},A=(f,k)=>MODELS.arr(f,k),lines=u=>new TextDecoder().decode(u).split('\n');
 const colours={thread:'#f2c271',dew:'#dcebf5',bap:'#ff8a3c',caffeine:'#8fd3ff',limonene:'#ffe066',pill:'#f4f1ea',des:'#ff7f9f',zea:'#b79bff',ozone:'#79d2ff',asthma:'#ff9d7a',endrin:'#c3e35a',heparin:'#5fd6c2',ee:'#ff9ec4',dye:'#ffc45c',clobazam:'#9aa8ff',blood:'#c23a34',dna:'#e9c48f'};
 const FAM2=['#6fc3ee','#5f8fd0','#ff8a3c','#b9bcc4','#f0b357','#f7d98c','#d9745a','#c14f52','#f3e3c8','#b9627d','#8d9a6b','#7a6bb0'];
 const subs=once(()=>{
 const M=MODELS.meta('subs'),g=k=>A('subs',k),label=lines(g('label')),low=label.map(s=>s.toLowerCase()),net=g('net');
 return{N:M.N,NN:M.NN,label,net,at:i=>[net[3*i]/32767,net[3*i+1]/32767,net[3*i+2]/32767],fam:g('fam'),cls:g('cls'),comm:g('comm'),mid:g('mid'),fine:g('fine'),pat:g('pat'),haz:g('haz'),ngenes:g('ngenes'),nppi:g('nppi'),maxdeg:g('maxdeg'),deg:g('deg'),near:g('near'),close:g('close'),links:g('links'),lw:g('lw'),
 partners(i,n=12){const L=this.links,w=this.lw,o=[];for(let k=0;k<L.length&&o.length<n;k+=2)if(L[k]===i||L[k+1]===i)o.push([L[k]===i?L[k+1]:L[k],w[k/2]/255]);return o;},
 find(q,n=20){q=String(q||'').trim().toLowerCase();if(!q)return[];const full=more.names,o=[];for(let i=0;i<M.N;i++)if(low[i].includes(q)||(full&&full[i].toLowerCase().includes(q)))o.push(i);const r=i=>(low[i]===q?0:low[i].startsWith(q)?1:2),N=this.ngenes;return o.sort((a,b)=>r(a)-r(b)||N[b]-N[a]||a-b).slice(0,n);}};
 });
 const genes=once(()=>{
 const M=MODELS.meta('genes'),g=k=>A('genes',k),sym=lines(g('sym')),off=g('off'),gene=g('gene'),ix=new Map(sym.map((s,i)=>[s,i]));
 return{G:M.G,sym,chr:g('chr'),pos:g('pos'),nsub:g('nsub'),g2p:g('g2p'),names:M.chr,len:M.len,cen:M.cen,ix,of:s=>gene.subarray(off[s],off[s+1]),
 touching(k){const o=[];for(let s=0;s+1<off.length;s++)for(let j=off[s];j<off[s+1];j++)if(gene[j]===k){o.push(s);break;}return o;}};
 });
 const web=once(()=>{const M=MODELS.meta('web'),g=k=>A('web',k),sym=lines(g('sym'));return{P:M.P,web:M.web,first:M.first,hub:M.hub,lone:M.lone,sym,ix:new Map(sym.map((s,i)=>[s,i])),deg:g('deg'),turn:g('turn'),ang:g('ang'),links:g('links'),stepHub:g('stepHub'),stepLone:g('stepLone'),pat:k=>g('pat').subarray(M.patOff[k],M.patOff[k+1]),patSub:M.patSub,asthma:g('asthma'),ozone:g('ozone'),pathN:g('pathN'),path:g('path'),harm:g('harm')};});
 const more={names:null,dis:null,ask(){
 if(!this.names&&MODELS.prep('more/names'))this.names=lines(A('more/names','full'));
 if(!this.dis&&MODELS.prep('more/dis')){const g=k=>A('more/dis',k),name=lines(g('name')),off=g('off'),gene=g('gene'),cs=g('cs'),cd=g('cd'),cz=g('cz'),cc=g('cc'),low=name.map(s=>s.toLowerCase()),near=g('near'),by=(key,v,n)=>{const o=[];for(let j=0;j<key.length;j++)if(key[j]===v)o.push({s:cs[j],d:cd[j],z:cz[j]/100,cit:cc[j]});return o.sort((a,b)=>a.z-b.z).slice(0,n);};
 this.dis={D:name.length,name,near,genes:d=>gene.subarray(off[d],off[d+1]),ofSub:(s,n=12)=>by(cs,s,n),ofDis:(d,n=12)=>by(cd,d,n),pair:(s,d)=>{for(let j=0;j<cs.length;j++)if(cs[j]===s&&cd[j]===d)return{z:cz[j]/100,cit:cc[j]};return null;},find:(q,n=12)=>{q=String(q||'').trim().toLowerCase();if(!q)return[];const o=[];for(let d=0;d<name.length;d++)if(low[d].includes(q))o.push(d);return o.sort((a,b)=>(low[a]===q?0:low[a].startsWith(q)?1:2)-(low[b]===q?0:low[b].startsWith(q)?1:2)||near[b]-near[a]).slice(0,n);}};}
 return!!(this.names&&this.dis);
 }};
 const join={
 three:{limonene:{at:[-.52,.10,.10],r:.17},bap:{at:[0,.24,.18],r:.21},caffeine:{at:[.52,.06,.10],r:.17},view:[0,6,2.6,0,.1,0]},
 bap:{at:[0,0,0],r:.30,view:[18,14,2.3,0,0,0]},
 gene:{at:[0,0,0],view:[0,6,1.7,0,0,0]},
 pair:{des:{at:[-.55,.30,.25],r:.20},zea:{at:[.55,.30,.25],r:.20},view:[0,8,2.7,0,.05,0]},
 four:{heparin:{at:[-.66,.52,.2],r:.24},ee:{at:[-.2,.62,.2],r:.17},dye:{at:[.24,.62,.2],r:.18},clobazam:{at:[.64,.52,.2],r:.15},view:[0,6,2.9,0,.12,0]},
 drop:{at:[0,.06,.1],r:.05,view:[0,4,2.2,0,.06,0]},
 ozone:{at:[0,.05,.55],r:.13,view:[0,6,2.6,0,0,0]},
 sun:{at:[-.75,.62,-.35],view:[0,10,3.2,0,.1,0]},
 };
 return{facts:F.facts,ids:F.ids,fams:F.fams.map((f,i)=>Object.assign({},f,{col:FAM2[i]})),groups:F.groups,clot:F.clot,countries:F.countries,endrin:F.endrin,shared:F.shared,sharedIx:F.sharedIx,colours,pats:['#ff8a5c','#ffd166','#7fd0c0','#8f9ac4'],subs,genes,web,more,join,lines};
})();
const FX=(()=>{
 const v1=x=>({value:x}),v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const hex=h=>(Array.isArray(h)?h:[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
 const toLin=v=>(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));
 const lin=h=>hex(h).map(toLin);
 const curve=c=>{const q=6.2*c;return c*(q+.5)/(c*(q+1.7)+.06);};
 const uncurve=v=>{v=Math.min(v,.985);const a=6.2*(1-v),b=.5-1.7*v;return(-b+Math.sqrt(b*b+.24*a*v))/(2*a);};
 const back=h=>hex(h).map(uncurve);
 const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
 const KEY=norm([-.62,.66,.58]);
 const BOXES=[
 {at:KEY,up:[.3,1,0],w:.46,h:.62,c:[3.1,2.72,2.28],soft:.05,hot:.55},
 {at:norm([.86,.22,-.52]),up:[0,1,0],w:.085,h:1.25,c:[4.6,6.0,8.2],soft:.025,hot:.15},
 {at:norm([-.93,.12,-.36]),up:[0,1,.1],w:.05,h:.95,c:[2.1,2.3,2.7],soft:.03,hot:.1},
 {at:norm([.12,1,-.16]),up:[1,0,0],w:.42,h:.95,c:[.62,.70,.84],soft:.12,hot:.3},
 {at:norm([.62,.1,.78]),up:[0,1,0],w:.30,h:.62,c:[.26,.25,.27],soft:.22,hot:0},
 ];
 for(const b of BOXES){const d=b.up[0]*b.at[0]+b.up[1]*b.at[1]+b.up[2]*b.at[2];b.V=norm(b.up.map((x,i)=>x-d*b.at[i]));const a=b.at,v=b.V;b.U=[v[1]*a[2]-v[2]*a[1],v[2]*a[0]-v[0]*a[2],v[0]*a[1]-v[1]*a[0]];}
 const erf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.47047*x);return s*(1-((.7478556*t-.0958798)*t+.3480242)*t*Math.exp(-x*x));};
 const box1=(x,h,s)=>.5*(erf((x+h)/s)-erf((x-h)/s));
 const O=[0,0,0];
 function studio(x,y,z,rough,noKey){
 const a=rough*rough,wide=.04+.9*a;
 const e=.5+.5*Math.max(-1,Math.min(1,y/(.12+a))),hz=Math.exp(-y*y/(.05+a*.5));
 O[0]=.050+(.030-.050)*e+.030*hz;O[1]=.046+(.040-.046)*e+.032*hz;O[2]=.052+(.062-.052)*e+.040*hz;
 for(let i=noKey?1:0;i<BOXES.length;i++){
 const b=BOXES[i],n=x*b.at[0]+y*b.at[1]+z*b.at[2];
 if(n<.02-.3*a)continue;
 const m=Math.max(n,.12),p=(x*b.U[0]+y*b.U[1]+z*b.U[2])/m,q=(x*b.V[0]+y*b.V[1]+z*b.V[2])/m,s=b.soft+wide;
 let k=box1(p,b.w,s)*box1(q,b.h,s)*Math.min(1,Math.max(0,(n-(.02-.3*a))/.2));
 if(k<1e-4)continue;
 k*=1-b.hot+2*b.hot*Math.exp(-(p*p/(b.w*b.w)+q*q/(b.h*b.h))*.9/(1+3*a));
 O[0]+=b.c[0]*k;O[1]+=b.c[1]*k;O[2]+=b.c[2]*k;
 }
 return O;
 }
 const SIZE=128,TOP=5;
 const FACE=[(s,t)=>[1,-t,-s],(s,t)=>[-1,-t,s],(s,t)=>[s,1,t],(s,t)=>[s,-1,-t],(s,t)=>[s,-t,1],(s,t)=>[-s,-t,-1]];
 function*studioMap(){
 const half=THREE.DataUtils.toHalfFloat,levels=[];
 for(let l=0,n=SIZE;n>=1;l++,n>>=1){
 const faces=[];
 for(let f=0;f<6;f++){
 const d=new Uint16Array(n*n*4);
 for(let j=0,k=0;j<n;j++){
 for(let i=0;i<n;i++,k+=4){const v=norm(FACE[f]((2*i+1)/n-1,(2*j+1)/n-1)),c=studio(v[0],v[1],v[2],Math.min(1,l/TOP));d[k]=half(c[0]);d[k+1]=half(c[1]);d[k+2]=half(c[2]);d[k+3]=15360;}
 if(n>32&&j%16===15)yield 0;
 }
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.needsUpdate=true;faces.push(t);
 }
 levels.push(faces);yield 0;
 }
 const c=new THREE.CubeTexture(levels[0]);c.format=THREE.RGBAFormat;c.type=THREE.HalfFloatType;c.generateMipmaps=false;c.flipY=false;
 c.mipmaps=levels.slice(1).map(image=>({image}));c.minFilter=THREE.LinearMipmapLinearFilter;c.magFilter=THREE.LinearFilter;c.needsUpdate=true;c.name='fx studio';
 return c;
 }
 const SH=(()=>{
 const s=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],N=1500;
 for(let i=0;i<N;i++){const y=1-(2*i+1)/N,r=Math.sqrt(1-y*y),a=i*2.399963,d=[r*Math.cos(a),y,r*Math.sin(a)],c=studio(d[0],d[1],d[2],.25,true);for(let k=0;k<3;k++){s[k][3]+=.72*c[k]/N;for(let j=0;j<3;j++)s[k][j]+=1.44*c[k]*d[j]/N;}}
 return s;
 })();
 const u={
 uEnv:v1(null),uGrain:v1(null),uFin:v1(1),uAR:v1(0),uT:v1(0),uKey:v3(...KEY),uKeyC:v3(1.02,.93,.80),
 uShR:v4(...SH[0]),uShG:v4(...SH[1]),uShB:v4(...SH[2]),
 uTop:v3(.004,.006,.011),uLow:v3(.003,.003,.005),uPool:v3(.018,.022,.034),uPoolD:v4(0,0,-1,7),uPx:v1(400),uNear:v1(1),uSeat:v3(0,0,4),uJoin:v1(0),
 };
 const SHARED=`
uniform highp mat4 uS, uSI; uniform highp vec4 uGain, uFogK, uPoolD, uShR, uShG, uShB; uniform highp vec3 uKey, uKeyC, uTop, uLow, uPool; uniform highp float uA, uFin, uAR, uT, uPx, uNear, uAlone, uOther;
vec3 fxCurve(vec3 c) { c = max(c, vec3(0.0)); vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }
vec3 fxBack(vec3 d) { return mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); }
`;
 const VSHARED=`
uniform highp vec3 uSeat; vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
float fxFog(float d) { float x = max(d * uNear - uFogK.x, 0.0) * uFogK.y; return exp2(-x * sqrt(x)); }
vec3 fxTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 fxOct(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t); return normalize(n); }
uniform highp float uBehind; vec4 fxClip(vec3 P) { vec4 c = projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); c.z += uBehind * (c.w - c.z); return c; }
float fxWide(vec4 c) { return max(c.w, 0.01) / (uPx * projectionMatrix[1][1]); }
`;
 const LIGHT=`
struct Mat { vec3 col; float rough, metal, coat, open, sun, thin, wrap; vec3 emi; vec3 n; };
uniform highp samplerCube uEnv;
vec3 fxLight(Mat m, vec3 V) {
float nv = clamp(dot(m.n, V), 0.0, 1.0), nk = dot(m.n, uKey), a = m.rough;
float w = m.wrap; vec3 k3 = clamp((vec3(nk) + w * vec3(1.0, 0.45, 0.3)) / (1.0 + w * vec3(1.0, 0.45, 0.3)), 0.0, 1.0);
vec4 n1 = vec4(m.n, 1.0);
vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), dc = m.col * (1.0 - m.metal);
vec3 open = m.open / (1.0 - 0.85 * (1.0 - m.open) * min(m.col, vec3(0.9)));
vec3 c = dc * (uKeyC * k3 * (m.sun * uGain.x) + all * open * uGain.y);
vec3 R = 2.0 * dot(m.n, V) * m.n - V;
float seen = clamp(m.open * 1.25 + (nv - 1.0) * (1.0 - m.open), 0.0, 1.0) * mix(m.sun, 1.0, 0.55);
vec4 r = a * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
float f = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * f + r.zw;
c += textureLod(uEnv, R, a * ${TOP}.0).rgb * (mix(vec3(0.04), m.col, m.metal) * ab.x + ab.y) * (seen * uGain.z);
#ifdef FX_COAT
{ float e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; c = c * (1.0 - fr * m.coat) + textureLod(uEnv, R, 0.35).rgb * (fr * m.coat * seen * uGain.z); }
#endif
#ifdef FX_THIN
{ float t = clamp(dot(V, -uKey) * 0.5 + 0.5, 0.0, 1.0); c += sqrt(max(m.col, 0.0)) * m.col * uKeyC * (m.thin * (0.15 + 0.85 * t * t) * uGain.x); }
#endif
return (c + m.emi) * uGain.w;
}
`;
 const VMESH=`
#ifdef FX_PACK
attribute vec2 aN; attribute vec4 aCol, aBake; uniform vec3 uBox0, uBox1;
#else
#ifdef FX_VCOL
attribute vec3 color;
#endif
#ifdef FX_VMAT
attribute vec4 aMat;
#endif
#endif
#ifdef FX_COPY
attribute vec4 iPos, iQuat, iTint;
#endif
#ifdef FX_UV
attribute vec2 aUv;
varying vec2 vUv;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK;
#endif
varying vec3 vP, vV, vN, vBk; varying vec4 vCol, vBake; varying float vOn;
uniform vec3 uCol; uniform vec2 uRM;
FX_HEAD
void main() {
#ifdef FX_PACK
vec3 p = uBox0 + position * uBox1, n = fxOct(aN); vCol = vec4(aCol.rgb * aCol.rgb * uCol, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, uRM.y);
#else
vec3 p = position, n = normal; vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0, 0.0, uRM.y);
#ifdef FX_VCOL
vCol.rgb *= color;
#endif
#ifdef FX_VMAT
vCol.a = aMat.x; vBake = vec4(aMat.z, aMat.w, 0.0, aMat.y);
#endif
#endif
float on = 1.0; vec4 tint = vec4(1.0), at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0);
#ifdef FX_COPY
at = iPos; q = iQuat; tint = vec4(iTint.rgb * iTint.rgb, iTint.a);
#endif
#ifdef FX_UV
vUv = aUv;
#endif
FX_MOVE
vCol.rgb *= tint.rgb;
#ifdef FX_GRAIN
vL = FX_GPOS * (FX_GSIZE); vec3 an = abs(FX_GNOR); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, uGrainK.w);
vec3 g1 = ax < 0.5 ? vec3(0.0, 1.0, 0.0) : ax < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), g2 = ax < 0.5 ? vec3(0.0, 0.0, 1.0) : ax < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
#endif
#ifdef FX_COPY
p = at.xyz + fxTurn(q, p * at.w); n = fxTurn(q, n);
#ifdef FX_GRAIN
g1 = fxTurn(q, g1); g2 = fxTurn(q, g2);
#endif
#endif
mat4 W = uSI * modelMatrix;
#ifdef USE_INSTANCING
W = W * instanceMatrix;
#endif
mat3 A = mat3(W); vec3 s2 = vec3(dot(A[0], A[0]), dot(A[1], A[1]), dot(A[2], A[2]));
vP = (W * vec4(p, 1.0)).xyz; vN = normalize(A * (n / max(s2, vec3(1e-12))));
#ifdef FX_GRAIN
vGA = normalize(A * g1) * -uGrainK.y; vGB = normalize(A * g2) * -uGrainK.y;
#endif
vec3 eye = fxEye(); vV = eye - vP; float d = length(vV);
vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(d), uFogK.z);
FX_LAST
gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FMESH=`
varying vec3 vP, vV, vN, vBk; varying vec4 vCol, vBake; varying float vOn;
uniform vec3 uEmi; uniform vec4 uMore;
#ifdef FX_UV
varying vec2 vUv;
#endif
#ifdef FX_MAP
uniform sampler2D uMap;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK, uGrainC; uniform highp sampler2DArray uGrain;
#endif
FX_HEAD
void main() {
vec3 V = normalize(vV); Mat m;
m.col = vCol.rgb; m.rough = vCol.a; m.open = vBake.x; m.sun = vBake.y; m.thin = vBake.z * uMore.y; m.metal = vBake.w; m.coat = uMore.x; m.wrap = uMore.z; m.emi = uEmi;
#ifdef FX_GRAIN
vec4 g = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK.x, vGx.y));
m.n = normalize(vN + vGA * (g.x - 0.5) + vGB * (g.y - 0.5)); m.col *= 1.0 + uGrainC.x * (g.z - 0.5); m.rough += uGrainC.y * (g.w - 0.5);
#else
m.n = normalize(vN);
#endif
#ifdef FX_BOTH
if (!gl_FrontFacing) m.n = -m.n;
#endif
#ifdef FX_MAP
{ vec3 t = texture2D(uMap, vUv).rgb; m.col *= t * t; }
#endif
FX_BODY
m.rough = clamp(m.rough, 0.04, 1.0);
vec3 c = fxLight(m, V);
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);
}
`;
 const FGLASS=FMESH.replace(/m\.rough = clamp[\s\S]*$/,`
float nv = abs(dot(m.n, V)), e = 1.0 - nv, e2 = e * e, fr = 0.04 + 0.96 * e2 * e2 * e; vec3 R = 2.0 * dot(m.n, V) * m.n - V;
float a = clamp(mix(uMore.x, uMore.y, e2 * e) , 0.0, 1.0); vec4 n1 = vec4(m.n, 1.0);
vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) + uKeyC * 0.25;
vec3 c = m.col * all * a + textureLod(uEnv, R, m.rough * ${TOP}.0).rgb * (fr * uMore.z) + m.emi * (e2 + 0.1);
c *= uGain.w; vec3 o = fxFin(c); a = clamp(a + fr * 0.6 * uMore.z, 0.0, 1.0);
gl_FragColor = vec4(o, a) * vOn;
}
`);
 const FFLOOR=`
varying vec3 vP, vV, vN, vBk; varying vec4 vCol, vBake; varying float vOn; uniform vec3 uEmi; uniform vec4 uMore;
FX_HEAD
void main() {
vec3 V = normalize(vV); float e = 1.0 - clamp(V.y, 0.0, 1.0), k = vBake.z * (1.0 - uMore.w); vec3 R = vec3(-V.x, V.y, -V.z);
vec3 c = vCol.rgb * (uKeyC * (max(uKey.y, 0.0) * vBake.y * uGain.x) + vec3(dot(uShR, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShG, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShB, vec4(0.0, 1.0, 0.0, 1.0))) * (vBake.x * uGain.y));
c += textureLod(uEnv, R, vCol.a * ${TOP}.0).rgb * ((0.04 + 0.5 * e * e * e * e * e) * vBake.x * uMore.x);
FX_BODY
c *= uGain.w;
gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn) : vec4(fxFin(mix(vBk, c + vBk * (1.0 - k), k * vOn)), 1.0);
}
`;
 function of(set){
 if(set.fx)return set.fx;
 const f=set.fx={uS:v1(new THREE.Matrix4()),uSI:v1(new THREE.Matrix4()),uGain:v4(1,1,1,1),uFogK:v4(3,0,1,0),uA:set.uA,uAlone:v1(1),uOther:v1(0),uBehind:{get value(){return front.set&&front.set!==set&&front.set.group.visible&&u.uFin.value>.5? .99:0;},set value(v){}},
 gain(key,fill=1,shine=1,exposure=1){f.uGain.value.set(key,fill,shine,exposure);return f;},fog(near,per){f.uFogK.value.x=near;f.uFogK.value.y=per;return f;}};
 const up=set.group.updateMatrixWorld;
 set.group.updateMatrixWorld=function(force){up.call(this,force);f.uS.value.copy(this.matrixWorld);f.uSI.value.copy(this.matrixWorld).invert();};
 return f;
 }
 const mark=(t,name,by)=>t.split(name).join(by||'');
 function shader(set,kind,vs,fs,o,own,def){
 if(!u.uEnv.value)while(!prep()){}
 const f=of(set),U=Object.assign({},u,{uS:f.uS,uSI:f.uSI,uGain:f.uGain,uFogK:f.uFogK,uAlone:f.uAlone,uOther:f.uOther,uBehind:f.uBehind,uA:set.uA},own,o.uniforms);
 if(typeof K!=='undefined'&&K.U)U.uPx=K.U.uPx;
 vs=SHARED+VSHARED+mark(mark(mark(mark(vs,'FX_HEAD',o.head),'FX_MOVE',o.move),'FX_LAST',o.last),'FX_GSIZE',o.grainOf||'1.0').split('FX_GPOS').join(o.grainAt||'p').split('FX_GNOR').join(o.grainBy||'n');
 fs=SHARED+LIGHT+mark(mark(fs,'FX_HEAD',(o.head||'')+'\n'+(o.fhead||'')),'FX_BODY',o.body);
 const m=new THREE.ShaderMaterial({name:'fx-'+kind,defines:Object.assign({},def,o.defines),uniforms:U,vertexShader:vs,fragmentShader:fs});
 m.toneMapped=false;set.mats.push(m);
 return m;
 }
 function meshDefs(o){
 const g=o.geo,A=g?g.attributes:{},d={};
 if(A.aN)d.FX_PACK=1;else{if(A.color)d.FX_VCOL=1;if(A.aMat)d.FX_VMAT=1;}
 if(A.iPos)d.FX_COPY=1;
 if(A.aUv&&(o.map||o.uv))d.FX_UV=1;
 if(o.map)d.FX_MAP=1;
 if(o.side===THREE.DoubleSide)d.FX_BOTH=1;
 if(o.coat)d.FX_COAT=1;
 if(o.thin)d.FX_THIN=1;
 if(o.grain)d.FX_GRAIN=1;
 return d;
 }
 function meshOwn(o){
 const g=o.geo,b=(g&&g.userData.box)||[[0,0,0],[1,1,1]],gr=o.grain||{},c=o.col===undefined?[1,1,1]:lin(o.col),e=o.emi||[0,0,0];
 const U={uCol:v3(...c),uRM:v1(new THREE.Vector2(o.rough===undefined? .5:o.rough,o.metal||0)),uEmi:v3(...e),uMore:v4(o.coat||0,o.thin||0,o.wrap||0,0),uBox0:v3(...b[0]),uBox1:v3(...b[1])};
 if(o.map)U.uMap=v1(o.map);
 if(o.grain){U.uGrainK=v4(gr.scale||3,gr.bump===undefined? .5:gr.bump,0,gr.tile||0);U.uGrainC=v4(gr.col||0,gr.rough||0,0,0);}
 return U;
 }
 function solid(set,o={}){
 const m=shader(set,'solid',VMESH,FMESH,o,meshOwn(o),meshDefs(o));
 m.side=o.side===undefined?THREE.FrontSide:o.side;m.blending=THREE.NoBlending;
 return m;
 }
 function glass(set,o={}){
 const U=meshOwn(o);U.uMore.value.set(o.cover===undefined? .04:o.cover,o.edge===undefined? .35:o.edge,o.shine===undefined?1:o.shine,0);
 const m=shader(set,'glass',VMESH,FGLASS,o,U,Object.assign(meshDefs(o),{FX_BOTH:1}));
 m.side=o.side===undefined?THREE.FrontSide:o.side;
 return over(m);
 }
 function over(m){m.transparent=true;m.depthWrite=false;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendEquation=THREE.AddEquation;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;return m;}
 function add(m){
 m.transparent=true;m.depthWrite=false;m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;
 Object.defineProperty(m,'blendDst',{configurable:true,enumerable:true,get:()=>(u.uFin.value>.5?THREE.OneMinusSrcColorFactor:THREE.OneFactor),set(){}});
 return m;
 }
 const floor=inSlices(function*(set,o={}){
 const R=o.r||2.2;if(late())yield;const nr=o.rings||40;if(late())yield;const ns=o.sectors||72;if(late())yield;const P=[];if(late())yield;const S=[];if(late())yield;const I=[];if(late())yield;const sh=o.shade||(()=>[1,1]);if(late())yield;const po=o.pool||((x,z)=>{const q=Math.min(1,Math.hypot(x,z)/R),k=1-q*q;return k*k*k;});if(late())yield;
 for(let i=0;i<=nr;i++){if(late())yield;for(let j=0;j<ns;j++){if(late8())yield;const r=R*Math.pow(i/nr,1.35),a=j/ns*Math.PI*2,x=r*Math.cos(a),z=r*Math.sin(a),s=sh(x,z);P.push(x,0,z);S.push(Math.max(0,s[0])*255,Math.max(0,s[1])*255,Math.max(0,po(x,z))*255,0);if(i<nr){const b=i*ns+j,c=i*ns+(j+1)%ns;I.push(b,c,b+ns,c,c+ns,b+ns);}}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===1?1:0)),3));if(late())yield;g.setAttribute('aSh',new THREE.BufferAttribute(new Uint8Array(S),4,true));if(late())yield;g.setIndex(I);if(late())yield;
 const U=meshOwn(Object.assign({rough:.45},o));if(late())yield;U.uMore.value.set(o.gloss===undefined?1:o.gloss,0,0,0);if(late())yield;
 const m=shader(set,'floor',VMESH.replace('FX_LAST','vBake = aSh; FX_LAST'),FFLOOR,Object.assign({},o,{head:'FX_VONLY\n'+(o.head||'')}),U,{});if(late())yield;
 m.vertexShader=m.vertexShader.replace('FX_VONLY','attribute vec4 aSh;');if(late())yield;m.fragmentShader=m.fragmentShader.replace('FX_VONLY','');if(late())yield;
 over(m);if(late())yield;Object.defineProperty(m,'transparent',{configurable:true,get:()=>u.uAR.value>.5,set(){}});if(late())yield;Object.defineProperty(m,'depthWrite',{configurable:true,get:()=>u.uAR.value<.5,set(){}});if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,m));if(late())yield;e.position.y=o.y||0;if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=40;if(late())yield;
 return e;
 });
 const quad=(()=>{const a=[],ix=[0,1,2,2,1,3];for(const y of[-1,1])for(const x of[-1,1])a.push(x,y,0);return{a,ix};})();
 function instanced(n,corners,index,attrs,own={}){
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));g.setIndex(index);g.instanceCount=n;
 for(const[k,w,byte]of attrs){const a=new THREE.InstancedBufferAttribute(own[k]||(byte?new Uint8Array(n*w):new Float32Array(n*w)),w,!!byte);g.setAttribute(k,a);}
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 return g;
 }
 const holder=(g,m,order)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;if(order)e.renderOrder=order;const A=g.attributes;e.at={};for(const k in A)if(k!=='position')e.at[k]=A[k].array;e.sent=()=>{for(const k in A)if(k!=='position')A[k].needsUpdate=true;return e;};return e;};
 const VBEAD=`
attribute vec4 iPos, iCol, iAux; varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, shade = iAux.x, on = 1.0;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
vec4 c0 = fxClip(P); float px = fxWide(c0), least = uBead.x * px, big = max(r, least); vPxr = big / px;
float grow = min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) * (1.0 + 0.6 / vPxr);
vQ = position.xy * grow; vN = X * vQ.x + Y * vQ.y; vF = F; vP = P + vN * big; vV = eye - vP; vCol = vec4(col, lit); vSh = shade;
float thinned = (r * r) / (big * big);
vBk = fxBack(normalize(mat3(uS) * -E)); vOn = uA * mix(1.0, fxFog(d), uFogK.z) * mix(thinned, 1.0, 0.35 * lit);
FX_LAST
vec4 c1 = fxClip(vP), c2 = fxClip(P + F * min(r, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;
#ifdef FX_SPLIT
{ bool far = vPxr < 4.0;
#ifdef FX_FAR
if (!far) on = 0.0;
#else
if (far) on = 0.0;
#endif
vLit = vec3(0.0);
if (on > 0.5 && vPxr < 9.0) { Mat m; vec2 h = position.xy * 0.78; m.n = normalize(X * h.x + Y * h.y + F * 0.72); m.col = col; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = shade; m.sun = shade; m.thin = uBead2.x; m.wrap = uBead2.y; m.emi = col * (lit * 0.82 * uBead2.z); vLit = fxLight(m, F); } }
#endif
gl_Position = on > 0.5 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FFAR=`
varying vec3 vP, vV, vN, vF, vBk, vLit; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
void main() {
float a = clamp((1.0 - length(vQ)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
#ifdef FX_ADDS
if (uAR < 0.5) { if (dot(vLit, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(vLit * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
gl_FragColor = uAR > 0.5 ? vec4(fxFin(vLit), vOn * a) : vec4(fxFin(mix(vBk, vLit, vOn)), a);
}
`;
 const FBEAD=`
varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
float q = dot(vQ, vQ), a = clamp((1.0 - sqrt(q)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
float z = sqrt(max(1.0 - q, 0.0)); vec3 N = normalize(vN + vF * (z + 0.02)), V = normalize(vV); Mat m;
m.col = vCol.rgb; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = vSh; m.sun = vSh; m.thin = uBead2.x; m.wrap = uBead2.y; m.n = N;
m.emi = vCol.rgb * (vCol.a * (0.35 + 0.65 * z) * uBead2.z);
FX_BODY
vec3 c = fxLight(m, V);
#ifdef FX_SPLIT
c = mix(vLit, c, smoothstep(4.0, 9.0, vPxr));
#endif
#ifdef FX_ADDS
if (uAR < 0.5) { if (dot(c, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(c * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a);
#ifdef FX_DEEP
gl_FragDepth = gl_FragCoord.z;
#endif
}
`;
 function lay(m,f){
 m.blendEquation=THREE.AddEquation;m.blendSrc=m.blendSrcAlpha=THREE.OneFactor;m.blendDst=m.blendDstAlpha=THREE.OneMinusConstantAlphaFactor;m.blendColor=new THREE.Color(0,0,0);
 Object.defineProperty(m,'blending',{configurable:true,enumerable:true,get:()=>(u.uAR.value>.5||f.uAlone.value>.999?THREE.NoBlending:THREE.CustomBlending),set(){}});
 Object.defineProperty(m,'transparent',{configurable:true,enumerable:true,get:()=>u.uAR.value<.5&&f.uAlone.value<=.999,set(){}});
 Object.defineProperty(m,'blendAlpha',{configurable:true,enumerable:true,get:()=>f.uAlone.value,set(){}});
 }
 function beads(set,n,o={}){
 const g=instanced(n,quad.a,quad.ix,[['iPos',4],['iCol',4,1],['iAux',4,1]]);g.attributes.iAux.array.fill(255);
 const d={};if(o.coat)d.FX_COAT=1;if(o.thin)d.FX_THIN=1;
 const split=!o.body&&!o.deep&&o.split!==false;if(split)d.FX_SPLIT=1;if(o.adds)d.FX_ADDS=1;
 const own={uBead:v4(o.minPx===undefined? .8:o.minPx,o.rough===undefined? .35:o.rough,o.metal||0,o.coat||0),uBead2:v4(o.thin||0,o.wrap||.15,o.glow===undefined?1.6:o.glow,0)};
 const m=shader(set,'beads',split?LIGHT+VBEAD:VBEAD,FBEAD,o,own,d);m.blending=THREE.NoBlending;m.alphaToCoverage=true;
 const e=holder(g,m,o.adds?Math.max(59,o.order||0):o.order);if(o.adds)lay(m,of(set));if(!split)return e;
 const f=shader(set,'beads-far',LIGHT+VBEAD,FFAR,o,own,Object.assign({FX_FAR:1},d));f.uniforms=m.uniforms;f.blending=THREE.NoBlending;f.alphaToCoverage=true;if(o.adds)lay(f,of(set));
 const w=new THREE.Mesh(g,f);w.frustumCulled=false;w.renderOrder=e.renderOrder;w.name='far';e.add(w);return e;
 }
 const VLINK=`
attribute vec4 iA, iB, iCol, iAux; varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse; uniform float uGrow;
#ifdef FX_BENT
attribute vec3 iTa, iTb;
#endif
FX_HEAD
void main() {
vec3 A = iA.xyz, B = iB.xyz, col = iCol.rgb * iCol.rgb; float k = position.x * 0.5 + 0.5, light = iCol.a * uLine.y; vec2 w2 = vec2(iA.w, iB.w), s2 = iAux.xy;
#ifdef FX_BENT
vec3 Ta = iTa, Tb = iTb;
#else
vec3 Ta = B - A, Tb = Ta;
#endif
FX_MOVE
{ float sA = s2.x, sB = max(s2.y, s2.x + 1e-4), e = clamp((uGrow * 1.0001 - sA) / (sB - sA), 0.0, 1.0); if (uGrow < 1.0) { B = mix(A, B, e); s2.y = mix(sA, sB, e); if (e <= 0.0) light = 0.0; } }
mat4 W = uSI * modelMatrix; float s = mix(s2.x, s2.y, k), w = mix(w2.x, w2.y, k) * length(W[0].xyz);
vec3 P = (W * vec4(mix(A, B, k), 1.0)).xyz, T = mat3(W) * mix(Ta, Tb, k), eye = fxEye(), E = eye - P; float d = length(E);
float px = fxWide(fxClip(P)), wide = max(min(w, uLine.w * px), uLine.x * px); vec3 side = cross(E, T); side /= max(length(side), 1e-6);
light *= min(w / wide, 1.0) * uA * mix(1.0, fxFog(d), uFogK.z);
P += side * (wide * position.y);
vX = vec3(position.y, s, iAux.z); vC = col * light * uGain.w;
FX_LAST
gl_Position = light > 1e-4 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FLINK=`
varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse;
FX_HEAD
void main() {
float x = max(1.0 - vX.x * vX.x, 0.0), g = x * x; vec3 c = vC;
#ifdef FX_CORE
if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + 0.8 * (1.0 - uAlone)) discard;
#endif
#ifdef FX_PULSE
{ float p = fract(vX.y * uPulse.y - uT * uPulse.x + vX.z) - 0.5; c *= 1.0 + uPulse.w * exp2(-p * p * uPulse.z); }
#endif
FX_BODY
c = c * g + vec3(dot(c, vec3(0.3, 0.5, 0.2))) * (uLine.z * g * g * g * x);
vec3 o = fxFin(c); float m = max(o.r, max(o.g, o.b));
if (uAR > 0.5) { float k = min(1.9 * m, 0.92); gl_FragColor = vec4(o / max(m, 1e-4) * mix(0.40, 0.88, m * m) * k, k); return; }
gl_FragColor = vec4(o, 0.0);
}
`;
 function line(set,g,o,d){
 const p=o.pulse||[0,1,200,0];if(o.pulse)d.FX_PULSE=1;
 const m=add(shader(set,'threads',VLINK,FLINK,o,{uLine:v4(o.minPx===undefined? .8:o.minPx,o.light===undefined?1:o.light,o.hot||0,o.maxPx||5),uPulse:v4(...p),uGrow:v1(1)},d));
 const e=holder(g,m,o.order===undefined?60:o.order);
 if(o.depth===false)return e;
 const q=new THREE.ShaderMaterial({name:'fx-threads-depth',defines:Object.assign({FX_CORE:1},m.defines),uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,transparent:true,depthWrite:true,colorWrite:false,toneMapped:false});set.mats.push(q);
 const w=new THREE.Mesh(g,q);w.frustumCulled=false;w.renderOrder=900;Object.defineProperty(w,'visible',{configurable:true,get:()=>u.uFin.value<.5&&!(front.set&&front.set.group.visible&&front.set.uA.value>.5),set(){}});e.add(w);
 return e;
 }
 const links=(set,n,o={})=>{const e=line(set,instanced(n,quad.a,quad.ix,[['iA',4],['iB',4],['iCol',4,1],['iAux',4,1]],o.own),o,{});const x=e.at.iAux;if(!o.own||!o.own.iAux)for(let i=0;i<n;i++)x[4*i+1]=255;return e;};
 const threads=inSlices(function*(set,curves,o={}){
 let n=0;if(late())yield;if(typeof curves==='number'){n=curves;if(late())yield;curves=[];}if(late())yield;for(const c of curves){if(late())yield;n+=c.pts.length-1;}if(late())yield;
 const g=instanced(n,quad.a,quad.ix,[['iA',4],['iB',4],['iCol',4,1],['iAux',4,1],['iTa',3],['iTb',3]]);if(late())yield;const A=g.attributes;if(late())yield;const q=v=>Math.max(0,Math.min(255,Math.round(255*v)));if(late())yield;
 let i=0;if(late())yield;const r=(yield*(function*(){let s=7;if(late())yield;return()=>{s=Math.imul(s,48271)%2147483647;return(s&0xffff)/65536;};})());if(late())yield;
 for(const c of curves){if(late())yield;
 const P=c.pts,m=P.length,L=[0],wa=Array.isArray(c.w)?c.w[0]:c.w,wb=Array.isArray(c.w)?c.w[1]:c.w,col=(Array.isArray(c.col)?c.col:lin(c.col)).map(Math.sqrt),seed=c.seed===undefined?r():c.seed;
 for(let k=1;k<m;k++){if(late8())yield;L.push(L[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1],P[k][2]-P[k-1][2]));}
 const T=k=>{const a=P[Math.max(0,k-1)],b=P[Math.min(m-1,k+1)];return norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);},all=L[m-1]||1;
 let t0=T(0);
 for(let k=0;k<m-1;k++,i++){if(late8())yield;
 const t1=T(k+1),s0=L[k]/all,s1=L[k+1]/all;
 A.iA.array.set([...P[k],wa+(wb-wa)*s0],4*i);A.iB.array.set([...P[k+1],wa+(wb-wa)*s1],4*i);A.iTa.array.set(t0,3*i);A.iTb.array.set(t1,3*i);
 A.iCol.array.set([q(col[0]),q(col[1]),q(col[2]),q(c.light===undefined?1:c.light)],4*i);A.iAux.array.set([q(s0),q(s1),q(seed),q(c.free||0)],4*i);t0=t1;
 }
 }if(late())yield;
 return line(set,g,o,{FX_BENT:1});
 });
 const VGLOW=`
attribute vec4 iPos, iCol; varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() {
vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, light = iCol.a * uLine.x;
FX_MOVE
mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
float big = max(r, 1.2 * fxWide(fxClip(P))); vQ = position.xy; vC = col * (light * (r * r) / (big * big) * uA * mix(1.0, fxFog(d), uFogK.z) * uGain.w);
P += (X * vQ.x + Y * vQ.y) * big;
gl_Position = light > 1e-4 && r > 0.0 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
 const FGLOW=`
varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() { float q = dot(vQ, vQ), e = max(1.0 - q, 0.0); vec3 c = vC * (e * e * (0.12 + exp2(-q * uLine.y)));
FX_BODY
vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR * 0.5 * max(o.r, max(o.g, o.b))); }
`;
 function glow(set,n,o={}){
 const g=instanced(n,quad.a,quad.ix,[['iPos',4],['iCol',4,1]]);
 return holder(g,add(shader(set,'glow',VGLOW,FGLOW,o,{uLine:v4(o.light===undefined?1:o.light,o.fall===undefined?14:o.fall,0,0)},{})),o.order===undefined?62:o.order);
 }
 function inst(geometry,n){
 const g=new THREE.InstancedBufferGeometry();g.index=geometry.index;for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k]);g.userData=geometry.userData;g.instanceCount=n;
 g.setAttribute('iPos',new THREE.InstancedBufferAttribute(new Float32Array(4*n),4));const q=new Float32Array(4*n);for(let i=3;i<4*n;i+=4)q[i]=1;
 g.setAttribute('iQuat',new THREE.InstancedBufferAttribute(q,4));g.setAttribute('iTint',new THREE.InstancedBufferAttribute(new Uint8Array(4*n).fill(255),4,true));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);
 return g;
 }
 const front={set:null};
 const MOOD0={top:'#0e121b',low:'#090a0f',pool:'#2b3448',size:.8,up:.1};
 const moods=new Map();
 function moodOf(m){
 if(moods.has(m))return moods.get(m);
 const o=Object.assign({},MOOD0,m),top=back(o.top),low=back(o.low),pk=back(o.pool),r=[...top,...low,...pk.map((v,i)=>Math.max(0,v-.5*(top[i]+low[i]))),7/(o.size*o.size),o.up];
 moods.set(m,r);return r;
 }
 const BASE=moodOf(MOOD0),W=new Float64Array(11);
 const _d=new THREE.Vector3(),_e=new THREE.Vector3();
 function mix(sets){
 let sum=0,a1=0,a2=0,first=null,next=null;W.fill(0);
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a>a1){a2=a1;next=first;a1=a;first=s;}else if(a>a2){a2=a;next=s;}}
 u.uJoin.value=next&&next.scene&&next.scene===first.scene?0:Math.min(1,a2/.3);
 for(const k in sets){const s=sets[k],f=s.fx;if(!f||!s.group.visible)continue;const o=s===first?a2:a1,x=Math.max(0,1-o/.5)*Math.min(1,Math.max(0,(s.uA.value-.35)/.6));f.uOther.value=o;f.uAlone.value=x*x*(3-2*x);}
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a<=.003)continue;const r=s.mood?moodOf(s.mood):BASE;sum+=a;for(let i=0;i<11;i++)W[i]+=a*r[i];}
 if(sum<.05){const k=.05-sum;sum=.05;for(let i=0;i<11;i++)W[i]+=k*BASE[i];}
 for(let i=0;i<11;i++)W[i]/=sum;
 u.uTop.value.set(W[0],W[1],W[2]);u.uLow.value.set(W[3],W[4],W[5]);u.uPool.value.set(W[6],W[7],W[8]);u.uPoolD.value.w=W[9];
 }
 function frame(o){
 u.uT.value=o.t||0;u.uAR.value=o.ar?1:0;u.uFin.value=o.linear?0:1;u.uNear.value=1/(o.back||1);
 if(o.eye)u.uSeat.value.copy(o.eye);
 if(o.eye&&o.at){_d.subVectors(o.at,o.eye);const l=_d.length()||1;_d.y+=W[10]*l;_d.normalize();const p=u.uPoolD.value;p.set(_d.x,_d.y,_d.z,p.w);}
 }
 let stageMesh=null;
 function stage(scene){
 const U=Object.assign({},u,{uA:v1(1),uS:v1(new THREE.Matrix4()),uSI:v1(new THREE.Matrix4()),uGain:v4(1,1,1,1),uFogK:v4(0,0,0,0),uAlone:v1(1),uOther:v1(0)});
 const m=new THREE.ShaderMaterial({name:'fx-back',uniforms:U,side:THREE.BackSide,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,
 vertexShader:SHARED+'varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); c.z = c.w * 0.999999; gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }',
 fragmentShader:SHARED+'varying vec3 vD; void main() { vec3 c = fxFin(fxBack(normalize(vD))); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(c + (n - 0.5) / 255.0 * uFin, 1.0); }'});
 const g=new THREE.IcosahedronGeometry(1,3);
 stageMesh=new THREE.Mesh(g,m);stageMesh.frustumCulled=false;stageMesh.renderOrder=50;stageMesh.name='fx-back';scene.add(stageMesh);
 return stageMesh;
 }
 const N=256,sat=x=>(x<0?0:x>1?1:x),soft=x=>{x=sat(x);return x*x*(3-2*x);};
 const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,1911520717);return((h^h>>>15)>>>0)/4294967296;};
 function vn(x,y,px,py,s){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*(3-2*a),g=b*b*(3-2*b),i0=(i%px+px)%px,j0=(j%py+py)%py,i1=(i0+1)%px,j1=(j0+1)%py;
 const q=hash(i0,j0,s),r=hash(i1,j0,s),t=hash(i0,j1,s),w=hash(i1,j1,s);
 return q+(r-q)*f+(t-q)*g+(q-r-t+w)*f*g;
 }
 const NR=[0,0,0];
 function near(x,y,p,s,jit){
 const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;
 for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){const ci=((i+di)%p+p)%p,cj=((j+dj)%p+p)%p,px=i+di+.5+jit*(hash(ci,cj,s)-.5)-x,py=j+dj+.5+jit*(hash(ci,cj,s+7)-.5)-y,q=px*px+py*py;if(q<a){b=a;a=q;id=hash(ci,cj,s+13);}else if(q<b)b=q;}
 NR[0]=Math.sqrt(a);NR[1]=Math.sqrt(b);NR[2]=id;
 }
 const fbm=(x,y,p,s,n)=>{let v=0,a=.5,k=0;for(let i=0;i<n;i++){v+=a*vn(x*p,y*p,p,p,s+i*31);k+=a;a*=.5;p*=2;}return v/k;};
 let gloss=0;
 const TILES=[
 (x,y)=>{near(x*44,y*44,44,3,.9);const c=soft((NR[1]-NR[0])/.5);gloss=.1*(.5-c);return .75*c+.35*fbm(x,y,24,41,2);},
 (x,y)=>{const v=.6*vn(x*5,y*128,5,128,5)+.3*vn(x*9,y*64,9,64,6)+.25*vn(x*3,y*32,3,32,7);gloss=.5*(v-.55);return v;},
 (x,y)=>{near(x*11,y*11,11,23,.95);const pit=NR[2]>.55?1-soft(NR[0]/(.12+.16*NR[2])):0;gloss=.3*pit;return .8*fbm(x,y,7,41,5)-.5*pit;},
 (x,y)=>{near((x+.05*fbm(x,y,8,71,1))*8,y*8,8,73,.9);const g=1-NR[0]*NR[0]*1.3;gloss=.22*(fbm(x,y,5,79,2)-.5)-.1*g;return .6*soft(g)+.5*fbm(x,y,6,83,3);},
 (x,y)=>{const m=fbm(x,y,5,91,2);near(x*30,y*30,30,97,.8);const b=NR[2]>.3?soft(1-NR[0]/.52):0;gloss=-.12*b;return .9*m+.28*b*(.6+.6*NR[2]);},
 (x,y)=>{near(x*13,y*13,13,101,.85);const r=.5+.2*NR[2],k=NR[0]/r,a=k<1?Math.sqrt(1-k*k)*r:0;near(x*24,y*24,24,107,.9);const l=NR[0]/.5,c=l<1?Math.sqrt(1-l*l)*.27:0;gloss=a>c+.12?-.1:.15;return Math.max(a,c+.12);},
 (x,y)=>{const X=x*32,Y=y*32,i=Math.floor(X),j=Math.floor(Y),a=X-i-.5,b=Y-j-.5,P=Math.PI,w=.5*Math.cos(P*a)+.3*Math.cos(P*(b+i+j)),f=.5*Math.cos(P*b)-.3*Math.cos(P*(a+i+j));gloss=.1;return Math.max(w,f)+.15*vn(x*128,y*128,128,128,9);},
 (x,y)=>{let v=0;for(let i=0;i<3;i++){const p=[14,23,41][i];v+=Math.abs(2*vn((x+.3*vn(x*4,y*4,4,4,i))*p,y*p,p,p,60+i)-1)*[.5,.35,.25][i];}gloss=.1*v;return .7*v+.4*fbm(x,y,16,77,3);},
 ];
 function*grains(){
 const out=new Uint8Array(N*N*4*TILES.length),h=new Float32Array(N*N),gl=new Float32Array(N*N);
 for(let k=0;k<TILES.length;k++){
 for(let y=0;y<N;y++){for(let x=0;x<N;x++){h[y*N+x]=TILES[k](x/N,y/N);gl[y*N+x]=gloss;}if(y%8===7)yield 0;}
 const at=(x,y)=>h[(y&255)*N+(x&255)];let sum=0,lo=1e9,hi=-1e9,av=0;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=at(x+1,y)-at(x-1,y),b=at(x,y+1)-at(x,y-1),v=h[y*N+x];sum+=a*a+b*b;av+=v;if(v<lo)lo=v;if(v>hi)hi=v;}
 yield 0;
 const s=.30/Math.sqrt(sum/(2*N*N)),mean=av/(N*N),r=.5/Math.max(hi-mean,mean-lo),b8=v=>Math.max(0,Math.min(255,Math.round(255*v)));
 for(let y=0,i=k*N*N*4;y<N;y++){for(let x=0;x<N;x++,i+=4){out[i]=b8(.5+.5*s*(at(x+1,y)-at(x-1,y)));out[i+1]=b8(.5+.5*s*(at(x,y+1)-at(x,y-1)));out[i+2]=b8(.5+r*(h[y*N+x]-mean));out[i+3]=b8(.5+gl[y*N+x]);}if(y%64===63)yield 0;}
 }
 const t=new THREE.DataArrayTexture(out,N,N,TILES.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.name='fx grain';
 return t;
 }
 let job=null,step=0;
 function prep(){
 if(u.uGrain.value)return true;
 const t0=performance.now();
 while(performance.now()-t0<8){
 job=job||(step?grains():studioMap());const r=job.next();if(!r.done)continue;
 job=null;if(step){u.uGrain.value=r.value;return true;}u.uEnv.value=r.value;step=1;
 }
 return false;
 }
 function demo(GL,o={}){
 const r=GL.renderer,real=r.render.bind(r),eye=new THREE.Vector3(),at=new THREE.Vector3(...(o.at||[0,0,0]));let busy=false;stage(GL.scene);
 r.render=(s,c)=>{
 if(busy||s!==GL.scene)return real(s,c);
 busy=true;const lens=o.lens&&typeof LENS!=='undefined'&&LENS.can&&!o.ar;if(lens){LENS.auto=false;LENS.step=LENS.top=3;LENS.at.copy(at);LENS.aperture=o.aperture||0;}
 for(const k in GL.sets)if(GL.sets[k].look)GL.sets[k].look(GL.lastS||{});
 mix(GL.sets);eye.setFromMatrixPosition(c.matrixWorld);frame({t:K.U.uTime.value,eye,at,linear:lens,ar:o.ar});
 if(!lens||!LENS.draw(r,s,c,K.U.uTime.value,.016)){u.uFin.value=1;if(o.ar)r.setClearColor(o.room||0x9a958c,1);real(s,c);}
 busy=false;
 };
 }
 return{u,front,demo,KEY,BOXES,studio,lin,back,curve,uncurve,hex,of,solid,glass,floor,over,add,beads,links,threads,glow,inst,mix,frame,stage,prep,moodOf,TILES};
})();
const MODELS=(()=>{
 const files={},geos={},texs={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array};
 const ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true],aKind:[4,false],aUv:[2,true]};
 const unzip=b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;};
 function get(name){
 if(files[name])return files[name];
 return byHand(name,files[name]={ready:false,error:null});
 }
 function byHand(name,f){
 const ask=again=>fetch(pkgUrl('data/'+name+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip).catch(e=>(again?ask(false):Promise.reject(e)));
 ask(true).then(ab=>{
 const d=new DataView(ab),u=new Uint8Array(ab,0,4);if(String.fromCharCode(...u)!=='FUT1')throw new Error('not a model file');
 const n=d.getUint32(4,true);f.head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));f.base=Math.ceil((8+n)/4)*4;f.ab=ab;f.pics={};
 return Promise.all(Object.entries(AW.give&&!AW.pics.includes(name)?{}:f.head.images).map(([k,[o,len,mime]])=>createImageBitmap(new Blob([new Uint8Array(ab,f.base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{f.pics[k]=b;})));
 }).then(()=>{f.ready=true;},e=>{f.error=new Error(`the models of '${name}' could not be read: ${e.message}`);});
 return f;
 }
 function prep(names){let all=true;for(const n of names.split(' ')){const f=get(n);if(f.error)throw f.error;if(!f.ready)all=false;}return all&&(AW.fx||typeof FX==='undefined'||FX.prep());}
 const file=n=>{const f=files[n];if(!f||!f.ready)throw new Error(`MODELS: '${n}' is not read yet (SETS.<name>.prep)`);return f;};
 const view=(f,[o,len,t])=>new TYPE[t](f.ab,f.base+o,len);
 function geo(n,mesh,level=0){
 const f=file(n),L=f.head.meshes[mesh];if(!L)throw new Error(`MODELS: ${n} has no mesh ${mesh} (${Object.keys(f.head.meshes).join(', ')})`);
 const i=Math.min(level,L.length-1),k=n+'/'+mesh+'/'+i;if(geos[k])return geos[k];
 const l=L[i],g=geos[k]=new THREE.BufferGeometry(),[a,b]=l.box;g.name=k;
 for(const at in l.arrays){const v=view(f,l.arrays[at]);if(at==='index')g.setIndex(new THREE.BufferAttribute(v,1));else if(ATTR[at])g.setAttribute(at,new THREE.BufferAttribute(v,ATTR[at][0],ATTR[at][1]&&!(v instanceof Float32Array)));}
 g.userData={box:l.box,thickMax:l.thickMax,tris:l.tris};
 g.boundingBox=new THREE.Box3(new THREE.Vector3(...a),new THREE.Vector3(a[0]+b[0],a[1]+b[1],a[2]+b[2]));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());
 return g;
 }
 function tex(n,name,o={}){
 const k=n+'/'+name;if(texs[k])return texs[k];
 const b=file(n).pics[name];if(!b)throw new Error(`MODELS: ${n} has no picture ${name}`);
 const t=texs[k]=new THREE.Texture(b);t.flipY=false;t.wrapS=t.wrapT=o.repeat?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.name=k;
 return t;
 }
 const AW={crew:new Set(),got:new Map(),no:{},due:new Map(),fx:false,give:null,pics:[],made:new Map(),sender:null,asker:null};
 function worker(before,work,arg,got,lost){
 if(typeof Worker==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return null;
 let w=null,url='',t=0,quiet=0;
 const end=()=>{clearTimeout(t);AW.crew.delete(end);if(w)w.terminate();w=null;if(url)URL.revokeObjectURL(url);url='';},fail=why=>{if(AW.crew.has(end)){end();lost(why);}};
 const look=()=>{if(++quiet>3)fail('it went silent');else t=setTimeout(look,5000);};
 try{
 url=URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\n`,...before,`\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []), f => { onmessage = e => f(e.data); })).catch(e => postMessage(String(e && e.message || e)));`],{type:'text/javascript'}));
 w=new Worker(url);
 }catch(e){if(url)URL.revokeObjectURL(url);return null;}
 AW.crew.add(end);t=setTimeout(look,5000);
 w.onmessage=e=>{const m=e.data;if(!AW.crew.has(end))return;quiet=0;if(Array.isArray(m))got(m[0],end);else if(m!==0)fail(m);};
 w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fail(e&&e.message||'an error');};w.onmessageerror=()=>fail('a message it could not read');
 return v=>{if(w)w.postMessage(v);};
 }
 async function reader(list,give){
 await Promise.all(list.map(async([name,url])=>{
 try{
 const ask=async()=>{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();};
 let ab=await ask().catch(ask);const z=new Uint8Array(ab,0,2);if(z[0]===0x1f&&z[1]===0x8b)ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const d=new DataView(ab),n=d.getUint32(4,true);if(d.getUint32(0,true)!==0x31545546)throw new Error('not a model file');
 const head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4,pics={};
 await Promise.all(Object.entries(head.images).map(async([k,[o,len,mime]])=>{pics[k]=await createImageBitmap(new Blob([new Uint8Array(ab,base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});}));
 give({name,ab,head,base,pics},[ab,...Object.values(pics)]);
 }catch(e){give({name,err:String(e&&e.message||e)});}
 }));
 }
 const whole=f=>new URL(pkgUrl(f),location.href).href;
 function open(names){
 const left=new Set(names.filter(n=>!files[n])),here=()=>{for(const n of left)byHand(n,files[n]);left.clear();};for(const n of left)files[n]={ready:false,error:null};
 if(!worker([],reader,[...left].map(n=>[n,whole('data/'+n+'.bin')]),(v,end)=>{
 const f=files[v.name];if(!left.delete(v.name)||!f)return;if(v.err)byHand(v.name,f);else{f.ab=v.ab;f.head=v.head;f.base=v.base;f.pics=v.pics;f.ready=true;}if(!left.size)end();
 },here))here();
 }
 const PLAIN=['wrapS','wrapT','wrapR','minFilter','magFilter','anisotropy','format','type','generateMipmaps','premultiplyAlpha','flipY','unpackAlignment','colorSpace','name'];
 function pack(v,own,seen=new Map()){
 if(v===null||typeof v!=='object'){if(typeof v==='function')throw new Error('a function');return v;}
 if(seen.has(v))return seen.get(v);const put=o=>{seen.set(v,o);return o;},on=x=>pack(x,own,seen);
 if(ArrayBuffer.isView(v)){const c=v.slice();own.push(c.buffer);return put(c);}
 if(Array.isArray(v)){const o=[],more=Object.keys(v).filter(k=>!/^\d+$/.test(k)),box=put(more.length?{_:'list',v:o,and:{}}:o);for(const x of v)o.push(on(x));for(const k of more)box.and[k]=on(v[k]);return box;}
 if(v instanceof Map||v instanceof Set)return put({_:v instanceof Map?'Map':'Set',v:[...v].map(on)});
 if(v.isBufferGeometry){const o=put({_:'geo',at:{},box:null});o.name=v.name;o.user=on(v.userData);o.inst=v.isInstancedBufferGeometry?v.instanceCount:-1;if(v.index)o.ix=on(v.index);for(const k in v.attributes)o.at[k]=on(v.attributes[k]);o.box=on(v.boundingBox);o.ball=on(v.boundingSphere);o.from=v.drawRange.start;o.count=v.drawRange.count===Infinity?-1:v.drawRange.count;if(v.groups.length)throw new Error('groups');return o;}
 if(v.isBufferAttribute)return put({_:'at',v:on(v.array),n:v.itemSize,norm:v.normalized,per:v.isInstancedBufferAttribute?v.meshPerAttribute:0});
 if(v.isTexture){
 const o=put({_:v.isCubeTexture?'CubeTexture':v.isData3DTexture?'Data3DTexture':v.isDataArrayTexture?'DataArrayTexture':v.isDataTexture?'DataTexture':''});if(!o._)throw new Error('a picture');
 for(const k of PLAIN)o[k]=v[k];const im=i=>on(i.isTexture?i:{data:i.data,width:i.width,height:i.height,depth:i.depth});o.im=Array.isArray(v.image)?v.image.map(im):im(v.image);o.mips=v.mipmaps.map(m=>(Array.isArray(m.image)?{image:m.image.map(im)}:im(m)));return o;
 }
 if(v.toArray&&v.constructor!==Object){const k=['Vector2','Vector3','Vector4','Quaternion','Color','Matrix3','Matrix4','Euler'].find(k=>v.constructor===THREE[k]);if(k)return put({_:k,v:v.toArray()});}
 if(v.isBox3)return put({_:'Box3',a:v.min.toArray(),b:v.max.toArray()});if(v.isSphere)return put({_:'Sphere',a:v.center.toArray(),r:v.radius});
 if(v.constructor!==Object)throw new Error('a '+(v.constructor&&v.constructor.name));const o=put({});for(const k in v)o[k]=on(v[k]);return o;
 }
 function unpack(o,seen=new Map()){
 if(o===null||typeof o!=='object'||ArrayBuffer.isView(o))return o;if(seen.has(o))return seen.get(o);
 const put=v=>{seen.set(o,v);return v;},off=x=>unpack(x,seen),T=THREE;
 if(Array.isArray(o)){put(o);for(let i=0;i<o.length;i++)if(typeof o[i]==='object')o[i]=off(o[i]);return o;}
 switch(o._){
 case undefined:put(o);for(const k in o)if(typeof o[k]==='object')o[k]=off(o[k]);return o;
 case'list':{const v=put(off(o.v));for(const k in o.and)v[k]=off(o.and[k]);return v;}
 case'Map':return put(new Map(o.v.map(off)));case'Set':return put(new Set(o.v.map(off)));
 case'geo':{const g=put(o.inst<0?new T.BufferGeometry():new T.InstancedBufferGeometry());if(o.inst>=0)g.instanceCount=o.inst;g.name=o.name;g.userData=off(o.user);if(o.ix)g.setIndex(off(o.ix));for(const k in o.at)g.setAttribute(k,off(o.at[k]));g.boundingBox=off(o.box);g.boundingSphere=off(o.ball);g.setDrawRange(o.from,o.count<0?Infinity:o.count);return g;}
 case'at':return put(o.per?new T.InstancedBufferAttribute(o.v,o.n,o.norm,o.per):new T.BufferAttribute(o.v,o.n,o.norm));
 case'Box3':return put(new T.Box3(new T.Vector3(...o.a),new T.Vector3(...o.b)));case'Sphere':return put(new T.Sphere(new T.Vector3(...o.a),o.r));
 case'CubeTexture':case'DataTexture':case'DataArrayTexture':case'Data3DTexture':{
 const im=off(o.im),t=put(o._==='CubeTexture'?new T.CubeTexture(im):new T[o._](im.data,im.width,im.height,im.depth));for(const k of PLAIN)t[k]=o[k];t.mipmaps=off(o.mips);t.needsUpdate=true;return t;
 }
 default:{const v=put(new T[o._]());v.fromArray(o.v);return v;}
 }
 }
 function away(name,make){
 return function*(){
 if(AW.give){if(!AW.made.has(name)){const v=yield*make();AW.made.set(name,v);AW.give(name,v);}return AW.made.get(name);}
 if(AW.got.has(name)){const v=AW.got.get(name);AW.got.delete(name);return unpack(v);}return yield*make();
 };
 }
 async function twin(A,give,hear){
 self.window=self;self.matchMedia=()=>({matches:false,addEventListener(){}});self.document={createElement:t=>(t==='canvas'?new OffscreenCanvas(1,1):{}),documentElement:{},addEventListener(){}};
 const jobs=[];let on=null,t=0;hear(j=>{jobs.push(j);if(on)on();});
 importScripts(...A.three);const{SETS,MODELS,FX}=STORY({pkgUrl:(k,f)=>A.base+f+(A.tag[f]||''),register(){}}),rest=ms=>new Promise(r=>{t=setTimeout(r,ms);});
 let env=false;const light=()=>{if(FX.u.uEnv.value&&!env){env=true;MODELS.gift('fx/env',FX.u.uEnv.value);give({done:'env'});}};
 MODELS.beTwin(A.pics,(name,v)=>{const own=[];let p=null,no='';try{p=MODELS.pack(v,own);}catch(e){no=String(e.message||e);}give(no?{name,no}:{name,v:p},no?[]:own);});
 give({here:1});
 for(;;){
 if(!jobs.length){await new Promise(r=>{on=r;});on=null;continue;}
 const sets=jobs.shift();
 for(const k of sets){try{while(!(k==='fx'?FX.prep():SETS[k].prep(40))){if(k==='fx')light();await rest(2);}if(k==='fx'){light();MODELS.gift('fx/grain',FX.u.uGrain.value);}give({done:k});}catch(e){give({done:k,no:String(e&&e.message||e)});}}
 give({free:1});
 }
 }
 function*twins(text,jobs,n,pics=[]){
 const queue=jobs.slice(),arg={three:[...document.scripts].map(s=>s.src).filter(s=>/\/three[\w.-]*\.js/.test(s)),base:'',tag:{},pics},at=pkgUrl('data/net.bin').indexOf('data/net.bin');arg.base=new URL(pkgUrl('data/net.bin').slice(0,at),location.href).href;
 const all=(typeof pkgMeta==='function'&&pkgMeta()&&pkgMeta().files)||{};for(const f in all)arg.tag[f]=pkgUrl(f).split(f)[1]||'';
 for(const j of jobs)for(const k of j){AW.due.set(k,true);if(k==='fx')AW.due.set('env',true);}
 const gone=j=>{for(const k of j){AW.due.delete(k);if(k==='fx')AW.due.delete('env');}};
 for(let i=0;i<n;i++){
 let mine=null;const next=()=>{mine=queue.shift()||null;if(mine)tell(mine);else end();};let end=()=>{};
 const tell=worker(text,twin,arg,(v,stop)=>{
 end=stop;if(MODELS.log)MODELS.log.push([Math.round(performance.now()),i,v.here?'here':v.free?'free':v.done?'done '+v.done:'got '+v.name]);if(v.here||v.free)next();else if(v.done){AW.due.delete(v.done);if(v.no)AW.no[v.done]=v.no;}else if(v.no)AW.no[v.name]=v.no;else{if(v.name.startsWith('fx/'))FX.u[v.name==='fx/env'?'uEnv':'uGrain'].value=unpack(v.v);else AW.got.set(v.name,v.v);}
 },why=>{console.warn('exposome3d: a twin was lost ('+why+'); its work is done on the page');gone(mine||[]);if(!--on)queue.splice(0).forEach(gone);});
 if(tell)on++;yield;
 }
 if(!on)AW.due.clear();
 }
 let on=0;
 const due=k=>AW.due.has(k);
 return{open,twins,get twin(){return!!AW.give;},refused:AW.no,due,away,pack,unpack,end:()=>{for(const f of[...AW.crew])f();AW.got.clear();AW.due.clear();},beTwin:(pics,give)=>{AW.pics=pics;AW.give=give;AW.fx=true;},gift:(name,v)=>AW.give(name,v),
 lazyFX:v=>{AW.fx=v;},set sender(f){AW.sender=f;},set asker(f){AW.asker=f;},ask:(o,m)=>!AW.asker||AW.asker(o,m),send:(t,r)=>{if(!t)return true;if(AW.sender)return AW.sender(t);r.initTexture(t);return true;},
 get,prep,geo,tex,levels:(n,m)=>(file(n).head.meshes[m]||[]).length,names:n=>Object.keys(file(n).head.meshes),has:(n,m)=>!!file(n).head.meshes[m],arr:(n,a)=>{const f=file(n),v=f.head.arrays[a];if(!v)throw new Error(`MODELS: ${n} has no array ${a}`);return view(f,v);},meta:n=>file(n).head.meta,free:n=>{const f=files[n];if(f)f.ab=null;},
 dispose(){MODELS.end();for(const k in texs){const b=texs[k].image;texs[k].dispose();if(b&&b.close)b.close();delete texs[k];}for(const k in geos){geos[k].dispose();delete geos[k];}for(const k in files)delete files[k];}};
})();
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the glow's and
const LENS=(()=>{
 const MAXPX=2.35e6,KEY='exposome3d.lens',NAR=32,FAR=22;
 const T={on:false,w:0,h:0,cw:0,ch:0,n:0,spread:1,step:-1,check:0,warm:0,rt:{},ps:{},r:null,tri:null,cam:null,noise:null,xr:null,gl:null};
 const Q={n:0,s:0,low:0,high:0,skip:2.5,up:1e9,wait:0};
 const U={};
 const HEAD=`precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform sampler2D uPic, uDep, uNoi;
uniform vec4 uSize, uProj, uCoc;
uniform vec2 uOff;
in vec2 vUv;
float dist(float d) { return uProj.x / (2.0 * d - 1.0 + uProj.y); }
float coc(float z) { return clamp(uCoc.x * (uCoc.y - z) / max(z, 0.02), uCoc.z, uCoc.w); }
vec2 noi(vec2 o) { return texelFetch(uNoi, ivec2(mod(gl_FragCoord.xy + o, 128.0)), 0).rg; }
vec3 clean(vec3 c) { return dot(c, vec3(1.0)) < 1e4 ? clamp(c, 0.0, 16.0) : vec3(0.0); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
const mat2 GOLD = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
`;
 const FS={
 air:`layout(location = 0) out vec4 o; uniform float uShade;
float touch(float z) {
if (z > 24.0 || uShade <= 0.0) return 1.0;
float sc = 0.5 * uSize.y * uProj.w, rad = clamp(0.15 * sc / z, 3.0, 0.045 * uSize.y), a = noi(vec2(37.0, 11.0)).g * 6.2831853, occ = 0.0;
vec2 dir = vec2(cos(a), sin(a));
for (int i = 0; i < 10; i++) {
float r = rad * (0.06 + 0.1 * float(i));
vec2 f = dir * uSize.zw * r;
float p = z - dist(texture(uDep, vUv + f).r), m = z - dist(texture(uDep, vUv - f).r), h = r * z / sc + 1e-4;
occ += max(clamp(p / h, -1.0, 1.0) + clamp(m / h, -1.0, 1.0) - 0.16, 0.0) * (1.0 - smoothstep(0.06, 0.36, max(abs(p), abs(m))));
dir = GOLD * dir;
}
return 1.0 - uShade * min(occ * 0.05, 0.45);
}
void main() {
float z = dist(texelFetch(uDep, ivec2(gl_FragCoord.xy * 3.0), 0).r);
o = vec4(0.0, 0.0, touch(z), z);
}`,
 join:`layout(location = 0) out vec4 o; uniform sampler2D uAirT;
void main() {
ivec2 p = ivec2(gl_FragCoord.xy);
vec3 c = clean(texelFetch(uPic, p, 0).rgb);
float z = dist(texelFetch(uDep, p, 0).r);
{
vec2 s = vec2(textureSize(uAirT, 0)), q = gl_FragCoord.xy / 3.0; ivec2 m = ivec2(s) - 1; vec3 sum = vec3(0.0); float all = 1e-6;
for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
ivec2 i = ivec2(q) + ivec2(x, y); vec2 e = max(1.5 - abs(vec2(i) + 0.5 - q), 0.0); vec4 v = texelFetch(uAirT, clamp(i, ivec2(0), m), 0);
float w = e.x * e.y / (0.03 + abs(v.a - z) / z); sum += v.xyz * w; all += w;
}
c *= sum.z / all;
}
o = vec4(c, coc(z));
}`,
 split:`layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oCoc; layout(location = 3) out vec4 oBack;
void main() {
ivec2 b = ivec2(gl_FragCoord.xy) * 2 - 1, m = ivec2(uSize.xy) - 1; vec4 s[16];
for (int i = 0; i < 16; i++) s[i] = texelFetch(uPic, clamp(b + ivec2(i & 3, i >> 2), ivec2(0), m), 0);
oFar = oNear = oCoc = oBack = vec4(0.0);
for (int k = 0; k < 4; k++) {
int i = 5 + (k & 1) + 4 * (k >> 1); vec4 c = s[i];
float hi = max(max(max(s[i - 5].a, s[i - 4].a), max(s[i - 3].a, s[i - 1].a)), max(max(s[i + 1].a, s[i + 3].a), max(s[i + 4].a, s[i + 5].a)));
float e = mix(c.a, hi, smoothstep(1.0, 2.5, hi - c.a)), f = smoothstep(0.4, 1.6, -e), g = max(hi, c.a), n = smoothstep(0.6, 2.8, g), a = 1.0 - smoothstep(1.5, 3.0, g);
oFar += vec4(c.rgb, 1.0) * f; oNear += vec4(c.rgb, 1.0) * n; oCoc += vec4(-e * f, g * n, g * g * n, 0.0); oBack += vec4(c.rgb, 1.0) * a;
}
oFar *= 0.25; oNear *= 0.25; oCoc *= 0.25; oBack *= 0.25;
}`,
 gather:`layout(location = 0) out vec4 oFar; layout(location = 1) out vec4 oNear; layout(location = 2) out vec4 oUnder;
uniform sampler2D uFar, uNear, uCc, uBack; uniform float uNearOn;
void main() {
vec2 px = 2.0 * uSize.zw; ivec2 q = ivec2(gl_FragCoord.xy); vec2 uv = gl_FragCoord.xy * px;
float turn = noi(vec2(71.0, 3.0)).r * 0.5; vec2 dir = vec2(cos(turn), sin(turn));
oFar = oNear = oUnder = vec4(0.0);
vec4 fw = textureLod(uFar, uv, 3.0); float rf = 0.0;
if (fw.a > 0.001) {
vec4 f0 = texelFetch(uFar, q, 0); rf = mix(textureLod(uCc, uv, 3.0).r / fw.a, texelFetch(uCc, q, 0).r / max(f0.a, 1e-3), smoothstep(0.0, 0.5, f0.a));
float foot = max(rf * ${Math.sqrt(Math.PI/FAR).toFixed(4)}, 1.0), lod = max(log2(foot * 0.5) + 0.25, 0.0), has = 0.0; vec2 d = dir;
for (int i = 0; i < ${FAR}; i++) {
float r = rf * sqrt((float(i) + 0.5) / ${FAR}.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uFar, u, lod); has += s.a;
if (s.a > 0.0) oFar += s * smoothstep(r - 0.6 * foot - 0.5, r + 0.4 * foot, textureLod(uCc, u, lod).r / s.a);
d = GOLD * d;
}
oFar = oFar.a > 1e-3 ? vec4(oFar.rgb / oFar.a, 1.0) : vec4(fw.rgb / fw.a, 1.0);
oFar *= smoothstep(0.02, 0.15, has / ${FAR}.0);
}
if (uNearOn < 0.5) return;
float rn = 0.0, top = 0.0;
for (int i = 0; i < 5; i++) { vec2 e = i == 0 ? vec2(0.0) : vec2(i < 3 ? -16.0 : 16.0, (i & 1) == 0 ? -16.0 : 16.0); vec4 c = textureLod(uCc, uv + e * px, 4.0); if (c.g > 1e-4) { rn = max(rn, c.b / c.g); top = max(top, c.b / c.g * smoothstep(0.0, 0.3, c.g)); } }
if (rn <= 0.0) return;
rn = min(rn * 1.15 + 1.0, uCoc.w);


vec4 n0 = texelFetch(uNear, q, 0), own = texelFetch(uBack, q, 0), un = vec4(0.0); own.rgb = mix(own.rgb, oFar.rgb / max(oFar.a, 1e-3) * own.a, smoothstep(0.6, 2.8, rf) * oFar.a);
float c0 = texelFetch(uCc, q, 0).g / max(n0.a, 1e-3);
if (n0.a > 0.01 && c0 < 0.65 * top) {
float foot = max(c0 * 0.56, 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0); vec2 d = dir;
for (int i = 0; i < 10; i++) {
float r = c0 * sqrt((float(i) + 0.5) / 10.0); vec2 u = uv + d * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); d = GOLD * d;
if (s.a > 0.0) { float c = textureLod(uCc, u, lod).g / s.a; own += s * (smoothstep(r - 0.5 * foot, r + 0.5 * foot, c) * (1.0 - smoothstep(0.35 * top, 0.65 * top, c))); }
}
}
for (int i = 0; i < ${NAR}; i++) {
float x = (float(i) + 0.5) / ${NAR}.0, r = rn * pow(x, 0.7), da = 1.4 * pow(x, 0.4) / ${NAR}.0, foot = max(rn * sqrt(3.14159 * da), 1.0), lod = max(log2(foot * 0.5) + 0.5, 0.0), by = 1.1 - r / rn;
vec2 u = uv + dir * uSize.zw * r; vec4 s = textureLod(uNear, u, lod); un += textureLod(uBack, u, lod) * by;
if (s.a > 0.0) {
float c = max(textureLod(uCc, u, lod).g / s.a, 1.0), on = smoothstep(r - 0.5 * foot, r + 0.5 * foot, c), front = smoothstep(0.35 * top, 0.65 * top, c);
oNear += s * (front * on * da * rn * rn / (c * c)); un += s * ((1.0 - front) * by);
}
dir = GOLD * dir;
}
oNear *= 1.06; if (oNear.a > 1.0) oNear /= oNear.a;
float mine = min(own.a * 2.0, 1.0), k = max(1.0 - mine, smoothstep(0.12, 0.48, oNear.a)) * smoothstep(0.0, 0.6, un.a);
if (mine + k > 0.0) oUnder = vec4(mix(own.rgb / max(own.a, 1e-3), un.rgb / max(un.a, 1e-3), k), 1.0) * max(mine, k);
}`,
 down:`layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
vec4 tap(vec2 e) {
vec3 c = clean(textureLod(uSrc, vUv + e * uStep.xy, 0.0).rgb);
if (uStep.z > 0.5) { float l = max(c.r, max(c.g, c.b)); l *= l * l; c *= l / (l + 1.0); }
return vec4(c, 1.0);
}
vec4 box(vec4 a, vec4 b, vec4 c, vec4 d, float w) { vec4 s = (a + b + c + d) * 0.25; return s * (w * (uStep.z > 0.5 ? 1.0 / (1.0 + 0.3 * luma(s.rgb)) : 1.0)); }
void main() {
vec4 m = tap(vec2(0.0)), a = tap(vec2(-2.0, -2.0)), b = tap(vec2(0.0, -2.0)), c = tap(vec2(2.0, -2.0)), d = tap(vec2(-2.0, 0.0)), e = tap(vec2(2.0, 0.0)),
f = tap(vec2(-2.0, 2.0)), g = tap(vec2(0.0, 2.0)), h = tap(vec2(2.0, 2.0)), i = tap(vec2(-1.0, -1.0)), j = tap(vec2(1.0, -1.0)), k = tap(vec2(-1.0, 1.0)), l = tap(vec2(1.0, 1.0));
vec4 s = box(i, j, k, l, 0.5) + box(a, b, d, m, 0.125) + box(b, c, m, e, 0.125) + box(d, m, f, g, 0.125) + box(m, e, g, h, 0.125);
o = vec4(s.rgb / s.a, 1.0);
}`,
 rise:`layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec4 uStep;
void main() {
vec3 s = vec3(0.0);
for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += textureLod(uSrc, vUv + vec2(x, y) * uStep.xy, 0.0).rgb * float((2 - abs(x)) * (2 - abs(y)));
o = vec4(s / 16.0, uStep.w);
}`,
 finish:`layout(location = 0) out vec4 o; uniform sampler2D uFarG, uNearG, uUnder, uGlowT; uniform vec4 uHow, uLook; uniform vec3 uGrain;
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
void main() {
ivec2 p = ivec2(gl_FragCoord.xy), m = ivec2(uSize.xy) - 1; vec4 C = texelFetch(uPic, p, 0); vec3 col = clean(C.rgb);
if (uHow.x > 0.5) {
float c = C.a, w = abs(c); vec3 B = col;
vec4 n[4]; n[0] = texelFetch(uPic, clamp(p + ivec2(1, 0), ivec2(0), m), 0); n[1] = texelFetch(uPic, clamp(p - ivec2(1, 0), ivec2(0), m), 0);
n[2] = texelFetch(uPic, clamp(p + ivec2(0, 1), ivec2(0), m), 0); n[3] = texelFetch(uPic, clamp(p - ivec2(0, 1), ivec2(0), m), 0);
float hi = max(max(max(n[0].a, n[1].a), max(n[2].a, n[3].a)), c);
if (c < -0.6) { vec4 f = texture(uFarG, vUv); if (f.a > 0.01) B = mix(B, f.rgb / f.a, smoothstep(0.6, 2.8, w) * smoothstep(0.02, 0.3, f.a)); }
float e = hi - c;
if (c < -1.0 && e > 1.0 && hi > -2.5) {
vec4 F = vec4(0.0), S = vec4(0.0);
for (int i = 0; i < 4; i++) { float k = smoothstep(0.4, 0.8, (n[i].a - c) / e), a = smoothstep(0.4, 0.8, (n[i ^ 1].a - c) / e); F += vec4(n[i].rgb, 1.0) * k; S += vec4(n[i ^ 1].rgb, 1.0) * (k * (1.0 - a)); }
if (F.a > 0.01) {
F.rgb /= F.a; vec3 g = S.a > 0.3 ? S.rgb / S.a : B, x = F.rgb - g; float a = clamp(dot(col - g, x) / max(dot(x, x), 1e-5), 0.0, 1.0);
B = mix(B, F.rgb, a * smoothstep(1.0, 2.0, e) * smoothstep(-2.5, -1.0, hi));
}
}
if (uHow.y > 0.5) {
vec4 N = texture(uNearG, vUv);
vec4 b = texture(uUnder, vUv);
vec4 g = b + vec4(N.rgb, N.a) * (1.0 - b.a);
float h = smoothstep(0.6, 2.8, hi), A = min(N.a, 1.0);
if (g.a > 1e-3) B = mix(B, g.rgb / g.a, max(max(h - A, 0.0) / (1.001 - A) * min(g.a * 4.0, 1.0), smoothstep(0.12, 0.48, (A - h) / (1.001 - h)) * b.a));
B = N.rgb + (1.0 - min(N.a, 1.0)) * B;
}
col = B;
}
vec3 g = texture(uGlowT, vUv).rgb;
col += 0.1 * g * uLook.x;
vec2 v = vUv - 0.5; col *= 1.0 + (0.03 - 0.72 * dot(v, v)) * uLook.y;
col = d3Curve(col);
col = mix(col, col * vec3(0.99, 0.993, 0.975) + vec3(0.008, 0.0115, 0.0165), uLook.z);
if (uHow.z > 0.5) { vec2 a = noi(uGrain.xy); col += (a.x + a.y - 1.0) / 255.0 + (a.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col)); }
o = vec4(col, 1.0);
}`,
 up:`layout(location = 0) out vec4 o; uniform sampler2D uSrc; uniform vec3 uGrain;
void main() {
vec2 s = uSize.xy, p = vUv * s, c = floor(p - 0.5) + 0.5, f = p - c;
vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wm = w1 + w2;
vec2 a = (c - 1.0) / s, b = (c + w2 / wm) / s, d = (c + 2.0) / s; vec4 k = vec4(0.0);
k += vec4(texture(uSrc, vec2(b.x, a.y)).rgb, 1.0) * wm.x * w0.y; k += vec4(texture(uSrc, vec2(a.x, b.y)).rgb, 1.0) * w0.x * wm.y;
k += vec4(texture(uSrc, b).rgb, 1.0) * wm.x * wm.y; k += vec4(texture(uSrc, vec2(d.x, b.y)).rgb, 1.0) * w3.x * wm.y; k += vec4(texture(uSrc, vec2(b.x, d.y)).rgb, 1.0) * wm.x * w3.y;
vec3 col = clamp(k.rgb / k.a, 0.0, 1.0);
vec2 n = noi(uGrain.xy); col += (n.x + n.y - 1.0) / 255.0 + (n.x - 0.5) * uGrain.z * (0.55 + 1.8 * col * (1.0 - col));
o = vec4(col, 1.0);
}`,
 };
 const VS='out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
 const NAMES=Object.keys(FS);
 const seeded=a=>()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 function blue(){
 const n=128,N=n*n,d=new Uint8Array(4*N),r=seeded(9241),K=[0.36,0.23,0.07,0.02];
 let a=new Float32Array(N),b=new Float32Array(N);const o=new Uint32Array(N);
 for(let c=0;c<2;c++){
 for(let i=0;i<N;i++)a[i]=r();
 for(let k=0;k<5;k++){
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let e=-3;e<=3;e++)s+=K[Math.abs(e)]*a[y*n+((x+e)&127)];b[y*n+x]=s;}
 for(let i=0;i<N;i++)o[i]=i;
 const h=new Float32Array(N);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let e=-3;e<=3;e++)s+=K[Math.abs(e)]*b[((y+e)&127)*n+x];h[y*n+x]=a[y*n+x]-s;}
 o.sort((i,j)=>h[i]-h[j]);for(let i=0;i<N;i++)a[o[i]]=(i+0.5)/N;
 }
 for(let i=0;i<N;i++)d[4*i+c]=a[i]*256;
 }
 for(let i=0;i<N;i++)d[4*i+3]=255;
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.needsUpdate=true;return t;
 }
 const PASS={
 air:['uShade'],join:['uAirT'],split:[],gather:['uFar','uNear','uCc','uBack','uNearOn'],
 down:['uSrc','uStep'],rise:['uSrc','uStep'],finish:['uFarG','uNearG','uUnder','uGlowT','uHow','uLook','uGrain'],up:['uSrc','uGrain'],
 };
 function uniforms(){
 const v=(n,x)=>{U[n]={value:x};};
 for(const n of['uPic','uDep','uNoi','uAirT','uFar','uNear','uCc','uFarG','uNearG','uBack','uUnder','uGlowT','uSrc'])v(n,null);
 for(const n of['uSize','uProj','uCoc','uStep','uHow','uLook'])v(n,new THREE.Vector4());
 for(const n of['uGrain'])v(n,new THREE.Vector3());
 v('uOff',new THREE.Vector2());v('uShade',0);v('uNearOn',0);
 }
 function material(k){
 const u={};for(const n of['uPic','uDep','uNoi','uSize','uProj','uCoc','uOff'].concat(PASS[k]))u[n]=U[n];
 return new THREE.ShaderMaterial(Object.assign({name:'lens.'+k,glslVersion:THREE.GLSL3,uniforms:u,vertexShader:VS,fragmentShader:HEAD+FS[k],depthTest:false,depthWrite:false,toneMapped:false},
 k==='rise'?{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor}:{blending:THREE.NoBlending}));
 }
 const _s=new THREE.Vector2(),_v=new THREE.Vector3(),_cc=new THREE.Color(),_cl=new THREE.Color();
 function warm(r){
 if(T.warm>NAMES.length)return false;
 if(!T.warm){
 if(!T.on){uniforms();T.on=true;}
 T.gl=r.getContext();
 if(!r.extensions.has('EXT_color_buffer_float')&&!r.extensions.has('EXT_color_buffer_half_float'))throw Error('no half-float targets');
 T.tri=new THREE.BufferGeometry();T.tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 T.cam=new THREE.Camera();T.noise=blue();U.uNoi.value=T.noise;
 T.xr=()=>sleep();r.xr.addEventListener('sessionstart',T.xr);T.r=r;
 }else{
 const k=NAMES[T.warm-1],m=new THREE.Mesh(T.tri,material(k));m.frustumCulled=false;m.matrixAutoUpdate=false;T.ps[k]=m;
 r.compile(m,T.cam);
 const p=r.properties.get(m.material).currentProgram;
 if(!p||!T.gl.getProgramParameter(p.program,T.gl.LINK_STATUS))throw Error('its shader "'+k+'" does not compile');
 }
 T.warm++;return true;
 }
 const target=(w,h,o)=>new THREE.WebGLRenderTarget(w,h,Object.assign({type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false},o));
 const MIP={generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter};
 function need(k,on,w,h,o){
 const R=T.rt;
 if(!on){if(R[k]){free(R[k]);R[k]=null;}return;}
 if(R[k]){if(R[k].width!==w||R[k].height!==h){R[k].setSize(w,h);T.check=1;}return;}
 if(k==='scene'){o=Object.assign({depthBuffer:true,samples:Math.min(4,T.r.capabilities.maxSamples)},o);o.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);}
 R[k]=target(w,h,o);T.check=1;
 }
 function free(rt){if(rt.depthTexture)rt.depthTexture.dispose();rt.dispose();}
 function size(cw,ch,step){
 const k=Math.min(1,Math.sqrt(MAXPX/(cw*ch))),w=Math.max(8,Math.round(cw*k)),h=Math.max(8,Math.round(ch*k)),hw=Math.ceil(w/2),hh=Math.ceil(h/2);
 T.w=w;T.h=h;T.cw=cw;T.ch=ch;
 need('scene',true,w,h);need('join',step>1,w,h);need('air',step>1,Math.ceil(w/3),Math.ceil(h/3),{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
 need('split',step>1,hw,hh,Object.assign({count:4},MIP));need('gather',step>1,hw,hh,{count:3});
 need('out',w!==cw||h!==ch,w,h);
 const n=Math.max(3,Math.min(7,Math.round(Math.log2(h/17))));T.spread=Math.min(1.35,h/(17<<n));
 for(let i=0,x=hw,y=hh;i<7;i++,x=Math.max(2,Math.ceil(x/2)),y=Math.max(2,Math.ceil(y/2)))need('g'+i,i<n,x,y);
 T.n=n;
 }
 const cast=(r,k,to)=>{
 r.setRenderTarget(to);
 if(T.check&&to&&T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER)!==T.gl.FRAMEBUFFER_COMPLETE)throw Error('its target for "'+k+'" is not complete');
 r.render(T.ps[k],T.cam);
 };
 const undo=y=>{y=Math.min(y,0.999);const a=6.2*(1-y),b=0.5-1.7*y;return(-b+Math.sqrt(b*b+0.24*a*y))/(2*a);};
 const frac=x=>x-Math.floor(x);
 function passes(r,scene,cam,t,step){
 const R=T.rt,P=cam.projectionMatrix.elements,tn=LENS.tune,w=T.w,h=T.h,S=U.uStep.value;
 const ca=r.getClearAlpha();r.getClearColor(_cc);_cl.setRGB(undo(_cc.r),undo(_cc.g),undo(_cc.b));r.setClearColor(_cl,1);
 try{
 r.autoClear=true;r.setRenderTarget(R.scene);
 if(T.check&&T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER)!==T.gl.FRAMEBUFFER_COMPLETE)throw Error('its target for the scene is not complete');
 r.render(scene,cam);
 }finally{r.setClearColor(_cc,ca);}
 r.info.autoReset=false;r.autoClear=false;
 const I=r.info.render,calls=I.calls,tris=I.triangles,pts=I.points,lns=I.lines;
 const f=Math.max(0.1,-_v.copy(LENS.at).applyMatrix4(cam.matrixWorldInverse).z),ap=LENS.aperture*tn.blur;
 U.uSize.value.set(w,h,1/w,1/h);U.uProj.value.set(P[14],P[10],P[0],P[5]);U.uOff.value.set(P[8],P[9]);
 U.uCoc.value.set(0.034*ap*h,f,-0.016*h,0.032*h);
 U.uDep.value=R.scene.depthTexture;U.uPic.value=R.scene.texture;
 const blur=step>1&&ap>0.004;
 if(step>1){
 U.uShade.value=tn.shade*(1-FX.u.uJoin.value);
 cast(r,'air',R.air);U.uAirT.value=R.air.texture;
 cast(r,'join',R.join);U.uPic.value=R.join.texture;
 if(blur){
 cast(r,'split',R.split);const X=R.split.textures;U.uFar.value=X[0];U.uNear.value=X[1];U.uCc.value=X[2];U.uBack.value=X[3];
 U.uNearOn.value=step>2?1:0;
 cast(r,'gather',R.gather);U.uFarG.value=R.gather.textures[0];U.uNearG.value=R.gather.textures[1];U.uUnder.value=R.gather.textures[2];
 }
 }
 let from=U.uPic.value,fw=w,fh=h;
 for(let i=0;i<T.n;i++){const g=R['g'+i];U.uSrc.value=from;S.set(1/fw,1/fh,i?0:1,0);cast(r,'down',g);from=g.texture;fw=g.width;fh=g.height;}
 for(let i=T.n-2;i>=0;i--){const g=R['g'+(i+1)];U.uSrc.value=g.texture;S.set(T.spread/g.width,T.spread/g.height,0,i?0.7:0.9);cast(r,'rise',R['g'+i]);}
 U.uGlowT.value=R.g0.texture;
 const k=Math.floor(t*5),last=!R.out;
 U.uHow.value.set(blur?1:0,blur&&step>2?1:0,last?tn.grain:0,0);U.uLook.value.set(tn.glow,tn.vignette,tn.grade,0);
 U.uGrain.value.set(Math.floor(frac(k*0.7548777)*128),Math.floor(frac(k*0.5698403)*128),0.012*tn.grain);
 cast(r,'finish',last?null:R.out);
 if(!last){U.uSrc.value=R.out.texture;cast(r,'up',null);}
 if(T.check)tile(r,scene,cam);
 I.calls=calls;I.triangles=tris;I.points=pts;I.lines=lns;
 }
 const _px=new Uint8Array(4*256);
 function middle(){
 const g=T.gl;g.readPixels((g.drawingBufferWidth>>1)-8,(g.drawingBufferHeight>>1)-8,16,16,g.RGBA,g.UNSIGNED_BYTE,_px);
 let m=0;for(let i=0;i<1024;i++)if((i&3)!==3&&_px[i]>m)m=_px[i];return m;
 }
 function tile(r,scene,cam){
 const m=middle(),e=T.gl.getError();if(e)throw Error('the graphics card answered with error '+e);
 if(m<16){
 const u=FX.u.uFin.value;FX.u.uFin.value=1;r.setRenderTarget(null);r.autoClear=true;r.render(scene,cam);r.autoClear=false;FX.u.uFin.value=u;
 if(middle()>2*m+12)throw Error('its picture is black');
 cast(r,T.rt.out?'up':'finish',null);
 }
 T.check=0;
 }
 function draw(r,scene,cam,t,dt){
 if(r.xr.isPresenting)return false;
 const U0=FX.u.uFin,step=LENS.step;
 if(!(step>0)||U0.value>0.5||r.getRenderTarget()){U0.value=1;if(!(step>0))pace(dt);return false;}
 const G=r.getContext();if(G.isContextLost()){fail('the graphics card took its context back');return false;}
 const auto0=r.autoClear,reset0=r.info.autoReset;
 let ok=false,why='';
 try{
 if(T.warm<=NAMES.length){while(G.getError()&&!G.isContextLost());while(warm(r));}
 r.getDrawingBufferSize(_s);if(T.step!==step||T.cw!==_s.x||T.ch!==_s.y){size(_s.x,_s.y,step);T.step=step;}
 if(T.check)while(G.getError()&&!G.isContextLost());
 passes(r,scene,cam,t,step);
 ok=!G.isContextLost();if(!ok)why='the graphics card took its context back';
 }catch(e){why=String(e&&e.message||e);}
 r.setRenderTarget(null);r.autoClear=auto0;r.info.autoReset=reset0;
 if(!ok){fail(why);return false;}
 pace(dt);return true;
 }
 function pace(dt){
 if(!LENS.auto||!(dt>0)||!LENS.top)return;
 dt=Math.min(dt,0.25);Q.up+=dt;if(Q.wait>0)Q.wait-=dt;
 if(Q.skip>0){Q.skip-=dt;return;}
 Q.n++;Q.s+=dt;if(Q.s<0.7)return;
 const f=Q.n/Q.s;Q.low=f<42?Q.low+Q.s:0;Q.high=f>56?Q.high+Q.s:0;Q.n=Q.s=0;
 if(Q.low>=2.1&&LENS.step>0){if(Q.up<6)Q.wait=42;go(LENS.step-1);}
 else if(Q.high>=6.4&&LENS.step<LENS.top&&Q.wait<=0){go(LENS.step+1);Q.up=0;}
 }
 function go(n){LENS.step=n;Q.n=Q.s=Q.low=Q.high=0;Q.skip=0.5;if(!n)sleep();}
 const sleep=()=>{
 for(const k in T.rt)if(T.rt[k]){free(T.rt[k]);T.rt[k]=null;}
 for(const k in U)if(U[k].value&&U[k].value.isTexture&&k!=='uNoi')U[k].value=null;
 T.step=-1;
 };
 function dispose(){
 sleep();for(const k in T.ps){T.ps[k].material.dispose();delete T.ps[k];}
 if(T.tri)T.tri.dispose();if(T.noise)T.noise.dispose();
 if(T.xr)T.r.xr.removeEventListener('sessionstart',T.xr);
 if(T.on)U.uNoi.value=null;
 T.tri=T.noise=T.xr=T.gl=T.r=T.cam=null;T.warm=0;T.check=0;
 }
 function fail(why){
 LENS.why=why;LENS.step=LENS.top=0;if(typeof FX!=='undefined')FX.u.uFin.value=1;
 try{dispose();}catch(e){}
 console.warn('The page\'s lens is off: '+why+'. The picture is drawn without it.');
 }
 const may=()=>!(THREE.COMPAT&&THREE.COMPAT.rev<150)&&!(typeof navigator!=='undefined'&&/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent))&&
 !(typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches&&innerWidth<900);
 function set(n,keep=true){
 n=Math.max(0,Math.min(3,Math.round(+n)||0));
 if(keep)try{localStorage.setItem(KEY,n);}catch(e){}
 LENS.top=LENS.can?n:0;Q.up=1e9;Q.wait=0;go(LENS.top);
 }
 let first=3;try{const s=localStorage.getItem(KEY);if(/^[0-3]$/.test(s))first=+s;}catch(e){}
 const can=typeof THREE!=='undefined'&&may();if(!can)first=0;
 const LENS={step:first,top:first,can,auto:true,at:new THREE.Vector3(),aperture:0,why:'',tune:{blur:1,glow:1,shade:1,vignette:1,grade:1,grain:1},draw,set,fail,dispose,
 warm:r=>{if(!LENS.step||r.xr.isPresenting)return false;try{return warm(r);}catch(e){fail(String(e&&e.message||e));return false;}},FS};
 return LENS;
})();
const STAND=(K,set)=>{
 const{THREE}=K,root=new THREE.Group(),byte=new Map();
 set.group.add(root);
 const sq=c=>{if(!byte.has(c))byte.set(c,(Array.isArray(c)?c:FX.lin(c)).map(x=>Math.round(255*Math.sqrt(Math.min(1,x)))));return byte.get(c);};
 const add=(e,parent)=>{(parent||root).add(e);return e;};
 const solid=(geo,o,parent)=>add(new THREE.Mesh(geo,FX.solid(set,Object.assign({geo},o))),parent);
 const copies=(geo,n,o,parent)=>{
 const g=FX.inst(geo,n),e=add(new THREE.Mesh(g,FX.solid(set,Object.assign({},o,{geo:g}))),parent),P=g.attributes.iPos,Q=g.attributes.iQuat,C=g.attributes.iTint;
 e.frustumCulled=false;
 e.put=(i,x,y,z,s,col,turn,high)=>{
 const p=P.array;p[4*i]=x;p[4*i+1]=y;p[4*i+2]=z;p[4*i+3]=s;
 if(col){const c=sq(col);C.array[4*i]=c[0];C.array[4*i+1]=c[1];C.array[4*i+2]=c[2];}
 if(turn!==undefined){Q.array[4*i+1]=Math.sin(turn/2);Q.array[4*i+3]=Math.cos(turn/2);}
 if(high!==undefined)C.array[4*i+3]=Math.round(255*high);
 };
 e.sent=()=>{P.needsUpdate=Q.needsUpdate=C.needsUpdate=true;};
 return e;
 };
 const dots=e=>{const p=e.at.iPos,c=e.at.iCol;e.put=(i,x,y,z,r,col,light)=>{p[4*i]=x;p[4*i+1]=y;p[4*i+2]=z;p[4*i+3]=r;if(col){const q=sq(col);c[4*i]=q[0];c[4*i+1]=q[1];c[4*i+2]=q[2];}if(light!==undefined)c[4*i+3]=Math.round(255*light);};return e;};
 const beads=(n,o,parent)=>dots(add(FX.beads(set,n,o),parent)),glow=(n,o,parent)=>dots(add(FX.glow(set,n,o),parent));
 const links=(n,o,parent)=>{
 const e=add(FX.links(set,n,o),parent),T=e.at;
 e.put=(i,a,b,w,col,light)=>{T.iA[4*i]=a[0];T.iA[4*i+1]=a[1];T.iA[4*i+2]=a[2];T.iA[4*i+3]=w;T.iB[4*i]=b[0];T.iB[4*i+1]=b[1];T.iB[4*i+2]=b[2];T.iB[4*i+3]=w;
 if(col){const q=sq(col);T.iCol[4*i]=q[0];T.iCol[4*i+1]=q[1];T.iCol[4*i+2]=q[2];}if(light!==undefined)T.iCol[4*i+3]=Math.round(255*light);};
 return e;
 };
 const threads=(curves,o,parent)=>add(FX.threads(set,curves,o),parent);
 const TYPE=['','float','vec2','vec3','vec4'];
 function attr(e,name,size,array){
 e.geometry.setAttribute(name,new THREE.InstancedBufferAttribute(array,size));e.at[name]=array;
 for(const m of[e,...e.children])m.material.vertexShader=m.material.vertexShader.replace('void main()',`attribute ${TYPE[size]} ${name};\nvoid main()`);
 }
 const inv=new THREE.Matrix4(),ro=new THREE.Vector3(),rd=new THREE.Vector3();
 function nearest(rc,n,P,step,reach,ok){
 inv.copy(set.group.matrixWorld).invert();ro.copy(rc.ray.origin).applyMatrix4(inv);rd.copy(rc.ray.direction).transformDirection(inv);let best=1,at=-1;
 for(let i=0;i<n;i++){const x=P[step*i]-ro.x,y=P[step*i+1]-ro.y,z=P[step*i+2]-ro.z,a=x*rd.x+y*rd.y+z*rd.z;if(a<.05)continue;const d2=x*x+y*y+z*z-a*a,w=reach+.006*a,q=d2/(w*w);if(q<best&&(!ok||ok(i))){best=q;at=i;}}
 return at;
 }
 function moved(){
 const q=new Float64Array(8).fill(NaN);
 return(a,b=0,c=0,d=0,e=0,f=0,g=0,h=0)=>{
 if(q[0]===a&&q[1]===b&&q[2]===c&&q[3]===d&&q[4]===e&&q[5]===f&&q[6]===g&&q[7]===h)return false;
 q[0]=a;q[1]=b;q[2]=c;q[3]=d;q[4]=e;q[5]=f;q[6]=g;q[7]=h;return true;
 };
 }
 const part=(geo,col,x=0,y=0,z=0)=>{const g=geo.index?geo.toNonIndexed():geo;g.translate(x,y,z);g.deleteAttribute('uv');const n=g.attributes.position.count,c=FX.lin(col),a=new Float32Array(3*n);for(let i=0;i<n;i++)a.set(c,3*i);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 const _p=new THREE.Vector3();
 const at=(x,y,z)=>{_p.set(x,y,z).applyMatrix4(root.matrix);return[_p.x,_p.y,_p.z];};
 const zoom=(s,x,y,z,X,Y,Z)=>{root.scale.setScalar(s);root.position.set(X-s*x,Y-s*y,Z-s*z);root.updateMatrix();};
 return{nearest,root,solid,copies,beads,glow,links,threads,attr,moved,part,at,zoom,lg:(a,b,x)=>Math.exp(Math.log(a)+(Math.log(b)-Math.log(a))*x)};
};
const ORB=(o={})=>{
 const S=o.spokes||44,T=o.turns||30,r0=o.r0||.085,r1=o.r1||1,size=o.size||.86,H=o.hub||[0,.1,0],sag=o.sag===undefined? .17:o.sag,bowl=o.bowl===undefined? .16:o.bowl,TAU=6.283185307;
 const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);},wob=Array.from({length:S},(_,k)=>rnd(k+(o.seed||0))-.5),deep=Array.from({length:S},(_,k)=>rnd(k+90)-.5);
 const phi=k=>TAU*(k+.42*wob[((k%S)+S)%S])/S,rad=u=>r0+(r1-r0)*Math.pow(Math.max(0,u)/(T-1),.93);
 const spoke=(k,r)=>{const f=phi(k),R=r*size*(1-.13*Math.sin(f)),j=((k%S)+S)%S;return[H[0]+R*Math.cos(f),H[1]+R*Math.sin(f),H[2]+size*(bowl*r*r+.035*deep[j]*r)];};
 const chord=(t,k,f)=>{const A=spoke(k,rad(t+k/S)),B=spoke(k+1,rad(t+(k+1)/S)),len=Math.hypot(A[0]-B[0],A[1]-B[1]),g=4*f*(1-f)*len*sag*(.55+.9*rnd(t*57+k));return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-g,A[2]+(B[2]-A[2])*f+.25*g];};
 const at=(t,a)=>{const s=(a-Math.floor(a))*S,k=Math.min(S-1,Math.floor(s));return chord(t,k,s-k);};
 const M=7,moor=Array.from({length:M},(_,i)=>Math.round((i+.3*(rnd(i+40)-.5))*S/M)),edge=k=>{let i=M-1;while(i>0&&moor[i]>k)i--;const a=moor[i],b=i===M-1?moor[0]+S:moor[i+1],f=Math.max(0,Math.min(1,(k-a)/(b-a)));return 1.055+.13*Math.pow(Math.abs(2*f-1),1.7);};
 function curves(c={}){
 const L=[],w=c.w||.0009,col=c.col||'#cfdde8',li=c.light===undefined? .5:c.light,add=(pts,k,l,free,seed)=>L.push({pts,w:w*k,col,light:Math.min(1,li*l),free,seed}),fine=c.fine||3;
 for(let k=0;k<S;k++){const e=edge(k);add(Array.from({length:7},(_,i)=>spoke(k,.014+(e-.014)*i/6)),.9,1,0,rnd(k));}
 for(let i=0;i<M;i++){const a=moor[i],b=i===M-1?moor[0]+S:moor[i+1];add(Array.from({length:2*(b-a)+1},(_,j)=>{const k=a+j/2,k0=Math.floor(k),A=spoke(k0,edge(k0%S)),B=spoke(k0+1,edge((k0+1)%S)),f=k-k0;return A.map((v,q)=>v+(B[q]-v)*f);}),1.5,1.2,0,rnd(i+7));
 const p=spoke(a,edge(a%S)),d=[p[0]-H[0],p[1]-H[1],p[2]-H[2]],l=Math.hypot(...d),q=c.reach||.42;for(let j=0;j<4;j++)add([j/4,(j+1)/4].map(f=>p.map((v,z)=>v+d[z]/l*q*f)),1.7,1.2*(1-j/4),0,rnd(i+17));}
 add(Array.from({length:6*22+1},(_,i)=>{const u=i/22,k=u*S,k0=Math.floor(k),r=.016+.046*u/6+.004*(rnd(i)-.5);return spoke(k0,r);}),.7,.8,.02,.3);
 for(let t=0;t<T;t++)for(let k=0;k<S;k++)add(Array.from({length:fine+1},(_,i)=>chord(t,k,i/fine)),.75,.85,.1+.9*(1-(t+k/S)/T),rnd(k+31*t));
 return L;
 }
 return{S,T,rad,spoke,at,curves,size,hub:H};
};
const MOL=(()=>{
 const EL={6:'#a9a59c',7:'#4a72e0',8:'#d9432f',9:'#9fd67a',15:'#e58a2b',16:'#ecc53a',17:'#4fb257',35:'#a4523a',53:'#7a4bb8',14:'#c8b48a',5:'#e8a58a',34:'#e0913a',26:'#c8783c',29:'#c98a52',30:'#9aa3b8',80:'#c9ced6',82:'#7f868f',48:'#d8c87c',33:'#a48ad0',24:'#8fb0a0',25:'#a58cc0',28:'#8fbf9f',27:'#6f8fd8',47:'#d5dae0',79:'#e6b84a',78:'#cfd3d6',13:'#c2c6cc',3:'#c48ad8',11:'#a88ae0',12:'#8fd07f',19:'#9a7fd8',20:'#8fc07f',50:'#9ab0b0',22:'#b8bcc4',92:'#8fcf6a'};
 const lin={},colour=(z,carbon)=>(z===6&&carbon?(Array.isArray(carbon)?carbon:FX.lin(carbon)):lin[z]||(lin[z]=FX.lin(EL[z]||'#9aa0ac')));
 const size=z=>(z===1? .7:z===6?1:z<11? .97:z<18?1.2:1.42);
 let T=null;
 function table(){
 if(T)return T;const a=k=>MODELS.arr('mols',k),M=MODELS.meta('mols'),sub=a('sub'),n=a('n'),nb=a('nb'),at=new Int32Array(65536).fill(-1),off=new Uint32Array(M.M+1),bo=new Uint32Array(M.M+1);
 for(let k=0;k<M.M;k++){at[sub[k]]=k;off[k+1]=off[k]+n[k];bo[k+1]=bo[k]+nb[k];}
 return(T={M:M.M,all:M.atoms,sub,n,nb,r:a('r'),x:a('x'),z:a('z'),b:a('b'),at,off,bo});
 }
 function of(i){
 const t=table(),k=t.at[i];if(k<0)return null;const n=t.n[k],o=t.off[k],x=new Float32Array(3*n);for(let j=0;j<n;j++)for(let c=0;c<3;c++)x[3*j+c]=t.x[c*t.all+o+j]/127;
 return{n,x,z:t.z.subarray(o,o+n),r:t.r[k],b:t.b.subarray(2*t.bo[k],2*t.bo[k+1])};
 }
 const info=name=>MODELS.meta('heroes')[name],_e=new THREE.Euler();
 function hero(K,set,name,o={}){
 const geo=MODELS.geo('heroes',name,o.level||0),mat=FX.solid(set,Object.assign({geo,coat:.45,wrap:.12},o.look)),mesh=new THREE.Mesh(geo,mat);mesh.name='molecule '+name;mesh.frustumCulled=false;mesh.visible=false;(o.parent||set.group).add(mesh);
 let s0=7;for(const c of name)s0=(s0*31+c.charCodeAt(0))%997;const ph=s0/997*6.2832;
 return{name,mesh,mat,put(x,y,z,r,on=1){const s=r*(on<=0?0:on>=1?1:on*on*(3-2*on));mesh.visible=s>1e-4;if(!mesh.visible)return;mesh.position.set(x,y,z);mesh.scale.setScalar(s);},
 turn(a,b,c){mesh.rotation.set(a,b,c,'YXZ');},tumble(t,k=1){mesh.rotation.set(.32*Math.sin(.31*t+ph)*k,.55*Math.sin(.23*t+2*ph)*k,.2*Math.sin(.19*t+3*ph)*k,'YXZ');}};
 }
 function model(K,set,o={}){
 const N=o.max||160,g=new THREE.Group(),balls=FX.beads(set,N,Object.assign({rough:.34,coat:.55,minPx:.5,order:3},o.look)),rod=new THREE.CylinderGeometry(.24,.24,1,10,1,true),rods=FX.inst(rod,2*N),sticks=new THREE.Mesh(rods,FX.solid(set,{geo:rods,rough:.34,coat:.55})),L={P:rods.attributes.iPos.array,Q:rods.attributes.iQuat.array,C:rods.attributes.iTint.array},up=new THREE.Vector3(0,1,0),dir=new THREE.Vector3(),qt=new THREE.Quaternion();sticks.frustumCulled=false;balls.name='atoms';sticks.name='bonds';g.add(sticks,balls);g.visible=false;(o.parent||set.group).add(g);let cur=-1,has=false,ph=0;
 const sq=(T,i,c,l)=>{for(let q=0;q<3;q++)T[4*i+q]=Math.round(255*Math.sqrt(Math.min(1,c[q])));T[4*i+3]=l;};
 return{group:g,get sub(){return cur;},get has(){return has;},n:0,r:1,
 show(i){if(i===cur)return has;cur=i;const m=i<0?null:of(i);has=!!m;if(!m){this.n=0;return false;}const n=Math.min(N,m.n),k=1/Math.max(m.r+.75,1.7),B=balls.at,R=m.r*k;let e=0;ph=(i*.618)%1*6.2832;this.n=m.n;this.r=m.r;
 for(let j=0;j<n;j++){const c=colour(m.z[j],o.carbon);for(let q=0;q<3;q++)B.iPos[4*j+q]=m.x[3*j+q]*R;B.iPos[4*j+3]=(m.n===1? .9:.43*size(m.z[j]))*k;sq(B.iCol,j,c,0);B.iAux[4*j]=255;}
 for(let b=0;b+1<m.b.length&&e+1<2*N;b+=2){const p=m.b[b],q=m.b[b+1];if(p>=n||q>=n)continue;for(const[u,v]of[[p,q],[q,p]]){dir.set(...[0,1,2].map(c=>.5*(m.x[3*v+c]-m.x[3*u+c])*R));const l=dir.length();for(let c=0;c<3;c++)L.P[4*e+c]=m.x[3*u+c]*R+.5*dir.getComponent(c);L.P[4*e+3]=l;qt.setFromUnitVectors(up,dir.divideScalar(l||1));qt.toArray(L.Q,4*e);sq(L.C,e,colour(m.z[u],o.carbon),0);e++;}}
 balls.geometry.instanceCount=n;rods.instanceCount=e;for(const x of[balls,sticks])for(const a in x.geometry.attributes)if(x.geometry.attributes[a].isInstancedBufferAttribute)x.geometry.attributes[a].needsUpdate=true;return true;},
 put(x,y,z,r,on=1){const s=has?r*(on<=0?0:on>=1?1:on*on*(3-2*on)):0;g.visible=s>1e-4;if(g.visible){g.position.set(x,y,z);g.scale.setScalar(s);}},
 turn(a,b,c){g.rotation.set(a,b,c,'YXZ');},tumble(t,k=1){g.rotation.set(.32*Math.sin(.31*t+ph)*k,.55*Math.sin(.23*t+2*ph)*k,.2*Math.sin(.19*t+3*ph)*k,'YXZ');}};
 }
 return{EL,colour,size,table,of,info,hero,model};
})();
SETS.table=K=>{
 const set=K.newSet('table'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const wood=new THREE.BoxGeometry(2,.06,1.2);A.solid(wood,{col:'#5a3a22',rough:.6,grain:{tile:1,scale:2,bump:.3}}).position.y=-.36;
 const cup=A.solid(new THREE.CylinderGeometry(.16,.12,.2,40),{col:'#e8e2d6',rough:.3,coat:.5});cup.position.set(.52,-.23,.1);
 const toast=A.solid(new THREE.BoxGeometry(.4,.06,.4),{col:'#a8662e',rough:.8,grain:{tile:2,scale:3,bump:.6}});toast.position.set(0,-.3,.2);
 const lemon=A.solid(new THREE.SphereGeometry(.13,32,20),{col:'#e8c02e',rough:.45,coat:.2,grain:{tile:2,scale:4,bump:.4}});lemon.position.set(-.5,-.2,.15);lemon.scale.set(1.25,1,1);
 const candle=A.solid(new THREE.CylinderGeometry(.05,.05,.4,24),{col:'#efe6cf',rough:.5,wrap:.4});candle.position.set(.62,-.13,-.35);
 const H=['caffeine','limonene','bap'].map(n=>MOL.hero(K,set,n)),from={caffeine:[.52,-.12,.1],limonene:[-.5,-.1,.15],bap:[0,-.26,.2]};
 const N=46,web=A.links(24*14+24,{light:.8,minPx:.7}),dew=A.beads(24*14,{rough:.1,coat:1,minPx:.5}),wc=[-.62,.5,-.45],P=[];
 for(let k=0;k<14;k++)for(let j=0;j<24;j++){const r=.04+.022*k,a=j/24*6.2832;P.push([wc[0]+r*Math.cos(a),wc[1]+r*Math.sin(a),wc[2]]);}
 P.forEach((p,i)=>{const k=Math.floor(i/24),j=i%24;web.put(i,p,P[k*24+(j+1)%24],.0008,C.dew,.5);dew.put(i,p[0],p[1],p[2],.004,C.dew,.2);});for(let j=0;j<24;j++)web.put(336+j,wc,P[13*24+j],.001,C.dew,.6);web.sent();dew.sent();
 const lamp=A.glow(2,{light:1});
 return Object.assign(set,{
 params:{table_wick:1,table_smoke:0,table_caffeine:0,table_limonene:0,table_bap:0,table_dim:0,table_sun:0,table_dew:0,table_pluck:0},
 mood:{top:'#17130f',low:'#0b0908',pool:'#4a3b2c',size:.9,up:.12},
 update(S,t){
 f.gain(mix(1,1.15,S.table_sun),1,1,mix(1,.45,S.table_dim));
 lamp.put(0,.62,.12,-.35,.12*S.table_wick,'#ffb060',S.table_wick);lamp.put(1,-.62,.5,-.6,.5,'#cfe0f0',.12+.2*S.table_sun);lamp.sent();
 for(const h of H){const x=S['table_'+h.name],e=x*x*(3-2*x),a=from[h.name],b=J.three[h.name];h.put(mix(a[0],b.at[0],e),mix(a[1],b.at[1],e),mix(a[2],b.at[2],e),b.r*mix(.2,1,e),x*4);h.tumble(t);}
 web.visible=dew.visible=S.table_dew>.001;web.material.uniforms.uGrow.value=1;dew.scale.setScalar(1);
 },
 anchors:{candle:()=>[.62,.1,-.35],cup:()=>[.52,-.1,.1],lemon:()=>[-.5,-.05,.15],toast:()=>[0,-.25,.2],web:()=>wc,caffeine:()=>[.52,.3,.1],limonene:()=>[-.52,.32,.1],bap:()=>[0,.5,.18]},labels:[],
 cam:{default:[0,12,3.2,0,0,0],title:[-8,14,3.1,0,.05,0],smoke:[-14,6,1.5,.5,.3,0],cup:[10,20,1.5,.45,-.1,.1],window:[-24,6,1.7,-.55,.35,-.4],toast:[12,24,1.3,0,-.15,.2],lemon:[-14,18,1.3,-.45,-.12,.2],pill:[6,28,1.1,.2,-.2,.5],rise:[0,12,2.6,0,.05,.1],three:J.three.view,web0:[-20,4,1.5,-.62,.5,-.45],web:[-20,4,1.1,-.62,.5,-.45],drop:[-16,2,.8,-.6,.5,-.4],sun:J.sun.view},
 controls:[],
 });
};
SETS.table.prep=ms=>MODELS.prep('heroes',ms);
const HALL={
 ROWS:60,CW:.0170,RH:.0212,R:.98,Y0:.745,CELL:22,WIDE:93,ORDER:[9,5,4,0,2,1,3,6,7,8,10,11],THREADS:13000,done:null,job:null,
 *make(){
 const H=HALL,S=EXPO.subs(),{N,NN}=S,M=MOL.table(),out={},ids=EXPO.ids,rnd=s=>()=>{s=Math.imul(s,48271)%2147483647;if(s<=0)s+=2147483647;return s/2147483647;};
 const C=H.CELL,W=H.WIDE,D=2*C,px=new Uint8Array(2048*2048*4),buf=new Float32Array(D*D*4),zb=new Float32Array(D*D),KEY=[-.576,.613,.539],half=[-.33,.35,.88],clumps=W*W-M.M;
 function*draw(cell,n,X,z,R,tint){
 buf.fill(0);zb.fill(-1e9);const k=(D/2-2.2)/(R+.85);let lo=1e9,hi=-1e9;for(let j=0;j<n;j++){const v=X(j,2);if(v<lo)lo=v;if(v>hi)hi=v;}const deep=Math.max(1.2,hi-lo);
 for(let j=0;j<n;j++){
 const x=D/2+X(j,0)*k,y=D/2-X(j,1)*k,zz=X(j,2),r=Math.max(1.5,.86*MOL.size(z(j))*k),c=tint||MOL.colour(z(j)),ao=.5+.5*(zz-lo+.4)/(deep+.4);
 for(let v=Math.max(0,Math.floor(y-r));v<=Math.min(D-1,y+r);v++)for(let u=Math.max(0,Math.floor(x-r));u<=Math.min(D-1,x+r);u++){
 const a=(u+.5-x)/r,b=-(v+.5-y)/r,q=a*a+b*b;if(q>1)continue;const h=Math.sqrt(1-q),d=zz+h*r/k,o=v*D+u;if(d<zb[o])continue;zb[o]=d;
 const l=Math.max(0,(a*KEY[0]+b*KEY[1]+h*KEY[2]+.12)/1.12),s=Math.pow(Math.max(0,a*half[0]+b*half[1]+h*half[2]),26)*.5,e=ao*(.20+.13*b)+l*(.45+.55*ao)*1.05;for(let c_=0;c_<3;c_++)buf[4*o+c_]=c[c_]*e+s*ao;buf[4*o+3]=1;
 }
 }
 const ox=cell%W*C,oy=Math.floor(cell/W)*C;let mr=0,mg=0,mb=0,m=0;for(let o=0;o<D*D;o++)if(buf[4*o+3]){mr+=buf[4*o];mg+=buf[4*o+1];mb+=buf[4*o+2];m++;}mr/=m||1;mg/=m||1;mb/=m||1;
 const b8=x=>Math.min(255,Math.round(255*Math.sqrt(Math.max(0,x))));
 for(let v=0;v<C;v++)for(let u=0;u<C;u++){let r=0,g=0,b=0,a=0;for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){const o=4*((2*v+j)*D+2*u+i);if(buf[o+3]){r+=buf[o];g+=buf[o+1];b+=buf[o+2];a++;}}const o=4*((oy+v)*2048+ox+u);if(a){px[o]=b8(r/a);px[o+1]=b8(g/a);px[o+2]=b8(b/a);px[o+3]=Math.round(63.75*a);}else{px[o]=b8(mr);px[o+1]=b8(mg);px[o+2]=b8(mb);}}
 }
 for(let k=0;k<M.M;k++){const o=M.off[k],all=M.all,R=M.r[k];yield*draw(k,M.n[k],(j,c)=>M.x[c*all+o+j]/127*R,j=>M.z[o+j],R);if(k%64===0)yield;}
 const Q=rnd(5),clay=FX.lin('#b3a184');for(let k=0;k<clumps;k++){const n=16+Math.floor(12*Q()),P=[];for(let j=0;j<n;j++){const a=Q()*6.2832,h=2*Q()-1,r=4.4*Math.cbrt(Q()),s=Math.sqrt(1-h*h);P.push([r*s*Math.cos(a),r*s*Math.sin(a)*.8,r*h]);}const t=.7+.5*Q();yield*draw(M.M+k,n,(j,c)=>P[j][c],()=>16,5,clay.map(v=>v*t));}
 out.px=px;
 const cloud=new Float32Array(4*N),shelf=new Float32Array(4*N),net=new Float32Array(4*N),cell=new Uint16Array(2*N),fam=new Uint8Array(4*N),aux=new Uint8Array(4*N),tone=new Uint8Array(4*N),R=rnd(77),sq=c=>FX.lin(c).map(v=>Math.round(255*Math.sqrt(v)));
 const FC=EXPO.fams.map(f=>sq(f.col)),GC=EXPO.groups.map(g=>sq(g.col)),grey=sq('#7d8088'),sorted=Array.from({length:N},(_,i)=>i).sort((a,b)=>{const na=M.at[a]<0?999:M.n[M.at[a]],nb=M.at[b]<0?999:M.n[M.at[b]];return na-nb||a-b;}),by=H.ORDER.map(()=>[]);for(const i of sorted)by[H.ORDER.indexOf(S.fam[i])].push(i);
 const cols=by.map(L=>Math.max(3,Math.ceil(L.length/H.ROWS))),gap=.022,wide=cols.reduce((a,b)=>a+b)*H.CW+gap*(cols.length+1),bays=[];let s=-wide/2;
 by.forEach((L,k)=>{const a=s+gap,w=cols[k]*H.CW;bays.push([a/H.R,(a+w)/H.R,H.ORDER[k],L.length]);L.forEach((i,j)=>{const row=Math.floor(j/cols[k]),c=j%cols[k],f=(a+(c+.5)*H.CW)/H.R;shelf[4*i]=H.R*Math.sin(f);shelf[4*i+1]=H.Y0-(row+.5)*H.RH;shelf[4*i+2]=.12-H.R*Math.cos(f);shelf[4*i+3]=Math.min(1,.55*(.5+a/wide)+.30*row/H.ROWS+.15*R());});s=a+w;});
 const clear=Object.values(EXPO.join.three).filter(v=>v.r);
 for(let i=0;i<N;i++){
 let x,y,z;for(let k=0;k<40;k++){const a=R()*6.2832,h=2*R()-1,r=Math.pow(R(),.42)*(.80+.28*R()),q=Math.sqrt(1-h*h);x=1.12*r*q*Math.cos(a);z=.95*r*q*Math.sin(a);y=.80*r*h;if(z<.55&&clear.every(c=>Math.hypot(x-c.at[0],y-c.at[1])>1.25*c.r||z<c.at[2]-c.r))break;}
 const k=M.at[i],n=k<0?24:M.n[k],r=.0050+.0036*Math.min(1.25,Math.pow((k<0?5:M.r[k])/6,.8));cloud.set([x,y,z,r],4*i);if(i<NN){const p=S.at(i);net.set([p[0]*.98,p[1]*.98,p[2]*.98,S.comm[i]],4*i);}else net.set([0,0,0,254],4*i);
 const c=k<0?M.M+i%clumps:k;cell[2*i]=c%W;cell[2*i+1]=Math.floor(c/W);fam.set([...FC[S.fam[i]],0],4*i);aux.set([255,R()*255,R()*255,R()*255],4*i);tone.set([...(S.comm[i]<20?GC[S.comm[i]]:grey),0],4*i);if(i%512===0)yield;
 }
 for(const i of EXPO.clot.members)tone[4*i+3]=255;
 Object.assign(out,{cloud,shelf,net,cell,fam,aux,tone,bays});
 const L=S.links,m=L.length/2,use=new Uint8Array(m),have=new Uint8Array(N);let n=0;for(let k=0;k<m&&n<H.THREADS;k++){const a=L[2*k],b=L[2*k+1];if(have[a]<2||have[b]<2){use[k]=1;n++;have[a]++;have[b]++;}}
 {const w=rnd(9);for(let k=0;k<m&&n<H.THREADS;k++)if(!use[k]&&w()<.5){use[k]=1;n++;}}yield;
 const A=new Float32Array(4*n),B=new Float32Array(4*n),sa=new Float32Array(4*n),sb=new Float32Array(4*n),lc=new Uint8Array(4*n),la=new Uint8Array(4*n),lt=new Uint8Array(4*n),gold=sq('#e9b765'),E=rnd(31);let j=0;
 const deal=Array.from({length:m},(_,k)=>k).filter(k=>use[k]).map(k=>[E(),k]).sort((p,q)=>p[0]-q[0]);
 for(const[,k]of deal){const a=L[2*k],b=L[2*k+1],one=S.comm[a]===S.comm[b];for(let c=0;c<3;c++){A[4*j+c]=net[4*a+c];B[4*j+c]=net[4*b+c];sa[4*j+c]=shelf[4*a+c];sb[4*j+c]=shelf[4*b+c];}sa[4*j+3]=shelf[4*a+3];sb[4*j+3]=shelf[4*b+3];A[4*j+3]=B[4*j+3]=one? .00075:.0006;const far=Math.hypot(A[4*j]-B[4*j],A[4*j+1]-B[4*j+1],A[4*j+2]-B[4*j+2]);
 lc.set([...gold,Math.round(255*(one? .85:.45)*Math.min(1,.16/Math.max(.05,far)+.12))],4*j);la.set([0,255,E()*255,one?S.comm[a]:255],4*j);lt.set([...(one&&S.comm[a]<20?GC[S.comm[a]]:grey),S.fam[a]===S.fam[b]?255:0],4*j);j++;}
 Object.assign(out,{A,B,sa,sb,lc,la,lt});yield;
 const bp=[shelf[4*ids.bap],shelf[4*ids.bap+1],shelf[4*ids.bap+2]],nearby=[];for(let i=0;i<N;i++){const d=Math.hypot(shelf[4*i]-bp[0],1.25*(shelf[4*i+1]-bp[1]),shelf[4*i+2]-bp[2]);if(d<.30)nearby.push([d,i]);}nearby.sort((p,q)=>p[0]-q[0]);
 const at=[],ac=[],am=[],hot=FX.lin(EXPO.colours.bap),clayC=FX.lin('#cfc6b4'),close=new Uint8Array(N);let atoms=0;for(const[,i]of nearby){const k=M.at[i],n1=k<0?0:M.n[k];if(!n1)continue;if(atoms+n1>11000)break;const o=M.off[k],R1=M.r[k],sc=.0079/Math.max(5.2,R1+.8),f=Math.atan2(shelf[4*i],.12-shelf[4*i+2]),cf=Math.cos(f),sf=Math.sin(f),base=shelf[4*i+1]-.5*H.RH+.0022;let low=1e9;for(let q=0;q<n1;q++)low=Math.min(low,M.x[M.all+o+q]/127*R1);close[i]=1;const fc=FX.lin(EXPO.fams[S.fam[i]].col);
 for(let q=0;q<n1;q++){const x=M.x[o+q]/127*R1*sc,y=(M.x[M.all+o+q]/127*R1-low+.8)*sc,z=(M.x[2*M.all+o+q]/127*R1)*sc,zz=M.z[o+q],c=MOL.colour(zz,i===ids.bap?hot:clayC);at.push(shelf[4*i]+x*cf-z*sf*-1*-1,base+y,shelf[4*i+2]+x*sf+z*cf+.001,.74*MOL.size(zz)*sc);ac.push(...c.map(v=>Math.round(255*Math.sqrt(v))),0);am.push(255,...fc.map(v=>Math.round(255*Math.sqrt(v))));}atoms+=n1;}
 for(let i=0;i<N;i++)if(close[i])aux[4*i]=0;out.near=Float32Array.from(at);out.nearCol=Uint8Array.from(ac);out.nearFam=Uint8Array.from(am);out.bap=bp;
 return out;
 },
 prep(ms){const H=HALL;if(!MODELS.prep('subs mols heroes'))return false;if(H.done)return!H.tex||!MODELS.send||true;H.job=H.job||MODELS.away('hall/all',function*(){return yield*HALL.make();})();const end=performance.now()+Math.min(12,ms||12);do{const r=H.job.next();if(r.done){H.done=r.value;H.job=null;return true;}if(r.value)return false;}while(performance.now()<end);return false;},
};
SETS.hall=K=>{
 const set=K.newSet('hall'),A=STAND(K,set),H=HALL,D=H.done,S=EXPO.subs(),J=EXPO.join,ids=EXPO.ids,N=S.N,NN=S.NN,C=EXPO.colours,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},mix=(a,b,x)=>a+(b-a)*x,V4=(...a)=>({value:new THREE.Vector4(...a)});
 FX.of(set).gain(1,1,1,1);
 const uHall=V4(0,0,0,0),uMore=V4(0,0,0,0),uTell=V4(0,0,0,0),uPick=V4(-1,0,0,0),G3=[2,8,15];
 const WAYS=`
uniform vec4 uHall, uMore, uTell;
float hEase(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float hShelf(float d) { return hEase(uHall.x * 1.7 - d * 0.7); }
float hNet(float d) { return hEase(uHall.y * 1.6 - d * 0.6); }
uniform vec4 uPick;
float hLit(float g) { float w = abs(g - ${G3[0]}.0) < 0.5 ? uMore.x : abs(g - ${G3[1]}.0) < 0.5 ? uMore.y : abs(g - ${G3[2]}.0) < 0.5 ? uMore.z : 0.0, any = max(uMore.x, max(uMore.y, uMore.z)); return mix(1.0, 0.13 + 1.45 * w, any) * mix(1.0, abs(g - uPick.x) < 0.5 ? 1.55 : 0.12, uPick.y) * (1.0 - 0.72 * uPick.z); }`;
 const tex=new THREE.DataTexture(D.px,2048,2048,THREE.RGBAFormat,THREE.UnsignedByteType);tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;tex.name='hall molecules';
 const dust=FX.beads(set,N,{minPx:.9,order:2,uniforms:{uHall,uMore,uTell,uPick,uPic:{value:tex}},head:`#ifdef attribute
attribute vec4 iShelf, iNet, iTone; attribute vec2 iCell;
${WAYS}
#endif
varying vec4 vUv4; flat varying vec3 vTint;`,fhead:'uniform sampler2D uPic;',move:`
{ float sh = hShelf(iShelf.w), ne = hNet(iShelf.w), h1 = iAux.y, h2 = iAux.z, h3 = iAux.w; vec3 fl = 0.022 * vec3(sin(uT * (0.21 + 0.2 * h1) + 40.0 * h2), sin(uT * (0.17 + 0.2 * h2) + 40.0 * h3) - 0.3, sin(uT * (0.19 + 0.2 * h3) + 40.0 * h1)), Q = iShelf.xyz, D = P + fl, G = iNet.xyz + 0.10 * fl;
float beam = dot(D.xy, vec2(0.70, 0.71)) + 0.25 * D.z; beam = 0.20 + 1.55 * exp(-beam * beam * 9.0) + 0.30 * exp(-pow(beam - 0.62, 2.0) * 30.0);
float up = sh * (1.0 - sh); P = mix(D, Q, sh) + vec3(0.0, 0.55, 0.35) * up * (0.5 + h1); P.z += 0.006 * sh; up = ne * (1.0 - ne); P = mix(P, G, ne) + vec3(0.5 * (h1 - 0.5), 0.35 * (h2 - 0.2), 1.0 * h3) * up;
float born = smoothstep(0.0, 0.25, uHall.z * 1.3 - length(iPos.xyz) * 0.75 - 0.28 * h1); r *= born * mix(1.15, 1.0, sh) * mix(1.0, 1.35, ne); if (iNet.w > 253.5) r *= 1.0 - ne; r *= 1.0 - step(0.001, uTell.x) * (1.0 - iAux.x); r *= 1.0 + 1.15 * step(0.90, h2) * (1.0 - sh) * (1.0 - ne);
float on = max(sh, ne), lit = mix(beam, 1.0, on); vec3 sunny = mix(mix(vec3(0.62, 0.80, 1.05), vec3(1.12, 0.95, 0.72), clamp(beam * 0.75 - 0.15, 0.0, 1.0)), vec3(1.0), on); vec3 tone = iTone.rgb * iTone.rgb; float g = iNet.w, w = hLit(g), clot = iTone.a; w *= mix(1.0, mix(0.16, 1.9, clot), uMore.w); r *= 1.0 + 1.1 * clot * uMore.w; tone = mix(tone, vec3(0.75, 0.12, 0.08), clot * uMore.w);
vec3 own = mix(vec3(1.0), col * 1.9 + 0.10, clamp(sh * 1.2, 0.0, 1.0)); own = mix(own, mix(vec3(1.0), col * 1.9 + 0.10, 0.30), uTell.x); own = mix(own, tone * 1.9 + 0.08, uHall.w); vTint = own * sunny * (lit * w * 1.15);
float tw = (h1 - 0.5) * 1.5 * (1.0 - sh * (1.0 - ne)) + 0.25 * sin(uT * (0.2 + 0.3 * h2) + 30.0 * h3) * (1.0 - sh * (1.0 - ne)); vUv4 = vec4(iCell, cos(tw), sin(tw)); shade = 1.0; }`,
 body:`{ vec2 u = vec2(vQ.x * vUv4.z + vQ.y * vUv4.w, vQ.y * vUv4.z - vQ.x * vUv4.w); vec4 tx = texture2D(uPic, (vUv4.xy + 0.5 + vec2(u.x, -u.y) * ${(.5*(H.CELL-2)/H.CELL).toFixed(4)}) * ${(H.CELL/2048).toFixed(6)}); a = clamp((tx.a - 0.42) * max(1.0, vPxr * 0.28) + 0.5, 0.0, 1.0); if (a < 0.03) discard; vec3 c = tx.rgb * tx.rgb * vTint; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`});
 dust.name='molecules';dust.at.iPos.set(D.cloud);dust.at.iCol.set(D.fam);dust.at.iAux.set(D.aux);
 const more=(e,name,size,arr,norm)=>e.geometry.setAttribute(name,new THREE.InstancedBufferAttribute(arr,size,!!norm));more(dust,'iShelf',4,D.shelf);more(dust,'iNet',4,D.net);more(dust,'iTone',4,D.tone,true);more(dust,'iCell',2,D.cell);set.group.add(dust);
 const nl=D.A.length/4,L=FX.links(set,nl,{own:{iA:D.A,iB:D.B,iCol:D.lc,iAux:D.la},light:1,minPx:.75,hot:.10,uniforms:{uHall,uMore,uTell,uPick},head:`#ifdef attribute
attribute vec4 iSa, iSb, iTone;
${WAYS}
#endif`,move:`
{ float na = hNet(iSa.w), nb = hNet(iSb.w), n = min(na, nb), ch = iAux.z; A.xyz = mix(iSa.xyz + vec3(0.0, 0.0, 0.01), A.xyz, na); B.xyz = mix(iSb.xyz + vec3(0.0, 0.0, 0.01), B.xyz, nb); Ta = B.xyz - A.xyz; Tb = Ta;
float on = smoothstep(0.0, 0.12, uTell.y * 1.1 - ch), l = length(Ta), g = iAux.w * 255.0; light = mix(ch < 0.30 ? 0.30 * min(1.0, 0.25 / max(l, 0.02)) : 0.0, light, smoothstep(0.25, 1.0, n)) * on; vec3 tone = iTone.rgb * iTone.rgb; col = mix(col, tone * 1.15 + 0.04, uHall.w * 0.9); light *= mix(1.0, g > 250.0 ? mix(1.0, 0.18, max(uMore.x, max(uMore.y, uMore.z))) * (1.0 - 0.88 * max(uPick.y, uPick.z)) : hLit(g), 1.0) * (1.0 - 0.85 * uMore.w); }`});
 L.name='threads';more(L,'iSa',4,D.sa);more(L,'iSb',4,D.sb);more(L,'iTone',4,D.lt,true);set.group.add(L);
 const cab=(()=>{
 const P=[],Q=[],CO=[],MA=[],RW=[],I=[],wood=FX.lin('#6a4022'),dark=FX.lin('#3d2414'),pale=FX.lin('#7a4c29'),brass=FX.lin('#c0904a'),zc=.12,pt=(f,r,y)=>[r*Math.sin(f),y,zc-r*Math.cos(f)],top=H.Y0,low=H.Y0-H.ROWS*H.RH,back_=H.R+.018,lip=H.R-.0125,W_=[.55,0],base=-.735;
 const quad=(a,b,c,d,n,col,ma,row)=>{const o=P.length/3;for(const p of[a,b,c,d]){P.push(...p);RW.push(row);}for(const m of Array.isArray(n[0])?n:[n,n,n,n])Q.push(...m);for(let k=0;k<4;k++){CO.push(...col);MA.push(...ma[k%ma.length]);}I.push(o,o+1,o+2,o,o+2,o+3);};
 const inw=f=>[-Math.sin(f),0,Math.cos(f)],sd=f=>[Math.cos(f),0,Math.sin(f)],mixn=(a,b,x)=>{const v=a.map((q,i)=>q+(b[i]-q)*x),l=Math.hypot(...v);return v.map(q=>q/l);};
 const sun=f=>.62+.38*Math.max(-1,Math.min(1,f/1.1)),capped=y=>{const x=Math.max(0,Math.min(1,(top-y)/.075));return .25+.75*x*x*(3-2*x);};
 for(const[a,b]of D.bays){const seg=Math.max(1,Math.round((b-a)/.10));for(let s=0;s<seg;s++){const f0=a+(b-a)*s/seg,f1=a+(b-a)*(s+1)/seg,n4=[inw(f0),inw(f1),inw(f1),inw(f0)],l0=sun(f0),l1=sun(f1),e0=s===0? .72:1,e1=s===seg-1? .72:1;
 for(let r=0;r<=H.ROWS;r++){const y=H.Y0-r*H.RH,big=r%10===0,th=big? .0030:.0016,row=r/H.ROWS,c=capped(y);
 if(r<H.ROWS)quad(pt(f0,back_,y-H.RH),pt(f1,back_,y-H.RH),pt(f1,back_,y-th),pt(f0,back_,y-th),n4,dark,[[.6,0,.78*e0,.30*c*l0],[.6,0,.78*e1,.30*c*l1],[.6,0,.22*e1,0],[.6,0,.22*e0,0]],row);
 quad(pt(f0,lip,y-th),pt(f1,lip,y-th),pt(f1,lip,y),pt(f0,lip,y),n4,big?brass:pale,big?[[.36,.85,1,c*l0],[.36,.85,1,c*l1]]:[[.42,0,.9,.8*c*l0],[.42,0,.9,.8*c*l1],[.42,0,1,c*l1],[.42,0,1,c*l0]],row);
 if(y<.60)quad(pt(f0,lip,y),pt(f1,lip,y),pt(f1,back_,y),pt(f0,back_,y),[0,1,0],wood,[[...W_,.9,.95*c*l0],[...W_,.9,.95*c*l1],[...W_,.45,.05],[...W_,.45,.05]],row);else quad(pt(f0,back_,y-th),pt(f1,back_,y-th),pt(f1,lip,y-th),pt(f0,lip,y-th),[0,-1,0],wood,[[...W_,.25,0],[...W_,.25,0],[...W_,.7,0],[...W_,.7,0]],row);}}}
 const e2=.022/H.R,ends=[D.bays[0][0]-e2,...D.bays.map(b=>b[1])],fa=ends[0],fz=ends[ends.length-1]+e2;
 for(const f of ends){const a=f+.0012,b=f+e2-.0012,m=(a+b)/2,r0=lip-.009,r1=lip-.004;for(let k=0;k<6;k++){const y1=top-(top-low)*k/6,y0=top-(top-low)*(k+1)/6,c1=capped(y1),c0=capped(y0),l=sun(f),row=(k+.5)/6;
 const strip=(p,q,rp,rq,np,nq,op=1)=>quad(pt(p,rp,y0),pt(q,rq,y0),pt(q,rq,y1),pt(p,rp,y1),[np,nq,nq,np],wood,[[.40,0,op,c0*l],[.40,0,op,c0*l],[.40,0,op,c1*l],[.40,0,op,c1*l]],row),L=sd(f).map(v=>-v),R=sd(f),F=inw(f),w=(b-a);
 strip(a,a+.22*w,r1,r0,mixn(L,F,.25),F);strip(a+.22*w,m-.06*w,r0,r0,F,F);strip(m-.06*w,m,r0,r0+.003,mixn(F,R,.5),mixn(F,R,.5),.5);strip(m,m+.06*w,r0+.003,r0,mixn(F,L,.5),mixn(F,L,.5),.5);strip(m+.06*w,b-.22*w,r0,r0,F,F);strip(b-.22*w,b,r0,r1,F,mixn(R,F,.25));
 quad(pt(a,r1,y0),pt(a,back_,y0),pt(a,back_,y1),pt(a,r1,y1),L,wood,[[.5,0,.8,.1],[.5,0,.3,0],[.5,0,.3,0],[.5,0,.8,.1]],row);quad(pt(b,r1,y0),pt(b,back_,y0),pt(b,back_,y1),pt(b,r1,y1),R,wood,[[.5,0,.8,.9*c0*l],[.5,0,.3,.1],[.5,0,.3,.1],[.5,0,.8,.9*c1*l]],row);}}
 const n=64,run=(prof,row,col)=>{for(let k=0;k<n;k++)for(let j=0;j+1<prof.length;j++){const a=fa-.004+(fz-fa+.008)*k/n,b=fa-.004+(fz-fa+.008)*(k+1)/n,[x0,y0,o0]=prof[j],[x1,y1,o1]=prof[j+1],nx=y1-y0,ny=x1-x0,l=Math.hypot(nx,ny)||1,nn=f=>[-Math.sin(f)*nx/l,-ny/l,Math.cos(f)*nx/l];
 quad(pt(a,lip-x0,y0),pt(b,lip-x0,y0),pt(b,lip-x1,y1),pt(a,lip-x1,y1),[nn(a),nn(b),nn(b),nn(a)],col||wood,[[.38,0,o0,o0*sun(a)],[.38,0,o0,o0*sun(b)],[.38,0,o1,o1*sun(b)],[.38,0,o1,o1*sun(a)]],row);}};
 run([[.004,top-.002,.5],[.016,top+.001,.4],[.016,top+.012,.9],[.020,top+.014,.5],[.024,top+.022,.7],[.032,top+.032,.85],[.042,top+.038,.9],[.044,top+.040,.5],[.050,top+.042,.8],[.050,top+.056,1],[.046,top+.060,1],[-.03,top+.066,1]],0);
 run([[-.03,base,.2],[.034,base,.4],[.034,base+.030,.9],[.028,base+.036,1],[.024,base+.038,.7],[.020,base+.040,.8]],1);
 run([[.020,low-.030,.5],[.030,low-.027,.7],[.034,low-.022,.95],[.034,low-.012,1],[.028,low-.008,1],[-.03,low-.006,.9]],.97);
 const y1=low-.030,y0=base+.040,rows=2,dh=(y1-y0)/rows;for(let k=0;k<32;k++){const p=fa+(fz-fa)*k/32,q=fa+(fz-fa)*(k+1)/32;quad(pt(p,lip-.002,y0),pt(q,lip-.002,y0),pt(q,lip-.002,y1),pt(p,lip-.002,y1),[inw(p),inw(q),inw(q),inw(p)],dark,[[.7,0,.12,0]],1);}
 for(const[a,b]of D.bays){const m=Math.max(1,Math.round((b-a)/.125));for(let j=0;j<m;j++)for(let r=0;r<rows;r++){
 const g=.004,u0=a+(b-a)*j/m+g*.7,u1=a+(b-a)*(j+1)/m-g*.7,v0=y0+dh*r+g,v1=y0+dh*(r+1)-g,ro=lip-.012,ri=lip-.019,bv=.009,L=.92*sun((u0+u1)/2),seg=3;
 for(let k=0;k<seg;k++){const p=u0+(u1-u0)*k/seg,q=u0+(u1-u0)*(k+1)/seg,P0=u0+bv+(u1-u0-2*bv)*k/seg,P1=u0+bv+(u1-u0-2*bv)*(k+1)/seg,F=f=>inw(f),up=f=>mixn(inw(f),[0,1,0],.42),dn=f=>mixn(inw(f),[0,-1,0],.42);
 quad(pt(p,ro,v0),pt(q,ro,v0),pt(P1,ri,v0+bv),pt(P0,ri,v0+bv),[dn(p),dn(q),dn(q),dn(p)],wood,[[.4,0,.6,.35*L]],1);quad(pt(P0,ri,v1-bv),pt(P1,ri,v1-bv),pt(q,ro,v1),pt(p,ro,v1),[up(p),up(q),up(q),up(p)],wood,[[.36,0,.95,L]],1);
 quad(pt(P0,ri,v0+bv),pt(P1,ri,v0+bv),pt(P1,ri,v1-bv),pt(P0,ri,v1-bv),[F(P0),F(P1),F(P1),F(P0)],pale,[[.38,0,.95,L]],1);}
 const Lf=mixn(inw(u0),sd(u0).map(v=>-v),.42),Rt=mixn(inw(u1),sd(u1),.42);quad(pt(u0,ro,v0),pt(u0+bv,ri,v0+bv),pt(u0+bv,ri,v1-bv),pt(u0,ro,v1),Lf,wood,[[.38,0,.9,L]],1);quad(pt(u1-bv,ri,v0+bv),pt(u1,ro,v0),pt(u1,ro,v1),pt(u1-bv,ri,v1-bv),Rt,wood,[[.4,0,.7,.5*L]],1);
 ball(pt((u0+u1)/2,ri-.008,(v0+v1)/2),.0085,brass,[.28,.95,1,L],1);}}
 for(const f of ends){const a=f+.0010,b=f+e2-.0010,l=.9*sun(f),r0=lip-.026;quad(pt(a,r0,y0),pt(b,r0,y0),pt(b,r0,y1),pt(a,r0,y1),inw(f+e2/2),wood,[[.38,0,.95,l]],1);quad(pt(a,r0,y0),pt(a,lip,y0),pt(a,lip,y1),pt(a,r0,y1),sd(a).map(v=>-v),wood,[[.45,0,.8,.1]],1);quad(pt(b,r0,y0),pt(b,lip,y0),pt(b,lip,y1),pt(b,r0,y1),sd(b),wood,[[.45,0,.8,.8*l]],1);}
 function ball(c,r,col,ma,row){const m=7,w=10;for(let i=0;i<m;i++)for(let j=0;j<w;j++){const v=(i_,j_)=>{const t=Math.PI*i_/m,p=2*Math.PI*j_/w;return[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];},q=[v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)];quad(...q.map(d=>c.map((x,e)=>x+r*d[e])),q,col,[ma],row);}}
 function rod(a,b,r,col,ma,row,w=10){const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),z=d.map(v=>v/l),x=mixn(Math.abs(z[1])>.9?[1,0,0]:[0,1,0],z,0),k=x.reduce((q,v,i)=>q+v*z[i],0),X=(v=>{const m=Math.hypot(...v);return v.map(q=>q/m);})(x.map((v,i)=>v-k*z[i])),Y=[z[1]*X[2]-z[2]*X[1],z[2]*X[0]-z[0]*X[2],z[0]*X[1]-z[1]*X[0]];for(let j=0;j<w;j++){const n_=u=>X.map((v,i)=>v*Math.cos(u)+Y[i]*Math.sin(u)),u0=2*Math.PI*j/w,u1=2*Math.PI*(j+1)/w,n0=n_(u0),n1=n_(u1);quad(a.map((v,i)=>v+r*n0[i]),a.map((v,i)=>v+r*n1[i]),b.map((v,i)=>v+r*n1[i]),b.map((v,i)=>v+r*n0[i]),[n0,n1,n1,n0],col,[ma],row);}}
 {const yr=.690,rr=lip-.030,f=-.92,w=.072,up=[f-w,f+w].map(q=>pt(q,rr-.006,yr+.05)),dn=[f-w*1.32,f+w*1.32].map(q=>pt(q,rr-.30,base+.014));for(let k=0;k<40;k++){const p=fa+.02+(fz-fa-.04)*k/40,q=fa+.02+(fz-fa-.04)*(k+1)/40;rod(pt(p,rr,yr),pt(q,rr,yr),.0042,brass,[.28,.95,1,sun(p)],.3,8);}for(const g of ends)rod(pt(g+e2/2,rr,yr),pt(g+e2/2,lip-.005,yr),.003,brass,[.3,.95,.9,.8],.3,6);
 for(let j=0;j<2;j++){rod(dn[j],up[j],.0085,pale,[.36,0,1,.85],.5,10);ball(dn[j],.013,brass,[.3,.9,.9,.8],1);ball(up[j],.010,brass,[.28,.95,1,.8],.3);}const nr=11;for(let k=0;k<nr;k++){const x=(k+.6)/nr,a=dn[0].map((v,i)=>v+(up[0][i]-v)*x),b=dn[1].map((v,i)=>v+(up[1][i]-v)*x);rod(a,b,.0055,pale,[.4,0,1,.85],.5,8);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(CO,3));g.setAttribute('aMat',new THREE.Float32BufferAttribute(MA,4));g.setAttribute('aRow',new THREE.Float32BufferAttribute(RW,1));g.setIndex(I);
 const uCab=V4(0,0,0,0),m=new THREE.Mesh(g,FX.solid(set,{geo:g,rough:.5,side:THREE.DoubleSide,coat:.08,grain:{tile:1,scale:1.3,bump:.10,col:.42,rough:.25},uniforms:{uCab},head:'#ifdef attribute\nattribute float aRow;\nuniform vec4 uCab;\n#endif',move:'{ float g = clamp(uCab.x * 1.8 - 0.8 * (1.0 - aRow), 0.0, 1.0), e = g * g * (3.0 - 2.0 * g), f = atan(p.x, 0.12 - p.z); float r = length(vec2(p.x, 0.12 - p.z)), r2 = mix(1.04, r, e); p.x = r2 * sin(f); p.z = 0.12 - r2 * cos(f); p.y -= 0.16 * (1.0 - e) * (1.0 - e); on *= smoothstep(0.0, 0.8, g); }'}));m.name='cabinet';m.frustumCulled=false;set.group.add(m);m.uCab=uCab;return m;
 })();
 const ground=FX.floor(set,{r:1.6,y:-.735,col:'#8a6242',rough:.34,gloss:1.2,grain:{tile:1,scale:.9,bump:.2,col:.5,rough:.3},shade:(x,z)=>{const r=Math.hypot(x,z-.12),f=Math.abs(Math.atan2(x,.12-z)),k=Math.max(0,Math.min(1,(H.R-.05-r)/.25)),s_=k*k*(3-2*k),side=st(1.35,2.0,f),in_=s_+(1-s_)*side,left=Math.max(0,Math.min(1,(x+.85-.35*z)/.7));return[.12+.88*in_,.85*in_*left];}});ground.name='floor';set.group.add(ground);
 const nn=D.near.length/4,near=FX.beads(set,nn,{rough:.38,coat:.35,minPx:.4,order:3,uniforms:{uTell},head:'#ifdef attribute\nuniform vec4 uTell;\n#endif',move:'{ vec3 fm = iAux.yzw * iAux.yzw; vec3 far = col * (fm * 1.9 + 0.10); col = mix(far, mix(col, far, 0.30), uTell.x); shade = 1.0; }'});near.name='atoms';near.at.iPos.set(D.near);near.at.iCol.set(D.nearCol);near.at.iAux.set(D.nearFam);set.group.add(near);
 const he=(n,o)=>MOL.hero(K,set,n,o),three=['limonene','bap','caffeine'].map(n=>[he(n),J.three[n],ids[n]]),two=['des','zea'].map(n=>[he(n),J.pair[n],ids[n]]),F4=EXPO.clot,four=[['heparin5','heparin',S.label.indexOf('calcium heparin')],['ee','ee',S.label.indexOf('Contraceptives, Oral, Combined')],['dye','dye',ids.dye],['clobazam','clobazam',ids.clobazam]].map(([n,k,i])=>[he(n),J.four[k],i]);
 const haze=A.glow(5,{light:1,fall:2.2});haze.name='haze';for(let i=0;i<5;i++){const k=i/4*2-1;haze.put(i,-.62*k,.60*k,-.35,.62,'#ffe2b8',.055);}haze.sent();
 const teth=A.links(4,{light:1,hot:.25,minPx:.9});teth.name='tethers';
 const tie=A.links(1,{light:1.2,hot:.35,minPx:1}),lamp=A.glow(3,{light:1,fall:5}),sh=i=>[D.shelf[4*i],D.shelf[4*i+1],D.shelf[4*i+2]],ne=i=>[D.net[4*i],D.net[4*i+1],D.net[4*i+2]],cl=i=>[D.cloud[4*i],D.cloud[4*i+1],D.cloud[4*i+2]];
 const cen=g=>{const p=[0,0,0];let n=0;for(let i=0;i<S.NN;i++)if(S.comm[i]===g){const q=ne(i);for(let c=0;c<3;c++)p[c]+=q[c];n++;}return p.map(v=>v/n);},mid=G3.map(cen),ck=(()=>{const p=[0,0,0];for(const i of F4.members)ne(i).forEach((v,c)=>{p[c]+=v/F4.members.length;});return p;})(),ck4=four.map(f=>ne(f[2])),FC4=['#5fd6c2','#ff9ec4','#ffc45c','#9aa8ff'],now={sh:0,ne:0},bp=D.bap,bf=Math.atan2(bp[0],.12-bp[2])*57.2958,_a=[0,0,0],_b=[0,0,0];
 const NEAR=48,own=MOL.model(K,set,{max:160}),ownT=A.links(NEAR+1,{light:1.1,hot:.3,minPx:.9}),ownD=A.glow(NEAR+2,{light:1,fall:4}),pk={sub:-1,L:[],at:[0,0,0]};ownT.name='its threads';ownD.name='its places';ownT.visible=ownD.visible=false;
 function drawOwn(k,t){
 const i=pk.sub,inNet=now.ne>.5,on=i>=0&&k>.001&&(inNet?i<NN:now.sh>.5);own.group.visible=ownT.visible=ownD.visible=on;if(!on)return;const p=inNet?ne(i):sh(i),at=pk.at,L=inNet?pk.L:[];
 if(inNet){at[0]=.72*p[0];at[1]=Math.min(.62,p[1]+.24);at[2]=Math.max(.55,p[2]+.25);}else{at[0]=.55*p[0];at[1]=.7*p[1]+.05;at[2]=.30;}
 own.tumble(t);own.put(at[0],at[1],at[2],.15*Math.min(1.6,Math.max(1,Math.sqrt(own.r/4.5))),k);ownT.put(0,p,at,.0012,C.thread,.8*k);ownD.put(0,p[0],p[1],p[2],.035,C.thread,.8*k);ownD.put(1,at[0],at[1],at[2],.30,C.thread,(own.has? .10:.5)*k);
 for(let j=0;j<NEAR;j++){const q=j<L.length?ne(L[j]):p;ownT.put(j+1,p,q,.0010,C.thread,j<L.length? .75*k:0);ownD.put(j+2,q[0],q[1],q[2],.018,C.thread,j<L.length? .7*k:0);}ownT.sent();ownD.sent();
 }
 const bayAt=Object.fromEntries(D.bays.map(([a,b,k])=>['bay'+k,()=>[H.R*Math.sin((a+b)/2)*.97,H.Y0+.10,.12-H.R*Math.cos((a+b)/2)*.97]]));
 const go=(h,a,b,e,r0,r1,on)=>h.put(mix(a[0],b[0],e),mix(a[1],b[1],e)+.12*e*(1-e),mix(a[2],b[2],e)+.3*e*(1-e),mix(r0,r1,e),on);
 const own_={D,near,now,
 show(V){pk.sub=V&&V.sub>=0?V.sub:-1;pk.L=pk.sub>=0&&pk.sub<NN?S.partners(pk.sub,NEAR).map(q=>q[0]):[];if(pk.sub>=0)own.show(pk.sub);if(V&&V.grp>=0)uPick.value.x=V.grp;},
 pick:rc=>(now.ne>.98?A.nearest(rc,NN,D.net,4,.008):now.ne<.02&&now.sh>.98?A.nearest(rc,N,D.shelf,4,.009):-1),pos:i=>(now.ne>.5?ne(i):sh(i)),get ownAt(){return pk.at;},mid:g=>cen(g)};
 return Object.assign(set,{
 params:{hall_in:0,hall_shelf:0,hall_close:0,hall_bap:0,hall_pair:0,hall_links:0,hall_net:0,hall_comm:0,hall_g0:0,hall_g1:0,hall_g2:0,hall_clot:0,hall_four:0,hall_mine:0,hall_grp:0},
 mood:{top:'#15130f',low:'#0a0908',pool:'#3d372f',size:.95,up:.1},
 update(Q,t){
 uHall.value.set(Q.hall_shelf,Q.hall_net,Q.hall_in,Q.hall_comm);uMore.value.set(Q.hall_g0,Q.hall_g1,Q.hall_g2,st(0,1,Q.hall_clot));uTell.value.set(Q.hall_close,Q.hall_links,0,0);now.sh=Q.hall_shelf;now.ne=Q.hall_net;uPick.value.y=Q.hall_grp;uPick.value.z=Q.hall_mine;drawOwn(Q.hall_mine,t);
 const c=Q.hall_shelf*(1-st(.0,.75,Q.hall_net));cab.visible=c>.02&&Q.hall_net<.75;cab.uCab.value.x=Q.hall_net>0?1-st(.05,.75,Q.hall_net):st(0,.62,Q.hall_shelf);{const gone=Math.max(st(.10,.55,Q.hall_net),1-st(.0,.45,Q.hall_shelf));ground.visible=gone<.995;ground.material.uniforms.uMore.value.w=gone;}near.visible=Q.hall_close>.001&&Q.hall_net<.01;near.children[0]&&(near.children[0].visible=near.visible);
 L.visible=Q.hall_links>.001;L.geometry.instanceCount=Q.hall_net<.02?Math.ceil(nl*.45):nl;
 {const h=st(.1,.7,Q.hall_in)*(1-st(0,.5,Q.hall_shelf));haze.visible=h>.01;haze.material.uniforms.uLine.value.x=h;}
 const e3=st(.05,.55,Q.hall_in),gone=1-st(.55,.8,Q.hall_in),back=st(0,1,Q.hall_bap);three.forEach(([h,j,i],k)=>{const mine=k===1&&back>0;if(mine){go(h,bp,J.bap.at,back,.012,J.bap.r,Math.min(1,back*12));h.tumble(t,1);}else{go(h,j.at,cl(i),e3,j.r,.012,Q.hall_shelf>.001?0:gone);h.tumble(t);}});
 const w=st(0,1,Q.hall_pair),wt=st(.55,1,Q.hall_pair);two.forEach(([h,j,i])=>{go(h,sh(i),j.at,w,.012,j.r,Math.min(1,10*w));h.tumble(t);});tie.visible=w>.001;if(tie.visible){const a=two[0][0].mesh.position,b=two[1][0].mesh.position;_a[0]=a.x;_a[1]=a.y;_a[2]=a.z;_b[0]=b.x;_b[1]=b.y;_b[2]=b.z;tie.put(0,_a,_b,mix(.0008,.004,w),C.thread,.6+.4*w);tie.sent();}
 const f=st(0,1,Q.hall_four);four.forEach(([h,j,i],k)=>{const e=st(.12*k,.64+.12*k,Q.hall_four);go(h,ne(i),j.at,e,.012,j.r,Math.min(1,10*e));h.tumble(t);const m=h.mesh.position,q=ck4[k];_a[0]=m.x;_a[1]=m.y;_a[2]=m.z;teth.put(k,q,_a,.0011,FC4[k],e>.02? .75*e:0);});teth.visible=Q.hall_four>.001;if(teth.visible)teth.sent();
 lamp.visible=back>.001;if(lamp.visible){const m=three[1][0].mesh.position;lamp.put(0,m.x,m.y,m.z,.5*back,C.bap,.22*back);lamp.sent();}
 },
 anchors:{...bayAt,core:()=>[0,0,0],bap:()=>J.bap.at,g0:()=>[mid[0][0],mid[0][1]+.12,mid[0][2]],g1:()=>[mid[1][0],mid[1][1]+.12,mid[1][2]],g2:()=>[mid[2][0],mid[2][1]+.12,mid[2][2]],clot:()=>ck,heparin:()=>[J.four.heparin.at[0],J.four.heparin.at[1]+.22,.2],ee:()=>[J.four.ee.at[0],J.four.ee.at[1]+.17,.2],dye:()=>[J.four.dye.at[0],J.four.dye.at[1]+.18,.2],clobazam:()=>[J.four.clobazam.at[0],J.four.clobazam.at[1]+.16,.2]},
 labels:[],
 cam:{default:[0,8,2.95,0,0,0],three:J.three.view,cloud:[10,8,2.35,0,0,0],wall:[0,7,2.75,0,0,0],close:[-bf+10,4,.36,bp[0]*.995,bp[1],bp[2]],bap:J.bap.view,pair:J.pair.view,net:[-8,10,2.95,0,-.12,0],groups:[6,12,2.6,0,0,0],g0:[-20,10,2.0,mid[0][0]*.75,mid[0][1]*.75,mid[0][2]],g1:[2,8,2.0,mid[1][0]*.75,mid[1][1]*.75,mid[1][2]],g2:[22,12,2.0,mid[2][0]*.75,mid[2][1]*.75,mid[2][2]],clot:[14,8,1.35,...ck],four:J.four.view},
 controls:[{key:'view',label:T('ctl.view'),options:[['wall',T('ctl.hall.wall')],['net',T('ctl.hall.net')],['cloud',T('ctl.hall.cloud')]]},{key:'tone',label:T('ctl.hall.tone'),when:c=>c.view==='net',options:[['groups',T('ctl.hall.groups')],['make',T('ctl.hall.make')]]}],
 explore(c){const v=c.view,net=v==='net'?1:0;return{hall_in:1,hall_shelf:v==='cloud'?0:1,hall_close:0,hall_bap:0,hall_pair:0,hall_links:net,hall_net:net,hall_comm:net&&c.tone==='groups'?1:0,hall_g0:0,hall_g1:0,hall_g2:0,hall_clot:0,hall_four:0,hall_mine:0,hall_grp:0};},
 api:()=>own_,
 });
};
SETS.hall.prep=ms=>HALL.prep(ms);
SETS.hall.heavy=true;
SETS.hall.fit={wall:[0,0,.75,-.30,0,0],net:[0,0,.25,-.15,0,0],g0:[0,0,.35,-.32,0,0],g1:[0,0,.25,-.16,0,0],g2:[0,0,.25,-.12,0,0],four:[0,0,.40,-.20,0,0]};
SETS.hall.narrow={wall:1.25,net:1.15,four:1.25};
SETS.entry=K=>{
 const set=K.newSet('entry'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const bap=MOL.hero(K,set,'bap'),body=A.solid(new THREE.IcosahedronGeometry(.42,5),{col:'#4f8f94',rough:.5,wrap:.3,grain:{tile:5,scale:3,bump:.5},side:THREE.DoubleSide}),skin=A.beads(1200,{rough:.4}),dna=A.threads([0,1].map(k=>({pts:Array.from({length:81},(_,i)=>{const y=(i/80-.5)*2,a=y*9+k*2.4;return[.12*Math.cos(a),y,.12*Math.sin(a)];}),w:.012,col:C.dna,light:.8})),{hot:.1}),lamp=A.glow(1,{});
 for(let i=0;i<1200;i++)skin.put(i,((i%60)/59-.5)*2,.3,(Math.floor(i/60)/19-.5)*.7,.017,'#c9a06a');skin.sent();
 return Object.assign(set,{
 params:{entry_slip:0,entry_dock:0,entry_free:0,entry_go:0,entry_grip:0,entry_on:0},
 mood:{top:'#0c1a1e',low:'#070d10',pool:'#214750',size:.85,up:.1},
 update(S,t){
 const s=st(0,1,S.entry_slip),d=st(0,1,S.entry_dock),g=st(0,1,S.entry_go);
 skin.visible=S.entry_dock<.3&&S.entry_slip>.01;body.visible=S.entry_slip>.9&&g<.99;body.position.set(mix(.0,0,d),mix(-.9,0,st(.5,1,S.entry_dock)),-.1);body.scale.setScalar(1-g);
 dna.visible=g>.01;bap.put(0,mix(.0,0,s),0,J.bap.r*mix(1,.4,d)*(1-.9*g));bap.tumble(t);
 lamp.put(0,0,0,0,.3,C.bap,S.entry_on*.8);lamp.sent();
 },
 anchors:{bap:()=>[0,.3,0],ahr:()=>[0,.55,0],pocket:()=>[0,0,0],dna:()=>[0,0,0],gene:()=>[0,0,0]},labels:[],
 cam:{default:[14,12,2.8,0,0,0],bap:J.bap.view,skin:[24,10,2.4,0,0,0],receptor:[0,10,2.6,0,0,0],pocket:[8,6,1.6,0,0,0],free:[-6,10,2.8,0,0,0],dna:[0,8,2.8,0,0,0],gene:[6,6,2.2,0,0,0],join:J.gene.view},
 controls:[],
 });
};
SETS.entry.prep=ms=>MODELS.prep('heroes',ms);
SETS.genome=K=>{
 const set=K.newSet('genome'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const G=EXPO.genes(),n=24,x=c=>(c-11.5)*.088,rods=A.copies(new THREE.CylinderGeometry(1,1,1,12,1),n,{col:'#6c6a9a',rough:.5,wrap:.3}),bapG=G.of(EXPO.ids.bap),dots=A.beads(bapG.length,{rough:.4,glow:2}),H=['des','zea','bap'].map(k=>MOL.hero(K,set,k));
 const y=(c,p)=>(p/G.len[0]-.5*G.len[c]/G.len[0])*1.7;for(let c=0;c<n;c++)rods.put(c,x(c),0,-.2,.02);rods.sent();
 bapG.forEach((g,i)=>{if(G.chr[g]<24)dots.put(i,x(G.chr[g])+.022*Math.cos(i),y(G.chr[g],G.pos[g]),-.2+.022*Math.sin(i),.0032,C.bap,.9);});dots.sent();
 rods.geometry.attributes.iPos.needsUpdate=true;
 return Object.assign(set,{
 params:{genome_all:0,genome_bap:0,genome_few:0,genome_casp:0,genome_two:0},
 mood:{top:'#10101c',low:'#08080e',pool:'#2e2c4a',size:.95,up:.08},
 update(S,t){
 const e=st(0,1,S.genome_all);set.group.position.set(0,0,0);rods.visible=true;dots.visible=S.genome_bap>.01;dots.material.uniforms.uA.value;dots.geometry.instanceCount=Math.floor(bapG.length*S.genome_bap);dots.children[0]&&(dots.children[0].visible=dots.visible);
 H[2].put(0,.62,.2,.16*st(.1,.5,S.genome_bap));H[2].tumble(t);H[0].put(...J.pair.des.at,J.pair.des.r,S.genome_two);H[1].put(...J.pair.zea.at,J.pair.zea.r,S.genome_two);H[0].tumble(t);H[1].tumble(t);
 },
 anchors:{core:()=>[0,0,0],casp:()=>[-.5,.1,-.2]},labels:[],
 cam:{default:[0,8,3.2,0,0,0],join:J.gene.view,all:[0,8,3.2,0,0,0],casp:[0,6,1.4,-.5,.1,0],pair:J.pair.view},
 controls:[],
 });
};
SETS.genome.prep=ms=>MODELS.prep('heroes genes',ms);
SETS.pair=K=>{
 const set=K.newSet('pair'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const H=[MOL.hero(K,set,'des'),MOL.hero(K,set,'zea')],er=A.solid(new THREE.IcosahedronGeometry(.5,5),{col:'#8a6fa8',rough:.5,wrap:.3,grain:{tile:5,scale:3,bump:.5}}),n=EXPO.shared.length,L=A.links(2*n,{light:1,minPx:.8,hot:.2}),tie=A.links(1,{light:1.2,hot:.4}),p=[0,0,.2];
 return Object.assign(set,{
 params:{pair_er:0,pair_des:0,pair_zea:0,pair_genes:0,pair_same:0,pair_tie:0},
 mood:{top:'#1b1118',low:'#0c080b',pool:'#4a2b3a',size:.85,up:.1},
 update(S,t){
 er.visible=S.pair_er>.01;er.scale.setScalar(Math.max(.001,S.pair_er));er.position.set(0,-.25,-.4);
 H.forEach((h,k)=>{const j=k?J.pair.zea:J.pair.des,v=k?S.pair_zea:S.pair_des,e=v<1?st(0,1,v):1-st(1,2,v);h.put(mix(j.at[0],0,e),mix(j.at[1],-.1,e),mix(j.at[2],.1,e),j.r*mix(1,.7,e));h.tumble(t,1-e);});
 const a=J.pair.des.at,b=J.pair.zea.at,g=S.pair_genes,tt=st(0,1,S.pair_tie);for(let i=0;i<n;i++){const u=i/(n-1)-.5;p[0]=u*.9*(1-tt);p[1]=mix(-.45+.1*Math.cos(9*u),a[1],tt);L.put(2*i,a,p,.0012,C.des,g*(i/n<g*1.2? .6:0)*(1-tt));L.put(2*i+1,b,p,.0012,C.zea,g*(i/n<g*1.2? .6:0)*(1-tt));}L.sent();L.visible=g>.01;
 tie.put(0,a,b,.004*tt,C.thread,tt);tie.sent();tie.visible=tt>.01;
 },
 anchors:{des:()=>[-.55,.55,.25],zea:()=>[.55,.55,.25],pocket:()=>[0,-.1,0],genes:()=>[0,-.4,.2]},labels:[],
 cam:{default:[0,8,2.8,0,0,0],join:J.pair.view,receptor:[0,8,2.7,0,0,0],pocket:[0,4,1.8,0,.05,0],genes:[0,6,2.7,0,.05,0]},
 controls:[],
 });
};
SETS.pair.prep=ms=>MODELS.prep('heroes',ms);
SETS.clot=K=>{
 const set=K.newSet('clot'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const H=['heparin5','ee','dye','clobazam'].map(k=>MOL.hero(K,set,k)),J4=[J.four.heparin,J.four.ee,J.four.dye,J.four.clobazam],R=(()=>{let s=5;return()=>(s=(s*16807)%2147483647)/2147483647;})(),n=90,net=A.threads(Array.from({length:n},()=>{const a=[R()*2-1,R()*.9-.75,R()*1.2-.6],d=[R()-.5,(R()-.5)*.5,R()-.5];return{pts:Array.from({length:9},(_,i)=>[0,1,2].map(c=>a[c]+d[c]*i/4+.04*Math.sin(i+c+a[0]*9))),w:.009,col:'#e9d6b8',light:.5};}),{minPx:1});
 const cells=A.copies(new THREE.TorusGeometry(.07,.035,12,28),40,{col:C.blood,rough:.4,coat:.4,wrap:.25});for(let i=0;i<40;i++)cells.put(i,R()*1.8-.9,R()*.8-.75,R()*1-.5,1,undefined,R()*6);cells.sent();
 return Object.assign(set,{
 params:{clot_net:0,clot_cells:0,clot_brake:0,clot_touch:0,clot_new:0,clot_out:0},
 mood:{top:'#1a0c0c',low:'#0b0606',pool:'#53231f',size:.95,up:.1},
 update(S,t){
 net.visible=S.clot_net>.01;net.material.uniforms.uGrow.value=S.clot_net;cells.visible=S.clot_cells>.01;cells.position.y=.6*(1-st(0,1,S.clot_cells));
 H.forEach((h,k)=>{h.put(...J4[k].at,J4[k].r,1-S.clot_out);h.tumble(t);});
 },
 anchors:{mesh:()=>[0,-.3,0],brake:()=>[0,.3,.3]},labels:[],
 cam:{default:[0,12,3,0,0,0],join:J.four.view,mesh:[14,14,2.9,0,-.1,0],brake:[0,6,1.7,0,.15,.3],new:[-10,8,2.4,0,.1,0],out:J.drop.view},
 controls:[],
 });
};
SETS.clot.prep=ms=>MODELS.prep('heroes',ms);
SETS.web=K=>{
 const set=K.newSet('web'),A=STAND(K,set),D=EXPO.web(),P=D.P,J=EXPO.join,C=EXPO.colours,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},mix=(a,b,x)=>a+(b-a)*x,V4=(...a)=>({value:new THREE.Vector4(...a)});
 FX.of(set).gain(1,1,1,1);
 const W=ORB({spokes:D.web.spokes,turns:D.web.turns,r0:D.web.r0,r1:D.web.r1,bowl:.30,sag:.20}),at=new Float32Array(3*P),wide=i=>(D.web.drop[0]+D.web.drop[1]*Math.sqrt(D.deg[i]/D.deg[0]))*1.12;for(let i=0;i<P;i++)at.set(W.at(D.turn[i],D.ang[i]/65536),3*i);
 const spot=i=>[at[3*i],at[3*i+1],at[3*i+2]];
 const uWeb=V4(0,0,0,0),uT0=V4(0,0,-1,0),uT1=V4(0,0,-1,0),uT2=V4(0,0,-1,0),uPat=V4(0,0,0,0),uIll=V4(0,0,0,0),uHarm=V4(0,0,0,0),uns={uWeb,uT0,uT1,uT2,uPat,uIll,uHarm};
 const SHAKE=`
uniform vec4 uWeb, uT0, uT1, uT2, uPat, uIll, uHarm;
float wWave(vec2 p, vec4 T, float k) { float d = distance(p, T.xy), s = T.z - d * 0.55; if (s <= 0.0) return 0.0; return T.w * exp(-d * k - 0.85 * s) * sin(8.5 * s) * min(1.0, 5.0 * s); }
vec3 wShake(vec3 p) { float w = wWave(p.xy, uT0, 9.0) + wWave(p.xy, uT1, 0.9) + wWave(p.xy, uT2, uT2.w > 0.05 ? 0.9 : 5.0), rim = smoothstep(1.12, 0.75, length(p.xy - vec2(0.0, 0.1))); float a = 0.0045 * (sin(uT * 0.7 + 2.0 * p.x) + 0.6 * sin(uT * 1.13 + 3.0 * p.y)); return vec3(0.25 * w * p.y, 0.35 * w * p.x, w + a) * (0.25 + 0.75 * rim); }`;
 const WATER=`{ vec3 S = N - V * dot(N, V), G = normalize(-0.55 * V - 1.35 * S); float up = smoothstep(-0.40, 0.80, G.y - 0.35 * G.x), e = smoothstep(0.55, 1.0, q); vec3 c = mix(uDeep, uSky, up * up * (3.0 - 2.0 * up)) * (1.0 - 0.80 * e); c *= mix(vec3(1.0), vCol.rgb * 1.15, 0.9);
c += uSunny * (1.5 * pow(max(dot(G, normalize(vec3(-0.50, 0.42, -0.55))), 0.0), 14.0)); c += uSky * 0.6 * pow(1.0 - z, 4.0);
vec3 hh = normalize(vec3(-0.576, 0.613, 0.539) + V); c += vec3(1.0, 0.95, 0.88) * (3.2 * pow(max(dot(N, hh), 0.0), 160.0)); c = c * vSh + vCol.rgb * (vCol.a * (0.45 + 0.9 * z)); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`,SKY={uSky:{value:new THREE.Color(...FX.lin('#dcebf5'))},uDeep:{value:new THREE.Color(...FX.lin('#16303f'))},uSunny:{value:new THREE.Color(...FX.lin('#ffe0b0'))}};
 const net=A.threads(W.curves({w:.00085,col:'#cfdde8',light:.55}),{light:1,minPx:.75,uniforms:uns,head:'#ifdef attribute\n'+SHAKE+'\n#endif',move:`
{ float q = iAux.w, spun = q < 0.05 ? smoothstep(0.0, 1.0, uWeb.x * 3.5 - 0.6 * iAux.y) : smoothstep(q, q + 0.05, uWeb.x * 1.75 - 0.62); light *= spun * (1.0 - 0.80 * uWeb.w); vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; vec3 T = normalize(Ta + Tb), V = normalize(vec3(0.0, 0.1, 2.6) - 0.5 * (A.xyz + B.xyz)), H = normalize(vec3(-0.50, 0.42, -0.55) + V), H2 = normalize(vec3(-0.576, 0.613, 0.539) + V); float k = 1.0 - pow(dot(T, H), 2.0), k2 = 1.0 - pow(dot(T, H2), 2.0);
light *= (0.20 + 1.9 * pow(k, 26.0) + 0.8 * pow(k2, 18.0)) * (0.75 + 0.5 * iAux.z) * mix(1.0, 0.62, uWeb.y * step(0.05, q)); col = mix(col, vec3(1.0, 0.90, 0.74), 0.55 * pow(k, 26.0)); }`});net.name='silk';
 const drops=A.beads(P,{minPx:.55,order:2,uniforms:Object.assign({},SKY,uns),head:`#ifdef attribute
attribute vec4 iSt, iHi, iAs;
${SHAKE}
float wRun(float n, float s, float far) { return n > 7.5 ? 0.0 : exp(-pow((s - 0.62 * n) * 2.6, 2.0)) * (n < 0.5 ? 1.0 : pow(far, n - 1.0)); }
#endif
uniform vec3 uSky, uDeep, uSunny;`,move:`
{ vec3 a = wShake(P); P += a; float h = iAux.w, q = 0.1 + 0.9 * (1.0 - (iSt.w * 255.0 + 0.5) / ${D.web.turns}.0), s = smoothstep(0.0, 1.0, (uWeb.y * 1.55 - q * 1.0 - 0.45 * h) * 6.0); r *= s; P.y -= 0.35 * r; vec3 Vw = normalize(vec3(0.0, 0.1, 2.6) - P), Ls = normalize(vec3(-0.50, 0.42, -0.55)); float ang = dot(Vw, -Ls); vec3 bow = clamp(vec3(1.0 - abs(ang - 0.38) * 7.0, 1.0 - abs(ang - 0.30) * 7.0, 1.0 - abs(ang - 0.22) * 7.0), 0.0, 1.0);
float run = uT0.w * 50.0 * wRun(iSt.x * 255.0, uT0.z, 0.10) + uT1.w * 18.0 * wRun(iSt.y * 255.0, uT1.z, 0.72) + (uT2.w > 0.0 ? wRun(iSt.z * 255.0, uT2.z, 0.6) : 0.0); run = min(run, 1.0);
vec3 dew = mix(vec3(0.80, 0.90, 0.97), vec3(0.62) + bow * vec3(0.75, 0.62, 0.70), 0.32 * h) * (0.78 + 0.5 * iAux.w); col = dew; lit = 0.0; float dim = uWeb.w, on1 = 0.0; vec3 c1 = vec3(0.0);
vec4 pw = uPat * iHi; on1 = max(max(pw.x, pw.y), max(pw.z, pw.w)); c1 = pw.x > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[0]).map(v=>v.toFixed(3)).join(', ')}) : pw.y > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[1]).map(v=>v.toFixed(3)).join(', ')}) : pw.z > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[2]).map(v=>v.toFixed(3)).join(', ')}) : ${'vec3('+FX.lin(EXPO.pats[3]).map(v=>v.toFixed(3)).join(', ')});
{ float oz = uIll.y * iAs.y, as = uIll.x * iAs.x; if (oz > on1) { on1 = oz * 0.8; c1 = ${'vec3('+FX.lin(C.ozone).map(v=>v.toFixed(3)).join(', ')}); } if (as > 0.0 && as >= on1 * 0.99) { on1 = as; c1 = ${'vec3('+FX.lin(C.asthma).map(v=>v.toFixed(3)).join(', ')}); r *= 1.0 + 0.9 * as; } }
{ float ma = uIll.z * iAs.z, mb = uIll.w * iAs.w; if (ma > on1) { on1 = ma; c1 = ${'vec3('+FX.lin(C.thread).map(v=>v.toFixed(3)).join(', ')}); } if (mb > 0.0 && mb >= on1 * 0.98) { on1 = mb; c1 = ${'vec3('+FX.lin('#ff4a34').map(v=>v.toFixed(3)).join(', ')}); r *= 1.0 + 1.0 * mb; } }
float any = max(max(max(uPat.x, uPat.y), max(uPat.z, uPat.w)), max(max(uIll.x, uIll.y), max(uIll.z, uIll.w)));
if (uHarm.x > 0.0) { float e = iSt.w * 255.0, hm = iHi.w * 0.0 + iAux.z; vec3 hc = mix(vec3(0.03, 0.07, 0.11), mix(vec3(0.55, 0.05, 0.02), vec3(1.0, 0.22, 0.03), smoothstep(0.45, 0.95, hm)), smoothstep(0.10, 0.55, hm)); on1 = max(on1, uHarm.x * (0.15 + 0.85 * hm)); c1 = mix(c1, hc, uHarm.x); r *= 1.0 + 1.1 * uHarm.x * hm * hm; any = max(any, uHarm.x * 0.8); }
col = mix(dew * mix(vec3(1.0), vec3(0.30, 0.38, 0.46), any), c1, on1); lit = on1 * 0.75; r *= 1.0 + on1 * (1.0 - uHarm.x) * 0.9 - 0.25 * any * (1.0 - on1); { float pm = max(max(pw.x, pw.y), max(pw.z, pw.w)); r = mix(r, max(r, 0.0135), pm); } vec3 gold = vec3(1.0, 0.72, 0.36); col = mix(col, gold, 0.85 * run); lit = max(lit, run); r *= 1.0 + 0.5 * run; shade = 1.0 - 0.45 * any * (1.0 - on1); }`,
 body:WATER});drops.name='drops';
 const iSt=new Uint8Array(4*P),iHi=new Uint8Array(4*P),iAs=new Uint8Array(4*P),more=(e,n,a)=>{const b=new THREE.InstancedBufferAttribute(a,4,true);e.geometry.setAttribute(n,b);return b;},ax=drops.at.iAux;let sd=9;const R=()=>(sd=(sd*48271)%2147483647)/2147483647;
 for(let i=0;i<P;i++){drops.put(i,at[3*i],at[3*i+1],at[3*i+2],wide(i)*.5*(.85+.3*R()),C.dew,0);ax[4*i]=255;ax[4*i+2]=D.harm[D.turn[i]];ax[4*i+3]=255*R();iSt.set([Math.min(D.stepLone[i],255),Math.min(D.stepHub[i],255),255,D.turn[i]],4*i);}
 for(let k=0;k<4;k++)for(const i of D.pat(k))iHi[4*i+k]=255;for(const i of D.ozone)iAs[4*i+1]=255;for(const i of D.asthma)iAs[4*i]=255;more(drops,'iHi',iHi);const bSt=more(drops,'iSt',iSt),bAs=more(drops,'iAs',iAs);drops.sent();
 const FAN=2600,fan=A.links(FAN,{light:.9,minPx:.7,uniforms:uns,head:'#ifdef attribute\n'+SHAKE+'\n#endif',move:'{ vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; }'});fan.name='partners';let fanOf=-1,fanN=0;
 function partners(i){if(fanOf===i)return;fanOf=i;fanN=0;const L=D.links;for(let k=0;k<L.length&&fanN<FAN;k+=2)if(L[k]===i||L[k+1]===i){const j=L[k]===i?L[k+1]:L[k];fan.put(fanN++,spot(i),spot(j),.0007,'#ffd9a0',1);}fan.geometry.instanceCount=fanN;fan.sent();}
 const HANG=[.0,.47,.50],subs=[0,1].map(()=>MOL.model(K,set,{max:90})),cords=(()=>{const L=[];for(let k=0;k<4;k++){let j=0;for(const i of D.pat(k)){const b=spot(i),d=Math.hypot(b[0]-HANG[0],b[1]-HANG[1],b[2]-HANG[2]);L.push({pts:Array.from({length:13},(_,n)=>{const f=n/12,h=4*f*(1-f);return[mix(HANG[0],b[0],f),mix(HANG[1],b[1],f)-.085*h*d,mix(HANG[2],b[2],f)];}),w:.0010,col:C.thread,light:.85,free:k/3,seed:(j++*.618)%1});}}return L;})();
 const hung=A.threads(cords,{light:1,minPx:.9,hot:.25,pulse:[.4,1,80,1.4],uniforms:uns,head:'#ifdef attribute\nuniform vec4 uPat;\n#endif',move:'{ vec4 w = step(abs(vec4(0.0, 1.0, 2.0, 3.0) - 3.0 * iAux.w), vec4(0.5)); float g = clamp(dot(uPat, w) * 1.5 - 0.5 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }'});hung.name='its threads';
 const MANY=640,SEG=5,own=MOL.model(K,set,{max:160}),clump=A.glow(1,{light:1,fall:3}),ownT=A.links(MANY*SEG,{light:1,minPx:.8,hot:.2,uniforms:uns,head:'#ifdef attribute\nuniform vec4 uIll;\n#endif',move:'{ float g = clamp(uIll.z * 1.5 - 0.5 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }'});ownT.name='its own threads';clump.name='no single molecule';ownT.visible=clump.visible=false;const mine={sub:-1,n:0,t0:0,fresh:false};
 function hang(i,ts){
 if(mine.sub===i)return;mine.sub=i;mine.fresh=true;mine.n=0;if(i<0)return;own.show(i);const L=Array.from(ts).sort((a,b)=>a-b).slice(0,MANY),k=L.length>200? .35:L.length>60? .6:.9,ax=ownT.at.iAux;let n=0;
 L.forEach((p,j)=>{const b=spot(p),d=Math.hypot(b[0]-HANG[0],b[1]-HANG[1],b[2]-HANG[2]),q=f=>{const h=4*f*(1-f);return[mix(HANG[0],b[0],f),mix(HANG[1],b[1],f)-.085*h*d,mix(HANG[2],b[2],f)];};for(let e=0;e<SEG;e++){ownT.put(n,q(e/SEG),q((e+1)/SEG),.0009,C.thread,k);ax[4*n]=255*e/SEG;ax[4*n+1]=255*(e+1)/SEG;ax[4*n+2]=255*((j*.618)%1);n++;}});
 mine.n=n;ownT.geometry.instanceCount=n;for(const a of['iA','iB','iCol','iAux'])ownT.geometry.attributes[a].needsUpdate=true;
 }
 const paths=(()=>{const L=[];let o=0;for(let k=0;k<D.pathN.length;k++){const n=D.pathN[k];for(let j=0;j+1<n;j++){const a=spot(D.path[o+j]),b=spot(D.path[o+j+1]),d=Math.hypot(a[0]-b[0],a[1]-b[1]);L.push({pts:Array.from({length:9},(_,i)=>{const f=i/8,h=4*f*(1-f);return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)+.006+h*(.02+.30*d)];}),w:.0007,col:C.thread,light:.9,free:Math.min(1,j/4),seed:(k*.618)%1});}o+=n;}return L;})();
 const ways=A.threads(paths,{light:1,minPx:.8,hot:.2,pulse:[.35,1,90,1.6],uniforms:uns,move:'{ float g = clamp(uHarm.y * 3.4 - iAux.w * 4.0 - 0.4 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }',head:'#ifdef attribute\nuniform vec4 uHarm;\n#endif'});ways.name='steps';
 const big=A.beads(1,{minPx:.5,order:3,uniforms:SKY,head:'uniform vec3 uSky, uDeep, uSunny;',body:WATER});big.name='one drop';
 const glowS=A.glow(1,{light:1,fall:3});glowS.name='the light behind';glowS.put(0,-1.0,.55,-.75,1.5,'#ffc9a4',.06);glowS.sent();
 const mid=[],hub=spot(D.hub),lone=spot(D.lone),mean=l=>{const p=[0,0,0];for(const i of l)for(let c=0;c<3;c++)p[c]+=at[3*i+c]/l.length;return p;},as=mean(D.asthma),oz=(()=>{const near=Array.from(D.ozone).filter(i=>Math.hypot(at[3*i]-as[0],at[3*i+1]-as[1])<.3);return near.length?mean(near.slice(0,40)):mean(D.ozone);})(),hand={i:-1,t0:0},api={
 touch(i,t){const L=D.links,d=new Uint8Array(P).fill(255);let q=new Set([i]),n=0;d[i]=0;while(q.size&&n<6){const m=new Set();for(let k=0;k<L.length;k+=2){const a=L[k],b=L[k+1];if(d[a]===n&&d[b]===255)m.add(b);else if(d[b]===n&&d[a]===255)m.add(a);}n++;for(const j of m)d[j]=n;q=m;}for(let j=0;j<P;j++)iSt[4*j+2]=d[j];bSt.needsUpdate=true;hand.i=i;hand.t0=t;hand.fresh=true;},
 rest(){hand.i=-1;},
 mine(a,b){for(let j=0;j<P;j++)iAs[4*j+2]=iAs[4*j+3]=0;for(const i of a||[])iAs[4*i+2]=255;for(const i of b||[])iAs[4*i+3]=255;bAs.needsUpdate=true;},
 show(V){ownT.material.uniforms.uLine.value.y=V&&V.ds&&V.ds.length? .30:1;hang(V&&V.sub>=0?V.sub:-1,V&&V.ts||[]);this.mine(V&&V.ts,V&&V.ds);mid.length=0;if(V&&V.ds&&V.ds.length)mid.push(...mean(V.ds));},
 pick:rc=>A.nearest(rc,P,at,3,.007),pos:i=>spot(i),mid,HANG,
 at,spot,hand,D};
 return Object.assign(set,{
 params:{web_in:0,web_rim:0,web_mid:0,web_p0:0,web_p1:0,web_p2:0,web_p3:0,web_harm:0,web_asthma:0,web_ozone:0,web_steps:0,web_mine:0,web_ill:0},
 mood:{top:'#0b1118',low:'#070a0f',pool:'#274055',size:.95,up:.1},
 update(S,t){
 const y=S.web_in,dim=Math.max(S.web_p0,S.web_p1,S.web_p2,S.web_p3,S.web_asthma,.6*S.web_harm,S.web_mine,S.web_ill);
 uWeb.value.set(y,y,t,.8*dim);uT0.value.set(lone[0],lone[1],S.web_rim*5,S.web_rim>0&&S.web_rim<1? .02:0);uT1.value.set(hub[0],hub[1],S.web_mid*7,S.web_mid>0&&S.web_mid<1? .055:0);
 if(hand.fresh){hand.t0=t;hand.fresh=false;}const h=hand.i>=0?t-hand.t0:-1,held=hand.i>=0&&h>=0,hot=held&&h<6;if(hot)uT2.value.set(at[3*hand.i],at[3*hand.i+1],h,.012+.045*Math.sqrt(D.deg[hand.i]/D.deg[0]));else uT2.value.set(0,0,-1,0);
 uPat.value.set(S.web_p0,S.web_p1,S.web_p2,S.web_p3);if(mine.fresh){mine.t0=t;mine.fresh=false;}const born=S.web_mine*(mine.sub<0?0:st(0,1.3,t-mine.t0));uIll.value.set(S.web_asthma,S.web_ozone,mine.sub<0?0:born,S.web_ill);uHarm.value.set(S.web_harm,S.web_steps,0,0);
 const sm=S.web_mid*7,sr=S.web_rim*5,f=held?st(0,.4,h)*(1-.55*st(3,5.5,h)):S.web_mid>0&&S.web_mid<1?st(.05,.6,sm)*(1-st(2.6,5.5,sm)):S.web_rim>0&&S.web_rim<1?st(.05,.5,sr)*(1-st(3,4.8,sr)):0;fan.visible=f>.001;if(fan.visible){partners(held?hand.i:S.web_mid>0&&S.web_mid<1?D.hub:D.lone);fan.material.uniforms.uLine.value.y=f*(fanN>400? .20:fanN>60? .45:1);}
 ways.visible=S.web_steps>.001;ownT.visible=born>.001;{const g=mine.sub<0?0:S.web_mine*st(0,.5,t-mine.t0);own.tumble(t);own.put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(own.r/4.5))),g);clump.visible=g>.001&&!own.has;if(clump.visible){clump.put(0,HANG[0],HANG[1],HANG[2],.09,C.thread,.5*g);clump.sent();}}
 {const p0=S.web_p0,p1=S.web_p1,p2=S.web_p2,p3=S.web_p3,a=p0>p2?0:2,b=p1>p3?1:3,pa=Math.max(p0,p2),pb=Math.max(p1,p3);hung.visible=pa>.001||pb>.001;if(pa>.001)subs[0].show(D.patSub[a]);subs[0].tumble(t);subs[0].put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(subs[0].r/4.5))),pa);if(pb>.001)subs[1].show(D.patSub[b]);subs[1].tumble(t);subs[1].put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(subs[1].r/4.5))),pb);}
 const j=1-st(0,.3,y);big.visible=j>.001;if(big.visible){const e=1-j;big.put(0,mix(J.drop.at[0],hub[0],e),mix(J.drop.at[1],hub[1],e),mix(J.drop.at[2],hub[2],e),mix(J.drop.r,wide(D.hub)*.5,e),C.dew,0);big.sent();}
 },
 anchors:{mine:()=>[HANG[0],HANG[1]+.17,HANG[2]],sub:()=>[HANG[0],HANG[1]+.15,HANG[2]],hub:()=>hub,lone:()=>lone,asthma:()=>[as[0],as[1]+.10,as[2]+.05],ozone:()=>[oz[0],oz[1]-.08,oz[2]+.05]},labels:[],
 cam:{default:[-14,6,2.75,0,-.02,.08],drop:J.drop.view,whole:[-16,5,2.65,0,-.02,.08],hub:[-24,10,.60,hub[0]*.6,hub[1]+.02,hub[2]],rim:[lone[0]>0?34:-34,4,.75,lone[0],lone[1],lone[2]],touchrim:[lone[0]>0?22:-22,5,1.15,lone[0]*.92,lone[1]*.92,lone[2]],touchmid:[-20,14,1.75,hub[0],hub[1]-.04,.06],asthma:[as[0]*22-10,4,1.25,as[0],as[1],as[2]],ozone:[as[0]*12,2,.8,oz[0],oz[1],oz[2]]},
 controls:[{key:'view',label:T('ctl.view'),options:[['whole',T('ctl.web.whole')],['hub',T('ctl.web.hub')],['rim',T('ctl.web.rim')]]},{key:'show',label:T('ctl.show'),options:[['none',T('ctl.web.none')],['harm',T('ctl.web.harm')],['p0',T('ctl.web.p0')],['p1',T('ctl.web.p1')],['p2',T('ctl.web.p2')],['p3',T('ctl.web.p3')],['asthma',T('ctl.web.asthma')]]}],
 explore(c){const v=c.show,on=k=>(v===k?1:0);return{web_in:1,web_rim:0,web_mid:0,web_p0:on('p0'),web_p1:on('p1'),web_p2:on('p2'),web_p3:on('p3'),web_harm:on('harm'),web_asthma:on('asthma'),web_ozone:on('asthma'),web_steps:on('asthma'),web_mine:0,web_ill:0};},api:()=>api,
 });
};
SETS.web.prep=ms=>MODELS.prep('web mols',ms);
SETS.airway=K=>{
 const set=K.newSet('airway'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const tube=A.solid(new THREE.TorusGeometry(.62,.2,40,96),{col:'#c9746a',rough:.4,coat:.5,wrap:.4,grain:{tile:3,scale:4,bump:.5}}),oz=Array.from({length:5},()=>MOL.hero(K,set,'ozone',{level:1}));
 return Object.assign(set,{
 params:{airway_in:0,airway_ozone:0,airway_tight:0,airway_pairs:0,airway_out:0},
 mood:{top:'#1c1413',low:'#0d0908',pool:'#5a3a33',size:.9,up:.06},
 update(S,t){
 const k=1-.35*S.airway_tight;tube.visible=S.airway_in>.01;tube.scale.set(k*S.airway_in,k*S.airway_in,1.6);
 oz.forEach((h,i)=>{const x=i?S.airway_ozone:1;h.put(i? .25*Math.cos(i*1.6):0,i? .25*Math.sin(i*1.6):.05,i? .2-.1*i:.55-.4*S.airway_in,i? .06:mix(J.ozone.r,.07,S.airway_in),x);h.tumble(t);});
 },
 anchors:{ring:()=>[0,.6,0],ozone:()=>[0,.05,.3]},labels:[],
 cam:{default:[0,8,2.8,0,0,0],join:J.ozone.view,inside:[0,2,2.2,0,0,0],ring:[16,10,2.5,0,0,0],out:[0,6,3,0,.1,0]},
 controls:[],
 });
};
SETS.airway.prep=ms=>MODELS.prep('heroes',ms);
SETS.europe=K=>{
 const set=K.newSet('europe'),f=FX.of(set),A=STAND(K,set),C=EXPO.colours,J=EXPO.join,st=K.smooth||((a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}),mix=(a,b,x)=>a+(b-a)*x;
 const ball=A.solid(new THREE.SphereGeometry(.9,64,40),{col:'#24405e',rough:.6}),n=EXPO.countries.length,at=c=>{const la=c.lat*Math.PI/180,lo=(c.lon-13)*Math.PI/180,up=.75;const x=Math.cos(la)*Math.sin(lo),y0=Math.sin(la),z0=Math.cos(la)*Math.cos(lo);return[x*.9,(y0*Math.cos(up)-z0*Math.sin(up))*.9+.0,(y0*Math.sin(up)+z0*Math.cos(up))*.9];},P=EXPO.countries.map(at),L=A.links(n,{light:1,hot:.3}),most=Math.max(...EXPO.countries.map(c=>(c.risk?c.risk[2]:0))),H=MOL.hero(K,set,'endrin'),it=EXPO.countries.findIndex(c=>c.name==='Italy');
 return Object.assign(set,{
 params:{europe_sun:0,europe_smoke:0,europe_italy:0,europe_endrin:0,europe_near:0,europe_all:0},
 mood:{top:'#070b14',low:'#04060b',pool:'#1d2f4a',size:.9,up:.2},
 update(S,t){
 P.forEach((p,i)=>{const h=1+.45*(.1*S.europe_smoke+S.europe_all*(EXPO.countries[i].risk?EXPO.countries[i].risk[2]/most:0));L.put(i,p,p.map(v=>v*h),.004,i===it?C.endrin:C.thread,S.europe_smoke);});L.sent();L.visible=S.europe_smoke>.01;
 H.put(P[it][0]*1.3,P[it][1]*1.3,P[it][2]*1.3,.1,S.europe_endrin);H.tumble(t);
 },
 anchors:{core:()=>[0,0,0],italy:()=>P[it],endrin:()=>P[it].map(v=>v*1.45),illness:()=>[P[it][0]*1.3+.3,P[it][1]*1.3,P[it][2]*1.3]},labels:[],
 cam:{default:[0,22,2.8,0,0,0],high:J.sun.view,europe:[0,24,2.7,0,.1,.1],italy:[-6,30,1.7,.1,.25,.3],low:[0,12,2.6,0,.15,.1],sun:J.sun.view},
 controls:[],
 });
};
SETS.europe.prep=ms=>MODELS.prep('heroes',ms);
const TIMELINE={"v":1,"chapters":[{"key":"morning","name":"Morning","a":0,"b":47.5},{"key":"hall","name":"Shelves","a":47.5,"b":82.5},{"key":"entry","name":"One molecule","a":82.5,"b":118.5},{"key":"genome","name":"Your genes","a":118.5,"b":158.5},{"key":"pair","name":"Two strangers","a":158.5,"b":193},{"key":"fall","name":"Threads","a":193,"b":228.5},{"key":"clot","name":"Blood","a":228.5,"b":275},{"key":"web","name":"The web","a":275,"b":317},{"key":"airway","name":"Ozone","a":317,"b":356},{"key":"europe","name":"Europe","a":356,"b":408.5},{"key":"dew","name":"Dew","a":408.5,"b":454.5}],"start":{"table_wick":0,"table_smoke":0,"table_caffeine":0,"table_limonene":0,"table_bap":0,"table_dim":0,"hall_in":0,"hall_shelf":0,"hall_close":0,"hall_bap":0,"entry_slip":0,"entry_dock":0,"entry_free":0,"entry_go":0,"entry_grip":0,"entry_on":0,"genome_all":0,"genome_bap":0,"genome_few":0,"genome_casp":0,"genome_two":0,"pair_er":0,"pair_des":0,"pair_zea":0,"pair_genes":0,"pair_same":0,"pair_tie":0,"hall_pair":0,"hall_links":0,"hall_net":0,"hall_comm":0,"hall_g0":0,"hall_g1":0,"hall_g2":0,"hall_clot":0,"hall_four":0,"clot_net":0,"clot_cells":0,"clot_brake":0,"clot_touch":0,"clot_new":0,"clot_out":0,"web_in":0,"web_rim":0,"web_mid":0,"web_p0":0,"web_p1":0,"web_p2":0,"web_p3":0,"web_harm":0,"web_asthma":0,"web_ozone":0,"web_steps":0,"airway_in":0,"airway_ozone":0,"airway_tight":0,"airway_pairs":0,"airway_out":0,"europe_sun":0,"europe_smoke":0,"europe_italy":0,"europe_endrin":0,"europe_near":0,"europe_all":0,"table_sun":0,"table_dew":0,"table_pluck":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"table","view":"title"},{"t":0.5,"on":"panel","what":"line","line":"morning.title"},{"t":1.4,"on":"panel","what":"line","line":"morning.lede"},{"t":2,"on":"table_wick","what":"ramp","dur":0.5,"from":0,"to":0},{"t":2,"on":"sound","what":"cue","name":"flutter","set":"table","at":"candle","opt":{"gain":0.5}},{"t":2.1,"on":"table_smoke","what":"ramp","dur":6,"from":0,"to":1},{"t":3.4,"on":"panel","what":"line","line":"morning.breath"},{"t":3.6,"on":"camera","what":"cam","set":"table","view":"smoke"},{"t":8.9,"on":"camera","what":"cam","set":"table","view":"cup"},{"t":12,"on":"camera","what":"cam","set":"table","view":"window","nudge":[0,0,0.3]},{"t":12.17,"on":"camera","what":"cam","set":"table","view":"toast"},{"t":12.77,"on":"panel","what":"line","line":"morning.food"},{"t":15.37,"on":"camera","what":"cam","set":"table","view":"toast","spin":6,"ease":"spin"},{"t":17.77,"on":"camera","what":"cam","set":"table","view":"lemon"},{"t":19.47,"on":"panel","what":"line","line":"morning.hands"},{"t":19.47,"on":"camera","what":"cam","set":"table","view":"rise"},{"t":19.47,"on":"panel","what":"line","line":"morning.credits"},{"t":20.17,"on":"camera","what":"cam","set":"table","view":"pill"},{"t":21.07,"on":"table_caffeine","what":"ramp","dur":2.6,"from":0,"to":1},{"t":21.07,"on":"sound","what":"cue","name":"rise","set":"table","at":"cup","opt":{"dur":1.4}},{"t":22.47,"on":"labels","what":"label","set":"table","at":"caffeine","html":"Caffeine","dur":6},{"t":23.47,"on":"table_limonene","what":"ramp","dur":2.6,"from":0,"to":1},{"t":23.47,"on":"sound","what":"cue","name":"rise","set":"table","at":"lemon","opt":{"dur":1.4}},{"t":25.07,"on":"labels","what":"label","set":"table","at":"limonene","html":"Limonene","dur":6},{"t":26.87,"on":"table_bap","what":"ramp","dur":3,"from":0,"to":1},{"t":26.87,"on":"sound","what":"cue","name":"rise","set":"table","at":"toast","opt":{"dur":1.6}},{"t":29.47,"on":"labels","what":"label","set":"table","at":"bap","html":"<b>Benzo(a)pyrene</b>","dur":5,"cls":"amb"},{"t":31.78,"on":"camera","what":"cam","set":"table","view":"three"},{"t":32.18,"on":"panel","what":"line","line":"morning.word"},{"t":40.14,"on":"camera","what":"cam","set":"table","view":"web0"},{"t":40.74,"on":"panel","what":"line","line":"morning.web"},{"t":45.1,"on":"table_dim","what":"ramp","dur":2.4,"from":0,"to":1},{"t":45.9,"on":"camera","what":"cam","set":"table","view":"three"},{"t":47.5,"on":"hall","what":"show","dur":1.4},{"t":47.5,"on":"camera","what":"cam","set":"hall","view":"three"},{"t":47.7,"on":"table","what":"hide","dur":1.4},{"t":47.9,"on":"panel","what":"line","line":"hall.title"},{"t":47.9,"on":"hall_in","what":"ramp","dur":7,"from":0,"to":1},{"t":48.1,"on":"sound","what":"cue","name":"grow","set":"hall","at":"core","opt":{"dur":5}},{"t":48.5,"on":"panel","what":"line","line":"hall.all"},{"t":51.5,"on":"camera","what":"cam","set":"hall","view":"cloud"},{"t":58.77,"on":"panel","what":"line","line":"hall.kinds"},{"t":58.77,"on":"panel","what":"line","line":"hall.credits"},{"t":58.77,"on":"camera","what":"cam","set":"hall","view":"cloud","spin":14,"ease":"spin"},{"t":63.63,"on":"panel","what":"line","line":"hall.shelf"},{"t":64.63,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":65.83,"on":"hall_shelf","what":"ramp","dur":6.5,"from":0,"to":1},{"t":66.03,"on":"sound","what":"cue","name":"rush","set":"hall","at":"core","opt":{"dur":4}},{"t":69.83,"on":"labels","what":"label","set":"hall","at":"bay5","html":"{lbl.sugars}","dur":6.5},{"t":70.03,"on":"labels","what":"label","set":"hall","at":"bay4","html":"{lbl.fats}","dur":6.5},{"t":70.13,"on":"labels","what":"label","set":"hall","at":"bay3","html":"{lbl.metals}","dur":6.5},{"t":70.33,"on":"labels","what":"label","set":"hall","at":"bay2","html":"{lbl.rings}","dur":6.5},{"t":70.43,"on":"labels","what":"label","set":"hall","at":"bay1","html":"{lbl.hetero}","dur":6.5},{"t":71.05,"on":"hall_close","what":"ramp","dur":1.4,"from":0,"to":1},{"t":71.35,"on":"camera","what":"cam","set":"hall","view":"close"},{"t":71.95,"on":"panel","what":"line","line":"hall.near"},{"t":75.28,"on":"panel","what":"line","line":"hall.ask"},{"t":75.35,"on":"camera","what":"cam","set":"hall","view":"close","spin":7,"ease":"spin"},{"t":75.68,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":75.88,"on":"hall_close","what":"ramp","dur":1.6,"from":1,"to":0},{"t":78.9,"on":"hall_bap","what":"ramp","dur":3.2,"from":0,"to":1},{"t":79.1,"on":"sound","what":"cue","name":"pick","set":"hall","at":"bap"},{"t":81.9,"on":"camera","what":"cam","set":"hall","view":"bap"},{"t":82.5,"on":"entry","what":"show","dur":1.2},{"t":82.5,"on":"camera","what":"cam","set":"entry","view":"bap"},{"t":82.8,"on":"hall","what":"hide","dur":1.2},{"t":82.9,"on":"panel","what":"line","line":"entry.title"},{"t":83.5,"on":"panel","what":"line","line":"entry.follow"},{"t":85.9,"on":"camera","what":"cam","set":"entry","view":"skin"},{"t":88.1,"on":"entry_slip","what":"ramp","dur":5.4,"from":0,"to":1},{"t":89.9,"on":"sound","what":"cue","name":"bubble","set":"entry","at":"bap"},{"t":91.02,"on":"camera","what":"cam","set":"entry","view":"receptor"},{"t":91.42,"on":"panel","what":"line","line":"entry.catch"},{"t":91.42,"on":"panel","what":"line","line":"entry.credits"},{"t":94.42,"on":"labels","what":"label","set":"entry","at":"ahr","html":"AH receptor","dur":5},{"t":97.02,"on":"camera","what":"cam","set":"entry","view":"pocket"},{"t":98.02,"on":"entry_dock","what":"ramp","dur":4,"from":0,"to":1},{"t":101.62,"on":"sound","what":"cue","name":"snap","set":"entry","at":"pocket"},{"t":102.93,"on":"panel","what":"line","line":"entry.go"},{"t":102.93,"on":"camera","what":"cam","set":"entry","view":"free"},{"t":103.93,"on":"entry_free","what":"ramp","dur":3,"from":0,"to":1},{"t":106.53,"on":"entry_go","what":"ramp","dur":3.4,"from":0,"to":1},{"t":106.93,"on":"camera","what":"cam","set":"entry","view":"dna"},{"t":109.33,"on":"entry_grip","what":"ramp","dur":2.6,"from":0,"to":1},{"t":110.4,"on":"panel","what":"line","line":"entry.on"},{"t":110.6,"on":"entry_on","what":"ramp","dur":5,"from":0,"to":1},{"t":110.8,"on":"sound","what":"cue","name":"ping","set":"entry","at":"gene"},{"t":111.53,"on":"sound","what":"cue","name":"knock","set":"entry","at":"dna","opt":{"gain":0.3}},{"t":112.4,"on":"camera","what":"cam","set":"entry","view":"gene"},{"t":117.7,"on":"camera","what":"cam","set":"entry","view":"join"},{"t":118.5,"on":"genome","what":"show","dur":1.2},{"t":118.5,"on":"camera","what":"cam","set":"genome","view":"join"},{"t":118.9,"on":"entry","what":"hide","dur":1.2},{"t":118.9,"on":"panel","what":"line","line":"genome.title"},{"t":119.1,"on":"genome_all","what":"ramp","dur":6.5,"from":0,"to":1},{"t":120.1,"on":"panel","what":"line","line":"genome.all"},{"t":120.1,"on":"sound","what":"cue","name":"grow","set":"genome","at":"core","opt":{"dur":4}},{"t":120.9,"on":"camera","what":"cam","set":"genome","view":"all"},{"t":127.79,"on":"panel","what":"line","line":"genome.bap"},{"t":127.79,"on":"panel","what":"line","line":"genome.credits"},{"t":128.59,"on":"genome_bap","what":"ramp","dur":5,"from":0,"to":1},{"t":128.79,"on":"camera","what":"cam","set":"genome","view":"all","spin":12,"ease":"spin"},{"t":128.79,"on":"sound","what":"cue","name":"spark","set":"genome","at":"core","opt":{"dur":4}},{"t":133.25,"on":"panel","what":"line","line":"genome.few"},{"t":136.05,"on":"genome_bap","what":"ramp","dur":1.6,"from":1,"to":0},{"t":136.25,"on":"camera","what":"cam","set":"genome","view":"all","spin":-6},{"t":137.65,"on":"genome_few","what":"ramp","dur":1.4,"from":0,"to":1},{"t":141.24,"on":"genome_few","what":"ramp","dur":1,"from":1,"to":0},{"t":141.64,"on":"panel","what":"line","line":"genome.casp"},{"t":141.64,"on":"camera","what":"cam","set":"genome","view":"casp"},{"t":143.64,"on":"labels","what":"label","set":"genome","at":"casp","html":"<b>CASP3</b>","dur":9,"cls":"amb"},{"t":147.64,"on":"genome_casp","what":"ramp","dur":4,"from":0,"to":1},{"t":147.64,"on":"sound","what":"cue","name":"spark","set":"genome","at":"casp","opt":{"dur":3}},{"t":150.45,"on":"genome_casp","what":"ramp","dur":1.4,"from":1,"to":0},{"t":150.85,"on":"panel","what":"line","line":"genome.tie"},{"t":150.85,"on":"camera","what":"cam","set":"genome","view":"pair"},{"t":151.45,"on":"genome_two","what":"ramp","dur":3,"from":0,"to":1},{"t":158.5,"on":"pair","what":"show","dur":1.2},{"t":158.5,"on":"camera","what":"cam","set":"pair","view":"join"},{"t":158.8,"on":"genome","what":"hide","dur":1.2},{"t":158.9,"on":"panel","what":"line","line":"pair.title"},{"t":159.5,"on":"panel","what":"line","line":"pair.two"},{"t":161.5,"on":"labels","what":"label","set":"pair","at":"des","html":"Diethylstilbestrol","dur":6},{"t":166.5,"on":"labels","what":"label","set":"pair","at":"zea","html":"Zearalenone","dur":6},{"t":169.82,"on":"pair_er","what":"ramp","dur":2.4,"from":0,"to":1},{"t":170.02,"on":"camera","what":"cam","set":"pair","view":"receptor"},{"t":170.22,"on":"panel","what":"line","line":"pair.lock"},{"t":170.22,"on":"panel","what":"line","line":"pair.credits"},{"t":173.22,"on":"camera","what":"cam","set":"pair","view":"pocket"},{"t":173.62,"on":"pair_des","what":"ramp","dur":2.6,"from":0,"to":1},{"t":176.02,"on":"sound","what":"cue","name":"snap","set":"pair","at":"pocket"},{"t":177.22,"on":"pair_des","what":"ramp","dur":1.6,"from":1,"to":2},{"t":177.34,"on":"pair_zea","what":"ramp","dur":1.8,"from":0,"to":2},{"t":177.54,"on":"panel","what":"line","line":"pair.same"},{"t":177.54,"on":"camera","what":"cam","set":"pair","view":"genes"},{"t":177.54,"on":"pair_er","what":"ramp","dur":2,"from":1,"to":0},{"t":178.02,"on":"pair_zea","what":"ramp","dur":2.4,"from":2,"to":1},{"t":179.14,"on":"pair_genes","what":"ramp","dur":4,"from":0,"to":1},{"t":180.22,"on":"sound","what":"cue","name":"snap","set":"pair","at":"pocket"},{"t":184.14,"on":"pair_same","what":"ramp","dur":1.6,"from":0,"to":1},{"t":184.14,"on":"sound","what":"cue","name":"ping","set":"pair","at":"genes"},{"t":187.05,"on":"panel","what":"line","line":"pair.tie"},{"t":188.05,"on":"pair_tie","what":"ramp","dur":3,"from":0,"to":1},{"t":188.45,"on":"sound","what":"cue","name":"link","set":"pair","at":"genes","opt":{"dur":2}},{"t":191.2,"on":"camera","what":"cam","set":"pair","view":"join"},{"t":193,"on":"hall","what":"show","dur":1.2},{"t":193,"on":"hall_pair","what":"jump","from":0,"to":1},{"t":193,"on":"hall_shelf","what":"jump","from":1,"to":1},{"t":193,"on":"hall_bap","what":"jump","from":1,"to":0},{"t":193,"on":"camera","what":"cam","set":"hall","view":"pair"},{"t":193.3,"on":"pair","what":"hide","dur":1.2},{"t":193.4,"on":"panel","what":"line","line":"fall.title"},{"t":194,"on":"panel","what":"line","line":"fall.all"},{"t":194.2,"on":"hall_pair","what":"ramp","dur":3,"from":1,"to":0},{"t":195,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":197,"on":"hall_links","what":"ramp","dur":5,"from":0,"to":1},{"t":197,"on":"sound","what":"cue","name":"spark","set":"hall","at":"core","opt":{"dur":4}},{"t":202.69,"on":"panel","what":"line","line":"fall.pull"},{"t":203.09,"on":"hall_net","what":"ramp","dur":6,"from":0,"to":1},{"t":203.29,"on":"sound","what":"cue","name":"rush","set":"hall","at":"core","opt":{"dur":5}},{"t":203.69,"on":"camera","what":"cam","set":"hall","view":"net"},{"t":208.35,"on":"panel","what":"line","line":"fall.mixed"},{"t":208.35,"on":"panel","what":"line","line":"fall.credits"},{"t":208.35,"on":"camera","what":"cam","set":"hall","view":"net","spin":26,"ease":"spin"},{"t":216.15,"on":"hall_comm","what":"ramp","dur":2.4,"from":0,"to":1},{"t":216.55,"on":"panel","what":"line","line":"fall.order"},{"t":217.17,"on":"camera","what":"cam","set":"hall","view":"g0"},{"t":218.67,"on":"hall_g0","what":"ramp","dur":0.8,"from":0,"to":1},{"t":218.67,"on":"panel","what":"line","line":"fall.g0"},{"t":218.67,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g0"},{"t":218.87,"on":"labels","what":"label","set":"hall","at":"g0","html":"{lbl.immune}","dur":3.4},{"t":219.59,"on":"camera","what":"cam","set":"hall","view":"g1"},{"t":220.99,"on":"hall_g1","what":"ramp","dur":0.8,"from":0,"to":1},{"t":220.99,"on":"panel","what":"line","line":"fall.g1"},{"t":220.99,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g1"},{"t":221.19,"on":"labels","what":"label","set":"hall","at":"g1","html":"{lbl.fat}","dur":3.4},{"t":221.49,"on":"hall_g0","what":"ramp","dur":0.8,"from":1,"to":0.12},{"t":221.75,"on":"camera","what":"cam","set":"hall","view":"g2"},{"t":223.15,"on":"hall_g2","what":"ramp","dur":0.8,"from":0,"to":1},{"t":223.15,"on":"panel","what":"line","line":"fall.g2"},{"t":223.15,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g2"},{"t":223.35,"on":"labels","what":"label","set":"hall","at":"g2","html":"{lbl.drugs}","dur":3.4},{"t":223.65,"on":"hall_g1","what":"ramp","dur":0.8,"from":1,"to":0.12},{"t":228.5,"on":"hall_g0","what":"ramp","dur":1,"from":0.12,"to":0},{"t":228.5,"on":"hall_g1","what":"ramp","dur":1,"from":0.12,"to":0},{"t":228.5,"on":"hall_g2","what":"ramp","dur":1,"from":1,"to":0},{"t":228.9,"on":"panel","what":"line","line":"clot.title"},{"t":228.9,"on":"camera","what":"cam","set":"hall","view":"clot"},{"t":228.9,"on":"hall_clot","what":"ramp","dur":2.2,"from":0,"to":1},{"t":229.5,"on":"panel","what":"line","line":"clot.four"},{"t":232.9,"on":"hall_four","what":"ramp","dur":3.2,"from":0,"to":1},{"t":233.1,"on":"sound","what":"cue","name":"rise","set":"hall","at":"clot","opt":{"dur":2}},{"t":233.5,"on":"camera","what":"cam","set":"hall","view":"four"},{"t":235.1,"on":"labels","what":"label","set":"hall","at":"heparin","html":"Heparin","dur":9},{"t":238.5,"on":"labels","what":"label","set":"hall","at":"ee","html":"Ethinylestradiol","dur":7},{"t":241.1,"on":"labels","what":"label","set":"hall","at":"dye","html":"Ioxaglic acid","dur":5},{"t":243.1,"on":"labels","what":"label","set":"hall","at":"clobazam","html":"Clobazam","dur":5},{"t":244.15,"on":"clot","what":"show","dur":1.3},{"t":244.15,"on":"camera","what":"cam","set":"clot","view":"join"},{"t":244.55,"on":"hall","what":"hide","dur":1.3},{"t":244.95,"on":"clot_net","what":"ramp","dur":6,"from":0,"to":1},{"t":245.55,"on":"panel","what":"line","line":"clot.blood"},{"t":245.55,"on":"panel","what":"line","line":"clot.credits"},{"t":246.15,"on":"sound","what":"cue","name":"grow","set":"clot","at":"mesh","opt":{"dur":5}},{"t":246.95,"on":"camera","what":"cam","set":"clot","view":"mesh"},{"t":248.55,"on":"clot_cells","what":"ramp","dur":5,"from":0,"to":1},{"t":252.73,"on":"panel","what":"line","line":"clot.brake"},{"t":252.73,"on":"camera","what":"cam","set":"clot","view":"brake"},{"t":253.13,"on":"clot_brake","what":"ramp","dur":3.6,"from":0,"to":1},{"t":256.33,"on":"sound","what":"cue","name":"snap","set":"clot","at":"brake"},{"t":256.73,"on":"labels","what":"label","set":"clot","at":"brake","html":"Antithrombin","dur":6},{"t":258.73,"on":"clot_touch","what":"ramp","dur":2.4,"from":0,"to":1},{"t":260.71,"on":"panel","what":"line","line":"clot.point"},{"t":260.71,"on":"camera","what":"cam","set":"clot","view":"mesh"},{"t":264.71,"on":"camera","what":"cam","set":"clot","view":"mesh","spin":12,"ease":"spin"},{"t":267.72,"on":"panel","what":"line","line":"clot.guess"},{"t":268.12,"on":"camera","what":"cam","set":"clot","view":"new"},{"t":268.72,"on":"clot_new","what":"ramp","dur":3,"from":0,"to":1},{"t":272.4,"on":"clot_out","what":"ramp","dur":2.6,"from":0,"to":1},{"t":273.8,"on":"camera","what":"cam","set":"clot","view":"out"},{"t":275,"on":"web","what":"show","dur":1.3},{"t":275,"on":"camera","what":"cam","set":"web","view":"drop"},{"t":275.4,"on":"clot","what":"hide","dur":1.3},{"t":275.4,"on":"panel","what":"line","line":"web.title"},{"t":275.6,"on":"web_in","what":"ramp","dur":8,"from":0,"to":1},{"t":276.4,"on":"panel","what":"line","line":"web.hang"},{"t":276.4,"on":"panel","what":"line","line":"web.credits"},{"t":277.4,"on":"sound","what":"cue","name":"grow","set":"web","at":"hub","opt":{"dur":5}},{"t":279.4,"on":"camera","what":"cam","set":"web","view":"whole"},{"t":284.42,"on":"panel","what":"line","line":"web.order"},{"t":284.82,"on":"camera","what":"cam","set":"web","view":"hub"},{"t":288.42,"on":"camera","what":"cam","set":"web","view":"rim"},{"t":288.85,"on":"camera","what":"cam","set":"web","view":"touchrim"},{"t":289.25,"on":"panel","what":"line","line":"web.rim"},{"t":290.65,"on":"web_rim","what":"ramp","dur":5,"from":0,"to":1},{"t":290.65,"on":"sound","what":"cue","name":"pulse","set":"web","at":"lone","opt":{"gain":0.4}},{"t":293.18,"on":"camera","what":"cam","set":"web","view":"touchmid"},{"t":293.98,"on":"panel","what":"line","line":"web.mid"},{"t":295.78,"on":"web_mid","what":"ramp","dur":7,"from":0,"to":1},{"t":295.78,"on":"sound","what":"cue","name":"pulse","set":"web","at":"hub"},{"t":298.92,"on":"camera","what":"cam","set":"web","view":"whole"},{"t":299.52,"on":"panel","what":"line","line":"web.where"},{"t":301.74,"on":"web_p0","what":"ramp","dur":0.8,"from":0,"to":1},{"t":302.24,"on":"panel","what":"line","line":"web.p0"},{"t":302.24,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":302.44,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.crocin}","dur":1.9},{"t":303.97,"on":"web_p0","what":"ramp","dur":0.8,"from":1,"to":0},{"t":303.97,"on":"web_p1","what":"ramp","dur":0.8,"from":0,"to":1},{"t":304.47,"on":"panel","what":"line","line":"web.p1"},{"t":304.47,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":304.67,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.nitrate}","dur":1.5},{"t":305.75,"on":"web_p1","what":"ramp","dur":0.8,"from":1,"to":0},{"t":305.75,"on":"web_p2","what":"ramp","dur":0.8,"from":0,"to":1},{"t":306.25,"on":"panel","what":"line","line":"web.p2"},{"t":306.25,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":306.45,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.gaba}","dur":1.9},{"t":307.96,"on":"web_p2","what":"ramp","dur":0.8,"from":1,"to":0},{"t":307.96,"on":"web_p3","what":"ramp","dur":0.8,"from":0,"to":1},{"t":308.46,"on":"panel","what":"line","line":"web.p3"},{"t":308.46,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":308.66,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.pent}","dur":2},{"t":310.97,"on":"web_p3","what":"ramp","dur":0.8,"from":1,"to":0},{"t":311.37,"on":"panel","what":"line","line":"web.harm"},{"t":311.37,"on":"web_harm","what":"ramp","dur":3,"from":0,"to":1},{"t":311.37,"on":"camera","what":"cam","set":"web","view":"whole","spin":8,"ease":"spin"},{"t":317,"on":"web_harm","what":"ramp","dur":1.2,"from":1,"to":0},{"t":317.4,"on":"panel","what":"line","line":"airway.title"},{"t":317.4,"on":"camera","what":"cam","set":"web","view":"asthma"},{"t":318,"on":"panel","what":"line","line":"airway.place"},{"t":320.4,"on":"web_asthma","what":"ramp","dur":2,"from":0,"to":1},{"t":320.6,"on":"sound","what":"cue","name":"ping","set":"web","at":"asthma"},{"t":321.4,"on":"labels","what":"label","set":"web","at":"asthma","html":"<b>Asthma</b>","dur":8},{"t":322.53,"on":"panel","what":"line","line":"airway.next"},{"t":322.53,"on":"panel","what":"line","line":"airway.credits"},{"t":322.53,"on":"web_ozone","what":"ramp","dur":3,"from":0,"to":1},{"t":324.13,"on":"labels","what":"label","set":"web","at":"ozone","html":"<b>Ozone</b>","dur":6,"cls":"amb"},{"t":327.53,"on":"web_steps","what":"ramp","dur":3,"from":0,"to":1},{"t":327.53,"on":"sound","what":"cue","name":"step","set":"web","at":"asthma"},{"t":329.35,"on":"camera","what":"cam","set":"web","view":"ozone"},{"t":330.15,"on":"airway","what":"show","dur":1.3},{"t":330.15,"on":"camera","what":"cam","set":"airway","view":"join"},{"t":330.35,"on":"airway_in","what":"ramp","dur":4,"from":0,"to":1},{"t":330.55,"on":"web","what":"hide","dur":1.3},{"t":330.75,"on":"panel","what":"line","line":"airway.tube"},{"t":332.15,"on":"camera","what":"cam","set":"airway","view":"inside"},{"t":336.75,"on":"camera","what":"cam","set":"airway","view":"ring"},{"t":336.75,"on":"airway_ozone","what":"ramp","dur":3,"from":0,"to":1},{"t":338.35,"on":"airway_tight","what":"ramp","dur":7,"from":0,"to":1},{"t":338.75,"on":"sound","what":"cue","name":"rush","set":"airway","at":"ring","opt":{"dur":5}},{"t":343.21,"on":"panel","what":"line","line":"airway.count"},{"t":343.21,"on":"camera","what":"cam","set":"airway","view":"inside"},{"t":343.81,"on":"airway_tight","what":"ramp","dur":5,"from":1,"to":0.35},{"t":346.86,"on":"panel","what":"line","line":"airway.pairs"},{"t":347.46,"on":"camera","what":"cam","set":"airway","view":"out"},{"t":347.86,"on":"airway_pairs","what":"ramp","dur":5,"from":0,"to":1},{"t":353.6,"on":"airway_out","what":"ramp","dur":2.4,"from":0,"to":1},{"t":356,"on":"europe","what":"show","dur":1.4},{"t":356,"on":"camera","what":"cam","set":"europe","view":"high"},{"t":356.4,"on":"airway","what":"hide","dur":1.4},{"t":356.4,"on":"panel","what":"line","line":"europe.title"},{"t":356.4,"on":"europe_sun","what":"ramp","dur":9,"from":0,"to":1},{"t":357.6,"on":"panel","what":"line","line":"europe.up"},{"t":360.6,"on":"camera","what":"cam","set":"europe","view":"europe"},{"t":363.43,"on":"panel","what":"line","line":"europe.report"},{"t":363.43,"on":"panel","what":"line","line":"europe.credits"},{"t":363.43,"on":"camera","what":"cam","set":"europe","view":"europe","spin":8,"ease":"spin"},{"t":364.03,"on":"europe_smoke","what":"ramp","dur":5,"from":0,"to":1},{"t":364.43,"on":"sound","what":"cue","name":"grow","set":"europe","at":"core","opt":{"dur":4}},{"t":370.9,"on":"panel","what":"line","line":"europe.italy"},{"t":370.9,"on":"camera","what":"cam","set":"europe","view":"italy"},{"t":371.5,"on":"europe_italy","what":"ramp","dur":2,"from":0,"to":1},{"t":374.9,"on":"europe_endrin","what":"ramp","dur":3,"from":0,"to":1},{"t":375.3,"on":"sound","what":"cue","name":"pick","set":"europe","at":"italy"},{"t":375.5,"on":"labels","what":"label","set":"europe","at":"endrin","html":"<b>Endrin</b>","dur":9,"cls":"amb"},{"t":380.9,"on":"europe_near","what":"ramp","dur":2.6,"from":0,"to":1},{"t":381.5,"on":"sound","what":"cue","name":"step","set":"europe","at":"italy"},{"t":382.3,"on":"labels","what":"label","set":"europe","at":"illness","html":"Bowel cancer","dur":7},{"t":385.99,"on":"panel","what":"line","line":"europe.proof"},{"t":386.59,"on":"europe_endrin","what":"ramp","dur":1.4,"from":1,"to":0},{"t":386.59,"on":"europe_near","what":"ramp","dur":1.4,"from":1,"to":0},{"t":386.59,"on":"europe_italy","what":"ramp","dur":1.4,"from":1,"to":0},{"t":388.99,"on":"camera","what":"cam","set":"europe","view":"europe"},{"t":393.9,"on":"europe_all","what":"ramp","dur":4,"from":0,"to":1},{"t":394.3,"on":"panel","what":"line","line":"europe.most"},{"t":394.3,"on":"sound","what":"cue","name":"spark","set":"europe","at":"core","opt":{"dur":3}},{"t":395.3,"on":"camera","what":"cam","set":"europe","view":"low"},{"t":401.05,"on":"panel","what":"line","line":"europe.where"},{"t":402.05,"on":"camera","what":"cam","set":"europe","view":"low","spin":-10,"ease":"spin"},{"t":407.7,"on":"camera","what":"cam","set":"europe","view":"sun"},{"t":408.5,"on":"table","what":"show","dur":1.4},{"t":408.5,"on":"table_dim","what":"jump","from":1,"to":0},{"t":408.5,"on":"table_caffeine","what":"jump","from":1,"to":0},{"t":408.5,"on":"table_limonene","what":"jump","from":1,"to":0},{"t":408.5,"on":"table_bap","what":"jump","from":1,"to":0},{"t":408.5,"on":"table_smoke","what":"jump","from":1,"to":0},{"t":408.5,"on":"table_sun","what":"ramp","dur":14,"from":0,"to":1},{"t":408.5,"on":"camera","what":"cam","set":"table","view":"sun"},{"t":408.9,"on":"europe","what":"hide","dur":1.4},{"t":408.9,"on":"panel","what":"line","line":"dew.title"},{"t":410.1,"on":"panel","what":"line","line":"dew.back"},{"t":410.7,"on":"camera","what":"cam","set":"table","view":"cup"},{"t":413.02,"on":"camera","what":"cam","set":"table","view":"window"},{"t":413.62,"on":"panel","what":"line","line":"dew.web"},{"t":416.62,"on":"table_dew","what":"ramp","dur":7,"from":0,"to":1},{"t":416.82,"on":"sound","what":"cue","name":"spark","set":"table","at":"web","opt":{"dur":5}},{"t":418.62,"on":"camera","what":"cam","set":"table","view":"web"},{"t":419.53,"on":"panel","what":"line","line":"dew.map"},{"t":419.53,"on":"panel","what":"line","line":"dew.credits"},{"t":420.53,"on":"camera","what":"cam","set":"table","view":"web","spin":8,"ease":"spin"},{"t":426.53,"on":"camera","what":"cam","set":"table","view":"drop"},{"t":429.79,"on":"panel","what":"line","line":"dew.not"},{"t":429.79,"on":"camera","what":"cam","set":"table","view":"window"},{"t":439.42,"on":"panel","what":"line","line":"dew.last"},{"t":439.42,"on":"camera","what":"cam","set":"table","view":"title"},{"t":447.4,"on":"panel","what":"line","line":"dew.yours"},{"t":447.8,"on":"camera","what":"cam","set":"table","view":"web"},{"t":450.4,"on":"sound","what":"cue","name":"pulse","set":"table","at":"web","opt":{"gain":0.5}},{"t":450.4,"on":"table_pluck","what":"ramp","dur":4,"from":0,"to":1}],"fp":"31863f8a","narration":{"sync":[[0,0],[499.95,454.5]],"ends":{"morning":50.6,"hall":89.1,"entry":128.7,"genome":172.7,"pair":210.65,"fall":249.7,"clot":300.85,"web":347.05,"airway":389.95,"europe":447.7,"dew":498.3}}};
const TEXT={"langs":["en"],"strings":{"ch.morning":{"en":"Morning"},"ch.hall":{"en":"Shelves"},"ch.entry":{"en":"One molecule"},"ch.genome":{"en":"Your genes"},"ch.pair":{"en":"Two strangers"},"ch.fall":{"en":"Threads"},"ch.clot":{"en":"Blood"},"ch.web":{"en":"The web"},"ch.airway":{"en":"Ozone"},"ch.europe":{"en":"Europe"},"ch.dew":{"en":"Dew"},"morning.title":{"en":"One ordinary morning"},"morning.lede":{"en":"What reaches you before breakfast is over, and the threads between it all"},"morning.breath":{"en":"One breath: <b>smoke, coffee, the street</b>."},"morning.breath.say":{"en":"Take a breath. It's early, and somebody has just blown out the candle. With that one breath comes a trace of smoke, the smell of coffee, and a little of the street outside."},"morning.food":{"en":"Then toast, a lemon, a pill."},"morning.food.say":{"en":"Then there's breakfast. Toast, a bit too dark on one side. A lemon. And the pill you take without thinking about it."},"morning.hands":{"en":"<b>Caffeine</b> from the cup, <b>limonene</b> from the peel, <b>benzo(a)pyrene</b> from the burnt edge."},"morning.hands.say":{"en":"Every one of these things hands you something. The coffee hands you caffeine. The lemon peel, limonene, which is the smell. And the burnt edge of the toast, a small flat molecule with a bad name. Benzo-a-pyrene."},"morning.word":{"en":"The <b>exposome</b>: everything that reaches you from outside, over a whole life."},"morning.word.say":{"en":"Scientists have a word for all of it together. Everything that reaches you from the outside, over a whole life. They call it the exposome."},"morning.web":{"en":"There is a web in the window. You can't see it yet."},"morning.web.say":{"en":"Oh, and there's a spider's web in that window. You can't see it yet. Keep it in mind."},"morning.credits":{"en":"After Lombardo, Hütter, Unterlass and Menche, <i>Nature Communications</i> 17, 5754 (2026). The three molecules are drawn about a hundred million times too large."},"hall.title":{"en":"Ten thousand strangers"},"hall.all":{"en":"<b>{0}</b> substances known to do something to human genes, nearly all of them drawn as the molecule they are."},"hall.all.say":{"en":"This is its chemical part. Nearly ten thousand substances that are known to do something to our genes. And almost every one of them is drawn here as the molecule it really is."},"hall.kinds":{"en":"Pesticides, medicines, metals, spices, hormones, soot."},"hall.kinds.say":{"en":"Weedkillers and medicines. Metals, spices, hormones, soot."},"hall.shelf":{"en":"A chemist's order: one bay for each of {0} families."},"hall.shelf.say":{"en":"How would you put them in order? A chemist knows how. You sort them by what they're made of, and every family gets its own shelf."},"hall.near":{"en":"Rings with rings, sugars with sugars."},"hall.near.say":{"en":"It looks wonderfully tidy. It looks like knowledge."},"hall.ask":{"en":"What a thing is made of. <b>Not what it does.</b>"},"hall.ask.say":{"en":"But it doesn't tell you the one thing you'd really like to know. What does any of them do to you?"},"hall.credits":{"en":"Substances and their genes: the Comparative Toxicogenomics Database, as the authors used it. {0} of the {1} have one structure of their own; mixtures, metals' many forms and proteins stand as a small clump. A substance can belong to several families; it stands in its first."},"entry.title":{"en":"One molecule from the toast"},"entry.follow":{"en":"<b>Benzo(a)pyrene</b>: five flat rings of carbon, at home in fat."},"entry.follow.say":{"en":"So let's follow one. The one from the toast. Five flat rings of carbon, and greasy. That's how it slips straight through the skin of a cell."},"entry.catch":{"en":"Caught by the <b>AH receptor</b>, in a pocket deep inside."},"entry.catch.say":{"en":"Inside, a protein is waiting for visitors like this one. It's called the A-H receptor. This is its real shape, measured atom by atom. And deep inside it there's a pocket that fits."},"entry.go":{"en":"It lets go of its minders, takes a new partner, and grips the <b>DNA</b>."},"entry.go.say":{"en":"Now that it's holding something, it lets go of its minders. It moves to the nucleus, takes a new partner, and grips the D-N-A."},"entry.on":{"en":"A gene is switched on."},"entry.on.say":{"en":"And a gene is switched on. One molecule, from one slice of toast, and your genes have just heard about it."},"entry.credits":{"en":"Shapes from the Protein Data Bank: the receptor with benzo(a)pyrene and its minders, 8QMO; on DNA with its partner ARNT, 8XS8. The gene: CYP1A1, which helps to clear the molecule away. Sizes to scale with each other, distances not."},"genome.title":{"en":"Sixteen thousand threads"},"genome.all":{"en":"Your chromosomes, one of each: every gene has its place."},"genome.all.say":{"en":"These are your chromosomes, one of each kind. Long, long threads, wound up. And every one of your genes has its place on them."},"genome.bap":{"en":"Genes this one molecule was seen to change: <b>{0}</b>."},"genome.bap.say":{"en":"And these are all the genes our molecule has been seen to change. More than sixteen thousand."},"genome.few":{"en":"Most are quieter: half of all substances here touch <b>{0} genes or fewer</b>."},"genome.few.say":{"en":"It's one of the most studied chemicals there is. Most aren't like that. Half of all the substances on our shelves touch three genes, or fewer."},"genome.casp":{"en":"Turned round: <b>CASP3</b> is touched by {0} substances, the most of any gene."},"genome.casp.say":{"en":"Now turn it round, and pick one gene. Caspase three. It tells a damaged cell to die. And about seventeen hundred different substances pull on this one."},"genome.tie":{"en":"Two substances, the same genes?"},"genome.tie.say":{"en":"So here's a thought. If two substances pull on the same genes, shouldn't we tie them together?"},"genome.credits":{"en":"{0} links between {1} substances and {2} human genes, each from a published experiment (Comparative Toxicogenomics Database). Each light stands where its gene lies on the human genome (GRCh38). The chromosomes are to scale in length; how they are wound is our drawing."},"pair.title":{"en":"Two strangers"},"pair.two":{"en":"A hormone medicine of 1938, and the poison of a mould on grain."},"pair.two.say":{"en":"Take these two. One is a hormone medicine, made in a laboratory in nineteen thirty-eight. The other is made by a mould that grows on grain. They have nothing to do with each other."},"pair.lock":{"en":"Both fit the pocket of the <b>oestrogen receptor</b>."},"pair.lock.say":{"en":"But look where they go. This is the oestrogen receptor. The first one fits its pocket. And so does the second."},"pair.same":{"en":"{0} and {1} genes; <b>{2} in common</b>. By chance it would be about {3}."},"pair.same.say":{"en":"Same lock, and so, many of the same genes. Each of them touches more than two hundred and fifty. And ninety-two are the same. By chance, it would be three."},"pair.tie":{"en":"So we tie a thread."},"pair.tie.say":{"en":"That's far too many to be an accident. So we tie a thread."},"pair.credits":{"en":"Diethylstilbestrol (PDB 3ERD) and zearalenone (5KRC), each as it was measured in the same pocket of the oestrogen receptor alpha. By chance: two lists of these lengths drawn blindly from {0} genes. The authors test every pair, and keep a thread only where chance cannot explain it."},"fall.title":{"en":"Let the threads pull"},"fall.all":{"en":"<b>{0}</b> pairs. The strongest <b>{1}</b> threads are kept."},"fall.all.say":{"en":"And now we do that for every pair. That's nearly fifty million pairs, and we keep only the strongest threads. About seven hundred thousand."},"fall.pull":{"en":"Now let them pull."},"fall.pull.say":{"en":"Then we let the threads pull."},"fall.mixed":{"en":"The chemist's families are mixed right through: alike in make, alike in effect, <b>almost unrelated</b>."},"fall.mixed.say":{"en":"Look at the colours. The chemist's families are mixed right through. What a molecule is made of tells you almost nothing about which genes it touches."},"fall.order":{"en":"A new order, by what they disturb:"},"fall.order.say":{"en":"But there's a new order in here. This group disturbs the immune system. This one, how the body handles fat. And this one, how it clears out medicines."},"fall.g0":{"en":"the immune system and its signals"},"fall.g1":{"en":"how the body handles fat"},"fall.g2":{"en":"how it clears out drugs"},"fall.credits":{"en":"{0} substances have a thread here. {1} large groups hold {2} % of them. Alike in chemistry against alike in genes: a correlation of {3}, where 1 would be a perfect match (the authors' value). The layout is the authors' own; of the threads the strongest are drawn."},"clot.title":{"en":"Twenty-one that belong together"},"clot.four":{"en":"A chain of sugars, a hormone, an X-ray dye, a sedative."},"clot.four.say":{"en":"Let's pull out one small group. Twenty-one substances. A blood thinner from the hospital, which is a long chain of sugars. A hormone from the contraceptive pill. A dye for X-ray pictures. And a sedative. No chemist would ever put these on one shelf."},"clot.blood":{"en":"What they share: <b>how blood clots</b>."},"clot.blood.say":{"en":"What they share is this. Blood, as it clots. A net of fine threads that catches the red cells, and closes the wound."},"clot.brake":{"en":"Heparin ties a brake, <b>antithrombin</b>, to the enzyme that spins the threads."},"clot.brake.say":{"en":"The blood thinner ties a brake onto the very enzyme that spins those threads. And the other three? They've all been seen to touch that same brake."},"clot.point":{"en":"Not what it is: <b>which of your systems it disturbs</b>."},"clot.point.say":{"en":"That's the heart of it. Your body doesn't care what a molecule looks like. It notices which of its systems is being disturbed."},"clot.guess":{"en":"A new neighbour here: a first guess at what it does."},"clot.guess.say":{"en":"And that's useful. When a new substance lands in this group, we have a first guess at what it might do."},"clot.credits":{"en":"{0} of the {1} touch the gene for prothrombin (F2), {2} the one for antithrombin (SERPINC1). Shapes: antithrombin, heparin and thrombin, PDB 1TB6. The pill is shown by its oestrogen, ethinylestradiol. This says what was seen in experiments, not what a medicine does to a patient."},"web.title":{"en":"Where it hits"},"web.hang":{"en":"Your proteins: <b>{0}</b> drops, <b>{1}</b> contacts."},"web.hang.say":{"en":"So which disturbances are the dangerous ones? For that, picture all your proteins hanging in a web. Nearly nineteen thousand drops."},"web.order":{"en":"In the middle the best connected, at the rim the loners."},"web.order.say":{"en":"In the middle hang the ones with the most partners. At the rim, the loners."},"web.rim":{"en":"Touch the rim: a few drops move."},"web.rim.say":{"en":"Touch one at the rim, and hardly anything moves."},"web.mid":{"en":"Touch the middle: <b>the whole web shakes</b>."},"web.mid.say":{"en":"Touch one in the middle. And the whole web shakes."},"web.where":{"en":"Where substances hit:"},"web.where.say":{"en":"Every substance touches this web somewhere. Many hit a tight group, right in the middle. Some hit only the big hubs. A few, one small corner at the rim. And some are scattered all over."},"web.p0":{"en":"a group in the middle: <b>crocin</b>, the colour of saffron"},"web.p1":{"en":"only the hubs: <b>potassium nitrate</b>, a curing salt"},"web.p2":{"en":"a corner at the rim: <b>gabapentin</b>, a medicine for nerves"},"web.p3":{"en":"scattered: <b>2,3-pentanedione</b>, in coffee's aroma"},"web.harm":{"en":"The most harmful, on average, <b>hit the middle</b>."},"web.harm.say":{"en":"And the most harmful ones, on average, are the ones that hit the middle."},"web.credits":{"en":"The human interactome of the authors. Where a protein hangs is ours: its turn of the spiral by how many partners it has, its side near its partners. Hazard: a score from the NORMAN network for {0} substances; harm rises with the best connected target, a weak but clear trend here (r = {1})."},"airway.title":{"en":"Two neighbours"},"airway.place":{"en":"An illness has a place in the web: <b>asthma</b>, {0} proteins."},"airway.place.say":{"en":"An illness has its place in this web, too. These drops belong to asthma."},"airway.next":{"en":"<b>Ozone</b> hits right next door: on average <b>{0} steps</b> away."},"airway.next.say":{"en":"And these ones are touched by ozone, the gas in summer smog. Right next door. It's less than two steps from one to the other."},"airway.tube":{"en":"In asthma, a small airway narrows, and <b>ozone makes it worse</b>."},"airway.tube.say":{"en":"And doctors know what that means. This is one of the small airways in your lungs. In somebody with asthma, ozone makes the wall swell, and the muscle around it tighten. And there's less and less room for air."},"airway.count":{"en":"The web knew nothing about lungs. <b>It counted steps.</b>"},"airway.count.say":{"en":"The web knew nothing about lungs. It only counted steps."},"airway.pairs":{"en":"<b>{0}</b> pairs of substance and illness measured; <b>{1}</b> are close."},"airway.pairs.say":{"en":"So you can do that for every substance, and every illness. Sixty million pairs. One and a half million of them came out close."},"airway.credits":{"en":"Close: closer than chance allows, with allowance for so many tests (ozone and asthma: z = {0}; {1} papers in PubMed name both). The airway is drawn after microscope pictures; it is a model, not a patient."},"europe.title":{"en":"Out into the world"},"europe.up":{"en":"{0} countries, {1} to {2}."},"europe.up.say":{"en":"But a web isn't people. So let's go up. A long way up. This is Europe, on that same morning."},"europe.report":{"en":"Factories must report what they release into air and water."},"europe.report.say":{"en":"Factories here have to report what they let out, into the air and into the water. So for every country, we know what stands out."},"europe.italy":{"en":"<b>Italy</b>: endrin, in its water. Close to it in the web: <b>bowel cancer</b>, {0} times western Europe's rate."},"europe.italy.say":{"en":"Take Italy. One of the things that stands out in its water is endrin, an insect poison that was banned long ago. In the web, endrin sits close to bowel cancer. And in Italy, bowel cancer is a little more common than in the rest of western Europe."},"europe.proof":{"en":"One case proves nothing."},"europe.proof.say":{"en":"Now, one case proves nothing. People in Italy live long lives, and that alone means more cancer. So it was done for every country."},"europe.most":{"en":"In <b>{0} of {1}</b> countries (air) and <b>{2} of {3}</b> (water), what is close is also more common."},"europe.most.say":{"en":"And in about two out of three, the illnesses close to its chemicals are more common there than the ones far away."},"europe.where":{"en":"A tendency, not a proof. <b>It says where to look.</b>"},"europe.where.say":{"en":"That's a tendency. It's not a proof. It doesn't say what made anybody ill. It says where to look."},"europe.credits":{"en":"Releases: the European Environment Agency's register, as the authors used it. How common an illness is: the Global Burden of Disease study. The height of a thread: the authors' score of a country's releases, weighted by how central their targets are. Earth: NASA Earth Observatory, NOAA."},"dew.title":{"en":"Dew"},"dew.back":{"en":"Back to the table. The coffee is still warm."},"dew.back.say":{"en":"Back to the table. The coffee's still warm."},"dew.web":{"en":"The web was there <b>the whole time</b>."},"dew.web.say":{"en":"And there's the web in the window. It was there the whole time. You can only see it now because of the dew."},"dew.map":{"en":"Thousands of studies, each one a drop."},"dew.map.say":{"en":"That's what this map is. The threads between the things around us were always there. Then came thousands of small studies, each one a drop. And suddenly, you can see them."},"dew.not":{"en":"Not in it: how much, how long, what adds up, and all that <b>nobody has studied yet</b>."},"dew.not.say":{"en":"There's a lot it doesn't know. How much of something you took in. For how long. What happens when it all comes together. And it only knows what somebody has already studied."},"dew.last":{"en":"Not: what are you made of? <b>Who are your neighbours?</b>"},"dew.last.say":{"en":"But when the next new molecule comes along, we can ask it a better question. Not, what are you made of. But, who are your neighbours?"},"dew.yours":{"en":"Now the web is yours."},"dew.yours.say":{"en":"And now, the web is yours. Go on. Touch it."},"dew.credits":{"en":"Data: the authors' deposit (Zenodo 18793297, CC BY 4.0), built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network, the European Environment Agency and the Global Burden of Disease study. Molecules folded with RDKit. The voice is synthetic (Kokoro). Nothing here is medical advice."},"tab.scenes":{"en":"Scenes"},"scene.table":{"en":"The table"},"scene.hall":{"en":"Shelves and threads"},"scene.entry":{"en":"One molecule"},"scene.genome":{"en":"Your genes"},"scene.pair":{"en":"Two strangers"},"scene.clot":{"en":"Blood"},"scene.web":{"en":"The web"},"scene.airway":{"en":"A small airway"},"scene.europe":{"en":"Europe"},"scene.table.about":{"en":"A breakfast, just before sunrise. Blow the candle out, let the molecules rise, let the dew fall."},"scene.hall.about":{"en":"{0} substances: as dust in the light, on the chemist's shelves, or where their threads pull them. Point at one for its name."},"scene.entry.about":{"en":"Benzo(a)pyrene from the burnt toast: into the cell, into the receptor, onto the DNA."},"scene.genome.about":{"en":"Every gene where it lies. Choose whose genes are lit."},"scene.pair.about":{"en":"One pocket, two very different guests."},"scene.clot.about":{"en":"Fibrin threads, red cells, and the brake that heparin ties on."},"scene.web.about":{"en":"{0} proteins on one web, the best connected in the middle. Touch it."},"scene.airway.about":{"en":"From the inside: ozone comes in, the wall swells, the muscle tightens."},"scene.europe.about":{"en":"What the factories of {0} countries report, country by country."},"x.view":{"en":"View"},"x.note":{"en":"What experiments have seen, not advice. Where a protein or a substance stands says whom it is close to, not where it is in you."},"x.clear":{"en":"Clear"},"x.s.miss":{"en":"Nothing here is called \"{0}\"."},"x.s.genes":{"en":"genes touched"},"x.s.links":{"en":"threads"},"x.s.ill":{"en":"illnesses close by"},"x.s.group":{"en":"It belongs with"},"x.s.line":{"en":"{0} genes, {1}"},"kbd.hint":{"en":"Type a name"},"kbd.noun":{"en":"name"},"kbd.tip":{"en":"Point and press to type"},"tab.find":{"en":"Find"},"ctl.view":{"en":"View"},"ctl.show":{"en":"Show"},"ctl.hall.wall":{"en":"The shelves"},"ctl.hall.net":{"en":"The network"},"ctl.hall.cloud":{"en":"The dust"},"ctl.hall.tone":{"en":"Colours"},"ctl.hall.groups":{"en":"by what they disturb"},"ctl.hall.make":{"en":"by what they are made of"},"ctl.web.whole":{"en":"The whole web"},"ctl.web.hub":{"en":"The middle"},"ctl.web.rim":{"en":"The rim"},"ctl.web.none":{"en":"Nothing"},"ctl.web.harm":{"en":"Where harm sits"},"ctl.web.p0":{"en":"a group in the middle"},"ctl.web.p1":{"en":"only the hubs"},"ctl.web.p2":{"en":"a corner at the rim"},"ctl.web.p3":{"en":"scattered"},"ctl.web.asthma":{"en":"Asthma and ozone"},"x.f.search":{"en":"Find a substance, a gene or an illness"},"x.f.label":{"en":"Search {0} substances, {1} genes and {2} illnesses"},"x.f.empty":{"en":"Type a name, take one of these, or point at one in the network or on the web."},"x.f.subs":{"en":"Substances"},"x.f.genes":{"en":"Genes"},"x.f.ills":{"en":"Illnesses"},"x.f.sub":{"en":"substance"},"x.f.gene":{"en":"gene"},"x.f.ill":{"en":"illness"},"x.f.geneLine":{"en":"touched by {0} substances"},"x.f.geneLine.one":{"en":"touched by one substance"},"x.f.illLine":{"en":"{0} proteins on the web"},"x.f.illLine.one":{"en":"one protein on the web"},"x.f.dropLine":{"en":"{0} partners"},"x.f.dropLine.one":{"en":"one partner"},"x.f.web":{"en":"What it touches"},"x.f.net":{"en":"Its place among the rest"},"x.f.hits":{"en":"On the web: {0}"},"x.f.like":{"en":"Disturbs the same genes most"},"x.f.touches":{"en":"Touches, best connected first"},"x.f.illsNear":{"en":"Illnesses closest to it on the web, and papers that name both"},"x.f.nearest":{"en":"Substances closest to it on the web, and papers that name both"},"x.f.prots":{"en":"proteins on the web"},"x.f.nearSubs":{"en":"substances close by"},"x.f.touched":{"en":"substances touch it"},"x.f.partners":{"en":"partners"},"x.f.offweb":{"en":"not on the web"},"x.f.by":{"en":"Touched by, among others"},"x.f.close":{"en":"They lie closer together on the web than chance would put them. That is a hint where to look, not a proof."},"x.f.notclose":{"en":"They are not among the closest pairs on this web."},"x.f.z":{"en":"closeness"},"x.f.z.more":{"en":"below 0: closer than chance"},"x.f.cit":{"en":"papers name both"},"x.g.sub":{"en":"The network falls into groups by itself. The {0} largest hold {1} % of all substances."},"x.g.n":{"en":"{0} substances"},"x.g.best":{"en":"Those that touch most genes"},"x.g.all":{"en":"All groups"},"x.g.more":{"en":"and {0} more"},"x.g.note":{"en":"Named after what most of a group's genes do. A group says which genes are disturbed alike, not that its substances do the same to you."},"tab.groups":{"en":"Groups"},"lbl.sugars":{"en":"Sugars"},"lbl.fats":{"en":"Fats"},"lbl.metals":{"en":"Metals, salts, gases"},"lbl.rings":{"en":"Rings joined to rings"},"lbl.hetero":{"en":"Rings with a stranger in them"},"lbl.immune":{"en":"The immune system"},"lbl.fat":{"en":"Handling fat"},"lbl.drugs":{"en":"Clearing out drugs"},"lbl.crocin":{"en":"Crocin"},"lbl.nitrate":{"en":"Potassium nitrate"},"lbl.gaba":{"en":"Gabapentin"},"lbl.pent":{"en":"2,3-Pentanedione"}}};
const SET_ORDER=['table','hall','entry','genome','pair','clot','web','airway','europe'];
const SETS_END=true;
//#from e2_scene
//#use head GL
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
const LOOK={on:false,eye:new THREE.Vector3(),o:{t:0,ar:false,linear:false,eye:null,at:null}};
function lookStage(){
 LOOK.on=true;LOOK.o.eye=LOOK.eye;LOOK.o.at=LENS.at;
 FX.stage(GL.scene).geometry.addEventListener('dispose',()=>{LENS.dispose();MODELS.dispose();});
}
function lookFrame(t,xr){
 if(!LOOK.on)lookStage();
 GL.stars.visible=false;
 if(xr){LOOK.eye.copy(GL.rig.position);LENS.at.set(0,0,0);GL.world.localToWorld(LENS.at);}else{LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld);LENS.at.copy(_vt);for(const k in GL.sets){const g=GL.sets[k];if(g.focus&&g.group.visible)g.focus(LOOK.eye,LENS.at);}}
 LENS.aperture=0.25;if(!xr)for(const k in GL.sets){const g=GL.sets[k];if(g.stop&&g.group.visible)LENS.aperture*=1+(g.stop-1)*g.uA.value;}
 LOOK.o.t=t;LOOK.o.back=xr?1:narrowK();LOOK.o.ar=!!xr&&!XR.clear;LOOK.o.linear=!xr&&LENS.step>0;
 FX.mix(GL.sets);FX.frame(LOOK.o);
}
const LOAD_REST='rest',LOAD_WAIT='wait';
const PACE={ses:null,at:-1e9,ms:4,due:false,said:-1e9,ch:null,run:null,one:false,part:0,ready:new Set(),btn:[],wait:0};
const SEND={q:[],ask:[],draw:[],seen:new Set(),all:0,sc:null,cam:null,rt:null,put:null,put2:null};
function loadTidy(){
 MODELS.dispose();SEND.q.length=SEND.ask.length=SEND.draw.length=0;SEND.seen.clear();if(SEND.rt)SEND.rt.dispose();SEND.rt=null;
 for(const h of[SEND.put,SEND.put2])if(h){h.material.dispose();if(h===SEND.put2)h.geometry.dispose();}SEND.put=SEND.put2=null;
 if(PACE.ch){PACE.ch.port1.onmessage=null;PACE.ch.port1.close();PACE.ch=null;}
}
const twinJobs=()=>[['fx']].concat(SET_ORDER.filter(k=>SETS[k].heavy).map(k=>[k]));
const dataFiles=()=>Object.keys((pkgMeta()||{}).files||{}).map(f=>(/^data\/([\w-]+)\.bin$/.exec(f)||[])[1]).filter(Boolean);
//#from e3_story
//#use head
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
const said_=p=>Object.fromEntries(SET_ORDER.filter(k=>SETS[k][p]).map(k=>[k,SETS[k][p]]));
const FIT=said_('fit'),NARROW=said_('narrow');
const FACTS=EXPO.facts,about=n=>{const p=Math.pow(10,Math.floor(Math.log10(n))-1);return num(Math.round(n/p)*p);};
function storyHTML(){
 const F=FACTS,G=EXPO.groups,say=k=>(Object.prototype.hasOwnProperty.call(TEXT.strings,k+'.say')?T(k+'.say').replace(/"/g,'&quot;'):''),said=k=>` data-line="${k}" data-say="${say(k)}"`;
 const h=(tag,k,cls,...v)=>`<${tag}${cls?` class="${cls}"`:''}${said(k)}>${T(k,...v)}</${tag}>`,p=(k,...v)=>h('p',k,'',...v),hot=(k,...v)=>h('p',k,'amber',...v),title=k=>h('h2',k+'.title'),credits=(k,...v)=>h('p',k+'.credits','credits',...v);
 const steps=(...l)=>`<ul class="steps">${l.join('')}</ul>`,li=(k,col,big)=>`<li${said(k)} data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${big}</b>${T(k)}</li>`;
 return{
 morning:h('h1','morning.title')+h('p','morning.lede','lede')+p('morning.breath')+p('morning.food')+p('morning.hands')+hot('morning.word')+p('morning.web')+credits('morning'),
 hall:title('hall')+p('hall.all',num(F.N))+p('hall.kinds')+p('hall.shelf',word(EXPO.fams.length))+p('hall.near')+hot('hall.ask')+credits('hall',num(F.mol),num(F.N)),
 entry:title('entry')+p('entry.follow')+p('entry.catch')+p('entry.go')+hot('entry.on')+credits('entry'),
 genome:title('genome')+p('genome.all')+p('genome.bap',num(F.bap))+p('genome.few',word(F.median))+p('genome.casp',num(F.top[0][1]))+hot('genome.tie')+credits('genome',num(F.touches),num(F.N),num(F.G)),
 pair:title('pair')+p('pair.two')+p('pair.lock')+p('pair.same',F.des,F.zea,F.shared,word(F.chance))+hot('pair.tie')+credits('pair',num(F.G)),
 fall:title('fall')+p('fall.all',num(F.pairsAll),num(F.edges))+p('fall.pull')+p('fall.mixed')+p('fall.order')+steps(...[2,8,15].map((g,i)=>li('fall.g'+i,G[g].col,G[g].n)))+credits('fall',num(F.NN),word(F.big),F.bigShare,F.like.toFixed(2)),
 clot:title('clot')+p('clot.four')+p('clot.blood')+p('clot.brake')+hot('clot.point')+p('clot.guess')+credits('clot',F.f2,F.clot,word(F.serpin)),
 web:title('web')+p('web.hang',num(F.P),num(F.contacts))+p('web.order')+p('web.rim')+p('web.mid')+p('web.where')+steps(...F.patterns.map((v,i)=>li('web.p'+i,EXPO.pats[i],v+' %')))+hot('web.harm')+credits('web',num(F.hazard),F.r.toFixed(2)),
 airway:title('airway')+p('airway.place',F.asthma)+p('airway.next',F.mean.toFixed(1))+p('airway.tube')+hot('airway.count')+p('airway.pairs',num(F.tested),num(F.near))+credits('airway',f2(F.z),num(F.cit)),
 europe:title('europe')+p('europe.up',F.countries,F.from,F.to)+p('europe.report')+p('europe.italy',F.crcWest.toFixed(2))+p('europe.proof')+p('europe.most',F.airSig,F.airOf,F.waterSig,F.waterOf)+hot('europe.where')+credits('europe'),
 dew:title('dew')+p('dew.back')+p('dew.web')+p('dew.map')+p('dew.not')+hot('dew.last')+p('dew.yours')+credits('dew'),
 };
}
function storyVals(){return{};}
function storyTimed(){}
function buildStory(){
//#use panelWrite
//#use cam storyRun
}
function trackHTML(){
 const tr=$('#track'),at=c=>(100*c.na/T_END).toFixed(2);
 tr.innerHTML='<style>#track .name.shy { opacity: 0; } #track .name.cur { opacity: 1; } #track .name:has(+ .tick + .name.cur.near), #track .name.cur + .tick + .name.near { opacity: 0; }</style><div class="rail"></div><div class="done"></div>'+CH.slice(1).map(c=>
 `<div class="tick" data-k="${c.key}" style="left:${at(c)}%"></div><div class="name" data-k="${c.key}" style="left:${at(c)}%">${c.name}</div>`).join('')+'<div class="knob"></div>';
 tr.setAttribute('aria-valuemax',Math.round(T_END));
 shyNames();window.addEventListener('resize',shyNames);
}
function shyNames(){
 const L=[...$('#track').querySelectorAll('.name')],W=$('#track').clientWidth||innerWidth-230;let end=-1e9,last=-1e9;
 for(const e of L){
 const x=parseFloat(e.style.left)/100*W,w=(e.offsetWidth||7.2*e.textContent.length)+9;
 e.classList.toggle('near',x<last);e.classList.toggle('shy',x<end);last=x+w;if(x>=end)end=last;
 }
}
//#from e4_explore
const aboutOf=k=>T('scene.'+k+'.about',num({hall:FACTS.N,web:FACTS.P,europe:FACTS.countries}[k]||0));
const SCENES=[
 ['table',T('scene.table'),aboutOf('table')],
 ['hall',T('scene.hall'),aboutOf('hall')],
 ['entry',T('scene.entry'),aboutOf('entry')],
 ['genome',T('scene.genome'),aboutOf('genome')],
 ['pair',T('scene.pair'),aboutOf('pair')],
 ['clot',T('scene.clot'),aboutOf('clot')],
 ['web',T('scene.web'),aboutOf('web')],
 ['airway',T('scene.airway'),aboutOf('airway')],
 ['europe',T('scene.europe'),aboutOf('europe')],
];
const TABS=[['scenes',T('tab.scenes')],['find',T('tab.find')],['groups',T('tab.groups')]];
const SB=()=>EXPO.subs(),GN=()=>EXPO.genes(),WB=()=>EXPO.web(),DI=()=>EXPO.more.dis,isSub=i=>Number.isInteger(i)&&i>=0&&i<FACTS.N;
const XDEF={
 sub:{first:-1,kind:'int',ok:v=>v>=-1&&v<FACTS.N,set:i=>pickSub(i,false)},
 gene:{first:-1,kind:'int',ok:v=>v>=-1&&v<FACTS.G,set:k=>pickGene(k,false)},
 ill:{first:-1,kind:'int',ok:v=>v>=-1&&v<FACTS.diseases,set:d=>pickIll(d,false)},
 grp:{first:-1,kind:'int',ok:v=>v>=-1&&v<EXPO.groups.length,set:g=>pickGroup(g,false)},
};
const COLLAB_V=2;
const PX={miss:''};
const QUICK={sub:['caffeine','bap','ozone','pill','limonene','endrin'],gene:['ESR2','TNF','CASP3','F2'],ill:['Asthma','Osteoporosis','Breast Neoplasms','Parkinson Disease']};
const subName=i=>SB().label[i],subLine=i=>EXPO.fams[SB().fam[i]].name,geneName=k=>GN().sym[k],illName=d=>(DI()?DI().name[d]:'');
const onWeb=i=>{const g=GN(),o=[];for(const k of g.of(i)){const p=g.g2p[k];if(p<FACTS.P)o.push(p);}return o;},dropOf=k=>{const p=k>=0?GN().g2p[k]:65535;return p<FACTS.P?p:-1;};
const geneOfDrop=p=>{const k=GN().ix.get(WB().sym[p]);return k===undefined?-1:k;};
const subChips=(L,id)=>L.map(i=>({id:id+i,label:subName(i),on:i===X.sub,act:()=>pickSub(i)})),geneChips=(L,id)=>L.map(k=>({id:id+k,label:geneName(k),on:k===X.gene,act:()=>pickGene(k)}));
const known=i=>onWeb(i).sort((a,b)=>a-b).slice(0,12).map(geneOfDrop).filter(k=>k>=0);
const PATT=['ctl.web.p0','ctl.web.p1','ctl.web.p2','ctl.web.p3'];
const where=i=>({chips:[['web',T('x.f.web')],['net',T('x.f.net')]].filter(([k])=>(k==='web'?SB().nppi[i]>0:i<FACTS.NN)).map(([k,l])=>({id:'go:'+k,label:l,on:k==='web'?X.scene==='web':X.scene==='hall',act:()=>{if(k==='web')openScene('web');else{setCtl('hall','view','net');if(X.scene!=='hall')openScene('hall');}}})),px:23,h:50});
const illList=(L,act)=>({list:L.map(q=>({id:act+(act==='i:'?q.d:q.s),sw:act==='i:'?'#ff4a34':EXPO.colours.thread,name:act==='i:'?illName(q.d):subName(q.s),note:num(q.cit),on:act==='i:'?q.d===X.ill:q.s===X.sub,act:()=>(act==='i:'?pickIll(q.d,true,true):pickSub(q.s,true,true))})),look:'legend',h:50});
const many=(k,n)=>T(n===1?k+'.one':k,num(n));
const PANES={
 scenes:()=>sceneRows(),
 find:()=>{
 const i=X.sub,k=X.gene,d=X.ill,rows=[{search:T('x.f.search'),label:T('x.f.label',num(FACTS.N),num(FACTS.G),num(FACTS.diseases))}],end=L=>L.concat({chips:[{id:'fclear',label:T('x.clear'),act:clearAll}],px:24,h:52},{note:T('x.note'),room:40,lines:3});
 if(i<0&&k<0&&d<0){
 rows.push({sub:PX.miss?T('x.s.miss',PX.miss):T('x.f.empty',num(FACTS.N)),lines:3,gap:14},{head:T('x.f.subs')},{chips:subChips(QUICK.sub.map(n=>EXPO.ids[n]),'q:'),px:23,h:50},{head:T('x.f.genes')},{chips:geneChips(QUICK.gene.map(n=>GN().ix.get(n)).filter(n=>n!==undefined),'qg:'),px:23,h:50});
 if(DI())rows.push({head:T('x.f.ills')},{chips:QUICK.ill.map(n=>DI().name.indexOf(n)).filter(n=>n>=0).map(n=>({id:'qi:'+n,label:illName(n),act:()=>pickIll(n)})),px:23,h:50});
 return rows.concat({note:T('x.note'),room:40,lines:3});
 }
 if(i>=0&&d>=0&&DI()){const q=DI().pair(i,d);rows.push({title:`${subName(i)} · ${illName(d)}`,px:30,lh:38},{sub:q?T('x.f.close'):T('x.f.notclose'),lines:3});if(q)rows.push({stats:[[T('x.f.z'),q.z.toFixed(1),T('x.f.z.more')],[T('x.f.cit'),num(q.cit)]]});}
 if(i>=0){
 const S=SB(),g=S.comm[i],pat=S.pat[i];
 if(d<0)rows.push({title:subName(i),px:32,lh:40},{sub:subLine(i)+'.'+(pat<4?' '+T('x.f.hits',T(PATT[pat]))+'.':''),lines:3},{stats:[[T('x.s.genes'),num(S.ngenes[i])],[T('x.s.links'),num(S.deg[i])],[T('x.s.ill'),num(S.near[i])]]});
 rows.push(where(i));
 if(d<0){
 const near=i<FACTS.NN?S.partners(i,8).map(q=>q[0]):[];if(near.length)rows.push({head:T('x.f.like')},{chips:subChips(near,'s:'),px:22,h:46});
 const gs=known(i);if(gs.length)rows.push({head:T('x.f.touches')},{chips:geneChips(gs,'g:'),px:22,h:46});
 if(g<EXPO.groups.length)rows.push({head:T('x.s.group')},{chips:[{id:'grp:'+g,label:cap(EXPO.groups[g].label),col:EXPO.groups[g].col,act:()=>pickGroup(g)}],px:22,h:48});
 }
 if(DI()){const L=DI().ofSub(i,6);if(L.length)rows.push({head:T('x.f.illsNear')},illList(L,'i:'));}
 return end(rows);
 }
 if(d>=0){
 if(!DI())return end(rows);const L=DI().ofDis(d,8);rows.push({title:illName(d),px:32,lh:40},{stats:[[T('x.f.prots'),num(DI().genes(d).length)],[T('x.f.nearSubs'),num(DI().near[d])]]});
 if(L.length)rows.push({head:T('x.f.nearest')},illList(L,'s:'));return end(rows);
 }
 const p=dropOf(k),L=Array.from(GN().touching(k)).sort((a,b)=>SB().deg[b]-SB().deg[a]||a-b);rows.push({title:geneName(k),px:36,lh:44},{stats:[[T('x.f.touched'),num(GN().nsub[k])],[T('x.f.partners'),p>=0?num(WB().deg[p]):'–',p>=0?'':T('x.f.offweb')]]});
 if(L.length)rows.push({head:T('x.f.by')},{chips:subChips(L.slice(0,16),'gs:'),px:22,h:46});return end(rows);
 },
 groups:()=>{
 const g=X.grp,G=EXPO.groups[g],S=SB(),rows=[{sub:T('x.g.sub',EXPO.groups.length,num(FACTS.bigShare)),lines:3,gap:14}];
 if(G){const L=[];for(let i=0;i<FACTS.NN;i++)if(S.comm[i]===g)L.push(i);L.sort((a,b)=>S.ngenes[b]-S.ngenes[a]||a-b);rows.push({title:cap(G.label),px:30,lh:38},{sub:T('x.g.n',num(L.length)),lines:1},{head:T('x.g.best')},{chips:subChips(L.slice(0,12),'gm:'),px:22,h:46},{chips:[{id:'gclear',label:T('x.clear'),act:clearAll}],px:24,h:52},{head:T('x.g.all')});}
 rows.push({list:EXPO.groups.map((q,j)=>({id:'grp:'+j,sw:q.col,name:cap(q.label),note:num(q.n),on:j===g,act:()=>pickGroup(j===g?-1:j)})),look:'legend',h:52,max:{page:24,xr:10},more:n=>T('x.g.more',n)},{note:T('x.g.note'),room:40,lines:3});return rows;
 },
};
function ctlSound(k,key,v){if(k==='web'&&key==='show'&&shown){clear_();lightUp();}if(key==='view')sfxAct('whoosh',k,null,{dur:0.7,pitch:1.1});else sfxAct('step',k,null);}
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter
//#use _rc pickAt bindCanvas
//#use statsHtml~2 listHtml itemAttrs searchBox attachSuggest
const STEP=new Set();
const GEN=100000,ILL=200000;
function matches(q,limit=8){
 q=String(q||'').trim().toLowerCase();if(!q)return[];const o=[],rank=n=>(n===q?0:n.startsWith(q)?1:2),g=GN();
 SB().find(q,limit).forEach((i,j)=>o.push([rank(subName(i).toLowerCase()),j,i]));
 {const L=[];for(let k=0;k<FACTS.G;k++){const s=g.sym[k].toLowerCase();if(s.startsWith(q))L.push(k);}L.sort((a,b)=>g.sym[a].length-g.sym[b].length||g.nsub[b]-g.nsub[a]).slice(0,limit).forEach((k,j)=>o.push([rank(g.sym[k].toLowerCase()),j+.3,GEN+k]));}
 if(DI()&&q.length>2)DI().find(q,limit).forEach((d,j)=>o.push([rank(illName(d).toLowerCase()),j+.6,ILL+d]));
 return o.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,limit).map(e=>e[2]);
}
const searchItem=v=>(v>=ILL?[illName(v-ILL),many('x.f.illLine',DI().genes(v-ILL).length),T('x.f.ill')]:v>=GEN?[geneName(v-GEN),many('x.f.geneLine',GN().nsub[v-GEN]),T('x.f.gene')]:[subName(v),T('x.s.line',num(SB().ngenes[v]),subLine(v)),T('x.f.sub')]);
const SEARCH_KEY='/';
function searchPick(v,text){if(v===null||v===undefined){const m=matches(text,1);if(!m.length){clearAll();PX.miss=String(text);renderAll();return;}v=m[0];}if(v>=ILL)pickIll(v-ILL);else if(v>=GEN)pickGene(v-GEN);else pickSub(v);}
let shown=null;
const clear_=()=>{X.sub=X.gene=X.ill=X.grp=-1;PX.miss='';};
function lightUp(){
 const i=X.sub,d=X.ill,dis=DI(),V=i>=0||(d>=0&&dis)||X.grp>=0?{sub:i,ts:i>=0?onWeb(i):[],ds:d>=0&&dis?Array.from(dis.genes(d)):[],grp:X.grp}:null;shown=V;
 for(const k of['web','hall','genome'])if(apiOf(k).show)apiOf(k).show(V);const p=dropOf(X.gene);if(p!==lightUp.drop){lightUp.drop=p;if(p>=0)apiOf('web').touch(p,0);else apiOf('web').rest();}
}
lightUp.drop=-1;
function pickSub(i,ui=true,keep=false){const d=X.ill;if(ui)clear_();X.sub=isSub(i)?i:-1;if(ui&&keep)X.ill=d;if(ui&&X.sub>=0){if(X.scene!=='hall'&&X.scene!=='web'||(X.scene==='web'&&!SB().nppi[i]))openScene(SB().nppi[i]?'web':'hall');if(X.scene==='hall'&&ctlNow('hall','view')==='cloud')setCtl('hall','view',i<FACTS.NN?'net':'wall');if(X.tab!=='find')showTab('find');sfxAct('pick',X.scene,null);}lightUp();renderAll();}
function pickGene(k,ui=true){if(ui)clear_();X.gene=Number.isInteger(k)&&k>=0&&k<FACTS.G?k:-1;if(ui&&X.gene>=0){if(dropOf(k)>=0&&X.scene!=='web')openScene('web');if(X.tab!=='find')showTab('find');sfxAct('ping',X.scene,null);if(dropOf(k)===lightUp.drop)lightUp.drop=-1;}lightUp();renderAll();}
function pickIll(d,ui=true,keep=false){const i=X.sub;if(ui)clear_();X.ill=d;if(ui&&keep)X.sub=i;if(ui&&d>=0){if(X.scene!=='web')openScene('web');if(X.tab!=='find')showTab('find');sfxAct('pick','web',null);}lightUp();renderAll();}
function pickGroup(g,ui=true){if(ui)clear_();X.grp=g;if(ui&&g>=0){if(ctlNow('hall','view')!=='net')setCtl('hall','view','net');if(X.scene!=='hall')openScene('hall');if(X.tab!=='groups')showTab('groups');sfxAct('pick','hall',null);}lightUp();renderAll();}
function clearAll(){clear_();if(partLit){api(partLit.of).show(-1);partLit=null;}lightUp();renderAll();}
const apiOf=k=>(GL.sets[k]&&GL.sets[k].api?api(k):{}),ctlNow=(k,key)=>{const c=(GL.sets[k].controls||[]).find(e=>e.key===key);return c?ctlValue(k,c):'';};
function exploreMore(tg){
 if(!shown)return;
 if(X.scene==='web'){tg.web_p0=tg.web_p1=tg.web_p2=tg.web_p3=tg.web_harm=tg.web_asthma=tg.web_ozone=tg.web_steps=0;tg.web_mine=shown.sub>=0?1:0;tg.web_ill=shown.ds.length?1:0;}
 if(X.scene==='hall'){tg.hall_mine=shown.sub>=0&&(shown.sub<FACTS.NN||ctlNow('hall','view')!=='net')?1:0;tg.hall_grp=shown.grp>=0?1:0;if(tg.hall_grp)tg.hall_comm=1;}
}
let lit=null,all=false;
function showPicked(){
 const on=APP.mode==='explore';if(on&&!all&&EXPO.more.ask()){all=true;lightUp();renderAll();}
 if(on===lit)return;lit=on;if(on)lightUp();else{lightUp.drop=-1;apiOf('web').rest();for(const k of['web','hall','genome'])if(apiOf(k).show)apiOf(k).show(null);if(partLit){api(partLit.of).show(-1);partLit=null;}}
}
const OWN={hall:'sub',web:'drop'},partsOf=k=>{const a=!OWN[k]&&GL.sets[k]&&GL.sets[k].api?api(k):null;return a&&a.pick&&a.name?a:null;};
function pickWith(rc){
 if(APP.mode!=='explore')return null;const k=X.scene;
 if(OWN[k]){const i=api(k).pick(rc);return i>=0?{[OWN[k]]:i,at:k}:null;}
 const a=partsOf(k),i=a?a.pick(rc):-1;return i>=0?{part:i,of:k}:null;
}
function pickPos(p){return!p?null:p.of?api(p.of).pos(p.part):p.at==='web'?api('web').pos(p.drop):api('hall').pos(p.sub);}
const pickText=p=>(p.of?api(p.of).name(p.part):p.at==='web'?[WB().sym[p.drop],many('x.f.dropLine',WB().deg[p.drop])]:[subName(p.sub),T('x.s.line',num(SB().ngenes[p.sub]),subLine(p.sub))]);
let partLit=null;
function choosePick(p){
 if(!p)return;if(p.at==='web'){const k=geneOfDrop(p.drop);if(k>=0)pickGene(k);return;}if(p.at==='hall'){pickSub(p.sub);return;}
 const same=partLit&&partLit.of===p.of&&partLit.part===p.part;if(partLit)api(partLit.of).show(-1);partLit=same?null:p;if(partLit){api(p.of).show(p.part);sfxAct('pick',p.of,null);}
}
function updateExtraLabels(){
 LBL.extra.forEach(L=>{L.el.remove();dropSprite(L);});LBL.extra=[];const add=(set,text,cls,at)=>LBL.extra.push({kind:'extra',el:labelEl(`<b>${esc(text)}</b>`,cls),set,at,o:-1,txt:[text,'',cls]});
 if(X.scene==='web'){const w=api('web'),p=dropOf(X.gene);if(X.sub>=0)add('web',subName(X.sub),'amb',()=>[w.HANG[0]+.17,w.HANG[1]+.03,w.HANG[2]]);if(p>=0)add('web',geneName(X.gene),'amb',()=>{const q=w.pos(p);return[q[0],q[1]+.05,q[2]];});if(X.ill>=0&&w.mid.length)add('web',illName(X.ill),'',()=>[w.mid[0],w.mid[1]-.1,w.mid[2]]);}
 if(X.scene==='hall'){const h=api('hall');if(X.sub>=0)add('hall',subName(X.sub),'amb',()=>[h.ownAt[0],h.ownAt[1]+.2,h.ownAt[2]]);if(X.grp>=0){const m=h.mid(X.grp);add('hall',cap(EXPO.groups[X.grp].label),'amb',()=>[m[0],m[1]+.16,m[2]]);}}
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#use xrPickSuggestion
const XR_MOST=1.3;
const xrSize=d=>Math.pow(Math.pow(1.25*XR.baseR*clamp(Math.pow(3.6/d,0.85),0.12,10),-6)+Math.pow(XR_MOST,-6),-1/6);
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
//#use sigMainX
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
//#use drawMainFoot
//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
//#use drawTabPane drawPane flow head~2 vSlider
//#use sigFoot drawFoot drawFootX
const sigMainXS=()=>[PX.miss];
const KBD={hint:()=>T('kbd.hint'),get noun(){return T('kbd.noun');},get tip(){return T('kbd.tip');},row:{x:156,px:23,cut:400}};
//#use stats~3
//#use searchField KROWS drawKeyboard drawList
//#from e7_app
//#use AUD
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
const APP={
 mode:'story',t:0,playing:true,
 seek(t){this.t=clamp(t,0,T_END-0.01);if(this.mode!=='story')this.enterStory(this.t);},
 togglePlay(){if(this.mode!=='story')return;if(this.t>=T_END-0.05)this.t=0;this.playing=!this.playing;},
 enterExplore(){
 if(this.mode==='explore')return;
 this.mode='explore';
 document.body.classList.add('exploring');
 $('#btnMode').textContent='Replay story';
 const ts=storyT(this.t),S=storyState(ts);
 for(const n in DEF)XS[n]=S[n];
 const S2=storyState(Math.min(ts+1.5,T_END));
 let best=SET_ORDER[0],ba=0;
 for(const k of SET_ORDER){const a=Math.max(S[k+'_a'],0.9*S2[k+'_a']);if(a>ba+0.01&&SCENES.some(s=>s[0]===k)){ba=a;best=k;}}
 const v=storyCam(ts).slice(0,6),r=-setYaw(best,ts)*D2R,x=v[3],z=v[5];
 v[0]+=r/D2R;v[3]=x*Math.cos(r)+z*Math.sin(r);v[5]=-x*Math.sin(r)+z*Math.cos(r);
 orbit.cur=v;orbit.to=null;
 X.scene=best;X.t0=performance.now();
 const s=GL.sets[best];
 X.ctl[best]={};
 for(const ct of ctlsOf(best)){
 let bo=ct.options[0][0],bd=Infinity;
 for(const[v]of ct.options){
 const c={t:1e3};
 for(const c2 of s.controls||[])c[c2.key]=c2===ct?v:ctlValue(best,c2);
 const tg=s.explore?s.explore(c):{};
 let d=0;
 for(const n in tg)if(n in S&&!n.endsWith('_a'))d+=(tg[n]-S[n])**2;
 if(d<bd){bd=d;bo=v;}
 }
 X.ctl[best][ct.key]=bo;
 }
 ST.labels.forEach(L=>{L.el.style.opacity=0;L.o=0;});
 showTab(X.tab);pushState();renderAll();
 $('#panel').scrollTop=0;
 },
 enterStory(t){
 this.mode='story';
 document.body.classList.remove('exploring');
 $('#btnMode').textContent='Explore now';
 NEXT.length=0;pushState();
 $('#tip').style.opacity=0;
 this.t=t||0;this.playing=true;curCh=null;
 },
};
//#use lastNow EXV
//#use frameLife pageIdle applyTheme LOAD
function initEnd(){
//#use initStart initKeys initPlay
 if(hp.has('explore')){
 APP.enterExplore();
 const sc=hp.get('scene');
 if(sc&&GL.sets[sc])openScene(sc,false);
 orbit.cur=view(X.scene,viewCam(X.scene)||'default');orbit.to=null;
 for(const c of ctlsOf(X.scene)){
 const q=String(hp.get(c.key)||'').toLowerCase(),o=q&&c.options.find(([v,n])=>v.toLowerCase()===q||String(n).toLowerCase()===q);
 if(o)setCtl(X.scene,c.key,o[0]);
 }
 if(hp.get('tab')&&TABS.some(t=>t[0]===hp.get('tab')))pickTab(hp.get('tab'));
 if(hp.has('now')){Object.assign(XS,exploreTargets());orbit.cur=orbit.to||orbit.cur;orbit.to=null;}
 renderAll();
 }
//#use initGo
}
LOAD.t=setTimeout(init,40);
//#use ARR
//#use storyReturn
function frame(now,xrFrame){
 const dt=lastNow?Math.min(0.1,Math.max(0,(now-lastNow)/1000)):0;
 lastNow=now;
 const xr=XR.on&&GL.renderer.xr.isPresenting;
 if(xr)xrBegin(xrFrame,dt);
 if(xrIdle(xr,dt))return;
 let S,tSet;
 const t0=APP.t;
 const was=APP.mode==='story'&&APP.playing;
 if(APP.mode==='story'&&APP.playing){
 APP.t+=dt;
 audioFollow();
 arrSkip();
 }
 slideStep(t0);
 sfxStep(was,dt);
 if(APP.mode==='story'&&APP.playing&&APP.t>=T_END){APP.t=T_END;if(HOST.ended())APP.playing=false;else APP.enterExplore();}
 audioSync();
 if(!xr&&pageIdle(now,dt)){window.__frames=(window.__frames||0)+1;return;}
 if(!xr)labelRead();
 const ts=storyT(APP.t);
 if(APP.mode==='story'){
 S=storyState(ts,storyOwn());tSet=ts;
 const v=storyCam(ts);
 GL.nf=v[6];
 if(xr)xrPlace(v,dt);else{applyCamera(v);keepCamera(S,ts);}
 updateStoryDOM(ts);
 updateTimeline(APP.t,APP.playing);
 }else{
 const pn=performance.now();
 S=exploreStep(dt,pn);tSet=pn/1000;
 const vn=viewCam(X.scene)||'default',life=frameLife(),fs=life?[0,0,0]:fitShift(X.scene,vn),ke=1-Math.exp(-dt*3);
 GL.nf+=((life?1:narrowOf(X.scene,vn))-GL.nf)*ke;
 for(let i=0;i<3;i++)EXV[7+i]+=(fs[i]-EXV[7+i])*ke;
 frameLow(vn,ke);
 orbitStep(xr?pn:now);
 for(let i=0;i<6;i++)EXV[i]=orbit.cur[i];
 if(xr)xrPlace(orbit.cur,dt);else{applyCamera(EXV);keepCamera(S,null);}
 }
 frameFloor(S);
 K.U.uTime.value=tSet;
 GL.camera.updateMatrixWorld();
 updateLight(xr);
 updateSets(S,tSet,dt,APP.mode==='story');
 arrPlace();
 if(NEXT.length){const fs=NEXT.splice(0);if(APP.mode==='explore')for(const f of fs)f();}
 if(xr)xrUpdate(S);
 showPicked();lookFrame(tSet,xr);
 if(xr||!LENS.draw(GL.renderer,GL.scene,GL.camera,tSet,dt))GL.renderer.render(GL.scene,GL.camera);
 if(!xr){
 GL.world.updateMatrixWorld(true);
 if(APP.mode==='story')placeLabels(LBL.storyAll,L=>(L.kind==='story'?fadeVal(ts,L.tIn,L.tOut,0.5)*(S[L.set+'_a']>0.5?1:0):setLabelAlpha(L,S)));
 else placeLabels(LBL.exploreAll(),L=>(L.kind==='set'?setLabelAlpha(L,S):1));
 }
 window.__frames=(window.__frames||0)+1;
}
function loadPaced(){return!!HOST.session&&performance.now()-PACE.at<1000;}
function loadBeat(s){
 s.requestAnimationFrame(()=>{
 if(LOAD.gone||LOAD.done||PACE.ses!==s)return;
 PACE.at=performance.now();loadBeat(s);
 if(PACE.due){PACE.due=false;clearTimeout(LOAD.t);LOAD.t=setTimeout(loadStep,0);}
 });
}
function loadNext(wait){
 const s=HOST.session||null;
 if(s!==PACE.ses){PACE.ses=s;if(s){PACE.at=performance.now();PACE.ms=Math.min(4.5,Math.max(3.5,420/(s.frameRate||90)));loadBeat(s);}}
 PACE.due=loadPaced();
 if(!PACE.due&&!wait&&typeof MessageChannel!=='undefined'){
 if(!PACE.ch){PACE.ch=new MessageChannel();PACE.ch.port1.onmessage=()=>{if(!LOAD.gone)loadStep();};}
 PACE.ch.port2.postMessage(0);return;
 }
 LOAD.t=setTimeout(PACE.due?()=>{PACE.due=false;loadStep();}:loadStep,PACE.due?200:wait?4:0);
}
function loadStep(){
 LOAD.t=0;const t0=performance.now(),paced=loadPaced(),S=LOAD.steps;TURN.end=t0+(paced?PACE.ms:40);
 let rest=false,wait=false;
 try{
 if(SEND.q.length&&!PACE.one){sendTurn(paced?1e6:8e6);LOAD.ms.push(['Sending to the card',loadMs(t0)]);}
 PACE.one=false;
 while(!LOAD.gone&&LOAD.i<S.length&&!rest&&!late()){
 const[label,fn]=S[LOAD.i],t1=performance.now();let more=false;
 do{
 const r=PACE.run?PACE.run.next():fn(),v=PACE.run?r.value:r;
 if(PACE.run){more=!r.done;if(!more)PACE.run=null;}else if(r&&typeof r.next==='function'){PACE.run=r;more=true;}else more=r===true||r===LOAD_REST||r===LOAD_WAIT;
 wait=more&&v===LOAD_WAIT;rest=wait||(more&&paced&&v===LOAD_REST);
 }while(more&&!rest&&!late()&&PACE.run);
 LOAD.ms.push([label,loadMs(t1)]);
 if(!more){LOAD.i++;PACE.part=0;}
 if(more&&!PACE.run)break;
 }
 }catch(err){
 TURN.end=Infinity;if(!(S[LOAD.i]||[])[2])throw err;
 console.error(err);
 $('#nogl').style.display='grid';
 $('#loading').classList.add('gone');
 return;
 }
 TURN.end=Infinity;loadSay();
 if(!LOAD.gone&&LOAD.i<S.length)loadNext(wait);
}
function loadMs(t){return Math.round(10*(performance.now()-t))/10;}
function loadSay(){
 if(!HOST.progress)return;
 const S=LOAD.steps,now=performance.now(),next=S[LOAD.i];if(next&&loadPaced()&&now-PACE.said<250)return;
 PACE.said=now;let all=0,on=0;S.forEach((s,i)=>{all+=s[3]||1;if(i<LOAD.i)on+=s[3]||1;});
 HOST.progress(next?on+(next[3]||1)*Math.min(1,PACE.part||0):all,all,next?next[0]:'');
}
function sendFind(root){
 const S=SEND,pics=[],one=v=>{if(v&&v.isTexture&&!S.seen.has(v)){S.seen.add(v);if(v.version>0&&v.image&&!v.isRenderTargetTexture)pics.push(v);}};
 const geo=g=>{if(S.seen.has(g))return;S.seen.add(g);for(const k in g.attributes){const a=g.attributes[k].data||g.attributes[k];if(!S.seen.has(a)){S.seen.add(a);sendPut(g.attributes[k],a.array.byteLength);}}if(g.index&&!S.seen.has(g.index)){S.seen.add(g.index);sendPut(g.index,g.index.array.byteLength,true);}};
 root.traverse(o=>{
 if(!o.geometry||!o.material)return;geo(o.geometry);
 for(const m of[].concat(o.material,o.userData&&Array.isArray(o.userData.alt)?o.userData.alt:[])){
 if(!m||!m.isMaterial)continue;one(m.map);for(const k in m.uniforms||{})one(m.uniforms[k].value);
 if(HOST.session&&m.name==='fx-threads-depth')continue;
 const kind=m.uuid+(o.isInstancedMesh?'i':'')+(o.isSkinnedMesh?'s':'');if(!S.seen.has(kind)){S.seen.add(kind);S.ask.push({o,m});S.all++;}
 }
 });
 for(const t of pics)S.q.push(sendPicture(t));
}
function sendPut(a,bytes,index){SEND.q.push(Object.assign((function*(){if(index)sendIndex(a);else sendAttr(a);yield bytes;})(),{bytes}));}
function sendAttr(a){const h=SEND.put=SEND.put||Object.assign(new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({visible:false})),{frustumCulled:false});h.geometry.setAttribute('position',a);try{sendDraw(h);}finally{h.geometry.deleteAttribute('position');}}
function sendIndex(a){
 if(!SEND.put2){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));SEND.put2=Object.assign(new THREE.Mesh(g,new THREE.MeshBasicMaterial()),{frustumCulled:false});}
 const h=SEND.put2;h.geometry.setIndex(a);h.geometry.setDrawRange(0,0);try{sendDraw(h);}finally{h.geometry.setIndex(null);}
}
function sendTurn(most){
 const q=SEND.q,t0=performance.now(),end=loadPaced()?t0+PACE.ms/4:TURN.end;let n=0;
 while(q.length&&n<most&&performance.now()<end){if(n&&q[0].bytes&&n+q[0].bytes>most)break;const r=q[0].next();if(r.done)q.shift();else n+=r.value||0;}
}
function*sendPicture(t){
 const r=GL.renderer,gl=r.getContext(),S=r.state,cube=t.isCubeTexture,im=cube?t.image[0]:t.image,deep=cube?6:im.depth||1,w=im.width,h=im.height,bits=im.data;
 const kind={[THREE.RGBAFormat]:[gl.RGBA,4],[THREE.RedFormat]:[gl.RED,1],[THREE.RGFormat]:[gl.RG,2]}[t.format],type={[THREE.UnsignedByteType]:gl.UNSIGNED_BYTE,[THREE.FloatType]:gl.FLOAT,[THREE.HalfFloatType]:gl.HALF_FLOAT}[t.type],plain=typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap&&type===gl.UNSIGNED_BYTE;
 const size=kind?w*kind[1]*(bits?bits.BYTES_PER_ELEMENT:1):0,whole=size*h*deep||1e6;
 if(whole<3e5||!kind||!type||!(bits||plain)||(cube&&bits)||t.mipmaps.length||!S.pixelStorei||t.flipY||t.premultiplyAlpha||Math.max(w,h)>r.capabilities.maxTextureSize){r.initTexture(t);yield whole;return;}
 const own=Object.prototype.hasOwnProperty.call(gl,'generateMipmap'),was=gl.generateMipmap;t.source.dataReady=false;gl.generateMipmap=()=>{};try{r.initTexture(t);}finally{t.source.dataReady=true;if(own)gl.generateMipmap=was;else delete gl.generateMipmap;}
 yield 2.5e5;const T=cube?gl.TEXTURE_CUBE_MAP:t.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:t.isData3DTexture?gl.TEXTURE_3D:gl.TEXTURE_2D,x=r.properties.get(t).__webglTexture,flat=cube||T===gl.TEXTURE_2D,rows=Math.max(1,Math.min(h,Math.floor(2.5e5/size)));
 const set=(n,v)=>S.pixelStorei(n,v);
 for(let z=0;z<deep;z++)for(let y=0;y<h;y+=rows){
 const n=Math.min(rows,h-y),at=cube?gl.TEXTURE_CUBE_MAP_POSITIVE_X+z:T,pic=bits?bits.subarray(kind[1]*w*(y+h*z),kind[1]*w*(y+n+h*z)):cube?t.image[z]:im;
 S.bindTexture(T,x);set(gl.UNPACK_FLIP_Y_WEBGL,false);set(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);set(gl.UNPACK_ALIGNMENT,bits&&kind[1]<4?1:4);set(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);if(!bits)set(gl.UNPACK_SKIP_ROWS,y);
 try{if(flat)gl.texSubImage2D(at,0,0,y,w,n,kind[0],type,pic);else gl.texSubImage3D(T,0,0,y,z,w,n,1,kind[0],type,pic);}finally{if(!bits)set(gl.UNPACK_SKIP_ROWS,0);}
 yield size*n;
 }
 if(t.generateMipmaps){S.bindTexture(T,x);gl.generateMipmap(T);yield 1e6;}
}
function sendNow(t){
 if(!SEND.seen.has(t)){SEND.seen.add(t);const g=sendPicture(t);SEND.q.push(g);t.userData.sending=g;}
 if(SEND.q.includes(t.userData.sending))return false;delete t.userData.sending;return true;
}
function askNow(o,m){
 const q=SEND.seen.has(m)&&GL.renderer.properties.get(m).currentProgram;if(!SEND.seen.has(m)){SEND.seen.add(m);sendAsk({o,m});return false;}
 if(!sendReady(m))return false;if(q&&!SEND.seen.has(q)){SEND.seen.add(q);sendPlaces(q);return false;}return true;
}
function sendAsk({o,m}){
 const r=GL.renderer,hid=[],sc=SEND.sc=SEND.sc||new THREE.Scene();
 sc.children=GL.scene.children.filter(x=>x.isLight).concat({traverse:f=>{
 const m0=o.material;o.material=m;try{f(o);}finally{o.material=m0;}
 const q=r.properties.get(m).currentProgram;if(q&&q.getUniforms){hid.push([q,q.getUniforms]);q.getUniforms=null;}
 },traverseVisible(){}});
 try{r.compile(sc,GL.camera);}catch(e){}finally{sc.children=[];for(const[q,f]of hid)q.getUniforms=f;}
}
function sendReady(m){const q=GL.renderer.properties.get(m).currentProgram;return!q||!q.isReady||q.isReady();}
function sendPlaces(q){
 const r=GL.renderer,gl=r.getContext(),d=r.debug.checkShaderErrors;if(HOST.session)r.debug.checkShaderErrors=false;
 try{q.getUniforms();if(HOST.session&&!gl.getProgramParameter(q.program,gl.LINK_STATUS))console.error(`exposome3d: the program ${q.name} did not link: ${gl.getProgramInfoLog(q.program)}`);}catch(e){}finally{r.debug.checkShaderErrors=d;}
}
function sendDraw(o){
 const r=GL.renderer,sc=SEND.sc=SEND.sc||new THREE.Scene(),rt=SEND.rt=SEND.rt||new THREE.WebGLRenderTarget(4,4,{samples:HOST.session?4:0}),was=r.getRenderTarget(),xr=r.xr.enabled,ar=r.autoClear;
 if(!SEND.cam){const c=SEND.cam=new THREE.PerspectiveCamera(50,1,0.1,10);c.position.set(0,1e5,0);c.lookAt(0,2e5,0);c.updateMatrixWorld();}
 sc.children=GL.scene.children.filter(x=>x.isLight).concat(o);r.xr.enabled=false;r.autoClear=false;
 try{r.setRenderTarget(rt);r.render(sc,SEND.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ar;sc.children=[];}
}
function*sendSome(){if(!SEND.ask.length)return false;if(loadPaced()&&TURN.end-performance.now()<PACE.ms-0.8){PACE.one=true;yield LOAD_REST;}const p=SEND.ask.shift();sendAsk(p);SEND.draw.push(p);PACE.one=!!SEND.ask.length;return true;}
function*sendFirst(){
 const r=GL.renderer,seen=new Set(),t0=performance.now(),part=()=>{PACE.part=1-(2*SEND.ask.length+SEND.draw.length)/(2*SEND.all||1);};
 while(SEND.ask.length){yield*sendSome();part();yield LOAD_REST;}
 while(SEND.q.length)yield LOAD_REST;
 while(SEND.draw.length){
 let i=SEND.draw.findIndex(p=>sendReady(p.m));if(i<0){if(performance.now()-t0<12000){yield LOAD_WAIT;continue;}i=0;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=r.properties.get(m).currentProgram,fresh=!!q&&!seen.has(q);if(q)seen.add(q);
 if(fresh&&q.getUniforms){sendPlaces(q);yield LOAD_REST;}
 if(!HOST.session){part();yield true;continue;}
 const C=o.isPoints?THREE.Points:o.isLineSegments?THREE.LineSegments:o.isLine?THREE.Line:o.isSprite?THREE.Sprite:THREE.Mesh,st=C===THREE.Sprite?new C(m):new C(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;
 st.frustumCulled=false;if(o.onBeforeRender)st.onBeforeRender=o.onBeforeRender;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn('exposome3d: not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}
 part();yield fresh?LOAD_REST:true;
 }
}
function*loadTwins(){
 MODELS.sender=sendNow;MODELS.asker=askNow;MODELS.lazyFX(true);
 {const f=dataFiles();if(f.length)MODELS.open(f);}yield LOAD_REST;
 const n=HOST.session?Math.min(3,(navigator.hardwareConcurrency||4)-2):0;if(n<1)return;
 const src=STORY.toString(),end=src.indexOf('const SETS_'+'END'),text=['const STORY = '],P=6e4;if(end<0)return;yield LOAD_REST;
 for(let i=0,j;i<end;i=j){j=Math.min(end,i+P);if(j<end&&(src.charCodeAt(j-1)&0xfc00)===0xd800)j--;text.push(new Blob([src.slice(i,j)]));yield true;}
 text.push('\nreturn { SETS, MODELS, FX };\n};\n');
 for(const it=MODELS.twins(text,twinJobs(),Math.min(n,twinJobs().length),SET_ORDER.filter(k=>SETS[k].pics));!it.next().done;)yield LOAD_REST;
}
function*loadPrep(i){
 const N=SET_ORDER,k=N[i],ms=()=>(loadPaced()?Math.max(1,TURN.end-performance.now()):25);
 const go=j=>{const s=N[j];if(PACE.ready.has(s))return true;if(MODELS.due(s))return false;if(!SETS[s].prep||SETS[s].prep(ms())){PACE.ready.add(s);return true;}return false;};
 while(MODELS.due('env'))yield LOAD_WAIT;while(!FX.u.uEnv.value){FX.prep();yield LOAD_REST;}
 while(!PACE.ready.has(k)){
 if(go(i))break;if(late()){yield true;continue;}
 let t=performance.now();for(let j=i+1;j<N.length&&!late();j++)if(go(j)===false&&performance.now()-t>0.5)break;
 if(late()){yield true;continue;}if(yield*sendSome()){yield LOAD_REST;continue;}yield LOAD_WAIT;
 }
}
function*loadSet(k){
 const g=SETS[k].bits?SETS[k].bits(K):null;let s;if(g){let r;while(!(r=g.next()).done)yield true;s=r.value;}else s=SETS[k](K);
 GL.sets[k]=s;GL.world.add(s.group);s.setAlpha(0);yield true;sendFind(s.group);
}
function*loadKinds(){
 const now=compileLate;compileLate=()=>{};try{xrWarm();}finally{compileLate=now;}yield LOAD_REST;
 const G=XR.warmed2=new THREE.Group(),t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),g=new THREE.PlaneGeometry(1,1),flat={transparent:true,depthTest:false,depthWrite:false};t.needsUpdate=true;
 for(const o of[{map:t,...flat},{map:t,...flat,side:THREE.DoubleSide},{map:t,transparent:true,alphaTest:0.1},{color:0xffffff,...flat}])G.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial(o)));
 if(XR.warmed)sendFind(XR.warmed);sendFind(G);
}
function*loadPanels(){
 if(!HOST.session||!XR.main)return;
 if(document.fonts&&!XR.fontOK){let in_=false;Promise.all([document.fonts.load(vfont(30,700)),document.fonts.load(vfont(30))]).then(()=>{XR.fontOK=1;TXW.clear();}).catch(()=>{}).then(()=>{in_=true;});const t0=performance.now();while(!in_&&performance.now()-t0<1500)yield LOAD_WAIT;}
 if(APP.mode==='story')updateStoryDOM(storyT(APP.t));XR.last=[];
 for(const P of[XR.main,XR.foot]){yield LOAD_REST;panelLook(P,performance.now(),true);yield LOAD_REST;yield LOAD_REST;GL.renderer.initTexture(P.tex);XR.last.push(P.last);yield LOAD_REST;if(P.back&&P.back.t===undefined)panelBackDraw(P.back,true);}
}
function*loadOnce(){
 if(!HOST.session||APP.mode!=='story')return;
 const r=GL.renderer,ts=storyT(APP.t),S=storyState(ts,storyOwn());storyCam(ts);yield LOAD_REST;
 const c=r.getClearColor(new THREE.Color()),k=r.getClearAlpha();try{updateSets(S,ts,0,true);updateLight(true);}finally{r.setClearColor(c,k);}yield LOAD_REST;
 FX.mix(GL.sets);GL.scene.updateMatrixWorld();yield LOAD_REST;sendDraw(GL.rig);yield LOAD_REST;
}
function loadHold(over){
 for(const b of PACE.btn.splice(0))b.style.display='';
 if(!over)for(const b of[$('#btnVR'),$('#btnAR')])if(b&&b.hidden){b.style.display='none';PACE.btn.push(b);}
}
function init(){
 const S=LOAD.steps,n=SET_ORDER.length,step=f=>function*(){if(loadPaced()&&TURN.end-performance.now()<PACE.ms/2)yield LOAD_REST;f();PACE.one=true;yield LOAD_REST;},go=xrStart;xrStart=mode=>(LOAD.done?go(mode):undefined);
 S.push(['Setting up the scene',function*(){buildScene($('#gl'));GL.stars.geometry.addEventListener('dispose',loadTidy);yield LOAD_REST;},true],['Setting up the scene',loadTwins,true]);
 SET_ORDER.forEach((k,i)=>{const l=`Building the scenes: ${i+1} of ${n}`;S.push([l,()=>loadPrep(i),true,i?2:12],[l,()=>loadSet(k),true,3]);});
 S.push(['Putting the scenes together',function*(){while(MODELS.due('fx')){yield*sendSome();yield LOAD_WAIT;}while(!FX.prep())yield LOAD_REST;sceneJoin();lookStage();yield LOAD_REST;sendFind(GL.scene);},true],
 ['Setting up the camera',()=>!HOST.session&&LENS.warm(GL.renderer)===true,true],
 ['Writing the story',step(()=>{
 resize();
 window.addEventListener('resize',resize);
 buildDefaults();Object.assign(XS,DEF);
 for(const k of SET_ORDER)GL.sets[k].setAlpha(0);
 })],
 ['Writing the story',step(()=>buildStory())],['Writing the story',step(()=>buildSetLabels())],['Writing the story',step(()=>buildTimeline())],
 ['Writing the story',step(()=>arrLoad())],
 ['Setting up explore mode',step(()=>buildExplore())],['Setting up explore mode',step(()=>bindCanvas())],
 ['Sampling the scene for the headset',()=>typeof xrLoadPrep==='function'&&xrLoadPrep()],
 ['Making the headset panels',step(()=>audioInit())],['Making the headset panels',step(()=>{xrSetup();loadHold();})],['Making the headset panels',loadKinds],
 ['Sending the scenes to the card',sendFirst,true,30],
 ['Making the headset panels',loadPanels,false,2],['Making the headset panels',loadOnce],
 ['Making the headset panels',()=>{
 LOAD.done=true;loadHold(true);initEnd();
 if(XR.last&&XR.on)[XR.main,XR.foot].forEach((P,i)=>{P.last=XR.last[i];});
 }]);
 loadSay();
 if(HOST.session)loadNext();else loadStep();
}
})),void(function(){
});
