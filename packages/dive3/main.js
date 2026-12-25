//#from e1_head
HOST.register('dive3',(function(HOST){
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
const KEY='dive3';
const pkgUrl=file=>(HOST.pkgUrl?HOST.pkgUrl(KEY,file):`packages/${KEY}/${file}`);
const pkgMeta=()=>(HOST.packages&&HOST.packages.get(KEY))||(HOST.meta&&HOST.meta(KEY))||null;
const SETS={};
// The light and the lens follow methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt beside this file
const ALB_EXONS={
 gene:'ALB',gene_id:'ENSG00000163631',assembly:'GRCh38',release:116,chrom:'4',band:'q13.3',strand:1,
 start:73404287,end:73421482,transcript:'ENST00000295897.9',tss:73404287,atg:73404328,cds:[73404328,73420298],aa:609,
 exons:[[73404287,73404406],[73405116,73405173],[73406629,73406761],[73408594,73408805],[73409355,73409487],
 [73410312,73410409],[73411996,73412125],[73413420,73413634],[73415035,73415167],[73416256,73416353],
 [73417531,73417669],[73418088,73418311],[73419507,73419639],[73420254,73420321],[73421092,73421482]],
 seq:{from:-40,focus:40,tata:[10,16],atg:[81,83],s:'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC'},
 src:'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 (expand) and sequence 4:73404247..73404406:1, fetched 2 December 2026',
};
const CHROM_BP=[248956422,242193529,198295559,190214555,181538259,170805979,159345973,145138636,138394717,133797422,
 135086622,133275309,114364328,107043718,101991189,90338345,83257441,80373285,58617616,64444167,46709983,50818468,
 156040895,57227415];
const DIVE_PLACES={Vienna:[48.202,16.3647],Bratislava:[48.15,17.117]};
const FACTS=(()=>{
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
const GEO={
 ref:[48.202,16.3647],
};
function geoLocal(lat,lon){
 const Rk=ZF('size_earth')/2000,d=Math.PI/180,p0=GEO.ref[0]*d,p=lat*d,dl=(lon-GEO.ref[1])*d;
 const c=Math.acos(Math.max(-1,Math.min(1,Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(dl))));
 const k=c<1e-12?1:c/Math.sin(c);
 return[Rk*k*Math.cos(p)*Math.sin(dl),Rk*k*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(dl))];
}
const DIVE_BANDS=[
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
const DIVE_RATE={min:0.03,max:0.15,acc:0.02,accEnd:0.04,end:3,slope:0.08};
const DIVE_CHAIN=['globe','region','city','park','picnic','body','liver','lobule','cell','nucleus','chromatin','helix'];
const DIVE_REF='region';
const DIVE_LKEY={globe:'size_earth',region:'size_region',city:'size_city',park:'size_park',picnic:'size_picnic',
 body:'size_person',liver:'size_liver',lobule:'size_lobule',cell:'size_hepatocyte',nucleus:'size_nucleus',
 chromatin:'size_chromatin_view',helix:'size_helix_view'};
const DCOL={globe:'#2f6db0',region:'#4f8f68',city:'#c9a86a',park:'#6aa84f',picnic:'#d9b38c',body:'#e8a090',
 liver:'#a8443a',lobule:'#c8665e',cell:'#dc937f',nucleus:'#8a78d8',chromatin:'#b39af0',helix:'#ffd27a',
 scale:'#e8f1ff',faint:'#8fa3bd',lit:'#ffd27a'};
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
const diveA=(p,s)=>(p.r1-p.r0)*Math.PI/(2*p.w)*Math.sin(Math.PI*s/p.w);
function divePiece(C,t){
 const P=C.P;
 let lo=0,hi=P.length-1;
 while(lo<hi){const m=(lo+hi+1)>>1;if(P[m].t0<=t)lo=m;else hi=m-1;}
 return P[lo];
}
let DIVE_CLOCK=diveClock(DIVE_BANDS);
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
function diveAccel(t,C=DIVE_CLOCK){
 if(!(t>0)||t>=C.T)return 0;
 const p=divePiece(C,t);
 return diveA(p,Math.min(t-p.t0,p.w));
}
function diveTAt(z,C=DIVE_CLOCK){
 let a=0,b=C.T;
 if(z>=C.z0)return 0;
 if(z<=C.z1)return C.T;
 for(let i=0;i<60;i++){const m=(a+b)/2;if(diveZ(m,C)>z)a=m;else b=m;}
 return(a+b)/2;
}
const diveBandAtZ=z=>DIVE_BANDS.find(b=>z>b.z1)||DIVE_BANDS[DIVE_BANDS.length-1];
const diveBandAtT=t=>DIVE_BANDS.find(b=>t<b.t1)||DIVE_BANDS[DIVE_BANDS.length-1];
function diveCheck(C=DIVE_CLOCK,dt=0.01,warn=true){
 const R=DIVE_RATE,E=R.end,msgs=[],T=C.T;
 let rMin=Infinity,rMax=0,aMax=0,aEnd=0,pos=true;
 for(let t=dt;t<T;t+=dt){
 const r=diveRate(t,C),a=Math.abs(diveAccel(t,C));
 if(!(r>0)&&t<T-dt/2)pos=false;
 if(t>=E&&t<=T-E){rMin=Math.min(rMin,r);rMax=Math.max(rMax,r);aMax=Math.max(aMax,a);}else aEnd=Math.max(aEnd,a);
 }
 let miss=0;
 for(const b of C.bands)miss=Math.max(miss,Math.abs(diveZ(b.t0,C)-b.z0),Math.abs(diveZ(b.t1,C)-b.z1));
 if(!pos)msgs.push('the rate is not positive everywhere on (0, T)');
 if(rMin<R.min-1e-9)msgs.push(`the rate falls to ${rMin.toFixed(4)} decades a second (at least ${R.min})`);
 if(rMax>R.max+1e-9)msgs.push(`the rate reaches ${rMax.toFixed(4)} decades a second (at most ${R.max})`);
 if(aMax>R.acc+1e-9)msgs.push(`the rate changes at ${aMax.toFixed(4)} decades/s² (at most ${R.acc})`);
 if(aEnd>R.accEnd+1e-9)msgs.push(`the end ramps change the rate at ${aEnd.toFixed(4)} decades/s² (at most ${R.accEnd})`);
 if(miss>1e-9)msgs.push(`an anchor is missed by ${miss.toExponential(2)} decades`);
 if(Math.abs(diveZ(0,C)-7.3)>1e-9||Math.abs(diveZ(T,C)+8.4)>1e-9)msgs.push('Z does not run from 7.3 to -8.4');
 if(warn&&msgs.length&&typeof console!=='undefined')console.warn('dive: '+msgs.join('; '));
 return{ok:!msgs.length,msgs,rMin,rMax,aMax,aEnd,miss};
}
function diveTilt(Z){
 if(Z>=6)return 90;
 if(Z<=4)return 55;
 const x=(6-Z)/2,s=x*x*x*(x*(6*x-15)+10);
 return 90-35*s;
}
const diveAz=Z=>8*(7.3-Z);
const DIVE_SWING={turn:-32,tilt:-28,lean:10,from:-7.15,to:-8.1};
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
const DIVE_R=[[Math.SQRT1_2,-Math.SQRT1_2,0],[0,0,1],[-Math.SQRT1_2,-Math.SQRT1_2,0]];
const diveRotP=v=>DIVE_R.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const diveUnrotP=v=>[0,1,2].map(i=>DIVE_R[0][i]*v[0]+DIVE_R[1][i]*v[1]+DIVE_R[2][i]*v[2]);
const diveBodyO=()=>PL.body.blanketTop-PL.geo.bodyGy*ZF('size_person')/2;
const diveToBody=p=>diveRotP([p[0],p[1],p[2]-diveBodyO()]).map(v=>v/(ZF('size_person')/2));
const diveFromBody=q=>{const p=diveUnrotP(q.map(v=>v*ZF('size_person')/2));return[p[0],p[1],p[2]+diveBodyO()];};
const DIVE_AXES=()=>(typeof PL.geo.axes==='function'?PL.geo.axes():PL.geo.axes);
const DIVE_CHILD={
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
const DIVE={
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
const diveFiles=sets=>[...new Set(['places'].concat(DIVE_CHAIN.flatMap(k=>sets[k].files||[]),AROUND.files))];
function diveGround(){
 PL.setGround(FORMS.anchor('ground'));
 if(DIVE.bg)return;
 const g=new THREE.SphereGeometry(DIVE.far,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};
 const m=DIVE.bg=new THREE.Mesh(g,D3.mat('haze',{geo:g}));while(D3.lean&&D3.lean(m.material));
 D3.outside([m.material]);m.name='d3:back';m.frustumCulled=false;m.renderOrder=1000;if(D3.hook)D3.hook(m);DIVE.root.add(m);
}
const DIVE_TURN={end:Infinity},diveLate=()=>performance.now()>=DIVE_TURN.end;
function diveGo(run){let r;do{r=run.next();if(r.done)return r;}while(!diveLate());return null;}
const diveFoot=()=>PL.body.blanketTop-PL.body.Fo[2]-0.012;
function*diveOf(v){return v&&typeof v.next==='function'?yield*v:v;}
function*diveMats(name,make){const M=[];for(let l=0;l<FORMS.levels(name);l++){M.push(make(l));yield;}return l=>M[l];}
function*diveLean(...all){
 const M=new Set(),add=m=>{if(m&&m.isMaterial)M.add(m);};
 for(const x of all)if(Array.isArray(x))x.forEach(add);else if(x)x.traverse(o=>{if(D3.hook)D3.hook(o);[].concat(o.material,(o.userData&&o.userData.alt)||[]).forEach(add);});
 if(D3.lean)for(const m of M){while(D3.lean(m))yield;yield;}
}
function diveBuild(K,k){
 const s=DIVE.sets[k],last=k===DIVE_CHAIN[DIVE_CHAIN.length-1];
 if(s.build&&!s.stood){
 if(!s.run){const b=s.build(K,DIVE.F[k]);if(!b||typeof b.next!=='function'){if(b===true)return true;}else s.run=b;}
 if(s.run&&!diveGo(s.run))return true;
 }
 s.run=null;s.stood=true;if(last&&AROUND.build())return true;
 if(!s.lean)s.lean=diveLean(s.group,s.mats,last&&AROUND.group);return!diveGo(s.lean);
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
 return lf>=Math.log10(8/(2*DIVE_PX))&&(!n||lf<=Math.log10(DIVE.far)+s.L-n.L+(i<4?0.5:0.3));
}
const _dvm=new THREE.Matrix4(),_dvx=new THREE.Vector3(),_dvy=new THREE.Vector3(),_dvz=new THREE.Vector3(),_dvq=new THREE.Quaternion(),_dve=new THREE.Vector3(),_dva=new THREE.Vector3(0,1,0),_dvs=new THREE.Vector3();
const DIVE_LIVER=DIVE_CHAIN.indexOf('liver'),DIVE_LIFT=[0,0,0];
const DIVE_AKEY=DIVE_CHAIN.map(k=>k+'_a');
function diveApply(Z,t,S,o={}){
 const sets=DIVE.sets,root=DIVE.root,U=D3.u,P=DIVE.seat,G=DIVE.light,e=G.eye,xr=!!o.xr;
 DIVE.z=Z;S.dz=Z;DIVE.xr=DIVE.sur.on=xr;DIVE.ar=!!(xr&&o.ar);
 if(xr){
 DIVE.E=Math.atan2(P.below,P.ahead)*180/Math.PI;DIVE.az=0;
 root.quaternion.identity();
 _dvs.set(0,P.below/P.m,P.ahead/P.m);
 }else{
 const w=diveSwing(Z),E=Math.max(5,Math.min(90,diveTilt(Z)+w*DIVE_SWING.tilt+(o.dE||0)))*Math.PI/180,az=(diveAz(Z)+w*DIVE_SWING.turn+(o.az||0))*Math.PI/180;
 DIVE.E=E*180/Math.PI;DIVE.az=az*180/Math.PI;
 const d=o.eye||DIVE.eye;
 _dvz.set(d[0],d[1],d[2]).normalize();
 _dvs.copy(_dvz).multiplyScalar(P.page);
 _dvy.set(0,1,0).addScaledVector(_dvz,-_dvz.y);
 if(_dvy.lengthSq()<1e-8)_dvy.set(0,0,-1);
 _dvy.normalize();
 const up=_dvx.copy(_dvz).multiplyScalar(Math.sin(E)).addScaledVector(_dvy,Math.cos(E));
 const south=_dvy.multiplyScalar(-Math.sin(E)).addScaledVector(_dvz,Math.cos(E));
 const east=_dve.crossVectors(up,south);
 _dvm.makeBasis(east,up,south);
 root.quaternion.setFromRotationMatrix(_dvm).premultiply(_dvq.setFromAxisAngle(_dvz,-w*DIVE_SWING.lean*Math.PI/180)).multiply(_dvq.setFromAxisAngle(_dva,az));
 _dvs.applyQuaternion(_dvq.copy(root.quaternion).invert());
 }
 root.position.set(0,0,0);
 root.updateMatrixWorld(true);
 U.uRootW.value.copy(root.matrixWorld);U.uCI.value.copy(root.matrixWorld).invert();
 e[0]=e.x=_dvs.x;e[1]=e.y=_dvs.y;e[2]=e.z=_dvs.z;
 G.az=DIVE.az;G.xr=xr;G.ar=DIVE.ar;G.linear=!!o.linear;
 G.near=o.near||.05;G.far=o.far||50;
 D3.apply(Z,t,G);
 if(DIVE.bg)DIVE.bg.visible=!DIVE.ar;
 {const u=.002*Math.pow(10,-Z);PL.body.lift(Z,xr&&!DIVE.ar,DIVE_LIFT);for(let k=0;k<3;k++)DIVE_LIFT[k]*=u;}
 for(let i=0;i<DIVE_CHAIN.length;i++){
 const s=sets[DIVE_CHAIN[i]],sc=Math.pow(10,s.L-Z),on=diveOn(i,Z);
 s.group.visible=on;
 s.group.scale.setScalar(sc);if(i<DIVE_LIVER)s.group.position.set(DIVE_LIFT[0],DIVE_LIFT[1],DIVE_LIFT[2]);
 S[DIVE_AKEY[i]]=on?1:0;
 s.f=sc;
 if(s.mats)divePx(s,sc);
 if(on)s.update(S,t);
 }
 AROUND.apply(Z);
}
const diveDrawn=Z=>DIVE_CHAIN.filter((k,i)=>diveOn(i,Z));
function dive3Ab(name,dflt){return typeof HOST==='undefined'||!HOST.bench||!HOST.bench.ab?dflt:HOST.bench.ab('dive3.'+name,dflt);}
const DIVE_PARTS=['blanket','inner','cells','back','around'];
const DIVE_WAS={off:'',parts:null};
function diveOff(off){
 off=off||'';if(!off&&!DIVE_WAS.off)return;
 const l=','+off+',';
 if(off!==DIVE_WAS.off){
 if(!DIVE_WAS.parts){DIVE_WAS.parts=[];DIVE.root.traverse(o=>{if(o.name!=='d3:back'&&DIVE_PARTS.includes(o.name.slice(3))&&o.name.startsWith('d3:'))DIVE_WAS.parts.push(o);});}
 for(const o of DIVE_WAS.parts)o.visible=l.indexOf(','+o.name.slice(3)+',')<0;
 DIVE_WAS.off=off;
 }
 for(const k of DIVE_CHAIN)if(l.indexOf(','+k+',')>=0)DIVE.sets[k].group.visible=false;
 if(DIVE.bg)DIVE.bg.visible=l.indexOf(',back,')<0&&(DIVE.bg.visible||(!DIVE.ar&&/,(lobule|around),/.test(l)));
}
const DIVE_FILL={m:null};
function diveFill(n,scene){
 n=Math.max(0,Math.min(4000,+n||0));
 if(!DIVE_FILL.m){
 if(!n)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const m=new THREE.ShaderMaterial({uniforms:{uN:{value:0}},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 vQ; void main() { vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
 fragmentShader:'uniform float uN; varying vec2 vQ; void main() { vec4 a = vec4(vQ, 0.3, 0.7); for (int i = 0; i < 500; i++) { if (float(i) >= uN) break; a = a * 0.99 + a.wxyz * 0.01; } gl_FragColor = vec4(0.05 + 0.1 * clamp(a.rgb, 0.0, 1.0), 1.0); }'});
 DIVE_FILL.m=new THREE.Mesh(g,m);DIVE_FILL.m.frustumCulled=false;DIVE_FILL.m.renderOrder=2000;scene.add(DIVE_FILL.m);
 }
 DIVE_FILL.m.visible=n>0;DIVE_FILL.m.material.uniforms.uN.value=n/8;
}
const DIVE_RULER=['10,000 km','1,000 km','100 km','10 km','1 km','100 m','10 m','1 m','10 cm','1 cm','1 mm','100 µm','10 µm','1 µm','100 nm','10 nm','1 nm','0.1 nm'];
const diveNum=n=>(n%1?String(n):String(n).replace(/\B(?=(?:\d{3})+$)/g,','));
function diveSize(m){
 const U=[[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm']];
 let u=U[U.length-1];
 for(const x of U)if(m>=x[0]*0.95){u=x;break;}
 const v=m/u[0],e=Math.floor(Math.log10(v)),f=v/Math.pow(10,e),g=f<1.5?1:f<3.5?2:f<7.5?5:10;
 const n=g*Math.pow(10,e);
 return`about ${n>=1?diveNum(Math.round(n)):String(+n.toPrecision(1))} ${u[1]}`;
}
const diveView=m=>`This view: ${diveSize(m)} across`;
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
const PL=(function(){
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
const FORMS=(function(){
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
const D3=(function(){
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
 const EDGE=[[.9,.8*FAR,FAR],[.45,15.5,18],[-.35,12,14.5],[-.7,14,30],[-1,10,24],[-1.25,7,17],[-1.58,7,17],[-1.75,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,14,16.5]],AIR=400,HERE=.15,DUSK=[-.42,-1.12],HELD=.2,WINDOW=[-1.43,-1.53,.95,-1.6,-1.8],INNER=[-1.2,-1.33],NIGH=[-.95,-1.15,-1.515],DAY=-.5,NIGHT=-1.2;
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


float cutZ = uFarD - uNearD * gl_FragCoord.w / s; gl_FragDepth = max(gl_FragCoord.z, cutZ) + 2.6e-5 D3_YIELD;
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
 if(cap)d.D3_YIELD=o.under?`+ ${(1.2e-5*o.under).toFixed(7)}`:'';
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
const LENS=(function(){
// Method after "Cloud Forest" by Robin Witzner (MIT, src/render/optics.ts: the blur's formula, contact shade by pairs, the
const LENS=(()=>{
 const MAXPX=2.35e6,KEY='dive3.lens',NAR=32,FAR=22;
 const T={on:false,w:0,h:0,cw:0,ch:0,n:0,spread:1,step:-1,check:0,warm:0,rt:{},ps:{},r:null,tri:null,cam:null,noise:null,vol:null,xr:null,gl:null};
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
 air:`layout(location = 0) out vec4 o; uniform highp sampler3D uVol; uniform mat3 uRay; uniform vec3 uEye, uTo, uOct; uniform vec4 uZoom, uAirK;
uniform float uShade;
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
float wisp(vec3 p) {
float n = 0.0;
for (int i = 0; i < 3; i++) { float x = float(i) - uZoom.x; n += texture(uVol, p * exp2(x) * 0.036 + uZoom.yzw + uOct[i]).r * smoothstep(-1.0, 0.0, x) * (1.0 - smoothstep(0.0, 2.0, x)); }
return n;
}
void main() {
float z = dist(texelFetch(uDep, ivec2(gl_FragCoord.xy * 3.0), 0).r);
vec2 nd = vUv * 2.0 - 1.0;
vec3 d = uRay * vec3((nd.x + uOff.x) / uProj.z, (nd.y + uOff.y) / uProj.w, -1.0);
float a = dot(d, d), b = dot(uEye, d), q = b * b - a * (dot(uEye, uEye) - 30.0);
o = vec4(0.0, 0.0, touch(z), z);
if (uAirK.x <= 0.0 || q <= 0.0) return;
float s0 = max((-b - sqrt(q)) / a, 0.3), s1 = min((-b + sqrt(q)) / a, z);
if (s1 <= s0) return;
float ds = (s1 - s0) / 12.0, j = noi(vec2(0.0)).r;
vec3 look = d / sqrt(a);
float to = 0.5 + 0.5 * dot(look, uTo), ph = 0.35 + 2.2 * to * to * to * to;
vec2 sum = vec2(0.0);
for (int i = 0; i < 12; i++) {
vec3 p = uEye + d * (s0 + ds * (float(i) + j));
float n = wisp(p), low = exp(-0.75 * max(p.y + 0.4, 0.0)), rim = 1.0 - smoothstep(12.0, 30.0, dot(p, p));
float den = (0.35 + 0.8 * smoothstep(0.3, 1.1, n)) * low * rim;
vec3 k = p - uTo * dot(p, uTo);
float sh = smoothstep(0.38, 0.72, texture(uVol, k * exp2(-uZoom.x) * 0.05 + 0.61).r * (1.0 - uZoom.x) + texture(uVol, k * exp2(1.0 - uZoom.x) * 0.05 + 0.61).r * uZoom.x);
sum += vec2(den, den * (0.3 + 0.9 * sh));
}
o.xy = sum * ds * sqrt(a) * vec2(1.0, ph);
}`,
 join:`layout(location = 0) out vec4 o; uniform sampler2D uAirT; uniform vec4 uAirK; uniform vec3 uAmb, uBeam;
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
vec3 a = sum / all; a.xy *= uAirK.x; float k = exp(-a.x * uAirK.y);
c = c * a.z * k + uAmb * (1.0 - k) + uBeam * (1.0 - exp(-a.y * uAirK.z));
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
 function volume(){
 const n=32,d=new Uint8Array(n*n*n),r=seeded(7049);for(let i=0;i<d.length;i++)d[i]=r()*256;
 const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t;
 }
 const PASS={
 air:['uVol','uRay','uEye','uTo','uOct','uZoom','uAirK','uShade'],join:['uAirT','uAirK','uAmb','uBeam'],split:[],gather:['uFar','uNear','uCc','uBack','uNearOn'],
 down:['uSrc','uStep'],rise:['uSrc','uStep'],finish:['uFarG','uNearG','uUnder','uGlowT','uHow','uLook','uGrain'],up:['uSrc','uGrain'],
 };
 function uniforms(){
 const v=(n,x)=>{U[n]={value:x};};
 for(const n of['uPic','uDep','uNoi','uVol','uAirT','uFar','uNear','uCc','uFarG','uNearG','uBack','uUnder','uGlowT','uSrc'])v(n,null);
 for(const n of['uSize','uProj','uCoc','uZoom','uAirK','uStep','uHow','uLook'])v(n,new THREE.Vector4());
 for(const n of['uEye','uTo','uOct','uAmb','uBeam','uGrain'])v(n,new THREE.Vector3());
 v('uOff',new THREE.Vector2());v('uRay',new THREE.Matrix3());v('uShade',0);v('uNearOn',0);
 }
 function material(k){
 const u={};for(const n of['uPic','uDep','uNoi','uSize','uProj','uCoc','uOff'].concat(PASS[k]))u[n]=U[n];
 return new THREE.ShaderMaterial(Object.assign({name:'lens.'+k,glslVersion:THREE.GLSL3,uniforms:u,vertexShader:VS,fragmentShader:HEAD+FS[k],depthTest:false,depthWrite:false,toneMapped:false},
 k==='rise'?{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor}:{blending:THREE.NoBlending}));
 }
 const _s=new THREE.Vector2(),_m4=new THREE.Matrix4(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_cc=new THREE.Color(),_cl=new THREE.Color();
 function warm(r){
 if(T.warm>NAMES.length)return false;
 if(!T.warm){
 if(!T.on){uniforms();T.on=true;}
 T.gl=r.getContext();
 if(!r.extensions.has('EXT_color_buffer_float')&&!r.extensions.has('EXT_color_buffer_half_float'))throw Error('no half-float targets');
 T.tri=new THREE.BufferGeometry();T.tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 T.cam=new THREE.Camera();T.noise=blue();T.vol=volume();U.uNoi.value=T.noise;U.uVol.value=T.vol;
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
 function passes(r,scene,cam,Z,t,step,after){
 const D=D3.u,mood=D3.mood(Z),R=T.rt,P=cam.projectionMatrix.elements,tn=LENS.tune,w=T.w,h=T.h,S=U.uStep.value;
 const ca=r.getClearAlpha();r.getClearColor(_cc);_cl.setRGB(undo(_cc.r),undo(_cc.g),undo(_cc.b));r.setClearColor(_cl,1);
 try{
 r.autoClear=true;r.setRenderTarget(R.scene);
 if(T.check&&T.gl.checkFramebufferStatus(T.gl.FRAMEBUFFER)!==T.gl.FRAMEBUFFER_COMPLETE)throw Error('its target for the scene is not complete');
 r.render(scene,cam);
 }finally{r.setClearColor(_cc,ca);}
 r.info.autoReset=false;r.autoClear=false;
 const I=r.info.render,calls=I.calls,tris=I.triangles,pts=I.points,lns=I.lines;
 cam.matrixWorld.extractBasis(_v,_v,_w);_m4.copy(cam.matrixWorld).invert();
 const rw=D.uRootW.value,up=_v.setFromMatrixColumn(rw,1).normalize().dot(_w);
 const f=Math.max(0.1,-_v.setFromMatrixPosition(rw).applyMatrix4(_m4).z-mood.focusHeight/Math.max(0.2,up)),ap=mood.aperture*tn.blur;
 U.uSize.value.set(w,h,1/w,1/h);U.uProj.value.set(P[14],P[10],P[0],P[5]);U.uOff.value.set(P[8],P[9]);
 U.uCoc.value.set(0.034*ap*h,f,-0.016*h,0.032*h);
 U.uDep.value=R.scene.depthTexture;U.uPic.value=R.scene.texture;
 const blur=step>1&&ap>0.004,air=step>2?mood.air*tn.air:0;
 if(step>1){
 _m4.multiplyMatrices(D.uCI.value,cam.matrixWorld);U.uRay.value.setFromMatrix4(_m4);U.uEye.value.setFromMatrixPosition(_m4);U.uTo.value.copy(mood.keyDir);
 const k=-Z*3.3219281,M=D.uMed.value,F=D.uFillA.value;U.uZoom.value.set(frac(k),t*0.004,-t*0.0016,t*0.0011);
 const q=Math.floor(k);U.uOct.value.set(frac(q*0.37),frac((q+1)*0.37),frac((q+2)*0.37));
 U.uAmb.value.set(M.x+0.12*F.x,M.y+0.12*F.y,M.z+0.12*F.z);
 const c=Math.max(M.x,M.y,M.z,1e-4),b=(k,m)=>k*(0.25+0.75*m/c),K=D.uKeyC.value;U.uBeam.value.set(b(K.x,M.x),b(K.y,M.y),b(K.z,M.z));
 U.uAirK.value.set(air>0.002?air:0,0.026,0.0075,0);U.uShade.value=tn.shade;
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
 if(after.length){r.clearDepth();for(const o of after){o.visible=true;r.render(o,cam);}}
 }
 const _px=new Uint8Array(4*256);
 function middle(){
 const g=T.gl;g.readPixels((g.drawingBufferWidth>>1)-8,(g.drawingBufferHeight>>1)-8,16,16,g.RGBA,g.UNSIGNED_BYTE,_px);
 let m=0;for(let i=0;i<1024;i++)if((i&3)!==3&&_px[i]>m)m=_px[i];return m;
 }
 function tile(r,scene,cam){
 const m=middle(),e=T.gl.getError();if(e)throw Error('the graphics card answered with error '+e);
 if(m<16){
 const u=D3.u.uFin.value;D3.u.uFin.value=1;r.setRenderTarget(null);r.autoClear=true;r.render(scene,cam);r.autoClear=false;D3.u.uFin.value=u;
 if(middle()>2*m+12)throw Error('its picture is black');
 cast(r,T.rt.out?'up':'finish',null);
 }
 T.check=0;
 }
 const NONE=[],_af=[null],_on=[];
 function draw(r,scene,cam,Z,t,dt){
 if(r.xr.isPresenting)return false;
 const U0=D3.u.uFin,step=LENS.step;
 if(!(step>0)||U0.value>0.5||r.getRenderTarget()){U0.value=1;if(!(step>0))pace(dt);return false;}
 const G=r.getContext();if(G.isContextLost()){fail('the graphics card took its context back');return false;}
 const auto0=r.autoClear,reset0=r.info.autoReset;let af=LENS.after||NONE;
 if(!LENS.after&&typeof GL!=='undefined'&&GL.sets&&GL.sets.scale&&GL.sets.scale.group){_af[0]=GL.sets.scale.group;af=_af;}
 _on.length=0;for(const o of af)if(o.visible)_on.push(o);
 let ok=false,why='';
 try{
 if(T.warm<=NAMES.length){while(G.getError()&&!G.isContextLost());while(warm(r));}
 r.getDrawingBufferSize(_s);if(T.step!==step||T.cw!==_s.x||T.ch!==_s.y){size(_s.x,_s.y,step);T.step=step;}
 if(T.check)while(G.getError()&&!G.isContextLost());
 for(const o of _on)o.visible=false;
 passes(r,scene,cam,Z,t,step,_on);
 ok=!G.isContextLost();if(!ok)why='the graphics card took its context back';
 }catch(e){why=String(e&&e.message||e);}
 for(const o of _on)o.visible=true;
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
 for(const k in U)if(U[k].value&&U[k].value.isTexture&&k!=='uNoi'&&k!=='uVol')U[k].value=null;
 T.step=-1;
 };
 function dispose(){
 sleep();for(const k in T.ps){T.ps[k].material.dispose();delete T.ps[k];}
 if(T.tri)T.tri.dispose();if(T.noise)T.noise.dispose();if(T.vol)T.vol.dispose();
 if(T.xr)T.r.xr.removeEventListener('sessionstart',T.xr);
 if(T.on)U.uNoi.value=U.uVol.value=null;
 T.tri=T.noise=T.vol=T.xr=T.gl=T.r=T.cam=null;T.warm=0;T.check=0;
 }
 function fail(why){
 LENS.why=why;LENS.step=LENS.top=0;if(typeof D3!=='undefined'&&D3.u&&D3.u.uFin)D3.u.uFin.value=1;
 try{dispose();}catch(e){}
 console.warn('The laptop\'s lens is off: '+why+'. The picture is drawn without it.');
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
 const LENS={step:first,top:first,can,auto:true,after:null,why:'',tune:{blur:1,glow:1,air:1,shade:1,vignette:1,grade:1,grain:1},draw,set,fail,dispose,
 warm:r=>{if(!LENS.step||r.xr.isPresenting)return false;try{return warm(r);}catch(e){fail(String(e&&e.message||e));return false;}},FS};
 return LENS;
})();
return LENS;
})();
const SCALE={
 win:0.6,y:-0.76,low:[104,206],nTop:7,nBot:-9,top:0.82,
 xr:{at:[1.368,1.4444,0.865],lean:-0.2,win:0.297,ry:-0.706,lx:0.297,top:0.52,bot:-0.434,cell:0.1,value:0.106},
 cell:26,value:30,tall:15,
 line:[1.6,2.6],fine:[5,14],
 shade:{page:0.7,vr:0.7,ar:0.85},
 grow:[0.1,0.3],
 eye:[0.83,2.92],
 lay:{len:1.2,rx:-0.6,ry:-0.76,lx:1.05,top:0.215,per:0.061,phone:0,cell:0.065,value:0.075,u:0.0025,side:1},
};
const SCALE_MARK_KEYS=[['the Earth','size_earth'],['the Alps’ arc','alps_arc'],['Vienna','size_city'],
 ['the ring road','ring_len'],['the Ferris wheel','wheel_h'],['a person','size_person'],['the liver','size_liver'],
 ['a lobule','size_lobule'],['the eye’s limit','eye_limit',1],['a liver cell','size_hepatocyte'],
 ['a red blood cell','rbc'],['the nucleus','size_nucleus'],['a mitochondrion','size_mito'],
 ['the limit of light','light_limit',1],['a nuclear pore','pore_w'],['a nucleosome','nuc_w'],['the double helix','size_helix']];
const SCALE_SAID=[['size_earth',0],['alps_arc',22.8],['size_city',31],['ring_len',42.8],['wheel_h',53.4],['size_person',58],
 ['size_liver',89.6],['size_lobule',111.6],['rbc',131.7],['eye_limit',134.5],['size_hepatocyte',139],['size_mito',149],
 ['size_nucleus',158.8],['light_limit',181.8],['nuc_w',195],['size_helix',209.4]];
function scaleRound(m){
 const U=[[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm']];
 const u=U.find(x=>m>=x[0]*0.999)||U[U.length-1],v=m/u[0],r=+v.toPrecision(v>=1000?3:2);
 return diveNum(r)+' '+u[1];
}
const SCALE_MARKS=(()=>{
 const out=[];
 for(const[name,key,grey]of SCALE_MARK_KEYS){
 const f=FACTS[key];
 if(!f||!(f.n>0)){if(typeof console!=='undefined')console.warn('dive scale: no FACTS.'+key+' ('+name+' left off the ladder)');continue;}
 out.push({name,key,L:Math.log10(f.n),size:scaleRound(f.n),grey:grey?1:0});
 }
 return out;
})();
const scaleLadY=L=>SCALE.lay.top-(SCALE.nTop-L)*SCALE.lay.per;
const scaleLadZ=y=>SCALE.nTop-(SCALE.lay.top-y)/SCALE.lay.per;
const scaleReadout=Z=>[diveBandAtZ(Z).name,diveView(Math.pow(10,Z))];
const SCALE_NAMES=SCALE_MARKS.map(()=>new Float64Array(3));
const SCALE_WAIT=0.82,SCALE_GAP=2;
const SCALE_TURN=(()=>{
 const T=[];for(const[key,t]of SCALE_SAID){const i=SCALE_MARKS.findIndex(m=>m.key===key);if(i>=0)T.push({i,a:t?diveZ(t-1.4):99,b:t?diveZ(t):98});}
 return T;
})();
const scaleSs=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const scaleLit=(Z,i)=>1-scaleSs(Math.abs(Z-SCALE_MARKS[i].L),0.3,0.7);
function scaleNames(Z){
 SCALE_NAMES.forEach((n,i)=>{n[0]=scaleLadY(SCALE_MARKS[i].L);n[1]=n[2]=0;});
 let c=0;while(c+1<SCALE_TURN.length&&Z<SCALE_TURN[c+1].a)c++;
 const G=SCALE.lay,gap=SCALE_GAP*G.cell,T=SCALE_TURN[c],u=Math.max(0,Math.min(1,(T.a-Z)/(T.a-T.b)));
 const clear=(y,y0)=>(Math.abs(y-y0)>=gap?y:y0+(y>y0?gap:-gap));
 const me=SCALE_NAMES[T.i],y=scaleLadY(SCALE_MARKS[T.i].L),old=c?SCALE_TURN[c-1]:null,nx=SCALE_TURN[c+1];
 me[0]=y;me[1]=1;me[2]=scaleLit(Z,T.i);
 if(G.side<0){if(old&&u<1){const o=SCALE_NAMES[old.i];o[1]=1-scaleSs(u,0,0.45);o[2]=scaleLit(Z,old.i);me[1]=scaleSs(u,0.45,0.9);}return;}
 if(old&&u<1){
 const y0=scaleLadY(SCALE_MARKS[old.i].L),o=SCALE_NAMES[old.i],on=scaleSs(u,0.35,0.9);
 o[0]=y0;o[1]=1-scaleSs(u,0,0.45);o[2]=scaleLit(Z,old.i);
 me[0]=y+(clear(y,y0)-y)*(1-scaleSs(u,0.45,0.85));me[1]=SCALE_WAIT+(1-SCALE_WAIT)*on;me[2]*=on;
 }
 if(nx){const n=SCALE_NAMES[nx.i];n[0]=clear(scaleLadY(SCALE_MARKS[nx.i].L),y);n[1]=SCALE_WAIT*(c?scaleSs(u,0.75,1):1);n[2]=0;}
}
const TAPE={n:12,keep:10.5,run:[-13.5,7.5],from:diveZ(215.7),to:diveZ(224.3),page:[22,38],xr:[.07,.135]},TAPE_U={value:new THREE.Vector2(-99,0)};
const tapeAt=Z=>{const u=(TAPE.from-Z)/(TAPE.from-TAPE.to),x=Math.max(0,Math.min(1,u));return TAPE_U.value.set(u<0?-99:TAPE.run[0]+(TAPE.run[1]-TAPE.run[0])*(1-Math.pow(1-x,1.4)),1-scaleSs(u,1,1.3));};
const TAPE_LIT=`float tapeOn(float x, float s) { return smoothstep(-0.5, 0.5, x) * (1.0 - smoothstep(${(TAPE.keep-1).toFixed(1)}, ${TAPE.keep.toFixed(1)}, x)) * step(${TAPE.run[0].toFixed(1)}, s); }
`;
const GOAL={name:'chromosome 4',from:[diveZ(175.6),diveZ(176.8)],to:[diveZ(186),diveZ(188)],at:[-0.30,0.20],line:[-0.045,0.03],xr:.094,tan:'#ecc4a0'};
function scaleHit(x,y,loose){
 const G=SCALE.lay,c=G.cell;x=(x-G.lx)*G.side;
 if(!loose&&(x<-3*c||x>7*c||y<scaleLadY(SCALE.nBot)-c||y>G.top+2*c))return null;
 let mark=-1;
 if(x>0.5*c){let best=0.95*c;
 for(let i=0;i<SCALE_MARKS.length;i++){const n=SCALE_NAMES[i],e=Math.abs(y-n[0]+0.4*c);if(n[1]>0.2&&e<best){best=e;mark=i;}}}
 if(!loose&&mark<0&&x>1.5*c)return null;
 return{z:scaleLadZ(y),mark};
}
SETS.scale=function(K){
 const{THREE}=K,set=K.newSet('scale'),col=K.rgb(DCOL.scale),lit=K.rgb(DCOL.lit),faint=K.rgb(DCOL.faint);
 const NT=SCALE.nTop,ND=18,NP=SCALE.nTop-SCALE.nBot+1,MK=SCALE_MARKS,NM=Math.max(1,MK.length),NG=121;
 const v3=c=>new THREE.Color(c[0],c[1],c[2]);
 const U={
 uZ:DIVE.u.uZ,uR:{value:new THREE.Vector4()},uL:{value:new THREE.Vector4()},uG:{value:new THREE.Vector4()},uT:{value:new THREE.Vector4()},
 uN:{value:Array.from({length:NM},()=>new THREE.Vector3())},uCol:{value:v3(col)},uLit:{value:v3(lit)},uGrey:{value:v3(faint)},uA:set.uA,uPx:K.U.uPx,uMap:{value:null},uSharp:{value:new THREE.Vector3(0,SCALE.line[0],0.75)},
 uTape:TAPE_U,uB:{value:Array.from({length:TAPE.n},()=>new THREE.Vector4(0,0,0,-1))},uRow:{value:new THREE.Vector2()},uGoal:{value:new THREE.Vector2()},uF:{value:new THREE.Vector3()},uX:{value:new THREE.Vector3(1,0,0)},uY:{value:new THREE.Vector3(0,1,0)},
 };
 const P=[];
 for(const under of[1,0]){
 const p=(k,a,b)=>P.push({k,a:a||0,b:b||0,under});
 p(1);for(let i=0;i<NG;i++)p(0,i);for(let i=0;i<ND;i++)p(2,NT-i);
 p(3,0);p(3,1);for(let i=0;i<NP;i++)p(4,NT-i);
 MK.forEach((m,i)=>p(7,m.L,i));MK.forEach((m,i)=>p(5,m.L,i));p(6);p(14);
 }
 const TW=1024,TH=1024,EM=36,RIM=13,UP=30,DOWN=9,HIGH=UP+DOWN+2*RIM,doc=typeof document!=='undefined'&&document.createElement?document:null;
 const font=w=>`${w} ${EM}px B612, system-ui, sans-serif`;
 let WIDE=5.5,now=false;
 const pix=doc?new Uint8Array(TW*TH):new Uint8Array([0]),tex=new THREE.DataTexture(pix,doc?TW:1,doc?TH:1,THREE.RedFormat);
 tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=!doc;U.uMap.value=tex;
 const text=(k,a,b,str,w)=>{for(const under of[1,0])P.push({k,a,b,under,str,w});};
 DIVE_RULER.forEach((t,i)=>{const n=NT-i;text(8,n,0,t,700);if(n>=SCALE.nBot&&n%3===0)text(9,n,0,t,700);});
 MK.forEach((m,i)=>{text(10,m.L,i,m.name,700);text(11,m.L,i,m.size,400);});
 for(let j=0;j<TAPE.n;j++)['A','T','G','C'].forEach((c,i)=>text(12,j,i,c,700));
 text(13,0,0,GOAL.name,700);
 P.sort((p,q)=>q.under-p.under);
 const NQ=P.length,aC=new Float32Array(NQ*12),aK=new Float32Array(NQ*16),aW=new Float32Array(NQ*8),uv=new Float32Array(NQ*8),ix=[];
 P.forEach((q,i)=>{
 aC.set([-1,-1,0,1,-1,0,1,1,0,-1,1,0],12*i);
 for(let j=0;j<4;j++)aK.set([q.k,q.a,q.b,q.under],16*i+4*j);
 ix.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3);
 });
 const far=1e12,fF=new Float64Array(TW),fV=new Int32Array(TW),fZ=new Float64Array(TW+1);
 const hull=(g,o,st,n)=>{
 let k=0;for(let q=0;q<n;q++)fF[q]=g[o+q*st];fV[0]=0;fZ[0]=-Infinity;fZ[1]=Infinity;
 for(let q=1;q<n;q++){let s;for(;;){const v=fV[k];s=(fF[q]-fF[v]+q*q-v*v)/(2*(q-v));if(s>fZ[k])break;k--;}fV[++k]=q;fZ[k]=s;fZ[k+1]=Infinity;}
 k=0;for(let q=0;q<n;q++){while(fZ[k+1]<q)k++;const d=q-fV[k];g[o+q*st]=d*d+fF[fV[k]];}
 };
 const words=(function*(){
 if(!doc)return;
 if(doc.fonts&&doc.fonts.load){const L=[font(400),font(700)],t0=performance.now();for(const f of L)doc.fonts.load(f).catch(()=>{});while(!now&&!L.every(f=>doc.fonts.check(f))&&performance.now()-t0<3000)yield'wait';}
 const cv=doc.createElement('canvas');cv.width=512;cv.height=HIGH;const cx=cv.getContext('2d',{willReadFrequently:true}),out=new Float64Array(512*HIGH),inn=new Float64Array(512*HIGH),done=new Map();cx.textBaseline='alphabetic';
 let x=0,y=0;WIDE=4;
 for(let i=0;i<NQ;i++){
 const q=P[i];if(!q.str)continue;const key=q.w+q.str;let r=done.get(key);
 if(!r){
 cx.font=font(q.w);const w=Math.min(512,Math.ceil(cx.measureText(q.str).width)+2*RIM);if(w===512)console.warn('dive scale: a name is wider than its canvas: '+q.str);
 if(x+w>TW){x=0;y+=HIGH;}r=[x,y,w];x+=w;done.set(key,r);if(y+HIGH>TH){console.warn('dive scale: the letters\' picture is too small');break;}
 cx.clearRect(0,0,512,HIGH);cx.fillStyle='#fff';cx.fillText(q.str,RIM,RIM+UP);const d=cx.getImageData(0,0,w,HIGH).data,N=w*HIGH;
 for(let j=0;j<N;j++){const a=d[4*j+3]/255,e=0.5-a;out[j]=a<=0?far:a>=1?0:e>0?e*e:0;inn[j]=a>=1?far:a<=0?0:e<0?e*e:0;}
 yield;
 for(const g of[out,inn]){for(let j=0;j<w;j++){hull(g,j,w,HIGH);if(j%100===99)yield;}yield;for(let j=0;j<HIGH;j++){hull(g,j*w,1,w);if(j%25===24)yield;}yield;}
 for(let j=0;j<N;j++)pix[TW*(TH-1-r[1]-(j/w|0))+r[0]+j%w]=Math.max(0,Math.min(255,Math.round(255*(0.5-(Math.sqrt(out[j])-Math.sqrt(inn[j]))/(2*RIM)))));
 yield;
 }
 const a=r[0]/TW,b=1-(r[1]+HIGH)/TH,c=(r[0]+r[2])/TW,e=1-r[1]/TH;uv.set([a,b,c,b,c,e,a,e],8*i);
 for(let j=0;j<4;j++)aW.set([r[2]/EM,HIGH/EM],8*i+2*j);
 if(q.k===10)WIDE=Math.max(WIDE,0.7*(r[2]-2*RIM)/EM);
 }
 tex.needsUpdate=true;geo.attributes.aW.needsUpdate=geo.attributes.uv.needsUpdate=true;
 })();
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(aC,3));geo.setAttribute('aK',new THREE.BufferAttribute(aK,4));geo.setAttribute('aW',new THREE.BufferAttribute(aW,2));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(ix);
 const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT; uniform vec3 uN[${NM}]; uniform vec3 uCol, uLit, uGrey, uF, uX, uY; uniform vec4 uB[${TAPE.n}]; uniform vec2 uTape, uRow, uGoal;
varying vec4 vC, vS; varying vec3 vT;
const vec2 EDGE = vec2(${(RIM/EM).toFixed(4)}, ${((RIM+DOWN)/EM).toFixed(4)});
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
${TAPE_LIT}const vec3 TAN = vec3(${new THREE.Color(GOAL.tan).toArray().map(v=>v.toFixed(3)).join(', ')}), LETTER[4] = vec3[4](${HELIX_LETTERS.map(h=>'vec3('+new THREE.Color(h).lerp(new THREE.Color('#ffffff'),.25).toArray().map(v=>v.toFixed(3)).join(', ')+')').join(', ')});
vec3 O = vec3(0.0), X = vec3(1.0, 0.0, 0.0), Y = vec3(0.0, 1.0, 0.0);
vec4 at(vec2 v) { return projectionMatrix * modelViewMatrix * vec4(O + X * v.x + Y * v.y, 1.0); }
void main() {
float k = aK.x, px = uG.z, side = uT.w > 1.5 ? -1.0 : 1.0, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol, quiet = mix(uGrey, uCol, 0.7); vT = vec3(uv, 0.0); vS = vec4(0.0);
if (k > 7.5 && k < 13.5) {
float e = 0.7 * uT.x; vec2 p;
if (k < 8.5) {
float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); e = 0.7 * uT.y; p = vec2(uR.x, uR.y + 21.0 * px);
} else if (k < 9.5) {
a = 1.0 - min(uT.w, 1.0); c = quiet; e *= 0.86; p = vec2(uL.x - 13.0 * px - (aW.x - 2.0 * EDGE.x) * e, ladY(aK.y) - 0.385 * e);
} else if (k > 12.5) {
a = uGoal.y * uG.w; e = uGoal.x; O = uF; X = uX; Y = uY; c = TAN; p = vec2(${GOAL.at[0].toFixed(3)} - (aW.x - 2.0 * EDGE.x) * e, ${GOAL.at[1].toFixed(3)} - 0.35 * e);
} else if (k > 11.5) {
vec4 b = uB[int(aK.y + 0.5)]; float s = uRow.x + aK.y, x = uTape.x - s; a = abs(b.w - aK.z) < 0.5 ? tapeOn(x, s) * uG.w : 0.0; O = b.xyz; X = uX; Y = uY; e = uRow.y; p = e * vec2(EDGE.x - 0.5 * aW.x, -0.35);
c = mix(LETTER[int(aK.z + 0.5)], vec3(1.0, 0.98, 0.93), uTape.y * exp2(-0.9 * max(x, 0.0)));
} else {
vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; p = vec2(uL.x + side * 21.0 * px, n.x - 0.385 * e);
if (k < 10.5) c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z); else { c = mix(quiet, uLit, 0.8 * n.z); p.y -= 1.12 * e; e *= 0.8; }
if (side < 0.0) p.x -= (aW.x - 2.0 * EDGE.x) * e;
}
if (a < 0.004) { gl_Position = OUT; return; }
vec4 q = at(p + e * (0.5 * aW - EDGE)); float u = q.w / (uPx * projectionMatrix[1][1]);
vS = vec4(u * ${EM}.0 / e, 0.0, 0.0, 0.0); vC = aK.w > 0.5 ? vec4(-1.0, px / u, min(5.2 * px / u, ${(RIM-1).toFixed(1)} / vS.x), a) : vec4(c, a); vT.z = 1.0;
gl_Position = at(p + e * (0.5 * (position.xy + 1.0) * aW - EDGE)); return;
}
if (k < 0.5) {
float i = aK.y, s = i * uG.x, t10 = step(abs(mod(i + 0.5, 10.0) - 0.5), 0.1), t100 = step(abs(mod(i + 0.5, 100.0) - 0.5), 0.1), five = step(abs(mod(i + 0.5, 5.0) - 0.5), 0.1);
float S = i < 0.5 ? 1e4 : uG.y * (t100 > 0.5 ? 100.0 : t10 > 0.5 ? 10.0 : 1.0), mid = five * (1.0 - t10);
a = mix(ss(${SCALE.fine[0]}.0 + 1.0, ${SCALE.fine[1]}.0, S), ss(${SCALE.fine[0]}.0, ${SCALE.fine[1]-5}.0, S), mid) * (1.0 - ss(0.9, 1.0, s)) * 0.8;
if (s > 1.0) a = 0.0;
float h = mix(5.0, 11.0, ss(1.0, 2.2, log(S) * 0.4342945)) * (1.0 + 0.45 * mid);
A = vec2(uR.x + uR.z * s, uR.y); B = A + vec2(0.0, h * px);
} else if (k < 1.5) { A = uR.xy; B = A + vec2(uR.z, 0.0); a = 0.75; }
else if (k < 2.5) {
float s = pow(10.0, aK.y - uR.w); a = ss(0.086, 0.094, s) * (1.0 - ss(0.88, 0.97, s)); A = uR.xy;
B = A + vec2(uR.z * min(s, 1.0), 0.0); wide = 3.2;
} else if (k < 3.5) {
float b = ladY(clamp(uZ, ${SCALE.nBot.toFixed(1)}, ${(NT+0.3).toFixed(1)}));
A = vec2(uL.x, aK.y < 0.5 ? ladY(${(NT+0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = 0.9; if (aK.y > 0.5) c = mix(uGrey, uCol, 0.15);
} else if (k < 4.5) {
float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2(side * (big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = 0.9; if (aK.y < uZ) c = mix(uGrey, uCol, big > 0.5 ? 0.4 : 0.15);
} else if (k < 5.5) {
vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(side * 6.0 * px, 0.0); c = mix(aK.y > uZ || n.y > 0.5 ? uCol : quiet, uLit, n.z * n.y); a = max(0.8 * uL.w, 0.9 * n.y);
} else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
else if (k > 13.5) { a = 0.9 * uGoal.y * uG.w; O = uF; X = uX; Y = uY; A = vec2(${(GOAL.at[0]+.02).toFixed(3)}, ${GOAL.at[1].toFixed(3)}); B = vec2(${GOAL.line.map(v=>v.toFixed(3)).join(', ')}); c = TAN; }
else {
vec3 n = uN[int(aK.z + 0.5)]; a = ss(0.0, 0.8, n.y) * uG.w; A = vec2(uL.x + side * 5.0 * px, ladY(aK.y)); B = vec2(uL.x + side * 16.5 * px, n.x); c = mix(mix(quiet, uCol, ss(0.82, 1.0, n.y)), uLit, n.z);
}
if (a < 0.004) { gl_Position = OUT; return; }


vec4 q = at(0.5 * (A + B));
float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? max(5.2 * px / u, 3.2) : uSharp.z + 0.25;
d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = aK.w > 0.5 ? vec4(-1.0, px / u, e, a) : vec4(c, a);
gl_Position = at(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x));
}`,fragmentShader:`uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.02, 0.03, 0.05);
void main() {

float d = vT.z > 0.5 ? (0.5 - texture2D(uMap, vT.xy).r) * ${(2*RIM).toFixed(1)} / vS.x - uSharp.x : vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
if (vC.r < 0.0) {
float r = vC.g, s = clamp(1.0 - d / vC.b, 0.0, 1.0); s = max(0.88 * (1.0 - smoothstep(0.55 * r, 2.0 * r, d)), uT.z * s * s);
gl_FragColor = vec4(DARK, s * pow(vC.a, 0.75) * uA); return;
}
float e = uSharp.z * (vT.z > 0.5 ? 0.7 : 1.0); gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-e, e, d)) * uA);
}`});
 const mesh=new THREE.Mesh(geo,mat);mesh.name='scale';mesh.frustumCulled=false;mesh.renderOrder=100;
 set.mats.push(mat);set.group.add(mesh);
 const _sm=new THREE.Matrix4(),_s0=new THREE.Vector3(),_s1=new THREE.Vector3(),_s2=new THREE.Vector3(),side={w:0,h:0,bare:null,x:0};
 function panelX(w,h){
 const bare=!!GL.bare;if(side.w===w&&side.h===h&&side.bare===bare)return side.x;
 const p=GL.wide&&!bare&&doc&&doc.getElementById('panel'),r=p&&p.getBoundingClientRect();if(r&&!r.width)return 0;
 side.w=w;side.h=h;side.bare=bare;return(side.x=r&&r.left<w/2?r.right:0);
 }
 function layout(){
 const G=SCALE.lay,c=typeof GL!=='undefined'&&GL.camera,g=set.group;
 if(DIVE.xr||!c||!c.projectionMatrix){
 const X=SCALE.xr,xr=DIVE.xr;
 let hx=0,hz=DIVE.seat.ahead/DIVE.seat.m;
 if(xr){
 if(typeof XR!=='undefined'&&XR.on&&GL.rig&&GL.world){_sm.compose(GL.world.position,GL.world.quaternion,GL.world.scale).premultiply(GL.rig.matrixWorld).invert();_s0.copy(XR.head).applyMatrix4(_sm);hx=_s0.x;hz=_s0.z;}
 g.position.set(X.at[0],X.at[1],X.at[2]);hx-=X.at[0];hz-=X.at[2];
 g.rotation.set(X.lean,hx*hx+hz*hz>0.02?Math.atan2(hx,hz):0,0,'YXZ');
 }
 G.len=2*X.win;G.rx=-X.win;G.ry=X.ry;G.lx=X.lx;G.top=X.top;G.per=(X.top-X.bot)/(NT-SCALE.nBot);G.phone=xr?2:0;G.side=xr?-1:1;G.cell=X.cell;G.value=X.value;G.u=X.cell/SCALE.cell;
 return G.len*(typeof XR!=='undefined'&&XR.viewH||1600)*0.5*SCALE.eye[0]/SCALE.eye[1];
 }
 G.side=1;g.position.set(0,0,0);g.updateWorldMatrix(true,false);
 _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
 _s0.set(0,0,0).applyMatrix4(_sm);_s1.set(1,0,0).applyMatrix4(_sm);_s2.set(0,1,0).applyMatrix4(_sm);
 const bx=_s1.x-_s0.x,by=_s2.y-_s0.y;
 if(!(bx>1e-6&&by>1e-6))return 400;
 const w=typeof innerWidth==='number'?innerWidth:1280,h=typeof innerHeight==='number'?innerHeight:800,u=2/(by*h);
 const phone=w<640||h<500?1:0,lying=phone&&w>h,xR=(1-_s0.x)/bx,xL=(-1-_s0.x)/bx,yT=(1-_s0.y)/by;
 const cell=SCALE.cell*(phone?0.73:1)*u,right=xR-(phone?6:14)*u,names=WIDE*cell+5*u;
 G.cell=cell;G.value=SCALE.value*(phone?0.83:1)*u;G.u=u;G.phone=phone;G.ry=phone?SCALE.y:Math.min(SCALE.y+0.12,(-1-_s0.y)/by+SCALE.low[GL.bare?1:0]*u);
 G.lx=Math.min(lying?330*u:xR,right-names-16*u);
 const from=Math.max(xL+24*u,phone?-9:panelX(w,h)*2/(bx*w)+xL+28*u),to=phone?xR-24*u:G.lx-4.6*cell;
 G.len=Math.min(2*SCALE.win,Math.max(0.5,to-from));G.rx=Math.max(from,Math.min(to-G.len,-0.5*G.len));
 G.top=lying?yT-72*u:phone?yT-128*u:Math.min(G.ry+SCALE.tall*cell,SCALE.top,yT-84*u);
 G.per=Math.max(0.02,(G.top-(lying?yT-(h-174)*u:phone?SCALE.y+60*u:G.ry))/(NT-SCALE.nBot));
 return G.len/u;
 }
 const _tq=new THREE.Quaternion(),_ti=new THREE.Quaternion(),_tt=new THREE.Vector3(),_tn=new THREE.Vector3(),_tx=new THREE.Vector3(),_ty=new THREE.Vector3();
 function facing(){
 if(DIVE.xr){_tx.set(1,0,0);_ty.set(0,DNA_SEAT[2],-DNA_SEAT[1]).normalize();}else{const e=GL.camera.matrixWorld.elements;_tx.set(e[0],e[1],e[2]);_ty.set(e[4],e[5],e[6]);}
 _ti.copy(set.group.quaternion).invert();U.uF.value.copy(set.group.position).negate().applyQuaternion(_ti);U.uX.value.copy(_tx).applyQuaternion(_ti);U.uY.value.copy(_ty).applyQuaternion(_ti);
 }
 function row(Z){
 const f=tapeAt(Z).x,H=DIVE.sets.helix,B=U.uB.value;if(f<-90||!H||!H.group.visible){for(const b of B)b.w=-1;return;}
 const A=FORMS.anchor('dna.way'),k=1/dnaUnit(Z),u=DIVE.xr?1:SCALE.lay.u,ends=DIVE.xr?TAPE.xr:TAPE.page,e=Math.max(ends[0]*u,Math.min(ends[1]*u,0.36*k)),first=Math.ceil(f-TAPE.keep-0.5);
 _tq.copy(DIVE.root.quaternion).multiply(H.group.quaternion);_tn.copy(_ty).multiplyScalar((DIVE.xr?-1:1)*(1.3*k+0.7*e));
 for(let j=0;j<TAPE.n;j++){const o=8*(first+j-HELIX_FROM);_tt.set(A[o],A[o+1],A[o+2]).multiplyScalar(k).applyQuaternion(_tq).add(_tn).sub(set.group.position).applyQuaternion(_ti);B[j].set(_tt.x,_tt.y,_tt.z,A[o+7]%4);}
 U.uRow.value.set(first,e);
 }
 return Object.assign(set,{
 params:{},labels:[],anchors:{focus:[0,0,0]},atlas:[],words,
 cam:{default:[0,0,3.5,0,0,0]},
 prime:[geo,tex],
 update(S){
 if(!tex.version){now=true;for(const x of words);}
 const Z=S.dz,G=SCALE.lay,long=layout(),lg=Z+Math.log10(G.len/2);
 const m=Math.ceil(Math.log10(SCALE.fine[0]/long)+lg-1e-9),step=Math.pow(10,m-lg);
 U.uR.value.set(G.rx,G.ry,G.len,lg);U.uL.value.set(G.lx,G.top,G.per,scaleSs(G.per/G.u,18,28));
 if(DIVE.xr)U.uSharp.value.set(SCALE.grow[1],SCALE.line[1],1.25);else U.uSharp.value.set(SCALE.grow[0],SCALE.line[0],0.75);
 const lm=typeof XR!=='undefined'&&XR&&XR.lm;
 U.uG.value.set(step,step*long,G.u,DIVE.xr&&lm==='hidden'?0:1);
 U.uT.value.set(G.cell,G.value,DIVE.xr?(DIVE.ar?SCALE.shade.ar:SCALE.shade.vr):SCALE.shade.page,G.phone);
 facing();row(Z);U.uGoal.value.set(DIVE.xr?GOAL.xr:0.7*G.cell,scaleSs(-Z,-GOAL.from[0],-GOAL.from[1])*(1-scaleSs(-Z,-GOAL.to[0],-GOAL.to[1])));scaleNames(Z);for(let i=0;i<MK.length;i++){const n=SCALE_NAMES[i];U.uN.value[i].set(n[0],n[1],n[2]);}
 },
 counts(){return{draws:1,tris:2*NQ,points:0,segs:0};},
 });
};
const EARTH=(()=>{
 const EYE='mat3 B = mat3(uDraw); float m2 = dot(B[0], B[0]); vec3 e = (uEyeC - uDraw[3].xyz) * B / m2;';
 const WATER=`uniform highp vec4 uEs, uGl, uPl, uSh, uHz; uniform highp vec3 uSun, uAmb, uAir; uniform highp vec3 uReach;
vec3 d3Sky(float nv) { float f = 1.0 - nv; f *= f; return uAir * mix(vec3(0.30, 0.47, 0.82), vec3(1.0, 1.05, 1.08), f) * (0.028 + 0.60 * f * f); }
float d3Thick(float nv) { return (1.0 - exp2(-uHz.x / (nv + uHz.y))) * uEs.w; }

float d3Pool(vec2 p) {
vec2 q = (p - uPl.xy) * uPl.zw, m = p * exp2(3.3219281 * uZ - 11.0) + vec2(2.0, 0.6); float s = sin(0.62 * m.x + 1.3 * sin(0.53 * m.y + 0.4)) + sin(1.07 * m.y + 1.5 * sin(0.41 * m.x + 1.9)) + 0.5 * sin(1.9 * m.x - 1.3 * m.y);
vec2 o = p - uPl.xy; return max(-0.25, 1.0 + uReach.z * exp2(-uReach.y * dot(o, o)) - exp2(-uReach.x * dot(p, p)) * (1.0 - exp2(-dot(q, q))) - 1.25 * smoothstep(0.7, 1.5, s) * smoothstep(4.75, 4.45, uZ) * smoothstep(3.40, 3.75, uZ));
}

vec3 d3Water(vec3 V, vec3 n, float s) {
float nv = max(dot(n, V), 0.0), k = 1.0 - nv, f = k * k; f *= f * k; f = 0.055 + 0.52 * f; float w = max(dot(normalize(-V.xz), normalize(uKey.xz)), 0.0) * k; vec3 sun = uSun * mix(uSh.w, 1.0, s), amb = uAmb * mix(uSh.rgb, vec3(1.0), s);
return vec3(0.0125, 0.0275, 0.0285) * (amb * 0.75 + sun * (0.25 + 1.6 * max(dot(n, uKey), 0.0))) * (1.0 - f) + (uAir * mix(vec3(0.55, 0.84, 1.28), vec3(1.30, 1.34, 1.38), k * k) + sun * vec3(0.17, 0.10, 0.045) * (w * w)) * f;
}
vec2 d3Glint(vec3 V) { vec3 h = V + uKey; return (h.xz / h.y - uGl.xy) * (1.2011 / sqrt(uGl.z)); }
`;
 const LIGHT=`float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), low = 1.0 / (up + 0.05) - uEs.x; vec3 X = vec3(-0.06, -0.13, -0.26) * uHz.z;

float t = (mu - 0.02) * 9.5; vec3 band = mix(vec3(0.58, 0.30, 0.25), vec3(0.95, 0.58, 0.29), smoothstep(-0.05, 0.08, mu)) * (exp2(-t * t) * uGr.w);
`,LAID=`float day = smoothstep(-0.10, 0.10, mu), air = d3Thick(nv), o = 1.0 - air, pool = d3Pool(p.xz * sqrt(dot(B[0], B[0])));
vec3 T = exp2(X * low) * day, sky = uAmb * mix(uSh.rgb, vec3(1.0), pool) * ((0.03 + day) * o), lOver = uAir * mix(vec3(1.0), mix(vec3(0.58, 0.88, 1.42), vec3(1.0), air), clamp(1.4 - 14.0 * uHz.x, 0.0, 1.0)) * T * air + band * uSun * (0.006 + 0.07 * air) + vec3(0.0016, 0.0036, 0.0105) * ((1.0 - day) * (0.55 + 2.0 * air)),
lSun = uSun * T * (mix(uSh.w, 1.0, pool) * 4.0 * o * uGr.z * (up + 0.04) / (up + 0.30)) + sky * vec3(0.52, 0.30, 0.0), lAmb = sky * vec3(0.80, 0.94, 1.16) + (band * uSun * 0.17 + vec3(0.030, 0.056, 0.118) * (1.0 - day)) * o;
`;
 const MOVE=WATER+`varying highp vec3 vSun, vAmb, vRef; varying highp vec4 vOver, vG, vQ, vLs;
uniform highp vec4 uAirR, uGr, uTi;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0); vQ = vec4(0.0); vG = vUv.xyxy; float h = vUv.y * vUv.y;
if (vKind.x > 2.5) {

float d = 27.0 / sqrt(m2), s = d * 0.0011; vec3 r = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
float mid = 1.0 - step(0.1, abs(vUv.x - 0.5) + abs(vUv.y - 0.5)); p = e + n * d + (r * (vUv.x - 0.5) - cross(n, r) * (vUv.y - 0.5)) * (2.0 * s);
vOver = vec4(mix(vec3(1.0, 0.82, 0.62), vec3(0.70, 0.82, 1.0), vKind.w) * (mid * vKind.y * uAirR.w * (1.0 - uMed.w)), 0.0); return;
}
if (vKind.x > 1.5) {



vec3 a = e + vec3(0.0, uAirR.y, 0.0); float d = length(a), x = (uAirR.y + uAirR.x * (1.0 + 0.8 * uMed.w)) / d, dip = acos(min(uAirR.y / d, 1.0)); a /= d;
float w = dip - acos(min(x, 1.0)) + 30.0 * max(x - 1.0, 0.0), up = w * (h - 0.004) - dip, f = vUv.x * 6.2831853;
vec3 u = normalize(cross(a, abs(a.x) < 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0))), v = cross(a, u);
p = e + ((u * cos(f) + v * sin(f)) * cos(up) + a * sin(up)) * (1.004 * d * sin(dip)); n = normalize(p + vec3(0.0, uAirR.y, 0.0));
}
vec3 V = normalize(e - p); ${LIGHT}  if (vKind.x > 1.5) {

float g = exp2(-uHz.w * h) * (1.0 - 0.85 * uMed.w), day = smoothstep(-0.16, 0.12, mu);
vOver = vec4((uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.20, 1.08, 0.94) + vec3(0.36, 0.08, -0.14) * (1.0 - uHz.w / 34.0), g) * day + band * uAir * (1.6 * g)) * (exp2(-8.5 * h) * (1.0 - h) * uAirR.z * (1.0 - 0.65 * uMed.w)), 0.0);
} else {
${LAID}    vOver = vec4(lOver, 1.0); vSun = lSun; vAmb = lAmb;

{ float f = (1.0 - exp2(-25.0 * uReach.x * dot(p.xz, p.xz) * m2)) * clamp(1.25 - 1.25 * uSh.w, 0.0, 1.0); vec3 c = mix(vec3(1.0), vec3(0.50, 0.80, 1.12), f); vAmb = (vAmb + 0.17 * f * vSun) * c; vSun *= (1.0 - 0.68 * f) * c; }
vRef = d3Sky(nv) * T * (1.3 * o); vec3 vHalf = normalize(V + uKey); { float k = 1.0 - max(dot(vHalf, V), 0.0); k = k * k * k * k * k; vLs.x = 3.43 * uEs.y * day * o * (0.02 + 0.98 * k) / max(0.25, 0.35 * (up + nv)); }
if (uGr.x > 0.0) { vG = vec4(p.xz, uTi.x * p.x - uTi.y * p.z, uTi.y * p.x + uTi.x * p.z) * uGr.x; float f = uGr.y * (0.40 + 0.60 * smoothstep(0.08, 0.18, vUv.y)), near = smoothstep(1.5, 5.0, 8.0 * nv * length(p.xz) / distance(p, e)) * smoothstep(4.9, 4.5, uZ); vLs.zw = near * vec2(1.0, 0.00015); vec2 k = f * vec2(1.0 + near * (0.8 - 1.2 * uTi.z), uTi.z * (1.0 + 1.0 * near)); vQ.xyz = vec3(k, 0.5 * (k.x + k.y)); } else vQ.w = (1.0 - smoothstep(-0.10, 0.06, mu)) * uEs.z * o;
vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf);
}
}`;
 const LAND_BODY=`varying highp vec3 vSun, vAmb, vRef; varying highp vec4 vOver, vG, vQ, vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi; uniform highp float uSoft;
void d3Body(inout Surf s, vec3 L) {
float b = texture2D(uDusk, vG.xy).r, c = texture2D(uDusk, vG.zw).r, q = b * vQ.x + c * vQ.y - vQ.z; vec2 u = vUv + (vec2(b, c) - 0.5) * vLs.w; vec4 a = texture2D(uDay, u); float d = 5.0 * texture2D(uFine, u, uSoft).r - 2.5;
a.rgb *= exp2(mix(d, clamp(2.8 * d, -0.7, 0.7), vLs.z) + q * clamp(9.0 * a.g, 0.25, 1.0)) + vec3(0.60, 0.12, -0.32) * (q * uTi.w);
s.sun = 0.0; s.ao = 0.0; s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + (vRef + uSun * (vLs.x * exp2(vLs.y))) * clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w) + vOver.rgb; d3Hz.x *= vOver.a;
}`;
 const RIVER_MOVE=WATER+`varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform highp vec4 uWide, uBand; uniform highp float uLift, uWind;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.12) / uWide.x, own = 600.0 * vKind.w, W = max(max(own, px) + px, uBand.x * vKind.z);
vec3 V = normalize(e - p); float air = d3Thick(max(dot(n, V), 0.0));
float pool = d3Pool(p.xz * sqrt(m2)), gold = min(uReach.z, 1.0); vWat = vec4(d3Water(V, n, pool) * ((1.0 - air) * (1.0 + mix(0.9, -0.8, gold) * smoothstep(60.0, 200.0, px))), 0.0); vVeil = vec4(uAir * air, 0.0); { vec2 g = d3Glint(V); vWat.a = g.x; vVeil.a = g.y; }
vBar = (uAmb * mix(uSh.rgb, vec3(1.0), pool) * vec3(0.020, 0.034, 0.020) + uSun * mix(uSh.w, 1.0, pool) * vec3(0.040, 0.054, 0.018)) * (1.0 - air); vGl = uSun * mix(vec3(1.0, 0.83, 0.56), vec3(1.0, 0.55, 0.23), gold) * (uGl.w * (1.0 - air)); float x = (vKind.y * 2.0 - 1.0) * W, l = max(own, px), k = vKind.z * smoothstep(120.0, 60.0, px), b = 0.35 * k * px / (20.0 + 2.5 * px);
vRiv = vec4(x, l / px + 0.5, 1.0 / px, k); vTell = vec4(vec3(2.0 * uBand.z, 5.0, -uBand.z - 2.5) / px + vec3(0.0, 0.0, 0.5 + 2.5 / px), 0.55 * k); vBank = vec4(1.0 - 0.35 * k - 0.5 * b, b, min(46.0 / px, 6.0), smoothstep(170.0, 50.0, px));
p += cross(n, t) * (x * uWide.x); p = mix(p, e, uWide.z); vAt = vec4(vUv.x, vUv.y + x / uBand.x * uBand.y, vec2(dot(p.xz, vec2(0.8, 0.6)) * 3.0, dot(p.xz, vec2(-0.6, 0.8))) * uWind); vBank.x = max(vBank.x, 0.5); vUv = vec2(sqrt(own / l), 10.0 / uBand.x);
}`;
 const RIVER_BODY=`varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform sampler2D uRiver; uniform highp vec4 uWide;
void d3Body(inout Surf s, vec3 L) {
vec3 h = (texture2D(uNoise, vAt.zw).rgb - 0.5) * vBank.w; float o = abs(vRiv.x), d = texture2D(uRiver, vAt.xy).r * vTell.x + h.b * vTell.y + vTell.z; vec2 g = vec2(vWat.a, vVeil.a) + h.rg;
s.sun = 0.0; s.ao = 0.0; vec3 c = (vWat.rgb * (0.99 + 0.50 * h.r) + vGl * exp2(2.4 * h.r - 0.44 - dot(g, g))) * min(vBank.x + d * vBank.y, 1.0);
s.glow = mix(vBar, c, mix(1.0, clamp(d, 0.0, 1.0), vRiv.w)) + vVeil.rgb; d += vBank.z * clamp(3.0 * h.g + 0.6, 0.0, 1.0);
d3Hz.y *= mix(clamp(vRiv.y - o * vRiv.z, 0.0, 1.0) * vUv.x, clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w;
}`;
 const PUFF_MOVE=`varying highp vec3 vK, vC, vD, vE; uniform highp vec4 uPuff; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
if (uPuff.y < 0.0) p.xz -= normalize(uKey.xz) * uPuff.z;
vec3 V = e - p; float d = length(V), a = aCol.a * 6.2831853, s = uPuff.x * aCol.b * aCol.b; V /= d; vec2 c = vec2(mod(vKind.x, 2.0), floor(vKind.x * 0.5)) * vec2(2.0, -2.0) + vec2(-1.0, 1.0);

float f = vKind.y, tall = mix(1.0 - 0.70 * f, 1.0 + 0.9 * f, V.y * V.y);
vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), V)), u = cross(V, r), x = r * cos(a) + u * sin(a), y = u * cos(a) - r * sin(a), o = (r * ((cos(a) * c.x - sin(a) * c.y) * (1.0 + 0.9 * f)) + u * ((sin(a) * c.x + cos(a) * c.y) * tall)) * s; p += o;
vK = vec3(dot(uKey, x), dot(uKey, y), dot(uKey, V)); float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0);
vC = uSun * vec3(4.0, 3.2, 2.15) * (aCol.r * aCol.r * (1.0 - air)); vD = (uAmb * vec3(0.44, 0.64, 0.66) * (aCol.g * aCol.g) + uSun * vec3(0.12, 0.09, 0.06)) * (1.0 - air) + uAir * (0.9 * air);
vE = vec3((aBake.x * 3.0 + o.y / s) / tall, abs(uPuff.y) * aBake.z * smoothstep(0.7, 1.6, s / (uPuff.w * d)), z * z);
if (uPuff.y < 0.0) { vC = vec3(0.0); vD = uAir * 0.12; vE.xz = vec2(3.0, 0.0); }
}`;
 const PUFF_BODY=`varying highp vec3 vK, vC, vD, vE; uniform sampler2D uSkin;
void d3Body(inout Surf s, vec3 L) {
vec4 m = texture2D(uSkin, vUv); float a = m.a * smoothstep(-0.10, 0.42, vE.x) * vE.y, l = clamp(0.36 + dot(m.rg - 0.5, vK.xy) * 1.9 + 0.20 * vK.z, 0.0, 1.35);
s.sun = 0.0; s.ao = 0.0; s.glow = vC * (l * (0.55 + 0.45 * m.b) + vE.z * (1.0 - m.a)) + vD * (0.42 + 0.34 * m.b + 0.35 * min(vE.x, 1.0)); d3Hz.y *= a;
}`;
 const LAMP_MOVE=`uniform highp vec4 uOn; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 u = normalize(p + vec3(0.0, uOn.x, 0.0)); float mu = dot(u, uKey);
vCol.rgb *= smoothstep(0.02, -0.07, mu + 0.05 * (vKind.y - 0.5)) * smoothstep(0.02, 0.20, dot(u, normalize(e - p))) * uOn.w; p = mix(p, e, 0.010);
}`;
 let U=null,zU=NaN;
 function shared(){
 if(U)return U;const day=FORMS.tex('earth.day'),fine=FORMS.tex('earth.fine.r'),dusk=FORMS.tex('earth.dusk.r'),grain=FORMS.tex('earth.grain.r');grain.wrapT=THREE.RepeatWrapping;for(const t of[day,fine,dusk,grain])t.wrapS=THREE.RepeatWrapping;day.anisotropy=fine.anisotropy=grain.anisotropy=16;
 U={uDay:{value:day},uFine:{value:fine},uDusk:{value:dusk},uEs:{value:new THREE.Vector4()},uGr:{value:new THREE.Vector4(0,0,1,1)},uAirR:{value:new THREE.Vector4(.016,1,0,0)},uSun:{value:new THREE.Vector3()},uAmb:{value:new THREE.Vector3()},uAir:{value:new THREE.Vector3()},uGl:{value:new THREE.Vector4(0,0,.03,0)},uHz:{value:new THREE.Vector4(.1,.055,0,1)},uPl:{value:new THREE.Vector4(0,0,1,1)},uSh:{value:new THREE.Vector4(1,1,1,1)},uReach:{value:new THREE.Vector3()},uTi:{value:new THREE.Vector4(0,0,0,0)},uSoft:{value:.35}};U.uDusk.pics=[dusk,grain];U.uLater={value:grain};return U;
 }
 const at=(T,Z)=>{for(let i=1;i<T.length;i++)if(Z>=T[i][0]){const a=T[i-1],b=T[i],f=Math.min(1,Math.max(0,(a[0]-Z)/(a[0]-b[0])));return a[1]+(b[1]-a[1])*f*f*(3-2*f);}return T[T.length-1][1];};
 const SHEEN=[[7.3,.55],[6.4,.5],[5.8,.40],[2,.4]],LAMPS=[[7.3,2.0],[6.4,1.9],[6.0,1.2],[5.72,0]],VEIL=[[7.3,1],[4.4,1],[3.4,.95],[2.6,.5]];
 const LIT=[[7.3,1.45],[6.4,1.85],[5.7,2.45],[5.4,2.35],[4.6,2.35],[4.2,2.45],[3.6,2.25],[3.3,2.0],[3,1.9],[2.6,1.96]],SKYLIT=[[6.4,1],[5.7,1.2],[5.4,1.25],[4.6,1.45],[4.2,1.6],[3.6,2.0],[3.3,2.7],[3,3.3]],
 GOLD=[[6.3,0],[5.6,1]],REDDEN=[[6.36,1],[5.95,.1]],GLOW=[[6.3,34],[5.3,11]],AIR=[[5.4,.10],[4.4,.028]],NEAR=[[5.4,.055],[4.4,.0056]],HAZE=[[5.1,0],[4.2,1]];
 const POOL=[7000,1000,.66],WIDE=[[5.9,330000],[5.0,150000],[4.2,110000]],SHADY=[[6.36,1],[5.9,.66]],SHADE=[.76,.90,1.03],EMBER=[[6.2,0],[5.75,.35],[4.9,.35],[3.6,.40],[2.6,0]];
 const FIELDS=[[5.7,.40],[4.9,.42],[4.3,.66],[3.8,.85],[2,.85]],WIDER=[[5.4,0],[4.9,.7],[4.4,.9],[4.15,0]],FINER=[[4.15,0],[3.95,1.0],[3.7,1.0],[2,1.0]],DYE=[[4.2,1],[3.8,.25]],GLINT=[[6.1,0],[5.6,1.5],[3.6,1.5],[3.1,.3],[2.4,0]],RIPPLE=.045,GOLDEN=[[6.25,0],[5.8,3.4],[5.4,2.4],[4.9,.95],[4.4,.75],[3.6,.75],[3.38,0]],WIND=[[5.7,.10],[4.9,.035],[4.4,.0045]],BAND=[[6.4,1],[5.9,.2],[5.7,.04]],TILE=5.7;
 const DUSK=[[6.75,0],[6.2,1],[4.6,1],[4.02,0]],DSUN=[2.45,1.64,.90],DSKY=[.40,.90,1.50],DVEIL=[.42,.98,1.70],DAIR=[[6.6,0],[6.0,.12],[5.2,.09],[4.5,.06],[4.0,0]],DWIDE=[[6.3,1100000],[5.7,130000],[5.4,62000],[5.0,28000],[4.5,13000],[4.1,12000]],DSHADY=.42,DPOOL=[-2600,900],DFULL=[[6.6,1],[6.05,1.6],[5.75,.95],[5.0,1],[4.6,.85],[4.4,.68],[4.1,.72]],PATCH=[[5.95,0],[5.55,3.2],[5.0,2.4],[4.6,1.3],[4.3,1.1],[4.03,0]];
 const pale=(v,c,k,s)=>{const g=.3*c.x+.59*c.y+.11*c.z;return v.set((c.x+(g-c.x)*k)*s,(c.y+(g-c.y)*k)*s,(c.z+(g-c.z)*k)*s);};
 let up=null;const _glv=new THREE.Vector3(),bend=(x,h,s)=>{
 if(!up){const d=PL.danube();let k=0;d.forEach((p,i)=>{if(Math.hypot(p[0],p[1])<Math.hypot(d[k][0],d[k][1]))k=i;});up=d.slice(0,k+1).reverse();}
 const l=Math.hypot(s.x,s.z)*h,of=p=>(p[0]*s.z+p[1]*s.x)/l;let i=1;while(i<up.length-1&&of(up[i])>-x)i++;
 const a=up[i-1],b=up[i],u=of(a),v=of(b),f=Math.min(1,Math.max(0,(u+x)/(u-v||1)));return[(a[0]+(b[0]-a[0])*f)/h,-(a[1]+(b[1]-a[1])*f)/h];
 };
 const onPage=()=>D3.u.uSeat.value.length()<3.7;
 function light(Z){
 if(Z===zU)return;zU=Z;const page=onPage(),eve=page?at(DUSK,Z):0,g=Z<TILE,D=D3.u,k=D.uKeyC.value,y=.3*k.x+.59*k.y+.11*k.z;U.uEs.value.set(1/(Math.max(D.uKey.value.y,0)+.05),at(SHEEN,Z),at(LAMPS,Z)*D.uLamps.value,at(VEIL,Z));
 U.uDusk.value=U.uDusk.pics[g?1:0];U.uSoft.value=g?0:.35;U.uGr.value.set(g?ZF('size_region')/2/13000:0,g?at(FIELDS,Z):0,at(LIT,Z),at(BAND,Z));
 {const n=Z<4.15,s=n?5.3:.37;U.uTi.value.set(.8*s,.6*s,g?at(n?FINER:WIDER,Z):0,at(DYE,Z));}
 {const f=at(GOLD,Z),e=at(EMBER,Z),v=pale(U.uSun.value,k,.56*(1-f),1);v.set(v.x*(1+.26*e),v.y*(1-.13*e),v.z*(1-.34*e));}pale(U.uAmb.value,D.uFillA.value,.22*(1-at(HAZE,Z)),at(SKYLIT,Z));if(eve){const k=at(DFULL,Z),tint=(v,c,k)=>v.set(v.x*(1+(c[0]*k-1)*eve),v.y*(1+(c[1]*k-1)*eve),v.z*(1+(c[2]*k-1)*eve));tint(U.uSun.value,DSUN,k);tint(U.uAmb.value,DSKY,Math.max(k,1));}U.uAir.value.set(.21*(1+(DVEIL[0]-1)*eve),.27*(1+(DVEIL[1]-1)*eve),.37*(1+(DVEIL[2]-1)*eve)).multiplyScalar(y);
 {const f=at(HAZE,Z),m=D.uMed.value,v=U.uAir.value;v.set(v.x+(m.x*1.08-v.x)*f,v.y+(m.y*1.08-v.y)*f,v.z+(m.z*1.08-v.z)*f);const h=Math.pow(10,Z)/2,w=(at(WIDE,Z)+(at(DWIDE,Z)-at(WIDE,Z))*eve)/h;U.uHz.value.set(at(AIR,Z)+(page?at(DAIR,Z):0),at(NEAR,Z),at(REDDEN,Z),at(GLOW,Z));U.uPl.value.set((POOL[0]+(DPOOL[0]-POOL[0])*eve)/h,(POOL[1]+(DPOOL[1]-POOL[1])*eve)/h,1/w,1/w/POOL[2]);
 const left=at(SHADY,Z)*(1+(DSHADY-1)*eve),q=(1-left)/(1-SHADY[1][1]);U.uSh.value.set(...SHADE.map(c=>1+(c-1)*q),left);U.uReach.value.set((h/3500000)**2,(h/8500)**2,page?at(PATCH,Z):0);}
 {const w=U.uGl.value;w.set(0,0,page?at(WIND,Z):RIPPLE,at(GLINT,Z)*(page?at(GOLDEN,Z):1));if(page&&w.w>0){const e=D.uSeat.value,b=bend(.28,Math.pow(10,Z)/2,e),v=_glv.set(e.x-b[0],e.y,e.z-b[1]).normalize().add(D.uKey.value);w.x=v.x/v.y;w.y=v.z/v.y;}}
 }
 const street=(f,v)=>{const up=Math.max(D3.u.uKey.value.y,0),a=U.uAmb.value,c=U.uSun.value,n=U.uGr.value.z*(up+.04)/(up+.30),to=(i,warm,all)=>1-f*(c[i]*n+1.03*a[i]*warm)/(c[i]*n+1.03*a[i]*all);return v.set(to('x',.13,.93),to('y',.075,1.015),to('z',0,1.16));};
 const level=(Z,v)=>{
 light(Z);const D=D3.u,u=U.uHz.value,s=D.uSeat.value,up=Math.max(D.uKey.value.y,0),air=(1-Math.pow(2,-u.x/(s.y/s.length()+u.y)))*U.uEs.value.w,o=1-air,a=U.uAmb.value,c=U.uSun.value,m=1.03*o,n=o*U.uGr.value.z*(up+.04)/(up+.30),t=Math.min(1,Math.max(0,(Z-3.5)/.5)),k=1-.22*t*t*(3-2*t);
 return v.set((c.x*n+a.x*m*.93)*.44*k,(c.y*n+a.y*m*1.015)*.45*k,(c.z*n+a.z*m*1.16)*.48*k,air);
 };
 const over=(m,whole)=>{m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;if(whole){m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;}return m;};
 const some=(...n)=>{const u=shared(),o={};for(const k of n)o[k]=u[k];return o;};
 const ground=(geo,own)=>D3.mat('dry',{geo,pull:true,move:MOVE,body:LAND_BODY,uniforms:Object.assign({},shared(),own)});
 const river=(geo,own)=>over(D3.mat('dry',{geo,pull:true,side:'both',move:RIVER_MOVE,body:RIVER_BODY,uniforms:Object.assign(some('uEs','uSun','uAmb','uAir','uGl','uHz','uPl','uSh','uReach'),{uRiver:{value:FORMS.tex('earth.strip.r')}},own)}),true);
 const puff=(geo,own)=>over(D3.mat('dry',{geo,pull:true,side:'both',move:PUFF_MOVE,body:PUFF_BODY,uniforms:Object.assign(some('uSun','uAmb','uAir'),{uSkin:{value:FORMS.tex('earth.puff')}},own)}));
 const lamps=(geo,own)=>D3.mat('lamp',{geo,pull:true,move:LAMP_MOVE,uniforms:own});
 const air=(geo,own)=>{const m=over(ground(geo,own),true);m.blendDst=THREE.OneFactor;return m;};
 function mesh(set,geo,mat,name,order=0,points){const o=new(points?THREE.Points:THREE.Mesh)(geo,mat),u=ZF(DIVE_LKEY[set.key])/2;o.name=name;o.frustumCulled=false;o.renderOrder=order;const q=dqInv(DIVE.Q[set.key]);o.quaternion.set(q[0],q[1],q[2],q[3]);o.position.set(...dqRot(q,[0,(PL.body.blanketTop-PL.body.Fo[2]-.012)/u,0]));set.group.add(o);set.mats.push(mat);set.prime.push(geo);return o;}
 return{onPage,street,WATER,LIGHT,LAID,ground,air,puff,river,lamps,light,level,mesh,shared,over,some,at,TILE,forget(){U=null;zU=NaN;}};
})();
SETS.globe=function(K){
 const set=K.newSet('globe'),L=ZL('size_earth'),OFF=5.7,STARS=[[6.9,.9],[6.4,.5],[5.85,0]],RIM=[[7.3,1.1],[6.4,.8],[5.4,.28],[4.4,.20],[3.3,0]];
 const share=Z=>Math.min(.75,.35*Math.pow(10,7.1-Z)**2);let ball=null,air=null,ring=null;
 return Object.assign(set,{
 L,Lkey:'size_earth',child:diveChild('globe'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 EARTH.forget();EARTH.shared();yield;const g=FORMS.geo('earth.globe');yield;const a=FORMS.geo('earth.air');ring=FORMS.anchor('earth.air');yield;ball=EARTH.mesh(set,g,EARTH.ground(g),'ground');
 yield;const v={uAirR:{value:new THREE.Vector4(.016,1,1,0)}};air=EARTH.mesh(set,a,EARTH.air(a,v),'air',20);
 },
 drawn:Z=>Z>3.3,
 update(S){
 const Z=S.dz;EARTH.light(Z);ball.visible=Z>OFF;const v=air.material.uniforms.uAirR.value;
 v.x=Math.max(.0157,.0157*.55*Math.pow(10,Z-6.8));v.z=EARTH.at(RIM,Z);v.w=EARTH.at(STARS,Z);air.visible=v.z>0;air.geometry.setDrawRange(0,v.w>0?ring.count:ring.ring);
 },
 load(Z){return[{family:'dry',share:Z>OFF?share(Z)*Math.min(1,Math.pow(10,Z-6.1)):0,over:1,ops:ball?D3.ops(ball.material).f:130,name:'ground'},{family:'dry',share:.06,over:1,ops:air?D3.ops(air.material).f:60,name:'air'}];},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!ball||!set.drawn(Z))return c;if(Z>OFF){c.draws++;c.tris+=ball.geometry.userData.tris;}if(!(EARTH.at(RIM,Z)>0))return c;c.draws++;c.tris+=(EARTH.at(STARS,Z)>0?ring.count:ring.ring)/3;c.glass=.06;return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1.025,contains:(p,r=0)=>set.sdf(p)+r<=1e-12,
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.globe,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
const REGION_CITY={from:5.7,hand:4.9,slow:.1,edge:8000,under:3300,fade:[3700,5500]};
SETS.region=function(K){
 const set=K.newSet('region'),L=ZL('size_region'),UNIT=ZF('size_region')/2,STEP=[6.55,6.0,5.5,5.0,4.4,3.0];
 const RIVER=[[6.35,0],[5.8,1]],CLOUD=[[6.1,0],[5.75,1],[4.35,1],[3.98,0]],THIN=[[5.5,1.1e6],[4.4,1.7e5]],LAMP=[[6.75,0],[6.35,1],[5.6,.7],[5.0,.4]];
 const GONE=REGION_CITY.hand-REGION_CITY.slow;let land=null,river=null,R=null,puffs=null,shade=null,lamps=null,ring=null,runs=null;const LV=[];
 const here={river:Z=>Z<6.35&&Z>2.2,puffs:Z=>Z<6.1&&Z>3.98,lamps:Z=>Z<6.75&&Z>4.66,ring:Z=>Z<=GONE&&Z>1.65};
 const level=Z=>{const i=STEP.findIndex(z=>Z>z);return i<0?STEP.length:i;};
 const part=Z=>{const r=R[level(Z)];return[r.start,Z<=GONE?r.hole:r.count];};
 const share=Z=>Math.min(.75,.35*Math.pow(10,6.5-Z)**2),run=Z=>(Z<=GONE?runs.out:runs.all);
 return Object.assign(set,{
 L,Lkey:'size_region',child:diveChild('region'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 const G={};for(const k of['land','river','clouds','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}const{land:g,river:r,clouds:c,lamps:s}=G;R=FORMS.anchor('earth.land');LV.length=0;
 for(const q of R){const l=new THREE.BufferGeometry();l.name=g.name+' '+LV.length;for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(g.index.array.subarray(q.start,q.start+q.count),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:q.count/3});LV.push(l);set.prime.push(l);}
 yield;land=EARTH.mesh(set,LV[LV.length-1],EARTH.ground(g),'ground');yield;
 const outer=function*(g,I,to=1e9){const A=g.attributes.position,P=A.array,w=A.itemSize,b=g.userData.box,k=REGION_CITY.under/UNIT,at=(i,c)=>b[0][c]+b[1][c]*P[w*i+c]/(A.normalized?65535:1),far=[],near=[];for(let t=0;t<I.length;t+=3){if(t%768===765)yield;const r=Math.hypot(at(I[t],0),at(I[t],2));if(r<to/UNIT)(r>k?far:near).push(I[t],I[t+1],I[t+2]);}return[far,near];};
 {const q=R[level(REGION_CITY.hand-.01)],[far]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500),l=new THREE.BufferGeometry();l.name=g.name+' ring';for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(Uint32Array.from(far),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:far.length/3});yield;
 ring=EARTH.mesh(set,l,EARTH.ground(l),'ground',1);ring.material.polygonOffset=true;yield;}
 {const[far,near]=yield*outer(r,r.index.array);r.setIndex(new THREE.BufferAttribute(new r.index.array.constructor(far.concat(near)),1));runs={out:far.length,all:far.length+near.length};}
 {const b=FORMS.anchor('earth.river'),t=FORMS.tex('earth.strip.r');t.anisotropy=8;river=EARTH.mesh(set,r,EARTH.river(r,{uWide:{value:new THREE.Vector4()},uBand:{value:new THREE.Vector4(b.half,b.tall,b.tell,0)},uLift:{value:1},uWind:{value:UNIT/5200}}),'river',2);}
 yield;const p=new THREE.BufferGeometry();for(const k in s.attributes)p.setAttribute(k,s.attributes[k]);p.userData=s.userData;p.boundingSphere=s.boundingSphere;
 lamps=EARTH.mesh(set,p,EARTH.lamps(p,{uOn:{value:new THREE.Vector4(6371000/UNIT,0,0,0)},uDot:{value:new THREE.Vector4()}}),'lamps',9,true);
 yield;puffs=EARTH.mesh(set,c,EARTH.puff(c,{uPuff:{value:new THREE.Vector4()}}),'cloud',10);shade=EARTH.mesh(set,c,EARTH.puff(c,{uPuff:{value:new THREE.Vector4()}}),'cloud shade',3);shade.material.depthTest=false;
 },
 drawn:Z=>Z>Math.log10(2*REGION_CITY.edge/DIVE.air),
 update(S){
 const Z=S.dz,r=R[level(Z)],px=1/(DIVE_PX*3.859),u=Math.pow(10,Z)/2;EARTH.light(Z);{const l=LV[level(Z)];l.setDrawRange(0,Z<=GONE?r.hole:r.count);land.geometry=l;}ring.visible=here.ring(Z);{const m=land.material,w=ring.material.polygonOffsetUnits=Math.min(7e4*250/u,19*u);m.polygonOffset=Z<=REGION_CITY.from&&(Z>GONE||Z<2.9);m.polygonOffsetUnits=Z>GONE?w:w+900;}
 if((river.visible=here.river(Z))){river.geometry.setDrawRange(0,run(Z));river.material.uniforms.uWide.value.set(1/UNIT,px,.02,EARTH.at(RIVER,Z));river.material.uniforms.uLift.value=Z>STEP[2]?1:0;}
 if((puffs.visible=here.puffs(Z)))puffs.material.uniforms.uPuff.value.set(1.35*FORMS.anchor('earth.clouds').size,EARTH.at(CLOUD,Z),UNIT/EARTH.at(THIN,Z),px);
 if((shade.visible=puffs.visible&&EARTH.onPage()))shade.material.uniforms.uPuff.value.set(1.35*FORMS.anchor('earth.clouds').size,-.5*EARTH.at(CLOUD,Z),Math.min(6500,Math.max(2200,.085*u))/UNIT,px);
 if((lamps.visible=here.lamps(Z))){const m=lamps.material.uniforms;m.uOn.value.w=EARTH.at(LAMP,Z);m.uDot.value.set(Math.max(2.4*px*3.859,210/u),2.4,4.5,.8);}
 },
 load(Z){const f=m=>D3.ops(m.material).f;return!land?[{family:'dry',share:share(Z),over:1.1,ops:130,name:'ground'}]:[{family:'dry',share:share(Z),over:1.1,ops:f(land),name:'ground'},{family:'dry',share:here.river(Z)? .012:0,over:1,ops:f(river),name:'river'},{family:'dry',share:here.puffs(Z)? .08:0,over:4,ops:f(puffs),name:'cloud'},{family:'lamp',share:here.lamps(Z)? .02:0,over:1,ops:f(lamps),name:'lamps'}];},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!land||!set.drawn(Z))return c;c.draws=1;c.tris=part(Z)[1]/3;if(here.ring(Z)){c.draws++;c.tris+=ring.geometry.userData.tris;}if(here.river(Z)){c.draws++;c.tris+=run(Z)/3;}if(here.puffs(Z)){c.glass=Math.max(c.glass,.05);c.draws++;c.tris+=puffs.geometry.userData.tris;if(EARTH.onPage()){c.draws++;c.tris+=puffs.geometry.userData.tris;}}if(here.lamps(Z)){c.draws++;c.points=lamps.geometry.attributes.position.count;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains:(p,r=0)=>set.sdf(p)+r<=1e-12,
 cover(Z,view=1){const F=dqRot(DIVE.Q.region,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*Math.pow(10,L-Z),4.281e6/UNIT*Math.pow(10,L-Z),view);},
 });
};
const CITY_U=15000,CITY_LIFT=`uniform sampler2D uHigh;
float cityLift(inout vec3 p) {
vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
return distance((uDraw * vec4(p, 1.0)).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;
}

float cityFar(float w) { return w * 2856.0 * length(modelMatrix[0].xyz) / (uPx * projectionMatrix[1][1]); }
`;
const CITY_LAND=EARTH.WATER+CITY_LIFT+`varying highp vec3 vAir, vHaze; uniform highp vec4 uGr; uniform highp vec3 uDusk; uniform highp float uFar;

vec4 cityLand(vec3 p, float own, vec2 lit, out float so) {
mat3 B = mat3(uDraw); vec3 n = vec3(0.0, 1.0, 0.0), V = normalize((uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p);
${EARTH.LIGHT} ${EARTH.LAID} float r = max(own, uFar); vAir = mix(uDusk, (0.25 * lit.x * lSun + lit.y * lAmb) * vec3(0.44, 0.45, 0.48) * (1.0 - 0.22 * smoothstep(3.5, 4.0, uZ)), r); vHaze = lOver * r; so = 1.0 - r; return vec4(V, o);
}
float citySun() { return 7.14 * (max(uKey.y / length(uKey.xz), 0.30) + 0.75) + 3.70; }

float cityEdge() { return mix(24.0, 10.0, smoothstep(3.05, 3.35, uZ)); }

float cityShade() { float e = cityEdge(); return 0.04386 * e * citySun() + 0.5 - 0.05 * e; }
`;
const CITY_UP=[4.05,3.35],cityBorn=Z=>{const t=Math.min(1,Math.max(0,(Z-CITY_UP[0])/(CITY_UP[1]-CITY_UP[0])));return t*t*(3-2*t);};
const cityUnder=(m,Z)=>{const h=Z<=CITY_UP[0]?12*(1-cityBorn(Z)):0;m.polygonOffset=h>0;m.polygonOffsetUnits=14e4*h/Math.pow(10,Z);};
const CITY_MOVE=CITY_LAND+`varying highp vec3 vWorn; varying highp vec2 vPic; uniform highp vec3 uWin; uniform highp float uWear, uSink;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
{ vec2 g = p.xz * 15000.0; p.y *= 1.0 - uSink * 0.85 * smoothstep(2500.0, 4100.0, length(g) + 420.0 * sin(g.x * 0.0049 + 1.3 * sin(g.y * 0.0031)) + 330.0 * sin(g.y * 0.0083 + 0.6)); }
float low = p.y * 15000.0, w = cityLift(p), k = vKind.x, dark = 1.0 - vBake.x, so; vec2 m = p.xz * 15000.0;
float far = cityFar(w), gone = max(smoothstep(0.4, 1.1, w), smoothstep(3.0, 5.0, far));
vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) - vBake.y * 2.75 + 0.75) + 0.5;
vWorn = vec3(max(smoothstep(2.0, 4.8, w), smoothstep(7.0, 22.0, far)) * step(0.5, uWear) * step(k, 5.5), 1.0, 0.0);
if (k > 5.5) {
vKind.x = 3.0; vUv *= vec2(9.0, 23.0); vBake.z = 0.26 * (1.0 - smoothstep(0.8, 3.0, w)); n = vec3(0.0, 1.0, 0.0);
} else if (k < 0.5 || k > 3.5 && k < 4.5) {
vec2 z = k < 0.5 ? vec2(0.36, 0.27) : vec2(0.02, 0.24);
vUv = (vUv * vec2(512.0, 256.0) - vec2(0.0, 1.0)) * z; float o = k < 0.5 ? 0.22 : 0.62; vKind.w = 1.0 / (z.y * w + 0.02); vBake.w = 0.5 + (k < 0.5 ? 0.25 : 0.42) * vKind.w; vKind.y *= 0.36; vKind.x = 0.0; vBake.y = 1.0 - gone; vBake.z = dark * (1.0 - gone); vCol.a = (4.0 * o * vKind.y + 0.19 * dark) * gone;
if (k > 3.5) vCol.rgb *= 0.7 + 0.006 * p.y * 15000.0;
vKind.y *= 1.0 - smoothstep(0.35, 0.75, w); vCol.rgb *= (1.0 - 0.72 * o * gone - 0.24 * smoothstep(0.5, 1.4, w)) * (1.0 - 0.6 * smoothstep(1.2, 3.2, w));
} else {
bool strip = k < 1.5 && vKind.y > 0.5; vKind.x = strip ? 4.0 : k > 4.5 ? 2.0 : 1.0; vCol.rgb *= strip ? vec3(1.20, 1.25, 1.12) : k > 4.5 ? vec3(3.3, 2.6, 2.8) : vec3(k > 2.5 ? 1.0 - 0.35 * smoothstep(2.0, 5.0, w) : 1.0);
if (k > 2.5 && k < 3.5) vCol.rgb = mix(vCol.rgb, vec3(0.095, 0.100, 0.050), 0.8 * (1.0 - smoothstep(4.6, 6.0, low)) * smoothstep(0.9, 2.4, w));
vUv = strip ? vUv * vec2(2.0, 1.6842105) : m * (k > 4.5 ? 0.00390625 : 0.0041); if (strip) vBake.w = 1.4 * smoothstep(0.9, 2.9, w);

vCol.a = dot(vCol.rgb, vec3(0.5, 0.4, 0.1)) * (strip ? dark * 0.25 : k > 2.5 && k < 3.5 ? mix(vKind.y * (2.4 + 3.6 * exp2(-p.y * 330.0)), 0.6, vWorn.x) : k > 4.5 ? 0.0 : k > 1.5 ? dark * 0.6 : dark * 2.0);
}
if (uZ < 3.3 && k < 5.5) vCol.rgb = uGround.rgb + (vCol.rgb - uGround.rgb) / max(uBorn, 0.05);
vPic = p.xz * uWin.x + uWin.yz; vAir = uDusk; vHaze = vec3(0.0);
if (k > 5.5 || vWorn.x > 0.0) {
bool wet = k > 5.5; float x = vWorn.x, wall = 1.0 - smoothstep(0.15, 0.5, n.y), f = clamp(dot(n, uKey) / max(uKey.y, 0.13), 0.0, 2.6), y = x * (1.0 - wall * (1.0 - smoothstep(1.5, 4.5, w)));
vec4 V = cityLand(p, wet ? 0.0 : smoothstep(3000.0, 4800.0, length(m)), mix(vec2(1.0), vec2(mix(clamp(f, 0.42, 1.7), 0.12 + 0.75 * f, wall), 0.62 + 0.38 * n.y), wet ? 0.0 : uBorn * (k > 4.5 ? 0.6 : 1.0) * (1.0 - smoothstep(1.2, 3.6, w))), so);
if (wet) {
vec2 gl = d3Glint(V.xyz); vCol.rgb = vCol.rgb * d3Water(V.xyz, vec3(0.0, 1.0, 0.0), 1.0) * V.w + uAir * (1.0 - V.w) + uSun * vec3(1.0, 0.83, 0.56) * (0.66 * V.w * uGl.w * exp2(-dot(gl, gl)));
vCol.rgb = uGround.rgb + (vCol.rgb - uGround.rgb) / max(uBorn, 0.02);
vAir = uDusk; vHaze = vec3(0.0);
} else {
n = normalize(mix(n, vec3(0.0, 1.0, 0.0), y)); vWorn = vec3(y, mix(1.0, so, x), cityEdge() * y); vAir = mix(uDusk, vAir, x); vHaze *= x; vKind.z = mix(vKind.z, cityShade(), y); vBake.x = mix(vBake.x, 0.93, y); if (vKind.x < 0.5 || k < 2.5) vCol.a *= 1.0 - x;
}
}
}`;
const CITY_BODY=`varying highp vec3 vAir, vHaze, vWorn; varying highp vec2 vPic; uniform sampler2D uPic, uTown, uRoof; uniform vec3 uLit; uniform highp float uWear; uniform highp vec3 uStreet;
void d3Body(inout Surf s, vec3 L) {
vec4 c = vec4(0.0), h = c; if (uWear > 0.5) c = texture2D(uTown, vPic, uWear);
vec3 b = vec3(1.0); if (vKind.x > 3.5) b = texture2D(uRoof, vUv, vBake.w).rgb; else if (vKind.x > 1.5 && vKind.x < 2.5) b = texture2D(uPic, vUv).rgb;
else { vec2 q = vUv; if (vKind.x < 0.5) q = floor(vUv * vec2(0.5, 1.0)) * 0.00390625 + s.wet * 0.7; h = textureLod(uNoise, q, 0.0); }
if (vKind.x > 2.5 && vKind.x < 3.5) { s.sun = 0.0; s.glow = s.alb * (1.0 + vBake.z * (h.g + h.b - 1.0)); s.alb = vec3(0.0); }
else if (vWorn.y < 0.999 || vWorn.x > 0.0) {
s.alb = mix(s.alb * b, c.rgb, vWorn.x); s.sun = clamp(vKind.z - vWorn.z * c.a, 0.0, 1.0 + 0.25 * vWorn.x);
s.glow = uLit * s.rough + s.alb * vAir * (uStreet + (1.0 - uStreet) * s.sun) + vHaze; s.alb *= vWorn.y;
} else {
s.sun = clamp(vKind.z, 0.0, 1.0); s.alb *= b;
if (vKind.x < 0.5) {
vec2 f = clamp(vBake.w - abs(fract(vUv) - 0.5) * vKind.w, 0.0, 1.0);
float pane = f.x * f.y * vBake.y, foot = max(1.0 - 0.36 * vUv.y, 0.0);
s.alb *= 1.0 - 0.72 * pane; s.glow = uLit * (step(1.0 - s.wet, h.a) * pane * h.b * 8.0 + foot * foot * vBake.z + s.rough);
} else s.glow = uLit * s.rough;
s.glow += s.alb * vAir;
}
}
`;
const CITY_GMOVE=CITY_LAND+`varying highp vec4 vWater, vGl, vN2, vMix, vRag; varying highp vec3 vLow; uniform highp vec4 uOut; uniform highp vec3 uPi, uStreet;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vUv = vUv * uPi.x + uPi.yz; { float r = vKind.y, b = 5.0 * r * (1.0 - r); vRag = vec4(1.3 - 2.3 * r - 0.5 * b, b, 0.0, 0.0); }
float w = cityLift(p); vKind.z = cityShade(); vBake.y = 0.26 * (1.0 - smoothstep(2.0, 6.0, w)); vBake.z = 0.3 * max(smoothstep(1.0, 3.0, w), smoothstep(4.0, 12.0, cityFar(w))) - 0.3 * smoothstep(9.0, 18.0, w); vKind.w = mix(12.0, 5.5, smoothstep(1.5, 4.0, w));
{ float o = clamp(uOut.x - uOut.y * dot(p.xz, p.xz) + uOut.z * (sin(19.0 * p.x + 5.0 * p.z) + sin(23.0 * p.z - 7.0 * p.x)), 0.0, 1.0); vBake.w = o * o * (3.0 - 2.0 * o) * uOut.w; }

vec4 V = cityLand(p, vCol.r, vec2(1.0), vBake.x); vWater = vec4(d3Water(V.xyz, vec3(0.0, 1.0, 0.0), 1.0) * V.w + uAir * (1.0 - V.w), p.z * 6.1); vRag.zw = d3Glint(V.xyz); vBake.z += 0.7 * min(abs(uGl.x), 1.0) * exp2(-0.4 * dot(vRag.zw, vRag.zw)); vRag.zw -= 0.5; vGl = vec4(uSun * vec3(1.0, 0.83, 0.56) * (0.29 * V.w * uGl.w), p.x * 6.1);
vAir *= mix(vec3(1.0), vec3(1.55, 1.30, 1.65), vCol.g * smoothstep(3.6, 4.0, uZ)) * (1.0 - 0.45 * smoothstep(0.0, 0.3, vKind.y) * smoothstep(3.22, 3.02, uZ)); vLow = vAir * (1.0 - uStreet); vAir *= uStreet;
vN2 = vec4(dot(p.xz, vec2(0.8, 0.6)) * 8.6, dot(p.xz, vec2(-0.6, 0.8)) * 2.9, p.xz * 210.0); float k = 1.1 * smoothstep(2200.0, 4200.0, 15000.0 * length(p.xz)) * smoothstep(0.2, 0.7, w) * (1.0 - smoothstep(4.0, 7.0, w)); vMix = vec4(k, vBake.y, 1.0 - 0.5 * (k + vBake.y), 0.168 + 0.2277 * vKind.w); vBake.y = cityEdge();
}`;
const CITY_GROUND=`varying highp vec3 vAir, vHaze, vLow; varying highp vec4 vWater, vGl, vN2, vMix, vRag; uniform sampler2D uPic, uTile;
void d3Body(inout Surf s, vec3 L) {
float t = texture2D(uTile, vec2(vGl.w, vWater.w)).r; vec4 c = texture2D(uPic, vUv + vMix.x * 0.0008 * (t - 0.5), vBake.z), h = texture2D(uNoise, c.a < 0.11 ? vN2.xy : vN2.zw); float k = clamp(vMix.w - vKind.w * c.a, 0.0, 1.0), sun = clamp(vKind.z - vBake.y * c.a, 0.0, 1.25); vec2 q = vRag.zw + h.rg;
c.rgb *= vMix.x * t + vMix.y * h.b + vMix.z; s.sun = sun; s.ao = 1.0;
s.glow = mix(c.rgb * (vAir + vLow * sun) + vHaze, vWater.rgb * (0.72 + 0.54 * h.r) + vGl.rgb * (max(1.0 - 4.5 * c.a, 0.0) * exp2(2.8 * h.r + 0.2 - dot(q, q))), k);
s.alb = c.rgb * (vBake.x * (1.0 - k));
d3Hz.y *= vBake.w * clamp(vRag.x + vRag.y * h.b, 0.0, 1.0);
}
`;
function*cityFans(g){
 const K=g.attributes.aKind.array,P=g.attributes.position.array,b=g.userData.box,n=K.length/4-2,lo=[9,9,9],hi=[-9,-9,-9];let m=0,w=0,k=0;
 for(let i=0;i<n;k++){if(k%8192===8191)yield;const c=K[4*i+2];m+=c-2;i+=c;}yield;
 const id=new(n>65535?Uint32Array:Uint16Array)(3*m);
 for(let i=0;i<n;k++){if(k%4096===4095)yield;const c=K[4*i+2];for(let q=1;q+1<c;q++){id[w++]=i;id[w++]=i+q;id[w++]=i+q+1;}i+=c;}
 for(let i=0;i<3*n;i++){if(i%24576===24575)yield;const v=P[i]/65535,q=i%3;if(v<lo[q])lo[q]=v;if(v>hi[q])hi[q]=v;}
 g.setIndex(new THREE.BufferAttribute(id,1));g.userData.tris=m;
 const e=b[1],v=q=>b[0][q]+(lo[q]+hi[q])/2*e[q];g.userData.reach=[lo,hi].map(L=>L.map((v,q)=>b[0][q]+v*e[q]));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(v(0),v(1),v(2)),Math.hypot(...[0,1,2].map(q=>(hi[q]-lo[q])*e[q]))/2+60/CITY_U);return g;
}
const CITY_FINE=[-650,350,2400];
function*cityParted(g){
 const I=g.index.array,A=g.attributes.position,b=g.userData.box,n=A.count,fine=new Uint8Array(n),id=new I.constructor(I.length);let w=0,cut=0;
 const P=A.array,near=(i,q)=>Math.abs((b[0][2*q]+P[A.itemSize*i+2*q]/65535*b[1][2*q])*CITY_U-CITY_FINE[q])<CITY_FINE[2]-12;
 for(let i=0;i<n;i++){if(i%8192===8191)yield;fine[i]=near(i,0)&&near(i,1)?1:0;}yield;
 for(const k of[1,0]){for(let i=0;i<I.length;i+=3){if(i%24576===24573)yield;if((fine[I[i]]&fine[I[i+1]]&fine[I[i+2]])===k){id[w++]=I[i];id[w++]=I[i+1];id[w++]=I[i+2];}}if(k)cut=w;yield;}
 g.setIndex(new THREE.BufferAttribute(id,1));return cut;
}
function cityGeo(name){
 const g=FORMS.geo(name),b=g.userData.box;if(g.userData.laid)return g;g.userData.laid=true;
 g.userData.box=[0,1].map(i=>b[i].map(v=>v/CITY_U));g.boundingSphere.center.divideScalar(CITY_U);g.boundingSphere.radius/=CITY_U;return g;
}
SETS.city=function(K){
 const set=K.newSet('city'),Lkey=DIVE_LKEY.city,L=ZL(Lkey),U=ZF(Lkey)/2,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},P=[];
 const zAt=r=>Math.log10(2*r/DIVE.air),FINE=3.0,UP=CITY_UP,DOWN=[2.92,2.62],AWAY=[3.32,3.04],OUT=[3.55,3.35],LAST=[2.98,2.72],SKYLINE=1.95,high={value:null},HAND=REGION_CITY.from;
 const heights=function*(){const n=96,d=new Uint8Array(4*n*n);for(let j=0;j<n;j++,yield)for(let i=0;i<n;i++){const e=((i+.5)/n-.5)*16500,s=((j+.5)/n-.5)*16500;d[4*(j*n+i)]=Math.max(0,Math.min(255,Math.round(255*PL.ground(e,-s)/400)));d[4*(j*n+i)+3]=255;}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;t.name='city heights';return t;};
 function add(name,geo,mat,o){const m=new THREE.Mesh(geo,mat),f=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]);m.name=name;m.position.set(-f[0]/U,(diveFoot()+(o.up||0))/U,-f[2]/U);m.visible=false;m.renderOrder=o.order||0;m.frustumCulled=!!o.cull;set.group.add(m);set.mats.push(mat);set.prime.push(geo);P.push(Object.assign({name,mesh:m,mat,geo},o));}
 const uLit={value:new THREE.Vector3()},uDusk={value:new THREE.Vector3()},uFar={value:0},uStreet={value:new THREE.Vector3(1,1,1)},uWear={value:0};
 const FADE=REGION_CITY.fade.map(r=>(r/CITY_U)**2),uOut={value:new THREE.Vector4(FADE[1]/(FADE[1]-FADE[0]),1/(FADE[1]-FADE[0]),.13,1)};
 function light(Z){EARTH.light(Z);const u=D3.u,l=.30*sm(2.5,3.0,Z)*(1-sm(3.3,3.7,Z));uLit.value.set(l,.56*l,.24*l);
 uFar.value=sm(2.95,3.45,Z);EARTH.street(.90*uFar.value,uStreet.value);uWear.value=Z>2.4? .45+.2*sm(3.2,3.4,Z)+.4*sm(3.55,3.95,Z)+.9*Math.max(0,1-u.uPx.value/300):0;
 uOut.value.w=Math.min(1,Math.max(0,(HAND-Z)/REGION_CITY.slow));
 const c=u.uKeyC.value,h=.8+.5*sm(3.5,4.1,Z);uDusk.value.set((.06*c.x+.11)*h,(.06*c.y+.095)*h,(.06*c.z+.06)*h);}
 const disc=(r,Z)=>Math.min(1,.063*Math.pow(2*r/Math.pow(10,Z),2));
 const worn=geo=>{const b=geo.userData.reach,C=[CITY_FINE,[0,0,5900]],i=b&&[0,1].every(q=>Math.max(Math.abs(b[0][2*q]*CITY_U-C[0][q]),Math.abs(b[1][2*q]*CITY_U-C[0][q]))<C[0][2])?0:1,[x,z,r]=C[i];return{uWear,uTown:{value:FORMS.tex(i?'C1':'C2')},uWin:{value:new THREE.Vector3(CITY_U/2/r,.5-x/2/r,.5-z/2/r)}};};
 const solid=(geo,ground,dirt=[.20,.165,.135],sink=0)=>D3.mat('dry',{geo,pull:true,move:ground?CITY_GMOVE:CITY_MOVE,body:ground?CITY_GROUND:CITY_BODY,uniforms:Object.assign({uHigh:high,uLit,uDusk,uFar,uStreet,uOut},EARTH.some('uSun','uAmb','uAir','uEs','uGr','uGl','uHz','uPl','uSh','uReach'),ground?null:Object.assign(worn(geo),{uSink:{value:sink}}),{uGround:{value:new THREE.Vector4(...dirt,1)}},{uPic:{value:FORMS.tex(ground||'crowns')}},ground?null:{uRoof:{value:FORMS.tex('roofs')}},ground?{uTile:{value:FORMS.tex('earth.grain.r')},uPi:{value:new THREE.Vector3(1,0,0)}}:null)});
 const laid=(geo,pic)=>{const m=EARTH.over(solid(geo,pic));m.depthWrite=true;lay.push(m);return m;},lay=[];
 const born=cityBorn,here=(p,Z)=>Z<=(p.from===undefined?99:p.from)&&Z>p.to-(p.melt?D3.meltW(Z):0),count=(p,Z)=>Math.min(p.geo.drawRange.count,(p.geo.index?p.geo.index.count:p.geo.attributes.position.count)-(p.first?p.first(Z):p.geo.drawRange.start));
 const built=function*(){
 high.value=yield*heights();yield;
 for(const[n,from,to]of[['core',HAND,3.95],['ground',HAND,zAt(2300)]]){const g=cityGeo('city.'+n);yield;add('ground',g,laid(g,'C2'),{fine:true,up:n==='core'?-5:.8,from,to,order:8,share:Z=>.08*disc(2300,Z)});yield;}
 {const h=cityGeo('city.land');yield;add('ground',h,laid(h,'C1'),{up:.8,from:HAND,to:zAt(2300),order:8,share:Z=>.24*disc(8000,Z)});yield;}
 for(const n of['crowns','roofs']){const t=FORMS.tex(n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;}FORMS.tex('roofs').anisotropy=8;
 for(const[n,d]of[['mid0',DOWN],['mid1',AWAY],['mid2',AWAY],['outer',OUT],['south',LAST]]){const g=yield*cityFans(cityGeo('city.'+n));add(n,g,solid(g,null,undefined,1),{from:UP[0],to:d[1],share:Z=>.05*disc(5000,Z),cull:d===LAST,born:Z=>born(Z)*(1-.88*sm(d[0],d[1],Z))});yield;}
 for(let i=0;FORMS.has('mesh','city.near'+i);i++){const g=yield*cityFans(cityGeo('city.near'+i));add('near '+i,g,solid(g),{from:FINE,to:i?1.2:1.94,cull:true,share:.05,over:1.25,melt:true});yield;}
 {const c=yield*cityFans(cityGeo('city.coarse'));add('coarse',c,solid(c),{from:UP[0],to:FINE,share:Z=>.15*disc(3000,Z),born,melt:true});yield;}
 {const g=cityGeo('city.marks'),n=yield*cityParted(g),s=new THREE.BufferGeometry(),o={from:UP[0],born},dirt=[.055,.085,.04],r=CITY_FINE[2],at=q=>CITY_FINE[q]/CITY_U,b=g.userData.box;
 for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(g.index);s.setDrawRange(0,n);s.boundingSphere=g.boundingSphere;
 s.userData={...g.userData,reach:[[at(0)-.9*r/CITY_U,0,at(1)-.9*r/CITY_U],[at(0)+.9*r/CITY_U,0,at(1)+.9*r/CITY_U]]};g.userData.reach=[b[0],b[0].map((v,q)=>v+b[1][q])];
 add('sights',s,solid(s,null,dirt),{...o,to:SKYLINE,share:Z=>.02*disc(4000,Z)});yield;add('marks',g,solid(g,null,dirt),{...o,to:.9,share:Z=>.085*disc(4000,Z),first:Z=>(Z>SKYLINE?n:0)});yield;}
 };
 return Object.assign(set,{
 L,Lkey,child:diveChild('city'),files:['city'],far:'C1',prime:[],labels:[],
 build(){P.length=0;return built();},
 drawn:Z=>Z<=HAND&&Z>zAt(480),
 update(S){const Z=S.dz;light(Z);for(const p of P){const on=p.mesh.visible=here(p,Z);if(!on)continue;if(p.born)p.mat.uniforms.uBorn.value=p.born(Z);if(p.first)p.geo.setDrawRange(p.first(Z),Infinity);
 if(p.fine){const u=p.mat.uniforms,far=Z>3.72;u.uPic.value=FORMS.tex(far?'C1':'C2');if(far)u.uPi.value.set(4800/11800,2850/11800,3850/11800);else u.uPi.value.set(1,0,0);}
 if(p.melt)D3.melt(p.mat,p.from===FINE?FINE-Z:Infinity,p.to===FINE?FINE-Z:-Infinity,D3.meltW(Z),0);
 p.mesh.renderOrder=p.mat.userData.d3.melts?p.from===FINE?8.7:8.6:p.order||0;}
 for(const m of lay)cityUnder(m,Z);},
 load(Z){return P.filter(p=>here(p,Z)).map(p=>({family:p.mat.userData.d3.family,share:typeof p.share==='function'?p.share(Z):p.share,over:p.over||1.05,ops:D3.ops(p.mat).f,name:p.name}));},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!set.drawn(Z))return c;for(const p of P)if(here(p,Z)){c.draws++;c.tris+=count(p,Z)/3;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.city,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
const PARK_LEAF_MOVE=`uniform vec4 uWind;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
if (vKind.x > 4.5) {
vec4 k = q; q = vec4(0.0, 0.0, 0.0, 1.0); mat3 A = mat3(uDraw); A /= length(A[0]);
vec3 e = normalize(uEyeC - (uDraw * vec4(at.xyz, 1.0)).xyz), r = normalize(vec3(e.z + 1e-4, 0.0, -e.x)), u = cross(e, r);
float up = step(0.5, e.y), w = mix(smoothstep(0.20, 0.34, e.y), smoothstep(0.65, 0.78, e.y), up); w = vKind.z > 0.5 ? w : 1.0 - w;
#ifdef D3_CROWD
w = min(w, min(smoothstep(0.0, 0.07, uZ - iWin.y), smoothstep(0.0, 0.05, iWin.x - uZ)));
#endif
w = min(1.0, 1.7 * w * uBorn); float m = k.w < 0.0 ? -1.0 : 1.0;
vUv = vec2(floor(k.y * 8.0 + 0.5) + 0.5 + m * (vUv.x - 0.5), up + vKind.z + vUv.y) * vec2(170.0 / 1024.0, 170.0 / 512.0);
p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A);
vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;

vKind.w = 1.1 * smoothstep(0.7, 2.6, abs((viewMatrix * (uRootW * vec4((uDraw * vec4(at.xyz, 1.0)).xyz, 1.0))).z) / (length(mat3(uDraw)[0]) * uPx * projectionMatrix[1][1]));
vKind.y = mix(-4.6, mix(-0.5, -0.3, vKind.w), w); vBake.w = 5.0 - 2.4 * vKind.w; return;
}
vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);
if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }
p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
if (uWind.w == 0.0) { vec3 o = (uDraw * vec4(at.xyz, 1.0)).xyz; float b = smoothstep(0.0, 0.3, iWin.x - uZ) * smoothstep(0.70, 0.95, uEdge.x - dot(o, o) * uEdge.y); p *= b; }
#endif
float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
vKind.w = 0.0; vBake.w = 5.0; vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uDraw * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0)).xyz;
w = normalize(mat3(uDraw) * d3Turn(q, w)); float s = abs(dot(w, normalize(uEyeC - c)));
vKind.y = vKind.y > 0.0 ? mix(-5.0, -1.6, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? -1.6 : 5.5;

c = (uDraw * vec4(at.xyz, 1.0)).xyz; vKind.z = mix(uHaze.w, 1.0, clamp((uEdge.x - dot(c, c) * uEdge.y) * 2.2 - step(1e-4, uWind.w) * 0.055 * p.y * at.w, 0.0, 1.0));
if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uDraw))));
}`;
const PARK_LEAF=`uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLeaf, vUv, vKind.w); d3Cov = min(1.0, vBake.w * c.a + s.wet); if (d3Cov <= 0.0) discard; s.wet = 0.35;
if (vKind.x > 4.5) {
s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.27, 1.44, 1.54) + s.sun * vec3(0.66, 0.09, -0.92));
} else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); d3Hz.y = vKind.z; }
d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
const PARK_PX={get value(){return D3.u.uPx.value;}};
const PARK_WHEEL_MOVE=`void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));
if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
mat3 A = mat3(uDraw); vec3 c = (uDraw * vec4(p, 1.0)).xyz, e = uEyeC - c;
float t = (1.0 - vBake.z) * uThickMax, d = smoothstep(0.02, 0.20, normalize(e).y), v = abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), w = max(v * (1.0 + 0.8 * d), 1.0);
float o = 1.0 - 1.0 / w; p += n * t * (v > 7.0 - 4.2 * d ? -1.0 : w - 1.0);
vCol.rgb = mix(vCol.rgb, vec3(0.076, 0.070, 0.052), max(o, smoothstep(1.1, 2.6, v)) * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = 0.55 * o * (1.0 - d);
}`;
const PARK_WHEEL='void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
const PARK_LAWN=`uniform sampler2D uLawn, uTurf, uTuft; uniform vec4 uLie, uSpan; uniform vec3 uTrim;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); vec2 q = L.xz * uLie.x; vec3 f = texture2D(uTurf, q).rgb; float g = texture2D(uTurf, q * uLie.z).a, w, t = uLie.y * s.wet, e = clamp(10.0 * c.g / c.r - 8.6, 0.0, 1.0); vec4 k = texture2D(uTuft, q * 2.2);
w = clamp(50.0 * (0.46 * c.g - c.r) + k.a + g - 0.5, 0.0, 1.0); c.r += 0.034 * w; f = mix(f, k.rgb, w); f.r *= 0.80 + 0.40 * g;
s.alb = mix(s.alb, c.rgb, s.thin) * (f * ((8.0 * g - 2.0) * (e * t)) + (((1.6 * k.a - 0.07) * (1.0 - e) - 1.0) * t + 1.0)); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin);
d3Hz.y = clamp(uTrim.x * d3Hz.y + uTrim.y * g - uTrim.z, 0.0, 1.0);
}
`;
D3.u.uLeaf={get value(){return FORMS.has('tex','park.leaf')?FORMS.tex('park.leaf'):null;}};
D3.u.uWind={value:new THREE.Vector4(.16,.035,.5,.05)};
const parkGreen=(geo,wind,pic)=>{const m=D3.mat('leaf',{geo,soft:'whole',side:'both',pull:true,crowd:true,move:PARK_LEAF_MOVE,body:PARK_LEAF,uniforms:Object.assign({...PARK_LIGHT,uPx:PARK_PX,uGround:{value:new THREE.Vector4(.108,.176,.042,1)}},wind?{uWind:{value:new THREE.Vector4(...wind)}}:null,pic?{uLeaf:{value:FORMS.tex(pic)}}:null)});m.defines.D3_GROWN=1;return m;};
const TONED={x:.93,y:.86,z:.88},parkFar=Z=>{const t=Math.min(1,Math.max(0,(Z-2.95)/.5));return t*t*(3-2*t);},parkLand=new THREE.Vector4();
const parkTone=(i,c,w,q,n,a,b)=>c[i]*(1+w*(TONED[i]*parkLand[i]/(q[i]*n+a[i]+b[i])-1));
const parkLight=(k,far=true)=>{const v=new THREE.Vector3(),c0=new THREE.Vector3(-9,0,0);let z0=99,k0=-1,s0=0,out=v;return{get value(){
 const U=D3.u,s=U.uKeyC.value.x+3.1*U.uFillA.value.y+7.3*U.uFillB.value.z+1.7*U.uKey.value.y+.3*U.uWrap.value.x+.7*U.uWrap.value.y+(FORMS.has('tex','earth.day')?100:0);
 if(U.uZ.value!==z0||D3.dim.k!==k0||s!==s0||!c0.equals(U[k].value)){z0=U.uZ.value;k0=D3.dim.k;s0=s;c0.copy(U[k].value);out=light();}
 return out;}};
 function light(){
 const D=D3.u,Z=D.uZ.value,w=far?parkFar(Z):0,c=D[k].value;if(D3.dim.k<1)return v.copy(c).multiply(D3.dim.v);if(!w||!FORMS.has('tex','earth.day'))return c;EARTH.level(Z,parkLand);const q=D.uKeyC.value,a=D.uFillA.value,b=D.uFillB.value,n=Math.min(1,Math.max(0,D.uKey.value.y*D.uWrap.value.x+D.uWrap.value.y));return v.set(parkTone('x',c,w,q,n,a,b),parkTone('y',c,w,q,n,a,b),parkTone('z',c,w,q,n,a,b));}};
const parkAir={v:new THREE.Vector4(),get value(){const h=D3.u.uHaze.value,Z=D3.u.uZ.value;return Z>=-.42?h:this.v.set(.001522*Math.pow(10,Z+.42),h.y,h.z,h.w);}};
const PARK_LIGHT={uKeyC:parkLight('uKeyC'),uFillA:parkLight('uFillA'),uFillB:parkLight('uFillB'),uThruC:parkLight('uThruC',false),uSky:parkLight('uSky',false),uRim:parkLight('uRim',false),uHaze:parkAir,uShare:{get value(){const Z=D3.u.uZ.value,w=parkFar(Z);if(D3.dim.k<1)return Math.pow(1-D3.dim.k,6);return w&&FORMS.has('tex','earth.day')?w*EARTH.level(Z,parkLand).w:0;}}};
const PARK_R=36/DIVE_PX,PARK_PIN=`uniform highp vec4 uPin, uSlim;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec3 d = p - uPin.xyz; if (dot(d.xz, d.xz) < uPin.w) p = uPin.xyz;
if (uSlim.w > 0.0) {
mat3 A = mat3(uDraw); vec3 c = (uDraw * vec4(p, 1.0)).xyz, e = uEyeC - c;
float w = abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (length(A[0]) * uPx * projectionMatrix[1][1]), f = smoothstep(0.03, 0.18, w);
if (uSlim.w > 1.5) { float h = 9.0 * length(e.xz) / (length(e) * w), g = smoothstep(0.9, 1.9, w), o = 1.0 - smoothstep(0.2, 0.6, n.y); vCol.rgb *= mix(1.0, 0.16 / max(dot(vCol.rgb, vec3(0.3, 0.5, 0.2)), 0.01), 0.85 * g); vCol.rgb = mix(vCol.rgb, uSlim.rgb, mix(0.08 * g, 0.7 * (1.0 - smoothstep(2.0, 9.0, h)), o)); }
else if (vBake.z > 0.5) vCol.a = mix(vCol.a, 0.70, f);
else { p.xz += n.xz * clamp(w - 0.07, 0.0, 0.16); p.y += (0.1 + 0.2 * step(0.9995, n.y)) * w; vCol.rgb = mix(clamp(vCol.rgb, vec3(0.045), vec3(0.62, 0.56, 0.48)), uSlim.rgb, 0.34 * f); }
}
}`;
const parkTrim={v:new THREE.Vector3(),get value(){const t=Math.min(1,Math.max(0,(1-D3.u.uZ.value)/.2));return this.v.set(1+15*t,7*t,11*t);}};
const parkLawn=(geo,name,wide,turf)=>{const f=FORMS.tex('park.turf'),k=FORMS.tex('park.clover');f.wrapS=f.wrapT=k.wrapS=k.wrapT=THREE.RepeatWrapping;return D3.mat('dry',{geo,pull:true,move:PARK_PIN,body:PARK_LAWN,uniforms:{...PARK_LIGHT,uPx:PARK_PX,uPin:{value:new THREE.Vector4(0,0,0,0)},uSlim:{value:new THREE.Vector4(.108,.176,.042,0)},uLawn:{value:FORMS.tex(name)},uTurf:{value:f},uTuft:{value:k},uSpan:{value:name==='P0'?new THREE.Vector4(1/1640,1/1366.667,632/1640,688/1366.667):new THREE.Vector4(1/wide,1/wide,.5,.5)},uLie:{value:new THREE.Vector4(1/1.2,turf,.1,0)},uTrim:turf?parkTrim:{value:new THREE.Vector3(1,0,0)}}});};
function*parkCopies(name,of,level,some,part=1){
 const s0=FORMS.geo(of,level),s=part===1?s0:Object.assign(s0.clone(),{index:new THREE.BufferAttribute(s0.index.array.slice(0,3*Math.round(part*s0.index.count/3)),1),userData:Object.assign({},s0.userData,{tris:Math.round(part*s0.index.count/3)}),boundingSphere:s0.boundingSphere});
 const all=FORMS.crowd(name),FOUR=[['iPos','pos',4],['iQuat','quat',4],['iTint','tint',4],['iWin','win',2]],I=[];
 for(let i=0;i<all.n;i++){if(i%1024===1023)yield;const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(!some||(r>=some[0]&&r<some[1]))I.push(i);}
 const pick=function*(I){const c={};for(const[,k,w]of FOUR){const a=all[k],q=c[k]=new a.constructor(w*I.length);for(let j=0;j<I.length;j++){if(j%1024===1023)yield;for(let e=0;e<w;e++)q[w*j+e]=a[w*I[j]+e];}}return c;};
 const crowd=(c,name)=>{const g=new THREE.InstancedBufferGeometry();g.name=name;g.index=s.index;for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);for(const[k,q,w]of FOUR)g.setAttribute(k,new THREE.InstancedBufferAttribute(c[q],w,w===4&&q!=='pos'&&!(c[q]instanceof Float32Array)));g.userData=Object.assign({},s.userData,{leave:null,win:c.win,n:c.win.length/2});g.boundingSphere=s.boundingSphere;g.instanceCount=0;return g;};
 yield;const g=crowd(yield*pick(I),name);
 yield;const O=I.slice().sort((a,b)=>all.win[2*b]-all.win[2*a]);yield;g.userData.born=crowd(yield*pick(O),name+' born');return g;
}
const parkFoot=()=>PL.body.blanketTop-PL.body.Fo[2]-0.012;
const PARK_EDGE={v:new THREE.Vector4(),get value(){const e=D3.u.uEdge.value;if(D3.u.uMed.value.w<.5||D3.u.uZ.value>=-.35)return e;const b=BODY_OUT.uEdge.value;return this.v.set(b.x,b.y,e.z,e.w);}};
function parkSet(K,key,o){
 const set=K.newSet(key),Lkey=DIVE_LKEY[key],L=ZL(Lkey),U=ZF(Lkey)/2,f=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]),y0=parkFoot()/U,P=[],soon=D3.meltW||(()=>0);
 const at=(e,n,h=0)=>[(e-f[0])/U,y0+h/U,(-n-f[2])/U],here=(p,Z)=>Z<=(p.from===undefined?99:p.from)&&Z>(p.to===undefined?-99:p.to);
 const half=(w,n,f)=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;if(f(w,m))a=m+1;else b=m;}return a;},ZN={v:0},stays=(w,m)=>w[2*m+1]<ZN.v,born=(w,m)=>w[2*m]>=ZN.v;
 const which=(g,Z)=>{const u=g.userData;if(!u.win)return 1;ZN.v=Z+soon(Z);const a=half(u.win,u.n,stays);ZN.v=Z;const b=half(u.born.userData.win,u.n,born);return a<=b?a:-b;},inWin=(g,Z)=>Math.abs(which(g,Z));
 const turns=(g,Z)=>{const u=g.userData,w=soon(Z),c=f=>{ZN.v=f;return half(u.win,u.n,stays);},d=f=>{ZN.v=f;return half(u.born.userData.win,u.n,born);};return c(Z+w)!==c(Z)||d(Z)!==d(Z+w);};
 const real=(g,Z,n)=>{const u=g.userData;if(!u.win)return 1;let k=0;for(let i=0;i<n;i++)if(u.win[2*i]>=Z)k++;return k;};
 const add=p=>{const m=p.mesh=new THREE.Mesh(p.geo,p.mat);m.name=p.name;m.frustumCulled=false;m.visible=false;m.renderOrder=p.order||0;if(!p.laid){m.scale.setScalar(1/U);m.position.set(...at(...(p.at||[0,0,0])));if(p.turn)m.rotation.y=p.turn;}set.group.add(m);D3.outside([p.mat]);p.mat.uniforms.uEdge=PARK_EDGE;set.mats.push(p.mat);set.prime.push(p.geo);const b=p.geo.userData.born;if(b){const q=p.twin=m.clone();q.geometry=b;set.group.add(q);set.prime.push(b);}p.last=(key==='park'?9:10)+.01*P.length;P.push(p);};
 const steps=o.steps(add,{L,U,at});let run=null;
 const pxOf=(p,Z)=>{const s=Math.pow(10,L-Z),a=at(p.at[0],p.at[1],(p.at[2]||0)+p.mid);return D3.px(a.map(v=>v*s),p.size/U*s);};
 return Object.assign(set,{
 L,Lkey,child:diveChild(key),files:o.files||['park'],far:o.far,prime:[],labels:[],drawn:o.drawn,
 build(){const t0=performance.now(),late=()=>(typeof diveLate==='function'?diveLate():performance.now()-t0>4);while(steps.length){if(!run){run=steps[0]();if(!run||typeof run.next!=='function')run=[][Symbol.iterator]();}while(!run.next().done)if(late())return true;run=null;steps.shift();if(steps.length&&late())return true;}return false;},
 update(S){const Z=S.dz;for(const p of P){const n=here(p,Z)&&(!p.on||p.on(Z))?which(p.geo,Z):0;p.mesh.visible=n>0;if(p.twin)p.twin.visible=n<0;if(!n)continue;if(p.twin)(n>0?p.geo:p.twin.geometry).instanceCount=Math.abs(n);if(p.pin){const u=p.mat.uniforms.uPin.value,r=Math.pow(Math.min(PARK_R*Math.pow(10,Z-L)*(p.laid?1:U),p.laid?9:120),2);if(p.laid){const o=at(0,0,0);u.set(o[0],o[1],o[2],r);}else u.set(0,0,0,r);}if(p.born)p.mat.uniforms.uBorn.value=p.born(Z);if(p.set)p.set(Z,p.mat.uniforms);if(p.name==='ground')cityUnder(p.mat,Z);if(p.rise)p.mesh.scale.y=Math.max(.01,p.rise(Z))/U;if(p.melt&&D3.melt){const m=p.melt(Z);D3.melt(p.mat,m[0],m[1],(p.slow&&p.slow(Z))||soon(Z),p.even?-.0001:p.name==='ground'?0:.03);}if(p.crowd&&D3.melting)D3.melting(p.mat,turns(p.geo,Z));{const o=p.mat.userData.d3.melts?p.last:p.order||0;p.mesh.renderOrder=o;if(p.twin)p.twin.renderOrder=o;}if(p.count)p.geo.setDrawRange(0,p.count(Z));}},
 load(Z){return P.filter(p=>here(p,Z)&&(!p.on||p.on(Z))&&inWin(p.geo,Z)).map(p=>({family:p.mat.userData.d3.family,share:typeof p.share==='function'?p.share(Z):p.share,over:p.over||1,ops:D3.ops(p.mat).f,name:p.name}));},
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]},models={};
 for(const p of P){
 const on=here(p,Z)&&(!p.on||p.on(Z)),n=on?inWin(p.geo,Z):0;if(p.size){const m=models[p.model]=models[p.model]||{name:p.model,px:pxOf(p,Z),level:-1,levels:FORMS.stats(p.model).px.map((px,i)=>({px,tris:FORMS.geo(p.model,i).userData.tris})),here:here(p,Z)};if(n)m.level=Math.max(m.level,p.level);}
 if(n){c.draws++;c.tris+=p.count?p.count(Z)/3:p.geo.userData.tris*n;}
 }
 c.models=Object.values(models);return c;
 },
 shown:Z=>P.reduce((s,p)=>{const n=here(p,Z)&&(!p.on||p.on(Z))?inWin(p.geo,Z):0;return s+(n?(p.count?p.count(Z)/3:p.geo.userData.tris*real(p.geo,Z,n)):0);},0),
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
}
const parkOut=()=>(DIVE.ar?BODY_LEFT[0]:DIVE.xr?PARK_OUT:-1.1);
const PARK_OUT=-1.515,PARK_LAST=-1.8;
SETS.park=function(K){
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},BORN=4.05,NEARER=2.88,WIDE=.2,HAND=1.8,OUT=PARK_OUT,soon=D3.meltW||(()=>0);
 const wheelPx=Z=>{const u=Math.pow(10,Z)/2;return 65*1428/Math.hypot(86,122+3.333*u,34-1.944*u);};const sward=(Z,U)=>{U.uLie.value.y=sm(3.2,2.4,Z);};
 const set=parkSet(K,'park',{far:'P1',drawn:Z=>Z<=BORN&&Z>(DIVE.xr&&!DIVE.ar?PARK_LAST:parkOut()),steps:(add,{U,at})=>[
 ()=>{const t=FORMS.tex('park.sky');t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;if(D3.u.uClouds)D3.u.uClouds.value=t;},
 ()=>{const g=FORMS.geo('park.woods');add({name:'ground',geo:g,mat:parkLawn(g,'P0',0,1),to:.55,melt:Z=>[BORN-Z,-Infinity],share:Z=>.5*sm(1.6,3,Z)+.05,set:sward});},
 ...[['ground',OUT,Z=>.7*sm(-.6,.8,Z)+.1,Z=>-Infinity],['middle',HAND-soon(HAND),Z=>.8*sm(2.6,1.2,Z),Z=>HAND-Z]].flatMap(([k,to,share,gone])=>[
 ()=>{const g=FORMS.geo('park.'+k);add({name:'ground',geo:g,pin:true,mat:parkLawn(g,'P0',0,1),from:9,to:NEARER-WIDE,melt:Z=>[BORN-Z,NEARER-Z],slow:Z=>(Z>3.5?0:WIDE),share,set:sward});},
 ()=>{const g=FORMS.geo('park.'+k);add({name:'ground',geo:g,pin:true,even:true,mat:parkLawn(g,'P1',512,1),from:NEARER,to,melt:Z=>[NEARER-Z,gone(Z)],slow:Z=>(Z>2.5?WIDE:0),share,set:sward});}]),
 function*(){
 const[w,s]=[geoLocal(...PL.geo.wheel),geoLocal(...PL.geo.spot)],e=(w[0]-s[0])*1e3,n=(w[1]-s[1])*1e3,px=FORMS.stats('park.wheel').px,from=px.map(p=>{let a=-.5,b=5;for(let i=0;i<40;i++){const m=(a+b)/2;if(wheelPx(m)>=.97*p)a=m;else b=m;}return a;});
 for(let i=px.length-1;i>=0;i--){yield;const geo=FORMS.geo('park.wheel',i),end=i?from[i-1]:-9,last=i===px.length-1;add({name:'wheel '+i,model:'park.wheel',level:i,size:ZF('wheel_h'),mid:ZF('wheel_h')/2,at:[e,n,0],turn:Math.PI-PL.geo.wheelAxle*Math.PI/180,geo,mat:D3.mat('dry',{geo,gloss:true,pull:true,move:PARK_WHEEL_MOVE,body:PARK_WHEEL,uniforms:{...PARK_LIGHT,uPx:PARK_PX}}),to:OUT,on:Z=>Z<=from[i]&&Z>end-soon(Z),melt:Z=>[last?Infinity:from[i]-Z,i?end-Z:-Infinity],share:Z=>.02,rise:last?Z=>sm(from[i],from[i]-.12,Z):undefined});}
 },
 ()=>{
 const geo=FORMS.geo('park.houses'),fair=3*FORMS.anchor('park.fair'),all=geo.index.count,END=1.3,LAST=.6,RIDE=2.48,street=m=>{m.uniforms.uSlim.value.set(.16,.138,.108,2);return m;},one=Z=>Z<=RIDE-.2&&Z>END+soon(1),up=from=>Z=>sm(from,from-.15,Z);
 add({name:'houses',geo,mat:street(parkLawn(geo,'P1',512,0)),from:3.2,to:END,melt:Z=>[3.2-Z,END+soon(1)-Z],share:Z=>.10*sm(1.6,2.4,Z),rise:Z=>.35+.65*up(3.2)(Z),count:Z=>(one(Z)?all:fair)});
 const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(new THREE.BufferAttribute(geo.index.array.slice(fair),1));g.userData=Object.assign({},geo.userData,{tris:(all-fair)/3});g.boundingSphere=geo.boundingSphere;g.name='park.rides';
 add({name:'rides',geo:g,mat:street(parkLawn(g,'P1',512,0)),from:RIDE,to:LAST,on:Z=>!one(Z),melt:Z=>[RIDE-Z,LAST+soon(1)-Z],share:.01,rise:up(RIDE)});
 },
 function*(){
 const all=FORMS.geo('park.people'),I=all.index.array,A=all.attributes.position,b=all.userData.box,v=(i,k)=>b[0][k]+A.array[A.itemSize*i+k]/(A.normalized?65535:1)*b[1][k],L=[[],[],[],[]],BODY=2.3,FINE=1.55,whole=3*FORMS.anchor('park.whole'),green={value:new THREE.Vector4(.108,.176,.042,1)};
 for(let i=0;i<I.length;i+=3){if(i%1536===1533)yield;L[i>=whole?3:(d=>(d<39?0:d<65?1:2))(Math.hypot(v(I[i],0),v(I[i],2)))].push(I[i],I[i+1],I[i+2]);}
 const folk=(geo,o)=>{const mat=parkLawn(geo,'P1',512,1);mat.uniforms.uTrim={value:new THREE.Vector3(9,0,6.6)};mat.uniforms.uGround=green;mat.uniforms.uSlim.value.w=o.thin||0;add({name:'folk',geo,mat,share:.01,...o});};
 {const g=FORMS.geo('park.specks');folk(g,{from:2.75,to:BODY-soon(BODY),born:Z=>sm(2.75,2.45,Z),melt:Z=>[Infinity,BODY-Z]});}
 for(const[l,o]of[[L[3].concat(L[1],L[2]),{from:BODY,to:FINE-soon(FINE),melt:Z=>[BODY-Z,FINE-Z]}],[L[0].concat(L[1],L[2]),{from:FINE,to:OUT,count:Z=>L[0].length+(Z>-.3?L[1].length:0)+(Z>.3?L[2].length:0),melt:Z=>[FINE-Z,-Infinity]}],[L[2],{from:.3,to:.02,born:Z=>1-sm(.3,.03,Z)}],[L[1],{from:-.3,to:-.46,born:Z=>1-sm(-.3,-.45,Z)}]]){yield;const geo=new THREE.BufferGeometry();for(const k in all.attributes)geo.setAttribute(k,all.attributes[k]);geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l),1));geo.userData=Object.assign({},all.userData,{tris:l.length/3});geo.boundingSphere=all.boundingSphere;geo.name=all.name;
 folk(geo,{born:()=>1,thin:1,...o});}
 },
 function*(){for(const[n,of]of[['cards','card'],['b0','tree.b'],['d0','tree.d'],['solo0','solitary']]){if(!FORMS.has('crowd','park.wood.'+n))continue;const far=n==='cards',geo=yield*parkCopies('park.wood.'+n,'park.'+of,0),mat=parkGreen(geo,null,far?'park.trees':null);add({name:'wood '+n,geo,mat,crowd:true,order:far?0:-1,to:OUT,share:far?Z=>.06+.34*sm(1.0,2.3,Z):n==='solo0'? .06:.025,over:far?2.2:1.6,...(n==='solo0'?{to:PARK_LAST}:null)});yield;}},
 ]});
 return set;
};
SETS.picnic=function(K){
 const GONE=PARK_OUT,HAND=1.8,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 return parkSet(K,'picnic',{far:'P2',drawn:Z=>Z<=HAND&&Z>parkOut(),files:['park','blanket'],steps:add=>[
 ()=>{const geo=FORMS.geo('park.lawn');add({name:'ground',geo,even:true,mat:parkLawn(geo,'P2',88,1),from:HAND,to:GONE,melt:Z=>[HAND-Z,-Infinity],share:Z=>.75-.25*sm(0,-1,Z)});},
 function*(){
 for(const[n,sway,share,from]of[['tall',.035,.05,1.62],['blades',.008,.06,.95],['sheaf',.005,.10,.46],['daisy',.004,.01,.8],['clump',.012,.05,1.5]]){const geo=yield*parkCopies('park.grow.'+n,'park.'+n,0);add({name:n,geo,crowd:true,mat:parkGreen(geo,[sway,sway*.4,9,0]),from,to:GONE,share:Z=>share*sm(1,0,Z),over:1.3});}},
 ]});
};
const BLANKET_WORK='flat varying vec3 vMx, vMy, vMz, vLit;\n';
const BLANKET_MOVE=BLANKET_WORK+`uniform highp float uWoolly;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 A = mat3(uDraw); vMx = normalize(A[0]); vMy = normalize(A[1]); vMz = normalize(A[2]); vLit = uKeyC * (0.10 * uWoolly);
float u = step(abs(vKind.x - 1.0), 0.5); vCol.rgb = mix(vCol.rgb, vec3(0.075, 0.055, 0.034) * u, uWoolly); vKind.y *= (1.43 + 0.85 * u) * uBorn * uWoolly; vKind.w *= uWoolly;
}`;
const BLANKET_BODY=BLANKET_WORK+`uniform sampler2D uWool, uLie;
void d3Body(inout Surf s, vec3 L) {
vec4 f = texture2D(uLie, vUv); vec2 h = f.xz * 2.0 - 1.0;
s.alb += texture2D(uWool, vUv * 8.0 + vKind.x * 0.578125).rgb * vKind.y; s.glow = s.alb * vLit;
s.N = mix(s.N, vMx * h.x + vMy * (1.0 - 0.55 * dot(h, h)) + vMz * h.y, vKind.w); s.ao = mix(s.ao, f.y, vKind.w); s.sun = mix(s.sun, f.w, vKind.w);
}`;
const blanketCalm=t=>{
 if(!t.image.data||t.mipmaps.length)return;const L=[t.image,...[1,2,3].map(k=>FORMS.tex('blanket.wool.'+k).image)];if(L.some(m=>!m.data))return;
 for(let m=L[3];m.width>1;L.push(m)){const a=m,n=a.width/2,d=new Uint8Array(4*n*n);for(let i=0;i<d.length;i++){const x=(i>>2)%n,y=((i>>2)-x)/n,q=8*(2*n*y+x)+i%4;d[i]=Math.round((a.data[q]+a.data[q+4]+a.data[q+8*n]+a.data[q+8*n+4])/4);}m={data:d,width:n,height:n};}
 t.mipmaps=L;t.generateMipmaps=false;t.needsUpdate=true;
};
const blanketMat=(geo,l)=>{
 const wool=FORMS.tex('blanket.wool'),lie=FORMS.tex('blanket.light');wool.wrapS=wool.wrapT=THREE.RepeatWrapping;blanketCalm(wool);
 return D3.mat('dry',{geo,soft:'whole',morph:true,tuck:true,move:BLANKET_MOVE,body:BLANKET_BODY,uniforms:{uWool:{value:wool},uLie:{value:lie},uWoolly:{value:l>2?0:1},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}}});
};
const blanketThings=geo=>bodyWet(geo,{uHow:{value:new THREE.Vector3(1,0,.28)},uWrapA:{v:new THREE.Vector3(),get value(){return this.v.setScalar(D3.u.uWrap.value.x);}},uWrapB:{v:new THREE.Vector3(),get value(){return this.v.setScalar(D3.u.uWrap.value.y);}},uThruC:{value:new THREE.Vector3()},uStrip:{value:new THREE.Vector4(0,0,0,100)},
 uGrainK:{value:46},uGrainA:{value:.45},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}});
function*D3_BLANKET(set,K,F){
 const G=new THREE.Group(),LET=[-1.2,-.92],FROM=1.45,at=[0,0,0],none={update(){},load:()=>[],counts:()=>({draws:0,tris:0,points:0,segs:0,glass:0,models:[]})};G.name='d3:blanket';set.group.add(G);
 if(!FORMS.has('mesh','blanket.cloth')){console.warn('dive3: data/blanket.bin is not loaded (body.js names it in `files`)');return none;}
 const parts=[];for(const[name,mat,share]of[['blanket.cloth',blanketMat,Z=>Math.min(.5,.2*Math.pow(10,.3-Z))],['blanket.things',blanketThings,Z=>Math.min(.08,.02*Math.pow(10,.3-Z))]]){
 const f=FORMS.figure(name,yield*diveMats(name,l=>mat(FORMS.geo(name,l),l))),b=FORMS.geo(name,0).userData.box,size=Math.max(...b[1]);G.add(f);f.low=name==='blanket.cloth';
 f.children.forEach(o=>set.mats.push(o.material));parts.push({name,f,size,mid:b[0].map((v,i)=>v+b[1][i]/2),share,let:LET[name==='blanket.things'?1:0],k:-1,stats:FORMS.stats(name)});yield;
 }
 const on=(p,Z)=>Z>p.let&&(p.name!=='blanket.things'||Z<FROM);
 const px=(p,Z)=>{const s=Math.pow(10,set.L-Z);for(let i=0;i<3;i++)at[i]=p.mid[i]*s;return D3.px(at,p.size*s);};
 const level=(p,w)=>{const P=p.stats.px;if(w<P[P.length-1]*2/3)return-1;const i=P.findIndex(v=>w>=v);return i<0?P.length-1:i;};
 return{
 update(S){const Z=S.dz;for(const p of parts)p.f.at(Z,on(p,Z)?px(p,Z):0);},
 load(Z){return Z>LET[0]?parts.filter(p=>on(p,Z)&&level(p,px(p,Z))>=0).map(p=>{const m=p.f.children[0].material;return{family:m.userData.d3.family,share:p.share(Z),over:1,ops:D3.ops(m).f,name:p.name};}):[];},
 counts(Z){
 const c=none.counts();for(const p of parts){const w=px(p,Z),k=on(p,Z)?level(p,w):-1;c.models.push({name:p.name,px:w,level:k,levels:p.stats.tris.map((tris,i)=>({tris,px:p.stats.px[i]})),here:on(p,Z)});if(k>=0){const q=p.f.count(Z,w);c.draws+=q.draws;c.tris+=q.tris;}}
 return c;
 },
 };
}
const BODY_OPENS=[-.46,-.97],bodyOpen=Z=>{const x=Math.min(1,Math.max(0,(BODY_OPENS[0]-Z)/(BODY_OPENS[0]-BODY_OPENS[1])));return 1-Math.pow(1-x,2.2);};
const WALL_MOVE=`varying vec3 vWt; uniform vec3 uDusk, uYoung, uTrunk; uniform vec4 uRound;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 A = mat3(uDraw); vWt = normalize(A * mix(vec3(uRound.y - p.z + 1e-5, 0.0, p.x - uRound.x), cross(n, uTrunk), uRound.w)); vUv.x *= uRound.z; vBake.y = mix(vBake.y, 0.7, uDusk.x) * uDusk.y; vBake.x *= uDusk.y; vCol.rgb *= mix(vec3(0.55, 0.2, 0.3), vec3(1.0), uYoung.z);
}`;
const WALL_BODY=`varying vec3 vWt; uniform sampler2D uPic, uSlope; uniform vec3 uDusk, uYoung;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uPic, vUv, 0.6); vec3 m = texture2D(uSlope, vUv, 0.6).xyz; vec2 g = m.xy * uYoung.x - uYoung.y;
s.alb *= c.rgb; s.wet = c.a * uDusk.z; s.ao *= m.z; s.N = normalize(s.N - vWt * g.x - cross(vWt, s.N) * g.y);
}
`;
function*D3_INNER(set,K,F){
 const{THREE}=K,L=set.L,UL=ZF('size_liver')/2,UP=ZF('size_person')/2,GONE=-1.84,IN=-1.15,OPEN=-.8,V3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),V4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},px=(m,Z)=>DIVE_PX*m/UP*Math.pow(10,L-Z);
 const pic=(name,slope)=>{const t=[FORMS.tex(name),FORMS.tex(slope+'.nrm')];for(const q of t)q.wrapS=THREE.RepeatWrapping;return{uPic:{value:t[0]},uSlope:{value:t[1]}};},S=Math.SQRT1_2;
 const N={uHow:V3(1,0,-1),uHold:BODY_HOLD.u,uGrainK:{value:6},uGrainA:{value:.22}};
 const cut={uDusk:V3(0,1,1),uTrunk:V3(-S,0,-S),uWrapA:V3(.60,.65,.68),uWrapB:V3(.40,.35,.32)};
 const W=Object.assign({uRound:V4(.19,.15,1,0),uYoung:V3(0,0,0)},cut,pic('organs.wall','organs.wallcut'));
 const W2=Object.assign({},W,{uRound:V4(.3,.3,1,0),uYoung:V3(3.2,1.6,1),uDusk:V3(0,1,1)});
 const T=Object.assign({uRound:V4(.19,.15,4,1),uYoung:V3(1.6,.8,1)},cut,{uDusk:V3(0,1,1)},pic('organs.lining','organs.linings'));
 const TENT={uFillA:V3(.80,.55,.45),uFillB:V3(-.20,-.12,-.08),uSky:V3(.20,.15,.13),uRim:V3(.05,.03,.03)};
 const WARM=(n,r,g,b)=>({v:new THREE.Vector3(),get value(){const c=D3.u[n].value,k=c.x*.3+c.y*.5+c.z*.2;return this.v.set(k*r,k*g,k*b);}}),RING={uFillA:WARM('uFillA',1.42,1.02,.74),uFillB:WARM('uFillB',1.2,1,.8),uSky:WARM('uSky',.62,.62,.66)};
 const HALF={v:new THREE.Vector4(1,0,1,D3.AIR),get value(){const h=D3.u.uMed.value.w<.5?1:1-sm(ENDS[0],ENDS[1],D3.u.uZ.value);return this.v.set(2.3*h,.016*h,1,D3.AIR);}},ENDS=[-1.27,-1.37];
 const DARK=[-1.68,-1.8],ALONE=[-1.48,-1.62],BESIDE={v:new THREE.Vector4(),get value(){const e=BODY_FAR.uEdge.value,Z=D3.u.uZ.value;if(D3.u.uMed.value.w<.5||Z>ALONE[0])return e;const y=9*Math.pow(.36,sm(ALONE[0],ALONE[1],Z)),d=1/(.17*y*y);return this.v.set(y*y*d,d,1,D3.AIR);}};
 const shut=(a,b,x,y)=>({v:new THREE.Vector2(),get value(){const c=BODY_FAR.uClose.value,k=sm(a,b,D3.u.uZ.value);return D3.u.uMed.value.w>.5||!k?c:this.v.set(c.x*Math.pow(x/c.x,k),c.y*Math.pow(y/c.y,k));}}),LAST=shut(-1.7,GONE,2.5,4.4);
 const wall=U=>geo=>D3.mat('wet',{geo,soft:'whole',tuck:true,move:WALL_MOVE,body:WALL_BODY,uniforms:U}),stay=new THREE.Group();stay.name='d3:belly';set.group.add(stay);
 const P=[{name:'organs.window',wide:.140,mat:wall(W),in:set.group,order:-3,own:Object.assign({uEdge:BODY_OUT.uEdge,uClose:LAST},RING)},{name:'organs.tent',wide:.300,mat:wall(T),in:set.group,order:-2.5,own:Object.assign({uClose:LAST},TENT)},{name:'organs.open',wide:.300,mat:wall(T),in:set.group,order:-2.5,own:Object.assign({uEdge:HALF},TENT)},{name:'organs.edge',wide:.300,mat:wall(W2),in:set.group,order:-2.6,own:Object.assign({uEdge:HALF},RING)},{name:'organs.near',wide:.300,mat:geo=>bodyWet(geo,N),in:stay,order:-3,own:{uEdge:BESIDE,uClose:shut(DARK[0],DARK[1],2,4)}}],[ring,tent,open,rimmed,near]=P;
 for(const p of P){yield;const geo=FORMS.geo(p.name,0),o=p.o=new THREE.Mesh(geo,p.mat(geo));o.name=p.name;o.renderOrder=p.order;o.frustumCulled=false;o.visible=false;o.scale.setScalar(UL/UP);o.updateMatrix();o.matrixAutoUpdate=false;o.material.userData.within=true;p.in.add(o);set.mats.push(o.material);p.tris=geo.index.count/3;p.lv=[{px:FORM_PX(p.name,0),tris:p.tris}];p.first=p===near?FORMS.anchor(p.name+'.first'):p.tris;}
 const on=Z=>Z<BODY_OPENS[0]&&Z>GONE,half=p=>p===open||p===rimmed,shown=p=>Z=>on(Z)&&(p===near?Z>(DIVE.ar?ALONE:DARK)[1]:(DIVE.ar?(half(p)?Z<OPEN&&Z>ENDS[1]:p===ring&&Z>BODY_LEFT[1]):!half(p)&&(p===ring||Z<IN))),turn=set.group.quaternion.clone().invert();
 for(const p of P)p.on=shown(p);
 const now=(p,Z)=>(Z>(DIVE.ar?OPEN:IN)?p.first:p.tris);
 return{
 lit(){for(const p of P)if(p.own)Object.assign(p.o.material.uniforms,p.own);},
 update(S){
 const Z=S.dz,s=bodyOpen(Z);for(const p of P){p.o.visible=p.on(Z);if(p.first<p.tris)p.o.geometry.setDrawRange(0,3*now(p,Z));}
 near.o.renderOrder=Z<-1.35?-3:-1.95;tent.o.renderOrder=Z<-1.35?-2.5:-1.93;
 stay.position.copy(set.group.position).multiplyScalar(-Math.pow(10,Z-L)).applyQuaternion(turn);{const m=5*Math.pow(10,Z),g=set.group.position;BODY_HOLD.u.value.set(g.x*m,g.y*m,g.z*m,Z>-1.5?1:0);}
 ring.o.material.uniforms.uMorph.value=s;for(const p of[tent,open,rimmed])if(p.o.material.uniforms.uMorph)p.o.material.uniforms.uMorph.value=1;W2.uDusk.value.x=N.uHow.value.y=W.uDusk.value.x=T.uDusk.value.x=sm(-1.35,-1.7,Z);W.uDusk.value.y=.3+.7*Math.min(1,1.6*s);W.uDusk.value.z=.3+.7*sm(-.65,-1.1,Z);
 {const y=sm(-.505,-.62,Z);W.uYoung.value.set(3.2*y,1.6*y,y);}
 },
 load(Z){
 if(!on(Z))return[];const under=sm(-1.2,-1.42,Z),l=[{family:'wet',share:bodyOpen(Z)*Math.min(.32,.14*Math.pow(10,-2*(Z+.75)))*(1-.75*sm(-1.05,-1.6,Z)),over:1.15,ops:D3.ops(ring.o.material).f,name:'wall'},{family:'wet',share:bodyOpen(Z)*Math.min(.14,.05*Math.pow(10,-2*(Z+.75)))*(1-under)+.3*under,over:1.2,ops:D3.ops(near.o.material).f,name:'beside the liver'}];
 if(rimmed.on(Z))l.push({family:'wet',share:.05,over:1.1,ops:D3.ops(rimmed.o.material).f,name:'the cut edge'});if(tent.on(Z)||open.on(Z))l.push({family:'wet',share:.02+.45*under,over:1.1,ops:D3.ops(tent.o.material).f,name:'the lining'});return l;
 },
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};for(const p of P){const k=p.on(Z)?0:-1;c.models.push({name:p.name,px:px(p.wide,Z),level:k,levels:p.lv,here:k>=0});if(k>=0){c.draws++;c.tris+=now(p,Z);}}return c;},
 };
}
const FORM_PX=(name,i)=>{const s=FORMS.stats(name);return s.px?(Array.isArray(s.px)?s.px[i]:s.px):0;};
const BODY_HOLD={u:{value:new THREE.Vector4()},glsl:`uniform highp vec4 uHold;
void d3Hold(inout vec3 p) {
if (uHold.w < 0.5) return;
vec3 o = p - uHold.xyz; float t = -0.7071 * (o.x + o.z); vec2 e = vec2(0.7071 * (o.x - o.z) - 0.63, o.y + 0.916 - (0.017 - 0.078 * t) * t), k = abs(e) / vec2(1.31 + (0.024 * t - 0.047) * t, 1.09 + 0.063 * t);
float r = pow(k.x + 1e-4, 2.4) + pow(k.y + 1e-4, 2.4); if (r > 1.0) { e *= pow(r, -0.4167) - 1.0; p += vec3(0.7071 * e.x, e.y, -0.7071 * e.x); }
}
`};
const BODY_AIR=BODY_HOLD.glsl+`uniform vec3 uAx, uAy, uAz, uHow; uniform float uAir, uStrand;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
d3Hold(p);
vec2 b = vec2(dot(p, uAx), dot(p, uAy)), c = (b - vec2(0.045, 0.110)) * vec2(6.2, 5.0);
p += uAz * (uAir * exp(-dot(c, c)) * smoothstep(-0.10, 0.06, dot(p, uAz)));
vBake.w = min(vKind.z / 340.0, 0.28);

float part = vKind.x; vKind.w = part > 0.5 || uHow.x > 0.5 ? 0.0 : 2.0 * vKind.w;
vKind.x = max(1.1 * vBake.w, 0.1);
vUv = (p.xz + p.y * vec2(0.7, -0.7)) * (uGrainK * 0.21);
if (uHow.x > 0.5) { if (uHow.z >= 0.0) { vBake.w = uHow.z; vKind.x = max(1.1 * uHow.z, 0.1); } vBake.y = mix(vBake.y, 0.8, uHow.y); return; }
vBake.w = part > 1.5 && part < 2.5 ? min(vKind.z / 250.0, 0.95) : vBake.w * min(uGrainA / 0.35, 1.0);
vKind.x = part < 1.5 ? 0.2 : 0.1;

if (part < 1.5) vCol.rgb *= mix(vec3(1.22, 1.01, 0.84), vec3(1.0), smoothstep(0.0, 0.7, vBake.y));

if (part < 1.5 || part > 4.5) { vec3 k = clamp(dot(mat3(uDraw) * n, uKey) * uWrapA + uWrapB, 0.0, 1.0) * (3.0 * vBake.y); vCol.rgb *= mix(vec3(1.0), (dot(k, vec3(0.3, 0.5, 0.2)) + 0.5) / (k + 0.5), part < 1.5 ? 0.6 : 1.0); }
}`;
const BODY_SKIN=`void d3Body(inout Surf s, vec3 L) {
vec4 m = texture(uGrain, vec3(vUv, 8.0)); float b = m.y - 0.5, f = vKind.w * (m.w - 0.5), g = 1.0 + vBake.w * (d3G.z - 0.5);
s.alb *= vec3(g + b * (0.17 - 0.7 * vKind.x) - 0.45 * f, vec2(g + b * vKind.x - 0.67 * f)); s.rough += (d3G.w - 0.5) * vBake.w;
}
`;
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
const BODY_ROOM=[[-.35,26.7,33.3],[-.6,13,15.5],[-.78,5.6,7],[-.92,2.85,3.3],[-1.02,.32,.36],[-1.2,.32,.36]],BODY_LEFT=[-.92,-1.02];
const BODY_OUT=bodyAir([[-.35,26.7,33.3],[-.7,14,60],[-1.0,10,100],[-1.5,10,100]],BODY_ROOM,false);
const BODY_FAR=bodyAir([[-.35,26.7,33.3],[-.7,14,30],[-1.0,10,24],[-1.25,9,20],[-1.5,8,21],[-1.65,7,19],[-1.88,5.5,11],[-3,5.5,11]],[[-.35,26.7,33.3],[-.7,14,19],[-1.0,7,9.5],[-1.5,6.5,9],[-1.8,5.5,8],[-3,5.5,8]],true);
const bodyWet=(geo,uniforms)=>D3.mat('wet',{geo,grain:true,strand:true,soft:'whole',morph:true,tuck:true,move:BODY_AIR,body:BODY_SKIN,uniforms:Object.assign({uAx:{value:new THREE.Vector3(1,0,0)},uAy:{value:new THREE.Vector3(0,1,0)},uAz:{value:new THREE.Vector3(0,0,1)},uAir:{value:0},uStrand:{value:-1.3},uHow:{value:new THREE.Vector3(1,0,-1)},uHold:{value:new THREE.Vector4(0,0,0,0)}},geo.attributes.aFrom?null:{uMorph:{get value(){return 1;},set value(v){}}},uniforms)});
SETS.body=function(K){
 const{THREE}=K,set=K.newSet('body'),key='body',L=ZL('size_person'),U=ZF('size_person')/2,PX=[354,151,30,10],WIDE=1.7/U,FO=PL.body.Fo;
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},mix=(a,b,f)=>a+(b-a)*f;
 const STAY=-.9,UNDER=()=>(DIVE.ar?BODY_LEFT[1]:DIVE.xr?PARK_OUT:-1.24);
 const ring=y=>{const T=PL.body.stations,h=y+.877;let i=0;while(i<T.length-2&&h<T[i+1][0])i++;const f=sm(T[i][0],T[i+1][0],h),[w,a,b]=[1,2,3].map(k=>T[i][k]+(T[i+1][k]-T[i][k])*f);return[.030,w,(a+b)/2,(a-b)/2,PL.body.exponent?PL.body.exponent(h):2.4];};
 const edge=(y,a)=>{const[x,w,z,d,n]=ring(y),c=Math.cos(a),s=Math.sin(a);return[x+w*Math.sign(c)*Math.pow(Math.abs(c),2/n),y,z+d*Math.sign(s)*Math.pow(Math.abs(s),2/n)];};
 let body,trunk,patch,more=[],rug;
 const V=v=>new THREE.Vector3(...v),wide=Z=>DIVE_PX*WIDE*Math.pow(10,L-Z),level=Z=>{const w=wide(Z);if(w<PX[3]*2/3)return-1;const i=PX.findIndex(p=>w>=p);return i<0?3:i;};
 const N={uAx:{value:V([1,0,0])},uAy:{value:V([0,1,0])},uAz:{value:V([0,0,1])},uAir:{value:0},uHow:{value:V([0,0,0])},uWrapA:{value:V([.83,.89,.92])},uWrapB:{value:V([.17,.11,.08])},uGrainK:{value:42.5},uGrainA:{value:.35},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}};
 const skin=geo=>bodyWet(geo,N),tris=(n,k)=>FORMS.geo(n,k).index.count/3;
 const person={
 update(S,t){
 const Z=S.dz,w=wide(Z);
 const on=Z>UNDER();body.visible=trunk.visible=on;if(on){body.at(Z,w);trunk.at(Z,w);}
 patch.visible=on&&level(Z)===0;patch.material.uniforms.uMorph.value=bodyOpen(Z);patch.material.uniforms.uBorn.value=1;D3.melting(patch.material,trunk.children[0].material.transparent);
 N.uGrainA.value=mix(mix(.40,.30,sm(-.45,-.95,Z)),.17,sm(-1.0,-1.35,Z));
 N.uAir.value=.004/U*sm(-.3,-.12,Z)*sm(1.0,.7,Z)*(.5-.5*Math.cos(t*2*Math.PI/4.4));
 },
 load(Z){return Z>UNDER()&&level(Z)>=0?[{family:'wet',share:Math.min(.5,.1*Math.pow(10,.3-Z)),over:1.2,ops:D3.ops(trunk.children[0].material).f,name:'person'}]:[];},
 counts(Z){
 const k=level(Z),w=wide(Z),c={draws:0,tris:0,points:0,segs:0,glass:0,models:[{name:'person.body',px:w,level:Z>UNDER()?k:-1,levels:PX.map((px,l)=>({px,tris:tris('person.body',l)})),here:Z>UNDER()}]};
 if(k>=0)if(Z>UNDER())for(const f of[body,trunk]){const q=f.count(Z,w);c.draws+=q.draws;c.tris+=q.tris;}
 if(Z>UNDER()&&k===0){c.draws++;c.tris+=tris('person.patch',0);}
 return c;
 },
 };
 return Object.assign(set,{
 L,Lkey:'size_person',child:diveChild(key),files:['person','organs','blanket'],far:'person.far',prime:[],labels:[],
 *build(K2,F){
 const G=set.group,gp=FORMS.geo('person.patch',0);
 N.uAx.value.copy(V(diveRotP([U,0,0])));N.uAy.value.copy(V(diveRotP([0,U,0])));N.uAz.value.copy(V(diveRotP([0,0,1])));
 body=FORMS.figure('person.body',yield*diveMats('person.body',l=>skin(FORMS.geo('person.body',l))));yield;trunk=FORMS.figure('person.trunk',yield*diveMats('person.trunk',l=>skin(FORMS.geo('person.trunk',l))));yield;
 patch=new THREE.Mesh(gp,skin(gp));yield;patch.name='person.patch';patch.frustumCulled=false;patch.visible=false;patch.matrixAutoUpdate=false;
 G.add(body,trunk,patch);for(const o of[body,trunk].flatMap(g=>g.children).concat(patch))set.mats.push(o.material);
 patch.material.uniforms.uSwap=trunk.children[0].material.uniforms.uSwap;
 rug=yield*diveOf(D3_BLANKET(set,K2,F));yield;const inner=yield*diveOf(D3_INNER(set,K2,F)),lies=Z=>(Z>Math.max(UNDER(),parkOut())?Math.max(Z,STAY):-9),S1={dz:0};
 more=[person,{update(S,t){S1.dz=lies(S.dz);rug.update(S1,t);},load:Z=>rug.load(lies(Z)),counts:Z=>rug.counts(lies(Z))},inner];
 yield;BODY_OUT.own(set.mats.filter(m=>!m.userData.within));BODY_FAR.own(set.mats.filter(m=>m.userData.within));inner.lit();
 for(const o of[body,trunk].flatMap(g=>g.children).concat(patch))o.renderOrder=-2;set.group.children.find(g=>g.name==='d3:blanket').traverse(o=>{if(o.isMesh)o.renderOrder=-1.9;});
 G.traverse(o=>{if(o.geometry&&!set.prime.includes(o.geometry))set.prime.push(o.geometry);});
 },
 update(S,t){for(const p of more)p.update(S,t);},
 load(Z){
 const l=more.flatMap(p=>p.load(Z)),sum=l.reduce((a,b)=>a+b.share*b.over,0),c=DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key)+1]],most=1.1*(1-(c&&c.cover?c.cover(Z,2.5):0));
 if(sum>most)for(const x of l)x.share*=most/sum;return l;
 },
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};for(const p of more){const q=p.counts(Z);for(const k of['draws','tris','points','segs','glass'])c[k]+=q[k];c.models.push(...(q.models||[]));}return c;},
 sdf(q){
 const p=diveFromBody(q),[x,w,z,d,n]=ring(p[1]),inside=Math.pow(Math.abs(p[0]-x)/w,n)+Math.pow(Math.abs(p[2]-z)/d,n)<1;
 let m=9;for(let j=-6;j<=6;j++)for(let i=0;i<90;i++){const e=edge(p[1]+j*.015,i/90*2*Math.PI);m=Math.min(m,Math.hypot(e[0]-p[0],e[1]-p[1],e[2]-p[2]));}
 return(inside?-m:m)/U;
 },
 contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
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
 {const open=Z<LOB_FILM.OPENS+.1;D3.melting(mesh.material,open);mesh.renderOrder=open? .05:-1.95;}
 N.uNet.value.set(.70*sm(-1.2,-1.5,Z),.62*sm(-.7,-1.1,Z));
 N.uDusk.value.set(sm(-1.35,-1.7,Z),.7,.3+.7*bodyOpen(Z));
 },
 load(Z){return here(Z)?[{family:'wet',share:bodyOpen(Z)*(1-.8*sm(LOB_FILM.OPENS,-2.05,Z))*Math.min(.8,.20*Math.pow(10,-2*(Z+.75))),over:1.05,ops:D3.ops(mesh.material).f,name:'liver'}]:[];},
 counts(Z){const k=here(Z)?0:-1;return{draws:k<0?0:1,tris:k<0?0:tris,points:0,segs:0,glass:0,models:[{name:NAME,px:px(Z),level:k,levels:lv,here:k>=0}]};},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-Rd,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.liver,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s*Rd,view);},
 });
};
const LOB_EDGE={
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
const LOB_GLEAM={
 uLamp:{value:new THREE.Vector3(-.35,.62,-.70)},
 at(Z){const t=Math.min(1,Math.max(0,(-1.75-Z)/.4));this.uLamp.value.set(-.35,.62,-.70).lerp(D3.u.uKey.value,t*t*(3-2*t));},
};
const LOB_FILM={
 uHole:{value:new THREE.Vector4(0,0,0,1)},OPENS:-1.54,TOP:6e-3,UNDER:-2.26,EYE:{xr:[0,1.944,3.333],page:[-1.95,2.87,.4]},
 at(Z){
 const u=Math.pow(10,Z)/2,e=DIVE.xr?this.EYE.xr:this.EYE.page,R=PL.body.Rd,x=Math.min(1,Math.max(0,(this.OPENS-Z)/.8));let k=this.TOP/e[1];for(let i=0;i<3;i++)k=(this.TOP-(e[0]*e[0]+e[2]*e[2])*k*k/(2*R))/e[1];
 const r=3.3*(1-(1-x)*(1-x))*(DIVE.ar?1+5*Math.min(1,Math.max(0,(-1.9-Z)/.45))**2:1);this.uHole.value.set(e[0]*k/u,e[2]*k/u,r>0?r:Math.max(-1,10*(this.OPENS-Z)),(this.TOP-(e[0]*e[0]+e[2]*e[2])*k*k/(2*R))/u);
 },
 glsl:`
uniform highp vec4 uHole;
vec2 lobHole(vec2 p) { p -= uHole.xy; return vec2(1.05 * p.x + 0.09 * p.y, 0.09 * p.x + 0.93 * p.y); }
float lobOpen(vec2 p) { return length(lobHole(p)) - uHole.z; }
`,
};
const LOB_TONE=`
float lobEven(vec2 c) { return 0.5 + 0.5 * sin(c.x * 0.41 + 1.9 * sin(c.y * 0.23)) * sin(c.y * 0.37 + 1.7 * sin(c.x * 0.19 + 1.0)); }
vec3 lobTone(vec2 c, float tone, float even) {
float slow = sin(c.x * 0.063 + 1.7 * sin(c.y * 0.041 + 0.6)) * sin(c.y * 0.055 + 1.4 * sin(c.x * 0.037)), hue = fract(tone * 7.0);
return uWall * ((1.36 + 0.52 * tone + 0.24 * even) * (1.0 + 0.14 * slow)) * mix(vec3(0.90, 1.20, 1.18), vec3(1.05, 0.84, 0.84), hue);
}
`;
const LOB_RISE=`
uniform highp float uFront, uPix;
float lobRise(vec2 m, float px) { float r = length(m); return smoothstep(0.0, 130.0, uFront - r) * smoothstep(7.0, 22.0, px) * smoothstep(470.0, uPiece > 1e5 ? 330.0 : 430.0, r + 26.0 * sin(m.x * 0.047 + 1.3 * sin(m.y * 0.031)) * sin(m.y * 0.039 + 0.7)); }
float lobPx(vec3 S, float far) { return 9.0 * clamp(1.2 * S.y / far, 0.28, 1.0) / max(far * uPix, 0.17); }
`;
const lobRisen=(Z,sm)=>{const e=D3.u.uSeat.value,y=e.y-D3.u.uPlane.value,far=Math.hypot(e.x,y,e.z),pix=Math.pow(10,Z)/740*1e6/3.86/CELL_WIN.wide(Z);return sm(0,130,1150*(-2.95-Z))*sm(7,22,9*Math.min(1,Math.max(.28,1.2*y/far))/Math.max(far*pix,.17));};
const CELL_MOVE=LOB_EDGE.glsl+LOB_RISE+`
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
const CELL_BODY=`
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
const LOB_LAND=`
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
const LOB_DEEP='float lobDeep(vec2 m, float tall) { float o = lobOff(m, lobPast(m)); return mix(lobHigh(m, tall, o), -uFilm.z / uScale, smoothstep(0.0, 0.1, o)); }';
const LOB_MOVE=LOB_EDGE.glsl+LOB_RISE+LOB_LAND+LOB_DEEP+LOB_FILM.glsl+'uniform vec3 uWall; uniform float uWet;'+LOB_TONE+`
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
const LOB_BODY=`
uniform sampler2D uPlan, uSlope, uRamp; uniform vec3 uBlood; uniform highp float uDeepOf;
varying highp vec4 vUvs; varying vec4 vWayA, vLob, vHalf; varying vec3 vWayB;
void d3Body(inout Surf s, vec3 L) {
vec4 g = texture(uSlope, vUvs.xy); float c = clamp(vLob.y - g.a * vLob.x, 0.0, 1.0); vec4 t = texture(uPlan, vUvs.xy + vUvs.zw * c), r = texture(uRamp, vec2(vKind.w + 0.35 * t.g, uDeepOf));
s.N += vWayA.xyz * (g.r - 0.5) + vWayB * (g.g - 0.5); s.sun *= clamp(vWayA.w, 0.0, 1.0);
s.alb = (vec3(t.rg, max(t.r, t.g)) * vKind.x + vKind.z) * mix(s.alb * (r.rgb + r.a * vKind.y), uBlood * clamp(vLob.y - t.a * vLob.x, 0.42, 0.88), c * vLob.z + vLob.w);
float h = max(dot(s.N, vHalf.xyz), 0.0); h *= h; h *= h; h *= h; s.glow = (s.alb + h * h * t.g * vHalf.w) * (h * s.sun);
}`;
const LOB_RAMP={FROM:-1.65,STEP:.1,W:32,H:17,at:Z=>((LOB_RAMP.FROM-Z)/LOB_RAMP.STEP+.5)/LOB_RAMP.H,
 make(){
 const{W,H}=LOB_RAMP,d=new Uint8Array(4*W*H),sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const Z=LOB_RAMP.FROM-LOB_RAMP.STEP*j,a=(1-i/(W-1))**2,b=(i/(W-1))**4,x=1.15*sm(-1.70,-1.94,Z)*(1-.55*sm(-2.5,-3.1,Z)),y=sm(-1.75,-2.0,Z)*(1-.6*sm(-2.15,-2.9,Z)),z=.85*sm(-1.85,-2.15,Z);
 for(let k=0;k<3;k++)d[4*(j*W+i)+k]=Math.round(255*Math.max(0,1-[.36,.52,.50][k]*a*x)*(1-[.50,.74,.68][k]*a**4*z));d[4*(j*W+i)+3]=Math.round(255*.19*b*y);
 }
 const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.name='lob.ramp';t.needsUpdate=true;return t;
 }};
const LOB_SKY=LOB_FILM.glsl+`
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
const LOB_PORT=LOB_EDGE.glsl+LOB_LAND+`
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
const LOB_PORT_BODY=`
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
const CELL_WIN={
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
const CELL_RIDE=CELL_WIN.glsl+`uniform highp float uRide, uUpto, uSpread; uniform highp vec3 uFold; uniform vec2 uRibo;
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
const ROOM_MOVE=`varying vec3 vHalf; uniform highp vec3 uSweep; uniform highp vec4 uDome; uniform vec4 uCalm;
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
const TUBE_MOVE=`attribute highp vec4 iForm, iLook; uniform highp vec2 uHood;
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
const ONLY={iPos:[0,0,0,1],iQuat:[0,0,0,1],iTint:[1,1,1,1],iWin:[99,-99],iForm:[0,0,0,0],iLook:[-1,0,99,0]};
const cellOnly=g=>{for(const k in ONLY)if(!g.attributes[k])g.setAttribute(k,ONLY[k].isBufferAttribute?ONLY[k]:new THREE.InstancedBufferAttribute(new Float32Array(ONLY[k]),ONLY[k].length));return g;};
const HOOD_MOVE=CELL_WIN.glsl+`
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
const SKIN_MOVE=CELL_WIN.glsl+`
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
const SKIN_BODY=`
uniform sampler2D uLids; uniform vec4 uFine;
void d3Body(inout Surf s, vec3 L) { float w = vKind.w; s.alb *= (texture(uLids, vUv).rgb * (2.0 * w) + (1.0 - w)) * (uFine.x * texture(uLids, vUv * 7.0).g + uFine.y); s.rough = max(s.rough, uFine.z); s.wet *= uFine.w; }`;
const HOOD_NUM=C=>SKIN_NUM(C,HOOD_MOVE);
const SKIN_NUM=(C,t)=>{const k=12.5,at=C.nucleus.at.map(v=>v*1e6/k),N={NUCX:at[0].toFixed(6),NUCZ:at[2].toFixed(6),WU:(1/k).toFixed(6),PLANEC:(2.27/k).toFixed(6),LIPC:'vec3('+D3.lin('#d39a8c').map(v=>v.toFixed(5))+')'};return t.replace(/\b(NUCX|NUCZ|WU|PLANEC|LIPC)\b/g,m=>(N[m][0]==='-'?'('+N[m]+')':N[m]));};
const TUBES=[{net:[9,7,10],px:170},{net:[6,4,8],px:60},{net:[4,3,3],px:0},{net:[12,2],px:60},{net:[12,1],px:15},{net:[7,1],px:0}],TUBE_STEP=.1,TUBE_Z=[-4.2,-6.7];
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
const NUC_R=4e-6,NUC_NM=1/4000,nucBand=(xr,Z)=>(!xr||Z<-6.24? .36:Z<-5.98? .2:.12);
const nucSink=Z=>{const x=Math.min(1,Math.max(0,(-5.45-Z)/.30));return x*x*(3-2*x);};
const nucRide=(x,z)=>{const t=Math.min(1,Math.max(0,(Math.hypot(x,z)-.075)/.15));return t*t*(3-2*t);};
const nucH=Z=>{const h=Math.min(.4*Math.pow(10,Z)/2,2.27e-6)/NUC_R,d=Math.max(0,.3745-h),x=Math.min(1,Math.max(0,(-5.22-Z)/.34));return h+d-d*d/(d+.195*(1-x*x*(3-2*x))+1e-9);};
const NUC_U={uH:{value:1},uDeep:{value:.07},uFine:{value:1e-3},uMid:{value:new THREE.Vector3()},uEye:{value:new THREE.Vector3()},uThin:{value:1e5},uDusk:{value:0},uLip:{value:new THREE.Vector3(0,1,.07)},uLift:{value:0},uGone:{value:1e4},uSink:{value:0},uNear:{value:3.95},uRoom:{value:0},uLast:{value:1},uHaze:{value:new THREE.Vector4()},uOpen:{value:0},uFour:{value:0}};
const nucOpen=Z=>10*Math.pow(Math.max(0,(-6.88-Z)/.23),1.15);
const NUC_WHOLE=`
float nucOut(vec3 P, float unit) { float g = uGone * uGone; return 1.0 - smoothstep(0.30 * g, 0.72 * g, dot(P, P) / (unit * unit)); }
`+'float nucWhole(float up) { return smoothstep(0.0185, 0.031, up); }\n';
const NUC_CHROM=NUC_WHOLE+`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uDusk, uLift, uSink, uNear, uRoom, uLast, uOpen, uFour; uniform vec3 uMid, uEye, uLip; uniform highp sampler2D uForm;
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
const NUC_MOVE=NUC_WHOLE+`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine, uRoom; uniform vec3 uMid;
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
const _nucQ=new THREE.Quaternion();
const NUC_SOFT='void d3Body(inout Surf s, vec3 L) { float k = max(d3G.z, vBake.w); s.ao *= k; s.sun *= k; d3Cov *= d3Edge(d3G.w - vKind.y); if (d3Cov < 0.02) discard; }';
const NUC_BODY='void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; float k = min(1.0, 3.0 * d3G.w); s.wet *= k; s.sun *= k; }';
const NUC_CUTMOVE=NUC_WHOLE+`attribute vec3 aFrom; varying vec4 vQ; uniform float uH, uDeep, uInv, uFine, uThin, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vBake.xy = mix(vec2(1.0), vBake.xy, nucWhole(uH - d3Place(aFrom).y));
vec3 P = p + uMid;
float f = 385.0 / (uFine * length(p / uInv - uSeat)) * length(P) / max(0.04, length(P.xz)) / (2.0 * uLip.y), t = uThin * mix(1.0, 0.5, smoothstep(0.55, 0.8, uLip.y)), l = smoothstep(t, 2.1 * t, f), g = max(f, 1.6e5); vQ = vec4(P.x, P.z, l * g, mix(0.30, 0.5 - 1.71e-5 * g, l)); vBake.w = 4e-6 * p.y / uInv + 3e-5; vBake.z = 0.20 * smoothstep(4.5e5, 1.1e6, f); vCol.rgb *= 1.5; if (vKind.x < 1.5) { float g = nucOut(p, uInv); vCol.rgb *= g; vKind.y *= g; vCol.a = mix(1.0, vCol.a, g); }
if (vKind.x > 1.5) { float e = max(exp2(-max(uH - p.y, 0.0) / uDeep), 0.45 * uRoom); vCol.rgb *= 1.0 + 1.5 * uRoom; vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62));

float h = uH + uMid.y, s = dot(P.xz, P.xz) + h * h; vCol.a = textureLod(uWav, P.xz * inversesqrt(s) * ${(1/1.8).toFixed(5)} + 0.5, 0.0).x; }
}`;
const NUC_IN=`varying vec4 vQ; uniform float uInv, uH, uRoom; uniform vec3 uMid, uLip; uniform highp sampler2D uWav; float nucD;
float nucN(vec2 p) { float h = uH + uMid.y, s = dot(p, p) + h * h; return uLip.x + uLip.y * (s + s * texture2D(uWav, p * inversesqrt(s) * ${(1/1.8).toFixed(5)} + 0.5).x - 1.0); }
float d3In(vec3 d, vec3 N) { vec2 p = vQ.xy + d.xz * uInv; float n = nucN(p); nucD = n * n; return clamp(1.0 + (4.2e-5 - nucD) / max(4.0 * uLip.y * abs(n) * dot(abs(p), d3Pw * uInv), 1e-12), 0.0, 1.0); }`;
const NUC_CUTBODY=`void d3Body(inout Surf s, vec3 L) {
d3Cov *= d3Hz.y; d3Hz.y = 1.0;
if (d3Cut > 0.5) { float k = clamp(nucD * vQ.z + vQ.w, 4e3 * nucD, 0.66); k -= vBake.z * max(0.0, 1.0 - 2.2e11 * (nucD - 2.6e-5) * (nucD - 2.6e-5)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }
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
const NUC_LIP=135,nucLid=(top,h,out)=>{const a=25.9,d=Math.max(.5,(top-h)*4000+a),R=Math.sqrt(8000*d),w=Math.min(.40*R,NUC_LIP),n=Math.max(-a,a-(1-(1-w/R)**2)*d),k=2*a/(a-n);out.set(a/4000*(1-k),k/2,Math.min(.07,.012+.10*R/4000));};
const nucEye=(xr,Z,u,out)=>{const a=-diveAz(Z)*Math.PI/180,c=3.5*Math.cos(55*Math.PI/180);out[0]=xr?0:c*Math.sin(a)*u;out[1]=(xr?DNA_SEAT[1]:3.5*Math.sin(55*Math.PI/180))*u;out[2]=(xr?DNA_SEAT[2]:c*Math.cos(a))*u;return out;};
const offPage=(e,x,y,z,r)=>{const l=Math.hypot(e[0],e[1],e[2]),k=Math.hypot(e[0],e[2]),a=x-e[0],b=y-e[1],c=z-e[2],d=-(a*e[0]+b*e[1]+c*e[2])/l,s=(a*e[2]-c*e[0])/k,u=(b*k*k-e[1]*(a*e[0]+c*e[2]))/(k*l);return d<-r||Math.abs(s)-r>.72*d||Math.abs(u)-r>.34*d;};
const NUC_ROOM={uEdge:{value:new THREE.Vector4()}};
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
const NUC_NETS=[[3,14],[2,10],[1,8]],NUC_CORNERS=NUC_NETS.map(([r,s])=>1+r*s),NUC_AT=NUC_CORNERS.reduce((a,b)=>a+b,0),NUC_BEADS=170;
const NUC_LOAD={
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
const DNA_SEAT=[0,.7/.36,1.2/.36],dnaUnit=Z=>Math.pow(10,Z)/2e-9;
const DNA_BARE=[[-38,-12.6,0],[17,-2.5,0]];
const _dsm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const DNA_DEEP=1.45,dnaOut=Z=>10.5+5.5*_dsm(-7.1,-7.5,Z)+6*_dsm(-7.6,-8.3,Z);
const dnaThick=Z=>.23*Math.pow(.42,_dsm(-6.75,-7.45,Z))*Math.pow(.3,_dsm(-7.45,-8.35,Z));
const DNA_LOOK={uNm:{value:1},uAir:{value:new THREE.Vector4(.09,1.5,9.5,0)},uHue:{value:new THREE.Vector3(1,1,1)},uSpelt:{value:0},uDusk:{value:new THREE.Vector3()},uUnder:{value:new THREE.Vector3()}};
const DNA_DUSK=['#9a8fb4','#8480b8','#a99fbb','#aaa1be'].map(D3.lin),DNA_UNDER=[[.13,.10,.21],[.28,.235,.31]];
const DNA_CREAM='#dcc79c',DNA_LILAC=D3.lin('#d8bca4').map((v,i)=>v/D3.lin(DNA_CREAM)[i]-1);
const _dc=h=>D3.lin(h).map(v=>v.toFixed(4)).join(', ');
const dnaHues=(Z,ar)=>{
 const h=_dsm(-6.72,-6.2,Z),k=_dsm(-6.75,-7.35,Z),a=DNA_DUSK[2*ar],b=DNA_DUSK[1+2*ar],u=DNA_UNDER[ar],L=DNA_LILAC;
 DNA_LOOK.uHue.value.set(1+L[0]*h,1+L[1]*h,1+L[2]*h);DNA_LOOK.uUnder.value.set(u[0],u[1],u[2]);
 DNA_LOOK.uDusk.value.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
};
const DNA_HEAD=`#define DNA_UNREAD vec3(0.352, 0.202, 0.133)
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
const DNA_FILL='varying vec3 vAir, vDusk, vGlow; varying vec4 vWear; void dnaFill(inout Surf s) { s.glow = vGlow * ((0.55 - 0.45 * s.N.y) * s.ao); }\n';
const DNA_GO='dnaFill(s); d3Hz.x = vAir.x;',DNA_GONE=`d3Hz = vec2(vAir.x, 1.0);
#ifdef D3_SOFT
  d3Cov *= vAir.y; if (d3Cov < 0.2) discard;   // (while the set melts in or out there are no samples to leave out: what is not there would still hide what is behind it)
#else
  if (vAir.y < 0.5) discard;
#endif
`;
const DNA_WENT=DNA_GONE.replace('vAir.y < 0.5','vAir.y < 0.2 + 0.6 * b.z');
const DNA_YAW=8*-15.2,dnaYaw=()=>(DIVE.xr?0:DNA_YAW);
const _dnaQ=new THREE.Quaternion(),_dnaUp=new THREE.Vector3(0,1,0);
const dnaPx=(p,size,Z)=>{const u=dnaUnit(Z);return size/u*370*Math.hypot(DNA_SEAT[1],DNA_SEAT[2])/Math.max(1e-3,Math.hypot(p[0]/u,p[1]/u-DNA_SEAT[1],p[2]/u-DNA_SEAT[2]));};
function dnaFrom(p,size,px,top=-5.4,end=-8.45){
 if(dnaPx(p,size,top)>=px)return top;let a=top,b=null;
 for(let Z=top;Z>end;Z-=.05)if(dnaPx(p,size,Z-.05)>=px){a=Z;b=Z-.05;break;}
 if(b===null)return-99;for(let i=0;i<20;i++){const m=(a+b)/2;if(dnaPx(p,size,m)>=px)b=m;else a=m;}return b;
}
const dnaTill=(p,r,k=1)=>{const d=(Math.hypot(...p)-r)/k;let a=-6,b=-8.5;if(d<dnaOut(b)*dnaUnit(b))return-99;for(let i=0;i<24;i++){const m=(a+b)/2;if(dnaOut(m)*dnaUnit(m)<d)b=m;else a=m;}return b;};
const DNA_WHERE={1:[0,0,0],2:PL.dna.reader.at,4:[-36,2,-27],5:[-42,-2,0],6:PL.dna.spools[1].at,7:PL.dna.spools[0].at},dnaCarved=kind=>dnaFrom(DNA_WHERE[kind],2.2,FORMS.stats('dna.turn').px[2]*(kind===4?1.9:kind===5?1.6:1));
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
const DNA_TONED='void dnaToned() { vec3 c = vCol.rgb; vCol.rgb = c * vec3(1.0, 1.245, 1.14) + vDusk * 0.75; vDusk = vDusk * 0.25 - c * vec3(0.0, 0.245, 0.14); vGlow = uUnder; vWear.y *= 0.5; vWear.w += 0.3; }\n';
const DNA_WORN='vec2 e = (b.xy - 0.5) * vWear.x; s.N += vTa * e.x + vTb * e.y; s.sun = vWear.y + vWear.y * b.z; s.ao = vWear.w + 0.7 * b.z; s.alb = vDusk + s.alb * b.z; dnaFill(s); s.glow *= s.alb;';
const dnaTex=(name,s,t)=>{const x=FORMS.tex(name);x.wrapS=s?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;x.wrapT=t?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;return{value:x};};
const dnaMat=(geo,family,move,body,uniforms,defines,more)=>{const m=D3.mat(family,{geo,crowd:geo.attributes.iPos!==undefined,move,body,uniforms:{...DNA_LOOK,...uniforms},...more});for(const k of defines||[])m.defines[k]=1;return m;};
const dnaFlat=(pos,idx)=>{
 const v=pos.length/3,g=new THREE.BufferGeometry(),put=(k,s,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,norm)),fill=q=>{const o=new Uint8Array(4*v);for(let j=0;j<v;j++)o.set(q,4*j);return o;};
 put('position',3,Float32Array.from(pos));put('aN',2,new Int16Array(2*v),true);put('aUv',2,new Uint16Array(2*v),true);put('aCol',4,fill([255,255,255,200]),true);put('aBake',4,fill([255,255,255,0]),true);put('aKind',4,fill([0,0,0,0]),true);
 g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),400);return g;
};
const DNA_BODY=`${DNA_HEAD}void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec3 P = at.xyz + d3Turn(q, p), N = d3Turn(q, n); if (vKind.x < 2.5) vCol.rgb /= iTint.rgb * iTint.rgb;
if (abs(vKind.x - 2.0) < 0.5) vCol.rgb = mix(DNA_UNREAD, vCol.rgb, uSpelt);
vec3 c = dnaAt(P); dnaEdge(c, N); dnaAirs(P, c, 1.0); dnaTone(vec3(0.0), vAir.z); vAir.z = step(2.5, vKind.x) * step(vKind.x, 4.5); vKind.y = 0.0; p *= dnaPull(at.xyz);
}`;
const DNA_BARED=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb += vDusk * s.ao; s.ao += 0.12; dnaFill(s); ${DNA_GONE} }`;
const DNA_PLAIN=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = s.alb * (1.0 + vAir.z * (0.6 * d3G.z - 0.34)) + vDusk; s.ao += 0.2; ${DNA_GO} }`;
const dnaKnobbly=()=>({grain:true,uniforms:{...DNA_LOOK,uGrainK:{value:.125},uGrainA:{value:.6}}});
const DNA_CARD={from:8,half:5.9},DNA_CARDV=`${DNA_HEAD}${DNA_TONED}varying vec3 vTa, vTb; varying vec4 vAB;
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
const DNA_CARDF=`uniform sampler2D uBead; varying vec3 vTa, vTb; varying vec4 vAB; ${DNA_FILL}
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
const _dbQ=new THREE.Quaternion(),_dbTurn=new THREE.Quaternion(),_dbAt=new THREE.Vector3(),DNA_HAD={};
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
const DNA_BAND=`${DNA_HEAD}${DNA_TONED}attribute vec4 iA, iB, iC; varying vec3 vTa, vTb;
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
const DNA_BANDF=`uniform sampler2D uCord; varying vec3 vTa, vTb; ${DNA_FILL}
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
const DNA_ROWS={fine:[0,.05,.18,.34,.5,.66,.82,.95,1],thin:[0,.1,.28,.5,.72,.9,1],far:[0,.2,.5,.8,1],round:Array.from({length:31},(_,i)=>i/30)};
const dnaBandOf=R=>{const pos=[],idx=[];R.forEach(t=>pos.push(t,-1,0,t,1,0));for(let j=0;j+1<R.length;j++){const o=2*j;idx.push(o,o+2,o+3,o,o+3,o+1);}return dnaFlat(pos,idx);};
const dnaBands=(name,rows,W,items,order)=>{
 const w4=f=>[4,i=>f(W[i])],at={iPos:w4(a=>[a[0],a[1],a[2],1]),iA:w4(a=>[a[3]-a[0],a[4]-a[1],a[5]-a[2],a[15]]),iB:w4(a=>[a[6]-a[0],a[7]-a[1],a[8]-a[2],a[16]]),iC:w4(a=>[a[9]-a[0],a[10]-a[1],a[11]-a[2],a.len]),iQuat:w4(a=>[a[12],a[13],a[14],a[17]]),iTint:w4(()=>[1,1,1,1]),iWin:[2,(i,e)=>[e[1],e[2]]]};
 return dnaRuns(name,dnaBandOf(DNA_ROWS[rows]),items,at,g=>dnaMat(g,'dry',DNA_BAND,DNA_BANDF,{uCord:dnaTex('dna.cord',0,1)},['D3_GROWN'],{soft:true}),order);
};
const dnaLong=a=>{const q=[a.slice(0,3)];let len=0;for(let j=1;j<=8;j++){const t=j/8,u=1-t;q.push([0,1,2].map(k=>u*u*u*a[k]+3*u*u*t*a[3+k]+3*u*t*t*a[6+k]+t*t*t*a[9+k]));len+=Math.hypot(...[0,1,2].map(k=>q[j][k]-q[j-1][k]));}return len;};
const DNA_THIN=[1.6,13];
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
const DNA_NUC=[2880,2480,0],DNA_WALL=4000;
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
const HELIX_FROM=-277,HELIX_FIRST=-273,HELIX_LETTERS=['#74a898','#c98a92','#d8b077','#8f9cc8'],HELIX_PHOSPHATE='#d59c74';
const HELIX_ATOMS=[182,325],HELIX_NEAR=[-10,10],HELIX_LATER=152;
const _hv=v=>'vec3('+v.map(x=>x.toFixed(4)).join(', ')+')';
const HELIX_MOVE=`#define DNA_REST 0.4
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
const HELIX_BODY=`${DNA_FILL} void d3Body(inout Surf s, vec3 L) { s.alb = clamp(s.alb + vDusk, 0.03, 0.9); s.ao = clamp(s.ao, 0.2, 1.0); s.sun = clamp(s.sun, 0.0, 1.0); ${DNA_GO} s.glow = max(s.glow, 0.0); }`;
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
const AROUND=(()=>{
 const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},E=[0,.7/.36,1.2/.36],EL=Math.hypot(...E),D2R=Math.PI/180,CYTO=[-5.50,-5.66];
 const CLUMPS=[[.285,.235,.205,0],[.7246,.5117,.205,0],[.2227,.5928,.211,0],[.8379,.7314,.142,0],[.501,.7822,.185,0],[.1611,.8623,.148,0],[.1914,.1826,.18,1],[.3906,.3789,.117,1]];
 const NETS=[[.5293,.1279,.154,1],[.627,.3232,.123,1],[.8633,.3945,.109,1],[.123,.4463,.111,1],[.5918,.4951,.098,1],[.8066,.2246,.131,1],[.1914,.1826,.18,1]];
 const LOOK={
 cell:{map:'around.cell',f:4,wide:2.97e-5,tile:2.1,hues:['#7e90b2','#6a3f4c','#c06a45'],own:1,light:[.40,.58],air:[.34,.30,.45,.45],jit:.16,bump:2.4,sharp:6,seam:5,mid:.5},
 clump:{isles:CLUMPS,f:5,full:.74,hues:['#7c74be','#6b80be','#8f76b6'],own:0,light:[.40,.84],air:[.20,.36,.45,.22],jit:.16,bump:2.4,sharp:9,seam:5,mid:.5},
 net:{isles:NETS,f:5,full:.80,hues:['#5f6eac','#537db0','#756ba8'],own:0,light:[.38,.56],air:[.42,.32,.40,.32],jit:.18,bump:2.4,sharp:9,seam:5,mid:.4},
 deep:{isles:CLUMPS,f:4,full:.74,hues:['#5a68b4','#4f80ba','#7a6cb8'],own:0,light:[.36,.70],air:[.32,.36,.95,.30],jit:.30,bump:1.6,sharp:5,seam:2.2,mid:.6,soft:2.3},
 };
 const SHUTS={cell:CYTO};
 const SHELLS=[['cell',CYTO[0]],['clump',-5.54],['clump',-6.71],['clump',-6.92],['clump',-7.14],['net',-7.42],['net',-7.75],['deep',-8.08]];
 const R0=8,MID=[9.6,12.5],SHUT=16,TALL=.60;
 const HOLES=[{of:['cell'],z:[-5.86,-6.52],end:140,axis:unit([-.1,.97,.2]),lip:'#6a5a9c',wide:.13,sink:.10},{of:['clump','net','deep'],z:[-20,-21],end:1,axis:[0,1,0],lip:'#000000',wide:1,sink:0}];
 let made=null,group=null,run=null,beads=null,ruler=false;
 const VERT=`
attribute vec4 aC0, aC1, aC2, aT0, aT1, aT2; attribute vec3 aW;
uniform highp vec4 uShell, uOut, uHole, uDusk, uAirs, uLip;
uniform highp vec3 uKeep, uLight;
varying vec4 vA, vB, vC; varying vec3 vUp, vHue, vDeep, vOff, vAir, vDir, vRoll; varying vec3 vLit;
uniform highp vec4 uCut2; uniform highp vec2 uSide; varying vec3 vPair;

void patch3(vec4 c, vec4 t, vec3 dir, float w, out vec4 q, out float hue, out float off, out float deep) {
float r = fract(t.z), a = c.w + 0.035 * sin(uT * 0.21 + 40.0 * r), m = r > 0.5 ? 1.0 : -1.0, n = fract(r * 29.0), s = -dot(c.xyz, uSeat) / length(uSeat);
vec3 y = normalize(uKey - c.xyz * dot(uKey, c.xyz) + vec3(1e-3, 0.0, 0.0)), x = cross(y, c.xyz), u = (x * cos(a) + y * sin(a)) * m, v = y * cos(a) - x * sin(a);

off = uShell.y > 0.0 && uKeep.x < 1.0 ? min(uShell.y * 1.7, 1.0) * max(max(step(uKeep.x, n), smoothstep(0.80, 0.90, s)), smoothstep(uKeep.y + 0.10, uKeep.y, c.y)) : 0.0;
q = vec4(t.xy + vec2(dot(dir, u), -dot(dir, v)) * t.w, floor(t.z), uKeep.z * w * (1.0 + 0.7 * (fract(r * 47.0) - 0.5)) - off);
hue = uAirs.z > 0.5 ? 0.0 : fract(r * 13.0);
deep = uAirs.x + uAirs.y + uAirs.w * (n - 0.5) + uOut.y * smoothstep(uOut.z, uOut.w, dir.y);
}
void main() {

vec3 dir = normalize(position), w = 2.0 * fract(aW), by = 0.01 * floor(aW), off; vDir = dir;
patch3(aC0, aT0, dir, w.x, vA, vHue.x, off.x, vDeep.x); patch3(aC1, aT1, dir, w.y, vB, vHue.y, off.y, vDeep.y); patch3(aC2, aT2, dir, w.z, vC, vHue.z, off.z, vDeep.z); vOff = 0.5 - (off + uShell.y) * uCut2.w;
vPair = by; vUp = uSide.x - uSide.y * vec3(by.z + by.y, by.z + by.x, by.y + by.x);

vec3 l = normalize(uKey * 0.6 - dir) * (0.95 - 0.5 * dot(uKey, dir)); float lz = -dot(l, dir), ly = length(l + dir * lz) * uLight.y; vLit.xy = vec2(uLight.x + uLight.y * lz - ly, 2.0 * ly);
vec3 p = position * uShell.x, e = p - uSeat; float d = length(e); e /= d;
vAir = d3Curve(mix(d3Far(e), uDusk.rgb, uDusk.w));

float ho = dot(dir, uHole.xyz); vLit.z = 0.22 * dot(normalize(dir - uHole.xyz * ho + vec3(1e-4)), uKey); vRoll = mix(uLip.rgb, vAir, uLight.z + 0.4 * uOut.y * smoothstep(uOut.z, uOut.w, dir.y));

float b = dot(uSeat, e), far = uShell.w > 900.0 ? min(d, 45.0) : sqrt(b * b + uShell.w * uShell.w - dot(uSeat, uSeat)) - b;
vec4 g = uShow * vec4(p, 1.0), f = uShow * vec4(uSeat + e * far, 1.0);
g.z = f.z / f.w * g.w; vec3 o3 = vec3(dot(aC0.xyz, uHole.xyz), dot(aC1.xyz, uHole.xyz), dot(aC2.xyz, uHole.xyz)); float lo = min(o3.x, min(o3.y, o3.z)), hi = max(o3.x, max(o3.y, o3.z));

gl_Position = (uOut.x > 0.5 && lo > cos(uHole.w) + 0.12) || (uOut.x < -0.5 && hi < cos(uHole.w) - 0.12) || min(off.x, min(off.y, off.z)) > 0.99 ? vec4(2.0, 2.0, 2.0, 1.0) : g;
}
`,FRAG=lip=>`
uniform highp sampler2DArray uMap;
uniform highp vec4 uShell, uAirs, uHole, uLip, uCut2; uniform highp vec2 uSide;
uniform highp vec3 uA, uB, uC; uniform highp float uBrim, uSoft;
varying vec4 vA, vB, vC; varying vec3 vUp, vHue, vDeep, vOff, vAir, vDir, vRoll, vPair; varying vec3 vLit;
void main() {
vec4 a = texture(uMap, vA.xyz, uSoft), b = texture(uMap, vB.xyz, uSoft), c = texture(uMap, vC.xyz, uSoft);

vec3 s = vec3(a.w + vA.w, b.w + vB.w, c.w + vC.w), m = vec3(vHue.x, vDeep.x, vOff.x), e = vec3(vPair.zy, vUp.x); float top = s.x; vec2 g = s.yz;
if (s.x < max(s.y, s.z)) { if (s.y >= s.z) { a = b; top = s.y; g = s.xz; m = vec3(vHue.y, vDeep.y, vOff.y); e = vec3(vPair.zx, vUp.y); } else { a = c; top = s.z; g = s.xy; m = vec3(vHue.z, vDeep.z, vOff.z); e = vec3(vPair.yx, vUp.z); } }

g = min(top - g, e.xy); float y = max(e.z + uSide.y * (g.x + g.y), uCut2.z), o = dot(a.xz, uCut2.xy) * (y - 1.0), t = min(a.z * uAirs.z + m.x, y), cov = clamp(a.w * uCut2.w + m.z, 0.0, 1.0);
float l = o * (vLit.x + vLit.y * a.y), k = clamp(m.y - uAirs.y * o, 0.0, uShell.z); vec3 col = (uA + (uB + uC * t) * t) * (l - l * k) + vAir * k;
${lip?`
float q = (uBrim - dot(vDir, uHole.xyz) * inversesqrt(dot(vDir, vDir))) * uLip.w, w = min(2.0 * q - 1.0, 1.0), r = clamp(7.0 - 6.5 * q, 0.0, 1.0), h = (1.0 + w * (vLit.z - 0.45 * w)) * r; cov *= clamp(q * 24.0, 0.0, 1.0);
col = col * (clamp(q - 0.55, 0.35, 1.0) * (1.0 - r)) + vRoll * h;
`:''}  if (uFin < 0.5) col *= 0.45 * col + 0.1;
gl_FragColor = vec4(col * cov, cov);
}
`;
 let h=0x3023593d;
 const rnd=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,h|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
 function ball(f){
 const g=(1+Math.sqrt(5))/2,V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(unit),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],P=[],T=[],at=new Map();
 const id=v=>{const k=v.map(x=>Math.round(x*1e4)).join();if(!at.has(k)){at.set(k,P.length);P.push(v);}return at.get(k);};
 for(const[a,b,c]of F){const G=[];for(let i=0;i<=f;i++)for(let j=0;j<=f-i;j++)G.push(id(unit([0,1,2].map(k=>V[a][k]*(f-i-j)+V[b][k]*i+V[c][k]*j))));let n=0;for(let i=0;i<f;i++){const m=f-i+1;for(let j=0;j<m-1;j++){T.push([G[n+j],G[n+m+j],G[n+j+1]]);if(j<m-2)T.push([G[n+j+1],G[n+m+j],G[n+m+j+1]]);}n+=m;}}
 const gap=1.107/f;return{P:P.map(p=>unit(p.map(x=>x+.34*gap*(rnd()-.5)))),T,gap};
 }
 const lists=n=>{const A={};for(const[k,w]of[['position',3],['aC0',4],['aC1',4],['aC2',4],['aT0',4],['aT1',4],['aT2',4],['aW',3]])A[k]=[new Float32Array(w*n),w];return A;};
 const solid=A=>{const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,new THREE.BufferAttribute(...A[k]));g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};return g;};
 function*wall(L,tile){
 const{P,T,gap}=ball(L.f),A=lists(3*T.length),steep=Math.round(55/L.seam);
 const turn=P.map(()=>(rnd()-.5)*1.2),num=P.map(()=>.001+.99*rnd()),jit=num.map(r=>1+L.jit*(2*(r*29%1)-1)),used=[],win=[],near=(2.2*gap)**2;
 for(const[i,p]of P.entries()){
 if(!L.isles){win.push([rnd(),rnd(),num[i],1/tile]);continue;}if(i%6===5)yield;
 let e=null,low=9;for(const c of L.isles){let q=rnd();for(const[o,v]of used)if(o===c&&(p[0]-v[0])**2+(p[1]-v[1])**2+(p[2]-v[2])**2<near)q+=.7;if(q<low){low=q;e=c;}}used.push([e,p]);win.push([e[0],e[1],e[3]+num[i],e[2]/(gap*L.full)]);
 }
 yield;
 const C4=P.map((p,i)=>[p[0],p[1],p[2],turn[i]]),at=P.map((p,i)=>p.map(x=>x*jit[i])),aC=[0,1,2].map(k=>A['aC'+k][0]),aT=[0,1,2].map(k=>A['aT'+k][0]);
 for(let t=0;t<T.length;t++){if(t%80===79)yield;for(let c=0;c<3;c++){const i=3*t+(2-c);A.position[0].set(at[T[t][c]],3*i);for(let k=0;k<3;k++){aC[k].set(C4[T[t][k]],4*i);aT[k].set(win[T[t][k]],4*i);A.aW[0][3*i+k]=steep+(k===c? .5:0);}}}
 yield;return solid(A);
 }
 const reliefs={},relief=name=>{if(reliefs[name])return reliefs[name];const t=FORMS.tex(name),im=t.image,a=new THREE.DataArrayTexture(new Uint8Array(im.data.buffer?im.data:im.data),im.width,im.height,1);a.format=THREE.RGBAFormat;a.type=THREE.UnsignedByteType;a.wrapS=a.wrapT=THREE.RepeatWrapping;a.minFilter=THREE.LinearMipmapLinearFilter;a.magFilter=THREE.LinearFilter;a.generateMipmaps=true;a.anisotropy=4;a.name='form '+name;a.needsUpdate=true;return reliefs[name]=a;};
 const grain=()=>{for(const m of GL.sets.nucleus.mats){const t=m.uniforms.uGrain&&m.uniforms.uGrain.value;if(t&&t.name==='nucleus grain')return t;}throw new Error('around: the nucleus has no picture of its chromatin');};
 const lin=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),v4=(a=[0,0,0],w=0)=>({value:new THREE.Vector4(...a,w)}),v3=a=>({value:new THREE.Vector3(...a)});
 const CHAINS={z:[-7.3,-8.25],many:20,r0:6.5,beads:[6,15],step:10.6};
 function*chains(){
 const N=CHAINS.many,B=[],items=[],D=[],q=new THREE.Quaternion(),M=new THREE.Matrix4(),V=v=>new THREE.Vector3(...v),any=()=>{const y=2*rnd()-1,a=6.2832*rnd(),w=Math.sqrt(1-y*y);return V([w*Math.cos(a),y,w*Math.sin(a)]);},eye=V(E).normalize();
 for(let c=0;c<N;c++){
 yield;const Z0=CHAINS.z[0]+(CHAINS.z[1]-CHAINS.z[0])*(c+rnd())/N;let d=null,best=-9;for(let k=0;k<40;k++){const v=any(),e=v.dot(eye);if(e>.45||e<-.86)continue;let m=2;for(const[o,z]of D)if(Math.abs(z-Z0)<.6)m=Math.min(m,o.distanceTo(v));if(m>best){best=m;d=v;}}D.push([d,Z0]);
 const p=d.clone().multiplyScalar(CHAINS.r0*dnaUnit(Z0)*(1+.5*rnd())),n=Math.round(CHAINS.beads[0]+(CHAINS.beads[1]-CHAINS.beads[0])*rnd()),t=any().cross(d).normalize(),a=any().cross(t).normalize(),tone=.8+.35*rnd(),warm=rnd();
 for(let k=0;k<n;k++){
 t.add(any().multiplyScalar(.55)).normalize();a.add(any().multiplyScalar(.5)).addScaledVector(t,-.8*a.dot(t)).normalize();p.addScaledVector(t,CHAINS.step*(.8+.3*rnd())).addScaledVector(a,(k%2?1:-1)*2.2);
 const x=t.clone().addScaledVector(a,-t.dot(a)).normalize(),hub=p.toArray(),from=Math.log10(2e-9*p.length()/CHAINS.r0),till=dnaTill(hub,6,DNA_DEEP);q.setFromRotationMatrix(M.makeBasis(x,a.clone().cross(x),a));if(from>till)items.push([B.length,from,till]);
 B.push({hub,face:q.toArray(),tint:[.60+.16*warm,.62,.80-.08*warm].map(v=>v*tone*(.9+.2*rnd()))});
 }
 }
 const run=yield*dnaCards('around chains',items,{iPos:[4,i=>[...B[i].hub,1]],iQuat:[4,i=>B[i].face],iTint:[4,i=>[...B[i].tint,.5]],iWin:[2,(i,e)=>[e[1],e[2]]]},true);return{...run,B,items};
 }
 function*make(){
 group=new THREE.Group();group.name='d3:around';const list=[];
 for(const[i,[look,z]]of SHELLS.entries()){
 const L=LOOK[look],fam=HOLES.findIndex(q=>q.of.includes(look)),tile=L.wide?Math.min(L.tile,Math.max(.75,L.wide/(13*Math.pow(10,z)/2))):0,geo=yield*wall(L,tile),map=L.map?relief(L.map):grain();yield;
 const[a,b,c]=L.hues.map(lin),B=a.map((x,k)=>4*b[k]-3*x-c[k]),C=a.map((x,k)=>2*x-4*b[k]+2*c[k]);
 const u={uMap:{value:map},uShell:v4(),uHole:v4([0,1,0],2),uLip:v4(lin(HOLES[fam].lip)),uOut:v4([0,0,.20],-.04),uBrim:{value:0},uSoft:{value:L.soft||0},uDusk:v4(),uKeep:v3([L.mid,-9,L.bump]),uA:v3(a),uB:v3(B),uC:v3(C),uLight:v3([L.light[0],L.light[1],0]),uAirs:v4([L.air[0],L.air[1],L.own],L.air[2]),uCut2:v4([L.own,1-L.own,L.seam],L.sharp)};
 const of=lip=>D3.mat('soft',{geo,uniforms:u,vert:VERT,frag:FRAG(lip)}),plain=of(false),lip=look===HOLES[fam].of[HOLES[fam].of.length-1]&&HOLES[fam].sink?of(true):null;
 u.uCut2.value.z=1.45;u.uSide={value:new THREE.Vector2(2,L.seam)};for(const q of[plain,lip])if(q)q.uniforms.uSide=u.uSide;
 const m=new THREE.Mesh(geo,plain);m.name=`around ${look} ${z}`;m.frustumCulled=false;m.visible=false;m.renderOrder=i-20-20*fam;if(lip)m.userData.alt=[lip];group.add(m);list.push({m,u,L,look,z,fam,plain,lip});yield;
 }
 beads=yield*chains();group.add(beads.q);DIVE.root.add(group);made=list;
 }
 function build(){if(made)return false;run=run||make();if(!diveGo(run))return true;run=null;return false;}
 const mix=(a,b,k)=>a+(b-a)*k,up=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},even=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x<.2?3.125*x*x:x>.8?1-3.125*(1-x)*(1-x):1.25*x-.125;};
 const far=(s,Z)=>SHUT*Math.pow(10,s.z-Z),cut=r=>(r<MID[0]?mix(1.02,TALL,up(R0,MID[0],r)):r<SHUT?mix(TALL,-.02,up(MID[1],SHUT,r)):-1);
 const RED=lin('#561d20').map(D3.uncurve),AIR={uMed:{value:new THREE.Vector4()},uTop:{value:new THREE.Vector3()}},dusk=Z=>.65*(DIVE.xr&&!DIVE.ar?up(-2.1,-2.6,Z):up(-4.32,-4.57,Z)),R3=new THREE.Vector3(...RED);
 function air(Z){
 const O=D3.out,m=O.uMed.value,k=m.w||Z<CYTO[1]?0:dusk(Z),l=1-.45*k*up(-4.95,-5.6,Z),a=AIR.uMed.value.copy(m),b=AIR.uTop.value.copy(O.uTop.value).lerp(R3,k).multiplyScalar(l);a.set((m.x+(R3.x-m.x)*k)*l,(m.y+(R3.y-m.y)*k)*l,(m.z+(R3.z-m.z)*k)*l,m.w);
 if(DIVE.bg&&DIVE.bg.material.uniforms.uMed!==AIR.uMed)Object.assign(DIVE.bg.material.uniforms,AIR);return b;
 }
 function apply(Z){
 air(Z);if(!made)return;const on=Z<CYTO[0]&&!DIVE.ar;group.visible=on;if(!on)return;let round=false;
 const dark=up(-6.82,-6.98,Z)*up(-7.34,-7.12,Z);
 HOLES.forEach((H,f)=>{
 const P=HOLES[f-1],live=(!P||Z<P.z[0])&&Z>H.z[1],open=Z<H.z[0]?H:null,seen=P&&Z>P.z[1]?P:null,turn=q=>q.end*D2R*even(q.z[0],q.z[1],Z);let shut=-1;made.forEach((s,i)=>{if(s.fam===f&&Z<(SHUTS[s.look]?SHUTS[s.look][1]:s.z))shut=i;});
 made.forEach((s,i)=>{
 if(s.fam!==f)return;const r=far(s,Z),soft=SHUTS[s.look],v=s.m.visible=live&&i>=shut&&(soft?Z<soft[0]:r>R0*1.03);if(!v)return;const u=s.u,near=up(30,9,r),a=u.uAirs.value,away=open?up(H.z[0]+.1,H.z[1]-.1,Z):0,q=open||seen;
 a.x=s.L.air[0]+s.L.air[3]*(.5-near)+H.sink*away+.12*up(-6.6,-6.9,Z)*up(-7.7,-7.3,Z);u.uShell.value.set(r,open?-1:cut(r),1,ruler?1e3:mix(12.6,31,up(-6.5,-7.6,Z)));
 u.uShell.value.z=.86;
 if(soft){const k=(Z-soft[0])/(soft[1]-soft[0]);u.uKeep.value.x=2;u.uCut2.value.w=k<1?1.2:s.L.sharp;if(k<1)u.uShell.value.y=1.42-1.9*k;if(!ruler)u.uShell.value.w=Z>CELL_WIN.to()?45:12.6;}
 s.plain.depthWrite=ruler&&u.uShell.value.y<0;u.uOut.value.set(open?1:seen?-1:0,.30+H.sink*away+.6*dark,.20+.25*dark,-.04+.1*dark);u.uLight.value.z=.06+.9*up(.42,.92,away);
 u.uBrim.value=open?Math.cos(turn(H)):0;u.uLip.value.w=open?1/(u.uBrim.value-Math.cos(turn(H)+H.wide*Math.min(1,.25+turn(H)/.9))):1;s.m.material=open&&s.lip?s.lip:s.plain;u.uHole.value.set(...(q?q.axis:[0,1,0]),q?turn(q):0);
 });
 if(live&&(shut>=0||seen))round=true;
 });
 if(round&&DIVE.bg)DIVE.bg.visible=false;
 if(DIVE.xr){beads.at(Z);beads.q.scale.setScalar(1/dnaUnit(Z));}else beads.q.visible=false;
 }
 function counts(){const o={draws:0,tris:0,points:0,segs:0,glass:0};if(made&&group.visible)for(const s of made)if(s.m.visible){o.draws++;if(s.u.uShell.value.y>0||s.m.material===s.lip)o.glass++;o.tris+=s.m.geometry.attributes.position.count/3;}if(made&&group.visible&&beads.q.visible){o.draws++;o.tris+=2*beads.q.geometry.instanceCount;}return o;}
 return{CYTO,RED,dusk,files:['around'],relief,build,make,apply,counts,LOOK,SHELLS,HOLES,set ruler(v){ruler=v;},get chain(){return beads;},get shells(){return made||[];},get drawn(){return group&&group.visible?group.children.filter(o=>o.visible):[];},get group(){return group;},get mats(){return made?[...made.flatMap(s=>[s.plain,s.lip].filter(Boolean)),beads.q.material]:[];}};
})();
const DPROBE={on:'',g:null,now:null,made:{}};
const PB_R=8;
function pbSurf(M,nu,nv,at){
 const b=M.p.length,unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const o=at(i/nu,j/nv);o.n=unit(o.n);o.t=unit(o.t);o.uv=[i/nu,j/nv];M.p.push(o);}
 const face=(a,c,d)=>{
 const A=M.p[a].p,B=M.p[c].p,C=M.p[d].p,x=[0,1,2].map(k=>B[k]-A[k]),y=[0,1,2].map(k=>C[k]-A[k]),n=[0,1,2].map(k=>M.p[a].n[k]+M.p[c].n[k]+M.p[d].n[k]);
 if((x[1]*y[2]-x[2]*y[1])*n[0]+(x[2]*y[0]-x[0]*y[2])*n[1]+(x[0]*y[1]-x[1]*y[0])*n[2]<0)M.i.push(a,d,c);else M.i.push(a,c,d);
 };
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+1,d=a+nu+1,e=d+1;face(a,c,e);face(a,e,d);}
 return M;
}
function pbGeo(M,thickMax=1){
 const n=M.p.length,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],u8=v=>Math.max(0,Math.min(255,Math.round(v*255))),s16=v=>Math.max(-32767,Math.min(32767,Math.round(v*32767)));
 for(const o of M.p)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],o.p[k]);hi[k]=Math.max(hi[k],o.p[k]);}
 const size=lo.map((v,k)=>Math.max(1e-6,hi[k]-v)),wide=Math.max(...size);
 const P=new Uint16Array(3*n),N=new Int16Array(2*n),C=new Uint8Array(4*n),B=new Uint8Array(4*n),K=new Uint8Array(4*n),U=new Uint16Array(2*n),T=new Int16Array(2*n);
 M.p.forEach((o,i)=>{
 const s=Math.abs(o.n[0])+Math.abs(o.n[1])+Math.abs(o.n[2]);let x=o.n[0]/s,y=o.n[1]/s;
 if(o.n[2]<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];
 const e=[s16(x),s16(y)];if(Math.abs(e[0])+Math.abs(e[1])===32767)e[0]+=e[0]>0?-1:1;
 const z=o.n[2]<0?-1:1,k=-1/(z+o.n[2]),m=o.n[0]*o.n[1]*k,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const an=Math.atan2(dot(o.t,[m,z+o.n[1]*o.n[1]*k,-o.n[1]]),dot(o.t,[1+z*o.n[0]*o.n[0]*k,z*m,-z*o.n[0]]))/(2*Math.PI),c=o.col||[.5,.5,.5],q=o.cut||[0,0];
 P.set(o.p.map((v,j)=>Math.round((v-lo[j])/size[j]*65535)),3*i);N.set(e,2*i);
 C.set([u8(Math.sqrt(c[0])),u8(Math.sqrt(c[1])),u8(Math.sqrt(c[2])),u8(o.rough===undefined? .5:o.rough)],4*i);
 B.set([u8(o.ao===undefined?1:o.ao),255,u8(o.thick===undefined?1:o.thick),Math.round((an-Math.floor(an))*256)&255],4*i);
 K.set([0,255,0,0],4*i);U.set(o.uv.map(v=>Math.round(v*65535)),2*i);T.set(q.map(v=>s16(v/wide)),2*i);
 });
 const g=new THREE.BufferGeometry(),put=(k,a,w)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,true));
 put('position',P,3);put('aN',N,2);put('aCol',C,4);put('aBake',B,4);put('aKind',K,4);put('aUv',U,2);put('aCut',T,2);
 g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(M.i):new Uint16Array(M.i),1));
 g.userData={box:[lo,size],thickMax};
 return g;
}
function pbCrowd(g,L){
 const c=new THREE.InstancedBufferGeometry(),n=L.length,P=new Float32Array(4*n),Q=new Int16Array(4*n),T=new Uint8Array(4*n),W=new Float32Array(2*n),q=new THREE.Quaternion(),e=new THREE.Euler();
 c.index=g.index;for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);c.userData=g.userData;c.instanceCount=n;
 L.forEach((o,i)=>{P.set([...o.p,o.s||1],4*i);q.setFromEuler(e.set(o.roll||0,o.yaw||0,0,'YXZ'));Q.set([q.x,q.y,q.z,q.w].map(v=>Math.round(v*32767)),4*i);T.set((o.tint||[1,1,1]).map(v=>Math.round(255*Math.sqrt(v))).concat(255),4*i);W.set([99,-99],2*i);});
 const put=(k,a,w,z)=>c.setAttribute(k,new THREE.InstancedBufferAttribute(a,w,z));
 put('iPos',P,4,false);put('iQuat',Q,4,true);put('iTint',T,4,true);put('iWin',W,2,false);
 return c;
}
const pbWave=(p,f,s=0)=>Math.sin(p[0]*f+s)*Math.sin(p[1]*f*1.13+2*s)+Math.sin(p[2]*f*.9+3*s)*Math.sin(p[0]*f*1.3-s);
const pbBall=(R,cols,o={})=>(u,v)=>{
 const a=2*Math.PI*u,b=Math.PI*v,d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],w=pbWave(d,9,1),k=Math.max(0,Math.min(1,.5+.4*pbWave(d,5))),s=o.inside?-1:1,c=o.c||[0,0,0];
 return{p:d.map((x,i)=>c[i]+x*R),n:d.map((x,i)=>s*x+.25*Math.sin(7*d[(i+1)%3]+2*i)),t:[-Math.sin(a),0,Math.cos(a)],col:cols[0].map((x,i)=>x+(cols[1][i]-x)*k),rough:(o.rough||.4)+.05*w,ao:.8+.1*w,thick:.5+.2*w};
};
const pbClear=()=>({uHaze:{value:new THREE.Vector4(0,0,100,1)},uClose:{value:new THREE.Vector2(1e5,1e6)}});
const PB_TONE='s.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;';
const pbBody=(tone,pic)=>`void d3Body(inout Surf s, vec3 L) {\n${pic?'  vec4 w = texture(uNoise, vUv * vec2(9.0, 5.0)); s.alb *= 0.6 + 0.8 * w.x;\n':''}#ifdef D3_GRAIN\n  ${tone}\n#endif\n}\n`;
const PB_FAM={
 dry:{cols:['#a83a30','#84261f'],rough:.9,grain:2,two:true},gloss:{cols:['#24507f','#c08a5c'],rough:.42,grain:7,two:true,o:{gloss:true}},
 leaf:{cols:['#5d7a30','#a4ac48'],rough:.6,grain:3},wet:{cols:['#a03a3c','#7a2430'],rough:.28,grain:5,two:true},
 lacquer:{cols:['#b7a8dc','#ffb25e'],rough:.3,grain:7},water:{cols:['#1c3f63','#3c6a72'],rough:.1},glass:{cols:['#ffd8c0','#b8d4ff'],rough:.1},
};
const pbCols=f=>PB_FAM[f].cols.map(D3.lin);
function pbMat(f,geo,k=3,o={}){
 const F=PB_FAM[f],u=Object.assign(pbClear(),{uGrainK:{value:k},uGrainA:{value:.2}},o.uniforms),own=Object.assign({geo},F.o,o,{uniforms:u});
 if(F.grain){own.grain=F.grain;own.grainUv=false;}
 if(!own.body&&f!=='water'&&f!=='glass')own.body=pbBody(f==='leaf'?'s.alb *= 0.62 + 0.76 * d3G.z;':f==='lacquer'?'':f==='gloss'?'s.alb *= 0.86 + 0.28 * d3G.z;':PB_TONE,F.two);
 return D3.mat(f==='gloss'?'dry':f,own);
}
const pbMesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.frustumCulled=false;return o;};
function pbShell(f){
 if(f==='haze'){
 const g=new THREE.SphereGeometry(1,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};
 const m=D3.mat('haze',{geo:g,uniforms:{uMed:{value:new THREE.Vector4()}}});
 return{parts:[pbMesh(g,m,'haze')],tick(){const a=D3.u.uMed.value;m.uniforms.uMed.value.set(a.x,a.y,a.z,0);}};
 }
 const g=pbGeo(pbSurf({p:[],i:[]},64,40,pbBall(PB_R,pbCols(f),{inside:true,rough:PB_FAM[f].rough})));
 return{parts:[pbMesh(g,pbMat(f,g,.75),f)]};
}
function pbLamp(){
 const n=20000,P=new Float32Array(3*n),C=new Uint8Array(4*n),K=new Uint8Array(4*n),lo=Math.cos(65*Math.PI/180);
 for(let i=0;i<n;i++){const z=lo+(1-lo)*(i+.5)/n,r=Math.sqrt(1-z*z),a=i*2.399963;P.set([PB_R*r*Math.cos(a),PB_R*r*Math.sin(a),-PB_R*z],3*i);C.set([255,224,178,90+(i*97)%166],4*i);}
 const g=new THREE.BufferGeometry(),put=(k,a,w,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,z));put('position',P,3,false);put('aCol',C,4,true);put('aKind',K,4,true);
 const dot=new THREE.Vector4(.3,16,16,.5),m=D3.mat('lamp',{uniforms:Object.assign(pbClear(),{uDot:{value:dot},uLamps:{value:1}})}),o=new THREE.Points(g,m);
 o.name='lamp';o.frustumCulled=false;
 return{parts:[o],tick(){dot.y=dot.z=Math.max(2,.0095*2*D3.u.uPx.value);}};
}
const PB_LOAF={h:.24,r:.19,w:.05,k:[.55,-.35],cut:.04},PB_IN=`uniform vec3 uBend;
float d3In(vec3 d, vec3 N) {
vec3 q = vL + vLV * (d.y / vV.y);
q.y -= (uBend.x + uBend.y * q.x) * q.x * q.x;
q.x = max(abs(q.x) - uBend.z, 0.0);
float w = dot(q, q); d3Q = w;
return d3Soft(min(w - vCut.y * vCut.y, vCut.z * vCut.z - w));
}`;
const PB_LIE={near:{y:1.1,s:1.7,k:1,rows:5},far:{y:3.3,s:5.1,k:3,rows:5},low:{y:.38,s:1.7,k:1,rows:2}};
function pbLoaves(where,whole){
 const{h,r,w,k,cut}=PB_LOAF,L=PB_LIE[where],M={p:[],i:[]},cols=['#d9822b','#f0b060'].map(D3.lin);
 const skin=(R,sg,col)=>(u,v)=>{
 const a=2*Math.PI*u,s=(v-.5)*2*(h+R*Math.PI/2),b=Math.max(0,Math.min(1.5707,(Math.abs(s)-h)/R)),g=Math.sign(s),x=g*(Math.min(Math.abs(s),h)+R*Math.sin(b)),q=R*Math.cos(b),n=[g*Math.sin(b),Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a)];
 const sl=2*k[0]*x+3*k[1]*x*x;
 return{p:[x,q*Math.cos(a)+(k[0]+k[1]*x)*x*x,q*Math.sin(a)],n:[n[0]-sl*n[1],n[1],n[2]].map(v=>v*sg),t:[1,sl,0],col,rough:.3,thick:1,cut:[sg*R,sg<0?r:r-w]};
 };
 pbSurf(M,28,30,skin(r,1,cols[0]));pbSurf(M,28,30,skin(r-w,-1,cols[1]));
 const list=[],pins=[],y=-cut;
 for(let j=0;j<L.rows;j++)for(let i=-2;i<=2;i++){
 const odd=(i+j+4)%2===1,yaw=.35*Math.sin(3*i+2*j),p=[(i*.95+(j%2)*.3)*L.s,-L.y+y*L.s,(-.35-j*.62)*L.s];
 list.push({p,s:L.s,yaw,roll:odd? .22:0,tint:[.85+.15*Math.sin(i+3*j),.8,.8]});
 if(!odd)for(const z of[-1,1]){const q=z*Math.sqrt((r-w/2)*(r-w/2)-cut*cut);pins.push({p:[p[0]+q*Math.sin(yaw)*L.s,-L.y,p[2]+q*Math.cos(yaw)*L.s],s:L.s});}
 }
 const g=pbCrowd(pbGeo(M,w),list),uCut={value:0},U={uCut,uBend:{value:new THREE.Vector3(k[0],k[1],h)},uCap:{value:new THREE.Vector4(...D3.lin('#7a3a18'),1)},uCapL:{value:new THREE.Vector4(...D3.lin('#ffd9a0'),.008*L.k)}};
 const o=whole?{side:THREE.DoubleSide,body:pbBody(PB_TONE)}:{cut:'cap',inside:PB_IN,uniforms:U,body:`void d3Body(inout Surf s, vec3 L) {\n#ifdef D3_GRAIN\n  ${PB_TONE}\n#endif\n  if (d3Line()) s.alb = uCapL.rgb; else if (d3Cut > 0.5) s.alb = uCap.rgb;\n}\n`};
 const pg=pbCrowd(pbGeo(pbSurf({p:[],i:[]},12,8,pbBall(.016,[[0,.5,0],[0,.5,0]]))),pins),pm=pbMat('dry',pg,1,{body:'void d3Body(inout Surf s, vec3 L) { s.alb = vec3(0.0); s.glow = vec3(0.0, 1.5, 0.0); }'});
 const loaf=pbMesh(g,pbMat('wet',g,4,o),'loaf'),pin=pbMesh(pg,pm,'pins');pin.renderOrder=1;
 return{parts:[loaf,pin],tick(s){uCut.value=s.y-L.y;}};
}
function pbTris(){
 const parts=[],kinds=['dry','gloss','leaf','wet','lacquer'],turn=2.399963,geo={};
 const at=(k,n)=>{const r=Math.sqrt((k+.5)/n),a=k*turn,x=3.3*r*Math.cos(a),y=2.9*r*Math.sin(a);return[x,y-.5,-3.6-.55*y];};
 for(let i=0;i<22;i++){
 const f=kinds[i%5],many=i%2===1,key=f+many;
 const g=geo[key]=geo[key]||pbGeo(pbSurf({p:[],i:[]},many?31:62,many?10:55,pbBall(many? .24:.52,pbCols(f),{rough:PB_FAM[f].rough})));
 const q=many?pbCrowd(g,Array.from({length:11},(_,k)=>({p:at(11*i+k,242),s:.9+.2*Math.sin(k),yaw:k}))):g;
 const o=pbMesh(q,pbMat(f,q,3),'tris '+i);if(!many)o.position.set(...at(i,22));
 parts.push(o);
 }
 return{parts};
}
const DIVE_PROBES={empty:{make:()=>({parts:[]}),over:0}};
for(const f of['dry','gloss','leaf','wet','lacquer','water','haze','glass'])DIVE_PROBES[f]={make:()=>pbShell(f),over:1,glass:f==='glass'?1:0};
DIVE_PROBES.lamp={make:pbLamp,over:1.48};
for(const[w,a,b,add]of[['near',1.32,.48,1.3],['far',1.32,.48,1.3],['low',2.13,.7,0]]){DIVE_PROBES['loaf.'+w]={make:()=>pbLoaves(w,false),over:a,seen:b,add};DIVE_PROBES['loaf.'+w+'.whole']={make:()=>pbLoaves(w,true),over:b};}
DIVE_PROBES.tris={make:pbTris,over:.51};
function diveProbe(name,scale){
 name=String(name||'');
 if(!name&&!DPROBE.on)return;
 if(name!==DPROBE.on){
 DPROBE.on=name;if(DPROBE.now)DPROBE.now.g.visible=false;DPROBE.now=null;
 if(!name){
 if(DPROBE.g){DIVE.root.remove(DPROBE.g);DPROBE.g.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose();}});}
 DPROBE.g=null;DPROBE.made={};return;
 }
 if(!DIVE_PROBES[name])console.warn('dive3.probe: no probe '+name+' ('+Object.keys(DIVE_PROBES).join(', ')+')');
 else{
 if(!DPROBE.g){DPROBE.g=new THREE.Group();DPROBE.g.name='d3:probe';DIVE.root.add(DPROBE.g);}
 let p=DPROBE.made[name];
 if(!p){p=DPROBE.made[name]=DIVE_PROBES[name].make();p.g=new THREE.Group();p.g.name=name;for(const o of p.parts)p.g.add(o);DPROBE.g.add(p.g);}
 p.g.visible=true;DPROBE.now=p;
 }
 }
 for(const k of DIVE_CHAIN)DIVE.sets[k].group.visible=false;
 if(DIVE.bg)DIVE.bg.visible=false;
 if(AROUND.group)AROUND.group.visible=false;
 if(scale)scale.visible=false;
 if(!DPROBE.now)return;
 const s=D3.u.uSeat.value;DPROBE.g.position.copy(s);
 if(DPROBE.now.tick)DPROBE.now.tick(s);
}
function diveProbeSay(){
 const d=DIVE_PROBES[DPROBE.on],p=DPROBE.now;if(!d||!p)return null;
 let draws=0,tris=0,points=0;const progs=new Set(),mats=[];
 for(const o of p.parts){const g=o.geometry,m=o.material,n=g.index?g.index.count:g.attributes.position.count,k=g.isInstancedBufferGeometry?g.instanceCount:1;draws++;if(o.isPoints)points+=n;else tris+=n/3*k;progs.add(m.vertexShader+m.fragmentShader+JSON.stringify(m.defines)+m.side);if(o.name!=='pins')mats.push(m);}
 const c=mats.map(m=>D3.ops(m)),l=mats.map(m=>D3.limit(m)),mean=a=>(a.length?a.reduce((s,x)=>s+x,0)/a.length:0),ops=mean(c.map(x=>x.f));
 const work=d.seen?d.seen+.65*(d.over-d.seen):d.over,at=o=>.006*work*o+1.5*(tris+points)/1e5+(d.add||0);
 return{name:DPROBE.on,draws,tris,points,programs:progs.size,over:d.over,work,add:d.add||0,ops:Math.round(ops),limit:Math.round(mean(l.map(x=>x.f))),reads:Math.max(0,...c.map(x=>x.reads)),ms:+at(ops).toFixed(2),most:+at(mean(l.map(x=>x.f))).toFixed(2),held:c.every((x,i)=>x.f<=l[i].f&&x.reads<=l[i].reads)};
}
//#from e2_scene
//#use head GL
const SET_ORDER=['scale'].concat(DIVE_CHAIN);
const FRAME=Object.fromEntries(SET_ORDER.map(k=>[k,'scale']));
//#use STRIP_FIT frameOf buildScene BUILD buildMs buildTurn PRIME primeCheck primeStep _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
function*diveMake(){
 diveKit(K);
 for(const k of SET_ORDER){yield;const s=SETS[k](K);GL.sets[k]=s;s.uA.value=1;s.group.visible=false;}
 DIVE.root=new THREE.Group();DIVE.root.name='dive';
 GL.world.add(DIVE.root,GL.sets.scale.group);
 for(const k of DIVE_CHAIN)DIVE.root.add(GL.sets[k].group);
 yield;diveSetup(K,Object.fromEntries(DIVE_CHAIN.map(k=>[k,GL.sets[k]])),DIVE.root);
 yield LOAD_REST;
 diveIn=FORMS.load(['shaders'].concat(diveFiles(DIVE.sets)));if(D3.prep)D3.prep(0,true);
 GL.camera.near=0.05;GL.camera.far=50;GL.camera.updateProjectionMatrix();
 GL.stars.visible=false;
 yield*GL.sets.scale.words;
}
let diveIn=null;
function diveFetch(files){
 const t0=performance.now(),left=()=>Math.max(1,Math.min(10,DIVE_TURN.end-performance.now())),a=FORMS.ready(files),b=!D3.prep||D3.prep(left(),true);
 if(a&&b)return false;if(!a)diveIn(left());
 return performance.now()-t0>1?true:LOAD_WAIT;
}
const diveNeeds=k=>{const i=DIVE_CHAIN.indexOf(k);return i<0?[]:[...new Set(['places'].concat(DIVE_CHAIN.slice(0,i+1).flatMap(x=>GL.sets[x].files||[]),i===DIVE_CHAIN.length-1?AROUND.files:[]))];};
function buildSet(k){return k==='scale'?false:diveBuild(K,k);}
function sceneJoin(){DIVE.check=diveCheck(DIVE_CLOCK,.05);LENS.after=[GL.sets.scale.group];}
const _dAsVR=/^(1|true)$/,_dOpt={xr:false,ar:false,eye:null,az:0,dE:0,linear:false,near:.05,far:50},_dEye=[0,0,1],_dSky=new THREE.Color(),_dBlack=new THREE.Color(0,0,0);
function updateSets(S,t,dt,story){
 const xr=GL.renderer.xr.isPresenting;
 if(xr&&!story)diveSticks(dt);
 if(!xr&&DSTK.xr){DSTK.on=false;if(X.zh)diveTarget(X.ze,1);}
 DSTK.xr=xr;
 const Z=story?diveZ(t):X.z;
 diveFacing();
 if(!xr){const p=GL.camera.position;_dEye[0]=p.x;_dEye[1]=p.y;_dEye[2]=p.z;}
 const ab=!!(HOST.bench&&HOST.bench.ab),ar=xr&&!XR.clear&&!(ab&&_dAsVR.test(String(dive3Ab('asvr',''))));
 const o=_dOpt;o.xr=xr;o.ar=ar;o.eye=xr?null:_dEye;o.az=story?0:X.az;o.dE=story?0:X.dE;o.linear=!xr&&LENS.step>0;
 o.near=GL.camera.near;o.far=GL.camera.far;
 diveApply(Z,t,S,o);
 if(ab||DIVE_WAS.off)diveOff(ab?dive3Ab('off',''):'');
 if(ab){diveFill(dive3Ab('fill',0),GL.scene);}
 const sc=GL.sets.scale;
 sc.group.rotation.set(0,xr?DIVE.face*D2R:0,0);
 sc.group.visible=true;S.scale_a=1;
 sc.update(S,t,dt);
 if(ab||DPROBE.on)diveProbe(dive3Ab('probe',''),sc.group);
 GL.stars.visible=false;
 if(ar)GL.renderer.setClearColor(_dBlack,0);
 else if(xr){const m=D3.u.uMed.value;GL.renderer.setClearColor(_dSky.setRGB(m.x,m.y,m.z),1);}
 primeStep(dt);
 divePanel();
}
const DSTK={on:false,xr:false};
function diveSticks(dt){
 let on=false;
 const held=XR.ctrls.some(stkCarry);
 for(const c of XR.ctrls){
 const gp=c.src&&c.src.gamepad;
 if(held||!gp||c.src.handedness!=='right'||gp.axes.length<4||c.press||c.grab||xrWalking()||(HOST.extras&&HOST.extras.claims&&HOST.extras.claims(c.src))||
 (HOST.room&&HOST.room.sticksLocked&&HOST.room.sticksLocked()))continue;
 const ay=gp.axes[3];
 if(Math.abs(ay)>0.2){on=true;diveTarget(X.ze+0.5*dt*Math.sign(ay)*Math.min(1,(Math.abs(ay)-0.2)/0.7),2);}
 }
 if(DSTK.on&&!on)diveTarget(X.ze,1);
 DSTK.on=on;
}
const _zm=new THREE.Matrix4(),_zv=new THREE.Vector3();
function diveFacing(){
 if(GL.renderer.xr.isPresenting){_zm.compose(GL.world.position,GL.world.quaternion,GL.world.scale).premultiply(GL.rig.matrixWorld).invert();_zv.copy(XR.head).applyMatrix4(_zm);}
 else _zv.copy(GL.camera.position);
 DIVE.face=Math.atan2(_zv.x,_zv.z)/D2R;
}
const ZPANEL={el:null,s:'',at:0};
function divePanel(){
 if(GL.renderer.xr.isPresenting)return;
 const now=performance.now();
 if(now-ZPANEL.at<100&&now>=ZPANEL.at)return;
 ZPANEL.at=now;
 if(!ZPANEL.el){
 const p=$('#panel'),st=$('#story');
 if(!p||!st)return;
 ZPANEL.el=document.createElement('div');
 ZPANEL.el.id='dscale';
 ZPANEL.el.setAttribute('aria-live','off');
 ZPANEL.el.style.cssText='position:sticky;top:0;z-index:3;font-size:15px;line-height:1.35;color:var(--muted);margin:-12px 0 10px;padding:6px 10px;border-left:3px solid '+DCOL.scale+';background:linear-gradient(rgba(143,211,255,0.09),rgba(143,211,255,0.09)),var(--panel-solid,#f3f6fb);border-radius:4px;box-shadow:0 6px 10px -6px rgba(0,0,0,0.35)';
 p.insertBefore(ZPANEL.el,st);
 ZPANEL.txt=document.createElement('div');ZPANEL.el.appendChild(ZPANEL.txt);
 const rb=document.createElement('div');
 rb.style.cssText='height:3px;margin-top:4px;background:rgba(127,140,160,0.25);border-radius:2px;overflow:hidden';
 ZPANEL.bar=document.createElement('div');
 ZPANEL.bar.style.cssText='height:100%;background:'+DCOL.lit+';transform-origin:0 50%';
 rb.appendChild(ZPANEL.bar);ZPANEL.el.appendChild(rb);
 }
 const top=-parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop)+'px';
 if(ZPANEL.el.style.top!==top)ZPANEL.el.style.top=top;
 const r=scaleReadout(DIVE.z),lg=DIVE.z+Math.log10(SCALE.lay.len/2),bar=Math.pow(10,Math.floor(lg)-lg);
 const s=`<span style="opacity:0.8">${esc(r[1])}</span>`;
 if(ZPANEL.bar)ZPANEL.bar.style.transform=`scaleX(${bar.toFixed(3)})`;
 if(s!==ZPANEL.s){
 const h0=ZPANEL.el.offsetHeight;
 ZPANEL.s=s;ZPANEL.txt.innerHTML=s;
 if(ZPANEL.el.offsetHeight!==h0)diveHeadClear();
 }
}
function diveClearTop(p,pr){
 pr=pr||p.getBoundingClientRect();
 const el=ZPANEL.el,top=pr.top+p.clientTop;
 if(!el||!el.offsetParent)return top;
 return top+parseFloat(getComputedStyle(p).paddingTop)+(parseFloat(getComputedStyle(el).top)||0)+el.offsetHeight;
}
function diveScroll(p,sec,top,smooth){
 const short=top-(p.scrollHeight-p.clientHeight);
 if(short>0&&sec)sec.style.paddingBottom=Math.ceil((parseFloat(sec.style.paddingBottom)||0)+short)+'px';
 if(smooth)p.scrollTo({top,behavior:'smooth'});else p.scrollTop=top;
}
function diveHeadClear(){
 const p=$('#panel'),sec=$('#story .ch.on'),h=sec&&sec.querySelector('h1, h2');
 if(!p||!h||document.body.classList.contains('exploring'))return;
 const hr=h.getBoundingClientRect(),edge=diveClearTop(p);
 if(hr.top<edge&&hr.bottom>edge)diveScroll(p,sec,p.scrollTop+hr.bottom-edge+4,false);
}
//#from e3_story
//#use head
const CH=DIVE_BANDS.map(b=>({key:b.key,name:b.name,a:b.t0,b:b.t1}));
const NARRATION_SYNC=[
 [0,0],
 [22,20],
 [36.85,33.5],
 [56.1,51],
 [80.85,73.5],
 [102.3,93],
 [120.45,109.5],
 [141.35,128.5],
 [160.05,145.5],
 [179.85,163.5],
 [206.8,188],
 [228.8,208],[255.75,232.5],
];
const NARRATION_ENDS={earth:17.15,river:34.9,city:53.85,park:76.8,skin:100,liver:118.15,lobules:139.25,cells:157.85,cell:177.65,nucleus:204.9,chromatin:226.7,helix:253.3};
//#use storyT narrT T_END
CH.forEach(c=>{c.na=narrT(c.a);c.nb=narrT(c.b);});
const DEF_MORE={dz:DIVE_BANDS[0].z0},LIN=new Set(),LOG=new Set();
//#use C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
const FIT={},NARROW={};
//#use narrowOf anchorOf
//#use f2 word listOf
//#use inkCol swCol
const FT=k=>esc(FACTS[k]?FACTS[k].text:'?');
const DIVE_SAY={
 earth:['This is home, seen whole. Twelve thousand seven hundred kilometres across, and more than eight billion of us on it.',
 'We are going to fall towards one of them, and we will not stop on the way. Keep an eye on the ruler. It will tell you how small we have become.'],
 river:['Europe, at dusk. That arc of mountains is the Alps, and the river that slips around them is the Danube, on its way through ten countries.',
 'We follow it to one patch of light.'],
 city:['The light is a city: Vienna, or our drawing of it. Two million people, thirty kilometres from edge to edge.',
 'The river, the canal, the ring road around the old town. From up here you still cannot see a single one of the people it was built for.'],
 park:['A park. Trees, a meadow, the old Ferris wheel, sixty-five metres tall, and at last, people.',
 'We pick one, lying on a blanket in the sun. The ruler now reads in metres. This is the scale you live at.',
 'Everything so far was bigger than you. Everything from here on is inside you.'],
 skin:['One person, about one metre seventy long. And about thirty trillion cells, though you would never guess it from here.',
 'The skin is the largest organ, nearly two square metres of it. We go straight through, under the ribs on the right, towards the largest organ inside: the liver.'],
 liver:['Skin, fat, muscle, and then the liver itself. A kilo and a half, and every minute, a litre and a half of blood runs through it.',
 'Its surface is smooth and glossy. But just under it, in our drawing, a honeycomb begins to show.'],
 lobules:['Each cell of the honeycomb is a lobule, about a millimetre across. Blood comes in at the six corners and drains to the vein in the middle, past walls of cells.',
 'The neat hexagon is the textbook\'s drawing; the real thing is rougher. We are now at the size of a grain of sand.'],
 cells:['Now the walls turn out to be single cells, and red blood cells squeeze past in single file. A tenth of a millimetre: this is where your eye gives up.',
 'We choose one liver cell, twenty-five thousandths of a millimetre across, and go in.'],
 cell:['Inside, it is crowded. Well over a thousand mitochondria, burning fuel. Folded membranes, stores of sugar, and billions of proteins we cannot see yet.',
 'Ahead, the largest thing in the cell: the nucleus, its surface dotted with pores.'],
 nucleus:['The nucleus is less than a hundredth of a millimetre across, and it holds two metres of DNA. That is like packing well over ten kilometres of fine thread into a tennis ball.',
 'Each chromosome keeps to its own territory. We head for chromosome four, near the edge.',
 'Around here, light itself becomes too coarse to see with. From now on, this is a model.'],
 chromatin:['The thread, close up. It is not neatly coiled, as old textbooks drew it. It is a loose tangle, and along it, beads: DNA wrapped not quite twice around a spool of protein, about thirty million times over in this one nucleus.',
 'Just ahead, a stretch lies bare. The cell is reading it.'],
 helix:['And here it is. The double helix, two millionths of a millimetre wide. About ten letters to every turn.',
 'This stretch is the start of the gene for albumin, the commonest protein in the fluid part of your blood, and this liver cell is making it now.',
 'From the whole Earth to here: sixteen powers of ten, and we never left one person, on a blanket, in a park.'],
};
const DIVE_CUES={
 earth:[0.8,8.2],river:[0.8,9.7],city:[0.8,8.2],park:[0.8,7.2,14.5],skin:[0.8,8.1],liver:[0.8,8.8],
 lobules:[0.8,10.8],cells:[0.8,10.2],cell:[0.8,11.5],nucleus:[0.8,11.8,18],chromatin:[0.8,14.9],helix:[0.8,7.7,16.3],
};
function buildStory(){
 const sy=s=>` data-say="${esc(s)}"`,mute=' data-say=""';
 const P={
 earth:[`<b>The Earth</b>: ${FT('size_earth')} across; ${FT('n_people')}.`,
 'One zoom that never stops: the ruler and, to its right, the ladder of powers of ten say how small we have become.'],
 river:[`<b>Europe at dusk</b>: the Alps\' arc, ${FT('alps_arc')}; the Danube, ${FT('danube_len')}, through ${FT('danube_countries')}.`,
 `Vienna\'s light, with Bratislava ${FT('vie_bts')} to the east.`],
 city:[`<b>Vienna</b>, or our drawing of it: ${FT('n_vienna')}, ${FT('size_city_area')}, ${FT('size_city')} across.`,
 `The Danube and its canal; the ring road (${FT('ring_len')}) round the old town.`],
 park:[`<b>A park</b>: the Giant Ferris Wheel, ${FT('wheel_h')} tall.`,
 `One person on a blanket, ${FT('size_person')} tall: the scale you live at.`,
 'Bigger than you so far; from here on, inside you.'],
 skin:[`<b>One person</b>: ${FT('n_cells_body')}, ${FT('share_rbc')} of them red blood cells.`,
 `The skin, the largest organ: ${FT('skin_area')}. Under the right ribs, the largest organ inside: the liver.`],
 liver:[`<b>The liver</b>: ${FT('liver_mass')}; blood through it, ${FT('liver_lpm')}.`,
 'Under the wall (skin, fat, muscle), a smooth, glossy capsule; beneath it, in our drawing, a honeycomb of lobules.'],
 lobules:[`<b>A lobule</b>: ${FT('size_lobule')} across. Blood comes in at the corners and drains to the central vein; bile flows the other way.`,
 'The hexagon is a textbook picture: human lobules have no walls.'],
 cells:[`<b>The eye\'s limit</b>: ${FT('eye_limit')} (a hair: ${FT('hair')}). Red blood cells, ${FT('rbc')}, in sinusoids of ${FT('sinusoid')}.`,
 `<b>A liver cell</b>: ${FT('size_hepatocyte')} across, one of ${FT('n_hepatocytes')}.`],
 cell:[`<b>Inside the cell</b>: mitochondria, ${FT('n_mito')} (${FT('mito_share')}); ${FT('n_protein_molecules')} protein molecules.`,
 `The nucleus ahead: ${FT('n_pores')} pores, each ${FT('pore_w')} across.`],
 nucleus:[`<b>The nucleus</b>: ${FT('size_nucleus')}, holding ${FT('dna_length')} of DNA (${FT('n_bp_diploid')}): like ${FT('thread_ball')}.`,
 `${FT('n_chromosomes')} chromosomes, each in its own territory; chromosome 4 near the edge.`,
 `Light gives out at ${FT('light_limit')}: from here on, a model. Colours are ours; below the limit of light nothing has colour.`],
 chromatin:[`<b>Chromatin</b>: a loose chain of nucleosomes, each ${FT('nuc_bp')} in ${FT('nuc_turns')} round a spool ${FT('nuc_w')} across; ${FT('n_nucleosomes')} in this nucleus.`,
 'A bare stretch: the cell is reading it.'],
 helix:[`<b>The double helix</b>: ${FT('size_helix')} wide, ${FT('dna_bp_turn')}, ${FT('dna_rise')}.`,
 `The start of the albumin gene on chromosome 4. Albumin: ${FT('alb_plasma')}, made only in the liver.`,
 `From the Earth to here: ${FT('decades')}.`],
 };
 const SMALL={
 earth:'Land and city lights: NASA Blue Marble and Black Marble. Sea floor: ETOPO 2022 (NOAA). The clouds are one real day\'s, 22 September 2024 (NASA), moved a little west and cleared over Central Europe. The evening runs faster than a real one.',
 river:'Away from Vienna, mountains are drawn twice as high; the small clouds are ours. Land and river: Sentinel-2 cloudless (s2maps.eu) by EOX IT Services GmbH, with modified Copernicus Sentinel data of 2016 (CC BY 4.0), colours changed. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others).',
 city:'Drawn after Vienna, not a map: the outlines are simplified and moved a little near the park; houses, roofs and lights are ours. Data sources: Stadt Wien, data.wien.gv.at, and basemap.at (both CC BY 4.0), changed by us.',
 park:'The meadow, the trees and the fair are ours, laid out after the Prater; the wheel has its real size. The people are made-up figures, nobody\'s likeness.',
 skin:'The opening under the ribs is our way of looking in, not surgery. The organs\' places and the layers\' thickness are typical, not one person\'s.',
 liver:`A healthy liver\'s surface is smooth; its lobules barely show through, and we draw them clearer than they are. The wall\'s layers are drawn at a typical thickness (epidermis ${FT('epidermis')}, dermis ${FT('dermis')}), not measured.`,
 cells:'Colours are ours. About a quarter of liver cells have two nuclei, and many carry extra copies of the genome: ours has one nucleus with two copies.',
 nucleus:'Chromosome places are tendencies (Croft et al. 1999; Cremer and Cremer 2001).',
 chromatin:'The tangle and the loops are a sketch. The tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et al. 2017). The spools and the teal enzyme that reads the gene, RNA polymerase II, are drawn from measured structures (PDB 1KX5, 5FLM); where they sit is our sketch.',
 helix:'The helix is drawn from a measured structure (PDB 1BNA). The letters are the real start of the albumin gene (Ensembl 116, GRCh38: the human reference genome, a composite from several donors, not a patient\'s). The look follows techniques from Cloud Forest by Robin Witzner (MIT), rewritten in our own code. The narration is a synthetic voice (Kokoro).',
 };
 const html={};
 CH.forEach((c,i)=>{
 const say=DIVE_SAY[c.key]||[],cue=DIVE_CUES[c.key]||[],pts=P[c.key]||[],last=i===CH.length-1;
 const lastCue=cue[cue.length-1]||1;
 html[c.key]=`<${i?'h2':'h1'} data-at="0.4"${mute}>${esc(i?c.name:XR_TITLE)}</${i?'h2':'h1'}>
      ${i?'':`<p class="lede" data-at="0.6"${mute}>From the planet to DNA in one zoom</p>`}
      ${pts.map((p,j)=>`<p data-at="${cue[j]!==undefined?cue[j]:lastCue+j}"${say[j]?sy(say[j]):mute}>${p}</p>`).join('\n      ')}
      ${SMALL[c.key]?`<p class="credits" data-at="${(lastCue+1).toFixed(1)}"${mute}>${esc(SMALL[c.key])}</p>`:''}
      ${last?`<p data-at="${(lastCue+2).toFixed(1)}"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>`:''}`;
 });
//#use chapterSections chapterItems
 const v=view('scale','default'),wp=[0,T_END].map(t=>[t,...v,undefined,frameOf('scale'),1,[0,0,0]]);
 for(const n in TR)TR[n].sort((x,y)=>x[0]-y[0]);
 buildCamera(wp);
}
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label sfxSpan buildSetLabels labelText
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
const DIVE_SHORT={river:'River',city:'City',park:'Park',skin:'Skin',liver:'Liver',lobules:'Lobules',cells:'Cells',
 cell:'Cell',nucleus:'Nucleus',chromatin:'Chromatin',helix:'Helix'};
