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
 land:{w:1024,h:512,proj:'equirect',rle:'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'},
 patch:{w:512,h:512,km:3,proj:'aeqd',rle:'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'},
};
function geoMask(m){
 const b=atob(m.rle),out=new Uint8Array(m.w*m.h);
 let o=0,v=0,sh=1;
 for(let i=0;i<b.length;i++){
 const c=b.charCodeAt(i);
 v+=(c&127)*sh;
 if(c&128){sh*=128;continue;}
 const n=Math.floor(v/4),x=v%4;
 if(x)out.fill(x,o,o+n);
 o+=n;v=0;sh=1;
 }
 return out;
}
function geoLocal(lat,lon){
 const Rk=ZF('size_earth')/2000,d=Math.PI/180,p0=GEO.ref[0]*d,p=lat*d,dl=(lon-GEO.ref[1])*d;
 const c=Math.acos(Math.max(-1,Math.min(1,Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(dl))));
 const k=c<1e-12?1:c/Math.sin(c);
 return[Rk*k*Math.cos(p)*Math.sin(dl),Rk*k*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(dl))];
}
function geoLatLon(e,n){
 const Rk=ZF('size_earth')/2000,d=Math.PI/180,p0=GEO.ref[0]*d,c=Math.hypot(e,n)/Rk;
 if(c<1e-12)return[GEO.ref[0],GEO.ref[1]];
 const p=Math.asin(Math.cos(c)*Math.sin(p0)+n*Math.sin(c)*Math.cos(p0)/(c*Rk));
 const l=Math.atan2(e*Math.sin(c),c*Rk*Math.cos(p0)*Math.cos(c)-n*Math.sin(p0)*Math.sin(c));
 return[p/d,GEO.ref[1]+l/d];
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
const diveFiles=sets=>[...new Set(['places'].concat(DIVE_CHAIN.flatMap(k=>sets[k].files||[])))];
function diveGround(){
 PL.setGround(FORMS.anchor('ground'));
 if(DIVE.bg)return;
 const g=new THREE.SphereGeometry(DIVE.far,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};
 const m=DIVE.bg=new THREE.Mesh(g,D3.mat('haze',{geo:g}));
 m.name='d3:back';m.frustumCulled=false;m.renderOrder=1000;DIVE.root.add(m);
}
const DIVE_TURN={end:Infinity},diveLate=()=>performance.now()>=DIVE_TURN.end;
function diveGo(run){let r;do{r=run.next();if(r.done)return r;}while(!diveLate());return null;}
function*diveOf(v){return v&&typeof v.next==='function'?yield*v:v;}
function*diveMats(name,make){const M=[];for(let l=0;l<FORMS.levels(name);l++){M.push(make(l));yield;}return l=>M[l];}
function diveBuild(K,k){
 const s=DIVE.sets[k];if(!s.build)return false;
 if(!s.run){const b=s.build(K,DIVE.F[k]);if(!b||typeof b.next!=='function')return b===true;s.run=b;}
 if(!diveGo(s.run))return true;
 s.run=null;return false;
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
const DIVE_AKEY=DIVE_CHAIN.map(k=>k+'_a');
function diveApply(Z,t,S,o={}){
 const sets=DIVE.sets,root=DIVE.root,U=D3.u,P=DIVE.seat,G=DIVE.light,e=G.eye,xr=!!o.xr;
 DIVE.z=Z;S.dz=Z;DIVE.xr=DIVE.sur.on=xr;DIVE.ar=!!(xr&&o.ar);
 if(xr){
 DIVE.E=Math.atan2(P.below,P.ahead)*180/Math.PI;DIVE.az=0;
 root.quaternion.identity();
 _dvs.set(0,P.below/P.m,P.ahead/P.m);
 }else{
 const E=Math.max(5,Math.min(90,diveTilt(Z)+(o.dE||0)))*Math.PI/180,az=(diveAz(Z)+(o.az||0))*Math.PI/180;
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
 root.quaternion.setFromRotationMatrix(_dvm).multiply(_dvq.setFromAxisAngle(_dva,az));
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
 for(let i=0;i<DIVE_CHAIN.length;i++){
 const s=sets[DIVE_CHAIN[i]],sc=Math.pow(10,s.L-Z),on=diveOn(i,Z);
 s.group.visible=on;
 s.group.scale.setScalar(sc);
 S[DIVE_AKEY[i]]=on?1:0;
 s.f=sc;
 if(s.mats)divePx(s,sc);
 if(on)s.update(S,t);
 }
}
const diveDrawn=Z=>DIVE_CHAIN.filter((k,i)=>diveOn(i,Z));
function dive3Ab(name,dflt){return typeof HOST==='undefined'||!HOST.bench||!HOST.bench.ab?dflt:HOST.bench.ab('dive3.'+name,dflt);}
const DIVE_PARTS=['blanket','inner','cells','back'];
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
 if(DIVE.bg&&l.indexOf(',back,')>=0)DIVE.bg.visible=false;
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
rim:{step:5,skin:[6000,6066,6127,6182,6232,6277,6316,6350,6378,6400,6417,6431,6446,6463,6487,6519,6564,6623,6700,6796,6901,7006,7098,7168,7204,7195,7131,7000,6798,6547,6272,6003,5765,5587,5486,5440,5416,5389,5357,5323,5292,5266,5247,5236,5231,5232,5237,5246,5262,5288,5336,5420,5547,5689,5812,5887,5917,5910,5875,5821,5758,5694,5638,5600,5586,5594,5622,5666,5722,5787,5857,5930],fat:[5200,5258,5307,5348,5384,5414,5439,5462,5482,5500,5518,5537,5558,5583,5612,5647,5689,5740,5800,5870,5944,6018,6084,6137,6172,6181,6159,6100,6001,5874,5731,5586,5454,5348,5278,5233,5202,5172,5142,5114,5089,5068,5053,5044,5042,5043,5048,5057,5071,5094,5137,5218,5341,5476,5581,5625,5611,5552,5458,5342,5217,5093,4984,4900,4852,4836,4848,4882,4933,4995,5064,5134],muscle:[4300,4336,4372,4408,4444,4479,4512,4544,4573,4600,4623,4644,4664,4683,4702,4723,4745,4771,4800,4834,4869,4903,4932,4953,4964,4961,4940,4900,4838,4758,4667,4569,4472,4381,4301,4239,4200,4187,4191,4200,4203,4202,4200,4199,4199,4200,4200,4200,4200,4200,4199,4200,4202,4202,4200,4193,4181,4167,4152,4136,4122,4110,4102,4100,4104,4114,4129,4149,4174,4202,4232,4265],lining:[3500,3538,3578,3618,3658,3695,3729,3759,3783,3800,3809,3811,3807,3797,3783,3765,3745,3723,3700,3678,3656,3637,3620,3606,3597,3592,3593,3600,3614,3634,3657,3684,3711,3738,3763,3784,3800,3810,3815,3815,3813,3809,3804,3800,3798,3800,3806,3814,3823,3831,3837,3839,3834,3822,3800,3767,3726,3678,3626,3574,3522,3474,3433,3400,3378,3367,3365,3371,3386,3407,3433,3465]},
lob:{seed:1,get seeds(){return FORMS.table('places.lob.seeds');},get corners(){return FORMS.table('places.lob.corners');},get plans(){return FORMS.table('places.lob.plans');},get vessels(){return FORMS.table('places.lob.vessels');},get veins(){return FORMS.table('places.lob.veins');},get lines(){return FORMS.table('places.lob.lines');},get links(){return FORMS.table('places.lob.links');},get cells(){return FORMS.table('places.lob.cells');}},
world:{get danube(){return FORMS.table('places.world.danube');},get ring(){return FORMS.table('places.world.ring');},quay:[-1790,109.4,-1787.7,105.9,-1736,29.2,-1683.7,-52,-1627.8,-136.5,-1560,-206.6,-1491.6,-241.3,-1427.3,-257.7,-1368.4,-271.5,-1309.8,-286.7,-1252.2,-300.7,-1199.4,-317.6,-1149.1,-340.9,-1097.7,-369.4,-1044.4,-399.5,-991.3,-427.6,-940.6,-454.9,-891.6,-485.6,-830.9,-534.2,-807.9,-554.9],get canal(){return FORMS.table('places.world.canal');},avenue:[26.6,166.8,3637,-1932.2],get town(){return FORMS.table('places.world.town');}},
thread:{s0:-327,get p(){return FORMS.table('places.thread.p');},spools:[{"at":[21.465,-0.3698,2.3726],"q":[0.174541,-0.3984275,0.6288216,0.6444955],"s0":50,"s1":197,"back":false},{"at":[-40.3776,-16.3331,3.9728],"q":[-0.4373565,-0.6002255,-0.2239339,0.6311119],"s0":-267,"s1":-120,"back":true}],crystal:{"pdb":"1KX5","centre":[46.2115,91.7569,6.2597],"axis":[-0.1197836,0.1206463,0.9854422],"radius":41.6389,"letters":147},reader:{"at":[-15,6.5,-9],"from":197,"letters":86,"minBend":17,"s":[283,321],"middle":302,"dir":[-0.927969,-0.232117,-0.291538]}},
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
 const rim=(layer,bearing)=>{
 const R=DATA().rim,T=R[layer],n=T.length,x=(((bearing%360)+360)%360)/R.step,i=floor(x),t=x-i,p=k=>T[(i+k+n)%n]/100,a=p(-1),b=p(0),c=p(1),d=p(2);
 return b+t*(c-a)/2+t*t*(a-2.5*b+2*c-d/2)+t*t*t*(1.5*(b-c)+(d-a)/2);
 };
 const ARCH=[290,45,5,8],arch=bearing=>rim('muscle',bearing)+ARCH[2]+(ARCH[3]-ARCH[2])*clamp((((bearing-ARCH[0])%360+360)%360)/115,0,1);
 const body={
 ah,Fo:FO,C,Rd:RD,lobule0:FO,blanketTop:-0.125,unit:UB,O,
 dome:{r:RD,exact:0.032,ease:0.050,top:0.0917},
 wall:{skin:2,fatUpper:7,sheet:0.5,fatLower:4.5,sheath:0.8,muscle:9.2,deepFat:2.5,lining:0.5},
 stations:STATIONS,exponent,skin,rim,arch,low:r=>5+0.15*(r-38),stands:[290,155],archSpan:[290,45],archOval:[15,8],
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
 if(m.col){const c=await part(m.col),o=c.data;if(m.alpha){const a=(await part(m.alpha)).data;for(let j=0;j<o.length;j+=4)o[j+3]=a[j];}keep(c,'col');}
 }
 give({name,buf,head,pics},own);
 }catch(e){give({name,err:String(e&&e.message||e)});}
 }
 }
 const unzip=b=>{const h=new Uint8Array(b,0,2);return h[0]===0x1f&&h[1]===0x8b?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;};
 function load(names){
 const mine=turn,want=names.filter(f=>!files[f]);for(const f of want){files[f]={name:f,buf:null};waiting++;}
 const left=new Set(want),here=()=>{for(const f of left)byHand(files[f]);left.clear();};
 if(want.length&&!away(unpack,want.map(f=>{const u=pkgUrl('data/'+f+'.bin');return[f,typeof location==='undefined'?u:new URL(u,location.href).href];}),v=>{
 if(mine!==turn||!left.delete(v.name))return;const e=files[v.name];if(v.err){byHand(e);return;}
 e.buf=v.buf;e.head=v.head;e.pics=v.pics;jobs.push(()=>open(e));waiting--;
 },()=>{if(mine===turn)here();}))here();
 return done;
 }
 function byHand(e){
 const mine=turn,f=e.name;
 fetch(pkgUrl('data/'+f+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip)
 .then(b=>{if(mine!==turn)return;e.buf=b;jobs.push(()=>open(e));waiting--;}).catch(x=>{if(mine!==turn)return;failed=failed||new Error(`data/${f}.bin: ${x.message}`);waiting--;});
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
 for(const k in h.meshes){const L=[];once(meshes,k,L);h.meshes[k].forEach((l,i)=>jobs.push(()=>{L[i]=geoOf(k+' '+i,l,view);}));}
 for(const k in h.crowds){const c=h.crowds[k],A=c.arrays;once(crowds,k,{of:c.of,n:c.n,pos:view(A.iPos),quat:view(A.iQuat),tint:view(A.iTint),win:view(A.iWin),geos:[]});}
 if(e.pics){for(const k in e.pics){const p=e.pics[k],put=(q,name,colour)=>jobs.push(()=>{texs[name]=texOf(new THREE.DataTexture(new Uint8Array(q.buf),q.w,q.h,THREE.RGBAFormat),name,colour,h.maps[k]);});if(p.nrm)put(p.nrm,k+'.nrm',false);if(p.col)put(p.col,k,true);}e.pics=null;return;}
 for(const k in h.maps){const m=h.maps[k],part=a=>createImageBitmap(new Blob([new Uint8Array(e.buf,base+a[0],a[1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});picture(k,m,part);}
 }
 function geoOf(name,l,view){
 const g=new THREE.BufferGeometry();g.name=name;
 for(const k in l.arrays)if(ATTR[k]){const a=view(l.arrays[k]);g.setAttribute(k,new THREE.BufferAttribute(a,ATTR[k][0],!!ATTR[k][1]&&!(a instanceof Float32Array)));}
 g.setIndex(new THREE.BufferAttribute(view(l.arrays.index),1));const b=l.box;
 g.userData={box:b,thickMax:l.thickMax||1,tris:l.tris,leave:l.arrays.leave?view(l.arrays.leave):null};
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(b[0][0]+b[1][0]/2,b[0][1]+b[1][1]/2,b[0][2]+b[1][2]/2),Math.hypot(b[1][0],b[1][1],b[1][2])/2);
 return g;
 }
 function picture(name,m,part){
 const mine=turn,want=[m.col,m.alpha,m.nrm].map(a=>(a?part(a).then(b=>{if(mine===turn)open_.add(b);else shut(b);return b;}):null));waiting++;
 Promise.all(want).then(([col,alpha,nrm])=>{
 if(mine!==turn)return;waiting--;if(nrm)jobs.push(()=>{texs[name+'.nrm']=texOf(new THREE.Texture(nrm),name+'.nrm',false,m);});
 if(!col)return;if(!alpha){jobs.push(()=>{texs[name]=texOf(new THREE.Texture(col),name,true,m);});return;}
 const w=col.width,h=col.height,out=new Uint8Array(4*w*h),ctx=b=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,w,h);shut(b);return x;};
 let A=null,B=null,y=0;jobs.push(()=>{A=ctx(col);},()=>{B=ctx(alpha);},ms=>{
 const t0=performance.now();while(y<h&&performance.now()-t0<ms){const r=Math.min(16,h-y),a=A.getImageData(0,y,w,r).data,b=B.getImageData(0,y,w,r).data,o=4*w*y;for(let i=0;i<4*w*r;i+=4){out[o+i]=a[i];out[o+i+1]=a[i+1];out[o+i+2]=a[i+2];out[o+i+3]=b[i];}y+=r;}
 if(y<h)return false;texs[name]=texOf(new THREE.DataTexture(out,w,h,THREE.RGBAFormat),name,true,m);return true;
 });
 }).catch(x=>{if(mine!==turn)return;failed=failed||new Error(`the picture '${name}': ${x.message}`);waiting--;});
 }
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
 D3.melt(o.material,old?Infinity:here,old?here:-Infinity,w);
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
 const L=get('mesh',meshes,c.of),P=pxOf(c.of,L.length),last=L.length-1,from=P[last]*SMALL,W=c.win,start=(i,l)=>(l===last?W[2*i]:px0?Math.min(W[2*i],Math.log10(px0(i)/P[l])):W[2*i]-Math.log10(P[l]/from)),out=[];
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
 function swarm(name,mat,px0){
 const c=get('crowd',crowds,name),S=copies(name,c,px0),last=S.length-1,G=new THREE.Group(),own=each(S,mat),M=S.map((g,i)=>{const m=own(i);if(!(m.defines&&m.defines.D3_CROWD)){m.defines=Object.assign(m.defines||{},{D3_CROWD:1});m.needsUpdate=true;}if(i<last)grown(m);const o=solo(g,m,`${name} ${i}`);o.renderOrder=.01*(last-i);G.add(o);return o;});
 G.name=name;G.draws=G.tris=0;
 G.at=Z=>{
 let all=0;const w=D3.meltW(Z);G.draws=G.tris=0;
 for(let i=0;i<=last;i++){const g=S[i],u=g.userData,n=Z<=u.top?under(u.win,u.n,Z+w,2,1):0;g.instanceCount=n;if(n)D3.melting(M[i].material,n>under(u.win,u.n,Z,2,1)||(i<last&&under(u.ins,u.n,Z+w,1,0)>under(u.ins,u.n,Z,1,0)));M[i].visible=n>0;if(n){G.draws++;G.tris+=n*u.tris;all+=n;}}
 return all;
 };
 return G;
 }
 function dispose(){for(const end of[...crew])end();turn++;waiting=0;failed=null;jobs.length=0;for(const k in texs){texs[k].dispose();delete texs[k];}for(const b of[...open_])shut(b);for(const all of[files,meshes,crowds,anchors,stats,tables])for(const k in all)delete all[k];}
 return{
 load,geo,table,levels:name=>(crowds[name]?get('mesh',meshes,crowds[name].of):get('mesh',meshes,name)).length,figure,swarm,trim,dispose,away,sort:(name,px0)=>sorted(name,get('crowd',crowds,name),px0),crowd:name=>get('crowd',crowds,name),tex:name=>get('picture',texs,name),anchor:name=>(anchors[name]?anchors[name].v:null),stats:name=>stats[name]||{},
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
 {Z:4.6,key:['#ffa876',2.7,303,9,0],fill:['#6c7ab4',1.55],bounce:['#5c4a3c',0.80],med:'#34365a',top:'#28305e',haze:.02,exp:1.0,ap:.15,fh:0,lamps:1,sky:['#98a4e4',.7],rim:['#f0a890',.24],thru:['#ff9a5c',1.0],strip:[60,25,.55],soft:.15},
 {Z:3.6,key:['#ffbd8c',2.9,288,17,0],fill:['#7a8cbc',1.36],bounce:['#6a5238',0.74],med:'#776c84',top:'#55699c',haze:.02,exp:.84,ap:.25,fh:0,lamps:.5,sky:['#a8b4e4',.7],rim:['#ffc09a',.22],thru:['#ffc070',1.4],strip:[60,30,.50],soft:.15},
 {Z:2.6,key:['#ffdeb8',2.9,270,32,0],fill:['#7f9ccc',1.18],bounce:['#6b5f33',0.61],med:'#bdb2a6',top:'#5b92d4',haze:.02,exp:.58,ap:.30,fh:0,lamps:0,sky:['#c4d4f0',.8],rim:['#dfe6ff',.15],thru:['#dcee6c',1.8],strip:[60,35,.50],soft:.18},
 {Z:-.5,key:['#ffdeb8',2.9,270,32,0],fill:['#7f9ccc',1.18],bounce:['#5c3a2c',0.65],med:'#bdb2a6',top:'#5b92d4',haze:.02,exp:.58,ap:.55,fh:0,lamps:0,sky:['#c4d4f0',.9],rim:['#dfe6ff',.15],thru:['#ff7a40',1.6],strip:[55,35,.50],soft:.20},
 {Z:-1.2,key:['#ffdcb8',2.8,270,36,0],fill:['#8286b0',1.04],bounce:['#7a2c22',0.77],med:'#3a1616',top:'#2a0d12',haze:.05,exp:.60,ap:.60,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b8b4ff',.14],thru:['#ff5a38',1.4],strip:[50,35,.45],soft:.20},
 {Z:-2.5,key:['#ffe2c4',2.8,300,46,1],fill:['#9a88ac',0.99],bounce:['#6a1c20',0.88],med:'#3b141c',top:'#2a0d16',haze:.07,exp:.60,ap:.55,fh:.4,lamps:0,sky:['#cfdcff',1.1],rim:['#b0a8ff',.14],thru:['#ff5440',1.3],strip:[50,35,.45],soft:.20},
 {Z:-4.0,key:['#ffe6cf',2.7,300,46,1],fill:['#9894b8',0.99],bounce:['#6a2c2c',0.85],med:'#3a1a28',top:'#26101e',haze:.08,exp:.60,ap:.65,fh:.4,lamps:0,sky:['#cfe0ff',1.1],rim:['#b0b0ff',.15],thru:['#ff6a50',1.3],strip:[50,35,.45],soft:.22},
 {Z:-5.0,key:['#ffe0b8',2.7,300,46,1],fill:['#8cb0b0',1.02],bounce:['#7a4428',1.04],med:'#22302e',top:'#141f22',haze:.08,exp:.60,ap:.75,fh:.4,lamps:0,sky:['#c8f0f0',1.0],rim:['#98dcd8',.14],thru:['#ff9440',1.3],strip:[50,35,.45],soft:.25},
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
 const CLOSE=[[-.35,.8*FAR,FAR],[-.7,3.5,5.5],[-1.05,3.3,4.9],[-1.2,3.3,4.9],[-1.5,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,8,14]];
 const EDGE=[[-.35,.8*FAR,FAR],[-.7,5.5,6],[-1.2,4.9,5.4],[-1.5,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,14,16.5]],AIR=400;
 const v2=(x,y)=>({value:new THREE.Vector2(x,y)}),v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)}),v1=x=>({value:x});
 const w1=w=>1/(1+w),wn=w=>w/(1+w);
 const u={
 uKey:v3(-.85,.53,0),uKeyC:v3(1,1,1),uFillA:v3(.2,.2,.2),uFillB:v3(0,0,0),uSky:v3(1,1,1),uRim:v3(0,0,0),uThruC:v3(1,1,1),
 uWrap:v2(1,0),uWrapA:v3(...WRAP.map(w1)),uWrapB:v3(...WRAP.map(wn)),uStrip:v4(1,0,0,.5),uExp:v1(1),uLamps:v1(0),
 uPlane:v1(PLANE),uCut:v1(PLANE),uLid:v1(PLANE),uTide:v1(PLANE),uZ:v1(7.3),uT:v1(0),uSeat:v3(...SEAT),uHaze:v4(0,3.859,FAR,1),uClose:v2(.8*FAR,FAR),uEdge:v4(1,0,0,AIR),
 uMed:v4(0,0,0,0),uTop:v3(0,0,0),uFin:v1(1),uFarD:v1(50/49.95),uNearD:v1(2.5/49.95),uGrain:v1(null),uNoise:v1(null),uCI:v1(null),uRootW:v1(null),
 uSwapW:v1(.015),
 uPx:v1(400),uTime:v1(0),
 };
 u.uCI.value=new THREE.Matrix4();u.uRootW.value=new THREE.Matrix4();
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
 const M=new Float64Array(WIDE),M2=new Float64Array(WIDE),NONE={};
 let turned=0,seatPx=0;
 const BAND=new THREE.Vector2();
 function zone(T,Z,v){
 let i=0;while(i<T.length-1&&Z<T[i+1][0])i++;
 const a=T[i],c=T[Math.min(i+1,T.length-1)],k=a===c||Z>=a[0]?0:step3((a[0]-Z)/(a[0]-c[0]));
 return v.set(a[1]*Math.pow(c[1]/a[1],k),a[2]*Math.pow(c[2]/a[2],k));
 }
 const mul=(v,r,c,k)=>v.set(r[c]*k,r[c+1]*k,r[c+2]*k);
 function apply(Z,t,o){
 o=o||NONE;
 const r=row(Z,M),x=r[COL.exp],ar=!!(o.xr&&o.ar),root=o.root;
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
 u.uMed.value.set(r[COL.med],r[COL.med+1],r[COL.med+2],ar?1:0);u.uTop.value.set(r[COL.top],r[COL.top+1],r[COL.top+2]);
 if(o.xr)u.uSeat.value.set(SEAT[0],SEAT[1],SEAT[2]);
 else u.uSeat.value.set(0,0,1).transformDirection(u.uCI.value).multiplyScalar(PAGE);
 if(o.eye)u.uSeat.value.set(o.eye[0],o.eye[1],o.eye[2]);
 const off=u.uSeat.value.length();
 seatPx=370*off;
 u.uHaze.value.set(r[COL.haze],off,FAR,step3((Z-.95)/.35));
 if(ar)u.uClose.value.set(1e3,2e3);else zone(CLOSE,Z,u.uClose.value);
 zone(EDGE,Z,BAND);
 {const d=1/(BAND.y*BAND.y-BAND.x*BAND.x);u.uEdge.value.set(ar?BAND.y*BAND.y*d:1,ar?d:0,step3((-.35-Z)/.15),AIR);}
 const s=PL.slab(Z);
 u.uPlane.value=PLANE;u.uCut.value=s.cut;u.uLid.value=s.lid;u.uTide.value=s.tide;
 u.uFin.value=o.linear?0:1;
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
uniform highp mat4 uCI, uRootW;
uniform highp vec3 uKey, uKeyC, uFillA, uFillB, uSky, uRim, uThruC, uWrapA, uWrapB, uSeat, uBox0, uBox1, uFoot, uTop, uRod;
uniform highp vec4 uMed, uStrip, uHaze, uEdge, uGround, uCap, uCapL;
uniform highp vec2 uWrap, uClose, uHollow;
uniform highp float uFin, uFarD, uNearD, uExp, uLamps, uPlane, uCut, uLid, uTide, uZ, uT, uShare, uGone, uScale, uField, uThickMax, uBorn, uMorph, uGrainK, uGrainA, uCapK, uPx, uSwapW;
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
vec3 d3Far(vec3 e) { return d3Look(normalize(e)); }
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
 const PULL=SHUT+`
vec3 d3Pull(vec3 p) {
vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0), r = dot(p, p);
float air = smoothstep(0.5 * uEdge.w, uEdge.w, d), h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
h = 1.0 - (1.0 - h) * (1.0 - air) * (1.0 - uEdge.z * d3Shut(r));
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
float d3Relief(float r) { return 1.0 - smoothstep(0.8 * uField, uField, r); }
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }
vec3 d3Turn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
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
vec3 p = d3Place(position), n = d3Oct(aN), t = d3Tan(n, aBake.w);
#ifdef D3_MORPH
float mo = uMorph;
#ifdef D3_GROWN
mo *= smoothstep(0.0, 0.2, iWin.x - uZ);
#endif
p = mix(d3Place(aFrom), p, mo); n = normalize(mix(d3Oct(aFromN), n, mo) + vec3(1e-5));
#endif
vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, 1.0); vUv = aUv * D3_UVK;
vKind = aKind * D3_KINDK * vec4(1.0, 1.0 / 255.0, 1.0, 1.0 / 255.0);
vec4 at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0); float b = uBorn, on = 1.0; vec2 melt = uSwap.xy;
#ifdef D3_CROWD
at = iPos; q = iQuat; vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
on = step(uZ, iWin.x) * step(iWin.y - uSwapW, uZ);
melt.y = max(melt.y, (iWin.y - uZ) / uSwapW);
#ifdef D3_GROWN
melt.x = min(melt.x, (iWin.x - uZ) / uSwapW);
#else
b *= smoothstep(0.0, 0.3, iWin.x - uZ);
#endif
#endif
vMelt = min(2.0 * melt.x, 2.0 - 2.0 * melt.y);

{ vec3 f = 1.0 / (1.0 - 0.9 * (1.0 - vBake.x) * min(vCol.rgb, vec3(0.9))); float g = dot(f, vec3(0.3, 0.5, 0.2)); vBake.x *= g; vCol.rgb *= f / g; }
#ifdef D3_MOVE
d3Move(p, n, at, q);
#endif
vL = p;
vec3 eye = (uCI * vec4(cameraPosition, 1.0)).xyz;
#ifdef D3_RIDE

vec3 r = at.xyz + d3Turn(q, p) * at.w, m = d3Turn(q, n), tv = d3Turn(q, t);
float sc = uScale * at.w, k = b * d3Relief(length(r.xz) * uScale); mat3 A = mat3(1.0, 0.0, 0.0, 0.0, -1.0, 0.0, 0.0, 0.0, 1.0);
vP = d3Ride(r.xz, r.y * b, uScale); vN = normalize(vec3(m.x * k, m.y, m.z * k));
#else
mat3 A = mat3(uCI) * mat3(modelMatrix); float m = length(A[0]), sc = m * at.w; A /= m;
#ifdef D3_CROWD
vec3 c = (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz, o = A * d3Turn(q, p) * sc;
#else
vec3 c = (uCI * (modelMatrix * vec4(at.xyz + uFoot, 1.0))).xyz, o = A * (d3Turn(q, p) - uFoot) * sc;
#endif
b = max(b, 0.02); o.y *= b; vP = c + o; vN = A * d3Turn(q, n); vN = normalize(vec3(vN.x * b, vN.y, vN.z * b));
vec3 tv = A * d3Turn(q, t);
#endif
vCol.rgb = mix(uGround.rgb, vCol.rgb, mix(1.0, b, uGround.w));
#ifdef D3_PULL
vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
d3Haze(vP, distance(vP, uSeat));
#endif
#ifndef D3_HPX
{ vec3 e = vP - uSeat; vFar = vec4(d3Far(e), length(e)); }
#endif
vV = eye - vP;
vec4 qi = vec4(-q.xyz, q.w); vLV = d3Turn(qi, vV * A) / sc;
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
vGA = A * d3Turn(q, g1) * ga; vGB = A * d3Turn(q, vGx.x < 0.5 ? vec3(0.0, 0.0, 1.0) : vGx.x < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)) * ga;
#endif
#endif
gl_Position = on > 0.5 ? projectionMatrix * (viewMatrix * (uRootW * vec4(vP, 1.0))) : vec4(2.0, 2.0, 2.0, 1.0);


gl_Position.z += projectionMatrix[3][2] * (0.006 * (1.0 - step(1.0, melt.x)) - uSwap.z * clamp(10.0 * melt.y - 4.0, 0.0, 1.0)) * on;
}
`;
 const VBACK=`
void main() {
vP = normalize(position) * uHaze.z; vHz = vec2(0.0, 1.0); vFar = vec4(0.0); vV = vP - uSeat; vL = vP; vLV = vP; vN = vP; vCol = vec4(0.0); vBake = vCol; vKind = vCol; vUv = vec2(0.0);
vec4 g = projectionMatrix * (viewMatrix * (uRootW * vec4(vP, 1.0)));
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
vP = (uCI * (modelMatrix * vec4(p, 1.0))).xyz;
#ifdef D3_PULL
vP = d3Pull(vP);
#endif
#ifdef D3_HAZEV
d3Haze(vP, distance(vP, uSeat));
#endif
vV = (uCI * vec4(cameraPosition, 1.0)).xyz - vP;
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
 soft:'  if (m < 1.0) gl_FragColor.a = clamp(m, 0.0, 1.0);',
 blend:'  if (vMelt < 1.0) gl_FragColor *= clamp(vMelt, 0.0, 1.0);',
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
#ifdef D3_PLANE
d3Cov = d3Edge(uPlane - vP.y);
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
#ifdef D3_SOFT
float m = vMelt * gl_FragColor.a;
#else
float m = vMelt;
#endif
${MELT.soft}
#ifdef D3_SOFT
gl_FragColor.a *= d3Cov;
#endif
#endif
}
`;
 const FBACK='void main() { vec3 c = d3Far(vV); if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }\n';
 const FLAMP='void main() { vec2 q = gl_PointCoord - 0.5; float a = max(1.0 - 4.0 * dot(q, q), 0.0); gl_FragColor = vec4(vCol.rgb * (a * (a + (1.0 - a) * uFin)), 0.0); }\n';
 const B_CAP='if (d3Cut > 0.5) d3Face(s, L); s.alb = mix(s.alb, uCapL.rgb, 0.8 * d3Rim());';
 const bodyOf=(fam,d)=>{
 const b=[];
 if(fam==='water'&&d.D3_ARRAY!==undefined)b.push('vec2 w = L.xz * uGrainK, a = texture(uGrain, vec3(w + uT * vec2(0.013, 0.021), 4.0)).xy + texture(uGrain, vec3(w.yx * 1.63 - uT * vec2(0.017, 0.011), 4.0)).xy - 1.0; s.N = normalize(s.N - uGrainA * vec3(a.x, 0.0, a.y));');
 else if(d.D3_GRAIN!==undefined)b.push(fam==='lacquer'?'':fam==='leaf'?'s.alb *= 0.62 + 0.76 * d3G.z;':'s.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;');
 if(d.D3_CAP!==undefined)b.push(B_CAP);
 return`void d3Body(inout Surf s, vec3 L) { ${b.join(' ')} }\n`;
 };
 const FAM={
 dry:{text:DRY,out:'d3FinO(d3Dry(s))',lim:[130,2],def:['D3_NOV']},
 gloss:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[177,2]},
 leaf:{text:LEAF,out:'d3FinO(d3Leaf(s))',lim:[105,1],half:true,def:['D3_NOV']},
 wet:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[237,2],def:['D3_THIN','D3_STRIP']},
 lacquer:{text:LIGHT,out:'d3FinO(d3Light(s, V))',lim:[197,1],def:['D3_STRIP','D3_TWO']},
 water:{text:WATER,out:'d3FinO(d3Water(s, V))',lim:[160,2]},
 glass:{text:FINA+GLASS+'vec4 d3See(Surf s, vec3 V) { vec4 g = d3Glass(s, V); return d3Fin(g.rgb, g.a); }\n',out:'d3See(s, V)',lim:[105,1]},
 haze:{lim:[68,0]},
 lamp:{lim:[15,0]},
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
 if(cut==='ride')is('D3_RIDE');
 if(cut==='plane')is('D3_PLANE');
 if(o.leave)is('D3_LEAVE');
 if(cap)is('D3_CAP');
 const blend=fam==='glass'||fam==='lamp',smooth=!blend&&(cap||cut==='plane'||!!o.leave||!!o.soft);
 if(cap||cut==='plane'||o.leave)is('D3_CUTS');
 if(blend)is('D3_BLEND');else if(smooth)is('D3_SOFT');
 if(o.pull)is('D3_PULL');else if(o.haze==='pixel'&&fam!=='lamp')is('D3_HPX');else is('D3_HAZEV');
 d.D3_KINDK=byte(A.aKind);d.D3_UVK=A.aUv&&A.aUv.normalized===false?'1.0 / 65535.0':'1.0';
 const both=cap||o.side===THREE.DoubleSide||o.side==='both';
 if(both&&!cap)is('D3_BOTH');
 const gr=o.grain!==undefined&&o.grain!==null&&o.grain!==false&&!old()&&fam!=='water'&&fam!=='glass'&&F.text;
 if(gr){d.D3_GRAIN=1;if(o.grain===true)is('D3_KTILE');else d.D3_TILE=(+o.grain).toFixed(1);if(A.aUv&&(o.grainUv!==undefined?o.grainUv:o.grain===1||o.grain===2))is('D3_GUV');}
 if(inside==='own')is('D3_OWNIN');
 if(cap&&(inside==='tube'||inside==='mixed'))is('D3_TAN');
 if(cap)d.D3_CUTK=inside==='own'||inside==='rod'||inside==='ring'?'1.0':'sc';
 if(cap)d.D3_YIELD=o.under?`+ ${(1.2e-5*o.under).toFixed(7)}`:'';
 const box=(g&&g.userData.box)||[[0,0,0],[1,1,1]],flat=[box[0].x!==undefined?box[0].toArray():box[0],box[1].x!==undefined?box[1].toArray():box[1]];
 const U=Object.assign({},u,{
 uBox0:v3(...flat[0]),uBox1:v3(...flat[1]),uThickMax:v1((g&&g.userData.thickMax)||1),uFoot:v3(flat[0][0]+flat[1][0]/2,flat[0][1],flat[0][2]+flat[1][2]/2),
 uScale:v1(1),uField:v1(5),uBorn:v1(1),uMorph:v1(1),uSwap:v3(1,0,.03),uShare:v1(0),uGone:v1(1e4),uGround:v4(0,0,0,0),uGrainK:v1(3),uGrainA:v1(.5),uHollow:v2(.35,1/.35),
 uCap:v4(.8,.7,.6,.22),uCapL:v4(.82,.73,.66,.006),uCapK:v1(cap?grainOf(g):1),uRod:v3(1,0,1),
 },fam==='lamp'?{uDot:v4(.01,1.5,24,1)}:null,own);
 const head=UNI+(F.half?'precision mediump float;\n':''),moveText=t=>t.replace('D3_MOVE_TEXT',()=>tidy(o.move));
 let vs=UNI+VARY,fs=head+VARY+(d.D3_HPX?'vec2 vHz; vec4 vFar;\n':'')+CURVE;
 if(fam==='haze'){vs+=VBACK;fs+=FARC+FBACK;}
 else{
 vs+=(o.pull?PULL:'')+(d.D3_HAZEV?HAZE:'')+FARC+VERT;
 if(fam==='lamp'){vs+=CURVE+moveText(VLAMP);fs+=FLAMP;}
 else{
 vs+=moveText(VMAIN);
 fs+=(d.D3_HPX?HAZE+FARC:cap?SHUTC:'')+SURF+F.text+(cap?CAP+(inside==='own'?tidy(o.inside)+'\n':''):'')
 +FMAIN.replace('D3_LINE_TEXT',()=>(cap?LINE:'')).replace('D3_BODY_TEXT',()=>tidy(o.body)||bodyOf(fam,d)).replace('D3_INSIDE',()=>INSIDE[inside]||'').replace('D3_OUT',()=>F.out);
 }
 }
 const m=new THREE.ShaderMaterial({name:'d3-'+fam,defines:d,uniforms:U,vertexShader:vs,fragmentShader:fs});
 m.side=fam==='haze'?THREE.BackSide:both?THREE.DoubleSide:o.side===THREE.BackSide?THREE.BackSide:THREE.FrontSide;
 if(fam==='glass'||fam==='lamp'){m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=fam==='lamp'?THREE.AdditiveBlending:THREE.NormalBlending;}
 if(fam==='haze')m.depthWrite=false;
 m.toneMapped=false;
 m.userData.d3={glass:m.transparent,family:fam,cut,inside,pixelHaze:!!d.D3_HPX,leave:!!o.leave,soft:smooth};
 if(smooth)cover(m);
 return m;
 }
 function cover(m){
 m.alphaToCoverage=true;m.blending=THREE.CustomBlending;
 m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.ZeroFactor;m.blendEquationAlpha=THREE.MaxEquation;m.blendSrcAlpha=m.blendDstAlpha=THREE.OneFactor;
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
 return{f:l[0]+(k.inside?CUTLIM[k.inside]:0)+(k.cut==='plane'?10:0)+(k.pixelHaze?88:0)+(k.leave?(k.pixelHaze?14:0)+(k.inside?17:16):0),reads:k.inside?Math.max(2,l[1]):l[1]};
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
 const sat=x=>(x<0?0:x>1?1:x),soft=x=>{x=sat(x);return x*x*(3-2*x);};
 const WAVES=Array.from({length:16},(e,i)=>{const k=2.5+11*hash(i,1,5),a=.7+1.5*(hash(i,2,5)-.5),x=Math.round(k*Math.cos(a)),y=Math.round(k*Math.sin(a));return[x*2*Math.PI,y*2*Math.PI,hash(i,3,5)*6.283,1/Math.pow(Math.hypot(x,y)+1,1.1)];});
 let GL=0;
 const TILES=[
 (x,y)=>{near(x*15,y*15,15,3,.95);const g=soft((W[1]-W[0])/.3),id=W[2];near(x*9,y*9,9,23,.9);const pit=W[2]>.35?1-soft(W[0]/.2):0;GL=.28*(1-g)+.25*pit;return .5*g*(.8+.4*id)+.25*fbm(x,y,20,41,2)-.55*pit;},
 (x,y)=>{const X=x*20,Y=y*20,i=Math.floor(X),j=Math.floor(Y),a=X-i-.5,b=Y-j-.5,P=Math.PI,w=.5*Math.cos(P*a)+.3*Math.cos(P*(b+i+j)),f=.5*Math.cos(P*b)-.3*Math.cos(P*(a+i+j)),h=Math.max(w,f);GL=.1;return h+.16*(w>f?vn(x*128,y*40,1e6,9):vn(x*40,y*128,1e6,9))*(x>.02&&y>.02&&x<.98&&y<.98?1:0);},
 (x,y)=>{const q=.35*(fbm(x,y,4,51,2)-.5),r=.35*(fbm(x,y,4,57,2)-.5);let v=0,a=.55;for(let i=0,p=5;i<4;i++,p*=2){v+=a*(1-Math.abs(2*vn((x+q)*p,(y+r)*p,p,61+i)-1));a*=.5;}GL=.25*(.5-v);return v;},
 null,
 (x,y)=>{let v=0;for(const w of WAVES)v+=w[3]*Math.sin(w[0]*x+w[1]*y+w[2]);GL=0;return v;},
 (x,y)=>{near((x+.05*fbm(x,y,8,71,1))*8,y*8,8,73,.9);const g=1-W[0]*W[0]*1.3;GL=.22*(fbm(x,y,5,79,2)-.5)-.1*g;return .6*soft(g)+.5*fbm(x,y,6,83,3);},
 (x,y)=>{const m=fbm(x,y,5,91,2);near(x*30,y*30,30,97,.8);const b=W[2]>.3?soft(1-W[0]/.52):0;GL=-.12*b;return .9*m+.28*b*(.6+.6*W[2]);},
 (x,y)=>{near(x*13,y*13,13,101,.85);const r=.5+.2*W[2],k=W[0]/r,a=k<1?Math.sqrt(1-k*k)*r:0;near(x*24,y*24,24,107,.9);const l=W[0]/.5,c=l<1?Math.sqrt(1-l*l)*.27:0;GL=a>c+.12?-.1:.15;return Math.max(a,c+.12);},
 ];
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
 const WIDTH={float:1,bool:1,int:1,vec2:2,vec3:3,vec4:4,bvec2:2,bvec3:3,mat3:9,mat4:16,void:0,sampler2D:0,sampler2DArray:0};
 const EACH={abs:1,min:1,max:1,step:1,floor:1,fract:1,sign:1,mod:2,sqrt:4,inversesqrt:4,exp:4,exp2:4,log2:4,sin:4,cos:4,acos:4,asin:4,atan:4,pow:8,dFdx:1,dFdy:1,fwidth:3};
 const BUILT={gl_FragDepth:1,gl_FragCoord:4,gl_FrontFacing:1,gl_PointCoord:2,gl_FragColor:4,gl_Position:4,gl_PointSize:1,position:3,normal:3,uv:2,modelMatrix:16,viewMatrix:16,modelViewMatrix:16,projectionMatrix:16,cameraPosition:3,isOrthographic:1};
 function count(src,defs){
 const on=[],mac=Object.assign({},defs),out=[];
 for(const l of src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'').split('\n')){
 const m=l.match(/^\s*#\s*(ifdef|ifndef|else|endif|define)\s*(\w*)\s*(.*)$/);
 if(!m){if(on.every(Boolean))out.push(l);continue;}
 if(m[1]==='ifdef')on.push(mac[m[2]]!==undefined);else if(m[1]==='ifndef')on.push(mac[m[2]]===undefined);else if(m[1]==='else')on.push(!on.pop());else if(m[1]==='endif')on.pop();else if(on.every(Boolean))mac[m[2]]=m[3];
 }
 const TK=/[A-Za-z_]\w*|\d*\.?\d+(?:e[+-]?\d+)?\.?|<=|>=|==|!=|&&|\|\||\+\+|[+\-*/]=|[-+*/(){};,.<>?:=!\[\]]/g;
 const T=out.join('\n').match(TK).flatMap(t=>(mac[t]!==undefined&&/^[A-Za-z_]/.test(t)?String(mac[t]).match(TK)||[]:[t])).filter(t=>!['highp','mediump','lowp','flat','const','smooth'].includes(t));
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
 if(t==='uniform'||t==='varying'||t==='attribute'){const y=nx();do{if(pk()===',')nx();glob[nx()]=WIDTH[y];}while(pk()===',');eat(';');continue;}
 const n=nx();
 if(pk()!=='('){i--;do{if(pk()===',')nx();glob[nx()]=WIDTH[t];if(pk()==='='){nx();expr();}}while(pk()===',');eat(';');continue;}
 eat('(');env={};while(pk()!==')'){let y=nx();if(['in','out','inout'].includes(y))y=nx();if(y==='void')continue;env[nx()]=structs[y]?y:WIDTH[y];if(pk()===',')nx();}eat(')');
 if(pk()===';'){nx();continue;}
 reads=0;fns[n]={w:WIDTH[t]||0,s:structs[t]?t:null,o:0,reads:0};const o=block();fns[n].o=o;fns[n].reads=reads;
 }
 return fns.main;
 }
 function ops(m){const v=count(m.vertexShader,m.defines),f=count(m.fragmentShader.replace(MELT.soft,'').replace(MELT.blend,''),m.defines);return{v:v.o,f:f.o,reads:f.reads};}
 return{u,apply,mood,mat,melt,melting,meltW,leave,AIR,edge:Z=>{const v=new THREE.Vector2();zone(EDGE,Z,v);return v;},px,lin,ops,limit,first,prep,curve,uncurve,FAM};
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
const stS16=x=>Math.max(-32767,Math.min(32767,Math.round(x*32767)));
function stOct(n){
 const l=Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])||1,s=v=>(v<0?-1:1);
 let x=n[0]/l,y=n[1]/l;
 if(n[2]<0)[x,y]=[(1-Math.abs(y))*s(x),(1-Math.abs(x))*s(y)];
 const o=[stS16(x),stS16(y)];
 if(Math.abs(o[0])+Math.abs(o[1])===32767)o[0]+=o[0]>0?-1:1;
 return o;
}
const stUnit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};
const stCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const stDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function stTan(n,t){
 const s=n[2]<0?-1:1,k=-1/(s+n[2]),m=n[0]*n[1]*k;
 const a=Math.atan2(stDot(t,[m,s+n[1]*n[1]*k,-n[1]]),stDot(t,[1+s*n[0]*n[0]*k,s*m,-s*n[0]]));
 return Math.round(((a/(2*Math.PI))%1+1)%1*256)&255;
}
const stAll=g=>{let r;do r=g.next();while(!r.done);return r.value;};
class StMesh{
 constructor(){this.p=[];this.n=[];this.c=[];this.b=[];this.k=[];this.f=[];this.i=[];}
 v(p,n,o={}){
 this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);
 const c=o.col||[.5,.5,.5];this.c.push(c[0],c[1],c[2],o.rough===undefined? .6:o.rough);
 this.b.push(o.ao===undefined?1:o.ao,1,o.thick||0,o.axis?stTan(n,o.axis):0);this.k.push(o.cut?o.cut[0]:0,o.cut?o.cut[1]:0);this.f.push(o.part||0);
 return this.p.length/3-1;
 }
 t(a,b,c){
 const P=this.p,N=this.n,q=i=>[P[3*i],P[3*i+1],P[3*i+2]],A=q(a),B=q(b),C=q(c);
 const f=stCross([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[C[0]-A[0],C[1]-A[1],C[2]-A[2]]);
 const d=f[0]*(N[3*a]+N[3*b]+N[3*c])+f[1]*(N[3*a+1]+N[3*b+1]+N[3*c+1])+f[2]*(N[3*a+2]+N[3*b+2]+N[3*c+2]);
 if(d<0)this.i.push(a,c,b);else this.i.push(a,b,c);
 }
 rings(rows,sides,at,open=false){return stAll(this.ringing(rows,sides,at,open));}
 *ringing(rows,sides,at,open=false){
 const id=[],w=open?sides+1:sides;
 for(let j=0;j<rows;j++){if(j%2)yield;for(let i=0;i<w;i++)id.push(this.v(...at(j,i)));}
 for(let j=0;j<rows-1;j++)for(let i=0;i<sides;i++){if(!i&&j%4===3)yield;const a=j*w+i,b=j*w+(i+1)%w,c=a+w,d=b+w;this.t(id[a],id[b],id[d]);this.t(id[a],id[d],id[c]);}
 return this;
 }
 ball(...a){return stAll(this.balling(...a));}
 *balling(c,r,rows,sides,o={},turn=v=>v){
 const R=Array.isArray(r)?r:[r,r,r],u=Array.isArray(r)?null:r,s=o.inside?-1:1;
 return yield*this.ringing(rows+1,sides,(j,i)=>{
 const a=Math.PI*j/rows,b=2*Math.PI*i/sides,d=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];
 const q=turn([d[0]*R[0],d[1]*R[1],d[2]*R[2]]),n=turn(stUnit([d[0]/R[0],d[1]/R[1],d[2]/R[2]]));
 return[[c[0]+q[0],c[1]+q[1],c[2]+q[2]],n.map(x=>x*s),Object.assign({cut:u?[u*s,0]:undefined},o,typeof o.col==='function'?{col:o.col(d)}:null)];
 });
 }
 tube(pts,r,sides,o={}){
 const n=pts.length,R=typeof r==='function'?r:()=>r,T=pts.map((_,i)=>stUnit([0,1,2].map(k=>pts[Math.min(n-1,i+1)][k]-pts[Math.max(0,i-1)][k])));
 let U=stUnit(stCross(T[0],Math.abs(T[0][1])<.9?[0,1,0]:[1,0,0]));
 const rows=[],cap=3;
 for(let i=0;i<n;i++){
 U=stUnit([0,1,2].map(k=>U[k]-T[i][k]*stDot(U,T[i])));
 const V=stCross(T[i],U),q=R(n>1?i/(n-1):0),row=(off,k,along)=>rows.push({c:[0,1,2].map(j=>pts[i][j]+T[i][j]*off*q),U,V,T:T[i],q:q*k,k,along});
 if(i===0)for(let j=0;j<cap;j++){const a=Math.PI/2*j/cap;row(-Math.cos(a),Math.max(1e-3,Math.sin(a)),-Math.cos(a));}
 row(0,1,0);
 if(i===n-1)for(let j=cap-1;j>=0;j--){const a=Math.PI/2*j/cap;row(Math.cos(a),Math.max(1e-3,Math.sin(a)),Math.cos(a));}
 }
 return this.rings(rows.length,sides,(j,i)=>{
 const w=rows[j],a=2*Math.PI*i/sides,d=[0,1,2].map(k=>w.U[k]*Math.cos(a)+w.V[k]*Math.sin(a)),x=Math.sqrt(Math.max(0,1-w.along*w.along));
 return[[0,1,2].map(k=>w.c[k]+d[k]*w.q),stUnit([0,1,2].map(k=>d[k]*x+w.T[k]*w.along)),Object.assign({cut:[w.q||1e-6,0],axis:w.T},o,typeof o.col==='function'?{col:o.col(j/(rows.length-1))}:null)];
 });
 }
 prism(out,y0,y1,o={},hole=null,bottom=false){
 const n=out.length,up=[0,1,0],mid=out.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),side=o.side?Object.assign({},o,o.side):o;
 const face=(y,nn)=>{
 if(hole)for(let i=0;i<n;i++){const j=(i+1)%n,q=[out[i],out[j],hole[j],hole[i]].map(p=>this.v([p[0],y,p[1]],nn,o));this.t(q[0],q[1],q[2]);this.t(q[0],q[2],q[3]);}
 else{const c=this.v([mid[0],y,mid[1]],nn,o),q=out.map(p=>this.v([p[0],y,p[1]],nn,o));for(let i=0;i<n;i++)this.t(c,q[i],q[(i+1)%n]);}
 };
 const wall=(L,s)=>{for(let i=0;i<n;i++){const a=L[i],b=L[(i+1)%n],e=[b[0]-a[0],b[1]-a[1]];let nn=stUnit([e[1],0,-e[0]]);const m=[(a[0]+b[0])/2-mid[0],(a[1]+b[1])/2-mid[1]];if((nn[0]*m[0]+nn[2]*m[1])*s<0)nn=nn.map(x=>-x);const q=[[a,y0],[b,y0],[b,y1],[a,y1]].map(([p,y])=>this.v([p[0],y,p[1]],nn,side));this.t(q[0],q[1],q[2]);this.t(q[0],q[2],q[3]);}};
 face(y1,up);if(bottom)face(y0,[0,-1,0]);wall(out,1);if(hole)wall(hole,-1);
 return this;
 }
 geo(){return stAll(this.geoing());}
 *geoing(){
 const n=this.p.length/3,g=new THREE.BufferGeometry(),A=(name,a,k,norm)=>g.setAttribute(name,new THREE.BufferAttribute(a,k,norm));
 let tm=0;for(let i=0;i<n;i++)tm=Math.max(tm,this.b[4*i+2]);tm=tm||1;yield;
 let mx=1;for(let i=0;i<2*n;i++)mx=Math.max(mx,Math.abs(this.k[i])*1.001);yield;
 const pos=new Float32Array(3*n),nrm=new Int16Array(2*n),col=new Uint8Array(4*n),bake=new Uint8Array(4*n),kind=new Uint8Array(4*n),uv=new Uint16Array(2*n),cut=new Int16Array(2*n);
 const by=x=>Math.max(0,Math.min(255,Math.round(x*255)));
 for(let i=0;i<n;i++){
 if(i%256===255)yield;
 for(let k=0;k<3;k++){pos[3*i+k]=this.p[3*i+k]/mx;col[4*i+k]=by(Math.sqrt(Math.max(0,this.c[4*i+k])));}
 col[4*i+3]=by(this.c[4*i+3]);
 nrm.set(stOct([this.n[3*i],this.n[3*i+1],this.n[3*i+2]]),2*i);
 bake[4*i]=by(this.b[4*i]);bake[4*i+1]=255;bake[4*i+2]=by(this.b[4*i+2]/tm);bake[4*i+3]=this.b[4*i+3];
 kind[4*i]=this.f[i];cut[2*i]=stS16(this.k[2*i]/mx);cut[2*i+1]=stS16(this.k[2*i+1]/mx);
 }
 A('position',pos,3,false);A('aN',nrm,2,true);A('aCol',col,4,true);A('aBake',bake,4,true);A('aKind',kind,4,true);A('aUv',uv,2,true);A('aCut',cut,2,true);
 g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):new THREE.BufferAttribute(new Uint16Array(this.i),1));
 g.userData={box:[[0,0,0],[mx,mx,mx]],thickMax:tm,tris:this.i.length/3};
 return g;
 }
}
function*stCrowding(g,list){
 const L=list.slice().sort((a,b)=>(a.win?a.win[1]:-99)-(b.win?b.win[1]:-99)),n=L.length,i=new THREE.InstancedBufferGeometry();
 const pos=new Float32Array(4*n),quat=new Int16Array(4*n),tint=new Uint8Array(4*n),win=new Float32Array(2*n);
 yield;for(let j=0;j<n;j++){
 const c=L[j];if(j%128===127)yield;
 pos.set([c.p[0],c.p[1],c.p[2],c.s===undefined?1:c.s],4*j);quat.set((c.q||[0,0,0,1]).map(stS16),4*j);
 tint.set((c.tint||[1,1,1]).map(x=>Math.round(Math.max(0,Math.min(1,x))*255)).concat(255),4*j);win.set(c.win||[99,-99],2*j);
 }
 i.index=g.index;for(const k in g.attributes)i.setAttribute(k,g.attributes[k]);
 i.setAttribute('iPos',new THREE.InstancedBufferAttribute(pos,4));i.setAttribute('iQuat',new THREE.InstancedBufferAttribute(quat,4,true));
 i.setAttribute('iTint',new THREE.InstancedBufferAttribute(tint,4,true));i.setAttribute('iWin',new THREE.InstancedBufferAttribute(win,2));
 i.userData=Object.assign({},g.userData,{n,win});i.instanceCount=n;
 return i;
}
const stYaw=a=>[0,Math.sin(a/2),0,Math.cos(a/2)];
const stLerp=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f),stSm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const stHash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
function stNoise(x,y){
 const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return(stHash(i,j)*(1-u)+stHash(i+1,j)*u)*(1-v)+(stHash(i,j+1)*(1-u)+stHash(i+1,j+1)*u)*v;
}
function stParts(set,L,parts,name=null){
 const G=name?new THREE.Group():set.group,at=[0,0,0];
 if(name){G.name='d3:'+name;set.group.add(G);}
 for(const p of parts){
 p.meshes=p.levels.map((l,i)=>{
 const o=new THREE.Mesh(l.geo,l.mat||p.mat(i,l.geo));
 o.name=p.name;o.frustumCulled=false;o.visible=false;o.renderOrder=p.order||0;
 G.add(o);set.mats.push(o.material);
 return o;
 });
 p.size=p.size||Infinity;p.at=p.at||[0,0,0];
 }
 const px=(p,Z)=>{const s=Math.pow(10,L-Z);at[0]=p.at[0]*s;at[1]=p.at[1]*s;at[2]=p.at[2]*s;return p.size===Infinity?1e6:D3.px(at,p.size*s);};
 const level=(p,Z,w)=>(w<(p.min||8)||(p.from!==undefined&&Z>p.from)||(p.to!==undefined&&Z<=p.to)?-1:p.levels.findIndex(l=>w>=l.px));
 const cl=x=>(x<0?0:x>1?1:x);
 const D8=(w,px)=>Math.log10(w/px),shown=(p,Z,w)=>{
 const k=level(p,Z,w),W=D3.meltW(Z),out=[],n=p.levels.length;
 if(k<0){if(p.to!==undefined&&Z<=p.to&&p.to-Z<W&&w>=(p.min||8)){const i=p.levels.findIndex(l=>w>=l.px);if(i>=0)out.push([i,Infinity,p.to-Z]);}return out;}
 const by=p.size===Infinity?Infinity:k<n-1?D8(w,p.levels[k].px):D8(w,p.min||8),from=p.from===undefined?Infinity:p.from-Z;
 out.push([k,Math.min(by,from),-Infinity]);if(k<n-1&&by<W)out.push([k+1,from,by]);
 return out;
 };
 const inWin=(g,Z)=>{const w=g.userData.win;if(!w)return 1;const z=Z+D3.meltW(Z);let n=g.userData.n;while(n>0&&w[2*n-1]>=z)n--;return n;};
 return{
 parts,
 update(S){
 const Z=S.dz;
 for(const p of parts){
 const w=px(p,Z),on=shown(p,Z,w);
 for(let i=0;i<p.meshes.length;i++){
 const o=p.meshes[i],q=on.find(x=>x[0]===i);o.visible=!!q;
 if(!q)continue;
 const U=o.material.uniforms;D3.melt(o.material,q[1],q[2],D3.meltW(Z));
 U.uBorn.value=p.born===false||p.size===Infinity?1:cl(Math.log10(w/8)/0.3);
 if(o.geometry.userData.win)o.geometry.instanceCount=inWin(o.geometry,Z);
 if(p.leave)U.uGone.value=D3.leave(Z,...p.leave);
 if(p.set)p.set(Z,U,o,w);
 }
 }
 },
 load(Z){
 const out=[];
 for(const p of parts){
 const w=px(p,Z),k=level(p,Z,w);
 if(k<0)continue;
 const m=p.meshes[k].material,d=m.userData.d3||{family:p.family||'dry'};
 const sh=typeof p.share==='function'?p.share(Z):p.share!==undefined?p.share:Math.min(.8,Math.PI/4*w*w/(1700*1700));
 out.push({family:d.family,share:sh,over:p.over||1,ops:D3.ops(m).f,name:p.name});
 }
 return out;
 },
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};
 for(const p of parts){
 const w=px(p,Z),k=level(p,Z,w);
 const inZ=!((p.from!==undefined&&Z>p.from)||(p.to!==undefined&&Z<=p.to));
 if(p.size!==Infinity)c.models.push({name:(name||set.key)+'.'+p.name,px:w,level:k,levels:p.levels.map(l=>({tris:l.geo.userData.tris,px:l.px})),here:inZ});
 for(const[i]of shown(p,Z,w)){
 const g=p.meshes[i].geometry,n=g.userData.win?inWin(g,Z):1;
 if(!n)continue;
 c.draws++;c.tris+=(p.tris?p.tris(Z):g.userData.tris)*n;
 if(p.meshes[i].material.transparent)c.glass+=typeof p.share==='function'?p.share(Z):p.share||.5;
 }
 }
 return c;
 },
 };
}
const stOnAt=key=>ZL(DIVE_LKEY[key])-Math.log10(8/(2*DIVE_PX));
const stAdd=(...L)=>({
 update(S,t){for(const l of L)l.update(S,t);},
 load:Z=>L.flatMap(l=>l.load(Z)),
 counts:Z=>L.map(l=>l.counts(Z)).reduce((a,b)=>({draws:a.draws+b.draws,tris:a.tris+b.tris,points:a.points+b.points,segs:a.segs+b.segs,glass:a.glass+b.glass,models:(a.models||[]).concat(b.models||[])})),
});
function stStand(K,key,o){
 const set=K.newSet(key),Lkey=DIVE_LKEY[key],L=ZL(Lkey);
 let P=null;
 const F0=()=>set.F||[0,0,0];
 return Object.assign(set,{
 L,Lkey,child:diveChild(key),files:o.files||[],far:o.far||null,prime:[],labels:o.labels||[],stand:true,
 *build(K2,F){
 if(o.rings)yield*stRowsMade(...o.rings());
 const parts=yield*diveOf(o.parts(F,L,set)),own=parts.filter(p=>p.levels),more=parts.filter(p=>p.update);
 for(const p of own)for(let i=0;i<p.levels.length;i++){p.levels[i].mat=p.mat(i,p.levels[i].geo);yield;}
 P=stAdd(...(own.length?[stParts(set,L,own)]:[]),...more);
 set.group.traverse(o=>{if(o.geometry)set.prime.push(o.geometry);});
 },
 update(S,t){P.update(S,t);},
 load(Z){
 if(!P)return[];
 const l=P.load(Z),sum=l.reduce((a,b)=>a+b.share*b.over,0),c=DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key)+1]];
 const most=1.1*(1-(c&&c.cover?c.cover(Z,2.5):0));
 if(sum>most)for(const x of l)x.share*=most/sum;
 return l;
 },
 counts:Z=>(P?P.counts(Z):{draws:0,tris:0,points:0,segs:0,glass:0,models:[]}),
 sdf:o.sdf||(p=>Math.hypot(p[0],p[1],p[2])-(o.reach||1)),contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){if(o.cover)return o.cover(Z,view);const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],F0());return diveDiscCover(Math.hypot(F[0],F[2])*s,s*(o.reach||1),view);},
 },o.drawn?{drawn:o.drawn}:null);
}
const ST_RE=()=>ZF('size_earth')/2,ST_Q=1.085,ST_N=96;
const stFoot=()=>PL.body.blanketTop-PL.body.Fo[2]-0.012;
let ST_MASK=null,ST_RIVER=null,ST_REF=null;
function stMasks(){if(ST_MASK)return false;ST_MASK={land:geoMask(GEO.land),patch:geoMask(GEO.patch)};ST_REF=geoLocal(PL.geo.spot[0],PL.geo.spot[1]);return true;}
function stLandAt(e,n){
 stMasks();
 const x=e/1000+ST_REF[0],y=n/1000+ST_REF[1],P=GEO.patch,i=Math.round(x/P.km+P.w/2),j=Math.round(P.h/2-y/P.km);
 if(i>=1&&j>=1&&i<P.w-1&&j<P.h-1){let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=ST_MASK.patch[(j+b)*P.w+i+a]?1:0;return s/9;}
 const g=geoLatLon(x,y),M=GEO.land,u=((Math.round((g[1]+180)/360*M.w)%M.w)+M.w)%M.w,v=Math.max(1,Math.min(M.h-2,Math.round((90-g[0])/180*M.h)));
 let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=ST_MASK.land[(v+b)*M.w+((u+a+M.w)%M.w)]?1:0;
 return s/9;
}
function stRiver(e,n){
 if(!ST_RIVER){const R=PL.danube().filter(p=>Math.hypot(p[0],p[1])<9e5);ST_RIVER=new Float64Array(5*Math.max(0,R.length-1));for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],x=b[0]-a[0],y=b[1]-a[1];ST_RIVER.set([a[0],a[1],x,y,x*x+y*y||1],5*i);}}
 let d=1e18;const R=ST_RIVER;
 for(let i=0;i<R.length;i+=5){const u=e-R[i],v=n-R[i+1],x=R[i+2],y=R[i+3];let f=(u*x+v*y)/R[i+4];f=f<0?0:f>1?1:f;const p=u-f*x,q=v-f*y,k=p*p+q*q;if(k<d)d=k;}
 return Math.sqrt(d);
}
const ST_C={sea:[.02,.06,.14],land:[.13,.17,.06],dry:[.26,.22,.11],town:[.26,.22,.19],grass:[.108,.176,.042],water:[.05,.10,.15],snow:[.7,.72,.76]};
function stLandCol(e,n){
 const r=Math.hypot(e,n),k=stLandAt(e,n),g=stNoise(e/5e5+3,n/5e5+7),f=.5*stNoise(e/900+5,n/900)+.5*stNoise(e/240,n/240+9);
 let c=stLerp(stLerp(ST_C.land,ST_C.dry,stSm(.35,.8,g)),ST_C.grass,.5*stSm(4e4,8e3,r));
 if(r<6e4)c=c.map(x=>x*(.8+.4*f));
 const town=stSm(9500,6500,Math.hypot(e+2400,n+700))*stSm(1500,2100,r);c=stLerp(c,ST_C.town.map(x=>x*(.75+.5*f)),town);
 c=stLerp(c,ST_C.grass.map(x=>x*(.7+.6*f)),stSm(2100,1500,r));
 c=stLerp(ST_C.sea,c,k);
 if(r<1.2e5)c=stLerp(c,ST_C.water,stSm(260,150,stRiver(e,n))*(r<3e4?1:1-(r-3e4)/9e4));
 return c;
}
const stHigh=(e,n)=>{const d=Math.hypot(e,n);return d<4500?0:(PL.ground(e,n)-PL.ground(0,0))*PL.exag(d)*stSm(4500,9000,d);};
const ST_ROW=new Map();
function*stRowing(k){
 if(ST_ROW.has(k))return ST_ROW.get(k);
 const R=ST_RE(),y0=stFoot(),F=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]),r=k===null?0:Math.min(Math.PI*R*.9999,Math.pow(ST_Q,k)),P=new Float64Array(3*ST_N),N=new Float64Array(3*ST_N),C=[];
 const at=(q,a)=>{const e=q*Math.sin(a),n=q*Math.cos(a),th=q/R,h=R+stHigh(e,n),s=Math.sin(th)*h;return[s*Math.sin(a)-F[0],y0+h*Math.cos(th)-R,-s*Math.cos(a)-F[2]];};
 for(let i=0;i<ST_N;i++){
 if(i%4===3)yield;
 const a=2*Math.PI*i/ST_N,p=at(r,a),up=stUnit([p[0]+F[0],p[1]-y0+R,p[2]+F[2]]);let nn=up;
 if(r>4500&&r<9e4){const t=at(r*1.04,a),u=at(r,a+.04);nn=stUnit(stCross([t[0]-p[0],t[1]-p[1],t[2]-p[2]],[u[0]-p[0],u[1]-p[1],u[2]-p[2]]));if(stDot(nn,up)<0)nn=nn.map(x=>-x);}
 P.set(p,3*i);N.set(nn,3*i);C.push(stLandCol(r*Math.sin(a),r*Math.cos(a)));
 }
 const o={P,N,C};ST_ROW.set(k,o);
 return o;
}
const stRows=(k0,k1)=>{const rows=[];for(let k=k1;k>=(k0===null?0:k0);k--)rows.push(k);if(k0===null)rows.push(null);return rows;};
function*stRowsMade(k0,k1){stMasks();yield;for(const k of stRows(k0,k1))if(!ST_ROW.has(k))yield*stRowing(k);}
const ST_PIN=36/DIVE_PX,stHand=(key,k)=>Math.min(stOnAt(key),Math.log10(2*DIVE_PX*Math.pow(ST_Q,k)/40));
const SCALE={
 win:0.6,y:-0.76,low:76,nTop:7,nBot:-9,top:0.82,
 xr:{at:[1.8,1.42,0.2],win:0.6,ry:-0.98,lx:-0.2,top:0.95,bot:-0.42,cell:0.125,value:0.15},
 cell:22,value:25,
 line:[1.6,2.6],fine:[5,14],
 shade:{page:0.8,vr:0.72,ar:0.95},
 eye:[0.863,3.75],
 lay:{len:1.2,rx:-0.6,ry:-0.76,lx:1.05,top:0.82,per:0.0987,phone:0,cell:0.055,value:0.0625,u:0.0025,side:1},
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
const SCALE_WAIT=0.82;
const SCALE_TURN=(()=>{
 const T=[];for(const[key,t]of SCALE_SAID){const i=SCALE_MARKS.findIndex(m=>m.key===key);if(i>=0)T.push({i,a:t?diveZ(t-1.4):99,b:t?diveZ(t):98});}
 return T;
})();
const scaleSs=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const scaleLit=(Z,i)=>1-scaleSs(Math.abs(Z-SCALE_MARKS[i].L),0.3,0.7);
function scaleNames(Z){
 for(const n of SCALE_NAMES)n[1]=0;
 let c=0;while(c+1<SCALE_TURN.length&&Z<SCALE_TURN[c+1].a)c++;
 const G=SCALE.lay,gap=1.95*G.cell,T=SCALE_TURN[c],u=Math.max(0,Math.min(1,(T.a-Z)/(T.a-T.b)));
 const clear=(y,y0)=>(Math.abs(y-y0)>=gap?y:y0+(y>y0?gap:-gap));
 const me=SCALE_NAMES[T.i],y=scaleLadY(SCALE_MARKS[T.i].L),old=c?SCALE_TURN[c-1]:null,nx=SCALE_TURN[c+1];
 me[0]=y;me[1]=1;me[2]=scaleLit(Z,T.i);
 if(old&&u<1){
 const y0=scaleLadY(SCALE_MARKS[old.i].L),o=SCALE_NAMES[old.i],on=scaleSs(u,0.35,0.9);
 o[0]=y0;o[1]=1-scaleSs(u,0,0.45);o[2]=scaleLit(Z,old.i);
 me[0]=y+(clear(y,y0)-y)*(1-scaleSs(u,0.45,0.85));me[1]=SCALE_WAIT+(1-SCALE_WAIT)*on;me[2]*=on;
 }
 if(nx){const n=SCALE_NAMES[nx.i];n[0]=clear(scaleLadY(SCALE_MARKS[nx.i].L),y);n[1]=SCALE_WAIT*(c?scaleSs(u,0.75,1):1);n[2]=0;}
}
function scaleHit(x,y,loose){
 const G=SCALE.lay,c=G.cell;
 if(!loose&&(x<G.lx-3*c||x>G.lx+7*c||y<scaleLadY(SCALE.nBot)-c||y>G.top+2*c))return null;
 let mark=-1;
 if(x>G.lx+0.5*c){let best=0.95*c;for(let i=0;i<SCALE_MARKS.length;i++){const n=SCALE_NAMES[i],e=Math.abs(y-n[0]);if(n[1]>0.2&&e<best){best=e;mark=i;}}}
 if(!loose&&mark<0&&x>G.lx+1.5*c)return null;
 return{z:scaleLadZ(y),mark};
}
SETS.scale=function(K){
 const{THREE}=K,set=K.newSet('scale'),col=K.rgb(DCOL.scale),lit=K.rgb(DCOL.lit),faint=K.rgb(DCOL.faint);
 const NT=SCALE.nTop,ND=18,NP=SCALE.nTop-SCALE.nBot+1,MK=SCALE_MARKS,NM=Math.max(1,MK.length),NG=121;
 const v3=c=>new THREE.Color(c[0],c[1],c[2]);
 const U={
 uZ:DIVE.u.uZ,uR:{value:new THREE.Vector4()},uL:{value:new THREE.Vector4()},uG:{value:new THREE.Vector4()},uT:{value:new THREE.Vector4()},
 uN:{value:Array.from({length:NM},()=>new THREE.Vector3())},uCol:{value:v3(col)},uLit:{value:v3(lit)},uGrey:{value:v3(faint)},uA:set.uA,uPx:K.U.uPx,uMap:{value:null},uSharp:{value:new THREE.Vector3(0,SCALE.line[0],0.75)},
 };
 const P=[];
 for(const under of[1,0]){
 const p=(k,a,b)=>P.push({k,a:a||0,b:b||0,under});
 p(1);for(let i=0;i<NG;i++)p(0,i);for(let i=0;i<ND;i++)p(2,NT-i);
 p(3,0);p(3,1);for(let i=0;i<NP;i++)p(4,NT-i);
 MK.forEach((m,i)=>p(7,m.L,i));MK.forEach((m,i)=>p(5,m.L,i));p(6);
 }
 const TW=1024,TH=512,PAD=10,doc=typeof document!=='undefined'&&document.createElement?document:null;
 let cv=null,cx=null,x=0,y=0,row=0;
 if(doc){cv=doc.createElement('canvas');cv.width=TW;cv.height=TH;cx=cv.getContext('2d');cx.textBaseline='alphabetic';cx.lineJoin='round';}
 const font=(px,w)=>`${w} ${px}px B612, system-ui, sans-serif`,measure=(str,px,w)=>(cx?(cx.font=font(px,w),cx.measureText(str).width):str.length*px*0.55);
 const ink=(str,x,y,px,w,c)=>{cx.font=font(px,w);cx.fillStyle=cx.shadowColor=cx.strokeStyle='#000';cx.lineWidth=3;cx.globalAlpha=0.8;cx.shadowBlur=9;cx.strokeText(str,x,y);cx.shadowBlur=4;cx.strokeText(str,x,y);cx.globalAlpha=1;cx.shadowBlur=0;cx.fillStyle=c;cx.fillText(str,x,y);};
 const cell=(w,h)=>{if(x+w>TW){x=0;y+=row;row=0;}const r=[x,y,w,h];x+=w;row=Math.max(row,h);return r;};
 const vals=DIVE_RULER.map((t,i)=>{const w=Math.ceil(measure(t,28,600))+2*PAD,r=cell(w,40);if(cx)ink(t,r[0]+PAD,r[1]+30,28,600,'#fff');return{n:NT-i,r};});
 const names=MK.map(m=>{const w=Math.ceil(Math.max(measure(m.name,28,600),measure(m.size,23,400)))+2*PAD,r=cell(w,74);if(cx){ink(m.size,r[0]+PAD,r[1]+60,23,400,'#e4e4e4');ink(m.name,r[0]+PAD,r[1]+32,28,600,'#fff');}return r;});
 if(y+row>TH&&typeof console!=='undefined')console.warn('dive scale: the label texture is too small');
 const tex=cv?new THREE.CanvasTexture(cv):new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);
 tex.generateMipmaps=!!cv;tex.minFilter=cv?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;tex.needsUpdate=true;U.uMap.value=tex;
 const text=(k,a,b,r)=>P.push({k,a,b,under:0,asp:r[2]/40,h:r[3]/40,uv:[r[0]/TW,1-(r[1]+r[3])/TH,(r[0]+r[2])/TW,1-r[1]/TH]});
 for(const v of vals)text(8,v.n,0,v.r);
 for(const v of vals)if(v.n>=SCALE.nBot&&v.n<=NT&&v.n%3===0)text(9,v.n,0,v.r);
 names.forEach((r,i)=>text(10,MK[i].L,i,r));
 const WIDE=Math.max(4,...names.map(r=>r[2]/40)),NQ=P.length,aC=new Float32Array(NQ*12),aK=new Float32Array(NQ*16),aW=new Float32Array(NQ*8),uv=new Float32Array(NQ*8),ix=[];
 P.forEach((q,i)=>{
 aC.set([-1,-1,0,1,-1,0,1,1,0,-1,1,0],12*i);const t=q.uv||[0,0,0,0];uv.set([t[0],t[1],t[2],t[1],t[2],t[3],t[0],t[3]],8*i);
 for(let j=0;j<4;j++){aK.set([q.k,q.a,q.b,q.under],16*i+4*j);aW.set([q.asp||0,q.h||0],8*i+2*j);}
 ix.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3);
 });
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(aC,3));geo.setAttribute('aK',new THREE.BufferAttribute(aK,4));geo.setAttribute('aW',new THREE.BufferAttribute(aW,2));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(ix);
 const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aK; attribute vec2 aW;
