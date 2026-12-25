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
 const SPOKEN={2:'#ffa63d',8:'#ff6488',15:'#52e0cf'};
 const FAM2=['#6fc3ee','#5f8fd0','#ff8a3c','#b9bcc4','#f0b357','#f7d98c','#d9745a','#c14f52','#f3e3c8','#b9627d','#8d9a6b','#7a6bb0'];
 const ring=s=>s.replace(/([a-z])\(([a-l](?:,[a-z\d]+)*)\)(?=[a-z]{4})/g,'$1[$2]'),tidy=s=>{s=ring(s);return/^[a-z]{4,}(?![a-z]*-)/.test(s)?s[0].toUpperCase()+s.slice(1):s;};
 const calm=L=>{const small=new Set();L.forEach(s=>{if(/[a-z]/.test(s))(s.match(/[A-Za-z]+/g)||[]).forEach((w,i)=>{if(i&&w===w.toLowerCase())small.add(w);});});
 const say=(w,own)=>{const l=w.toLowerCase();return w.length<2||/^[IVX]+[A-D]?$/.test(w)||(w.length<4&&!small.has(l))?w:own&&!/^(LIKE|RELATED|TYPE|ASSOCIATED|LINKED)$/.test(w)?w[0]+l.slice(1):l;};
 return L.map(s=>{s=s.replace(/ \((disorder|finding)\)$/i,'');if(!/[A-Z]{5}/.test(s)||/[a-z]{2}/.test(s))return tidy(s);
 const t=s.replace(/[A-Z]+(-[A-Z]+)*/g,c=>{const ws=c.split('-'),own=ws.length>1&&ws[0].length>3&&!small.has(ws[0].toLowerCase());return ws.map(w=>say(w,own)).join('-');});return t[0].toUpperCase()+t.slice(1);});};
 const HERE={Acetaminophen:'Paracetamol',Estradiol:'Oestradiol',Estrone:'Oestrone',Estriol:'Oestriol','Ethinyl Estradiol':'Ethinylestradiol',Epinephrine:'Adrenaline',Norepinephrine:'Noradrenaline',Albuterol:'Salbutamol',Aluminum:'Aluminium'};
 const subs=once(()=>{
 const M=MODELS.meta('subs'),g=k=>A('subs',k),own=lines(g('label')).map(tidy),low=own.map(s=>s.toLowerCase()),label=own.map(s=>HERE[s]||s),here=label.map(s=>s.toLowerCase()),net=g('net');
 return{N:M.N,NN:M.NN,label,net,at:i=>[net[3*i]/32767,net[3*i+1]/32767,net[3*i+2]/32767],fam:g('fam'),cls:g('cls'),comm:g('comm'),mid:g('mid'),fine:g('fine'),pat:g('pat'),haz:g('haz'),ngenes:g('ngenes'),nppi:g('nppi'),maxdeg:g('maxdeg'),deg:g('deg'),near:g('near'),close:g('close'),links:g('links'),lw:g('lw'),
 called(name){const i=low.indexOf(name.toLowerCase());if(i<0)throw Error('no substance is called '+name);return i;},
 partners(i,n=12){const L=this.links,w=this.lw,o=[];for(let k=0;k<L.length&&o.length<n;k+=2)if(L[k]===i||L[k+1]===i)o.push([L[k]===i?L[k+1]:L[k],w[k/2]/255]);return o;},
 find(q,n=20){q=ring(String(q||'').trim().toLowerCase());if(!q)return[];const full=more.names,o=[];for(let i=0;i<M.N;i++)if(low[i].includes(q)||here[i].includes(q)||(full&&full[i].toLowerCase().includes(q)))o.push(i);const r=i=>(low[i]===q||here[i]===q?0:low[i].startsWith(q)||here[i].startsWith(q)?1:2),N=this.ngenes;return o.sort((a,b)=>r(a)-r(b)||N[b]-N[a]||a-b).slice(0,n);}};
 });
 const genes=once(()=>{
 const M=MODELS.meta('genes'),g=k=>A('genes',k),sym=lines(g('sym')),off=g('off'),gene=g('gene'),ix=new Map(sym.map((s,i)=>[s,i]));
 return{G:M.G,sym,chr:g('chr'),pos:g('pos'),nsub:g('nsub'),g2p:g('g2p'),names:M.chr,len:M.len,cen:M.cen,ix,of:s=>gene.subarray(off[s],off[s+1]),
 touching(k){const o=[];for(let s=0;s+1<off.length;s++)for(let j=off[s];j<off[s+1];j++)if(gene[j]===k){o.push(s);break;}return o;}};
 });
 const web=once(()=>{const M=MODELS.meta('web'),g=k=>A('web',k),sym=lines(g('sym'));return{P:M.P,web:M.web,first:M.first,hub:M.hub,lone:M.lone,sym,ix:new Map(sym.map((s,i)=>[s,i])),deg:g('deg'),turn:g('turn'),ang:g('ang'),links:g('links'),stepHub:g('stepHub'),stepLone:g('stepLone'),pat:k=>g('pat').subarray(M.patOff[k],M.patOff[k+1]),patSub:M.patSub,asthma:g('asthma'),ozone:g('ozone'),pathN:g('pathN'),path:g('path'),harm:g('harm')};});
 const more={names:null,dis:null,ask(){
 if(!this.names&&MODELS.prep('more/names'))this.names=lines(A('more/names','full')).map(tidy);
 if(!this.dis&&MODELS.prep('more/dis')){const g=k=>A('more/dis',k),name=calm(lines(g('name'))),off=g('off'),gene=g('gene'),cs=g('cs'),cd=g('cd'),cz=g('cz'),cc=g('cc'),low=name.map(s=>s.toLowerCase()),near=g('near'),by=(key,v,n)=>{const o=[];for(let j=0;j<key.length;j++)if(key[j]===v)o.push({s:cs[j],d:cd[j],z:cz[j]/100,cit:cc[j]});return o.sort((a,b)=>a.z-b.z).slice(0,n);};
 this.dis={D:name.length,name,near,genes:d=>gene.subarray(off[d],off[d+1]),ofSub:(s,n=12)=>by(cs,s,n),ofDis:(d,n=12)=>by(cd,d,n),pair:(s,d)=>{for(let j=0;j<cs.length;j++)if(cs[j]===s&&cd[j]===d)return{z:cz[j]/100,cit:cc[j]};return null;},find:(q,n=12)=>{q=String(q||'').trim().toLowerCase();if(!q)return[];const o=[];for(let d=0;d<name.length;d++)if(low[d].includes(q))o.push(d);return o.sort((a,b)=>(low[a]===q?0:low[a].startsWith(q)?1:2)-(low[b]===q?0:low[b].startsWith(q)?1:2)||near[b]-near[a]).slice(0,n);}};}
 return!!(this.names&&this.dis);
 }};
 const join={
 three:{limonene:{at:[-.52,.10,.10],r:.17},bap:{at:[0,.24,.18],r:.21},caffeine:{at:[.52,.06,.10],r:.17},view:[0,6,2.6,0,.1,0]},
 bap:{at:[0,0,0],r:.30,view:[18,14,2.3,0,0,0]},
 gene:{at:[0,0,0],view:[0,6,1.7,0,0,0]},
 pair:{des:{at:[-.55,.30,.25],r:.20},zea:{at:[.55,.30,.25],r:.20},view:[0,8,2.7,0,.05,0]},
 four:{heparin:{at:[-.66,.52,.2],r:.24},ee:{at:[-.2,.62,.2],r:.17},dye:{at:[.24,.62,.2],r:.18},clobazam:{at:[.64,.52,.2],r:.15},view:[0,5,2.6,0,.16,0]},
 drop:{at:[0,.06,.1],r:.05,view:[0,4,2.2,0,.06,0]},
 ozone:{at:[0,.05,.55],r:.13,view:[0,6,2.6,0,0,0]},
 sun:{at:[-.75,.62,-.35],view:[0,10,3.2,0,.1,0]},
 };
 return{facts:F.facts,ids:F.ids,fams:F.fams.map((f,i)=>Object.assign({},f,{col:FAM2[i]})),groups:F.groups.map((g,i)=>(SPOKEN[i]?Object.assign({},g,{col:SPOKEN[i]}):g)),clot:F.clot,countries:F.countries,endrin:F.endrin,shared:F.shared,sharedIx:F.sharedIx,colours,pats:['#ff8a5c','#ffd166','#7fd0c0','#8f9ac4'],subs,genes,web,more,join,lines};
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
 uTop:v3(.004,.006,.011),uLow:v3(.003,.003,.005),uPool:v3(.018,.022,.034),uPoolD:v4(0,0,-1,7),uPx:v1(400),uNear:v1(1),uSeat:v3(0,0,4),uJoin:v1(0),uWood:v1(null),uWoodK:v1(0),uWoodL:v1(1),
 };
 const SHARED=`
uniform highp mat4 uS, uSI; uniform highp vec4 uGain, uFogK, uPoolD, uShR, uShG, uShB; uniform highp vec3 uKey, uKeyC, uTop, uLow, uPool; uniform highp float uA, uFin, uAR, uT, uPx, uNear, uAlone, uOther, uWoodK, uWoodL; uniform highp sampler2D uWood;
vec3 fxCurve(vec3 c) { c = max(c, vec3(0.0)); vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }
vec3 fxWood(vec3 d) { vec3 c = textureLod(uWood, vec2(atan(d.x, -d.z) * 0.15915494 + 0.5, acos(clamp(d.y, -1.0, 1.0)) * 0.31830989), 0.0).rgb; return 1.2 * c * c; }
vec3 fxBack(vec3 d) { vec3 c = mix(uLow, uTop, smoothstep(-0.55, 0.65, d.y)) + uPool * exp2((dot(d, uPoolD.xyz) - 1.0) * uPoolD.w); if (uWoodK > 0.0) c = mix(c, fxWood(d) * uWoodL, uWoodK); return c; }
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
 const f=set.fx={uS:v1(new THREE.Matrix4()),uSI:v1(new THREE.Matrix4()),uGain:v4(1,1,1,1),uFogK:v4(3,0,1,0),uA:set.uA,uAlone:v1(1),uOther:v1(0),uBehind:{get value(){return front.set&&front.set!==set&&front.set.group.visible&&u.uFin.value>.5? .99:f.uOther.value>set.uA.value? .006:0;},set value(v){}},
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
if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + (0.35 + 0.90 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) * (1.0 - uAlone)) discard;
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
 const o=Object.assign({},MOOD0,m),top=back(o.top),low=back(o.low),pk=back(o.pool),r=[...top,...low,...pk.map((v,i)=>Math.max(0,v-.5*(top[i]+low[i]))),7/(o.size*o.size),o.up,o.wood||0];
 moods.set(m,r);return r;
 }
 const BASE=moodOf(MOOD0),W=new Float64Array(12);
 const _d=new THREE.Vector3(),_e=new THREE.Vector3();
 function mix(sets){
 let sum=0,a1=0,a2=0,first=null,next=null;W.fill(0);
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a>a1){a2=a1;next=first;a1=a;first=s;}else if(a>a2){a2=a;next=s;}}
 u.uJoin.value=next&&next.scene&&next.scene===first.scene?0:Math.min(1,a2/.3);
 for(const k in sets){const s=sets[k],f=s.fx;if(!f||!s.group.visible)continue;const o=s===first?a2:a1,x=Math.max(0,1-o/.5)*Math.min(1,Math.max(0,(s.uA.value-.35)/.6));f.uOther.value=o;f.uAlone.value=x*x*(3-2*x);}
 for(const k in sets){const s=sets[k],a=s.group.visible?s.uA.value:0;if(a<=.003)continue;const r=s.mood?moodOf(s.mood):BASE;sum+=a;for(let i=0;i<12;i++)W[i]+=a*r[i];}
 if(sum<.05){const k=.05-sum;sum=.05;for(let i=0;i<12;i++)W[i]+=k*BASE[i];}
 for(let i=0;i<12;i++)W[i]/=sum;
 u.uTop.value.set(W[0],W[1],W[2]);u.uLow.value.set(W[3],W[4],W[5]);u.uPool.value.set(W[6],W[7],W[8]);u.uPoolD.value.w=W[9];u.uWoodK.value=u.uWood.value?W[11]:0;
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
 const wild=o.wild||0,rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);},wob=Array.from({length:S},(_,k)=>rnd(k+(o.seed||0))-.5),deep=Array.from({length:S},(_,k)=>rnd(k+90)-.5);
 const phi=k=>TAU*(k+(.42+.35*wild)*wob[((k%S)+S)%S])/S,rad=u=>r0+(r1-r0)*Math.pow(Math.max(0,u)/(T-1),.93);
 const lap=(x,s)=>{const i=Math.floor(x),f=x-i,g=f*f*(3-2*f);return rnd(i*1.37+s)*(1-g)+rnd((i+1)*1.37+s)*g-.5;};
 const knot=n=>{const u=n/S;if(!wild)return rad(u);const t=Math.floor(u),gap=(r1-r0)/(T-1),stuck=Math.max(0,lap(n/5.5,7)*2-.52)*2.2;return Math.max(r0*.9,rad(u)+wild*gap*(.75*lap(n/7,3)+.30*lap(n,11)-(t%2?Math.min(.85,stuck):0)));};
 const spoke=(k,r)=>{const f=phi(k),R=r*size*(1-.13*Math.sin(f))*(1+wild*r*(.075*Math.sin(f*2+.9)+.05*Math.sin(f*3+2.3)+.035*Math.sin(f*5+4.1))),j=((k%S)+S)%S;return[H[0]+R*Math.cos(f),H[1]+R*Math.sin(f),H[2]+size*(bowl*r*r+.035*deep[j]*r)];};
 const chord=(t,k,f)=>{const A=spoke(k,knot(t*S+k)),B=spoke(k+1,knot(t*S+k+1)),len=Math.hypot(A[0]-B[0],A[1]-B[1]),l=rnd(t*57+k),g=4*f*(1-f)*len*sag*(.55+.9*l+(wild&&l>.93?2.2*wild:0));return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-g,A[2]+(B[2]-A[2])*f+.25*g];};
 const at=(t,a)=>{const s=(a-Math.floor(a))*S,k=Math.min(S-1,Math.floor(s));return chord(t,k,s-k);};
 const M=7,moor=Array.from({length:M},(_,i)=>Math.round((i+.3*(rnd(i+40)-.5))*S/M)),edge=k=>{let i=M-1;while(i>0&&moor[i]>k)i--;const a=moor[i],b=i===M-1?moor[0]+S:moor[i+1],f=Math.max(0,Math.min(1,(k-a)/(b-a)));return 1.055+.13*Math.pow(Math.abs(2*f-1),1.7);};
 function curves(c={}){
 const L=[],w=c.w||.0009,col=c.col||'#cfdde8',li=c.light===undefined? .5:c.light,add=(pts,k,l,free,seed)=>L.push({pts,w:w*k,col,light:Math.min(1,li*l),free,seed}),fine=c.fine||3;
 for(let k=0;k<S;k++){const e=edge(k);add(Array.from({length:7},(_,i)=>spoke(k,.014+(e-.014)*(wild?Math.pow(i/6,1.6):i/6))),.9,1,0,rnd(k));}
 for(let i=0;i<M;i++){const a=moor[i],b=i===M-1?moor[0]+S:moor[i+1];add(Array.from({length:2*(b-a)+1},(_,j)=>{const k=a+j/2,k0=Math.floor(k),A=spoke(k0,edge(k0%S)),B=spoke(k0+1,edge((k0+1)%S)),f=k-k0;return A.map((v,q)=>v+(B[q]-v)*f);}),1.5,1.2,0,rnd(i+7));
 const p=spoke(a,edge(a%S)),d=[p[0]-H[0],p[1]-H[1],p[2]-H[2]],l=Math.hypot(...d),q=c.reach||.42;for(let j=0;j<4;j++)add([j/4,(j+1)/4].map(f=>p.map((v,z)=>v+d[z]/l*q*f)),1.7,1.2*(1-j/4),0,rnd(i+17));}
 if(!wild)add(Array.from({length:6*22+1},(_,i)=>{const u=i/22,k=u*S,k0=Math.floor(k),r=.016+.046*u/6+.004*(rnd(i)-.5);return spoke(k0,r);}),.7,.8,.02,.3);
 else{for(let q=0;q<7;q++){const n=20,k0=Math.floor(S*rnd(q+61)),P=[];for(let i=0;i<=n;i++)P.push(spoke(k0+Math.round(i*S*(.8+.4*rnd(q+5))/n),.015+.0085*q+.010*(rnd(q*31+i)-.5)+.004*i/n));add(P,.55,.7,.02,rnd(q+3));}
 for(let q=0;q<26;q++){const k=Math.floor(S*rnd(q+200)),a=.012+.055*rnd(q+300);add([spoke(k,a),spoke(k+1+Math.floor(3*rnd(q+400)),a+.016*(rnd(q+500)-.3))],.5,.6,.02,rnd(q));}}
 for(let t=0;t<T;t++)for(let k=0;k<S;k++){const n=wild&&rnd(t*57+k)>.93?8:fine;add(Array.from({length:n+1},(_,i)=>chord(t,k,i/n)),.75,.85,.1+.9*(1-(t+k/S)/T),rnd(k+31*t));}
 return L;
 }
 return{S,T,rad,spoke,at,curves,size,hub:H,moor:moor.map(a=>{const p=spoke(a,edge(a%S)),d=[p[0]-H[0],p[1]-H[1],p[2]-H[2]],l=Math.hypot(...d);return p.map((v,z)=>v+d[z]/l*.42);})};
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
SETS.table=inSlices(function*(K){
 const{THREE}=K;if(late())yield;const set=K.newSet('table');if(late())yield;const f=FX.of(set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const M=Object.assign({},MODELS.meta('table'));if(late())yield;const v=(...a)=>({value:a.length===1?a[0]:new THREE[`Vector${a.length}`](...a)});if(late())yield;const g3=a=>`vec3(${a.map(x=>(+x).toFixed(5)).join(', ')})`;if(late())yield;const n1=x=>(+x).toFixed(5);if(late())yield;
 const st=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const span=(x,a,b)=>st((x-a)/(b-a));if(late())yield;const unease=y=>(y<=0?0:y>=1?1:.5-Math.sin(Math.asin(1-2*y)/3));if(late())yield;
 const{PW,HW,HH,BAR,STILE,WALL,T:TOP}=M;if(late())yield;const UW=[Math.cos(M.TH),0,-Math.sin(M.TH)];if(late())yield;const NW=[Math.sin(M.TH),0,Math.cos(M.TH)];if(late())yield;const SUN=M.SUN;if(late())yield;const win=(a,b,c)=>[PW[0]+a*UW[0]+c*NW[0],PW[1]+b,PW[2]+a*UW[2]+c*NW[2]];if(late())yield;
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(late())yield;const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};if(late())yield;const FU=unit(cross([0,1,0],M.FN));if(late())yield;const FV=cross(M.FN,FU);if(late())yield;
 const{view:SV,at:SA}=J.sun;if(late())yield;const el0=SV[1]*Math.PI/180;if(late())yield;const seat=[SV[3],SV[4]+SV[2]*Math.sin(el0),SV[5]+SV[2]*Math.cos(el0)];if(late())yield;const SD=unit(SA.map((x,k)=>x-seat[k]));if(late())yield;
 M.smoke=M.smoke||M.steam;if(late())yield;const TOPL=M.top;if(late())yield;const AGE=(M.smoke[1]-1)*M.smoke[4];if(late())yield;const SMT=(M.smoke[0]-1)*M.smoke[3]+AGE;if(late())yield;const WISP=[null,[1.0,.93,.62],[.80,.86,1.0]];if(late())yield;
 const pic=(n,o)=>{const t=MODELS.tex('table',n,o);if(n==='view'||n[0]==='t')t.format=THREE.RGFormat;else if(n!=='paint'&&n!=='viewc')t.format=THREE.RedFormat;return v(t);};if(late())yield;
 const uns={uDawn:pic('dawn'),uSkyL:pic('sky'),uBounce:pic('bounce'),uCandle:pic('candle'),uStoL:pic('stove'),uSunL:pic('sun'),uCD:v(0,0,0),uCS:v(0,0,0),uCB:v(0,0,0),uCC:v(0,0,0),uCW:v(0,0,0),uCU:v(0,0,0),uWinC:v(0,0,0),uRevC:v(0,0,0),uFilC:v(0,0,0),uRoomC:v(0,0,0),uRise:v(0),uExp:v(1),uEmber:v(0),uMol:{value:[0,1,2].map(()=>new THREE.Vector4())}};if(late())yield;
 const LIT=`
uniform sampler2D uDawn, uSkyL, uBounce, uCandle, uStoL, uSunL; uniform vec3 uCD, uCS, uCB, uCC, uCW, uCU, uWinC, uRevC, uFilC, uRoomC; uniform float uRise, uExp, uEmber; uniform highp sampler2DArray uGrain;
const vec3 PW = ${g3(PW)}, UW = ${g3(UW)}, NW = ${g3(NW)}, SUN = ${g3(SUN)}, FP = ${g3(M.FP)}, FN = ${g3(M.FN)}, FU = ${g3(FU)}, FV = ${g3(FV)};
float sq(float x) { return x * x; }

float gSoft = 1.0, gWarm = 1.0, gPale = 0.0;

vec3 wLit(vec2 uv, vec3 td, vec3 tr, out float sun, float lod) {
vec3 L = vec3(0.0); sun = 0.0;
if (uRise < 0.999) L += uCD * td * sq(textureLod(uDawn, uv, lod).r);
if (uRise > 0.001) { L += uCS * td * sq(textureLod(uSkyL, uv, lod).r) + uCB * tr * sq(textureLod(uBounce, uv, max(lod - 1.0, 0.0)).r); sun = sq(textureLod(uSunL, uv, lod + gSoft).r); }
if (uCC.r > 0.0) L += uCC * gWarm * sq(textureLod(uCandle, uv, max(lod - 1.0, 0.0)).r);
L += mix(uCW, vec3(0.80, 0.70, 0.58) * uCW.r * 0.42, gPale) * gWarm * sq(textureLod(uStoL, uv, max(lod - 1.0, 0.0)).r);
return L;
}
float wBox(float x, float h, float s) { return smoothstep(-s, s, x + h) - smoothstep(-s, s, x - h); }

vec3 wEnv(vec3 p, vec3 r, float sp) {
vec3 e = uRoomC * (0.55 + 0.45 * r.y); float n = -dot(r, NW);
if (n > 0.02) { float t = dot(p - PW, NW) / n; vec3 h = p + r * t - PW; float u = dot(h, UW), w = h.y, s = 0.004 + t * sp, a = wBox(u, ${n1(HW)}, s) * wBox(w, ${n1(HH)}, s), b = min(wBox(u, ${n1(BAR)}, s) + wBox(w, ${n1(BAR)}, s), 1.0), c = wBox(u, ${n1(HW+.10)}, s + 0.04) * wBox(w, ${n1(HH+.08)}, s + 0.04); e += (uWinC * (a * (1.0 - b)) * (0.75 + 0.5 * w) + uRevC * max(c - a, 0.0)) * smoothstep(0.0, 0.06 + 2.2 * sp, n); }
{ vec3 q = vec3(2.35, -0.12, 1.45) - p; e += uCW * (0.9 * exp2((dot(q, r) / length(q) - 1.0) / (0.010 + 0.5 * sp * sp)) / (1.0 + 30.0 * sp * sp)); }
n = -dot(r, FN);
if (n > 0.02) { float t = dot(p - FP, FN) / n; if (t > 0.0) { vec3 h = p + r * t - FP; float s = 0.05 + t * sp; e += uFilC * (wBox(dot(h, FU), ${n1(M.FS[0]/2)}, s) * wBox(dot(h, FV), ${n1(M.FS[1]/2)}, s)); } }
return e;
}
const mat3 CLO = mat3(${[0,1,2].map(c=>[M.cloth[0][c],M.cloth[1][c],0].map(n1).join(', ')).join(', ')}), WOO = mat3(${[0,1,2].map(c=>[M.wood[0][c],M.wood[1][c],0].map(n1).join(', ')).join(', ')});
const mat3 WAL = mat3(${[0,1,2].map(c=>[M.wall[0][c],M.wall[1][c],0].map(n1).join(', ')).join(', ')}); const vec4 WAR = vec4(${M.wallR.map(n1).join(', ')});
bool wIn(vec2 u, vec4 r) { return u.x > r.x && u.y > r.y && u.x < r.z && u.y < r.w; }

vec4 wTable(vec3 p, vec3 r, float sp) {
float t = (${n1(TOP)} - p.y) / min(r.y, -1e-3); vec3 h = p + r * max(t, 0.0); float lod = clamp(log2(max(t * sp * 900.0, 1.0)), 0.0, 6.0), sun;
vec2 u = (CLO * vec3(h.x, h.z, 1.0)).xy; if (wIn(u, vec4(${M.clothR.map(n1).join(', ')}))) { vec3 L = wLit(u, vec3(1.0), vec3(1.3, 0.95, 0.7), sun, lod); return vec4((L + uCU * sun) * vec3(0.78, 0.73, 0.63), t); }
u = (WOO * vec3(h.x, h.z, 1.0)).xy; if (wIn(u, vec4(${M.woodR.map(n1).join(', ')}))) { vec3 L = wLit(u, vec3(1.0), vec3(1.3, 0.95, 0.7), sun, lod); return vec4((L + uCU * sun) * vec3(0.075, 0.036, 0.017), t); }
return vec4(uRoomC * 0.12, 40.0);
}
uniform vec4 uMol[3]; const vec3 MOC[3] = vec3[3](vec3(0.42, 0.45, 0.52), vec3(0.62, 0.50, 0.07), vec3(0.66, 0.27, 0.06));
float wShade(vec3 p) { float k = 1.0; vec3 l = normalize(FP - p); for (int i = 0; i < 3; i++) { float r = uMol[i].w; if (r > 0.0) { vec3 o = uMol[i].xyz - p; float a = max(dot(o, l), 0.0), s = r + 0.17 * a; k *= 1.0 - 0.62 * r * r / (s * s) * exp(-1.5 * (dot(o, o) - a * a) / (s * s)) * step(1e-4, a); } } return k; }
vec3 wMol(vec3 e, vec3 p, vec3 d, float sp) { for (int i = 0; i < 3; i++) { float r = uMol[i].w; if (r > 0.0) { vec3 o = uMol[i].xyz - p; float a = dot(o, d), s = r * 0.8 + sp * a; if (a > 0.0) e = mix(e, MOC[i] * (0.5 * (uFilC + uCW) + 0.3 * uRevC), 0.75 * r * r / (s * s) * smoothstep(1.25, 0.6, length(o - d * a) / s)); } } return e; }
float wDust(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }
`;if(late())yield;
 const geo=MODELS.geo('table','still');if(late())yield;const nv=geo.attributes.position.count;if(late())yield;const put=(n,a,w)=>geo.setAttribute(n,new THREE.BufferAttribute(a,w,true));if(late())yield;put('aUv2',MODELS.arr('table','uv2'),2);if(late())yield;put('aTd',MODELS.arr('table','td'),4);if(late())yield;put('aTr',MODELS.arr('table','tr'),4);if(late())yield;
 const still=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{geo,uv:true,uniforms:Object.assign({uPaint:pic('paint')},uns),head:`
#ifdef attribute
attribute vec2 aUv2; attribute vec4 aTd, aTr, aKind;
#endif
varying vec2 vUv2; varying vec3 vTd, vTr; flat varying vec4 vKi; flat varying float vGr;`,
 last:'vUv2 = aUv2; vTd = aTd.rgb * 2.0; vTr = aTr.rgb * 2.0; vKi = vec4(aKind.x, exp2(aKind.y / 16.0), aKind.z / 255.0, aKind.w); vGr = aTr.a; vOn *= aTd.a;',
 fhead:'uniform sampler2D uPaint;'+LIT,body:`{
vec3 Ng = normalize(vN), N = Ng; float ki = vKi.w, metal = vBake.x, coat = vBake.y, rough = vCol.a, sun;
if (ki > 16.5) {
float u = dot(vP - PW, UW), w = dot(vP - PW, NW), k = smoothstep(1.0, 0.42, length(vec2((u - 0.60) / 1.75, (w - 0.85) / 2.05))) * vOn;
if (uAR > 0.5) { vec2 q = abs(vP.xz - vec2(0.02, 0.0)) - vec2(1.0, 0.42); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), l = length(abs(vP.xz - vec2(0.02, 0.0)) - vec2(1.025, 0.425)); gl_FragColor = vec4(0.0, 0.0, 0.0, (0.42 * smoothstep(0.55, -0.35, d) + 0.40 * exp(-l * l * 260.0)) * k); return; }
float x = u / 0.43 + 0.5, i = floor(x), f = abs(fract(x) - 0.5) * 0.43, h = fract(sin(i * 127.1 + 3.0) * 43758.5453), e = 0.7 * fwidth(u) + 0.0006, z = w / 3.1 + h * 7.0, j = floor(z); h = fract(h * 13.7 + 0.618 * j); float g1 = min(0.215 - f, abs(fract(z) - 0.5) < 0.499 ? min(fract(z), 1.0 - fract(z)) * 3.1 : 0.0), seam = smoothstep(0.0045 + e, 0.0015, g1);
vec4 a = texture(uGrain, vec3(w * 0.42 + h * 5.0, u * 2.3 + h * 3.0, 1.0)), b = texture(uGrain, vec3(vec2(u, w) * 0.7 + h, 7.0)); float wear = smoothstep(0.3, 0.8, b.z); vec3 al = mix(vec3(0.088, 0.056, 0.034), vec3(0.150, 0.108, 0.072), 0.55 * h + 0.45 * wear) * (0.55 + 0.9 * a.z) * (1.0 - 0.88 * seam);
vec3 L = wLit(vUv, vTd, vTr, sun, 0.0), n = normalize(vec3((a.x - 0.5) * 0.10, 1.0, (a.y - 0.5) * 0.10)), R = reflect(-V, n); float fr = 0.03 + 0.55 * pow(1.0 - max(V.y, 0.0), 5.0); vec3 c = al * (L + uCU * sun) * 1.6 + wEnv(vP, R, 0.30) * fr * (1.0 - 0.8 * seam) * smoothstep(0.0, 0.10, dot(L, vec3(0.33)) / uExp);
vec3 o = fxFin(mix(vBk, c * uGain.w, k)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0; gl_FragColor = vec4(o, 1.0); return; }
vec3 pt = texture2D(uPaint, vUv2).rgb, al = vCol.rgb * pt * pt; vec4 g = texture(uGrain, vec3(vUv * vKi.y, vKi.x));
{ vec3 px = dFdx(vP), py = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv); float d = ux.x * uy.y - ux.y * uy.x; vec3 a = px * uy.y - py * ux.y, b = py * ux.x - px * uy.x; float s = d < 0.0 ? -1.0 : 1.0, la = length(a), lb = length(b); if (la > 1e-12 && lb > 1e-12) N = normalize(N - (a / la * (g.x - 0.5) + b / lb * (g.y - 0.5)) * (s * (ki > 14.5 ? 0.6 : 2.0) * vKi.z)); }
if (ki > 1.5 && ki < 2.5) { float s1 = texture(uGrain, vec3(vUv * vec2(7.0, 410.0), 2.0)).z, s2 = texture(uGrain, vec3(vUv.yx * vec2(9.0, 530.0) + 0.37, 2.0)).z; N = normalize(mix(Ng, N, 0.30 + 0.5 * abs(s1 + s2 - 1.0))); al *= 1.0 + 0.13 * (s1 + s2 - 1.0); gPale = 1.0; }
if (ki > 6.5 && ki < 7.5) { vec2 q = vUv * 170.0, i = floor(q), h = fract(sin(vec2(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)))) * 43758.5453); float r = 0.05 + 0.12 * h.x * h.y, w = 0.7 * length(fwidth(q)); al *= 1.0 - 0.55 * step(0.68, fract(h.x * 13.7 + h.y * 5.3)) * smoothstep(r + w + 0.02, r - w, length(fract(q) - 0.2 - 0.6 * h)) * smoothstep(0.9, 0.3, w); }
al *= 1.0 + vGr * 2.0 * (g.z - 0.5); rough = clamp(rough + 0.5 * vKi.z * (g.w - 0.5), 0.03, 1.0);
float ld = textureQueryLodFix(vUv); if (ki > 3.5 && ki < 4.5) gSoft = max(3.2 - ld, 1.0);
if (ki > 13.5 && ki < 14.5) al *= mix(0.42, 1.0, smoothstep(0.003, 0.016, dot(vP - PW, NW)));
if (ki > 14.5 && ki < 15.5) { float w = dot(vP - PW, UW); gWarm = w > 0.33 ? 1.0 - 0.96 * smoothstep(0.35, 1.42, w) : 1.0; }
vec3 L = wLit(vUv, vTd, vTr, sun, ld); float open = smoothstep(0.0, 0.05, dot(L, vec3(0.3, 0.55, 0.15)) / uExp); L *= wShade(vP);
vec3 toW = normalize(PW + NW * 0.05 - vP); L *= max(1.0 + 1.3 * dot(N - Ng, mix(toW, normalize(FP - vP), 0.35)), 0.2);
float ns = max(dot(N, -SUN), 0.0) / max(dot(Ng, -SUN), 0.12); vec3 S = uCU * sun, c;
if (ki > 9.5 && ki < 10.5) { float d = distance(vP, ${g3(M.wick)}); L += uCC * (0.55 * exp(-d * 13.0)) * vec3(1.0, 0.72, 0.42); }
if (ki > 3.5 && ki < 4.5) ns = mix(1.0, ns, 0.45); c = al * (1.0 - metal) * (L + S * min(ns, 1.6));
if (vBake.z > 0.0) c += al * al * vBake.z * (0.35 * uWinC * max(dot(-toW, N) * 0.5 + 0.5, 0.0) * open * 0.12);
if (ki < 14.5 || ki > 15.5) {
float nk = clamp(dot(N, V), 0.02, 1.0), sp = 0.012 + 0.75 * rough * rough; vec3 R = reflect(-V, N); vec4 q = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04); float fk = min(q.x * q.x, exp2(-9.28 * nk)) * q.x + q.y; vec2 ab = vec2(-1.04, 1.04) * fk + q.zw;
vec3 F0 = mix(vec3(0.04), al, metal), E = wEnv(vP + N * 0.002, R, sp);
if (metal > 0.5) E = mix(E, mix(vec3(dot(L, vec3(0.3, 0.55, 0.15))), L, 0.45) * 1.35 + S * 0.8, smoothstep(0.18, 0.55, rough) * 0.75);
if (metal > 0.5 || coat > 0.35) {
if (R.y < 0.0 && vP.y > ${n1(TOP+.004)}) { vec4 t = wTable(vP, R, sp); E = mix(E, t.rgb, smoothstep(0.0, 0.10 + sp, -R.y)); }
if (ki > 2.5 && ki < 3.5) { vec3 o = ${g3(M.lemon)} - vP; float al2 = dot(o, R), d = length(o - R * al2), k = al2 > 0.0 ? smoothstep(0.100 + al2 * sp, 0.085 - al2 * sp * 0.6, d) : 0.0; E = mix(E, vec3(0.62, 0.40, 0.05) * (uCD * 0.10 + uCS * 0.13 + uCC * 0.03) * (0.55 + 0.9 * max(-R.x, 0.0)), k); }
}
if (rough < 0.40) E = wMol(E, vP, R, sp);
float occ = mix(0.16, 1.0, open); c += E * (F0 * ab.x + ab.y) * occ;
if (coat > 0.0) { float e = 1.0 - nk, fr = 0.04 + 0.96 * e * e * e * e * e; vec3 Rg = reflect(-V, Ng); c = c * (1.0 - fr * coat) + wEnv(vP + Ng * 0.002, Rg, 0.02) * (fr * coat * occ); }
{ vec3 H = normalize(V - SUN); float a = max(rough * rough, 0.004), nh = max(dot(N, H), 0.0), d = nh * nh * (a * a - 1.0) + 1.0; c += S * (F0 * min(a * a / (d * d) * 0.25, 60.0) * 0.35); }
if (uCC.r > 0.0) { vec3 l = ${g3([M.wick[0]+.004,M.wick[1]+.03,M.wick[2]])} - vP; float d2 = dot(l, l); l /= sqrt(d2); vec3 H = normalize(V + l); float a = max(rough * rough, 0.006), nh = max(dot(N, H), 0.0), d = nh * nh * (a * a - 1.0) + 1.0; c += uCC * (F0 + 0.02) * (min(a * a / (d * d), 90.0) * 0.012 / (d2 + 0.02) * max(dot(N, l), 0.0) * open); }
}
if (ki > 10.5 && ki < 11.5) { float d = distance(vP, ${g3(M.wick)}); c += vec3(2.6, 0.55, 0.09) * uEmber * smoothstep(0.020, 0.002, d) * (0.7 + 0.6 * g.z); }
c *= uGain.w; vec3 o = fxFin(mix(vBk, c, vOn)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0;
gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(o, 1.0); return;
}`.replace('textureQueryLodFix(vUv)','max(0.0, 0.5 * log2(max(dot(dFdx(vUv), dFdx(vUv)), dot(dFdy(vUv), dFdy(vUv))) * 1048576.0))')})));if(late())yield;
 still.name='table';if(late())yield;still.frustumCulled=false;if(late())yield;set.group.add(still);if(late())yield;
 const[VX0,VX1,VY0,VY1]=M.view;if(late())yield;const OUT=`
uniform float uRise, uExp, uHaze, uUp; uniform sampler2D uView, uViewC, uTree, uTreeB; const vec3 SD = ${g3(SD)};

vec3 wSky(vec3 q, vec3 d, float lod, float blur) {
float iz = 1.0 / max(-d.z, 0.05); vec2 g = d.xy * iz, u = (g - vec2(${n1(VX0)}, ${n1(VY0)})) / vec2(${n1(VX1-VX0)}, ${n1(VY1-VY0)}), w0 = u; float over = 1.0 - exp(-3.5 * max(max(0.02 - u.x, u.x - 1.0), 0.0)), near = smoothstep(0.76, 0.90, u.y);

u.x = u.x < 0.02 ? 0.02 + 0.28 * over : u.x > 1.0 ? 1.0 - 0.28 * over : u.x; u = clamp(u, 0.002, 0.998); u.y = min(u.y, 0.90); lod += 6.0 * over; vec2 l = textureLod(uView, u, lod).rg;

if (near > 0.0) { float z = 1.0 / (w0.y - 0.52), x = (w0.x - 0.5) * z; vec2 k = abs(fract(vec2(x * 1.55, z * 0.62)) * 2.0 - 1.0), s = vec2(0.03 + 0.23 * k.x, 0.658 + 0.05 * k.y);
vec2 far = textureLod(uView, vec2(clamp(w0.x, 0.06, 0.94), 0.80), 6.0).rg, grass = textureLod(uView, s, max(lod - 1.0, 0.0)).rg / max(textureLod(uView, vec2(0.2, 0.68), 6.0).rg, vec2(0.02)); l = mix(l, far * mix(vec2(1.0), grass, 0.9), near); } float v = clamp(u.y, 0.008, 0.992) * 0.5, sky = smoothstep(0.46, 0.38, u.y) * uRise;

if (sky > 0.0) { float s4 = 0.0; for (int i = 0; i < 4; i++) s4 += textureLod(uView, clamp(u + (vec2(i & 1, i >> 1) - 0.5) * vec2(0.017, 0.022), 0.002, 0.998), max(lod, 4.0)).g; l.g = mix(l.g, 0.25 * s4, sky); }
l *= l;
vec3 c = mix(textureLod(uViewC, vec2(u.x, v), 0.0).rgb * (l.r * ${n1(3*M.viewT[0])}), textureLod(uViewC, vec2(u.x, v + 0.5), 0.0).rgb * (l.g * ${n1(3*M.viewT[1])}), uRise);
float e = distance(d, SD), w = 0.0105 + 0.0014 * exp2(lod); c += uUp * (vec3(11.0, 7.6, 4.2) * smoothstep(w * 1.12, w * 0.88, e) / (1.0 + 30.0 * w) + vec3(1.5, 0.80, 0.30) * exp(-e * 24.0) + vec3(0.42, 0.20, 0.06) * exp(-e * 6.0));
g = (q.xy + g * (q.z - ${n1(M.tree[3])}) - vec2(${n1(M.tree[0])}, ${n1(M.tree[1])})) * vec2(${n1(1/M.tree[2])}, ${n1(-1/M.tree[2])}); g += vec2(0.0006, 0.0022) * (1.0 - g.x) * vec2(sin(uT * 0.83 + 5.0 * g.y), sin(uT * 0.61 + 3.0 * g.x) + 0.4 * sin(uT * 1.37 + 9.0 * g.x));
if (min(g.x, g.y) > 0.0 && max(g.x, g.y) < 1.0) { vec2 m = mix(textureLod(uTree, g, lod).rg, textureLod(uTreeB, g, max(lod - 1.0, 0.0)).rg, blur); c = mix(c, mix(vec3(0.010, 0.014, 0.019) * (0.6 + m.g), vec3(1.55, 1.25, 0.42) * (m.g * m.g * 1.2) + vec3(0.012, 0.012, 0.014), uRise), m.r * 0.985); }
return c * uExp;
}`;if(late())yield;
 const uSky={uRise:uns.uRise,uExp:uns.uExp,uHaze:v(1),uUp:v(0),uView:pic('view'),uViewC:pic('viewc'),uTree:pic('tree'),uTreeB:pic('treeb')};if(late())yield;
 {const P=[];if(late())yield;const N=[];if(late())yield;const U=[];if(late())yield;const w=HW+.012;if(late())yield;const h=HH+.012;if(late())yield;for(const[a,b]of[[-w,-h],[w,-h],[w,h],[-w,h]]){if(late())yield;P.push(...win(a,b,-.004));N.push(...NW);U.push(a,b);}if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setAttribute('aUv',new THREE.Float32BufferAttribute(U,2));if(late())yield;g.setIndex([0,1,2,0,2,3]);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,uv:true,uniforms:uSky,fhead:OUT+'uniform highp sampler2DArray uGrain; float wDust(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }',body:`{

vec2 p = vUv, c = step(vec2(0.0), p), r = fract(sin(vec2(dot(c, vec2(12.7, 31.1)), dot(c, vec2(26.9, 18.3))) + 4.0) * 437.58) - 0.5, k = p * 31.0 + r * 40.0; vec4 w2 = texture(uGrain, vec3(p * vec2(1.3, 0.7) - r, 7.0));
vec2 w = vec2(sin(k.x * 0.62 + 1.3 * sin(k.y * 0.31 + r.x * 9.0)) + 0.55 * sin(k.x * 1.37 - k.y * 0.52), sin(k.y * 0.47 + 1.1 * sin(k.x * 0.36)) + 0.6 * sin(k.y * 1.21 + k.x * 0.44)) * 0.0019;
vec3 d = normalize(-V + vec3(r * 0.006 + w, 0.0)); vec2 fw = fwidth(V.xy / max(V.z, 0.05)); vec3 col = wSky(vP, d, clamp(log2(max(fw.x, fw.y) * 600.0), 0.0, 6.0), smoothstep(1.7, 0.7, length(vV)));
float n = clamp(dot(V, ${g3(NW)}), 0.0, 1.0), e = 1.0 - n; col *= 0.93 - 0.30 * e * e * e * e;

vec2 q = vec2(p.x < 0.0 ? p.x + ${n1(HW)} : p.x, p.y < 0.0 ? p.y + ${n1(HH)} : p.y) / vec2(${n1(HW)}, ${n1(HH)}); float m = exp(-q.y * 9.0) + 0.55 * exp(-min(q.x, 1.0 - q.x) * 13.0) * (1.0 - q.y); m = clamp(m * (0.65 + 0.7 * w2.z) * uHaze, 0.0, 1.0); col = mix(col, mix(vec3(0.075, 0.095, 0.135), vec3(0.62, 0.50, 0.38), uRise) * uExp, 0.62 * m);
col *= uGain.w; vec3 o = fxFin(mix(vBk, col, vOn)) + wDust(gl_FragCoord.xy) / 255.0 * uFin; gl_FragColor = vec4(o, 1.0); return; }`})));if(late())yield;e.name='sky';if(late())yield;set.group.add(e);}if(late())yield;
 const[gx,gy,gz,R0,R1,GH,GW,GB,WL]=M.glass;if(late())yield;const slope=(R1-R0)/GH;if(late())yield;const G0=[gx,gy+.0066,gz];if(late())yield;const lathe=(prof,seg)=>{const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(...p)),seg);g.deleteAttribute('uv');g.translate(...G0);return g;};if(late())yield;const at=y=>R0+slope*y;if(late())yield;
 const THRU=LIT+OUT.replace('uniform float uRise, uExp, uHaze, uUp;','uniform float uHaze, uUp;')+`

vec3 wOut(vec3 p, vec3 d, float s) {
float n = -dot(d, NW), tw = clamp(dot(p - PW - NW * ${n1(WALL)}, NW) / max(n, 0.08), 0.0, 3.5), su, r = tw * s; vec3 h = p + d * tw - PW; float u = dot(h, UW), w = h.y;
vec3 c = mix(uRoomC * 0.7 + uFilC * 0.05, vec3(0.50, 0.41, 0.29) * wLit(clamp((WAL * vec3(u, w, 1.0)).xy, WAR.xy + 0.01, WAR.zw - 0.01), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 3.0) + uRoomC * 0.3, smoothstep(-0.05, 0.20, n));
float in1 = wBox(u, ${n1(HW+.06)}, 0.03 + r) * wBox(w, ${n1(HH+.05)}, 0.03 + r) * smoothstep(0.04, 0.20, n);
if (in1 > 0.0) { vec3 q = h + d * (${n1(WALL)} / max(n, 0.08)); u = dot(q, UW); w = q.y; float a = wBox(u, ${n1(HW-.03)}, 0.008 + r) * wBox(w, ${n1(HH-.03)}, 0.008 + r) * (1.0 - min(wBox(u, ${n1(BAR)}, 0.004 + r) + wBox(w, ${n1(BAR)}, 0.004 + r), 1.0)); c = mix(c, mix(uRevC * 0.9, wSky(PW + q, d, clamp(log2(max(s, 1e-3) * 650.0), 2.0, 6.0), 0.5), a), in1); }
float tt = (${n1(TOP)} - p.y) / min(d.y, -0.004), e; vec3 b = p + d * min(tt, 4.0); e = 0.006 + min(tt, 4.0) * s; vec2 m = clamp((CLO * vec3(b.x, b.z, 1.0)).xy, vec2(${M.clothR.slice(0,2).map(x=>n1(x+.012)).join(', ')}), vec2(${M.clothR.slice(2).map(x=>n1(x-.012)).join(', ')})); vec3 L = wLit(m, vec3(1.0), vec3(1.3, 0.95, 0.7), su, clamp(log2(max(tt * s * 900.0, 1.0)), 2.0, 6.0));
vec3 f = mix(vec3(0.075, 0.036, 0.017), vec3(0.78, 0.73, 0.63), smoothstep(-0.488 - e, -0.488 + e, b.z) * smoothstep(0.32 + e, 0.32 - e, b.x));
return mix(c, (L + uCU * su) * f, smoothstep(-0.5 - e, -0.5 + e, b.z) * smoothstep(0.55 + e, 0.5 - e, b.z) * step(d.y, -0.004));
}`;if(late())yield;
 const water=(yield*(function*(){
 const pr=[[.0005,.0004],[R0-.003,.0004],[R0-.0008,.0016],[at(.004),.004]];if(late())yield;for(let i=1;i<=10;i++){if(late())yield;pr.push([at(.004+(WL-.004)*i/10),.004+(WL-.004)*i/10]);}if(late())yield;pr.push([at(WL)-GW,WL+.0012],[at(WL)-GW-.003,WL],[.0005,WL-.0004]);if(late())yield;const g=lathe(pr,56);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,uniforms:Object.assign({},uns,uSky),fhead:THRU,body:`{
vec3 N = normalize(vN), o0 = ${g3(G0)}, p = vP - o0, d = -V, c = vec3(0.0); float r1 = length(p.xz), R1 = ${n1(R0)} + ${n1(slope)} * p.y; bool top = p.y > ${n1(WL-.003)} && N.y > 0.5; float nv = clamp(dot(N, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.02 + 0.98 * e * e * e * e * e;

vec3 q = refract(d, top ? vec3(0.0, 1.0, 0.0) : N, 1.0 / 1.345), s = p, x = q, n = N; float left = 1.0, low = 0.0;
for (int i = 0; i < 5; i++) {
float A = q.x * q.x + q.z * q.z - ${n1(slope*slope)} * q.y * q.y, r0 = ${n1(R0-.0015)} + ${n1(slope)} * s.y, B = s.x * q.x + s.z * q.z - ${n1(slope)} * q.y * r0, D = max(B * B - A * (s.x * s.x + s.z * s.z - r0 * r0), 0.0), t = (-B + sqrt(D)) / A; vec3 h = s + q * t; n = normalize(vec3(h.x, -${n1(slope)} * length(h.xz), h.z));
if (h.y > ${n1(WL)}) { t = (${n1(WL)} - s.y) / q.y; h = s + q * t; n = vec3(0.0, 1.0, 0.0); } else if (h.y < 0.0) { t = -s.y / q.y; h = s + q * t; n = vec3(0.0, -1.0, 0.0); }
x = refract(q, -n, 1.345); s = h; if (dot(x, x) > 0.5) break;
low = max(low, step(n.y, -0.9)); x = q; q = reflect(q, -n); left *= 0.94; s -= n * 2e-4;
}


float so = max(clamp(0.7 * length(fwidth(x)), 0.006, 0.30), 0.22 * max(low, smoothstep(${n1(GB+.004)}, ${n1(GB-.002)}, p.y))); vec3 out1 = s + o0 + n * 1e-3;
if (n.y < -0.9) { float su; vec3 L = wLit(clamp((CLO * vec3(out1.x, out1.z, 1.0)).xy, vec2(0.0), vec2(1.0)), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 3.0); c = (L + uCU * su) * vec3(0.78, 0.73, 0.63) * 0.9 + uRevC * 0.03; } else c = wOut(out1, x, so); if (low > 0.5) { float su; vec3 L = wLit(clamp((CLO * vec3(vP.x, vP.z, 1.0)).xy, vec2(0.0), vec2(1.0)), vec3(1.0), vec3(1.3, 0.95, 0.7), su, 4.0); c = mix(vec3(dot(c, vec3(0.3333))), c, 0.35); c = mix(c, (L + uCU * su) * vec3(0.70, 0.67, 0.59), 0.55); }
c *= mix(vec3(0.90, 0.94, 0.92), vec3(1.0), left);
if (!top) {

float side = 0.5 + 0.5 * dot(N, normalize(PW - vP)), w = 0.7 * fwidth(nv) + 0.002; c *= 1.0 - 0.52 * smoothstep(0.46, 0.16, nv); c += (uRevC * (0.18 + 0.75 * side) + uFilC * 0.05) * smoothstep(0.23 + w, 0.15, nv) * smoothstep(0.045 - w, 0.10 + w, nv);

float fw = fwidth(p.y) + 0.0006, foot = smoothstep(${n1(GB)} + fw, ${n1(GB)} - fw, p.y); vec3 gl = wEnv(vP, normalize(refract(d, N, 0.66) * vec3(-1.0, 0.3, -1.0) + vec3(0.0, 0.5 + 22.0 * (p.y - ${n1(GB*.5)}), 0.0)), 0.42); gl = mix(gl, vec3(dot(gl, vec3(0.3333))), 0.65); c = mix(c, vec3(dot(c, vec3(0.3333))), 0.6 * foot); c = mix(c, mix(c, uRevC * 0.16 + c * 0.8, 0.5) + gl * 0.30, foot);
float l = abs(p.y - ${n1(GB)} - 0.0016 * (1.0 - nv)); c += (c * 0.7 + uRevC * 0.10) * smoothstep(0.0016 + fw, 0.0002, l); c *= 1.0 - 0.35 * smoothstep(0.004, 0.0, p.y);

l = ${n1(WL)} - p.y; c *= 1.0 - 0.38 * smoothstep(0.0062 + fw, 0.0030, l); c += (c * 0.9 + uRevC * 0.26) * smoothstep(0.0020 + fw, 0.0004, abs(l - 0.0010));
} else { float rim = smoothstep(${n1(-GW-.0075)}, ${n1(-GW-.0005)}, r1 - R1); N = normalize(vec3(p.x, 0.0, p.z) / max(r1, 1e-4) * (-rim * rim * 1.1) + vec3(0.0, 1.0, 0.0)); nv = clamp(dot(N, V), 0.0, 1.0); fr = 0.02 + 0.98 * pow(1.0 - nv, 5.0); fr = min(fr, 0.30); c *= 1.0 - 0.18 * rim; c += uRevC * 0.30 * rim * rim; }
c = mix(c, wEnv(vP, reflect(-V, N), 0.012 + 0.7 * length(fwidth(N))), max(fr, top ? 0.0 : 0.075));
{ float h = max(dot(N, normalize(V - SUN)), 0.0); c += uCU * 3.0 * pow(h, 700.0) * uRise; }
c *= uGain.w; vec3 o = fxFin(mix(vBk, c, vOn)); if (uFin > 0.5) o += wDust(gl_FragCoord.xy) / 255.0; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(o, 1.0); return; }`})));if(late())yield;e.name='water';if(late())yield;set.group.add(e);if(late())yield;return e;
 })());if(late())yield;
 const rim=(yield*(function*(){
 const pr=[[at(WL)-.0002,WL-.001]];if(late())yield;for(let i=1;i<7;i++){if(late())yield;pr.push([at(WL+(GH-.003-WL)*i/7),WL+(GH-.003-WL)*i/7]);}if(late())yield;pr.push([at(GH)-.0004,GH-.0012],[at(GH)-GW/2,GH],[at(GH)-GW+.0004,GH-.0012]);if(late())yield;for(let i=6;i>=0;i--){if(late())yield;pr.push([at(WL+(GH-.003-WL)*i/7)-GW,WL+(GH-.003-WL)*i/7]);}if(late())yield;const g=lathe(pr,56);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.glass(set,{geo:g,side:THREE.DoubleSide,uniforms:uns,fhead:LIT,body:`{
vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float nv = clamp(dot(N, V), 0.0, 1.0), e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e, y = (vP.y - ${n1(G0[1])}) / ${n1(GH)}, lip = smoothstep(0.975, 0.995, y);
vec3 c = wEnv(vP, reflect(-V, N), 0.012 + 0.10 * lip) * (fr * (gl_FrontFacing ? 1.0 : 0.6) + 0.10 * lip) + uCU * uRise * 2.0 * pow(max(dot(N, normalize(V - SUN)), 0.0), 700.0); float a = 0.02 + 0.55 * smoothstep(0.30, 0.04, nv); c = mix(c, uRevC * 0.40 + uRoomC, 0.8 * lip); a = mix(a, 0.62, lip);
c += (uRevC * 0.10 + uRoomC * 0.3) * smoothstep(0.30, 0.04, nv); c *= uGain.w; gl_FragColor = vec4(fxFin(c), clamp(a, 0.0, 1.0)) * vOn; return; }`})));if(late())yield;e.name='rim';if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=56;if(late())yield;set.group.add(e);if(late())yield;return e;
 })());if(late())yield;
 const SM=M.smoke;if(late())yield;const SE=M.steam||M.smoke;if(late())yield;const half=THREE.DataUtils.toHalfFloat;if(late())yield;const UP=[2,1];if(late())yield;const RW=[2*SM[0]-1,SE[0]];if(late())yield;const rows=RW[0]+RW[1];if(late())yield;const NA=Math.max(SM[1],SE[1]);if(late())yield;const NU=Math.max(SM[2],SE[2]);if(late())yield;const puffs=[0,1].map(()=>new Uint16Array(NU*NA*rows*4));if(late())yield;
 yield*inTurn([[SM,MODELS.meta('table').smoke?'smoke':'steam',0],[SE,M.steam?'steam':'smoke',RW[0]]],function*([[R0_,A,U],key,base],kind){
 const q=MODELS.arr('table',key),up=UP[kind],R=RW[kind],P=new Float32Array(3*NU*R*A),id=(r,a,u)=>3*((r*A+a)*NU+((u%NU)+NU)%NU),row=new Float32Array(U);
 for(let c=0;c<3;c++){if(late8())yield;for(let a=0;a<A;a++){if(late8())yield;for(let r=0;r<R0_;r++){if(late8())yield;for(let u=0;u<U;u++){if(late8())yield;P[id(r*up,a,u)+c]=q[((c*A+a)*R0_+r)*U+u]/4096+(a>1?2*P[id(r*up,a-1,u)+c]-P[id(r*up,a-2,u)+c]:a?P[id(r*up,a-1,u)+c]:0);}}}}
 if(U<NU)for(let r=0;r<R;r+=up){if(late8())yield;for(let a=0;a<A;a++){if(late8())yield;for(let c=0;c<3;c++){if(late8())yield;for(let u=0;u<U;u++){if(late8())yield;row[u]=P[id(r,a,u)+c];}for(let u=0;u<NU;u++){if(late8())yield;const x=u*U/NU,i=Math.floor(x),f=x-i,g=k=>row[(i+k+U)%U],A0=g(-1),B0=g(0),C0=g(1),D0=g(2);P[id(r,a,u)+c]=.5*(2*B0+(C0-A0)*f+(2*A0-5*B0+4*C0-D0)*f*f+(3*B0-3*C0+D0-A0)*f*f*f);}}}}
 if(up>1)for(let r=1;r<R;r+=2){if(late8())yield;const a0=Math.max(0,r-3),b0=r-1,c0=r+1,d0=Math.min(R-1,r+3);for(let a=0;a<A;a++){if(late8())yield;for(let u=0;u<3*NU;u++){if(late8())yield;const i=3*a*NU+u,n=3*A*NU;P[r*n+i]=.5625*(P[b0*n+i]+P[c0*n+i])-.0625*(P[a0*n+i]+P[d0*n+i]);}}}
 const w=[0,0,0],d=[0,0,0],at4=(r,a,u)=>4*((a*rows+base+r)*NU+u);
 for(let r=0;r<R;r++){if(late8())yield;for(let a=0;a<A;a++){if(late8())yield;for(let u=0;u<NU;u++){if(late8())yield;const i=id(r,a,u),r0=id(Math.max(0,r-1),a,u),r1=id(Math.min(R-1,r+1),a,u),u0=id(r,a,u-1),u1=id(r,a,u+1),sr=(Math.min(R-1,r+1)-Math.max(0,r-1))/up;for(let c=0;c<3;c++){if(late8())yield;w[c]=(P[r1+c]-P[r0+c])/sr;d[c]=(P[u1+c]-P[u0+c])*NU/40;}const n=cross(d,w),l=Math.hypot(...n)||1e-9,o=at4(r,a,u);for(let c=0;c<3;c++){if(late8())yield;puffs[0][o+c]=half(P[i+c]);puffs[1][o+c]=half(n[c]/l);}puffs[1][o+3]=half(Math.min(6e4,1e-5/l));}}}
 for(let r=0;r<R;r++){if(late8())yield;for(let a=A;a<NA;a++){if(late8())yield;for(let u=0;u<4*NU;u++){if(late8())yield;for(const t of puffs){if(late8())yield;t[at4(r,a,0)+u]=t[at4(r,A-1,0)+u];}}}}
 });
 const puffT=puffs.map(d=>{const t=new THREE.DataArrayTexture(d,NU,rows,NA);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return v(t);});if(late())yield;
 const PN=5;if(late())yield;const uPa={value:Array.from({length:PN},()=>new THREE.Vector4(0,0,0,1))};if(late())yield;const uPb={value:Array.from({length:PN},()=>new THREE.Vector4())};if(late())yield;const uPc={value:Array.from({length:PN},()=>new THREE.Vector3(1,1,1))};if(late())yield;
 const smoke=(yield*(function*(){
 const P=[];if(late())yield;const I=[];if(late())yield;const grid=[[2*NU,120,0],[NU,64,1],[NU,64,2],[NU,40,3],[NU,40,4]];if(late())yield;for(const[nu,ns,k]of grid){if(late())yield;const o=P.length/3;for(let j=0;j<=ns;j++){if(late8())yield;for(let i=0;i<=nu;i++){if(late8())yield;P.push(i/nu,j/ns,k);}}for(let j=0;j<ns;j++){if(late8())yield;for(let i=0;i<nu;i++){if(late8())yield;const a=o+j*(nu+1)+i;I.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1);}}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(P.length),3));if(late())yield;g.setIndex(I);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.glass(set,{geo:g,side:THREE.DoubleSide,uniforms:Object.assign({uPuff:puffT[0],uPuffN:puffT[1],uPa,uPb,uPc},uns),head:`varying vec4 vPu; flat varying vec3 vPc;
#ifdef attribute
uniform highp sampler2DArray uPuff, uPuffN; uniform vec4 uPa[${PN}], uPb[${PN}]; uniform vec3 uPc[${PN}];
vec4 pTex(highp sampler2DArray q, int u, int a, int r, int na, int nr, int base) { return texelFetch(q, ivec3((u + ${NU}) % ${NU}, base + clamp(r, 0, nr - 1), clamp(a, 0, na - 1)), 0); }
vec3 pAt(int u, float a, float r, int na, int nr, int base) { int i = int(floor(a)), j = int(floor(r)); float f = a - float(i), h = r - float(j); vec4 w = vec4(((2.0 - f) * f - 1.0) * f, (3.0 * f - 5.0) * f * f + 2.0, ((4.0 - 3.0 * f) * f + 1.0) * f, (f - 1.0) * f * f) * 0.5; vec3 s = vec3(0.0); for (int k = 0; k < 4; k++) s += w[k] * mix(pTex(uPuff, u, i + k - 1, j, na, nr, base).xyz, pTex(uPuff, u, i + k - 1, j + 1, na, nr, base).xyz, h); return s; }
vec4 pNo(int u, float a, float r, int na, int nr, int base) { int i = int(floor(a)), j = int(floor(r)); float f = a - float(i), h = r - float(j); return mix(mix(pTex(uPuffN, u, i, j, na, nr, base), pTex(uPuffN, u, i + 1, j, na, nr, base), f), mix(pTex(uPuffN, u, i, j + 1, na, nr, base), pTex(uPuffN, u, i + 1, j + 1, na, nr, base), f), h); }
#endif`,move:`{
int k = int(position.z + 0.5); vec4 A = uPa[k], B = uPb[k]; bool st = k == 1 || k == 2; int na = st ? ${SE[1]} : ${SM[1]}, nr = st ? ${RW[1]} : ${RW[0]}, base = st ? ${RW[0]} : 0; float every = st ? ${n1(SE[3])} : ${n1(SM[3]/2)}, out1 = st ? ${n1(SE[4])} : ${n1(SM[4])}, all = float(na - 1) * out1, last = float(nr - 1) * every;
float age = position.y * min(B.z, all) * (st ? 0.80 : 1.0), s = B.x - age, a = age / out1, r = s / every, u = position.x * ${NU}.0; int ui = int(floor(u + 0.01)); bool mid = fract(u + 0.01) > 0.25;
if (B.y <= 0.0) on = 0.0; vPu = vec4(0.0); vPc = uPc[k]; r = clamp(r, 0.0, float(nr - 1));
if (on > 0.5) { p = pAt(ui, a, r, na, nr, base); vec4 q = pNo(ui, a, r, na, nr, base); if (mid) { p = 0.5625 * (p + pAt(ui + 1, a, r, na, nr, base)) - 0.0625 * (pAt(ui - 1, a, r, na, nr, base) + pAt(ui + 2, a, r, na, nr, base)); q = 0.5 * (q + pNo(ui + 1, a, r, na, nr, base)); }
n = normalize(q.xyz + 1e-5); float cs = cos(B.w), sn = sin(B.w); p.xz = mat2(cs, sn, -sn, cs) * p.xz; n.xz = mat2(cs, sn, -sn, cs) * n.xz; p = A.xyz + p * A.w;
float x = position.y, ends = smoothstep(0.0, 0.03, s) * smoothstep(0.0, 0.25, last - s); vPu = vec4(q.w, B.y * (1.0 - x) * (1.0 - x * x) * ends * (st ? smoothstep(0.05, 0.40, x) * smoothstep(0.030, 0.175, p.y - A.y) : smoothstep(0.0, 0.016, p.y - A.y + 0.001)), age, float(k)); vPc = uPc[k]; } }`,
 fhead:LIT,body:`{
vec3 N = vN / max(length(vN), 1e-4); bool st = vPu.w > 0.5 && vPu.w < 2.5; float nv = abs(dot(N, V)), tau = clamp(vPu.x, 0.0, 1e4) * clamp(vPu.y, 0.0, 4.0) / (nv + (st ? 0.75 : 0.06)); float a = clamp(1.0 - exp(-min(tau, 20.0)), 0.0, 1.0); vec3 toW = normalize(PW - vP); float fw = max(dot(-V, toW), 0.0), h = dot(-V, -SUN) * 0.5 + 0.5;
if (st) { float k = texture(uGrain, vec3(vP.xy * vec2(1.9, 1.1) + vec2(0.13 * vP.z + 0.31 * vPu.w, -0.055 * uT), 7.0)).z; a *= 1.45 * smoothstep(0.28, 0.78, k); }

vec3 c = vPc * (uCD * (0.13 + 0.26 * fw * fw * fw) + uCS * 0.16 + uCU * 0.05 * h * h * h * h + uCC * 0.10 * exp(-3.0 * distance(vP, ${g3(M.wick)}))); if (vPu.w < 0.5) c += vec3(1.6, 0.42, 0.10) * uEmber * exp(-vPu.z * 34.0);
c *= uGain.w; gl_FragColor = vec4(fxFin(c) * a, a * (st ? 0.10 : 0.75)) * vOn; return; }`})));if(late())yield;e.name='smoke';if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=57;if(late())yield;set.group.add(e);if(late())yield;return e;
 })());if(late())yield;
 const FLM=[M.wick[0]+.003,M.wick[1]+.030,M.wick[2]];if(late())yield;const lamp=FX.glow(set,4,{light:1,order:61,head:'varying float vFl;',move:`vFl = gl_InstanceID == 0 ? 1.0 : 0.0; if (gl_InstanceID == 3) { vec3 e = (uSI * vec4(cameraPosition, 1.0)).xyz, D = ${g3(SD)}, q = ${g3(PW)} + ${g3(NW)} * 0.45 - e; float t = dot(q, ${g3(NW)}) / dot(D, ${g3(NW)}); P = e + D * t; vec3 h = e + D * (t + 0.45 / dot(D, ${g3(NW)}) * -1.0) - ${g3(PW)}; float u = dot(h, ${g3(UW)}); light *= smoothstep(${n1(HW+.02)}, ${n1(HW-.05)}, abs(u)) * smoothstep(${n1(HH+.02)}, ${n1(HH-.05)}, abs(h.y)) * smoothstep(0.2, 0.5, t) * (0.35 + 0.65 * smoothstep(0.0, 0.03, abs(u))); r *= t; }`,uniforms:{uFlm:v(0,0)},fhead:'uniform vec2 uFlm;',body:`if (vFl > 0.5) {
vec2 p = vQ; p.x -= uFlm.x * (p.y + 0.75) * (p.y + 0.75) * 0.35; float y = (p.y + 0.80) / 1.62; if (y < 0.0 || y > 1.0) discard; float w = 0.40 * sqrt(y) * pow(1.0 - y, 0.72) * 1.9 * uFlm.y, x = abs(p.x) / max(w, 1e-3), b = smoothstep(1.0, 0.55, x);
vec3 body = mix(vec3(1.5, 0.62, 0.14), vec3(2.6, 1.75, 0.80), smoothstep(1.0, 0.35, x)) * smoothstep(0.10, 0.42, y), blue = vec3(0.05, 0.12, 0.42) * smoothstep(0.34, 0.0, y) * smoothstep(0.2, 0.9, x); float dark = smoothstep(0.55, 0.0, length(vec2(p.x * 3.6, (y - 0.17) * 4.4))); c = (body * (1.0 - 0.75 * dark) + blue) * b * dot(vC, vec3(0.3333)); }`});if(late())yield;lamp.name='flame';if(late())yield;set.group.add(lamp);if(late())yield;
 const dotAt=(e,i,x,y,z,r,col,l)=>{const p=e.at.iPos,c=e.at.iCol;p[4*i]=x;p[4*i+1]=y;p[4*i+2]=z;p[4*i+3]=r;for(let k=0;k<3;k++)c[4*i+k]=col[k];c[4*i+3]=Math.max(0,Math.min(255,Math.round(255*l)));};if(late())yield;const by=h=>FX.lin(h).map(x=>Math.round(255*Math.sqrt(x)));if(late())yield;const WARM=by('#ffb866');if(late())yield;const WHITE=[255,255,255];if(late())yield;const RED=by('#ff6a22');if(late())yield;
 const NM=240;if(late())yield;const motes=FX.glow(set,NM,{light:1,fall:10,order:58,uniforms:{uRise:uns.uRise},head:'#ifdef attribute\nuniform float uRise;\n#endif',move:`{ vec4 q = iPos; float t = uT; vec3 h = fract(vec3(q.x + 0.004 * t * (0.4 + q.w), q.y - 0.006 * t * (0.3 + q.x), q.z + 0.010 * t)); vec2 w = (h.xy * 2.0 - 1.0) * vec2(${n1(HW-.01)}, ${n1(HH-.01)}); float bar = step(${n1(BAR)}, abs(w.x)) * step(${n1(BAR)}, abs(w.y));
P = ${g3(PW)} + ${g3(UW)} * w.x + vec3(0.0, w.y, 0.0) + ${g3(SUN)} * (0.18 + 1.35 * h.z); P += 0.02 * vec3(sin(t * 0.31 + q.w * 40.0), sin(t * 0.23 + q.w * 70.0), sin(t * 0.27 + q.x * 60.0)); r = 0.0010 + 0.0013 * q.w * q.w; if (distance(P, fxSeat()) < 0.38) { P = vec3(0.0, 0.0, -3.0); r = 0.0; } light *= bar * uRise * smoothstep(0.0, 0.08, h.z) * smoothstep(1.0, 0.8, h.z) * smoothstep(0.0, 0.06, h.y) * smoothstep(1.0, 0.94, h.y) * smoothstep(0.36, 0.60, distance(P, fxSeat())) * step(${n1(TOP+.01)}, P.y) * (0.25 + 0.75 * pow(0.5 + 0.5 * sin(t * (0.5 + 1.3 * q.w) + 50.0 * q.x), 4.0)); }`});if(late())yield;
 {const r=K.rng(11);if(late())yield;const c=by('#ffcf98');if(late())yield;for(let i=0;i<NM;i++){if(late())yield;dotAt(motes,i,r(),r(),r(),r(),c,.6+.4*r());}if(late())yield;motes.sent();if(late())yield;motes.name='dust';if(late())yield;set.group.add(motes);}if(late())yield;
 const W=ORB({spokes:30,turns:22,r0:.11,size:.86,hub:[0,.08,0],sag:.13,bowl:.10,wild:1,seed:3});if(late())yield;const lines=W.curves({w:.00042,col:'#dfe8f2',light:.8,reach:1e-4});if(late())yield;const FRM=[0,1].map(k=>{const q=lines.filter((c,i)=>i>=W.S&&i<W.S+35&&(i-W.S)%5===0).flatMap(c=>c.pts.map(p=>p[k])),a=Math.min(...q),b=Math.max(...q);return{m:(a+b)/2,h:(b-a)/2};});if(late())yield;const PANE=[[BAR+.012,HW-STILE-.012],[BAR+.012,HH-STILE-.012]];if(late())yield;const WS=PANE.map(([a,b],k)=>(b-a)/2/FRM[k].h);if(late())yield;const WC=PANE.map(([a,b],k)=>(a+b)/2-FRM[k].m*WS[k]);if(late())yield;const
 put3=p=>win(WC[0]+p[0]*WS[0],WC[1]+p[1]*WS[1],.017+.10*p[2]);if(late())yield;const web0=put3([0,.08,0]);if(late())yield;
 const moors=[];if(late())yield;
 for(let i=0;i<7;i++){if(late())yield;
 const p=lines[W.S+5*i].pts[0],d=[p[0],p[1]-.08],a=[WC[0]+p[0]*WS[0],WC[1]+p[1]*WS[1]],e=[d[0]*WS[0],d[1]*WS[1]],x1=e[0]>0?HW-STILE+.0012:BAR-.0012,y1=e[1]>0?HH-STILE+.0012:BAR-.0012,t=Math.min(Math.abs(e[0])>1e-6?(x1-a[0])/e[0]:9,Math.abs(e[1])>1e-6?(y1-a[1])/e[1]:9),b=win(a[0]+e[0]*t,a[1]+e[1]*t,.006),s=put3(p);moors.push([s,b]);
 }if(late())yield;
 const strands=lines.filter((c,i)=>i<W.S||i>=W.S+35||(i-W.S)%5===0).map(c=>Object.assign({},c,{pts:c.pts.map(put3)}));if(late())yield;yield*inTurn(moors,function*([a,b],i){strands.push({pts:[0,.25,.5,.75,1].map(q=>[0,1,2].map(k=>mix(a[k],b[k],q)-(k===1? .004*4*q*(1-q):0))),w:.0006,col:'#dfe8f2',light:.9,free:0,seed:i/7},{pts:[.965,1].map(q=>a.map((x,k)=>mix(x,b[k],q))),w:.0021,col:'#dfe8f2',light:.8,free:0,seed:i/7})});
 const uWeb=v(0,0,0,0);if(late())yield;const uWebL=v(0,0,0);if(late())yield;const SHAKE=`uniform vec4 uWeb; uniform vec3 uWebL;

vec3 wGive(vec3 P) { vec3 q = P - ${g3(web0)}; float u = dot(q, ${g3(UW)}) / ${n1(WS[0])}, w = q.y / ${n1(WS[1])}, r = min(length(vec2(u, w)), 1.25), m = max(1.0 - r * r / 1.44, 0.0), a = uWeb.y * m * (sin(uWeb.z * 31.0 - r * 5.0) * exp(-uWeb.z * 1.25) + 0.45 * sin(uWeb.z * 47.0 + 3.0 * u - r * 7.0) * exp(-uWeb.z * 2.2)); float idle = 0.0012 * m * sin(uT * 1.7 + 2.0 * w); return ${g3(NW)} * (0.020 * a + idle) + vec3(0.0, -0.010 * uWeb.x * m + 0.006 * a, 0.0); }`;if(late())yield;
 const web=(yield*FX.threads.bits(set,strands,{light:1,minPx:.55,order:60,uniforms:{uWeb,uWebL},head:'#ifdef attribute\n'+SHAKE+'\n#endif',move:`{ A += wGive(A); B += wGive(B); vec3 M0 = 0.5 * (A + B), E0 = normalize(fxEye() - M0), T0 = normalize(B - A), H0 = normalize(E0 + ${g3(SUN.map(x=>-x))}); float g = abs(dot(T0, H0)), s = exp2(-g * g * 900.0); light *= (uWebL.x + uWebL.y * s * (0.4 + 0.6 * fract(iAux.z * 7.0))) * mix(smoothstep(1.45, 0.60, length(fxEye() - M0)), 1.0, uWeb.x); col *= mix(vec3(1.0), 0.7 + 0.6 * cos(6.2832 * (fract(iAux.z * 3.0) + vec3(0.0, 0.33, 0.67))), 0.30 * s); }`}));if(late())yield;web.name='web';if(late())yield;set.group.add(web);if(late())yield;
 const drops=[];if(late())yield;const rd=K.rng(5);if(late())yield;const bell=()=>Math.sqrt(-2*Math.log(1-rd()))*Math.cos(6.2832*rd());if(late())yield;const drop=(p,r,b)=>drops.push([p,r,b]);if(late())yield;
 for(let t=0;t<W.T;t++){if(late())yield;for(let k=0;k<W.S;k++){if(late8())yield;
 const a=put3(W.at(t,k/W.S+1e-6)),b=put3(W.at(t,(k+1)/W.S-1e-6)),len=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),start=.06+.56*(1-(t+k/W.S)/W.T)+.12*rd(),fat=Math.exp(.22*bell());
 let x=.0016*rd();while(x<len){if(late8())yield;
 const q=x/len,run=rd()<.055,r=Math.min(.0030,.00092*fat*Math.exp(.40*bell())*(.78+.42*Math.sin(Math.PI*Math.min(1,q)))*(run?1.75:1)),hang=Math.max(0,r-.0010)*.35,gap=r*(1.75+2.1*rd()*rd()+(run?1.2:0)),y=x+r;if(y+.3*r>len)break;
 const p=put3(W.at(t,(k+y/len)/W.S));p[1]-=hang;drop(p,r,start+.08*rd());x=y+gap;if(gap>2.0*r&&rd()<.45)drop(put3(W.at(t,(k+Math.min(.999,(x-.45*gap+.3*r)/len))/W.S)),r*(.20+.16*rd()),start+.10+.1*rd());
 }
 if(rd()<.42){const r=.0012+.0012*rd()*rd();drop([a[0],a[1]-.3*r,a[2]],r,start);}
 }}if(late())yield;
 for(const[i,c]of strands.entries()){if(late())yield;if(i>=W.S&&c.free>0)continue;const own=i<W.S? .0080:.0046;for(let j=0;j+1<c.pts.length;j++){if(late8())yield;const a=c.pts[j],b=c.pts[j+1],len=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),n=Math.round(len/own+rd()-.5);for(let q=0;q<n;q++){if(late8())yield;const x=(q+.1+.8*rd())/n;drop([0,1,2].map(k=>mix(a[k],b[k],x)),(i<W.S? .00062:.00105)*Math.exp(.38*bell()),.1+.6*rd());}}}if(late())yield;
 const NF=16;if(late())yield;const ND=drops.length+NF;if(late())yield;for(let i=0;i<NF;i++){if(late())yield;const q=drops[Math.floor(rd()*drops.length*.75)];drop(q[0],.0021+.0007*rd(),2+rd());}if(late())yield;
 const dew=FX.beads(set,ND,{minPx:.55,uniforms:Object.assign({uWeb,uWebL},uns,uSky),head:'varying vec4 vDr;\n#ifdef attribute\n'+SHAKE+'\n#endif',move:`{ float b = iCol.a * 4.0, g = uWeb.x; bool falls = b > 1.5; if (falls) { float t0 = 0.12 + 0.9 * (b - 2.0), t = max(uWeb.z - t0, 0.0); r *= smoothstep(0.25, 0.8, g); P += wGive(P) * exp(-t * 20.0); P.y -= 1.9 * t * t; if (P.y < ${n1(PW[1]-HH+.01)}) on = 0.0; } else { r *= pow(clamp((g - b * 0.8) / 0.22, 0.0, 1.0), 0.40); P += wGive(P); } if (g <= 0.0) on = 0.0; lit = 0.0; vDr = vec4(iAux.yz, r, min(r / fxWide(fxClip(P)), 40.0)); }`,
 fhead:LIT+OUT.replace('uniform float uRise, uExp, uHaze, uUp;','uniform float uHaze, uUp;'),body:`{

float rr = min(sqrt(q), 1.0), b = rr / 1.333, ct = sqrt(1.0 - b * b), c1 = z * ct + rr * b, s1 = rr * ct - z * b, px = max(vPxr, 1.0); vec3 side = normalize(N - V * dot(N, V) + V * 1e-4), o = normalize(-V * (c1 * c1 - s1 * s1) - side * (2.0 * s1 * c1)); float f = 0.02 + 0.98 * pow(1.0 - z, 5.0), m = -dot(o, NW); vec3 h = vP - PW; h += o * (max(dot(h, NW), 0.004) / max(m, 0.03));
float wx = dot(h, UW), wy = h.y, in1 = m > 0.03 ? wBox(wx, ${n1(HW)}, 0.012) * wBox(wy, ${n1(HH)}, 0.012) * (1.0 - min(wBox(wx, ${n1(BAR)}, 0.006) + wBox(wy, ${n1(BAR)}, 0.006), 1.0)) : 0.0;
vec3 sky = wSky(vP, o, clamp(log2(620.0 / px), 0.0, 6.0), 1.0); sky *= mix(1.15, 0.80, uRise); vec3 c = mix(uRoomC * 0.5 + uRevC * 0.05, sky, in1) * (1.0 - f) * (1.0 - 0.55 * smoothstep(0.72, 1.0, rr)) + wEnv(vP, reflect(-V, N), 0.03) * f * 0.8;
c += uFilC * 0.45 * pow(max(dot(reflect(-V, N), -FN), 0.0), 90.0) + uCC * 0.02;
{ float s = dot(o, SD), w = 0.05 * f, k = clamp(1.1 / px, 0.03, 0.30); vec3 g = exp2((min(vec3(s - w, s, s + w), 1.0) - 1.0) * 1.6 / (k * k)); c += uCU * uUp * 2.6 * min(pow(0.10 / k, 1.7), 1.0) * (0.45 + 1.4 * vDr.y * vDr.y) * g; }
float tw = pow(0.5 + 0.5 * sin(vDr.x * 60.0 + dot(V, vec3(37.0, 53.0, 29.0))), 12.0); vec3 far = wSky(vP, normalize(-V + vec3(0.0, 0.06, 0.0)), 6.0, 1.0) * mix(0.75, 0.42 + 0.35 * vDr.y, uRise) + uRevC * 0.16 + uCU * uRise * 0.60 * tw * mix(vec3(1.0), 0.6 + 0.6 * cos(6.2832 * (vDr.y + vec3(0.0, 0.33, 0.67))), 0.45); c = mix(far, c, smoothstep(1.2, 3.2, vPxr));
a *= smoothstep(0.0, 0.75, vDr.w); c *= uGain.w; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`});if(late())yield;dew.name='dew';if(late())yield;
 yield*inTurn(drops,function*([p,r,b],i){dew.at.iPos.set([p[0],p[1],p[2],r],4*i);dew.at.iCol.set([255,255,255,Math.round(255*Math.min(1,b/4))],4*i);dew.at.iAux.set([255,Math.floor(256*rd()),Math.floor(256*rd()),0],4*i);});dew.sent();if(late())yield;set.group.add(dew);if(late())yield;
 const H=['caffeine','limonene','bap'].map(n=>MOL.hero(K,set,n));if(late())yield;const FROM={caffeine:[M.cup[0]-.02,M.level+.004,M.cup[2]+.02],limonene:[M.lemon[0]+.02,M.lemon[1]+.02,M.lemon[2]+.10],bap:[M.burnt[0],M.burnt[1]+.008,M.burnt[2]]};if(late())yield;const here={caffeine:[0,0,0],limonene:[0,0,0],bap:[0,0,0]};if(late())yield;const KEYS=['table_caffeine','table_limonene','table_bap'];if(late())yield;
 const mu=H[0].mat.uniforms;if(late())yield;const usual=['uKey','uKeyC','uShR','uShG','uShB','uGain'].map(k=>[k,mu[k]]);if(late())yield;const own={};if(late())yield;const U4=(x,y,z,w)=>new THREE.Vector4(x,y,z,w);if(late())yield;for(const[k,q]of usual){if(late())yield;own[k]={value:q.value.clone()};}if(late())yield;for(const h of H){if(late())yield;Object.assign(h.mat.uniforms,own);}if(late())yield;
 const toS=SUN.map(x=>-x);if(late())yield;const DIM={uKey:new THREE.Vector3(...unit([-.86,.42,.16])),uKeyC:new THREE.Vector3(.92,1.22,1.70),uShR:U4(.165,-.04,-.01,.112),uShG:U4(.046,.015,-.01,.076),uShB:U4(-.068,.045,-.02,.082),uGain:U4(1,1,.30,1)};if(late())yield;const DAY={uKey:new THREE.Vector3(...toS),uKeyC:new THREE.Vector3(1.25,.84,.50),uShR:U4(.06,.03,.02,.20),uShG:U4(.03,.04,.02,.17),uShB:U4(-.02,.06,.02,.16),uGain:U4(1,1,.5,1)};if(late())yield;
 const lit=usual.map(([k,q])=>({o:own[k].value,q:q.value,a:DIM[k],b:DAY[k],gain:k==='uGain',dir:k==='uKey'}));if(late())yield;const light=(sun,w)=>{for(let i=0;i<lit.length;i++){const l=lit[i];l.o.copy(l.a).lerp(l.b,sun);if(l.gain)l.o.multiply(l.q);l.o.lerp(l.q,w);if(l.dir)l.o.normalize();}};if(late())yield;
 const low={};if(late())yield;const under=n=>{const p=here[n],q=low[n]||(low[n]=[0,0,0]);q[0]=p[0];q[1]=p[1]-J.three[n].r*.92;q[2]=p[2]+.05;return q;};if(late())yield;
 const DAWN=[3.9,4.5,5.5];if(late())yield;const STOV=[1.55,.74,.30];if(late())yield;const SKYR=[2.35,2.30,2.30];if(late())yield;const SUNC=[2.35,1.42,.66];if(late())yield;const BOUN=[2.7,1.9,1.15];if(late())yield;const CAND=[4.6,2.35,.82];if(late())yield;const set3=(u,c,k)=>u.value.set(c[0]*k,c[1]*k,c[2]*k);if(late())yield;
 return Object.assign(set,{
 params:{table_wick:1,table_smoke:0,table_caffeine:0,table_limonene:0,table_bap:0,table_dim:0,table_sun:0,table_dew:0,table_pluck:0,table_glare:0},
 mood:{top:'#15110d',low:'#0d0a08',pool:'#33271b',size:1.1,up:.05},
 update(S,t){
 const sun=S.table_sun,wk=S.table_wick,ex=1-.80*S.table_dim,fl=wk>.001?wk*(1+.05*Math.sin(t*9.1)+.04*Math.sin(t*14.7+1)+.03*Math.sin(t*5.3+2)):0;
 f.gain(1,1,1,1);uns.uExp.value=ex;uns.uRise.value=sun;uSky.uHaze.value=1-.45*sun;
 set3(uns.uCD,DAWN,(1-sun)*TOPL.dawn*ex);set3(uns.uCS,SKYR,sun*TOPL.risesky*ex);set3(uns.uCB,BOUN,sun*TOPL.risesun*ex);set3(uns.uCU,SUNC,sun*TOPL.sun*ex);set3(uns.uCC,CAND,fl*TOPL.candle*ex);set3(uns.uCW,STOV,mix(1,.55,sun)*TOPL.stove*ex);
 uns.uWinC.value.set(mix(1.0,2.4,sun)*ex,mix(1.35,2.1,sun)*ex,mix(2.0,1.75,sun)*ex);uns.uRevC.value.set(mix(.26,.62,sun)*ex,mix(.28,.52,sun)*ex,mix(.30,.38,sun)*ex);uns.uFilC.value.set(mix(1.3,1.5,sun)*ex,mix(1.65,1.6,sun)*ex,mix(2.2,1.75,sun)*ex);uns.uRoomC.value.set((mix(.030,.075,sun)+.05*fl)*ex,(mix(.029,.060,sun)+.026*fl)*ex,(mix(.030,.045,sun)+.008*fl)*ex);
 const x=unease(S.table_smoke),sm=x*SMT,ember=wk>.5?1:S.table_smoke>0?Math.exp(-sm*1.1):0;uns.uEmber.value=ember*ex;
 uPa.value[0].set(M.wick[0],M.wick[1],M.wick[2],1);uPb.value[0].set(sm,x>0&&x<1? .55*ex:0,AGE,0);uPc.value[0].set(.92,.97,1.06);
 const cy=(SE[0]-1)*SE[3],age=(SE[1]-1)*SE[4];for(let k=0;k<2;k++){const q=((t*.8+40+k*cy/2)%cy+cy)%cy,w=st(q/(.3*cy))*st((cy-q)/(.3*cy));uPa.value[1+k].set(M.cup[0],M.level+.002,M.cup[2],1);uPb.value[1+k].set(q,w*.30*ex*(1-.4*S.table_caffeine),age,k*2.1);uPc.value[1+k].set(1,1,1.02);}
 for(let i=0;i<3;i++){
 const h=H[i],e=S[KEYS[i]],a=FROM[h.name],b=J.three[h.name],up=Math.pow(e,.8),p=here[h.name];p[0]=mix(a[0],b.at[0],e)+.05*Math.sin(Math.PI*e)*(i-1);p[1]=mix(a[1],b.at[1],up);p[2]=mix(a[2],b.at[2],e);h.put(p[0],p[1],p[2],b.r*mix(.035,1,Math.pow(e,1.6)),Math.min(1,e*14));h.tumble(t);
 if(i){const w=2+i,on=e>0&&e<1?st(e/.10)*st((1-e)/.6):0;uPa.value[w].set(a[0],a[1],a[2],i===1? .55:.75);uPb.value[w].set(1.2+3.1*e,on*(i===1? .22:.6)*mix(1,ex,.6),1.5,2.2*i);uPc.value[w].fromArray(WISP[i]);}
 }
 light(sun,st((S.table_dim-.5)/.5));for(let i=0;i<3;i++){const h=H[i],p=here[h.name];uns.uMol.value[i].set(p[0],p[1],p[2],h.mesh.visible?h.mesh.scale.x:0);}
 smoke.visible=true;
 const gl=Math.max(S.table_glare,.20*sun)*ex;uSky.uUp.value=Math.max(sun,Math.min(1,1.6*S.table_glare));lamp.visible=wk>.001||ember>.02||gl>.001;if(lamp.visible){dotAt(lamp,0,FLM[0],FLM[1],FLM[2],wk>.5? .050:0,WHITE,.95*st((wk-.5)/.3));dotAt(lamp,1,FLM[0],FLM[1],FLM[2],.30,WARM,.16*fl*ex);dotAt(lamp,2,M.wick[0],M.wick[1],M.wick[2],.022,RED,wk>.5?0:.5*ember*ex);dotAt(lamp,3,J.sun.at[0],J.sun.at[1],J.sun.at[2],gl>.001? .175:0,WARM,.80*gl);lamp.sent();lamp.material.uniforms.uFlm.value.set(.10*Math.sin(t*6.1)+.06*Math.sin(t*10.3)+2.6*(1-st((wk-.5)/.5)),mix(.5,1,st((wk-.5)/.5)));}
 motes.visible=sun>.01;
 const pl=unease(S.table_pluck)*4;uWeb.value.set(S.table_dew,S.table_pluck>0?1:0,pl,0);uWebL.value.set(mix(.035,.10,sun)*ex,mix(.55,1.5,sun)*ex,0);dew.visible=S.table_dew>.001;
 },
 xrTurn(v,q){const n=1-st(.12,.75,(v[3]-PW[0])*NW[0]+(v[5]-PW[2])*NW[2]);q[0]+=18*n*q.a;q[2]*=1+n*q.a*(.18+.47*(1-uns.uRise.value));},
 anchors:{candle:()=>M.wick,cup:()=>FROM.caffeine,lemon:()=>M.lemon,toast:()=>M.burnt,web:()=>web0,caffeine:()=>here.caffeine,limonene:()=>here.limonene,bap:()=>here.bap,caffeineU:()=>under('caffeine'),limoneneU:()=>under('limonene'),bapU:()=>under('bap')},labels:[],
 cam:SETS.table.views(),
 controls:[{key:'view',label:T('ctl.table.view'),options:[['default',T('ctl.table.all')],['web',T('ctl.table.web')],['food',T('ctl.table.food')],['cup',T('ctl.table.cup')],['smoke',T('ctl.table.candle')],['pill',T('ctl.table.pill')]]},{key:'light',label:T('ctl.table.light'),options:[['sun',T('ctl.table.sun')],['dawn',T('ctl.table.dawn')],['lit',T('ctl.table.lit')]]},{key:'dew',label:T('ctl.table.dew'),options:[['wet',T('ctl.table.wet')],['touch',T('ctl.table.touch')],['dry',T('ctl.table.dry')]]},{key:'give',label:T('ctl.table.give'),options:[['none',T('ctl.table.none')],['three',T('ctl.table.three')]]}],
 explore(c){const l=c.light,on=c.give==='three'?1:0,puff=l==='dawn'?((c.t||0)%15)/11.5:0,tap=c.dew==='touch'?((c.t||0)%6.5)/4.5:0;return{table_wick:l==='lit'?1:0,table_smoke:puff<1?st(puff):0,table_sun:l==='sun'?1:0,table_dew:c.dew==='dry'?0:1,table_pluck:tap<1?st(tap):0,table_caffeine:on,table_limonene:on,table_bap:on,table_dim:on*.5};},
 });
});
SETS.table.prep=ms=>MODELS.prep('heroes table',ms);
SETS.table.views=()=>{const J=EXPO.join;return{default:[4,12,3.2,0,.04,0],title:[-8,10.5,3.0,-.06,.05,0],late:[3,11,3.0,-.02,.05,0],smoke:[6,6,2.3,.42,.15,-.15],cup:[8,19,1.15,.47,-.10,.03],window:[5,5,1.55,-.62,.33,-.82],toast:[10,30,1.0,.05,-.25,.18],lemon:[-10,17,.95,-.46,-.27,.22],food:[2,21,1.38,-.06,-.25,.16],breath:[-3,9,1.95,.22,.10,-.25],pill:[6,30,.75,.41,-.35,.38],rise:[0,11,2.6,0,.02,.1],three:J.three.view,back:[-9,20,1.9,.12,-.06,.02],web0:[-6,3,1.05,-.54,.50,-.87],web:[5,0,.70,-.54,.53,-.88],drop:[2,0,.27,-.55,.50,-.88],floor:[-16,9,4.4,0,-.62,0],sun:J.sun.view};};
SETS.table.fit=(()=>{const o={},V=SETS.table.views(),wide={default:.20,title:.17,late:.17,floor:.10,rise:.16,back:.14,food:.32,breath:.16};for(const k in V)if(k!=='three'&&k!=='sun'){const[az,,d]=V[k],a=az*Math.PI/180,x=(k==='food'?-.075:-.040)*d;o[k]=[0,0,(wide[k]||.03)*d,x*Math.cos(a),0,-x*Math.sin(a)];}return o;})();
SETS.table.narrow={default:1.55,title:1.5,late:1.5,floor:1.2,smoke:1.35,cup:1.25,window:1.25,toast:1.35,lemon:1.35,food:1.6,breath:1.35,pill:1.4,rise:1.5,back:1.4,web0:1.25,web:1.3,drop:1.2};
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
 const L=S.links,m=L.length/2,use=new Uint8Array(m),have=new Uint8Array(N),box=i=>{const q=S.at(i);return Math.floor(q[0]*14+14)*900+Math.floor(q[1]*14+14)*30+Math.floor(q[2]*14+14);},way=k=>{const a=box(L[2*k]),b=box(L[2*k+1]);return Math.min(a,b)*27000+Math.max(a,b);},many=new Map();let n=0;
 for(let k=0;k<m&&n<H.THREADS;k++){const a=L[2*k],b=L[2*k+1];if(have[a]<2||have[b]<2){use[k]=1;n++;have[a]++;have[b]++;}}
 {const w=rnd(9);for(let k=0;k<m&&n<H.THREADS;k++)if(!use[k]&&w()<.5){use[k]=1;n++;}}yield;
 for(let k=0;k<m;k++)if(use[k]){const w=way(k);many.set(w,(many.get(w)||0)+1);}
 const A=new Float32Array(4*n),B=new Float32Array(4*n),sa=new Float32Array(4*n),sb=new Float32Array(4*n),lc=new Uint8Array(4*n),la=new Uint8Array(4*n),lt=new Uint8Array(4*n),gold=sq('#e9b765'),E=rnd(31);let j=0;
 const fa_=new Uint8Array(4*n),fb_=new Uint8Array(4*n),deal=Array.from({length:m},(_,k)=>k).filter(k=>use[k]).map(k=>[E(),k]).sort((p,q)=>p[0]-q[0]);
 for(const[,k]of deal){const a=L[2*k],b=L[2*k+1],one=S.comm[a]===S.comm[b];for(let c=0;c<3;c++){A[4*j+c]=net[4*a+c];B[4*j+c]=net[4*b+c];sa[4*j+c]=shelf[4*a+c];sb[4*j+c]=shelf[4*b+c];}sa[4*j+3]=shelf[4*a+3];sb[4*j+3]=shelf[4*b+3];A[4*j+3]=B[4*j+3]=one? .00075:.0006;const far=Math.hypot(A[4*j]-B[4*j],A[4*j+1]-B[4*j+1],A[4*j+2]-B[4*j+2]);
 lc.set([...gold,Math.round(255*Math.min(1,7/many.get(way(k)))*(one? .85:.45)*Math.min(1,.16/Math.max(.05,far)+.12))],4*j);la.set([0,255,E()*255,one?S.comm[a]:255],4*j);fa_.set([...FC[S.fam[a]],0],4*j);fb_.set([...FC[S.fam[b]],0],4*j);lt.set([...(one&&S.comm[a]<20?GC[S.comm[a]]:grey),S.fam[a]===S.fam[b]?255:0],4*j);j++;}
 Object.assign(out,{A,B,sa,sb,lc,la,lt,fa:fa_,fb:fb_});yield;
 const bp=[shelf[4*ids.bap],shelf[4*ids.bap+1],shelf[4*ids.bap+2]],nearby=[];for(let i=0;i<N;i++){const d=Math.hypot(shelf[4*i]-bp[0],1.25*(shelf[4*i+1]-bp[1]),shelf[4*i+2]-bp[2]);if(d<.30)nearby.push([d,i]);}nearby.sort((p,q)=>p[0]-q[0]);
 const at=[],ac=[],am=[],hot=FX.lin(EXPO.colours.bap),clayC=FX.lin('#cfc6b4'),close=new Uint8Array(N);let atoms=0;for(const[,i]of nearby){const k=M.at[i],n1=k<0?0:M.n[k];if(!n1)continue;if(atoms+n1>11000)break;const o=M.off[k],R1=M.r[k],sc=.0079/Math.max(5.2,R1+.8),f=Math.atan2(shelf[4*i],.12-shelf[4*i+2]),cf=Math.cos(f),sf=Math.sin(f),base=shelf[4*i+1]-.5*H.RH+.0022;let low=1e9;for(let q=0;q<n1;q++)low=Math.min(low,M.x[M.all+o+q]/127*R1);close[i]=1;const fc=FX.lin(EXPO.fams[S.fam[i]].col);
 for(let q=0;q<n1;q++){const x=M.x[o+q]/127*R1*sc,y=(M.x[M.all+o+q]/127*R1-low+.8)*sc,z=(M.x[2*M.all+o+q]/127*R1)*sc,zz=M.z[o+q],c=MOL.colour(zz,i===ids.bap?hot:clayC);at.push(shelf[4*i]+x*cf-z*sf*-1*-1,base+y,shelf[4*i+2]+x*sf+z*cf+.001,.74*MOL.size(zz)*sc);ac.push(...c.map(v=>Math.round(255*Math.sqrt(v))),0);am.push(255,...fc.map(v=>Math.round(255*Math.sqrt(v))));}atoms+=n1;}
 for(let i=0;i<N;i++)if(close[i])aux[4*i]=0;out.near=Float32Array.from(at);out.nearCol=Uint8Array.from(ac);out.nearFam=Uint8Array.from(am);out.bap=bp;
 return out;
 },
 prep(ms){const H=HALL;if(!MODELS.prep('subs mols heroes'))return false;if(H.done)return!H.tex||!MODELS.send||true;H.job=H.job||MODELS.away('hall/all',function*(){return yield*HALL.make();})();const end=performance.now()+Math.min(12,ms||12);do{const r=H.job.next();if(r.done){H.done=r.value;H.job=null;return true;}if(r.value)return false;}while(performance.now()<end);return false;},
};
SETS.hall=inSlices(function*(K){
 const set=K.newSet('hall');if(late())yield;const A=STAND(K,set);if(late())yield;const H=HALL;if(late())yield;const D=H.done;if(late())yield;const S=EXPO.subs();if(late())yield;const J=EXPO.join;if(late())yield;const ids=EXPO.ids;if(late())yield;const N=S.N;if(late())yield;const NN=S.NN;if(late())yield;const C=EXPO.colours;if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const V4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;
 FX.of(set).gain(1,1,1,1);if(late())yield;
 const uHall=V4(0,0,0,0);if(late())yield;const uMore=V4(0,0,0,0);if(late())yield;const uTell=V4(0,0,0,0);if(late())yield;const uPick=V4(-1,0,0,0);if(late())yield;const G3=[2,8,15];if(late())yield;
 const WAYS=`
uniform vec4 uHall, uMore, uTell;
float hEase(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
float hShelf(float d) { return hEase(uHall.x * 1.7 - d * 0.7); }
float hNet(float d) { return hEase(uHall.y * 1.6 - d * 0.6); }
uniform vec4 uPick;
float hLit(float g) { float w = abs(g - ${G3[0]}.0) < 0.5 ? uMore.x : abs(g - ${G3[1]}.0) < 0.5 ? uMore.y : abs(g - ${G3[2]}.0) < 0.5 ? uMore.z : 0.0, any = max(uMore.x, max(uMore.y, uMore.z)); return mix(1.0, 0.13 + 1.05 * w, any) * mix(1.0, abs(g - uPick.x) < 0.5 ? 1.55 : 0.12, uPick.y) * (1.0 - 0.72 * uPick.z); }`;if(late())yield;
 const tex=new THREE.DataTexture(D.px,2048,2048,THREE.RGBAFormat,THREE.UnsignedByteType);if(late())yield;tex.minFilter=THREE.LinearMipmapLinearFilter;if(late())yield;tex.magFilter=THREE.LinearFilter;if(late())yield;tex.generateMipmaps=true;if(late())yield;tex.needsUpdate=true;if(late())yield;tex.name='hall molecules';if(late())yield;
 const dust=FX.beads(set,N,{minPx:.9,order:2,uniforms:{uHall,uMore,uTell,uPick,uPic:{value:tex}},head:`#ifdef attribute
attribute vec4 iShelf, iNet, iTone; attribute vec2 iCell;
${WAYS}
#endif
varying vec4 vUv4; flat varying vec3 vTint;`,fhead:'uniform sampler2D uPic;',move:`
{ float sh = hShelf(iShelf.w), ne = hNet(iShelf.w), h1 = iAux.y, h2 = iAux.z, h3 = iAux.w; vec3 fl = 0.022 * vec3(sin(uT * (0.21 + 0.2 * h1) + 40.0 * h2), sin(uT * (0.17 + 0.2 * h2) + 40.0 * h3) - 0.3, sin(uT * (0.19 + 0.2 * h3) + 40.0 * h1)), Q = iShelf.xyz, D = P + fl, G = iNet.xyz + 0.10 * fl;
float beam = dot(D.xy, vec2(0.70, 0.71)) + 0.25 * D.z; beam = 0.20 + 1.55 * exp(-beam * beam * 9.0) + 0.30 * exp(-pow(beam - 0.62, 2.0) * 30.0);
float up = sh * (1.0 - sh); P = mix(D, Q, sh) + vec3(0.0, 0.55, 0.35) * up * (0.5 + h1); P.z += 0.006 * sh; float air = up; up = ne * (1.0 - ne); air = max(air, up); P = mix(P, G, ne) + vec3(0.5 * (h1 - 0.5), 0.35 * (h2 - 0.2), 1.0 * h3) * up;
{ vec3 E = P - fxSeat(); float R = 0.62 * max(smoothstep(0.0, 0.08, air), (1.0 - sh) * smoothstep(0.0, 0.25, uHall.x)) / length(uS[0].xyz); P += E * (sqrt(1.0 + R * R / max(dot(E, E), 1e-6)) - 1.0); }
float born = smoothstep(0.0, 0.25, uHall.z * 1.3 - length(iPos.xyz) * 0.75 - 0.28 * h1); r *= born * mix(1.15, 1.0, sh) * mix(1.0, 1.35, ne); if (iNet.w > 253.5) r *= 1.0 - ne; r *= 1.0 - step(0.001, uTell.x) * (1.0 - iAux.x); r *= 1.0 + 1.15 * step(0.90, h2) * (1.0 - sh) * (1.0 - ne);
float on = max(sh, ne), lit = mix(beam, 1.0, on); vec3 sunny = mix(mix(vec3(0.62, 0.80, 1.05), vec3(1.12, 0.95, 0.72), clamp(beam * 0.75 - 0.15, 0.0, 1.0)), vec3(1.0), on); vec3 tone = iTone.rgb * iTone.rgb; float g = iNet.w, w = hLit(g), clot = iTone.a; w *= mix(1.0, mix(0.42, 2.2, clot), uMore.w); { float deep = smoothstep(-0.95, 0.70, P.z), dark = 1.0 - 0.75 * step(0.5, uAR); lit *= mix(mix(1.0 - 0.70 * dark, 1.25, deep), 1.0, on) * mix(1.0 - 0.50 * dark * uTell.z, 1.0, on) * (1.0 - 0.66 * dark * uTell.y * (1.0 - smoothstep(0.0, 0.5, uHall.y))); } r *= 1.0 + 1.1 * clot * uMore.w; tone = mix(tone, vec3(0.75, 0.12, 0.08), clot * uMore.w);
vec3 own = mix(vec3(1.0), col * 1.9 + 0.10, clamp(sh * 1.2, 0.0, 1.0)); own = mix(own, mix(vec3(1.0), col * 1.9 + 0.10, 0.30), uTell.x); own = mix(own, tone * 1.9 + 0.08, uHall.w); { float off = smoothstep(0.05, 0.75, 1.0 - clamp(w, 0.0, 1.0)) * ne; own = mix(own, vec3(0.26, 0.42, 0.72), 0.97 * off); r *= 1.0 - 0.32 * off; w += 0.15 * off; }
vTint = own * sunny * (lit * w * 1.15);
float tw = (h1 - 0.5) * 1.5 * (1.0 - sh * (1.0 - ne)) + 0.25 * sin(uT * (0.2 + 0.3 * h2) + 30.0 * h3) * (1.0 - sh * (1.0 - ne)); vUv4 = vec4(iCell, cos(tw), sin(tw)); shade = 1.0; }`,
 body:`{ vec2 u = vec2(vQ.x * vUv4.z + vQ.y * vUv4.w, vQ.y * vUv4.z - vQ.x * vUv4.w); vec4 tx = texture2D(uPic, (vUv4.xy + 0.5 + vec2(u.x, -u.y) * ${(.5*(H.CELL-2)/H.CELL).toFixed(4)}) * ${(H.CELL/2048).toFixed(6)}); a = clamp((tx.a - 0.42) * max(1.0, vPxr * 0.28) + 0.5, 0.0, 1.0); if (a < 0.03) discard; vec3 c = tx.rgb * tx.rgb * vTint; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`});if(late())yield;
 dust.name='molecules';if(late())yield;dust.at.iPos.set(D.cloud);if(late())yield;dust.at.iCol.set(D.fam);if(late())yield;dust.at.iAux.set(D.aux);if(late())yield;
 const more=(e,name,size,arr,norm)=>e.geometry.setAttribute(name,new THREE.InstancedBufferAttribute(arr,size,!!norm));if(late())yield;more(dust,'iShelf',4,D.shelf);if(late())yield;more(dust,'iNet',4,D.net);if(late())yield;more(dust,'iTone',4,D.tone,true);if(late())yield;more(dust,'iCell',2,D.cell);if(late())yield;set.group.add(dust);if(late())yield;
 const nl=D.A.length/4;if(late())yield;const L=FX.links(set,nl,{own:{iA:D.A,iB:D.B,iCol:D.lc,iAux:D.la},light:1,minPx:.75,hot:.10,uniforms:{uHall,uMore,uTell,uPick},head:`#ifdef attribute
attribute vec4 iSa, iSb, iTone;
${WAYS}
#endif`,move:`
{ float na = hNet(iSa.w), nb = hNet(iSb.w), n = min(na, nb), ch = iAux.z; A.xyz = mix(iSa.xyz + vec3(0.0, 0.0, 0.01), A.xyz, na); B.xyz = mix(iSb.xyz + vec3(0.0, 0.0, 0.01), B.xyz, nb); Ta = B.xyz - A.xyz; Tb = Ta;
float on = smoothstep(0.0, 0.12, uTell.y * 1.1 - ch), l = length(Ta), g = iAux.w * 255.0; light = light * smoothstep(0.05, 0.9, n) * on; vec3 tone = iTone.rgb * iTone.rgb; col = mix(col, tone * 1.15 + 0.04, uHall.w * 0.9); light *= smoothstep(0.0, 0.085, l);
{ float q = g > 250.0 ? mix(1.0, 0.18, max(uMore.x, max(uMore.y, uMore.z))) * (1.0 - 0.88 * max(uPick.y, uPick.z)) : hLit(g); col = mix(vec3(0.20, 0.34, 0.62), col, smoothstep(0.15, 0.8, q * (1.0 - 0.85 * uMore.w))); light *= q * (1.0 - 0.45 * uMore.w); } }`});if(late())yield;
 L.name='threads';if(late())yield;more(L,'iSa',4,D.sa);if(late())yield;more(L,'iSb',4,D.sb);if(late())yield;more(L,'iTone',4,D.lt,true);if(late())yield;set.group.add(L);if(late())yield;
 const ARCS=Math.min(1700,nl);if(late())yield;const ARC=12;if(late())yield;const bow=FX.links(set,ARCS*ARC,{light:1,minPx:.6,hot:.10,depth:false,pulse:[.16,1,90,2.6],uniforms:{uHall,uMore,uTell,uPick},head:`#ifdef attribute
attribute vec4 iFa, iFb, iNa, iNb;
${WAYS}
vec3 hBow(vec3 a, vec3 b, float s, float h) { vec3 m = 0.5 * (a + b), n = normalize(vec3(-m.x, 0.0, 0.62 - m.z)); float l = distance(a, b); return mix(a, b, s) + (n * (0.05 + 0.36 * l) * h + vec3(0.0, 0.10 * l * (h - 0.8), 0.0)) * 4.0 * s * (1.0 - s); }
vec3 hWay(vec3 a, vec3 b, float s, float h) { return hBow(a, b, s + 0.02, h) - hBow(a, b, s - 0.02, h); }
#endif`,move:`
{ float h = 0.65 + 0.6 * iFa.a, go = clamp((uTell.y * 1.45 - iAux.z) / 0.45, 0.0, 1.0), e = go * go * (3.0 - 2.0 * go); float na = hNet(iNa.w), nb = hNet(iNb.w), n = min(na, nb); vec3 a = mix(A, iNa.xyz, na), b = mix(B, iNb.xyz, nb); h *= 1.0 - 0.8 * n; float s0 = s2.x, s1 = min(s2.y, e); A = hBow(a, b, s0, h); B = hBow(a, b, max(s1, s0), h); Ta = hWay(a, b, s0, h); Tb = hWay(a, b, max(s1, s0), h);
float mid = 0.5 * (s0 + s2.y), end = pow(abs(2.0 * mid - 1.0), 2.0); vec3 fa = iFa.rgb * iFa.rgb, fb = iFb.rgb * iFb.rgb; col = mix(col, (mid < 0.5 ? fa : fb) * 1.7 + 0.03, 0.92 * end); light *= mix(1.0, 1.5, end) * (e <= s0 ? 0.0 : 1.0) * (1.0 + 1.6 * step(e, s2.y) * step(e, 0.999)) * (1.0 - smoothstep(0.25, 0.95, n)); s2.y = s1; }`});if(late())yield;bow.name='bows';if(late())yield;
 {const E=bow.at;if(late())yield;const fa=new Uint8Array(4*ARCS*ARC);if(late())yield;const fb=new Uint8Array(4*ARCS*ARC);if(late())yield;const na=new Float32Array(4*ARCS*ARC);if(late())yield;const nb=new Float32Array(4*ARCS*ARC);if(late())yield;let j=0;if(late())yield;for(let k=0,o=0;k<ARCS;k++){if(late())yield;let far=0;do{far=Math.hypot(D.sa[4*o]-D.sb[4*o],D.sa[4*o+1]-D.sb[4*o+1],D.sa[4*o+2]-D.sb[4*o+2]);}while(far<.10&&++o<nl-1);const q=4*o,h=D.la[q+2],f=255*((k*.618)%1);
 for(let i=0;i<ARC;i++,j++){if(late8())yield;const p=4*j;for(let c=0;c<3;c++){if(late8())yield;E.iA[p+c]=D.sa[q+c];E.iB[p+c]=D.sb[q+c];fa[p+c]=D.fa[q+c];fb[p+c]=D.fb[q+c];na[p+c]=D.A[q+c];nb[p+c]=D.B[q+c];E.iCol[p+c]=D.lc[c];}E.iA[p+3]=E.iB[p+3]=.00075;E.iCol[p+3]=Math.round(34+90*f/255*f/255);E.iAux[p]=Math.round(255*i/ARC);E.iAux[p+1]=Math.round(255*(i+1)/ARC);E.iAux[p+2]=h;fa[p+3]=fb[p+3]=f;na[p+3]=D.sa[q+3];nb[p+3]=D.sb[q+3];}o=Math.min(nl-1,o+1);}if(late())yield;
 more(bow,'iFa',4,fa,true);if(late())yield;more(bow,'iFb',4,fb,true);if(late())yield;more(bow,'iNa',4,na);if(late())yield;more(bow,'iNb',4,nb);if(late())yield;bow.sent();if(late())yield;set.group.add(bow);}if(late())yield;
 const feet=[];if(late())yield;const cab=(yield*(function*(){
 let LAY=1;if(late())yield;const P=[];if(late())yield;const Q=[];if(late())yield;const CO=[];if(late())yield;const MA=[];if(late())yield;const RW=[];if(late())yield;const GR=[];if(late())yield;const I=[];if(late())yield;const wood=FX.lin('#6a4022');if(late())yield;const dark=FX.lin('#3d2414');if(late())yield;const pale=FX.lin('#7a4c29');if(late())yield;const brass=FX.lin('#c0904a');if(late())yield;const zc=.12;if(late())yield;const pt=(f,r,y)=>[r*Math.sin(f),y,zc-r*Math.cos(f)];if(late())yield;const top=H.Y0;if(late())yield;const low=H.Y0-H.ROWS*H.RH;if(late())yield;const back_=H.R+.018;if(late())yield;const lip=H.R-.0125;if(late())yield;const W_=[.55,0];if(late())yield;const base=-.735;if(late())yield;
 const quad=(a,b,c,d,n,col,ma,row)=>{const o=P.length/3;for(const p of[a,b,c,d]){P.push(...p);RW.push(row);const along=Math.atan2(p[0],zc-p[2])*H.R,out=Math.hypot(p[0],zc-p[2]);GR.push(...(LAY===1?[p[1]+out,along]:LAY===0?[along+out,p[1]]:LAY===2?[out,p[1]]:[p[1],out]));}for(const m of Array.isArray(n[0])?n:[n,n,n,n])Q.push(...m);for(let k=0;k<4;k++){CO.push(...col);MA.push(...ma[k%ma.length]);}I.push(o,o+1,o+2,o,o+2,o+3);};if(late())yield;
 const inw=f=>[-Math.sin(f),0,Math.cos(f)];if(late())yield;const sd=f=>[Math.cos(f),0,Math.sin(f)];if(late())yield;const mixn=(a,b,x)=>{const v=a.map((q,i)=>q+(b[i]-q)*x),l=Math.hypot(...v);return v.map(q=>q/l);};if(late())yield;
 const sun=f=>.62+.38*Math.max(-1,Math.min(1,f/1.1));if(late())yield;const capped=y=>{const x=Math.max(0,Math.min(1,(top-y)/.075));return .25+.75*x*x*(3-2*x);};if(late())yield;
 for(const[a,b]of D.bays){if(late())yield;const seg=Math.max(1,Math.round((b-a)/.10));for(let s=0;s<seg;s++){if(late8())yield;const f0=a+(b-a)*s/seg,f1=a+(b-a)*(s+1)/seg,n4=[inw(f0),inw(f1),inw(f1),inw(f0)],l0=sun(f0),l1=sun(f1),e0=s===0? .72:1,e1=s===seg-1? .72:1;
 for(let r=0;r<=H.ROWS;r++){if(late8())yield;const y=H.Y0-r*H.RH,big=r%10===0,th=big? .0030:.0016,row=r/H.ROWS,c=capped(y);
 if(r<H.ROWS)quad(pt(f0,back_,y-H.RH),pt(f1,back_,y-H.RH),pt(f1,back_,y-th),pt(f0,back_,y-th),n4,dark,[[.6,0,.78*e0,.30*c*l0],[.6,0,.78*e1,.30*c*l1],[.6,0,.22*e1,0],[.6,0,.22*e0,0]],row);
 quad(pt(f0,lip,y-th),pt(f1,lip,y-th),pt(f1,lip,y),pt(f0,lip,y),n4,big?brass:pale,big?[[.36,.85,1,c*l0],[.36,.85,1,c*l1]]:[[.42,0,.9,.8*c*l0],[.42,0,.9,.8*c*l1],[.42,0,1,c*l1],[.42,0,1,c*l0]],row);
 if(y<.60)quad(pt(f0,lip,y),pt(f1,lip,y),pt(f1,back_,y),pt(f0,back_,y),[0,1,0],wood,[[...W_,.9,.95*c*l0],[...W_,.9,.95*c*l1],[...W_,.45,.05],[...W_,.45,.05]],row);else quad(pt(f0,back_,y-th),pt(f1,back_,y-th),pt(f1,lip,y-th),pt(f0,lip,y-th),[0,-1,0],wood,[[...W_,.25,0],[...W_,.25,0],[...W_,.7,0],[...W_,.7,0]],row);}}}if(late())yield;
 const e2=.022/H.R;if(late())yield;const ends=[D.bays[0][0]-e2,...D.bays.map(b=>b[1])];if(late())yield;const fa=ends[0];if(late())yield;const fz=ends[ends.length-1]+e2;if(late())yield;
 LAY=0;if(late())yield;
 for(const f of ends){if(late())yield;const a=f+.0012,b=f+e2-.0012,m=(a+b)/2,r0=lip-.009,r1=lip-.004;for(let k=0;k<6;k++){if(late8())yield;const y1=top-(top-low)*k/6,y0=top-(top-low)*(k+1)/6,c1=capped(y1),c0=capped(y0),l=sun(f),row=(k+.5)/6;
 const strip=(p,q,rp,rq,np,nq,op=1)=>quad(pt(p,rp,y0),pt(q,rq,y0),pt(q,rq,y1),pt(p,rp,y1),[np,nq,nq,np],wood,[[.40,0,op,c0*l],[.40,0,op,c0*l],[.40,0,op,c1*l],[.40,0,op,c1*l]],row),L=sd(f).map(v=>-v),R=sd(f),F=inw(f),w=(b-a);
 strip(a,a+.22*w,r1,r0,mixn(L,F,.25),F);strip(a+.22*w,m-.06*w,r0,r0,F,F);strip(m-.06*w,m,r0,r0+.003,mixn(F,R,.5),mixn(F,R,.5),.5);strip(m,m+.06*w,r0+.003,r0,mixn(F,L,.5),mixn(F,L,.5),.5);strip(m+.06*w,b-.22*w,r0,r0,F,F);strip(b-.22*w,b,r0,r1,F,mixn(R,F,.25));
 quad(pt(a,r1,y0),pt(a,back_,y0),pt(a,back_,y1),pt(a,r1,y1),L,wood,[[.5,0,.8,.1],[.5,0,.3,0],[.5,0,.3,0],[.5,0,.8,.1]],row);quad(pt(b,r1,y0),pt(b,back_,y0),pt(b,back_,y1),pt(b,r1,y1),R,wood,[[.5,0,.8,.9*c0*l],[.5,0,.3,.1],[.5,0,.3,.1],[.5,0,.8,.9*c1*l]],row);}}if(late())yield;
 const n=64;if(late())yield;const side=f=>{const m=f<(fa+fz)/2?-1:1;return sd(f).map(v=>m*v);};if(late())yield;const run=(prof,row,col)=>{LAY=3;for(const f of[fa-.004,fz+.004])for(let j=0;j+1<prof.length;j++){const[x0,y0,o0]=prof[j],[x1,y1,o1]=prof[j+1];if(Math.abs(y1-y0)>1e-4)quad(pt(f,lip-x0,y0),pt(f,lip+.0305,y0),pt(f,lip+.0305,y1),pt(f,lip-x1,y1),side(f),col||wood,[[.42,0,o0,.75*o0*sun(f)],[.5,0,.5,.3*sun(f)],[.5,0,.5,.3*sun(f)],[.42,0,o1,.75*o1*sun(f)]],row);}
 LAY=1;for(let k=0;k<n;k++)for(let j=0;j+1<prof.length;j++){const a=fa-.004+(fz-fa+.008)*k/n,b=fa-.004+(fz-fa+.008)*(k+1)/n,[x0,y0,o0]=prof[j],[x1,y1,o1]=prof[j+1],nx=y1-y0,ny=x1-x0,l=Math.hypot(nx,ny)||1,nn=f=>[-Math.sin(f)*nx/l,-ny/l,Math.cos(f)*nx/l];
 quad(pt(a,lip-x0,y0),pt(b,lip-x0,y0),pt(b,lip-x1,y1),pt(a,lip-x1,y1),[nn(a),nn(b),nn(b),nn(a)],col||wood,[[.38,0,o0,o0*sun(a)],[.38,0,o0,o0*sun(b)],[.38,0,o1,o1*sun(b)],[.38,0,o1,o1*sun(a)]],row);}};if(late())yield;
 run([[.004,top-.002,.5],[.016,top+.001,.4],[.016,top+.012,.9],[.020,top+.014,.5],[.024,top+.022,.7],[.032,top+.032,.85],[.042,top+.038,.9],[.044,top+.040,.5],[.050,top+.042,.8],[.050,top+.056,1],[.046,top+.060,1],[-.03,top+.066,1]],0);if(late())yield;
 run([[-.03,base,.2],[.034,base,.4],[.034,base+.030,.9],[.028,base+.036,1],[.024,base+.038,.7],[.020,base+.040,.8]],1);if(late())yield;
 run([[.020,low-.030,.5],[.030,low-.027,.7],[.034,low-.022,.95],[.034,low-.012,1],[.028,low-.008,1],[-.03,low-.006,.9]],.97);if(late())yield;
 LAY=2;if(late())yield;for(const f of[fa-.003,fz+.003]){if(late())yield;for(let k=0;k<8;k++){if(late8())yield;const h0=base,h1=top+.06,y0=h0+(h1-h0)*k/8,y1=h0+(h1-h0)*(k+1)/8,l=.8*sun(f),row=1-(k+.5)/8,c=y=>capped(Math.min(y,top))*l;quad(pt(f,lip-.006,y0),pt(f,lip+.0305,y0),pt(f,lip+.0305,y1),pt(f,lip-.006,y1),side(f),wood,[[.42,0,.9,c(y0)],[.5,0,.6,.5*c(y0)],[.5,0,.6,.5*c(y1)],[.42,0,.9,c(y1)]],row);}}if(late())yield;
 LAY=1;if(late())yield;
 const y1=low-.030;if(late())yield;const y0=base+.040;if(late())yield;const rows=2;if(late())yield;const dh=(y1-y0)/rows;if(late())yield;for(let k=0;k<32;k++){if(late())yield;const p=fa+(fz-fa)*k/32,q=fa+(fz-fa)*(k+1)/32;quad(pt(p,lip-.002,y0),pt(q,lip-.002,y0),pt(q,lip-.002,y1),pt(p,lip-.002,y1),[inw(p),inw(q),inw(q),inw(p)],dark,[[.7,0,.12,0]],1);}if(late())yield;
 for(const[a,b]of D.bays){if(late())yield;const m=Math.max(1,Math.round((b-a)/.125));for(let j=0;j<m;j++){if(late8())yield;for(let r=0;r<rows;r++){if(late8())yield;
 const g=.004,u0=a+(b-a)*j/m+g*.7,u1=a+(b-a)*(j+1)/m-g*.7,v0=y0+dh*r+g,v1=y0+dh*(r+1)-g,ro=lip-.012,ri=lip-.019,bv=.009,L=.92*sun((u0+u1)/2),seg=3;
 for(let k=0;k<seg;k++){if(late8())yield;const p=u0+(u1-u0)*k/seg,q=u0+(u1-u0)*(k+1)/seg,P0=u0+bv+(u1-u0-2*bv)*k/seg,P1=u0+bv+(u1-u0-2*bv)*(k+1)/seg,F=f=>inw(f),up=f=>mixn(inw(f),[0,1,0],.42),dn=f=>mixn(inw(f),[0,-1,0],.42);
 quad(pt(p,ro,v0),pt(q,ro,v0),pt(P1,ri,v0+bv),pt(P0,ri,v0+bv),[dn(p),dn(q),dn(q),dn(p)],wood,[[.4,0,.6,.35*L]],1);quad(pt(P0,ri,v1-bv),pt(P1,ri,v1-bv),pt(q,ro,v1),pt(p,ro,v1),[up(p),up(q),up(q),up(p)],wood,[[.36,0,.95,L]],1);
 quad(pt(P0,ri,v0+bv),pt(P1,ri,v0+bv),pt(P1,ri,v1-bv),pt(P0,ri,v1-bv),[F(P0),F(P1),F(P1),F(P0)],pale,[[.38,0,.95,L]],1);}
 const Lf=mixn(inw(u0),sd(u0).map(v=>-v),.42),Rt=mixn(inw(u1),sd(u1),.42);quad(pt(u0,ro,v0),pt(u0+bv,ri,v0+bv),pt(u0+bv,ri,v1-bv),pt(u0,ro,v1),Lf,wood,[[.38,0,.9,L]],1);quad(pt(u1-bv,ri,v0+bv),pt(u1,ro,v0),pt(u1,ro,v1),pt(u1-bv,ri,v1-bv),Rt,wood,[[.4,0,.7,.5*L]],1);
 ball(pt((u0+u1)/2,ri-.008,(v0+v1)/2),.0085,brass,[.28,.95,1,L],1);}}}if(late())yield;
 LAY=0;if(late())yield;for(const f of ends){if(late())yield;const a=f+.0010,b=f+e2-.0010,l=.9*sun(f),r0=lip-.026;quad(pt(a,r0,y0),pt(b,r0,y0),pt(b,r0,y1),pt(a,r0,y1),inw(f+e2/2),wood,[[.38,0,.95,l]],1);quad(pt(a,r0,y0),pt(a,lip,y0),pt(a,lip,y1),pt(a,r0,y1),sd(a).map(v=>-v),wood,[[.45,0,.8,.1]],1);quad(pt(b,r0,y0),pt(b,lip,y0),pt(b,lip,y1),pt(b,r0,y1),sd(b),wood,[[.45,0,.8,.8*l]],1);}if(late())yield;
 function ball(c,r,col,ma,row){const m=7,w=10;for(let i=0;i<m;i++)for(let j=0;j<w;j++){const v=(i_,j_)=>{const t=Math.PI*i_/m,p=2*Math.PI*j_/w;return[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];},q=[v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)];quad(...q.map(d=>c.map((x,e)=>x+r*d[e])),q,col,[ma],row);}}
 function rod(a,b,r,col,ma,row,w=10){const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),z=d.map(v=>v/l),x=mixn(Math.abs(z[1])>.9?[1,0,0]:[0,1,0],z,0),k=x.reduce((q,v,i)=>q+v*z[i],0),X=(v=>{const m=Math.hypot(...v);return v.map(q=>q/m);})(x.map((v,i)=>v-k*z[i])),Y=[z[1]*X[2]-z[2]*X[1],z[2]*X[0]-z[0]*X[2],z[0]*X[1]-z[1]*X[0]];for(let j=0;j<w;j++){const n_=u=>X.map((v,i)=>v*Math.cos(u)+Y[i]*Math.sin(u)),u0=2*Math.PI*j/w,u1=2*Math.PI*(j+1)/w,n0=n_(u0),n1=n_(u1);quad(a.map((v,i)=>v+r*n0[i]),a.map((v,i)=>v+r*n1[i]),b.map((v,i)=>v+r*n1[i]),b.map((v,i)=>v+r*n0[i]),[n0,n1,n1,n0],col,[ma],row);}}
 {const yr=.690;if(late())yield;const rr=lip-.030;if(late())yield;const f=-.92;if(late())yield;const w=.072;if(late())yield;const up=[f-w,f+w].map(q=>pt(q,rr-.006,yr+.05));if(late())yield;const dn=[f-w*1.32,f+w*1.32].map(q=>pt(q,rr-.30,base+.0115));if(late())yield;feet.push(...dn,...[f-w*1.32,f+w*1.32].map(q=>pt(q,rr-.16,base)));if(late())yield;for(let k=0;k<40;k++){if(late())yield;const p=fa+.02+(fz-fa-.04)*k/40,q=fa+.02+(fz-fa-.04)*(k+1)/40;rod(pt(p,rr,yr),pt(q,rr,yr),.0042,brass,[.28,.95,1,sun(p)],.3,8);}if(late())yield;for(const g of ends){if(late())yield;rod(pt(g+e2/2,rr,yr),pt(g+e2/2,lip-.005,yr),.003,brass,[.3,.95,.9,.8],.3,6);}if(late())yield;
 for(let j=0;j<2;j++){if(late())yield;rod(dn[j],up[j],.0085,pale,[.36,0,1,.85],.5,10);ball(dn[j],.013,brass,[.3,.9,.9,.8],1);ball(up[j],.010,brass,[.28,.95,1,.8],.3);}if(late())yield;const nr=11;if(late())yield;for(let k=0;k<nr;k++){if(late())yield;const x=(k+.6)/nr,a=dn[0].map((v,i)=>v+(up[0][i]-v)*x),b=dn[1].map((v,i)=>v+(up[1][i]-v)*x);rod(a,b,.0055,pale,[.4,0,1,.85],.5,8);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));if(late())yield;g.setAttribute('color',new THREE.Float32BufferAttribute(CO,3));if(late())yield;g.setAttribute('aMat',new THREE.Float32BufferAttribute(MA,4));if(late())yield;g.setAttribute('aRow',new THREE.Float32BufferAttribute(RW,1));if(late())yield;g.setAttribute('aLay',new THREE.Float32BufferAttribute(GR,2));if(late())yield;g.setIndex(I);if(late())yield;
 const uCab=V4(0,0,0,0);if(late())yield;const m=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,rough:.5,side:THREE.DoubleSide,coat:.08,grain:{tile:1,scale:1.3,bump:.10,col:.42,rough:.25},grainAt:'vec3(aLay, 0.0)',grainBy:'vec3(0.0, 0.0, 1.0)',uniforms:{uCab},head:'#ifdef attribute\nattribute float aRow; attribute vec2 aLay;\nuniform vec4 uCab; float cabG;\n#endif',move:'{ float g = clamp(uCab.x * 1.8 - 0.8 * (1.0 - aRow), 0.0, 1.0), e = g * g * (3.0 - 2.0 * g), f = atan(p.x, 0.12 - p.z); float r = length(vec2(p.x, 0.12 - p.z)), r2 = mix(1.04, r, e); p.x = r2 * sin(f); p.z = 0.12 - r2 * cos(f); p.y -= 0.16 * (1.0 - e) * (1.0 - e); cabG = smoothstep(0.0, 0.9, g) * (1.0 - smoothstep(0.0, 1.0, uCab.y)) * (1.0 - 0.80 * uCab.z * (1.0 - 0.75 * step(0.5, uAR))); on *= step(0.001, g); }',body:'{ if (!gl_FrontFacing) m.n = -m.n; float nv = dot(m.n, V), lo = clamp(fwidth(nv) * 2.5, 0.10, 0.75); if (nv < lo) m.n = normalize(m.n + V * (lo - nv)); }',last:'vOn *= cabG;'})));if(late())yield;m.name='cabinet';if(late())yield;m.frustumCulled=false;if(late())yield;set.group.add(m);if(late())yield;m.uCab=uCab;if(late())yield;return m;
 })());if(late())yield;
 const ground=(yield*FX.floor.bits(set,{body:`{ vec2 q; float k = 0.0; ${feet.slice(0,2).map((d,i)=>{const t=feet[i+2];return`{ vec2 a = vec2(${d[0].toFixed(4)}, ${d[2].toFixed(4)}), b = vec2(${t[0].toFixed(4)}, ${t[2].toFixed(4)}) - a; q = vP.xz - a; float h = clamp(dot(q, b) / dot(b, b), 0.0, 1.0), w = mix(0.011, 0.034, h), e = length(q - b * h) / w; k = max(k, exp(-e * e) * mix(0.75, 0.0, h)); }`;}).join(' ')} c *= 1.0 - k; }`,r:1.6,y:-.7375,col:'#8a6242',rough:.34,gloss:1.2,grain:{tile:1,scale:.9,bump:.2,col:.5,rough:.3},shade:(x,z)=>{const r=Math.hypot(x,z-.12),f=Math.abs(Math.atan2(x,.12-z)),k=Math.max(0,Math.min(1,(H.R-.05-r)/.25)),s_=k*k*(3-2*k),side=st(1.35,2.0,f),in_=s_+(1-s_)*side,left=Math.max(0,Math.min(1,(x+.85-.35*z)/.7));return[.12+.88*in_,.85*in_*left];}}));if(late())yield;ground.name='floor';if(late())yield;set.group.add(ground);if(late())yield;
 const nn=D.near.length/4;if(late())yield;const near=FX.beads(set,nn,{rough:.38,coat:.35,minPx:.4,order:3,uniforms:{uTell},head:'#ifdef attribute\nuniform vec4 uTell;\n#endif',move:'{ vec3 fm = iAux.yzw * iAux.yzw; vec3 far = col * (fm * 1.9 + 0.10); col = mix(far, mix(col, far, 0.30), uTell.x); shade = 1.0; }'});if(late())yield;near.name='atoms';if(late())yield;near.at.iPos.set(D.near);if(late())yield;near.at.iCol.set(D.nearCol);if(late())yield;near.at.iAux.set(D.nearFam);if(late())yield;set.group.add(near);if(late())yield;
 const he=(n,o)=>MOL.hero(K,set,n,o);if(late())yield;const three=['limonene','bap','caffeine'].map(n=>[he(n),J.three[n],ids[n]]);if(late())yield;const two=['des','zea'].map(n=>[he(n),J.pair[n],ids[n]]);if(late())yield;const F4=EXPO.clot;if(late())yield;const four=[['heparin5','heparin',S.called('calcium heparin')],['ee','ee',S.called('Contraceptives, Oral, Combined')],['dye','dye',ids.dye],['clobazam','clobazam',ids.clobazam]].map(([n,k,i])=>[he(n),J.four[k],i]);if(late())yield;
 const haze=A.glow(5,{light:1,fall:2.2});if(late())yield;haze.name='haze';if(late())yield;for(let i=0;i<5;i++){if(late())yield;const k=i/4*2-1;haze.put(i,-.62*k,.60*k,-.35,.62,'#ffe2b8',.055);}if(late())yield;haze.sent();if(late())yield;
 const SIX=[['atrazine',-.42,.20,.105],['acetaminophen',-.29,-.15,.095],['mercury',-.09,.22,.062],['capsaicin',.13,-.17,.15],['estradiol',.31,.20,.115],['benzo(a)pyrene',.50,-.11,.105]].map(([n,x,y,r],k)=>{const i=n[0]==='b'?ids.bap:S.called(n),m=i===ids.bap?he('bap'):MOL.model(K,set,{max:30,carbon:EXPO.fams[S.fam[i]].col});
 if(m.show)m.show(i);return{m,i,at:[x,y,.92-.10*Math.abs(x)],r,t0:[.02,.20,.43,.57,.68,.78][k]};});if(late())yield;
 const TP=18;if(late())yield;const teth=A.links(4*TP,{light:1,hot:.25,minPx:.9});if(late())yield;teth.name='tethers';if(late())yield;
 const tie=A.links(1,{light:1.2,hot:.35,minPx:1});if(late())yield;const lamp=A.glow(3,{light:1,fall:5});if(late())yield;const sh=i=>[D.shelf[4*i],D.shelf[4*i+1],D.shelf[4*i+2]];if(late())yield;const ne=i=>[D.net[4*i],D.net[4*i+1],D.net[4*i+2]];if(late())yield;const cl=i=>[D.cloud[4*i],D.cloud[4*i+1],D.cloud[4*i+2]];if(late())yield;
 const cen=g=>{const p=[0,0,0];let n=0;for(let i=0;i<S.NN;i++)if(S.comm[i]===g){const q=ne(i);for(let c=0;c<3;c++)p[c]+=q[c];n++;}return p.map(v=>v/n);};if(late())yield;const mid=G3.map(cen);if(late())yield;const ck=(yield*(function*(){const p=[0,0,0];if(late())yield;for(const i of F4.members){if(late())yield;yield*inTurn(ne(i),function*(v,c){p[c]+=v/F4.members.length;});}if(late())yield;return p;})());if(late())yield;const ck4=four.map(f=>ne(f[2]));if(late())yield;const FC4=['#5fd6c2','#ff9ec4','#ffc45c','#9aa8ff'];if(late())yield;const now={sh:0,ne:0};if(late())yield;const bp=D.bap;if(late())yield;const bf=Math.atan2(bp[0],.12-bp[2])*57.2958;if(late())yield;const _a=[0,0,0];if(late())yield;const _b=[0,0,0];if(late())yield;const _c=[0,0,0];if(late())yield;
 const mood={top:'#15130f',low:'#0a0908',pool:'#3d372f',size:.95,up:.1};if(late())yield;const mLive=FX.moodOf(mood);if(late())yield;const mWarm=mLive.slice();if(late())yield;const mNight=FX.moodOf({top:'#090d17',low:'#04060a',pool:'#18263c',size:.85,up:.0}).slice();if(late())yield;
 const NEAR=48;if(late())yield;const own=MOL.model(K,set,{max:160});if(late())yield;const ownT=A.links(NEAR+1,{light:1.1,hot:.3,minPx:.9});if(late())yield;const ownD=A.glow(NEAR+2,{light:1,fall:4});if(late())yield;const pk={sub:-1,L:[],at:[0,0,0]};if(late())yield;ownT.name='its threads';if(late())yield;ownD.name='its places';if(late())yield;ownT.visible=ownD.visible=false;if(late())yield;
 function drawOwn(k,t){
 const i=pk.sub,inNet=now.ne>.5,on=i>=0&&k>.001&&(inNet?i<NN:now.sh>.5);own.group.visible=ownT.visible=ownD.visible=on;if(!on)return;const p=inNet?ne(i):sh(i),at=pk.at,L=inNet?pk.L:[];
 if(inNet){at[0]=.72*p[0];at[1]=Math.min(.62,p[1]+.24);at[2]=Math.max(.55,p[2]+.25);}else{at[0]=.55*p[0];at[1]=.7*p[1]+.05;at[2]=.30;}
 own.tumble(t);own.put(at[0],at[1],at[2],.15*Math.min(1.6,Math.max(1,Math.sqrt(own.r/4.5))),k);ownT.put(0,p,at,.0012,C.thread,.8*k);ownD.put(0,p[0],p[1],p[2],.035,C.thread,.8*k);ownD.put(1,at[0],at[1],at[2],.30,C.thread,(own.has? .10:.5)*k);
 for(let j=0;j<NEAR;j++){const q=j<L.length?ne(L[j]):p;ownT.put(j+1,p,q,.0010,C.thread,j<L.length? .75*k:0);ownD.put(j+2,q[0],q[1],q[2],.018,C.thread,j<L.length? .7*k:0);}ownT.sent();ownD.sent();
 }
 const bayAt=Object.fromEntries(D.bays.map(([a,b,k])=>['bay'+k,()=>[H.R*Math.sin((a+b)/2)*.97,H.Y0+.10,.12-H.R*Math.cos((a+b)/2)*.97]]));if(late())yield;
 const go=(h,a,b,e,r0,r1,on)=>h.put(mix(a[0],b[0],e),mix(a[1],b[1],e)+.12*e*(1-e),mix(a[2],b[2],e)+.3*e*(1-e),mix(r0,r1,e),on);if(late())yield;
 const own_={D,near,now,
 show(V){pk.sub=V&&V.sub>=0?V.sub:-1;pk.L=pk.sub>=0&&pk.sub<NN?S.partners(pk.sub,NEAR).map(q=>q[0]):[];if(pk.sub>=0)own.show(pk.sub);if(V&&V.grp>=0)uPick.value.x=V.grp;},
 pick:rc=>(now.ne>.98?A.nearest(rc,NN,D.net,4,.008):now.ne<.02&&now.sh>.98?A.nearest(rc,N,D.shelf,4,.009):-1),pos:i=>(now.ne>.5?ne(i):sh(i)),get ownAt(){return pk.at;},mid:g=>cen(g)};if(late())yield;
 return Object.assign(set,{
 params:{hall_in:0,hall_shelf:0,hall_close:0,hall_bap:0,hall_pair:0,hall_links:0,hall_net:0,hall_comm:0,hall_g0:0,hall_g1:0,hall_g2:0,hall_clot:0,hall_four:0,hall_mine:0,hall_grp:0,hall_kinds:0},
 mood,
 update(Q,t){
 uHall.value.set(Q.hall_shelf,Q.hall_net,Q.hall_in,Q.hall_comm);uMore.value.set(Q.hall_g0,Q.hall_g1,Q.hall_g2,st(0,1,Q.hall_clot));uTell.value.set(Q.hall_close,Q.hall_links,Q.hall_kinds*(1-st(0,.25,Q.hall_shelf)),0);now.sh=Q.hall_shelf;now.ne=Q.hall_net;{const m=Math.max(st(.05,.8,Q.hall_net),.8*st(0,.8,Q.hall_links));for(let i=0;i<11;i++)mLive[i]=mWarm[i]+(mNight[i]-mWarm[i])*m;}uPick.value.y=Q.hall_grp;uPick.value.z=Q.hall_mine;drawOwn(Q.hall_mine,t);
 cab.visible=Q.hall_shelf>.02&&Q.hall_net<.62;cab.uCab.value.x=Q.hall_net>0?1:st(0,.62,Q.hall_shelf);cab.uCab.value.y=clamp(Q.hall_net/.62);cab.uCab.value.z=st(0,.7,Q.hall_links);
 {const gone=Math.max(.85*st(0,.7,Q.hall_links),st(.10,.55,Q.hall_net),1-st(.0,.45,Q.hall_shelf));ground.visible=gone<.995;ground.material.uniforms.uMore.value.w=gone;}near.visible=Q.hall_close>.001&&Q.hall_net<.01;near.children[0]&&(near.children[0].visible=near.visible);
 L.visible=Q.hall_links>.001&&Q.hall_net>.01;bow.visible=Q.hall_links>.001&&Q.hall_net<.98;
 {const h=st(.1,.7,Q.hall_in)*(1-st(0,.5,Q.hall_shelf));haze.visible=h>.01;haze.material.uniforms.uLine.value.x=h;}
 const e3=st(.05,.55,Q.hall_in),gone=1-st(.55,.8,Q.hall_in),back=st(0,1,Q.hall_bap);three.forEach(([h,j,i],k)=>{const mine=k===1&&back>0;if(mine){go(h,bp,J.bap.at,back,.012,J.bap.r,Math.min(1,back*12));h.tumble(t,1);}else{go(h,j.at,cl(i),e3,j.r,.012,Q.hall_shelf>.001?0:gone);h.tumble(t);}});
 {const home=st(0,.30,Q.hall_shelf),any=Q.hall_kinds>.001&&home<1;for(let k=0;k<6;k++){const s=SIX[k],e=any?st(s.t0-.04,s.t0+.20,Q.hall_kinds):0,p=cl(s.i),q=sh(s.i),a=s.at;s.m.tumble(t+9*k,1.3);s.m.put(mix(mix(p[0],a[0],e),q[0],home),mix(mix(p[1],a[1],e),q[1],home),mix(mix(p[2],a[2],e),q[2],home),mix(s.r,.012,home),any?e*(1-st(.85,1,home)):0);}}
 const w=st(0,1,Q.hall_pair),wt=st(.55,1,Q.hall_pair);two.forEach(([h,j,i])=>{go(h,sh(i),j.at,w,.012,j.r,Math.min(1,10*w));h.tumble(t);});tie.visible=w>.001;if(tie.visible){const a=two[0][0].mesh.position,b=two[1][0].mesh.position;_a[0]=a.x;_a[1]=a.y;_a[2]=a.z;_b[0]=b.x;_b[1]=b.y;_b[2]=b.z;tie.put(0,_a,_b,mix(.0008,.004,w),C.thread,.6+.4*w);tie.sent();}
 const f=st(0,1,Q.hall_four);four.forEach(([h,j,i],k)=>{const e=st(.12*k,.64+.12*k,Q.hall_four);go(h,ne(i),j.at,e,.012,j.r,Math.min(1,10*e));h.tumble(t);const m=h.mesh.position,q=ck4[k];_a[0]=m.x;_a[1]=m.y;_a[2]=m.z;for(let n=0;n<TP;n++){for(let c=0;c<2;c++){const f=(n+c)/TP,o=c?_b:_c,up=1-Math.pow(1-f,1.7),out_=Math.pow(f,1.9);o[0]=mix(q[0],_a[0],out_);o[1]=mix(q[1],_a[1],up);o[2]=mix(q[2],_a[2],.5*(up+out_));}teth.put(k*TP+n,_c,_b,.0013,FC4[k],e>.02? .85*e:0);}});teth.visible=Q.hall_four>.001;if(teth.visible)teth.sent();
 lamp.visible=back>.001;if(lamp.visible){const m=three[1][0].mesh.position;lamp.put(0,m.x,m.y,m.z,.5*back,C.bap,.22*back);lamp.sent();}
 },
 anchors:{...bayAt,core:()=>[0,0,0],bap:()=>J.bap.at,...Object.fromEntries(SIX.map((s,k)=>['kind'+k,()=>[s.at[0]-.055,s.at[1]-.78*s.r-.02,s.at[2]]])),g0:()=>[mid[0][0],mid[0][1]+.12,mid[0][2]],g1:()=>[mid[1][0],mid[1][1]+.12,mid[1][2]],g2:()=>[mid[2][0],mid[2][1]+.12,mid[2][2]],clot:()=>ck,heparin:()=>[J.four.heparin.at[0],J.four.heparin.at[1]+.22,.2],ee:()=>[J.four.ee.at[0],J.four.ee.at[1]+.17,.2],dye:()=>[J.four.dye.at[0],J.four.dye.at[1]+.18,.2],clobazam:()=>[J.four.clobazam.at[0],J.four.clobazam.at[1]+.16,.2]},
 labels:[],
 cam:{default:[0,8,2.95,0,0,0],three:J.three.view,cloud:[10,8,2.35,0,0,0],deep:[38,1,1.75,-.10,.02,-.20],kinds:[6,4,2.15,-.06,.0,.86],wall:[0,7,2.75,0,0,0],weave:[-30,13,3.15,.02,-.02,-.05],fournear:[-13,-3,3.0,-.10,.17,0],close:[-bf+10,4,.36,bp[0]*.995,bp[1],bp[2]],bap:J.bap.view,pair:J.pair.view,net:[-8,8,3.45,0,-.24,0],groups:[6,12,2.9,0,-.12,0],g0:[-42,22,1.9,-.40,-.17,-.28],g1:[38,3,1.9,.16,-.20,-.22],g2:[58,4,1.95,.20,.05,.08],clot:[24,5,2.45,.5*ck[0],.6*ck[1],.5*ck[2]],four:J.four.view},
 controls:[{key:'view',label:T('ctl.view'),options:[['wall',T('ctl.hall.wall')],['net',T('ctl.hall.net')],['cloud',T('ctl.hall.cloud')]]},{key:'tone',label:T('ctl.hall.tone'),when:c=>c.view==='net',options:[['groups',T('ctl.hall.groups')],['make',T('ctl.hall.make')]]}],
 explore(c){const v=c.view,net=v==='net'?1:0;return{hall_in:1,hall_shelf:v==='cloud'?0:1,hall_close:0,hall_bap:0,hall_pair:0,hall_links:net,hall_net:net,hall_comm:net&&c.tone==='groups'?1:0,hall_g0:0,hall_g1:0,hall_g2:0,hall_clot:0,hall_four:0,hall_mine:0,hall_grp:0,hall_kinds:0};},
 api:()=>own_,
 });
});
SETS.hall.prep=ms=>HALL.prep(ms);
SETS.hall.heavy=true;
SETS.hall.fit={pair:[0,0,.40,-.20,0,0],wall:[0,0,.75,-.30,0,0],net:[0,0,.75,-.24,0,0],g0:[0,0,.35,-.32,0,0],g1:[0,0,.25,-.16,0,0],g2:[0,0,.25,-.12,0,0],four:[0,0,.85,-.22,0,0]};
SETS.hall.narrow={wall:1.25,net:1.15,four:1.25};
SETS.entry=inSlices(function*(K){
 const set=K.newSet('entry');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const M=MODELS.meta('entry');if(late())yield;const geo=n=>MODELS.geo('entry',n);if(late())yield;const g3=()=>new THREE.Group();if(late())yield;const V=(...a)=>new THREE.Vector3(...a);if(late())yield;const V4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;const F1=v=>({value:v});if(late())yield;const PI=Math.PI;if(late())yield;
 const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const clamp=x=>Math.max(0,Math.min(1,x));if(late())yield;const quat=o=>new THREE.Quaternion(...o.q);if(late())yield;const rgb=c=>{const v=FX.lin(c);return`vec3(${v.map(x=>x.toFixed(4)).join(', ')})`;};if(late())yield;
 const root=A.root;if(late())yield;const YM=13;if(late())yield;const R=MOL.info('bap').r/10;if(late())yield;const K0=J.bap.r/R;if(late())yield;const K1=.13;if(late())yield;const KG=.018;if(late())yield;
 let sd=11;if(late())yield;const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;
 const EDGE='vOn *= uVis * (1.0 - smoothstep(0.88, 1.13, length(vP * vec3(0.94, 1.0, 1.0))));';if(late())yield;
 function solid(g,parent,o={}){
 const uVis=F1(1),e=new THREE.Mesh(g,FX.solid(set,Object.assign({geo:g,wrap:.22,grain:{tile:5,scale:1.05,bump:.10,col:.05,rough:.1}},o,{uniforms:Object.assign({uVis},o.uniforms),head:'uniform float uVis;\n'+(o.head||''),last:(o.last||'')+EDGE})));
 e.frustumCulled=false;(parent||root).add(e);e.vis=v=>{uVis.value=v;e.visible=v>.004;};return e;
 }
 const uBoth=F1(1);if(late())yield;const LIGHTS={uniforms:{uBoth},head:'#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform float uBoth;\n',move:'vBake.xy = mix(aKind.xy / 255.0, vBake.xy, uBoth);'};if(late())yield;
 const skin=g3();if(late())yield;root.add(skin);if(late())yield;skin.position.y=YM;if(late())yield;
 const uGo=V4(0,0,0,0);if(late())yield;const uRoll=V4(0,0,0,0);if(late())yield;const WAVE='float sRoll(vec2 q, float t) { return 0.42 * sin(0.34 * q.x + 0.21 * q.y + 0.42 * t) + 0.26 * sin(0.47 * q.x - 0.31 * q.y - 0.33 * t + 1.7) - 0.020 * q.x * q.x - 0.012 * (q.y + 2.0) * (q.y + 2.0); }\n';if(late())yield;
 const roll=(x,z,t)=>.42*Math.sin(.34*x+.21*z+.42*t)+.26*Math.sin(.47*x-.31*z-.33*t+1.7)-.020*x*x-.012*(z+2)*(z+2);if(late())yield;
 const PUSH='{ vec3 e = vP - uGo.xyz; float l = max(length(e), 1e-4), w = uGo.w * exp(-pow(l / (uGo.w * 1.9 + 1e-4), 2.0)); vP += e / l * w * 1.25; }\n';if(late())yield;
 const SK=MODELS.meta('entry_skin');if(late())yield;const KIND='#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform vec4 uGo, uRoll;\n'+WAVE;if(late())yield;const sheet=(n,o)=>{const e=solid(MODELS.geo('entry_skin',n),skin,Object.assign({uniforms:{uGo,uRoll},head:KIND,last:PUSH},o));e.frustumCulled=false;return e;};if(late())yield;const ZF=SK.front;if(late())yield;
 const FAT={rough:.42,wrap:.30,coat:.12,grain:undefined,move:`{ float t = uRoll.x, u = aKind.x / 255.0, h = 6.2832 * aKind.y / 255.0, g = 6.2832 * aKind.z / 255.0; p.y += sRoll(p.xz, t) + 0.07 * sin(1.3 * t + h); p.x += 0.05 * sin(0.9 * t + g) + u * u * 0.17 * sin(1.5 * t + h + 2.5 * u); p.z += 0.05 * cos(1.1 * t + h) + u * u * 0.13 * cos(1.2 * t + g + 2.0 * u); }`};if(late())yield;
 const up1=sheet('up',FAT);if(late())yield;const low1=sheet('low',FAT);if(late())yield;const pro=sheet('pro',{rough:.5,wrap:.25,grain:{tile:5,scale:.8,bump:.10,col:.05},move:`{ vec2 c = p.z < -3.4 && p.x > -1.9 ? vec2(${SK.pro[2].join(', ')}) : p.x < 0.0 ? vec2(${SK.pro[0].join(', ')}) : vec2(${SK.pro[1].join(', ')}); p.y += sRoll(c, uRoll.x); }`.replace(/(vec2\()(-?[\d.]+), (-?[\d.]+)/g,(m,a,x,z)=>`${a}${(+x).toFixed(2)}, ${(+z).toFixed(2)}`)});if(late())yield;
 const _q=new THREE.Quaternion();if(late())yield;const _q2=new THREE.Quaternion();if(late())yield;const _e=new THREE.Euler();if(late())yield;
 const wide=[];if(late())yield;for(let j=0;j<27;j++){if(late())yield;for(let i=0;i<43;i++){if(late8())yield;const x=(i-21)*.80+(j%2)*.40+.2*(rnd()-.5),z=ZF-j*.74+.2*(rnd()-.5);if(Math.hypot(x,z+1)<13.2&&x*x/95+(z+2.2)*(z+2.2)/62>=1)wide.push([x,z]);}}if(late())yield;
 const uSea=F1(1);if(late())yield;const sea=A.beads(wide.length,{rough:.5,wrap:.3,uniforms:{uRoll,uSea},head:'uniform vec4 uRoll; uniform float uSea;\n#ifdef attribute\n'+WAVE+'#endif\n',move:'{ float h = iAux.y * 6.2832; P.y += sRoll(P.xz, uRoll.x) + 0.12 * sin(1.7 * uRoll.x * (0.6 + 0.8 * iAux.y) + h); col *= 0.86 + 0.28 * iAux.z; }',last:'vOn *= uSea * (1.0 - smoothstep(0.80, 1.10, length(vP)));'},skin);if(late())yield;
 yield*inTurn(wide,function*(q,i){sea.put(i,q[0],2.02,q[1],.47,'#7c93ab',0);sea.at.iAux[4*i+1]=255*rnd();sea.at.iAux[4*i+2]=255*rnd();});sea.sent();if(late())yield;
 const ha=solid(geo('ha'),root,LIGHTS);if(late())yield;const hb=solid(geo('hb'),root,LIGHTS);if(late())yield;const xap=solid(geo('xap'),root,LIGHTS);if(late())yield;
 const uCut=V4(.02,.06,.04,0);if(late())yield;const uTouch=F1(0);if(late())yield;const CUT='uniform vec4 uCut; varying vec3 vNm; bool cutAway(vec3 p) { vec2 d = p.xy - uCut.xy; float q = dot(d, d); return q < uCut.w * uCut.w && p.z > uCut.z + 0.10 * q; }\n';if(late())yield;const TOUCH={uTouch,uBap:{value:V(...M.hold.bap.p)}};if(late())yield;const WARM=`m.emi += ${rgb(C.bap)} * (uTouch * exp(-3.2 * dot(vNm - uBap, vNm - uBap)));`;if(late())yield;
 const vol=(yield*(function*(){const n=M.vol.n;if(late())yield;const t=new THREE.Data3DTexture(MODELS.arr('entry','cut').slice(),n[0],n[1],n[2]);if(late())yield;t.format=THREE.RedFormat;if(late())yield;t.minFilter=t.magFilter=THREE.LinearFilter;if(late())yield;t.unpackAlignment=1;if(late())yield;t.needsUpdate=true;if(late())yield;return t;})());if(late())yield;
 const core=g3();if(late())yield;root.add(core);if(late())yield;
 const uArm=F1(0);if(late())yield;const uOld=F1(1);if(late())yield;const uNew=F1(1);if(late())yield;const ahr=solid(geo('ahr'),core,{uniforms:Object.assign({uBoth,uCut,uArm,uOld},TOUCH),head:LIGHTS.head+CUT+'uniform float uTouch, uArm, uOld; uniform vec3 uBap;\n',move:LIGHTS.move+' { vec3 d = p - uBap; vec3 r = d - vec3(1.95, 1.92, -0.42); d -= r * uArm * smoothstep(-0.1, 0.5, dot(r, vec3(0.96, 0.26, -0.06))) * smoothstep(0.72, 0.86, dot(normalize(d), vec3(0.853, 0.472, -0.221))); p = uBap + d * uOld; } vNm = p;',body:'if (cutAway(vNm)) discard; '+WARM});if(late())yield;
 const bowl=(yield*(function*(){const NA=72;if(late())yield;const NR=22;if(late())yield;const NH=9;if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;for(let i=0;i<=NR+NH;i++){if(late())yield;for(let j=0;j<NA;j++){if(late8())yield;const a=j/NA*2*PI,r=Math.min(1,i/NR),h=Math.max(0,i-NR)/NH;P.push(r*Math.cos(a),r*Math.sin(a),h);if(i<NR+NH){const o=i*NA+j,q=i*NA+(j+1)%NA;I.push(o,o+NA,q,q,o+NA,q+NA);}}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setIndex(I);if(late())yield;
 return solid(g,core,{col:'#ffffff',rough:.58,wrap:.25,grain:{tile:2,scale:.9,bump:.18,col:.10,rough:.1},uniforms:Object.assign({uCut,uVol:{value:vol},uLo:{value:V(...M.vol.lo)},uSz:{value:V(...M.vol.n.map(n=>n*M.vol.h))}},TOUCH),head:CUT+'uniform highp sampler3D uVol; uniform vec3 uLo, uSz, uBap; uniform float uTouch;\n',
 move:'{ vec3 u = p; float w = uCut.w, z0 = uCut.z + 0.10 * w * w * dot(u.xy, u.xy); p = vec3(uCut.xy + u.xy * w, mix(z0, 2.28, u.z)); n = u.z > 0.0 ? vec3(-u.xy, 0.0) : normalize(vec3(-0.20 * w * u.xy, 1.0)); vNm = p; }',grainAt:'p',
 body:`{ float v = texture(uVol, (vNm - uLo) / uSz).r * 255.0; if (v < 104.0) discard; float in1 = smoothstep(118.0, 146.0, v), deep = smoothstep(150.0, 250.0, v); m.col = mix(${rgb('#3b9a8d')}, mix(${rgb('#6bb3a4')}, ${rgb('#9bd0bd')}, deep), in1); float well = smoothstep(0.30, 1.10, length((vNm - uBap) * vec3(1.0, 1.0, 0.7))); m.open = 0.42 + 0.40 * well; m.sun = (0.50 + 0.35 * smoothstep(-0.5, 0.7, dot(m.n, uKey))) * (0.45 + 0.55 * well); ${WARM} }`});})());if(late())yield;
 const nuc=g3();if(late())yield;root.add(nuc);if(late())yield;const HOME=V(2.5,-4.8,0);if(late())yield;const TILT=-28*PI/180;if(late())yield;
 const uPol=V4(0,0,0,0);if(late())yield;const uPolX=V4(1,0,0,1);if(late())yield;const uPolY=V4(0,1,0,0);if(late())yield;const uWave=V4(0,1,0,0);if(late())yield;const uSq=F1(0);if(late())yield;
 const BEND={uniforms:{uPol,uPolX,uPolY,uWave,uSq},head:'uniform vec4 uPol, uPolX, uPolY, uWave; uniform float uSq; varying float vS;\n',move:'\n#ifdef FX_COPY\nat.yz *= 1.0 - uSq;\n#endif\n',
 last:'{ float s = dot(vP - uPol.xyz, uPolX.xyz), w = uPolX.w, q = sqrt(s * s + 0.09 * w * w), h = uPolY.w * exp(-(q - 0.3 * w) / w); vP += uPolY.xyz * h; vN = normalize(vN + uPolX.xyz * (h / w * s / q * dot(vN, uPolY.xyz))); vS = (s - uWave.x) / uWave.y; }\n',body:`m.emi += ${rgb(C.bap)} * (uWave.z * exp2(-vS * vS));`};if(late())yield;
 const DN=(o={})=>Object.assign({grain:{tile:5,scale:.8,bump:.15,col:.06},wrap:.25},BEND,o);if(late())yield;
 const uMore1=F1(1);if(late())yield;const HINGE=M.grip.hinge;if(late())yield;const ahrd=solid(geo('ahrd'),root,{uniforms:Object.assign({uBoth,uCut,uMore1,uNew,uBackQ:{value:V4(...M.grip.back.q).value},uBackP:{value:V(...M.grip.back.p)}},TOUCH),head:LIGHTS.head+CUT+'uniform float uTouch, uMore1, uNew; uniform vec3 uBap, uBackP; uniform vec4 uBackQ; varying float vMore;\n',
 move:LIGHTS.move+` { float e = aKind.z / 255.0, k = mix(1.0, uMore1, e); vNm = fxTurn(uBackQ, p) + uBackP; vMore = k; p = mix(p, ${`vec3(${HINGE.map(x=>x.toFixed(3)).join(', ')})`}, uMore1 < 0.004 ? e : 0.35 * (1.0 - k)); p = mix(vec3(${M.grip.bap.p.map(x=>x.toFixed(3)).join(', ')}), p, uNew); }`,last:'vOn *= vMore;',body:'if (cutAway(vNm)) discard; '+WARM});if(late())yield;const arnt=solid(geo('arnt'),root,LIGHTS);if(late())yield;const dnc=solid(geo('dnc'),nuc,DN({uniforms:Object.assign({uBoth},BEND.uniforms),head:BEND.head+LIGHTS.head,move:LIGHTS.move}));if(late())yield;
 const PIECES=41;if(late())yield;const NEAR=3;if(late())yield;const chain=(yield*(function*(){
 const L=[];if(late())yield;for(const[w,s]of[['up',1],['down',-1]]){if(late())yield;
 const q=quat(M.grip[w]),p=V(...M.grip[w].p),z=V(),to=V(),turn=new THREE.Quaternion();let first=true;
 for(let i=0;i<PIECES;i++){if(late8())yield;
 z.set(0,0,1).applyQuaternion(q);to.set(Math.sign(z.x),0,0);const an=z.angleTo(to);if(an>1e-4&&!first){const ax=V().crossVectors(z,to).normalize();turn.setFromAxisAngle(ax,Math.min(an,5.5*PI/180));q.premultiply(turn);z.set(0,0,1).applyQuaternion(q);}
 if(s<0&&!first)p.addScaledVector(z,-M.grip.unit);L.push([i,p.x,p.y,p.z,q.x,q.y,q.z,q.w]);if(s>0)p.addScaledVector(z,M.grip.unit);first=false;
 }
 }if(late())yield;return L.sort((a,b)=>a[0]-b[0]);})());if(late())yield;
 const uFar=F1(-1);if(late())yield;const strand=(name,L)=>{const g=FX.inst(geo(name),L.length),e=solid(g,nuc,DN(name==='dna'?{}:{uniforms:Object.assign({uFar},BEND.uniforms),head:BEND.head+'uniform float uFar;\n',move:BEND.move+'if (iTint.a * 255.0 < uFar) on = 0.0;'}));L.forEach((l,i)=>{g.attributes.iPos.array.set([l[1],l[2],l[3],1],4*i);g.attributes.iQuat.array.set(l.slice(4),4*i);g.attributes.iTint.array[4*i+3]=l[0];});return e;};if(late())yield;
 const dnaA=strand('dna',chain.slice(0,2*NEAR));if(late())yield;const cords=chain.filter(l=>Math.abs(l[1]+V(0,0,M.grip.unit/2).applyQuaternion(_q.set(l[4],l[5],l[6],l[7])).x-24)<28.5);if(late())yield;const dnaB=strand('dnaf',cords);if(late())yield;
 const read=g3();if(late())yield;nuc.add(read);if(late())yield;read.rotation.x=PI;if(late())yield;const pol=solid(geo('pol'),read,{grain:{tile:5,scale:.55,bump:.14,col:.06,rough:.1}});if(late())yield;
 const NR=78;if(late())yield;const uRna=V4(0,0,0,0);if(late())yield;const rna=A.beads(2*NR,{rough:.5,wrap:.3,uniforms:{uRna},head:'uniform vec4 uRna;\n',move:`
{ float i = P.x, s = uRna.x - i, side = P.y, t = uRna.y; on = s > 0.0 ? 1.0 : 0.0; float a = 0.50 * max(s, 0.0), g = min(a / 3.0, 1.0);
vec3 q = vec3(-2.5, 0.5, -2.8) + vec3(-0.25, 0.15, -1.0) * a * exp(-a * 0.05) + g * vec3(0.9 * sin(0.62 * a + 0.8 * t) + 0.12 * a, 1.0 * sin(0.45 * a - 0.6 * t + 1.0) + 0.24 * a, 0.8 * sin(0.38 * a + 0.5 * t));
float w = 1.9 * i; P = q + side * 0.34 * vec3(cos(w), sin(w), 0.4 * sin(1.7 * w)); r *= smoothstep(0.0, 2.0, s) * uRna.z; }`},read);if(late())yield;
 for(let i=0;i<NR;i++){if(late())yield;rna.put(2*i,i,0,0,.27,'#e08aa0',0);rna.put(2*i+1,i,1,0,.21,'#f2cfd2',0);}if(late())yield;rna.sent();if(late())yield;
 const many=(name,L,parent,o={})=>{const g=FX.inst(o.g||geo(name),L.length),e=solid(g,parent,Object.assign({grain:undefined,wrap:.4,rough:.82,uniforms:{uRoll},head:'uniform vec4 uRoll;\n',move:'{ float h = fract(sin(dot(iPos.xyz, vec3(12.99, 78.23, 37.7))) * 43758.5) * 6.2832, t = uRoll.x; at.xyz += 0.22 * vec3(sin(0.7 * t + h), sin(0.6 * t + 2.3 * h), cos(0.5 * t + 3.1 * h)); vec3 a = vec3(sin(0.23 * t + h), cos(0.19 * t + 2.0 * h), sin(0.17 * t + 3.0 * h)) * 0.10; q = normalize(vec4(q.xyz + a, q.w)); }'},o)),P=g.attributes.iPos.array,Q=g.attributes.iQuat.array;L.forEach((l,i)=>{P.set([l[0],l[1],l[2],l[7]||1],4*i);Q.set(l.slice(3,7),4*i);});return e;};if(late())yield;
 const crowd=Object.entries(M.crowd.at).filter(([k,L])=>L.length).map(([k,L])=>many(k,L,root));if(late())yield;const DUSK={col:'#a295cc'};if(late())yield;const NUCS=[[-5.4,4.4,-7.6,.30,.52,.10,.79],[6.0,5.4,-8.2,-.36,.20,.62,.67],[5.2,-5.2,-7.8,.62,-.25,.20,.72],[-6.4,-5.4,-8.6,.1,.68,-.5,.52],[.6,7.2,-9.4,.5,.1,.7,.5],[1.2,-8.2,-10,-.2,.6,.3,.7]];if(late())yield;
 const under=(yield*(function*(){const L=[];if(late())yield;for(let i=0;L.length<46&&i<4000;i++){if(late())yield;const x=22*(rnd()-.5),y=-6.4-8*rnd(),z=2.5-11*rnd(),s=.62+.5*rnd();if(Math.hypot(x+.4,.7*(z-2.4))<3.4||L.some(l=>Math.hypot(l[0]-x,l[1]-y,l[2]-z)<4.0*(s+l[7])/1.7))continue;_q.set(rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5).normalize();L.push([x,y,z,_q.x,_q.y,_q.z,_q.w,s]);}if(late())yield;return many('eno',L,skin,{g:MODELS.geo('entry_gate','eno'),col:'#9fd0c4'});})());if(late())yield;
 const crowd2=[many('nuc',NUCS,nuc,{g:MODELS.geo('genome','nuc')})].concat(Object.entries(M.nucleus.at).filter(([k,L])=>L.length&&k!=='nuc').map(([k,L])=>many(k,L,nuc,DUSK)));if(late())yield;
 const NM=260;if(late())yield;const motes=A.beads(NM,{rough:.4,wrap:.4,minPx:.7,uniforms:{uRoll},head:'uniform vec4 uRoll;\n',move:'{ float h = iAux.y, t = uRoll.x; P += 0.05 * vec3(sin(0.31 * t + 40.0 * h), sin(0.23 * t + 70.0 * h), cos(0.27 * t + 55.0 * h)); P.y = mod(P.y + uRoll.z + 1.1, 2.2) - 1.1; float e = 1.0 - smoothstep(0.7, 1.05, length(P)); r *= e * uRoll.w; }'},set.group);if(late())yield;
 for(let i=0;i<NM;i++){if(late())yield;const a=rnd()*6.283,y=2*rnd()-1,q=1.05*Math.cbrt(rnd()),s=Math.sqrt(1-y*y);motes.put(i,q*s*Math.cos(a),q*y,Math.min(q*s*Math.sin(a),.3*rnd())-.1,.0028+.0042*rnd()*rnd(),rnd()<.5?'#6f8f92':'#9a9377',0);motes.at.iAux[4*i+1]=255*rnd();}if(late())yield;motes.sent();if(late())yield;
 const bap=MOL.hero(K,set,'bap',{parent:root});if(late())yield;bap.mat.uniforms.uMore.value.z=.2;if(late())yield;
 const GM=MODELS.meta('entry_gate');if(late())yield;const gg=n=>MODELS.geo('entry_gate',n);if(late())yield;const gate=g3();if(late())yield;root.add(gate);if(late())yield;const uWay=F1(0);if(late())yield;const ring=many('spoke',[-67.5,-22.5,22.5,67.5].map(a=>[0,0,0,0,Math.sin(a*PI/360),0,Math.cos(a*PI/360)]),gate,{g:gg('spoke'),move:'',rough:.6,wrap:.28,grain:{tile:5,scale:.28,bump:.12,col:.05}});if(late())yield;
 const hull=solid(gg('skins'),gate,{rough:.6,wrap:.3,grain:{tile:4,scale:.45,bump:.35,col:.12,rough:.1},head:'varying vec3 vNm;\n',move:'vNm = p;',body:`{
float r = length(vNm.xz), y = vNm.y, R0 = ${(GM.seam+GM.half).toFixed(2)}, H = ${GM.half.toFixed(2)}, d, s; if (r < R0) { vec2 e = vec2(R0 - r, y); d = length(e) - H; s = atan(e.y, e.x) * H; } else { d = abs(y) - H - 1.6 * smoothstep(0.0, 24.0, r - R0); s = sign(y) * (1.5708 * H + r - R0); }
float face = smoothstep(0.80, 0.95, m.n.z) * step(abs(d), 2.12) * step(-0.06, vNm.z); vec3 hd = ${rgb('#8ea3bb')}, tl = ${rgb('#c9a868')};
float h1 = fract(sin(floor(s / 0.82) * 12.9898 + (d > 0.0 ? 3.1 : 7.7)) * 43758.5453), f = abs(fract(s / 0.82) - 0.5) * 2.0, top = 1.62 + 0.20 * h1, a = abs(d);
float tail = 0.55 + 0.45 * smoothstep(0.15, 0.75, abs(fract((s + 0.10 * sin(4.0 * d + 6.0 * h1)) / 0.41) - 0.5) * 2.0), head = smoothstep(0.0, 0.18, a - top + 0.30) * (1.0 - 0.55 * smoothstep(0.55, 1.0, f));
vec3 cut = mix(tl * tail * (0.45 + 0.55 * smoothstep(0.05, 0.60, a)), hd * (0.35 + 0.75 * head), smoothstep(top - 0.34, top - 0.18, a)); m.col = mix(hd * (d > 0.0 ? 0.80 : 0.52), cut, face); m.open = mix(m.open, 0.85, 0.7 * face); m.sun = mix(m.sun, 0.8, 0.7 * face); }`});if(late())yield;
 const held3=solid(gg('held'),root,{uniforms:LIGHTS.uniforms});if(late())yield;
 const fgs=(yield*(function*(){const A0=MODELS.arr('entry_gate','fg');if(late())yield;const n=GM.fgn;if(late())yield;const m=Math.round(.75*A0.length/3/n);if(late())yield;const SG=44;if(late())yield;const SD=3;if(late())yield;const P=[];if(late())yield;const N=[];if(late())yield;const T=[];if(late())yield;const I=[];if(late())yield;const q=V();if(late())yield;const fr0=V();if(late())yield;const a=V();if(late())yield;const b2=V();if(late())yield;const tn=V();if(late())yield;for(let k=0;k<m;k++){if(late())yield;const L=Array.from({length:n},(_,i)=>{const o=3*(k*n+i);return V(A0[o]/400,A0[o+1]/400,A0[o+2]/400);}),c=new THREE.CatmullRomCurve3(L),H=[1,2,3,4,5,6].map(j=>{const x=Math.sin(k*12.9898+j*78.233)*43758.5453;return 6.283*(x-Math.floor(x));}),len=c.getLength();fr0.set(.3,1,.2);
 const curl=(u,o)=>{const l=u*len,q=Math.min(1,5*u)*(1-.3*u),x=.40*l,y=.78*l;o.x+=q*(2.1*Math.sin(x+H[0])+.8*Math.sin(y+H[1]));o.y+=q*(2.1*Math.sin(.93*x+H[2])+.8*Math.sin(1.07*y+H[3]));o.z+=q*(2.1*Math.cos(1.05*x+H[4])+.8*Math.cos(.95*y+H[5]));};
 for(let i=0;i<=SG;i++){if(late8())yield;const u=i/SG;c.getPoint(u,q);curl(u,q);c.getPoint(Math.min(1,u+.004),tn);curl(Math.min(1,u+.004),tn);if(u>.99){c.getPoint(u-.004,a);curl(u-.004,a);tn.copy(q).sub(a).normalize();}else tn.sub(q).normalize();a.crossVectors(tn,fr0).normalize();b2.crossVectors(a,tn);fr0.copy(b2);const r=.27*(i===SG? .3:1);for(let j=0;j<SD;j++){if(late8())yield;const h=j/SD*2*PI,x=Math.cos(h),y=Math.sin(h);P.push(q.x,q.y,q.z);N.push(a.x*x+b2.x*y,a.y*x+b2.y*y,a.z*x+b2.z*y);T.push(u,(k*37%101)/101,r);if(i<SG){const o=P.length/3-1,z=o-j+(j+1)%SD;I.push(o,z,o+SD,z,z+SD,o+SD);}}}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(late())yield;g.setAttribute('aT',new THREE.Float32BufferAttribute(T,3));if(late())yield;g.setIndex(I);if(late())yield;
 return solid(g,gate,{rough:.55,wrap:.4,grain:undefined,uniforms:{uRoll,uWay},head:'#ifdef attribute\nattribute vec3 aT;\n#endif\nuniform vec4 uRoll; uniform float uWay; float vFar;\n',move:`{ float u = aT.x, h = 6.2832 * aT.y, t = uRoll.x; p += (0.4 + 2.2 * u) * u * vec3(sin(0.9 * t + h + 5.0 * u), 0.7 * sin(0.8 * t + 2.0 * h + 4.0 * u), cos(1.1 * t + 3.0 * h + 5.0 * u));
vec3 e = p - vec3(15.0, uWay, 0.0); e.y *= 0.86; float l = max(length(e), 0.01), w = max(0.0, 11.5 - l) * smoothstep(0.0, 0.12, u); w = w * (0.55 + 0.45 * smoothstep(0.0, 11.0, l)); p += normalize(e + vec3(0.4 * sin(7.0 * h), 0.0, 0.4 * cos(5.0 * h) - 0.6)) * w; p += n * aT.z; vFar = mix(0.50, 0.12, smoothstep(-4.0, 6.0, p.z)) * (1.0 - 0.3 * u); vCol.rgb = mix(${rgb('#9aa6c4')}, ${rgb('#d8d2e6')}, u) * (0.80 + 0.35 * fract(aT.y * 7.0)); vBake.xy = vec2(0.65 + 0.3 * u, 0.6 + 0.35 * u); }`,last:'vOn *= vFar;'});})());if(late())yield;
 const TS=.0085;if(late())yield;const uThr=V4(0,1,1,0);if(late())yield;const thread=(yield*(function*(){
 const T=MODELS.meta('genome').thread;if(late())yield;const G=new THREE.Group();if(late())yield;const SWAY='float t = uThr.x, a = iTint.a; vec3 w = at.xyz; at.x += 1.1 * sin(0.42 * t + 0.021 * w.y + 0.016 * w.z) * smoothstep(20.0, 90.0, abs(w.y) - w.z); at.z += 0.9 * cos(0.35 * t + 0.024 * w.y + 0.013 * w.x) * smoothstep(20.0, 90.0, abs(w.y) - w.z);';if(late())yield;
 const lay=(name,L,far,bare)=>{const g=FX.inst(MODELS.geo('genome',name),L.length),uIn=F1(1),e=new THREE.Mesh(g,FX.solid(set,{geo:g,rough:far? .8:.5,wrap:far? .4:.28,grain:far?undefined:{tile:5,scale:.9,bump:.10,col:.05},uniforms:{uThr,uIn},head:'uniform vec4 uThr; uniform float uIn;\n',move:`{ ${SWAY} ${far?'':'if (a > 0.5) on = uThr.y;'} }`,last:`vOn *= uIn * ${far?'0.62 * uThr.z':'1.0'} * (1.0 - smoothstep(0.84, 1.12, length(vP * vec3(0.94, 1.0, 1.0))));`})),P=g.attributes.iPos.array,Q=g.attributes.iQuat.array,C=g.attributes.iTint.array;
 L.forEach((l,i)=>{P.set([l[0],l[1],l[2],1],4*i);Q.set(l.slice(3,7),4*i);if(far)C.set([176,170,205],4*i);C[4*i+3]=i<bare?255:0;});e.frustumCulled=false;e.name='thread '+name;G.add(e);e.far=far;e.uIn=uIn;return e;};if(late())yield;
 G.parts=[lay('nuc',T.n,false,0),lay('cord',T.d,false,8),lay('nucl',T.fn,true,0),lay('cordl',T.fd,true,0)];if(late())yield;
 G.vis=(q,far=q)=>{G.visible=q>.004||far>.004;for(const e of G.parts){e.uIn.value=e.far?1:q;e.visible=(e.far?far:q)>.004;}uThr.value.z=far;};if(late())yield;return G;})());if(late())yield;
 nuc.add(thread);if(late())yield;thread.rotation.z=PI/2;if(late())yield;
 const lamp=A.glow(2,{light:1},set.group);if(late())yield;
 const TB=MODELS.meta('genome').thread;if(late())yield;const bush=[many('nucl',TB.fn.slice(0,48),root,{g:MODELS.geo('genome','nucl'),col:'#b3a9d6'}),many('cordl',TB.fd.slice(0,96),root,{g:MODELS.geo('genome','cordl'),col:'#b3a9d6'})];if(late())yield;
 const mA={top:'#0d2024',low:'#081114',pool:'#2b5a61',size:.95,up:.08};if(late())yield;const mB={top:'#12122a',low:'#090914',pool:'#3a3763',size:.95,up:.08};if(late())yield;const mood={top:'#0c1a1e',low:'#070d10',pool:'#214750',size:.85,up:.1};if(late())yield;const live=FX.moodOf(mood);if(late())yield;const liveA=FX.moodOf(mA).slice();if(late())yield;const liveB=FX.moodOf(mB).slice();if(late())yield;
 const c=V();if(late())yield;const b=V();if(late())yield;const v=V();if(late())yield;const w=V();if(late())yield;const qh=quat(M.hold.bap);if(late())yield;const ph=V(...M.hold.bap.p);if(late())yield;const qd=quat(M.grip.bap);if(late())yield;const pd=V(...M.grip.bap.p);if(late())yield;const qBack=quat(M.grip.back);if(late())yield;const pBack=V(...M.grip.back.p);if(late())yield;const qInv=qBack.clone().invert();if(late())yield;const pInv=pBack.clone().negate().applyQuaternion(qInv);if(late())yield;const qAt=new THREE.Quaternion();if(late())yield;const pAt=V();if(late())yield;const qTo=new THREE.Quaternion();if(late())yield;const pTo=V();if(late())yield;const qN=new THREE.Quaternion();if(late())yield;const qUp=new THREE.Quaternion().setFromEuler(new THREE.Euler(.25,.5,PI/2-.12));if(late())yield;const qFlat=new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25,.35,.08));if(late())yield;const qFree=new THREE.Quaternion();if(late())yield;const pocket=V();if(late())yield;const top=V();if(late())yield;const midD=V();if(late())yield;const ARN=[0,0,0];if(late())yield;const PLA=[0,0,0];if(late())yield;const tell=(o,m,x,y,z)=>{v.set(x,y,z).applyQuaternion(m.quaternion).add(m.position).sub(c).multiplyScalar(root.scale.x);o[0]=v.x;o[1]=v.y;o[2]=v.z;};if(late())yield;
 const jig=(e,t,k,a=1)=>{e.rotation.set(.020*a*Math.sin(.9*t+k),.024*a*Math.sin(.7*t+2*k),.018*a*Math.sin(1.1*t+3*k));};if(late())yield;
 const even=x=>(x<=0?0:x>=1?1:.5-Math.sin(Math.asin(1-2*x)/3));if(late())yield;
 const path=(o,x,...P)=>{const n=P.length-1,y=Math.max(0,Math.min(.99999,x))*n,i=Math.floor(y),u=y-i,a=P[Math.max(0,i-1)],p=P[i],q=P[i+1],d=P[Math.min(n,i+2)];for(const k of['x','y','z'])o[k]=.5*(2*p[k]+(q[k]-a[k])*u+(2*a[k]-5*p[k]+4*q[k]-d[k])*u*u+(3*p[k]-a[k]-3*q[k]+d[k])*u*u*u);return o;};if(late())yield;
 const ZB=ZF+.42;if(late())yield;const WAIT=V(-.9,1.7,3.3);if(late())yield;const DROP=[V(-.3,.15,ZB),V(-.3,-2.2,ZB),V(-.8,-5.4,2.6),V(-1.0,-8.4,3.3),V(WAIT.x,WAIT.y-YM,WAIT.z)];if(late())yield;const IN=[WAIT,V(-.7,1.2,3.6),V(-.1,.35,3.0),V(0,.05,1.2),V(0,0,0)];if(late())yield;
 const MIDH=V(1.1,1.9,.2);if(late())yield;const KP=.0215;if(late())yield;const KN=.088;if(late())yield;const HW=[66,50,35,22,11,1,-10,-24,-44,-72,-104].map(x=>V(x,0,0));if(late())yield;const hway=V();if(late())yield;const axis=V();if(late())yield;const vA=V();if(late())yield;const qGate=new THREE.Quaternion();if(late())yield;const qCore=new THREE.Quaternion();if(late())yield;const pCore=V();if(late())yield;const qB=new THREE.Quaternion();if(late())yield;
 return Object.assign(set,{
 params:{entry_slip:0,entry_dock:0,entry_free:0,entry_go:0,entry_grip:0,entry_on:0},mood,
 update(S,t){
 const s=S.entry_slip,d=S.entry_dock,g=S.entry_go,fr=S.entry_free,gr=S.entry_grip,o=S.entry_on,wet=1-st(.02,.14,g),inN=st(.80,.98,g);
 const down=st(.68,1,s),big=st(.03,.42,s);let k=Math.exp(mix(Math.log(K0),Math.log(K1),big));
 const ym=roll(-.3,ZB,t),lie=st(.44,.56,s)*(1-st(.64,.76,s)),edge=st(.24,.40,s);
 if(s<=0)b.set(0,6.4,0);else if(s<.66)b.set(mix(0,-.3,st(0,.3,s))+.35*Math.sin(.8*t)*lie,mix(mix(6.4,3.2,st(0,.36,s)),.15,st(.32,.56,s))+ym*st(.3,.4,s),mix(0,ZB,st(0,.3,s)));else{path(b,st(.60,1.04,s)*1.02-.02,...DROP);b.x+=.35*Math.sin(.8*t)*lie;b.y+=ym*(1-st(.7,.85,s));}
 b.y+=YM;
 c.set(mix(0,.2,big),YM+mix(6.4,.25,big),mix(0,-.6,big)).lerp(v.set(.2,.9,0),down).lerp(v.set(.1,.15,0),st(0,.30,d)).lerp(MIDH,st(0,.16,g));
 k*=mix(1,.86,down)*mix(1,1.62,st(0,.34,d));const tilt=mix(TILT,-PI/2,st(.60,.95,o));
 k=Math.exp(mix(Math.log(k),Math.log(KP),st(0,.36,g)));k=Math.exp(mix(Math.log(k),Math.log(KN),st(.80,1,g)));
 midD.set(mix(-1.3,6,st(.06,.36,o)),mix(4.1,3.0,st(.06,.36,o))*(1-st(.62,.9,o)),0);midD.x=mix(midD.x,24,st(.45,.85,o));w.copy(midD).applyAxisAngle(v.set(0,0,1),tilt).add(HOME);c.lerp(w,st(.32,1,fr));
 k=mix(k,.118,st(.05,.7,fr));k=Math.exp(mix(mix(Math.log(k),Math.log(.060),st(.06,.36,o)),Math.log(TS),st(.62,.97,o)));
 root.scale.setScalar(k);root.position.copy(c).multiplyScalar(-k);uRoll.value.set(t,k,.02*t+.9*down+.8*g,Math.max(.35,Math.min(1,2.2-5*k))*(1-st(.7,.9,o)));
 const dark=st(.18,.40,g)*(1-st(.60,.90,g)),n=st(.42,.66,g);for(let i=0;i<live.length;i++)live[i]=mix(liveA[i],liveB[i],n)*(i<9?1-.22*dark:1);
 {const q=st(.80,.98,o);f.uGain.value.set(mix(1.02+.10*dark,1.25,q),mix(1.0,.85,q),.85-.05*q,1.05);f.fog(mix(2.35,3.2,q),mix(.85,.7,q));}
 const seen=.55*st(0,.09,s)+.45*st(.05,.30,s);skin.visible=s>0&&(YM-c.y)*k<1.12&&g<.02;if(skin.visible){
 if(big<1){const ks=Math.exp(mix(Math.log(.088),Math.log(K1),big));skin.scale.setScalar(ks/k);skin.position.set(c.x+mix(0,-.2*K1,big)/k,c.y+mix(-.74,-.25*K1,big)/k,c.z+mix(-.30,.6*K1,big)/k);}else{skin.scale.setScalar(1);skin.position.set(0,YM,0);}
 const up=(YM-c.y)*k;up1.vis(up>.66?0:seen);low1.vis(seen*(1-st(.86,1.08,up)));pro.vis(seen*(1-st(.80,.98,up)));under.vis(.40*seen*st(.30,.5,s)*(1-st(.78,.87,s)));uSea.value=seen;sea.visible=s<.55;
 uGo.value.set((b.x-c.x)*k,(b.y-c.y)*k,(b.z-c.z)*k,.30*k*st(.30,.40,s)*(1-st(.80,.86,s)));}
 const come=st(.80,.87,s),held=come*(1-st(.34,.66,fr)),small=k<.081,late=fr>.34;uBoth.value=1-st(0,.4,fr)+st(.55,1,gr);const away=1.25*st(0,.62,fr);
 ha.vis(small?0:held);hb.vis(small?0:held);xap.vis(small?0:held);held3.vis(small?held:0);ahr.vis(fr>.52?0:come);uOld.value=1-.5*st(.39,.52,fr);uNew.value=.5+.5*st(.30,.45,fr);uArm.value=st(.10,.33,fr);
 if(come>0){jig(ha,t,1);jig(hb,t,1.2);jig(xap,t,4);held3.rotation.copy(ha.rotation);ha.position.set(6.5*away,5.5*away,-6*away);ha.rotation.z-=.5*away;hb.position.set(7.5*away,7*away,-7.5*away);hb.rotation.z-=.4*away;xap.position.set(-7.5*away,-4.5*away,-4.5*away);xap.rotation.z-=.6*away;}
 nuc.visible=g>.78;nuc.position.copy(HOME);{const q=1-st(0,1,fr);nuc.position.y-=9*q;nuc.position.z-=8*q;}nuc.rotation.set(0,0,tilt);
 qTo.setFromEuler(_e.set(.30*(1-gr)*(1-gr),.25*(1-st(0,1,gr)),.34*(1-st(0,1,gr))));const lift=1-st(0,.85,gr);pTo.set(-1.2*lift,3.6*lift,1.6*lift);qTo.premultiply(nuc.quaternion);pTo.applyQuaternion(nuc.quaternion).add(HOME);
 const e=st(.34,1,fr),still=1-.7*gr;qAt.copy(qBack).slerp(qTo,e);pAt.copy(pBack).lerp(pTo,e);pAt.y+=.9*Math.sin(PI*e);pAt.z+=1.5*Math.sin(PI*e);const hit=d>.44&&d<1?Math.exp(-9*(d-.44))*Math.sin(44*(d-.44)):0;
 _q.setFromEuler(_e.set((.02*Math.sin(.9*t+1)+.05*hit)*still,.024*still*Math.sin(.7*t+2),(.018*Math.sin(1.1*t+3)+.04*hit)*still));qAt.multiply(_q);core.quaternion.copy(qAt).multiply(qInv);core.position.copy(pInv).applyQuaternion(qAt).add(pAt);
 ahrd.vis(fr>.30?1-st(.66,.76,o):0);uMore1.value=st(.42,.80,fr);ahrd.quaternion.copy(qAt);ahrd.position.copy(pAt);
 arnt.vis(st(.36,.62,fr)*(1-st(.66,.76,o)));if(arnt.visible){const far=1-st(.36,1,fr);arnt.quaternion.copy(qTo).multiply(_q2.setFromEuler(_e.set(.5*far,-.7*far,.4*far))).multiply(_q);arnt.position.copy(pTo).add(v.set(-7*far,7*far,-3*far));}
 const open=st(0,.20,d)*(1-st(0,.30,fr));uCut.value.w=open>.001?2.1:0;uCut.value.z=mix(2.45,.04,open);bowl.visible=open>.001;uTouch.value=.40*st(.36,.46,d)*(1-.75*st(.50,.80,d))*(1-st(.02,.2,g));
 gate.visible=g>.10&&g<.87;if(gate.visible){const x=clamp((even(g)-.10)/.82),y=path(hway,x,...HW);const h=y.x,q=st(.10,.38,g)*(1-st(.78,.87,g));qGate.setFromEuler(_e.set(.36-.22*st(.3,.9,g),.22-.5*g,-.20+.10*g));axis.set(0,1,0).applyQuaternion(qGate);gate.quaternion.copy(qGate);gate.position.copy(MIDH).addScaledVector(axis,-h);gate.position.x-=15;ring.vis(q);hull.vis(q);fgs.vis(h<60&&h>-62?q:0);uWay.value=h;}
 if(s>=1){path(b,st(.04,.45,d),...IN);{const q=1-st(0,.3,d);b.x+=.5*q*Math.sin(.42*t);b.y+=.4*q*Math.sin(.33*t);}const into=st(.22,.42,d);if(late){w.copy(pd).applyQuaternion(ahrd.quaternion).add(ahrd.position);qN.copy(ahrd.quaternion).multiply(qd);}else{w.copy(ph).applyQuaternion(core.quaternion).add(core.position);qN.copy(core.quaternion).multiply(qh);}b.multiplyScalar(1-into).addScaledVector(w,into);}
 bap.tumble(t);qFree.copy(bap.mesh.quaternion);if(s>=1)qN.copy(qFree).slerp(qB.copy(qN),st(.12,.43,d));else if(s<.66)qN.copy(qFree).slerp(qUp,edge).slerp(qFlat,lie);else qN.copy(qUp).slerp(qFlat,lie).slerp(qFree,st(.80,1,s));
 {const h=S.hall_a||0,wait=s<=0&&h>.05&&S.entry_a<.97;bap.put(b.x,b.y,b.z,R*(h>0?1.004:1),o>.9||wait?0:1);bap.mesh.quaternion.copy(qN);}
 {const q=st(.89,.99,s)*wet*.85,w2=st(.84,1,g)*(1-st(.1,.4,o))*.62;for(const e of crowd)e.vis(q);for(const e of crowd2)e.vis(w2);const w3=st(.46,.72,g)*(1-st(0,.25,fr))*.75;for(const e of bush){e.vis(w3);e.position.set(MIDH.x,MIDH.y-46*(1-st(.46,1,g)),8);}}
 if(nuc.visible){
 const near=k>.035,dv=inN;dnaA.vis(near?dv:0);dnaB.vis(dv);dnaB.geometry.instanceCount=Math.min(cords.length,2*Math.ceil(1.35/k/M.grip.unit));dnc.vis(o<.905?dv:0);uSq.value=st(.50,.72,o);if(o>=.905)dnaB.vis(0);uFar.value=near?NEAR:-1;
 const taken=S.genome_a>.97;thread.position.set(24,0,0);thread.vis(taken?0:st(.76,.82,o),taken?0:st(.83,.95,o));uThr.value.x=t;uThr.value.y=o<.905?0:1;
 const x=mix(13,31,st(.34,.92,o)),on=st(.10,.38,o),H=1.1*st(.24,.40,o)*(1-st(.78,.89,o));read.position.set(x+9*(1-on),4.6+15*(1-on),11*(1-on)-9*st(.76,.88,o));read.rotation.set(PI+.5*(1-on),0,.4*(1-on));pol.vis(st(.10,.28,o)*(1-st(.80,.92,o)));pol.rotation.set(.02*Math.sin(.9*t),.02*Math.sin(.7*t+1),0);
 v.set(x,0,0).applyQuaternion(nuc.quaternion).add(HOME).sub(c).multiplyScalar(k);uPol.value.set(v.x,v.y,v.z,0);v.set(1,0,0).applyQuaternion(nuc.quaternion);uPolX.value.set(v.x,v.y,v.z,6*k);v.set(0,1,0).applyQuaternion(nuc.quaternion);uPolY.value.set(v.x,v.y,v.z,H*k);
 const wv=st(.02,.34,o);uWave.value.set(mix(-15,3,wv)*k,5*k,.55*st(0,.05,o)*(1-st(.30,.42,o)),0);rna.visible=o>.36&&o<.93;uRna.value.set(NR*st(.38,.92,o),t,1-st(.82,.92,o),0);}
 if(arnt.visible)tell(ARN,arnt,.8,5.6,1.5);if(nuc.visible){v.set(4,-6.5,4).add(read.position).applyQuaternion(nuc.quaternion).add(HOME).sub(c).multiplyScalar(k);PLA[0]=v.x;PLA[1]=v.y;PLA[2]=v.z;}
 w.copy(c).sub(HOME).applyAxisAngle(v.set(0,0,1),-tilt);w.y=w.z=0;w.applyAxisAngle(v,tilt).add(HOME).sub(c).multiplyScalar(k);
 lamp.visible=o>.7&&!(S.genome_a>.97);if(lamp.visible){const l=st(.72,.98,o);lamp.put(0,w.x,w.y,w.z,.085*l,C.bap,.75*l);lamp.put(1,w.x,w.y,w.z+.004,.020*l,'#ffe2c0',.9*l);lamp.sent();}
 pocket.set(0,0,0).sub(c).multiplyScalar(k);top.copy(b).sub(c).multiplyScalar(k);
 },
 anchors:{bap:()=>[top.x,top.y,top.z],ahr:()=>[pocket.x-.37,pocket.y+.06,pocket.z+.25],pocket:()=>[pocket.x,pocket.y,pocket.z],dna:()=>[0,-.1,.1],gene:()=>[0,0,0],hold:()=>[pocket.x+.42,pocket.y+.34,pocket.z+.28],gate:()=>[.42,.30,.1],arnt:()=>ARN,pol:()=>PLA,bapn:()=>[top.x+.03,top.y+.16,top.z]},
 labels:[['bapn','lbl.bap',S=>st(.1,.2,S.entry_slip)*(1-st(.70,.80,S.entry_slip))],['ahr','lbl.ahr',S=>st(.92,.98,S.entry_slip)*(1-st(0,.10,S.entry_go))],['hold','lbl.hold',S=>(S.entry_go<.5?st(.96,1,S.entry_slip)*(1-st(0,.06,S.entry_dock)):st(.90,1,S.entry_go)*(1-st(.10,.32,S.entry_free)))],['gate','lbl.gate',S=>st(.30,.40,S.entry_go)*(1-st(.70,.78,S.entry_go))],['arnt','lbl.arnt',S=>st(.75,1,S.entry_free)*(1-st(.02,.10,S.entry_on))],['pol','lbl.pol',S=>st(.40,.55,S.entry_on)*(1-st(.70,.80,S.entry_on))]].map(([at,k,alpha])=>({text:()=>[T(k).replace(/<[^>]*>/g,''),''],at,alpha})),
 cam:{default:[8,8,2.6,0,0,0],bap:J.bap.view,skin:[16,8,1.75,.02,.02,.05],receptor:[-10,6,2.45,0,0,0],pocket:[-24,3,1.15,-.05,.02,.1],gate:[0,7,1.68,0,0,0],free:[-8,8,2.0,0,0,0],dna:[6,6,2.5,0,0,0],gene:[-4,8,2.3,0,0,0],join:J.gene.view},
 controls:[{key:'view',label:T('entry.view'),options:['skin','receptor','pocket','gate','dna','gene'].map(k=>[k,T('entry.v.'+k)])},{key:'step',label:T('entry.step'),options:[['b',T('entry.w.b')],['a',T('entry.w.a')]]}],
 explore(c){const a=c.step==='a',n=['skin','receptor','pocket','gate','dna','gene'].indexOf(c.view),i=n<0?0:n;return{entry_slip:i?1:a? .24:.56,entry_dock:i<1?0:i===1?(a?0:1):i===2?(a? .26:.8):1,entry_go:i>3?1:i===3?(a? .36:.62):0,entry_free:i>3?1:0,entry_grip:i>4||(i===4&&!a)?1:i===4? .35:0,entry_on:i===5?(a? .24:.62):0};},
 });
});
SETS.entry.fit={skin:[0,0,.1,-.26,0,0],receptor:[0,0,.2,-.28,0,.05],pocket:[0,0,.12,-.19,0,-.09],gate:[0,0,.02,-.10,0,0],free:[0,0,0,-.18,0,.03],dna:[0,0,.1,-.28,0,0],gene:[0,0,.2,.16,-.12,0]};
SETS.entry.prep=ms=>MODELS.prep('entry entry_gate entry_skin genome heroes',ms);
SETS.genome=inSlices(function*(K){
 const set=K.newSet('genome');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const G=EXPO.genes();if(late())yield;const SU=EXPO.subs();if(late())yield;const V=(...a)=>new THREE.Vector3(...a);if(late())yield;const V4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;const F1=v=>({value:v});if(late())yield;const PI=Math.PI;if(late())yield;const NC=24;if(late())yield;
 const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const rgb=c=>`vec3(${FX.lin(c).map(x=>x.toFixed(4)).join(', ')})`;if(late())yield;const clamp=x=>Math.max(0,Math.min(1,x));if(late())yield;
 let sd=5;if(late())yield;const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;
 const SY=.90/249e6;if(late())yield;const ARC=1.25;if(late())yield;const RAD=.046;if(late())yield;const TOP=11;if(late())yield;const HOME=G.ix.get('CYP1A1');if(late())yield;const C15=14;if(late())yield;const CASP=G.ix.get('CASP3');if(late())yield;const C4=3;if(late())yield;const WHO=['bap','caffeine','limonene','pill','des','zea','ozone','endrin'];if(late())yield;const DZ=['des','zea'];if(late())yield;const RASP=SU.called('raspberry ketone');if(late())yield;
 const place=c=>{const top=c<TOP,n=top?TOP:NC-TOP,i=top?c:c-TOP,th=(i-(n-1)/2)*(top?1.30:1.34)/(n-1);return[ARC*Math.sin(th),top? .335:-.475,-.36+ARC*(1-Math.cos(th))+(top?0:.07)];};if(late())yield;const AT=Array.from({length:NC},(_,c)=>place(c));if(late())yield;const ax=c=>AT[c][0];if(late())yield;const ay=c=>AT[c][1];if(late())yield;const az=c=>AT[c][2];if(late())yield;
 const hash=(c,k)=>{const x=Math.sin(c*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};if(late())yield;const TONE=['#8f9fd6','#a893d6','#c49cc4','#8fb0cc','#b5a3dc'];if(late())yield;const tone=c=>TONE[(c*2+(c>>2))%5];if(late())yield;
 const SHAPE=Array.from({length:NC},(_,c)=>({up:.30*(hash(c,1)-.5),dn:.26*(hash(c,2)-.5),z:.30*(hash(c,3)-.5),bow:.55*(hash(c,4)-.5),turn:48*(.86+.28*hash(c,5)),fat:.94+.14*hash(c,6),k:c*1.7+1}));if(late())yield;
 const SEG=30;if(late())yield;const WIDE=.0060;if(late())yield;const noise=(x,k)=>Math.sin(x*1.0+k)*.5+Math.sin(x*2.17+2.1*k)*.3+Math.sin(x*4.3+3.7*k)*.2;if(late())yield;
 const P=V();if(late())yield;const out=V();if(late())yield;let deepAt=1;if(late())yield;let face=0;if(late())yield;
 function at(c,bp){
 const y=(bp-G.cen[c])*SY,L=G.len[c]*SY,y0=bp*SY,end=Math.min(y0,L-y0),H=SHAPE[c],k=H.k,a=2*PI*H.turn*y,pinch=(1-.80*Math.exp(-Math.pow(y/.026,2)))*(1+.17*Math.exp(-Math.pow((Math.abs(y)-.066)/.026,2))),cap=Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,end/.040),2)));
 const env=RAD*H.fat*pinch*(.30+.70*cap)*(1+.12*noise(y*30,k)),ph=3.31*a+2.0*noise(a*.21,k+2),rho=.0170*(1+.40*noise(a*.47,k+4))*(.4+.6*cap)*pinch,big=Math.max(0,noise(a*.113,k+5)-.5)*1.0,deep=.80+.22*Math.cos(ph+1.3*noise(a*.33,k))+big*(.5+.5*Math.cos(ph));
 const r=env*deep,t=a+1.4*noise(a*.17,k+3)+rho/RAD*Math.sin(ph)/Math.max(.6,deep)+(c===C15?face:0),w=.008*pinch*cap,tw=y*60+k,s=y<0?H.up:H.dn,sx=-y*s-H.bow*y*y,sz=y*H.z;
 out.set(Math.cos(t),0,Math.sin(t));P.set(ax(c)+sx+w*Math.cos(tw)+r*out.x,ay(c)-y+rho*Math.cos(ph)+.005*noise(a*.6,k+1),az(c)+sz+w*Math.sin(tw)+r*out.z);deepAt=deep;return P;
 }
 {let best=1e9;if(late())yield;let bk=0;if(late())yield;let bf=0;if(late())yield;const g=G.pos[HOME];if(late())yield;const p=V();if(late())yield;const one=G.len[C15]*SY*SHAPE[C15].turn;if(late())yield;for(let j=0;j<60;j++){if(late())yield;SHAPE[C15].k=25+.61*j;face=0;at(C15,g);face=PI/2-.2-Math.atan2(out.z,out.x);p.copy(at(C15,g));let cost=3*(1.1-deepAt);for(let i=-90;i<=90;i++){if(late8())yield;if(Math.abs(i)<2)continue;at(C15,g+i/30/one*G.len[C15]);const d=Math.hypot(P.x-p.x,P.y-p.y);if(P.z>p.z-.004&&d<.022)cost+=.022-d>.01?1:.4;}if(cost<best){best=cost;bk=SHAPE[C15].k;bf=face;}}if(late())yield;SHAPE[C15].k=bk;if(late())yield;face=bf;}if(late())yield;
 const N=[];if(late())yield;const M0=[];if(late())yield;let all=0;if(late())yield;for(let c=0;c<NC;c++){if(late())yield;N.push(Math.round(G.len[c]*SY*SHAPE[c].turn*(c===C15?2.6:1)*SEG));M0.push(all);all+=N[c]+1;}if(late())yield;
 const mid=c=>(c===C15?G.pos[HOME]:G.cen[c]);if(late())yield;const ixOf=(c,bp)=>bp/G.len[c]*N[c];if(late())yield;const pts=new Float32Array(3*all);if(late())yield;const arc=new Float32Array(all);if(late())yield;const KEY=FX.KEY;if(late())yield;
 for(let c=0;c<NC;c++){if(late())yield;let l=0;const m=ixOf(c,mid(c)),i0=Math.floor(m),u=m-i0,o=M0[c];for(let i=0;i<=N[c];i++){if(late8())yield;const j=3*(o+i);at(c,i/N[c]*G.len[c]);pts[j]=P.x;pts[j+1]=P.y;pts[j+2]=P.z;if(i)l+=Math.hypot(pts[j]-pts[j-3],pts[j+1]-pts[j-2],pts[j+2]-pts[j-1]);arc[o+i]=l;}const l0=mix(arc[o+i0],arc[o+i0+1],u);for(let i=0;i<=N[c];i++){if(late8())yield;arc[o+i]-=l0;}}if(late())yield;
 const geo=new THREE.BufferGeometry();if(late())yield;const warm=new Uint8Array(4*2*all);if(late())yield;{
 const pos=new Float32Array(6*all);if(late())yield;const tan=new Int8Array(8*all);if(late())yield;const aux=new Uint8Array(8*all);if(late())yield;const len=new Float32Array(2*all);if(late())yield;const ix=new Uint32Array(6*(all-NC));if(late())yield;let q=0;if(late())yield;const T=V();if(late())yield;
 for(let c=0;c<NC;c++){if(late())yield;for(let i=0;i<=N[c];i++){if(late8())yield;
 const j=M0[c]+i,a=3*(M0[c]+Math.max(0,i-1)),b=3*(M0[c]+Math.min(N[c],i+1));at(c,i/N[c]*G.len[c]);const ao=Math.max(.08,clamp((deepAt-.56)/.44)),sun=clamp(.50+.85*(out.x*KEY[0]+out.z*KEY[2]))*(.30+.70*ao);
 T.set(pts[b]-pts[a],pts[b+1]-pts[a+1],pts[b+2]-pts[a+2]).normalize();for(let s=0;s<2;s++){if(late8())yield;const v=2*j+s;pos[3*v]=P.x;pos[3*v+1]=P.y;pos[3*v+2]=P.z;aux[4*v]=c;aux[4*v+1]=255*ao;aux[4*v+2]=255*sun;len[v]=arc[j];tan[4*v]=127*T.x;tan[4*v+1]=127*T.y;tan[4*v+2]=127*T.z;tan[4*v+3]=s?127:-127;}
 if(i<N[c]){const v=2*j;ix[q++]=v;ix[q++]=v+2;ix[q++]=v+1;ix[q++]=v+1;ix[q++]=v+2;ix[q++]=v+3;}
 }}if(late())yield;
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));if(late())yield;geo.setAttribute('aT',new THREE.BufferAttribute(tan,4,true));if(late())yield;geo.setAttribute('aX',new THREE.BufferAttribute(aux,4,true));if(late())yield;geo.setAttribute('aS',new THREE.BufferAttribute(len,1));if(late())yield;geo.setAttribute('aW',new THREE.BufferAttribute(warm,4,true));if(late())yield;geo.setIndex(new THREE.BufferAttribute(ix,1));if(late())yield;geo.boundingSphere=new THREE.Sphere(V(),9);
 }if(late())yield;
 const ends4=()=>({value:Array.from({length:NC},()=>new THREE.Vector4(0,0,0,1e9))});if(late())yield;const uUp=ends4();if(late())yield;const uDn=ends4();if(late())yield;const uAx={value:Array.from({length:NC},(_,c)=>new THREE.Vector4(ax(c),az(c),0,0))};if(late())yield;const uMove=V4(0,0,0,0);if(late())yield;const uZoom=V4(0,0,0,1);if(late())yield;const uLift=V4(0,0,0,0);if(late())yield;const uPin={value:V()};if(late())yield;const uTurn={value:new THREE.Matrix3()};if(late())yield;const uWay=V4(1,1,1,1);if(late())yield;const uLit=V4(0,0,0,0);if(late())yield;const uLit2=V4(0,0,0,0);if(late())yield;const uBold=F1(0);if(late())yield;const uFlow=F1(0);if(late())yield;
 const uTone={value:Array.from({length:NC},(_,c)=>V(...FX.lin(tone(c))))};if(late())yield;const wound={uUp,uDn,uAx,uMove,uZoom,uLift,uPin,uTurn,uTone,uWay,uLit,uLit2,uBold,uFlow};if(late())yield;
 const WIND=`
uniform vec4 uUp[24], uDn[24], uAx[24], uMove, uZoom, uLift, uWay, uLit, uLit2; uniform vec3 uPin; uniform mat3 uTurn; uniform float uBold; uniform vec3 uTone[24];
vec3 gSway(vec3 p, float c) { float a = 0.42 * uMove.w + 1.9 * c; p.x += 0.0030 * sin(a + 1.6 * p.y) * (0.3 + abs(p.y)); p.z += 0.0040 * cos(0.8 * a + 1.3 * p.y) * (0.3 + abs(p.y)); return p; }

vec3 gWind(vec3 p, float s, int c, out float w, out float over) {
vec4 e = s < 0.0 ? uUp[c] : uDn[c]; over = max(abs(s) - e.w, 0.0); w = 0.0;
if (over > 0.0) { float k = exp(-over / 0.07), h = float(c) * 2.4 + (s < 0.0 ? 1.0 : 0.0); p = vec3(mix(uAx[c].x, e.x, k), e.y + (s < 0.0 ? over : -over), mix(uAx[c].y, e.z, k)); p.x += 0.05 * (1.0 - k) * sin(9.0 * over + h + 0.5 * uMove.w); p.z += 0.05 * (1.0 - k) * cos(7.0 * over + 2.0 * h + 0.4 * uMove.w); w = 1.0 - exp(-over / 0.012); }
vec3 b = gSway(p, float(c)); if (c == 14) return uMove.xyz + (mix(p, b, 1.0 / uZoom.w) - uZoom.xyz) * uZoom.w; if (c == 3) return uPin + uTurn * (b - uPin) + uLift.xyz; return b; }
float gSee(int c) { return c == 14 ? min(uWay.x, uWay.w) : c == 3 ? max(uWay.y, uLift.w) : uWay.y; }
vec3 gTone(int c) { return uTone[c] * (c == 3 ? mix(uWay.z, 1.35, uLift.w) : uWay.z); }
`;if(late())yield;
 const strand=new THREE.Mesh(geo,(late()?(yield):0,FX.solid(set,{geo,rough:.66,wrap:.18,uniforms:wound,head:`#ifdef attribute
attribute vec4 aT, aX, aW; attribute float aS; float vWay;
${WIND}
#endif
varying vec3 vSd, vFc, vWm; varying vec2 vX;`,move:`
{ int c = int(aX.x * 255.0 + 0.5); float w, over; vec3 Q = gWind(position, aS, c, w, over), T = normalize(mix(aT.xyz, vec3(0.0, -1.0, 0.0), w)); if (c == 3) T = uTurn * T; vec3 E = normalize(fxEye() - Q), sd = cross(E, T); float sl = length(sd); sd /= max(sl, 1e-4);
float zm = c == 14 ? uZoom.w : 1.0, r = zm * ${WIDE} * mix(0.55, 1.0, smoothstep(0.10, 0.55, sl)) * mix(1.0, 0.55, w), px = fxWide(fxClip(Q)), rr = max(r, 0.6 * px); p = Q + sd * (sign(aT.w) * rr); vSd = sd; vFc = cross(T, sd); vFc *= dot(vFc, E) < 0.0 ? -1.0 : 1.0; n = vFc; vX = vec2(sign(aT.w), aS / 0.0094);
vWay = gSee(c) * (1.0 - smoothstep(0.02, 0.34, over)) * (1.0 - smoothstep(0.92, 1.25, length(Q) * step(1.001, zm))); on = vWay > 0.004 ? 1.0 : 0.0; float run = smoothstep(0.0, 0.10, uLit.x * 1.15 - aW.y - 0.02);
vCol.rgb = gTone(c); vBake = vec4(mix(aX.yz, vec2(1.0), max(w, 1.0 - smoothstep(0.0, 0.05, uDn[c].w))), 0.0, 0.0); vWm = ${rgb(C.bap)} * (aW.x * run * uLit2.x) + ${rgb(C.thread)} * (aW.z * uLit.z * 0.8); }`,last:'vOn *= vWay;',
 body:'float x = clamp(vX.x, -1.0, 1.0), z = sqrt(1.0 - x * x), u = vX.y * 6.2832 + 1.5 * x; m.n = normalize(vSd * x + vFc * z + normalize(cross(vSd, vFc)) * (0.62 * sin(u))); m.open *= (1.0 - 0.60 * x * x) * (0.78 + 0.22 * cos(u)); m.sun *= 1.0 - 0.35 * x * x; m.emi += vWm;'})));if(late())yield;
 strand.frustumCulled=false;if(late())yield;strand.name='threads';if(late())yield;set.group.add(strand);if(late())yield;
 const TS=.0085;if(late())yield;const uThr=V4(0,1,1,0);if(late())yield;const thread=(yield*(function*(){
 const T=MODELS.meta('genome').thread;if(late())yield;const G=new THREE.Group();if(late())yield;const SWAY='float t = uThr.x, a = iTint.a; vec3 w = at.xyz; at.x += 1.1 * sin(0.42 * t + 0.021 * w.y + 0.016 * w.z) * smoothstep(20.0, 90.0, abs(w.y) - w.z); at.z += 0.9 * cos(0.35 * t + 0.024 * w.y + 0.013 * w.x) * smoothstep(20.0, 90.0, abs(w.y) - w.z);';if(late())yield;
 const lay=(name,L,far,bare)=>{const g=FX.inst(MODELS.geo('genome',name),L.length),uIn=F1(1),e=new THREE.Mesh(g,FX.solid(set,{geo:g,rough:far? .8:.5,wrap:far? .4:.28,grain:far?undefined:{tile:5,scale:.9,bump:.10,col:.05},uniforms:{uThr,uIn},head:'uniform vec4 uThr; uniform float uIn;\n',move:`{ ${SWAY} ${far?'':'if (a > 0.5) on = uThr.y;'} }`,last:`vOn *= uIn * ${far?'0.62 * uThr.z':'1.0'} * (1.0 - smoothstep(0.84, 1.12, length(vP * vec3(0.94, 1.0, 1.0))));`})),P=g.attributes.iPos.array,Q=g.attributes.iQuat.array,C=g.attributes.iTint.array;
 L.forEach((l,i)=>{P.set([l[0],l[1],l[2],1],4*i);Q.set(l.slice(3,7),4*i);if(far)C.set([176,170,205],4*i);C[4*i+3]=i<bare?255:0;});e.frustumCulled=false;e.name='thread '+name;G.add(e);e.far=far;e.uIn=uIn;return e;};if(late())yield;
 G.parts=[lay('nuc',T.n,false,0),lay('cord',T.d,false,8),lay('nucl',T.fn,true,0),lay('cordl',T.fd,true,0)];if(late())yield;
 G.vis=(q,far=q)=>{G.visible=q>.004||far>.004;for(const e of G.parts){e.uIn.value=e.far?1:q;e.visible=(e.far?far:q)>.004;}uThr.value.z=far;};if(late())yield;return G;})());if(late())yield;
 set.group.add(thread);if(late())yield;
 const placed=[];if(late())yield;for(let i=0;i<G.G;i++){if(late())yield;if(G.chr[i]<NC)placed.push(i);}if(late())yield;{const h=i=>(i*7919)%10007;if(late())yield;placed.sort((a,b)=>h(a)-h(b)||a-b);}if(late())yield;
 const NG=placed.length;if(late())yield;const FEWER=9000;if(late())yield;const where=new Float32Array(3*G.G);if(late())yield;const iS=new Float32Array(NG);if(late())yield;const iLit=new Uint8Array(4*NG);if(late())yield;const slot=new Int32Array(G.G).fill(-1);if(late())yield;
 const beads=A.beads(NG,{rough:.45,glow:1.5,minPx:.5,uniforms:wound,head:'#ifdef attribute\nattribute vec4 iLit; attribute float iS;\n'+WIND+'#endif\n',move:`
{ int c = int(iAux.y * 255.0 + 0.5); float w, over; P = gWind(iPos.xyz, iS, c, w, over); col = 1.5 * gTone(c); lit = 0.0; shade = 0.9 * iAux.w; r = 0.0034 * (gl_InstanceID < ${FEWER} ? 1.0 : 1.0 - uLit2.y);
float d = uLit.x * 1.15 - iLit.x, b = clamp(d / 0.05, 0.0, 1.0) * iAux.z, sp = b * (1.0 - smoothstep(0.02, 0.13, d)) * step(uLit.x, 0.999); col = mix(col, mix(${rgb('#ff7422')}, ${rgb('#ffc890')}, sp), b); lit = b * (0.34 + 0.6 * sp + 0.45 * uBold); shade = mix(shade, 1.0, 0.7 * b); r *= 1.0 + (0.30 + 1.10 * uBold) * b + 0.7 * sp;
float few = uLit.y * step(0.9, iLit.y), gold = uLit.z * step(0.9, iLit.z); col = mix(mix(col, ${rgb('#eaf3ff')}, few), ${rgb('#ffdf9a')}, gold); lit = max(lit, max(few, gold)); r = mix(r, 0.0072, max(few, gold));
if (iLit.w > 0.0 && uLit.w > 0.0) { col = mix(col, iLit.w < 0.4 ? ${rgb(C.des)} : iLit.w < 0.8 ? ${rgb(C.zea)} : ${rgb('#ffe3b0')}, uLit.w); lit = max(lit, 0.75 * uLit.w); r = mix(r, iLit.w > 0.8 ? 0.0062 : 0.0042, uLit.w); }
r *= (1.0 - w) * (c == 14 ? pow(uZoom.w, 0.62) * (1.0 - smoothstep(1.8, 4.4, uZoom.w)) : 1.0); on *= step(0.02, gSee(c)); }`,last:'vOn *= gSee(int(iAux.y * 255.0 + 0.5));'});if(late())yield;
 {const g=beads.geometry;if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute([-1.7321,-1,0,1.7321,-1,0,0,2,0],3));if(late())yield;g.setIndex([0,1,2]);if(late())yield;
 const ch=beads.at.iAux;if(late())yield;at(C15,G.pos[HOME]);if(late())yield;const h0=P.clone();if(late())yield;const way=(c,x,y,z)=>(c===C15?Math.abs(y-h0.y)*.5:.08+.46*Math.hypot(x-h0.x,y-h0.y,z-h0.z));if(late())yield;
 yield*inTurn(placed,function*(g,i){const c=G.chr[g];slot[g]=i;at(c,G.pos[g]);const o=.8*WIDE,x=P.x+out.x*o,z=P.z+out.z*o;where[3*g]=x;where[3*g+1]=P.y;where[3*g+2]=z;beads.put(i,x,P.y,z,.003,'#ffffff',0);const q=ixOf(c,G.pos[g]),i0=Math.min(N[c]-1,Math.floor(q));iS[i]=mix(arc[M0[c]+i0],arc[M0[c]+i0+1],q-i0);
 const d=way(c,P.x,P.y,P.z);iLit[4*i]=Math.min(255,255*d);ch[4*i+1]=c;ch[4*i+3]=255*Math.max(.15,clamp((deepAt-.56)/.44));});
 for(let c=0;c<NC;c++){if(late())yield;for(let i=0;i<=N[c];i++){if(late8())yield;const j=M0[c]+i,d=way(c,pts[3*j],pts[3*j+1],pts[3*j+2]);warm[8*j+1]=warm[8*j+5]=Math.min(255,255*d);}}}if(late())yield;
 {const L=new THREE.InstancedBufferAttribute(iLit,4,true);if(late())yield;beads.geometry.setAttribute('iLit',L);if(late())yield;beads.geometry.setAttribute('iS',new THREE.InstancedBufferAttribute(iS,1));}if(late())yield;
 const spot=g=>[where[3*g],where[3*g+1],where[3*g+2]];if(late())yield;const mark=(list,k,v)=>{for(const g of list)if(slot[g]>=0)iLit[4*slot[g]+k]=v;};if(late())yield;
 const few=Array.from(G.of(RASP));if(late())yield;const dg=G.of(EXPO.ids.des);if(late())yield;const zg=G.of(EXPO.ids.zea);if(late())yield;const both=new Set(zg);if(late())yield;mark(few,1,255);if(late())yield;mark([CASP],2,255);if(late())yield;mark(dg,3,70);if(late())yield;mark(zg,3,160);if(late())yield;mark(Array.from(dg).filter(g=>both.has(g)),3,255);if(late())yield;
 const halo=(g,k,v)=>{if(slot[g]<0)return;const c=G.chr[g],m=Math.round(ixOf(c,G.pos[g]));for(let d=-4;d<=4;d++){const i=m+d;if(i<0||i>N[c])continue;const j=8*(M0[c]+i)+k,w=Math.min(255,warm[j]+v*Math.exp(-d*d/5));warm[j]=warm[j+4]=w;}};if(late())yield;
 halo(CASP,2,255);if(late())yield;let whose=-1;if(late())yield;const ch=beads.at.iAux;if(late())yield;
 function follow(id){whose=id;for(let i=0;i<NG;i++)ch[4*i+2]=0;for(let j=0;j<warm.length;j+=4)warm[j]=0;const list=G.of(id);uBold.value=1-clamp(Math.log(Math.max(1,list.length)/200)/3);
 for(let q=0;q<list.length;q++){const g=list[q];if(slot[g]>=0)ch[4*slot[g]+2]=255;halo(g,0,70);}beads.geometry.attributes.iAux.needsUpdate=true;geo.attributes.aW.needsUpdate=true;}
 follow(EXPO.ids.bap);if(late())yield;beads.sent();if(late())yield;
 const sqrtB=(o,i,c,l)=>{for(let k=0;k<3;k++)o[4*i+k]=255*Math.sqrt(Math.min(1,c[k]));o[4*i+3]=255*l;};if(late())yield;
 function bend(e,i0,n,way,w,col,light,seed,chr){const T=e.at,a=V(),b=V(),c=V(),d=V(),e0=V();for(let k=0;k<n;k++){const s0=k/n,s1=(k+1)/n,i=i0+k;way(s0,a);way(s1,b);way(Math.max(0,s0-.5/n),c);way(Math.min(1,s0+.5/n),d);e0.subVectors(d,c).normalize();T.iTa[3*i]=e0.x;T.iTa[3*i+1]=e0.y;T.iTa[3*i+2]=e0.z;way(Math.max(0,s1-.5/n),c);way(Math.min(1,s1+.5/n),d);e0.subVectors(d,c).normalize();T.iTb[3*i]=e0.x;T.iTb[3*i+1]=e0.y;T.iTb[3*i+2]=e0.z;
 T.iA[4*i]=a.x;T.iA[4*i+1]=a.y;T.iA[4*i+2]=a.z;T.iA[4*i+3]=w;T.iB[4*i]=b.x;T.iB[4*i+1]=b.y;T.iB[4*i+2]=b.z;T.iB[4*i+3]=w;sqrtB(T.iCol,i,col,light);T.iAux[4*i]=Math.round(255*s0);T.iAux[4*i+1]=Math.round(255*s1);T.iAux[4*i+2]=255*seed;T.iAux[4*i+3]=chr;}}
 const TIE={head:'#ifdef attribute\n'+WIND+'#endif\n',uniforms:wound};if(late())yield;const SWAYS='float kk = mix(s2.x, s2.y, k); { float cc = iAux.w * 255.0; A = mix(A, gSway(A, cc), s2.x); B = mix(B, gSway(B, cc), s2.y); }';if(late())yield;
 const bezier=(a,b,up,side)=>{const m1=V(mix(a[0],b[0],.25)+side,mix(a[1],b[1],.10)-up,mix(a[2],b[2],.3)+.10),m2=V(mix(a[0],b[0],.9)+.2*side,mix(a[1],b[1],.8)-.3*up,b[2]+.22);return(s,o)=>{const u=1-s,k0=u*u*u,k1=3*u*u*s,k2=3*u*s*s,k3=s*s*s;o.set(k0*a[0]+k1*m1.x+k2*m2.x+k3*b[0],k0*a[1]+k1*m1.y+k2*m2.y+k3*b[1],k0*a[2]+k1*m1.z+k2*m2.z+k3*b[2]);};};if(late())yield;
 const HANG=[.47,-.165,.10];if(late())yield;const NF=26;if(late())yield;const threads3=A.threads(NF*4,Object.assign({},TIE,{light:.9,minPx:.7,pulse:[.10,1,60,1.6],move:SWAYS+'light *= iAux.z > 0.9 ? uLit2.w : uLit2.z;'}));if(late())yield;
 yield*inTurn(few,function*(g,i){bend(threads3,i*NF,NF,bezier(HANG,spot(g),.02+.05*i,0),.0013,FX.lin('#cfe0ff'),.75,.2+.23*i,G.chr[g])});at(C15,G.pos[HOME]);if(late())yield;bend(threads3,3*NF,NF,bezier(HANG,spot(HOME),.04,.05),.0016,FX.lin(C.bap),.8,1,C15);if(late())yield;threads3.sent();if(late())yield;
 const rest=spot(CASP);if(late())yield;const at0=[.0,-.02,.16];if(late())yield;const LIFT=at0.map((x,i)=>x-rest[i]);if(late())yield;const EAT=[at0[0]+.185,at0[1]-.075,at0[2]+.11];if(late())yield;const LEAN=new THREE.Euler(-.62,0,.42);if(late())yield;const touch=G.touching(CASP);if(late())yield;const NT=touch.length;if(late())yield;const KS=9;if(late())yield;const dir=V();if(late())yield;const UPW=V(-.33,.76,-.56).normalize();if(late())yield;const PER=.0112;if(late())yield;
 uPin.value.set(...rest);if(late())yield;const HELD=`(uLift.xyz - vec3(${LIFT.map(x=>x.toFixed(4)).join(', ')}))`;if(late())yield;const comet=A.threads(NT*KS,Object.assign({},TIE,{light:1,minPx:.55,pulse:[.16,1,90,2.2],move:`float kk = mix(s2.x, s2.y, k); { vec3 h = ${HELD}, g = uTurn * (gSway(uPin, 3.0) - uPin); A += h + g * s2.x; B += h + g * s2.y; } light *= mix(1.0, 0.07, smoothstep(0.10, 0.90, kk)); col = mix(col, ${rgb('#ffcf8a')}, smoothstep(0.3, 0.9, kk));`}));if(late())yield;const cloud=[];if(late())yield;const GREY=FX.lin('#a9a4b4');if(late())yield;
 {let u0;if(late())yield;let ph;if(late())yield;let ro;if(late())yield;const way=(s,o)=>{const u=1-s,p=ph+1.5*s*s,r=ro*Math.pow(u,1.12),q=Math.sqrt(Math.max(0,1-u0*u0));o.set(at0[0]+r*q*Math.cos(p)*1.12,at0[1]+r*q*Math.sin(p)*.92,at0[2]+r*u0*.62);};if(late())yield;
 for(let j=0;j<NT;j++){if(late())yield;ph=j*2.39996;let tries=0;do{u0=-.95+1.62*(tries?rnd():(j+.5)/NT);ro=.30+.72*Math.pow(rnd(),.7);way(0,P);if(tries++)ph+=.7;dir.set(P.x-at0[0],P.y-at0[1],P.z-at0[2]).normalize();}while(tries<40&&(P.length()>1.02||dir.dot(UPW)>.93||Math.hypot(P.x-EAT[0],P.y-EAT[1])<.17));const s=touch[j],c=FX.lin(EXPO.fams[SU.fam[s]]?EXPO.fams[SU.fam[s]].col:'#b9bcc4').map((v,i)=>mix(v,GREY[i],.30));cloud.push({s,p:[P.x,P.y,P.z],c,d:ro});bend(comet,j*KS,KS,way,.0009,c,.17,rnd(),3);}if(late())yield;comet.sent();}if(late())yield;
 const near=cloud.map((c,i)=>i).filter(i=>MOL.of(cloud[i].s)).sort((a,b)=>cloud[b].p[2]-cloud[a].p[2]);if(late())yield;const show=[];if(late())yield;for(const i of near){if(late())yield;if(show.length>=54)break;const p=cloud[i].p,m=MOL.of(cloud[i].s);if(m.n<6||m.n>26||Math.hypot(p[0]-at0[0],p[1]-at0[1])<.2)continue;if(!show.some(q=>Math.hypot(p[0]-cloud[q].p[0],p[1]-cloud[q].p[1])<.125))show.push(i);}if(late())yield;
 let na=NT-show.length;if(late())yield;let nb=0;if(late())yield;for(const i of show){if(late())yield;const m=MOL.of(cloud[i].s);na+=m.n;nb+=m.b.length;}if(late())yield;
 const SPIN='float a = 0.35 * uMove.w * (0.6 + 0.8 * iMid.w) + 40.0 * iMid.w, cs = cos(a), sn = sin(a), gr = smoothstep(0.0, 0.30, uFlow * 1.25 - iFar * 0.9);';if(late())yield;const dust=A.beads(na,{rough:.34,coat:.5,wrap:.2,uniforms:wound,head:'#ifdef attribute\nuniform float uFlow;\n'+WIND+'#endif\n',move:`{ ${SPIN} r *= gr; vec3 q = (P - iMid.xyz) * gr; q = vec3(cs * q.x + sn * q.z, q.y, cs * q.z - sn * q.x); P = iMid.xyz + q + ${HELD}; }`});if(late())yield;
 const rods=A.copies(new THREE.CylinderGeometry(1,1,1,7,1,true),nb,{rough:.34,coat:.5,uniforms:wound,head:'#ifdef attribute\nuniform float uFlow;\n'+WIND+'#endif\n',move:`{ ${SPIN} vec3 d = (at.xyz - iMid.xyz) * gr; at.xyz = iMid.xyz + vec3(cs * d.x + sn * d.z, d.y, cs * d.z - sn * d.x) + ${HELD}; vec2 h = vec2(sin(0.5 * a), cos(0.5 * a)); q = vec4(h.y * q.x + h.x * q.z, h.y * q.y + h.x * q.w, h.y * q.z - h.x * q.x, h.y * q.w - h.x * q.y); p.xz *= ${(.22*PER).toFixed(5)} / at.w; at.w *= gr; }`});if(late())yield;rods.at={};if(late())yield;
 dust.geometry.setAttribute('position',beads.geometry.attributes.position);if(late())yield;dust.geometry.setIndex(beads.geometry.index);if(late())yield;
 {const Mi=new Float32Array(4*na);if(late())yield;const Fa=new Float32Array(na);if(late())yield;const Mr=new Float32Array(4*nb);if(late())yield;const Fr=new Float32Array(nb);if(late())yield;const RP=rods.geometry.attributes.iPos.array;if(late())yield;const RQ=rods.geometry.attributes.iQuat.array;if(late())yield;const RC=rods.geometry.attributes.iTint.array;if(late())yield;const isShown=new Set(show);if(late())yield;const up=V(0,1,0);if(late())yield;const a=V();if(late())yield;const b=V();if(late())yield;const m2=V();if(late())yield;const qt=new THREE.Quaternion();if(late())yield;let i=0;if(late())yield;let e=0;if(late())yield;const far=c=>clamp((c.d-.2)/.85);if(late())yield;const put=(c,x,y,z,r,col,lit,h)=>{dust.put(i,x,y,z,r,col,lit);Mi.set([c.p[0],c.p[1],c.p[2],h],4*i);Fa[i]=far(c);i++;};if(late())yield;
 yield*inTurn(cloud,function*(c,k){const h=(k*37%256)/256;if(!isShown.has(k))return put(c,...c.p,.0036,c.c,.30,h);const m=MOL.of(c.s),s=m.r*PER,carb=FX.lin('#b9b2a4').map((v,i)=>mix(v,c.c[i],.55));for(let q=0;q<m.n;q++){if(late8())yield;put(c,c.p[0]+s*m.x[3*q],c.p[1]+s*m.x[3*q+1],c.p[2]+s*m.x[3*q+2],.43*PER*MOL.size(m.z[q]),MOL.colour(m.z[q],carb),.03,h);}
 for(let q=0;q+1<m.b.length;q+=2){if(late8())yield;for(const[u,v]of[[m.b[q],m.b[q+1]],[m.b[q+1],m.b[q]]]){if(late8())yield;a.fromArray(m.x,3*u).multiplyScalar(s);b.fromArray(m.x,3*v).multiplyScalar(s);m2.copy(a).lerp(b,.5);b.copy(m2).sub(a);const l=b.length();m2.lerp(a,.5);RP.set([c.p[0]+m2.x,c.p[1]+m2.y,c.p[2]+m2.z,l],4*e);qt.setFromUnitVectors(up,b.divideScalar(l||1)).toArray(RQ,4*e);RC.set(MOL.colour(m.z[u],carb).map(x=>255*Math.sqrt(Math.min(1,x))),4*e);Mr.set([c.p[0],c.p[1],c.p[2],h],4*e);Fr[e]=far(c);e++;}}});
 A.attr(dust,'iMid',4,Mi);if(late())yield;A.attr(dust,'iFar',1,Fa);if(late())yield;A.attr(rods,'iMid',4,Mr);if(late())yield;A.attr(rods,'iFar',1,Fr);if(late())yield;rods.sent();if(late())yield;dust.sent();}if(late())yield;
 const KT=10;if(late())yield;const ties=A.threads((dg.length+zg.length)*KT,Object.assign({},TIE,{light:1,minPx:.6,pulse:[.12,1,90,1.4],move:SWAYS+'light *= mix(1.0, 0.45, smoothstep(0.6, 1.0, kk));'}));if(late())yield;
 {let i=0;if(late())yield;for(const[L,k,c,m]of[[dg,'des',C.des,both],[zg,'zea',C.zea,new Set(dg)]]){if(late())yield;for(const g of L){if(late8())yield;if(slot[g]<0)continue;const a=J.pair[k].at,h=rnd(),t=rnd()*6.283;bend(ties,i,KT,bezier([a[0]+.10*Math.cos(t),a[1]-.06+.05*Math.sin(t),a[2]+.03*Math.sin(2*t)],spot(g),.10*h,.12*(rnd()-.5)),.0010,FX.lin(c),m.has(g)? .62:.16,h,G.chr[g]);i+=KT;}}if(late())yield;ties.geometry.instanceCount=i;if(late())yield;ties.sent();}if(late())yield;
 const lamp=A.glow(5,{light:1});if(late())yield;const H={};if(late())yield;for(const k of WHO){if(late())yield;H[k]=MOL.hero(K,set,k);}if(late())yield;
 const enz=new THREE.Mesh(MODELS.geo('genome','casp'),(late()?(yield):0,FX.solid(set,{geo:MODELS.geo('genome','casp'),wrap:.22,grain:{tile:5,scale:.45,bump:.14,col:.08,rough:.10}})));if(late())yield;enz.frustumCulled=false;if(late())yield;set.group.add(enz);if(late())yield;const ER=.135/MODELS.meta('genome').casp.r;if(late())yield;
 const pic=MOL.model(K,set,{carbon:'#c4446c'});if(late())yield;pic.show(RASP);if(late())yield;let drawn=RASP;if(late())yield;
 const own={sub:-1,gene:-1,t0:0,now:0,few:0};if(late())yield;const ray=V();if(late())yield;const api={
 show(v){if(typeof v==='number'){own.gene=v>=0&&slot[v]>=0?v:-1;return;}const i=v&&v.sub>=0?v.sub:-1;if(!v)own.gene=-1;if(i!==own.sub){own.sub=i;own.t0=own.now;}},
 pick(rc){set.group.worldToLocal(ray.copy(rc.ray.origin));const ox=ray.x,oy=ray.y,oz=ray.z;ray.copy(rc.ray.origin).add(rc.ray.direction);set.group.worldToLocal(ray);let dx=ray.x-ox,dy=ray.y-oy,dz=ray.z-oz,best=1e9,got=-1;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
 if(last<1)return-1;for(let i=0;i<NG;i++){const g=placed[i],x=where[3*g]-ox,y=where[3*g+1]-oy,z=where[3*g+2]-oz,a=x*dx+y*dy+z*dz,q=x*x+y*y+z*z-a*a;if(q>4.9e-5)continue;const w=a+5*Math.sqrt(Math.max(0,q))-(ch[4*i+2]? .012:0);if(w<best){best=w;got=g;}}return got;},
 pos:spot,name:g=>[G.sym[g],T(G.nsub[g]===1?'x.f.geneLine.one':'x.f.geneLine',String(G.nsub[g]).replace(/\B(?=(\d{3})+$)/g,','))]};if(late())yield;
 function ends(c,w){const m=ixOf(c,mid(c)),l=st(0,.05,w);for(let k=0;k<2;k++){const x=Math.max(0,Math.min(N[c]-.001,k?m+w*(N[c]-m+1):m-w*(m+1))),i=Math.floor(x),q=x-i,j=3*(M0[c]+i),o=M0[c]+i,u=(k?uDn:uUp).value[c];u.set(mix(uAx.value[c].x,mix(pts[j],pts[j+3],q),l),mix(pts[j+1],pts[j+4],q),mix(uAx.value[c].y,mix(pts[j+2],pts[j+5],q),l),w>=1?1e9:Math.abs(mix(arc[o],arc[o+1],q)));}}
 const h15=(yield*(function*(){const x=ixOf(C15,G.pos[HOME]);if(late())yield;const i=Math.floor(x);if(late())yield;const j=3*(M0[C15]+i);if(late())yield;const q=x-i;if(late())yield;return[mix(pts[j],pts[j+3],q),mix(pts[j+1],pts[j+4],q),mix(pts[j+2],pts[j+5],q)];})());if(late())yield;let last=-1;if(late())yield;const ZOOM=16;if(late())yield;const eu=new THREE.Euler();if(late())yield;const m4=new THREE.Matrix4();if(late())yield;
 return Object.assign(set,{
 params:{genome_all:0,genome_bap:0,genome_few:0,genome_gene:0,genome_casp:0,genome_two:0,genome_who:0},
 mood:{top:'#12122a',low:'#090914',pool:'#3a3763',size:.95,up:.08},
 update(S,t){
 own.now=t;if(t<own.t0)own.t0=t;const e=S.genome_all,wait=e<=0&&S.entry_a>.05&&S.genome_a<.97;lamp.visible=!wait;
 const out=Math.log(ZOOM)*st(0,.74,e),near15=st(.45,1.0,out),seen=st(.34,.64,e),go=st(.26,.84,e),mx=h15[0]*go,my=h15[1]*go,mz=h15[2]*go;
 thread.vis(wait?0:1-st(.45,.85,out),wait?0:1-st(.1,.75,out));thread.scale.setScalar(TS*Math.exp(-out));uThr.value.x=t;strand.visible=near15>0;beads.visible=seen>0;if(seen>0)geo.setDrawRange(0,Infinity);else geo.setDrawRange(6*(M0[C15]-C15),6*N[C15]);uMove.value.set(mx,my,mz,t);uZoom.value.set(h15[0],h15[1],h15[2],ZOOM*Math.exp(-out));
 const mine=own.sub>=0&&e>=1&&S.genome_two+S.genome_gene+S.genome_casp===0,b=mine?clamp((t-own.t0)/2.2):S.genome_bap,fw=mine?0:S.genome_few,cs=S.genome_casp,gn=Math.max(S.genome_gene,st(0,.1,cs)),two=S.genome_two,who=mine?-1:Math.round(S.genome_who);f.gain(1.25,.85,.8,1.05);f.fog(3.2,.7);{const id=mine?own.sub:EXPO.ids[WHO[who]||'bap'];if(id!==whose)follow(id);}
 if(e!==last){for(let c=0;c<NC;c++)ends(c,c===C15?1:st(0,1,clamp((e-.34-.012*Math.abs(c-C15))/.44)));last=e;}
 const lift=st(0,.8,gn)*(1-st(0,.35,two));uLift.value.set(LIFT[0]*lift,LIFT[1]*lift,LIFT[2]*lift,st(0,.4,lift));eu.copy(LEAN);eu.x*=lift;eu.z*=lift;uTurn.value.setFromMatrix4(m4.makeRotationFromEuler(eu));
 const low=Math.max(st(0,.5,two),.45*st(0,1,fw));uWay.value.set(near15,seen*(1-.72*lift),1.35-.75*low,1-.72*lift);
 uLit.value.set(b,fw,Math.max(cs,gn),two);uLit2.value.set(.075*(1-fw),Math.max(st(0,.5,fw),st(0,.25,gn),st(0,.1,two)),st(.12,.5,fw),st(0,.06,b)*(who===0?1:0));beads.geometry.instanceCount=uLit2.value.y>=1?FEWER:NG;
 const lx=mx,ly=my,lz=mz,quiet=1-Math.max(st(0,.4,fw),st(0,.3,gn),st(0,.3,two)),gx=rest[0]+uLift.value.x,gy=rest[1]+uLift.value.y,gz=rest[2]+uLift.value.z;lamp.put(0,lx,ly,lz,.085,C.bap,.75*(1-.8*st(.4,1,e))*quiet);lamp.put(1,lx,ly,lz+.004,.020,'#ffe2c0',.9*quiet);lamp.put(2,gx,gy,gz+.01,.05+.05*cs,C.thread,.55*gn*(1-two));lamp.put(3,gx,gy,gz+.012,.02,'#fff0d0',.8*gn*(1-two));{const g=own.gene>=0&&e>=1?3*own.gene:-1;lamp.put(4,g<0?0:where[g],g<0?0:where[g+1],g<0?0:where[g+2]+.034,.034,'#ffe9c4',g<0?0:.95);}lamp.sent();
 for(const k of WHO)if(k!=='des'&&k!=='zea'){H[k].put(HANG[0],HANG[1],HANG[2],.125,WHO[who]===k?st(0,.10,b):0);H[k].tumble(t);}
 for(const k of DZ){const p=J.pair[k],m=WHO[who]===k?st(0,.10,b)*(1-two):0;if(m>two)H[k].put(HANG[0],HANG[1],HANG[2],.125,m);else H[k].put(p.at[0],p.at[1],p.at[2],p.r,st(0,.45,two));H[k].tumble(t);}
 {const i=mine?own.sub:RASP;if(i!==drawn){drawn=i;pic.show(i);}pic.put(HANG[0],HANG[1],HANG[2],.115,mine?st(0,.25,b):st(0,.35,fw));pic.tumble(t);}
 threads3.visible=fw>0||b>0;dust.visible=rods.visible=cs>0;uFlow.value=clamp(cs/.42);comet.visible=cs>.18;comet.material.uniforms.uGrow.value=st(.18,1,cs);ties.visible=two>0;ties.material.uniforms.uGrow.value=st(.25,1,two);set.stop=1-.8*cs;
 const en=ER*st(.1,.8,gn)*(1-st(0,.4,two));enz.visible=en>1e-5;if(enz.visible){enz.position.set(EAT[0]-at0[0]+gx,EAT[1]-at0[1]+gy,EAT[2]-at0[2]+gz);enz.scale.setScalar(en);enz.rotation.set(.12*Math.sin(.4*t),.35*Math.sin(.21*t),.3+.08*Math.sin(.3*t));}
 },
 api:()=>api,
 anchors:{core:()=>[0,0,0],casp:()=>[at0[0]-.16,at0[1]-.05,at0[2]+.04],enzyme:()=>[EAT[0]-.06,EAT[1]-.17,EAT[2]+.05],rasp:()=>[HANG[0],HANG[1]-.14,HANG[2]],rk:()=>[HANG[0]-.03,HANG[1]-.085,HANG[2]+.02],few0:()=>spot(few[0]),few1:()=>spot(few[1]),few2:()=>spot(few[2]),home:()=>[lamp.at.iPos[0],lamp.at.iPos[1],lamp.at.iPos[2]],hang:()=>HANG,des:()=>[J.pair.des.at[0],J.pair.des.at[1]+.27,J.pair.des.at[2]],zea:()=>[J.pair.zea.at[0],J.pair.zea.at[1]+.27,J.pair.zea.at[2]]},
 labels:[...WHO.slice(0,7).map((k,i)=>['rasp','genome.w.'+k,S=>(own.sub<0&&Math.round(S.genome_who)===i?st(.1,.3,S.genome_bap):0)]),['rk','lbl.rasp',S=>(own.sub<0?st(.3,.6,S.genome_few):0)],...few.map((g,i)=>['few'+i,null,S=>(own.sub<0?st(.7,1,S.genome_few):0),G.sym[g]]),['casp','lbl.casp',S=>st(.5,1,S.genome_gene)],['enzyme','lbl.enzyme',S=>st(.5,1,S.genome_gene)],['des','genome.w.des',S=>st(.5,1,S.genome_two)],['zea','genome.w.zea',S=>st(.5,1,S.genome_two)]].map(([at,k,alpha,name])=>({text:()=>[name||T(k).replace(/<[^>]*>/g,''),''],at,alpha})),
 cam:{default:[0,6,2.9,0,0,0],join:J.gene.view,all:[0,3,2.75,0,-.05,-.2],casp:[10,4,1.75,at0[0]+.05,at0[1]-.03,at0[2]],pair:J.pair.view,two:J.pair.view},
 controls:[{key:'view',label:T('genome.view'),options:[['all',T('genome.v.all')],['casp',T('genome.v.casp')],['two',T('genome.v.pair')]]},
 {key:'who',label:T('genome.who'),when:c=>c.view==='all',options:[...WHO.slice(0,7).map((k,i)=>[String(i),T('genome.w.'+k)]),['few',T('genome.w.rasp')],['none',T('genome.w.none')]]}],
 explore(c){const all=c.view!=='casp'&&c.view!=='two',few=c.who==='few',no=c.who==='none';return{genome_all:1,genome_who:few||no?0:+c.who||0,genome_bap:all&&!few&&!no?1:0,genome_few:all&&few?1:0,genome_gene:c.view==='casp'?1:0,genome_casp:c.view==='casp'?1:0,genome_two:c.view==='two'?1:0};},
 });
});
SETS.genome.fit={all:[0,0,.82,-.27,0,0],casp:[0,0,.10,-.12,0,0],two:[0,0,.7,-.20,0,0],pair:[0,0,.40,-.20,0,0]};
SETS.genome.prep=ms=>MODELS.prep('heroes genes genome mols subs',ms);
SETS.pair=inSlices(function*(K){
 const set=K.newSet('pair');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const v4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;const glsl=c=>`vec3(${FX.lin(c).map(v=>v.toFixed(4)).join(', ')})`;if(late())yield;
 const M=MODELS.meta('pair');if(late())yield;const geo=n=>MODELS.geo('pair',n);if(late())yield;const HOME=[-.13,-.13,.0];if(late())yield;const rec=new THREE.Group();if(late())yield;set.group.add(rec);if(late())yield;f.gain(1.12,.82,.8,1);if(late())yield;
 let sd=11;if(late())yield;const R=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;
 const guest=(name,j)=>{
 const g=MODELS.geo('heroes',name),P=g.attributes.position.array,[b0,b1]=g.userData.box,X=MOL.info(name).x,D=M.guests[name].d,r=MOL.info(name).r,n=P.length/3,d=new Float32Array(3*n),s2=2*(.42/r)*(.42/r);
 for(let i=0;i<n;i++){const x=b0[0]+P[3*i]/65535*b1[0],y=b0[1]+P[3*i+1]/65535*b1[1],z=b0[2]+P[3*i+2]/65535*b1[2];let w=0,a=0,b=0,c=0;for(let k=0;k<X.length;k++){const q=X[k],u=(q[0]-x)**2+(q[1]-y)**2+(q[2]-z)**2;if(u>12*s2)continue;const e=Math.exp(-u/s2);w+=e;a+=e*D[k][0];b+=e*D[k][1];c+=e*D[k][2];}if(w){d[3*i]=a/w;d[3*i+1]=b/w;d[3*i+2]=c/w;}}
 if(!g.attributes.aFit)g.setAttribute('aFit',new THREE.BufferAttribute(d,3));
 const uFit={value:0},h=MOL.hero(K,set,name,{look:{uniforms:{uFit},head:'uniform float uFit;\n#ifdef attribute\nattribute vec3 aFit;\n#endif',move:'p += aFit * uFit;',body:'m.emi += m.col * (0.34 * uFit * uFit);'}}),q=M.guests[name];
 return Object.assign(h,{j,uFit,q1:new THREE.Quaternion(...q.q),t:q.t,r1:q.r,q0:new THREE.Quaternion()});
 };if(late())yield;
 const G=[guest('des',J.pair.des),guest('zea',J.pair.zea)];if(late())yield;
 const uGh={value:0};if(late())yield;const ghost=new THREE.Mesh(G[0].mesh.geometry,(late()?(yield):0,FX.glass(set,{geo:G[0].mesh.geometry,col:'#ff86a4',cover:.10,edge:.85,shine:.5,emi:FX.lin('#ff6f95').map(x=>.55*x),rough:.25,uniforms:{uGh},head:'#ifdef attribute\nattribute vec3 aFit;\n#endif\nuniform float uGh;',move:'p += aFit + n * 0.018;',last:'vOn *= uGh;'})));if(late())yield;ghost.name='the first, as a ghost';if(late())yield;ghost.frustumCulled=false;if(late())yield;ghost.renderOrder=6;if(late())yield;set.group.add(ghost);if(late())yield;
 {const h=G[0];if(late())yield;ghost.position.set(HOME[0]+h.t[0],HOME[1]+h.t[1],HOME[2]+h.t[2]);if(late())yield;ghost.quaternion.copy(h.q1);if(late())yield;ghost.scale.setScalar(h.r1);}if(late())yield;
 const WAIT=[[-.80,.26,-.55],[.72,.38,-.50]];if(late())yield;const _h=[0,0,0];if(late())yield;
 function go(h,v,t,w){
 for(let c=0;c<3;c++)_h[c]=mix(h.j.at[c],WAIT[h===G[0]?0:1][c],w);
 const e=v<1?v:2-v,a=st(0,.74,e),b=st(.52,1,e),side=_h[0]<0?-1:1,x1=HOME[0]+h.t[0],y1=HOME[1]+h.t[1],z1=HOME[2]+h.t[2],arc=Math.sin(Math.PI*a);
 h.put(mix(mix(_h[0],x1+side*.03,a),x1,b),mix(mix(_h[1],y1+.03,a)+.07*arc,y1,b),mix(mix(_h[2],z1+.46,a)+.17*arc,z1,b),mix(h.j.r,h.r1,st(.05,.75,e)));
 h.tumble(t);h.q0.copy(h.mesh.quaternion);h.mesh.quaternion.copy(h.q0).slerp(h.q1,st(.12,.88,e));h.uFit.value=st(.3,.85,e);
 }
 const O=MODELS.meta('pair_origin');if(late())yield;const ogeo=n=>MODELS.geo('pair_origin',n);if(late())yield;const from=new THREE.Group();if(late())yield;const uFrom={value:0};if(late())yield;const lit='vOn *= uFrom;';if(late())yield;const FH='uniform float uFrom;';if(late())yield;set.group.add(from);if(late())yield;
 const thing=(n,o,name)=>{const m=A.solid(ogeo(n),Object.assign({uniforms:{uFrom},last:lit},o,{head:FH+(o.head||'')}),from);m.name=name;return m;};if(late())yield;
 {
 const AMB=glsl('#ff8a1f');if(late())yield;
 const press='varying vec4 vT; \n#ifdef attribute\nattribute vec4 aKind;\n#endif';if(late())yield;const pressed='vT = aKind / 127.5 - 1.0;';if(late())yield;const line='if (vT.z > 0.5) { float d = abs(vT.x) / max(fwidth(vT.x), 0.03); m.col *= 1.0 - 0.45 * exp(-d * d * 0.5) * step(length(vT.xy), 0.93); }';if(late())yield;
 thing('pills',{wrap:.24,thin:.3,head:press,move:pressed,body:line+' if (vT.w > 0.0) m.emi += m.col * 0.10;'},'tablets');if(late())yield;
 thing('wall',{wrap:.3,body:'m.emi += m.col * 0.55;'},'the bottle, inside');if(late())yield;
 thing('label',{uv:1,map:MODELS.tex('pair_origin','label'),wrap:.2,grain:{tile:7,scale:5,bump:.22,col:.05,rough:.1}},'label');if(late())yield;
 thing('kernels',{coat:.55,thin:.55,wrap:.22,body:'m.coat *= smoothstep(0.62, 0.36, m.rough);'},'maize');if(late())yield;
 thing('cob',{wrap:.25,thin:.2},'cob and cork');if(late())yield;
 thing('husk',{side:THREE.DoubleSide,wrap:.35,thin:.8,head:'varying vec2 vK;\n#ifdef attribute\nattribute vec4 aKind;\n#endif',move:'vK = aKind.xy / 255.0;',body:'{ float u = vK.x * 58.0 + 0.6 * sin(vK.y * 9.0), w = fwidth(u), k = 1.0 - smoothstep(0.25, 0.9, w); m.col *= 1.0 + k * (0.13 * sin(u * 6.2832) + 0.06 * sin(u * 2.3 + 1.0)); m.n = normalize(m.n + k * 0.16 * cos(u * 6.2832) * normalize(dFdx(vP) * dFdx(u) + dFdy(vP) * dFdy(u) + 1e-6)); }'},'husks');if(late())yield;
 const gl=new THREE.Mesh(ogeo('glass'),(late()?(yield):0,FX.glass(set,{geo:ogeo('glass'),cover:.16,edge:.97,shine:1.25,rough:.05,uniforms:{uFrom},head:FH,last:lit})));if(late())yield;gl.renderOrder=8;if(late())yield;gl.name='brown glass';if(late())yield;from.add(gl);if(late())yield;
 const gd=new THREE.Mesh(ogeo('glass'),(late()?(yield):0,FX.solid(set,{geo:ogeo('glass')})));if(late())yield;gd.material.colorWrite=false;if(late())yield;gd.renderOrder=900;if(late())yield;gd.name='its depth';if(late())yield;Object.defineProperty(gd,'visible',{configurable:true,get:()=>FX.u.uFin.value<.5&&uFrom.value>.5,set(){}});if(late())yield;from.add(gd);if(late())yield;
 const hp=MODELS.arr('pair_origin','hp');if(late())yield;const hd=MODELS.arr('pair_origin','hd');if(late())yield;const hc=MODELS.arr('pair_origin','hc');if(late())yield;const H=O.hairs;if(late())yield;const n=hp.length/3;if(late())yield;const SG=3;if(late())yield;const g=new THREE.InstancedBufferGeometry();if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;
 for(let i=0;i<=SG;i++){if(late())yield;P.push(-1,i/SG,0,1,i/SG,0);}if(late())yield;for(let i=0;i<SG;i++){if(late())yield;const a=2*i;I.push(a,a+1,a+2,a+2,a+1,a+3);}if(late())yield;
 const iR=new Float32Array(4*n);if(late())yield;const iD=new Float32Array(3*n);if(late())yield;const iC=new Uint8Array(4*n);if(late())yield;const iK=new Uint8Array(4*n);if(late())yield;for(let i=0;i<n;i++){if(late())yield;for(let c=0;c<3;c++){if(late8())yield;iR[4*i+c]=H[0][c]+hp[3*i+c]/65535*H[1][c];iD[3*i+c]=H[2][c]+hd[3*i+c]/65535*H[3][c];iC[4*i+c]=hc[5*i+c];}iR[4*i+3]=R();iK[4*i]=hc[5*i+3];iK[4*i+1]=hc[5*i+4];}if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;g.setAttribute('iRoot',new THREE.InstancedBufferAttribute(iR,4));if(late())yield;g.setAttribute('iWay',new THREE.InstancedBufferAttribute(iD,3));if(late())yield;g.setAttribute('iHue',new THREE.InstancedBufferAttribute(iC,4,true));if(late())yield;g.setAttribute('iLit',new THREE.InstancedBufferAttribute(iK,4,true));if(late())yield;g.instanceCount=n;if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;
 const hair=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,rough:.8,wrap:.5,side:THREE.DoubleSide,uniforms:{uFrom},head:FH+'\n#ifdef attribute\nattribute vec4 iRoot, iHue, iLit; attribute vec3 iWay;\n#endif',move:`
float u = position.y, L = length(iWay), s = iRoot.w * 6.2832; vec3 D = iWay / L, e1 = normalize(cross(D, vec3(0.31, 0.83, 0.46))), e2 = cross(D, e1); p = iRoot.xyz + iWay * u + (e1 * sin(u * 5.2 + s) + e2 * cos(u * 4.6 + s * 1.7) - e1 * sin(s) - e2 * cos(s * 1.7)) * L * (L > 0.045 ? 0.22 : 0.42) * u; p.y -= step(0.045, L) * u * u * L * 0.75; p.y = max(p.y, ${(O.FY+.002).toFixed(4)}); n = normalize(D * 0.6 + e1 * cos(s) + vec3(0.0, 0.6, 0.0)); vCol.rgb = iHue.rgb * iHue.rgb;`,
 last:`{ vec3 F = normalize(eye - vP), T = normalize(iWay + 0.001), sd = normalize(cross(T, F)); float w0 = 0.00050 * (1.0 - 0.6 * u), w = max(w0, 0.42 * fxWide(fxClip(vP))); vP += sd * (position.x * w); vBake.xy = iLit.xy * (0.55 + 0.45 * u); vOn *= uFrom; }`})));if(late())yield;hair.frustumCulled=false;if(late())yield;hair.name='mould';if(late())yield;from.add(hair);if(late())yield;
 const[x0,x1,z0,z1,gx,gz]=O.floor;if(late())yield;const FS=MODELS.arr('pair_origin','floor');if(late())yield;const px=new Uint8Array(4*gx*gz);if(late())yield;for(let i=0;i<gx;i++){if(late())yield;for(let j=0;j<gz;j++){if(late8())yield;for(let k=0;k<2;k++){if(late8())yield;px[4*(j*gx+i)+k]=FS[2*(i*gz+j)+k];}}}if(late())yield;const uSh={value:new THREE.DataTexture(px,gx,gz)};if(late())yield;uSh.value.minFilter=uSh.value.magFilter=THREE.LinearFilter;if(late())yield;uSh.value.needsUpdate=true;if(late())yield;K.shared&&K.shared.add&&K.shared.add(uSh.value);if(late())yield;
 const fl=(yield*FX.floor.bits(set,{r:1.35,y:O.FY,rings:16,sectors:48,col:'#6b5a55',rough:.5,gloss:.5,uniforms:{uFrom,uSh},head:FH+'varying vec2 vXZ; uniform sampler2D uSh;',move:'vXZ = p.xz;',last:lit,body:`{ vec2 sh = texture2D(uSh, vec2((vXZ.x - ${x0.toFixed(3)}) / ${(x1-x0).toFixed(3)}, (vXZ.y - ${z0.toFixed(3)}) / ${(z1-z0).toFixed(3)})).rg; c *= 0.10 + 0.32 * sh.r + 0.62 * sh.r * sh.g; vec2 q = vXZ - vec2(${(O.mouth[0]+.115).toFixed(3)}, ${(O.mouth[2]-.125).toFixed(3)}), a = normalize(vec2(0.62, -0.58)); float s = dot(q, a), t = dot(q, vec2(-a.y, a.x)); c += ${AMB} * (0.30 * exp(-s * s * 70.0 - t * t * 190.0) + 0.55 * exp(-pow((s - 0.05) * 9.0, 2.0) - pow((t - 0.012) * 60.0, 2.0))) * k; }`}));if(late())yield;fl.name='floor';if(late())yield;from.add(fl);
 }if(late())yield;
 const rise=G.map((h,k)=>{const e=A.copies(ogeo(k?'zea':'des'),7,{rough:.5,coat:.4,wrap:.12,uniforms:{uFrom},head:FH,last:lit},from);e.name='rising';return e;});if(late())yield;const RQ=new THREE.Quaternion();if(late())yield;const RA=new THREE.Vector3();if(late())yield;
 const SRC=[[O.mouth[0],O.mouth[1]-.10,O.mouth[2]],O.sick];if(late())yield;const drift=(k,on,t)=>{const e=rise[k],h=G[k].j,s0=SRC[k],Q=e.geometry.attributes.iQuat.array;for(let i=0;i<7;i++){const u=(i/7+.085*t)%1,w=Math.sin(3.1416*Math.min(1,u*1.02)),a=2.4*i+.5*t;e.put(i,mix(s0[0],h.at[0],u*u*(3-2*u))+.05*w*Math.sin(a)*u,mix(s0[1],h.at[1]-.06,u),mix(s0[2],h.at[2],u)+.05*w*Math.cos(a)*u,on*(.018+.030*u)*Math.min(1,9*u)*Math.min(1,7*(1-u)));RA.set(Math.sin(i),Math.cos(2*i),.4).normalize();RQ.setFromAxisAngle(RA,.6*t+i);Q[4*i]=RQ.x;Q[4*i+1]=RQ.y;Q[4*i+2]=RQ.z;Q[4*i+3]=RQ.w;}e.sent();};if(late())yield;
 const uRec=v4(0,0,0,0);if(late())yield;const RH='#ifdef attribute\nattribute vec4 aKind;\n#endif\nvarying float vCut; uniform vec4 uRec;';if(late())yield;const dark='vOn *= uRec.x;';if(late())yield;
 const skin={rough:.62,wrap:.34,thin:.10,grain:{tile:5,scale:7,bump:.22,col:.10,rough:.15}};if(late())yield;
 const body=A.solid(geo('body'),Object.assign({},skin,{uv:1,uniforms:{uRec,uCut:{value:MODELS.tex('pair','cut')}},head:RH+' uniform sampler2D uCut;',move:'vCut = aKind.x / 255.0;',last:dark,body:`if (vCut > 0.02) { vec3 t = texture2D(uCut, vUv).rgb; float k = smoothstep(0.35, 0.65, vCut); m.col = mix(m.col, mix(${glsl('#5a7480')}, t * t, smoothstep(0.0, 0.06, uRec.y)), k); m.rough = mix(m.rough, 0.92, k); m.n = normalize(mix(m.n, normalize(vN), k)); }`}),rec);if(late())yield;body.name='receptor';if(late())yield;
 const cover=A.solid(geo('cover'),Object.assign({},skin,{side:THREE.DoubleSide,uniforms:{uRec},head:RH,move:'vCut = aKind.x / 255.0;',last:dark,body:`{ float e = vCut - uRec.y * 1.12 + 0.06; if (e < 0.0) discard; float k = smoothstep(0.03, 0.0, e) * step(0.001, uRec.y); m.col *= 1.0 - 0.5 * max(k, gl_FrontFacing ? 0.0 : 0.8); }`}),rec);if(late())yield;cover.name='wall';if(late())yield;
 const pivot=new THREE.Group();if(late())yield;const lid=A.solid(geo('lid'),Object.assign({},skin,{uniforms:{uRec},head:'uniform vec4 uRec;',last:dark}),pivot);if(late())yield;const hinge=M.lid[1];if(late())yield;pivot.position.set(...hinge);if(late())yield;lid.position.set(-hinge[0],-hinge[1],-hinge[2]);if(late())yield;rec.add(pivot);if(late())yield;lid.name='helix 12';if(late())yield;
 const hold=A.solid(geo('hold'),{rough:.4,wrap:.15,coat:.4,uniforms:{uRec},head:'uniform vec4 uRec;',last:dark,body:'m.emi += m.col * (0.55 * uRec.w);'},rec);if(late())yield;hold.name='what holds';if(late())yield;
 const FARS=[[-.86,.02,-.50,.60,.24],[.84,.16,-.52,.50,.20],[.20,.60,-.78,.42,.15],[-.46,-.60,-.62,.55,.22],[.70,-.52,-.52,.52,.24],[-.36,.70,-.70,.36,.13],[-.40,.30,-.92,.38,.11],[.44,-.68,-.64,.42,.15],[.34,.04,-.98,.44,.13]];if(late())yield;
 const uFar={value:0};if(late())yield;const far=A.copies(geo('far'),FARS.length,Object.assign({},skin,{grain:{tile:5,scale:7,bump:.12,col:.06,rough:.1},uniforms:{uFar},head:'#ifdef attribute\nattribute float iDim;\n#endif\nuniform float uFar;',last:'vOn *= uFar * iDim;'}));if(late())yield;far.name='far proteins';if(late())yield;
 far.geometry.setAttribute('iDim',new THREE.InstancedBufferAttribute(new Float32Array(FARS.map(q=>q[4])),1));if(late())yield;
 const FQ=FARS.map((q,i)=>({q:new THREE.Quaternion().setFromEuler(new THREE.Euler(1.7*i,2.3*i+.4,.9*i)),a:new THREE.Vector3(Math.sin(3*i+1),Math.cos(5*i),Math.sin(7*i+1)).normalize()}));if(late())yield;const dq=new THREE.Quaternion();if(late())yield;const fQ=far.geometry.attributes.iQuat.array;if(late())yield;
 const F=EXPO.facts;if(late())yield;const NS=F.shared;if(late())yield;const own=[F.des-NS,F.zea-NS];if(late())yield;const NB=NS+own[0]+own[1];if(late())yield;const at=new Float32Array(3*NB);if(late())yield;const seed=new Float32Array(NB);if(late())yield;const of=new Int8Array(NB);if(late())yield;const PA=J.pair.des.at;if(late())yield;const PB=J.pair.zea.at;if(late())yield;
 {const ball=(c,r,i,low)=>{let x,y,z;do{x=2*R()-1;y=2*R()-1;z=2*R()-1;}while(x*x+y*y+z*z>1||x*x+y*y+z*z<.02);at[3*i]=c[0]+r[0]*x;at[3*i+1]=c[1]+r[1]*y;at[3*i+2]=c[2]+r[2]*z;};if(late())yield;
 for(let i=0;i<NB;i++){if(late())yield;const s=i<NS?0:i<NS+own[0]?-1:1;of[i]=s;seed[i]=R();if(!s)ball([0,-.24,.06],[.40,.27,.36],i);else ball([s*.74,-.30,-.02],[.27,.40,.38],i);}if(late())yield;
 at.set([-.17,-.20,.36],3*EXPO.shared.indexOf('ESR1'));if(late())yield;at.set([.15,-.34,.37],3*EXPO.shared.indexOf('PGR'));}if(late())yield;
 const uP=v4(0,0,0,0);if(late())yield;const uTie=v4(0,0,0,0);if(late())yield;const uTie2=v4(0,0,0,0);if(late())yield;const uni={uP,uTie,uTie2};if(late())yield;
 const WAY=`uniform vec4 uP, uTie, uTie2;
const vec3 cA = vec3(${PA.join(', ')}), cB = vec3(${PB.join(', ')});
vec3 pHang(vec3 b, float s) { return b + 0.010 * vec3(sin(uT * 0.61 + s * 40.0), 0.5 * sin(uT * 0.83 + s * 71.0), sin(uT * 0.47 + s * 93.0)); }
vec3 pFrom(float s, float seed) { return (s < 0.0 ? cA : cB) + 0.075 * vec3(sin(seed * 211.0), 0.6 * sin(seed * 97.0), sin(seed * 53.0)); }
vec3 pBez(vec3 a, vec3 c, vec3 b, float u) { return mix(mix(a, c, u), mix(c, b, u), u); }

vec3 pYarn(vec3 bead, float seed, float ph, float rho, float u) {
vec3 a = pFrom(-1.0, seed), b = pFrom(1.0, fract(seed * 7.7)), h = pHang(bead, seed), c = 2.0 * h - 0.5 * (a + b), free = pBez(a, c, b, u); float m = abs(2.0 * u - 1.0);
float g = smoothstep(0.0, 1.0, uTie.x * 1.7 - 0.7 * m), tail = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u), an = ph + 6.28318 * uTie.y * (u - 0.5), R = uTie.z * (0.82 + 0.30 * sin(6.28318 * (2.6 * u + seed))) * rho;
vec3 y = mix(cA, cB, u); y.y += -uTie.w * 4.0 * u * (1.0 - u) + uTie2.x * sin(3.14159 * u); y += (vec3(0.0, cos(an), sin(an)) * R) * mix(0.35, 1.0, tail) + (1.0 - tail) * (1.0 - uTie2.y) * 0.4 * (u < 0.5 ? a - cA : b - cB); return mix(free, y, g); }
`;if(late())yield;
 const SEG=14;if(late())yield;const nT=2*NS+own[0]+own[1];if(late())yield;const hair=(yield*FX.threads.bits(set,nT*SEG,{light:1,minPx:.75,uniforms:uni,head:'#ifdef attribute\n'+WAY+'\n#endif',move:`
{ vec3 bead = pHang(iA.xyz, iB.z), a = pFrom(iB.x, iB.x > 0.0 && iB.y > 0.5 ? fract(iB.z * 7.7) : iB.z), b0 = pFrom(-iB.x, iB.x > 0.0 ? iB.z : fract(iB.z * 7.7)), c = iB.y > 0.5 ? bead + 0.25 * (a - b0) : bead + vec3(0.10 * (a.x - bead.x), 0.62 * (a.y - bead.y) + 0.05, 0.10 * (a.z - bead.z));
float down = clamp(uP.x * 1.55 - 0.55 * iB.z, 0.0, 1.0) * (iB.y > 0.5 ? 1.0 : 1.0 - uP.z); down = down * down * (3.0 - 2.0 * down); float u0 = iTa.x * down, u1 = iTa.y * down;
A = pBez(a, c, bead, u0); B = pBez(a, c, bead, u1); Ta = pBez(a, c, bead, u0 + 0.02) - pBez(a, c, bead, u0 - 0.02); Tb = pBez(a, c, bead, u1 + 0.02) - pBez(a, c, bead, u1 - 0.02);
vec3 gold = ${glsl(C.thread)}; if (iB.y > 0.5) { col = mix(col, gold, uP.y); light *= mix(1.0, 1.7, uP.y) * (1.0 - uP.w); } else light *= 1.0 - 0.72 * uP.y; light *= down > 0.001 ? 1.0 - 0.45 * u1 / max(down, 0.01) * (1.0 - uP.y) : 0.0; }`}));if(late())yield;hair.name='threads to genes';if(late())yield;set.group.add(hair);if(late())yield;
 {const T=hair.at;if(late())yield;const sq=c=>FX.lin(c).map(x=>Math.round(255*Math.sqrt(x)));if(late())yield;const col={'-1':sq(C.des),1:sq(C.zea)};if(late())yield;let k=0;if(late())yield;const lay=(i,s,both)=>{for(let j=0;j<SEG;j++,k++){T.iA.set([at[3*i],at[3*i+1],at[3*i+2],.0011],4*k);T.iB.set([s,both,seed[i],.0011],4*k);T.iTa.set([j/SEG,(j+1)/SEG,0],3*k);T.iCol.set([...col[s],120],4*k);T.iAux.set([0,255,255*seed[i],0],4*k);}};if(late())yield;
 for(let i=0;i<NB;i++){if(late())yield;if(of[i])lay(i,of[i],0);else{lay(i,-1,1);lay(i,1,1);}}if(late())yield;hair.sent();}if(late())yield;
 const beads=A.beads(NB,{rough:.3,coat:.6,minPx:.9,glow:1.5,uniforms:uni,head:'#ifdef attribute\nattribute vec4 iWay;\n'+WAY+'\n#endif',move:`
{ float s = iWay.x, own = iWay.y, down = clamp((uP.x * 1.55 - 0.55 * s - 0.80) * 5.0, 0.0, 1.0); P = own > 0.5 ? pHang(P, s) : pYarn(P, s, iWay.z, iWay.w, mix(0.5, 0.08 + 0.84 * fract(s * 13.0), smoothstep(0.0, 0.8, uTie.x)));
r *= down * down * (3.0 - 2.0 * down); vec3 gold = ${glsl(C.thread)}; if (own > 0.5) { r *= (1.0 - 0.25 * uP.y) * (1.0 - uP.z); col *= 1.0 - 0.6 * uP.y; } else { col = mix(col, gold, uP.y); lit = 0.75 * uP.y; r *= (1.0 + 0.35 * uP.y) * (1.0 - 0.80 * smoothstep(0.1, 0.9, uTie.x)) * (1.0 - uTie2.y); } }`});if(late())yield;beads.name='genes';if(late())yield;
 {const w=new Float32Array(4*NB);if(late())yield;for(let i=0;i<NB;i++){if(late())yield;beads.put(i,at[3*i],at[3*i+1],at[3*i+2],of[i]? .0075:.0095,of[i]<0?C.des:of[i]>0?C.zea:'#e8c6dc',0);w.set([seed[i],of[i]?1:0,i*2.39996,Math.sqrt((i+.5)/NS)],4*i);}if(late())yield;beads.geometry.setAttribute('iWay',new THREE.InstancedBufferAttribute(w,4));if(late())yield;beads.sent();}if(late())yield;
 const YS=124;if(late())yield;const yarn=(yield*(function*(){
 const g=new THREE.InstancedBufferGeometry();if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;for(let i=0;i<=YS;i++){if(late())yield;P.push(-1,i/YS,0,1,i/YS,0);}if(late())yield;for(let i=0;i<YS;i++){if(late())yield;const a=2*i;I.push(a,a+1,a+2,a+2,a+1,a+3);}if(late())yield;
 const iB=new Float32Array(4*NS);if(late())yield;const iW=new Float32Array(2*NS);if(late())yield;for(let i=0;i<NS;i++){if(late())yield;iB.set([at[3*i],at[3*i+1],at[3*i+2],seed[i]],4*i);iW.set([i*2.39996,Math.sqrt((i+.5)/NS)],2*i);}if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;g.setAttribute('iBead',new THREE.InstancedBufferAttribute(iB,4));if(late())yield;g.setAttribute('iWay2',new THREE.InstancedBufferAttribute(iW,2));if(late())yield;g.instanceCount=NS;if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,rough:.34,wrap:.2,side:THREE.DoubleSide,col:'#dc9b40',uniforms:uni,head:'varying vec3 vSide, vFwd, vRad; varying vec2 vRho;\n'+'#ifdef attribute\nattribute vec4 iBead; attribute vec2 iWay2;\n'+WAY+'\n#else\nuniform vec4 uP, uTie2;\n#endif',move:`
float u = position.y, wide = uTie2.z; p = pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u); n = normalize(pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u + 0.004) - pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u - 0.004)); vRho = vec2(iWay2.y, position.x); { float an = iWay2.x + 6.28318 * uTie.y * (u - 0.5); vRad = vec3(0.0, cos(an), sin(an)) * smoothstep(0.0, 1.0, uTie.x * 1.7 - 0.7 * abs(2.0 * u - 1.0)); }`,
 last:'{ vec3 F = normalize(eye - vP); vSide = normalize(cross(vN, F)); vFwd = cross(vSide, vN); if (dot(vFwd, F) < 0.0) vFwd = -vFwd; float w = max(wide, 0.55 * fxWide(fxClip(vP))); vP += vSide * (position.x * w); vP += F * (0.35 * w); vOn *= min(1.0, wide / w * 1.15); }',
 body:`float s1 = clamp(vRho.y, -1.0, 1.0), g1 = dot(vRad, vRad); vec3 Fb = normalize(vSide * s1 + vFwd * sqrt(max(1.0 - s1 * s1, 0.02))); m.n = normalize(Fb + 0.85 * vRad * vRho.x); float dp = mix(1.0, 0.16 + 0.84 * vRho.x * vRho.x, g1) * mix(1.0, 0.55 + 0.45 * sqrt(max(1.0 - s1 * s1, 0.0)), g1); m.open = dp; m.sun = dp * mix(1.0, clamp(0.75 + 0.6 * dot(vRad, uKey), 0.0, 1.0), g1);
{ vec3 T = normalize(cross(vSide, vFwd)), H = normalize(uKey + V); float th = dot(T, H); m.emi += ${glsl('#ffe2a0')} * (0.85 * pow(max(1.0 - th * th, 0.0), 60.0) * m.sun * clamp(dot(m.n, uKey) + 0.2, 0.0, 1.0)); } m.emi += m.col * (0.12 * dp + uTie2.w);`})));if(late())yield;e.frustumCulled=false;if(late())yield;e.name='yarn';if(late())yield;set.group.add(e);if(late())yield;return e;
 })());if(late())yield;
 const tie=A.links(1,{light:1.2,hot:.35,minPx:1});if(late())yield;tie.name='the thread';if(late())yield;
 const grip=A.links(6,{light:1,hot:.3,minPx:.8});if(late())yield;grip.name='grips';if(late())yield;
 const GR=[M.grips.des,M.grips.zea];if(late())yield;
 const _a=[0,0,0];if(late())yield;const _b=[0,0,0];if(late())yield;const hx=(S,k)=>{const v=k?S.pair_zea:S.pair_des;return Math.max(st(.95,1,v)*(1-st(1.0,1.08,v)),k?0:S.pair_both);};if(late())yield;
 return Object.assign(set,{
 params:{pair_from:0,pair_far:0,pair_er:0,pair_des:0,pair_zea:0,pair_both:0,pair_genes:0,pair_same:0,pair_tie:0},
 mood:{top:'#150d16',low:'#08060a',pool:'#3a2233',size:.82,up:.08},
 update(S,t){
 const wt=st(.3,1,S.pair_er);go(G[0],S.pair_des,t,wt);go(G[1],S.pair_zea,t,wt);uGh.value=st(0,1,S.pair_both);ghost.visible=uGh.value>.003;
 const fr=st(0,1,S.pair_from);uFrom.value=fr;from.visible=fr>.003;if(from.visible){drift(0,fr,t);drift(1,fr,t);}
 const fa=S.pair_far,dim=.30*fa*(1-st(.2,1,S.pair_same));uFar.value=fa;far.visible=fa>.003;
 if(far.visible){for(let i=0;i<FARS.length;i++){const q=FARS[i],h=FQ[i];far.put(i,q[0]+.012*Math.sin(.13*t+2*i),q[1]+.016*Math.sin(.17*t+i),q[2],q[3]);dq.setFromAxisAngle(h.a,.05*t).multiply(h.q);fQ[4*i]=dq.x;fQ[4*i+1]=dq.y;fQ[4*i+2]=dq.z;fQ[4*i+3]=dq.w;}far.sent();}
 const er=S.pair_er,on=st(0,.55,er),open=st(.5,1,er);rec.visible=Math.max(on,dim)>.003;
 if(rec.visible){
 const inA=st(.86,1,S.pair_des)*(1-st(1,1.16,S.pair_des)),inB=st(.86,1,S.pair_zea)*(1-st(1,1.16,S.pair_zea)),shut=Math.max(inA,inB),breath=.006*Math.sin(.9*t),up=open*(1-shut);
 uRec.value.set(Math.max(on,dim),open,shut,Math.max(hx(S,0),hx(S,1)));cover.visible=open<.999;rec.position.set(HOME[0],HOME[1]-.10*(1-on),HOME[2]-.55*(1-on));rec.rotation.set(0,-.55*(1-on)+.5*breath,0);rec.scale.setScalar(1-.012*shut+.4*breath*(1-shut));
 pivot.rotation.set(.82*up,.12*up,-.10*up);hold.visible=open>.2;
 grip.visible=shut>.02;if(grip.visible){for(let k=0;k<2;k++)for(let i=0;i<3;i++){const g=GR[k][i],l=g?hx(S,k):0;if(g)for(let c=0;c<3;c++){_a[c]=HOME[c]+g[0][c];_b[c]=HOME[c]+g[1][c];}grip.put(3*k+i,_a,_b,.0028,C.thread,l);}grip.sent();}
 }else grip.visible=false;
 const g=S.pair_genes,y=S.pair_tie;hair.visible=beads.visible=g>.001;beads.children[0]&&(beads.children[0].visible=beads.visible);
 const gath=st(0,.34,y),spin=Math.pow(st(.04,1.02,y),.85),q=Math.max(0,Math.min(1,(y-.26)/.66)),tight=1-Math.pow(1-q,1.35),light=st(.82,.96,y),Rr=mix(.052,.0032,tight)*(1-.6*st(.93,1,y)),tw=Math.max(0,Math.min(1,(y-.84)/.16));
 uP.value.set(g,S.pair_same,st(0,.30,y),st(.02,.22,y));uTie.value.set(gath,10*spin,Rr,.25*(1-st(.12,.93,y)));uTie2.value.set(.016*Math.exp(-4.5*tw)*Math.sin(26*tw)*(tw>0?1:0)*(1-tw),light,Math.max(.0008,Math.min(mix(.0010,.0021,gath),Rr*.125))*(1-.6*st(.93,1,y)),.9*Math.pow(tight,6));
 yarn.visible=y>.001&&y<.9995;tie.visible=light>.001;if(tie.visible){tie.put(0,PA,PB,.004,C.thread,light);tie.sent();}
 },
 anchors:{des:()=>[-.55,.55,.25],zea:()=>[.55,.55,.25],pocket:()=>[HOME[0],HOME[1]+.02,HOME[2]+.1],er:()=>[HOME[0]+.26,HOME[1]+.40,HOME[2]+.2],genes:()=>[0,-.4,.2],g0:()=>[-.17,-.16,.36],g1:()=>[.15,-.30,.37],tie:()=>[0,.3,.25]},labels:[],
 cam:{default:[0,8,2.8,0,0,0],join:J.pair.view,one:[9,9,1.85,-.47,-.01,.15],other:[-7,12,1.95,.53,.0,.15],apart:[0,9,2.95,.10,-.04,.1],receptor:[-4,7,2.35,0,-.02,0],pocket:[-5,5,1.5,-.02,.02,.05],inside:[6,3,1.32,-.06,-.02,.05],both:[3,4,1.02,-.10,-.10,.0],genes:[-4,6,2.65,0,.02,.05],twist:[-32,9,2.15,.03,.25,.22],spin:[-24,9,.72,.02,.20,.25]},
 controls:[{key:'view',label:T('ctl.pair.view'),options:[['pocket',T('ctl.pair.v.lock')],['genes',T('ctl.pair.v.genes')],['default',T('ctl.pair.v.both')]]},
 {key:'guest',label:T('ctl.pair.key'),when:c=>c.view==='pocket',options:[['des',T('ctl.pair.des')],['zea',T('ctl.pair.zea')],['none',T('ctl.pair.none')]]},
 {key:'show',label:T('ctl.pair.show'),when:c=>c.view==='genes',options:[['all',T('ctl.pair.all')],['same',T('ctl.pair.same')],['spun',T('ctl.pair.spun')]]}],
 explore(c){const lock=c.view==='pocket',hang=c.view==='genes';return{pair_from:0,pair_far:hang? .45:1,pair_er:lock?1:0,pair_des:lock&&c.guest!=='zea'&&c.guest!=='none'?1:0,pair_zea:lock&&c.guest==='zea'?1:0,pair_both:0,pair_genes:hang?1:0,pair_same:hang&&c.show!=='all'&&c.show?1:0,pair_tie:hang&&c.show==='spun'?1:0};},
 });
});
SETS.pair.prep=ms=>MODELS.prep('heroes pair pair_origin',ms);
SETS.pair.fit={join:[0,0,.40,-.20,0,0],one:[0,0,.05,-.08,0,0],other:[0,0,.12,-.02,0,0],apart:[0,0,.20,-.12,0,0],receptor:[0,0,.20,-.16,0,0],pocket:[0,0,.08,-.15,0,0],inside:[0,0,.08,-.12,0,0],both:[0,0,.06,-.06,0,0],genes:[0,0,.42,-.15,0,0],twist:[0,0,.25,-.20,0,0],spin:[0,0,0,-.10,0,0],default:[0,0,.40,-.15,0,0]};
SETS.clot=inSlices(function*(K){
 const set=K.newSet('clot');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const v4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;const glsl=c=>`vec3(${FX.lin(c).map(v=>v.toFixed(4)).join(', ')})`;if(late())yield;
 const M=MODELS.meta('clot');if(late())yield;const H=['heparin5','ee','dye','clobazam'].map(k=>MOL.hero(K,set,k));if(late())yield;const J4=[J.four.heparin,J.four.ee,J.four.dye,J.four.clobazam];if(late())yield;f.gain(1.14,.46,.32,1);if(late())yield;f.fog(3.0,.9);if(late())yield;
 const uBig={value:1};if(late())yield;const uNet=v4(0,0,0,1);if(late())yield;const uFlow=v4(0,0,0,0);if(late())yield;const SWAY='uniform vec4 uNet, uFlow;\nfloat cWave(vec3 p) { vec3 d = p - vec3(0.0, 0.55, 0.2); d.x *= 0.45; float q = (length(d) - 1.75 * uNet.z + 0.20) / 0.17; return uNet.z > 0.0 && uNet.z < 1.0 ? exp(-q * q) : 0.0; }\nvec3 cSway(vec3 p) { float a = 0.0045 + 0.010 * (1.0 - uNet.y) + 0.014 * cWave(p); return a * vec3(sin(uT * 0.7 + p.x * 2.1 + p.z * 1.3), 0.8 * sin(uT * 0.9 + p.x * 1.7 + 1.0), 0.7 * sin(uT * 0.6 + p.y * 2.3 + 2.0)); }\n';if(late())yield;
 const n2=M.cells.length+M.platelets.length;if(late())yield;const uC={value:Float32Array.from([...M.cells.flatMap(c=>[c[0],c[1],c[2],c[6]]),...M.platelets.flatMap(c=>[...c,-1])])};if(late())yield;const uX={value:Float32Array.from([...M.cells.flatMap((c,i)=>[c[3],c[4],c[5],(i*.618)%1]),...M.platelets.flatMap((c,i)=>[0,1,0,(i*.618)%1])])};if(late())yield;
 const CELL={rough:.82,thin:.60,wrap:.52,grain:{tile:4,scale:15,bump:.30,col:.20,rough:.10},body:'{ float e = 1.0 - max(dot(m.n, V), 0.0); m.emi += mix(m.col, vec3(0.5), 0.10) * ((0.10 * e + 0.34 * e * e * e) * m.open * (0.35 + 0.65 * m.sun)); m.col *= mix(0.50, 0.90, m.open) * vTone; m.emi += m.col * (0.7 * vWv); m.col = mix(vec3(dot(m.col, vec3(0.35))), m.col, 0.88); }',uniforms:{uNet,uFlow,uC,uX,uBig},head:'uniform float uBig; varying float vTone, vWv;\n#ifdef attribute\nattribute vec4 aKind;\n'+SWAY+`uniform vec4 uC[${n2}], uX[${n2}]; float gOn, gDef, gBack;\nvec3 cTurn(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * (dot(k, v) * (1.0 - c)); }\n#endif`,move:`
{ int k = int(aKind.w + 0.5); vec4 c = uC[k], x = uX[k]; vec3 l = p - c.xyz; vTone = c.w < 0.0 ? 1.0 : 0.62 + 0.50 * fract(x.w * 7.3); gOn = 1.0; gDef = 1.0; vWv = cWave(c.xyz); gBack = mix(0.45, 1.0, smoothstep(-0.80, 0.0, c.z));
if (c.w < 0.0) { float g = smoothstep(0.30, 0.52, uNet.x - 0.10 * x.w); p = c.xyz + l * g + cSway(c.xyz); gOn = g; }
else { float q = clamp((uFlow.x * 1.22 - c.w * 0.72) / 0.50, 0.0, 1.0), e = 1.0 - (1.0 - q) * (1.0 - q) * (1.0 - q); gDef = smoothstep(0.62, 1.0, q); gOn = smoothstep(0.0, 0.16, q);
vec3 l0 = l + (aKind.xyz - 128.0) / 127.0 * 0.11; float z = dot(l0, x.xyz); vec3 rad = l0 - x.xyz * z; float r = length(rad) / ${(M.D/2).toFixed(4)}, h = max(1.0 - r * r, 0.004), a = 0.81 + 7.83 * r * r - 4.39 * r * r * r * r, dh = (0.5 * sqrt(h) * (15.66 * r - 17.56 * r * r * r) - 0.5 * r / sqrt(h) * a) / 3.91;
vec3 n0 = normalize(x.xyz * (z < 0.0 ? -1.0 : 1.0) - rad / max(length(rad), 1e-5) * dh); n = normalize(mix(n0, n, gDef)); l = mix(l0, l, gDef);
vec3 ax = normalize(vec3(sin(x.w * 31.0), sin(x.w * 57.0) + 0.3, sin(x.w * 83.0))); float w = (1.0 - e) * (5.0 + 5.0 * x.w); l = cTurn(l, ax, w); n = cTurn(n, ax, w);
p = c.xyz + l + (1.0 - e) * vec3(-1.45, 0.34 + 0.5 * (x.w - 0.5), -0.35 + 0.5 * sin(x.w * 40.0)) + (1.0 - e) * e * vec3(0.0, 0.25 * sin(x.w * 90.0), 0.2) + cSway(c.xyz); gOn *= smoothstep(1.28, 0.95, length(p)); }
}`,last:'vBake.x = mix(1.0, vBake.x, gDef); vBake.y = mix(1.0, vBake.y, gDef); gOn *= uFlow.y * gBack * mix(1.0, smoothstep(1.30, 0.85, length(vP)), step(1.001, uBig)); vOn *= gOn * uNet.w; if (gOn * uNet.w < 0.02) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);'};if(late())yield;const cells=A.solid(MODELS.geo('clot','cells'),CELL);if(late())yield;const plates=A.solid(MODELS.geo('clot','plates'),Object.assign({},CELL,{rough:.72,thin:.3}));if(late())yield;cells.name='red cells';if(late())yield;plates.name='platelets';if(late())yield;cells.frustumCulled=plates.frustumCulled=false;if(late())yield;
 const NS=4;if(late())yield;const net=(yield*(function*(){
 const a=MODELS.arr('clot','net');if(late())yield;const b=MODELS.arr('clot','net2');if(late())yield;const n=a.length/12;if(late())yield;const g=new THREE.InstancedBufferGeometry();if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;const at=(k,s)=>new THREE.InstancedBufferAttribute(Float32Array.from({length:s*n},k),s);if(late())yield;
 for(let i=0;i<=NS;i++){if(late())yield;P.push(-1,i/NS,0,1,i/NS,0);}if(late())yield;for(let i=0;i<NS;i++){if(late())yield;const q=2*i;I.push(q,q+1,q+2,q+2,q+1,q+3);}if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;
 for(let k=0;k<4;k++){if(late())yield;g.setAttribute('iP'+k,at((_,i)=>a[12*Math.floor(i/3)+3*k+i%3]/24000,3));}if(late())yield;
 g.setAttribute('iR',at((_,i)=>b[8*(i>>2)+i%4]/255*(i%4<2? .012:1),4));if(late())yield;g.setAttribute('iL',at((_,i)=>b[8*(i>>2)+4+i%4]/255,4));if(late())yield;g.setAttribute('iE',at((_,i)=>b[8*(i>>1)+2+i%2]&3,2));if(late())yield;g.instanceCount=n;if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,rough:.50,wrap:.45,coat:.10,side:THREE.DoubleSide,col:'#e9d8bf',uniforms:{uNet,uFlow,uBig},head:'varying vec3 vSide, vFwd; varying vec4 vF; varying float vWave; uniform float uBig;\n#ifdef attribute\nattribute vec3 iP0, iP1, iP2, iP3; attribute vec4 iR, iL; attribute vec2 iE;\n'+SWAY+`vec3 cBez(float u) { float v = 1.0 - u; return v * v * v * iP0 + 3.0 * u * v * v * iP1 + 3.0 * u * u * v * iP2 + u * u * u * iP3; }\nfloat gW;\nvec3 cWay(float u, float sd) { vec3 q = cBez(u); return q + cSway(q) + (1.0 - uNet.y) * 0.020 * vec3(sin(q.y * 11.0 + q.z * 7.0 + uT * 0.8), sin(q.x * 9.0 + q.z * 8.0 + uT * 1.1), sin(q.x * 8.0 + q.y * 10.0 + uT * 0.7)); }\n#endif`,move:`
{ float sd = fract(iP0.x * 7.31 + iP3.y * 5.17 + iP1.z * 3.3), g = uNet.x * 1.16, len = max(iR.w - iR.z, 0.02), f = clamp((g - iR.z) / len, 0.0, 1.0), u = position.y * f, l = length(iP3 - iP0);
p = cWay(u, sd); n = normalize(cWay(u + 0.02, sd) - cWay(u - 0.02, sd)); float r = mix(iR.x, iR.y, u); gW = r * (0.40 + 0.60 * smoothstep(0.0, 0.30, g - mix(iR.z, iR.w, u))) * (1.0 + 0.7 * step(1.5, iE.x) * exp(-u * l / (4.0 * iR.x)) + 0.7 * step(1.5, iE.y) * exp(-(1.0 - u) * l / (4.0 * iR.y)));
if (f < 1.0) gW *= smoothstep(0.0, 0.10, 1.0 - position.y); if (f <= 0.0) gW = 0.0; vWave = cWave(p); vF = vec4(position.x, u * l, mix(iL.x, iL.y, u), mix(iL.z, iL.w, u)); }`,
 last:'{ float out1 = smoothstep(1.06, 0.70, length(vP * vec3(1.0, 1.02, 1.04))) * mix(1.0, 0.22, smoothstep(0.14, 0.40, vP.y)) * mix(0.34, 1.0, smoothstep(-0.95, 0.05, vP.z)); if (uBig > 1.0) { out1 = 1.0; gW *= smoothstep(1.25, 0.90, length(vP)); } vOn *= out1; vec3 F = normalize(eye - vP); vSide = normalize(cross(vN, F)); vFwd = cross(vSide, vN); if (dot(vFwd, F) < 0.0) vFwd = -vFwd; float w = gW > 0.0 ? max(gW, 0.55 * fxWide(fxClip(vP))) : 0.0; vP += vSide * (position.x * w); vP += F * (0.3 * w); vOn *= uNet.w * min(1.0, gW / max(w, 1e-6) * 1.2); }',
 body:'float s1 = clamp(vF.x, -1.0, 1.0), th = asin(s1), tw = 0.30 * sin(4.0 * th + vF.y * 95.0) + 0.16 * sin(7.0 * th + vF.y * 95.0 + 1.0); m.n = normalize(vSide * (s1 + 0.34 * tw) + vFwd * sqrt(max(1.0 - s1 * s1, 0.02))); m.open = max(vF.z, 0.42) * (0.80 + 0.20 * tw); m.sun = max(vF.w, 0.24); m.col *= 0.94 + 0.12 * tw; m.emi += vec3(1.0, 0.55, 0.18) * (2.8 * vWave);'})));if(late())yield;e.frustumCulled=false;if(late())yield;e.name='fibrin';if(late())yield;set.group.add(e);if(late())yield;return e;
 })());if(late())yield;
 const big=new THREE.Group();if(late())yield;set.group.add(big);if(late())yield;big.add(cells,plates,net);if(late())yield;
 const B=MODELS.meta('clot_brake');if(late())yield;const bg=n=>MODELS.geo('clot_brake',n);if(late())yield;const U=B.U;if(late())yield;const deep=new THREE.Group();if(late())yield;const uDeep=v4(0,1,0,0);if(late())yield;const DH='uniform vec4 uDeep;';if(late())yield;const DL='vOn *= uDeep.x * smoothstep(1.14, 0.84, length(vP));';if(late())yield;const own=(uDeep,more)=>Object.assign({uDeep},more);if(late())yield;const Q0=[.05,-.02,.28];if(late())yield;const P0=[.05,.05,.28];if(late())yield;set.group.add(deep);if(late())yield;
 const prot={rough:.62,wrap:.32,thin:.10,uniforms:{uDeep},head:DH,last:DL};if(late())yield;const duo=new THREE.Group();if(late())yield;const ag=new THREE.Group();if(late())yield;const flap=new THREE.Group();if(late())yield;const hm=[0,1,2].map(c=>(B.hinge[0][c]+B.hinge[1][c])/2);if(late())yield;const hx=new THREE.Vector3(...B.hinge[1]).sub(new THREE.Vector3(...B.hinge[0])).normalize();if(late())yield;duo.position.set(...P0);if(late())yield;deep.add(duo);if(late())yield;duo.add(ag);if(late())yield;
 const enz=A.solid(bg('thrombin'),Object.assign({},prot,{head:DH+'\nvarying float vSite;\n#ifdef attribute\nattribute vec4 aKind;\n#endif',move:'vSite = aKind.x / 255.0;',body:`{ float w = uDeep.y; m.col = mix(m.col, ${glsl('#e8622c')}, vSite * 0.7); m.emi += ${glsl('#ffa03a')} * (vSite * vSite * w * (1.5 + 0.35 * sin(uT * 3.1))); m.col *= 1.0 - 0.25 * (1.0 - w); }`}),duo);if(late())yield;enz.name='thrombin';if(late())yield;
 const anti=A.solid(bg('anti'),prot,ag);if(late())yield;const loop=A.solid(bg('loop'),Object.assign({},prot,{coat:.3}),flap);if(late())yield;anti.name='antithrombin';if(late())yield;loop.name='its loop';if(late())yield;for(const e of[anti]){if(late())yield;e.position.set(-B.at[0],-B.at[1],-B.at[2]);}if(late())yield;flap.position.set(hm[0]-B.at[0],hm[1]-B.at[1],hm[2]-B.at[2]);if(late())yield;loop.position.set(-hm[0],-hm[1],-hm[2]);if(late())yield;ag.add(flap);if(late())yield;
 const ND=26;if(late())yield;const DA=7;if(late())yield;const uSug={value:Float32Array.from({length:4*ND},()=>0)};if(late())yield;const uRot={value:Float32Array.from({length:4*ND},()=>0)};if(late())yield;const sx=MODELS.arr('clot_brake','sugar');if(late())yield;const sz=MODELS.arr('clot_brake','sugarZ');if(late())yield;const nA=sz.length;if(late())yield;
 const chain=A.beads(ND*nA,{rough:.42,coat:.3,minPx:.5,uniforms:{uDeep,uSug,uRot},head:`#ifdef attribute\nattribute float iD; uniform vec4 uSug[${ND}], uRot[${ND}];\n#endif`,move:'{ int k = int(iD + 0.5); vec4 s = uSug[k], q = uRot[k]; vec3 v = P * s.w; P = s.xyz + v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); r *= s.w; shade = 0.55 + 0.45 * smoothstep(0.0, 0.022, length(iPos.yz)); }'});if(late())yield;chain.name='heparin';if(late())yield;deep.add(chain);if(late())yield;
 {const D=new Float32Array(ND*nA);if(late())yield;const col={6:C.heparin,7:'#7fb4d8',8:'#2f9d8c',16:'#e6dc8a'};if(late())yield;const rad={6:1.35,7:1.25,8:1.2,16:1.6};if(late())yield;for(let d=0,i=0;d<ND;d++){if(late())yield;for(let a=0;a<nA;a++,i++){if(late8())yield;chain.put(i,sx[3*a]/256*U,sx[3*a+1]/256*U,sx[3*a+2]/256*U,rad[sz[a]]*U,col[sz[a]],0);D[i]=d;}}if(late())yield;chain.geometry.setAttribute('iD',new THREE.InstancedBufferAttribute(D,1));if(late())yield;chain.sent();}if(late())yield;
 const NN=17;if(late())yield;const FIN=[[-.24,.17,-.03],[-.19,.10,.01],[-.13,.05,.03],[-.06,.015,.02]].map(q=>q.map((v,c)=>v+B.chain[0][c])).concat([0,2,4,7,10,13,15].map(i=>B.chain[i]),[[.07,.035,.01],[.14,.035,.01],[.205,-.005,-.01],[.255,-.07,-.04],[.30,-.14,-.06],[.36,-.19,-.09]].map(q=>q.map((v,c)=>v+B.chain[15][c])));if(late())yield;const nd=new Float64Array(3*NN);if(late())yield;const NP=97;if(late())yield;const pl=new Float64Array(3*NP);if(late())yield;const ln=new Float64Array(NP);if(late())yield;const W0=[-.30,.27,.28];if(late())yield;
 const _v=new THREE.Vector3();if(late())yield;const _w=new THREE.Vector3();if(late())yield;const _q=new THREE.Quaternion();if(late())yield;const _r=new THREE.Quaternion();if(late())yield;const _t=new THREE.Vector3();if(late())yield;const _n=new THREE.Vector3();if(late())yield;const _b=new THREE.Vector3();if(late())yield;const _m=new THREE.Matrix4();if(late())yield;const OFF=new THREE.Vector3();if(late())yield;const X1=new THREE.Vector3(1,0,0);if(late())yield;
 function wind(u,grown,t){
 for(let k=0;k<NN;k++){
 const f=FIN[k],e=st(.030*k,.030*k+.50,u),an=1.9*k,g=k<=6?1:k===7? .62:k===8? .25:0,tail=k<4?(4-k)/4:k>10?(k-10)/6:0;let x=f[0],y=f[1],z=f[2];
 if(k<=6){_v.set(x-B.at[0],y-B.at[1],z-B.at[2]).applyQuaternion(ag.quaternion);x=_v.x+B.at[0];y=_v.y+B.at[1];z=_v.z+B.at[2];}
 x+=P0[0]+OFF.x*g+tail*.022*Math.sin(.8*t+k);y+=P0[1]+OFF.y*g+tail*.020*Math.sin(1.0*t+1.7*k);z+=P0[2]+OFF.z*g+tail*.022*Math.sin(.7*t+2.3*k)+(g>0&&g<1? .09*Math.min(1,OFF.length()*3):0);
 const wx=W0[0]+(k-8)*.017,wy=W0[1]+.078*Math.cos(an+.3*t),wz=W0[2]+.078*Math.sin(an+.3*t),h=Math.sin(Math.PI*e)*.06;nd[3*k]=mix(wx,x,e);nd[3*k+1]=mix(wy,y,e)+h;nd[3*k+2]=mix(wz,z,e)+.5*h;
 }
 let s=0,at=0;for(let j=0;j<NP;j++){const q=j/(NP-1)*(NN-1),i=Math.min(NN-2,Math.floor(q)),a=q-i,a2=a*a,a3=a2*a,i0=Math.max(0,i-1),i3=Math.min(NN-1,i+2);for(let c=0;c<3;c++){const p0=nd[3*i0+c],p1=nd[3*i+c],p2=nd[3*i+3+c],p3=nd[3*i3+c];pl[3*j+c]=.5*(2*p1+(p2-p0)*a+(2*p0-5*p1+4*p2-p3)*a2+(3*p1-p0-3*p2+p3)*a3);}if(j)s+=Math.hypot(pl[3*j]-pl[3*j-3],pl[3*j+1]-pl[3*j-2],pl[3*j+2]-pl[3*j-1]);ln[j]=s;if(j===30)at=s;}
 _n.set(0,0,1);let j=1;for(let d=0;d<ND;d++){
 const w=at+(d-DA)*B.rise,S=uSug.value,Q=uRot.value;while(j<NP-1&&ln[j]<w)j++;const a=(w-ln[j-1])/Math.max(1e-6,ln[j]-ln[j-1]),i=3*(j-1);_t.set(pl[i+3]-pl[i],pl[i+4]-pl[i+1],pl[i+5]-pl[i+2]);S[4*d]=pl[i]+a*_t.x;S[4*d+1]=pl[i+1]+a*_t.y;S[4*d+2]=pl[i+2]+a*_t.z;S[4*d+3]=st(0,1,grown*1.9-Math.abs(d-DA)*.05);
 _t.normalize();_n.addScaledVector(_t,-_n.dot(_t)).normalize();_b.crossVectors(_t,_n);_m.makeBasis(_t,_n,_b);_q.setFromRotationMatrix(_m);_r.setFromAxisAngle(X1,d*B.turn);_q.multiply(_r);Q[4*d]=_q.x;Q[4*d+1]=_q.y;Q[4*d+2]=_q.z;Q[4*d+3]=_q.w;
 }
 }
 const ROPES=[[[-1.25,-.34,.32],[-.05,-.19,.08],[1.35,-.10,-.60],.122,46,.0120,1.9,.86],[[-1.25,-.46,-.50],[.10,-.60,.10],[1.3,-.62,.14],.100,38,.0118,-2.1,.62],[[-1.3,.14,-.74],[.0,.02,-.40],[1.3,-.40,-.52],.066,26,.0115,2.4,.46],
 [[-1.10,-1.0,-.40],[-.30,.0,-.80],[-.55,1.2,-.80],.042,14,.0120,-2.6,.27],[[1.15,-.9,-.30],[.36,.0,-.82],[.95,1.1,-.80],.038,13,.0120,2.6,.24],[[-1.2,.06,-.80],[.1,-.02,-.92],[1.2,.62,-.70],.034,12,.0115,2.8,.21]];if(late())yield;
 const uSpin=v4(0,0,0,0);if(late())yield;const KS=60;if(late())yield;const SITE=[0,1,2].map(c=>P0[c]+B.site[c]);if(late())yield;const ropes=(yield*(function*(){
 const g=new THREE.InstancedBufferGeometry();if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;const a=[[],[],[],[]];if(late())yield;for(let i=0;i<=KS;i++){if(late())yield;P.push(-1,i/KS,0,1,i/KS,0);}if(late())yield;for(let i=0;i<KS;i++){if(late())yield;const q=2*i;I.push(q,q+1,q+2,q+2,q+1,q+3);}if(late())yield;
 yield*inTurn(ROPES,function*([p,q,e,R,n,w,tw,tone],k){for(let i=0;i<n;i++){if(late8())yield;const h=(i*.618034+k*.37)%1;a[0].push(...p,R);a[1].push(...q,tw);a[2].push(...e,w*(.88+.24*h));a[3].push(i/n*2*Math.PI,.86+.14*((i*.7549)%1),h,tone);}});
 for(let i=0;i<2;i++){if(late())yield;const[p,q,e,R,,,tw]=ROPES[0];a[0].push(...p,R);a[1].push(...q,tw);a[2].push(...e,.0135);a[3].push(i*Math.PI,1,.3+.4*i,-1);}if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;yield*inTurn(['iA','iB','iC','iS'],function*(n,i){g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(a[i]),4))});g.instanceCount=a[0].length/4;if(late())yield;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);if(late())yield;
 const e=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,rough:.46,wrap:.40,coat:.12,side:THREE.DoubleSide,col:'#dccab4',uniforms:{uDeep,uSpin},head:`varying vec3 vSide, vFwd, vRad; varying vec4 vF; varying float vLoc; ${DH} uniform vec4 uSpin;
#ifdef attribute
attribute vec4 iA, iB, iC, iS; float gW; vec3 gR;
vec3 rAxis(float u) { return mix(mix(iA.xyz, iB.xyz, u), mix(iB.xyz, iC.xyz, u), u); }
vec3 rRound(float u, float an, out vec3 T) { T = normalize(mix(iB.xyz - iA.xyz, iC.xyz - iB.xyz, u)); vec3 N = normalize(cross(T, vec3(0.31, 0.17, 0.94))); return cos(an) * N + sin(an) * cross(T, N); }
vec3 rWay(float u) {
vec3 T, c = rAxis(u); float l = u * 2.5, tw = iB.w * l;
if (iS.w > 0.0) { float loose = step(0.80, iS.z) * exp(-pow((u - 0.25 - 0.5 * fract(iS.z * 17.0)) / 0.10, 2.0)); gR = rRound(u, iS.x + tw + 0.16 * sin(l * 5.0 + iS.z * 40.0) + 0.6 * loose, T); return c + gR * iA.w * (iS.y + 0.05 * sin(l * 3.7 + iS.z * 90.0) + 0.42 * loose); }
gR = rRound(u, 1.15 + 0.5 * l, T); vec3 on = c + gR * (iA.w + 0.012), s = vec3(${SITE.map(v=>v.toFixed(4)).join(', ')}), a = vec3(-0.62, -0.115, 0.375), k = vec3(-0.16, -0.10, 0.36); float e = clamp((u - 0.22) / 0.78, 0.0, 1.0);
vec3 off = mix(mix(a, k, e), mix(k, s, e), e), sp = u < 0.22 ? mix(vec3(-1.25, -0.17, 0.43), a, u / 0.22) : off; c = mix(sp, on, uSpin.y); float an = iS.x + 26.0 * u; vec3 r2 = rRound(u, an, T); gR = r2; return c + r2 * 0.0125; }
#endif`,move:`
{ float u = position.y; p = rWay(u); vLoc = length(p); vRad = gR; n = normalize(rWay(u + 0.006) - rWay(u - 0.006)); gW = iC.w; vF = vec4(position.x, u * 2.5, iS.w, iS.z); }`,
 last:'{ vec3 F = normalize(eye - vP); vSide = normalize(cross(vN, F)); vFwd = cross(vSide, vN); if (dot(vFwd, F) < 0.0) vFwd = -vFwd; float w = max(gW, 0.55 * fxWide(fxClip(vP))); vP += vSide * (position.x * w); vP += F * (0.3 * w); } { float q = smoothstep(1.26, 0.50, vLoc); vOn *= uDeep.x * q * q; }',
 body:`float s1 = clamp(vF.x, -1.0, 1.0), rd = sqrt(max(1.0 - s1 * s1, 0.0)), spun = step(vF.z, 0.0), ph = (vF.y + spun * (uSpin.x + 0.0394 * step(0.5, vF.w))) / 0.0788; vec3 F2 = vSide * s1 + vFwd * max(rd, 0.15), T = normalize(cross(vSide, vFwd)); m.n = normalize(F2 + (0.62 * (1.0 - spun)) * normalize(vRad));
float w1 = sin(6.28318 * ph), w2 = sin(12.56637 * ph + 0.9), band = smoothstep(-0.95, -0.15, w1), fine = 0.5 + 0.5 * w2, near = clamp(1.6 - fwidth(ph) * 2.2, 0.0, 1.0); band = mix(0.8, band, near); fine = mix(0.5, fine, near); m.n = normalize(m.n + T * ((0.20 * cos(6.28318 * ph) + 0.12 * cos(12.56637 * ph + 0.9)) * near));
float dp = mix(0.16, 1.0, rd * rd) * mix(0.80, 1.0, band), far = mix(1.0, abs(vF.z), 1.0 - spun), under = mix(0.45, 1.0, smoothstep(0.10, 0.36, length((vP - vec3(${P0.join(', ')})) * vec3(0.6, 1.0, 0.8)))); if (spun > 0.5) under = 1.0;
m.col *= mix(mix(vec3(0.80, 0.68, 0.62), vec3(0.62, 0.45, 0.38), spun), vec3(1.0), band) * (0.88 + 0.12 * fine); m.open = dp * far * under; m.sun = dp * far * mix(0.55, 1.0, under); m.emi += m.col * vec3(1.0, 0.72, 0.52) * (0.30 * far * under * band * pow(1.0 - clamp(dot(m.n, V), 0.0, 1.0), 1.5) + 0.05 * far); m.emi += ${glsl('#ffb35a')} * (spun * uDeep.y * 0.55 * smoothstep(1.9, 2.5, vF.y));`})));if(late())yield;e.frustumCulled=false;if(late())yield;e.name='fibrin, close to';if(late())yield;deep.add(e);if(late())yield;return e;
 })());if(late())yield;const _e=new THREE.Euler();if(late())yield;const _p=[0,0,0];if(late())yield;
 const DN=[.22,.315,.04];if(late())yield;const G4=B.gene.map(p=>p.map((v,c)=>v+DN[c]));if(late())yield;const dna=A.solid(bg('dna'),{rough:.5,wrap:.25,coat:.15,uniforms:{uDeep},head:DH+'\nvarying float vGene;\n#ifdef attribute\nattribute vec4 aKind;\n#endif',move:'vGene = aKind.x / 255.0;',last:DL+' vOn *= uDeep.w;',
 body:`{ float d = 1e3; ${[1,2,3].map(i=>`d = min(d, distance(vP, vec3(${G4[i].map(v=>v.toFixed(4)).join(', ')})));`).join(' ')} m.emi += ${glsl(C.thread)} * (uDeep.z * (vGene * 0.14 + 0.75 * exp(-d * d / 0.0022))); }`},deep);if(late())yield;dna.position.set(...DN);if(late())yield;dna.name='a piece of the gene';if(late())yield;
 const touch=A.links(4,{light:1.15,hot:.3,minPx:1});if(late())yield;const TO=[P0[0]+B.at[0]+.01,P0[1]+B.at[1]+.10,P0[2]+.01];if(late())yield;touch.name='touches';if(late())yield;
 const uHold={value:new THREE.Vector4(0,0,0,0)};if(late())yield;const BH=(yield*(function*(){const t=MODELS.tex('clot','behind');if(late())yield;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;if(late())yield;return{value:t};})());if(late())yield;const uns={uHold,uBehd:BH};if(late())yield;
 const WATER=`{ float rr = min(sqrt(q), 1.0), b = rr / 1.333, ct = sqrt(1.0 - b * b), c1 = z * ct + rr * b, s1 = rr * ct - z * b; vec3 out1 = normalize(N - V * dot(N, V) + V * 1e-4), G = normalize(-V * (c1 * c1 - s1 * s1) - out1 * (2.0 * s1 * c1)), R = reflect(-V, N); mat3 toW = mat3(uS); G = normalize(toW * G); R = normalize(toW * R);
float f = 0.02 + 0.98 * pow(1.0 - z, 5.0), sun = max(dot(G, normalize(vec3(-0.50, 0.42, -0.62))), 0.0); vec3 wa = mix(cHeld(G), fxWood(G), uHold.x), wb = mix(cHeld(R), fxWood(R), uHold.x); wa /= max(1.0 - wa * 1.75, 0.22); wb /= max(1.0 - wb * 1.75, 0.22); float up = smoothstep(0.45, 0.95, G.y); vec3 c = (wa * 2.1 + mix(vec3(0.16, 0.05, 0.05), vec3(0.42, 0.50, 0.58), uHold.x) * up) * (1.0 - f) + wb * 1.8 * f;
c = c * mix(vec3(1.0), vCol.rgb * (1.2 + 2.6 * vCol.a), 0.80 + 0.15 * vCol.a) * (1.0 - 0.45 * vCol.a * smoothstep(0.70, 1.0, rr)) + vec3(1.0, 0.93, 0.80) * (7.0 * pow(sun, 90.0) + 0.50 * pow(sun, 12.0)) * (1.0 - f) * mix(0.25, 1.0, uHold.x);
c += vec3(0.85, 0.93, 1.0) * (1.2 * pow(max(dot(N, normalize(vec3(-0.42, 0.80, 0.42) + V)), 0.0), 260.0)); c *= 1.0 + 1.1 * (1.0 - smoothstep(1.2, 4.5, vPxr)) * (1.0 - vCol.a); c = c * vSh + vCol.rgb * (vCol.a * (0.07 + 0.95 * pow(smoothstep(-0.45, 1.0, dot(N, vec3(0.62, -0.66, 0.42))), 1.8))); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`;if(late())yield;
 const N0=[.86,.10,.52];if(late())yield;const N1=[.02,.32,.48];if(late())yield;const RN=.19;if(late())yield;const newm=A.solid(bg('new'),{rough:.9,wrap:.3});if(late())yield;newm.name='one that nobody has met';if(late())yield;const tie=A.links(7,{light:1.15,hot:.3,minPx:1});if(late())yield;const JD=J.drop;if(late())yield;const SK=48;if(late())yield;const ND2=17;if(late())yield;const drop=A.beads(ND2,{minPx:.5,order:3,uniforms:uns,head:'uniform vec4 uHold; uniform sampler2D uBehd;\n#ifndef attribute\nvec3 cHeld(vec3 g) { vec3 c = textureLod(uBehd, vec2(0.5) + 0.5 * g.xy / max(1.0 - g.z, 0.25), 0.0).rgb; return 1.1 * c * c; }\n#endif',body:WATER});if(late())yield;const
 last=A.threads(SK,{light:1,minPx:.8,uniforms:uns,head:`#ifdef attribute\nuniform vec4 uHold;\nvec3 cSilk(float x) { vec3 a = vec3(x, -0.02 + 0.09 * sin(2.4 * x + 0.7) + 0.035 * sin(5.3 * x), 0.16 + 0.10 * sin(1.7 * x)), b = vec3(x, ${JD.at[1].toFixed(4)} + 0.26 * (sqrt(x * x + 0.0009) - 0.03) + 0.05 * x * x, ${JD.at[2].toFixed(4)}); return mix(a, b, uHold.y); }\n#endif`,move:`
{ float u0 = iTa.x, u1 = iTa.y; A.xyz = cSilk(u0); B.xyz = cSilk(u1); Ta = cSilk(u0 + 0.01) - cSilk(u0 - 0.01); Tb = cSilk(u1 + 0.01) - cSilk(u1 - 0.01); col = mix(${glsl('#e9d8bf')}, ${glsl('#cfdde8')}, uHold.y); w2 = vec2(mix(0.0038, 0.0015, uHold.y)); light = uHold.z * smoothstep(1.28, 0.75, abs(0.5 * (u0 + u1))); }`});if(late())yield;last.name='the last strand';if(late())yield;drop.name='one drop';if(late())yield;
 {const T=last.at;if(late())yield;for(let i=0;i<SK;i++){if(late())yield;T.iA.set([0,0,0,.002],4*i);T.iB.set([0,0,0,.002],4*i);T.iTa.set([1.3*(2*i/SK-1),1.3*(2*(i+1)/SK-1),0],3*i);T.iCol.set([255,255,255,255],4*i);T.iAux.set([0,255,80,0],4*i);}if(late())yield;last.sent();}if(late())yield;
 const silk=(x,k)=>{const a=-.02+.09*Math.sin(2.4*x+.7)+.035*Math.sin(5.3*x),b=JD.at[1]+.26*(Math.sqrt(x*x+.0009)-.03)+.05*x*x;return a+(b-a)*k;};if(late())yield;const silkZ=(x,k)=>{const a=.16+.10*Math.sin(1.7*x);return a+(JD.at[2]-a)*k;};if(late())yield;
 const hx2=(a,b,e)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),e)).toString(16).padStart(2,'0')).join('');if(late())yield;const MOODS=Array.from({length:33},(_,i)=>{const e=i/32;return{top:hx2('#12080a','#0b1118',e),low:hx2('#070304','#070a0f',e),pool:hx2('#30101a','#15212c',e),size:mix(.80,.95,e),up:mix(.05,.1,e)};});if(late())yield;
 const _c=[0,0,0];if(late())yield;tie.name='the group';if(late())yield;
 const pull=(a,b,e,o)=>{for(let c=0;c<3;c++)o[c]=a[c]+(b[c]-a[c])*e;return o;};if(late())yield;
 return Object.assign(set,{
 params:{clot_net:0,clot_cells:0,clot_row:0,clot_deep:0,clot_brake:0,clot_touch:0,clot_stir:0,clot_new:0,clot_out:0},
 mood:MOODS[0],
 update(S,t){
 const g=S.clot_net,out=S.clot_out,d=S.clot_deep,b=S.clot_brake,sink=st(0,.40,out),away=1-st(.10,.50,out)*.62-st(.50,.90,out)*.38;set.mood=MOODS[Math.round(32*st(.15,.85,out))];uNet.value.set(g,st(.55,1,g),S.clot_stir,away*(1-st(.42,.80,d))*(1-.45*st(0,.5,S.clot_new)));uFlow.value.set(S.clot_cells,1-st(.16,.46,d),0,0);
 net.visible=g>.002&&uNet.value.w>.004;plates.visible=net.visible&&uFlow.value.y>.004;cells.visible=plates.visible&&S.clot_cells>.001;{const s=Math.exp(2.2*st(0,.8,d));big.scale.setScalar(s);uBig.value=s;big.position.set(Q0[0]*(1-s),Q0[1]*(1-s)-.10*st(0,1,out),Q0[2]*(1-s));}
 const on=st(.58,.94,d)*(1-sink),lit=st(.90,1,d)*(1-sink);deep.visible=on>.003;
 if(deep.visible){
 const s=Math.exp(-1.9*(1-st(.35,1,d)));deep.scale.setScalar(s);deep.position.set(Q0[0]*(1-s),Q0[1]*(1-s),Q0[2]*(1-s));
 const got=st(.30,.40,b),slide=st(.42,.88,b),shut=st(.84,.97,b),jolt=st(.86,.92,b)*(1-st(.92,1,b));uDeep.value.set(on,1-st(.86,.98,b),st(.45,.85,S.clot_touch),st(0,.34,S.clot_touch)*st(.62,.85,d));
 const f=1-slide;OFF.set(-.32*f+.012*Math.sin(.7*t)*f,-.055*f+.012*Math.sin(.9*t+1)*f,-.06*f);ag.quaternion.setFromEuler(_e.set(.25*f,-.55*f+.05*Math.sin(.5*t)*f,.30*f,'YXZ'));ag.position.set(B.at[0]+OFF.x,B.at[1]+OFF.y,B.at[2]+OFF.z);flap.quaternion.setFromAxisAngle(hx,1.0*(1-got)+.35*got*(1-shut));duo.rotation.set(.02*Math.sin(.6*t),.03*Math.sin(.45*t),.06*jolt);duo.scale.setScalar(1-.02*jolt);
 const seen=st(.06,.16,b);chain.visible=seen>.001;if(chain.visible)wind(st(.10,.62,b),seen,t);
 uSpin.value.set(-(.9*d+1.5*Math.min(b,.72)),st(.52,.80,b),0,0);
 dna.visible=uDeep.value.w>.003;
 }
 const tc=S.clot_touch;touch.visible=tc>.2&&lit>.001;if(touch.visible){for(let i=1;i<4;i++)touch.put(i-1,J4[i].at,G4[i],.0028,C.thread,.95*lit*st(.24+.12*i,.44+.12*i,tc));touch.put(3,G4[0],TO,.0024,'#b9cdea',.75*lit*st(.80,1,tc));touch.sent();}
 const go=st(0,.15,b)*st(.5,1,d),up=1-st(0,1,S.clot_row),row=Math.max(up,st(0,.22,S.clot_touch));H.forEach((h,k)=>{const p=J4[k];if(k||!go)h.put(p.at[0],p.at[1]+.10*(1-(k?row:up)),p.at[2],p.r,(1-sink)*(k?row:up));else h.put(mix(p.at[0],W0[0],go),mix(p.at[1],W0[1],go),mix(p.at[2],W0[2],go),p.r*Math.pow(.2,go),(1-st(.75,1,go))*up);h.tumble(t);});
 const nw=S.clot_new,gr=st(0,.3,nw);newm.visible=nw>.02&&sink<.99;if(newm.visible){const e=st(0,.72,nw);newm.position.set(mix(N0[0],N1[0],e),mix(N0[1],N1[1],e)+.05*Math.sin(Math.PI*e),mix(N0[2],N1[2],e));newm.scale.setScalar(RN*st(0,.18,nw)*(1-sink));newm.rotation.set(.3*Math.sin(.3*t),1.6*(1-e)+.4*Math.sin(.25*t),.2*Math.sin(.21*t));}
 tie.visible=gr>.001&&sink<.99;if(tie.visible){for(let i=0;i<3;i++)tie.put(i,J4[i].at,pull(J4[i].at,J4[i+1].at,gr,_c),.0026,C.thread,.8*(1-st(0,.2,out)));for(let i=0;i<4;i++){const e=st(.62+.06*i,.82+.06*i,nw);tie.put(3+i,J4[i].at,pull(J4[i].at,N1,Math.max(e,.001),_c),.0030,C.thread,e>0?1-st(0,.2,out):0);}tie.sent();}
 last.visible=out>.001;const dr=st(.34,.92,out);drop.visible=dr>.001;if(last.visible)uHold.value.set(st(.62,.97,out),st(.12,.90,out),st(0,.12,out),0);
 if(drop.visible){
 const k=uHold.value.y,x=.62*(1-st(.34,.92,out));drop.put(0,x+JD.at[0],silk(x,k),silkZ(x,k),JD.r*dr,C.dew,0);
 for(let i=1;i<ND2;i++){const h=(i*.618)%1,y=(i%2?1:-1)*(.09+.95*((i*.4142+.13)%1));drop.put(i,y,silk(y,k),silkZ(y,k),(.0045+.010*h*h)*st(.45+.25*h,.70+.25*h,out),C.dew,0);}drop.sent();
 }
 },
 anchors:{mesh:()=>[0,-.3,0],brake:()=>[P0[0]+B.at[0]-.02,P0[1]+B.at[1]+.14,P0[2]+.05],enzyme:()=>[P0[0]+B.th[0]+.10,P0[1]+B.th[1]+.08,P0[2]+.05],chain:()=>[P0[0]-.10,P0[1]+.15,P0[2]+.1],gene:()=>[DN[0]+.36,DN[1]-.06,DN[2]],four:()=>[0,.6,.2],new:()=>[N1[0],N1[1]-.17,N1[2]],drop:()=>JD.at},labels:[],
 cam:{default:[0,12,3,0,0,0],join:J.four.view,mesh:[12,7,3.05,0,.06,0],close:[24,8,1.5,-.04,-.25,.08],brake:[-20,11,1.36,-.02,.05,.24],gene:[-6,5,1.95,.10,.27,.15],new:[-10,6,2.75,0,.20,.1],out:J.drop.view},
 controls:[{key:'view',label:T('ctl.clot.view'),options:[['mesh',T('ctl.clot.v.mesh')],['close',T('ctl.clot.v.close')],['brake',T('ctl.clot.v.brake')],['gene',T('ctl.clot.v.gene')]]},
 {key:'show',label:T('ctl.clot.show'),when:c=>c.view==='mesh'||c.view==='close',options:[['cells',T('ctl.clot.cells')],['net',T('ctl.clot.net')],['new',T('ctl.clot.new')]]},
 {key:'tied',label:T('ctl.clot.brake'),when:c=>c.view==='brake',options:[['on',T('ctl.clot.on')],['off',T('ctl.clot.off')]]}],
 explore(c){const deep=c.view==='brake'||c.view==='gene';return{clot_net:1,clot_cells:c.show==='net'&&!deep?0:1,clot_row:deep||c.view==='close'?1:0,clot_deep:deep?1:0,clot_brake:deep?(c.view==='brake'&&c.tied==='off'? .52:1):0,clot_touch:c.view==='gene'?1:0,clot_stir:0,clot_new:c.show==='new'&&c.view==='mesh'?1:0,clot_out:0};},
 });
});
SETS.clot.prep=ms=>MODELS.prep('heroes clot clot_brake',ms);
SETS.clot.fit={join:[0,0,.85,-.22,0,0],mesh:[0,0,.42,-.15,0,0],close:[0,0,0,-.25,0,0],brake:[0,0,.40,-.10,0,0],gene:[0,0,.46,-.02,0,0],new:[0,0,.36,-.19,0,0],default:[0,0,.28,-.17,0,0]};
SETS.web=inSlices(function*(K){
 const set=K.newSet('web');if(late())yield;const A=STAND(K,set);if(late())yield;const D=EXPO.web();if(late())yield;const P=D.P;if(late())yield;const J=EXPO.join;if(late())yield;const C=EXPO.colours;if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const V4=(...a)=>({value:new THREE.Vector4(...a)});if(late())yield;
 FX.of(set).gain(1,1,1,1);if(late())yield;
 const W=ORB({spokes:D.web.spokes,turns:D.web.turns,r0:D.web.r0,r1:D.web.r1,bowl:.30,sag:.22,wild:1});if(late())yield;const at=new Float32Array(3*P);if(late())yield;const wide=i=>(D.web.drop[0]+D.web.drop[1]*Math.sqrt(D.deg[i]/D.deg[0]))*1.55;if(late())yield;for(let i=0;i<P;i++){if(late())yield;at.set(W.at(D.turn[i],D.ang[i]/65536),3*i);}if(late())yield;
 const spot=i=>[at[3*i],at[3*i+1],at[3*i+2]];if(late())yield;
 const uWeb=V4(0,0,0,0);if(late())yield;const uT0=V4(0,0,-1,0);if(late())yield;const uT1=V4(0,0,-1,0);if(late())yield;const uT2=V4(0,0,-1,0);if(late())yield;const uPat=V4(0,0,0,0);if(late())yield;const uIll=V4(0,0,0,0);if(late())yield;const uHarm=V4(0,0,0,0);if(late())yield;const uns={uWeb,uT0,uT1,uT2,uPat,uIll,uHarm};if(late())yield;
 const SHAKE=`
uniform vec4 uWeb, uT0, uT1, uT2, uPat, uIll, uHarm;
float wWave(vec2 p, vec4 T, float k) { float d = distance(p, T.xy), s = T.z - d * 0.55; if (s <= 0.0) return 0.0; return T.w * exp(-d * k - 0.85 * s) * sin(8.5 * s) * min(1.0, 5.0 * s); }
vec3 wShake(vec3 p) { float w = wWave(p.xy, uT0, 9.0) + wWave(p.xy, uT1, 0.9) + wWave(p.xy, uT2, uT2.w > 0.05 ? 0.9 : 5.0), rim = smoothstep(1.12, 0.75, length(p.xy - vec2(0.0, 0.1))); float a = 0.0045 * (sin(uT * 0.7 + 2.0 * p.x) + 0.6 * sin(uT * 1.13 + 3.0 * p.y)); return vec3(0.25 * w * p.y, 0.35 * w * p.x, w + a) * (0.25 + 0.75 * rim); }`;if(late())yield;
 const SUN='normalize(vec3(-0.50, 0.42, -0.62))';if(late())yield;
 FX.u.uWood.value=(yield*(function*(){const t=MODELS.tex('garden','wood');if(late())yield;t.generateMipmaps=false;if(late())yield;t.minFilter=THREE.LinearFilter;if(late())yield;t.wrapS=THREE.RepeatWrapping;if(late())yield;t.wrapT=THREE.ClampToEdgeWrapping;if(late())yield;return t;})());if(late())yield;
 const WATER=`{ float rr = min(sqrt(q), 1.0), b = rr / 1.333, ct = sqrt(1.0 - b * b), c1 = z * ct + rr * b, s1 = rr * ct - z * b; vec3 out1 = normalize(N - V * dot(N, V) + V * 1e-4), G = normalize(-V * (c1 * c1 - s1 * s1) - out1 * (2.0 * s1 * c1)), R = reflect(-V, N); mat3 toW = mat3(uS); G = normalize(toW * G); R = normalize(toW * R);
float f = 0.02 + 0.98 * pow(1.0 - z, 5.0), sun = max(dot(G, ${SUN}), 0.0); vec3 wa = fxWood(G), wb = fxWood(R); wa /= max(1.0 - wa * 1.75, 0.22); wb /= max(1.0 - wb * 1.75, 0.22); float up = smoothstep(0.45, 0.95, G.y); vec3 c = (wa * 2.1 + vec3(0.42, 0.50, 0.58) * up) * (1.0 - f) + wb * 1.8 * f;
c = c * mix(vec3(1.0), vCol.rgb * (1.2 + 2.6 * vCol.a), 0.80 + 0.15 * vCol.a) * (1.0 - 0.45 * vCol.a * smoothstep(0.70, 1.0, rr)) + vec3(1.0, 0.93, 0.80) * (7.0 * pow(sun, 90.0) + 0.50 * pow(sun, 12.0)) * (1.0 - f);
c += vec3(0.85, 0.93, 1.0) * (1.2 * pow(max(dot(N, normalize(vec3(-0.42, 0.80, 0.42) + V)), 0.0), 260.0)); c *= 1.0 + 1.1 * (1.0 - smoothstep(1.2, 4.5, vPxr)) * (1.0 - vCol.a); c = c * vSh + vCol.rgb * (vCol.a * (0.07 + 0.95 * pow(smoothstep(-0.45, 1.0, dot(N, vec3(0.62, -0.66, 0.42))), 1.8))); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`;if(late())yield;
 const net=A.threads(W.curves({w:.00052,col:'#cfdde8',light:.55}),{light:1,minPx:.75,uniforms:uns,head:'#ifdef attribute\n'+SHAKE+'\n#endif',move:`
{ float q = iAux.w, spun = q < 0.05 ? smoothstep(0.0, 1.0, uWeb.x * 3.5 - 0.6 * iAux.y) : smoothstep(q, q + 0.05, uWeb.x * 1.75 - 0.62); light *= spun * (1.0 - 0.80 * uWeb.w); vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; vec3 T = normalize(Ta + Tb), V = normalize(vec3(0.0, 0.1, 2.6) - 0.5 * (A.xyz + B.xyz)), H = normalize(vec3(-0.50, 0.42, -0.55) + V), H2 = normalize(vec3(-0.576, 0.613, 0.539) + V); float k = 1.0 - pow(dot(T, H), 2.0), k2 = 1.0 - pow(dot(T, H2), 2.0);
light *= (0.26 + 1.7 * pow(k, 26.0) * (0.25 + 1.1 * smoothstep(0.35, 0.75, fract(iAux.z * 7.3 + 1.9 * iAux.y + 0.37 * sin(23.0 * iAux.y + 40.0 * iAux.z)))) + 0.55 * pow(k2, 18.0)) * smoothstep(-0.03, 0.26, distance(0.5 * (A.xy + B.xy), vec2(0.0, 0.1))) * (0.6 + 0.8 * iAux.z) * mix(1.0, 0.62, uWeb.y * step(0.05, q)); col = mix(col, vec3(1.0, 0.90, 0.74), 0.55 * pow(k, 26.0)); }`});if(late())yield;net.name='silk';if(late())yield;
 const drops=A.beads(P,{minPx:.55,order:2,uniforms:uns,head:`#ifdef attribute
attribute vec4 iSt, iHi, iAs;
${SHAKE}
float wRun(float n, float s, float far) { return n > 7.5 ? 0.0 : exp(-pow((s - 0.62 * n) * 2.6, 2.0)) * (n < 0.5 ? 1.0 : pow(far, n - 1.0)); }
#endif`,move:`
{ vec3 a = wShake(P); P += a; float h = iAux.w, q = 0.1 + 0.9 * (1.0 - (iSt.w * 255.0 + 0.5) / ${D.web.turns}.0), s = smoothstep(0.0, 1.0, (uWeb.y * 1.55 - q * 1.0 - 0.45 * h) * 6.0); r *= s; P.y -= 0.35 * r; vec3 Vw = normalize(vec3(0.0, 0.1, 2.6) - P), Ls = normalize(vec3(-0.50, 0.42, -0.55)); float ang = dot(Vw, -Ls); vec3 bow = clamp(vec3(1.0 - abs(ang - 0.38) * 7.0, 1.0 - abs(ang - 0.30) * 7.0, 1.0 - abs(ang - 0.22) * 7.0), 0.0, 1.0);
float run = uT0.w * 33.0 * wRun(iSt.x * 255.0, uT0.z, 0.10) + uT1.w * 10.0 * wRun(iSt.y * 255.0, uT1.z, 0.72) + (uT2.w > 0.0 ? wRun(iSt.z * 255.0, uT2.z, 0.6) : 0.0); run = min(run, 1.0);
vec3 dew = mix(vec3(0.80, 0.90, 0.97), vec3(0.62) + bow * vec3(0.75, 0.62, 0.70), 0.32 * h) * (0.78 + 0.5 * iAux.w); col = dew; lit = 0.0; float dim = uWeb.w, on1 = 0.0; vec3 c1 = vec3(0.0);
vec4 pw = uPat * iHi; on1 = max(max(pw.x, pw.y), max(pw.z, pw.w)); c1 = pw.x > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[0]).map(v=>v.toFixed(3)).join(', ')}) : pw.y > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[1]).map(v=>v.toFixed(3)).join(', ')}) : pw.z > 0.0 ? ${'vec3('+FX.lin(EXPO.pats[2]).map(v=>v.toFixed(3)).join(', ')}) : ${'vec3('+FX.lin(EXPO.pats[3]).map(v=>v.toFixed(3)).join(', ')});
{ float oz = uIll.y * iAs.y, as = uIll.x * iAs.x; if (oz > on1) { on1 = oz * 0.8; c1 = ${'vec3('+FX.lin(C.ozone).map(v=>v.toFixed(3)).join(', ')}); } if (as > 0.0 && as >= on1 * 0.99) { on1 = as; c1 = ${'vec3('+FX.lin(C.asthma).map(v=>v.toFixed(3)).join(', ')}); r *= 1.0 + 0.9 * as; } }
{ float ma = uIll.z * iAs.z, mb = uIll.w * iAs.w; if (ma > on1) { on1 = ma; c1 = ${'vec3('+FX.lin(C.thread).map(v=>v.toFixed(3)).join(', ')}); } if (mb > 0.0 && mb >= on1 * 0.98) { on1 = mb; c1 = ${'vec3('+FX.lin('#ff4a34').map(v=>v.toFixed(3)).join(', ')}); r *= 1.0 + 1.0 * mb; } }
float any = max(max(max(uPat.x, uPat.y), max(uPat.z, uPat.w)), max(max(uIll.x, uIll.y), max(uIll.z, uIll.w)));
if (uHarm.x > 0.0) { float e = iSt.w * 255.0, hm = iHi.w * 0.0 + iAux.z; vec3 hc = mix(vec3(0.03, 0.07, 0.11), mix(vec3(0.55, 0.05, 0.02), vec3(1.0, 0.22, 0.03), smoothstep(0.45, 0.95, hm)), smoothstep(0.10, 0.55, hm)); on1 = max(on1, uHarm.x * (0.15 + 0.85 * hm)); c1 = mix(c1, hc, uHarm.x); r *= 1.0 + 0.7 * uHarm.x * hm * hm; any = max(any, uHarm.x * 0.8); }
col = mix(dew * mix(vec3(1.0), vec3(0.55, 0.62, 0.70), any), c1, on1); lit = on1 * 0.55; r *= 1.0 + on1 * (1.0 - uHarm.x) * 0.9 - 0.25 * any * (1.0 - on1); { float pm = max(max(pw.x, pw.y), max(pw.z, pw.w)); r = mix(r, max(r, 0.0135), pm); } vec3 gold = vec3(1.0, 0.72, 0.36); col = mix(col, gold, 0.85 * run); lit = max(lit, run); r *= 1.0 + 0.5 * run; shade = 1.0 - 0.30 * any * (1.0 - on1); }`,
 body:WATER});if(late())yield;drops.name='drops';if(late())yield;
 const iSt=new Uint8Array(4*P);if(late())yield;const iHi=new Uint8Array(4*P);if(late())yield;const iAs=new Uint8Array(4*P);if(late())yield;const more=(e,n,a)=>{const b=new THREE.InstancedBufferAttribute(a,4,true);e.geometry.setAttribute(n,b);return b;};if(late())yield;const ax=drops.at.iAux;if(late())yield;let sd=9;if(late())yield;const R=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;
 for(let i=0;i<P;i++){if(late())yield;drops.put(i,at[3*i],at[3*i+1],at[3*i+2],wide(i)*.5*(.85+.3*R()),C.dew,0);ax[4*i]=255;ax[4*i+2]=D.harm[D.turn[i]];ax[4*i+3]=255*R();iSt.set([Math.min(D.stepLone[i],255),Math.min(D.stepHub[i],255),255,D.turn[i]],4*i);}if(late())yield;
 for(let k=0;k<4;k++){if(late())yield;for(const i of D.pat(k)){if(late8())yield;iHi[4*i+k]=255;}}if(late())yield;for(const i of D.ozone){if(late())yield;iAs[4*i+1]=255;}if(late())yield;for(const i of D.asthma){if(late())yield;iAs[4*i]=255;}if(late())yield;more(drops,'iHi',iHi);if(late())yield;const bSt=more(drops,'iSt',iSt);if(late())yield;const bAs=more(drops,'iAs',iAs);if(late())yield;drops.sent();if(late())yield;
 const FAN=2600;if(late())yield;const fan=A.links(FAN,{light:.9,minPx:.7,uniforms:uns,head:'#ifdef attribute\n'+SHAKE+'\n#endif',move:'{ vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; }'});if(late())yield;fan.name='partners';if(late())yield;let fanOf=-1;if(late())yield;let fanN=0;if(late())yield;
 const WAYS=90;if(late())yield;const way=new Float32Array(WAYS);if(late())yield;const sorted=new Float32Array(WAYS);if(late())yield;const to=new Int32Array(FAN);if(late())yield;const turnOf=new Int16Array(FAN);if(late())yield;
 function partners(i){
 if(fanOf===i)return;fanOf=i;fanN=0;const L=D.links,a=spot(i),[ax,ay]=[a[0],a[1]];way.fill(0);
 for(let k=0;k<L.length&&fanN<FAN;k+=2)if(L[k]===i||L[k+1]===i){const j=L[k]===i?L[k+1]:L[k],b=spot(j),w=Math.floor((Math.atan2(b[1]-ay,b[0]-ax)/(2*Math.PI)+1)*WAYS)%WAYS;if(way[w]>7)continue;to[fanN]=j;turnOf[fanN++]=w;way[w]++;}
 sorted.set(way);sorted.sort();const mid=Math.max(4,sorted[WAYS>>1]),n=w=>(way[(w+WAYS-1)%WAYS]+2*way[w]+way[(w+1)%WAYS])/4;
 for(let k=0;k<fanN;k++)fan.put(k,spot(i),spot(to[k]),.0007,'#ffd9a0',fanN<200?1:Math.min(1,mid*1.4/n(turnOf[k])));
 fan.geometry.instanceCount=fanN;fan.sent();
 }
 const HANG=[.0,.47,.50];if(late())yield;const subs=[0,1].map(()=>MOL.model(K,set,{max:90}));if(late())yield;const cords=(yield*(function*(){const L=[];if(late())yield;for(let k=0;k<4;k++){if(late())yield;let j=0;for(const i of D.pat(k)){if(late8())yield;const b=spot(i),d=Math.hypot(b[0]-HANG[0],b[1]-HANG[1],b[2]-HANG[2]);L.push({pts:Array.from({length:13},(_,n)=>{const f=n/12,h=4*f*(1-f);return[mix(HANG[0],b[0],f),mix(HANG[1],b[1],f)-.085*h*d,mix(HANG[2],b[2],f)];}),w:.0010,col:C.thread,light:.85,free:k/3,seed:(j++*.618)%1});}}if(late())yield;return L;})());if(late())yield;
 const hung=A.threads(cords,{light:1,minPx:.9,hot:.25,pulse:[.4,1,80,1.4],uniforms:uns,head:'#ifdef attribute\nuniform vec4 uPat;\n#endif',move:'{ vec4 w = step(abs(vec4(0.0, 1.0, 2.0, 3.0) - 3.0 * iAux.w), vec4(0.5)); float g = clamp(dot(uPat, w) * 1.5 - 0.5 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }'});if(late())yield;hung.name='its threads';if(late())yield;
 const MANY=640;if(late())yield;const SEG=5;if(late())yield;const own=MOL.model(K,set,{max:160});if(late())yield;const clump=A.glow(1,{light:1,fall:3});if(late())yield;const ownT=A.links(MANY*SEG,{light:1,minPx:.8,hot:.2,uniforms:uns,head:'#ifdef attribute\nuniform vec4 uIll;\n#endif',move:'{ float g = clamp(uIll.z * 1.5 - 0.5 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }'});if(late())yield;ownT.name='its own threads';if(late())yield;clump.name='no single molecule';if(late())yield;ownT.visible=clump.visible=false;if(late())yield;const mine={sub:-1,n:0,t0:0,fresh:false};if(late())yield;
 function hang(i,ts){
 if(mine.sub===i)return;mine.sub=i;mine.fresh=true;mine.n=0;if(i<0)return;own.show(i);const L=Array.from(ts).sort((a,b)=>a-b).slice(0,MANY),k=L.length>200? .35:L.length>60? .6:.9,ax=ownT.at.iAux;let n=0;
 L.forEach((p,j)=>{const b=spot(p),d=Math.hypot(b[0]-HANG[0],b[1]-HANG[1],b[2]-HANG[2]),q=f=>{const h=4*f*(1-f);return[mix(HANG[0],b[0],f),mix(HANG[1],b[1],f)-.085*h*d,mix(HANG[2],b[2],f)];};for(let e=0;e<SEG;e++){ownT.put(n,q(e/SEG),q((e+1)/SEG),.0009,C.thread,k);ax[4*n]=255*e/SEG;ax[4*n+1]=255*(e+1)/SEG;ax[4*n+2]=255*((j*.618)%1);n++;}});
 mine.n=n;ownT.geometry.instanceCount=n;for(const a of['iA','iB','iCol','iAux'])ownT.geometry.attributes[a].needsUpdate=true;
 }
 const paths=(yield*(function*(){const L=[];if(late())yield;let o=0;if(late())yield;for(let k=0;k<D.pathN.length;k++){if(late())yield;const n=D.pathN[k];for(let j=0;j+1<n;j++){if(late8())yield;const a=spot(D.path[o+j]),b=spot(D.path[o+j+1]),d=Math.hypot(a[0]-b[0],a[1]-b[1]);L.push({pts:Array.from({length:9},(_,i)=>{const f=i/8,h=4*f*(1-f);return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)+.006+h*(.02+.30*d)];}),w:.0010,col:C.thread,light:1,free:Math.min(1,j/4),seed:(k*.618)%1});}o+=n;}if(late())yield;return L;})());if(late())yield;
 const ways=A.threads(paths,{light:1,minPx:.8,hot:.2,pulse:[.35,1,90,1.6],uniforms:uns,move:'{ float g = clamp(uHarm.y * 3.4 - iAux.w * 4.0 - 0.4 * iAux.z, 0.0, 1.0), e = clamp((g - s2.x) / max(s2.y - s2.x, 1e-4), 0.0, 1.0); B = mix(A, B, e); s2.y = mix(s2.x, s2.y, e); if (e <= 0.0) light = 0.0; }',head:'#ifdef attribute\nuniform vec4 uHarm;\n#endif'});if(late())yield;ways.name='steps';if(late())yield;
 {const low={uKey:{value:new THREE.Vector3(-.50,.42,-.62).normalize()},uKeyC:{value:new THREE.Vector3(2.3,2.0,1.5)}};if(late())yield;
 const wood=A.solid(MODELS.geo('garden','shoots'),{grain:{tile:2,scale:14,bump:.5,col:.3,rough:.1},uniforms:low});if(late())yield;const leaf=A.solid(MODELS.geo('garden','leaves'),{map:MODELS.tex('garden','leaf'),side:THREE.DoubleSide,thin:.8,wrap:.2,uniforms:low});if(late())yield;wood.name='shoots';if(late())yield;leaf.name='leaves';}if(late())yield;
 const big=A.beads(1,{minPx:.5,order:3,body:WATER});if(late())yield;big.name='one drop';if(late())yield;
 const glowS=A.glow(1,{light:1,fall:3});if(late())yield;glowS.name='the light behind';if(late())yield;glowS.put(0,-1.0,.55,-.75,1.5,'#ffc9a4',.06);if(late())yield;glowS.sent();if(late())yield;
 const TAP=.9;if(late())yield;const poke=MOL.model(K,set,{max:40});if(late())yield;poke.show(EXPO.subs().called('caffeine'));if(late())yield;
 const mid=[];if(late())yield;const hub=spot(D.hub);if(late())yield;const lone=spot(D.lone);if(late())yield;const mean=l=>{const p=[0,0,0];for(const i of l)for(let c=0;c<3;c++)p[c]+=at[3*i+c]/l.length;return p;};if(late())yield;const as=mean(D.asthma);if(late())yield;const oz=(yield*(function*(){const near=Array.from(D.ozone).filter(i=>Math.hypot(at[3*i]-as[0],at[3*i+1]-as[1])<.3);if(late())yield;return near.length?mean(near.slice(0,40)):mean(D.ozone);})());if(late())yield;const hand={i:-1,t0:0};if(late())yield;const api={
 touch(i,t){const L=D.links,d=new Uint8Array(P).fill(255);let q=new Set([i]),n=0;d[i]=0;while(q.size&&n<6){const m=new Set();for(let k=0;k<L.length;k+=2){const a=L[k],b=L[k+1];if(d[a]===n&&d[b]===255)m.add(b);else if(d[b]===n&&d[a]===255)m.add(a);}n++;for(const j of m)d[j]=n;q=m;}for(let j=0;j<P;j++)iSt[4*j+2]=d[j];bSt.needsUpdate=true;hand.i=i;hand.t0=t;hand.fresh=true;},
 rest(){hand.i=-1;},
 mine(a,b){for(let j=0;j<P;j++)iAs[4*j+2]=iAs[4*j+3]=0;for(const i of a||[])iAs[4*i+2]=255;for(const i of b||[])iAs[4*i+3]=255;bAs.needsUpdate=true;},
 show(V){ownT.material.uniforms.uLine.value.y=V&&V.ds&&V.ds.length? .30:1;hang(V&&V.sub>=0?V.sub:-1,V&&V.ts||[]);this.mine(V&&V.ts,V&&V.ds);mid.length=0;if(V&&V.ds&&V.ds.length)mid.push(...mean(V.ds));},
 pick:rc=>A.nearest(rc,P,at,3,.007),pos:i=>spot(i),mid,HANG,
 at,spot,hand,D};if(late())yield;
 return Object.assign(set,{
 params:{web_in:0,web_rim:0,web_mid:0,web_p0:0,web_p1:0,web_p2:0,web_p3:0,web_harm:0,web_asthma:0,web_ozone:0,web_steps:0,web_mine:0,web_ill:0},
 mood:{top:'#0b1118',low:'#070a0f',pool:'#274055',size:.95,up:.1,wood:1},
 update(S,t){
 const y=S.web_in,dim=Math.max(S.web_p0,S.web_p1,S.web_p2,S.web_p3,S.web_asthma,.6*S.web_harm,S.web_mine,S.web_ill);
 uWeb.value.set(y,y,t,.8*dim);FX.u.uWoodL.value=1-.55*dim;const sm=S.web_mid*7-TAP,sr=S.web_rim*5-TAP;uT0.value.set(lone[0],lone[1],sr,S.web_rim>0&&S.web_rim<1? .03:0);uT1.value.set(hub[0],hub[1],sm,S.web_mid>0&&S.web_mid<1? .10:0);
 {const on=S.web_rim>0&&S.web_rim<1?sr:S.web_mid>0&&S.web_mid<1?sm:-9,a=S.web_mid>0?hub:lone,near=on<0? .034+.42*Math.pow(Math.max(0,-on/TAP),1.6):.034+.16*st(0,3.2,on),show=on<-8?0:st(-TAP,.35-TAP,on)*(1-st(1.6,3.0,on));poke.tumble(t);poke.put(a[0]+near*.30,a[1]+near*.42,a[2]+near*.86,.030,show);}
 if(hand.fresh){hand.t0=t;hand.fresh=false;}const h=hand.i>=0?t-hand.t0:-1,held=hand.i>=0&&h>=0,hot=held&&h<6;if(hot)uT2.value.set(at[3*hand.i],at[3*hand.i+1],h,.012+.045*Math.sqrt(D.deg[hand.i]/D.deg[0]));else uT2.value.set(0,0,-1,0);
 uPat.value.set(S.web_p0,S.web_p1,S.web_p2,S.web_p3);if(mine.fresh){mine.t0=t;mine.fresh=false;}const born=S.web_mine*(mine.sub<0?0:st(0,1.3,t-mine.t0));uIll.value.set(S.web_asthma,S.web_ozone,mine.sub<0?0:born,S.web_ill);uHarm.value.set(S.web_harm,S.web_steps,0,0);
 const f=held?st(0,.4,h)*(1-.55*st(3,5.5,h)):S.web_mid>0&&S.web_mid<1?st(.05,.6,sm)*(1-st(2.6,5.5,sm)):S.web_rim>0&&S.web_rim<1?st(.05,.5,sr)*(1-st(3,4.8,sr)):0;fan.visible=f>.001;if(fan.visible){partners(held?hand.i:S.web_mid>0&&S.web_mid<1?D.hub:D.lone);fan.material.uniforms.uLine.value.y=f*(fanN>400? .10:fanN>60? .45:1);}
 ways.visible=S.web_steps>.001;ownT.visible=born>.001;{const g=mine.sub<0?0:S.web_mine*st(0,.5,t-mine.t0);own.tumble(t);own.put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(own.r/4.5))),g);clump.visible=g>.001&&!own.has;if(clump.visible){clump.put(0,HANG[0],HANG[1],HANG[2],.09,C.thread,.5*g);clump.sent();}}
 {const p0=S.web_p0,p1=S.web_p1,p2=S.web_p2,p3=S.web_p3,a=p0>p2?0:2,b=p1>p3?1:3,pa=Math.max(p0,p2),pb=Math.max(p1,p3);hung.visible=pa>.001||pb>.001;if(pa>.001)subs[0].show(D.patSub[a]);subs[0].tumble(t);subs[0].put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(subs[0].r/4.5))),pa);if(pb>.001)subs[1].show(D.patSub[b]);subs[1].tumble(t);subs[1].put(HANG[0],HANG[1],HANG[2],.12*Math.min(1.8,Math.max(1,Math.sqrt(subs[1].r/4.5))),pb);}
 const j=1-st(0,.3,y);big.visible=j>.001;if(big.visible){const e=1-j;big.put(0,mix(J.drop.at[0],hub[0],e),mix(J.drop.at[1],hub[1],e),mix(J.drop.at[2],hub[2],e),mix(J.drop.r,wide(D.hub)*.5,e),C.dew,0);big.sent();}
 },
 anchors:{mine:()=>[HANG[0],HANG[1]+.17,HANG[2]],sub:()=>[HANG[0],HANG[1]+.15,HANG[2]],hub:()=>hub,lone:()=>lone,asthma:()=>[as[0],as[1]+.10,as[2]+.05],ozone:()=>[oz[0],oz[1]-.08,oz[2]+.05]},labels:[],
 xrTurn(v,q){q[0]+=18*q.a*st(0,1,(10-v[0])/44);},
 cam:{default:[-14,6,2.75,0,-.02,.08],drop:J.drop.view,whole:[-16,5,2.65,0,-.02,.08],hedge:[-27,3,3.75,.04,-.04,.15],hub:[32,-14,.56,hub[0]*.6,hub[1]+.02,hub[2]],rim:[30,-13,.50,lone[0]+.03,lone[1],lone[2]],touchrim:[22,-9,.88,lone[0]*.93,lone[1]*.97,lone[2]],touchmid:[-34,-8,1.45,hub[0]-.04,hub[1]-.02,.06],face:[-14,4,2.45,0,.03,.10],asthma:[as[0]*22-10,4,1.25,as[0],as[1],as[2]],ozone:[as[0]*12,2,.8,oz[0],oz[1],oz[2]]},
 controls:[{key:'view',label:T('ctl.view'),options:[['whole',T('ctl.web.whole')],['hub',T('ctl.web.hub')],['rim',T('ctl.web.rim')]]},{key:'show',label:T('ctl.show'),options:[['none',T('ctl.web.none')],['harm',T('ctl.web.harm')],...[0,1,2,3].map(i=>['p'+i,T('ctl.web.p'+i).replace(/^./,c=>c.toUpperCase())]),['asthma',T('ctl.web.asthma')]]}],
 explore(c){const v=c.show,on=k=>(v===k?1:0);return{web_in:1,web_rim:0,web_mid:0,web_p0:on('p0'),web_p1:on('p1'),web_p2:on('p2'),web_p3:on('p3'),web_harm:on('harm'),web_asthma:on('asthma'),web_ozone:on('asthma'),web_steps:on('asthma'),web_mine:0,web_ill:0};},api:()=>api,
 });
});
SETS.web.prep=ms=>MODELS.prep('web mols garden subs',ms);
SETS.airway=inSlices(function*(K){
 const set=K.newSet('airway');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const C=EXPO.colours;if(late())yield;const J=EXPO.join;if(late())yield;const M=MODELS.meta('airway');if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const fl=v=>{const s=String(+(+v).toFixed(6));return/[.e]/.test(s)?s:s+'.0';};if(late())yield;const g3=c=>'vec3('+FX.lin(c).map(v=>v.toFixed(4)).join(', ')+')';if(late())yield;
 f.gain(1,1,1,1);if(late())yield;
 const NU=M.nu;if(late())yield;const NS=M.ns;if(late())yield;const KEYS=M.keys;if(late())yield;const[px,py,pz]=M.p0;if(late())yield;const RC=M.rc;if(late())yield;const AZ=M.az;if(late())yield;const CX=px+RC*Math.cos(AZ);if(late())yield;const CZ=pz+RC*Math.sin(AZ);if(late())yield;const arr=k=>MODELS.arr('airway',k);if(late())yield;
 const pic=(data,w,h,form,type)=>{const t=new THREE.DataTexture(data,w,h,form,type);t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return{value:t};};if(late())yield;
 const halfs=(a,k)=>{const o=new Uint16Array(a.length);for(let i=0;i<a.length;i++)o[i]=THREE.DataUtils.toHalfFloat(a[i]*k);return o;};if(late())yield;const half=a=>halfs(a,M.top/32767);if(late())yield;const sur=arr('sur');if(late())yield;
 const tex=(n,o)=>{const t=MODELS.tex('airway',n,o||{});if(n==='web')t.format=THREE.RedFormat;return{value:t};
 };if(late())yield;
 const uSq={value:new THREE.Vector4(0,M.rm[0],0,0)};if(late())yield;const uIn={value:new THREE.Vector4()};if(late())yield;const uHit={value:Array.from({length:6},()=>new THREE.Vector4(0,-9,0,0))};if(late())yield;const uLamp={value:new THREE.Vector4(1,1,0,0)};if(late())yield;const uFar={value:new THREE.Vector4(0,0,0,1)};if(late())yield;
 const uns={uSq,uIn,uLamp,uFar,tSur:pic(half(sur),NU,NS*KEYS,THREE.RGFormat,THREE.HalfFloatType),tBase:pic(half(arr('base')),NU,KEYS,THREE.RGFormat,THREE.HalfFloatType),tNor:pic(arr('nor').slice(),NU,NS*KEYS,THREE.RGBAFormat,THREE.UnsignedByteType),tLit:pic(arr('lit').slice(),NU,NS*KEYS,THREE.RGBAFormat,THREE.UnsignedByteType),
 tMuc:pic(halfs(arr('muc'),.1/127),NU,NS*KEYS,THREE.RGFormat,THREE.HalfFloatType),tShade:pic(arr('shade').slice(),M.shade[0],M.shade[1],THREE.RGFormat,THREE.UnsignedByteType),tMus:tex('mus',{repeat:true})};if(late())yield;
 const AW=`
uniform vec4 uSq, uIn, uLamp, uFar; uniform highp sampler2D tSur, tBase, tNor, tLit, tMuc, tShade; uniform sampler2D tMus;
vec3 wAt(vec2 p, float s) { float a = ${fl(AZ)} + s / ${fl(RC)}, c = cos(a), n = sin(a), r = ${fl(RC)} - p.x; return vec3(${fl(CX)} - r * c, ${fl(py)} + p.y, ${fl(CZ)} - r * n); }
vec3 wDir(vec3 d, float s) { float a = ${fl(AZ)} + s / ${fl(RC)}, c = cos(a), n = sin(a); return vec3(d.x * c + d.z * n, d.y, d.x * n - d.z * c); }
vec3 wBack(vec3 P) { vec2 q = vec2(${fl(CX)} - P.x, ${fl(CZ)} - P.z); return vec3(${fl(RC)} - length(q), P.y - ${fl(py)}, (atan(q.y, q.x) - ${fl(AZ)}) * ${fl(RC)}); }
vec4 wTex(highp sampler2D t, float u, float v) { float k = min(uSq.x, ${fl(KEYS-1-1e-3)}), i = floor(k), y = 0.5 + clamp(v, 0.0, 1.0) * ${fl(NS-1)}; vec2 a = vec2(u + ${fl(.5/NU)}, (i * ${fl(NS)} + y) / ${fl(NS*KEYS)}); return mix(textureLod(t, a, 0.0), textureLod(t, a + vec2(0.0, ${fl(1/KEYS)}), 0.0), k - i); }
vec2 wBase(float u) { float k = min(uSq.x, ${fl(KEYS-1-1e-3)}), i = floor(k); vec2 a = vec2(u + ${fl(.5/NU)}, (i + 0.5) / ${fl(KEYS)}); return mix(textureLod(tBase, a, 0.0).xy, textureLod(tBase, a + vec2(0.0, ${fl(1/KEYS)}), 0.0).xy, k - i); }
float wBig(float u, float s) { float v = s / ${fl(M.mus[0])}; v = 1.0 - abs(1.0 - v); return textureLod(tMus, vec2(u, clamp(v, 0.002, 0.998)), 1.0).r * ${fl(M.mus[1])} * (1.0 + 1.2 * uSq.z); }
vec3 wOur(vec4 l) { l *= l; return l.xyy * vec3(1.0, 0.95, 0.88) * ${fl(M.lt[0])} * uLamp.x; }
vec3 wFar(vec4 l) { l *= l; return l.zww * vec3(1.0, 0.72, 0.50) * ${fl(M.lt[1])} * uLamp.y; }
float wOn() { return smoothstep(0.0, 0.10, uIn.x) * uIn.y; }
vec3 wPut(vec3 P) { return uFar.xyz + P * uFar.w; }
float wEdge() { return ${fl(M.len-.01)} * (1.0 - uIn.x); }
float wCut(float z) { float e = wEdge(); return e < 0.001 ? 1.0 : z - e - 0.05 * smoothstep(0.0, 0.2, e); }
const vec3 LAMP = ${(yield*(function*(){const v=[-.42,.46,.80];if(late())yield;const l=Math.hypot(...v);if(late())yield;return'vec3('+v.map(x=>(x/l).toFixed(4)).join(', ')+')';})())};
float wGlint(vec3 n, vec3 V, vec3 L, float r) { float h = max(dot(n, normalize(L + V)), 0.0), a = r * r, d = h * h * (a * a - 1.0) + 1.0; return a * a / (3.1416 * d * d) * 0.25; }`;if(late())yield;
 const FARP=(yield*(function*(){const a=AZ+M.len*.98/RC;if(late())yield;return`vec3(${fl(CX-RC*Math.cos(a))}, ${fl(py)}, ${fl(CZ-RC*Math.sin(a))})`;})());if(late())yield;
 const lining=(yield*(function*(){
 const P=[];if(late())yield;const I=[];if(late())yield;const grid=(nu,nv,fn,turn)=>{const o=P.length/4;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(...fn(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+nu+1;if(turn)I.push(a,a+1,b,a+1,b+1,b);else I.push(a,b,a+1,a+1,b,b+1);}};if(late())yield;
 grid(NU,44,(u,v)=>[u,Math.pow(v,1.15),0,0],true);if(late())yield;grid(NU*2,2,(u,v)=>[u,0,v,1]);if(late())yield;grid(NU,3,(u,v)=>[u,0,1+v,1]);if(late())yield;grid(NU,1,(u,v)=>[u,0,2+v,1]);if(late())yield;grid(168,54,(u,v)=>[u,v*.995,0,2]);if(late())yield;grid(48,3,(u,v)=>[u,.995,v,3]);if(late())yield;grid(NU,1,(u,v)=>[u,0,v,4],true);if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;const n=P.length/4;if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(3*n),3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(3*n).fill(.577),3));if(late())yield;g.setAttribute('aAt',new THREE.Float32BufferAttribute(P,4));if(late())yield;g.setIndex(I);if(late())yield;
 const m=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,uniforms:Object.assign({tCells:tex('cells',{repeat:true}),tSoft:tex('soft',{repeat:true}),uHit},uns),head:AW+'\nvarying vec4 vAt, vLi; varying vec3 vAx; varying vec2 vXY; varying float vHit; flat varying float vKi;\n#ifdef GL_FRAGMENT_PRECISION_HIGH\n#endif',
 last:`{ float u = aAt.x, v = max(aAt.y, wEdge() / ${fl(M.len)}), s = v * ${fl(M.len)}; vec2 q; vec3 n; vAt = aAt; vAt.y = v; vKi = aAt.w; vHit = 0.0; vLi = vec4(0.0);
if (aAt.w < 0.5) { q = wTex(tSur, u, v).xy; vec4 h = wTex(tNor, u, v); n = h.xyz * 2.0 - 1.0; vAt.z = h.w; vLi = wTex(tLit, u, v); for (int i = 0; i < 6; i++) { float du = abs(fract(u - uHit[i].x + 0.5) - 0.5) * ${fl(M.per)}, ds = s - uHit[i].y; vHit += uHit[i].z * exp(-(du * du + ds * ds) / 0.0042); } }
else if (aAt.w < 1.5) { vec2 a = wTex(tSur, u, v).xy, b = wBase(u) + a - wTex(tSur, u, 0.0).xy, o = vec2(cos(6.283185 * u), sin(6.283185 * u)) * (uSq.y + 0.002); q = aAt.z < 1.0 ? mix(a, b, aAt.z) : mix(b, o, aAt.z - 1.0); n = vec3(0.0, 0.0, -1.0); vLi = vec4(wTex(tNor, u, v).w); if (aAt.z > 2.0) { q = normalize(o) * (uSq.y + 0.002 + (aAt.z - 2.0) * (0.004 + wBig(u, s))); vHit = 0.004 + wBig(u, s); } }
else if (aAt.w > 3.5) { vec2 a = wTex(tSur, u, v).xy, g = wTex(tMuc, u, v).xy; vHit = length(g); q = a + g * (aAt.z * (1.0 + 0.008 * smoothstep(0.012, 0.030, vHit) / max(vHit, 1e-4)));
n = vec3(0.0, 0.0, -1.0); vLi = wTex(tLit, u, v); s -= 0.004; }
else { q = vec2(cos(6.283185 * u), sin(6.283185 * u)); n = aAt.w < 2.5 ? vec3(q, 0.0) : vec3(0.0, 0.0, 1.0); q *= aAt.w < 2.5 ? uSq.y + 0.003 + wBig(u, s) : uSq.y * (1.0 - aAt.z); vLi = vec4(textureLod(tShade, vec2(u, s / ${fl(M.mus[0])}), 0.0).rg, 0.0, 0.0); }
vXY = q; vP = wPut(wAt(q, s)); vN = normalize(wDir(n, s)); vAx = wDir(vec3(0.0, 0.0, 1.0), s); vV = eye - vP; vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * wOn(); }`,
 fhead:`uniform sampler2D tCells, tSoft;`,
 body:`if (vKi < 0.5) {

vec2 uv = vec2(vAt.x, vAt.y); vec3 n0 = m.n, ty = normalize(vAx - n0 * dot(n0, vAx)), tx = cross(ty, n0); vec2 e = vec2(1.2 / 2048.0, 1.2 / 656.0); vec3 ce = texture2D(tCells, uv).rgb; float far = clamp(length(fwidth(uv) * vec2(2048.0, 656.0)) * 0.35, 0.0, 1.0);
float hx = texture2D(tCells, uv + vec2(e.x, 0.0)).r - texture2D(tCells, uv - vec2(e.x, 0.0)).r, hy = texture2D(tCells, uv + vec2(0.0, e.y)).r - texture2D(tCells, uv - vec2(0.0, e.y)).r; vec3 n = normalize(n0 - (tx * hx * sign(dot(cross(vAx, n0), tx)) + ty * hy) * mix(1.5, 0.4, far) * (0.45 + 0.55 * ce.b)); float club = ce.b;
float pw = uT * 5.2 * (1.0 - 0.25 * uSq.z) + vAt.y * 46.0 + sin(vAt.x * 18.85) * 1.3 + vAt.x * 25.13, wave = 0.5 + 0.5 * sin(pw); vec2 fq = vec2(vAt.x * 1240.0 + 2.2 * sin(vAt.y * 240.0 + ce.g * 20.0), vAt.y * 150.0 + ce.g * 7.0); float fpx = fwidth(vAt.x) * 1240.0, hair = mix(0.5, (0.5 + 0.5 * sin(fq.x)) * (0.55 + 0.45 * sin(fq.y + 1.7 * sin(fq.x * 0.37))), 1.0 - smoothstep(0.8, 2.4, fpx)); hair = mix(hair, 1.0, 0.25 * wave);
vec3 col = mix(mix(${g3('#b9594f')}, ${g3('#f0b8a4')}, 0.15 + 0.62 * hair) * (0.90 + 0.18 * ce.g), ${g3('#e2a08a')} * (0.70 + 0.50 * ce.r), club); col = mix(col, ${g3('#b63a34')} * (0.8 + 0.5 * ce.r), 0.50 * uSq.z + 0.55 * min(vHit, 1.0)); float hol = vAt.z; col *= mix(0.55, 1.0, smoothstep(0.15, 0.75, hol));
vec3 our = wOur(vLi), fr = wFar(vLi), Lf = normalize(${FARP} - vP); float dl = dot(n, LAMP) - dot(n0, LAMP), df = dot(n, Lf) - dot(n0, Lf);
vec3 c = col * (our * (1.0 + 0.9 * dl) + fr * (1.0 + 0.9 * df)); float wet = 1.0 + 0.6 * uSq.z, r = mix(0.30, 0.22, uSq.z);
c += (our * vec3(0.95, 1.0, 1.06) * (wGlint(n, V, LAMP, r) * mix(0.03, 0.26, club) + 0.12 * wGlint(n, V, LAMP, 0.5)) + fr * wGlint(n, V, Lf, r) * mix(0.25, 0.9, club)) * wet; c += vec3(0.95, 0.45, 0.30) * vHit * 0.05; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0); return;
} else if (vKi > 3.5) {

if (vHit < 0.0015) discard; vec3 our = wOur(vLi); float e = smoothstep(0.55, 1.0, vAt.z), st = 0.5 + 0.5 * sin(vXY.x * 210.0 + 3.0 * sin(vXY.y * 90.0)); vec3 c = ${g3('#ecd3bf')} * (0.52 + 0.08 * st) + ${g3('#f4fbff')} * (0.50 * e * e * e + 0.10 * pow(st, 6.0)); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0); return;
} else if (vKi < 1.5) {

float d = vAt.z, r = length(vXY); vec2 lp = vec2(vAt.x * 3.0, (uSq.y - r) * 3.4); vec3 so = texture2D(tSoft, lp).rgb; so *= so; vec3 col = so * mix(vec3(0.96, 0.90, 0.88), vec3(1.0, 0.41, 0.35), uSq.z);
if (d < 1.0) { float x = vAt.x * ${fl(M.cells[0])}, px = fwidth(x), jw = 0.16 * sin(x * 0.7 + 3.0 * sin(x * 0.13)); x += jw; float i = floor(x), fx = fract(x) - 0.5, h1 = fract(sin(i * 12.9898) * 43758.5), h2 = fract(h1 * 91.7), cl = step(0.78, h1), y = 1.0 - d;
float wall = smoothstep(0.5, 0.5 - max(0.10, px), abs(fx)); vec3 cy = mix(${g3('#c9606c')}, ${g3('#f0a69c')}, smoothstep(0.25, 0.95, y)); cy = mix(cy, ${g3('#f3cdb2')}, cl * smoothstep(0.45, 0.75, y)); cy *= 0.88 + 0.24 * h2; float hy = 0.24 + 0.30 * h2 * h2 + 0.05 * sin(i * 2.4); vec2 k = vec2((fx - 0.12 * (h1 - 0.5)) / (0.27 + 0.10 * h1), (y - hy) / (0.13 + 0.07 * h1)); float nu = smoothstep(1.15, 0.85, length(k)); cy = mix(cy, ${g3('#8a3a58')} * (0.75 + 0.45 * smoothstep(0.1, 1.0, length(k - vec2(-0.25, 0.25))) + 0.15 * h2), 0.88 * nu * (1.0 - smoothstep(0.45, 1.1, px)));
cy *= mix(1.0, 0.72 + 0.28 * wall, 1.0 - smoothstep(0.4, 1.0, px)); cy = mix(cy, ${g3('#8e3c48')}, smoothstep(0.045, 0.02, abs(y - 0.955)) * (1.0 - cl) * 0.6); col = mix(cy, ${g3('#f6d3c6')}, smoothstep(0.055, 0.02, y)); }
if (d > 2.0) { float t = d - 2.0, w = vHit; vec2 z = vec2(vAt.x * 6.283185 * uSq.y, t * w); vec2 id = floor(z / 0.0052 + 0.35 * sin(z.yx * 420.0)), fz = fract(z / 0.0052 + 0.35 * sin(z.yx * 420.0)) - 0.5; float h = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5), l = length(fz), fa = clamp(fwidth(z.x) / 0.004, 0.0, 1.0); vec3 fi = mix(${g3('#c2463f')}, ${g3('#e27a6a')}, h) * mix(0.80, 0.66, uSq.z); fi = mix(fi, ${g3('#efc0ae')}, smoothstep(0.38, 0.52, l) * 0.6 * (1.0 - fa)); col = mix(fi, ${g3('#e9b3a4')}, smoothstep(0.011, 0.005, w)); col = mix(col, ${g3('#f0c4b4')}, smoothstep(0.16, 0.0, t) * 0.55 + smoothstep(0.90, 1.0, t) * 0.4); }
m.col = col; m.rough = 0.40; m.wrap = 0.35; m.coat = 0.5; { float lu = dot(col, vec3(0.4)); vec3 gx = dFdx(vP), gy = dFdy(vP); float hx = dFdx(lu), hy = dFdy(lu); vec3 g = cross(gy, m.n) * hx + cross(m.n, gx) * hy; float de = dot(gx, cross(gy, m.n)); m.n = normalize(m.n - clamp(g * sign(de) / max(abs(de), 1e-9) * 0.0012, -0.35, 0.35)); vec3 er = normalize(wDir(vec3(vXY, 0.0), 0.0)); m.n = normalize(m.n + er * (0.9 * smoothstep(0.6, 1.0, d - 2.0) - 0.35 * smoothstep(1.35, 1.0, d) * step(1.0, d))); m.col *= mix(1.0, 0.80, smoothstep(1.12, 1.0, d) * step(1.0, d)); } float lo = 0.75 + 0.25 * vLi.x; m.open = lo; m.sun = lo;
} else {

float sv = vAt.y * ${fl(M.len)} / ${fl(M.mus[0])}; vec2 uv = vec2(vAt.x, clamp(1.0 - abs(1.0 - sv), 0.002, 0.998)), e = vec2(1.5 / 2048.0, 1.5 / 512.0); vec3 mu = texture2D(tMus, uv).rgb; float hh = ${fl(M.mus[1])} * (1.0 + 1.2 * uSq.z), gu = (texture2D(tMus, uv + vec2(e.x, 0.0)).r - texture2D(tMus, uv - vec2(e.x, 0.0)).r) * hh / (2.0 * e.x * 6.283185 * max(uSq.y, 0.1)), gs = (texture2D(tMus, uv + vec2(0.0, e.y)).r - texture2D(tMus, uv - vec2(0.0, e.y)).r) * hh / (2.0 * e.y * ${fl(M.mus[0])}) * (sv > 1.0 ? -1.0 : 1.0);
vec3 er = m.n, ax = normalize(vAx - er * dot(er, vAx)), ea = cross(er, ax); if (vKi < 2.5) m.n = normalize(er - ea * clamp(gu, -2.2, 2.2) - ax * clamp(gs, -2.2, 2.2));
vec3 so = texture2D(tSoft, vec2(vAt.x * 3.0, vAt.y * 1.7 + 0.3)).rgb; so *= so * vec3(0.94, 0.76, 0.70); float k = smoothstep(0.03, 0.26, mu.r), fib = smoothstep(0.18, 0.82, mu.g); vec3 me = mix(mix(${g3('#a83c38')}, ${g3('#ee9c88')}, fib), mix(${g3('#8e1f22')}, ${g3('#e06a5a')}, fib), uSq.z); me *= 0.70 + 0.45 * smoothstep(0.1, 0.8, mu.r); m.col = mix(so * (0.62 + 0.38 * smoothstep(0.0, 0.05, mu.r) * 0.0 + 0.2), me, k);
m.rough = mix(0.55, 0.38, k); m.coat = 0.16 + 0.20 * k; m.wrap = 0.42; m.open = vLi.x * mix(0.62, 1.0, smoothstep(0.0, 0.45, mu.r)); m.sun = vLi.y; }`,coat:.6,wrap:.3,side:THREE.DoubleSide})));if(late())yield;
 m.material.side=THREE.FrontSide;if(late())yield;delete m.material.defines.FX_BOTH;if(late())yield;m.name='lining';if(late())yield;m.frustumCulled=false;if(late())yield;A.root.add(m);if(late())yield;return m;
 })());if(late())yield;
 const cilia=(yield*(function*(){
 const T=arr('tuft');if(late())yield;const N=T.length/3;if(late())yield;const keep=[];if(late())yield;for(let i=0;i<N;i++){if(late())yield;const v=T[3*i+1]/65535;if(v<.44||(v<.66&&i%2))keep.push(i);}if(late())yield;
 const H=4;if(late())yield;const g=new THREE.InstancedBufferGeometry();if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;const at=[[-.24,-.20],[.22,-.26],[-.16,.24],[.27,.20]];if(late())yield;for(let h=0;h<H;h++){if(late())yield;const o=5*h;for(const[s,y]of[[-1,0],[1,0],[-1,.55],[1,.55],[0,1]]){if(late8())yield;P.push(s,y,h);}I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);}if(late())yield;
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map(()=>.577),3));if(late())yield;g.setIndex(I);if(late())yield;const a=new Float32Array(4*keep.length);if(late())yield;yield*inTurn(keep,function*(i,k){a[4*k]=T[3*i]/65535;a[4*k+1]=T[3*i+1]/65535;a[4*k+2]=T[3*i+2]/65535;a[4*k+3]=k%7/7;});g.setAttribute('iAt',new THREE.InstancedBufferAttribute(a,4));if(late())yield;g.instanceCount=keep.length;if(late())yield;
 const m=new THREE.Mesh(g,(late()?(yield):0,FX.solid(set,{geo:g,uniforms:uns,head:AW+'\nvarying vec4 vLi; varying vec3 vH;',side:THREE.DoubleSide,
 last:`{ float u = iAt.x, v = iAt.y, h = position.y, id = position.z; vec2 of = vec2(id < 0.5 ? -0.24 : id < 1.5 ? 0.22 : id < 2.5 ? -0.16 : 0.27, id < 0.5 ? -0.20 : id < 1.5 ? -0.26 : id < 2.5 ? 0.24 : 0.20) * ${fl(M.len/M.cells[1])}; float r1 = fract(iAt.z * 13.7 + id * 0.37), r2 = fract(iAt.z * 57.3 + id * 0.61);
float uu = u + of.x / ${fl(M.per)}, vv = clamp(v + of.y / ${fl(M.len)}, 0.0, 1.0), s = vv * ${fl(M.len)}; vec4 no = wTex(tNor, u, vv); vec3 B = wAt(wTex(tSur, uu, vv).xy, s), n = normalize(wDir(no.xyz * 2.0 - 1.0, s)), ax = wDir(vec3(0.0, 0.0, -1.0), s); ax = normalize(ax - n * dot(ax, n)); vec3 sd = cross(n, ax);
float ph = uT * 5.2 * (1.0 - 0.25 * uSq.z) + v * 46.0 + sin(u * 18.85) * 1.3 + u * 25.13 + 0.5 * r1, w = sin(ph), lean = 0.30 + 0.95 * (w > 0.0 ? w * (0.6 + 0.4 * w) : w * 0.62) , low = 1.0 - 0.22 * smoothstep(0.2, -1.0, w);
float L = ${fl(.0225)} * (0.82 + 0.36 * r2) * low, sw = (r1 - 0.5) * 0.35 + 0.25 * cos(ph) * (w < 0.0 ? 1.0 : 0.3), b = lean * h * h; vec3 Q = B + (n * (h * (1.0 - 0.20 * lean * lean * h)) + ax * b * 0.9 + sd * (sw * h * h)) * L - n * 0.002; Q = wPut(Q); vec3 dir = normalize(n + ax * (1.8 * lean * h) + sd * 2.0 * sw * h);
vV = eye - Q; vec3 wd = normalize(cross(dir, vV)); float px = length(vV) / (uPx * projectionMatrix[1][1]), wi = max(0.00115 * (1.0 - 0.45 * h), 0.42 * px); Q += wd * position.x * wi; vP = Q; vN = normalize(n * 0.6 + dir * 0.2 + normalize(vV) * 0.3); vH = vec3(h, 0.00115 * (1.0 - 0.45 * h) / wi, no.w); vLi = wTex(tLit, u, vv); vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * wOn(); on = s >= wEdge() ? 1.0 : 0.0; }`,
 body:`{ vec3 our = wOur(vLi), fr = wFar(vLi), Lf = normalize(${FARP} - vP), n = normalize(vN); float up = vH.x; vec3 col = mix(${g3('#d27c69')}, ${g3('#ffe2cf')}, smoothstep(0.02, 0.8, up)); col = mix(col, ${g3('#e2776a')}, 0.35 * uSq.z); vec3 c = col * (our + fr) * (0.72 + 0.62 * up) * mix(0.75, 1.0, vH.y); c += (our * wGlint(n, V, LAMP, 0.42) * 0.5 + fr * 0.35 * up) * mix(0.4, 1.0, vH.y); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0); return; }`})));if(late())yield;
 m.material.vertexShader=m.material.vertexShader.replace('void main()','attribute vec4 iAt;\nvoid main()');if(late())yield;m.name='cilia';if(late())yield;m.frustumCulled=false;if(late())yield;A.root.add(m);if(late())yield;return m;
 })());if(late())yield;
 lining.material.vertexShader=lining.material.vertexShader.replace('void main()','attribute vec4 aAt;\nuniform vec4 uHit[6];\nvoid main()');if(late())yield;
 const film=(yield*(function*(){
 const nu=112;if(late())yield;const nv=31;if(late())yield;const P=[];if(late())yield;const I=[];if(late())yield;for(let j=0;j<=nv;j++){if(late())yield;for(let i=0;i<=nu;i++){if(late8())yield;P.push(i/nu,j/nv*.9,0);}}if(late())yield;for(let j=0;j<nv;j++){if(late())yield;for(let i=0;i<nu;i++){if(late8())yield;const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1);}}if(late())yield;
 const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map(()=>.577),3));if(late())yield;g.setIndex(I);if(late())yield;
 const m=new THREE.Mesh(g,(late()?(yield):0,FX.glass(set,{geo:g,uniforms:uns,head:AW+'\nvarying vec4 vLi; varying vec3 vAx; varying vec3 vUs; varying float vDp;',last:`{ float v = max(position.y, wEdge() / ${fl(M.len)}), s = v * ${fl(M.len)}; vec4 no = wTex(tNor, position.x, v); vec2 g = wTex(tMuc, position.x, v).xy; float gl = length(g), deep = smoothstep(0.008, 0.030, gl); vec3 n = no.xyz * 2.0 - 1.0; n.xy = mix(n.xy, g / max(gl, 1e-4), deep); n = normalize(wDir(n, s)); vDp = deep; vP = wAt(wTex(tSur, position.x, v).xy + g, s) + n * mix(0.0215 + 0.006 * uSq.z * no.w, 0.004, deep); vP = wPut(vP); vN = n; vAx = wDir(vec3(0.0, 0.0, 1.0), s); vUs = vec3(position.x * ${fl(M.per)}, s, no.w); vLi = wTex(tLit, position.x, v); vV = eye - vP; vBk = vec3(0.0); vOn = uA * wOn() * smoothstep(0.0, 0.02, v - wEdge() / ${fl(M.len)} + 0.0001); }`,
 fhead:`vec2 fHash(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5); }
float fWave(vec2 p) { return sin(p.x * 27.0 + 1.7 * sin(p.y * 9.0 + p.x * 5.0)) * sin(p.y * 13.0 + 1.6 * sin(p.x * 15.0)) * 0.6 + 0.28 * sin(p.x * 71.0 + p.y * 19.0 + 2.2 * sin(p.y * 15.0 + p.x * 9.0)); }`,
 body:`{ vec2 p = vUs.xy + vec2(0.0, uT * 0.011); vec3 n0 = normalize(vN), ty = normalize(vAx - n0 * dot(n0, vAx)), tx = cross(ty, n0); float e = 0.004, h0 = fWave(p); vec2 g = vec2(fWave(p + vec2(e, 0.0)) - h0, fWave(p + vec2(0.0, e)) - h0) / e * 0.0052;

vec2 q = p * 11.0, c = floor(q); float dr = 0.0; for (int k = 0; k < 4; k++) { vec2 o = c + vec2(float(k & 1), float(k >> 1)) - step(fract(q), vec2(0.5)) , r = fHash(o); if (r.x < 0.30 + 0.35 * uSq.z) { vec2 d = q - o - 0.5 - (r - 0.5) * 0.5; float R = (0.13 + 0.20 * r.y) * (1.0 + 0.4 * uSq.z), l = length(d) / R; if (l < 1.0) { g -= d / R * 1.5 * smoothstep(1.0, 0.8, l) / sqrt(max(1.0 - 0.7 * l * l, 0.1)); dr = smoothstep(1.0, 0.9, l); } } }
vec3 n = normalize(n0 - (tx * g.x + ty * g.y)), Lf = normalize(${FARP} - vP), our = wOur(vLi), fr = wFar(vLi); our *= max(smoothstep(0.10, 0.62, vUs.z), vDp); fr *= max(smoothstep(0.15, 0.75, vUs.z), vDp); float nv = max(dot(n, V), 0.0), fre = 0.03 + 0.97 * pow(1.0 - nv, 5.0);
vec3 co = our * (wGlint(n, V, LAMP, 0.24) * 0.85 + wGlint(n, V, LAMP, 0.42) * 0.22 + 0.05 * fre) * vec3(1.0, 0.98, 0.95) + fr * (wGlint(n, V, Lf, 0.28) * 1.5 + 0.5 * fre); co += dr * (our * 0.10 + fr * 0.10) * (0.3 + 0.7 * pow(1.0 - nv, 2.0)); co *= 0.75 + 0.7 * uSq.z; co += vDp * ${g3('#e8d3b6')} * (our + fr) * (0.55 + 0.25 * fWave(p * 0.7)); float a = 0.05 + 0.10 * uSq.z + 0.25 * fre + 0.10 * dr + 0.55 * vDp; vec3 o = fxFin(co); gl_FragColor = vec4(o, clamp(max(a, max(o.r, max(o.g, o.b)) * 0.6), 0.0, 1.0)) * vOn; return; }`})));if(late())yield;
 m.name='wet film';if(late())yield;m.frustumCulled=false;if(late())yield;m.renderOrder=50;if(late())yield;A.root.add(m);if(late())yield;return m;
 })());if(late())yield;
 const PULL=`{ vec3 b = wBack(p); float r = length(b.xy), k = ${fl(M.rm[0])} - uSq.y; b.xy *= 1.0 - k * exp(-max(r - 0.53, 0.0) / 0.13) * smoothstep(0.06, 0.24, b.z) / max(r, 0.1); vAl = b.z; vRd = length(b.xy); p = wPut(wAt(b.xy, b.z)); }`;if(late())yield;
 const foam=A.solid(MODELS.geo('airway','foam'),{uniforms:Object.assign({tWeb:tex('web',{repeat:true})},uns),head:AW+'\nvarying float vAl, vRd; varying vec4 vKd; varying vec3 vR, vRn;',move:'vR = p; vRn = n; vKd = vec4(aKind) / 255.0; '+PULL,last:'vOn = uA * wOn() * smoothstep(0.02, 0.22, wCut(vAl));',fhead:'uniform sampler2D tWeb;',coat:.45,wrap:.6,thin:.75,side:THREE.DoubleSide,
 body:`{
float cut = wCut(vAl), dr = min(vKd.x * 0.08 - 0.02, cut); if (dr < 0.0) discard; bool inner = !gl_FrontFacing; vec3 w = abs(normalize(vRn)); w = w * w * w * w; w /= w.x + w.y + w.z; vec3 q = vR * 3.6 + vKd.y * 0.37; float t = texture2D(tWeb, q.yz).r * w.x + texture2D(tWeb, q.zx + 0.31).r * w.y + texture2D(tWeb, q.xy + 0.67).r * w.z, rim = pow(1.0 - abs(dot(m.n, V)), 2.0), lip = smoothstep(0.007, 0.001, dr);
vec3 pale = mix(${g3('#e79a88')}, ${g3('#f3bba9')}, vKd.y); m.col = mix(pale, ${g3('#b5332f')}, 0.92 * t * (inner ? 0.8 : 1.0)); m.col = mix(m.col, ${g3('#fbe4d8')}, max(0.22 * rim, 0.7 * lip)); m.rough = 0.36;
if (inner) { m.open = vKd.z; m.sun = vKd.w * 0.8; } m.open = 0.18 + 0.82 * m.open; float dp = smoothstep(0.62, 0.98, vRd); m.col *= mix(vec3(1.0), vec3(0.52, 0.44, 0.44), dp); m.emi = m.col * vec3(1.0, 0.55, 0.32) * (0.80 * uLamp.y * smoothstep(1.02, 1.16, vAl) * smoothstep(0.62, 0.35, vRd) * max(dot(normalize(m.n), -wDir(vec3(0.0, 0.0, 1.0), min(vAl, 1.1))) * 0.8 + 0.2, 0.0)) + m.col * vec3(0.9, 0.42, 0.34) * (0.05 * rim + 0.06); }`});if(late())yield;foam.name='air sacs';if(late())yield;foam.frustumCulled=false;if(late())yield;
 const vessel=A.solid(MODELS.geo('airway','vessel'),{uniforms:uns,head:AW+'\nvarying float vAl, vRd; varying vec4 vKd; varying vec3 vR;',move:'vR = p; vKd = vec4(aKind); '+PULL,last:'vOn = uA * wOn() * smoothstep(0.02, 0.22, wCut(vAl));',coat:.7,wrap:.35,
 body:`{ if (wCut(vAl) < 0.0) discard; float k = vKd.x; if (k > 160.0) { vec2 q = vR.xy * 62.0 + 0.5 * vec2(sin(vR.y * 90.0), sin(vR.x * 80.0)), i = floor(q), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(12.9, 78.2))) * 43758.5), l = length(f + 0.25 * vec2(sin(h * 40.0), cos(h * 40.0))); m.col = mix(${g3('#7a1216')}, ${g3('#c02a26')} * (0.65 + 0.6 * smoothstep(0.05, 0.32, l)), smoothstep(0.46, 0.38, l)); m.rough = 0.25; } else if (k > 90.0) { float r = fract(length(vR.xy) * 90.0); m.col = mix(${g3('#d98a80')}, ${g3('#f1c4b4')}, smoothstep(0.2, 0.8, r)); m.rough = 0.4; } else m.col = mix(${g3('#c98f98')}, ${g3('#e8b9ae')}, 0.5 + 0.5 * sin(vAl * 160.0 + 3.0 * sin(vR.y * 60.0))); }`});if(late())yield;vessel.name='artery';if(late())yield;vessel.frustumCulled=false;if(late())yield;
 for(const e of[foam,vessel]){if(late())yield;e.material.vertexShader=e.material.vertexShader.replace('void main()','attribute vec4 aKind;\nvoid main()');}if(late())yield;
 const lead=MOL.hero(K,set,'ozone');if(late())yield;const NO=6;if(late())yield;const NM=110;if(late())yield;let sd=5;if(late())yield;const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;const O3=A.beads(3*NO,{minPx:.8});if(late())yield;const motes=A.glow(NM+NO,{light:1,fall:3,order:58});if(late())yield;const W=new THREE.Vector3();if(late())yield;
 const mote=Array.from({length:NM},()=>[rnd()*6.283,Math.sqrt(rnd()),rnd(),rnd()]);if(late())yield;const way=Array.from({length:NO},(_,i)=>({u:(i*.382+.09)%1,s:.10+.30*((i*.618)%1),off:i/NO,a:rnd()*6.283}));if(late())yield;
 const at=(x,y,s,o)=>{const a=AZ+s/RC;return o.set(CX-(RC-x)*Math.cos(a),py+y,CZ-(RC-x)*Math.sin(a));};if(late())yield;
 const open=(yield*(function*(){const o=new Float32Array(KEYS);if(late())yield;for(let k=0;k<KEYS;k++){if(late())yield;let r=0;for(let j=0;j<NS;j++){if(late8())yield;let m=1e9;for(let i=0;i<NU;i++){if(late8())yield;const q=2*((k*NS+j)*NU+i);m=Math.min(m,Math.hypot(sur[q],sur[q+1]));}r+=m/NS;}o[k]=r*M.top/32767;}if(late())yield;return o;})());if(late())yield;const wide=k=>{const i=Math.min(KEYS-2,Math.floor(k)),g=k-i;return open[i]+(open[i+1]-open[i])*g;};if(late())yield;
 const wall=(u,v,k,o)=>{const i=Math.min(KEYS-2,Math.floor(k)),g=k-i,a=Math.round(u*NU)%NU,j=Math.round(v*(NS-1)),p=2*((i*NS+j)*NU+a),q=p+2*NS*NU,m=M.top/32767;o[0]=(sur[p]+(sur[q]-sur[p])*g)*m;o[1]=(sur[p+1]+(sur[q+1]-sur[p+1])*g)*m;return o;};if(late())yield;const _w=[0,0];if(late())yield;
 const NB=168;if(late())yield;const B4=Array.from({length:NB+1},(_,i)=>{wall(i%NB/NB,0,0,_w);at(_w[0]*.995,_w[1]*.995,-.010,W);return[W.x,W.y,W.z];});if(late())yield;const before=A.threads([{pts:B4,w:.0016,col:'#e6f1f8',light:1.1,seed:.3}],{minPx:1.2});if(late())yield;before.name='before';if(late())yield;const _b=B4[Math.round(NB*.095)];if(late())yield;
 const lamps=A.glow(2,{light:1,fall:2.2,order:40});if(late())yield;
 const NP=1900;if(late())yield;const NG=50;if(late())yield;const HOME=[-.05,.12,.22];if(late())yield;const town=arr('town');if(late())yield;const NW=town.length/3;if(late())yield;const seen=(yield*(function*(){const n=2*NP;if(late())yield;const to=new Float32Array(4*n);if(late())yield;const own=new Float32Array(4*n);if(late())yield;const ends=[];if(late())yield;const ball=(o,r)=>{do{for(let k=0;k<3;k++)o[k]=2*rnd()-1;}while(Math.hypot(...o)>1);const l=Math.hypot(...o)||1,q=r*Math.pow(l,.86)/l;for(let k=0;k<3;k++)o[k]*=q;return o;};if(late())yield;
 const specks=A.glow(n,{light:1,fall:4,order:61,uniforms:{uPa:{value:new THREE.Vector4()}},head:'uniform vec4 uPa;',move:`{ float g = iTo.w, sd = iOwn.w, a = smoothstep(0.0, 0.3, uPa.x * 1.3 - sd), c = smoothstep(0.0, 0.45, uPa.y * 1.45 - fract(sd * 7.3)) * step(0.5, g); if (g > 1.5) { a = uPa.w; c = 1.0; }
P = mix(P, iTo.xyz, c); col = mix(col, vec3(1.0, 0.60, 0.20), c); { float k = 0.85 * exp2(0.95 * P.z); r *= mix(k, 1.75 + 0.5 * P.z, c) * (g > 1.5 ? 1.7 : 1.0); light *= mix(k * (0.85 - 0.45 * uPa.y), 2.6 + 0.6 * P.z, c) * a; }
float s = smoothstep(0.0, 0.7, uPa.z * 1.7 - fract(sd * 3.7)), w = dot(iOwn.xyz, iOwn.xyz) > 0.1 ? 1.0 : 0.0; P = mix(P, iOwn.xyz, s * w); col = mix(col, vec3(1.0, 0.62, 0.26), s * w); r = mix(r, 0.0042, s * w); light = mix(light, 0.34 * w, s); }`,body:'#ifdef FX_CORE\n  if (q > 0.40 || dot(vC, vec3(1.0)) < 0.05) discard;\n#endif'});if(late())yield;
 {const a=specks.material;if(late())yield;const q=new THREE.ShaderMaterial({name:'fx-glow-depth',defines:Object.assign({FX_CORE:1},a.defines),uniforms:a.uniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader,transparent:true,depthWrite:true,colorWrite:false,toneMapped:false});if(late())yield;const w=new THREE.Mesh(specks.geometry,(late()?(yield):0,q));if(late())yield;set.mats.push(q);if(late())yield;w.frustumCulled=false;if(late())yield;w.renderOrder=900;if(late())yield;Object.defineProperty(w,'visible',{configurable:true,get:()=>FX.u.uFin.value<.5,set(){}});if(late())yield;specks.add(w);}if(late())yield;
 A.attr(specks,'iTo',4,to);if(late())yield;A.attr(specks,'iOwn',4,own);if(late())yield;const m=[0,0,0];if(late())yield;const a=[0,0,0];if(late())yield;const b=[0,0,0];if(late())yield;const d=[0,0,0];if(late())yield;const put=(i,p,q,g,sd)=>{const t=i%5?-1:(i/5|0);specks.put(i,p[0],p[1],p[2],.0052+.0034*rnd(),rnd()<.3?'#b9cce0':'#8fa8c4',.22+.30*rnd()*rnd());to.set([q[0],q[1],q[2],g],4*i);own[4*i+3]=sd;if(t>=0&&t<NW)for(let k=0;k<3;k++)own[4*i+k]=town[3*t+k]/32767*.9035;};if(late())yield;
 for(let i=0;i<NP;i++){if(late())yield;
 const g=i<NG;if(g){const z=1-2*(i+.5)/NG,w=i*2.399963,r=Math.sqrt(1-z*z),R=i? .30+.62*Math.pow(rnd(),.7):0;m[0]=r*Math.cos(w)*R;m[1]=r*Math.sin(w)*R;m[2]=z*R;if(!i)for(let k=0;k<3;k++){if(late8())yield;m[k]=HOME[k];}ball(d,1);const l=Math.hypot(d[0],d[1],.3*d[2])||1,h=(i? .020+.012*rnd():.026)/l;const p=[m[0]+d[0]*h,m[1]+d[1]*h,m[2]+.3*d[2]*h],q=[m[0]-d[0]*h,m[1]-d[1]*h,m[2]-.3*d[2]*h];ends.push([p,q]);
 for(let e=0;e<2;e++){if(late8())yield;ball(a,.30);const f=e?q:p;b[0]=f[0]+a[0];b[1]=f[1]+a[1];b[2]=f[2]+a[2];const l2=Math.hypot(...b);if(l2>1.04)for(let k=0;k<3;k++){if(late8())yield;b[k]*=1.04/l2;}put(2*i+e,b,f,i?1:2,rnd());}}
 else for(let e=0;e<2;e++){if(late8())yield;put(2*i+e,ball(a,1.05),a,0,rnd());}
 }if(late())yield;
 specks.sent();if(late())yield;return{specks,ends};})());if(late())yield;const specks=seen.specks;if(late())yield;const out=A.threads(seen.ends.map(([a,b])=>({pts:[a,b],w:[.0014,.0014],col:C.thread,light:1,seed:rnd()})),{minPx:1.1,hot:.4});if(late())yield;
 out.name='pairs';if(late())yield;const _r=[0,0,0];if(late())yield;const _m=[0,0,0];if(late())yield;const _l=[0,0,0];if(late())yield;const _o=[0,.05,.3];if(late())yield;
 const MOODS=Array.from({length:33},(_,i)=>{const q=i/32,h=(a,b)=>'#'+[1,3,5].map(k=>Math.round(mix(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),q)).toString(16).padStart(2,'0')).join('');return{top:h('#0b0708','#04060a'),low:h('#070405','#030407'),pool:h('#2a1614','#080d16'),size:.9,up:mix(.06,.2,q)};});if(late())yield;
 return Object.assign(set,{
 params:{airway_in:0,airway_ozone:0,airway_tight:0,airway_pairs:0,airway_out:0},
 mood:MOODS[0],
 update(S,t){
 const inn=S.airway_in,pa=S.airway_pairs,back=Math.min(1,pa/.46),size=Math.exp(-4.0*back*back*(3-2*back)),here=1-st(.86,1,back),near=1-st(0,.25,back),dim=1-.55*st(0,.7,back),br=Math.sin(t*.9),tight=Math.max(0,Math.min(1,S.airway_tight+.012*br+.012)),k=(KEYS-1)*tight,open_=wide(k),n=st(.05,.6,inn)*near;uFar.value.set(HOME[0]*(1-size),HOME[1]*(1-size),HOME[2]*(1-size),size);
 uSq.value.set(k,M.rm[0],tight,tight);{const i=Math.min(KEYS-2,Math.floor(k));uSq.value.y=M.rm[i]+(M.rm[i+1]-M.rm[i])*(k-i);}uIn.value.set(st(.12,1,inn),here,0,0);uLamp.value.set((1.15-.20*tight)*dim,(1.25-.45*tight)*dim,0,0);f.gain(dim,dim,dim,1);
 const some=inn>.13&&here>.002;lining.visible=foam.visible=vessel.visible=some;cilia.visible=film.visible=some&&size>.3;{const b=st(.10,.34,S.airway_tight)*(1-st(0,.05,pa))*inn;before.visible=b>.001;before.material.uniforms.uGrow.value=1;before.material.uniforms.uLine.value.y=b;}
 const go=st(.0,.75,inn);at(.05*go,.02*go,.16*go,W);lead.put(mix(J.ozone.at[0],W.x,go),mix(J.ozone.at[1],W.y,go),mix(J.ozone.at[2],W.z,go),mix(J.ozone.r,.017,Math.pow(go,.6)),1-st(.86,1,inn));lead.tumble(t);
 const oz=S.airway_ozone*near,slow=1-.55*tight;O3.visible=oz>.001;
 for(let i=0;i<NO;i++){
 const w=way[i],p=(t/6.5+w.off)%1,come=st(0,.62,p),hit=st(.60,.70,p)*(1-st(.78,1,p)),v=w.s*slow;wall(w.u,v,k,_w);uHit.value[i].set(w.u,v,hit*oz*.8,0);if(!O3.visible){motes.put(NM+i,0,0,0,.001,'#cfe4ff',0);continue;}
 const q=mix(.25,.93,come*come),a=w.a+2.2*t*(1-come),s=mix(-.10,v,come)+.010*br,r=.0125*oz*st(0,.08,p)*(1-st(.66,.74,p)),full=Math.hypot(_w[0],_w[1])*q,kf=Math.min(full,open_*(.70+.22*st(0,.12,s))+.3*(1-tight)*st(-.05,.12,s))/full*q;at(_w[0]*kf,_w[1]*kf+.010*Math.sin(3*t+i),s,W);
 const ca=Math.cos(a),sa=Math.sin(a),h=1.02*r;O3.put(3*i,W.x,W.y,W.z,r,'#d9432f',.10);O3.put(3*i+1,W.x+h*(ca*.78-sa*.5),W.y+h*(sa*.78+ca*.5),W.z,r*.96,'#d9432f',.10);O3.put(3*i+2,W.x+h*(-ca*.78-sa*.5),W.y+h*(-sa*.78+ca*.5),W.z,r*.96,'#d9432f',.10);motes.put(NM+i,W.x,W.y,W.z,4.2*r,'#cfe4ff',.17*oz*dim);
 }
 if(O3.visible)O3.sent();motes.visible=n>.01;
 if(motes.visible){for(let i=0;i<NM;i++){const m=mote[i],run=(m[2]+t*.030)%1,s=mix(-.12,.95,run)+mix(.085,.030,tight)*br*(.6+.4*m[3]),a=m[0]+.25*Math.sin(t*.3+7*m[3]),r=m[1]*open_*.86;at(r*Math.cos(a),r*Math.sin(a),s,W);motes.put(i,W.x,W.y,W.z,.0026+.0030*m[3],'#ffe9d2',n*dim*st(0,.08,run)*(1-st(.85,1,run))*(.30+.35*m[3]));}motes.sent();}
 at(0,0,1.08,W);lamps.visible=n>.001;lamps.put(0,W.x,W.y,W.z,.46,'#ff9a5e',.40*n*dim*(1-.5*tight));lamps.put(1,W.x,W.y,W.z,.20,'#ffc890',.16*n*dim*(1-.5*tight));lamps.sent();
 set.mood=MOODS[Math.round(32*back)];const u=specks.material.uniforms.uPa.value,join=st(.66,.97,pa);u.set(st(.16,.62,pa),join,S.airway_out,st(.86,1,back));specks.visible=pa>.001;out.visible=join>.001&&S.airway_out<.6;out.material.uniforms.uGrow.value=st(.5,1,join);out.material.uniforms.uLine.value.y=st(.4,1,join)*(1-st(0,.5,S.airway_out));specks.rotation.y=out.rotation.y=.10*Math.sin(.11*t)*st(0,.3,pa)*(1-st(0,.8,S.airway_out));
 },
 anchors:{ring:()=>{at(0,uSq.value.y+.05,.3,W);_r[0]=W.x;_r[1]=W.y;_r[2]=W.z;return _r;},ozone:()=>_o,muscle:()=>{at(uSq.value.y+.03,.10,.33,W);_m[0]=W.x;_m[1]=W.y;_m[2]=W.z;return _m;},home:()=>HOME,before:()=>_b,wall:()=>{at(-uSq.value.y*.9,uSq.value.y*.55,0,W);_l[0]=W.x;_l[1]=W.y;_l[2]=W.z;return _l;}},labels:[{text:()=>[T('lbl.airway.muscle'),''],at:'muscle',alpha:S=>st(.05,.3,S.airway_tight)*(1-st(0,.06,S.airway_pairs))*st(.8,1,S.airway_in)},{text:()=>[T('lbl.airway.before'),''],at:'before',alpha:S=>st(.35,.6,S.airway_tight)*(1-st(0,.06,S.airway_pairs))*st(.8,1,S.airway_in)},{text:()=>[T('lbl.airway.home'),''],at:'home',alpha:S=>st(.45,.56,S.airway_pairs)*(1-st(0,.25,S.airway_out))}],
 cam:{default:[0,8,2.8,0,0,0],join:J.ozone.view,inside:[-15,5,1.20,-.08,.03,.30],ring:[18,14,2.42,.12,-.02,.12],out:J.sun.view},
 controls:[{key:'view',label:T('ctl.airway.view'),options:[['default',T('ctl.airway.v.all')],['inside',T('ctl.airway.v.inside')],['ring',T('ctl.airway.v.ring')]]},
 {key:'state',label:T('ctl.airway.state'),options:[['open',T('ctl.airway.s.open')],['half',T('ctl.airway.s.half')],['tight',T('ctl.airway.s.tight')]]},
 {key:'ozone',label:T('ctl.airway.ozone'),options:[['in',T('ctl.airway.o.in')],['none',T('ctl.airway.o.none')]]}],
 explore(c){return{airway_in:1,airway_ozone:c.ozone==='none'?0:1,airway_tight:c.state==='tight'?1:c.state==='half'? .5:0,airway_pairs:0,airway_out:0};},
 });
});
SETS.airway.prep=ms=>MODELS.prep('heroes airway',ms);
SETS.airway.fit={join:[0,0,0,0,0,0],inside:[0,0,0,-.16,0,0],ring:[0,0,0,-.30,0,0],out:[0,0,0,-.40,0,0]};
SETS.europe=inSlices(function*(K){
 const set=K.newSet('europe');if(late())yield;const f=FX.of(set);if(late())yield;const A=STAND(K,set);if(late())yield;const J=EXPO.join;if(late())yield;const C=EXPO.colours;if(late())yield;const LANDS=EXPO.countries;if(late())yield;const M=MODELS.meta('europe');if(late())yield;const R=.9;if(late())yield;const rad=Math.PI/180;if(late())yield;const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(late())yield;const mix=(a,b,x)=>a+(b-a)*x;if(late())yield;const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);if(late())yield;const g3=c=>'vec3('+FX.lin(c).map(v=>v.toFixed(4)).join(', ')+')';if(late())yield;
 f.gain(1,1,1,1);if(late())yield;
 const la0=M.c0[0]*rad;if(late())yield;const lo0=M.c0[1]*rad;if(late())yield;const dir=(la,lo,o=V3())=>{la*=rad;lo=lo*rad-lo0;const c=Math.cos(la),z=Math.sin(la),x=c*Math.cos(lo);return o.set(c*Math.sin(lo),z*Math.cos(la0)-x*Math.sin(la0),z*Math.sin(la0)+x*Math.cos(la0));};if(late())yield;
 const flat=(x,y)=>{const r2=x*x+y*y,k=Math.sqrt(1-r2/4);return V3(x*k,y*k,1-r2/2);};if(late())yield;
 const globe=new THREE.Group();if(late())yield;A.root.add(globe);if(late())yield;const qN=new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),-58*rad);if(late())yield;const qE=new THREE.Quaternion();if(late())yield;const ma=new THREE.Matrix4();if(late())yield;const mb=new THREE.Matrix4();if(late())yield;const S0=V3();if(late())yield;const S1=V3();if(late())yield;const Ta=V3();if(late())yield;const B=V3();if(late())yield;const W=V3();if(late())yield;
 const[,el,dist,tx,ty,tz]=J.sun.view;if(late())yield;const seat=V3(tx,ty+dist*Math.sin(el*rad),tz+dist*Math.cos(el*rad));if(late())yield;const way=V3(...J.sun.at).sub(seat);if(late())yield;const far=way.length();if(late())yield;way.normalize();if(late())yield;const limb=seat.clone().addScaledVector(way,-seat.dot(way)).normalize();if(late())yield;const side=V3().crossVectors(way,limb);if(late())yield;mb.makeBasis(way,limb,side);if(late())yield;
 const subLon=s=>M.c0[1]+mix(120,76,s);if(late())yield;
 function pose(s,edge){
 const lon=subLon(s);dir(M.sub[0],lon,S0);
 if(edge>0){const la=42*rad,H=Math.acos(-Math.tan(la)*Math.tan(M.sub[0]*rad))/rad;dir(42,lon-H,Ta);Ta.addScaledVector(S0,-Ta.dot(S0)).normalize();B.crossVectors(S0,Ta);ma.makeBasis(S0,Ta,B).transpose();ma.premultiply(mb);qE.setFromRotationMatrix(ma);}
 globe.quaternion.copy(qN);if(edge>0)globe.quaternion.slerp(qE,edge);S1.copy(S0).applyQuaternion(globe.quaternion);
 }
 const map=(n,form)=>{const t=MODELS.tex('europe',n);if(form)t.format=form;return{value:t};};if(late())yield;
 const round=n=>{const t=new THREE.CubeTexture([0,1,2,3,4,5].map(i=>MODELS.tex('europe',n+i).image));t.format=THREE.RGFormat;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.name='europe/'+n;return{value:t};};if(late())yield;
 const uns={uSunD:{value:S1},uSunL:{value:S0},uQ:{value:new THREE.Matrix3()},uIt:{value:new THREE.Vector4()},uBall:{value:new THREE.Vector4(0,0,0,1)},tRel:map('rel',THREE.RedFormat),tCld:map('cld',THREE.RedFormat),tLum:map('lum',THREE.RGFormat),tCol:map('col'),tDat:map('dat',THREE.RGFormat),tGco:round('gco'),tGda:round('gda'),tIta:map('ita',THREE.RedFormat)};if(late())yield;
 const AIR=`
uniform vec3 uSunD, uSunL; uniform mat3 uQ; uniform vec4 uIt, uBall; uniform sampler2D tRel, tCld, tLum, tCol, tDat, tIta; uniform samplerCube tGco, tGda; const mat3 eCube = mat3(${M.cube.map(v=>v.toFixed(6)).join(', ')});
vec3 eThrough(float e) { return exp(-vec3(0.045, 0.105, 0.235) / (max(e, 0.0) + 0.055)); }
vec3 eLit(float e) { float d = smoothstep(-0.20, 0.22, e); return d * d * mix(vec3(0.95, 0.42, 0.20), vec3(0.62, 0.80, 1.10), smoothstep(-0.06, 0.20, e)); }
vec2 ePlane(vec3 g) { return g.xy * sqrt(2.0 / max(1.0 + g.z, 0.02)); }
vec2 eUv(vec2 p) { return vec2(p.x * ${(.5/M.half).toFixed(6)} + 0.5, 0.5 - (p.y - ${M.off.toFixed(6)}) * ${(.5/M.half/M.asp).toFixed(6)}); }
float eCloud(vec3 g, float bias) { vec2 p = ePlane(normalize(g)), u = eUv(p), q = min(u, 1.0 - u); float w = smoothstep(0.0, 0.12, min(q.x, q.y)); return mix(textureCube(tGda, g * eCube, max(bias - 1.5, 0.0)).r, texture2D(tCld, u, bias).r, w); }`;if(late())yield;
 const ground=`{
vec3 g = normalize(vG), n = normalize(vP - uBall.xyz), L = uSunD; float mu = max(dot(n, V), 0.0), e = dot(n, L); vec3 Vl = V * uQ, Vt = Vl - g * mu, Lt = uSunL - g * e; float up = sqrt(max(1.0 - e * e, 0.0)); Lt /= max(up, 1e-3);
vec2 p = ePlane(g), u = eUv(p), qe = min(u, 1.0 - u); vec3 gu = g * eCube; float w = smoothstep(0.0, 0.12, min(qe.x, qe.y));
vec3 col = texture2D(tCol, u).rgb; vec2 dat = texture2D(tDat, u).rg, gda = textureCube(tGda, gu).rg, gco = textureCube(tGco, gu).rg, lm2 = texture2D(tLum, u).rg; float lm = lm2.r, rel = (texture2D(tRel, u).r - 0.5) * 2.0;
col = mix(gco.r * gco.r * 0.72 * (vec3(${M.ground[0].join(', ')}) + vec3(${M.ground[1].join(', ')}) * gco.g), col * col * lm * lm * 3.03, w); float sh = (dat.r - 0.5) * 24.0, fw = max(fwidth(u.x) * 1024.0, 0.35), land = mix(smoothstep(0.05, 0.12, gco.r), smoothstep(-0.5 * fw, 0.5 * fw, sh), w); rel *= w;

float hc = 0.0032; vec3 gc = g + Vt * (hc / max(mu, 0.25)); float c0 = eCloud(gc, 0.0), c1 = eCloud(gc + Lt * 0.0045, 1.6), cb = eCloud(gc, 1.6), b0 = eCloud(gc - Lt * 0.004, 3.4), b1 = eCloud(gc + Lt * 0.012, 3.4), cs = eCloud(g + Lt * min(hc / max(e, 0.05), 0.022), 1.0);
float cover = smoothstep(0.03, 0.62, c0), shadow = 1.0 - 0.85 * smoothstep(0.10, 0.60, cs);

vec3 thr = eThrough(e); float hor = dat.g * dat.g * 0.30 * w, day = smoothstep(-0.012, 0.03, e), lit = smoothstep(-0.02, 0.05, e - hor), nl = max(e + rel * 0.42 * up, 0.0) * day * lit; vec3 sun = mix(3.4, 1.7, smoothstep(0.10, 0.75, e)) * thr, sky = vec3(0.13, 0.185, 0.27) * smoothstep(-0.14, 0.30, e);
vec3 c = col * (sun * nl * shadow + sky * (1.0 + 0.5 * rel));

if (land < 0.999) { float F = 0.02 + 0.98 * pow(1.0 - mu, 5.0), nh = max(dot(n, normalize(L + V)), 1e-3), s2 = 0.060, D = exp((nh * nh - 1.0) / (nh * nh * s2)) / (3.1416 * s2 * nh * nh * nh * nh); vec3 s = vec3(0.0034, 0.0062, 0.0088) * (sun * max(e, 0.0) * shadow + 2.0 * sky) + sky * F * 0.6 + sun * shadow * day * min(D * 0.016 / max(4.0 * mu, 0.35), 1.2) * vec3(1.0, 0.86, 0.66); c = mix(s, c, land); }
float dI = (texture2D(tIta, vec2(p.x - ${M.ita[0]}, ${M.ita[3]} - p.y) * ${(1/(M.ita[1]-M.ita[0])).toFixed(5)}).r - 0.5) * ${(64*(M.ita[1]-M.ita[0])/512/(2*M.half/1024)).toFixed(3)}, dE = min(dI + 1.6, max((texture2D(tDat, u, 1.3).r - 0.5) * 24.0, dI - 3.0));
c = mix(c, c * mix(0.72, 1.16, smoothstep(-1.0, 1.0, dE)), uIt.x * land);

float town = mix(gda.g, lm2.g, w); town = pow(town, 2.5) * smoothstep(0.02, -0.10, e); c += mix(vec3(1.0, 0.50, 0.17), vec3(1.0, 0.80, 0.52), town) * town * 2.6 * (1.0 - 0.85 * cover);

float moon = smoothstep(0.06, -0.16, e) * (0.25 + 0.75 * max(dot(n, vec3(0.28, 0.50, 0.82)), 0.0)); c += (mix(col, vec3(dot(col, vec3(0.3, 0.5, 0.2))), 0.65) * land * (0.55 + 0.5 * rel) + vec3(0.012, 0.018, 0.024)) * vec3(0.120, 0.165, 0.250) * moon;

float ce = e + 0.035, cn = clamp(ce * 1.15 + ((b0 - b1) * 0.95 + (cb - c1) * 0.55) * up * smoothstep(-0.02, 0.16, ce) * (0.4 + 0.6 * c0) + 0.10 * (c0 - cb) * smoothstep(0.02, 0.2, ce), 0.0, 1.0); vec3 cc = vec3(0.86) * (mix(2.9, 1.25, smoothstep(0.10, 0.75, e)) * eThrough(ce + 0.03) * cn * smoothstep(-0.01, 0.04, ce) + sky * 1.5 + vec3(0.0046, 0.0060, 0.0090) + vec3(0.026, 0.035, 0.052) * moon * clamp(0.36 + 0.40 * c0 + 1.5 * smoothstep(0.55, 1.05, c0) + 2.4 * (c0 - cb) + 1.4 * (cb - 0.5 * (b0 + b1)), 0.15, 2.4)); c = mix(c, cc, cover * 0.94); c *= 1.0 - (0.42 * uIt.x + 0.34 * uIt.w) * (1.0 - smoothstep(-2.0, 1.0, dE));
c *= 1.0 - 0.50 * uIt.z;

float path = 1.0 / (mu + 0.07); vec3 b = vec3(0.022, 0.035, 0.055); c = c * exp(-b * path * 0.8) + (1.0 - exp(-b * path)) * eLit(e) * 0.85 * (1.0 - 0.35 * uIt.z);
if (uIt.x > 0.001) { float wd = max(fwidth(dE), 0.02), ln = smoothstep(1.35 * wd, 0.25 * wd, abs(dE)), come = smoothstep(0.0, 0.12, uIt.x * 1.12 - (${M.ita[3]} - p.y) * ${(1/(M.ita[3]-M.ita[2])).toFixed(4)}); c += vec3(1.0, 0.74, 0.40) * ln * 0.8 * come * w; }
float here = vOn * smoothstep(0.05, 0.30, uBall.w);
c *= uGain.w; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * here, here) : vec4(fxFin(mix(vBk, c, here)) + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 160.0 * uFin, 1.0); return; }`;if(late())yield;
 const ballGeo=new THREE.SphereGeometry(R,176,104);if(late())yield;const ball=A.solid(ballGeo,{uniforms:uns,head:'varying vec3 vG;',move:'vG = p;',fhead:AIR,body:ground},globe);if(late())yield;ball.name='the Earth';if(late())yield;ball.frustumCulled=false;if(late())yield;
 const air=(yield*(function*(){const P=[];if(late())yield;const I=[];if(late())yield;const na=384;if(late())yield;const H=[-.0060,-.0036,-.0018,-.0006,.0004,.0012,.0026,.0045,.007,.010,.0135,.0165,.022,.034];if(late())yield;const m=H.length;if(late())yield;for(let i=0;i<=na;i++){if(late())yield;for(let j=0;j<m;j++){if(late8())yield;P.push(i/na*2*Math.PI,H[j],0);}}if(late())yield;for(let i=0;i<na;i++){if(late())yield;for(let j=0;j+1<m;j++){if(late8())yield;const a=i*m+j;I.push(a,a+m,a+1,a+1,a+m,a+m+1);}}if(late())yield;const g=new THREE.BufferGeometry();if(late())yield;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(late())yield;g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((e,i)=>(i%3===2?1:0)),3));if(late())yield;g.setIndex(I);if(late())yield;
 const m1=FX.glass(set,{geo:g,side:THREE.DoubleSide,uniforms:uns,head:'varying vec3 vT; varying float vH;\n#ifdef attribute\nuniform vec4 uBall;\n#endif',last:`{ vec3 E = eye - uBall.xyz; float D = length(E), r = ${R.toFixed(3)} * uBall.w * (1.0 + position.y), cb = r / D, sb = sqrt(max(1.0 - cb * cb, 0.0)); vec3 dz = E / D, dx = normalize(cross(vec3(0.0, 1.0, 0.0), dz)), dy = cross(dz, dx); vT = dz * cb + (dx * cos(position.x) + dy * sin(position.x)) * sb; vP = uBall.xyz + vT * r; vV = eye - vP; vH = position.y; }`,fhead:AIR,
 body:`{ vec3 n = normalize(vT); float e = dot(n, uSunD), h = max(vH, 0.0), H = 0.0030, d = exp(-h / H), cs = max(dot(-V, uSunD), 0.0); vec3 b = vec3(0.16, 0.38, 1.0);
float shade = max(-e, 0.0); shade = shade * shade * 0.5; float lit = smoothstep(shade - 0.004, shade + 0.006, h + 0.004) * smoothstep(-0.30, -0.02, e);
vec3 through = exp(-b * d * (mix(1.1, 0.20, smoothstep(0.04, 0.26, e)) / (max(e, 0.0) + 0.09))), sc = 1.0 - exp(-b * (d * 4.5 + 0.10 * exp(-h / 0.0075))); vec3 c = sc * through * lit * (1.6 + 1.2 * cs * cs + 14.0 * pow(cs, 90.0)) * 1.5;
c += vec3(0.20, 0.30, 0.10) * 0.030 * 0.6 * exp(-pow((h - 0.0148) / 0.0030, 2.0)) * smoothstep(0.02, -0.25, e); c *= smoothstep(-0.0062, 0.0006, vH) * uGain.w * vOn * smoothstep(0.22, 0.60, uBall.w); vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR > 0.5 ? max(o.r, max(o.g, o.b)) : 0.85 * max(o.r, max(o.g, o.b))); return; }`});if(late())yield;
 m1.depthTest=false;if(late())yield;const e=new THREE.Mesh(g,(late()?(yield):0,m1));if(late())yield;e.frustumCulled=false;if(late())yield;e.renderOrder=55;if(late())yield;
 e.name='the air';if(late())yield;A.root.add(e);if(late())yield;return e;})());if(late())yield;
 const NARC=11;if(late())yield;const glare=A.glow(3+2*NARC,{light:1,fall:5,order:63});if(late())yield;const Ez=V3();if(late())yield;const Eu=V3();if(late())yield;const Ev=V3();if(late())yield;const Sp=V3();if(late())yield;const Lp=V3();if(late())yield;
 let sd=11;if(late())yield;const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647;if(late())yield;const sg=()=>2*rnd()-1;if(late())yield;const at=LANDS.map(c=>dir(c.lat,c.lon));if(late())yield;const IT=LANDS.findIndex(c=>c.name==='Italy');if(late())yield;const list=(n,xy,k)=>{const o=[];let i=0;for(const m of n){const l=[];for(let j=0;j<m;j++,i++){const v=flat(xy[2*i]/32767,xy[2*i+1]/32767).multiplyScalar(R*k);l.push([v.x,v.y,v.z]);}o.push(l);}return o;};if(late())yield;const arr=k=>MODELS.arr('europe',k);if(late())yield;
 const EAST=d=>V3().crossVectors(dir(90,0),d).normalize();if(late())yield;const NORTH=d=>V3().crossVectors(d,EAST(d)).normalize();if(late())yield;const up3=(d,h,e=0,n=0)=>{const v=d.clone().multiplyScalar(R+h).addScaledVector(EAST(d),e).addScaledVector(NORTH(d),n);return[v.x,v.y,v.z];};if(late())yield;
 const own=(e,n)=>{e.name=n;globe.add(e);return e;};if(late())yield;
 const NP=16;if(late())yield;const NQ=11;if(late())yield;const puffOf=LANDS.map((c,i)=>{const e=EAST(at[i]),n=NORTH(at[i]),w=.30*Math.sin(c.lat*.21)+.38*sg(),a=6.28*rnd(),E=e.clone().multiplyScalar(Math.cos(w)).addScaledVector(n,Math.sin(w)),N=n.clone().multiplyScalar(Math.cos(w)).addScaledVector(e,-Math.sin(w));return{q:at[i],e:E,n:N,ph:rnd(),lean:.8+1.1*rnd(),tall:.35+.75*rnd()*rnd()+.15*rnd(),wide:.65+.7*rnd(),old:.55+.45*rnd(),bow:1.15+.6*rnd(),side:[.012*Math.cos(a),.012*Math.sin(a)],small:.35+.35*rnd()};});if(late())yield;
 const puffs=own(A.glow(LANDS.length*NP,{light:1,fall:2.2,order:61}),'what is let out');if(late())yield;
 const curl=own(A.threads(LANDS.flatMap((c,i)=>Array.from({length:5+(6*puffOf[i].wide-3|0)},()=>{const o=puffOf[i],w=6.28*rnd(),fan=.016*o.wide*sg(),to=o.old*(.35+.65*rnd()),by=.7+.6*rnd();return{pts:Array.from({length:14},(_,j)=>{const s=j/13*to,e=.070*o.lean*by*Math.pow(s,o.bow)+.003*s*Math.sin(w+6*s),n=fan*s+.005*s*Math.sin(1.7*w+5*s),v=o.q.clone().multiplyScalar(R+.001+.052*o.tall*(1-Math.pow(1-s,1.8))).addScaledVector(o.e,e).addScaledVector(o.n,n);return[v.x,v.y,v.z];}),w:[.0004,.0030],col:'#ffe6c6',light:.34+.3*rnd(),seed:rnd(),free:rnd()};})),{minPx:.8,uniforms:uns,head:'#ifdef attribute\nuniform vec4 uIt;\n#endif',
 move:'{ float g = uIt.y * 1.35 - 0.35 * iAux.w, a = smoothstep(0.0, 0.25, g - s2.x * 0.9), t = uT * 0.35 + iAux.z * 6.283, m = 0.5 * (s2.x + s2.y); A.xyz += vec3(sin(t + s2.x * 6.0), cos(t * 0.83 + s2.x * 5.0), 0.0) * 0.003 * s2.x; B.xyz += vec3(sin(t + s2.y * 6.0), cos(t * 0.83 + s2.y * 5.0), 0.0) * 0.003 * s2.y; light *= a * (1.0 - m) * (1.0 - m); }'}),'its strands');if(late())yield;
 function breathe(g,t){
 for(let i=0,k=0;i<puffOf.length;i++){
 const o=puffOf[i],here=st(0,.5,g*1.4-.4*o.ph),q=o.q;
 for(let j=0;j<NP;j++,k++){
 const two=j>=NQ,sz=two?o.small:1,n0=two?NP-NQ:NQ,a=(((two?j-NQ:j)+.5)/n0+t*(two? .031:.022)+o.ph*(two?2.7:1))%1,s=a*o.old,up=.002+.052*o.tall*sz*(1-Math.pow(1-s,1.8)),e=.070*o.lean*sz*Math.pow(s,o.bow)+.0025*s*Math.sin(t*.5+9*s+6*o.ph)+(two?o.side[0]:0),n=.005*s*Math.sin(t*.37+6*s+17*o.ph+2.4*j)+(two?o.side[1]:0);
 puffs.put(k,q.x*(R+up)+o.e.x*e+o.n.x*n,q.y*(R+up)+o.e.y*e+o.n.y*n,q.z*(R+up)+o.e.z*e+o.n.z*n,(.0050+.0260*s*o.wide)*(two? .75:1),'#ffdcb6',here*.022*st(0,.30,a)*(1-a)*(.7+.3*Math.sin(5.1*j+30*o.ph))*(two? .8:1));
 }
 }
 puffs.sent();
 }
 const RIV=list(arr('rn'),arr('rxy'),1.0012).map(p=>{const c=new THREE.CatmullRomCurve3(p.map(v=>V3(...v)),false,'centripetal');return c.getPoints(3*(p.length-1)).map(v=>[v.x,v.y,v.z]);});if(late())yield;const rivers=own(A.threads(RIV.map(pts=>({pts,w:[.00016,.0011+.0000075*pts.length],col:'#9fd0f2',light:.36,seed:rnd()})),{minPx:.45,pulse:[.09,1,26,2.6],uniforms:uns,head:'#ifdef attribute\nuniform sampler2D tCld;\nvec2 eUv(vec2 p) { return vec2(p.x * '+(.5/M.half).toFixed(6)+' + 0.5, 0.5 - (p.y - '+M.off.toFixed(6)+') * '+(.5/M.half/M.asp).toFixed(6)+'); }\n#endif',move:'{ vec3 g = normalize(A.xyz); light *= 1.0 - 0.9 * smoothstep(0.08, 0.45, textureLod(tCld, eUv(g.xy * sqrt(2.0 / (1.0 + g.z))), 1.0).r); }'}),'rivers');if(late())yield;
 const NM=7;if(late())yield;const mouths=own(A.glow(RIV.length*NM,{light:1,fall:2.4,order:60}),'their mouths');if(late())yield;const mouthOf=RIV.map(p=>{const b=V3(...p[p.length-1]),a=V3(...p[p.length-7]),d=b.clone().sub(a).normalize();return{b,d,s:V3().crossVectors(b,d).normalize(),ph:rnd()};});if(late())yield;
 function pour(g,t){for(let i=0,k=0;i<mouthOf.length;i++){const o=mouthOf[i];for(let j=0;j<NM;j++,k++){const s=((j+.5)/NM+t*.05+o.ph)%1,x=.001+.017*s,y=.006*s*Math.sin(9*o.ph+2.4*j);mouths.put(k,o.b.x+o.d.x*x+o.s.x*y,o.b.y+o.d.y*x+o.s.y*y,o.b.z+o.d.z*x+o.s.z*y,.0030+.0085*s,'#8fcaf0',g*.20*Math.min(1,s*6)*(1-s));}}mouths.sent();}
 const more=c=>[c.pa,c.pw].some(p=>p&&p[2]<.05&&p[0]>p[1]);if(late())yield;const scored=LANDS.map((c,i)=>({c,i})).filter(o=>o.c.risk);if(late())yield;const TOP=Math.max(...scored.map(o=>o.c.risk[3]));if(late())yield;const high=c=>.050+.150*c.risk[3]/TOP;if(late())yield;const seeds=scored.map(()=>rnd());if(late())yield;const HI=scored.map(o=>high(o.c));if(late())yield;const gold=scored.map(o=>more(o.c));if(late())yield;
 const stems=own(A.threads(scored.map((o,k)=>({pts:Array.from({length:13},(_,j)=>up3(at[o.i],.0008+HI[k]*j/12)),w:[.0006,.0009],col:gold[k]?C.thread:'#cfdbe4',light:gold[k]? .95:.55,seed:seeds[k],free:HI[k]/.2})),{minPx:.9,hot:.3,pulse:[.12,1,60,.7],head:'#ifdef attribute\nvec3 eSway(float h, float s, float k) { float a = 0.030 * h * h * k * k; return vec3(sin(uT * 0.55 + s * 6.283) * a, sin(uT * 0.41 + s * 17.0) * a * 0.6, 0.0); }\n#endif',move:'{ A.xyz += eSway(s2.x, iAux.z, iAux.w); B.xyz += eSway(s2.y, iAux.z, iAux.w); }'}),'scores');if(late())yield;
 const halo=own(A.glow(scored.length,{light:1,fall:7,order:62}),'their light');if(late())yield;
 const DEW=`{ vec3 S = N - V * dot(N, V), G = normalize(-0.55 * V - 1.35 * S); float up = smoothstep(-0.45, 0.85, G.y - 0.30 * G.x), e = smoothstep(0.62, 1.0, q); vec3 c = mix(uDeep, uSky, up * up) * (1.0 - 0.72 * e) * mix(vec3(1.0), vCol.rgb * 1.15, 0.5); c += uSky * 0.45 * pow(1.0 - z, 5.0); c += vec3(1.0, 0.92, 0.80) * (2.6 * pow(max(dot(N, normalize(uSunD + V)), 0.0), 120.0)); c = c * vSh + vCol.rgb * (vCol.a * (0.45 + 0.9 * z)); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }`;if(late())yield;const dewU=Object.assign({uSky:{value:new THREE.Color(...FX.lin('#dfeaf2'))},uDeep:{value:new THREE.Color(...FX.lin('#17303f'))}},uns);if(late())yield;
 const drops=own(A.beads(scored.length+3,{minPx:.8,uniforms:dewU,head:'uniform vec3 uSky, uDeep, uSunD;',body:DEW}),'drops');if(late())yield;
 const sun3={value:S1};if(late())yield;const H=MOL.hero(K,set,'endrin',{parent:globe});if(late())yield;H.mat.uniforms.uKey=sun3;if(late())yield;
 const back=qN.clone().invert();if(late())yield;const VX=V3(1,0,0).applyQuaternion(back);if(late())yield;const VY=V3(0,.914,-.407).applyQuaternion(back);if(late())yield;const VZ=V3(0,.407,.914).applyQuaternion(back);if(late())yield;const IC=V3(...up3(dir(42.6,12.5),.004));if(late())yield;const by=(x,y,z)=>{const v=IC.clone().addScaledVector(VX,x).addScaledVector(VY,y).addScaledVector(VZ,z);return[v.x,v.y,v.z];};if(late())yield;
 const p0=up3(dir(42.2,13.6),.006);if(late())yield;const pE=by(.108,-.062,.075);if(late())yield;const pA=by(.144,-.020,.080);if(late())yield;const pB=by(.134,.026,.078);if(late())yield;const pC=by(.072,.054,.074);if(late())yield;const RB=.0290;if(late())yield;const bow=(a,b,h,n=12)=>Array.from({length:n+1},(_,i)=>{const s=i/n,k=4*s*(1-s)*h,v=V3(mix(a[0],b[0],s),mix(a[1],b[1],s),mix(a[2],b[2],s)).addScaledVector(VY,-k);return[v.x,v.y,v.z];});if(late())yield;
 const steps=own(A.threads([{pts:[...bow(pE,pA,.003),...bow(pA,pB,.003).slice(1),...bow(pB,by(.104,.041,.070),.0015).slice(1)],w:.0009,col:C.thread,light:1,seed:.2}],{minPx:1.3,hot:.3,pulse:[.22,1,60,1.2]}),'steps');if(late())yield;
 const DEWS=[];if(late())yield;const silk=own(A.threads([[pA,20,.060],[pA,-52,.050],[pA,128,.034],[pB,28,.062],[pB,84,.046],[pE,-70,.044],[pE,200,.030],[by(.086,.078,.062),62,.040],[by(.086,.078,.062),110,.034]].map(([p,a,l],i)=>{const q=[p[0]+(VX.x*Math.cos(a*rad)+VY.x*Math.sin(a*rad))*l,p[1]+(VX.y*Math.cos(a*rad)+VY.y*Math.sin(a*rad))*l,p[2]+(VX.z*Math.cos(a*rad)+VY.z*Math.sin(a*rad))*l],c=bow(p,q,.0022);for(let k=3;k<12;k+=2+(k*i)%2)DEWS.push([...c[k],.0010+.0009*rnd(),k/12]);return{pts:c,w:[.0005,.0002],col:'#dbe6ee',light:.55,seed:rnd()};}),{minPx:.8}),'silk');if(late())yield;const dew=own(A.beads(DEWS.length,{minPx:.6,uniforms:dewU,head:'uniform vec3 uSky, uDeep, uSunD;',body:DEW}),'its dew');if(late())yield;
 const ill=own(A.solid(MODELS.geo('europe','bowel'),{uniforms:{uKey:sun3},coat:.55,wrap:.45,thin:.35,head:'varying vec3 vR; varying vec4 vKd;',move:'vR = p; vKd = vec4(aKind) / 255.0;',
 fhead:`float bN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1.0, 0.0), vec2(12.99, 78.23)), dot(i + vec2(0.0, 1.0), vec2(12.99, 78.23)), dot(i + 1.0, vec2(12.99, 78.23)))) * 437.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }`,
 body:`{ float k = vKd.x * 3.0, a = atan(vR.y, vR.x) * 0.159155; vec2 q = vec2(a * 6.0, vR.z);
if (k < 0.5) { float n = bN(q * 5.0), v = abs(bN(q * vec2(4.0, 3.0) + 0.6 * bN(q * 9.0)) - 0.5), v2 = abs(bN(q * vec2(11.0, 8.0) + 3.0) - 0.5); vec3 c = mix(${g3('#c86a5e')}, ${g3('#e8a08e')}, n); c = mix(c, ${g3('#8e2a2c')}, 0.55 * smoothstep(0.035, 0.0, v) + 0.30 * smoothstep(0.035, 0.0, v2)); float b = smoothstep(0.25, 0.8, vKd.z); m.col = mix(c, ${g3('#f0c9b8')} * (0.86 + 0.20 * bN(vec2(a * 260.0, vR.z * 5.0))), 0.85 * b); m.rough = 0.34; }
else if (k < 1.5) { float d = vKd.y, x = a * 128.0, p = abs(fract(x) - 0.5); vec3 c = mix(${g3('#d8776c')}, ${g3('#f1b3a4')}, smoothstep(0.10, 0.34, p)); c = mix(c, ${g3('#8d2f3c')}, 0.7 * smoothstep(0.13, 0.05, p) * smoothstep(0.31, 0.26, d)); vec3 sub = ${g3('#f3d3c2')} * (0.86 + 0.2 * bN(vec2(a * 90.0, d * 9.0))), mu = mix(${g3('#a93a34')}, ${g3('#d2695c')}, bN(vec2(a * 70.0, d * 34.0))); c = mix(c, ${g3('#a34a4c')}, smoothstep(0.29, 0.31, d)); c = mix(c, sub, smoothstep(0.33, 0.36, d)); c = mix(c, mu, smoothstep(0.58, 0.61, d)); c = mix(c, ${g3('#f0c9b8')}, smoothstep(0.93, 0.96, d)); m.col = c; m.rough = 0.42; m.open = 0.55 + 0.45 * m.open; }
else if (k < 2.5) { vec2 h = vec2(a * 96.0, vR.z * 17.0); h.y += 0.5 * mod(floor(h.x), 2.0); vec2 f = fract(h) - 0.5; float pit = smoothstep(0.24, 0.12, length(f)), g = vKd.y, fd = clamp(1.4 - fwidth(h.y) * 1.6, 0.0, 1.0); vec3 c = mix(${g3('#dc8072')}, ${g3('#f2b09f')}, bN(q * 7.0)); c = mix(c, ${g3('#a4463f')}, 0.65 * pit * fd * (1.0 - g)); c = mix(c, mix(${g3('#8a1f26')}, ${g3('#cf5348')}, bN(vec2(a * 60.0, vR.z * 14.0))), smoothstep(0.15, 0.7, g)); m.col = c; m.rough = 0.26; m.open = 0.25 + 0.75 * m.open; m.sun = max(m.sun, 0.25); }
else { m.col = mix(${g3('#e9b23e')}, ${g3('#f8dc86')}, bN(vR.xz * 22.0)); m.rough = 0.36; } }`}),'bowel cancer');if(late())yield;ill.material.vertexShader=ill.material.vertexShader.replace('void main()','attribute vec4 aKind;\nvoid main()');if(late())yield;
 {const z=VX.clone().multiplyScalar(-.66).addScaledVector(VY,-.20).addScaledVector(VZ,.72).normalize();if(late())yield;const x=V3().crossVectors(VY,z).normalize();if(late())yield;const y=V3().crossVectors(z,x);if(late())yield;ill.quaternion.setFromRotationMatrix(ma.makeBasis(x,y,z));}if(late())yield;
 const pD=by(.050,.014,.080);if(late())yield;const pS=by(.152,.004,.080);if(late())yield;const _e=[0,0,0];if(late())yield;const _a=[0,0,0];if(late())yield;const _b=[0,0,0];if(late())yield;const _c=[0,0,0];if(late())yield;const _d=[0,0,0];if(late())yield;const out=(p,o,k=1)=>{W.set(p[0],p[1],p[2]).multiplyScalar(k).applyQuaternion(globe.quaternion);o[0]=W.x;o[1]=W.y;o[2]=W.z;return o;};if(late())yield;const pI=up3(at[IT],.01);if(late())yield;const pU=up3(at[LANDS.findIndex(c=>c.name==='United Kingdom')],.2);if(late())yield;const n=scored.length;if(late())yield;
 return Object.assign(set,{
 stop:.01,
 params:{europe_sun:0,europe_smoke:0,europe_italy:0,europe_endrin:0,europe_near:0,europe_all:0,europe_edge:0,europe_go:0},
 mood:{top:'#04060a',low:'#030407',pool:'#080d16',size:.9,up:.2},
 update(S,t){
 pose(S.europe_sun,S.europe_edge);uns.uQ.value.setFromMatrix4(ma.makeRotationFromQuaternion(globe.quaternion));const smoke=S.europe_smoke;uns.uIt.value.set(S.europe_italy,smoke,S.europe_all*(1-S.europe_edge),S.europe_near);
 const go=S.europe_go,left=Math.max(1-go*go*(3-2*go),0),u=uns.uBall.value;W.copy(seat).addScaledVector(way,far);u.set(W.x*(1-left),W.y*(1-left),W.z*(1-left),left);globe.position.set(u.x,u.y,u.z);globe.scale.setScalar(Math.max(left,1e-4));globe.visible=air.visible=left>.002;
 const e=st(.72,1,S.europe_edge);glare.visible=e>.001;
 if(glare.visible){
 const up=Math.max(st(.40,1,S.europe_sun),go),r=R*left;Ez.copy(seat).sub(globe.position);const D=Ez.length();Ez.divideScalar(D);Eu.copy(W).sub(globe.position);Eu.addScaledVector(Ez,-Eu.dot(Ez)).normalize();Ev.crossVectors(Ez,Eu);const cb=r/D,sb=Math.sqrt(Math.max(1-cb*cb,0));Lp.copy(globe.position).addScaledVector(Ez,cb*r).addScaledVector(Eu,sb*r);Sp.copy(Lp).lerp(W,up);const near=.30*st(.25,.70,go),k1=1-near/far;Sp.addScaledVector(way,-near);
 const a=e*mix(.55,1,up);glare.put(0,Sp.x,Sp.y,Sp.z,k1*mix(.040,.05,up),'#fff3dc',a);glare.put(1,Sp.x,Sp.y,Sp.z,k1*mix(.12,.20,up),'#ffc98a',.28*a);glare.put(2,Sp.x,Sp.y,Sp.z,k1*mix(.26,.55,up),'#ff9a50',.06*a);
 for(let k=0;k<NARC;k++){const q=(k-(NARC-1)/2)/((NARC-1)/2),w=q*Math.abs(q)*.62,m=Math.exp(-3.2*q*q),c=Math.cos(w),n=Math.sin(w);Lp.copy(globe.position).addScaledVector(Ez,cb*r).addScaledVector(Eu,c*sb*r).addScaledVector(Ev,n*sb*r);glare.put(3+k,Lp.x,Lp.y,Lp.z,.075*left*(.5+.5*m),'#ff9d58',e*st(.35,.9,left)*m*.20);glare.put(3+NARC+k,Lp.x,Lp.y,Lp.z,.026*left*(.5+.5*m),'#ffd7a6',e*st(.35,.9,left)*m*.30);}
 glare.sent();
 }
 puffs.visible=curl.visible=smoke>.001;if(puffs.visible)breathe(smoke,t);rivers.visible=mouths.visible=smoke>.001;if(mouths.visible)pour(st(.4,1,smoke),t);rivers.material.uniforms.uLine.value.y=st(.15,1,smoke);
 stems.visible=S.europe_all>.001;const g=S.europe_all;stems.material.uniforms.uGrow.value=g;halo.visible=g>.001;drops.visible=g>.001||S.europe_near>.001;
 if(drops.visible){
 for(let k=0;k<n;k++){const q=at[scored[k].i],h=.0008+HI[k]*g,w=.030*g*g*Math.pow(HI[k]/.2,2),s=Math.round(255*seeds[k])/255,x=q.x*(R+h)+Math.sin(t*.55+s*6.283)*w,y=q.y*(R+h)+Math.sin(t*.41+s*17)*w*.6,z=q.z*(R+h);halo.put(k,x,y,z,.013,gold[k]?'#ffb84a':'#bcd4e6',st(.1,.8,g)*(gold[k]? .22:.07));drops.put(k,x,y,z,.0050*st(0,.25,g),gold[k]?'#ffc65c':C.dew,gold[k]? .30:.04);}
 drops.put(n,pA[0],pA[1],pA[2],.0062*st(.25,.42,S.europe_near),C.dew,.05);drops.put(n+1,pB[0],pB[1],pB[2],.0056*st(.52,.70,S.europe_near),C.dew,.05);drops.put(n+2,0,0,0,0);drops.sent();halo.sent();
 }
 const en=S.europe_endrin,k=1-(1-en)*(1-en);H.put(mix(p0[0],pE[0],k),mix(p0[1],pE[1],k),mix(p0[2],pE[2],k)+.0015*Math.sin(.9*t),.021*mix(.35,1,k),st(0,.3,en));H.tumble(t);
 const nr=S.europe_near;steps.visible=nr>.001;steps.material.uniforms.uGrow.value=Math.min(1,nr*1.12);silk.visible=dew.visible=nr>.02;silk.material.uniforms.uGrow.value=st(.2,1,nr);if(dew.visible){for(let i=0;i<DEWS.length;i++){const d=DEWS[i];dew.put(i,d[0],d[1],d[2],d[3]*st(.25+.5*d[4],.5+.5*d[4],nr),C.dew,.05);}dew.sent();}
 ill.visible=nr>.7;ill.position.set(pC[0],pC[1],pC[2]);ill.scale.setScalar(Math.max(1e-4,RB*st(.7,1,nr)));
 },
 anchors:{core:()=>[0,0,0],italy:()=>out(pI,_a),endrin:()=>out(pE,_b,1.045),illness:()=>out(pD,_c),steps:()=>out(pS,_e),top:()=>out(pU,_d,1.02)},labels:[{text:()=>[T('lbl.europe.endrin'),''],at:'endrin',alpha:S=>st(.4,1,S.europe_endrin)*(1-st(0,.3,S.europe_edge))},{text:()=>[T('lbl.europe.bowel'),T('lbl.europe.drop')],at:'illness',alpha:S=>st(.9,1,S.europe_near)*(1-st(0,.3,S.europe_edge))},{text:()=>[T('lbl.europe.steps'),T('lbl.europe.route')],at:'steps',alpha:S=>st(.55,.75,S.europe_near)*(1-st(0,.3,S.europe_edge))}],
 cam:{default:[0,40,2.8,0,.04,0],high:J.sun.view,europe:[0,44,1.55,-.05,.70,.42],italy:[2,24,.575,.046,.662,.625],italy2:[8,25,.520,.050,.664,.632],breath:[-6,26,1.15,-.02,.74,.46],low:[-10,17,1.12,.02,.83,.40],low2:[6,20,1.0,.02,.82,.42],sun:J.sun.view},
 controls:[{key:'view',label:T('ctl.europe.view'),options:[['default',T('ctl.europe.v.all')],['low',T('ctl.europe.v.low')],['italy',T('ctl.europe.v.italy')],['sun',T('ctl.europe.v.sun')]]},
 {key:'show',label:T('ctl.europe.show'),options:[['all',T('ctl.europe.s.all')],['smoke',T('ctl.europe.s.smoke')],['none',T('ctl.europe.s.none')]]},
 {key:'hour',label:T('ctl.europe.hour'),options:[['day',T('ctl.europe.h.day')],['dawn',T('ctl.europe.h.dawn')],['night',T('ctl.europe.h.night')]]}],
 explore(c){const it=c.view==='italy'?1:0,sun=c.view==='sun'?1:0;return{europe_sun:c.hour==='night'?0:c.hour==='dawn'? .62:1,europe_edge:sun,europe_italy:it,europe_endrin:it,europe_near:it,europe_all:!it&&!sun&&c.show==='all'?1:0,europe_smoke:!it&&!sun&&c.show==='smoke'?1:0,europe_go:0};},
 });
});
SETS.europe.prep=ms=>MODELS.prep('heroes europe',ms);
SETS.europe.fit={sun:[0,0,0,-.40,0,0],high:[0,0,0,-.40,0,0],low:[0,0,0,-.06,0,0],low2:[0,0,0,-.08,0,0]};
const TIMELINE={"v":1,"chapters":[{"key":"morning","name":"Morning","a":0,"b":47.5},{"key":"hall","name":"Shelves","a":47.5,"b":82.5},{"key":"entry","name":"One molecule","a":82.5,"b":123.5},{"key":"genome","name":"Your genes","a":123.5,"b":164.5},{"key":"pair","name":"Two strangers","a":164.5,"b":203},{"key":"fall","name":"Threads","a":203,"b":239.5},{"key":"clot","name":"Blood","a":239.5,"b":294.5},{"key":"web","name":"The web","a":294.5,"b":338.5},{"key":"airway","name":"Ozone","a":338.5,"b":380},{"key":"europe","name":"Europe","a":380,"b":441.5},{"key":"dew","name":"Dew","a":441.5,"b":489}],"start":{"table_wick":1,"europe_edge":1,"europe_sun":0.34,"table_smoke":0,"table_caffeine":0,"table_dim":0,"table_limonene":0,"table_bap":0,"hall_in":0,"hall_kinds":0,"hall_shelf":0,"hall_close":0,"hall_bap":0,"entry_slip":0,"entry_dock":0,"entry_go":0,"entry_free":0,"entry_grip":0,"entry_on":0,"genome_all":0,"genome_bap":0,"genome_few":0,"genome_gene":0,"genome_casp":0,"genome_two":0,"pair_from":0,"pair_er":0,"pair_far":0,"pair_des":0,"pair_zea":0,"pair_both":0,"pair_genes":0,"pair_same":0,"pair_tie":0,"hall_pair":0,"hall_links":0,"hall_net":0,"hall_comm":0,"hall_g0":0,"hall_g1":0,"hall_g2":0,"hall_clot":0,"hall_four":0,"clot_net":0,"clot_cells":0,"clot_row":0,"clot_deep":0,"clot_brake":0,"clot_touch":0,"clot_stir":0,"clot_new":0,"clot_out":0,"web_in":0,"web_rim":0,"web_mid":0,"web_p0":0,"web_p1":0,"web_p2":0,"web_p3":0,"web_harm":0,"web_asthma":0,"web_ozone":0,"web_steps":0,"airway_in":0,"airway_ozone":0,"airway_tight":0,"airway_pairs":0,"airway_out":0,"europe_smoke":0,"europe_italy":0,"europe_endrin":0,"europe_near":0,"europe_all":0,"europe_go":0,"table_glare":0,"table_sun":0,"table_dew":0,"table_pluck":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"table","view":"title"},{"t":0.5,"on":"panel","what":"line","line":"morning.title"},{"t":1.4,"on":"panel","what":"line","line":"morning.lede"},{"t":1.95,"on":"sound","what":"cue","name":"flutter","set":"table","at":"candle","opt":{"gain":0.5}},{"t":2,"on":"table_wick","what":"ramp","dur":1.1,"from":1,"to":0},{"t":2.4,"on":"camera","what":"cam","set":"table","view":"title","ease":"spin","nudge":[1.5,0,-0.18]},{"t":2.45,"on":"table_smoke","what":"ramp","dur":11.5,"from":0,"to":1},{"t":3.4,"on":"panel","what":"line","line":"morning.breath"},{"t":5.6,"on":"camera","what":"cam","set":"table","view":"smoke"},{"t":8.4,"on":"camera","what":"cam","set":"table","view":"smoke","ease":"spin","nudge":[5,1,-0.06,0,0.04,0]},{"t":11,"on":"camera","what":"cam","set":"table","view":"breath"},{"t":12.27,"on":"camera","what":"cam","set":"table","view":"breath","ease":"spin","nudge":[-3,0,-0.1,-0.16,0.03,0]},{"t":12.77,"on":"panel","what":"line","line":"morning.food"},{"t":14.97,"on":"camera","what":"cam","set":"table","view":"food","nudge":[-5,0,-0.12,-0.07,0,0]},{"t":19.07,"on":"camera","what":"cam","set":"table","view":"food","ease":"spin","nudge":[6,2,-0.1,0.13,-0.02,0.05]},{"t":19.47,"on":"panel","what":"line","line":"morning.hands"},{"t":19.47,"on":"panel","what":"line","line":"morning.credits"},{"t":21.47,"on":"table_caffeine","what":"ramp","dur":3.4,"from":0,"to":1},{"t":21.57,"on":"sound","what":"cue","name":"rise","set":"table","at":"cup","opt":{"dur":1.4,"gain":0.6}},{"t":22.07,"on":"camera","what":"cam","set":"table","view":"rise"},{"t":22.47,"on":"table_dim","what":"ramp","dur":7,"from":0,"to":0.45},{"t":23.07,"on":"labels","what":"label","set":"table","at":"caffeineU","html":"Caffeine","dur":5.4},{"t":23.57,"on":"table_limonene","what":"ramp","dur":3.4,"from":0,"to":1},{"t":23.67,"on":"sound","what":"cue","name":"rise","set":"table","at":"lemon","opt":{"dur":1.4,"gain":0.6}},{"t":25.07,"on":"labels","what":"label","set":"table","at":"limoneneU","html":"Limonene","dur":5.4},{"t":26.17,"on":"table_bap","what":"ramp","dur":4,"from":0,"to":1},{"t":26.27,"on":"sound","what":"cue","name":"rise","set":"table","at":"toast","opt":{"dur":1.6,"gain":0.6}},{"t":29.07,"on":"labels","what":"label","set":"table","at":"bapU","html":"<b>Benzo(a)pyrene</b>","dur":5,"cls":"amb"},{"t":29.98,"on":"camera","what":"cam","set":"table","view":"rise","ease":"spin","nudge":[-5,0,-0.12]},{"t":32.18,"on":"panel","what":"line","line":"morning.word"},{"t":34.58,"on":"camera","what":"cam","set":"table","view":"three","nudge":[0,0,0,-0.1,0,0]},{"t":39.54,"on":"camera","what":"cam","set":"table","view":"three","ease":"spin","nudge":[5,1,-0.1,-0.1,0,0]},{"t":39.94,"on":"table_dim","what":"ramp","dur":1.8,"from":0.45,"to":0},{"t":40.74,"on":"panel","what":"line","line":"morning.web"},{"t":42.04,"on":"camera","what":"cam","set":"table","view":"web0"},{"t":43.6,"on":"camera","what":"cam","set":"table","view":"web0","ease":"spin","nudge":[3,0,-0.05]},{"t":44.3,"on":"table_dim","what":"ramp","dur":2.4,"from":0,"to":1},{"t":46.25,"on":"camera","what":"cam","set":"table","view":"three"},{"t":47.5,"on":"hall","what":"show","dur":1.4},{"t":47.5,"on":"camera","what":"cam","set":"hall","view":"three"},{"t":47.9,"on":"panel","what":"line","line":"hall.title"},{"t":47.9,"on":"hall_in","what":"ramp","dur":7,"from":0,"to":1},{"t":48.1,"on":"sound","what":"cue","name":"grow","set":"hall","at":"core","opt":{"dur":5}},{"t":48.5,"on":"panel","what":"line","line":"hall.all"},{"t":48.7,"on":"table","what":"hide","dur":0.7},{"t":51.5,"on":"camera","what":"cam","set":"hall","view":"cloud"},{"t":55.1,"on":"camera","what":"cam","set":"hall","view":"deep"},{"t":58,"on":"hall_kinds","what":"ramp","dur":4.6,"from":0,"to":1},{"t":58.3,"on":"panel","what":"line","line":"hall.kinds"},{"t":58.3,"on":"panel","what":"line","line":"hall.credits"},{"t":58.6,"on":"labels","what":"label","set":"hall","at":"kind0","html":"{lbl.k0}","dur":6.3},{"t":58.7,"on":"camera","what":"cam","set":"hall","view":"kinds"},{"t":59.4,"on":"labels","what":"label","set":"hall","at":"kind1","html":"{lbl.k1}","dur":5.5},{"t":60.4,"on":"labels","what":"label","set":"hall","at":"kind2","html":"{lbl.k2}","dur":4.5},{"t":61.1,"on":"labels","what":"label","set":"hall","at":"kind3","html":"{lbl.k3}","dur":3.8},{"t":61.7,"on":"labels","what":"label","set":"hall","at":"kind4","html":"{lbl.k4}","dur":3.2},{"t":62.3,"on":"labels","what":"label","set":"hall","at":"kind5","html":"{lbl.k5}","dur":2.6},{"t":63.15,"on":"panel","what":"line","line":"hall.shelf"},{"t":63.35,"on":"camera","what":"cam","set":"hall","view":"kinds","ease":"spin","nudge":[-5,0,0.05,0,0,0]},{"t":65.35,"on":"hall_shelf","what":"ramp","dur":6.5,"from":0,"to":1},{"t":65.55,"on":"sound","what":"cue","name":"rush","set":"hall","at":"core","opt":{"dur":4}},{"t":66.35,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":69.35,"on":"labels","what":"label","set":"hall","at":"bay5","html":"{lbl.sugars}","dur":6.5},{"t":69.55,"on":"labels","what":"label","set":"hall","at":"bay4","html":"{lbl.fats}","dur":6.5},{"t":69.65,"on":"labels","what":"label","set":"hall","at":"bay3","html":"{lbl.metals}","dur":6.5},{"t":69.85,"on":"labels","what":"label","set":"hall","at":"bay2","html":"{lbl.rings}","dur":6.5},{"t":69.95,"on":"labels","what":"label","set":"hall","at":"bay1","html":"{lbl.hetero}","dur":6.5},{"t":71.25,"on":"hall_close","what":"ramp","dur":1.4,"from":0,"to":1},{"t":71.55,"on":"camera","what":"cam","set":"hall","view":"close"},{"t":72.15,"on":"panel","what":"line","line":"hall.near"},{"t":73.95,"on":"camera","what":"cam","set":"hall","view":"close","spin":7,"ease":"spin"},{"t":74.17,"on":"hall_close","what":"ramp","dur":1.3,"from":1,"to":0},{"t":75.47,"on":"panel","what":"line","line":"hall.ask"},{"t":77.07,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":78.9,"on":"hall_bap","what":"ramp","dur":3.2,"from":0,"to":1},{"t":79.1,"on":"sound","what":"cue","name":"pick","set":"hall","at":"bap"},{"t":81.9,"on":"camera","what":"cam","set":"hall","view":"bap"},{"t":82.5,"on":"entry","what":"show","dur":0.5},{"t":82.5,"on":"camera","what":"cam","set":"entry","view":"bap"},{"t":82.9,"on":"panel","what":"line","line":"entry.title"},{"t":83,"on":"hall","what":"hide","dur":1.1},{"t":83.5,"on":"panel","what":"line","line":"entry.follow"},{"t":83.7,"on":"entry_slip","what":"ramp","dur":13.93,"from":0,"to":1},{"t":85.15,"on":"camera","what":"cam","set":"entry","view":"bap"},{"t":90.53,"on":"sound","what":"cue","name":"bubble","set":"entry","at":"bap","opt":{"gain":0.5}},{"t":90.93,"on":"camera","what":"cam","set":"entry","view":"skin"},{"t":93.03,"on":"camera","what":"cam","set":"entry","view":"skin","spin":-7,"ease":"spin"},{"t":93.85,"on":"panel","what":"line","line":"entry.catch"},{"t":93.85,"on":"panel","what":"line","line":"entry.credits"},{"t":97.23,"on":"camera","what":"cam","set":"entry","view":"receptor"},{"t":99.25,"on":"camera","what":"cam","set":"entry","view":"receptor","spin":8,"ease":"spin"},{"t":101.25,"on":"entry_dock","what":"ramp","dur":6.42,"from":0,"to":1},{"t":101.45,"on":"sound","what":"cue","name":"grow","set":"entry","at":"pocket","opt":{"dur":1.6,"gain":0.3}},{"t":101.75,"on":"camera","what":"cam","set":"entry","view":"pocket"},{"t":104.34,"on":"sound","what":"cue","name":"snap","set":"entry","at":"pocket","opt":{"gain":0.45}},{"t":104.64,"on":"camera","what":"cam","set":"entry","view":"pocket","spin":7,"ease":"spin"},{"t":106.36,"on":"panel","what":"line","line":"entry.go"},{"t":107.36,"on":"camera","what":"cam","set":"entry","view":"gate"},{"t":107.36,"on":"entry_go","what":"ramp","dur":4.04,"from":0,"to":1},{"t":108.36,"on":"sound","what":"cue","name":"rush","set":"entry","at":"pocket","opt":{"dur":3,"gain":0.3}},{"t":109.36,"on":"camera","what":"cam","set":"entry","view":"gate","spin":9,"ease":"spin"},{"t":110.9,"on":"camera","what":"cam","set":"entry","view":"free"},{"t":111.2,"on":"entry_free","what":"ramp","dur":2.9,"from":0,"to":1},{"t":113.1,"on":"camera","what":"cam","set":"entry","view":"dna"},{"t":113.5,"on":"entry_grip","what":"ramp","dur":1.6,"from":0,"to":1},{"t":114.8,"on":"sound","what":"cue","name":"knock","set":"entry","at":"dna","opt":{"gain":0.3}},{"t":116.04,"on":"entry_on","what":"ramp","dur":7.36,"from":0,"to":1},{"t":116.24,"on":"panel","what":"line","line":"entry.on"},{"t":116.24,"on":"camera","what":"cam","set":"entry","view":"dna","spin":-6,"ease":"spin"},{"t":116.44,"on":"sound","what":"cue","name":"spark","set":"entry","at":"dna","opt":{"dur":2,"gain":0.5}},{"t":119.24,"on":"sound","what":"cue","name":"ratchet","set":"entry","at":"pol","opt":{"dur":3,"gain":0.25}},{"t":119.64,"on":"camera","what":"cam","set":"entry","view":"gene"},{"t":123.1,"on":"camera","what":"cam","set":"entry","view":"join"},{"t":123.5,"on":"genome","what":"show","dur":0.5},{"t":123.5,"on":"camera","what":"cam","set":"genome","view":"join"},{"t":123.9,"on":"panel","what":"line","line":"genome.title"},{"t":124,"on":"entry","what":"hide","dur":0.5},{"t":124.6,"on":"genome_all","what":"ramp","dur":6.18,"from":0,"to":1},{"t":124.8,"on":"labels","what":"label","set":"genome","at":"home","html":"{lbl.home}","dur":4.2},{"t":124.9,"on":"camera","what":"cam","set":"genome","view":"join"},{"t":125.1,"on":"panel","what":"line","line":"genome.all"},{"t":125.1,"on":"sound","what":"cue","name":"ratchet","set":"genome","at":"core","opt":{"dur":4,"gain":0.35}},{"t":130.18,"on":"camera","what":"cam","set":"genome","view":"all"},{"t":132.93,"on":"panel","what":"line","line":"genome.bap"},{"t":132.93,"on":"panel","what":"line","line":"genome.credits"},{"t":132.93,"on":"camera","what":"cam","set":"genome","view":"all","spin":4,"ease":"spin"},{"t":133.23,"on":"genome_bap","what":"ramp","dur":5.6,"from":0,"to":1},{"t":133.53,"on":"sound","what":"cue","name":"spark","set":"genome","at":"core","opt":{"dur":4}},{"t":138.29,"on":"panel","what":"line","line":"genome.few"},{"t":140.89,"on":"camera","what":"cam","set":"genome","view":"all","spin":14,"ease":"spin"},{"t":140.89,"on":"genome_bap","what":"ramp","dur":1.4,"from":1,"to":0},{"t":141.79,"on":"genome_few","what":"ramp","dur":2.4,"from":0,"to":1},{"t":145.55,"on":"camera","what":"cam","set":"genome","view":"all","spin":7,"ease":"spin"},{"t":146.57,"on":"genome_few","what":"ramp","dur":1.2,"from":1,"to":0},{"t":146.67,"on":"panel","what":"line","line":"genome.casp"},{"t":148.84,"on":"genome_gene","what":"ramp","dur":1.8,"from":0,"to":1},{"t":149.04,"on":"sound","what":"cue","name":"ping","set":"genome","at":"casp","opt":{"gain":0.4}},{"t":149.64,"on":"camera","what":"cam","set":"genome","view":"casp"},{"t":151.28,"on":"genome_casp","what":"ramp","dur":5.33,"from":0,"to":1},{"t":154.1,"on":"sound","what":"cue","name":"rush","set":"genome","at":"casp","opt":{"dur":3,"gain":0.5}},{"t":156.41,"on":"camera","what":"cam","set":"genome","view":"casp","spin":-12,"ease":"spin"},{"t":156.64,"on":"genome_casp","what":"ramp","dur":1.8,"from":1,"to":0},{"t":156.84,"on":"genome_gene","what":"ramp","dur":1.6,"from":1,"to":0},{"t":157.14,"on":"panel","what":"line","line":"genome.tie"},{"t":157.14,"on":"genome_two","what":"ramp","dur":4.6,"from":0,"to":1},{"t":158.85,"on":"sound","what":"cue","name":"link","set":"genome","at":"core","opt":{"gain":0.5}},{"t":159.25,"on":"camera","what":"cam","set":"genome","view":"two"},{"t":162.08,"on":"camera","what":"cam","set":"genome","view":"two","spin":3,"ease":"spin"},{"t":164.3,"on":"camera","what":"cam","set":"genome","view":"pair"},{"t":164.5,"on":"pair","what":"show","dur":1.2},{"t":164.5,"on":"camera","what":"cam","set":"pair","view":"join"},{"t":164.8,"on":"genome","what":"hide","dur":0.9},{"t":164.9,"on":"panel","what":"line","line":"pair.title"},{"t":165.5,"on":"panel","what":"line","line":"pair.two"},{"t":165.65,"on":"pair_from","what":"ramp","dur":1.6,"from":0,"to":1},{"t":165.7,"on":"sound","what":"cue","name":"rise","set":"pair","at":"des","opt":{"dur":2}},{"t":166,"on":"camera","what":"cam","set":"pair","view":"join"},{"t":167.9,"on":"labels","what":"label","set":"pair","at":"des","html":"{lbl.pair.des}","dur":4},{"t":168.5,"on":"camera","what":"cam","set":"pair","view":"one"},{"t":170.9,"on":"camera","what":"cam","set":"pair","view":"one","spin":-7},{"t":172.4,"on":"labels","what":"label","set":"pair","at":"zea","html":"{lbl.pair.zea}","dur":4.2},{"t":173.1,"on":"camera","what":"cam","set":"pair","view":"other"},{"t":174.8,"on":"camera","what":"cam","set":"pair","view":"other","spin":6},{"t":175.82,"on":"pair_from","what":"ramp","dur":1.3,"from":1,"to":0},{"t":176.4,"on":"camera","what":"cam","set":"pair","view":"apart"},{"t":176.42,"on":"pair_er","what":"ramp","dur":3.4,"from":0,"to":1},{"t":176.62,"on":"pair_far","what":"ramp","dur":2.4,"from":0,"to":1},{"t":176.82,"on":"panel","what":"line","line":"pair.lock"},{"t":176.82,"on":"panel","what":"line","line":"pair.credits"},{"t":177.42,"on":"sound","what":"cue","name":"grow","set":"pair","at":"pocket","opt":{"dur":1.6}},{"t":177.72,"on":"pair_des","what":"ramp","dur":2.7,"from":0,"to":1},{"t":178.12,"on":"camera","what":"cam","set":"pair","view":"receptor"},{"t":178.42,"on":"labels","what":"label","set":"pair","at":"er","html":"{lbl.pair.er}","dur":3.6},{"t":180.02,"on":"camera","what":"cam","set":"pair","view":"pocket"},{"t":180.32,"on":"sound","what":"cue","name":"snap","set":"pair","at":"pocket"},{"t":181.82,"on":"camera","what":"cam","set":"pair","view":"pocket","spin":4},{"t":181.82,"on":"pair_des","what":"ramp","dur":1.8,"from":1,"to":2},{"t":181.82,"on":"pair_zea","what":"ramp","dur":2.3,"from":0,"to":1},{"t":184.02,"on":"sound","what":"cue","name":"snap","set":"pair","at":"pocket"},{"t":184.22,"on":"camera","what":"cam","set":"pair","view":"inside"},{"t":185.84,"on":"pair_both","what":"ramp","dur":0.9,"from":0,"to":1},{"t":186.34,"on":"camera","what":"cam","set":"pair","view":"both"},{"t":186.44,"on":"sound","what":"cue","name":"link","set":"pair","at":"pocket"},{"t":186.64,"on":"panel","what":"line","line":"pair.same"},{"t":188.94,"on":"camera","what":"cam","set":"pair","view":"both","spin":-6},{"t":188.94,"on":"pair_both","what":"ramp","dur":0.7,"from":1,"to":0},{"t":189.04,"on":"pair_zea","what":"ramp","dur":2,"from":1,"to":2},{"t":189.24,"on":"pair_far","what":"ramp","dur":2.6,"from":1,"to":0.45},{"t":189.34,"on":"pair_er","what":"ramp","dur":2,"from":1,"to":0},{"t":190.24,"on":"pair_genes","what":"ramp","dur":2.8,"from":0,"to":1},{"t":190.24,"on":"sound","what":"cue","name":"patter","set":"pair","at":"genes","opt":{"dur":2.6}},{"t":191.24,"on":"camera","what":"cam","set":"pair","view":"genes"},{"t":192.64,"on":"pair_same","what":"ramp","dur":1.4,"from":0,"to":1},{"t":192.74,"on":"sound","what":"cue","name":"ping","set":"pair","at":"genes"},{"t":193.24,"on":"labels","what":"label","set":"pair","at":"g0","html":"<b>ESR1</b>","dur":3.4,"cls":"amb"},{"t":193.54,"on":"labels","what":"label","set":"pair","at":"g1","html":"<b>PGR</b>","dur":3.1,"cls":"amb"},{"t":195.37,"on":"camera","what":"cam","set":"pair","view":"genes","spin":9},{"t":195.7,"on":"panel","what":"line","line":"pair.tie"},{"t":195.9,"on":"pair_far","what":"ramp","dur":2.8,"from":0.45,"to":0},{"t":195.9,"on":"pair_tie","what":"ramp","dur":5.6,"from":0,"to":1},{"t":196.7,"on":"sound","what":"cue","name":"ratchet","set":"pair","at":"tie","opt":{"dur":3}},{"t":198.1,"on":"camera","what":"cam","set":"pair","view":"spin"},{"t":199.7,"on":"camera","what":"cam","set":"pair","view":"twist"},{"t":200.9,"on":"sound","what":"cue","name":"link","set":"pair","at":"tie"},{"t":201.7,"on":"camera","what":"cam","set":"pair","view":"join"},{"t":203,"on":"hall","what":"show","dur":1.2},{"t":203,"on":"hall_pair","what":"jump","from":0,"to":1},{"t":203,"on":"hall_shelf","what":"jump","from":1,"to":1},{"t":203,"on":"hall_bap","what":"jump","from":1,"to":0},{"t":203,"on":"camera","what":"cam","set":"hall","view":"pair"},{"t":203.4,"on":"panel","what":"line","line":"fall.title"},{"t":204,"on":"panel","what":"line","line":"fall.all"},{"t":204.1,"on":"pair","what":"hide","dur":0.6},{"t":204.2,"on":"hall_pair","what":"ramp","dur":3,"from":1,"to":0},{"t":205,"on":"camera","what":"cam","set":"hall","view":"wall"},{"t":206,"on":"hall_links","what":"ramp","dur":6.4,"from":0,"to":1},{"t":207,"on":"sound","what":"cue","name":"spark","set":"hall","at":"core","opt":{"dur":4}},{"t":212.69,"on":"panel","what":"line","line":"fall.pull"},{"t":213.09,"on":"hall_net","what":"ramp","dur":6,"from":0,"to":1},{"t":213.29,"on":"camera","what":"cam","set":"hall","view":"weave","ease":"spin"},{"t":213.29,"on":"sound","what":"cue","name":"rush","set":"hall","at":"core","opt":{"dur":5}},{"t":217.29,"on":"camera","what":"cam","set":"hall","view":"net"},{"t":218.35,"on":"panel","what":"line","line":"fall.mixed"},{"t":218.35,"on":"panel","what":"line","line":"fall.credits"},{"t":218.35,"on":"camera","what":"cam","set":"hall","view":"net","spin":26,"ease":"spin"},{"t":227.24,"on":"hall_comm","what":"ramp","dur":2.4,"from":0,"to":1},{"t":227.64,"on":"panel","what":"line","line":"fall.order"},{"t":228.24,"on":"camera","what":"cam","set":"hall","view":"g0"},{"t":229.74,"on":"hall_g0","what":"ramp","dur":0.8,"from":0,"to":1},{"t":229.74,"on":"panel","what":"line","line":"fall.g0"},{"t":229.74,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g0"},{"t":229.94,"on":"labels","what":"label","set":"hall","at":"g0","html":"{lbl.immune}","dur":3.4},{"t":230.47,"on":"camera","what":"cam","set":"hall","view":"g1"},{"t":231.87,"on":"hall_g1","what":"ramp","dur":0.8,"from":0,"to":1},{"t":231.87,"on":"panel","what":"line","line":"fall.g1"},{"t":231.87,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g1"},{"t":232.07,"on":"labels","what":"label","set":"hall","at":"g1","html":"{lbl.fat}","dur":3.4},{"t":232.37,"on":"hall_g0","what":"ramp","dur":0.8,"from":1,"to":0.12},{"t":232.64,"on":"camera","what":"cam","set":"hall","view":"g2"},{"t":234.04,"on":"hall_g2","what":"ramp","dur":0.8,"from":0,"to":1},{"t":234.04,"on":"panel","what":"line","line":"fall.g2"},{"t":234.04,"on":"sound","what":"cue","name":"pick","set":"hall","at":"g2"},{"t":234.24,"on":"labels","what":"label","set":"hall","at":"g2","html":"{lbl.drugs}","dur":3.4},{"t":234.54,"on":"hall_g1","what":"ramp","dur":0.8,"from":1,"to":0.12},{"t":239.5,"on":"hall_g0","what":"ramp","dur":1,"from":0.12,"to":0},{"t":239.5,"on":"hall_g1","what":"ramp","dur":1,"from":0.12,"to":0},{"t":239.5,"on":"hall_g2","what":"ramp","dur":1,"from":1,"to":0},{"t":239.9,"on":"panel","what":"line","line":"clot.title"},{"t":239.9,"on":"camera","what":"cam","set":"hall","view":"clot"},{"t":239.9,"on":"hall_clot","what":"ramp","dur":2.2,"from":0,"to":1},{"t":240.5,"on":"panel","what":"line","line":"clot.four"},{"t":243.9,"on":"hall_four","what":"ramp","dur":3.2,"from":0,"to":1},{"t":244.1,"on":"sound","what":"cue","name":"rise","set":"hall","at":"clot","opt":{"dur":2}},{"t":245.1,"on":"camera","what":"cam","set":"hall","view":"fournear"},{"t":246.1,"on":"labels","what":"label","set":"hall","at":"heparin","html":"Heparin","dur":9},{"t":249.5,"on":"labels","what":"label","set":"hall","at":"ee","html":"Ethinylestradiol","dur":7},{"t":252,"on":"camera","what":"cam","set":"hall","view":"fournear","ease":"spin","nudge":[18,2,0.12,0,0,0]},{"t":252.1,"on":"labels","what":"label","set":"hall","at":"dye","html":"Ioxaglic acid","dur":5},{"t":254.1,"on":"labels","what":"label","set":"hall","at":"clobazam","html":"Clobazam","dur":5},{"t":255.27,"on":"camera","what":"cam","set":"hall","view":"four"},{"t":255.37,"on":"clot","what":"show","dur":1.3},{"t":255.37,"on":"camera","what":"cam","set":"clot","view":"join"},{"t":255.37,"on":"clot_net","what":"ramp","dur":7.4,"from":0,"to":1},{"t":255.77,"on":"sound","what":"cue","name":"grow","set":"clot","at":"mesh","opt":{"dur":6}},{"t":256.57,"on":"hall","what":"hide","dur":0.9},{"t":256.77,"on":"panel","what":"line","line":"clot.blood"},{"t":256.77,"on":"panel","what":"line","line":"clot.credits"},{"t":256.97,"on":"camera","what":"cam","set":"clot","view":"join"},{"t":259.37,"on":"camera","what":"cam","set":"clot","view":"mesh"},{"t":259.77,"on":"clot_cells","what":"ramp","dur":5.4,"from":0,"to":1},{"t":259.77,"on":"clot_row","what":"ramp","dur":1.5,"from":0,"to":1},{"t":260.17,"on":"sound","what":"cue","name":"heart","set":"clot","at":"mesh"},{"t":260.97,"on":"camera","what":"cam","set":"clot","view":"mesh"},{"t":263.47,"on":"camera","what":"cam","set":"clot","view":"close"},{"t":264.05,"on":"clot_deep","what":"ramp","dur":2.6,"from":0,"to":1},{"t":264.15,"on":"sound","what":"cue","name":"whoosh","set":"clot","at":"brake"},{"t":264.25,"on":"camera","what":"cam","set":"clot","view":"close"},{"t":265.35,"on":"clot_brake","what":"ramp","dur":4.8,"from":0,"to":1},{"t":265.75,"on":"panel","what":"line","line":"clot.brake"},{"t":266.65,"on":"camera","what":"cam","set":"clot","view":"brake"},{"t":266.65,"on":"labels","what":"label","set":"clot","at":"enzyme","html":"{lbl.clot.enzyme}","dur":3.6},{"t":267.25,"on":"labels","what":"label","set":"clot","at":"chain","html":"{lbl.clot.heparin}","dur":3.2},{"t":269.65,"on":"camera","what":"cam","set":"clot","view":"brake","spin":6},{"t":269.65,"on":"sound","what":"cue","name":"snap","set":"clot","at":"brake"},{"t":269.95,"on":"labels","what":"label","set":"clot","at":"brake","html":"{lbl.clot.brake}","dur":5},{"t":270.95,"on":"clot_touch","what":"ramp","dur":3,"from":0,"to":1},{"t":271.45,"on":"camera","what":"cam","set":"clot","view":"gene"},{"t":272.35,"on":"labels","what":"label","set":"clot","at":"gene","html":"{lbl.clot.gene}","dur":3.2,"cls":"amb"},{"t":272.55,"on":"sound","what":"cue","name":"link","set":"clot","at":"gene"},{"t":275.08,"on":"camera","what":"cam","set":"clot","view":"gene","spin":4},{"t":275.08,"on":"clot_deep","what":"ramp","dur":2.4,"from":1,"to":0},{"t":275.98,"on":"panel","what":"line","line":"clot.point"},{"t":276.18,"on":"clot_row","what":"ramp","dur":1.2,"from":1,"to":0},{"t":277.38,"on":"camera","what":"cam","set":"clot","view":"mesh"},{"t":278.58,"on":"clot_stir","what":"ramp","dur":4,"from":0,"to":1},{"t":278.78,"on":"sound","what":"cue","name":"flutter","set":"clot","at":"mesh"},{"t":282.12,"on":"camera","what":"cam","set":"clot","view":"mesh","spin":14,"ease":"spin"},{"t":283.12,"on":"clot_new","what":"ramp","dur":4.2,"from":0,"to":1},{"t":283.32,"on":"panel","what":"line","line":"clot.guess"},{"t":284.52,"on":"camera","what":"cam","set":"clot","view":"new"},{"t":285.12,"on":"labels","what":"label","set":"clot","at":"new","html":"{lbl.clot.new}","dur":3.6},{"t":286.12,"on":"sound","what":"cue","name":"link","set":"clot","at":"new"},{"t":291.1,"on":"camera","what":"cam","set":"clot","view":"new","spin":-5},{"t":291.1,"on":"clot_out","what":"ramp","dur":3.2,"from":0,"to":1},{"t":293.1,"on":"camera","what":"cam","set":"clot","view":"out"},{"t":294.5,"on":"web","what":"show","dur":1.3},{"t":294.5,"on":"camera","what":"cam","set":"web","view":"drop"},{"t":294.9,"on":"panel","what":"line","line":"web.title"},{"t":295.1,"on":"web_in","what":"ramp","dur":4.8,"from":0,"to":1},{"t":295.7,"on":"clot","what":"hide","dur":0.7},{"t":295.9,"on":"panel","what":"line","line":"web.hang"},{"t":295.9,"on":"panel","what":"line","line":"web.credits"},{"t":296.9,"on":"sound","what":"cue","name":"grow","set":"web","at":"hub","opt":{"dur":5}},{"t":297.5,"on":"camera","what":"cam","set":"web","view":"hedge"},{"t":300.5,"on":"camera","what":"cam","set":"web","view":"hedge","ease":"spin","nudge":[6,-1,-0.25,0,0,0]},{"t":302.77,"on":"panel","what":"line","line":"web.order"},{"t":303.27,"on":"camera","what":"cam","set":"web","view":"hub"},{"t":304.57,"on":"camera","what":"cam","set":"web","view":"hub","ease":"spin","nudge":[-4,1,0.01,-0.02,0,0]},{"t":306.97,"on":"camera","what":"cam","set":"web","view":"rim"},{"t":307.6,"on":"panel","what":"line","line":"web.rim"},{"t":307.9,"on":"web_rim","what":"ramp","dur":5,"from":0,"to":1},{"t":308.3,"on":"camera","what":"cam","set":"web","view":"touchrim"},{"t":308.8,"on":"sound","what":"cue","name":"pulse","set":"web","at":"lone","opt":{"gain":0.4}},{"t":311.2,"on":"camera","what":"cam","set":"web","view":"touchrim","ease":"spin","nudge":[-5,0,0.04,0,0,0]},{"t":312.34,"on":"panel","what":"line","line":"web.mid"},{"t":312.74,"on":"camera","what":"cam","set":"web","view":"touchmid"},{"t":312.74,"on":"web_mid","what":"ramp","dur":7,"from":0,"to":1},{"t":313.64,"on":"sound","what":"cue","name":"pulse","set":"web","at":"hub"},{"t":316.74,"on":"camera","what":"cam","set":"web","view":"touchmid","ease":"spin","nudge":[7,1,0.12,0,0,0]},{"t":317.87,"on":"panel","what":"line","line":"web.where"},{"t":318.87,"on":"camera","what":"cam","set":"web","view":"face"},{"t":320.45,"on":"web_p0","what":"ramp","dur":0.8,"from":0,"to":1},{"t":320.95,"on":"panel","what":"line","line":"web.p0"},{"t":320.95,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":321.15,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.crocin}","dur":1.9},{"t":322.75,"on":"web_p0","what":"ramp","dur":0.8,"from":1,"to":0},{"t":322.75,"on":"web_p1","what":"ramp","dur":0.8,"from":0,"to":1},{"t":323.25,"on":"panel","what":"line","line":"web.p1"},{"t":323.25,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":323.45,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.nitrate}","dur":1.5},{"t":324.53,"on":"web_p1","what":"ramp","dur":0.8,"from":1,"to":0},{"t":324.53,"on":"web_p2","what":"ramp","dur":0.8,"from":0,"to":1},{"t":325.03,"on":"panel","what":"line","line":"web.p2"},{"t":325.03,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":325.23,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.gaba}","dur":1.9},{"t":326.72,"on":"web_p2","what":"ramp","dur":0.8,"from":1,"to":0},{"t":326.72,"on":"web_p3","what":"ramp","dur":0.8,"from":0,"to":1},{"t":327.22,"on":"panel","what":"line","line":"web.p3"},{"t":327.22,"on":"sound","what":"cue","name":"pick","set":"web","at":"hub"},{"t":327.42,"on":"labels","what":"label","set":"web","at":"sub","html":"{lbl.pent}","dur":2},{"t":328.42,"on":"camera","what":"cam","set":"web","view":"face","spin":14,"ease":"spin"},{"t":330.05,"on":"web_p3","what":"ramp","dur":0.8,"from":1,"to":0},{"t":330.45,"on":"panel","what":"line","line":"web.harm"},{"t":330.45,"on":"web_harm","what":"ramp","dur":3,"from":0,"to":1},{"t":332.65,"on":"camera","what":"cam","set":"web","view":"hedge","nudge":[12,-4,-0.75,0,0.02,0]},{"t":337.9,"on":"camera","what":"cam","set":"web","view":"hedge","ease":"spin","nudge":[20,-5,-1,0,0.04,0]},{"t":338.5,"on":"web_harm","what":"ramp","dur":1.2,"from":1,"to":0},{"t":338.9,"on":"panel","what":"line","line":"airway.title"},{"t":339.5,"on":"panel","what":"line","line":"airway.place"},{"t":341.1,"on":"camera","what":"cam","set":"web","view":"asthma"},{"t":341.9,"on":"web_asthma","what":"ramp","dur":2,"from":0,"to":1},{"t":342.1,"on":"sound","what":"cue","name":"ping","set":"web","at":"asthma"},{"t":342.9,"on":"labels","what":"label","set":"web","at":"asthma","html":"<b>Asthma</b>","dur":8},{"t":344.03,"on":"panel","what":"line","line":"airway.next"},{"t":344.03,"on":"panel","what":"line","line":"airway.credits"},{"t":344.03,"on":"web_ozone","what":"ramp","dur":3,"from":0,"to":1},{"t":345.63,"on":"labels","what":"label","set":"web","at":"ozone","html":"<b>Ozone</b>","dur":6,"cls":"amb"},{"t":349.03,"on":"web_steps","what":"ramp","dur":3,"from":0,"to":1},{"t":349.03,"on":"sound","what":"cue","name":"step","set":"web","at":"asthma"},{"t":350.45,"on":"camera","what":"cam","set":"web","view":"ozone"},{"t":352.85,"on":"airway","what":"show","dur":1.1},{"t":352.85,"on":"camera","what":"cam","set":"airway","view":"join"},{"t":353.45,"on":"panel","what":"line","line":"airway.tube"},{"t":353.95,"on":"web","what":"hide","dur":0.6},{"t":354.45,"on":"airway_in","what":"ramp","dur":4,"from":0,"to":1},{"t":354.65,"on":"camera","what":"cam","set":"airway","view":"join"},{"t":354.85,"on":"sound","what":"cue","name":"whoosh","set":"airway","at":"ozone","opt":{"dur":3.6,"gain":0.4}},{"t":357.25,"on":"airway_ozone","what":"ramp","dur":2.4,"from":0,"to":1},{"t":357.75,"on":"camera","what":"cam","set":"airway","view":"inside"},{"t":360.05,"on":"airway_tight","what":"ramp","dur":5.2,"from":0,"to":1},{"t":360.25,"on":"sound","what":"cue","name":"rush","set":"airway","at":"ring","opt":{"dur":5,"gain":0.5}},{"t":360.25,"on":"camera","what":"cam","set":"airway","view":"ring"},{"t":365.91,"on":"panel","what":"line","line":"airway.count"},{"t":366.51,"on":"camera","what":"cam","set":"airway","view":"ring"},{"t":367.51,"on":"airway_ozone","what":"ramp","dur":2.2,"from":1,"to":0},{"t":369.34,"on":"panel","what":"line","line":"airway.pairs"},{"t":369.54,"on":"airway_pairs","what":"ramp","dur":7.4,"from":0,"to":1},{"t":370.14,"on":"sound","what":"cue","name":"whoosh","set":"airway","at":"ring","opt":{"dur":3,"gain":0.3}},{"t":371.74,"on":"camera","what":"cam","set":"airway","view":"out"},{"t":374.74,"on":"sound","what":"cue","name":"patter","set":"airway","at":"home","opt":{"dur":1.8,"gain":0.4}},{"t":377.9,"on":"airway_out","what":"ramp","dur":2.1,"from":0,"to":1},{"t":379.4,"on":"camera","what":"cam","set":"airway","view":"out"},{"t":380,"on":"europe","what":"show","dur":1.1},{"t":380,"on":"camera","what":"cam","set":"europe","view":"sun"},{"t":380.4,"on":"panel","what":"line","line":"europe.title"},{"t":380.9,"on":"europe_edge","what":"ramp","dur":4.2,"from":1,"to":0},{"t":381,"on":"europe_sun","what":"ramp","dur":4.8,"from":0.34,"to":0.84},{"t":381.1,"on":"airway","what":"hide","dur":0.6},{"t":381.4,"on":"camera","what":"cam","set":"europe","view":"sun"},{"t":381.6,"on":"panel","what":"line","line":"europe.up"},{"t":381.8,"on":"sound","what":"cue","name":"whoosh","set":"europe","at":"core","opt":{"dur":4,"gain":0.4}},{"t":385.23,"on":"camera","what":"cam","set":"europe","view":"europe"},{"t":387.43,"on":"panel","what":"line","line":"europe.report"},{"t":387.43,"on":"panel","what":"line","line":"europe.credits"},{"t":388.43,"on":"europe_smoke","what":"ramp","dur":4,"from":0,"to":1},{"t":388.43,"on":"sound","what":"cue","name":"grow","set":"europe","at":"core","opt":{"dur":4,"gain":0.5}},{"t":393.63,"on":"camera","what":"cam","set":"europe","view":"breath","ease":"spin"},{"t":394.1,"on":"europe_sun","what":"ramp","dur":6,"from":0.84,"to":1},{"t":394.9,"on":"panel","what":"line","line":"europe.italy"},{"t":395.3,"on":"europe_smoke","what":"ramp","dur":2.4,"from":1,"to":0},{"t":395.5,"on":"europe_italy","what":"ramp","dur":2.6,"from":0,"to":1},{"t":396.7,"on":"camera","what":"cam","set":"europe","view":"italy"},{"t":398.3,"on":"europe_endrin","what":"ramp","dur":1.8,"from":0,"to":1},{"t":398.5,"on":"sound","what":"cue","name":"bubble","set":"europe","at":"endrin","opt":{"gain":0.6}},{"t":402.9,"on":"europe_near","what":"ramp","dur":2.8,"from":0,"to":1},{"t":403.6,"on":"sound","what":"cue","name":"step","set":"europe","at":"endrin","opt":{"gain":0.6}},{"t":405.1,"on":"sound","what":"cue","name":"pick","set":"europe","at":"illness","opt":{"gain":0.6}},{"t":411.77,"on":"camera","what":"cam","set":"europe","view":"italy2","ease":"spin"},{"t":411.87,"on":"panel","what":"line","line":"europe.proof"},{"t":412.47,"on":"europe_near","what":"ramp","dur":1.4,"from":1,"to":0},{"t":413.07,"on":"europe_endrin","what":"ramp","dur":1.4,"from":1,"to":0},{"t":413.47,"on":"europe_italy","what":"ramp","dur":2.4,"from":1,"to":0},{"t":413.87,"on":"europe_all","what":"ramp","dur":5,"from":0,"to":1},{"t":414.07,"on":"sound","what":"cue","name":"rise","set":"europe","at":"core","opt":{"dur":4,"gain":0.5}},{"t":416.27,"on":"camera","what":"cam","set":"europe","view":"low"},{"t":421.02,"on":"panel","what":"line","line":"europe.most"},{"t":423.42,"on":"labels","what":"label","set":"europe","at":"top","html":"{lbl.europe.gold}","dur":6,"cls":"amb"},{"t":427.77,"on":"panel","what":"line","line":"europe.where"},{"t":435.9,"on":"europe_all","what":"ramp","dur":2.4,"from":1,"to":0},{"t":436.1,"on":"camera","what":"cam","set":"europe","view":"low2","ease":"spin"},{"t":436.2,"on":"europe_edge","what":"ramp","dur":3.4,"from":0,"to":1},{"t":439.6,"on":"camera","what":"cam","set":"europe","view":"sun"},{"t":439.8,"on":"europe_go","what":"ramp","dur":1.7,"from":0,"to":1},{"t":439.8,"on":"sound","what":"cue","name":"whoosh","set":"europe","at":"core","opt":{"dur":1.8,"gain":0.25}},{"t":441.5,"on":"table","what":"show","dur":1.1},{"t":441.5,"on":"table_dim","what":"jump","from":1,"to":0},{"t":441.5,"on":"table_caffeine","what":"jump","from":1,"to":0},{"t":441.5,"on":"table_limonene","what":"jump","from":1,"to":0},{"t":441.5,"on":"table_bap","what":"jump","from":1,"to":0},{"t":441.5,"on":"table_smoke","what":"jump","from":1,"to":0},{"t":441.5,"on":"table_glare","what":"jump","from":0,"to":1},{"t":441.5,"on":"camera","what":"cam","set":"table","view":"sun"},{"t":441.8,"on":"table_sun","what":"ramp","dur":5.6,"from":0,"to":1},{"t":441.9,"on":"panel","what":"line","line":"dew.title"},{"t":442.6,"on":"europe","what":"hide","dur":0.6},{"t":442.7,"on":"camera","what":"cam","set":"table","view":"sun"},{"t":442.8,"on":"table_glare","what":"ramp","dur":3.6,"from":1,"to":0},{"t":443.1,"on":"panel","what":"line","line":"dew.back"},{"t":444.6,"on":"camera","what":"cam","set":"table","view":"back"},{"t":445.72,"on":"camera","what":"cam","set":"table","view":"back","ease":"spin","nudge":[-4,0,-0.06]},{"t":446.62,"on":"panel","what":"line","line":"dew.web"},{"t":447.62,"on":"table_dew","what":"ramp","dur":8,"from":0,"to":1},{"t":447.92,"on":"camera","what":"cam","set":"table","view":"window"},{"t":448.02,"on":"sound","what":"cue","name":"spark","set":"table","at":"web","opt":{"dur":5,"gain":0.6}},{"t":452.02,"on":"camera","what":"cam","set":"table","view":"web"},{"t":452.53,"on":"panel","what":"line","line":"dew.map"},{"t":452.53,"on":"panel","what":"line","line":"dew.credits"},{"t":456.33,"on":"camera","what":"cam","set":"table","view":"web","ease":"spin","nudge":[8,1,-0.06]},{"t":459.53,"on":"camera","what":"cam","set":"table","view":"drop"},{"t":462.19,"on":"camera","what":"cam","set":"table","view":"drop","ease":"spin","nudge":[4,1,0.02,0.012,-0.012,0]},{"t":462.79,"on":"panel","what":"line","line":"dew.not"},{"t":465.39,"on":"camera","what":"cam","set":"table","view":"window"},{"t":471.42,"on":"camera","what":"cam","set":"table","view":"window","ease":"spin","nudge":[5,1,0.14]},{"t":472.42,"on":"panel","what":"line","line":"dew.last"},{"t":474.82,"on":"camera","what":"cam","set":"table","view":"late"},{"t":480.66,"on":"camera","what":"cam","set":"table","view":"late","ease":"spin","nudge":[-4,0,-0.18]},{"t":481.46,"on":"panel","what":"line","line":"dew.yours"},{"t":483.46,"on":"camera","what":"cam","set":"table","view":"web"},{"t":484.06,"on":"sound","what":"cue","name":"pulse","set":"table","at":"web","opt":{"gain":0.5}},{"t":484.06,"on":"table_pluck","what":"ramp","dur":4.5,"from":0,"to":1},{"t":484.86,"on":"sound","what":"cue","name":"patter","set":"table","at":"web","opt":{"gain":0.35}},{"t":489,"on":"camera","what":"cam","set":"table","view":"web","ease":"spin","nudge":[-3,0,-0.06]}],"fp":"9ac8156a","narration":{"sync":[[0,0],[3.74,3.4],[14.05,12.77],[21.43,19.47],[52.26,47.5],[53.36,48.5],[64.14,58.3],[79.38,72.15],[83.04,75.47],[90.77,82.5],[135.87,123.5],[146.24,132.93],[152.14,138.29],[180.97,164.5],[205.33,186.64],[215.3,195.7],[223.33,203],[263.48,239.5],[323.98,294.5],[325.52,295.9],[333.08,302.77],[372.38,338.5],[418.03,380],[426.21,387.43],[434.43,394.9],[485.69,441.5],[537.94,489]],"ends":{"morning":49.85,"hall":87.75,"entry":132.6,"genome":178.65,"pair":218.55,"fall":259.5,"clot":320.2,"web":370.35,"airway":414.3,"europe":482.1,"dew":532.55}}};
const TEXT={"langs":["en"],"strings":{"ch.morning":{"en":"Morning"},"ch.hall":{"en":"Shelves"},"ch.entry":{"en":"One molecule"},"ch.genome":{"en":"Your genes"},"ch.pair":{"en":"Two strangers"},"ch.fall":{"en":"Threads"},"ch.clot":{"en":"Blood"},"ch.web":{"en":"The web"},"ch.airway":{"en":"Ozone"},"ch.europe":{"en":"Europe"},"ch.dew":{"en":"Dew"},"morning.title":{"en":"One ordinary morning"},"morning.lede":{"en":"What reaches you before breakfast is over, and the threads between it all"},"morning.breath":{"en":"One breath: <b>smoke, coffee, the street</b>."},"morning.breath.say":{"en":"Take a breath. It's early, and somebody has just blown out the candle. With that one breath comes a trace of smoke, the smell of coffee, and a little of the street outside."},"morning.food":{"en":"Then toast, a lemon, a pill."},"morning.food.say":{"en":"Then there's breakfast. Toast, a bit too dark on one side. A lemon. And the pill you take without thinking about it."},"morning.hands":{"en":"<b>Caffeine</b> from the cup, <b>limonene</b> from the peel, <b>benzo[a]pyrene</b> from the burnt edge."},"morning.hands.say":{"en":"Every one of these things hands you something. The coffee hands you caffeine. The lemon peel, limonene, which is the smell. And the burnt edge of the toast, a small flat molecule with a bad name. Benzo-a-pyrene."},"morning.word":{"en":"The <b>exposome</b>: everything that reaches you from outside, over a whole life."},"morning.word.say":{"en":"Scientists have a word for all of it together. Everything that reaches you from the outside, over a whole life. They call it the exposome."},"morning.web":{"en":"There is a web in the window. You can't see it yet."},"morning.web.say":{"en":"Oh, and there's a spider's web in that window. You can't see it yet. Keep it in mind."},"morning.credits":{"en":"After Lombardo, Hütter, Unterlass and Menche, <i>Nature Communications</i> 17, 5754 (2026). The three molecules are drawn about a hundred million times too large."},"hall.title":{"en":"Ten thousand strangers"},"hall.all":{"en":"<b>{0}</b> substances seen to change something in human genes, most of them drawn as the molecule they are."},"hall.all.say":{"en":"This is its chemical part. Nearly ten thousand substances that have been seen to do something to our genes. And most of them are drawn here as the molecule they really are."},"hall.kinds":{"en":"Pesticides, medicines, metals, spices, hormones, soot."},"hall.kinds.say":{"en":"Weedkillers and medicines. Metals, spices, hormones, soot."},"hall.shelf":{"en":"A chemist's order: one bay for each of {0} families."},"hall.shelf.say":{"en":"How would you put them in order? A chemist knows how. You sort them, mostly, by what they're made of. And every family gets its own shelf."},"hall.near":{"en":"Rings with rings, sugars with sugars."},"hall.near.say":{"en":"It looks wonderfully tidy. It looks like knowledge."},"hall.ask":{"en":"What a thing is made of. <b>Not what it does.</b>"},"hall.ask.say":{"en":"But it doesn't tell you the one thing you'd really like to know. What does any of them do to you?"},"hall.credits":{"en":"Substances and their genes: the Comparative Toxicogenomics Database, as the authors used it. {0} of the {1} have one structure of their own; mixtures, metals' many forms and proteins stand as a small clump. A substance can belong to several families; it stands in its first. The families are those of the medical library's index (MeSH): most by make, two by what they do or are used for."},"entry.title":{"en":"One molecule from the toast"},"entry.follow":{"en":"<b>Benzo[a]pyrene</b>: five flat rings of carbon, at home in fat."},"entry.follow.say":{"en":"So let's follow one. The one from the toast. Say it has made its way into your body. Five flat rings of carbon, and greasy. That's how it slips straight through the skin of a cell."},"entry.catch":{"en":"Caught by the <b>AH receptor</b>, in a pocket deep inside."},"entry.catch.say":{"en":"Inside, a protein is waiting for visitors like this one. It's called the A-H receptor. This is its real shape, measured atom by atom. And deep inside it there's a pocket that fits."},"entry.go":{"en":"It moves to the nucleus, trades its minders for a partner, and grips the <b>DNA</b>."},"entry.go.say":{"en":"Now that it's holding something, it moves to the nucleus, minders and all. There it lets go of them, takes a new partner, and grips the D-N-A."},"entry.on":{"en":"A gene is switched on."},"entry.on.say":{"en":"And a gene is switched on. One small molecule, and your genes have heard about it."},"entry.credits":{"en":"Shapes from the Protein Data Bank: the receptor with benzo[a]pyrene and its minders, 8QMO; on DNA with its partner ARNT, 8XS8; the gate into the nucleus, 7R5J. The cell's skin: a computed sheet of real fats by Suman Samantray (Zenodo 8331752, CC BY 4.0). The gene: CYP1A1. Its enzyme starts to take the molecule apart, and some of the pieces are more reactive than the whole. Sizes to scale with each other, distances not."},"genome.title":{"en":"Sixteen thousand threads"},"genome.all":{"en":"Your chromosomes, one of each: each gene at its place."},"genome.all.say":{"en":"These are your chromosomes, one of each kind. Long, long threads, wound up. And nearly every one of your genes has its place here."},"genome.bap":{"en":"Genes this one molecule was seen to change: <b>{0}</b>."},"genome.bap.say":{"en":"And these are the genes our molecule has been seen to change. More than sixteen thousand."},"genome.few":{"en":"Most are quieter: half of all substances here touch <b>{0} genes or fewer</b>."},"genome.few.say":{"en":"It's one of the most studied chemicals there is. Most aren't like that. Half of all the substances on our shelves touch three genes, or fewer."},"genome.casp":{"en":"Turned round: <b>CASP3</b> is touched by {0} substances, the most of any gene."},"genome.casp.say":{"en":"Now turn it round, and pick one gene. Caspase three. When a cell is too badly damaged, this is what takes it apart. And about seventeen hundred different substances pull on it."},"genome.tie":{"en":"Two substances, the same genes?"},"genome.tie.say":{"en":"So here's a thought. If two substances pull on the same genes, shouldn't we tie them together?"},"genome.credits":{"en":"{0} links between {1} substances and {2} human genes, each from a published experiment (Comparative Toxicogenomics Database). Each light stands where its gene lies on the human genome (GRCh38); nearly nine genes in ten could be placed. CASP3 is also one of the genes most often tested. The chromosomes are to scale in length; how they are wound is our drawing."},"pair.title":{"en":"Two strangers"},"pair.two":{"en":"A hormone medicine of 1938, and the poison of a mould on grain."},"pair.two.say":{"en":"Take these two. One is a hormone medicine, made in a laboratory in nineteen thirty-eight. The other is made by a mould that grows on grain. They have nothing to do with each other."},"pair.lock":{"en":"Both fit the pocket of the <b>oestrogen receptor</b>."},"pair.lock.say":{"en":"But look where they go. This is the oestrogen receptor. The first one fits its pocket. And so does the second."},"pair.same":{"en":"{0} and {1} genes; <b>{2} in common</b>. By chance it would be about {3}."},"pair.same.say":{"en":"Same lock. And many of the same genes. Each of them touches more than two hundred and fifty. And ninety-two are the same. By chance, it would be three."},"pair.tie":{"en":"So we tie a thread."},"pair.tie.say":{"en":"That's far more than chance would give. So we tie a thread."},"pair.credits":{"en":"Diethylstilbestrol (PDB 3ERD) and zearalenone (5KRC, a receptor with one building block changed), each as it was measured in the pocket of the oestrogen receptor alpha. By chance: two lists of these lengths drawn blindly from {0} genes. The authors test every pair, and keep a thread only where chance cannot explain it."},"fall.title":{"en":"Let the threads pull"},"fall.all":{"en":"<b>{0}</b> pairs. The strongest <b>{1}</b> threads are kept."},"fall.all.say":{"en":"And now we do that for every pair. That's nearly fifty million pairs, and we keep only the strongest threads. About seven hundred thousand."},"fall.pull":{"en":"Now let them pull."},"fall.pull.say":{"en":"Then we let the threads pull."},"fall.mixed":{"en":"The chemist's families are mixed right through: alike in make, alike in effect, <b>hardly related</b>."},"fall.mixed.say":{"en":"Look at the colours. The chemist's families are mixed right through. Over all those pairs, what a molecule is made of tells you very little about which genes it touches."},"fall.order":{"en":"A new order, by what they touch:"},"fall.order.say":{"en":"But there's a new order in here. This group touches the immune system. This one, how the body handles fat. And this one, how it clears out medicines."},"fall.g0":{"en":"the immune system and its signals"},"fall.g1":{"en":"how the body handles fat"},"fall.g2":{"en":"how it clears out drugs"},"fall.credits":{"en":"{0} substances have a thread here. {1} large groups hold {2} % of them. Alike in chemistry against alike in genes: a correlation of {3}, where 1 would be a perfect match (from the authors' own analysis). The layout is the authors' own; of the threads the strongest are drawn."},"clot.title":{"en":"Twenty-one that belong together"},"clot.four":{"en":"A chain of sugars, a hormone, an X-ray dye, a tranquilliser."},"clot.four.say":{"en":"Let's pull out one small group. Twenty-one substances. A blood thinner from the hospital, which is a long chain of sugars. A hormone from the contraceptive pill. A dye for X-ray pictures. And a tranquilliser. No chemist would ever put these on one shelf."},"clot.blood":{"en":"What they share: <b>how blood clots</b>."},"clot.blood.say":{"en":"What they share is this. Blood, as it clots. A net of fine threads that catches the red cells, and closes the wound."},"clot.brake":{"en":"Heparin ties a brake, <b>antithrombin</b>, to the enzyme that spins the threads."},"clot.brake.say":{"en":"The blood thinner ties a brake onto the very enzyme that spins those threads. And the other three? Each of them has been seen to touch the gene for that same brake."},"clot.point":{"en":"Not which shelf it sits on: <b>which of your systems it disturbs</b>."},"clot.point.say":{"en":"That's the heart of it. It doesn't matter which shelf a molecule sits on. What matters is which of your systems it disturbs."},"clot.guess":{"en":"A new neighbour, once tested: a first guess at what else it touches."},"clot.guess.say":{"en":"And that's useful. Say a new substance gets its first few tests, and it lands in this group. Then we have a first guess at what else it might touch."},"clot.credits":{"en":"{0} of the {1} touch the gene for prothrombin (F2), {2} the one for antithrombin (SERPINC1). Shapes: antithrombin, heparin and thrombin, PDB 1TB6. The pill is shown by its oestrogen, ethinylestradiol. This says what was seen in experiments, not what a medicine does to a patient."},"web.title":{"en":"Where it hits"},"web.hang":{"en":"Your proteins: <b>{0}</b> drops, <b>{1}</b> contacts."},"web.hang.say":{"en":"So which disturbances matter most? Picture all your proteins, hanging in a web. Nearly nineteen thousand drops."},"web.order":{"en":"In the middle, the best connected."},"web.order.say":{"en":"In the middle hang the ones with the most partners. At the rim, the loners."},"web.rim":{"en":"Touch the rim: a few drops move."},"web.rim.say":{"en":"Touch one at the rim, and hardly anything moves."},"web.mid":{"en":"Touch the middle: <b>the whole web shakes</b>."},"web.mid.say":{"en":"Touch one in the middle. And the whole web shakes."},"web.where":{"en":"Where substances hit:"},"web.where.say":{"en":"Nearly every substance touches this web somewhere. Many hit a tight group, right in the middle. Some hit only the big hubs. A few, one small corner at the rim. And about a third are scattered all over."},"web.p0":{"en":"a group in the middle: <b>crocin</b>, the colour of saffron"},"web.p1":{"en":"only the hubs: <b>potassium nitrate</b>, a curing salt"},"web.p2":{"en":"a corner at the rim: <b>gabapentin</b>, a medicine for nerves"},"web.p3":{"en":"scattered: <b>2,3-pentanedione</b>, in coffee's aroma"},"web.harm":{"en":"A weak trend: more hazard, <b>nearer the middle</b>."},"web.harm.say":{"en":"And there's a trend, though a weak one. The higher a substance's hazard score, the nearer the middle it tends to hit."},"web.credits":{"en":"The authors' interactome, its shape our drawing. Hazard: {0} substances, r = {1}."},"airway.title":{"en":"Two neighbours"},"airway.place":{"en":"An illness has a place in the web: <b>asthma</b>, {0} proteins."},"airway.place.say":{"en":"An illness has its place in this web, too. These drops belong to asthma."},"airway.next":{"en":"<b>Ozone</b> hits right next door: on average <b>{0} steps</b> away."},"airway.next.say":{"en":"And these are the ones that ozone touches, the gas in summer smog. Right next door. On average, it's less than two steps from one to the other."},"airway.tube":{"en":"In asthma, a small airway narrows, and <b>ozone makes it worse</b>."},"airway.tube.say":{"en":"And doctors know what that means. This is one of the small airways in your lungs. In somebody with asthma, ozone makes the wall swell, and the muscle around it tighten. And there's less and less room for air."},"airway.count":{"en":"There are no lungs in this web. <b>It only counted steps.</b>"},"airway.count.say":{"en":"There are no lungs in this web. It only counted steps."},"airway.pairs":{"en":"<b>{0}</b> pairs of substance and illness measured; <b>{1}</b> are close."},"airway.pairs.say":{"en":"So you can do that for every substance, and every illness. Sixty million pairs. More than one and a half million of them came out close."},"airway.credits":{"en":"Close: closer than chance allows, with allowance for so many tests (ozone and asthma: z = {0}; {1} papers in PubMed name both). The airway is drawn after microscope pictures; it is a model, not a patient."},"europe.title":{"en":"Out into the world"},"europe.up":{"en":"{0} countries, {1} to {2}."},"europe.up.say":{"en":"But a web isn't people. So let's go up. A long way up. This is Europe, on that same morning."},"europe.report":{"en":"Factories must report what they release into air and water."},"europe.report.say":{"en":"Factories here have to report what they let out, into the air and into the water. So for every country, we know what stands out."},"europe.italy":{"en":"<b>Italy</b>: endrin, among its releases to water. Close to it in the web: <b>bowel cancer</b>, {0} times western Europe's rate."},"europe.italy.say":{"en":"Take Italy, as one example. Among the things that stand out in what it releases to water is endrin, an insect poison that was banned long ago. In the web, endrin sits close to bowel cancer. And in Italy, bowel cancer is a little more common than in western Europe as a whole."},"europe.proof":{"en":"One case proves nothing."},"europe.proof.say":{"en":"Now, one case proves nothing. Countries differ. In how old people get, in what they eat, in how often they're checked. So it was done for every country."},"europe.most":{"en":"In <b>{0} of {1}</b> countries (air) and <b>{2} of {3}</b> (water), what is close is also more common."},"europe.most.say":{"en":"And in about two out of three, the illnesses close to its chemicals are more common there than the ones far away."},"europe.where":{"en":"A tendency, not a proof. <b>It says where to look.</b>"},"europe.where.say":{"en":"That's a tendency. It's not a proof. The common illnesses are also the best studied ones, and that alone can pull them close. So it doesn't say what made anybody ill. It says where to look."},"europe.credits":{"en":"Italy is an example, picked for its thread: other cancers are as much more common there. The thread is steps in the web, not a way from the water into anyone. Releases: the European Environment Agency's register, as the authors used it. How common an illness is: the Global Burden of Disease study. The height of a thread: the authors' score of a country's releases, weighted by how central their targets are. Earth: NASA Earth Observatory, NOAA."},"dew.title":{"en":"Dew"},"dew.back":{"en":"Back to the table. The coffee is still warm."},"dew.back.say":{"en":"Back to the table. The coffee's still warm."},"dew.web":{"en":"The web was there <b>the whole time</b>."},"dew.web.say":{"en":"And there's the web in the window. It was there the whole time. You can only see it now because of the dew."},"dew.map":{"en":"Thousands of studies, each one a drop."},"dew.map.say":{"en":"That's what this map is. The threads between the things around us were always there. Then came thousands of small studies, each one a drop. And suddenly, you can see them."},"dew.not":{"en":"Not in it: how much, how long, what adds up, and all that <b>nobody has studied yet</b>."},"dew.not.say":{"en":"There's a lot it doesn't know. How much of something you took in. For how long. What happens when it all comes together. And it only knows what somebody has already studied."},"dew.last":{"en":"Not: what are you made of? <b>Who are your neighbours?</b>"},"dew.last.say":{"en":"But once the next new molecule has had its first few tests, we can ask it a better question. Not, what are you made of. But, who are your neighbours?"},"dew.yours":{"en":"Now the web is yours."},"dew.yours.say":{"en":"And now, the web is yours. Go on. Touch it."},"dew.credits":{"en":"Data: the authors' deposit (Zenodo 18793297, CC BY 4.0), built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network, the European Environment Agency and the Global Burden of Disease study. In the web, the hazard score is the NORMAN network's; it rises weakly with a substance's best connected target, and well studied substances have more of both; the four examples there are our pick. Molecules folded with RDKit. The voice is synthetic (Kokoro). Nothing here is medical advice."},"tab.scenes":{"en":"Scenes"},"scene.table":{"en":"The table"},"scene.hall":{"en":"Shelves and threads"},"scene.entry":{"en":"One molecule"},"scene.genome":{"en":"Your genes"},"scene.pair":{"en":"Two strangers"},"scene.clot":{"en":"Blood"},"scene.web":{"en":"The web"},"scene.airway":{"en":"A small airway"},"scene.europe":{"en":"Europe"},"scene.table.about":{"en":"A breakfast, just before sunrise. Blow the candle out, let the molecules rise, let the dew fall."},"scene.hall.about":{"en":"{0} substances: as dust in the light, on the chemist's shelves, or where their threads pull them. Point at one for its name."},"scene.entry.about":{"en":"Benzo[a]pyrene from the burnt toast: into the cell, into the receptor, onto the DNA."},"scene.genome.about":{"en":"Every gene where it lies. Choose whose genes are lit."},"scene.pair.about":{"en":"One pocket, two very different guests."},"scene.clot.about":{"en":"Fibrin threads, red cells, and the brake that heparin ties on."},"scene.web.about":{"en":"{0} proteins on one web, the best connected in the middle. Touch it."},"scene.airway.about":{"en":"From the inside: ozone comes in, the wall swells, the muscle tightens."},"scene.europe.about":{"en":"What the factories of {0} countries report, country by country."},"x.view":{"en":"View"},"x.note":{"en":"What experiments have seen, not advice. Where a protein or a substance stands says whom it is close to, not where it is in you."},"x.clear":{"en":"Clear"},"x.s.miss":{"en":"Nothing here is called \"{0}\"."},"x.s.genes":{"en":"genes touched"},"x.s.links":{"en":"threads"},"x.s.ill":{"en":"illnesses close by"},"x.s.group":{"en":"It belongs with"},"x.s.line":{"en":"{0} genes, {1}"},"kbd.hint":{"en":"Type a name"},"kbd.noun":{"en":"name"},"kbd.tip":{"en":"Point and press to type"},"lbl.airway.muscle":{"en":"Muscle"},"lbl.airway.before":{"en":"Where the wall stood"},"lbl.airway.home":{"en":"Ozone and asthma"},"ctl.airway.view":{"en":"View"},"ctl.airway.v.all":{"en":"The whole piece"},"ctl.airway.v.inside":{"en":"Into it"},"ctl.airway.v.ring":{"en":"The muscle ring"},"ctl.airway.state":{"en":"The airway"},"ctl.airway.s.open":{"en":"Open"},"ctl.airway.s.half":{"en":"Half tight"},"ctl.airway.s.tight":{"en":"Tight"},"ctl.airway.ozone":{"en":"Ozone"},"ctl.airway.o.in":{"en":"Coming in"},"ctl.airway.o.none":{"en":"None"},"lbl.clot.enzyme":{"en":"Thrombin: it spins the threads"},"lbl.clot.heparin":{"en":"Heparin"},"lbl.clot.brake":{"en":"Antithrombin: the brake"},"lbl.clot.gene":{"en":"The gene for antithrombin"},"lbl.clot.new":{"en":"A new substance"},"ctl.clot.view":{"en":"View"},"ctl.clot.v.mesh":{"en":"The clot"},"ctl.clot.v.close":{"en":"Close to it"},"ctl.clot.v.brake":{"en":"The brake"},"ctl.clot.v.gene":{"en":"The gene for it"},"ctl.clot.show":{"en":"Show"},"ctl.clot.cells":{"en":"With red cells"},"ctl.clot.net":{"en":"Only the threads"},"ctl.clot.new":{"en":"With a new substance"},"ctl.clot.brake":{"en":"Heparin"},"ctl.clot.off":{"en":"arriving"},"ctl.clot.on":{"en":"has tied the brake on"},"lbl.ahr":{"en":"<b>AH receptor</b>"},"lbl.hold":{"en":"Its minders: HSP90 and XAP2"},"lbl.arnt":{"en":"<b>ARNT</b>, its partner"},"lbl.gate":{"en":"<b>A pore</b>, a gate into the nucleus"},"lbl.pol":{"en":"<b>RNA polymerase II</b> reads the gene"},"lbl.bap":{"en":"Benzo[a]pyrene"},"entry.view":{"en":"Look at"},"entry.v.skin":{"en":"The skin of the cell"},"entry.v.receptor":{"en":"The AH receptor"},"entry.v.pocket":{"en":"Its pocket"},"entry.v.gate":{"en":"The gate into the nucleus"},"entry.v.dna":{"en":"The grip on the DNA"},"entry.v.gene":{"en":"The gene being read"},"entry.step":{"en":"Which moment"},"entry.w.b":{"en":"After"},"entry.w.a":{"en":"Just before"},"lbl.europe.endrin":{"en":"Endrin"},"lbl.europe.bowel":{"en":"Bowel cancer"},"lbl.europe.drop":{"en":"a short piece of bowel, enlarged"},"lbl.europe.steps":{"en":"Steps in the web,"},"lbl.europe.route":{"en":"not a route"},"lbl.europe.gold":{"en":"gold: what is close is more common there"},"ctl.europe.view":{"en":"View"},"ctl.europe.v.all":{"en":"Europe"},"ctl.europe.v.low":{"en":"From the side"},"ctl.europe.v.italy":{"en":"Italy"},"ctl.europe.v.sun":{"en":"Sunrise"},"ctl.europe.show":{"en":"Show"},"ctl.europe.s.none":{"en":"Only the Earth"},"ctl.europe.s.smoke":{"en":"What is let out"},"ctl.europe.s.all":{"en":"The countries' scores"},"ctl.europe.hour":{"en":"Hour"},"ctl.europe.h.night":{"en":"Night"},"ctl.europe.h.dawn":{"en":"Dawn"},"ctl.europe.h.day":{"en":"Morning"},"tab.find":{"en":"Find"},"ctl.view":{"en":"View"},"ctl.show":{"en":"Show"},"ctl.hall.wall":{"en":"The shelves"},"ctl.hall.net":{"en":"The network"},"ctl.hall.cloud":{"en":"The dust"},"ctl.hall.tone":{"en":"Colours"},"ctl.hall.groups":{"en":"by what they disturb"},"ctl.hall.make":{"en":"by what they are made of"},"ctl.web.whole":{"en":"The whole web"},"ctl.web.hub":{"en":"The middle"},"ctl.web.rim":{"en":"The rim"},"ctl.web.none":{"en":"Nothing"},"ctl.web.harm":{"en":"Where hazard sits"},"ctl.web.p0":{"en":"a group in the middle"},"ctl.web.p1":{"en":"only the hubs"},"ctl.web.p2":{"en":"a corner at the rim"},"ctl.web.p3":{"en":"scattered"},"ctl.web.asthma":{"en":"Asthma and ozone"},"x.f.search":{"en":"Find a substance, a gene or an illness"},"x.f.label":{"en":"Search {0} substances, {1} genes and {2} illnesses"},"x.f.empty":{"en":"Type a name, take one of these, or point at one in the network or on the web."},"x.f.subs":{"en":"Substances"},"x.f.genes":{"en":"Genes"},"x.f.ills":{"en":"Illnesses"},"x.f.sub":{"en":"substance"},"x.f.gene":{"en":"gene"},"x.f.ill":{"en":"illness"},"x.f.geneLine":{"en":"touched by {0} substances"},"x.f.geneLine.one":{"en":"touched by one substance"},"x.f.illLine":{"en":"{0} proteins on the web"},"x.f.illLine.one":{"en":"one protein on the web"},"x.f.dropLine":{"en":"{0} partners"},"x.f.dropLine.one":{"en":"one partner"},"x.f.web":{"en":"What it touches"},"x.f.net":{"en":"Its place among the rest"},"x.f.hits":{"en":"On the web: {0}"},"x.f.like":{"en":"Disturbs the same genes most"},"x.f.touches":{"en":"Touches, best connected first"},"x.f.illsNear":{"en":"Illnesses closest to it on the web, and papers that name both"},"x.f.nearest":{"en":"Substances closest to it on the web, and papers that name both"},"x.f.prots":{"en":"proteins on the web"},"x.f.nearSubs":{"en":"substances close by"},"x.f.touched":{"en":"substances touch it"},"x.f.partners":{"en":"partners"},"x.f.offweb":{"en":"not on the web"},"x.f.by":{"en":"Touched by, among others"},"x.f.close":{"en":"They lie closer together on the web than chance would put them. That is a hint where to look, not a proof."},"x.f.notclose":{"en":"They are not among the closest pairs on this web."},"x.f.z":{"en":"closeness"},"x.f.z.more":{"en":"below 0: closer than chance"},"x.f.cit":{"en":"papers name both"},"x.g.sub":{"en":"The network falls into groups by itself. The {0} largest hold {1} % of all substances."},"x.g.n":{"en":"{0} substances"},"x.g.best":{"en":"Those that touch most genes"},"x.g.all":{"en":"All groups"},"x.g.more":{"en":"and {0} more"},"x.g.note":{"en":"Named after what most of a group's genes do. A group says which genes are disturbed alike, not that its substances do the same to you."},"tab.groups":{"en":"Groups"},"lbl.home":{"en":"<b>CYP1A1</b> on chromosome 15"},"lbl.rasp":{"en":"<b>Raspberry ketone</b>, the smell of raspberries"},"lbl.casp":{"en":"<b>CASP3</b>, the gene"},"lbl.enzyme":{"en":"caspase-3, the enzyme it is the plan of"},"genome.v.all":{"en":"All the chromosomes"},"genome.v.casp":{"en":"One gene: CASP3"},"genome.v.pair":{"en":"Two substances"},"genome.who":{"en":"Whose genes are lit"},"genome.w.bap":{"en":"Benzo[a]pyrene, burnt toast"},"genome.w.caffeine":{"en":"Caffeine"},"genome.w.limonene":{"en":"Limonene, orange peel"},"genome.w.pill":{"en":"The pill beside the plate"},"genome.w.des":{"en":"Diethylstilbestrol"},"genome.w.zea":{"en":"Zearalenone, from a mould"},"genome.w.ozone":{"en":"Ozone"},"genome.w.rasp":{"en":"Raspberry ketone"},"genome.w.none":{"en":"Nobody's"},"genome.view":{"en":"Look at"},"lbl.sugars":{"en":"Sugars"},"lbl.fats":{"en":"Fats"},"lbl.metals":{"en":"Metals, salts, gases"},"lbl.rings":{"en":"Rings joined to rings"},"lbl.hetero":{"en":"Rings with a stranger in them"},"lbl.immune":{"en":"The immune system"},"lbl.fat":{"en":"Handling fat"},"lbl.drugs":{"en":"Clearing out drugs"},"lbl.k0":{"en":"Atrazine"},"lbl.k1":{"en":"Paracetamol"},"lbl.k2":{"en":"Mercury"},"lbl.k3":{"en":"Capsaicin"},"lbl.k4":{"en":"Oestradiol"},"lbl.k5":{"en":"Benzo[a]pyrene"},"lbl.pair.er":{"en":"Oestrogen receptor"},"lbl.pair.des":{"en":"Diethylstilbestrol"},"lbl.pair.zea":{"en":"Zearalenone"},"ctl.pair.view":{"en":"View"},"ctl.pair.v.lock":{"en":"In the lock"},"ctl.pair.v.genes":{"en":"Their genes"},"ctl.pair.v.both":{"en":"Side by side"},"ctl.pair.key":{"en":"In the pocket"},"ctl.pair.none":{"en":"Nothing"},"ctl.pair.des":{"en":"Diethylstilbestrol"},"ctl.pair.zea":{"en":"Zearalenone"},"ctl.pair.show":{"en":"Threads"},"ctl.pair.all":{"en":"to every gene they touch"},"ctl.pair.same":{"en":"the 92 they share"},"ctl.pair.spun":{"en":"spun into one"},"ctl.table.view":{"en":"Look at"},"ctl.table.all":{"en":"The table"},"ctl.table.web":{"en":"The web"},"ctl.table.food":{"en":"The food"},"ctl.table.cup":{"en":"The coffee"},"ctl.table.candle":{"en":"The candle"},"ctl.table.pill":{"en":"The pills"},"ctl.table.light":{"en":"Light"},"ctl.table.dawn":{"en":"Before sunrise"},"ctl.table.lit":{"en":"Candle lit"},"ctl.table.sun":{"en":"Sunrise"},"ctl.table.dew":{"en":"The web"},"ctl.table.dry":{"en":"Dry"},"ctl.table.wet":{"en":"With dew"},"ctl.table.touch":{"en":"Touched"},"ctl.table.give":{"en":"What it hands you"},"ctl.table.none":{"en":"Nothing yet"},"ctl.table.three":{"en":"Three molecules"},"lbl.crocin":{"en":"Crocin"},"lbl.nitrate":{"en":"Potassium nitrate"},"lbl.gaba":{"en":"Gabapentin"},"lbl.pent":{"en":"2,3-Pentanedione"}}};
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
 LOOK.o.t=t;LOOK.o.back=xr?1:Math.max(1,GL.fit||1)*narrowK();LOOK.o.ar=!!xr&&!XR.clear;LOOK.o.linear=!xr&&LENS.step>0;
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
const COLLAB_V=6;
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
const _xrV=[];
function xrAside(v){
 _xrV.length=v.length;for(let i=0;i<v.length;i++)_xrV[i]=v[i];
 for(const n of SET_ORDER){const s=GL.sets[n];if(s.xrTurn&&s.group.visible){_xrV.a=s.uA.value;s.xrTurn(v,_xrV);}}return _xrV;
}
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
 if(xr)xrPlace(xrAside(v),dt);else{applyCamera(v);keepCamera(S,ts);}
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
 if(xr)xrPlace(xrAside(orbit.cur),dt);else{applyCamera(EXV);keepCamera(S,null);}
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
 if(SEND.q.length&&!PACE.one){sendTurn(paced?1e6:8e6);LOAD.ms.push(['Sending to the card',loadMs(t0)]);loadSay();}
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
 loadSay();
 if(more&&!PACE.run)break;
 }
 }catch(err){
 TURN.end=Infinity;if(!(S[LOAD.i]||[])[2])throw err;
 console.error(err);
 $('#nogl').style.display='grid';
 $('#loading').classList.add('gone');
 return;
 }
 TURN.end=Infinity;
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
