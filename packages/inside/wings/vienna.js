// Written by packages/inside/src/build.mjs from src/wings/vienna.mjs and packages/dive3/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'vienna', make: (function* (O) {
'use strict';
const { FX, GL, HOST, K, NETKIT, NETSAY, THREE, TURN, createImageBitmap, fetch, makeKit } = O;
const pkgUrl = f => HOST.pkgUrl('dive3', f);
// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3
yield;const OUTSIDE=(()=>{
 const D=Math.PI/180,R=6371000,LAT=48.2155,LON=16.39464,HEAD=47;
 const AT={
 top:7.2,topXR:7.05,
 land:[7.3,6.32],
 level0:[7.05,6.3],
 relief:[6.72,6.36],
 like:[6.70,6.34],
 life:[6.40,6.33],
 swap:[6.30,6.21],swapc:[6.27,6.03],
 roof:3.4,lid:[1.5,1.1],
 park:.68,
 stop:.32,stopXR:.30,
 };
 const WHOLE=.383;
 const step=x=>(x<=0?0:x>=1?1:x*x*(3-2*x)),ease=x=>(x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10));
 const on=(r,Z,f=ease)=>f((r[0]-Z)/(r[0]-r[1]));
 const UNIT=Math.log10(2),GIVER=Math.log10(.45/.36),lw=Z=>Z-UNIT,z=l=>l+UNIT;
 const dir=(la,lo)=>{const a=la*D,b=lo*D,c=Math.cos(a);return[c*Math.cos(b),Math.sin(a),-c*Math.sin(b)];};
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
 const frame=(la,lo)=>{const U=dir(la,lo),E=unit(cross([0,1,0],U));return{U,E,N:cross(U,E)};},V=frame(LAT,LON);
 const sh=Math.sin(HEAD*D),ch=Math.cos(HEAD*D),X=V.E.map((e,i)=>e*ch-V.N[i]*sh),Y=V.U,W=V.E.map((e,i)=>-e*sh-V.N[i]*ch);
 const toHall=v=>[dot(v,X),dot(v,Y),dot(v,W)],toEarth=v=>[0,1,2].map(i=>X[i]*v[0]+Y[i]*v[1]+W[i]*v[2]);
 const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
 const about=(x,y,z,deg)=>{const s=Math.sin(deg*D/2);return[x*s,y*s,z*s,Math.cos(deg*D/2)];};
 const rot=(q,v)=>{const[x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx];};
 function rows(a,b,c){
 const m=[...a,...b,...c],t=m[0]+m[4]+m[8];let s;
 if(t>0){s=Math.sqrt(t+1)*2;return[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4];}
 if(m[0]>m[4]&&m[0]>m[8]){s=Math.sqrt(1+m[0]-m[4]-m[8])*2;return[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s];}
 if(m[4]>m[8]){s=Math.sqrt(1+m[4]-m[0]-m[8])*2;return[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s];}
 s=Math.sqrt(1+m[8]-m[0]-m[4])*2;return[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s];
 }
 function slerp(a,b,k){let c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(c<0){b=b.map(v=>-v);c=-c;}if(c>.99999){const r=a.map((v,i)=>v+(b[i]-v)*k),l=Math.hypot(...r);return r.map(v=>v/l);}const t=Math.acos(c),s=Math.sin(t),p=Math.sin((1-k)*t)/s,q=Math.sin(k*t)/s;return a.map((v,i)=>p*v+q*b[i]);}
 const face=(la,lo)=>{const F=frame(la,lo);return rows(toHall(F.E),toHall(F.N),toHall(F.U));};
 function through(L,c=1){
 const n=L.length,X=L.map(r=>r[0]),Yy=L.map(r=>r[c]),h=X.slice(1).map((x,i)=>x-X[i]),M=Array(n).fill(0),u=Array(n).fill(0),g=Array(n).fill(0);
 u[0]=.5;g[0]=3/h[0]*((Yy[1]-Yy[0])/h[0]);
 for(let i=1;i<n-1;i++){const p=2*(X[i+1]-X[i-1])-h[i-1]*u[i-1];u[i]=h[i]/p;g[i]=(6*((Yy[i+1]-Yy[i])/h[i]-(Yy[i]-Yy[i-1])/h[i-1])-h[i-1]*g[i-1])/p;}
 {const k=h[n-2];M[n-1]=(-6*(Yy[n-1]-Yy[n-2])/k-k*g[n-2])/(k*(2-u[n-2]));}for(let i=n-2;i>=0;i--)M[i]=g[i]-u[i]*M[i+1];
 return x=>{if(x<=X[0])return Yy[0];if(x>=X[n-1])return Yy[n-1];let i=0;while(X[i+1]<x)i++;const t=x-X[i],k=h[i];return Yy[i]+t*((Yy[i+1]-Yy[i])/k-k*(2*M[i]+M[i+1])/6)+t*t*M[i]/2+t*t*t*(M[i+1]-M[i])/(6*k);};
 }
 const PAGE=[[.02,3.5],[.30,20.5],[.52,32.5],[.75,39.5],[1.05,45],[1.6,50.5],[2.6,54.3],[3.7,55]],tiltAt=through(PAGE),tilt=Z=>(Z>=6?90:Z>=4?55+35*step((Z-4)/2):tiltAt(lw(Z)));
 const az=Z=>Math.min(HEAD,8*(7.3-Z));
 const OVER=[1.556,2.42],SEAT=eye=>[[0,eye/.45,2.8],[.25,2.592,3.347],[.5,2.634,3.217],[.75,2.715,2.729],[1,2.491,2.423],[1.3,2.057,2.249],[1.7,1.633,2.24],[2.1,...OVER]],seats=new Map();
 const seat=eye=>{let s=seats.get(eye);if(!s){const L=SEAT(eye);seats.set(eye,s=[through(L,1),through(L,2)]);}return s;};
 const HANG=[2.3,2],LEAN=62;
 const BACK={page:3.6,xr:2.8};
 function pose(Z,o={}){
 const xr=!!o.xr,k=on(AT.land,Z),l=lw(Z),w=Math.pow(10,l),pitch=xr?LEAN*(1-on(AT.level0,Z)):tilt(Z),yaw=xr?-HEAD*(1-on(AT.level0,Z)):az(Z)-HEAD;
 let q=mul(about(1,0,0,pitch),about(0,1,0,yaw)),f=[0,-R*(1-k),0];
 if(xr){
 const[up,back]=seat(o.eye||1.6),t=1-on(AT.level0,Z),un=v=>rot([-q[0],-q[1],-q[2],q[3]],v);let v;
 if(t>0){const r=R/w,y=up(l)+r,z0=back(l),a=Math.atan2(y,z0),b=a+(HANG[1]*D-a)*t,g=Math.hypot(y,z0)-r,d=r+g+(HANG[0]-g)*t;v=un([0,Math.sin(b)*d,Math.cos(b)*d-BACK.xr]);f=[w*v[0],w*v[1]-R,w*v[2]];}
 else{v=un([0,up(l),back(l)-BACK.xr]);f=f.map((x,i)=>x+w*v[i]);}
 }
 else f[1]+=.97*on([1.6,.32],Z,step);
 if(o.held&&o.turned<1)q=slerp(o.held,q,o.turned||0);if(o.az)q=mul(q,about(0,1,0,o.az));
 return{Z,D:xr?Z-GIVER:Z,lw:l,w,f,q,k,xr,pitch,yaw,az:xr?HEAD:az(Z)+(o.az||0),relief:1-on(AT.relief,Z,step),life:1-on(AT.life,Z,step),like:on(AT.like,Z,step),swap:on(AT.swap,Z,step),swapc:on(AT.swapc,Z,step)};
 }
 const _s={Z:0,D:0,lw:0,w:1,f:null,q:null,k:0,xr:false,az:0,relief:0,life:0,like:0,swap:0,swapc:0};
 function seen(V){const Z=z(V.lw),P=_s;P.Z=Z;P.xr=!!V.xr;P.D=P.xr?Z-GIVER:Z;P.lw=V.lw;P.w=Math.pow(10,V.lw);P.f=V.f;P.q=V.q;P.k=on(AT.land,Z);P.az=HEAD+2*Math.atan2(V.q[1],V.q[3])/D;P.relief=1-on(AT.relief,Z,step);P.life=1-on(AT.life,Z,step);P.like=on(AT.like,Z,step);P.swap=on(AT.swap,Z,step);P.swapc=on(AT.swapc,Z,step);return P;}
 const eyeOf=P=>{const v=rot([-P.q[0],-P.q[1],-P.q[2],P.q[3]],[0,0,P.xr?BACK.xr:BACK.page]);return P.f.map((x,i)=>x+P.w*v[i]);};
 const CLEARS=2.3,UNIT_M=.45,STANDS=(()=>{const L=[];for(let l=0;l<6.99;l+=.05){const P=pose(z(Math.max(l,2)),{xr:true}),e=eyeOf(P),near=(Math.hypot(e[0],e[1]+R,e[2])-R*(1+.012*step((l-5.4)/.6)))/P.w;L.push(1+(Math.max(1,CLEARS/(UNIT_M*near))-1)*step((l-.95)/1.15));}return L;})();
 const stands=l=>{const x=Math.min(STANDS.length-1.001,Math.max(0,l/.05)),i=Math.floor(x);return STANDS[i]+(STANDS[i+1]-STANDS[i])*(x-i);};
 const keys=(o={})=>{const L=[],a=lw(o.xr?AT.topXR:AT.top),z0=o.xr?0:.02,n=Math.round((a-z0)/.05);for(let i=0;i<=n;i++){const P=pose(z(a+(z0-a)*i/n),o);L.push([P.lw,P.f,P.pitch,P.yaw]);}return L;};
 const apart=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3])))/D;
 const SUN=[270,22];
 const bearing=(brg,up)=>{const b=brg*D,e=up*D,s=Math.cos(e)*Math.sin(b),c=Math.cos(e)*Math.cos(b),u=Math.sin(e);return V.E.map((x,i)=>x*s+V.N[i]*c+V.U[i]*u);},sun=bearing(...SUN);
 const HOUSE=[-18.4,18.4,-16.4,20.4],CLEAR=18,clear=(e,s)=>{const x=e*ch+s*sh,z=-e*sh+s*ch,u=Math.max(HOUSE[0]-x,x-HOUSE[1]),v=Math.max(HOUSE[2]-z,z-HOUSE[3]);return u>0&&v>0?Math.hypot(u,v):Math.max(u,v);};
 return{WHOLE,HOUSE,CLEAR,clear,BACK,eyeOf,stands,CLEARS,seen,keys,R,LAT,LON,HEAD,AT,D,dir,frame,face,toHall,toEarth,X,Y,W,lw,z,pose,SUN,sun,bearing,apart,tilt,az,on,step,ease,mul,about,rot,slerp};
})();
yield;const VIENNA_FILL = [[[-548,230],[-440,72],[-396,98],[-396,262],[-452,316]],[[-692,84],[-640,16],[-524,14],[-462,52],[-574,214],[-632,172]],[[-762,-26],[-712,-88],[-648,-92],[-652,2],[-698,62]],[[-622,-106],[-530,-148],[-520,-28],[-544,-44]],[[-496,-34],[-388,-24],[-392,58],[-498,-12]],[[-502,-60],[-508,-166],[-466,-190],[-396,-192],[-386,-50]],[[-478,-262],[-438,-300],[-410,-306],[-402,-218],[-478,-216]],[[-328,14],[-258,10],[-246,106],[-318,108]],[[-338,-122],[-272,-130],[-258,-14],[-328,-8]],[[-350,-254],[-286,-240],[-276,-152],[-342,-144]],[[-366,-366],[-316,-392],[-300,-302],[-358,-304]],[[-626,420],[-520,382],[-486,408],[-624,506]],[[-572,498],[-484,440],[-474,508],[-508,548]]];
const fileUrl = f => HOST.pkgUrl(/(^|\/)data\/(meadow|town|grove|weather|clear|clouds|around|outside_sh|net_city)\.bin$/.test(f) ? 'inside' : 'dive3', f);
// src/build.mjs --harness: the kit and the sets, for src/harness.html (never committed)
// Shared helpers for the 3D sets (the tour's kit): makeKit(THREE) returns K.

yield;const SETS = {}, D3_STUBS = [];
// The light and the lens follow methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt beside this file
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
yield;const GEO={
 ref:[48.202,16.3647],
};
function geoLocal(lat,lon){
 const Rk=ZF('size_earth')/2000,d=Math.PI/180,p0=GEO.ref[0]*d,p=lat*d,dl=(lon-GEO.ref[1])*d;
 const c=Math.acos(Math.max(-1,Math.min(1,Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(dl))));
 const k=c<1e-12?1:c/Math.sin(c);
 return[Rk*k*Math.cos(p)*Math.sin(dl),Rk*k*(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(dl))];
}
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
yield;const DIVE_CHAIN=['globe','region','city','park','picnic','body','liver','lobule','cell','nucleus','chromatin','helix'];
const DIVE_REF='region';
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
function diveGround(){
 PL.setGround(FORMS.anchor('ground'));
 if(DIVE.bg)return;
 const g=new THREE.SphereGeometry(DIVE.far,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};
 const m=DIVE.bg=new THREE.Mesh(g,D3.mat('haze',{geo:g}));while(D3.lean&&D3.lean(m.material));
 D3.outside([m.material]);m.name='d3:back';m.frustumCulled=false;m.renderOrder=1000;if(D3.hook)D3.hook(m);DIVE.root.add(m);
}
yield;const DIVE_TURN={end:Infinity},diveLate=()=>performance.now()>=DIVE_TURN.end;
const diveFoot=()=>PL.body.blanketTop-PL.body.Fo[2]-0.012;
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
 return lf>=Math.log10(8/(2*DIVE_PX))&&(!n||lf<=Math.log10(DIVE.far)+s.L-n.L+(i<4?0.5:0.3));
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
 if(want.length&&!away(unpack,want.map(f=>{const u=fileUrl('data/'+f+'.bin');return[f,typeof location==='undefined'?u:new URL(u,location.href).href];}),v=>{
 if(mine!==turn||!left.delete(v.name))return;const e=files[v.name];if(v.err){byHand(e);return;}
 e.buf=v.buf;e.head=v.head;e.pics=v.pics;job(e,()=>open(e));e.left--;waiting--;
 },()=>{if(mine===turn)here();}))here();
 return done;
 }
 function byHand(e){
 const mine=turn,f=e.name;
 fetch(fileUrl('data/'+f+'.bin')).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(unzip)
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
 if(!v.n&&name.startsWith('town.'))return t.view(v.$).slice();const a=Array.from(t.view(v.$));if(!v.n)return a;let at=0;return Array.from(t.view(v.n),n=>a.slice(at,at+=n));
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
 const EDGE=[[.9,.8*FAR,FAR],[.45,15.5,18],[-.35,12,14.5],[-.7,14,30],[-1,10,24],[-1.25,7,17],[-1.58,7,17],[-1.75,.8*FAR,FAR],[-3.9,.8*FAR,FAR],[-4.2,14,16.5]],AIR=400,HERE=.15,DUSK=[-.42,-1.12],HELD=.2,WINDOW=[-1.43,-1.53,.95,-1.6,-1.8],INNER=[-1.2,-1.33],NIGH=[-.95,-1.15,-1.515],DAY=-.5,NIGHT=-1.2;
 const v2=(x,y)=>({value:new THREE.Vector2(x,y)}),v3=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),v4=(x,y,z,w)=>({value:new THREE.Vector4(x,y,z,w)}),v1=x=>({value:x});
 const w1=w=>1/(1+w),wn=w=>w/(1+w);
 const u={
 uKey:v3(-.85,.53,0),uKeyC:v3(1,1,1),uFillA:v3(.2,.2,.2),uFillB:v3(0,0,0),uSky:v3(1,1,1),uRim:v3(0,0,0),uThruC:v3(1,1,1),
 uWrap:v2(1,0),uWrapA:v3(...WRAP.map(w1)),uWrapB:v3(...WRAP.map(wn)),uStrip:v4(1,0,0,.5),uExp:v1(1),uLamps:v1(0),
 uPlane:v1(PLANE),uCut:v1(PLANE),uLid:v1(PLANE),uTide:v1(PLANE),uZ:v1(7.3),uT:v1(0),uSeat:v3(...SEAT),uHaze:v4(0,3.859,FAR,1),uClose:v2(.8*FAR,FAR),uEdge:v4(1,0,0,AIR),
 uMed:v4(0,0,0,0),uTop:v3(0,0,0),uEve:v4(0,0,0,0),uMead:v4(0,0,0,0),uClouds:v1(null),uRise:v1(1),uLimb:v4(1,1,0,0),uFin:v1(1),uNigh:v1(1),uNetD:v3(1,1,1),uFarD:v1(50/49.95),uNearD:v1(2.5/49.95),uGrain:v1(null),uNoise:v1(null),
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
 const rows=viennaMood(D3_MOOD).map(m=>{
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
 const EVE=[[5.4,0,0,0,0],[4.6,.30,.165,.056,0],[4.15,.40,.219,.073,.6],[3.7,.47,.256,.083,1],[2.7,.50,.275,.095,1],[-1.2,.46,.260,.10,1],[-1.95,.46,.260,.10,1]];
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
uniform highp vec3 uNetD;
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
gl_Position = g;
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
c = mix(c, vFar.rgb, d3Hz.x) * uNetD;
c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
return vec4(c * d3Hz.y, d3Hz.y);
}
`;
 const FINA=`vec4 d3Fin(vec3 c, float a) {
c = mix(c, vFar.rgb * a, d3Hz.x) * uNetD;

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
 const FBACK=`uniform sampler2D uClouds; uniform highp float uRise; uniform highp vec4 uLimb;
void main() {
vec3 D = normalize(vN); highp vec3 o = uEyeC + vec3(0.0, uLimb.x, 0.0); highp float l = length(o), q = uLimb.x / l, dip = sqrt(max(1.0 - q * q, 1.0e-6)); float h = dot(D, o) / l + dip; if (h < (uLimb.y > 0.0 ? -0.06 : -0.012)) discard; vec3 c = d3Far(normalize(vV)); if (uLimb.z + uLimb.w > 0.0) { vec3 g = vec3(0.0); h = max(h, 0.0); float e = h * max(0.03, dip) / abs(uLimb.y), m = dot(o + D * (l * dip), uKey) / uLimb.x, k = smoothstep(-0.16, 0.34, m), r = smoothstep(0.30, 0.02, m); g = (mix(vec3(0.20, 0.40, 0.88), vec3(0.34, 0.30, 0.50), r) * exp2(-1.6 * e) + mix(vec3(0.62, 0.52, 0.42), vec3(0.66, 0.34, 0.16), r) * exp2(-6.0 * e)) * (uLimb.z * k); if (uLimb.w > 0.0) { float a = exp2(-24.0 * h) * smoothstep(0.32, 0.0, h) * (1.0 - 0.8 * min(uLimb.z, 1.0)), A = clamp(a + max(g.r, max(g.g, g.b)), 0.0, 1.0); c = (c * a + g) / max(A, 0.001); c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0)); gl_FragColor = vec4(c * A, A) * uLimb.w; return; } c += g; }
if (uEve.w > 0.0) {
vec3 D = normalize(vN); vec3 E = normalize(vec3(D.x * uRise, D.y, D.z * uRise)); vec4 a = texture2D(uClouds, E.xz * (0.47 / (1.0001 + E.y)) + 0.5); a.a *= mix(smoothstep(0.42, 0.84, uRise), 1.0, 0.7 * smoothstep(0.16, 0.03, abs(D.y)) * smoothstep(0.02, 0.45, uRise)); vec4 g = vec4(5.8, 23.0, 138.0, 1900.0) * (dot(D, uKey) - 1.0);
float low = clamp(9.0 - 36.0 * D.y, 0.0, 1.0), k = 0.86 * uEve.w * a.w, m = uMead.w * low * a.y, r = a.y, o = 1.0 - m; g.w = clamp(17.4 * g.w + 1.7, 0.0, 1.0) * 14.0 + 6.0 * exp2(g.w); g.xyz = exp2(g.xyz);
c = c * (o - o * k) + uMed.rgb * (o * k * (0.74 + 0.55 * r) + m * vec3(0.46, 0.56, 0.50)) + uEve.rgb * (o * (k * (0.30 + 0.9 * r + 1.1 * g.x) + (1.0 - 0.7 * k) * (dot(g.xyz, vec3(0.16, 0.55, 1.2)) + g.w)) + 0.25 * m * g.x); c *= mix(vec3(1.0), vec3(0.52, 0.62, 0.76), texture2D(uClouds, D.xz * (0.47 / (1.0001 + D.y)) + 0.5).b * smoothstep(0.9945, 0.9968, uRise));
}
c *= uNetD; if (uFin > 0.5) c = d3Curve(c) + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0;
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
 const w_=i=>WZ[i]||(WZ[i]=Math.min(.035,Math.max(.008,MELT_S*diveRate(diveTAt(Math.max(-8.4,7.3-i*.1))))));
 const x=Math.min(156.999,Math.max(0,(7.3-Z)*10)),i=Math.floor(x);return w_(i)+(w_(i+1)-w_(i))*(x-i);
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
yield;const EARTH=(()=>{
 const EYE='mat3 B = mat3(uDraw); float m2 = dot(B[0], B[0]); vec3 e = (uEyeC - uDraw[3].xyz) * B / m2;';
 const WATER=`uniform highp vec4 uEs, uGl, uPl, uSh, uHz; uniform highp vec3 uSun, uAmb, uAir; uniform highp vec3 uReach;
vec3 d3Sky(float nv) { float f = 1.0 - nv; f *= f; return uAir * mix(vec3(0.30, 0.47, 0.82), vec3(1.0, 1.05, 1.08), f) * (0.028 + 0.60 * f * f); }
float d3Thick(float nv) { return (1.0 - exp2(-uHz.x / (nv + uHz.y))) * uEs.w; }

float d3Pool(vec2 p) {
vec2 q = (p - uPl.xy) * uPl.zw, m = p * exp2(3.3219281 * uZ - 11.0) + vec2(2.0, 0.6); float s = sin(0.62 * m.x + 1.3 * sin(0.53 * m.y + 0.4)) + sin(1.07 * m.y + 1.5 * sin(0.41 * m.x + 1.9)) + 0.5 * sin(1.9 * m.x - 1.3 * m.y);
vec2 o = p - uPl.xy; return max(-0.25, 1.0 + uReach.z * exp2(-uReach.y * dot(o, o)) - exp2(-uReach.x * dot(p, p)) * (1.0 - exp2(-dot(q, q))) - 1.25 * smoothstep(0.7, 1.5, s) * smoothstep(4.75, 4.45, uZ) * smoothstep(3.40, 3.75, uZ));
}

vec3 d3Water(vec3 V, vec3 n, float s) {
float nv = max(dot(n, V), 0.0), k = 1.0 - nv, f = k * k; f *= f * k; f = 0.055 + 0.52 * f; f *= 1.0 + 0.6 * step(abs(uGl.x) + abs(uGl.y), 0.0) * smoothstep(2.6, 3.0, uZ) * smoothstep(4.8, 4.2, uZ); float w = max(dot(normalize(-V.xz), normalize(uKey.xz)), 0.0) * k; vec3 sun = uSun * mix(uSh.w, 1.0, s), amb = uAmb * mix(uSh.rgb, vec3(1.0), s);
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
uniform highp vec4 uAirR, uGr, uTi, uWe; varying highp vec4 vWe, vEs; varying highp vec2 vSh;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vSun = vec3(0.0); vAmb = vec3(0.0); vRef = vec3(0.0); vLs = vec4(0.0); vEs = vec4(0.0, 1.0, 0.0, 0.0); if (vKind.x < 0.5) { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, r = dot(p.xz, p.xz), x = smoothstep(12000.0, 60000.0, sqrt(r) * k); if (r * k * k < 1.6e11) p.y -= (p.y + 0.5 * r / uAirR.y) * (x / (1.0 + x)) * 1.1 * smoothstep(6.0, 5.1, uZ) * smoothstep(3.9e5, 2.6e5, sqrt(r) * k); } { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); float r = length(m); float all = uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, r)); vSh = vec2(all * smoothstep(4.2e4, 5.0e4, r), 0.0); vWe = vec4(m / 3.6e5, all * (1.0 - uWe.y * smoothstep(3.3e5, 2.9e5, r)), uWe.z * (1.0 - smoothstep(8.0e5, 1.3e6, r)) * smoothstep(5.2e4, 7.0e4, r)); if (vKind.x < 0.5) p.y -= 60.0 * smoothstep(2700.0, 1700.0, r) * smoothstep(3.95, 3.7, uZ) / (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); } vQ = vec4(0.0); vG = vUv.xyxy; float h = vUv.y * vUv.y;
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
${LAID}    vOver = vec4(lOver, 1.0); { float r = uReach.x * dot(p.xz, p.xz) * m2; vec3 c = mix(vec3(1.0), vec3(1.045, 0.975, 1.19), smoothstep(0.000006, 0.000025, r) * (1.0 - smoothstep(0.0051, 0.0144, r))); vSun = lSun * c; vAmb = lAmb * c; }

{ float f = (1.0 - exp2(-25.0 * uReach.x * dot(p.xz, p.xz) * m2)) * clamp(1.25 - 1.25 * uSh.w, 0.0, 1.0); vec3 c = mix(vec3(1.0), vec3(0.50, 0.80, 1.12), f); vAmb = (vAmb + 0.17 * f * vSun) * c; vSun *= (1.0 - 0.68 * f) * c; }
vRef = d3Sky(nv) * T * (1.3 * o); vec3 vHalf = normalize(V + uKey); { float k = 1.0 - max(dot(vHalf, V), 0.0); k = k * k * k * k * k; vLs.x = 3.43 * uEs.y * day * o * (0.02 + 0.98 * k) / max(0.25, 0.35 * (up + nv)); }
if (uGr.x > 0.0) { vG = vec4(p.xz, uTi.x * p.x - uTi.y * p.z, uTi.y * p.x + uTi.x * p.z) * uGr.x; float f = uGr.y * (0.40 + 0.60 * smoothstep(0.08, 0.18, vUv.y)), near = smoothstep(1.5, 5.0, 8.0 * nv * length(p.xz) / distance(p, e)) * smoothstep(4.9, 4.5, uZ); vLs.zw = near * vec2(1.0, 0.00015); vec2 k = f * vec2(1.0 + near * (0.8 - 1.2 * uTi.z), uTi.z * (1.0 + 1.0 * near)); vQ.xyz = vec3(k, 0.5 * (k.x + k.y)); } else vQ.w = (1.0 - smoothstep(-0.10, 0.06, mu)) * uEs.z * o;
vEs = vec4(e - p, o); vHalf -= n; vLs.y = -24.0 * dot(vHalf, vHalf); if (abs(uGl.x) + abs(uGl.y) > 0.0) { vec2 g = d3Glint(V); float k = smoothstep(5.95, 5.45, uZ); vLs.y = mix(vLs.y, -0.5 * dot(g, g), k); vLs.x *= 1.0 + 0.5 * k; } { vec2 z = p.xz * sqrt(m2); float f = uWe.z * smoothstep(6.16, 5.9, uZ) * (0.09 * smoothstep(0.3, 1.9, length(z)) + 0.15 * smoothstep(0.1, -1.4, z.y)); vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vEs.w *= 1.0 - f; vOver.rgb += uAir * mix(vec3(1.0, 0.98, 0.94), vec3(0.87, 0.95, 1.07), clamp((uZ - 4.0) * 2.0, 0.0, 1.0)) * (f * day); } { float w = smoothstep(4.9, 4.2, uZ); if (w > 0.0) { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, up = (length(p + vec3(0.0, uAirR.y, 0.0)) - uAirR.y) * k, f = 1.0 - exp(-max(distance(p, e) * k * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0 * exp(-clamp((up - 190.0) / 420.0, 0.0, 0.8) * smoothstep(1.0e5, 3.5e4, distance(p, e) * k))); vec3 c = uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)); f *= w; vSun *= 1.0 - f; vAmb *= 1.0 - f; vRef *= 1.0 - f; vEs.w *= 1.0 - f; vLs.x *= 1.0 - f; vOver.rgb += c * (f * day); } }
}
}`;
 const LAND_BODY=`varying highp vec3 vSun, vAmb, vRef; varying highp vec4 vOver, vG, vQ, vLs; uniform sampler2D uDay, uFine, uDusk; uniform highp vec3 uSun; uniform highp vec4 uTi, uWe; uniform highp float uSoft; varying highp vec4 vWe, vEs; uniform sampler2D uWea, uLandC, uFineC, uAround; uniform highp vec2 uRing; uniform highp float uBy, uByW; uniform sampler2D uWide; varying highp vec2 vSh;