uniform float uZ, uPx; uniform vec3 uSharp; uniform vec4 uR, uL, uG, uT; uniform vec3 uN[${NM}]; uniform vec3 uCol, uLit, uGrey;
varying vec4 vC, vS; varying vec3 vT;
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
float ladY(float L) { return uL.y - (${NT.toFixed(1)} - L) * uL.z; }
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
void main() {
float k = aK.x, px = uG.z, a = 1.0, wide = 0.0, round = 0.0; vec2 A = vec2(0.0), B = vec2(0.0); vec3 c = uCol; vT = vec3(uv, 0.0); vS = vec4(0.0);
if (k > 7.5) {
float h = uT.x, w; vec2 p;
if (k < 8.5) {
float s = pow(10.0, aK.y - uR.w); a = ss(0.0895, 0.0911, s) * (1.0 - ss(0.895, 0.911, s)); h = uT.y; w = h * aW.x;
p = vec2(uR.x - 0.25 * h + 0.5 * (position.x + 1.0) * w, uR.y + 15.0 * px + 0.5 * (position.y + 1.0) * h);
} else if (k < 9.5) {
a = 0.8 * (1.0 - uT.w); h *= 0.86; w = h * aW.x; p = vec2(uL.x - 13.0 * px - 0.5 * (1.0 - position.x) * w + 0.25 * h, ladY(aK.y) + 0.5 * position.y * h);
} else {
vec3 n = uN[int(aK.z + 0.5)]; a = n.y * uG.w; c = mix(uCol, uLit, n.z); w = h * aW.x; h *= aW.y;
p = vec2(uL.x + 16.0 * px + 0.5 * (position.x + 1.0) * w, n.x + 0.5 * position.y * h - 0.36 * uT.x);
}
if (a < 0.004) { gl_Position = OUT; return; }
vC = vec4(c, a); vT.z = 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0); return;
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
A = vec2(uL.x, aK.y < 0.5 ? ladY(${(NT+0.3).toFixed(1)}) : b); B = vec2(uL.x, aK.y < 0.5 ? b : ladY(${SCALE.nBot.toFixed(1)})); a = aK.y < 0.5 ? 0.8 : 0.45;
} else if (k < 4.5) {
float big = step(abs(mod(aK.y + 9.5, 3.0) - 0.5), 0.1); A = vec2(uL.x, ladY(aK.y)); B = A - vec2((big > 0.5 ? 9.0 : 5.0) * px, 0.0); a = (aK.y > uZ ? 0.9 : 0.6) * (big > 0.5 ? 1.0 : 0.7);
} else if (k < 5.5) {
vec3 n = uN[int(aK.z + 0.5)]; A = vec2(uL.x, ladY(aK.y)); B = A + vec2(6.0 * px, 0.0); c = mix(uCol, uLit, n.z * n.y); a = max((aK.y > uZ ? 0.8 : 0.5) * uL.w, 0.9 * n.y);
} else if (k < 6.5) { A = B = vec2(uL.x, ladY(uZ)); c = uLit; round = 12.0; }
else {
vec3 n = uN[int(aK.z + 0.5)]; a = 0.8 * n.y * uG.w; A = vec2(uL.x + 5.0 * px, ladY(aK.y)); B = vec2(uL.x + 18.0 * px, n.x); c = mix(uCol, uLit, n.z);
}
if (a < 0.004) { gl_Position = OUT; return; }