function trackHTML(){
 const tr=$('#track');
 tr.innerHTML='<div class="rail"></div><div class="done"></div>'+CH.slice(1).map(c=>
 `<div class="tick" data-k="${c.key}" style="left:${(100*c.na/T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" title="${esc(c.name)}" style="left:${(100*c.na/T_END).toFixed(2)}%;font-size:11px">${esc(DIVE_SHORT[c.key]||c.name)}</div>`).join('')+'<div class="knob"></div>';
 tr.setAttribute('aria-valuemax',Math.round(T_END));
}
function updateStoryDOM(t){
 const c=CH.find(c=>t>=c.a&&t<c.b)||CH[CH.length-1];
 if(c!==curCh){
 ST.items.forEach(it=>{it.sec.classList.toggle('on',it.ch===c);it.sec.style.paddingBottom='';});
 curCh=c;
 $('#panel').scrollTop=0;
 }
 const it=ST.items.find(x=>x.ch===c);
 let fresh=null;
 for(const e of it.els){
 const o=Math.round(fadeVal(t,e.at,e.out,0.6)*100)/100;
 if(o!==e.o){
 if(e.o<=0&&o>0&&!e.el.classList.contains('credits'))fresh=e.el;
 e.el.style.opacity=o;e.o=o;e.el.style.visibility=o>0?'visible':'hidden';
 }
 }
 if(fresh){
 const p=$('#panel'),pr=p.getBoundingClientRect(),over=fresh.getBoundingClientRect().bottom-(pr.bottom-parseFloat(getComputedStyle(p).paddingBottom));
 if(over>0){
 const h=it.sec.querySelector('h1, h2'),hr=h&&h.getBoundingClientRect(),edge=diveClearTop(p,pr)+over;
 diveScroll(p,it.sec,p.scrollTop+over+(hr&&hr.top<edge&&hr.bottom>edge?hr.bottom-edge+4:0),true);
 }
 }
 if(c===CH[0]){
 const arc=$('#titleArc');
 if(arc){arc.setAttribute('stroke-dashoffset',(1-smooth((t-0.5)/2.2)).toFixed(3));$('#titleDot').setAttribute('opacity',smooth((t-2.5)/0.4));}
 }
}
//#from e4_explore
const SCENES=[['scale','The dive','One zoom from the Earth to the double helix.']];
const TABS=[['zoom','Zoom']];
const Z_TOP=DIVE_BANDS[0].z0,Z_BOT=DIVE_BANDS[DIVE_BANDS.length-1].z1;
//#use SCENE_SHORT ctlsOf ctlShown~2
const X={tab:'zoom',scene:'scale',ctl:{},t0:0,turn:'off',z:Z_BOT,ze:Z_BOT,v:0,az:0,dE:0,zt:0,zts:0,zh:0};
//#use XS
const STEP=new Set();
//#use orbit ctlValue ctlOf
//#use CAM_ALIAS camFor viewCam viewIs~2
//#use api NEXT
function diveWalk(dt){
 const d=X.ze-X.z;
 if(Math.abs(d)<1e-4){X.z=X.ze;X.v=0;return true;}
 const vmax=Math.min(0.6,0.12+1.2*Math.abs(d));
 X.v=Math.min(vmax,X.v+dt*1.2);
 X.z+=Math.sign(d)*Math.min(Math.abs(d),X.v*dt);
 return false;
}
function diveTarget(z,hand){
 if(!isFinite(z))return;
 X.ze=clamp(z,Z_BOT,Z_TOP);
 if(hand){X.zts=Math.round(HOST.collab&&HOST.collab.now?HOST.collab.now():Date.now());X.zh=hand===2?1:0;}
 const sl=$('#dzSlider');
 if(sl&&document.activeElement!==sl)sl.value=String(X.ze);
}
function exploreTargets(now=performance.now()){
 const dt=X.zt?Math.min(0.1,Math.max(0,(now-X.zt)/1000)):0;
 X.zt=now;
 diveWalk(dt);
 diveZoomSync(now);
 const out={};
 for(const n in DEF)out[n]=XS[n];
 return out;
}
const DZS={at:0,ze:NaN,b:null};
function diveZoomSync(now){
 if(X.ze===DZS.ze||now-DZS.at<200||(GL.renderer&&GL.renderer.xr.isPresenting))return;
 const rd=$('#dzRead');
 if(!rd||!rd.firstChild)return;
 DZS.at=now;DZS.ze=X.ze;
 const s=scaleReadout(X.ze).join('. ');
 if(rd.firstChild.nodeValue!==s)rd.firstChild.nodeValue=s;
 const b=diveBandAtZ(X.ze);
 if(b===DZS.b)return;
 DZS.b=b;
 for(const el of document.querySelectorAll('#pane-zoom [data-b]')){
 const on=!!b&&el.dataset.b===b.key;
 el.setAttribute('aria-pressed',String(on));el.style.cssText=on?'background:var(--cyan);color:var(--panel-solid)':'';
 }
}
//#use exploreStep pushState
function openScene(k){renderAll();}
//#use setCtl
function ctlSound(k,key,v){sfxAct('step',k,null);}
//#use showView flyTo orbitStep flyNear sceneCtl
const COLLAB_V=2;
//#use collabView collabSetView
function collabState(){
 const o={v:COLLAB_V,z:Math.round(X.ze*1000)/1000};
 if(X.zts)o.ts=X.zts;
 if(X.zh)o.h=1;
 return o;
}
function collabApply(v){
 if(!v||typeof v!=='object'||v.v!==COLLAB_V)return;
 if(typeof v.z!=='number'||!isFinite(v.z)||v.z<Z_BOT-1e-9||v.z>Z_TOP+1e-9)return;
 X.zts=typeof v.ts==='number'&&isFinite(v.ts)&&v.ts>0?Math.round(v.ts):0;
 X.zh=v.h===1?1:0;
 if(Math.abs(v.z-X.ze)<5e-4)return;
 diveTarget(v.z);
 renderAll();
}
//#use chip cap
function buildExplore(){
 $('#explore').innerHTML=`
    <div class="tabs" role="tablist">${TABS.map(([k,n])=>`<button role="tab" type="button" data-tab="${k}" aria-selected="${k===X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k])=>`<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
 document.querySelectorAll('#explore .tabs button').forEach(b=>b.addEventListener('click',()=>pickTab(b.dataset.tab)));
 $('#explore').addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]');
 if(!b)return;
 if(b.dataset.act==='z'){diveTarget(parseFloat(b.dataset.v),1);sfxAct('whoosh','scale',null,{dur:0.8});renderAll();}
 if(b.dataset.act==='lens'){LENS.set(+b.dataset.v);renderAll();}
 });
 $('#explore').addEventListener('input',ev=>{if(ev.target.id==='dzSlider')diveTarget(parseFloat(ev.target.value),2);});
 $('#explore').addEventListener('change',ev=>{if(ev.target.id==='dzSlider'){diveTarget(parseFloat(ev.target.value),1);renderAll();}});
 renderAll();
 $('#viewctl').innerHTML='';
 showTab(X.tab);
}
//#use setTurn showTab
function pickTab(k){showTab(k);}
function renderAll(){renderZoom();updateExtraLabels();}
function renderZoom(){
 const pane=$('#pane-zoom');
 if(!pane)return;
 const b=diveBandAtZ(X.ze);
 DZS.ze=X.ze;DZS.b=b;
 pane.innerHTML=`<div class="chips">${chip(`data-act="z" data-v="${Z_TOP}"`,'↑ Out to the Earth',false)}${chip(`data-act="z" data-v="${Z_BOT}"`,'↓ In to the helix',false)}</div>
    <div class="chips">${DIVE_BANDS.map(c=>chip(`data-act="z" data-b="${c.key}" data-v="${((c.z0+c.z1)/2).toFixed(3)}"`,esc(c.name),c===b)).join('')}</div>
    <p class="grp-h">Zoom: the Earth at the top, the helix at the foot</p>
    <div style="display:flex;gap:14px;align-items:stretch"><input id="dzSlider" type="range" min="${Z_BOT}" max="${Z_TOP}" step="0.01" value="${X.ze}" aria-label="Zoom: log10 of the view's width in metres" aria-orientation="vertical" style="writing-mode:vertical-lr;direction:rtl;height:200px;width:28px;margin:0">
    <p class="sub" id="dzRead" style="margin:0">${esc(scaleReadout(X.ze).join('. '))}<br><br>The wheel, + and − zoom; drag the bead on the ladder, or click a landmark's name to glide there.</p></div>`;
 renderLens(pane);
}
function renderLens(pane){
 if(LENS.stub||LENS.can===false)return;
 const top=LENS.top===undefined?LENS.step:LENS.top;
 pane.insertAdjacentHTML('beforeend',`<p class="grp-h">Camera effects (this device only)</p>
    <div class="chips">${[[3,'Full'],[2,'Less'],[1,'Glow only'],[0,'Off']].map(([n,w])=>chip(`data-act="lens" data-v="${n}"`,w,top===n)).join('')}</div>`);
}
//#use updateExtraLabels
//#use _rc
function pickWith(rc){return diveLadderHit(rc.ray.origin,rc.ray.direction);}
const _dlm=new THREE.Matrix4(),_dlo=new THREE.Vector3(),_dld=new THREE.Vector3();
const DLAD={loose:false};
function diveLadderHit(o,d){
 const g=GL.sets.scale&&GL.sets.scale.group;
 if(!g||!g.visible)return null;
 g.updateWorldMatrix(true,false);
 _dlm.copy(g.matrixWorld).invert();
 _dlo.copy(o).applyMatrix4(_dlm);_dld.copy(d).transformDirection(_dlm);
 if(Math.abs(_dld.z)<1e-6)return null;
 const t=-_dlo.z/_dld.z;
 if(!(t>0))return null;
 const h=scaleHit(_dlo.x+_dld.x*t,_dlo.y+_dld.y*t,DLAD.loose);
 if(!h)return null;
 return{kind:'ladder',z:h.z,mark:h.mark,point:_dlo.clone().addScaledVector(_dld,t).applyMatrix4(g.matrixWorld)};
}
function diveLadderClick(h){
 diveTarget(h.mark>=0?SCALE_MARKS[h.mark].L:h.z,1);
 sfxAct('whoosh','scale',null,{dur:0.8});
 renderAll();
}
//#use pickAt
function pickPos(p){return null;}
const pickText=p=>['',''];
function choosePick(p){}
function bindCanvas(){
 const cv=GL.canvas,pts=new Map();
 let down=null,pinch=0;
 cv.addEventListener('pointerdown',ev=>{
 pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
 cv.setPointerCapture(ev.pointerId);
 const lad=APP.mode==='explore'&&pts.size===1?pickAt(ev.clientX,ev.clientY):null;
 down={x:ev.clientX,y:ev.clientY,moved:false,lad};
 orbit.held=!lad;
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}
 });
 cv.addEventListener('pointermove',ev=>{
 if(!pts.has(ev.pointerId)){if(APP.mode==='explore'&&!ev.buttons)cv.style.cursor=pickAt(ev.clientX,ev.clientY)?'ns-resize':'';return;}
 if(APP.mode!=='explore')return;
 const p=pts.get(ev.pointerId),dx=ev.clientX-p[0],dy=ev.clientY-p[1];
 pts.set(ev.pointerId,[ev.clientX,ev.clientY]);
 if(pts.size===2){
 const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
 if(pinch>0&&d>0)diveTarget(X.ze-Math.log10(d/pinch),2);
 pinch=d;down.moved=true;return;
 }
 if(down&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>4)down.moved=true;
 if(down&&down.lad){
 if(down.moved){DLAD.loose=true;const h=pickAt(ev.clientX,ev.clientY);DLAD.loose=false;if(h)diveTarget(h.z,2);}
 return;
 }
 if(down&&down.moved){
 X.az-=dx*0.25;
 const E0=diveTilt(X.z)+diveSwing(X.z)*DIVE_SWING.tilt;
 X.dE=clamp(E0+X.dE+dy*0.25,Math.min(30,E0),Math.max(80,E0))-E0;
 }
 });
 const end=ev=>{
 if(down&&down.lad&&pts.size===1){
 if(ev.type==='pointerup'&&!down.moved)diveLadderClick(down.lad);else if(down.moved||ev.type!=='pointerup'){diveTarget(X.ze,1);renderAll();}
 }
 pts.delete(ev.pointerId);
 if(pts.size<2&&pinch){pinch=0;diveTarget(X.ze,1);}
 if(!pts.size){down=null;orbit.held=false;}
 };
 cv.addEventListener('pointerup',end);
 cv.addEventListener('pointercancel',end);
 cv.addEventListener('wheel',ev=>{
 if(APP.mode!=='explore')return;
 ev.preventDefault();
 diveTarget(X.ze+Math.sign(ev.deltaY)*0.1,1);
 },{passive:false});
 document.addEventListener('keydown',ev=>{
 if(APP.mode!=='explore'||ev.target.closest('input, textarea'))return;
 if(ev.key==='+'||ev.key==='=')diveTarget(X.ze-0.1,1);
 else if(ev.key==='-'||ev.key==='_')diveTarget(X.ze+0.1,1);
 });
}
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
function xrPlaceLife(){
 if(!XR.on)return false;
 const P=DIVE.seat;
 P.m=XR.baseR;XR.R=P.m;XR.hitR=1.15;XR.target.set(0,0,0);
 GL.world.quaternion.identity();GL.world.scale.setScalar(XR.R);
 GL.world.position.set(0,-P.below,-P.ahead);
 return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene
function xrPressOwn(c,h){
 if(h.kind==='ladder'){if(APP.mode==='explore'){c.press={kind:'ladder',h,y0:h.z,moved:false};buzz(c,0.2,12);}return true;}
}
//#use xrRelease xrReleaseScene
function xrReleaseOwn(c,p){
 if(p.kind==='ladder'){if(p.moved){diveTarget(X.ze,1);renderAll();}else{buzz(c);diveLadderClick(p.h);}return true;}
}
//#use xrGrab
function xrGrabScene(){return true;}
//#use _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
function xrSceneHit(c){return diveLadderHit(c.o,c.d)||xrBallHit(c);}
//#use xrDrag
function xrDragOwn(c){
 const p=c.press;
 if(p&&p.kind==='ladder'){
 DLAD.loose=true;const h=diveLadderHit(c.o,c.d);DLAD.loose=false;
 if(h&&Math.abs(h.z-p.y0)>0.03)p.moved=true;
 if(h&&p.moved)diveTarget(h.z,2);
 }
}
function xrSticks(){return false;}
//#use _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
//#use xrCap
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
const sigMainS=()=>xrHint();
function sigMainX(){
 return['x',audioLabel(),xrSig(),X.tab,diveBandAtZ(X.ze).key,xrHint()].join('|');
}
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
const ZHINT={},xrHint=()=>{const b=diveBandAtZ(DIVE.z);return ZHINT[b.key]||(ZHINT[b.key]=diveView(Math.pow(10,(b.z0+b.z1)/2)));};
//#use drawMain
function drawMainFoot(ctx,P,story){
 if(!story)return;
 ctx.fillStyle=VC.line;ctx.fillRect(36,P.h-96,P.w-72,2);
 textBlock(ctx,HOST.room&&HOST.room.inRoom()?HOST.room.gripHint:xrHint(),44,P.h-74,P.w-88,22,30,VC.faint);
}
//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
function drawTabPane(ctx,P,x,y,W,bottom){
 ({scenes:drawScenesPane}[X.tab]||drawScenesPane)(ctx,P,x,y,W,bottom);
}
//#use flow head~2 vSlider stats
function drawScenesPane(ctx,P,x,y,W,bottom){
 const bw=(W-12)/2,b=diveBandAtZ(X.ze);
 vButton(ctx,P,'z:out',x,y,bw,52,'↑ Out to the Earth',()=>{diveTarget(Z_TOP);renderAll();},{px:22});
 vButton(ctx,P,'z:in',x+bw+12,y,bw,52,'↓ In to the helix',()=>{diveTarget(Z_BOT);renderAll();},{px:22});
 y+=68;
 y+=flow(ctx,P,DIVE_BANDS.map(c=>({id:'band:'+c.key,label:c.name,on:c===b,fn:()=>{diveTarget((c.z0+c.z1)/2);renderAll();}})),x,y,W,bottom,{px:21,h:50})+16;
 if(y+40<bottom)textBlock(ctx,xrHint(),x,Math.max(y,bottom-40),W,22,30,VC.faint,400,1);
}
//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
//#use narrationFile hasNarration
function audioInit(){
 if(!hasNarration()&&!ARR.url)return;
 AUD=HOST.audio.narration(arrVoice(),AUD_HOOKS);
 for(const name of['seek','togglePlay','enterExplore','enterStory']){
 const f=APP[name];
 APP[name]=function(...args){const r=f.apply(APP,args);DAF.at=0;DAF.d=0;if(AUD){AUD.seeked();audioSync();}return r;};
 }
}
//#use audioSync
const DAF={at:0,d:0};
function audioFollow(){
 const now=performance.now(),gap=DAF.at?(now-DAF.at)/1000:0,real=gap>0.5?0:Math.max(0,gap),dt=Math.min(0.1,real);
 DAF.at=now;
 if(!AUD||SLIDE.tail)return;
 if(ARR.R){APP.t=arrFollow(APP.t);return;}
 const g=AUD.follow(APP.t)-APP.t;
 if(!g)return;
 APP.t+=real-dt;
 const d=(Math.abs(g)<0.13?g/0.2:g)-(real-dt);
 if(Math.abs(d)>4){AUD.seeked();DAF.d=0;return;}
 DAF.d=(DAF.d||0)+(d-(DAF.d||0))*Math.min(1,dt);
 APP.t+=clamp(0.5*DAF.d,-0.25,0.25)*dt;
}
//#use audioLabel audioToggle SLIDE
const slidesOn=()=>false;
//#use slideStop slideVoice slideStep slideTail slideSound slideNext
function slideToggle(){}
//#use slideSig SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
function slideDOM(){
 const row=$('#slides');
 if(!row||row.dataset.s==='dive3')return;
 row.dataset.s='dive3';row.hidden=true;
 const bar=$('#btnNextBar');
 if(bar)bar.hidden=true;
}
const APP={
 mode:'story',t:0,playing:true,
 seek(t){this.t=clamp(t,0,T_END-0.01);if(this.mode!=='story')this.enterStory(this.t);},
 togglePlay(){if(this.mode!=='story')return;if(this.t>=T_END-0.05)this.t=0;this.playing=!this.playing;},
 enterExplore(){
 if(this.mode==='explore')return;
 this.mode='explore';
 document.body.classList.add('exploring');
 $('#btnMode').textContent='Replay story';
 const z=diveZ(storyT(this.t));
 X.z=z;X.v=0;X.zt=0;X.az=0;X.dE=0;X.zts=0;X.zh=0;diveTarget(z);
 X.t0=performance.now();
 orbit.cur=storyCam(storyT(this.t)).slice(0,6);orbit.to=null;
 ST.labels.forEach(L=>{L.el.style.opacity=0;L.o=0;});
 showTab(X.tab);pushState();renderAll();
 $('#panel').scrollTop=0;
 },
 enterStory(t){
 if(X.zh)diveTarget(X.ze,1);
 this.mode='story';
 document.body.classList.remove('exploring');
 $('#btnMode').textContent='Explore now';
 NEXT.length=0;pushState();
 $('#tip').style.opacity=0;
 this.t=t||0;this.playing=true;curCh=null;
 },
};
//#use lastNow EXV
//#use frameLife pageIdle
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
 if(GL.renderer.xr.isPresenting||!LENS.draw(GL.renderer,GL.scene,GL.camera,DIVE.z,tSet,dt))GL.renderer.render(GL.scene,GL.camera);
 if(!xr){
 GL.world.updateMatrixWorld(true);
 if(APP.mode==='story')placeLabels(LBL.storyAll,L=>(L.kind==='story'?fadeVal(ts,L.tIn,L.tOut,0.5)*(S[L.set+'_a']>0.5?1:0):setLabelAlpha(L,S)));
 else placeLabels(LBL.exploreAll(),L=>(L.kind==='set'?setLabelAlpha(L,S):1));
 }
 window.__frames=(window.__frames||0)+1;
}
//#use applyTheme LOAD
const LOAD_REST='rest',LOAD_WAIT='wait',LOAD_MS=4,PACE={ses:null,at:-1e9,due:false,said:0,still:false,n:0,ch:null};
const loadPaced=()=>!!HOST.session&&performance.now()-PACE.at<(ASK.cur?3000:150);
function loadBeat(s){
 s.requestAnimationFrame(()=>{
 if(LOAD.gone||LOAD.done||PACE.ses!==s)return;
 PACE.at=performance.now();PACE.n++;askFrame(s,PACE.at);loadBeat(s);
 if(PACE.due){PACE.due=false;clearTimeout(LOAD.t);LOAD.t=setTimeout(loadStep,0);}
 });
}
function loadNext(wait){
 const s=HOST.session||null;
 if(s!==PACE.ses){PACE.ses=s;if(s){PACE.at=performance.now();loadBeat(s);}}
 PACE.due=loadPaced();
 if(!PACE.due&&!wait&&typeof MessageChannel!=='undefined'){
 if(!PACE.ch){PACE.ch=new MessageChannel();PACE.ch.port1.onmessage=()=>{if(!LOAD.gone)loadStep();};}
 PACE.ch.port2.postMessage(0);return;
 }
 LOAD.t=setTimeout(PACE.due?()=>{PACE.due=false;loadStep();}:loadStep,PACE.due?(ASK.cur&&!wait?6:200):0);
}
let loadRun=null;
function loadStep(){
 LOAD.t=0;const t0=performance.now(),paced=loadPaced();DIVE_TURN.end=t0+(paced?LOAD_MS:40);
 let rest=askTurn(),wait=false;
 while(!LOAD.gone&&LOAD.i<LOAD.steps.length&&!rest&&!diveLate()){
 const[label,fn,scene,,card]=LOAD.steps[LOAD.i],t1=performance.now();let more=false;
 if(card&&ASK.cur&&paced){wait=true;break;}
 try{
 do{
 const r=loadRun?loadRun.next():fn(),v=loadRun?r.value:r;
 if(loadRun){more=!r.done;if(!more)loadRun=null;}else if(r&&typeof r.next==='function'){loadRun=r;more=true;}else more=r===true||r===LOAD_REST||r===LOAD_WAIT;
 wait=more&&v===LOAD_WAIT;rest=wait||(more&&paced&&v===LOAD_REST);
 }while(more&&!rest&&!diveLate()&&loadRun);
 }catch(err){
 DIVE_TURN.end=Infinity;
 if(!scene)throw err;
 console.error(err);
 $('#nogl').style.display='grid';
 $('#loading').classList.add('gone');
 return;
 }
 LOAD.ms.push([label,Math.round(10*(performance.now()-t1))/10]);
 if(!more){LOAD.i++;LOAD.part=0;}
 loadSay();
 }
 DIVE_TURN.end=Infinity;
 if(!LOAD.gone&&LOAD.i<LOAD.steps.length)loadNext(wait);
}
const loadStill=()=>loadPaced()&&ASK.k>.3&&(ASK.texts>0||!!ASK.cur);
function loadSay(){
 if(!HOST.progress)return;
 const S=LOAD.steps,now=performance.now(),paced=loadPaced(),next=S[LOAD.i],last=paced&&LOAD.i>=S.length-1,lab=next||last?(next||S[S.length-1])[0]:'',w=s=>s[3]||1;
 if(!last&&next&&paced&&now-PACE.said<250&&PACE.still===loadStill())return;
 PACE.said=now;PACE.still=loadStill();let all=0,on=0;S.forEach((s,i)=>{all+=w(s);if(i<LOAD.i)on+=w(s);});
 HOST.progress(!next?all:last?0.9999*all:on+w(next)*Math.min(1,LOAD.part||0),all,lab,PACE.still);
}
const SEND_MB=1e6,SEND={seen:new Set(),draw:[],sent:0,sc:null,cam:null,put:null};
const sendDone=n=>{SEND.sent+=n;if(SEND.sent<SEND_MB)return false;SEND.sent=0;return true;};
function sendFind(s){
 const L={pairs:[],arrays:[],tex:[]},one=(v,to)=>{if(v&&!SEND.seen.has(v)){SEND.seen.add(v);to.push(v);}},geo=g=>{for(const k in g.attributes){const a=g.attributes[k];if(!SEND.seen.has(a.data||a)){SEND.seen.add(a.data||a);L.arrays.push(a);}}};
 s.group.traverse(o=>{
 if(!o.geometry||!o.material)return;geo(o.geometry);
 for(const m of[].concat(o.material,o.userData&&Array.isArray(o.userData.alt)?o.userData.alt:[])){
 if(!m||!m.isMaterial)continue;L.pairs.push({o,m});one(m.map,L.tex);
 for(const k in m.uniforms||{}){const v=m.uniforms[k].value;if(v&&v.isTexture)one(v,L.tex);}
 }
 });
 for(const g of s.prime||[])if(g&&g.attributes)geo(g);
 L.tex=L.tex.filter(t=>t.version>0&&t.image&&!t.isRenderTargetTexture);return L;
}
function sendAsk({o,m}){
 const r=GL.renderer,hid=[],sc=SEND.sc=SEND.sc||new THREE.Scene();
 sc.children=GL.scene.children.filter(x=>x.isLight).concat({traverse:f=>{
 const m0=o.material;o.material=m;try{f(o);}finally{o.material=m0;}
 const q=r.properties.get(m).currentProgram;if(q&&q.getUniforms){hid.push([q,q.getUniforms]);q.getUniforms=null;}
 },traverseVisible(){}});
 try{r.compile(sc,GL.camera);}catch(e){}finally{sc.children=[];for(const[q,f]of hid)q.getUniforms=f;}
}
function*diveSend(s){
 const L=sendFind(s),n=L.arrays.length+L.tex.length||1;let k=0;const on=()=>{LOAD.part=++k/n;};
 ASK.q.push(...L.pairs);if(!HOST.session)yield*askRest();
 const h=SEND.put=SEND.put||Object.assign(new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({visible:false})),{frustumCulled:false}),g=h.geometry;
 let b=0;const go=()=>{sendDraw(h);for(const x of Object.keys(g.attributes))g.deleteAttribute(x);b=0;};
 for(const a of L.arrays){const z=(a.data||a).array.byteLength;if(b&&b+z>SEND_MB){go();yield LOAD_REST;}g.setAttribute(b?'a'+k:'position',a);b+=z;on();}
 if(b){const z=b;go();yield sendDone(z)?LOAD_REST:true;}
 for(const t of L.tex){yield*sendPicture(t);on();}
 s.primed=true;
}
const ASK_LOST=.17,ASK={q:[],cur:null,own:[],o:null,texts:0,done:new Set(),k:1,ms:new Map(),ks:[],log:[],went:0,last:0,per:0,gaps:[],quiet:0,lost:[]};
const askCost=p=>p.ms||(p.ms=ASK.ms.get(p.v||p.m.vertexShader)||20);
function askFrame(s,t){
 const A=ASK,gap=t-A.last;A.last=t;if(!(gap>0&&gap<5000))return;
 A.gaps.push(gap);if(A.gaps.length>15)A.gaps.shift();A.per=Math.max(A.gaps.slice().sort((a,b)=>a-b)[A.gaps.length>>1],s.frameRate>0?1000/s.frameRate:0);
 const n=Math.round(gap/A.per)-1;if(n>0){A.quiet=0;A.lost.push([t,n]);if(A.cur)A.cur.lost+=n;}else A.quiet++;
}
const askKept=()=>ASK.ks.length>2&&ASK.k<.35;
function askMay(ms,quiet=3){
 const A=ASK,now=performance.now(),n=Math.round(ms/A.per),all=askKept()?0:ASK_LOST*1000/A.per;if(A.quiet<quiet)return false;
 while(A.lost.length&&A.lost[0][0]<now-1000)A.lost.shift();let l=0;for(const x of A.lost)if(x[0]>now+ms-1000)l+=x[1];
 return l===0||l+n<=all||now-A.went>(all?1500:600);
}
function askLinked(c){
 const gl=GL.renderer.getContext(),t=performance.now()-c.t0;if(t>3000)return true;
 if(!c.sync)return c.q&&c.q.isReady&&c.ext?c.q.isReady():t>100;
 return gl.getSyncParameter(c.sync,gl.SYNC_STATUS)===gl.SIGNALED;
}
function askTurn(){
 const A=ASK,r=GL.renderer;if(!HOST.session)askDrop();if(!r||!loadPaced())return false;let c=A.cur;
 if(c){
 if(!c.at){if(!askLinked(c))return false;askUnmark(c);c.at=performance.now();return false;}
 const took=c.lost*A.per;A.ks.push(Math.max(.02,Math.min(3,took/c.ms)));if(A.ks.length>3)A.ks.shift();A.k=A.ks.slice().sort((a,b)=>a-b)[A.ks.length>>1];
 A.log.push([Math.round(c.t0),Math.round(c.ms),Math.round(took),+A.k.toFixed(2)]);A.cur=null;askWords(c.q);return true;
 }
 while(A.q.length&&!diveLate()){
 const kept=askKept(),way=A.ks.length<3?-1:1;let i=-1;if(kept)i=askMay(askCost(A.q[0])*A.k)?0:-1;else A.q.forEach((p,j)=>{if((i<0||way*askCost(p)>way*askCost(A.q[i]))&&askMay(askCost(p)*A.k))i=j;});if(i<0)return false;
 const p=A.q.splice(i,1)[0],ms=askCost(p);if(p.v)A.texts--;
 const n=r.info.programs.length,m=p.m||askOwn(p);sendAsk(p.m?p:{o:A.o,m});if(p.o)SEND.draw.push(p);if(r.info.programs.length===n)continue;
 const gl=r.getContext(),ext=r.extensions.has('KHR_parallel_shader_compile'),sync=!ext&&gl.fenceSync?gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0):null;gl.flush();
 A.went=performance.now();A.cur={q:r.properties.get(m).currentProgram,ms,t0:performance.now(),at:0,lost:0,ext,sync};return true;
 }
 return false;
}
function askOwn({v,f}){
 if(!ASK.o){ASK.o=new THREE.Mesh(new THREE.BufferGeometry());ASK.o.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));}
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:v,fragmentShader:f,uniforms:{}});ASK.own.push(m);return m;
}
function askEnd(){askDrop();for(const m of ASK.own.splice(0))m.dispose();ASK.o=null;}
function askUnmark(c){if(c.sync)GL.renderer.getContext().deleteSync(c.sync);c.sync=null;}
function askDrop(){if(ASK.cur)askUnmark(ASK.cur);ASK.cur=null;}
function askWords(q){
 if(!q||!q.getUniforms||ASK.done.has(q))return false;ASK.done.add(q);
 const r=GL.renderer,D=r.debug,was=D.checkShaderErrors,gl=r.getContext();
 try{if(loadPaced()&&q.program&&gl.getProgramParameter(q.program,gl.LINK_STATUS))D.checkShaderErrors=false;q.getUniforms();}catch(e){}finally{D.checkShaderErrors=was;}
 return true;
}
function*askTexts(){
 const list=FORMS.table('shaders.list'),ms=FORMS.table('shaders.ms')||[];D3.given(list,FORMS.table('shaders.of'));list.forEach(([v,f],i)=>{ASK.ms.set(v,Math.max(ms[i],ASK.ms.get(v)||0));ASK.q.push({v,f,ms:ms[i]});});ASK.texts=list.length;
 if(!HOST.session)yield*askRest();
}
function*askRest(){while(ASK.q.length){const p=ASK.q.shift(),m=p.m||askOwn(p);if(p.v)ASK.texts--;sendAsk(p.m?p:{o:ASK.o,m});if(p.o)SEND.draw.push(p);yield true;}}
function sendDraw(o,cam){
 const r=GL.renderer,sc=SEND.sc=SEND.sc||new THREE.Scene(),rt=SEND.rt=SEND.rt||new THREE.WebGLRenderTarget(4,4,{samples:HOST.session?4:0}),was=r.getRenderTarget(),xr=r.xr.enabled,ar=r.autoClear;
 if(!SEND.cam){const c=SEND.cam=new THREE.PerspectiveCamera(50,1,0.1,10);c.position.set(0,1e5,0);c.lookAt(0,2e5,0);c.updateMatrixWorld();}
 sc.children=GL.scene.children.filter(x=>x.isLight).concat(o);r.xr.enabled=false;r.autoClear=false;
 try{r.setRenderTarget(rt);r.render(sc,cam||SEND.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ar;sc.children=[];}
}
function*sendPicture(t){
 const r=GL.renderer,im=t.image,d=im.data,deep=t.isDataArrayTexture?im.depth:1,red=t.format===THREE.RedFormat,B=red?1:4,bytes=im.width*im.height*B;
 if(!d||!t.source||!r.capabilities.isWebGL2||!r.state.pixelStorei||!red&&t.format!==THREE.RGBAFormat||t.type!==THREE.UnsignedByteType||t.flipY||t.premultiplyAlpha){r.initTexture(t);yield sendDone(bytes*deep)?LOAD_REST:true;return;}
 const gl=r.getContext(),S=r.state,F=red?gl.RED:gl.RGBA,T=deep>1||t.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,rows=Math.max(1,Math.min(im.height,Math.floor(SEND_MB/4/(im.width*B))));
 const small=t.generateMipmaps,had=t.mipmaps;if(small){t.mipmaps=[];for(let w=im.width,h=im.height;;w=Math.max(1,w>>1),h=Math.max(1,h>>1)){t.mipmaps.push({width:w,height:h});if(w*h===1)break;}t.generateMipmaps=false;}
 t.source.dataReady=false;try{r.initTexture(t);}finally{t.source.dataReady=true;t.mipmaps=had;t.generateMipmaps=small;}
 const x=r.properties.get(t).__webglTexture;yield LOAD_REST;
 for(let z=0;z<deep;z++)for(let y=0;y<im.height;y+=rows){
 const n=Math.min(rows,im.height-y),part=d.subarray(B*im.width*(y+im.height*z),B*im.width*(y+n+im.height*z));
 S.bindTexture(T,x);S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);S.pixelStorei(gl.UNPACK_ALIGNMENT,B);S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 if(T===gl.TEXTURE_2D)gl.texSubImage2D(T,0,0,y,im.width,n,F,gl.UNSIGNED_BYTE,part);else gl.texSubImage3D(T,0,0,y,z,im.width,n,1,F,gl.UNSIGNED_BYTE,part);
 yield sendDone(part.byteLength)?LOAD_REST:true;
 }
 if(t.generateMipmaps){S.bindTexture(T,x);gl.generateMipmap(T);yield LOAD_REST;}
 else for(let k=1;k<had.length;k++){S.bindTexture(T,x);gl.texSubImage2D(T,k,0,0,had[k].width,had[k].height,F,gl.UNSIGNED_BYTE,had[k].data);}
}
function*diveFirst(){
 const r=GL.renderer,seen=new Set(),t0=performance.now();let n=0,left=()=>SEND.draw.length+ASK.q.length+(ASK.cur?1:0);
 while(left()){
 if(!HOST.session)yield*askRest();
 const ready=p=>{const q=r.properties.get(p.m).currentProgram;return!q||!q.isReady||q.isReady();};
 let i=ASK.cur?-1:SEND.draw.findIndex(ready);if(i<0){if(loadPaced()?left()&&!(SEND.draw.length&&!ASK.q.length&&!ASK.cur&&performance.now()-t0>20000):performance.now()-t0<8000){yield LOAD_WAIT;continue;}i=0;if(!SEND.draw.length)break;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=r.properties.get(m).currentProgram,fresh=!!q&&!seen.has(q);if(q)seen.add(q);
 if(fresh&&askWords(q))yield LOAD_REST;
 const K=o.isPoints?THREE.Points:o.isLineSegments?THREE.LineSegments:o.isLine?THREE.Line:o.isSprite?THREE.Sprite:THREE.Mesh,st=K===THREE.Sprite?new K(m):new K(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;
 st.frustumCulled=false;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn('dive3: not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}
 n++;LOAD.part=n/(n+left());yield fresh?LOAD_REST:true;if(fresh&&!HOST.session)yield*diveDone();
 }
 askEnd();
}
function*diveDone(){
 const gl=GL.renderer.getContext(),t0=performance.now();if(!gl.fenceSync||HOST.session)return;
 const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();while(gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED&&performance.now()-t0<12000)yield LOAD_WAIT;gl.deleteSync(s);
}
function diveKinds(){
 const G=new THREE.Group(),t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),g=new THREE.PlaneGeometry(1,1),flat={transparent:true,depthTest:false,depthWrite:false};t.needsUpdate=true;
 for(const o of[{map:t,...flat},{map:t,...flat,side:THREE.DoubleSide},{map:t,transparent:true,alphaTest:0.1},{color:0xffffff,...flat}])G.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial(o)));
 if(XR.warmed)XR.warmed.traverse(o=>{if(o.material&&!o.isMesh)ASK.q.push({o,m:o.material});});
 XR.warmed2=G;return{group:G};
}
function*divePanels(){
 if(!HOST.session)return;
 {const s=HOST.session,b=s.environmentBlendMode;XR.clear=!(b&&b!=='opaque')&&HOST.mode!=='immersive-ar';}
 if(document.fonts&&!XR.fontOK){let in_=false;Promise.all([document.fonts.load(vfont(30,700)),document.fonts.load(vfont(30))]).then(()=>{XR.fontOK=1;TXW.clear();}).catch(()=>{}).then(()=>{in_=true;});const t0=performance.now();while(!in_&&performance.now()-t0<1500)yield LOAD_WAIT;}
 if(APP.mode==='story')updateStoryDOM(storyT(APP.t));XR.last=[];
 for(const P of[XR.main,XR.foot]){
 yield LOAD_REST;panelLook(P,performance.now(),true);yield LOAD_REST;yield LOAD_REST;GL.renderer.initTexture(P.tex);XR.last.push(P.last);
 yield LOAD_REST;if(P.back&&P.back.t===undefined)panelBackDraw(P.back,true);
 }
}
function*diveOnce(){
 if(!HOST.session||APP.mode!=='story')return;
 const r=GL.renderer,ts=storyT(APP.t),S=storyState(ts,storyOwn());storyCam(ts);yield LOAD_REST;
 const c=r.getClearColor(new THREE.Color()),k=r.getClearAlpha();try{updateSets(S,ts,0,true);updateLight(true);}finally{r.setClearColor(c,k);}yield LOAD_REST;
 sendDraw(GL.rig);yield LOAD_REST;
}
function*diveThrough(){
 if(!HOST.session||APP.mode!=='story')return;const r=GL.renderer,L=FORMS.table('shaders.at')||{},c=r.getClearColor(new THREE.Color()),k=r.getClearAlpha(),cam=new THREE.PerspectiveCamera(100,1,.05,50);
 const set=t=>{const S=storyState(t,storyOwn());try{updateSets(S,t,0,true);}finally{r.setClearColor(c,k);}};set(storyT(APP.t));yield LOAD_REST;const at=L[DIVE.ar?'ar':'vr']||[];let n=0;
 for(const Z of at){
 const t0=performance.now();while(loadPaced()&&!askMay(20,1)&&performance.now()-t0<1500)yield LOAD_WAIT;
 set(diveTAt(Z));yield true;
 cam.position.copy(D3.u.uSeat.value).applyMatrix4(DIVE.root.matrixWorld);cam.up.set(0,1,0);cam.lookAt(DIVE.root.getWorldPosition(new THREE.Vector3()));cam.updateMatrixWorld();sendDraw(GL.world,cam);LOAD.part=++n/at.length;yield LOAD_REST;
 }
}
{const go=xrStart;xrStart=mode=>(LOAD.done?go(mode):undefined);}
const BTN=[];
function btnHold(over){
 for(const b of BTN.splice(0))b.style.display='';
 if(!over)for(const b of[$('#btnVR'),$('#btnAR')])if(b.hidden){b.style.display='none';BTN.push(b);}
}
function init(){
 const S=LOAD.steps,n=SET_ORDER.length;
 S.push(['Setting up the scene',function*(){buildScene($('#gl'));yield LOAD_REST;},true],['Setting up the scene',diveMake,true],
 ['Fetching the models',()=>diveFetch(['shaders']),true,5],['Fetching the models',askTexts,true],['Fetching the models',()=>diveFetch(['places','earth']),true,20],['Fetching the models',diveGround,true]);
 SET_ORDER.forEach((k,i)=>{const l=`Building the scenes: ${i+1} of ${n}`;S.push([l,()=>diveFetch(diveNeeds(k)),true,2],[l,()=>buildSet(k),true,6],[l,()=>diveSend(GL.sets[k]),true,3,true]);});
 S.push(['Putting the scenes together',sceneJoin,true],['Putting the scenes together',()=>diveSend({group:DIVE.bg}),true,1,true],['Putting the scenes together',()=>diveSend(AROUND),true,1,true],
 ['Setting up the camera',()=>!!(LENS.warm&&!GL.renderer.xr.isPresenting&&LENS.warm(GL.renderer)),true],
 ['Writing the story',()=>{
 resize();
 window.addEventListener('resize',resize);
 buildDefaults();Object.assign(XS,DEF);
 }],
 ['Writing the story',()=>{buildStory();}],
 ['Writing the story',()=>{
 buildSetLabels();buildTimeline();
 arrLoad();
 }],
 ['Setting up explore mode',()=>{buildExplore();bindCanvas();}],
 ['Sampling the scene for the headset',()=>typeof xrLoadPrep==='function'&&xrLoadPrep()],
 ['Making the headset panels',()=>{audioInit();xrSetup();btnHold();}],
 ['Making the headset panels',()=>{const r=GL.renderer,go=r.compile;r.compile=()=>{};try{xrWarm();}finally{r.compile=go;}}],
 ['Making the headset panels',()=>diveSend(diveKinds()),true,1,true],
 ['Making the headset panels',divePanels,true,2,true],
 ['Preparing the graphics',diveFirst,true,40],['Preparing the graphics',diveThrough,true,2,true],['Preparing the graphics',diveOnce,true,1,true],
 ['Making the headset panels',function*(){yield LOAD_REST;LOAD.done=true;btnHold(true);initEnd();}]);
 loadSay();
 if(HOST.session)loadNext();else loadStep();
}
function initEnd(){
//#use initStart initKeys initPlay
 if(hp.has('explore')){
 APP.enterExplore();
 if(hp.has('z'))diveTarget(parseFloat(hp.get('z')));
 if(hp.has('now')){X.z=X.ze;X.v=0;}
 renderAll();
 }
//#use initGo
 if(XR.last&&XR.on)[XR.main,XR.foot].forEach((P,i)=>{P.last=XR.last[i];});
}
Promise.resolve().then(()=>{if(!LOAD.gone)LOAD.t=setTimeout(init,40);});
//#use ARR
return{
 inputs:()=>XR.ctrls.map(c=>c.src),
 caption:xrCaption,
 recenter:xrRecenterAsk,
 panels:()=>(XR.main&&XR.foot?{main:XR.main,foot:XR.foot}:null),
 xrPose:()=>(XR.on?{rp:GL.rig.position.clone(),rq:GL.rig.quaternion.clone(),off:XR.globeOff.clone(),s:XR.size,held:XR.ctrls.map(c=>(c.grab?c.grab.target:'')).join(' '),
 pp:XR.panelGroup.position.clone(),pr:yawOf(XR.panelGroup.quaternion,XR.panelGroup.rotation.y),rot:XR.rot.clone(),pq:XR.panelGroup.quaternion.clone()}:null),
 collab:{
 APP,scene:()=>(LOAD.done?GL.scene:null),state:collabState,apply:v=>{SFXQ.quiet++;try{return collabApply(v);}finally{SFXQ.quiet--;}},view:collabView,setView:collabSetView,
 hover:i=>{const c=XR.ctrls[i];return c&&c.hover?c.ray.scale.z:0;},
 panel(p,yaw,q){xrPanelPose(p,yaw,q);},
 place(o,s,q){XR.globeOff.fromArray(o);XR.size=s;xrSceneRot(q);},
 },
 arrange:ARR_API,
 info:{
 v:1,
 chapters:()=>CH,
 end:()=>T_END,
 chapterEnds:()=>CH.map(c=>narrT(c.b)),
 camera:()=>GL.camera,
 building:()=>!!(GL.jobPend===true||(typeof PRIME!=='undefined'&&PRIME.q.length)),
 inXR:()=>!!XR.on,
 stories:()=>!!XR.stories,
 inStory:()=>!!XR.inStory,
 },
 openStories(inStory){const k=typeof xrHomeOK!=='function'||xrHomeOK();XR.stories=k;XR.inStory=!k||!!inStory;return!!XR.stories;},
 peek:src=>eval(src),
 dispose(){
 LOAD.gone=true;clearTimeout(LOAD.t);ASK.q.length=0;askEnd();SEND.draw.length=0;SEND.seen.clear();if(SEND.rt)SEND.rt.dispose();if(SEND.put){SEND.put.geometry.dispose();SEND.put.material.dispose();}SEND.rt=SEND.put=null;clearTimeout(xrMsg.t);
 if(PACE.ch){PACE.ch.port1.onmessage=null;PACE.ch.port1.close();PACE.ch=null;}btnHold(true);
 for(const w of[XR.warmed,XR.warmed2])if(w)w.traverse(o=>{if(o.geometry)o.geometry.dispose();if(w===XR.warmed2&&o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});
 if(GL.mo)GL.mo.disconnect();
 LENS.dispose();
 if(ZPANEL.el)ZPANEL.el.remove();
 if(XR.session)XR.session.removeEventListener('visibilitychange',xrVisibility);
 if(GL.scene)GL.scene.traverse(o=>{
 if(o.geometry)o.geometry.dispose();
 if(o.material)[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value&&u.value.isTexture)u.value.dispose();m.dispose();});
 });
 if(FORMS.dispose)FORMS.dispose();
 },
};
}));