uniform sampler2D uCov; float weFar = 0.0, weRel = 0.0; float weCover(highp vec2 m) { highp vec2 g = m / 1.4e6; return texture2D(uCov, 0.5 + g / (1.0 + abs(g))).r; }
vec2 weSun() { return uKey.xz / max(length(uKey.xz), 0.01); }
vec4 weBank(highp vec2 u) { vec2 A = texture2D(uNoise, vec2(0.8 * u.x + 0.6 * u.y, 0.8 * u.y - 0.6 * u.x) * 0.43).rg, B = texture2D(uNoise, vec2(0.8 * u.x - 0.6 * u.y, 0.8 * u.y + 0.6 * u.x) * 1.9).rg;
  float c = weCover(u * 3.6e5 + (6.5e4 * (A - 0.5) + 2.6e4 * (B - 0.5)) * smoothstep(0.139, 0.472, length(u))), k = 2.2 * smoothstep(0.06, 0.40, c), n = 0.40 * A.r + 0.34 * B.r - 0.5; highp vec2 v = u + 0.006 * weSun();
  // (far from the town whole decks lie over the land, and the one fine noise was a plaster with flat plates in it, as it ran against its ceiling, and came round again every 37 km: weFar. There broad billows carry it, two patterns of them that never fall on each other, and its thickness has no ceiling, only less and less to add)
  highp vec2 d = vec2(0.6 * u.x + 0.8 * u.y, 0.6 * u.y - 0.8 * u.x), d1 = vec2(0.6 * v.x + 0.8 * v.y, 0.6 * v.y - 0.8 * v.x), e = vec2(0.28 * u.x - 0.96 * u.y, 0.28 * u.y + 0.96 * u.x), s = weSun(), e1 = e + 0.018 * vec2(0.28 * s.x - 0.96 * s.y, 0.28 * s.y + 0.96 * s.x);
  weFar = smoothstep(0.40, 1.10, length(u)); vec3 D = texture2D(uNoise, d * 9.7).rgb; vec2 r = 1.30 * c - 0.26 + k * (n + mix(0.26, 0.08, weFar) * vec2(D.r, texture2D(uNoise, d1 * 9.7).r) + 0.27 * weFar * vec2(dot(texture2D(uNoise, e * 2.1).rg, vec2(1.0)), dot(texture2D(uNoise, e1 * 2.1).rg, vec2(1.0)))), m = max(r, 0.0); weRel = r.x - r.y;
  return vec4(mix(min(m, 1.2), 1.2 - 1.2 * exp(-0.833 * m * (1.0 + 0.35 * m)), weFar), c, D.b); }
float weGate(float a, float c) { return smoothstep(-0.15, 0.45, 1.3 * c + 0.06 * min(20.0 * c, 1.0) - 0.60 * a); }
float weDeep(float q, float r, float h, float b) { return 1.7 * q * q * (0.55 + 0.9 * r + 0.25 * b) + 2.0 * h * h + 0.30 * h; }
float weOn(float t) { float a = 1.0 - exp(-t); return a * smoothstep(0.015, 0.20, a); }
vec2 weAll(highp vec2 u, vec4 k) { vec4 w = texture2D(uWea, u), b = texture2D(uWea, u, 2.0); float g = weGate(w.a, k.z), d = weFar * smoothstep(0.30, 1.0, k.x), z = mix(w.r, b.r, 0.5 * d);
  return vec2(weDeep(k.x, z, (0.75 * z + 0.45 * b.r) * g, k.w), dot(mix(w.gb, b.gb, 0.45 * weFar) - 0.5, weSun()) * g * (1.0 - 0.6 * d) * (1.0 + 0.1 * weFar) + mix(k.x - k.y, weRel * (0.28 + 0.43 * k.x), weFar)); }   // (how deep the cloud is; how its top leans to the sun)
vec3 weLit(vec2 t, vec3 sun, vec3 sky) { float T = mix(min(t.x / 2.2, 1.0), 1.15 - 1.3 * exp(-t.x / 2.2), weFar);   // (in a deck the thick parts are the white ones)
  return sun * vec3(1.0, 0.99, 0.97) * ((0.02 + 0.20 * clamp(0.46 + 2.0 * t.y, 0.06, 1.1)) * (0.50 + 0.50 * T)) + sky * (0.26 + 0.14 * T); }
uniform highp vec3 uAir, uAmb; uniform highp vec4 uGl;
vec3 waterLit(highp vec3 V, highp vec2 m, float px, float open, float sunny) {
  vec2 r = vec2(dot(m, vec2(0.8, 0.6)), dot(m, vec2(-0.6, 0.8))); float near = smoothstep(36.0, 5.0, px), c = texture2D(uNoise, r / vec2(310.0, 90.0)).b - 0.5, wind = clamp(0.5 + 1.7 * (texture2D(uNoise, m / 2900.0).r - 0.5) + 1.5 * (texture2D(uNoise, r / vec2(1900.0, 430.0)).g - 0.5) + 0.9 * near * c, 0.0, 1.0); wind = mix(0.5, wind, 0.30 + 0.70 * near);   // (from far off the lanes are finer than a dot of the picture: the sun in them came out as brown planks laid across the river)
  float k = 1.0 - clamp(V.y + 0.03 * near * c, 0.015, 1.0), f = 0.02 + mix(0.80, 0.44, wind) * pow(k, mix(4.8, 3.9, wind)), h = 1.0 - clamp(V.y + 0.05 + 0.13 * wind, 0.0, 1.0), s = 0.5 + 0.5 * dot(normalize(vec2(1e-5) - V.xz), normalize(uKey.xz));
  vec3 sky = uAir * mix(vec3(0.34, 0.66, 1.16), vec3(0.88, 1.06, 1.30), h * h * h * h) * (0.66 + 0.62 * s * s) + uSun * vec3(0.30, 0.17, 0.070) * (s * s * s * s * s * k * k * (0.5 + 0.8 * wind)); sky = mix(vec3(0.036, 0.046, 0.028) * (0.30 * uSun + uAmb), sky, open);
  vec3 H = normalize(V + uKey); vec2 q = H.xz / H.y - uGl.xy; float v = 0.004 + 0.020 * wind, g = exp2(-0.72 * dot(q, q) / v) * smoothstep(0.42, 0.72, texture2D(uNoise, r / vec2(46.0, 21.0)).a * near + (0.5 + 0.5 * c) * (1.0 - near) + 0.10);
  // (while the network's evening lies on it the water keeps the sky: a river that goes dark with its land is a black wire across it)
  vec3 c1 = vec3(0.0105, 0.0225, 0.0245) * (uAmb * 0.75 + uSun * (0.30 + 1.1 * uKey.y) * sunny) * (1.0 - f) + sky * f + uSun * mix(vec3(0.46, 0.74, 1.12), vec3(1.0, 0.80, 0.50), near) * (mix(0.085, 0.30, near) * g * sunny * open); return c1 + (1.0 - uNetD.r) * (c1 * 0.9 + uAir * vec3(0.10, 0.15, 0.20));
}

void d3Body(inout Surf s, vec3 L) {
float b = texture2D(uDusk, vG.xy).r, c = texture2D(uDusk, vG.zw).r, q = b * vQ.x + c * vQ.y - vQ.z; vec2 u = vUv + (vec2(b, c) - 0.5) * vLs.w; vec4 a = texture2D(uDay, u); float d = texture2D(uFine, u, uSoft).r, cv = 0.0;
  if (vWe.w > 0.004) { vec2 e = vec2(u.x, (u.y - uRing.x) * uRing.y); a = mix(a, texture2D(uLandC, e), vWe.w); vec2 f = texture2D(uFineC, e, uSoft).rg; d = mix(d, f.r, vWe.w); cv = f.g; } d = 5.0 * d - 2.5;
  { float q = (1.0 - vWe.w) * smoothstep(1.5, 2.6, length(vWe.xy)) * smoothstep(0.10, 0.42, min(a.r, min(a.g, a.b))); if (q > 0.01) { vec4 n = texture2D(uNoise, vWe.xy * 7.1), m = texture2D(uNoise, (vWe.xy + 0.010 * uKey.xz / max(length(uKey.xz), 0.01)) * 7.1); a.rgb *= 1.0 + q * clamp(1.15 * (0.5 * texture2D(uNoise, vWe.xy * 2.3).g + 0.7 * n.r + 0.5 * n.b - 0.85) + 2.6 * (n.r - m.r) + 1.7 * (n.b - m.b), -0.62, 0.32); } }   // (its painted clouds in billows with a lit side)
  // (the land under the seat as it was photographed, its woods, fields and towns told apart, in our evening: src/models/vienna/wide.py, 104 km across, its alpha how much of it is there; around_mix.py, 48 km across, its alpha water)
  float wd = 0.0; if (uByW > 0.002) { vec2 g = (vWe.xy * 3.6e5 - vec2(-22000.0, 22000.0)) / 52000.0, h = abs(g); if (max(h.x, h.y) < 1.0) { vec4 c = texture2D(uWide, 0.5 + g / (1.0 + h)); wd = uByW * c.a; a.rgb = mix(a.rgb, c.rgb, wd); d *= 1.0 - 0.94 * wd; } }
  float by = 0.0, wa = 0.0; if (uBy > 0.002) { vec2 g = (vWe.xy * 3.6e5 - vec2(-2600.0, 2300.0)) / 24000.0, h = abs(g); by = uBy * smoothstep(0.96, 0.62, max(h.x, h.y)); vec4 c = texture2D(uAround, 0.5 + 2.0 * g / (1.0 + 3.0 * h)); a.rgb = mix(a.rgb, c.rgb, by); wa = by * smoothstep(0.24, 0.76, c.a); d *= 1.0 - by; wd *= 1.0 - by; }
  a.rgb *= mix(vec3(1.0), vec3(0.72, 0.77, 0.92), smoothstep(4.25, 4.95, uZ) * (by + wd));   // (from high up in the tone of the land it is laid into, as measured over the same ground: in its own evening colours it lay there as a yellow patch)
a.rgb *= exp2(mix(d, clamp(1.7 * d, -0.48, 0.48), vLs.z) * (1.0 - 0.45 * uWe.w) + q * (1.0 - 0.72 * uWe.w) * (1.0 - 0.80 * max(by, wd)) * clamp(9.0 * a.g, 0.25, 1.0)) + vec3(0.60, 0.12, -0.32) * (q * uTi.w);
vec3 cl = vec3(0.0); float on = 0.0, sh = 0.0;
  { vec2 m = vWe.xy * 360.0 - vec2(-1.5, 1.0); float t = uWe.w * (1.0 - max(by, wd)) * smoothstep(14.0, 8.0, length(m)) * smoothstep(0.90, 1.0, a.r / (a.g + 0.0001)), y = clamp(dot(a.rgb, vec3(0.3, 0.6, 0.1)) / 0.105, 0.66, 1.25);
    a.rgb = mix(a.rgb, y * mix(vec3(0.046, 0.076, 0.030), mix(vec3(0.205, 0.100, 0.068), vec3(0.155, 0.142, 0.122), smoothstep(0.40, 0.60, b)), smoothstep(-0.35, 0.45, d + 1.2 * (c - 0.5))), 0.92 * t);
    // (an August plain under an evening sun: straw and green, not khaki; the fields' own colours a little further apart, their brightest ones held back)
    y = dot(a.rgb, vec3(0.3, 0.6, 0.1)); a.rgb = mix(a.rgb, max(mix(vec3(y), a.rgb, 1.30), vec3(0.0)) * vec3(0.90, 1.03, 0.84) / (0.86 + 0.14 * max(y / 0.12, 1.0)), uWe.w * (1.0 - max(by, wd))); }
  if (vSh.x > 0.004) {   // (the clouds, or only their shadows where they stand as a sheet: weather.js. The sun is 22 degrees high, so what is a kilometre up lies in the shade two and a half to the east)
    vec4 k = weBank(vWe.xy), o = texture2D(uWea, vWe.xy + 0.006 * weSun(), 2.0); sh = weOn(weDeep(k.y, o.r, 1.15 * o.r * weGate(o.a, k.z), k.w)) * vSh.x;
    if (vWe.z > 0.004) { vec2 t = weAll(vWe.xy, k); on = weOn(t.x) * vWe.z; cl = weLit(t, vSun, vAmb); }
  }
  a.rgb *= mix(vec3(1.0), vec3(0.90, 1.0, 1.06), uWe.z * (1.0 - max(by, wd * smoothstep(4.95, 4.45, uZ))));
  s.sun = 0.0; s.ao = 0.0; float hl = a.a * a.a; hl = mix(hl, 0.115 + 0.27 * a.a, 0.85 * smoothstep(6.05, 5.35, uZ)); hl = mix(hl, 0.25, max(by, 0.82 * wd));   // (the giver's hills are steeper than hills are, to be seen from space: from near they are not)
  s.glow = a.rgb * (vSun * (hl * (1.0 - 0.90 * sh)) + vAmb * (1.0 - 0.2 * sh)) + (vRef + uSun * (vLs.x * exp2(vLs.y))) * clamp(a.b / (a.r + 0.004) - 1.46, 0.0, 0.77) * (1.0 - wd) + vec3(1.0, 0.58, 0.27) * (b * b * vQ.w); if (wa > 0.004) s.glow = mix(s.glow, waterLit(normalize(vEs.xyz), vWe.xy * 3.6e5, 40.0, 1.0, 1.0 - 0.8 * sh) * vEs.w, wa); s.glow = mix(s.glow, cl, on) + vOver.rgb; d3Hz.x *= vOver.a;
}`;
 const RIVER_MOVE=WATER+`varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform highp vec4 uWide, uBand, uWe; uniform highp float uLift, uWind; varying highp vec3 vWr; varying highp vec4 vWv;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 t = d3Tan(n, aBake.w); p += n * (aBake.z * uThickMax * uLift); { float k = sqrt(m2) * exp2(3.3219281 * uZ) * 0.5, r = dot(p.xz, p.xz), x = smoothstep(12000.0, 60000.0, sqrt(r) * k), R = 6371000.0 / k; if (r * k * k < 1.6e11) p.y -= (p.y + 0.5 * r / R) * (x / (1.0 + x)) * 1.1 * smoothstep(6.0, 5.1, uZ) * smoothstep(3.9e5, 2.6e5, sqrt(r) * k); } { vec2 m = p.xz * (sqrt(m2) * exp2(3.3219281 * uZ) * 0.5); float r = length(m); vWr = vec3(m / 3.6e5, uWe.x * (1.0 - smoothstep(8.0e5, 1.3e6, r)) * (1.0 - uWe.y * smoothstep(3.3e5, 2.9e5, r))); } float d = distance(p, e), side = dot(cross(n, t), (e - p) / d), px = max(uWide.y, sqrt(m2) / (uPx * projectionMatrix[1][1])) * d / max(sqrt(1.0 - side * side), 0.12) / uWide.x, own = 600.0 * vKind.w, W = max(max(own, px) + px, uBand.x * vKind.z);