vec4 q = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B), 0.0, 1.0);
float u = q.w / (uPx * projectionMatrix[1][1]), hw = 0.5 * (round > 0.0 ? max(round * px / u, 3.5) : max(max(wide, 1.3) * px / u, uSharp.y));
vec2 d = B - A; float l = length(d), hl = 0.5 * l / u, e = aK.w > 0.5 ? 1.0 + 7.0 * px / u : uSharp.z + 0.25;
d = l > 1e-9 ? d / l : vec2(1.0, 0.0); vec2 o = vec2((hw + e) * position.y, (hl + (round > 0.0 ? hw : 0.0) + e) * position.x);
vS = vec4(o, hw, round > 0.0 ? -e : hl); vC = vec4(aK.w > 0.5 ? vec3(-e) : c, a);
gl_Position = projectionMatrix * modelViewMatrix * vec4(0.5 * (A + B) + u * (d * o.y + vec2(-d.y, d.x) * o.x), 0.0, 1.0);
}`,fragmentShader:`uniform sampler2D uMap; uniform float uA; uniform vec3 uSharp; uniform vec4 uT; varying vec4 vC, vS; varying vec3 vT;
const vec3 DARK = vec3(0.03, 0.04, 0.06);
void main() {
if (vT.z > 0.5) {
vec4 t = texture2D(uMap, vT.xy, uSharp.x); float w = max(t.r, max(t.g, t.b)) * t.a * vC.a, s = t.a * uT.z * 1.35 * pow(vC.a, 0.75), o = 1.0 - (1.0 - min(s, 1.0)) * (1.0 - w);
gl_FragColor = vec4(mix(DARK, vC.rgb, w / max(o, 1e-3)), o * uA); return;
}

float d = vS.w < 0.0 ? length(vS.xy) - vS.z : max(abs(vS.x) - vS.z, abs(vS.y) - vS.w);
if (vC.r < 0.0) { float s = 1.0 - clamp(d / -vC.r, 0.0, 1.0); gl_FragColor = vec4(DARK, uT.z * s * s * pow(vC.a, 0.75) * uA); }
else gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(-uSharp.z, uSharp.z, d)) * uA);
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
 g.rotation.set(-0.21,hx*hx+hz*hz>0.02?Math.atan2(hx,hz):0,0,'YXZ');
 }
 G.len=2*X.win;G.rx=-X.win;G.ry=X.ry;G.lx=X.lx;G.top=X.top;G.per=(X.top-X.bot)/(NT-SCALE.nBot);G.phone=0;G.cell=X.cell;G.value=X.value;G.u=X.cell/SCALE.cell;
 return G.len*(typeof XR!=='undefined'&&XR.viewH||1600)*0.5*SCALE.eye[0]/SCALE.eye[1];
 }
 g.position.set(0,0,0);g.updateWorldMatrix(true,false);
 _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(g.matrixWorld);
 _s0.set(0,0,0).applyMatrix4(_sm);_s1.set(1,0,0).applyMatrix4(_sm);_s2.set(0,1,0).applyMatrix4(_sm);
 const bx=_s1.x-_s0.x,by=_s2.y-_s0.y;
 if(!(bx>1e-6&&by>1e-6))return 400;
 const w=typeof innerWidth==='number'?innerWidth:1280,h=typeof innerHeight==='number'?innerHeight:800,u=2/(by*h);
 const phone=w<640||h<500?1:0,lying=phone&&w>h,xR=(1-_s0.x)/bx,xL=(-1-_s0.x)/bx,yT=(1-_s0.y)/by;
 const cell=SCALE.cell*(phone?0.86:1)*u,right=xR-(phone?6:14)*u,names=(WIDE+0.9)*cell;
 G.cell=cell;G.value=SCALE.value*u;G.u=u;G.phone=phone;G.ry=phone?SCALE.y:Math.min(SCALE.y+0.12,(-1-_s0.y)/by+SCALE.low*u);
 G.lx=lying?Math.min(330*u,right-names):right-names-16*u;
 const from=Math.max(xL+24*u,phone?-9:panelX(w,h)*2/(bx*w)+xL+28*u),to=phone?xR-24*u:G.lx-4.6*cell;
 G.len=Math.min(2*SCALE.win,Math.max(0.5,to-from));G.rx=Math.max(from,Math.min(to-G.len,-0.5*G.len));
 G.top=lying?yT-72*u:phone?yT-128*u:Math.min(SCALE.top,yT-84*u);
 G.per=Math.max(0.02,(G.top-(lying?yT-(h-150)*u:phone?SCALE.y+60*u:G.ry))/(NT-SCALE.nBot));
 return G.len/u;
 }
 return Object.assign(set,{
 params:{},labels:[],anchors:{focus:[0,0,0]},atlas:[],
 cam:{default:[0,0,3.5,0,0,0]},
 prime:[geo,tex],
 update(S){
 const Z=S.dz,G=SCALE.lay,long=layout(),lg=Z+Math.log10(G.len/2);
 const m=Math.ceil(Math.log10(SCALE.fine[0]/long)+lg-1e-9),step=Math.pow(10,m-lg);
 U.uR.value.set(G.rx,G.ry,G.len,lg);U.uL.value.set(G.lx,G.top,G.per,scaleSs(G.per/G.u,18,28));
 if(DIVE.xr)U.uSharp.value.set(0.7,SCALE.line[1],1.25);else U.uSharp.value.set(-0.5,SCALE.line[0],0.75);
 const lm=typeof XR!=='undefined'&&XR&&XR.lm;
 U.uG.value.set(step,step*long,G.u,DIVE.xr&&lm==='hidden'?0:1);
 U.uT.value.set(G.cell,G.value,DIVE.xr?(DIVE.ar?SCALE.shade.ar:SCALE.shade.vr):SCALE.shade.page,G.phone);
 scaleNames(Z);for(let i=0;i<MK.length;i++){const n=SCALE_NAMES[i];U.uN.value[i].set(n[0],n[1],n[2]);}
 },
 counts(){return{draws:1,tris:2*NQ,points:0,segs:0};},
 });
};
const EARTH=(()=>{
 const EYE='mat3 B = mat3(uCI) * mat3(modelMatrix); float m2 = dot(B[0], B[0]); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / m2;';
 const MOVE=`varying highp vec3 vSun, vAmb, vHalf; varying highp vec4 vOver; varying highp vec2 vLs, vG;
uniform highp vec4 uAirR, uEs, uGr; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vSun = vec3(0.0); vAmb = vec3(0.0); vHalf = vec3(0.0); vLs = vec2(0.0); vG = vUv; float h = vUv.y * vUv.y;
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
vec3 V = normalize(e - p), X = vec3(-0.06, -0.13, -0.26); float mu = dot(n, uKey), nv = max(dot(n, V), 0.0), up = max(mu, 0.0), low = 1.0 / (up + 0.05) - uEs.x;

float t = (mu - 0.02) * 9.5; vec3 band = mix(vec3(0.62, 0.27, 0.27), vec3(0.95, 0.56, 0.26), smoothstep(-0.05, 0.08, mu)) * (exp2(-t * t) * uGr.w);
if (vKind.x > 1.5) {

float g = exp2(-34.0 * h) * (1.0 - 0.85 * uMed.w), day = smoothstep(-0.16, 0.12, mu);
vOver = vec4((uAir * exp2(X * min(low, 14.0) * g) * mix(vec3(0.55, 0.74, 1.05), vec3(1.2, 1.08, 0.94), g) * day + band * uAir * (1.6 * g)) * (exp2(-8.5 * h) * (1.0 - h) * uAirR.z * (1.0 - 0.65 * uMed.w)), 0.0);
} else {
float day = smoothstep(-0.10, 0.10, mu), air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w, o = 1.0 - air;
vec3 T = exp2(X * low) * day;
vOver = vec4(uAir * T * air + band * uSun * (0.006 + 0.07 * air) + vec3(0.0016, 0.0036, 0.0105) * ((1.0 - day) * (0.55 + 2.0 * air)), 1.0);
vec3 sky = uAmb * ((0.03 + day) * o); vSun = uSun * T * (4.0 * o * uGr.z * (up + 0.04) / (up + 0.30)) + sky * vec3(0.52, 0.30, 0.0); vAmb = sky * vec3(0.80, 0.94, 1.16) + (band * uSun * 0.17 + vec3(0.030, 0.060, 0.150) * (1.0 - day)) * o;
vHalf = normalize(V + uKey); vLs = vec2(uEs.y * day * o, (1.0 - smoothstep(-0.10, 0.10, mu)) * uEs.z * o); if (uGr.x > 0.0) { vG = p.xz * uGr.x; vLs.y = clamp(1.05 - 4.6 * vUv.y, 0.0, 1.0); }
}
}`;
 const HEAD=`varying highp vec3 vSun, vAmb, vHalf; varying highp vec4 vOver; varying highp vec2 vLs, vG; uniform sampler2D uDay, uDusk; uniform highp vec4 uGr, uGlow; uniform highp vec3 uSun;
void d3Body(inout Surf s, vec3 L) {
vec4 a = texture2D(uDay, vUv); vec3 b = texture2D(uDusk, vG).rgb, d = vHalf - s.N;
float w = clamp(a.b / (a.r + 0.004) - 1.1, 0.0, 1.0), q = 1.0 + 100.0 * dot(d, d); s.sun = 0.0; s.ao = 0.0;
`,FAR_BODY=HEAD+`  float g = max(1.05 - 4.6 * vUv.y, 0.0);
s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + uSun * (vLs.x * w / (q * q)) + b * vLs.y + uGlow.rgb * (g * g) + vOver.rgb; d3Hz.x *= vOver.a;
}`,NEAR_BODY=HEAD+`  vec2 k = (b.rg - 0.5) * (uGr.y - uGr.y * w); float g = vLs.y;
a.rgb *= 1.0 + k.x; a.r += a.r * k.y;
s.glow = a.rgb * (vSun * (a.a * a.a) + vAmb) + uSun * (vLs.x * w / (q * q)) + uGlow.rgb * (g * g * (uGlow.w * b.b + 1.0)) + vOver.rgb; d3Hz.x *= vOver.a;
}`;
 const RIVER_MOVE=`varying highp vec4 vRiv; varying highp vec3 vWat, vRim; varying highp vec2 vIn; uniform highp vec4 uWide, uEs; uniform highp vec3 uSun, uAmb, uAir; uniform highp float uLift;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.10), own = uWide.x * (0.62 + 0.76 * vKind.w), w = max(own, px), W = w + max(px, 0.6 * own);
vec3 V = normalize(e - p), R = reflect(-V, n), S = normalize(vec3(uKey.x, 0.0, uKey.z)); float nv = max(dot(n, V), 0.0), f = 1.0 - nv, air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w;
float far = length(p.xz), west = dot(p.xz, S.xz) / (far + 0.4 * length(e)), look = dot(normalize(vec3(R.x, 0.0, R.z)), S), bend = abs(dot(t, S));
float k = clamp(0.36 + 0.60 * west + 0.36 * look + 0.40 * (bend - 0.7), 0.0, 1.0); k *= k * mix(1.0, 0.50, min(1.0, 0.7 * own / px)); f *= f * f;
vWat = (vec3(0.035, 0.075, 0.105) * (uAmb * 1.7 + uSun * 0.35) + mix(uAir * vec3(0.42, 0.62, 0.95), uSun * vec3(1.0, 0.88, 0.68) * 0.66, k) * (0.30 + 0.70 * max(k, f))) * (1.0 - air) + uAir * air;
vRim = vec3(0.020, 0.032, 0.019) * (uSun * 0.8 + uAmb * 1.6) * (1.0 - air) + uAir * (0.8 * air);
vRiv = vec4(vKind.y * 2.0 - 1.0, w / W, W / px, mix(0.68, 1.0, min(1.0, own / w))) ; vIn = vec2(uWide.w, 0.55 * min(1.0, 1.6 * own / px) + 0.2);
p += cross(n, t) * (W * vRiv.x); p = mix(p, e, uWide.z);
}`;
 const RIVER_BODY=`varying highp vec4 vRiv; varying highp vec3 vWat, vRim; varying highp vec2 vIn; uniform highp float uWind;
void d3Body(inout Surf s, vec3 L) {
float x = abs(vRiv.x), c = clamp((vRiv.y - x) * vRiv.z + 0.5, 0.0, 1.0), b = min((1.0 - x) * vRiv.z, 1.0) * vIn.y, d = min((vRiv.y - x) * vRiv.z * 0.22, 1.0);
float n = texture2D(uNoise, L.xz * uWind).r;
s.sun = 0.0; s.ao = 0.0; s.glow = mix(vRim, vWat * (0.72 + 0.16 * d + 0.8 * (n - 0.36)), c); d3Hz.y *= mix(b, vRiv.w, c) * vIn.x;
}`;
 const PUFF_MOVE=`varying highp vec3 vK, vC, vD, vE; uniform highp vec4 uPuff; uniform highp vec3 uSun, uAmb, uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 V = e - p; float d = length(V), a = aCol.a * 6.2831853, s = uPuff.x * aCol.b * aCol.b; V /= d; vec2 c = vec2(mod(vKind.x, 2.0), floor(vKind.x * 0.5)) * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), V)), u = cross(V, r), x = r * cos(a) + u * sin(a), y = u * cos(a) - r * sin(a), o = (x * c.x + y * c.y) * s; p += o;
vK = vec3(dot(uKey, x), dot(uKey, y), dot(uKey, V)); float air = 1.0 - exp2(-d * uPuff.z), z = max(-vK.z, 0.0);
vC = uSun * vec3(4.2, 3.1, 1.75) * (aCol.r * aCol.r * (1.0 - air)); vD = (uAmb * vec3(0.44, 0.64, 0.66) * (aCol.g * aCol.g) + uSun * vec3(0.12, 0.09, 0.06)) * (1.0 - air) + uAir * (0.9 * air);
vE = vec3(aBake.x * 3.0 + o.y / s, uPuff.y * aBake.z * smoothstep(0.7, 1.6, s / (uPuff.w * d)), z * z);
}`;
 const PUFF_BODY=`varying highp vec3 vK, vC, vD, vE; uniform sampler2D uSkin;
void d3Body(inout Surf s, vec3 L) {
vec4 m = texture2D(uSkin, vUv); float a = m.a * smoothstep(-0.10, 0.42, vE.x) * vE.y, l = clamp(0.42 + dot(m.rg - 0.5, vK.xy) * 1.4 + 0.20 * vK.z, 0.0, 1.3);
s.sun = 0.0; s.ao = 0.0; s.glow = vC * (l * (0.55 + 0.45 * m.b) + vE.z * (1.0 - m.a)) + vD * (0.42 + 0.34 * m.b + 0.35 * min(vE.x, 1.0)); d3Hz.y *= a;
}`;
 const LAMP_MOVE=`uniform highp vec4 uOn; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 u = normalize(p + vec3(0.0, uOn.x, 0.0)); float mu = dot(u, uKey), far = length(p.xz);
vCol.rgb *= max(smoothstep(0.10, -0.03, mu + 0.09 * (vKind.y - 0.5)), uOn.y * step(vKind.y, 0.62)) * smoothstep(uOn.z, uOn.z * 1.6, far) * smoothstep(0.02, 0.20, dot(u, normalize(e - p))) * (uOn.w * clamp(far * 15.75, 0.20, 1.0)); p = mix(p, e, 0.010);
}`;
 let U=null,zU=NaN;
 function shared(){
 if(U)return U;const day=FORMS.tex('earth.day'),dusk=FORMS.tex('earth.dusk'),grain=FORMS.tex('earth.grain');grain.wrapT=THREE.RepeatWrapping;for(const t of[day,dusk,grain])t.wrapS=THREE.RepeatWrapping;day.anisotropy=grain.anisotropy=16;dusk.anisotropy=4;
 if('colorSpace'in grain)grain.colorSpace=THREE.NoColorSpace;else grain.encoding=THREE.LinearEncoding;
 U={uDay:{value:day},uDusk:{value:dusk},uEs:{value:new THREE.Vector4()},uGr:{value:new THREE.Vector4(0,0,1,1)},uGlow:{value:new THREE.Vector4()},uAirR:{value:new THREE.Vector4(.016,1,0,0)},uSun:{value:new THREE.Vector3()},uAmb:{value:new THREE.Vector3()},uAir:{value:new THREE.Vector3()}};U.uDusk.pics=[dusk,grain];U.uLater={value:grain};return U;
 }
 const at=(T,Z)=>{for(let i=1;i<T.length;i++)if(Z>=T[i][0]){const a=T[i-1],b=T[i],f=Math.min(1,Math.max(0,(a[0]-Z)/(a[0]-b[0])));return a[1]+(b[1]-a[1])*f*f*(3-2*f);}return T[T.length-1][1];};
 const SHEEN=[[7.3,.55],[6.4,.5],[5.8,.30],[2,.28]],LAMPS=[[7.3,2.0],[6.4,1.9],[6.0,1.2],[5.72,0]],VEIL=[[7.3,1],[5.5,1],[4.4,.8],[3,.3]],LIT=[[7.3,1.45],[6.4,1.75],[5.7,2.7],[4.6,2.5],[3,1.9]];
 const FIELDS=[[5.7,0],[5.0,.95],[4.55,1.1],[4.29,0],[4.21,0],[3.9,1.8]],FINER=4.25,BAND=[[6.4,1],[5.9,.45],[5.2,.12]],GLOW=[[6.15,0],[5.75,.85],[5.3,.8],[5.0,.50],[4.7,.16],[4.5,0]],BREAK=[[5.7,0],[5.3,.75],[4.9,1]],TINT=[[6.2,0],[5.4,1]],TILE=5.7;
 const pale=(v,c,k,s)=>{const g=.3*c.x+.59*c.y+.11*c.z;return v.set((c.x+(g-c.x)*k)*s,(c.y+(g-c.y)*k)*s,(c.z+(g-c.z)*k)*s);};
 function light(Z){
 if(Z===zU)return;zU=Z;const g=Z<TILE,D=D3.u,k=D.uKeyC.value,y=.3*k.x+.59*k.y+.11*k.z;U.uEs.value.set(1/(Math.max(D.uKey.value.y,0)+.05),at(SHEEN,Z),at(LAMPS,Z)*D.uLamps.value,at(VEIL,Z));
 U.uDusk.value=U.uDusk.pics[g?1:0];U.uGr.value.set(g?ZF('size_region')/2/(Z<FINER?7700:24000):0,g?at(FIELDS,Z):0,at(LIT,Z),at(BAND,Z));
 {const e=at(GLOW,Z)*D.uExp.value,k=g?at(BREAK,Z):0,m=e*(1-.88*k);U.uGlow.value.set(1.3*m,.52*m,.12*m,3*k/(1-.88*k));}
 pale(U.uSun.value,k,.48,1);{const f=at(TINT,Z),s=U.uSun.value;s.set(s.x*(1-.12*f),s.y*(1+.06*f),s.z*(1-.12*f));}pale(U.uAmb.value,D.uFillA.value,.22,1);U.uAir.value.set(.21,.27,.37).multiplyScalar(y);
 }
 const over=(m,whole)=>{m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;if(whole){m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;}return m;};
 const some=(...n)=>{const u=shared(),o={};for(const k of n)o[k]=u[k];return o;};
 const ground=(geo,own,near)=>D3.mat('dry',{geo,pull:true,move:MOVE,body:near?NEAR_BODY:FAR_BODY,uniforms:Object.assign({},shared(),own)});
 const river=(geo,own)=>over(D3.mat('dry',{geo,pull:true,side:'both',move:RIVER_MOVE,body:RIVER_BODY,uniforms:Object.assign(some('uEs','uSun','uAmb','uAir'),own)}),true);
 const puff=(geo,own)=>over(D3.mat('dry',{geo,pull:true,side:'both',move:PUFF_MOVE,body:PUFF_BODY,uniforms:Object.assign(some('uSun','uAmb','uAir'),{uSkin:{value:FORMS.tex('earth.puff')}},own)}));
 const lamps=(geo,own)=>D3.mat('lamp',{geo,pull:true,move:LAMP_MOVE,uniforms:own});
 const air=(geo,own,near)=>{const m=over(ground(geo,own,near),true);m.blendDst=THREE.OneFactor;return m;};
 function mesh(set,geo,mat,name,order=0,points){const o=new(points?THREE.Points:THREE.Mesh)(geo,mat),u=ZF(DIVE_LKEY[set.key])/2;o.name=name;o.frustumCulled=false;o.renderOrder=order;const q=dqInv(DIVE.Q[set.key]);o.quaternion.set(q[0],q[1],q[2],q[3]);o.position.set(...dqRot(q,[0,(PL.body.blanketTop-PL.body.Fo[2]-.012)/u,0]));set.group.add(o);set.mats.push(mat);set.prime.push(geo);return o;}
 return{ground,air,puff,river,lamps,light,mesh,shared,over,some,at,TILE,forget(){U=null;zU=NaN;}};
})();
SETS.globe=function(K){
 const set=K.newSet('globe'),L=ZL('size_earth'),OFF=5.7,STARS=[[6.9,.9],[6.4,.5],[5.85,0]],RIM=[[7.3,1.1],[6.4,.8],[5.4,.36],[4.4,.24],[3.3,0]];
 const share=Z=>Math.min(.75,.35*Math.pow(10,7.1-Z)**2);let ball=null,air=null,ring=null;
 return Object.assign(set,{
 L,Lkey:'size_earth',child:diveChild('globe'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 EARTH.forget();EARTH.shared();yield;const g=FORMS.geo('earth.globe');yield;const a=FORMS.geo('earth.air');ring=FORMS.anchor('earth.air');yield;ball=EARTH.mesh(set,g,EARTH.ground(g),'ground');
 yield;const v={uAirR:{value:new THREE.Vector4(.016,1,1,0)}};air=[];for(const near of[false,true]){yield;air.push(EARTH.mesh(set,a,EARTH.air(a,v,near),'air',20));}
 },
 drawn:Z=>Z>3.3,
 update(S){
 const Z=S.dz;EARTH.light(Z);ball.visible=Z>OFF;const v=air[0].material.uniforms.uAirR.value;
 v.x=Math.max(.0157,.0157*.55*Math.pow(10,Z-6.8));v.z=EARTH.at(RIM,Z);v.w=EARTH.at(STARS,Z);air[0].visible=v.z>0&&Z>=EARTH.TILE;air[1].visible=v.z>0&&Z<EARTH.TILE;air[0].geometry.setDrawRange(0,v.w>0?ring.count:ring.ring);
 },
 load(Z){return[{family:'dry',share:Z>OFF?share(Z)*Math.min(1,Math.pow(10,Z-6.1)):0,over:1,ops:ball?D3.ops(ball.material).f:130,name:'ground'},{family:'dry',share:.06,over:1,ops:air?D3.ops(air[Z<EARTH.TILE?1:0].material).f:60,name:'air'}];},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!ball||!set.drawn(Z))return c;if(Z>OFF){c.draws++;c.tris+=ball.geometry.userData.tris;}if(!(EARTH.at(RIM,Z)>0))return c;c.draws++;c.tris+=(EARTH.at(STARS,Z)>0?ring.count:ring.ring)/3;c.glass=.06;return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1.025,contains:(p,r=0)=>set.sdf(p)+r<=1e-12,
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.globe,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
const REGION_CITY={hand:4.7,slow:.1,edge:8000,under:4300,fade:[4900,7700]};
SETS.region=function(K){
 const set=K.newSet('region'),L=ZL('size_region'),UNIT=ZF('size_region')/2,STEP=[6.55,6.0,5.5,5.0,4.4,3.0];
 const RIVER=[[6.35,0],[5.8,1]],CLOUD=[[5.45,0],[5.0,1],[3.65,1],[3.05,0]],STILL=[[5.9,0],[5.3,.10],[4.9,.10],[4.66,0]],LAMP=[[6.75,0],[6.35,1],[5.6,.42],[5.0,.24]];
 const GONE=REGION_CITY.hand-REGION_CITY.slow;let land=null,river=null,R=null,puffs=null,lamps=null,ring=null,runs=null;const LV=[];
 const here={river:Z=>Z<6.35&&Z>2.2,puffs:Z=>Z<5.45&&Z>3.05,lamps:Z=>Z<6.75&&Z>4.66,ring:Z=>Z<=GONE&&Z>2.2};
 const level=Z=>{const i=STEP.findIndex(z=>Z>z);return i<0?STEP.length:i;};
 const part=Z=>{const r=R[level(Z)];return[r.start,Z<=GONE?r.hole:r.count];};
 const share=Z=>Math.min(.75,.35*Math.pow(10,6.5-Z)**2),run=Z=>(Z<=GONE?runs.out:runs.all);
 return Object.assign(set,{
 L,Lkey:'size_region',child:diveChild('region'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 const G={};for(const k of['land','river','clouds','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}const{land:g,river:r,clouds:c,lamps:s}=G;R=FORMS.anchor('earth.land');LV.length=0;land=[];
 for(const q of R){const l=new THREE.BufferGeometry();l.name=g.name+' '+LV.length;for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(g.index.array.subarray(q.start,q.start+q.count),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:q.count/3});LV.push(l);set.prime.push(l);}
 yield;for(const near of[false,true]){land.push(EARTH.mesh(set,LV[LV.length-1],EARTH.ground(g,null,near),'ground'));yield;}
 const outer=function*(g,I,to=1e9){const A=g.attributes.position,P=A.array,w=A.itemSize,b=g.userData.box,k=REGION_CITY.under/UNIT,at=(i,c)=>b[0][c]+b[1][c]*P[w*i+c]/(A.normalized?65535:1),far=[],near=[];for(let t=0;t<I.length;t+=3){if(t%768===765)yield;const r=Math.hypot(at(I[t],0),at(I[t],2));if(r<to/UNIT)(r>k?far:near).push(I[t],I[t+1],I[t+2]);}return[far,near];};
 {const q=R[level(REGION_CITY.hand-.01)],[far]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500),l=new THREE.BufferGeometry();l.name=g.name+' ring';for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(Uint32Array.from(far),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:far.length/3});yield;
 ring=EARTH.mesh(set,l,EARTH.ground(l,null,true),'ground',1);ring.material.polygonOffset=true;yield;}
 {const[far,near]=yield*outer(r,r.index.array);r.setIndex(new THREE.BufferAttribute(new r.index.array.constructor(far.concat(near)),1));runs={out:far.length,all:far.length+near.length};}
 river=EARTH.mesh(set,r,EARTH.river(r,{uWide:{value:new THREE.Vector4()},uLift:{value:1},uWind:{value:UNIT/5200}}),'river',2);
 yield;const p=new THREE.BufferGeometry();for(const k in s.attributes)p.setAttribute(k,s.attributes[k]);p.userData=s.userData;p.boundingSphere=s.boundingSphere;
 lamps=EARTH.mesh(set,p,EARTH.lamps(p,{uOn:{value:new THREE.Vector4(6371000/UNIT,0,0,0)},uDot:{value:new THREE.Vector4()}}),'lamps',9,true);
 yield;puffs=EARTH.mesh(set,c,EARTH.puff(c,{uPuff:{value:new THREE.Vector4()}}),'cloud',10);
 },
 drawn:Z=>Z>Math.log10(2*REGION_CITY.edge/DIVE.air),
 update(S){
 const Z=S.dz,r=R[level(Z)],px=1/(DIVE_PX*3.859),u=Math.pow(10,Z)/2;EARTH.light(Z);{const l=LV[level(Z)];l.setDrawRange(0,Z<=GONE?r.hole:r.count);land[0].geometry=land[1].geometry=l;}land[0].visible=Z>=EARTH.TILE;land[1].visible=Z<EARTH.TILE;ring.visible=here.ring(Z);{const m=land[1].material;m.polygonOffset=Z<=REGION_CITY.hand&&Z>GONE;m.polygonOffsetUnits=ring.material.polygonOffsetUnits=7e4*250/u;}
 if((river.visible=here.river(Z))){river.geometry.setDrawRange(0,run(Z));river.material.uniforms.uWide.value.set(165/UNIT,px,.02,EARTH.at(RIVER,Z));river.material.uniforms.uLift.value=Z>STEP[2]?1:0;}
 if((puffs.visible=here.puffs(Z)))puffs.material.uniforms.uPuff.value.set(1.35*FORMS.anchor('earth.clouds').size,EARTH.at(CLOUD,Z),UNIT/4.2e5,px);
 if((lamps.visible=here.lamps(Z))){const m=lamps.material.uniforms;m.uOn.value.y=EARTH.at(STILL,Z);m.uOn.value.z=Z>5.4?1e-6:9000/UNIT;m.uOn.value.w=EARTH.at(LAMP,Z);m.uDot.value.set(Math.max(2.4*px*3.859,210/u),2.4,4.5,.8);}
 },
 load(Z){const f=m=>D3.ops(m.material).f;return!land?[{family:'dry',share:share(Z),over:1.1,ops:130,name:'ground'}]:[{family:'dry',share:share(Z),over:1.1,ops:f(land[Z<EARTH.TILE?1:0]),name:'ground'},{family:'dry',share:here.river(Z)? .012:0,over:1,ops:f(river),name:'river'},{family:'dry',share:here.puffs(Z)? .05:0,over:4,ops:f(puffs),name:'cloud'},{family:'lamp',share:here.lamps(Z)? .02:0,over:1,ops:f(lamps),name:'lamps'}];},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!land||!set.drawn(Z))return c;c.draws=1;c.tris=part(Z)[1]/3;if(here.ring(Z)){c.draws++;c.tris+=ring.geometry.userData.tris;}if(here.river(Z)){c.draws++;c.tris+=run(Z)/3;}if(here.puffs(Z)){c.glass=.05;c.draws++;c.tris+=puffs.geometry.userData.tris;}if(here.lamps(Z)){c.draws++;c.points=lamps.geometry.attributes.position.count;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains:(p,r=0)=>set.sdf(p)+r<=1e-12,
 cover(Z,view=1){const F=dqRot(DIVE.Q.region,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*Math.pow(10,L-Z),4.281e6/UNIT*Math.pow(10,L-Z),view);},
 });
};
const CITY_U=15000,CITY_LIFT=`uniform sampler2D uHigh;
float cityLift(inout vec3 p) {
vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
return distance((uCI * (modelMatrix * vec4(p, 1.0))).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;
}
`;
const CITY_LAMPS=CITY_LIFT+'void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { cityLift(p); }';
const CITY_MOVE=CITY_LIFT+`void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float w = cityLift(p), k = vKind.x, dark = 1.0 - vBake.x; vec2 m = p.xz * 15000.0;
vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) - vBake.y * 2.75 + 0.75) + 0.5;
if (k < 2.5) {
float far = smoothstep(5.0, 18.0, w * 2856.0 * length(modelMatrix[0].xyz) / (uPx * projectionMatrix[1][1]));
vCol.rgb = mix(vCol.rgb, vec3(0.17, 0.13, 0.105), max(0.34 * smoothstep(1.5, 6.0, w), 0.88 * far)); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.7 * far));
}
if (k < 0.5 || k > 3.5 && k < 4.5) {
vec2 z = k < 0.5 ? vec2(0.36, 0.27) : vec2(0.02, 0.24);
vUv = (vUv * vec2(512.0, 256.0) - vec2(0.0, 1.0)) * z; vBake.y = smoothstep(0.5, 1.4, w); vBake.z = k < 0.5 ? 0.22 : 0.62; vKind.w = 1.0 / (z.y * w + 0.02); vBake.w = 0.5 + (k < 0.5 ? 0.25 : 0.42) * vKind.w; vKind.y *= 0.36; vKind.x = 0.0; vCol.a = 4.0 * vBake.z * vKind.y + 0.19 * dark;
if (k > 3.5) vCol.rgb *= 0.7 + 0.006 * p.y * 15000.0;
} else {
vKind.x = k > 4.5 ? 2.0 : 1.0;
vUv = m * (k > 4.5 ? 0.00390625 : 0.0041);
vBake.z = k < 1.5 ? 0.42 * (1.0 - smoothstep(3.0, 7.0, w)) : 0.0;
vBake.y = k > 2.5 && k < 3.5 ? vKind.y * (2.4 + 3.6 * exp2(-p.y * 330.0)) : k > 4.5 ? 0.0 : k > 1.5 ? dark * 0.6 : dark * 2.0;
}
}`;
const CITY_BODY=`uniform sampler2D uPic; uniform vec3 uLit, uDusk;
void d3Body(inout Surf s, vec3 L) {
s.sun = clamp(vKind.z, 0.0, 1.0);
if (vKind.x > 1.5) s.alb *= 2.6 * texture2D(uPic, vUv).rgb;
else {
vec2 q = vUv; if (vKind.x < 0.5) q = floor(vUv * vec2(0.5, 1.0)) * 0.00390625 + s.wet * 0.7;
vec4 h = textureLod(uNoise, q, 0.0);
if (vKind.x > 0.5) { s.alb *= 1.0 + vBake.z * (h.b - 0.5); s.glow = s.alb * (uLit * vBake.y); }
else {
vec2 f = clamp(vBake.w - abs(fract(vUv) - 0.5) * vKind.w, 0.0, 1.0);
float pane = mix(f.x * f.y, vBake.z, vBake.y), foot = max(1.0 - 0.36 * vUv.y, 0.0);
s.alb *= 1.0 - 0.72 * pane; s.glow = uLit * mix(step(1.0 - s.wet, h.a) * pane * h.b * 8.0 + foot * foot * (1.0 - s.ao), s.rough, vBake.y);
}
}
s.glow += s.alb * uDusk;
}
`;
const CITY_GMOVE=CITY_LIFT+`varying highp vec3 vAir, vWater; uniform highp vec3 uRim, uDusk, uSun, uAmb, uAir; uniform highp vec4 uEs, uOut; uniform float uFar;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float w = cityLift(p); vKind.z = 7.14 * (max(uKey.y / length(uKey.xz), 0.30) + 0.75) + 3.70; vBake.y = 0.26 * (1.0 - smoothstep(2.0, 6.0, w)); vBake.z = 0.8 * smoothstep(1.0, 3.0, w);
float r = max(vCol.r, uFar); vAir = mix(uDusk, uRim * mix(vec3(0.94, 0.78, 0.68), vec3(1.0), vCol.r), r); vBake.x = 1.0 - r;
{ float o = clamp(uOut.x - uOut.y * dot(p.xz, p.xz) + uOut.z * (sin(19.0 * p.x + 5.0 * p.z) + sin(23.0 * p.z - 7.0 * p.x)), 0.0, 1.0); vBake.w = o * o * (3.0 - 2.0 * o) * uOut.w; }

mat3 B = mat3(uCI) * mat3(modelMatrix); vec3 e = ((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * vec4(modelMatrix[3].xyz, 1.0)).xyz) * B / dot(B[0], B[0]), V = normalize(e - p), S = normalize(vec3(uKey.x, 0.0, uKey.z)), H = vec3(-V.x, 0.0, -V.z);
float nv = max(V.y, 0.0), f = 1.0 - nv, air = (1.0 - exp2(-0.10 / (nv + 0.055))) * uEs.w, k = clamp(0.36 + 0.60 * dot(p.xz, S.xz) / (length(p.xz) + 0.4 * length(e)) + 0.36 * dot(H / max(length(H), 1e-4), S) + 0.05, 0.0, 1.0); k *= k * 0.5; f *= f * f;
vWater = (vec3(0.035, 0.075, 0.105) * (uAmb * 1.7 + uSun * 0.35) + mix(uAir * vec3(0.42, 0.62, 0.95), uSun * vec3(1.0, 0.88, 0.68) * 0.66, k) * (0.30 + 0.70 * max(k, f))) * (1.0 - air) + uAir * air;
}`;
const CITY_GROUND=`varying highp vec3 vAir, vWater; uniform sampler2D uPic; uniform vec3 uLit;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uPic, vUv, vBake.z), g = texture2D(uNoise, L.xz * 210.0); float wet = clamp(3.25 - 25.0 * c.a, 0.0, 1.0), shade = clamp(3.0 * c.a - 1.25, 0.0, 1.0);
c.rgb *= 1.0 + vBake.y * (g.b - 0.5); s.sun = 1.5 * clamp(vKind.z - 22.8 * c.a, 0.0, 1.0); s.ao = 1.0 - 0.25 * shade;
s.glow = mix(uLit * (max(c.r - 0.24, 0.0) * (1.2 + 2.2 * shade)) + c.rgb * vAir, vWater * (0.72 + 2.0 * min(c.a, 0.08) + vBake.y * (g.g - 0.5)), wet);
s.alb = c.rgb * (vBake.x * (1.0 - wet));
d3Hz.y *= vBake.w;
}
`;
function*cityFans(g){
 const K=g.attributes.aKind.array,P=g.attributes.position.array,b=g.userData.box,n=K.length/4-2,lo=[9,9,9],hi=[-9,-9,-9];let m=0,w=0,k=0;
 for(let i=0;i<n;k++){if(k%8192===8191)yield;const c=K[4*i+2];m+=c-2;i+=c;}yield;
 const id=new(n>65535?Uint32Array:Uint16Array)(3*m);
 for(let i=0;i<n;k++){if(k%4096===4095)yield;const c=K[4*i+2];for(let q=1;q+1<c;q++){id[w++]=i;id[w++]=i+q;id[w++]=i+q+1;}i+=c;}
 for(let i=0;i<3*n;i++){if(i%24576===24575)yield;const v=P[i]/65535,q=i%3;if(v<lo[q])lo[q]=v;if(v>hi[q])hi[q]=v;}
 g.setIndex(new THREE.BufferAttribute(id,1));g.userData.tris=m;
 const e=b[1],v=q=>b[0][q]+(lo[q]+hi[q])/2*e[q];g.boundingSphere=new THREE.Sphere(new THREE.Vector3(v(0),v(1),v(2)),Math.hypot(...[0,1,2].map(q=>(hi[q]-lo[q])*e[q]))/2+60/CITY_U);return g;
}
function cityGeo(name){
 const g=FORMS.geo(name),b=g.userData.box;if(g.userData.laid)return g;g.userData.laid=true;
 g.userData.box=[0,1].map(i=>b[i].map(v=>v/CITY_U));g.boundingSphere.center.divideScalar(CITY_U);g.boundingSphere.radius/=CITY_U;return g;
}
SETS.city=function(K){
 const set=K.newSet('city'),Lkey=DIVE_LKEY.city,L=ZL(Lkey),U=ZF(Lkey)/2,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},P=[];
 const zAt=r=>Math.log10(2*r/DIVE.air),FINE=3.06,UP=[4.05,3.7],DOWN=[2.95,2.5],OUT=[3.55,3.35],high={value:null},HAND=REGION_CITY.hand;
 const heights=function*(){const n=96,d=new Uint8Array(4*n*n);for(let j=0;j<n;j++,yield)for(let i=0;i<n;i++){const e=((i+.5)/n-.5)*16500,s=((j+.5)/n-.5)*16500;d[4*(j*n+i)]=Math.max(0,Math.min(255,Math.round(255*PL.ground(e,-s)/400)));d[4*(j*n+i)+3]=255;}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;t.name='city heights';return t;};
 function add(name,geo,mat,o){const m=new(o.points?THREE.Points:THREE.Mesh)(geo,mat),f=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]);m.name=name;m.position.set(-f[0]/U,(stFoot()+(o.up||0))/U,-f[2]/U);m.visible=false;m.renderOrder=o.order||0;m.frustumCulled=!!o.cull;set.group.add(m);set.mats.push(mat);set.prime.push(geo);P.push(Object.assign({name,mesh:m,mat,geo},o));}
 const uLit={value:new THREE.Vector3()},uDusk={value:new THREE.Vector3()},uRim={value:new THREE.Vector3()},uFar={value:0};
 const FADE=REGION_CITY.fade.map(r=>(r/CITY_U)**2),uOut={value:new THREE.Vector4(FADE[1]/(FADE[1]-FADE[0]),1/(FADE[1]-FADE[0]),.13,1)};
 function light(Z){EARTH.light(Z);const u=D3.u,l=Math.max(u.uLamps.value,.8*sm(2.7,3.2,Z)),k=u.uKey.value;uLit.value.set(l,.56*l,.24*l);
 uFar.value=sm(3.75,4.25,Z);
 uOut.value.w=Math.min(1,Math.max(0,(HAND-Z)/REGION_CITY.slow));
 const c=u.uKeyC.value,h=.8+.5*sm(3.5,4.1,Z);uDusk.value.set((.06*c.x+.11)*h,(.06*c.y+.095)*h,(.06*c.z+.06)*h);const E=EARTH.shared();
 const y=Math.max(k.y,0),low=1/(y+.05)-E.uEs.value.x,g=4*.22*E.uGr.value.z*(y+.04)/(y+.30),S=E.uSun.value,A=E.uAmb.value,V=E.uAir.value,v=(i,k)=>(S[i]*g+.6*V[i])*2**(-k*low)+1.03*A[i];uRim.value.set(.77*v('x',.06),.78*v('y',.13),.82*v('z',.26));}
 const disc=(r,Z)=>Math.min(1,.063*Math.pow(2*r/Math.pow(10,Z),2));
 const solid=(geo,ground,dirt=[.20,.165,.135])=>D3.mat('dry',{geo,pull:true,move:ground?CITY_GMOVE:CITY_MOVE,body:ground?CITY_GROUND:CITY_BODY,uniforms:Object.assign({uHigh:high,uLit,uDusk,uRim,uFar,uOut},ground?EARTH.some('uSun','uAmb','uAir','uEs'):null,{uGround:{value:new THREE.Vector4(...dirt,1)}},{uPic:{value:FORMS.tex(ground||'crowns')}})});
 const laid=(geo,pic)=>{const m=EARTH.over(solid(geo,pic));m.depthWrite=true;lay.push(m);return m;},lay=[];
 const born=Z=>sm(UP[0],UP[1],Z),here=(p,Z)=>Z<=(p.from===undefined?99:p.from)&&Z>p.to-(p.melt?D3.meltW(Z):0),count=(p,Z)=>(p.geo.index?p.geo.index.count:p.geo.attributes.position.count);
 const built=function*(){
 high.value=yield*heights();yield;
 for(const[n,from,to]of[['core',HAND,3.95],['ground',HAND,zAt(2300)]]){const g=cityGeo('city.'+n);yield;add('ground',g,laid(g,'C2'),{up:n==='core'?-5:.8,from,to,order:8,share:Z=>.08*disc(2300,Z)});yield;}
 {const h=cityGeo('city.land');yield;add('ground',h,laid(h,'C1'),{up:.8,from:HAND,to:zAt(2300),order:8,share:Z=>.24*disc(8000,Z)});yield;}
 const t=FORMS.tex('crowns');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;
 for(const[n,d]of[['mid',DOWN],['outer',OUT]]){const g=yield*cityFans(cityGeo('city.'+n));add(n,g,solid(g),{from:UP[0],to:d[1],share:Z=>.05*disc(5000,Z),born:Z=>born(Z)*(1-sm(d[0],d[1],Z))});yield;}
 for(let i=0;FORMS.has('mesh','city.near'+i);i++){const g=yield*cityFans(cityGeo('city.near'+i));add('near '+i,g,solid(g),{from:FINE,to:i?1.2:1.72,cull:true,share:.05,over:1.25,melt:true});yield;}
 {const c=yield*cityFans(cityGeo('city.coarse'));add('coarse',c,solid(c),{from:UP[0],to:FINE,share:Z=>.15*disc(3000,Z),born,melt:true});yield;}
 {const g=cityGeo('city.marks');yield;add('marks',g,solid(g,null,[.055,.085,.04]),{from:UP[0],to:.9,share:Z=>.085*disc(4000,Z),born});yield;}
 const s=cityGeo('city.lamps'),g=new THREE.BufferGeometry();for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);g.userData=s.userData;g.boundingSphere=s.boundingSphere;yield;
 add('lamps',g,D3.mat('lamp',{geo:g,pull:true,move:CITY_LAMPS,uniforms:{uHigh:high,uDot:{value:new THREE.Vector4(9/U,2.8,6,2.2)}}}),{points:true,up:.8,order:20,from:HAND,to:2.62,share:.01});
 };
 return Object.assign(set,{
 L,Lkey,child:diveChild('city'),files:['city'],far:'C1',prime:[],labels:[],
 build(){P.length=0;return built();},
 drawn:Z=>Z<=HAND&&Z>zAt(480),
 update(S){const Z=S.dz;light(Z);for(const p of P){const on=p.mesh.visible=here(p,Z);if(!on)continue;if(p.born)p.mat.uniforms.uBorn.value=p.born(Z);if(p.melt||p.from===UP[0])D3.melt(p.mat,p.from===FINE?FINE-Z:p.from===UP[0]?(UP[0]-Z)*D3.meltW(Z)/.06:Infinity,p.to===FINE?FINE-Z:-Infinity,D3.meltW(Z),0);
 p.mesh.renderOrder=p.mat.userData.d3.melts?p.from===FINE?8.7:8.6:p.order||0;}
 {const h=Z<=UP[0]?12*(1-born(Z)):0;for(const m of lay){m.polygonOffset=h>0;m.polygonOffsetUnits=14e4*h/Math.pow(10,Z);}}},
 load(Z){return P.filter(p=>here(p,Z)).map(p=>({family:p.mat.userData.d3.family,share:typeof p.share==='function'?p.share(Z):p.share,over:p.over||1.05,ops:D3.ops(p.mat).f,name:p.name}));},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!set.drawn(Z))return c;for(const p of P)if(here(p,Z)){c.draws++;if(p.points)c.points+=count(p,Z);else c.tris+=count(p,Z)/3;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.city,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
const PARK_LEAF_MOVE=`uniform vec4 uWind, uGreen;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vCol.rgb = vec3(vCol.rg, vCol.b + uGreen.w * vCol.g) * uGreen.xyz;
if (vKind.x > 4.5) {
vec4 k = q; q = vec4(0.0, 0.0, 0.0, 1.0); mat3 A = mat3(uCI) * mat3(modelMatrix); A /= length(A[0]);
vec3 e = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz), r = normalize(vec3(e.z + 1e-4, 0.0, -e.x)), u = cross(e, r);
float up = step(0.5, e.y), w = mix(smoothstep(0.20, 0.34, e.y), smoothstep(0.65, 0.78, e.y), up); w = vKind.z > 0.5 ? w : 1.0 - w;
#ifdef D3_CROWD
w = min(w, smoothstep(0.0, 0.07, uZ - iWin.y));
#endif
w = min(1.0, 1.7 * w * uBorn); float m = k.w < 0.0 ? -1.0 : 1.0;
vUv = vec2(floor(k.y * 8.0 + 0.5) + 0.5 + m * (vUv.x - 0.5), up + vKind.z + vUv.y) * vec2(170.0 / 1024.0, 170.0 / 512.0);
p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A);
vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;
vKind.y = mix(1.02, 0.20, w); return;
}
vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);
if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }
p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
if (uWind.w == 0.0) { float b = smoothstep(0.0, 0.3, iWin.x - uZ); p *= b; }
#endif
float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uCI * (modelMatrix * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0))).xyz;
w = normalize(mat3(uCI) * mat3(modelMatrix) * d3Turn(q, w)); float s = abs(dot(w, normalize((uCI * vec4(cameraPosition, 1.0)).xyz - c)));
vKind.y = vKind.y > 0.0 ? mix(1.1, 0.42, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? 0.42 : -1.0;
if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uCI) * mat3(modelMatrix))));
}`;
const PARK_LEAF=`uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLeaf, vUv); if (c.a < s.wet) discard;
if (vKind.x > 4.5) {
s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.23, 1.43, 1.60) + min(s.sun, 0.45) * vec3(0.95, 0.13, -1.33));
} else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); }
d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
const PARK_WHEEL_MOVE=`void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));
if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 c = (uCI * (modelMatrix * vec4(p, 1.0))).xyz, e = (uCI * vec4(cameraPosition, 1.0)).xyz - c;
float t = (1.0 - vBake.z) * uThickMax, w = max(0.55 * abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), 1.0);
p += n * t * (w - 1.0); float o = 1.0 - 1.0 / w, d = smoothstep(0.02, 0.20, normalize(e).y);
vCol.rgb = mix(vCol.rgb, vec3(0.075, 0.115, 0.035), o * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = o * (1.0 - d);
}`;
const PARK_WHEEL='void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
const PARK_LAWN=`uniform sampler2D uLawn, uTurf; uniform vec3 uLie; uniform float uIn;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLawn, L.xz * uLie.x + 0.5); vec3 f = texture2D(uTurf, L.xz * uLie.y).rgb;
s.alb = mix(s.alb, c.rgb, s.thin) * mix(vec3(1.0), f * 2.0, uLie.z * s.wet); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin); d3Hz.y *= (1.0 - vUv.x) * uIn;
}
`;
D3.u.uLeaf={get value(){return FORMS.has('tex','park.leaf')?FORMS.tex('park.leaf'):null;}};
D3.u.uWind={value:new THREE.Vector4(.16,.035,.5,.05)};
const parkGreen=(geo,wind,pic)=>{const m=D3.mat('leaf',{geo,side:'both',pull:true,crowd:true,move:PARK_LEAF_MOVE,body:PARK_LEAF,uniforms:Object.assign({uGround:{value:new THREE.Vector4(.108,.176,.042,1)},uGreen:{value:new THREE.Vector4(...(wind?[1,1,1,0]:[.52,.57,.66,.07]))}},wind?{uWind:{value:new THREE.Vector4(...wind)}}:null,pic?{uLeaf:{value:FORMS.tex(pic)}}:null)});m.defines.D3_GROWN=1;return m;};
const PARK_PIN='uniform highp vec4 uPin;\nvoid d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vec3 d = p - uPin.xyz; if (dot(d.xz, d.xz) < uPin.w) p = uPin.xyz; }';
const parkLawn=(geo,name,wide,turf,over='park.turf',each=1.1)=>{const f=FORMS.tex(over);f.wrapS=f.wrapT=THREE.RepeatWrapping;return D3.mat('dry',{geo,pull:true,move:PARK_PIN,body:PARK_LAWN,uniforms:{uPin:{value:new THREE.Vector4(0,0,0,0)},uLawn:{value:FORMS.tex(name)},uTurf:{value:f},uLie:{value:new THREE.Vector3(1/wide,1/each,turf)},uIn:{value:1}}});};
function*parkCopies(name,of,level,some,part=1){
 const s0=FORMS.geo(of,level),s=part===1?s0:Object.assign(s0.clone(),{index:new THREE.BufferAttribute(s0.index.array.slice(0,3*Math.round(part*s0.index.count/3)),1),userData:Object.assign({},s0.userData,{tris:Math.round(part*s0.index.count/3)}),boundingSphere:s0.boundingSphere});
 const all=FORMS.crowd(name),FOUR=[['iPos','pos',4],['iQuat','quat',4],['iTint','tint',4],['iWin','win',2]],I=[];
 for(let i=0;i<all.n;i++){if(i%1024===1023)yield;const r=Array.isArray(some)?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(!some||(typeof some==='function'?some(i):r>=some[0]&&r<some[1]))I.push(i);}
 const pick=function*(I){const c={};for(const[,k,w]of FOUR){const a=all[k],q=c[k]=new a.constructor(w*I.length);for(let j=0;j<I.length;j++){if(j%1024===1023)yield;for(let e=0;e<w;e++)q[w*j+e]=a[w*I[j]+e];}}return c;};
 const crowd=(c,name)=>{const g=new THREE.InstancedBufferGeometry();g.name=name;g.index=s.index;for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);for(const[k,q,w]of FOUR)g.setAttribute(k,new THREE.InstancedBufferAttribute(c[q],w,w===4&&q!=='pos'&&!(c[q]instanceof Float32Array)));g.userData=Object.assign({},s.userData,{leave:null,win:c.win,n:I.length});g.boundingSphere=s.boundingSphere;g.instanceCount=0;return g;};
 yield;const g=crowd(some?yield*pick(I):all,name);
 yield;const O=I.slice().sort((a,b)=>all.win[2*b]-all.win[2*a]);yield;g.userData.born=crowd(yield*pick(O),name+' born');return g;
}
function parkSet(K,key,o){
 const set=K.newSet(key),Lkey=DIVE_LKEY[key],L=ZL(Lkey),U=ZF(Lkey)/2,f=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]),y0=stFoot()/U,P=[];
 const at=(e,n,h=0)=>[(e-f[0])/U,y0+h/U,(-n-f[2])/U],here=(p,Z)=>Z<=(p.from===undefined?99:p.from)&&Z>(p.to===undefined?-99:p.to);
 const half=(w,n,f)=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;if(f(w,m))a=m+1;else b=m;}return a;},ZN={v:0},stays=(w,m)=>w[2*m+1]<ZN.v,born=(w,m)=>w[2*m]>=ZN.v;
 const which=(g,Z)=>{const u=g.userData;if(!u.win)return 1;ZN.v=Z;const a=half(u.win,u.n,stays),b=half(u.born.userData.win,u.n,born);return a<=b?a:-b;},inWin=(g,Z)=>Math.abs(which(g,Z));
 const real=(g,Z,n)=>{const u=g.userData;if(!u.win)return 1;let k=0;for(let i=0;i<n;i++)if(u.win[2*i]>=Z)k++;return k;};
 const add=p=>{const m=p.mesh=new THREE.Mesh(p.geo,p.mat);m.name=p.name;m.frustumCulled=false;m.visible=false;m.renderOrder=p.order||0;if(!p.laid){m.scale.setScalar(1/U);m.position.set(...at(...(p.at||[0,0,0])));if(p.turn)m.rotation.y=p.turn;}set.group.add(m);set.mats.push(p.mat);set.prime.push(p.geo);const b=p.geo.userData.born;if(b){const q=p.twin=m.clone();q.geometry=b;set.group.add(q);set.prime.push(b);}P.push(p);};
 const steps=o.steps(add,{L,U,at});
 const pxOf=(p,Z)=>{const s=Math.pow(10,L-Z),a=at(p.at[0],p.at[1],(p.at[2]||0)+p.mid);return D3.px(a.map(v=>v*s),p.size/U*s);};
 return Object.assign(set,{
 L,Lkey,child:diveChild(key),files:o.files||['park'],far:o.far,prime:[],labels:[],drawn:o.drawn,
 *build(){for(const s of steps){yield*diveOf(s());yield;}},
 update(S){const Z=S.dz;for(const p of P){const n=here(p,Z)&&(!p.on||p.on(Z))?which(p.geo,Z):0;p.mesh.visible=n>0;if(p.twin)p.twin.visible=n<0;if(!n)continue;if(p.twin)(n>0?p.geo:p.twin.geometry).instanceCount=Math.abs(n);if(p.pin)p.mat.uniforms.uPin.value.set(...(p.laid?at(0,0,0):[0,0,0]),Math.pow(ST_PIN*Math.pow(10,Z-L)*(p.laid?1:U),2));if(p.born)p.mat.uniforms.uBorn.value=p.born(Z);if(p.melt)p.mat.uniforms.uIn.value=Math.min(1,(p.from-Z)/.05);if(p.count)p.geo.setDrawRange(0,p.count(Z));}},
 load(Z){return P.filter(p=>here(p,Z)&&(!p.on||p.on(Z))&&inWin(p.geo,Z)).map(p=>({family:p.mat.userData.d3.family,share:typeof p.share==='function'?p.share(Z):p.share,over:p.over||1,ops:D3.ops(p.mat).f,name:p.name}));},
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]},models={};
 for(const p of P){
 const on=here(p,Z)&&(!p.on||p.on(Z)),n=on?inWin(p.geo,Z):0;if(p.size){const m=models[p.model]=models[p.model]||{name:p.model,px:pxOf(p,Z),level:-1,levels:FORMS.stats(p.model).px.map((px,i)=>({px,tris:FORMS.geo(p.model,i).userData.tris})),here:here(p,Z)};if(n)m.level=p.level;}
 if(n){c.draws++;c.tris+=p.count?p.count(Z)/3:p.geo.userData.tris*n;}
 }
 c.models=Object.values(models);return c;
 },
 shown:Z=>P.reduce((s,p)=>{const n=here(p,Z)&&(!p.on||p.on(Z))?inWin(p.geo,Z):0;return s+(n?(p.count?p.count(Z)/3:p.geo.userData.tris*real(p.geo,Z,n)):0);},0),
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
}
const PARK_EDGE=[[0,640],[45,660],[80,900],[100,985],[125,985],[140,800],[160,560],[185,500],[215,480],[250,500],[285,590],[320,640],[360,640]];
const parkEdge=(e,n)=>{const b=(Math.atan2(e,n)*180/Math.PI+360)%360;let i=0;while(PARK_EDGE[i+1][0]<b)i++;const[a,r]=PARK_EDGE[i],[c,s]=PARK_EDGE[i+1],t=(b-a)/(c-a);return r+(s-r)*t*t*(3-2*t);};
function*parkFill(all){
 const D=Math.PI/180,B=PL.avenue.bearing*D,A=PL.avenue.points[0],N=210,off=new Set();let k=0;
 for(let i=0;i<all.n;i++){
 if(i%512===511)yield;const p=all.pos.subarray(4*i,4*i+4);if(Math.hypot(p[0],p[2])<=parkEdge(p[0],-p[2]))continue;let set=false;
 while(k<N&&!set){k++;const b=(78+62*(k*.618034%1))*D,u=k*.754878%1,s=Math.sin(b),c=Math.cos(b),to=parkEdge(s,c)-8,r=to-8-135*u,e=r*s,n=r*c;if(Math.abs((e-A[0])*Math.cos(B)-(n-A[1])*Math.sin(B))<21)continue;p[0]=e;p[2]=-n;set=true;}
 if(!set)off.add(i);
 }
 return i=>!off.has(i);
}
SETS.park=function(K){
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},zAt=r=>Math.log10(2*r/DIVE.air),HAND=1.5,OUT=-.5,WHEEL=.02,BORN=4.05;
 const wheelPx=Z=>{const u=Math.pow(10,Z)/2;return 65*1428/Math.hypot(86,122+3.333*u,34-1.944*u);};
 const set=parkSet(K,'park',{far:'P1',drawn:Z=>Z<=BORN&&Z>OUT,steps:(add,{U,at})=>[
 function*(){
 const g=FORMS.geo('park.woods'),P=g.attributes.position,C=g.attributes.aCol,S=g.attributes.aKind,b=g.userData.box,one=P.array instanceof Float32Array,n=P.count,w=P.itemSize,at=new Float32Array(3*n),thin=new Uint16Array(2*n),sum=[0,0,0,0];
 for(let i=0;i<n;i++){if(i%256===255)yield;for(let k=0;k<3;k++)at[3*i+k]=b[0][k]+P.array[w*i+k]/(one?1:65535)*b[1][k];if(at[3*i+1]<.25&&S.array[S.itemSize*i+1]>250){for(let k=0;k<3;k++)sum[k]+=C.array[4*i+k];sum[3]++;}}
 for(let i=0;i<n;i++){
 if(i%256===255)yield;const x=at[3*i],z=at[3*i+2],r=Math.hypot(x,z),e=parkEdge(x,-z);if(at[3*i+1]>.25){at[3*i+1]=1.9;continue;}
 const out=r>1020,q=out?e+60:Math.min(r,e-30);at[3*i]*=q/r;at[3*i+2]*=q/r;at[3*i+1]=r>400?1.6:at[3*i+1];if(out)thin[2*i]=65535;
 if(r>500){for(let k=0;k<3;k++)C.array[4*i+k]=sum[k]/sum[3];S.array[S.itemSize*i+1]=255;}
 }
 g.setAttribute('position',new THREE.BufferAttribute(at,3));g.userData.box=[[0,0,0],[1,1,1]];g.setAttribute('aUv',new THREE.BufferAttribute(thin,2,true));
 yield;const m=parkLawn(g,'P1',512,1,'park.canopy',128);EARTH.over(m).depthWrite=true;add({name:'ground',geo:g,mat:m,pin:true,order:9,from:BORN,melt:true,to:zAt(206),share:Z=>.5*sm(1.6,2.6,Z)+.05});yield;const g1=FORMS.geo('park.ground');add({name:'ground',geo:g1,pin:true,mat:parkLawn(g1,'P1',512,1,'park.sward',16),from:BORN-.04,to:OUT,share:Z=>.7*sm(-.6,.8,Z)+.1});yield;const g2=FORMS.geo('park.middle');add({name:'ground',geo:g2,pin:true,mat:parkLawn(g2,'P1',512,1,'park.sward',16),from:BORN-.04,to:HAND,share:Z=>.8*sm(2.6,1.2,Z)});
 },
 function*(){const[w,s]=[geoLocal(...PL.geo.wheel),geoLocal(...PL.geo.spot)],e=(w[0]-s[0])*1e3,n=(w[1]-s[1])*1e3,px=FORMS.stats('park.wheel').px;for(const[i,p]of px.entries()){yield;const geo=FORMS.geo('park.wheel',i);add({name:'wheel '+i,model:'park.wheel',level:i,size:ZF('wheel_h'),mid:ZF('wheel_h')/2,at:[e,n,0],turn:Math.PI-PL.geo.wheelAxle*Math.PI/180,geo,mat:D3.mat('dry',{geo,gloss:true,pull:true,move:PARK_WHEEL_MOVE,body:PARK_WHEEL,uniforms:{uPx:{get value(){return D3.u.uPx.value;}}}}),to:WHEEL,on:Z=>{const v=wheelPx(Z);return v>=p&&(i===0||v<px[i-1]);},share:Z=>.02,born:Z=>sm(3.12,2.9,Z)});}},
 function*(){for(const[n,of]of[['solo0','solitary'],['a0','tree.a'],['b0','tree.b'],['c0','tree.c'],['cards','card']]){const far=n==='cards';const some=far?yield*parkFill(FORMS.crowd('park.wood.'+n)):null;const geo=yield*parkCopies('park.wood.'+n,'park.'+of,0,some),mat=parkGreen(geo,null,far?'park.trees':null);add({name:'wood '+n,geo,mat,order:far?0:-1,to:OUT,share:far?Z=>.06+.34*sm(1.0,2.3,Z):n==='solo0'? .06:.025,over:far?2.2:1.6,born:far?Z=>sm(3.12,2.8,Z):()=>1});yield;}},
 function*(){
 const all=FORMS.geo('park.people'),I=all.index.array,A=all.attributes.position,b=all.userData.box,v=(i,k)=>b[0][k]+A.array[A.itemSize*i+k]/(A.normalized?65535:1)*b[1][k],L=[[],[]];
 for(let i=0;i<I.length;i+=3){if(i%1536===1533)yield;L[Math.hypot(v(I[i],0),v(I[i],2))<60?0:1].push(I[i],I[i+1],I[i+2]);}
 for(const[far,l]of[[0,L[0].concat(L[1])],[1,L[1]]]){yield;const geo=new THREE.BufferGeometry();for(const k in all.attributes)geo.setAttribute(k,all.attributes[k]);geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l),1));geo.userData=Object.assign({},all.userData,{tris:l.length/3});geo.boundingSphere=all.boundingSphere;geo.name=all.name;
 const mat=parkLawn(geo,'P1',512,1,'park.sward',16);mat.uniforms.uGround={value:new THREE.Vector4(.108,.176,.042,1)};add({name:'folk',geo,mat,from:far? .3:2.55,to:far? .02:OUT,share:.01,count:Z=>(far||Z>.3?l.length:L[0].length),born:far?Z=>1-sm(.3,.03,Z):Z=>sm(2.55,2.15,Z)});}
 },
 ]});
 return set;
};
SETS.picnic=function(K){
 const GONE=-.7,HAND=1.5,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 return parkSet(K,'picnic',{far:'P2',drawn:Z=>Z<=HAND&&Z>GONE,files:['park','blanket'],steps:add=>[
 ()=>{const geo=FORMS.geo('park.lawn');add({name:'ground',geo,mat:parkLawn(geo,'P2',64,1),from:HAND,to:GONE,share:Z=>.75-.25*sm(0,-1,Z)});},
 function*(){
 for(const[n,sway,share,some,part]of[['tuft',.004,.03],['grass',.006,.12,[0,9]],['grass',.006,.04,[9,99],.5],['daisy',.004,.01,[0,4.5]]]){const geo=yield*parkCopies('park.grow.'+n,'park.'+n,0,some,part);add({name:n,geo,mat:parkGreen(geo,[sway,sway*.4,9,0]),from:{tuft:.88,daisy:.75}[n],to:GONE,share:Z=>share*sm(1,0,Z),over:1.3});yield;}},
 ]});
};
const BLANKET_WORK='flat varying vec3 vMx, vMy, vMz, vLit;\n';
const BLANKET_MOVE=BLANKET_WORK+`void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 A = mat3(uCI) * mat3(modelMatrix); vMx = normalize(A[0]); vMy = normalize(A[1]); vMz = normalize(A[2]); vLit = uKeyC * 0.10;
float u = step(abs(vKind.x - 1.0), 0.5); vCol.rgb = vec3(0.075, 0.055, 0.034) * u; vKind.y *= (1.43 + 0.85 * u) * uBorn;
}`;
const BLANKET_BODY=BLANKET_WORK+`uniform sampler2D uWool, uLie;
void d3Body(inout Surf s, vec3 L) {
vec4 f = texture2D(uLie, vUv); vec2 h = f.xz * 2.0 - 1.0;
s.alb += texture2D(uWool, vUv * 8.0 + vKind.x * 0.578125).rgb * vKind.y; s.glow = s.alb * vLit;
s.N = mix(s.N, vMx * h.x + vMy * (1.0 - 0.55 * dot(h, h)) + vMz * h.y, vKind.w); s.ao = mix(s.ao, f.y, vKind.w); s.sun = mix(s.sun, f.w, vKind.w);
}`;
const BLANKET_GONE={value:1e4};
const blanketFar=geo=>D3.mat('dry',{geo,leave:true,uniforms:{uGone:BLANKET_GONE,uGround:{value:new THREE.Vector4(.108,.176,.042,1)}}});
const blanketMat=(geo,l)=>{
 if(l>2)return blanketFar(geo);
 const wool=FORMS.tex('blanket.wool'),lie=FORMS.tex('blanket.light');wool.wrapS=wool.wrapT=THREE.RepeatWrapping;
 return D3.mat('dry',{geo,leave:true,move:BLANKET_MOVE,body:BLANKET_BODY,uniforms:{uGone:BLANKET_GONE,uWool:{value:wool},uLie:{value:lie},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}}});
};
const blanketThings=geo=>bodyWet(geo,{uHow:{value:new THREE.Vector3(1,0,.28)},uWrapA:{v:new THREE.Vector3(),get value(){return this.v.setScalar(D3.u.uWrap.value.x);}},uWrapB:{v:new THREE.Vector3(),get value(){return this.v.setScalar(D3.u.uWrap.value.y);}},uThruC:{value:new THREE.Vector3()},uStrip:{value:new THREE.Vector4(0,0,0,100)},
 uGone:BLANKET_GONE,uGrainK:{value:46},uGrainA:{value:.45},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}});
function*D3_BLANKET(set,K,F){
 const G=new THREE.Group(),LET=[-1.2,-.92],FROM=.95,at=[0,0,0],none={update(){},load:()=>[],counts:()=>({draws:0,tris:0,points:0,segs:0,glass:0,models:[]})};G.name='d3:blanket';set.group.add(G);
 if(!FORMS.has('mesh','blanket.cloth')){console.warn('dive3: data/blanket.bin is not loaded (body.js names it in `files`)');return none;}
 const parts=[];for(const[name,mat,share]of[['blanket.cloth',blanketMat,Z=>Math.min(.5,.2*Math.pow(10,.3-Z))],['blanket.things',blanketThings,Z=>Math.min(.08,.02*Math.pow(10,.3-Z))]]){
 const f=FORMS.figure(name,yield*diveMats(name,l=>mat(FORMS.geo(name,l),l))),b=FORMS.geo(name,0).userData.box,size=Math.max(...b[1]);G.add(f);
 f.children.forEach(o=>set.mats.push(o.material));parts.push({name,f,size,mid:b[0].map((v,i)=>v+b[1][i]/2),share,let:LET[name==='blanket.things'?1:0],k:-1,stats:FORMS.stats(name)});yield;
 }
 const on=(p,Z)=>Z>p.let&&(p.name!=='blanket.things'||Z<FROM);
 const px=(p,Z)=>{const s=Math.pow(10,set.L-Z);for(let i=0;i<3;i++)at[i]=p.mid[i]*s;return D3.px(at,p.size*s);};
 const level=(p,w)=>{const P=p.stats.px;if(w<P[P.length-1]*2/3)return-1;const i=P.findIndex(v=>w>=v);return i<0?P.length-1:i;};
 return{
 update(S){const Z=S.dz;BLANKET_GONE.value=D3.leave(Z,-1.02,-1.45,9,2);for(const p of parts)p.f.at(Z,on(p,Z)?px(p,Z):0);},
 load(Z){return Z>LET[0]?parts.filter(p=>on(p,Z)&&level(p,px(p,Z))>=0).map(p=>{const m=p.f.children[0].material;return{family:m.userData.d3.family,share:p.share(Z),over:1,ops:D3.ops(m).f,name:p.name};}):[];},
 counts(Z){
 const c=none.counts();for(const p of parts){const w=px(p,Z),k=on(p,Z)?level(p,w):-1;c.models.push({name:p.name,px:w,level:k,levels:p.stats.tris.map((tris,i)=>({tris,px:p.stats.px[i]})),here:on(p,Z)});if(k>=0){const q=p.f.count(Z,w);c.draws+=q.draws;c.tris+=q.tris;}}
 return c;
 },
 };
}
function*D3_INNER(set,K,F){
 const{THREE}=K,L=set.L,UL=ZF('size_liver')/2,UP=ZF('size_person')/2,IN=[0,-.56],WALL=[-.39,-.50],AWAY=[-1.85,-2.15];
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},px=(m,Z)=>DIVE_PX*m/UP*Math.pow(10,L-Z);
 const N={uHow:{value:new THREE.Vector3(1,0,-1)},uGrainK:{value:6},uGrainA:{value:.3}};
 const mat=n=>l=>bodyWet(FORMS.geo(n,l),N);
 {
 const g=FORMS.geo('organs.rest',0),A=g.attributes.position,C=g.attributes.aCol,b=g.userData.box,navy=[46,58,92],q=[0,0,0];
 for(let i=0;i<A.count;i++){if(i%256===255)yield;for(let k=0;k<3;k++)q[k]=(b[0][k]+A.array[A.itemSize*i+k]/(A.normalized?65535:1)*b[1][k])*UL/UP+set.F[k];const y=diveFromBody(q)[1],w=sm(-.040,-.050,y);if(w>0)for(let k=0;k<3;k++)C.array[4*i+k]+=(navy[k]-C.array[4*i+k])*w;}}
 const P=[{name:'organs.window',wide:.140,z:[WALL[0],AWAY[1]]},{name:'organs.cage',wide:.280,z:IN},{name:'organs.rest',wide:.250,z:IN}];
 for(const p of P){yield;p.g=FORMS.figure(p.name,yield*diveMats(p.name,mat(p.name)));p.g.scale.setScalar(UL/UP);p.g.visible=false;set.group.add(p.g);for(const m of p.g.children){m.updateMatrix();set.mats.push(m.material);}p.tris=p.g.children.map((m,i)=>{const g=FORMS.geo(p.name,i);return g.index.count/3;});p.px=p.tris.map((t,i)=>({px:FORM_PX(p.name,i),tris:t}));}
 const on=(p,Z)=>Z<p.z[0]&&Z>p.z[1],level=(p,Z)=>{if(!on(p,Z))return-1;const w=px(p.wide,Z);return Math.max(0,p.px.findIndex((l,i)=>w>=l.px||i===p.px.length-1));};
 return{
 update(S){
 const Z=S.dz;N.uHow.value.y=sm(-1.2,-1.5,Z);const gone=D3.leave(Z,AWAY[0],AWAY[1],12,8.8);
 for(const p of P){p.g.visible=on(p,Z);if(!p.g.visible)continue;p.g.at(Z,px(p.wide,Z));for(const m of p.g.children)m.material.uniforms.uGone.value=gone;}
 const w=P[0].g;if(w.visible&&w.children[1].visible)w.children[1].material.uniforms.uMorph.value=sm(WALL[0],WALL[1],Z);
 },
 load(Z){const w=on(P[0],Z),o=on(P[1],Z),f=w&&P[0].g.children[0].material,out=[];if(o)out.push({family:'wet',share:Math.min(.42,.16*Math.pow(10,-Z)),over:1.25,ops:D3.ops(P[1].g.children[0].material).f,name:'organs'});if(w)out.push({family:'wet',share:Math.min(.45,.07*Math.pow(10,-2*(Z+.3)))*(1-.6*sm(-1.3,-2,Z)),over:1.2,ops:D3.ops(f).f,name:'window'});return out;},
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};
 for(const p of P){const k=level(p,Z);c.models.push({name:p.name,px:px(p.wide,Z),level:k,levels:p.px,here:k>=0});if(k>=0){const q=p.g.count(Z,px(p.wide,Z));c.draws+=q.draws;c.tris+=q.tris;}}
 return c;
 },
 };
}
const FORM_PX=(name,i)=>{const s=FORMS.stats(name);return s.px?(Array.isArray(s.px)?s.px[i]:s.px):0;};
const BODY_AIR=`uniform vec3 uAx, uAy, uAz, uHow; uniform float uAir;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec2 b = vec2(dot(p, uAx), dot(p, uAy)), c = (b - vec2(0.045, 0.110)) * vec2(6.2, 5.0);
p += uAz * (uAir * exp(-dot(c, c)) * smoothstep(-0.10, 0.06, dot(p, uAz)));
vBake.w = min(vKind.z / 340.0, 0.28);
if (uHow.x > 0.5) { if (uHow.z >= 0.0) vBake.w = uHow.z; vBake.y = mix(vBake.y, 0.8, uHow.y); return; }
vBake.w *= min(uGrainA / 0.35, 1.0);

