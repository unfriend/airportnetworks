// Written by packages/inside/src/build.mjs from src/wings/liver.mjs and packages/dive3/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'liver', make: (function* (O) {
'use strict';
const { FX, GL, HOST, K, NETPROT, NETSHOW, THREE, VIEW, makeKit, netCellsSet, netMapSet, netSmallSet } = O;
const pkgUrl = f => HOST.pkgUrl('dive3', f);
// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3
yield;const SETS = {};
yield;const ALB_EXONS={
 gene:'ALB',gene_id:'ENSG00000163631',assembly:'GRCh38',release:116,chrom:'4',band:'q13.3',strand:1,
 start:73404287,end:73421482,transcript:'ENST00000295897.9',tss:73404287,atg:73404328,cds:[73404328,73420298],aa:609,
 exons:[[73404287,73404406],[73405116,73405173],[73406629,73406761],[73408594,73408805],[73409355,73409487],
 [73410312,73410409],[73411996,73412125],[73413420,73413634],[73415035,73415167],[73416256,73416353],
 [73417531,73417669],[73418088,73418311],[73419507,73419639],[73420254,73420321],[73421092,73421482]],
 seq:{from:-40,focus:40,tata:[10,16],atg:[81,83],s:'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC'},
 src:'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 (expand) and sequence 4:73404247..73404406:1, fetched 2 December 2026',
};
yield;const CHROM_BP=[248956422,242193529,198295559,190214555,181538259,170805979,159345973,145138636,138394717,133797422,
 135086622,133275309,114364328,107043718,101991189,90338345,83257441,80373285,58617616,64444167,46709983,50818468,
 156040895,57227415];
yield;const DIVE_PLACES={Vienna:[48.202,16.3647],Bratislava:[48.15,17.117]};
yield;const FACTS=(()=>{
 const U=true;
 const fmt=n=>String(Math.round(n)).replace(/\B(?=(?:\d{3})+$)/g,',');
 const auto=CHROM_BP.slice(0,22).reduce((s,n)=>s+n,0),X=CHROM_BP[22],Y=CHROM_BP[23];
 const bp2=2*auto+X+Y;
 const RISE=3.4e-10,NUC_REPEAT=200,EARTH=1.2742e7,HELIX=2.0e-9,NUCLEUS=8.0e-6,BALL=0.067;
 const dnaLen=bp2*RISE,nNuc=bp2/NUC_REPEAT,thread=dnaLen*BALL/NUCLEUS;
 const hav=(a,b)=>{const d=Math.PI/180,s1=Math.sin((b[0]-a[0])*d/2),s2=Math.sin((b[1]-a[1])*d/2);return EARTH*Math.asin(Math.sqrt(s1*s1+Math.cos(a[0]*d)*Math.cos(b[0]*d)*s2*s2));};
 const vieBts=hav(DIVE_PLACES.Vienna,DIVE_PLACES.Bratislava);
 const exonic=ALB_EXONS.exons.reduce((s,e)=>s+e[1]-e[0]+1,0);
 return{
 size_earth:{n:EARTH,text:'12,742 km',say:'twelve thousand seven hundred kilometres',src:'mean diameter of the Earth (IUGG mean radius 6,371.0 km; NASA Earth fact sheet)',unchecked:U},
 size_city:{n:3.0e4,text:'about 30 km',say:'thirty kilometres',src:'Vienna, 415 km² (Statistik Austria): about 30 km at its widest, east to west',unchecked:U},
 size_person:{n:1.7,text:'1.7 m',src:'an adult\'s height, rounded',unchecked:U},
 size_liver:{n:0.2,text:'about 20 cm',src:'an adult liver, about 15 to 20 cm across (anatomy texts)',unchecked:U},
 size_lobule:{n:1.0e-3,text:'about 1 mm',say:'about a millimetre',src:'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)'},
 size_hepatocyte:{n:2.5e-5,text:'25 µm',say:'twenty-five thousandths of a millimetre',src:'a hepatocyte, 20 to 30 µm across (histology texts)',unchecked:U},
 size_mito:{n:1.0e-6,text:'1 µm',src:'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)',unchecked:U},
 size_nucleus:{n:NUCLEUS,text:'about 8 µm',say:'less than a hundredth of a millimetre',src:'a hepatocyte nucleus, about 7 to 10 µm (histology texts)',unchecked:U},
 size_helix:{n:HELIX,text:'2 nm',say:'two millionths of a millimetre',src:'B-DNA, about 2 nm wide (Watson and Crick 1953; Drew and Dickerson 1981, PDB 1BNA)'},
 size_region:{n:1.26e6,text:'about 1,300 km',src:'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)',illustrative:true},
 size_park:{n:1.0e3,text:'about 1 km',src:'the stretch of park about the meadow drawn as one level',illustrative:true},
 size_picnic:{n:10,text:'about 10 m',src:'the blanket and the people about it drawn as one level',illustrative:true},
 size_chromatin_view:{n:2.5e-7,text:'about 250 nm',src:'the stretch of chromatin drawn as one level (a sketch)',illustrative:true},
 size_helix_view:{n:1.26e-8,text:'about 13 nm',src:'the stretch of DNA drawn as one level: a nucleosome and the bare promoter',illustrative:true},
 decades:{n:Math.log10(EARTH/HELIX),text:`about ${Math.round(Math.log10(EARTH/HELIX))} powers of ten`,say:'sixteen powers of ten',src:'computed: log10 of the Earth\'s width over the double helix\'s (size_earth / size_helix)'},
 n_people:{n:8.3e9,text:'over 8 billion people',say:'more than eight billion',src:'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026',unchecked:U},
 danube_len:{n:2.85e6,text:'about 2,850 km',src:'the Danube, 2,857 km (ICPDR, the International Commission for the Protection of the Danube River)',unchecked:U},
 danube_countries:{n:10,text:'10 countries',say:'ten countries',src:'Germany, Austria, Slovakia, Hungary, Croatia, Serbia, Romania, Bulgaria, Moldova, Ukraine (ICPDR: more than any other river)',unchecked:U},
 alps_arc:{n:1.2e6,text:'about 1,200 km',src:'the Alps\' arc from Nice to Vienna, about 1,200 km (Britannica)',unchecked:U},
 vie_bts:{n:vieBts,text:`about ${Math.round(vieBts/5e3)*5} km`,src:'computed: the great circle between Vienna\'s and Bratislava\'s centres (Natural Earth\'s populated places)'},
 n_vienna:{n:2.0e6,text:'about 2 million people',say:'two million',src:'Statistik Austria: about 2.0 million (2,028,399 on 1 January 2025)',unchecked:U},
 size_city_area:{n:4.15e8,text:'about 415 km²',src:'Vienna\'s area, 414.9 km² (Statistik Austria)',unchecked:U},
 ring_len:{n:5.3e3,text:'about 5 km',src:'the Ringstrasse round the old town, about 5.3 km (wien.gv.at)',unchecked:U},
 wheel_h:{n:65,text:'about 65 m',say:'sixty-five metres',src:'the Giant Ferris Wheel in the Prater (1897), 64.75 m (wien.gv.at; Wiener Riesenrad)',unchecked:U},
 park_area:{n:6.0e6,text:'about 6 km²',src:'the Prater, about 6 km² (to be checked: wien.gv.at gives the green Prater as about 6 km²)',unchecked:U},
 n_cells_body:{n:3.0e13,text:'about 30 trillion cells',say:'about thirty trillion',src:'Sender, Fuchs and Milo, PLoS Biol 2016, 14:e1002533 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023: about 36 trillion (man), 28 (woman)'},
 share_rbc:{n:0.84,text:'about 84 %',src:'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)',unchecked:U},
 n_organs:{n:80,text:'about 80',src:'a common count of named organs (78 in some lists): a convention that depends on who counts; never spoken',illustrative:true,unchecked:U},
 skin_area:{n:1.8,text:'about 1.8 m²',say:'nearly two square metres',src:'an adult\'s skin, 1.5 to 2 m² (physiology texts)',unchecked:U},
 skin_mass:{n:4,text:'about 4 kg',src:'an adult\'s skin without the fat under it, 3.5 to 5 kg (textbooks vary)',illustrative:true,unchecked:U},
 epidermis:{n:1.0e-4,text:'about 0.1 mm',src:'the epidermis, 0.05 to 1.5 mm, about 0.1 mm over the belly (histology texts)',unchecked:U},
 dermis:{n:2.0e-3,text:'about 2 mm',src:'the dermis, 1 to 4 mm (histology texts)',unchecked:U},
 wall_depth:{n:0.06,text:'about 6 cm',src:'skin to liver under the right ribs in a lean adult (drawn; it varies widely)',illustrative:true,unchecked:U},
 liver_mass:{n:1.5,text:'about 1.5 kg',say:'a kilo and a half',src:'adult liver mass (anatomy texts)',unchecked:U},
 liver_lpm:{n:1.5,text:'about 1.5 litres a minute',say:'a litre and a half',src:'hepatic blood flow, about 1.5 l a minute (Guyton and Hall, Textbook of Medical Physiology)',unchecked:U},
 liver_flow:{n:0.25,text:'about a quarter of the blood the heart pumps',say:'a quarter of the blood your heart pumps',src:'hepatic blood flow, 25 to 30 % of cardiac output (physiology texts)',unchecked:U},
 n_lobules:{n:1.0e5,text:'tens of thousands or more (no agreed count)',src:'lobules in a human liver: 50,000 to 100,000 (Guyton and Hall), near a million by volume; in people the lobule\'s edges are a convention: never spoken',illustrative:true,unchecked:U},
 n_hepatocytes:{n:2.4e11,text:'about 240 billion',say:'around a quarter of a trillion',src:'hepatocytes in an adult liver (Sender, Fuchs and Milo 2016, the table of cell counts)',unchecked:U},
 hair:{n:7.0e-5,text:'about 0.07 mm',src:'a human hair, 0.02 to 0.18 mm, about 0.07 mm typical',unchecked:U},
 eye_limit:{n:1.0e-4,text:'about 0.1 mm',say:'a tenth of a millimetre',src:'the smallest thing the naked eye can make out at reading distance (about one minute of arc at 25 cm: 0.07 to 0.1 mm)',unchecked:U},
 rbc:{n:8.0e-6,text:'about 8 µm (2 µm thick)',src:'a red blood cell, a disc 7 to 8 µm across and about 2 µm thick (haematology texts)',unchecked:U},
 sinusoid:{n:1.0e-5,text:'about 10 µm',src:'a liver sinusoid, 7 to 15 µm wide (histology texts)',unchecked:U},
 n_mito:{n:1700,text:'about 1,000 to 2,000',say:'well over a thousand',src:'mitochondria in a hepatocyte: about 1,700 (Alberts, Molecular Biology of the Cell, the liver cell\'s table)',unchecked:U},
 mito_share:{n:0.22,text:'about a fifth of the cell',src:'mitochondria\'s share of a liver cell\'s volume, 22 % (Alberts, the liver cell\'s table)',unchecked:U},
 nucleus_share:{n:0.06,text:'about 6 % of the cell',src:'the nucleus\'s share of a liver cell\'s volume, 6 % (Alberts, the liver cell\'s table)',unchecked:U},
 n_protein_molecules:{n:1.0e10,text:'about ten billion',say:'billions',src:'protein molecules in a liver cell: about 2 to 4 million per cubic micrometre (Milo 2013, BioEssays 35:1050) times a liver cell\'s volume (illustrative)',illustrative:true,unchecked:U},
 n_pores:{n:3000,text:'a few thousand',say:'a few thousand',src:'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)',unchecked:U},
 pore_w:{n:1.2e-7,text:'about 120 nm',src:'a nuclear pore complex, about 120 nm across (Alberts; Mosalaganti et al. 2022, Science 376:eabm9506)',unchecked:U},
 pore_kinds:{n:30,text:'about 30 kinds of protein',src:'nucleoporins, about 30 kinds (Alberts; Mosalaganti et al. 2022)',unchecked:U},
 envelope_gap:{n:4.0e-8,text:'about 40 nm',src:'the space between the envelope\'s two membranes, 20 to 40 nm (cell biology texts)',unchecked:U},
 light_limit:{n:2.0e-7,text:'about 200 nm',src:'the limit of a light microscope, d = λ / 2NA (Abbe 1873): about 200 nm for visible light',unchecked:U},
 n_chromosomes:{n:46,text:'46',say:'forty-six',src:'the human karyotype'},
 chr4_edge:{n:1,text:'usually near the edge (a tendency)',src:'gene-poor chromosomes tend to the nuclear edge (Croft et al. 1999, J Cell Biol 145:1119; Cremer and Cremer 2001, Nat Rev Genet 2:292); gene-poor chromosomes in general toward the periphery in lymphoblasts and fibroblasts (Boyle et al. 2001, Hum Mol Genet 10:211); chromosome 4, gene-poor, by inference',illustrative:true,unchecked:U},
 chr4_bp:{n:CHROM_BP[3],text:`${fmt(CHROM_BP[3]/1e6)} million letters`,src:`chromosome 4: ${fmt(CHROM_BP[3])} letters (GRCh38, Ensembl 116)`},
 n_bp_diploid:{n:bp2,text:`about ${(bp2/1e9).toFixed(1)} billion letters`,say:'six billion',src:'computed: the reference genome\'s chromosomes 1 to 22 twice, X and Y once (GRCh38, Ensembl 116)'},
 dna_length:{n:dnaLen,text:`about ${Math.round(dnaLen)} m`,say:'two metres',src:'computed: n_bp_diploid letters at 0.34 nm each (dna_rise)'},
 tennis_ball:{n:BALL,text:'about 6.7 cm',src:'a tennis ball, 6.54 to 6.86 cm (ITF Rules of Tennis, appendix I)',unchecked:U},
 thread_ball:{n:thread,text:`about ${Math.round(thread/1e3)} km of thread in a tennis ball`,say:'well over ten kilometres of fine thread',src:'computed: dna_length scaled by a tennis ball over the nucleus (tennis_ball / size_nucleus); Alberts\' image, with its own sizes, says about 40 km',illustrative:true},
 loops_n:{n:1.0e4,text:'about 10,000 loops',say:'about ten thousand',src:'loops anchored by CTCF in a human cell, about 10,000 (Rao et al. 2014, Cell 159:1665)',unchecked:U},
 loop_bp:{n:1.85e5,text:'about 185,000 letters',src:'a loop\'s median length, 185 kb (Rao et al. 2014)',unchecked:U},
 tad_bp:{n:1.0e6,text:'100,000 to a million letters',src:'a topologically associating domain, 100 kb to 1 Mb (Dixon et al. 2012, Nature 485:376)',unchecked:U},
 n_nucleosomes:{n:nNuc,text:`about ${Math.round(nNuc/1e6)} million`,say:'about thirty million',src:'computed: n_bp_diploid letters at one nucleosome per about 200 (a repeat of 147 wrapped and about 50 of linker)',illustrative:true},
 nuc_bp:{n:147,text:'147 letters',src:'DNA wrapped round one nucleosome (Luger et al. 1997, Nature 389:251, PDB 1AOI)'},
 nuc_turns:{n:1.65,text:'1.65 turns',say:'not quite twice',src:'DNA round one nucleosome: about 1.65 left-handed turns (Luger et al. 1997)'},
 nuc_w:{n:1.1e-8,text:'about 11 nm',src:'a nucleosome, about 11 nm across (Luger et al. 1997)'},
 nuc_h:{n:5.7e-9,text:'about 6 nm',src:'a nucleosome, about 5.7 nm high (Luger et al. 1997)'},
 dna_rise:{n:RISE,text:'0.34 nm a letter',src:'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)',unchecked:U},
 dna_bp_turn:{n:10.5,text:'10.5 letters a turn',src:'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979, PNAS 76:200)'},
 groove_major:{n:2.2e-9,text:'about 2.2 nm',src:'B-DNA\'s major groove, about 2.2 nm wide (structure texts)',unchecked:U},
 groove_minor:{n:1.2e-9,text:'about 1.2 nm',src:'B-DNA\'s minor groove, about 1.2 nm wide (structure texts)',unchecked:U},
 alb_plasma:{n:0.5,text:'about half the protein in blood plasma',src:'albumin, about 35 to 50 g/l, about half of plasma protein (Levitt and Levitt 2016, Int J Gen Med 9:229)',unchecked:U},
 alb_daily:{n:12.5,text:'10 to 15 g a day',src:'albumin made by the liver each day (Levitt and Levitt 2016)',unchecked:U},
 alb_exons:{n:ALB_EXONS.exons.length,text:`${ALB_EXONS.exons.length} exons`,src:`ALB's canonical transcript ${ALB_EXONS.transcript} (Ensembl ${ALB_EXONS.release}, ${ALB_EXONS.assembly})`},
 alb_mrna:{n:exonic,text:`${fmt(exonic)} letters`,src:`the exons of ${ALB_EXONS.transcript} joined (Ensembl ${ALB_EXONS.release})`},
 alb_aa:{n:ALB_EXONS.aa,text:`${ALB_EXONS.aa} amino acids`,src:`preproalbumin, ${ALB_EXONS.transcript}'s protein (Ensembl ${ALB_EXONS.release}); the mature albumin is 585`},
 alb_gene_len:{n:ALB_EXONS.end-ALB_EXONS.start+1,text:`${fmt(ALB_EXONS.end-ALB_EXONS.start+1)} letters`,src:`ALB from its start to its end (${ALB_EXONS.transcript}, Ensembl ${ALB_EXONS.release})`},
 };
})();
yield;const DIVE_BANDS=[
 {key:'earth',name:'The Earth',z0:7.3,z1:6.0,t0:0,t1:20,set:'globe'},
 {key:'river',name:'A river in Europe',z0:6.0,z1:4.6,t0:20,t1:33.5,set:'region'},
 {key:'city',name:'The city',z0:4.6,z1:3.0,t0:33.5,t1:51,set:'city'},
 {key:'park',name:'A park, one person',z0:3.0,z1:0.3,t0:51,t1:73.5,set:'park'},
 {key:'skin',name:'Through the skin',z0:0.3,z1:-1.0,t0:73.5,t1:93,set:'body'},
 {key:'liver',name:'The liver',z0:-1.0,z1:-2.0,t0:93,t1:109.5,set:'liver'},
 {key:'lobules',name:'Lobules',z0:-2.0,z1:-3.4,t0:109.5,t1:128.5,set:'lobule'},
 {key:'cells',name:'Among the cells',z0:-3.4,z1:-4.5,t0:128.5,t1:145.5,set:'lobule'},
 {key:'cell',name:'Inside one cell',z0:-4.5,z1:-5.3,t0:145.5,t1:163.5,set:'cell'},
 {key:'nucleus',name:'The nucleus',z0:-5.3,z1:-6.6,t0:163.5,t1:188,set:'nucleus'},
 {key:'chromatin',name:'Chromatin',z0:-6.6,z1:-7.6,t0:188,t1:208,set:'chromatin'},
 {key:'helix',name:'The double helix',z0:-7.6,z1:-8.4,t0:208,t1:232.5,set:'helix'},
];
yield;const DIVE_RATE={min:0.03,max:0.15,acc:0.02,accEnd:0.04,end:3,slope:0.08};
yield;const DIVE_CHAIN=['liver','lobule','cell','nucleus','chromatin','helix'];
const DIVE_REF='liver';
yield;const DIVE_LKEY={globe:'size_earth',region:'size_region',city:'size_city',park:'size_park',picnic:'size_picnic',
 body:'size_person',liver:'size_liver',lobule:'size_lobule',cell:'size_hepatocyte',nucleus:'size_nucleus',
 chromatin:'size_chromatin_view',helix:'size_helix_view'};
const ZF=k=>{const f=FACTS[k];return f&&isFinite(f.n)&&f.n>0?f.n:1;};
const ZL=k=>Math.log10(ZF(k));
function diveClock(B){
 const n=B.length,D=B.map(b=>b.t1-b.t0),d=B.map(b=>b.z0-b.z1),c=0.5-1/Math.PI,E=DIVE_RATE.end;
 let h=new Array(Math.max(0,n-1)).fill(2),r=d.map((x,i)=>x/D[i]);
 for(let it=0;it<60;it++){
 const a=[],b=[],cc=[];
 for(let i=0;i<n;i++){
 const hL=i>0?h[i-1]:0,hR=i<n-1?h[i]:0;
 a[i]=c*hL;cc[i]=c*hR;
 b[i]=D[i]-c*hL-c*hR-(i===0?E/2:0)-(i===n-1?E/2:0);
 }
 const cp=[],dp=[];
 for(let i=0;i<n;i++){
 const m=b[i]-(i?a[i]*cp[i-1]:0);
 cp[i]=cc[i]/m;dp[i]=(d[i]-(i?a[i]*dp[i-1]:0))/m;
 }
 const nr=new Array(n);
 for(let i=n-1;i>=0;i--)nr[i]=dp[i]-(i<n-1?cp[i]*nr[i+1]:0);
 const nh=h.map((_,i)=>Math.max(2,Math.abs(nr[i+1]-nr[i])*Math.PI/DIVE_RATE.slope));
 const moved=nh.reduce((m,x,i)=>Math.max(m,Math.abs(x-h[i])),0);
 r=nr;h=nh;
 if(moved<1e-13)break;
 }
 const P=[],T=B[n-1].t1;
 const piece=(t0,w,r0,r1)=>{if(w>0)P.push({t0,w,r0,r1,z0:0});};
 let t=B[0].t0;
 piece(t,E,0,r[0]);t+=E;
 for(let i=0;i<n;i++){
 const end=i<n-1?B[i].t1-h[i]:T-E;
 piece(t,end-t,r[i],r[i]);t=end;
 if(i<n-1){piece(t,2*h[i],r[i],r[i+1]);t+=2*h[i];}
 }
 piece(t,E,r[n-1],0);
 let z=B[0].z0;
 for(const p of P){p.z0=z;z-=diveInt(p,p.w);}
 return{P,T,r,h,z0:B[0].z0,z1:z,bands:B};
}
const diveInt=(p,s)=>p.r0*s+(p.r1-p.r0)*(s/2-p.w/(2*Math.PI)*Math.sin(Math.PI*s/p.w));
const diveR=(p,s)=>p.r0+(p.r1-p.r0)*(1-Math.cos(Math.PI*s/p.w))/2;
function divePiece(C,t){
 const P=C.P;
 let lo=0,hi=P.length-1;
 while(lo<hi){const m=(lo+hi+1)>>1;if(P[m].t0<=t)lo=m;else hi=m-1;}
 return P[lo];
}
yield;let DIVE_CLOCK=diveClock(DIVE_BANDS);
function diveZ(t,C=DIVE_CLOCK){
 if(!(t>0))return C.z0;
 if(t>=C.T)return C.z1;
 const p=divePiece(C,t);
 return p.z0-diveInt(p,Math.min(t-p.t0,p.w));
}
function diveRate(t,C=DIVE_CLOCK){
 if(!(t>0)||t>=C.T)return 0;
 const p=divePiece(C,t);
 return diveR(p,Math.min(t-p.t0,p.w));
}
function diveTAt(z,C=DIVE_CLOCK){
 let a=0,b=C.T;
 if(z>=C.z0)return 0;
 if(z<=C.z1)return C.T;
 for(let i=0;i<60;i++){const m=(a+b)/2;if(diveZ(m,C)>z)a=m;else b=m;}
 return(a+b)/2;
}
const diveAz=Z=>8*(7.3-Z);
yield;const DIVE_SWING={turn:-32,tilt:-28,lean:10,from:-7.15,to:-8.1};
const diveSwing=Z=>{const x=Math.min(1,Math.max(0,(DIVE_SWING.from-Z)/(DIVE_SWING.from-DIVE_SWING.to)));return x*x*x*(x*(6*x-15)+10);};
const dqMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
 a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const dqInv=q=>{const n=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3];return[-q[0]/n,-q[1]/n,-q[2]/n,q[3]/n];};
function dqRot(q,v){
 const[x,y,z,w]=q,ix=w*v[0]+y*v[2]-z*v[1],iy=w*v[1]+z*v[0]-x*v[2],iz=w*v[2]+x*v[1]-y*v[0],iw=-x*v[0]-y*v[1]-z*v[2];
 return[ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x];
}
function dqBasis(X,Y,Z){
 const m00=X[0],m01=Y[0],m02=Z[0],m10=X[1],m11=Y[1],m12=Z[1],m20=X[2],m21=Y[2],m22=Z[2],tr=m00+m11+m22;
 if(tr>0){const s=0.5/Math.sqrt(tr+1);return[(m21-m12)*s,(m02-m20)*s,(m10-m01)*s,0.25/s];}
 if(m00>m11&&m00>m22){const s=2*Math.sqrt(1+m00-m11-m22);return[0.25*s,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s];}
 if(m11>m22){const s=2*Math.sqrt(1+m11-m00-m22);return[(m01+m10)/s,0.25*s,(m12+m21)/s,(m02-m20)/s];}
 const s=2*Math.sqrt(1+m22-m00-m11);return[(m02+m20)/s,(m12+m21)/s,0.25*s,(m10-m01)/s];
}
function diveFrames(S){
 const C=DIVE_CHAIN,n=C.length,F={},Qg={},Q={};
 let f=S[C[n-1]].child.at.slice();
 F[C[n-1]]=f;
 for(let i=n-2;i>=0;i--){
 const p=S[C[i]],ch=p.child,k=Math.pow(10,S[C[i+1]].L-p.L),v=dqRot(ch.q||[0,0,0,1],f);
 f=[ch.at[0]+k*v[0],ch.at[1]+k*v[1],ch.at[2]+k*v[2]];
 F[C[i]]=f;
 }
 Qg[C[0]]=[0,0,0,1];
 for(let i=1;i<n;i++)Qg[C[i]]=dqMul(Qg[C[i-1]],S[C[i-1]].child.q||[0,0,0,1]);
 const ri=dqInv(Qg[DIVE_REF]||Qg[C[0]]);
 for(const k of C)Q[k]=dqMul(ri,Qg[k]);
 return{F,Q};
}
yield;const DIVE_R=[[Math.SQRT1_2,-Math.SQRT1_2,0],[0,0,1],[-Math.SQRT1_2,-Math.SQRT1_2,0]];
const diveRotP=v=>DIVE_R.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const diveBodyO=()=>PL.body.blanketTop-PL.geo.bodyGy*ZF('size_person')/2;
const diveToBody=p=>diveRotP([p[0],p[1],p[2]-diveBodyO()]).map(v=>v/(ZF('size_person')/2));
const DIVE_AXES=()=>(typeof PL.geo.axes==='function'?PL.geo.axes():PL.geo.axes);
yield;const DIVE_CHILD={
 globe(k){const{V,E,N}=DIVE_AXES(),g=PL.geo.gy;return{at:V.map(x=>x*(1-g*k)),q:dqBasis(E,V,N.map(x=>-x))};},
 region:k=>({at:[0,PL.geo.gy-PL.geo.gy*k,0]}),
 city(k){const s=PL.geo.city(PL.geo.spot[0],PL.geo.spot[1]);return{at:[s[0],PL.geo.gy-PL.geo.gy*k,s[2]]};},
 park:k=>({at:[0,PL.geo.gy-PL.geo.gy*k,0]}),
 picnic(k){const b=PL.geo.blanket,bt=Array.isArray(b)?b[2]:(b&&b.thick)||0.012;return{at:[0,PL.geo.gy+bt/(ZF('size_picnic')/2)-PL.geo.bodyGy*k,0]};},
 body:()=>({at:diveToBody(PL.body.C),r:PL.body.Rd/(ZF('size_liver')/2)}),
 liver:()=>({at:diveRotP([0,1,2].map(i=>PL.body.lobule0[i]-PL.body.C[i])).map(v=>v/(ZF('size_liver')/2))}),
 lobule:()=>({at:[0.68,0.64,0]}),
 cell:()=>({at:[0,0.42,0]}),
 nucleus(k){const F=PL.nuc.DNUC.Fn;return{at:[F[0],F[1]-PL.nuc.DNUC.fy*k,F[2]]};},
 chromatin:k=>({at:[0,PL.nuc.DNUC.fy-PL.nuc.DNUC.fy*k,0]}),
 helix:()=>({at:[0,PL.nuc.DNUC.fy,0]}),
};
function diveChild(key){
 const i=DIVE_CHAIN.indexOf(key),next=DIVE_CHAIN[i+1],k=next?Math.pow(10,ZL(DIVE_LKEY[next])-ZL(DIVE_LKEY[key])):1;
 return Object.assign({q:[0,0,0,1]},DIVE_CHILD[key](k));
}
function diveKit(K){D3.u.uPx=K.U.uPx;D3.u.uTime=K.U.uTime;K.U=D3.u;return K;}
yield;const DIVE={
 get u(){return D3.u;},
 z:7.3,root:null,sets:null,F:null,Q:null,E:90,az:0,xr:false,ar:false,sur:{on:false},far:12/0.36,air:400,
 seat:{ahead:1.2,below:0.7,m:0.36,page:3.5},eye:[0,0,1],bg:null,light:{az:0,xr:false,ar:false,linear:false,eye:null,near:.05,far:50},
};
DIVE.light.eye=Object.assign([0,0,3.5],{x:0,y:0,z:3.5});
function diveSetup(K,sets,root){
 DIVE.sets=sets;DIVE.root=root;
 const fr=diveFrames(sets);
 DIVE.F=fr.F;DIVE.Q=fr.Q;
 for(const k of DIVE_CHAIN){const s=sets[k];s.F=fr.F[k];s.group.position.set(0,0,0);s.group.quaternion.set(...fr.Q[k]);}
 return fr;
}
function*diveOf(v){return v&&typeof v.next==='function'?yield*v:v;}
function*diveMats(name,make){const M=[];for(let l=0;l<FORMS.levels(name);l++){M.push(make(l));yield;}return l=>M[l];}
function*diveLean(...all){
 const M=new Set(),add=m=>{if(m&&m.isMaterial)M.add(m);};
 for(const x of all)if(Array.isArray(x))x.forEach(add);else if(x)x.traverse(o=>{if(D3.hook)D3.hook(o);[].concat(o.material,(o.userData&&o.userData.alt)||[]).forEach(add);});
 if(D3.lean)for(const m of M){while(D3.lean(m))yield;yield;}
}
function divePx(set,s){
 const px=D3.u.uPx;
 if(!px)return;
 if(!set.dpx){set.dpx={value:px.value};set.dpxN=-1;}
 if(set.dpxN!==set.mats.length){for(const m of set.mats)if(m.uniforms&&m.uniforms.uPx===px)m.uniforms.uPx=set.dpx;set.dpxN=set.mats.length;}
 set.dpx.value=px.value*s;
}
const DIVE_PX=370;
function diveOn(i,Z){
 const s=DIVE.sets[DIVE_CHAIN[i]],lf=s.L-Z;
 if(s.drawn)return!!s.drawn(Z);
 const n=DIVE.sets[DIVE_CHAIN[i+1]];
 return lf>=Math.log10(8/(2*DIVE_PX))&&(!n||lf<=Math.log10(DIVE.far)+s.L-n.L+0.3);
}
function diveDiscCover(c,rho,v=1){
 if(rho<=0)return 0;
 if(c+v<=rho)return 1;
 if(c+rho<=v)return(rho*rho)/(v*v);
 if(c>=rho+v)return 0;
 const a=rho*rho*Math.acos(clampD((c*c+rho*rho-v*v)/(2*c*rho)))+v*v*Math.acos(clampD((c*c+v*v-rho*rho)/(2*c*v)))
 -0.5*Math.sqrt(Math.max(0,(-c+rho+v)*(c+rho-v)*(c-rho+v)*(c+rho+v)));
 return a/(Math.PI*v*v);
}
const clampD=x=>(x<-1?-1:x>1?1:x);
yield;const PL=(function(){
const PL_DATA={
lob:{seed:1,get seeds(){return FORMS.table('places.lob.seeds');},get corners(){return FORMS.table('places.lob.corners');},get plans(){return FORMS.table('places.lob.plans');},get vessels(){return FORMS.table('places.lob.vessels');},get veins(){return FORMS.table('places.lob.veins');},get lines(){return FORMS.table('places.lob.lines');},get links(){return FORMS.table('places.lob.links');},get cells(){return FORMS.table('places.lob.cells');}},
world:{get danube(){return FORMS.table('places.world.danube');},get ring(){return FORMS.table('places.world.ring');},quay:[-1790,109.4,-1787.7,105.9,-1736,29.2,-1683.7,-52,-1627.8,-136.5,-1560,-206.6,-1491.6,-241.3,-1427.3,-257.7,-1368.4,-271.5,-1309.8,-286.7,-1252.2,-300.7,-1199.4,-317.6,-1149.1,-340.9,-1097.7,-369.4,-1044.4,-399.5,-991.3,-427.6,-940.6,-454.9,-891.6,-485.6,-830.9,-534.2,-807.9,-554.9],get canal(){return FORMS.table('places.world.canal');},avenue:[26.6,166.8,3637,-1932.2],get town(){return FORMS.table('places.world.town');}},
thread:{s0:-327,get p(){return FORMS.table('places.thread.p');},spools:[{"at":[21.465,-0.3698,2.3726],"q":[0.174541,-0.3984275,0.6288216,0.6444955],"s0":50,"s1":197,"back":false},{"at":[-40.3776,-16.3331,3.9728],"q":[-0.4373565,-0.6002255,-0.2239339,0.6311119],"s0":-267,"s1":-120,"back":true}],crystal:{"pdb":"1KX5","centre":[46.2115,91.7569,6.2597],"axis":[-0.1197836,0.1206463,0.9854422],"radius":41.6389,"letters":147},reader:{"at":[-0.75,0,-19.4],"from":197,"letters":65,"minBend":17,"s":[262,300],"middle":281,"dir":[-0.804042,-0.187629,-0.564191]}},
};
const PL=(()=>{
 const{min,max,abs,hypot,cos,sin,sqrt,floor,round,pow,PI,SQRT1_2}=Math,RAD=PI/180;
 const clamp=(x,a,b)=>(x<a?a:x>b?b:x),soft=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const once=f=>{let v;return()=>(v===undefined?(v=f()):v);};
 const DATA=once(()=>(typeof PL_DATA!=='undefined'?PL_DATA:require('./places-data.js').PL_DATA));
 const v3={
 add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>hypot(a[0],a[1],a[2]),norm:a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},
 };
 const{add,sub,mul,dot,cross,len,norm}=v3;
 const pairs=(a,k=1,n=2)=>{const o=[];for(let i=0;i<a.length;i+=n){const p=[];for(let m=0;m<n;m++)p.push(a[i+m]*k);o.push(p);}return o;};
 const EARTH=12742000,REGION=1.26e6,CITY=3.0e4,REF=[48.202,16.3647],SPOT=[48.21550,16.39464],gy=0.8;
 const unit=(lat,lon)=>{const p=lat*RAD,l=lon*RAD;return[cos(p)*sin(l),sin(p),cos(p)*cos(l)];};
 const local=(lat,lon)=>{
 const Rk=EARTH/2000,p0=REF[0]*RAD,p=lat*RAD,dl=(lon-REF[1])*RAD,c=Math.acos(clamp(sin(p0)*sin(p)+cos(p0)*cos(p)*cos(dl),-1,1)),k=c<1e-12?1:c/sin(c);
 return[Rk*k*cos(p)*sin(dl),Rk*k*(cos(p0)*sin(p)-sin(p0)*cos(p)*cos(dl))];
 };
 const latlon=(e,n)=>{
 const Rk=EARTH/2000,p0=REF[0]*RAD,c=hypot(e,n)/Rk;if(c<1e-12)return REF.slice();
 const p=Math.asin(cos(c)*sin(p0)+n*sin(c)*cos(p0)/(c*Rk));
 return[p/RAD,REF[1]+Math.atan2(e*sin(c),c*Rk*cos(p0)*cos(c)-n*sin(p0)*sin(c))/RAD];
 };
 const axes=once(()=>{const lo=REF[1]*RAD,la=REF[0]*RAD;return{V:unit(REF[0],REF[1]),E:[cos(lo),0,-sin(lo)],N:[-sin(la)*sin(lo),cos(la),-sin(la)*cos(lo)]};});
 const geo={
 ref:REF,spot:SPOT,wheel:[48.2166,16.3958],wheelAxle:215,ringC:[48.2088,16.3690],blanket:[2.0,1.6,0.012],head:315,bodyGy:0.5,gy,cityGy:gy,
 axes,unit,local,latlon,
 region:d=>{const{V,E,N}=axes(),Re=EARTH/REGION;return[Re*dot(d,E),gy-Re+Re*dot(d,V),-Re*dot(d,N)];},
 city:(lat,lon)=>{const en=local(lat,lon),u=CITY/2000;return[en[0]/u,gy,-en[1]/u];},
 };
 const spotKm=once(()=>local(SPOT[0],SPOT[1]));
 const metres=(lat,lon)=>{const a=local(lat,lon),b=spotKm();return[(a[0]-b[0])*1000,(a[1]-b[1])*1000];};
 const place=(e,n)=>{const b=spotKm();return latlon(b[0]+e/1000,b[1]+n/1000);};
 const PLAIN=160,FLAT=[4500,7000];let G=null;
 const ground=(e,n)=>{
 const r=hypot(e,n);if(!G||r<=FLAT[0])return 0;
 const m=G.n-1,k=m/(2*G.half),x=clamp((e+G.half)*k,0,m),y=clamp((n+G.half)*k,0,m),i=min(m-1,floor(x)),j=min(m-1,floor(y)),a=x-i,b=y-j,o=j*G.n+i,h=G.h;
 return((h[o]*(1-a)+h[o+1]*a)*(1-b)+(h[o+G.n]*(1-a)+h[o+G.n+1]*a)*b-PLAIN)*soft((r-FLAT[0])/(FLAT[1]-FLAT[0]));
 };
 const W=once(()=>DATA().world),LANE={bearing:[145,215],r:60,high:0.35};
 const danube=once(()=>pairs(W().danube).map(p=>[p[0],p[1],175]));
 const RING=[[-1745,122],[-2398,-200],[-2501,-478],[-2642,-801],[-2568,-1145],[-2272,-1279],[-1916,-1445],[-1456,-1634],[-1197,-1279],[-1085,-967],[-848,-667],[-819,-423]];
 const ring=once(()=>({half:28.5,points:RING,line:pairs(W().ring),quay:pairs(W().quay),quayHalf:12}));
 const canal=once(()=>({half:30,points:pairs(W().canal)}));
 const avenue=once(()=>{const p=pairs(W().avenue),a=p[0],b=p[p.length-1];return{from:150,points:p,half:9,off:13,step:9,bearing:Math.atan2(b[0]-a[0],b[1]-a[1])/RAD,long:hypot(b[0]-a[0],b[1]-a[1])};});
 const town=once(()=>{const w=W(),o={};for(const k in w.town){const v=w.town[k];o[k]=Array.isArray(v[0])?v.map(q=>pairs(q)):k==='meadows'?pairs(v,1,3):k==='parks'?pairs(v,1,4):k==='fair'?v:pairs(v);}return o;});
 const STATIONS=[[1.46,.056,-.015,-.112],[1.386,.120,.052,-.120],[1.33,.134,.085,-.125],[1.238,.134,.104,-.125],[1.20,.137,.113,-.118],[1.122,.143,.124,-.100],
 [1.029,.143,.095,-.102],[.985,.150,.088,-.112],[.90,.166,.078,-.125],[.83,.160,.050,-.120]];
 const exponent=h=>(h>1.09?2.6:h<1.03?2.2:2.2+0.4*(h-1.03)/0.06),ah=(a,h,z)=>[a+0.030,h-0.877,z];
 const FO=[-0.0330,0.2450,0.0857],C=[-0.0330,0.2450,0.0217],RD=0.070,UB=0.85,O=[0,0,-0.55];
 const skin=(x,y)=>{
 const h=y+.877,a=x-.030,T=STATIONS;let i=0;while(i<T.length-2&&h<T[i+1][0])i++;
 const f=soft((T[i][0]-h)/(T[i][0]-T[i+1][0])),v=k=>T[i][k]+(T[i+1][k]-T[i][k])*f,w=v(1),fr=v(2),b=v(3),q=abs(a)/w,n=exponent(h);
 return q<1?(fr+b)/2+(fr-b)/2*pow(1-pow(q,n),1/n):NaN;
 };
 const rot=v=>[SQRT1_2*(v[0]-v[1]),v[2],-SQRT1_2*(v[0]+v[1])],unrot=v=>[SQRT1_2*(v[0]-v[2]),-SQRT1_2*(v[0]+v[2]),v[1]];
 const LIFT={
 seat:[[-.5,0,0,0],[-.676,-21,.5,-6.3],[-.967,-36.6,.8,-11.3],[-1.181,-39.6,1.6,-5.9],[-1.327,-31.7,0,1.6],[-1.378,-24.1,6.1,.7],[-1.419,-25.3,19.2,.5],[-1.533,-29.6,46.1,1.1],[-1.751,-34.2,51,1.9],[-1.86,-35.2,51.8,2.1]],
 page:[[-.5,0,0,0],[-.7,-13.1,1.7,-2],[-.824,-26.1,5.4,-3.8],[-.905,-33.9,10.2,-3.5],[-1.031,-49,25.6,-4.7],[-1.093,-52.4,33.5,.2],[-1.27,-61.1,46.7,3.9],[-1.427,-63.4,53.3,0],[-1.5,-61,53.7,0],[-1.85,-57,47.7,-3]],
 };
 for(const T of Object.values(LIFT))T.slope=T.map((r,i)=>[1,2,3].map(k=>{if(!i||i===T.length-1)return 0;const a=T[i-1],b=T[i+1],h=r[0]-a[0],g=b[0]-r[0],d=(r[k]-a[k])/h,e=(b[k]-r[k])/g;return d*e<=0?0:3*(h+g)/((2*g+h)/d+(g+2*h)/e);}));
 const lift=(Z,seat,out)=>{
 const T=seat?LIFT.seat:LIFT.page,n=T.length;let i=0;while(i<n-2&&Z<T[i+1][0])i++;const a=T[i],b=T[i+1],h=b[0]-a[0],t=clamp((Z-a[0])/h,0,1),t2=t*t,t3=t2*t,p=T.slope[i],q=T.slope[i+1];
 for(let k=0;k<3;k++)out[k]=a[k+1]*(2*t3-3*t2+1)+h*p[k]*(t3-2*t2+t)+b[k+1]*(3*t2-2*t3)+h*q[k]*(t3-t2);return out;
 };
 const body={
 lift,ah,Fo:FO,C,Rd:RD,lobule0:FO,blanketTop:-0.125,unit:UB,O,
 dome:{r:RD,exact:0.032,ease:0.050,top:0.0917},
 stations:STATIONS,exponent,skin,
 joints:{
 right:{shoulder:[-.172,1.370,-.045],elbow:[-.240,1.053,-.070],wrist:[-.275,.800,-.085],hip:[-.088,.877,-.030],knee:[-.115,.470,-.045],ankle:[-.135,.070,-.075]},
 left:{shoulder:[.165,1.385,-.040],elbow:[.400,1.605,-.075],wrist:[.165,1.700,-.085],hip:[.088,.877,-.030],knee:[.235,.500,-.070],ankle:[.175,.107,-.085]},
 },
 head:{ears:[0,1.572,.030],turnRight:35,chinDown:18},
 rot,unrot,toBody:p=>mul(rot(sub(p,O)),1/UB),fromBody:p=>add(mul(unrot(p),UB),O),
 fromFocus:p=>rot(sub(p,FO)),
 };
 const GAP=.35e-6,ROUND=2.2e-6,PLATE=14.07e-6,OWN_Z=19.07e-6;
 const L=once(()=>DATA().lob),corners=once(()=>pairs(L().corners,1e-7)),seeds=once(()=>pairs(L().seeds,1e-7));
 const cells=once(()=>pairs(L().cells,1e-8,3).map((c,i)=>(i?[c[0],c[1],round(c[2]*1e8)]:[-2.88e-6,0,round(c[2]*1e8)])));
 const cut=(Q,nx,nz,c,tag)=>{
 const o=[],n=Q.length;
 for(let k=0;k<n;k++){
 const a=Q[k],b=Q[(k+1)%n],fa=a.x*nx+a.z*nz-c,fb=b.x*nx+b.z*nz-c;
 if(fa<=0)o.push(a);
 if(fa*fb<0){const t=fa/(fa-fb),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;o.push(fa<=0?{x,z,i:a.o,o:tag}:{x,z,i:tag,o:a.o});}
 }
 return o;
 };
 const middle3=(a,b,c)=>{
 const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1])),q=p=>p[0]*p[0]+p[1]*p[1];
 return[(q(a)*(b[1]-c[1])+q(b)*(c[1]-a[1])+q(c)*(a[1]-b[1]))/d,(q(a)*(c[0]-b[0])+q(b)*(a[0]-c[0])+q(c)*(b[0]-a[0]))/d];
 };
 const cell=(i,half=Infinity)=>{
 const S=cells(),s=S[i],far=2.7e-4,E=1.3e-4;let Q=[[-E,-E],[E,-E],[E,E],[-E,E]].map((p,k)=>({x:s[0]+p[0],z:s[1]+p[1],i:-99,o:-99}));
 for(let j=0;j<S.length;j++){const q=S[j],dx=q[0]-s[0],dz=q[1]-s[1];if(j!==i&&dx*dx+dz*dz<far*far)Q=cut(Q,dx,dz,(q[0]*q[0]+q[1]*q[1]-s[0]*s[0]-s[1]*s[1])/2,j);}
 if(half<1){Q=cut(Q,0,1,half,-2);Q=cut(Q,0,-1,half,-3);}
 const P=plan(0),turn=P.reduce((q,a,k)=>{const b=P[(k+1)%P.length];return q+a[0]*b[1]-b[0]*a[1];},0)>0?1:-1;
 P.forEach((a,k)=>{const b=P[(k+1)%P.length],nx=(b[1]-a[1])*turn,nz=-(b[0]-a[0])*turn;Q=cut(Q,nx,nz,nx*a[0]+nz*a[1],-4-k);});
 return Q.map(v=>{
 if(v.i>=0&&v.o>=0)return middle3(...[i,v.i,v.o].sort((a,b)=>a-b).map(k=>S[k]));
 const side=min(v.i,v.o);
 if((side===-2||side===-3)&&max(v.i,v.o)>=0){
 const[a,b]=[i,max(v.i,v.o)].sort((p,q)=>p-q).map(k=>S[k]),z=side===-2?half:-half;
 return[((b[0]*b[0]+b[1]*b[1]-a[0]*a[0]-a[1]*a[1])/2-z*(b[1]-a[1]))/(b[0]-a[0]),z];
 }
 return[v.x,v.z];
 });
 };
 const rounded=(P,inset,r,steps=5)=>{
 const turn=P.reduce((q,a,k)=>{const b=P[(k+1)%P.length];return q+a[0]*b[1]-b[0]*a[1];},0)>0?1:-1,N=P.map((a,k)=>{const b=P[(k+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l*turn,-(b[0]-a[0])/l*turn];});
 let Q=P.map((p,k)=>({x:p[0],z:p[1],i:(k+P.length-1)%P.length,o:k}));N.forEach((n,k)=>{Q=cut(Q,n[0],n[1],n[0]*P[k][0]+n[1]*P[k][1]-inset-r,k);});
 const out=[];Q.forEach(v=>{
 const a=N[v.i],b=N[v.o],t=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]);
 for(let m=0;m<=steps;m++){const q=t*m/steps,c=cos(q),s=sin(q);out.push([v.x+r*(a[0]*c-a[1]*s),v.z+r*(a[0]*s+a[1]*c)]);}
 });
 return out;
 };
 const plan=i=>{const K=corners();return L().plans[i].map(k=>K[k]);};
 const KIND=['bare','plain','large'];
 const vessels=once(()=>pairs(L().vessels,1,5).map(v=>({kind:KIND[v[0]],scale:v[1]/100,two:v[2],turn:v[3]/100,near:!!v[4]})));
 const veins=once(()=>L().veins.map(v=>{const p=pairs(v.path,1e-7,3),m=p[p.length>>1];return{at:[m[0],m[1]],d:v.d*1e-7,path:p};}));
 const channels=once(()=>L().lines.map(l=>({order:l.o,into:l.i,pts:pairs(l.p,1e-8,3)})));
 const links=once(()=>pairs(L().links,1e-8,7).map(q=>({a:[q[0],q[1]],b:[q[2],q[3]],flow:[q[4],q[5]],half:q[6]})));
 const lob={
 get seeds(){return seeds();},get corners(){return corners();},get vessels(){return vessels();},get veins(){return veins();},get channels(){return channels();},get links(){return links();},get cells(){return cells();},
 plan,sides:i=>L().plans[i],cell,rounded,own:null,half:PLATE,gap:GAP,round:ROUND,box:[12.5e-6,14.07e-6],z:[-OWN_Z,OWN_Z],
 width:Z=>max(10e-6,8/370*pow(10,Z)/2),
 };
 const own=once(()=>rounded(cell(0,PLATE),GAP/2,ROUND));
 {const s=(a,b,Z)=>{const t=clamp((Z-a)/(b-a),0,1);return t*t*(3-2*t);};lob.reach=Z=>45-28.5*s(-3.8,-4.2,Z)-6.5*s(-4.25,-4.55,Z);}
 Object.defineProperty(lob,'own',{get:own,enumerable:true});
 const cellAt=[-2.88e-6,-7.73e-6,0];
 const oneCell={
 at:cellAt,box:[12.5e-6,12.5e-6,14.07e-6],nucleus:{at:[-2.88e-6,-2.48e-6,0],r:4e-6},cut:2.27e-6,channels:[{z:-OWN_Z},{z:OWN_Z}],
 walls:{thick:0.3e-6,foot:plane=>min(2.0e-6,plane-0.6e-6),outside:0.05e-6},
 kinds:{short:[.75e-6,1.1e-6,.30],bean:[.80e-6,1.8e-6,.45],long:[.70e-6,2.5e-6,.25]},
 loaves:[['bean',[2.6e-6,1.7e-6,2.6e-6],[-.9,.1,.4]],['long',[-.8e-6,1.0e-6,3.0e-6],[.95,0,-.3]],['short',[2.4e-6,.4e-6,1.6e-6],[.3,.2,.9]]],
 };
 const DNUC={
 Fn:[0.72,0.62,0],fy:0.62,Rb:2.8e-7,NB:8000,NM:280,dom:1900,NL:5500,bare:[-120,50],stub:20,bend:6.0e-8,nearPores:150,ppm:3,faceZ:-7.3,lit:'#ffb25e',core:'#b7a8dc',
 LET:{A:[0.36,0.80,0.42],T:[0.93,0.38,0.36],G:[0.98,0.80,0.30],C:[0.36,0.62,0.98],N:[0.55,0.55,0.62]},COMP:{A:'T',T:'A',G:'C',C:'G',N:'N'},
 };
 const MB=[249.0,242.2,198.3,190.2,181.5,170.8,159.3,145.1,138.4,133.8,135.1,133.3,114.4,107.0,102.0,90.3,83.3,80.4,58.6,64.4,46.7,50.8,156.0,57.2];
 const RADIAL={1:1,16:1,17:1,19:1,22:1,20:0.5,4:-1,5:-0.5,13:-1,18:-1,X:-0.5,Y:-0.5},NOR=['13','14','15','21','22'];
 const rng=seed=>()=>{seed|=0;seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 const some=r=>{const z=r()*2-1,t=r()*PI*2,s=sqrt(1-z*z);return[s*cos(t),z,s*sin(t)];};
 let terrIs=null,terrOn=null;
 const terrNext=()=>{terrOn=terrOn||terrMake();const r=terrOn.next();if(r.done)terrIs=r.value;return terrIs;},terr=()=>{while(!terrIs)terrNext();return terrIs;};
 function*terrs(){while(!terrNext())yield;return terrIs;}
 function*terrMake(){
 const R=rng(4004),NUCL=[{c:[-0.36,0.6,0.12],r:0.2},{c:[-0.2,-0.42,-0.3],r:0.12}],CH=[],F=DNUC.Fn;
 MB.forEach((mb,i)=>{for(let copy=0;copy<(i<22?2:1);copy++)CH.push({i,name:i<22?String(i+1):i===22?'X':'Y',mb,copy});});
 const all=CH.reduce((s,c)=>s+c.mb,0);
 for(const c of CH){c.r=Math.cbrt(0.5*c.mb/all)*0.97;c.tr=clamp(0.47-0.24*(RADIAL[c.name]||0),0.15,0.95-c.r);c.nor=NOR.includes(c.name);const u=some(R);c.p=mul(u,0.3+0.4*R());}
 const lit=CH.find(c=>c.name==='4'&&c.copy===0);lit.p=mul(norm(F),len(F)-0.17);lit.fixed=true;lit.lit=true;
 for(let it=0;it<260;it++){
 if(it%4===3)yield;
 for(let a=0;a<CH.length;a++)for(let b=a+1;b<CH.length;b++){
 const A=CH[a],B=CH[b],d=sub(B.p,A.p),l=len(d)||1e-6,m=0.92*(A.r+B.r);if(l>=m)continue;
 const push=(m-l)*0.5,wa=A.fixed?0:B.fixed?1:0.5,wb=1-wa;
 A.p=sub(A.p,mul(d,push*2*wa/l));B.p=add(B.p,mul(d,push*2*wb/l));
 }
 for(const c of CH){
 if(c.fixed)continue;
 for(const n of NUCL){const d=sub(c.p,n.c),l=len(d)||1e-6,m=n.r+0.55*c.r;if(l<m)c.p=add(n.c,mul(d,m/l));else if(c.nor&&n===NUCL[0])c.p=add(c.p,mul(d,-0.06*(l-m)/l));}
 const l=len(c.p)||1e-6;if(!c.nor)c.p=mul(c.p,1+0.05*(c.tr-l)/l);
 const lm=0.97-0.8*c.r;if(len(c.p)>lm)c.p=mul(c.p,lm/len(c.p));
 }
 }
 const walks=[];let w4=null,j4=0;
 for(const c of CH){
 yield;const n=round(c.mb*DNUC.ppm),e1=some(R),e2=norm(cross(e1,some(R))),e3=cross(e1,e2),sa=0.75+0.55*R(),sb=0.75+0.55*R(),sc=1/(sa*sb);
 const ax=[[e1,sa*c.r],[e2,sb*c.r],[e3,max(0.7,min(1.4,sc))*c.r]],step=c.r*0.085*sqrt(10/DNUC.ppm)*0.85;
 const walk=(p,d,m)=>{const out=[];for(let k=0;k<m;k++){
 const u=some(R),q=sub(p,c.p);let e=0;for(const[ev,s]of ax){const x=dot(q,ev)/s;e+=x*x;}e=sqrt(e);
 d=norm(add(mul(d,0.8),mul(u,0.6)));if(e>0.8)d=norm(sub(d,mul(norm(q),2.5*(e-0.8))));
 const lp=len(p);if(lp>0.94)d=norm(sub(d,mul(p,3*(lp-0.94)/lp)));
 p=add(p,mul(d,step));out.push(p);
 }return out;};
 let pts;
 if(c.lit){const fw=walk(F.slice(),[1,0,0],Math.ceil(n/2)),bw=walk(F.slice(),[-1,0,0],floor(n/2));pts=bw.reverse().concat([F.slice()],fw);w4=pts;j4=bw.length;}else{const a=some(R),b=some(R);pts=walk(add(c.p,mul(a,0.3*c.r)),b,n);}
 walks.push({c,pts});
 }
 return{CH,NUCL,walks,w4,j4};
 }
 const NR=4e-6,walk4=once(()=>terr().w4.map(p=>mul(sub(p,DNUC.Fn),NR)));
 const nuc={DNUC,r:NR,get terr(){return terr();},terrs,get walk4(){return walk4();},get at4(){return terr().j4;},heroPore:[0.22e-6,0.045e-6,-0.04e-6],fromFocus:p=>mul(sub(p,DNUC.Fn),NR)};
 const ramp=(Z,a,b)=>soft((a-Z)/(a-b)),slabOut={cut:0.4,lid:0.4,tide:0.4};
 const slab=(Z,o=slabOut)=>{
 const u=pow(10,Z)/2,plane=0.4,c=min(plane,2.27e-6/u);
 o.cut=c;o.lid=plane+(c-plane)*ramp(Z,-4.1,-4.4);o.tide=c-min(1.6e-6/u*ramp(Z,-4.35,-4.65),1.1);
 return o;
 };
 const RISE=0.34,RC=60,BARE=[-120,50];
 const arc=s=>{const a=s*RISE/RC;return{p:[RC*sin(a),-RC*(1-cos(a)),0],T:[cos(a),-sin(a),0],N:[-sin(a),-cos(a),0],B:[0,0,-1]};};
 const track=once(()=>{
 const D=DATA().thread,s0=D.s0,n=D.p.length/3,P=[],T=[],N=[];
 for(let i=0,a=[0,0,0],b=[0,0,0];i<n;i++){b=[b[0]+D.p[3*i],b[1]+D.p[3*i+1],b[2]+D.p[3*i+2]];a=add(a,b);P.push(mul(a,1e-3));}
 const inBare=i=>i+s0>=BARE[0]&&i+s0<=BARE[1];
 for(let i=0;i<n;i++)if(inBare(i)){const q=arc(i+s0);P[i]=q.p;T[i]=q.T;N[i]=q.N;}
 for(let i=0;i<n;i++)if(!T[i])T[i]=norm(sub(P[min(n-1,i+1)],P[max(0,i-1)]));
 const carry=(i,j)=>{N[i]=norm(add(N[j],T[i],-dot(N[j],T[i])));};
 for(let i=BARE[1]-s0+1;i<n;i++)carry(i,i-1);
 for(let i=BARE[0]-s0-1;i>=0;i--)carry(i,i+1);
 return{s0,n,P,T,N};
 });
 const path=s=>{
 if(s>=BARE[0]&&s<=BARE[1])return arc(s);
 const{s0,n,P,T,N}=track(),x=s-s0;
 if(x<=0||x>=n-1){const i=x<=0?0:n-1;return{p:add(P[i],T[i],(x-i)*RISE),T:T[i].slice(),N:N[i].slice(),B:cross(T[i],N[i])};}
 const i=floor(x),t=x-i,a=P[i],b=P[i+1],u=T[i],w=T[i+1],l=len(sub(b,a)),t2=t*t,t3=t2*t;
 const p=[0,1,2].map(k=>(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*l*u[k]+(3*t2-2*t3)*b[k]+(t3-t2)*l*w[k]);
 const d=norm([0,1,2].map(k=>(6*t2-6*t)*a[k]+(3*t2-4*t+1)*l*u[k]+(6*t-6*t2)*b[k]+(3*t2-2*t)*l*w[k]));
 const m=add(mul(N[i],1-t),N[i+1],t),q=norm(add(m,d,-dot(m,d)));
 return{p,T:d,N:q,B:cross(d,q)};
 };
 const thread=once(()=>DATA().thread),dna={
 path,bare:BARE,rise:RISE,turn:10.5,radius:RC,get ends(){const{s0,n}=track();return[s0,s0+n-1];},
 get spools(){return thread().spools;},get crystal(){return thread().crystal;},get reader(){return thread().reader;},
 };
 return{
 v3,geo,m:metres,latlon:place,exag:d=>1+soft((d-12000)/48000),ground,setGround(a){G=a&&a.h?a:null;},danube,
 get ring(){return ring();},get canal(){return canal();},get avenue(){return avenue();},get town(){return town();},
 meadow:{at:[12,-55],r:200},solitary:[-16,18],wheel:{at:[86,122],axle:215},north:{shiftEast:750},laneAt:LANE,
 lane(e,n){const b=(Math.atan2(e,n)/RAD+360)%360;return hypot(e,n)<LANE.r&&b>=LANE.bearing[0]&&b<=LANE.bearing[1]?LANE.high:Infinity;},
 body,lob,cell:oneCell,nuc,slab,slabOut,dna,
 };
})();
return PL;
})();
yield;const FORMS=(function(){
const FORMS=(()=>{
 const BORN=0.3,MORPH=0.2,SMALL=8/12;
 const TYPE={u8:Uint8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array,s32:Int32Array,f64:Float64Array};
 const ATTR={position:[3,1],aN:[2,1],aCol:[4,1],aBake:[4,1],aKind:[4,1],aUv:[2,1],aFrom:[3,1],aFromN:[2,1],aCut:[2,1],iPos:[4,0],iQuat:[4,1],iTint:[4,1],iWin:[2,0]};
 const files={},meshes={},crowds={},texs={},anchors={},stats={},tables={},jobs=[];
 const open_=new Set(),shut=b=>{open_.delete(b);if(b&&b.close)b.close();};
 let waiting=0,failed=null,turn=0;
 const clamp=x=>(x<0?0:x>1?1:x),ease=x=>{const t=clamp(x);return t*t*(3-2*t);},decades=(px,from)=>Math.log10((px>1e-9?px:1e-9)/from);
 const get=(kind,all,name)=>{const v=all[name];if(!v)throw new Error(`FORMS: no ${kind} '${name}' (files: ${Object.keys(files).join(', ')||'none'})`);return v;};
 const crew=new Set();
 function away(work,arg,got,lost){
 if(typeof Worker==='undefined'||typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return false;
 let w=null,url='',t=0,quiet=0;
 const end=()=>{clearTimeout(t);crew.delete(end);if(w)w.terminate();w=null;if(url)URL.revokeObjectURL(url);url='';},fail=why=>{if(crew.has(end)){end();lost(why);}};
 try{
 url=URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []))).then(() => postMessage(1), e => postMessage(String(e && e.message || e)));`],{type:'text/javascript'}));
 w=new Worker(url);
 }catch(e){if(url)URL.revokeObjectURL(url);return false;}
 const look=()=>{if(++quiet>3)fail('it went silent');else t=setTimeout(look,5000);};
 crew.add(end);t=setTimeout(()=>fail('it never began'),5000);
 w.onmessage=e=>{const m=e.data;if(!crew.has(end))return;quiet=0;clearTimeout(t);t=setTimeout(look,5000);if(Array.isArray(m))got(m[0]);else if(m===1)end();else if(m!==0)fail(m);};
 w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();fail(e&&e.message||'an error');};w.onmessageerror=()=>fail('a message it could not read');
 return true;
 }
 async function unpack(list,give){
 const got=list.map(async f=>{const r=await fetch(f[1]);if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});for(const g of got)g.catch(()=>{});
 const flat=async(part,w,h)=>{
 const b=await createImageBitmap(new Blob([part],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),x=new OffscreenCanvas(b.width,b.height).getContext('2d',{willReadFrequently:true});
 x.drawImage(b,0,0);const d=x.getImageData(0,0,b.width,b.height);b.close();return d;
 };
 for(let i=0;i<list.length;i++){
 const name=list[i][0];
 try{
 let buf=await got[i];const z=new Uint8Array(buf,0,2);
 if(z[0]===0x1f&&z[1]===0x8b)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const dv=new DataView(buf),n=dv.getUint32(4,true);if(dv.getUint32(0,true)!==0x31463344)throw new Error('is not a D3F1 file');
 const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),base=Math.ceil((8+n)/4)*4,pics={},own=[buf];
 for(const k in head.maps){
 const m=head.maps[k],p=pics[k]={},part=a=>flat(new Uint8Array(buf,base+a[0],a[1])),keep=(d,to)=>{p[to]={w:d.width,h:d.height,buf:d.data.buffer};own.push(d.data.buffer);};
 if(m.nrm)keep(await part(m.nrm),'nrm');
 if(m.col){const c=await part(m.col),o=c.data;if(m.alpha){const a=(await part(m.alpha)).data;for(let j=0;j<o.length;j+=4)o[j+3]=a[j];}if(/\.r$/.test(k)){const r=new Uint8ClampedArray(o.length/4);for(let j=0;j<r.length;j++)r[j]=o[4*j];keep({width:c.width,height:c.height,data:r},'col');}else keep(c,'col');}
 }
 give({name,buf,head,pics},own);
 }catch(e){give({name,err:String(e&&e.message||e)});}
 }
 }
 const unzip=b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;};
 const job=(e,f)=>{e.left++;jobs.push(ms=>{const r=f(ms);if(r!==false)e.left--;return r;});},ready=names=>names.every(f=>files[f]&&!files[f].left);
 function load(names){
 const mine=turn,want=names.filter(f=>!files[f]);for(const f of want){files[f]={name:f,buf:null,left:1};waiting++;}
 const left=new Set(want),here=()=>{for(const f of left)byHand(files[f]);left.clear();};
 if(want.length&&!away(unpack,want.map(f=>{const u=pkgUrl('data/'+f+'.bin');return[f,typeof location==='undefined'?u:new URL(u,location.href).href];}),v=>{
 if(mine!==turn||!left.delete(v.name))return;const e=files[v.name];if(v.err){byHand(e);return;}
 e.buf=v.buf;e.head=v.head;e.pics=v.pics;job(e,()=>open(e));e.left--;waiting--;
 },()=>{if(mine===turn)here();}))here();
 return done;
 }
 function byHand(e){
 const mine=turn,f=e.name;
 fetch(pkgUrl('data/'+f+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip)
 .then(b=>{if(mine!==turn)return;e.buf=b;job(e,()=>open(e));e.left--;waiting--;}).catch(x=>{if(mine!==turn)return;failed=failed||new Error(`data/${f}.bin: ${x.message}`);waiting--;});
 }
 function done(ms=10){
 if(failed)throw failed;const t0=performance.now();
 while(jobs.length&&performance.now()-t0<ms){const j=jobs.shift();if(j(ms-(performance.now()-t0))===false)jobs.unshift(j);}
 return!jobs.length&&!waiting;
 }
 function open(e){
 const dv=new DataView(e.buf);if(dv.getUint32(0,true)!==0x31463344)throw new Error(`data/${e.name}.bin is not a D3F1 file`);
 const n=dv.getUint32(4,true),h=e.head||JSON.parse(new TextDecoder().decode(new Uint8Array(e.buf,8,n))),base=Math.ceil((8+n)/4)*4;e.head=h;
 const view=a=>(a[2]==='f64'?new Float64Array(e.buf.slice(base+a[0],base+a[0]+8*a[1])):new TYPE[a[2]](e.buf,base+a[0],a[1])),once=(all,k,v)=>{if(all[k])throw new Error(`FORMS: '${k}' is in two files (${e.name} is one)`);all[k]=v;};
 for(const k in h.anchors)once(anchors,k,{v:h.anchors[k]});
 for(const k in h.tables)once(tables,k,{v:h.tables[k],view,is:null});
 stats[e.name]=h.stats||{};for(const k in h.stats)if(h.stats[k]&&h.stats[k].px)stats[k]=h.stats[k];
 for(const k in h.meshes){const L=[];once(meshes,k,L);h.meshes[k].forEach((l,i)=>job(e,()=>{L[i]=geoOf(k+' '+i,l,view);}));}
 for(const k in h.crowds){const c=h.crowds[k],A=c.arrays;once(crowds,k,{of:c.of,n:c.n,pos:view(A.iPos),quat:view(A.iQuat),tint:view(A.iTint),win:view(A.iWin),geos:[]});}
 if(e.pics){for(const k in e.pics){const p=e.pics[k],put=(q,name,colour)=>job(e,()=>{texs[name]=texOf(new THREE.DataTexture(new Uint8Array(q.buf),q.w,q.h,one(k)?THREE.RedFormat:THREE.RGBAFormat),name,colour&&!one(k),h.maps[k]);});if(p.nrm)put(p.nrm,k+'.nrm',false);if(p.col)put(p.col,k,true);}e.pics=null;return;}
 for(const k in h.maps){const m=h.maps[k],part=a=>createImageBitmap(new Blob([new Uint8Array(e.buf,base+a[0],a[1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});picture(e,k,m,part);}
 }
 function geoOf(name,l,view){
 const g=new THREE.BufferGeometry();g.name=name;
 for(const k in l.arrays)if(ATTR[k]){const a=view(l.arrays[k]);g.setAttribute(k,new THREE.BufferAttribute(a,ATTR[k][0],!!ATTR[k][1]&&!(a instanceof Float32Array)));}
 g.setIndex(new THREE.BufferAttribute(view(l.arrays.index),1));const b=l.box;
 g.userData={box:b,thickMax:l.thickMax||1,tris:l.tris,leave:l.arrays.leave?view(l.arrays.leave):null};
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(b[0][0]+b[1][0]/2,b[0][1]+b[1][1]/2,b[0][2]+b[1][2]/2),Math.hypot(b[1][0],b[1][1],b[1][2])/2);
 return g;
 }
 function picture(e,name,m,part){
 const mine=turn,want=[m.col,m.alpha,m.nrm].map(a=>(a?part(a).then(b=>{if(mine===turn)open_.add(b);else shut(b);return b;}):null));waiting++;e.left++;
 Promise.all(want).then(([col,alpha,nrm])=>{
 if(mine!==turn)return;waiting--;e.left--;if(nrm)job(e,()=>{texs[name+'.nrm']=texOf(new THREE.Texture(nrm),name+'.nrm',false,m);});
 const lone=one(name);if(!col)return;if(!alpha&&!lone){job(e,()=>{texs[name]=texOf(new THREE.Texture(col),name,true,m);});return;}
 const w=col.width,h=col.height,out=new Uint8Array((lone?1:4)*w*h),ctx=b=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,w,h);shut(b);return x;};
 let A=null,B=null,y=0;job(e,()=>{A=ctx(col);});job(e,()=>{if(alpha)B=ctx(alpha);});job(e,ms=>{
 const t0=performance.now();while(y<h&&performance.now()-t0<ms){const r=Math.min(16,h-y),a=A.getImageData(0,y,w,r).data;if(lone){for(let i=0,o=w*y;i<w*r;i++)out[o+i]=a[4*i];y+=r;continue;}const b=B.getImageData(0,y,w,r).data,o=4*w*y;for(let i=0;i<4*w*r;i+=4){out[o+i]=a[i];out[o+i+1]=a[i+1];out[o+i+2]=a[i+2];out[o+i+3]=b[i];}y+=r;}
 if(y<h)return false;texs[name]=texOf(new THREE.DataTexture(out,w,h,lone?THREE.RedFormat:THREE.RGBAFormat),name,!lone,m);return true;
 });
 }).catch(x=>{if(mine!==turn)return;failed=failed||new Error(`the picture '${name}': ${x.message}`);waiting--;});
 }
 const one=name=>/\.r$/.test(name);
 function texOf(t,name,colour,m){
 t.name='form '+name;t.flipY=false;t.wrapS=t.wrapT=m.repeat?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
 if(colour){if('colorSpace'in t)t.colorSpace=THREE.SRGBColorSpace;else t.encoding=THREE.sRGBEncoding;}
 t.needsUpdate=true;return t;
 }
 function table(name){
 const t=tables[name];if(!t)throw new Error(`FORMS: the table '${name}' is not in yet (files: ${Object.keys(files).join(', ')||'none'}): ask for it in the set's build, not where the set is made`);
 const make=v=>{
 if(Array.isArray(v))return v.map(make);if(!v||typeof v!=='object')return v;if(!v.$){const o={};for(const k in v)o[k]=make(v[k]);return o;}
 const a=Array.from(t.view(v.$));if(!v.n)return a;let at=0;return Array.from(t.view(v.n),n=>a.slice(at,at+=n));
 };
 return t.is||(t.is=make(t.v));
 }
 function pxOf(name,n){const s=stats[name],p=s&&s.px&&s.px.length===n?s.px:null;return p||[600,250,60,12].slice(4-Math.min(4,n));}
 function under(a,n,Z,stride,first){let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1;if(a[stride*m+first]<Z)lo=m+1;else hi=m;}return lo;}
 const left=(g,Z)=>{const L=g.userData.leave;return L?Math.min(g.index.count,96*under(L,L.length,Z,1,0)):3*g.userData.tris;};
 function trim(o,Z){const g=o.geometry,n=left(g,Z);if(g.userData.leave){g.setDrawRange(0,n);if(!n)o.visible=false;}return n/3;}
 const solo=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.frustumCulled=false;o.visible=false;return o;};
 function geo(name,level=0){
 if(crowds[name])return copies(name,crowds[name],null)[Math.min(level,crowds[name].geos.length-1)];
 const L=get('mesh',meshes,name);return L[Math.max(0,Math.min(L.length-1,level))];
 }
 const each=(L,mat)=>{const had=[];return i=>{
 let m=mat(i);if(had.includes(m)){const U=m.uniforms||{},[a,b]=L[i].userData.box,v=(x,y,z)=>({value:new THREE.Vector3(x,y,z)});m=m.clone();m.uniforms=Object.assign({},U,{uBox0:v(...a),uBox1:v(...b),uFoot:v(a[0]+b[0]/2,a[1],a[2]+b[2]/2),uThickMax:{value:L[i].userData.thickMax},uMorph:{value:1},uBorn:{value:1},uSwap:{value:new THREE.Vector3(1,0,.03)}});}
 had.push(m);return m;
 };};
 function figure(name,mat){
 const L=get('mesh',meshes,name),P=pxOf(name,L.length),last=L.length-1,G=new THREE.Group(),from=P[last]*SMALL,own=each(L,mat),M=L.map((g,i)=>{const o=solo(g,own(i),`${name} ${i}`);G.add(o);return o;});
 G.name=name;G.draws=G.tris=0;
 const level=px=>{if(px<from)return-1;for(let i=0;i<last;i++)if(px>=P[i])return i;return last;};
 G.at=(Z,px)=>{
 const k=level(px),w=D3.meltW(Z),here=k>=0&&k<last?decades(px,P[k]):Infinity;
 G.draws=G.tris=0;
 for(let i=0;i<=last;i++){
 const o=M[i],old=i===k+1&&here<w,on=i===k||old;o.visible=on;if(!on)continue;const U=o.material.uniforms;
 if(U&&U.uBorn)U.uBorn.value=i===last?ease(decades(px,from)/BORN):1;if(U&&U.uMorph)U.uMorph.value=i===last?1:ease(decades(px,P[i])/MORPH);
 D3.melt(o.material,old?Infinity:here,old?here:-Infinity,w,G.low&&!old?-.0004:undefined);
 const n=trim(o,Z);if(o.visible){G.draws++;G.tris+=n;}
 }
 return k;
 };
 G.count=(Z,px)=>{const c={draws:0,tris:0},k=level(px),n=i=>{const t=left(L[i],Z)/3;if(t){c.draws++;c.tris+=t;}};if(k>=0){n(k);if(k<last&&decades(px,P[k])<D3.meltW(Z))n(k+1);}return c;};
 return G;
 }
 const copies=(name,c,px0)=>{const g=sorted(name,c,px0);let r;do r=g.next();while(!r.done);return r.value;};
 function*sorted(name,c,px0){
 if(px0&&c.own&&c.own.px0===px0)return c.own.out;
 if(c.geos.length&&!px0)return c.geos;
 const L=get('mesh',meshes,c.of),P=pxOf(c.of,L.length),last=L.length-1,from=P[last]*SMALL,W=c.win,start=(i,l)=>(l===last?W[2*i]:px0?Math.min(W[2*i],Math.log10(px0(i,l)/P[l])):W[2*i]-Math.log10(P[l]/from)),out=[];
 for(let l=0;l<=last;l++){
 const I=[];for(let i=0;i<c.n;i++){if(i%1024===1023)yield;const a=start(i,l),b=Math.max(W[2*i+1],l?start(i,l-1):-Infinity);if(a>b)I.push([i,a,b]);}
 yield;I.sort((p,q)=>p[2]-q[2]||p[0]-q[0]);yield;
 const n=I.length,pick=(a,k)=>{const o=new a.constructor(k*n);for(let j=0;j<n;j++)for(let e=0;e<k;e++)o[k*j+e]=a[k*I[j][0]+e];return o;},win=new Float32Array(2*n);let top=-Infinity;I.forEach((e,j)=>{win[2*j]=e[1];win[2*j+1]=e[2];top=Math.max(top,e[1]);});
 yield;const g=new THREE.InstancedBufferGeometry(),s=L[l];g.name=`${name} ${l}`;g.index=s.index;for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);
 for(const[k,a]of[['iPos',pick(c.pos,4)],['iQuat',pick(c.quat,4)],['iTint',pick(c.tint,4)],['iWin',win]])g.setAttribute(k,new THREE.InstancedBufferAttribute(a,ATTR[k][0],!!ATTR[k][1]));
 g.userData=Object.assign({},s.userData,{leave:null,win,n,top,ins:Float32Array.from(I,e=>e[1]).sort()});g.boundingSphere=s.boundingSphere;g.instanceCount=0;out.push(g);
 }
 if(!px0)c.geos=out;else c.own={px0,out};
 return out;
 }
 function grown(m){
 m.defines=m.defines||{};if(!m.defines.D3_GROWN){m.defines.D3_GROWN=1;m.needsUpdate=true;}return m;
 }
 const grew=m=>((m.userData.d3&&m.userData.d3.defs)||m.defines).D3_GROWN;
 function swarm(name,mat,px0){
 const c=get('crowd',crowds,name),S=copies(name,c,px0),last=S.length-1,G=new THREE.Group(),own=each(S,mat),M=S.map((g,i)=>{const m=own(i);if(!(m.defines&&m.defines.D3_CROWD)){m.defines=Object.assign(m.defines||{},{D3_CROWD:1});m.needsUpdate=true;}if(i<last)grown(m);const o=solo(g,m,`${name} ${i}`);o.renderOrder=.01*(last-i);G.add(o);return o;});
 G.name=name;G.draws=G.tris=0;
 G.at=Z=>{
 let all=0;const w=D3.meltW(Z);G.draws=G.tris=0;
 for(let i=0;i<=last;i++){const g=S[i],u=g.userData,n=Z<=u.top?under(u.win,u.n,Z+w,2,1):0;g.instanceCount=n;if(n)D3.melting(M[i].material,n>under(u.win,u.n,Z,2,1)||((i<last||grew(M[i].material))&&under(u.ins,u.n,Z+w,1,0)>under(u.ins,u.n,Z,1,0)));M[i].visible=n>0;if(n){G.draws++;G.tris+=n*u.tris;all+=n;}}
 return all;
 };
 return G;
 }
 function dispose(){for(const end of[...crew])end();turn++;waiting=0;failed=null;jobs.length=0;for(const k in texs){texs[k].dispose();delete texs[k];}for(const b of[...open_])shut(b);for(const all of[files,meshes,crowds,anchors,stats,tables])for(const k in all)delete all[k];}
 return{
 load,ready,geo,table,levels:name=>(crowds[name]?get('mesh',meshes,crowds[name].of):get('mesh',meshes,name)).length,figure,swarm,trim,dispose,away,sort:(name,px0)=>sorted(name,get('crowd',crowds,name),px0),crowd:name=>get('crowd',crowds,name),tex:name=>get('picture',texs,name),anchor:name=>(anchors[name]?anchors[name].v:null),stats:name=>stats[name]||{},
 has:(kind,name)=>!!({mesh:meshes,crowd:crowds,tex:texs,anchor:anchors})[kind][name],
 };
})();
return FORMS;
})();
yield;const D3=(function(){
// method of Cloud Forest by Robin Witzner (MIT), written anew here: no code of theirs is copied.
const D3_MOOD=[
 {Z:7.3,key:['#ffe9d0',3.4,276,27,0],fill:['#3a5a9c',1.70],bounce:['#1a2440',0.48],med:'#0b1020',top:'#070b18',haze:0,exp:.60,ap:0,fh:0,lamps:1,sky:['#7fa6f0',.8],rim:['#5f9cff',.40],thru:['#ffd9a8',1.0],strip:[60,25,.55],soft:.06},
 {Z:7.0,key:['#ffe9d0',3.4,279,24,0],fill:['#3a5a9c',1.70],bounce:['#1a2440',0.48],med:'#0b1020',top:'#070b18',haze:0,exp:.60,ap:0,fh:0,lamps:1,sky:['#7fa6f0',.8],rim:['#5f9cff',.40],thru:['#ffd9a8',1.0],strip:[60,25,.55],soft:.06},
 {Z:6.7,key:['#ffd9b0',3.3,286,17,0],fill:['#3a5a9c',1.76],bounce:['#1f2640',0.48],med:'#0e1428',top:'#090e20',haze:0,exp:.62,ap:0,fh:0,lamps:1,sky:['#7fa6f0',.8],rim:['#5f9cff',.36],thru:['#ffd0a0',1.2],strip:[60,25,.55],soft:.06},
 {Z:6.4,key:['#ffc890',3.1,295,10,0],fill:['#465fa0',1.76],bounce:['#443c4c',0.91],med:'#141a34',top:'#0d1230',haze:.005,exp:.66,ap:.03,fh:0,lamps:1,sky:['#8ca8ea',.8],rim:['#6f9cf4',.30],thru:['#ffc48c',1.4],strip:[60,25,.55],soft:.08},
 {Z:6.0,key:['#ffb27a',3.0,302,4,0],fill:['#5266a4',1.72],bounce:['#54444a',0.88],med:'#1b2140',top:'#121840',haze:.01,exp:.70,ap:.05,fh:0,lamps:1,sky:['#9aacea',.8],rim:['#e0a890',.25],thru:['#ffb070',1.6],strip:[60,25,.55],soft:.10},
 {Z:5.75,key:['#ffc88e',2.9,285,8.5,0],fill:['#5c7eb2',1.70],bounce:['#465054',0.82],med:'#2f436a',top:'#101a42',haze:.012,exp:.79,ap:.07,fh:0,lamps:1,sky:['#9aacea',.8],rim:['#e8a890',.24],thru:['#ffa86a',1.4],strip:[60,25,.55],soft:.11},
 {Z:5.4,key:['#ffcd96',2.9,277,11,0],fill:['#5f82b4',1.70],bounce:['#4a5450',0.80],med:'#3c5276',top:'#121d46',haze:.015,exp:.84,ap:.08,fh:0,lamps:1,sky:['#9aacea',.8],rim:['#e8a890',.24],thru:['#ffa466',1.3],strip:[60,25,.55],soft:.12},
 {Z:4.6,key:['#ffd09a',2.8,270,15,0],fill:['#6d90c0',1.60],bounce:['#5a5c48',0.78],med:'#8fa5ba',top:'#2a4a8a',haze:.02,exp:.92,ap:.15,fh:0,lamps:1,sky:['#98a8e4',.7],rim:['#f0b090',.24],thru:['#ffa05c',1.0],strip:[60,25,.55],soft:.15},
 {Z:3.6,key:['#ffd09a',2.9,270,17,0],fill:['#7896c6',1.38],bounce:['#686040',0.70],med:'#c1b2a3',top:'#4a7cba',haze:.012,exp:.78,ap:.25,fh:0,lamps:.5,sky:['#b0c0e8',.7],rim:['#ffc09a',.22],thru:['#ffc870',1.5],strip:[60,30,.50],soft:.16},
 {Z:2.6,key:['#ffd4a4',2.95,270,22,0],fill:['#7c9ad0',1.18],bounce:['#6b5f33',0.61],med:'#c3b8a6',top:'#5c90cc',haze:.02,exp:.58,ap:.30,fh:0,lamps:0,sky:['#c4d4f0',.8],rim:['#dfe6ff',.15],thru:['#dcee6c',1.8],strip:[60,35,.50],soft:.18},
 {Z:.4,key:['#ffd4a4',3.0,270,23,0],fill:['#7c9ad0',1.18],bounce:['#655136',0.62],med:'#c3b7a6',top:'#5c90cc',haze:.0025,exp:.58,ap:.47,fh:0,lamps:0,sky:['#c4d4f0',.9],rim:['#dfe6ff',.15],thru:['#efc05c',1.8],strip:[57,35,.50],soft:.19},
 {Z:-.5,key:['#ffdeb8',2.9,270,32,0],fill:['#7f9ccc',1.18],bounce:['#5c3a2c',0.65],med:'#c0b8aa',top:'#5c90cc',haze:.0015,exp:.58,ap:.55,fh:0,lamps:0,sky:['#c4d4f0',.9],rim:['#dfe6ff',.15],thru:['#ff7a40',1.6],strip:[55,35,.50],soft:.20},
 {Z:-1.2,key:['#ffdcb8',2.8,270,36,0],fill:['#8286b0',1.04],bounce:['#7a2c22',0.77],med:'#2f1514',top:'#1f0d0f',haze:.05,exp:.60,ap:.60,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b8b4ff',.14],thru:['#ff5a38',1.4],strip:[50,35,.45],soft:.20},
 {Z:-1.42,key:['#ffdcb9',2.8,272.3,36.8,.08],fill:['#8486b0',1.04],bounce:['#792b22',0.78],med:'#321516',top:'#220d11',haze:.052,exp:.60,ap:.60,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b7b3ff',.14],thru:['#ff5a39',1.4],strip:[50,35,.45],soft:.20},
 {Z:-1.9,key:['#ffdfbf',2.8,286.7,41.6,.56],fill:['#8f87ae',1.01],bounce:['#712321',0.83],med:'#3a1519',top:'#2a0d14',haze:.061,exp:.60,ap:.57,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b4adff',.14],thru:['#ff573c',1.34],strip:[50,35,.45],soft:.20},
 {Z:-2.5,key:['#ffe2c4',2.8,300,46,1],fill:['#9a88ac',0.99],bounce:['#6a1c20',0.88],med:'#3b141c',top:'#2a0d16',haze:.07,exp:.60,ap:.55,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b0a8ff',.14],thru:['#ff5440',1.3],strip:[50,35,.45],soft:.20},
 {Z:-4.0,key:['#ffe6cf',2.7,300,46,1],fill:['#9894b8',0.99],bounce:['#6a2c2c',0.85],med:'#3a1a28',top:'#26101e',haze:.08,exp:.60,ap:.65,fh:.4,lamps:0,sky:['#cfe0ff',1.1],rim:['#b0b0ff',.15],thru:['#ff6a50',1.3],strip:[50,35,.45],soft:.22},
 {Z:-5.0,key:['#ffe2c4',2.7,300,46,1],fill:['#9c98bc',1.0],bounce:['#7a3c34',1.0],med:'#331c2a',top:'#20121f',haze:.08,exp:.60,ap:.75,fh:.4,lamps:0,sky:['#d6d8ff',1.0],rim:['#c4b0d0',.14],thru:['#ff9440',1.3],strip:[50,35,.45],soft:.25},
 {Z:-6.0,key:['#ffe4c8',2.8,300,46,1],fill:['#9494d4',0.99],bounce:['#3a2a58',0.85],med:'#2a2240',top:'#1a1634',haze:.07,exp:.60,ap:.85,fh:.3,lamps:0,sky:['#d4d0ff',1.0],rim:['#a89cff',.16],thru:['#ffa070',1.6],strip:[50,35,.45],soft:.35},
 {Z:-7.3,key:['#fff0d4',3.0,300,46,1],fill:['#86a4ff',0.94],bounce:['#241c44',0.85],med:'#1d1d3a',top:'#11122c',haze:.05,exp:.60,ap:1,fh:0,lamps:0,sky:['#cfe0ff',1.1],rim:['#90b0ff',.18],thru:['#ffc890',1.5],strip:[50,35,.45],soft:.28},
 {Z:-8.4,key:['#fff3dc',3.2,300,46,1],fill:['#8cb6ff',0.94],bounce:['#1d1a3c',0.90],med:'#161b34',top:'#0e1228',haze:.03,exp:.60,ap:1,fh:0,lamps:0,sky:['#cfe4ff',1.2],rim:['#88b4ff',.20],thru:['#ffd8a8',1.5],strip:[50,35,.45],soft:.25},
];
const D3=(()=>{
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const toLin=v=>(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));
 const lin3=h=>hex(h).map(toLin);
 const lin=lin3;
 const curve=c=>{const q=6.2*c;return c*(q+.5)/(c*(q+1.7)+.06);};
 const uncurve=v=>{const a=6.2*(1-v),b=.5-1.7*v;return(-b+Math.sqrt(b*b+.24*a*v))/(2*a);};
 const UNIT=.36,SEAT=[0,.7/UNIT,1.2/UNIT],PAGE=3.5,FAR=12/UNIT,PLANE=.4,WRAP=[.36,.16,.10],D2R=Math.PI/180;
 const CLOSE=[[-.35,.8*FAR,FAR],[-.7,14,30],[-1,10,24],[-1.25,7,17],[-1.58,7,17],[-1.75,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,8,14]];
 const EDGE=[[.9,.8*FAR,FAR],[.45,15.5,18],[-.35,12,14.5],[-.7,14,30],[-1,10,24],[-1.25,7,17],[-1.58,7,17],[-1.75,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,14,16.5]],AIR=400,HERE=.15,DUSK=[-.42,-1.12],HELD=0,WINDOW=[-1.43,-1.53,0,-1.6,-1.8],INNER=[-1.2,-1.33],NIGH=[-.95,-1.15,-1.515],DAY=-.5,NIGHT=-1.2;
 const v2=(x,y)=>({value:new THREE.Vector2(x,y)}),v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)}),v1=x=>({value:x});
 const w1=w=>1/(1+w),wn=w=>w/(1+w);
 const u={
 uKey:v3(-.85,.53,0),uKeyC:v3(1,1,1),uFillA:v3(.2,.2,.2),uFillB:v3(0,0,0),uSky:v3(1,1,1),uRim:v3(0,0,0),uThruC:v3(1,1,1),
 uWrap:v2(1,0),uWrapA:v3(...WRAP.map(w1)),uWrapB:v3(...WRAP.map(wn)),uStrip:v4(1,0,0,.5),uExp:v1(1),uLamps:v1(0),
 uPlane:v1(PLANE),uCut:v1(PLANE),uLid:v1(PLANE),uTide:v1(PLANE),uZ:v1(7.3),uT:v1(0),uSeat:v3(...SEAT),uHaze:v4(0,3.859,FAR,1),uClose:v2(.8*FAR,FAR),uEdge:v4(1,0,0,AIR),
 uMed:v4(0,0,0,0),uTop:v3(0,0,0),uEve:v4(0,0,0,0),uMead:v4(0,0,0,0),uClouds:v1(null),uFin:v1(1),uNigh:v1(1),uFarD:v1(50/49.95),uNearD:v1(2.5/49.95),uGrain:v1(null),uNoise:v1(null),
 uSwapW:v1(.015),
 uPx:v1(400),uTime:v1(0),
 };
 for(const k of['uCI','uRootW','uDraw','uShow'])u[k]=v1(new THREE.Matrix4());u.uEyeC=v3(0,0,0);u.uDrawK=v1(1);
 const last={cam:null,m:null};
 class Mat extends THREE.RawShaderMaterial{onBeforeRender(r,scene,cam,geo,o){onDraw(this,cam,o);}}
 const hook=o=>{if(THREE.COMPAT&&THREE.COMPAT.rev<150)o.onBeforeRender=(r,scene,cam,geo,m)=>{if(m instanceof Mat)onDraw(m,cam,o);};};
 function onDraw(m,cam,o){
 const C=u.uCI.value,D=u.uDraw.value.multiplyMatrices(C,o.matrixWorld),e=D.elements;u.uDrawK.value=Math.sqrt(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]);
 u.uShow.value.multiplyMatrices(cam.matrixWorldInverse,u.uRootW.value).premultiply(cam.projectionMatrix);u.uEyeC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(C);
 if(last.cam===cam&&last.m===m)m.uniformsNeedUpdate=true;last.cam=cam;last.m=m;
 }
 const COL={Z:0,key:1,brg:4,up:5,view:6,fill:7,bnc:10,med:13,haze:16,exp:17,ap:18,fh:19,lamps:20,sky:21,rim:24,thru:27,sb:30,su:31,sh:32,soft:33,top:34},WIDE=37;
 const rows=D3_MOOD.map(m=>{
 const c=a=>lin3(a[0]).map(v=>v*a[1]),r=new Float64Array(WIDE),put=(k,a)=>a.forEach((v,i)=>{r[COL[k]+i]=v;});
 put('Z',[m.Z]);put('key',c(m.key));put('brg',m.key.slice(2));put('fill',c(m.fill));put('bnc',c(m.bounce));put('med',hex(m.med).map(uncurve));
 put('haze',[m.haze,m.exp,m.ap,m.fh,m.lamps]);put('sky',c(m.sky));put('rim',c(m.rim));put('thru',c(m.thru));put('sb',m.strip);put('soft',[m.soft]);put('top',hex(m.top).map(uncurve));
 return r;
 });
 const step3=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 function row(Z,out){
 let i=0;while(i<rows.length-2&&Z<rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],k=step3((a[0]-Z)/(a[0]-b[0]));
 for(let j=0;j<WIDE;j++)out[j]=a[j]+(b[j]-a[j])*k;
 return out;
 }
 const aim=(v,brg,up,turn)=>{const b=(brg+turn)*D2R,e=up*D2R;return v.set(Math.cos(e)*Math.sin(b),Math.sin(e),-Math.cos(e)*Math.cos(b));};
 const M=new Float64Array(WIDE),M2=new Float64Array(WIDE),M3=new Float64Array(WIDE),NONE={};
 let turned=0,seatPx=0;
 const BAND=new THREE.Vector2();
 function zone(T,Z,v){
 let i=0;while(i<T.length-1&&Z<T[i+1][0])i++;
 const a=T[i],c=T[Math.min(i+1,T.length-1)],k=a===c||Z>=a[0]?0:step3((a[0]-Z)/(a[0]-c[0]));
 return v.set(a[1]*Math.pow(c[1]/a[1],k),a[2]*Math.pow(c[2]/a[2],k));
 }
 const mul=(v,r,c,k)=>v.set(r[c]*k,r[c+1]*k,r[c+2]*k);
 const EVE=[[5.4,0,0,0,0],[4.6,.20,.110,.040,0],[3.8,.377,.205,.067,0],[3.3,.46,.250,.080,.6],[2.7,.50,.275,.095,1],[-1.2,.46,.260,.10,1],[-1.95,.46,.260,.10,1]];
 const LOW=[-.035,-.015,-.055];
 const dim={k:1,v:new THREE.Vector3(1,1,1),med:new THREE.Vector4(),top:new THREE.Vector3()},out={uMed:v4(0,0,0,0),uTop:v3(0,0,0),uEve:v4(0,0,0,0),uMead:v4(0,0,0,0)};
 const dusk=Z=>{const x=1-step3((DUSK[0]-Z)/(DUSK[0]-DUSK[1])),W=WINDOW,k=HELD+(1-HELD)*Math.pow(x,2.2);return(k+(W[2]-k)*step3((W[0]-Z)/(W[0]-W[1])))*(1-step3((W[3]-Z)/(W[3]-W[4])));};
 function goDark(Z,ar){
 const k=dim.k=ar||Z>=DUSK[0]?1:dusk(Z),v=dim.v.set(Math.pow(k,1.2),k,Math.pow(k,.84)),n=row(Math.min(Z,NIGHT),M3),O=out,w=u.uEve.value,l=u.uMead.value,c=COL.med,e=COL.top;
 dim.med.set(n[c],n[c+1],n[c+2],ar?1:0);dim.top.set(n[e],n[e+1],n[e+2]);
 if(k===1){for(const q in O)O[q].value.copy(u[q].value);return;}
 const d=row(Math.max(Z,DAY),M2),o=1-k,i=step3((INNER[0]-Z)/(INNER[0]-INNER[1])),m=u.uMed.value,t=u.uTop.value;
 O.uMed.value.set(n[c]*o+d[c]*v.x,n[c+1]*o+d[c+1]*v.y,n[c+2]*o+d[c+2]*v.z,0);O.uTop.value.set(n[e]*o+d[e]*v.x,n[e+1]*o+d[e+1]*v.y,n[e+2]*o+d[e+2]*v.z);
 O.uEve.value.set(w.x*v.x,w.y*v.y,w.z*v.z,w.w*k);O.uMead.value.set(l.x*v.x,l.y*v.y,l.z*v.z,l.w*k);
 if(Z<INNER[1]){w.set(0,0,0,0);l.set(0,0,0,0);return;}
 m.copy(O.uMed.value).lerp(dim.med,i);t.copy(O.uTop.value).lerp(dim.top,i);w.copy(O.uEve.value).multiplyScalar(1-i);l.copy(O.uMead.value).multiplyScalar(1-i);
 }
 function evening(Z){const E=EVE;let i=0;{const w=step3((.3-Z)/.5)*step3((Z+1.95)/.13);u.uMead.value.set(LOW[0]*w,LOW[1]*w,LOW[2]*w,u.uClouds.value? .55*w:0);}if(Z>=E[0][0]||Z<=E[E.length-1][0])return u.uEve.value.set(0,0,0,0);while(Z<E[i+1][0])i++;const a=E[i],b=E[i+1],k=step3((a[0]-Z)/(a[0]-b[0])),v=j=>a[j]+(b[j]-a[j])*k;return u.uEve.value.set(v(1),v(2),v(3),u.uClouds.value?v(4):0);}
 function apply(Z,t,o){
 o=o||NONE;
 const r=row(Z,M),x=r[COL.exp],ar=!!(o.xr&&o.ar),root=o.root;
 if(ar!==room){room=ar;for(const m of SOFT)if(!m.userData.d3.melts)cover(m);}
 u.uZ.value=Z;u.uSwapW.value=meltW(Z);u.uT.value=u.uTime.value=t;
 if(root){u.uRootW.value.copy(root.matrixWorld);u.uCI.value.copy(root.matrixWorld).invert();}
 turned=o.xr?0:(o.az||0);
 aim(u.uKey.value,r[COL.brg],r[COL.up],r[COL.view]*turned);
 mul(u.uKeyC.value,r,COL.key,x);mul(u.uSky.value,r,COL.sky,x);mul(u.uRim.value,r,COL.rim,x);mul(u.uThruC.value,r,COL.thru,x);
 const f=COL.fill,b=COL.bnc,h=x/2;
 u.uFillA.value.set((r[f]+r[b])*h,(r[f+1]+r[b+1])*h,(r[f+2]+r[b+2])*h);
 u.uFillB.value.set((r[f]-r[b])*h,(r[f+1]-r[b+1])*h,(r[f+2]-r[b+2])*h);
 u.uWrap.value.set(w1(r[COL.soft]),wn(r[COL.soft]));
 {const s=u.uStrip.value,bb=(r[COL.sb]+r[COL.view]*turned)*D2R,e=r[COL.su]*D2R;s.set(Math.cos(e)*Math.sin(bb),Math.sin(e),-Math.cos(e)*Math.cos(bb),r[COL.sh]);}
 u.uExp.value=x;u.uLamps.value=r[COL.lamps];
 u.uMed.value.set(r[COL.med],r[COL.med+1],r[COL.med+2],ar?1:0);u.uTop.value.set(r[COL.top],r[COL.top+1],r[COL.top+2]);if(ar)u.uTop.value.set(r[COL.med],r[COL.med+1],r[COL.med+2]);evening(Z);goDark(Z,ar);
 if(o.xr)u.uSeat.value.set(SEAT[0],SEAT[1],SEAT[2]);
 else u.uSeat.value.set(0,0,1).transformDirection(u.uCI.value).multiplyScalar(PAGE);
 if(o.eye)u.uSeat.value.set(o.eye[0],o.eye[1],o.eye[2]);
 const off=u.uSeat.value.length();
 seatPx=370*off;
 u.uHaze.value.set(r[COL.haze],off,FAR,step3((Z-.95)/.35));
 if(ar)u.uClose.value.set(1e3,2e3);else zone(CLOSE,Z,u.uClose.value);
 zone(EDGE,Z,BAND);
 {const d=1/(BAND.y*BAND.y-BAND.x*BAND.x);u.uEdge.value.set(ar?BAND.y*BAND.y*d:1,ar?d:0,0,AIR*Math.pow(10,Math.max(0,HERE-Z)));}
 const s=PL.slab(Z);
 u.uPlane.value=PLANE;u.uCut.value=s.cut;u.uLid.value=s.lid;u.uTide.value=s.tide;
 u.uFin.value=o.linear?0:1;
 u.uNigh.value=o.xr&&!ar&&Z>NIGH[2]?1-.001*step3((NIGH[0]-Z)/(NIGH[0]-NIGH[1])):1;
 {const n=o.near||.05,q=o.far||50;u.uFarD.value=q/(q-n);u.uNearD.value=n*u.uFarD.value;}
 }
 const MOOD={aperture:0,focusHeight:0,air:0,keyDir:new THREE.Vector3()};
 function mood(Z){
 const r=row(Z,M2);
 MOOD.aperture=r[COL.ap];MOOD.focusHeight=r[COL.fh];MOOD.air=Math.min(1,10*r[COL.haze]);
 aim(MOOD.keyDir,r[COL.brg],r[COL.up],r[COL.view]*turned);
 return MOOD;
 }
 const leave=(Z,z0,z1,r0,r1)=>(Z>=z0?1e4:r0*Math.pow(r1/r0,step3((z0-Z)/(z0-z1))));
 const px=(at,size)=>{const s=u.uSeat.value,x=at.x===undefined?at[0]:at.x,y=at.y===undefined?at[1]:at.y,z=at.z===undefined?at[2]:at.z;return size*(seatPx||370*3.859)/Math.max(1e-3,Math.hypot(x-s.x,y-s.y,z-s.z));};
 const first=(z,order=0)=>order+.5-.4*Math.max(-1,Math.min(1,z/FAR));
 const UNI=`
uniform highp mat4 uCI, uRootW, uDraw, uShow;
uniform highp vec3 uEyeC, uKey, uKeyC, uFillA, uFillB, uSky, uRim, uThruC, uWrapA, uWrapB, uSeat, uBox0, uBox1, uFoot, uTop, uRod;
uniform highp vec4 uEve, uMead, uMed, uStrip, uHaze, uEdge, uGround, uCap, uCapL;
uniform highp vec2 uWrap, uClose, uHollow;
uniform highp float uFin, uNigh, uFarD, uNearD, uExp, uLamps, uPlane, uCut, uLid, uTide, uZ, uT, uShare, uGone, uScale, uThickMax, uBorn, uMorph, uGrainK, uGrainA, uCapK, uPx, uSwapW, uFirst, uDrawK;
uniform highp vec3 uSwap;
uniform highp sampler2D uNoise;
#ifdef D3_ARRAY
uniform highp sampler2DArray uGrain;
#endif
`;
 const VARY=`
varying vec3 vP, vV, vL, vLV, vN;
varying vec4 vCol, vBake, vKind;
varying vec2 vUv;
varying float vMelt;
#ifndef D3_HPX
varying vec2 vHz; varying vec4 vFar;
#endif
#ifdef D3_CAP
varying vec4 vCut, vLine;
#endif
#ifdef D3_TAN
varying vec3 vT;
#endif
#ifdef D3_GRAIN
#ifdef D3_GUV
varying vec3 vGA, vGB;
#else
flat varying vec3 vGA, vGB;
#endif
flat varying vec2 vGx;
#endif
`;
 const CURVE='vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }\n';
 const FARC=`
vec3 d3Look(vec3 D) {
float k = dot(D, uKey) * 0.5 + 0.5, h = min(1.0 - D.y, 1.0);
return mix(uTop, uMed.rgb, h * h * h) * (0.75 + 0.6 * k * k + 0.25 * D.y);
}
vec3 d3Far(vec3 D) {
float k = dot(D, uKey) * 0.5 + 0.5, h = min(1.0 - D.y, 1.0); k *= k; h *= h * h;
return mix(uTop, uMed.rgb, h) * (0.75 + 0.6 * k + 0.25 * D.y) + uEve.rgb * (k * k * (0.04 + 0.96 * h)) + uMead.rgb * clamp(-6.0 * D.y, 0.0, 1.0);
}
`;
 const SHUTC='float d3Shut(float r) { return smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r); }\n',SHUT=`
#ifdef D3_LEAVE
float d3Shut(float r) { float g = uGone * uGone; return max(smoothstep(uClose.x * uClose.x, uClose.y * uClose.y, r), (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r)); }
#else
${SHUTC}#endif
`;
 const HAZE=SHUT+`
void d3Haze(vec3 p, float d) {
float r = dot(p, p), k = exp2(-uHaze.x * max(d - uHaze.y, 0.0)) * (1.0 - d3Shut(r));
vHz = vec2(max(1.0 - k, uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
}
`;
 const PULL=`
vec3 d3Pull(vec3 p) {
vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0), r = dot(p, p);
float air = smoothstep(0.5 * uEdge.w, uEdge.w, d), h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
h = 1.0 - (1.0 - h) * (1.0 - air);
vHz = vec2(max(h, uShare), mix(uHaze.w, 1.0, clamp(uEdge.x - r * uEdge.y, 0.0, 1.0)) * (1.0 - uMed.w * air));
return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}
`;
 const VERT=`
vec3 d3Oct(vec2 e) {
vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0);
n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t);
return normalize(n);
}
vec3 d3Tan(vec3 n, float b) {
float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
vec3 d3Place(vec3 position) { return uBox0 + position * uBox1; }
vec3 d3Turn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }

#ifdef D3_STILL
vec3 d3As(vec4 q, vec3 v) { return v; }
#else
vec3 d3As(vec4 q, vec3 v) { return d3Turn(q, v); }
#endif
`;
 const VMAIN=`
attribute vec2 aN, aUv;
attribute vec4 aCol, aBake, aKind;
#ifdef D3_MORPH
attribute vec3 aFrom; attribute vec2 aFromN;
#endif
#ifdef D3_CROWD
attribute vec4 iPos, iQuat, iTint; attribute vec2 iWin;
#endif
#ifdef D3_CAP
attribute vec2 aCut;
#endif
D3_MOVE_TEXT
void main() {
#ifdef D3_BARE
vec3 p = d3Place(position), n = vec3(0.0, 1.0, 0.0), t = n;
#else
vec3 p = d3Place(position), n = d3Oct(aN), t = d3Tan(n, aBake.w);
#endif
#ifdef D3_MORPH
float mo = uMorph;
#ifdef D3_GROWN
mo *= max(uFirst, smoothstep(0.0, 0.2, iWin.x - uZ));
#endif
p = mix(d3Place(aFrom), p, mo); n = normalize(mix(d3Oct(aFromN), n, mo) + vec3(1e-5));
#endif
vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, 1.0); vUv = aUv * D3_UVK;
vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0); float b = uBorn, on = 1.0; vec2 melt = uSwap.xy;
#ifdef D3_CROWD
at = iPos; q = iQuat;
#ifndef D3_BARE
vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
#endif
on = step(uZ, iWin.x) * step(iWin.y - uSwapW, uZ);
melt.y = max(melt.y, (iWin.y - uZ) / uSwapW);
#ifdef D3_GROWN
melt.x = min(melt.x, (iWin.x - uZ) / uSwapW + 9.0 * uFirst); b *= max(1.0 - uFirst, smoothstep(0.0, 0.3, iWin.x - uZ));
#else
b *= smoothstep(0.0, 0.3, iWin.x - uZ);
#endif
#endif
vMelt = min(2.0 * melt.x, 2.0 - 2.0 * melt.y);
#ifndef D3_BARE

{ vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }
#endif
#ifdef D3_MOVE
d3Move(p, n, at, q);
#endif
vL = p;
vec3 eye = uEyeC;
#ifdef D3_RIDE

vec3 r = at.xyz + d3As(q, p) * at.w, m = d3As(q, n), tv = d3As(q, t);
float sc = uScale * at.w; mat3 A = mat3(1.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 1.0);
vP = vec3(r.x * uScale, uPlane - r.y * b * uScale, r.z * uScale); vN = normalize(vec3(m.x * b, m.y, m.z * b));
#else
mat3 A = mat3(uDraw) / uDrawK; float sc = uDrawK * at.w;
#ifdef D3_CROWD
vec3 c = (uDraw * vec4(at.xyz, 1.0)).xyz, o = A * d3As(q, p) * sc;
#else
vec3 c = (uDraw * vec4(at.xyz + uFoot, 1.0)).xyz, o = A * (d3As(q, p) - uFoot) * sc;
#endif
b = max(b, 0.02); o.y *= b; vP = c + o; vN = A * d3As(q, n); vN = normalize(vec3(vN.x * b, vN.y, vN.z * b));
vec3 tv = A * d3As(q, t);
#endif
vCol.rgb = mix(uGround.rgb, vCol.rgb, mix(1.0, b, uGround.w));
#ifdef D3_PULL
vP = d3Pull(vP);
#endif
#ifndef D3_HPX
{ vec3 e = vP - uSeat; float d = length(e); vFar = vec4(d3Far(e / d), d);
#ifdef D3_HAZEV
d3Haze(vP, d);
#endif
}
#endif
vV = eye - vP;
vec4 qi = vec4(-q.xyz, q.w); vLV = d3As(qi, vV * A) / sc;
#ifdef D3_TAN
vT = tv;
#endif
#ifdef D3_CAP
{ float w = max(uBox1.x, max(uBox1.y, uBox1.z)), r = aCut.x * w, R = abs(aCut.y) * w;
vCut = vec4(r, r < 0.0 ? -r : R, r < 0.0 ? R : r, aBake.z * uThickMax) * D3_CUTK;
float lw = min(uCapL.w * D3_CUTK / sc, 0.1 * (r == 0.0 ? vCut.w : vCut.z - vCut.y)); vec2 lr = vec2(vCut.y + lw, vCut.z - lw);
vLine = vec4(r == 0.0 ? vec2(lw, vCut.w - lw) : vec2(vCut.y > 0.0 ? lr.x * lr.x : -1.0, lr.y * lr.y), eye.y - uCut, r == 0.0 ? lw : vCut.z * vCut.z - lr.y * lr.y);
if (r < 0.0) vBake.x = 1.0;
vBake.x *= mix(uHollow.x, 1.0, exp2(-max(uCut - vP.y, 0.0) * uHollow.y)); }
#endif
#ifdef D3_GRAIN
#ifdef D3_KTILE
float gk = floor(vKind.z / 32.0 + 1e-3), ga = -2.0 * uGrainA * gk / 7.0; vGx.y = floor(vKind.z - 32.0 * gk + 0.5);
#else
vGx.y = D3_TILE; float ga = -2.0 * uGrainA;
#endif
#ifdef D3_GUV
vGA = tv; vGB = cross(vN, vGA) * ga; vGA *= ga; vGx.x = 0.0;
#else
vec3 an = abs(n); vGx.x = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0);
vec3 g1 = vGx.x < 0.5 ? vec3(0.0, 1.0, 0.0) : vGx.x < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
vGA = A * d3As(q, g1) * ga; vGB = A * d3As(q, vGx.x < 0.5 ? vec3(0.0, 0.0, 1.0) : vGx.x < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)) * ga;
#endif
#endif
#ifdef D3_STRAND

if (aUv.x > 0.0) { vL = vec3(aUv * D3_UVK * 48.0 / uGrainK, 0.0); vGx.x = 2.0; vGA = A * d3As(q, t) * (uStrand * gk / 7.0); vGB = vec3(0.0); }
#endif
gl_Position = on > 0.5 ? uShow * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
#ifdef D3_TUCK
gl_Position.z = uNigh * (gl_Position.z + gl_Position.w) - gl_Position.w;
#endif


gl_Position.z += projectionMatrix[3][2] * ((uSwap.z < 0.0 ? -uSwap.z : 0.006) * (1.0 - step(1.0, melt.x)) - max(uSwap.z, 0.0) * clamp(10.0 * melt.y - 4.0, 0.0, 1.0)) * on;
}
`;
 const VBACK=`
void main() {
vP = normalize(position) * uHaze.z; vHz = vec2(0.0, 1.0); vFar = vec4(0.0); vV = vP - uSeat; vL = vP; vLV = vP; vN = vP - uEyeC; vCol = vec4(0.0); vBake = vCol; vKind = vCol; vUv = vec2(0.0);
vec4 g = uShow * vec4(vP, 1.0);
g.z = g.w * 0.9999999;
gl_Position = uMed.w > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : g;
}
`;
 const VLAMP=`
attribute vec4 aCol, aKind;
uniform highp vec4 uDot;
D3_MOVE_TEXT
void main() {
vec3 p = d3Place(position), n = vec3(0.0, 1.0, 0.0); vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = at;
vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
#ifdef D3_MOVE
d3Move(p, n, at, q);
#endif
vL = p; vLV = n; vN = n; vBake = vec4(1.0); vUv = vec2(0.0); vFar = vec4(0.0);
vP = (uDraw * vec4(p, 1.0)).xyz;
#ifdef D3_PULL
vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
d3Haze(vP, distance(vP, uSeat));
#endif
vV = uEyeC - vP;
vec4 mv = viewMatrix * (uRootW * vec4(vP, 1.0));
float w = uDot.x * vCol.a * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), k = clamp(w, uDot.y, uDot.z);
float s = 1.0 + 0.3 * vKind.w * sin(uT * 1.7 + 61.0 * fract(p.x * 7.13 + p.z * 3.71));
vec3 c = vCol.rgb * (uDot.w * uExp * uLamps * s * min(w * w / (k * k), 1.0) * (1.0 - vHz.x) * vHz.y);
vCol = vec4(uFin > 0.5 ? d3Curve(c + 0.02) - 0.1293 : c, 0.0);
gl_PointSize = k; gl_Position = projectionMatrix * mv;
}
`;
 const SURF=`struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
vec2 d3Hz;
float d3Cov = 1.0;
float d3Edge(highp float x) { return clamp(0.5 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
float d3Soft(highp float x) { return clamp(1.0 + x / max(fwidth(x), 1e-12), 0.0, 1.0); }
vec4 d3FinO(vec3 c) {
c = mix(c, vFar.rgb, d3Hz.x);
c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
return vec4(c * d3Hz.y, d3Hz.y);
}
`;
 const FINA=`vec4 d3Fin(vec3 c, float a) {
c = mix(c, vFar.rgb * a, d3Hz.x);

float b = 1.0 - a;
c = uFin > 0.5 ? d3Curve(c + 0.12 * b) - 0.4234 * b : min(c, vec3(8.0));
return vec4(c, a) * d3Hz.y;
}
`;
 const LIGHT=`vec3 d3Light(Surf s, vec3 V) {
float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
#ifdef D3_THIN
vec3 k = clamp(nl * uWrapA + uWrapB, 0.0, 1.0) * s.sun;
float t = max(0.3 - nl, 0.0);
vec3 dif = uKeyC * k + uThruC * (t * t * s.thin) + (uFillA + uFillB * s.N.y) * s.ao;
#else
float k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun;
vec3 dif = uKeyC * k + (uFillA + uFillB * s.N.y) * s.ao;
#endif
vec3 H = normalize(V + uKey);
float nh = dot(s.N, H), r2 = s.rough * s.rough, a2 = r2 * r2;
#ifndef D3_CAP


vec2 nw = fwidth(s.N.xz); a2 += min(0.22 * dot(nw, nw), 0.18);
#endif
float q = nh * nh * (a2 - 1.0) + 1.0;
float key = min(a2 / (q * q * (2.0 * s.rough + 1.0)), 16.0) * max(nl, 0.0) * s.sun;
float e = 1.0 - nv; e = e * e; e = e * e;
float sky = (0.04 + 0.5 * e) * s.ao;
#ifdef D3_STRIP
vec3 R = s.N * (2.0 * nv) - V;
float x = abs(dot(R, uStrip.xyz) - uStrip.w);
#ifdef D3_TWO
float w = clamp(1.0 - x * 3.0, 0.0, 1.0) + clamp(1.0 - x * 9.0, 0.0, 1.0);
#else
float w = 2.0 * clamp(1.0 - x / (0.10 + 0.4 * s.rough), 0.0, 1.0);
#endif
sky *= 1.0 + 3.3 * w * clamp(R.y * 1.4, 0.0, 1.0);
#endif
return s.alb * dif + (uKeyC * (key * 0.25) + uSky * sky) * s.wet + uRim * (e * s.ao) + s.glow;
}
`;
 const DRY=`vec3 d3Dry(Surf s) {
vec3 dif = uKeyC * (clamp(dot(s.N, uKey) * uWrap.x + uWrap.y, 0.0, 1.0) * s.sun) + (uFillA + uFillB * s.N.y) * s.ao;
return s.alb * dif + s.glow;
}
`;
 const LEAF=`vec3 d3Leaf(Surf s) {
float nl = dot(s.N, uKey), k = clamp(nl * uWrap.x + uWrap.y, 0.0, 1.0), t = max(-nl, 0.0) * s.thin;
return s.alb * ((uKeyC * k + uThruC * t) * s.sun + (uFillA + uFillB * s.N.y) * s.ao) + s.glow;
}
`;
 const WATER=`vec3 d3Water(Surf s, vec3 V) {
float nl = dot(s.N, uKey), nv = max(dot(s.N, V), 0.0);
float e = 1.0 - nv; e = e * e; e = e * e;
vec3 R = s.N * (2.0 * nv) - V, H = normalize(V + uKey);
float g = max(dot(R, uKey), 0.0); g = g * g; g = g * g; g = g * g;
vec3 sky = mix(uSky, uRim, clamp(1.0 - R.y * 2.0, 0.0, 1.0)) * (0.10 + 0.9 * e) + uKeyC * (g * g * s.wet);
return s.alb * (uKeyC * max(nl * 0.4, 0.0) + uFillA) * s.ao + sky + uKeyC * (g * 0.12) + s.glow;
}
`;
 const GLASS=`vec4 d3Glass(Surf s, vec3 V) {
float nv = abs(dot(s.N, V)), e = 1.0 - nv; e = e * e; e = e * e;
vec3 R = s.N * (2.0 * nv) - V;
float w = clamp(1.0 - abs(dot(R, uStrip.xyz) - uStrip.w) * 5.0, 0.0, 1.0);
float a = clamp(s.thin * (0.08 + 0.8 * e), 0.0, 1.0);
return vec4(s.alb * uFillA * a + uSky * ((0.05 + 0.4 * e) * (1.0 + 3.0 * w) * s.thin), a);
}
`;
 const CAP=`float d3Q; vec2 d3E = vec2(-9.0), d3Pw;
float d3Fill(vec2 R, float w) { d3E = vec2(min(d3Q - R.x, R.y - d3Q), vLine.w) / max(w, 1e-12); return clamp(1.0 + d3E.x, 0.0, 1.0); }
vec2 d3Two(vec2 r) { return vec2(r.x > 0.0 ? r.x * r.x : -1e4, r.y * r.y); }
float d3Slab(vec3 d, vec3 N, float T) { d3Q = -dot(d, N); return d3Fill(vec2(0.0, 1.25 * T), dot(abs(N.xz), d3Pw)); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) { vec3 a = d + N * r; float t = dot(a, D); a = a - D * t; d3Q = dot(a, a); return abs(t) > 8.0 * R.y ? 0.0 : d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
vec3 d3On() { return vL + vLV * (1.0 - vLine.z / vV.y); }
float d3Rod() { vec3 q = d3On(); q.x -= clamp(q.x, -uRod.x, uRod.x); d3Q = dot(q, q); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ring() { vec3 q = d3On(); q.x = length(q.xz) - uRod.x; d3Q = dot(q.xy, q.xy); return d3Fill(d3Two(uRod.yz), fwidth(d3Q)); }
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; d3Q = dot(a, a); return d3Fill(d3Two(R), dot(abs(a.xz), d3Pw * 2.0)); }
void d3CapPost(float s, float isIn, vec3 P, inout vec3 L, inout Surf S) {


float cutZ = uFarD - uNearD * gl_FragCoord.w / s; gl_FragDepth = max(gl_FragCoord.z, cutZ) + 5.2e-4 * uNearD D3_YIELD;
vec3 q = isIn > 0.0 ? P : vP; float r = dot(q, q);
#ifdef D3_LEAVE
float g = uGone * uGone, e = fwidth(dot(vP, vP)); if (isIn > 0.0) e = dot(abs(q.xz), d3Pw * 2.0);
e = clamp(0.5 + (g - r) / max(e, 1e-12), 0.0, 1.0); if (e <= 0.0) discard; d3Cov *= e;
#endif
if (isIn > 0.0) {
gl_FragDepth = cutZ D3_YIELD; S.N = vec3(0.0, 1.0, 0.0); S.ao = 1.0; S.sun = 1.0; d3Cov *= isIn;

d3Hz = vec2(max(1.0 - exp2(-uHaze.x * max(vFar.w * s - uHaze.y, 0.0)) * (1.0 - d3Shut(r)), uShare), clamp(uEdge.x - r * uEdge.y, 0.0, 1.0));
#ifdef D3_LEAVE
d3Hz.x = max(d3Hz.x, (1.0 - uMed.w) * smoothstep(0.36 * g, 0.8 * g, r));
#endif
L = vL + vLV * (1.0 - s);
} else if (!gl_FrontFacing) { S.N = -S.N; S.sun = 0.0; }
}
`;
 const LINE=`float d3Rim() { return clamp(1.0 + d3E.y - d3E.x, 0.0, 1.0) * min(d3E.y, 1.0); }
bool d3Line() { return d3Rim() > 0.5; }


void d3Face(inout Surf s, vec3 L) {
vec3 g = vec3(0.5);
#ifdef D3_ARRAY
g = texture(uGrain, vec3(vec2(L.x + 0.37 * L.y, L.z + 0.61 * L.y) * uCapK, 5.0)).xyz;
#endif
float e = d3E.x / max(d3E.y, 1.5);
s.alb = mix(mix(s.alb, uCap.rgb, uCap.w) * ((0.8 + 0.6 * g.z) * clamp(0.55 + 0.08 * e, 0.0, 1.0)), uCapL.rgb, 0.5 * clamp(1.4 - abs(e - 2.8), 0.0, min(0.5 * d3E.y, 1.0)));
}
`;
 const INSIDE={slab:'d3Slab(d, vN, vCut.w)',ball:'d3Ball(d, vN, vCut.x, vCut.yz)',rod:'d3Rod()',ring:'d3Ring()',tube:'d3Tube(d, vN, vT, vCut.x, vCut.yz)',mixed:'(vCut.x == 0.0 ? d3Slab(d, vN, vCut.w) : d3Tube(d, vN, vT, vCut.x, vCut.yz))',own:'d3In(d, vN)'};
 const MELT={
 soft:'  if (vMelt < 1.0) gl_FragColor.a *= clamp(vMelt, 0.0, 1.0);',
 blend:'  if (vMelt < 1.0) gl_FragColor *= clamp(vMelt, 0.0, 1.0);',
 lean:/if\(vMelt<1\.0\)d3Out(?:\.a)?\*=clamp\(vMelt,0\.0,1\.0\);/,
 };
 const FMAIN=`
float d3Cut = 0.0;
#ifdef D3_GRAIN
vec4 d3G;
#endif
D3_LINE_TEXT
D3_BODY_TEXT
void main() {
vec3 L = vL;
#ifdef D3_GRAIN
#ifdef D3_GUV
d3G = texture(uGrain, vec3(vUv * uGrainK, vGx.y));
#else
d3G = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK, vGx.y));
#endif
#endif
#ifdef D3_LEAVE
#ifndef D3_CAP
d3Cov = min(d3Cov, d3Edge(uGone * uGone - dot(vP, vP)));
#endif
#endif
#ifdef D3_CAP

float k = vLine.z / vV.y, isIn = 0.0; vec3 d = vV * (1.0 - k);
vec3 P = vP + d; d3Pw = fwidth(P.xz);
d3E = vec2(uCut - vP.y, uCapL.w) / max(fwidth(vP.y), 1e-12);
if (gl_FrontFacing) d3Cov = step(0.0, d3E.x); else {
d3Cov = clamp(0.5 + d3E.x, 0.0, 1.0);
#ifdef D3_OWNIN
d3Q = 0.0; vec2 e = d3E;
#endif
isIn = D3_INSIDE;
#ifdef D3_OWNIN
float w = fwidth(d3Q); if (isIn > 0.0 && d3E == e) d3Fill(vCut.yz * vCut.yz, w);
#endif
}
#endif
#ifdef D3_CUTS
if (d3Cov <= 0.0) discard;
#endif
#ifdef D3_HPX
{ vec3 e = vP - uSeat; float d = length(e); d3Haze(vP, d); vFar = vec4(d3Look(e / d), d); }
#endif
d3Hz = vHz;
#ifndef D3_NOV
vec3 V = normalize(vV);
#endif
#ifdef D3_GRAIN
vec3 N = normalize(vN + vGA * (d3G.x - 0.5) + vGB * (d3G.y - 0.5));
#else
vec3 N = normalize(vN);
#endif
#ifdef D3_BOTH
N = gl_FrontFacing ? N : -N;
#endif
Surf s; s.alb = vCol.rgb; s.rough = vCol.a; s.N = N; s.ao = vBake.x; s.sun = vBake.y; s.thin = vBake.z; s.wet = vKind.y; s.glow = vec3(0.0);
#ifdef D3_CAP
d3CapPost(k, isIn, P, L, s); d3Cut = isIn > 0.0 ? 1.0 : 0.0;
#endif
d3Body(s, L);
gl_FragColor = D3_OUT;
#ifdef D3_BLEND
${MELT.blend}
#else
${MELT.soft}
#ifdef D3_SOFT
gl_FragColor.a *= d3Cov;
#endif
#endif
}
`;
 const FBACK=`uniform sampler2D uClouds;
void main() {
vec3 c = d3Far(normalize(vV));
if (uEve.w > 0.0) {
vec3 D = normalize(vN); vec4 a = texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5), g = vec4(5.8, 23.0, 138.0, 1900.0) * (dot(D, uKey) - 1.0);
float low = clamp(9.0 - 36.0 * D.y, 0.0, 1.0), k = 0.86 * uEve.w * a.w, m = uMead.w * low * a.y, r = mix(a.y, 0.6, low), o = 1.0 - m; g.w = clamp(17.4 * g.w + 1.7, 0.0, 1.0) * 14.0 + 6.0 * exp2(g.w); g.xyz = exp2(g.xyz);
c = c * (o - o * k) + uMed.rgb * (o * k * (0.74 + 0.55 * r) + m * vec3(0.46, 0.56, 0.50)) + uEve.rgb * (o * (k * (0.30 + 0.9 * r + 1.1 * g.x) + (1.0 - 0.7 * k) * (dot(g.xyz, vec3(0.16, 0.55, 1.2)) + g.w)) + 0.25 * m * g.x);
}
if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0;
gl_FragColor = vec4(c, 1.0);
}
`;
 const FLAMP='void main() { vec2 q = gl_PointCoord - 0.5; float a = max(1.0 - 4.0 * dot(q, q), 0.0); gl_FragColor = vec4(vCol.rgb * (a * (a + (1.0 - a) * uFin)), 0.0); }\n';
 const B_CAP='if (d3Cut > 0.5) d3Face(s, L); s.alb = mix(s.alb, uCapL.rgb, 0.8 * d3Rim());';
 const bodyOf=(fam,d)=>{
 const b=[];
 if(fam==='water'&&d.D3_ARRAY!==undefined)b.push('vec2 w = L.xz * uGrainK, a = texture(uGrain, vec3(w + uT * vec2(0.013, 0.021), 4.0)).xy + texture(uGrain, vec3(w.yx * 1.63 - uT * vec2(0.017, 0.011), 4.0)).xy - 1.0; s.N = normalize(s.N - uGrainA * vec3(a.x, 0.0, a.y));');
 else if(d.D3_GRAIN!==undefined)b.push(fam==='lacquer'?'':fam==='leaf'?'s.alb *= 0.62 + 0.76 * d3G.z;':'s.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;');
 if(d.D3_CAP!==undefined)b.push(B_CAP);
 return`void d3Body(inout Surf s, vec3 L) { ${b.join(' ')} }\n`;
 };
 const PRECISE=['float','int','sampler2D','sampler2DArray'].map(t=>`precision highp ${t};\n`).join('');
 const HEADV=PRECISE+'#define attribute in\n#define varying out\n#define texture2D texture\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix;\nuniform vec3 cameraPosition;\nattribute vec3 position;\n';
 const HEADF=PRECISE+'#define varying in\n#define texture2D texture\n#define gl_FragColor d3Out\nout highp vec4 d3Out;\n';
 const FAM={
 dry:{text:DRY,out:'d3FinO(d3Dry(s))',lim:[150,4],def:['D3_NOV']},
 gloss:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[177,2]},
 leaf:{text:LEAF,out:'d3FinO(d3Leaf(s))',lim:[105,1],half:true,def:['D3_NOV']},
 wet:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[237,2],def:['D3_THIN','D3_STRIP']},
 lacquer:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[197,1],def:['D3_STRIP','D3_TWO']},
 water:{text:WATER,out:'d3FinO(d3Water(s, V))',lim:[160,2]},
 glass:{text:FINA+GLASS+'vec4 d3See(Surf s, vec3 V) { vec4 g = d3Glass(s, V); return d3Fin(g.rgb, g.a); }\n',out:'d3See(s, V)',lim:[105,1]},
 haze:{lim:[200,2]},
 lamp:{lim:[15,0]},
 soft:{lim:[130,3]},
 };
 const CUTLIM={slab:148,ball:156,rod:164,ring:169,tube:170,mixed:170,own:163};
 const KNOWN={};for(const m of(UNI+VARY).matchAll(/(?:uniform|varying) (?:highp )?(\w+) ([^;]+);/g))for(const n of m[2].split(','))KNOWN[n.trim()]=m[1];
 const tidy=t=>(t||'').replace(/\b(uniform|varying)\s+((?:(?:highp|mediump|lowp)\s+)?)(\w+)\s+([^;]+);/g,(all,q,p,type,names)=>{const l=names.split(',').map(n=>n.trim()).filter(n=>KNOWN[n]!==type);return l.length?`${q} ${p}${type} ${l.join(', ')};`:'';});
 function grainOf(g){
 if(!g||!g.attributes.aCut)return 1;const D=g.userData;if(D.capK)return D.capK;
 const a=g.attributes.aCut,w=D.box?Math.max(...(D.box[1].x!==undefined?D.box[1].toArray():D.box[1])):1;let m=0;for(let i=0;i<a.count;i+=5)m=Math.max(m,Math.abs(Math.abs(a.getX(i))-Math.abs(a.getY(i)))*w);
 return(D.capK=m>0?1.1/m:.2/(D.thickMax||.2));
 }
 const old=()=>!!(THREE.COMPAT&&THREE.COMPAT.rev<150);
 function mat(family,o={}){
 const fam=family==='dry'&&o.gloss?'gloss':family,F=FAM[fam],g=o.geo,A=g?g.attributes:{};
 if(!F)throw new Error('D3.mat: no family '+family+' ('+Object.keys(FAM).join(', ')+')');
 if(!u.uGrain.value)while(!prep()){}
 const d={},is=k=>{d[k]=1;},byte=a=>(a&&a.normalized===false?'1.0':'255.0');
 const cut=o.cut||'none',cap=cut==='cap',inside=cap?(INSIDE[o.inside||'slab']&&o.inside!=='own'?o.inside||'slab':'own'):null;
 const crowd=o.crowd!==undefined?!!o.crowd:!!A.iPos,morph=o.morph!==undefined?!!o.morph:!!A.aFrom,own=Object.assign({},o.uniforms);
 if(!old())is('D3_ARRAY');
 for(const k of F.def||[])is(k);
 if(crowd)is('D3_CROWD');
 if(morph)is('D3_MORPH');
 if(o.move)is('D3_MOVE');
 if(o.still||!crowd&&!/\bq\s*(?:\.\w+\s*)?[-+*\/]?=[^=]/.test(o.move||''))is('D3_STILL');
 if(o.bare)is('D3_BARE');
 if(cut==='ride')is('D3_RIDE');
 if(o.leave)is('D3_LEAVE');
 if(cap)is('D3_CAP');
 const blend=fam==='glass'||fam==='lamp',smooth=!blend&&(cap||!!o.leave||!!o.soft);
 if(cap||o.leave)is('D3_CUTS');
 if(blend)is('D3_BLEND');else if(smooth)is('D3_SOFT');
 if(o.tuck)is('D3_TUCK');
 if(o.pull)is('D3_PULL');else if(o.haze==='pixel'&&fam!=='lamp')is('D3_HPX');else is('D3_HAZEV');
 d.D3_KINDK=byte(A.aKind);d.D3_UVK=A.aUv&&A.aUv.normalized===false?'1.0 / 65535.0':'1.0';
 const both=cap||o.side===THREE.DoubleSide||o.side==='both';
 if(both&&!cap)is('D3_BOTH');
 const gr=o.grain!==undefined&&o.grain!==null&&o.grain!==false&&!old()&&fam!=='water'&&fam!=='glass'&&F.text;
 if(gr){d.D3_GRAIN=1;if(o.grain===true)is('D3_KTILE');else d.D3_TILE=(+o.grain).toFixed(1);if(A.aUv&&(o.grainUv!==undefined?o.grainUv:o.grain===1||o.grain===2))is('D3_GUV');}
 if(gr&&o.strand)is('D3_STRAND');
 if(inside==='own')is('D3_OWNIN');
 if(cap&&(inside==='tube'||inside==='mixed'))is('D3_TAN');
 if(cap)d.D3_CUTK=inside==='own'||inside==='rod'||inside==='ring'?'1.0':'sc';
 if(cap)d.D3_YIELD=o.under?`+ ${(2.4e-4*o.under).toFixed(7)} * uNearD`:'';
 const box=(g&&g.userData.box)||[[0,0,0],[1,1,1]],flat=[box[0].x!==undefined?box[0].toArray():box[0],box[1].x!==undefined?box[1].toArray():box[1]];
 const U=Object.assign({},u,{
 uBox0:v3(...flat[0]),uBox1:v3(...flat[1]),uThickMax:v1((g&&g.userData.thickMax)||1),uFoot:v3(flat[0][0]+flat[1][0]/2,flat[0][1],flat[0][2]+flat[1][2]/2),
 uScale:v1(1),uBorn:v1(1),uMorph:v1(1),uSwap:v3(1,0,.03),uShare:v1(0),uFirst:v1(0),uGone:v1(1e4),uGround:v4(0,0,0,0),uGrainK:v1(3),uGrainA:v1(.5),uHollow:v2(.35,1/.35),
 uCap:v4(.8,.7,.6,.22),uCapL:v4(.82,.73,.66,.006),uCapK:v1(cap?grainOf(g):1),uRod:v3(1,0,1),
 },fam==='lamp'?{uDot:v4(.01,1.5,24,1)}:null,own);
 const head=UNI+(F.half?'precision mediump float;\n':''),moveText=t=>t.replace('D3_MOVE_TEXT',()=>tidy(o.move));
 let vs=UNI+VARY,fs=head+VARY+(d.D3_HPX?'vec2 vHz; vec4 vFar;\n':'')+CURVE;
 if(fam==='haze'){vs+=VBACK;fs+=FARC+FBACK;}
 else if(o.vert){vs+=CURVE+FARC+o.vert;fs+=o.frag;}
 else{
 vs+=(o.pull?PULL:'')+(d.D3_HAZEV?HAZE:'')+FARC+VERT;
 if(fam==='lamp'){vs+=CURVE+moveText(VLAMP);fs+=FLAMP;}
 else{
 vs+=moveText(VMAIN);
 fs+=(d.D3_HPX?HAZE+FARC:cap?SHUTC:'')+SURF+F.text+(cap?CAP+(inside==='own'?tidy(o.inside)+'\n':''):'')
 +FMAIN.replace('D3_LINE_TEXT',()=>(cap?LINE:'')).replace('D3_BODY_TEXT',()=>tidy(o.body)||bodyOf(fam,d)).replace('D3_INSIDE',()=>INSIDE[inside]||'').replace('D3_OUT',()=>F.out);
 }
 }
 const m=new Mat({name:'d3-'+fam,glslVersion:THREE.GLSL3,defines:d,uniforms:U,vertexShader:HEADV+vs,fragmentShader:HEADF+fs});
 m.side=fam==='haze'?THREE.BackSide:both?THREE.DoubleSide:o.side===THREE.BackSide?THREE.BackSide:THREE.FrontSide;
 if(fam==='glass'||fam==='lamp'){m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=fam==='lamp'?THREE.AdditiveBlending:THREE.NormalBlending;}
 if(fam==='haze')m.depthWrite=false;
 if(fam==='soft'){m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=THREE.NormalBlending;}
 m.toneMapped=false;
 m.userData.d3={glass:m.transparent,family:fam,cut,inside,pixelHaze:!!d.D3_HPX,leave:!!o.leave,soft:smooth,whole:!!o.leave||o.soft==='whole'};
 if(smooth){cover(m);SOFT.push(m);}
 return m;
 }
 const SOFT=[];let room=false;
 function cover(m){
 const by=room&&!m.userData.d3.whole;m.alphaToCoverage=true;m.blending=THREE.CustomBlending;
 m.blendEquation=THREE.AddEquation;m.blendSrc=by?THREE.SrcAlphaFactor:THREE.OneFactor;m.blendDst=by?THREE.OneMinusSrcAlphaFactor:THREE.ZeroFactor;m.blendEquationAlpha=THREE.MaxEquation;m.blendSrcAlpha=m.blendDstAlpha=THREE.OneFactor;
 }
 const MELT_S=.3,WZ=new Float64Array(158);
 function meltW(Z){
 if(typeof diveRate!=='function')return .015;
 if(!WZ[0])for(let i=0;i<158;i++){const z=Math.max(-8.4,7.3-i*.1);WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(z))));}
 const x=Math.min(156.999,Math.max(0,(7.3-Z)*10)),i=Math.floor(x);return WZ[i]+(WZ[i+1]-WZ[i])*(x-i);
 }
 function melting(m,on){
 const k=m.userData.d3;if(!k||k.glass||(m.transparent&&!k.melts)||!!k.melts===!!on)return;
 k.melts=!!on;m.transparent=!!on;m.alphaToCoverage=!on&&k.soft;
 if(on){m.blending=THREE.CustomBlending;m.blendEquation=m.blendEquationAlpha=THREE.AddEquation;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;}
 else if(k.soft)cover(m);else m.blending=THREE.NormalBlending;
 }
 function melt(m,here,over,w,back=.03){
 const U=m.uniforms&&m.uniforms.uSwap;if(!U)return;const a=Math.min(1,here/w),b=Math.max(0,over/w);
 U.value.set(a,b,back);melting(m,a<.5||b>.5);
 }
 function limit(m){
 const k=m.userData.d3,l=FAM[k.family].lim;
 return{f:l[0]+(k.inside?CUTLIM[k.inside]:0)+(k.pixelHaze?88:0)+(k.leave?(k.pixelHaze?14:0)+(k.inside?17:16):0),reads:k.inside?Math.max(2,l[1]):l[1]};
 }
 const GRAIN=()=>{
 const N=256;
 const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,1911520717);return((h^h>>>15)>>>0)/4294967296;};
 function vn(x,y,p,s){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,f=a*a*a*(a*(a*6-15)+10),g=b*b*b*(b*(b*6-15)+10),i0=(i%p+p)%p,j0=(j%p+p)%p,i1=(i0+1)%p,j1=(j0+1)%p;
 const q=hash(i0,j0,s),r=hash(i1,j0,s),t=hash(i0,j1,s),w=hash(i1,j1,s);
 return q+(r-q)*f+(t-q)*g+(q-r-t+w)*f*g;
 }
 const W=[0,0,0];
 function near(x,y,p,s,jit){
 const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;
 for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){
 const ci=((i+di)%p+p)%p,cj=((j+dj)%p+p)%p,px=i+di+.5+jit*(hash(ci,cj,s)-.5)-x,py=j+dj+.5+jit*(hash(ci,cj,s+7)-.5)-y,q=px*px+py*py;
 if(q<a){b=a;a=q;id=hash(ci,cj,s+13);}else if(q<b)b=q;
 }
 W[0]=Math.sqrt(a);W[1]=Math.sqrt(b);W[2]=id;
 }
 const fbm=(x,y,p,s,n)=>{let v=0,a=.5,k=0;for(let i=0;i<n;i++){v+=a*vn(x*p,y*p,p,s+i*31);k+=a;a*=.5;p*=2;}return v/k;};
 const an=(x,y,p,q,s)=>{x*=p;y*=q;const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),h=(m,n)=>hash(((i+m)%p+p)%p,((j+n)%q+q)%q,s);return(h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v;};
 const sat=x=>(x<0?0:x>1?1:x),soft=x=>{x=sat(x);return x*x*(3-2*x);};
 const WAVES=Array.from({length:16},(e,i)=>{const k=2.5+11*hash(i,1,5),a=.7+1.5*(hash(i,2,5)-.5),x=Math.round(k*Math.cos(a)),y=Math.round(k*Math.sin(a));return[x*2*Math.PI,y*2*Math.PI,hash(i,3,5)*6.283,1/Math.pow(Math.hypot(x,y)+1,1.1)];});
 let GL=0;
 const TILES=[
 (x,y)=>{
 const u=x+.11*(fbm(x,y,4,3,3)-.5),v=y+.11*(fbm(x,y,4,7,3)-.5),line=(p,q,s)=>{const f=u*p+v*q,d=Math.abs(f-Math.round(f));return(1-soft(d/.26))*soft(2.6*vn(x*14,y*14,14,s+5)-.75);},a=line(21,14,11),b=line(-17,18,13);
 near(x*30,y*30,30,3,.9);const g=soft((W[1]-W[0])/.35);near(x*8,y*8,8,23,.95);const pit=W[2]>.5?1-soft(W[0]/.13):0;GL=.22*Math.max(a,b)+.2*pit;return .30*g-.38*a-.38*b+.65*fbm(x,y,9,41,2)-.7*pit;
 },
 (x,y)=>{const X=x*20,Y=y*20,i=Math.floor(X),j=Math.floor(Y),a=X-i-.5,b=Y-j-.5,P=Math.PI,w=.5*Math.cos(P*a)+.3*Math.cos(P*(b+i+j)),f=.5*Math.cos(P*b)-.3*Math.cos(P*(a+i+j)),h=Math.max(w,f);GL=.1;return h+.16*(w>f?vn(x*128,y*40,1e6,9):vn(x*40,y*128,1e6,9))*(x>.02&&y>.02&&x<.98&&y<.98?1:0);},
 (x,y)=>{const q=.35*(fbm(x,y,4,51,2)-.5),r=.35*(fbm(x,y,4,57,2)-.5);let v=0,a=.55;for(let i=0,p=5;i<4;i++,p*=2){v+=a*(1-Math.abs(2*vn((x+q)*p,(y+r)*p,p,61+i)-1));a*=.5;}GL=.25*(.5-v);return v;},
 null,
 (x,y)=>{let v=0;for(const w of WAVES)v+=w[3]*Math.sin(w[0]*x+w[1]*y+w[2]);GL=0;return v;},
 (x,y)=>{near((x+.05*fbm(x,y,8,71,1))*8,y*8,8,73,.9);const g=1-W[0]*W[0]*1.3;GL=.22*(fbm(x,y,5,79,2)-.5)-.1*g;return .6*soft(g)+.5*fbm(x,y,6,83,3);},
 (x,y)=>{const m=fbm(x,y,5,91,2);near(x*30,y*30,30,97,.8);const b=W[2]>.3?soft(1-W[0]/.52):0;GL=-.12*b;return .9*m+.28*b*(.6+.6*W[2]);},
 (x,y)=>{near(x*13,y*13,13,101,.85);const r=.5+.2*W[2],k=W[0]/r,a=k<1?Math.sqrt(1-k*k)*r:0;near(x*24,y*24,24,107,.9);const l=W[0]/.5,c=l<1?Math.sqrt(1-l*l)*.27:0;GL=a>c+.12?-.1:.15;return Math.max(a,c+.12);},
 (x,y)=>{const X=x+.012*Math.sin(2*Math.PI*y)+.006*Math.sin(2*Math.PI*(2*y+x));const v=.42*an(X,y,9,2,201)+.55*an(X,y,23,3,203)+.55*an(X,y,52,3,207)+.30*an(X,y,118,4,211);GL=0;return v;},
 ];
 const HAIR=8,blood=(x,y)=>.8*fbm(x,y,6,231,4)+.2*fbm(x,y,31,233,2),freckle=(x,y)=>{near(x*21,y*21,21,221,.95);const n=W[2]*977|0,r=.12+.26*hash(n,3,223);return W[2]>.66?(.35+.65*hash(n,7,227))*(1-soft((W[0]-.45*r)/(.75*r))):0;};
 function*strew(h,gl){
 h.fill(0);gl.fill(.2);
 for(let i=0;i<520;i++){
 const cx=hash(i,1,9)*N,cy=hash(i,2,9)*N,a=hash(i,3,9)*6.283,l=13+12*hash(i,4,9),w=l*(.34+.16*hash(i,5,9)),ca=Math.cos(a),sa=Math.sin(a),z=.15+.75*i/520,r=Math.ceil(l),g=.3*(hash(i,6,9)-.6);
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
 const s=(x*ca+y*sa)/l,t=(y*ca-x*sa)/w,e=s*s+t*t/Math.max(.05,1-.7*s*s);
 if(e>=1)continue;
 const v=z+.16*(1-e)+.10*Math.abs(t)+.1*s,k=((Math.floor(cy)+y+N)%N)*N+(Math.floor(cx)+x+N)%N;
 if(v>h[k]){h[k]=v;gl[k]=g;}
 }
 if(i%80===79)yield 0;
 }
 }
 return function*make(){
 const out=new Uint8Array(N*N*4*TILES.length),h=new Float32Array(N*N),gl=new Float32Array(N*N);
 for(let k=0;k<TILES.length;k++){
 const f=TILES[k];
 if(!f)yield*strew(h,gl);else for(let y=0;y<N;y++){for(let x=0;x<N;x++){h[y*N+x]=f(x/N,y/N);gl[y*N+x]=GL;}if(y%8===7)yield 0;}
 let sum=0,lo=1e9,hi=-1e9,av=0;const at=(x,y)=>h[(y&255)*N+(x&255)];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=at(x+1,y)-at(x-1,y),b=at(x,y+1)-at(x,y-1),v=h[y*N+x];sum+=a*a+b*b;av+=v;if(v<lo)lo=v;if(v>hi)hi=v;}
 yield 0;
 const s=.36/Math.sqrt(sum/(2*N*N)),mean=av/(N*N),r=.5/Math.max(hi-mean,mean-lo),b8=v=>Math.max(0,Math.min(255,Math.round(255*v)));
 for(let y=0,i=k*N*N*4;y<N;y++)for(let x=0;x<N;x++,i+=4){out[i]=b8(.5+.5*s*(at(x+1,y)-at(x-1,y)));out[i+1]=b8(.5+.5*s*(at(x,y+1)-at(x,y-1)));out[i+2]=b8(.5+r*(h[y*N+x]-mean));out[i+3]=b8(.5+gl[y*N+x]);if(x===255&&y%64===63)yield 0;}
 }
 for(let y=0,i=HAIR*N*N*4;y<N;y++){for(let x=0;x<N;x++,i+=4){out[i+1]=Math.max(0,Math.min(255,Math.round(255*(.5+1.25*(blood(x/N,y/N)-.5)))));out[i+3]=128+Math.round(127*freckle(x/N,y/N));}if(y%8===7)yield 0;}
 const no=new Uint8Array(N*N*4);
 for(let y=0,i=0;y<N;y++){
 for(let x=0;x<N;x++,i+=4){const a=x/N,b=y/N;no[i]=255*soft(.5+1.5*(fbm(a,b,4,111,4)-.5));no[i+1]=255*soft(.5+1.5*(fbm(a,b,5,131,4)-.5));no[i+2]=255*soft(.5+1.4*(fbm(a,b,16,151,3)-.5));no[i+3]=255*hash(x,y,171);}
 if(y%8===7)yield 0;
 }
 return{out,no};
 };
 };
 function keep({out,no}){
 const N=256,set=(t,c)=>{t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;t.name=c;return t;};
 u.uNoise.value=set(new THREE.DataTexture(no,N,N),'d3 noise');
 u.uGrain.value=old()?u.uNoise.value:set(new THREE.DataArrayTexture(out,N,N,out.length/(N*N*4)),'d3 grain');
 }
 let made=null,far=0;
 function prep(ms=8,wait=false){
 if(u.uGrain.value)return true;
 if(wait&&!far)far=typeof FORMS!=='undefined'&&FORMS.away&&FORMS.away(`(arg, give) => { const g = (${GRAIN})()(); let r; do r = g.next(); while (!r.done); give(r.value, [r.value.out.buffer, r.value.no.buffer]); }`,null,v=>{if(!u.uGrain.value)keep(v);},()=>{far=-1;})?1:-1;
 if(wait&&far>0)return false;
 made=made||GRAIN()();
 const t0=performance.now();let r;do r=made.next();while(!r.done&&performance.now()-t0<ms);
 if(r.done){made=null;keep(r.value);}
 return r.done;
 }
 const TK=/[A-Za-z_]\w*|\d*\.?\d+(?:e[+-]?\d+)?\.?|<=|>=|==|!=|&&|\|\||\+\+|[+\-*/]=|[-+*/(){};,.<>?:=!\[\]]/g;
 function words(src,defs){
 const on=[],mac=Object.assign({},defs),out=[];
 for(const l of src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'').split('\n')){
 const m=l.match(/^\s*#\s*(ifdef|ifndef|else|endif|define)\s*(\w*)\s*(.*)$/);
 if(!m){if(on.every(Boolean))out.push(l);continue;}
 if(m[1]==='ifdef')on.push(mac[m[2]]!==undefined);else if(m[1]==='ifndef')on.push(mac[m[2]]===undefined);else if(m[1]==='else')on.push(!on.pop());else if(m[1]==='endif')on.pop();else if(on.every(Boolean))mac[m[2]]=m[3];
 }
 const all=out.join('\n'),T=all.match(TK)||[];if(T.join('').length!==all.replace(/\s+/g,'').length)throw new Error('D3: a sign in a shader that words() does not know');
 return T.flatMap(t=>(mac[t]!==undefined&&/^[A-Za-z_]/.test(t)?String(mac[t]).match(TK)||[]:[t]));
 }
 const LEAN=new Map(),EDGY=/\w/,given=(list,of)=>{for(const k in of)LEAN.set(k,{v:list[of[k]][0],f:list[of[k]][1]});};
 const sum=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36);};
 function shake(T,gone){
 const D=[],by=new Map();let i=0,n=0;
 const add=(names,text,o)=>{const d=Object.assign({names,text,keep:false},o);D.push(d);for(const k of names){const l=by.get(k);if(l)l.push(d);else by.set(k,[d]);}};
 while(i<T.length){
 const a=i;let deep=0,body=false;for(;i<T.length;i++){const t=T[i];if(t==='{'){deep++;body=true;}else if(t==='}'){if(!--deep&&T[a]!=='struct'){i++;break;}}else if(t===';'&&!deep){i++;break;}}
 const w=T.slice(a,i);if(w[0]===';')continue;
 if(w[0]==='precision'){D.push({names:[],text:w,keep:true});continue;}
 if(w[0]==='struct'){add([w[1]],w);continue;}
 const p=w.indexOf('('),e=w.indexOf('=');if(p>0&&(e<0||p<e)){if(body)add([w[p-1]],w);continue;}
 let q=0;while(/^(?:uniform|in|out|flat|const|highp|mediump|lowp)$/.test(w[q]))q++;
 const head=w.slice(0,q+1),l=[];let c=[],d2=0;for(const t of w.slice(q+1,-1)){if(t==='('||t==='[')d2++;else if(t===')'||t===']')d2--;if(t===','&&!d2){l.push(c);c=[];}else c.push(t);}l.push(c);
 for(const x of l)add([x[0]],[...head,...x,';'],{head,list:x});
 }
 const go=['main'];while(go.length)for(const d of by.get(go.pop())||[]){if(d.keep)continue;d.keep=true;for(const t of d.text)if(by.has(t))go.push(t);}
 const read=new Set(),out=[];let last=null;
 for(const d of D){
 if(!d.keep)continue;n++;let h=d.head;const io=h&&(h.includes('in')||h.includes('out'));if(io&&h.includes('in'))read.add(d.names[0]);
 if(io&&gone&&h.includes('out')&&gone(d.names[0]))h=h.filter(t=>t!=='out'&&t!=='flat');
 if(h){const k=h.join(' ');if(last&&last.k===k){last.t.push(',',...d.list);continue;}last={k,t:[...h,...d.list]};out.push(last.t);}else{last=null;out.push(d.text);}
 }
 const line=w=>{let s='';for(const t of w)s+=(s&&EDGY.test(s[s.length-1])&&EDGY.test(t[0]))||(t[0]==='-'&&s.endsWith('-'))||(t[0]==='+'&&s.endsWith('+'))||(/^\d/.test(t)&&s.endsWith('.'))?' '+t:t;return s;};
 return{text:out.map(w=>line(w)+(w[w.length-1]===';'||w[w.length-1]==='}'?'':';')).join('\n')+'\n',read};
 }
 const TYPES=/^(?:float|int|bool|[bi]?vec[234]|mat[34]|highp|mediump|lowp|const)$/,SETS_=/^[-+*\/]?=$/;
 function trim(T,gone){
 let i=0;const upto=(a,b)=>{const j=i;let d=0;do{if(T[i]===a)d++;else if(T[i]===b)d--;i++;}while(d);return T.slice(j,i);};
 const block=()=>{i++;const l=[];while(T[i]!=='}')l.push(stmt());i++;return{b:l};};
 const stmt=()=>{
 if(T[i]==='{')return block();
 if(T[i]==='if'||T[i]==='for'){const k=T[i++],c=upto('(',')'),a=stmt();let e=null;if(k==='if'&&T[i]==='else'){i++;e=stmt();}return{k,c,a,e};}
 const j=i;while(T[i]!==';')i++;i++;const w=T.slice(j,i-1);let q=0;while(TYPES.test(w[q])||(q===0&&/^[A-Z]\w*$/.test(w[0])&&/^\w/.test(w[1]||'')))q++;
 if(!q){let e=1;while(w[e]==='.'||w[e]==='[')e+=w[e]==='.'?2:w.indexOf(']',e)-e+1;return SETS_.test(w[e])?{w,to:w[0]}:{w};}
 const l=[];let c=[],d=0;for(const t of w.slice(q)){if(t==='('||t==='[')d++;else if(t===')'||t===']')d--;if(t===','&&!d){l.push(c);c=[];}else c.push(t);}l.push(c);return{q:w.slice(0,q),l};
 };
 const P=[];while(i<T.length){const j=i;let d=0;while(T[i]!==';'&&!(T[i]==='{'&&T[j]!=='struct')){if(T[i]==='{'){upto('{','}');continue;}i++;}if(T[i]===';'){i++;P.push({w:T.slice(j,i)});}else{const h=T.slice(j,i);P.push({h,name:h[h.indexOf('(')-1],body:block()});}}
 const F=P.filter(p=>p.body),names=w=>w.filter((t,k)=>/^[A-Za-z_]/.test(t)&&w[k-1]!=='.');
 for(let more=true,impure=new Set();more;){
 more=false;const own=new Map(F.map(f=>[f,new Set(names(f.h))])),walk=(n,f)=>{if(n.b)n.b.forEach(x=>walk(x,f));else if(n.k){f(n);walk(n.a,f);if(n.e)walk(n.e,f);}else f(n);};
 for(const f of F)walk(f.body,n=>{if(n.l)for(const x of n.l)own.get(f).add(x[0]);});
 impure=new Set(F.filter(f=>f.name==='main'||/\b(?:in)?out\b/.test(f.h.join(' '))).map(f=>f.name));const does=w=>w.some(t=>impure.has(t));
 for(let on=true;on;){on=false;for(const f of F)if(!impure.has(f.name))walk(f.body,n=>{if(!impure.has(f.name)&&((n.to&&!own.get(f).has(n.to))||does(n.c||n.w||n.l.flat()))){impure.add(f.name);on=true;}});}
 for(const f of F){
 const read=new Set();let see=null;
 for(const g of F)see=w=>{for(const t of names(w))if(g===f||!own.get(f).has(t))read.add(t);},walk(g.body,n=>{if(n.k)see(n.c);else if(n.l)n.l.forEach(x=>see(x.slice(1)));else see(n.to?n.w.slice(1):n.w);});
 const args=f.h.slice(f.h.indexOf('(')),dead=t=>!read.has(t)&&!args.includes(t)&&t!=='gl_Position'&&t!=='gl_PointSize'&&(own.get(f).has(t)||gone(t));
 const cut=n=>{
 if(n.b){n.b=n.b.map(cut).filter(Boolean);return n.b.length?n:null;}
 if(n.k){n.a=cut(n.a);if(n.e)n.e=cut(n.e);if(!n.a&&!n.e&&!does(n.c)){more=true;return null;}if(!n.a)n.a={b:[]};return n;}
 if(n.l){const k=n.l.filter(x=>!(dead(x[0])&&!does(x)));if(k.length<n.l.length)more=true;n.l=k;return k.length?n:null;}
 if(n.to?dead(n.to)&&!does(n.w):n.w[1]==='('&&F.some(g=>g.name===n.w[0])&&!does(n.w)){more=true;return null;}return n;
 };
 f.body=cut(f.body)||{b:[]};
 }
 }
 const say=n=>(n.b?['{',...n.b.flatMap(say),'}']:n.k?[n.k,...n.c,...say(n.a),...(n.e?['else',...say(n.e)]:[])]:n.l?[...n.q,...n.l.flatMap((x,k)=>(k?[',',...x]:x)),';']:[...n.w,';']);
 return P.flatMap(p=>(p.body?[...p.h,...say(p.body)]:p.w));
 }
 let half=null;
 function lean(m){
 const d=m.userData.d3;if(!d||d.defs||!m.isRawShaderMaterial)return false;
 const key=sum(JSON.stringify(m.defines)+m.vertexShader+m.fragmentShader);let L=LEAN.get(key);
 if(!L){
 if(!half||half.key!==key){half={key,w:words(m.fragmentShader,m.defines)};return true;}
 if(!half.f){half.f=shake(half.w);half.w=null;return true;}
 const f=half.f,gone=n=>!f.read.has(n);if(!half.w){half.w=trim(words(m.vertexShader,m.defines),gone);return true;}
 LEAN.set(key,L={f:f.text,v:shake(half.w,gone).text});half=null;
 }
 d.defs=m.defines;m.defines={};m.vertexShader=L.v;m.fragmentShader=L.f;return false;
 }
 const WIDTH={float:1,bool:1,int:1,vec2:2,vec3:3,vec4:4,bvec2:2,bvec3:3,mat3:9,mat4:16,void:0,sampler2D:0,sampler2DArray:0};
 const EACH={abs:1,min:1,max:1,step:1,floor:1,fract:1,sign:1,mod:2,sqrt:4,inversesqrt:4,exp:4,exp2:4,log2:4,sin:4,cos:4,acos:4,asin:4,atan:4,pow:8,dFdx:1,dFdy:1,fwidth:3};
 const BUILT={d3Out:4,gl_FragDepth:1,gl_FragCoord:4,gl_FrontFacing:1,gl_PointCoord:2,gl_FragColor:4,gl_Position:4,gl_PointSize:1,position:3,normal:3,uv:2,modelMatrix:16,viewMatrix:16,modelViewMatrix:16,projectionMatrix:16,cameraPosition:3,isOrthographic:1};
 function count(src,defs){
 const T=words(src,defs).filter(t=>!['highp','mediump','lowp','flat','const','smooth'].includes(t));
 let i=0,env={},reads=0;const structs={},glob=Object.assign({},BUILT),fns={};
 const pk=()=>T[i],nx=()=>T[i++],eat=x=>{if(T[i]!==x)throw new Error('D3.ops: want '+x+' got '+T.slice(Math.max(0,i-8),i+5).join(' '));i++;};
 const R=(w,o,c)=>({w,o,c});
 const bin=(a,b,t)=>{
 if(t==='*'&&(a.w>4||b.w>4)){const m=Math.max(a.w,b.w),n=m===9?3:4,v=Math.min(a.w,b.w);return v===1?R(m,a.o+b.o+m):v===m?R(m,a.o+b.o+n*n*(2*n-1)):R(n,a.o+b.o+n*(2*n-1));}
 const w=Math.max(a.w,b.w);return R(w,a.o+b.o+(a.c&&b.c?0:w),a.c&&b.c);
 };
 const post=e=>{for(;;){if(pk()==='.'){nx();const f=nx();if(e.s){const w=structs[e.s][f];e=R(w,e.o);}else e=R(f.length,e.o,e.c);}else if(pk()==='['){nx();const k=expr();eat(']');e=R(e.w===16?4:e.w===9?3:1,e.o+k.o);}else if(pk()==='++'){nx();e=R(e.w,e.o+1);}else return e;}};
 function prim(){
 const t=nx();
 if(t==='('){const e=expr();eat(')');return post(e);}
 if(t==='-'||t==='+'||t==='!'){const e=prim();return R(e.w,e.o,e.c);}
 if(/^[\d.]/.test(t))return R(1,0,true);
 if(t==='true'||t==='false')return R(1,0,true);
 if(pk()==='('){
 nx();const a=[];while(pk()!==')'){a.push(expr());if(pk()===',')nx();}eat(')');
 const o=a.reduce((s,x)=>s+x.o,0),w=a.length?Math.max(...a.map(x=>x.w)):0,c=a.every(x=>x.c);let r;
 if(WIDTH[t]!==undefined)r=R(WIDTH[t],o,c);else if(t==='dot')r=R(1,o+2*w-1);else if(t==='length')r=R(1,o+2*w+3);else if(t==='distance')r=R(1,o+3*w+3);
 else if(t==='normalize')r=R(w,o+4);else if(t==='mix')r=R(w,o+3*w);else if(t==='clamp')r=R(w,o+2*w);else if(t==='smoothstep')r=R(w,o+7*w);else if(t==='reflect')r=R(w,o+4*w);else if(t==='cross')r=R(3,o+9);
 else if(t==='texture'||t==='texture2D'||t==='textureLod'){reads++;r=R(4,o);}else if(t==='transpose')r=R(w,o);else if(EACH[t])r=R(w,o+(c?0:EACH[t]*w),c);
 else if(fns[t]){reads+=fns[t].reads;r=fns[t].s?{w:0,o:o+fns[t].o,s:fns[t].s}:R(fns[t].w,o+fns[t].o);}else throw new Error('D3.ops: no function '+t);
 return post(r);
 }
 const v=env[t]!==undefined?env[t]:glob[t];if(v===undefined)throw new Error('D3.ops: no name '+t+' in '+T.slice(Math.max(0,i-8),i+4).join(' '));
 return post(typeof v==='string'?{w:0,o:0,s:v}:R(v,0));
 }
 const lv=(ops,next)=>()=>{let a=next();while(ops.includes(pk())){const t=nx();a=bin(a,next(),t);}return a;};
 const mulE=lv(['*','/'],prim),add=lv(['+','-'],mulE),logic=lv(['&&','||'],()=>{let a=add();while(['<','>','<=','>=','==','!='].includes(pk())){nx();const b=add();a=R(1,a.o+b.o+1);}return a;});
 function expr(){const a=logic();if(pk()==='?'){nx();const b=expr();eat(':');const c=expr();return R(Math.max(b.w,c.w),a.o+Math.max(b.o,c.o));}return a;}
 function plain(){const e=prim(),op=nx();if(op===';'||op===')'){i--;return e.o;}const r=expr();return e.o+r.o+(op==='='?0:bin(R(e.w,0),R(r.w,0),op[0]).o);}
 function stmt(){
 const t=pk();
 if(t===';'){nx();return 0;}
 if(t==='{')return block();
 if(t==='if'){nx();eat('(');const c=expr();eat(')');const a=stmt();let b=0;if(pk()==='else'){nx();b=stmt();}return c.o+Math.max(a,b);}
 if(t==='for'){const s=T.slice(i,i+16).join(' ').match(/^for \( int (\w+) = (\d+) ; \1 < (\d+) ; \1 \+\+ \)/);if(!s)throw new Error('D3.ops: a loop with whole numbers only');env[s[1]]=1;i+=14;const r0=reads,n=+s[3]-+s[2],b=stmt();reads=r0+(reads-r0)*n;return b*n;}
 if(t==='return'){nx();const e=pk()===';'?R(0,0):expr();eat(';');return e.o;}
 if(t==='discard'){nx();eat(';');return 0;}
 if((WIDTH[t]!==undefined||structs[t])&&/^[A-Za-z_]/.test(T[i+1])){nx();let s=0;for(;;){const n=nx();env[n]=structs[t]?t:WIDTH[t];if(pk()==='='){nx();s+=expr().o;}if(pk()===','){nx();continue;}eat(';');return s;}}
 const s=plain();eat(';');return s;
 }
 function block(){eat('{');let s=0;while(pk()!=='}')s+=stmt();eat('}');return s;}
 while(i<T.length){
 const t=nx();
 if(t===';')continue;
 if(t==='precision'){nx();eat(';');continue;}
 if(t==='struct'){const n=nx();eat('{');const f={};while(pk()!=='}'){const y=nx();do{if(pk()===',')nx();f[nx()]=WIDTH[y];}while(pk()===',');eat(';');}eat('}');eat(';');structs[n]=f;continue;}
 if(t==='uniform'||t==='in'||t==='out'){const y=nx();do{if(pk()===',')nx();glob[nx()]=WIDTH[y];}while(pk()===',');eat(';');continue;}
 const n=nx();
 if(pk()!=='('){i--;do{if(pk()===',')nx();glob[nx()]=WIDTH[t];if(pk()==='='){nx();expr();}}while(pk()===',');eat(';');continue;}
 eat('(');env={};while(pk()!==')'){let y=nx();if(['in','out','inout'].includes(y))y=nx();if(y==='void')continue;env[nx()]=structs[y]?y:WIDTH[y];if(pk()===',')nx();}eat(')');
 if(pk()===';'){nx();continue;}
 reads=0;fns[n]={w:WIDTH[t]||0,s:structs[t]?t:null,o:0,reads:0};const o=block();fns[n].o=o;fns[n].reads=reads;
 }
 return fns.main;
 }
 function ops(m){const v=count(m.vertexShader,m.defines),f=count(m.fragmentShader.replace(MELT.soft,'').replace(MELT.blend,'').replace(MELT.lean,''),m.defines);return{v:v.o,f:f.o,reads:f.reads};}
 return{u,apply,dim,out,outside(mats){for(const m of mats)for(const k in out)if(m.uniforms&&m.uniforms[k])m.uniforms[k]=out[k];},dusk,mood,mat,melt,melting,meltW,leave,AIR,NIGH,edge:Z=>{const v=new THREE.Vector2();zone(EDGE,Z,v);return v;},px,lin,ops,limit,lean,hook,given,leaned:()=>LEAN,first,prep,curve,uncurve,FAM};
})();
return D3;
})();
yield;const BODY_HOLD={u:{value:new THREE.Vector4()},glsl:`uniform highp vec4 uHold;
void d3Hold(inout vec3 p) {
if (uHold.w < 0.5) return;
vec3 o = p - uHold.xyz; float t = -0.7071 * (o.x + o.z); vec2 e = vec2(0.7071 * (o.x - o.z) - 0.63, o.y + 0.916 - (0.017 - 0.078 * t) * t), k = abs(e) / vec2(1.31 + (0.024 * t - 0.047) * t, 1.09 + 0.063 * t);
float r = pow(k.x + 1e-4, 2.4) + pow(k.y + 1e-4, 2.4); if (r > 1.0) { e *= pow(r, -0.4167) - 1.0; p += vec3(0.7071 * e.x, e.y, -0.7071 * e.x); }
}
`};
const bodyAir=(AWAY,ROOM,inside)=>{
 const HOLD=[-.62,-.8];
 const close=new THREE.Vector2(),edge=new THREE.Vector4(),sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};let was=99,ar=-1;
 const SOFT={uFillA:[.82,1.09,.98,.87],uFillB:[.82,1.09,.98,.87],uSky:[.70,1.06,1,.92],uRim:[.85,.62,.56,.50]},NAMES=Object.keys(SOFT),soft=Object.fromEntries(NAMES.map(k=>[k,new THREE.Vector3()])),seen=NAMES.map(()=>new THREE.Vector3(-9,0,0));let at=99;
 function now(){
 const Z=D3.u.uZ.value,m=D3.u.uMed.value;let same=Z===at;for(let i=0;i<NAMES.length;i++)if(!seen[i].equals(D3.u[NAMES[i]].value))same=false;
 if(!same){at=Z;const on=sm((HOLD[0]-Z)/(HOLD[0]-HOLD[1]));
 for(let i=0;i<NAMES.length;i++){const n=NAMES[i],v=seen[i].copy(D3.u[n].value),T=SOFT[n],a=T[0],r=T[1],g=T[2],b=T[3],l=v.x*.3+v.y*.5+v.z*.2;soft[n].set(v.x+(l*r-v.x)*a*on,v.y+(l*g-v.y)*a*on,v.z+(l*b-v.z)*a*on);}}
 if(Z===was&&m.w===ar)return;was=Z;ar=m.w;const T=ar>.5?ROOM:AWAY;
 if(Z>=T[0][0]){close.copy(D3.u.uClose.value);edge.copy(D3.u.uEdge.value);was=99;return;}
 let i=0;while(i<T.length-2&&Z<T[i+1][0])i++;const a=T[i],b=T[i+1],k=sm((a[0]-Z)/(a[0]-b[0])),y=a[2]*Math.pow(b[2]/a[2],k),x=a[1]*Math.pow(b[1]/a[1],k),d=1/(y*y-x*x);
 if(ar>.5){close.set(1e3,2e3);edge.set(y*y*d,d,1,D3.AIR);}else{close.set(x,y);edge.set(1,0,1,D3.AIR);}
 }
 const o={uClose:{get value(){now();return close;}},uEdge:{get value(){now();return edge;}}};
 for(const n in SOFT)o[n]={get value(){now();return soft[n];}};
 if(inside){const none=new THREE.Vector4(),night=()=>D3.u.uZ.value<AWAY[0][0],W=['#6e2c21','#4c1b15'].map(h=>D3.lin(h).map(D3.uncurve)),med=new THREE.Vector4(),top=new THREE.Vector3(),warm=()=>(D3.dim.med.w>.5?0:1-sm((-1.62-D3.u.uZ.value)/.26));
 for(const[n,a]of[['uMed',()=>{const m=D3.dim.med,k=warm(),c=W[0];return med.set(m.x+(c[0]-m.x)*k,m.y+(c[1]-m.y)*k,m.z+(c[2]-m.z)*k,m.w);}],['uTop',()=>{const m=D3.dim.top,k=warm(),c=W[1];return top.set(m.x+(c[0]-m.x)*k,m.y+(c[1]-m.y)*k,m.z+(c[2]-m.z)*k);}],['uEve',()=>none],['uMead',()=>none]])o[n]={get value(){return night()?a():D3.u[n].value;}};}
 else{const none=new THREE.Vector4(),lawn=new THREE.Vector4(),low=new THREE.Vector3(),on=()=>D3.u.uZ.value<AWAY[0][0]&&D3.u.uMed.value.w<.5,dark=()=>{const v=D3.dim.v;low.set(.040*v.x,.066*v.y,.020*v.z);return low;};
 for(const[n,a]of[['uMed',()=>{const c=dark();return lawn.set(c.x,c.y,c.z,0);}],['uTop',dark],['uEve',()=>none],['uMead',()=>none]])o[n]={get value(){return on()?a():D3.u[n].value;}};}
 return{uEdge:o.uEdge,uClose:o.uClose,own(mats){for(const m of mats)for(const k in o)if(m.uniforms&&m.uniforms[k])m.uniforms[k]=o[k];}};
};
yield;const BODY_FAR=bodyAir([[-.35,26.7,33.3],[-.7,14,30],[-1.0,10,24],[-1.25,9,20],[-1.5,8,21],[-1.65,7,19],[-1.88,5.5,11],[-3,5.5,11]],[[-.35,26.7,33.3],[-.7,14,19],[-1.0,7,9.5],[-1.5,6.5,9],[-1.8,5.5,8],[-3,5.5,8]],true);
yield;const BODY_OPENS=[-.46,-.97],bodyOpen=Z=>{const x=Math.min(1,Math.max(0,(BODY_OPENS[0]-Z)/(BODY_OPENS[0]-BODY_OPENS[1])));return 1-Math.pow(1-x,2.2);};
const FORM_PX=(name,i)=>{const s=FORMS.stats(name);return s.px?(Array.isArray(s.px)?s.px[i]:s.px):0;};
yield;const SCALE={
 win:0.6,y:-0.76,low:[104,206],nTop:7,nBot:-9,top:0.82,
 xr:{at:[1.368,1.4444,0.865],lean:-0.2,win:0.297,ry:-0.706,lx:0.297,top:0.52,bot:-0.434,cell:0.1,value:0.106},
 cell:26,value:30,tall:15,
 line:[1.6,2.6],fine:[5,14],
 shade:{page:0.7,vr:0.7,ar:0.85},
 grow:[0.1,0.3],
 eye:[0.83,2.92],
 lay:{len:1.2,rx:-0.6,ry:-0.76,lx:1.05,top:0.215,per:0.061,phone:0,cell:0.065,value:0.075,u:0.0025,side:1},
};
yield;const TAPE={n:12,keep:10.5,run:[-13.5,7.5],from:diveZ(215.7),to:diveZ(224.3),page:[22,38],xr:[.07,.135]},TAPE_U={value:new THREE.Vector2(-99,0)};
yield;const TAPE_LIT=`float tapeOn(float x, float s) { return smoothstep(-0.5, 0.5, x) * (1.0 - smoothstep(${(TAPE.keep-1).toFixed(1)}, ${TAPE.keep.toFixed(1)}, x)) * step(${TAPE.run[0].toFixed(1)}, s); }
`;
SETS.liver=function(K){
 const{THREE}=K,set=K.newSet('liver'),L=ZL('size_liver'),U=ZF('size_liver')/2,Rd=PL.body.Rd/U,WIDE=.12,Z0=-.46,Z1=-2.45,NAME='organs.liver',COMB=.56;
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},px=Z=>DIVE_PX*WIDE/U*Math.pow(10,L-Z),on=Z=>Z<Z0&&Z>Z1;
 const N={uComb:{value:null},uNet:{value:new THREE.Vector2(0,0)},uDusk:{value:new THREE.Vector3(0,.7,1)},uLamp:LOB_GLEAM.uLamp,uHole:LOB_FILM.uHole,uHold:BODY_HOLD.u,uThin:{value:new THREE.Vector3(...D3.lin('#a84a34'))},uRim2:{value:new THREE.Vector4(0,0,0,1)}};
 const MOVE=LOB_FILM.glsl+BODY_HOLD.glsl+`uniform vec3 uDusk, uLamp; uniform vec2 uNet; varying vec3 vGleam; varying vec4 vHere;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vBake.y = uDusk.y * mix(vBake.y, 1.0, uDusk.x); vBake.x *= uDusk.z; vBake.w = 1.0; vUv = p.xz * ${(1/COMB).toFixed(4)} + 0.5; vHere.zw = 1.25 * uNet * smoothstep(0.0, 0.3, n.y); vGleam.z = 0.75 - 0.5 * vHere.z; vCol.rgb *= 0.8; vCol.a = 0.62; bool cord = vKind.x > 0.5 && vKind.x < 1.5; vKind.y = cord ? 0.36 : 0.26; vBake.z = cord ? 0.6 : 0.0; vGleam.y = cord ? -0.36 : -0.39; d3Hold(p);
}`;
 const BODY=`uniform sampler2D uComb; uniform highp vec4 uRim2; uniform vec3 uThin; varying vec3 vGleam; varying vec4 vHere;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uComb, vUv); float q = dot(vHere.xy, vHere.xy); d3Cov *= min(q * uRim2.z + uRim2.w, 1.0); if (d3Cov < 0.004) discard;
s.alb *= vGleam.z + c.b + vHere.z * c.r - vHere.w * c.g;
float h = vGleam.x, g = max(c.a * 0.86 + vGleam.y, 0.0), w = g * g; h *= h; h *= h; h *= h; g = h * h; s.rough -= w; s.glow = uThin * max(uRim2.x - q * uRim2.y, 0.0) + uSky * (h * (0.0666 + w * g * g));
}
`,GLEAMV=m=>{m.vertexShader=m.vertexShader.replace(/}\s*$/,'  vHere.xy = lobHole(vP.xz); vGleam.x = 1.0764 * max(dot(vN, normalize(uLamp + normalize(vV) + 0.05 * vec3(sin(uT * 1.309 + 0.9 * vP.z), 0.0, sin(uT * 1.309 + 1.1 * vP.x + 1.0)))), 0.0);\n}\n');return m;};
 const S2=x=>x*x;
 const here=Z=>on(Z)&&!(DIVE.xr&&Z<-2.32);
 let mesh=null,tris=0,lv=[];
 return Object.assign(set,{
 L,Lkey:'size_liver',child:diveChild('liver'),files:['organs'],far:null,prime:[],labels:[],
 *build(){
 N.uComb.value=FORMS.tex('organs.comb');N.uComb.value.wrapS=N.uComb.value.wrapT=THREE.MirroredRepeatWrapping;const geo=FORMS.geo(NAME,0);
 mesh=new THREE.Mesh(geo,GLEAMV(D3.mat('wet',{geo,soft:true,tuck:true,move:MOVE,body:BODY,uniforms:N})));mesh.name=NAME;mesh.renderOrder=-1.95;mesh.frustumCulled=false;mesh.visible=false;set.group.add(mesh);set.mats.push(mesh.material);BODY_FAR.own([mesh.material]);set.prime.push(geo);
 tris=geo.index.count/3;lv=[{px:FORM_PX(NAME,0),tris}];
 },
 update(S){
 const Z=S.dz;LOB_FILM.at(Z);mesh.visible=here(Z);if(!mesh.visible)return;
 LOB_GLEAM.at(Z);{const r=LOB_FILM.uHole.value.z,w=.18+.30*Math.max(0,r),v=.45*w;
 const a=r<0?Math.max(0,1+r/w):1+r*r/(S2(r+w)-r*r),b=r<0?(a?a/S2(r+w):0):(a-1)/(r*r||1)||1/(w*w),d=r<0?Math.min(1,-r/v):-r*r/(S2(r+v)-r*r);N.uRim2.value.set(a,b,r<0?(d<1?(1-d)/S2(r+v):0):1/(S2(r+v)-r*r),d);}
 {const open=Z<LOB_FILM.OPENS+.1;D3.melting(mesh.material,open);mesh.renderOrder=open?-.05:-1.95;}
 N.uNet.value.set(.70*sm(-1.2,-1.5,Z),.62*sm(-.7,-1.1,Z));
 N.uDusk.value.set(sm(-1.35,-1.7,Z),.7,.3+.7*bodyOpen(Z));
 },
 load(Z){return here(Z)?[{family:'wet',share:bodyOpen(Z)*(1-.8*sm(LOB_FILM.OPENS,-2.05,Z))*Math.min(.8,.20*Math.pow(10,-2*(Z+.75))),over:1.05,ops:D3.ops(mesh.material).f,name:'liver'}]:[];},
 counts(Z){const k=here(Z)?0:-1;return{draws:k<0?0:1,tris:k<0?0:tris,points:0,segs:0,glass:0,models:[{name:NAME,px:px(Z),level:k,levels:lv,here:k>=0}]};},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-Rd,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.liver,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s*Rd,view);},
 });
};
yield;const LOB_EDGE={
 uPiece:{value:1e6},uEdge:{value:new THREE.Vector4(1,0,0,400)},uDell:{value:new THREE.Vector3(1e6,0,0)},FROM:-2.12,uFillA:{value:new THREE.Vector3()},uSky:{value:new THREE.Vector3()},uRim:{value:new THREE.Vector3()},
 warm(o,u,w,r,g,b){const v=o.value.copy(u.value);v.x*=1+(r-1)*w;v.y*=1+(g-1)*w;v.z*=1+(b-1)*w;},
 at(Z){
 {const k=DIVE.xr&&!DIVE.ar&&Z<-4.2?Math.min(1,(-4.2-Z)/.5):0,q=k*k*(3-2*k);this.uDell.value.set(k?Math.max(3.4,34*CELL_WIN.wide(Z)*1e-6/Math.pow(10,Z)):1e6,q/5,1.3);}
 this.uEdge.value.copy(D3.u.uEdge.value);const on=DIVE.ar&&Z<this.FROM,k=Math.min(1,Math.max(0,(this.FROM-Z)/.5));this.on=on;
 {const w=on?k:0,U=D3.u;this.warm(this.uFillA,U.uFillA,w,2.6,1.9,1.05);this.warm(this.uSky,U.uSky,w,1.3,1.1,.8);this.warm(this.uRim,U.uRim,w,.8,.45,.2);}
 if(!on){this.uPiece.value=1e6;return;}
 const w=Math.pow(10,Math.max(0,-4.45-Z))*CELL_WIN.wide(Z);this.uPiece.value=14*Math.pow(2.15/14,k*k*(3-2*k))*w;this.uEdge.value.set(1,0,0,400);
 },
 glsl:`
uniform highp float uPiece; uniform highp vec3 uDell; vec4 lobRoll = vec4(1.0, 0.0, 0.0, 0.0);
float lobOut(vec2 u) { float a = atan(u.y, u.x) + 0.14 * sin(2.0 * u.x + 1.0), g = mod(a + 7.0, 0.8976) - 0.4488; return uPiece * (0.95 + 0.05 * u.x * u.y) / cos(g); }
vec3 lobBent(vec3 P) {
float r = length(P.xz); vec2 u = P.xz / max(r, 1e-4);
if (uDell.y > 0.0) { float w = r - uDell.x; if (w <= 0.0) return P; float h = min(w * uDell.y, uDell.z), a = min(w, uDell.z / uDell.y), l = w - a, d = uPlane - P.y, q = h * h;
float S = 1.0 - q / 6.0 * (1.0 - q / 20.0 * (1.0 - q / 42.0)), K = 0.5 * h * (1.0 - q / 12.0 * (1.0 - q / 30.0 * (1.0 - q / 56.0))), t = h * S, c = 1.0 - h * K;
lobRoll = vec4(c, -t, u); return vec3(u * (uDell.x + a * S + l * c + d * t), uPlane + a * K + l * t - d * c).xzy; }
return P;
}
float lobPast(vec2 m) { float l = length(m); return uPiece > 1e5 ? -9.0 : l * uScale - lobOut(m / max(l, 1e-4)); }
vec3 lobStand(vec3 n) { float a = dot(n.xz, lobRoll.zw); return vec3(n.xz + lobRoll.zw * (a * lobRoll.x + n.y * lobRoll.y - a), n.y * lobRoll.x - a * lobRoll.y).xzy; }
vec3 lobFlat(vec3 n) { float a = dot(n.xz, lobRoll.zw), y = n.y; return vec3(n.xz + lobRoll.zw * (a * lobRoll.x - y * lobRoll.y - a), y * lobRoll.x + a * lobRoll.y).xzy; }
`,
 on1(m,asked){const a=m.vertexShader,L=/(vN = normalize\(vec3\((?:m\.x \* b, m\.y, m\.z \* b|vN\.x \* b, vN\.y, vN\.z \* b)\)\);)/g,b=a.replace(L,'$1 '+(asked?'{ float d = uPlane - vP.y; vP = lobOn - d * vec3(lobRoll.zw * lobRoll.y, lobRoll.x).xzy; }':'vP = lobBent(vP);')+' vN = lobStand(vN);');if((a.match(L)||[]).length!==2)throw new Error('lobule: the look has moved its lines');m.vertexShader=b.includes('vec3 lobBent(')?b:b.replace('void main() {',()=>this.glsl+'void main() {');Object.assign(m.uniforms,{uPiece:this.uPiece,uEdge:this.uEdge,uDell:this.uDell,uFillA:this.uFillA,uSky:this.uSky,uRim:this.uRim});return m;},
};
yield;const LOB_GLEAM={
 uLamp:{value:new THREE.Vector3(-.35,.62,-.70)},
 at(Z){const t=Math.min(1,Math.max(0,(-1.75-Z)/.4));this.uLamp.value.set(-.35,.62,-.70).lerp(D3.u.uKey.value,t*t*(3-2*t));},
};
yield;const LOB_FILM={
 uHole:{value:new THREE.Vector4(0,0,0,1)},OPENS:-99,TOP:6e-3,UNDER:-2.26,EYE:{xr:[0,1.944,3.333],page:[-1.95,2.87,.4]},
 at(Z){
 const u=Math.pow(10,Z)/2,e=D3.u.uSeat.value.toArray(),R=PL.body.Rd,x=Math.min(1,Math.max(0,(this.OPENS-Z)/.8));let k=this.TOP/e[1];for(let i=0;i<3;i++)k=(this.TOP-(e[0]*e[0]+e[2]*e[2])*k*k/(2*R))/e[1];
 const r=3.3*(1-(1-x)*(1-x))*(DIVE.ar?1+5*Math.min(1,Math.max(0,(-1.9-Z)/.45))**2:1);this.uHole.value.set(e[0]*k/u,e[2]*k/u,r>0?r:Math.max(-1,10*(this.OPENS-Z)),(this.TOP-(e[0]*e[0]+e[2]*e[2])*k*k/(2*R))/u);
 },
 glsl:`
uniform highp vec4 uHole;
vec2 lobHole(vec2 p) { p -= uHole.xy; return vec2(1.05 * p.x + 0.09 * p.y, 0.09 * p.x + 0.93 * p.y); }
float lobOpen(vec2 p) { return length(lobHole(p)) - uHole.z; }
`,
};
yield;const LOB_TONE=`
float lobEven(vec2 c) { return 0.5 + 0.5 * sin(c.x * 0.41 + 1.9 * sin(c.y * 0.23)) * sin(c.y * 0.37 + 1.7 * sin(c.x * 0.19 + 1.0)); }
vec3 lobTone(vec2 c, float tone, float even) {
float slow = sin(c.x * 0.063 + 1.7 * sin(c.y * 0.041 + 0.6)) * sin(c.y * 0.055 + 1.4 * sin(c.x * 0.037)), hue = fract(tone * 7.0);
return uWall * ((1.36 + 0.52 * tone + 0.24 * even) * (1.0 + 0.14 * slow)) * mix(vec3(0.90, 1.20, 1.18), vec3(1.05, 0.84, 0.84), hue);
}
`;
yield;const LOB_RISE=`
uniform highp float uFront, uPix;
float lobRise(vec2 m, float px) { float r = length(m); return smoothstep(0.0, 130.0, uFront - r) * smoothstep(7.0, 22.0, px) * smoothstep(470.0, uPiece > 1e5 ? 330.0 : 430.0, r + 26.0 * sin(m.x * 0.047 + 1.3 * sin(m.y * 0.031)) * sin(m.y * 0.039 + 0.7)); }
float lobPx(vec3 S, float far) { return 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); }
`;
const lobRisen=(Z,sm)=>{const e=D3.u.uSeat.value,y=e.y-D3.u.uPlane.value,far=Math.hypot(e.x,y,e.z),pix=Math.pow(10,Z)/740*1e6/3.86/CELL_WIN.wide(Z);return sm(0,130,1150*(-2.95-Z))*sm(7,22,9*Math.min(1,Math.max(.28,1.2*y/far))/Math.max(far*pix,.17));};
yield;const CELL_MOVE=LOB_EDGE.glsl+LOB_RISE+`
uniform highp float uSink, uWhole; uniform highp vec4 uUnder;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec2 b = abs((p.xz - uUnder.xy) * uUnder.zw); if (max(b.x, b.y) < 0.97) p.y += 9.0;
if (uPiece < 1e5) {
if (uWhole > 0.5) { vec2 m = (vKind.xz - 128.0) * 4.0; float o = smoothstep(-0.12, 0.08, lobPast(m) + 0.24 * (fract(m.x * 0.37 + m.y * 0.73) - 0.5)); p.xz = mix(p.xz, m, o); p.y = mix(p.y, 30.0, o); }
else { float l = length(p.xz) * uScale, R = lobOut(p.xz / max(length(p.xz), 1e-3)) - 0.28; if (l > R) { p.xz *= R / l; p.y = uWhole < 0.0 ? p.y + 40.0 : max(p.y, 20.0); } }
}
vKind.x *= 1.0 - max(uWhole, 0.0);
vec3 S = lobFlat(uSeat - lobBent(vec3(p.x * uScale, uPlane, p.z * uScale))); float k = lobRise(p.xz, lobPx(S, length(S)));
p.y = p.y * (0.12 + 0.88 * k) + uSink + 2.5 * (1.0 - smoothstep(-20.0, 25.0, uFront - length(p.xz)));
vUv.y += 0.012 * max(p.y - 3.0, 0.0);
{ float g = mix(0.46, 1.0, k); n = normalize(vec3(n.x * g, max(n.y, 0.3), n.z * g)); } vKind.y *= k; vBake.xy = mix(vec2(1.0), vBake.xy, k); vBake.z *= k;
}`;
yield;const CELL_BODY=`
uniform sampler2D uLids; uniform highp vec2 uRed; uniform highp vec2 uTile; uniform vec3 uGlow, uTone; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) {
highp vec2 q = vUv * uTile; vec3 t = texture(uLids, q).rgb; float w = vKind.w;
vec3 g = texture(uLids, q * 7.0).rgb; float f = uFine.x * g.g + uFine.y; s.alb *= uTone * (t * (2.0 * w * f) + (1.0 - w) * f); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; s.N.xz += (g.rb - 0.5) * w;
s.glow = uGlow * (vKind.x * (1.0 + uRed.x * sin(vUv.x * 840.0 - uRed.y)));
}`;
const CELL_WAYS=64,CELL_LEAN=LOB_EDGE.glsl+`
uniform highp sampler2D uWays; uniform highp float uFlow, uWide, uReach; uniform highp vec4 uKup;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
highp float w = iQuat.w, l = iQuat.x;
if (l > 0.0) {
highp float g = mod(iPos.y + uFlow, l), u = g / l * 63.0, i = min(floor(u), 62.0), row = (iPos.x + 0.5) / ${CELL_WAYS.toFixed(1)};
highp vec2 A = texture(uWays, vec2((i + 0.5) / 64.0, row)).xy, B = texture(uWays, vec2((i + 1.5) / 64.0, row)).xy, m = mix(A, B, u - i), T = normalize(B - A), S = vec2(-T.y, T.x); w += atan(T.y, T.x);
vec2 d = m - uKup.xy, e = m - uKup.zw; float o = iQuat.y < 0.0 ? -1.5 : 1.5, a = clamp(dot(d, S) + o, -1.0, 1.0), b = clamp(dot(e, S) + o, -1.0, 1.0), j = exp(-dot(d, d) / 90.0), k = exp(-dot(e, e) / 90.0);
m += S * (iQuat.y + 2.0 * a * j + 2.0 * b * k);
float px = uWide / max(0.8, length(vec3(m.x * uScale, 1.7, m.y * uScale - 3.33)));
at = vec4(m.x, iPos.z - 2.0 * (j + k), m.y, iPos.w * clamp(min(g, l - g) / 7.0, 0.0, 1.0) * clamp((uReach - length(m)) / 8.0, 0.0, 1.0) * smoothstep(9.0, 17.0, px) * clamp(-3.0 * lobPast(m), 0.0, 1.0));
}
q = vec4(0.0, sin(-0.5 * w), 0.0, cos(0.5 * w)); vec3 P = vec3(p.x, -p.y, p.z), N = n;
if (l > 0.0) {
float a = iTint.g * 1.5708, b = iTint.b, c = cos(a), s = sin(a), r = (iTint.r - 0.5) * 0.9;
P.yz *= vec2(1.0 + 0.45 * iTint.g, 1.0 - 0.20 * iTint.g); N = vec3(N.x, N.y / (1.0 + 0.45 * iTint.g), N.z * (1.0 + 0.25 * iTint.g));
P.y -= b * (0.10 * P.x * P.x + 0.05 * P.z * P.z + 0.16 * P.x); N = normalize(vec3(N.x + b * (0.20 * P.x + 0.16) * N.y, N.y, N.z + 0.10 * b * P.z * N.y));
P.xy = vec2(c * P.x + s * P.y, c * P.y - s * P.x); N.xy = vec2(c * N.x + s * N.y, c * N.y - s * N.x); P.y += r * P.z; N.z -= r * N.y; N = normalize(N);
}
p = vec3(P.x, -P.y, P.z); n = N; vCol.rgb = aCol.rgb * aCol.rgb * ((0.8 + 0.4 * iTint.r) * (l > 0.0 ? exp2(-0.16 * max(iPos.z - 6.0, 0.0)) : 1.0));
if (l > 0.0) { vCol.a = max(vCol.a, 0.5); vKind.y *= 0.45; }
if (l == 0.0) vCol.rgb = mix(vec3(0.17, 0.035, 0.03), vCol.rgb, smoothstep(70.0, 330.0, uWide));
}`;
const kupsAt=()=>[[24,-21.4,.5],[-52,21,.4]].map(([x,z,tone])=>{
 let d=1e9,o=null;for(const l of FORMS.anchor('ways').v)for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],ux=b[0]-a[0],uz=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz||1))),q=[a[0]+ux*t,a[1]+uz*t],e=Math.hypot(q[0]-x,q[1]-z);if(e<d){d=e;o=[...q,Math.atan2(uz,ux),tone];}}
 return o;
});
function*D3_CELLS(set,K,F,N){
 const U=1e-6,FROM=-2.95,OUT=-5.2,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 yield;const KUP=kupsAt(),hold={value:null},V=(x,y,z)=>({value:new THREE.Vector3(x,y,z)});
 const share={value:0},edge=LOB_EDGE.uEdge,leave=Z=>{CELL_WIN.fine(Z,u.uFine.value);share.value=DIVE.ar?0:(DIVE.xr? .45:1)*sm(-4.98,-5.19,Z);LOB_EDGE.at(Z);};
 const u={uUnder:{value:new THREE.Vector4(1e5,1e5,1,1)},uScale:{value:1},uGone:N.uGone,uMed:N.uMed,uTop:N.uTop,uShare:share,uEdge:edge,uFront:N.uFront,uSink:{value:0},uLids:hold,uTile:{value:new THREE.Vector2(1,1)},uRed:N.uRed,uGlow:V(0,0,0),uTone:V(1,1,1),uWhole:{value:1},uPix:N.uPix,uFine:{value:new THREE.Vector4(0,1,0,1)}};
 const low=Object.assign({},u,{uTile:{value:new THREE.Vector2(5.1,1)},uUnder:{value:new THREE.Vector4(PL.cell.at[0]/U,PL.cell.at[2]/U,U/PL.cell.box[0],U/PL.cell.box[2])},uGlow:V(0,0,0),uTone:V(1,1,1),uWhole:{value:0}}),thin=Object.assign({},u,{uWhole:{value:-1},uSink:{value:0}}),blood={uScale:u.uScale,uGone:N.uGone,uMed:N.uMed,uTop:N.uTop,uShare:share,uEdge:edge,uWays:{value:null},uFlow:{value:0},uWide:{value:0},uReach:{value:0},uKup:{value:new THREE.Vector4(...KUP[0].slice(0,2),...KUP[1].slice(0,2))}};
 const front=Z=>1150*(FROM-Z);
 const BLOOD=new THREE.Vector3(...D3.lin('#c81a26')).multiplyScalar(.5);
 function*crowd(name,list,one){
 const st=FORMS.stats(name),P=st.px,n=list.length,reach=one,all=[];for(let l=0;l<P.length;l++){
 yield;const s=FORMS.geo(name,l),g=new THREE.InstancedBufferGeometry();g.index=s.index;for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);
 const put=(k,size,f)=>g.setAttribute(k,new THREE.InstancedBufferAttribute(Float32Array.from({length:size*n},(_,i)=>f(Math.floor(i/size),i%size)),size));
 put('iPos',4,(i,c)=>list[i][0][c]);put('iQuat',4,(i,c)=>list[i][1][c]);put('iTint',4,(i,c)=>list[i][2][c]);put('iWin',2,(i,c)=>(c?-99:9));
 g.userData=Object.assign({},s.userData);g.boundingSphere=s.boundingSphere;g.instanceCount=n;
 const m=LOB_EDGE.on1(D3.mat('wet',{geo:g,crowd:true,cut:'ride',morph:false,grain:true,move:CELL_LEAN,uniforms:Object.assign({},blood)})),o=new THREE.Mesh(g,m);set.mats.push(m);o.frustumCulled=false;o.visible=false;o.renderOrder=.01*(P.length-1-l);o.name=`${name} ${l}`;set.group.add(o);set.prime.push(g);all.push(o);
 }
 return{
 show(px,only=n,w=.015){
 const last=P.length-1;let i=-1;if(only&&px>=P[last]*.7){i=P.findIndex(q=>px>=q);if(i<0)i=last;}
 const here=i>=0&&i<last?Math.log10(px/P[i]):Infinity;this.at=i;this.draws=this.tris=0;
 all.forEach((o,l)=>{const old=l===i+1&&i>=0&&here<w;o.visible=l===i||old;if(!o.visible)return;o.geometry.instanceCount=only;D3.melt(o.material,old?Infinity:here,old?here:-Infinity,w);this.draws++;this.tris+=only*st.tris[l];});
 },
 at:-1,tris:0,draws:0,
 within(r){let k=0;while(k<n&&reach[k]<r)k++;return k;},
 };
 }
 const REDS=120;
 function*lay(){
 const h=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s);},d=new Float32Array(4*64*CELL_WAYS),near=[[],[]],far=[[],[]],ways=[];
 const add=(P,k,link)=>{const inn=P.map(p=>Math.hypot(p[0],p[1])<REDS),a=inn.indexOf(true),b=inn.lastIndexOf(true);if(a>=0){P=P.slice(Math.max(0,a-1),b+2);let m=1e9;for(let i=0;i+1<P.length;i++)for(let j=0;j<9;j++)m=Math.min(m,Math.hypot(...[0,1].map(c=>P[i][c]+(P[i+1][c]-P[i][c])*j/8)));ways.push({P,k,link,m});}};
 for(const[k,l]of FORMS.anchor('ways').v.entries()){if(k%16===15)yield;add(l,k,l.length<14);}
 yield;for(const[row,{P,k,link,m}]of ways.sort((p,q)=>p.m-q.m).slice(0,CELL_WAYS).entries()){
 if(row%16===15)yield;
 const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=S[S.length-1];if(len<12)continue;
 for(let j=0,i=1;j<64;j++){const q=len*j/63;while(i<S.length-1&&S[i]<q)i++;const f=(q-S[i-1])/(S[i]-S[i-1]||1),o=4*(64*row+j);d[o]=P[i-1][0]+(P[i][0]-P[i-1][0])*f;d[o+1]=P[i-1][1]+(P[i][1]-P[i-1][1])*f;}
 const[list,at]=m<24&&!link?near:far;
 for(let s=6*h(k,1),n=0,left=1+Math.floor(5*h(k,2));s<len-4;n++){const v=j=>h(k*37+n,j),e=v(3),c=v(4),t=left>0;const low=m<24? .25*e:t?v(10)**1.6:v(10);list.push([[row,s,5.0+10*low,(link? .78:.86)+.14*c],[len,(link? .3:t?1.0:2.0)*(v(7)-.5),0,(t? .5:1.2)*(v(2)-.5)],[e*(1-low),t? .56+.3*v(8):.12+.5*v(8),t? .7+1.5*c:.3+c,1]]);at.push(m);s+=t?3.7+1.3*v(5):11+13*v(5);if(--left<-1-(v(6)>.6?1:0))left=2+Math.floor(4*v(9));else if(left===0)s+=7;}
 }
 const t=new THREE.DataTexture(d,64,CELL_WAYS,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.name='the red cells\u2019 ways';t.needsUpdate=true;blood.uWays.value=t;return[near,far];
 }
 const solo=(name,uniforms,body=CELL_BODY,soft=false,move=CELL_MOVE)=>{const g=FORMS.geo(name,0),m=LOB_EDGE.on1(D3.mat('wet',{geo:g,cut:'ride',grain:false,move,body,uniforms,soft})),o=new THREE.Mesh(g,m);o.name=name;o.frustumCulled=false;set.mats.push(m);set.group.add(o);set.prime.push(g);return o;};
 {const t=FORMS.tex('cells.lids');if('colorSpace'in t)t.colorSpace=THREE.NoColorSpace;else t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;hold.value=t;}
 const block=solo('cells.block',u);yield;const bed=solo('cells.floor',low);yield;const sheet=solo('cells.lining',thin);yield;
 yield;const reds=[];for(const l of yield*lay())reds.push(yield*crowd('cells.red',...l));const kup=yield*crowd('cells.kupffer',KUP.map(([x,z,way,tone])=>[[x,8.8,z,1],[0,0,0,way],[tone,0,0,1]]),KUP.map(k=>Math.hypot(k[0],k[1])-9));yield;
 return{
 update(S,t){
 const Z=S.dz,s=U*2/Math.pow(10,Z)*CELL_WIN.wide(Z);leave(Z);const on=Z<FROM&&Z>OUT,all=[block,bed,sheet];u.uScale.value=s;
 N.uFront.value=front(Z);
 if(!on){for(const o of all)o.visible=false;for(const g of[...reds,kup])g.show(0);return;}
 low.uGlow.value.copy(BLOOD).multiplyScalar(.0039*.2*(.45+.55*sm(-3,-3.6,Z)));low.uTone.value.setScalar(.92+.08*sm(-3.1,-3.5,Z));
 for(const o of[block,bed]){o.visible=true;FORMS.trim(o,Z);}
 {const late=Z<-4.42?2.5:0;block.renderOrder=late;bed.renderOrder=late*1.02;}
 thin.uSink.value=7.5*(1-sm(-3.35,-3.65,Z))+CELL_WIN.down(Z)+16*sm(-4.58,-4.78,Z);sheet.visible=Z<-3.36&&Z>-4.78;if(sheet.visible)FORMS.trim(sheet,Z);
 {const h=1-sm(-3.15,-3.6,Z);u.uTone.value.set(1,1+.03*h,1+.05*h);}
 const far=D3.px([0,.4,0],s),reach=Math.min(REDS,(13-4.5*sm(-4.75,-5.0,Z))/s);blood.uFlow.value=4*t;blood.uWide.value=7.8*s*1428;blood.uReach.value=reach;
 reds.forEach((g,i)=>g.show(Z<-3.05&&Z>-5.2?(i?Math.min(105,.75*7.8*far):7.8*far):0,g.within(reach),D3.meltW(Z)));kup.show(Z<-3.1&&Z>-5.2?20*far:0,kup.within(Z<-4.62?40:Math.max(reach,60)),D3.meltW(Z));
 },
 share:Z=>(Z<FROM?Math.min(1,.3*Math.pow(10,2*(-3.2-Z))):0),
 load(Z){return Z<FROM&&Z>OUT?[{family:'wet',name:'cells.block',share:.95*this.share(Z)*(1-.6*sm(-4.5,-4.9,Z)),over:1.15,ops:D3.ops(block.material).f}]:[];},
 counts(Z){
 const on=Z<FROM&&Z>OUT,c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};
 if(on){for(const o of[block,bed,sheet])if(o.visible){c.draws++;c.tris+=lobTris(o);}for(const[g,name,d]of[...reds.map(g=>[g,'cells.red',7.8]),[kup,'cells.kupffer',20]]){c.draws+=g.draws;c.tris+=g.tris;if(g===reds[1])continue;const st=FORMS.stats(name),w=D3.px([0,.4,0],d*u.uScale.value),l=st.px.findIndex(q=>w>=q);c.models.push({name,px:w,level:g.at,levels:st.px.map((q,i)=>({px:q,tris:st.tris[i]})),here:g.draws>0});}}
 return c;
 },
 };
}
const LOB_V0=.12,LOB_VEIN=.65,LOB_N=2400,LOB_ROWS=2*LOB_N+40;
const lobTall=(x,y)=>{
 const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);},r=Math.hypot(x,y),q=2.2*Math.sin(.105*x+1.3*Math.sin(.083*y+.5))*Math.cos(.098*y+1.1*Math.sin(.071*x)),k=Math.floor(q);
 return(3*(k+sm(.3,.7,q-k))+1.1*Math.sin(2.9*x+1.7*y)-5*sm(.75,.92,Math.sin(1.7*x-2.6*y+.4))-5*sm(.55,.9,y/(r+1e-3)))*(.3+.7*sm(12,50,r))*sm(5,9,r);
};
yield;const LOB_LAND=`
uniform highp vec4 uBowl, uForm, uFilm;
float lobSp(float v) { return 0.5 * (sqrt(v * v + 1.0) + v) - 0.5; }
float lobBowl(vec2 P) { float a = lobSp(P.x); return uBowl.x * a + uBowl.y * (a - P.x) + uBowl.z * lobSp(-P.y) + uBowl.w * (lobSp(P.y - 6.0) + 0.5); }

float lobOff(vec2 m, float past) { return uPiece > 1e5 || dot(m, m) < 25.0 ? 0.0 : smoothstep(-0.4, 0.6, past + max(5.0 * uScale - 0.6, 0.0) + 0.22 * sin(1.7 * m.x + 2.3 * m.y)); }


float lobUnder(vec2 P, float h) {
float R = 7.8 * uScale, a = max(P.y - R, 0.85), w = smoothstep(-0.35, 0.0, min(min(P.y + R - 0.85, 3.3 - a), min(P.x + R + 2.6, 1.95 + R - P.x))) * uFilm.w;
return mix(h, min(h, max(1.52 - 0.66 * (3.333 - a), 0.27)), w);
}


float lobHigh(vec2 m, float tall, float off) { vec2 P = m * uScale; return mix(lobUnder(P, min(tall * uForm.z * uScale + lobBowl(P) - uForm.x, uFilm.x - uFilm.y * dot(P, P))), -uFilm.z, off) / uScale; }
`;
yield;const LOB_DEEP='float lobDeep(vec2 m, float tall) { float o = lobOff(m, lobPast(m)); return mix(lobHigh(m, tall, o), -uFilm.z / uScale, smoothstep(0.0, 0.1, o)); }';
yield;const LOB_MOVE=LOB_EDGE.glsl+LOB_RISE+LOB_LAND+LOB_DEEP+LOB_FILM.glsl+'uniform vec3 uWall; uniform float uWet;'+LOB_TONE+`
uniform highp sampler2D uSides; uniform highp vec3 uBox; uniform vec3 uLamp;
varying highp vec4 vUvs; varying vec4 vWayA, vLob, vHalf; varying vec3 vWayB; float lobSeen = 1.0;
uniform highp vec2 uRed;
vec4 lobNum(float k, float row) { return texture(uSides, vec2(k * 0.125 + 0.0625, row)); }
highp vec3 lobOn = vec3(0.0);
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float a = p.x, v = p.z, plainly = vKind.x, kind = floor(iTint.a * 5.0 + 0.5), row = (at.y + 0.5) * ${(1/LOB_ROWS).toFixed(9)}, two = row + ${(LOB_N/LOB_ROWS).toFixed(9)}, k = min(floor(a), 7.0), f = a - k; vec4 A = lobNum(k, row), B = lobNum(k + 1.0, row), C = lobNum(k, two);
vec2 m = at.xz, e = mix(A.xy, B.xy, f), nE = normalize(C.xy + 1e-6);

float past = lobPast(m), off = lobOff(m, past), H = lobHigh(m, lobNum(0.0, two).w, off), Hn = lobDeep(m + C.xy, C.z);
if (min(f, 1.0 - f) < 0.02) { C = lobNum(f < 0.5 ? k - 1.0 : k + 1.0, two); Hn = min(Hn, lobDeep(m + C.xy, C.z)); }
bool hole = v < 0.11; float dH = H - Hn, R = length(e); vec2 u = e / R; nE = normalize(mix(u, nE, smoothstep(0.0, 0.14, min(f, 1.0 - f)))); vec3 Vm = uSeat - vec3(m.x * uScale, uPlane, m.y * uScale);
float w = ${LOB_VEIN.toFixed(2)} * 2.0 * iQuat.w, Rm = 12.8 * iTint.g, Rg = R - 0.09, rho = plainly > 1.5 ? 0.0 : min(0.7, 0.13 * R);
float t = clamp((v - ${LOB_V0}) * ${(1/(1-LOB_V0)).toFixed(5)}, 0.0, 1.0), Rc = min(Rm, 1.7 * R), r = v < ${LOB_V0} ? w * v * ${(1/LOB_V0).toFixed(4)} : min(w + (mix(Rc, R, t * t * (3.0 - 2.0 * t)) - w) * t, mix(R, Rg, t));

float x = rho > 0.0 ? max(0.0, 1.0 - (R - r) / rho) : 0.0, y = rho * (1.0 - sqrt(max(0.0, 1.0 - x * x))), side = v > 1.01 ? v - 1.0 : 0.0, open = (kind < 1.5 ? 1.0 - smoothstep(-0.4, 0.0, past) : 1.0) * (plainly > 0.5 ? 0.0 : smoothstep(440.0, 700.0, 14280.0 * uScale / length(Vm))), low = max(dH + 0.6 * rho, rho + 0.4), splay = side > 0.75 ? 0.25 : plainly > 1.5 && side > 0.4 ? 0.14 : 0.0; if (plainly > 1.5) low += 1.2; if (side > 0.0) y = side < 0.75 ? mix(rho > 0.0 ? rho * (1.0 - sqrt(max(0.0, 1.0 - (1.0 - 0.09 / rho) * (1.0 - 0.09 / rho)))) : 0.0, low, max(side - 0.02, 0.0) * 2.0833) : low + 3.0;
if (v < 0.125) { r = w * (hole ? min(v * 40.0, 0.94) : 1.0); y = hole ? 2.6 * w * open : 0.16 * w * open; }
vec2 tip = 0.10 * vec2(sin(iTint.r * 91.0), cos(iTint.r * 57.0)) * step(1.5, kind), P = u * (r + splay);


float cut = -9.0;
if (uPiece < 1e5) {
vec2 o = kind < 1.5 ? m + P : m; float l = length(o), s = 1e4, foot = uFilm.z / uScale + H; o /= max(l, 1e-3);
if (kind < 1.5) { cut = lobOut(o); s = (cut - 0.5 * smoothstep(0.58, 0.39, uFilm.z)) / uScale; cut = min(l, s) * uScale - cut; } else { l = dot(P, o); if (off > 0.0) s = 1.4 * Rm * (1.0 - 2.0 * smoothstep(0.08, 1.0, off)); }
if (l > s) { P -= o * (l - s); nE = o; low = max(low, foot); if (side > 0.0) y = mix(0.0, low, clamp(max(side - 0.02, 0.0) * 2.0833, 0.0, 1.0)); }
y = min(y, foot);
}
vec2 c = m + P; p = vec3(P.x, y - H + dot(tip, P), P.y);

{ float s1 = side > 0.0 ? 1.0 : hole ? 0.0 : max(x, mix(0.58, 0.40, uForm.z) * pow(max(0.0, 1.0 - (R - r) / (0.42 * R)), 1.4)); vec2 nT = side > 0.0 ? nE : normalize(mix(u, nE, plainly > 0.5 ? 0.2 : 0.7)); n = normalize(vec3(nT * s1, sqrt(max(0.0, 1.0 - s1 * s1)) + 1e-3).xzy + vec3(-tip.x, 0.0, -tip.y)); if (v < 0.125 && v > 0.01) n = normalize(vec3(-u.x, hole ? 0.2 : 1.2, -u.y) * vec3(open, 1.0, open)); }
lobOn = lobBent(vec3(c.x * uScale, uPlane, c.y * uScale)); vec3 W = uSeat - vec3(lobOn.x, lobOn.y - p.y * uScale, lobOn.z), S = lobFlat(W); float far = length(S), fine = 1.0 / max(far * uPix, 0.17);
vHalf = vec4(normalize(W / far + uLamp + 0.12 * vec3(sin(uRed.y + 1.9 * c.y * uScale), 0.0, sin(uRed.y + 2.3 * c.x * uScale + 1.0))) * 0.9,

uWet * smoothstep(20.0, 70.0, 1000.0 * fine) * (3.6 + 2.2 * sin(5.0 * c.x + 3.1 * sin(3.7 * c.y))) * (side > 0.75 || hole ? 0.0 : side > 0.0 ? 0.5 : 1.0));

vec2 look; bool down = side > 0.0; vec2 g = vec2(-u.y, u.x);
if (down) {
float l1 = lobNum(1.0, two).w, turns = max(1.0, floor(l1 * ${(100/1180).toFixed(6)} + 0.5)), per = turns / l1, dn = ${(100/1180).toFixed(6)} * min(1.0, 4.2 / (low + 3.0));
vUvs.xy = vec2((A.w + f * distance(A.xy, B.xy)) * per + iTint.r * 7.0, 1.5 + (y - rho) * dn); vWayA.xyz = vec3(g.x, 0.0, g.y); vWayB.xyz = vec3(0.0, -1.0, 0.0);
float o = max(dot(W.xz, nE), 0.3 * far); vUvs.zw = 0.13 * vec2(-dot(W.xz, g) * per, W.y * dn) / o;
} else {
look = -13.0 * S.xz / max(S.y, 0.4 * far);
if (kind < 1.5) { vWayA.xyz = vec3(1.0, 0.0, 0.0); vWayB.xyz = vec3(0.0, 0.0, 1.0); vUvs.xy = (c * 100.0 - uBox.xy) / uBox.z; vUvs.zw = look / uBox.z; }
else {
float o = 6.2831853 * iQuat.x; vec4 T = vec4(cos(o), -sin(o) * iQuat.y, sin(o), cos(o) * iQuat.y); vWayA.xyz = vec3(T.x, 0.0, T.y); vWayB.xyz = vec3(T.z, 0.0, T.w);
vUvs.xy = vec2(0.25 + 0.5 * (kind - 2.0), 1.25) + (T.xz * u.x + T.yw * u.y) * ((v < ${LOB_V0} ? 65.0 * r / w : 65.0 + 455.0 * t) * ${(246/520/1024).toFixed(8)}); vUvs.zw = (T.xz * look.x + T.yw * look.y) * (4.55 / (Rc - w) * ${(246/520/1024).toFixed(8)});
}
}
vUvs.yw *= ${(1024/1920).toFixed(6)};


vLob.x = 9.0 * clamp(1.2 * abs(dot(W, n)) / far, 0.28, 1.0) * fine; float K = smoothstep(1.0, 6.5, vLob.x); vLob.y = 0.5 + 0.25 * vLob.x; vLob.z = K; vLob.w = 0.33 * smoothstep(1.02, 0.62, t) * (1.0 - K); vWayA.xyz *= 1.15 * K; vWayB.xyz *= 1.15 * K; vKind.x = 0.35 + 0.65 * K; vKind.z = 0.5 - 0.5 * vKind.x;

{ float flat_ = length(uKey.xz), j = 0.0; vec2 s = uKey.xz / flat_, i8 = vec2(0.0625, row), b = texture(uSides, i8).xy; bool was = b.x * s.y > b.y * s.x;
for (int i = 0; i < 8; i++) { i8.x += 0.125; b = texture(uSides, i8).xy; bool on = b.x * s.y > b.y * s.x; if (on && !was) j = float(i); was = on; }
C = lobNum(j, two); b = m + C.xy; float r = length(C.xy); C.xy /= max(r, 1e-6);
vWayA.w = 0.5 - 0.6 * (lobHigh(b, C.z, lobOff(b, lobPast(b))) + p.y - max(0.5 * r - dot(P, C.xy), 0.0) / max(dot(C.xy, s), 0.2) * uKey.y / flat_); }
float even = lobEven(c); vec3 tone = lobTone(c, iTint.r, even);
vKind.w = (side > 0.0 ? 0.9 : mix(length(P) / (0.95 * Rm) + 0.22 * fract(iTint.r * 7.3), t, smoothstep(0.45, 0.95, t))) - 0.16; vKind.y = smoothstep(0.42, 0.95, even);
vCol.rgb = tone * (side > 0.75 ? vec3(1.10, 0.46, 0.42) : side > 0.0 ? vec3(0.92, 0.66, 0.64) : vec3(1.0)); vCol.a = 1.0; if (v < 0.125 && !hole) vCol.rgb = mix(tone, vec3(0.62, 0.36, 0.33), 0.55 * open);

if (kind > 1.5) { float o = smoothstep(0.6, 2.4, uScale); vCol.rgb *= 1.0 - 0.34 * o; if (side > 0.0) { o = smoothstep(0.5, 1.3, uScale); vLob.x *= 1.0 - 0.8 * o; vLob.y = 0.5 + 0.25 * vLob.x; vLob.z *= 1.0 - 0.8 * o; vLob.w += 0.12 * o; } }

vBake.x = side > 0.75 ? 0.60 : side > 0.0 ? mix(1.35, 1.15, smoothstep(0.0, 2.0, dH)) : 1.0 - (plainly > 2.5 ? 0.0 : 0.55) * smoothstep(plainly < 0.5 ? 1.0 + max(-dH, 0.0) : 0.09 * R, 0.0, R - r) * smoothstep(-0.2, 1.5, -dH); vBake.y = side > 0.75 ? 0.0 : side > 0.0 ? 0.85 : 1.0; if (side > 0.0) vBake.x *= 1.0 - 0.7 * smoothstep(0.7, 2.2, uScale); if (hole) { vBake.x = mix(1.0, 0.30, open); vBake.y = mix(1.0, 0.15, open); vLob.z *= 1.0 - 0.8 * open; vLob.w += 0.7 * open; }

{ vec2 Q = c * uScale + uKey.xz / uKey.y * max(uFilm.x + p.y * uScale, 0.0); vBake.y *= mix(mix(0.52, 1.0, smoothstep(0.35, -0.35, lobOpen(Q))), 1.0, uForm.y);

if (uForm.y < 0.01) { vec2 M = m * uScale, V = M + Vm.xz * max(uFilm.x, 0.0) / Vm.y; if (min(lobOpen(V), lobOpen(M)) > 0.15 + 0.18 * max(uHole.z, 0.0) + 9.0 * uScale) { p = vec3(0.0); lobOn = p; n = vec3(0.0, 1.0, 0.0); } } }

if (kind < 1.5) lobSeen *= 1.0 - smoothstep(0.92, 1.2, min(distance(A.xy, P) / max(A.z, 0.01), distance(B.xy, P) / max(B.z, 0.01))) * lobRise(c * 100.0, vLob.x) * smoothstep(0.955, 0.90, t) * smoothstep(0.04, 0.10, t) * smoothstep(-0.1, -0.5, cut);
lobSeen *= uForm.w;
if (off > 0.98) { p = vec3(0.0); lobOn = p; }
at.y = 0.0;
}`;
const LOB_THIN=m=>{m.vertexShader=m.vertexShader.replace(/}\s*$/,'  vMelt = min(vMelt, lobSeen);\n}\n');return m;};
yield;const LOB_BODY=`
uniform sampler2D uPlan, uSlope, uRamp; uniform vec3 uBlood; uniform highp float uDeepOf;
varying highp vec4 vUvs; varying vec4 vWayA, vLob, vHalf; varying vec3 vWayB;
void d3Body(inout Surf s, vec3 L) {
vec4 g = texture(uSlope, vUvs.xy); float c = clamp(vLob.y - g.a * vLob.x, 0.0, 1.0); vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c), r = texture(uRamp, vec2(vKind.w + 0.35 * t.g, uDeepOf));
s.N += vWayA.xyz * (g.r - 0.5) + vWayB * (g.g - 0.5); s.sun *= clamp(vWayA.w, 0.0, 1.0);
s.alb = (vec3(t.rg, max(t.r, t.g)) * vKind.x + vKind.z) * mix(s.alb * (r.rgb + r.a * vKind.y), uBlood * clamp(vLob.y - t.a * vLob.x, 0.42, 0.88), c * vLob.z + vLob.w);
float h = max(dot(s.N, vHalf.xyz), 0.0); h *= h; h *= h; h *= h; s.glow = (s.alb + h * h * t.g * vHalf.w) * (h * s.sun);
}`;
yield;const LOB_RAMP={FROM:-1.65,STEP:.1,W:32,H:17,at:Z=>((LOB_RAMP.FROM-Z)/LOB_RAMP.STEP+.5)/LOB_RAMP.H,
 make(){
 const{W,H}=LOB_RAMP,d=new Uint8Array(4*W*H),sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const Z=LOB_RAMP.FROM-LOB_RAMP.STEP*j,a=(1-i/(W-1))**2,b=(i/(W-1))**4,x=1.15*sm(-1.70,-1.94,Z)*(1-.55*sm(-2.5,-3.1,Z)),y=sm(-1.75,-2.0,Z)*(1-.6*sm(-2.15,-2.9,Z)),z=.85*sm(-1.85,-2.15,Z);
 for(let k=0;k<3;k++)d[4*(j*W+i)+k]=Math.round(255*Math.max(0,1-[.36,.52,.50][k]*a*x)*(1-[.50,.74,.68][k]*a**4*z));d[4*(j*W+i)+3]=Math.round(255*.19*b*y);
 }
 const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.name='lob.ramp';t.needsUpdate=true;return t;
 }};
yield;const LOB_SKY=LOB_FILM.glsl+`
varying vec3 vSky;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
p.y = uPlane / uScale - 60.0 + dot(p.xz, p.xz) * ${(1/1400).toFixed(8)}; vUv = p.xz * ${(1/560).toFixed(8)} + 0.5;
vec3 D = vec3(p.x * uScale, uPlane - p.y * uScale, p.z * uScale) - uSeat; float d = length(D); D /= d; float k = max(dot(D, uKey), 0.0); vSky = vec3(0.40 + 0.35 * k + 0.9 * k * k * k * k, lobHole(p.xz * uScale));

D = uSeat + D * sqrt(d * d + 21.0); p = vec3(D.x, uPlane - D.y, D.z) / uScale;
}`,LOB_SKY_BODY=`
uniform sampler2D uComb; uniform highp vec4 uHole; uniform vec3 uThin, uOpen; varying vec3 vSky;
void d3Body(inout Surf s, vec3 L) {
vec3 c = texture(uComb, vUv).rgb; float e = length(vSky.yz) - uHole.z + 0.8 * (c.b - 0.5), k = smoothstep(0.56, -1.05, e); vec3 a = vec3(1.0) - vec3(0.38, 0.60, 0.74) * clamp(1.0 + e * uHole.w, 0.0, 1.0);
s.alb = vec3(0.0); s.glow = mix(uThin * ((0.2 + 1.6 * c.b) * (0.86 + 0.28 * c.r) * vSky.x) * (vec3(1.0) - c.g * vec3(0.78, 0.92, 0.92)), uOpen * a, k);
}`;
const LOB_PULLED=m=>{m.vertexShader=m.vertexShader.replace(/}\s*$/,'  gl_Position.z += projectionMatrix[3][2] * uPull;\n}\n');return m;};
yield;const LOB_PORT=LOB_EDGE.glsl+LOB_LAND+`
uniform highp sampler2D uSides; uniform highp float uPull; uniform highp mat4 uTube0, uTube1, uTube2, uTube3, uTube4;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = floor(iTint.b * 5.0 - 0.5), i = vKind.x, h = fract(at.x * 0.731 + at.z * 0.377), st = 1.0 + 0.16 * (2.0 * fract(h * 17.0) - 1.0); int v = int(k); vCol.rgb = aCol.rgb * aCol.rgb * (0.88 + 0.2 * h) * (i < 0.5 ? vec3(0.70, 0.40, 0.35) : vec3(1.0));
if (i > 0.5) {
vec4 T = i < 1.5 ? uTube0[v] : i < 2.5 ? uTube1[v] : i < 3.5 ? uTube2[v] : i < 4.5 ? uTube3[v] : uTube4[v];
vec2 a = normalize(p.xz + 1e-5); float c = T.x * 9.0, o = (T.z * vUv.x + T.w * 1.25 * vUv.y * step(1e-3, T.z)) * (1.0 + (T.z > 0.2 ? 0.1 : 0.05) * ((2.0 * a.x * a.x - 1.0) * cos(c) - 2.0 * a.x * a.y * sin(c)));
p = vec3(T.x + a.x * o * step(1e-3, abs(p.x) + abs(p.z)), p.y * (p.y > 0.0 ? 0.4 + 2.2 * T.z : 0.6 + 1.2 * T.w + 0.6 * T.z), T.y + a.y * o * step(1e-3, abs(p.x) + abs(p.z))); vUv = p.xz * ${(1/2.84).toFixed(5)} + 0.5;
}
else { float a = atan(p.z, p.x), w = sin(9.0 * a + 2.0 * sin(3.0 * a + 20.0 * h)); p.xz *= 1.0 + 0.02 * w; vCol.rgb *= 0.90 + 0.12 * w; }
vec2 A = iQuat.xz * 14.0; float b = 6.2831853 * iTint.r, g = 6.2831853 * iTint.g, h0, h1, h2; vec2 m0 = at.xz + A, m1 = at.xz + vec2(A.x * cos(b) - A.y * sin(b), A.x * sin(b) + A.y * cos(b)), m2 = at.xz + vec2(A.x * cos(g) - A.y * sin(g), A.x * sin(g) + A.y * cos(g)); vec4 T = texture(uSides, vec2((mod(at.y, 8.0) + 0.5) * 0.125, (${(2*LOB_N+.5).toFixed(1)} + floor(at.y * 0.125)) * ${(1/LOB_ROWS).toFixed(9)})); vec3 o = vec3(lobOff(m0, lobPast(m0)), lobOff(m1, lobPast(m1)), lobOff(m2, lobPast(m2))); at.y = 0.0; h0 = lobHigh(m0, T.x, o.x); h1 = lobHigh(m1, T.y, o.y); h2 = lobHigh(m2, T.z, o.z);
float H = max(min(h0, h1), min(max(h0, h1), h2)) - 9.0 * (1.0 - uForm.w), go = uForm.w < 0.01 ? 1.0 : 0.0;

if (uPiece < 1e5) { H = mix(H, max(h0, max(h1, h2)), smoothstep(0.02, 0.3, max(min(o.x, o.y), min(max(o.x, o.y), o.z)))); float e = smoothstep(-0.35, 0.0, lobPast(at.xz) + 0.5 * smoothstep(0.58, 0.39, uFilm.z)); o = smoothstep(vec3(0.0), vec3(0.16), o); go = min(dot(m0, m0) < 25.0 ? e : o.x, min(dot(m1, m1) < 25.0 ? e : o.y, dot(m2, m2) < 25.0 ? e : o.z)); }
float low = (H - min(h0, min(h1, h2))) / at.w + 1.5; p.y = p.y > 1.0 ? low : p.y; if (uPiece < 1e5) p.y = min(p.y, (uFilm.z / uScale + H) / at.w); vBake.x *= p.y > 1.0 ? 1.0 : 0.62 + 0.38 * smoothstep(-0.2, 0.0, -p.y);
p.xz *= vec2(1.41421 * 0.70711 * st, 1.0 / st); vUv = (clamp(vUv, 0.004, 0.996) + vec2(mod(k, 2.0), floor(k * 0.5))) * 0.5;

float px = 3427.0 * at.w * uScale / length(vec3(at.x * uScale, uPlane, at.z * uScale) - uSeat); vCol.rgb *= i < 0.5 ? mix(vec3(0.66, 0.5, 0.48), vec3(1.0), smoothstep(14.0, 90.0, px)) : mix(vec3(0.40, 0.30, 0.30), vec3(1.0), smoothstep(40.0, 150.0, px)); vKind.y *= smoothstep(50.0, 130.0, px);
p.y -= H / at.w + 0.06; q = vec4(0.0, iQuat.y, 0.0, iQuat.w) / length(iQuat.yw);
p.xz *= 1.0 - go; if (go > 0.98) p = vec3(0.0);
}`;
yield;const LOB_PORT_BODY=`
uniform sampler2D uPort;
void d3Body(inout Surf s, vec3 L) { vec4 t = texture(uPort, vUv); if (vKind.x < 0.5) d3Cov *= d3Edge(t.a - 0.5); if (d3Cov <= 0.0) discard; s.alb *= mix(vec3(1.0), t.rgb * t.rgb, vKind.w); }`;
function lobOne(G){for(const o of G.children){o.material.defines.D3_GROWN=1;o.material.needsUpdate=true;}return G;}
function lobAt(G,Z,far=1e9){
 G.at(Z);G.tris=G.draws=0;
 for(const o of G.children){if(!o.visible)continue;const g=o.geometry,W=g.userData.win;let n=g.instanceCount;const P=g.attributes.iPos.array;while(n>0&&(W[2*n-2]<Z||P[4*n-4]*P[4*n-4]+P[4*n-2]*P[4*n-2]>far*far))n--;g.instanceCount=n;o.visible=n>0;if(n){G.draws++;G.tris+=n*g.userData.tris;}}
}
function lobWide(name,unit,size){
 const c=FORMS.crowd(name),P=FORMS.stats(c.of).px,EYE=[[0,1.54,3.33],[-1.95,2.47,.4]],at=(i,p)=>{
 const x=c.pos[4*i]*unit,z=c.pos[4*i+2]*unit;let u=0;
 for(const[a,h,b]of EYE){const d=size(i)*1428/p;const A=a*a+h*h+b*b,B=x*a+z*b,D=B*B-A*(x*x+z*z-d*d);if(D>=0)u=Math.max(u,(B+Math.sqrt(D))/A);}
 return 2*u<1e-5?0:p*Math.min(.1,2*u);
 };
 return(i,l)=>at(i,P[l])||1e-9;
}
const lobTris=o=>(o.geometry.drawRange.count===Infinity?o.geometry.index.count:Math.min(o.geometry.index.count,o.geometry.drawRange.count))/3;
SETS.lobule=function(K){
 const set=K.newSet('lobule'),Lkey=DIVE_LKEY.lobule,L=ZL(Lkey),U0=1e-4;
 const Rd=PL.body.Rd,dc=PL.body.Fo[2]-PL.body.C[2],sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 const TO=-4.56,LAST=-4.36;
 const V2=(x,y)=>({value:new THREE.Vector2(x,y)}),V3=h=>({value:new THREE.Vector3(...D3.lin(h))}),V4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const WALLS={value:new THREE.Vector3()},WALLA=new THREE.Vector3(...D3.lin('#7e463e')),WALLB=new THREE.Vector3(...D3.lin('#8a5048')),WALLC=new THREE.Vector3(...D3.lin('#935246')),BLOOD={value:new THREE.Vector3()},THINB=new THREE.Vector3(...D3.lin('#ae4a48')),DEEPB=new THREE.Vector3(...D3.lin('#74141c')),NEARB=new THREE.Vector3(...D3.lin('#5c1016'));
 const N={uScale:{value:1},uGone:{value:1e4},uSides:{value:null},uPlan:{value:null},uSlope:{value:null},uPort:{value:null},uForm:V4(0,0,0,1),uFormP:V4(0,0,0,1),uWet:{value:1},uBowl:V4(0,0,0,0),uFilm:V4(9,0,1,0),uHole:LOB_FILM.uHole,uThin:{value:new THREE.Vector3()},uOpen:{value:new THREE.Vector3()},uPull:{value:0},uBox:{value:new THREE.Vector3()},uPix:{value:1},uMed:V4(0,0,0,0),uTop:{value:new THREE.Vector3()},uFront:{value:-1e6},
 uLamp:LOB_GLEAM.uLamp,uComb:{value:null},uRamp:{value:LOB_RAMP.make()},uDeepOf:{value:0},uRed:V2(1,0),uWall:WALLS,uBlood:BLOOD};
 const RED3=new THREE.Vector3(),RED4=new THREE.Vector4(),BOWLS={ar:[0,0,0,0],xr:[.36,.36,.17,.34],page:[.30,.02,.10,.10]},sp=v=>.5*(Math.sqrt(v*v+1)+v)-.5;
 const BARE=-3.86,DOWN=new THREE.Vector3(1,-1,1),TUBES=[0,1,2,3,4].map(()=>({value:new THREE.Matrix4()}));
 let field=null,groups=null,sky=null,cells=null;
 function*sides(){
 const c=FORMS.crowd('lob.sides'),f=FORMS.crowd('lob.field'),v=FORMS.crowd('lob.groups'),d=new Float32Array(32*LOB_ROWS);
 for(let i=0;i<c.n;i++){if(i%256===255)yield;const a=32*c.pos[4*i]+4*c.pos[4*i+1];for(let j=0;j<2;j++){d[a+4*j]=c.quat[4*i+2*j]/32767*14;d[a+4*j+1]=c.quat[4*i+2*j+1]/32767*14;d[a+4*j+2]=1.6*c.tint[4*i+j]/255;}}
 for(let i=0;i<f.n;i++){
 if(i%128===127)yield;const o=32*f.pos[4*i+1],own=lobTall(f.pos[4*i],f.pos[4*i+2]);let l=0;
 for(let k=0;k<8;k++){const a=o+4*k,b=o+4*((k+1)&7),s=a+32*LOB_N,x=d[b+1]-d[a+1],y=d[a]-d[b],g=2*(d[a]*x+d[a+1]*y)/Math.max(x*x+y*y,1e-6);d[a+3]=l;l+=Math.hypot(x,y);d[s]=g*x;d[s+1]=g*y;d[s+2]=lobTall(f.pos[4*i]+g*x,f.pos[4*i+2]+g*y);d[s+3]=own;}
 for(let k=1;k<8;k+=2)d[o+32*LOB_N+4*k+3]=l;
 }
 for(let i=0;i<v.n;i++){const a=[v.quat[4*i]/32767*14,v.quat[4*i+2]/32767*14];v.pos[4*i+1]=i;for(let j=0;j<3;j++){const b=j?2*Math.PI*v.tint[4*i+j-1]/255:0;d[64*LOB_N+4*i+j]=lobTall(v.pos[4*i]+a[0]*Math.cos(b)-a[1]*Math.sin(b),v.pos[4*i+2]+a[0]*Math.sin(b)+a[1]*Math.cos(b));}}
 const t=new THREE.DataTexture(d,8,LOB_ROWS,THREE.RGBAFormat,THREE.FloatType);t.wrapS=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.name='lobule outlines';t.needsUpdate=true;return t;
 }
 const plain=(n,wrap=THREE.RepeatWrapping)=>{const t=FORMS.tex(n);if('colorSpace'in t)t.colorSpace=THREE.NoColorSpace;else t.encoding=THREE.LinearEncoding;t.wrapS=wrap;t.anisotropy=4;t.needsUpdate=true;return t;};
 const here=Z=>Z<LOB_FILM.OPENS&&Z>(DIVE.xr&&!DIVE.ar?LAST:TO)&&!(DIVE.ar&&Z<BARE),over=Z=>DIVE.xr&&!DIVE.ar&&Z<-2.18&&Z>-3.7;
 return Object.assign(set,{
 L,Lkey,child:diveChild('lobule'),files:['tissue','cells','organs'],far:null,labels:[],prime:[],
 *build(K2,F){
 N.uSides.value=yield*sides();yield;N.uPlan.value=plain('lob.plan');N.uSlope.value=plain('lob.slope');N.uPort.value=plain('lob.port');{const a=FORMS.anchor('lob');N.uBox.value.set(a.x,a.z,a.w);}FORMS.anchor('tubes').v.forEach((l,i)=>TUBES[i].value.fromArray(l.flat()));yield;
 const wide=function*(name,size){const q=lobWide(name,U0,size),c=FORMS.crowd(name),n=c.n,L=FORMS.levels(c.of),w=new Float64Array(n*L);for(let i=0;i<n;i++){if(i%32===31)yield;for(let l=0;l<L;l++)w[L*i+l]=q(i,l);}return(i,l)=>w[L*i+l];};
 const wf=yield*wide('lob.field',i=>(i?1e-3:3e-3));yield*FORMS.sort('lob.field',wf);
 field=lobOne(FORMS.swarm('lob.field',yield*diveMats('lob.field',l=>{const m=D3.mat('dry',{geo:FORMS.geo('lob.tile',l),crowd:true,still:true,bare:true,cut:'ride',move:LOB_MOVE,body:LOB_BODY,uniforms:Object.assign({},N)});set.mats.push(m);return LOB_THIN(LOB_EDGE.on1(m,true));}),wf));
 set.group.add(field);field.traverse(o=>{if(o.isMesh)set.prime.push(o.geometry);});yield;
 const mk=l=>{const m=LOB_EDGE.on1(LOB_PULLED(D3.mat('wet',{geo:FORMS.geo('lob.group',l),crowd:true,cut:'ride',grain:false,soft:true,move:LOB_PORT,body:LOB_PORT_BODY,uniforms:Object.assign({uScale:N.uScale,uGone:N.uGone,uMed:N.uMed,uTop:N.uTop,uForm:N.uFormP,uBowl:N.uBowl,uFilm:N.uFilm,uSides:N.uSides,uPort:N.uPort,uPull:N.uPull},...TUBES.map((u,i)=>({['uTube'+i]:u})))})));set.mats.push(m);return m;};
 const wg=yield*wide('lob.groups',i=>2.4e-4*FORMS.crowd('lob.groups').pos[4*i+3]);yield*FORMS.sort('lob.groups',wg);
 groups=lobOne(FORMS.swarm('lob.groups',yield*diveMats('lob.groups',mk),wg));set.group.add(groups);groups.traverse(o=>{if(o.isMesh){o.renderOrder+=.04;set.prime.push(o.geometry);}});yield;
 {const g=FORMS.geo('lob.sky',0),m=D3.mat('dry',{geo:g,cut:'ride',side:THREE.BackSide,move:LOB_SKY,body:LOB_SKY_BODY,uniforms:{uScale:N.uScale,uGone:N.uGone,uMed:N.uMed,uTop:N.uTop,uHole:N.uHole,uComb:N.uComb,uThin:N.uThin,uOpen:N.uOpen}});N.uComb.value=FORMS.tex('organs.comb');
 sky=new THREE.Mesh(g,m);sky.name='lob.sky';sky.frustumCulled=false;sky.visible=false;sky.renderOrder=.06;set.mats.push(m);set.group.add(sky);set.prime.push(g);yield;}
 cells=yield*diveOf(D3_CELLS(set,K,F,N));
 },
 update(S,t){
 const Z=S.dz,s=U0*2/Math.pow(10,Z)*CELL_WIN.wide(Z),on=here(Z);field.visible=on;LOB_EDGE.at(Z);LOB_GLEAM.at(Z);
 N.uScale.value=s;
 {const M=N.uMed.value,w=D3.u.uMed.value.w,k=w?0:AROUND.dusk(Z),R=AROUND.RED;M.copy(D3.u.uMed.value).lerp(RED4.set(R[0],R[1],R[2],w),k);N.uTop.value.copy(D3.u.uTop.value).lerp(RED3.set(R[0],R[1],R[2]),k);}
 const H=Math.pow(10,Z)/2/370*1e6;
 {const b=N.uBowl.value.fromArray(DIVE.ar?BOWLS.ar:DIVE.xr?BOWLS.xr:BOWLS.page).multiplyScalar(sm(-1.9,-2.5,Z)),x=-3.4288*s;N.uForm.value.set(b.x*sp(x)+b.y*sp(-x),sm(-2.0,-2.45,Z),.16+.84*sm(-1.65,-2.55,Z),DIVE.xr&&!DIVE.ar?1-sm(-4.2,LAST,Z):1);N.uWet.value=(1-.45*sm(-2.4,-3.0,Z))*(1-sm(-3.1,-3.65,Z));{const q=N.uFormP.value.copy(N.uForm.value);if(!DIVE.ar)q.w=1-sm(-3.98,-4.16,Z);}}
 {const u=Math.pow(10,Z)/2;LOB_FILM.at(Z);N.uFilm.value.set(Z<-3?1e3:(Rd-dc-3e-4)/u-.4-.04,Z<-3?0:.54*u/Rd,1.1-.75*sm(-3.2,-3.8,Z),DIVE.xr&&!DIVE.ar?1:0);}
 sky.visible=over(Z);{const a=1-sm(-2.35,-3.5,Z),b=sm(-2.3,-2.75,Z)*a;N.uThin.value.set(.92,.13,.032).multiplyScalar(a);N.uOpen.value.set(1.5,.60,.20).multiplyScalar(b).add(RED3.copy(N.uTop.value).multiplyScalar(1-b));}
 BLOOD.value.copy(THINB).lerp(DEEPB,sm(-2.5,-3.15,Z)).lerp(NEARB,sm(-3.0,-3.5,Z));
 N.uDeepOf.value=LOB_RAMP.at(Z);
 WALLS.value.copy(WALLA).lerp(WALLB,sm(-2.0,-2.8,Z)).lerp(WALLC,sm(-2.95,-3.4,Z)*(DIVE.xr?1.5:1));N.uPix.value=H/3.86/CELL_WIN.wide(Z);N.uPull.value=Math.min(.05,.006+.05*s);
 N.uRed.value.set(.24-.24*sm(-3.05,-3.4,Z),52360*2.5e-5*t%6.2831853);
 groups.visible=on&&Z<-1.95;const H4=LOB_FILM.uHole.value,far=Z<-2.2?1e9:(Math.hypot(H4.x,H4.y)+1.35*H4.z+.3)/s+9;if(on){lobAt(field,Z,far);if(Z<-2.95)for(let l=0;l<2;l++)D3.melting(field.children[l].material,true);
 if(groups.visible){for(const o of groups.children)o.material.transparent=!!o.material.userData.d3.melts;lobAt(groups,Z,far);for(const o of groups.children)o.material.transparent=true;}}
 cells.update(S,t);
 },
 load(Z){
 const dry=(name,share,over,m)=>({family:'dry',name,share,over,ops:D3.ops(m).f}),l=cells?cells.load(Z):[];if(!field)return l;
 if(here(Z))l.push(dry('lob.field',.8*sm(LOB_FILM.OPENS,-1.95,Z)*(cells?1-cells.share(Z):1),1.15,field.children[0].material));if(over(Z))l.push(dry('lob.sky',.3,1,sky.material));return l;
 },
 counts(Z){
 const c=cells?cells.counts(Z):{draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!field)return c;
 const on=here(Z),w=D3.px([0,.4,0],2e-3/Math.pow(10,Z));
 if(on&&Z<-2.95)c.glass++;
 if(on){for(const g of[field,groups])if(g.visible){c.draws+=g.draws;c.tris+=g.tris;}if(sky.visible){c.draws++;c.tris+=lobTris(sky);}}
 const say=(name,w,on)=>{const st=FORMS.stats(name),l=st.px.findIndex(q=>w>=q);c.models.push({name,px:w,level:on?(l<0?st.px.length-1:l):-1,levels:st.px.map((q,i)=>({px:q,tris:st.tris[i]})),here:on});};
 say('lob.tile',w,on);if(groups)say('lob.group',D3.px([0,.4,0],2.4e-4*2/Math.pow(10,Z)),on&&groups.visible);return c;
 },
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const q=Math.pow(10,L-Z),F=dqRot(DIVE.Q.lobule,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*q,q,view);},
 });
};
yield;const CELL_WIN={
 glsl:`
uniform highp vec4 uWin, uBowl, uOver; uniform highp vec3 uMid; uniform highp float uWide;
highp float cwOut(highp vec2 d) { highp vec2 b = abs(d) / vec2(0.99 - 0.075 * d.y, 1.095); b *= b; return inversesqrt(sqrt(dot(b, b))); }
highp float cwRim(highp vec2 d) { return uWin.x * (0.98 + 0.16 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0) - 0.05 * d.y * (3.0 - 4.0 * d.y * d.y) + 0.05 * d.y); }
highp float cwLift(highp vec2 d) { return mix(uBowl.x, uBowl.y, 0.5 + 0.5 * d.y); }
highp float cwOver(highp vec2 d) { return mix(uBowl.z, uOver.x, 0.5 + 0.5 * d.y); }
struct CwR { highp vec3 foot, rim, t, n; highp float lift; };
CwR cwWall(highp vec2 d, highp float end, highp float o, highp float R, highp float y) {
CwR w; highp float h = cwLift(d); w.lift = h;
w.foot = vec3((vec2(NUCX, NUCZ) + d * o) * uWide, -0.5 - 0.7 * smoothstep(0.05, 0.6, h)).xzy; w.rim = vec3((vec2(NUCX, NUCZ) + uMid.xy + d * R) * uWide, y + h).xzy;
w.rim.xz = mix(w.rim.xz, vec2(0.0, uOver.y) + d * uOver.z * (0.94 + 0.10 * d.x * d.y + 0.07 * d.x * (4.0 * d.x * d.x - 3.0)), cwOver(d));
highp vec2 e = -d; highp float l = max(dot(w.rim.xz - (vec2(NUCX, NUCZ) + d * end) * uWide, e), 0.05), x = max(h, 0.0) / (2.5 * l), a = 1.5708 * x * x / (1.0 + x * x);
w.t = vec3(e * cos(a), sin(a)).xzy; w.n = vec3(-e * sin(a), cos(a)).xzy; return w;
}
highp vec3 cwOn(CwR w, highp float v, out highp vec3 up) {
highp float u = 1.0 - v, j = 0.55 * (w.rim.y - w.foot.y), k = 0.45 * distance(w.rim, w.foot); highp vec3 a = w.foot + vec3(0.0, j, 0.0), b = w.rim - w.t * k;
up = normalize(u * u * vec3(0.0, j, 0.0) + (2.0 * u * v) * (b - a) + (v * v * k) * w.t); return u * u * (u * w.foot + 3.0 * v * a) + v * v * (3.0 * u * b + v * w.rim);
}
`,
 steady(a,b,x){const q=.22,t=Math.min(1,Math.max(0,(x-a)/(b-a))),f=u=>(u<q?u*u/(2*q):u-q/2)/(1-q);return t>1-q?1-f(1-t):f(t);},
 ease(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},
 T:[[-4.25,0],[-4.32,.15],[-4.4,.32],[-4.5,.48],[-4.6,.6],[-4.7,.7],[-4.8,.80],[-4.9,.895],[-5.0,.985],[-5.1,1.14],[-5.2,1.42],[-5.3,1.8]],
 TS:[[-4.2,0],[-4.28,.16],[-4.36,.38],[-4.45,.64],[-4.55,.83],[-4.65,.90],[-4.8,.93],[-5.0,.94]],
 to:()=>(DIVE.ar?-5.95:DIVE.xr?-5.85:-5.24),
 wide(Z,xr=DIVE.xr){const e=this.ease;return xr?1+1.02*e(-4.06,-4.62,Z)*(1-e(-5.2,-5.95,Z)):1+.5*e(-4.57,-5.02,Z);},
 fine(Z,v){const k=this.ease(-4.25,-4.65,Z);v.set(.8*k,1-.4*k,.72*k,1-.62*k);},
 down(Z){return Math.max(0,2e5*Math.pow(10,Z)-2.27)*this.ease(-4.15,-4.75,Z);},
 open(Z,T=DIVE.xr?this.TS:this.T){
 const n=T.length-1;if(Z>=T[0][0])return 0;if(Z<=T[n][0])return T[n][1];let i=0;while(Z<T[i+1][0])i++;
 const g=j=>(j<0||j>=n?0:(T[j+1][1]-T[j][1])/(T[j+1][0]-T[j][0])),at=j=>(j===0||j===n?g(Math.min(j,n-1)):2*g(j-1)*g(j)/(g(j-1)+g(j))),w=T[i+1][0]-T[i][0],x=(Z-T[i][0])/w,y=1-x;
 return y*y*(1+2*x)*T[i][1]+x*x*(1+2*y)*T[i+1][1]+x*y*w*(y*at(i)-x*at(i+1));
 },
 bowl(Z,out){
 const e=this.ease,w=this.steady,hv=Math.pow(10,Z)*4e4,H=2.0;
 out.size=Z>-5.2||!DIVE.ar?1:Math.pow(10,-.72*(-5.2-Z)*e(-5.2,-5.4,Z));out.far=H*w(-4.28,-4.94,Z);out.near=-.2*e(-4.36,-4.62,Z)*(1-e(-4.9,-5.2,Z))+H*w(-5.06,-5.52,Z);out.over=w(-4.90,-5.44,Z);out.last=w(-5.08,-5.56,Z);
 if(DIVE.ar){const k=(H+1.2)*e(-5.6,-5.94,Z);out.far-=k;out.near-=k;const q=1-e(-5.5,-5.76,Z);out.over*=q;out.last*=q;}
 const up=Math.max(.3,(H+.15)-1.944*hv/out.size);out.mid=3.333*hv/out.size+.30*up;out.r=.52*up;return out;
 },
};
yield;const CELL_RIDE=CELL_WIN.glsl+`uniform highp float uRide, uUpto, uSpread; uniform highp vec3 uFold; uniform vec2 uRibo;
struct CeR { highp float g, y, edge; float lit; highp vec3 dn; };
CeR ceRide(highp vec2 mc) {
CeR R; highp vec2 a = mc - vec2(NUCX, NUCZ); highp float l = length(a) + 1e-5; highp vec2 d1 = a / l; highp float o1 = cwOut(d1), o = l / o1, g = pow(max(o * 2.6, 1.0), uSpread) * (1.0 - 0.10 * uBowl.w * smoothstep(0.55, 1.0, o));
highp vec2 k = vec2(1.0, a.y < 0.0 ? RN : RS), b = a * k; highp float r = sqrt(sqrt(dot(b * b, b * b))) + 1e-6, e = max(r - RFROM, 0.0), w = mix(RSIDE, RSEAT, smoothstep(RA, RB, mc.y / (length(mc) + 1e-6))), up1 = w * e * e / (e + RSOFT);
R.g = g; R.y = (g - 1.0) * (up1 * (uBowl.w - 1.0) - 0.16); R.lit = 1.0; R.dn = vec3(0.0);
if (uWin.x < 1.99) { highp float hold = 1.0 - smoothstep(1.6, 1.98, uWin.x);
highp float lift = cwLift(d1), fo = 0.85 * o1 * uWide, ri = mix((dot(uMid.xy, d1) + min(cwRim(d1) - 0.03, 0.85 * o1 - 0.10)) * uWide, dot(vec2(0.0, uOver.y) - vec2(NUCX, NUCZ) * uWide, d1) + 0.97 * uOver.z, cwOver(d1)),
f1 = clamp((fo - l * g / uOver.w) / max(fo - ri, 0.05), 0.0, 1.0), cap = mix(-0.9 - 0.3 * smoothstep(0.05, 0.6, lift), uMid.z + lift - 0.16, f1 * (2.0 - f1)) * uOver.w - uRide, q1 = (g - 1.0 + uUpto) * up1 + 0.26 - cap;
a -= uMid.xy; l = length(a) + 1e-5; highp float in1 = cwRim(a / l) - l - 0.10 * uBowl.w + 0.9 * max(lift, 0.0), up = smoothstep(WLOW0, WLOW1, in1), low = 1.0 - mix(up, 1.0, uBowl.w) * uUpto;
R.y -= hold * (low * up1 + mix((1.0 - up) * (DROP1 * smoothstep(0.34, 0.66, r) + DROP2 * smoothstep(0.66, 1.0, o)), 0.5 * (q1 + sqrt(q1 * q1 + 0.02)) * smoothstep(0.36, 0.72, r), uBowl.w));
R.dn = (b * b * b * k * (hold * low * w * e * (e + 2.0 * RSOFT) / ((e + RSOFT) * (e + RSOFT) * r * r * r))).xyy; R.lit = mix(1.0, smoothstep(-0.10, 0.20, in1 + SHADE * dot(uKey.xz, a / l)), hold);
}
R.edge = length(mc) * g * uFold.x; return R;
}
highp vec3 ceEye() { return (uEyeC - uDraw[3].xyz) * mat3(uDraw) / dot(uDraw[0].xyz, uDraw[0].xyz); }
`;
yield;const ROOM_MOVE=`varying vec3 vHalf; uniform highp vec3 uSweep; uniform highp vec4 uDome; uniform vec4 uCalm;
highp vec2 ceMid(vec3 p) { if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w); return mix(p.xz, vUv * 2.56 - vec2(1.36, 1.28), step(8.5, vKind.x) * step(vKind.x, 9.5)); }
void ceStill(inout vec3 p, inout vec3 n, highp vec2 mc, CeR R, highp vec3 eye) {
highp float back = 0.0; if (uSweep.z != 0.0) { highp float a = 2.0 * (uSweep.x - length(p) * uSweep.y); vMelt = uSweep.z > 0.0 ? a : 2.0 - a; back = uSweep.z > 0.0 ? 0.0 : clamp(a, 0.0, 1.0); }
if (vKind.x > 9.5) p = mix(p, uDome.xyz, uDome.w);
float er = step(0.5, vKind.x) * step(vKind.x, 1.5), one = step(8.5, vKind.x) * step(vKind.x, 9.5);
p = p * R.g + vec3(0.0, R.y, 0.0); n = normalize(n + vec3(R.dn.x, 0.0, R.dn.y) * n.y * (1.0 - one)); { float lit = max(R.lit, step(9.5, vKind.x)); vCol.rgb *= mix(vec3(0.62, 0.50, 0.58), vec3(1.0), lit); vBake.xy *= 0.55 + 0.45 * lit; }
highp vec3 V = eye - p; highp float far = length(V); float c = max(uCalm.w, max(0.80 * smoothstep(1.6, 0.8, RIBPX * 5.1 / far), uRibo.y * 0.60 * smoothstep(30.0, 9.0, RIBPX * 5.1 / far))) * er;
vCol.rgb = mix(vCol.rgb, uCalm.rgb, c); vBake.x = mix(vBake.x, 0.50, c); vBake.y = mix(vBake.y, 0.42, c); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.8 * c));
c = one * vKind.w * 0.85 * smoothstep(7.0, 2.4, RIBPX / far); vCol.rgb = mix(vCol.rgb, FOLDC, c); vBake.xy = mix(vBake.xy, vec2(0.72), c);
{ float w = er * smoothstep(-5.55, -6.10, uZ); vBake.x = max(vBake.x, 0.42 * w); vBake.y = max(vBake.y, 0.10 * w); vCol.rgb = max(vCol.rgb, vec3(0.150, 0.066, 0.100) * w); }

V /= far; float h = max(dot(n, normalize(V + uKey)), 0.0), g = 1.0 - max(dot(n, V), 0.0), face = 1.0 - 0.55 * g * uRibo.y; h *= h; h *= h; h *= h; g *= g; vCol.rgb *= 1.0 + (0.30 * h + 0.55 * g * vBake.x) * mix(1.0, smoothstep(1.2, 8.0, RIBPX / far), uRibo.y);

mc *= R.g; highp float d = length(vec3(mc.x, p.y * (1.0 - one), mc.y)) * uFold.x, o = max(d - 0.62, 0.0) * 2.5; p.y -= o * o * uFold.y; o = one * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, o); p.y -= 0.075 * one * smoothstep(0.48, 0.95, d) - uRide;
if (back > 0.0) p -= 0.03 * back * (eye - p);
vHalf = V; vKind.w *= er * uRibo.x * smoothstep(2.6, 5.5, RIBPX / far * face); vKind.x = er > 0.5 ? 1.0 : vKind.x > 1.5 && vKind.x < 2.5 ? 2.0 : 0.0; if (er > 0.5) vUv = vec2(vUv.x * 64.0, vUv.y) * RIBN;
}`;
const CELL_NUM=(C,t)=>{for(const[k,col]of[['LILAC','#a28fd0'],['FOLDC','#d9854f']])t=t.split(k).join('vec3('+D3.lin(col).map(v=>v.toFixed(4))+')');const k=12.5,at=C.nucleus.at.map(v=>v*1e6/k),N={NUCX:at[0],NUCZ:at[2],RFROM:4.2/k,RSOFT:2.6/k,RSIDE:.74,RSEAT:.06,RA:.25,RB:.92,RN:12.5/11.6,RS:12.5/16.5,DROP1:1.3/k,DROP2:4.2/k,WLOW0:-.6/k,WLOW1:6.2/k,SHADE:.10,RIBN:1/.040,RIBPX:1295*.040/k};return(D3.melt?'':'float vMelt;')+t.replace(/\b(NUCX|NUCZ|RFROM|RSOFT|RSIDE|RSEAT|RA|RB|RN|RS|DROP1|DROP2|WLOW0|WLOW1|SHADE|RIBN|RIBPX)\b/g,m=>{const v=N[m].toFixed(6);return v[0]==='-'?'('+v+')':v;});};
yield;const TUBE_MOVE=`attribute highp vec4 iForm, iLook; uniform highp vec2 uHood;
void ceRound(inout vec3 p, inout vec3 n, inout vec4 at, CeR R, highp vec3 eye) {
highp float kind = iLook.x, born = iLook.z > 150.0 ? 1.0 - 0.56 * smoothstep(0.0, 0.10, iLook.z - 200.0 - uZ) : smoothstep(0.0, 0.10, iLook.z - uZ) * (kind > 6.5 ? smoothstep(iLook.w, iLook.w + 0.06, uZ) : 1.0), h = iForm.x, t = clamp(p.y, -1.0, 1.0), la = 1.570796 * (p.y - t), sl = sin(la), cl = max(cos(la), 1e-4), mito = 1.0 - step(0.5, kind), ph = 6.2832 * iLook.y;
vec3 r = 2.0 * iQuat.xyz, A = vec3(1.0 - r.y * iQuat.y - r.z * iQuat.z, r.x * iQuat.y + r.z * iQuat.w, r.x * iQuat.z - r.y * iQuat.w), U = vec3(r.x * iQuat.y - r.z * iQuat.w, 1.0 - r.x * iQuat.x - r.z * iQuat.z, r.y * iQuat.z + r.x * iQuat.w), S = cross(A, U); float tt = t * t - 0.333333;

highp vec3 base, c0 = iPos.xyz; highp float sc, edge = 0.0; float lit = 1.0;
if (iLook.w > 0.5) {
highp float az = 6.2831853 * iPos.x, k; highp vec2 d = vec2(cos(az), sin(az)); k = uHood.x * (1.0 - 0.3 * smoothstep(0.0, 0.8, d.y)); highp float end = cwOut(d), oo = min(0.87 * end, cwRim(d) - 0.09); CwR w = cwWall(d, end, oo - 0.11, oo, uMid.z); float up = smoothstep(0.10, 0.75, w.lift); w.rim -= w.n * mix(uHood.y, 0.15, up) + w.t * 0.15; k *= up;
highp vec3 b, c = cwOn(w, iPos.y, b), a = vec3(-d.y, 0.0, d.x), i = cross(a, b); sc = k * uOver.w; base = c * uOver.w; A = a * A.x + b * A.y + i * A.z; U = a * U.x + b * U.y + i * U.z; S = cross(A, U); c0 = i * iPos.z;
} else { sc = R.g; base = vec3(0.0, R.y, 0.0); edge = R.edge; lit = R.lit;
c0 += step(0.5, kind) * step(kind, 4.5) * 0.0030 * vec3(sin(uT * 0.7 + 7.0 * ph), 0.5 * sin(uT * 0.9 + 3.0 * ph), cos(uT * 0.6 + 5.0 * ph)); }
float ess = iForm.z + 0.05 * mito * sin(uT * 0.4 + ph);
highp vec3 c = c0 + A * (t * h) + S * (h * (iForm.y * tt + ess * sin(3.141593 * t))) + U * (h * iForm.w * tt); vec3 T = normalize(A + S * (2.0 * iForm.y * t + 3.141593 * ess * cos(3.141593 * t)) + U * (2.0 * iForm.w * t));
highp vec3 E = (eye - base) / sc - c;
float s = t * h / iPos.w, gi = iPos.w * (1.0 + mito * (0.075 * sin(1.7 * s + ph) + 0.045 * sin(3.1 * s + 2.3 * ph))), dg = mito * (0.1275 * cos(1.7 * s + ph) + 0.1395 * cos(3.1 * s + 2.3 * ph)) * cl;

highp float far = length(E); vec3 V = E / far, X = cross(T, V); float lx = length(X); X = lx > 1e-3 ? X / lx : U; vec3 F = cross(X, T); float up = max(dot(F, V), 0.05), w = p.x * min(acos(clamp(-sl * dot(T, V) / (cl * up), -1.0, 1.0)) + 0.12, 3.141593);
vec3 o = (F * cos(w) + X * sin(w)) * cl + T * sl; if (p.z > 0.5) { float b = 1.570796 * p.y, a = 3.141593 * p.x; X = normalize(cross(vec3(0.31, 0.95, 0.05), V)); o = V * cos(b) + (X * cos(a) + cross(V, X) * sin(a)) * sin(b); } gi *= p.z > 0.5 ? p.z : 1.0 + p.z;
vec3 Ub = normalize(U - T * dot(U, T)), Sb = cross(T, Ub); float x = dot(o, Sb), y = dot(o, Ub), ar = abs(x) + abs(y) > 1e-3 ? atan(x, y) : 0.0;
gi *= 1.0 + mito * 0.05 * sin(2.0 * ar + 1.3 * s + ph); p = c + o * gi * born; n = normalize(o - T * dg);

vBake.xy = vec2(iTint.a, 1.0); vCol.rgb *= mix(vec3(0.62, 0.50, 0.58), vec3(1.0), lit); vBake.xy *= 0.55 + 0.45 * lit;

float px = RIBPX * 25.0 * 12.5 * iPos.w * sc / (far * sc); if (kind > 6.5) vCol.rgb *= mix(1.0, iLook.y < 1.0 ? 1.0 : iLook.y < 17.0 ? 0.74 : 0.50, uRibo.y); vHalf = normalize(V + uKey); { float up1 = 0.74 * dot(n, U) + 0.63, dim = kind > 6.5 ? mix(0.6 * smoothstep(9.0, 3.5, px), 0.75 * smoothstep(60.0, 12.0, px), uRibo.y) : 0.0; up1 = mix(up1, 0.85, dim); vCol.rgb = mix(vCol.rgb * mix(vec3(0.72, 0.60, 0.66), vec3(1.0), clamp(up1, 0.0, 1.0)), LILAC, 0.7 * dim); vKind.y = up1; }
vKind = vec4(-1.0, vKind.yz, kind > 2.5 && kind < 3.5 ? 0.9 : kind > 3.5 ? 0.05 : 0.10);
{ float u = s + sl; vUv = vec2(u * 2.4 + 0.42 * sin(ar * 1.3 + u * 1.9 + ph) + 0.26 * sin(ar * 2.9 - u * 2.7), mito * smoothstep(9.0, 26.0, px) * (0.55 + 0.45 * sin(1.9 * u + 1.6 * ar + 2.0 * ph))); }
p = p * sc + base; if (iLook.w < 0.5) { highp vec2 mc = iPos.xz * sc; highp float on = step(6.5, kind), d = mix(edge, length(c0 * sc + base) * uFold.x, on), fo = max(d - 0.62, 0.0) * 2.5; p.y -= fo * fo * uFold.y; fo = (1.0 - on) * smoothstep(0.78, 0.94, d); p.xz = mix(p.xz, mc, fo); p.y -= 0.075 * (1.0 - on) * smoothstep(0.48, 0.95, d) - uRide; }
at = vec4(0.0, 0.0, 0.0, 1.0);
}`;
const INCELL_MOVE=C=>CELL_NUM(C,CELL_RIDE+ROOM_MOVE+TUBE_MOVE+`
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
bool still = iLook.x < -0.5; highp vec2 mc = still ? ceMid(p) : iPos.xz; CeR R = ceRide(mc); highp vec3 eye = ceEye(); if (still) ceStill(p, n, mc, R, eye); else ceRound(p, n, at, R, eye);
}`);
const INCELL_BODY=()=>`varying vec3 vHalf;
void d3Body(inout Surf s, vec3 L) {
if (vKind.x < 0.0) {
float c = max(dot(s.N, normalize(vV)), 0.0), e = 1.0 - c, low = clamp(vKind.y, 0.0, 1.0), h = max(dot(s.N, vHalf), 0.0), k = clamp(2.8 * abs(fract(vUv.x) - 0.5) - 0.36, 0.0, 1.0); h *= h; h *= h; h *= h; h *= h;
s.ao *= 0.16 + 0.84 * low; s.sun *= low * low; s.alb = s.alb * (1.08 - vUv.y * c * k + e * e * low) + 0.3 * vKind.w * h;
} else if (vKind.x > 1.5) { float c = texture(uGrain, vec3(L.xz * 7.0, 7.0)).z; s.alb *= (0.45 + 0.75 * d3G.z + 0.75 * c) * mix(vec3(0.86, 0.84, 1.16), vec3(1.14, 1.02, 0.80), smoothstep(0.35, 0.65, c)); }
else {
highp vec2 g = vUv; g.x += 0.5 * floor(g.y); vec2 f = fract(g) - 0.5; float r = dot(f, f), a = vKind.w * clamp(2.2 - 16.0 * r, 0.0, 1.0) * step(fract(floor(g.x) * 0.0917 + floor(g.y) * 0.618), 0.74);
s.alb = mix(s.alb * (0.90 + 0.20 * d3G.z), vec3(${D3.lin('#e2b3a4').map(v=>v.toFixed(4))}) * (1.15 - 5.5 * r - 0.9 * f.y), a);
}
}`;
yield;const ONLY={iPos:[0,0,0,1],iQuat:[0,0,0,1],iTint:[1,1,1,1],iWin:[99,-99],iForm:[0,0,0,0],iLook:[-1,0,99,0]};
const cellOnly=g=>{for(const k in ONLY)if(!g.attributes[k])g.setAttribute(k,ONLY[k].isBufferAttribute?ONLY[k]:new THREE.InstancedBufferAttribute(new Float32Array(ONLY[k]),ONLY[k].length));return g;};
yield;const HOOD_MOVE=CELL_WIN.glsl+`
uniform highp vec2 uHood;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
highp float az = 6.2831853 * vUv.x, v = vUv.y, k; highp vec2 d = vec2(cos(az), sin(az)); k = vKind.x < 0.5 ? 1.0 : uHood.x * (1.0 - 0.3 * smoothstep(0.0, 0.8, d.y)); highp float end = cwOut(d), o = min(0.87 * end, cwRim(d) - 0.09);
CwR w = cwWall(d, end, o - 0.11, o, uMid.z); float up = smoothstep(0.10, 0.75, w.lift); w.rim -= w.n * mix(uHood.y, 0.15, up) + w.t * 0.15; if (vKind.x > 0.5) k *= up;
highp vec3 b, c = cwOn(w, v, b), a = vec3(-d.y, 0.0, d.x), i = cross(a, b);
p = (c + (a * p.x + b * p.y + i * p.z) * k) * uOver.w; n = a * n.x + b * n.y + i * n.z;
}`;
const HOOD_BODY=()=>{const[a,b,c]=['#7488b0','#6a3c48','#c4683f'].map(h=>'vec3('+D3.lin(h).map(v=>v.toFixed(4))+')');return`
uniform highp sampler2DArray uRelief;
void d3Body(inout Surf s, vec3 L) {
if (vKind.x < 0.5) { vec4 a = texture(uRelief, vec3(vUv * vec2(10.0, 1.9), 0.0)); float t = 2.0 * a.z, g = 2.0 * a.y - 1.0; s.alb *= mix(mix(${a}, ${b}, min(t, 1.0)), ${c}, max(t - 1.0, 0.0)) * (1.0 + 0.7 * g); s.ao *= a.x; s.sun *= a.x * a.x; }
}`;};
yield;const SKIN_MOVE=CELL_WIN.glsl+`
uniform highp float uUp; uniform highp vec2 uNew; uniform vec3 uTone;
highp float cwDome(highp float r, highp float o, vec3 c, float w) {
highp float s = max(o - r, 0.0) * c.x / WU, t = 1.0 - min(s / 11.0, 1.0), k = 1.0 - min(s / (2.5 + 2.0 * uWin.w), 1.0), b = (r - w) / WU - 0.5;
return WU * (uWin.w * smoothstep(0.0, 6.0, s) * (1.4 - 1.1 * c.y * r) - 0.5 - 2.3 * t * t - 2.5 * (1.0 - sqrt(max(1.0 - k * k, 0.0))) - uWin.w * smoothstep(-1.5, 5.0, s) * (2.4 * smoothstep(1.02, 1.36, c.z * r / o) + 1.6 * smoothstep(0.7, 0.95, uWin.x) * smoothstep(1.02, 1.3, c.z) * smoothstep(0.5, 1.0, c.z * r / o)) + 0.24 * uWin.y * exp(-0.8 * b * b));
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
highp vec2 o = p.xz - vec2(NUCX, NUCZ); highp float ro = length(o), R; highp vec2 d = o / ro, a = vec2(-d.y, d.x), l = d; vec3 c = vec3(vUv.x, d.y, length(o * vec2(1.01, 0.92))); float T = WU * uWin.y, k;
R = cwRim(d); k = (cwRim(normalize(d + 0.05 * a)) - cwRim(normalize(d - 0.05 * a))) * 10.0 / (R + 0.02);
{ highp float m = ro - 1.7 * WU, h = max(0.32 - abs(R - m), 0.0) / 0.32; k *= smoothstep(0.08, -0.08, R - m); R = min(R, m) - h * h * 0.08; }
{ float az = atan(d.y, d.x), wide = smoothstep(0.15, 0.7, uWin.x); T *= 1.0 + 0.24 * sin(2.0 * az + 0.6) + 0.17 * sin(3.0 * az + 2.1) + wide * (0.12 * sin(5.0 * az + 4.0) + 0.06 * sin(11.0 * az)); R -= 0.010 * uWin.y * wide * sin(9.0 * az + 1.7 * sin(2.0 * az)); }
highp float r, y; float s;
if (vKind.x > 2.5) { r = max(ro - 0.5 * WU, R) * (1.0 - vUv.y); y = cwDome(ro, ro, c, R) - p.y; }
else if (vKind.x > 1.5) { r = min(R + vUv.y * 8.0 * T, ro - 0.3 * WU); y = cwDome(R + 0.42 * T, ro, c, R) + p.y / WU * T; if (p.y < -1.1 * WU) y = min(y, cwDome(r, ro, c, R) - 0.4 * T); l = normalize(d - k * a); n = normalize(vec3(l * n.x, n.y).xzy); }
else if (vKind.x > 0.5) { r = ro + max(p.y - 6.2 * WU, 0.0); y = cwDome(ro, ro, c, R) - p.y; }
else {
r = mix(R + 0.86 * T, ro, p.y); y = cwDome(r, ro, c, R); l = normalize(mix(d, n.xz, smoothstep(0.3, 0.9, r / ro)));
float g = (cwDome(min(r + 0.012, ro), ro, c, R) - cwDome(r - 0.012, ro, c, R)) / (min(r + 0.012, ro) - r + 0.012); n = normalize(vec3(-g * l, 1.0).xzy);
}
s = (ro - r) * c.x / WU; vKind.w = vKind.x < 0.5 ? smoothstep(1.1, 3.4, s) * (1.0 - 0.75 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.1)) : 0.0;
if (vKind.x < 0.5) vCol.rgb = mix(vCol.rgb * vec3(0.93, 0.92, 0.98), LIPC, max(0.44 * smoothstep(4.2, 1.4, s) * smoothstep(0.1, 0.9, s), 0.8 * uWin.y * exp(-max(r - R, 0.0) / WU * 1.6)));
float h = 0.12 + 0.88 * uNew.x; highp float base = PLANEC + uUp - uNew.y - uWin.z; { float g = mix(0.46, 1.0, uNew.x); n = normalize(vec3(n.x * g, max(n.y, 0.3 * (1.0 - uNew.x)), n.z * g)); vBake.xy = mix(vec2(1.0), vBake.xy, uNew.x); } h *= uWide;
highp float yr = base + cwDome(R + 0.42 * T, ro, c, R) * h, end = cwOut(d); CwR w = cwWall(d, end, ro, R, mix(yr, uMid.z, uBowl.w));
if (vKind.x > 1.5 && (vKind.x < 2.5 || uBowl.w > 0.5)) {
highp float a = r - R, b = base + y * h - yr; if (uBowl.w > 0.5) { if (vKind.x > 2.5) { a = 2.4 * T; b = -max(1.85 * T * h, 0.24 * uWin.y); } a = min(a, 0.5 * T) + 0.3 * max(a - 0.5 * T, 0.0); }
p = w.rim - w.t * (a * uWide) + w.n * b; { float k1 = dot(n.xz, l); n = normalize(vec3(l - d, 0.0).xzy * k1 - w.t * k1 + w.n * n.y); }
} else {
p = vec3((vec2(NUCX, NUCZ) + d * r) * uWide, base + y * h).xzy;
if (vKind.x < 0.5) { float f = 1.0 - clamp((r - R) / (ro - R), 0.0, 1.0), g1 = f * f; p += g1 * (w.rim - vec3((vec2(NUCX, NUCZ) + d * R) * uWide, yr).xzy); n = normalize(mix(n, w.n, g1)); if (uBowl.w > 0.5) { float b1 = smoothstep(0.06, 0.5, w.lift); highp float r1 = mix(ro, R - 0.02, min(f / 0.45, 1.0)); highp vec3 p1 = vec3((vec2(NUCX, NUCZ) + d * r1) * uWide, base + cwDome(r1, ro, c, R) * h).xzy; highp vec3 up; w = cwWall(d, end, R - 0.02, R, uMid.z); p = mix(p, mix(p1, cwOn(w, clamp(0.35 + 0.65 * (f - 0.45) / 0.55, 0.0, 1.0), up), smoothstep(0.36, 0.56, f)), b1); } }
}
p *= uOver.w;
vUv = (d * r / (34.0 * WU) + vec2(0.4722, 0.4826)) * vec2(0.25, 0.5); vCol.rgb *= uTone; vKind.y *= uNew.x * min(uTone.x, 1.0);
}`;
yield;const SKIN_BODY=`
uniform sampler2D uLids; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) { float w = vKind.w; s.alb *= (texture(uLids, vUv).rgb * (2.0 * w) + (1.0 - w)) * (uFine.x * texture(uLids, vUv * 7.0).g + uFine.y); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; }`;
const HOOD_NUM=C=>SKIN_NUM(C,HOOD_MOVE);
const SKIN_NUM=(C,t)=>{const k=12.5,at=C.nucleus.at.map(v=>v*1e6/k),N={NUCX:at[0].toFixed(6),NUCZ:at[2].toFixed(6),WU:(1/k).toFixed(6),PLANEC:(2.27/k).toFixed(6),LIPC:'vec3('+D3.lin('#d39a8c').map(v=>v.toFixed(5))+')'};return t.replace(/\b(NUCX|NUCZ|WU|PLANEC|LIPC)\b/g,m=>(N[m][0]==='-'?'('+N[m]+')':N[m]));};
yield;const TUBES=[{net:[9,7,10],px:170},{net:[6,4,8],px:60},{net:[4,3,3],px:0},{net:[12,2],px:60},{net:[12,1],px:15},{net:[7,1],px:0}],TUBE_STEP=.1,TUBE_Z=[-4.2,-6.7];
const tubeNet=([cols,end,mid])=>{
 const Y=[],ball=mid===undefined;for(let i=0;i<end;i++)Y.push(-2+i/end);for(let i=0;i<mid;i++)Y.push(-1+2*i/mid);for(let i=0;i<=end;i++)Y.push(1+i/end);if(ball){Y.length=0;for(let i=0;i<=end;i++)Y.push(i/end);}const side=ball?cols:4*end,wide=1/Math.sqrt(Math.sin(2*Math.PI/side)*side/2/Math.PI)-(ball?0:1),n=Y.length*(cols+1),pos=new Float32Array(3*n),idx=[],g=new THREE.BufferGeometry(),full=(w,T,v)=>{const a=new T(w*n);for(let i=0;i<n;i++)a.set(v,w*i);return a;},put=(k,w,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,norm));
 Y.forEach((y,j)=>{for(let i=0;i<=cols;i++){pos.set([2*i/cols-1,y,wide],3*(j*(cols+1)+i));if(j&&i){const a=j*(cols+1)+i,b=a-1,c=a-cols-1,d=c-1;if(ball){if(end===1)idx.push(a,d,b);else if(!(i&1)){if(j===1)idx.push(a,0,a-2);else idx.push(b,c-2,b-1,b,c,c-2,a,c,b);}}else{if(j<Y.length-1)idx.push(a,b,c);if(j>1)idx.push(b,d,c);}}}});
 put('position',3,pos);put('aN',2,full(2,Int16Array,[0,32767]),true);put('aUv',2,full(2,Uint8Array,[0,0]),true);put('aCol',4,full(4,Uint8Array,[255,255,255,150]),true);put('aBake',4,full(4,Uint8Array,[255,255,0,0]),true);put('aKind',4,full(4,Uint8Array,[0,40,5+32*3,0]),true);g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),9);return g;
};
function*tubeRuns(name,C,mat,ends){
 const T=FORMS.anchor('cell.rounds'),k=1/12.5,all=[];const TONES={4:['#a7b3c9','#d7b3b0'],5:['#d9a544','#a8712c'],6:['#5a2420','#5a2420'],7:['#dcae9c','#c08a86']},col=h=>D3.lin(h).map(Math.sqrt);
 for(const b of T.big)all.push({at:[b[0]*k,b[1]*k,b[2]*k,b[3]*k],q:b.slice(4,8),form:[b[8]*k,b[9],b[10],b[11]],kind:b[12],seed:b[13],tint:b.slice(14,17).map(Math.sqrt)});yield;
 for(const[i,b]of T.small.entries()){if(i%60===59)yield;const[p,q]=TONES[b[4]].map(col),f=(b[5]*7.3)%1,one=(x,y,z,r,g)=>({at:[x*k,y*k,z*k,r*k],q:[0,0,0,1],form:[0,0,0,0],kind:b[4],seed:b[5],tint:p.map((v,i)=>Math.min(1,(v+(q[i]-v)*f)*g))}),e=one(b[0],b[1],b[2],b[3],1);all.push(e);
 if(b[4]===5){const n=4+Math.floor(3.99*f),r=b[3]*.40;e.sub=[one(b[0],b[1]+.55*r,b[2],1.1*r,1.06)];for(let i=0;i<n;i++){const w=(i*5.17+91*b[5])%1,a=6.2832*((i+.35*w)/n+b[5]);e.sub.push(one(b[0]+1.42*r*Math.cos(a),b[1]+r*(.45*w-.5),b[2]+1.42*r*Math.sin(a),r*(.86+.26*w),.90+.16*w));}}}yield;
 const runs=[],N=Math.ceil((TUBE_Z[0]-TUBE_Z[1])/TUBE_STEP),nets=TUBES.map(t=>tubeNet(t.net)),E=[0,0,0],E0=[0,0,0],ux=C.nucleus.at.map(v=>v*1e6*k),outer=(x,z)=>{const l=Math.hypot(x,z)+1e-5,a=Math.abs(x/l)/(.99-.075*z/l),b=Math.abs(z/l)/1.095;return l*Math.pow(a**4+b**4,.25);};
 const rise=(x,z)=>{const a=x-ux[0],b=(z-ux[2])*(z<ux[2]?12.5/11.6:12.5/16.5),r=Math.pow(a**4+b**4,.25),o=Math.max(r-4.2*k,0),t=Math.min(1,Math.max(0,(z/(Math.hypot(x,z)+1e-6)-.25)/.67));return(.74-.68*t*t*(3-2*t))*o*o/(o+2.6*k);},upto=Z=>{const x=Math.min(1,Math.max(0,(-4.92-Z)/.32));return x*x*(3-2*x);},low=(e,g,Z)=>(g-1)*(e.up+.16)+(1-upto(Z))*e.up;
 for(const b of T.wall)all.push({wall:1,at:[b[0],b[1],b[2]*k,b[3]*k],q:b.slice(4,8),form:[b[8]*k,b[9],b[10],b[11]],kind:b[12],seed:b[13],tint:b.slice(14,17).map(Math.sqrt)});
 const E1=[0,0,0],behind=(E,e,x,y,z)=>{const a=(Math.floor(e.seed)-1)*Math.PI/8;return(Math.cos(a)*(E[0]-x)+Math.sin(a)*(E[2]-z))*(e.seed<17?-.45:-.95)>E[1]-y;};
 const B=SCALE.xr,D=Math.hypot(B.at[0],DNA_SEAT[2]-B.at[2]),fx=B.at[0]/D,fz=(B.at[2]-DNA_SEAT[2])/D,wide=B.win+.08,back=D*.194/(wide-.194),eye=DNA_SEAT[1]-B.at[1];
 const before=(p,u)=>{const x=p[0]/u,y=p[1]/u-DNA_SEAT[1],z=p[2]/u-DNA_SEAT[2],r=p[3]/u,d=x*fx+z*fz,t=(d+back)/(D+back);return d<D&&t>0&&Math.abs(z*fx-x*fz)<wide*t+r&&y>(B.ry-.02-eye)*t-r&&y<(B.top+.06-eye)*t+r;};
 for(const xr of[true,false,'wall']){
 const L=TUBES.map(()=>[]),from=TUBES.map(()=>[]);for(const[j,e]of all.entries())if(!(e.wall>0)){if(j%500===499)yield;e.o=Math.max(1,2.6*outer(e.at[0]-ux[0],e.at[2]-ux[2]));e.born=e.split=null;e.up=xr?0:rise(e.at[0],e.at[2]);if(e.kind===7){e.wall=-99;if(xr)for(let Z=-6.22;Z>-6.6&&e.wall<-9;Z-=.03)if(before(e.at,Math.pow(10,Z)*5e5*k))e.wall=Z+.03;}}
 if(xr==='wall')all.filter(e=>e.wall>0).forEach(e=>L[2].push([0,e,99]));
 else for(let i=0;i<N;i++){
 yield;let turn=0;const Z=TUBE_Z[0]-(i+.5)*TUBE_STEP,u=Math.pow(10,Z)/2*1e6*k,W=CELL_WIN.wide(Z,xr),sp=1.0466*Math.log(W),list=TUBES.map(()=>[]);nucEye(xr,Z,u,E);const Z0=Z+TUBE_STEP/2,u0=Math.pow(10,Z0)/2*1e6*k,sp0=1.0466*Math.log(CELL_WIN.wide(Z0,xr));nucEye(xr,Z0,u0,E0);nucEye(xr,Z-TUBE_STEP/2,u0*Math.pow(10,-TUBE_STEP),E1);
 for(const e of all){
 if(++turn%500===0)yield;if(e.wall>0)break;const g=Math.pow(e.o,sp),x=e.at[0]*g,z=e.at[2]*g,y=e.at[1]*g-(xr?0:low(e,g,Z)),r=e.at[3]*g,H=r+e.form[0]*g,d=Math.hypot(E[0]-x,E[1]-y,E[2]-z),px=2590*r/Math.max(d,.3*u);if(px<(e.kind>3?(xr?e.kind===7?24:8:8):3)||(e.kind===7&&(Z>(xr?-5.9:-5.7)||Z<-6.6||e.wall>Z0||(e.seed>=1&&behind(E,e,x,y,z)&&behind(E0,e,x,y,z)&&behind(E1,e,x,y,z)))))continue;
 const from0=i?Z+TUBE_STEP/2:99;if(e.born===null)e.born=from0;if(e.sub&&e.split===null&&px>(xr?52:19))e.split=from0;if(Z<-5.2&&Math.hypot(x,z)-.5*H>.94*ends(Z0,xr)*u0)continue;if(!xr&&offPage(E,x,y,z,H+.2*u)){const g0=Math.pow(e.o,sp0);if(offPage(E0,e.at[0]*g0,e.at[1]*g0-low(e,g0,Z0),e.at[2]*g0,H+.1*u0))continue;}
 const net=(at,w)=>{if(Z<-5.9)return at?(Z<(xr?-6.32:-6)?3:4):0;let l=at;while(w<TUBES[l].px)l++;return Math.min(at+2,l+(xr&&z>E[2]?1:0));};
 if(e.sub&&e.split!==null){const l=net(3,.42*px),now=i&&e.split===from0;if(now)list[l].push([d,e,200+e.split]);for(let j=now?1:0;j<e.sub.length;j++)list[l].push([d,e.sub[j],e.split]);}else list[net(e.kind>3?3:0,xr?px/(e.kind===7?1.75:1.65):px)].push([d,e,e.born]);
 }
 yield;
 for(const l of[2,1,5,4])if(list[l].length&&list[l].length<6){list[l-1].push(...list[l]);list[l]=[];}
 for(const[l,q]of list.entries()){from[l].push(L[l].length);q.sort((a,b)=>a[0]-b[0]);L[l].push(...q);if(q.length>400)yield;}
 }
 for(let l=0;l<TUBES.length;l++){
 yield;const n=L[l].length;if(!n)continue;const A={},put=function*(key,w,T1,norm,fn){const a=new T1(w*n);for(let i=0;i<n;i++){if(i%1500===1499)yield;a.set(fn(L[l][i][1],L[l][i]),w*i);}yield;A[key]=[new THREE.InstancedInterleavedBuffer(a,w,1),w,norm];};
 yield*put('iPos',4,Float32Array,false,e=>e.at);yield*put('iQuat',4,Int16Array,true,e=>e.q.map(v=>Math.round(v*32767)));yield*put('iForm',4,Float32Array,false,e=>e.form);yield*put('iLook',4,Float32Array,false,(e,q)=>[e.kind,e.seed,q[2],e.wall||0]);yield*put('iTint',4,Uint8Array,true,e=>[...e.tint.map(v=>Math.round(255*v)),255]);
 const win=new THREE.InstancedBufferAttribute(new Float32Array([99,-99]),2,false,1e6),G=[];for(let i=0;i<(xr==='wall'?1:N);i++){if(i%5===4)yield;const m=xr==='wall'?n:(i+1<N?from[l][i+1]:n)-from[l][i],g=new THREE.InstancedBufferGeometry();g.name=`${name} ${l} ${i}`;g.index=nets[l].index;for(const key in nets[l].attributes)g.setAttribute(key,nets[l].attributes[key]);for(const key in A)g.setAttribute(key,new THREE.InterleavedBufferAttribute(A[key][0],A[key][1],(from[l][i]||0)*A[key][1],A[key][2]));g.setAttribute('iWin',win);g.userData=nets[l].userData;g.boundingSphere=nets[l].boundingSphere;g.instanceCount=m;G.push(g);}
 yield;const mesh=new THREE.Mesh(G[0],mat(G[0],xr));mesh.name=(xr==='wall'?'cell.wall ':name+' ')+l;mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=.5+.01*l;runs.push({xr,mesh,G,tris:nets[l].userData.tris});
 }
 }
 return runs;
}
SETS.cell=function(K){
 const set=K.newSet('cell'),C=PL.cell,L=ZL(DIVE_LKEY.cell),U=Math.pow(10,L)/2,UM=1e-6/U,u=D3.u,lin=D3.lin,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 const PLANE=2.27,NEAR=-6.1,TO=-6.8,reach=Z=>(Z>=-5.19?1e4:6.4*Math.pow(10,.22*Math.pow(Math.max(0,1-(-5.19-Z)/.16),2)-1.02*Math.pow((-5.19-Z)/1.56,4.6))),ends=(Z,xr)=>Math.max(reach(Z),xr&&Z<-5.19?12*(1-sm(-5.46,-5.98,Z)):0),V4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const BOWL={},uBowl=V4(0,0,0,0),uOver=V4(0,0,1,1),uWinR=V4(0,0,0,0),uMid={value:new THREE.Vector3()},uHood={value:new THREE.Vector2(1,1)},uShare={value:0},uClose={value:new THREE.Vector2(1e3,2e3)},parts=[],uGone={value:1e4},uRide={value:0},uFold={value:new THREE.Vector3(1e-4,0,1)},uUp={value:0},uWin=V4(0,0,0,0),uUpto={value:0},uSpread={value:0},uWide={value:1},uNew={value:new THREE.Vector2(1,0)},uTone={value:new THREE.Vector3(1,1,1)},uLids={value:null},uFine=V4(0,1,0,1),uDome=V4(...C.nucleus.at.map(v=>v/U),0),uRibo={value:new THREE.Vector2()},uCalm=V4(...lin('#5c6680'),0);
 const keep=m=>{set.mats.push(m);return m;};
 const add=p=>{set.group.add(p.g);p.g.traverse(o=>{if(o.isMesh){o.renderOrder=p.order||0;set.prime.push(o.geometry);}});parts.push(p);return p;};
 function*build(){
 const place={uRide,uUpto,uSpread,uWin:uWinR,uBowl,uOver,uMid,uWide,uFold,uRibo,uHood},MOVE=INCELL_MOVE(C),BODY=INCELL_BODY(),look=(g,k,a,gone=uGone)=>keep(D3.mat('dry',{geo:g,crowd:true,still:true,morph:false,grain:true,move:MOVE,body:BODY,leave:true,uniforms:{...place,uGone:gone,uDome,uCalm,uSweep:{value:new THREE.Vector3()},uGrainK:{value:k},uGrainA:{value:a}}})),skin=n=>l=>look(cellOnly(FORMS.geo(n,l)),18,.4),room=FORMS.figure('cell.room',yield*diveMats('cell.room',skin('cell.room'))),near=FORMS.figure('cell.near',yield*diveMats('cell.near',skin('cell.near'))),rim=FORMS.figure('cell.rim',yield*diveMats('cell.rim',skin('cell.rim')));
 const fine=FORMS.stats('cell.room').px[0],WIDE=.12,far1=G=>{const a=G.userData.leave||[],o=new Float32Array(a.length);for(let i=0;i<o.length;i++)o[i]=Math.min(1.7,reach(Math.min(-5.1901,a[i]))*Math.pow(10,a[i]-L));return o;};
 const[m0,m1]=room.children,mr=rim.children[0],r0=far1(m0.geometry),r1=far1(m1.geometry),rr=far1(mr.geometry),many=(a,r)=>{let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<r)lo=m+1;else hi=m;}return 96*lo;};
 add({name:'cell.room',g:room,get size(){return DIVE.xr?25:42;},share:Z=>Math.min(.95,.30*Math.pow(10,2*(-4.45-Z))),over:1.35,order:1,at:(Z,w)=>{
 const MOST=DIVE.xr? .43:.55,SW=DIVE.xr? .15:.46,on=uWin.value.x>0&&Z>NEAR,R=on?Math.min(MOST,1.9*Math.log10(w/fine)/SW):0,n0=Math.min(m0.geometry.index.count,many(m0.geometry.userData.leave,Z+.04)),n1=Math.min(m1.geometry.index.count,DIVE.xr&&Z<-5.19?many(r1,uGone.value*Math.pow(10,Z+.04-L)):many(m1.geometry.userData.leave,Z+.04)),a=R>0?Math.min(n0,many(r0,R)):0,b=R>0?Math.min(n1,many(r1,R-WIDE)):0;
 m0.visible=on&&a>0;m1.visible=on&&n1>b&&(DIVE.xr?uGone.value/Math.pow(10,L-Z)>MOST-WIDE:Z>-5.15);m0.geometry.setDrawRange(0,a);m1.geometry.setDrawRange(b,Math.max(0,n1-b));for(const m of[m0,m1])m.material.uniforms.uSweep.value.set(R/WIDE,1/WIDE,R>0?(m===m0?1:-1):0);
 room.draws=(m0.visible?1:0)+(m1.visible?1:0);room.tris=((m0.visible?a:0)+(m1.visible?n1-b:0))/3;
 }});m0.renderOrder=1.01;yield;
 add({name:'cell.rim',g:rim,size:25,at:(Z,w)=>{rim.at(-4.2,uWin.value.x>0&&Z>NEAR&&(DIVE.xr?Z<-4.33:Z>-4.93)?w:0);if(mr.visible&&Z<-5.19){const n=Math.min(mr.geometry.index.count,many(rr,uGone.value*Math.pow(10,Z+.04-L)));mr.geometry.setDrawRange(0,n);mr.visible=n>0;rim.draws=n?1:0;rim.tris=n/3;}},share:Z=>Math.min(.5,.15*Math.pow(10,2*(-4.45-Z))),over:1.2,order:1});yield;
 add({name:'cell.near',g:near,size:4.5,at:(Z,w)=>near.at(Z+.06,Z>NEAR||Z<=TO?0:w),share:Z=>.5*sm(-6.8,-6.1,Z),over:1.35,order:1});yield;
 let tube=null,hung=null;const tubeMat=(g,gone)=>look(g,12,.12,gone),rounds=new THREE.Group(),runs=yield*tubeRuns('cell.rounds',C,(g,xr)=>(xr==='wall'?hung||(hung=tubeMat(g,{value:1e4})):tube||(tube=tubeMat(g))),ends),onWall=runs.filter(r=>r.xr==='wall');rounds.name='cell.rounds';rounds.draws=rounds.tris=0;for(const r of runs){if(r.xr!=='wall')rounds.add(r.mesh);set.prime.push(...r.G);}
 add({name:'cell.rounds',g:rounds,size:1,own:true,share:Z=>.45,over:1.1,order:1,at:Z=>{const i=Math.floor((TUBE_Z[0]-Z)/TUBE_STEP);rounds.draws=rounds.tris=0;for(const r of runs){const g=r.G[Math.min(r.G.length-1,Math.max(0,i))],n=r.xr===!!DIVE.xr&&uWin.value.x>.08&&r.G[i]?g.instanceCount:0;r.mesh.geometry=g;r.mesh.visible=n>0;if(n){rounds.draws++;rounds.tris+=n*r.tris;}}}});for(const r of runs)if(r.xr!=='wall')r.mesh.renderOrder=.5;yield;
 uLids.value=FORMS.tex('cells.lids');
 const coat=FORMS.figure('cell.skin',yield*diveMats('cell.skin',l=>keep(D3.mat('wet',{geo:FORMS.geo('cell.skin',l),morph:false,move:SKIN_NUM(C,SKIN_MOVE),body:SKIN_BODY,uniforms:{uUp,uWin,uBowl,uOver,uMid,uWide,uClose,uNew,uTone,uLids,uFine,uFillA:LOB_EDGE.uFillA,uSky:LOB_EDGE.uSky,uRim:LOB_EDGE.uRim}}))));
 add({name:'cell.skin',skin:true,g:coat,size:25,at:(Z,w)=>coat.at(Z,Z>-2.95||Z<CELL_WIN.to()?0:w),share:Z=>Math.min(.3,.1*Math.pow(10,2*(-4.45-Z))),order:2});yield;
 const hangs=new THREE.Group();hangs.name='cell.wall';hangs.draws=hangs.tris=0;for(const r of onWall)hangs.add(r.mesh);
 const far=FORMS.figure('cell.far',yield*diveMats('cell.far',l=>keep(D3.mat('dry',{geo:FORMS.geo('cell.far',l),move:HOOD_NUM(C),body:HOOD_BODY(),uniforms:{uWin,uBowl,uOver,uMid,uWide,uHood,uShare,uClose,uRelief:{value:AROUND.relief('around.cell')}}}))));
 add({name:'cell.far',skin:true,g:far,size:0,wide:1e3,share:Z=>.45*CELL_WIN.ease(-4.5,-5.0,Z),over:1.2,order:3,at:Z=>far.at(Z,DIVE.xr&&Z<-4.325&&Z>CELL_WIN.to()?1e3:0)});
 add({name:'cell.wall',skin:true,own:true,g:hangs,size:0,share:Z=>.15*CELL_WIN.ease(-4.5,-5.0,Z),over:1.1,order:2.9,at:Z=>{const on=DIVE.xr&&Z<-4.5&&Z>CELL_WIN.to();D3.melt(hung,Infinity,-Infinity,1);hangs.draws=hangs.tris=0;for(const r of onWall){r.mesh.visible=on;if(on){hangs.draws++;hangs.tris+=r.G[0].instanceCount*r.tris;}}}});
 }
 let gone=false;const HERE=[0,0,0],HX=C.box.map(v=>v/U);
 return Object.assign(set,{
 L,Lkey:DIVE_LKEY.cell,child:diveChild('cell'),files:['cell','around'],far:null,labels:[],prime:[],
 build,
 update(S,t){
 const Z=S.dz,s=Math.pow(10,L-Z)*UM;
 uGone.value=ends(Z,DIVE.xr);uRide.value=Math.max(0,u.uLid.value/s-PLANE)*UM;uUp.value=(Math.max(0,u.uPlane.value/s-PLANE)-CELL_WIN.down(Z))*UM;
 const h=CELL_WIN.open(Z),xr=DIVE.xr,W=uWide.value=CELL_WIN.wide(Z),sink=xr?0:6*UM*sm(-4.99,-5.24,Z);uWin.value.set(h,Math.min(1,3.2*h),sink,sm(-3.6,-4.2,Z));uWinR.value.copy(uWin.value);if(xr)uWinR.value.x+=sm(-5.1,-5.6,Z);if(DIVE.ar)uWin.value.z=1.4*sm(-5.64,-5.92,Z);
 uSpread.value=1.0466*Math.log(W);uUpto.value=xr?sm(-4.4,-4.9,Z):sm(-4.92,-5.24,Z);
 {const a=.45*CELL_WIN.ease(-3.75,-4.22,Z),b=.85-1.07*h,k=Math.max(0,.5*(a+b-Math.hypot(a-b,.1)));uMid.value.set(xr?0:-k,xr?k:0,PLANE*UM+uUp.value+.07*W);}if(xr){const b=CELL_WIN.bowl(Z,BOWL);uBowl.value.set(b.far,b.near,b.over,1);uOver.value.set(b.last,b.mid,b.r,b.size);{const k=DIVE.ar?sm(-5.5,-5.74,Z):0;uHood.value.set(1.6*(1-k),.30-.20*Math.max(k,sm(-4.8,-5.02,Z)));}uShare.value=DIVE.ar?0:.35*sm(-5.45,-5.78,Z);uClose.value.copy(u.uClose.value).multiplyScalar(DIVE.ar?1:Math.max(1,Math.pow(10,-5.2-Z)));
 }else{uBowl.value.set(0,0,0,0);uOver.value.set(0,0,1,1);}
 {LOB_EDGE.at(Z);const h=1-sm(-3.15,-3.6,Z);uNew.value.set(lobRisen(Z,sm),2.5*UM*(1-sm(-20,25,1150*(-2.95-Z))));uTone.value.set(1,1+.03*h,1+.05*h).multiplyScalar((1+.12*sm(-3.4,-4.0,Z))*(1-(xr? .42*sm(-4.82,-4.97,Z):.62*sm(-4.955,-5.05,Z))));}
 uDome.value.w=Z<-4.7?1:.045*sm(-4.395,-4.44,Z);uCalm.value.w=(DIVE.xr? .85:.7)*(1-(DIVE.xr?sm(-4.6,-5.02,Z):sm(-4.5,-4.95,Z)));uRibo.value.set(.85*sm(-4.7,-5.0,Z),DIVE.xr?1:0);uRibo.value.x*=1-sm(-6.15,-6.28,Z);
 uFold.value.set(s/UM/uGone.value,(DIVE.ar? .42:.2)*uGone.value*UM/s*sm(-5.19,-5.5,Z),Math.min(1,Math.pow(10,Z+4.7)));if(Z>-5.19)uFold.value.x=uFold.value.y=0;else uFold.value.x*=1-.35*(1-sm(-5.19,-5.45,Z));
 CELL_WIN.fine(Z,uFine.value);
 for(const p of parts)p.at(Z,D3.px(HERE,p.size*s));
 gone=xr&&!DIVE.ar&&Z<-5.6&&Z>CELL_WIN.to();if(gone)for(const p of parts)if(p.skin)for(const m of p.g.children)if(m.visible)D3.melt(m.material,Infinity,.5+.5*sm(-5.6,-5.84,Z),1,0);
 },
 load(Z){return parts.filter(p=>p.g.draws).map(p=>{let m=null;p.g.traverse(o=>{if(!m&&o.isMesh&&o.visible)m=o.material;});return{family:p.name==='cell.skin'?'wet':'dry',name:p.name,share:p.share(Z),over:p.over||1,ops:D3.ops(m).f};});},
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:gone?1:0,models:[]},s=Math.pow(10,L-Z)*UM;
 for(const p of parts){c.draws+=p.g.draws;c.tris+=p.g.tris;if(p.own)continue;const w=p.wide||D3.px(HERE,p.size*s),st=FORMS.stats(p.name),l=st.px||[8];c.models.push({name:p.name,px:w,level:p.g.draws?Math.max(0,l.findIndex(q=>w>=q)):-1,levels:l.map((q,i)=>({px:q,tris:st.tris?st.tris[i]:0})),here:p.g.draws>0});}
 return c;
 },
 sdf:p=>Math.max(Math.abs(p[0])-HX[0],Math.abs(p[1])-HX[1],Math.abs(p[2])-HX[2]),contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.cell,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s*1.13,view);},
 });
};
yield;const NUC_R=4e-6,NUC_NM=1/4000,nucBand=(xr,Z)=>(!xr||Z<-6.24? .36:Z<-5.98? .2:.12);
const nucSink=Z=>{const x=Math.min(1,Math.max(0,(-5.45-Z)/.30));return x*x*(3-2*x);};
const nucRide=(x,z)=>{const t=Math.min(1,Math.max(0,(Math.hypot(x,z)-.075)/.15));return t*t*(3-2*t);};
const nucH=Z=>{const h=Math.min(.4*Math.pow(10,Z)/2,2.27e-6)/NUC_R,d=Math.max(0,.3745-h),x=Math.min(1,Math.max(0,(-5.22-Z)/.34));return h+d-d*d/(d+.195*(1-x*x*(3-2*x))+1e-9);};
yield;const NUC_U={uH:{value:1},uDeep:{value:.07},uFine:{value:1e-3},uMid:{value:new THREE.Vector3()},uEye:{value:new THREE.Vector3()},uThin:{value:1e5},uDusk:{value:0},uLip:{value:new THREE.Vector3(0,1,.07)},uLift:{value:0},uGone:{value:1e4},uSink:{value:0},uNear:{value:3.95},uRoom:{value:0},uLast:{value:1},uHaze:{value:new THREE.Vector4()},uOpen:{value:0},uFour:{value:0}};
const nucOpen=Z=>10*Math.pow(Math.max(0,(-6.88-Z)/.23),1.15);
yield;const NUC_WHOLE=`
float nucOut(vec3 P, float unit) { float g = uGone * uGone; return 1.0 - smoothstep(0.30 * g, 0.72 * g, dot(P, P) / (unit * unit)); }
`+'float nucWhole(float up) { return smoothstep(0.0185, 0.031, up); }\n';
yield;const NUC_CHROM=NUC_WHOLE+`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uDusk, uLift, uSink, uNear, uRoom, uLast, uOpen, uFour; uniform vec3 uMid, uEye, uLip; uniform highp sampler2D uForm;
float nucNear(vec3 c, float s, float j) { return smoothstep(9.6 + j, 12.6 + j, uNear * s / distance(c, uEye)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float w = vKind.x, k = min(uH, uLip.z), tuck = 0.0, mine = 0.0, hot = 0.0, R0 = ${((4000-27)/4000).toFixed(6)}, low = 0.30, blue = 0.25; vBake.zw = vec2(1.0, 0.0); vKind.y = 0.5;
if (w > 10.5) {
float all = at.w; at.w *= nucWhole(uH - at.y); vec3 up = d3Turn(q, vec3(0.0, 1.0, 0.0)); at.xyz += up * (all - at.w) * 0.0062; vUv = vec2(${(1-84/512).toFixed(6)}) + p.xz * ${(4000*168/148/512).toFixed(5)};
if (dot(up, at.xyz + uMid) < 0.0) { low = 0.45; blue = 0.62; } else { low = 1.0; blue = 1.0; float o = nucOut(at.xyz, uFine * 308.33); vCol.rgb *= o; vCol.a = mix(1.0, vCol.a, o); }
} else if (w > 8.5) {
mine = step(abs(abs(iTint.w - 0.855) - 0.095), 0.012); float row = floor(iQuat.y * 32.0 + 0.5), v = floor(iQuat.z * 32767.0 + 0.5), a = iQuat.x * 3.1415927; vec2 cell = vec2(1.0 / NUC_COLS, 1.0 / NUC_ROWS), S = (vec2(floor(v / 128.0), mod(v, 128.0)) - 63.0) / 42.0;
float ride = smoothstep(0.075, 0.225, length(at.xz)), g = mix(1.0, ride, uSink), mo = iPos.w > 0.0 ? 1.0 : smoothstep(0.0, 0.14, iWin.x - uZ), in_ = mo;
at.w = abs(at.w); at.y += g * min(uH, 0.335) - 0.05 * (1.0 - mo) * (1.0 - mo) - 0.045 * uDusk * (1.0 - ride); vec3 X = at.xyz + uMid, Y = normalize(vec3(0.0, 0.15, 0.0) + 0.85 * normalize(uEye - at.xyz));
float wall = smoothstep(0.0, 0.014, R0 * (1.0 + 0.1 * iQuat.w) - 0.02 * smoothstep(0.2, 0.36, uH) * g - length(X) - 0.008); in_ *= wall; at.w *= min(1.0, 4.0 * in_) * mix(0.55, 1.0, in_); at.y -= 0.024 * (1.0 - in_) * (1.0 - in_); vCol.rgb *= mix(0.60, 1.0, mo) * mix(0.20, 1.0, wall * wall);
vec4 u = normalize(vec4(Y.z, 0.0, -Y.x, 1.0 + Y.y)), b = vec4(0.0, sin(a), 0.0, cos(a)); q = vec4(u.w * b.xyz + b.w * u.xyz + cross(u.xyz, b.xyz), u.w * b.w - dot(u.xyz, b.xyz));
float near = row > 11.5 || iTint.w < 0.9 ? 0.0 : nucNear(at.xyz, at.w, w > 9.5 ? aCut.y : 2.0); n = d3Turn(vec4(-q.xyz, q.w), normalize(0.55 * Y + normalize(vec3(S.x, 1.0, S.y))));
if (w > 9.5) {
vec4 T = textureLod(uForm, (vec2(aCut.x, row) + 0.5) * cell, 0.0), B = textureLod(uForm, (vec2(aCut.x + 1.0, row) + 0.5) * cell, 0.0); float c = cos(B.x * 1.5707963), s = sin(B.x * 1.5707963), pic = floor(B.y); vec2 f = 2.0 * aUv - 1.0;
vec4 o = vec4(0.0, s, 0.0, c); n = d3Turn(vec4(-o.xyz, o.w), n + vec3(B.z, 0.0, B.w) * 0.8); at.xyz += d3Turn(q, T.xyz * ${(1/4000).toFixed(6)}) * at.w; q = vec4(q.w * o.xyz + o.w * q.xyz + cross(q.xyz, o.xyz), q.w * o.w - dot(q.xyz, o.xyz));
p = vec3(f.x, 0.0, f.y) * T.w * ${(8.4/5.6/4000).toFixed(8)}; vUv = (vec2(mod(pic, 6.0), floor(pic / 6.0)) * 56.0 + 28.0 + f * 27.0) / 512.0 + vec2(0.0, ${((512-112)/512).toFixed(6)}); vKind.z = 225.0; vKind.y = mix(1.02, 0.5, near);
float ao = (B.y - pic) * 1.0204; vBake.xy = vec2(0.10 + 0.88 * ao, 0.04 + 0.94 * ao); if (T.w < 0.1 || near < 0.02) at.w = 0.0;
} else {
vec4 T = textureLod(uForm, (vec2(aCut.x, row) + 0.5) * cell, 0.0), A = textureLod(uForm, (vec2(NUC_AT, row) + 0.5) * cell, 0.0);       p = T.xyz * ${(1/4000).toFixed(6)}; vUv = A.xy + T.xz * A.z; vKind.z = 224.0 + A.w; hot = iTint.w < 0.9 ? 1.0 : smoothstep(6.0, -26.0, T.y); vBake.xy *= mix(0.62, 1.0, smoothstep(-26.0, 16.0, T.y)) * mix(1.0, 0.80, near);
}
vCol.rgb *= mix(vec3(1.0), mix(mix(vec3(0.40, 0.38, 0.52), vec3(0.46, 0.36, 0.38), mine * uFour), vec3(0.62, 0.58, 0.74), uRoom), uDusk * (1.0 - 0.6 * ride));
} else {
mine = smoothstep(0.83, 0.89, vCol.a); hot = 1.0; float W = max(uBox1.x, max(uBox1.y, uBox1.z)), r = 10.0 * W * aCut.x, u = smoothstep(0.186, 0.008, r) * uSink, R = R0 * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH); p.y += (1.0 - r) * uLift * uSink - 0.0395 * u - 0.045 * uDusk * (1.0 - r); r = mix(1.0, r, uSink); p.y += r * min(uH, 0.335);

tuck = smoothstep(13.5, 24.0, 45.6 / distance(p, uEye)); p.y -= (0.024 + 0.066 * uSink * smoothstep(0.36, 0.22, length(p.xz))) * tuck + uRoom * 370.0 * uFine * smoothstep(5.2, 7.4, length(p.xz) / (uFine * 308.33));
p.xz *= max(1.0, uOpen * uFine * 308.33 / max(length(p.xz), 1e-6));
vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, o = smoothstep(1.3, 0.1, d / k), m = o * r; tuck = max(tuck, uSink * o); p.y -= 0.8 * k * m; y -= 0.8 * k * m;
vBake.xy *= mix(1.0, 0.22, smoothstep(2.2, 0.4, d / k) * r); d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d))); vBake.w = 1.0 - smoothstep(0.35, 0.8, abs(n.y)); vKind.z = 32.0 * floor(7.0 * (1.0 - vBake.w) + 0.5) + mod(vKind.z, 32.0);
}

float y = at.y + d3Turn(q, p).y * at.w, e = max(exp2(-max(uH - y, 0.0) / uDeep), max(0.40 * uRoom, 0.62 * mine * uFour)); vBake.xy *= mix(low, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, blue + (1.0 - blue) * e);

mine *= uFour; if (w < 10.5) { vCol.rgb *= mix(vec3(1.0 - 0.25 * uFour), mix(vec3(1.40, 1.12, 0.96), vec3(2.6, 1.32, 0.66), hot), mine); vBake.xy *= 1.0 + 0.8 * mine * hot; vBake.w = max(vBake.w, (0.15 + 0.5 * hot) * mine); }
if (w < 10.5) vCol.rgb *= uLast * mix(vec3(1.0), vec3(0.09, 0.075, 0.16), tuck * (1.0 - 0.8 * mine));
}`;
yield;const NUC_MOVE=NUC_WHOLE+`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uRoom; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x, px = 760.0 / distance(at.xyz, uSeat * uFine * ${(370/1.2).toFixed(2)}); vBake.zw = vec2(1.0, 0.0);
float all = at.w; if (w > 2.5) at.w *= nucWhole(uH - at.y);
if (w > 2.5 && w < 3.5) { vec3 c = d3Place(aFrom); float g = max(1.0, 1.0 / max(1e-3, aCut.x * W * at.w * px)); p = c + (p - c) * min(g, 2.5); vCol.rgb *= mix(0.45, 1.0, 1.0 / g); }
if (w > 3.5) at.xyz += d3Turn(q, vec3(0.0, 1.0, 0.0)) * (all - at.w) * 0.0062;
vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
if (w > 2.5) in_ = p.y < 0.0; if (in_) vCol.rgb *= vec3(1.75, 1.95, 1.4) * (1.0 + 1.5 * uRoom); else if (w > 2.5) at.w *= smoothstep(0.03, 0.30, nucOut(at.xyz, uFine * 308.33));
if (w > 0.5 && w < 2.5) vBake.xy = mix(vec2(1.0), vBake.xy, nucWhole(uH - d3Place(aFrom).y));

float e = max(exp2(-max(uH - P.y, 0.0) / uDeep), 0.45 * uRoom), f = in_ ? 0.45 : 1.0;
vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, in_ ? 0.62 : 1.0)); if (!in_) { float o = nucOut(P, uFine * 308.33); vCol.rgb *= o; vKind.y *= o; vCol.a = mix(1.0, vCol.a, o); }
}`;
yield;const _nucQ=new THREE.Quaternion();
yield;const NUC_SOFT='void d3Body(inout Surf s, vec3 L) { float k = max(d3G.z, vBake.w); s.ao *= k; s.sun *= k; d3Cov *= d3Edge(d3G.w - vKind.y); if (d3Cov < 0.02) discard; }';
yield;const NUC_BODY='void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; float k = min(1.0, 3.0 * d3G.w); s.wet *= k; s.sun *= k; }';
yield;const NUC_CUTMOVE=NUC_WHOLE+`attribute vec3 aFrom; varying vec4 vQ; uniform float uH, uDeep, uInv, uFine, uThin, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vBake.xy = mix(vec2(1.0), vBake.xy, nucWhole(uH - d3Place(aFrom).y));
vec3 P = p + uMid;
float f = 385.0 / (uFine * length(p / uInv - uSeat)) * length(P) / max(0.04, length(P.xz)) / (2.0 * uLip.y), t = uThin * mix(1.0, 0.5, smoothstep(0.55, 0.8, uLip.y)), l = smoothstep(t, 2.1 * t, f), g = max(f, 1.6e5); vQ = vec4(P.x, P.z, l * g, mix(0.30, 0.5 - 1.71e-5 * g, l)); vBake.w = 4e-6 * p.y / uInv + 3e-5; vBake.z = 0.20 * smoothstep(4.5e5, 1.1e6, f); vCol.rgb *= 1.5; if (vKind.x < 1.5) { float g = nucOut(p, uInv); vCol.rgb *= g; vKind.y *= g; vCol.a = mix(1.0, vCol.a, g); }
if (vKind.x > 1.5) { float e = max(exp2(-max(uH - p.y, 0.0) / uDeep), 0.45 * uRoom); vCol.rgb *= 1.0 + 1.5 * uRoom; vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62));

float h = uH + uMid.y, s = dot(P.xz, P.xz) + h * h; vCol.a = textureLod(uWav, P.xz * inversesqrt(s) * ${(1/1.8).toFixed(5)} + 0.5, 0.0).x; }
}`;
yield;const NUC_IN=`varying vec4 vQ; uniform float uInv, uH, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav; float nucD;
float nucN(vec2 p) { float h = uH + uMid.y, s = dot(p, p) + h * h; return uLip.x + uLip.y * (s + s * texture2D(uWav, p * inversesqrt(s) * ${(1/1.8).toFixed(5)} + 0.5).x - 1.0); }
float d3In(vec3 d, vec3 N) { vec2 p = vQ.xy + d.xz * uInv; float n = nucN(p); nucD = n * n; return clamp(1.0 + (4.2e-5 - nucD) / max(4.0 * uLip.y * abs(n) * dot(abs(p), d3Pw * uInv), 1e-12), 0.0, 1.0); }`;
yield;const NUC_CUTBODY=`void d3Body(inout Surf s, vec3 L) {
d3Cov *= d3Hz.y; d3Hz.y = 1.0;
if (d3Cut > 0.5) { float k = clamp(nucD * vQ.z + vQ.w, 4e3 * nucD, 0.66); k -= vBake.z * max(0.0, 1.0 - 2.2e11 * (nucD - 2.6e-5) * (nucD - 2.6e-5)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= 20.0 * uNearD * vBake.w; }
else { if (uRoom > 0.5 && !gl_FrontFacing) discard;
s.alb *= d3G.w; if (vKind.x > 1.5) { s.rough = 0.70; float h = uH + uMid.y, k = dot(vQ.xy, vQ.xy) + h * h; if (uLip.x + uLip.y * (k + k * vCol.a - 1.0) < -0.0066) discard; } }
}`;
function*nucGrain(){
 const G=D3.u.uGrain.value;if(!G.isDataArrayTexture)return G;
 const M=G.image.width,N=512,one=4*N*N,d=new Uint8Array(4*one),g=G.image.data;
 const bytes=(im,h=N)=>{if(im.data&&im.width===N&&im.height===h)return im.data;const c=document.createElement('canvas');c.width=N;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});if(im.data){const e=document.createElement('canvas');e.width=im.width;e.height=im.height;e.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);im=e;}x.drawImage(im,0,0,N,h);return x.getImageData(0,0,N,h).data;};
 yield;
 for(let y=0;y<N;y++){
 if(y%3===2)yield;const k=6,b=(y+.5)*M/N-.5,j=Math.floor(b),v=b-j,J0=4*M*(k*M+(j+M)%M),J1=4*M*(k*M+(j+1)%M);
 for(let x=0;x<N;x++){
 const a=(x+.5)*M/N-.5,i=Math.floor(a),u=a-i,i0=4*((i+M)%M),i1=4*((i+1)%M),o=3*one+4*(y*N+x),A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v;
 for(let e=0;e<3;e++)d[o+e]=g[J0+i0+e]*A+g[J0+i1+e]*B+g[J1+i0+e]*C+g[J1+i1+e]*D;
 d[o+3]=Math.round((.8*255+.4*d[o+2])/1.5);d[o+2]=255;
 }
 }
 yield;const cover=bytes(FORMS.tex('nuc.cover.nrm').image,2*N);
 for(const[k,name]of['nuc.clumpsA','nuc.clumpsB','nuc.map'].entries()){
 yield;const p=bytes(FORMS.tex(name+'.nrm').image),o=k*one;yield;
 for(let i=0;i<one;i+=4){if(i%32768===0)yield;d[o+i]=255-p[i];d[o+i+1]=p[i+1];d[o+i+2]=p[i+2];d[o+i+3]=k<2?cover[o+i]:255;}
 }
 const t=new THREE.DataArrayTexture(d,N,N,4);for(const k of['format','type','wrapS','wrapT','minFilter','magFilter','generateMipmaps'])t[k]=G[k];t.anisotropy=4;t.name='nucleus grain';t.needsUpdate=true;return t;
}
yield;const NUC_LIP=135,nucLid=(top,h,out)=>{const a=25.9,d=Math.max(.5,(top-h)*4000+a),R=Math.sqrt(8000*d),w=Math.min(.40*R,NUC_LIP),n=Math.max(-a,a-(1-(1-w/R)**2)*d),k=2*a/(a-n);out.set(a/4000*(1-k),k/2,Math.min(.07,.012+.10*R/4000));};
const nucEye=(xr,Z,u,out)=>{const a=-diveAz(Z)*Math.PI/180,c=3.5*Math.cos(55*Math.PI/180);out[0]=xr?0:c*Math.sin(a)*u;out[1]=(xr?DNA_SEAT[1]:3.5*Math.sin(55*Math.PI/180))*u;out[2]=(xr?DNA_SEAT[2]:c*Math.cos(a))*u;return out;};
const offPage=(e,x,y,z,r)=>{const l=Math.hypot(e[0],e[1],e[2]),k=Math.hypot(e[0],e[2]),a=x-e[0],b=y-e[1],c=z-e[2],d=-(a*e[0]+b*e[1]+c*e[2])/l,s=(a*e[2]-c*e[0])/k,u=(b*k*k-e[1]*(a*e[0]+c*e[2]))/(k*l);return d<-r||Math.abs(s)-r>.72*d||Math.abs(u)-r>.34*d;};
yield;const NUC_ROOM={uEdge:{value:new THREE.Vector4()}};
const NUC_STEP=.12,NUC_FOUR=[diveZ(174.6),diveZ(176.6)];
function*nucRun(name,src,items,at,mat,order,all=null){
 const n=items.length,tris=src.userData.tris,L=[],G=[];if(!n)return null;let top=-99,end=99;for(const e of items){top=Math.max(top,e[1]);end=Math.min(end,e[2]);}
 const N=Math.ceil((top-end)/NUC_STEP)+1,from=[],past=[];for(let b=0;b<N;b++){const m=top-(b+.5)*NUC_STEP,h=m+NUC_STEP;from.push(L.length);for(const e of items)if(all?e[1]>=m-NUC_STEP/2&&e[2]<=m+NUC_STEP/2:e[1]>=m&&e[2]<=m)L.push(e);if(all){const d=new Map(L.slice(from[b]).map(e=>[e,all(e[0],m)]));L.push(...L.splice(from[b]).sort((p,q)=>d.get(p)-d.get(q)));}past.push(L.length-from[b]);for(const e of items)if(all?e[2]>m+NUC_STEP/2&&e[2]<=m+NUC_STEP*.75:e[2]>m&&e[1]>=h&&e[2]<=h)L.push(e);yield;}from.push(L.length);if(!L.length)return null;
 const A={};for(const k in at){const[w,fn,T=Float32Array,norm=false]=at[k],a=new T(w*L.length);for(let j=0;j<L.length;j++){if(j%256===255)yield;a.set(fn(L[j][0],L[j]),w*j);}A[k]=[new THREE.InstancedInterleavedBuffer(a,w,1),w,norm];}
 for(let b=0;b<N;b++){if(b%4===3)yield;const g=new THREE.InstancedBufferGeometry();g.name=`${name} ${b}`;g.index=src.index;for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);for(const k in A)g.setAttribute(k,new THREE.InterleavedBufferAttribute(A[k][0],A[k][1],from[b]*A[k][1],A[k][2]));g.userData=Object.assign({},src.userData,{leave:null});g.boundingSphere=src.boundingSphere;g.instanceCount=from[b+1]-from[b];G.push(g);}
 yield;const q=new THREE.Mesh(G[0],mat(G[0]));q.name=name;q.frustumCulled=false;q.visible=false;q.renderOrder=order||0;
 return{q,G,n,tris,now:Z=>{const b=Math.floor((top-Z)/NUC_STEP);return b<0||b>=N?[]:L.slice(from[b],b+1<N?from[b+1]:L.length);},has:(i,Z)=>{const b=Math.floor((top-Z)/NUC_STEP);return b>=0&&b<N&&L.slice(from[b],from[b]+past[b]).some(e=>e[0]===i);},mid:Z=>top-(Math.floor((top-Z)/NUC_STEP)+.5)*NUC_STEP,at(Z){
 const b=Math.floor((top-Z)/NUC_STEP),on=all?true:top-b*NUC_STEP-Z<D3.meltW(Z),c=b<0||b>=N?0:on?from[b+1]-from[b]:past[b];
 q.visible=c>0;if(c){q.geometry=G[b];G[b].instanceCount=c;D3.melting(q.material,on&&!all);}
 }};
}
yield;const NUC_NETS=[[3,14],[2,10],[1,8]],NUC_CORNERS=NUC_NETS.map(([r,s])=>1+r*s),NUC_AT=NUC_CORNERS.reduce((a,b)=>a+b,0),NUC_BEADS=170;
yield;const NUC_LOAD={
 cut:Object.assign([[0,0,0,0,0,0,0,.02,.06,.12,.14,.18,.25,.31,.36,.27,.31,.29,.2,.17,.22,.3,.16,.18,.15,.17,.15,.14,.14,.12,.11,.05,0],[0,0,0,0,0,0,0,.05,.14,.28,.31,.38,.53,.71,.85,.65,.64,.65,.48,.5,.58,.64,.54,.53,.47,.44,.35,.25,.23,.2,.19,.08,0]],{z:-4.5}),
 skin:Object.assign([[0,.01,.01,.02,.03,.05,.08,.08,.07,.04,.03,.13,.1,.06,.04,.05,.01,.01,.01,0,0,0,.01,.02,.01,.01,.01,0,0,0,0,0,0],[0,.01,.02,.02,.04,.07,.1,.12,.13,.09,.05,.2,.15,.11,.08,.08,.04,.03,.03,.03,.02,.02,.02,.02,.01,.01,.01,0,0,0,0,0,0]],{z:-4.5}),
 bed:Object.assign([[0,0,0,0,0,0,0,.02,.07,.13,.16,.2,.25,.33,.36,.37,.43,.45,.47,.51,.53,.56,.57,.57,.54,.54,.51,.35,.23,.2,.05,.01,0],[0,0,0,0,.01,.01,.02,.03,.06,.13,.18,.21,.29,.47,.7,.8,.99,1.13,1.22,1.34,1.35,1.24,1.25,1.26,1.24,1.33,1.14,.83,.42,.36,.1,.01,0]],{z:-4.5}),
};
SETS.nucleus=function(K){
 const set=K.newSet('nucleus'),Lkey=DIVE_LKEY.nucleus,L=ZL(Lkey),NCUT={value:.4},INV={value:1},OFF=-7.62,LAST=-7.10;
 let P=[],cutM=null,table=null,TOP=0;
 const one=g=>{const o=new THREE.InstancedBufferGeometry();o.index=g.index;for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);const put=(k,a,w,n)=>o.setAttribute(k,new THREE.InstancedBufferAttribute(a,w,n));put('iPos',new Float32Array([0,0,0,1]),4);put('iQuat',new Int16Array([0,0,0,32767]),4,true);put('iTint',new Uint8Array([255,255,255,255]),4,true);put('iWin',new Float32Array([99,-99]),2);o.instanceCount=1;o.userData=Object.assign({},g.userData);o.boundingSphere=g.boundingSphere;return o;};
 const heights=function*(g){
 const I=g.index.array,A=g.attributes,[b0,b1]=g.userData.box,at=(a,i,k)=>{const v=a.array[3*i+k];return b0[k]+(a.normalized?v/65535:v)*b1[k];},n=Math.ceil(I.length/96),lo=new Float32Array(n),hi=new Float32Array(n),d=new Float32Array(n),far=new Float32Array(n),own=new Float32Array(3*n);
 for(let c=0;c<n;c++){if(c%16===15)yield;let a=9,b=-9,e=9,x=0;for(let i=96*c;i<Math.min(I.length,96*c+96);i++){const v=I[i],m=at(A.position,v,1);a=Math.min(a,m);b=Math.max(b,m);const q=Math.hypot(at(A.position,v,0),at(A.position,v,1),at(A.position,v,2));e=Math.min(e,q);x=Math.max(x,q);}far[c]=x;lo[c]=a;own[3*c]=a;hi[c]=own[3*c+1]=b;d[c]=own[3*c+2]=e;}
 yield;for(let c=1;c<n;c++)lo[c]=Math.min(lo[c],lo[c-1]);for(let c=n-2;c>=0;c--)hi[c]=Math.max(hi[c],hi[c+1]);
 const gone=c=>far[c]<.054,O=Array.from({length:n-1},(_,i)=>i).sort((p,q)=>gone(q)-gone(p)||d[p]-d[q]),past=O.filter(gone).length,J=new I.constructor(96*(n-1)),near=Float32Array.from(O,(i,k)=>(k<past?0:d[i]));O.forEach((c,k)=>J.set(I.subarray(96*c,96*c+96),96*k));
 return{n,lo,hi,own,all:I.length,near,past,index:new THREE.BufferAttribute(J,1)};
 };
 const first=(a,n,h)=>{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<h)r=m;else l=m+1;}return l;};
 const within=(a,r)=>{let l=0,q=a.length;while(l<q){const m=(l+q)>>1;if(a[m]<=r)l=m+1;else q=m;}return l;};
 const outward=(g,H)=>{const o=new THREE.InstancedBufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(H.index);o.instanceCount=1;o.userData=g.userData;o.boundingSphere=g.boundingSphere;return o;};
 const mesh=(name,geo,mat,order)=>{const m=new THREE.Mesh(geo,mat);m.name=name;m.frustumCulled=false;m.visible=false;m.renderOrder=order;set.group.add(m);set.mats.push(m.material);set.prime.push(geo);return m;};
 const grown=m=>{m.defines.D3_GROWN=1;return m;};
 let grain=null;const plain=(geo,k,deep)=>grown(D3.mat('dry',{geo,gloss:true,crowd:true,morph:false,grain:true,grainUv:true,move:NUC_MOVE,body:NUC_BODY,uniforms:{...NUC_U,...NUC_ROOM,uGrain:{value:grain},uGrainK:{value:k},uGrainA:{value:deep}}}));
 const chrom=geo=>grown(D3.mat('dry',{geo,soft:true,crowd:true,morph:false,grain:true,grainUv:true,move:NUC_CHROM.replace(/NUC_COLS/g,table.value.image.width+'.0').replace(/NUC_AT/g,NUC_AT+'.0').replace('NUC_ROWS',table.value.image.height+'.0'),body:NUC_SOFT,uniforms:{...NUC_U,uForm:table,uGrain:{value:grain},uGrainK:{value:1},uGrainA:{value:1.35}}}));
 const range=(m,a,b)=>{m.visible=b>a;if(b>a)m.geometry.setDrawRange(a,b-a);};
 const HAZE=14.2,reach=Z=>HAZE*Math.pow(10,Z)/2/NUC_R;
 const inRoom=(m,order)=>{const ar=!!DIVE.ar,k=m.material,d=k.userData.d3;m.renderOrder=ar?order/10:order;if(d.room!==ar&&!d.melts){d.room=ar;k.alphaToCoverage=!ar&&d.soft;k.blending=ar?THREE.NoBlending:d.soft?THREE.CustomBlending:THREE.NormalBlending;}};
 const bed=function*(name,from,to,order){
 const src=FORMS.geo(name),g=one(src),I=src.index.array,A=src.attributes.position,[b0,b1]=src.userData.box,at=(i,k)=>b0[k]+(A.normalized?A.array[3*i+k]/65535:A.array[3*i+k])*b1[k],n=Math.ceil(I.length/96),near=new Float32Array(n);
 for(let c=0;c<n;c++){if(c%32===31)yield;let e=9;for(let i=96*c;i<Math.min(I.length,96*c+96);i++)e=Math.min(e,Math.hypot(at(I[i],0),at(I[i],1),at(I[i],2)));near[c]=e;}
 yield;const O=Array.from({length:n-(I.length%96?1:0)},(_,i)=>i).sort((p,q)=>near[p]-near[q]),J=new I.constructor(96*O.length),N=Float32Array.from(O,c=>near[c]);O.forEach((c,k)=>J.set(I.subarray(96*c,96*c+96),96*k));g.setIndex(new THREE.BufferAttribute(J,1));g.setAttribute('iWin',new THREE.InstancedBufferAttribute(new Float32Array([99,to+.06]),2));yield;
 const m=mesh(name,g,chrom(g),order);let live=0;
 return{name,m,at(Z){const c=Z>from||Z<=to?0:96*within(N,1.35*reach(Z));range(m,0,c);live=c/3;inRoom(m,order);if(Z<to+.06)D3.melting(m.material,true);},counts:()=>({draws:live?1:0,tris:live}),hide(){m.visible=false;live=0;}};
 };
 const net=l=>{
 const[rings,sides]=NUC_NETS[l],from=NUC_CORNERS.slice(0,l).reduce((a,b)=>a+b,0),n=1+rings*sides,idx=[],at=(j,i)=>(j?1+(j-1)*sides+i%sides:0);for(let i=0;i<sides;i++)idx.push(0,at(1,i+1),at(1,i));for(let j=1;j<rings;j++)for(let i=0;i<sides;i++)idx.push(at(j,i),at(j,i+1),at(j+1,i),at(j,i+1),at(j+1,i+1),at(j+1,i));
 const g=new THREE.BufferGeometry(),full=(w,T,v)=>{const a=new T(w*n);for(let i=0;i<n;i++)a.set(v(i),w*i);return a;},put=(k,w,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,norm));put('position',3,new Float32Array(3*n));put('aN',2,full(2,Int16Array,()=>[0,32767]),true);put('aUv',2,new Uint8Array(2*n),true);put('aCol',4,new Uint8Array(4*n).fill(255),true);put('aBake',4,full(4,Uint8Array,()=>[255,255,0,0]),true);put('aKind',4,full(4,Uint8Array,()=>[9,0,224,0]),true);put('aCut',2,full(2,Float32Array,i=>[from+i,0]));
 g.name='nuc.net '+l;g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),2);return g;
 };
 const cards=m=>{
 const n=4*m,g=new THREE.BufferGeometry(),idx=[],full=(w,T,v)=>{const a=new T(w*n);for(let i=0;i<n;i++)a.set(v(i),w*i);return a;},put=(k,w,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,norm));for(let j=0;j<m;j++)idx.push(4*j,4*j+2,4*j+1,4*j+1,4*j+2,4*j+3);
 put('position',3,new Float32Array(3*n));put('aN',2,full(2,Int16Array,()=>[0,32767]),true);put('aUv',2,full(2,Uint8Array,i=>[255*(i&1),255*(i>>1&1)]),true);put('aCol',4,new Uint8Array(4*n).fill(255),true);put('aBake',4,full(4,Uint8Array,()=>[255,255,0,0]),true);put('aKind',4,full(4,Uint8Array,()=>[10,0,225,0]),true);put('aCut',2,full(2,Float32Array,i=>[NUC_AT+1+2*(i>>2),4*(i>>2)/NUC_BEADS]));
 g.name='nuc.beads';g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),2);return g;
 };
 const clumps=function*(name,nm,px,nets){
 const c=FORMS.crowd(name),G=[...nets.map(net),cards(NUC_BEADS),cards(60)],R=[],E=[0,0,0],OPEN=[10.6,9.6].map(v=>v*nm/12.2),hash=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v);},W=nm/4000*370,by=c.quat instanceof Float32Array?1:32767,last=px.length-1;
 for(const xr of[true,false]){
 const I=G.map(()=>[]),wide=W*(xr? .85*Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5);
 const off=(i,Z)=>{const e=nucEye(xr,Z,Math.pow(10,Z)/2/NUC_R,E);const d=Math.hypot(e[0]-c.pos[4*i],e[1]-c.pos[4*i+1],e[2]-c.pos[4*i+2]);return xr&&d>8.5*Math.pow(10,Z)/2/NUC_R?-d:d;};
 for(let i=0;i<c.n;i++){
 if(i%4===3)yield;const at=px.map(()=>null),x=c.pos[4*i],y=c.pos[4*i+1],z=c.pos[4*i+2],s=c.pos[4*i+3],k=nucRide(x,z),low=c.tint[4*i+3]<200;let end=null,born=true,open=[null,null];
 for(let Z=-4.9;Z>OFF&&end===null;Z-=.03){
 const u=Math.pow(10,Z)/2/NUC_R,h=y+(1+(k-1)*nucSink(Z))*Math.min(nucH(Z),.335),e=nucEye(xr,Z,u,E),P=wide*s/Math.max(1e-6,Math.hypot(e[0]-x,e[1]-h,e[2]-z))*(xr&&z>3.5*u? .35:1)*(low? .6:1);
 if(Z>-5.4&&((4000-27)/4000)*(1+.1*c.quat[4*i+3]/by)+.014-.02*k*Math.min(1,Math.max(0,(nucH(Z)-.2)/.16))<Math.hypot(x+set.F[0],h+set.F[1],z+set.F[2])){if(P>=px[last])born=false;continue;}
 if(xr?Math.hypot(x,h,z)-.03>(low?5.5:9.5)*u||z-.035>(low?3.5:9.5)*u:offPage(e,x,h,z,.035)){if(at.some(v=>v!==null)||Z<-6.6)end=Z;else if(P>=px[last])born=false;continue;}
 px.forEach((q,l)=>{if(at[l]===null&&P>=q*(l?1:1-.6*Math.min(1,Math.max(0,(-6.8-Z)/.3))))at[l]=Z;});if(!low)OPEN.forEach((q,l)=>{if(open[l]===null&&P>=(xr?1.32:1)*q)open[l]=Z;});
 }
 if(end===null)end=LAST+.16*hash(i);if(xr){const d=Math.hypot(x,z);let Z=-6.88;while(Z>LAST-.02&&nucOpen(Z)*Math.pow(10,Z)/2/NUC_R<d)Z-=.004;end=Math.max(end,Z-.02*hash(i));}
 if(open[1]!==null&&open[1]>end){const b=open[0]===null?end:Math.max(end,open[0]);I[last+2].push([i,open[1]+.03,b,false]);if(b>end)I[last+1].push([i,b,end,false]);}let one=born;for(let l=last;l>=0;l--){if(at[l]===null)continue;const b=Math.max(end,...at.slice(0,l).filter(v=>v!==null));if(at[l]>b){I[l].push([i,at[l],b,one]);one=false;}}
 }
 const arrays={iPos:[4,(i,e)=>[c.pos[4*i],c.pos[4*i+1],c.pos[4*i+2],c.pos[4*i+3]*(e[3]?-1:1)]],iQuat:[4,i=>c.quat.subarray(4*i,4*i+4),c.quat.constructor,true],iTint:[4,i=>c.tint.subarray(4*i,4*i+4),c.tint.constructor,true],iWin:[2,(i,e)=>[e[1],e[2]]]};
 for(let l=0;l<G.length;l++){yield;const r=yield*nucRun(`${name} ${l}${xr?'':' page'}`,G[l],I[l],arrays,chrom,l>last? .99:1+.01*(last-l),off);if(r){r.xr=xr;r.level=l;R.push(r);set.group.add(r.q);set.mats.push(r.q.material);set.prime.push(...r.G);}}
 }
 return{m:R[0].q,at(Z){for(const r of R)if(r.xr===!!DIVE.xr)r.at(Z);else r.q.visible=false;},counts:()=>dnaSum(R),hide(){for(const r of R)r.q.visible=false;},R,
 models(Z){
 const xr=!!DIVE.xr,q=-4.9-.03*Math.floor((-4.9-Z)/.03-1e-6),u=Math.pow(10,q)/2/NUC_R,e=nucEye(xr,q,u,E),most={name,px:0,level:-1,here:false,levels:px.map((v,l)=>({px:v,tris:G[l].userData.tris}))};
 for(const r of R)if(r.xr===xr&&r.level<=last)for(const[i,a,b]of r.now(Z))if(Z<=a&&Z>b){
 const x=c.pos[4*i],z=c.pos[4*i+2],h=c.pos[4*i+1]+(1+(nucRide(x,z)-1)*nucSink(q))*Math.min(nucH(q),.335),w=W*(xr? .85*Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5)*c.pos[4*i+3]/Math.hypot(e[0]-x,e[1]-h,e[2]-z)*(c.tint[4*i+3]<200? .6:1);
 if(w>most.px&&!(xr&&z>3.5*u)){most.px=w;most.level=r.level;most.here=true;}
 }
 return[most];
 }};
 };
 const steps=function*(u,H){
 const I=u.index.array,D=.08,top=-5.9,L=[],at=[[],[]];for(const xr of[1,0])for(let Z=top;Z>-7.7;Z-=D){yield;const h0=nucH(Z),h1=nucH(Z-D),r=reach(Z)*(xr?1.3:1),A=[],B=[];for(let c=0;c<H.n;c++)if(H.own[3*c]<h0&&H.own[3*c+2]<r)(H.own[3*c+1]>h1-nucBand(xr,Z)?A:B).push(c);const q=[L.length*96];L.push(...A);q.push(L.length*96);L.push(...B);q.push(L.length*96);at[xr].push(q);}
 const J=new I.constructor(96*L.length);for(let k=0;k<L.length;k++){if(k%512===511)yield;const c=L[k];J.set(I.subarray(96*c,Math.min(I.length,96*c+96)),96*k);}H=Object.assign({},H,{index:new THREE.BufferAttribute(J,1)});
 return{top,g:outward(u,H),w:outward(u,H),at:Z=>at[DIVE.xr?1:0][Math.min(at[0].length-1,Math.max(0,Math.floor((top-Z)/D)))]};
 };
 const wall=function*(){
 const src=FORMS.geo('nuc.shell'),H=yield*heights(src),g=one(src),u=one(src),W=yield*steps(u,H),whole=mesh('nuc.shell',g,plain(g,88,.34),3);let live=[0,0];set.prime.push(W.g,W.w);
 yield;const P=FORMS.crowd('nuc.waves').pos,T=new Uint16Array(9216);TOP=0;yield;
 for(let i=0;i<9216;i++){if(i%1024===1023)yield;const x=1.8*((i%96+.5)/96-.5),z=1.8*((Math.floor(i/96)+.5)/96-.5),q=1-x*x-z*z;T[i]=THREE.DataUtils.toHalfFloat(P[i]);if(q>0)TOP=Math.max(TOP,Math.sqrt(q/(1+P[i]))-set.F[1]);}
 const wv=new THREE.DataTexture(T,96,96,THREE.RedFormat,THREE.HalfFloatType);wv.minFilter=wv.magFilter=THREE.LinearFilter;wv.needsUpdate=true;yield;
 cutM=D3.mat('dry',{geo:u,gloss:true,morph:false,crowd:true,grain:true,grainUv:true,cut:'cap',inside:NUC_IN,move:NUC_CUTMOVE,body:NUC_CUTBODY,uniforms:{...NUC_U,...NUC_ROOM,uCut:NCUT,uWav:{value:wv},uInv:INV,uHollow:{value:new THREE.Vector2(1,1)},uGrain:{value:grain},uGrainK:{value:88},uGrainA:{value:.34}}});
 yield;const cut=mesh('nuc.shell cut',u,cutM,4);
 return{
 at(Z,h){
 inRoom(whole,3);D3.melting(cutM,!!DIVE.ar);
 const a=96*first(H.lo,H.n,h),b=Math.max(a,96*first(H.hi,H.n,h-nucBand(DIVE.xr,Z)));
 if(H.hi[0]<h){whole.geometry=g;range(cut,0,0);range(whole,0,H.all);live=[0,H.all/3];}else if(Z<W.top){const q=W.at(Z);cut.geometry=W.g;whole.geometry=W.w;range(cut,q[0],q[1]);range(whole,q[1],q[2]);live=[(q[1]-q[0])/3,(q[2]-q[1])/3];}else{cut.geometry=u;whole.geometry=g;range(cut,a,b);range(whole,b,H.all);live=[(b-a)/3,(H.all-b)/3];}
 },
 m:whole,counts:()=>({draws:(live[0]>0)+(live[1]>0),tris:live[0]+live[1]}),hide(){cut.visible=whole.visible=false;live=[0,0];},
 };
 };
 const pores=function*(){
 const c=FORMS.crowd('nuc.pores'),R=[],q=new THREE.Quaternion(),X=new THREE.Quaternion(1,0,0,0),px=[210,105,1.5],SIZE=105/4000,E=[0,0,0];
 const runs=function*(xr){
 const I=px.map(()=>[]),last=new Map(),D=NUC_STEP,put=(l,id,Z)=>{const k=65536*l+id,r=last.get(k),a=px[l]<5?D*.75:D/2;if(r&&r[2]<Z+D)r[2]=Z-a;else{const e=[id,Z+a,Z-a];last.set(k,e);I[l].push(e);}},F=set.F;
 for(let Z=-4.3-D;Z>-7.5;Z-=D){
 yield;const u=Math.pow(10,Z)/2/NUC_R,h0=nucH(Z+D/2),e=nucEye(xr,Z,u,E),reach=12.5*u,wide=SIZE*370*(xr?Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5);
 for(let i=0;i<c.n;i++){
 if(i%256===255)yield;const x=c.pos[4*i],y=c.pos[4*i+1],z=c.pos[4*i+2];if(y+.0185>h0||x*x+y*y+z*z>reach*reach)continue;
 const d0=e[0]-x,d1=e[1]-y,d2=e[2]-z,d=Math.sqrt(d0*d0+d1*d1+d2*d2),P=wide/d,f=(x+F[0])*d0+(y+F[1])*d1+(z+F[2])*d2;
 if(P>=px[1]){if(!(xr&&z>3.5*u))put(P>=px[0]?0:1,i,Z);continue;}
 if(f>-.13*d&&P>=px[2])put(2,i,Z);if(f<.008&&P>=6)put(2,i+c.n,Z);
 }
 }return I;
 };
 const turned=i=>q.set(c.quat[4*i],c.quat[4*i+1],c.quat[4*i+2],c.quat[4*i+3]).normalize(),wide=!(c.quat instanceof Float32Array)?32767:1;
 const arrays={iPos:[4,i=>(i<c.n?c.pos.subarray(4*i,4*i+4):[c.pos[4*(i-c.n)],c.pos[4*(i-c.n)+1],c.pos[4*(i-c.n)+2],1])],iQuat:[4,i=>(i<c.n?c.quat.subarray(4*i,4*i+4):turned(i-c.n).multiply(X).toArray().map(x=>Math.round(x*wide))),c.quat.constructor,wide>1],iTint:[4,i=>{const t=c.tint.subarray(4*(i%c.n),4*(i%c.n)+4);return i<c.n?t:[t[0]*.90,t[1]*.90,t[2]*.92,t[3]];},c.tint.constructor,true],iWin:[2,(i,e)=>[e[1],e[2]]]};
 for(const xr of[true,false]){const J=yield*runs(xr);for(const[l,I]of J.entries()){
 yield;const r=yield*nucRun(`nuc.pores ${l}${xr?'':' page'}`,FORMS.geo(c.of,l),I,arrays,l>1?chrom:g=>plain(g,1,.34),l>1?3.02:1+.01*(3-l));if(r){r.xr=xr;r.level=l;R.push(r);set.group.add(r.q);set.mats.push(r.q.material);set.prime.push(...r.G);}
 }}
 return{at(Z){for(const r of R)if(r.xr===!!DIVE.xr)r.at(Z);else r.q.visible=false;},counts:()=>dnaSum(R),hide(){for(const r of R)r.q.visible=false;},R,
 models(Z){
 const xr=!!DIVE.xr,m=-4.3-NUC_STEP*Math.round((-4.3-Z)/NUC_STEP-1e-6),e=nucEye(xr,m,Math.pow(10,m)/2/NUC_R,E),most={name:'nuc.pore',px:0,level:-1,here:false,levels:px.map((v,l)=>({px:v,tris:FORMS.geo(c.of,l).userData.tris}))};
 for(const r of R)if(r.xr===xr)for(const[i,a,b]of r.now(Z))if(i<c.n&&Z<=a&&Z>b){const w=SIZE*370*(xr?Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5)/Math.hypot(e[0]-c.pos[4*i],e[1]-c.pos[4*i+1],e[2]-c.pos[4*i+2]);if(w>most.px){most.px=w;most.level=r.level;most.here=true;}}
 return[most];
 }};
 };
 const FROM=-4.2,EYE=[0,0,0],ease=(Z,a,b)=>{const x=Math.min(1,Math.max(0,(a-Z)/(a-b)));return x*x*(3-2*x);};
 return Object.assign(set,{
 L,Lkey,child:diveChild('nucleus'),files:['nucleus'],far:null,prime:[],labels:[],mats:[],
 *build(){
 grain=yield*nucGrain();NUC_U.uMid.value.set(...set.F);yield;const T=FORMS.crowd('nuc.forms'),rows=T.n/(NUC_AT+1+2*NUC_BEADS);table={value:new THREE.DataTexture(Float32Array.from(T.pos),T.n/rows,rows,THREE.RGBAFormat,THREE.FloatType)};table.value.needsUpdate=true;
 P=[];for(const make of[bed('nuc.bed',-5.09,LAST-.06,2),clumps('nuc.heaps',180,[215,102,17],[0,1,2]),wall(),pores()]){P.push(yield*make);yield;}
 },
 update(S){
 const Z=S.dz,h=nucH(Z),s=Math.pow(10,L-Z),e=nucEye(!!DIVE.xr,Z,Math.pow(10,Z)/2/NUC_R,EYE);NUC_U.uEye.value.set(e[0],e[1],e[2]);
 NUC_U.uHaze.value.copy(D3.u.uHaze.value);if(DIVE.ar)NUC_U.uHaze.value.x=0;NUC_ROOM.uEdge.value.copy(D3.u.uEdge.value);if(DIVE.ar)NUC_ROOM.uEdge.value.y*=Math.pow(16,2*ease(Z,-6.86,-7.14));NUC_U.uH.value=h;NUC_U.uLift.value=.03*(1-ease(Z,-6.2,-6.34));NUC_U.uSink.value=nucSink(Z);nucLid(TOP,h,NUC_U.uLip.value);NUC_U.uLast.value=DIVE.ar?1:1-.72*ease(Z,-6.72,-7.0);NUC_U.uRoom.value=DIVE.ar?1:0;NUC_U.uNear.value=DIVE.xr?3.08:3.95;NUC_U.uOpen.value=DIVE.xr?1.15*nucOpen(Z):0;NUC_U.uGone.value=Z>=-5.19||DIVE.ar?1e4:6.4*Math.pow(10,-1.02*Math.pow((-5.19-Z)/1.56,4.6));NUC_U.uDusk.value=ease(Z,-6.12,-6.52)+.15*ease(Z,-6.7,-7.1);NUC_U.uFour.value=ease(Z,NUC_FOUR[0],NUC_FOUR[1])*(1-.8*ease(Z,-6.2,-6.6));NUC_U.uThin.value=DIVE.xr?1.7e5:1e5;NUC_U.uDeep.value=.06+.3*h;INV.value=1/s;NCUT.value=h*NUC_R*2/Math.pow(10,Z);NUC_U.uFine.value=1.2/(370*s);
 for(const p of P)if(Z>FROM||Z<=OFF)p.hide();else p.at(Z,h);
 },
 load(Z){
 const at=(T,k)=>{const x=Math.min(T[0].length-1.001,Math.max(0,(T.z-Z)*10)),i=Math.floor(x);return T[k][i]+(T[k][i+1]-T[k][i])*(x-i);};
 return[['cap',NUC_LOAD.cut,cutM],['none',NUC_LOAD.skin,P[2].m.material],['none',NUC_LOAD.bed,P[0].m.material]].map(([cut,T,m],i)=>{const share=Math.max(0,at(T,0)),all=Math.max(0,at(T,1));return Object.assign({family:'dry',name:['nuc.shell cut','nuc.shell','nuc.bed'][i],share,over:share>1e-3?all/share:1,ops:D3.ops(m).f},i?null:{cut});}).filter(r=>r.share>0);
 },
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};for(const p of P){const q=p.counts();c.draws+=q.draws;c.tris+=q.tris;if(p.models&&Z<=FROM&&Z>OFF)c.models.push(...p.models(Z));}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.nucleus,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
yield;const DNA_SEAT=[0,.7/.36,1.2/.36],dnaUnit=Z=>Math.pow(10,Z)/2e-9;
yield;const DNA_BARE=[[-38,-12.6,0],[17,-2.5,0]];
const _dsm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const DNA_DEEP=1.45,dnaOut=Z=>10.5+5.5*_dsm(-7.1,-7.5,Z)+6*_dsm(-7.6,-8.3,Z);
const dnaThick=Z=>.23*Math.pow(.42,_dsm(-6.75,-7.45,Z))*Math.pow(.3,_dsm(-7.45,-8.35,Z));
yield;const DNA_LOOK={uNm:{value:1},uAir:{value:new THREE.Vector4(.09,1.5,9.5,0)},uHue:{value:new THREE.Vector3(1,1,1)},uSpelt:{value:0},uDusk:{value:new THREE.Vector3()},uUnder:{value:new THREE.Vector3()}};
yield;const DNA_DUSK=['#9a8fb4','#8480b8','#a99fbb','#aaa1be'].map(D3.lin),DNA_UNDER=[[.13,.10,.21],[.28,.235,.31]];
yield;const DNA_CREAM='#dcc79c',DNA_LILAC=D3.lin('#d8bca4').map((v,i)=>v/D3.lin(DNA_CREAM)[i]-1);
const _dc=h=>D3.lin(h).map(v=>v.toFixed(4)).join(', ');
const dnaHues=(Z,ar)=>{
 const h=_dsm(-6.72,-6.2,Z),k=_dsm(-6.75,-7.35,Z),a=DNA_DUSK[2*ar],b=DNA_DUSK[1+2*ar],u=DNA_UNDER[ar],L=DNA_LILAC;
 DNA_LOOK.uHue.value.set(1+L[0]*h,1+L[1]*h,1+L[2]*h);DNA_LOOK.uUnder.value.set(u[0],u[1],u[2]);
 DNA_LOOK.uDusk.value.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
};
yield;const DNA_HEAD=`#define DNA_UNREAD vec3(0.352, 0.202, 0.133)
uniform float uNm, uSpelt; uniform vec4 uAir; uniform vec3 uHue, uDusk, uUnder; varying vec3 vAir, vDusk, vGlow; varying vec4 vWear;
#ifndef DNA_REST
#define DNA_REST 1.0
#endif
vec3 dnaAt(vec3 p) { return (uDraw * vec4(p, 1.0)).xyz; }
vec3 dnaWay(vec3 v) { return normalize(mat3(uDraw) * v); }
float dnaOff(vec3 p) { vec3 a = vec3(${DNA_BARE[0].map(v=>v.toFixed(1)).join(', ')}), d = vec3(${DNA_BARE[1].map(v=>v.toFixed(1)).join(', ')}) - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }



void dnaAirs(vec3 P, vec3 c, float far) {
float f = dnaOff(P), d = max(distance(c, uSeat) - uAir.y, 0.0), a = (1.0 - exp2(-uAir.x * d * (1.0 + 0.16 * d))) * smoothstep(12.0, 48.0, f), z, r = length(c) / (uAir.z * far * mix(1.0, 0.8 - 0.8 * uAir.w, uMed.w));
a = max(a, DNA_REST * uAir.w * smoothstep(3.0, 17.0, f)); z = min(a * (0.5 + 0.8 * a), 0.9) * (1.0 - 0.2 * uMed.w);
a = 1.0 - (1.0 - 0.5 * a) * (1.0 - 0.35 * smoothstep(0.45, 1.0, r));
vAir = vec3(max(a * (1.0 - uMed.w), uShare), max(smoothstep(mix(0.74, 0.93, uMed.w), 1.0, r), uMed.w * (1.0 - clamp(9.0 * (uEdge.x - dot(c, c) * uEdge.y), 0.0, 1.0))), z); vCol.rgb *= uHue * (1.0 + 0.2 * uMed.w);
}
void dnaAir(vec3 P, float far) { dnaAirs(P, dnaAt(P), far); }

float dnaPulls(inout vec3 P, vec3 c) {
vec3 e = c - uSeat; float d = length(e), x = max(d - 16.0, 0.0), f = (min(d, 16.0) + 14.0 * x / (x + 14.0)) / d; P += (e * mat3(uDraw)) * ((f - 1.0) / (uDrawK * uDrawK)); return f;
}
float dnaPull(inout vec3 P) { return dnaPulls(P, dnaAt(P)); }


void dnaTone(vec3 n, float z) {
vDusk = uDusk * z; vCol.rgb *= 1.0 - z; vGlow = (vCol.rgb + vDusk) * uUnder; vWear = vec4(1.8 - 0.6 * z, clamp(1.0 + 2.2 * dot(n, uKey), 0.1, 1.0), 0.0, 0.25 * z); vAir.y = 1.0 - vAir.y;
}

void dnaEdge(vec3 c, vec3 n) { float nv = max(dot(dnaWay(n), normalize(uSeat - c)), 0.0); vCol.rgb *= mix(vCol.rgb * 0.5 + 0.25, vec3(1.0), clamp(nv * mix(3.2, 1.9, uMed.w), 0.0, 1.0)); }
`;
yield;const DNA_FILL='varying vec3 vAir, vDusk, vGlow; varying vec4 vWear; void dnaFill(inout Surf s) { s.glow = vGlow * ((0.55 - 0.45 * s.N.y) * s.ao); }\n';
yield;const DNA_GO='dnaFill(s); d3Hz.x = vAir.x;',DNA_GONE=`d3Hz = vec2(vAir.x, 1.0);
#ifdef D3_SOFT
  d3Cov *= vAir.y; if (d3Cov < 0.2) discard;   // (while the set melts in or out there are no samples to leave out: what is not there would still hide what is behind it)
#else
  if (vAir.y < 0.5) discard;
#endif
`;
yield;const DNA_WENT=DNA_GONE.replace('vAir.y < 0.5','vAir.y < 0.2 + 0.6 * b.z');
const DNA_YAW=8*-15.2,dnaYaw=()=>(DIVE.xr?0:DNA_YAW);
yield;const _dnaQ=new THREE.Quaternion(),_dnaUp=new THREE.Vector3(0,1,0);
const dnaPx=(p,size,Z)=>{const u=dnaUnit(Z);return size/u*370*Math.hypot(DNA_SEAT[1],DNA_SEAT[2])/Math.max(1e-3,Math.hypot(p[0]/u,p[1]/u-DNA_SEAT[1],p[2]/u-DNA_SEAT[2]));};
function dnaFrom(p,size,px,top=-5.4,end=-8.45){
 if(dnaPx(p,size,top)>=px)return top;let a=top,b=null;
 for(let Z=top;Z>end;Z-=.05)if(dnaPx(p,size,Z-.05)>=px){a=Z;b=Z-.05;break;}
 if(b===null)return-99;for(let i=0;i<20;i++){const m=(a+b)/2;if(dnaPx(p,size,m)>=px)b=m;else a=m;}return b;
}
const dnaTill=(p,r,k=1)=>{const d=(Math.hypot(...p)-r)/k;let a=-6,b=-8.5;if(d<dnaOut(b)*dnaUnit(b))return-99;for(let i=0;i<24;i++){const m=(a+b)/2;if(dnaOut(m)*dnaUnit(m)<d)b=m;else a=m;}return b;};
yield;const DNA_WHERE={1:[0,0,0],2:PL.dna.reader.at,4:[-36,2,-27],5:[-42,-2,0],6:PL.dna.spools[1].at,7:PL.dna.spools[0].at},dnaCarved=kind=>dnaFrom(DNA_WHERE[kind],2.2,FORMS.stats('dna.turn').px[2]*(kind===4?1.9:kind===5?1.6:1));
const DNA_LOST=1000;
function*dnaRuns(name,src,items,at,mat,order,over=0){
 const n=items.length;if(!n)return null;const tris=src.userData.tris,step=Math.max(1,Math.round(DNA_LOST/tris)),cuts=[Infinity],C=[];
 {let c=0;for(const e of items.map(q=>q[2]).filter(z=>z>-8.45).sort((p,q)=>q-p))if(++c>3*step){cuts.push(e);c=0;}cuts.push(-Infinity);}
 for(let c=0;c+1<cuts.length;c++){
 yield;
 const hi=cuts[c],lo=cuts[c+1],here=items.filter(e=>e[1]>=lo&&e[2]<hi+.05),old=here.filter(e=>e[1]>=hi).sort((p,q)=>q[2]-p[2]||p[0]-q[0]),I=old.concat(here.filter(e=>e[1]<hi).sort((p,q)=>q[1]-p[1]||p[0]-q[0])),m=I.length,A={},G=[],from=[];if(!m)continue;yield;
 for(const k in at){const[w,fn,T=Float32Array,norm=false]=at[k],a=new T(w*m);for(let j=0;j<m;j++){if(j%64===63)yield;a.set(fn(I[j][0],I[j]),w*j);}A[k]=[new THREE.InstancedInterleavedBuffer(a,w,1),w,norm];}
 for(let o=0;o<Math.max(1,old.length);o+=step){
 const g=new THREE.InstancedBufferGeometry();if(from.length%4===3)yield;from.push(o);g.name=`${name} ${c} ${o}`;g.index=src.index;for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);
 for(const k in A)g.setAttribute(k,new THREE.InterleavedBufferAttribute(A[k][0],A[k][1],o*A[k][1],A[k][2]));g.userData=Object.assign({},src.userData,{leave:null});g.boundingSphere=src.boundingSphere;g.instanceCount=0;G.push(g);
 }
 C.push({hi,lo,I,G,from});
 }
 yield;const q=new THREE.Mesh(C[0].G[0],mat(C[0].G[0]));q.name=name;q.frustumCulled=false;q.visible=false;q.renderOrder=order||0;
 return{q,G:C.flatMap(c=>c.G),n,tris,at(Z){
 q.visible=false;const z=Z+D3.meltW(Z);let c=null;for(const k of C)if(Z<k.hi&&Z>=k.lo)c=k;if(!c)return;
 const I=c.I,from=c.from;let a=0,b=I.length;while(b>0&&!(I[b-1][1]>=Z&&I[b-1][2]<z))b--;while(a<b&&!(I[a][1]>=Z&&I[a][2]<z))a++;if(b<=a)return;
 let s=from.length-1,on=false;while(from[s]>a)s--;q.visible=true;const g=q.geometry=c.G[s];g.instanceCount=b-from[s];
 for(let k=a;k<b&&!on;k++){const f=I[k][1],t=I[k][2];on=f>=Z&&t<z&&(f<z||t>=Z);}D3.melting(q.material,on);q.renderOrder=(order||0)+(on?over:0);
 }};
}
const dnaSum=L=>{let draws=0,tris=0;for(const l of L)if(l.q.visible){draws++;tris+=l.q.geometry.instanceCount*l.tris;}return{draws,tris};};
const dnaPart=(L,more)=>({meshes:L.map(l=>l.q),geos:L.flatMap(l=>l.G),at(Z){for(const l of L)l.at(Z);},counts:()=>dnaSum(L),...more});
function*dnaCrowd(name,o){
 const c=FORMS.crowd(name),L=[],P=FORMS.stats(c.of).px,last=P.length-1,four=(a,i)=>a.subarray(4*i,4*i+4),W=[];
 for(let i=0;i<c.n;i++){if(i&1)yield;const p=[c.pos[4*i],c.pos[4*i+1],c.pos[4*i+2]];W.push({s:P.map((px,l)=>(o.may&&!o.may(i,l)?-99:o.from?o.from(i,l,p):dnaFrom(p,o.size,px))),out:Math.max(dnaTill(p,o.r),o.till?o.till(i):-99)});}
 for(let l=0;l<=last;l++){
 const I=[];for(let i=0;i<c.n;i++){const w=W[i],a=w.s[l],b=Math.max(w.out,...w.s.slice(0,l));if(a>b&&a>-90)I.push([i,a,b]);}
 yield;const r=yield*dnaRuns(`${name} ${l}`,FORMS.geo(c.of,l),I,{iPos:[4,i=>four(c.pos,i)],iQuat:[4,i=>four(c.quat,i),c.quat.constructor,true],iTint:[4,i=>four(c.tint,i),c.tint.constructor,true],iWin:[2,(i,e)=>[e[1],e[2]]]},g=>{const m=o.mat(l,g);m.defines.D3_GROWN=1;if(l===last&&!o.all)m.uniforms.uFirst.value=1;return m;},(o.order||0)+.01*(last-l),o.over);if(r)L.push(r);
 }
 return dnaPart(L,{of:c.of,P});
}
function dnaSet(K,key,o){
 const set=K.newSet(key),Lkey=DIVE_LKEY[key],L=ZL(Lkey),nm=2e-9/Math.pow(10,L);let P=[];
 return Object.assign(set,{
 L,Lkey,child:diveChild(key),files:['dna'],far:null,prime:[],labels:[],mats:[],nm,
 *build(){
 P=[];for(const make of o.parts(set,nm)){const p=yield*diveOf(make());P.push(p);for(const m of p.meshes){m.scale.setScalar(nm);set.group.add(m);set.mats.push(m.material);}set.prime.push(...p.geos);yield;}
 },
 update(S){
 const Z=S.dz;DNA_LOOK.uNm.value=dnaUnit(Z);dnaHues(Z,D3.u.uMed.value.w>.5?1:0);DNA_LOOK.uSpelt.value=_dsm(-7.22,-7.5,Z);DNA_LOOK.uAir.value.set(dnaThick(Z),1.5,dnaOut(Z),.5*_dsm(-7.72,-8.25,Z));
 set.group.quaternion.set(...DIVE.Q[key]);if(!DIVE.xr)set.group.quaternion.premultiply(_dnaQ.setFromAxisAngle(_dnaUp,dnaYaw()*Math.PI/180));
 for(const p of P)p.at(Z);
 },
 load(Z){const l=P.length?o.load(Z,P):[],sum=l.reduce((a,b)=>a+b.share*b.over,0),c=DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key)+1]],most=1.1*(1-(c&&c.cover?c.cover(Z,2.5):0));if(sum>most)for(const x of l)x.share*=most/sum;return l;},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:o.models(Z,P)};for(const p of P){const q=p.counts(Z);c.draws+=q.draws;c.tris+=q.tris;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
}
const dnaLevel=(px,P,from)=>(px<from?-1:Math.max(0,P.findIndex(q=>px>=q)<0?P.length-1:P.findIndex(q=>px>=q)));
yield;const DNA_TONED='void dnaToned() { vec3 c = vCol.rgb; vCol.rgb = c * vec3(1.0, 1.245, 1.14) + vDusk * 0.75; vDusk = vDusk * 0.25 - c * vec3(0.0, 0.245, 0.14); vGlow = uUnder; vWear.y *= 0.5; vWear.w += 0.3; }\n';
yield;const DNA_WORN='vec2 e = (b.xy - 0.5) * vWear.x; s.N += vTa * e.x + vTb * e.y; s.sun = vWear.y + vWear.y * b.z; s.ao = vWear.w + 0.7 * b.z; s.alb = vDusk + s.alb * b.z; dnaFill(s); s.glow *= s.alb;';
const dnaTex=(name,s,t)=>{const x=FORMS.tex(name);x.wrapS=s?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;x.wrapT=t?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;return{value:x};};
const dnaMat=(geo,family,move,body,uniforms,defines,more)=>{const m=D3.mat(family,{geo,crowd:geo.attributes.iPos!==undefined,move,body,uniforms:{...DNA_LOOK,...uniforms},...more});for(const k of defines||[])m.defines[k]=1;return m;};
const dnaFlat=(pos,idx)=>{
 const v=pos.length/3,g=new THREE.BufferGeometry(),put=(k,s,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,norm)),fill=q=>{const o=new Uint8Array(4*v);for(let j=0;j<v;j++)o.set(q,4*j);return o;};
 put('position',3,Float32Array.from(pos));put('aN',2,new Int16Array(2*v),true);put('aUv',2,new Uint16Array(2*v),true);put('aCol',4,fill([255,255,255,200]),true);put('aBake',4,fill([255,255,255,0]),true);put('aKind',4,fill([0,0,0,0]),true);
 g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),400);return g;
};
yield;const DNA_BODY=`${DNA_HEAD}void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec3 P = at.xyz + d3Turn(q, p), N = d3Turn(q, n); if (vKind.x < 2.5) vCol.rgb /= iTint.rgb * iTint.rgb;
if (abs(vKind.x - 2.0) < 0.5) vCol.rgb = mix(DNA_UNREAD, vCol.rgb, uSpelt);
vec3 c = dnaAt(P); dnaEdge(c, N); dnaAirs(P, c, 1.0); dnaTone(vec3(0.0), vAir.z); vAir.z = step(2.5, vKind.x) * step(vKind.x, 4.5); vKind.y = 0.0; p *= dnaPull(at.xyz);
}`;
yield;const DNA_BARED=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb += vDusk * s.ao; s.ao += 0.12; dnaFill(s); ${DNA_GONE} }`;
yield;const DNA_PLAIN=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = s.alb * (1.0 + vAir.z * (0.6 * d3G.z - 0.34)) + vDusk; s.ao += 0.2; ${DNA_GO} }`;
const dnaKnobbly=()=>({grain:true,uniforms:{...DNA_LOOK,uGrainK:{value:.125},uGrainA:{value:.6}}});
yield;const DNA_CARD={from:8,half:5.9},DNA_CARDV=`${DNA_HEAD}${DNA_TONED}varying vec3 vTa, vTb; varying vec4 vAB;
vec3 cardLook(vec2 c) { vec2 u = 2.0 * c / 9.0 - 1.0, x = 0.5 * vec2(u.x - u.y, u.x + u.y); return normalize(vec3(x, max(0.0, 1.0 - abs(x.x) - abs(x.y)))); }
void cardSides(vec3 d, out vec3 r, out vec3 u) { float k = 1.0 / (1.0 + d.z); r = vec3(1.0 - d.x * d.x * k, -d.x * d.y * k, -d.x); u = vec3(r.y, 1.0 - d.y * d.y * k, -d.y); }
vec2 cardAt(vec2 c, vec3 p) { vec3 r, u; cardSides(cardLook(c), r, u); return (c + 0.5 + 0.4975 * vec2(dot(p, r), dot(p, u))) / 10.0; }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec3 eye = uEyeC, d = d3Turn(vec4(-q.xyz, q.w), normalize((eye - dnaAt(at.xyz)) * mat3(uDraw))), r, u, f = vec3(1.0, vec2(d.z < 0.0 ? -1.0 : 1.0)); d *= f; cardSides(d, r, u);

float e = 1.0 - d.z * d.z + 4.15 * d.z * d.z; vec3 S = r * p.x + u * p.y, P = S + d * (0.932 * p.z / sqrt(e) - 3.15 * d.z * S.z / e), b; vec2 o = d.xy / (abs(d.x) + abs(d.y) + d.z), g = 4.5 * vec2(o.x + o.y, o.y - o.x) + 4.5, i = clamp(floor(g), 0.0, 8.0), t = g - i, m = t.x > t.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0), A = i, B = i + 1.0;
b = t.x > t.y ? vec3(1.0 - t.x, t.x - t.y, t.y) : vec3(1.0 - t.y, t.y - t.x, t.x); float lo = min(b.x, min(b.y, b.z)); if (b.x <= lo) { A = i + m; b.x = b.y; } else if (b.z <= lo) { B = i + m; b.z = b.y; }
vAB = vec4(cardAt(A, P), cardAt(B, P)); vUv = vec2(smoothstep(0.2, 0.8, (b.z - lo) / max(b.x + b.z - 2.0 * lo, 1e-3)), smoothstep(7.45, 7.65, -uZ));
p = P * f * (${DNA_CARD.half.toFixed(1)} * smoothstep(0.0, 0.3, iWin.x - uZ)); n = d * f; vTa = dnaWay(d3Turn(q, r * f)); vTb = dnaWay(d3Turn(q, u * f));
vCol.rgb = vec3(${_dc(DNA_CREAM)}) * iTint.rgb * iTint.rgb; vBake.x = 1.0; dnaAir(at.xyz, iTint.a < 0.75 ? ${DNA_DEEP.toFixed(2)} : 1.0); vAir.z = max(vAir.z, uAir.w); dnaTone(vec3(0.0), vAir.z); dnaToned();
p *= dnaPull(at.xyz);
}`;
yield;const DNA_CARDF=`uniform sampler2D uBead; varying vec3 vTa, vTb; varying vec4 vAB; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) { vec4 b = mix(texture2D(uBead, vAB.xy, 0.5), texture2D(uBead, vAB.zw, 0.5), vUv.x);
#ifdef D3_SOFT

float gh = vUv.y * 4.0 * vUv.x * (1.0 - vUv.x);
if (gh > 0.0) b.a += gh * (mix(textureLod(uBead, vAB.xy, 3.0).a, textureLod(uBead, vAB.zw, 3.0).a, vUv.x) - 0.5);
d3Cov = clamp((b.a - 0.5) * mix(2.0, 1.0 / max(fwidth(b.a), 0.08), vUv.y) + 0.5, 0.0, 1.0);
#else
if (b.a < 0.5) discard;
#endif
${DNA_WORN} ${DNA_WENT} }`;
const dnaCards=(name,items,at,thin)=>{const g=thin?dnaFlat([-1,-1,0,1,-1,0,-1,1,0,1,1,0],[0,1,2,1,3,2]):dnaFlat([[1,0],[.5,.8]].flatMap(([a,z])=>[-a,-a,z,a,-a,z,a,a,z,-a,a,z]),[0,1,4,1,5,4,1,2,5,2,6,5,2,3,6,3,7,6,3,0,7,0,4,7,4,5,6,4,6,7]);return dnaRuns(name,g,items,at,q=>dnaMat(q,'dry',DNA_CARDV,DNA_CARDF,{uBead:dnaTex('dna.bead',0,0)},['D3_GROWN'],{soft:true}),1);};
yield;const _dbQ=new THREE.Quaternion(),_dbTurn=new THREE.Quaternion(),_dbAt=new THREE.Vector3(),DNA_HAD={};
function*dnaAll(names){
 const key=names.join();if(DNA_HAD[key]&&DNA_HAD[key].of===FORMS.crowd(names[0]))return DNA_HAD[key].B;
 const F=FORMS.anchor('dna.frame'),P=FORMS.stats('dna.spool').px,B=[],qf=_dbTurn.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...F.slice(3,6)),new THREE.Vector3(...F.slice(6,9)),new THREE.Vector3(...F.slice(9,12)))).clone();
 for(const name of names){
 const c=FORMS.crowd(name),by=c.quat instanceof Float32Array?1:c.quat instanceof Int8Array?127:32767,tb=c.tint instanceof Float32Array?1:c.tint instanceof Uint16Array?65535:255;
 for(let i=0;i<c.n;i++){
 if(i%8===7)yield;const at=[0,1,2].map(k=>c.pos[4*i+k]),k=c.pos[4*i+3],q=[0,1,2,3].map(e=>c.quat[4*i+e]/by),own=name==='dna.spools'&&i>=c.n-2?6+i-c.n+2:0;_dbQ.set(...q).normalize();_dbAt.set(F[0],F[1],F[2]).multiplyScalar(k).applyQuaternion(_dbQ);
 const hub=[at[0]+_dbAt.x,at[1]+_dbAt.y,at[2]+_dbAt.z],z=P.map(px=>dnaFrom(hub,11,px)),out=dnaTill(hub,6),near=own?dnaCarved(own):z[z.length-1]<-8.1?-99:z[z.length-1];
 B.push({at,k,q,hub,face:_dbQ.clone().multiply(qf).toArray(),tint:[0,1,2].map(e=>c.tint[4*i+e]/tb),own,out,near:[near,out],card:[dnaFrom(hub,11,DNA_CARD.from),Math.max(out,near)],...Object.fromEntries(z.map((from,l)=>[l,[own&&l===z.length-1?near:Math.min(from,near),Math.max(out,z[l-1]||-99)]]))});
 }
 }DNA_HAD[key]={of:FORMS.crowd(names[0]),B};return B;
}
const dnaSpan=(B,what)=>B.map((b,i)=>[i,...b[what]]).filter(e=>e[1]>e[2]&&e[1]>-90);
function*dnaBeads(names){
 const B=yield*dnaAll(names),tag=names[0],win={iWin:[2,(i,e)=>[e[1],e[2]]]},L=[];
 L.push(yield*dnaCards(`${tag} cards`,dnaSpan(B,'card'),{iPos:[4,i=>[...B[i].hub,B[i].k]],iQuat:[4,i=>B[i].face],iTint:[4,i=>[...B[i].tint,1]],...win}));
 for(const l of[2,1,0]){yield;L.push(yield*dnaRuns(`${tag} ${l}`,FORMS.geo('dna.spool',l),dnaSpan(B,l),{iPos:[4,i=>[...B[i].at,B[i].k]],iQuat:[4,i=>B[i].q],iTint:[4,i=>[...B[i].tint,1]],...win},g=>dnaMat(g,'dry',DNA_BODY,DNA_BARED,null,['D3_GROWN'],{soft:true}),1.03-.01*l));}
 yield;L.push(yield*dnaRuns(`${tag} round`,dnaBandOf(DNA_ROWS.round),dnaSpan(B,'near').filter(e=>!B[e[0]].own),{iPos:[4,i=>[...B[i].hub,B[i].k]],iQuat:[4,i=>B[i].face],iTint:[4,()=>[1,1,1,1]],...win},g=>dnaMat(g,'dry',dnaRing(),DNA_BANDF,{uCord:dnaTex('dna.cord',0,1)},['D3_GROWN'],{soft:true}),1.015));
 return dnaPart(L.filter(Boolean),{of:'dna.spool',P:[...FORMS.stats('dna.spool').px,DNA_CARD.from],tris:[0,1,2].map(l=>FORMS.geo('dna.spool',l).userData.tris).concat(10)});
}
yield;const DNA_BAND=`${DNA_HEAD}${DNA_TONED}attribute vec4 iA, iB, iC; varying vec3 vTa, vTb;
vec3 dnaBent(float t) { float u = 1.0 - t; return 3.0 * u * u * t * iA.xyz + 3.0 * u * t * t * iB.xyz + t * t * t * iC.xyz; }
float dnaRound(vec3 T, vec3 f) { vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)); return atan(dot(f, cross(T, N)), dot(f, N)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 M = mat3(uDraw); vec3 o = at.xyz, D1 = 2.0 * (iB.xyz - 2.0 * iA.xyz), D2 = 3.0 * (iA.xyz - iB.xyz) + iC.xyz, l = normalize((uEyeC - dnaAt(o + dnaBent(0.5))) * M); float t = p.x;

{ float k = 0.5, least = 4.0; for (int i = 1; i < 10; i++) { float g = 0.1 * float(i); vec3 d = iA.xyz + g * (D1 + g * D2); float w = dot(l, d); w = 1.0 - w * w / dot(d, d); if (w < least) { least = w; k = g; } } float r = t < k ? (t - k) / k : (t - k) / (1.0 - k); t = k + (t < k ? k : 1.0 - k) * mix(r, r * abs(r), 1.0 - smoothstep(0.15, 0.6, sqrt(max(least, 0.0)))); }
float e = mix(sqrt(clamp(min(t, 1.0 - t) * iC.w / 1.8, 0.0, 1.0)), 1.0, step(0.5, iQuat.w)); vec3 m = dnaBent(t), D = iA.xyz + t * (D1 + t * D2), G = D1 + 2.0 * t * D2, T = normalize(D), C = dnaAt(o + m), E = uEyeC - C;
vec3 V = normalize(E * M), s = normalize(cross(V, T)), f = cross(T, s), T2 = normalize(iA.xyz + 0.5 * D1 + 0.25 * D2);
float len = length(E), h = max(1.2, 0.00084 * len * uNm), a = dnaRound(T, f), c = dnaRound(T2, cross(T2, normalize(cross(l, T2))));

D -= V * dot(D, V); float into = dot(G, s), x = p.y * (p.y * into > 0.0 ? min(1.0, 3.0 * dot(D, D) / (h * max(abs(into), 1e-4))) : 1.0);
a = c + mod(a - c + 3.1415927, 6.2831853) - 3.1415927; vUv = vec2(0.5 + 0.5 * x, (iA.w + iB.w * t - a) / 12.566371); vKind.xy = vec2(x, 0.0); p = m + s * (x * h * e); n = f; vTa = normalize(M * s); vTb = normalize(M * T);
p += T * ((t - 0.5) * 0.3 * step(0.5, iQuat.w));
q = vec4(0.0, 0.0, 0.0, 1.0); vCol.rgb = vec3(${_dc(DNA_CREAM)}); vBake.x = 1.0; dnaAirs(o + m, C, iQuat.w < -0.1 ? ${DNA_DEEP.toFixed(2)} : 1.0); p -= m; m += o; p *= dnaPulls(m, C); p += m - o; dnaTone(vec3(0.0), vAir.z); dnaToned();
vKind.z = 0.5 * h * uPx * projectionMatrix[1][1] / (uNm * len);
vKind.w = smoothstep(0.9, 4.2, vKind.z) * (1.0 - smoothstep(0.95, 0.997, abs(dot(V, T))));
}`;
yield;const DNA_BANDF=`uniform sampler2D uCord; varying vec3 vTa, vTb; ${DNA_FILL}
void d3Body(inout Surf s, vec3 L) {
float x = vKind.x * vKind.x; vec4 b = texture2D(uCord, vUv, 0.4); b.xyz = mix(vec3(vUv.x, 0.5, 0.42 + 0.5 * x), b.xyz, vKind.w);
#ifdef D3_SOFT
d3Cov = clamp(min(0.7 + (1.02 - x) * vKind.z, 2.2 * b.a - 0.8), 0.0, 1.0);
#else
if (b.a < 0.5) discard;
#endif
${DNA_WORN} ${DNA_WENT}
}`;
const dnaRing=()=>{const[x,y,R,a,b,h,dh,w,dw]=FORMS.anchor('dna.round').map(v=>(Number.isInteger(v)?v.toFixed(1):String(v)));return`${DNA_HEAD}${DNA_TONED}varying vec3 vTa, vTb;

float ringFold(float half_, float z) { return max(abs(z + (1.0 - 2.0 * mod(half_, 2.0)) * ${(+dh/+R).toFixed(4)}), 0.03); }
float ringIn(float u, float z) { float h = floor(u / 3.1415927), d = u - (h + 0.5) * 3.1415927, k = ringFold(h, z), e = atan(3.73 * k), a = abs(d); return h + 0.5 + sign(d) * (a < e ? 0.2139 * atan(sin(a), k * cos(a)) : 0.28 + 0.22 * (a - e) / (1.5708 - e)); }
float ringOut(float s, float z) { float h = floor(s), d = s - h - 0.5, k = ringFold(h, z), e = atan(3.73 * k), a = abs(d); return (h + 0.5) * 3.1415927 + sign(d) * (a < 0.28 ? atan(k * sin(a * 4.675), cos(a * 4.675)) : e + (a - 0.28) / 0.22 * (1.5708 - e)); }
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 M = mat3(uDraw); vec3 eye = uEyeC, C = vec3(${x}, ${y}, 0.0), E = d3Turn(vec4(-q.xyz, q.w), (eye - dnaAt(at.xyz)) * M) / (dot(M[0], M[0]) * at.w) - C;
float o = atan(E.y, E.x), y = asin(min(${R} / max(length(E.xy), ${R}), 0.8)), ez = E.z / max(length(E.xy), 1e-3);
vec2 g = vec2(${a}, ${b}) - o; g += y * sin(g); float u = ringOut(mix(ringIn(g.x, ez), ringIn(g.y, ez), p.x), ez), f0 = o + u - y * sin(u - y * sin(u));
vec3 r = vec3(cos(f0), sin(f0), 0.0), m = ${R} * r + vec3(0.0, 0.0, ${h} + ${dh} * f0), T = normalize(vec3(-${R} * r.y, ${R} * r.x, ${dh})), V = normalize(E - m), s = cross(V, T); float si = max(length(s), 1e-3), into = -dot(r, s) / si; s /= si; vec3 f = cross(T, s);
vec3 P = at.xyz + d3Turn(q, C + m) * at.w; float far = length(eye - dnaAt(P)), wide = max(1.2, 0.00084 * far * uNm), x = p.y * (p.y * into > 0.0 ? min(1.0, ${R} * si * si / (wide * max(abs(into), 1e-3))) : 1.0);
float shade = smoothstep(-0.75, 0.45, dot(normalize(0.6 * f + s * x), r)); p = C + m + s * (x * wide); n = f; vTa = dnaWay(d3Turn(q, s)); vTb = dnaWay(d3Turn(q, T)); vUv = vec2(0.5 + 0.5 * x, (${w} + ${dw} * f0 - acos(clamp(dot(f, r), -1.0, 1.0)) * (E.z > 0.0 ? -1.0 : 1.0)) / 12.566371); vKind.xy = vec2(x, 0.0);
vCol.rgb = vec3(${_dc(DNA_CREAM)}) * mix(vec3(0.5, 0.4, 0.36), vec3(1.0), shade); vBake.x = 1.0; dnaAir(P, 1.0); p *= dnaPull(at.xyz); dnaTone(vec3(0.0), vAir.z); dnaToned(); vWear.y *= 0.45 + 0.55 * shade;
vKind.z = 0.5 * wide * uPx * projectionMatrix[1][1] / (uNm * far); vKind.w = smoothstep(0.9, 4.2, vKind.z) * smoothstep(0.1, 0.4, si);
}`;};
yield;const DNA_ROWS={fine:[0,.05,.18,.34,.5,.66,.82,.95,1],thin:[0,.1,.28,.5,.72,.9,1],far:[0,.2,.5,.8,1],round:Array.from({length:31},(_,i)=>i/30)};
const dnaBandOf=R=>{const pos=[],idx=[];R.forEach(t=>pos.push(t,-1,0,t,1,0));for(let j=0;j+1<R.length;j++){const o=2*j;idx.push(o,o+2,o+3,o,o+3,o+1);}return dnaFlat(pos,idx);};
const dnaBands=(name,rows,W,items,order)=>{
 const w4=f=>[4,i=>f(W[i])],at={iPos:w4(a=>[a[0],a[1],a[2],1]),iA:w4(a=>[a[3]-a[0],a[4]-a[1],a[5]-a[2],a[15]]),iB:w4(a=>[a[6]-a[0],a[7]-a[1],a[8]-a[2],a[16]]),iC:w4(a=>[a[9]-a[0],a[10]-a[1],a[11]-a[2],a.len]),iQuat:w4(a=>[a[12],a[13],a[14],a[17]]),iTint:w4(()=>[1,1,1,1]),iWin:[2,(i,e)=>[e[1],e[2]]]};
 return dnaRuns(name,dnaBandOf(DNA_ROWS[rows]),items,at,g=>dnaMat(g,'dry',DNA_BAND,DNA_BANDF,{uCord:dnaTex('dna.cord',0,1)},['D3_GROWN'],{soft:true}),order);
};
const dnaLong=a=>{const q=[a.slice(0,3)];let len=0;for(let j=1;j<=8;j++){const t=j/8,u=1-t;q.push([0,1,2].map(k=>u*u*u*a[k]+3*u*u*t*a[3+k]+3*u*t*t*a[6+k]+t*t*t*a[9+k]));len+=Math.hypot(...[0,1,2].map(k=>q[j][k]-q[j-1][k]));}return len;};
yield;const DNA_THIN=[1.6,13];
function*dnaLinks(names){
 const name=names[0],A=FORMS.anchor(name),n=A.length/18,W=[],thin=[],fine=[];
 for(let i=0;i<n;i++){
 if(i%32===31)yield;const a=A.slice(18*i,18*i+18),mid=[0,1,2].map(k=>(a[k]+3*a[3+k]+3*a[6+k]+a[9+k])/8);a.len=dnaLong(a);W[i]=a;
 const[from,z]=DNA_THIN.map(px=>dnaFrom(mid,2.3,px)),k=a[17],out=k>0?dnaCarved(k!==3?k:a[0]<0?6:7):dnaTill(mid,a.len/2);if(from>Math.max(out,z))thin.push([i,from,Math.max(out,z)]);if(z>out)fine.push([i,z,out]);
 }
 const L=[yield*dnaBands(`${name} thin`,'thin',W,thin,1),yield*dnaBands(`${name} fine`,'fine',W,fine,1.01)].filter(Boolean);
 return dnaPart(L,{P:[DNA_THIN[1],DNA_THIN[0]],tris:[16,12]});
}
const dnaAround=function*(make){const p=yield*make;return{...p,at(Z){p.at(Z);if(!DIVE.xr)for(const m of p.meshes)m.visible=false;}};};
yield;const DNA_NUC=[2880,2480,0],DNA_WALL=4000;
function*dnaFar(){
 const A=FORMS.anchor('dna.far'),K=A[0],C=yield*dnaAll(['dna.spools','dna.more']),T=FORMS.anchor('dna.links'),W=[],thin=[],B=[],cards=[],q=new THREE.Quaternion(),v=new THREE.Vector3();
 for(let i=1;i<A.length;i+=9){
 yield;const p=A.slice(i,i+3),first=A[i+7],r=Math.hypot(...p),S=C.slice(first,first+K),m=[0,1,2].map(k=>S.reduce((s,b)=>s+b.hub[k],0)/K),to=a=>{v.set(a[0]-m[0],a[1]-m[1],a[2]-m[2]).applyQuaternion(q);return[v.x+p[0],v.y+p[1],v.z+p[2]];},late=Math.hypot(...p.map((x,k)=>x+DNA_NUC[k]))>DNA_WALL-60;q.set(...A.slice(i+3,i+7)).normalize();
 const come=late?-6.85:-6.34-.14*_dsm(260,620,r),dim=.8+.2*A[i+8];
 for(const b of S){const hub=to(b.hub),out=dnaTill(hub,6,DNA_DEEP);cards.push([B.length,come-1e-5*r,out]);B.push({hub,k:b.k,face:q.clone().multiply(_dbQ.set(...b.face)).toArray(),tint:b.tint.map(x=>x*dim)});}
 for(let j=0;j+1<K;j++){const o=18*(first+j),a=T.slice(o,o+18),N=v.set(a[12],a[13],a[14]).applyQuaternion(q).toArray(),l=[0,3,6,9].flatMap(k=>to(a.slice(o-o+k,k+3))).concat(N,a[15],a[16],-.25);l.len=dnaLong(l);thin.push([W.length,come-.02,dnaTill(to(a.slice(3,6)),l.len/2,DNA_DEEP)]);W.push(l);}
 }
 const L=[yield*dnaCards('dna.far cards',cards.filter(e=>e[1]>e[2]),{iPos:[4,i=>[...B[i].hub,B[i].k]],iQuat:[4,i=>B[i].face],iTint:[4,i=>[...B[i].tint,.5]],iWin:[2,(i,e)=>[e[1],e[2]]]},true),yield*dnaBands('dna.far links','far',W,thin.filter(e=>e[1]>e[2]),1)].filter(Boolean),p=dnaPart(L);
 return{...p,at(Z){p.at(Z);if(D3.u.uMed.value.w>.5)for(const m of p.meshes)m.visible=false;}};
}
SETS.chromatin=function(K){
 const S=PL.dna.spools[0];
 return dnaSet(K,'chromatin',{
 parts:()=>[()=>dnaBeads(['dna.spools','dna.more']),()=>dnaLinks(['dna.links']),()=>dnaCrowd('dna.readers',{size:14,r:9,order:1,mat:(l,geo)=>dnaMat(geo,'dry','#define DNA_REST 0.4\n'+DNA_BODY,DNA_PLAIN,null,null,{...dnaKnobbly(),morph:true})}),dnaFar,()=>dnaAround(dnaBeads(['dna.over'])),()=>dnaAround(dnaLinks(['dna.over.links']))],
 models(Z,P){
 const at=(p,size,of,name,life)=>{const px=dnaPx(p,size,Z),Q=of.P,gone=Z<dnaTill(p,size/2);return{name,px,level:gone?-1:dnaLevel(px,Q,Q[Q.length-1]),levels:Q.map((q,l)=>({px:q,tris:of.tris?of.tris[l]:FORMS.geo(of.of,l).userData.tris})),here:!gone,life};};
 return[at(S.at,11,P[0],'dna.spool',true),at(PL.dna.reader.at,14,P[2],'dna.reader',true),at([12,-1,-40],2.2,P[1],'dna.chain',true)];
 },
 load:(Z,P)=>[{family:'dry',share:Math.min(.75,.75*Math.pow(10,-6.7-Z)),over:1.6,ops:D3.ops(P[0].meshes[1].material).f}],
 });
};
yield;const HELIX_FROM=-277,HELIX_FIRST=-273,HELIX_LETTERS=['#74a898','#c98a92','#d8b077','#8f9cc8'],HELIX_PHOSPHATE='#d59c74';
yield;const HELIX_ATOMS=[182,325],HELIX_NEAR=[-10,10],HELIX_LATER=152;
const _hv=v=>'vec3('+v.map(x=>x.toFixed(4)).join(', ')+')';
yield;const HELIX_MOVE=`#define DNA_REST 0.4
${DNA_HEAD}attribute vec3 aFrom; attribute vec2 aFromN; uniform highp sampler2D uWay; uniform float uWayN, uAtoms; uniform vec3 uBondN, uBondC; uniform mat4 uLetter; uniform vec2 uTape;
${TAPE_LIT}vec4 helixIn(float i, float r) { return texture2D(uWay, vec2((floor(i) + 0.5) / uWayN, (r + 0.5) / 3.0)); }
vec4 helixAt(float x, float r) { return mix(helixIn(x, r), helixIn(x + 1.0, r), fract(x)); }


void helixCarved(vec3 c0, vec3 n, float open) {
{ vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }
float o = smoothstep(0.05, 0.95, vBake.x), r = 1.0 - step(0.5, vKind.x); vec3 c = min(vCol.rgb, vec3(0.9));
vCol.rgb *= mix(mix(c * 0.3 + 0.5, vec3(0.66, 0.46, 0.36), r), vec3(1.0), o) * mix(1.0, 0.86, uMed.w); vBake.x = 0.2 + 0.8 * vBake.x; vBake.y = open * (0.45 + 0.55 * o); vKind.y = 0.0; dnaEdge(c0, n);
}
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float s0 = at.w, c = floor(vUv.y * 42.0), disc = uAtoms * step(1.5, c), x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0), e = helixIn(x + 0.5, 2.0).w, on = step(e, -0.5), lit = 0.0, mo, size = 0.0, base = step(1.5, vKind.x), j = floor(c * 0.5 - disc), i = c - 2.0 * (disc + j), w = 0.5983986 * j, k = helixIn(s0 + j - ${HELIX_FROM.toFixed(1)} + 0.5, 1.0).w, two = mod(k, 2.0);
vec3 f = d3Place(aFrom), fn = d3Oct(aFromN), col = aCol.rgb * aCol.rgb, open = n, rim = n; vBake.x = aBake.x; vBake.y = aBake.y;
at = vec4(0.0, 0.0, 0.0, 1.0);
if (uAtoms > 0.5) {

vec3 o = helixAt(s0 - ${HELIX_FROM.toFixed(1)} + (1.0 - base) * (2.0 * vUv.x - 0.5), 0.0).xyz / uNm - ${_hv(DNA_SEAT)}; mo = smoothstep(${HELIX_ATOMS[0].toFixed(1)}, ${HELIX_ATOMS[1].toFixed(1)}, ${(2.2*370*Math.hypot(...DNA_SEAT)).toFixed(2)} / (uNm * length(o)));
open = d3Oct(vKind.zw * vec2(1.0 / 127.5, 2.0) - 1.0); rim = n;

if (disc > 0.5) { rim.xy = normalize(n.xy); size = aFromN.x * 0.25; p.xy -= rim.xy * size; size *= mo; vBake.z = 1.0; }

float lone = base * step(0.002, vUv.x) * (i < 0.5 ? step(k, 1.5) : step(1.5, k)); vec3 bond = i < 0.5 ? uBondN : uBondC; p -= bond * (0.3 * vUv.x * lone); n = normalize(n + bond * (2.5 * lone)); size *= 1.0 - step(0.1, vUv.x) * lone; rim.z = 0.02 + base * (0.012 + 0.045 * step(0.002, vUv.x));
vBake.x = mix(aBake.y, aBake.x, mo); vBake.y = 1.0; col = mix(mix(base > 0.5 ? vec3(1.0) : ${_hv(D3.lin(DNA_CREAM))}, col, mo), ${_hv(D3.lin(HELIX_PHOSPHATE))}, vKind.y * mo * mo); vKind.zw = vec2(0.0);
p = mix(f, p, mo); n = normalize(mix(fn, n, mo) + vec3(1e-5));
if (base * two > 0.5) { p.yz = -p.yz; n.yz = -n.yz; open.yz = -open.yz; i = 1.0 - i; }
} else { mo = uMorph * smoothstep(0.0, 0.2, iWin.x - uZ); p = mix(f, p, mo); n = normalize(mix(fn, n, mo) + vec3(1e-5)); }
if (base > 0.5) {
k = mix(k, k + 1.0 - 2.0 * two, i); if (uAtoms < 0.5) { p.xy += vec2(-sin(w), cos(w)) * (0.4 * mod(k, 2.0) * vUv.x * (1.0 - 2.0 * i)); col = vec3(1.0); }
col *= mix(DNA_UNREAD, uLetter[int(k + 0.5)].rgb, uSpelt);

k = uTape.x - s0 - j; lit = tapeOn(k, s0 + j) * (0.36 + 1.8 * uTape.y * exp2(-0.9 * max(k, 0.0))) * (1.0 - 0.6 * i);
}
vCol.rgb = col; x = clamp(s0 + p.z / 0.34 - ${HELIX_FROM.toFixed(1)}, 0.0, uWayN - 2.0); x = mix(e, x, on);
vec4 a = helixAt(x, 0.0), b = helixAt(x, 1.0); vec3 T = normalize(helixAt(x, 2.0).xyz), N = normalize(b.xyz - T * dot(b.xyz, T)), B = cross(T, N);
on *= 1.0 - smoothstep(0.72, 1.0, length(dnaAt(a.xyz)) / uAir.z);

float t = a.w + 0.5983986 * mod(s0 - ${HELIX_FIRST.toFixed(1)}, 21.0), cw = cos(t), sw = sin(t); mat3 F = mat3(N * cw + B * sw, B * cw - N * sw, T); p = a.xyz + F * vec3(p.xy * on, 0.0); n = F * n;
if (uAtoms > 0.5) {

mat3 M = mat3(uDraw); vec3 E = normalize((uEyeC - dnaAt(p)) * M), X = normalize(vec3(E.z, 1e-4, -E.x)), Y = cross(E, X);
if (disc > 0.5) { n = normalize((X * rim.x + Y * rim.y) * 0.98 + E * 0.2); p += (X * rim.x + Y * rim.y) * (size * on) - E * rim.z; vBake.x = clamp(vBake.x + mo * aBake.z * dot(n, F * open), 0.0, 1.0); }
else n = normalize(n + E * (mo * max(0.2 - dot(n, E), 0.0)));
float d = 0.75 - vBake.x; vBake.y = mix(1.0, smoothstep(d - 0.4, d + 0.4, dot(dnaWay(F * open), uKey)), mo);
}
vec3 c0 = dnaAt(p); helixCarved(c0, n, vBake.y); dnaAirs(p, c0, 1.0); dnaTone(vec3(0.0), vAir.z); vGlow += col * lit; dnaPulls(p, c0);

if (uAtoms < 0.5 && base > 0.5 && iWin.x - uZ < uSwapW) { mat3 M = mat3(uDraw); p += ((dnaAt(p) - uEyeC) * M) * (0.0062 / dot(M[0], M[0])); }
}`;
yield;const HELIX_BODY=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = clamp(s.alb + vDusk, 0.03, 0.9); s.ao = clamp(s.ao, 0.2, 1.0); s.sun = clamp(s.sun, 0.0, 1.0); ${DNA_GO} s.glow = max(s.glow, 0.0); }`;
SETS.helix=function(K){
 const wide=Z=>dnaPx([0,0,0],2.2,Z),rows=()=>{
 const A=FORMS.anchor('dna.way'),n=A.length/8,d=new Float32Array(12*n),at=(i,k)=>A[8*Math.min(n-1,Math.max(0,i))+k],end=i=>{for(let j=1;j<n;j++)for(const k of[i-j,i+j])if(k>=0&&k<n&&at(k,7)>3)return k;return 0;};
 for(let i=0;i<n;i++){const k=at(i,7);d.set([at(i,0),at(i,1),at(i,2),at(i,6)],4*i);d.set([at(i,3),at(i,4),at(i,5),k%4],4*(n+i));d.set([0,1,2].map(e=>at(i+1,e)-at(i-1,e)).concat(k>3?-1:end(i)),4*(2*n+i));}
 const t=new THREE.DataTexture(d,n,3,THREE.RGBAFormat,THREE.FloatType);t.name='dna.way';t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
 };
 return dnaSet(K,'helix',{
 parts:()=>[function*(){
 const U={uTape:TAPE_U,uWay:{value:rows()},uWayN:{value:FORMS.anchor('dna.way').length/8},uLetter:{value:new THREE.Matrix4().fromArray(HELIX_LETTERS.flatMap(h=>[...D3.lin(h),1]))}},P=FORMS.stats('dna.turn').px,Q=FORMS.stats('dna.letter').px;yield;
 const bond=k=>new THREE.Vector3(...FORMS.anchor('dna.bonds').slice(k,k+3)),mat=uAtoms=>(l,geo)=>dnaMat(geo,'dry',HELIX_MOVE,HELIX_BODY,{...U,uAtoms:{value:uAtoms},uBondN:{value:bond(0)},uBondC:{value:bond(3)}},null,{morph:false});
 const W=FORMS.crowd('dna.turns'),E=FORMS.crowd('dna.letters'),at=(c,i)=>[c.pos[4*i],c.pos[4*i+1],c.pos[4*i+2]],kind=s=>(s<-130?6:s<50?1:s<180?7:s<PL.dna.reader.middle?2:s<FORMS.anchor('dna.tail')[0]?4:5),last=Q.length-1;
 const own=new Map(),piece=s=>Math.floor((s-HELIX_FIRST)/21+1e-6),of=i=>own.get(piece(E.pos[4*i+3]));for(let i=0;i<E.n;i++){if(i%2)yield;const k=piece(E.pos[4*i+3]);own.set(k,Math.max(own.has(k)?own.get(k):-99,dnaFrom(at(E,i),2.2,Q[last])));}
 for(const[k,z]of own)if(z<-8.3)own.delete(k);
 const letters=yield*dnaCrowd('dna.letters',{size:2.2,r:4,order:.05,over:1.1,all:true,may:i=>of(i)!==undefined,from:(i,l,p)=>(l===last?of(i):l?Math.min(of(i),dnaFrom(p,2.2,Q[l])):E.pos[4*i+3]>=HELIX_NEAR[0]&&E.pos[4*i+3]<=HELIX_NEAR[1]?of(i):-99),mat:mat(1)});yield;
 const turns=yield*dnaCrowd('dna.turns',{size:2.2,r:4,order:0,over:1.1,all:true,till:i=>{const z=own.get(piece(W.pos[4*i+3]));return z===undefined?-99:z;},from:(i,l,p)=>{const o=own.has(piece(W.pos[4*i+3]));return l===P.length-1?dnaCarved(kind(W.pos[4*i+3])):l?(o?-99:dnaFrom(p,2.2,HELIX_LATER)):o?dnaFrom(p,2.2,P[0]):-99;},mat:mat(0)});
 return{...turns,meshes:[...letters.meshes,...turns.meshes],geos:[...letters.geos,...turns.geos],at(Z){letters.at(Z);turns.at(Z);},counts(){const a=letters.counts(),b=turns.counts();return{draws:a.draws+b.draws,tris:a.tris+b.tris};}};
 }],
 models:(Z,P)=>{const px=wide(Z),one=(name,Q)=>({name,px,level:dnaLevel(px,Q,Q[Q.length-1]),levels:Q.map((q,l)=>({px:q,tris:FORMS.geo(name,l).userData.tris})),here:px>=Q[Q.length-1]}),T=one('dna.turn',P[0].P),Q=FORMS.stats('dna.letter').px,L=one('dna.letter',Q);if(!L.here)return[T];L.sooner=[Q[Q.length-1]/Q[0]];L.level=0;return[L];},
 load:(Z,P)=>[{family:'dry',share:Math.min(.3,.03*Math.pow(10,-7.5-Z)),over:1.4,ops:D3.ops(P[0].meshes[0].material).f}],
 });
};
yield;const AROUND=(()=>{const reliefs={},relief=name=>{if(reliefs[name])return reliefs[name];const t=FORMS.tex(name),im=t.image,a=new THREE.DataArrayTexture(new Uint8Array(im.data.buffer?im.data:im.data),im.width,im.height,1);a.format=THREE.RGBAFormat;a.type=THREE.UnsignedByteType;a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=4;a.name='form '+name;a.needsUpdate=true;return reliefs[name]=a;};const RED=[86,29,32].map(x=>D3.uncurve(x/255)),up=(a,b,z)=>{const x=Math.max(0,Math.min(1,(z-a)/(b-a)));return x*x*(3-2*x);};return{files:['around'],group:null,CYTO:[-5.50,-5.66],RED,dusk:Z=>.65*(DIVE.xr&&!DIVE.ar?up(-2.1,-2.6,Z):up(-4.32,-4.57,Z)),relief,build:()=>false,apply(){}};})();
yield;const MOL=(()=>{
 const files={},geos={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array},ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true]};
 function open(name){
 if(files[name])return files[name];const f=files[name]={ready:false,error:null},ask=()=>fetch(HOST.pkgUrl('inside','data/'+name+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});
 ask().catch(ask).then(b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;})
 .then(ab=>{const n=new DataView(ab).getUint32(4,true);f.head=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n)));f.base=Math.ceil((8+n)/4)*4;f.ab=ab;f.ready=true;}).catch(e=>{f.error=new Error(`the molecules of '${name}' could not be read: ${e.message}`);});
 return f;
 }
 const prep=name=>{const f=open(name);if(f.error)throw f.error;return f.ready;},view=(f,[o,len,t])=>new TYPE[t](f.ab,f.base+o,len),arr=(name,k)=>view(files[name],files[name].head.arrays[k]),meta=name=>files[name].head.meta;
 const levels=(name,mesh)=>files[name].head.meshes[mesh].length;
 function geo(name,mesh,level=0){
 const k=name+'/'+mesh+'/'+level;if(geos[k])return geos[k];const f=files[name],l=f.head.meshes[mesh][level],g=geos[k]=new THREE.BufferGeometry();
 for(const a in l.arrays){const v=view(f,l.arrays[a]);if(a==='index')g.setIndex(new THREE.BufferAttribute(v,1));else if(ATTR[a])g.setAttribute(a,new THREE.BufferAttribute(v,ATTR[a][0],ATTR[a][1]));}
 g.userData={box:l.box,thickMax:1,tris:l.tris};g.name=k;return g;
 }
 const NIGH='c1.z = uNigh * (c1.z + c1.w) - c1.w;';
 const FACE='m.n = normalize(m.n + max(0.0, 0.25 - dot(m.n, V)) * V);';
 const HEAD='varying highp float vSink;',MOVE='vSink = tint.a; tint.a = 1.0; on = at.w > 0.0 ? 1.0 : 0.0;',BODY=FACE+'m.open *= 1.0 - 0.55 * vSink; m.sun *= 1.0 - 0.80 * vSink; m.col *= 1.0 - 0.45 * vSink;';
 function crowd(set,geo,n,o={}){
 const g=FX.inst(geo,n);g.userData=geo.userData;const e=new THREE.Mesh(g,FX.solid(set,Object.assign({geo:g,rough:.6,coat:.06,thin:.25,wrap:.25,near:.78,head:HEAD,move:MOVE,body:BODY},o)));e.frustumCulled=false;e.at={iPos:g.attributes.iPos.array,iQuat:g.attributes.iQuat.array,iTint:g.attributes.iTint.array};
 e.sent=n=>{g.instanceCount=n;e.visible=n>0;for(const k of['iPos','iQuat','iTint'])g.attributes[k].needsUpdate=true;return e;};return e;
 }
 const spots=(g,P)=>(k,v)=>{g.updateWorldMatrix(true,false);return v.set(P[k][0],P[k][1],P[k][2]).applyMatrix4(g.matrixWorld);};
 return{open,prep,arr,meta,geo,levels,crowd,NIGH,FACE,spots};
})();
yield;const molGeneSet=(()=>{
 const SEQ='CTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCACGTAAGAAATCCATTTTTCTATTGTTCAACTTTTATTCTATTTTCCCAGTAAAATAAAGTTTTAGTAAACTCTGCATCTTTAAAGAATTATTTTGGCATTTATTTCTAAAATGGCATAGTATTTTGTATTTGTGAAGTCTTACAAGGTTATCTTATTAATAAAATTCAAACATCCTAGGTAAAAAAAAAAAAAGGTCAGAATTGTTTAGTGACTGTAATTTTCTTTTGCGCACTAAGGAAAGTGCAAAGTAACTTAGAGTGACTGAAACTTCACAGAATAGGGTTGAAGATTGAATTCATAACTATCCCAAAGACCTATCCATTGCACTATGCTTTATTTAAAAACCACAAAACCTGTGCT';
 const MOOD={top:'#0b1020',low:'#0b0c16',pool:'#1d2a48',size:1.1,up:.1};
 const PACE=1.7,GO=.75,HEAD=`
#ifdef attribute
uniform highp sampler2D uPath; uniform highp float uGo;
#endif
flat varying vec3 vBb; varying vec2 vPart;
`,MOVE=`
float wb0 = 1.0 - aBake.z, ph = vCol.a, wb = smoothstep(0.02, 0.5, wb0), wp = smoothstep(0.15, 0.8, ph) * (1.0 - wb), sz = at.w; int X = int(at.x + 0.5) * 2, Y = int(at.y + 0.5) * 3; vec3 P = vec3(0.0), N = vec3(0.0); vec2 li = vec2(0.0);
vec3 w3 = vec3(wb, 1.0 - wb - wp, wp), mid = vec3(0.0, 0.75, 0.0); p = mid + (p - mid) * sz;
for (int k = 0; k < 3; k++) { vec4 a0 = texelFetch(uPath, ivec2(X, Y + k), 0), b0 = texelFetch(uPath, ivec2(X + 1, Y + k), 0), a1 = texelFetch(uPath, ivec2(X + 2, Y + k), 0), b1 = texelFetch(uPath, ivec2(X + 3, Y + k), 0);
a1 *= dot(a0, a1) < 0.0 ? -1.0 : 1.0; vec4 qq = normalize(mix(a0, a1, uGo)); float w = w3[k], s0 = floor(b0.w * 0.5), s1 = floor(b1.w * 0.5); P += w * (fxTurn(qq, p) + mix(b0.xyz, b1.xyz, uGo)); N += w * fxTurn(qq, n); li += w * mix(vec2(b0.w - 2.0 * s0, s0 * 0.01), vec2(b1.w - 2.0 * s1, s1 * 0.01), uGo); }
p = P; n = normalize(N); float ao = mix(vBake.x, vBake.y, mix(q.x, q.y, uGo)); vBake.x = ao * li.x; vBake.y = li.y * mix(0.35, 1.0, ao); vBake.z = 0.5 * wb;
vec3 bb = tint.a < 0.25 ? vec3(0.80, 0.64, 0.42) : tint.a < 0.75 ? vec3(0.58, 0.52, 0.50) : vec3(0.86, 0.23, 0.07); vCol.rgb = tint.rgb; vBb = bb; vPart = vec2(wb, ph); vCol.a = mix(0.42, 0.5, wb); tint = vec4(1.0); on = sz > 0.01 ? 1.0 : 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0);`;
 const BODY=MOL.FACE+'m.col = mix(vBb * mix(vec3(1.0), vec3(0.86, 0.62, 0.42), smoothstep(0.35, 0.9, vPart.y)), m.col, smoothstep(0.38, 0.62, vPart.x));';
 const BASE={A:'#58b094',T:'#d66b78',G:'#e0a63c',C:'#6f86d6',U:'#d66b78'},MATE={A:'T',T:'A',G:'C',C:'G'};
 function*bits(K,o){
 const set=K.newSet('mol_gene'),L=o.TRIP.level(set,o.world),M=MOL.meta('mol_gene'),W=M.w,T=MOL.arr('mol_gene','path'),D0=M.d0,D1=M.d1,R1=M.r1,v1=v=>({value:v});FX.of(set).gain(1.05,.85,.6).fog(3.4,.10);
 const tex=new THREE.DataTexture(new Float32Array(T),2*W,9,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;tex.name='mol_gene/path';if(set.own)set.own(tex);yield;
 const uGo=v1(0),U={uPath:v1(tex),uGo},all=[],add=(e,name)=>{e.name=name;L.g.add(e);all.push(e);return e;};
 const E=[0,1,2].map(i=>{const e=add(MOL.crowd(set,MOL.geo('mol_gene','enzyme',i),1,{rough:.6}),'enzyme '+i);e.at.iPos.set([0,0,0,1]);e.at.iQuat.set([0,0,0,1]);e.at.iTint.set([255,255,255,0]);e.sent(1);return e;});yield;
 const KIND='ATGC',NL=[],most=2*(D1-D0+1)+R1-20;let mat=null;for(const l of[0,1,2])for(const k of KIND){const g0=MOL.geo('mol_gene','n'+k,l),g=FX.inst(g0,l?most:200);g.userData=g0.userData;mat=FX.solid(set,{geo:g,rough:.58,coat:.06,thin:.3,wrap:.25,near:.78,uniforms:U,head:HEAD,move:MOVE,body:BODY});const e=new THREE.Mesh(g,mat);e.frustumCulled=false;add(e,'letters '+k+l);NL.push({e,g,k,l,n:0});yield;}
 const C={},rgb=h=>FX.lin(h).map(v=>Math.round(255*Math.sqrt(v))),col=Object.fromEntries(Object.entries(BASE).map(([k,h])=>[k,rgb(h)])),place=(s,r)=>{const i=4*(2*W*(3*s)+2*(r-D0)+1);return[T[i],T[i+1],T[i+2]];};
 for(let s=0;s<3;s++){C[s]=[];for(let r=s===2?19:D0;r<=(s===2?R1:D1);r++){const p=place(s,r);C[s].push([r,p]);}}
 const at=Object.fromEntries(NL.map(q=>[q.k+q.l,q])),alone=(s,r)=>(s===2?(r>29||r<21?1:.3):s===1?(r>19&&r<31?1:0):r>17&&r<21?1:r>20&&r<30? .25:0);let was=null;const eye=new THREE.Vector3();
 function deal(step,reach,next){
 for(const q of NL)q.n=0;const len=SEQ.length;
 for(let s=0;s<3;s++)for(const[r,p]of C[s]){
 const far=Math.hypot(p[0]-eye.x,p[1]-eye.y,p[2]-eye.z),c=SEQ[((step+260-r)%len+len)%len],k=s===1?c:s===0?MATE[c]:c==='T'?'U':c,q=at[(k==='U'?'C':k)+(far<reach?0:far<next?1:2)],i=q.n;if(i>=q.g.instanceCount&&i>=q.g.attributes.iPos.count)continue;q.n++;const a=q.g.attributes;
 a.iPos.array.set([r-D0,s,0,1],4*i);a.iQuat.array.set([alone(s,r),alone(s,r+1),r,0],4*i);a.iTint.array.set([...col[k],s===0?0:s===1?128:255],4*i);
 }
 for(const q of NL){q.g.instanceCount=q.n;q.e.visible=q.n>0;for(const k of['iPos','iQuat','iTint'])q.g.attributes[k].needsUpdate=true;}
 }
 yield;const ease=x=>(x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10));
 return Object.assign(set,{mood:MOOD,params:{},anchors:{},labels:[],spot:MOL.spots(L.g,{dna:place(1,37),rna:place(2,37),enzyme:M.name}),all,
 update(S){
 L.put(S);const lw=L.lw,t=FX.u.uT.value,step=Math.floor(t/PACE),unit=Math.pow(10,lw+9),reach=unit>4.5?0:Math.min(5*unit,12),next=unit>15?0:unit>4.5?3.9*unit:5.2*unit+9,key=step+'/'+Math.round(20*lw);uGo.value=ease((t/PACE-step)/GO);if(key!==was){was=key;o.eye(eye);deal(step,reach,next);}
 const k=unit<4.6?0:unit<26?1:2;E.forEach((e,i)=>{e.visible=i===k;});
 },
 });
 }
 return{prep:()=>MOL.prep('mol_gene'),bits,mood:MOOD};
})();
yield;const molFibreSet=(()=>{
 const FROM={spool:[.26,.10,.042,.0125,.0035],five:[.075,.034,.013,.0045]},MOST={spool:[1,8,20,260,260],five:[12,40,150,1700]},LAST={spool:[0,3,14,60,0],five:[6,20,60,500]},SIZE={spool:11,five:2};
 function*bits(K,o){
 const set=K.newSet('mol_fibre'),L=o.TRIP.level(set,o.world),eye=new THREE.Vector3(),all=[];FX.of(set).gain(1.05,.85,.6).fog(3.4,.10);
 const kind={};for(const k of['spool','five']){
 const A=MOL.arr('mol_fibre',k+'s'),n=A.length/8,q={A,n,d:new Float32Array(n),order:Array.from({length:n},(_,i)=>i),e:[]};kind[k]=q;yield;
 for(let l=0;l<FROM[k].length;l++){const e=MOL.crowd(set,k==='spool'&&l===4?MOL.geo('mol_nuc','puck',0):MOL.geo('mol_fibre',k,l),Math.min(n,MOST[k][l]),{});e.name=k+' '+l;e.sent(0);L.g.add(e);all.push(e);q.e.push(e);yield;}
 }
 let was=9,wx=9;const tone=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v);};
 function deal(unit){
 for(const k in kind){
 const{A,n,d,order,e}=kind[k],f=FROM[k],m=(unit<4.4?LAST:MOST)[k],c=f.map(()=>0);for(let i=0;i<n;i++){const x=A[8*i]-eye.x,y=A[8*i+1]-eye.y,z=A[8*i+2]-eye.z;d[i]=SIZE[k]/Math.sqrt(x*x+y*y+z*z);}order.sort((a,b)=>d[b]-d[a]);let l=0;
 for(const i of order){while(l<f.length&&(d[i]<f[l]||c[l]>=m[l]))l++;if(l>=f.length)break;const a=e[l].at,j=c[l]++;a.iPos.set([A[8*i],A[8*i+1],A[8*i+2],1],4*j);a.iQuat.set(A.subarray(8*i+3,8*i+7),4*j);const t=236+19*tone(i);a.iTint.set([t,t,t,Math.round(255*A[8*i+7])],4*j);}
 e.forEach((x,l)=>x.sent(c[l]));
 }
 }
 yield;return Object.assign(set,{mood:molGeneSet.mood,params:{},anchors:{},labels:[],spot:MOL.spots(L.g,{spool:MOL.meta('mol_fibre').name}),all,
 update(S){L.put(S);set.mood=molNucSet.mood(L.lw);const unit=Math.pow(10,L.lw+9);o.eye(eye);const x=eye.x/unit;if(Math.abs(L.lw-was)>.02||Math.abs(x-wx)>.05){was=L.lw;wx=x;deal(unit);}},
 });
 }
 return{prep:()=>MOL.prep('mol_fibre')&MOL.prep('mol_nuc')?true:false,bits};
})();
yield;const molNucSet=(()=>{
 const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},ln=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
 const HEAD=`varying highp vec3 vM; varying vec3 vL; uniform highp vec4 uWin, uBall; uniform highp float uOpen;`,FHEAD='uniform sampler2D uTile; uniform highp float uWide, uDim, uCream; uniform highp vec4 uGlow; uniform mat3 uTurn;';
 const MOVE=`if (uWin.w > 0.5) { highp vec3 A = uWin.xyz, D; highp float R; highp float l = length(p); if (l > 9000.0) { highp float a = (l - 10000.0) * ${(Math.PI/600).toFixed(8)}, w = uOpen - ${(28/4000).toFixed(6)} * sin(a); highp vec3 B = p / l; D = A * cos(w) + B * sin(w); n = D * cos(a) - (B * cos(w) - A * sin(w)) * sin(a); R = uBall.w + 21.0 * cos(a); }
else { D = p - uBall.xyz; R = length(D); D /= R; float s = dot(n, D) < 0.0 ? -1.0 : 1.0; highp float c = dot(D, A); if (c > cos(uOpen)) D = A * cos(uOpen) + normalize(D - c * A + vec3(1e-5, 0.0, 0.0)) * sin(uOpen); n = D * s; } p = uBall.xyz + D * R; } vM = p; vL = n;`;
 const BODY=`
m.col *= uDim * (1.0 + uGlow.rgb * exp2(-dot(vM, vM) * uGlow.w)); vec3 L = normalize(vL), a = normalize(cross(dFdx(vM), dFdy(vM))); a = normalize(a * (dot(a, L) < 0.0 ? -1.0 : 1.0) + 0.35 * L); a *= a; a *= a; a /= a.x + a.y + a.z; highp vec3 s = vM * uWide;
vec4 tx = texture2D(uTile, vec2(0.8 * s.y + 0.6 * s.z, 0.8 * s.z - 0.6 * s.y)), ty = texture2D(uTile, vec2(0.28 * s.x + 0.96 * s.z, 0.28 * s.z - 0.96 * s.x)), tz = texture2D(uTile, vec2(0.6 * s.x + 0.8 * s.y, 0.6 * s.y - 0.8 * s.x));
vec2 x = (tx.xy - 0.5) * a.x, y = (ty.xy - 0.5) * a.y, z = (tz.xy - 0.5) * a.z, t = tx.zw * a.x + ty.zw * a.y + tz.zw * a.z;
m.n = uTurn * normalize(L * 0.55 + (0.3 + 1.2 * uCream) * (x.x * vec3(0.0, 0.8, 0.6) + x.y * vec3(0.0, -0.6, 0.8) + y.x * vec3(0.28, 0.0, 0.96) + y.y * vec3(-0.96, 0.0, 0.28) + z.x * vec3(0.6, 0.8, 0.0) + z.y * vec3(-0.8, 0.6, 0.0)));
m.col = mix(m.col * (0.9 + t.y), vec3(0.66, 0.55, 0.42) * uDim, smoothstep(0.15, 0.75, t.y) * 0.75 * uCream); t.x = mix(1.0, t.x, 0.35 + 0.65 * uCream); m.open *= t.x; m.sun *= smoothstep(0.10, 0.65, t.x);`;
 const MOODS=Array.from({length:21},(_,i)=>{const a={top:'#020208',low:'#583682',pool:'#4c2f6c',size:1,up:-.08},b=molGeneSet.mood,x=i/20,h=(p,q)=>'#'+[1,3,5].map(j=>Math.round(parseInt(p.slice(j,j+2),16)*(1-x)+parseInt(q.slice(j,j+2),16)*x).toString(16).padStart(2,'0')).join('');return{top:h(a.top,b.top),low:h(a.low,b.low),pool:h(a.pool,b.pool),size:a.size+(b.size-a.size)*x,up:a.up+(b.up-a.up)*x};});
 const mood=lw=>MOODS[Math.round(20*sm(-6.3,-6.8,lw))];
 function*bits(K,o){
 const set=K.newSet('mol_nuc'),L=o.TRIP.level(set,o.world),A=k=>MOL.arr('mol_nuc',k),f=FX.of(set).gain(1.15,1.0,.5),inn=new THREE.Group(),ball=new THREE.Group(),out=new THREE.Group(),all=[],M=MOL.meta('mol_nuc');L.g.add(inn,ball,out);
 const t=new THREE.DataTexture(new Uint8Array(A('tile')),M.side,M.side,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.name='mol_nuc/tile';if(set.own)set.own(t);yield;
 const v1=x=>({value:x}),own=(kind,wide,cream)=>({uTile,uTurn,uOpen,uBall,uGlow:kind?{value:new THREE.Vector4(0,0,0,1)}:uGlow,uDim:v1(1),uWide:v1(1/wide),uCream:v1(cream),uWin:{value:new THREE.Vector4(M.win[0],M.win[1],M.win[2],kind)}});
 const uTile=v1(t),uTurn=v1(new THREE.Matrix3()),uOpen=v1(0),uBall={value:new THREE.Vector4(...M.ball)},uGlow={value:new THREE.Vector4(0,0,0,1/9e4)},U=own(0,M.width,1),W=own(1,M.width*3.4,0),M4=new THREE.Matrix4();
 const skin=(name,g,U,o={})=>{const geo=MOL.geo('mol_nuc',name,0),e=new THREE.Mesh(geo,FX.solid(set,Object.assign({geo,rough:.7,coat:0,thin:0,wrap:.3,uniforms:U,head:HEAD,fhead:FHEAD,move:MOVE,body:BODY},o)));e.frustumCulled=false;e.name=name;g.add(e);all.push(e);return e;};
 skin('skin',ball,W);yield;const mass=[];for(const k of['mass','mid','far','all']){const e=skin(k,inn,U);e.name='packed '+k;mass.push(e);yield;}
 const many=(name,k,g,tint,w=7,l=0,from=0,to=1e9,o={})=>{const p=A(k).subarray(w*from,Math.min(A(k).length,w*to)),n=p.length/w,e=MOL.crowd(set,MOL.geo('mol_nuc',name,l),n,o);for(let i=0;i<n;i++){const o=w*i;e.at.iPos.set([p[o],p[o+1],p[o+2],w>7?p[o+7]:1],4*i);e.at.iQuat.set(p.subarray(o+3,o+7),4*i);e.at.iTint.set(tint(i),4*i);}e.sent(n);e.most=n;e.name=name;g.add(e);all.push(e);return e;};
 const tone=(i,a)=>{const v=Math.sin(i*78.233)*43758.5453,k=1-a*(v-Math.floor(v));return[255*k,250*k,255*k,40];},puck=i=>{const c=tone(i,.3);c[3]=60;return c;},plain=()=>[255,255,255,0];
 const loose=[many('puck','pucks',inn,puck,7,0,0,24),many('puck','pucks',inn,puck,7,1,24,330),many('puck','pucks',inn,puck,7,2,330),many('cord','cords',inn,()=>[255,255,255,70],8),many('puck','pucks',inn,puck,7,2)],far=(k,w)=>{const p=A(k),d=new Float32Array(p.length/w);for(let i=0;i<d.length;i++)d[i]=Math.hypot(p[w*i],p[w*i+1],p[w*i+2]);return d;},drums=far('pucks',7),links=far('cords',8);yield;
 const gates=[many('gate','gates',ball,plain,7,0,0,56),many('gate','gates',ball,plain,7,1,56,M.stay),many('gate','gates',ball,plain,7,1)],when=A('when');yield;
 const air={uFogK:{value:new THREE.Vector4(0,9,1,0)}},dusk=i=>{const c=tone(i,.25),at=A('mito'),d=Math.hypot(at[7*i],at[7*i+1],at[7*i+2]);c[3]=235*sm(5e3,1.8e4,d);return c;},sky=[many('mito','mito',out,dusk,7,0,0,3,{uniforms:air}),many('mito','mito',out,i=>dusk(i+3),7,1,3,9,{uniforms:air}),many('mito','mito',out,i=>dusk(i+9),7,2,9,1e9,{uniforms:air})];yield;
 {const g=MOL.geo('mol_nuc','tubes',0),e=MOL.crowd(set,g,1,{uniforms:air});e.at.iPos.set([0,0,0,1]);e.at.iQuat.set([0,0,0,1]);e.at.iTint.set([255,255,255,130]);e.sent(1);e.name='tubes';out.add(e);all.push(e);}yield;
 return Object.assign(set,{mood:MOODS[0],params:{},anchors:{},labels:[],all,spot:MOL.spots(L.g,{chr4:M.chr4,skin:M.skin}),
 update(S){
 L.put(S);const lw=L.lw;set.mood=mood(lw);const w=M.win[3]*sm(-5.16,-5.62,lw);f.uMelt.value=1;uOpen.value=w;
 const k=sm(-6.2,-6.55,lw)*(1-sm(-7.0,-7.4,lw)),h=3.0-.8*k+3*sm(-6.35,-5.9,lw),d=.13+.06*k-.08*sm(-6.35,-5.9,lw)+.25*sm(-7.45,-7.95,lw),R=(h+3.2/d+3.7)*Math.pow(10,lw+9),c=lw>(o.xr()?-5.9:-5.76);f.fog(h,d);
 ['mass','mid','far'].forEach((n,i)=>{const s=M.shells[n];let q=0;while(q<s.length&&s[q][0]<R)q++;mass[i].visible=!c&&q>0;mass[i].geometry.setDrawRange(0,q<s.length?3*s[q][1]:Infinity);});mass[3].visible=c;
 ball.visible=lw>-7.06;inn.visible=w>.02&&(c||M.shells.mass[0][0]<R);
 {let n=0;while(n<when.length&&when[n]>w+.028)n++;const near=lw<-5.76;gates[2].geometry.instanceCount=M.stay+n;gates.forEach((e,i)=>{e.visible=lw<-4.75&&lw>-6.42&&near===(i<2);});}
 {const n=Math.round(drums.length*sm(-6.04,-6.32,lw)*(1-.7*sm(-6.6,-6.95,lw))*(1-sm(-7.35,-7.75,lw))),R=n&&n<drums.length?drums[n-1]-10:1e9;let l=n?links.length:0;while(l&&links[l-1]>R)l--;[n,n-24,n-330,l,n].forEach((c,i)=>{const e=loose[i];c=Math.max(0,Math.min(e.most,c));e.geometry.instanceCount=c;e.visible=c>0&&(i===3||(i>3)===(lw>-6.33));});}
 const over=o.xr()?sm(-5.95,-6.11,lw)*(1-sm(-6.28,-6.46,lw)):0;out.visible=over>0;{const n=5*over;air.uFogK.value.set(n,.11*over+Math.pow(-Math.log2(Math.max(over,.001)),2/3)/(6.5-n),1,0);}
 uTurn.value.setFromMatrix4(M4.makeRotationFromQuaternion(o.turn));
 const g=sm(-5.5,-6.0,lw)*(1-sm(-6.8,-7.25,lw));U.uDim.value=.92-.36*k-.22*g;U.uCream.value=1-.55*sm(-6.5,-5.9,lw);W.uDim.value=1-.45*sm(-6.2,-6.6,lw);uGlow.value.set(2.3*g,1.5*g,.7*g,1/Math.pow(300+230*ln(-6.5,-5.9,lw),2));
 {const o=1-sm(-6.55,-7.0,lw);f.gain(1.15+.25*o,1-.45*o,.5);}
 },
 });
 }
 return{prep:()=>MOL.prep('mol_nuc'),bits,mood,BALL:[-1900,-2400,0]};
})();
yield;const PLATES=(()=>{
 const TYPE={u8:Uint8Array,s16:Int16Array,i16:Int16Array,u16:Uint16Array};
 function open(file,say){
 const f={ready:false,error:null,pics:{}},ask=()=>fetch(HOST.pkgUrl('inside','data/'+file+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();});
 ask().catch(ask).then(b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}).then(ab=>{
 const d=new DataView(ab),n=d.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,n))),base=Math.ceil((8+n)/4)*4;f.meta=H.meta;f.arr=k=>{const[o,len,t]=H.arrays[k];return new TYPE[t](ab,base+o,len);};
 return Promise.all(Object.entries(H.images).map(([k,[o,len,mime]])=>createImageBitmap(new Blob([new Uint8Array(ab,base+o,len)],{type:mime}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(b=>{f.pics[k]=b;})));
 }).then(()=>{f.ready=true;}).catch(e=>{f.error=new Error(`${say} could not be read: ${e.message}`);});
 return f;
 }
 const VERT=`
uniform highp mat3 uBk, uBp, uBc; uniform highp vec4 uK, uOwn, uLv; uniform highp vec2 uHi; uniform highp float uWc; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT; varying float vPit;
FX_HEAD
void main() {
highp vec3 q = vec3((position.x - 0.5) * uK.x, (0.5 - position.y) * uK.x, uHi.x + uHi.y * position.z), T = uBk * q; vUv = position.xy; vPit = 0.0;
if (uOwn.z > 0.0) { highp vec2 o = (T.xz - uOwn.xy) / uOwn.zw; vPit = 1.0 - smoothstep(0.80, 1.10, dot(o, o)); T.y -= 34.0 * vPit; }
CUT_START
vT = T;
highp vec3 b = T * uBp; vUp = vec2(b.x / uK.y + 0.5, 0.5 - b.y / uK.y); b = T * uBc; vUc = vec2(b.x, b.y) / uWc; CUT_UNDER
CUT_MOVE
mat4 W = uSI * modelMatrix; highp vec3 P = (W * vec4(T, 1.0)).xyz; vV = fxEye() - P;
vec4 c1 = fxClip(P); CUT_NIGH gl_Position = c1;
}
`;
 const FRAG=`
uniform sampler2D uCk, uCp, uNk, uNp; uniform highp mat3 uBk, uBp, uTurn; uniform highp vec4 uK, uLv, uSee; uniform vec4 uHaze; uniform highp vec3 uCalm; uniform float uAir; varying highp vec2 vUv, vUp, vUc; varying highp vec3 vV, vT; varying float vPit;
FX_HEAD
CUT_HEAD

vec3 soft(sampler2D s, highp vec2 uv, vec3 a, float l, float k) { vec3 m = textureLod(s, uv, l).rgb; return mix(a, m, k * (1.0 - smoothstep(0.17, 0.32, distance(a, m)))); }

vec3 air(vec3 V) {
if (uAir < 0.001) return uHaze.rgb;
vec3 l = -(V * uTurn); float a = l.y + 0.12 * l.x + 0.045 * sin(l.x * 3.4 + 0.6), b = l.y - 0.30 * l.x - 0.02 + 0.05 * sin(l.x * 2.3 + 2.4), q = smoothstep(0.42, 0.86, b), r = (a - 0.30) / 0.11, s = l.x + 0.8, t = l.y - 0.10;
vec3 c = mix(vec3(0.300, 0.120, 0.089), vec3(0.128, 0.040, 0.034), smoothstep(0.10, 0.34, a)) + vec3(0.060, 0.022, 0.017) * exp(-r * r);
c = mix(c, vec3(0.062, 0.018, 0.016), q) + vec3(0.29, 0.155, 0.108) * (exp(-2.6 * s * s - 9.0 * t * t) * (1.0 - 0.6 * q));
return mix(uHaze.rgb, c * (0.985 + 0.03 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))), uAir);
}
vec3 nor(vec3 t) { vec2 n = t.xy * 2.0 - 1.0; return vec3(n, sqrt(max(1.0 - dot(n, n), 0.03))); }
void main() {
CUT_OPEN
vec2 u = abs(vUv - 0.5) * 2.0;
CUT_HOLES
float e = max(u.x, u.y) + 0.018 * sin(vUv.x * 61.0 + 2.0 * sin(vUv.y * 37.0)) * sin(vUv.y * 53.0), w = uLv.z > 0.5 ? 1.0 : (1.0 - smoothstep(CUT_FADE, 0.975, e)) * uK.z;
highp float d = length(vV); vec3 V = vV / d; float calm = 0.0; if (uCalm.z > 0.0) calm = 0.65 * (1.0 - smoothstep(8.0, 24.0, uCalm.z / d * max(0.2, abs(dot(V, normalize(uTurn * uBk[2]))))));
vec3 c = vec3(0.0), n = vec3(0.0); float g = 0.0;
if (uLv.z > 0.5) {
vec2 o = max(abs(vUp - 0.5) - 0.5, 0.0); float l = 4.5 + 6.0 * max(o.x, o.y); c = CUT_PLAIN; g = 0.8 * textureLod(uNp, vUp, l).b; n = vec3(vT.x, uLv.z, vT.z - uSee.z);
} else if (w > 0.002) { vec3 a = texture2D(uCk, vUv).rgb, t = texture2D(uNk, vUv).rgb; if (calm > 0.01 && uCalm.x > 0.0) { a = soft(uCk, vUv, a, uCalm.x, calm); t = mix(t, textureLod(uNk, vUv, uCalm.x).rgb, calm); } c = a * w; n = (uBk * nor(t)) * w; g = t.b * w; }
if (w < 0.998) { vec3 a = texture2D(uCp, vUp).rgb, t = texture2D(uNp, vUp).rgb; if (calm > 0.01 && uCalm.y > 0.0) { a = soft(uCp, vUp, a, uCalm.y, calm); t = mix(t, textureLod(uNp, vUp, uCalm.y).rgb, calm); } c += a * (1.0 - w); n += (uBp * nor(t)) * (1.0 - w); g += t.b * (1.0 - w); }
CUT_MASK
vec3 N = normalize(uTurn * n); c *= c * 1.55; if (vPit > 0.0) { c = mix(c, mix(vec3(0.150, 0.042, 0.026), vec3(0.030, 0.0062, 0.0048), smoothstep(0.05, 0.85, vPit)), smoothstep(0.0, 0.08, vPit)); g *= 1.0 - vPit; }
CUT_LIP
float nv = clamp(dot(N, V), 0.0, 1.0), f = 0.03 + 0.5 * exp2(-9.28 * nv); vec3 H = normalize(uKey + V), R = 2.0 * dot(N, V) * N - V; float s = clamp(dot(N, H), 0.0, 1.0), wet = g * g;

vec3 sh = uKeyC * (wet * uLv.w * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, air(V), far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length((uSee.w > 0.5 ? vT.xy : vT.xz) - vec2(0.0, uSee.z)) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))));
}
`;
 const HOLES=`if (uLv.z > 0.5) { if (length(vT.xz - vec2(0.0, uLv.y)) < uLv.x) discard; }   // (the skin that goes on: open where the plates lie)
else if ((uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) || (uLv.y > 0.5 && max(u.x, u.y) > 0.93)) discard;   // (there lies the finer one)`;
 const frag=o=>{const e=o.open||{};return FRAG.replace('CUT_HOLES',()=>(o.holes?'':HOLES)).replace('CUT_FADE',(o.fade||.84).toFixed(2)).replace('CUT_PLAIN',()=>(o.skin&&o.skin.col?`vec3(${o.skin.col.map(x=>x.toFixed(4)).join(', ')})`:'textureLod(uCp, vUp, l).rgb')).replace('CUT_MASK',o.mask?`if (g < ${o.mask.toFixed(2)}) discard;`:'').replace('CUT_HEAD',()=>e.head||'').replace('CUT_OPEN',()=>e.first||'').replace('CUT_LIP',()=>e.last||'');};
 const nigh=(t,o)=>t.replace('CUT_NIGH',((o.open&&o.open.clip)||'')+(o.ride?o.ride.depth:'')).replace('CUT_UNDER',o.holes?'if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.487) T.y -= 0.008 * uWc;':'').replace('CUT_START',()=>(o.open&&o.open.start)||'').replace('CUT_MOVE',()=>(o.open&&o.open.move)||'').replace('FX_HEAD',()=>'FX_HEAD\n'+(o.ride?'uniform highp float uNigh;':'')+((o.open&&o.open.vhead)||'')),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 function*bits(K,set,L,F,o){
 const{THREE}=K,M=F.meta,P=M.plates,NN=M.net,v1=v=>({value:v}),D=Math.PI/180,stacks=o.stacks||[[0,P.length-1,3]],clear=new Set(o.clear||[0,1]);
 const tex=k=>{const t=new THREE.Texture(F.pics[k]);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.name=o.name+'/'+k;if(set.own)set.own(t);return t;};
 const net=step=>{const m=(NN-1)/step,I=new Uint32Array(m*m*6);let i=0;for(let y=0;y<m;y++)for(let x=0;x<m;x++){const a=(y*NN+x)*step,b=a+step,c=a+NN*step,d=c+step;I[i++]=a;I[i++]=c;I[i++]=b;I[i++]=b;I[i++]=c;I[i++]=d;}return new THREE.BufferAttribute(I,1);};
 const full=net(1);yield;const half=net(2);yield;const wide=net(4);yield;const L3=P.map(p=>{const e=p.tilt*D,a=(p.round||0)*D,c=Math.cos(e),s=Math.sin(e),g=Math.cos(a),h=Math.sin(a);return new THREE.Matrix3().set(g,-s*h,c*h,0,c,s,-h,-s*g,c*g);}),U={uTurn:v1(new THREE.Matrix3()),uHaze:v1(new THREE.Vector4(...(o.haze||[.034,.0085,.0065,3.3]))),uSee:v1(new THREE.Vector4(4e6,1e6,0,0)),uOwn:v1(new THREE.Vector4(0,0,0,0)),uAir:v1(0)};
 const C=[],N=[];for(const p of P){C.push(tex('c'+p.k));yield;N.push(tex('n'+p.k));yield;}
 const lod=i=>(o.calm?Math.max(0,Math.log2(1.4*o.calm*C[i].image.width/P[i].w)):0);
 const holed=function*(i,j,pos){
 const p=P[i],q=P[j],e=L3[i].elements,f=L3[j].elements,m=NN*NN,In=new Uint8Array(m),hi=(p.hi-p.lo)/65535;yield;
 for(let n=0;n<m;n++){const a=(pos[4*n]/65535-.5)*p.w,b=(.5-pos[4*n+1]/65535)*p.w,c=p.lo+hi*pos[4*n+2],x=e[0]*a+e[3]*b+e[6]*c,y=e[1]*a+e[4]*b+e[7]*c,z=e[2]*a+e[5]*b+e[8]*c;In[n]=Math.abs(f[0]*x+f[1]*y+f[2]*z)<.462*q.w&&Math.abs(f[3]*x+f[4]*y+f[5]*z)<.462*q.w?1:0;if(n%9000===8999)yield;}
 const L=[];for(const step of[1,2,4]){const I=new Uint16Array(((NN-1)/step)**2*6);let k=0;for(let y=0;y<NN-1;y+=step)for(let x=0;x<NN-1;x+=step){const a=y*NN+x,b=a+step,c=a+NN*step,d=c+step;if(In[a]&In[b]&In[c]&In[d])continue;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d;}L.push(new THREE.BufferAttribute(I.slice(0,k),1));yield;}
 return L;
 },lists=[];
 const all=[];for(const[first,last]of stacks)for(let i=first;i<=last;i++){
 const p=P[i],j=Math.max(i-1,first),kid=Math.min(i+1,last),g=new THREE.BufferGeometry(),h=F.arr('h'+p.k),pos=new Uint16Array(NN*NN*4);yield;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){run=(run+h[j])&65535;const up=y?pos[4*(j-NN)+2]:0,v=(run+up)&65535;pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=v;}}yield;
 g.setAttribute('position',new THREE.BufferAttribute(pos,4,true));if(o.holes&&kid>i)g.userData.lists=lists[i]=yield*holed(i,kid,pos);g.setIndex(i&1?half:full);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const u=Object.assign({uCk:v1(C[i]),uNk:v1(N[i]),uCp:v1(C[j]),uNp:v1(N[j]),uBk:v1(L3[i]),uBp:v1(L3[j]),uBc:v1(L3[kid]),uWc:v1(P[kid].w),uK:v1(new THREE.Vector4(p.w,P[j].w,1,0)),uHi:v1(new THREE.Vector2(p.lo,p.hi-p.lo)),uLv:v1(new THREE.Vector4(0,0,0,1)),uCalm:v1(new THREE.Vector3(lod(i),lod(j),0))},U,o.open&&o.open.uniforms,o.ride&&o.ride.uniforms);
 const m=FX.shader(set,'cut',nigh(VERT,o),frag(o),{},u);m.side=THREE.DoubleSide;m.blending=THREE.NormalBlending;m.transparent=clear.has(i);m.depthWrite=true;
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.visible=false;e.name=o.name+' '+p.k;e.renderOrder=clear.has(i)?1-i*.1:-i*.1;L.g.add(e);all[i]=e;yield;
 }
 let wall=null;if(o.wall){
 const t=new THREE.DataTexture(new Uint8Array([90,60,55,255]),1,1),q=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);for(const e of[t,q]){e.needsUpdate=true;if(set.own)set.own(e);}const g=new THREE.BufferGeometry(),I3=new THREE.Matrix3();g.setAttribute('position',new THREE.BufferAttribute(new Uint16Array([0,0,0,0,65535,0,0,0,0,65535,0,0,65535,65535,0,0]),4,true));g.setIndex([0,2,1,1,2,3]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const u=Object.assign({uCk:v1(t),uNk:v1(q),uCp:v1(t),uNp:v1(q),uBk:v1(I3),uBp:v1(I3),uBc:v1(I3),uWc:v1(1),uK:v1(new THREE.Vector4(1,1,1,0)),uHi:v1(new THREE.Vector2(0,0)),uLv:v1(new THREE.Vector4(0,0,0,0)),uCalm:v1(new THREE.Vector3(0,0,0))},U,o.open&&o.open.uniforms,o.ride&&o.ride.uniforms),m=FX.shader(set,'cut',nigh(VERT,o),frag(o),{},u);m.side=THREE.DoubleSide;m.blending=THREE.NormalBlending;m.transparent=false;m.depthWrite=true;
 wall=new THREE.Mesh(g,m);wall.frustumCulled=false;wall.visible=false;wall.name=o.name+' wall';wall.renderOrder=6;L.g.add(wall);yield;
 }
 let skin=null;if(o.skin){
 const n=41,w=o.skin.w,R=o.skin.r,r0=.25*R,pos=new Uint16Array(n*n*4),I=new Uint16Array((n-1)*(n-1)*6),g=new THREE.BufferGeometry(),lo=-w;let i=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=(x/(n-1)-.5)*w,Z=(y/(n-1)-.5)*w-o.skin.z,r=Math.hypot(X,Z),h=r<r0?r*r/(2*R):r0*r0/(2*R)+(r-r0)*r0/R,j=4*(y*n+x);pos[j]=Math.round(65535*x/(n-1));pos[j+1]=Math.round(65535*y/(n-1));pos[j+2]=Math.round(65535*(o.skin.top-h-lo)/(o.skin.top-lo));if(x<n-1&&y<n-1&&!(Math.max(Math.abs(X),Math.abs(X+w/(n-1)))<(o.skin.open||0)&&Math.max(Math.abs(Z),Math.abs(Z+w/(n-1)))<(o.skin.open||0))){const a=y*n+x;I[i++]=a;I[i++]=a+n;I[i++]=a+1;I[i++]=a+1;I[i++]=a+n;I[i++]=a+n+1;}}
 g.setAttribute('position',new THREE.BufferAttribute(pos,4,true));g.setIndex(new THREE.BufferAttribute(I.slice(0,i),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);if(!o.skin.col)for(const t of[C[0],N[0]])t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;yield;
 const up=new THREE.Matrix3().set(1,0,0,0,0,1,0,-1,0),u=Object.assign({uCk:v1(C[0]),uNk:v1(N[0]),uCp:v1(C[0]),uNp:v1(N[0]),uBk:v1(up),uBp:v1(L3[0]),uBc:v1(up),uWc:v1(1),uK:v1(new THREE.Vector4(w,P[0].w,1,0)),uHi:v1(new THREE.Vector2(lo,o.skin.top-lo)),uLv:v1(new THREE.Vector4(0,0,R,.5)),uCalm:v1(new THREE.Vector3(0,0,0))},U,o.open&&o.open.uniforms,o.ride&&o.ride.uniforms,{uSee:v1(new THREE.Vector4(4e6,1e6,o.skin.z,0))});
 const m=FX.shader(set,'cut',nigh(VERT,o),frag(o),{},u);m.side=THREE.DoubleSide;m.blending=THREE.NormalBlending;m.transparent=true;m.depthWrite=false;
 skin=new THREE.Mesh(g,m);skin.frustumCulled=false;skin.visible=false;skin.name=o.name+' skin';skin.renderOrder=.2;L.g.add(skin);yield;
 }
 const m4=new THREE.Matrix4(),on=[];let at=0,mixed=1;
 return{all,U,C,N,L3,on,skin,nets:[full,half,wide],
 wall,update(unit,glint=1,few=9,thrift=false){
 if(wall){const w=wall.material.uniforms;w.uK.value.x=300*unit;w.uHi.value.x=-26*unit;}
 for(const[first,last,round,calm,least]of stacks){
 let k=first;while(k<last&&P[k+1].w>unit*1.15)k++;
 const mix=k>first?sm(1.15,1.75,P[k].w/unit):1;if(first===0){at=k;mixed=mix;}
 for(let i=first;i<=last;i++){const e=all[i];e.visible=i<=k&&i>=k-Math.min(round,few)&&!(unit<least);if(!e.visible)continue;const u=e.material.uniforms;u.uLv.value.w=glint;if(o.calm)u.uCalm.value.z=1092*o.calm/unit;u.uK.value.z=i===k?mix:1;u.uLv.value.x=i<k?1:0;u.uLv.value.y=i===k&&k>first&&clear.has(i)&&unit>=5000?1:0;const few9=calm||(i===k&&(P[k].w>(o.lean||8)*unit||(thrift&&mix<1)))?1:i===k||(i===k-1&&mix<1)?0:i<k-2?2:1;e.geometry.setIndex(o.holes&&i<k?lists[i][few9]:[full,half,wide][few9]);}
 }
 L.g.updateMatrixWorld(true);m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld);U.uTurn.value.setFromMatrix4(m4);{const t=U.uTurn.value.elements,s=Math.hypot(t[0],t[1],t[2])||1;for(let i=0;i<9;i++)t[i]/=s;}
 return[at,mixed];
 },
 };
 }
 return{bits,nigh,sm,file:(name,say)=>{let F=null;return{get F(){return F;},prep(){F=F||open(name,say);if(F.error)throw F.error;return F.ready;}};}};
})();
yield;const lvCutSet=(()=>{
 const FILE=PLATES.file('lv_cut',"the liver's cut"),{nigh,sm}=PLATES;
 const REDV=`
attribute highp vec4 iA, iB; attribute highp vec3 iT, iU; attribute vec3 iN, iM; uniform highp float uFlow, uGrow; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float t = uFlow, t2 = t * t, t3 = t2 * t, k = 3.0 * t2 - 2.0 * t3; highp vec3 c = mix(iA.xyz, iB.xyz, k) + iT * (t3 - 2.0 * t2 + t) + iU * (t3 - t2), way = normalize(mix(iT, iU, t)), a = normalize(mix(iN, iM, t)), b = normalize(cross(a, way)), e = cross(b, a);
vec3 q = position; float r2 = dot(q.xz, q.xz); q.y += 0.16 * r2; q.x *= 0.95; highp float size = 3.75 * mix(iA.w, iB.w, k) * uGrow;
highp vec3 P = c + (b * q.x + a * q.y + e * q.z) * size; mat4 W = uSI * modelMatrix; mat3 T = mat3(W); vec3 n = normal - vec3(q.x, 0.0, q.z) * 0.30 * sign(normal.y) * 0.0;
vN = normalize(T * (b * n.x + a * n.y + e * n.z)); P = (W * vec4(P, 1.0)).xyz; vV = fxEye() - P; vC = vec2(sqrt(r2), iA.w);
vec4 c1 = fxClip(P); CUT_NIGH gl_Position = c1;
}
`,REDF=`
uniform vec4 uHaze; varying vec3 vN; varying highp vec3 vV; varying vec2 vC;
FX_HEAD
void main() {
highp float d = length(vV); vec3 V = vV / d, N = normalize(vN); float l = clamp(dot(N, uKey) * 0.62 + 0.38, 0.0, 1.0), up = 0.5 + 0.5 * N.y, thin = 1.0 - smoothstep(0.1, 0.75, vC.x), nv = clamp(dot(N, V), 0.0, 1.0);
vec3 c = vec3(0.235, 0.0085, 0.009) * (1.0 + 0.35 * thin) * (vec3(1.75, 1.35, 1.2) * l * l + vec3(0.36, 0.26, 0.25) * up) + vec3(0.10, 0.006, 0.006) * (1.0 - nv) * (1.0 - nv);
float s = clamp(dot(N, normalize(uKey + V)), 0.0, 1.0); c += uKeyC * (pow(s, 48.0) * 0.050 + pow(s, 9.0) * 0.012);
float x = max(d - uHaze.w, 0.0); c = mix(c, uHaze.rgb, 1.0 - exp2(-x * x * 0.020)); gl_FragColor = vec4(fxFin(c * uGain.w), uA);
}
`;
 const disc=()=>{const p=[],n=9;for(let i=0;i<n;i++){const a=Math.PI*(i/(n-1)-.5),r=Math.cos(a),q=r*r;p.push(new THREE.Vector2(Math.max(r,0),Math.sign(Math.sin(a))*2*Math.sqrt(Math.max(1-q,0))*(.0518+.50065*q-.2807*q*q)));}p[4].y=0;const g=new THREE.LatheGeometry(p,14);g.computeVertexNormals();return g;};
 const WINDOW={vhead:`uniform highp vec4 uRim, uLie[3]; varying highp float vRim;
highp float cutBow(highp vec2 p) { return SKIN9 - dot(p, p) / 170000.0 + 60.0 * sin(p.x / 5200.0 + 1.0) * sin(p.y / 6100.0); }
highp float cutLie(highp vec2 p) { p /= 20000.0; highp vec2 q = p * p; return dot(uLie[0], vec4(1.0, p, q.x)) + dot(uLie[1], vec4(p.x * p.y, q.y, q.x * p.x, q.x * p.y)) + dot(uLie[2].xy, vec2(p.x * q.y, q.y * p.y)); }`,
 start:`vRim = 1e5; if (uRim.x < 90.0) { highp vec2 a9 = pow(abs(T.xz) / OUT9.xy, vec2(OUT9.z)); highp float r9 = pow(a9.x + a9.y, 1.0 / OUT9.z); if (r9 > uRim.x) { T.xz *= uRim.x / r9; T.y = cutBow(T.xz); b9 = T * uBk; vUv = vec2(b9.x / uK.x + 0.5, 0.5 - b9.y / uK.x); vRim = 0.0; } else { highp float t9 = cutBow(T.xz); vRim = (uRim.x - r9) * OUT9.y; T.y = max(T.y, t9 - vRim * uRim.y); if (uRim.w > 0.5) T.y = t9; } }
T.y += cutLie(T.xz) * smoothstep(0.0, SKIN9, T.y);`,
 clip:'if (uRim.w > 1.5) c1.z = c1.w * 0.999999; else if (uRim.w > 0.5) c1 = fxClip(P + vV * 0.05);',
 head:'uniform highp vec4 uRim; varying highp float vRim;',last:'if (uRim.z > 0.0) { float r9 = vRim * 0.001; c *= mix(1.0, 0.45 + 0.55 * smoothstep(0.0, 1.8, r9), uRim.z); c = mix(c, vec3(0.235, 0.098, 0.066), uRim.z * smoothstep(0.17, 0.07, r9)); }'};
 function*bits(K,o){
 const{THREE}=K,set=K.newSet('lv_cut'),L=o.TRIP.level(set,o.world),F=FILE.F,M=F.meta,LAST=M.plates.length-1,v1=v=>({value:v}),RIM=new THREE.Vector4(99,60,0,0),LIE=M.lie.map(a=>[0,4,8].map(k=>new THREE.Vector4(...a.slice(k,k+4))));
 const num=t=>t.replace(/SKIN9/g,M.out[3].toFixed(1)).replace(/OUT9/g,`vec3(${M.out[0].toFixed(1)}, ${M.out[1].toFixed(1)}, ${M.out[2].toFixed(3)})`).replace('highp vec2 a9','highp vec3 b9; highp vec2 a9'),W9={uRim:v1(RIM),uLie:v1(LIE[0])};
 const Q=yield*PLATES.bits(K,set,L,F,{name:'lv_cut',ride:o.ride,calm:34,clear:[],holes:true,fade:.62,stacks:[[0,LAST,4]],skin:{r:85000,z:0,top:M.out[3],w:280000,open:M.out[0]*1.02,col:M.skin},open:{uniforms:W9,vhead:num(WINDOW.vhead),start:num(WINDOW.start),clip:WINDOW.clip,head:WINDOW.head,last:WINDOW.last}}),U=Q.U;U.uOwn.value.set(M.own[0],M.own[1],0,0);
 const lid=(()=>{const a=Q.all[0],g=new THREE.BufferGeometry();for(const k in a.geometry.attributes)g.setAttribute(k,a.geometry.attributes[k]);g.setIndex(Q.nets[2]);g.boundingSphere=a.geometry.boundingSphere;const n=a.material,m=new THREE.ShaderMaterial({name:n.name,defines:n.defines,uniforms:Object.assign({},n.uniforms,{uRim:v1(new THREE.Vector4(99,0,0,1))}),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader});m.toneMapped=false;set.mats.push(m);m.side=THREE.DoubleSide;m.blending=THREE.NormalBlending;m.transparent=false;m.colorWrite=false;m.depthWrite=true;m.depthFunc=THREE.AlwaysDepth;const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.visible=false;e.name='lv lid';L.g.add(e);return e;})();yield;
 Q.skin.material.uniforms.uRim=v1(new THREE.Vector4(99,0,0,0));
 const W=F.arr('ways'),nW=M.ways,G=new THREE.InstancedBufferGeometry(),d0=disc();G.setIndex(d0.index);G.setAttribute('position',d0.attributes.position);G.setAttribute('normal',d0.attributes.normal);G.instanceCount=nW;G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 {const A=[['iA',0,4,[.01,.01,.01,.001]],['iB',4,4,[.01,.01,.01,.001]],['iT',8,3,.001],['iU',11,3,.001],['iN',14,3,1e-4],['iM',17,3,1e-4]];for(const[name,at,n,k]of A){const a=new Float32Array(nW*n);for(let i=0;i<nW;i++)for(let q=0;q<n;q++)a[i*n+q]=W[i*20+at+q]*(k.length?k[q]:k);G.setAttribute(name,new THREE.InstancedBufferAttribute(a,n));yield;}}
 const R={uFlow:v1(0),uGrow:v1(1)},red=new THREE.Mesh(G,FX.shader(set,'lv-red',nigh(REDV,o),REDF,{},Object.assign({},R,U,o.ride&&o.ride.uniforms)));red.frustumCulled=false;red.visible=false;red.name='lv red';red.renderOrder=-3;L.g.add(red);yield;
 set.prime=[...Q.all.map(e=>e.geometry),G];
 return Object.assign(set,{all:Q.all,anchors:{},labels:[],U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 skin:{map:Q.C[LAST],basis:Q.L3[LAST],w:M.plates[LAST].w},
 update(S,t){
 L.put(S);const a=S.cut_in===undefined?1:S.cut_in;L.g.visible=a>0;if(a<=0)return;const unit=Math.pow(10,L.lw+6)/(S.cut_wide||1);
 const x=S.cut_out||0,wide=a<1?Math.sqrt(a)*(1.5-.5*a):1+x*x*2,l=lid.material.uniforms.uRim.value,e=Q.skin;W9.uLie.value=lid.material.uniforms.uLie.value=e.material.uniforms.uLie.value=LIE[S.cut_his?1:0];
 if(unit>2000)RIM.set(wide,.75+60*sm(.80,1,a)**3,1-sm(.86,1,a),0);else RIM.x=99;l.x=RIM.x;lid.visible=!!S.cut_lid&&unit>2000;{const xr=!!S.cut_xr,o=xr||!lid.visible?-2:1;l.w=xr?1:2;lid.renderOrder=xr?-1:.4;lid.material.transparent=!xr;Q.all.forEach((m,i)=>{m.renderOrder=o-i*.1*(xr?1:.05);m.material.transparent=!xr&&lid.visible;});}U.uSee.value.set(4e6,1e6,0,0);
 e.visible=x>0&&unit>1300&&FX.u.uAR.value<.5;if(e.visible)e.material.uniforms.uSee.value.set(24000+126000*x,9000+73000*x,0,0);
 {const own=S.cut_own||0;U.uOwn.value.z=own?M.own[2]*.975:0;U.uOwn.value.w=own?M.own[3]*.975:0;}
 const[k,mix]=Q.update(unit,1-.65*sm(260,900,unit),9,unit>3600),near=k>=LAST-1?(k===LAST-1?mix:1):0;red.visible=near>.02;R.uGrow.value=near;{const T=(t===undefined?K.U.uTime.value:t)/1.9;R.uFlow.value=T-Math.floor(T);}
 },
 });
 }
 return{prep:()=>FILE.prep(),bits};
})();
yield;const LIVER=yield*(function*(){
 const PARTS=DIVE_CHAIN.filter(k=>k!=='liver'&&k!=='lobule'&&k!=='nucleus'&&k!=='chromatin'&&k!=='helix'),K1=diveKit(makeKit(THREE)),root=new THREE.Group(),sets={},S={},on={},P={dz:-1},D=Math.PI/180,LOG=Math.log10;
 root.name='liver';for(const k of DIVE_CHAIN){yield;const s=sets[k]=SETS[k](K1);s.uA.value=1;s.group.visible=false;root.add(s.group);}
 yield;diveSetup(K1,sets,root);yield;const FILES=Object.fromEntries(DIVE_CHAIN.map(k=>[k,['places','shaders',...(sets[k].files||[])]]));FILES.cell.push('cells');
 const UNIT=xr=>(xr? .36/.45:3.6/DIVE.seat.page),F=[.0009,.0134,-.0032],give={},got={},up={};
 let told=false;
 for(const k of PARTS){
 S[k]={};on[k]=0;
 give[k]={
 prep:ms=>{if(!(got[k]=got[k]||FORMS.load(FILES[k]))(ms))return false;const n=PARTS.find(j=>FILES[j]&&!got[j]);if(n)got[n]=FORMS.load(FILES[n]);return D3.prep(ms,true);},
 bits:function*(){
 if(!told){told=true;D3.given(FORMS.table('shaders.list'),FORMS.table('shaders.of'));yield;}
 if(!DIVE.bg){const g=new THREE.SphereGeometry(DIVE.far,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};const m=new THREE.Mesh(g,D3.mat('haze',{geo:g}));yield;while(D3.lean&&D3.lean(m.material))yield;m.name='d3:back';m.frustumCulled=false;m.renderOrder=1000;m.visible=false;if(D3.hook)D3.hook(m);root.add(DIVE.bg=m);yield;}
 let group;{const s=sets[k],b=s.build&&s.build(K1,DIVE.F[k]);if(b&&b.next)yield*b;else if(b===true)while(s.build(K1,DIVE.F[k])===true)yield;s.stood=true;group=s.group;yield*diveLean(group,s.mats);}
 up[k]=true;if(k==='cell')worn();const uA={value:0};return{group,uA,prime:(sets[k]||{}).prime,labels:[],anchors:{},setAlpha(a){uA.value=a;group.visible=a>0;if(turned[k])group.quaternion.copy(turned[k]);},update(){}};
 },
 };
 }
 const turned={};
 const NIGH='c1.z = uNigh * (c1.z + c1.w) - c1.w;',um={},lies={},its={};let lwNow=0;
 const hung=(k,unit=1e-6)=>({name:k,world:{unit},TRIP:{view:VIEW,level:set=>{const g=lies[k]=new THREE.Group();g.matrixAutoUpdate=false;set.group.add(g);return its[k]={g,lw:0,on:false,put(){this.lw=lwNow;g.visible=this.on=true;return true;}};}}}),roomOf=()=>{let m=null;sets.cell.group.traverse(o=>{if(!m&&o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.uSpread)m=o;});return m;};
 function bend(){
 const u=roomOf().material.uniforms,own={uNigh:D3.u.uNigh};for(const n of['uWin','uBowl','uOver','uMid','uWide','uRide','uUpto','uSpread','uFold','uRibo'])own[n]=u[n];
 return{uniforms:own,depth:NIGH,head:CELL_NUM(PL.cell,CELL_RIDE).replace('float vMelt;','').replace(/highp vec3 ceEye\(\)[^\n]*\n/,'')+' uniform highp float uNigh;',
 call:(P,mc)=>`{ CeR R = ceRide(${mc} / 12.5); ${P} = ${P} * R.g + vec3(0.0, (R.y + uRide) * 12.5, 0.0); highp float fd = length(vec3(${mc}.x * R.g, ${P}.y, ${mc}.y * R.g)) / 12.5 * uFold.x, fo = max(fd - 0.62, 0.0) * 2.5; ${P}.y -= fo * fo * uFold.y * 12.5; }`};
 }
 const bent=(()=>{
 const{cos,sin,max,min,abs,sqrt,pow,hypot}=Math,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mx=(a,b,t)=>a+(b-a)*t,s=CELL_NUM(PL.cell,'[NUCX,NUCZ,RFROM,RSOFT,RSIDE,RSEAT,RA,RB,RN,RS,DROP1,DROP2,WLOW0,WLOW1]'),[NUCX,NUCZ,RFROM,RSOFT,RSIDE,RSEAT,RA,RB,RN,RS,DROP1,DROP2,WLOW0,WLOW1]=JSON.parse(s.slice(s.indexOf('[')).replace(/[()]/g,''));let u=null;
 const outX=(x,y)=>{const a=abs(x)/(.99-.075*y),b=abs(y)/1.095;return 1/sqrt(sqrt(a**4+b**4));},rim=(x,y)=>u.uWin.value.x*(.98+.16*x*y+.07*x*(4*x*x-3)-.05*y*(3-4*y*y)+.05*y);
 return{now(){u=u||roomOf().material.uniforms;},place(p,m0,m1){
 const W=u.uWin.value,B=u.uBowl.value,O=u.uOver.value,M=u.uMid.value,wide=u.uWide.value,F=u.uFold.value,cx=m0/12.5,cz=m1/12.5;let ax=cx-NUCX,ay=cz-NUCZ,l=hypot(ax,ay)+1e-5;const dx=ax/l,dy=ay/l,o1=outX(dx,dy),o=l/o1,g=pow(max(o*2.6,1),u.uSpread.value)*(1-.10*B.w*ss(.55,1,o));
 const bx=ax,by=ay*(ay<0?RN:RS),r=sqrt(sqrt(bx**4+by**4))+1e-6,e=max(r-RFROM,0),up1=mx(RSIDE,RSEAT,ss(RA,RB,cz/(hypot(cx,cz)+1e-6)))*e*e/(e+RSOFT);let y=(g-1)*(up1*(B.w-1)-.16);
 if(W.x<1.99){
 const hold=1-ss(1.6,1.98,W.x),t=.5+.5*dy,lift=mx(B.x,B.y,t),over=mx(B.z,O.x,t),fo=.85*o1*wide,ri=mx((M.x*dx+M.y*dy+min(rim(dx,dy)-.03,.85*o1-.10))*wide,-NUCX*wide*dx+(O.y-NUCZ*wide)*dy+.97*O.z,over),f1=min(1,max(0,(fo-l*g/O.w)/max(fo-ri,.05))),cap=mx(-.9-.3*ss(.05,.6,lift),M.z+lift-.16,f1*(2-f1))*O.w-u.uRide.value,q1=(g-1+u.uUpto.value)*up1+.26-cap;
 ax-=M.x;ay-=M.y;l=hypot(ax,ay)+1e-5;const in1=rim(ax/l,ay/l)-l-.10*B.w+.9*max(lift,0),up=ss(WLOW0,WLOW1,in1),low=1-mx(up,1,B.w)*u.uUpto.value;y-=hold*(low*up1+mx((1-up)*(DROP1*ss(.34,.66,r)+DROP2*ss(.66,1,o)),.5*(q1+sqrt(q1*q1+.02))*ss(.36,.72,r),B.w));
 }
 p[0]*=g;p[1]=p[1]*g+(y+u.uRide.value)*12.5;p[2]*=g;const fd=hypot(m0*g,p[1],m1*g)/12.5*F.x,f=max(fd-.62,0)*2.5;p[1]-=f*f*F.y*12.5;return p;
 }};
 })();
 const NETS={net_cells:function*(){return yield*netCellsSet.bits(K,Object.assign(hung('net_cells'),{ride:{head:'uniform highp float uNigh;',uniforms:{uNigh:D3.u.uNigh},depth:NIGH}}));},net_map:()=>netMapSet.bits(K,Object.assign(hung('net_map'),{cell:'liver',ride:Object.assign(bend(),bent),ahead:3,page:{hang:[[0,1,[0,4,-2.9]]],way:[[-2,8,2.3],[-2,4,5.2],[-4.95,4,5.2],[-8.6,4,2.7],[-9.85,4,-.4],[-8.7,4,-3.7],[-5.3,4,-4.2],[-3,1,-1.3],[-6,1,0]]},hang:[[0,4,[8.5,4.2,0]],[1,4,[5.9,1.6,0]],[2,2,[-1.6,0,0]],[3,3,[-.9,0,0]],[5,5,[.7,0,0]],[6,6,[.8,0,0]]],way:[[9.6,6.8,-6],[7.8,4,.6],[4.7,4.2,-3.4],[3.4,2.6,-1],[.2,4.5,-8],[-4.4,4,-6.6],[-5,3.5,-3],[-4.4,0,.4],[-1.2,-.5,1.2]]})),
 net_small:function*(){return yield*netSmallSet.bits(K,Object.assign(hung('net_small',1e-9),{net:'gene',front:9,fill:[.8,1.5],ride:{head:'uniform highp float uNigh;',uniforms:{uNigh:D3.u.uNigh},depth:NIGH}}));}};
 for(const k in NETS){
 PARTS.push(k);S[k]={};on[k]=0;const g=um[k]=new THREE.Group();g.matrixAutoUpdate=false;root.add(g);
 give[k]={prep:ms=>(k==='net_map'?NETPROT.load(ms)&&!!up.cell:k==='net_small'?!!up.mol_gene:netCellsSet.prep(ms)),bits:function*(){const s=yield*NETS[k]();g.add(s.group);up[k]=s;return s;}};
 }
 const CUT='lv_cut',OWN=-2.88;PARTS.push(CUT);S[CUT]={};on[CUT]=0;um[CUT]=new THREE.Group();um[CUT].matrixAutoUpdate=false;root.add(um[CUT]);
 give[CUT]={prep:ms=>lvCutSet.prep(ms),bits:function*(){const s=yield*lvCutSet.bits(K,Object.assign(hung(CUT),{ride:{uniforms:{uNigh:D3.u.uNigh},depth:NIGH}}));um[CUT].add(s.group);up[CUT]=s;worn();return s;}};
 const CUTS={FROM:-1.02,FULL:-1.44,GOES:[-2.18,-2.42],OWN:-4.05,OFF:-5.75,share(lw){return Math.min(1,Math.max(0,(this.FROM-lw)/(this.FROM-this.FULL)));}},soft=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 const LIES=(()=>{const o=new THREE.Vector3(-.277,.060,.959).normalize(),z=new THREE.Vector3(0,-1,0).addScaledVector(o,o.y).normalize(),x=new THREE.Vector3().crossVectors(o,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,o,z));})(),AIM=[225,40,-10],pc=new THREE.Vector3(),qc=new THREE.Quaternion(),sc=new THREE.Vector3(),qv=new THREE.Quaternion();
 const OURS={uOurs:{value:null},uOurB:{value:new THREE.Matrix3()},uOurW:{value:1},uOurK:{value:0},uOurT:{value:0}};let dressed=false;
 function worn(){
 if(dressed||!up.cell||!up[CUT])return;const s=up[CUT].skin;OURS.uOurs.value=s.map;OURS.uOurB.value.copy(s.basis);OURS.uOurW.value=s.w;dressed=true;
 for(const m of sets.cell.mats)if(m.uniforms&&m.uniforms.uLids&&m.uniforms.uTone){
 const a=m.fragmentShader,b=a.replace(/([;\n]\s*d3Body\(s, ?L\);)/,`$1\n if (uOurK > 0.0) { highp vec2 m = (vUv / vec2(0.25, 0.5) - vec2(0.4722, 0.4826)) * 34.0, b = m / vec2(12.37, 13.69); b *= b; float D = (1.0 - sqrt(sqrt(dot(b, b)))) * 13.0, t = 1.0 - clamp(D / 11.0, 0.0, 1.0), k = 1.0 - clamp(D / 4.5, 0.0, 1.0);
highp vec3 P = vec3(${OWN} + (uOurT > 0.5 ? -m.y : m.x), 1.4 * smoothstep(0.0, 6.0, D) - 0.5 - 2.3 * t * t - 2.5 * (1.0 - sqrt(max(1.0 - k * k, 0.0))), uOurT > 0.5 ? m.x : m.y) * uOurB; vec3 c = texture(uOurs, vec2(P.x / uOurW + 0.5, 0.5 - P.y / uOurW)).rgb; s.glow = mix(s.glow, c * c * 1.55, uOurK); s.alb *= 1.0 - uOurK; s.wet *= 1.0 - 0.7 * uOurK; }`);
 if(a===b)throw Error('the liver: the skin of the cell has moved its line');m.fragmentShader=b.replace(/void main\(\) ?\{/,'uniform sampler2D uOurs; uniform highp mat3 uOurB; uniform highp float uOurW; uniform float uOurK, uOurT;\n$&');Object.assign(m.uniforms,OURS);m.needsUpdate=true;
 }
 }
 function tissue(V,Z){
 const s=S[CUT],a=CUTS.share(V.lw),m=lies[CUT]&&lies[CUT].matrix,wide=CELL_WIN.wide(Z),u1=2*Math.pow(10,-6-Z),k=u1*wide;s.cut_in=a;s.cut_out=soft(...CUTS.GOES,V.lw);s.cut_lid=V.lw>CUTS.GOES[1]-.03;s.cut_his=V.who==='m'?1:0;s.cut_xr=!!V.xr;s.cut_wide=wide;s.cut_own=on.cell;OURS.uOurK.value=1-CELL_WIN.ease(-4.45,-4.8,Z);OURS.uOurT.value=V.xr?0:1;
 on[CUT]=up[CUT]&&a>0&&V.lw>CUTS.OFF?1:0;if(!on[CUT])return;lwNow=V.lw;
 um[CUT].matrix.copy(root.matrix).invert();um[CUT].matrixWorldNeedsUpdate=true;lies[CUT].matrix.copy(root.matrix).multiply(M.makeTranslation(0,(Math.max(D3.u.uPlane.value/u1,2.27)-CELL_WIN.down(Z))*u1,0)).multiply(M2.makeScale(k,k,k));
 if(!V.xr)lies[CUT].matrix.multiply(M.makeTranslation(OWN,0,0)).multiply(M2.makeRotationY(-Math.PI/2)).multiply(M.makeTranslation(-OWN,0,0));
 const e=1-soft(-2.25,-3.0,V.lw),g=soft(-2.3,-2.75,V.lw)*(1-soft(-3.2,-3.75,V.lw));if(e>0){m.decompose(pc,qc,sc);qv.set(V.q[0],V.q[1],V.q[2],V.q[3]).multiply(LIES);m.compose(pc.lerp(root.position,e),qc.slerp(qv,e),sc);}
 if(g>0)m.multiply(M.makeTranslation(-AIM[0]*g,-AIM[1]*g,-AIM[2]*g));lies[CUT].matrixWorldNeedsUpdate=true;
 }
 const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),ex=new THREE.Vector3(),ey=new THREE.Vector3(),ez=new THREE.Vector3(),I=new THREE.Matrix4();let room=null;
 let field=null,clear=false;
 function farther(map){
 if(!map&&!clear)return;if(!field){field=[];root.traverse(m=>{if(m.isMesh&&/^lob\.field/.test(m.name))field.push(m.material);});if(!field.length){field=null;return;}}
 clear=map;for(const m of field)if(m.transparent||!map)m.depthWrite=!map;
 }
 function nets(V,Z){
 lwNow=V.lw;const N=V.nets||{};for(const k in NETS){Object.assign(S[k],N);on[k]=up[k]&&N[k==='net_small'?'net_gene':k]>0?1:0;}
 farther(on.net_map>0);if(!on.net_cells&&!on.net_map&&!on.net_small)return light(N);
 I.copy(root.matrix).invert();for(const k in NETS)if(on[k]){um[k].matrix.copy(I);um[k].matrixWorldNeedsUpdate=true;}
 if(on.net_cells){const s=Math.pow(10,-6-Z),a=V.xr?0:diveAz(-3.6)*D;lies.net_cells.matrix.copy(root.matrix).multiply(M.makeScale(s,s,s).setPosition(-Math.sin(a)*40*s,D3.u.uPlane.value,Math.cos(a)*40*s));}
 if(on.net_map){room=room||roomOf();room.updateWorldMatrix(true,false);lies.net_map.matrix.copy(root.matrix).multiply(M.copy(root.matrixWorld).invert()).multiply(room.matrixWorld).multiply(M2.makeScale(1/12.5,1/12.5,1/12.5));}
 if(on.net_small){const s=Math.pow(10,-9-Z),e=DIVE.light.eye;ex.set(1,0,0);ez.set(e.x,e.y,e.z).addScaledVector(ex,-(e.x*ex.x+e.y*ex.y+e.z*ex.z)).normalize();ey.crossVectors(ez,ex);lies.net_small.matrix.copy(root.matrix).multiply(M2.makeBasis(ex,ey,ez).multiply(M.makeScale(s,s,s)));}
 for(const k in NETS)if(lies[k])lies[k].matrixWorldNeedsUpdate=true;light(N);
 }
 const GENE={mol_nuc:molNucSet,mol_fibre:molFibreSet,mol_gene:molGeneSet},FROM_G={mol_nuc:-4.4,mol_fibre:-5.98,mol_gene:-6.7},SIDE=-.05,qg=new THREE.Quaternion(),pg=new THREE.Vector3();
 for(const k in GENE){PARTS.push(k);S[k]={};on[k]=0;um[k]=new THREE.Group();um[k].matrixAutoUpdate=false;root.add(um[k]);give[k]={prep:ms=>GENE[k].prep(ms),bits:function*(){const s=yield*GENE[k].bits(K,Object.assign(hung(k,1e-9),{xr:()=>xrNow,turn:qg,eye:v=>v.set(0,0,xrNow?2.8:3.6).applyMatrix4(M.copy(lies[k].matrix).invert())}));um[k].add(s.group);up[k]=s;return s;}};}
 const C0=[-2880,-2480,0],base=new THREE.Vector3(),held=new THREE.Vector3(),c1=new THREE.Vector3(),CELL_END=-6.6,tipped=(lw,xr)=>{const x=Math.max(0,Math.min(1,(-6.4-lw)/1.3));return xr?0:(55-27*x*x*(3-2*x))*D;};
 function lead(V){
 base.copy(root.position);held.set(0,0,0);if(V.lw>-3.9||V.lw<CELL_END)return;const n=Math.pow(10,-9-V.lw),x=Math.max(0,Math.min(1,V.xr?(-3.9-V.lw)/.7:(-4.9-V.lw)/1.25)),e=x*x*(3-2*x);v.set(C0[0],C0[1],C0[2]);if(turned.cell)v.applyQuaternion(turned.cell);v.applyQuaternion(root.quaternion);
 c1.set(...molNucSet.BALL).applyQuaternion(qg.setFromAxisAngle(X,tipped(V.lw,!!V.xr))).sub(v).multiplyScalar(n);root.position.addScaledVector(c1,e);held.copy(c1).multiplyScalar(e-1);
 }
 let xrNow=false;
 function gene(V){
 lwNow=V.lw;xrNow=!!V.xr;for(const k in GENE){
 on[k]=up[k]&&V.lw<FROM_G[k]?1:0;if(!on[k]){if(its[k])its[k].on=false;continue;}if(V.lw<-5.9)FX.hide(false);const x=Math.max(0,Math.min(1,(-6.4-V.lw)/1.3)),s=Math.pow(10,-9-V.lw);
 um[k].matrix.copy(root.matrix).invert();um[k].matrixWorldNeedsUpdate=true;qg.setFromAxisAngle(X,tipped(V.lw,V.xr));pg.copy(base).add(held);if(V.xr)pg.x+=SIDE*x*x*(3-2*x);{const g=lies[k];g.position.copy(pg);g.quaternion.copy(qg);g.scale.set(s,s,s);g.updateMatrix();}lies[k].matrixWorldNeedsUpdate=true;
 }
 }
 function light(N){
 const k=NETSHOW.light(N.net_dim||0,1),U=D3.u;if(k<1){for(const c of['uKeyC','uSky','uRim','uThruC','uFillA','uFillB','uTop'])U[c].value.multiplyScalar(k);U.uExp.value*=k;const m=U.uMed.value;m.set(m.x*k,m.y*k,m.z*k,m.w);}
 }
 const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z1=new THREE.Vector3(0,0,1),v=new THREE.Vector3(),o={};
 function drive(V){
 const xr=!!V.xr,u=UNIT(xr),w=Math.pow(10,V.lw),Z=V.lw+LOG(2*u),U=D3.u,G=DIVE.light,e=G.eye;
 DIVE.z=P.dz=Z;DIVE.xr=DIVE.sur.on=xr;DIVE.ar=!!(xr&&V.ar);
 const s=xr?0:diveSwing(Z),E=90-V.tip+s*DIVE_SWING.tilt,az=xr?0:diveAz(Z)+s*DIVE_SWING.turn;DIVE.E=E;DIVE.az=az;
 q1.set(V.q[0],V.q[1],V.q[2],V.q[3]);root.quaternion.setFromAxisAngle(Z1,-s*DIVE_SWING.lean*D).multiply(q1).multiply(q0.setFromAxisAngle(X,E*D)).multiply(q0.setFromAxisAngle(Y,az*D));
 root.position.set(F[0]-V.f[0],F[1]-V.f[1],F[2]-V.f[2]).multiplyScalar(1/w).applyQuaternion(q1);root.scale.setScalar(u);lead(V);root.updateMatrixWorld(true);
 U.uRootW.value.copy(root.matrixWorld);U.uCI.value.copy(root.matrixWorld).invert();v.set(0,0,xr?2.8:3.6);if(root.parent)root.parent.localToWorld(v);v.applyMatrix4(U.uCI.value);e[0]=e.x=v.x;e[1]=e.y=v.y;e[2]=e.z=v.z;
 U.uPx.value=K.U.uPx.value*u;G.az=az;G.xr=xr;G.ar=DIVE.ar;G.linear=FX.u.uFin.value<.5;
 G.near=GL.camera.near;G.far=GL.camera.far;D3.apply(Z,V.t,G);
 if(up[CUT]&&V.lw<CUTS.GOES[0]&&V.lw>CUTS.OFF){const h=soft(...CUTS.GOES,V.lw)*Math.min(1,(V.lw-CUTS.OFF)/.6),m=U.uMed.value,t=U.uTop.value;m.set(m.x+(.034-m.x)*h,m.y+(.0085-m.y)*h,m.z+(.0065-m.z)*h,m.w);t.set(t.x+(.030-t.x)*h,t.y+(.0075-t.y)*h,t.z+(.006-t.z)*h);}
 const dusk=DIVE.ar?0:Math.max(0,Math.min(1,(-5.62-V.lw)/.31));if(dusk){const h=dusk*dusk*(3-2*dusk),m=U.uMed.value,t=U.uTop.value,a=FX.u.uTop.value,b=FX.u.uLow.value,p=FX.u.uPool.value;m.set(m.x+(.56*b.x+.44*a.x+.5*p.x-m.x)*h,m.y+(.56*b.y+.44*a.y+.5*p.y-m.y)*h,m.z+(.56*b.z+.44*a.z+.5*p.z-m.z)*h,m.w);t.lerp(a,h);}
 let any=false;DIVE_CHAIN.forEach((k,i)=>{const l=sets[k],x=up[k]&&!(k==='cell'&&up[CUT]&&V.lw>CUTS.OWN)&&Z<LOG(2*u)+FROM&&diveOn(i,Z)&&!(V.lw<CELL_END&&k==='cell'),c=Math.pow(10,l.L-Z);on[k]=x?1:0;l.group.scale.setScalar(c);l.f=c;if(l.mats)divePx(l,c*u);if(x){any=true;l.group.visible=true;l.update(P,V.t);(turned[k]=turned[k]||new THREE.Quaternion()).copy(l.group.quaternion);}});
 nets(V,Z);tissue(V,Z);if(on[CUT])any=true;
 if(DIVE.bg){DIVE.bg.visible=any&&!DIVE.ar&&V.lw<CUTS.GOES[1]&&dusk<1;}
 gene(V);
 }
 const FROM=-1.52;
 return{order:PARTS,S,on,SETS:give,models:null,root,drive,K:K1,D3,DIVE,FORMS,dispose(){if(DIVE.bg){DIVE.bg.geometry.dispose();DIVE.bg.material.dispose();}if(FORMS.dispose)FORMS.dispose();}};
})();
yield;
return LIVER;
}) } }));