vec3 V = normalize(e - p); float air = d3Thick(max(dot(n, V), 0.0));
float pool = d3Pool(p.xz * sqrt(m2)), gold = min(uReach.z, 1.0); vWat = vec4(d3Water(V, n, pool) * ((1.0 - air) * (1.0 + mix(0.15, -0.8, gold) * smoothstep(60.0, 200.0, px))), 0.0); vVeil = vec4(uAir * air, 0.0); { vec2 g = d3Glint(V); vWat.a = g.x; vVeil.a = g.y; }
vBar = (uAmb * mix(uSh.rgb, vec3(1.0), pool) * vec3(0.020, 0.034, 0.020) + uSun * mix(uSh.w, 1.0, pool) * vec3(0.040, 0.054, 0.018)) * (1.0 - air); vGl = uSun * mix(vec3(1.0, 0.83, 0.56), vec3(1.0, 0.55, 0.23), gold) * (uGl.w * 0.006 * (1.0 - air)); float x = (vKind.y * 2.0 - 1.0) * W, l = max(own, px), k = vKind.z * smoothstep(120.0, 60.0, px), b = 0.35 * k * px / (20.0 + 2.5 * px);
vRiv = vec4(x, l / px + 0.5, 1.0 / px, k); vTell = vec4(vec3(2.0 * uBand.z, 5.0, -uBand.z - 2.5) / px + vec3(0.0, 0.0, 0.5 + 2.5 / px), 0.55 * k); vBank = vec4(1.0 - 0.35 * k - 0.5 * b, b, min(46.0 / px, 6.0), smoothstep(170.0, 50.0, px));
p += cross(n, t) * (x * uWide.x); p = mix(p, e, uWide.z); vAt = vec4(vUv.x, vUv.y + x / uBand.x * uBand.y, vec2(dot(p.xz, vec2(0.8, 0.6)) * 3.0, dot(p.xz, vec2(-0.6, 0.8))) * uWind); vBank.x = max(vBank.x, 0.5); vUv = vec2(sqrt(own / l), 10.0 / uBand.x); { float f = (1.0 - exp(-max(d * sqrt(m2) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ); vWat.rgb *= 1.0 - f; vGl *= (1.0 - f) * (1.0 - f); vBar *= 1.0 - f; vWv = vec4(e - p, (1.0 - air) * (1.0 - f)); vVeil.rgb = vVeil.rgb * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; }
}`;
 const RIVER_BODY=`varying highp vec4 vRiv, vWat, vTell, vBank, vAt, vVeil; varying highp vec3 vBar, vGl; uniform sampler2D uRiver, uWea; uniform highp float uBy; uniform highp vec4 uWide; uniform highp vec3 uSun; varying highp vec3 vWr; varying highp vec4 vWv; uniform sampler2D uCov; float weFar = 0.0, weRel = 0.0; float weCover(highp vec2 m) { highp vec2 g = m / 1.4e6; return texture2D(uCov, 0.5 + g / (1.0 + abs(g))).r; }
vec2 weSun() { return uKey.xz / max(length(uKey.xz), 0.01); }
vec4 weBank(highp vec2 u) { vec2 A = texture2D(uNoise, vec2(0.8 * u.x + 0.6 * u.y, 0.8 * u.y - 0.6 * u.x) * 0.43).rg, B = texture2D(uNoise, vec2(0.8 * u.x - 0.6 * u.y, 0.8 * u.y + 0.6 * u.x) * 1.9).rg;
  float c = weCover(u * 3.6e5 + (6.5e4 * (A - 0.5) + 2.6e4 * (B - 0.5)) * smoothstep(0.139, 0.472, length(u))), k = 2.2 * smoothstep(0.06, 0.40, c), n = 0.40 * A.r + 0.34 * B.r - 0.5; highp vec2 v = u + 0.006 * weSun();
  // (far from the town whole decks lie over the land, and the one fine noise was a plaster with flat plates in it, as it ran against its ceiling, and came round again every 37 km: weFar. There broad billows carry it, two patterns of them that never fall on each other, and its thickness has no ceiling, only less and less to add)
  highp vec2 d = vec2(0.6 * u.x + 0.8 * u.y, 0.6 * u.y - 0.8 * u.x), d1 = vec2(0.6 * v.x + 0.8 * v.y, 0.6 * v.y - 0.8 * v.x), e = vec2(0.28 * u.x - 0.96 * u.y, 0.28 * u.y + 0.96 * u.x), s = weSun(), e1 = e + 0.018 * vec2(0.28 * s.x - 0.96 * s.y, 0.28 * s.y + 0.96 * s.x);
  weFar = smoothstep(0.40, 1.10, length(u)); vec3 D = texture2D(uNoise, d * 9.7).rgb; vec2 r = 1.30 * c - 0.26 + k * (n + mix(0.26, 0.08, weFar) * vec2(D.r, texture2D(uNoise, d1 * 9.7).r) + 0.27 * weFar * vec2(dot(texture2D(uNoise, e * 2.1).rg, vec2(1.0)), dot(texture2D(uNoise, e1 * 2.1).rg, vec2(1.0)))), m = max(r, 0.0); weRel = r.x - r.y;
  return vec4(mix(min(m, 1.2), 1.2 - 1.2 * exp(-0.833 * m * (1.0 + 0.35 * m)), weFar), c, D.b); }
float weGate(float a, float c) { return smoothstep(-0.15, 0.45, 1.3 * c + 0.06 * min(20.0 * c, 1.0) - 0.60 * a); }
float weDeep(float q, float r, float h, float b) { return 1.7 * q * q * (0.55 + 0.9 * r + 0.25 * b) + 2.0 * h * h + 0.30 * h; }
float weOn(float t) { float a = 1.0 - exp(-t); return a * smoothstep(0.015, 0.20, a); }
vec2 weAll(highp vec2 u, vec4 k) { vec4 w = texture2D(uWea, u), b = texture2D(uWea, u, 2.0); float g = weGate(w.a, k.z), d = weFar * smoothstep(0.30, 1.0, k.x), z = mix(w.r, b.r, 0.5 * d);
  return vec2(weDeep(k.x, z, (0.75 * z + 0.45 * b.r) * g, k.w), dot(mix(w.gb, b.gb, 0.45 * weFar) - 0.5, weSun()) * g * (1.0 - 0.6 * d) * (1.0 + 0.1 * weFar) + mix(k.x - k.y, weRel * (0.28 + 0.43 * k.x), weFar)); }   // (how deep the cloud is; how its top leans to the sun)
vec3 weLit(vec2 t, vec3 sun, vec3 sky) { float T = mix(min(t.x / 2.2, 1.0), 1.15 - 1.3 * exp(-t.x / 2.2), weFar);   // (in a deck the thick parts are the white ones)
  return sun * vec3(1.0, 0.99, 0.97) * ((0.02 + 0.20 * clamp(0.46 + 2.0 * t.y, 0.06, 1.1)) * (0.50 + 0.50 * T)) + sky * (0.26 + 0.14 * T); }
uniform highp vec3 uAir, uAmb; uniform highp vec4 uGl;
vec3 waterLit(highp vec3 V, highp vec2 m, float px, float open, float sunny) {
  vec2 r = vec2(dot(m, vec2(0.8, 0.6)), dot(m, vec2(-0.6, 0.8))); float near = smoothstep(36.0, 5.0, px), c = texture2D(uNoise, r / vec2(310.0, 90.0)).b - 0.5, wind = clamp(0.5 + 1.7 * (texture2D(uNoise, m / 2900.0).r - 0.5) + 1.5 * (texture2D(uNoise, r / vec2(1900.0, 430.0)).g - 0.5) + 0.9 * near * c, 0.0, 1.0); wind = mix(0.5, wind, 0.30 + 0.70 * near);   // (from far off the lanes are finer than a dot of the picture: the sun in them came out as brown planks laid across the river)
  float k = 1.0 - clamp(V.y + 0.03 * near * c, 0.015, 1.0), f = 0.02 + mix(0.80, 0.44, wind) * pow(k, mix(4.8, 3.9, wind)), h = 1.0 - clamp(V.y + 0.05 + 0.13 * wind, 0.0, 1.0), s = 0.5 + 0.5 * dot(normalize(vec2(1e-5) - V.xz), normalize(uKey.xz));
  vec3 sky = uAir * mix(vec3(0.34, 0.66, 1.16), vec3(0.88, 1.06, 1.30), h * h * h * h) * (0.66 + 0.62 * s * s) + uSun * vec3(0.30, 0.17, 0.070) * (s * s * s * s * s * k * k * (0.5 + 0.8 * wind)); sky = mix(vec3(0.036, 0.046, 0.028) * (0.30 * uSun + uAmb), sky, open);
  vec3 H = normalize(V + uKey); vec2 q = H.xz / H.y - uGl.xy; float v = 0.004 + 0.020 * wind, g = exp2(-0.72 * dot(q, q) / v) * smoothstep(0.42, 0.72, texture2D(uNoise, r / vec2(46.0, 21.0)).a * near + (0.5 + 0.5 * c) * (1.0 - near) + 0.10);
  // (while the network's evening lies on it the water keeps the sky: a river that goes dark with its land is a black wire across it)
  vec3 c1 = vec3(0.0105, 0.0225, 0.0245) * (uAmb * 0.75 + uSun * (0.30 + 1.1 * uKey.y) * sunny) * (1.0 - f) + sky * f + uSun * mix(vec3(0.46, 0.74, 1.12), vec3(1.0, 0.80, 0.50), near) * (mix(0.085, 0.30, near) * g * sunny * open); return c1 + (1.0 - uNetD.r) * (c1 * 0.9 + uAir * vec3(0.10, 0.15, 0.20));
}

void d3Body(inout Surf s, vec3 L) {
vec3 h = (texture2D(uNoise, vAt.zw).rgb - 0.5) * vBank.w; float o = abs(vRiv.x), d = texture2D(uRiver, vAt.xy).r * vTell.x + h.b * vTell.y + vTell.z; vec2 g = vec2(vWat.a, vVeil.a) + h.rg;
s.sun = 0.0; s.ao = 0.0; vec3 c = (vWat.rgb * (0.99 + 0.50 * h.r) + vGl * exp2(2.4 * h.r - 0.44 - dot(g, g))) * min(vBank.x + d * vBank.y, 1.0);
{ float k = smoothstep(5.85, 5.4, uZ); if (k > 0.0) c = mix(c, waterLit(normalize(vWv.xyz), vWr.xy * 3.6e5, 1.0 / vRiv.z, 1.0, 1.0) * vWv.w, k); } s.glow = mix(vBar, c, mix(1.0, clamp(d, 0.0, 1.0), vRiv.w)) + vVeil.rgb; d += vBank.z * clamp(3.0 * h.g + 0.6, 0.0, 1.0);
d3Hz.y *= mix(clamp(vRiv.y - o * vRiv.z, 0.0, 1.0) * vUv.x, clamp(min(d, 10.0 - o * vUv.y), 0.0, 1.0), vRiv.w) * uWide.w; { vec2 m = abs(vWr.xy * 3.6e5 - vec2(-2600.0, 2300.0)); d3Hz.y *= 1.0 - uBy * smoothstep(17500.0, 14500.0, max(m.x, m.y)); } if (vWr.z > 0.004) d3Hz.y *= 1.0 - vWr.z * smoothstep(0.10, 0.50, weOn(weAll(vWr.xy, weBank(vWr.xy)).x));
}`;
 const LAMP_MOVE=`uniform highp vec4 uOn; void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
${EYE}
vec3 u = normalize(p + vec3(0.0, uOn.x, 0.0)); float mu = dot(u, uKey);
vCol.rgb *= smoothstep(0.02, -0.07, mu + 0.05 * (vKind.y - 0.5)) * smoothstep(0.02, 0.20, dot(u, normalize(e - p))) * uOn.w; p = mix(p, e, 0.010);
}`;
 let U=null,zU=NaN;
 function shared(){
 if(U)return U;const day=FORMS.tex('earth.day'),fine=FORMS.tex('earth.fine.r'),dusk=FORMS.tex('earth.dusk.r'),grain=FORMS.tex('earth.grain.r');grain.wrapT=THREE.RepeatWrapping;for(const t of[day,fine,dusk,grain])t.wrapS=THREE.RepeatWrapping;day.anisotropy=fine.anisotropy=grain.anisotropy=16;
 for(const n of['evening.clouds','evening.cover','evening.land','evening.fine']){const w=FORMS.tex(n);w.wrapS=THREE.RepeatWrapping;if(n==='evening.clouds')w.wrapT=THREE.RepeatWrapping;w.anisotropy=n==='evening.clouds'?4:n==='evening.cover'?1:16;if(n!=='evening.land'){if('colorSpace'in w)w.colorSpace=THREE.NoColorSpace;else w.encoding=THREE.LinearEncoding;}w.needsUpdate=true;}U={uWe:{value:new THREE.Vector4()},uBy:{value:0},uAround:{get value(){return FORMS.has('tex','evening.around')?FORMS.tex('evening.around'):null;}},uByW:{value:0},uWide:{get value(){return FORMS.has('tex','evening.wide')?FORMS.tex('evening.wide'):null;}},uWea:{value:FORMS.tex('evening.clouds')},uCov:{value:FORMS.tex('evening.cover')},uLandC:{value:FORMS.tex('evening.land')},uFineC:{value:FORMS.tex('evening.fine')},uRing:{value:(a=>new THREE.Vector2(a.v0,1/(a.v1-a.v0)))(FORMS.anchor('evening.land'))},uDay:{value:day},uFine:{value:fine},uDusk:{value:dusk},uEs:{value:new THREE.Vector4()},uGr:{value:new THREE.Vector4(0,0,1,1)},uAirR:{value:new THREE.Vector4(.016,1,0,0)},uSun:{value:new THREE.Vector3()},uAmb:{value:new THREE.Vector3()},uAir:{value:new THREE.Vector3()},uGl:{value:new THREE.Vector4(0,0,.03,0)},uHz:{value:new THREE.Vector4(.1,.055,0,1)},uPl:{value:new THREE.Vector4(0,0,1,1)},uSh:{value:new THREE.Vector4(1,1,1,1)},uReach:{value:new THREE.Vector3()},uTi:{value:new THREE.Vector4(0,0,0,0)},uSoft:{value:.35}};U.uDusk.pics=[dusk,grain];U.uLater={value:grain};return U;
 }
 const at=(T,Z)=>{for(let i=1;i<T.length;i++)if(Z>=T[i][0]){const a=T[i-1],b=T[i],f=Math.min(1,Math.max(0,(a[0]-Z)/(a[0]-b[0])));return a[1]+(b[1]-a[1])*f*f*(3-2*f);}return T[T.length-1][1];};
 const SHEEN=[[7.3,.55],[6.4,.5],[5.8,.40],[2,.4]],LAMPS=[[7.3,2.0],[6.4,1.9],[6.0,1.2],[5.72,0]],VEIL=[[7.3,.5],[6.1,.5],[5.4,.6],[4.6,.75],[4.2,.72],[3.4,.62],[2.6,.5]];
 const LIT=[[7.3,1.45],[6.4,2.75],[6.25,2.95],[6.1,2.85],[5.7,3.15],[5.3,2.85],[4.6,2.75],[4.2,2.55],[3.6,2.3],[3.3,2.1],[3,1.95],[2.6,1.95]],SKYLIT=[[6.4,1],[6.1,1.08],[5.7,.95],[5.4,.95],[4.6,1.1],[4.2,1.0],[3.6,1.05],[3.3,1.5],[3,2.1]],
 GOLD=[[6.3,0],[5.6,1]],REDDEN=[[6.36,1],[5.95,.1]],GLOW=[[6.3,34],[5.3,11]],AIR=[[5.4,.10],[4.4,.028]],NEAR=[[5.4,.055],[4.4,.0056]],HAZE=[[5.1,0],[4.2,1]];
 const POOL=[7000,1000,.66],WIDE=[[5.9,330000],[5.0,150000],[4.2,110000]],SHADY=[[6.36,1],[5.9,.999]],SHADE=[1,1,1],EMBER=[[6.2,0],[2.6,0]];
 const FIELDS=[[5.7,.40],[4.9,.42],[4.3,.66],[3.8,.85],[2,.85]],WIDER=[[5.4,0],[4.9,.7],[4.4,.9],[4.15,0]],FINER=[[4.15,0],[3.95,1.0],[3.7,1.0],[2,1.0]],DYE=[[4.2,1],[3.8,.25]],GLINT=[[6.1,0],[5.6,1.5],[3.6,1.5],[3.1,.3],[2.4,0]],RIPPLE=.045,GOLDEN=[[6.25,0],[5.8,3.0],[5.4,1.9],[4.9,.95],[4.4,.75],[3.6,.75],[3.38,0]],WIND=[[5.9,.035],[5.4,.016],[4.9,.012],[4.4,.0045]],BAND=[[6.4,1],[5.9,.2],[5.7,.04]],TILE=5.7;
 const DUSK=[[6.75,0],[6.2,1],[4.6,1],[4.02,0]],DSUN=[2.45,1.64,.90],DSKY=[.40,.90,1.50],DVEIL=[.42,.98,1.70],DAIR=[[6.6,0],[6.0,.12],[5.2,.09],[4.5,.06],[4.0,0]],DWIDE=[[6.3,1100000],[5.7,130000],[5.4,62000],[5.0,28000],[4.5,13000],[4.1,12000]],DSHADY=.42,DPOOL=[-2600,900],DFULL=[[6.6,1],[6.05,1.6],[5.75,.95],[5.0,1],[4.6,.85],[4.4,.68],[4.1,.72]],PATCH=[[5.95,0],[5.55,3.2],[5.0,2.4],[4.6,1.3],[4.3,1.1],[4.03,0]];
 const pale=(v,c,k,s)=>{const g=.3*c.x+.59*c.y+.11*c.z;return v.set((c.x+(g-c.x)*k)*s,(c.y+(g-c.y)*k)*s,(c.z+(g-c.z)*k)*s);};
 let up=null;const _glv=new THREE.Vector3(),bend=(x,h,s)=>{
 if(!up){const d=PL.danube();let k=0;d.forEach((p,i)=>{if(Math.hypot(p[0],p[1])<Math.hypot(d[k][0],d[k][1]))k=i;});up=d.slice(0,k+1).reverse();}
 const l=Math.hypot(s.x,s.z)*h,of=p=>(p[0]*s.z+p[1]*s.x)/l;let i=1;while(i<up.length-1&&of(up[i])>-x)i++;
 const a=up[i-1],b=up[i],u=of(a),v=of(b),f=Math.min(1,Math.max(0,(u+x)/(u-v||1)));return[(a[0]+(b[0]-a[0])*f)/h,-(a[1]+(b[1]-a[1])*f)/h];
 };
 const onPage=()=>false;
 function light(Z){
 if(Z===zU)return;zU=Z;const page=onPage(),eve=page?at(DUSK,Z):0,g=Z<TILE,D=D3.u,k=D.uKeyC.value,y=.3*k.x+.59*k.y+.11*k.z;U.uEs.value.set(1/(Math.max(D.uKey.value.y,0)+.05),at(SHEEN,Z),at(LAMPS,Z)*D.uLamps.value,at(VEIL,Z));
 U.uDusk.value=U.uDusk.pics[g?1:0];U.uSoft.value=g?0:.35;U.uGr.value.set(g?ZF('size_region')/2/13000:0,g?at(FIELDS,Z):0,at(LIT,Z),at(BAND,Z));
 {const n=Z<4.15,s=n?5.3:.37;U.uTi.value.set(.8*s,.6*s,g?at(n?FINER:WIDER,Z):0,at(DYE,Z));}
 {const f=at(GOLD,Z),e=at(EMBER,Z),v=pale(U.uSun.value,k,.56*(1-f),1);v.set(v.x*(1+.26*e),v.y*(1-.13*e),v.z*(1-.34*e));}pale(U.uAmb.value,D.uFillA.value,.22*(1-at(HAZE,Z)),at(SKYLIT,Z));if(eve){const k=at(DFULL,Z),tint=(v,c,k)=>v.set(v.x*(1+(c[0]*k-1)*eve),v.y*(1+(c[1]*k-1)*eve),v.z*(1+(c[2]*k-1)*eve));tint(U.uSun.value,DSUN,k);tint(U.uAmb.value,DSKY,Math.max(k,1));}U.uAir.value.set(.21*(1+(DVEIL[0]-1)*eve),.27*(1+(DVEIL[1]-1)*eve),.37*(1+(DVEIL[2]-1)*eve)).multiplyScalar(y);
 {const f=at(HAZE,Z),m=D.uMed.value,v=U.uAir.value;v.set(v.x+(m.x*1.08-v.x)*f,v.y+(m.y*1.08-v.y)*f,v.z+(m.z*1.08-v.z)*f);const h=Math.pow(10,Z)/2,w=(at(WIDE,Z)+(at(DWIDE,Z)-at(WIDE,Z))*eve)/h;U.uHz.value.set(at(AIR,Z)+(page?at(DAIR,Z):0),at(NEAR,Z),at(REDDEN,Z),at(GLOW,Z));U.uPl.value.set((POOL[0]+(DPOOL[0]-POOL[0])*eve)/h,(POOL[1]+(DPOOL[1]-POOL[1])*eve)/h,1/w,1/w/POOL[2]);
 const left=at(SHADY,Z)*(1+(DSHADY-1)*eve),q=(1-left)/(1-SHADY[1][1]);U.uSh.value.set(...SHADE.map(c=>1+(c-1)*q),left);U.uReach.value.set((h/3500000)**2,(h/8500)**2,page?at(PATCH,Z):0);}
 U.uBy.value=FORMS.has('tex','evening.around')?at([[5.55,0],[5.2,1]],Z):0;U.uByW.value=FORMS.has('tex','evening.wide')?at([[5.45,0],[5.05,1]],Z):0;U.uWe.value.set(at([[6.26,0],[6.02,1],[4.3,1],[3.95,0]],Z),at([[5.5,0],[5.42,1]],Z),at([[4.9,1],[4.2,.75],[3.6,.35],[3.2,0]],Z),at([[4.7,0],[4.2,1]],Z));{const w=U.uGl.value;const flat=!DIVE.xr;w.set(0,0,flat?at(WIND,Z):RIPPLE,at(GLINT,Z)*(flat?at(GOLDEN,Z):1));if(flat&&w.w>0){const e=D.uSeat.value,b=bend(.28,Math.pow(10,Z)/2,e),v=_glv.set(e.x-b[0],e.y,e.z-b[1]).normalize().add(D.uKey.value);w.x=v.x/v.y;w.y=v.z/v.y;}}
 }
 const street=(f,v)=>{const up=Math.max(D3.u.uKey.value.y,0),a=U.uAmb.value,c=U.uSun.value,n=U.uGr.value.z*(up+.04)/(up+.30),to=(i,warm,all)=>1-f*(c[i]*n+1.03*a[i]*warm)/(c[i]*n+1.03*a[i]*all);return v.set(to('x',.13,.93),to('y',.075,1.015),to('z',0,1.16));};
 const level=(Z,v)=>{
 light(Z);const D=D3.u,u=U.uHz.value,s=D.uSeat.value,up=Math.max(D.uKey.value.y,0),air=(1-Math.pow(2,-u.x/(s.y/s.length()+u.y)))*U.uEs.value.w,o=1-air,a=U.uAmb.value,c=U.uSun.value,m=1.03*o,n=o*U.uGr.value.z*(up+.04)/(up+.30),t=Math.min(1,Math.max(0,(Z-3.5)/.5)),k=1-.22*t*t*(3-2*t);
 return v.set((c.x*n+a.x*m*.93)*.44*k,(c.y*n+a.y*m*1.015)*.45*k,(c.z*n+a.z*m*1.16)*.48*k,air);
 };
 const over=(m,whole)=>{m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;if(whole){m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;}return m;};
 const some=(...n)=>{const u=shared(),o={};for(const k of n)o[k]=u[k];return o;};
 const ground=(geo,own)=>D3.mat('dry',{geo,pull:true,move:MOVE,body:LAND_BODY,uniforms:Object.assign({},shared(),own)});
 const river=(geo,own)=>over(D3.mat('dry',{geo,pull:true,side:'both',move:RIVER_MOVE,body:RIVER_BODY,uniforms:Object.assign(some('uEs','uSun','uAmb','uAir','uGl','uHz','uPl','uSh','uReach','uWe','uWea','uCov','uBy'),{uRiver:{value:FORMS.tex('earth.strip.r')}},own)}),true);
 
 const lamps=(geo,own)=>D3.mat('lamp',{geo,pull:true,move:LAMP_MOVE,uniforms:own});
 const air=(geo,own)=>{const m=over(ground(geo,own),true);m.blendDst=THREE.OneFactor;return m;};
 function mesh(set,geo,mat,name,order=0,points){const o=new(points?THREE.Points:THREE.Mesh)(geo,mat),u=ZF(DIVE_LKEY[set.key])/2;o.name=name;o.frustumCulled=false;o.renderOrder=order;const q=dqInv(DIVE.Q[set.key]);o.quaternion.set(q[0],q[1],q[2],q[3]);o.position.set(...dqRot(q,[0,(PL.body.blanketTop-PL.body.Fo[2]-.012)/u,0]));set.group.add(o);set.mats.push(mat);set.prime.push(geo);return o;}
 return{onPage,street,WATER,LIGHT,LAID,ground,air,river,lamps,light,level,mesh,shared,over,some,at,TILE,get up(){return !!U;},forget(){U=null;zU=NaN;}};
})();
SETS.globe=function(K){
 const set=K.newSet('globe'),L=ZL('size_earth'),OFF=5.7,STARS=[[6.9,.9],[6.4,.5],[5.85,0]],RIM=[[7.3,0],[3.3,0]];
 const share=Z=>Math.min(.75,.35*Math.pow(10,7.1-Z)**2);let ball=null,air=null,ring=null;
 return Object.assign(set,{
 L,Lkey:'size_earth',child:diveChild('globe'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 EARTH.shared();yield;const g=FORMS.geo('earth.globe');yield;const a=FORMS.geo('earth.air');ring=FORMS.anchor('earth.air');yield;ball=EARTH.mesh(set,g,EARTH.ground(g),'ground');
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
yield;const REGION_CITY={solid:3.95,from:4.42,hand:4.9,slow:.1,edge:8000,under:1300,fade:[3700,5500]};
SETS.region=function(K){
 const set=K.newSet('region'),L=ZL('size_region'),UNIT=ZF('size_region')/2,STEP=[6.55,6.0,5.5,5.0,4.4,3.0];
 const RIVER=[[6.35,0],[5.8,1]],CLOUD=[[5.4,0],[4.9,1]],SHEET=[[5.5,0],[5.42,1],[4.3,1],[3.95,0]],THIN=[[5.5,1.1e6],[4.4,1.7e5]],LAMP=[[6.75,0],[6.35,1],[5.6,.7],[5.0,.4]];
 const GONE=REGION_CITY.hand-REGION_CITY.slow;REGION_CITY.alone=x=>{REGION_CITY.solid=x?-99:3.95;};let land=null,river=null,R=null,puffs=null,shade=null,lamps=null,ring=null,runs=null;const LV=[];
 const here={river:Z=>Z<6.35&&Z>2.2,puffs:Z=>Z<5.5&&Z>3.95,lamps:Z=>Z<6.75&&Z>4.66,ring:Z=>Z<=GONE&&Z>1.65};
 const level=Z=>{const i=STEP.findIndex(z=>Z>z);return i<0?STEP.length:i;};
 const part=Z=>{const r=R[level(Z)];return[r.start,Z<=GONE?r.hole:r.count];};
 const share=Z=>Math.min(.75,.35*Math.pow(10,6.5-Z)**2),run=Z=>(Z<=REGION_CITY.solid?runs.out:runs.all);
 return Object.assign(set,{
 L,Lkey:'size_region',child:diveChild('region'),files:['earth'],far:null,prime:[],labels:[],
 *build(){
 const G={};for(const k of['land','river','lamps']){G[k]=FORMS.geo('earth.'+k);yield;}const{land:g,river:r,lamps:s}=G;R=FORMS.anchor('earth.land');LV.length=0;
 for(const q of R){const l=new THREE.BufferGeometry();l.name=g.name+' '+LV.length;for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(g.index.array.subarray(q.start,q.start+q.count),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:q.count/3});LV.push(l);set.prime.push(l);}
 yield;land=EARTH.mesh(set,LV[LV.length-1],EARTH.ground(g),'ground');yield;
 const outer=function*(g,I,to=1e9){const A=g.attributes.position,P=A.array,w=A.itemSize,b=g.userData.box,k=REGION_CITY.under/UNIT,at=(i,c)=>b[0][c]+b[1][c]*P[w*i+c]/(A.normalized?65535:1),far=[],near=[];for(let t=0;t<I.length;t+=3){if(t%768===765)yield;const r=Math.hypot(at(I[t],0),at(I[t],2));if(r<to/UNIT)(r>k?far:near).push(I[t],I[t+1],I[t+2]);}return[far,near];};
 {const q=R[level(REGION_CITY.hand-.01)],[far,near]=yield*outer(g,g.index.array.subarray(q.start,q.start+q.count),9500),l=new THREE.BufferGeometry();l.name=g.name+' ring';for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new THREE.BufferAttribute(Uint32Array.from(far.concat(near)),1));l.boundingSphere=g.boundingSphere;l.boundingBox=g.boundingBox;l.userData=Object.assign({},g.userData,{tris:(far.length+near.length)/3,far:far.length,all:far.length+near.length});yield;
 ring=EARTH.mesh(set,l,EARTH.ground(l),'ground',1);ring.material.polygonOffset=true;yield;}
 {const[far,near]=yield*outer(r,r.index.array);r.setIndex(new THREE.BufferAttribute(new r.index.array.constructor(far.concat(near)),1));runs={out:far.length,all:far.length+near.length};}
 {const b=FORMS.anchor('earth.river'),t=FORMS.tex('earth.strip.r');t.anisotropy=8;river=EARTH.mesh(set,r,EARTH.river(r,{uWide:{value:new THREE.Vector4()},uBand:{value:new THREE.Vector4(b.half,b.tall,b.tell,0)},uLift:{value:1},uWind:{value:UNIT/5200}}),'river',2);}
 yield;const p=new THREE.BufferGeometry();for(const k in s.attributes)p.setAttribute(k,s.attributes[k]);p.userData=s.userData;p.boundingSphere=s.boundingSphere;
 lamps=EARTH.mesh(set,p,EARTH.lamps(p,{uOn:{value:new THREE.Vector4(6371000/UNIT,0,0,0)},uDot:{value:new THREE.Vector4()}}),'lamps',9,true);
 yield;puffs=yield*viennaSheet(set,UNIT);
 },
 drawn:Z=>Z>Math.log10(2*REGION_CITY.edge/DIVE.air),
 update(S){
 const Z=S.dz,r=R[level(Z)],px=1/(DIVE_PX*3.859),u=Math.pow(10,Z)/2;EARTH.light(Z);{const l=LV[level(Z)];l.setDrawRange(0,Z<=GONE?r.hole:r.count);land.geometry=l;}if((ring.visible=here.ring(Z))){const q=ring.geometry,d=q.userData;q.setDrawRange(0,Z<=REGION_CITY.solid?d.far:d.all);}{const m=land.material,w=ring.material.polygonOffsetUnits=Math.min(7e4*250/u,19*u);m.polygonOffset=Z<=REGION_CITY.from&&(Z>GONE||Z<2.9);m.polygonOffsetUnits=Z>GONE?w:w+900;}
 if((river.visible=here.river(Z))){river.geometry.setDrawRange(0,run(Z));river.material.uniforms.uWide.value.set(1/UNIT,px,.02,EARTH.at(RIVER,Z));river.material.uniforms.uLift.value=Z>STEP[2]?1:0;}
 for(const o of puffs.list)if((o.visible=here.puffs(Z)))o.material.uniforms.uPuff.value.set(EARTH.at(SHEET,Z),EARTH.at(CLOUD,Z),0,0);
 
 if((lamps.visible=here.lamps(Z))){const m=lamps.material.uniforms;m.uOn.value.w=EARTH.at(LAMP,Z);m.uDot.value.set(Math.max(2.4*px*3.859,210/u),2.4,4.5,.8);}
 },
 load(Z){const f=m=>D3.ops(m.material).f;return!land?[{family:'dry',share:share(Z),over:1.1,ops:130,name:'ground'}]:[{family:'dry',share:share(Z),over:1.1,ops:f(land),name:'ground'},{family:'dry',share:here.river(Z)? .012:0,over:1,ops:f(river),name:'river'},{family:'dry',share:here.puffs(Z)? .06:0,over:1,ops:D3.ops(puffs.mats[0]).f,name:'cloud'},{family:'lamp',share:here.lamps(Z)? .02:0,over:1,ops:f(lamps),name:'lamps'}];},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!land||!set.drawn(Z))return c;c.draws=1;c.tris=part(Z)[1]/3;if(here.ring(Z)){c.draws++;c.tris+=ring.geometry.userData.tris;}if(here.river(Z)){c.draws++;c.tris+=run(Z)/3;}if(here.puffs(Z)){c.glass=Math.max(c.glass,.05);c.draws+=3;c.tris+=puffs.tris;}if(here.lamps(Z)){c.draws++;c.points=lamps.geometry.attributes.position.count;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains:(p,r=0)=>set.sdf(p)+r<=1e-12,
 cover(Z,view=1){const F=dqRot(DIVE.Q.region,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*Math.pow(10,L-Z),4.281e6/UNIT*Math.pow(10,L-Z),view);},
 });
};
yield;const WATER_LIT = "uniform highp vec3 uAir, uAmb; uniform highp vec4 uGl;\nvec3 waterLit(highp vec3 V, highp vec2 m, float px, float open, float sunny) {\n  vec2 r = vec2(dot(m, vec2(0.8, 0.6)), dot(m, vec2(-0.6, 0.8))); float near = smoothstep(36.0, 5.0, px), c = texture2D(uNoise, r / vec2(310.0, 90.0)).b - 0.5, wind = clamp(0.5 + 1.7 * (texture2D(uNoise, m / 2900.0).r - 0.5) + 1.5 * (texture2D(uNoise, r / vec2(1900.0, 430.0)).g - 0.5) + 0.9 * near * c, 0.0, 1.0); wind = mix(0.5, wind, 0.30 + 0.70 * near);   // (from far off the lanes are finer than a dot of the picture: the sun in them came out as brown planks laid across the river)\n  float k = 1.0 - clamp(V.y + 0.03 * near * c, 0.015, 1.0), f = 0.02 + mix(0.80, 0.44, wind) * pow(k, mix(4.8, 3.9, wind)), h = 1.0 - clamp(V.y + 0.05 + 0.13 * wind, 0.0, 1.0), s = 0.5 + 0.5 * dot(normalize(vec2(1e-5) - V.xz), normalize(uKey.xz));\n  vec3 sky = uAir * mix(vec3(0.34, 0.66, 1.16), vec3(0.88, 1.06, 1.30), h * h * h * h) * (0.66 + 0.62 * s * s) + uSun * vec3(0.30, 0.17, 0.070) * (s * s * s * s * s * k * k * (0.5 + 0.8 * wind)); sky = mix(vec3(0.036, 0.046, 0.028) * (0.30 * uSun + uAmb), sky, open);\n  vec3 H = normalize(V + uKey); vec2 q = H.xz / H.y - uGl.xy; float v = 0.004 + 0.020 * wind, g = exp2(-0.72 * dot(q, q) / v) * smoothstep(0.42, 0.72, texture2D(uNoise, r / vec2(46.0, 21.0)).a * near + (0.5 + 0.5 * c) * (1.0 - near) + 0.10);\n  // (while the network's evening lies on it the water keeps the sky: a river that goes dark with its land is a black wire across it)\n  vec3 c1 = vec3(0.0105, 0.0225, 0.0245) * (uAmb * 0.75 + uSun * (0.30 + 1.1 * uKey.y) * sunny) * (1.0 - f) + sky * f + uSun * mix(vec3(0.46, 0.74, 1.12), vec3(1.0, 0.80, 0.50), near) * (mix(0.085, 0.30, near) * g * sunny * open); return c1 + (1.0 - uNetD.r) * (c1 * 0.9 + uAir * vec3(0.10, 0.15, 0.20));\n}\n";
yield;const CITY_U=15000,CITY_UP=[4.0,3.5],cityBorn=Z=>{const t=Math.min(1,Math.max(0,(Z-CITY_UP[0])/(CITY_UP[1]-CITY_UP[0])));return t*t*(3-2*t);};
const cityUnder=(m,Z)=>{const h=Z<=CITY_UP[0]?12*(1-cityBorn(Z)):0;m.polygonOffset=h>0;m.polygonOffsetUnits=14e4*h/Math.pow(10,Z);};
yield;const TOWN=(()=>{
 const TH=128,RV=16,R1=2600,DENSE=.4,FACE=227*Math.PI/180,{PI,sin,cos,floor,hypot,atan2,log,min,max}=Math;let edge=null,E=null,N=null;
 const r0=b=>{const d=((b*180/PI)%360+360)%360,i=floor(d),f=d-i;return(edge[i%360]*(1-f)+edge[(i+1)%360]*f)/10;};
 const bearing=u=>{const a=(u-.5)*2*PI;let x=a;for(let i=0;i<30;i++)x-=(x+DENSE*sin(x)-a)/(1+DENSE*cos(x));return x+FACE;};
 function net(){if(E)return;edge=FORMS.table('town.edge');E=new Float64Array((TH+1)*(RV+1));N=new Float64Array(E.length);for(let i=0;i<=TH;i++){const b=bearing(i/TH),a=r0(b);for(let j=0;j<=RV;j++){const r=a*Math.pow(R1/a,j/RV),k=j*(TH+1)+i;E[k]=r*sin(b);N[k]=r*cos(b);}}}
 function at(e,n,o){
 let x=(atan2(e,n)-FACE+PI)%(2*PI);if(x<0)x+=2*PI;x-=PI;const b=x+FACE,a=r0(b);let i=min(TH-1,max(0,floor((.5+(x+DENSE*sin(x))/2/PI)*TH))),j=min(RV-1,max(0,floor(log(hypot(e,n)/a)/log(R1/a)*RV))),f=0,g=0;
 for(let q=0;q<6;q++){
 const A=j*(TH+1)+i,B=A+1,C=A+TH+1,D=C+1,two=(O,P,Q)=>{const px=E[P]-E[O],py=N[P]-N[O],qx=E[Q]-E[O],qy=N[Q]-N[O],w=px*qy-py*qx,X=e-E[O],Y=n-N[O];f=(X*qy-Y*qx)/w;g=(px*Y-py*X)/w;};
 two(A,B,C);if(f+g>1){two(D,C,B);f=1-f;g=1-g;}
 const s=f<0?-1:f>1?1:0,t=g<0?-1:g>1?1:0,I=min(TH-1,max(0,i+s)),J=min(RV-1,max(0,j+t));if(I===i&&J===j)break;i=I;j=J;
 }
 o[0]=(i+f)/TH;o[1]=(j+g)/RV;return o;
 }
 function*ground(){
 net();yield;const w=TH+1,n=w*(RV+1),P=new Float32Array(3*n),U=new Float32Array(2*n),J=new Float32Array(4*n),R=new Uint8Array(4*n),I=[],a=[0,0],b=[0,0];
 for(let j=0;j<=RV;j++,yield)for(let i=0;i<w;i++){const k=j*w+i,e=E[k],m=N[k];P[3*k]=e/CITY_U;P[3*k+2]=-m/CITY_U;U[2*k]=i/TH;U[2*k+1]=j/RV;const s=i>TH/2?-9:9,l=hypot(e,m),x=e/l,y=m/l,d=j<RV?9:-9;
 at(e+y*s,m-x*s,a);at(e+x*d,m+y*d,b);const tu=(a[0]-i/TH)/s,tv=(a[1]-j/RV)/s,ru=(b[0]-i/TH)/d,rv=(b[1]-j/RV)/d;J[4*k]=tu*y+ru*x;J[4*k+1]=-tu*x+ru*y;J[4*k+2]=tv*y+rv*x;J[4*k+3]=-tv*x+rv*y;R[4*k+1]=j?0:255;R[4*k+2]=j===RV?255:j===RV-1?0:0;}
 for(let j=0;j<RV;j++)for(let i=0;i<TH;i++){const A=j*w+i,B=A+1,C=A+w,D=C+1;I.push(A,B,C,D,C,B);}
 yield;return yield*made('town ground',P,U,R,{aJ:[J,4]},I);
 }
 const REAL=[-632,688,1640,1366.667];
 function*core(){
 net();yield;const Q=6,w=TH+1,n=w*Q+1,P=new Float32Array(3*n),U=new Float32Array(2*n),R=Uint8Array.from({length:4*n},(_,i)=>(i%4?0:255)),J=new Float32Array(4*n),I=[],put=(k,e,m)=>{P[3*k]=e/CITY_U;P[3*k+2]=-m/CITY_U;U[2*k]=(e-REAL[0])/REAL[2];U[2*k+1]=(REAL[1]-m)/REAL[3];};
 put(n-1,0,0);for(let j=0;j<Q;j++)for(let i=0;i<w;i++){const s=(j+1)/Q,k=j*w+i;put(k,E[i]*s,N[i]*s);if(i<TH){if(j){const A=k-w;I.push(A,A+1,k,k+1,k,A+1);}else I.push(n-1,k+1,k);}}
 yield;return yield*made('town core',P,U,R,{aJ:[J,4]},I);
 }
 function*as(Kind,a,f){const n=a.length,o=new Kind(n);for(let i=0;i<n;){const m=min(n,i+6000);if(f)for(;i<m;i++)o[i]=f(a[i]);else for(;i<m;i++)o[i]=a[i];if(i<n)yield;}return o;}
 function*made(name,P,U,K,more,I){const g=new THREE.BufferGeometry(),n=P.length/3;g.name=name;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aUv',new THREE.BufferAttribute(yield*as(Uint16Array,U,v=>Math.round(65535*min(1,max(0,v)))),2,true));g.setAttribute('aKind',new THREE.BufferAttribute(K,4,true));for(const k in more)g.setAttribute(k,new THREE.BufferAttribute(more[k][0],more[k][1],!!more[k][2]));
 yield;g.setIndex(new THREE.BufferAttribute(yield*as(n>65535?Uint32Array:Uint16Array,I),1));yield;g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:I.length/3};let r=0;const c=[0,0];for(let q=0;q<2;q++){let lo=1e9,hi=-1e9;for(let i=2*q;i<3*n;i+=3){lo=min(lo,P[i]);hi=max(hi,P[i]);}c[q]=(lo+hi)/2;r=hypot(r,(hi-lo)/2);}g.boundingSphere=new THREE.Sphere(new THREE.Vector3(c[0],0,c[1]),r+90/CITY_U);return g;}
 let T=null;const walk=function*(){const t={};for(const k of['P','R','F','X','W','cuts','towers','rings'])t[k]=FORMS.table('town.'+k);let r=0,f=0,x=0,w=0;const S=t.start=[];for(let p=0;p*5<t.P.length;p++){if(p%256===255)yield;S.push([r,f,x,w]);const tree=t.P[5*p+4]>=32;for(let k=t.P[5*p+2];k--;r++){const n=t.R[2*r+1];x+=2*n;if(!tree&&!t.R[2*r])w+=3*n;}for(let k=t.P[5*p+3];k--;)f+=1+t.F[f];}S.push([r,f,x,w]);T=t;};
 const lists=()=>{if(!T)for(const g=walk();!g.next().done;);return T;};
 const FAIR=[[.40,.050,.032],[.48,.46,.43],[.050,.22,.25],[.62,.38,.050],[.50,.44,.32],[.060,.12,.34],[.32,.040,.09],[.44,.42,.38],[.11,.27,.10],[.52,.17,.035]];
 const PLASTER=[[.66,.57,.42],[.60,.54,.44],[.70,.64,.52],[.62,.50,.34],[.56,.53,.48],[.68,.60,.47],[.58,.47,.38],[.64,.62,.57]];
 function*houses(runs,park){
 net();const t=lists(),P=[],U=[],A=[],C=[],N=[],B=[],each=[],uv=[0,0];let turn=0,had=0;
 const corner=(e,n,y,along,h,sh,kind,c,nx,nn)=>{P.push(e/CITY_U,y/CITY_U,-n/CITY_U);if(park){uv[0]=(e-REAL[0])/REAL[2];uv[1]=(REAL[1]-n)/REAL[3];}else at(e,n,uv);U.push(uv[0],uv[1]);A.push(along,h,sh,kind);C.push(c[0],c[1],c[2]);N.push(nx,nn);return P.length/3-1;};
 for(const[from,to]of runs)for(let p=from;p<to;p++){
 if(++turn%24===0||P.length>had+900){had=P.length;yield;}let[r,f,x,w]=t.start[p];const eave=t.P[5*p]/10,ridge=t.P[5*p+1]/10,nr=t.P[5*p+2],nf=t.P[5*p+3],kt=t.P[5*p+4],k=.86+.26*((kt*7919%32)/31),tint=PLASTER[kt%8].map(v=>v*k),R=[],top=eave,F=[],I=[];if(kt>=32)continue;let fair=0;each.push([ridge,F,I]);
 for(let q=0;q<nr;q++,r++){const kind=t.R[2*r],n=t.R[2*r+1],L=[];let e=0,m=0;for(let i=0;i<n;i++,x+=2){e+=t.X[x];m+=t.X[x+1];L.push(new THREE.Vector2(e/10,m/10));}
 if(park&&!q&&L[0].x>40&&L[0].x<900&&L[0].y>-70&&L[0].y<340&&ridge<16&&hypot(L[0].x-80,L[0].y-190)>60)fair=1+floor(Math.abs(sin(L[0].x*12.9898+L[0].y*78.233)*43758.5453)%1*FAIR.length);L.first=P.length/3;for(const v of L)corner(v.x,v.y,kind?ridge:top,fair?1:0,0,0,0,fair?FAIR[fair-1]:tint,0,0);R.push(L);
 if(kind)continue;let s=0;for(let i=0;i<n;i++,w+=3){const a=L[i],b=L[(i+1)%n],l=hypot(b.x-a.x,b.y-a.y);if(t.W[w]){const nx=(b.y-a.y)/l,nn=-(b.x-a.x)/l,h0=t.W[w+1]===255?999:t.W[w+1]/2,h1=t.W[w+2]===255?999:t.W[w+2]/2,q0=corner(a.x,a.y,-2,s,-2,h0,1,tint,nx,nn);corner(b.x,b.y,-2,s+l,-2,h1,1,tint,nx,nn);corner(b.x,b.y,eave,s+l,eave,h1,1,tint,nx,nn);corner(a.x,a.y,eave,s,eave,h0,1,tint,nx,nn);(t.W[w]===1?F:B).push(q0,q0+1,q0+2,q0,q0+2,q0+3);}s+=l;}}
 for(let q=0;q<nf;q++){const n=t.F[f++],S=[];for(let i=0;i<n;i++)S.push(R[t.F[f++]]);const all=[].concat(...S.map(L=>L.map((v,i)=>L.first+i)));let up=0;{const L=S[0];for(let i=0,j=L.length-1;i<L.length;j=i++)up+=L[j].x*L[i].y-L[i].x*L[j].y;}
 for(const c of THREE.ShapeUtils.triangulateShape(S[0],S.slice(1))){const[a,b,d]=c.map(i=>all[i]),z=(P[3*b]-P[3*a])*(P[3*d+2]-P[3*a+2])-(P[3*b+2]-P[3*a+2])*(P[3*d]-P[3*a]);if(z<0)I.push(a,b,d);else I.push(a,d,b);}void up;}
 }
 yield;each.sort((a,b)=>b[0]-a[0]);yield;const all=[],steps=[];had=0;for(const[h,F,I]of each){for(const i of F)all.push(i);for(const i of I)all.push(i);steps.push(h,all.length);if(all.length>had+6000){had=all.length;yield;}}yield;const g=yield*whole('town houses',P,U,A,C,N,all,B);g.userData.steps=steps;return g;
 }
 function*trees(){
 const t=lists(),o=[];let turn=0;const h=(a,b)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s);};
 for(let p=0;p*5<t.P.length;p++){
 if(t.P[5*p+4]<32)continue;let[r,,x]=t.start[p];const n=t.R[2*r+1],L=[];let e=0,m=0,a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<n;i++,x+=2){e+=t.X[x];m+=t.X[x+1];L.push([e/10,m/10]);a=min(a,e/10);b=max(b,e/10);c=min(c,m/10);d=max(d,m/10);}
 const high=max(7,t.P[5*p+1]/10),S=9.5,deep=(e,m)=>{let q=1e9,s=false;for(let i=0,j=n-1;i<n;j=i++){const[x0,y0]=L[i],[x1,y1]=L[j],u=x1-x0,v=y1-y0,k=min(1,max(0,((e-x0)*u+(m-y0)*v)/(u*u+v*v+1e-9)));q=min(q,hypot(e-x0-k*u,m-y0-k*v));if((y0>m)!==(y1>m)&&e<u*(m-y0)/v+x0)s=!s;}return s?q:-q;};let had=0;
 for(let j=floor(c/S);j*S<d;j++)for(let i=floor(a/S);i*S<b;i++){if((turn+=n+20)>1600){turn=0;yield;}const e=(i+.5+.7*(h(i,j)-.5))*S,m=(j+.5+.7*(h(j,i+7)-.5))*S;if(deep(e,m)>2.4){o.push([e,m,high*(.72+.5*h(i+3,j))]);had++;}}
 if(!had){let e=0,m=0;for(const q of L){e+=q[0]/n;m+=q[1]/n;}if(deep(e,m)>.5)o.push([e,m,high*.85]);}
 }
 return o;
 }
 function*towers(){
 net();const t=lists(),P=[],U=[],A=[],C=[],N=[],I=[],uv=[0,0];let k=0;
 for(const m of t.towers){yield;const L=[];for(let i=0;i<m;i++,k+=4)L.push([0,1,2,3].map(q=>t.rings[k+q]/10));const top=L[m-1][0],slim=L[0][1]<9,c=slim?[.40,.37,.32]:[.36,.40,.36],b=P.length/3;at(L[0][2],L[0][3],uv);
 L.forEach(([y,r,e,n])=>{for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;P.push((e+r*1.05*cos(a))/CITY_U,y/CITY_U,-(n+r*1.05*sin(a))/CITY_U);U.push(uv[0],uv[1]);A.push(0,y,0,2);C.push(...c);N.push(cos(a),sin(a));}});
 for(let j=0;j+1<m;j++)for(let i=0;i<6;i++){const a=b+6*j+i,d=b+6*j+(i+1)%6;I.push(a,d,d+6,a,d+6,a+6);}void top;}
 yield;return yield*whole('town towers',P,U,A,C,N,I,[]);
 }
 function*whole(name,P,U,A,C,N,I,back){const n=P.length/3,K=new Uint8Array(4*n),H=new Int8Array(2*n),c=new Uint8Array(4*n);for(let i=0;i<n;i++){if(i%1500===1499)yield;H[2*i]=Math.round(127*N[2*i]);H[2*i+1]=Math.round(127*N[2*i+1]);for(let q=0;q<3;q++)c[4*i+q]=Math.round(255*Math.sqrt(C[3*i+q]));}
 yield;const p=yield*as(Float32Array,P);yield;const a=yield*as(Float32Array,A);yield;const g=yield*made(name,p,U,K,{aW:[a,4],aNo:[H,2,true],aCol:[c,4,true]},I.concat(back));g.userData.front=I.length;return g;}
 return{ground,core,houses,towers,trees,lists,walk,REAL,drop(){T=null;}};
})();
yield;const TOWN_LAND=EARTH.WATER+`uniform sampler2D uHigh; varying highp vec3 vAir, vHaze; uniform highp vec4 uGr; uniform highp vec3 uDusk; uniform highp float uFar;
float cityLift(inout vec3 p) {
vec3 m = p * 15000.0; m.y += texture2D(uHigh, m.xz / 16500.0 + 0.5).r * 400.0 - dot(m.xz, m.xz) / 12742000.0; p = m / 15000.0;
return distance((uDraw * vec4(p, 1.0)).xyz, uSeat) * exp2(3.3219281 * uZ) / 2856.0;
}