if (vKind.x > 4.5) p -= uAz * (0.05 * uHow.z);

if (vKind.x + 1.0 - vKind.w < 0.1 && uZ > -0.3) p = vec3(0.0);

if (vKind.x < 1.5) vCol.rgb *= mix(vec3(1.22, 1.03, 0.90), vec3(1.0), smoothstep(0.0, 0.7, vBake.y));
}`;
const BODY_SKIN='void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + vBake.w * (d3G.z - 0.5); s.rough += (d3G.w - 0.5) * vBake.w; }\n';
const BODY_GLASS_AIR=BODY_AIR.replace('void d3Move','varying vec2 vGl; uniform vec4 uGl; uniform vec2 uVeil;\nvoid d3Move').replace(/}$/,`  mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - A * p);
float e = 1.0 - max(dot(normalize(A * n), v), 0.0), far = length((b - uGl.xy) * uGl.zw); vGl.y = uVeil.x * (1.0 - smoothstep(0.80, 1.16, far));
vKind.y = max(vKind.y, 0.8 * vGl.y); vGl.y *= 0.93 - 0.55 * e * e;

float in1 = vKind.w; vKind.y *= 1.0 - in1 * uVeil.x; vGl.y = mix(vGl.y, uVeil.x * (1.0 - smoothstep(1.5, 1.9, far)), in1);
if (vKind.x > 7.5) vCol.rgb = mix(vCol.rgb, vec3(0.79, 0.72, 0.56), smoothstep(0.0, 0.3, vGl.y));
vGl.x = 1.0 - vGl.y; vCol.rgb *= vGl.x;
}`);
const BODY_GLASS=BODY_SKIN+`varying vec2 vGl; uniform vec2 uVeil;
vec4 d3Thin(vec3 c) {
c = mix(c, vFar.rgb * vGl.x, d3Hz.x);
c = uFin > 0.5 ? d3Curve(c + 0.12 * vGl.y) - 0.4234 * vGl.y : min(c, vec3(8.0));
return vec4(c, vGl.x) * (d3Hz.y * uVeil.y);
}
`;
const bodyWet=(geo,uniforms)=>D3.mat('wet',{geo,grain:true,leave:true,morph:true,move:BODY_AIR,body:BODY_SKIN,uniforms:Object.assign({uAx:{value:new THREE.Vector3(1,0,0)},uAy:{value:new THREE.Vector3(0,1,0)},uAz:{value:new THREE.Vector3(0,0,1)},uAir:{value:0},uHow:{value:new THREE.Vector3(1,0,-1)}},geo.attributes.aFrom?null:{uMorph:{get value(){return 1;},set value(v){}}},uniforms)});
SETS.body=function(K){
 const{THREE}=K,set=K.newSet('body'),key='body',L=ZL('size_person'),U=ZF('size_person')/2,PX=[354,151,30,10],WIDE=1.7/U,FO=PL.body.Fo;
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},mix=(a,b,f)=>a+(b-a)*f;
 const GLASS=[.02,-.20],LID=[-.34,-.50],SHUT=[-.42,-.56],LEAVE=[-1.02,-1.22,9,4],GONE=-1.62,LIMBS=-1.2;
 const ring=y=>{const T=PL.body.stations,h=y+.877;let i=0;while(i<T.length-2&&h<T[i+1][0])i++;const f=sm(T[i][0],T[i+1][0],h),[w,a,b]=[1,2,3].map(k=>T[i][k]+(T[i+1][k]-T[i][k])*f);return[.030,w,(a+b)/2,(a-b)/2,PL.body.exponent?PL.body.exponent(h):2.4];};
 const edge=(y,a)=>{const[x,w,z,d,n]=ring(y),c=Math.cos(a),s=Math.sin(a);return[x+w*Math.sign(c)*Math.pow(Math.abs(c),2/n),y,z+d*Math.sign(s)*Math.pow(Math.abs(s),2/n)];};
 let own=null,trio,body,trunk,glass,lid,more=[];
 const V=v=>new THREE.Vector3(...v),wide=Z=>DIVE_PX*WIDE*Math.pow(10,L-Z),level=Z=>{const w=wide(Z);if(w<PX[3]*2/3)return-1;const i=PX.findIndex(p=>w>=p);return i<0?3:i;};
 const N={uAx:{value:V([1,0,0])},uAy:{value:V([0,1,0])},uAz:{value:V([0,0,1])},uGl:{value:new THREE.Vector4(0,0,1,1)},uAir:{value:0},uHow:{value:V([0,0,0])},uGone:{value:1e4},uWrapA:{value:V([.77,.88,.92])},uWrapB:{value:V([.23,.12,.08])},uGrainK:{value:42.5},uGrainA:{value:.35},uGround:{value:new THREE.Vector4(.108,.176,.042,1)}};
 const skin=geo=>bodyWet(geo,N);
 function thin(geo,uniforms){
 const m=D3.mat('wet',{geo,grain:true,move:BODY_GLASS_AIR,body:BODY_GLASS,uniforms:Object.assign({},N,uniforms)}),line='gl_FragColor = d3FinO(d3Light(s, V));';
 if(!m.fragmentShader.includes(line))throw new Error('dive3 body: look.js ends its pixels another way now, and the glass with it');
 m.fragmentShader=m.fragmentShader.replace(line,'gl_FragColor = d3Thin(d3Light(s, V));');m.name='d3-skin-glass';
 m.transparent=true;m.premultipliedAlpha=true;m.depthWrite=true;return m;
 }
 const glassy=Z=>Z<GLASS[0]&&Z>SHUT[1],lidOn=Z=>level(Z)===0&&Z>LID[1],tris=(n,k)=>{const g=FORMS.geo(n,k);return(g.index?g.index.count:g.attributes.position.count)/3;};
 const person={
 update(S,t){
 const Z=S.dz,w=wide(Z),k=level(Z),see=glassy(Z),o1=Math.min(1,Math.max(0,(Z-SHUT[0])/(SHUT[1]-SHUT[0]))),out=.6*o1+.4*sm(0,1,o1),near=sm(GLASS[0],GLASS[1],Z);
 body.visible=Z>LIMBS;trunk.visible=Z>GONE;if(body.visible)body.at(Z,w);if(trunk.visible)trunk.at(Z,w);N.uGone.value=D3.leave(Z,...LEAVE);N.uHow.value.z=sm(-.98,-1.16,Z);
 const M=trunk.children[0];glass.visible=see&&M.visible;if(see)M.visible=false;lid.visible=lidOn(Z);lid.renderOrder=near<1?3:4;
 lid.material=lid.userData[see?'thin':'skin'];
 for(const m of trio){m.uniforms.uMorph.value=M.material.uniforms.uMorph.value;m.uniforms.uBorn.value=1;}
 const o=N.uGl.value,a=mix(mix(.125,.165,near),.030,out),b=mix(mix(.15,.215,near),.030,out);
 o.set(mix(.030,FO[0],out)-FO[0],mix(.190,FO[1],out)-FO[1],1/a,1/b);
 glass.material.uniforms.uVeil.value.set(near*(1-.45*out),1);lid.userData.thin.uniforms.uVeil.value.set(near,1-sm(LID[0],LID[1],Z));
 N.uGrainA.value=mix(.35,.09,sm(-.45,-.95,Z));
 N.uAir.value=.004/U*sm(-.3,-.12,Z)*sm(1.0,.7,Z)*(.5-.5*Math.cos(t*2*Math.PI/4.4));
 },
 load(Z){return Z>GONE&&level(Z)>=0?[{family:'wet',share:Math.min(.5,.1*Math.pow(10,.3-Z)),over:1.2,ops:D3.ops(glassy(Z)?glass.material:trunk.children[0].material).f,name:'person'}]:[];},
 counts(Z){
 const k=level(Z),w=wide(Z),c={draws:0,tris:0,points:0,segs:0,glass:glassy(Z)? .2:0,models:[{name:'person.body',px:w,level:Z>LIMBS?k:-1,levels:PX.map((px,l)=>({px,tris:tris('person.body',l)})),here:Z>LIMBS}]};
 if(k>=0)for(const[f,on]of[[body,Z>LIMBS],[trunk,Z>GONE]])if(on){const q=f.count(Z,w);c.draws+=q.draws;c.tris+=q.tris;}
 if(lidOn(Z)){c.draws++;c.tris+=tris('person.lid',0);}
 return c;
 },
 };
 return Object.assign(set,{
 L,Lkey:'size_person',child:diveChild(key),files:['person','organs','blanket'],far:'person.far',prime:[],labels:[],
 *build(K2,F){
 const G=set.group,g0=FORMS.geo('person.trunk',0),gl=FORMS.geo('person.lid',0);
 N.uAx.value.copy(V(diveRotP([U,0,0])));N.uAy.value.copy(V(diveRotP([0,U,0])));N.uAz.value.copy(V(diveRotP([0,0,1])));
 body=FORMS.figure('person.body',yield*diveMats('person.body',l=>skin(FORMS.geo('person.body',l))));yield;trunk=FORMS.figure('person.trunk',yield*diveMats('person.trunk',l=>skin(FORMS.geo('person.trunk',l))));yield;
 const veil=()=>({uVeil:{value:new THREE.Vector2(0,1)}}),mesh=(g,m,name)=>{const o=new THREE.Mesh(g,m);o.name=name;o.frustumCulled=false;o.visible=false;o.matrixAutoUpdate=false;G.add(o);return o;};
 G.add(body,trunk);glass=mesh(g0,thin(g0,veil()),'person.glass');yield;lid=mesh(gl,skin(gl),'person.lid');yield;lid.userData={skin:lid.material,thin:thin(gl,veil())};lid.userData.alt=[lid.userData.thin];yield;
 trio=[glass.material,lid.userData.thin,lid.userData.skin];for(const m of trio)m.uniforms.uSwap=trunk.children[0].material.uniforms.uSwap;
 glass.renderOrder=lid.renderOrder=4;
 own=[body,trunk].flatMap(g=>g.children).concat(glass,lid);for(const o of own)set.mats.push(o.material);set.mats.push(lid.userData.thin);
 more=[person];more.push(yield*diveOf(D3_BLANKET(set,K2,F)));yield;more.push(yield*diveOf(D3_INNER(set,K2,F)));G.traverse(o=>{if(o.geometry&&!set.prime.includes(o.geometry))set.prime.push(o.geometry);});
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
 const{THREE}=K,set=K.newSet('liver'),L=ZL('size_liver'),U=ZF('size_liver')/2,Rd=PL.body.Rd/U,WIDE=.206,Z0=0,WHOLE=-.2,Z1=-2.4,NAME='organs.liver',COMB=.56;
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},px=Z=>DIVE_PX*WIDE/U*Math.pow(10,L-Z),on=Z=>Z<Z0&&Z>Z1;
 const N={uComb:{value:null},uTone:{value:new THREE.Vector3(0,0,1)},uWet:{value:new THREE.Vector2(1,1)},uRing:{value:0},uSkinW:{value:1},uVes:{value:0},uLip:{value:0},uRound:{value:0},uDusk:{value:new THREE.Vector2(0,.8)}};
 const MOVE=`uniform vec2 uDusk; uniform float uRing, uRound;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { float r = mix(1.0, vKind.w, uRing); vBake.x *= r; vBake.y = mix(vBake.y * mix(1.0, r, 0.6), uDusk.y, uDusk.x); n = normalize(n + uRound * vec3(p.x, 0.0, p.z)); }`;
 const BODY=`uniform sampler2D uComb; uniform vec3 uTone; uniform float uSkinW, uVes, uLip; uniform vec2 uWet;
