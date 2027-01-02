// Written by packages/inside/src/build.mjs from src/wings/liver.mjs and packages/dive3/src, whose sets it takes as they are: never edited by hand
document.dispatchEvent(new CustomEvent('inside-wing', { detail: { name: 'liver', make: (function* (O) {
'use strict';
const { FX, GL, HOST, K, NETPROT, NETSHOW, PORTER, THREE, VIEW, createImageBitmap, fetch, makeKit, netCellsSet, netMapSet, netSmallSet } = O;
const pkgUrl = f => HOST.pkgUrl('dive3', f);
// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3
yield;const SETS = {};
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
function diveKit(K){D3.u.uPx=K.U.uPx;D3.u.uTime=K.U.uTime;K.U=D3.u;return K;}
yield;const DIVE={
 get u(){return D3.u;},
 z:7.3,root:null,sets:null,F:null,Q:null,E:90,az:0,xr:false,ar:false,sur:{on:false},far:12/0.36,air:400,
 seat:{ahead:1.2,below:0.7,m:0.36,page:3.5},eye:[0,0,1],bg:null,light:{az:0,xr:false,ar:false,linear:false,eye:null,near:.05,far:50},
};
DIVE.light.eye=Object.assign([0,0,3.5],{x:0,y:0,z:3.5});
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
yield;const MOL=(()=>{
 const files={},geos={},TYPE={u8:Uint8Array,s8:Int8Array,u16:Uint16Array,s16:Int16Array,u32:Uint32Array,f32:Float32Array},ATTR={position:[3,true],aN:[2,true],aCol:[4,true],aBake:[4,true]};
 const open=name=>files[name]||(files[name]=PORTER.read(HOST.pkgUrl('inside','data/'+name+'.bin'),`the molecules of '${name}'`));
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
flat varying vec3 vBb; varying vec2 vPart; varying float vHot;
`,MOVE=`
float wb0 = 1.0 - aBake.z, ph = vCol.a, wb = smoothstep(0.02, 0.5, wb0), wp = smoothstep(0.15, 0.8, ph) * (1.0 - wb), sz = at.w; int X = int(at.x + 0.5) * 2, Y = int(at.y + 0.5) * 3; vec3 P = vec3(0.0), N = vec3(0.0); vec2 li = vec2(0.0);
vec3 w3 = vec3(wb, 1.0 - wb - wp, wp), mid = vec3(0.0, 0.75, 0.0); p = mid + (p - mid) * sz;
for (int k = 0; k < 3; k++) { vec4 a0 = texelFetch(uPath, ivec2(X, Y + k), 0), b0 = texelFetch(uPath, ivec2(X + 1, Y + k), 0), a1 = texelFetch(uPath, ivec2(X + 2, Y + k), 0), b1 = texelFetch(uPath, ivec2(X + 3, Y + k), 0);
a1 *= dot(a0, a1) < 0.0 ? -1.0 : 1.0; vec4 qq = normalize(mix(a0, a1, uGo)); float w = w3[k], s0 = floor(b0.w * 0.5), s1 = floor(b1.w * 0.5); P += w * (fxTurn(qq, p) + mix(b0.xyz, b1.xyz, uGo)); N += w * fxTurn(qq, n); li += w * mix(vec2(b0.w - 2.0 * s0, s0 * 0.01), vec2(b1.w - 2.0 * s1, s1 * 0.01), uGo); }
p = P; n = normalize(N); float ao = mix(vBake.x, vBake.y, mix(q.x, q.y, uGo)); vBake.x = ao * li.x; vBake.y = li.y * mix(0.35, 1.0, ao); vBake.z = 0.5 * wb;
float hot = tint.a < 0.6 ? 0.0 : (1.0 - tint.a) * 2.55; vec3 bb = tint.a < 0.6 ? vec3(0.84, 0.72, 0.52) : mix(vec3(0.86, 0.15, 0.025), vec3(1.0, 0.72, 0.20), hot); vCol.rgb = tint.rgb; vBb = bb; vHot = hot; vPart = vec2(wb, ph); vCol.a = mix(0.42, 0.5, wb); tint = vec4(1.0); on = sz > 0.01 ? 1.0 : 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0);`;
 const BODY=MOL.FACE+'m.col = mix(vBb * mix(vec3(1.0), vec3(0.94, 0.84, 0.72), smoothstep(0.35, 0.9, vPart.y)), m.col, smoothstep(0.38, 0.62, vPart.x)); m.emi += m.col * vHot * 0.55;';
 const CUT={head:'varying highp float vSink, vOff; flat varying vec3 vFlat; varying highp vec3 vAt; uniform highp vec3 uWayA, uWayD;',move:'vOff = dot(p, vec3(0.3746, 0.4353, 0.8187)) - 0.25; vAt = p; vSink = tint.a; tint.a = 1.0; on = 1.0;',last:'vFlat = normalize(A * vec3(0.3746, 0.4353, 0.8187));',
 body:`{ highp vec3 v9 = vAt - uWayA; highp float t9 = dot(v9, uWayD), a9 = 0.25 - dot(uWayA + t9 * uWayD, vec3(0.3746, 0.4353, 0.8187)), r9 = 0.50 + 0.10 * clamp(t9 - 0.8, 0.0, 5.0), w9 = sqrt(max(r9 * r9 - a9 * a9, 0.0)) + 0.17 + 0.06 * clamp(t9 - 2.0, 0.0, 4.0); highp vec3 o9 = v9 - t9 * uWayD; o9 -= vec3(0.3746, 0.4353, 0.8187) * dot(o9, vec3(0.3746, 0.4353, 0.8187)); if (vOff > -0.16 && t9 > -0.2) fxCov *= fxEdge(length(o9) - w9); } `+MOL.FACE+` float flat9 = smoothstep(0.10, 0.035, abs(vOff)); m.n = normalize(mix(m.n, vFlat, flat9)); m.open = mix(m.open, 0.80, 0.75 * flat9); m.sun = mix(m.sun, 0.55, 0.75 * flat9);`};
 const BASE={A:'#c9b28b',T:'#ddccab',G:'#c1a982',C:'#d8c6a4',U:'#ffa14f'},HOT='#ffe9a8',MATE={A:'T',T:'A',G:'C',C:'G'};
 function*bits(K,o){
 const set=K.newSet('mol_gene'),L=o.TRIP.level(set,o.world),M=MOL.meta('mol_gene'),W=M.w,T=MOL.arr('mol_gene','path'),D0=M.d0,D1=M.d1,R1=M.r1,v1=v=>({value:v});FX.of(set).gain(1.05,.85,.6).fog(9,.03);
 const tex=new THREE.DataTexture(new Float32Array(T),2*W,9,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;tex.name='mol_gene/path';if(set.own)set.own(tex);yield;
 const uGo=v1(0),U={uPath:v1(tex),uGo},all=[],add=(e,name)=>{e.name=name;L.g.add(e);all.push(e);return e;};
 const inner=r=>{const i=8*(r-D0)+4*2*W*6;return new THREE.Vector3(0,.5,0).applyQuaternion(new THREE.Quaternion(T[i],T[i+1],T[i+2],T[i+3])).add(new THREE.Vector3(T[i+4],T[i+5],T[i+6]));},WAY={uWayA:v1(inner(20)),uWayD:v1(inner(19).sub(inner(20)).normalize())};
 const E=[0,1,2].map(i=>{const e=add(MOL.crowd(set,MOL.geo('mol_gene','enzyme',i),1,{rough:.6,soft:true,uniforms:WAY,head:CUT.head,move:CUT.move,last:CUT.last,body:CUT.body}),'enzyme '+i);e.at.iPos.set([0,0,0,1]);e.at.iQuat.set([0,0,0,1]);e.at.iTint.set([255,255,255,0]);e.sent(1);return e;});yield;
 const KIND='ATGC',NL=[],most=2*(D1-D0+1)+R1-20;let mat=null;for(const l of[0,1,2])for(const k of KIND){const g0=MOL.geo('mol_gene','n'+k,l),g=FX.inst(g0,l?most:200);g.userData=g0.userData;mat=FX.solid(set,{geo:g,rough:.58,coat:.06,thin:.3,wrap:.25,near:.78,uniforms:U,head:HEAD,move:MOVE,body:BODY});const e=new THREE.Mesh(g,mat);e.frustumCulled=false;add(e,'letters '+k+l);NL.push({e,g,k,l,n:0});yield;}
 const C={},rgb=h=>FX.lin(h).map(v=>Math.round(255*Math.sqrt(v))),col=Object.fromEntries(Object.entries(BASE).map(([k,h])=>[k,rgb(h)])),HEAT=Array.from({length:10},(_,i)=>rgb(BASE.U).map((v,c)=>Math.round(v+(rgb(HOT)[c]-v)*i/9)).concat(255-11*i)),place=(s,r)=>{const i=4*(2*W*(3*s)+2*(r-D0)+1);return[T[i],T[i+1],T[i+2]];};
 for(let s=0;s<3;s++){C[s]=[];for(let r=s===2?19:D0;r<=(s===2?R1:D1);r++){const p=place(s,r);C[s].push([r,p]);}}
 const at=Object.fromEntries(NL.map(q=>[q.k+q.l,q])),alone=(s,r)=>(s===2?(r>29||r<21?1:.3):s===1?(r>19&&r<31?1:0):r>17&&r<21?1:r>20&&r<30? .25:0);let was=null;const eye=new THREE.Vector3();
 function deal(step,reach,next){
 for(const q of NL)q.n=0;const len=SEQ.length;
 for(let s=0;s<3;s++)for(const[r,p]of C[s]){
 const far=Math.hypot(p[0]-eye.x,p[1]-eye.y,p[2]-eye.z),c=SEQ[((step+260-r)%len+len)%len],k=s===1?c:s===0?MATE[c]:c==='T'?'U':c,q=at[(k==='U'?'C':k)+(far<reach?0:far<next?1:2)],i=q.n;if(i>=q.g.instanceCount&&i>=q.g.attributes.iPos.count)continue;q.n++;const a=q.g.attributes;
 a.iPos.array.set([r-D0,s,0,1],4*i);a.iQuat.array.set([alone(s,r),alone(s,r+1),r,0],4*i);const h=s===2?Math.max(0,Math.min(1,(30-r)/9)):0;a.iTint.array.set(s===2?HEAT[Math.round(9*h)]:[...col[k],0],4*i);
 }
 for(const q of NL){q.g.instanceCount=q.n;q.e.visible=q.n>0;for(const k of['iPos','iQuat','iTint'])q.g.attributes[k].needsUpdate=true;}
 }
 yield;const ease=x=>(x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10));
 return Object.assign(set,{mood:MOOD,params:{},anchors:{},labels:[],spot:MOL.spots(L.g,{dna:place(1,37),rna:place(2,57),enzyme:M.name,face:[-1.82,-4.25,3.52]}),all,
 update(S){
 L.put(S);const lw=L.lw,t=FX.u.uT.value,step=Math.floor(t/PACE),unit=Math.pow(10,lw+9),reach=unit>9?0:Math.min(3.6*unit,16),next=unit>22?0:4.6*unit+4,key=step+'/'+Math.round(20*lw);uGo.value=ease((t/PACE-step)/GO);if(key!==was){was=key;o.eye(eye);deal(step,reach,next);}
 const k=unit<13?0:unit<34?1:2;E.forEach((e,i)=>{e.visible=i===k;});
 },
 });
 }
 return{prep:()=>MOL.prep('mol_gene'),bits,mood:MOOD};
})();
yield;const molFibreSet=(()=>{
 const FROM={spool:[.26,.10,.042,0],five:[.075,.034,.013,0]},MOST={spool:[2,6,14,99],five:[10,40,130,999]},LAST={spool:[0,3,10,99],five:[6,20,60,999]},SIZE={spool:11,five:2};
 function*bits(K,o){
 const set=K.newSet('mol_fibre'),L=o.TRIP.level(set,o.world),eye=new THREE.Vector3(),all=[];FX.of(set).gain(1.05,.85,.6).fog(9,.03);
 const kind={};for(const k of['spool','five']){
 const A=MOL.arr('mol_fibre',k+'s'),n=A.length/8,q={A,n,d:new Float32Array(n),order:Array.from({length:n},(_,i)=>i),e:[]};kind[k]=q;yield;
 for(let l=0;l<FROM[k].length;l++){const e=MOL.crowd(set,MOL.geo('mol_fibre',k,l),Math.min(n,MOST[k][l]),{});e.name=k+' '+l;e.sent(0);L.g.add(e);all.push(e);q.e.push(e);yield;}
 }
 let was=9,wx=9;const tone=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v);};
 function deal(unit){
 for(const k in kind){
 const{A,n,d,order,e}=kind[k],f=FROM[k],m=(unit<9?LAST:MOST)[k],c=f.map(()=>0);for(let i=0;i<n;i++){const x=A[8*i]-eye.x,y=A[8*i+1]-eye.y,z=A[8*i+2]-eye.z;d[i]=SIZE[k]/Math.sqrt(x*x+y*y+z*z);}order.sort((a,b)=>d[b]-d[a]);let l=0;
 for(const i of order){while(l<f.length&&(d[i]<f[l]||c[l]>=m[l]))l++;if(l>=f.length)break;const a=e[l].at,j=c[l]++;a.iPos.set([A[8*i],A[8*i+1],A[8*i+2],1],4*j);a.iQuat.set(A.subarray(8*i+3,8*i+7),4*j);const t=236+19*tone(i);a.iTint.set([t,t,t,Math.round(255*A[8*i+7])],4*j);}
 e.forEach((x,l)=>x.sent(c[l]));
 }
 }
 yield;return Object.assign(set,{mood:molGeneSet.mood,params:{},anchors:{},labels:[],spot:MOL.spots(L.g,{spool:MOL.meta('mol_fibre').name}),all,
 update(S){L.put(S);set.mood=molNucSet.mood(L.lw);const unit=Math.pow(10,L.lw+9);o.eye(eye);const x=eye.x/unit;if(Math.abs(L.lw-was)>.02||Math.abs(x-wx)>.05){was=L.lw;wx=x;deal(unit);}},
 });
 }
 return{prep:()=>MOL.prep('mol_fibre'),bits};
})();
yield;const PLATES=(()=>{
 const TYPE={u8:Uint8Array,s8:Int8Array,s16:Int16Array,i16:Int16Array,u16:Uint16Array};
 function open(file,say){const f=PORTER.read(HOST.pkgUrl('inside','data/'+file+'.bin'),say,true);Object.defineProperty(f,'meta',{get:()=>f.head.meta});f.arr=k=>{const[o,len,t]=f.head.arrays[k];return new TYPE[t](f.ab,f.base+o,len);};return f;}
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

vec3 sh = uKeyC * (wet * uLv.w * (CUT_GLINT)) + vec3(0.34, 0.25, 0.22) * (f * wet * (0.25 + 0.75 * smoothstep(-0.1, 0.9, R.y)));
c = c * (1.0 - 0.2 * wet) + sh * min(1.0, 0.15 + 2.6 * max(c.r, c.g));
float x = max(d - uHaze.w, 0.0), far = 1.0 - exp2(-x * x * 0.020); c = mix(c, air(V), far);
gl_FragColor = vec4(fxFin(c * uGain.w), uA * smoothstep(uSee.x, uSee.x - uSee.y, length((uSee.w > 0.5 ? vT.xy : vT.xz) - vec2(0.0, uSee.z)) * (1.0 + 0.05 * sin(vT.x * 0.0007 + 2.0 * sin(vT.z * 0.0005)))) CUT_SEE); CUT_MELT
}
`;
 const HOLES=`if (uLv.z > 0.5) { if (length(vT.xz - vec2(0.0, uLv.y)) < uLv.x) discard; }   // (the skin that goes on: open where the plates lie)
else if ((uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.465) || (uLv.y > 0.5 && max(u.x, u.y) > 0.93)) discard;   // (there lies the finer one)`;
 const frag=o=>{const e=o.open||{};return FRAG.replace('CUT_GLINT',o.glint||'pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06').replace('CUT_HOLES',()=>(o.holes?'':HOLES)).replace('CUT_FADE',(o.fade||.84).toFixed(2)).replace('CUT_PLAIN',()=>(o.skin&&o.skin.col?`vec3(${o.skin.col.map(x=>x.toFixed(4)).join(', ')})`:'textureLod(uCp, vUp, l).rgb')).replace('CUT_MASK',o.mask?`if (g < ${o.mask.toFixed(2)}) discard;`:'').replace('CUT_HEAD',()=>e.head||'').replace('CUT_OPEN',()=>e.first||'').replace('CUT_LIP',()=>e.last||'').replace('CUT_SEE',()=>(e.see?'* '+e.see:'')).replace('CUT_MELT',o.melt?'if (uAR > 0.5) gl_FragColor *= 1.0 - smoothstep(0.40, 0.96, far);   // (in a room: there it goes over into the room, not into the dark. Nothing is blended: the plates are solid ones)':'');};
 const nigh=(t,o)=>t.replace('CUT_NIGH',((o.open&&o.open.clip)||'')+(o.ride?o.ride.depth:'')).replace('CUT_UNDER',o.holes?'if (uLv.x > 0.5 && max(abs(vUc.x), abs(vUc.y)) < 0.487) T -= uBk[2] * (0.008 * uWc);':'').replace('CUT_START',()=>(o.open&&o.open.start)||'').replace('CUT_MOVE',()=>(o.open&&o.open.move)||'').replace('FX_HEAD',()=>'FX_HEAD\n'+(o.ride?'uniform highp float uNigh;':'')+((o.open&&o.open.vhead)||'')),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 function*bits(K,set,L,F,o){
 const{THREE}=K,M=F.meta,P=M.plates,NN=M.net,v1=v=>({value:v}),D=Math.PI/180,stacks=o.stacks||[[0,P.length-1,3]],FLAT=new THREE.Matrix3().set(1,0,0,0,0,1,0,-1,0),UP=o.coarser||null,KID=o.finer||null,reach=o.reach||1e9,clear=new Set(o.clear||[0,1]);
 const tex=k=>{const t=new THREE.Texture(F.pics[k]);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;t.name=o.name+'/'+k;if(set.own)set.own(t);return t;};
 const net=function*(step){const m=(NN-1)/step,I=new Uint32Array(m*m*6);let i=0;for(let y=0;y<m;y++){for(let x=0;x<m;x++){const a=(y*NN+x)*step,b=a+step,c=a+NN*step,d=c+step;I[i++]=a;I[i++]=c;I[i++]=b;I[i++]=b;I[i++]=c;I[i++]=d;}if(y%48===47)yield;}return new THREE.BufferAttribute(I,1);};
 const full=yield*net(1);yield;const half=yield*net(2);yield;const wide=yield*net(4);yield;const L3=P.map(p=>{const e=p.tilt*D,a=(p.round||0)*D,c=Math.cos(e),s=Math.sin(e),g=Math.cos(a),h=Math.sin(a);return new THREE.Matrix3().set(g,-s*h,c*h,0,c,s,-h,-s*g,c*g);}),U={uTurn:v1(new THREE.Matrix3()),uHaze:v1(new THREE.Vector4(...(o.haze||[.034,.0085,.0065,3.3]))),uSee:v1(new THREE.Vector4(4e6,1e6,0,0)),uOwn:v1(new THREE.Vector4(0,0,0,0)),uAir:v1(0)};
 const C=[],N=[];for(const p of P){C.push(tex('c'+p.k));yield;N.push(tex('n'+p.k));yield;}
 const lod=i=>(o.calm?Math.max(0,Math.log2(1.4*o.calm*C[i].image.width/P[i].w)):0);
 const holed=function*(i,q,l3,pos){
 const p=P[i],e=L3[i].elements,f=l3.elements,m=NN*NN,In=new Uint8Array(m),hi=(p.hi-p.lo)/65535;yield;
 for(let n=0;n<m;n++){const a=(pos[4*n]/65535-.5)*p.w,b=(.5-pos[4*n+1]/65535)*p.w,c=p.lo+hi*pos[4*n+2],x=e[0]*a+e[3]*b+e[6]*c,y=e[1]*a+e[4]*b+e[7]*c,z=e[2]*a+e[5]*b+e[8]*c;In[n]=Math.abs(f[0]*x+f[1]*y+f[2]*z)<.462*q.w&&Math.abs(f[3]*x+f[4]*y+f[5]*z)<.462*q.w?1:0;if(n%3000===2999)yield;}
 const L=[];for(const step of[1,2,4]){const I=new Uint16Array(((NN-1)/step)**2*6);let k=0;for(let y=0;y<NN-1;y+=step){for(let x=0;x<NN-1;x+=step){const a=y*NN+x,b=a+step,c=a+NN*step,d=c+step;if(In[a]&In[b]&In[c]&In[d])continue;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d;}if(y%64===63)yield;}L.push(new THREE.BufferAttribute(I.slice(0,k),1));yield;}
 return L;
 },lists=[];
 const all=[];for(const[first,last]of stacks)for(let i=first;i<=last;i++){
 const p=P[i],j=Math.max(i-1,first),up=i===first&&UP,kid=i===last&&KID?KID:P[Math.min(i+1,last)],kidL=i===last&&KID?FLAT:L3[Math.min(i+1,last)],g=new THREE.BufferGeometry(),h=F.arr('h'+p.k),pos=new Uint16Array(NN*NN*4);yield;
 for(let y=0,j=0;y<NN;y++){let run=0;for(let x=0;x<NN;x++,j++){run=(run+h[j])&65535;const up=y?pos[4*(j-NN)+2]:0,v=(run+up)&65535;pos[4*j]=Math.round(65535*x/(NN-1));pos[4*j+1]=Math.round(65535*y/(NN-1));pos[4*j+2]=v;}if(y%32===31)yield;}yield;
 g.setAttribute('position',new THREE.BufferAttribute(pos,4,true));if(o.holes&&(i<last||KID))g.userData.lists=lists[i]=yield*holed(i,kid,kidL,pos);g.setIndex(i&1?half:full);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const u=Object.assign({uCk:v1(C[i]),uNk:v1(N[i]),uCp:v1(up?up.col:C[j]),uNp:v1(up?up.nor:N[j]),uBk:v1(L3[i]),uBp:v1(up?FLAT:L3[j]),uBc:v1(kidL),uWc:v1(kid.w),uK:v1(new THREE.Vector4(p.w,up?up.p.w:P[j].w,1,0)),uHi:v1(new THREE.Vector2(p.lo,p.hi-p.lo)),uLv:v1(new THREE.Vector4(0,0,0,1)),uCalm:v1(new THREE.Vector3(lod(i),up?0:lod(j),0))},U,o.open&&o.open.uniforms,o.ride&&o.ride.uniforms);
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
 wall,update(unit,glint=1,few=9,thrift=false,coarse=false){
 if(wall){const w=wall.material.uniforms;w.uK.value.x=300*unit;w.uHi.value.x=-26*unit;}
 for(const[first,last,round,calm,least]of stacks){
 let k=first;while(k<last&&P[k+1].w>unit*1.15)k++;
 const mix=k>first||UP?sm(1.15,1.75,P[k].w/unit):1,kidOn=!!KID&&k===last&&KID.w>unit*1.15&&KID.on(unit);if(first===0){at=k;mixed=mix;}
 for(let i=first;i<=last;i++){const e=all[i];e.visible=i<=k&&i>=k-Math.min(round,few)&&!(unit<least)&&mix>0&&!((i<k||kidOn)&&(i<last?P[i+1].w:KID.w)>reach*unit);if(!e.visible)continue;const u=e.material.uniforms;u.uLv.value.w=glint;if(o.calm)u.uCalm.value.z=1092*o.calm/unit;u.uK.value.z=i===k?mix:1;u.uLv.value.x=i<k||kidOn?1:0;u.uLv.value.y=i===k&&k>first&&clear.has(i)&&unit>=5000?1:0;const few9=coarse?2:calm||(i===k&&(P[k].w>(o.lean||8)*unit||(thrift&&mix<1)))||(P[i].w<(o.small||0)*unit&&!(o.keen&&i===last))?1:i===k||(i===k-1&&mix<1)?0:i<k-2?2:1;e.geometry.setIndex(o.holes&&(i<k||kidOn)?lists[i][few9]:[full,half,wide][few9]);}
 }
 L.g.updateMatrixWorld(true);m4.copy(set.group.matrixWorld).invert().multiply(L.g.matrixWorld);U.uTurn.value.setFromMatrix4(m4);{const t=U.uTurn.value.elements,s=Math.hypot(t[0],t[1],t[2])||1;for(let i=0;i<9;i++)t[i]/=s;}
 return[at,mixed];
 },
 };
 }
 return{bits,nigh,sm,file:(name,say)=>{let F=null;return{get F(){return F;},prep(){F=F||open(name,say);if(F.error)throw F.error;return F.ready;}};}};
})();
yield;const molNucSet=(()=>{
 const FILE=PLATES.file('mol_nuc','the inside of the nucleus'),{sm}=PLATES;
 const MOODS=Array.from({length:21},(_,i)=>{const a={top:'#0a0716',low:'#2c1c48',pool:'#2a1a40',size:1,up:-.08},b=molGeneSet.mood,x=i/20,h=(p,q)=>'#'+[1,3,5].map(j=>Math.round(parseInt(p.slice(j,j+2),16)*(1-x)+parseInt(q.slice(j,j+2),16)*x).toString(16).padStart(2,'0')).join('');return{top:h(a.top,b.top),low:h(a.low,b.low),pool:h(a.pool,b.pool),size:a.size+(b.size-a.size)*x,up:a.up+(b.up-a.up)*x};});
 const mood=lw=>MOODS[Math.round(20*sm(-6.3,-7.2,lw))];
 function*bits(K,o){
 const{THREE}=K,set=K.newSet('mol_nuc'),L=o.TRIP.level(set,o.world),F=FILE.F,M=F.meta,LAST=M.plates.length-1;
 const light=FX.of(set),Q=yield*PLATES.bits(K,set,L,F,{name:'mol_nuc',ride:o.ride,melt:true,clear:[],holes:true,fade:.62,stacks:[[0,LAST,3]],reach:40,coarser:o.coarser}),U=Q.U;set.prime=Q.all.map(e=>e.geometry);
 let near=0;const sky=new THREE.Color().fromArray(U.uHaze.value.toArray()),hazed=()=>{const k=1-.42*near;light.gain(1,1,1,k);U.uHaze.value.set(sky.r/k,sky.g/k,sky.b/k,3.3-2.0*near);};
 return Object.assign(set,{mood:mood(-6),params:{},anchors:{},labels:[],all:Q.all,U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),spot:(k,v)=>{const p=M.names[k];return v.set(p[0],p[1],p[2]).applyMatrix4(L.g.matrixWorld);},
 dusk(c){sky.copy(c);hazed();},
 update(S){L.put(S);set.mood=mood(L.lw);near=sm(-7.0,-7.5,L.lw);hazed();Q.update(Math.pow(10,L.lw+6),.8);}});
 }
 return{prep:()=>FILE.prep(),bits,mood};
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
float x = max(d - uHaze.w, 0.0); c = mix(c, uHaze.rgb, 1.0 - exp2(-x * x * 0.020)); gl_FragColor = vec4(fxFin(c * uGain.w), uA); if (uAR > 0.5) gl_FragColor *= 1.0 - smoothstep(0.40, 0.96, 1.0 - exp2(-x * x * 0.020));
}
`;
 const disc=()=>{const p=[],n=11;for(let i=0;i<n;i++){const a=Math.PI*(i/(n-1)-.5),r=Math.cos(a),q=r*r;p.push(new THREE.Vector2(Math.max(r,0),Math.sign(Math.sin(a))*2*Math.sqrt(Math.max(1-q,0))*(.0518+.50065*q-.2807*q*q)));}p[n>>1].y=0;const g=new THREE.LatheGeometry(p,26);g.computeVertexNormals();return g;};
 const ROUND={vhead:`uniform highp float uWide;
highp float slab9(highp vec2 p) { highp vec4 q = vec4(0.80 * (dot(p, vec2(-0.22, -0.9755)) - 21000.0), 0.62 * (dot(p, vec2(0.97, 0.2431)) - 31000.0), 0.60 * (dot(p, vec2(-0.98, 0.199)) - 38000.0), 0.70 * (dot(p, vec2(-0.60, 0.80)) - 43000.0)) * 0.001, w = vec4(dot(p, vec2(-0.9755, 0.22)), dot(p, vec2(0.2431, -0.97)), dot(p, vec2(0.199, 0.98)), dot(p, vec2(0.80, 0.60))) * 0.001, r; q += vec4(0.0056, 0.00372, 0.0024, 0.0028) * w * w; r = q * q; return 1000.0 * length(max(0.5 * (q + sqrt(r + 4.0)) - inversesqrt(r + 16.0), 0.0)); }`,
 head:'uniform vec3 uTone;',last:'c *= uTone;',
 start:'if (uWide < 9e4) { highp float r9 = length(T.xz); highp vec2 u9 = T.xz / max(r9, 1.0); highp vec4 e9 = vec4(13500.0, 25000.0, 27000.0, 23000.0) / max(vec4(dot(u9, vec2(-0.16, -0.987)), dot(u9, vec2(0.97, 0.2431)), dot(u9, vec2(-0.98, 0.199)), dot(u9, vec2(0.30, 0.954))), 1e-3); highp vec3 f9 = vec3(22000.0, 19000.0, 20000.0) / max(vec3(dot(u9, vec2(-0.40, 0.9165)), dot(u9, vec2(0.6, -0.8)), dot(u9, vec2(-0.6, -0.8))), 1e-3); highp float w9 = min(uWide, min(min(min(e9.x, e9.y), min(e9.z, e9.w)), min(f9.x, min(f9.y, f9.z))) + 2.0 * max(uWide - 44000.0, 0.0)); if (r9 > w9 - 6000.0) { T.xz *= min(w9 / r9, 1.0); T.y = mix(T.y, slab9(T.xz) - 400.0, smoothstep(w9 - 6000.0, w9 - 400.0, r9)); highp vec3 b9 = T * uBk; vUv = vec2(b9.x / uK.x + 0.5, 0.5 - b9.y / uK.x); } }'};
 ROUND.head+=`uniform highp vec4 uDrop; float drop9(highp vec2 p, vec2 t, float much, float px) { highp vec2 i = floor(p); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(a * 57.31), c = fract(a * 311.7), e = fract(a * 913.3); vec2 d = p - i - 0.5 - (vec2(b, c) - 0.5) * 0.5; float r = mix(0.045, 0.13, e * e * e), w = max(r, px); d = vec2(dot(d, t) / (1.0 + 4.0 * b), dot(d, vec2(-t.y, t.x))) / w; return exp2(-1.5 * dot(d, d)) * (r * r) / (w * w) * smoothstep(a, a + 0.12, much); }
float drops(vec3 n, vec3 N, vec3 H, float s) { highp vec2 p = vT.xz / uDrop.x; vec2 t = normalize(vec2(-n.z, n.x) + 1e-3); float px = 0.6 * max(length(dFdx(p)), length(dFdy(p))), q = dot(normalize(mix(uTurn[1], N, 1.3)), H) - 1.0, m = 0.20 * exp2(190.0 * q); return 0.13 * pow(s, 900.0) + 0.012 * exp2(150.0 * q) + 0.8 * (drop9(p, t, m * uDrop.y, px) + drop9(p * 0.5 + 31.5, t, m, 0.5 * px) + drop9(p * 0.25 + 71.5, t, m * uDrop.z, 0.25 * px)); }
`;
 function*bits(K,o){
 const DROP=new K.THREE.Vector4(1000,1,0,0),drop=unit=>{const k=Math.log2(unit*.048),i=Math.floor(k),f=k-i;return DROP.set(Math.pow(2,i),1-f,f,sm(1300,3200,unit));};
 const{THREE}=K,set=K.newSet('lv_cut'),L=o.TRIP.level(set,o.world),F=FILE.F,M=F.meta,LAST=M.plates.length-1,ROW=M.plates.findIndex(p=>p.w<200),v1=v=>({value:v}),WIDE=v1(1e5),TONE=new THREE.Vector3(1,1,1),tone=unit=>{const k=sm(-3.08,-2.6,Math.log10(unit)-6),f=sm(11000,44000,unit);return TONE.set((1-.47*k)*(1-.45*f),(1-.56*k)*(1-.37*f),(1-.55*k)*(1-.26*f));};
 const Q=yield*PLATES.bits(K,set,L,F,{name:'lv_cut',glint:'(uDrop.w < 0.999 ? (1.0 - uDrop.w) * (pow(s, 180.0) * 0.55 + pow(s, 24.0) * 0.06) : 0.0) + (uDrop.w > 0.001 ? uDrop.w * drops(n, N, H, s) : 0.0)',ride:o.ride,melt:true,calm:34,clear:[],holes:true,fade:.62,stacks:[[0,LAST,4]],reach:40,small:1.7,finer:o.finer,open:{uniforms:{uWide:WIDE,uDrop:v1(DROP),uTone:v1(TONE)},...ROUND}}),U=Q.U,RED=new THREE.Vector4().copy(U.uHaze.value),DUSK=new THREE.Vector4();
 Q.all.forEach((m,i)=>{m.renderOrder=-2-i*.1;});
 const W=F.arr('ways'),nW=M.ways,G=new THREE.InstancedBufferGeometry(),d0=disc();G.setIndex(d0.index);G.setAttribute('position',d0.attributes.position);G.setAttribute('normal',d0.attributes.normal);G.instanceCount=nW;G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 {const A=[['iA',0,4,[.01,.01,.01,.001]],['iB',4,4,[.01,.01,.01,.001]],['iT',8,3,.001],['iU',11,3,.001],['iN',14,3,1e-4],['iM',17,3,1e-4]];for(const[name,at,n,k]of A){const a=new Float32Array(nW*n);for(let i=0;i<nW;i++){for(let q=0;q<n;q++)a[i*n+q]=W[i*20+at+q]*(k.length?k[q]:k);if(i%4096===4095)yield;}G.setAttribute(name,new THREE.InstancedBufferAttribute(a,n));yield;}}
 const R={uFlow:v1(0),uGrow:v1(1)},red=new THREE.Mesh(G,FX.shader(set,'lv-red',nigh(REDV,o),REDF,{},Object.assign({},R,U,o.ride&&o.ride.uniforms)));red.frustumCulled=false;red.visible=false;red.name='lv red';red.renderOrder=-3;L.g.add(red);yield;
 set.prime=[...Q.all.map(e=>e.geometry),G];
 return Object.assign(set,{all:Q.all,anchors:{},labels:[],U,place:(x,y,z,v)=>v.set(x,y,z).applyMatrix4(L.g.matrixWorld),
 spot:(k,v)=>{const p=M.names[k];return p?v.set(p[0],p[1],p[2]).applyMatrix4(L.g.matrixWorld):null;},
 names:M.names,slab:{col:Q.C.slice(0,3),nor:Q.N.slice(0,3),part:(i,lw)=>sm(1.15,1.75,M.plates[i].w/Math.pow(10,lw+6)),tone:lw=>tone(Math.pow(10,lw+6))},
 last:{p:M.plates[LAST],col:Q.C[LAST],nor:Q.N[LAST]},
 dusk(c,k){DUSK.set(c.r,c.g,c.b,RED.w);U.uHaze.value.copy(RED).lerp(DUSK,k);},
 update(S,t){
 L.put(S);const unit=Math.pow(10,L.lw+6),wide=S.cut_wide===undefined?1e5:S.cut_wide;L.g.visible=wide>300;if(!L.g.visible)return;WIDE.value=wide;drop(unit);tone(unit);U.uSee.value.set(4e6,1e6,0,0);
 const[k,mix]=Q.update(unit,1-.5*sm(260,900,unit),9,unit>3600,wide<9e4),near=(k>ROW?1:k===ROW?mix:0)*sm(2.2,3.4,unit);red.visible=near>.02;R.uGrow.value=near;{const T=(t===undefined?K.U.uTime.value:t)/1.9;R.uFlow.value=T-Math.floor(T);}
 },
 });
 }
 return{prep:()=>FILE.prep(),bits};
})();
yield;const LIVER=yield*(function*(){
 const PARTS=[],K1=diveKit(makeKit(THREE)),root=new THREE.Group(),S={},on={},up={},give={},D=Math.PI/180,LOG=Math.log10;root.name='liver';
 yield;DIVE.root=root;
 const UNIT=xr=>(xr? .36/.45:3.6/DIVE.seat.page),F=[.0009,.0134,-.0032],NIGH='c1.z = uNigh * (c1.z + c1.w) - c1.w;',ride={head:'uniform highp float uNigh;',uniforms:{uNigh:D3.u.uNigh},depth:NIGH,call:()=>''};
 const um={},lies={},its={};let lwNow=0,xrNow=false,told=null;
 const hung=(k,unit=1e-6)=>({name:k,world:{unit},TRIP:{view:VIEW,level:set=>{const g=lies[k]=new THREE.Group();g.matrixAutoUpdate=false;set.group.add(g);return its[k]={g,lw:0,on:false,put(){this.lw=lwNow;g.visible=this.on=true;return true;}};}}});
 const part=(k,prep,bits)=>{PARTS.push(k);S[k]={};on[k]=0;um[k]=new THREE.Group();um[k].matrixAutoUpdate=false;root.add(um[k]);give[k]={prep,bits:function*(){const s=yield*bits();um[k].add(s.group);up[k]=s;return s;}};};
 function*back(){D3.given(FORMS.table('shaders.list'),FORMS.table('shaders.of'));yield;if(!DIVE.bg){const g=new THREE.SphereGeometry(DIVE.far,24,16);g.userData={box:[[0,0,0],[1,1,1]],thickMax:1};const m=new THREE.Mesh(g,D3.mat('haze',{geo:g}));yield;while(D3.lean&&D3.lean(m.material))yield;m.name='d3:back';m.frustumCulled=false;m.renderOrder=1000;m.visible=false;if(D3.hook)D3.hook(m);root.add(DIVE.bg=m);yield;}}
 const CUT='lv_cut',NUC='mol_nuc',CUTS={WIDE:[-1.58,-1.775],GONE:-1.872,OFF:-6.45,wide(lw){const t=(this.WIDE[0]-lw)/(this.WIDE[0]-this.WIDE[1]);const g=Math.max(0,(-1.822-lw)/.05);return lw<this.GONE?1e5:t<=0?0:Math.max(Math.pow(10,lw+3)*2.3*Math.pow(Math.min(t,1),1.15),g&&44+80*g*g);}},soft=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 part(CUT,ms=>{told=told||FORMS.load(['places','shaders']);return told(ms)&&D3.prep(ms,true)&&lvCutSet.prep(ms);},function*(){if(!DIVE.bg)yield*back();return yield*lvCutSet.bits(K,Object.assign(hung(CUT),{ride,finer:{w:8.8,on:()=>!!up[NUC]&&on[NUC]>0}}));});
 part(NUC,()=>molNucSet.prep()&&!!up[CUT],function*(){return yield*molNucSet.bits(K,Object.assign(hung(NUC),{ride,coarser:up[CUT].last}));});
 const GENE={mol_fibre:molFibreSet,mol_gene:molGeneSet},FROM_G={mol_fibre:-5.98,mol_gene:-6.7},M=new THREE.Matrix4(),M2=new THREE.Matrix4(),I=new THREE.Matrix4();
 for(const k in GENE)part(k,ms=>GENE[k].prep(ms),()=>GENE[k].bits(K,Object.assign(hung(k,1e-9),{xr:()=>xrNow,eye:v=>v.set(0,0,xrNow?2.8:3.6).applyMatrix4(M.copy(lies[k].matrix).invert())})));
 const CELL=[-.4,.2],CORE=[-1.72,-2.02,3.86],NETS={net_cells:function*(){return yield*netCellsSet.bits(K,Object.assign(hung('net_cells'),{ride}));},
 net_map:()=>netMapSet.bits(K,Object.assign(hung('net_map'),{cell:'liver',ride,ahead:.1,put(q,inside,C){const x=q[0]-C[0],z=q[2]-C[2],h=q[1];if(inside){const d=Math.hypot(x,z)/C[3],k=CORE[2]/C[3]*(d>.96? .96/d:1);q[0]=CORE[0]+x*k;q[2]=CORE[1]+z*k;q[1]=.34+.05*Math.max(-4,Math.min(2,h));return;}q[0]+=CELL[0];q[2]+=CELL[1];{const a=q[0]-CORE[0],b=q[2]-CORE[1],d=Math.hypot(a,b)||1,r=CORE[2]+.35;if(d<r){q[0]=CORE[0]+a*r/d;q[2]=CORE[1]+b*r/d;}}q[1]=.42+.05*Math.max(-6,Math.min(2,h));},
 core:[0,0,0],way:[[9.6,.4,-6],[7.8,.4,-1.2],[5.4,.4,-4.6],[3.9,.4,-.4],[.6,.4,3.6],[-4,.4,3.4],[-7,.4,-.6],[-3.2,.4,-2.6],[-.6,.4,-.8]]})),
 net_small:function*(){return yield*netSmallSet.bits(K,Object.assign(hung('net_small',1e-9),{net:'gene',front:9,fill:[.8,1.5],ride}));}};
 for(const k in NETS)part(k,ms=>(k==='net_map'?NETPROT.load(ms)&&!!up[CUT]:k==='net_small'?!!up.mol_gene:netCellsSet.prep(ms)),NETS[k]);
 const LIES=(()=>{const o=new THREE.Vector3(-.277,.060,.959).normalize(),z=new THREE.Vector3(0,-1,0).addScaledVector(o,o.y).normalize(),x=new THREE.Vector3().crossVectors(o,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,o,z));})(),AIM=[35,0,-300],LOOK=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-32*D),pc=new THREE.Vector3(),qc=new THREE.Quaternion(),sc=new THREE.Vector3(),qv=new THREE.Quaternion(),dusk=new THREE.Color(),ex=new THREE.Vector3(),ey=new THREE.Vector3(),ez=new THREE.Vector3();
 function lay(V){
 const n=Math.pow(10,-9-V.lw),s=S[CUT],B=FX.u,k=soft(-4.5,-5.5,V.lw);lwNow=V.lw;xrNow=!!V.xr;I.copy(root.matrix).invert();
 {const p=B.uTop.value,q=B.uLow.value,r=B.uPool.value;dusk.setRGB(.56*q.x+.44*p.x+.5*r.x,.56*q.y+.44*p.y+.5*r.y,.56*q.z+.44*p.z+.5*r.z);}if(up[CUT])up[CUT].dusk(dusk,k);if(up[NUC])up[NUC].dusk(dusk);
 {const m=D3.u.uMed.value,r=.034+(dusk.r-.034)*k,g=.0085+(dusk.g-.0085)*k,b=.0065+(dusk.b-.0065)*k;m.set(r,g,b,m.w);}
 VIEW.slab=up[CUT]&&V.lw<-.98&&V.lw>CUTS.GONE-.05?Object.assign(up[CUT].slab,{wide:lw=>CUTS.wide(lw)}):null;s.cut_wide=CUTS.wide(V.lw)*(V.lw<CUTS.GONE?1:1000);
 on[CUT]=up[CUT]&&V.lw<CUTS.WIDE[0]&&V.lw>CUTS.OFF?1:0;on[NUC]=up[NUC]&&V.lw<-4.6?1:0;for(const g in GENE){on[g]=up[g]&&V.lw<FROM_G[g]?1:0;if(!on[g]&&its[g])its[g].on=false;}if(V.lw<-5.9)FX.hide(false);
 for(const p in lies){
 if(!on[p])continue;const k=n*(p===CUT||p===NUC||p==='net_cells'||p==='net_map'?1000:1);um[p].matrix.copy(I);um[p].matrixWorldNeedsUpdate=true;if(p==='net_small')continue;
 M.makeBasis(ex.set(1,0,0),ey.set(0,1,0),ez.set(0,0,1));lies[p].matrix.compose(root.position,p in GENE?qv.copy(root.quaternion).multiply(LOOK):root.quaternion,sc.setScalar(k));lies[p].matrixWorldNeedsUpdate=true;
 }
 if(on[CUT]){
 const m=lies[CUT].matrix,e=1-soft(-2.25,-3.0,V.lw),g=soft(-2.3,-2.75,V.lw)*(1-soft(-3.2,-3.75,V.lw));if(e>0){m.decompose(pc,qc,sc);qv.set(V.q[0],V.q[1],V.q[2],V.q[3]).multiply(LIES);m.compose(pc.lerp(root.position,e),qc.slerp(qv,e),sc);}if(g>0)m.multiply(M.makeTranslation(-AIM[0]*g,-AIM[1]*g,-AIM[2]*g));
 }
 }
 function nets(V){
 const N=V.nets||{};for(const k in NETS){Object.assign(S[k],N);on[k]=up[k]&&N[k==='net_small'?'net_gene':k]>0?1:0;}return N;
 }
 function gate(Z){
 {const s=Math.pow(10,-9-Z),e=DIVE.light.eye;ex.set(1,0,0);ez.set(e.x,e.y,e.z).addScaledVector(ex,-(e.x*ex.x+e.y*ex.y+e.z*ex.z)).normalize();ey.crossVectors(ez,ex);lies.net_small.matrix.copy(root.matrix).multiply(M2.makeBasis(ex,ey,ez).multiply(M.makeScale(s,s,s)));}
 lies.net_small.matrixWorldNeedsUpdate=true;
 }
 function light(N){
 const k=NETSHOW.light(N.net_dim||0,1),U=D3.u;if(k<1){for(const c of['uKeyC','uSky','uRim','uThruC','uFillA','uFillB','uTop'])U[c].value.multiplyScalar(k);U.uExp.value*=k;const m=U.uMed.value;m.set(m.x*k,m.y*k,m.z*k,m.w);}
 }
 const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),v=new THREE.Vector3(),FROM=-1.52;
 function drive(V){
 const xr=!!V.xr,u=UNIT(xr),w=Math.pow(10,V.lw),Z=V.lw+LOG(2*u),U=D3.u,G=DIVE.light,e=G.eye;DIVE.z=Z;DIVE.xr=DIVE.sur.on=xr;DIVE.ar=!!(xr&&V.ar);
 const E=90-V.tip;DIVE.E=E;DIVE.az=0;
 q1.set(V.q[0],V.q[1],V.q[2],V.q[3]);root.quaternion.copy(q1).multiply(q0.setFromAxisAngle(X,E*D));root.position.set(F[0]-V.f[0],F[1]-V.f[1],F[2]-V.f[2]).multiplyScalar(1/w).applyQuaternion(q1);root.scale.setScalar(u);root.updateMatrixWorld(true);
 U.uRootW.value.copy(root.matrixWorld);U.uCI.value.copy(root.matrixWorld).invert();v.set(0,0,xr?2.8:3.6);if(root.parent)root.parent.localToWorld(v);v.applyMatrix4(U.uCI.value);e[0]=e.x=v.x;e[1]=e.y=v.y;e[2]=e.z=v.z;
 U.uPx.value=K.U.uPx.value*u;G.az=0;G.xr=xr;G.ar=DIVE.ar;G.linear=FX.u.uFin.value<.5;G.near=GL.camera.near;G.far=GL.camera.far;D3.apply(Z,V.t,G);
 const N=nets(V);lay(V);if(on.net_small)gate(Z);light(N);if(DIVE.bg)DIVE.bg.visible=!DIVE.ar&&V.lw<CUTS.GONE&&on[CUT]+on[NUC]>0;
 }
 return{order:PARTS,S,on,SETS:give,models:null,root,drive,K:K1,D3,DIVE,FORMS,dispose(){VIEW.slab=null;if(DIVE.bg){DIVE.bg.geometry.dispose();DIVE.bg.material.dispose();}if(FORMS.dispose)FORMS.dispose();}};
})();
yield;
return LIVER;
}) } }));