vec4 cityLand(vec3 p, float own, out float so) {
mat3 B = mat3(uDraw); vec3 n = vec3(0.0, 1.0, 0.0), E = (uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p, V = normalize(E);
${EARTH.LIGHT} ${EARTH.LAID} float r = max(own, uFar); vAir = mix(uDusk, (0.25 * lSun + lAmb) * uTown3, r); vHaze = lOver * r; so = 1.0 - r;
float f = r * (1.0 - exp(-max(length(E) * length(B[0]) * exp2(3.3219281 * uZ) * 0.5 * (1.0 - exp(-exp2(3.3219281 * uZ - 12.5508))) / exp2(3.3219281 * uZ - 12.5508) - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ);
vAir *= 1.0 - f; o *= 1.0 - f; vHaze = vHaze * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f; return vec4(V, o);
}
`.replace('uniform highp float uFar;','uniform highp float uFar; uniform highp vec3 uTown3;');
yield;const TOWN_GMOVE=TOWN_LAND+`attribute highp vec4 aJ; varying highp vec4 vRag, vWat, vBnk; varying highp vec3 vQuay, vMet; uniform highp float uWhole;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float so, w = cityLift(p), r = vKind.y; vec4 V = cityLand(p, 1.0, so); vBake.x = so;
vRag = vec4(1.3 - 2.3 * r - 1.25 * r * (1.0 - r), 5.0 * r * (1.0 - r), (1.0 - aKind.z) * uWhole, w); if (aJ.x == 0.0 && aJ.y == 0.0) vRag.xy = vec2(1.0, 0.0);
vec2 e = -V.xz / max(V.y, 0.12) * 6.5 * (1.0 - smoothstep(2.6, 4.5, w)); vQuay = vec3(aJ.x * e.x - aJ.y * e.y, aJ.z * e.x - aJ.w * e.y, 0.0); vQuay.z = step(1e-7, dot(vQuay.xy, vQuay.xy));

float far = 1.0 - smoothstep(2.5, 9.0, w); vec2 o = -V.xz / max(V.y, 0.12) * clamp(0.8 * w, 11.0, 24.0) * far, z = normalize(uKey.xz) * clamp(1.1 * w, 26.0, 44.0) * far; vBnk = vec4(aJ.x * o.x - aJ.y * o.y, aJ.z * o.x - aJ.w * o.y, aJ.x * z.x - aJ.y * z.y, aJ.z * z.x - aJ.w * z.y);
vWat = vec4((uEyeC - uDraw[3].xyz) * mat3(uDraw) / dot(uDraw[0].xyz, uDraw[0].xyz) - p, V.w); vMet = vec3(p.xz * 15000.0, w);
}`;
yield;const TOWN_GROUND=`varying highp vec3 vAir, vHaze, vQuay, vMet; varying highp vec4 vRag, vWat, vBnk; uniform sampler2D uPic; uniform highp vec3 uSun;
${WATER_LIT}
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uPic, vUv); float z = 0.30 * smoothstep(1.2, 4.5, vMet.z), k = smoothstep(0.38 - z, 0.62 + z, c.a) * (1.0 - step(0.5, vKind.x)), g = vRag.x;

vec3 wet = vec3(0.0);
if (k > 0.002) {
float b = 1.0; vec3 own = c.rgb; if (vQuay.z > 0.5) { vec4 d = texture2D(uPic, vUv + vQuay.xy); b = smoothstep(0.38 - z, 0.62 + z, d.a); own = mix(own, d.rgb, b); }
float open = smoothstep(0.20, 0.62, texture2D(uPic, vUv + vBnk.xy).a), sunny = smoothstep(0.20, 0.62, texture2D(uPic, vUv + vBnk.zw).a) * clamp(own.g * 34.0, 0.45, 1.0);
wet = waterLit(normalize(vWat.xyz), vMet.xy, vMet.z, open, sunny) * vWat.w + vHaze;
wet = mix(vec3(0.098, 0.088, 0.070) * (vAir + vBake.x * 0.8) + vHaze, wet, b);

{ vec4 q = texture2D(uPic, vUv, 3.5); wet = mix(wet, q.rgb * 0.8 * vAir + vHaze, smoothstep(1.0, 2.2, vMet.z) * smoothstep(0.75, 0.45, q.a)); }
}
if (vRag.y > 0.004) g += vRag.y * texture2D(uNoise, L.xz * 210.0).b;
s.sun = 1.0; s.ao = 1.0; s.glow = mix(c.rgb * vAir + vHaze, wet, k); s.alb = c.rgb * (vBake.x * (1.0 - k)); d3Hz.y *= clamp(g, 0.0, 1.0) * vRag.z;
}
`;
yield;const TOWN_MOVE=TOWN_LAND+`attribute highp vec4 aW; attribute highp vec2 aNo; varying highp vec4 vW; varying highp vec3 vSunny, vShady; uniform highp float uRise;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
p.y *= uRise; float so, w = cityLift(p); cityLand(p, 1.0, so); vBake.x = so; vW = aW; n = vec3(0.0, 1.0, 0.0); vKind = vec4(w, smoothstep(1.5, 0.5, w), 0.0, 0.0);
if (aW.w > 0.5) { float t = clamp(-0.927 * aNo.x + (aW.w > 1.5 ? 0.12 : 0.0), 0.0, 1.0); vSunny = vCol.rgb * vec3(1.92, 1.72, 1.24) * (0.47 * t); vShady = vCol.rgb * (vec3(0.226, 0.348, 0.576) * 0.34 + vec3(0.040, 0.032, 0.023)); }
else { vSunny = vShady = vec3(0.0); }
}`;
yield;const TOWN_BODY=`varying highp vec3 vAir, vHaze, vSunny, vShady; varying highp vec4 vW; uniform sampler2D uPic;
void d3Body(inout Surf s, vec3 L) {
vec3 c = texture2D(uPic, vUv).rgb; float near = smoothstep(0.75, 0.25, vKind.x);

if (vW.w < 0.5 && near > 0.0) {
vec3 n = normalize(cross(dFdx(L), dFdy(L))); n *= sign(n.y); vec2 m = L.xz * 15000.0; float k = fract(vCol.r * 91.0 + vCol.b * 37.0), up = 1.0 - n.y, row = 0.5 + 0.5 * sin(17.0 * L.y * 15000.0), y = dot(texture2D(uPic, vUv, 2.0).rgb, vec3(0.3, 0.6, 0.1)); vec4 h = texture2D(uNoise, m / 9.0), H = texture2D(uNoise, m / 57.0);
vec3 t = up > 0.03 ? mix(vec3(0.200, 0.098, 0.066), vec3(0.150, 0.128, 0.112), step(0.62, k)) * (0.80 + 0.40 * h.r) * (1.0 - 0.12 * row * smoothstep(0.25, 0.08, vKind.x)) : vec3(0.165, 0.158, 0.146) * (0.90 + 0.2 * h.r);
t *= (vec3(2.06, 1.75, 1.13) * max(dot(n, vec3(-0.927, 0.375, 0.0)), 0.0) + vec3(0.226, 0.348, 0.576) * n.y) * (0.72 + 0.55 * H.g) * clamp(y / 0.13, 0.7, 1.15); c = mix(c, 0.82 * t, near);
}
if (vW.w < 0.5 && vW.x > 0.5) { vec3 n = normalize(cross(dFdx(L), dFdy(L))); n *= sign(n.y); c = mix(c, vCol.rgb * (0.58 + 0.30 * texture2D(uNoise, L.xz * 4000.0).r) * (vec3(1.92, 1.72, 1.24) * max(dot(n, vec3(-0.927, 0.375, 0.0)), 0.0) + vec3(0.226, 0.348, 0.576) * n.y) * clamp(0.35 + dot(c, vec3(0.3, 0.6, 0.1)) / 0.16, 0.5, 1.1), 0.86 * smoothstep(5.0, 1.5, vKind.x)); }
if (vW.w > 0.5) {
float h = vW.y, soft = 1.2 + vKind.x, low = clamp(h / 16.0, 0.0, 1.0); vec3 a = vSunny * clamp(0.5 + (h - vW.z) / (2.0 * soft), 0.0, 1.0) + vShady * (vW.w > 1.5 ? 1.7 : 0.35 + 0.85 * low);
if (vW.w < 1.5) {
vec2 f = abs(fract(vec2(vW.x / 3.2, (h - 0.7) / 3.9)) - vec2(0.5, 0.55)); float e = 0.5 * vKind.x, pane = clamp((0.20 - f.x) * 3.2 / (e + 0.05) + 0.5, 0.0, 1.0) * clamp((0.27 - f.y) * 3.9 / (e + 0.05) + 0.5, 0.0, 1.0);
a = mix(a * 0.80, mix(a, vec3(0.055, 0.066, 0.085), 0.80 * pane), vKind.y); a *= h < 4.2 ? 0.78 : 1.0;
}
c = a;
}
s.sun = 1.0; s.ao = 1.0; s.glow = c * vAir + vHaze; s.alb = c * vBake.x;
}
`;
SETS.city=function(K){
 const set=K.newSet('city'),Lkey=DIVE_LKEY.city,L=ZL(Lkey),U=ZF(Lkey)/2,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},P=[],zAt=r=>Math.log10(2*r/DIVE.air),HAND=REGION_CITY.from,high={value:null};
 const heights=function*(){const n=96,d=new Uint8Array(4*n*n);for(let j=0;j<n;j++,yield)for(let i=0;i<n;i++){const e=((i+.5)/n-.5)*16500,s=((j+.5)/n-.5)*16500;d[4*(j*n+i)]=Math.max(0,Math.min(255,Math.round(255*PL.ground(e,-s)/400)));d[4*(j*n+i)+3]=255;}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;t.name='city heights';return t;};
 function add(name,geo,mat,o){const m=new THREE.Mesh(geo,mat),f=diveRotP([PL.body.Fo[0],PL.body.Fo[1],0]);m.name=name;m.position.set(-f[0]/U,(diveFoot()+(o.up||0))/U,-f[2]/U);m.visible=false;m.renderOrder=o.order||0;m.frustumCulled=!!o.cull;set.group.add(m);set.mats.push(mat);set.prime.push(geo);P.push(Object.assign({name,mesh:m,mat,geo},o));}
 const uDusk={value:new THREE.Vector3()},uFar={value:0},uTown3={value:new THREE.Vector3(1,1,1)},uWhole={value:1},uCore={value:1},uRise={value:1};
 function light(Z){EARTH.light(Z);const c=D3.u.uKeyC.value,h=.8+.5*sm(3.5,4.1,Z);uFar.value=sm(2.95,3.45,Z);uDusk.value.set((.06*c.x+.11)*h,(.06*c.y+.095)*h,(.06*c.z+.06)*h);uTown3.value.set(1,1,1);uWhole.value=Math.min(1,Math.max(0,(HAND-Z)/(HAND-REGION_CITY.solid)));uCore.value=uWhole.value*sm(2.90,3.10,Z);uRise.value=Math.max(.02,cityBorn(Z));}
 const LOW=[[1.3,30],[1.6,20],[1.95,0],[2.2,0],[2.6,-2]],seen=(S,Z)=>{let i=0;while(i<LOW.length-2&&Z>LOW[i+1][0])i++;const[a,b]=[LOW[i],LOW[i+1]],h=a[1]+(b[1]-a[1])*Math.min(1,Math.max(0,(Z-a[0])/(b[0]-a[0])));let lo=0,hi=S.length/2;while(lo<hi){const m=lo+hi>>1;if(S[2*m]>=h)lo=m+1;else hi=m;}return lo?S[2*lo-1]:0;};
 const disc=(r,Z)=>Math.min(1,.063*Math.pow(2*r/Math.pow(10,Z),2)),lay=[];
 const stuff=(geo,ground,pic)=>D3.mat('dry',{geo,pull:true,move:ground?TOWN_GMOVE:TOWN_MOVE,body:ground?TOWN_GROUND:TOWN_BODY,uniforms:Object.assign({uHigh:high,uDusk,uFar,uTown3,uPic:{value:FORMS.tex(pic)}},EARTH.some('uSun','uAmb','uAir','uEs','uGr','uGl','uHz','uPl','uSh','uReach'),ground?{uWhole:pic==='park.real'?uCore:uWhole}:{uRise})});
 const laid=(geo,pic)=>{const m=EARTH.over(stuff(geo,true,pic));m.depthWrite=true;lay.push(m);return m;},here=(p,Z)=>Z<=p.from&&Z>p.to,count=p=>Math.min(p.geo.drawRange.count,p.geo.index.count);
 const built=function*(){
 high.value=yield*heights();yield;for(const k of['town.round','park.real']){const t=FORMS.tex(k);t.anisotropy=4;if(k==='town.round'){t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;}}
 for(const k of['P','R','F','X','W','cuts','towers','rings']){FORMS.table('town.'+k);yield;}yield*TOWN.walk();yield;
 {const g=yield*TOWN.core();yield;add('ground',g,laid(g,'park.real'),{up:1.2,from:HAND,to:2.90,order:8,share:Z=>.5*disc(600,Z)});yield;}
 {const g=yield*TOWN.ground();yield;add('ground',g,laid(g,'town.round'),{up:.8,from:HAND,to:zAt(2300),order:8,share:Z=>.5*disc(2600,Z)});yield;}
 const c=TOWN.lists().cuts;const D=new Map();for(let i=0;i+3<c.length;i+=3){const park=c[i]===6,far=c[i+1],n=park?'park':(c[i]===3||c[i]===4?c[i]:far?'rest':c[i]===5?5:'east')+' '+far;if(!D.has(n))D.set(n,{park,far,runs:[]});D.get(n).runs.push([c[i+2],c[i+5]]);}
 for(const[n,{park,far,runs}]of D){const g=yield*TOWN.houses(runs,park);yield;add('houses '+n,g,stuff(g,false,park?'park.real':'town.round'),{from:CITY_UP[0],to:far?2.2:1.2,cull:true,share:.05,over:1.2});yield;}
 {const g=yield*TOWN.towers();yield;add('towers',g,stuff(g,false,'town.round'),{from:CITY_UP[0],to:1.0,share:.01});yield;}TOWN.drop();
 };
 return Object.assign(set,{
 L,Lkey,child:diveChild('city'),files:[],far:'town.round',prime:[],labels:[],
 build(){P.length=0;return built();},
 drawn:Z=>Z<=HAND&&Z>zAt(480),
 update(S){const Z=S.dz;light(Z);for(const p of P){if(!(p.mesh.visible=here(p,Z)))continue;const u=p.geo.userData;if(u.front)p.geo.setDrawRange(0,DIVE.xr?u.steps?seen(u.steps,Z):u.front:Infinity);}for(const m of lay)cityUnder(m,Z);},
 load(Z){return P.filter(p=>here(p,Z)).map(p=>({family:p.mat.userData.d3.family,share:typeof p.share==='function'?p.share(Z):p.share,over:p.over||1.05,ops:D3.ops(p.mat).f,name:p.name}));},
 counts(Z){const c={draws:0,tris:0,points:0,segs:0,glass:0,models:[]};if(!set.drawn(Z))return c;for(const p of P)if(here(p,Z)){c.draws++;c.tris+=count(p)/3;}return c;},
 sdf:p=>Math.hypot(p[0],p[1],p[2])-1,contains(p,r=0){return set.sdf(p)+r<=1e-12;},
 cover(Z,view=1){const s=Math.pow(10,L-Z),F=dqRot(DIVE.Q.city,set.F||[0,0,0]);return diveDiscCover(Math.hypot(F[0],F[2])*s,s,view);},
 });
};
yield;const WEATHER_IN = "uniform sampler2D uCov; float weFar = 0.0, weRel = 0.0; float weCover(highp vec2 m) { highp vec2 g = m / 1.4e6; return texture2D(uCov, 0.5 + g / (1.0 + abs(g))).r; }\nvec2 weSun() { return uKey.xz / max(length(uKey.xz), 0.01); }\nvec4 weBank(highp vec2 u) { vec2 A = texture2D(uNoise, vec2(0.8 * u.x + 0.6 * u.y, 0.8 * u.y - 0.6 * u.x) * 0.43).rg, B = texture2D(uNoise, vec2(0.8 * u.x - 0.6 * u.y, 0.8 * u.y + 0.6 * u.x) * 1.9).rg;\n  float c = weCover(u * 3.6e5 + (6.5e4 * (A - 0.5) + 2.6e4 * (B - 0.5)) * smoothstep(0.139, 0.472, length(u))), k = 2.2 * smoothstep(0.06, 0.40, c), n = 0.40 * A.r + 0.34 * B.r - 0.5; highp vec2 v = u + 0.006 * weSun();\n  // (far from the town whole decks lie over the land, and the one fine noise was a plaster with flat plates in it, as it ran against its ceiling, and came round again every 37 km: weFar. There broad billows carry it, two patterns of them that never fall on each other, and its thickness has no ceiling, only less and less to add)\n  highp vec2 d = vec2(0.6 * u.x + 0.8 * u.y, 0.6 * u.y - 0.8 * u.x), d1 = vec2(0.6 * v.x + 0.8 * v.y, 0.6 * v.y - 0.8 * v.x), e = vec2(0.28 * u.x - 0.96 * u.y, 0.28 * u.y + 0.96 * u.x), s = weSun(), e1 = e + 0.018 * vec2(0.28 * s.x - 0.96 * s.y, 0.28 * s.y + 0.96 * s.x);\n  weFar = smoothstep(0.40, 1.10, length(u)); vec3 D = texture2D(uNoise, d * 9.7).rgb; vec2 r = 1.30 * c - 0.26 + k * (n + mix(0.26, 0.08, weFar) * vec2(D.r, texture2D(uNoise, d1 * 9.7).r) + 0.27 * weFar * vec2(dot(texture2D(uNoise, e * 2.1).rg, vec2(1.0)), dot(texture2D(uNoise, e1 * 2.1).rg, vec2(1.0)))), m = max(r, 0.0); weRel = r.x - r.y;\n  return vec4(mix(min(m, 1.2), 1.2 - 1.2 * exp(-0.833 * m * (1.0 + 0.35 * m)), weFar), c, D.b); }\nfloat weGate(float a, float c) { return smoothstep(-0.15, 0.45, 1.3 * c + 0.06 * min(20.0 * c, 1.0) - 0.60 * a); }\nfloat weDeep(float q, float r, float h, float b) { return 1.7 * q * q * (0.55 + 0.9 * r + 0.25 * b) + 2.0 * h * h + 0.30 * h; }\nfloat weOn(float t) { float a = 1.0 - exp(-t); return a * smoothstep(0.015, 0.20, a); }\n";
yield;const WEATHER_LIT = "vec2 weAll(highp vec2 u, vec4 k) { vec4 w = texture2D(uWea, u), b = texture2D(uWea, u, 2.0); float g = weGate(w.a, k.z), d = weFar * smoothstep(0.30, 1.0, k.x), z = mix(w.r, b.r, 0.5 * d);\n  return vec2(weDeep(k.x, z, (0.75 * z + 0.45 * b.r) * g, k.w), dot(mix(w.gb, b.gb, 0.45 * weFar) - 0.5, weSun()) * g * (1.0 - 0.6 * d) * (1.0 + 0.1 * weFar) + mix(k.x - k.y, weRel * (0.28 + 0.43 * k.x), weFar)); }   // (how deep the cloud is; how its top leans to the sun)\nvec3 weLit(vec2 t, vec3 sun, vec3 sky) { float T = mix(min(t.x / 2.2, 1.0), 1.15 - 1.3 * exp(-t.x / 2.2), weFar);   // (in a deck the thick parts are the white ones)\n  return sun * vec3(1.0, 0.99, 0.97) * ((0.02 + 0.20 * clamp(0.46 + 2.0 * t.y, 0.06, 1.1)) * (0.50 + 0.50 * T)) + sky * (0.26 + 0.14 * T); }\n";
yield;const SHEET_MOVE=EARTH.WATER+`varying highp vec3 vSun, vAmb, vOver; varying highp vec4 vWe; varying highp vec2 vCut; uniform highp vec4 uPuff, uGr;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
mat3 B = mat3(uDraw); float k = length(B[0]) * exp2(3.3219281 * uZ) * 0.5, i = floor(vKind.x + 0.5); vec2 m = p.xz * k; float r = length(m);
p.y += (uPuff.y * (1000.0 + 260.0 * i) + 3000.0 * smoothstep(5.0, 5.4, uZ)) / k;
vWe = vec4(m / 3.6e5, 0.0, uPuff.x * smoothstep(3.3e5, 2.9e5, r)); vCut = vec2(0.15 * i, 0.50 + 0.065 * i); n = vec3(0.0, 1.0, 0.0);
vec3 E = (uEyeC - uDraw[3].xyz) * B / dot(B[0], B[0]) - p, V = normalize(E); ${EARTH.LIGHT} ${EARTH.LAID}
float h = exp2(3.3219281 * uZ - 12.5508), f = (1.0 - exp(-0.8 * max(length(E) * k * (1.0 - exp(-h)) / h - 13500.0, 0.0) / 30000.0)) * smoothstep(4.9, 4.2, uZ);
vSun = lSun * (1.0 - f); vAmb = lAmb * (1.0 - f); vOver = lOver * (1.0 - f) + uAir * mix(vec3(0.54, 0.69, 1.02), vec3(0.70, 0.72, 0.76), smoothstep(0.74, 0.99, f)) * f;
}`;
yield;const SHEET_BODY=WEATHER_IN+`varying highp vec3 vSun, vAmb, vOver; varying highp vec4 vWe; varying highp vec2 vCut; uniform sampler2D uWea;
`+WEATHER_LIT+`void d3Body(inout Surf s, vec3 L) {
vec2 t = weAll(vWe.xy, weBank(vWe.xy)); s.sun = 0.0; s.ao = 0.0; float a = weOn(t.x); s.glow = weLit(t, vSun, vAmb) * vCut.y + vOver; d3Hz.y *= (vCut.x > 0.0 ? smoothstep(vCut.x, vCut.x + 0.46, a * min(t.x / 2.2, 1.0)) : a) * vWe.w;
}`;
function*viennaSheet(set,UNIT){
 const T=FORMS.table('evening.cells'),G=FORMS.anchor('evening.cells'),n=G.n,P=G.step,half=n/2,B=OUTSIDE.HEAD*Math.PI/180,s=Math.sin(B),c=Math.cos(B),S=[[],[],[]],turn={k:0};
 for(let j=0;j<n;j++,yield)for(let i=0;i<n;i++){const o=j*n+i;if(!(T[o>>3]>>(o&7)&1))continue;const e=(i+.5-half)*P,u=(half-j-.5)*P,x=e*c-u*s;S[x<-7e4?0:x>7e4?2:1].push([e*s+u*c,i,j]);}
 const mats=[],out=[];for(const L of S){
 L.sort((a,b)=>b[0]-a[0]);const at=new Map(),pos=[],K=[],I=[];const v=(i,j,h)=>{const k=(j*(n+1)+i)*5+h;let q=at.get(k);if(q===undefined){q=pos.length/3;at.set(k,q);const e=(i-half)*P,z=(j-half)*P;pos.push(e/UNIT,(Math.sqrt(6371000*6371000-e*e-z*z)-6371000)/UNIT,z/UNIT);K.push(h,0,0,0);}return q;};
 for(const[,i,j]of L){if(++turn.k%200===0)yield;for(let h=0;h<5;h++){const a=v(i,j,h),b=v(i+1,j,h),d=v(i,j+1,h),e=v(i+1,j+1,h);I.push(a,d,b,b,d,e);}}
 const g=new THREE.BufferGeometry(),m=pos.length/3;g.name='evening sheet';g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(pos),3));g.setAttribute('aUv',new THREE.BufferAttribute(new Uint16Array(2*m),2,true));g.setAttribute('aKind',new THREE.BufferAttribute(Uint8Array.from(K),4));
 g.setIndex(new THREE.BufferAttribute(m>65535?Uint32Array.from(I):Uint16Array.from(I),1));g.userData={box:[[0,0,0],[1,1,1]],thickMax:1,tris:I.length/3};g.computeBoundingSphere();g.boundingSphere.radius+=5000/UNIT;yield;
 const mat=EARTH.over(D3.mat('dry',{geo:g,pull:true,side:'both',move:SHEET_MOVE,body:SHEET_BODY,uniforms:Object.assign({uPuff:{value:new THREE.Vector4()}},EARTH.some('uEs','uSun','uAmb','uAir','uGl','uHz','uPl','uSh','uReach','uGr','uWea','uCov'))})),o=EARTH.mesh(set,g,mat,'cloud',10);o.frustumCulled=true;mats.push(mat);out.push(o);yield;
 }
 return{list:out,mats,tris:out.reduce((t,o)=>t+o.geometry.userData.tris,0)};
}
yield;const PARK_LEAF_MOVE=`uniform vec4 uWind;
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
p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x * (1.06 + 0.20 * sin(at.x * 2.26 + at.z * 4.06)) + u * p.y * (1.0 + k.x) + e * p.z) * A);
vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;