void d3Body(inout Surf s, vec3 L) {
vec3 c = texture(uComb, L.xz * ${(1/COMB).toFixed(4)} + 0.5).rgb;
s.alb *= uTone.z + dot(uTone.xy, c.rb); s.wet *= uWet.x; s.rough *= uWet.y;
s.alb = mix(s.alb, vec3(0.09, 0.008, 0.014), c.g * uVes);
float e = clamp((uPlane - vP.y) * uSkinW, 0.0, 1.0); s.alb = mix(s.alb, vec3(0.62, 0.36, 0.28), (1.0 - e * e) * uLip);
}
`;
 let fig=null,whole=null,tris=[],lv=[];
 return Object.assign(set,{
 L,Lkey:'size_liver',child:diveChild('liver'),files:['organs'],far:null,prime:[],labels:[],
 *build(){
 N.uComb.value=FORMS.tex('organs.comb');fig=FORMS.figure(NAME,yield*diveMats(NAME,l=>D3.mat('wet',{geo:FORMS.geo(NAME,l),cut:'plane',move:MOVE,body:BODY,uniforms:Object.assign({},N)})));set.group.add(fig);yield;
 whole=FORMS.figure(NAME,yield*diveMats(NAME,l=>bodyWet(FORMS.geo(NAME,l),{uHow:{value:new THREE.Vector3(1,0,0)},uGrainA:{value:0}})));set.group.add(whole);for(const m of whole.children)set.mats.push(m.material);
 tris=fig.children.map((m,i)=>FORMS.geo(NAME,i).index.count/3);lv=tris.map((t,i)=>({px:FORM_PX(NAME,i),tris:t}));for(const m of fig.children){set.mats.push(m.material);set.prime.push(m.geometry);}
 },
 update(S){
 const Z=S.dz,w=Z>=WHOLE;whole.visible=on(Z)&&w;if(whole.visible)whole.at(Z,px(Z));fig.visible=on(Z)&&!w;if(!fig.visible)return;fig.at(Z,px(Z));
 const c=sm(-.2,-.6,Z),a=.24*sm(-1.15,-1.5,Z);N.uTone.value.set(1.1*a,.35*c,1-.55*a-.175*c);N.uWet.value.set(1-.25*c-.8*a,1-.6*c);
 N.uRound.value=1.1*sm(-.2,-.6,Z)*(1-sm(-1.15,-1.5,Z));
 N.uRing.value=sm(-.39,-.5,Z);N.uVes.value=.6*sm(-.48,-.7,Z);N.uDusk.value.x=sm(-1.2,-1.5,Z);
 N.uLip.value=sm(-1.53,-1.68,Z);
 N.uSkinW.value=1/Math.max(2.2/370,7e-5/U*Math.pow(10,L-Z));
 },
 load(Z){return on(Z)?[{family:'wet',share:(1-.8*sm(-1.2,-1.7,Z))*Math.min(.6,.12*Math.pow(10,-.4-Z)),over:1.1,ops:D3.ops(fig.children[0].material).f,name:'liver'}]:[];},
 counts(Z){const k=on(Z)?0:-1;return{draws:k<0?0:1,tris:k<0?0:tris[k],points:0,segs:0,glass:0,models:[{name:NAME,px:px(Z),level:k,levels:lv,here:k>=0}]};},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-Rd,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.liver,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s*Rd,view);},
 });
};
function*D3_CELLS(set,K,F){
 const U=Math.pow(10,set.L)/2,HAND=-2.72,C=PL.cell,wide=2*C.box[2],apart=2*Math.abs(C.channels[0].z),pitch=2*C.box[0],S0=PL.lob.seeds[0],R=1e-3/Math.sqrt(3);
 const hexIn=(x,z,r)=>{const a=Math.abs(x),b=Math.abs(z);return a<r*.8660&&b<r-a*.57735;};
 const geoRide=function*(m){for(let i=1;i<m.p.length;i+=3)m.p[i]=-m.p[i];return yield*m.geoing();},top=[.40,.11,.085];
 const cell=new StMesh().prism([[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>[p[0]*(C.box[0]-3e-7)/U,p[1]*(C.box[2]-3e-7)/U]),-2.4e-5/U,0,{col:top,rough:.45,side:{col:[.36,.10,.08]}});
 const list=[],red=[],redDeep=[];
 for(let j=14;j>=-14;j--)for(let i=-24;i<=24;i++){
 if(i===-24&&j%4===0)yield;
 const x=C.at[0]+i*pitch,z=j*apart,h=stHash(i+31,j+7);
 if(hexIn(x-S0[0],z-S0[1],R-2.2e-5)&&Math.hypot(x-S0[0],z-S0[1])>1.15e-4&&(i||j))list.push({p:[x/U,0,z/U],tint:[.9+.1*h,.88+.12*stHash(j,i),.9]});
 if(Math.abs(i)<9&&Math.abs(j)<4)for(const k of[.2,.7])(j<-1||j>1?redDeep:red).push({p:[(x+pitch*(k+.2*h))/U,6e-6/U,(z+apart/2)/U],s:1,q:stYaw(3*h)});
 }
 const hex=Array.from({length:6},(_,k)=>[(S0[0]+(R-1.6e-5)*Math.sin(k*Math.PI/3))/U,(S0[1]+(R-1.6e-5)*Math.cos(k*Math.PI/3))/U]);
 const floor=new StMesh().prism(hex,-1e-6/U,0,{col:top,rough:.45,side:{col:[.30,.07,.06]}}),disc=new StMesh().ball([0,0,0],[3.9e-6/U,1.3e-6/U,3.9e-6/U],4,8,{col:[.62,.05,.04],rough:.3});
 const uDeep={value:0},sink='uniform float uDeep; void d3Body(inout Surf s, vec3 L) { s.alb = mix(s.alb, vec3(0.24, 0.025, 0.02), uDeep); }';
 const at=(Z,u)=>{u.uScale.value=Math.pow(10,set.L-Z);u.uField.value=1e6;},none={value:0};
 const uSink={value:0},down='uniform float uSink; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { p.y += uSink; }',deep=Z=>stSm(HAND,HAND-.35,Z);
 const ride=(geo,d=none,y=none)=>D3.mat('wet',{geo,cut:'ride',side:THREE.DoubleSide,crowd:true,body:sink,move:down,uniforms:{uDeep:d,uSink:y}});
 yield;const f0=yield*geoRide(floor);yield;const floorG=yield*stCrowding(f0,[{p:[0,0,0]}]);yield;const c0=yield*geoRide(cell);yield;const plates=yield*stCrowding(c0,list);yield;const r0=yield*geoRide(disc);yield;const reds=yield*stCrowding(r0,red);yield;const r1=yield*geoRide(disc);yield;const redsFar=yield*stCrowding(r1,redDeep);yield;
 return stParts(set,set.L,[
 {name:'floor',levels:[{px:0,geo:floorG}],mat:(l,geo)=>ride(geo,uDeep,uSink),from:HAND,to:-5.8,share:Z=>.4*(1-.8*stSm(3.9,4.4,-Z)),order:8,
 set(Z,u){at(Z,u);uDeep.value=deep(Z);uSink.value=(2.3e-5*deep(Z)+2e-7)/U;}},
 {name:'plates',size:pitch/U,levels:[{px:7,geo:plates}],mat:(l,geo)=>ride(geo),set:at,from:HAND,to:-5.8,share:Z=>.4*(1-.8*stSm(3.9,4.4,-Z)),over:1.3,born:false,order:7},
 {name:'red',size:7.8e-6/U,levels:[{px:8,geo:reds}],mat:(l,geo)=>ride(geo),set:at,to:-5.4,share:.05,order:6},
 {name:'red.far',size:7.8e-6/U,levels:[{px:8,geo:redsFar}],mat:(l,geo)=>ride(geo),set:at,to:-4.76,share:.01,order:6},
 ],'cells');
}
SETS.lobule=function(K){
 const Rd=PL.body.Rd,dc=PL.body.Fo[2]-PL.body.C[2],FIELD=.0128;
 const cutR=Z=>{const h=dc+D3.u.uPlane.value*Math.pow(10,Z)/2;return h<Rd?Math.sqrt(Rd*Rd-h*h):-1;};
 const HAND=-2.72;
 return stStand(K,'lobule',{files:['tissue','cells'],far:'lob.far3',*parts(F,L,set){
 const U=Math.pow(10,L)/2,top=[.40,.11,.085],floor=[.16,.02,.02],S=PL.lob.seeds,R=1e-3/Math.sqrt(3),hex=r=>Array.from({length:6},(_,k)=>[r*Math.sin(k*Math.PI/3),r*Math.cos(k*Math.PI/3)]);
 const down=m=>{for(let i=0;i<m.p.length;i+=3){m.p[i+1]=-m.p[i+1];}return m;};
 const block=()=>new StMesh().prism(hex((R-1.6e-5)/U),-3.5e-4/U,0,{col:top,rough:.5,side:{col:[.30,.07,.06]}},hex(1.1e-4/U));
 const g=yield*new StMesh().ringing(40,72,(j,i)=>{const r=j===0?0:j<12?FIELD*j/11:FIELD*(j===12?1.0002:Math.pow(.031/FIELD,(j-12)/27)),a=2*Math.PI*i/72;return[[r*Math.cos(a)/U,j<12?3.5e-4/U:0,r*Math.sin(a)/U],[0,1,0],{col:j<12?floor:stLerp(top,floor,.16),rough:.5}];});
 const uCutR={value:0},body='uniform float uCutR; void d3Body(inout Surf s, vec3 L) { float r = dot(vP.xz, vP.xz), x = uCutR - r, k = smoothstep(0.3, 0.95, r / uCutR); d3Cov *= clamp(1.5 + x / max(fwidth(x), 1e-9), 0.0, 1.0); s.alb = mix(s.alb, vec3(0.30, 0.055, 0.045), k); s.N = mix(s.N, vec3(0.0, 1.0, 0.0), k); }';
 const move='uniform float uCutR; void d3Move(inout vec3 p, inout vec3 n, vec4 at, vec4 q) { vec2 c = (at.xz + p.xz) * uScale; p.y *= 1.0 - smoothstep(0.3, 0.8, dot(c, c) / max(uCutR, 1e-9)); }';
 const ride=(geo,o)=>D3.mat('wet',Object.assign({geo,cut:'ride',body,uniforms:{uCutR},move,side:THREE.DoubleSide},o));
 const scale=(Z,Um)=>{const s=Math.pow(10,L-Z);Um.uScale.value=s;Um.uField.value=1e6;const R=cutR(Z)/U*s;uCutR.value=R*Math.abs(R);};
 const open=Math.log10(2*(Rd-dc)/.4),from=open+.022,blocks=S.map((p,i)=>({p:[p[0]/U,0,p[1]/U],tint:[.93+.07*stHash(i,1),.9+.1*stHash(i,2),.9+.1*stHash(i,3)],i}));
 yield;const ground=yield*g.geoing();yield;const b0=yield*down(block()).geoing();yield;const rest=yield*stCrowding(b0,blocks.filter(b=>b.i));yield;const b1=yield*down(block()).geoing();yield;const ours=yield*stCrowding(b1,blocks.filter(b=>!b.i));yield;
 return[
 {name:'ground',order:9,levels:[{px:0,geo:ground}],mat:(l,geo)=>ride(geo,{leave:true}),set:scale,from,to:-4.45,leave:[-4.25,-4.43,19,8],share:Z=>.5*(1-.75*stSm(3.4,3.9,-Z))},
 {name:'blocks',size:1e-3/U,levels:[{px:8,geo:rest}],mat:(l,geo)=>ride(geo,{crowd:true,leave:true}),set:scale,from,to:-4.45,leave:[-4.25,-4.43,19,8],share:Z=>.45*(1-.75*stSm(3.4,3.9,-Z)),over:1.3,born:false},
 {name:'ours',size:1e-3/U,levels:[{px:8,geo:ours}],mat:(l,geo)=>ride(geo,{crowd:true,leave:true}),set:scale,from,to:HAND,share:.1,born:false},
 yield*D3_CELLS(set,K,F),
 ];
 }});
};
const CELL_SINK=`
uniform highp vec3 uDrop;