vKind.w = 1.1 * smoothstep(0.7, 2.6, abs((viewMatrix * (uRootW * vec4((uDraw * vec4(at.xyz, 1.0)).xyz, 1.0))).z) / (length(mat3(uDraw)[0]) * uPx * projectionMatrix[1][1]));
vKind.y = mix(-4.6, mix(-0.5, -0.3, vKind.w), w); vBake.w = 5.0 - 2.4 * vKind.w; return;
}
vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z); { float g = at.x * 0.73 + at.z * 1.31, c = smoothstep(2.0, 7.0, p.y), r = dot(p.xz, p.xz) + 1.0; p.xz *= 1.0 + c * (0.04 + 0.15 * sin(p.y * 0.36 + g * 2.1) + 0.17 * (cos(g * 1.7) * (p.x * p.x - p.z * p.z) + 2.0 * sin(g * 1.7) * p.x * p.z) / r + 0.10 * sin(g * 3.1)); p.xz += c * 0.045 * p.y * vec2(sin(g * 4.3), cos(g * 2.7)); p.y *= 1.0 + 0.10 * sin(g * 5.3); }
if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }
p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
if (uWind.w == 0.0) { vec3 o = (uDraw * vec4(at.xyz, 1.0)).xyz; float b = smoothstep(0.0, 0.3, iWin.x - uZ) * smoothstep(0.70, 0.95, uEdge.x - dot(o, o) * uEdge.y); p *= b; }
#endif
float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
vKind.w = uWind.w > 0.0 ? -0.6 : 0.0; vBake.w = 5.0; vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uDraw * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0)).xyz;
w = normalize(mat3(uDraw) * d3Turn(q, w)); float s = abs(dot(w, normalize(uEyeC - c)));
vKind.y = vKind.y > 0.0 ? mix(-5.0, -1.6, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? -1.6 : 5.5;

c = (uDraw * vec4(at.xyz, 1.0)).xyz; vKind.z = mix(uHaze.w, 1.0, clamp((uEdge.x - dot(c, c) * uEdge.y) * 2.2 - step(1e-4, uWind.w) * 0.055 * p.y * at.w, 0.0, 1.0));
if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uDraw))));
}`;
yield;const PARK_LEAF=`uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLeaf, vUv, vKind.w); d3Cov = min(1.0, vBake.w * c.a + s.wet); if (d3Cov <= 0.0) discard; s.wet = 0.35;
if (vKind.x > 4.5) {
s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.27, 1.44, 1.54) + s.sun * vec3(0.66, 0.09, -0.92));
} else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); d3Hz.y = vKind.z; }
d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
yield;const PARK_PX={get value(){return D3.u.uPx.value;}};
yield;const PARK_WHEEL_MOVE=`void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
float k = vKind.x, a = uT * 0.02464, hi = max(vCol.r, max(vCol.g, vCol.b)), wire = 0.0; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a)); if (hi < 0.075 && vCol.r > vCol.b && (k < 0.5 || vCol.r > 0.030)) { wire = 1.0; vCol.rgb = vec3(0.500, 0.495, 0.475) * mix(0.82, 1.0, smoothstep(0.036, 0.055, vCol.r)); } else if (k > 0.5 && k < 16.0) vCol.rgb = vCol.r > 3.0 * vCol.g ? vec3(0.520, 0.036, 0.022) * mix(0.72, 1.0, smoothstep(0.2, 0.4, vCol.r)) : vCol.b > vCol.r && hi < 0.10 ? vec3(0.235, 0.265, 0.290) : abs(vCol.r - vCol.b) < 0.09 ? vec3(0.060, 0.052, 0.050) : vCol.rgb;
if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = 1.4 * (p.xy - h - 30.48 * vec2(cos(b), sin(b))); p.z *= 1.4; p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
mat3 A = mat3(uDraw); vec3 c = (uDraw * vec4(p, 1.0)).xyz, e = uEyeC - c;
float t = (1.0 - vBake.z) * uThickMax, d = smoothstep(0.02, 0.20, normalize(e).y), v = abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), w = max(v * (1.0 + 0.8 * d) * (t < 0.12 && k < 0.5 ? 0.62 : 1.0), 1.0);
float o = 1.0 - 1.0 / w; p += n * t * (v > 7.0 - 4.2 * d ? -1.0 : w - 1.0);
vCol.rgb = mix(vCol.rgb, mix(vec3(0.076, 0.070, 0.052), vec3(0.250, 0.246, 0.232), wire), max(o, smoothstep(1.1, 2.6, v)) * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = (t < 0.12 && k < 0.5 ? 0.80 : 0.45) * o * (1.0 - d);
}`;
yield;const PARK_WHEEL='void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
yield;const PARK_LAWN=`uniform sampler2D uLawn, uTurf, uTuft, uHall, uWest, uPark; uniform float uWst, uAway; uniform vec2 uReal; uniform vec4 uLie, uSpan; uniform vec3 uTrim;
void d3Body(inout Surf s, vec3 L) {
vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); { vec2 m; if (uWst > 0.0) { m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, texture2D(uWest, (L.xz + vec2(640.0, 380.0)) / 800.0), uWst * smoothstep(0.499, 0.475, max(m.x, m.y))); } m = L.xz - vec2(62.0, -90.0) * clamp(dot(L.xz, vec2(0.00519, -0.00754)), 0.0, 1.0); c = mix(c, texture2D(uHall, clamp((L.xz + vec2(78.0, 134.0)) / 212.0, 0.0, 1.0)), smoothstep(5000.0, 3300.0, dot(m, m))); { float a = smoothstep(1.2, 2.2, uZ) * smoothstep(7200.0, 4200.0, dot(m, m)); if (a > 0.0) { vec4 n = texture2D(uNoise, L.xz / 67.0), k = texture2D(uNoise, L.zx / 23.0 + 0.3); float row = sin(0.75 * dot(L.xz, vec2(0.84, 0.54)) + 3.0 * n.r); c.rgb *= mix(vec3(1.0), mix(vec3(0.70, 0.84, 0.72), vec3(1.30, 1.16, 1.02), smoothstep(0.30, 0.72, 0.6 * n.g + 0.4 * k.b + 0.045 * row)), a); c.rgb = mix(c.rgb, vec3(0.20, 0.165, 0.105), a * 0.55 * smoothstep(0.66, 0.80, 0.5 * n.b + 0.5 * k.r)); } } } vec2 q = L.xz * uLie.x; vec3 f = texture2D(uTurf, q).rgb; float g = texture2D(uTurf, q * uLie.z).a, w, t = uLie.y * s.wet, e = clamp(10.0 * c.g / c.r - 8.6, 0.0, 1.0); vec4 k = texture2D(uTuft, q * 2.2);
w = t * clamp(50.0 * (0.46 * c.g - c.r) + k.a + g - 0.5, 0.0, 1.0); c.r = min(c.r + 0.034 * w, 1.20 * c.g); { float y = dot(c.rgb, vec3(0.3, 0.6, 0.1)); c.rgb = mix(vec3(y), c.rgb, 0.76) * vec3(1.08, 0.97, 0.88); c.rgb = mix(c.rgb, y * mix(vec3(1.0, 1.0, 0.84), vec3(0.50, 0.86, 0.36), uAway), (0.8 + 0.2 * uAway) * clamp(9.0 * (c.r - 1.06 * c.g) / y, 0.0, 1.0) * smoothstep(1.85, 1.55, c.r / (c.g + 0.001)) * smoothstep(0.48, 0.58, c.b / (c.g + 0.001))); } if (uReal.x > 0.0) { vec4 r = texture2D(uPark, vec2((L.x + 632.0) / 1640.0, (L.z + 688.0) / 1366.667)); vec2 m = abs((L.xz - vec2(-240.0, 20.0)) / 800.0); c = mix(c, vec4(r.rgb, mix(c.a, 1.0, uReal.y)), r.a * uReal.x * (1.0 - uWst * smoothstep(0.499, 0.475, max(m.x, m.y)))); } f = mix(f, k.rgb, w); f.r *= 0.80 + 0.40 * g;
s.alb = mix(s.alb, c.rgb, s.thin) * (f * ((8.0 * g - 2.0) * (e * t)) + (((1.6 * k.a - 0.07) * (1.0 - e) - 1.0) * t + 1.0)); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin);
d3Hz.y = clamp(uTrim.x * d3Hz.y + uTrim.y * g - uTrim.z, 0.0, 1.0);
}
`;
D3.u.uLeaf={get value(){return FORMS.has('tex','park.leaf')?FORMS.tex('park.leaf'):null;}};
D3.u.uWind={value:new THREE.Vector4(.16,.035,.5,.05)};
const parkGreen=(geo,wind,pic)=>{const m=D3.mat('leaf',{geo,soft:'whole',side:'both',pull:true,crowd:true,move:PARK_LEAF_MOVE,body:PARK_LEAF,uniforms:Object.assign({...PARK_LIGHT,uPx:PARK_PX,uGround:{value:new THREE.Vector4(.108,.176,.042,1)}},wind?{uWind:{value:new THREE.Vector4(...wind)}}:null,pic?{uLeaf:{value:FORMS.tex(pic)}}:null)});m.defines.D3_GROWN=1;return m;};
yield;const TONED={x:.93,y:.86,z:.88},parkFar=Z=>{const t=Math.min(1,Math.max(0,(Z-2.95)/.5));return t*t*(3-2*t);},parkLand=new THREE.Vector4();
const parkTone=(i,c,w,q,n,a,b)=>c[i]*(1+w*(TONED[i]*parkLand[i]/(q[i]*n+a[i]+b[i])-1));
const parkLight=(k,far=true)=>{const v=new THREE.Vector3(),c0=new THREE.Vector3(-9,0,0);let z0=99,k0=-1,s0=0,out=v;return{get value(){
 const U=D3.u,s=U.uKeyC.value.x+3.1*U.uFillA.value.y+7.3*U.uFillB.value.z+1.7*U.uKey.value.y+.3*U.uWrap.value.x+.7*U.uWrap.value.y+(EARTH.up&&FORMS.has('tex','earth.day')?100:0);
 if(U.uZ.value!==z0||D3.dim.k!==k0||s!==s0||!c0.equals(U[k].value)){z0=U.uZ.value;k0=D3.dim.k;s0=s;c0.copy(U[k].value);out=light();}
 return out;}};
 function light(){
 const D=D3.u,Z=D.uZ.value,w=far?parkFar(Z):0,c=D[k].value;if(D3.dim.k<1)return v.copy(c).multiply(D3.dim.v);if(!w||!EARTH.up||!FORMS.has('tex','earth.day'))return c;EARTH.level(Z,parkLand);const q=D.uKeyC.value,a=D.uFillA.value,b=D.uFillB.value,n=Math.min(1,Math.max(0,D.uKey.value.y*D.uWrap.value.x+D.uWrap.value.y));return v.set(parkTone('x',c,w,q,n,a,b),parkTone('y',c,w,q,n,a,b),parkTone('z',c,w,q,n,a,b));}};
yield;const parkAir={v:new THREE.Vector4(),get value(){const h=D3.u.uHaze.value,Z=D3.u.uZ.value;return Z>=-.42?h:this.v.set(.001522*Math.pow(10,Z+.42),h.y,h.z,h.w);}};
yield;const PARK_LIGHT={uKeyC:parkLight('uKeyC'),uFillA:parkLight('uFillA'),uFillB:parkLight('uFillB'),uThruC:parkLight('uThruC',false),uSky:parkLight('uSky',false),uRim:parkLight('uRim',false),uHaze:parkAir,uShare:{get value(){const Z=D3.u.uZ.value,w=parkFar(Z);if(D3.dim.k<1)return Math.pow(1-D3.dim.k,6);return w&&EARTH.up&&FORMS.has('tex','earth.day')?w*EARTH.level(Z,parkLand).w:0;}}};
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
yield;const parkReal={v:new THREE.Vector2(),get value(){const Z=D3.u.uZ.value,s=(a,b)=>{const t=Math.min(1,Math.max(0,(Z-a)/(b-a)));return t*t*(3-2*t);};return this.v.set(s(1.3,2.2)*(.78+.22*s(2.5,2.95)),.10+.90*s(2.4,2.95));}};const parkTrim={v:new THREE.Vector3(),get value(){const t=Math.min(1,Math.max(0,(1-D3.u.uZ.value)/.2));return this.v.set(1+15*t,7*t,11*t);}};
const parkLawn=(geo,name,wide,turf)=>{const f=FORMS.tex('park.turf'),k=FORMS.tex('park.clover');f.wrapS=f.wrapT=k.wrapS=k.wrapT=THREE.RepeatWrapping;return D3.mat('dry',{geo,pull:true,move:PARK_PIN,body:PARK_LAWN,uniforms:{...PARK_LIGHT,uPx:PARK_PX,uPin:{value:new THREE.Vector4(0,0,0,0)},uSlim:{value:new THREE.Vector4(.108,.176,.042,0)},uLawn:{value:FORMS.tex(name)},uHall:{value:FORMS.tex('park.hall')},uWest:{value:FORMS.tex('park.west')},uPark:{value:FORMS.tex('park.real')},uReal:parkReal,uWst:name==='P0'||turf?{get value(){const Z=D3.u.uZ.value,s=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));return s((2.86-Z)/.36)*s((Z-1.45)/.4);}}:{value:0},uAway:{get value(){const t=Math.min(1,Math.max(0,(D3.u.uZ.value-2.7)/.7));return t*t*(3-2*t);}},uTurf:{value:f},uTuft:{value:k},uSpan:{value:name==='P0'?new THREE.Vector4(1/1640,1/1366.667,632/1640,688/1366.667):new THREE.Vector4(1/wide,1/wide,.5,.5)},uLie:{value:new THREE.Vector4(1/1.2,turf,.1,0)},uTrim:turf?parkTrim:{value:new THREE.Vector3(1,0,0)}}});};
function*parkCopies(name,of,level,some,part=1){
 const s0=FORMS.geo(of,level),s=part===1?s0:Object.assign(s0.clone(),{index:new THREE.BufferAttribute(s0.index.array.slice(0,3*Math.round(part*s0.index.count/3)),1),userData:Object.assign({},s0.userData,{tris:Math.round(part*s0.index.count/3)}),boundingSphere:s0.boundingSphere});
 const all=yield*viennaCards(name,yield*viennaCopper(FORMS.crowd(name),name)),FOUR=[['iPos','pos',4],['iQuat','quat',4],['iTint','tint',4],['iWin','win',2]],I=[];
 for(let i=0;i<all.n;i++){if(i%1024===1023)yield;const r=some?Math.hypot(all.pos[4*i],all.pos[4*i+2]):0;if(OUTSIDE.clear(all.pos[4*i],all.pos[4*i+2])>=OUTSIDE.CLEAR&&!viennaFill(all.pos[4*i],-all.pos[4*i+2])&&(!some||(r>=some[0]&&r<some[1])))I.push(i);}
 const pick=function*(I){const c={};for(const[,k,w]of FOUR){const a=all[k],q=c[k]=new a.constructor(w*I.length);for(let j=0;j<I.length;j++){if(j%1024===1023)yield;for(let e=0;e<w;e++)q[w*j+e]=a[w*I[j]+e];}}return c;};
 const crowd=(c,name)=>{const g=new THREE.InstancedBufferGeometry();g.name=name;g.index=s.index;for(const k in s.attributes)g.setAttribute(k,s.attributes[k]);for(const[k,q,w]of FOUR)g.setAttribute(k,new THREE.InstancedBufferAttribute(c[q],w,w===4&&q!=='pos'&&!(c[q]instanceof Float32Array)));g.userData=Object.assign({},s.userData,{leave:null,win:c.win,n:c.win.length/2});g.boundingSphere=s.boundingSphere;g.instanceCount=0;return g;};
 yield;const g=crowd(yield*pick(I),name);
 yield;const O=I.slice().sort((a,b)=>all.win[2*b]-all.win[2*a]);yield;g.userData.born=crowd(yield*pick(O),name+' born');return g;
}
const parkFoot=()=>PL.body.blanketTop-PL.body.Fo[2]-0.012;
yield;const PARK_EDGE={v:new THREE.Vector4(),get value(){const e=D3.u.uEdge.value;if(D3.u.uMed.value.w<.5||D3.u.uZ.value>=-.35)return e;const b=BODY_OUT.uEdge.value;return this.v.set(b.x,b.y,e.z,e.w);}};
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
 const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},BORN=4.05,LAND=3.16,NEARER=2.88,WIDE=.2,HAND=-9,OUT=PARK_OUT,soon=D3.meltW||(()=>0);
 const wheelPx=Z=>{const u=Math.pow(10,Z)/2;return 65*1428/Math.hypot(86,122+3.333*u,34-1.944*u);};const sward=(Z,U)=>{U.uLie.value.y=sm(3.2,2.4,Z);};
 const set=parkSet(K,'park',{far:'P1',drawn:Z=>Z<=BORN&&Z>(DIVE.xr&&!DIVE.ar?PARK_LAST:parkOut()),steps:(add,{U,at})=>[
 ()=>{},
 ()=>{const g=FORMS.geo('park.woods');add({name:'ground',geo:g,mat:parkLawn(g,'P0',0,1),from:LAND,to:.55,melt:Z=>[1,-Infinity],share:Z=>.5*sm(1.6,3,Z)+.05,set:sward});},
 ...[['ground',OUT,Z=>.7*sm(-.6,.8,Z)+.1,Z=>-Infinity],['middle',HAND-soon(HAND),Z=>.8*sm(2.6,1.2,Z),Z=>HAND-Z]].flatMap(([k,to,share,gone])=>[
 ()=>{const g=FORMS.geo('park.'+k);add({name:'ground',geo:g,pin:true,mat:parkLawn(g,'P0',0,1),from:LAND,to:NEARER-WIDE,melt:Z=>[1,NEARER-Z],slow:()=>WIDE,share,set:sward});},
 ()=>{const g=FORMS.geo('park.'+k);add({name:'ground',geo:g,pin:true,even:true,mat:parkLawn(g,'P1',512,1),from:NEARER,to,melt:Z=>[NEARER-Z,gone(Z)],slow:Z=>(Z>2.5?WIDE:0),share,set:sward});}]),
 function*(){
 const[w,s]=[geoLocal(...PL.geo.wheel),geoLocal(...PL.geo.spot)],e=(w[0]-s[0])*1e3,n=(w[1]-s[1])*1e3,px=FORMS.stats('park.wheel').px,from=px.map(p=>{let a=-.5,b=5;for(let i=0;i<40;i++){const m=(a+b)/2;if(wheelPx(m)>=.97*p)a=m;else b=m;}return a;});
 for(let i=px.length-1;i>=0;i--){yield;const geo=FORMS.geo('park.wheel',i),end=i?from[i-1]:-9,last=i===px.length-1;add({name:'wheel '+i,model:'park.wheel',level:i,size:ZF('wheel_h'),mid:ZF('wheel_h')/2,at:[e,n,0],turn:Math.PI-PL.geo.wheelAxle*Math.PI/180,geo,mat:D3.mat('dry',{geo,gloss:true,pull:true,move:PARK_WHEEL_MOVE,body:PARK_WHEEL,uniforms:{...PARK_LIGHT,uPx:PARK_PX}}),to:OUT,on:Z=>Z<=from[i]&&Z>end-soon(Z),melt:Z=>[last?Infinity:from[i]-Z,i?end-Z:-Infinity],share:Z=>.02,rise:last?Z=>sm(from[i],from[i]-.12,Z):undefined});}
 },
 ()=>{
 const geo=FORMS.geo('park.houses'),fair=3*FORMS.anchor('park.fair'),all=geo.index.count,END=1.3,LAST=.6,RIDE=2.48,street=m=>{m.uniforms.uSlim.value.set(.16,.138,.108,2);return m;},one=Z=>Z<=RIDE-.2&&Z>END+soon(1),up=from=>Z=>sm(from,from-.15,Z);
 
 const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(new THREE.BufferAttribute(geo.index.array.slice(fair),1));g.userData=Object.assign({},geo.userData,{tris:(all-fair)/3});g.boundingSphere=geo.boundingSphere;g.name='park.rides';
 add({name:'rides',geo:g,mat:street(parkLawn(g,'P1',512,0)),from:RIDE,to:LAST,melt:Z=>[RIDE-Z,LAST+soon(1)-Z],share:.01,rise:up(RIDE)});
 },
 function*(){
 const all=yield*viennaClear(FORMS.geo('park.people'),3*FORMS.anchor('park.whole')),I=all.index.array,A=all.attributes.position,b=all.userData.box,v=(i,k)=>b[0][k]+A.array[A.itemSize*i+k]/(A.normalized?65535:1)*b[1][k],L=[[],[],[],[]],BODY=2.3,FINE=1.55,whole=all.userData.whole,green={value:new THREE.Vector4(.108,.176,.042,1)};
 for(let i=0;i<I.length;i+=3){if(i%384===381)yield;L[i>=whole?3:(d=>(d<39?0:d<65?1:2))(Math.hypot(v(I[i],0),v(I[i],2)))].push(I[i],I[i+1],I[i+2]);}
 const folk=(geo,o)=>{const mat=parkLawn(geo,'P1',512,1);mat.uniforms.uTrim={value:new THREE.Vector3(9,0,6.6)};mat.uniforms.uGround=green;mat.uniforms.uSlim.value.w=o.thin||0;add({name:'folk',geo,mat,share:.01,...o});};
 {const g=yield*viennaClear(FORMS.geo('park.specks'));folk(g,{from:2.75,to:BODY-soon(BODY),born:Z=>sm(2.75,2.45,Z),melt:Z=>[Infinity,BODY-Z]});}
 for(const[l,o]of[[L[3].concat(L[1],L[2]),{from:BODY,to:FINE-soon(FINE),melt:Z=>[BODY-Z,FINE-Z]}],[L[0].concat(L[1],L[2]),{from:FINE,to:OUT,count:Z=>L[0].length+(Z>-.3?L[1].length:0)+(Z>.3?L[2].length:0),melt:Z=>[FINE-Z,-Infinity]}],[L[2],{from:.3,to:.02,born:Z=>1-sm(.3,.03,Z)}],[L[1],{from:-.3,to:-.46,born:Z=>1-sm(-.3,-.45,Z)}]]){yield;const geo=new THREE.BufferGeometry();for(const k in all.attributes)geo.setAttribute(k,all.attributes[k]);geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l),1));geo.userData=Object.assign({},all.userData,{tris:l.length/3});geo.boundingSphere=all.boundingSphere;geo.name=all.name;
 folk(geo,{born:()=>1,thin:1,...o});}
 },
 function*(){for(const k of['a','b','c','s','o']){if(!FORMS.has('crowd','grove.at.'+k))continue;const geo=yield*parkCopies('grove.at.'+k,'grove.'+k,0),mat=parkGreen(geo,null,'grove.leaf');for(const G of[geo,geo.userData.born]){const w=G.userData.win;for(let i=0;i<w.length;i+=2)w[i]-=k==='o'?.3:.12;}add({name:'near '+k,geo,mat,crowd:true,order:-1,to:1,share:.03,over:1.6});yield;}},function*(){for(const[n,of]of[['cards','card'],['b0','tree.b'],['d0','tree.d'],['solo0','solitary']]){if(!FORMS.has('crowd','park.wood.'+n))continue;const far=n==='cards',geo=yield*parkCopies('park.wood.'+n,'park.'+of,0),mat=parkGreen(geo,null,far?'park.trees':null);add({name:'wood '+n,geo,mat,crowd:true,order:far?0:-1,to:OUT,share:far?Z=>.06+.34*sm(1.0,2.3,Z):n==='solo0'? .06:.025,over:far?2.2:1.6,...(n==='solo0'?{to:PARK_LAST}:null)});yield;}},
 ]});
 return set;
};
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
yield;const BODY_ROOM=[[-.35,26.7,33.3],[-.6,13,15.5],[-.78,5.6,7],[-.92,2.85,3.3],[-1.02,.32,.36],[-1.2,.32,.36]],BODY_LEFT=[-.92,-1.02];
yield;const BODY_OUT=bodyAir([[-.35,26.7,33.3],[-.7,14,60],[-1.0,10,100],[-1.5,10,100]],BODY_ROOM,false);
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
yield;const PB_TONE='s.alb *= 0.86 + 0.28 * d3G.z; s.rough += (d3G.w - 0.5) * 0.3;';
const pbBody=(tone,pic)=>`void d3Body(inout Surf s, vec3 L) {\n${pic?'  vec4 w = texture(uNoise, vUv * vec2(9.0, 5.0)); s.alb *= 0.6 + 0.8 * w.x;\n':''}#ifdef D3_GRAIN\n  ${tone}\n#endif\n}\n`;
yield;const PB_FAM={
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
yield;const PB_LOAF={h:.24,r:.19,w:.05,k:[.55,-.35],cut:.04},PB_IN=`uniform vec3 uBend;
float d3In(vec3 d, vec3 N) {
vec3 q = vL + vLV * (d.y / vV.y);
q.y -= (uBend.x + uBend.y * q.x) * q.x * q.x;
q.x = max(abs(q.x) - uBend.z, 0.0);
float w = dot(q, q); d3Q = w;
return d3Soft(min(w - vCut.y * vCut.y, vCut.z * vCut.z - w));
}`;
yield;const PB_LIE={near:{y:1.1,s:1.7,k:1,rows:5},far:{y:3.3,s:5.1,k:3,rows:5},low:{y:.38,s:1.7,k:1,rows:2}};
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
yield;const DIVE_PROBES={empty:{make:()=>({parts:[]}),over:0}};
for(const f of['dry','gloss','leaf','wet','lacquer','water','haze','glass'])DIVE_PROBES[f]={make:()=>pbShell(f),over:1,glass:f==='glass'?1:0};
DIVE_PROBES.lamp={make:pbLamp,over:1.48};
for(const[w,a,b,add]of[['near',1.32,.48,1.3],['far',1.32,.48,1.3],['low',2.13,.7,0]]){DIVE_PROBES['loaf.'+w]={make:()=>pbLoaves(w,false),over:a,seen:b,add};DIVE_PROBES['loaf.'+w+'.whole']={make:()=>pbLoaves(w,true),over:b};}
DIVE_PROBES.tris={make:pbTris,over:.51};

yield;const CITYNET=(()=>{
 const PACE=60,WALK=6;
 function open(J,T){
 const n=J.names.length,m=T.link.length/5,N={n,names:J.names,main:J.main,home:J.home,lines:J.lines,links:m,xy:T.xy,far:T.far,who:T.who,points:T.pts.length/2,stop:J.stop,day:J.day};
 N.at=(p,o=[0,0])=>{o[0]=T.pts[2*p]/2;o[1]=T.pts[2*p+1]/2;return o;};N.L=i=>({a:T.link[5*i],b:T.link[5*i+1],kind:T.link[5*i+2],from:T.link[5*i+3],count:T.link[5*i+4]});
 N.of=Array.from({length:n},()=>[]);N.lines.forEach((l,k)=>l.at.forEach(s=>N.of[s].push(k)));N.change=N.of.map(L=>L.filter(k=>N.lines[k].under).length);
 const long=i=>{const{from,count}=N.L(i);let s=0;for(let k=from+1;k<from+count;k++)s+=Math.hypot(T.xy[2*k]-T.xy[2*k-2],T.xy[2*k+1]-T.xy[2*k-1])/2;return s;};
 const foot=(p,q)=>{const R=[],s=N.main[T.who[p]];for(const[x,d]of[[p,-1],[q,1]])if(x!==s)for(let i=0;i<m;i++)if(T.link[5*i+2]===WALK&&T.link[5*i]===s&&T.link[5*i+1]===x){R.push([i,d]);break;}return R;};
 N.way=s=>{
 let i=J.start[s],at=-1,leg=null,long_=0;const W={stops:0,changes:0,legs:[],go:[],long:0},add=(c,d)=>{W.go.push([c,d,long_]);long_+=long(c);};
 for(let k=0;k<400;k++){
 const[st,line,by,next]=T.state.slice(4*i,4*i+4);if(next===i)break;
 if(!by){W.changes++;leg=null;}else{const c=Math.abs(by)-1,l=N.L(c),a=by>0?l.a:l.b,b=by>0?l.b:l.a;if(at>=0&&at!==a)foot(at,a).forEach(f=>add(...f));add(c,Math.sign(by));at=b;W.stops++;const to=T.state[4*next];if(!leg)W.legs.push(leg={line,from:st,to,stops:0});leg.to=to;leg.stops++;}
 i=next;
 }
 if(at>=0&&at!==N.main[N.home])foot(at,N.main[N.home]).forEach(f=>add(...f));W.long=long_;return W;
 };
 let F=null;N.facts=()=>{if(F)return F;const by=[0,0,0],W=N.names.map((_,s)=>N.way(s));W.forEach(w=>{by[Math.min(2,w.changes)]++;});const pairs=new Set();for(const l of N.lines)for(const b of l.both)for(const w of b.way){const{a,b:c}=N.L(Math.abs(w)-1),p=T.who[a],q=T.who[c];if(p!==q)pairs.add(Math.min(p,q)+' '+Math.max(p,q));}
 return(F={stations:n,under:N.lines.filter(l=>l.under).length,trams:N.lines.filter(l=>!l.under).length,links:pairs.size,none:by[0],one:by[0]+by[1],more:by[2],changing:N.change.filter(c=>c>1).length,most:Math.max(...W.map(w=>w.changes)),pace:PACE,home:N.names[N.home],year:+J.day.slice(0,4)-(J.day.slice(4,6)==='01'?1:0)});};
 return N;
 }
 function run(N,up){
 const R=[],STEP=6;let n=0;
 N.lines.forEach((l,k)=>l.both.forEach((b,d)=>{
 if(!b.every||!b.way.length)return;const P=[],all=b.secs.reduce((s,x)=>s+x+N.stop,0)-N.stop;let i=0,t0=0,C=null;
 const open=()=>{const w=b.way[i],{from,count}=N.L(Math.abs(w)-1);C={at:[0],xy:[]};for(let q=0;q<count;q++){const j=w>0?from+q:from+count-1-q;C.xy.push([N.xy[2*j]/2,N.xy[2*j+1]/2]);if(q)C.at.push(C.at[q-1]+Math.hypot(C.xy[q][0]-C.xy[q-1][0],C.xy[q][1]-C.xy[q-1][1]));}};open();
 for(let t=0;t<=all+STEP;t+=STEP){
 while(i<b.way.length-1&&t>=t0+b.secs[i]+N.stop){t0+=b.secs[i]+N.stop;i++;open();}
 const x=Math.min(1,Math.max(0,(t-t0)/b.secs[i])),a=Math.min(.4,12/b.secs[i]),v=1/(1-a),u=x<a?v*x*x/(2*a):x>1-a?1-v*(1-x)*(1-x)/(2*a):v*(x-a/2),s=u*C.at[C.at.length-1];let q=1;while(q<C.at.length-1&&C.at[q]<s)q++;
 const f=C.at[q]>C.at[q-1]?Math.min(1,(s-C.at[q-1])/(C.at[q]-C.at[q-1])):0,e=C.xy[q-1][0]+(C.xy[q][0]-C.xy[q-1][0])*f,m=C.xy[q-1][1]+(C.xy[q][1]-C.xy[q-1][1])*f;P.push(e,up(e,m),-m);
 }
 const many=Math.ceil(all/b.every);R.push({line:k,P:Float32Array.from(P),last:P.length/3-1,all,every:b.every,many,off:((k*7+d*3)%11)/11*b.every});n+=many;
 }));
 return{n,all:R,put(t,o){
 let j=0;for(const r of R)for(let k=0,s=(t*PACE+r.off)%r.every;k<r.many;k++,s+=r.every,j+=8){
 const on=s<r.all?Math.min(1,s/40,(r.all-s)/40):0;o[j+3]=on;o[j+7]=r.line;if(!on)continue;const x=s/STEP,i=Math.min(r.last-1,Math.floor(x)),f=x-i,P=r.P,a=3*i,b=a+3;o[j]=P[a]+(P[b]-P[a])*f;o[j+1]=P[a+1]+(P[b+1]-P[a+1])*f;o[j+2]=P[a+2]+(P[b+2]-P[a+2])*f;
 const p=3*Math.max(0,i-5),q=3*Math.min(r.last,i+6);let u=P[q]-P[p],v=P[q+1]-P[p+1],w=P[q+2]-P[p+2];const l=Math.hypot(u,v,w)||1;o[j+4]=u/l;o[j+5]=v/l;o[j+6]=w/l;
 }return n;}};
 }
 return{open,run,PACE,WALK};
})();
yield;const LINES=(()=>{
 const Z={root:new THREE.Group(),net:null,part:0},U={uShow:v4(0,0,0,0),uSize:v4(1,1,1,1),uFar:v4(1,1,0,0),uTime:{value:0},uPlain:{value:0},uSign:{value:null}},MOST=9;Z.root.name='vienna-lines';Z.root.visible=false;
 const TINT={U6:'#8f5a2a',U1:'#e0161e',U2:'#9c55a8',U4:'#12984a'},TRAM='#dbb27a',FOOT='#fff2dc',rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
 function v4(a,b,c,d){return{value:new THREE.Vector4(a,b,c,d)};}
 const HEAD='precision highp float;\nuniform highp vec4 uShow, uSize, uFar; uniform highp float uTime, uPlain;\n',OUT=`
vec3 unCurve(vec3 y) { y = max(y, 0.0); y = min(y, 0.78) + 0.13 * (1.0 - exp(-max(y - 0.78, 0.0) / 0.13)); vec3 b = 0.5 - 1.7 * y, a = 12.4 * (1.0 - y); return (sqrt(max(b * b + 0.744 * y * (1.0 - y), 0.0)) - b) / a; }
void give(vec3 c, float a) { if (a < 0.004) discard; gl_FragColor = vec4((uPlain > 0.5 ? unCurve(c) : c) * a, a); }\n`;
 const mat=(name,vs,fs)=>{const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:HEAD+vs,fragmentShader:HEAD+OUT+fs,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,toneMapped:false});m.name='city '+name;return m;};
 const WIDE='float wide(float w, float z) { float d = -z / uFar.x; return max(w * mix(1.0, d, 0.45), 0.75 * uFar.y * d) * uFar.x; }\n';
 const RIB=mat('lines',`
attribute vec4 aT, aC; attribute vec2 aW; varying vec4 vC; varying vec4 vX; varying float vU;
${WIDE}void main() {
float under = step(0.5, aC.a) * step(aC.a, 0.95), foot = step(0.95, aC.a), on = step(0.5 / 255.0, aW.x), lit = on * smoothstep(uShow.w + 0.004, uShow.w - 0.02, aW.x), w0 = mix(uSize.y, uSize.x, under) * (1.0 - 0.45 * foot);
vec4 v = modelViewMatrix * vec4(position, 1.0); vec3 t = (modelViewMatrix * vec4(aT.x, 0.0, aT.y, 0.0)).xyz, n = cross(normalize(t), normalize(v.xyz)); w0 = mix(w0, max(w0, 0.80 * uSize.x), lit);
float core = wide(w0, v.z), all = core * (under > 0.5 || lit > 0.5 ? 1.9 : 2.2) + 1.2 * uFar.y * -v.z; v.xyz += n / max(length(n), 0.05) * (aT.z * all); gl_Position = projectionMatrix * v;
float come = smoothstep(uShow.y + 0.001, uShow.y - 0.06, aW.y), a = uShow.x * come * mix(uSize.w, 1.0, max(under, lit)); a *= mix(1.0, lit, foot); if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
vC = vec4(aC.rgb, a * mix(uShow.z, 1.0, lit)); vX = vec4(aT.z, all / core, core / (uFar.y * -v.z), aT.w * foot + lit * 1000.0 * (1.0 - foot)); vU = under;
}`,`
varying vec4 vC; varying vec4 vX; varying float vU;
void main() {

float y = abs(vX.x) * vX.y, e = clamp((1.0 - y) * vX.z + 0.5, 0.0, 1.0), h = sqrt(max(1.0 - y * y, 0.0)), s = 1.0 - smoothstep(0.7, 1.0, abs(vX.x)); s *= s; vec3 c = vC.rgb * (0.84 + 0.36 * h) + vec3(0.12, 0.11, 0.10) * h * h * h * h * vU;
if (vX.w > 500.0) c = mix(c, vec3(1.0, 0.97, 0.90), 0.35 * h * h); float a = vC.a; if (vX.w > 0.0 && vX.w < 500.0) a *= smoothstep(0.30, 0.42, abs(fract(vX.w) - 0.5) * 2.0);
float d = 0.50 * s * a; give(mix(vec3(0.02, 0.022, 0.03), c, e * a / max(e * a + d * (1.0 - e * a), 0.001)), e * a + d * (1.0 - e * a));
}`);
 const DOT=mat('stops',`
attribute vec4 aP, aC; attribute vec2 aW; varying vec4 vC; varying vec3 vX;
void main() {
vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); float k = aP.w, tram = step(k, 0.5), on = step(0.5 / 255.0, aW.x), lit = on * smoothstep(uShow.w + 0.004, uShow.w - 0.02, aW.x), d = -v.z / uFar.x, come = smoothstep(uShow.y - 0.01, uShow.y - 0.07, aW.y);
float r = uSize.z * (k > 1.5 ? 1.0 + 0.22 * (k - 1.0) : k > 0.5 ? 0.66 : 0.40) * mix(1.0, d, 0.45) * uFar.x; r = max(r, 1.2 * uFar.y * -v.z) * (0.5 + 0.5 * come) * (1.0 + 0.25 * lit);
float a = uShow.x * come * mix(1.0, max(uFar.z * (1.0 - smoothstep(1.3, 2.0, d)), lit), tram) * mix(1.0, max(uFar.w, lit), step(0.5, k) * step(k, 1.2)) * mix(uShow.z, 1.0, lit); vX = vec3(position.xy, r / (uFar.y * -v.z)); v.xy += position.xy * (r + 1.0 * uFar.y * -v.z); vX.xy *= 1.0 + uFar.y * -v.z / r; gl_Position = a < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; vC = vec4(aC.rgb, a * (1.0 + 4.0 * step(1.5, k)));
}`,`
varying vec4 vC; varying vec3 vX;
void main() {

float r = length(vX.xy), hub = step(1.0001, vC.a), a = vC.a / (1.0 + 4.0 * hub), e = clamp((1.0 - r) * vX.z + 0.5, 0.0, 1.0), rim = clamp((0.80 - r) * vX.z + 0.5, 0.0, 1.0), q = hub * clamp(1.0 - (abs(r - 0.44) - 0.09) * vX.z, 0.0, 1.0); vec3 c = mix(vec3(0.03, 0.035, 0.05), vC.rgb * (1.0 - 0.12 * r), rim); c = mix(c, vec3(0.05, 0.06, 0.09), 0.85 * q); give(c, e * a);
}`);
 const RUN=mat('trains',`
attribute vec4 aP, aD; attribute vec3 aC; varying vec4 vC; varying vec4 vX;
${WIDE}void main() {

vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); vec3 t = (modelViewMatrix * vec4(aD.xyz, 0.0)).xyz; t /= max(length(t), 1e-6); vec3 n = cross(t, normalize(v.xyz)); float l = length(n); n /= max(l, 0.05); float tram = step(aC.r + aC.g + aC.b, 0.0), w = wide(mix(uSize.x, uSize.y, tram), v.z), px = uFar.y * -v.z, h = max(mix(0.80, 1.05, tram) * w, 0.9 * px), far = mix(3.4, 2.3, tram) * h, soft = 2.2 * h + px;
v.xyz += n * (mix(0.42, 0.55, tram) * w + position.y * (h + soft)) + t * (position.x * (far + soft)); float a = uShow.x * aP.w * uShow.y * uFar.w * mix(1.0, uSize.w, tram) * mix(uShow.z, 1.0, 0.12); gl_Position = a < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; vC = vec4(mix(aC, vec3(1.0, 0.76, 0.42), tram), a); vX = vec4(position.x * (far + soft), position.y * (h + soft), far - h, h) / h;
}`,`
varying vec4 vC; varying vec4 vX;
void main() {

float d = length(vec2(max(abs(vX.x) - vX.z, 0.0), vX.y)), w = max(fwidth(d), 0.001), e = clamp((1.0 - d) / w + 0.5, 0.0, 1.0), g = max(1.0 - (d - 1.0) / 2.2, 0.0); g = d > 1.0 ? g * g * g * 0.42 : 0.42;
float a = vC.a, k = e + (1.0 - e) * g; give(mix(vC.rgb, vec3(1.0, 0.98, 0.92), e * (0.92 - 0.25 * d)), k * a);
}`);
 const SIGN=mat('signs',`
attribute vec4 aP, aC; uniform highp vec4 uSignR; varying vec4 vC; varying vec4 vX;
void main() {
vec4 v = modelViewMatrix * vec4(aP.xyz, 1.0); float h = uSignR.x * -v.z, a = uShow.x * aP.w; v.xy += position.xy * vec2(1.36, 1.0) * h * (0.6 + 0.4 * aP.w) * 1.1; gl_Position = a < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v;
vC = vec4(aC.rgb, a); vX = vec4(position.xy * vec2(1.36, 1.0) * 1.1, (aC.a * 255.0 + 0.5 + 0.5 * position.x * 1.1) / 5.0, 0.5 + 0.5 * position.y * 1.1);
}`,`
uniform sampler2D uSign; varying vec4 vC; varying vec4 vX;
void main() {
vec2 q = abs(vX.xy) - vec2(1.36, 1.0) + 0.36; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.36, w = max(fwidth(d), 0.002), e = clamp(0.5 - d / w, 0.0, 1.0), rim = clamp(0.5 - (d + 0.11) / w, 0.0, 1.0), t = texture2D(uSign, vX.zw).r * step(max(abs(vX.x) - 1.2, abs(vX.y) - 0.9), 0.0);
give(mix(vec3(1.0), mix(vC.rgb * 0.92, vec3(1.0), t), rim), e * vC.a);
}`);U.uSignR=v4(.015,0,0,0);SIGN.uniforms.uSignR=U.uSignR;
 let load=null,run=null,trains=null,rib=null,dots=null,sel=null,way=null,t0=-1,young=-1,DOTS=null,tab=null,sat=0,names=[],signs=null,plate=null,turn=0;
 Z.prep=ms=>(load=load||FORMS.load(['places','net_city']))(ms);
 const high=(e,n)=>PL.ground(e,n)+3-(e*e+n*n)/12742000;
 Z.bits=function*(){
 const tb=k=>FORMS.table('net.'+k),N=Z.net=CITYNET.open(FORMS.table('net.city'),{xy:tb('xy'),link:tb('link'),pts:tb('pts'),who:tb('who'),far:tb('far'),state:tb('state')});yield;N.facts();yield;
 const m=N.links,order=Array.from({length:m},(_,i)=>i).sort((a,b)=>(N.L(a).kind===0?0:N.L(a).kind)-(N.L(b).kind===0?0:N.L(b).kind)),foot={a:N.main[N.home],b:-1};let v=0,c=0;for(let i=0;i<m;i++){const l=N.L(i);v+=2*l.count;c+=6*(l.count-1);}v+=4;c+=6;
 const P=new Float32Array(3*v),T=new Float32Array(4*v),C=new Uint8Array(4*v),W=new Uint8Array(2*v),I=new(v>65535?Uint32Array:Uint16Array)(c),most=Math.max(...N.far),col=N.lines.filter(l=>l.under).map(l=>rgb(TINT[l.name]||l.colour));tab=[];Z.most=most;let q=0,x=0;yield;
 const course=(id,XY,a,b,kind)=>{
 const n=XY.length/2,s=[0];for(let k=1;k<n;k++)s.push(s[k-1]+Math.hypot(XY[2*k]-XY[2*k-2],XY[2*k+1]-XY[2*k-1]));const L=s[n-1],c=kind===0?rgb(TRAM):kind===CITYNET.WALK?rgb(FOOT):col[kind-1],k8=kind===0?0:kind===CITYNET.WALK?255:160;tab[id]=[q,n,s];
 for(let k=0;k<n;k++){const u=Math.max(0,k-1),w=Math.min(n-1,k+1),e=XY[2*k],h=XY[2*k+1];let dx=XY[2*w]-XY[2*u],dy=XY[2*w+1]-XY[2*u+1];const l=Math.hypot(dx,dy)||1,d=Math.min(1,Math.min(a+s[k],b+L-s[k])/most);dx/=l;dy/=l;
 for(const side of[-1,1]){P.set([e,high(e,h),-h],3*q);T.set([dx,-dy,side,s[k]/60+.5],4*q);C.set([255*c[0],255*c[1],255*c[2],k8],4*q);W[2*q+1]=Math.round(255*d);q++;}if(k)I.set([q-4,q-3,q-2,q-2,q-3,q-1],x),x+=6;}};
 for(let j=0;j<m;j++){const i=order[j],l=N.L(i),XY=Array.from(N.xy.slice(2*l.from,2*(l.from+l.count)),v=>v/2);course(i,XY,N.far[l.a],N.far[l.b],l.kind);if(j%40===39)yield;}
 {const a=N.at(foot.a);course(m,[a[0],a[1],0,0],0,1e9,CITYNET.WALK);}yield;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aT',new THREE.BufferAttribute(T,4));g.setAttribute('aC',new THREE.BufferAttribute(C,4,true));g.setAttribute('aW',new THREE.BufferAttribute(W,2,true));g.setIndex(new THREE.BufferAttribute(I,1));rib=new THREE.Mesh(g,RIB);yield;
 const own=i=>N.who[i],kindOf=i=>{const s=own(i),main=N.main[s]===i;return main&&N.change[s]?N.change[s]:0;},L=Array.from({length:N.points},(_,i)=>i).sort((a,b)=>kindOf(a)-kindOf(b)),n=L.length+1,D=new Float32Array(4*n),E=new Uint8Array(4*n),F=new Uint8Array(2*n),at=[0,0];
 DOTS=new Map();L.forEach((p,i)=>{N.at(p,at);D.set([at[0],high(at[0],at[1]),-at[1],kindOf(p)],4*i);const k=kindOf(p),c=k?[1,.98,.93]:rgb('#f0d3a4');E.set([255*c[0],255*c[1],255*c[2],255],4*i);F[2*i+1]=Math.round(255*Math.min(1,N.far[p]/most));DOTS.set(p,i);});D.set([0,high(0,0),0,1.45],4*(n-1));E.set([110,235,255,255],4*(n-1));DOTS.set(-1,n-1);yield;
 const quad=(n,A)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);for(const k in A)g.setAttribute(k,A[k]);g.instanceCount=n;return g;};
 dots=new THREE.Mesh(quad(n,{aP:new THREE.InstancedBufferAttribute(D,4),aC:new THREE.InstancedBufferAttribute(E,4,true),aW:new THREE.InstancedBufferAttribute(F,2,true)}),DOT);yield;
 run=CITYNET.run(N,high);yield;const B=new Float32Array(8*run.n),Q=new Float32Array(4*run.n),R=new Float32Array(4*run.n),G=new Uint8Array(3*run.n);run.put(0,B);for(let i=0;i<run.n;i++){const l=N.lines[B[8*i+7]];if(l.under)G.set(rgb(TINT[l.name]||l.colour).map(v=>255*v),3*i);}
 const aP=new THREE.InstancedBufferAttribute(Q,4).setUsage(THREE.DynamicDrawUsage),aD=new THREE.InstancedBufferAttribute(R,4).setUsage(THREE.DynamicDrawUsage);trains=new THREE.Mesh(quad(run.n,{aP,aD,aC:new THREE.InstancedBufferAttribute(G,3,true)}),RUN);trains.at={B,Q,R,aP,aD};yield;
 {const c=document.createElement('canvas');c.width=640;c.height=96;const x=c.getContext('2d'),L=N.lines.filter(l=>l.under);x.fillStyle='#000';x.fillRect(0,0,640,96);x.fillStyle='#fff';x.font='700 78px B612, Arial, sans-serif';x.textAlign='center';x.textBaseline='alphabetic';L.forEach((l,i)=>x.fillText(l.name,128*i+64,76));const t=U.uSign.value=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;yield;
 signs=L.map((l,i)=>{const P=[],G=[],seen=[];let far=1e9;for(const w of l.both[0].way){const k=N.L(Math.abs(w)-1);for(let q=0;q<k.count;q++){const j=w>0?k.from+q:k.from+k.count-1-q,e=N.xy[2*j]/2,h=N.xy[2*j+1]/2;if(seen.length)far+=Math.hypot(e-seen[0],h-seen[1]);seen[0]=e;seen[1]=h;seen[2]=(N.far[k.a]+(N.far[k.b]-N.far[k.a])*(j-k.from)/Math.max(1,k.count-1))/most;if(far>=200){far=0;P.push(e,high(e,h),-h);G.push(seen[2]);}}}P.push(seen[0],high(seen[0],seen[1]),-seen[1]);G.push(seen[2]);return{P,G,n:P.length/3,i:0,to:0,a:0,none:true,x:9,y:9,line:N.lines.indexOf(l)};});
 const S=new Uint8Array(4*L.length);L.forEach((l,i)=>S.set([...rgb(TINT[l.name]||l.colour).map(v=>255*v),i],4*i));const sP=new THREE.InstancedBufferAttribute(new Float32Array(4*L.length),4).setUsage(THREE.DynamicDrawUsage);plate=new THREE.Mesh(quad(L.length,{aP:sP,aC:new THREE.InstancedBufferAttribute(S,4,true)}),SIGN);plate.at=sP;Z.tints=[...L.map(l=>[l.name,TINT[l.name]||l.colour]),['trams',TRAM]];}yield;
 [[rib,41],[dots,43],[trains,42],[plate,44]].forEach(([o,r])=>{o.name=o.material.name;o.renderOrder=r;o.frustumCulled=false;Z.root.add(o);});Z.tris=I.length/3+2*n+2*run.n;
 };
 const HOME=-1;Z.wayOf=s=>(s===(way&&way.s)?way:(way=Object.assign(Z.net.way(s),{s})));
 function light(s){
 const N=Z.net,W=rib.geometry.attributes.aW,D=dots.geometry.attributes.aW,w=W.array,d=D.array;for(let i=0;i<w.length;i+=2)w[i]=0;for(let i=0;i<d.length;i+=2)d[i]=0;
 if(s>=0){const Y=Z.wayOf(s),all=Y.long+400,b8=m=>1+Math.round(253*Math.min(1,m/all)),run=(i,dir,m)=>{const[q,n,S]=tab[i],L=S[n-1];for(let k=0;k<n;k++)w[4*(k)+2*q]=w[4*k+2*q+2]=b8(m+(dir>0?S[k]:L-S[k]));return L;},dot=(p,m)=>{const i=DOTS.get(p);d[2*i]=Math.max(1,b8(m));};
 dot(N.main[s],0);for(const[i,dir,m]of Y.go){const L=run(i,dir,m),l=N.L(i);dot(dir>0?l.a:l.b,m);dot(dir>0?l.b:l.a,m+L);}run(N.links,1,Y.long);dot(HOME,all);}
 W.needsUpdate=D.needsUpdate=true;
 }
 const AT=[0,0],M=new THREE.Matrix4(),_p=new THREE.Vector3(),CHOSE=['Praterstern','Karlsplatz','Spittelau','Westbahnhof','Stephansplatz','Schottenring','Landstraße','Längenfeldgasse','Volkstheater'];
 const spot=(s,o)=>{if(s<0){AT[0]=AT[1]=0;}else Z.net.at(Z.net.main[s],AT);_p.set(AT[0],high(AT[0],AT[1]),-AT[1]).applyMatrix4(M);o[0]=_p.x;o[1]=_p.y;o[2]=_p.z;o[3]=.018;};
 const plates={key:'',n:0,all:0,at:(i,o)=>spot(names[i][0],o),name:i=>names[i][1],what:i=>names[i][2],bare:i=>!!names[i][3],a:0,mode:'near',lone:true,dt:0,big:1,room:[.62,1.02,1.12]};
 function say(lw,a,dt){
 const N=Z.net;let key;
 if(sel>=0){key='way '+sel;if(key!==plates.key){const Y=Z.wayOf(sel);names=[[sel,N.names[sel],Y.legs.length?'take the '+N.lines[Y.legs[0].line].name:''],...Y.legs.slice(1).map(l=>[l.from,N.names[l.from],'change to the '+N.lines[l.line].name]),...(sel===N.home?[]:[[N.home,N.names[N.home],'get off here']]),[HOME,'Our hall','in the Prater']];}}
 else{const n=lw>4.08?0:lw>3.78?4:lw>3.52?6:9;key='rest '+n;if(key!==plates.key){names=CHOSE.slice(0,n).map(w=>[N.names.indexOf(w),w,'']);if(n>4)names.push([HOME,'Our hall','']);if(!n)names.push([N.names.indexOf('Karlsplatz'),'Vienna','',true]);}}
 plates.key=key;plates.n=names.length;plates.all=names.length;plates.a=a;plates.dt=dt;if(a>.02)NETSAY.show(plates);
 }
 function sign(xr,dt,come,near){
 const D=NETKIT.seat(),h=U.uSignR.value.x*D,w=1.36*h,R=NETSAY.now,one=turn=(turn+1)%signs.length,see=(S,j,o)=>{_p.set(S.P[3*j],S.P[3*j+1],S.P[3*j+2]).applyMatrix4(M);const f=D/Math.max(.3,D-_p.z);o[0]=_p.x*f;o[1]=_p.y*f;return D-_p.z<.3?0:Math.min(NETSAY.looks(o[0]-w,o[1]-h),NETSAY.looks(o[0]+w,o[1]+h),NETSAY.looks(o[0]+w,o[1]-h),NETSAY.looks(o[0]-w,o[1]+h));};
 signs.forEach((S,i)=>{
 see(S,S.i,A1);S.x=A1[0];S.y=A1[1];const fresh=S.none;
 if(i===one||fresh){
 S.none=false;see(S,0,A1);see(S,S.n-1,B1);const ax=A1[0],ay=A1[1],bx=B1[0],by=B1[1];let best=-1,least=4;
 for(let j=0;j<S.n;j++){const v=see(S,j,A1),x=A1[0],y=A1[1];let c=6*(1-v)+.5*Math.min(4,Math.hypot(x-ax,y-ay),Math.hypot(x-bx,y-by))-(Math.abs(j-S.to)<2&&!fresh? .15:0);if(c>=least)continue;
 if(R)for(let k=0;k<R.n;k++){const a=R.W[k]/2+w+.015-Math.abs(x-R.X[k]),b=R.H/2+h+.015-Math.abs(y-R.Y[k]);if(a>0&&b>0)c+=1+9*Math.min(a,b);if(Math.hypot(x-R.P[4*k],y-R.P[4*k+1])<1.6*h)c+=.8;}
 for(const T of signs)if(T!==S&&T.a>.01){const d=Math.hypot((x-T.x)/1.36,y-T.y);if(d<2.6*h)c+=2*(2.6*h-d)/h;}if(c<least){least=c;best=j;}}
 S.ok=best>=0;if(best>=0){S.to=best;if(fresh)S.i=best;}
 }
 const v=see(S,Math.round(S.to),B1),leap=Math.hypot(B1[0]-S.x,B1[1]-S.y)>.5,on=S.ok&&!leap?1:0;void v;if(leap&&S.a<=.01)S.i=S.to;else if(!leap)S.i+=(S.to-S.i)*(1-Math.exp(-dt/.2));
 S.a=Math.max(0,Math.min(1,S.a+(on?dt/.3:-dt/.15)));const j=Math.min(S.n-1,Math.floor(S.i)),q=Math.min(S.n-1,j+1),f=S.i-j,own=(sel>=0&&!Z.wayOf(sel).legs.some(l=>l.line===S.line)?1-.8*sat:1)*Math.max(0,Math.min(1,(come-S.G[j])/.05));for(let k=0;k<3;k++)plate.at.array[4*i+k]=S.P[3*j+k]*(1-f)+S.P[3*q+k]*f;plate.at.array[4*i+3]=S.a*own*plates.a*near;});
 plate.at.needsUpdate=true;
 }
 const A1=[0,0],B1=[0,0];
 Z.plateOf=i=>(names[i]&&names[i][0]>=0&&!names[i][3]?'city:'+names[i][1]:'');
 const ease=x=>(x<=0?0:x>=1?1:x*x*(3-2*x));
 const at=(T,x)=>{let i=0;while(i<T.length-2&&x<T[i+1][0])i++;const[a,p]=T[i],[b,s]=T[i+1],k=Math.min(1,Math.max(0,(a-x)/(a-b)));return p+(s-p)*k;};
 const LEAN=[[4.3,0],[4.0,.20],[3.7,.46],[3.4,.58]],LINE=[[4.9,.0055],[4.4,.0070],[4.0,.0088],[3.6,.0098],[3.2,.0105]],RAIL=[[4.9,.0010],[4.4,.0016],[4.0,.0026],[3.6,.0036],[3.2,.0048]],STOP=[[4.9,.006],[4.4,.0095],[4.0,.015],[3.6,.024],[3.2,.029]],TRAMS=[[4.75,.35],[4.3,.62],[3.9,.85],[3.5,1]],TINY=[[4.05,0],[3.8,.8],[3.6,1]],MANY=[[4.5,0],[4.3,.35],[4.0,1]];
 Z.put=(P,V,unit,foot)=>{
 const S=V.nets,a=S?S.net_city*1:0;Z.root.visible=false;if(!Z.net||!rib||!plate||!(a>.003)){young=-1;if(signs)for(const s of signs){s.none=true;s.a=0;}if(sel!==null&&sel>=0){sel=null;}return false;}
 const lw=V.lw,xr=V.xr,want=S.net_sel.startsWith('city:')?Z.net.names.indexOf(S.net_sel.slice(5)):-1;if(want!==sel){sel=want;light(sel);t0=V.t;}if(t0>V.t)t0=V.t-9;
 const off=xr?2.8:3.6,far=off*GL.world.scale.x,px=(xr? .00125:2/(Math.max(1,GL.renderer.domElement.clientHeight||800)*GL.camera.projectionMatrix.elements[5])),picked=sel>=0;
 sat+=((picked?1:0)-sat)*(1-Math.exp(-Math.min(.1,V.dt||.016)/.12));if(Math.abs(sat-(picked?1:0))<.004)sat=picked?1:0;
 Z.root.scale.setScalar(1/unit);Z.root.position.set(0,foot/unit,0);Z.root.visible=true;
 const k=(xr?1:1.12)/off,long=Math.min(1,(V.t-t0)/1.6);const near=Math.min(.55,2.2*Math.pow(10,lw)/Z.most),grown=a<.6?near*a/.6:near+(1-near)*(a-.6)/.4;
 U.uShow.value.set(ease(Math.min(1,a*9)),Math.min(S.net_link,grown)*1.08,1-.72*sat,long*1.02);U.uSize.value.set(at(LINE,lw)*k,at(RAIL,lw)*k,at(STOP,lw)*k,at(TRAMS,lw));U.uFar.value.set(far,px,at(TINY,lw),at(MANY,lw));U.uTime.value=V.t;U.uPlain.value=FX.u.uFin.value<.5?1:0;
 const A=trains.at,n=run.put(V.t,A.B);for(let i=0,j=0;i<4*n;i+=4,j+=8){A.Q[i]=A.B[j];A.Q[i+1]=A.B[j+1];A.Q[i+2]=A.B[j+2];A.Q[i+3]=A.B[j+3];A.R[i]=A.B[j+4];A.R[i+1]=A.B[j+5];A.R[i+2]=A.B[j+6];}A.aP.needsUpdate=A.aD.needsUpdate=true;
 Z.root.updateMatrixWorld(true);NETSAY.from(Z.root,M);say(lw,ease((a-.35)/.35)*Math.min(1,S.net_link*1.4),V.dt);U.uSignR.value.x=xr? .0155:13.5*px;sign(xr,Math.min(.1,V.dt||.016),Math.min(S.net_link,grown)*1.08,ease((4.08-lw)/.14));
 if(xr){const x=at(LEAN,lw);NETSAY.aim(x,.18*x);}return true;
 };
 const _o=new THREE.Vector3(),_d=new THREE.Vector3(),_q=new THREE.Vector3(),_i=new THREE.Matrix4();
 Z.pick=ray=>{
 if(!Z.root.visible)return-1;const i=NETSAY.hit(ray);if(i>=0&&names[i]&&names[i][0]>=0&&!names[i][3])return names[i][0];_i.copy(Z.root.matrixWorld).invert();_o.copy(ray.origin).applyMatrix4(_i);_d.copy(ray.direction).transformDirection(_i);let best=-1,least=1e9;const N=Z.net,tiny=U.uFar.value.z>.3;
 for(let s=0;s<N.n;s++){if(!N.change[s]&&!tiny)continue;N.at(N.main[s],AT);_q.set(AT[0],high(AT[0],AT[1]),-AT[1]).sub(_o);const l=_q.length(),c=_q.dot(_d)/l;if(c<=.9)continue;const w=Math.sqrt(Math.max(0,1-c*c))/(N.change[s]>1?1.5:N.change[s]?1.2:.8);if(w<.022&&w<least){least=w;best=s;}}return best;
 };
 Z.dispose=()=>{for(const m of[RIB,DOT,RUN,SIGN])m.dispose();if(U.uSign.value)U.uSign.value.dispose();for(const o of[rib,dots,trains,plate])if(o)o.geometry.dispose();};
 return Z;
})();
function viennaMood(rows){
 const T=[[7.3,'#ffe9d0','#3a5a9c','#1a2440'],[6.4,'#ffe2bf','#5c7fb8','#3c4450'],[6.0,'#ffdcb2','#6688bc','#4a5250'],[5.0,'#ffd6a8','#6d8fc4','#54584c'],[4.0,'#ffd09c','#7492c8','#5e5c46']];
 const S=[[6.32,'#010101','#010101'],[5.85,'#04070f','#03060d'],[5.6,'#070c17','#03060d'],[5.2,'#111b30','#060d1e'],[4.8,'#3a4c6c','#0f2243'],[4.6,'#5f6d8a','#1a3664'],[4.15,'#9296a2','#2c5387'],[3.7,'#ada5a6','#3b699a'],[2.6,'#bcaea8','#4680b2'],[.4,'#c6b5aa','#5088b8']];
 {const mid=(a,b,Z)=>{const k=(a.Z-Z)/(a.Z-b.Z),n=(p,q)=>p+(q-p)*k,c=(p,q)=>'#'+new THREE.Color(p).lerp(new THREE.Color(q),k).getHexString(),two=(p,q)=>p.map((v,i)=>(typeof v==='number'?n(v,q[i]):c(v,q[i]))),o={Z};for(const j in a)if(j!=='Z')o[j]=typeof a[j]==='number'?n(a[j],b[j]):typeof a[j]==='string'?c(a[j],b[j]):two(a[j],b[j]);return o;};
 rows=rows.slice();for(const Z of[6.32,5.85,5.1,4.85,4.2]){const i=rows.findIndex(m=>m.Z<Z);rows.splice(i,0,mid(rows[i-1],rows[i],Z));}}
 const behind=(Z,j)=>{if(Z>=S[0][0])return S[0][j];let i=0;while(i<S.length-2&&Z<S[i+1][0])i++;const a=S[i],b=S[i+1];return'#'+new THREE.Color(a[j]).lerp(new THREE.Color(b[j]),Math.min(1,(a[0]-Z)/(a[0]-b[0]))).getHexString();};
 return rows.map(m=>{
 if(m.Z<.4)return m;const r=Object.assign({},m,{key:m.key.slice()});r.key[2]=OUTSIDE.SUN[0];r.key[3]=OUTSIDE.SUN[1];{r.med=behind(m.Z,1);r.top=behind(m.Z,2);if(m.Z<4)r.key[0]='#ffcc94';if(m.Z===2.6)r.exp=.68;}
 if(m.Z>=4){let i=0;while(i<T.length-2&&m.Z<T[i+1][0])i++;const a=T[i],b=T[i+1],k=Math.max(0,Math.min(1,(a[0]-m.Z)/(a[0]-b[0]))),mix=(p,q)=>new THREE.Color(p).lerp(new THREE.Color(q),k).getHexString();r.key[0]='#'+mix(a[1],b[1]);r.fill=['#'+mix(a[2],b[2]),m.fill[1]];r.bounce=['#'+mix(a[3],b[3]),m.bounce[1]];}
 return r;
 });
}
function viennaFill(e,n){if(e>-60||n<-420||n>570)return false;
 for(const P of VIENNA_FILL){let s=false;for(let a=0,b=P.length-1;a<P.length;b=a++){const p=P[a],q=P[b],x=q[0]-p[0],y=q[1]-p[1],t=Math.max(0,Math.min(1,((e-p[0])*x+(n-p[1])*y)/(x*x+y*y)));if(Math.hypot(e-p[0]-t*x,n-p[1]-t*y)<5)return true;if((p[1]>n)!==(q[1]>n)&&e<x*(n-p[1])/y+p[0])s=!s;}if(s)return true;}return false;}