float cellSink(vec2 e, float l) { float r = length(e) + l; return -uDrop.y * smoothstep(0.08, 0.70, (r * r + uDrop.z) * uDrop.x); }
`;
const CELL_WAY=CELL_SINK+`
uniform highp vec4 uWay;
void cellWay(inout vec4 at, float l) { vec2 e = at.xz - uWay.xy; float r = length(e); at.xz += e * (uWay.z * clamp((12.0 - r) * 0.2, 0.0, 1.0) / r); at.y += uWay.w; at.y += cellSink(at.xz, l); }
vec3 cellHue(float h) { return mix(vec3(0.72, 0.84, 0.98), vec3(1.22, 1.06, 0.84), h) * (0.80 + 0.36 * fract(h * 5.7)); }
`;
const OPEN_MOVE=CELL_WAY+`
uniform highp sampler2D uForm; uniform highp float uCorners;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = iTint.r * 8.0, v = min(floor(k), 7.0), l = 0.90 + 0.22 * (k - v);
highp vec2 w = vec2((floor(aUv.x * 65535.0 + 0.5) + 0.5) / uCorners, (v + 0.5) * 0.0625); vec4 a = texture(uForm, w), b = texture(uForm, w + vec2(0.0, 0.5)); p = a.xyz; n = b.xyz; vBake.x = a.w;
vUv = (vec2(mod(v, 2.0), floor(v * 0.5)) + p.xz / vec2(2.84, 1.065) + 0.5) * vec2(0.5, 0.25);
float c = (iTint.g - 0.5) * 0.42 / (b.w * l); p.x *= l; p.z += c * p.x * p.x; n.x = n.x / l - 2.0 * c * p.x * n.z; n = normalize(n);
at.xz += 0.012 * sin(uT * vec2(0.7, 0.62) + 40.0 * iTint.gb); cellWay(at, b.w * l * at.w);
vCol.rgb = aCol.rgb * aCol.rgb; if (vKind.x < 0.5) vCol.rgb *= cellHue(iTint.b);
}`;
const OPEN_BODY=`
uniform sampler2D uPic;
void d3Body(inout Surf s, vec3 L) { if (vKind.x > 2.5 && vKind.x < 3.5) { s.alb = texture(uPic, vUv).rgb; s.wet = 0.12; s.rough = 0.62; } else s.alb *= 0.90 + 0.20 * d3G.z; }`;
const LOAF_MOVE=CELL_WAY+`
uniform highp vec4 uKH, uKR; uniform highp vec3 uSnake; uniform highp vec4 uLess;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = iTint.r * 3.0, i = min(floor(k), 2.0), l = uLess.x + uLess.y * (k - i);
float H = (i < 0.5 ? uKH.x : i < 1.5 ? uKH.y : uKH.z) * l, R = i < 0.5 ? uKR.x : i < 1.5 ? uKR.y : uKR.z, c = i < 0.5 ? uSnake.x : i < 1.5 ? uSnake.y : uSnake.z;
vec3 S = vec3(H / uKH.w, R / uKR.w, R / uKR.w); p *= S; n /= S;
float tp = 0.13 * sin(6.2831853 * (7.3 * iTint.g + 3.1 * iTint.b)) / H; p.yz *= 1.0 + tp * p.x; n.x -= tp * dot(p.yz, n.yz);
float a = iTint.b * 6.2831853; vec2 D = vec2(cos(a), sin(a)) * iTint.g * uLess.z / (H / l); c = c / (H / l);
p.yz += D * ((1.0 + c * p.x) * p.x * p.x); n.x -= (2.0 + 3.0 * c * p.x) * p.x * dot(D, n.yz); n = normalize(n);
at.xyz += 0.014 * sin(uT * vec3(0.7, 0.55, 0.62) + 40.0 * iTint.gbr); cellWay(at, H * at.w);
vCol.rgb = aCol.rgb * aCol.rgb * cellHue(fract(iTint.g * 7.3 + iTint.b * 3.1));
}`;
const LOAF_BODY='void d3Body(inout Surf s, vec3 L) { s.alb *= 0.86 + 0.28 * d3G.z; }';
const TUB_MOVE=`
uniform highp vec2 uLow; uniform highp vec4 uWay, uBoxC; uniform highp vec2 uMode, uDisc; uniform vec3 uNuc;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
p.y = p.y < 0.0 ? uLow.x - 0.56 : mix(uLow.x, uLow.y, p.y * 12.5);
vec2 e = p.xz - uWay.xy; float r = length(e); vUv = (p.xz - e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / max(r, 0.01)) - uBoxC.xy) * uBoxC.zw;
if (vKind.x < 0.5) {
vBake.z = 0.3 + (r * r - uMode.y) * 11.0;
float w = clamp(uDisc.x - r * r * uDisc.y, 0.0, 0.9); vCol.rgb = mix(vCol.rgb, uNuc, w); vBake.w = (1.0 - w) * uMode.x;
}
}`;
const TUB_BODY=`
uniform sampler2D uPic; uniform highp vec4 uWay; uniform highp vec2 uMode;
void d3Body(inout Surf s, vec3 L) {
if (vKind.x < 0.5) {
if (vBake.z < 0.1) discard;
s.alb = mix(s.alb, texture(uPic, vUv).rgb, vBake.w);
s.ao = min(vBake.z, 1.0); s.sun = s.ao; s.thin = 1.0;
} else s.alb *= 0.86 + 0.28 * d3G.z;
d3Hz.y *= clamp(2.1 - dot(vP, vP) * uWay.w, 0.0, 1.0);
}`;
const ROOM_MOVE=CELL_SINK+`
uniform highp vec4 uWay;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vec2 e = p.xz - uWay.xy; float r = length(e); p.xz += e * (uWay.z * clamp(2.4 - 2.5 * r, 0.0, 1.0) / r); p.y += uWay.w; p.y += cellSink(p.xz, 0.0);
if (vKind.x < 0.5) vBake.z *= 0.40; else if (vKind.x < 4.5) vBake.z *= 0.25;
}`;
const ROOM_BODY=`
uniform sampler2D uPic; uniform vec3 uRibo;
void d3Body(inout Surf s, vec3 L) {
s.alb *= 0.88 + 0.24 * d3G.z;
vec3 w = texture(uPic, vUv * 22.857).rgb;
if (vKind.x < 0.5) s.alb = mix(s.alb, uRibo * w.g, w.r); else s.alb *= w.b;
}`;
SETS.cell=function(K){
 const set=K.newSet('cell'),C=PL.cell,L=ZL(DIVE_LKEY.cell),U=Math.pow(10,L)/2,UM=1e-6/U,u=D3.u,lin=D3.lin;
 const PLANE=2.27,DEEP=1.6,GONE=[-5.05,-6.35,11.5,.62],FROM=-4.06,TO=-6.35,DX=C.nucleus.at[0]*1e6,DY=C.nucleus.at[1]*1e6,NR=C.nucleus.r*1e6;
 const domeR=y=>Math.sqrt(Math.max(0,NR*NR-Math.pow(Math.max(0,y-DY),2)));
 const R2=Math.pow(domeR(.67)*UM,2);
 const V2=(x,y)=>({value:new THREE.Vector2(x,y)}),V3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),V4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)});
 const parts=[],uGone={value:1e4},uDrop=V3(0,0,0),uDropC=V3(0,0,0),uWay=V4(DX,C.nucleus.at[2]*1e6,0,0),uWayF=V4(DX*UM,C.nucleus.at[2]*1e6*UM,0,0),uWayC=V4(DX*UM,C.nucleus.at[2]*1e6*UM,0,0),uLow=V2(0,1),uFloor={value:null},uMode=V2(0,0),uDisc=V2(0,0),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 const O0=[0,0,0],HALF=[0.92,1.30,0.66,1.02,1.18,0.80,0.96,0.72],tables=[];
 function*table(l){
 const n=FORMS.geo('cell.open',l).attributes.position.count,d=new Float32Array(4*n*16);
 for(let v=0;v<8;v++){
 const g=FORMS.geo(v?'cell.open.'+v:'cell.open',l),A=g.attributes,P=A.position.array,N=A.aN.array,B=A.aBake.array,[lo,size]=g.userData.box;if(A.position.count!==n)throw new Error('cell.open: body '+v+' has other corners');
 for(let i=0;i<n;i++){
 if(i%256===255)yield;
 const o=4*(v*n+i),q=o+32*n;for(let k=0;k<3;k++)d[o+k]=lo[k]+P[3*i+k]/65535*size[k];d[o+3]=B[4*i]/255;
 let x=Math.max(-1,N[2*i]/32767),y=Math.max(-1,N[2*i+1]/32767),z=1-Math.abs(x)-Math.abs(y);const t=Math.max(-z,0);x+=x<0?t:-t;y+=y<0?t:-t;const w=Math.hypot(x,y,z)||1;d[q]=x/w;d[q+1]=y/w;d[q+2]=z/w;d[q+3]=HALF[v];
 }
 }
 const t=new THREE.DataTexture(d,n,16,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.name='cell bodies '+l;t.needsUpdate=true;return{value:t};
 }
 const px0=(name,long)=>{const c=FORMS.crowd(name),cl=(v,a,b)=>Math.min(b,Math.max(a,v));return i=>{
 if(Math.hypot(c.pos[4*i],c.pos[4*i+2])<4.5)return 850*Math.pow(10,-5.09-.04*(i*.618%1));
 const len=2*long(c.tint[4*i]/255)*c.pos[4*i+3];let q=0,Z=-5;
 for(let j=0;j<8;j++){const w=Math.pow(10,Z)/2*1e6,x=c.pos[4*i]/w,y=c.pos[4*i+1]/w,z=c.pos[4*i+2]/w,d=Math.max(.8,Math.hypot(x,y-1.94,z-3.33)),k=(-(y-1.94)*1.94-(z-3.33)*3.33)/d/3.854,see=k>.72?1:k>.3? .5+.5*(k-.3)/.42:.5*cl((k+.3)/.6,0,1);q=len/.5e6*370*3.859*Math.max(.8*see/d,.6/Math.max(.8,Math.hypot(x+1.98,y-2.87,z)));Z=.5*Z+.5*Math.log10(q/300);}
 return q;};};
 const every=m=>{m.defines.D3_GROWN=1;set.mats.push(m);return m;},keep=m=>{set.mats.push(m);return m;};
 const add=p=>{if(p.crowd)p.g.scale.setScalar(UM);set.group.add(p.g);p.g.traverse(o=>{if(o.isMesh){o.renderOrder=p.order||0;set.prime.push(o.geometry);}});parts.push(p);return p;};
 const KH=[.62,.92,1.30],KR=[.345,.40,.35];
 function*build(){
 while(tables.length<3){tables.push(yield*table(tables.length));yield;}
 uFloor.value=FORMS.tex('cell.lid');FORMS.tex('cell.ribo').wrapS=FORMS.tex('cell.ribo').wrapT=THREE.RepeatWrapping;
 const X0=(C.at[0]-C.box[0])/U,Z0=(C.at[2]-C.box[2])/U;
 const tub=FORMS.figure('cell.tub',yield*diveMats('cell.tub',l=>keep(D3.mat('wet',{geo:FORMS.geo('cell.tub',l),grain:true,haze:'pixel',move:TUB_MOVE,body:TUB_BODY,leave:true,uniforms:{uGone,uLow,uPic:uFloor,uLater:{value:FORMS.tex('cell.floor')},uMode,uNuc:{value:lin('#a898c0')},uDisc,uWay:uWayF,uBoxC:V4(X0,Z0,U/(2*C.box[0]),U/(2*C.box[2])),uGrainK:{value:37.5}}}))));yield;
 add({name:'cell.tub',g:tub,size:25,at:(Z,w)=>tub.at(Z,Z>(GL.sets.lobule&&GL.sets.lobule.stand?-3.3:FROM)||Z<=-5.86?0:w),
 share:Z=>Math.min(.36,.15*Math.pow(10,2*(-4.6-Z)))*(Z<-5.75? .25:Z<-5.5? .6:1),order:5});
 const px1=px0('cell.opens',r=>{const k=r*8,v=Math.min(7,Math.floor(k));return HALF[v]*(.90+.22*(k-v));});yield*FORMS.sort('cell.opens',px1);
 const opens=FORMS.swarm('cell.opens',yield*diveMats('cell.opens',l=>every(D3.mat('wet',{geo:FORMS.geo('cell.open',l),crowd:true,grain:6,move:OPEN_MOVE,body:OPEN_BODY,uniforms:{uDrop,uWay,uForm:tables[l],uCorners:{value:tables[l].value.image.width},uPic:{value:FORMS.tex('cell.faces')},uGrainA:{value:.35}}}))),px1);yield;
 add({name:'cell.opens',g:opens,size:2.0,crowd:'cell.open',at:Z=>opens.at(Z),share:Z=>Math.min(.16,.06*Math.pow(10,2*(-4.6-Z))),over:1.3,order:2});
 const far=FORMS.geo('cell.loaf',2);if(!far.attributes.aFrom){far.setAttribute('aFrom',far.attributes.position);far.setAttribute('aFromN',far.attributes.aN);}
 const px2=px0('cell.loaves',r=>{const k=r*3,i=Math.min(2,Math.floor(k));return KH[i]*(.86+.30*(k-i));});yield*FORMS.sort('cell.loaves',px2);
 const loaves=FORMS.swarm('cell.loaves',yield*diveMats('cell.loaves',l=>every(D3.mat('wet',{geo:FORMS.geo('cell.loaf',l),crowd:true,grain:6,move:LOAF_MOVE,body:LOAF_BODY,uniforms:{uDrop,uWay,uKH:V4(...KH,KH[1]),uKR:V4(...KR,KR[1]),uSnake:V3(0,.10,-.55),uLess:V4(.86,.30,.34,0),uGrainA:{value:.35}}}))),px2);yield;
 add({name:'cell.loaves',g:loaves,size:1.8,crowd:'cell.loaf',at:Z=>loaves.at(Z),share:Z=>Math.min(.12,.05*Math.pow(10,2*(-4.6-Z))),over:1.2,order:1});
 const ribo=lin('#4a3f86'),room=FORMS.figure('cell.er',yield*diveMats('cell.er',l=>keep(D3.mat('wet',{geo:FORMS.geo('cell.er',l),grain:true,move:ROOM_MOVE,body:ROOM_BODY,uniforms:{uDrop:uDropC,uWay:uWayC,uPic:{value:FORMS.tex('cell.ribo')},uGrainK:{value:18},uGrainA:{value:.4},uRibo:V3(...ribo.map(v=>v*1.75))}}))));
 add({name:'cell.er',g:room,size:9,at:(Z,w)=>room.at(Z,Z>-4.35||Z<=TO?0:w),share:()=>.12,over:1.4,order:1});
 }
 const HX=C.box.map(v=>v/U);
 return Object.assign(set,{
 L,Lkey:DIVE_LKEY.cell,child:diveChild('cell'),files:['cell'],far:'cell.lid',labels:[],prime:[],
 build,
 update(S,t){
 const Z=S.dz,s=Math.pow(10,L-Z)*UM,plane=u.uCut.value/s,cut=PLANE-Math.log(1+Math.exp(1.5*(PLANE-.4/s)))/1.5,tide=(u.uLid.value-(u.uCut.value-u.uTide.value))/s+cut-plane,way=.5*(domeR(cut-DEEP)-domeR(PLANE-DEEP));
 const low=tide-2.5*(1-sm(-5.9,-5.66,Z))/s;
 uGone.value=D3.leave(Z,...GONE);{const g=uGone.value/s,h=cut-tide+1.1;uDrop.value.set(1/(g*g),h,tide*tide);uDropC.value.set(1/(g*g*UM*UM),h*UM,tide*tide*UM*UM);uWayF.value.w=u.uMed.value.w*2.2/(uGone.value*uGone.value);}
 uLow.value.set(low,plane).multiplyScalar(UM);
 uWay.value.z=way;uWay.value.w=cut-PLANE;uWayC.value.z=uWayF.value.z=way*UM;uWayC.value.w=uWay.value.w*UM;
 const d=cut-tide;uMode.value.set(d<.32?1-sm(0,.32,d):sm(.32,1.0,d)*.97,Math.sign(1.5-tide)*Math.pow((tide>1.5?9:domeR(low))*UM,2));uFloor.value=FORMS.tex(d<.32?'cell.lid':'cell.floor');
 {const m=uMode.value,k=.96*Math.exp((DY+NR-Math.max(low,.67))/.75)*(d<.32?1-m.x:1);uDisc.value.set(k,k/R2);}
 for(const p of parts)p.at(Z,D3.px(O0,p.size*s));
 },
 load(Z){return parts.filter(p=>p.g.draws).map(p=>{let m=null;p.g.traverse(o=>{if(!m&&o.isMesh&&o.visible)m=o.material;});return{family:'wet',name:p.name,share:p.share(Z),over:p.over||1,ops:D3.ops(m).f};});},
 counts(Z){
 const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]},s=Math.pow(10,L-Z)*UM;
 for(const p of parts){c.draws+=p.g.draws;c.tris+=p.g.tris;const w=D3.px([0,0,0],p.size*s),st=FORMS.stats(p.crowd||p.name),l=st.px||[12];c.models.push({name:p.name,px:w,level:p.g.draws?Math.max(0,l.findIndex(q=>w>=q)):-1,levels:l.map((q,i)=>({px:q,tris:st.tris?st.tris[i]:0})),here:p.g.draws>0});}
 return c;
 },
 sdf:p=>Math.max(Math.abs(p[0])-HX[0],Math.abs(p[1])-HX[1],Math.abs(p[2])-HX[2]),contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.cell,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s*1.13,view);},
 });
};
const NUC_R=4e-6,NUC_NM=1/4000,nucBand=xr=>(xr? .07:.36);
const nucH=Z=>Math.min(.4*Math.pow(10,Z)/2,2.27e-6)/NUC_R;
const NUC_U={uH:{value:1},uDeep:{value:.07},uDusk:{value:0},uFine:{value:1e-3},uMid:{value:new THREE.Vector3()},uYarn:{value:new THREE.Vector3(0,0,1)}};
const NUC_CHROM=`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uDusk, uFine; uniform vec3 uMid, uYarn;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vKind.z -= 2.0;
float W = max(uBox1.x, max(uBox1.y, uBox1.z)), w = vKind.x; vBake.zw = vec2(smoothstep(0.3, 0.75, floor(vKind.z / 32.0) / 7.0), 0.0);
if (w > 8.5) {
vec3 c = d3Place(aFrom); float m = clamp(1.7 * uYarn.y - 0.7 * length(c) / 0.085, 0.0, 1.0); p = m > 0.999 ? c : c + (p - c) * (1.0 - 0.93 * m);
} else {
float r = 10.0 * W * aCut.x, R = ${((4000-27)/4000).toFixed(6)} * (1.0 + W * aCut.y) - 0.02 * smoothstep(0.2, 0.36, uH), k = min(uH, 0.07); p.y += r * min(uH, 0.335) - (w > 7.5 ? 0.0065 * (1.0 - uYarn.x) : 0.0);
vec2 X = p.xz + uMid.xz; float l = length(X), y = p.y + uMid.y, d = sqrt(max(R * R - y * y, 0.0)) - l, m = smoothstep(1.3, 0.1, d / k) * r; p.y -= 0.8 * k * m; y -= 0.8 * k * m;
d = sqrt(max(R * R - y * y, 0.0)) - l + 0.002; if (d < 0.0) p.xz += X * (d / l);
n = normalize(n + vec3(X.x, 0.0, X.y) / l * (2.2 * m * (1.0 - m) * step(0.0, d)));
if (uEdge.y > 0.0) { float s = 0.0032432 / uFine, b = (uEdge.x - 1.0) / uEdge.y; p.y -= 0.40 * sqrt(b) / s * smoothstep(0.30, 1.5, dot(p, p) * s * s / b) * uDusk; }
}