yield;let viennaOurs=null;
function*viennaTown(c){
 const L=yield*TOWN.trees();TOWN.drop();const n=L.length,GO=1.25,h=(a,b)=>{const s=Math.sin(a*91.7+b*47.3)*43758.5453;return s-Math.floor(s);};let at=0;while(at<c.n&&c.win[2*at+1]<GO)at++;yield;
 const put={pos:4,quat:4,tint:4,win:2};for(const k in put){const w=put[k],a=new Float32Array(w*(c.n+n)),q=c[k]instanceof Float32Array?1:k==='tint'?255:32767;for(let i=0;i<w*at;i++)a[i]=c[k][i]/q;yield;for(let i=w*at;i<w*c.n;i++)a[i+w*n]=c[k][i]/q;put[k]=a;yield;}
 for(let i=0;i<n;i++){if(i%64===63)yield;const[e,m,H]=L[i],j=at+i,lime=h(e,m)>.55,s=H/17.5,tone=.88+.24*h(m,e);put.pos.set([e,PL.ground(e,m)+(lime?9.8:8.7)*s,-m,(lime?21.5:20)*s],4*j);put.quat.set([.1*h(e,3)-.05,lime? .25:h(m,5)>.5? .125:0,.1*h(e,7),h(e,9)>.5?1:-1],4*j);put.tint.set([.262*tone,.338*tone,.148*tone,1],4*j);
 put.win.set([3.34-.3*h(m,11),GO],2*j);}
 Object.assign(c,put);c.n+=n;
}
function*viennaCopper(c,name=''){if(!c.plum&&name==='park.wood.cards')yield*viennaTown(c);const t=c.tint;if(!t||c.plum)return c;c.plum=true;
 if(name.startsWith('park.wood.')&&name!=='park.wood.cards'){if(!viennaOurs){viennaOurs=new Set();for(const k of'abc')if(FORMS.has('crowd','grove.at.'+k)){const g=FORMS.crowd('grove.at.'+k);for(let i=0;i<g.n;i++){if(i%1024===1023)yield;viennaOurs.add(g.pos[4*i]+','+g.pos[4*i+2]);}}}
 for(let i=0;i<c.n;i++){if(i%1024===1023)yield;if(viennaOurs.has(c.pos[4*i]+','+c.pos[4*i+2])){c.pos[4*i+3]*=.8;}}}
 if(name==='park.wood.cards')for(let i=0;i<c.n;i++){if(i%1024===1023)yield;if(Math.round(8*c.quat[4*i+1]/(c.quat instanceof Float32Array?1:32767))===3){t[4*i]*=.74;t[4*i+1]*=.82;t[4*i+2]*=.52;}}
 for(let i=0;i<c.n;i++){if(i%1024===1023)yield;const r=t[4*i],g=t[4*i+1];if(r>1.3*g){t[4*i]=r*.52;t[4*i+1]=g*.92;t[4*i+2]*=.78;}
 else{const x=c.pos[4*i],z=c.pos[4*i+2],k=.78+.38*(.5+.5*Math.sin(1.7*x+2.3*Math.sin(1.1*z))),w=.5*Math.sin(1.3*z+1.9*Math.sin(.9*x+2)),most=t instanceof Float32Array?9:255;t[4*i]=Math.min(most,r*k*(1+.26*Math.min(.18,w)),g*k*.93);t[4*i+1]=Math.min(most,g*k);t[4*i+2]=Math.min(most,t[4*i+2]*k*(1-.34*w));}}return c;}