float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.30, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.50, 0.42, 1.0), vCol.rgb, 0.25 + 0.75 * e);
vCol.rgb *= mix(vec3(1.0), vec3(0.34, 0.32, 0.52), uDusk * step(w, 8.5));
}`;
const NUC_MOVE=`attribute vec3 aFrom; attribute vec2 aCut; uniform float uH, uDeep, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vKind.z -= 2.0;
if (vKind.x > 3.5 && vKind.x < 4.5) at.w *= smoothstep(21.5, 32.0, ${(28/4000*370).toFixed(3)} * length(uSeat) / distance(at.xyz, uSeat * uFine * ${(370/1.2).toFixed(2)})) + 0.02;
float W = max(uBox1.x, max(uBox1.y, uBox1.z)), R = aCut.x * W * at.w, w = vKind.x; vBake.w = -1.0;
if (w > 2.5 && w < 4.5) {


vec3 c = d3Place(aFrom), C = at.xyz + d3Turn(q, c) * at.w, P = at.xyz + d3Turn(q, p) * at.w, T = d3Turn(q, d3Tan(d3Oct(aN), aBake.w)); float ty = abs(T.y), v = smoothstep(0.45, 0.80, ty); T = mix(vec3(0.0, 1.0, 0.0), T / (T.y < 0.0 ? min(T.y, -0.4) : max(T.y, 0.4)), v);
float h = uH + aCut.y * W, up = C.y - R * sqrt(max(1.0 - ty * ty, 0.0)) - h, l = mix(0.0006, ${(14/4000).toFixed(6)}, v), k = 1.0 - smoothstep(l, l * 1.5, up); vBake.w = 54.0 * smoothstep(${(19/4000).toFixed(6)}, ${(25/4000).toFixed(6)}, up) - 1.0;
P = mix(C, P, k); if (P.y > h) { P += T * max(h - P.y, ${(-20/4000).toFixed(6)}); P.y = h; n = d3Turn(vec4(-q.xyz, q.w), vec3(0.0, 1.0, 0.0)); vBake.xy = max(vBake.xy, vec2(0.9, 1.0)); vCol.rgb *= 0.72; }
p = d3Turn(vec4(-q.xyz, q.w), P - at.xyz) / at.w;
}
if (w > 5.5 && w < 6.5 && (iTint.a < 0.9 || at.y > uH - 0.004)) p = vec3(0.0);
vec3 P = at.xyz + d3Turn(q, p) * at.w; bool in_ = w > 1.5 && w < 2.5;
if (w > 4.5 && w < 5.5) {
vec3 N = d3Turn(q, vec3(0.0, 1.0, 0.0)); float t = sqrt(max(1.0 - N.y * N.y, 0.0)), up = P.y - uH + 0.0002; in_ = dot(N, at.xyz + uMid) < 0.0;
if (at.y > uH + 0.018 * t || t < 0.15) p = vec3(0.0); else if (up > 0.0) { P -= vec3(-N.x * N.y, t * t, -N.z * N.y) * (up / (t * t)); p = d3Turn(vec4(-q.xyz, q.w), P - at.xyz) / at.w; }
} else if (w > 2.5 && w < 6.5) vCol.rgb /= max(vec3(0.02), iTint.rgb * iTint.rgb);

float e = exp2(-max(uH - P.y, 0.0) / uDeep), f = in_ ? 0.45 : 1.0;
vBake.xy *= mix(f, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, smoothstep(0.2, 0.7, f)));
}`;
const NUC_BODY='void d3Body(inout Surf s, vec3 L) { s.alb *= mix(1.0, 1.5 * d3G.w, vBake.z); s.ao *= 0.5 + 0.5 * d3G.z; }',NUC_SIEVE='void d3Body(inout Surf s, vec3 L) { d3Cov *= clamp(6.0 * d3G.z - vBake.w, 0.0, 1.0); s.alb *= 1.5 * d3G.w; s.ao *= 0.5 + 0.5 * d3G.z; }';
const NUC_CUTMOVE=`attribute vec3 aFrom; varying vec4 vQ, vW; uniform float uH, uDeep, uInv, uFine; uniform vec3 uMid;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
vKind.z -= 2.0;
vec3 o = d3Place(aFrom), P = p + uMid; float y = uH - o.y, h = uH + uMid.y, w = length(P) + (vKind.x > 1.5 ? ${(23.5/4000).toFixed(6)} : ${(-23.5/4000).toFixed(6)}) * smoothstep(0.80, 1.0, abs(dot(n, P)) / length(P)); w = distance(p, o) < 0.021 ? 1.0 : w; w = 1.0 / (w * w); o += uMid;
float f = 385.0 / (uFine * length(p / uInv - uSeat)); vQ = vec4(P.x, P.z, f, min(0.5, 1.2e-5 * f - 0.45) - 1.71e-5 * f); vW = vec4(-2.0 * o.x, -2.0 * o.z, o.x * o.x + o.z * o.z + y * y, 0.5 * w * h * h - 0.5 + 0.5 * (w - 1.0) * dot(P.xz, P.xz)); vBake.w = 4e-6 * p.y / uInv; vCol.rgb *= 1.5;
if (vKind.x > 1.5) { float e = exp2(-max(uH - p.y, 0.0) / uDeep); vBake.xy *= mix(0.45, 1.0, e); vCol.rgb = mix(dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.55, 0.42, 1.0), vCol.rgb, max(0.25 + 0.75 * e, 0.62)); }
}`;
const NUC_IN=`varying vec4 vQ, vW; uniform vec3 uHoleA, uHoleB; uniform float uInv; float nucD;
float d3In(vec3 d, vec3 N) {
vec2 p = vQ.xy + d.xz * uInv; float r = dot(p, p), n = 0.5 * r + vW.w;
float m = max(0.019 - sqrt(r + min(min(dot(p, vW.xy) + vW.z, dot(p, uHoleA.xy) + uHoleA.z), dot(p, uHoleB.xy) + uHoleB.z)), 0.0);
nucD = n * n + m * m; vec2 w = d3Pw * uInv; return clamp(1.0 + (3.45e-5 - nucD) / max(2.0 * (abs(n) * dot(abs(p), w) + m * max(w.x, w.y)), 1e-12), 0.0, 1.0);
}`;
const NUC_CUTBODY=`void d3Body(inout Surf s, vec3 L) {
if (d3Cut > 0.5) { float k = max(4e3 * nucD, min(nucD * vQ.z + vQ.w, 0.80)); s.alb = vec3(k * vec2(0.54, 0.40), k); s.wet = 0.0; s.glow = vec3(0.018, 0.013, 0.034); gl_FragDepth -= vBake.w; }
else s.alb *= d3G.w;
}`;
function*nucGrain(){
 const G=D3.u.uGrain.value;if(!G.isDataArrayTexture)return G;
 const M=G.image.width,N=512,one=4*N*N,d=new Uint8Array(6*one),g=G.image.data;
 const bytes=im=>{if(im.data&&im.width===N&&im.height===N)return im.data;const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});if(im.data){const e=document.createElement('canvas');e.width=im.width;e.height=im.height;e.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);im=e;}x.drawImage(im,0,0,N,N);return x.getImageData(0,0,N,N).data;};
 yield;
 for(const k of[6,7])for(let y=0;y<N;y++){
 if(y%8===7)yield;const b=(y+.5)*M/N-.5,j=Math.floor(b),v=b-j,J0=4*M*(k*M+(j+M)%M),J1=4*M*(k*M+(j+1)%M);
 for(let x=0;x<N;x++){
 const a=(x+.5)*M/N-.5,i=Math.floor(a),u=a-i,i0=4*((i+M)%M),i1=4*((i+1)%M),o=4*(((k-2)*N+y)*N+x),A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v;
 for(let e=0;e<3;e++)d[o+e]=g[J0+i0+e]*A+g[J0+i1+e]*B+g[J1+i0+e]*C+g[J1+i1+e]*D;
 d[o+3]=Math.round((.8*255+.4*d[o+2])/1.5);d[o+2]=255;
 }
 }
 for(const[k,name]of[[2,'nuc.chain.nrm'],[4,'nuc.dot.nrm'],[5,'nuc.strand.nrm'],[3,'nuc.felt.nrm']]){
 yield;const p=bytes(FORMS.tex(name).image),o=(k-2)*one;yield;
 for(let i=0;i<one;i+=4){if(i%32768===0)yield;d[o+i]=255-p[i];d[o+i+1]=p[i+1];const b=p[i+2];d[o+i+2]=k===4?255:b;d[o+i+3]=k===4?b:k===2||k===5?Math.round(255*(.30+.95*b/255)/1.5):Math.round((.62*255+.70*b)/1.5);}
 }
 const t=new THREE.DataArrayTexture(d,N,N,6);for(const k of['format','type','wrapS','wrapT','minFilter','magFilter','generateMipmaps'])t[k]=G[k];t.anisotropy=4;t.name='nucleus grain';t.needsUpdate=true;return t;
}
const nucEye=(xr,Z,u,out)=>{const a=-diveAz(Z)*Math.PI/180,c=3.5*Math.cos(55*Math.PI/180);out[0]=xr?0:c*Math.sin(a)*u;out[1]=(xr?DNA_SEAT[1]:3.5*Math.sin(55*Math.PI/180))*u;out[2]=(xr?DNA_SEAT[2]:c*Math.cos(a))*u;return out;};
const NUC_STEP=.12;
function*nucRun(name,src,items,at,mat,order){
 const n=items.length,tris=src.userData.tris,L=[],G=[];if(!n)return null;let top=-99,end=99;for(const e of items){top=Math.max(top,e[1]);end=Math.min(end,e[2]);}
 const N=Math.ceil((top-end)/NUC_STEP)+1,from=[],past=[];for(let b=0;b<N;b++){const m=top-(b+.5)*NUC_STEP,h=m+NUC_STEP;from.push(L.length);for(const e of items)if(e[1]>=m&&e[2]<=m)L.push(e);past.push(L.length-from[b]);for(const e of items)if(e[2]>m&&e[1]>=h&&e[2]<=h)L.push(e);yield;}from.push(L.length);if(!L.length)return null;
 const A={};for(const k in at){const[w,fn,T=Float32Array,norm=false]=at[k],a=new T(w*L.length);for(let j=0;j<L.length;j++){if(j%256===255)yield;a.set(fn(L[j][0],L[j]),w*j);}A[k]=[new THREE.InstancedInterleavedBuffer(a,w,1),w,norm];}
 for(let b=0;b<N;b++){if(b%4===3)yield;const g=new THREE.InstancedBufferGeometry();g.name=`${name} ${b}`;g.index=src.index;for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);for(const k in A)g.setAttribute(k,new THREE.InterleavedBufferAttribute(A[k][0],A[k][1],from[b]*A[k][1],A[k][2]));g.userData=Object.assign({},src.userData,{leave:null});g.boundingSphere=src.boundingSphere;g.instanceCount=from[b+1]-from[b];G.push(g);}
 yield;const q=new THREE.Mesh(G[0],mat(G[0]));q.name=name;q.frustumCulled=false;q.visible=false;q.renderOrder=order||0;
 return{q,G,n,tris,has:(i,Z)=>{const b=Math.floor((top-Z)/NUC_STEP);return b>=0&&b<N&&L.slice(from[b],from[b]+past[b]).some(e=>e[0]===i);},mid:Z=>top-(Math.floor((top-Z)/NUC_STEP)+.5)*NUC_STEP,at(Z){
 const b=Math.floor((top-Z)/NUC_STEP),on=top-b*NUC_STEP-Z<D3.meltW(Z),c=b<0||b>=N?0:on?from[b+1]-from[b]:past[b];
 q.visible=c>0;if(c){q.geometry=G[b];G[b].instanceCount=c;D3.melting(q.material,on);}
 }};
}
const NUC_LOAD={
 cut:Object.assign([[0,.02,.03,.07,.11,.18,.27,.36,.38,.37,.36,.33,.30,.28,.26,.24,.24,.26,.25,.26,.28,.20,.12,.09,.04,0,0],[0,.03,.05,.13,.27,.38,.45,.56,.57,.62,.66,.46,.33,.28,.33,.33,.36,.26,.25,.26,.28,.23,.18,.14,.14,0,0]],{z:-5.1}),
 skin:Object.assign([[0,.01,.01,.02,.02,.03,.03,.05,.08,.13,.21,.19,.18,.15,.12,.12,.10,.09,.07,.07,.08,.06,.05,.04,.03,.03,.02,.01,.01,0,0,0,0],[.01,.01,.01,.02,.02,.03,.04,.06,.10,.15,.22,.21,.20,.17,.14,.14,.11,.10,.08,.08,.09,.06,.05,.04,.03,.03,.02,.01,.01,0,0,0,0]],{z:-4.5}),
 bed:Object.assign([[0,0,0,0,0,0,.01,.02,.03,.05,.08,.13,.17,.22,.28,.30,.34,.38,.42,.46,.48,.54,.56,.58,.61,.63,.64,.61,.54,.44,.35,.20,0],[0,0,0,0,0,0,.01,.02,.03,.05,.09,.15,.19,.25,.31,.34,.39,.43,.48,.52,.56,.59,.61,.62,.64,.66,.67,.62,.55,.44,.35,.20,0]],{z:-4.5}),
};
SETS.nucleus=function(K){
 const set=K.newSet('nucleus'),Lkey=DIVE_LKEY.nucleus,L=ZL(Lkey),INV={value:1},GRAIN={value:1.2};
 let P=[],cutM=null;
 const one=g=>{const o=new THREE.InstancedBufferGeometry();o.index=g.index;for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);const put=(k,a,w,n)=>o.setAttribute(k,new THREE.InstancedBufferAttribute(a,w,n));put('iPos',new Float32Array([0,0,0,1]),4);put('iQuat',new Int16Array([0,0,0,32767]),4,true);put('iTint',new Uint8Array([255,255,255,255]),4,true);put('iWin',new Float32Array([99,-99]),2);o.instanceCount=1;o.userData=Object.assign({},g.userData);o.boundingSphere=g.boundingSphere;return o;};
 const heights=function*(g){
 const I=g.index.array,A=g.attributes,[b0,b1]=g.userData.box,W=Math.max(...b1),at=(a,i,k)=>{const v=a.array[3*i+k];return b0[k]+(a.normalized?v/65535:v)*b1[k];},n=Math.ceil(I.length/96),lo=new Float32Array(n),hi=new Float32Array(n),d=new Float32Array(n),far=new Float32Array(n),own=new Float32Array(3*n);
 for(let c=0;c<n;c++){if(c%32===31)yield;let a=9,b=-9,e=9,x=0;for(let i=96*c;i<Math.min(I.length,96*c+96);i++){const v=I[i],R=A.aCut?A.aCut.array[2*v]/32767*W:0,m=at(R>0?A.aFrom:A.position,v,1);a=Math.min(a,m-R);b=Math.max(b,m+R);const q=Math.hypot(at(A.position,v,0),at(A.position,v,1),at(A.position,v,2));e=Math.min(e,q);x=Math.max(x,q);}far[c]=x;lo[c]=own[3*c]=a;hi[c]=own[3*c+1]=b;d[c]=own[3*c+2]=e;}
 yield;for(let c=1;c<n;c++)lo[c]=Math.min(lo[c],lo[c-1]);for(let c=n-2;c>=0;c--)hi[c]=Math.max(hi[c],hi[c+1]);
 const gone=c=>far[c]<.054,O=Array.from({length:n-1},(_,i)=>i).sort((p,q)=>gone(q)-gone(p)||d[p]-d[q]),past=O.filter(gone).length,J=new I.constructor(96*(n-1)),near=Float32Array.from(O,(i,k)=>(k<past?0:d[i]));O.forEach((c,k)=>J.set(I.subarray(96*c,96*c+96),96*k));
 return{n,lo,hi,own,all:I.length,near,past,index:new THREE.BufferAttribute(J,1)};
 };
 const first=(a,n,h)=>{let l=0,r=n;while(l<r){const m=(l+r)>>1;if(a[m]<h)r=m;else l=m+1;}return l;};
 const within=(a,r)=>{let l=0,q=a.length;while(l<q){const m=(l+q)>>1;if(a[m]<=r)l=m+1;else q=m;}return l;};
 const outward=(g,H)=>{const o=new THREE.InstancedBufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(H.index);o.instanceCount=1;o.userData=g.userData;o.boundingSphere=g.boundingSphere;return o;};
 const mesh=(name,geo,mat,order)=>{const m=new THREE.Mesh(geo,mat);m.name=name;m.frustumCulled=false;m.visible=false;m.renderOrder=order;set.group.add(m);set.mats.push(m.material);set.prime.push(geo);return m;};
 const grown=m=>{m.defines.D3_GROWN=1;return m;};
 let grain=null;const plain=(geo,k,deep,sieve)=>grown(D3.mat('dry',{geo,soft:!!sieve,gloss:true,crowd:true,morph:false,grain:true,grainUv:true,move:NUC_MOVE,body:sieve?NUC_SIEVE:NUC_BODY,uniforms:{...NUC_U,uGrain:{value:grain},uGrainK:{value:k},uGrainA:{value:deep}}}));
 const chrom=(geo,k,deep)=>D3.mat('dry',{geo,crowd:true,morph:false,grain:true,grainUv:true,move:NUC_CHROM,body:NUC_BODY,uniforms:{...NUC_U,uGrain:{value:grain},uGrainK:{value:k},uGrainA:typeof deep==='number'?{value:deep}:deep}});
 const range=(m,a,b)=>{m.visible=b>a;if(b>a)m.geometry.setDrawRange(a,b-a);};
 const HAZE=14.2,reach=Z=>HAZE*Math.pow(10,Z)/2/NUC_R;
 const bed=function*(name,from,to,k,deep,order){
 const src=FORMS.geo(name),g=one(src),I=src.index.array,A=src.attributes.position,[b0,b1]=src.userData.box,at=(i,k)=>b0[k]+(A.normalized?A.array[3*i+k]/65535:A.array[3*i+k])*b1[k],n=Math.ceil(I.length/96),near=new Float32Array(n);
 for(let c=0;c<n;c++){if(c%32===31)yield;let e=9;for(let i=96*c;i<Math.min(I.length,96*c+96);i++)e=Math.min(e,Math.hypot(at(I[i],0),at(I[i],1),at(I[i],2)));near[c]=e;}
 yield;const O=Array.from({length:n-(I.length%96?1:0)},(_,i)=>i).sort((p,q)=>near[p]-near[q]),J=new I.constructor(96*O.length),N=Float32Array.from(O,c=>near[c]);O.forEach((c,k)=>J.set(I.subarray(96*c,96*c+96),96*k));g.setIndex(new THREE.BufferAttribute(J,1));yield;
 const m=mesh(name,g,chrom(g,k,deep),order);let live=0;
 return{name,m,at(Z){const c=Z>from||Z<=to?0:96*within(N,1.35*reach(Z));range(m,0,c);live=c/3;},counts:()=>({draws:live?1:0,tris:live}),hide(){m.visible=false;live=0;}};
 };
 const steps=function*(u,H){
 const I=u.index.array,D=.08,top=-5.9,L=[],at=[[],[]];for(const xr of[1,0])for(let Z=top;Z>-7.7;Z-=D){yield;const h0=nucH(Z),h1=nucH(Z-D),r=reach(Z),A=[],B=[];for(let c=0;c<H.n;c++)if(H.own[3*c]<h0&&H.own[3*c+2]<r)(H.own[3*c+1]>h1-nucBand(xr)?A:B).push(c);const q=[L.length*96];L.push(...A);q.push(L.length*96);L.push(...B);q.push(L.length*96);at[xr].push(q);}
 const J=new I.constructor(96*L.length);for(let k=0;k<L.length;k++){if(k%512===511)yield;const c=L[k];J.set(I.subarray(96*c,Math.min(I.length,96*c+96)),96*k);}H=Object.assign({},H,{index:new THREE.BufferAttribute(J,1)});
 return{top,g:outward(u,H),w:outward(u,H),at:Z=>at[DIVE.xr?1:0][Math.min(at[0].length-1,Math.max(0,Math.floor((top-Z)/D)))]};
 };
 const wall=function*(){
 const src=FORMS.geo('nuc.shell'),H=yield*heights(src),g=one(src),u=one(src),W=yield*steps(u,H),whole=mesh('nuc.shell',g,plain(g,88,.34),3),F=set.F;let live=[0,0];set.prime.push(W.g,W.w);
 const HOLES=[0,1].map(()=>new THREE.Vector3()),best=new Float64Array(2),A=FORMS.anchor('nuc.holes'),E=[0,0,0],hole=(Z,h)=>{
 nucEye(!!DIVE.xr,Z,Math.pow(10,Z)/2/NUC_R,E);best.fill(1e9);for(const v of HOLES)v.set(0,0,9);
 for(let i=0;i<A.length;i+=3)if(Math.abs(A[i+1]-h)<.019){const d=(A[i]-E[0])**2+(A[i+1]-E[1])**2+(A[i+2]-E[2])**2;for(let k=0;k<2;k++)if(d<best[k]){for(let j=1;j>k;j--){best[j]=best[j-1];HOLES[j].copy(HOLES[j-1]);}best[k]=d;const x=A[i]+F[0],z=A[i+2]+F[2];HOLES[k].set(-2*x,-2*z,x*x+z*z+(h-A[i+1])**2);break;}}
 };
 yield;cutM=D3.mat('dry',{geo:u,gloss:true,morph:false,crowd:true,grain:true,grainUv:true,cut:'cap',inside:NUC_IN,move:NUC_CUTMOVE,body:NUC_CUTBODY,uniforms:{...NUC_U,uInv:INV,uHoleA:{value:HOLES[0]},uHoleB:{value:HOLES[1]},uHollow:{value:new THREE.Vector2(1,1)},uGrain:{value:grain},uGrainK:{value:88},uGrainA:{value:.34}}});
 const cut=mesh('nuc.shell cut',u,cutM,4);
 return{
 at(Z,h){
 hole(Z,h);const a=96*first(H.lo,H.n,h),b=Math.max(a,96*first(H.hi,H.n,h-nucBand(DIVE.xr)));
 if(H.hi[0]<h){whole.geometry=g;range(cut,0,0);range(whole,0,H.all);live=[0,H.all/3];}else if(Z<W.top){const q=W.at(Z);cut.geometry=W.g;whole.geometry=W.w;range(cut,q[0],q[1]);range(whole,q[1],q[2]);live=[(q[1]-q[0])/3,(q[2]-q[1])/3];}else{cut.geometry=u;whole.geometry=g;range(cut,a,b);range(whole,b,H.all);live=[(b-a)/3,(H.all-b)/3];}
 },
 m:whole,counts:()=>({draws:(live[0]>0)+(live[1]>0),tris:live[0]+live[1]}),hide(){cut.visible=whole.visible=false;live=[0,0];},
 };
 };
 const many=function*(name,size,px,inner){
 const c=FORMS.crowd(name),R=[],q=new THREE.Quaternion(),X=new THREE.Quaternion(1,0,0,0);
 const SIZE=size/4000,E=[0,0,0],IN=[.7,.5,1.15,1,4];
 const runs=function*(xr){
 const I=px.map(()=>[]),last=new Map(),D=NUC_STEP,put=(l,id,Z)=>{const k=65536*l+id,r=last.get(k),a=px[l]<5?D*.75:D/2;if(r&&r[2]<Z+D)r[2]=Z-a;else{const e=[id,Z+a,Z-a];last.set(k,e);I[l].push(e);}},F=set.F;
 for(let Z=-4.3;Z>-7.5;Z-=D){
 yield;const u=Math.pow(10,Z)/2/NUC_R,h=nucH(Z),h0=nucH(Z+D/2),h1=nucH(Z-D/2),e=nucEye(xr,Z,u,E),reach=12.5*u,wide=SIZE*370*(xr?Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5);
 for(let i=0;i<c.n;i++){
 if(i%1024===1023)yield;const x=c.pos[4*i],y=c.pos[4*i+1],z=c.pos[4*i+2];if(y-SIZE*.7>h0||x*x+y*y+z*z>reach*reach)continue;
 const d0=e[0]-x,d1=e[1]-y,d2=e[2]-z,P=wide/Math.sqrt(d0*d0+d1*d1+d2*d2),f=(x+F[0])*d0+(y+F[1])*d1+(z+F[2])*d2;
 let a=9;if(f>-.13*Math.sqrt(d0*d0+d1*d1+d2*d2)||(inner?P>=62&&y>h1-.03:y>h1-.012)){
 a=px.findIndex(t=>P>=t);if(a<0)a=9;}let b=9;if(inner&&f<.008){b=px.findIndex((t,j)=>P>=t*IN[j]);if(b<0)b=9;}
 if(Math.min(a,b)<2)put(Math.min(a,b),i,Z);else{if(a<9)put(a,i,Z);if(b<9)put(b,i+c.n,Z);}
 }
 }return I;
 };
 const turned=i=>q.set(c.quat[4*i],c.quat[4*i+1],c.quat[4*i+2],c.quat[4*i+3]).normalize(),wide=!(c.quat instanceof Float32Array)?32767:1;
 const arrays={iPos:[4,i=>(i<c.n?c.pos.subarray(4*i,4*i+4):[c.pos[4*(i-c.n)],c.pos[4*(i-c.n)+1],c.pos[4*(i-c.n)+2],1])],iQuat:[4,i=>(i<c.n?c.quat.subarray(4*i,4*i+4):turned(i-c.n).multiply(X).toArray().map(x=>Math.round(x*wide))),c.quat.constructor,wide>1],iTint:[4,i=>{const t=c.tint.subarray(4*(i%c.n),4*(i%c.n)+4);return i<c.n?t:[t[0]*.90,t[1]*.90,t[2]*.92,t[3]];},c.tint.constructor,true],iWin:[2,(i,e)=>[e[1],e[2]]]};
 for(const xr of[true,false]){
 const J=yield*runs(xr);
 for(const[l,w]of px.entries()){
 const few=w>=5;for(const[I,src,tag]of inner&&l===2?[[J[l].filter(e=>e[0]<c.n),FORMS.geo(c.of,l),''],[J[l].filter(e=>e[0]>=c.n),FORMS.geo(c.of+'.in'),' in']]:[[J[l],FORMS.geo(c.of,l),'']]){
 yield;const r=yield*(few?nucRun:dnaRun)(`${name} ${l}${tag}${xr?'':' page'}`,src,I,arrays,g=>plain(g,w<20?1:128,w<20?1:.3,w>200),1+.01*(px.length-l));if(r){r.xr=xr;r.l=l;r.tag=tag;R.push(r);set.group.add(r.q);set.mats.push(r.q.material);set.prime.push(...r.G);}
 }
 }
 }
 let hero=0;for(let i=1,d=9;i<c.n;i++){const e=Math.hypot(c.pos[4*i],c.pos[4*i+1],c.pos[4*i+2]);if(e<d){d=e;hero=i;}}
 const models=Z=>{
 const now=R.filter(r=>r.xr===!!DIVE.xr&&px[r.l]>=5&&!r.tag),on=now.find(r=>r.has(hero,Z));if(!on)return[];
 const z=on.mid(Z),e=nucEye(!!DIVE.xr,z,Math.pow(10,z)/2/NUC_R,E),P=SIZE*370*(DIVE.xr?Math.hypot(DNA_SEAT[1],DNA_SEAT[2]):3.5)/Math.hypot(e[0]-c.pos[4*hero],e[1]-c.pos[4*hero+1],e[2]-c.pos[4*hero+2]);
 const f=[0,1,2].reduce((t,k)=>t+(c.pos[4*hero+k]+set.F[k])*(e[k]-c.pos[4*hero+k]),0);
 return[{name:c.of,px:P,level:on.l,sooner:inner&&f<.008?IN:undefined,levels:px.map((w,l)=>({px:w,tris:FORMS.geo(c.of,l).userData.tris})),here:true}];
 };
 return{at(Z){for(const r of R)if(r.xr===!!DIVE.xr)r.at(Z);else r.q.visible=false;},counts:()=>Object.assign(dnaSum(R),{models}),hide(){for(const r of R)r.q.visible=false;},R};
 };
 const OFF=-7.62,FROM=-4.2,ease=(Z,a,b)=>{const x=Math.min(1,Math.max(0,(a-Z)/(a-b)));return x*x*(3-2*x);};
 return Object.assign(set,{
 L,Lkey,child:diveChild('nucleus'),files:['nucleus'],far:null,prime:[],labels:[],mats:[],
 *build(){
 grain=yield*nucGrain();NUC_U.uMid.value.set(...set.F);yield;
 P=[];for(const make of[bed('nuc.bed',-5.09,OFF,64,GRAIN,2),bed('nuc.yarn',-5.45,OFF,64,.9,1),bed('nuc.path',-5.6,-6.4,64,.9,1),wall(),many('nuc.pores',105,[520,260,62,13,1.5],true),many('nuc.ribos',28,[23])]){P.push(yield*make);yield;}
 },
 update(S){
 const Z=S.dz,h=nucH(Z),s=Math.pow(10,L-Z);
 NUC_U.uH.value=h;NUC_U.uDusk.value=ease(Z,-6.2,-6.85);GRAIN.value=1.2-.7*NUC_U.uDusk.value;NUC_U.uDeep.value=.06+.3*h;INV.value=1/s;NUC_U.uFine.value=1.2/(370*s);
 NUC_U.uYarn.value.set(ease(Z,-5.45,-5.8),Math.min(1,Math.max(0,(-6.02-Z)/.36)),1);P[2].m.quaternion.setFromAxisAngle(_dnaUp,dnaYaw()*Math.PI/180);
 for(const p of P)if(Z>FROM||Z<=OFF)p.hide();else p.at(Z,h);
 },
 load(Z){
 const at=(T,k)=>{const x=Math.min(T[0].length-1.001,Math.max(0,(T.z-Z)*10)),i=Math.floor(x);return T[k][i]+(T[k][i+1]-T[k][i])*(x-i);};
 return[['cap',NUC_LOAD.cut,cutM],['none',NUC_LOAD.skin,P[3].m.material],['none',NUC_LOAD.bed,P[0].m.material]].map(([cut,T,m],i)=>{const share=Math.max(0,at(T,0)),all=Math.max(0,at(T,1));return Object.assign({family:'dry',name:['nuc.shell cut','nuc.shell','nuc.bed'][i],share,over:share>1e-3?all/share:1,ops:D3.ops(m).f},i?null:{cut});}).filter(r=>r.share>0);
 },
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};for(const p of P){const q=p.counts();c.draws+=q.draws;c.tris+=q.tris;if(q.models)c.models.push(...q.models(Z));}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.nucleus,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
const DNA_LOOK={uNm:{value:1},uStage:{value:new THREE.Vector4(1,14,44,0)},uOver:{value:0},uBack:{value:0}},DNA_GONE={value:1e4},DNA_ENDS={value:1e4},DNA_READ={value:1e4};
const DNA_OUT=[-7.77,-8.27,15,2.6],DNA_TIPS=[-8.0,-8.32,16,7.5],DNA_SHUT=[-7.86,-8.17,11,1.2],DNA_END=-8.275;
const DNA_HEAD=`uniform float uNm, uDim, uSpelt, uOver, uBack; uniform vec4 uStage;
float dnaOff(vec3 p, float l) { vec3 a = vec3(-38.0, -12.6, 0.0) * l, d = vec3(17.0, -2.5, 0.0) * l - a; return distance(p, a + d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }

vec3 dnaSway(vec3 p) { return 0.27 * smoothstep(17.0, 46.0, dnaOff(p, 1.0)) * sin(uT * vec3(0.52, 0.43, 0.47) + vec3(p.y * 0.031 + p.z * 0.02, p.x * 0.028 + 1.0, p.x * 0.02 + p.y * 0.026 + 2.0)); }



void dnaShade(vec3 P, float aside) {
float o = max(smoothstep(uStage.y, uStage.z, dnaOff(P, uStage.x)), aside), k = o * uStage.w * uDim; vCol.rgb = mix(vCol.rgb, 0.36 * vCol.rgb + dot(vCol.rgb, vec3(0.3, 0.55, 0.15)) * vec3(0.13, 0.20, 0.52), k); vBake.xy *= 1.0 - 0.45 * k;
vBake.z = uMed.w > 0.5 ? 0.0 : o * uOver;
}
`;
const DNA_MOVES=`${DNA_HEAD}
#ifdef DNA_RUNG
attribute vec4 iB; attribute vec2 iC;
#endif
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
#ifdef DNA_RUNG

float u = 2.0 * vUv.x - 1.0; vec3 c = u > 0.0 ? iB.xyz : vec3(iB.w, iC), h = floor(c / 4096.0), l = c - 4096.0 * h, t = vec3(h.x, l.x, h.y) / 4096.0 - 0.5, e = vec3(l.y, h.z, l.z) / 4096.0 - 0.5; p += abs(u) * (cross(t, p) + e); n = normalize(n + abs(u) * cross(t, n));
#endif
#ifdef DNA_RUNG

{ mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 v = normalize(((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz) * M);
float g = uBack * smoothstep(-0.35, 0.85, -dot(v, d3Turn(q, p))); vCol.rgb *= mix(vec3(1.0), vec3(0.17, 0.24, 0.50), g); vBake.y *= 1.0 - 0.6 * g; vKind.y *= 1.0 - 0.6 * g; }
#endif
if (vKind.x > 1.5 && vKind.x < 2.5) vCol.rgb = mix(vec3(0.38, 0.30, 0.28), vCol.rgb, max(uSpelt, smoothstep(0.0, 0.2, iWin.x - uZ)));
at.xyz += dnaSway(at.xyz); dnaShade(at.xyz + d3Turn(q, p) * at.w, 0.0);
}`;
const dnaMat=(geo,own,defines)=>{const m=D3.mat('lacquer',{geo,crowd:true,grain:true,leave:true,move:own.move||DNA_MOVES,uniforms:{...DNA_LOOK,uGone:own.gone||DNA_GONE,uGrainK:{value:1.1},uGrainA:{value:.08},uDim:{value:own.dim===undefined?1:own.dim},uSpelt:{value:own.spelt===undefined?1:own.spelt}}});for(const k of defines||[])m.defines[k]=1;
 const put=(a,b)=>{if(!m.fragmentShader.includes(a))throw new Error('dive3 chromatin: look.js writes its pixels another way now: '+a);m.fragmentShader=m.fragmentShader.replace(a,b);};
 put('mix(c, vFar.rgb, d3Hz.x)','mix(c, vFar.rgb, max(d3Hz.x, vBake.z))');put(' + uRim * (e * s.ao) + s.glow',' + uRim * (e * s.ao)');return m;};
const DNA_YAW=8*-15.2,dnaYaw=()=>(DIVE.xr?0:DNA_YAW);
const _dnaQ=new THREE.Quaternion(),_dnaUp=new THREE.Vector3(0,1,0);
const DNA_SEAT=[0,.7/.36,1.2/.36],dnaUnit=Z=>Math.pow(10,Z)/2e-9;
const dnaPx=(p,size,Z)=>{const u=dnaUnit(Z);return size/u*370*Math.hypot(DNA_SEAT[1],DNA_SEAT[2])/Math.max(1e-3,Math.hypot(p[0]/u,p[1]/u-DNA_SEAT[1],p[2]/u-DNA_SEAT[2]));};
function dnaFrom(p,size,px,top=-5.4,end=-8.45){
 if(dnaPx(p,size,top)>=px)return top;let a=top,b=null;
 for(let Z=top;Z>end;Z-=.05)if(dnaPx(p,size,Z-.05)>=px){a=Z;b=Z-.05;break;}
 if(b===null)return-99;for(let i=0;i<20;i++){const m=(a+b)/2;if(dnaPx(p,size,m)>=px)b=m;else a=m;}return b;
}
const DNA_FAR=13.1,dnaTill=(p,r,how=DNA_OUT)=>{
 const d=Math.hypot(...p)-r,far=Math.log10(2e-9*Math.max(1,d)/DNA_FAR),back=p[2]>r?Math.log10(2e-9*(p[2]-r)/3.4):-99;
 let a=how[0],b=how[1];for(let i=0;i<24;i++){const m=(a+b)/2;if(D3.leave(m,...how)*dnaUnit(m)<d)b=m;else a=m;}return Math.max(far,back,D3.leave(how[1],...how)*dnaUnit(how[1])<d?a:-99);
};
const DNA_STEPS=16;
function*dnaRun(name,src,items,at,mat,order){
 const I=items.slice().sort((p,q)=>q[1]-p[1]||q[2]-p[2]||p[0]-q[0]),n=I.length;if(!n)return null;
 const A={};for(const k in at){const[w,fn,T=Float32Array,norm=false]=at[k],a=new T(w*n);for(let j=0;j<n;j++){if(j%256===255)yield;a.set(fn(I[j][0],I[j]),w*j);}A[k]=[new THREE.InstancedInterleavedBuffer(a,w,1),w,norm];}
 const G=[],from=[];for(let s=0;s<Math.min(DNA_STEPS,n);s++){
 const o=Math.floor(s*n/DNA_STEPS),g=new THREE.InstancedBufferGeometry();if(s&&o===from[from.length-1])continue;if(s%4===3)yield;from.push(o);g.name=`${name} ${s}`;g.index=src.index;for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);
 for(const k in A)g.setAttribute(k,new THREE.InterleavedBufferAttribute(A[k][0],A[k][1],o*A[k][1],A[k][2]));g.userData=Object.assign({},src.userData,{leave:null});g.boundingSphere=src.boundingSphere;g.instanceCount=0;G.push(g);
 }
 yield;const q=new THREE.Mesh(G[0],mat(G[0])),tris=src.userData.tris;q.name=name;q.frustumCulled=false;q.visible=false;q.renderOrder=order||0;
 const ends=Float64Array.from(I,e=>e[2]).sort(),past=z=>{let a=0,b=n;while(a<b){const m=(a+b)>>1;if(ends[m]<z)a=m+1;else b=m;}return a;};
 return{q,G,n,tris,at(Z){
 const z=Z+D3.meltW(Z);
 let a=0,b=n;while(b>0&&I[b-1][1]<Z)b--;while(a<b&&I[a][2]>=z)a++;q.visible=b>a;if(b<=a)return;
 let s=from.length-1;while(from[s]>a)s--;q.geometry=G[s];G[s].instanceCount=b-from[s];
 D3.melting(q.material,I[b-1][1]<z||past(z)>past(Z));
 }};
}
const dnaSum=L=>{let draws=0,tris=0;for(const l of L)if(l.q.visible){draws++;tris+=l.q.geometry.instanceCount*l.tris;}return{draws,tris};};
function*dnaCrowd(name,o){
 const c=FORMS.crowd(name),L=[],P=FORMS.stats(c.of).px,last=P.length-1,W=[],more=o.more?yield*diveOf(o.more(c)):{},four=(a,i)=>a.subarray(4*i,4*i+4);
 for(let i=0;i<c.n;i++){if(i%8===7)yield;const p=[c.pos[4*i],c.pos[4*i+1],c.pos[4*i+2]],k=c.pos[4*i+3];W.push({s:P.map((px,l)=>(o.near&&Math.hypot(...p)>(o.near[l]||1e9)?-99:dnaFrom(p,o.size*k,(l===last&&o.first?o.first(i,c.win[2*i]):px)*(o.sooner?o.sooner(p,l):1)))),out:Math.max(dnaTill(p,o.r*k,o.goes),c.win[2*i+1])});}
 for(let l=0;l<=last;l++){
 yield;const I=[];for(let i=0;i<c.n;i++){const w=W[i],a=w.s[l],b=Math.max(w.out,...w.s.slice(0,l));if(a>b&&a>-90)I.push([i,a,b]);}
 yield;I.sort((p,q)=>q[1]-p[1]||p[0]-q[0]);const half=l&&l<last&&I.length>60?I.length>>1:I.length;
 for(const J of[I.slice(0,half),I.slice(half)]){yield;const r=yield*dnaRun(`${name} ${l}`,FORMS.geo(c.of,l),J,{iPos:[4,i=>four(c.pos,i)],iQuat:[4,i=>four(c.quat,i),c.quat.constructor,true],iTint:[4,i=>four(c.tint,i),c.tint.constructor,true],iWin:[2,(i,e)=>[e[1],e[2]]],...more},g=>{const m=o.mat(l,g,last);if(l<last||o.grown){m.defines.D3_GROWN=1;m.needsUpdate=true;}return m;},(o.order||0)+.01*(last-l));if(r)L.push(r);}
 }
 return{meshes:L.map(l=>l.q),geos:L.flatMap(l=>l.G),of:c.of,P,at(Z){for(const l of L)l.at(Z);},counts:()=>dnaSum(L)};
}
function dnaSet(K,key,o){
 const set=K.newSet(key),Lkey=DIVE_LKEY[key],L=ZL(Lkey),nm=2e-9/Math.pow(10,L);let P=[];
 return Object.assign(set,{
 L,Lkey,child:diveChild(key),files:['dna'],far:o.far||null,prime:[],labels:[],mats:[],nm,
 *build(){
 P=[];for(const make of o.parts(set,nm)){const p=yield*diveOf(make());P.push(p);for(const m of p.meshes){m.scale.setScalar(nm);set.group.add(m);set.mats.push(m.material);}set.prime.push(...p.geos);yield;}
 },
 update(S){
 const Z=S.dz,ease=(a,b)=>{const x=Math.min(1,Math.max(0,(a-Z)/(a-b)));return x*x*(3-2*x);},k=ease(-7.45,-8.3);
 DNA_LOOK.uNm.value=dnaUnit(Z);DNA_LOOK.uStage.value.set(1-.5*k,15-12*k,46-34*k,.8*ease(-6.45,-7.15)+.1*k);DNA_LOOK.uOver.value=ease(-7.96,-8.28);DNA_LOOK.uBack.value=ease(-7.6,-8.05);DNA_GONE.value=D3.leave(Z,...DNA_OUT);DNA_ENDS.value=D3.leave(Z,...DNA_TIPS);DNA_READ.value=D3.leave(Z,...DNA_SHUT);
 set.group.quaternion.set(...DIVE.Q[key]);if(!DIVE.xr)set.group.quaternion.premultiply(_dnaQ.setFromAxisAngle(_dnaUp,dnaYaw()*Math.PI/180));
 for(const p of P)p.at(Z);
 },
 drawn:o.drawn,
 load(Z){const l=P.length?o.load(Z,P):[],sum=l.reduce((a,b)=>a+b.share*b.over,0),c=DIVE.sets[DIVE_CHAIN[DIVE_CHAIN.indexOf(key)+1]],most=1.1*(1-(c&&c.cover?c.cover(Z,2.5):0));if(sum>most)for(const x of l)x.share*=most/sum;return l;},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:o.models(Z,P)};for(const p of P){const q=p.counts(Z);c.draws+=q.draws;c.tris+=q.tris;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q[key],set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
}
const dnaLevel=(px,P,from)=>(px<from?-1:Math.max(0,P.findIndex(q=>px>=q)<0?P.length-1:P.findIndex(q=>px>=q)));
const DNA_MOVE=`${DNA_HEAD}
attribute vec4 iA, iB, iC;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float t = p.x, u = 1.0 - t, shrink = 1.0; vec3 b = iA.xyz, c = iB.xyz, d = iC.xyz;
vec3 m = 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d, T = normalize(u * u * b + 2.0 * u * t * (c - b) + t * t * (d - c)); m += dnaSway(at.xyz + m);
if (iQuat.w > 0.5) {
vec4 c4 = modelMatrix * vec4(at.xyz + m, 1.0); shrink = 1.0 - smoothstep(0.0, 0.2, 0.30103 * log2(2.2 * length(mat3(uCI) * modelMatrix[0].xyz) * 1427.8 / (distance((uCI * c4).xyz, uSeat) * iQuat.w)));
}
float r = mix(0.98, 1.0, step(iC.w, 0.01)) * shrink;
#ifdef DNA_RIBBON
mat3 M = mat3(uCI) * mat3(modelMatrix); vec3 e = (((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz + m, 1.0))).xyz)) * M;
vec3 s = normalize(cross(e, T)), f = cross(T, s); n = normalize(p.y * s + 0.45 * f); p = m + s * p.y * r; vKind.x = 0.0;
#else
vec3 N = normalize(iQuat.xyz - T * dot(iQuat.xyz, T)), B = cross(T, N);

float w = 6.2831853 * (iA.w + t * iB.w + p.y), g = step(0.01, abs(iB.w)) * smoothstep(0.0, DNA_DEEP, iWin.x - uZ) * (1.0 - 0.85 * iC.w), cw = cos(w), sw = sin(w); vec3 o = N * cw + B * sw;
n = normalize(o - (B * cw - N * sw) * (vUv.x * 4.0 - 2.0) * g); p = m + o * r * mix(1.0, p.z, g); vCol.rgb *= mix(1.0, vUv.y, g); vCol.gb *= mix(vec2(1.0), vec2(0.8, 0.5) + vec2(0.2, 0.5) * vUv.y, g);
#endif
q = vec4(0.0, 0.0, 0.0, 1.0); dnaShade(at.xyz + p, iC.w);
}`;
function*dnaThread(){
 const A=FORMS.anchor('dna.threads'),n=A.length/18,P=[39,3],BARE=11,I=[[],[],[],[]],W=[],ASIDE=[.86,0,.78,.86];
 for(let i=0;i<n;i++){
 if(i%8===7)yield;
 const a=A.slice(18*i,18*i+18).map((v,k)=>(k===15?v/1000:k===17?v:v/100)),mid=[0,1,2].map(k=>a[k]+(3*a[3+k]+3*a[6+k]+a[9+k])/8),bare=a[17]===1,s=[bare?BARE:P[0],P[1]].map(px=>dnaFrom(mid,2.2,px));
 let out=bare?-8.45:dnaTill(mid,9,a[17]===2?DNA_SHUT:DNA_OUT);if(bare)out=Math.max(out,Math.min(...[0,.5,1].map(t=>{const u=1-t;return dnaFrom([0,1,2].map(k=>a[k]+3*u*u*t*a[3+k]+3*u*t*t*a[6+k]+t*t*t*a[9+k]),2.2,82);})));
 W.push(a);if(s[1]>out){I[2].push([i,s[1],Math.max(out,s[0])]);if(s[0]>out)I[bare?0:a[17]===2?3:1].push([i,s[0],out]);}
 }
 const col=(()=>{const c=new THREE.Color('#f4e0b0');return[c.r,c.g,c.b];})();
 const half=[[0,.60,0],[38,.62,0],[68,.94,.75],[88,1.08,1],[108.7,1.12,1],[129,1.08,1],[149,.94,.75],[166,.74,.1]],GS=[[...half,[180,.70,0],...half.slice().reverse().map(([a,r,c])=>[360-a,r,c])],[[0,.88,0],[68,.95,.4],[108.7,1.05,1],[180,.93,.2],[251.3,1.05,1],[292,.95,.4],[360,.88,0]]];
 const L=[];for(const[l,[rows,sides]]of[[18,16],[12,6],[4,1],[12,6]].entries()){
 yield;
 const G=GS[Math.min(l,1)],dark=l? .7:.16;
 const pos=[],idx=[],uv=[],wrap=sides>1;for(let j=0;j<=rows;j++)for(let k=0;k<=sides;k++)if(wrap){const[a,r,c]=G[k],o=G[k%sides+1],p=k?G[k-1]:[G[sides-1][0]-360,G[sides-1][1]],dr=(o[1]-p[1])/((o[0]+(k===sides?360:0)-p[0])*Math.PI/180);pos.push(j?(j===rows?1.008:j/rows):-.008,a/360,r);uv.push(65535*Math.min(1,Math.max(0,(dr/r+2)/4)),65535*(dark+(1-dark)*c));}else{pos.push(j/rows,2*k-1,1);uv.push(0,65535);}
 const w=sides+1;for(let j=0;j<rows;j++)for(let k=0;k<sides;k++){const o=j*w+k;if(wrap)idx.push(o,o+1,o+w,o+1,o+w+1,o+w);else idx.push(o,o+w,o+w+1,o,o+w+1,o+1);}
 const v=pos.length/3,g=new THREE.BufferGeometry(),put=(k,w,a,norm)=>g.setAttribute(k,new THREE.BufferAttribute(a,w,norm)),fill=q=>{const o=new Uint8Array(4*v);for(let j=0;j<v;j++)o.set(q,4*j);return o;};
 put('position',3,Float32Array.from(pos));put('aN',2,new Int16Array(2*v),true);put('aUv',2,Uint16Array.from(uv),true);put('aCol',4,fill([...col.map(c=>255*Math.sqrt(c)),77]),true);put('aBake',4,fill([235,255,255,0]),true);put('aCut',2,new Int16Array(2*v),true);put('aKind',4,fill([9,0,32+7,0]),true);
 g.setIndex(idx);g.userData={box:[[0,0,0],[1,1,1]],thickMax:2,tris:idx.length/3};g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),400);
 const w4=f=>[4,i=>f(W[i])];
 yield;const r=yield*dnaRun(`dna.chain ${['bare',0,1,'held'][l]}`,g,I[l],{iPos:w4(a=>[a[0],a[1],a[2],1]),iA:w4(a=>[a[3],a[4],a[5],a[15]]),iB:w4(a=>[a[6],a[7],a[8],a[16]]),iC:w4(a=>[a[9],a[10],a[11],ASIDE[a[17]]]),iQuat:w4(a=>[a[12],a[13],a[14],a[17]===1?50:0]),iTint:w4(a=>(a[17]===1?[1.08,1.08,1.08,1]:[.9,.9,.9,1])),iWin:[2,(i,e)=>[e[1],e[2]]]},
 q=>dnaMat(q,{gone:l===3?DNA_READ:DNA_GONE,move:DNA_MOVE.replace('DNA_DEEP',l?'0.3':'0.12')},l===2?['D3_GROWN','DNA_RIBBON']:['D3_GROWN']),0);if(r)L.push(r);
 }
 return{meshes:L.map(l=>l.q),geos:L.flatMap(l=>l.G),P,of:'dna.chain',at(Z){for(const l of L)l.at(Z);},counts:()=>dnaSum(L)};
}
const dnaOver=Z=>Z<DNA_END;
const DNA_HERO=[1.15,.42,.45,.5,.8,1];
SETS.chromatin=function(K){
 const S=PL.dna.spools[0],READ=14;
 return dnaSet(K,'chromatin',{
 far:'chrom.far',
 parts:()=>[
 ()=>dnaCrowd('dna.spools',{size:11,r:5.6,order:1,near:[1e9,1e9,1e9,100,118],sooner:(p,l)=>(PL.dna.spools.some(s=>Math.hypot(...s.at.map((v,k)=>v-p[k]))<.1)?DNA_HERO[l]:1),mat:(l,geo)=>dnaMat(geo,{spelt:l?1:0})}),
 ()=>dnaCrowd('dna.readers',{size:14,r:READ,order:1,goes:DNA_SHUT,mat:(l,geo)=>dnaMat(geo,{dim:.3,gone:DNA_READ})}),
 dnaThread,
 ],
 models(Z,P){
 const px=dnaPx(S.at,11,Z),t=dnaPx([12,-1,-40],2.2,Z),gone=Z<dnaTill(S.at,5.6)||dnaOver(Z),R=PL.dna.reader.at,rd=dnaPx(R,14,Z),past=Z<dnaTill(R,READ,DNA_SHUT)||dnaOver(Z);
 return[{name:'dna.spool',px,level:gone?-1:dnaLevel(px,P[0].P.map((q,l)=>q*DNA_HERO[l]),8),levels:P[0].P.map((q,l)=>({px:q*DNA_HERO[l],tris:FORMS.geo('dna.spool',l).userData.tris})),here:!gone,life:true,sooner:DNA_HERO},
 {name:'dna.reader',px:rd,level:past?-1:dnaLevel(rd,P[1].P,12),levels:P[1].P.map((q,l)=>({px:q,tris:FORMS.geo('dna.reader',l).userData.tris})),here:!past,life:true},
 {name:'dna.chain',px:t,level:dnaLevel(t,P[2].P,3),levels:[{px:39,tris:96},{px:3,tris:8}],here:true,life:true}];
 },
 load:(Z,P)=>[{family:'lacquer',share:Math.min(.4,.4*Math.pow(10,-6.6-Z)),over:1.5,ops:D3.ops(P[0].meshes[0].material).f}],
 });
};
function*dnaNear(crowds){
 const A=[],cell=new Map(),key=p=>p.map(v=>Math.round(v)).join(),V=(q,v)=>dqRot(q,v),inv=q=>[-q[0],-q[1],-q[2],q[3]];
 for(const[k,c]of crowds.entries())for(let i=0;i<c.n;i++){if(i%64===63)yield;const q=[0,1,2,3].map(e=>{const v=c.quat[4*i+e];return c.quat instanceof Int16Array?v/32767:v;}),e={k,i,p:[0,1,2].map(e=>c.pos[4*i+e]),q};A.push(e);const s=key(e.p),l=cell.get(s);if(l)l.push(e);else cell.set(s,[e]);}
 const out=crowds.map(c=>new Float32Array(12*c.n)),W=2*Math.PI/10.5,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let m=0;
 for(const e of A)for(const[sg,o]of[[1,0],[-1,6]]){
 if(++m%16===0)yield;
 const z=V(e.q,[0,0,1]),t=e.p.map((v,k)=>v+sg*.34*z[k]),c=t.map(v=>Math.round(v));let best=null,d=.15;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)for(const g of cell.get([c[0]+i,c[1]+j,c[2]+k].join())||[]){const l=Math.hypot(g.p[0]-t[0],g.p[1]-t[1],g.p[2]-t[2]);if(g!==e&&l<d){d=l;best=g;}}
 if(!best)continue;
 const flip=dot(V(best.q,[0,0,1]),z)<0?-1:1,ax=[[1,0,0],[0,flip,0],[0,0,flip]].map(v=>V(inv(e.q),V(best.q,v))),w=sg*W,S=[[Math.cos(w),Math.sin(w),0],[-Math.sin(w),Math.cos(w),0],[0,0,1]];
 const M=(i,j)=>ax[0][i]*S[0][j]+ax[1][i]*S[1][j]+ax[2][i]*S[2][j],r=[(M(2,1)-M(1,2))/2,(M(0,2)-M(2,0))/2,(M(1,0)-M(0,1))/2],s=V(inv(e.q),best.p.map((v,k)=>v-e.p[k])),h=sg*.34;
 out[e.k].set([...r,s[0]-r[1]*h,s[1]+r[0]*h,s[2]-h],12*e.i+o);
 }
 const step=v=>Math.round(Math.min(.4999,Math.max(-.5,v))*4096)+2048,two=(a,i)=>step(a[i])*4096+step(a[i+1]);
 return out.map(a=>({iB:[4,i=>[0,2,4,6].map(k=>two(a,12*i+k))],iC:[2,i=>[8,10].map(k=>two(a,12*i+k))]}));
}
SETS.helix=function(K){
 return dnaSet(K,'helix',{
 parts(){
 const N=['dna.rungs.at','dna.rungs.gc'];let near=null;
 return N.map((n,k)=>()=>dnaCrowd(n,{size:2.2,r:1.1,grown:true,near:[4.5,11.5],order:0,goes:DNA_TIPS,*more(){near=near||(yield*dnaNear(N.map(n=>FORMS.crowd(n))));return near[k];},first:()=>50,mat:(l,geo,last)=>dnaMat(geo,{spelt:l===last?0:1,gone:DNA_ENDS},['DNA_RUNG'])}));
 },
 models:(Z,P)=>P.map(p=>{const px=dnaPx([0,0,0],2.2,Z);return{name:p.of,px,level:dnaLevel(px,p.P,p.P[2]),levels:p.P.map((q,l)=>({px:q,tris:FORMS.geo(p.of,l).userData.tris})),here:true};}),
 load:(Z,P)=>[{family:'lacquer',share:Math.min(.32,.035*Math.pow(10,-7.5-Z)),over:1.3,ops:D3.ops(P[0].meshes[0].material).f}],
 });
};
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
 diveIn=FORMS.load(diveFiles(DIVE.sets));if(D3.prep)D3.prep(0,true);
 GL.camera.near=0.05;GL.camera.far=50;GL.camera.updateProjectionMatrix();
 GL.stars.visible=false;
}
let diveIn=null;
function diveFetch(){
 const t0=performance.now(),left=()=>Math.max(1,Math.min(10,DIVE_TURN.end-performance.now())),a=diveIn(left()),b=!D3.prep||D3.prep(left(),true);
 return a&&b?false:performance.now()-t0>1?true:LOAD_WAIT;
}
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
 earth:'The lights are the airports of the network story, standing for the cities. The clouds are one real day\'s, 19 June 2021 (NASA). The evening runs faster than a real one.',
 river:'Away from Vienna, mountains are drawn twice as high. Ground: NASA Blue Marble. Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others). The Danube and Lake Neusiedl: Natural Earth (public domain). The lights are the airports of the network story and the cities near Vienna.',
 city:'Drawn after Vienna, not a map: no streets, no addresses, no real people.',
 park:'The people are made-up figures, nobody\'s likeness.',
 skin:'See-through skin is our convention; the organs\' places and the layers\' thickness are typical, not one person\'s.',
 liver:`A healthy liver\'s surface is smooth; the honeycomb under it is our drawing of the lobules. The wall\'s layers are drawn at a typical thickness (epidermis ${FT('epidermis')}, dermis ${FT('dermis')}), not measured.`,
 cells:'Colours are ours. About a quarter of liver cells have two nuclei, and many carry extra copies of the genome: ours has one nucleus with two copies.',
 nucleus:'Chromosome places are tendencies (Croft et al. 1999; Cremer and Cremer 2001).',
 chromatin:'The tangle and the loops are a sketch. The tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et al. 2017). The pale shape on the thread is an RNA polymerase, drawn from its known structure; its place is our sketch.',
 helix:'The letters are the real start of the albumin gene (Ensembl 116, GRCh38: the human reference genome, a composite from several donors, not a patient\'s). The narration is a synthetic voice (Kokoro).',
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
 const E0=diveTilt(X.z);
 X.dE=clamp(E0+X.dE+dy*0.25,30,Math.max(80,E0))-E0;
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
const LOAD_REST='rest',LOAD_WAIT='wait',LOAD_MS=4,PACE={ses:null,at:-1e9,due:false,said:0,lab:'',n:0,ch:null};
const loadPaced=()=>!!HOST.session&&performance.now()-PACE.at<150;
function loadBeat(s){
 s.requestAnimationFrame(()=>{
 if(LOAD.gone||LOAD.done||PACE.ses!==s)return;
 PACE.at=performance.now();PACE.n++;loadBeat(s);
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
 LOAD.t=setTimeout(PACE.due?()=>{PACE.due=false;loadStep();}:loadStep,PACE.due?200:0);
}
let loadRun=null;
function loadStep(){
 LOAD.t=0;const t0=performance.now(),paced=loadPaced();DIVE_TURN.end=t0+(paced?LOAD_MS:40);
 let rest=false,wait=false;
 while(!LOAD.gone&&LOAD.i<LOAD.steps.length&&!rest&&!diveLate()){
 const[label,fn,scene]=LOAD.steps[LOAD.i],t1=performance.now();let more=false;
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
function loadSay(){
 if(!HOST.progress)return;
 const S=LOAD.steps,now=performance.now(),next=S[LOAD.i],lab=next?next[0]:'',w=s=>s[3]||1;
 if(next&&loadPaced()&&now-PACE.said<250)return;
 PACE.said=now;let all=0,on=0;S.forEach((s,i)=>{all+=w(s);if(i<LOAD.i)on+=w(s);});
 HOST.progress(next?on+w(next)*Math.min(1,LOAD.part||0):all,all,lab);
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
 const r=GL.renderer,L=sendFind(s),n=L.pairs.length+L.arrays.length+L.tex.length;let k=0;const on=()=>{LOAD.part=++k/n;};
 for(const p of L.pairs){
 if(loadPaced()&&DIVE_TURN.end-performance.now()<LOAD_MS-1)yield LOAD_REST;
 const q=r.info.programs?r.info.programs.length:0;sendAsk(p);SEND.draw.push(p);on();
 yield r.info.programs&&r.info.programs.length>q?LOAD_REST:true;
 }
 const h=SEND.put=SEND.put||Object.assign(new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({visible:false})),{frustumCulled:false}),g=h.geometry;
 let b=0;const go=()=>{sendDraw(h);for(const x of Object.keys(g.attributes))g.deleteAttribute(x);b=0;};
 for(const a of L.arrays){const z=(a.data||a).array.byteLength;if(b&&b+z>SEND_MB){go();yield LOAD_REST;}g.setAttribute(b?'a'+k:'position',a);b+=z;on();}
 if(b){const z=b;go();yield sendDone(z)?LOAD_REST:true;}
 for(const t of L.tex){yield*sendPicture(t);on();}
 s.primed=true;
}
function sendDraw(o){
 const r=GL.renderer,sc=SEND.sc=SEND.sc||new THREE.Scene(),rt=SEND.rt=SEND.rt||new THREE.WebGLRenderTarget(4,4,{samples:HOST.session?4:0}),was=r.getRenderTarget(),xr=r.xr.enabled,ar=r.autoClear;
 if(!SEND.cam){const c=SEND.cam=new THREE.PerspectiveCamera(50,1,0.1,10);c.position.set(0,1e5,0);c.lookAt(0,2e5,0);c.updateMatrixWorld();}
 sc.children=GL.scene.children.filter(x=>x.isLight).concat(o);r.xr.enabled=false;r.autoClear=false;
 try{r.setRenderTarget(rt);r.render(sc,SEND.cam);}finally{r.setRenderTarget(was);r.xr.enabled=xr;r.autoClear=ar;sc.children=[];}
}
function*sendPicture(t){
 const r=GL.renderer,im=t.image,d=im.data,deep=t.isDataArrayTexture?im.depth:1,bytes=im.width*im.height*4;
 if(!d||!t.source||!r.capabilities.isWebGL2||!r.state.pixelStorei||t.format!==THREE.RGBAFormat||t.type!==THREE.UnsignedByteType||t.flipY||t.premultiplyAlpha){r.initTexture(t);yield sendDone(bytes*deep)?LOAD_REST:true;return;}
 const gl=r.getContext(),S=r.state,T=deep>1||t.isDataArrayTexture?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,rows=Math.max(1,Math.min(im.height,Math.floor(SEND_MB/4/(im.width*4))));
 t.source.dataReady=false;try{r.initTexture(t);}finally{t.source.dataReady=true;}
 const x=r.properties.get(t).__webglTexture;yield LOAD_REST;
 for(let z=0;z<deep;z++)for(let y=0;y<im.height;y+=rows){
 const n=Math.min(rows,im.height-y),part=d.subarray(4*im.width*(y+im.height*z),4*im.width*(y+n+im.height*z));
 S.bindTexture(T,x);S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);S.pixelStorei(gl.UNPACK_ALIGNMENT,4);S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 if(T===gl.TEXTURE_2D)gl.texSubImage2D(T,0,0,y,im.width,n,gl.RGBA,gl.UNSIGNED_BYTE,part);else gl.texSubImage3D(T,0,0,y,z,im.width,n,1,gl.RGBA,gl.UNSIGNED_BYTE,part);
 yield sendDone(part.byteLength)?LOAD_REST:true;
 }
 if(t.generateMipmaps){S.bindTexture(T,x);gl.generateMipmap(T);yield LOAD_REST;}
}
function*diveFirst(){
 const r=GL.renderer,seen=new Set(),all=SEND.draw.length,t0=performance.now();
 while(SEND.draw.length){
 const ready=p=>{const q=r.properties.get(p.m).currentProgram;return!q||!q.isReady||q.isReady();};
 let i=SEND.draw.findIndex(ready);if(i<0){if(performance.now()-t0<8000){yield LOAD_WAIT;continue;}i=0;}
 const{o,m}=SEND.draw.splice(i,1)[0],g=o.geometry,q=r.properties.get(m).currentProgram,fresh=!!q&&!seen.has(q);if(q)seen.add(q);
 if(fresh&&q.getUniforms){try{q.getUniforms();}catch(e){}yield LOAD_REST;}
 const K=o.isPoints?THREE.Points:o.isLineSegments?THREE.LineSegments:o.isLine?THREE.Line:o.isSprite?THREE.Sprite:THREE.Mesh,st=K===THREE.Sprite?new K(m):new K(g,m),a=g.drawRange.start,b=g.drawRange.count,c=g.instanceCount;
 st.frustumCulled=false;if(g.isInstancedBufferGeometry)g.instanceCount=1;g.setDrawRange(0,96);
 try{sendDraw(st);}catch(e){console.warn('dive3: not drawn ahead',e);}finally{g.setDrawRange(a,b);if(g.isInstancedBufferGeometry)g.instanceCount=c;}
 LOAD.part=1-SEND.draw.length/all;yield fresh?LOAD_REST:true;
 }
}
function diveKinds(){
 const G=new THREE.Group(),t=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),g=new THREE.PlaneGeometry(1,1),flat={transparent:true,depthTest:false,depthWrite:false};t.needsUpdate=true;
 for(const o of[{map:t,...flat},{map:t,...flat,side:THREE.DoubleSide},{map:t,transparent:true,alphaTest:0.1},{color:0xffffff,...flat}])G.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial(o)));
 if(XR.warmed)XR.warmed.traverse(o=>{if(o.material)SEND.draw.push({o,m:o.material});});
 XR.warmed2=G;return{group:G};
}
function*divePanels(){
 if(!HOST.session)return;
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
{const go=xrStart;xrStart=mode=>(LOAD.done?go(mode):undefined);}
const BTN=[];
function btnHold(over){
 for(const b of BTN.splice(0))b.style.display='';
 if(!over)for(const b of[$('#btnVR'),$('#btnAR')])if(b.hidden){b.style.display='none';BTN.push(b);}
}
function init(){
 const S=LOAD.steps,n=SET_ORDER.length;
 S.push(['Setting up the scene',function*(){buildScene($('#gl'));yield LOAD_REST;},true],['Setting up the scene',diveMake,true],
 ['Fetching the models',diveFetch,true,40],['Fetching the models',diveGround,true]);
 SET_ORDER.forEach((k,i)=>{const l=`Building the scenes: ${i+1} of ${n}`;S.push([l,()=>buildSet(k),true,6],[l,()=>diveSend(GL.sets[k]),true,4]);});
 S.push(['Putting the scenes together',sceneJoin,true],['Putting the scenes together',()=>diveSend({group:DIVE.bg}),true],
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
 ['Making the headset panels',()=>xrWarm()],
 ['Making the headset panels',()=>diveSend(diveKinds()),true],
 ['Sending the scenes to the card',diveFirst,true,20],
 ['Making the headset panels',divePanels,true,2],['Making the headset panels',diveOnce,true],
 ['Making the headset panels',()=>{LOAD.done=true;btnHold(true);initEnd();}]);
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
 LOAD.gone=true;clearTimeout(LOAD.t);SEND.draw.length=0;SEND.seen.clear();if(SEND.rt)SEND.rt.dispose();if(SEND.put){SEND.put.geometry.dispose();SEND.put.material.dispose();}SEND.rt=SEND.put=null;clearTimeout(xrMsg.t);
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