yield;const VIENNA_WALK=[[27.5,-15.2,-24,38,-1.5],[47,-27.5,-4,50.5,-13.4],[104,96,7,-39,32.4],[3.45,2.25,0,-37.4,28.6]];
function*viennaWalk(A,b){
 const P=new THREE.BufferAttribute(A.array.slice(),A.itemSize,A.normalized),a=P.array,w=A.itemSize,q=A.normalized?65535:1,H=OUTSIDE.HEAD*Math.PI/180,c=Math.cos(H),s=Math.sin(H),to=(v,k)=>(b?Math.round((v-b[0][k])*q/b[1][k]):v),at=(i,k)=>(b?b[0][k]+a[w*i+k]/q*b[1][k]:a[w*i+k]);
 for(let i=0;i<A.count;i++){if(i%256===255)yield;
 for(const[e,n,turn,x,z]of VIENNA_WALK){const u=at(i,0)-e,v=at(i,2)+n;if(u<-1.4||u>5.6||Math.abs(v)>1.6)continue;
 const t=at(i,1)>.035?turn*Math.PI/180:0,C=Math.cos(t),S=Math.sin(t);a[w*i]=to(x*c-z*s+u*C-v*S,0);a[w*i+2]=to(x*s+z*c+u*S+v*C,2);break;}}
 return P;
}
function*viennaCards(name,all){
 if(name!=='park.wood.cards')return all;const at=new Map(),keep=[],mine=[],W=all.win;
 for(const k of['a','b','c'])if(FORMS.has('crowd','grove.at.'+k)){const g=FORMS.crowd('grove.at.'+k);for(let i=0;i<g.n;i++)at.set(g.pos[4*i]+' '+g.pos[4*i+2],[g.win[2*i]-.24,g.win[2*i+1]+.12]);}if(!at.size)return all;yield;
 for(let i=0;i<all.n;i++){if(i%1024===1023)yield;const w=at.get(all.pos[4*i]+' '+all.pos[4*i+2]),a=W[2*i],b=W[2*i+1];if(!w||b>=w[0]||a<=w[1]){keep.push([i,a,b]);continue;}if(a>w[0])mine.push([i,a,w[0]]);if(w[1]>b)mine.push([i,w[1],b]);}
 mine.sort((p,q)=>p[2]-q[2]);const n=keep.length+mine.length,c={n};for(const[k,w]of[['pos',4],['quat',4],['tint',4],['win',2]])c[k]=new all[k].constructor(w*n);
 for(let j=0,x=0,y=0;j<n;j++){if(j%1024===1023)yield;const q=y>=mine.length||x<keep.length&&keep[x][2]<=mine[y][2]?keep[x++]:mine[y++],i=q[0];for(const k of['pos','quat','tint'])for(let e=0;e<4;e++)c[k][4*j+e]=all[k][4*i+e];c.win[2*j]=q[1];c.win[2*j+1]=q[2];}
 return c;
}
function*viennaClear(geo,from=0){
 const I=geo.index.array,b=geo.userData.box,A=yield*viennaWalk(geo.attributes.position,b),n=A.count,at=(i,k)=>(b?b[0][k]+A.array[A.itemSize*i+k]/(A.normalized?65535:1)*b[1][k]:A.array[A.itemSize*i+k]);
 const Q=1.5,G=new Map(),key=i=>Math.floor(at(i,0)/Q)*4096+Math.floor(at(i,2)/Q),near=i=>{const d=OUTSIDE.clear(at(i,0),at(i,2));return d<OUTSIDE.CLEAR+9&&d>OUTSIDE.CLEAR-9;};
 for(let i=0;i<n;i++){if(i%1024===1023)yield;if(near(i)){const k=key(i),d=OUTSIDE.clear(at(i,0),at(i,2)),g=G.get(k);if(g===undefined||d<g)G.set(k,d);}}
 for(let r=0;r<4;r++,yield)for(const[k,d]of[...G])for(const o of[-4097,-4096,-4095,-1,1,4095,4096,4097]){const g=G.get(k+o);if(g!==undefined&&g>d)G.set(k+o,d);}
 const J=[];let whole=0;for(let i=0;i<I.length;i+=3){if(i%1536===1533)yield;if(i===from)whole=J.length;const g=near(I[i])?G.get(key(I[i])):OUTSIDE.clear(at(I[i],0),at(I[i],2));if(g>=OUTSIDE.CLEAR)J.push(I[i],I[i+1],I[i+2]);}
 const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,k==='position'?A:geo.attributes[k]);g.setIndex(new THREE.BufferAttribute(Uint32Array.from(J),1));g.userData=Object.assign({},geo.userData,{tris:J.length/3,whole});g.boundingSphere=geo.boundingSphere;g.name=geo.name;return g;
}
yield;const STORY_PX=K.U.uPx;
yield;const VIENNA=(()=>{
 const LEVELS=['globe','region','city','park'],K=diveKit(makeKit(THREE)),S={at:{}},root=new THREE.Group(),sets={};
 const API={ahead:true};
 root.name='vienna';
 {const up=root.updateMatrixWorld;root.updateMatrixWorld=function(f){up.call(root,f);D3.u.uRootW.value.copy(root.matrixWorld);D3.u.uCI.value.copy(root.matrixWorld).invert();};}
 for(const k of DIVE_CHAIN){const s=sets[k]=LEVELS.includes(k)?SETS[k](K):{L:ZL(DIVE_LKEY[k]),child:diveChild(k),group:new THREE.Group(),uA:{value:1}};s.uA.value=1;s.group.visible=false;if(LEVELS.includes(k))root.add(s.group);}
 diveSetup(K,sets,root);
 const files=[...new Set(['places','outside_sh','meadow','town','grove','weather','clear','clouds','around'].concat(LEVELS.flatMap(k=>sets[k].files||[])))];
 const on={},up={},got={},give={},things={},FILES=Object.fromEntries(LEVELS.map(k=>[k,[...new Set(['places','outside_sh',...(k==='park'?['meadow','town','grove','weather']:k==='city'?['earth','town','weather','clear','around']:k==='region'?['weather','clear','clouds','around']:['weather','clear']),...(sets[k].files||[])])]]));
 for(const k of LEVELS){
 S[k]={};on[k]=0;
 give[k]={
 prep:ms=>{const grain=D3.prep(Math.min(ms,3),true);if(!(got[k]=got[k]||FORMS.load(FILES[k]))(ms))return false;const n=API.ahead&&LEVELS.find(k=>!got[k]);if(n)got[n]=FORMS.load(FILES[n]);return grain;},
 bits:function*(){
 if(!DIVE.bg){D3.given(FORMS.table('sh.list'),FORMS.table('sh.of'));yield;diveGround();yield;}
 if(!D3.u.uClouds.value&&FORMS.has('tex','evening.sky')){const t=FORMS.tex('evening.sky');t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;if('colorSpace'in t)t.colorSpace=THREE.NoColorSpace;else t.encoding=THREE.LinearEncoding;t.needsUpdate=true;D3.u.uClouds.value=t;}
 const s=sets[k],go=f=>{DIVE_TURN.end=TURN.end;return f();},b=s.build&&go(()=>s.build(K,DIVE.F[k]));if(b&&b.next)while(!go(()=>b.next()).done)yield;else if(b===true)do yield;while(go(()=>s.build(K,DIVE.F[k]))===true);
 s.stood=true;yield*diveLean(s.group,s.mats);up[k]=true;const uA={value:0};return things[k]={group:s.group,uA,prime:s.prime,labels:[],anchors:{},mood:{top:'#8f9499',low:'#a9a8a4',pool:'#c9c6bf',size:1.2},scene:'world',stop:1,setAlpha(a){uA.value=a;if(!a)s.group.visible=false;},update(){}};
 },
 };
 }
 on.lines=0;give.lines={prep:ms=>LINES.prep(ms),bits:function*(){yield*LINES.bits();root.add(LINES.root);up.lines=true;const uA={value:0};return{group:LINES.root,uA,labels:[],anchors:{},mood:{top:'#8f9499',low:'#a9a8a4',pool:'#c9c6bf',size:1.2},scene:'world',stop:1,setAlpha(a){uA.value=a;},update(){}};}};
 const DUSK=[.33,.39,.51];
 function town(P,V){const S=V.nets,a=S&&S.net_city>0?S.net_dim*S.net_city/(S.net_city+S.net_vienna):0;D3.u.uNetD.value.set(1-a*(1-DUSK[0]),1-a*(1-DUSK[1]),1-a*(1-DUSK[2]));on.lines=up.lines&&LINES.put(P,V,Math.pow(10,P.D)/2,diveFoot())?1:0;}
 const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),v0=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),GROUND=-.15;
 function put(P,t,o={}){
 const Z=P.D,xr=!!P.xr,U=D3.u,G=DIVE.light,e=G.eye,unit=Math.pow(10,Z)/2,s=unit/P.w;
 DIVE.z=S.at.dz=Z;DIVE.xr=DIVE.sur.on=xr;DIVE.ar=!!(xr&&o.ar);
 root.scale.setScalar(s);root.quaternion.set(P.q[0],P.q[1],P.q[2],P.q[3]).multiply(q0.setFromAxisAngle(UP,OUTSIDE.HEAD*Math.PI/180));
 v0.set(-P.f[0],GROUND-diveFoot()-P.f[1],-P.f[2]).multiplyScalar(1/P.w).applyQuaternion(q1.set(P.q[0],P.q[1],P.q[2],P.q[3]));root.position.copy(v0);root.updateMatrixWorld(true);
 U.uRootW.value.copy(root.matrixWorld);U.uCI.value.copy(root.matrixWorld).invert();
 v0.set(o.cam[0],o.cam[1],o.cam[2]);if(root.parent)root.parent.localToWorld(v0);v0.applyMatrix4(U.uCI.value);e[0]=e.x=v0.x;e[1]=e.y=v0.y;e[2]=e.z=v0.z;
 DIVE.az=G.az=xr?0:P.az;G.xr=xr;G.ar=DIVE.ar;G.linear=!!o.linear;G.near=(o.near||.05)/s;G.far=(o.far||50)/s;
 U.uRise.value=Math.min(1,Math.max(.28,1-e.y*unit/11000));
 const first=P.lw>.5;
 {const k=Math.min(1,Math.max(0,(Z-4.2)/.9));U.uLimb.value.set(OUTSIDE.R/unit,first? .0076:-.0076,k*k*(3-2*k)*P.swapc,DIVE.ar?Math.min(1,Math.max(0,(P.lw-OUTSIDE.WHOLE)/.06))*P.swapc:0);}
 D3.apply(Z,t,G);
 if(DIVE.ar){U.uMed.value.w=D3.out.uMed.value.w=D3.dim.med.w=0;U.uEdge.value.x=1;U.uEdge.value.y=0;}
 const land=!API.ahead||(up.region&&(up.globe||P.lw<3)),town=!API.ahead||(up.park&&(up.city||P.lw<.4));REGION_CITY.alone(!town);
 let any=false;
 for(const k of LEVELS){const l=sets[k],sc=Math.pow(10,l.L-Z),x=(k==='globe'||k==='region'?land:town)&&up[k]&&P.w<4e6&&P.lw>(DIVE.ar?OUTSIDE.WHOLE:AWAY)&&diveOn(DIVE_CHAIN.indexOf(k),Z);on[k]=x?1:0;l.group.visible=!!x;l.group.scale.setScalar(sc);l.f=sc;if(l.mats)divePx(l,sc*s);if(x){any=true;l.update(S.at,t);}}
 if(DIVE.bg){DIVE.bg.visible=any&&(!DIVE.ar||U.uLimb.value.w>0);DIVE.bg.geometry.setDrawRange(DIVE.ar?72+144*5:0,DIVE.ar?144*(Z>4.6?7:4):Infinity);DIVE.bg.renderOrder=first?-1:1000;DIVE.bg.material.depthWrite=!first;}
 {let w=.5*D3.mood(Z).aperture/.25;w+=(1-w)*OUTSIDE.on([2.1,1.3],P.Z,OUTSIDE.step);for(const k of LEVELS)if(things[k]){things[k].stop=on[k]?w:1;if(on[k])w=1;}}
 }
 const AWAY=.30,CAM=[0,0,0],opt={cam:CAM};
 function drive(V){CAM[2]=V.xr?2.8:3.6;const P=OUTSIDE.seen(V);D3.u.uPx.value=STORY_PX.value;opt.ar=V.ar;opt.linear=FX.u.uFin.value<.5;opt.near=GL.camera.near;opt.far=GL.camera.far/Math.max(1,GL.world.scale.x);if(P.swap<=0){for(const k of LEVELS){on[k]=0;sets[k].group.visible=false;}LINES.root.visible=false;on.lines=0;if(DIVE.bg)DIVE.bg.visible=false;behind(false);return;}put(P,V.t,opt);town(P,V);behind(!V.ar&&DIVE.bg&&DIVE.bg.visible);}
 function behind(sky){sky=!!sky;if(sky||FX.sky)FX.hide(sky);FX.sky=sky;}
 const counts=Z=>Object.fromEntries(LEVELS.filter(k=>sets[k].group.visible&&sets[k].counts).map(k=>{const c=sets[k].counts(Z);return[k,[c.draws,Math.round(c.tris)]];}));
 return Object.assign(API,{order:[...LEVELS,'lines'],lines:LINES,S,on,up,SETS:give,models:null,root,drive,put,counts,K,D3,DIVE,PL,FORMS,EARTH,sets,dispose(){LINES.dispose();if(DIVE.bg){DIVE.bg.geometry.dispose();DIVE.bg.material.dispose();}if(FORMS.dispose)FORMS.dispose();}});
})();
yield;
return VIENNA;
}) } }));
